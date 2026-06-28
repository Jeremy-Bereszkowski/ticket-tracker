"use client";

import Link from "next/link";
import { useState } from "react";
import { updateTicketAction } from "@/app/tickets/[ticketId]/edit/actions";
import {
  hasTicketFormErrors,
  validateTicketForm,
} from "@/lib/ticketValidation";
import { sanitizeReturnTo } from "@/lib/navigation";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";
import type { User } from "@/types/user";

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

interface EditTicketFormProps {
  ticketId: number;
  initialValues: TicketFormValues;
  users: User[];
  returnTo?: string;
}

export default function EditTicketForm({
  ticketId,
  initialValues,
  users,
  returnTo,
}: EditTicketFormProps) {
  const cancelHref = sanitizeReturnTo(returnTo);
  const [values, setValues] = useState<TicketFormValues>(initialValues);
  const [errors, setErrors] = useState<TicketFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof TicketFormValues>(
    field: K,
    value: TicketFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field as keyof TicketFormErrors]) {
        return current;
      }

      const next = { ...current };
      delete next[field as keyof TicketFormErrors];
      return next;
    });
    setFormError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateTicketForm(values);
    if (hasTicketFormErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const result = await updateTicketAction(ticketId, values, returnTo);

    if (!result.success) {
      setErrors(result.errors ?? {});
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

      {users.length === 0 && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          No users found. Create users in the API before editing tickets.
        </div>
      )}

      <div>
        <label
          htmlFor="owner"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Owner <span className="text-red-600">*</span>
        </label>
        <select
          id="owner"
          value={values.owner_id}
          onChange={(event) => updateField("owner_id", event.target.value)}
          className={fieldClassName(Boolean(errors.owner_id))}
          disabled={isSubmitting || users.length === 0}
        >
          <option value="">Select owner</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {formatUserLabel(user)}
            </option>
          ))}
        </select>
        {errors.owner_id && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.owner_id}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="holder"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Holder
        </label>
        <select
          id="holder"
          value={values.holder_id}
          onChange={(event) => updateField("holder_id", event.target.value)}
          className={fieldClassName(Boolean(errors.holder_id))}
          disabled={isSubmitting || users.length === 0}
        >
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {formatUserLabel(user)}
            </option>
          ))}
        </select>
        {errors.holder_id && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.holder_id}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="cost"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Cost <span className="text-red-600">*</span>
        </label>
        <input
          id="cost"
          type="number"
          min="0"
          step="0.01"
          value={values.cost}
          onChange={(event) => updateField("cost", event.target.value)}
          className={fieldClassName(Boolean(errors.cost))}
          autoComplete="off"
          disabled={isSubmitting}
        />
        {errors.cost && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.cost}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={values.has_paid}
            onChange={(event) => updateField("has_paid", event.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 rounded border-zinc-300 bg-zinc-50 text-violet-600 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-violet-400"
          />
          Paid
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || users.length === 0}
          className="btn-primary inline-flex items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save changes"}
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
