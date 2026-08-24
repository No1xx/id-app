import { InfoIcon, LockIcon } from "./icons";

export function RequirementsUnavailable() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff7d9] text-[#65531f]"><InfoIcon className="h-7 w-7" /></span>
      <p className="mt-6 text-xs font-black uppercase tracking-[0.16em] text-[var(--brand)]">Please try again later</p>
      <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">Requirements temporarily unavailable</h1>
      <p className="mx-auto mt-5 max-w-lg leading-7 text-[var(--muted)]">We can’t load the reference requirements right now. We won’t substitute sample data for a live source.</p>
      <div className="mx-auto mt-7 flex max-w-md items-center justify-center gap-2 rounded-2xl bg-[#f1f3ef] p-4 text-sm font-semibold text-[var(--muted)]"><LockIcon className="h-4 w-4 shrink-0" /> No questionnaire answers were stored.</div>
      <a href="/start/location" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--ink)] px-6 font-bold text-white">Try again</a>
    </div>
  );
}
