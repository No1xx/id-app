import Link from "next/link";
import { ArrowRightIcon, CheckIcon, LockIcon, RouteIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

const steps = [
  ["01", "Tell us where you are"],
  ["02", "Tell us what you have"],
  ["03", "Get a sourced route"],
];

const valuePoints = [
  "No document numbers or uploads",
  "Official government sources, not crowdsourcing",
  "Currently supporting selected jurisdictions",
];

export default function WelcomePage() {
  return (
    <main className="relative flex min-h-screen overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="dot-grid pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] opacity-60 lg:block" />
      <section className="paper-shadow relative mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1440px] flex-col overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper)] sm:min-h-[calc(100vh-3rem)] sm:rounded-[2.5rem]">
        <header className="flex items-center justify-between px-5 py-5 sm:px-9 sm:py-7 lg:px-14">
          <Logo />
          <Link href="/privacy" className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Privacy</Link>
        </header>
        <div className="grid flex-1 items-center gap-12 px-5 pb-10 pt-10 sm:px-9 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.72fr)] lg:px-14 lg:py-10 xl:gap-20 xl:px-20">
          <div className="max-w-3xl route-enter">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--brand-dark)]">
              <RouteIcon className="h-4 w-4" />
              Independent navigation software
            </div>
            <h1 className="font-display text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.94] text-[var(--ink)]">
              A clear path to the ID you need.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)] sm:text-xl">
              Know what you need. Know where to go. Know what comes next. IDRoute turns official identification rules into a personal route — and will not guess when a source is missing.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link href="/start/location" className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[var(--ink)] px-7 text-base font-bold text-white transition hover:bg-[var(--brand-dark)]">
                Get started
                <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="flex items-center justify-center gap-2 text-sm text-[var(--muted)] sm:justify-start">
                <LockIcon className="h-4 w-4" /> Answers stay on this device
              </span>
            </div>
          </div>
          <aside className="route-enter relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end" aria-label="What to expect">
            <div className="relative rounded-[2rem] border border-[var(--line)] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">How it works</p>
                  <p className="mt-1 font-display text-3xl">Three clear steps</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sky)] text-[var(--ink)]"><RouteIcon className="h-6 w-6" /></div>
              </div>
              <ol className="mt-6 space-y-5">
                {steps.map(([number, label]) => (
                  <li key={number} className="flex items-center gap-4">
                    <span className="font-mono text-xs font-bold text-[var(--brand)]">{number}</span>
                    <span className="h-px flex-1 bg-[var(--line)]" />
                    <span className="font-semibold">{label}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative -mt-3 ml-5 rounded-2xl bg-[var(--brand)] px-5 py-4 text-sm font-medium leading-6 text-white sm:ml-10">
              IDRoute is not a government agency. We explain sourced requirements. We do not decide eligibility.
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
