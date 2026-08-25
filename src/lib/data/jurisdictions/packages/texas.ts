import type { JurisdictionDataPackage } from "../types";

export const texasJurisdictionPackage = {
  schemaVersion: 1,
  jurisdiction: {
    slug: "us-tx",
    parentSlug: "us",
    level: "state",
    code: "TX",
    name: "Texas",
    coverageStatus: "research",
    isDemo: false,
    isActive: false,
  },
  issuingAgencies: [],
  identityDocuments: [],
  supportingDocuments: [],
  officialSources: [],
  purposeRules: [],
  acceptedDocuments: [],
  requirementGroups: [],
  documentRequirements: [],
  documentDependencies: [],
  fees: [],
  verification: {
    coverageStatus: "research",
    preparedAt: "2026-08-24",
    preparedBy: "ID App Pilot State Data v1 scaffold",
    reviewedAt: null,
    reviewedBy: null,
    checklistPath: "docs/verifications/us-tx-voting.md",
    notes: "Verified Data v1 is blocked pending a reviewed source packet. No Texas voter-identification rule, source, document, requirement, or fee data has been entered or published. See docs/texas/.",
  },
  scenarios: [
    {
      id: "us-tx-voting-no-published-rule",
      description: "Texas remains safely unavailable until a reviewed voter-identification rule is explicitly supplied and published.",
      input: {
        jurisdictionId: "us-tx",
        purposeId: "voting",
        possessedIdentityDocumentIds: [],
        possessedSupportingDocumentIds: [],
      },
      expected: { outcome: "unsupported" },
    },
  ],
} satisfies JurisdictionDataPackage;
