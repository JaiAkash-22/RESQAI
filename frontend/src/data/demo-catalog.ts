/**
 * Local sample records for layout and navigation.
 * Every value is DEMO DATA. Nothing here is a live disaster feed,
 * a model detection, or a surveyed coordinate.
 */
import type {
  DemoActivity,
  DemoAgent,
  DemoMission,
  DemoZone,
  Priority,
} from "@/types/operations";

export const demoMissions: readonly DemoMission[] = [
  {
    id: "demo-alpha",
    name: "Sample mission Alpha",
    zone: "Sector North",
    priority: "critical",
    summary:
      "Layout sample only. No field team is tasked and no imagery has been assessed.",
    peopleNoted: 120,
    damagedBuildingsNoted: 34,
  },
  {
    id: "demo-bravo",
    name: "Sample mission Bravo",
    zone: "River Corridor",
    priority: "high",
    summary:
      "Catalog entry used to exercise mission navigation. It does not describe a real incident.",
    peopleNoted: 86,
    damagedBuildingsNoted: 18,
  },
  {
    id: "demo-charlie",
    name: "Sample mission Charlie",
    zone: "Harbour Block",
    priority: "medium",
    summary:
      "Sample record so the priority scale and the details route have a third case.",
    peopleNoted: 41,
    damagedBuildingsNoted: 9,
  },
  {
    id: "demo-delta",
    name: "Sample mission Delta",
    zone: "Ridge Terrace",
    priority: "low",
    summary:
      "Low-priority sample kept in the catalog so empty-priority states are not the only case.",
    peopleNoted: 12,
    damagedBuildingsNoted: 2,
  },
];

export const demoZones: readonly DemoZone[] = [
  {
    id: "zone-north",
    name: "Sector North",
    priority: "critical",
    note: "Schematic label for layout. Not a coordinate and not a measured boundary.",
  },
  {
    id: "zone-river",
    name: "River Corridor",
    priority: "high",
    note: "Named so the geographic panel has a second sector. Position is not surveyed.",
  },
  {
    id: "zone-harbour",
    name: "Harbour Block",
    priority: "medium",
    note: "Illustrative sector name only. This panel does not place it on a map.",
  },
  {
    id: "zone-ridge",
    name: "Ridge Terrace",
    priority: "info",
    note: "Included so the info priority appears in the schematic list.",
  },
];

export const demoAgents: readonly DemoAgent[] = [
  {
    id: "agent-vision",
    name: "Vision agent",
    role: "Would review UAV frames if a model were connected.",
  },
  {
    id: "agent-damage",
    name: "Damage agent",
    role: "Would compare structural notes if an assessment pipeline existed.",
  },
  {
    id: "agent-geo",
    name: "Geospatial agent",
    role: "Would read validated GeoJSON if a projection step were connected.",
  },
  {
    id: "agent-planner",
    name: "Planner agent",
    role: "Would draft a response outline if a planning model were connected.",
  },
];

export const demoActivities: readonly DemoActivity[] = [
  {
    id: "activity-catalog",
    timeLabel: "Sample 09:10",
    title: "Demo catalog loaded",
    detail:
      "DEMO DATA records were read from the local sample module. No external feed was contacted.",
  },
  {
    id: "activity-agents",
    timeLabel: "Sample 09:12",
    title: "Agents left idle",
    detail:
      "DEMO DATA status only. No execution pipeline is connected, so no agent started.",
  },
  {
    id: "activity-ingest",
    timeLabel: "Sample 09:16",
    title: "Ingestion is local",
    detail:
      "File checks stay in the browser. DEMO DATA does not include an upload or an analysis job.",
  },
  {
    id: "activity-map",
    timeLabel: "Sample 09:20",
    title: "Schematic sectors listed",
    detail:
      "Zone names are DEMO DATA labels. They are not georeferenced measurements.",
  },
];

export interface DemoSummary {
  activeMissions: number;
  affectedZones: number;
  peopleNoted: number;
  damagedBuildingsNoted: number;
  priorities: Record<Priority, number>;
}

export function countByPriority(
  missions: readonly DemoMission[],
): Record<Priority, number> {
  const counts: Record<Priority, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };
  for (const mission of missions) {
    counts[mission.priority] += 1;
  }
  return counts;
}

/** Single summary used by the dashboard so pages do not recompute the catalog. */
export function summarizeDemoCatalog(): DemoSummary {
  return {
    activeMissions: demoMissions.length,
    affectedZones: demoZones.length,
    peopleNoted: demoMissions.reduce(
      (total, mission) => total + mission.peopleNoted,
      0,
    ),
    damagedBuildingsNoted: demoMissions.reduce(
      (total, mission) => total + mission.damagedBuildingsNoted,
      0,
    ),
    priorities: countByPriority(demoMissions),
  };
}

export function getDemoMission(id: string): DemoMission | undefined {
  return demoMissions.find((mission) => mission.id === id);
}
