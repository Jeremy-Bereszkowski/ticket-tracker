import Link from "next/link";
import { getBackLinkLabel } from "@/lib/navigation";

interface BackLinkProps {
  href: string;
  children?: React.ReactNode;
}

export default function BackLink({ href, children }: BackLinkProps) {
  const label = children ?? getBackLinkLabel(href);

  return (
    <Link
      href={href}
      className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-violet-700 transition-colors hover:text-violet-900 dark:text-violet-300 dark:hover:text-violet-200"
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19l-7-7 7-7"
        />
      </svg>
      {label}
    </Link>
  );
}
