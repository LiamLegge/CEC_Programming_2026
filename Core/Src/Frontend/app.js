function resolveDefaultApiBase() {
  if (window.location.protocol === "file:") {
    return "http://127.0.0.1:8000";
  }

  const protocol = window.location.protocol === "https:" ? "https:" : "http:";
  const host = window.location.host;

  if (!host) {
    return "http://127.0.0.1:8000";
  }

  return `${protocol}//${host}`;
}

function isLoopbackHost(hostname) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function resolveApiBase() {
  const saved = window.localStorage.getItem("cec_api_base");
  if (!saved) {
    return resolveDefaultApiBase();
  }

  try {
    const url = new URL(saved, window.location.href);
    const pageIsLoopback = isLoopbackHost(window.location.hostname);
    const savedIsLoopback = isLoopbackHost(url.hostname);

    if (!pageIsLoopback && savedIsLoopback) {
      window.localStorage.removeItem("cec_api_base");
      return resolveDefaultApiBase();
    }

    return url.origin;
  } catch {
    window.localStorage.removeItem("cec_api_base");
    return resolveDefaultApiBase();
  }
}

const API_BASE = resolveApiBase();

const LANGUAGE_KEY = "cec_lang";

function resolveInitialLanguage() {
  const saved = (window.localStorage.getItem(LANGUAGE_KEY) || "").toLowerCase();
  if (saved === "fr" || saved === "en") {
    return saved;
  }
  return "fr";
}

// AI-assisted note: translation scaffolding was drafted with AI, then trimmed
// and revised during integration of the actual frontend flow.
const i18n = {
  fr: {
    docTitle: "Menu Frontend CEC",
    menu: "Menu",
    mainMenu: "Menu principal",
    project: "Projet",
    tutorial: "Tutoriel",
    stakeholder: "Partie prenante",
    home: "Menu principal",
    cameraPrefix: "Caméra",
    apiConnected: "API connectée : {base}",
    apiOffline: "API hors ligne : {base}",
    cameraStarting: "démarrage",
    cameraDisabledOffice: "désactivée (mode bureau)",
    cameraNeedsHttps: "HTTPS requis (ou localhost)",
    cameraUnsupported: "non prise en charge sur ce navigateur",
    cameraRearLive: "caméra arrière active",
    cameraRearPreferred: "caméra arrière préférée active",
    cameraAlternate: "caméra alternative active",
    cameraUnavailable: "caméra indisponible ou bloquée",
    listening: "Écoute...",
    micUnavailable: "Microphone indisponible.",
    speechUnsupported: "La reconnaissance vocale n'est pas prise en charge sur ce navigateur.",
    scoreSummary: "Score : {correct}/{total} ({percent}%)",
    saveWaiting: "En attente de sauvegarde des résultats...",
    saveInProgressTutorial: "Sauvegarde dans le projet backend : tutorial...",
    saveDoneTutorial: "Sauvegardé dans le projet backend : tutorial",
    saveFailed: "Échec de sauvegarde : {error}",
    saveErrorLabel: "Erreur de sauvegarde : {error}",
    stepResult: "Étape {step} : {status} ({matched}/{total})",
    correct: "Correct",
    wrong: "Incorrect",
    ruleLabel: "Règle : {rule}",
    capturePhoto: "Prendre une photo",
    nextStep: "Étape suivante",
    waitingQuestionPrompt: "En attente de la question...",
    savingPhoto: "Sauvegarde photo...",
    photoSavedAnswerNow: "Photo sauvegardée. Répondez maintenant à la question.",
    photoNotSavedAnswerStill: "La photo n'a pas été sauvegardée. Vous pouvez quand même répondre.",
    photoSaveErrorStep: "Erreur de sauvegarde photo à l'étape {step} : {error}",
    loadedProjects: "{count} projet(s) chargé(s).",
    loadedBuildings: "{count} bâtiment(s) chargé(s).",
    loadedRooms: "{count} salle(s) chargée(s).",
    loadedItems: "{count} élément(s) chargé(s).",
    savedItemsForRoom: "{count} élément(s) sauvegardé(s) pour {room}.",
    unableLoadProjects: "Impossible de charger les projets : {error}",
    unableLoadBuildings: "Impossible de charger les bâtiments : {error}",
    unableLoadRooms: "Impossible de charger les salles : {error}",
    unableLoadChecklist: "Impossible de charger la checklist : {error}",
    unableCreateProjectSetup: "Impossible de créer le projet : {error}",
    checklistInvalidJson: "JSON checklist invalide : {error}",
    selectProjectBuildingRoom: "Sélectionnez d'abord un projet, un bâtiment et une salle.",
    addAtLeastOneChecklistItem: "Ajoutez au moins un élément de checklist non vide.",
    noMethodologyItems: "Aucun élément de méthodologie. Ajoutez au moins un élément.",
    itemLabel: "Élément {index}",
    remove: "Supprimer",
    checklistItemTextPlaceholder: "Texte de l'élément checklist",
    methodologyPlaceholder: "Méthodologie / instructions pour l'inspecteur",
    requireMeasurement: "Exiger une mesure à la capture photo",
    measurementPromptPlaceholder: "Invite de mesure (ex. largeur maximale de fissure)",
    measurementUnitPlaceholder: "Unité (mm, cm, degrés, etc.)",
    noProjectsFound: "Aucun projet trouvé.",
    noBuildingsFound: "Aucun bâtiment trouvé pour ce projet.",
    noRoomsFound: "Aucune salle trouvée pour ce bâtiment.",
    noFilesFound: "Aucun fichier trouvé.",
    view: "Voir",
    open: "Ouvrir",
    unableLoadFiles: "Impossible de charger les fichiers : {error}",
    enterProjectName: "Entrez un nom de projet.",
    enterAtLeastOneRoom: "Entrez au moins une salle (une par ligne).",
    projectSetupCreated: "Projet créé : {name}",
    selectProjectAndBuilding: "Sélectionnez d'abord un projet et un bâtiment.",
    launchScan: "Lancement du scan détecteur pour {room}...",
    compareProjectBuilding: "Projet : {project} · Bâtiment : {building}",
    loadingRooms: "Chargement des salles...",
    chooseRoom: "Choisir une salle",
    noRoomsFoundShort: "Aucune salle trouvée",
    arHintPlace: "Pointez la surface et touchez pour placer la photo",
    arHintDrag: "Glissez pour regarder autour, touchez pour placer la photo",
    similarityMatch: "{percent}% de correspondance",
    difference: "Différence",
    assessmentSaving: "Sauvegarde...",
    assessmentSaved: "Évaluation sauvegardée !",
    saveAssessment: "Sauvegarder l'évaluation",
    saveFailedShort: "Échec de sauvegarde",
    stakeholderHeader: "Partie prenante - Méthodologie de checklist",
    stakeholderDesc: "Flux bureau pour entrepreneurs et parties prenantes afin de définir la méthodologie d'inspection et les mesures requises.",
    checklistTitleLabel: "Titre de la checklist",
    loadRoomChecklist: "Charger la checklist de la salle",
    addItem: "Ajouter un élément",
    saveMethodology: "Sauvegarder la méthodologie",
    backToMainMenu: "Retour au menu principal",
    existingProject: "Projet existant",
    addProject: "Ajouter un projet",
    back: "Retour",
    reloadProjects: "Recharger les projets",
    projectNamePlaceholder: "Nom du projet",
    buildingNamePlaceholder: "Nom du bâtiment (optionnel, défaut BuildingA)",
    blueprintFile: "Fichier de plan",
    roomsPerLine: "Salles (une par ligne)",
    checklistJsonPerRoom: "JSON checklist par salle",
    createProjectSetup: "Créer la configuration du projet",
    pickBuilding: "Projet - Choisir un bâtiment",
    backToProject: "Retour au projet",
    reloadBuildings: "Recharger les bâtiments",
    chooseFlow: "Projet - Choisir le flux",
    scan: "Scan",
    files: "Fichiers",
    backToBuilding: "Retour au bâtiment",
    scanChooseMode: "Scan - Choisir le mode",
    backToProjectFlow: "Retour au flux projet",
    detectorScan: "Scan détecteur",
    compareScansAr: "Comparer les scans (RA)",
    waiting: "En attente...",
    backToScanModes: "Retour aux modes de scan",
    compareScansTitle: "Comparer les scans",
    selectRoomLabel: "Salle",
    selectRoom: "Sélectionner une salle",
    previousPhotosTap: "Photos précédentes — touchez pour superposer",
    noPhotosYetTitle: "Aucune photo pour le moment",
    noPhotosYetSub: "Téléversez une photo ou capturez-en une en mode scan.",
    uploadPhoto: "Téléverser une photo",
    assessment: "Évaluation",
    previous: "Précédente",
    current: "Actuelle",
    changedPrompt: "Comment ce constat a-t-il évolué ?",
    improved: "Amélioré",
    stable: "Stable",
    worsened: "Détérioré",
    filesPickRoom: "Fichiers - Choisir une salle",
    reloadRooms: "Recharger les salles",
    filePreview: "Aperçu du fichier",
    openInNewTab: "Ouvrir dans un nouvel onglet",
    close: "Fermer",
    prompts: "Prompts",
    blueprint: "Plan",
    dictation: "Dictée",
    pressTutorialToBegin: "Appuyez sur Tutoriel pour commencer.",
    completeTutorialToScore: "Complétez le tutoriel pour voir votre score.",
    restartTutorial: "Redémarrer le tutoriel",
    enableMotionTrackingAr: "Activer le suivi de mouvement pour la RA",
    enableMotionSensors: "Activer les capteurs de mouvement"
  },
  en: {}
};

