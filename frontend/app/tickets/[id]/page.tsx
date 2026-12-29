"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getTicket, patchTicket, type Priority, type Status, type Ticket } from "@/lib/api";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { formatDate, label } from "@/lib/labels";

const STATUSES: Status[] = ["open", "in_progress", "closed"];
const PRIORITIES: Priority[] = ["low", "medium", "high"];

export default function TicketDetailPage() {
  return (
    <Suspense fallback={<p>Carregando ticket...</p>}>
      <TicketDetail />
    </Suspense>
  );
}

function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTicket(ticketId)
      .then(setTicket)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticketId]);

  async function update(patch: { status?: Status; priority?: Priority }) {
    setSaving(true);
    setError(null);
    try {
      setTicket(await patchTicket(ticketId, patch));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Carregando ticket...</p>;
  if (error && !ticket) return <p className="text-red-600">Erro: {error}</p>;
  if (!ticket) return null;

  return (
    <div className="space-y-6">
      <Link href="/tickets" className="text-blue-700 hover:underline">← Voltar para tickets</Link>

      <div className="rounded border bg-white p-6 space-y-2">
        <h1 className="text-2xl font-semibold">{ticket.subject}</h1>
        <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-zinc-500">Cliente</dt>
          <dd>{ticket.customer_name}</dd>
          <dt className="text-zinc-500">Canal</dt>
          <dd>{label(ticket.channel)}</dd>
          <dt className="text-zinc-500">Criado em</dt>
          <dd>{formatDate(ticket.created_at)}</dd>
          <dt className="text-zinc-500">Status</dt>
          <dd><StatusBadge status={ticket.status} /></dd>
          <dt className="text-zinc-500">Prioridade</dt>
          <dd><PriorityBadge priority={ticket.priority} /></dd>
        </dl>
      </div>

      <div className="rounded border bg-white p-6 space-y-5">
        <div className="space-y-2">
          <span className="block text-sm font-medium text-zinc-600">Alterar status</span>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                disabled={saving || ticket.status === s}
                onClick={() => update({ status: s })}
                className="rounded-md border px-4 py-2 text-sm font-medium transition-colors enabled:hover:bg-zinc-100 disabled:cursor-default disabled:bg-zinc-900 disabled:text-white"
              >
                {label(s)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-zinc-600">Alterar prioridade</span>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                disabled={saving || ticket.priority === p}
                onClick={() => update({ priority: p })}
                className="rounded-md border px-4 py-2 text-sm font-medium transition-colors enabled:hover:bg-zinc-100 disabled:cursor-default disabled:bg-zinc-900 disabled:text-white"
              >
                {label(p)}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-red-600">Erro ao salvar: {error}</p>}
      </div>
    </div>
  );
}
