import { AgentStatusCard } from "@/components/operations/agent-status-card";
import { ActivityTimeline } from "@/components/operations/activity-timeline";
import { MetricCard } from "@/components/operations/metric-card";
import { MissionCard } from "@/components/operations/mission-card";
import { SeverityBadge } from "@/components/operations/severity-badge";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import {
  demoActivities,
  demoAgents,
  demoMissions,
  demoZones,
  summarizeDemoCatalog,
} from "@/data/demo-catalog";
import { priorityLevels } from "@/types/operations";

export function DashboardPage() {
  const summary = summarizeDemoCatalog();

  return (
    <PageFrame
      title="Dashboard"
      lede="Sample operational picture for layout and navigation. Every figure on this page is DEMO DATA and no agent has run."
    >
      <PageSection title="Operational snapshot">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Active missions"
            value={summary.activeMissions}
            detail="Sample catalog size. No live mission is running."
          />
          <MetricCard
            label="Affected zones"
            value={summary.affectedZones}
            detail="Schematic sectors in the demo catalog, not mapped areas."
          />
          <MetricCard
            label="People detected"
            value={summary.peopleNoted}
            detail="DEMO DATA sample figure. Not a model detection."
          />
          <MetricCard
            label="Damaged buildings"
            value={summary.damagedBuildingsNoted}
            detail="DEMO DATA sample figure. Not an assessment result."
          />
        </div>
      </PageSection>

      <PageSection title="Emergency priorities">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {priorityLevels.map((priority) => (
            <li
              key={priority}
              className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2"
            >
              <SeverityBadge priority={priority} />
              <span className="text-sm tabular-nums text-muted-foreground">
                {summary.priorities[priority]}
              </span>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection title="Missions">
        <div className="grid gap-4 md:grid-cols-2">
          {demoMissions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      </PageSection>

      <PageSection title="Agent execution">
        <div className="grid gap-4 md:grid-cols-2">
          {demoAgents.map((agent) => (
            <AgentStatusCard key={agent.id} agent={agent} />
          ))}
        </div>
      </PageSection>

      <PageSection title="Recent activity">
        <ActivityTimeline items={demoActivities} />
      </PageSection>

      <PageSection title="Geographic intelligence">
        <p className="text-sm leading-6 text-muted-foreground">
          Schematic sector list for layout only. This is not a map, and these
          labels are not georeferenced measurements.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {demoZones.map((zone) => (
            <li key={zone.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium">{zone.name}</h3>
                <SeverityBadge priority={zone.priority} />
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {zone.note}
              </p>
            </li>
          ))}
        </ul>
      </PageSection>
    </PageFrame>
  );
}
