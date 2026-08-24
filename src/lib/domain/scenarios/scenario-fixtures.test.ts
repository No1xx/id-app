import { describe, expect, it } from "vitest";
import { demoCatalog } from "../../data/demo-catalog";
import { evaluateIdPath, getRuleAvailability } from "../rules-engine";
import { demoStateScenarios } from "./fixtures/us-demo";
import { texasScenarios } from "./fixtures/us-tx";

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

describe("research-only jurisdiction scenarios", () => {
  it.each(texasScenarios)("$id", (scenario) => {
    expect(scenario.expected).toEqual({ outcome: "unsupported" });
    const catalog = structuredClone(demoCatalog);
    catalog.jurisdictions.push({ id: "us-tx", parentId: "us", level: "state", code: "TX", name: "Texas", coverageStatus: "research", isDemo: false });
    expect(getRuleAvailability(catalog, scenario.input.jurisdictionId, scenario.input.purposeId)).toBe("unavailable");
  });
});
