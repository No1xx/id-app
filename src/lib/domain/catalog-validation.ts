import type { Catalog, OfficialSource, ReferenceDataState } from "./types";

export type CatalogValidationCode =
  | "missing_source"
  | "source_not_published"
  | "demo_rule_source_mismatch"
  | "production_rule_demo_source"
  | "production_source_not_verified"
  | "production_source_stale"
  | "production_source_missing_review_dates";

export interface CatalogValidationIssue {
  code: CatalogValidationCode;
  ruleId: string;
  sourceId: string;
}

function currentDateIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getReferenceDataState(source: OfficialSource, today = currentDateIso()): ReferenceDataState {
  if (source.verificationStatus === "verified" && source.reviewDueDate && source.reviewDueDate < today) return "stale";
  return source.verificationStatus;
}

export function validatePublishedRuleInvariants(catalog: Catalog, today = currentDateIso()): CatalogValidationIssue[] {
  const sourcesById = new Map(catalog.sources.map((source) => [source.id, source]));
  const issues: CatalogValidationIssue[] = [];

  for (const rule of catalog.purposeRules.filter((item) => item.isPublished)) {
    const source = sourcesById.get(rule.sourceId);
    if (!source) {
      issues.push({ code: "missing_source", ruleId: rule.id, sourceId: rule.sourceId });
      continue;
    }
    if (!source.isPublished) issues.push({ code: "source_not_published", ruleId: rule.id, sourceId: source.id });

    if (rule.isDemo) {
      if (!source.isDemo || source.verificationStatus !== "demo_unverified") {
        issues.push({ code: "demo_rule_source_mismatch", ruleId: rule.id, sourceId: source.id });
      }
      continue;
    }

    if (source.isDemo) issues.push({ code: "production_rule_demo_source", ruleId: rule.id, sourceId: source.id });
    if (source.verificationStatus !== "verified") {
      issues.push({ code: "production_source_not_verified", ruleId: rule.id, sourceId: source.id });
      continue;
    }
    if (!source.lastVerifiedDate || !source.reviewDueDate) {
      issues.push({ code: "production_source_missing_review_dates", ruleId: rule.id, sourceId: source.id });
    } else if (getReferenceDataState(source, today) === "stale") {
      issues.push({ code: "production_source_stale", ruleId: rule.id, sourceId: source.id });
    }
  }

  return issues;
}

export function filterPublicReferenceData(catalog: Catalog, today = currentDateIso()): Catalog {
  const eligibleRuleIds = new Set(
    catalog.purposeRules
      .filter((rule) => rule.isPublished)
      .filter((rule) => validatePublishedRuleInvariants({ ...catalog, purposeRules: [rule] }, today).length === 0)
      .map((rule) => rule.id),
  );
  const purposeRules = catalog.purposeRules.filter((rule) => eligibleRuleIds.has(rule.id));
  const sourceIds = new Set(purposeRules.map((rule) => rule.sourceId));
  return {
    ...catalog,
    purposeRules,
    sources: catalog.sources.filter((source) => sourceIds.has(source.id)),
  };
}

export function hasProductionCoverage(catalog: Catalog): boolean {
  return catalog.jurisdictions.some(
    (jurisdiction) =>
      jurisdiction.level !== "country"
      && !jurisdiction.isDemo
      && (jurisdiction.coverageStatus === "published" || jurisdiction.coverageStatus === "stale"),
  );
}

export function selectCatalogAudience(catalog: Catalog): Catalog {
  const productionRules = catalog.purposeRules.filter((rule) => rule.isPublished && !rule.isDemo);
  const productionJurisdictions = catalog.jurisdictions.filter(
    (jurisdiction) =>
      jurisdiction.level !== "country"
      && !jurisdiction.isDemo
      && (jurisdiction.coverageStatus === "published" || jurisdiction.coverageStatus === "stale"),
  );
  if (!productionJurisdictions.length) return catalog;

  const jurisdictionsById = new Map(catalog.jurisdictions.map((jurisdiction) => [jurisdiction.id, jurisdiction]));
  const jurisdictionIds = new Set<string>();
  for (const productionJurisdiction of productionJurisdictions) {
    let jurisdiction: typeof productionJurisdiction | undefined = productionJurisdiction;
    while (jurisdiction) {
      jurisdictionIds.add(jurisdiction.id);
      jurisdiction = jurisdiction.parentId ? jurisdictionsById.get(jurisdiction.parentId) : undefined;
    }
  }

  const purposeIds = new Set(productionRules.map((rule) => rule.purposeId));
  const sourceIds = new Set(productionRules.map((rule) => rule.sourceId));
  return {
    ...catalog,
    jurisdictions: catalog.jurisdictions.filter((jurisdiction) => jurisdictionIds.has(jurisdiction.id)),
    purposes: productionRules.length ? catalog.purposes.filter((purpose) => purposeIds.has(purpose.id)) : catalog.purposes,
    sources: catalog.sources.filter((source) => sourceIds.has(source.id)),
    purposeRules: productionRules,
  };
}
