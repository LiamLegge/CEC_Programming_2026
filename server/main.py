import base64
import json
import mimetypes
import os
import re
import tempfile
from datetime import datetime
from pathlib import Path

try:
    import cv2
    _cv2_import_error = ""
except Exception as _cv2_exc:
    cv2 = None
    _cv2_import_error = str(_cv2_exc)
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


class ProjectCreatePayload(BaseModel):
    name: str


def _safe_token(value: str, fallback: str = "ITEM") -> str:
    token = "".join(ch if ch.isalnum() else "_" for ch in (value or "")).strip("_")
    token = "_".join(part for part in token.split("_") if part)
    if not token:
        token = fallback
    return token.upper()


def _stamped_filename(label: str, ext: str) -> str:
    stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    return f"{_safe_token(label)}_{stamp}{ext}"


def _storage_root() -> Path:
    return Path(BASE_DIR).resolve()


def _project_path(project: str) -> Path:
    root = _storage_root()
    path = (root / project).resolve()
    if not str(path).startswith(str(root)):
        raise HTTPException(status_code=400, detail="Invalid project path")
    return path


def _safe_name(value: str, fallback: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_. -]+", "_", (value or "").strip())
    cleaned = cleaned.strip(" ._")
    return cleaned or fallback


def _project_buildings(project: str) -> list[str]:
    path = _project_path(project)
    if not path.exists() or not path.is_dir():
        return []
    return sorted([p.name for p in path.iterdir() if p.is_dir()])


def _project_rooms(project: str, building: str | None = None) -> list[str]:
    rooms: set[str] = set()
    building_names = [building] if building else _project_buildings(project)
    for building_name in building_names:
        if not building_name:
            continue
        building_path = (_project_path(project) / building_name).resolve()
        if not str(building_path).startswith(str(_project_path(project))):
            continue
        for room_dir in building_path.iterdir() if building_path.exists() else []:
            if room_dir.is_dir():
                rooms.add(room_dir.name)
    return sorted(rooms)


def _list_project_files(project: str, room: str, building: str | None = None) -> list[str]:
    files: set[str] = set()
    building_names = [building] if building else _project_buildings(project)
    for building_name in building_names:
        if not building_name:
            continue
        room_path = (_project_path(project) / building_name / room).resolve()
        if not str(room_path).startswith(str(_project_path(project))):
            continue
        if not room_path.exists() or not room_path.is_dir():
            continue

        for category_dir in room_path.iterdir():
            if not category_dir.is_dir():
                continue
            for file_path in category_dir.iterdir():
                if file_path.is_file():
                    files.add(file_path.name)

    return sorted(files)


def _find_project_file(project: str, room: str, filename: str, building: str | None = None) -> Path | None:
    safe_name = Path(filename).name
    project_root = _project_path(project)

    building_names = [building] if building else _project_buildings(project)

    for building_name in building_names:
        if not building_name:
            continue
        room_path = (project_root / building_name / room).resolve()
        if not str(room_path).startswith(str(project_root)):
            continue
        if not room_path.exists() or not room_path.is_dir():
            continue

        for category_dir in room_path.iterdir():
            if not category_dir.is_dir():
                continue
            candidate = (category_dir / safe_name).resolve()
            if not str(candidate).startswith(str(project_root)):
                continue
            if candidate.exists() and candidate.is_file():
                return candidate

    return None


# ── Red-wire detection via HSV colour filtering ────────────────────────────
# AI-assisted note: this CV pipeline started from an AI-generated draft and was
# then tuned in-project (thresholding/morphology/shape merge) to fit demo data.

def detect_red(image_bytes: bytes, min_area: int = 300) -> dict:
    """
    Detect red-coloured regions in an image.

        Returns a dict with:
            - red_percent: percentage of pixels that are red
            - wire_shapes: list of contour-based wire regions with bbox + contour
            - bboxes: list of {x, y, w, h} for compatibility with older clients
            - annotated_b64: base64 JPEG of the image with contours drawn
    """
    if cv2 is None:
        raise RuntimeError(f"OpenCV unavailable: {_cv2_import_error or 'cv2 import failed'}")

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


@app.get("/api/projects")
def api_list_projects():
    root = _storage_root()
    if not root.exists() or not root.is_dir():
        return {"projects": []}

    projects = sorted([p.name for p in root.iterdir() if p.is_dir()])
    return {"projects": projects}


