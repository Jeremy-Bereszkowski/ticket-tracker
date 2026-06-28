"use client";

import type { Event } from "@/types/event";
import {
  eventDateKey,
  formatEventTime,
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
  onOpenSidebar?: () => void;
}

function MenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M2.5 5.75A.75.75 0 0 1 3.25 5h13.5a.75.75 0 0 1 0 1.5H3.25a.75.75 0 0 1-.75-.75Zm0 4.25a.75.75 0 0 1 .75-.75h13.5a.75.75 0 0 1 0 1.5H3.25a.75.75 0 0 1-.75-.75Zm.75 3.5a.75.75 0 0 0 0 1.5h13.5a.75.75 0 0 0 0-1.5H3.25Z"
        clipRule="evenodd"
      />
    </svg>
  );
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
  onOpenSidebar,
}: MonthCalendarProps) {
  const eventsByDate = groupEventsByDate(events);
  const calendarDays = getCalendarDays(year, month);
  const monthLabel = formatMonthLabel(year, month);
  const todayKey = toDateKey(new Date());

  function shiftMonth(offset: number) {
    const next = new Date(year, month + offset, 1);
    onMonthChange(next.getFullYear(), next.getMonth());
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-[var(--hairline)] px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2">
          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Open events"
              className="btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 lg:hidden"
            >
              <MenuIcon />
              Events
            </button>
          )}
          <h2 className="heading-on-glass text-base font-semibold sm:text-lg">{monthLabel}</h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="btn-glass rounded-full px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 sm:px-3.5"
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
            className="btn-glass rounded-full px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 sm:px-3.5"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="btn-glass rounded-full px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 sm:px-3.5"
            aria-label="Next month"
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-[var(--hairline)] text-center text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400 sm:text-xs">
        {WEEKDAY_LABELS.map((label, columnIndex) => (
          <div
            key={label}
            className={`px-1 py-2 sm:px-2 sm:py-3 ${isWeekendColumn(columnIndex) ? "bg-white/20 dark:bg-white/[0.03]" : ""}`}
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
                className={`min-h-20 border-b border-r border-[var(--hairline)] lg:min-h-24 ${
                  isWeekend ? "bg-white/15 dark:bg-white/[0.02]" : "bg-white/[0.06] dark:bg-transparent"
                }`}
              />
            );
          }

          const dateKey = toDateKey(day);
          const dayEvents = eventsByDate.get(dateKey) ?? [];
          const isSelected = selectedDateKey === dateKey;
          const isToday = todayKey === dateKey;
          const isPast = dateKey < todayKey;
          const inCurrentMonth = isSameMonth(day, year, month);

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              className={`flex min-h-20 flex-col border-b border-r border-[var(--hairline)] p-1 text-left transition-colors hover:bg-white/50 dark:hover:bg-white/10 sm:p-2 lg:min-h-24 ${
                isSelected ? "ring-1 ring-inset ring-[var(--accent-ring)] !bg-[var(--accent-soft)]" : ""
              } ${
                isPast
                  ? isWeekend
                    ? "bg-white/10 dark:bg-black/20 text-zinc-400 dark:text-zinc-500"
                    : "bg-white/[0.04] dark:bg-black/10 text-zinc-400 dark:text-zinc-500"
                  : inCurrentMonth
                    ? isWeekend
                      ? "bg-white/25 dark:bg-white/[0.04]"
                      : "bg-white/45 dark:bg-white/[0.06]"
                    : isWeekend
                      ? "bg-white/10 dark:bg-white/[0.02] text-zinc-400 dark:text-zinc-500"
                      : "bg-white/[0.04] dark:bg-transparent text-zinc-400 dark:text-zinc-500"
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center self-start rounded-full text-xs sm:h-7 sm:w-7 sm:text-sm ${
                  isToday
                    ? "bg-[var(--accent)] font-semibold text-white shadow-[0_2px_8px_-2px_var(--accent-ring)]"
                    : isPast
                      ? "font-medium text-zinc-400 dark:text-zinc-500"
                      : "font-medium text-zinc-800 dark:text-zinc-200"
                }`}
              >
                {day.getDate()}
              </span>

              <div className="flex w-full flex-1 flex-col justify-center gap-1.5">
                {dayEvents.slice(0, 2).map((event) => (
                  <p
                    key={event.id}
                    className={`flex w-full min-w-0 gap-1 rounded-lg px-1.5 py-1 text-[11px] font-medium sm:py-2 ${
                      isPast
                        ? "bg-violet-400/10 text-violet-500/50 dark:bg-violet-400/[0.06] dark:text-violet-300/40"
                        : "bg-violet-500/15 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200"
                    }`}
                  >
                    <span className="shrink-0 tabular-nums">{formatEventTime(event.event_at)} -</span>
                    <span className="truncate">{event.name}</span>
                  </p>
                ))}
                {dayEvents.length > 2 && (
                  <p
                    className={`text-center text-[11px] ${isPast ? "text-zinc-500" : "text-zinc-500 dark:text-zinc-400"}`}
                  >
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
