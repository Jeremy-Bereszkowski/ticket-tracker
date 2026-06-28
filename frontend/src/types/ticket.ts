export interface Ticket {
  id: number;
  event_id: number;
  owner_id: number;
  holder_id: number | null;
  cost: number;
  has_paid: boolean;
  created_at: string;
  updated_at: string;
}

export interface TicketInput {
  owner_id: number;
  holder_id?: number | null;
  cost: number;
  has_paid?: boolean;
}

export interface TicketBulkInput extends TicketInput {
  event_id: number;
}

export type TicketFormValues = {
  owner_id: string;
  holder_id: string;
  cost: string;
  has_paid: boolean;
};

export type TicketFormErrors = Partial<
  Record<"owner_id" | "holder_id" | "cost", string>
>;
