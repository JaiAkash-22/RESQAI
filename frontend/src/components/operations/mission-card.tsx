import { MissionLink } from "@/components/operations/mission-link";
import { SeverityBadge } from "@/components/operations/severity-badge";
import type { DemoMission } from "@/types/operations";

export function MissionCard({ mission }: { mission: DemoMission }) {
  return (
    <article className="flex h-full flex-col rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold leading-snug">
          <MissionLink id={mission.id}>{mission.name}</MissionLink>
        </h3>
        <SeverityBadge priority={mission.priority} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{mission.zone}</p>
      <p className="mt-3 flex-1 text-sm leading-6">{mission.summary}</p>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        DEMO DATA sample figures, not detections: {mission.peopleNoted} people
        noted, {mission.damagedBuildingsNoted} buildings noted.
      </p>
    </article>
  );
}
