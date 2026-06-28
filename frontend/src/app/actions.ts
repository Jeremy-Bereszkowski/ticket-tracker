"use server";

import { revalidatePath } from "next/cache";
import {
  deleteEvent,
  deleteTicket,
  getEvents,
  getTicketsForEvent,
  getUsers,
} from "@/lib/api";
import type { Ticket } from "@/types/ticket";
import type { TicketWithEvent } from "@/types/ticketTable";
import type { User } from "@/types/user";

export type DeleteEventResult =
  | { success: true }
  | { success: false; error: string };

export type GetTicketsResult =
  | { success: true; tickets: Ticket[]; users: User[] }
  | { success: false; error: string };

export type GetAllTicketsResult =
  | { success: true; tickets: TicketWithEvent[]; users: User[] }
  | { success: false; error: string };

export async function getAllTicketsAction(): Promise<GetAllTicketsResult> {
  try {
    const [events, users] = await Promise.all([getEvents(), getUsers()]);
    const ticketGroups = await Promise.all(
      events.map(async (event) => {
        const tickets = await getTicketsForEvent(event.id);
        return tickets.map(
          (ticket): TicketWithEvent => ({
            ...ticket,
            event_name: event.name,
            event_at: event.event_at,
          }),
        );
      }),
    );

    return { success: true, tickets: ticketGroups.flat(), users };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Unable to load tickets.",
    };
  }
}

export async function getTicketsForEventAction(
  eventId: number,
): Promise<GetTicketsResult> {
  try {
    const [tickets, users] = await Promise.all([
      getTicketsForEvent(eventId),
      getUsers(),
    ]);
    return { success: true, tickets, users };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Unable to load tickets.",
    };
  }
}

export async function deleteEventAction(
  id: number,
): Promise<DeleteEventResult> {
  try {
    await deleteEvent(id);
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Unable to delete the event.",
    };
  }
}

export type DeleteTicketResult =
  | { success: true }
  | { success: false; error: string };

export async function deleteTicketAction(
  ticketId: number,
): Promise<DeleteTicketResult> {
  try {
    await deleteTicket(ticketId);
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Unable to delete the ticket.",
    };
  }
}