i18n.en = {
  ...i18n.fr,
  docTitle: "CEC Frontend Menu",
  menu: "Menu",
  mainMenu: "Main menu",
  project: "Project",
  tutorial: "Tutorial",
  stakeholder: "Stakeholder",
  home: "Main menu",
  cameraPrefix: "Camera",
  apiConnected: "API connected: {base}",
  apiOffline: "API offline: {base}",
  cameraStarting: "starting",
  cameraDisabledOffice: "disabled (office mode)",
  cameraNeedsHttps: "requires HTTPS (or localhost)",
  cameraUnsupported: "not supported on this browser",
  cameraRearLive: "rear camera live",
  cameraRearPreferred: "rear-preferred camera live",
  cameraAlternate: "alternate camera live",
  cameraUnavailable: "camera unavailable or blocked",
  listening: "Listening...",
  micUnavailable: "Microphone unavailable.",
  speechUnsupported: "Speech recognition not supported on this browser.",
  scoreSummary: "Score: {correct}/{total} ({percent}%)",
  saveWaiting: "Waiting to save results...",
  saveInProgressTutorial: "Saving to backend project: tutorial...",
  saveDoneTutorial: "Saved to backend project: tutorial",
  saveFailed: "Save failed: {error}",
  saveErrorLabel: "Save error: {error}",
  stepResult: "Step {step}: {status} ({matched}/{total})",
  correct: "Correct",
  wrong: "Wrong",
  ruleLabel: "Rule: {rule}",
  capturePhoto: "Capture photo",
  nextStep: "Next step",
  waitingQuestionPrompt: "Waiting for question prompt...",
  savingPhoto: "Saving photo...",
  photoSavedAnswerNow: "Photo saved. Now answer the question.",
  photoNotSavedAnswerStill: "Photo was not saved. You can still answer the question.",
  photoSaveErrorStep: "Photo save error on step {step}: {error}",
  loadedProjects: "Loaded {count} project(s).",
  loadedBuildings: "Loaded {count} building(s).",
  loadedRooms: "Loaded {count} room(s).",
  loadedItems: "Loaded {count} item(s).",
  savedItemsForRoom: "Saved {count} item(s) for {room}.",
  unableLoadProjects: "Unable to load projects: {error}",
  unableLoadBuildings: "Unable to load buildings: {error}",
  unableLoadRooms: "Unable to load rooms: {error}",
  unableLoadChecklist: "Unable to load checklist: {error}",
  unableCreateProjectSetup: "Unable to create project setup: {error}",
  checklistInvalidJson: "Checklist JSON invalid: {error}",
  selectProjectBuildingRoom: "Select project, building, and room first.",
  addAtLeastOneChecklistItem: "Add at least one non-empty checklist item.",
  noMethodologyItems: "No methodology items yet. Add at least one item.",
  itemLabel: "Item {index}",
  remove: "Remove",
  checklistItemTextPlaceholder: "Checklist item text",
  methodologyPlaceholder: "Methodology / instructions for inspector",
  requireMeasurement: "Require measurement on photo capture",
  measurementPromptPlaceholder: "Measurement prompt (e.g. crack width at widest point)",
  measurementUnitPlaceholder: "Unit (mm, cm, degrees, etc.)",
  noProjectsFound: "No projects found.",
  noBuildingsFound: "No buildings found for this project.",
  noRoomsFound: "No rooms found for this building.",
  noFilesFound: "No files found.",
  view: "View",
  open: "Open",
  unableLoadFiles: "Unable to load files: {error}",
  enterProjectName: "Enter a project name.",
  enterAtLeastOneRoom: "Enter at least one room (one per line).",
  projectSetupCreated: "Project setup created: {name}",
  selectProjectAndBuilding: "Select a project and building first.",
  launchScan: "Launching detector scan for {room}...",
  compareProjectBuilding: "Project: {project} · Building: {building}",
  loadingRooms: "Loading rooms...",
  chooseRoom: "Choose a room",
  noRoomsFoundShort: "No rooms found",
  arHintPlace: "Point at the surface and tap to place the photo",
  arHintDrag: "Drag to look around, tap to place the photo",
  similarityMatch: "{percent}% match",
  difference: "Difference",
  assessmentSaving: "Saving...",
  assessmentSaved: "Assessment saved!",
  saveAssessment: "Save Assessment",
  saveFailedShort: "Save failed",
  stakeholderHeader: "Stakeholder - Checklist Methodology",
  stakeholderDesc: "Desktop workflow for contractors and stakeholders to define inspection methodology and required measurements.",
  checklistTitleLabel: "Checklist title",
  loadRoomChecklist: "Load room checklist",
  addItem: "Add item",
  saveMethodology: "Save methodology",
  backToMainMenu: "Back to main menu",
  existingProject: "Existing project",
  addProject: "Add project",
  back: "Back",
  reloadProjects: "Reload projects",
  projectNamePlaceholder: "Project name",
  buildingNamePlaceholder: "Building name (optional, default BuildingA)",
  blueprintFile: "Blueprint file",
  roomsPerLine: "Rooms (one per line)",
  checklistJsonPerRoom: "Checklist JSON per room",
  createProjectSetup: "Create project setup",
  pickBuilding: "Project - Pick building",
  backToProject: "Back to project",
  reloadBuildings: "Reload buildings",
  chooseFlow: "Project - Choose flow",
  scan: "Scan",
  files: "Files",
  backToBuilding: "Back to building",
  scanChooseMode: "Scan - Choose mode",
  backToProjectFlow: "Back to project flow",
  detectorScan: "Detector scan",
  compareScansAr: "Compare scans (AR)",
  waiting: "Waiting...",
  backToScanModes: "Back to scan modes",
  compareScansTitle: "Compare Scans",
  selectRoomLabel: "Room",
  selectRoom: "Select a room",
  previousPhotosTap: "Previous photos — tap to overlay",
  noPhotosYetTitle: "No photos yet",
  noPhotosYetSub: "Upload a photo or capture one in scan mode.",
  uploadPhoto: "Upload photo",
  assessment: "Assessment",
  previous: "Previous",
  current: "Current",
  changedPrompt: "How has this finding changed?",
  improved: "Improved",
  stable: "Stable",
  worsened: "Worsened",
  filesPickRoom: "Files - Pick room",
  reloadRooms: "Reload rooms",
  filePreview: "File preview",
  openInNewTab: "Open in new tab",
  close: "Close",
  prompts: "Prompts",
  blueprint: "Blueprint",
  dictation: "Dictation",
  pressTutorialToBegin: "Press Tutorial to begin.",
  completeTutorialToScore: "Complete the tutorial to see your score.",
  restartTutorial: "Restart tutorial",
  enableMotionTrackingAr: "Enable motion tracking for AR",
  enableMotionSensors: "Enable Motion Sensors"
};

function t(key, vars = {}) {
  const lang = state.language === "en" ? "en" : "fr";
  let value = i18n[lang][key] ?? i18n.en[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => {
    value = value.replaceAll(`{${k}}`, String(v));
  });
  return value;
}

const state = {
  language: resolveInitialLanguage(),
  currentScreen: "main-menu",
  selectedProject: "",
  selectedBuilding: "",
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
  tutorialSaveError: "",
  compareProject: "",
  compareBuilding: "",
  compareRoomMap: {},
  comparePhotos: [],
  compareSelectedSrc: "",
  capturedBlob: null,
  assessChange: "",
  stakeholderItems: []
};

const screens = {
  "main-menu": "screen-main-menu",
  "stakeholder-methods": "screen-stakeholder-methods",
  "project-select": "screen-project-select",
  "project-existing": "screen-project-existing",
  "project-add": "screen-project-add",
  "building-select": "screen-building-select",
  "project-branch": "screen-project-branch",
  "scan-program": "screen-scan-program",
  "compare-scans": "screen-compare-scans",
  "compare-assess": "screen-compare-assess",
  "files-room": "screen-files-room",
  "tutorial-program": "screen-tutorial-program"
};

const el = {
  title: document.getElementById("screen-title"),
  btnLangToggle: document.getElementById("btn-lang-toggle"),
  apiStatus: document.getElementById("api-status"),
  cameraStatus: document.getElementById("camera-status"),
  cameraBg: document.getElementById("camera-bg"),
  btnHome: document.getElementById("btn-home"),

  btnMainProject: document.getElementById("btn-main-project"),
  btnMainTutorial: document.getElementById("btn-main-tutorial"),
  btnMainStakeholder: document.getElementById("btn-main-stakeholder"),

  stakeholderProjectSelect: document.getElementById("stakeholder-project-select"),
  stakeholderBuildingSelect: document.getElementById("stakeholder-building-select"),
  stakeholderRoomSelect: document.getElementById("stakeholder-room-select"),
  stakeholderTitle: document.getElementById("stakeholder-title"),
  stakeholderItemList: document.getElementById("stakeholder-item-list"),
  stakeholderResult: document.getElementById("stakeholder-result"),
  btnStakeholderLoad: document.getElementById("btn-stakeholder-load"),
  btnStakeholderAddItem: document.getElementById("btn-stakeholder-add-item"),
  btnStakeholderSave: document.getElementById("btn-stakeholder-save"),
  btnStakeholderBackMain: document.getElementById("btn-stakeholder-back-main"),

  btnProjectExisting: document.getElementById("btn-project-existing"),
  btnProjectAdd: document.getElementById("btn-project-add"),
  btnProjectBackMain: document.getElementById("btn-project-back-main"),
  btnExistingBackProject: document.getElementById("btn-existing-back-project"),
  btnAddBackProject: document.getElementById("btn-add-back-project"),
  projectButtons: document.getElementById("project-buttons"),
  btnLoadProjects: document.getElementById("btn-load-projects"),
  projectSelectResult: document.getElementById("project-select-result"),

  buildingButtons: document.getElementById("building-buttons"),
  btnBuildingBackProject: document.getElementById("btn-building-back-project"),
  btnLoadBuildings: document.getElementById("btn-load-buildings"),
  buildingSelectResult: document.getElementById("building-select-result"),

  btnProjectScan: document.getElementById("btn-project-scan"),
  btnProjectFiles: document.getElementById("btn-project-files"),
  btnBranchBackBuilding: document.getElementById("btn-branch-back-building"),

  btnScanBackBranch: document.getElementById("btn-scan-back-branch"),
  btnScanCompare: document.getElementById("btn-scan-compare"),

  btnFilesBackBranch: document.getElementById("btn-files-back-branch"),
  filesRoomSelect: document.getElementById("files-room-select"),
  roomButtons: document.getElementById("room-buttons"),
  btnLoadRooms: document.getElementById("btn-load-rooms"),
  filesRoomResult: document.getElementById("files-room-result"),

  btnRunScan: document.getElementById("btn-run-scan"),
  scanRunBox: document.getElementById("scan-run-box"),

  btnFilesRefresh: document.getElementById("btn-files-refresh"),
  filesList: document.getElementById("files-list"),
  filesViewerHud: document.getElementById("files-viewer-hud"),
  filesViewerTitle: document.getElementById("files-viewer-title"),
  filesViewerImage: document.getElementById("files-viewer-image"),
  filesViewerFrame: document.getElementById("files-viewer-frame"),
  btnFilesViewerOpenTab: document.getElementById("btn-files-viewer-open-tab"),
  btnFilesViewerClose: document.getElementById("btn-files-viewer-close"),

  newProjectName: document.getElementById("new-project-name"),
  newBuildingName: document.getElementById("new-building-name"),
  newProjectBlueprint: document.getElementById("new-project-blueprint"),
  newProjectRooms: document.getElementById("new-project-rooms"),
  newProjectChecklists: document.getElementById("new-project-checklists"),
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
  btnTutorialRestart: document.getElementById("btn-tutorial-restart"),

  btnCompareBack: document.getElementById("btn-compare-back"),
  compareProjectLabel: document.getElementById("compare-project-label"),
  compareRoomSelect: document.getElementById("compare-room-select"),
  compareUpload: document.getElementById("compare-upload"),
  comparePhotoGrid: document.getElementById("compare-photo-grid"),
  compareEmpty: document.getElementById("compare-empty"),

  screenOverlay: document.getElementById("screen-compare-overlay"),
  arCanvasLayer: document.getElementById("ar-canvas-layer"),
  arDiffCanvas: document.getElementById("ar-diff-canvas"),
  arSimilarity: document.getElementById("ar-similarity"),
  arHint: document.getElementById("ar-hint"),
  arPermissionOverlay: document.getElementById("ar-permission-overlay"),
  btnArPermission: document.getElementById("btn-ar-permission"),
  btnArReset: document.getElementById("btn-ar-reset"),
  btnOverlayClose: document.getElementById("btn-overlay-close"),
  btnOverlayCapture: document.getElementById("btn-overlay-capture"),

  assessPrevImg: document.getElementById("assess-prev-img"),
  assessCurrImg: document.getElementById("assess-curr-img"),
  assessNotes: document.getElementById("assess-notes"),
  btnAssessBack: document.getElementById("btn-assess-back"),
  btnAssessSave: document.getElementById("btn-assess-save")
};

