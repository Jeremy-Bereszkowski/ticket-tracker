"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EventLinkChips from "@/components/EventLinkChips";
import type { Event } from "@/types/event";
import { formatEventDateTime } from "@/lib/dates";
import { appendReturnTo } from "@/lib/navigation";
import { useCurrentReturnTo } from "@/lib/useCurrentReturnTo";

interface EventListProps {
  events: Event[];
  selectedEventId: number | null;
  onSelectEvent: (event: Event) => void;
  onDeleteEvent: (eventId: number) => void;
  deletingEventId: number | null;
  emptyMessage?: string;
}

function MoreIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM10 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM11.5 15.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0Z" />
    </svg>
  );
}

export default function EventList({
  events,
  selectedEventId,
  onSelectEvent,
  onDeleteEvent,
  deletingEventId,
  emptyMessage = "No events found.",
}: EventListProps) {
  const returnTo = useCurrentReturnTo();
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (openMenuId === null) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  if (events.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
    <ul className="divide-y divide-[var(--hairline)]">
      {events.map((event) => {
        const isSelected = selectedEventId === event.id;
        const isDeleting = deletingEventId === event.id;
        const isMenuOpen = openMenuId === event.id;

        return (
          <li
            key={event.id}
            className={`flex items-stretch ${isMenuOpen ? "relative z-30" : ""}`}
          >
            <button
              type="button"
              data-event-list-item
              onClick={() => onSelectEvent(event)}
              disabled={isDeleting}
              className={`min-w-0 flex-1 px-5 py-4 text-left transition-colors hover:bg-white/50 dark:hover:bg-white/10 disabled:opacity-50 ${
                isSelected ? "bg-[var(--accent-soft)] hover:bg-[var(--accent-soft)]" : ""
              }`}
            >
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{event.name}</p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{event.location}</p>
              <p className="mt-2 text-xs text-zinc-500">
                {formatEventDateTime(event.event_at)}
              </p>
              <EventLinkChips
                website_link={event.website_link}
                spotify_link={event.spotify_link}
                className="mt-2"
                onLinkClick={(clickEvent) => clickEvent.stopPropagation()}
              />
            </button>

            <div
              ref={isMenuOpen ? menuRef : undefined}
              className="relative shrink-0 self-start py-3 pr-3"
              {...(isMenuOpen ? { "data-menu-open": true } : {})}
            >
              <button
                type="button"
                aria-label={`Options for ${event.name}`}
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                disabled={isDeleting}
                onClick={() =>
                  setOpenMenuId((current) =>
                    current === event.id ? null : event.id,
                  )
                }
                className="rounded-full p-1.5 text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-white/50 dark:hover:bg-white/10 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-50"
              >
                <MoreIcon />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="glass-menu absolute right-0 top-full z-30 mt-1.5 min-w-40 rounded-2xl py-1.5"
                >
                  <Link
                    href={appendReturnTo(
                      `/events/${event.id}/tickets/new`,
                      returnTo,
                    )}
                    role="menuitem"
                    onClick={() => setOpenMenuId(null)}
                    className="block w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-white/50 dark:hover:bg-white/10"
                  >
                    Add tickets
                  </Link>
                  <div
                    role="separator"
                    aria-orientation="horizontal"
                    className="my-1 border-t border-[var(--hairline)]"
                  />
                  <Link
                    href={appendReturnTo(
                      `/events/${event.id}/edit`,
                      returnTo,
                    )}
                    role="menuitem"
                    onClick={() => setOpenMenuId(null)}
                    className="block w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-white/50 dark:hover:bg-white/10"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenuId(null);
                      setEventToDelete(event);
                    }}
                    className="block w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 transition-colors hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
    <ConfirmDialog
      open={eventToDelete !== null}
      title="Delete event?"
      message={
        eventToDelete
          ? `"${eventToDelete.name}" and all of its tickets will be permanently deleted. This cannot be undone.`
          : ""
      }
      confirmLabel="Delete"
      isDestructive
      isPending={
        eventToDelete !== null && deletingEventId === eventToDelete.id
      }
      onClose={() => setEventToDelete(null)}
      onConfirm={() => {
        if (!eventToDelete) {
          return;
        }

        onDeleteEvent(eventToDelete.id);
        setEventToDelete(null);
      }}
    />
    </>
  );
}
