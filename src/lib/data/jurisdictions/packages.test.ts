import { describe, expect, it } from "vitest";
import type { JurisdictionDataPackage } from "./types";
import { productionJurisdictionPackages } from "./packages";
import { indianaJurisdictionPackage } from "./packages/indiana";
import { texasJurisdictionPackage } from "./packages/texas";
import { validateJurisdictionPackage } from "./validate-package";

const context = {
  jurisdictionParents: { us: null },
  purposeSlugs: ["voting", "employment"],
  issuingAgencySlugs: [],
  identityDocumentJurisdictions: { "national-test-id": "us", passport: "us" },
  supportingDocumentSlugs: ["national-test-proof"],
};

function validSyntheticPackage(): JurisdictionDataPackage {
  return {
    schemaVersion: 1,
    jurisdiction: { slug: "us-sx", parentSlug: "us", level: "state", code: "SX", name: "Synthetic State", coverageStatus: "review", isDemo: false, isActive: false },
    issuingAgencies: [{ slug: "synthetic-agency", jurisdictionSlug: "us-sx", name: "Synthetic Agency", shortName: "SA", websiteUrl: "https://example.gov", isActive: false }],
    identityDocuments: [{ slug: "synthetic-id", jurisdictionSlug: "us-sx", issuingAgencySlug: "synthetic-agency", name: "Synthetic ID", description: "Non-voting test data.", expirationRequired: true, isActive: false }],
    supportingDocuments: [{ slug: "synthetic-proof", name: "Synthetic proof", description: "Non-voting test data.", estimatedFeeCents: null, isActive: false }],
    officialSources: [{ slug: "synthetic-source", issuingAgencySlug: "synthetic-agency", title: "Synthetic source", url: "https://example.gov/source", issuingAuthority: "Synthetic Agency", effectiveDate: null, lastVerifiedDate: null, reviewDueDate: null, verificationStatus: "needs_review", isDemo: false, isPublished: false }],
    purposeRules: [{ slug: "synthetic-rule", jurisdictionSlug: "us-sx", purposeSlug: "employment", recommendedIdentityDocumentSlug: "synthetic-id", officialSourceSlug: "synthetic-source", priority: 1, expiredAcceptance: "none", expiredAfterDate: null, obtainGuidance: null, isDemo: false, isPublished: false, verification: { status: "needs_review", preparedAt: "2026-08-24", preparedBy: "Test preparer", reviewedAt: null, reviewedBy: null, checklistPath: "docs/test.md" } }],
    acceptedDocuments: [{ purposeRuleSlug: "synthetic-rule", identityDocumentSlug: "synthetic-id" }, { purposeRuleSlug: "synthetic-rule", identityDocumentSlug: "national-test-id" }],
    requirementGroups: [{ slug: "synthetic-group", targetIdentityDocumentSlug: "synthetic-id", label: "Synthetic group", operator: "and", minimumRequired: 1, sortOrder: 1, isActive: false }],
    documentRequirements: [{ slug: "synthetic-requirement", requirementGroupSlug: "synthetic-group", documentKind: "supporting", documentSlug: "synthetic-proof", label: "Synthetic proof", optional: false, sortOrder: 1, isActive: false }],
    documentDependencies: [],
    fees: [{ slug: "synthetic-fee", jurisdictionSlug: "us-sx", documentKind: "identity", documentSlug: "synthetic-id", amountCents: 0, currencyCode: "USD", description: "Synthetic fee", effectiveDate: null, officialSourceSlug: "synthetic-source", isCurrent: false }],
    verification: { coverageStatus: "review", preparedAt: "2026-08-24", preparedBy: "Test preparer", reviewedAt: null, reviewedBy: null, checklistPath: "docs/test.md", notes: "Synthetic validation fixture." },
    scenarios: [{ id: "us-sx-employment-synthetic", description: "Synthetic package scenario.", input: { jurisdictionId: "us-sx", purposeId: "employment", possessedIdentityDocumentIds: [], possessedSupportingDocumentIds: [] }, expected: { outcome: "unsupported" } }],
  };
}

function codes(dataPackage: JurisdictionDataPackage) {
  return validateJurisdictionPackage(dataPackage, context).map((issue) => issue.code);
}

