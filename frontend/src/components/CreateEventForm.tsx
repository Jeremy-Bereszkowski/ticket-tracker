"use client";

import Link from "next/link";
import { useState } from "react";
import { createEventAction } from "@/app/events/new/actions";
import {
  hasEventFormErrors,
  validateEventForm,
} from "@/lib/eventValidation";
import {
  hasTicketFormErrors,
  validateTicketCost,
  validateTicketRowForm,
} from "@/lib/ticketValidation";
import type { EventFormErrors, EventFormValues } from "@/types/event";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";
import type { User } from "@/types/user";

const emptyValues: EventFormValues = {
  name: "",
  location: "",
  event_at: "",
  website_link: "",
  spotify_link: "",
};

const emptyTicketValues: TicketFormValues = {
  owner_id: "",
  holder_id: "",
  cost: "",
  has_paid: false,
};

type TicketRow = {
  id: string;
  values: TicketFormValues;
};

function fieldClassName(hasError: boolean): string {
  return `glass-input mt-1 block w-full rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 ${
    hasError
      ? "!border-red-400/70 focus:!border-red-500 focus:!shadow-[0_0_0_4px_rgba(248,113,113,0.3)]"
      : ""
  }`;
}

function formatUserLabel(user: User): string {
  return `${user.first_name} ${user.last_name} (${user.email})`;
}

function createTicketRow(defaults?: Partial<TicketFormValues>): TicketRow {
  return {
    id: crypto.randomUUID(),
    values: { ...emptyTicketValues, ...defaults },
  };
}

interface CreateEventFormProps {
  users: User[];
}

