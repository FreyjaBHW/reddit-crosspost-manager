import { PageShell } from "@/components/layout/page-shell";
import { BatchImportPanel } from "@/features/batch-import";

export default function BatchImportRoutePage() {
  return (
    <PageShell>
      <BatchImportPanel />
    </PageShell>
  );
}
