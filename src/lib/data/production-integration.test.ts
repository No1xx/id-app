import { describe, expect, it } from "vitest";
import { demoCatalog } from "./demo-catalog";
import { filterPublicReferenceData, selectCatalogAudience } from "../domain/catalog-validation";
import { getAvailableIdentityDocuments, getRuleAvailability } from "../domain/rules-engine";
import type { Catalog } from "../domain/types";

function syntheticProductionCatalog(): Catalog {
  const catalog = structuredClone(demoCatalog);
  catalog.jurisdictions.push(
    { id: "us-synthetic-a", parentId: "us", level: "state", code: "SA", name: "Synthetic State A", coverageStatus: "published", isDemo: false },
    { id: "us-synthetic-b", parentId: "us", level: "state", code: "SB", name: "Synthetic State B", coverageStatus: "published", isDemo: false },
  );
  catalog.purposes.push({ id: "employment", name: "Synthetic employment", description: "Non-voting production integration fixture." });
  catalog.identityDocuments.push(
    { id: "synthetic-a-id", name: "Synthetic State A ID", description: "Non-voting synthetic ID.", agencyId: null, jurisdictionId: "us-synthetic-a", expirationRequired: true },
    { id: "synthetic-b-id", name: "Synthetic State B ID", description: "Non-voting synthetic ID.", agencyId: null, jurisdictionId: "us-synthetic-b", expirationRequired: true },
    { id: "synthetic-national-id", name: "Synthetic national ID", description: "Non-voting synthetic national ID.", agencyId: null, jurisdictionId: "us", expirationRequired: true },
  );
  catalog.sources.push({ id: "synthetic-employment-source", title: "Synthetic employment source", url: "https://example.gov/synthetic-employment", issuingAuthority: "Synthetic Authority", effectiveDate: null, lastVerifiedDate: "2026-08-24", reviewDueDate: "2099-12-31", verificationStatus: "verified", isDemo: false, isPublished: true });
  catalog.purposeRules.push({ id: "synthetic-a-employment-rule", jurisdictionId: "us-synthetic-a", purposeId: "employment", acceptedDocumentIds: ["synthetic-a-id", "synthetic-national-id", "synthetic-b-id"], recommendedDocumentId: "synthetic-a-id", sourceId: "synthetic-employment-source", priority: 1, expiredAcceptance: "none", expiredAfterDate: null, obtainGuidance: null, isDemo: false, isPublished: true });
  return catalog;
}

describe("synthetic production catalog integration", () => {
  it("replaces Demo State and its demo rule in the live catalog", () => {
    const selected = selectCatalogAudience(filterPublicReferenceData(syntheticProductionCatalog(), "2026-08-24"));
    expect(selected.jurisdictions.map((item) => item.id)).toEqual(["us", "us-synthetic-a", "us-synthetic-b"]);
    expect(selected.jurisdictions.map((item) => item.id)).not.toContain("us-demo");
    expect(selected.purposeRules.map((item) => item.id)).toEqual(["synthetic-a-employment-rule"]);
  });

  it("keeps a referenced national ID but excludes another state's ID", () => {
    const catalog = selectCatalogAudience(filterPublicReferenceData(syntheticProductionCatalog(), "2026-08-24"));
    const ids = getAvailableIdentityDocuments(catalog, "us-synthetic-a", "employment").map((item) => item.id);
    expect(ids).toContain("synthetic-national-id");
    expect(ids).toContain("synthetic-a-id");
    expect(ids).not.toContain("synthetic-b-id");
  });

  it.each(["needs_review", "stale"] as const)("removes %s production rules from public results", (verificationStatus) => {
    const catalog = syntheticProductionCatalog();
    catalog.sources.find((source) => source.id === "synthetic-employment-source")!.verificationStatus = verificationStatus;
    const selected = selectCatalogAudience(filterPublicReferenceData(catalog, "2026-08-24"));
    expect(selected.purposeRules).toEqual([]);
    expect(selected.purposeRules.some((rule) => rule.isDemo)).toBe(false);
  });

  it("removes a withdrawn source and its rule without restoring demo results", () => {
    const catalog = syntheticProductionCatalog();
    catalog.sources.find((source) => source.id === "synthetic-employment-source")!.isPublished = false;
    const selected = selectCatalogAudience(filterPublicReferenceData(catalog, "2026-08-24"));
    expect(selected.sources).toEqual([]);
    expect(selected.purposeRules).toEqual([]);
    expect(getRuleAvailability(selected, "us-synthetic-a", "employment")).toBe("unavailable");
  });

  it("returns a safe unavailable result for a production state with no published rule", () => {
    const catalog = syntheticProductionCatalog();
    catalog.purposeRules = catalog.purposeRules.filter((rule) => rule.isDemo);
    const selected = selectCatalogAudience(filterPublicReferenceData(catalog, "2026-08-24"));
    expect(getRuleAvailability(selected, "us-synthetic-a", "employment")).toBe("unavailable");
    expect(selected.purposeRules).toEqual([]);
  });
});
