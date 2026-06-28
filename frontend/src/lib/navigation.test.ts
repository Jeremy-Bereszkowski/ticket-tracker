import { describe, expect, it } from "vitest";
import {
  appendReturnTo,
  getBackLinkLabel,
  sanitizeReturnTo,
} from "@/lib/navigation";

describe("navigation", () => {
  describe("sanitizeReturnTo", () => {
    it("returns fallback for empty or unsafe values", () => {
      expect(sanitizeReturnTo(null)).toBe("/");
      expect(sanitizeReturnTo("//evil.com")).toBe("/");
      expect(sanitizeReturnTo("https://evil.com")).toBe("/");
    });

    it("accepts same-origin relative paths", () => {
      expect(sanitizeReturnTo("/events?month=2026-08")).toBe("/events?month=2026-08");
    });

    it("uses a custom fallback", () => {
      expect(sanitizeReturnTo(undefined, "/dashboard")).toBe("/dashboard");
    });
  });

  describe("appendReturnTo", () => {
    it("appends returnTo query param", () => {
      expect(appendReturnTo("/events/new", "/dashboard")).toBe(
        "/events/new?returnTo=%2Fdashboard",
      );
    });

    it("uses ampersand when path already has query params", () => {
      expect(appendReturnTo("/events/new?foo=1", "/dashboard")).toBe(
        "/events/new?foo=1&returnTo=%2Fdashboard",
      );
    });
  });

  describe("getBackLinkLabel", () => {
    it("returns tickets label for table view", () => {
      expect(getBackLinkLabel("/?view=table")).toBe("Back to tickets");
    });

    it("returns events label for calendar view", () => {
      expect(getBackLinkLabel("/")).toBe("Back to events");
      expect(getBackLinkLabel("/?month=2026-08")).toBe("Back to events");
    });
  });
});
