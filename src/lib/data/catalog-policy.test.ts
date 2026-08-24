import { describe, expect, it } from "vitest";
import { decideCatalogAccess } from "./catalog-policy";

describe("decideCatalogAccess", () => {
  it("uses demo data only for unconfigured local development", () => {
    expect(decideCatalogAccess({ supabaseConfiguration: "absent", environment: "development" })).toBe("use_demo");
  });

  it("does not use demo data in unconfigured production", () => {
    expect(decideCatalogAccess({ supabaseConfiguration: "absent", environment: "production" })).toBe("unavailable");
  });

  it("does not mask an incomplete local configuration with demo data", () => {
    expect(decideCatalogAccess({ supabaseConfiguration: "incomplete", environment: "development" })).toBe("unavailable");
  });

  it("loads Supabase when it is configured", () => {
    expect(decideCatalogAccess({ supabaseConfiguration: "complete", environment: "development" })).toBe("load_supabase");
  });

  it("never falls back to demo data after a configured load failure", () => {
    expect(decideCatalogAccess({ supabaseConfiguration: "complete", environment: "development", loadFailed: true })).toBe("unavailable");
    expect(decideCatalogAccess({ supabaseConfiguration: "complete", environment: "production", loadFailed: true })).toBe("unavailable");
  });
});