function setLabelText(selector, text) {
  const label = document.querySelector(selector);
  if (label && label.firstChild) {
    label.firstChild.textContent = `${text} `;
  }
}

function applyStaticTranslations() {
  document.documentElement.lang = state.language;
  if (el.btnLangToggle) {
    el.btnLangToggle.textContent = state.language === "fr" ? "EN" : "FR";
  }

  const setText = (selector, text) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = text;
  };

  const setLabel = (selector, text) => {
    const node = document.querySelector(selector);
    if (node && node.firstChild) {
      node.firstChild.textContent = `${text} `;
    }
  };

  setText("#screen-main-menu h3", t("mainMenu"));
  if (el.btnHome) el.btnHome.textContent = t("home");
  if (el.btnMainProject) el.btnMainProject.textContent = t("project");
  if (el.btnMainTutorial) el.btnMainTutorial.textContent = t("tutorial");
  if (el.btnMainStakeholder) el.btnMainStakeholder.textContent = t("stakeholder");

  setText("#screen-stakeholder-methods h3", t("stakeholderHeader"));
  setText("#screen-stakeholder-methods .muted", t("stakeholderDesc"));
  setLabel("#screen-stakeholder-methods .stakeholder-grid label:nth-child(1)", t("project"));
  setLabel("#screen-stakeholder-methods .stakeholder-grid label:nth-child(2)", state.language === "fr" ? "Bâtiment" : "Building");
  setLabel("#screen-stakeholder-methods .stakeholder-grid label:nth-child(3)", t("selectRoomLabel"));
  setLabel("label[style='width:100%']", t("checklistTitleLabel"));
  setText("#btn-stakeholder-load", t("loadRoomChecklist"));
  setText("#btn-stakeholder-add-item", t("addItem"));
  setText("#btn-stakeholder-save", t("saveMethodology"));
  setText("#btn-stakeholder-back-main", t("backToMainMenu"));

  setText("#screen-project-select h3", t("project"));
  setText("#btn-project-existing", t("existingProject"));
  setText("#btn-project-add", t("addProject"));
  setText("#btn-project-back-main", t("backToMainMenu"));

  setText("#screen-project-existing h3", t("existingProject"));
  setText("#btn-existing-back-project", t("back"));
  setText("#btn-load-projects", t("reloadProjects"));

  setText("#screen-project-add h3", t("addProject"));
  if (el.newProjectName) el.newProjectName.placeholder = t("projectNamePlaceholder");
  if (el.newBuildingName) el.newBuildingName.placeholder = t("buildingNamePlaceholder");
  const blueprintInput = document.getElementById("new-project-blueprint");
  const roomsInput = document.getElementById("new-project-rooms");
  const checklistsInput = document.getElementById("new-project-checklists");
  if (blueprintInput?.parentElement?.firstChild) {
    blueprintInput.parentElement.firstChild.textContent = `${t("blueprintFile")} `;
  }
  if (roomsInput?.parentElement?.firstChild) {
    roomsInput.parentElement.firstChild.textContent = `${t("roomsPerLine")} `;
  }
  if (checklistsInput?.parentElement?.firstChild) {
    checklistsInput.parentElement.firstChild.textContent = `${t("checklistJsonPerRoom")} `;
  }
  setText("#btn-add-project", t("createProjectSetup"));
  setText("#btn-add-back-project", t("back"));

  setText("#screen-building-select h3", t("pickBuilding"));
  setText("#btn-building-back-project", t("backToProject"));
  setText("#btn-load-buildings", t("reloadBuildings"));

  setText("#screen-project-branch h3", t("chooseFlow"));
  setText("#btn-project-scan", t("scan"));
  setText("#btn-project-files", t("files"));
  setText("#btn-branch-back-building", t("backToBuilding"));

  setText("#screen-scan-program h3", t("scanChooseMode"));
  setText("#btn-scan-back-branch", t("backToProjectFlow"));
  setText("#btn-run-scan", t("detectorScan"));
  setText("#btn-scan-compare", t("compareScansAr"));
  if (el.scanRunBox && (el.scanRunBox.textContent || "").trim() === "Waiting...") {
    el.scanRunBox.textContent = t("waiting");
  }

  setText("#btn-compare-back", t("backToScanModes"));
  setText("#screen-compare-scans h3", t("compareScansTitle"));
  const compareRoomSelect = document.getElementById("compare-room-select");
  if (compareRoomSelect?.parentElement?.firstChild) {
    compareRoomSelect.parentElement.firstChild.textContent = `${t("selectRoomLabel")} `;
  }
  setText("#screen-compare-scans .section-label", t("previousPhotosTap"));
  setText("#compare-empty .empty-title", t("noPhotosYetTitle"));
  setText("#compare-empty .empty-sub", t("noPhotosYetSub"));
  const uploadLabel = document.querySelector(".compare-upload-label");
  if (uploadLabel && uploadLabel.firstChild) uploadLabel.firstChild.textContent = `${t("uploadPhoto")} `;

  setText("#screen-compare-assess h3", t("assessment"));
  setText(".compare-col .compare-label", t("previous"));
  setText(".compare-col:nth-child(2) .compare-label", t("current"));
  setText(".assess-prompt", t("changedPrompt"));
  setText(".assess-improved", t("improved"));
  setText(".assess-stable", t("stable"));
  setText(".assess-worsened", t("worsened"));
  if (el.assessNotes) el.assessNotes.placeholder = state.language === "fr" ? "Ajouter des observations..." : "Add observations...";

  setText("#screen-files-room h3", t("filesPickRoom"));
  setText("#btn-files-back-branch", t("backToProjectFlow"));
  setText("#btn-load-rooms", t("reloadRooms"));

  setText("#btn-assess-save", t("saveAssessment"));
  setText("#files-viewer-title", t("filePreview"));
  setText("#btn-files-viewer-open-tab", t("openInNewTab"));
  setText("#btn-files-viewer-close", t("close"));

  setText(".blueprint-card .hud-label", t("blueprint"));
  setText(".prompt-card .hud-label", t("prompts"));
  setText(".dictation-card .hud-label", t("dictation"));
  setText("#tutorial-prompt", t("pressTutorialToBegin"));
  setText("#tutorial-score-summary", t("completeTutorialToScore"));
  setText("#btn-tutorial-restart", t("restartTutorial"));
  setText("#ar-permission-overlay p", t("enableMotionTrackingAr"));
  setText("#btn-ar-permission", t("enableMotionSensors"));
}

function setLanguage(language) {
  state.language = language === "en" ? "en" : "fr";
  window.localStorage.setItem(LANGUAGE_KEY, state.language);
  applyStaticTranslations();
  showScreen(state.currentScreen || "main-menu");
  renderStakeholderItems();
  renderTutorialStep();
  if (state.selectedProject && state.selectedBuilding) {
    void initCompareScans();
  }
  void checkHealth();
}

function toggleLanguage() {
  setLanguage(state.language === "fr" ? "en" : "fr");
}

// AI-assisted note: tutorial step template came from an AI draft and was
// refined by the team to match project prompts and verification behavior.
const tutorialSteps = [
  {
    blueprint: "Electrical room - North wall",
    blueprintFr: "Salle électrique - mur nord",
    photoPrompt: "Capture the smoke alarm placement in this area.",
    photoPromptFr: "Prenez une photo de l'emplacement du détecteur de fumée dans cette zone.",
    photoLabel: "smoke_alarm_placement",
    questionPrompt: "Describe the smoke alarm placement rule for this room.",
    questionPromptFr: "Décrivez la règle d'emplacement du détecteur de fumée pour cette salle.",
    ruleText: "Smoke alarms must be installed in every dwelling unit and on each storey, including basements.",
    ruleTextFr: "Des détecteurs de fumée doivent être installés dans chaque logement et à chaque étage, y compris les sous-sols.",
    answerGroups: [
      ["smoke alarm", "smoke detector", "détecteur de fumée", "alarme de fumée"],
      ["dwelling unit", "each unit", "every dwelling", "logement", "unité d'habitation"],
      ["storey", "floor", "level", "étage", "niveau", "sous-sol"]
    ],
    requiredGroups: 2
  },
  {
    blueprint: "Garage access corridor",
    blueprintFr: "Corridor d'accès au garage",
    photoPrompt: "Capture any area where exposed live parts could be present.",
    photoPromptFr: "Prenez une photo de toute zone où des parties sous tension exposées peuvent être présentes.",
    photoLabel: "exposed_live_electrical_parts",
    questionPrompt: "Describe the regulation for exposed live electrical parts.",
    questionPromptFr: "Décrivez la réglementation pour les parties électriques sous tension exposées.",
    ruleText: "Exposed live electrical parts must be protected against accidental contact by enclosure, guarding, or inaccessible placement.",
    ruleTextFr: "Les parties électriques sous tension exposées doivent être protégées contre les contacts accidentels par enveloppe, garde ou emplacement inaccessible.",
    answerGroups: [
      ["exposed", "bare", "live part", "energized", "exposé", "partie sous tension"],
      ["accidental contact", "protect", "guard", "contact accidentel", "protéger", "garde"],
      ["inaccessible", "enclosed", "compartment", "inaccessible", "enveloppe", "compartiment"]
    ],
    requiredGroups: 2
  },
  {
    blueprint: "Mechanical area near heating unit",
    blueprintFr: "Zone mécanique près de l'unité de chauffage",
    photoPrompt: "Capture the carbon monoxide alarm location.",
    photoPromptFr: "Prenez une photo de l'emplacement de l'alarme de monoxyde de carbone.",
    photoLabel: "carbon_monoxide_alarm_location",
    questionPrompt: "Describe when a carbon monoxide alarm is required.",
    questionPromptFr: "Décrivez quand une alarme de monoxyde de carbone est requise.",
    ruleText: "A carbon monoxide alarm is required where a dwelling has a fuel-burning appliance or direct access to an indoor garage.",
    ruleTextFr: "Une alarme de monoxyde de carbone est requise lorsqu'un logement possède un appareil à combustion ou un accès direct à un garage intérieur.",
    answerGroups: [
      ["carbon monoxide", "co alarm", "co detector", "monoxyde de carbone", "alarme co", "détecteur co"],
      ["heating appliance", "heater", "furnace", "appareil à combustion", "chauffage", "fournaise"],
      ["garage", "direct access", "indoor parking", "accès direct", "garage intérieur"]
    ],
    requiredGroups: 2
  }
];

