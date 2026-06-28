import type { Event, EventInput } from "@/types/event";
import type { Ticket, TicketBulkInput, TicketInput } from "@/types/ticket";
import type { User } from "@/types/user";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  status: number;
  details?: string[];

  constructor(message: string, status: number, details?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function getEvents(): Promise<Event[]> {
  const response = await fetch(`${API_URL}/api/events`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch events (${response.status})`);
  }

  return response.json();
}

export async function createEvent(input: EventInput): Promise<Event> {
  const response = await fetch(`${API_URL}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      details?: string[];
    } | null;

    throw new ApiError(
      body?.error ?? `Failed to create event (${response.status})`,
      response.status,
      body?.details,
    );
  }

  return response.json();
}

export async function getEvent(id: number): Promise<Event> {
  const response = await fetch(`${API_URL}/api/events/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch event (${response.status})`);
  }

  const body = await response.json();
  return body as Event;
}

export async function getUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}/api/users`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch users (${response.status})`);
  }

  return response.json();
}

export async function createTicket(
  eventId: number,
  input: TicketInput,
): Promise<Ticket> {
  const response = await fetch(`${API_URL}/api/events/${eventId}/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      details?: string[];
    } | null;

    throw new ApiError(
      body?.error ?? `Failed to create ticket (${response.status})`,
      response.status,
      body?.details,
    );
  }

  return response.json();
}

export async function createTicketsBulk(
  tickets: TicketBulkInput[],
): Promise<Ticket[]> {
  const response = await fetch(`${API_URL}/api/tickets/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tickets }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      details?: string[] | { index: number; errors: string[] }[];
    } | null;

    const details = Array.isArray(body?.details)
      ? body.details.flatMap((detail) => {
          if (typeof detail === "string") {
            return detail;
          }

          return detail.errors.map(
            (message) => `Ticket ${detail.index + 1}: ${message}`,
          );
        })
      : undefined;

    throw new ApiError(
      body?.error ?? `Failed to create tickets (${response.status})`,
      response.status,
      details,
    );
  }

  const payload = (await response.json()) as { tickets: Ticket[] };
  return payload.tickets;
}

export async function getTicket(id: number): Promise<Ticket> {
  const response = await fetch(`${API_URL}/api/tickets/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ticket (${response.status})`);
  }

  return response.json();
}

export async function getTicketsForEvent(eventId: number): Promise<Ticket[]> {
  const response = await fetch(`${API_URL}/api/events/${eventId}/tickets`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch tickets (${response.status})`);
  }

  return response.json();
}

export async function updateTicket(
  id: number,
  input: Partial<TicketInput>,
): Promise<Ticket> {
  const response = await fetch(`${API_URL}/api/tickets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      details?: string[];
    } | null;

    throw new ApiError(
      body?.error ?? `Failed to update ticket (${response.status})`,
      response.status,
      body?.details,
    );
  }

  return response.json();
}

export async function deleteTicket(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/tickets/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete ticket (${response.status})`);
  }
}

export async function updateEvent(
  id: number,
  input: EventInput,
): Promise<Event> {
  const response = await fetch(`${API_URL}/api/events/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      details?: string[];
    } | null;

    throw new ApiError(
      body?.error ?? `Failed to update event (${response.status})`,
      response.status,
      body?.details,
    );
  }

  return response.json();
}

export async function deleteEvent(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/events/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete event (${response.status})`);
  }
}
