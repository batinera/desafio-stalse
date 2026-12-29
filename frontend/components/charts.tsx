import { delayStyle } from "@/components/ui";

type Point = { label: string; value: number };

export function ColumnChart({ data, labelEvery = 5 }: { data: Point[]; labelEvery?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex h-56 items-end gap-1.5" role="img" aria-label="Tickets por dia">
        {data.map((d, i) => (
          <div key={`${d.label}-${i}`} className="flex h-full flex-1 flex-col justify-end">
            <div
              className="bar-y rounded-t-md bg-blue-500/85 transition-colors hover:bg-blue-600"
              style={{
                height: `${(d.value / max) * 100}%`,
                minHeight: d.value > 0 ? 4 : 0,
                ...delayStyle(i * 15),
              }}
              title={`${d.label}: ${d.value} tickets`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 text-[11px] tabular-nums text-zinc-500">
        {data.map((d, i) => (
          <span key={`${d.label}-${i}`} className="flex-1 text-center">
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

type Slice = { label: string; value: number; color: string };

export function Donut({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const arcs = slices.reduce<{ slice: Slice; pct: number; start: number }[]>((acc, slice) => {
    const start = acc.reduce((sum, arc) => sum + arc.pct, 0);
    acc.push({ slice, pct: (slice.value / total) * 100, start });
    return acc;
  }, []);
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 36 36" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Tickets por canal">
        <circle r="15.9155" cx="18" cy="18" fill="none" strokeWidth="4" className="stroke-zinc-100" />
        {arcs.map(({ slice, pct, start }) => (
          <circle
            key={slice.label}
            r="15.9155"
            cx="18"
            cy="18"
            fill="none"
            stroke={slice.color}
            strokeWidth="4"
            strokeDasharray={`${pct} ${100 - pct}`}
            strokeDashoffset={-start}
          />
        ))}
      </svg>
      <ul className="space-y-2.5 text-sm">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            <span className="text-zinc-700">{s.label}</span>
            <span className="ml-auto pl-6 font-medium tabular-nums">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Bar = { label: string; value: number; color?: string };

export function HorizontalBars({ items, color = "#2563eb" }: { items: Bar[]; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-4">
      {items.map((item, i) => (
        <li key={item.label}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-zinc-700">{item.label}</span>
            <span className="font-medium tabular-nums">{item.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="bar-x h-2 rounded-full"
              style={{
                width: `${(item.value / max) * 100}%`,
                background: item.color ?? color,
                ...delayStyle(i * 70),
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