function tutorialText(step, enField, frField) {
  return state.language === "fr" ? step[frField] || step[enField] : step[enField];
}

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
  async setupProject(formData) {
    return request("/api/projects/setup", {
      method: "POST",
      body: formData
    });
  },
  async listBuildings(projectId) {
    return request(`/api/projects/${encodeURIComponent(projectId)}/buildings`, { method: "GET" });
  },
  async listRooms(projectId, buildingId) {
    const query = buildingId ? `?building=${encodeURIComponent(buildingId)}` : "";
    return request(`/api/projects/${encodeURIComponent(projectId)}/rooms${query}`, { method: "GET" });
  },
  async listFiles(projectId, buildingId, roomId) {
    return request(
      `/api/files?project=${encodeURIComponent(projectId)}&building=${encodeURIComponent(buildingId)}&room=${encodeURIComponent(roomId)}`,
      { method: "GET" }
    );
  },
  async getRoomChecklist(projectId, buildingId, roomId) {
    return request(
      `/api/checklist/room?project=${encodeURIComponent(projectId)}&building=${encodeURIComponent(buildingId)}&room=${encodeURIComponent(roomId)}`,
      { method: "GET" }
    );
  },
  async saveRoomChecklist(payload) {
    return request("/api/checklist/room", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }
};

async function request(path, options) {
  const headers = { ...(options.headers || {}) };
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!isFormData) {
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
  state.currentScreen = key;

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
    "main-menu": state.language === "fr" ? "Menu principal" : "Main menu",
    "stakeholder-methods": state.language === "fr" ? "Méthodologie partie prenante" : "Stakeholder methodology",
    "project-select": state.language === "fr" ? "Projet" : "Project",
    "project-existing": state.language === "fr" ? "Projet existant" : "Existing project",
    "project-add": state.language === "fr" ? "Ajouter un projet" : "Add project",
    "building-select": state.language === "fr" ? "Projet - Choisir un bâtiment" : "Project - Pick building",
    "project-branch": state.language === "fr" ? "Projet - Choisir le flux" : "Project - Choose flow",
    "scan-program": state.language === "fr" ? "Scan - Choisir un mode" : "Scan - Choose mode",
    "compare-scans": state.language === "fr" ? "Comparer les scans" : "Compare scans",
    "compare-assess": state.language === "fr" ? "Évaluation" : "Assessment",
    "files-room": state.language === "fr" ? "Fichiers - Choisir une salle" : "Files - Pick room",
    "tutorial-program": state.language === "fr" ? "Programme tutoriel" : "Tutorial program"
  };

  el.title.textContent = titleByScreen[key] || t("menu");
  document.title = t("docTitle");
  el.btnHome.hidden = key === "main-menu";

  const stakeholderView = key === "stakeholder-methods";
  const disableCameraBackground = stakeholderView || isStakeholderMode();
  document.body.classList.toggle("no-camera-bg", disableCameraBackground);

  if (disableCameraBackground && el.cameraBg?.srcObject) {
    const stream = el.cameraBg.srcObject;
    if (stream && typeof stream.getTracks === "function") {
      stream.getTracks().forEach((track) => track.stop());
    }
    el.cameraBg.srcObject = null;
    setCameraStatus(t("cameraDisabledOffice"));
  } else if (!disableCameraBackground && !el.cameraBg?.srcObject) {
    void initCameraBackground();
  }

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
  recognition.lang = state.language === "fr" ? "fr-CA" : "en-US";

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
    el.tutorialDictation.textContent = combined || t("listening");
  };

  recognition.onerror = () => {
    el.tutorialDictation.textContent = state.tutorialTranscript || t("micUnavailable");
  };
}

function startDictation() {
  if (!recognition) {
    initRecognition();
  }

  if (!recognition) {
    el.tutorialDictation.textContent = t("speechUnsupported");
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

  el.tutorialScoreSummary.textContent = t("scoreSummary", { correct, total, percent });
  el.tutorialSaveStatus.textContent = state.tutorialSubmitted
    ? t("saveDoneTutorial")
    : t("saveInProgressTutorial");
  el.tutorialScoreList.innerHTML = "";

  state.tutorialResults.forEach((result, index) => {
    const item = document.createElement("li");
    item.classList.add("tutorial-score-item", result.isCorrect ? "is-correct" : "is-wrong");

    const status = document.createElement("div");
    status.textContent = t("stepResult", {
      step: index + 1,
      status: result.isCorrect ? t("correct") : t("wrong"),
      matched: result.matchedGroups,
      total: result.totalGroups
    });
    item.appendChild(status);

    const rule = document.createElement("div");
    rule.classList.add("tutorial-score-rule");
    rule.textContent = t("ruleLabel", { rule: tutorialText(tutorialSteps[index], "ruleText", "ruleTextFr") });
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
      question: tutorialText(tutorialSteps[index], "questionPrompt", "questionPromptFr"),
      rule: tutorialText(tutorialSteps[index], "ruleText", "ruleTextFr"),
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
    el.tutorialSaveStatus.textContent = t("saveDoneTutorial");
  } catch (error) {
    el.tutorialSaveStatus.textContent = t("saveFailed", { error: error.message });
    setTutorialSaveError(t("saveErrorLabel", { error: error.message }));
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

  el.tutorialBlueprint.textContent = tutorialText(step, "blueprint", "blueprintFr");

  if (state.tutorialPhase === "photo") {
    el.tutorialPrompt.textContent = `${state.language === "fr" ? "Étape" : "Step"} ${state.tutorialStepIndex + 1}: ${tutorialText(step, "photoPrompt", "photoPromptFr")}`;
    el.tutorialDictation.textContent = t("waitingQuestionPrompt");
    el.btnTutorialPhotoDone.textContent = t("capturePhoto");
    return;
  }

  el.tutorialPrompt.textContent = `${state.language === "fr" ? "Étape" : "Step"} ${state.tutorialStepIndex + 1}: ${tutorialText(step, "questionPrompt", "questionPromptFr")}`;
  el.btnTutorialPhotoDone.textContent = t("nextStep");
}

function startTutorialFlow() {
  state.tutorialStepIndex = 0;
  state.tutorialPhase = "photo";
  state.tutorialTranscript = "";
  state.tutorialResults = [];
  state.tutorialPhotos = {};
  state.tutorialSubmitted = false;
  state.tutorialSessionId = buildTutorialSessionId();
  el.tutorialSaveStatus.textContent = t("saveWaiting");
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
  el.btnTutorialPhotoDone.textContent = t("savingPhoto");
  try {
    const capture = await captureTutorialPhoto(state.tutorialStepIndex);
    state.tutorialPhotos[state.tutorialStepIndex] = {
      savedAs: capture?.storage?.saved_as || null,
      path: capture?.storage?.path || null
    };
    el.tutorialDictation.textContent = t("photoSavedAnswerNow");
  } catch (error) {
    el.tutorialDictation.textContent = t("photoNotSavedAnswerStill");
    setTutorialSaveError(t("photoSaveErrorStep", { step: state.tutorialStepIndex + 1, error: error.message }));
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
    el.cameraStatus.textContent = `${t("cameraPrefix")}: ${message}`;
  }
}

async function initCameraBackground() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !el.cameraBg) {
    if (!window.isSecureContext) {
      setCameraStatus(t("cameraNeedsHttps"));
    } else {
      setCameraStatus(t("cameraUnsupported"));
    }
    return;
  }

  const existing = el.cameraBg.srcObject;
  if (existing && typeof existing.getTracks === "function") {
    const liveTracks = existing.getTracks().filter((track) => track.readyState === "live");
    if (liveTracks.length) {
      try {
        await el.cameraBg.play();
        setCameraStatus("camera live");
        return;
      } catch (_) {
      }
    }
  }

  const strictBackCamera = {
    video: {
      facingMode: { exact: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    },
    audio: false
  };

  const fallbackCamera = {
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    },
    audio: false
  };

  const anyCamera = { video: true, audio: false };

  try {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia(strictBackCamera);
      setCameraStatus(t("cameraRearLive"));
    } catch (strictError) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(fallbackCamera);
        setCameraStatus(t("cameraRearPreferred"));
      } catch (fallbackError) {
        stream = await navigator.mediaDevices.getUserMedia(anyCamera);
        setCameraStatus(t("cameraAlternate"));
      }
    }

    el.cameraBg.srcObject = stream;
    await el.cameraBg.play();
  } catch (error) {
    setCameraStatus(t("cameraUnavailable"));
  }
}

async function ensureCameraBackgroundReady() {
  if (!el.cameraBg) return false;

  const stream = el.cameraBg.srcObject;
  if (stream && typeof stream.getTracks === "function") {
    const liveTracks = stream.getTracks().filter((track) => track.readyState === "live");
    if (liveTracks.length) {
      try {
        await el.cameraBg.play();
        return true;
      } catch (_) {
      }
    }
  }

  await initCameraBackground();
  const refreshed = el.cameraBg.srcObject;
  if (refreshed && typeof refreshed.getTracks === "function") {
    return refreshed.getTracks().some((track) => track.readyState === "live");
  }
  return false;
}

function setResult(node, message, ok = true) {
  node.textContent = message;
  node.classList.toggle("success", ok);
  node.classList.toggle("error", !ok);
}

