"use client";

import type { Event } from "@/types/event";
import {
  eventDateKey,
  formatMonthLabel,
  getCalendarDays,
  isSameMonth,
  toDateKey,
} from "@/lib/dates";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function isWeekendColumn(columnIndex: number): boolean {
  return columnIndex % 7 >= 5;
}

function isWeekendDay(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

interface MonthCalendarProps {
  events: Event[];
  year: number;
  month: number;
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
  onMonthChange: (year: number, month: number) => void;
}

function groupEventsByDate(events: Event[]): Map<string, Event[]> {
  const grouped = new Map<string, Event[]>();

  for (const event of events) {
    const key = eventDateKey(event.event_at);
    const existing = grouped.get(key) ?? [];
    existing.push(event);
    grouped.set(key, existing);
  }

  return grouped;
}

export default function MonthCalendar({
  events,
  year,
  month,
  selectedDateKey,
  onSelectDate,
  onMonthChange,
}: MonthCalendarProps) {
  const eventsByDate = groupEventsByDate(events);
  const calendarDays = getCalendarDays(year, month);
  const monthLabel = formatMonthLabel(year, month);

  function shiftMonth(offset: number) {
    const next = new Date(year, month + offset, 1);
    onMonthChange(next.getFullYear(), next.getMonth());
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-zinc-900">{monthLabel}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50"
            aria-label="Previous month"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => {
              const today = new Date();
              onMonthChange(today.getFullYear(), today.getMonth());
            }}
            className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50"
            aria-label="Next month"
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50 text-center text-xs font-medium uppercase tracking-wide text-zinc-500">
        {WEEKDAY_LABELS.map((label, columnIndex) => (
          <div
            key={label}
            className={`px-2 py-3 ${isWeekendColumn(columnIndex) ? "bg-zinc-100/80" : ""}`}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid flex-1 auto-rows-fr grid-cols-7">
        {calendarDays.map((day, index) => {
          const isWeekend = day ? isWeekendDay(day) : isWeekendColumn(index);

          if (!day) {
            return (
              <div
                key={`empty-${index}`}
                className={`min-h-24 border-b border-r border-zinc-200 ${
                  isWeekend ? "bg-zinc-100/80" : "bg-zinc-50/60"
                }`}
              />
            );
          }

          const dateKey = toDateKey(day);
          const dayEvents = eventsByDate.get(dateKey) ?? [];
          const isSelected = selectedDateKey === dateKey;
          const isToday = toDateKey(new Date()) === dateKey;
          const inCurrentMonth = isSameMonth(day, year, month);

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              className={`min-h-24 border-b border-r border-zinc-200 p-2 text-left transition-colors hover:bg-zinc-50 ${
                isSelected ? "bg-violet-50 ring-1 ring-inset ring-violet-300" : ""
              } ${
                inCurrentMonth
                  ? isWeekend
                    ? "bg-zinc-100/70"
                    : "bg-white"
                  : isWeekend
                    ? "bg-zinc-100/80 text-zinc-400"
                    : "bg-zinc-50/60 text-zinc-400"
              }`}
            >
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm ${
                  isToday
                    ? "bg-violet-600 font-semibold text-white"
                    : "font-medium text-zinc-800"
                }`}
              >
                {day.getDate()}
              </span>

              <div className="mt-1 space-y-1">
                {dayEvents.slice(0, 2).map((event) => (
                  <p
                    key={event.id}
                    className="truncate rounded bg-violet-100 px-1.5 py-0.5 text-[11px] font-medium text-violet-800"
                  >
                    {event.name}
                  </p>
                ))}
                {dayEvents.length > 2 && (
                  <p className="px-1 text-[11px] text-zinc-500">
                    +{dayEvents.length - 2} more
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
