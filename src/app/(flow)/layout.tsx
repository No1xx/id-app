import { FlowProvider } from "@/components/flow-provider";
import { FlowShell } from "@/components/flow-shell";
import { getCatalog } from "@/lib/data/catalog";

export default async function QuestionnaireLayout({ children }: LayoutProps<"/">) {
  const { catalog, mode } = await getCatalog();
  return <FlowProvider catalog={catalog} catalogMode={mode}><FlowShell>{children}</FlowShell></FlowProvider>;
}
