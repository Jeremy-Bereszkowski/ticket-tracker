import { describe, expect, it } from "vitest";
import {
  hasEventFormErrors,
  toEventFormValues,
  toEventInput,
  validateEventForm,
} from "@/lib/eventValidation";
import type { Event } from "@/types/event";

const validValues = {
  name: "Summer Jazz Night",
  location: "Blue Note",
  event_at: "2026-08-20T19:30",
  website_link: "https://example.com/jazz",
  spotify_link: "",
};

describe("validateEventForm", () => {
  it("returns no errors for valid input", () => {
    expect(validateEventForm(validValues)).toEqual({});
    expect(hasEventFormErrors(validateEventForm(validValues))).toBe(false);
  });

  it("requires name, location, and event_at", () => {
    const errors = validateEventForm({
      name: "  ",
      location: "",
      event_at: "",
      website_link: "",
      spotify_link: "",
    });

    expect(errors.name).toBeDefined();
    expect(errors.location).toBeDefined();
    expect(errors.event_at).toBeDefined();
  });

  it("validates datetime format", () => {
    const errors = validateEventForm({
      ...validValues,
      event_at: "08/20/2026 7:30 PM",
    });

    expect(errors.event_at).toContain("valid date and time");
  });

  it("validates optional URLs", () => {
    const errors = validateEventForm({
      ...validValues,
      website_link: "not-a-url",
      spotify_link: "ftp://invalid.example",
    });

    expect(errors.website_link).toBeDefined();
    expect(errors.spotify_link).toBeDefined();
  });
});

describe("toEventFormValues", () => {
  it("maps an event to form values", () => {
    const event: Event = {
      id: 1,
      name: "Show",
      location: "Venue",
      event_at: "2026-08-20T19:30:00",
      website_link: "https://example.com",
      spotify_link: null,
      created_at: "2026-01-01T00:00:00",
      updated_at: "2026-01-01T00:00:00",
    };

    expect(toEventFormValues(event)).toEqual({
      name: "Show",
      location: "Venue",
      event_at: "2026-08-20T19:30",
      website_link: "https://example.com",
      spotify_link: "",
    });
  });
});

describe("toEventInput", () => {
  it("trims values and converts empty links to null", () => {
    expect(
      toEventInput({
        name: "  Show  ",
        location: " Venue ",
        event_at: " 2026-08-20T19:30 ",
        website_link: "",
        spotify_link: " https://open.spotify.com/artist/example ",
      }),
    ).toEqual({
      name: "Show",
      location: "Venue",
      event_at: "2026-08-20T19:30",
      website_link: null,
      spotify_link: "https://open.spotify.com/artist/example",
    });
  });
});
