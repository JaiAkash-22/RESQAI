/**
 * Shared shapes for the local DEMO DATA catalog.
 * These types describe sample layout records, not live assessments.
 */

export const priorityLevels = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
] as const;

export type Priority = (typeof priorityLevels)[number];

export interface DemoMission {
  id: string;
  name: string;
  zone: string;
  priority: Priority;
  summary: string;
  /** Authored sample count. Not a detection. */
  peopleNoted: number;
  /** Authored sample count. Not an assessment result. */
  damagedBuildingsNoted: number;
}

export interface DemoZone {
  id: string;
  name: string;
  priority: Priority;
  /** Explains that the label is schematic, not a surveyed boundary. */
  note: string;
}

export interface DemoAgent {
  id: string;
  name: string;
  role: string;
}

export interface DemoActivity {
  id: string;
  timeLabel: string;
  title: string;
  detail: string;
}
