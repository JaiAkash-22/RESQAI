import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ThemeProvider } from "@/components/common/theme-provider";
import { UploadZone } from "@/components/operations/upload-zone";
import { navigationRoutes } from "@/routes/route-config";
import { buildRoutes } from "@/routes/router";

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(buildRoutes(), {
    initialEntries: [path],
  });
  return render(
    <ThemeProvider defaultTheme="dark">
      <RouterProvider router={memoryRouter} />
    </ThemeProvider>,
  );
}

describe("RESQAI routes", () => {
  beforeEach(() => {
    window.localStorage.removeItem("hackathon-starter-theme");
  });

  it("registers the operations routes", () => {
    const paths = (buildRoutes()[0]?.children ?? []).map((route) =>
      route.index ? "/" : route.path,
    );

    expect(paths).toEqual([
      "/",
      "missions",
      "missions/:missionId",
      "ingestion",
      "vision",
      "geospatial",
      "damage",
      "planner",
      "agents",
      "reports",
      "settings",
      "*",
    ]);

    expect(navigationRoutes.map((route) => route.path)).toEqual([
      "/",
      "/missions",
      "/ingestion",
      "/vision",
      "/geospatial",
      "/damage",
      "/planner",
      "/agents",
      "/reports",
      "/settings",
    ]);
  });

  it("renders the not-found page for an unknown URL", async () => {
    renderAt("/no-such-page");
    expect(
      await screen.findByRole("heading", { name: /page not found/i }),
    ).toBeInTheDocument();
  });

  it("opens a demo mission from its direct URL", async () => {
    renderAt("/missions/demo-alpha");
    expect(
      await screen.findByRole("heading", { name: /sample mission alpha/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/not a detection/i)).toBeInTheDocument();
  });

  it("does not invent a mission for an unknown id", async () => {
    renderAt("/missions/missing-mission");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /not in the demo catalog/i,
    );
  });

  it("states that vision analysis has not run", async () => {
    renderAt("/vision");
    expect(
      await screen.findByRole("heading", { name: /vision analysis/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/confidence/i)).not.toBeInTheDocument();
  });
});

describe("UploadZone", () => {
  it("announces a rejected file type", async () => {
    render(
      <UploadZone
        id="uav-image-upload"
        kind="uav-image"
        title="UAV images"
        accept=".jpg"
        description="JPEG, PNG, WebP, or TIFF up to 25 MB."
      />,
    );

    const input = screen.getByLabelText(/uav images/i);
    const file = new File(["nope"], "frame.bmp", { type: "image/bmp" });
    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /not an accepted uav image type/i,
    );
    expect(screen.queryByText(/not analyzed/i)).not.toBeInTheDocument();
  });
});

