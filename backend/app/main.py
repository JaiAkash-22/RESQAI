from pathlib import Path
from uuid import UUID, uuid4
from functools import lru_cache

import cv2
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

APP_DIR = Path(__file__).resolve().parent
BACKEND_DIR = APP_DIR.parent

UPLOAD_DIR = BACKEND_DIR / "storage" / "uploads"
ANNOTATED_DIR = BACKEND_DIR / "storage" / "annotated"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ANNOTATED_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 50 * 1024 * 1024

ALLOWED_FORMATS = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
}

MODEL_NAME = "yolo11n.pt"

# COCO classes relevant to initial disaster assessment.
RELEVANT_CLASSES = {
    0: "person",
    1: "bicycle",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
}

app = FastAPI(
    title="RESQAI API",
    description="Disaster Intelligence and Emergency Response Platform",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def validate_file_signature(extension: str, header: bytes) -> bool:
    if extension in {".jpg", ".jpeg"}:
        return header.startswith(b"\xff\xd8\xff")

    if extension == ".png":
        return header.startswith(b"\x89PNG\r\n\x1a\n")

    if extension == ".webp":
        return (
            header.startswith(b"RIFF")
            and header[8:12] == b"WEBP"
        )

    if extension in {".mp4", ".mov"}:
        return len(header) >= 8 and header[4:8] == b"ftyp"

    if extension == ".webm":
        return header.startswith(b"\x1a\x45\xdf\xa3")

    return False


@lru_cache(maxsize=1)
def get_yolo_model():
    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="YOLO dependencies are not installed.",
        ) from exc

    try:
        return YOLO(MODEL_NAME)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Could not load YOLO model: {exc}",
        ) from exc


def find_uploaded_file(file_id: str) -> Path:
    try:
        validated_id = str(UUID(file_id))
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID.",
        ) from exc

    for extension in [".jpg", ".jpeg", ".png", ".webp"]:
        candidate = UPLOAD_DIR / f"{validated_id}{extension}"

        if candidate.is_file():
            return candidate

    raise HTTPException(
        status_code=404,
        detail="Uploaded image not found. Check the file ID.",
    )


@app.get("/")
async def root():
    return {
        "project": "RESQAI",
        "message": "Disaster Intelligence API is running",
        "version": "0.2.0",
    }


@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "RESQAI Backend",
    }


@app.get("/api/v1/system/status")
async def system_status():
    return {
        "backend": "online",
        "upload_service": "ready",
        "ai_processing": "YOLO image detection available",
        "geospatial_engine": "not_configured",
        "environment": "development",
    }


@app.post("/api/v1/ingestion/upload")
async def upload_disaster_file(file: UploadFile = File(...)):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_FORMATS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported file format.",
        )

    file_id = str(uuid4())
    destination = UPLOAD_DIR / f"{file_id}{extension}"

    total_size = 0
    header = bytearray()

    try:
        with destination.open("wb") as output:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File exceeds the 50 MB upload limit.",
                    )

                if len(header) < 16:
                    header.extend(chunk[:16 - len(header)])

                output.write(chunk)

        if not validate_file_signature(extension, bytes(header)):
            raise HTTPException(
                status_code=415,
                detail="File content does not match its extension.",
            )

        return {
            "success": True,
            "file_id": file_id,
            "filename": file.filename,
            "format": extension.lstrip("."),
            "size_bytes": total_size,
            "message": "File successfully ingested.",
            "processing_status": "uploaded_not_processed",
        }

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()


@app.post("/api/v1/vision/analyze/{file_id}")
async def analyze_disaster_image(file_id: str):
    image_path = find_uploaded_file(file_id)

    image = cv2.imread(str(image_path))

    if image is None:
        raise HTTPException(
            status_code=422,
            detail="Image could not be decoded.",
        )

    height, width = image.shape[:2]

    model = get_yolo_model()

    try:
        results = model.predict(
            source=image,
            conf=0.25,
            imgsz=640,
            verbose=False,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Image analysis failed: {exc}",
        ) from exc

    result = results[0]
    detections = []

    if result.boxes is not None:
        for box in result.boxes:
            class_id = int(box.cls.item())

            if class_id not in RELEVANT_CLASSES:
                continue

            confidence = float(box.conf.item())

            x1, y1, x2, y2 = [
                round(float(value), 2)
                for value in box.xyxy[0].tolist()
            ]

            detections.append({
                "class": RELEVANT_CLASSES[class_id],
                "class_id": class_id,
                "confidence": round(confidence, 4),
                "bounding_box": {
                    "x1": x1,
                    "y1": y1,
                    "x2": x2,
                    "y2": y2,
                },
                "center": {
                    "x": round((x1 + x2) / 2, 2),
                    "y": round((y1 + y2) / 2, 2),
                },
            })

    annotated_image = result.plot()

    annotated_path = ANNOTATED_DIR / f"{file_id}.jpg"

    saved = cv2.imwrite(
        str(annotated_path),
        annotated_image,
    )

    if not saved:
        raise HTTPException(
            status_code=500,
            detail="Could not save annotated image.",
        )

    class_counts = {}

    for detection in detections:
        label = detection["class"]
        class_counts[label] = class_counts.get(label, 0) + 1

    return {
        "success": True,
        "file_id": file_id,
        "analysis_status": "completed",
        "model": MODEL_NAME,
        "image_dimensions": {
            "width": width,
            "height": height,
        },
        "total_detections": len(detections),
        "class_counts": class_counts,
        "detections": detections,
        "annotated_image_url": (
            f"/api/v1/vision/annotated/{file_id}"
        ),
        "limitations": [
            "Pretrained COCO model; not disaster-specific.",
            "Building damage and structural integrity are not assessed.",
            "Detections are not georeferenced.",
        ],
    }


@app.get("/api/v1/vision/annotated/{file_id}")
async def get_annotated_image(file_id: str):
    try:
        validated_id = str(UUID(file_id))
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID.",
        ) from exc

    image_path = ANNOTATED_DIR / f"{validated_id}.jpg"

    if not image_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Annotated image not found.",
        )

    return FileResponse(
        image_path,
        media_type="image/jpeg",
        filename=f"resqai-{validated_id}.jpg",
    )