function setOptions(select, values, placeholderText) {
  if (!select) return;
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

function normalizeStakeholderItem(item, index) {
  if (!item || typeof item !== "object") {
    return {
      id: `item_${index + 1}`,
      text: "",
      methodology: "",
      requires_measurement: false,
      measurement_prompt: "",
      measurement_unit: ""
    };
  }

  return {
    id: String(item.id || `item_${index + 1}`),
    text: String(item.text || ""),
    methodology: String(item.methodology || ""),
    requires_measurement: Boolean(item.requires_measurement),
    measurement_prompt: String(item.measurement_prompt || ""),
    measurement_unit: String(item.measurement_unit || "")
  };
}

function renderStakeholderItems() {
  if (!el.stakeholderItemList) return;
  el.stakeholderItemList.innerHTML = "";

  if (!state.stakeholderItems.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = t("noMethodologyItems");
    el.stakeholderItemList.appendChild(empty);
    return;
  }

  state.stakeholderItems.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "stakeholder-item";

    const top = document.createElement("div");
    top.className = "stakeholder-item-top";

    const itemLabel = document.createElement("strong");
    itemLabel.textContent = t("itemLabel", { index: index + 1 });
    top.appendChild(itemLabel);

    const removeBtn = document.createElement("button");
    removeBtn.className = "ghost";
    removeBtn.type = "button";
    removeBtn.textContent = t("remove");
    removeBtn.addEventListener("click", () => {
      state.stakeholderItems.splice(index, 1);
      renderStakeholderItems();
    });
    top.appendChild(removeBtn);

    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.placeholder = t("checklistItemTextPlaceholder");
    textInput.value = item.text;
    textInput.addEventListener("input", (event) => {
      state.stakeholderItems[index].text = event.target.value;
    });

    const methodInput = document.createElement("textarea");
    methodInput.rows = 2;
    methodInput.placeholder = t("methodologyPlaceholder");
    methodInput.value = item.methodology;
    methodInput.addEventListener("input", (event) => {
      state.stakeholderItems[index].methodology = event.target.value;
    });

    const measurementRow = document.createElement("div");
    measurementRow.className = "stakeholder-measurement-row";

    const requiresLabel = document.createElement("label");
    requiresLabel.className = "stakeholder-checkbox";
    const requiresBox = document.createElement("input");
    requiresBox.type = "checkbox";
    requiresBox.checked = item.requires_measurement;
    requiresBox.addEventListener("change", (event) => {
      state.stakeholderItems[index].requires_measurement = event.target.checked;
    });
    requiresLabel.appendChild(requiresBox);
    requiresLabel.appendChild(document.createTextNode(t("requireMeasurement")));

    const measurementPrompt = document.createElement("input");
    measurementPrompt.type = "text";
    measurementPrompt.placeholder = t("measurementPromptPlaceholder");
    measurementPrompt.value = item.measurement_prompt;
    measurementPrompt.addEventListener("input", (event) => {
      state.stakeholderItems[index].measurement_prompt = event.target.value;
    });

    const measurementUnit = document.createElement("input");
    measurementUnit.type = "text";
    measurementUnit.placeholder = t("measurementUnitPlaceholder");
    measurementUnit.value = item.measurement_unit;
    measurementUnit.addEventListener("input", (event) => {
      state.stakeholderItems[index].measurement_unit = event.target.value;
    });

    measurementRow.appendChild(requiresLabel);
    measurementRow.appendChild(measurementPrompt);
    measurementRow.appendChild(measurementUnit);

    row.appendChild(top);
    row.appendChild(textInput);
    row.appendChild(methodInput);
    row.appendChild(measurementRow);
    el.stakeholderItemList.appendChild(row);
  });
}

async function refreshStakeholderBuildings() {
  const project = el.stakeholderProjectSelect?.value || "";
  if (!project) {
    setOptions(el.stakeholderBuildingSelect, [], state.language === "fr" ? "Choisir un bâtiment" : "Select building");
    setOptions(el.stakeholderRoomSelect, [], state.language === "fr" ? "Choisir une salle" : "Select room");
    return;
  }

  try {
    const payload = await api.listBuildings(project);
    const buildings = payload.buildings || [];
    setOptions(el.stakeholderBuildingSelect, buildings, state.language === "fr" ? "Choisir un bâtiment" : "Select building");
    if (buildings.length) {
      el.stakeholderBuildingSelect.value = buildings[0];
      await refreshStakeholderRooms();
    }
  } catch (error) {
    setResult(el.stakeholderResult, t("unableLoadBuildings", { error: error.message }), false);
  }
}

async function refreshStakeholderRooms() {
  const project = el.stakeholderProjectSelect?.value || "";
  const building = el.stakeholderBuildingSelect?.value || "";
  if (!project || !building) {
    setOptions(el.stakeholderRoomSelect, [], state.language === "fr" ? "Choisir une salle" : "Select room");
    return;
  }

  try {
    const payload = await api.listRooms(project, building);
    const rooms = payload.rooms || [];
    setOptions(el.stakeholderRoomSelect, rooms, state.language === "fr" ? "Choisir une salle" : "Select room");
    if (rooms.length) {
      el.stakeholderRoomSelect.value = rooms[0];
    }
  } catch (error) {
    setResult(el.stakeholderResult, t("unableLoadRooms", { error: error.message }), false);
  }
}

function openStakeholderScreen() {
  setOptions(el.stakeholderProjectSelect, state.projects, state.language === "fr" ? "Choisir un projet" : "Select project");
  if (state.selectedProject && state.projects.includes(state.selectedProject)) {
    el.stakeholderProjectSelect.value = state.selectedProject;
  }

  state.stakeholderItems = [];
  if (el.stakeholderTitle) {
    el.stakeholderTitle.value = "";
  }
  renderStakeholderItems();
  void refreshStakeholderBuildings();
  showScreen("stakeholder-methods");
}

function isStakeholderMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get("stakeholder") === "1";
}

async function loadStakeholderChecklist() {
  const project = el.stakeholderProjectSelect?.value || "";
  const building = el.stakeholderBuildingSelect?.value || "";
  const room = el.stakeholderRoomSelect?.value || "";

  if (!project || !building || !room) {
    setResult(el.stakeholderResult, t("selectProjectBuildingRoom"), false);
    return;
  }

  try {
    const payload = await api.getRoomChecklist(project, building, room);
    const items = Array.isArray(payload.items) ? payload.items : [];
    state.stakeholderItems = items.map((item, index) => normalizeStakeholderItem(item, index));
    if (!state.stakeholderItems.length) {
      state.stakeholderItems = [normalizeStakeholderItem({}, 0)];
    }
    if (el.stakeholderTitle) {
      el.stakeholderTitle.value = payload.title || `${room} Checklist`;
    }
    renderStakeholderItems();
    setResult(el.stakeholderResult, t("loadedItems", { count: state.stakeholderItems.length }));
  } catch (error) {
    setResult(el.stakeholderResult, t("unableLoadChecklist", { error: error.message }), false);
  }
}

async function saveStakeholderChecklist() {
  const project = el.stakeholderProjectSelect?.value || "";
  const building = el.stakeholderBuildingSelect?.value || "";
  const room = el.stakeholderRoomSelect?.value || "";
  const title = (el.stakeholderTitle?.value || "").trim();

  if (!project || !building || !room) {
    setResult(el.stakeholderResult, t("selectProjectBuildingRoom"), false);
    return;
  }

  const items = state.stakeholderItems
    .map((item, index) => normalizeStakeholderItem(item, index))
    .filter((item) => item.text.trim());

  if (!items.length) {
    setResult(el.stakeholderResult, t("addAtLeastOneChecklistItem"), false);
    return;
  }

  try {
    await api.saveRoomChecklist({
      project,
      building,
      room,
      title,
      items
    });
    setResult(el.stakeholderResult, t("savedItemsForRoom", { count: items.length, room }));
  } catch (error) {
    setResult(el.stakeholderResult, t("saveFailed", { error: error.message }), false);
  }
}

function renderProjectButtons() {
  if (!el.projectButtons) return;
  el.projectButtons.innerHTML = "";

  if (!state.projects.length) {
    const empty = document.createElement("p");
    empty.className = "result";
    empty.textContent = t("noProjectsFound");
    el.projectButtons.appendChild(empty);
    return;
  }

  state.projects.forEach((projectName) => {
    const button = document.createElement("button");
    button.className = "menu-btn";
    button.textContent = projectName;
    button.addEventListener("click", () => {
      state.selectedProject = projectName;
      void refreshBuildingsForProject(projectName);
      showScreen("building-select");
    });
    el.projectButtons.appendChild(button);
  });
}

function renderBuildingButtons() {
  if (!el.buildingButtons) return;
  el.buildingButtons.innerHTML = "";

  if (!state.buildings.length) {
    const empty = document.createElement("p");
    empty.className = "result";
    empty.textContent = t("noBuildingsFound");
    el.buildingButtons.appendChild(empty);
    return;
  }

  state.buildings.forEach((buildingName) => {
    const button = document.createElement("button");
    button.className = "menu-btn";
    button.textContent = buildingName;
    button.addEventListener("click", () => {
      state.selectedBuilding = buildingName;
      state.selectedRoom = "";
      showScreen("project-branch");
    });
    el.buildingButtons.appendChild(button);
  });
}

async function refreshProjects() {
  try {
    const payload = await api.listProjects();
    state.projects = payload.projects || payload.data || payload || [];
    renderProjectButtons();
    setResult(el.projectSelectResult, t("loadedProjects", { count: state.projects.length }));
    setResult(el.addProjectResult, t("loadedProjects", { count: state.projects.length }));
  } catch (error) {
    setResult(el.projectSelectResult, t("unableLoadProjects", { error: error.message }), false);
    setResult(el.addProjectResult, t("unableLoadProjects", { error: error.message }), false);
  }
}

async function refreshBuildingsForProject(projectValue) {
  if (!projectValue) {
    state.buildings = [];
    renderBuildingButtons();
    return;
  }

  try {
    const payload = await api.listBuildings(projectValue);
    state.buildings = payload.buildings || payload.data || payload || [];
    renderBuildingButtons();
    setResult(el.buildingSelectResult, t("loadedBuildings", { count: state.buildings.length }));
  } catch (error) {
    setResult(el.buildingSelectResult, t("unableLoadBuildings", { error: error.message }), false);
  }
}

async function refreshRoomsForBuilding(projectValue, buildingValue) {
  if (!projectValue || !buildingValue) {
    state.rooms = [];
    state.selectedRoom = "";
    renderRoomButtons();
    return;
  }

  try {
    const payload = await api.listRooms(projectValue, buildingValue);
    state.rooms = payload.rooms || payload.data || payload || [];
    if (!state.rooms.includes(state.selectedRoom)) {
      state.selectedRoom = state.rooms[0] || "";
    }
    renderRoomButtons();
    setResult(el.filesRoomResult, t("loadedRooms", { count: state.rooms.length }));
  } catch (error) {
    setResult(el.filesRoomResult, t("unableLoadRooms", { error: error.message }), false);
  }
}

