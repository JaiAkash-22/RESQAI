/**
 * Client-side type and size checks for the ingestion page.
 * Passing a check only means the file may be held in memory.
 * It is not an upload, a virus scan, an image parse, or a georeference test.
 */

export type UploadKind =
  | "uav-image"
  | "uav-video"
  | "satellite"
  | "geojson"
  | "csv";

const MB = 1024 * 1024;

interface UploadRule {
  label: string;
  extensions: readonly string[];
  maxBytes: number;
  accept: string;
}

const rules: Record<UploadKind, UploadRule> = {
  "uav-image": {
    label: "UAV image",
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"],
    maxBytes: 25 * MB,
    accept:
      "image/jpeg,image/png,image/webp,image/tiff,.jpg,.jpeg,.png,.webp,.tif,.tiff",
  },
  "uav-video": {
    label: "UAV video",
    extensions: [".mp4", ".webm", ".mov"],
    maxBytes: 200 * MB,
    accept: "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov",
  },
  satellite: {
    label: "satellite image",
    extensions: [".jpg", ".jpeg", ".png", ".tif", ".tiff", ".geotiff"],
    maxBytes: 50 * MB,
    accept: "image/jpeg,image/png,image/tiff,.jpg,.jpeg,.png,.tif,.tiff,.geotiff",
  },
  geojson: {
    label: "GeoJSON",
    extensions: [".geojson", ".json"],
    maxBytes: 10 * MB,
    accept: ".geojson,.json,application/geo+json,application/json",
  },
  csv: {
    label: "CSV",
    extensions: [".csv"],
    maxBytes: 10 * MB,
    accept: ".csv,text/csv",
  },
};

const geoJsonTypes = new Set([
  "Feature",
  "FeatureCollection",
  "Point",
  "MultiPoint",
  "LineString",
  "MultiLineString",
  "Polygon",
  "MultiPolygon",
  "GeometryCollection",
]);

export type UploadAssessment =
  | { ok: true }
  | { ok: false; message: string };

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return "";
  return name.slice(dot).toLowerCase();
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB"] as const;
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const digits = value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}

export function uploadAccept(kind: UploadKind | "vector"): string {
  if (kind === "vector") {
    return `${rules.geojson.accept},${rules.csv.accept}`;
  }
  return rules[kind].accept;
}

export function maxBytesFor(kind: UploadKind): number {
  return rules[kind].maxBytes;
}

/** GeoJSON and CSV share one ingestion zone. Other extensions are rejected. */
export function kindForVectorFile(name: string): "geojson" | "csv" | null {
  const extension = fileExtension(name);
  if (extension === ".csv") return "csv";
  if (extension === ".geojson" || extension === ".json") return "geojson";
  return null;
}

export function assessUpload(
  kind: UploadKind,
  file: { name: string; size: number; text?: string },
): UploadAssessment {
  const rule = rules[kind];
  const extension = fileExtension(file.name);

  if (!rule.extensions.includes(extension)) {
    return {
      ok: false,
      message: `${file.name} is not an accepted ${rule.label} type. Allowed: ${rule.extensions.join(", ")}.`,
    };
  }

  if (file.size <= 0) {
    return { ok: false, message: `${file.name} is empty.` };
  }

  if (file.size > rule.maxBytes) {
    return {
      ok: false,
      message: `${file.name} is ${formatBytes(file.size)}. The limit for a ${rule.label} is ${formatBytes(rule.maxBytes)}.`,
    };
  }

  if (kind === "geojson") {
    return assessGeoJson(file.name, file.text ?? "");
  }

  if (kind === "csv") {
    return assessCsv(file.name, file.text ?? "");
  }

  return { ok: true };
}

export async function validateUpload(
  kind: UploadKind,
  file: File,
): Promise<UploadAssessment> {
  let text: string | undefined;
  if (kind === "geojson" || kind === "csv") {
    text = await file.text();
  }
  return assessUpload(kind, { name: file.name, size: file.size, text });
}

function assessGeoJson(name: string, text: string): UploadAssessment {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, message: `${name} is not valid JSON.` };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, message: `${name} is not a GeoJSON object.` };
  }

  const type = "type" in parsed ? parsed.type : undefined;
  if (typeof type !== "string" || !geoJsonTypes.has(type)) {
    return {
      ok: false,
      message: `${name} must include a GeoJSON type such as Feature or FeatureCollection. Parsing does not check coordinates or projection.`,
    };
  }

  return { ok: true };
}

function assessCsv(name: string, text: string): UploadAssessment {
  const withoutBom = text.replace(/^\uFEFF/, "");
  const header = withoutBom
    .split(/\r?\n/)
    .find((row) => row.trim().length > 0);

  if (!header) {
    return { ok: false, message: `${name} has no header row.` };
  }

  const cells = header.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
  if (cells.every((cell) => cell.length === 0)) {
    return { ok: false, message: `${name} has an empty header row.` };
  }

  return { ok: true };
}
