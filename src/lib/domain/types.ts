export type JurisdictionLevel = "country" | "state" | "county" | "city";
export type CoverageStatus = "unsupported" | "research" | "review" | "published" | "stale";
export type RequirementOperator = "and" | "or" | "one_of_n";
export type DocumentKind = "identity" | "supporting";
export type ReferenceDataState = "draft" | "needs_review" | "verified" | "stale" | "demo_unverified";

export interface Jurisdiction {
  id: string;
  parentId: string | null;
  level: JurisdictionLevel;
  code: string;
  name: string;
  coverageStatus: CoverageStatus;
  isDemo: boolean;
}

export interface Purpose { id: string; name: string; description: string; }
export interface IssuingAgency { id: string; name: string; shortName: string; websiteUrl: string; }
export interface IdentityDocument { id: string; name: string; description: string; agencyId: string | null; jurisdictionId: string | null; }
export interface SupportingDocument { id: string; name: string; description: string; estimatedFeeCents: number | null; }

export interface OfficialSource {
  id: string;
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

export interface Requirement {
  id: string;
  kind: DocumentKind;
  documentId: string;
  label: string;
  optional: boolean;
  sortOrder: number;
}

export interface RequirementGroup {
  id: string;
  targetDocumentId: string;
  label: string;
  operator: RequirementOperator;
  minimumRequired: number;
  sortOrder: number;
  requirements: Requirement[];
}

export interface PurposeRule {
  id: string;
  jurisdictionId: string;
  purposeId: string;
  acceptedDocumentIds: string[];
  recommendedDocumentId: string;
  sourceId: string;
  priority: number;
  isDemo: boolean;
  isPublished: boolean;
}

export interface Fee { documentKind: DocumentKind; documentId: string; amountCents: number; description: string; }

export interface Catalog {
  jurisdictions: Jurisdiction[];
  purposes: Purpose[];
  agencies: IssuingAgency[];
  identityDocuments: IdentityDocument[];
  supportingDocuments: SupportingDocument[];
  sources: OfficialSource[];
  requirementGroups: RequirementGroup[];
  purposeRules: PurposeRule[];
  fees: Fee[];
}

export interface RuleInput {
  jurisdictionId: string;
  purposeId: string;
  possessedIdentityDocumentIds: string[];
  possessedSupportingDocumentIds: string[];
}

export interface EvaluatedRequirement extends Requirement { possessed: boolean; }
export interface PathStep { id: string; label: string; detail: string; status: "complete" | "missing" | "next" | "ready"; }

export interface RuleResult {
  alreadyQualified: boolean;
  recommendedDocument: IdentityDocument;
  possessedRequirements: EvaluatedRequirement[];
  missingRequirements: EvaluatedRequirement[];
  steps: PathStep[];
  estimatedCostCents: number | null;
  source: OfficialSource;
  issuingAgency: IssuingAgency | null;
  applicableJurisdiction: Jurisdiction;
}
