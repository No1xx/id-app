"use client";

import { ChoiceCard, FlowNavigation, QuestionFrame } from "@/components/flow-ui";
import { IdCardIcon, PassportIcon } from "@/components/icons";
import { useFlow } from "@/components/flow-provider";
import { toRuleInput } from "@/lib/domain/flow-answers";
import { getAvailableIdentityDocuments, shouldCollectSupportingDocuments } from "@/lib/domain/rules-engine";
import type { IdentityDocumentStatus } from "@/lib/domain/types";

const statusOptions: Array<{ id: IdentityDocumentStatus; label: string }> = [
  { id: "current", label: "Current" },
  { id: "expired", label: "Expired" },
  { id: "unsure", label: "Not sure" },
];

export default function CurrentIdentificationPage() {
  const { catalog, answers, toggleIdentityDocument, setIdentityDocumentStatus, updateAnswers } = useFlow();
  const availableDocuments = getAvailableIdentityDocuments(catalog, answers.jurisdictionId, answers.purposeId);
  const hasLocation = Boolean(answers.jurisdictionId);
  const nextHref = hasLocation && shouldCollectSupportingDocuments(catalog, toRuleInput(answers)) ? "/start/supporting-documents" : "/results";

  return (
    <QuestionFrame eyebrow="What you already have" title="Which IDs do you currently have?" description="Select every document you possess, then tell us whether it is current. We only record these answers in this browser — never numbers or images.">
      <div className="grid gap-3 sm:grid-cols-2">
        {availableDocuments.map((document) => {
          const selected = answers.identityDocumentIds.includes(document.id);
          return (
            <div key={document.id} className="space-y-2">
              <ChoiceCard selected={selected} title={document.name} description={document.description} icon={document.id.includes("passport") ? <PassportIcon className="h-6 w-6" /> : <IdCardIcon className="h-6 w-6" />} onClick={() => toggleIdentityDocument(document.id)} />
              {selected && (
                <div role="group" aria-label={`${document.name} status`} className="flex gap-2 px-1">
                  {statusOptions.map((option) => {
                    const active = (answers.identityDocumentStatuses[document.id] ?? "current") === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setIdentityDocumentStatus(document.id, option.id)}
                        className={`min-h-11 flex-1 rounded-full border px-3 text-sm font-semibold ${active ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)]" : "border-[var(--line)] bg-white text-[var(--muted)]"}`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        <ChoiceCard selected={answers.identityDocumentIds.length === 0} title="None of these" description="That’s okay — we’ll start from any supporting documents that are still needed." icon={<span className="text-xl font-black">—</span>} onClick={() => updateAnswers({ identityDocumentIds: [], identityDocumentStatuses: {} })} />
      </div>
      <FlowNavigation backHref="/start/location" nextHref={nextHref} nextLabel={nextHref === "/results" ? "Show my ID path" : "Continue"} disabled={!hasLocation} />
    </QuestionFrame>
  );
}
