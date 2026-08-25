import type { JurisdictionDataPackage, JurisdictionPackageValidationContext } from "./types";

export type JurisdictionPackageValidationCode =
  | "missing_source_reference"
  | "duplicate_slug"
  | "invalid_jurisdiction_reference"
  | "production_rule_demo_source"
  | "rule_missing_verification_metadata"
  | "incomplete_requirement_group"
  | "invalid_accepted_document_relationship"
  | "missing_expected_scenario_result"
  | "invalid_purpose_reference"
  | "invalid_document_reference"
  | "invalid_rule_reference"
  | "published_rule_ineligible_source"
  | "verification_status_mismatch";

export interface JurisdictionPackageValidationIssue {
  code: JurisdictionPackageValidationCode;
  path: string;
  message: string;
}

const defaultContext: JurisdictionPackageValidationContext = {
  jurisdictionParents: { us: null },
  purposeSlugs: ["voting"],
  issuingAgencySlugs: [],
  identityDocumentJurisdictions: {},
  supportingDocumentSlugs: [],
};

function duplicateValues(values: string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(values.filter((value) => seen.has(value) || !seen.add(value)))];
}

function jurisdictionChainContains(
  documentJurisdiction: string | null,
  ruleJurisdiction: string,
  parents: Map<string, string | null>,
): boolean {
  if (documentJurisdiction === null) return true;
  let current: string | null | undefined = ruleJurisdiction;
  while (current) {
    if (current === documentJurisdiction) return true;
    current = parents.get(current);
  }
  return false;
}

