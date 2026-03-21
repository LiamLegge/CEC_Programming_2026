const API_BASE = window.localStorage.getItem("cec_api_base") || "http://127.0.0.1:8000";

const state = {
  selectedProject: "",
  selectedRoom: "",
  projects: [],
  rooms: [],
  tutorialStepIndex: 0,
  tutorialPhase: "photo",
  tutorialTranscript: "",
  tutorialResults: []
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
  btnTutorialRestart: document.getElementById("btn-tutorial-restart")
};

const tutorialSteps = [
  {
    blueprint: "Electrical room - North wall",
    photoPrompt: "Take a photo of smoke alarm placement in this area.",
    questionPrompt: "Explain the smoke alarm placement rule for this room.",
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
    questionPrompt: "State the regulation for exposed live electrical parts.",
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
    questionPrompt: "Explain when a carbon monoxide alarm is required.",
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

function renderTutorialResults() {
  const total = tutorialSteps.length;
  const correct = state.tutorialResults.filter((result) => result.isCorrect).length;
  const percent = total ? Math.round((correct / total) * 100) : 0;

  el.tutorialScoreSummary.textContent = `Score: ${correct}/${total} (${percent}%)`;
  el.tutorialScoreList.innerHTML = "";

  state.tutorialResults.forEach((result, index) => {
    const item = document.createElement("li");
    item.classList.add("tutorial-score-item", result.isCorrect ? "is-correct" : "is-wrong");
    item.textContent = `Step ${index + 1}: ${result.isCorrect ? "Correct" : "Wrong"}`;
    el.tutorialScoreList.appendChild(item);
  });
}

function renderTutorialStep() {
  const step = tutorialSteps[state.tutorialStepIndex];
  if (!step) {
    stopDictation();
    renderTutorialResults();
    setTutorialResultsMode(true);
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
  setTutorialResultsMode(false);
  renderTutorialStep();
}

function onTutorialPhotoCaptured() {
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

    const result = scoreTutorialAnswer(step, state.tutorialTranscript);
    state.tutorialResults.push(result);

    state.tutorialStepIndex += 1;
    state.tutorialPhase = "photo";
    state.tutorialTranscript = "";
    renderTutorialStep();
    return;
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

function bindEvents() {
  el.btnHome.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnMainScan.addEventListener("click", () => {
    showScreen("scan-project");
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
        item.textContent = name;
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
