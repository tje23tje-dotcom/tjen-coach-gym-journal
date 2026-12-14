const STORAGE_KEY = 'tjen_coaching_gym_journal_v2';
const TODAY_ISO = new Date().toISOString().split('T')[0];

function createInitialPhotoFolders(weight = 48.0) {
  return [
    {
      id: 'pf-1',
      sessionNumber: 1,
      title: 'Baseline Awal (Sesi #1)',
      date: TODAY_ISO,
      weight,
      front: null,
      side: null,
      back: null
    }
  ];
}

function createDefaultDraft(weight = 48.0) {
  return {
    date: TODAY_ISO,
    weight,
    level: 'Pemula',
    focus: 'PUSH',
    presetMode: '',
    notes: '',
    exercises: [
      {
        name: 'Machine Chest Press',
        targetText: 'Target: 3 set × 10–15 repetisi (Istirahat 90 dtk)',
        sets: [
          { weight: 0, reps: '10-15' },
          { weight: 0, reps: '10-15' },
          { weight: 0, reps: '10-15' }
        ]
      }
    ]
  };
}

function createDefaultState() {
  return {
    theme: 'dark',
    appMode: 'pt',
    activeTab: 'log',
    isLocked: false,
    coach: {
      name: 'TJEN',
      recoveryEmail: 'coach@tjenjournal.id',
      password: 'tjen1234',
      pin: '1234',
      securityQuestion: 'Siapa nama hewan peliharaan pertama?',
      securityAnswer: 'milo',
      recoveryCode: 'TJEN-8824',
      lockOnStartup: false
    },
    activeClientId: 'client-1',
    clients: [
      {
        id: 'client-1',
        name: 'Klien 1',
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
      }
    ],
    personal: {
      name: 'TJEN (Pribadi)',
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
}

let appState = loadAppState();

function loadAppState() {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const merged = Object.assign({}, fallback, parsed);
    merged.coach = Object.assign({}, fallback.coach, parsed.coach || {});
    merged.personal = Object.assign({}, fallback.personal, parsed.personal || {});
    if (!Array.isArray(merged.clients) || merged.clients.length === 0) {
      merged.clients = fallback.clients;
    }
    if (!merged.clients.some(c => c.id === merged.activeClientId)) {
      merged.activeClientId = merged.clients[0].id;
    }
    return merged;
  } catch (e) {
    return fallback;
  }
}

function saveAppState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn('Penyimpanan lokal penuh:', e);
  }
}

function getActiveClient() {
  return appState.clients.find(c => c.id === appState.activeClientId) || appState.clients[0];
}

function getActiveEntity() {
  return appState.appMode === 'pt' ? getActiveClient() : appState.personal;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const styles = {
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
    error: 'bg-rose-950/95 border-rose-500/50 text-rose-200',
    info: 'bg-obsidian-850/95 border-sky-500/40 text-slate-100'
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto px-4 py-3 rounded-xl border text-xs font-semibold shadow-xl backdrop-blur-md fade-in ${styles[type] || styles.info}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}
