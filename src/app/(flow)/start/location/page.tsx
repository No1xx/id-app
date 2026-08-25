"use client";

import { FlowNavigation, QuestionFrame } from "@/components/flow-ui";
import { GlobeIcon, InfoIcon } from "@/components/icons";
import { useFlow } from "@/components/flow-provider";

export default function LocationPage() {
  const { catalog, catalogMode, answers, selectCountry, selectJurisdiction } = useFlow();
  const countries = catalog.jurisdictions.filter((item) => item.level === "country");
  const states = catalog.jurisdictions.filter((item) => item.level === "state" && item.parentId === answers.countryId);
  const showCountry = countries.length > 1;

  return (
    <QuestionFrame eyebrow="First, your location" title="Where do you live?" description="Identification rules vary by place. We use your location only to find the relevant published rule set.">
      {catalogMode === "demo" && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-[#e8cf7e] bg-[#fff7d9] p-4 text-sm leading-6 text-[#65531f]">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <p><strong>Prototype dataset:</strong> This build uses a fictional Demo State. Its requirements and fee are sample data, not legal guidance.</p>
        </div>
      )}
      <div className={`grid gap-5 ${showCountry ? "sm:grid-cols-2" : ""}`}>
        {showCountry && (
          <label className="block">
            <span className="mb-2 block text-sm font-bold">Country</span>
            <span className="relative block">
              <GlobeIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--brand)]" />
              <select value={answers.countryId} onChange={(event) => selectCountry(event.target.value)} className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--line)] bg-white py-3 pl-12 pr-10 font-semibold text-[var(--ink)]">
                {countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">⌄</span>
            </span>
          </label>
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-bold">State</span>
          <span className="relative block">
            <select value={answers.jurisdictionId} onChange={(event) => selectJurisdiction(event.target.value)} className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--line)] bg-white px-4 py-3 pr-10 font-semibold text-[var(--ink)]">
              <option value="">Select your state</option>
              {states.map((state) => <option key={state.id} value={state.id}>{state.name}{state.code === "DS" ? " (sample)" : ""}</option>)}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">⌄</span>
          </span>
        </label>
      </div>
      {!states.length && (
        <p className="mt-5 rounded-2xl bg-[var(--sky)] p-4 text-sm leading-6 text-[var(--ink)]">
          IDRoute currently supports selected jurisdictions. If your state is not listed, we do not have a published rule to show.
        </p>
      )}
      <FlowNavigation backHref="/" nextHref="/start/current-identification" disabled={!answers.jurisdictionId} />
    </QuestionFrame>
  );
}
