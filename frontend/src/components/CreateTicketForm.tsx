"use client";

import Link from "next/link";
import { useState } from "react";
import { createTicketsAction } from "@/app/events/[eventId]/tickets/new/actions";
import {
  hasTicketFormErrors,
  validateTicketCost,
  validateTicketRowForm,
} from "@/lib/ticketValidation";
import { formatEventDateTime } from "@/lib/dates";
import { sanitizeReturnTo } from "@/lib/navigation";
import type { Event } from "@/types/event";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";
import type { User } from "@/types/user";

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

interface CreateTicketFormProps {
  users: User[];
  eventId?: number;
  events?: Event[];
  returnTo?: string;
}

function formatEventOption(event: Event): string {
  return `${event.name} — ${formatEventDateTime(event.event_at)}`;
}

export default function CreateTicketForm({
  eventId: fixedEventId,
  events,
  users,
  returnTo,
}: CreateTicketFormProps) {
  const cancelHref = sanitizeReturnTo(returnTo);
  const showEventPicker = fixedEventId === undefined;
  const [selectedEventId, setSelectedEventId] = useState(() => {
    if (!showEventPicker || !events?.length) {
      return "";
    }

    return events.length === 1 ? String(events[0].id) : "";
  });
  const [eventError, setEventError] = useState<string | null>(null);
  const [globalCost, setGlobalCost] = useState("");
  const [costError, setCostError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([createTicketRow()]);
  const [ticketErrors, setTicketErrors] = useState<
    Record<string, TicketFormErrors>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedEventId = fixedEventId ?? Number(selectedEventId);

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

  function removeTicketRow(rowId: string) {
    setTickets((current) => {
      if (current.length <= 1) {
        return current;
      }

      return current.filter((row) => row.id !== rowId);
    });
    setTicketErrors((current) => {
      if (!current[rowId]) {
        return current;
      }

      const next = { ...current };
      delete next[rowId];
      return next;
    });
  }

  function updateSelectedEvent(value: string) {
    setSelectedEventId(value);
    setEventError(null);
    setFormError(null);
  }

  function updateGlobalCost(value: string) {
    setGlobalCost(value);
    setCostError(null);
    setFormError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (showEventPicker) {
      if (
        !selectedEventId ||
        !Number.isInteger(resolvedEventId) ||
        resolvedEventId <= 0
      ) {
        setEventError("Select an event.");
        return;
      }

      setEventError(null);
    }

    const nextCostError = validateTicketCost(globalCost);
    const nextTicketErrors: Record<string, TicketFormErrors> = {};

    tickets.forEach((row) => {
      const rowErrors = validateTicketRowForm(row.values);
      if (hasTicketFormErrors(rowErrors)) {
        nextTicketErrors[row.id] = rowErrors;
      }
    });

    if (nextCostError || Object.keys(nextTicketErrors).length > 0) {
      setCostError(nextCostError ?? null);
      setTicketErrors(nextTicketErrors);
      return;
    }

    setCostError(null);
    setTicketErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const ticketsWithCost = tickets.map((row) => ({
      ...row,
      values: { ...row.values, cost: globalCost },
    }));

    const result = await createTicketsAction(
      resolvedEventId,
      ticketsWithCost,
      returnTo,
    );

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

      setTicketErrors(rowErrorsWithoutCost);
      setFormError(result.formError ?? null);
      setIsSubmitting(false);
    }
  }

  const submitLabel =
    tickets.length === 1 ? "Create ticket" : `Create ${tickets.length} tickets`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
          {formError}
        </div>
      )}

      {users.length === 0 && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          No users found. Create users in the API before adding tickets.
        </div>
      )}

      {showEventPicker && (
        <div>
          <label
            htmlFor="ticket-event"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Event <span className="text-red-600">*</span>
          </label>
          <select
            id="ticket-event"
            value={selectedEventId}
            onChange={(event) => updateSelectedEvent(event.target.value)}
            className={fieldClassName(Boolean(eventError))}
            disabled={isSubmitting || !events?.length}
          >
            <option value="">Select event</option>
            {events?.map((event) => (
              <option key={event.id} value={event.id}>
                {formatEventOption(event)}
              </option>
            ))}
          </select>
          {eventError && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {eventError}
            </p>
          )}
        </div>
      )}

      <div className="glass-soft rounded-2xl p-4">
        <div>
          <label
            htmlFor="ticket-global-cost"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Cost <span className="text-red-600">*</span>
          </label>
          <input
            id="ticket-global-cost"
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

      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {showEventPicker
            ? "Add one or more tickets for the selected event."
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

      <ul className="space-y-4">
        {tickets.map((row, index) => {
          const rowErrors = ticketErrors[row.id] ?? {};

          return (
            <li
              key={row.id}
              className="glass-soft rounded-2xl p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Ticket {index + 1}
                </p>
                {tickets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTicketRow(row.id)}
                    disabled={isSubmitting}
                    className="text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors hover:text-red-600 dark:hover:text-red-400 disabled:opacity-60"
                  >
                    Remove
                  </button>
                )}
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

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || users.length === 0}
          className="btn-primary inline-flex items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : submitLabel}
        </button>
        <Link
          href={cancelHref}
          className="text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
