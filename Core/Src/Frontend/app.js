const API_BASE = window.localStorage.getItem("cec_api_base") || "http://127.0.0.1:8000";

const state = {
  selectedProject: "",
  selectedRoom: "",
  projects: [],
  buildings: [],
  rooms: [],
  tutorialStepIndex: 0,
  tutorialPhase: "photo",
  tutorialTranscript: "",
  tutorialResults: [],
  tutorialPhotos: {},
  tutorialSessionId: "",
  tutorialSubmitted: false,
  tutorialSaveError: ""
};

const screens = {
  "main-menu": "screen-main-menu",
  "files-menu": "screen-files-menu",
  "scan-project": "screen-scan-project",
  "scan-room": "screen-scan-room",
  "scan-run": "screen-scan-run",
  "files-view": "screen-files-view",
  "files-add-project": "screen-files-add-project",
  "tutorial-program": "screen-tutorial-program"
};

const el = {
  title: document.getElementById("screen-title"),
  apiStatus: document.getElementById("api-status"),
  cameraStatus: document.getElementById("camera-status"),
  cameraBg: document.getElementById("camera-bg"),
  btnHome: document.getElementById("btn-home"),

  btnMainScan: document.getElementById("btn-main-scan"),
  btnMainFiles: document.getElementById("btn-main-files"),
  btnMainTutorial: document.getElementById("btn-main-tutorial"),

  btnFilesViewMenu: document.getElementById("btn-files-view-menu"),
  btnFilesAddMenu: document.getElementById("btn-files-add-menu"),
  btnFilesBackMain: document.getElementById("btn-files-back-main"),

  scanProjectSelect: document.getElementById("scan-project-select"),
  btnScanBackMain: document.getElementById("btn-scan-back-main"),
  btnLoadProjects: document.getElementById("btn-load-projects"),
  btnToRoom: document.getElementById("btn-to-room"),
  scanProjectResult: document.getElementById("scan-project-result"),

  scanRoomSelect: document.getElementById("scan-room-select"),
  btnLoadRooms: document.getElementById("btn-load-rooms"),
  btnToRunScan: document.getElementById("btn-to-run-scan"),
  scanRoomResult: document.getElementById("scan-room-result"),

  btnRunScan: document.getElementById("btn-run-scan"),
  scanRunBox: document.getElementById("scan-run-box"),

  filesProjectSelect: document.getElementById("files-project-select"),
  filesRoomSelect: document.getElementById("files-room-select"),
  btnFilesViewBackMenu: document.getElementById("btn-files-view-back-menu"),
  btnFilesRefresh: document.getElementById("btn-files-refresh"),
  filesList: document.getElementById("files-list"),
  filesViewerHud: document.getElementById("files-viewer-hud"),
  filesViewerTitle: document.getElementById("files-viewer-title"),
  filesViewerImage: document.getElementById("files-viewer-image"),
  filesViewerFrame: document.getElementById("files-viewer-frame"),
  btnFilesViewerOpenTab: document.getElementById("btn-files-viewer-open-tab"),
  btnFilesViewerClose: document.getElementById("btn-files-viewer-close"),

  newProjectName: document.getElementById("new-project-name"),
  btnFilesAddBackMenu: document.getElementById("btn-files-add-back-menu"),
  btnAddProject: document.getElementById("btn-add-project"),
  addProjectResult: document.getElementById("add-project-result"),

  btnTutorialPhotoDone: document.getElementById("btn-tutorial-photo-done"),
  tutorialPrompt: document.getElementById("tutorial-prompt"),
  tutorialDictation: document.getElementById("tutorial-dictation"),
  tutorialBlueprint: document.getElementById("tutorial-blueprint"),
  tutorialHud: document.querySelector(".tutorial-hud"),
  tutorialScoreCard: document.getElementById("tutorial-score-card"),
  tutorialScoreSummary: document.getElementById("tutorial-score-summary"),
  tutorialScoreList: document.getElementById("tutorial-score-list"),
  tutorialSaveStatus: document.getElementById("tutorial-save-status"),
  tutorialSaveError: document.getElementById("tutorial-save-error"),
  btnTutorialRestart: document.getElementById("btn-tutorial-restart")
};

