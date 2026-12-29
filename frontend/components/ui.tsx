import type { CSSProperties, ReactNode } from "react";

export function delayStyle(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}

export function Card({
  children,
  className = "",
  flush = false,
}: {
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={`rounded-xl border border-zinc-200 bg-white ${flush ? "" : "p-5"} ${className}`}>
      {children}
    </section>
  );
}

export function Stats({ items }: { items: { label: string; value: string | number; hint?: string }[] }) {
  return (
    <dl className="grid divide-zinc-200 border-y border-zinc-200 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="px-1 py-4 sm:px-5 first:sm:pl-0">
          <dt className="text-sm text-zinc-600">{item.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{item.value}</dd>
          {item.hint && <p className="mt-0.5 truncate text-xs text-zinc-500">{item.hint}</p>}
        </div>
      ))}
    </dl>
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
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              active
                ? "bg-white text-zinc-900 ring-1 ring-zinc-200"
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
