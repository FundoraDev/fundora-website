export default function DemoBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--glass-border)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--gold-text)] uppercase ${className}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--gold-text)]" />
      {label}
    </span>
  );
}
