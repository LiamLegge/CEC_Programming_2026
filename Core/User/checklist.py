import json
import os
from datetime import datetime
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

router = APIRouter(prefix="/api", tags=["Checklist"])

try:
    from .dummydata import DUMMY_DATA
except Exception:
    DUMMY_DATA = {}

try:
    from .files import BASE_DIR, CATEGORIES, list_projects, list_buildings, list_rooms, list_files
except Exception:
    BASE_DIR = "Storage"
    CATEGORIES = ["photos", "drawings", "other"]

    def list_projects() -> list[str]:
        if not os.path.exists(BASE_DIR):
            return []
        return sorted([d for d in os.listdir(BASE_DIR) if os.path.isdir(os.path.join(BASE_DIR, d))])

    def list_buildings(project: str) -> list[str]:
        path = os.path.join(BASE_DIR, project)
        if not os.path.exists(path):
            return []
        return sorted([d for d in os.listdir(path) if os.path.isdir(os.path.join(path, d))])

    def list_rooms(project: str, building: str) -> list[str]:
        path = os.path.join(BASE_DIR, project, building)
        if not os.path.exists(path):
            return []
        return sorted([d for d in os.listdir(path) if os.path.isdir(os.path.join(path, d))])

    def list_files(project: str, building: str, room: str, category: str) -> list[str]:
        path = os.path.join(BASE_DIR, project, building, room, category)
        if not os.path.exists(path):
            return []
        return sorted([f for f in os.listdir(path) if os.path.isfile(os.path.join(path, f))])


JSON_PATH = os.path.join(BASE_DIR, "checklist.json")

ROOM_TYPE_CHECKLISTS: dict[str, list[str]] = {
    "kitchen": [
        "Test GFCI protection at countertop receptacles",
        "Inspect outlets near sink for proper placement and cover condition",
        "Verify dedicated appliance circuits are labeled",
        "Check under-cabinet/lighting wiring protection",
        "Inspect signs of moisture around outlets and switches",
        "Verify range hood properly wired and vented"
    ],
    "bathroom": [
        "Test GFCI outlet operation and reset",
        "Inspect vanity and mirror-light wiring condition",
        "Check exhaust fan operation and vent connection",
        "Verify outlet cover and plate integrity near wet areas",
        "Inspect caulking/seal around electrical penetrations",
    ],
    "bedroom": [
        "Inspect receptacles and switch plates for damage",
        "Check smoke/CO detector presence and location",
        "Verify window-adjacent outlets are secure",
        "Inspect lighting fixture junction box support",
        "Check for wall or ceiling moisture near fixtures",
    ],
    "living_room": [
        "Inspect general-use receptacles and switch function",
        "Verify lighting controls and fixture mounting",
        "Check outlet spacing and accessibility",
        "Inspect visible low-voltage cable routing",
        "Check detector coverage and status indication",
    ],
    "garage": [
        "Verify panel clearance and breaker labeling",
        "Inspect receptacle GFCI/AFCI protection where required",
        "Check conduit/cable support and staple spacing",
        "Inspect opener outlet and ceiling wiring path",
        "Confirm lighting and switch operation at entry points",
    ],
    "laundry": [
        "Verify dedicated washer and dryer circuit condition",
        "Inspect receptacles near utility sink for GFCI protection",
        "Check bonding/grounding of metal boxes and equipment",
        "Inspect water-line proximity to wiring penetrations",
        "Confirm exhaust fan and lighting operation",
    ],
    "exterior": [
        "Inspect service entry, mast, and weatherhead condition",
        "Verify exterior receptacle covers are weather-resistant",
        "Check exterior lighting fixture seals and mounting",
        "Inspect visible conduit for corrosion or damage",
        "Verify Meter operation and panel condition",
    ],
    "generic": [
        "Inspect visible wiring and insulation condition",
        "Check panel and junction box accessibility",
        "Verify outlet/switch plate condition",
        "Inspect ceiling/wall signs of moisture intrusion",
        "Confirm detector and alarm device coverage",
        "Verify supply and return air clear and unobstructed",
    ],
}


class ChecklistMethodItem(BaseModel):
    id: str | None = None
    text: str
    methodology: str = ""
    requires_measurement: bool = False
    measurement_prompt: str = ""
    measurement_unit: str = ""


class RoomChecklistMethodPayload(BaseModel):
    project: str
    building: str
    room: str
    title: str | None = None
    items: list[ChecklistMethodItem]


def _save_json(path: str, payload: Any) -> str:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    return path


