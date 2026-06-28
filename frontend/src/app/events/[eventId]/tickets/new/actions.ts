"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, createTicketsBulk } from "@/lib/api";
import { sanitizeReturnTo } from "@/lib/navigation";
import {
  hasTicketFormErrors,
  toTicketBulkInput,
  validateTicketForm,
} from "@/lib/ticketValidation";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";

export type TicketFormRow = {
  id: string;
  values: TicketFormValues;
};

export type CreateTicketsResult =
  | { success: true }
  | {
      success: false;
      ticketErrors?: Record<string, TicketFormErrors>;
      formError?: string;
    };

export async function createTicketsAction(
  eventId: number,
  tickets: TicketFormRow[],
  returnTo?: string,
): Promise<CreateTicketsResult> {
  if (tickets.length === 0) {
    return {
      success: false,
      formError: "Add at least one ticket.",
    };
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

  try {
    await createTicketsBulk(
      tickets.map((ticket) => toTicketBulkInput(eventId, ticket.values)),
    );
    revalidatePath("/");
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        success: false,
        formError:
          err.details?.join(" ") ??
          err.message ??
          "Unable to create the tickets.",
      };
    }

    return {
      success: false,
      formError: "Unable to create the tickets. Make sure the API is running.",
    };
  }

  redirect(sanitizeReturnTo(returnTo));
}
