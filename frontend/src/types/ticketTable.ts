import type { Ticket } from "@/types/ticket";

export interface TicketWithEvent extends Ticket {
  event_name: string;
  event_at: string;
}

export type TicketTableSortColumn =
  | "event_name"
  | "event_at"
  | "holder"
  | "owner"
  | "cost"
  | "has_paid";

export type TicketTableSortDirection = "asc" | "desc";

export type TicketTablePaymentStatusFilter = "all" | "paid" | "unpaid";

export type TicketTableHolderFilter = "all" | "unassigned" | number;

export type DashboardViewMode = "calendar" | "table";
