"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import EventDashboard from "@/components/EventDashboard";
import ViewModeToggle from "@/components/ViewModeToggle";
import type { Event } from "@/types/event";
import type { DashboardViewMode } from "@/types/ticketTable";

interface DashboardShellProps {
  events: Event[];
}

export default function DashboardShell({ events }: DashboardShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const viewMode = useMemo((): DashboardViewMode => {
    return searchParams.get("view") === "table" ? "table" : "calendar";
  }, [searchParams]);

  const setViewMode = useCallback(
    (mode: DashboardViewMode) => {
      const params = new URLSearchParams(searchParams.toString());

      if (mode === "calendar") {
        params.delete("view");
      } else {
        params.set("view", "table");
      }

      const query = params.toString();
      router.replace(query ? `/?${query}` : "/", { scroll: false });
    },
    [router, searchParams],
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="glass-panel z-20 rounded-none border-x-0 border-t-0 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:pr-52">
          <div className="pr-36 sm:pr-0">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
              Gigs 🤘
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              A safe space for fun
            </p>
          </div>
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
            <ViewModeToggle mode={viewMode} onChange={setViewMode} />
            <Link
              href="/events/new"
              className="btn-primary inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-sm font-medium md:hidden"
            >
              New event
            </Link>
          </div>
        </div>
      </header>

      <EventDashboard events={events} viewMode={viewMode} />
    </div>
  );
}
