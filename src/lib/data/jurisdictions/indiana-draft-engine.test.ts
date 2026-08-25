import { describe, expect, it } from "vitest";
import { evaluateIdPath, getRuleAvailability, shouldCollectSupportingDocuments } from "../../domain/rules-engine";
import { demoCatalog } from "../demo-catalog";
import { unpublishedPackageToCatalog } from "./package-to-catalog";
import { indianaJurisdictionPackage } from "./packages/indiana";

const draftCatalog = unpublishedPackageToCatalog(indianaJurisdictionPackage);
const baseInput = {
  jurisdictionId: "us-in",
  purposeId: "voting",
  possessedIdentityDocumentIds: [] as string[],
  possessedSupportingDocumentIds: [] as string[],
};

describe("Indiana review package", () => {
  it("stays unpublished and inactive", () => {
    expect(indianaJurisdictionPackage.jurisdiction).toMatchObject({
      slug: "us-in",
      coverageStatus: "review",
      isActive: false,
      isDemo: false,
    });
    expect(indianaJurisdictionPackage.purposeRules.every((rule) => !rule.isPublished && rule.verification?.reviewedBy == null)).toBe(true);
    expect(indianaJurisdictionPackage.officialSources.every((source) => !source.isPublished && source.verificationStatus === "needs_review")).toBe(true);
  });

  it("does not invent BMV supporting-document requirements", () => {
    expect(indianaJurisdictionPackage.requirementGroups).toEqual([]);
    expect(indianaJurisdictionPackage.documentRequirements).toEqual([]);
    expect(indianaJurisdictionPackage.supportingDocuments).toEqual([]);
  });

  it("remains unavailable in the public catalog until a rule is published", () => {
    const catalog = structuredClone(demoCatalog);
    catalog.jurisdictions.push({
      id: "us-in",
      parentId: "us",
      level: "state",
      code: "IN",
      name: "Indiana",
      coverageStatus: "review",
      isDemo: false,
    });
    expect(getRuleAvailability(catalog, "us-in", "voting")).toBe("unavailable");
  });
});

describe("Indiana unpublished draft engine", () => {
  it("matches a current passport against the SOS-listed documents without collecting supporting documents", () => {
    const input = { ...baseInput, possessedIdentityDocumentIds: ["passport"] };
    const result = evaluateIdPath(draftCatalog, input);
    expect(result.confidence).toBe("matches_answers");
    expect(result.matchedDocument?.id).toBe("passport");
    expect(result.recommendedDocument.id).toBe("us-in-photo-id");
    expect(result.source.id).toBe("us-in-sos-photo-id-law");
    expect(shouldCollectSupportingDocuments(draftCatalog, input)).toBe(false);
  });

  it("asks for official confirmation when an Indiana license is expired after the last general election date", () => {
    const result = evaluateIdPath(draftCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["us-in-driver-license"],
      identityDocumentStatuses: { "us-in-driver-license": "expired" },
    });
    expect(result.confidence).toBe("needs_confirmation");
    expect(result.alreadyQualified).toBe(false);
    expect(result.matchedDocument?.id).toBe("us-in-driver-license");
  });

  it("treats a military or tribal ID as a match even when marked expired because the SOS page says expiration may be omitted", () => {
    const result = evaluateIdPath(draftCatalog, {
      ...baseInput,
      possessedIdentityDocumentIds: ["us-in-military-id"],
      identityDocumentStatuses: { "us-in-military-id": "expired" },
    });
    expect(result.confidence).toBe("matches_answers");
  });

  it("recommends the free Indiana photo ID card when no accepted ID is selected, without inventing BMV paperwork", () => {
    const result = evaluateIdPath(draftCatalog, baseInput);
    expect(result.confidence).toBe("obtain_path");
    expect(result.matchedDocument).toBeNull();
    expect(result.recommendedDocument.id).toBe("us-in-photo-id");
    expect(result.estimatedCostCents).toBe(0);
    expect(result.missingRequirements).toEqual([]);
    expect(result.steps.at(-1)?.detail).toContain("Go to any Indiana BMV license branch");
    expect(shouldCollectSupportingDocuments(draftCatalog, baseInput)).toBe(false);
  });
});