const tutorialSteps = [
  {
    blueprint: "Electrical room - North wall",
    photoPrompt: "Take a photo of smoke alarm placement in this area.",
    photoLabel: "smoke_alarm_placement",
    questionPrompt: "Explain the smoke alarm placement rule for this room.",
    ruleText: "Smoke alarms must be installed in every dwelling unit and on each storey, including basements.",
    answerGroups: [
      ["smoke alarm", "smoke detector"],
      ["dwelling unit", "each unit", "every dwelling"],
      ["storey", "floor", "level"]
    ],
    requiredGroups: 2
  },
  {
    blueprint: "Garage access corridor",
    photoPrompt: "Take a photo showing potential exposed live parts.",
    photoLabel: "exposed_live_electrical_parts",
    questionPrompt: "State the regulation for exposed live electrical parts.",
    ruleText: "Exposed live electrical parts must be protected against accidental contact by enclosure, guarding, or inaccessible placement.",
    answerGroups: [
      ["exposed", "bare", "live part", "energized"],
      ["accidental contact", "protect", "guard"],
      ["inaccessible", "enclosed", "compartment"]
    ],
    requiredGroups: 2
  },
  {
    blueprint: "Mechanical area near heating unit",
    photoPrompt: "Take a photo of the carbon monoxide alarm location.",
    photoLabel: "carbon_monoxide_alarm_location",
    questionPrompt: "Explain when a carbon monoxide alarm is required.",
    ruleText: "A carbon monoxide alarm is required where a dwelling has a fuel-burning appliance or direct access to an indoor garage.",
    answerGroups: [
      ["carbon monoxide", "co alarm", "co detector"],
      ["heating appliance", "heater", "furnace"],
      ["garage", "direct access", "indoor parking"]
    ],
    requiredGroups: 2
  }
];

const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let currentViewerUrl = "";

const api = {
  async health() {
    return request("/api/health", { method: "GET" });
  },
  async listProjects() {
    return request("/api/projects", { method: "GET" });
  },
  async addProject(name) {
    return request("/api/projects", {
      method: "POST",
      body: JSON.stringify({ name })
    });
  },
  async listBuildings(projectId) {
    return request(`/api/projects/${encodeURIComponent(projectId)}/buildings`, { method: "GET" });
  },
  async listRooms(projectId) {
    return request(`/api/projects/${encodeURIComponent(projectId)}/rooms`, { method: "GET" });
  },
  async listFiles(projectId, roomId) {
    return request(
      `/api/files?project=${encodeURIComponent(projectId)}&room=${encodeURIComponent(roomId)}`,
      { method: "GET" }
    );
  },
};

async function request(path, options) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (options.body && typeof options.body === "string") {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

function showScreen(key) {
  const targetId = screens[key];
  if (!targetId) return;

  const contentPanel = document.querySelector(".content-panel");
  if (contentPanel) {
    contentPanel.classList.toggle("tutorial-mode", key === "tutorial-program");
  }

  const layout = document.querySelector(".layout");
  if (layout) {
    layout.classList.toggle("tutorial-layout", key === "tutorial-program");
  }

  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("active", screen.id === targetId);
  });

  const titleByScreen = {
    "main-menu": "Main menu",
    "files-menu": "Files menu",
    "scan-project": "Scan - Pick project",
    "scan-room": "Scan - Pick room",
    "scan-run": "Run scan program",
    "files-view": "Files - View files",
    "files-add-project": "Files - Add project",
    "tutorial-program": "Tutorial program"
  };

  const layerByScreen = {
    "main-menu": "Main menu",
    "files-menu": "Files menu",
    "scan-project": "Scan - Pick project",
    "scan-room": "Scan - Pick room",
    "scan-run": "Run scan program",
    "files-view": "Files - View files",
    "files-add-project": "Files - Add project",
    "tutorial-program": "Tutorial program"
  };

  el.title.textContent = titleByScreen[key] || "Menu";
  document.title = layerByScreen[key] || "CEC Frontend Menu";
  el.btnHome.hidden = key === "main-menu";

  if (key !== "tutorial-program") {
    stopDictation();
  }
}

function initRecognition() {
  if (!SpeechRecognitionClass) {
    return;
  }

  recognition = new SpeechRecognitionClass();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";

  recognition.onresult = (event) => {
    let finalText = "";
    let interimText = "";

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalText += `${transcript} `;
      } else {
        interimText += transcript;
      }
    }

    if (finalText) {
      state.tutorialTranscript += finalText;
    }

    const combined = `${state.tutorialTranscript}${interimText}`.trim();
    el.tutorialDictation.textContent = combined || "Listening...";
  };

  recognition.onerror = () => {
    el.tutorialDictation.textContent = state.tutorialTranscript || "Microphone unavailable.";
  };
}

