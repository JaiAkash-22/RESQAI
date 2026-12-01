import { DataTable } from "@/components/operations/data-table";
import { EmptyState } from "@/components/operations/empty-state";
import { MissionLink } from "@/components/operations/mission-link";
import { SeverityBadge } from "@/components/operations/severity-badge";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { demoMissions } from "@/data/demo-catalog";

export function ReportsPage() {
  return (
    <PageFrame
      title="Reports"
      lede="No report has been generated. The catalog index below is DEMO DATA, not a document produced by a model."
    >
      <PageSection title="Report status">
        <EmptyState
          heading={false}
          title="No report has been generated"
          description="Opening this page does not create a document. There is no narrative, map export, or model output to download."
        />
      </PageSection>
      <PageSection title="Demo catalog index">
        <DataTable
          caption="DEMO DATA catalog index. This table is not a generated report."
          rows={demoMissions}
          emptyTitle="No catalog rows"
          emptyDescription="The demo catalog has no missions to index."
          columns={[
            {
              id: "name",
              header: "Mission",
              cell: (mission) => (
                <MissionLink id={mission.id}>{mission.name}</MissionLink>
              ),
            },
            {
              id: "zone",
              header: "Zone",
              cell: (mission) => mission.zone,
            },
            {
              id: "priority",
              header: "Priority",
              cell: (mission) => <SeverityBadge priority={mission.priority} />,
            },
          ]}
        />
      </PageSection>
    </PageFrame>
  );
}
