import { EmptyState } from "@/components/operations/empty-state";
import { PageFrame } from "@/components/layout/page-frame";

export function DamagePage() {
  return (
    <PageFrame
      title="Damage assessment"
      lede="No damage assessment has been run. Sample building counts on the dashboard are catalog figures, not results from this page."
    >
      <EmptyState
        title="No assessment has been produced"
        description="This build does not compare imagery, score structures, or estimate damage. Connect an assessment pipeline before any result can appear here."
      />
    </PageFrame>
  );
}