function startDictation() {
  if (!recognition) {
    initRecognition();
  }

  if (!recognition) {
    el.tutorialDictation.textContent = "Speech recognition not supported on this browser.";
    return;
  }

  try {
    recognition.start();
  } catch (error) {
    // Ignore start errors caused by repeated calls.
  }
}

function stopDictation() {
  if (!recognition) {
    return;
  }

  try {
    recognition.stop();
  } catch (error) {
    // Ignore stop errors caused by inactive recognition.
  }
}

function normalizeForMatch(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreTutorialAnswer(step, answerText) {
  const answerNorm = normalizeForMatch(answerText);
  const groups = step.answerGroups || [];
  const matchedGroups = groups.filter((group) =>
    group.some((phrase) => answerNorm.includes(normalizeForMatch(phrase)))
  ).length;

  const required = step.requiredGroups || groups.length;
  const isCorrect = answerNorm.length > 0 && matchedGroups >= required;

  return {
    isCorrect,
    matchedGroups,
    required,
    totalGroups: groups.length
  };
}

function setTutorialResultsMode(enabled) {
  if (!el.tutorialHud) {
    return;
  }

  el.tutorialHud.classList.toggle("show-results", enabled);
}

function setTutorialSaveError(message) {
  state.tutorialSaveError = message || "";
  if (!el.tutorialSaveError) {
    return;
  }

  if (state.tutorialSaveError) {
    el.tutorialSaveError.hidden = false;
    el.tutorialSaveError.textContent = state.tutorialSaveError;
  } else {
    el.tutorialSaveError.hidden = true;
    el.tutorialSaveError.textContent = "";
  }
}

function renderTutorialResults() {
  const total = tutorialSteps.length;
  const correct = state.tutorialResults.filter((result) => result.isCorrect).length;
  const percent = total ? Math.round((correct / total) * 100) : 0;

  el.tutorialScoreSummary.textContent = `Score: ${correct}/${total} (${percent}%)`;
  el.tutorialSaveStatus.textContent = state.tutorialSubmitted
    ? "Saved to backend project: tutorial"
    : "Saving to backend project: tutorial...";
  el.tutorialScoreList.innerHTML = "";

  state.tutorialResults.forEach((result, index) => {
    const item = document.createElement("li");
    item.classList.add("tutorial-score-item", result.isCorrect ? "is-correct" : "is-wrong");

    const status = document.createElement("div");
    status.textContent = `Step ${index + 1}: ${result.isCorrect ? "Correct" : "Wrong"} (${result.matchedGroups}/${result.totalGroups})`;
    item.appendChild(status);

    const rule = document.createElement("div");
    rule.classList.add("tutorial-score-rule");
    rule.textContent = `Rule: ${tutorialSteps[index].ruleText}`;
    item.appendChild(rule);

    el.tutorialScoreList.appendChild(item);
  });
}

function buildTutorialSessionId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  const second = String(now.getSeconds()).padStart(2, "0");
  const ms = String(now.getMilliseconds()).padStart(3, "0");
  return `${year}-${month}-${day}_${hour}-${minute}-${second}_${ms}`;
}

