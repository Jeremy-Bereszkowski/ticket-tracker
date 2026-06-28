export function sanitizeReturnTo(
  value: string | null | undefined,
  fallback = "/",
): string {
  if (!value) {
    return fallback;
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}

export function getBackLinkLabel(returnTo: string): string {
  try {
    const url = new URL(returnTo, "http://local");
    if (url.searchParams.get("view") === "table") {
      return "Back to tickets";
    }
  } catch {
    // fall through to default label
  }

  return "Back to events";
}

export function appendReturnTo(path: string, returnTo: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}returnTo=${encodeURIComponent(returnTo)}`;
}
