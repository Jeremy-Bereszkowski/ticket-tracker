"use client";

import type { DashboardViewMode } from "@/types/ticketTable";

interface ViewModeToggleProps {
  mode: DashboardViewMode;
  onChange: (mode: DashboardViewMode) => void;
}

const MODES = [
  { value: "calendar" as const, label: "Calendar" },
  { value: "table" as const, label: "Table" },
];

export default function ViewModeToggle({ mode, onChange }: ViewModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Dashboard view"
      className="segmented inline-flex rounded-full p-0.5"
    >
      {MODES.map(({ value, label }) => {
        const isActive = mode === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={isActive}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "segmented-active text-zinc-900 dark:text-zinc-100"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
