# RESQAI
### Intelligent Disaster Intelligence & Emergency Response Platform

RESQAI is an AI-assisted disaster assessment prototype designed to
support emergency response through image ingestion, object detection
and future geospatial intelligence integration.

## Core Features
- Disaster image upload
- YOLO-based object detection
- Annotated image generation
- Detection confidence and object summaries
- FastAPI backend
- React + TypeScript frontend

## Technology Stack
- React, TypeScript, Vite
- Tailwind CSS
- Python, FastAPI
- Ultralytics YOLO
- OpenCV

## Architecture
Image Upload → FastAPI → YOLO Inference → Detection Results
→ Annotated Image → RESQAI Dashboard

## Current Limitations
- COCO pretrained YOLO model is not disaster-specific.
- Structural damage assessment is not implemented.
- Verified GNSS georeferencing is not implemented.
- Operational emergency recommendations require further validation.
- Human verification is essential.

## Run Locally

### Backend
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

### Frontend
cd frontend
npm install
npm run dev

## Project Status
Working prototype. Some advanced disaster intelligence
and geospatial capabilities remain future work.