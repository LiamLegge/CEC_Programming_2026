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

Set backend base URL in local storage key cec_api_base or use default:
- http://127.0.0.1:8000

Expected endpoints:
- GET /api/health
- POST /api/auth/login
- GET /api/projects
- POST /api/projects
- GET /api/projects/{projectId}/rooms
- GET /api/files?project={projectId}&room={roomId}
- GET /api/tutorial/rooms

## Placeholder behavior

For both scan and tutorial flows, clicking Run program displays:
- run program

This placeholder will be replaced with real integration later.
