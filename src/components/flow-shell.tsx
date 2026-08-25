"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { LockIcon } from "./icons";

const steps = [
  { path: "/start/location", label: "Location" },
  { path: "/start/current-identification", label: "Current ID" },
  { path: "/start/supporting-documents", label: "Documents" },
  { path: "/results", label: "Your path" },
];

export function FlowShell({ children, demoMode = false }: { children: React.ReactNode; demoMode?: boolean }) {
  const pathname = usePathname();
  const stepIndex = Math.max(0, steps.findIndex((step) => step.path === pathname));

  return (
    <main className="min-h-screen px-3 py-3 sm:px-6 sm:py-6">
      <section className="paper-shadow mx-auto min-h-[calc(100vh-1.5rem)] max-w-[1180px] overflow-hidden rounded-[1.6rem] border border-white/80 bg-[var(--paper)] sm:min-h-[calc(100vh-3rem)] sm:rounded-[2.2rem]">
        <header className="border-b border-[var(--line)] px-5 py-5 sm:px-8">
          <div className="flex items-center justify-between">
            <Logo />
            <div className="flex items-center gap-2 sm:gap-3">
              {demoMode && <span className="rounded-full border border-[#d9b947] bg-[#fff7d9] px-3 py-1.5 text-xs font-black uppercase tracking-[0.1em] text-[#65531f]">Demo mode</span>}
              <Link href="/privacy" className="hidden text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] sm:inline">Privacy</Link>
              <span className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"><LockIcon className="h-4 w-4" /><span className="hidden sm:inline">Answers stay on this device</span><span className="sm:hidden">Private</span></span>
            </div>
          </div>
          <nav className="mt-5" aria-label="Questionnaire progress">
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
              <span>{stepIndex < 3 ? `Step ${stepIndex + 1} of 3` : "Complete"}</span>
              <span>{steps[stepIndex]?.label}</span>
            </div>
            <div className="flex gap-1.5">
              {steps.slice(0, 3).map((step, index) => <span key={step.path} className={`h-1.5 flex-1 rounded-full ${index <= stepIndex ? "bg-[var(--brand)]" : "bg-[var(--line)]"}`} />)}
            </div>
          </nav>
        </header>
        {children}
      </section>
    </main>
  );
}
