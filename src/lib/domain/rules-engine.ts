import type {
  CandidateRoute,
  Catalog,
  DocumentDependency,
  EvaluatedRequirement,
  IdentityDocument,
  IdentityDocumentStatus,
  Jurisdiction,
  PathStep,
  PurposeRule,
  Requirement,
  RequirementGroup,
  RouteConfidence,
  RuleInput,
  RuleResult,
  SupportingDocument,
} from "./types";

function getJurisdictionChain(catalog: Catalog, jurisdictionId: string): Jurisdiction[] {
  const byId = new Map(catalog.jurisdictions.map((item) => [item.id, item]));
  const chain: Jurisdiction[] = [];
  let current = byId.get(jurisdictionId);
  while (current) {
    chain.push(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return chain;
}

function isPossessed(requirement: Requirement, input: RuleInput): boolean {
  return requirement.kind === "identity"
    ? input.possessedIdentityDocumentIds.includes(requirement.documentId)
    : input.possessedSupportingDocumentIds.includes(requirement.documentId);
}

function compareRequirements(a: Requirement, b: Requirement): number {
  return a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
}

function evaluateGroup(group: RequirementGroup, input: RuleInput): EvaluatedRequirement[] {
  return [...group.requirements].sort(compareRequirements).map((requirement) => ({ ...requirement, possessed: isPossessed(requirement, input) }));
}

function requiredMissing(group: RequirementGroup, evaluated: EvaluatedRequirement[]): EvaluatedRequirement[] {
  const required = evaluated.filter((item) => !item.optional);
  const possessedCount = required.filter((item) => item.possessed).length;
  if (group.operator === "and") return required.filter((item) => !item.possessed);
  const needed = Math.max(0, group.minimumRequired - possessedCount);
  return required.filter((item) => !item.possessed).slice(0, needed);
}

function getRankedApplicableRules(catalog: Catalog, jurisdictionId: string, purposeId: string): PurposeRule[] {
  const jurisdictionChain = getJurisdictionChain(catalog, jurisdictionId);
  const jurisdictionRank = new Map(jurisdictionChain.map((item, index) => [item.id, index]));
  return catalog.purposeRules
    .filter((rule) => rule.purposeId === purposeId && jurisdictionRank.has(rule.jurisdictionId))
    .sort((a, b) => {
      const locationDifference = (jurisdictionRank.get(a.jurisdictionId) ?? Number.MAX_SAFE_INTEGER) - (jurisdictionRank.get(b.jurisdictionId) ?? Number.MAX_SAFE_INTEGER);
      return locationDifference || a.priority - b.priority || a.id.localeCompare(b.id);
    });
}

function getEffectivePurposeRule(catalog: Catalog, jurisdictionId: string, purposeId: string): PurposeRule | undefined {
  return getRankedApplicableRules(catalog, jurisdictionId, purposeId)[0];
}

export function getRuleAvailability(catalog: Catalog, jurisdictionId: string, purposeId: string): "available" | "unavailable" {
  return getEffectivePurposeRule(catalog, jurisdictionId, purposeId) ? "available" : "unavailable";
}

function isDocumentInJurisdiction(document: IdentityDocument, jurisdictionIds: Set<string>): boolean {
  return document.jurisdictionId === null || jurisdictionIds.has(document.jurisdictionId);
}

function identityStatus(input: RuleInput, documentId: string): IdentityDocumentStatus {
  return input.identityDocumentStatuses?.[documentId] ?? "current";
}

function acceptedDocumentMatch(catalog: Catalog, rule: PurposeRule, input: RuleInput): { confidence: Exclude<RouteConfidence, "obtain_path">; documentId: string } | null {
  let confirmationId: string | null = null;
  for (const documentId of rule.acceptedDocumentIds) {
    if (!input.possessedIdentityDocumentIds.includes(documentId)) continue;
    const document = catalog.identityDocuments.find((item) => item.id === documentId);
    const status = identityStatus(input, documentId);
    if (status === "current") return { confidence: "matches_answers", documentId };
    if (status === "expired" && document && !document.expirationRequired) return { confidence: "matches_answers", documentId };
    if (status === "unsure" || (status === "expired" && rule.expiredAcceptance === "after_stated_date")) {
      confirmationId ??= documentId;
    }
  }
  return confirmationId ? { confidence: "needs_confirmation", documentId: confirmationId } : null;
}

function dependencyLabel(catalog: Catalog, kind: Requirement["kind"], documentId: string): string {
  if (kind === "identity") return catalog.identityDocuments.find((item) => item.id === documentId)?.name ?? documentId;
  return catalog.supportingDocuments.find((item) => item.id === documentId)?.name ?? documentId;
}

function requirementsFromDependencies(catalog: Catalog, targetDocumentId: string, input: RuleInput): EvaluatedRequirement[] {
  return (catalog.dependencies ?? [])
    .filter((dependency) => dependency.dependentKind === "identity" && dependency.dependentDocumentId === targetDocumentId)
    .map((dependency, index) => {
      const requirement: Requirement = {
        id: `dep-${dependency.id}`,
        kind: dependency.prerequisiteKind,
        documentId: dependency.prerequisiteDocumentId,
        label: dependencyLabel(catalog, dependency.prerequisiteKind, dependency.prerequisiteDocumentId),
        optional: false,
        sortOrder: 1000 + index,
      };
      return { ...requirement, possessed: isPossessed(requirement, input) };
    });
}

function mergeMissingRequirements(primary: EvaluatedRequirement[], extra: EvaluatedRequirement[]): EvaluatedRequirement[] {
  const seen = new Set(primary.map((item) => `${item.kind}:${item.documentId}`));
  const merged = [...primary];
  for (const item of extra) {
    const key = `${item.kind}:${item.documentId}`;
    if (seen.has(key) || item.possessed) continue;
    seen.add(key);
    merged.push(item);
  }
  return merged;
}

function orderByDependencies(missing: EvaluatedRequirement[], dependencies: DocumentDependency[], targetDocumentId: string): EvaluatedRequirement[] {
  if (!missing.length || !dependencies.length) return missing;
  const missingKeys = new Set(missing.map((item) => `${item.kind}:${item.documentId}`));
  const predecessors = new Map(missing.map((item) => [`${item.kind}:${item.documentId}`, new Set<string>()]));
  for (const dependency of dependencies) {
    const dependentKey = `${dependency.dependentKind}:${dependency.dependentDocumentId}`;
    const prerequisiteKey = `${dependency.prerequisiteKind}:${dependency.prerequisiteDocumentId}`;
    if (dependentKey === `identity:${targetDocumentId}` && missingKeys.has(prerequisiteKey)) continue;
    if (!missingKeys.has(dependentKey) || !missingKeys.has(prerequisiteKey)) continue;
    predecessors.get(dependentKey)?.add(prerequisiteKey);
  }

  const remaining = new Set(missingKeys);
  const ordered: EvaluatedRequirement[] = [];
  while (remaining.size) {
    const ready = missing.filter((item) => {
      const key = `${item.kind}:${item.documentId}`;
      if (!remaining.has(key)) return false;
      return [...(predecessors.get(key) ?? [])].every((predecessor) => !remaining.has(predecessor));
    });
    const next = (ready.length ? ready : missing.filter((item) => remaining.has(`${item.kind}:${item.documentId}`)))
      .sort(compareRequirements)[0];
    if (!next) break;
    ordered.push(next);
    remaining.delete(`${next.kind}:${next.documentId}`);
  }
  return ordered;
}

function buildSteps(confidence: RouteConfidence, recommendedDocument: IdentityDocument, issuingAgency: CandidateRoute["issuingAgency"], missingRequirements: EvaluatedRequirement[], obtainGuidance: string | null): PathStep[] {
  if (confidence === "matches_answers") {
    return [
      { id: "matched", label: "Your answers match a document listed by this source", detail: "This is not a determination that the document will be accepted. Confirm photo, name, and expiration details with the official source.", status: "complete" },
      { id: "confirm-source", label: "Confirm this with the official source", detail: "Review the linked authority before you rely on this for a government transaction.", status: "ready" },
    ];
  }
  if (confidence === "needs_confirmation") {
    return [
      { id: "needs-confirmation", label: "Your answers may match a listed document", detail: "Something about this document — often expiration or whether it is current — still needs to be checked against the official source.", status: "next" },
      { id: "confirm-source", label: "Check the official source before you act", detail: "Do not treat this screen as confirmation. Use the linked authority for the current rule.", status: "ready" },
    ];
  }
  const agencyLine = issuingAgency ? `Follow the application instructions from ${issuingAgency.shortName}.` : "Follow the issuing authority’s application instructions.";
  const applyStep: PathStep = {
    id: `apply-${recommendedDocument.id}`,
    label: `Apply for ${recommendedDocument.name}`,
    detail: `${obtainGuidance?.trim() || agencyLine} Confirm every step on the official source.`,
    status: missingRequirements.length === 0 ? "ready" : "next",
  };
  return [
    ...missingRequirements.map((requirement) => ({
      id: `missing-${requirement.id}`,
      label: `Get ${requirement.label}`,
      detail: "This prerequisite is missing based on your answers. Confirm acceptable substitutes with the official source.",
      status: "missing" as const,
    })),
    applyStep,
  ];
}

function evaluateRule(catalog: Catalog, rule: PurposeRule, input: RuleInput): CandidateRoute | null {
  const recommendedDocument = catalog.identityDocuments.find((document) => document.id === rule.recommendedDocumentId);
  const source = catalog.sources.find((item) => item.id === rule.sourceId);
  const applicableJurisdiction = catalog.jurisdictions.find((item) => item.id === rule.jurisdictionId);
  if (!recommendedDocument || !source || !applicableJurisdiction) return null;

  const acceptedMatch = acceptedDocumentMatch(catalog, rule, input);
  const confidence: RouteConfidence = acceptedMatch?.confidence ?? "obtain_path";
  const matchedDocument = acceptedMatch ? catalog.identityDocuments.find((document) => document.id === acceptedMatch.documentId) ?? null : null;
  const groups = catalog.requirementGroups.filter((group) => group.targetDocumentId === recommendedDocument.id).sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const evaluatedGroups = groups.map((group) => ({ group, requirements: evaluateGroup(group, input) }));
  const evaluatedRequirements = evaluatedGroups.flatMap((item) => item.requirements);
  const groupMissing = acceptedMatch ? [] : evaluatedGroups.flatMap(({ group, requirements }) => requiredMissing(group, requirements));
  const dependencyMissing = acceptedMatch || groups.length ? [] : requirementsFromDependencies(catalog, recommendedDocument.id, input);
  const missingRequirements = orderByDependencies(
    mergeMissingRequirements(groupMissing, dependencyMissing),
    catalog.dependencies ?? [],
    recommendedDocument.id,
  );
  const possessedRequirements = evaluatedRequirements.filter((item) => item.possessed);
  const issuingAgency = recommendedDocument.agencyId ? catalog.agencies.find((agency) => agency.id === recommendedDocument.agencyId) ?? null : null;
  const baseFee = catalog.fees.find((fee) => fee.documentKind === "identity" && fee.documentId === recommendedDocument.id);
  const missingFeeTotal = missingRequirements.reduce((total, requirement) => {
    if (requirement.kind !== "supporting") return total;
    const supportingDocument = catalog.supportingDocuments.find((document) => document.id === requirement.documentId);
    return total + (supportingDocument?.estimatedFeeCents ?? 0);
  }, 0);
  const estimatedCostCents = confidence === "obtain_path"
    ? baseFee ? baseFee.amountCents + missingFeeTotal : missingFeeTotal > 0 ? missingFeeTotal : null
    : 0;
  const rankReasons = [
    confidence === "matches_answers" ? "Matches a listed document from your answers" : confidence === "needs_confirmation" ? "Needs confirmation against the official source" : "Obtain path for a listed document",
    missingRequirements.length ? `${missingRequirements.length} missing prerequisite${missingRequirements.length === 1 ? "" : "s"}` : "No encoded missing prerequisites",
    estimatedCostCents === null ? "Fee not encoded" : estimatedCostCents === 0 ? "No encoded government fee" : "Includes encoded fees",
  ];

  return {
    ruleId: rule.id,
    confidence,
    alreadyQualified: confidence === "matches_answers",
    matchedDocument,
    recommendedDocument,
    possessedRequirements,
    missingRequirements,
    steps: buildSteps(confidence, recommendedDocument, issuingAgency, missingRequirements, rule.obtainGuidance),
    estimatedCostCents,
    source,
    issuingAgency,
    applicableJurisdiction,
    rankReasons,
  };
}

function confidenceRank(confidence: RouteConfidence): number {
  if (confidence === "matches_answers") return 0;
  if (confidence === "needs_confirmation") return 1;
  return 2;
}

function compareRoutes(a: CandidateRoute, b: CandidateRoute, rules: Map<string, PurposeRule>): number {
  return confidenceRank(a.confidence) - confidenceRank(b.confidence)
    || a.missingRequirements.length - b.missingRequirements.length
    || (a.estimatedCostCents ?? Number.MAX_SAFE_INTEGER) - (b.estimatedCostCents ?? Number.MAX_SAFE_INTEGER)
    || (rules.get(a.ruleId)?.priority ?? 100) - (rules.get(b.ruleId)?.priority ?? 100)
    || a.ruleId.localeCompare(b.ruleId);
}

export function evaluateRankedRoutes(catalog: Catalog, input: RuleInput): CandidateRoute[] {
  const rules = getRankedApplicableRules(catalog, input.jurisdictionId, input.purposeId);
  const byId = new Map(rules.map((rule) => [rule.id, rule]));
  return rules
    .map((rule) => evaluateRule(catalog, rule, input))
    .filter((route): route is CandidateRoute => route !== null)
    .sort((a, b) => compareRoutes(a, b, byId));
}

export function evaluateIdPath(catalog: Catalog, input: RuleInput): RuleResult {
  const rules = getRankedApplicableRules(catalog, input.jurisdictionId, input.purposeId);
  if (!rules.length) throw new Error("No published rule is available for this location and purpose.");
  const routes = evaluateRankedRoutes(catalog, input);
  const primary = routes[0];
  if (!primary) throw new Error("The rule catalog is incomplete.");
  return { ...primary, routes };
}

export function getAvailableIdentityDocuments(catalog: Catalog, jurisdictionId: string, purposeId: string): IdentityDocument[] {
  const rules = getRankedApplicableRules(catalog, jurisdictionId, purposeId);
  if (!rules.length) return [];

  const relevantIds = new Set(rules.flatMap((rule) => [...rule.acceptedDocumentIds, rule.recommendedDocumentId]));
  catalog.requirementGroups
    .filter((group) => relevantIds.has(group.targetDocumentId))
    .flatMap((group) => group.requirements)
    .filter((requirement) => requirement.kind === "identity")
    .forEach((requirement) => relevantIds.add(requirement.documentId));

  const jurisdictionIds = new Set(getJurisdictionChain(catalog, jurisdictionId).map((item) => item.id));
  return catalog.identityDocuments
    .filter((document) => relevantIds.has(document.id) && isDocumentInJurisdiction(document, jurisdictionIds))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function getAvailableSupportingDocuments(catalog: Catalog, jurisdictionId: string, purposeId: string): SupportingDocument[] {
  const routes = evaluateRankedRoutes(catalog, { jurisdictionId, purposeId, possessedIdentityDocumentIds: [], possessedSupportingDocumentIds: [] });
  const obtainRoute = routes.find((route) => route.confidence === "obtain_path") ?? routes[0];
  if (!obtainRoute) return [];

  const relevantIds = new Set(
    catalog.requirementGroups
      .filter((group) => group.targetDocumentId === obtainRoute.recommendedDocument.id)
      .flatMap((group) => group.requirements)
      .filter((requirement) => requirement.kind === "supporting")
      .map((requirement) => requirement.documentId),
  );
  (catalog.dependencies ?? [])
    .filter((dependency) => dependency.dependentKind === "identity" && dependency.dependentDocumentId === obtainRoute.recommendedDocument.id && dependency.prerequisiteKind === "supporting")
    .forEach((dependency) => relevantIds.add(dependency.prerequisiteDocumentId));

  return catalog.supportingDocuments
    .filter((document) => relevantIds.has(document.id))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function shouldCollectSupportingDocuments(catalog: Catalog, input: RuleInput): boolean {
  if (getRuleAvailability(catalog, input.jurisdictionId, input.purposeId) === "unavailable") return false;
  const result = evaluateIdPath(catalog, input);
  if (result.confidence !== "obtain_path") return false;
  return getAvailableSupportingDocuments(catalog, input.jurisdictionId, input.purposeId).length > 0;
}
