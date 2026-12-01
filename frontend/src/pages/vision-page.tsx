import React from "react";
import { env } from "@/lib/env";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";

interface UploadResponse {
  success: boolean;
  file_id: string;
  filename: string;
  format: string;
  size_bytes: number;
  message: string;
  processing_status: string;
}

interface Detection {
  class_id: number;
  class_name: string;
  confidence: number;
  bbox: number[];
  center?: number[];
}

interface AnalysisResponse {
  success: boolean;
  file_id: string;
  analysis_status: string;
  model: string;
  image_width: number;
  image_height: number;
  total_detections: number;
  class_counts: Record<string, number>;
  detections: Detection[];
  annotated_image_url: string;
  limitations?: string[];
}

export function VisionPage() {
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState("");
  const [fileId, setFileId] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [result, setResult] = React.useState<AnalysisResponse | null>(null);
  const [error, setError] = React.useState("");

  const apiBase = env.apiBaseUrl.replace(/\/$/, "");

  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;

    setError("");
    setResult(null);
    setFileId("");

    if (!selectedFile) {
      setFile(null);
      setPreviewUrl("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Unsupported file. Please select JPG, PNG or WEBP.");
      event.target.value = "";
      setFile(null);
      setPreviewUrl("");
      return;
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      setError("Image size must be below 25 MB.");
      event.target.value = "";
      setFile(null);
      setPreviewUrl("");
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  async function uploadImage() {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setUploading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${apiBase}/v1/ingestion/upload`, {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as UploadResponse & {
        detail?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.detail || data.message || "Image upload failed.");
      }

      setFileId(data.file_id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload the image.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function analyzeImage() {
    if (!fileId) {
      setError("Upload the image before starting analysis.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${apiBase}/v1/vision/analyze/${encodeURIComponent(fileId)}`,
        { method: "POST" },
      );

      const data = (await response.json()) as AnalysisResponse & {
        detail?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Vision analysis failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to analyze this image.",
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function resetAnalysis() {
    setFile(null);
    setFileId("");
    setResult(null);
    setError("");
    setPreviewUrl("");
  }

  const annotatedImageUrl = result
    ? `${apiBase}/v1/vision/annotated/${encodeURIComponent(result.file_id)}`
    : "";

  return (
    <PageFrame
      title="Vision analysis"
      lede="Upload disaster imagery and run computer-vision detection using the connected YOLO model."
    >
      <div className="space-y-6">
        <section className="rounded-xl border bg-card p-5">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Image ingestion</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Supported formats: JPG, PNG and WEBP. Maximum size: 25 MB.
            </p>
          </div>

          <label
            htmlFor="vision-image"
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition hover:bg-muted/40"
          >
            <span className="text-sm font-semibold">
              Select disaster image
            </span>
            <span className="mt-2 text-xs text-muted-foreground">
              Click here to browse your device
            </span>
            <input
              id="vision-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {file && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/40 p-3">
              <div>
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              <Button variant="outline" onClick={resetAnalysis}>
                Remove image
              </Button>
            </div>
          )}

          {previewUrl && (
            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">Image preview</h3>
              <img
                src={previewUrl}
                alt="Selected disaster imagery preview"
                className="max-h-96 w-full rounded-lg border object-contain"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={uploadImage}
              disabled={!file || uploading || analyzing}
            >
              {uploading ? "Uploading..." : "1. Upload image"}
            </Button>

            <Button
              onClick={analyzeImage}
              disabled={!fileId || analyzing || uploading}
              variant="secondary"
            >
              {analyzing ? "Analyzing..." : "2. Run YOLO analysis"}
            </Button>
          </div>

          {fileId && (
            <p className="mt-4 break-all text-xs text-muted-foreground">
              Backend file ID: {fileId}
            </p>
          )}
        </section>

        {result && (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Metric label="Total detections" value={result.total_detections} />
              <Metric label="Image width" value={`${result.image_width}px`} />
              <Metric label="Image height" value={`${result.image_height}px`} />
              <Metric label="Model" value={result.model} />
            </section>

            <section className="rounded-xl border bg-card p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">
                    Annotated image
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    YOLO detection output from the backend.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
                  Analysis completed
                </span>
              </div>

              <img
                src={annotatedImageUrl}
                alt="Image annotated with YOLO object detections"
                className="max-h-[600px] w-full rounded-lg border bg-muted/20 object-contain"
              />
            </section>

            <section className="rounded-xl border bg-card p-5">
              <h2 className="mb-4 text-lg font-semibold">Detection summary</h2>

              {Object.keys(result.class_counts).length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {Object.entries(result.class_counts).map(([name, count]) => (
                    <div
                      key={name}
                      className="rounded-lg bg-muted/40 p-4"
                    >
                      <p className="text-sm text-muted-foreground">{name}</p>
                      <p className="mt-1 text-2xl font-semibold">{count}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No supported objects were detected in this image.
                </p>
              )}
            </section>

            <section className="rounded-xl border bg-card p-5">
              <h2 className="mb-4 text-lg font-semibold">
                Detection details
              </h2>

              {result.detections.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-muted-foreground">
                        <th className="p-3">Object</th>
                        <th className="p-3">Confidence</th>
                        <th className="p-3">Bounding box</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.detections.map((detection, index) => (
                        <tr
                          key={`${detection.class_id}-${index}`}
                          className="border-b last:border-0"
                        >
                          <td className="p-3 font-medium">
                            {detection.class_name}
                          </td>
                          <td className="p-3">
                            {(detection.confidence * 100).toFixed(1)}%
                          </td>
                          <td className="p-3">
                            {detection.bbox
                              .map((value) => Math.round(value))
                              .join(", ")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No detections available to display.
                </p>
              )}
            </section>

            <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
              <h2 className="font-semibold">Model limitations</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                {(result.limitations ?? [
                  "The pretrained COCO model is not specifically trained for disaster assessment.",
                  "This model does not assess structural building damage.",
                  "Image detections do not provide verified geographic coordinates.",
                  "Human verification is required before emergency decisions.",
                ]).map((limitation, index) => (
                  <li key={index}>{limitation}</li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </PageFrame>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 break-words text-xl font-semibold">{value}</p>
    </div>
  );
}