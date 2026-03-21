import os
import json

BASE_DIR = "Storage"

DUMMY_DATA = {
    "SingleFamily_Home": {
        "Main_House": {
            "Exterior": {
                "photos": ["front_elevation.jpg", "service_mast.png"],
                "drawings": ["site_plan.dwg"],
                "other": ["notes.md"],
            },
            "Living_Room": {
                "photos": ["living_room_north_wall.jpg"],
                "drawings": ["lighting_layout.dwg"],
                "other": [],
            },
            "Kitchen": {
                "photos": ["kitchen_counter_outlets.jpg", "sink_base_cabinet.png"],
                "drawings": ["kitchen_electrical.dxf"],
                "other": ["inspection_report.md"],
            },
            "Primary_Bedroom": {
                "photos": ["bedroom_window.jpg"],
                "drawings": [],
                "other": [],
            },
            "Bathroom": {
                "photos": ["bathroom_gfci.jpg"],
                "drawings": [],
                "other": ["punch_list.md"],
            },
            "Garage": {
                "photos": ["garage_panel.jpg", "ceiling_joists.png"],
                "drawings": ["subpanel_layout.dwg"],
                "other": ["safety_notes.md"],
            },
            "Laundry": {
                "photos": [],
                "drawings": ["laundry_utility.dwg"],
                "other": [],
            },
        }
    },
}

MARKDOWN_TEMPLATES = {
    "notes.md": """# Room Notes\n\n- Inspect weatherproofing at service entry\n- Verify exterior conduit supports are secure\n- Check receptacle covers for proper seal\n""",
    "inspection_report.md": """# Inspection Report\n\n**Date:** 2026-03-21\n**Inspector:** M. Inspector\n\n## Findings\n\n1. Kitchen backsplash outlet spacing meets plan\n2. Under-sink GFCI reset tested successfully\n3. Dedicated appliance circuits labeled in panel\n\n## Recommendation\n\nSeal one minor gap at countertop outlet plate.\n""",
    "punch_list.md": """# Punch List\n\n- [ ] Replace cracked bathroom switch plate\n- [ ] Add caulk around vanity outlet box\n- [x] Confirm GFCI test/reset operation\n""",
    "safety_notes.md": """# Safety Notes\n\n- Keep 36 in clearance in front of electrical panel\n- Label garage subpanel breakers clearly\n- Verify AFCI/GFCI devices match circuit requirements\n""",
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