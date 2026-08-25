import { describe, expect, it } from "vitest";
import { filterPublicReferenceData, selectCatalogAudience } from "../../domain/catalog-validation";
import { evaluateIdPath, getRuleAvailability, shouldCollectSupportingDocuments } from "../../domain/rules-engine";
import { demoCatalog } from "../demo-catalog";
import { unpublishedPackageToCatalog } from "./package-to-catalog";
import { indianaJurisdictionPackage } from "./packages/indiana";

const indianaCatalog = unpublishedPackageToCatalog(indianaJurisdictionPackage);
const publicIndianaCatalog = selectCatalogAudience(filterPublicReferenceData(indianaCatalog, "2026-08-25"));
const baseInput = {
  jurisdictionId: "us-in",
  purposeId: "voting",
  possessedIdentityDocumentIds: [] as string[],
  possessedSupportingDocumentIds: [] as string[],
};

describe("Indiana published package", () => {
  it("is active, published, and owner-reviewed", () => {
    expect(indianaJurisdictionPackage.jurisdiction).toMatchObject({
      slug: "us-in",
      coverageStatus: "published",
      isActive: true,
      isDemo: false,
    });
    expect(indianaJurisdictionPackage.purposeRules.every((rule) => rule.isPublished && rule.verification?.reviewedBy === "Luma Luma")).toBe(true);
    expect(indianaJurisdictionPackage.officialSources.every((source) => source.isPublished && source.verificationStatus === "verified")).toBe(true);
    expect(indianaJurisdictionPackage.fees.every((fee) => fee.isCurrent)).toBe(true);
  });

  it("does not invent BMV supporting-document requirements", () => {
    expect(indianaJurisdictionPackage.requirementGroups).toEqual([]);
    expect(indianaJurisdictionPackage.documentRequirements).toEqual([]);
    expect(indianaJurisdictionPackage.supportingDocuments).toEqual([]);
  });

  it("is available in the public catalog after publication", () => {
    expect(getRuleAvailability(publicIndianaCatalog, "us-in", "voting")).toBe("available");
    expect(publicIndianaCatalog.purposeRules.map((rule) => rule.id)).toEqual(["us-in-voting-photo-id-rule"]);
    expect(publicIndianaCatalog.purposeRules.some((rule) => rule.isDemo)).toBe(false);
  });

  it("replaces Demo State when merged into a live catalog", () => {
    const merged = structuredClone(demoCatalog);
    merged.jurisdictions.push(...indianaCatalog.jurisdictions.filter((jurisdiction) => jurisdiction.id !== "us"));
    merged.agencies.push(...indianaCatalog.agencies);
    merged.identityDocuments.push(...indianaCatalog.identityDocuments.filter((document) => document.id !== "passport"));
    merged.sources.push(...indianaCatalog.sources);
    merged.purposeRules.push(...indianaCatalog.purposeRules);
    merged.fees.push(...indianaCatalog.fees);
    const selected = selectCatalogAudience(filterPublicReferenceData(merged, "2026-08-25"));
    expect(selected.jurisdictions.map((jurisdiction) => jurisdiction.id)).toEqual(["us", "us-in"]);
    expect(selected.purposeRules.map((rule) => rule.id)).toEqual(["us-in-voting-photo-id-rule"]);
    expect(selected.jurisdictions.map((jurisdiction) => jurisdiction.id)).not.toContain("us-demo");
  });
});

describe("Indiana published engine", () => {
  it("matches a current passport against the SOS-listed documents without collecting supporting documents", () => {
    const input = { ...baseInput, possessedIdentityDocumentIds: ["passport"] };
    const result = evaluateIdPath(publicIndianaCatalog, input);
    expect(result.confidence).toBe("matches_answers");
    expect(result.matchedDocument?.id).toBe("passport");
    expect(result.recommendedDocument.id).toBe("us-in-photo-id");
    expect(result.source.id).toBe("us-in-sos-photo-id-law");
    expect(shouldCollectSupportingDocuments(publicIndianaCatalog, input)).toBe(false);
  });

  it("asks for official confirmation when an Indiana license is expired after the last general election date", () => {
    const result = evaluateIdPath(publicIndianaCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["us-in-driver-license"],
      identityDocumentStatuses: { "us-in-driver-license": "expired" },
    });
    expect(result.confidence).toBe("needs_confirmation");
    expect(result.alreadyQualified).toBe(false);
    expect(result.matchedDocument?.id).toBe("us-in-driver-license");
  });

  it("treats a military or tribal ID as a match even when marked expired because the SOS page says expiration may be omitted", () => {
    const result = evaluateIdPath(publicIndianaCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["us-in-military-id"],
      identityDocumentStatuses: { "us-in-military-id": "expired" },
    });
    expect(result.confidence).toBe("matches_answers");
  });

  it("recommends the free Indiana photo ID card when no accepted ID is selected, without inventing BMV paperwork", () => {
    const result = evaluateIdPath(publicIndianaCatalog, baseInput);
    expect(result.confidence).toBe("obtain_path");
    expect(result.matchedDocument).toBeNull();
    expect(result.recommendedDocument.id).toBe("us-in-photo-id");
    expect(result.estimatedCostCents).toBe(0);
    expect(result.missingRequirements).toEqual([]);
    expect(result.steps.at(-1)?.detail).toContain("Go to any Indiana BMV license branch");
    expect(shouldCollectSupportingDocuments(publicIndianaCatalog, baseInput)).toBe(false);
  });
});
