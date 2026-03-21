# CEC_Programming_2026

CEC programming project repository (frontend + FastAPI backend + local storage data model).

## What this repo contains

- `Core/Src/Frontend/`: menu UI (`index.html`, `app.js`, `scanner.html`, `styles.css`)
- `server/`: backend API (`main.py`) and Python dependencies (`requirements.txt`)
- `Core/User/`: checklist/storage helpers used by the backend
- `Storage/`: local project/building/room data (checklists, photos, drawings, notes)
- `Documentation/` and `Pseudocode/`: reference material and draft logic

## Quick start (Docker — recommended)

### Requirements

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed

### Launch

From the repo root:

```bash
docker compose up -d --build
```

The application will be available at:

```
https://localhost:8443
```

> **Note:** The server uses HTTPS with a self-signed certificate. Your browser will show a security warning on first visit — click **Advanced → Proceed** to continue. This is required for camera access.

To stop the application:

```bash
docker compose down
```

To view logs:

```bash
docker logs cec_app
```

---

## Quick start (local)

### 1) Install backend dependencies

From repo root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r server/requirements.txt
```

### 2) Run backend API

```bash
uvicorn server.main:app --host 0.0.0.0 --port 8000 --reload
```

Health check:

```bash
curl -sS http://127.0.0.1:8000/api/health
```

### 3) Open frontend

Open `Core/Src/Frontend/index.html` in a browser.

By default, frontend API calls target:

- `http://127.0.0.1:8000` when opened as a local file (`file://`), or
- same origin when served over HTTP(S).

If needed, override API base URL in browser local storage with key `cec_api_base`.

## Core API routes

- `GET /api/health`
- `GET/POST /api/projects`
- `POST /api/projects/setup`
- `GET /api/projects/{project}/buildings`
- `GET /api/projects/{project}/rooms?building=...`
- `GET /api/files`, `GET /api/files/open`, `GET /api/files/view`
- `GET/POST /api/checklist/room`, `GET /api/checklist/sequence`
- `POST /api/detect`, `POST /api/capture`
- `GET/DELETE /api/photos`, `GET /api/photos/file`
- `POST /api/tutorial/submit`

## Notes

- Captured photos and generated outputs are written under `Storage/`.
- If camera features are used, browser permissions must be granted.
