import * as React from "react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/operations/loading-state";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api-client";
import {
  formatBytes,
  kindForVectorFile,
  validateUpload,
  type UploadKind,
} from "@/lib/upload-rules";

interface UploadResponse {
  success: boolean;
  file_id: string;
  filename: string;
  format: string;
  size_bytes: number;
  message: string;
  processing_status: string;
}

interface ReceivedFile {
  id: string;
  name: string;
  sizeLabel: string;
  status: string;
}

interface UploadZoneProps {
  id: string;
  title: string;
  description: string;
  accept: string;
  kind: UploadKind | "vector";
}

export function UploadZone({
  id,
  title,
  description,
  accept,
  kind,
}: UploadZoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const [dragOver, setDragOver] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [received, setReceived] = React.useState<ReceivedFile[]>([]);
  const [errors, setErrors] = React.useState<string[]>([]);

  const takeFiles = async (list: FileList | readonly File[]) => {
    const files = Array.from(list);

    if (!files.length || busy) return;

    setBusy(true);
    setErrors([]);

    const nextErrors: string[] = [];

    try {
      for (const file of files) {
        const resolved =
          kind === "vector" ? kindForVectorFile(file.name) : kind;

        if (!resolved) {
          nextErrors.push(
            `${file.name}: Unsupported file type for this upload zone.`,
          );
          continue;
        }

        const validation = await validateUpload(resolved, file);

        if (!validation.ok) {
          nextErrors.push(validation.message);
          continue;
        }

        const supportedFormats = [
          ".jpg",
          ".jpeg",
          ".png",
          ".webp",
          ".mp4",
          ".mov",
          ".webm",
        ];

        const extension = file.name
          .slice(file.name.lastIndexOf("."))
          .toLowerCase();

        if (!supportedFormats.includes(extension)) {
          nextErrors.push(
            `${file.name}: This format is not supported by the backend yet.`,
          );
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
          // env.apiBaseUrl already adds the /api prefix.
          const response = await apiRequest<UploadResponse>(
            "/v1/ingestion/upload",
            {
              method: "POST",
              body: formData,
              timeoutMs: 120000,
            },
          );

          if (!response.success) {
            nextErrors.push(`${file.name}: Upload was not confirmed.`);
            continue;
          }

          setReceived((current) => [
            ...current,
            {
              id: response.file_id,
              name: response.filename,
              sizeLabel: formatBytes(response.size_bytes),
              status: response.processing_status,
            },
          ]);
        } catch (error) {
          nextErrors.push(
            `${file.name}: ${
              error instanceof Error ? error.message : "Upload failed."
            }`,
          );
        }
      }
    } finally {
      setBusy(false);
      setErrors(nextErrors);
    }
  };

  return (
    <section
      className={cn(
        "rounded-xl border border-dashed bg-card p-4 shadow-xs",
        dragOver && "border-primary bg-primary/5",
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragOver(false);

        if (event.dataTransfer.files.length > 0 && !busy) {
          void takeFiles(event.dataTransfer.files);
        }
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight">
            {title}
          </h2>

          <p
            id={hintId}
            className="text-sm leading-6 text-muted-foreground"
          >
            {description}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {busy ? "Uploading..." : "Choose files"}
        </Button>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={accept}
        aria-label={title}
        aria-invalid={errors.length > 0}
        aria-describedby={
          errors.length > 0 ? `${hintId} ${errorId}` : hintId
        }
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          if (event.target.files?.length) {
            void takeFiles(event.target.files);
          }

          event.target.value = "";
        }}
      />

      {busy && (
        <div className="mt-4">
          <LoadingState
            title="Uploading files"
            description="Validating and transferring files to the RESQAI backend."
          />
        </div>
      )}

      {errors.length > 0 && (
        <ul
          id={errorId}
          role="alert"
          className="mt-4 space-y-1 text-sm text-destructive"
        >
          {errors.map((error, index) => (
            <li key={`${index}-${error}`}>{error}</li>
          ))}
        </ul>
      )}

      {received.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="text-sm font-semibold text-primary">
            Successfully uploaded
          </h3>

          <ul className="space-y-2 text-sm">
            {received.map((file) => (
              <li
                key={file.id}
                className="rounded-md border bg-background px-3 py-3"
              >
                <p className="font-medium">{file.name}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Size: {file.sizeLabel}
                </p>

                <p className="mt-1 break-all text-xs text-muted-foreground">
                  File ID: {file.id}
                </p>

                <p className="mt-1 text-xs text-primary">
                  Status: {file.status}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}