"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EventLinkChips from "@/components/EventLinkChips";
import {
  deleteTicketAction,
  getTicketsForEventAction,
} from "@/app/actions";
import type { Event } from "@/types/event";
import type { Ticket } from "@/types/ticket";
import type { User } from "@/types/user";
import { formatEventDateTime } from "@/lib/dates";
import { appendReturnTo } from "@/lib/navigation";
import { useCurrentReturnTo } from "@/lib/useCurrentReturnTo";

interface EventTicketsPanelProps {
  event: Event;
  onClose: () => void;
}

function formatCost(cost: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cost);
}

function getUserName(users: User[], userId: number): string {
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) {
    return `User #${userId}`;
  }

  return `${user.first_name} ${user.last_name}`.trim();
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

export default function EventTicketsPanel({
  event,
  onClose,
}: EventTicketsPanelProps) {
  const returnTo = useCurrentReturnTo();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { assignedTickets, unassignedTickets } = useMemo(() => {
    const assigned: Ticket[] = [];
    const unassigned: Ticket[] = [];

    for (const ticket of tickets) {
      if (ticket.holder_id === null) {
        unassigned.push(ticket);
      } else {
        assigned.push(ticket);
      }
    }

    return { assignedTickets: assigned, unassignedTickets: unassigned };
  }, [tickets]);

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      setError(null);

      try {
        const result = await getTicketsForEventAction(event.id);
        if (!cancelled) {
          if (result.success) {
            setTickets(result.tickets);
            setUsers(result.users);
          } else {
            setError(result.error);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load tickets.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, [event.id]);

  useEffect(() => {
    if (openMenuId === null) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  async function handleDeleteTicket(ticketId: number) {
    setOpenMenuId(null);
    setActionError(null);
    setDeletingTicketId(ticketId);

    const result = await deleteTicketAction(ticketId);

    if (!result.success) {
      setActionError(result.error);
      setDeletingTicketId(null);
      return;
    }

    setTickets((current) => current.filter((ticket) => ticket.id !== ticketId));
    setDeletingTicketId(null);
  }

  function renderTicketItem(ticket: Ticket) {
    const isMenuOpen = openMenuId === ticket.id;
    const isDeleting = deletingTicketId === ticket.id;
    const isBusy = isDeleting;

    return (
      <li key={ticket.id} className="px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {ticket.holder_id !== null
                  ? getUserName(users, ticket.holder_id)
                  : "Unassigned"}
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                  ticket.has_paid
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {ticket.has_paid ? "Paid" : "Unpaid"}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {formatCost(ticket.cost)}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Owner {getUserName(users, ticket.owner_id)}
            </p>
          </div>

          <div
            ref={isMenuOpen ? menuRef : undefined}
            className="relative shrink-0"
          >
            <button
              type="button"
              aria-label={`Options for ticket ${ticket.id}`}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              disabled={isBusy}
              onClick={() =>
                setOpenMenuId((current) =>
                  current === ticket.id ? null : ticket.id,
                )
              }
              className="rounded-full p-1 text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-white/50 dark:hover:bg-white/10 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-50"
            >
              <MoreIcon />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                className="glass-menu absolute right-0 top-full z-10 mt-1.5 min-w-40 rounded-2xl py-1.5"
              >
                <Link
                  href={appendReturnTo(
                    `/tickets/${ticket.id}/edit`,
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
                    setTicketToDelete(ticket);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 transition-colors hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div className="border-b border-[var(--hairline)] px-4 py-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="heading-on-glass truncate font-semibold">
              {event.name}
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {event.location}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {formatEventDateTime(event.event_at)}
            </p>
            <EventLinkChips
              website_link={event.website_link}
              spotify_link={event.spotify_link}
              className="mt-2"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tickets panel"
            className="shrink-0 rounded-full p-1 text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-white/50 dark:hover:bg-white/10 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
              />
            </svg>
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tickets</p>
          <Link
            href={appendReturnTo(`/events/${event.id}/tickets/new`, returnTo)}
            className="btn-primary inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-sm font-medium"
          >
            Add ticket
          </Link>
        </div>
        {actionError && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{actionError}</p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex h-32 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
            Loading tickets…
          </div>
        ) : error ? (
          <div className="px-4 py-6 text-center text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex h-32 items-center justify-center px-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No tickets for this event.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--hairline)]">
            {assignedTickets.map(renderTicketItem)}
            {unassignedTickets.length > 0 && (
              <>
                <li
                  aria-hidden="true"
                  className="flex items-center gap-3 bg-white/20 px-4 py-2 dark:bg-white/[0.03]"
                >
                  <span className="h-px flex-1 bg-[var(--hairline)]" />
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Unassigned
                  </span>
                  <span className="h-px flex-1 bg-[var(--hairline)]" />
                </li>
                {unassignedTickets.map(renderTicketItem)}
              </>
            )}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={ticketToDelete !== null}
        title="Delete ticket?"
        message="This ticket will be permanently deleted. This cannot be undone."
        confirmLabel="Delete"
        isDestructive
        isPending={
          ticketToDelete !== null &&
          deletingTicketId === ticketToDelete.id
        }
        onClose={() => setTicketToDelete(null)}
        onConfirm={() => {
          if (!ticketToDelete) {
            return;
          }

          void handleDeleteTicket(ticketToDelete.id);
          setTicketToDelete(null);
        }}
      />
    </div>
  );
}
