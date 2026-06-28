"use server";

import { redirect } from "next/navigation";
import { ApiError, createEvent, createTicketsBulk } from "@/lib/api";
import {
  hasEventFormErrors,
  toEventInput,
  validateEventForm,
} from "@/lib/eventValidation";
import {
  hasTicketFormErrors,
  toTicketBulkInput,
  validateTicketForm,
} from "@/lib/ticketValidation";
import type { EventFormErrors, EventFormValues } from "@/types/event";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";

export type TicketFormRow = {
  id: string;
  values: TicketFormValues;
};

export type CreateEventResult =
  | { success: true }
  | {
      success: false;
      errors?: EventFormErrors;
      ticketErrors?: Record<string, TicketFormErrors>;
      formError?: string;
    };

export async function createEventAction(
  values: EventFormValues,
  tickets: TicketFormRow[] = [],
): Promise<CreateEventResult> {
  const errors = validateEventForm(values);
  if (hasEventFormErrors(errors)) {
    return { success: false, errors };
  }

  const ticketErrors: Record<string, TicketFormErrors> = {};
  for (const ticket of tickets) {
    const rowErrors = validateTicketForm(ticket.values);
    if (hasTicketFormErrors(rowErrors)) {
      ticketErrors[ticket.id] = rowErrors;
    }
  }

  if (Object.keys(ticketErrors).length > 0) {
    return { success: false, ticketErrors };
  }

  let createdEventId: number | null = null;

  try {
    const createdEvent = await createEvent(toEventInput(values));
    createdEventId = createdEvent.id;

    if (tickets.length > 0) {
      await createTicketsBulk(
        tickets.map((ticket) => toTicketBulkInput(createdEvent.id, ticket.values)),
      );
    }
  } catch (err) {
    if (err instanceof ApiError) {
      const message =
        err.details?.join(" ") ??
        err.message ??
        "Unable to create the event.";

      if (createdEventId !== null) {
        return {
          success: false,
          formError: `The event was created, but tickets could not be saved: ${message}`,
        };
      }

      return {
        success: false,
        formError: message,
      };
    }

    if (createdEventId !== null) {
      return {
        success: false,
        formError:
          "The event was created, but tickets could not be saved. Make sure the API is running.",
      };
    }

    return {
      success: false,
      formError: "Unable to create the event. Make sure the API is running.",
    };
  }

  redirect("/");
}
