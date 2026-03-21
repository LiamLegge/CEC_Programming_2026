import os
import json
from typing import Any
from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["Checklist"])

try:
    from .files import BASE_DIR, CATEGORIES
except Exception:
    BASE_DIR = "Storage"
    CATEGORIES = ["photos", "drawings", "other"]

JSON_PATH = os.path.join(BASE_DIR, "checklist.json")

def _subdir(path: str) -> list[str]:
    if not os.path.exists(path):
        return []
    return sorted([d for d in os.listdir(path) if os.path.isdir(os.path.join(path, d))])

def _files(path: str) -> list[str]:
    if not os.path.exists(path):
        return []
    return sorted([f for f in os.listdir(path) if os.path.isfile(os.path.join(path, f))])

def _save_json(path: str, type: Any) -> 

def build_checklist(base_dir: str = BASE_DIR) -> list[dict[str, Any]]:
    if not os.path.exists(base_dir):
        return []
    
    output: list[dict[str, Any]] = []

    for project in _subdir(base_dir):
        project_path = os.path.join(base_dir, project)
        building_data: list[dict[str, Any]] = []

        for building in _subdir(project_path):
            building_path = os.path.join(project_path, building)
            rooms_data: list[dict[str, Any]] = []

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