describe("production jurisdiction packages", () => {
  it.each(productionJurisdictionPackages)("validates $jurisdiction.slug before migration", (dataPackage) => {
    expect(validateJurisdictionPackage(dataPackage, context)).toEqual([]);
  });

  it("publishes Indiana as owner-reviewed production coverage without inventing BMV paperwork", () => {
    expect(indianaJurisdictionPackage.jurisdiction).toMatchObject({ slug: "us-in", coverageStatus: "published", isDemo: false, isActive: true });
    expect(indianaJurisdictionPackage.scenarios.every((scenario) => scenario.expected.outcome === "result")).toBe(true);
    expect(indianaJurisdictionPackage.purposeRules.every((rule) => rule.isPublished && rule.verification?.status === "verified" && rule.verification.reviewedBy === "Luma Luma")).toBe(true);
    expect(indianaJurisdictionPackage.officialSources.every((source) => source.isPublished && source.verificationStatus === "verified")).toBe(true);
    expect(indianaJurisdictionPackage.fees.every((fee) => fee.isCurrent)).toBe(true);
    expect(indianaJurisdictionPackage.requirementGroups).toEqual([]);
    expect(indianaJurisdictionPackage.purposeRules[0].obtainGuidance).toContain("Public Law 109-2005");
  });

  it("keeps Texas inactive and rule-empty until reviewed source material is supplied", () => {
    expect(texasJurisdictionPackage.jurisdiction).toMatchObject({ slug: "us-tx", coverageStatus: "research", isDemo: false, isActive: false });
    expect({
      issuingAgencies: texasJurisdictionPackage.issuingAgencies,
      identityDocuments: texasJurisdictionPackage.identityDocuments,
      supportingDocuments: texasJurisdictionPackage.supportingDocuments,
      officialSources: texasJurisdictionPackage.officialSources,
      purposeRules: texasJurisdictionPackage.purposeRules,
      acceptedDocuments: texasJurisdictionPackage.acceptedDocuments,
      requirementGroups: texasJurisdictionPackage.requirementGroups,
      documentRequirements: texasJurisdictionPackage.documentRequirements,
      documentDependencies: texasJurisdictionPackage.documentDependencies,
      fees: texasJurisdictionPackage.fees,
    }).toEqual({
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
    });
  });

  it("detects missing source references and duplicate slugs", () => {
    const dataPackage = validSyntheticPackage();
    dataPackage.purposeRules[0].officialSourceSlug = "missing";
    dataPackage.identityDocuments.push({ ...dataPackage.identityDocuments[0] });
    expect(codes(dataPackage)).toEqual(expect.arrayContaining(["missing_source_reference", "duplicate_slug"]));
  });

  it("detects invalid jurisdiction references and production rules using demo sources", () => {
    const dataPackage = validSyntheticPackage();
    dataPackage.purposeRules[0].jurisdictionSlug = "us-missing";
    dataPackage.officialSources[0].isDemo = true;
    dataPackage.officialSources[0].verificationStatus = "demo_unverified";
    expect(codes(dataPackage)).toEqual(expect.arrayContaining(["invalid_jurisdiction_reference", "production_rule_demo_source"]));
  });

  it("detects rules without verification metadata and incomplete requirement groups", () => {
    const dataPackage = validSyntheticPackage();
    dataPackage.purposeRules[0].verification = null;
    dataPackage.requirementGroups[0].minimumRequired = 2;
    expect(codes(dataPackage)).toEqual(expect.arrayContaining(["rule_missing_verification_metadata", "incomplete_requirement_group"]));
  });

  it("detects invalid accepted-document relationships", () => {
    const dataPackage = validSyntheticPackage();
    const crossStateContext = {
      ...context,
      jurisdictionParents: { us: null, "us-other": "us" },
      identityDocumentJurisdictions: { ...context.identityDocumentJurisdictions, "other-state-id": "us-other" },
    };
    dataPackage.acceptedDocuments.push({ purposeRuleSlug: "synthetic-rule", identityDocumentSlug: "other-state-id" });
    expect(validateJurisdictionPackage(dataPackage, crossStateContext).map((issue) => issue.code)).toContain("invalid_accepted_document_relationship");
  });

  it("rejects a published rule whose source is not publication-eligible", () => {
    const dataPackage = validSyntheticPackage();
    dataPackage.purposeRules[0].isPublished = true;
    expect(codes(dataPackage)).toContain("published_rule_ineligible_source");
  });

  it("detects missing expected scenario results", () => {
    const dataPackage = validSyntheticPackage();
    dataPackage.scenarios[0] = { ...dataPackage.scenarios[0], expected: undefined } as never;
    expect(codes(dataPackage)).toContain("missing_expected_scenario_result");
  });
});
