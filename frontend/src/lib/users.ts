import type { User } from "@/types/user";

const USER_CHIP_COLORS = [
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
  "bg-lime-500/15 text-lime-700 dark:text-lime-300",
  "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
  "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  "bg-orange-500/15 text-orange-700 dark:text-orange-300",
] as const;

const UNASSIGNED_CHIP_COLOR =
  "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300";

export function getUserName(users: User[], userId: number | null): string {
  if (userId === null) {
    return "Unassigned";
  }

  const user = users.find((candidate) => candidate.id === userId);
  if (!user) {
    return `User #${userId}`;
  }

  return `${user.first_name} ${user.last_name}`.trim();
}

export function getUserChipColorClasses(userId: number | null): string {
  if (userId === null) {
    return UNASSIGNED_CHIP_COLOR;
  }

  const index = Math.abs(userId) % USER_CHIP_COLORS.length;
  return USER_CHIP_COLORS[index];
}
