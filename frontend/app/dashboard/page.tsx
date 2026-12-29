"use client";

import { useEffect, useState } from "react";
import { getMetrics, type MetricItem, type Metrics } from "@/lib/api";
import { label } from "@/lib/labels";

function MetricTable({ title, items }: { title: string; items: MetricItem[] }) {
  return (
    <div className="rounded border bg-white p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <table className="w-full text-sm">
        <tbody>
          {items.map((item) => (
            <tr key={item.name} className="border-b last:border-0">
              <td className="py-1">{label(item.name)}</td>
              <td className="py-1 text-right font-medium">{item.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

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

  if (loading) return <p>Carregando métricas...</p>;
  if (error) return <p className="text-red-600">Erro ao carregar métricas: {error}</p>;
  if (!metrics) return null;

  const lastDays = metrics.tickets_per_day.slice(-30).map((d) => ({ name: d.date, count: d.count }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded border bg-white p-4">
          <p className="text-sm text-zinc-600">Total de tickets</p>
          <p className="text-3xl font-semibold">{metrics.total_tickets}</p>
        </div>
        <div className="rounded border bg-white p-4">
          <p className="text-sm text-zinc-600">Dias com tickets</p>
          <p className="text-3xl font-semibold">{metrics.tickets_per_day.length}</p>
        </div>
        <div className="rounded border bg-white p-4">
          <p className="text-sm text-zinc-600">Fonte dos dados</p>
          <p className="text-sm">{metrics.source}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricTable title="Principais tipos" items={metrics.top_ticket_types} />
        <MetricTable title="Canais" items={metrics.by_channel} />
        <MetricTable title="Prioridades" items={metrics.by_priority} />
      </div>

      <MetricTable title="Tickets por dia (últimos 30 dias)" items={lastDays} />
    </div>
  );
}
