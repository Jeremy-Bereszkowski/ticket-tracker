"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, updateTicket } from "@/lib/api";
import { sanitizeReturnTo } from "@/lib/navigation";
import {
  hasTicketFormErrors,
  toTicketUpdateInput,
  validateTicketForm,
} from "@/lib/ticketValidation";
import type { TicketFormErrors, TicketFormValues } from "@/types/ticket";

export type UpdateTicketResult =
  | { success: true }
  | {
      success: false;
      errors?: TicketFormErrors;
      formError?: string;
    };

export async function updateTicketAction(
  ticketId: number,
  values: TicketFormValues,
  returnTo?: string,
): Promise<UpdateTicketResult> {
  const errors = validateTicketForm(values);
  if (hasTicketFormErrors(errors)) {
    return { success: false, errors };
  }

  try {
    await updateTicket(ticketId, toTicketUpdateInput(values));
    revalidatePath("/");
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        success: false,
        formError:
          err.details?.join(" ") ??
          err.message ??
          "Unable to update the ticket.",
      };
    }

    return {
      success: false,
      formError: "Unable to update the ticket. Make sure the API is running.",
    };
  }

  redirect(sanitizeReturnTo(returnTo));
}
