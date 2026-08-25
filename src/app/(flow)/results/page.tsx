"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useFlow } from "@/components/flow-provider";
import { CheckIcon, ExternalLinkIcon, IdCardIcon, InfoIcon, RefreshIcon } from "@/components/icons";
import { toRuleInput } from "@/lib/domain/flow-answers";
import { evaluateIdPath } from "@/lib/domain/rules-engine";
import type { RouteConfidence } from "@/lib/domain/types";

function formatCost(cents: number | null) {
  return cents === null ? "Not encoded" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function confidenceCopy(confidence: RouteConfidence): { eyebrow: string; title: string; body: string } {
  if (confidence === "matches_answers") {
    return {
      eyebrow: "Based on your answers",
      title: "This official source lists a document you said you have.",
      body: "That is not a determination that it will be accepted. Confirm photo, name, and expiration details with the linked authority before you act.",
    };
  }
  if (confidence === "needs_confirmation") {
    return {
      eyebrow: "Needs official confirmation",
      title: "This may match a listed document, but we cannot confirm it from what you entered.",
      body: "Check the official source for expiration, name, and issuance rules. IDRoute will not treat an uncertain answer as a match.",
    };
  }
  return {
    eyebrow: "Based on your answers",
    title: "You may still need a listed document.",
    body: "Here is the encoded obtain path. Confirm every step, fee, and acceptable substitute with the official source. If a fact is not encoded, we leave it out rather than guess.",
  };
}

export default function ResultsPage() {
  const { catalog, answers, reset } = useFlow();
  const result = useMemo(() => {
    if (!answers.jurisdictionId) return null;
    try {
      return evaluateIdPath(catalog, toRuleInput(answers));
    } catch {
      return null;
    }
  }, [answers, catalog]);

  if (!result) {
    const hasLocation = Boolean(answers.jurisdictionId);
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-4xl">{hasLocation ? "Requirements are unavailable for this location." : "We need your location first."}</h1>
        <p className="mt-4 text-[var(--muted)]">{hasLocation ? "We do not have a current published rule to show. Check an official election or motor-vehicle authority before relying on identification guidance." : "Choose a supported location so we can find its published rule set."}</p>
        <Link href="/start/location" className="mt-7 inline-flex rounded-full bg-[var(--ink)] px-6 py-3 font-bold text-white">{hasLocation ? "Choose another location" : "Choose location"}</Link>
      </div>
    );
  }

  const copy = confidenceCopy(result.confidence);
  const otherRoutes = result.routes.filter((route) => route.ruleId !== result.ruleId);
  const displayedDocument = result.matchedDocument ?? result.recommendedDocument;
  const displayedAgency = displayedDocument.agencyId
    ? catalog.agencies.find((agency) => agency.id === displayedDocument.agencyId) ?? null
    : null;

  return (
    <div className="route-enter mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-11">
      {result.source.isDemo && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-[#e8cf7e] bg-[#fff7d9] p-4 text-sm leading-6 text-[#65531f]"><InfoIcon className="mt-0.5 h-5 w-5 shrink-0" /><p><strong>Sample result:</strong> This path uses fictional, unverified prototype rules. Do not rely on it for a real government transaction.</p></div>
      )}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.17em] text-[var(--brand)]">{copy.eyebrow}</p>
          <h1 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">{copy.body}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--brand-soft)] px-4 py-2 text-sm font-bold text-[var(--brand-dark)]">{result.applicableJurisdiction.name} · Voting</span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <section className="rounded-[1.75rem] border border-[var(--line)] bg-white p-5 sm:p-7" aria-labelledby="path-title">
          <div className="flex items-center justify-between">
            <h2 id="path-title" className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Encoded route</h2>
            <span className="text-xs font-bold text-[var(--brand)]">{result.confidence === "obtain_path" ? "Obtain path" : result.confidence === "needs_confirmation" ? "Confirm" : "Match"}</span>
          </div>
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
            <p className="text-xs font-black uppercase tracking-[0.15em] text-white/60">{result.confidence === "obtain_path" ? "Document in this path" : "Listed document"}</p>
            <IdCardIcon className="mt-6 h-9 w-9 text-[var(--sky)]" />
            <h2 className="font-display mt-3 text-3xl">{displayedDocument.name}</h2>
            <dl className="mt-6 space-y-4 border-t border-white/20 pt-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-white/60">Encoded fees</dt><dd className="font-bold">{formatCost(result.estimatedCostCents)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-white/60">Issuing authority</dt><dd className="text-right font-bold">{displayedAgency?.shortName ?? "See source"}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
            <h2 className="font-bold">Document check</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--brand-soft)] p-3"><span className="text-2xl font-black text-[var(--brand)]">{result.possessedRequirements.length}</span><p className="mt-1 text-xs font-semibold text-[var(--muted)]">You have</p></div>
              <div className="rounded-xl bg-[#fff7d9] p-3"><span className="text-2xl font-black text-[#82671b]">{result.missingRequirements.length}</span><p className="mt-1 text-xs font-semibold text-[var(--muted)]">Still encoded as needed</p></div>
            </div>
          </div>
        </aside>
      </div>

      {otherRoutes.length > 0 && (
        <section className="mt-6 rounded-[1.75rem] border border-[var(--line)] bg-white p-5 sm:p-7">
          <h2 className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Other encoded paths</h2>
          <ul className="mt-4 space-y-4">
            {otherRoutes.map((route) => (
              <li key={route.ruleId} className="rounded-2xl bg-[var(--canvas)] p-4">
                <p className="font-bold">{(route.matchedDocument ?? route.recommendedDocument).name}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{route.rankReasons.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 rounded-[1.75rem] border border-[var(--line)] bg-white p-5 sm:p-7">
        <div className="grid gap-6 sm:grid-cols-2">
          <div><h2 className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Documents you selected</h2><ul className="mt-4 space-y-2">{result.possessedRequirements.length ? result.possessedRequirements.map((item) => <li key={item.id} className="flex items-center gap-2 text-sm font-semibold"><CheckIcon className="h-4 w-4 text-[var(--brand)]" />{item.label}</li>) : <li className="text-sm text-[var(--muted)]">None of the listed prerequisites selected.</li>}</ul></div>
          <div><h2 className="text-sm font-black uppercase tracking-[0.15em] text-[var(--muted)]">Missing from this path</h2><ul className="mt-4 space-y-2">{result.missingRequirements.length ? result.missingRequirements.map((item) => <li key={item.id} className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-[#d59b00]" />{item.label}</li>) : <li className="flex items-center gap-2 text-sm font-semibold text-[var(--brand)]"><CheckIcon className="h-4 w-4" />No missing prerequisites encoded in this path.</li>}</ul></div>
        </div>
      </section>

      <section className="mt-6 flex flex-col gap-5 rounded-[1.75rem] bg-[var(--brand-soft)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-[var(--brand)]">Official source</p>
          <h2 className="mt-2 font-bold">{result.source.title}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Authority: {result.source.issuingAuthority} · Last reviewed: {result.source.lastVerifiedDate ?? "Not verified — demo or draft data"}</p>
        </div>
        <a href={result.source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 font-bold text-white hover:bg-[var(--brand-dark)]">View source <ExternalLinkIcon className="h-4 w-4" /></a>
      </section>

      <div className="mt-7 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
        <p className="max-w-2xl text-xs leading-5 text-[var(--muted)]">IDRoute explains sourced document requirements. It does not determine or guarantee legal eligibility to vote or to obtain identification. Always check the linked official authority. <Link href="/privacy" className="font-semibold text-[var(--ink)]">Privacy</Link></p>
        <Link href="/start/location" onClick={reset} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold"><RefreshIcon className="h-4 w-4" /> Start over</Link>
      </div>
    </div>
  );
}
