"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="segmented h-8 w-[150px] rounded-full sm:w-[188px]"
        aria-hidden="true"
      />
    );
  }

  const activeTheme = theme ?? "system";

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="segmented inline-flex rounded-full p-0.5"
    >
      {THEMES.map(({ value, label }) => {
        const isActive = activeTheme === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={isActive}
            aria-label={
              value === "system"
                ? `System theme${resolvedTheme ? ` (${resolvedTheme})` : ""}`
                : `${label} theme`
            }
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3 sm:text-xs ${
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
