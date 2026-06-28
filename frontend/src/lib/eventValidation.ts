import type {
  Event,
  EventFormErrors,
  EventFormValues,
  EventInput,
} from "@/types/event";

const EVENT_AT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/;

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateEventForm(values: EventFormValues): EventFormErrors {
  const errors: EventFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Name is required.";
  }

  const location = values.location.trim();
  if (!location) {
    errors.location = "Location is required.";
  }

  const eventAt = values.event_at.trim();
  if (!eventAt) {
    errors.event_at = "Date and time are required.";
  } else if (!EVENT_AT_PATTERN.test(eventAt)) {
    errors.event_at =
      "Enter a valid date and time (YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS).";
  }

  const websiteLink = values.website_link.trim();
  if (websiteLink && !isValidUrl(websiteLink)) {
    errors.website_link = "Enter a valid URL starting with http:// or https://.";
  }

  const spotifyLink = values.spotify_link.trim();
  if (spotifyLink && !isValidUrl(spotifyLink)) {
    errors.spotify_link = "Enter a valid URL starting with http:// or https://.";
  }

  return errors;
}

export function hasEventFormErrors(errors: EventFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toEventFormValues(event: Event): EventFormValues {
  return {
    name: event.name,
    location: event.location,
    event_at: event.event_at.slice(0, 16),
    website_link: event.website_link ?? "",
    spotify_link: event.spotify_link ?? "",
  };
}

export function toEventInput(values: EventFormValues): EventInput {
  const websiteLink = values.website_link.trim();
  const spotifyLink = values.spotify_link.trim();

  return {
    name: values.name.trim(),
    location: values.location.trim(),
    event_at: values.event_at.trim(),
    website_link: websiteLink || null,
    spotify_link: spotifyLink || null,
  };
}
