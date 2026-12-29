"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { getTicket, patchTicket, type Priority, type Status, type Ticket } from "@/lib/api";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { Card, Segmented, Skeleton } from "@/components/ui";
import { ArrowLeftIcon, CheckIcon } from "@/components/icons";
import { formatDate, initials, label } from "@/lib/labels";

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "open", label: "Aberto" },
  { value: "in_progress", label: "Em andamento" },
  { value: "closed", label: "Fechado" },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
];

export default function TicketDetailPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <TicketDetail />
    </Suspense>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-8 w-2/3" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <Skeleton className="h-56 md:col-span-3" />
        <Skeleton className="h-56 md:col-span-2" />
      </div>
    </div>
  );
}

function Field({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-zinc-500">{term}</dt>
      <dd className="mt-1 font-medium text-zinc-900">{children}</dd>
    </div>
  );
}

function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTicket(ticketId)
      .then(setTicket)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticketId]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  async function update(patch: { status?: Status; priority?: Priority }) {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      setTicket(await patchTicket(ticketId, patch));
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <DetailSkeleton />;
  if (error && !ticket) {
    return (
      <div className="space-y-4">
        <Link href="/tickets" className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:underline">
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Voltar para tickets
        </Link>
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Erro: {error}
        </p>
      </div>
    );
  }
  if (!ticket) return null;

  return (
    <div className="space-y-6">
      <nav aria-label="Caminho" className="text-sm text-zinc-500">
        <Link href="/tickets" className="hover:text-zinc-900">
          Tickets
        </Link>
        <span className="mx-2" aria-hidden>
          /
        </span>
        <span className="text-zinc-900">#{ticket.id}</span>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight">{ticket.subject}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <p aria-live="polite" className="min-h-5 text-sm text-zinc-500">
          {saving && "Salvando alterações..."}
          {!saving && saved && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <CheckIcon className="h-3.5 w-3.5" />
              Alterações salvas
            </span>
          )}
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Não foi possível salvar: {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <Card className="md:col-span-3">
          <h2 className="mb-5 font-semibold">Detalhes do ticket</h2>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <Field term="Cliente">
              <span className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-700">
                  {initials(ticket.customer_name)}
                </span>
                {ticket.customer_name}
              </span>
            </Field>
            <Field term="Canal">{label(ticket.channel)}</Field>
            <Field term="Criado em">
              <span className="tabular-nums">{formatDate(ticket.created_at)}</span>
            </Field>
            <Field term="Número">
              <span className="tabular-nums">#{ticket.id}</span>
            </Field>
          </dl>
        </Card>

        <Card className="space-y-6 md:col-span-2">
          <div className="space-y-3">
            <div>
              <h2 className="font-semibold">Status</h2>
              <p className="text-sm text-zinc-500">Mudar o status atualiza a lista de tickets.</p>
            </div>
            <Segmented<Status>
              label="Alterar status"
              value={ticket.status}
              disabled={saving}
              onChange={(next) => next !== ticket.status && update({ status: next })}
              options={STATUS_OPTIONS}
            />
          </div>
          <div className="space-y-3">
            <div>
              <h2 className="font-semibold">Prioridade</h2>
              <p className="text-sm text-zinc-500">Alta prioridade dispara um aviso no n8n.</p>
            </div>
            <Segmented<Priority>
              label="Alterar prioridade"
              value={ticket.priority}
              disabled={saving}
              onChange={(next) => next !== ticket.priority && update({ priority: next })}
              options={PRIORITY_OPTIONS}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
