import "server-only";

import { createClient } from "@supabase/supabase-js";
import { decideCatalogAccess, type CatalogMode } from "./catalog-policy";
import { demoCatalog } from "./demo-catalog";
import { filterPublicReferenceData, hasProductionCoverage, selectCatalogAudience } from "@/lib/domain/catalog-validation";
import type { Catalog, CoverageStatus, DocumentKind, JurisdictionLevel, RequirementOperator } from "@/lib/domain/types";

export type CatalogLoadResult =
  | { status: "ready"; catalog: Catalog; mode: CatalogMode }
  | { status: "unavailable"; reason: "not_configured" | "load_failed" };

function supabaseConfiguration() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return { status: "absent" as const };
  if (!url || !key) return { status: "incomplete" as const };
  return { status: "complete" as const, url, key };
}

export async function getCatalog(): Promise<CatalogLoadResult> {
  const configuration = supabaseConfiguration();
  const access = decideCatalogAccess({ supabaseConfiguration: configuration.status, environment: process.env.NODE_ENV });
  if (access === "use_demo") return { status: "ready", catalog: demoCatalog, mode: "demo" };
  if (access === "unavailable" || configuration.status !== "complete") return { status: "unavailable", reason: "not_configured" };

  try {
    const supabase = createClient(configuration.url, configuration.key, { auth: { persistSession: false } });
    const [jurisdictionsResult, purposesResult, agenciesResult, identityResult, supportingResult, sourcesResult, groupsResult, requirementsResult, rulesResult, acceptedResult, feesResult, dependenciesResult] = await Promise.all([
      supabase.from("jurisdictions").select("id, slug, parent_id, level, code, name, coverage_status, is_demo").eq("is_active", true),
      supabase.from("purposes").select("id, slug, name, description").eq("is_active", true),
      supabase.from("issuing_agencies").select("id, slug, name, short_name, website_url").eq("is_active", true),
      supabase.from("identity_documents").select("id, slug, name, description, issuing_agency_id, jurisdiction_id, expiration_required").eq("is_active", true),
      supabase.from("supporting_documents").select("id, slug, name, description, estimated_fee_cents").eq("is_active", true),
      supabase.from("official_sources").select("id, slug, title, url, issuing_authority, effective_date, last_verified_date, review_due_date, verification_status, is_demo, is_published").eq("is_published", true),
      supabase.from("requirement_groups").select("id, slug, target_identity_document_id, label, operator, minimum_required, sort_order").eq("is_active", true),
      supabase.from("document_requirements").select("id, slug, requirement_group_id, required_document_kind, required_identity_document_id, required_supporting_document_id, label, is_optional, sort_order").eq("is_active", true),
      supabase.from("purpose_rules").select("id, slug, jurisdiction_id, purpose_id, recommended_identity_document_id, official_source_id, priority, expired_acceptance, expired_after_date, obtain_guidance, is_demo, is_published").eq("is_published", true),
      supabase.from("purpose_rule_accepted_documents").select("purpose_rule_id, identity_document_id"),
      supabase.from("fees").select("document_kind, identity_document_id, supporting_document_id, amount_cents, description").eq("is_current", true),
      supabase.from("document_dependencies").select("id, dependent_document_kind, dependent_identity_document_id, dependent_supporting_document_id, prerequisite_document_kind, prerequisite_identity_document_id, prerequisite_supporting_document_id").eq("is_active", true),
    ]);

    const results = [jurisdictionsResult, purposesResult, agenciesResult, identityResult, supportingResult, sourcesResult, groupsResult, requirementsResult, rulesResult, acceptedResult, feesResult, dependenciesResult];
    const error = results.find((result) => result.error)?.error;
    if (error) throw error;

    const jurisdictions = jurisdictionsResult.data ?? [];
    const purposes = purposesResult.data ?? [];
    const agencies = agenciesResult.data ?? [];
    const identityDocuments = identityResult.data ?? [];
    const supportingDocuments = supportingResult.data ?? [];
    const sources = sourcesResult.data ?? [];
    const groups = groupsResult.data ?? [];
    const requirements = requirementsResult.data ?? [];
    const rules = rulesResult.data ?? [];
    const accepted = acceptedResult.data ?? [];
    const fees = feesResult.data ?? [];
    const dependencies = dependenciesResult.data ?? [];

    const jurisdictionSlug = new Map(jurisdictions.map((item) => [item.id, item.slug]));
    const purposeSlug = new Map(purposes.map((item) => [item.id, item.slug]));
    const agencySlug = new Map(agencies.map((item) => [item.id, item.slug]));
    const identitySlug = new Map(identityDocuments.map((item) => [item.id, item.slug]));
    const supportingSlug = new Map(supportingDocuments.map((item) => [item.id, item.slug]));
    const sourceSlug = new Map(sources.map((item) => [item.id, item.slug]));

    const catalog: Catalog = {
      jurisdictions: jurisdictions.map((item) => ({ id: item.slug, parentId: item.parent_id ? jurisdictionSlug.get(item.parent_id) ?? null : null, level: item.level as JurisdictionLevel, code: item.code, name: item.name, coverageStatus: item.coverage_status as CoverageStatus, isDemo: item.is_demo })),
      purposes: purposes.map((item) => ({ id: item.slug, name: item.name, description: item.description })),
      agencies: agencies.map((item) => ({ id: item.slug, name: item.name, shortName: item.short_name, websiteUrl: item.website_url })),
      identityDocuments: identityDocuments.map((item) => ({ id: item.slug, name: item.name, description: item.description, agencyId: item.issuing_agency_id ? agencySlug.get(item.issuing_agency_id) ?? null : null, jurisdictionId: item.jurisdiction_id ? jurisdictionSlug.get(item.jurisdiction_id) ?? null : null, expirationRequired: item.expiration_required !== false })),
      supportingDocuments: supportingDocuments.map((item) => ({ id: item.slug, name: item.name, description: item.description, estimatedFeeCents: item.estimated_fee_cents })),
      sources: sources.map((item) => ({ id: item.slug, title: item.title, url: item.url, issuingAuthority: item.issuing_authority, effectiveDate: item.effective_date, lastVerifiedDate: item.last_verified_date, reviewDueDate: item.review_due_date, verificationStatus: item.verification_status, isDemo: item.is_demo, isPublished: item.is_published })),
      requirementGroups: groups.map((group) => ({
        id: group.slug,
        targetDocumentId: identitySlug.get(group.target_identity_document_id) ?? "",
        label: group.label,
        operator: group.operator as RequirementOperator,
        minimumRequired: group.minimum_required,
        sortOrder: group.sort_order,
        requirements: requirements
          .filter((item) => item.requirement_group_id === group.id)
          .map((item) => ({ id: item.slug, kind: item.required_document_kind as DocumentKind, documentId: item.required_document_kind === "identity" ? identitySlug.get(item.required_identity_document_id) ?? "" : supportingSlug.get(item.required_supporting_document_id) ?? "", label: item.label, optional: item.is_optional, sortOrder: item.sort_order }))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)),
      })),
      purposeRules: rules.map((rule) => ({ id: rule.slug, jurisdictionId: jurisdictionSlug.get(rule.jurisdiction_id) ?? "", purposeId: purposeSlug.get(rule.purpose_id) ?? "", acceptedDocumentIds: accepted.filter((item) => item.purpose_rule_id === rule.id).map((item) => identitySlug.get(item.identity_document_id) ?? "").filter(Boolean), recommendedDocumentId: identitySlug.get(rule.recommended_identity_document_id) ?? "", sourceId: sourceSlug.get(rule.official_source_id) ?? "", priority: rule.priority, expiredAcceptance: rule.expired_acceptance === "after_stated_date" ? "after_stated_date" : "none", expiredAfterDate: rule.expired_after_date ?? null, obtainGuidance: rule.obtain_guidance ?? null, isDemo: rule.is_demo, isPublished: rule.is_published })),
      fees: fees.map((fee) => ({ documentKind: fee.document_kind as DocumentKind, documentId: fee.document_kind === "identity" ? identitySlug.get(fee.identity_document_id) ?? "" : supportingSlug.get(fee.supporting_document_id) ?? "", amountCents: fee.amount_cents, description: fee.description })),
      dependencies: dependencies.map((dependency) => ({
        id: String(dependency.id),
        dependentKind: dependency.dependent_document_kind as DocumentKind,
        dependentDocumentId: dependency.dependent_document_kind === "identity" ? identitySlug.get(dependency.dependent_identity_document_id) ?? "" : supportingSlug.get(dependency.dependent_supporting_document_id) ?? "",
        prerequisiteKind: dependency.prerequisite_document_kind as DocumentKind,
        prerequisiteDocumentId: dependency.prerequisite_document_kind === "identity" ? identitySlug.get(dependency.prerequisite_identity_document_id) ?? "" : supportingSlug.get(dependency.prerequisite_supporting_document_id) ?? "",
      })).filter((dependency) => dependency.dependentDocumentId && dependency.prerequisiteDocumentId),
    };

    const eligibleCatalog = filterPublicReferenceData(catalog);
    const selectedCatalog = selectCatalogAudience(eligibleCatalog);
    if (!selectedCatalog.purposeRules.length && !hasProductionCoverage(selectedCatalog)) throw new Error("No eligible published purpose rules were returned.");
    const mode: CatalogMode = hasProductionCoverage(selectedCatalog) ? "live" : "demo";
    return { status: "ready", catalog: selectedCatalog, mode };
  } catch {
    const failureAccess = decideCatalogAccess({ supabaseConfiguration: "complete", environment: process.env.NODE_ENV, loadFailed: true });
    console.error("Supabase reference catalog could not be loaded.");
    if (failureAccess !== "unavailable") throw new Error("Invalid catalog failure policy.");
    return { status: "unavailable", reason: "load_failed" };
  }
}
