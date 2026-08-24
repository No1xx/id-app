"use client";

import { ChoiceCard, FlowNavigation, QuestionFrame } from "@/components/flow-ui";
import { IdCardIcon, PassportIcon } from "@/components/icons";
import { useFlow } from "@/components/flow-provider";

export default function CurrentIdentificationPage() {
  const { catalog, answers, toggleIdentityDocument, updateAnswers } = useFlow();
  return (
    <QuestionFrame eyebrow="What you already have" title="Which IDs do you currently have?" description="Select every document you possess. We only record your yes-or-no answers in this browser—never numbers or images.">
      <div className="grid gap-3 sm:grid-cols-2">
        {catalog.identityDocuments.map((document) => (
          <ChoiceCard key={document.id} selected={answers.identityDocumentIds.includes(document.id)} title={document.name} description={document.description} icon={document.id === "passport" ? <PassportIcon className="h-6 w-6" /> : <IdCardIcon className="h-6 w-6" />} onClick={() => toggleIdentityDocument(document.id)} />
        ))}
        <ChoiceCard selected={answers.identityDocumentIds.length === 0} title="None of these" description="That’s okay—we’ll start from the supporting documents you have." icon={<span className="text-xl font-black">—</span>} onClick={() => updateAnswers({ identityDocumentIds: [] })} />
      </div>
      <FlowNavigation backHref="/start/location" nextHref="/start/supporting-documents" />
    </QuestionFrame>
  );
}
