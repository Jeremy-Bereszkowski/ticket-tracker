import type { MouseEvent } from "react";

interface EventLinkChipsProps {
  website_link: string | null;
  spotify_link: string | null;
  className?: string;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const chipBaseClassName =
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium transition-opacity hover:opacity-80";

function ExternalLinkIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3 w-3 shrink-0"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Z"
        clipRule="evenodd"
      />
      <path
        fillRule="evenodd"
        d="M6.194 12.753a.75.75 0 0 0 1.06.053L16.5 4.44v2.81a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0 0 1.5h2.553l-9.056 8.194a.75.75 0 0 0-.053 1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function EventLinkChips({
  website_link,
  spotify_link,
  className = "",
  onLinkClick,
}: EventLinkChipsProps) {
  const websiteUrl = website_link?.trim() ?? "";
  const spotifyUrl = spotify_link?.trim() ?? "";

  if (!websiteUrl && !spotifyUrl) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`.trim()}>
      {websiteUrl && (
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open tickets link (opens in new tab)"
          onClick={onLinkClick}
          className={`${chipBaseClassName} bg-[var(--accent-soft)] text-violet-700 dark:text-violet-300`}
        >
          Tickets
          <ExternalLinkIcon />
        </a>
      )}
      {spotifyUrl && (
        <a
          href={spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Spotify link (opens in new tab)"
          onClick={onLinkClick}
          className={`${chipBaseClassName} bg-emerald-500/15 text-emerald-700 dark:text-emerald-300`}
        >
          Spotify
          <ExternalLinkIcon />
        </a>
      )}
    </div>
  );
}
