import base64
import json
import os
import tempfile
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from Core.User.files import BASE_DIR, list_files, save_file
except Exception:
    BASE_DIR = str((Path(__file__).resolve().parent.parent / "Storage").resolve())
    list_files = None
    save_file = None

if not Path(BASE_DIR).is_absolute():
    BASE_DIR = str((Path(__file__).resolve().parent.parent / BASE_DIR).resolve())

try:
    from Core.User.checklist import router as checklist_router
except Exception:
    checklist_router = None

app = FastAPI(title="Red Wire Inspection Server")

if checklist_router is not None:
    app.include_router(checklist_router)

# CORS for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _boxes_should_merge(a: dict, b: dict, gap: int = 28) -> bool:
    ax1, ay1, ax2, ay2 = a["x"], a["y"], a["x"] + a["w"], a["y"] + a["h"]
    bx1, by1, bx2, by2 = b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"]

    overlap_x = min(ax2, bx2) - max(ax1, bx1)
    overlap_y = min(ay2, by2) - max(ay1, by1)
    if overlap_x > 0 and overlap_y > 0:
        return True

    x_dist = max(0, max(ax1, bx1) - min(ax2, bx2))
    y_dist = max(0, max(ay1, by1) - min(ay2, by2))
    return x_dist <= gap and y_dist <= gap


def _merge_bboxes(boxes: list[dict], gap: int = 28) -> list[dict]:
    if not boxes:
        return []

    pending = boxes[:]
    merged = []

    while pending:
        current = pending.pop(0)
        changed = True

        while changed:
            changed = False
            i = 0
            while i < len(pending):
                candidate = pending[i]
                if _boxes_should_merge(current, candidate, gap=gap):
                    x1 = min(current["x"], candidate["x"])
                    y1 = min(current["y"], candidate["y"])
                    x2 = max(current["x"] + current["w"], candidate["x"] + candidate["w"])
                    y2 = max(current["y"] + current["h"], candidate["y"] + candidate["h"])
                    current = {"x": int(x1), "y": int(y1), "w": int(x2 - x1), "h": int(y2 - y1)}
                    pending.pop(i)
                    changed = True
                else:
                    i += 1

        merged.append(current)

    return merged


def _merge_wire_regions(regions: list[dict], gap: int = 28) -> list[dict]:
    if not regions:
        return []

    pending = regions[:]
    merged = []

    while pending:
        current = pending.pop(0)
        changed = True

        while changed:
            changed = False
            i = 0
            while i < len(pending):
                candidate = pending[i]
                current_box = {"x": current["x"], "y": current["y"], "w": current["w"], "h": current["h"]}
                candidate_box = {
                    "x": candidate["x"],
                    "y": candidate["y"],
                    "w": candidate["w"],
                    "h": candidate["h"],
                }

                if _boxes_should_merge(current_box, candidate_box, gap=gap):
                    points = np.array(current["contour"] + candidate["contour"], dtype=np.int32).reshape(-1, 1, 2)
                    hull = cv2.convexHull(points)
                    eps = 0.01 * cv2.arcLength(hull, True)
                    approx = cv2.approxPolyDP(hull, eps, True)
                    x, y, w, h = cv2.boundingRect(approx)

                    current = {
                        "x": int(x),
                        "y": int(y),
                        "w": int(w),
                        "h": int(h),
                        "contour": [[int(px), int(py)] for [[px, py]] in approx.tolist()],
                    }
                    pending.pop(i)
                    changed = True
                else:
                    i += 1

        merged.append(current)

    return merged


def _safe_photo_dir(project: str, building: str, room: str) -> Path:
    base = Path(BASE_DIR).resolve()
    photo_dir = (base / project / building / room / "photos").resolve()
    if not str(photo_dir).startswith(str(base)):
        raise HTTPException(status_code=400, detail="Invalid storage path")
    return photo_dir


def _safe_storage_dir(project: str, building: str, room: str, category: str) -> Path:
    base = Path(BASE_DIR).resolve()
    target = (base / project / building / room / category).resolve()
    if not str(target).startswith(str(base)):
        raise HTTPException(status_code=400, detail="Invalid storage path")
    target.mkdir(parents=True, exist_ok=True)
    return target


class TutorialStepPayload(BaseModel):
    step_index: int
    question: str
    rule: str
    answer: str
    is_correct: bool
    matched_groups: int
    required_groups: int
    total_groups: int
    photo_saved_as: str | None = None
    photo_path: str | None = None


class TutorialSubmitPayload(BaseModel):
    session_id: str
    project: str = "tutorial"
    building: str = "tutorial"
    room: str = "answers"
    steps: list[TutorialStepPayload]


