import type { JurisdictionScenarioFixture } from "../types";

export const demoStateScenarios: JurisdictionScenarioFixture[] = [
  {
    id: "us-demo-voting-no-documents",
    description: "A person with no listed ID or supporting documents receives the full recommended sample path.",
    input: {
      jurisdictionId: "us-demo",
      purposeId: "voting",
      possessedIdentityDocumentIds: [],
      possessedSupportingDocumentIds: [],
    },
    expected: {
      outcome: "result",
      alreadyQualified: false,
      recommendedDocumentId: "state-id",
      possessedRequirementIds: [],
      missingRequirementIds: ["req-birth-certificate", "req-social-security", "req-residence"],
      stepStatuses: ["missing", "missing", "missing", "next"],
      sourceId: "demo-voting-source",
    },
  },
  {
    id: "us-demo-voting-passport-in-hand",
    description: "A person with an accepted national ID is already qualified under the sample rule.",
    input: {
      jurisdictionId: "us-demo",
      purposeId: "voting",
      possessedIdentityDocumentIds: ["passport"],
      possessedSupportingDocumentIds: [],
    },
    expected: {
      outcome: "result",
      alreadyQualified: true,
      recommendedDocumentId: "state-id",
      possessedRequirementIds: [],
      missingRequirementIds: [],
      stepStatuses: ["complete", "ready"],
      sourceId: "demo-voting-source",
    },
  },
  {
    id: "us-demo-voting-prerequisites-complete",
    description: "A person with every prerequisite can proceed to the recommended sample ID application.",
    input: {
      jurisdictionId: "us-demo",
      purposeId: "voting",
      possessedIdentityDocumentIds: [],
      possessedSupportingDocumentIds: ["birth-certificate", "social-security-document", "proof-of-residence"],
    },
    expected: {
      outcome: "result",
      alreadyQualified: false,
      recommendedDocumentId: "state-id",
      possessedRequirementIds: ["req-birth-certificate", "req-social-security", "req-residence"],
      missingRequirementIds: [],
      stepStatuses: ["ready"],
      sourceId: "demo-voting-source",
    },
  },
];
