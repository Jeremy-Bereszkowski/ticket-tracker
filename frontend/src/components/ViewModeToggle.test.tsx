import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ViewModeToggle from "@/components/ViewModeToggle";

afterEach(() => {
  cleanup();
});

describe("ViewModeToggle", () => {
  it("renders both view options and marks the active mode", () => {
    render(<ViewModeToggle mode="calendar" onChange={() => {}} />);

    expect(screen.getByRole("group", { name: "Dashboard view" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Calendar" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Table" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("calls onChange when a mode is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<ViewModeToggle mode="calendar" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Table" }));

    expect(onChange).toHaveBeenCalledWith("table");
  });
});
