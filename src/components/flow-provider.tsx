"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Catalog, IdentityDocumentStatus } from "@/lib/domain/types";
import type { CatalogMode } from "@/lib/data/catalog-policy";
import {
  changeCountry,
  changeJurisdiction,
  setIdentityDocumentStatus as assignIdentityDocumentStatus,
  toggleIdentityDocument as toggleIdentityDocumentAnswer,
  type FlowAnswers,
} from "@/lib/domain/flow-answers";

interface FlowContextValue {
  catalog: Catalog;
  catalogMode: CatalogMode;
  answers: FlowAnswers;
  updateAnswers: (update: Partial<FlowAnswers>) => void;
  selectCountry: (id: string) => void;
  selectJurisdiction: (id: string) => void;
  toggleIdentityDocument: (id: string) => void;
  setIdentityDocumentStatus: (id: string, status: IdentityDocumentStatus) => void;
  toggleSupportingDocument: (id: string) => void;
  reset: () => void;
}

const FlowContext = createContext<FlowContextValue | null>(null);

function initialAnswers(catalog: Catalog): FlowAnswers {
  return {
    countryId: catalog.jurisdictions.find((item) => item.level === "country")?.id ?? "",
    jurisdictionId: "",
    purposeId: catalog.purposes[0]?.id ?? "voting",
    identityDocumentIds: [],
    identityDocumentStatuses: {},
    supportingDocumentIds: [],
  };
}

export function FlowProvider({ catalog, catalogMode, children }: { catalog: Catalog; catalogMode: CatalogMode; children: ReactNode }) {
  const defaults = useMemo(() => initialAnswers(catalog), [catalog]);
  const [answers, setAnswers] = useState<FlowAnswers>(defaults);

  const value = useMemo<FlowContextValue>(() => ({
    catalog,
    catalogMode,
    answers,
    updateAnswers: (update) => setAnswers((current) => ({ ...current, ...update })),
    selectCountry: (id) => setAnswers((current) => changeCountry(current, id)),
    selectJurisdiction: (id) => setAnswers((current) => changeJurisdiction(current, id)),
    toggleIdentityDocument: (id) => setAnswers((current) => toggleIdentityDocumentAnswer(current, id)),
    setIdentityDocumentStatus: (id, status) => setAnswers((current) => assignIdentityDocumentStatus(current, id, status)),
    toggleSupportingDocument: (id) => setAnswers((current) => ({ ...current, supportingDocumentIds: current.supportingDocumentIds.includes(id) ? current.supportingDocumentIds.filter((item) => item !== id) : [...current.supportingDocumentIds, id] })),
    reset: () => setAnswers(defaults),
  }), [answers, catalog, catalogMode, defaults]);

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const context = useContext(FlowContext);
  if (!context) throw new Error("useFlow must be used within FlowProvider");
  return context;
}