function renderRoomButtons() {
  if (!el.roomButtons) return;
  el.roomButtons.innerHTML = "";

  if (!state.rooms.length) {
    const empty = document.createElement("p");
    empty.className = "result";
    empty.textContent = t("noRoomsFound");
    el.roomButtons.appendChild(empty);
    return;
  }

  state.rooms.forEach((roomName) => {
    const button = document.createElement("button");
    button.className = "menu-btn";
    if (state.selectedRoom === roomName) {
      button.classList.add("active");
    }
    button.textContent = roomName;
    button.addEventListener("click", () => {
      state.selectedRoom = roomName;
      renderRoomButtons();
      void loadFilesForSelection();
    });
    el.roomButtons.appendChild(button);
  });
}

async function loadFilesForSelection() {
  const project = state.selectedProject;
  const building = state.selectedBuilding;
  const room = state.selectedRoom;

  if (!project || !building || !room) {
    if (el.filesList) {
      el.filesList.innerHTML = "";
      const item = document.createElement("li");
      item.textContent = t("selectProjectBuildingRoom");
      item.classList.add("error");
      el.filesList.appendChild(item);
    }
    return;
  }

  try {
    const payload = await api.listFiles(project, building, room);
    const files = payload.files || payload.data || payload || [];
    el.filesList.innerHTML = "";
    if (!files.length) {
      const item = document.createElement("li");
      item.textContent = t("noFilesFound");
      el.filesList.appendChild(item);
      return;
    }

    files.forEach((name) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = name;

      const openBtn = document.createElement("button");
      openBtn.className = "ghost";
      openBtn.textContent = canPreviewInline(name) ? t("view") : t("open");
      openBtn.addEventListener("click", () => {
        const baseUrl = `${API_BASE}/api/files/open?project=${encodeURIComponent(project)}&building=${encodeURIComponent(building)}&room=${encodeURIComponent(room)}&filename=${encodeURIComponent(name)}`;
        if (canPreviewInline(name)) {
          const previewUrl = `${API_BASE}/api/files/view?project=${encodeURIComponent(project)}&building=${encodeURIComponent(building)}&room=${encodeURIComponent(room)}&filename=${encodeURIComponent(name)}`;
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
    item.textContent = t("unableLoadFiles", { error: error.message });
    item.classList.add("error");
    el.filesList.appendChild(item);
  }
}

async function checkHealth() {
  try {
    await api.health();
    el.apiStatus.textContent = t("apiConnected", { base: API_BASE });
  } catch (error) {
    el.apiStatus.textContent = t("apiOffline", { base: API_BASE });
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

function bindEvents() {
  if (el.btnLangToggle) {
    el.btnLangToggle.addEventListener("click", toggleLanguage);
  }

  el.btnHome.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnMainProject.addEventListener("click", () => {
    showScreen("project-select");
  });

  el.btnMainTutorial.addEventListener("click", () => {
    showScreen("tutorial-program");
    startTutorialFlow();
  });

  if (el.btnMainStakeholder) {
    el.btnMainStakeholder.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.set("stakeholder", "1");
      window.location.href = url.toString();
    });
  }

  if (el.btnStakeholderBackMain) {
    el.btnStakeholderBackMain.addEventListener("click", () => {
      if (isStakeholderMode()) {
        const url = new URL(window.location.href);
        url.searchParams.delete("stakeholder");
        url.searchParams.delete("tutorial");
        window.location.href = url.toString();
      } else {
        showScreen("main-menu");
      }
    });
  }

  if (el.stakeholderProjectSelect) {
    el.stakeholderProjectSelect.addEventListener("change", () => {
      void refreshStakeholderBuildings();
    });
  }

  if (el.stakeholderBuildingSelect) {
    el.stakeholderBuildingSelect.addEventListener("change", () => {
      void refreshStakeholderRooms();
    });
  }

  if (el.btnStakeholderLoad) {
    el.btnStakeholderLoad.addEventListener("click", () => {
      void loadStakeholderChecklist();
    });
  }

  if (el.btnStakeholderAddItem) {
    el.btnStakeholderAddItem.addEventListener("click", () => {
      state.stakeholderItems.push(normalizeStakeholderItem({}, state.stakeholderItems.length));
      renderStakeholderItems();
    });
  }

  if (el.btnStakeholderSave) {
    el.btnStakeholderSave.addEventListener("click", () => {
      void saveStakeholderChecklist();
    });
  }

  el.btnProjectBackMain.addEventListener("click", () => {
    showScreen("main-menu");
  });

  el.btnProjectExisting.addEventListener("click", async () => {
    await refreshProjects();
    showScreen("project-existing");
  });

  el.btnProjectAdd.addEventListener("click", () => {
    showScreen("project-add");
  });

  el.btnExistingBackProject.addEventListener("click", () => {
    showScreen("project-select");
  });

  el.btnAddBackProject.addEventListener("click", () => {
    showScreen("project-select");
  });

  el.btnLoadProjects.addEventListener("click", refreshProjects);

  el.btnBuildingBackProject.addEventListener("click", () => {
    showScreen("project-select");
  });

  el.btnLoadBuildings.addEventListener("click", () => {
    refreshBuildingsForProject(state.selectedProject);
  });

  el.btnBranchBackBuilding.addEventListener("click", () => {
    showScreen("building-select");
  });

  el.btnProjectScan.addEventListener("click", () => {
    showScreen("scan-program");
  });

  el.btnProjectFiles.addEventListener("click", () => {
    void refreshRoomsForBuilding(state.selectedProject, state.selectedBuilding).then(() => {
      if (state.selectedRoom) {
        void loadFilesForSelection();
      }
    });
    showScreen("files-room");
  });

  el.btnScanBackBranch.addEventListener("click", () => {
    showScreen("project-branch");
  });

  el.btnRunScan.addEventListener("click", () => {
    launchDetectorScan();
  });

  if (el.btnScanCompare) {
    el.btnScanCompare.addEventListener("click", async () => {
      await ensureCameraBackgroundReady();
      showScreen("compare-scans");
      void initCompareScans();
    });
  }

  el.btnFilesBackBranch.addEventListener("click", () => {
    showScreen("project-branch");
  });

  el.btnLoadRooms.addEventListener("click", () => {
    refreshRoomsForBuilding(state.selectedProject, state.selectedBuilding);
  });

  if (el.btnCompareBack) {
    el.btnCompareBack.addEventListener("click", () => {
      showScreen("scan-program");
    });
  }

  if (el.compareRoomSelect) {
    el.compareRoomSelect.addEventListener("change", () => {
      void loadComparePhotos();
    });
  }

  if (el.compareUpload) {
    el.compareUpload.addEventListener("change", () => {
      void uploadComparePhoto();
    });
  }

  if (el.btnOverlayClose) {
    el.btnOverlayClose.addEventListener("click", closeOverlay);
  }

  if (el.btnOverlayCapture) {
    el.btnOverlayCapture.addEventListener("click", () => {
      void captureOverlayFrame();
    });
  }

  if (el.btnArReset) {
    el.btnArReset.addEventListener("click", resetPlacement);
  }

  if (el.btnArPermission) {
    el.btnArPermission.addEventListener("click", async () => {
      try {
        const result = await DeviceOrientationEvent.requestPermission();
        if (result === "granted" && ar._onOrientation) {
          window.addEventListener("deviceorientation", ar._onOrientation);
        }
      } catch (_) {
      }
      if (el.arPermissionOverlay) {
        el.arPermissionOverlay.hidden = true;
      }
    });
  }

  document.querySelectorAll(".assess-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".assess-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.assessChange = btn.dataset.change;
      if (el.btnAssessSave) {
        el.btnAssessSave.disabled = false;
      }
    });
  });

  if (el.btnAssessBack) {
    el.btnAssessBack.addEventListener("click", () => {
      showScreen("compare-scans");
    });
  }

  if (el.btnAssessSave) {
    el.btnAssessSave.addEventListener("click", () => {
      void saveAssessment();
    });
  }

  if (el.btnFilesRefresh) {
    el.btnFilesRefresh.addEventListener("click", () => {
      void loadFilesForSelection();
    });
  }

  el.btnAddProject.addEventListener("click", async () => {
    const name = el.newProjectName.value.trim();
    const buildingName = (el.newBuildingName?.value || "").trim() || "BuildingA";
    const roomsRaw = (el.newProjectRooms?.value || "").trim();
    const checklistRaw = (el.newProjectChecklists?.value || "").trim();
    const blueprintFile = el.newProjectBlueprint?.files?.[0] || null;

    if (!name) {
      setResult(el.addProjectResult, t("enterProjectName"), false);
      return;
    }

    const roomList = roomsRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (!roomList.length) {
      setResult(el.addProjectResult, t("enterAtLeastOneRoom"), false);
      return;
    }

    let checklistMap = {};
    if (checklistRaw) {
      try {
        const parsed = JSON.parse(checklistRaw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Checklist JSON must be an object map.");
        }
        checklistMap = parsed;
      } catch (error) {
        setResult(el.addProjectResult, t("checklistInvalidJson", { error: error.message }), false);
        return;
      }
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("building", buildingName);
      formData.append("rooms", JSON.stringify(roomList));
      formData.append("checklists", JSON.stringify(checklistMap));
      if (blueprintFile) {
        formData.append("blueprint", blueprintFile);
      }

      await api.setupProject(formData);
      setResult(el.addProjectResult, t("projectSetupCreated", { name }));
      el.newProjectName.value = "";
      if (el.newBuildingName) el.newBuildingName.value = "";
      if (el.newProjectRooms) el.newProjectRooms.value = "";
      if (el.newProjectChecklists) el.newProjectChecklists.value = "";
      if (el.newProjectBlueprint) el.newProjectBlueprint.value = "";
      await refreshProjects();
      showScreen("project-existing");
    } catch (error) {
      setResult(el.addProjectResult, t("unableCreateProjectSetup", { error: error.message }), false);
    }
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

function launchDetectorScan() {
  if (!state.selectedProject || !state.selectedBuilding) {
    el.scanRunBox.textContent = t("selectProjectAndBuilding");
    return;
  }

  const targetRoom = state.selectedRoom || state.rooms[0] || "Room1";
  const url = new URL("scanner.html", window.location.href);
  url.searchParams.set("project", state.selectedProject);
  url.searchParams.set("building", state.selectedBuilding);
  url.searchParams.set("room", targetRoom);
  el.scanRunBox.textContent = t("launchScan", { room: targetRoom });
  window.location.href = url.toString();
}

async function initCompareScans() {
  await ensureCameraBackgroundReady();

  if (!state.selectedProject || !state.selectedBuilding) {
    showScreen("project-branch");
    return;
  }

  state.compareProject = state.selectedProject;
  state.compareBuilding = state.selectedBuilding;
  state.compareRoomMap = {};
  if (el.compareProjectLabel) {
    el.compareProjectLabel.textContent = t("compareProjectBuilding", {
      project: state.compareProject,
      building: state.compareBuilding
    });
  }

  setOptions(el.compareRoomSelect, [], t("loadingRooms"));
  if (el.comparePhotoGrid) el.comparePhotoGrid.innerHTML = "";
  if (el.compareEmpty) el.compareEmpty.hidden = true;

  try {
    const payload = await api.listRooms(state.compareProject, state.compareBuilding);
    const rooms = payload.rooms || [];
    rooms.forEach((room) => {
      state.compareRoomMap[room] = state.compareBuilding;
    });
    setOptions(el.compareRoomSelect, rooms, t("chooseRoom"));
    if (rooms.length) {
      el.compareRoomSelect.value = state.selectedRoom && rooms.includes(state.selectedRoom)
        ? state.selectedRoom
        : rooms[0];
      await loadComparePhotos();
    } else if (el.compareEmpty) {
      el.compareEmpty.hidden = false;
    }
  } catch (_) {
    setOptions(el.compareRoomSelect, [], t("noRoomsFoundShort"));
    if (el.compareEmpty) el.compareEmpty.hidden = false;
  }
}

async function loadComparePhotos() {
  const project = state.compareProject;
  const room = el.compareRoomSelect?.value || "";
  const building = state.compareRoomMap[room] || state.compareBuilding;
  if (el.comparePhotoGrid) el.comparePhotoGrid.innerHTML = "";
  if (el.compareEmpty) el.compareEmpty.hidden = true;

  if (!project || !building || !room) {
    if (el.compareEmpty) el.compareEmpty.hidden = false;
    return;
  }

  try {
    const payload = await request(
      `/api/photos?project=${encodeURIComponent(project)}&building=${encodeURIComponent(building)}&room=${encodeURIComponent(room)}`,
      { method: "GET" }
    );
    const photos = payload.photos || [];
    state.comparePhotos = photos;

    if (!photos.length) {
      if (el.compareEmpty) el.compareEmpty.hidden = false;
      return;
    }

    photos.forEach((photo) => {
      const card = document.createElement("button");
      card.classList.add("photo-card");

      const img = document.createElement("img");
      img.classList.add("photo-thumb");
      img.alt = photo.filename;
      img.src = `${API_BASE}${photo.url}`;
      card.appendChild(img);

      const info = document.createElement("div");
      info.classList.add("photo-info");
      const title = document.createElement("div");
      title.classList.add("photo-title");
      title.textContent = photo.filename;
      info.appendChild(title);
      if (photo.timestamp) {
        const dateEl = document.createElement("div");
        dateEl.classList.add("photo-date");
        dateEl.textContent = new Date(photo.timestamp).toLocaleDateString();
        info.appendChild(dateEl);
      }
      card.appendChild(info);

      card.addEventListener("click", () => {
        state.compareSelectedSrc = `${API_BASE}${photo.url}`;
        void openOverlay(state.compareSelectedSrc);
      });

      el.comparePhotoGrid.appendChild(card);
    });
  } catch (_) {
    if (el.compareEmpty) el.compareEmpty.hidden = false;
  }
}

async function uploadComparePhoto() {
  const file = el.compareUpload?.files?.[0];
  if (!file) return;

  const room = el.compareRoomSelect?.value || "uploads";
  const formData = new FormData();
  formData.append("image", file, file.name);
  formData.append("project", state.compareProject);
  formData.append("building", state.compareBuilding);
  formData.append("room", room);

  try {
    await fetch(`${API_BASE}/api/capture`, { method: "POST", body: formData });
    el.compareUpload.value = "";
    await loadComparePhotos();
  } catch (_) {
  }
}

const ar = {
  scene: null,
  camera: null,
  renderer: null,
  photoMesh: null,
  reticle: null,
  placed: false,
  animId: null,
  alpha: 0,
  beta: 0,
  gamma: 0,
  initialAlpha: null,
  hasOrientation: false,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  rotX: 0,
  rotY: 0,
  prevRotX: 0,
  prevRotY: 0,
  opacity: 0.8,
  scale: 1,
  rotation: 0,
  _onOrientation: null,
  _onPointerDown: null,
  _onPointerMove: null,
  _onPointerUp: null,
  _onWheel: null,
  _onResize: null,
  _compareTimer: null,
  _refImg: null,
  _dragMoved: false
};

function initThreeScene(photoUrl) {
  const container = el.arCanvasLayer;
  if (!container || typeof THREE === "undefined") return;

  const w = window.innerWidth;
  const h = window.innerHeight;
  ar.scene = new THREE.Scene();
  ar.camera = new THREE.PerspectiveCamera(60, w / h, 0.01, 50);
  ar.camera.position.set(0, 0, 0);

  ar.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  ar.renderer.setPixelRatio(window.devicePixelRatio);
  ar.renderer.setSize(w, h);
  ar.renderer.setClearColor(0x000000, 0);
  container.appendChild(ar.renderer.domElement);
  ar.scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const reticleGroup = new THREE.Group();
  reticleGroup.add(new THREE.Mesh(
    new THREE.RingGeometry(0.03, 0.04, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
  ));
  reticleGroup.add(new THREE.Mesh(
    new THREE.CircleGeometry(0.008, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  ));
  reticleGroup.position.set(0, 0, -1.5);
  ar.camera.add(reticleGroup);
  ar.scene.add(ar.camera);
  ar.reticle = reticleGroup;

  const tex = new THREE.TextureLoader().load(photoUrl);
  tex.encoding = THREE.sRGBEncoding;
  ar.photoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.3),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: ar.opacity, side: THREE.DoubleSide, depthTest: false })
  );
  ar.photoMesh.visible = false;
  ar.scene.add(ar.photoMesh);

  function onOrientation(e) {
    if (e.alpha == null) return;
    ar.hasOrientation = true;
    if (ar.initialAlpha === null) ar.initialAlpha = e.alpha;
    ar.alpha = e.alpha;
    ar.beta = e.beta;
    ar.gamma = e.gamma;
  }
  ar._onOrientation = onOrientation;

  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    if (el.arPermissionOverlay) el.arPermissionOverlay.hidden = false;
  } else {
    window.addEventListener("deviceorientation", onOrientation);
  }

  const canvas = ar.renderer.domElement;
  function onPointerDown(e) {
    if (e.target !== canvas) return;
    ar.isDragging = true;
    ar.dragStartX = e.clientX;
    ar.dragStartY = e.clientY;
    ar.prevRotX = ar.rotX;
    ar.prevRotY = ar.rotY;
    ar._dragMoved = false;
  }
  function onPointerMove(e) {
    if (!ar.isDragging) return;
    const dx = e.clientX - ar.dragStartX;
    const dy = e.clientY - ar.dragStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) ar._dragMoved = true;
    ar.rotY = ar.prevRotY + dx * 0.003;
    ar.rotX = ar.prevRotX + dy * 0.003;
    ar.rotX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, ar.rotX));
  }
  function onPointerUp() {
    ar.isDragging = false;
  }
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  ar._onPointerDown = onPointerDown;
  ar._onPointerMove = onPointerMove;
  ar._onPointerUp = onPointerUp;

  canvas.addEventListener("click", () => {
    if (!ar.placed && !ar._dragMoved) placePhoto();
  });

  function onWheel(e) {
    if (!ar.placed) return;
    e.preventDefault();
    if (e.shiftKey) {
      ar.rotation += e.deltaY * 0.002;
    } else {
      ar.scale = Math.max(0.2, Math.min(5, ar.scale - e.deltaY * 0.002));
    }
  }
  canvas.addEventListener("wheel", onWheel, { passive: false });
  ar._onWheel = onWheel;

  function onResize() {
    const nw = window.innerWidth;
    const nh = window.innerHeight;
    ar.camera.aspect = nw / nh;
    ar.camera.updateProjectionMatrix();
    ar.renderer.setSize(nw, nh);
  }
  window.addEventListener("resize", onResize);
  ar._onResize = onResize;

  function animate() {
    ar.animId = requestAnimationFrame(animate);
    if (ar.hasOrientation) {
      const alphaRad = THREE.MathUtils.degToRad(ar.alpha - (ar.initialAlpha || 0));
      const betaRad = THREE.MathUtils.degToRad(ar.beta);
      const gammaRad = THREE.MathUtils.degToRad(ar.gamma);
      ar.camera.quaternion.setFromEuler(new THREE.Euler(betaRad - Math.PI / 2, alphaRad, -gammaRad, "YXZ"));
    } else {
      ar.camera.rotation.set(-ar.rotX, -ar.rotY, 0, "YXZ");
    }

    if (ar.reticle) ar.reticle.visible = !ar.placed;
    if (ar.photoMesh && ar.photoMesh.material) {
      ar.photoMesh.material.opacity = ar.opacity;
      ar.photoMesh.scale.set(ar.scale, ar.scale, ar.scale);
      if (ar.placed && ar.photoMesh._baseQuat) {
        const spinQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ar.rotation);
        ar.photoMesh.quaternion.copy(ar.photoMesh._baseQuat).multiply(spinQ);
      }
    }
    ar.renderer.render(ar.scene, ar.camera);
  }
  animate();
  updateArHint();

  const refImg = new Image();
  refImg.crossOrigin = "anonymous";
  refImg.onload = () => {
    ar._refImg = refImg;
  };
  refImg.src = photoUrl;
}

