import type { RuleInput } from "../types";

export interface JurisdictionScenarioFixture {
  id: string;
  description: string;
  input: RuleInput;
  expected: {
    outcome: "result";
    alreadyQualified: boolean;
    recommendedDocumentId: string;
    possessedRequirementIds: string[];
    missingRequirementIds: string[];
    stepStatuses: string[];
    sourceId: string;
  } | {
    outcome: "unsupported";
  };
}
