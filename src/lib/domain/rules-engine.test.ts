import { describe, expect, it } from "vitest";
import { demoCatalog } from "../data/demo-catalog";
import { evaluateIdPath } from "./rules-engine";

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
    catalog.jurisdictions.push({ id: "demo-county", parentId: "us-demo", level: "county", code: "DC", name: "Demo County" });
    const result = evaluateIdPath(catalog, { ...baseInput, jurisdictionId: "demo-county" });
    expect(result.applicableJurisdiction.id).toBe("us-demo");
  });

  it("supports one-of-N requirement groups", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.requirementGroups[0].operator = "one_of_n";
    catalog.requirementGroups[0].minimumRequired = 1;
    const result = evaluateIdPath(catalog, { ...baseInput, possessedSupportingDocumentIds: ["proof-of-residence"] });
    expect(result.missingRequirements).toHaveLength(0);
  });
});