def _safe_name(value: str, fallback: str) -> str:
    cleaned = "".join(ch if ch.isalnum() or ch in {"-", "_", " ", "."} else "_" for ch in (value or "").strip())
    cleaned = cleaned.strip(" ._")
    return cleaned or fallback


def _room_dir(project: str, building: str, room: str) -> str:
    project_name = _safe_name(project, "Project")
    building_name = _safe_name(building, "BuildingA")
    room_name = _safe_name(room, "Room1")
    return os.path.join(BASE_DIR, project_name, building_name, room_name)


def _room_checklist_path(project: str, building: str, room: str) -> str:
    return os.path.join(_room_dir(project, building, room), "checklist.json")


def _normalize_methodology_items(raw_items: Any) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    if not isinstance(raw_items, list):
        return normalized

    for index, item in enumerate(raw_items):
        if isinstance(item, str):
            text = item.strip()
            if not text:
                continue
            normalized.append(
                {
                    "id": f"item_{index + 1}",
                    "text": text,
                    "methodology": "",
                    "requires_measurement": False,
                    "measurement_prompt": "",
                    "measurement_unit": "",
                }
            )
            continue

        if not isinstance(item, dict):
            continue

        text = str(item.get("text") or item.get("label") or "").strip()
        if not text:
            continue

        item_id = str(item.get("id") or f"item_{index + 1}").strip() or f"item_{index + 1}"
        methodology = str(item.get("methodology") or "").strip()
        requires_measurement = bool(item.get("requires_measurement") or item.get("requiresMeasurement") or False)
        measurement_prompt = str(item.get("measurement_prompt") or item.get("measurementPrompt") or "").strip()
        measurement_unit = str(item.get("measurement_unit") or item.get("measurementUnit") or "").strip()

        normalized.append(
            {
                "id": item_id,
                "text": text,
                "methodology": methodology,
                "requires_measurement": requires_measurement,
                "measurement_prompt": measurement_prompt,
                "measurement_unit": measurement_unit,
            }
        )

    return normalized


def _read_room_methodology(project: str, building: str, room: str) -> dict[str, Any] | None:
    path = _room_checklist_path(project, building, room)
    if not os.path.isfile(path):
        return None

    try:
        with open(path, "r", encoding="utf-8") as f:
            payload = json.load(f)
    except Exception:
        return None

    items = _normalize_methodology_items(payload.get("items"))
    if not items:
        return None

    title = str(payload.get("title") or "").strip()
    if not title:
        room_type = _infer_room_type(building=building, room=room)
        title = f"{room_type.replace('_', ' ').title()} Checklist - {room}"

    return {
        "title": title,
        "items": items,
        "saved_at": payload.get("saved_at"),
        "source": "custom",
    }


def _default_methodology(project: str, building: str, room: str) -> dict[str, Any]:
    room_type = _infer_room_type(building=building, room=room)
    room_type_label = room_type.replace("_", " ").title()
    default_items = _room_type_items(room_type)
    items = [
        {
            "id": f"item_{index + 1}",
            "text": text,
            "methodology": "",
            "requires_measurement": False,
            "measurement_prompt": "",
            "measurement_unit": "",
        }
        for index, text in enumerate(default_items)
    ]
    return {
        "title": f"{room_type_label} Checklist - {room}",
        "items": items,
        "source": "default",
    }


def _save_room_methodology(project: str, building: str, room: str, title: str, items: list[dict[str, Any]]) -> str:
    path = _room_checklist_path(project, building, room)
    payload = {
        "project": _safe_name(project, "Project"),
        "building": _safe_name(building, "BuildingA"),
        "room": _safe_name(room, "Room1"),
        "title": title,
        "items": items,
        "saved_at": datetime.utcnow().isoformat() + "Z",
    }
    return _save_json(path, payload)


def room_checklist(
    project: str,
    building: str,
    room: str,
    checklist_items: list[dict[str, Any]],
    base_dir: str = BASE_DIR,
) -> str:
    room_json_path = os.path.join(base_dir, project, building, room, "generated_checklist.json")
    payload = {
        "project": project,
        "building": building,
        "room": room,
        "checklist": checklist_items,
    }
    return _save_json(room_json_path, payload)


def _build_room_items(project: str, building: str, room: str) -> list[dict[str, Any]]:
    checklist_items: list[dict[str, Any]] = []
    for category in CATEGORIES:
        files = list_files(project, building, room, category)
        checklist_items.append(
            {
                "name": category,
                "completed": len(files) > 0,
                "count": len(files),
                "files": files,
            }
        )
    return checklist_items


