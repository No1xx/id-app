"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChoiceCard, FlowNavigation, QuestionFrame } from "@/components/flow-ui";
import { FileIcon, HomeIcon } from "@/components/icons";
import { useFlow } from "@/components/flow-provider";
import { toRuleInput } from "@/lib/domain/flow-answers";
import { getAvailableSupportingDocuments, shouldCollectSupportingDocuments } from "@/lib/domain/rules-engine";

export default function SupportingDocumentsPage() {
  const router = useRouter();
  const { catalog, answers, toggleSupportingDocument, updateAnswers } = useFlow();
  const input = toRuleInput(answers);
  const collect = shouldCollectSupportingDocuments(catalog, input);
  const availableDocuments = getAvailableSupportingDocuments(catalog, answers.jurisdictionId, answers.purposeId);

  useEffect(() => {
    if (!collect) router.replace("/results");
  }, [collect, router]);

  if (!collect) return null;

  return (
    <QuestionFrame eyebrow="One last question" title="Which supporting documents do you have?" description="Select the documents available to you now. Don’t enter a document number or upload anything. If you are not sure, leave it unselected.">
      <div className="grid gap-3 sm:grid-cols-2">
        {availableDocuments.map((document) => (
          <ChoiceCard key={document.id} selected={answers.supportingDocumentIds.includes(document.id)} title={document.name} description={document.description} icon={document.id === "proof-of-residence" ? <HomeIcon className="h-6 w-6" /> : <FileIcon className="h-6 w-6" />} onClick={() => toggleSupportingDocument(document.id)} />
        ))}
        <ChoiceCard selected={answers.supportingDocumentIds.length === 0} title="None of these" description="We’ll show the prerequisites that may need to come first." icon={<span className="text-xl font-black">—</span>} onClick={() => updateAnswers({ supportingDocumentIds: [] })} />
      </div>
      <FlowNavigation backHref="/start/current-identification" nextHref="/results" nextLabel="Show my ID path" />
    </QuestionFrame>
  );
}
