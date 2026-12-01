import { UploadZone } from "@/components/operations/upload-zone";
import { PageFrame } from "@/components/layout/page-frame";
import { uploadAccept } from "@/lib/upload-rules";

export function IngestionPage() {
  return (
    <PageFrame
      title="Data ingestion"
      lede="Add local files for a future pipeline. This page checks type and size, then keeps accepted files in memory. It does not upload or analyze them."
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <UploadZone
          id="uav-image-upload"
          kind="uav-image"
          title="UAV images"
          accept={uploadAccept("uav-image")}
          description="JPEG, PNG, WebP, or TIFF up to 25 MB. Choose files or drop them here. Accepted files stay in this browser session."
        />
        <UploadZone
          id="uav-video-upload"
          kind="uav-video"
          title="UAV video"
          accept={uploadAccept("uav-video")}
          description="MP4, WebM, or MOV up to 200 MB. Nothing is transcribed or scanned."
        />
        <UploadZone
          id="satellite-upload"
          kind="satellite"
          title="Satellite images"
          accept={uploadAccept("satellite")}
          description="JPEG, PNG, TIFF, or GeoTIFF up to 50 MB. A GeoTIFF extension is a file-type check only. It does not read coordinates and does not confirm georeferencing."
        />
        <UploadZone
          id="vector-upload"
          kind="vector"
          title="GeoJSON and CSV"
          accept={uploadAccept("vector")}
          description="GeoJSON (.geojson, .json) or CSV up to 10 MB. JSON must include a GeoJSON type. CSV must include a header row. Geometry is not projected or measured."
        />
      </div>
    </PageFrame>
  );
}
