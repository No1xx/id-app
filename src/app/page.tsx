import Link from "next/link";
import { ArrowRightIcon, CheckIcon, LockIcon, RouteIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

const valuePoints = [
  "No document numbers or uploads",
  "A clear, step-by-step recommendation",
  "Official sources attached to verified rules",
];

export default function WelcomePage() {
  return (
    <main className="relative flex min-h-screen overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="dot-grid pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] opacity-60 lg:block" />
      <section className="paper-shadow relative mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1440px] flex-col overflow-hidden rounded-[1.75rem] border border-white/80 bg-[var(--paper)] sm:min-h-[calc(100vh-3rem)] sm:rounded-[2.5rem]">
        <header className="flex items-center justify-between px-5 py-5 sm:px-9 sm:py-7 lg:px-14">
          <Logo />
          <span className="hidden items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[var(--brand)]" />
            Neutral guidance
          </span>
        </header>
        <div className="grid flex-1 items-center gap-12 px-5 pb-10 pt-10 sm:px-9 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.72fr)] lg:px-14 lg:py-10 xl:gap-20 xl:px-20">
          <div className="max-w-3xl route-enter">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--brand-dark)]">
              <RouteIcon className="h-4 w-4" />
              Your recommended path starts here
            </div>
            <h1 className="font-display text-[clamp(3rem,7vw,6.7rem)] leading-[0.92] text-[var(--ink)]">
              Find the ID you need—and the steps to get it.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)] sm:text-xl">
              Answer a few simple questions about where you live and what documents you have. We’ll map a practical path forward.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link href="/start/location" className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[var(--ink)] px-7 text-base font-bold text-white transition hover:bg-[var(--brand-dark)]">
                Get started
                <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="flex items-center justify-center gap-2 text-sm text-[var(--muted)] sm:justify-start">
                <LockIcon className="h-4 w-4" /> Takes about 2 minutes
              </span>
            </div>
          </div>
          <aside className="route-enter relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end" aria-label="What to expect">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--lime)] opacity-70 blur-2xl" />
            <div className="relative rotate-[1.2deg] rounded-[2rem] border border-[var(--line)] bg-white p-6 shadow-[0_24px_70px_rgba(23,49,46,.12)] sm:p-8">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">Your ID path</p>
                  <p className="mt-1 font-display text-3xl">Three clear steps</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--lime)]"><RouteIcon className="h-6 w-6" /></div>
              </div>
              <ol className="mt-6 space-y-5">
                {[["01", "Choose your location"], ["02", "Tell us what you have"], ["03", "See your recommended path"]].map(([number, label]) => (
                  <li key={number} className="flex items-center gap-4">
                    <span className="font-mono text-xs font-bold text-[var(--brand)]">{number}</span>
                    <span className="h-px flex-1 bg-[var(--line)]" />
                    <span className="font-semibold">{label}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative -mt-3 ml-5 rounded-2xl bg-[var(--brand)] px-5 py-4 text-sm font-medium leading-6 text-white shadow-lg sm:ml-10">
              We explain requirements. We never decide or guarantee voting eligibility.
            </div>
          </aside>
        </div>
        <footer className="grid gap-3 border-t border-[var(--line)] px-5 py-5 sm:grid-cols-3 sm:px-9 lg:px-14">
          {valuePoints.map((point) => (
            <div key={point} className="flex items-center gap-2.5 text-sm font-medium text-[var(--muted)]">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand)]"><CheckIcon className="h-3 w-3" /></span>
              {point}
            </div>
          ))}
        </footer>
      </section>
    </main>
  );
}
