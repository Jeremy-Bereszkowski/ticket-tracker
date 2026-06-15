import type { Event } from "@/types/event";
import { eventDateKey, formatEventDateTime } from "@/lib/dates";

interface EventListProps {
  events: Event[];
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
}

export default function EventList({
  events,
  selectedDateKey,
  onSelectDate,
}: EventListProps) {
  if (events.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-500">
        No events found.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200">
      {events.map((event) => {
        const dateKey = eventDateKey(event.event_at);
        const isSelected = selectedDateKey === dateKey;

        return (
          <li key={event.id}>
            <button
              type="button"
              onClick={() => onSelectDate(dateKey)}
              className={`w-full px-5 py-4 text-left transition-colors hover:bg-zinc-50 ${
                isSelected ? "bg-violet-50 hover:bg-violet-50" : ""
              }`}
            >
              <p className="font-medium text-zinc-900">{event.name}</p>
              <p className="mt-1 text-sm text-zinc-600">{event.location}</p>
              <p className="mt-2 text-xs text-zinc-500">
                {formatEventDateTime(event.event_at)}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
