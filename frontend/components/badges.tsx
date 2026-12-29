import { label } from "@/lib/labels";

const STATUS_STYLE: Record<string, string> = {
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-amber-100 text-amber-800",
  closed: "bg-zinc-200 text-zinc-700",
};

const PRIORITY_STYLE: Record<string, string> = {
  low: "bg-zinc-100 text-zinc-700",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

function Badge({ value, className }: { value: string; className: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label(value)}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge value={status} className={STATUS_STYLE[status] ?? "bg-zinc-100 text-zinc-700"} />;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge value={priority} className={PRIORITY_STYLE[priority] ?? "bg-zinc-100 text-zinc-700"} />;
}
