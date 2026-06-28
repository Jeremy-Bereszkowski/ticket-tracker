import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UserChip from "@/components/UserChip";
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

describe("UserChip", () => {
  it("renders the user name", () => {
    render(<UserChip users={users} userId={1} />);
    expect(screen.getByText("Alice Smith")).toBeInTheDocument();
  });

  it("renders Unassigned when userId is null", () => {
    render(<UserChip users={users} userId={null} />);
    expect(screen.getByText("Unassigned")).toBeInTheDocument();
  });
});
