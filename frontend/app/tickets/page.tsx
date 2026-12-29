"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getTickets, type Status, type Ticket } from "@/lib/api";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { Card, Kpi, Segmented, Skeleton } from "@/components/ui";
import { formatDate, initials, label } from "@/lib/labels";

type SortKey = "created_at" | "customer_name" | "channel" | "status" | "priority";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | Status;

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
  text,
  sortKey,
  sort,
  onSort,
}: {
  text: string;
  sortKey: SortKey;
  sort: { key: SortKey; dir: SortDir };
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  const indicator = active ? (sort.dir === "asc" ? "▲" : "▼") : "↕";
  return (
    <th
      scope="col"
      className="px-5 py-3 text-left font-medium"
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1.5 text-xs transition-colors hover:text-zinc-900 ${
          active ? "text-zinc-900" : "text-zinc-500"
        }`}
      >
        {text}
        <span className={`text-[10px] ${active ? "text-blue-600" : "text-zinc-300"}`}>{indicator}</span>
      </button>
    </th>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-zinc-400" aria-hidden>
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: "created_at", dir: "desc" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTickets()
      .then(setTickets)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  function handleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      in_progress: tickets.filter((t) => t.status === "in_progress").length,
      closed: tickets.filter((t) => t.status === "closed").length,
    }),
    [tickets],
  );

  const urgent = useMemo(
    () => tickets.filter((t) => t.priority === "high" && t.status !== "closed").length,
    [tickets],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matching = tickets.filter(
      (t) =>
        (statusFilter === "all" || t.status === statusFilter) &&
        (!q ||
          [t.customer_name, t.subject, label(t.channel), label(t.status), label(t.priority)].some((value) =>
            value.toLowerCase().includes(q),
          )),
    );
    const direction = sort.dir === "asc" ? 1 : -1;
    return [...matching].sort((a, b) => compareTickets(a, b, sort.key) * direction);
  }, [tickets, query, statusFilter, sort]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Tickets</h1>
        <p className="mt-1 text-sm text-zinc-600">Acompanhe o atendimento e priorize o que está em aberto.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <Kpi delay={0} label="Total" value={counts.all} hint="Todos os tickets" />
            <Kpi delay={60} label="Abertos" value={counts.open} accent="bg-blue-500" />
            <Kpi delay={120} label="Em andamento" value={counts.in_progress} accent="bg-amber-500" />
            <Kpi delay={180} label="Alta prioridade em aberto" value={urgent} accent="bg-red-500" />
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Erro ao carregar tickets: {error}
        </p>
      )}

      <Card flush delay={200}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <Segmented<StatusFilter>
            label="Filtrar por status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "Todos", count: counts.all },
              { value: "open", label: "Abertos", count: counts.open },
              { value: "in_progress", label: "Em andamento", count: counts.in_progress },
              { value: "closed", label: "Fechados", count: counts.closed },
            ]}
          />
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Buscar tickets</span>
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por cliente, assunto ou canal"
              className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50/70">
              <tr>
                <SortHeader text="Criado em" sortKey="created_at" sort={sort} onSort={handleSort} />
                <SortHeader text="Cliente" sortKey="customer_name" sort={sort} onSort={handleSort} />
                <SortHeader text="Canal" sortKey="channel" sort={sort} onSort={handleSort} />
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-zinc-500">
                  Assunto
                </th>
                <SortHeader text="Status" sortKey="status" sort={sort} onSort={handleSort} />
                <SortHeader text="Prioridade" sortKey="priority" sort={sort} onSort={handleSort} />
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="border-b border-zinc-100">
                    <td colSpan={6} className="px-5 py-4">
                      <Skeleton className="h-5" />
                    </td>
                  </tr>
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-zinc-500">
                    Nenhum ticket encontrado com esses filtros.
                  </td>
                </tr>
              )}

              {!loading &&
                filtered.map((t) => (
                  <tr key={t.id} className="border-b border-zinc-100 transition-colors last:border-0 hover:bg-blue-50/40">
                    <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-zinc-600">{formatDate(t.created_at)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
                          {initials(t.customer_name)}
                        </span>
                        <span className="font-medium text-zinc-900">{t.customer_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600">{label(t.channel)}</td>
                    <td className="max-w-xs px-5 py-3.5">
                      <Link
                        href={`/tickets/${t.id}`}
                        className="block truncate text-zinc-900 underline-offset-4 hover:text-blue-700 hover:underline"
                      >
                        {t.subject}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {!loading && tickets.length > 0 && (
          <p className="border-t border-zinc-200 px-5 py-3 text-xs text-zinc-500">
            Mostrando {filtered.length} de {tickets.length} tickets
          </p>
        )}
      </Card>
    </div>
  );
}
