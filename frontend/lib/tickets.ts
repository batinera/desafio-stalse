import type { Status, Ticket } from "./api";
import { label } from "./labels";

export type SortKey = "created_at" | "customer_name" | "channel" | "status" | "priority";
export type SortDir = "asc" | "desc";
export type StatusFilter = "all" | Status;

const STATUS_RANK: Record<string, number> = { open: 0, in_progress: 1, closed: 2 };
const PRIORITY_RANK: Record<string, number> = { low: 0, medium: 1, high: 2 };

export function compareTickets(a: Ticket, b: Ticket, key: SortKey): number {
  switch (key) {
    case "created_at":
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    case "customer_name":
      return a.customer_name.localeCompare(b.customer_name, "pt-BR");
    case "channel":
      return label(a.channel).localeCompare(label(b.channel), "pt-BR");
    case "status":
      return STATUS_RANK[a.status] - STATUS_RANK[b.status];
    case "priority":
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  }
}

// Filtra por status e por texto (cliente, assunto, canal, status ou prioridade, sem diferenciar maiúsculas).
export function filterTickets(tickets: Ticket[], query: string, statusFilter: StatusFilter): Ticket[] {
  const q = query.trim().toLowerCase();
  return tickets.filter(
    (t) =>
      (statusFilter === "all" || t.status === statusFilter) &&
      (!q ||
        [t.customer_name, t.subject, label(t.channel), label(t.status), label(t.priority)].some((value) =>
          value.toLowerCase().includes(q),
        )),
  );
}

export function sortTickets(tickets: Ticket[], key: SortKey, dir: SortDir): Ticket[] {
  const direction = dir === "asc" ? 1 : -1;
  return [...tickets].sort((a, b) => compareTickets(a, b, key) * direction);
}
