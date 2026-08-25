import type { IdentityDocumentStatus, RuleInput } from "./types";

export interface FlowAnswers {
  countryId: string;
  jurisdictionId: string;
  purposeId: string;
  identityDocumentIds: string[];
  identityDocumentStatuses: Partial<Record<string, IdentityDocumentStatus>>;
  supportingDocumentIds: string[];
}

export function changeCountry(answers: FlowAnswers, countryId: string): FlowAnswers {
  return { ...answers, countryId, jurisdictionId: "", identityDocumentIds: [], identityDocumentStatuses: {}, supportingDocumentIds: [] };
}

export function changeJurisdiction(answers: FlowAnswers, jurisdictionId: string): FlowAnswers {
  return { ...answers, jurisdictionId, identityDocumentIds: [], identityDocumentStatuses: {}, supportingDocumentIds: [] };
}

export function toggleIdentityDocument(answers: FlowAnswers, documentId: string): FlowAnswers {
  if (answers.identityDocumentIds.includes(documentId)) {
    const identityDocumentStatuses = { ...answers.identityDocumentStatuses };
    delete identityDocumentStatuses[documentId];
    return { ...answers, identityDocumentIds: answers.identityDocumentIds.filter((item) => item !== documentId), identityDocumentStatuses };
  }
  return {
    ...answers,
    identityDocumentIds: [...answers.identityDocumentIds, documentId],
    identityDocumentStatuses: { ...answers.identityDocumentStatuses, [documentId]: "current" },
  };
}

export function setIdentityDocumentStatus(answers: FlowAnswers, documentId: string, status: IdentityDocumentStatus): FlowAnswers {
  if (!answers.identityDocumentIds.includes(documentId)) return answers;
  return { ...answers, identityDocumentStatuses: { ...answers.identityDocumentStatuses, [documentId]: status } };
}

export function toRuleInput(answers: FlowAnswers): RuleInput {
  return {
    jurisdictionId: answers.jurisdictionId,
    purposeId: answers.purposeId,
    possessedIdentityDocumentIds: answers.identityDocumentIds,
    identityDocumentStatuses: answers.identityDocumentStatuses,
    possessedSupportingDocumentIds: answers.supportingDocumentIds,
  };
}
