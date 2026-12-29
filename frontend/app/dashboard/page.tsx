"use client";

import { useEffect, useState } from "react";
import { getMetrics, type Metrics } from "@/lib/api";
import { Card, Kpi, Skeleton } from "@/components/ui";
import { ColumnChart, Donut, HorizontalBars } from "@/components/charts";
import { formatDate, formatDay, label } from "@/lib/labels";

const CHANNEL_COLORS: Record<string, string> = {
  email: "#2563eb",
  chat: "#10b981",
  phone: "#f59e0b",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "#a1a1aa",
  medium: "#f59e0b",
  high: "#ef4444",
};

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMetrics()
      .then(setMetrics)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Erro ao carregar métricas: {error}
      </p>
    );
  }

  if (!metrics) return null;

  const days = metrics.tickets_per_day.slice(-30);
  const peak = metrics.tickets_per_day.reduce(
    (best, day) => (day.count > best.count ? day : best),
    { date: "", count: 0 },
  );
  const topChannel = [...metrics.by_channel].sort((a, b) => b.count - a.count)[0];
  const topChannelShare = topChannel ? Math.round((topChannel.count / metrics.total_tickets) * 100) : 0;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Métricas do dataset de suporte, geradas pelo ETL em {formatDate(metrics.generated_at)}.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi delay={0} label="Total de tickets" value={metrics.total_tickets.toLocaleString("pt-BR")} hint={metrics.source} accent="bg-blue-500" />
        <Kpi delay={60} label="Dias com tickets" value={metrics.tickets_per_day.length} hint="Dias com pelo menos um ticket" />
        <Kpi
          delay={120}
          label="Dia de pico"
          value={peak.count}
          hint={peak.count > 0 ? `${formatDay(peak.date)} · ${peak.count} tickets` : "Sem dados"}
          accent="bg-amber-500"
        />
        <Kpi
          delay={180}
          label="Canal principal"
          value={`${topChannelShare}%`}
          hint={topChannel ? label(topChannel.name) : "Sem dados"}
          accent="bg-emerald-500"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card delay={240} className="lg:col-span-2">
          <div className="mb-6">
            <h2 className="font-semibold">Tickets por dia</h2>
            <p className="text-sm text-zinc-500">Últimos 30 dias com registros</p>
          </div>
          <ColumnChart data={days.map((d) => ({ label: formatDay(d.date), value: d.count }))} />
        </Card>

        <Card delay={300}>
          <div className="mb-6">
            <h2 className="font-semibold">Canais</h2>
            <p className="text-sm text-zinc-500">Distribuição dos tickets</p>
          </div>
          <Donut
            slices={metrics.by_channel.map((c) => ({
              label: label(c.name),
              value: c.count,
              color: CHANNEL_COLORS[c.name] ?? "#71717a",
            }))}
          />
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card delay={360}>
          <div className="mb-6">
            <h2 className="font-semibold">Prioridades</h2>
            <p className="text-sm text-zinc-500">Quantidade por nível de prioridade</p>
          </div>
          <HorizontalBars
            items={metrics.by_priority.map((p) => ({
              label: label(p.name),
              value: p.count,
              color: PRIORITY_COLORS[p.name],
            }))}
          />
        </Card>

        <Card delay={420}>
          <div className="mb-6">
            <h2 className="font-semibold">Principais tipos</h2>
            <p className="text-sm text-zinc-500">Os 5 tópicos mais frequentes</p>
          </div>
          <HorizontalBars items={metrics.top_ticket_types.map((t) => ({ label: t.name, value: t.count }))} />
        </Card>
      </div>
    </div>
  );
}
