import BackLink from "@/components/BackLink";
import EditTicketForm from "@/components/TicketEditForm";
import { getEvent, getTicket, getUsers } from "@/lib/api";
import { formatEventDateTime } from "@/lib/dates";
import { sanitizeReturnTo } from "@/lib/navigation";
import { toTicketFormValues } from "@/lib/ticketValidation";
import { notFound } from "next/navigation";

interface EditTicketPageProps {
  params: Promise<{ ticketId: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function EditTicketPage({
  params,
  searchParams,
}: EditTicketPageProps) {
  const { ticketId: ticketIdParam } = await params;
  const { returnTo: returnToParam } = await searchParams;
  const returnTo = sanitizeReturnTo(returnToParam);
  const ticketId = Number(ticketIdParam);

  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    notFound();
  }

  try {
    const ticket = await getTicket(ticketId);
    const event = await getEvent(ticket.event_id);

    let usersError: string | null = null;
    let users: Awaited<ReturnType<typeof getUsers>> = [];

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
            Edit ticket
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Update ticket details for {event.name} (
            {formatEventDateTime(event.event_at)}).
          </p>
        </header>

        <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
          <div className="glass-card h-fit w-full max-w-lg rounded-3xl p-4 sm:p-6">
            {usersError ? (
              <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
                {usersError}
              </div>
            ) : (
              <EditTicketForm
                ticketId={ticketId}
                initialValues={toTicketFormValues(ticket)}
                users={users}
                returnTo={returnTo}
              />
            )}
          </div>
        </div>
      </div>
    );
  } catch {
    notFound();
  }
}
