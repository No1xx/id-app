import { describe, expect, it } from "vitest";
import { demoCatalog } from "../data/demo-catalog";
import { evaluateIdPath, getAvailableIdentityDocuments, getAvailableSupportingDocuments, shouldCollectSupportingDocuments } from "./rules-engine";

const baseInput = {
  jurisdictionId: "us-demo",
  purposeId: "voting",
  possessedIdentityDocumentIds: [] as string[],
  possessedSupportingDocumentIds: [] as string[],
};

describe("evaluateIdPath", () => {
  it("detects an already accepted identity document", () => {
    const result = evaluateIdPath(demoCatalog, { ...baseInput, possessedIdentityDocumentIds: ["passport"] });
    expect(result.alreadyQualified).toBe(true);
    expect(result.matchedDocument?.id).toBe("passport");
    expect(result.recommendedDocument.id).toBe("state-id");
    expect(result.missingRequirements).toEqual([]);
    expect(result.steps.at(-1)?.status).toBe("ready");
  });

  it("returns possessed and missing prerequisites", () => {
    const result = evaluateIdPath(demoCatalog, { ...baseInput, possessedSupportingDocumentIds: ["birth-certificate"] });
    expect(result.alreadyQualified).toBe(false);
    expect(result.possessedRequirements.map((item) => item.documentId)).toEqual(["birth-certificate"]);
    expect(result.missingRequirements.map((item) => item.documentId)).toEqual(["social-security-document", "proof-of-residence"]);
  });

  it("marks the application ready when all AND requirements are present", () => {
    const result = evaluateIdPath(demoCatalog, { ...baseInput, possessedSupportingDocumentIds: ["birth-certificate", "social-security-document", "proof-of-residence"] });
    expect(result.missingRequirements).toHaveLength(0);
    expect(result.steps.at(-1)?.status).toBe("ready");
    expect(result.estimatedCostCents).toBe(1000);
  });

  it("inherits a purpose rule from a parent jurisdiction", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.jurisdictions.push({ id: "demo-county", parentId: "us-demo", level: "county", code: "DC", name: "Demo County", coverageStatus: "published", isDemo: true });
    const result = evaluateIdPath(catalog, { ...baseInput, jurisdictionId: "demo-county" });
    expect(result.applicableJurisdiction.id).toBe("us-demo");
  });

  it("rejects an incomplete rule instead of constructing an unsupported result", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.identityDocuments = catalog.identityDocuments.filter((document) => document.id !== "state-id");
    expect(() => evaluateIdPath(catalog, baseInput)).toThrow("The rule catalog is incomplete.");
  });

  it("uses sort order deterministically for OR requirements", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.requirementGroups[0].operator = "or";
    catalog.requirementGroups[0].minimumRequired = 1;
    catalog.requirementGroups[0].requirements.reverse();
    const result = evaluateIdPath(catalog, baseInput);
    expect(result.missingRequirements.map((item) => item.documentId)).toEqual(["birth-certificate"]);
  });

  it("uses sort order deterministically for one-of-N requirements", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.requirementGroups[0].operator = "one_of_n";
    catalog.requirementGroups[0].minimumRequired = 2;
    catalog.requirementGroups[0].requirements.reverse();
    const result = evaluateIdPath(catalog, baseInput);
    expect(result.missingRequirements.map((item) => item.documentId)).toEqual(["birth-certificate", "social-security-document"]);
  });

  it("satisfies one-of-N groups when the minimum is possessed", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.requirementGroups[0].operator = "one_of_n";
    catalog.requirementGroups[0].minimumRequired = 1;
    const result = evaluateIdPath(catalog, { ...baseInput, possessedSupportingDocumentIds: ["proof-of-residence"] });
    expect(result.missingRequirements).toHaveLength(0);
  });
});

