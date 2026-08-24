"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "./icons";

export function QuestionFrame({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return (
    <div className="route-enter mx-auto max-w-3xl px-5 py-9 sm:px-8 sm:py-12">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[var(--brand)]">{eyebrow}</p>
      <h1 className="font-display mt-3 text-4xl leading-[1.02] sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)] sm:text-lg">{description}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function ChoiceCard({ selected, title, description, icon, onClick }: { selected: boolean; title: string; description: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={selected} onClick={onClick} className={`group flex min-h-28 w-full items-center gap-4 rounded-2xl border p-4 text-left transition sm:p-5 ${selected ? "border-[var(--brand)] bg-[var(--brand-soft)] shadow-[inset_0_0_0_1px_var(--brand)]" : "border-[var(--line)] bg-white hover:-translate-y-0.5 hover:border-[#aab8b2] hover:shadow-md"}`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${selected ? "bg-[var(--brand)] text-white" : "bg-[#f0f2ed] text-[var(--ink)]"}`}>{icon}</span>
      <span className="min-w-0 flex-1"><span className="block font-bold">{title}</span><span className="mt-1 block text-sm leading-5 text-[var(--muted)]">{description}</span></span>
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${selected ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[#b7c0bc] bg-white text-transparent"}`}><CheckIcon className="h-3.5 w-3.5" /></span>
    </button>
  );
}

export function FlowNavigation({ backHref, nextHref, nextLabel = "Continue", disabled = false }: { backHref: string; nextHref: string; nextLabel?: string; disabled?: boolean }) {
  return (
    <div className="mt-9 flex items-center justify-between border-t border-[var(--line)] pt-6">
      <Link href={backHref} className="inline-flex min-h-12 items-center gap-2 rounded-full px-3 font-bold text-[var(--muted)] hover:text-[var(--ink)]"><ArrowLeftIcon className="h-4 w-4" /> Back</Link>
      {disabled ? (
        <span aria-disabled="true" className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-full bg-[#ccd2ce] px-6 font-bold text-white">{nextLabel}<ArrowRightIcon className="h-4 w-4" /></span>
      ) : (
        <Link href={nextHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-6 font-bold text-white transition hover:bg-[var(--brand-dark)]">{nextLabel}<ArrowRightIcon className="h-4 w-4" /></Link>
      )}
    </div>
  );
}
