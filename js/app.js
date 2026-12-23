// =========================================================================
// 1. GLOBAL HELPERS & INITIALIZATION (Safe with storage.js & exercises.js)
// =========================================================================
const APP_TODAY_ISO = (typeof TODAY_ISO !== 'undefined' && TODAY_ISO)
  ? TODAY_ISO
  : new Date().toISOString().split('T')[0];

let editingSessionId = null;
let clientModalMode = 'create';
let activeGuideModalId = null;
let guideLevelFilter = 'ALL';
let guideFocusFilter = 'ALL';
let compareAngle = 'front';

const expandedHistoryIds = new Set();

const FALLBACK_PERSONAL_GOALS = {
  recomp: {
    label: 'Body Recomposition (Turun Lemak + Bangun Otot)',
    calMult: 0.92,
    protPerKg: 1.8,
    repRange: 'Target: 8–12 repetisi (RPE 7–8)'
  },
  fat_loss: {
    label: 'Fat Loss / Weight Loss',
    calMult: 0.82,
    protPerKg: 1.8,
    repRange: 'Target: 10–15 repetisi (Istirahat 60–90 dtk)'
  },
  muscle_gain: {
    label: 'Muscle Gain / Hypertrophy',
    calMult: 1.1,
    protPerKg: 2.0,
    repRange: 'Target: 6–12 repetisi (Istirahat 90–120 dtk)'
  }
};

function getPersonalGoalsMap() {
  return (typeof PERSONAL_GOALS !== 'undefined' && PERSONAL_GOALS)
    ? PERSONAL_GOALS
    : FALLBACK_PERSONAL_GOALS;
}

function getExerciseGuidesList() {
  return (typeof EXERCISE_GUIDES !== 'undefined' && Array.isArray(EXERCISE_GUIDES))
    ? EXERCISE_GUIDES
    : [];
}

function getActiveClient() {
  if (typeof appState === 'undefined' || !Array.isArray(appState.clients)) return null;
  let cl = appState.clients.find(c => c.id === appState.activeClientId);
  if (!cl && appState.clients.length > 0) {
    cl = appState.clients[0];
    appState.activeClientId = cl.id;
  }
  return cl || null;
}

