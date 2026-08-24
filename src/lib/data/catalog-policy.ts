export type CatalogMode = "live" | "demo";
export type CatalogAccessDecision = "load_supabase" | "use_demo" | "unavailable";
export type SupabaseConfigurationStatus = "absent" | "complete" | "incomplete";

interface CatalogAccessInput {
  supabaseConfiguration: SupabaseConfigurationStatus;
  environment: string | undefined;
  loadFailed?: boolean;
}

export function decideCatalogAccess({ supabaseConfiguration, environment, loadFailed = false }: CatalogAccessInput): CatalogAccessDecision {
  if (loadFailed || supabaseConfiguration === "incomplete") return "unavailable";
  if (supabaseConfiguration === "complete") return "load_supabase";
  return environment === "development" ? "use_demo" : "unavailable";
}
