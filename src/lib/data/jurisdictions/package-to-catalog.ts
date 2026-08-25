import type { Catalog, DocumentKind, IdentityDocument, Jurisdiction } from "../../domain/types";
import type { JurisdictionDataPackage } from "./types";

const nationalPassport: IdentityDocument = {
  id: "passport",
  name: "U.S. passport",
  description: "A current passport book or card.",
  agencyId: null,
  jurisdictionId: "us",
  expirationRequired: true,
};

const unitedStates: Jurisdiction = {
  id: "us",
  parentId: null,
  level: "country",
  code: "US",
  name: "United States",
  coverageStatus: "published",
  isDemo: false,
};

export function unpublishedPackageToCatalog(dataPackage: JurisdictionDataPackage): Catalog {
  const jurisdiction = dataPackage.jurisdiction;
  return {
    jurisdictions: [
      unitedStates,
      {
        id: jurisdiction.slug,
        parentId: jurisdiction.parentSlug,
        level: jurisdiction.level,
        code: jurisdiction.code,
        name: jurisdiction.name,
        coverageStatus: jurisdiction.coverageStatus,
        isDemo: jurisdiction.isDemo,
      },
    ],
    purposes: [{ id: "voting", name: "Voting", description: "Identification guidance for voting-related requirements." }],
    agencies: dataPackage.issuingAgencies.map((agency) => ({
      id: agency.slug,
      name: agency.name,
      shortName: agency.shortName,
      websiteUrl: agency.websiteUrl,
    })),
    identityDocuments: [
      nationalPassport,
      ...dataPackage.identityDocuments.map((document) => ({
        id: document.slug,
        name: document.name,
        description: document.description,
        agencyId: document.issuingAgencySlug,
        jurisdictionId: document.jurisdictionSlug,
        expirationRequired: document.expirationRequired,
      })),
    ],
    supportingDocuments: dataPackage.supportingDocuments.map((document) => ({
      id: document.slug,
      name: document.name,
      description: document.description,
      estimatedFeeCents: document.estimatedFeeCents,
    })),
    sources: dataPackage.officialSources.map((source) => ({
      id: source.slug,
      title: source.title,
      url: source.url,
      issuingAuthority: source.issuingAuthority,
      effectiveDate: source.effectiveDate,
      lastVerifiedDate: source.lastVerifiedDate,
      reviewDueDate: source.reviewDueDate,
      verificationStatus: source.verificationStatus,
      isDemo: source.isDemo,
      isPublished: source.isPublished,
    })),
    requirementGroups: dataPackage.requirementGroups.map((group) => ({
      id: group.slug,
      targetDocumentId: group.targetIdentityDocumentSlug,
      label: group.label,
      operator: group.operator,
      minimumRequired: group.minimumRequired,
      sortOrder: group.sortOrder,
      requirements: dataPackage.documentRequirements
        .filter((item) => item.requirementGroupSlug === group.slug)
        .map((item) => ({
          id: item.slug,
          kind: item.documentKind,
          documentId: item.documentSlug,
          label: item.label,
          optional: item.optional,
          sortOrder: item.sortOrder,
        })),
    })),
    purposeRules: dataPackage.purposeRules.map((rule) => ({
      id: rule.slug,
      jurisdictionId: rule.jurisdictionSlug,
      purposeId: rule.purposeSlug,
      acceptedDocumentIds: dataPackage.acceptedDocuments.filter((item) => item.purposeRuleSlug === rule.slug).map((item) => item.identityDocumentSlug),
      recommendedDocumentId: rule.recommendedIdentityDocumentSlug,
      sourceId: rule.officialSourceSlug,
      priority: rule.priority,
      expiredAcceptance: rule.expiredAcceptance,
      expiredAfterDate: rule.expiredAfterDate,
      obtainGuidance: rule.obtainGuidance,
      isDemo: rule.isDemo,
      isPublished: rule.isPublished,
    })),
    fees: dataPackage.fees.map((fee) => ({
      documentKind: fee.documentKind as DocumentKind,
      documentId: fee.documentSlug,
      amountCents: fee.amountCents,
      description: fee.description,
    })),
    dependencies: dataPackage.documentDependencies.map((dependency) => ({
      id: dependency.slug,
      dependentKind: dependency.dependentKind,
      dependentDocumentId: dependency.dependentDocumentSlug,
      prerequisiteKind: dependency.prerequisiteKind,
      prerequisiteDocumentId: dependency.prerequisiteDocumentSlug,
    })),
  };
}
