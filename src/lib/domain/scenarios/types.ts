import type { RuleInput } from "../types";

export interface JurisdictionScenarioFixture {
  id: string;
  description: string;
  input: RuleInput;
  expected: {
    alreadyQualified: boolean;
    recommendedDocumentId: string;
    possessedRequirementIds: string[];
    missingRequirementIds: string[];
    stepStatuses: string[];
    sourceId: string;
  };
}
