import os
import json
from typing import Any
from fastapi import APIRouter, Query

router = APIRouter(prefix="/api", tags=["Checklist"])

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


def _save_json(path: str, payload: Any) -> str:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    return path


def room_checklist(
    project: str,
    building: str,
    room: str,
    checklist_items: list[dict[str, Any]],
    base_dir: str = BASE_DIR,
) -> str:
    room_path = os.path.join(base_dir, project, building, room)
    room_json_path = os.path.join(room_path, "checklist.json")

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


def build_checklist(base_dir: str = BASE_DIR) -> list[dict[str, Any]]:
    if not os.path.exists(base_dir):
        return []
    
    output: list[dict[str, Any]] = []

    for project in list_projects():
        building_data: list[dict[str, Any]] = []

        for building in list_buildings(project):
            room_data: list[dict[str, Any]] = []

            for room in _subdir(building_path):
                room_path = os.path.join(building_path, room)
                checklist_items: list[dict[str, Any]] = []

                for category in CATEGORIES:
                    category_path = os.path.join(room_path, category)
                    files = _files(category_path)
                    checklist_items.append(
                    {
                        "name": category
                        "completed": len(files) > 0,
                        "count": len(files),
                        "files": files,
                    }
                )
            
            room_saved =  room_checklist(project, building, room, checklist_items, base_dir)

            room_data.append({"room": room, "checklist": checklist_items, "json_path": room_saved})
        building_data.append({"building": building, "rooms": room_data})
        output.append({"project": project, "buildings": building_data})
    return output


def save_master_checklist(data: list[dict[str, Any]], path: str = JSON_PATH) -> str:
def save_master_checklist(data: list[dict[str, Any]], path: str = JSON_PATH) -> str:
    return _save_json(path, data)


def _room_payload(project: str, building: str, room: str) -> dict[str, Any]:
    checklist_items = _build_room_items(project, building, room)
    room_saved = room_checklist(project, building, room, checklist_items)

    # Frontend-friendly text list generated from category status.
    ui_items = [
        f"Capture {item['name']} ({item['count']} file{'s' if item['count'] != 1 else ''})"
        for item in checklist_items
    ]

    return {
        "title": f"Inspection Checklist - {room}",
        "items": ui_items,
        "storage": {"project": project, "building": building, "room": room},
        "generated": {"path": room_saved, "checklist": checklist_items},
    }

@router.get("/checklist")
def get_checklist():
    data = build_checklist()
    master_saved = save_master_checklist(data)
    return {"status": "success", "saved_to": master_saved, "data": data}


@router.get("/checklist/room")
def get_room_checklist(
    project: str = Query("CEC2026"),
    building: str = Query("BuildingA"),
    room: str = Query("Room1"),
):
    return _room_payload(project=project, building=building, room=room)