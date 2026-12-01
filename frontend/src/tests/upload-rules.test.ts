import { describe, expect, it } from "vitest";
import {
  assessUpload,
  kindForVectorFile,
  validateUpload,
} from "@/lib/upload-rules";

const MB = 1024 * 1024;

describe("upload rules", () => {
  it("rejects the wrong UAV image type and an oversized image", () => {
    expect(assessUpload("uav-image", { name: "frame.bmp", size: 1200 }).ok).toBe(
      false,
    );

    const oversized = assessUpload("uav-image", {
      name: "frame.jpg",
      size: 25 * MB + 1,
    });
    expect(oversized.ok).toBe(false);
    if (!oversized.ok) {
      expect(oversized.message).toMatch(/limit/i);
    }
  });

  it("accepts an in-limit UAV image without claiming it was analyzed", () => {
    expect(
      assessUpload("uav-image", { name: "frame.JPEG", size: 25 * MB }),
    ).toEqual({ ok: true });
  });

  it("rejects an oversized UAV video and accepts a small mov", () => {
    expect(
      assessUpload("uav-video", { name: "pass.webm", size: 200 * MB + 1 }).ok,
    ).toBe(false);
    expect(
      assessUpload("uav-video", { name: "pass.mov", size: 1024 }).ok,
    ).toBe(true);
  });

  it("accepts a geotiff extension without reading georeferencing", () => {
    expect(
      assessUpload("satellite", { name: "scene.geotiff", size: 2048 }),
    ).toEqual({ ok: true });
    expect(
      assessUpload("satellite", { name: "scene.tif", size: 50 * MB + 1 }).ok,
    ).toBe(false);
  });

  it("requires a GeoJSON type and a CSV header", () => {
    expect(
      assessUpload("geojson", {
        name: "area.json",
        size: 40,
        text: JSON.stringify({ type: "FeatureCollection", features: [] }),
      }),
    ).toEqual({ ok: true });

    const notGeo = assessUpload("geojson", {
      name: "notes.json",
      size: 20,
      text: JSON.stringify({ note: "hello" }),
    });
    expect(notGeo.ok).toBe(false);

    expect(
      assessUpload("csv", { name: "zones.csv", size: 16, text: "name,zone\n" }),
    ).toEqual({ ok: true });
    expect(
      assessUpload("csv", { name: "empty.csv", size: 2, text: "\n" }).ok,
    ).toBe(false);
  });

  it("routes vector files by extension", () => {
    expect(kindForVectorFile("area.GEOJSON")).toBe("geojson");
    expect(kindForVectorFile("table.csv")).toBe("csv");
    expect(kindForVectorFile("photo.jpg")).toBeNull();
  });

  it("reads GeoJSON text from a File", async () => {
    const file = new File(
      [JSON.stringify({ type: "Feature", properties: {}, geometry: null })],
      "one.geojson",
      { type: "application/geo+json" },
    );
    await expect(validateUpload("geojson", file)).resolves.toEqual({ ok: true });
  });
});
