/**
 * Single navigation source for the operations shell.
 * Mission details and the not-found route are registered in the router,
 * not here, because they are not primary destinations.
 */
import type { LucideIcon } from "lucide-react";
import {
  Bot,
  Building2,
  FileText,
  LayoutDashboard,
  Map,
  Route,
  ScanLine,
  Settings,
  Upload,
  Waypoints,
} from "lucide-react";

export interface AppNavRoute {
  path: string;
  label: string;
  /** Short explanation shown to maintainers. The shell renders `label`. */
  description: string;
  icon: LucideIcon;
  /** Exact match. Required for the index route so it is not always active. */
  end?: boolean;
}

export const navigationRoutes: readonly AppNavRoute[] = [
  // Index. Sample mission load, priorities, idle agents, and schematic sectors.
  {
    path: "/",
    label: "Dashboard",
    description:
      "Operational snapshot built only from the local demo catalog.",
    icon: LayoutDashboard,
    end: true,
  },
  // Catalog of sample missions. Stays active while a mission detail URL is open.
  {
    path: "/missions",
    label: "Missions",
    description: "Browse DEMO DATA missions and open one record.",
    icon: Waypoints,
  },
  // Local file checks for UAV, satellite, GeoJSON, and CSV. No analysis.
  {
    path: "/ingestion",
    label: "Data ingestion",
    description: "Validate and hold files in the browser session.",
    icon: Upload,
  },
  // Explains that no vision model is connected.
  {
    path: "/vision",
    label: "Vision analysis",
    description: "Placeholder for a future vision pipeline.",
    icon: ScanLine,
  },
  // Schematic sector list. Not a map and not a surveyed location.
  {
    path: "/geospatial",
    label: "Geospatial intelligence",
    description: "Demo sector labels without coordinates.",
    icon: Map,
  },
  // States that no damage assessment has been produced.
  {
    path: "/damage",
    label: "Damage assessment",
    description: "Empty until an assessment pipeline exists.",
    icon: Building2,
  },
  // States that no response plan has been generated.
  {
    path: "/planner",
    label: "Response planner",
    description: "Empty until a planning pipeline exists.",
    icon: Route,
  },
  // Idle sample agents. Nothing on this route starts a job.
  {
    path: "/agents",
    label: "Agent center",
    description: "Shows standby agents with no execution history.",
    icon: Bot,
  },
  // Catalog index only. Does not render a generated report.
  {
    path: "/reports",
    label: "Reports",
    description: "Explains that no report document has been created.",
    icon: FileText,
  },
  // Theme preference only. No secrets and no service credentials.
  {
    path: "/settings",
    label: "Settings",
    description: "Presentation preferences for this browser.",
    icon: Settings,
  },
];

export function navigationLabel(pathname: string): string {
  if (pathname.startsWith("/missions/") && pathname !== "/missions") {
    return "Mission details";
  }

  const match = navigationRoutes.find((route) =>
    route.end
      ? pathname === route.path
      : pathname === route.path || pathname.startsWith(`${route.path}/`),
  );

  return match?.label ?? "Not found";
}