def _safe_token(value: str, fallback: str = "ITEM") -> str:
    token = "".join(ch if ch.isalnum() else "_" for ch in (value or "")).strip("_")
    token = "_".join(part for part in token.split("_") if part)
    if not token:
        token = fallback
    return token.upper()


def _stamped_filename(label: str, ext: str) -> str:
    stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    return f"{_safe_token(label)}_{stamp}{ext}"


# ── Red-wire detection via HSV colour filtering ────────────────────────────

def detect_red(image_bytes: bytes, min_area: int = 300) -> dict:
    """
    Detect red-coloured regions in an image.

        Returns a dict with:
            - red_percent: percentage of pixels that are red
            - wire_shapes: list of contour-based wire regions with bbox + contour
            - bboxes: list of {x, y, w, h} for compatibility with older clients
            - annotated_b64: base64 JPEG of the image with contours drawn
    """
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image")

    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)

    # Red wraps around hue 0/180 – use two ranges then merge
    lower_red1 = np.array([0, 70, 50])
    upper_red1 = np.array([10, 255, 255])
    lower_red2 = np.array([170, 70, 50])
    upper_red2 = np.array([180, 255, 255])

    mask1 = cv2.inRange(hsv, lower_red1, upper_red1)
    mask2 = cv2.inRange(hsv, lower_red2, upper_red2)
    mask = cv2.bitwise_or(mask1, mask2)

    # Morphological clean-up and segment connection for long wire-like shapes.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    h_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (21, 3))
    v_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 21))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, h_kernel, iterations=1)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, v_kernel, iterations=1)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)

    total_pixels = mask.shape[0] * mask.shape[1]
    red_pixels = int(cv2.countNonZero(mask))
    red_percent = round((red_pixels / total_pixels) * 100, 2)

    # Find contours and build region objects
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    raw_regions = []
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < min_area:
            continue
        eps = 0.01 * cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, eps, True)
        x, y, w, h = cv2.boundingRect(approx)
        raw_regions.append(
            {
                "x": int(x),
                "y": int(y),
                "w": int(w),
                "h": int(h),
                "contour": [[int(px), int(py)] for [[px, py]] in approx.tolist()],
            }
        )

    wire_shapes = _merge_wire_regions(raw_regions, gap=28)
    bboxes = [{"x": r["x"], "y": r["y"], "w": r["w"], "h": r["h"]} for r in wire_shapes]
    annotated = img.copy()
    for region in wire_shapes:
        pts = np.array(region["contour"], dtype=np.int32).reshape(-1, 1, 2)
        x, y = region["x"], region["y"]
        cv2.polylines(annotated, [pts], True, (0, 255, 0), 2)
        cv2.putText(
            annotated, "RED WIRE", (x, y - 8),
            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2,
        )

    _, jpeg = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 85])
    annotated_b64 = base64.b64encode(jpeg.tobytes()).decode("ascii")

    return {
        "red_percent": red_percent,
        "wire_shapes": wire_shapes,
        "bboxes": bboxes,
        "annotated_b64": annotated_b64,
    }


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"ok": True}


@app.get("/api/health")
def api_health():
    return {"ok": True}


@app.post("/api/detect")
async def detect_red_wire(image: UploadFile = File(...)):
    """
    Accept an image, run red-wire detection, return results + annotated image.
    No session required — useful for live AR preview.
    """
    data = await image.read()
    try:
        result = detect_red(data)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return result


