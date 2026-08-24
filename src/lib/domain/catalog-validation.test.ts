import { describe, expect, it } from "vitest";
import { demoCatalog } from "../data/demo-catalog";
import { getReferenceDataState, selectCatalogAudience, validatePublishedRuleInvariants } from "./catalog-validation";

function productionCatalog() {
  const catalog = structuredClone(demoCatalog);
  catalog.sources[0] = {
    ...catalog.sources[0],
    verificationStatus: "verified",
    isDemo: false,
    isPublished: true,
    lastVerifiedDate: "2026-08-20",
    reviewDueDate: "2026-09-20",
  };
  catalog.purposeRules[0] = { ...catalog.purposeRules[0], isDemo: false, isPublished: true };
  return catalog;
}

describe("published reference-data invariants", () => {
  it("accepts an explicitly labeled published demo rule", () => {
    expect(validatePublishedRuleInvariants(demoCatalog, "2026-08-24")).toEqual([]);
  });

  it("accepts a production rule with a published, current, verified source", () => {
    expect(validatePublishedRuleInvariants(productionCatalog(), "2026-08-24")).toEqual([]);
  });

  it("requires every published rule source to be published", () => {
    const catalog = productionCatalog();
    catalog.sources[0].isPublished = false;
    expect(validatePublishedRuleInvariants(catalog, "2026-08-24").map((issue) => issue.code)).toContain("source_not_published");
  });

  it("rejects demo sources for production rules", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.purposeRules[0].isDemo = false;
    expect(validatePublishedRuleInvariants(catalog, "2026-08-24").map((issue) => issue.code)).toContain("production_rule_demo_source");
  });

  it.each(["draft", "needs_review", "stale"] as const)("rejects %s sources for production rules", (verificationStatus) => {
    const catalog = productionCatalog();
    catalog.sources[0].verificationStatus = verificationStatus;
    expect(validatePublishedRuleInvariants(catalog, "2026-08-24").map((issue) => issue.code)).toContain("production_source_not_verified");
  });

  it("treats an expired verified source as stale", () => {
    const catalog = productionCatalog();
    catalog.sources[0].reviewDueDate = "2026-08-23";
    expect(getReferenceDataState(catalog.sources[0], "2026-08-24")).toBe("stale");
    expect(validatePublishedRuleInvariants(catalog, "2026-08-24").map((issue) => issue.code)).toContain("production_source_stale");
  });

  it("requires verification and review dates for production sources", () => {
    const catalog = productionCatalog();
    catalog.sources[0].reviewDueDate = null;
    expect(validatePublishedRuleInvariants(catalog, "2026-08-24").map((issue) => issue.code)).toContain("production_source_missing_review_dates");
  });

  it("removes demo-only rules, sources, and jurisdictions when production data exists", () => {
    const catalog = structuredClone(demoCatalog);
    const production = productionCatalog();
    catalog.jurisdictions.push({ id: "us-pilot", parentId: "us", level: "state", code: "PS", name: "Pilot State", coverageStatus: "published", isDemo: false });
    catalog.sources.push({ ...production.sources[0], id: "pilot-source" });
    catalog.purposeRules.push({ ...production.purposeRules[0], id: "pilot-rule", jurisdictionId: "us-pilot", sourceId: "pilot-source" });

    const selected = selectCatalogAudience(catalog);
    expect(selected.purposeRules.map((rule) => rule.id)).toEqual(["pilot-rule"]);
    expect(selected.sources.map((source) => source.id)).toEqual(["pilot-source"]);
    expect(selected.jurisdictions.map((jurisdiction) => jurisdiction.id)).toEqual(["us", "us-pilot"]);
  });
});
