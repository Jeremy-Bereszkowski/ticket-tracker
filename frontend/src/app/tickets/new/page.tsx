import BackLink from "@/components/BackLink";
import CreateTicketForm from "@/components/CreateTicketForm";
import { getEvents, getUsers } from "@/lib/api";
import { sanitizeReturnTo } from "@/lib/navigation";

interface NewTicketPageProps {
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function NewTicketPage({
  searchParams,
}: NewTicketPageProps) {
  const { returnTo: returnToParam } = await searchParams;
  const returnTo = sanitizeReturnTo(returnToParam);
  let eventsError: string | null = null;
  let usersError: string | null = null;
  let events: Awaited<ReturnType<typeof getEvents>> = [];
  let users: Awaited<ReturnType<typeof getUsers>> = [];

  try {
    events = await getEvents();
  } catch (err) {
    eventsError =
      err instanceof Error ? err.message : "Unable to load events from the API.";
  }

  try {
    users = await getUsers();
  } catch (err) {
    usersError =
      err instanceof Error ? err.message : "Unable to load users from the API.";
  }

  const loadError = eventsError ?? usersError;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-4 pr-36 sm:px-6 sm:py-5 sm:pr-6">
        <BackLink href={returnTo} />
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Add tickets
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Choose an event and create one or more tickets.
        </p>
      </header>

      <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
        <div className="glass-card h-fit w-full max-w-lg rounded-3xl p-4 sm:p-6">
          {loadError ? (
            <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
              {loadError}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
              No events found. Create an event before adding tickets.
            </div>
          ) : (
            <CreateTicketForm events={events} users={users} returnTo={returnTo} />
          )}
        </div>
      </div>
    </div>
  );
}
