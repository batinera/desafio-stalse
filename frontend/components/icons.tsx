type IconProps = { className?: string };

export function SearchIcon({ className = "h-4 w-4 text-zinc-400" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M4.5 10.5l3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M16 10H4.5M9 5.5L4.5 10 9 14.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// direction null = coluna não ordenada: mostra as duas setas, esmaecidas.
export function SortIcon({ direction }: { direction: "asc" | "desc" | null }) {
  return (
    <svg viewBox="0 0 10 12" className="h-3 w-2.5" aria-hidden>
      <path
        d="M5 1.5L8.5 5h-7z"
        fill="currentColor"
        opacity={direction === "desc" ? 0.25 : 1}
      />
      <path
        d="M5 10.5L1.5 7h7z"
        fill="currentColor"
        opacity={direction === "asc" ? 0.25 : 1}
      />
    </svg>
  );
}