def _infer_room_type(building: str, room: str) -> str:
    room_key = room.strip().lower().replace(" ", "_")
    if "kitchen" in room_key:
        return "kitchen"
    if "bath" in room_key:
        return "bathroom"
    if "bed" in room_key:
        return "bedroom"
    if "living" in room_key or "family" in room_key or "den" in room_key:
        return "living_room"
    if "garage" in room_key:
        return "garage"
    if "laundry" in room_key or "utility" in room_key:
        return "laundry"
    if "exterior" in room_key or "outside" in room_key:
        return "exterior"
    return "generic"


def _room_type_items(room_type: str) -> list[str]:
    return ROOM_TYPE_CHECKLISTS.get(room_type, ROOM_TYPE_CHECKLISTS["generic"])


def _room_sequence() -> list[dict[str, str]]:
    sequence: list[dict[str, str]] = []

    if DUMMY_DATA:
        for project, buildings in DUMMY_DATA.items():
            for building, rooms in buildings.items():
                for room in rooms.keys():
                    sequence.append({"project": project, "building": building, "room": room})
        return sequence

    for project in list_projects():
        for building in list_buildings(project):
            for room in list_rooms(project, building):
                sequence.append({"project": project, "building": building, "room": room})
    return sequence


def build_checklist(base_dir: str = BASE_DIR) -> list[dict[str, Any]]:
    if not os.path.exists(base_dir):
        return []

    output: list[dict[str, Any]] = []
    for project in list_projects():
        building_data: list[dict[str, Any]] = []
        for building in list_buildings(project):
            room_data: list[dict[str, Any]] = []
            for room in list_rooms(project, building):
                checklist_items = _build_room_items(project, building, room)
                room_saved = room_checklist(project, building, room, checklist_items, base_dir)
                room_data.append({"room": room, "checklist": checklist_items, "json_path": room_saved})
            building_data.append({"building": building, "rooms": room_data})
        output.append({"project": project, "buildings": building_data})
    return output


def save_master_checklist(data: list[dict[str, Any]], path: str = JSON_PATH) -> str:
    return _save_json(path, data)


def _room_payload(project: str, building: str, room: str) -> dict[str, Any]:
    methodology = _read_room_methodology(project, building, room) or _default_methodology(project, building, room)
    checklist_items = _build_room_items(project, building, room)
    return {
        "title": methodology["title"],
        "items": methodology["items"],
        "source": methodology.get("source", "default"),
        "room_type": _infer_room_type(building=building, room=room),
        "storage": {"project": project, "building": building, "room": room},
        "generated": {"checklist": checklist_items},
    }


@router.get("/checklist")
def get_checklist():
    data = build_checklist()
    master_saved = save_master_checklist(data)
    return {"status": "success", "saved_to": master_saved, "data": data}


@router.get("/checklist/room")
def get_room_checklist(
    project: str = Query("SingleFamily_Home"),
    building: str = Query("Main_House"),
    room: str = Query("Exterior"),
):
    return _room_payload(project=project, building=building, room=room)


@router.post("/checklist/room")
def save_room_checklist(payload: RoomChecklistMethodPayload):
    project = _safe_name(payload.project, "Project")
    building = _safe_name(payload.building, "BuildingA")
    room = _safe_name(payload.room, "Room1")

    normalized_items = _normalize_methodology_items([item.model_dump() for item in payload.items])
    if not normalized_items:
        raise HTTPException(status_code=400, detail="At least one valid checklist item is required")

    title = str(payload.title or "").strip()
    if not title:
        room_type = _infer_room_type(building=building, room=room)
        title = f"{room_type.replace('_', ' ').title()} Checklist - {room}"

    saved_path = _save_room_methodology(project, building, room, title, normalized_items)

    return {
        "ok": True,
        "saved_to": saved_path,
        "project": project,
        "building": building,
        "room": room,
        "title": title,
        "count": len(normalized_items),
    }


@router.get("/checklist/sequence")
def get_room_sequence(
    project: str | None = Query(default=None),
    building: str | None = Query(default=None),
):
    if project is None and "SingleFamily_Home" in DUMMY_DATA:
        project = "SingleFamily_Home"

    rooms = _room_sequence()
    if project:
        rooms = [r for r in rooms if r["project"] == project]
    if building:
        rooms = [r for r in rooms if r["building"] == building]
    return {"rooms": rooms}