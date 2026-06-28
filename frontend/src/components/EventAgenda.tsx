"use client";

import { useMemo } from "react";
import EventList from "@/components/EventList";
import type { Event } from "@/types/event";
import { eventDateKey, formatDateHeading } from "@/lib/dates";

interface EventAgendaProps {
  events: Event[];
  selectedEventId: number | null;
  onSelectEvent: (event: Event) => void;
  onDeleteEvent: (eventId: number) => void;
  deletingEventId: number | null;
  emptyMessage?: string;
}

export default function EventAgenda({
  events,
  selectedEventId,
  onSelectEvent,
  onDeleteEvent,
  deletingEventId,
  emptyMessage = "No upcoming events.",
}: EventAgendaProps) {
  const groupedByDate = useMemo(() => {
    const groups = new Map<string, Event[]>();

    for (const event of events) {
      const key = eventDateKey(event.event_at);
      const existing = groups.get(key) ?? [];
      existing.push(event);
      groups.set(key, existing);
    }

    return [...groups.entries()].sort(([left], [right]) =>
      left.localeCompare(right),
    );
  }, [events]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groupedByDate.length === 0 ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {emptyMessage}
          </div>
        ) : (
          groupedByDate.map(([dateKey, dateEvents]) => (
            <section
              key={dateKey}
              className="relative [&:has([data-menu-open])]:z-30"
            >
              <h3 className="sticky top-0 z-10 bg-white/55 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur-xl dark:bg-zinc-900/55 dark:text-zinc-400">
                {formatDateHeading(dateKey)}
              </h3>
              <EventList
                events={dateEvents}
                selectedEventId={selectedEventId}
                onSelectEvent={onSelectEvent}
                onDeleteEvent={onDeleteEvent}
                deletingEventId={deletingEventId}
              />
            </section>
          ))
        )}
      </div>
    </div>
  );
}
