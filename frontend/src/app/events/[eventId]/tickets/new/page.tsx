import BackLink from "@/components/BackLink";
import CreateTicketForm from "@/components/CreateTicketForm";
import EventLinkChips from "@/components/EventLinkChips";
import { getEvent, getUsers } from "@/lib/api";
import type { Event } from "@/types/event";
import { sanitizeReturnTo } from "@/lib/navigation";
import { notFound } from "next/navigation";

interface NewTicketPageProps {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function NewTicketPage({
  params,
  searchParams,
}: NewTicketPageProps) {
  const { eventId: eventIdParam } = await params;
  const { returnTo: returnToParam } = await searchParams;
  const returnTo = sanitizeReturnTo(returnToParam);
  const eventId = Number(eventIdParam);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    notFound();
  }

  let event: Event | null = null;
  let usersError: string | null = null;
  let users: Awaited<ReturnType<typeof getUsers>> = [];

  try {
    event = await getEvent(eventId);
  } catch {
    notFound();
  }

  try {
    users = await getUsers();
  } catch (err) {
    usersError =
      err instanceof Error ? err.message : "Unable to load users from the API.";
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-4 pr-36 sm:px-6 sm:py-5 sm:pr-6">
        <BackLink href={returnTo} />
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Add tickets
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Create one or more tickets for {event.name}.
        </p>
        <EventLinkChips
          website_link={event.website_link}
          spotify_link={event.spotify_link}
          className="mt-3"
        />
      </header>

      <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
        <div className="glass-card h-fit w-full max-w-lg rounded-3xl p-4 sm:p-6">
          {usersError ? (
            <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
              {usersError}
            </div>
          ) : (
            <CreateTicketForm
              eventId={eventId}
              users={users}
              returnTo={returnTo}
            />
          )}
        </div>
      </div>
    </div>
  );
}
