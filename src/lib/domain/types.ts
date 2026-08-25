export type JurisdictionLevel = "country" | "state" | "county" | "city";
export type CoverageStatus = "unsupported" | "research" | "review" | "published" | "stale";
export type RequirementOperator = "and" | "or" | "one_of_n";
export type DocumentKind = "identity" | "supporting";
export type ReferenceDataState = "draft" | "needs_review" | "verified" | "stale" | "demo_unverified";
export type IdentityDocumentStatus = "current" | "expired" | "unsure";
export type ExpiredAcceptance = "none" | "after_stated_date";
export type RouteConfidence = "matches_answers" | "needs_confirmation" | "obtain_path";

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
export interface IdentityDocument {
  id: string;
  name: string;
  description: string;
  agencyId: string | null;
  jurisdictionId: string | null;
  expirationRequired: boolean;
}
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

export interface DocumentDependency {
  id: string;
  dependentKind: DocumentKind;
  dependentDocumentId: string;
  prerequisiteKind: DocumentKind;
  prerequisiteDocumentId: string;
}

export interface PurposeRule {
  id: string;
  jurisdictionId: string;
  purposeId: string;
  acceptedDocumentIds: string[];
  recommendedDocumentId: string;
  sourceId: string;
  priority: number;
  expiredAcceptance: ExpiredAcceptance;
  expiredAfterDate: string | null;
  obtainGuidance: string | null;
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
  dependencies: DocumentDependency[];
}

export interface RuleInput {
  jurisdictionId: string;
  purposeId: string;
  possessedIdentityDocumentIds: string[];
  identityDocumentStatuses?: Partial<Record<string, IdentityDocumentStatus>>;
  possessedSupportingDocumentIds: string[];
}

export interface EvaluatedRequirement extends Requirement { possessed: boolean; }
export interface PathStep { id: string; label: string; detail: string; status: "complete" | "missing" | "next" | "ready"; }

export interface CandidateRoute {
  ruleId: string;
  confidence: RouteConfidence;
  alreadyQualified: boolean;
  matchedDocument: IdentityDocument | null;
  recommendedDocument: IdentityDocument;
  possessedRequirements: EvaluatedRequirement[];
  missingRequirements: EvaluatedRequirement[];
  steps: PathStep[];
  estimatedCostCents: number | null;
  source: OfficialSource;
  issuingAgency: IssuingAgency | null;
  applicableJurisdiction: Jurisdiction;
  rankReasons: string[];
}

export interface RuleResult extends CandidateRoute {
  routes: CandidateRoute[];
}