@app.post("/api/capture")
async def capture_screen(
    image: UploadFile = File(...),
    project: str = Form("CEC2026"),
    building: str = Form("BuildingA"),
    room: str = Form("Room1"),
    photo_label: str = Form("PICTURE"),
):
    """Capture current frame and store it via Core/User/files.py storage structure."""
    ext = Path(image.filename or "capture.jpg").suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png"}:
        ext = ".jpg"

    data = await image.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty image")

    try:
        photo_dir = _safe_storage_dir(project, building, room, "photos")
        saved_as = _stamped_filename(photo_label, ext)
        target_path = (photo_dir / saved_as).resolve()
        counter = 1
        while target_path.exists():
            base = saved_as[: -len(ext)]
            candidate = f"{base}_{counter}{ext}"
            target_path = (photo_dir / candidate).resolve()
            counter += 1

        if not str(target_path).startswith(str(photo_dir)):
            raise HTTPException(status_code=400, detail="Invalid filename")

        target_path.write_bytes(data)

        result = {
            "status": "success",
            "original_filename": image.filename or f"capture{ext}",
            "saved_as": target_path.name,
            "project": project,
            "building": building,
            "room": room,
            "category": "photos",
            "path": str(target_path),
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to store capture: {exc}")

    return {
        "ok": True,
        "project": project,
        "building": building,
        "room": room,
        "storage_mode": "direct-stamped",
        "fallback_reason": None,
        "storage": result,
    }


@app.get("/api/photos")
def list_room_photos(
    project: str = "CEC2026",
    building: str = "BuildingA",
    room: str = "Room1",
):
    if list_files is None:
        raise HTTPException(status_code=500, detail="Storage module unavailable")

    files = list_files(project, building, room, "photos")
    photos = [
        {
            "filename": filename,
            "url": f"/api/photos/file?project={project}&building={building}&room={room}&filename={filename}",
        }
        for filename in files
    ]
    return {"project": project, "building": building, "room": room, "photos": photos}


@app.get("/api/photos/file")
def get_room_photo(
    project: str,
    building: str,
    room: str,
    filename: str,
):
    photo_dir = _safe_photo_dir(project, building, room)
    safe_name = Path(filename).name
    photo_path = (photo_dir / safe_name).resolve()

    if not str(photo_path).startswith(str(photo_dir)):
        raise HTTPException(status_code=400, detail="Invalid filename")
    if not photo_path.exists() or not photo_path.is_file():
        raise HTTPException(status_code=404, detail="Photo not found")

    return FileResponse(photo_path)


@app.delete("/api/photos")
def delete_room_photo(
    project: str,
    building: str,
    room: str,
    filename: str,
):
    photo_dir = _safe_photo_dir(project, building, room)
    safe_name = Path(filename).name
    photo_path = (photo_dir / safe_name).resolve()

    if not str(photo_path).startswith(str(photo_dir)):
        raise HTTPException(status_code=400, detail="Invalid filename")
    if not photo_path.exists() or not photo_path.is_file():
        raise HTTPException(status_code=404, detail="Photo not found")

    try:
        os.remove(photo_path)
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Delete failed: {exc}")

    return {"ok": True, "deleted": safe_name}


@app.post("/api/tutorial/submit")
def submit_tutorial_answers(payload: TutorialSubmitPayload):
    target_dir = _safe_storage_dir(payload.project, payload.building, payload.room, "other")

    safe_session = "".join(ch for ch in payload.session_id if ch.isalnum() or ch in {"-", "_"}).strip("-")
    if not safe_session:
        safe_session = datetime.utcnow().strftime("tutorial-%Y%m%d-%H%M%S")

    doc = {
        "session_id": payload.session_id,
        "project": payload.project,
        "building": payload.building,
        "room": payload.room,
        "saved_at": datetime.utcnow().isoformat() + "Z",
        "steps": [step.model_dump() for step in payload.steps],
    }

    total_steps = len(payload.steps)
    correct_steps = sum(1 for step in payload.steps if step.is_correct)
    percent = round((correct_steps / total_steps) * 100, 2) if total_steps else 0.0

    score_doc = {
        "session_id": payload.session_id,
        "score": correct_steps,
        "total": total_steps,
        "percent": percent,
        "saved_at": doc["saved_at"],
        "steps": [
            {
                "step_index": step.step_index,
                "is_correct": step.is_correct,
                "matched_groups": step.matched_groups,
                "required_groups": step.required_groups,
                "total_groups": step.total_groups,
            }
            for step in payload.steps
        ],
    }

    dictation_lines = []
    for step in payload.steps:
        dictation_lines.append(f"Step {step.step_index}")
        dictation_lines.append(f"Question: {step.question}")
        dictation_lines.append(f"Rule: {step.rule}")
        dictation_lines.append(f"Answer: {step.answer}")
        dictation_lines.append("")

    try:
        session_path = (target_dir / "session.json").resolve()
        score_path = (target_dir / "score.json").resolve()
        dictation_path = (target_dir / "dictation.txt").resolve()

        for path in (session_path, score_path, dictation_path):
            if not str(path).startswith(str(target_dir)):
                raise HTTPException(status_code=400, detail="Invalid filename")

        session_path.write_text(json.dumps(doc, indent=2), encoding="utf-8")
        score_path.write_text(json.dumps(score_doc, indent=2), encoding="utf-8")
        dictation_path.write_text("\n".join(dictation_lines), encoding="utf-8")
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save tutorial answers: {exc}")

    return {
        "ok": True,
        "project": payload.project,
        "building": payload.building,
        "room": payload.room,
        "score": {"correct": correct_steps, "total": total_steps, "percent": percent},
        "saved": {
            "session": str(session_path),
            "score": str(score_path),
            "dictation": str(dictation_path),
        },
    }


# Mount static web frontend LAST so API routes take priority
WEB_DIR = Path(__file__).resolve().parent.parent / "web"
if WEB_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(WEB_DIR), html=True), name="web")
