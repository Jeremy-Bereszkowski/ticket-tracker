"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  deleteTicketAction,
  getAllTicketsAction,
} from "@/app/actions";
import ConfirmDialog from "@/components/ConfirmDialog";
import UserChip from "@/components/UserChip";
import { formatEventDateTime } from "@/lib/dates";
import { getUserName } from "@/lib/users";
import { appendReturnTo } from "@/lib/navigation";
import { useCurrentReturnTo } from "@/lib/useCurrentReturnTo";
import type {
  TicketTableHolderFilter,
  TicketTablePaymentStatusFilter,
  TicketTableSortColumn,
  TicketTableSortDirection,
  TicketWithEvent,
} from "@/types/ticketTable";
import type { User } from "@/types/user";

function formatCost(cost: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cost);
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

function ChevronDownIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
    </svg>
  );
}

interface EventFilterOption {
  id: number;
  name: string;
  event_at: string;
}

interface HolderFilterOption {
  value: TicketTableHolderFilter;
  label: string;
}

function SortIndicator({
  active,
  direction,
}: {
  active: boolean;
  direction: TicketTableSortDirection;
}) {
  if (!active) {
    return (
      <span className="ml-1 text-zinc-300 dark:text-zinc-600" aria-hidden="true">
        ↕
      </span>
    );
  }

  return (
    <span className="ml-1 text-violet-700 dark:text-violet-400" aria-hidden="true">
      {direction === "asc" ? "↑" : "↓"}
    </span>
  );
}

interface ColumnDefinition {
  id: TicketTableSortColumn;
  label: string;
  align?: "right";
}

const COLUMNS: ColumnDefinition[] = [
  { id: "event_name", label: "Event" },
  { id: "event_at", label: "Date" },
  { id: "holder", label: "Holder" },
  { id: "owner", label: "Owner" },
  { id: "cost", label: "Cost", align: "right" },
  { id: "has_paid", label: "Status" },
];

function compareTickets(
  left: TicketWithEvent,
  right: TicketWithEvent,
  column: TicketTableSortColumn,
  users: User[],
): number {
  switch (column) {
    case "event_name":
      return left.event_name.localeCompare(right.event_name, undefined, {
        sensitivity: "base",
      });
    case "event_at":
      return left.event_at.localeCompare(right.event_at);
    case "holder":
      return getUserName(users, left.holder_id).localeCompare(
        getUserName(users, right.holder_id),
        undefined,
        { sensitivity: "base" },
      );
    case "owner":
      return getUserName(users, left.owner_id).localeCompare(
        getUserName(users, right.owner_id),
        undefined,
        { sensitivity: "base" },
      );
    case "cost":
      return left.cost - right.cost;
    case "has_paid":
      return Number(left.has_paid) - Number(right.has_paid);
  }
}

