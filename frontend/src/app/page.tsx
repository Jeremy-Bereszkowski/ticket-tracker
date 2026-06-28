import { Suspense } from "react";
import DashboardShell from "@/components/DashboardShell";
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

  if (error) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col">
        <header className="glass-panel m-3 rounded-3xl px-4 py-4 pr-36 sm:px-6 sm:py-5 sm:pr-6">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
            Gigs 🤘
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            A safe space for fun
          </p>
        </header>

        <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
          <div className="glass-card max-w-md rounded-3xl px-4 py-4 text-center sm:px-6 sm:py-5">
            <p className="font-medium text-red-600 dark:text-red-300">
              Could not load events
            </p>
            <p className="mt-2 text-sm text-red-500 dark:text-red-400">{error}</p>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
              Make sure the API is running on port 3000.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex h-full min-h-0 flex-1 items-center justify-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
        </div>
      }
    >
      <DashboardShell events={events} />
    </Suspense>
  );
}
