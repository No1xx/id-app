import { connection } from "next/server";
import { FlowProvider } from "@/components/flow-provider";
import { FlowShell } from "@/components/flow-shell";
import { RequirementsUnavailable } from "@/components/requirements-unavailable";
import { getCatalog } from "@/lib/data/catalog";

export default async function QuestionnaireLayout({ children }: LayoutProps<"/">) {
  await connection();
  const result = await getCatalog();
  if (result.status === "unavailable") return <FlowShell><RequirementsUnavailable /></FlowShell>;
  return <FlowProvider catalog={result.catalog} catalogMode={result.mode}><FlowShell demoMode={result.mode === "demo"}>{children}</FlowShell></FlowProvider>;
}