export function validateJurisdictionPackage(
  dataPackage: JurisdictionDataPackage,
  context: JurisdictionPackageValidationContext = defaultContext,
): JurisdictionPackageValidationIssue[] {
  const issues: JurisdictionPackageValidationIssue[] = [];
  const add = (code: JurisdictionPackageValidationCode, path: string, message: string) => issues.push({ code, path, message });

  const slugCollections: Array<[string, string[]]> = [
    ["issuingAgencies", dataPackage.issuingAgencies.map((item) => item.slug)],
    ["identityDocuments", dataPackage.identityDocuments.map((item) => item.slug)],
    ["supportingDocuments", dataPackage.supportingDocuments.map((item) => item.slug)],
    ["officialSources", dataPackage.officialSources.map((item) => item.slug)],
    ["purposeRules", dataPackage.purposeRules.map((item) => item.slug)],
    ["requirementGroups", dataPackage.requirementGroups.map((item) => item.slug)],
    ["documentRequirements", dataPackage.documentRequirements.map((item) => item.slug)],
    ["documentDependencies", dataPackage.documentDependencies.map((item) => item.slug)],
    ["fees", dataPackage.fees.map((item) => item.slug)],
    ["scenarios", dataPackage.scenarios.map((item) => item.id)],
  ];
  for (const [path, values] of slugCollections) {
    for (const slug of duplicateValues(values)) add("duplicate_slug", path, `Duplicate slug or identifier: ${slug}`);
  }

  const parents = new Map(Object.entries(context.jurisdictionParents));
  parents.set(dataPackage.jurisdiction.slug, dataPackage.jurisdiction.parentSlug);
  if (dataPackage.jurisdiction.parentSlug && !parents.has(dataPackage.jurisdiction.parentSlug)) {
    add("invalid_jurisdiction_reference", "jurisdiction.parentSlug", `Unknown parent jurisdiction: ${dataPackage.jurisdiction.parentSlug}`);
  }
  if (dataPackage.verification.coverageStatus !== dataPackage.jurisdiction.coverageStatus) {
    add("verification_status_mismatch", "verification.coverageStatus", "Package verification and jurisdiction coverage statuses must match.");
  }
  if (["unsupported", "research", "review"].includes(dataPackage.jurisdiction.coverageStatus) && dataPackage.jurisdiction.isActive) {
    add("verification_status_mismatch", "jurisdiction.isActive", "Unsupported, research, and review jurisdictions must remain inactive.");
  }

  const agencies = new Set([...context.issuingAgencySlugs, ...dataPackage.issuingAgencies.map((item) => item.slug)]);
  const identityJurisdictions = new Map(Object.entries(context.identityDocumentJurisdictions));
  for (const document of dataPackage.identityDocuments) identityJurisdictions.set(document.slug, document.jurisdictionSlug);
  const supportingDocuments = new Set([...context.supportingDocumentSlugs, ...dataPackage.supportingDocuments.map((item) => item.slug)]);
  const sources = new Map(dataPackage.officialSources.map((item) => [item.slug, item]));
  const rules = new Map(dataPackage.purposeRules.map((item) => [item.slug, item]));
  const groups = new Map(dataPackage.requirementGroups.map((item) => [item.slug, item]));

  for (const [index, agency] of dataPackage.issuingAgencies.entries()) {
    if (agency.jurisdictionSlug && !parents.has(agency.jurisdictionSlug)) add("invalid_jurisdiction_reference", `issuingAgencies.${index}.jurisdictionSlug`, `Unknown jurisdiction: ${agency.jurisdictionSlug}`);
  }
  for (const [index, document] of dataPackage.identityDocuments.entries()) {
    if (document.jurisdictionSlug && !parents.has(document.jurisdictionSlug)) add("invalid_jurisdiction_reference", `identityDocuments.${index}.jurisdictionSlug`, `Unknown jurisdiction: ${document.jurisdictionSlug}`);
    if (document.issuingAgencySlug && !agencies.has(document.issuingAgencySlug)) add("invalid_document_reference", `identityDocuments.${index}.issuingAgencySlug`, `Unknown issuing agency: ${document.issuingAgencySlug}`);
  }
  for (const [index, source] of dataPackage.officialSources.entries()) {
    if (source.issuingAgencySlug && !agencies.has(source.issuingAgencySlug)) add("missing_source_reference", `officialSources.${index}.issuingAgencySlug`, `Unknown issuing agency: ${source.issuingAgencySlug}`);
  }

  for (const [index, rule] of dataPackage.purposeRules.entries()) {
    const path = `purposeRules.${index}`;
    const source = sources.get(rule.officialSourceSlug);
    if (!parents.has(rule.jurisdictionSlug)) add("invalid_jurisdiction_reference", `${path}.jurisdictionSlug`, `Unknown jurisdiction: ${rule.jurisdictionSlug}`);
    if (!context.purposeSlugs.includes(rule.purposeSlug)) add("invalid_purpose_reference", `${path}.purposeSlug`, `Unknown purpose: ${rule.purposeSlug}`);
    if (!identityJurisdictions.has(rule.recommendedIdentityDocumentSlug)) add("invalid_document_reference", `${path}.recommendedIdentityDocumentSlug`, `Unknown identity document: ${rule.recommendedIdentityDocumentSlug}`);
    if (!source) add("missing_source_reference", `${path}.officialSourceSlug`, `Unknown official source: ${rule.officialSourceSlug}`);
    if (!rule.verification) add("rule_missing_verification_metadata", `${path}.verification`, "Every rule requires explicit verification metadata, including drafts.");
    if ((!dataPackage.jurisdiction.isDemo && rule.isDemo) || (!rule.isDemo && source?.isDemo)) add("production_rule_demo_source", `${path}.officialSourceSlug`, "A production package cannot publish or reference demo rule data.");
    if (rule.isPublished && source && (!source.isPublished || source.verificationStatus !== "verified" || !source.lastVerifiedDate || !source.reviewDueDate)) {
      add("published_rule_ineligible_source", `${path}.officialSourceSlug`, "A published rule requires a published, verified source with current review metadata.");
    }
    if (rule.isPublished && (!rule.verification || rule.verification.status !== "verified" || !rule.verification.reviewedAt || !rule.verification.reviewedBy)) {
      add("rule_missing_verification_metadata", `${path}.verification`, "A published rule requires completed independent verification metadata.");
    }
  }

  for (const [index, accepted] of dataPackage.acceptedDocuments.entries()) {
    const path = `acceptedDocuments.${index}`;
    const rule = rules.get(accepted.purposeRuleSlug);
    const documentJurisdiction = identityJurisdictions.get(accepted.identityDocumentSlug);
    if (!rule) add("invalid_rule_reference", `${path}.purposeRuleSlug`, `Unknown purpose rule: ${accepted.purposeRuleSlug}`);
    if (!identityJurisdictions.has(accepted.identityDocumentSlug)) {
      add("invalid_accepted_document_relationship", `${path}.identityDocumentSlug`, `Unknown identity document: ${accepted.identityDocumentSlug}`);
    } else if (rule && !jurisdictionChainContains(documentJurisdiction ?? null, rule.jurisdictionSlug, parents)) {
      add("invalid_accepted_document_relationship", `${path}.identityDocumentSlug`, "The accepted document belongs to an unrelated jurisdiction.");
    }
  }
  for (const duplicate of duplicateValues(dataPackage.acceptedDocuments.map((item) => `${item.purposeRuleSlug}:${item.identityDocumentSlug}`))) {
    add("invalid_accepted_document_relationship", "acceptedDocuments", `Duplicate accepted-document relationship: ${duplicate}`);
  }

  for (const [index, group] of dataPackage.requirementGroups.entries()) {
    const requirements = dataPackage.documentRequirements.filter((item) => item.requirementGroupSlug === group.slug && !item.optional);
    if (!identityJurisdictions.has(group.targetIdentityDocumentSlug)) add("invalid_document_reference", `requirementGroups.${index}.targetIdentityDocumentSlug`, `Unknown identity document: ${group.targetIdentityDocumentSlug}`);
    if (!requirements.length || group.minimumRequired < 1 || group.minimumRequired > requirements.length || (group.operator === "and" && group.minimumRequired !== requirements.length)) {
      add("incomplete_requirement_group", `requirementGroups.${index}`, "Requirement group minimum/operator does not match its non-optional requirements.");
    }
  }
  for (const [index, requirement] of dataPackage.documentRequirements.entries()) {
    if (!groups.has(requirement.requirementGroupSlug)) add("incomplete_requirement_group", `documentRequirements.${index}.requirementGroupSlug`, `Unknown requirement group: ${requirement.requirementGroupSlug}`);
    const documentExists = requirement.documentKind === "identity" ? identityJurisdictions.has(requirement.documentSlug) : supportingDocuments.has(requirement.documentSlug);
    if (!documentExists) add("invalid_document_reference", `documentRequirements.${index}.documentSlug`, `Unknown ${requirement.documentKind} document: ${requirement.documentSlug}`);
  }
  for (const [index, dependency] of dataPackage.documentDependencies.entries()) {
    const dependentExists = dependency.dependentKind === "identity" ? identityJurisdictions.has(dependency.dependentDocumentSlug) : supportingDocuments.has(dependency.dependentDocumentSlug);
    const prerequisiteExists = dependency.prerequisiteKind === "identity" ? identityJurisdictions.has(dependency.prerequisiteDocumentSlug) : supportingDocuments.has(dependency.prerequisiteDocumentSlug);
    if (!dependentExists) add("invalid_document_reference", `documentDependencies.${index}.dependentDocumentSlug`, `Unknown ${dependency.dependentKind} document: ${dependency.dependentDocumentSlug}`);
    if (!prerequisiteExists) add("invalid_document_reference", `documentDependencies.${index}.prerequisiteDocumentSlug`, `Unknown ${dependency.prerequisiteKind} document: ${dependency.prerequisiteDocumentSlug}`);
    if (dependency.officialSourceSlug && !sources.has(dependency.officialSourceSlug)) add("missing_source_reference", `documentDependencies.${index}.officialSourceSlug`, `Unknown official source: ${dependency.officialSourceSlug}`);
  }

  for (const [index, fee] of dataPackage.fees.entries()) {
    if (fee.jurisdictionSlug && !parents.has(fee.jurisdictionSlug)) add("invalid_jurisdiction_reference", `fees.${index}.jurisdictionSlug`, `Unknown jurisdiction: ${fee.jurisdictionSlug}`);
    if (fee.officialSourceSlug && !sources.has(fee.officialSourceSlug)) add("missing_source_reference", `fees.${index}.officialSourceSlug`, `Unknown official source: ${fee.officialSourceSlug}`);
    const documentExists = fee.documentKind === "identity" ? identityJurisdictions.has(fee.documentSlug) : supportingDocuments.has(fee.documentSlug);
    if (!documentExists) add("invalid_document_reference", `fees.${index}.documentSlug`, `Unknown ${fee.documentKind} document: ${fee.documentSlug}`);
  }

  if (!dataPackage.scenarios.length) add("missing_expected_scenario_result", "scenarios", "Every jurisdiction package requires at least one documented scenario.");
  for (const [index, scenario] of dataPackage.scenarios.entries()) {
    if (!scenario.expected || !scenario.expected.outcome) add("missing_expected_scenario_result", `scenarios.${index}.expected`, "Scenario expected result is required.");
    if (scenario.input.jurisdictionId !== dataPackage.jurisdiction.slug) add("invalid_jurisdiction_reference", `scenarios.${index}.input.jurisdictionId`, "Scenario must target its package jurisdiction.");
  }

  return issues;
}