function getActiveEntity() {
  if (typeof appState === 'undefined') return null;
  if (appState.appMode === 'personal') return appState.personal;
  return getActiveClient() || appState.personal;
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const styles = {
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
    error: 'bg-rose-950/95 border-rose-500/50 text-rose-200',
    info: 'bg-[#1C1E1D]/95 border-[#3B5945]/60 text-slate-100'
  };
  const toast = document.createElement('div');
  toast.className = `pointer-events-auto px-4 py-3 rounded-xl border text-xs font-semibold shadow-xl backdrop-blur-md transition-all duration-300 ${styles[type] || styles.info}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}

function setTextById(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function calculateBMI(weightKg, heightCm) {
  const w = parseFloat(weightKg) || 0;
  const h = parseFloat(heightCm) || 0;
  if (w <= 0 || h <= 0) return { score: '0.0', category: '-' };
  const hm = h / 100;
  const bmi = w / (hm * hm);
  let category = 'Normal';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight';
  else if (bmi >= 30) category = 'Obesitas';
  return { score: bmi.toFixed(1), category };
}

function getSilhouetteSVG(angle) {
  if (angle === 'side') {
    return `<svg viewBox="0 0 64 110" class="w-14 h-24 text-slate-300 dark:text-slate-200 mx-auto" fill="currentColor">
      <circle cx="33" cy="14" r="7.5" />
      <path d="M27 25 C27 23 38 23 39 27 L41 56 L38 56 L38 104 H32 L31 64 L29 104 H24 L25 56 Z" />
    </svg>`;
  }
  return `<svg viewBox="0 0 80 110" class="w-16 h-24 text-slate-300 dark:text-slate-200 mx-auto" fill="currentColor">
    <circle cx="40" cy="14" r="7.5" />
    <path d="M24 27 C24 24 56 24 56 27 L60 58 H54 L52 34 L50 62 L52 104 H45 L40 68 L35 104 H28 L30 62 L28 34 L26 58 H20 Z" />
  </svg>`;
}

// =========================================================================
// 2. THEME, MODE & TAB SWITCHER
// =========================================================================
function setTheme(mode) {
  appState.theme = mode;
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const btnLight = document.getElementById('btn-theme-light');
  const btnDark = document.getElementById('btn-theme-dark');

  if (mode === 'dark') {
    htmlEl.classList.add('dark');
    bodyEl.classList.remove('bg-arch-light', 'text-slate-900');
    bodyEl.classList.add('bg-arch-dark', 'text-slate-100');
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#242A26] text-[#EDF2EE] border border-[#3B4D41] shadow-sm transition';
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-200 transition';
  } else {
    htmlEl.classList.remove('dark');
    bodyEl.classList.remove('bg-arch-dark', 'text-slate-100');
    bodyEl.classList.add('bg-arch-light', 'text-slate-900');
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-900 shadow-sm transition';
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-900 transition';
  }

  if (typeof saveAppState === 'function') saveAppState();
  if (appState.appMode === 'personal') renderPersonalWeightChart();
}

function switchAppMode(mode) {
  appState.appMode = mode;
  editingSessionId = null;

  const btnPers = document.getElementById('mode-btn-personal');
  const btnPt = document.getElementById('mode-btn-pt');
  const ptCard = document.getElementById('pt-client-header-card');
  const persCards = document.getElementById('personal-summary-cards');
  const persPrintBar = document.getElementById('personal-print-bar');
  const ptBlueprint = document.getElementById('pt-blueprint-section');
  const persChart = document.getElementById('personal-chart-section');

  if (mode === 'pt') {
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] border border-[#2E4536] dark:border-[#96B8A0] shadow-sm transition font-bold';
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAE4DC]/50 dark:bg-[#1C1E1D] text-slate-600 dark:text-slate-400 border border-[#D5C9BA]/60 dark:border-[#2D3330] transition font-semibold';
    if (ptCard) ptCard.classList.remove('hidden');
    if (persCards) { persCards.classList.add('hidden'); persCards.classList.remove('grid'); }
    if (persPrintBar) { persPrintBar.classList.add('hidden'); persPrintBar.classList.remove('flex'); }
    if (ptBlueprint) ptBlueprint.classList.remove('hidden');
    if (persChart) persChart.classList.add('hidden');

    setTextById('tab-log-label', 'Log Sesi Latihan');
    setTextById('log-form-heading', 'Input Sesi Pertemuan PT');
    setTextById('log-form-subheading', 'Catat evaluasi pertemuan, beban (kg) & reps per gerakan.');
    setTextById('log-notes-label', 'Evaluasi Postur & Catatan Coach');
    setTextById('log-save-btn-text', 'Simpan Sesi Pertemuan PT');
    setTextById('gallery-heading', 'Folder Gallery Progress Klien (3 Sisi Potret)');
    setTextById('history-heading', 'Folder Riwayat Sesi Pertemuan PT');
  } else {
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] border border-[#2E4536] dark:border-[#96B8A0] shadow-sm transition font-bold';
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAE4DC]/50 dark:bg-[#1C1E1D] text-slate-600 dark:text-slate-400 border border-[#D5C9BA]/60 dark:border-[#2D3330] transition font-semibold';
    if (ptCard) ptCard.classList.add('hidden');
    if (persCards) { persCards.classList.remove('hidden'); persCards.classList.add('grid'); }
    if (persPrintBar) { persPrintBar.classList.remove('hidden'); persPrintBar.classList.add('flex'); }
    if (ptBlueprint) ptBlueprint.classList.add('hidden');
    if (persChart) persChart.classList.remove('hidden');

    setTextById('tab-log-label', 'Log Latihan & Berat');
    setTextById('log-form-heading', 'Catat Sesi Latihan Pribadi');
    setTextById('log-form-subheading', 'Isi berat badan & detail set/beban/reps latihan hari ini.');
    setTextById('log-notes-label', 'Catatan Latihan Pribadi');
    setTextById('log-save-btn-text', 'Simpan Sesi Latihan');
    setTextById('gallery-heading', 'Folder Gallery Pribadi (3 Sisi Postur)');
    setTextById('history-heading', 'Folder Riwayat Sesi Latihan Pribadi');
  }

  refreshActiveContextUI();
  if (typeof saveAppState === 'function') saveAppState();
  if (window.lucide) lucide.createIcons();
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  const tabs = ['log', 'guides', 'gallery', 'compare', 'history'];

  tabs.forEach(t => {
    const viewEl = document.getElementById(`view-${t}`) || document.getElementById(`tab-content-${t}`);
    const btnEl = document.getElementById(`tab-btn-${t}`);

    if (viewEl) {
      viewEl.classList.toggle('hidden', t !== tabName);
    }

    if (btnEl) {
      btnEl.className = t === tabName
        ? 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] border border-[#2E4536] dark:border-[#96B8A0] shadow-md transition'
        : 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-[#1C1E1D] text-slate-600 dark:text-slate-300 border border-[#D5C9BA] dark:border-[#2D3330] transition';
    }
  });

  if (tabName === 'log') {
    if (appState.appMode === 'pt') renderPTBlueprintGrid();
    else renderPersonalWeightChart();
    syncLogFormFromEntity();
  }
  if (tabName === 'guides') renderExerciseGuides();
  if (tabName === 'gallery') renderGalleryFolders();
  if (tabName === 'compare') renderBeforeAfterView();
  if (tabName === 'history') renderHistoryFolders();

  if (typeof saveAppState === 'function') saveAppState();
  if (window.lucide) lucide.createIcons();
}

function refreshActiveContextUI() {
  if (appState.appMode === 'pt') {
    updatePTClientHeaderUI();
  } else {
    updatePersonalSummaryUI();
  }
  syncLogFormFromEntity();
  renderGalleryFolders();
  renderBeforeAfterView();
  renderHistoryFolders();
  if (appState.activeTab === 'guides') renderExerciseGuides();
  if (window.lucide) lucide.createIcons();
}

// =========================================================================
// 3. PT CLIENT MANAGEMENT, QUOTA & BLUEPRINT GRID
// =========================================================================
function updatePTClientHeaderUI() {
  const client = getActiveClient();
  if (!client) return;

  const selectEl = document.getElementById('pt-client-select');
  if (selectEl) {
    selectEl.innerHTML = (appState.clients || [])
      .map(c => `<option value="${c.id}" ${c.id === client.id ? 'selected' : ''}>${c.name}</option>`)
      .join('');
  }

  const sessions = Array.isArray(client.sessions) ? client.sessions : [];
  const used = sessions.length;
  const total = Math.max(1, parseInt(client.totalQuota, 10) || 10);
  const remaining = Math.max(0, total - used);
  const pct = Math.min(100, Math.round((used / total) * 100));

  setTextById('mode-pt-btn-label', `Mode Klien PT (${total} Sesi)`);
  setTextById('pt-quota-title', `Kuota Paket PT (${total}x Pertemuan)`);
  setTextById('pt-quota-fraction', `${used} / ${total} Sesi`);
  const bar = document.getElementById('pt-quota-progress-bar');
  if (bar) bar.style.width = `${pct}%`;
  setTextById('pt-quota-initial-label', `Paket awal: ${client.initialQuota || total}x pertemuan`);
  setTextById('pt-quota-remaining-label', `Sisa ${remaining}x`);

  setTextById('pt-stat-age-height', `${client.age || '-'} thn • ${client.height || '-'} cm`);
  setTextById('pt-stat-start-weight', `${parseFloat(client.startWeight || 0).toFixed(1)} kg`);
  const goalEl = document.getElementById('pt-stat-goal');
  if (goalEl) {
    goalEl.textContent = client.goalText || '-';
    goalEl.title = client.goalText || '';
  }
  setTextById('pt-stat-email', client.email || '-');
  setTextById('tab-gallery-label', `Folder Gallery (Sesi 1–${total})`);

  renderPTBlueprintGrid();
}

function renderPTBlueprintGrid() {
  const grid = document.getElementById('pt-blueprint-grid');
  if (!grid) return;
  const client = getActiveClient();
  if (!client) return;

  const total = Math.max(1, parseInt(client.totalQuota, 10) || 10);
  setTextById('pt-blueprint-title', `Peta Pertemuan Paket PT (${total} Sesi)`);
  setTextById('pt-blueprint-subtitle', `Ringkasan kuota pertemuan paket ${total}x. Klik kartu sesi terisi untuk melihat rincian di folder Riwayat Sesi.`);
  setTextById('pt-blueprint-badge', `${total}-Session Blueprint`);

  const orderedSessions = [...(client.sessions || [])].sort((a, b) => a.sessionNumber - b.sessionNumber);
  let cardsHTML = '';
  for (let i = 1; i <= total; i++) {
    const ses = orderedSessions.find(s => s.sessionNumber === i);
    if (ses) {
      cardsHTML += `
        <button type="button" onclick="openSpecificHistorySession('${ses.id}')"
          class="rounded-xl bg-[#3B5945]/15 hover:bg-[#3B5945]/25 border border-[#3B5945]/40 p-2.5 text-center transition flex flex-col items-center justify-center min-h-[68px]">
          <div class="text-xs font-extrabold text-[#3B5945] dark:text-[#7AA387]">#${i}</div>
          <div class="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate w-full mt-0.5">${ses.focus || '-'}</div>
          <div class="text-[9px] text-slate-400">${(ses.date || '').slice(5)} • ${ses.weight || 0}kg</div>
        </button>
      `;
    } else {
      cardsHTML += `
        <div class="rounded-xl border border-dashed border-[#D5C9BA] dark:border-[#2D3330] bg-[#F6F2EC]/60 dark:bg-[#151716]/60 p-2.5 text-center flex flex-col items-center justify-center min-h-[68px]">
          <div class="text-xs font-bold text-slate-400">#${i}</div>
          <div class="text-[11px] text-slate-500 mt-0.5">Kosong</div>
        </div>
      `;
    }
  }
  grid.innerHTML = cardsHTML;
}

function selectPTClient(clientId) {
  editingSessionId = null;
  appState.activeClientId = clientId;
  if (typeof saveAppState === 'function') saveAppState();
  refreshActiveContextUI();
  const client = getActiveClient();
  if (client) showToast(`Beralih ke klien: ${client.name}`, 'info');
}

function openQuotaModal() {
  const client = getActiveClient();
  if (!client) return;
  const used = (client.sessions || []).length;
  const total = Math.max(1, parseInt(client.totalQuota, 10) || 10);
  const rem = Math.max(0, total - used);

  setTextById('quota-modal-client-name', `Klien: ${client.name}`);
  setTextById('qm-total-quota', `${total} Sesi`);
  setTextById('qm-used-quota', `${used} Sesi`);
  setTextById('qm-remaining-quota', `${rem} Sesi`);

  const addIn = document.getElementById('qm-add-input');
  const setIn = document.getElementById('qm-set-total-input');
  if (addIn) addIn.value = 1;
  if (setIn) setIn.value = total;

  const modal = document.getElementById('quota-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeQuotaModal() {
  const modal = document.getElementById('quota-modal');
  if (modal) modal.classList.add('hidden');
}

function quickAddClientQuota(n) {
  const client = getActiveClient();
  if (!client) return;
  client.totalQuota = (parseInt(client.totalQuota, 10) || 10) + (parseInt(n, 10) || 1);
  if (typeof saveAppState === 'function') saveAppState();
  refreshActiveContextUI();
  openQuotaModal();
  showToast(`Kuota ditambah +${n} sesi!`, 'success');
}

function addClientQuotaManual() {
  const val = parseInt(document.getElementById('qm-add-input')?.value, 10) || 0;
  if (val <= 0) return;
  quickAddClientQuota(val);
}

function overrideClientTotalQuota() {
  const client = getActiveClient();
  if (!client) return;
  const newTotal = parseInt(document.getElementById('qm-set-total-input')?.value, 10);
  if (!newTotal || newTotal < 1) return;
  client.totalQuota = newTotal;
  if (typeof saveAppState === 'function') saveAppState();
  refreshActiveContextUI();
  openQuotaModal();
  showToast(`Total kuota diatur menjadi ${newTotal} sesi.`, 'success');
}

function openClientFormModal(mode = 'create') {
  clientModalMode = mode;
  const delBtn = document.getElementById('cf-delete-btn');
  const titleEl = document.getElementById('client-modal-title');
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };

  if (mode === 'edit') {
    const c = getActiveClient();
    if (!c) return;
    if (titleEl) titleEl.textContent = 'Edit Data Klien PT';
    setVal('cf-name', c.name || '');
    setVal('cf-gender', c.gender || 'female');
    setVal('cf-age', c.age || '');
    setVal('cf-height', c.height || '');
    setVal('cf-weight', c.startWeight || '');
    setVal('cf-quota', c.totalQuota || 10);
    setVal('cf-goal', c.goalText || '');
    setVal('cf-email', c.email || '');
    if (delBtn) delBtn.classList.toggle('hidden', (appState.clients || []).length <= 1);
  } else {
    if (titleEl) titleEl.textContent = 'Tambah Klien PT Baru';
    setVal('cf-name', '');
    setVal('cf-gender', 'female');
    setVal('cf-age', 25);
    setVal('cf-height', 160);
    setVal('cf-weight', 55.0);
    setVal('cf-quota', 10);
    setVal('cf-goal', 'Weight Loss & Body Toning');
    setVal('cf-email', '');
    if (delBtn) delBtn.classList.add('hidden');
  }

  const modal = document.getElementById('client-form-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeClientFormModal() {
  const modal = document.getElementById('client-form-modal');
  if (modal) modal.classList.add('hidden');
}

function saveClientFormSubmit(evt) {
  evt.preventDefault();
  const name = (document.getElementById('cf-name')?.value || '').trim();
  if (!name) return;
  const gender = document.getElementById('cf-gender')?.value || 'female';
  const age = parseInt(document.getElementById('cf-age')?.value, 10) || 25;
  const height = parseInt(document.getElementById('cf-height')?.value, 10) || 160;
  const startWeight = parseFloat(document.getElementById('cf-weight')?.value) || 55.0;
  const quota = Math.max(1, parseInt(document.getElementById('cf-quota')?.value, 10) || 10);
  const goalText = (document.getElementById('cf-goal')?.value || '').trim() || 'Fitness & Strength';
  const email = (document.getElementById('cf-email')?.value || '').trim() || '-';

  if (clientModalMode === 'edit') {
    const c = getActiveClient();
    if (!c) return;
    c.name = name;
    c.gender = gender;
    c.age = age;
    c.height = height;
    c.startWeight = startWeight;
    c.totalQuota = quota;
    c.goalText = goalText;
    c.email = email;
    showToast(`Data klien ${name} diperbarui!`, 'success');
  } else {
    const newId = 'client-' + Date.now();
    const newClient = {
      id: newId,
      name,
      gender,
      age,
      height,
      startWeight,
      currentWeight: startWeight,
      goalText,
      email,
      accessPin: String(Math.floor(1000 + Math.random() * 9000)),
      initialQuota: quota,
      totalQuota: quota,
      sessions: [],
      masteredIds: [],
      photoFolders: [{
        id: 'pf-' + Date.now(),
        sessionNumber: 1,
        title: 'Baseline Awal (Sesi #1)',
        date: APP_TODAY_ISO,
        weight: startWeight,
        front: null,
        side: null,
        back: null,
        photoTransforms: {}
      }],
      draft: {
        date: APP_TODAY_ISO,
        weight: startWeight,
        level: 'Pemula',
        focus: 'PUSH',
        notes: '',
        exercises: []
      }
    };
    appState.clients = appState.clients || [];
    appState.clients.push(newClient);
    appState.activeClientId = newId;
    showToast(`Klien baru ${name} ditambahkan!`, 'success');
  }

  if (typeof saveAppState === 'function') saveAppState();
  closeClientFormModal();
  refreshActiveContextUI();
}

function deleteActivePTClient() {
  if (!Array.isArray(appState.clients) || appState.clients.length <= 1) return;
  const current = getActiveClient();
  appState.clients = appState.clients.filter(c => c.id !== current.id);
  appState.activeClientId = appState.clients[0].id;
  if (typeof saveAppState === 'function') saveAppState();
  closeClientFormModal();
  refreshActiveContextUI();
  showToast('Klien dihapus.', 'info');
}

function copyAndPreviewClientAccess() {
  const c = getActiveClient();
  if (!c) return;
  const used = (c.sessions || []).length;
  const total = Math.max(1, parseInt(c.totalQuota, 10) || 10);
  const rem = Math.max(0, total - used);
  const pin = c.accessPin || '4821';
  const coachName = appState.coach?.name || 'TJEN';

  const summaryCard = [
    '====================================',
    'TJEN — COACHING & GYM JOURNAL',
    'KARTU AKSES & RINGKASAN KLIEN PT',
    '====================================',
    `Nama Klien   : ${c.name}`,
    `Email Akun   : ${c.email || '-'}`,
    `Target Gym   : ${c.goalText || '-'}`,
    `Kuota Paket  : ${used} / ${total} Sesi (Sisa ${rem}x)`,
    `PIN Akses    : ${pin}`,
    `Coach        : ${coachName}`,
    '===================================='
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summaryCard).catch(() => {});
  }
  setTextById('client-share-text-box', summaryCard);
  const modal = document.getElementById('client-share-modal');
  if (modal) modal.classList.remove('hidden');
  showToast(`Kartu akses ${c.name} disalin!`, 'success');
}

function closeClientShareModal() {
  const modal = document.getElementById('client-share-modal');
  if (modal) modal.classList.add('hidden');
}

// =========================================================================
// 4. PERSONAL SUMMARY & WEIGHT CHART
// =========================================================================
function updatePersonalSummaryUI() {
  const p = appState.personal;
  if (!p) return;

  const curW = parseFloat(p.currentWeight) || parseFloat(p.startWeight) || 59.3;
  const startW = parseFloat(p.startWeight) || curW;
  const targetW = parseFloat(p.targetWeight) || curW;
  const diffW = curW - startW;

  setTextById('pers-current-weight', curW.toFixed(1));
  setTextById('pers-start-weight', `${startW.toFixed(1)} kg`);
  setTextById('pers-target-weight', `${targetW.toFixed(1)} kg`);

  const badge = document.getElementById('pers-weight-badge');
  if (badge) {
    if (Math.abs(diffW) < 0.05) badge.textContent = 'Baseline awal tercatat';
    else {
      const sign = diffW > 0 ? '+' : '';
      badge.textContent = `${sign}${diffW.toFixed(1)} kg dari awal`;
    }
  }

  setTextById('pers-total-sessions', String((p.sessions || []).length));
  setTextById('pers-age-gender', `${p.age || 30} thn • ${p.gender === 'male' ? 'Laki-laki' : 'Perempuan'}`);

  const bmi = calculateBMI(curW, p.height);
  setTextById('pers-bmi-score', bmi.score);
  setTextById('pers-bmi-badge', bmi.category);

  const hIn = document.getElementById('pers-inline-height');
  const aIn = document.getElementById('pers-inline-age');
  if (hIn && document.activeElement !== hIn) hIn.value = p.height || 162;
  if (aIn && document.activeElement !== aIn) aIn.value = p.age || 30;

  const goals = getPersonalGoalsMap();
  const goal = goals[p.goalKey] || goals.recomp;
  const heightCm = parseFloat(p.height) || 162;
  const ageNum = parseFloat(p.age) || 30;
  const bmr = (10 * curW) + (6.25 * heightCm) - (5 * ageNum) + (p.gender === 'male' ? 5 : -161);
  const kcal = Math.round(bmr * 1.55 * (goal.calMult || 1));
  const prot = Math.round(curW * (goal.protPerKg || 1.8));

  setTextById('pers-daily-kcal', `${kcal.toLocaleString('id-ID')} kkal`);
  setTextById('pers-daily-protein', `Protein: ${prot}g / hari`);
  setTextById('pers-goal-label', goal.label);
  setTextById('pers-rep-range', goal.repRange);

  renderPersonalWeightChart();
}

function handlePersonalInlineEdit() {
  const h = parseInt(document.getElementById('pers-inline-height')?.value, 10);
  const a = parseInt(document.getElementById('pers-inline-age')?.value, 10);
  if (h >= 100 && h <= 230) appState.personal.height = h;
  if (a >= 12 && a <= 99) appState.personal.age = a;
  if (typeof saveAppState === 'function') saveAppState();
  updatePersonalSummaryUI();
  showToast('Data tinggi & umur pribadi diperbarui!', 'success');
}

function renderPersonalWeightChart() {
  const svg = document.getElementById('weight-svg-chart');
  const emptyEl = document.getElementById('weight-chart-empty');
  if (!svg || !emptyEl) return;

  const sessions = appState.personal?.sessions || [];
  const recent = [...sessions].slice(0, 12).reverse();
  if (recent.length === 0) {
    svg.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  svg.classList.remove('hidden');

  const weights = recent.map(s => parseFloat(s.weight) || 0);
  const minW = Math.min(...weights) - 0.5;
  const maxW = Math.max(...weights) + 0.5;
  const span = Math.max(0.5, maxW - minW);

  const w = 600;
  const h = 160;
  const padX = 36;
  const padY = 20;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const points = recent.map((s, idx) => {
    const x = padX + (recent.length === 1 ? plotW / 2 : (idx / (recent.length - 1)) * plotW);
    const val = parseFloat(s.weight) || minW;
    const y = padY + plotH - ((val - minW) / span) * plotH;
    return { x, y, val, label: (s.date || '').slice(5) };
  });

  const polylinePts = points.map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const dots = points.map(pt => `
    <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4" fill="#F5B942" />
    <text x="${pt.x.toFixed(1)}" y="${(pt.y - 8).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor">${pt.val.toFixed(1)}</text>
    <text x="${pt.x.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="9" fill="#94A3B8">${pt.label}</text>
  `).join('');

  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `
    <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${h - padY}" stroke="#475569" stroke-width="1" opacity="0.4" />
    <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="#475569" stroke-width="1" opacity="0.4" />
    <polyline fill="none" stroke="#7AA387" stroke-width="2.5" points="${polylinePts}" />
    ${dots}
  `;
}

// =========================================================================
// 5. SESSION LOG FORM, PRESETS & SAVE SESSION
// =========================================================================
function ensureDraftStructure(entity) {
  if (!entity.draft || typeof entity.draft !== 'object') {
    entity.draft = {};
  }
  if (!entity.draft.date) entity.draft.date = APP_TODAY_ISO;
  if (entity.draft.weight === undefined || entity.draft.weight === null) {
    entity.draft.weight = entity.currentWeight || entity.startWeight || 50.0;
  }
  if (!entity.draft.level) entity.draft.level = 'Pemula';
  if (!entity.draft.focus) entity.draft.focus = 'PUSH';
  if (typeof entity.draft.notes !== 'string') entity.draft.notes = '';
  if (!Array.isArray(entity.draft.exercises)) entity.draft.exercises = [];
}

function syncLogFormFromEntity() {
  const entity = getActiveEntity();
  if (!entity) return;
  ensureDraftStructure(entity);

  const sessions = entity.sessions || [];
  const nextNum = sessions.length + 1;
  setTextById('log-session-badge', editingSessionId ? 'Mode Edit Sesi' : `Sesi #${nextNum}`);

  const dateEl = document.getElementById('log-date');
  const weightEl = document.getElementById('log-weight');
  const levelEl = document.getElementById('log-level');
  const focusEl = document.getElementById('log-focus');
  const notesEl = document.getElementById('log-notes');

  if (dateEl) dateEl.value = entity.draft.date || APP_TODAY_ISO;
  if (weightEl) weightEl.value = entity.draft.weight ?? (entity.currentWeight || '');
  if (levelEl) levelEl.value = entity.draft.level || 'Pemula';
  if (focusEl) focusEl.value = entity.draft.focus || 'PUSH';
  if (notesEl) notesEl.value = entity.draft.notes || '';

  renderLogExercises();
  updateLiveVolume();
}

