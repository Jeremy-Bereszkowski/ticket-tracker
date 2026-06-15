import EventDashboard from "@/components/EventDashboard";
import { getEvents } from "@/lib/api";
import type { Event } from "@/types/event";

export default async function Home() {
  let events: Event[] = [];
  let error: string | null = null;

  try {
    events = await getEvents();
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Unable to load events from the API.";
  }

  console.log(events);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-zinc-100">
      <header className="border-b border-zinc-200 bg-white px-6 py-5">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Ticket Tracker
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Events from the Express API
        </p>
      </header>

      {error ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-lg border border-red-200 bg-red-50 px-6 py-5 text-center">
            <p className="font-medium text-red-800">Could not load events</p>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <p className="mt-3 text-sm text-red-600">
              Make sure the API is running on port 3000.
            </p>
          </div>
        </div>
      ) : (
        <EventDashboard events={events} />
      )}
    </div>
  );
}
