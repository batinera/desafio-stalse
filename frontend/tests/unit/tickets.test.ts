import { test } from "node:test";
import assert from "node:assert/strict";
import type { Ticket } from "../../lib/api";
import { filterTickets, sortTickets } from "../../lib/tickets";

const tickets: Ticket[] = [
  { id: 1, created_at: "2026-12-20T09:00:00Z", customer_name: "Bruno Lima", channel: "email", subject: "Fatura duplicada", status: "open", priority: "high" },
  { id: 2, created_at: "2026-12-29T08:00:00Z", customer_name: "Ana Souza", channel: "chat", subject: "Senha não é aceita", status: "closed", priority: "low" },
  { id: 3, created_at: "2026-12-25T10:00:00Z", customer_name: "Carla Mendes", channel: "phone", subject: "Produto com defeito", status: "in_progress", priority: "medium" },
];

test("filterTickets por status", () => {
  assert.deepEqual(filterTickets(tickets, "", "closed").map((t) => t.id), [2]);
  assert.equal(filterTickets(tickets, "", "all").length, 3);
});

test("filterTickets busca por cliente, assunto e rótulo do canal, sem diferenciar maiúsculas", () => {
  assert.deepEqual(filterTickets(tickets, "ANA", "all").map((t) => t.id), [2]);
  assert.deepEqual(filterTickets(tickets, "fatura", "all").map((t) => t.id), [1]);
  assert.deepEqual(filterTickets(tickets, "telefone", "all").map((t) => t.id), [3]);
});

test("filterTickets ignora espaços nas bordas da busca", () => {
  assert.deepEqual(filterTickets(tickets, "   bruno  ", "all").map((t) => t.id), [1]);
});

test("sortTickets por data: desc põe o mais recente primeiro", () => {
  assert.deepEqual(sortTickets(tickets, "created_at", "desc").map((t) => t.id), [2, 3, 1]);
  assert.deepEqual(sortTickets(tickets, "created_at", "asc").map((t) => t.id), [1, 3, 2]);
});

test("sortTickets por prioridade e status segue a ordem de negócio", () => {
  assert.deepEqual(sortTickets(tickets, "priority", "asc").map((t) => t.priority), ["low", "medium", "high"]);
  assert.deepEqual(sortTickets(tickets, "status", "asc").map((t) => t.status), ["open", "in_progress", "closed"]);
});

test("sortTickets não altera a lista original", () => {
  const before = tickets.map((t) => t.id);
  sortTickets(tickets, "customer_name", "asc");
  assert.deepEqual(tickets.map((t) => t.id), before);
});
