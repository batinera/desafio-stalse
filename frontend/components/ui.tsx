import type { CSSProperties, ReactNode } from "react";

export function delayStyle(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}

export function Card({
  children,
  className = "",
  delay = 0,
  flush = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  flush?: boolean;
}) {
  return (
    <section
      className={`rise rounded-xl border border-zinc-200/80 bg-white shadow-sm ${flush ? "" : "p-5"} ${className}`}
      style={delayStyle(delay)}
    >
      {children}
    </section>
  );
}

export function Kpi({
  label,
  value,
  hint,
  accent,
  delay = 0,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
  delay?: number;
}) {
  return (
    <Card delay={delay}>
      <p className="flex items-center gap-2 text-sm text-zinc-600">
        {accent && <span className={`h-2 w-2 rounded-full ${accent}`} aria-hidden />}
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-1 truncate text-xs text-zinc-500">{hint}</p>}
    </Card>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-lg bg-zinc-100 p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              active
                ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className="ml-1.5 text-xs tabular-nums text-zinc-500">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
