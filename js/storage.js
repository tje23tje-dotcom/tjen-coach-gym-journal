const STORAGE_KEY = 'tjen_coach_gym_journal_v1';
const TODAY_ISO = new Date().toISOString().split('T')[0];

function createInitialPhotoFolders(weight) {
  return [
    {
      id: 'pf-' + Date.now() + '-1',
      sessionNumber: 1,
      title: 'Baseline Awal',
      date: TODAY_ISO,
      weight: weight,
      front: null,
      side: null,
      back: null
    }
  ];
}

function createDefaultDraft(weight) {
  return {
    date: TODAY_ISO,
    weight: weight,
    level: 'Pemula',
    focus: 'PUSH',
    presetMode: '',
    notes: '',
    exercises: [
      {
        name: 'Machine Chest Press',
        targetText: 'Target Fitbod: 3 set × 10–15 repetisi (Istirahat 90 dtk)',
        sets: [
          { weight: 0, reps: '10-15' },
          { weight: 0, reps: '10-15' },
          { weight: 0, reps: '10-15' }
        ]
      }
    ]
  };
}

const DEFAULT_STATE = {
  theme: 'dark',
  appMode: 'pt',
  activeTab: 'log',
  isLocked: false,
  coach: {
    name: 'TJEN',
    recoveryEmail: 'coach@tjenjournal.id',
    password: 'tjen1234',
    pin: '1234',
    lockOnStartup: false,
    securityQuestion: 'Siapa nama hewan peliharaan pertama?',
    securityAnswer: 'buddy',
    recoveryCode: 'TJEN-8824'
  },
  activeClientId: 'client-1',
  clients: [
    {
      id: 'client-1',
      name: 'Klien 1 (25th • 155cm)',
      gender: 'female',
      age: 25,
      height: 155,
      startWeight: 48.0,
      currentWeight: 48.0,
      goalText: 'Weight Loss & Penguatan Tubuh',
      email: 'klien1@tjenjournal.id',
      accessPin: '4821',
      initialQuota: 10,
      totalQuota: 10,
      sessions: [],
      masteredIds: [],
      photoFolders: createInitialPhotoFolders(48.0),
      draft: createDefaultDraft(48.0)
    },
    {
      id: 'client-2',
      name: 'Klien 2 (25th • 183cm)',
      gender: 'male',
      age: 25,
      height: 183,
      startWeight: 85.0,
      currentWeight: 85.0,
      goalText: 'Strength & Daily Protein Progression',
      email: 'klien2@tjenjournal.id',
      accessPin: '7392',
      initialQuota: 10,
      totalQuota: 10,
      sessions: [],
      masteredIds: [],
      photoFolders: createInitialPhotoFolders(85.0),
      draft: createDefaultDraft(85.0)
    }
  ],
  personal: {
    gender: 'female',
    age: 41,
    height: 162,
    startWeight: 59.3,
    currentWeight: 59.3,
    targetWeight: 54.0,
    goalKey: 'recomp',
    sessions: [],
    masteredIds: [],
    photoFolders: createInitialPhotoFolders(59.3),
    draft: createDefaultDraft(59.3)
  }
};

function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    const state = {
      ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
      ...parsed,
      coach: { ...DEFAULT_STATE.coach, ...(parsed.coach || {}) },
      personal: { ...DEFAULT_STATE.personal, ...(parsed.personal || {}) }
    };
    if (!Array.isArray(state.clients) || state.clients.length === 0) {
      state.clients = JSON.parse(JSON.stringify(DEFAULT_STATE.clients));
      state.activeClientId = state.clients[0].id;
    }
    return state;
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

let appState = loadAppState();

function saveAppState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn('Penyimpanan lokal terbatas:', e);
  }
}

function getActiveClient() {
  return appState.clients.find(c => c.id === appState.activeClientId) || appState.clients[0];
}

function getActiveEntity() {
  return appState.appMode === 'pt' ? getActiveClient() : appState.personal;
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const div = document.createElement('div');
  const styles = {
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
    error: 'bg-rose-950/95 border-rose-500/50 text-rose-200',
    info: 'bg-obsidian-900/95 border-sky-500/50 text-sky-200'
  };
  div.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold fade-in ${styles[type] || styles.info}`;
  div.textContent = msg;
  container.appendChild(div);
  setTimeout(() => {
    div.style.opacity = '0';
    div.style.transition = 'opacity 0.25s ease';
    setTimeout(() => div.remove(), 250);
  }, 2800);
}
