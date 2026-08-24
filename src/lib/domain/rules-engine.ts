import type { Catalog, EvaluatedRequirement, Jurisdiction, Requirement, RequirementGroup, RuleInput, RuleResult } from "./types";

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

function evaluateGroup(group: RequirementGroup, input: RuleInput): EvaluatedRequirement[] {
  return group.requirements.map((requirement) => ({ ...requirement, possessed: isPossessed(requirement, input) }));
}

function requiredMissing(group: RequirementGroup, evaluated: EvaluatedRequirement[]): EvaluatedRequirement[] {
  const required = evaluated.filter((item) => !item.optional);
  const possessedCount = required.filter((item) => item.possessed).length;
  if (group.operator === "and") return required.filter((item) => !item.possessed);
  const needed = Math.max(0, group.minimumRequired - possessedCount);
  return required.filter((item) => !item.possessed).slice(0, needed);
}

export function evaluateIdPath(catalog: Catalog, input: RuleInput): RuleResult {
  const jurisdictionChain = getJurisdictionChain(catalog, input.jurisdictionId);
  const jurisdictionRank = new Map(jurisdictionChain.map((item, index) => [item.id, index]));
  const applicableRules = catalog.purposeRules
    .filter((rule) => rule.purposeId === input.purposeId && jurisdictionRank.has(rule.jurisdictionId))
    .sort((a, b) => {
      const locationDifference = (jurisdictionRank.get(a.jurisdictionId) ?? Number.MAX_SAFE_INTEGER) - (jurisdictionRank.get(b.jurisdictionId) ?? Number.MAX_SAFE_INTEGER);
      return locationDifference || a.priority - b.priority;
    });
  const rule = applicableRules[0];
  if (!rule) throw new Error("No published rule is available for this location and purpose.");

  const recommendedDocument = catalog.identityDocuments.find((document) => document.id === rule.recommendedDocumentId);
  const source = catalog.sources.find((item) => item.id === rule.sourceId);
  const applicableJurisdiction = catalog.jurisdictions.find((item) => item.id === rule.jurisdictionId);
  if (!recommendedDocument || !source || !applicableJurisdiction) throw new Error("The rule catalog is incomplete.");

  const alreadyQualified = rule.acceptedDocumentIds.some((documentId) => input.possessedIdentityDocumentIds.includes(documentId));
  const groups = catalog.requirementGroups.filter((group) => group.targetDocumentId === recommendedDocument.id).sort((a, b) => a.sortOrder - b.sortOrder);
  const evaluatedGroups = groups.map((group) => ({ group, requirements: evaluateGroup(group, input) }));
  const evaluatedRequirements = evaluatedGroups.flatMap((item) => item.requirements);
  const missingRequirements = alreadyQualified ? [] : evaluatedGroups.flatMap(({ group, requirements }) => requiredMissing(group, requirements));
  const possessedRequirements = evaluatedRequirements.filter((item) => item.possessed);
  const issuingAgency = recommendedDocument.agencyId ? catalog.agencies.find((agency) => agency.id === recommendedDocument.agencyId) ?? null : null;
  const baseFee = catalog.fees.find((fee) => fee.documentKind === "identity" && fee.documentId === recommendedDocument.id);
  const missingFeeTotal = missingRequirements.reduce((total, requirement) => {
    if (requirement.kind !== "supporting") return total;
    const supportingDocument = catalog.supportingDocuments.find((document) => document.id === requirement.documentId);
    return total + (supportingDocument?.estimatedFeeCents ?? 0);
  }, 0);
  const estimatedCostCents = baseFee ? baseFee.amountCents + missingFeeTotal : missingFeeTotal > 0 ? missingFeeTotal : null;

  const steps = alreadyQualified
    ? [
        { id: "qualified", label: "Acceptable ID already in hand", detail: "Your answer matches an accepted document in this rule set.", status: "complete" as const },
        { id: "ready", label: "You’re ready for this ID requirement", detail: "Review the official source for current instructions and exceptions.", status: "ready" as const },
      ]
    : [
        ...missingRequirements.map((requirement) => ({ id: `missing-${requirement.id}`, label: `Get ${requirement.label}`, detail: "This prerequisite is missing based on your answers.", status: "missing" as const })),
        { id: `apply-${recommendedDocument.id}`, label: `Apply for ${recommendedDocument.name}`, detail: issuingAgency ? `Follow the application instructions from ${issuingAgency.shortName}.` : "Follow the issuing authority’s application instructions.", status: missingRequirements.length === 0 ? ("ready" as const) : ("next" as const) },
      ];

  return { alreadyQualified, recommendedDocument, possessedRequirements, missingRequirements, steps, estimatedCostCents, source, issuingAgency, applicableJurisdiction };
}
