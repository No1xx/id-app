"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useFlow } from "@/components/flow-provider";
import { CheckIcon, ExternalLinkIcon, IdCardIcon, InfoIcon, RefreshIcon } from "@/components/icons";
import { evaluateIdPath } from "@/lib/domain/rules-engine";

function formatCost(cents: number | null) {
  return cents === null ? "Not available" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function ResultsPage() {
  const { catalog, answers, reset } = useFlow();
  const result = useMemo(() => {
    if (!answers.jurisdictionId) return null;
    try {
      return evaluateIdPath(catalog, { jurisdictionId: answers.jurisdictionId, purposeId: answers.purposeId, possessedIdentityDocumentIds: answers.identityDocumentIds, possessedSupportingDocumentIds: answers.supportingDocumentIds });
    } catch { return null; }
  }, [answers, catalog]);

  if (!result) {
    const hasLocation = Boolean(answers.jurisdictionId);
    return <div className="mx-auto max-w-xl px-5 py-16 text-center"><h1 className="font-display text-4xl">{hasLocation ? "Requirements are temporarily unavailable for this location." : "We need your location first."}</h1><p className="mt-4 text-[var(--muted)]">{hasLocation ? "We do not have a current published rule to show. Please check an official election authority before relying on identification guidance." : "Choose a supported location so we can find its rule set."}</p><Link href="/start/location" className="mt-7 inline-flex rounded-full bg-[var(--ink)] px-6 py-3 font-bold text-white">{hasLocation ? "Choose another location" : "Choose location"}</Link></div>;
  }

  return (
    <div className="route-enter mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-11">
      {result.source.isDemo && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-[#e8cf7e] bg-[#fff7d9] p-4 text-sm leading-6 text-[#65531f]"><InfoIcon className="mt-0.5 h-5 w-5 shrink-0" /><p><strong>Sample result:</strong> This path uses fictional, unverified prototype rules. Do not rely on it for a real government transaction.</p></div>
      )}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-black uppercase tracking-[0.17em] text-[var(--brand)]">Your recommended path</p><h1 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">{result.alreadyQualified ? "You may already have an acceptable ID." : `The recommended sample path is a ${result.recommendedDocument.name}.`}</h1></div>
        <span className="shrink-0 rounded-full bg-[var(--brand-soft)] px-4 py-2 text-sm font-bold text-[var(--brand-dark)]">{result.applicableJurisdiction.name} · Voting</span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <section className="rounded-[1.75rem] border border-[var(--line)] bg-white p-5 sm:p-7" aria-labelledby="path-title">
          <div className="flex items-center justify-between"><h2 id="path-title" className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Your path</h2><span className="text-xs font-bold text-[var(--brand)]">YOU ARE HERE</span></div>
          <ol className="mt-6">
            {result.steps.map((step, index) => (
              <li key={step.id} className="relative flex gap-4 pb-7 last:pb-0">
                {index < result.steps.length - 1 && <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-[var(--line)]" />}
                <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${step.status === "complete" || step.status === "ready" ? "bg-[var(--brand)] text-white" : step.status === "missing" ? "bg-[#fff2c5] text-[#82671b]" : "bg-[var(--ink)] text-white"}`}>
                  {step.status === "complete" || step.status === "ready" ? <CheckIcon className="h-5 w-5" /> : step.status === "missing" ? "!" : <IdCardIcon className="h-5 w-5" />}
                </span>
                <div className="pt-0.5"><p className="font-bold">{step.label}</p><p className="mt-1 text-sm leading-6 text-[var(--muted)]">{step.detail}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="space-y-4">
          <div className="rounded-[1.75rem] bg-[var(--ink)] p-6 text-white">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-white/60">Recommended ID</p>
            <IdCardIcon className="mt-6 h-9 w-9 text-[var(--lime)]" />
            <h2 className="font-display mt-3 text-3xl">{result.recommendedDocument.name}</h2>
            <dl className="mt-6 space-y-4 border-t border-white/20 pt-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-white/60">Estimated fees</dt><dd className="font-bold">{formatCost(result.estimatedCostCents)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-white/60">Issuing authority</dt><dd className="text-right font-bold">{result.issuingAgency?.shortName ?? "See source"}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
            <h2 className="font-bold">Document check</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#eef6f2] p-3"><span className="text-2xl font-black text-[var(--brand)]">{result.possessedRequirements.length}</span><p className="mt-1 text-xs font-semibold text-[#53615d]">You have</p></div>
              <div className="rounded-xl bg-[#fff7d9] p-3"><span className="text-2xl font-black text-[#82671b]">{result.missingRequirements.length}</span><p className="mt-1 text-xs font-semibold text-[var(--muted)]">Still needed</p></div>
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-6 rounded-[1.75rem] border border-[var(--line)] bg-white p-5 sm:p-7">
        <div className="grid gap-6 sm:grid-cols-2">
          <div><h2 className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Documents you have</h2><ul className="mt-4 space-y-2">{result.possessedRequirements.length ? result.possessedRequirements.map((item) => <li key={item.id} className="flex items-center gap-2 text-sm font-semibold"><CheckIcon className="h-4 w-4 text-[var(--brand)]" />{item.label}</li>) : <li className="text-sm text-[var(--muted)]">None of the listed prerequisites selected.</li>}</ul></div>
          <div><h2 className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Missing requirements</h2><ul className="mt-4 space-y-2">{result.missingRequirements.length ? result.missingRequirements.map((item) => <li key={item.id} className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-[#d59b00]" />{item.label}</li>) : <li className="flex items-center gap-2 text-sm font-semibold text-[var(--brand)]"><CheckIcon className="h-4 w-4" />No missing prerequisites in this path.</li>}</ul></div>
        </div>
      </section>

      <section className="mt-6 flex flex-col gap-5 rounded-[1.75rem] bg-[var(--brand-soft)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div><p className="text-xs font-black uppercase tracking-[0.15em] text-[var(--brand)]">Official source</p><h2 className="mt-2 font-bold">{result.source.title}</h2><p className="mt-1 text-sm text-[#4e605b]">Authority: {result.source.issuingAuthority} · Last verified: {result.source.lastVerifiedDate ?? "Not verified — demo data"}</p></div>
        <a href={result.source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 font-bold text-white hover:bg-[var(--brand-dark)]">View source <ExternalLinkIcon className="h-4 w-4" /></a>
      </section>

      <div className="mt-7 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
        <p className="max-w-2xl text-xs leading-5 text-[var(--muted)]">This tool explains document requirements; it does not determine or guarantee legal eligibility to vote. Always check the linked official authority for current requirements.</p>
        <Link href="/start/location" onClick={reset} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold"><RefreshIcon className="h-4 w-4" /> Start over</Link>
      </div>
    </div>
  );
}
