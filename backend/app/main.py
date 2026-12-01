from __future__ import annotations

import logging
import re
import uuid
from functools import lru_cache
from pathlib import Path

import cv2
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("RESQAI")

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "storage" / "uploads"
ANNOTATED_DIR = BASE_DIR / "storage" / "annotated"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ANNOTATED_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 50 * 1024 * 1024

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".mp4",
    ".mov",
    ".webm",
}

IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

ALLOWED_CLASSES = {
    0: "person",
    1: "bicycle",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
}

# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="RESQAI Disaster Intelligence API",
    description="AI-powered disaster assessment and emergency response prototype.",
    version="0.2.0",
)

# --------------------------------------------------
# PRODUCTION CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://resqai-ly76xht5m-jaiakash-22.vercel.app",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------


@app.get("/")
async def root():
    return {
        "project": "RESQAI",
        "message": "Disaster Intelligence API is running",
        "version": "0.2.0",
    }


@app.get("/api/v1/health")
async def health():
    return {
        "success": True,
        "status": "healthy",
        "project": "RESQAI",
    }


@app.get("/api/v1/system/status")
async def system_status():
    return {
        "success": True,
        "api": "online",
        "ai_processing": "YOLO image detection available",
        "geospatial": "Not configured",
        "version": "0.2.0",
    }


# --------------------------------------------------
# FILE VALIDATION
# --------------------------------------------------


def validate_file_signature(data: bytes, extension: str) -> bool:

    if extension in {".jpg", ".jpeg"}:
        return data.startswith(b"\xff\xd8\xff")

    if extension == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")

    if extension == ".webp":
        return (
            len(data) >= 12
            and data[:4] == b"RIFF"
            and data[8:12] == b"WEBP"
        )

    if extension == ".mp4":
        return len(data) >= 12 and data[4:8] == b"ftyp"

    if extension == ".mov":
        return len(data) >= 12 and data[4:8] == b"ftyp"

    if extension == ".webm":
        return data.startswith(b"\x1a\x45\xdf\xa3")

    return False


def find_uploaded_file(file_id: str) -> Path:

    try:
        uuid.UUID(file_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID.",
        )

    for extension in IMAGE_EXTENSIONS:
        path = UPLOAD_DIR / f"{file_id}{extension}"

        if path.exists():
            return path

    raise HTTPException(
        status_code=404,
        detail="Uploaded image not found.",
    )


# --------------------------------------------------
# IMAGE AND VIDEO INGESTION
# --------------------------------------------------


@app.post("/api/v1/ingestion/upload")
async def upload_file(file: UploadFile = File(...)):

    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format.",
        )

    contents = await file.read(MAX_FILE_SIZE + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Empty file.",
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File exceeds the 50 MB limit.",
        )

    if not validate_file_signature(contents, extension):
        raise HTTPException(
            status_code=400,
            detail="Invalid file signature.",
        )

    file_id = str(uuid.uuid4())
    destination = UPLOAD_DIR / f"{file_id}{extension}"

    try:
        destination.write_bytes(contents)
    except OSError:
        logger.exception("File storage failed")
        raise HTTPException(
            status_code=500,
            detail="Unable to store uploaded file.",
        )

    return {
        "success": True,
        "file_id": file_id,
        "filename": filename,
        "format": extension.lstrip("."),
        "size_bytes": len(contents),
        "message": "File successfully ingested.",
        "processing_status": "uploaded_not_processed",
    }


# --------------------------------------------------
# YOLO MODEL
# --------------------------------------------------


@lru_cache(maxsize=1)
def get_yolo_model():

    from ultralytics import YOLO

    logger.info("Loading YOLO model...")

    model = YOLO("yolo11n.pt")

    logger.info("YOLO model loaded successfully")

    return model


# --------------------------------------------------
# YOLO IMAGE ANALYSIS
# --------------------------------------------------


@app.post("/api/v1/vision/analyze/{file_id}")
async def analyze_image(file_id: str):

    image_path = find_uploaded_file(file_id)

    image = cv2.imread(str(image_path))

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Unable to decode image.",
        )

    height, width = image.shape[:2]

    try:
        model = get_yolo_model()

        results = model.predict(
            source=image,
            conf=0.25,
            imgsz=640,
            verbose=False,
        )

    except Exception as error:
        logger.exception("YOLO inference failed")

        raise HTTPException(
            status_code=500,
            detail=f"AI inference failed: {str(error)[:250]}",
        )

    detections = []
    class_counts = {}

    for result in results:

        if result.boxes is None:
            continue

        for box in result.boxes:

            class_id = int(box.cls[0].item())

            if class_id not in ALLOWED_CLASSES:
                continue

            class_name = ALLOWED_CLASSES[class_id]
            confidence = float(box.conf[0].item())

            coordinates = (
                box.xyxy[0]
                .cpu()
                .numpy()
                .tolist()
            )

            x1, y1, x2, y2 = coordinates

            detections.append({
                "class_id": class_id,
                "class_name": class_name,
                "confidence": round(confidence, 4),
                "bbox": [
                    round(float(x1), 2),
                    round(float(y1), 2),
                    round(float(x2), 2),
                    round(float(y2), 2),
                ],
                "center": [
                    round(float((x1 + x2) / 2), 2),
                    round(float((y1 + y2) / 2), 2),
                ],
            })

            class_counts[class_name] = (
                class_counts.get(class_name, 0) + 1
            )

    annotated = results[0].plot()

    annotated_path = ANNOTATED_DIR / f"{file_id}.jpg"

    success = cv2.imwrite(
        str(annotated_path),
        annotated,
    )

    if not success:
        raise HTTPException(
            status_code=500,
            detail="Unable to save annotated image.",
        )

    return {
        "success": True,
        "file_id": file_id,
        "analysis_status": "completed",
        "model": "yolo11n.pt",
        "image_width": width,
        "image_height": height,
        "total_detections": len(detections),
        "class_counts": class_counts,
        "detections": detections,
        "annotated_image_url": (
            f"/api/v1/vision/annotated/{file_id}"
        ),
        "limitations": [
            "Pretrained COCO model is not disaster-specific.",
            "Structural building damage assessment is not implemented.",
            "Verified geographic coordinates are not generated.",
            "Human verification is required before emergency decisions.",
        ],
    }


# --------------------------------------------------
# ANNOTATED IMAGE DELIVERY
# --------------------------------------------------


@app.get("/api/v1/vision/annotated/{file_id}")
async def get_annotated_image(file_id: str):

    try:
        uuid.UUID(file_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID.",
        )

    image_path = ANNOTATED_DIR / f"{file_id}.jpg"

    if not image_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Annotated image not found.",
        )

    return FileResponse(
        image_path,
        media_type="image/jpeg",
    )