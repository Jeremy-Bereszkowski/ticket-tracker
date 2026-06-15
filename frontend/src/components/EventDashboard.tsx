"use client";

import { useMemo, useState } from "react";
import type { Event } from "@/types/event";
import { eventDateKey } from "@/lib/dates";
import EventList from "@/components/EventList";
import MonthCalendar from "@/components/MonthCalendar";

interface EventDashboardProps {
  events: Event[];
}

export default function EventDashboard({ events }: EventDashboardProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const visibleEvents = useMemo(() => {
    if (!selectedDateKey) {
      return events;
    }

    return events.filter(
      (event) => eventDateKey(event.event_at) === selectedDateKey,
    );
  }, [events, selectedDateKey]);

  function handleSelectDate(dateKey: string) {
    setSelectedDateKey((current) => (current === dateKey ? null : dateKey));
  }

  function handleMonthChange(nextYear: number, nextMonth: number) {
    setYear(nextYear);
    setMonth(nextMonth);
  }

  return (
    <div className="flex h-full min-h-0 flex-1">
      <aside className="flex w-full max-w-md flex-col border-r border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-zinc-900">Events</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {selectedDateKey
              ? "Showing events for the selected day"
              : `${events.length} upcoming event${events.length === 1 ? "" : "s"}`}
          </p>
          {selectedDateKey && (
            <button
              type="button"
              onClick={() => setSelectedDateKey(null)}
              className="mt-2 text-sm font-medium text-violet-700 hover:text-violet-900"
            >
              Clear filter
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <EventList
            events={visibleEvents}
            selectedDateKey={selectedDateKey}
            onSelectDate={handleSelectDate}
          />
        </div>
      </aside>

      <section className="min-h-0 flex-1 bg-white">
        <MonthCalendar
          events={events}
          year={year}
          month={month}
          selectedDateKey={selectedDateKey}
          onSelectDate={handleSelectDate}
          onMonthChange={handleMonthChange}
        />
      </section>
    </div>
  );
}