function updateArHint() {
  if (!el.arHint) return;
  if (ar.placed) {
    el.arHint.hidden = true;
  } else {
    el.arHint.hidden = false;
    el.arHint.textContent = ar.hasOrientation
      ? t("arHintPlace")
      : t("arHintDrag");
  }
}

const COMP_W = 128;
const COMP_H = 96;
const GRID_X = 16;
const GRID_Y = 12;
const BLOCK_W = COMP_W / GRID_X;
const BLOCK_H = COMP_H / GRID_Y;

function startSimilarityLoop() {
  stopSimilarityLoop();
  if (el.arSimilarity) el.arSimilarity.hidden = false;
  ar._compareTimer = setInterval(runSimilarityCheck, 600);
}

function stopSimilarityLoop() {
  if (ar._compareTimer) {
    clearInterval(ar._compareTimer);
    ar._compareTimer = null;
  }
  if (el.arSimilarity) el.arSimilarity.hidden = true;
  if (el.arDiffCanvas) {
    const ctx = el.arDiffCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, el.arDiffCanvas.width, el.arDiffCanvas.height);
  }
}

function runSimilarityCheck() {
  const video = el.cameraBg;
  if (!video || !video.videoWidth || !ar._refImg || !ar.placed) return;

  const cCam = document.createElement("canvas");
  cCam.width = COMP_W;
  cCam.height = COMP_H;
  const ctxCam = cCam.getContext("2d");
  ctxCam.drawImage(video, 0, 0, COMP_W, COMP_H);
  const camData = ctxCam.getImageData(0, 0, COMP_W, COMP_H).data;

  const cRef = document.createElement("canvas");
  cRef.width = COMP_W;
  cRef.height = COMP_H;
  const ctxRef = cRef.getContext("2d");
  ctxRef.drawImage(ar._refImg, 0, 0, COMP_W, COMP_H);
  const refData = ctxRef.getImageData(0, 0, COMP_W, COMP_H).data;

  const blockDiffs = new Float32Array(GRID_X * GRID_Y);
  let totalDiff = 0;
  const totalPixels = COMP_W * COMP_H;

  for (let by = 0; by < GRID_Y; by++) {
    for (let bx = 0; bx < GRID_X; bx++) {
      let blockSum = 0;
      let blockCount = 0;
      const x0 = bx * BLOCK_W;
      const y0 = by * BLOCK_H;
      for (let py = y0; py < y0 + BLOCK_H; py++) {
        for (let px = x0; px < x0 + BLOCK_W; px++) {
          const i = (py * COMP_W + px) * 4;
          const dr = Math.abs(camData[i] - refData[i]);
          const dg = Math.abs(camData[i + 1] - refData[i + 1]);
          const db = Math.abs(camData[i + 2] - refData[i + 2]);
          const diff = (dr + dg + db) / (3 * 255);
          blockSum += diff;
          blockCount++;
        }
      }
      const avg = blockSum / blockCount;
      blockDiffs[by * GRID_X + bx] = avg;
      totalDiff += blockSum;
    }
  }

  const similarity = Math.max(0, Math.min(100, Math.round((1 - totalDiff / totalPixels) * 100)));
  if (el.arSimilarity) {
    el.arSimilarity.hidden = false;
    el.arSimilarity.textContent = t("similarityMatch", { percent: similarity });
    el.arSimilarity.style.background =
      similarity >= 80 ? "rgba(30,142,62,0.7)" :
      similarity >= 50 ? "rgba(249,171,0,0.7)" :
      "rgba(217,48,37,0.7)";
  }

  const diffCanvas = el.arDiffCanvas;
  if (!diffCanvas) return;
  diffCanvas.width = diffCanvas.clientWidth;
  diffCanvas.height = diffCanvas.clientHeight;
  const dCtx = diffCanvas.getContext("2d");
  dCtx.clearRect(0, 0, diffCanvas.width, diffCanvas.height);

  if (similarity >= 40 && similarity < 95) {
    const avgBlockDiff = totalDiff / totalPixels;
    const threshold = Math.max(avgBlockDiff * 2.5, 0.12);
    let minBx = GRID_X;
    let maxBx = -1;
    let minBy = GRID_Y;
    let maxBy = -1;

    for (let by = 0; by < GRID_Y; by++) {
      for (let bx = 0; bx < GRID_X; bx++) {
        if (blockDiffs[by * GRID_X + bx] > threshold) {
          if (bx < minBx) minBx = bx;
          if (bx > maxBx) maxBx = bx;
          if (by < minBy) minBy = by;
          if (by > maxBy) maxBy = by;
        }
      }
    }

    if (maxBx >= minBx && maxBy >= minBy) {
      const scaleX = diffCanvas.width / GRID_X;
      const scaleY = diffCanvas.height / GRID_Y;
      const pad = 4;
      const rx = minBx * scaleX - pad;
      const ry = minBy * scaleY - pad;
      const rw = (maxBx - minBx + 1) * scaleX + pad * 2;
      const rh = (maxBy - minBy + 1) * scaleY + pad * 2;

      dCtx.strokeStyle = "#ff3b30";
      dCtx.lineWidth = 3;
      dCtx.setLineDash([8, 4]);
      dCtx.strokeRect(rx, ry, rw, rh);
      dCtx.setLineDash([]);
      dCtx.font = "bold 13px 'IBM Plex Mono', monospace";
      dCtx.fillStyle = "rgba(217,48,37,0.85)";
      const label = t("difference");
      const tw = dCtx.measureText(label).width + 10;
      dCtx.fillRect(rx, ry - 20, tw, 20);
      dCtx.fillStyle = "#fff";
      dCtx.fillText(label, rx + 5, ry - 5);
    }
  }
}

