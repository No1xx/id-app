import { describe, expect, it } from "vitest";
import { demoCatalog } from "../../data/demo-catalog";
import { unpublishedPackageToCatalog } from "../../data/jurisdictions/package-to-catalog";
import { indianaJurisdictionPackage } from "../../data/jurisdictions/packages/indiana";
import { filterPublicReferenceData, selectCatalogAudience } from "../catalog-validation";
import { evaluateIdPath, getRuleAvailability } from "../rules-engine";
import { demoStateScenarios } from "./fixtures/us-demo";
import { indianaScenarios } from "./fixtures/us-in";
import { texasScenarios } from "./fixtures/us-tx";

const unpublishedPublicScenarios = texasScenarios.filter((scenario) => scenario.expected.outcome === "unsupported");
const indianaPublicCatalog = selectCatalogAudience(
  filterPublicReferenceData(unpublishedPackageToCatalog(indianaJurisdictionPackage), "2026-08-25"),
);

describe("jurisdiction scenario fixtures", () => {
  it.each(demoStateScenarios)("$id", (scenario) => {
    if (scenario.expected.outcome !== "result") throw new Error("Demo scenarios must produce a result.");
    const result = evaluateIdPath(demoCatalog, scenario.input);
    const { outcome, ...expected } = scenario.expected;
    expect(outcome).toBe("result");
    expect({
      alreadyQualified: result.alreadyQualified,
      recommendedDocumentId: result.recommendedDocument.id,
      possessedRequirementIds: result.possessedRequirements.map((requirement) => requirement.id),
      missingRequirementIds: result.missingRequirements.map((requirement) => requirement.id),
      stepStatuses: result.steps.map((step) => step.status),
      sourceId: result.source.id,
    }).toEqual(expected);
  });
});

describe("unpublished jurisdiction public scenarios", () => {
  it.each(unpublishedPublicScenarios)("$id", (scenario) => {
    expect(scenario.expected).toEqual({ outcome: "unsupported" });
    const catalog = structuredClone(demoCatalog);
    catalog.jurisdictions.push({
      id: scenario.input.jurisdictionId,
      parentId: "us",
      level: "state",
      code: "TX",
      name: "Texas",
      coverageStatus: "research",
      isDemo: false,
    });
    expect(getRuleAvailability(catalog, scenario.input.jurisdictionId, scenario.input.purposeId)).toBe("unavailable");
  });
});

describe("Indiana published result scenarios", () => {
  it.each(indianaScenarios)("$id", (scenario) => {
    if (scenario.expected.outcome !== "result") throw new Error("Published Indiana scenarios must produce a result.");
    const result = evaluateIdPath(indianaPublicCatalog, scenario.input);
    const { outcome, confidence, matchedDocumentId, ...expected } = scenario.expected;
    expect(outcome).toBe("result");
    expect({
      alreadyQualified: result.alreadyQualified,
      recommendedDocumentId: result.recommendedDocument.id,
      possessedRequirementIds: result.possessedRequirements.map((requirement) => requirement.id),
      missingRequirementIds: result.missingRequirements.map((requirement) => requirement.id),
      stepStatuses: result.steps.map((step) => step.status),
      sourceId: result.source.id,
    }).toEqual(expected);
    expect(result.confidence).toBe(confidence);
    expect(result.matchedDocument?.id ?? null).toBe(matchedDocumentId ?? null);
  });
});
