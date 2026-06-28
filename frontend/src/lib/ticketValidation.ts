import type {
  Ticket,
  TicketBulkInput,
  TicketFormErrors,
  TicketFormValues,
  TicketInput,
} from "@/types/ticket";

function parsePositiveInteger(value: string): number | null {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function validateTicketCost(cost: string): string | undefined {
  const trimmed = cost.trim();
  if (!trimmed) {
    return "Cost is required.";
  }

  const parsedCost = Number(trimmed);
  if (Number.isNaN(parsedCost) || parsedCost < 0) {
    return "Enter a non-negative number.";
  }

  return undefined;
}

export function validateTicketRowForm(values: TicketFormValues): TicketFormErrors {
  const errors: TicketFormErrors = {};

  if (!values.owner_id) {
    errors.owner_id = "Owner is required.";
  } else if (parsePositiveInteger(values.owner_id) === null) {
    errors.owner_id = "Select a valid owner.";
  }

  if (values.holder_id && parsePositiveInteger(values.holder_id) === null) {
    errors.holder_id = "Select a valid holder.";
  }

  return errors;
}

export function validateTicketForm(values: TicketFormValues): TicketFormErrors {
  const errors = validateTicketRowForm(values);
  const costError = validateTicketCost(values.cost);

  if (costError) {
    errors.cost = costError;
  }

  return errors;
}

export function hasTicketFormErrors(errors: TicketFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toTicketFormValues(ticket: Ticket): TicketFormValues {
  return {
    owner_id: String(ticket.owner_id),
    holder_id: ticket.holder_id !== null ? String(ticket.holder_id) : "",
    cost: String(ticket.cost),
    has_paid: ticket.has_paid,
  };
}

export function toTicketInput(values: TicketFormValues): TicketInput {
  const input: TicketInput = {
    owner_id: Number(values.owner_id),
    cost: Number(values.cost.trim()),
    has_paid: values.has_paid,
  };

  if (values.holder_id) {
    input.holder_id = Number(values.holder_id);
  }

  return input;
}

export function toTicketUpdateInput(
  values: TicketFormValues,
): Partial<TicketInput> {
  return {
    owner_id: Number(values.owner_id),
    holder_id: values.holder_id ? Number(values.holder_id) : null,
    cost: Number(values.cost.trim()),
    has_paid: values.has_paid,
  };
}

export function toTicketBulkInput(
  eventId: number,
  values: TicketFormValues,
): TicketBulkInput {
  const input: TicketBulkInput = {
    event_id: eventId,
    owner_id: Number(values.owner_id),
    cost: Number(values.cost.trim()),
    has_paid: values.has_paid,
  };

  if (values.holder_id) {
    input.holder_id = Number(values.holder_id);
  }

  return input;
}