function placePhoto() {
  if (ar.placed || !ar.photoMesh || !ar.camera) return;
  const dir = new THREE.Vector3(0, 0, -1.5);
  dir.applyQuaternion(ar.camera.quaternion);
  ar.photoMesh.position.copy(dir);
  ar.photoMesh.lookAt(ar.camera.position);
  ar.photoMesh._baseQuat = ar.photoMesh.quaternion.clone();
  ar.photoMesh.visible = true;
  ar.placed = true;
  updateArHint();
  if (el.btnArReset) el.btnArReset.hidden = false;
  startSimilarityLoop();
}

function resetPlacement() {
  stopSimilarityLoop();
  if (ar.photoMesh) ar.photoMesh.visible = false;
  ar.placed = false;
  ar.scale = 1;
  ar.rotation = 0;
  updateArHint();
  if (el.btnArReset) el.btnArReset.hidden = true;
}

function teardownThreeScene() {
  stopSimilarityLoop();
  if (ar.animId) cancelAnimationFrame(ar.animId);
  if (ar._onOrientation) window.removeEventListener("deviceorientation", ar._onOrientation);
  if (ar.renderer) {
    const canvas = ar.renderer.domElement;
    if (ar._onPointerDown) canvas.removeEventListener("pointerdown", ar._onPointerDown);
    if (ar._onWheel) canvas.removeEventListener("wheel", ar._onWheel);
    ar.renderer.dispose();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }
  if (ar._onPointerMove) window.removeEventListener("pointermove", ar._onPointerMove);
  if (ar._onPointerUp) window.removeEventListener("pointerup", ar._onPointerUp);
  if (ar._onResize) window.removeEventListener("resize", ar._onResize);

  ar.scene = null;
  ar.camera = null;
  ar.renderer = null;
  ar.photoMesh = null;
  ar.reticle = null;
  ar.placed = false;
  ar.animId = null;
  ar.hasOrientation = false;
  ar.initialAlpha = null;
  ar.rotX = 0;
  ar.rotY = 0;
  ar.isDragging = false;
  ar.scale = 1;
  ar.rotation = 0;
  ar.opacity = 0.8;
  ar._refImg = null;

  if (el.arCanvasLayer) el.arCanvasLayer.innerHTML = "";
  if (el.arSimilarity) el.arSimilarity.hidden = true;
  if (el.btnArReset) el.btnArReset.hidden = true;
  if (el.arHint) el.arHint.hidden = true;
  if (el.arPermissionOverlay) el.arPermissionOverlay.hidden = true;
}

async function openOverlay(photoSrc) {
  await ensureCameraBackgroundReady();
  teardownThreeScene();
  if (el.screenOverlay) el.screenOverlay.hidden = false;
  const layout = document.querySelector(".layout");
  if (layout) layout.style.display = "none";
  initThreeScene(photoSrc);
}

function closeOverlay() {
  teardownThreeScene();
  if (el.screenOverlay) el.screenOverlay.hidden = true;
  const layout = document.querySelector(".layout");
  if (layout) layout.style.display = "";
}

async function captureOverlayFrame() {
  const video = el.cameraBg;
  if (!video) return;

  const canvas = document.createElement("canvas");
  const width = video.videoWidth || 1280;
  const height = video.videoHeight || 720;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(video, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), "image/jpeg", 0.92);
  });

  state.capturedBlob = blob;
  closeOverlay();
  openAssessment(state.compareSelectedSrc, blob);
}

function openAssessment(prevSrc, capturedBlob) {
  if (el.assessPrevImg) el.assessPrevImg.src = prevSrc;
  if (el.assessCurrImg) el.assessCurrImg.src = URL.createObjectURL(capturedBlob);
  state.assessChange = "";
  document.querySelectorAll(".assess-btn").forEach((b) => b.classList.remove("active"));
  if (el.assessNotes) el.assessNotes.value = "";
  if (el.btnAssessSave) el.btnAssessSave.disabled = true;
  showScreen("compare-assess");
}

async function saveAssessment() {
  if (!state.capturedBlob || !state.assessChange) return;

  const room = el.compareRoomSelect?.value || "assessments";
  const formData = new FormData();
  formData.append("image", state.capturedBlob, `assess-${Date.now()}.jpg`);
  formData.append("project", state.compareProject);
  formData.append("building", state.compareBuilding);
  formData.append("room", room);

  try {
    if (el.btnAssessSave) {
      el.btnAssessSave.disabled = true;
      el.btnAssessSave.textContent = t("assessmentSaving");
    }
    await fetch(`${API_BASE}/api/capture`, { method: "POST", body: formData });
    showToast(t("assessmentSaved"));
    if (el.btnAssessSave) el.btnAssessSave.textContent = t("saveAssessment");
    showScreen("compare-scans");
    await loadComparePhotos();
  } catch (_) {
    showToast(t("saveFailedShort"));
    if (el.btnAssessSave) {
      el.btnAssessSave.textContent = t("saveAssessment");
      el.btnAssessSave.disabled = false;
    }
  }
}

function showToast(message) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.classList.add("toast");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

async function init() {
  applyStaticTranslations();
  bindEvents();
  const params = new URLSearchParams(window.location.search);
  const startInTutorial = params.get("tutorial") === "1";
  const startInStakeholder = params.get("stakeholder") === "1";

  if (startInStakeholder) {
    document.body.classList.add("no-camera-bg");
    if (el.cameraStatus) {
      el.cameraStatus.textContent = `${t("cameraPrefix")}: ${t("cameraDisabledOffice")}`;
    }
  }

  if (startInTutorial) {
    showScreen("tutorial-program");
    startTutorialFlow();
  } else if (startInStakeholder) {
    showScreen("stakeholder-methods");
  } else {
    showScreen("main-menu");
  }

  if (!startInStakeholder) {
    await initCameraBackground();
  }
  await checkHealth();
  await refreshProjects();

  if (startInStakeholder) {
    openStakeholderScreen();
  }
}

init();
