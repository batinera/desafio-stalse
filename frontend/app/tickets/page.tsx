"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getTickets, type Ticket } from "@/lib/api";
import { StatusBadge, PriorityBadge } from "@/components/badges";
import { formatDate, label } from "@/lib/labels";

type SortKey = "created_at" | "customer_name" | "channel" | "status" | "priority";
type SortDir = "asc" | "desc";

const STATUS_RANK: Record<string, number> = { open: 0, in_progress: 1, closed: 2 };
const PRIORITY_RANK: Record<string, number> = { low: 0, medium: 1, high: 2 };

function compareTickets(a: Ticket, b: Ticket, key: SortKey): number {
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

function SortHeader({
  label: text,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  sort: { key: SortKey; dir: SortDir };
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  const indicator = active ? (sort.dir === "asc" ? "▲" : "▼") : "↕";
  return (
    <th
      className="px-4 py-2"
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1 font-semibold hover:text-blue-700"
      >
        {text}
        <span className={active ? "text-blue-700" : "text-zinc-400"}>{indicator}</span>
      </button>
    </th>
  );
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: "created_at", dir: "desc" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function handleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  useEffect(() => {
    getTickets()
      .then(setTickets)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matching = q
      ? tickets.filter((t) =>
          [t.customer_name, t.subject, label(t.channel), label(t.status), label(t.priority)]
            .some((value) => value.toLowerCase().includes(q)),
        )
      : tickets;
    const direction = sort.dir === "asc" ? 1 : -1;
    return [...matching].sort((a, b) => compareTickets(a, b, sort.key) * direction);
  }, [tickets, query, sort]);

  if (loading) return <p>Carregando tickets...</p>;
  if (error) return <p className="text-red-600">Erro ao carregar tickets: {error}</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Tickets</h1>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por cliente, assunto, canal, status ou prioridade"
        className="w-full rounded border bg-white px-3 py-2"
      />

      {filtered.length === 0 ? (
        <p className="text-zinc-600">Nenhum ticket encontrado.</p>
      ) : (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-zinc-100">
              <tr>
                <SortHeader label="Criado em" sortKey="created_at" sort={sort} onSort={handleSort} />
                <SortHeader label="Cliente" sortKey="customer_name" sort={sort} onSort={handleSort} />
                <SortHeader label="Canal" sortKey="channel" sort={sort} onSort={handleSort} />
                <th className="px-4 py-2 font-semibold">Assunto</th>
                <SortHeader label="Status" sortKey="status" sort={sort} onSort={handleSort} />
                <SortHeader label="Prioridade" sortKey="priority" sort={sort} onSort={handleSort} />
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-zinc-50">
                  <td className="px-4 py-2 whitespace-nowrap">{formatDate(t.created_at)}</td>
                  <td className="px-4 py-2">{t.customer_name}</td>
                  <td className="px-4 py-2">{label(t.channel)}</td>
                  <td className="px-4 py-2">
                    <Link href={`/tickets/${t.id}`} className="text-blue-700 hover:underline">
                      {t.subject}
                    </Link>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3"><PriorityBadge priority={t.priority} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
