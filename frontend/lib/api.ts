export type Channel = "email" | "chat" | "phone";
export type Status = "open" | "in_progress" | "closed";
export type Priority = "low" | "medium" | "high";

export type Ticket = {
  id: number;
  created_at: string;
  customer_name: string;
  channel: Channel;
  subject: string;
  status: Status;
  priority: Priority;
};

export type TicketPatch = Partial<Pick<Ticket, "status" | "priority">>;

export type MetricItem = { name: string; count: number };

export type Metrics = {
  generated_at: string;
  source: string;
  total_tickets: number;
  tickets_per_day: { date: string; count: number }[];
  top_ticket_types: MetricItem[];
  by_channel: MetricItem[];
  by_priority: MetricItem[];
};

type ApiErrorBody = { code: string; message: string };

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { ...init, cache: "no-store" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Erro ${res.status}`);
  }
  return (await res.json()) as T;
}

export const getTickets = () => request<Ticket[]>("/tickets");

export const getTicket = (id: number) => request<Ticket>(`/tickets/${id}`);

export const patchTicket = (id: number, patch: TicketPatch) =>
  request<Ticket>(`/tickets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });

export const getMetrics = () => request<Metrics>("/metrics");
