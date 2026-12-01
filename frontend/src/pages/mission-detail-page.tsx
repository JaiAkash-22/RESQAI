import { Link, useParams } from "react-router";
import { ErrorState } from "@/components/operations/error-state";
import { SeverityBadge } from "@/components/operations/severity-badge";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { getDemoMission } from "@/data/demo-catalog";

export function MissionDetailPage() {
  const { missionId } = useParams();
  const mission = missionId ? getDemoMission(missionId) : undefined;

  if (!mission) {
    return (
      <PageFrame
        title="Mission details"
        lede="The requested id is not in the demo catalog."
      >
        <ErrorState
          title="Mission not in the demo catalog"
          description={`There is no DEMO DATA mission with id "${missionId ?? ""}". Nothing was fetched from a live service.`}
        />
      </PageFrame>
    );
  }

  return (
    <PageFrame title={mission.name} lede={mission.summary}>
      <PageSection title="Sample record">
        <dl className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Zone
            </dt>
            <dd className="mt-1">{mission.zone}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Priority
            </dt>
            <dd className="mt-1">
              <SeverityBadge priority={mission.priority} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              People noted
            </dt>
            <dd className="mt-1 tabular-nums">
              {mission.peopleNoted}
              <span className="mt-1 block text-xs text-muted-foreground">
                DEMO DATA sample figure. Not a detection.
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Buildings noted
            </dt>
            <dd className="mt-1 tabular-nums">
              {mission.damagedBuildingsNoted}
              <span className="mt-1 block text-xs text-muted-foreground">
                DEMO DATA sample figure. Not an assessment.
              </span>
            </dd>
          </div>
        </dl>
        <p>
          <Link
            to="/missions"
            className="rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back to missions
          </Link>
        </p>
      </PageSection>
    </PageFrame>
  );
}
