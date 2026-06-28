"use client";

import Link from "next/link";
import { useState } from "react";
import { updateEventAction } from "@/app/events/[eventId]/edit/actions";
import {
  hasEventFormErrors,
  validateEventForm,
} from "@/lib/eventValidation";
import { sanitizeReturnTo } from "@/lib/navigation";
import type { EventFormErrors, EventFormValues } from "@/types/event";

function fieldClassName(hasError: boolean): string {
  return `glass-input mt-1 block w-full rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 ${
    hasError
      ? "!border-red-400/70 focus:!border-red-500 focus:!shadow-[0_0_0_4px_rgba(248,113,113,0.3)]"
      : ""
  }`;
}

interface EditEventFormProps {
  eventId: number;
  initialValues: EventFormValues;
  returnTo?: string;
}

export default function EditEventForm({
  eventId,
  initialValues,
  returnTo,
}: EditEventFormProps) {
  const cancelHref = sanitizeReturnTo(returnTo);
  const [values, setValues] = useState<EventFormValues>(initialValues);
  const [errors, setErrors] = useState<EventFormErrors>({});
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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateEventForm(values);
    if (hasEventFormErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const result = await updateEventAction(eventId, values, returnTo);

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

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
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
