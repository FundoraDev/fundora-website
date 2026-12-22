export default function GlassChip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[var(--ink)] ${className}`}>
      {children}
    </span>
  );
}
