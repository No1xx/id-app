import type { Catalog } from "../domain/types";

export const demoCatalog: Catalog = {
  jurisdictions: [
    { id: "us", parentId: null, level: "country", code: "US", name: "United States", coverageStatus: "published", isDemo: false },
    { id: "us-demo", parentId: "us", level: "state", code: "DS", name: "Demo State", coverageStatus: "published", isDemo: true },
  ],
  purposes: [{ id: "voting", name: "Voting", description: "Identification guidance for voting-related requirements." }],
  agencies: [{ id: "demo-dmv", name: "Demo State Motor Vehicle Agency", shortName: "Demo DMV", websiteUrl: "https://www.usa.gov/state-motor-vehicle-services" }],
  identityDocuments: [
    { id: "driver-license", name: "Driver license", description: "A current driver license issued by an accepted authority.", agencyId: "demo-dmv", jurisdictionId: "us-demo", expirationRequired: true },
    { id: "state-id", name: "State identification card", description: "A non-driver photo identification card.", agencyId: "demo-dmv", jurisdictionId: "us-demo", expirationRequired: true },
    { id: "passport", name: "U.S. passport", description: "A current passport book or card.", agencyId: null, jurisdictionId: "us", expirationRequired: true },
    { id: "election-id", name: "Election identification card", description: "An election-specific identification document.", agencyId: null, jurisdictionId: "us-demo", expirationRequired: true },
  ],
  supportingDocuments: [
    { id: "birth-certificate", name: "Birth certificate", description: "A certified copy of a birth record.", estimatedFeeCents: null },
    { id: "social-security-document", name: "Social Security document", description: "A document showing a Social Security number.", estimatedFeeCents: null },
    { id: "proof-of-residence", name: "Proof of residence", description: "A document showing a current residential address.", estimatedFeeCents: null },
    { id: "citizenship-documentation", name: "Citizenship documentation", description: "A document that demonstrates citizenship status.", estimatedFeeCents: null },
  ],
  sources: [{ id: "demo-voting-source", title: "Sample rule data — replace with a verified state source", url: "https://www.usa.gov/voter-id", issuingAuthority: "Demo State (sample only)", effectiveDate: null, lastVerifiedDate: null, reviewDueDate: null, verificationStatus: "demo_unverified", isDemo: true, isPublished: true }],
  requirementGroups: [{
    id: "state-id-core-documents", targetDocumentId: "state-id", label: "Sample core documents", operator: "and", minimumRequired: 3, sortOrder: 1,
    requirements: [
      { id: "req-birth-certificate", kind: "supporting", documentId: "birth-certificate", label: "Birth certificate", optional: false, sortOrder: 1 },
      { id: "req-social-security", kind: "supporting", documentId: "social-security-document", label: "Social Security document", optional: false, sortOrder: 2 },
      { id: "req-residence", kind: "supporting", documentId: "proof-of-residence", label: "Proof of residence", optional: false, sortOrder: 3 },
    ],
  }],
  purposeRules: [{
    id: "demo-voting-rule",
    jurisdictionId: "us-demo",
    purposeId: "voting",
    acceptedDocumentIds: ["driver-license", "state-id", "passport", "election-id"],
    recommendedDocumentId: "state-id",
    sourceId: "demo-voting-source",
    priority: 1,
    expiredAcceptance: "none",
    expiredAfterDate: null,
    obtainGuidance: null,
    isDemo: true,
    isPublished: true,
  }],
  fees: [{ documentKind: "identity", documentId: "state-id", amountCents: 1000, description: "Sample estimated government fee" }],
  dependencies: [
    { id: "demo-state-id-birth", dependentKind: "identity", dependentDocumentId: "state-id", prerequisiteKind: "supporting", prerequisiteDocumentId: "birth-certificate" },
    { id: "demo-state-id-ssn", dependentKind: "identity", dependentDocumentId: "state-id", prerequisiteKind: "supporting", prerequisiteDocumentId: "social-security-document" },
    { id: "demo-state-id-residence", dependentKind: "identity", dependentDocumentId: "state-id", prerequisiteKind: "supporting", prerequisiteDocumentId: "proof-of-residence" },
  ],
};
