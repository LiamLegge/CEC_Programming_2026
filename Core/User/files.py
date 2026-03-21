import os
import shutil
import uuid
from fastapi import FastAPI, File, UploadFile,HTTPException
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = "Storage"

PHOTO_EXTENSION = {
    ".pdf": "pdf",
    ".docx": "docx",
    ".jpeg": "jpeg",
    ".jpg": "jpg",
    ".png": "png",
}
DRAWINGS_EXTENSION = {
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
    if not os.path.exits(BASE_DIR):
        return []
    return [d for d in os.listdir(BASE_DIR) if os.path.isdir(os.path.join(BASE_DIR, d))]

def list_buildings(projects: str) -> list[str]:
    """All Existing Buildings"""
    project_path = os.path.join(BASE_DIR, projects)
    if not os.path.exists(project_path):
        return []
    return [d for d in os.listdir(project_path) if os.path.isdir(os.path.join(project_path, d))]

def list_rooms(projects: str, buildings: str) -> list[str]:
    """All Existing Rooms"""
    building_path = os.path.join(BASE_DIR, projects, buildings)
    if not os.path.exists(building_path):
        return []
    return [d for d in os.listdir(building_path) if os.path.isdir(os.path.join(building_path, d))]

def list_files(projects: str, buildings: str, rooms: str, category: str) -> list[str]:
    """All Existing Files"""
    folder = os.path.join(BASE_DIR, projects, buildings, rooms, category)
    if not os.path.exists(folder):
        return []
    return [f for f in os.listdir(folder) if os.path.isfile(os.path.join(folder, f))]

def save_file(source_path: str, projects: str, buildings: str, rooms: str, category_override: str = None) -> dict:
    # Copy file from source into structure
    if not os.path.isfile(source_path):
        raise FileNotFoundError(f"File not found: {source_path}")
    
    original_path = os.path.basename(source_path)
    _, ext = os.path.splitext(original_path)
    ext = ext.lower()

    # Determine category 
    if category_override and category_override in CATEGORIES:
        category = category_override
    else:
        category = get_category(ext)
        if category is None:
            raise ValueError(f"Unsupported file type: {ext}")
        

    # Build directory
    target_dir = os.path.join(BASE_DIR, projects, buildings, rooms, category)
    os.makedirs(target_dir, exist_ok=True)

    unique_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(target_dir, unique_filename)

    shutil

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
    
    return {
        "status": "success",
        "original_filename": file.filename,
        "saved_as": unique_filename,
        "folder": folder_name,
    }