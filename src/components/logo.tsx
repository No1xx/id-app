import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-3" aria-label="ID App home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-[0.9rem] bg-[var(--ink)] text-sm font-black tracking-tight text-white">
        ID
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[var(--paper)] bg-[var(--lime)]" />
      </span>
      {!compact && <span className="text-lg font-extrabold tracking-[-0.03em] text-[var(--ink)]">ID App</span>}
    </Link>
  );
}
