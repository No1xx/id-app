export interface FlowAnswers {
  countryId: string;
  jurisdictionId: string;
  purposeId: string;
  identityDocumentIds: string[];
  supportingDocumentIds: string[];
}

export function changeCountry(answers: FlowAnswers, countryId: string): FlowAnswers {
  return { ...answers, countryId, jurisdictionId: "", identityDocumentIds: [], supportingDocumentIds: [] };
}

export function changeJurisdiction(answers: FlowAnswers, jurisdictionId: string): FlowAnswers {
  return { ...answers, jurisdictionId, identityDocumentIds: [], supportingDocumentIds: [] };
}
