import { describe, expect, it } from "vitest";
import {
  eventDateKey,
  formatDateHeading,
  formatEventDateTime,
  formatEventTime,
  formatMonthLabel,
  getCalendarDays,
  isSameMonth,
  isUpcomingEvent,
  toDateKey,
} from "@/lib/dates";

describe("dates", () => {
  it("extracts event date keys", () => {
    expect(eventDateKey("2026-08-20T19:30:00")).toBe("2026-08-20");
  });

  it("compares upcoming events by date key", () => {
    expect(isUpcomingEvent("2026-08-20T19:30:00", "2026-08-01")).toBe(true);
    expect(isUpcomingEvent("2026-07-01T19:30:00", "2026-08-01")).toBe(false);
  });

  it("formats event time in 12-hour clock", () => {
    expect(formatEventTime("2026-08-20T19:30:00")).toBe("7:30 PM");
    expect(formatEventTime("2026-08-20T09:05:00")).toBe("9:05 AM");
  });

  it("formats full event datetime", () => {
    expect(formatEventDateTime("2026-08-20T19:30:00")).toBe(
      "Thu, Aug 20, 2026 at 7:30 PM",
    );
  });

  it("formats month labels", () => {
    expect(formatMonthLabel(2026, 7)).toBe("August 2026");
  });

  it("formats date headings deterministically", () => {
    expect(formatDateHeading("2026-07-18")).toBe("Saturday, Jul 18, 2026");
  });

  it("builds calendar days with leading blanks", () => {
    const days = getCalendarDays(2026, 7);
    expect(days[0]).toBeNull();
    expect(days.filter(Boolean)).toHaveLength(31);
  });

  it("checks same month", () => {
    const date = new Date(2026, 7, 15);
    expect(isSameMonth(date, 2026, 7)).toBe(true);
    expect(isSameMonth(date, 2026, 6)).toBe(false);
  });

  it("formats date keys", () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