@app.post("/api/projects")
def api_create_project(payload: ProjectCreatePayload):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Project name is required")

    safe_name = "".join(ch if ch.isalnum() or ch in {"-", "_"} else "_" for ch in name).strip("_")
    if not safe_name:
        raise HTTPException(status_code=400, detail="Project name is invalid")

    path = _project_path(safe_name)
    path.mkdir(parents=True, exist_ok=True)
    return {"ok": True, "name": safe_name, "path": str(path)}


@app.post("/api/projects/setup")
async def api_setup_project(
    name: str = Form(...),
    building: str = Form("BuildingA"),
    rooms: str = Form("[]"),
    checklists: str = Form("{}"),
    blueprint: UploadFile | None = File(None),
):
    project_name = _safe_name(name, "Project")
    building_name = _safe_name(building, "BuildingA")

    try:
        rooms_raw = json.loads(rooms)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid rooms JSON: {exc}") from exc

    if not isinstance(rooms_raw, list):
        raise HTTPException(status_code=400, detail="rooms must be a JSON array")

    normalized_rooms: list[str] = []
    seen: set[str] = set()
    for room in rooms_raw:
        if not isinstance(room, str):
            continue
        room_name = _safe_name(room, "")
        if not room_name:
            continue
        room_key = room_name.lower()
        if room_key in seen:
            continue
        seen.add(room_key)
        normalized_rooms.append(room_name)

    if not normalized_rooms:
        raise HTTPException(status_code=400, detail="At least one valid room is required")

    try:
        checklist_map = json.loads(checklists)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid checklists JSON: {exc}") from exc

    if not isinstance(checklist_map, dict):
        raise HTTPException(status_code=400, detail="checklists must be a JSON object")

    project_root = _project_path(project_name)
    created_project = not project_root.exists()
    building_root = (project_root / building_name).resolve()
    if not str(building_root).startswith(str(project_root)):
        raise HTTPException(status_code=400, detail="Invalid building path")
    building_root.mkdir(parents=True, exist_ok=True)

    if blueprint and blueprint.filename:
        ext = Path(blueprint.filename).suffix or ".bin"
        file_label = _safe_name(Path(blueprint.filename).stem, "blueprint")
        blueprints_dir = (building_root / "Blueprint").resolve()
        if not str(blueprints_dir).startswith(str(project_root)):
            raise HTTPException(status_code=400, detail="Invalid blueprint path")
        blueprints_dir.mkdir(parents=True, exist_ok=True)

        target_path = (blueprints_dir / f"{file_label}{ext}").resolve()
        if not str(target_path).startswith(str(project_root)):
            raise HTTPException(status_code=400, detail="Invalid blueprint filename")
        target_path.write_bytes(await blueprint.read())

    checklist_summary = {}
    for room_name in normalized_rooms:
        room_root = (building_root / room_name).resolve()
        if not str(room_root).startswith(str(project_root)):
            raise HTTPException(status_code=400, detail="Invalid room path")
        room_root.mkdir(parents=True, exist_ok=True)

        checks = checklist_map.get(room_name)
        if checks is None:
            checks = checklist_map.get(room_name.lower())
        if checks is None:
            checks = []
        if not isinstance(checks, list):
            checks = [checks]

        normalized_checks = [str(item).strip() for item in checks if str(item).strip()]
        checklist_summary[room_name] = len(normalized_checks)

        checklist_file = (room_root / "checklist.json").resolve()
        if not str(checklist_file).startswith(str(project_root)):
            raise HTTPException(status_code=400, detail="Invalid checklist path")
        checklist_file.write_text(json.dumps({"items": normalized_checks}, indent=2), encoding="utf-8")

    return {
        "ok": True,
        "project": project_name,
        "createdProject": created_project,
        "building": building_name,
        "rooms": normalized_rooms,
        "checklists": checklist_summary,
        "blueprintSaved": bool(blueprint and blueprint.filename),
    }


@app.get("/api/projects/{project}/buildings")
def api_list_buildings(project: str):
    return {"buildings": _project_buildings(project)}


@app.get("/api/projects/{project}/rooms")
def api_list_rooms(project: str, building: str | None = None):
    return {"rooms": _project_rooms(project, building)}


