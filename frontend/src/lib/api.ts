import type { Event } from "@/types/event";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

export async function getEvents(): Promise<Event[]> {
  const response = await fetch(`${API_URL}/api/events`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch events (${response.status})`);
  }

  return response.json();
}
