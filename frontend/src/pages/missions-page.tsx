import { DataTable } from "@/components/operations/data-table";
import { MissionLink } from "@/components/operations/mission-link";
import { SeverityBadge } from "@/components/operations/severity-badge";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { demoMissions } from "@/data/demo-catalog";

export function MissionsPage() {
  return (
    <PageFrame
      title="Missions"
      lede="Sample missions from the demo catalog. None of these records is a live operation."
    >
      <PageSection title="Catalog">
        <DataTable
          caption="DEMO DATA mission catalog. This table is not a live tasking list."
          rows={demoMissions}
          emptyTitle="No sample missions"
          emptyDescription="The demo catalog has no missions to list."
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
            {
              id: "execution",
              header: "Execution",
              cell: () => "Standby. No pipeline connected.",
            },
          ]}
        />
      </PageSection>
    </PageFrame>
  );
}
