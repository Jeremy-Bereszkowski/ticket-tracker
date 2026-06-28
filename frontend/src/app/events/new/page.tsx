import BackLink from "@/components/BackLink";
import CreateEventForm from "@/components/CreateEventForm";
import { getUsers } from "@/lib/api";

export default async function NewEventPage() {
  let users: Awaited<ReturnType<typeof getUsers>> = [];

  try {
    users = await getUsers();
  } catch {
    users = [];
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-4 pr-36 sm:px-6 sm:py-5 sm:pr-6">
        <BackLink href="/" />
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Create event
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Add a new event to the calendar. You can optionally add tickets now.
        </p>
      </header>

      <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
        <div className="glass-card h-fit w-full max-w-lg rounded-3xl p-4 sm:p-6">
          <CreateEventForm users={users} />
        </div>
      </div>
    </div>
  );
}
