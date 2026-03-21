import os
import json

BASE_DIR = "Storage"

DUMMY_DATA = {
    "HighSchool_Renovation": {
        "Main_Building": {
            "Room_101": {
                "photos": ["front_wall.jpg", "ceiling_damage.png"],
                "drawings": ["floor_plan.dwg", "electrical.dxf"],
                "other": ["notes.md"],
            },
            "Room_102": {
                "photos": ["window_crack.jpg"],
                "drawings": ["hvac_layout.dwg"],
                "other": [],
            },
            "Gym": {
                "photos": ["gym_floor.jpg", "bleachers.png", "scoreboard.jpg"],
                "drawings": [],
                "other": ["inspection_report.md"],
            },
        },
        "Annex": {
            "Room_201": {
                "photos": [],
                "drawings": ["room_201_blueprint.dwg"],
                "other": ["punch_list.md"],
            },
        },
    },
    "Office_Tower": {
        "Tower_A": {
            "Lobby": {
                "photos": ["lobby_entrance.jpg", "reception_desk.png"],
                "drawings": ["lobby_layout.dwg"],
                "other": [],
            },
            "Conference_Room": {
                "photos": [],
                "drawings": [],
                "other": [],
            },
        },
        "Tower_B": {
            "Server_Room": {
                "photos": ["rack_setup.jpg"],
                "drawings": ["power_layout.dxf", "network_plan.dwg"],
                "other": ["security_notes.md"],
            },
        },
    },
}

MARKDOWN_TEMPLATES = {
    "notes.md": """# Room Notes\n\n- Ceiling tiles need replacement\n- Paint peeling on north wall\n- Light fixture #3 is flickering\n""",
    "inspection_report.md": """# Inspection Report\n\n**Date:** 2026-03-15\n**Inspector:** J. Smith\n\n## Findings\n\n1. Floor surface is worn in center court\n2. Bleacher supports show minor rust\n3. Emergency exits are up to code\n\n## Recommendation\n\nSchedule floor refinishing for summer break.\n""",
    "punch_list.md": """# Punch List\n\n- [ ] Replace damaged drywall section\n- [ ] Install outlet covers\n- [x] Fix door alignment\n- [ ] Touch up paint near baseboard\n""",
    "security_notes.md": """# Security Notes\n\n- Keycard access installed on main door\n- Camera #4 has a blind spot near rack B3\n- UPS battery replacement due April 2026\n""",
}

PHOTO_DUMMY_CONTENT = b"\xff\xd8\xff\xe0\x00\x10JFIF DUMMY PHOTO"
DRAWING_DUMMY_CONTENT = b"AUTOCAD BINARY DUMMY DRAWING FILE"


def generate():
    categories = ["photos", "drawings", "other"]

    for project, buildings in DUMMY_DATA.items():
        for building, rooms in buildings.items():
            for room, cat_files in rooms.items():
                room_path = os.path.join(BASE_DIR, project, building, room)

                # Create all category folders even if empty
                for cat in categories:
                    os.makedirs(os.path.join(room_path, cat), exist_ok=True)

                # Write dummy files
                for cat, filenames in cat_files.items():
                    cat_path = os.path.join(room_path, cat)
                    for filename in filenames:
                        file_path = os.path.join(cat_path, filename)
                        if filename.endswith((".jpg", ".jpeg", ".png", ".bmp")):
                            with open(file_path, "wb") as f:
                                f.write(PHOTO_DUMMY_CONTENT)
                        elif filename.endswith((".dwg", ".dxf", ".rvt", ".rfa")):
                            with open(file_path, "wb") as f:
                                f.write(DRAWING_DUMMY_CONTENT)
                        elif filename.endswith(".md"):
                            content = MARKDOWN_TEMPLATES.get(filename, f"# {filename}\n\nNo content.\n")
                            with open(file_path, "w", encoding="utf-8") as f:
                                f.write(content)
                        else:
                            with open(file_path, "w", encoding="utf-8") as f:
                                f.write(f"Dummy content for {filename}\n")

                # Build and save room checklist.json
                checklist_items = []
                for cat in categories:
                    cat_path = os.path.join(room_path, cat)
                    files = sorted(os.listdir(cat_path)) if os.path.exists(cat_path) else []
                    checklist_items.append(
                        {
                            "name": cat,
                            "completed": len(files) > 0,
                            "count": len(files),
                            "files": files,
                        }
                    )

                checklist_payload = {
                    "project": project,
                    "building": building,
                    "room": room,
                    "checklist": checklist_items,
                }
                checklist_path = os.path.join(room_path, "checklist.json")
                with open(checklist_path, "w", encoding="utf-8") as f:
                    json.dump(checklist_payload, f, indent=2)

                print(f"  ✅ {project}/{building}/{room} — checklist.json saved")

    print("\nDone! Dummy data generated.")


if __name__ == "__main__":
    generate()