function renderLogExercises() {
  const container = document.getElementById('log-exercises-container');
  if (!container) return;
  const entity = getActiveEntity();
  if (!entity) return;
  ensureDraftStructure(entity);

  const exercises = entity.draft.exercises;
  container.innerHTML = '';

  exercises.forEach((ex, exIdx) => {
    if (!Array.isArray(ex.sets)) ex.sets = [{ weight: 0, reps: '10-15' }];

    const setsHTML = ex.sets.map((s, sIdx) => `
      <div class="grid grid-cols-12 gap-2 items-center text-xs">
        <div class="col-span-2 font-bold text-slate-400">Set ${sIdx + 1}</div>
        <div class="col-span-5">
          <input type="number" step="0.5" min="0" value="${s.weight ?? 0}"
            oninput="updateSetField(${exIdx}, ${sIdx}, 'weight', this.value)"
            placeholder="Beban (kg)"
            class="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#151716] border border-[#D5C9BA] dark:border-[#2D3330] font-bold" />
        </div>
        <div class="col-span-4">
          <input type="text" value="${s.reps ?? ''}"
            oninput="updateSetField(${exIdx}, ${sIdx}, 'reps', this.value)"
            placeholder="Reps (mis. 12)"
            class="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#151716] border border-[#D5C9BA] dark:border-[#2D3330] font-bold" />
        </div>
        <div class="col-span-1 text-right">
          ${ex.sets.length > 1 ? `
            <button type="button" onclick="removeSetFromExercise(${exIdx}, ${sIdx})"
              class="p-1.5 rounded-lg text-slate-400 hover:text-[#DF6D53]" title="Hapus Set">✕</button>
          ` : ''}
        </div>
      </div>
    `).join('');

    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-[#F6F2EC] dark:bg-[#161817] border border-[#D5C9BA] dark:border-[#2D3330] p-4 space-y-3';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex-1 min-w-[200px]">
          <input type="text" list="exercise-guide-datalist" value="${ex.name || ''}"
            oninput="updateExerciseName(${exIdx}, this.value)"
            placeholder="Nama Gerakan (mis. Machine Chest Press)"
            class="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#151716] border border-[#D5C9BA] dark:border-[#2D3330] text-xs font-extrabold" />
          <div class="text-[11px] text-slate-400 mt-1">${ex.targetText || 'Target: 3 set × 10–15 repetisi'}</div>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="addSetToExercise(${exIdx})"
            class="px-3 py-1.5 rounded-xl bg-[#3B5945]/15 text-[#3B5945] dark:text-[#7AA387] border border-[#3B5945]/30 text-xs font-bold">
            + Set
          </button>
          <button type="button" onclick="removeExerciseCard(${exIdx})"
            class="px-3 py-1.5 rounded-xl bg-[#DF6D53]/15 text-[#C85339] dark:text-[#F28B72] border border-[#DF6D53]/30 text-xs font-bold">
            Hapus
          </button>
        </div>
      </div>
      <div class="space-y-2">${setsHTML}</div>
    `;
    container.appendChild(card);
  });
}

function updateExerciseName(exIdx, val) {
  const entity = getActiveEntity();
  if (!entity?.draft?.exercises?.[exIdx]) return;
  entity.draft.exercises[exIdx].name = val;
  if (typeof saveAppState === 'function') saveAppState();
}

function updateSetField(exIdx, sIdx, field, val) {
  const entity = getActiveEntity();
  const setObj = entity?.draft?.exercises?.[exIdx]?.sets?.[sIdx];
  if (!setObj) return;
  setObj[field] = field === 'weight' ? (parseFloat(val) || 0) : val;
  if (typeof saveAppState === 'function') saveAppState();
  updateLiveVolume();
}

function addSetToExercise(exIdx) {
  const entity = getActiveEntity();
  const ex = entity?.draft?.exercises?.[exIdx];
  if (!ex) return;
  const last = ex.sets[ex.sets.length - 1] || { weight: 0, reps: '10-15' };
  ex.sets.push({ weight: last.weight || 0, reps: last.reps || '10-15' });
  if (typeof saveAppState === 'function') saveAppState();
  renderLogExercises();
  updateLiveVolume();
}

function removeSetFromExercise(exIdx, sIdx) {
  const entity = getActiveEntity();
  const ex = entity?.draft?.exercises?.[exIdx];
  if (!ex || ex.sets.length <= 1) return;
  ex.sets.splice(sIdx, 1);
  if (typeof saveAppState === 'function') saveAppState();
  renderLogExercises();
  updateLiveVolume();
}

function addNewExerciseCard() {
  const entity = getActiveEntity();
  if (!entity) return;
  ensureDraftStructure(entity);
  entity.draft.exercises.push({
    name: '',
    targetText: 'Target: 3 set × 10–15 repetisi (Istirahat 90 dtk)',
    sets: [
      { weight: 0, reps: '10-15' },
      { weight: 0, reps: '10-15' },
      { weight: 0, reps: '10-15' }
    ]
  });
  if (typeof saveAppState === 'function') saveAppState();
  renderLogExercises();
}

function removeExerciseCard(exIdx) {
  const entity = getActiveEntity();
  if (!entity?.draft?.exercises) return;
  entity.draft.exercises.splice(exIdx, 1);
  if (typeof saveAppState === 'function') saveAppState();
  renderLogExercises();
  updateLiveVolume();
}

function computeDraftMetrics(exercises) {
  let totalSets = 0;
  let totalVolume = 0;
  (exercises || []).forEach(ex => {
    (ex.sets || []).forEach(s => {
      totalSets += 1;
      const w = parseFloat(s.weight) || 0;
      const repMatch = String(s.reps || '').match(/\d+/);
      const r = repMatch ? parseInt(repMatch[0], 10) : 0;
      totalVolume += w * r;
    });
  });
  return { totalSets, totalVolume: Math.round(totalVolume) };
}

function updateLiveVolume() {
  const entity = getActiveEntity();
  const metrics = computeDraftMetrics(entity?.draft?.exercises || []);
  setTextById('log-live-volume', `Volume: ${metrics.totalVolume.toLocaleString('id-ID')} kg`);
}

function fillAutomaticGuideTemplate(setCountOverride = null) {
  const entity = getActiveEntity();
  if (!entity) return;
  ensureDraftStructure(entity);

  const levelEl = document.getElementById('log-level');
  const focusEl = document.getElementById('log-focus');
  const level = levelEl ? levelEl.value : (entity.draft.level || 'Pemula');
  const focus = focusEl ? focusEl.value : (entity.draft.focus || 'PUSH');

  entity.draft.level = level;
  entity.draft.focus = focus;

  const guides = getExerciseGuidesList();
  const matched = guides.filter(g => {
    const fMatch = focus === 'FULL BODY' || g.focus === focus || (focus === 'UPPER BODY' && (g.focus === 'PUSH' || g.focus === 'PULL')) || (focus === 'LOWER BODY' && g.focus === 'LEG');
    return fMatch;
  });

  const chosen = (matched.length > 0 ? matched : guides).slice(0, 4);
  entity.draft.exercises = chosen.map(g => {
    const setsNum = setCountOverride || g.sets || 3;
    return {
      name: g.name,
      targetText: `Target: ${setsNum} set × ${g.reps} repetisi (Istirahat ${g.rest})`,
      sets: Array.from({ length: setsNum }, () => ({ weight: 0, reps: g.reps }))
    };
  });

  if (typeof saveAppState === 'function') saveAppState();
  renderLogExercises();
  updateLiveVolume();
}

function applyQuickPplulPreset(focusName) {
  const focusEl = document.getElementById('log-focus');
  if (focusEl) focusEl.value = focusName;
  fillAutomaticGuideTemplate(2);
  showToast(`Template PPLUL (2 Set Failure) ${focusName} dimuat!`, 'info');
}

function applyQuickPplPreset(focusName) {
  const focusEl = document.getElementById('log-focus');
  if (focusEl) focusEl.value = focusName;
  fillAutomaticGuideTemplate(3);
  showToast(`Template PPL ${focusName} dimuat!`, 'info');
}

function applyQuickUlfPreset(focusName) {
  const focusEl = document.getElementById('log-focus');
  if (focusEl) focusEl.value = focusName;
  fillAutomaticGuideTemplate(3);
  showToast(`Template ULF ${focusName} dimuat!`, 'info');
}

function saveCurrentSession() {
  const entity = getActiveEntity();
  if (!entity) return;
  ensureDraftStructure(entity);

  const dateVal = document.getElementById('log-date')?.value || APP_TODAY_ISO;
  const weightVal = parseFloat(document.getElementById('log-weight')?.value) || parseFloat(entity.currentWeight) || 50.0;
  const levelVal = document.getElementById('log-level')?.value || 'Pemula';
  const focusVal = document.getElementById('log-focus')?.value || 'PUSH';
  const notesVal = (document.getElementById('log-notes')?.value || '').trim();

  const cleanedExercises = (entity.draft.exercises || [])
    .filter(ex => (ex.name || '').trim().length > 0)
    .map(ex => ({
      name: ex.name.trim(),
      targetText: ex.targetText || 'Target: 3 set × 10–15 repetisi',
      sets: (ex.sets || []).map(s => ({
        weight: parseFloat(s.weight) || 0,
        reps: String(s.reps || '0')
      }))
    }));

  const metrics = computeDraftMetrics(cleanedExercises);
  if (!Array.isArray(entity.sessions)) entity.sessions = [];

  if (editingSessionId) {
    const idx = entity.sessions.findIndex(s => s.id === editingSessionId);
    if (idx > -1) {
      const oldNum = entity.sessions[idx].sessionNumber || (idx + 1);
      entity.sessions[idx] = {
        id: editingSessionId,
        sessionNumber: oldNum,
        date: dateVal,
        weight: weightVal,
        level: levelVal,
        focus: focusVal,
        notes: notesVal,
        exercises: cleanedExercises,
        totalSets: metrics.totalSets,
        totalVolume: metrics.totalVolume
      };
    }
    editingSessionId = null;
    showToast('Sesi latihan berhasil diperbarui!', 'success');
  } else {
    const newSession = {
      id: 'ses-' + Date.now(),
      sessionNumber: entity.sessions.length + 1,
      date: dateVal,
      weight: weightVal,
      level: levelVal,
      focus: focusVal,
      notes: notesVal,
      exercises: cleanedExercises,
      totalSets: metrics.totalSets,
      totalVolume: metrics.totalVolume
    };
    entity.sessions.unshift(newSession);
    showToast(`Sesi #${newSession.sessionNumber} berhasil disimpan!`, 'success');
  }

  entity.currentWeight = weightVal;
  if (!entity.startWeight) entity.startWeight = weightVal;
  entity.draft.date = APP_TODAY_ISO;
  entity.draft.weight = weightVal;
  entity.draft.notes = '';

  if (typeof saveAppState === 'function') saveAppState();
  refreshActiveContextUI();
}

// =========================================================================
// 6. EXERCISE GUIDES & MODAL
// =========================================================================
function populateExerciseDatalist() {
  const dl = document.getElementById('exercise-guide-datalist');
  if (!dl) return;
  const guides = getExerciseGuidesList();
  dl.innerHTML = guides.map(e => `<option value="${e.name}">${e.focus} • ${e.level}</option>`).join('');
}

function setGuideLevelFilter(lvl) {
  guideLevelFilter = lvl;
  ['ALL', 'Pemula', 'Lanjutan'].forEach(k => {
    const btn = document.getElementById(`guide-lvl-${k}`);
    if (!btn) return;
    btn.className = k === lvl
      ? 'px-3 py-1.5 rounded-lg bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] shadow-sm font-bold transition'
      : 'px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 transition';
  });
  renderExerciseGuides();
}

function setGuideFocusFilter(foc) {
  guideFocusFilter = foc;
  renderExerciseGuides();
}

function renderExerciseGuides() {
  const grid = document.getElementById('exercise-guides-grid');
  const pillsEl = document.getElementById('guide-focus-pills');
  if (!grid) return;

  const guides = getExerciseGuidesList();
  const entity = getActiveEntity();
  const mastered = entity?.masteredIds || [];
  setTextById('guide-mastered-badge', `${mastered.length}/${guides.length} Dipahami`);

  const focuses = ['ALL', ...Array.from(new Set(guides.map(g => g.focus).filter(Boolean)))];
  if (pillsEl) {
    pillsEl.innerHTML = focuses.map(f => {
      const active = f === guideFocusFilter;
      return `
        <button type="button" onclick="setGuideFocusFilter('${f}')"
          class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
            active
              ? 'bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] border-[#3B5945]'
              : 'bg-[#F4F0EA] dark:bg-[#151716] text-slate-600 dark:text-slate-300 border-[#D5C9BA] dark:border-[#2D3330]'
          }">
          ${f === 'ALL' ? 'Semua Fokus' : f}
        </button>
      `;
    }).join('');
  }

  const query = (document.getElementById('guide-search-input')?.value || '').trim().toLowerCase();
  const filtered = guides.filter(g => {
    if (guideLevelFilter !== 'ALL' && g.level !== guideLevelFilter) return false;
    if (guideFocusFilter !== 'ALL' && g.focus !== guideFocusFilter) return false;
    if (query) {
      const hay = `${g.name || ''} ${g.muscles || ''} ${g.focus || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-slate-400">Tidak ada gerakan yang cocok dengan filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(ex => {
    const isDone = mastered.includes(ex.id);
    return `
      <div class="rounded-2xl bg-[#F6F2EC] dark:bg-[#161817] border border-[#D5C9BA] dark:border-[#2D3330] p-4 flex flex-col justify-between gap-3">
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-md bg-[#3B5945]/15 text-[#3B5945] dark:text-[#7AA387] text-[10px] font-bold uppercase">${ex.focus || '-'}</span>
            <span class="text-[10px] font-bold text-slate-400">${ex.level || '-'}</span>
          </div>
          <h3 class="font-extrabold text-sm">${ex.name}</h3>
          <p class="text-[11px] font-mono font-bold text-[#C88312] dark:text-[#F5B942]">${ex.sets || 3} set × ${ex.reps || '10-15'} reps (${ex.rest || '90 dtk'})</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">Otot: ${ex.muscles || '-'}</p>
        </div>
        <div class="flex items-center justify-between gap-1.5 pt-2 border-t border-[#D5C9BA]/60 dark:border-[#2D3330]">
          <button type="button" onclick="openGuideTutorialModal('${ex.id}')"
            class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#151716] border border-[#D5C9BA] dark:border-[#2D3330] text-[11px] font-bold">
            Panduan
          </button>
          <div class="flex items-center gap-1">
            <button type="button" onclick="toggleExerciseMastered('${ex.id}')"
              class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                isDone
                  ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40'
                  : 'bg-[#F4F0EA] dark:bg-[#252826] text-slate-500'
              }">
              ${isDone ? 'Paham' : 'Tandai'}
            </button>
            <button type="button" onclick="addExerciseToSessionForm('${ex.id}')"
              class="px-2.5 py-1.5 rounded-xl bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] text-[11px] font-bold">
              + Form
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function toggleExerciseMastered(exId) {
  const entity = getActiveEntity();
  if (!entity) return;
  if (!Array.isArray(entity.masteredIds)) entity.masteredIds = [];
  const idx = entity.masteredIds.indexOf(exId);
  if (idx > -1) entity.masteredIds.splice(idx, 1);
  else {
    entity.masteredIds.push(exId);
    showToast('Gerakan ditandai sudah dipahami!', 'success');
  }
  if (typeof saveAppState === 'function') saveAppState();
  renderExerciseGuides();
}

function openGuideTutorialModal(exId) {
  const ex = getExerciseGuidesList().find(i => i.id === exId);
  if (!ex) return;
  activeGuideModalId = ex.id;

  const badgesEl = document.getElementById('modal-guide-badges');
  if (badgesEl) {
    badgesEl.innerHTML = `
      <span class="px-2.5 py-0.5 rounded-md bg-[#3B5945]/15 text-[#3B5945] dark:text-[#7AA387] text-[10px] font-bold uppercase">${ex.focus || '-'}</span>
      <span class="px-2.5 py-0.5 rounded-md bg-[#F5B942]/15 text-[#C88312] dark:text-[#F5B942] text-[10px] font-bold">${ex.level || '-'}</span>
    `;
  }
  setTextById('modal-guide-title', ex.name);
  setTextById('modal-guide-prescription', `${ex.sets || 3} set × ${ex.reps || '10-15'} repetisi (Istirahat ${ex.rest || '90 dtk'})`);
  setTextById('modal-guide-muscles', ex.muscles || '-');
  setTextById('modal-guide-steps', ex.steps || '-');
  setTextById('modal-guide-mistakes', ex.mistakes || '-');

  const videoEl = document.getElementById('modal-guide-video-url');
  if (videoEl) {
    const q = encodeURIComponent(`${ex.name} exercise form`);
    videoEl.setAttribute('href', `https://www.youtube.com/results?search_query=${q}`);
  }

  const isMastered = (getActiveEntity()?.masteredIds || []).includes(ex.id);
  setTextById('modal-guide-mastered-btn', isMastered ? 'Sudah Paham' : 'Tandai Paham');

  const modal = document.getElementById('guide-tutorial-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeGuideModal() {
  const modal = document.getElementById('guide-tutorial-modal');
  if (modal) modal.classList.add('hidden');
}

function toggleMasteredFromModal() {
  if (!activeGuideModalId) return;
  toggleExerciseMastered(activeGuideModalId);
  openGuideTutorialModal(activeGuideModalId);
}

function addExerciseToSessionForm(exId) {
  const ex = getExerciseGuidesList().find(i => i.id === exId);
  const entity = getActiveEntity();
  if (!ex || !entity) return;
  ensureDraftStructure(entity);
  const setsNum = ex.sets || 3;
  entity.draft.exercises.push({
    name: ex.name,
    targetText: `Target: ${setsNum} set × ${ex.reps || '10-15'} repetisi (Istirahat ${ex.rest || '90 dtk'})`,
    sets: Array.from({ length: setsNum }, () => ({ weight: 0, reps: ex.reps || '10-15' }))
  });
  if (typeof saveAppState === 'function') saveAppState();
  syncLogFormFromEntity();
  switchTab('log');
  showToast(`${ex.name} ditambahkan ke Form Sesi!`, 'success');
}

function addModalExerciseToForm() {
  if (!activeGuideModalId) return;
  const id = activeGuideModalId;
  closeGuideModal();
  addExerciseToSessionForm(id);
}

// =========================================================================
// 7. PHOTO COMPRESSION & ALIGNMENT (GARIS KEPALA & KAKI + ZOOM/PAN)
// =========================================================================
function compressPhoto(file, maxWidth = 720, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

let alignState = {
  folderId: null,
  angleKey: 'front',
  scale: 1,
  x: 0,
  y: 0,
  showGuides: true,
  dragging: false,
  startX: 0,
  startY: 0,
  baseX: 0,
  baseY: 0
};

function getPhotoTransform(folder, angleKey) {
  if (!folder) return { scale: 1, x: 0, y: 0 };
  if (!folder.photoTransforms) folder.photoTransforms = {};
  const t = folder.photoTransforms[angleKey] || {};
  return {
    scale: typeof t.scale === 'number' ? t.scale : 1,
    x: typeof t.x === 'number' ? t.x : 0,
    y: typeof t.y === 'number' ? t.y : 0
  };
}

function getTransformCSS(t) {
  const scale = t && typeof t.scale === 'number' ? t.scale : 1;
  const x = t && typeof t.x === 'number' ? t.x : 0;
  const y = t && typeof t.y === 'number' ? t.y : 0;
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function openPhotoAlignModal(folderId, angleKey) {
  const folder = (getActiveEntity()?.photoFolders || []).find(f => f.id === folderId);
  if (!folder || !folder[angleKey]) return;

  const t = getPhotoTransform(folder, angleKey);
  alignState = {
    folderId,
    angleKey,
    scale: t.scale,
    x: t.x,
    y: t.y,
    showGuides: true,
    dragging: false,
    startX: 0,
    startY: 0,
    baseX: t.x,
    baseY: t.y
  };

  setTextById('align-modal-title', `Sejajarkan Foto • ${folder.title} (${angleKey.toUpperCase()})`);
  const imgEl = document.getElementById('align-target-img');
  const sliderEl = document.getElementById('align-zoom-slider');
  if (imgEl) imgEl.src = folder[angleKey];
  if (sliderEl) sliderEl.value = alignState.scale;

  updateAlignGuideVisibility();
  applyAlignPreviewStyle();

  const modal = document.getElementById('photo-align-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closePhotoAlignModal() {
  alignState.dragging = false;
  const modal = document.getElementById('photo-align-modal');
  if (modal) modal.classList.add('hidden');
}

function applyAlignPreviewStyle() {
  const imgEl = document.getElementById('align-target-img');
  const sliderEl = document.getElementById('align-zoom-slider');
  if (imgEl) imgEl.style.transform = getTransformCSS(alignState);
  setTextById('align-zoom-label', `${Number(alignState.scale).toFixed(2)}x`);
  if (sliderEl && document.activeElement !== sliderEl) sliderEl.value = alignState.scale;
}

function setAlignZoom(val) {
  const parsed = parseFloat(val);
  if (Number.isNaN(parsed)) return;
  alignState.scale = Math.min(3, Math.max(0.5, parsed));
  applyAlignPreviewStyle();
}

function stepAlignZoom(delta) {
  setAlignZoom((alignState.scale || 1) + delta);
}

function nudgeAlignPos(dx, dy) {
  alignState.x = (alignState.x || 0) + dx;
  alignState.y = (alignState.y || 0) + dy;
  applyAlignPreviewStyle();
}

function resetAlignTransform() {
  alignState.scale = 1;
  alignState.x = 0;
  alignState.y = 0;
  applyAlignPreviewStyle();
}

function toggleAlignGuides() {
  alignState.showGuides = !alignState.showGuides;
  updateAlignGuideVisibility();
}

function updateAlignGuideVisibility() {
  const layer = document.getElementById('align-guides-layer');
  if (layer) layer.classList.toggle('hidden', !alignState.showGuides);
  setTextById('align-guide-toggle-btn', alignState.showGuides ? 'Garis Pandu: ON' : 'Garis Pandu: OFF');
}

function startAlignDrag(evt) {
  alignState.dragging = true;
  alignState.startX = evt.clientX;
  alignState.startY = evt.clientY;
  alignState.baseX = alignState.x || 0;
  alignState.baseY = alignState.y || 0;
}

function moveAlignDrag(evt) {
  if (!alignState.dragging) return;
  alignState.x = alignState.baseX + (evt.clientX - alignState.startX);
  alignState.y = alignState.baseY + (evt.clientY - alignState.startY);
  applyAlignPreviewStyle();
}

function endAlignDrag() {
  alignState.dragging = false;
}

function savePhotoAlignment() {
  const folder = (getActiveEntity()?.photoFolders || []).find(f => f.id === alignState.folderId);
  if (!folder) return;

  if (!folder.photoTransforms) folder.photoTransforms = {};
  folder.photoTransforms[alignState.angleKey] = {
    scale: Number(alignState.scale.toFixed(3)),
    x: Math.round(alignState.x),
    y: Math.round(alignState.y)
  };

  if (typeof saveAppState === 'function') saveAppState();
  closePhotoAlignModal();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast('Penyejajaran foto (zoom & posisi) tersimpan!', 'success');
}

// =========================================================================
// 8. TAB 3: FOLDER GALLERY & TAB 4: BEFORE VS AFTER
// =========================================================================
async function uploadPosturePhoto(event, folderId, angleKey) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    showToast('Mengompresi & menyimpan foto postur...', 'info');
    const dataUrl = await compressPhoto(file);
    const folder = (getActiveEntity()?.photoFolders || []).find(f => f.id === folderId);
    if (folder) {
      folder[angleKey] = dataUrl;
      if (!folder.photoTransforms) folder.photoTransforms = {};
      folder.photoTransforms[angleKey] = { scale: 1, x: 0, y: 0 };
      if (typeof saveAppState === 'function') saveAppState();
      renderGalleryFolders();
      renderBeforeAfterView();
      showToast('Foto berhasil diunggah! Silakan sejajarkan kepala & kaki.', 'success');
      openPhotoAlignModal(folderId, angleKey);
    }
  } catch (e) {
    showToast('Gagal memproses gambar.', 'error');
  }
}

function deletePosturePhoto(folderId, angleKey) {
  const folder = (getActiveEntity()?.photoFolders || []).find(f => f.id === folderId);
  if (folder) {
    folder[angleKey] = null;
    if (folder.photoTransforms) delete folder.photoTransforms[angleKey];
    if (typeof saveAppState === 'function') saveAppState();
    renderGalleryFolders();
    renderBeforeAfterView();
    showToast('Foto dihapus.', 'info');
  }
}

function createNewPhotoFolder() {
  const entity = getActiveEntity();
  if (!entity) return;
  if (!Array.isArray(entity.photoFolders)) entity.photoFolders = [];
  const num = entity.photoFolders.length + 1;
  entity.photoFolders.push({
    id: 'pf-' + Date.now(),
    sessionNumber: num,
    title: `Evaluasi Sesi #${num}`,
    date: APP_TODAY_ISO,
    weight: entity.currentWeight || 0,
    front: null,
    side: null,
    back: null,
    photoTransforms: {}
  });
  if (typeof saveAppState === 'function') saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast(`Folder Foto Sesi #${num} ditambahkan!`, 'success');
}

function deletePhotoFolder(folderId) {
  const entity = getActiveEntity();
  if (!entity) return;
  entity.photoFolders = (entity.photoFolders || []).filter(f => f.id !== folderId);
  if (typeof saveAppState === 'function') saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast('Folder foto dihapus.', 'info');
}

function openPhotoPreviewModal(folderId, angleKey) {
  const folder = (getActiveEntity()?.photoFolders || []).find(f => f.id === folderId);
  if (!folder || !folder[angleKey]) return;
  const imgEl = document.getElementById('photo-preview-img');
  if (imgEl) imgEl.src = folder[angleKey];
  setTextById('photo-preview-caption', `${folder.title} (${parseFloat(folder.weight || 0).toFixed(1)} kg) — ${angleKey.toUpperCase()}`);
  const modal = document.getElementById('photo-preview-modal');
  if (modal) modal.classList.remove('hidden');
}

function closePhotoPreviewModal() {
  const modal = document.getElementById('photo-preview-modal');
  if (modal) modal.classList.add('hidden');
}

function renderGalleryFolders() {
  const container = document.getElementById('gallery-folders-container');
  if (!container) return;
  const entity = getActiveEntity();
  const folders = entity?.photoFolders || [];
  container.innerHTML = '';

  const angles = [
    { key: 'front', label: 'Tampak Depan', btn: 'Unggah Depan', badge: 'bg-[#3B5945]/20 text-[#3B5945] dark:text-[#7AA387] border-[#3B5945]/40' },
    { key: 'side', label: 'Tampak Samping', btn: 'Unggah Samping', badge: 'bg-[#F5B942]/20 text-[#C88312] dark:text-[#F5B942] border-[#F5B942]/40' },
    { key: 'back', label: 'Tampak Belakang', btn: 'Unggah Belakang', badge: 'bg-[#DF6D53]/20 text-[#C85339] dark:text-[#F28B72] border-[#DF6D53]/40' }
  ];

  folders.forEach((folder, idx) => {
    const slotsHTML = angles.map(a => {
      const img = folder[a.key];
      if (img) {
        const transformCSS = getTransformCSS(getPhotoTransform(folder, a.key));
        return `
          <div class="relative group rounded-2xl border border-[#D5C9BA] dark:border-[#2D3330] bg-[#F6F2EC] dark:bg-[#151716] overflow-hidden aspect-[3/4]">
            <div class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${a.badge}">
              ${a.label}
            </div>
            <img src="${img}" alt="${a.label}" onclick="openPhotoPreviewModal('${folder.id}', '${a.key}')"
              style="transform: ${transformCSS}; transform-origin: center center;"
              class="w-full h-full object-contain cursor-zoom-in transition duration-200" />
            <div class="absolute bottom-3 inset-x-3 flex items-center justify-center gap-1.5 z-10">
              <button type="button" onclick="openPhotoAlignModal('${folder.id}', '${a.key}')"
                class="px-2.5 py-1.5 rounded-xl bg-[#F5B942] hover:bg-[#E5A932] text-[#121413] text-[11px] font-bold shadow transition">
                Sejajarkan
              </button>
              <label class="px-2.5 py-1.5 rounded-xl bg-[#1C1E1D]/90 hover:bg-[#3B5945] text-white text-[11px] font-bold cursor-pointer backdrop-blur-md transition">
                Ganti
                <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', '${a.key}')" class="hidden" />
              </label>
              <button type="button" onclick="deletePosturePhoto('${folder.id}', '${a.key}')"
                class="p-1.5 rounded-xl bg-[#1C1E1D]/90 hover:bg-[#DF6D53] text-white backdrop-blur-md transition" title="Hapus Foto">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
      }
      return `
        <div class="rounded-2xl border-2 border-dashed border-[#D5C9BA] dark:border-[#2D3330] bg-[#F6F2EC]/70 dark:bg-[#151716]/80 aspect-[3/4] p-4 flex flex-col items-center justify-center text-center transition">
          <span class="px-3 py-1 rounded-full text-[11px] font-bold border mb-5 ${a.badge}">
            ${a.label}
          </span>
          ${getSilhouetteSVG(a.key)}
          <p class="text-xs text-slate-400 mt-4 mb-3">Belum ada foto</p>
          <label class="px-4 py-2 rounded-xl bg-white dark:bg-[#1C1E1D] hover:bg-[#3B5945] hover:text-white border border-[#D5C9BA] dark:border-[#2D3330] text-xs font-bold cursor-pointer shadow-sm transition">
            ${a.btn}
            <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', '${a.key}')" class="hidden" />
          </label>
        </div>
      `;
    }).join('');

    const folderBox = document.createElement('div');
    folderBox.className = 'rounded-2xl bg-[#F6F2EC]/60 dark:bg-[#151716]/70 border border-[#D5C9BA] dark:border-[#2D3330] p-4 sm:p-5 space-y-4';
    folderBox.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="px-3 py-1 rounded-full bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] text-xs font-extrabold">Sesi #${idx + 1}</span>
          <span class="text-sm sm:text-base font-bold">${folder.title}</span>
          <span class="text-xs text-slate-400">• ${parseFloat(folder.weight || 0).toFixed(1)} kg</span>
        </div>
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3B5945]/15 hover:bg-[#3B5945]/25 border border-[#3B5945]/30 text-[#3B5945] dark:text-[#7AA387] text-xs font-semibold cursor-pointer transition">
            <i data-lucide="camera" class="w-3.5 h-3.5"></i> Unggah Foto Sesi #${idx + 1}
            <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', 'front')" class="hidden" />
          </label>
          ${idx > 0 ? `
            <button type="button" onclick="deletePhotoFolder('${folder.id}')" class="p-1.5 rounded-xl text-slate-400 hover:text-[#DF6D53] transition" title="Hapus Folder">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          ` : ''}
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">${slotsHTML}</div>
    `;
    container.appendChild(folderBox);
  });

  if (window.lucide) lucide.createIcons();
}

function setCompareAngle(angle) {
  compareAngle = angle;
  ['front', 'side', 'back'].forEach(a => {
    const btn = document.getElementById(`cmp-angle-${a}`);
    if (!btn) return;
    btn.className = a === angle
      ? 'px-3 py-1.5 rounded-lg bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] shadow-sm font-bold transition'
      : 'px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 transition';
  });
  renderBeforeAfterView();
}

function renderBeforeAfterView() {
  const grid = document.getElementById('compare-cards-grid');
  if (!grid) return;
  const entity = getActiveEntity();
  if (!entity) return;

  const sessions = entity.sessions || [];
  const totalQuota = appState.appMode === 'pt' ? (parseInt(entity.totalQuota, 10) || 10) : Math.max(1, sessions.length);

  setTextById('compare-heading', appState.appMode === 'pt'
    ? `Evaluasi Transformasi: Before vs After (${totalQuota} Sesi)`
    : 'Evaluasi Transformasi Pribadi: Before vs After');

  const startW = parseFloat(entity.startWeight) || 48.0;
  const curW = parseFloat(entity.currentWeight) || startW;
  const diffW = curW - startW;
  const signW = diffW > 0 ? '+' : '';
  const startBmi = calculateBMI(startW, entity.height).score;
  const curBmi = calculateBMI(curW, entity.height).score;

  setTextById('cmp-start-weight', `${startW.toFixed(1)} kg`);
  setTextById('cmp-current-weight', `${curW.toFixed(1)} kg`);
  setTextById('cmp-current-sub', sessions.length > 0 ? sessions[0].date : 'Belum ada sesi');
  setTextById('cmp-weight-diff', `${signW}${diffW.toFixed(1)} kg`);
  setTextById('cmp-bmi-progress', `${startBmi} → ${curBmi}`);
  setTextById('cmp-session-progress', appState.appMode === 'pt'
    ? `${sessions.length} / ${totalQuota} Sesi Selesai`
    : `${sessions.length} Sesi Selesai`);

  const leftSel = document.getElementById('compare-left-select');
  const rightSel = document.getElementById('compare-right-select');
  const folders = entity.photoFolders || [];

  if (leftSel && rightSel) {
    const prevLeft = leftSel.value;
    const prevRight = rightSel.value;
    const optionsHTML = folders.map((f, idx) => `<option value="${f.id}">Sesi #${idx + 1} (${f.title})</option>`).join('');
    leftSel.innerHTML = optionsHTML;
    rightSel.innerHTML = optionsHTML;

    if (folders.some(f => f.id === prevLeft)) leftSel.value = prevLeft; else if (folders[0]) leftSel.value = folders[0].id;
    if (folders.some(f => f.id === prevRight)) rightSel.value = prevRight; else if (folders[folders.length - 1]) rightSel.value = folders[folders.length - 1].id;
  }

  const leftIdx = leftSel ? folders.findIndex(f => f.id === leftSel.value) : 0;
  const rightIdx = rightSel ? folders.findIndex(f => f.id === rightSel.value) : Math.max(0, folders.length - 1);
  setTextById('compare-badge-label', `Baseline Awal vs Sesi #${rightIdx >= 0 ? rightIdx + 1 : 1}`);

  const leftF = folders[leftIdx] || folders[0];
  const rightF = folders[rightIdx] || folders[folders.length - 1];
  const angleTitle = compareAngle === 'front' ? 'Front' : compareAngle === 'side' ? 'Side' : 'Back';

  const buildPortraitCard = (folder, isBefore) => {
    const photo = folder ? folder[compareAngle] : null;
    const photoTransformCSS = folder ? getTransformCSS(getPhotoTransform(folder, compareAngle)) : 'translate(0px, 0px) scale(1)';
    const badgeClass = isBefore
      ? 'bg-[#DF6D53]/20 text-[#C85339] dark:text-[#F28B72] border-[#DF6D53]/40'
      : 'bg-[#3B5945]/20 text-[#3B5945] dark:text-[#7AA387] border-[#3B5945]/40';
    const badgeText = isBefore ? 'BEFORE (Baseline)' : 'AFTER (Terkini)';
    const helperSub = isBefore ? 'Unggah foto Sesi #1 di tab Folder Gallery' : 'Unggah foto sesi lanjutan di tab Folder Gallery';

    return `
      <div class="rounded-2xl border-2 border-dashed border-[#D5C9BA] dark:border-[#2D3330] bg-[#F6F2EC]/70 dark:bg-[#151716]/80 aspect-[3/4] p-5 flex flex-col items-center justify-center text-center overflow-hidden relative">
        ${photo
          ? `<span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${badgeClass}">${badgeText}</span>
             <button type="button" onclick="openPhotoAlignModal('${folder.id}', '${compareAngle}')"
               class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-[#F5B942] hover:bg-[#E5A932] text-[#121413] text-[10px] font-bold shadow transition">
               Sejajarkan
             </button>
             <img src="${photo}" style="transform: ${photoTransformCSS}; transform-origin: center center;"
               class="w-full h-full object-contain rounded-xl transition-transform duration-200" />`
          : `<span class="px-3.5 py-1 rounded-full text-[11px] font-bold border mb-5 ${badgeClass}">${badgeText}</span>
             ${getSilhouetteSVG(compareAngle)}
             <div class="text-xs font-bold text-slate-400 mt-4">Foto ${angleTitle} belum tersedia</div>
             <p class="text-[11px] text-slate-400 mt-1 max-w-[220px]">${helperSub}</p>`
        }
      </div>
    `;
  };

  grid.innerHTML = buildPortraitCard(leftF, true) + buildPortraitCard(rightF, false);
}

// =========================================================================
// 9. TAB 5: FOLDER RIWAYAT SESI
// =========================================================================
function openSpecificHistorySession(sessionId) {
  expandedHistoryIds.add(sessionId);
  switchTab('history');
}

function toggleAllHistoryFolders(openAll) {
  const sessions = getActiveEntity()?.sessions || [];
  if (openAll) sessions.forEach(s => expandedHistoryIds.add(s.id));
  else expandedHistoryIds.clear();
  renderHistoryFolders();
}

function toggleHistoryCard(sessionId) {
  if (expandedHistoryIds.has(sessionId)) expandedHistoryIds.delete(sessionId);
  else expandedHistoryIds.add(sessionId);
  renderHistoryFolders();
}

function repeatSessionIntoForm(id) {
  const entity = getActiveEntity();
  const ses = (entity?.sessions || []).find(s => s.id === id);
  if (!ses) return;
  ensureDraftStructure(entity);
  entity.draft.focus = ses.focus || 'PUSH';
  entity.draft.level = ses.level || 'Pemula';
  entity.draft.exercises = JSON.parse(JSON.stringify(ses.exercises || []));
  if (typeof saveAppState === 'function') saveAppState();
  switchTab('log');
  showToast(`Program Sesi #${ses.sessionNumber} disalin ke form!`, 'success');
}

function deleteSessionRecord(id) {
  const entity = getActiveEntity();
  if (!entity) return;
  entity.sessions = (entity.sessions || []).filter(s => s.id !== id);
  const asc = [...entity.sessions].reverse();
  asc.forEach((s, i) => { s.sessionNumber = i + 1; });
  entity.sessions = asc.reverse();
  expandedHistoryIds.delete(id);
  if (typeof saveAppState === 'function') saveAppState();
  refreshActiveContextUI();
  showToast('Sesi dihapus dan nomor urut disesuaikan.', 'info');
}

function renderHistoryFolders() {
  const container = document.getElementById('history-folders-container');
  const countBadge = document.getElementById('history-folder-count');
  if (!container || !countBadge) return;

  const sessions = getActiveEntity()?.sessions || [];
  countBadge.textContent = `${sessions.length} Folder`;

  if (sessions.length === 0) {
    container.innerHTML = `<div class="rounded-2xl border border-dashed border-[#D5C9BA] dark:border-[#2D3330] p-8 text-center text-xs text-slate-400">Belum ada sesi tersimpan.</div>`;
    return;
  }

  container.innerHTML = sessions.map(s => {
    const isOpen = expandedHistoryIds.has(s.id);
    const exListHTML = (s.exercises || []).map(ex => {
      const setsStr = (ex.sets || []).map((st, idx) => `S${idx + 1}: ${st.weight || 0}kg×${st.reps || 0}`).join(' • ');
      return `<div class="text-xs"><strong class="font-bold">${ex.name}</strong> <span class="text-slate-400">(${setsStr || '-'})</span></div>`;
    }).join('');

    return `
      <div class="rounded-2xl bg-[#F6F2EC] dark:bg-[#161817] border border-[#D5C9BA] dark:border-[#2D3330] p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="toggleHistoryCard('${s.id}')" class="flex items-center gap-2.5 text-left">
            <span class="px-2.5 py-1 rounded-full bg-[#3B5945] dark:bg-[#7AA387] text-white dark:text-[#121413] text-xs font-extrabold">#${s.sessionNumber}</span>
            <div>
              <div class="text-xs sm:text-sm font-extrabold">${s.focus || 'LATIHAN'} <span class="text-slate-400 font-semibold">• ${s.date || '-'}</span></div>
              <div class="text-[11px] text-slate-400">BB: ${parseFloat(s.weight || 0).toFixed(1)} kg • ${s.totalSets || 0} set • Vol: ${Number(s.totalVolume || 0).toLocaleString('id-ID')} kg</div>
            </div>
          </button>
          <div class="flex items-center gap-1.5 text-xs">
            <button type="button" onclick="repeatSessionIntoForm('${s.id}')" class="px-3 py-1.5 rounded-xl bg-white dark:bg-[#151716] border border-[#D5C9BA] dark:border-[#2D3330] font-bold">Ulangi</button>
            <button type="button" onclick="deleteSessionRecord('${s.id}')" class="px-3 py-1.5 rounded-xl bg-[#DF6D53]/15 text-[#C85339] dark:text-[#F28B72] font-bold">Hapus</button>
          </div>
        </div>
        ${isOpen ? `
          <div class="pt-3 border-t border-[#D5C9BA]/70 dark:border-[#2D3330] space-y-2 text-xs">
            ${exListHTML || '<div class="text-slate-400">Tidak ada rincian gerakan.</div>'}
            <div class="rounded-xl bg-white dark:bg-[#151716] p-2.5 text-slate-500 dark:text-slate-300">
              <strong>Catatan:</strong> ${s.notes || '-'}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

// =========================================================================
// 10. CSV EXPORT, PRINT REPORT & BACKUP JSON
// =========================================================================
function exportActiveSessionsCSV() {
  const entity = getActiveEntity();
  const sessions = entity?.sessions || [];
  if (sessions.length === 0) {
    showToast('Belum ada data sesi untuk diekspor.', 'info');
    return;
  }
  const rows = [
    ['Sesi', 'Tanggal', 'Fokus', 'Berat_Kg', 'Total_Set', 'Total_Volume_Kg', 'Catatan'],
    ...sessions.map(s => [
      s.sessionNumber,
      s.date,
      `"${String(s.focus || '').replace(/"/g, '""')}"`,
      s.weight,
      s.totalSets || 0,
      s.totalVolume || 0,
      `"${String(s.notes || '').replace(/"/g, '""')}"`
    ])
  ];
  const csvStr = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tjen-sessions-${entity.name || 'journal'}-${APP_TODAY_ISO}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File CSV berhasil diunduh!', 'success');
}

function printClientReport() {
  const root = document.getElementById('print-report-root');
  if (!root) {
    showToast('Wadah cetak (#print-report-root) belum ditemukan.', 'error');
    return;
  }
  const entity = getActiveEntity();
  if (!entity) return;

  const isPT = appState.appMode === 'pt';
  const sessions = entity.sessions || [];
  const totalQuota = isPT ? (parseInt(entity.totalQuota, 10) || 10) : Math.max(1, sessions.length);
  const startW = parseFloat(entity.startWeight) || 0;
  const curW = parseFloat(entity.currentWeight) || startW;
  const diffW = curW - startW;
  const signW = diffW > 0 ? '+' : '';
  const startBmi = calculateBMI(startW, entity.height).score;
  const curBmi = calculateBMI(curW, entity.height).score;

  const ordered = [...sessions].sort((a, b) => a.sessionNumber - b.sessionNumber);
  const dateRange = ordered.length > 0 ? `${ordered[0].date} s.d. ${ordered[ordered.length - 1].date}` : APP_TODAY_ISO;

  const folders = entity.photoFolders || [];
  const beforeFolder = folders[0] || null;
  const afterFolder = folders.length > 1 ? folders[folders.length - 1] : beforeFolder;

  const renderPhotoSlot = (folder, angleKey, label) => {
    const src = folder ? folder[angleKey] : null;
    if (src) return `<div class="pr-slot"><img src="${src}" alt="${label}" /></div>`;
    return `<div class="pr-slot"><strong>${label}</strong><br/>Belum ada foto</div>`;
  };

  const rowsHTML = ordered.length > 0
    ? ordered.map(s => `
        <tr>
          <td><strong>#${s.sessionNumber}</strong></td>
          <td>${s.date || '-'}</td>
          <td>${s.focus || '-'}</td>
          <td>${parseFloat(s.weight || 0).toFixed(1)} kg</td>
          <td>${s.totalSets || 0} set / ${Number(s.totalVolume || 0).toLocaleString('id-ID')} kg</td>
          <td>${s.notes ? s.notes : '-'}</td>
        </tr>
      `).join('')
    : `<tr><td colspan="6" style="text-align:center;color:#6b7280;">Belum ada sesi yang tercatat.</td></tr>`;

  root.innerHTML = `
    <div class="pr-header">
      <div>
        <div class="pr-brand">TJEN</div>
        <div class="pr-brand-sub">Coaching &amp; Gym Journal</div>
      </div>
      <div class="pr-title">
        <h1>Laporan Progress ${isPT ? 'Klien PT' : 'Pribadi'}</h1>
        <p>${entity.name || '-'} • Periode: ${dateRange}</p>
      </div>
    </div>

    <div class="pr-kpi-row">
      <div class="pr-box"><div class="pr-box-label">Berat Awal</div><div class="pr-kpi-num">${startW.toFixed(1)} kg</div></div>
      <div class="pr-box"><div class="pr-box-label">Berat Terkini</div><div class="pr-kpi-num">${curW.toFixed(1)} kg</div></div>
      <div class="pr-box"><div class="pr-box-label">Perubahan BB</div><div class="pr-kpi-num">${signW}${diffW.toFixed(1)} kg</div></div>
      <div class="pr-box"><div class="pr-box-label">Sesi &amp; BMI</div><div class="pr-kpi-num">${sessions.length}/${totalQuota} • ${startBmi}→${curBmi}</div></div>
    </div>

    <div class="pr-sec-title">Perbandingan Foto Postur (Before vs After)</div>
    <div class="pr-photo-grid">
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Depan (Front)</div>
        <div class="pr-slots-2">${renderPhotoSlot(beforeFolder, 'front', 'Before')}${renderPhotoSlot(afterFolder, 'front', 'After')}</div>
      </div>
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Samping (Side)</div>
        <div class="pr-slots-2">${renderPhotoSlot(beforeFolder, 'side', 'Before')}${renderPhotoSlot(afterFolder, 'side', 'After')}</div>
      </div>
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Belakang (Back)</div>
        <div class="pr-slots-2">${renderPhotoSlot(beforeFolder, 'back', 'Before')}${renderPhotoSlot(afterFolder, 'back', 'After')}</div>
      </div>
    </div>

    <div class="pr-sec-title">Ringkasan Riwayat Sesi</div>
    <table class="pr-table">
      <thead>
        <tr>
          <th>Sesi</th>
          <th>Tanggal</th>
          <th>Fokus</th>
          <th>BB</th>
          <th>Set / Volume</th>
          <th>Catatan</th>
        </tr>
      </thead>
      <tbody>${rowsHTML}</tbody>
    </table>
  `;

  window.print();
}

function exportFullBackupJSON() {
  const dataStr = JSON.stringify(appState, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tjen-full-backup-${APP_TODAY_ISO}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup JSON berhasil diunduh!', 'success');
}

function importFullBackupJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || typeof parsed !== 'object') throw new Error('Format tidak valid');
      Object.assign(appState, parsed);
      if (typeof saveAppState === 'function') saveAppState();
      setTheme(appState.theme || 'dark');
      switchAppMode(appState.appMode || 'pt');
      switchTab(appState.activeTab || 'log');
      showToast('Data berhasil dipulihkan dari backup JSON!', 'success');
    } catch (err) {
      showToast('Gagal memulihkan file backup JSON.', 'error');
    }
  };
  reader.readAsText(file);
}

// =========================================================================
// 11. LOCK SCREEN, RECOVERY & COACH SETTINGS MODAL
// =========================================================================
function toggleInputVisibility(inputId) {
  const el = document.getElementById(inputId);
  if (el) el.type = el.type === 'password' ? 'text' : 'password';
}

function lockApplication() {
  appState.isLocked = true;
  if (typeof saveAppState === 'function') saveAppState();
  const c = appState.coach || {};
  setTextById('lock-coach-greeting', `Halo, ${c.name || 'TJEN'}`);
  setTextById('lock-security-question-label', `Pertanyaan: ${c.securityQuestion || '-'}`);
  const cred = document.getElementById('unlock-credential-input');
  if (cred) cred.value = '';
  toggleLockRecoveryMode(false);
  const ls = document.getElementById('lock-screen');
  if (ls) ls.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function handleUnlockSubmit(evt) {
  evt.preventDefault();
  const val = (document.getElementById('unlock-credential-input')?.value || '').trim();
  const c = appState.coach || {};
  if (val === c.password || val === c.pin) {
    appState.isLocked = false;
    if (typeof saveAppState === 'function') saveAppState();
    const ls = document.getElementById('lock-screen');
    if (ls) ls.classList.add('hidden');
    showToast(`Selamat datang kembali, ${c.name || 'TJEN'}!`, 'success');
  } else {
    showToast('Password atau PIN salah.', 'error');
  }
}

function toggleLockRecoveryMode(showRecovery) {
  const uf = document.getElementById('unlock-form');
  const rf = document.getElementById('lock-recovery-form');
  if (uf) uf.classList.toggle('hidden', Boolean(showRecovery));
  if (rf) rf.classList.toggle('hidden', !showRecovery);
}

function switchLockRecoveryMethod() {
  const method = document.getElementById('recovery-method-select')?.value;
  const qb = document.getElementById('recovery-question-box');
  const eb = document.getElementById('recovery-email-box');
  if (qb) qb.classList.toggle('hidden', method !== 'question');
  if (eb) eb.classList.toggle('hidden', method !== 'email');
}

function handleLockRecoverySubmit(evt) {
  evt.preventDefault();
  const method = document.getElementById('recovery-method-select')?.value;
  const newPass = (document.getElementById('lock-new-pass-input')?.value || '').trim();
  const newPin = (document.getElementById('lock-new-pin-input')?.value || '').trim();
  const c = appState.coach || {};

  if (method === 'question') {
    const ans = (document.getElementById('lock-security-answer-input')?.value || '').trim().toLowerCase();
    if (!ans || ans !== String(c.securityAnswer || '').toLowerCase()) {
      showToast('Jawaban pertanyaan keamanan tidak cocok!', 'error');
      return;
    }
  } else {
    const em = (document.getElementById('lock-recovery-email-input')?.value || '').trim().toLowerCase();
    const cd = (document.getElementById('lock-recovery-code-input')?.value || '').trim().toUpperCase();
    if (em !== String(c.recoveryEmail || '').toLowerCase() || cd !== String(c.recoveryCode || '').toUpperCase()) {
      showToast('Email pemulihan atau Kode Darurat tidak cocok!', 'error');
      return;
    }
  }

  c.password = newPass;
  c.pin = newPin;
  appState.isLocked = false;
  if (typeof saveAppState === 'function') saveAppState();
  const ls = document.getElementById('lock-screen');
  if (ls) ls.classList.add('hidden');
  setTextById('header-coach-name', c.name || 'TJEN');
  showToast('Password & PIN berhasil direset!', 'success');
}

function openCoachSettingsModal(tab = 'account') {
  const c = appState.coach || {};
  const p = appState.personal || {};
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };

  const ls = document.getElementById('cs-lock-startup');
  if (ls) ls.checked = Boolean(c.lockOnStartup);
  setVal('cs-coach-name', c.name || 'TJEN');
  setVal('cs-recovery-email', c.recoveryEmail || '');
  setVal('cs-new-password', '');
  setVal('cs-new-pin', c.pin || '');
  setVal('cs-sec-question', c.securityQuestion || '');
  setVal('cs-sec-answer', c.securityAnswer || '');
  setTextById('cs-recovery-code', c.recoveryCode || '-');

  const goalSelect = document.getElementById('ps-goal');
  if (goalSelect) {
    const goals = getPersonalGoalsMap();
    goalSelect.innerHTML = Object.entries(goals)
      .map(([k, v]) => `<option value="${k}" ${p.goalKey === k ? 'selected' : ''}>${v.label}</option>`)
      .join('');
  }
  setVal('ps-gender', p.gender || 'female');
  setVal('ps-age', p.age || 30);
  setVal('ps-height', p.height || 162);
  setVal('ps-start-weight', p.startWeight || 59.3);
  setVal('ps-current-weight', p.currentWeight || 59.3);
  setVal('ps-target-weight', p.targetWeight || 54.0);

  switchCoachSettingsTab(tab);
  const modal = document.getElementById('coach-settings-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeCoachSettingsModal() {
  const modal = document.getElementById('coach-settings-modal');
  if (modal) modal.classList.add('hidden');
}

function switchCoachSettingsTab(tab) {
  ['account', 'personal', 'backup'].forEach(t => {
    const btn = document.getElementById(`cs-tab-${t}`);
    const sec = document.getElementById(`cs-sec-${t}`);
    if (!btn || !sec) return;
    if (t === tab) {
      btn.className = 'py-3 text-[#3B5945] dark:text-[#7AA387] border-b-2 border-[#3B5945] dark:border-[#7AA387] bg-[#3B5945]/5';
      sec.classList.remove('hidden');
    } else {
      btn.className = 'py-3 text-slate-500 dark:text-slate-400';
      sec.classList.add('hidden');
    }
  });
}

function saveCoachAccountSettings(evt) {
  evt.preventDefault();
  const c = appState.coach || (appState.coach = {});
  const ls = document.getElementById('cs-lock-startup');
  c.lockOnStartup = ls ? ls.checked : false;
  c.name = (document.getElementById('cs-coach-name')?.value || '').trim() || 'TJEN';
  c.recoveryEmail = (document.getElementById('cs-recovery-email')?.value || '').trim();

  const newPass = (document.getElementById('cs-new-password')?.value || '').trim();
  const newPin = (document.getElementById('cs-new-pin')?.value || '').trim();
  if (newPass) c.password = newPass;
  if (newPin) c.pin = newPin;

  c.securityQuestion = (document.getElementById('cs-sec-question')?.value || '').trim();
  c.securityAnswer = (document.getElementById('cs-sec-answer')?.value || '').trim();

  setTextById('header-coach-name', c.name);
  if (typeof saveAppState === 'function') saveAppState();
  closeCoachSettingsModal();
  showToast('Pengaturan Akun Coach & Keamanan disimpan!', 'success');
}

function savePersonalProfileSettings(evt) {
  evt.preventDefault();
  const p = appState.personal || (appState.personal = {});
  p.gender = document.getElementById('ps-gender')?.value || 'female';
  p.age = parseInt(document.getElementById('ps-age')?.value, 10) || 30;
  p.height = parseInt(document.getElementById('ps-height')?.value, 10) || 162;
  p.startWeight = parseFloat(document.getElementById('ps-start-weight')?.value) || 59.3;
  p.currentWeight = parseFloat(document.getElementById('ps-current-weight')?.value) || p.startWeight;
  p.targetWeight = parseFloat(document.getElementById('ps-target-weight')?.value) || p.currentWeight;
  p.goalKey = document.getElementById('ps-goal')?.value || 'recomp';

  if (typeof saveAppState === 'function') saveAppState();
  closeCoachSettingsModal();
  refreshActiveContextUI();
  showToast('Profil & target pribadi disimpan!', 'success');
}

// =========================================================================
// 12. BOOTSTRAP ON LOAD
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (typeof appState === 'undefined') return;
  populateExerciseDatalist();
  setTheme(appState.theme || 'dark');
  switchAppMode(appState.appMode || 'pt');
  switchTab(appState.activeTab || 'log');

  if (appState.coach && appState.coach.lockOnStartup && appState.isLocked) {
    lockApplication();
  } else {
    const ls = document.getElementById('lock-screen');
    if (ls) ls.classList.add('hidden');
  }

  if (window.lucide) lucide.createIcons();
});
