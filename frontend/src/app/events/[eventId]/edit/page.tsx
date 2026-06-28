import BackLink from "@/components/BackLink";
import EditEventForm from "@/components/EditEventForm";
import { getEvent } from "@/lib/api";
import { toEventFormValues } from "@/lib/eventValidation";
import { sanitizeReturnTo } from "@/lib/navigation";
import { notFound } from "next/navigation";

interface EditEventPageProps {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function EditEventPage({
  params,
  searchParams,
}: EditEventPageProps) {
  const { eventId: eventIdParam } = await params;
  const { returnTo: returnToParam } = await searchParams;
  const returnTo = sanitizeReturnTo(returnToParam);
  const eventId = Number(eventIdParam);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    notFound();
  }

  try {
    const event = await getEvent(eventId);

    return (
      <div className="flex h-full min-h-0 flex-1 flex-col">
        <header className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-4 pr-36 sm:px-6 sm:py-5 sm:pr-6">
          <BackLink href={returnTo} />
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Edit event
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Update the details for {event.name}.
          </p>
        </header>

        <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
          <div className="glass-card h-fit w-full max-w-lg rounded-3xl p-4 sm:p-6">
            <EditEventForm
              eventId={eventId}
              initialValues={toEventFormValues(event)}
              returnTo={returnTo}
            />
          </div>
        </div>
      </div>
    );
  } catch {
    notFound();
  }
}