export default function TicketTableView() {
  const returnTo = useCurrentReturnTo();
  const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [eventFilterOpen, setEventFilterOpen] = useState(false);
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | null>(null);
  const [ownerFilterOpen, setOwnerFilterOpen] = useState(false);
  const [holderFilter, setHolderFilter] = useState<TicketTableHolderFilter>("all");
  const [holderFilterOpen, setHolderFilterOpen] = useState(false);
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<TicketTablePaymentStatusFilter>("all");
  const [paymentStatusFilterOpen, setPaymentStatusFilterOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState<TicketTableSortColumn>("event_at");
  const [sortDirection, setSortDirection] =
    useState<TicketTableSortDirection>("asc");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);
  const [ticketToDelete, setTicketToDelete] = useState<TicketWithEvent | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const eventFilterRef = useRef<HTMLDivElement>(null);
  const ownerFilterRef = useRef<HTMLDivElement>(null);
  const holderFilterRef = useRef<HTMLDivElement>(null);
  const paymentStatusFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      setError(null);

      const result = await getAllTicketsAction();

      if (cancelled) {
        return;
      }

      if (result.success) {
        setTickets(result.tickets);
        setUsers(result.users);
      } else {
        setError(result.error);
      }

      setLoading(false);
    }

    void loadTickets();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (openMenuId === null) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element | null;
      if (target && target.closest("[data-ticket-actions]")) {
        return;
      }
      setOpenMenuId(null);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  useEffect(() => {
    if (!eventFilterOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        eventFilterRef.current &&
        !eventFilterRef.current.contains(event.target as Node)
      ) {
        setEventFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [eventFilterOpen]);

  useEffect(() => {
    if (!ownerFilterOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        ownerFilterRef.current &&
        !ownerFilterRef.current.contains(event.target as Node)
      ) {
        setOwnerFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ownerFilterOpen]);

  useEffect(() => {
    if (!holderFilterOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        holderFilterRef.current &&
        !holderFilterRef.current.contains(event.target as Node)
      ) {
        setHolderFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [holderFilterOpen]);

  useEffect(() => {
    if (!paymentStatusFilterOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        paymentStatusFilterRef.current &&
        !paymentStatusFilterRef.current.contains(event.target as Node)
      ) {
        setPaymentStatusFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [paymentStatusFilterOpen]);

  const eventOptions = useMemo(() => {
    const byId = new Map<number, EventFilterOption>();

    for (const ticket of tickets) {
      if (!byId.has(ticket.event_id)) {
        byId.set(ticket.event_id, {
          id: ticket.event_id,
          name: ticket.event_name,
          event_at: ticket.event_at,
        });
      }
    }

    return [...byId.values()].sort(
      (left, right) =>
        left.event_at.localeCompare(right.event_at) ||
        left.name.localeCompare(right.name, undefined, { sensitivity: "base" }),
    );
  }, [tickets]);

  const selectedEvent = useMemo(
    () => eventOptions.find((event) => event.id === selectedEventId) ?? null,
    [eventOptions, selectedEventId],
  );

  const ownerOptions = useMemo(() => {
    const ownerIds = new Set<number>();

    for (const ticket of tickets) {
      ownerIds.add(ticket.owner_id);
    }

    return [...ownerIds]
      .map((id) => ({
        id,
        name: getUserName(users, id),
      }))
      .sort((left, right) =>
        left.name.localeCompare(right.name, undefined, { sensitivity: "base" }),
      );
  }, [tickets, users]);

  const holderOptions = useMemo(() => {
    const holderIds = new Set<number | null>();

    for (const ticket of tickets) {
      holderIds.add(ticket.holder_id);
    }

    const options: HolderFilterOption[] = [];

    if (holderIds.has(null)) {
      options.push({ value: "unassigned", label: "Unassigned" });
    }

    for (const holderId of holderIds) {
      if (holderId !== null) {
        options.push({
          value: holderId,
          label: getUserName(users, holderId),
        });
      }
    }

    return options.sort((left, right) => {
      if (left.value === "unassigned") {
        return -1;
      }

      if (right.value === "unassigned") {
        return 1;
      }

      return left.label.localeCompare(right.label, undefined, {
        sensitivity: "base",
      });
    });
  }, [tickets, users]);

  const selectedOwner = useMemo(
    () => ownerOptions.find((owner) => owner.id === selectedOwnerId) ?? null,
    [ownerOptions, selectedOwnerId],
  );

  const holderFilterLabel = useMemo(() => {
    if (holderFilter === "all") {
      return "Holder";
    }

    if (holderFilter === "unassigned") {
      return "Unassigned";
    }

    return getUserName(users, holderFilter);
  }, [holderFilter, users]);

  const hasActiveQuickFilters =
    showUnassignedOnly ||
    selectedEventId !== null ||
    selectedOwnerId !== null ||
    holderFilter !== "all" ||
    paymentStatusFilter !== "all";

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || hasActiveQuickFilters;

  const paymentStatusFilterLabel =
    paymentStatusFilter === "paid"
      ? "Paid"
      : paymentStatusFilter === "unpaid"
        ? "Unpaid"
        : "Status";

  const filteredTickets = useMemo(() => {
    let result = tickets;

    if (selectedEventId !== null) {
      result = result.filter((ticket) => ticket.event_id === selectedEventId);
    }

    if (selectedOwnerId !== null) {
      result = result.filter((ticket) => ticket.owner_id === selectedOwnerId);
    }

    if (holderFilter === "unassigned") {
      result = result.filter((ticket) => ticket.holder_id === null);
    } else if (holderFilter !== "all") {
      result = result.filter((ticket) => ticket.holder_id === holderFilter);
    }

    if (showUnassignedOnly) {
      result = result.filter((ticket) => ticket.holder_id === null);
    }

    if (paymentStatusFilter === "paid") {
      result = result.filter((ticket) => ticket.has_paid);
    } else if (paymentStatusFilter === "unpaid") {
      result = result.filter((ticket) => !ticket.has_paid);
    }

    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return result;
    }

    return result.filter((ticket) => {
      const holderName = getUserName(users, ticket.holder_id).toLowerCase();
      const ownerName = getUserName(users, ticket.owner_id).toLowerCase();
      const statusLabel = ticket.has_paid ? "paid" : "unpaid";

      return (
        ticket.event_name.toLowerCase().includes(query) ||
        formatEventDateTime(ticket.event_at).toLowerCase().includes(query) ||
        holderName.includes(query) ||
        ownerName.includes(query) ||
        formatCost(ticket.cost).toLowerCase().includes(query) ||
        statusLabel.includes(query)
      );
    });
  }, [
    holderFilter,
    paymentStatusFilter,
    searchQuery,
    selectedEventId,
    selectedOwnerId,
    showUnassignedOnly,
    tickets,
    users,
  ]);

  const sortedTickets = useMemo(() => {
    const sorted = [...filteredTickets].sort((left, right) =>
      compareTickets(left, right, sortColumn, users),
    );

    if (sortDirection === "desc") {
      sorted.reverse();
    }

    return sorted;
  }, [filteredTickets, sortColumn, sortDirection, users]);

  function handleSort(column: TicketTableSortColumn) {
    if (sortColumn === column) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortColumn(column);
    setSortDirection("asc");
  }

  function handleClearQuickFilters() {
    setSelectedEventId(null);
    setSelectedOwnerId(null);
    setHolderFilter("all");
    setShowUnassignedOnly(false);
    setPaymentStatusFilter("all");
    setEventFilterOpen(false);
    setOwnerFilterOpen(false);
    setHolderFilterOpen(false);
    setPaymentStatusFilterOpen(false);
  }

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

  function renderTicketCard(ticket: TicketWithEvent) {
    const isMenuOpen = openMenuId === ticket.id;
    const isDeleting = deletingTicketId === ticket.id;
    const isBusy = isDeleting;

    return (
      <li key={ticket.id} className="glass-soft rounded-2xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              {ticket.event_name}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {formatEventDateTime(ticket.event_at)}
            </p>
          </div>
          <div data-ticket-actions className="relative shrink-0">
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
              className="rounded-full p-1 text-zinc-500 transition-colors hover:bg-white/50 hover:text-zinc-700 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-200"
            >
              <MoreIcon />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                className="glass-menu absolute right-0 top-full z-20 mt-1.5 min-w-40 rounded-2xl py-1.5"
              >
                <Link
                  href={appendReturnTo(
                    `/tickets/${ticket.id}/edit`,
                    returnTo,
                  )}
                  role="menuitem"
                  onClick={() => setOpenMenuId(null)}
                  className="block w-full px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-white/50 dark:text-zinc-300 dark:hover:bg-white/10"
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
                  className="block w-full px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Holder</span>
            <UserChip users={users} userId={ticket.holder_id} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Owner</span>
            <UserChip users={users} userId={ticket.owner_id} />
          </div>
          <span className="ml-auto text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {formatCost(ticket.cost)}
          </span>
        </div>

        <div className="mt-2">
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
              ticket.has_paid
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            {ticket.has_paid ? "Paid" : "Unpaid"}
          </span>
        </div>
      </li>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2 md:block">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                Tickets
              </h2>
              <Link
                href={appendReturnTo("/tickets/new", returnTo)}
                className="btn-primary inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-sm font-medium md:hidden"
              >
                Add ticket
              </Link>
            </div>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {loading
                ? "Loading tickets…"
                : hasActiveFilters
                  ? `${sortedTickets.length} match${sortedTickets.length === 1 ? "" : "es"}`
                  : `${sortedTickets.length} ticket${sortedTickets.length === 1 ? "" : "s"}`}
            </p>
            {actionError && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {actionError}
              </p>
            )}
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            {hasActiveQuickFilters && (
              <button
                type="button"
                aria-label="Clear filters"
                onClick={handleClearQuickFilters}
                className="btn-glass hidden shrink-0 items-center rounded-full p-2 text-zinc-700 dark:text-zinc-300 md:inline-flex"
              >
                <ClearIcon />
              </button>
            )}
            <div className="flex flex-wrap items-center gap-3">
            <div ref={eventFilterRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={eventFilterOpen}
                disabled={loading || eventOptions.length === 0}
                onClick={() => setEventFilterOpen((current) => !current)}
                className={`inline-flex max-w-xs items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  selectedEventId !== null
                    ? "border border-[var(--accent-ring)] bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300"
                    : "btn-glass text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <span className="truncate">
                  {selectedEvent ? selectedEvent.name : "Event"}
                </span>
                <ChevronDownIcon />
              </button>

              {eventFilterOpen && (
                <div
                  role="listbox"
                  aria-label="Filter by event"
                  className="glass-menu absolute left-0 top-full z-20 mt-1.5 max-h-64 min-w-56 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl py-1.5 sm:left-auto sm:right-0 sm:max-w-none sm:min-w-72"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedEventId === null}
                    onClick={() => {
                      setSelectedEventId(null);
                      setEventFilterOpen(false);
                    }}
                    className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                      selectedEventId === null
                        ? "font-medium text-violet-700 dark:text-violet-400"
                        : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    All events
                  </button>
                  {eventOptions.map((event) => {
                    const isSelected = selectedEventId === event.id;

                    return (
                      <button
                        key={event.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedEventId(event.id);
                          setEventFilterOpen(false);
                        }}
                        className={`block w-full px-3 py-2 text-left transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                          isSelected
                            ? "bg-[var(--accent-soft)]"
                            : ""
                        }`}
                      >
                        <span
                          className={`block truncate text-sm ${
                            isSelected
                              ? "font-medium text-violet-700 dark:text-violet-400"
                              : "text-zinc-900 dark:text-zinc-100"
                          }`}
                        >
                          {event.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                          {formatEventDateTime(event.event_at)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div ref={holderFilterRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={holderFilterOpen}
                disabled={loading || holderOptions.length === 0}
                onClick={() => setHolderFilterOpen((current) => !current)}
                className={`inline-flex max-w-xs items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  holderFilter !== "all"
                    ? "border border-[var(--accent-ring)] bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300"
                    : "btn-glass text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <span className="truncate">{holderFilterLabel}</span>
                <ChevronDownIcon />
              </button>

              {holderFilterOpen && (
                <div
                  role="listbox"
                  aria-label="Filter by holder"
                  className="glass-menu absolute right-0 top-full z-20 mt-1.5 max-h-64 min-w-48 overflow-y-auto rounded-2xl py-1.5 sm:min-w-56"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={holderFilter === "all"}
                    onClick={() => {
                      setHolderFilter("all");
                      setHolderFilterOpen(false);
                    }}
                    className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                      holderFilter === "all"
                        ? "font-medium text-violet-700 dark:text-violet-400"
                        : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    All holders
                  </button>
                  {holderOptions.map((option) => {
                    const isSelected = holderFilter === option.value;

                    return (
                      <button
                        key={
                          option.value === "unassigned"
                            ? "unassigned"
                            : String(option.value)
                        }
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setHolderFilter(option.value);
                          setHolderFilterOpen(false);
                        }}
                        className={`block w-full truncate px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                          isSelected
                            ? "font-medium text-violet-700 dark:text-violet-400"
                            : "text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div ref={ownerFilterRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={ownerFilterOpen}
                disabled={loading || ownerOptions.length === 0}
                onClick={() => setOwnerFilterOpen((current) => !current)}
                className={`inline-flex max-w-xs items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  selectedOwnerId !== null
                    ? "border border-[var(--accent-ring)] bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300"
                    : "btn-glass text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <span className="truncate">
                  {selectedOwner ? selectedOwner.name : "Owner"}
                </span>
                <ChevronDownIcon />
              </button>

              {ownerFilterOpen && (
                <div
                  role="listbox"
                  aria-label="Filter by owner"
                  className="glass-menu absolute right-0 top-full z-20 mt-1.5 max-h-64 min-w-48 overflow-y-auto rounded-2xl py-1.5 sm:min-w-56"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedOwnerId === null}
                    onClick={() => {
                      setSelectedOwnerId(null);
                      setOwnerFilterOpen(false);
                    }}
                    className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                      selectedOwnerId === null
                        ? "font-medium text-violet-700 dark:text-violet-400"
                        : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    All owners
                  </button>
                  {ownerOptions.map((owner) => {
                    const isSelected = selectedOwnerId === owner.id;

                    return (
                      <button
                        key={owner.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedOwnerId(owner.id);
                          setOwnerFilterOpen(false);
                        }}
                        className={`block w-full truncate px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                          isSelected
                            ? "font-medium text-violet-700 dark:text-violet-400"
                            : "text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {owner.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div ref={paymentStatusFilterRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={paymentStatusFilterOpen}
                disabled={loading}
                onClick={() => setPaymentStatusFilterOpen((current) => !current)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  paymentStatusFilter !== "all"
                    ? "border border-[var(--accent-ring)] bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300"
                    : "btn-glass text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <span>{paymentStatusFilterLabel}</span>
                <ChevronDownIcon />
              </button>

              {paymentStatusFilterOpen && (
                <div
                  role="listbox"
                  aria-label="Filter by payment status"
                  className="glass-menu absolute right-0 top-full z-20 mt-1.5 min-w-40 rounded-2xl py-1.5"
                >
                  {(
                    [
                      { value: "all", label: "All statuses" },
                      { value: "paid", label: "Paid" },
                      { value: "unpaid", label: "Unpaid" },
                    ] as const
                  ).map((option) => {
                    const isSelected = paymentStatusFilter === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setPaymentStatusFilter(option.value);
                          setPaymentStatusFilterOpen(false);
                        }}
                        className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-white/50 dark:hover:bg-white/10 ${
                          isSelected
                            ? "font-medium text-violet-700 dark:text-violet-400"
                            : "text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              type="button"
              aria-pressed={showUnassignedOnly}
              onClick={() => setShowUnassignedOnly((current) => !current)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                showUnassignedOnly
                  ? "border border-[var(--accent-ring)] bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300"
                  : "btn-glass text-zinc-700 dark:text-zinc-300"
              }`}
            >
              Unassigned
            </button>
            {hasActiveQuickFilters && (
              <button
                type="button"
                aria-label="Clear filters"
                onClick={handleClearQuickFilters}
                className="btn-glass inline-flex shrink-0 items-center rounded-full p-2 text-zinc-700 dark:text-zinc-300 md:hidden"
              >
                <ClearIcon />
              </button>
            )}
            </div>
            <label htmlFor="ticket-table-search" className="hidden md:block">
              <span className="sr-only">Search tickets</span>
              <input
                id="ticket-table-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search tickets…"
                autoComplete="off"
                className="glass-input block w-full rounded-full px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500 sm:w-56 lg:w-64"
              />
            </label>
            <Link
              href={appendReturnTo("/tickets/new", returnTo)}
              className="btn-primary hidden shrink-0 items-center rounded-full px-4 py-2 text-sm font-medium md:inline-flex"
            >
              Add ticket
            </Link>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
            Loading tickets…
          </div>
        ) : error ? (
          <div className="flex h-40 items-center justify-center px-6 text-center text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : sortedTickets.length === 0 ? (
          <div className="flex h-40 items-center justify-center px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {hasActiveFilters
              ? "No tickets match your filters."
              : "No tickets yet."}
          </div>
        ) : (
          <>
          <table className="hidden min-w-full border-collapse text-left text-sm md:table">
            <thead className="sticky top-0 z-10 bg-white/55 backdrop-blur-xl dark:bg-zinc-900/55">
              <tr className="border-b border-[var(--hairline)]">
                {COLUMNS.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    className={`px-6 py-3 font-medium text-zinc-700 dark:text-zinc-300 ${
                      column.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column.id)}
                      className={`inline-flex items-center transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 ${
                        column.align === "right" ? "ml-auto" : ""
                      }`}
                    >
                      {column.label}
                      <SortIndicator
                        active={sortColumn === column.id}
                        direction={sortDirection}
                      />
                    </button>
                  </th>
                ))}
                <th scope="col" className="w-12 px-3 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {sortedTickets.map((ticket) => {
                const isMenuOpen = openMenuId === ticket.id;
                const isDeleting = deletingTicketId === ticket.id;
                const isBusy = isDeleting;

                return (
                  <tr
                    key={ticket.id}
                    className="transition-colors hover:bg-white/40 dark:hover:bg-white/[0.06]"
                  >
                    <td className="px-6 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {ticket.event_name}
                    </td>
                    <td className="px-6 py-3 text-zinc-600 dark:text-zinc-400">
                      {formatEventDateTime(ticket.event_at)}
                    </td>
                    <td className="px-6 py-3">
                      <UserChip users={users} userId={ticket.holder_id} />
                    </td>
                    <td className="px-6 py-3">
                      <UserChip users={users} userId={ticket.owner_id} />
                    </td>
                    <td className="px-6 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {formatCost(ticket.cost)}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          ticket.has_paid
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {ticket.has_paid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div
                        data-ticket-actions
                        className="relative flex justify-end"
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
                          className="rounded-full p-1 text-zinc-500 transition-colors hover:bg-white/50 hover:text-zinc-700 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                        >
                          <MoreIcon />
                        </button>

                        {isMenuOpen && (
                          <div
                            role="menu"
                            className="glass-menu absolute right-0 top-full z-20 mt-1.5 min-w-40 rounded-2xl py-1.5"
                          >
                            <Link
                              href={appendReturnTo(
                                `/tickets/${ticket.id}/edit`,
                                returnTo,
                              )}
                              role="menuitem"
                              onClick={() => setOpenMenuId(null)}
                              className="block w-full px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-white/50 dark:text-zinc-300 dark:hover:bg-white/10"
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
                              className="block w-full px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <ul className="space-y-3 p-4 md:hidden">
            {sortedTickets.map(renderTicketCard)}
          </ul>
          </>
        )}
      </div>

      <ConfirmDialog
        open={ticketToDelete !== null}
        title="Delete ticket?"
        message={
          ticketToDelete
            ? `This ticket for "${ticketToDelete.event_name}" will be permanently deleted. This cannot be undone.`
            : ""
        }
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