@app.get("/api/files")
def api_list_files(project: str, room: str, building: str | None = None):
    if not project or not room:
        raise HTTPException(status_code=400, detail="project and room are required")
    return {"files": _list_project_files(project, room, building)}


@app.get("/api/files/open")
def api_open_file(project: str, room: str, filename: str, building: str | None = None):
    if not project or not room or not filename:
        raise HTTPException(status_code=400, detail="project, room, and filename are required")

    target = _find_project_file(project, room, filename, building)
    if target is None:
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(path=str(target), filename=target.name)


@app.get("/api/files/view")
def api_view_file(project: str, room: str, filename: str, building: str | None = None):
    if not project or not room or not filename:
        raise HTTPException(status_code=400, detail="project, room, and filename are required")

    target = _find_project_file(project, room, filename, building)
    if target is None:
        raise HTTPException(status_code=404, detail="File not found")

    media_type, _ = mimetypes.guess_type(str(target))
    return FileResponse(path=str(target), media_type=media_type or "application/octet-stream")


@app.post("/api/detect")
async def detect_red_wire(image: UploadFile = File(...)):
    """
    Accept an image, run red-wire detection, return results + annotated image.
    No session required — useful for live AR preview.
    """
    if cv2 is None:
        raise HTTPException(status_code=503, detail=f"Detector unavailable: {_cv2_import_error or 'cv2 import failed'}")

    data = await image.read()
    try:
        result = detect_red(data)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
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
    checklist_item_id: str | None = Form(None),
    checklist_item_text: str | None = Form(None),
    measurement_value: str | None = Form(None),
    measurement_unit: str | None = Form(None),
    measurement_note: str | None = Form(None),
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

        capture_metadata = {
            "captured_at": datetime.utcnow().isoformat() + "Z",
            "checklist_item_id": (checklist_item_id or "").strip() or None,
            "checklist_item_text": (checklist_item_text or "").strip() or None,
            "measurement": {
                "value": (measurement_value or "").strip() or None,
                "unit": (measurement_unit or "").strip() or None,
                "note": (measurement_note or "").strip() or None,
            },
        }

        metadata_path = target_path.with_suffix(target_path.suffix + ".meta.json")
        metadata_path.write_text(json.dumps(capture_metadata, indent=2), encoding="utf-8")

        result = {
            "status": "success",
            "original_filename": image.filename or f"capture{ext}",
            "saved_as": target_path.name,
            "project": project,
            "building": building,
            "room": room,
            "category": "photos",
            "path": str(target_path),
            "metadata_path": str(metadata_path),
            "metadata": capture_metadata,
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
    allowed_ext = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
    files = [name for name in files if Path(name).suffix.lower() in allowed_ext]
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

    saved_at = datetime.utcnow().isoformat() + "Z"

    total_steps = len(payload.steps)
    correct_steps = sum(1 for step in payload.steps if step.is_correct)
    percent = round((correct_steps / total_steps) * 100, 2) if total_steps else 0.0

    results_lines = [
        f"Session: {payload.session_id}",
        f"Saved at: {saved_at}",
        f"Project: {payload.project}/{payload.building}/{payload.room}",
        "",
        f"Score: {correct_steps}/{total_steps}",
        f"Percent: {percent}%",
        "",
        "Per step results:",
    ]

    for step in payload.steps:
        results_lines.append(
            f"- Step {step.step_index}: {'Correct' if step.is_correct else 'Wrong'} "
            f"({step.matched_groups}/{step.total_groups}, required {step.required_groups})"
        )
        results_lines.append(f"  Question: {step.question}")
        results_lines.append(f"  Rule: {step.rule}")
        results_lines.append(f"  Answer: {step.answer}")
        results_lines.append("")

    try:
        results_path = (target_dir / "results.txt").resolve()
        if not str(results_path).startswith(str(target_dir)):
            raise HTTPException(status_code=400, detail="Invalid filename")

        results_path.write_text("\n".join(results_lines), encoding="utf-8")
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save tutorial answers: {exc}")

    return {
        "ok": True,
        "project": payload.project,
        "building": payload.building,
        "room": payload.room,
        "score": {"correct": correct_steps, "total": total_steps, "percent": percent},
        "saved": {
            "results": str(results_path),
        },
    }


# Mount static web frontend LAST so API routes take priority
WEB_DIR = Path(__file__).resolve().parent.parent / "web"
if WEB_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(WEB_DIR), html=True), name="web")
