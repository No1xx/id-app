import { describe, expect, it } from "vitest";
import { demoCatalog } from "../../data/demo-catalog";
import { evaluateIdPath } from "../rules-engine";
import { demoStateScenarios } from "./fixtures/us-demo";

describe("jurisdiction scenario fixtures", () => {
  it.each(demoStateScenarios)("$id", (scenario) => {
    const result = evaluateIdPath(demoCatalog, scenario.input);
    expect({
      alreadyQualified: result.alreadyQualified,
      recommendedDocumentId: result.recommendedDocument.id,
      possessedRequirementIds: result.possessedRequirements.map((requirement) => requirement.id),
      missingRequirementIds: result.missingRequirements.map((requirement) => requirement.id),
      stepStatuses: result.steps.map((step) => step.status),
      sourceId: result.source.id,
    }).toEqual(scenario.expected);
  });
});