async function captureTutorialPhoto(stepIndex) {
  if (!el.cameraBg) {
    throw new Error("Camera feed unavailable");
  }

  const canvas = document.createElement("canvas");
  const width = el.cameraBg.videoWidth || 1280;
  const height = el.cameraBg.videoHeight || 720;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to read camera frame");
  }
  ctx.drawImage(el.cameraBg, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((resultBlob) => {
      if (!resultBlob) {
        reject(new Error("Failed to encode camera frame"));
        return;
      }
      resolve(resultBlob);
    }, "image/jpeg", 0.92);
  });

  const formData = new FormData();
  formData.append("image", blob, `step-${stepIndex + 1}.jpg`);
  formData.append("project", "tutorial");
  formData.append("building", "tutorial");
  formData.append("room", state.tutorialSessionId);
  formData.append("photo_label", tutorialSteps[stepIndex].photoLabel || `step_${stepIndex + 1}`);

  const response = await fetch(`${API_BASE}/api/capture`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Capture save failed (${response.status})`);
  }

  return response.json();
}

async function submitTutorialResults() {
  if (state.tutorialSubmitted || !state.tutorialResults.length) {
    return;
  }

  const payload = {
    session_id: state.tutorialSessionId,
    project: "tutorial",
    building: "tutorial",
    room: state.tutorialSessionId,
    steps: state.tutorialResults.map((result, index) => ({
      step_index: index + 1,
      question: tutorialSteps[index].questionPrompt,
      rule: tutorialSteps[index].ruleText,
      answer: result.answerText,
      is_correct: result.isCorrect,
      matched_groups: result.matchedGroups,
      required_groups: result.required,
      total_groups: result.totalGroups,
      photo_saved_as: result.photoSavedAs,
      photo_path: result.photoPath
    }))
  };

  try {
    await request("/api/tutorial/submit", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    state.tutorialSubmitted = true;
    setTutorialSaveError("");
    el.tutorialSaveStatus.textContent = "Saved to backend project: tutorial";
  } catch (error) {
    el.tutorialSaveStatus.textContent = `Save failed: ${error.message}`;
    setTutorialSaveError(`Save error: ${error.message}`);
  }
}

function renderTutorialStep() {
  const step = tutorialSteps[state.tutorialStepIndex];
  if (!step) {
    stopDictation();
    renderTutorialResults();
    setTutorialResultsMode(true);
    void submitTutorialResults();
    return;
  }

  setTutorialResultsMode(false);

  el.tutorialBlueprint.textContent = step.blueprint;

  if (state.tutorialPhase === "photo") {
    el.tutorialPrompt.textContent = `Step ${state.tutorialStepIndex + 1}: ${step.photoPrompt}`;
    el.tutorialDictation.textContent = "Waiting for question prompt...";
    el.btnTutorialPhotoDone.textContent = "Capture photo";
    return;
  }

  el.tutorialPrompt.textContent = `Step ${state.tutorialStepIndex + 1}: ${step.questionPrompt}`;
  el.btnTutorialPhotoDone.textContent = "Next step";
}

function startTutorialFlow() {
  state.tutorialStepIndex = 0;
  state.tutorialPhase = "photo";
  state.tutorialTranscript = "";
  state.tutorialResults = [];
  state.tutorialPhotos = {};
  state.tutorialSubmitted = false;
  state.tutorialSessionId = buildTutorialSessionId();
  el.tutorialSaveStatus.textContent = "Waiting to save results...";
  setTutorialSaveError("");
  setTutorialResultsMode(false);
  renderTutorialStep();
}

async function onTutorialPhotoCaptured() {
  if (state.tutorialStepIndex >= tutorialSteps.length) {
    startTutorialFlow();
    return;
  }

  const step = tutorialSteps[state.tutorialStepIndex];
  if (!step) {
    return;
  }

  if (state.tutorialPhase === "question") {
    stopDictation();

    const answerText = state.tutorialTranscript.trim();
    const result = scoreTutorialAnswer(step, answerText);
    const photo = state.tutorialPhotos[state.tutorialStepIndex] || {};

    state.tutorialResults.push({
      ...result,
      answerText,
      photoSavedAs: photo.savedAs || null,
      photoPath: photo.path || null
    });

    state.tutorialStepIndex += 1;
    state.tutorialPhase = "photo";
    state.tutorialTranscript = "";
    renderTutorialStep();
    return;
  }

  el.btnTutorialPhotoDone.disabled = true;
  el.btnTutorialPhotoDone.textContent = "Saving photo...";
  try {
    const capture = await captureTutorialPhoto(state.tutorialStepIndex);
    state.tutorialPhotos[state.tutorialStepIndex] = {
      savedAs: capture?.storage?.saved_as || null,
      path: capture?.storage?.path || null
    };
    el.tutorialDictation.textContent = "Photo saved. Now answer the question.";
  } catch (error) {
    el.tutorialDictation.textContent = "Photo was not saved. You can still answer the question.";
    setTutorialSaveError(`Photo save error on step ${state.tutorialStepIndex + 1}: ${error.message}`);
    state.tutorialPhotos[state.tutorialStepIndex] = { savedAs: null, path: null };
  } finally {
    el.btnTutorialPhotoDone.disabled = false;
  }

  state.tutorialPhase = "question";
  state.tutorialTranscript = "";
  renderTutorialStep();
  startDictation();
}

function setCameraStatus(message) {
  if (el.cameraStatus) {
    el.cameraStatus.textContent = `Camera: ${message}`;
  }
}

async function initCameraBackground() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !el.cameraBg) {
    setCameraStatus("not supported on this browser");
    return;
  }

  const strictBackCamera = {
    video: {
      facingMode: { exact: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    },
    audio: false
  };

  try {
    const stream = await navigator.mediaDevices.getUserMedia(strictBackCamera);

    el.cameraBg.srcObject = stream;
    await el.cameraBg.play();
    setCameraStatus("rear camera live");
  } catch (error) {
    setCameraStatus("rear camera unavailable or blocked");
  }
}

function setResult(node, message, ok = true) {
  node.textContent = message;
  node.classList.toggle("success", ok);
  node.classList.toggle("error", !ok);
}

function setOptions(select, values, placeholderText) {
  select.innerHTML = "";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = placeholderText;
  select.appendChild(placeholder);

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

async function refreshProjects() {
  try {
    const payload = await api.listProjects();
    state.projects = payload.projects || payload.data || payload || [];
    setOptions(el.scanProjectSelect, state.projects, "Choose a project");
    setOptions(el.filesProjectSelect, state.projects, "Choose a project");
    setResult(el.scanProjectResult, `Loaded ${state.projects.length} project(s).`);
  } catch (error) {
    setResult(el.scanProjectResult, `Unable to load projects: ${error.message}`, false);
  }
}

async function refreshRoomsForProject(projectValue) {
  if (!projectValue) {
    setOptions(el.scanRoomSelect, [], "Choose a room");
    setOptions(el.filesRoomSelect, [], "Choose a room");
    return;
  }

  try {
    const payload = await api.listRooms(projectValue);
    state.rooms = payload.rooms || payload.data || payload || [];
    setOptions(el.scanRoomSelect, state.rooms, "Choose a room");
    setOptions(el.filesRoomSelect, state.rooms, "Choose a room");
    setResult(el.scanRoomResult, `Loaded ${state.rooms.length} room(s).`);
  } catch (error) {
    setResult(el.scanRoomResult, `Unable to load rooms: ${error.message}`, false);
  }
}

async function checkHealth() {
  try {
    await api.health();
    el.apiStatus.textContent = `API connected: ${API_BASE}`;
  } catch (error) {
    el.apiStatus.textContent = `API offline: ${API_BASE}`;
  }
}

function getFileExtension(filename) {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

function canPreviewInline(filename) {
  const ext = getFileExtension(filename);
  return ["png", "jpg", "jpeg", "gif", "webp", "pdf"].includes(ext);
}

function closeFilesViewer() {
  if (!el.filesViewerHud) return;
  el.filesViewerHud.hidden = true;
  if (el.filesViewerImage) {
    el.filesViewerImage.hidden = true;
    el.filesViewerImage.src = "";
  }
  if (el.filesViewerFrame) {
    el.filesViewerFrame.hidden = true;
    el.filesViewerFrame.src = "about:blank";
  }
  currentViewerUrl = "";
}

function openFilesViewer(fileName, fileUrl) {
  if (!el.filesViewerHud) {
    window.open(fileUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const ext = getFileExtension(fileName);
  el.filesViewerTitle.textContent = fileName;
  currentViewerUrl = fileUrl;
  el.filesViewerHud.hidden = false;

  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) {
    el.filesViewerFrame.hidden = true;
    el.filesViewerFrame.src = "about:blank";
    el.filesViewerImage.hidden = false;
    el.filesViewerImage.src = fileUrl;
    return;
  }

  el.filesViewerImage.hidden = true;
  el.filesViewerImage.src = "";
  el.filesViewerFrame.hidden = false;
  el.filesViewerFrame.src = fileUrl;
}

function launchScanner() {
  window.location.href = "scanner.html";
}

function bindEvents() {
  el.btnHome.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnMainScan.addEventListener("click", () => {
    launchScanner();
  });

  el.btnMainFiles.addEventListener("click", () => {
    showScreen("files-menu");
  });

  el.btnMainTutorial.addEventListener("click", () => {
    showScreen("tutorial-program");
    startTutorialFlow();
  });

  el.btnFilesViewMenu.addEventListener("click", () => {
    showScreen("files-view");
  });

  el.btnFilesAddMenu.addEventListener("click", () => {
    showScreen("files-add-project");
  });

  el.btnFilesBackMain.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnScanBackMain.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnLoadProjects.addEventListener("click", refreshProjects);

  el.btnToRoom.addEventListener("click", () => {
    state.selectedProject = el.scanProjectSelect.value;
    if (!state.selectedProject) {
      setResult(el.scanProjectResult, "Pick a project before continuing.", false);
      return;
    }
    refreshRoomsForProject(state.selectedProject);
    showScreen("scan-room");
  });

  el.btnLoadRooms.addEventListener("click", () => {
    state.selectedProject = el.scanProjectSelect.value || state.selectedProject;
    refreshRoomsForProject(state.selectedProject);
  });

  el.btnToRunScan.addEventListener("click", () => {
    state.selectedRoom = el.scanRoomSelect.value;
    if (!state.selectedRoom) {
      setResult(el.scanRoomResult, "Pick a room before continuing.", false);
      return;
    }
    showScreen("scan-run");
  });

  el.btnRunScan.addEventListener("click", () => {
    el.scanRunBox.textContent = "run program";
  });

  el.filesProjectSelect.addEventListener("change", () => {
    refreshRoomsForProject(el.filesProjectSelect.value);
  });

  el.btnFilesViewBackMenu.addEventListener("click", () => {
    showScreen("files-menu");
  });

  el.btnFilesRefresh.addEventListener("click", async () => {
    const project = el.filesProjectSelect.value;
    const room = el.filesRoomSelect.value;

    if (!project || !room) {
      el.filesList.innerHTML = "";
      const item = document.createElement("li");
      item.textContent = "Select both project and room first.";
      item.classList.add("error");
      el.filesList.appendChild(item);
      return;
    }

    try {
      const payload = await api.listFiles(project, room);
      const files = payload.files || payload.data || payload || [];
      el.filesList.innerHTML = "";
      if (!files.length) {
        const item = document.createElement("li");
        item.textContent = "No files found.";
        el.filesList.appendChild(item);
        return;
      }

      files.forEach((name) => {
        const item = document.createElement("li");
        const label = document.createElement("span");
        label.textContent = name;

        const openBtn = document.createElement("button");
        openBtn.className = "ghost";
        openBtn.textContent = canPreviewInline(name) ? "View" : "Open";
        openBtn.addEventListener("click", () => {
          const baseUrl = `${API_BASE}/api/files/open?project=${encodeURIComponent(project)}&room=${encodeURIComponent(room)}&filename=${encodeURIComponent(name)}`;
          if (canPreviewInline(name)) {
            const previewUrl = `${API_BASE}/api/files/view?project=${encodeURIComponent(project)}&room=${encodeURIComponent(room)}&filename=${encodeURIComponent(name)}`;
            openFilesViewer(name, previewUrl);
          } else {
            window.open(baseUrl, "_blank", "noopener,noreferrer");
          }
        });

        item.appendChild(label);
        item.appendChild(openBtn);
        el.filesList.appendChild(item);
      });
    } catch (error) {
      el.filesList.innerHTML = "";
      const item = document.createElement("li");
      item.textContent = `Unable to load files: ${error.message}`;
      item.classList.add("error");
      el.filesList.appendChild(item);
    }
  });

  el.btnAddProject.addEventListener("click", async () => {
    const name = el.newProjectName.value.trim();
    if (!name) {
      setResult(el.addProjectResult, "Enter a project name.", false);
      return;
    }

    try {
      await api.addProject(name);
      setResult(el.addProjectResult, `Project created: ${name}`);
      el.newProjectName.value = "";
      await refreshProjects();
    } catch (error) {
      setResult(el.addProjectResult, `Unable to add project: ${error.message}`, false);
    }
  });

  el.btnFilesAddBackMenu.addEventListener("click", () => {
    showScreen("files-menu");
  });

  el.btnTutorialPhotoDone.addEventListener("click", onTutorialPhotoCaptured);

  if (el.btnTutorialRestart) {
    el.btnTutorialRestart.addEventListener("click", startTutorialFlow);
  }

  if (el.btnFilesViewerClose) {
    el.btnFilesViewerClose.addEventListener("click", closeFilesViewer);
  }

  if (el.btnFilesViewerOpenTab) {
    el.btnFilesViewerOpenTab.addEventListener("click", () => {
      if (currentViewerUrl) {
        window.open(currentViewerUrl, "_blank", "noopener,noreferrer");
      }
    });
  }

  if (el.filesViewerHud) {
    el.filesViewerHud.addEventListener("click", (event) => {
      if (event.target === el.filesViewerHud || event.target.classList.contains("files-viewer-backdrop")) {
        closeFilesViewer();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeFilesViewer();
    }
  });
}

async function init() {
  bindEvents();
  const params = new URLSearchParams(window.location.search);
  const startInTutorial = params.get("tutorial") === "1";

  if (startInTutorial) {
    showScreen("tutorial-program");
    startTutorialFlow();
  } else {
    showScreen("main-menu");
  }

  await initCameraBackground();
  await checkHealth();
  await refreshProjects();
}

init();
