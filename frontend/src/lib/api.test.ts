import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createEvent,
  createTicket,
  createTicketsBulk,
  deleteEvent,
  deleteTicket,
  getEvent,
  getEvents,
  getTicket,
  getTicketsForEvent,
  getUsers,
  updateEvent,
  updateTicket,
} from "@/lib/api";

const mockFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch);
});

afterEach(() => {
  mockFetch.mockReset();
  vi.unstubAllGlobals();
});

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe("api client", () => {
  it("fetches events", async () => {
    const events = [{ id: 1, name: "Show" }];
    mockFetch.mockResolvedValue(jsonResponse(events));

    await expect(getEvents()).resolves.toEqual(events);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/events",
      { cache: "no-store" },
    );
  });

  it("creates an event and throws ApiError on failure", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({ error: "Validation failed", details: ["name is required"] }, 400),
    );

    await expect(
      createEvent({
        name: "",
        location: "Venue",
        event_at: "2026-08-20T19:30:00",
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      message: "Validation failed",
      status: 400,
      details: ["name is required"],
    });
  });

  it("fetches a single event", async () => {
    const event = { id: 2, name: "Gig" };
    mockFetch.mockResolvedValue(jsonResponse(event));

    await expect(getEvent(2)).resolves.toEqual(event);
  });

  it("fetches users", async () => {
    const users = [{ id: 1, first_name: "Alice", last_name: "Smith" }];
    mockFetch.mockResolvedValue(jsonResponse(users));

    await expect(getUsers()).resolves.toEqual(users);
  });

  it("creates a ticket for an event", async () => {
    const ticket = { id: 5, event_id: 1, owner_id: 1, cost: 40, has_paid: false };
    mockFetch.mockResolvedValue(jsonResponse(ticket, 201));

    await expect(
      createTicket(1, { owner_id: 1, cost: 40 }),
    ).resolves.toEqual(ticket);
  });

  it("bulk creates tickets and flattens indexed validation errors", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse(
        {
          error: "Validation failed",
          details: [{ index: 0, errors: ["cost is required"] }],
        },
        400,
      ),
    );

    await expect(createTicketsBulk([])).rejects.toEqual(
      expect.objectContaining({
        message: "Validation failed",
        details: ["Ticket 1: cost is required"],
      }),
    );
  });

  it("fetches a single ticket", async () => {
    const ticket = { id: 7, event_id: 1, owner_id: 1, cost: 40, has_paid: false };
    mockFetch.mockResolvedValue(jsonResponse(ticket));

    await expect(getTicket(7)).resolves.toEqual(ticket);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/tickets/7",
      { cache: "no-store" },
    );
  });

  it("updates and deletes tickets", async () => {
    const ticket = { id: 3, has_paid: true };
    mockFetch.mockResolvedValueOnce(jsonResponse(ticket));
    mockFetch.mockResolvedValueOnce(jsonResponse(null, 204));

    await expect(updateTicket(3, { has_paid: true })).resolves.toEqual(ticket);
    await expect(deleteTicket(3)).resolves.toBeUndefined();
  });

  it("updates and deletes events", async () => {
    const event = { id: 4, name: "Updated" };
    mockFetch.mockResolvedValueOnce(jsonResponse(event));
    mockFetch.mockResolvedValueOnce(jsonResponse(null, 204));

    await expect(
      updateEvent(4, {
        name: "Updated",
        location: "Venue",
        event_at: "2026-08-20T19:30:00",
      }),
    ).resolves.toEqual(event);
    await expect(deleteEvent(4)).resolves.toBeUndefined();
  });

  it("fetches tickets for an event", async () => {
    const tickets = [{ id: 1 }];
    mockFetch.mockResolvedValue(jsonResponse(tickets));

    await expect(getTicketsForEvent(9)).resolves.toEqual(tickets);
  });

  it("ApiError preserves status and details", () => {
    const error = new ApiError("Failed", 422, ["bad input"]);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(422);
    expect(error.details).toEqual(["bad input"]);
  });
});
