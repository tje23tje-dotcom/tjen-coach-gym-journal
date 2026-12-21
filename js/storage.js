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

function createDefaultGymPlans() {
  return [];
}

function normalizeEntityData(entity, defaultWeight = 48.0, defaultName = 'Klien') {
  const baseWeight = Number(entity?.currentWeight ?? entity?.startWeight ?? defaultWeight) || defaultWeight;
  const normalized = Object.assign(
    {
      name: defaultName,
      sessions: [],
      masteredIds: [],
      photoFolders: createInitialPhotoFolders(baseWeight),
      draft: createDefaultDraft(baseWeight),
      savedPlans: createDefaultGymPlans()
    },
    entity || {}
  );

  normalized.sessions = Array.isArray(normalized.sessions) ? normalized.sessions : [];
  normalized.masteredIds = Array.isArray(normalized.masteredIds) ? normalized.masteredIds : [];
  normalized.photoFolders = Array.isArray(normalized.photoFolders) && normalized.photoFolders.length > 0
    ? normalized.photoFolders
    : createInitialPhotoFolders(baseWeight);
  normalized.savedPlans = Array.isArray(normalized.savedPlans) ? normalized.savedPlans : [];

  const fallbackDraft = createDefaultDraft(baseWeight);
  normalized.draft = Object.assign({}, fallbackDraft, normalized.draft || {});
  if (normalized.draft.level === 'Menengah') {
    normalized.draft.level = 'Pemula';
  }
  if (!Array.isArray(normalized.draft.exercises) || normalized.draft.exercises.length === 0) {
    normalized.draft.exercises = fallbackDraft.exercises;
  }

  return normalized;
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
      normalizeEntityData(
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
          totalQuota: 10
        },
        48.0,
        'Klien 1'
      )
    ],
    personal: normalizeEntityData(
      {
        name: 'TJEN (Pribadi)',
        gender: 'female',
        age: 41,
        height: 162,
        startWeight: 59.3,
        currentWeight: 59.3,
        targetWeight: 54.0,
        goalKey: 'recomp'
      },
      59.3,
      'TJEN (Pribadi)'
    )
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
    merged.personal = normalizeEntityData(
      Object.assign({}, fallback.personal, parsed.personal || {}),
      59.3,
      'TJEN (Pribadi)'
    );

    if (!Array.isArray(merged.clients) || merged.clients.length === 0) {
      merged.clients = fallback.clients;
    } else {
      merged.clients = merged.clients.map((client, idx) =>
        normalizeEntityData(client, client?.startWeight ?? 48.0, client?.name || `Klien ${idx + 1}`)
      );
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
  const client = appState.clients.find(c => c.id === appState.activeClientId) || appState.clients[0];
  return normalizeEntityData(client, client?.startWeight ?? 48.0, client?.name || 'Klien');
}

function getActiveEntity() {
  if (appState.appMode === 'pt') {
    const active = getActiveClient();
    const idx = appState.clients.findIndex(c => c.id === active.id);
    if (idx !== -1) appState.clients[idx] = active;
    return active;
  }
  appState.personal = normalizeEntityData(appState.personal, 59.3, 'TJEN (Pribadi)');
  return appState.personal;
}

function cloneExercisesForPlan(exercises = []) {
  return (Array.isArray(exercises) ? exercises : [])
    .map(ex => {
      const cleanSets = Array.isArray(ex?.sets) && ex.sets.length > 0
        ? ex.sets.map(s => ({
            weight: Number(s?.weight ?? s?.kg ?? 0) || 0,
            reps: s?.reps ?? '10-12'
          }))
        : [{ weight: 0, reps: '10-12' }];

      return {
        name: String(ex?.name || '').trim(),
        targetText: String(ex?.targetText || '').trim(),
        sets: cleanSets
      };
    })
    .filter(ex => ex.name.length > 0);
}

function saveGymPlanFromDraft({ title = '', scope = 'daily', dayLabel = '', scheduledDate = '' } = {}) {
  const entity = getActiveEntity();
  const draft = entity.draft || {};
  const exercises = cloneExercisesForPlan(draft.exercises);

  if (exercises.length === 0) {
    showToast('Isi minimal 1 gerakan sebelum menyimpan Gym Plan.', 'error');
    return null;
  }

  const cleanScope = scope === 'weekly' ? 'weekly' : 'daily';
  const cleanDay = String(dayLabel || '').trim();
  const cleanDate = String(scheduledDate || '').trim();
  const fallbackTitle = cleanDay
    ? `${draft.focus || 'Latihan'} (${cleanDay})`
    : `${draft.focus || 'Latihan'} — ${cleanScope === 'weekly' ? 'Plan Mingguan' : 'Plan Harian'}`;

  const plan = {
    id: 'plan-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    title: String(title || '').trim() || fallbackTitle,
    scope: cleanScope,
    dayLabel: cleanDay,
    scheduledDate: cleanDate,
    level: draft.level === 'Lanjutan' ? 'Lanjutan' : 'Pemula',
    focus: draft.focus || 'PUSH',
    notes: String(draft.notes || '').trim(),
    exercises,
    createdAt: new Date().toISOString()
  };

  entity.savedPlans.unshift(plan);
  saveAppState();
  showToast(`Gym Plan "${plan.title}" tersimpan untuk ${entity.name}.`, 'success');
  return plan;
}

function loadGymPlanToDraft(planId, targetDate = '') {
  const entity = getActiveEntity();
  const plan = (entity.savedPlans || []).find(p => p.id === planId);
  if (!plan) return false;

  entity.draft = Object.assign({}, entity.draft || {}, {
    date: targetDate || plan.scheduledDate || entity.draft?.date || TODAY_ISO,
    level: plan.level === 'Lanjutan' ? 'Lanjutan' : 'Pemula',
    focus: plan.focus || 'PUSH',
    notes: plan.notes || '',
    exercises: cloneExercisesForPlan(plan.exercises)
  });

  saveAppState();
  showToast(`Plan "${plan.title}" dimuat ke form diary.`, 'success');
  return true;
}

function deleteSavedGymPlan(planId) {
  const entity = getActiveEntity();
  const before = (entity.savedPlans || []).length;
  entity.savedPlans = (entity.savedPlans || []).filter(p => p.id !== planId);
  if (entity.savedPlans.length !== before) {
    saveAppState();
    showToast('Gym Plan dihapus.', 'info');
    return true;
  }
  return false;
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
