/**
 * Browser history router. Vite serves index.html for unknown paths, so a
 * refresh on a direct URL such as /missions/demo-alpha stays inside the app.
 */
/* eslint-disable react-refresh/only-export-components -- this module exports the data router, not a component */

import { lazy } from "react";
import { createBrowserRouter, type RouteObject } from "react-router";
import { AppShell } from "@/components/layout/app-shell";

const DashboardPage = lazy(() =>
  import("@/pages/dashboard-page").then((module) => ({
    default: module.DashboardPage,
  })),
);
const MissionsPage = lazy(() =>
  import("@/pages/missions-page").then((module) => ({
    default: module.MissionsPage,
  })),
);
const MissionDetailPage = lazy(() =>
  import("@/pages/mission-detail-page").then((module) => ({
    default: module.MissionDetailPage,
  })),
);
const IngestionPage = lazy(() =>
  import("@/pages/ingestion-page").then((module) => ({
    default: module.IngestionPage,
  })),
);
const VisionPage = lazy(() =>
  import("@/pages/vision-page").then((module) => ({
    default: module.VisionPage,
  })),
);
const GeospatialPage = lazy(() =>
  import("@/pages/geospatial-page").then((module) => ({
    default: module.GeospatialPage,
  })),
);
const DamagePage = lazy(() =>
  import("@/pages/damage-page").then((module) => ({
    default: module.DamagePage,
  })),
);
const PlannerPage = lazy(() =>
  import("@/pages/planner-page").then((module) => ({
    default: module.PlannerPage,
  })),
);
const AgentsPage = lazy(() =>
  import("@/pages/agents-page").then((module) => ({
    default: module.AgentsPage,
  })),
);
const ReportsPage = lazy(() =>
  import("@/pages/reports-page").then((module) => ({
    default: module.ReportsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("@/pages/settings-page").then((module) => ({
    default: module.SettingsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found-page").then((module) => ({
    default: module.NotFoundPage,
  })),
);

export function buildRoutes(): RouteObject[] {
  return [
    {
      element: <AppShell />,
      children: [
        // Index. Direct visits and refreshes of "/" land on the dashboard.
        { index: true, element: <DashboardPage /> },
        // Sample mission list.
        { path: "missions", element: <MissionsPage /> },
        // One demo mission. Unknown ids render ErrorState inside the page.
        { path: "missions/:missionId", element: <MissionDetailPage /> },
        // Local type and size checks. Files are not uploaded.
        { path: "ingestion", element: <IngestionPage /> },
        // No vision model is attached.
        { path: "vision", element: <VisionPage /> },
        // Schematic sectors, not a georeferenced map.
        { path: "geospatial", element: <GeospatialPage /> },
        // No damage assessment has been run.
        { path: "damage", element: <DamagePage /> },
        // No response plan has been generated.
        { path: "planner", element: <PlannerPage /> },
        // Idle sample agents.
        { path: "agents", element: <AgentsPage /> },
        // Catalog index only. No generated report.
        { path: "reports", element: <ReportsPage /> },
        // Theme preference. No credentials.
        { path: "settings", element: <SettingsPage /> },
        // Unmatched URLs, including a refresh on an unknown path.
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ];
}

export const router = createBrowserRouter(buildRoutes());
