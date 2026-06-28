import { describe, expect, it } from "vitest";
import {
  hasTicketFormErrors,
  toTicketBulkInput,
  toTicketInput,
  toTicketUpdateInput,
  validateTicketCost,
  validateTicketForm,
  validateTicketRowForm,
} from "@/lib/ticketValidation";

const validValues = {
  owner_id: "1",
  holder_id: "2",
  cost: "45.50",
  has_paid: true,
};

describe("validateTicketCost", () => {
  it("accepts non-negative numbers", () => {
    expect(validateTicketCost("0")).toBeUndefined();
    expect(validateTicketCost("12.5")).toBeUndefined();
  });

  it("rejects empty and negative values", () => {
    expect(validateTicketCost("")).toBe("Cost is required.");
    expect(validateTicketCost("-1")).toBe("Enter a non-negative number.");
    expect(validateTicketCost("abc")).toBe("Enter a non-negative number.");
  });
});

describe("validateTicketRowForm", () => {
  it("requires a valid owner", () => {
    expect(validateTicketRowForm({ ...validValues, owner_id: "" }).owner_id).toBe(
      "Owner is required.",
    );
    expect(
      validateTicketRowForm({ ...validValues, owner_id: "0" }).owner_id,
    ).toBe("Select a valid owner.");
  });

  it("validates optional holder", () => {
    expect(
      validateTicketRowForm({ ...validValues, holder_id: "abc" }).holder_id,
    ).toBe("Select a valid holder.");
  });
});

describe("validateTicketForm", () => {
  it("includes cost validation", () => {
    const errors = validateTicketForm({ ...validValues, cost: "" });
    expect(errors.cost).toBe("Cost is required.");
    expect(hasTicketFormErrors(errors)).toBe(true);
  });
});

describe("ticket mappers", () => {
  it("maps form values to create input", () => {
    expect(toTicketInput(validValues)).toEqual({
      owner_id: 1,
      holder_id: 2,
      cost: 45.5,
      has_paid: true,
    });
  });

  it("omits holder when not selected", () => {
    expect(
      toTicketInput({ ...validValues, holder_id: "" }),
    ).toEqual({
      owner_id: 1,
      cost: 45.5,
      has_paid: true,
    });
  });

  it("maps form values to update input with null holder", () => {
    expect(
      toTicketUpdateInput({ ...validValues, holder_id: "" }),
    ).toEqual({
      owner_id: 1,
      holder_id: null,
      cost: 45.5,
      has_paid: true,
    });
  });

  it("maps form values to bulk input", () => {
    expect(toTicketBulkInput(7, validValues)).toEqual({
      event_id: 7,
      owner_id: 1,
      holder_id: 2,
      cost: 45.5,
      has_paid: true,
    });
  });
});
