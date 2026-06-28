import { describe, expect, it } from "vitest";
import { getUserChipColorClasses, getUserName } from "@/lib/users";
import type { User } from "@/types/user";

const users: User[] = [
  {
    id: 1,
    first_name: "Alice",
    last_name: "Smith",
    email: "alice@example.com",
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
];

describe("users", () => {
  describe("getUserName", () => {
    it("returns Unassigned for null", () => {
      expect(getUserName(users, null)).toBe("Unassigned");
    });

    it("returns full name when user exists", () => {
      expect(getUserName(users, 1)).toBe("Alice Smith");
    });

    it("falls back to user id when missing", () => {
      expect(getUserName(users, 99)).toBe("User #99");
    });
  });

  describe("getUserChipColorClasses", () => {
    it("returns unassigned styling for null", () => {
      expect(getUserChipColorClasses(null)).toContain("zinc");
    });

    it("returns a stable color class for a user id", () => {
      expect(getUserChipColorClasses(1)).toBe(getUserChipColorClasses(1));
      expect(getUserChipColorClasses(1)).not.toBe(getUserChipColorClasses(null));
    });
  });
});
