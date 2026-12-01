import { EmptyState } from "@/components/operations/empty-state";
import { PageFrame } from "@/components/layout/page-frame";

export function PlannerPage() {
  return (
    <PageFrame
      title="Response planner"
      lede="No response plan has been generated. Priority labels in the catalog are samples, not tasking orders."
    >
      <EmptyState
        title="No plan has been generated"
        description="This page does not assign teams, routes, or resources. A planning model is not connected."
      />
    </PageFrame>
  );
}
