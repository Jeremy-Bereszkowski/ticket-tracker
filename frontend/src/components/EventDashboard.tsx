"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { deleteEventAction } from "@/app/actions";
import type { Event } from "@/types/event";
import { eventDateKey, isUpcomingEvent, toDateKey } from "@/lib/dates";
import EventAgenda from "@/components/EventAgenda";
import EventList from "@/components/EventList";
import EventTicketsPanel from "@/components/EventTicketsPanel";
import MonthCalendar from "@/components/MonthCalendar";
import TicketTableView from "@/components/TicketTableView";
import type { DashboardViewMode } from "@/types/ticketTable";

interface EventDashboardProps {
  events: Event[];
  viewMode: DashboardViewMode;
}

export default function EventDashboard({ events, viewMode }: EventDashboardProps) {
  const router = useRouter();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const todayKey = toDateKey(today);

  const upcomingEvents = useMemo(
    () => events.filter((event) => isUpcomingEvent(event.event_at, todayKey)),
    [events, todayKey],
  );

  const dateFilteredEvents = useMemo(() => {
    if (selectedDateKey) {
      return events.filter(
        (event) => eventDateKey(event.event_at) === selectedDateKey,
      );
    }

    return upcomingEvents;
  }, [events, selectedDateKey, upcomingEvents]);

  const visibleEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return dateFilteredEvents;
    }

    return dateFilteredEvents.filter(
      (event) =>
        event.name.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query),
    );
  }, [dateFilteredEvents, searchQuery]);

  const selectedEvent = useMemo(() => {
    if (selectedEventId === null) {
      return null;
    }

    return events.find((event) => event.id === selectedEventId) ?? null;
  }, [events, selectedEventId]);

  function handleSelectDate(dateKey: string) {
    setSelectedDateKey((current) => (current === dateKey ? null : dateKey));
  }

  function handleSelectEvent(event: Event) {
    setSelectedEventId((current) =>
      current === event.id ? null : event.id,
    );
    setSidebarOpen(false);
  }

  function handleCloseTickets() {
    setSelectedEventId(null);
  }

  useEffect(() => {
    if (selectedEventId === null) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      if (
        target.closest("[data-tickets-panel]") ||
        target.closest("[data-event-list-item]") ||
        target.closest("[role='dialog']") ||
        target.closest(".glass-menu")
      ) {
        return;
      }

      setSelectedEventId(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [selectedEventId]);

  function handleMonthChange(nextYear: number, nextMonth: number) {
    setYear(nextYear);
    setMonth(nextMonth);
  }

  async function handleDeleteEvent(eventId: number) {
    setDeletingEventId(eventId);
    setDeleteError(null);

    const result = await deleteEventAction(eventId);

    if (!result.success) {
      setDeleteError(result.error);
      setDeletingEventId(null);
      return;
    }

    router.refresh();
    setDeletingEventId(null);
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }
  }

  const sidebarBody = (
    <>
      <div className="border-b border-[var(--hairline)] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Events</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {selectedDateKey
                ? searchQuery.trim()
                  ? `${visibleEvents.length} match${visibleEvents.length === 1 ? "" : "es"} for selected day`
                  : "Showing events for the selected day"
                : searchQuery.trim()
                  ? `${visibleEvents.length} of ${upcomingEvents.length} upcoming event${upcomingEvents.length === 1 ? "" : "s"}`
                  : `${upcomingEvents.length} upcoming event${upcomingEvents.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <Link
            href="/events/new"
            className="btn-primary inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-sm font-medium"
          >
            New event
          </Link>
        </div>
        {selectedDateKey && (
          <button
            type="button"
            onClick={() => setSelectedDateKey(null)}
            className="mt-2 text-sm font-medium text-violet-700 dark:text-violet-400 hover:text-violet-900 dark:hover:text-violet-800 dark:text-violet-300"
          >
            Clear filter
          </button>
        )}
        {deleteError && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{deleteError}</p>
        )}
        <label htmlFor="event-search" className="sr-only">
          Search events
        </label>
        <input
          id="event-search"
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search by name or location…"
          autoComplete="off"
          className="glass-input mt-3 block w-full rounded-xl px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EventList
          events={visibleEvents}
          selectedEventId={selectedEventId}
          onSelectEvent={handleSelectEvent}
          onDeleteEvent={handleDeleteEvent}
          deletingEventId={deletingEventId}
          emptyMessage={
            searchQuery.trim()
              ? "No events match your search."
              : undefined
          }
        />
      </div>
    </>
  );

  return (
    <div className="flex h-full min-h-0 flex-1">
      {viewMode === "calendar" && (
        <>
          <aside className="glass-panel hidden h-full min-h-0 w-1/5 shrink-0 flex-col rounded-none border-y-0 border-l-0 lg:flex">
            {sidebarBody}
          </aside>

          <button
            type="button"
            aria-label="Close events"
            onClick={() => setSidebarOpen(false)}
            className={`fixed inset-0 z-30 hidden bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:block lg:hidden ${
              sidebarOpen
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          />
          <aside
            className={`glass-slideout fixed inset-y-0 left-0 z-40 hidden w-80 max-w-[85vw] flex-col rounded-none border-y-0 border-l-0 transition-transform duration-300 ease-in-out md:flex lg:hidden ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close events"
                className="rounded-full p-1.5 text-zinc-500 transition-colors hover:bg-white/50 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>
            {sidebarBody}
          </aside>
        </>
      )}

      <section className="relative min-h-0 flex-1 overflow-hidden">
        {viewMode === "calendar" ? (
          <>
            <div className="hidden h-full md:block">
              <MonthCalendar
                events={events}
                year={year}
                month={month}
                selectedDateKey={selectedDateKey}
                onSelectDate={handleSelectDate}
                onMonthChange={handleMonthChange}
                onOpenSidebar={() => setSidebarOpen(true)}
              />
            </div>

            <div className="h-full md:hidden">
              <EventAgenda
                events={upcomingEvents}
                selectedEventId={selectedEventId}
                onSelectEvent={handleSelectEvent}
                onDeleteEvent={handleDeleteEvent}
                deletingEventId={deletingEventId}
              />
            </div>

            <button
              type="button"
              aria-label="Close tickets panel"
              onClick={handleCloseTickets}
              className={`absolute inset-0 z-10 bg-black/30 transition-opacity duration-300 lg:bg-transparent ${
                selectedEvent
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            />
            <div
              data-tickets-panel
              className={`glass-sheet absolute inset-y-0 left-0 z-20 w-full rounded-none border-y-0 border-l-0 transition-transform duration-300 ease-in-out sm:w-96 lg:w-1/4 ${
                selectedEvent
                  ? "translate-x-0"
                  : "-translate-x-full pointer-events-none"
              }`}
            >
              {selectedEvent && (
                <EventTicketsPanel
                  event={selectedEvent}
                  onClose={handleCloseTickets}
                />
              )}
            </div>
          </>
        ) : (
          <TicketTableView />
        )}
      </section>
    </div>
  );
}