describe("document selection", () => {
  it("includes national IDs and excludes documents from other jurisdictions or purposes", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.jurisdictions.push({ id: "us-other", parentId: "us", level: "state", code: "OS", name: "Other State", coverageStatus: "published", isDemo: true });
    catalog.purposes.push({ id: "employment", name: "Employment", description: "Employment identification." });
    catalog.identityDocuments.push(
      { id: "other-state-id", name: "Other State identification card", description: "Another state-specific card.", agencyId: null, jurisdictionId: "us-other", expirationRequired: true },
      { id: "employment-id", name: "Employment identification card", description: "A purpose-specific sample card.", agencyId: null, jurisdictionId: "us-demo", expirationRequired: true },
    );
    catalog.purposeRules.push(
      { id: "other-voting-rule", jurisdictionId: "us-other", purposeId: "voting", acceptedDocumentIds: ["other-state-id", "passport"], recommendedDocumentId: "other-state-id", sourceId: "demo-voting-source", priority: 1, expiredAcceptance: "none", expiredAfterDate: null, obtainGuidance: null, isDemo: true, isPublished: true },
      { id: "demo-employment-rule", jurisdictionId: "us-demo", purposeId: "employment", acceptedDocumentIds: ["employment-id"], recommendedDocumentId: "employment-id", sourceId: "demo-voting-source", priority: 1, expiredAcceptance: "none", expiredAfterDate: null, obtainGuidance: null, isDemo: true, isPublished: true },
    );

    const documentIds = getAvailableIdentityDocuments(catalog, "us-demo", "voting").map((document) => document.id);
    expect(documentIds).toContain("passport");
    expect(documentIds).not.toContain("other-state-id");
    expect(documentIds).not.toContain("employment-id");
  });

  it("only presents supporting documents referenced by the active path", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.supportingDocuments.push({ id: "other-state-proof", name: "Other State proof", description: "A prerequisite for another state.", estimatedFeeCents: null });
    catalog.identityDocuments.push({ id: "other-state-id", name: "Other State identification card", description: "Another state-specific card.", agencyId: null, jurisdictionId: "us-demo", expirationRequired: true });
    catalog.requirementGroups.push({
      id: "other-state-group",
      targetDocumentId: "other-state-id",
      label: "Other State documents",
      operator: "and",
      minimumRequired: 1,
      sortOrder: 1,
      requirements: [{ id: "other-state-proof-requirement", kind: "supporting", documentId: "other-state-proof", label: "Other State proof", optional: false, sortOrder: 1 }],
    });

    const documentIds = getAvailableSupportingDocuments(catalog, "us-demo", "voting").map((document) => document.id);
    expect(documentIds).toEqual(["birth-certificate", "proof-of-residence", "social-security-document"]);
    expect(documentIds).not.toContain("citizenship-documentation");
    expect(documentIds).not.toContain("other-state-proof");
  });
});

describe("document status and ranked routes", () => {
  it("does not treat an expired accepted ID as a match when expired IDs are not encoded as accepted", () => {
    const result = evaluateIdPath(demoCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["passport"],
      identityDocumentStatuses: { passport: "expired" },
    });
    expect(result.confidence).toBe("obtain_path");
    expect(result.alreadyQualified).toBe(false);
  });

  it("asks for official confirmation when the user is unsure about an accepted ID", () => {
    const result = evaluateIdPath(demoCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["passport"],
      identityDocumentStatuses: { passport: "unsure" },
    });
    expect(result.confidence).toBe("needs_confirmation");
    expect(result.alreadyQualified).toBe(false);
    expect(shouldCollectSupportingDocuments(demoCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["passport"],
      identityDocumentStatuses: { passport: "unsure" },
    })).toBe(false);
  });

  it("skips supporting-document collection when answers already match a listed ID", () => {
    expect(shouldCollectSupportingDocuments(demoCatalog, { ...baseInput, possessedIdentityDocumentIds: ["passport"] })).toBe(false);
    expect(shouldCollectSupportingDocuments(demoCatalog, baseInput)).toBe(true);
  });

  it("prefers a current accepted ID over an obtain path even when another rule exists", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.identityDocuments.push({ id: "mail-id", name: "Mail-in identification card", description: "A slower sample obtain path.", agencyId: "demo-dmv", jurisdictionId: "us-demo", expirationRequired: true });
    catalog.purposeRules.push({
      id: "demo-mail-rule",
      jurisdictionId: "us-demo",
      purposeId: "voting",
      acceptedDocumentIds: ["mail-id"],
      recommendedDocumentId: "mail-id",
      sourceId: "demo-voting-source",
      priority: 50,
      expiredAcceptance: "none",
      expiredAfterDate: null,
      obtainGuidance: null,
      isDemo: true,
      isPublished: true,
    });
    const result = evaluateIdPath(catalog, { ...baseInput, possessedIdentityDocumentIds: ["passport"] });
    expect(result.ruleId).toBe("demo-voting-rule");
    expect(result.routes.map((route) => route.ruleId)).toEqual(["demo-voting-rule", "demo-mail-rule"]);
  });

  it("uses sourced obtain guidance on the obtain path", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.purposeRules[0].obtainGuidance = "Ask the sample agency in person.";
    const result = evaluateIdPath(catalog, baseInput);
    expect(result.steps.at(-1)?.detail).toContain("Ask the sample agency in person.");
  });

  it("uses encoded dependencies when requirement groups are absent", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.requirementGroups = [];
    const result = evaluateIdPath(catalog, baseInput);
    expect(result.missingRequirements.map((item) => item.documentId)).toEqual([
      "birth-certificate",
      "social-security-document",
      "proof-of-residence",
    ]);
  });

  it("treats an expired ID as a match when the document is encoded as not requiring expiration", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.identityDocuments.find((document) => document.id === "election-id")!.expirationRequired = false;
    const result = evaluateIdPath(catalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["election-id"],
      identityDocumentStatuses: { "election-id": "expired" },
    });
    expect(result.confidence).toBe("matches_answers");
  });
});
