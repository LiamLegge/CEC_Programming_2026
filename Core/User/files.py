import os
import shutil
import uuid
from pathlib import Path
from fastapi import FastAPI, File, UploadFile,HTTPException
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = str((Path(__file__).resolve().parents[2] / "Storage").resolve())


## Externsions for each file type that can be imported
PHOTO_EXTENSION = {
    ".jpeg": "jpeg",
    ".jpg": "jpg",
    ".png": "png",
}
DRAWINGS_EXTENSION = {
    ".pdf": "pdf",
    ".docx": "docx",
    ".dwg": "autocad",
    ".dxf": "autocad",
    ".rvt": "revit",
    ".rfa": "revit",
}
OTHER_EXTENSION = {
    ".txt": "text",
    ".md": "markdown",
}

CATEGORIES = ["photos", "drawings", "other"]

## Functions to create each file structure
def create_project(name: str) -> dict:
    """Create new project"""
    project_path = os.path.join(BASE_DIR, name)
    if os.path.exists(project_path):
        raise ValueError(f"Project '{name}' already exists.")
    os.makedirs(project_path, exist_ok=True)
    return {"status": "success", "project": name}

def create_building(project: str, building: str) -> dict:
    """Create new building"""
    project_path = os.path.join(BASE_DIR, project)
    if not os.path.exists(project_path):
        raise FileNotFoundError(f"Project '{project}' does not exist.")
    building_path = os.path.join(project_path, building)
    if os.path.exists(building_path):
        raise ValueError(f"Building '{building}' already exists.")
    os.makedirs(building_path)
    return {"status": "success", "project": project, "building": building}

def create_room(project: str, building: str, room: str) -> dict:    
    """Create new room"""
    building_path = os.path.join(BASE_DIR, project, building)
    if not os.path.exists(building_path):
        raise FileNotFoundError(f"Building '{building}' does not exist.")
    room_path = os.path.join(building_path, room)
    if not os.path.exists(room_path):
        os.makedirs(room_path)
    return {"status": "success", "project": project, "building": building, "room": room}

def get_category(ext: str) -> str:
    ext = ext.lower()
    if ext in PHOTO_EXTENSION:
        return "photos"
    elif ext in DRAWINGS_EXTENSION:
        return "drawings"
    elif ext in OTHER_EXTENSION:
        return "other"
    else:
        return None
    
def list_projects() -> list[str]:
    """All Existing Projects"""
    if not os.path.exists(BASE_DIR):
        return []
    return [d for d in os.listdir(BASE_DIR) if os.path.isdir(os.path.join(BASE_DIR, d))]

def list_buildings(project: str) -> list[str]:
    """All Existing Buildings"""
    project_path = os.path.join(BASE_DIR, project)
    if not os.path.exists(project_path):
        return []
    return [d for d in os.listdir(project_path) if os.path.isdir(os.path.join(project_path, d))]

def list_rooms(project: str, building: str) -> list[str]:
    """All Existing Rooms"""
    building_path = os.path.join(BASE_DIR, project, building)
    if not os.path.exists(building_path):
        return []
    return [d for d in os.listdir(building_path) if os.path.isdir(os.path.join(building_path, d))]

def list_files(project: str, building: str, room: str, category: str) -> list[str]:
    """All Existing Files"""
    folder = os.path.join(BASE_DIR, project, building, room, category)
    if not os.path.exists(folder):
        return []
    return [f for f in os.listdir(folder) if os.path.isfile(os.path.join(folder, f))]

# Save a new file
def save_file(source_path: str, project: str, building: str, room: str, category_override: str = None) -> dict:
    """Save a file to the structured storage system"""
    # Copy file from source into structure
    if not os.path.isfile(source_path):
        raise FileNotFoundError(f"File not found: {source_path}")
    
    original_filename = os.path.basename(source_path)
    _, ext = os.path.splitext(original_filename)
    ext = ext.lower()

    # Determine category 
    if category_override and category_override in CATEGORIES:
        category = category_override
    else:
        category = get_category(ext)
        if category is None:
            raise ValueError(f"Unsupported file type: {ext}")
        

    # Build directory
    target_dir = os.path.join(BASE_DIR, project, building, room, category)
    os.makedirs(target_dir, exist_ok=True)

    unique_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(target_dir, unique_filename)

    shutil.copy2(source_path, file_path)
    
    return {
        "status": "success",
        "original_filename": original_filename,
        "saved_as": unique_filename,
        "project": project,
        "building": building,
        "room": room,
        "category": category,
        "path": file_path,
    }

# Explore current files 
def explore(project: str = None, building: str = None, room: str = None, category: str = None):
    """Explore file structure"""
    if project is None:
        projects = list_projects()
        if not projects:
            print("No projects found.")
        else:
            for p in projects:
                print(f"Project: {p}")
    elif building is None:
        buildings = list_buildings(project)
        if not buildings:
            print(f"No buildings found in project '{project}'.")
        else:
            for b in buildings:
                print(f"Building: {b}")
    elif room is None:
        rooms = list_rooms(project, building)
        if not rooms:
            print(f"No rooms found in building '{building}' of project '{project}'.")
        else:
            for r in rooms:
                print(f"Room: {r}")
    elif category is None:
        for cat in CATEGORIES:
            files = list_files(project, building, room, cat)
    else:
        files = list_files(project, building, room, category)
        if not files:
            print(f"No files found in category {project}/{building}/{room}/{category}'.")
        else:
            for f in files:
                print(f"File: {f}")