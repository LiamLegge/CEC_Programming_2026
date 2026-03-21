# Frontend Menu Prototype

This folder contains the menu-based frontend for the project workflow.

Implemented navigation tree:
- Login
- Scan
  - Pick project
  - Pick room
  - Run scan program
- Files
  - View files
  - Add project
- Tutorial
  - Tutorial room
  - Tutorial program

## Run locally

Open index.html in a browser.

## API contract used by this frontend

Set backend base URL in local storage key cec_api_base.

If `cec_api_base` is not set:
- when served over http(s), default is same-origin (`window.location`)
- when opened as a local file (`file://`), default is `http://127.0.0.1:8000`

Camera note:
- mobile browsers require HTTPS (or localhost) for camera access (`getUserMedia`)

Expected endpoints:
- GET /api/health
- GET /api/projects
- POST /api/projects
- POST /api/projects/setup
- GET /api/projects/{projectId}/buildings
- GET /api/projects/{projectId}/rooms?building={buildingId}
- GET /api/files?project={projectId}&building={buildingId}&room={roomId}
- GET /api/files/open?project={projectId}&building={buildingId}&room={roomId}&filename={name}
- GET /api/files/view?project={projectId}&building={buildingId}&room={roomId}&filename={name}
- GET /api/checklist/room?project={projectId}&building={buildingId}&room={roomId}
- POST /api/checklist/room
- GET /api/photos?project={projectId}&building={buildingId}&room={roomId}
- GET /api/photos/file?project={projectId}&building={buildingId}&room={roomId}&filename={name}
- DELETE /api/photos?project={projectId}&building={buildingId}&room={roomId}&filename={name}
- POST /api/capture
- POST /api/detect
- POST /api/tutorial/submit

## Current run behavior

For both scan and tutorial flows, clicking Run program currently shows:
- run program

This keeps the navigation flow wired while backend/program hooks are connected.

## Attribution

This frontend module was developed by the team with targeted AI assistance.
AI was used to accelerate scaffolding and draft portions of state/translation/tutorial wiring, then team members reviewed, edited, and integrated those parts with the project flow.
Final integration decisions, behavior, and validation were completed by the team.