export default function CreateEventForm({ users }: CreateEventFormProps) {
  const [values, setValues] = useState<EventFormValues>(emptyValues);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [globalCost, setGlobalCost] = useState("");
  const [costError, setCostError] = useState<string | null>(null);
  const [ticketErrors, setTicketErrors] = useState<
    Record<string, TicketFormErrors>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof EventFormValues>(
    field: K,
    value: EventFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  function updateTicketField(
    rowId: string,
    field: keyof TicketFormValues,
    value: string | boolean,
  ) {
    setTickets((current) =>
      current.map((row) =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [field]: value } }
          : row,
      ),
    );

    setTicketErrors((current) => {
      if (!current[rowId]?.[field as keyof TicketFormErrors]) {
        return current;
      }

      const next = { ...current };
      const rowErrors = { ...next[rowId] };
      delete rowErrors[field as keyof TicketFormErrors];

      if (Object.keys(rowErrors).length === 0) {
        delete next[rowId];
      } else {
        next[rowId] = rowErrors;
      }

      return next;
    });
    setFormError(null);
  }

  function addTicketRow() {
    setTickets((current) => {
      const previousOwnerId = current.at(-1)?.values.owner_id ?? "";
      return [...current, createTicketRow({ owner_id: previousOwnerId })];
    });
  }

  function updateGlobalCost(value: string) {
    setGlobalCost(value);
    setCostError(null);
    setFormError(null);
  }

  function removeTicketRow(rowId: string) {
    setTickets((current) => current.filter((row) => row.id !== rowId));
    setTicketErrors((current) => {
      if (!current[rowId]) {
        return current;
      }

      const next = { ...current };
      delete next[rowId];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateEventForm(values);
    const nextCostError =
      tickets.length > 0 ? validateTicketCost(globalCost) : undefined;
    const nextTicketErrors: Record<string, TicketFormErrors> = {};

    tickets.forEach((row) => {
      const rowErrors = validateTicketRowForm(row.values);
      if (hasTicketFormErrors(rowErrors)) {
        nextTicketErrors[row.id] = rowErrors;
      }
    });

    if (
      hasEventFormErrors(nextErrors) ||
      nextCostError ||
      Object.keys(nextTicketErrors).length > 0
    ) {
      setErrors(nextErrors);
      setCostError(nextCostError ?? null);
      setTicketErrors(nextTicketErrors);
      return;
    }

    setErrors({});
    setCostError(null);
    setTicketErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const ticketsWithCost = tickets.map((row) => ({
      ...row,
      values: { ...row.values, cost: globalCost },
    }));

    const result = await createEventAction(values, ticketsWithCost);

    if (!result.success) {
      const serverTicketErrors = result.ticketErrors ?? {};
      const serverCostError = Object.values(serverTicketErrors).find(
        (rowErrors) => rowErrors.cost,
      )?.cost;

      if (serverCostError) {
        setCostError(serverCostError);
      }

      const rowErrorsWithoutCost = Object.fromEntries(
        Object.entries(serverTicketErrors)
          .map(([rowId, rowErrors]) => {
            const { cost: _cost, ...rest } = rowErrors;
            return [rowId, rest] as const;
          })
          .filter(([, rest]) => Object.keys(rest).length > 0),
      );

      setErrors(result.errors ?? {});
      setTicketErrors(rowErrorsWithoutCost);
      setFormError(result.formError ?? null);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
          {formError}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Event name <span className="text-red-600">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
          className={fieldClassName(Boolean(errors.name))}
          autoComplete="off"
          disabled={isSubmitting}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="location"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Location <span className="text-red-600">*</span>
        </label>
        <input
          id="location"
          name="location"
          type="text"
          value={values.location}
          onChange={(event) => updateField("location", event.target.value)}
          className={fieldClassName(Boolean(errors.location))}
          autoComplete="off"
          disabled={isSubmitting}
        />
        {errors.location && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.location}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="event_at"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Date and time <span className="text-red-600">*</span>
        </label>
        <input
          id="event_at"
          name="event_at"
          type="datetime-local"
          value={values.event_at}
          onChange={(event) => updateField("event_at", event.target.value)}
          className={fieldClassName(Boolean(errors.event_at))}
          disabled={isSubmitting}
        />
        {errors.event_at && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.event_at}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="website_link"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Website link
        </label>
        <input
          id="website_link"
          name="website_link"
          type="url"
          value={values.website_link}
          onChange={(event) => updateField("website_link", event.target.value)}
          placeholder="https://example.com/event"
          className={fieldClassName(Boolean(errors.website_link))}
          autoComplete="off"
          disabled={isSubmitting}
        />
        {errors.website_link && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.website_link}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="spotify_link"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Spotify link
        </label>
        <input
          id="spotify_link"
          name="spotify_link"
          type="url"
          value={values.spotify_link}
          onChange={(event) => updateField("spotify_link", event.target.value)}
          placeholder="https://open.spotify.com/artist/example"
          className={fieldClassName(Boolean(errors.spotify_link))}
          autoComplete="off"
          disabled={isSubmitting}
        />
        {errors.spotify_link && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.spotify_link}</p>
        )}
      </div>

      {users.length === 0 && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          No users found. Create users in the API before adding tickets.
        </div>
      )}

      {tickets.length > 0 && (
        <div className="glass-soft rounded-2xl p-4">
          <div>
            <label
              htmlFor="event-ticket-global-cost"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Cost <span className="text-red-600">*</span>
            </label>
            <input
              id="event-ticket-global-cost"
              type="number"
              min="0"
              step="0.01"
              value={globalCost}
              onChange={(event) => updateGlobalCost(event.target.value)}
              placeholder="0.00"
              className={fieldClassName(Boolean(costError))}
              autoComplete="off"
              disabled={isSubmitting}
            />
            {costError ? (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {costError}
              </p>
            ) : (
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Applies to all tickets below.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {tickets.length === 0
            ? "Add tickets for this event now, or leave this section empty."
            : "Add one or more tickets for this event."}
        </p>
        <button
          type="button"
          onClick={addTicketRow}
          disabled={isSubmitting || users.length === 0}
          className="btn-glass shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add ticket
        </button>
      </div>

      {tickets.length > 0 && (
        <ul className="space-y-4">
          {tickets.map((row, index) => {
            const rowErrors = ticketErrors[row.id] ?? {};

            return (
              <li key={row.id} className="glass-soft rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Ticket {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeTicketRow(row.id)}
                    disabled={isSubmitting}
                    className="text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors hover:text-red-600 dark:hover:text-red-400 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`ticket-${row.id}-owner`}
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Owner <span className="text-red-600">*</span>
                    </label>
                    <select
                      id={`ticket-${row.id}-owner`}
                      value={row.values.owner_id}
                      onChange={(event) =>
                        updateTicketField(row.id, "owner_id", event.target.value)
                      }
                      className={fieldClassName(Boolean(rowErrors.owner_id))}
                      disabled={isSubmitting || users.length === 0}
                    >
                      <option value="">Select owner</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {formatUserLabel(user)}
                        </option>
                      ))}
                    </select>
                    {rowErrors.owner_id && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {rowErrors.owner_id}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`ticket-${row.id}-holder`}
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Holder
                    </label>
                    <select
                      id={`ticket-${row.id}-holder`}
                      value={row.values.holder_id}
                      onChange={(event) =>
                        updateTicketField(row.id, "holder_id", event.target.value)
                      }
                      className={fieldClassName(Boolean(rowErrors.holder_id))}
                      disabled={isSubmitting || users.length === 0}
                    >
                      <option value="">Select holder</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {formatUserLabel(user)}
                        </option>
                      ))}
                    </select>
                    {rowErrors.holder_id && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {rowErrors.holder_id}
                      </p>
                    )}
                  </div>

                  <div className="flex items-end sm:col-span-2">
                    <label className="flex items-center gap-2 pb-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={row.values.has_paid}
                        onChange={(event) =>
                          updateTicketField(
                            row.id,
                            "has_paid",
                            event.target.checked,
                          )
                        }
                        disabled={isSubmitting}
                        className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800 text-violet-600 dark:text-violet-400 focus:ring-violet-500"
                      />
                      Paid
                    </label>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary inline-flex items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : "Create event"}
        </button>
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
