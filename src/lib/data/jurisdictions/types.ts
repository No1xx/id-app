import type { CoverageStatus, DocumentKind, ExpiredAcceptance, JurisdictionLevel, ReferenceDataState, RequirementOperator } from "@/lib/domain/types";
import type { JurisdictionScenarioFixture } from "@/lib/domain/scenarios/types";

export interface PackageJurisdiction {
  slug: string;
  parentSlug: string | null;
  level: JurisdictionLevel;
  code: string;
  name: string;
  coverageStatus: CoverageStatus;
  isDemo: boolean;
  isActive: boolean;
}

export interface PackageIssuingAgency {
  slug: string;
  jurisdictionSlug: string | null;
  name: string;
  shortName: string;
  websiteUrl: string;
  isActive: boolean;
}

export interface PackageIdentityDocument {
  slug: string;
  jurisdictionSlug: string | null;
  issuingAgencySlug: string | null;
  name: string;
  description: string;
  expirationRequired: boolean;
  isActive: boolean;
}

export interface PackageSupportingDocument {
  slug: string;
  name: string;
  description: string;
  estimatedFeeCents: number | null;
  isActive: boolean;
}

export interface PackageOfficialSource {
  slug: string;
  issuingAgencySlug: string | null;
  title: string;
  url: string;
  issuingAuthority: string;
  effectiveDate: string | null;
  lastVerifiedDate: string | null;
  reviewDueDate: string | null;
  verificationStatus: ReferenceDataState;
  isDemo: boolean;
  isPublished: boolean;
}

export interface PackageRuleVerification {
  status: Exclude<ReferenceDataState, "demo_unverified">;
  preparedAt: string;
  preparedBy: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  checklistPath: string;
}

export interface PackagePurposeRule {
  slug: string;
  jurisdictionSlug: string;
  purposeSlug: string;
  recommendedIdentityDocumentSlug: string;
  officialSourceSlug: string;
  priority: number;
  expiredAcceptance: ExpiredAcceptance;
  expiredAfterDate: string | null;
  obtainGuidance: string | null;
  isDemo: boolean;
  isPublished: boolean;
  verification: PackageRuleVerification | null;
}

export interface PackageAcceptedDocument {
  purposeRuleSlug: string;
  identityDocumentSlug: string;
}

export interface PackageRequirementGroup {
  slug: string;
  targetIdentityDocumentSlug: string;
  label: string;
  operator: RequirementOperator;
  minimumRequired: number;
  sortOrder: number;
  isActive: boolean;
}

export interface PackageDocumentRequirement {
  slug: string;
  requirementGroupSlug: string;
  documentKind: DocumentKind;
  documentSlug: string;
  label: string;
  optional: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface PackageDocumentDependency {
  slug: string;
  dependentKind: DocumentKind;
  dependentDocumentSlug: string;
  prerequisiteKind: DocumentKind;
  prerequisiteDocumentSlug: string;
  officialSourceSlug: string | null;
  isActive: boolean;
}

export interface PackageFee {
  slug: string;
  jurisdictionSlug: string | null;
  documentKind: DocumentKind;
  documentSlug: string;
  amountCents: number;
  currencyCode: string;
  description: string;
  effectiveDate: string | null;
  officialSourceSlug: string | null;
  isCurrent: boolean;
}

export interface PackageVerificationMetadata {
  coverageStatus: CoverageStatus;
  preparedAt: string;
  preparedBy: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  checklistPath: string;
  notes: string;
}

export interface JurisdictionDataPackage {
  schemaVersion: 1;
  jurisdiction: PackageJurisdiction;
  issuingAgencies: PackageIssuingAgency[];
  identityDocuments: PackageIdentityDocument[];
  supportingDocuments: PackageSupportingDocument[];
  officialSources: PackageOfficialSource[];
  purposeRules: PackagePurposeRule[];
  acceptedDocuments: PackageAcceptedDocument[];
  requirementGroups: PackageRequirementGroup[];
  documentRequirements: PackageDocumentRequirement[];
  documentDependencies: PackageDocumentDependency[];
  fees: PackageFee[];
  verification: PackageVerificationMetadata;
  scenarios: JurisdictionScenarioFixture[];
}

export interface JurisdictionPackageValidationContext {
  jurisdictionParents: Record<string, string | null>;
  purposeSlugs: string[];
  issuingAgencySlugs: string[];
  identityDocumentJurisdictions: Record<string, string | null>;
  supportingDocumentSlugs: string[];
}
