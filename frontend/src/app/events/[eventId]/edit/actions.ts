"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, updateEvent } from "@/lib/api";
import { sanitizeReturnTo } from "@/lib/navigation";
import {
  hasEventFormErrors,
  toEventInput,
  validateEventForm,
} from "@/lib/eventValidation";
import type { EventFormErrors, EventFormValues } from "@/types/event";

export type UpdateEventResult =
  | { success: true }
  | {
      success: false;
      errors?: EventFormErrors;
      formError?: string;
    };

export async function updateEventAction(
  eventId: number,
  values: EventFormValues,
  returnTo?: string,
): Promise<UpdateEventResult> {
  const errors = validateEventForm(values);
  if (hasEventFormErrors(errors)) {
    return { success: false, errors };
  }

  try {
    await updateEvent(eventId, toEventInput(values));
    revalidatePath("/");
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        success: false,
        formError:
          err.details?.join(" ") ??
          err.message ??
          "Unable to update the event.",
      };
    }

    return {
      success: false,
      formError: "Unable to update the event. Make sure the API is running.",
    };
  }

  redirect(sanitizeReturnTo(returnTo));
}
