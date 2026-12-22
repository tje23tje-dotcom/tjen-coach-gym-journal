// =========================================================================
// 1. TJEN SINGLE-LINE EMBLEM & DYNAMIC HOME SCREEN ICON
// =========================================================================
function getTjenEmblemSVG(theme = 'dark', size = 'header') {
  const stroke = theme === 'dark' ? '#FFFFFF' : '#18181B';
  const sizeClass = size === 'lock' ? 'h-20 w-auto' : 'h-10 sm:h-11 w-auto';
  return `
    <svg viewBox="0 0 240 190" class="${sizeClass} select-none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="TJEN Emblem">
      <g stroke="${stroke}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M28 46 H22 C18 46 15 49 15 53 V145 C15 151 20 156 26 156 H98 C104 164 136 164 142 156 H214 C220 156 225 151 225 145 V53 C225 49 222 46 218 46 H212" />
        <path d="M110 150 C78 136 48 142 35 142 C30 142 28 139 28 134 V40 C28 34 32 31 38 31 C68 31 122 36 122 68 C122 86 105 94 90 94 V76 C90 67 74 67 74 76 V116 C74 125 90 125 90 116 V106 C112 106 128 94 148 94 V76 C148 67 164 67 164 76 V116 C164 125 148 125 148 116 V106 C128 106 114 118 114 134 C114 150 124 156 136 150 C162 138 188 142 205 142 C210 142 212 139 212 134 V40 C212 34 208 31 202 31 C174 31 144 36 128 46" />
        <path d="M74 75 C64 72 58 80 58 96 C58 112 64 120 74 117" />
        <path d="M62 79 C55 81 52 87 52 96 C52 105 55 111 62 113" />
        <rect x="42" y="90" width="7" height="12" rx="3.5" />
        <path d="M164 75 C174 72 180 80 180 96 C180 112 174 120 164 117" />
        <path d="M176 79 C183 81 186 87 186 96 C186 105 183 111 176 113" />
        <rect x="191" y="90" width="7" height="12" rx="3.5" />
      </g>
    </svg>
  `;
}

function generateDynamicAppIcons() {
  try {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0c0f16';
    ctx.fillRect(0, 0, size, size);

    const svgMarkup = `
      <svg viewBox="0 0 240 190" width="380" height="300" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M28 46 H22 C18 46 15 49 15 53 V145 C15 151 20 156 26 156 H98 C104 164 136 164 142 156 H214 C220 156 225 151 225 145 V53 C225 49 222 46 218 46 H212" />
          <path d="M110 150 C78 136 48 142 35 142 C30 142 28 139 28 134 V40 C28 34 32 31 38 31 C68 31 122 36 122 68 C122 86 105 94 90 94 V76 C90 67 74 67 74 76 V116 C74 125 90 125 90 116 V106 C112 106 128 94 148 94 V76 C148 67 164 67 164 76 V116 C164 125 148 125 148 116 V106 C128 106 114 118 114 134 C114 150 124 156 136 150 C162 138 188 142 205 142 C210 142 212 139 212 134 V40 C212 34 208 31 202 31 C174 31 144 36 128 46" />
          <path d="M74 75 C64 72 58 80 58 96 C58 112 64 120 74 117" />
          <path d="M62 79 C55 81 52 87 52 96 C52 105 55 111 62 113" />
          <rect x="42" y="90" width="7" height="12" rx="3.5" />
          <path d="M164 75 C174 72 180 80 180 96 C180 112 174 120 164 117" />
          <path d="M176 79 C183 81 186 87 186 96 C186 105 183 111 176 113" />
          <rect x="191" y="90" width="7" height="12" rx="3.5" />
        </g>
      </svg>
    `;

    const img = new Image();
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = function () {
      ctx.drawImage(img, (size - 380) / 2, (size - 300) / 2, 380, 300);
      URL.revokeObjectURL(url);
      const pngDataUrl = canvas.toDataURL('image/png');
      const fav = document.getElementById('app-favicon');
      const apple = document.getElementById('app-apple-icon');
      if (fav) fav.href = pngDataUrl;
      if (apple) apple.href = pngDataUrl;
    };
    img.src = url;
  } catch (err) {
    console.warn('Gagal membuat ikon dinamis:', err);
  }
}

// =========================================================================
// 2. THEME & MODE SWITCHER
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
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg bg-obsidian-800 text-white shadow-sm transition';
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-200 transition';
  } else {
    htmlEl.classList.remove('dark');
    bodyEl.classList.remove('bg-arch-dark', 'text-slate-100');
    bodyEl.classList.add('bg-arch-light', 'text-slate-900');
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-900 shadow-sm transition';
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-900 transition';
  }

  const headerLogo = document.getElementById('header-logo-container');
  const lockLogo = document.getElementById('lock-logo-container');
  if (headerLogo) headerLogo.innerHTML = getTjenEmblemSVG(mode, 'header');
  if (lockLogo) lockLogo.innerHTML = getTjenEmblemSVG('dark', 'lock');

  saveAppState();
  if (appState.appMode === 'personal') renderPersonalWeightChart();
}

function switchAppMode(mode) {
  editingSessionId = null;
  appState.appMode = mode;
  const btnPers = document.getElementById('mode-btn-personal');
  const btnPt = document.getElementById('mode-btn-pt');
  const ptCard = document.getElementById('pt-client-header-card');
  const persCards = document.getElementById('personal-summary-cards');
  const persPrintBar = document.getElementById('personal-print-bar');
  const ptBlueprint = document.getElementById('pt-blueprint-section');
  const persChart = document.getElementById('personal-chart-section');

  const activeModeClass = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 shadow-sm transition';
  const inactiveModeClass = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';

  if (mode === 'pt') {
    if (btnPt) btnPt.className = activeModeClass;
    if (btnPers) btnPers.className = inactiveModeClass;
    if (ptCard) ptCard.classList.remove('hidden');
    if (persCards) persCards.classList.add('hidden');
    if (persPrintBar) {
      persPrintBar.classList.add('hidden');
      persPrintBar.classList.remove('flex');
    }
    if (ptBlueprint) ptBlueprint.classList.remove('hidden');
    if (persChart) persChart.classList.add('hidden');

    document.getElementById('tab-log-label').textContent = 'Log Sesi Latihan';
    document.getElementById('log-form-heading').textContent = 'Input Sesi Pertemuan PT';
    document.getElementById('log-form-subheading').textContent = 'Catat evaluasi pertemuan, beban (kg) & reps per gerakan.';
    document.getElementById('log-notes-label').textContent = 'Evaluasi Postur & Catatan Coach';
    document.getElementById('log-save-btn-text').textContent = 'Simpan Sesi Pertemuan PT';
    document.getElementById('gallery-heading').textContent = 'Folder Gallery Progress Klien (3 Sisi Potret)';
    document.getElementById('history-heading').textContent = 'Folder Riwayat Sesi Pertemuan PT';
  } else {
    if (btnPers) btnPers.className = activeModeClass;
    if (btnPt) btnPt.className = inactiveModeClass;
    if (ptCard) ptCard.classList.add('hidden');
    if (persCards) persCards.classList.remove('hidden');
    if (persPrintBar) {
      persPrintBar.classList.remove('hidden');
      persPrintBar.classList.add('flex');
    }
    if (ptBlueprint) ptBlueprint.classList.add('hidden');
    if (persChart) persChart.classList.remove('hidden');

    document.getElementById('tab-log-label').textContent = 'Log Latihan & Berat';
    document.getElementById('log-form-heading').textContent = 'Catat Sesi Latihan Pribadi';
    document.getElementById('log-form-subheading').textContent = 'Isi berat badan & detail set/beban/reps latihan hari ini.';
    document.getElementById('log-notes-label').textContent = 'Catatan Latihan Pribadi';
    document.getElementById('log-save-btn-text').textContent = 'Simpan Sesi Latihan';
    document.getElementById('gallery-heading').textContent = 'Folder Gallery Pribadi (3 Sisi Postur)';
    document.getElementById('history-heading').textContent = 'Folder Riwayat Sesi Latihan Pribadi';
  }

  refreshActiveContextUI();
  saveAppState();
  if (window.lucide) lucide.createIcons();
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  const tabs = ['log', 'guides', 'gallery', 'compare', 'history'];
  tabs.forEach(t => {
    const viewEl = document.getElementById(`view-${t}`);
    const btnEl = document.getElementById(`tab-btn-${t}`);
    if (!viewEl || !btnEl) return;
    if (t === tabName) {
      viewEl.classList.remove('hidden');
      btnEl.className = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 shadow-sm transition';
    } else {
      viewEl.classList.add('hidden');
      btnEl.className = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition';
    }
  });

  if (tabName === 'log') {
    if (appState.appMode === 'pt') renderPTBlueprintGrid();
    else renderPersonalWeightChart();
    renderGymPlanPlannerPanel();
    updateUlfPresetButtons();
  }
  if (tabName === 'guides') renderExerciseGuides();
  if (tabName === 'gallery') renderGalleryFolders();
  if (tabName === 'compare') renderBeforeAfterView();
  if (tabName === 'history') renderHistoryFolders();

  saveAppState();
  if (window.lucide) lucide.createIcons();
}

// =========================================================================
// 3. PT CLIENT MANAGEMENT, QUOTA & BLUEPRINT GRID
// =========================================================================
let clientModalMode = 'create';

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

function updatePTClientHeaderUI() {
  const client = getActiveClient();
  if (!client) return;

  const selectEl = document.getElementById('pt-client-select');
  if (selectEl) {
    selectEl.innerHTML = appState.clients.map(c =>
      `<option value="${c.id}" ${c.id === client.id ? 'selected' : ''}>${c.name}</option>`
    ).join('');
  }

  const used = client.sessions.length;
  const total = Math.max(1, parseInt(client.totalQuota, 10) || 10);
  const remaining = Math.max(0, total - used);
  const pct = Math.min(100, Math.round((used / total) * 100));

  document.getElementById('mode-pt-btn-label').textContent = `Mode Klien PT (${total} Sesi)`;
  document.getElementById('pt-quota-title').textContent = `Kuota Paket PT (${total}x Pertemuan)`;
  document.getElementById('pt-quota-fraction').textContent = `${used} / ${total} Sesi`;
  document.getElementById('pt-quota-progress-bar').style.width = `${pct}%`;
  document.getElementById('pt-quota-initial-label').textContent = `Paket awal: ${client.initialQuota || total}x pertemuan`;
  document.getElementById('pt-quota-remaining-label').textContent = `Sisa ${remaining}x`;

  document.getElementById('pt-stat-age-height').textContent = `${client.age} thn • ${client.height} cm`;
  document.getElementById('pt-stat-start-weight').textContent = `${parseFloat(client.startWeight).toFixed(1)} kg`;
  const goalEl = document.getElementById('pt-stat-goal');
  goalEl.textContent = client.goalText;
  goalEl.title = client.goalText;
  document.getElementById('pt-stat-email').textContent = client.email;

  document.getElementById('tab-gallery-label').textContent =
    appState.appMode === 'pt' ? `Folder Gallery (Sesi 1–${total})` : 'Folder Gallery (3 Sisi)';

  renderPTBlueprintGrid();
}

function renderPTBlueprintGrid() {
  const grid = document.getElementById('pt-blueprint-grid');
  if (!grid) return;
  const client = getActiveClient();
  const total = Math.max(1, parseInt(client.totalQuota, 10) || 10);

  document.getElementById('pt-blueprint-title').textContent = `Peta Pertemuan Paket PT (${total} Sesi)`;
  document.getElementById('pt-blueprint-subtitle').textContent = `Ringkasan kuota pertemuan paket ${total}x. Klik kartu sesi terisi untuk melihat rincian di folder Riwayat Sesi.`;
  document.getElementById('pt-blueprint-badge').textContent = `${total}-Session Blueprint`;

  const orderedSessions = [...client.sessions].sort((a, b) => a.sessionNumber - b.sessionNumber);
  let cardsHTML = '';

  for (let i = 1; i <= total; i++) {
    const ses = orderedSessions.find(s => s.sessionNumber === i);
    if (ses) {
      cardsHTML += `
        <button type="button" onclick="openSpecificHistorySession('${ses.id}')"
          class="rounded-xl bg-slate-200/80 dark:bg-obsidian-800 hover:bg-slate-300/80 dark:hover:bg-slate-700 border border-slate-400 dark:border-slate-600 p-2.5 text-center transition flex flex-col items-center justify-center min-h-[68px] group">
          <div class="text-xs font-extrabold text-slate-900 dark:text-white">#${i}</div>
          <div class="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate w-full mt-0.5">${ses.focus}</div>
          <div class="text-[9px] text-slate-500 dark:text-slate-400">${ses.date.slice(5)} • ${ses.weight}kg</div>
        </button>
      `;
    } else {
      cardsHTML += `
        <div class="rounded-xl border border-dashed border-slate-300 dark:border-slate-700/80 bg-slate-50/40 dark:bg-obsidian-900/50 p-2.5 text-center flex flex-col items-center justify-center min-h-[68px]">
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
  saveAppState();
  refreshActiveContextUI();
  const client = getActiveClient();
  showToast(`Beralih ke klien: ${client.name}`, 'info');
}

function openQuotaModal() {
  const client = getActiveClient();
  const used = client.sessions.length;
  const total = parseInt(client.totalQuota, 10) || 10;
  const rem = Math.max(0, total - used);

  document.getElementById('quota-modal-client-name').textContent = `Klien: ${client.name}`;
  document.getElementById('qm-total-quota').textContent = `${total} Sesi`;
  document.getElementById('qm-used-quota').textContent = `${used} Sesi`;
  document.getElementById('qm-remaining-quota').textContent = `${rem} Sesi`;
  document.getElementById('qm-add-input').value = 1;
  document.getElementById('qm-set-total-input').value = total;

  document.getElementById('quota-modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeQuotaModal() {
  document.getElementById('quota-modal').classList.add('hidden');
}

function addClientQuotaManual() {
  const addVal = parseInt(document.getElementById('qm-add-input').value, 10) || 0;
  if (addVal < 1) {
    showToast('Masukkan jumlah sesi minimal 1.', 'error');
    return;
  }
  quickAddClientQuota(addVal);
}

function quickAddClientQuota(amount) {
  const client = getActiveClient();
  client.totalQuota = (parseInt(client.totalQuota, 10) || 10) + amount;
  saveAppState();
  updatePTClientHeaderUI();
  openQuotaModal();
  showToast(`+${amount} sesi ditambahkan untuk ${client.name}!`, 'success');
}

function overrideClientTotalQuota() {
  const client = getActiveClient();
  const newTotal = parseInt(document.getElementById('qm-set-total-input').value, 10);
  if (!newTotal || newTotal < client.sessions.length) {
    showToast(`Total kuota tidak boleh lebih kecil dari sesi terpakai (${client.sessions.length} sesi).`, 'error');
    return;
  }
  client.totalQuota = newTotal;
  saveAppState();
  updatePTClientHeaderUI();
  openQuotaModal();
  showToast(`Total kuota ${client.name} diperbarui menjadi ${newTotal} Sesi.`, 'success');
}

function openClientFormModal(mode) {
  clientModalMode = mode;
  const deleteBtn = document.getElementById('cf-delete-btn');
  if (mode === 'create') {
    document.getElementById('client-modal-title').textContent = 'Tambah Klien PT Baru';
    document.getElementById('cf-name').value = '';
    document.getElementById('cf-gender').value = 'female';
    document.getElementById('cf-age').value = 25;
    document.getElementById('cf-height').value = 155;
    document.getElementById('cf-weight').value = 48.0;
    document.getElementById('cf-goal').value = 'Weight Loss & Penguatan Tubuh';
    document.getElementById('cf-email').value = '';
    document.getElementById('cf-quota').value = 10;
    deleteBtn.classList.add('hidden');
  } else {
    const c = getActiveClient();
    document.getElementById('client-modal-title').textContent = `Edit Profil Klien: ${c.name}`;
    document.getElementById('cf-name').value = c.name;
    document.getElementById('cf-gender').value = c.gender || 'female';
    document.getElementById('cf-age').value = c.age;
    document.getElementById('cf-height').value = c.height;
    document.getElementById('cf-weight').value = c.startWeight;
    document.getElementById('cf-goal').value = c.goalText;
    document.getElementById('cf-email').value = c.email;
    document.getElementById('cf-quota').value = c.totalQuota;
    if (appState.clients.length > 1) deleteBtn.classList.remove('hidden');
    else deleteBtn.classList.add('hidden');
  }
  document.getElementById('client-form-modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeClientFormModal() {
  document.getElementById('client-form-modal').classList.add('hidden');
}

function saveClientFormSubmit(evt) {
  evt.preventDefault();
  const name = document.getElementById('cf-name').value.trim();
  const gender = document.getElementById('cf-gender').value;
  const age = parseInt(document.getElementById('cf-age').value, 10) || 25;
  const height = parseInt(document.getElementById('cf-height').value, 10) || 155;
  const weight = parseFloat(document.getElementById('cf-weight').value) || 48.0;
  const goalText = document.getElementById('cf-goal').value.trim();
  const email = document.getElementById('cf-email').value.trim();
  const quota = parseInt(document.getElementById('cf-quota').value, 10) || 10;

  if (clientModalMode === 'create') {
    const newId = 'client-' + Date.now();
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const newClient = normalizeEntityData({
      id: newId,
      name,
      gender,
      age,
      height,
      startWeight: weight,
      currentWeight: weight,
      goalText,
      email,
      accessPin: pin,
      initialQuota: quota,
      totalQuota: quota,
      sessions: [],
      masteredIds: [],
      savedPlans: [],
      photoFolders: createInitialPhotoFolders(weight),
      draft: createDefaultDraft(weight)
    }, weight, name);
    appState.clients.push(newClient);
    appState.activeClientId = newId;
    editingSessionId = null;
    showToast(`Klien baru "${name}" (${quota} sesi) berhasil ditambahkan!`, 'success');
  } else {
    const c = getActiveClient();
    c.name = name;
    c.gender = gender;
    c.age = age;
    c.height = height;
    c.startWeight = weight;
    if (c.sessions.length === 0) c.currentWeight = weight;
    c.goalText = goalText;
    c.email = email;
    c.totalQuota = Math.max(c.sessions.length, quota);
    showToast(`Data klien "${name}" berhasil diperbarui!`, 'success');
  }

  saveAppState();
  closeClientFormModal();
  refreshActiveContextUI();
}

function deleteActivePTClient() {
  if (appState.clients.length <= 1) {
    showToast('Minimal harus tersisa 1 profil klien PT.', 'error');
    return;
  }
  const c = getActiveClient();
  appState.clients = appState.clients.filter(item => item.id !== c.id);
  appState.activeClientId = appState.clients[0].id;
  editingSessionId = null;
  saveAppState();
  closeClientFormModal();
  refreshActiveContextUI();
  showToast(`Klien "${c.name}" telah dihapus.`, 'info');
}

function copyAndPreviewClientAccess() {
  const c = getActiveClient();
  const used = c.sessions.length;
  const total = parseInt(c.totalQuota, 10) || 10;
  const rem = Math.max(0, total - used);
  const pin = c.accessPin || '4821';

  const summaryCard =
`====================================
TJEN — COACHING & GYM JOURNAL
KARTU AKSES & RINGKASAN KLIEN PT
====================================
Nama Klien   : ${c.name}
Email Akun   : ${c.email}
Target Gym   : ${c.goalText}
Kuota Paket  : ${used} / ${total} Sesi (Sisa ${rem}x)
PIN Akses    : ${pin}
Coach        : ${appState.coach.name}
====================================`;

  const tempArea = document.createElement('textarea');
  tempArea.value = summaryCard;
  document.body.appendChild(tempArea);
  tempArea.select();
  document.execCommand('copy');
  document.body.removeChild(tempArea);

  document.getElementById('client-share-text-box').textContent = summaryCard;
  document.getElementById('client-share-modal').classList.remove('hidden');
  showToast(`Akun klien ${c.name} disalin ke clipboard!`, 'success');
  if (window.lucide) lucide.createIcons();
}

function closeClientShareModal() {
  document.getElementById('client-share-modal').classList.add('hidden');
}

// =========================================================================
// 4. PERSONAL SUMMARY & WEIGHT CHART
// =========================================================================
function updatePersonalSummaryUI() {
  const p = appState.personal;
  const curW = parseFloat(p.currentWeight) || 59.3;
  const startW = parseFloat(p.startWeight) || curW;
  const targetW = parseFloat(p.targetWeight) || curW;
  const diffW = curW - startW;

  document.getElementById('pers-current-weight').textContent = curW.toFixed(1);
  document.getElementById('pers-start-weight').textContent = `${startW.toFixed(1)} kg`;
  document.getElementById('pers-target-weight').textContent = `${targetW.toFixed(1)} kg`;

  const badge = document.getElementById('pers-weight-badge');
  if (Math.abs(diffW) < 0.05) {
    badge.textContent = 'Baseline awal tercatat';
  } else {
    const s = diffW > 0 ? '+' : '';
    badge.textContent = `${s}${diffW.toFixed(1)} kg dari awal`;
  }

  document.getElementById('pers-total-sessions').textContent = p.sessions.length;
  document.getElementById('pers-age-gender').textContent = `${p.age} thn • ${p.gender === 'male' ? 'Laki-laki' : 'Perempuan'}`;

  const bmi = calculateBMI(curW, p.height);
  document.getElementById('pers-bmi-score').textContent = bmi.score;
  document.getElementById('pers-bmi-badge').textContent = bmi.category;
  document.getElementById('pers-inline-height').value = p.height;
  document.getElementById('pers-inline-age').value = p.age;

  const goal = PERSONAL_GOALS[p.goalKey] || PERSONAL_GOALS.recomp;
  const bmr = (10 * curW) + (6.25 * p.height) - (5 * p.age) + (p.gender === 'male' ? 5 : -161);
  const kcal = Math.round(bmr * 1.55 * goal.calMult);
  const prot = Math.round(curW * goal.protPerKg);

  document.getElementById('pers-daily-kcal').textContent = `${kcal.toLocaleString('id-ID')} kkal`;
  document.getElementById('pers-daily-protein').textContent = `Protein: ${prot}g / hari`;
  document.getElementById('pers-goal-label').textContent = goal.label;
  document.getElementById('pers-rep-range').textContent = goal.repRange;

  renderPersonalWeightChart();
}

function handlePersonalInlineEdit() {
  const h = parseInt(document.getElementById('pers-inline-height').value, 10);
  const a = parseInt(document.getElementById('pers-inline-age').value, 10);
  if (h >= 100 && h <= 230) appState.personal.height = h;
  if (a >= 12 && a <= 99) appState.personal.age = a;
  saveAppState();
  updatePersonalSummaryUI();
  showToast('Data tinggi & umur pribadi diperbarui!', 'success');
}

function renderPersonalWeightChart() {
  const svg = document.getElementById('weight-svg-chart');
  const emptyEl = document.getElementById('weight-chart-empty');
  if (!svg || !emptyEl) return;

  const recent = [...appState.personal.sessions].slice(0, 12).reverse();
  if (recent.length === 0) {
    svg.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  svg.classList.remove('hidden');

  const isDark = appState.theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.09)';
  const textColor = isDark ? '#94A3B8' : '#64748B';
  const lineColor = isDark ? '#E2E8F0' : '#1E293B';
  const areaFill = isDark ? 'rgba(226,232,240,0.14)' : 'rgba(30,41,59,0.12)';

  const width = 800, height = 175, padL = 48, padR = 24, padT = 18, padB = 26;
  const plotW = width - padL - padR, plotH = height - padT - padB;

  const weights = recent.map(s => parseFloat(s.weight));
  let minW = Math.min(...weights), maxW = Math.max(...weights);
  if (minW === maxW) { minW = Math.max(20, minW - 2); maxW += 2; }
  else { const m = (maxW - minW) * 0.2; minW = Math.max(20, minW - m); maxW += m; }

  const pts = recent.map((s, idx) => {
    const w = parseFloat(s.weight);
    const x = recent.length === 1 ? padL + plotW / 2 : padL + (idx / (recent.length - 1)) * plotW;
    const y = padT + plotH - ((w - minW) / (maxW - minW)) * plotH;
    return { x, y, w, s };
  });

  const poly = pts.map(p => `${p.x},${p.y}`).join(' ');
  const area = `${pts[0].x},${padT + plotH} ${poly} ${pts[pts.length - 1].x},${padT + plotH}`;

  let grid = '';
  for (let i = 0; i <= 3; i++) {
    const y = padT + (i / 3) * plotH;
    const val = (maxW - (i / 3) * (maxW - minW)).toFixed(1);
    grid += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="${gridColor}" stroke-dasharray="4 4" />
             <text x="${padL - 8}" y="${y + 4}" fill="${textColor}" font-size="10" text-anchor="end">${val}</text>`;
  }
  const nodes = pts.map(p => `
    <text x="${p.x}" y="${height - 5}" fill="${textColor}" font-size="10" text-anchor="middle">${p.s.date.slice(5)}</text>
    <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="${lineColor}" stroke="${isDark ? '#0c0f16' : '#FFFFFF'}" stroke-width="2" />
  `).join('');

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `<polygon points="${area}" fill="${areaFill}" /><polyline points="${poly}" fill="none" stroke="${lineColor}" stroke-width="3" stroke-linecap="round" />${grid}${nodes}`;
}

// =========================================================================
// 4B. DAILY & WEEKLY GYM PLANNER (COACH DIARY & CLIENT/PERSONAL DIARY)
// =========================================================================
let activePlanScopeFilter = 'ALL'; // 'ALL' | 'daily' | 'weekly'

function setPlanScopeFilter(scope) {
  activePlanScopeFilter = scope;
  renderGymPlanPlannerPanel();
}

function handleCreateGymPlanFromForm() {
  const entity = getActiveEntity();
  syncDraftFieldsFromFormInputs(entity);

  const titleInput = document.getElementById('gym-plan-title-input');
  const scopeSelect = document.getElementById('gym-plan-scope-select');
  const daySelect = document.getElementById('gym-plan-day-select');
  const dateInput = document.getElementById('gym-plan-date-input');

  const created = saveGymPlanFromDraft({
    title: titleInput ? titleInput.value : '',
    scope: scopeSelect ? scopeSelect.value : 'daily',
    dayLabel: daySelect ? daySelect.value : '',
    scheduledDate: dateInput ? dateInput.value : ''
  });

  if (created) {
    if (titleInput) titleInput.value = '';
    renderGymPlanPlannerPanel();
  }
}

function handleLoadGymPlanToForm(planId) {
  const targetDateEl = document.getElementById('gym-plan-date-input');
  const targetDate = targetDateEl ? targetDateEl.value : '';
  const ok = loadGymPlanToDraft(planId, targetDate);
  if (ok) {
    editingSessionId = null;
    syncLogFormFromActiveEntity();
    renderGymPlanPlannerPanel();
  }
}

function handleDeleteGymPlan(planId) {
  if (deleteSavedGymPlan(planId)) {
    renderGymPlanPlannerPanel();
  }
}

function renderGymPlanPlannerPanel() {
  const formEl = document.getElementById('session-log-form');
  if (!formEl) return;

  const entity = getActiveEntity();
  const plans = Array.isArray(entity.savedPlans) ? entity.savedPlans : [];
  const isPT = appState.appMode === 'pt';
  const diaryLabel = isPT ? `Coach Diary • ${entity.name}` : `Klien Diary • ${entity.name}`;

  let panel = document.getElementById('gym-plan-planner-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'gym-plan-planner-panel';
    panel.className = 'mb-6 rounded-2xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4';
    formEl.parentNode.insertBefore(panel, formEl);
  }

  const filteredPlans = plans.filter(p => {
    if (activePlanScopeFilter === 'ALL') return true;
    return p.scope === activePlanScopeFilter;
  });

  const scopeBtnClass = (s) => activePlanScopeFilter === s
    ? 'px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 text-[11px] font-bold transition'
    : 'px-2.5 py-1 rounded-lg bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold transition';

  const planCardsHTML = filteredPlans.length === 0
    ? `<div class="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-4 text-center text-xs text-slate-400">
        Belum ada Gym Plan tersimpan untuk <strong>${entity.name}</strong>. Susun gerakan di form lalu klik <strong>Simpan Plan</strong> untuk disiapkan pagi hari atau jadwal 1 minggu ke depan.
      </div>`
    : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${filteredPlans.map(plan => {
          const scopeBadge = plan.scope === 'weekly'
            ? '<span class="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[10px] font-bold">Mingguan</span>'
            : '<span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-obsidian-900 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-[10px] font-bold">Harian</span>';
          const metaParts = [plan.focus, plan.level];
          if (plan.dayLabel) metaParts.push(plan.dayLabel);
          if (plan.scheduledDate) metaParts.push(plan.scheduledDate);
          metaParts.push(`${plan.exercises.length} gerakan`);

          const exPreview = plan.exercises.map(e => e.name).join(' • ');

          return `
            <div class="rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center justify-between gap-2 mb-1">
                  <div class="font-bold text-xs sm:text-sm truncate">${plan.title}</div>
                  ${scopeBadge}
                </div>
                <div class="text-[11px] text-slate-400">${metaParts.join(' • ')}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">${exPreview}</div>
              </div>
              <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <button type="button" onclick="handleLoadGymPlanToForm('${plan.id}')"
                  class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 text-[11px] font-bold transition">
                  <i data-lucide="play" class="w-3 h-3"></i> Eksekusi ke Form
                </button>
                <button type="button" onclick="handleDeleteGymPlan('${plan.id}')"
                  class="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-obsidian-800 transition" title="Hapus Plan">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;

  panel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs sm:text-sm font-extrabold">Susun &amp; Eksekusi Gym Plan</span>
          <span class="px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[10px] font-bold">${diaryLabel}</span>
        </div>
        <p class="text-[11px] text-slate-400 mt-0.5">Buat daftar gerakan pagi hari atau plan seminggu ke depan, lalu muat ke form saat hari H.</p>
      </div>
      <div class="flex items-center gap-1.5">
        <button type="button" onclick="setPlanScopeFilter('ALL')" class="${scopeBtnClass('ALL')}">Semua (${plans.length})</button>
        <button type="button" onclick="setPlanScopeFilter('daily')" class="${scopeBtnClass('daily')}">Harian</button>
        <button type="button" onclick="setPlanScopeFilter('weekly')" class="${scopeBtnClass('weekly')}">Mingguan</button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
      <div class="sm:col-span-4">
        <input id="gym-plan-title-input" type="text" placeholder="Judul plan (misal: Pagi Push / Plan Rabu)"
          class="w-full px-3 py-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:border-slate-400" />
      </div>
      <div class="sm:col-span-2">
        <select id="gym-plan-scope-select"
          class="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:border-slate-400">
          <option value="daily">Harian</option>
          <option value="weekly">Mingguan</option>
        </select>
      </div>
      <div class="sm:col-span-2">
        <select id="gym-plan-day-select"
          class="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:border-slate-400">
          <option value="">Hari (Opsional)</option>
          <option value="Senin">Senin</option>
          <option value="Selasa">Selasa</option>
          <option value="Rabu">Rabu</option>
          <option value="Kamis">Kamis</option>
          <option value="Jumat">Jumat</option>
          <option value="Sabtu">Sabtu</option>
          <option value="Minggu">Minggu</option>
        </select>
      </div>
      <div class="sm:col-span-2">
        <input id="gym-plan-date-input" type="date" value="${entity.draft?.date || TODAY_ISO}"
          class="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:border-slate-400" />
      </div>
      <div class="sm:col-span-2">
        <button type="button" onclick="handleCreateGymPlanFromForm()"
          class="w-full h-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition">
          <i data-lucide="bookmark-plus" class="w-3.5 h-3.5"></i> Simpan Plan
        </button>
      </div>
    </div>

    ${planCardsHTML}
  `;

  if (window.lucide) lucide.createIcons();
}

// =========================================================================
// 5. WORKOUT LOGGER + PPLUL (2 SET FAILURE), PPL & ULF PRESETS + EDIT MODE
// =========================================================================
let editingSessionId = null;

function syncDraftFieldsFromFormInputs(entity) {
  if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);
  const dateEl = document.getElementById('log-date');
  const weightEl = document.getElementById('log-weight');
  const levelEl = document.getElementById('log-level');
  const focusEl = document.getElementById('log-focus');
  const notesEl = document.getElementById('log-notes');

  if (dateEl && dateEl.value) entity.draft.date = dateEl.value;
  if (weightEl && weightEl.value !== '') {
    entity.draft.weight = parseFloat(weightEl.value) || entity.currentWeight;
  }
  if (levelEl && levelEl.value) entity.draft.level = levelEl.value;
  if (focusEl && focusEl.value) entity.draft.focus = focusEl.value;
  if (notesEl) entity.draft.notes = notesEl.value;
}

function renderEditSessionBanner() {
  const formEl = document.getElementById('session-log-form');
  if (!formEl) return;

  const entity = getActiveEntity();
  const targetSession = editingSessionId
    ? (entity.sessions || []).find(s => s.id === editingSessionId)
    : null;

  let banner = document.getElementById('editing-session-banner');
  if (!targetSession) {
    if (banner) banner.remove();
    return;
  }

  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'editing-session-banner';
    formEl.parentNode.insertBefore(banner, formEl);
  }

  banner.className = 'mb-4 rounded-xl bg-slate-200/80 dark:bg-obsidian-800 border border-slate-400 dark:border-slate-600 px-4 py-3 flex flex-wrap items-center justify-between gap-3';
  banner.innerHTML = `
    <div class="text-xs text-slate-800 dark:text-slate-100">
      <strong class="font-extrabold">Mode Edit Riwayat Aktif:</strong> Sedang mengedit <strong>Sesi #${targetSession.sessionNumber}</strong> (${targetSession.date} • ${targetSession.focus}). Perubahan akan memperbarui sesi ini langsung.
    </div>
    <button type="button" onclick="cancelEditingHistorySession()"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:opacity-90 text-white dark:text-slate-950 text-xs font-bold transition">
      <i data-lucide="x" class="w-3.5 h-3.5"></i> Batal Edit
    </button>
  `;
  if (window.lucide) lucide.createIcons();
}

function cancelEditingHistorySession() {
  editingSessionId = null;
  const entity = getActiveEntity();
  entity.draft = createDefaultDraft(entity.currentWeight);
  saveAppState();
  syncLogFormFromActiveEntity();
  showToast('Mode edit sesi dibatalkan.', 'info');
}

function startEditingHistorySession(sessionId) {
  const entity = getActiveEntity();
  const ses = (entity.sessions || []).find(s => s.id === sessionId);
  if (!ses) {
    showToast('Sesi tidak ditemukan untuk diedit.', 'error');
    return;
  }

  editingSessionId = ses.id;
  entity.draft = {
    date: ses.date || TODAY_ISO,
    weight: ses.weight ?? entity.currentWeight,
    level: ses.level || 'Pemula',
    focus: ses.focus || 'PUSH',
    presetMode: '',
    notes: ses.notes || '',
    exercises: JSON.parse(JSON.stringify(ses.exercises || []))
  };

  saveAppState();
  switchTab('log');
  syncLogFormFromActiveEntity();
  showToast(`Memuat Sesi #${ses.sessionNumber} ke form untuk diedit.`, 'info');
}

function updateUlfPresetButtons(activeFocus, activeMode) {
  const entity = getActiveEntity();
  const focusVal = activeFocus || document.getElementById('log-focus')?.value || '';
  const modeVal = activeMode || entity.draft?.presetMode || '';

  const allIds = [
    'pplul-preset-push', 'pplul-preset-pull', 'pplul-preset-leg',
    'pplul-preset-upper', 'pplul-preset-lower',
    'ppl-preset-push', 'ppl-preset-pull', 'ppl-preset-leg',
    'ulf-preset-upper', 'ulf-preset-lower', 'ulf-preset-full'
  ];

  const inactiveBtnClass = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-obsidian-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition';
  const activeBtnClass = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 shadow-sm transition';

  allIds.forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.className = inactiveBtnClass;
  });

  const pplulMap = {
    'PUSH': 'pplul-preset-push',
    'PULL': 'pplul-preset-pull',
    'LEG': 'pplul-preset-leg',
    'UPPER BODY': 'pplul-preset-upper',
    'LOWER BODY': 'pplul-preset-lower'
  };

  if (modeVal === 'pplul' && pplulMap[focusVal]) {
    const activeBtn = document.getElementById(pplulMap[focusVal]);
    if (activeBtn) {
      activeBtn.className = activeBtnClass;
    }
    return;
  }

  const stdMap = {
    'PUSH': 'ppl-preset-push',
    'PULL': 'ppl-preset-pull',
    'LEG': 'ppl-preset-leg',
    'UPPER BODY': 'ulf-preset-upper',
    'LOWER BODY': 'ulf-preset-lower',
    'FULL BODY': 'ulf-preset-full'
  };

  if (stdMap[focusVal]) {
    const activeBtn = document.getElementById(stdMap[focusVal]);
    if (activeBtn) {
      activeBtn.className = activeBtnClass;
    }
  }
}

function applyQuickPplulPreset(focusCategory) {
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focusCategory;

  const entity = getActiveEntity();
  entity.draft.presetMode = 'pplul';
  entity.draft.focus = focusCategory;

  const pplulItems = PPLUL_FAILURE_SCHEDULES[focusCategory];
  if (pplulItems) {
    entity.draft.exercises = pplulItems.map(item => ({
      name: item.name,
      targetText: `Target PPLUL (2 Set Failure): ${item.note}`,
      sets: Array.from({ length: item.sets }, () => ({ weight: 0, reps: item.reps }))
    }));

    const notesEl = document.getElementById('log-notes');
    if (notesEl) {
      notesEl.value = 'PPLUL 5x/minggu • 2 set ke failure • Pemanasan 1–2 set ringan sebelum set kerja; istirahat 2–3 mnt di compound/alat besar & 1–2 mnt di isolasi.';
      entity.draft.notes = notesEl.value;
    }

    renderLogExercises();
    saveAppState();
    updateUlfPresetButtons(focusCategory, 'pplul');
    showToast(`Menu PPLUL (${focusCategory} • 2 set ke failure) dimuat!`, 'success');
  }
}

function applyQuickPplPreset(focusCategory) {
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focusCategory;
  getActiveEntity().draft.presetMode = 'ppl';
  fillAutomaticGuideTemplate();
  updateUlfPresetButtons(focusCategory, 'ppl');
}

function applyQuickUlfPreset(focusCategory) {
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focusCategory;
  getActiveEntity().draft.presetMode = 'ulf';
  fillAutomaticGuideTemplate();
  updateUlfPresetButtons(focusCategory, 'ulf');
}

function syncLogFormFromActiveEntity() {
  const entity = getActiveEntity();
  if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);

  const editingSes = editingSessionId
    ? (entity.sessions || []).find(s => s.id === editingSessionId)
    : null;

  if (editingSessionId && !editingSes) {
    editingSessionId = null;
  }

  const badgeEl = document.getElementById('log-session-badge');
  const saveBtnTextEl = document.getElementById('log-save-btn-text');

  if (editingSes) {
    if (badgeEl) badgeEl.textContent = `Edit Sesi #${editingSes.sessionNumber}`;
    if (saveBtnTextEl) saveBtnTextEl.textContent = `Simpan Perubahan Sesi #${editingSes.sessionNumber}`;
  } else {
    const nextSessionNum = entity.sessions.length + 1;
    if (badgeEl) badgeEl.textContent = `Sesi #${nextSessionNum}`;
    if (saveBtnTextEl) {
      saveBtnTextEl.textContent = appState.appMode === 'pt'
        ? 'Simpan Sesi Pertemuan PT'
        : 'Simpan Sesi Latihan';
    }
  }

  document.getElementById('log-date').value = editingSes
    ? (entity.draft.date || editingSes.date || TODAY_ISO)
    : (entity.draft.date || TODAY_ISO);
  document.getElementById('log-weight').value = editingSes
    ? (entity.draft.weight ?? editingSes.weight ?? entity.currentWeight)
    : entity.currentWeight;
  document.getElementById('log-level').value = entity.draft.level || 'Pemula';
  document.getElementById('log-focus').value = entity.draft.focus || 'PUSH';
  document.getElementById('log-notes').value = entity.draft.notes || '';

  renderEditSessionBanner();
  renderGymPlanPlannerPanel();
  updateUlfPresetButtons(entity.draft.focus, entity.draft.presetMode);
  renderLogExercises();
}

function calculateDraftVolume() {
  const entity = getActiveEntity();
  let vol = 0;
  (entity.draft.exercises || []).forEach(ex => {
    ex.sets.forEach(st => {
      const w = parseFloat(st.weight) || 0;
      const m = String(st.reps).match(/\d+/);
      const r = m ? parseInt(m[0], 10) : 0;
      vol += w * r;
    });
  });
  const badge = document.getElementById('log-live-volume');
  if (badge) badge.textContent = `Volume: ${vol.toLocaleString('id-ID')} kg`;
  return vol;
}

function renderLogExercises() {
  const container = document.getElementById('log-exercises-container');
  if (!container) return;
  const entity = getActiveEntity();
  const exercises = entity.draft.exercises || [];
  container.innerHTML = '';

  exercises.forEach((ex, exIdx) => {
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4';

    const setsRows = ex.sets.map((st, setIdx) => `
      <div class="grid grid-cols-12 gap-2 sm:gap-3 items-center">
        <div class="col-span-3">
          <div class="w-full py-2 px-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
            Set ${setIdx + 1}
          </div>
        </div>
        <div class="col-span-4 relative">
          <input type="number" step="0.5" value="${st.weight}" placeholder="0 kg"
            onchange="updateDraftSet(${exIdx}, ${setIdx}, 'weight', this.value)"
            class="w-full py-2 px-3 pr-8 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-center text-xs font-bold focus:outline-none focus:border-slate-400" />
          <span class="absolute right-2.5 top-2 text-[11px] text-slate-400 pointer-events-none">kg</span>
        </div>
        <div class="col-span-4">
          <input type="text" value="${st.reps}" placeholder="10-15"
            onchange="updateDraftSet(${exIdx}, ${setIdx}, 'reps', this.value)"
            class="w-full py-2 px-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-center text-xs font-bold focus:outline-none focus:border-slate-400" />
        </div>
        <div class="col-span-1 flex justify-end">
          <button type="button" onclick="removeDraftSet(${exIdx}, ${setIdx})" title="Hapus Set"
            class="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `).join('');

    const safeName = (ex.name || '').replace(/'/g, "\\'");
    card.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="flex-1">
          <div class="flex items-center gap-2.5">
            <span class="px-2.5 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-extrabold">#${exIdx + 1}</span>
            <input type="text" list="exercise-guide-datalist" value="${ex.name}" placeholder="Ketik atau pilih gerakan latihan..."
              onchange="updateDraftExerciseName(${exIdx}, this.value)"
              class="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 text-sm font-bold focus:outline-none focus:border-slate-400" />
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 mt-2 ml-1">
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <i data-lucide="info" class="w-3.5 h-3.5 shrink-0"></i>
              <span>${ex.targetText || 'Target: 3 set × 10–15 repetisi (Istirahat 90 dtk)'}</span>
            </div>
            <button type="button" onclick="previewExerciseTutorialByName('${safeName}')"
              class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:underline transition">
              <i data-lucide="play-circle" class="w-3.5 h-3.5"></i> Tutorial &amp; Video
            </button>
          </div>
        </div>
        <button type="button" onclick="removeDraftExercise(${exIdx})" title="Hapus Gerakan"
          class="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-obsidian-800 transition">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="grid grid-cols-12 gap-2 sm:gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
        <div class="col-span-3">SET</div>
        <div class="col-span-4 text-center">BEBAN (KG)</div>
        <div class="col-span-4 text-center">REPS</div>
        <div class="col-span-1"></div>
      </div>

      <div class="space-y-2">${setsRows}</div>

      <div>
        <button type="button" onclick="addDraftSet(${exIdx})"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-obsidian-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition">
          + Tambah Set
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  calculateDraftVolume();
  if (window.lucide) lucide.createIcons();
}

function updateDraftExerciseName(exIdx, val) {
  const entity = getActiveEntity();
  entity.draft.exercises[exIdx].name = val;
  const found = EXERCISE_GUIDES.find(e => e.name.toLowerCase() === val.toLowerCase());
  if (found) {
    entity.draft.exercises[exIdx].targetText = `Target: ${found.sets} set × ${found.reps} repetisi (Istirahat ${found.rest})`;
  }
  saveAppState();
  renderLogExercises();
}

function updateDraftSet(exIdx, setIdx, field, val) {
  const entity = getActiveEntity();
  entity.draft.exercises[exIdx].sets[setIdx][field] = field === 'weight' ? (parseFloat(val) || 0) : val;
  calculateDraftVolume();
  saveAppState();
}

function addDraftSet(exIdx) {
  const sets = getActiveEntity().draft.exercises[exIdx].sets;
  const last = sets[sets.length - 1] || { weight: 0, reps: '10-12' };
  sets.push({ weight: last.weight, reps: last.reps });
  renderLogExercises();
  saveAppState();
}

function removeDraftSet(exIdx, setIdx) {
  const sets = getActiveEntity().draft.exercises[exIdx].sets;
  if (sets.length <= 1) {
    showToast('Minimal 1 set per gerakan.', 'error');
    return;
  }
  sets.splice(setIdx, 1);
  renderLogExercises();
  saveAppState();
}

function addNewExerciseCard() {
  getActiveEntity().draft.exercises.push({
    name: '',
    targetText: 'Target: 3 set × 10–12 repetisi (Istirahat 90 dtk)',
    sets: [
      { weight: 0, reps: '10-12' },
      { weight: 0, reps: '10-12' },
      { weight: 0, reps: '10-12' }
    ]
  });
  renderLogExercises();
  saveAppState();
}

function removeDraftExercise(exIdx) {
  const list = getActiveEntity().draft.exercises;
  if (list.length <= 1) {
    showToast('Minimal harus ada 1 gerakan latihan.', 'error');
    return;
  }
  list.splice(exIdx, 1);
  renderLogExercises();
  saveAppState();
}

function fillAutomaticGuideTemplate() {
  const focus = document.getElementById('log-focus').value;
  const level = document.getElementById('log-level').value;
  const mappedLevel = level === 'Lanjutan' ? 'advance' : 'beginner';
  const entity = getActiveEntity();
  entity.draft.focus = focus;
  entity.draft.level = level;

  const mode = entity.draft.presetMode || '';

  if (mode === 'pplul' && PPLUL_FAILURE_SCHEDULES[focus]) {
    applyQuickPplulPreset(focus);
    return;
  }

  if (mode === 'ppl' && PPL_SCHEDULES[mappedLevel] && PPL_SCHEDULES[mappedLevel][focus]) {
    entity.draft.exercises = PPL_SCHEDULES[mappedLevel][focus].map(item => ({
      name: item.name,
      targetText: `Target PPL (${mappedLevel === 'advance' ? 'Advance' : 'Beginner'}): ${item.note}`,
      sets: Array.from({ length: item.sets }, () => ({ weight: 0, reps: item.reps }))
    }));
    renderLogExercises();
    saveAppState();
    updateUlfPresetButtons(focus, 'ppl');
    showToast(`Template PPL (${focus}) dimuat!`, 'success');
    return;
  }

  if (ULF_SCHEDULES[mappedLevel] && ULF_SCHEDULES[mappedLevel][focus]) {
    entity.draft.exercises = ULF_SCHEDULES[mappedLevel][focus].map(item => ({
      name: item.name,
      targetText: `Target ULF (${mappedLevel === 'advance' ? 'Advance' : 'Beginner'}): ${item.note}`,
      sets: Array.from({ length: item.sets }, () => ({ weight: 0, reps: item.reps }))
    }));

    const notesEl = document.getElementById('log-notes');
    if (notesEl) {
      if (mappedLevel === 'beginner' && !notesEl.value.trim()) {
        notesEl.value = 'Target ULF Beginner: RIR 2–3 (sisakan 2–3 repetisi sebelum gagal, fokus kontrol gerakan).';
      } else if (mappedLevel === 'advance' && notesEl.value.includes('Target ULF Beginner')) {
        notesEl.value = '';
      }
      entity.draft.notes = notesEl.value;
    }

    renderLogExercises();
    saveAppState();
    updateUlfPresetButtons(focus, 'ulf');
    showToast(`Template ULF (${focus} • ${mappedLevel === 'advance' ? 'Advance' : 'Beginner'}) berhasil dimuat!`, 'success');
    return;
  }

  const guideLevel = level === 'Lanjutan' ? 'Lanjutan' : 'Pemula';
  let matches = EXERCISE_GUIDES.filter(e => e.focus === focus && e.level === guideLevel);
  if (matches.length < 5) {
    matches = EXERCISE_GUIDES.filter(e => e.focus === focus);
  }

  entity.draft.exercises = matches.slice(0, 5).map(e => ({
    name: e.name,
    targetText: `Target: ${e.sets} set × ${e.reps} repetisi (Istirahat ${e.rest})`,
    sets: Array.from({ length: e.sets }, () => ({ weight: 0, reps: e.reps }))
  }));

  renderLogExercises();
  saveAppState();
  updateUlfPresetButtons(focus, '');
  showToast(`${entity.draft.exercises.length} gerakan otomatis (${focus} • ${guideLevel}) berhasil dimuat!`, 'success');
}

function saveCurrentSession() {
  const entity = getActiveEntity();
  const date = document.getElementById('log-date').value || TODAY_ISO;
  const weight = parseFloat(document.getElementById('log-weight').value) || entity.currentWeight;
  const level = document.getElementById('log-level').value;
  const focus = document.getElementById('log-focus').value;
  const notes = document.getElementById('log-notes').value.trim();

  const validExercises = entity.draft.exercises.filter(ex => ex.name && ex.name.trim() !== '');
  if (validExercises.length === 0) {
    showToast('Isi minimal satu nama gerakan latihan terlebih dahulu.', 'error');
    return;
  }

  const totalVolume = calculateDraftVolume();
  const totalSets = validExercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const clonedExercises = JSON.parse(JSON.stringify(validExercises));

  if (editingSessionId) {
    const idx = entity.sessions.findIndex(s => s.id === editingSessionId);
    if (idx !== -1) {
      const existing = entity.sessions[idx];
      entity.sessions[idx] = Object.assign({}, existing, {
        date,
        weight,
        level,
        focus,
        notes,
        totalVolume,
        totalSets,
        exercises: clonedExercises
      });

      const updatedNum = entity.sessions[idx].sessionNumber;
      editingSessionId = null;
      entity.currentWeight = weight;
      entity.draft.notes = '';
      document.getElementById('log-notes').value = '';

      saveAppState();
      refreshActiveContextUI();
      showToast(`Perubahan Sesi #${updatedNum} (${entity.name}) berhasil disimpan!`, 'success');
      return;
    }
    editingSessionId = null;
  }

  const sessionNumber = entity.sessions.length + 1;
  const newSession = {
    id: 'ses-' + Date.now(),
    sessionNumber,
    date,
    weight,
    level,
    focus,
    notes,
    totalVolume,
    totalSets,
    exercises: clonedExercises
  };

  entity.sessions.unshift(newSession);
  entity.currentWeight = weight;
  if (appState.appMode === 'personal' && entity.sessions.length === 1) {
    entity.startWeight = weight;
  }

  if (entity.photoFolders.length > 0 && entity.sessions.length === 1) {
    entity.photoFolders[0].weight = weight;
  }

  entity.draft.notes = '';
  document.getElementById('log-notes').value = '';

  saveAppState();
  refreshActiveContextUI();

  if (appState.appMode === 'pt') {
    const rem = Math.max(0, (parseInt(entity.totalQuota, 10) || 10) - entity.sessions.length);
    showToast(`Sesi #${sessionNumber} (${entity.name}) tersimpan! Sisa kuota: ${rem}x.`, 'success');
  } else {
    showToast(`Sesi Pribadi #${sessionNumber} berhasil disimpan!`, 'success');
  }
}

// =========================================================================
// 6. TAB 2: PANDUAN GERAKAN
// =========================================================================
let guideLevelFilter = 'ALL';
let guideFocusFilter = 'ALL';
let activeGuideModalId = null;

function setGuideLevelFilter(lvl) {
  guideLevelFilter = lvl;
  ['ALL', 'Pemula', 'Lanjutan'].forEach(l => {
    const btn = document.getElementById(`guide-lvl-${l}`);
    if (!btn) return;
    btn.className = l === lvl
      ? 'px-3 py-1.5 rounded-lg bg-obsidian-800 text-white shadow-sm transition'
      : 'px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
  renderExerciseGuides();
}

function setGuideFocusFilter(foc) {
  guideFocusFilter = foc;
  renderExerciseGuides();
}

function renderExerciseGuides() {
  const pillsBox = document.getElementById('guide-focus-pills');
  if (pillsBox) {
    pillsBox.innerHTML = FOCUS_CATEGORIES.map(cat => {
      const active = guideFocusFilter === cat.id;
      return `
        <button type="button" onclick="setGuideFocusFilter('${cat.id}')"
          class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            active
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border border-slate-800 dark:border-slate-200 shadow-sm'
              : 'bg-slate-100 dark:bg-obsidian-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400'
          }">
          ${cat.label}
        </button>
      `;
    }).join('');
  }

  const entity = getActiveEntity();
  const mastered = entity.masteredIds || [];
  const counterBadge = document.getElementById('guide-mastered-badge');
  if (counterBadge) {
    counterBadge.textContent = `${mastered.length}/${EXERCISE_GUIDES.length} Dipahami`;
  }

  const grid = document.getElementById('exercise-guides-grid');
  if (!grid) return;

  const query = (document.getElementById('guide-search-input')?.value || '').toLowerCase().trim();
  const filtered = EXERCISE_GUIDES.filter(ex => {
    const matchLvl = guideLevelFilter === 'ALL' || ex.level === guideLevelFilter;
    const matchFoc = guideFocusFilter === 'ALL' || ex.focus === guideFocusFilter;
    const matchQ = !query || ex.name.toLowerCase().includes(query) || ex.muscles.toLowerCase().includes(query);
    return matchLvl && matchFoc && matchQ;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-slate-400">Tidak ada gerakan yang sesuai dengan pencarian Anda.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(ex => {
    const isMastered = mastered.includes(ex.id);
    const lvlBadge = ex.level === 'Pemula'
      ? 'bg-slate-100 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-400 dark:border-slate-600';

    return `
      <div class="rounded-2xl bg-slate-50 dark:bg-obsidian-900 border ${isMastered ? 'border-slate-500 dark:border-slate-400' : 'border-slate-200 dark:border-slate-800'} p-5 flex flex-col justify-between transition hover:border-slate-400 dark:hover:border-slate-700">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-obsidian-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-[10px] font-bold uppercase">${ex.focus}</span>
              <span class="px-2.5 py-0.5 rounded-md border text-[10px] font-bold ${lvlBadge}">${ex.level}</span>
            </div>
            <button type="button" onclick="toggleExerciseMastered('${ex.id}')"
              class="inline-flex items-center gap-1.5 text-xs font-semibold transition ${isMastered ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}">
              <span class="w-2.5 h-2.5 rounded-full ${isMastered ? 'bg-slate-900 dark:bg-white' : 'bg-slate-400 dark:bg-slate-600'}"></span>
              ${isMastered ? 'Sudah Paham' : 'Tandai Paham'}
            </button>
          </div>

          <h3 class="text-base font-bold mb-1">${ex.name}</h3>
          <div class="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 mb-3">
            ${ex.sets} set × ${ex.reps} repetisi (Istirahat ${ex.rest})
          </div>

          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
            ${ex.steps}
          </p>
        </div>

        <div class="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button type="button" onclick="openGuideTutorialModal('${ex.id}')"
            class="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 hover:underline transition">
            <span class="w-5 h-5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 inline-flex items-center justify-center">
              <i data-lucide="play" class="w-2.5 h-2.5 fill-current ml-0.5"></i>
            </span>
            Lihat Video Gerakan
          </button>
          <button type="button" onclick="addExerciseToSessionForm('${ex.id}')"
            class="text-[11px] font-bold text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
            + Tambahkan ke Form
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function toggleExerciseMastered(exId) {
  const entity = getActiveEntity();
  if (!entity.masteredIds) entity.masteredIds = [];
  const idx = entity.masteredIds.indexOf(exId);
  if (idx > -1) entity.masteredIds.splice(idx, 1);
  else {
    entity.masteredIds.push(exId);
    showToast('Gerakan ditandai sudah dipahami!', 'success');
  }
  saveAppState();
  renderExerciseGuides();
}

function openGuideTutorialModal(exId) {
  const ex = EXERCISE_GUIDES.find(i => i.id === exId);
  if (!ex) return;
  activeGuideModalId = ex.id;

  document.getElementById('modal-guide-badges').innerHTML = `
    <span class="px-2.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-obsidian-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-[10px] font-bold uppercase">${ex.focus}</span>
    <span class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[10px] font-bold">${ex.level}</span>
  `;
  document.getElementById('modal-guide-title').textContent = ex.name;
  document.getElementById('modal-guide-prescription').textContent = `${ex.sets} set × ${ex.reps} repetisi (Istirahat ${ex.rest})`;
  document.getElementById('modal-guide-muscles').textContent = ex.muscles;
  document.getElementById('modal-guide-mistakes').textContent = ex.mistakes;
  document.getElementById('modal-guide-steps').textContent = ex.steps;

  const query = encodeURIComponent(`${ex.name} exercise form`);
  const videoLinkEl = document.getElementById('modal-guide-video-url');
  if (videoLinkEl) {
    videoLinkEl.setAttribute('href', `https://www.youtube.com/results?search_query=${query}`);
  }

  const isMastered = (getActiveEntity().masteredIds || []).includes(ex.id);
  document.getElementById('modal-guide-mastered-btn').innerHTML = isMastered
    ? '<i data-lucide="check-circle" class="w-4 h-4 text-slate-900 dark:text-white"></i> Sudah Paham'
    : '<i data-lucide="check-circle" class="w-4 h-4"></i> Tandai Paham';

  document.getElementById('guide-tutorial-modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeGuideModal() {
  document.getElementById('guide-tutorial-modal').classList.add('hidden');
}

function toggleMasteredFromModal() {
  if (!activeGuideModalId) return;
  toggleExerciseMastered(activeGuideModalId);
  openGuideTutorialModal(activeGuideModalId);
}

function addExerciseToSessionForm(exId) {
  const ex = EXERCISE_GUIDES.find(i => i.id === exId);
  if (!ex) return;
  getActiveEntity().draft.exercises.push({
    name: ex.name,
    targetText: `Target: ${ex.sets} set × ${ex.reps} repetisi (Istirahat ${ex.rest})`,
    sets: Array.from({ length: ex.sets }, () => ({ weight: 0, reps: ex.reps }))
  });
  saveAppState();
  renderLogExercises();
  switchTab('log');
  showToast(`${ex.name} ditambahkan ke Form Sesi!`, 'success');
}

function addModalExerciseToForm() {
  if (!activeGuideModalId) return;
  closeGuideModal();
  addExerciseToSessionForm(activeGuideModalId);
}

function previewExerciseTutorialByName(name) {
  const found = EXERCISE_GUIDES.find(e => e.name.toLowerCase() === (name || '').toLowerCase());
  if (found) openGuideTutorialModal(found.id);
  else {
    const q = encodeURIComponent(`${name || 'gym'} exercise form`);
    window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank', 'noopener,noreferrer');
  }
}

// =========================================================================
// 7. TAB 3 & 4: FOLDER GALLERY & BEFORE VS AFTER
// =========================================================================
function getSilhouetteSVG(angle) {
  if (angle === 'side') {
    return `
      <svg viewBox="0 0 64 110" class="w-14 h-24 text-slate-300 dark:text-slate-200 mx-auto" fill="currentColor">
        <circle cx="33" cy="14" r="7.5" />
        <path d="M27 25 C27 23 38 23 39 27 L41 56 L38 56 L38 104 H32 L31 64 L29 104 H24 L25 56 Z" />
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 80 110" class="w-16 h-24 text-slate-300 dark:text-slate-200 mx-auto" fill="currentColor">
      <circle cx="40" cy="14" r="7.5" />
      <path d="M24 27 C24 24 56 24 56 27 L60 58 H54 L52 34 L50 62 L52 104 H45 L40 68 L35 104 H28 L30 62 L28 34 L26 58 H20 Z" />
    </svg>
  `;
}

function renderGalleryFolders() {
  const container = document.getElementById('gallery-folders-container');
  if (!container) return;
  const entity = getActiveEntity();
  container.innerHTML = '';

  const neutralAngleBadge = 'bg-slate-900/80 dark:bg-obsidian-950/85 text-slate-100 border-white/15';

  entity.photoFolders.forEach((folder, idx) => {
    const angles = [
      { key: 'front', label: '1. Sisi Depan (Front)', badge: neutralAngleBadge, btn: '+ Unggah Front' },
      { key: 'side', label: '2. Sisi Samping (Side)', badge: neutralAngleBadge, btn: '+ Unggah Side' },
      { key: 'back', label: '3. Sisi Belakang (Back)', badge: neutralAngleBadge, btn: '+ Unggah Back' }
    ];

    const slotsHTML = angles.map(a => {
      const img = folder[a.key];
      if (img) {
        return `
          <div class="relative group rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-obsidian-900 overflow-hidden aspect-[3/4]">
            <div class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${a.badge}">
              ${a.label}
            </div>
            <img src="${img}" alt="${a.label}" onclick="openPhotoPreviewModal('${folder.id}', '${a.key}')"
              class="w-full h-full object-cover cursor-zoom-in transition duration-300 group-hover:scale-105" />
            <div class="absolute bottom-3 inset-x-3 flex items-center justify-center gap-2">
              <label class="px-3 py-1.5 rounded-xl bg-obsidian-950/85 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer backdrop-blur-md border border-white/15 transition">
                Ganti Foto
                <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', '${a.key}')" class="hidden" />
              </label>
              <button type="button" onclick="deletePosturePhoto('${folder.id}', '${a.key}')"
                class="p-1.5 rounded-xl bg-obsidian-950/85 hover:bg-slate-800 text-white backdrop-blur-md border border-white/15 transition" title="Hapus Foto">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
      }
      return `
        <div class="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-obsidian-900/90 aspect-[3/4] p-4 flex flex-col items-center justify-center text-center hover:border-slate-400 dark:hover:border-slate-500 transition">
          <span class="px-3 py-1 rounded-full text-[11px] font-bold border mb-5 bg-slate-200/80 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700">
            ${a.label}
          </span>
          ${getSilhouetteSVG(a.key)}
          <p class="text-xs text-slate-400 mt-4 mb-3">Belum ada foto</p>
          <label class="px-4 py-2 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer shadow-sm transition">
            ${a.btn}
            <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', '${a.key}')" class="hidden" />
          </label>
        </div>
      `;
    }).join('');

    const folderBox = document.createElement('div');
    folderBox.className = 'rounded-2xl bg-slate-50/50 dark:bg-obsidian-900/60 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4';
    folderBox.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="px-3 py-1 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-extrabold">Sesi #${idx + 1}</span>
          <span class="text-sm sm:text-base font-bold">${folder.title}</span>
          <span class="text-xs text-slate-400">• ${parseFloat(folder.weight).toFixed(1)} kg</span>
        </div>
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-obsidian-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold cursor-pointer transition">
            <i data-lucide="camera" class="w-3.5 h-3.5"></i> Unggah / Perbarui Foto Sesi #${idx + 1}
            <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', 'front')" class="hidden" />
          </label>
          ${idx > 0 ? `
            <button type="button" onclick="deletePhotoFolder('${folder.id}')" class="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition" title="Hapus Folder">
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

async function uploadPosturePhoto(event, folderId, angleKey) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    showToast('Mengompresi & menyimpan foto postur...', 'info');
    const dataUrl = await compressPhoto(file);
    const folder = getActiveEntity().photoFolders.find(f => f.id === folderId);
    if (folder) {
      folder[angleKey] = dataUrl;
      saveAppState();
      renderGalleryFolders();
      renderBeforeAfterView();
      showToast('Foto postur berhasil diunggah!', 'success');
    }
  } catch (e) {
    showToast('Gagal memproses gambar.', 'error');
  }
}

function deletePosturePhoto(folderId, angleKey) {
  const folder = getActiveEntity().photoFolders.find(f => f.id === folderId);
  if (folder) {
    folder[angleKey] = null;
    saveAppState();
    renderGalleryFolders();
    renderBeforeAfterView();
    showToast('Foto dihapus.', 'info');
  }
}

function createNewPhotoFolder() {
  const entity = getActiveEntity();
  const num = entity.photoFolders.length + 1;
  entity.photoFolders.push({
    id: 'pf-' + Date.now(),
    sessionNumber: num,
    title: `Evaluasi Sesi #${num}`,
    date: TODAY_ISO,
    weight: entity.currentWeight,
    front: null,
    side: null,
    back: null
  });
  saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast(`Folder Foto Sesi #${num} ditambahkan!`, 'success');
}

function deletePhotoFolder(folderId) {
  const entity = getActiveEntity();
  entity.photoFolders = entity.photoFolders.filter(f => f.id !== folderId);
  saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast('Folder foto dihapus.', 'info');
}

function openPhotoPreviewModal(folderId, angleKey) {
  const folder = getActiveEntity().photoFolders.find(f => f.id === folderId);
  if (!folder || !folder[angleKey]) return;
  document.getElementById('photo-preview-img').src = folder[angleKey];
  document.getElementById('photo-preview-caption').textContent = `${folder.title} (${parseFloat(folder.weight).toFixed(1)} kg) — ${angleKey.toUpperCase()}`;
  document.getElementById('photo-preview-modal').classList.remove('hidden');
}

function closePhotoPreviewModal() {
  document.getElementById('photo-preview-modal').classList.add('hidden');
}

let compareAngle = 'front';

function setCompareAngle(angle) {
  compareAngle = angle;
  ['front', 'side', 'back'].forEach(a => {
    const btn = document.getElementById(`cmp-angle-${a}`);
    if (!btn) return;
    btn.className = a === angle
      ? 'px-3 py-1.5 rounded-lg bg-obsidian-800 text-white shadow-sm transition'
      : 'px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
  renderBeforeAfterView();
}

function renderBeforeAfterView() {
  const entity = getActiveEntity();
  const totalQuota = appState.appMode === 'pt' ? (parseInt(entity.totalQuota, 10) || 10) : Math.max(1, entity.sessions.length);

  document.getElementById('compare-heading').textContent =
    appState.appMode === 'pt'
      ? `Evaluasi Transformasi: Before vs After (${totalQuota} Sesi)`
      : 'Evaluasi Transformasi Pribadi: Before vs After';

  const startW = parseFloat(entity.startWeight) || 48.0;
  const curW = parseFloat(entity.currentWeight) || startW;
  const diffW = curW - startW;
  const signW = diffW > 0 ? '+' : '';

  const startBmi = calculateBMI(startW, entity.height).score;
  const curBmi = calculateBMI(curW, entity.height).score;

  document.getElementById('cmp-start-weight').textContent = `${startW.toFixed(1)} kg`;
  document.getElementById('cmp-current-weight').textContent = `${curW.toFixed(1)} kg`;
  document.getElementById('cmp-current-sub').textContent = entity.sessions.length > 0 ? entity.sessions[0].date : 'Belum ada sesi';
  document.getElementById('cmp-weight-diff').textContent = `${signW}${diffW.toFixed(1)} kg`;
  document.getElementById('cmp-bmi-progress').textContent = `${startBmi} → ${curBmi}`;
  document.getElementById('cmp-session-progress').textContent =
    appState.appMode === 'pt' ? `${entity.sessions.length} / ${totalQuota} Sesi Selesai` : `${entity.sessions.length} Sesi Selesai`;

  const leftSel = document.getElementById('compare-left-select');
  const rightSel = document.getElementById('compare-right-select');
  const folders = entity.photoFolders || [];

  const prevLeft = leftSel.value;
  const prevRight = rightSel.value;

  leftSel.innerHTML = folders.map((f, idx) =>
    `<option value="${f.id}">Sesi #${idx + 1} (${f.title})</option>`
  ).join('');
  rightSel.innerHTML = folders.map((f, idx) =>
    `<option value="${f.id}">Sesi #${idx + 1} (${f.title})</option>`
  ).join('');

  if (folders.some(f => f.id === prevLeft)) leftSel.value = prevLeft;
  else if (folders[0]) leftSel.value = folders[0].id;

  if (folders.some(f => f.id === prevRight)) rightSel.value = prevRight;
  else if (folders[folders.length - 1]) rightSel.value = folders[folders.length - 1].id;

  const leftIdx = folders.findIndex(f => f.id === leftSel.value);
  const rightIdx = folders.findIndex(f => f.id === rightSel.value);
  document.getElementById('compare-badge-label').textContent =
    `Baseline Awal vs Sesi #${rightIdx >= 0 ? rightIdx + 1 : 1}`;

  const leftF = folders[leftIdx] || folders[0];
  const rightF = folders[rightIdx] || folders[folders.length - 1];
  const angleTitle = compareAngle === 'front' ? 'Front' : compareAngle === 'side' ? 'Side' : 'Back';

  const buildPortraitCard = (folder, isBefore) => {
    const photo = folder ? folder[compareAngle] : null;
    const badgeClass = isBefore
      ? 'bg-slate-200/90 dark:bg-obsidian-800 text-slate-800 dark:text-slate-100 border-slate-400 dark:border-slate-600'
      : 'bg-slate-900/85 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-700 dark:border-slate-300';
    const badgeText = isBefore ? 'BEFORE (Baseline)' : 'AFTER (Terkini)';
    const helperSub = isBefore
      ? 'Unggah foto Sesi #1 di tab Folder Gallery'
      : 'Unggah foto sesi lanjutan di tab Folder Gallery';

    return `
      <div class="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-obsidian-900/90 aspect-[3/4] p-5 flex flex-col items-center justify-center text-center overflow-hidden relative">
        ${photo
          ? `<span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${badgeClass}">${badgeText}</span>
             <img src="${photo}" class="w-full h-full object-cover rounded-xl" />`
          : `<span class="px-3.5 py-1 rounded-full text-[11px] font-bold border mb-5 ${badgeClass}">${badgeText}</span>
             ${getSilhouetteSVG(compareAngle)}
             <div class="text-xs font-bold text-slate-300 mt-4">Foto ${angleTitle} belum tersedia</div>
             <p class="text-[11px] text-slate-400 mt-1 max-w-[220px]">${helperSub}</p>`
        }
      </div>
    `;
  };

  document.getElementById('compare-cards-grid').innerHTML =
    buildPortraitCard(leftF, true) + buildPortraitCard(rightF, false);
}

// =========================================================================
// 8. TAB 5: FOLDER RIWAYAT SESI
// =========================================================================
const expandedHistoryIds = new Set();

function openSpecificHistorySession(sessionId) {
  expandedHistoryIds.add(sessionId);
  switchTab('history');
}

function renderHistoryFolders() {
  const container = document.getElementById('history-folders-container');
  const countBadge = document.getElementById('history-folder-count');
  if (!container || !countBadge) return;

  const entity = getActiveEntity();
  const sessions = entity.sessions || [];
  countBadge.textContent = `${sessions.length} Folder`;

  if (sessions.length === 0) {
    container.innerHTML = `<div class="py-8 text-center text-xs text-slate-400">${
      appState.appMode === 'pt'
        ? 'Belum ada folder riwayat sesi pertemuan PT untuk klien ini.'
        : 'Belum ada folder riwayat sesi latihan pribadi.'
    }</div>`;
    return;
  }

  container.innerHTML = '';
  sessions.forEach(ses => {
    const isOpen = expandedHistoryIds.has(ses.id);
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition';

    let bodyHTML = '';
    if (isOpen) {
      const rowsHTML = ses.exercises.map((ex, idx) => {
        const setPills = ex.sets.map((s, sIdx) =>
          `<span class="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-700 text-[11px] mr-1.5 mb-1">Set ${sIdx + 1}: <strong>${s.weight} kg</strong> × ${s.reps}</span>`
        ).join('');
        return `
          <div class="p-3 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="text-xs sm:text-sm font-bold"><span class="text-slate-500 dark:text-slate-400 mr-1.5">#${idx + 1}</span>${ex.name}</div>
            <div class="flex flex-wrap">${setPills}</div>
          </div>
        `;
      }).join('');

      bodyHTML = `
        <div class="p-4 pt-0 border-t border-slate-200 dark:border-slate-800 space-y-3 mt-2">
          ${ses.notes ? `<div class="text-xs text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-obsidian-800 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 rounded-xl"><strong>Evaluasi Coach:</strong> "${ses.notes}"</div>` : ''}
          <div class="space-y-2 pt-2">${rowsHTML}</div>
          <div class="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button type="button" onclick="startEditingHistorySession('${ses.id}')"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-obsidian-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-bold transition">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Edit Sesi
            </button>
            <button type="button" onclick="repeatSessionIntoForm('${ses.id}')"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-obsidian-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-bold transition">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i> Salin Program ke Form
            </button>
            <button type="button" onclick="deleteSessionRecord('${ses.id}')"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200/80 dark:bg-obsidian-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus Sesi
            </button>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div onclick="toggleHistoryFolder('${ses.id}')" class="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-100/70 dark:hover:bg-obsidian-800/60 transition">
        <div class="flex items-center gap-3">
          <div class="p-2.5 rounded-xl bg-slate-200/80 dark:bg-obsidian-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
            <i data-lucide="${isOpen ? 'folder-open' : 'folder'}" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-[10px] font-extrabold">Sesi #${ses.sessionNumber}</span>
              <span class="font-bold text-sm">${ses.focus}</span>
              <span class="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-obsidian-800 text-[10px] font-semibold">${ses.level}</span>
            </div>
            <div class="text-xs text-slate-400 mt-0.5">${ses.date} • BB: <strong>${parseFloat(ses.weight).toFixed(1)} kg</strong> • ${ses.totalSets} Set • Volume: ${Number(ses.totalVolume || 0).toLocaleString('id-ID')} kg</div>
          </div>
        </div>
        <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 text-slate-400"></i>
      </div>
      ${bodyHTML}
    `;
    container.appendChild(card);
  });

  if (window.lucide) lucide.createIcons();
}

function toggleHistoryFolder(id) {
  if (expandedHistoryIds.has(id)) expandedHistoryIds.delete(id);
  else expandedHistoryIds.add(id);
  renderHistoryFolders();
}

function toggleAllHistoryFolders(openAll) {
  const entity = getActiveEntity();
  if (openAll) entity.sessions.forEach(s => expandedHistoryIds.add(s.id));
  else expandedHistoryIds.clear();
  renderHistoryFolders();
}

function repeatSessionIntoForm(id) {
  editingSessionId = null;
  const entity = getActiveEntity();
  const ses = entity.sessions.find(s => s.id === id);
  if (!ses) return;
  entity.draft.focus = ses.focus;
  entity.draft.level = ses.level;
  entity.draft.exercises = JSON.parse(JSON.stringify(ses.exercises));
  saveAppState();
  switchTab('log');
  showToast(`Program Sesi #${ses.sessionNumber} disalin ke form!`, 'success');
}

function deleteSessionRecord(id) {
  if (editingSessionId === id) editingSessionId = null;
  const entity = getActiveEntity();
  entity.sessions = entity.sessions.filter(s => s.id !== id);
  entity.sessions.reverse().forEach((s, i) => { s.sessionNumber = i + 1; });
  entity.sessions.reverse();
  expandedHistoryIds.delete(id);
  saveAppState();
  refreshActiveContextUI();
  showToast('Sesi dihapus dan nomor urut disesuaikan.', 'info');
}

// =========================================================================
// 9. COACH ACCOUNT SETTINGS, LOCK SCREEN & RECOVERY
// =========================================================================
function toggleInputVisibility(inputId) {
  const el = document.getElementById(inputId);
  if (el) el.type = el.type === 'password' ? 'text' : 'password';
}

function lockApplication() {
  appState.isLocked = true;
  saveAppState();
  document.getElementById('lock-coach-greeting').textContent = `Halo, ${appState.coach.name}`;
  document.getElementById('lock-security-question-label').textContent = `Pertanyaan: ${appState.coach.securityQuestion}`;
  document.getElementById('unlock-credential-input').value = '';
  toggleLockRecoveryMode(false);
  document.getElementById('lock-screen').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function handleUnlockSubmit(evt) {
  evt.preventDefault();
  const val = document.getElementById('unlock-credential-input').value.trim();
  if (val === appState.coach.password || val === appState.coach.pin) {
    appState.isLocked = false;
    saveAppState();
    document.getElementById('lock-screen').classList.add('hidden');
    showToast(`Selamat datang kembali, ${appState.coach.name}!`, 'success');
  } else {
    showToast('Password atau PIN salah. Gunakan fitur pemulihan jika lupa.', 'error');
  }
}

function toggleLockRecoveryMode(showRecovery) {
  document.getElementById('unlock-form').classList.toggle('hidden', showRecovery);
  document.getElementById('lock-recovery-form').classList.toggle('hidden', !showRecovery);
}

function switchLockRecoveryMethod() {
  const method = document.getElementById('recovery-method-select').value;
  document.getElementById('recovery-question-box').classList.toggle('hidden', method !== 'question');
  document.getElementById('recovery-email-box').classList.toggle('hidden', method !== 'email');
}

function handleLockRecoverySubmit(evt) {
  evt.preventDefault();
  const method = document.getElementById('recovery-method-select').value;
  const newPass = document.getElementById('lock-new-pass-input').value.trim();
  const newPin = document.getElementById('lock-new-pin-input').value.trim();

  if (method === 'question') {
    const ans = document.getElementById('lock-security-answer-input').value.trim().toLowerCase();
    if (!ans || ans !== (appState.coach.securityAnswer || '').toLowerCase()) {
      showToast('Jawaban pertanyaan keamanan tidak cocok!', 'error');
      return;
    }
  } else {
    const em = document.getElementById('lock-recovery-email-input').value.trim().toLowerCase();
    const cd = document.getElementById('lock-recovery-code-input').value.trim().toUpperCase();
    if (em !== (appState.coach.recoveryEmail || '').toLowerCase() || cd !== (appState.coach.recoveryCode || '').toUpperCase()) {
      showToast('Email pemulihan atau Kode Darurat tidak cocok!', 'error');
      return;
    }
  }

  appState.coach.password = newPass;
  appState.coach.pin = newPin;
  appState.isLocked = false;
  saveAppState();

  document.getElementById('lock-screen').classList.add('hidden');
  document.getElementById('header-coach-name').textContent = appState.coach.name;
  showToast('Password & PIN berhasil direset! Jurnal terbuka.', 'success');
}

function openCoachSettingsModal(tab = 'account') {
  const c = appState.coach;
  document.getElementById('cs-lock-startup').checked = Boolean(c.lockOnStartup);
  document.getElementById('cs-coach-name').value = c.name;
  document.getElementById('cs-recovery-email').value = c.recoveryEmail;
  document.getElementById('cs-new-password').value = '';
  document.getElementById('cs-new-pin').value = c.pin;
  document.getElementById('cs-sec-question').value = c.securityQuestion;
  document.getElementById('cs-sec-answer').value = c.securityAnswer;
  document.getElementById('cs-recovery-code').textContent = c.recoveryCode;

  const p = appState.personal;
  document.getElementById('ps-gender').value = p.gender;
  document.getElementById('ps-age').value = p.age;
  document.getElementById('ps-height').value = p.height;
  document.getElementById('ps-start-weight').value = p.startWeight;
  document.getElementById('ps-current-weight').value = p.currentWeight;
  document.getElementById('ps-target-weight').value = p.targetWeight;

  const goalSelect = document.getElementById('ps-goal');
  goalSelect.innerHTML = Object.values(PERSONAL_GOALS).map(g =>
    `<option value="${g.id}" ${p.goalKey === g.id ? 'selected' : ''}>${g.label} (${g.repRange})</option>`
  ).join('');

  switchCoachSettingsTab(tab);
  document.getElementById('coach-settings-modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeCoachSettingsModal() {
  document.getElementById('coach-settings-modal').classList.add('hidden');
}

function switchCoachSettingsTab(tab) {
  ['account', 'personal', 'backup'].forEach(t => {
    const btn = document.getElementById(`cs-tab-${t}`);
    const sec = document.getElementById(`cs-sec-${t}`);
    if (t === tab) {
      btn.className = 'py-3 text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white bg-slate-100/70 dark:bg-obsidian-800/60';
      sec.classList.remove('hidden');
    } else {
      btn.className = 'py-3 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
      sec.classList.add('hidden');
    }
  });
}

function saveCoachAccountSettings(evt) {
  evt.preventDefault();
  const c = appState.coach;
  c.lockOnStartup = document.getElementById('cs-lock-startup').checked;
  c.name = document.getElementById('cs-coach-name').value.trim() || 'TJEN';
  c.recoveryEmail = document.getElementById('cs-recovery-email').value.trim();

  const newPass = document.getElementById('cs-new-password').value.trim();
  const newPin = document.getElementById('cs-new-pin').value.trim();
  if (newPass) c.password = newPass;
  if (newPin) c.pin = newPin;

  c.securityQuestion = document.getElementById('cs-sec-question').value.trim();
  c.securityAnswer = document.getElementById('cs-sec-answer').value.trim();

  document.getElementById('header-coach-name').textContent = c.name;
  saveAppState();
  closeCoachSettingsModal();
  showToast('Pengaturan Akun Coach & Keamanan disimpan!', 'success');
}

function savePersonalProfileSettings(evt) {
  evt.preventDefault();
  const p = appState.personal;
  p.gender = document.getElementById('ps-gender').value;
  p.age = parseInt(document.getElementById('ps-age').value, 10) || 41;
  p.height = parseInt(document.getElementById('ps-height').value, 10) || 162;
  p.startWeight = parseFloat(document.getElementById('ps-start-weight').value) || 59.3;
  p.currentWeight = parseFloat(document.getElementById('ps-current-weight').value) || 59.3;
  p.targetWeight = parseFloat(document.getElementById('ps-target-weight').value) || 54.0;
  p.goalKey = document.getElementById('ps-goal').value;

  saveAppState();
  closeCoachSettingsModal();
  refreshActiveContextUI();
  showToast('Profil & Target Mode Pribadi diperbarui!', 'success');
}

// =========================================================================
// 10. BACKUP JSON & EXPORT CSV
// =========================================================================
function exportFullBackupJSON() {
  const payload = {
    app: 'TJEN Coaching & Gym Journal',
    exportedAt: new Date().toISOString(),
    data: appState
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TJEN-Backup-${TODAY_ISO}.json`;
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
      const restored = parsed.data || parsed;
      if (restored && restored.clients && restored.personal) {
        const merged = Object.assign({}, createDefaultState(), restored);
        merged.personal = normalizeEntityData(merged.personal, 59.3, 'TJEN (Pribadi)');
        merged.clients = (Array.isArray(merged.clients) && merged.clients.length > 0 ? merged.clients : createDefaultState().clients)
          .map((c, i) => normalizeEntityData(c, c?.startWeight ?? 48.0, c?.name || `Klien ${i + 1}`));
        appState = merged;
        editingSessionId = null;
        saveAppState();
        closeCoachSettingsModal();
        refreshActiveContextUI();
        setTheme(appState.theme || 'dark');
        showToast('Seluruh data berhasil dipulihkan dari file Backup!', 'success');
      } else {
        showToast('Format file backup tidak dikenali.', 'error');
      }
    } catch (err) {
      showToast('File JSON tidak valid.', 'error');
    }
  };
  reader.readAsText(file);
}

function exportActiveSessionsCSV() {
  const entity = getActiveEntity();
  const rows = [['Mode', 'Nama', 'Sesi', 'Tanggal', 'BB (kg)', 'Level', 'Fokus', 'Gerakan', 'Set', 'Beban (kg)', 'Reps', 'Catatan']];
  (entity.sessions || []).forEach(s => {
    s.exercises.forEach(ex => {
      ex.sets.forEach((st, idx) => {
        rows.push([
          appState.appMode.toUpperCase(),
          `"${entity.name}"`,
          `#${s.sessionNumber}`,
          s.date,
          s.weight,
          s.level,
          `"${s.focus}"`,
          `"${ex.name}"`,
          `Set ${idx + 1}`,
          st.weight,
          `"${st.reps}"`,
          `"${(s.notes || '').replace(/"/g, '""')}"`
        ]);
      });
    });
  });

  const csvContent = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TJEN-${entity.name.replace(/\s+/g, '-')}-${TODAY_ISO}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Laporan CSV berhasil diekspor!', 'success');
}

// =========================================================================
// 11. CONTEXT REFRESH & INITIALIZATION
// =========================================================================
function refreshActiveContextUI() {
  document.getElementById('header-coach-name').textContent = appState.coach.name || 'TJEN';

  if (appState.appMode === 'pt') {
    updatePTClientHeaderUI();
  } else {
    updatePersonalSummaryUI();
  }

  syncLogFormFromActiveEntity();

  if (appState.activeTab === 'guides') renderExerciseGuides();
  if (appState.activeTab === 'gallery') renderGalleryFolders();
  if (appState.activeTab === 'compare') renderBeforeAfterView();
  if (appState.activeTab === 'history') renderHistoryFolders();
}

function populateExerciseDatalist() {
  const dl = document.getElementById('exercise-guide-datalist');
  if (!dl) return;
  dl.innerHTML = EXERCISE_GUIDES.map(e => `<option value="${e.name}">${e.focus} • ${e.level}</option>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  populateExerciseDatalist();
  generateDynamicAppIcons();
  setTheme(appState.theme || 'dark');
  switchAppMode(appState.appMode || 'pt');
  switchTab(appState.activeTab || 'log');

  if (appState.coach.lockOnStartup && appState.isLocked) {
    lockApplication();
  } else {
    document.getElementById('lock-screen').classList.add('hidden');
  }

  if (window.lucide) lucide.createIcons();
});

// =========================================================================
// 12. PRINT-FRIENDLY CLIENT PROGRESS REPORT (PDF / PRINT)
// =========================================================================
function printClientReport() {
  const root = document.getElementById('print-report-root');
  if (!root) {
    showToast('Wadah cetak (#print-report-root) belum ditemukan di index.html.', 'error');
    return;
  }

  const entity = getActiveEntity();
  const isPT = appState.appMode === 'pt';
  const totalQuota = isPT ? (parseInt(entity.totalQuota, 10) || 10) : Math.max(1, entity.sessions.length);
  const usedSessions = entity.sessions.length;

  const startW = parseFloat(entity.startWeight) || 0;
  const curW = parseFloat(entity.currentWeight) || startW;
  const diffW = curW - startW;
  const signW = diffW > 0 ? '+' : '';

  const startBmi = calculateBMI(startW, entity.height).score;
  const curBmi = calculateBMI(curW, entity.height).score;

  const ordered = [...(entity.sessions || [])].sort((a, b) => a.sessionNumber - b.sessionNumber);
  const dateRange = ordered.length > 0
    ? `${ordered[0].date} s.d. ${ordered[ordered.length - 1].date}`
    : TODAY_ISO;

  // Foto 3 sisi (Before = folder pertama, After = folder terakhir)
  const folders = entity.photoFolders || [];
  const beforeFolder = folders[0] || null;
  const afterFolder = folders.length > 1 ? folders[folders.length - 1] : beforeFolder;

  const renderPhotoSlot = (folder, angleKey, label) => {
    const src = folder ? folder[angleKey] : null;
    if (src) {
      return `<div class="pr-slot"><img src="${src}" alt="${label}" /></div>`;
    }
    return `<div class="pr-slot"><strong>${label}</strong><br/>Belum ada foto</div>`;
  };

  const photoSectionHTML = `
    <div class="pr-photo-grid">
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Depan (Front)</div>
        <div class="pr-slots-2">
          ${renderPhotoSlot(beforeFolder, 'front', 'Before')}
          ${renderPhotoSlot(afterFolder, 'front', 'After')}
        </div>
      </div>
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Samping (Side)</div>
        <div class="pr-slots-2">
          ${renderPhotoSlot(beforeFolder, 'side', 'Before')}
          ${renderPhotoSlot(afterFolder, 'side', 'After')}
        </div>
      </div>
      <div class="pr-photo-card">
        <div class="pr-photo-angle">Sisi Belakang (Back)</div>
        <div class="pr-slots-2">
          ${renderPhotoSlot(beforeFolder, 'back', 'Before')}
          ${renderPhotoSlot(afterFolder, 'back', 'After')}
        </div>
      </div>
    </div>
  `;

  const rowsHTML = ordered.length > 0
    ? ordered.map(s => `
        <tr>
          <td style="width:48px;"><strong>#${s.sessionNumber}</strong></td>
          <td style="width:82px;">${s.date}</td>
          <td style="width:95px;">${s.focus}</td>
          <td style="width:58px;">${parseFloat(s.weight).toFixed(1)} kg</td>
          <td style="width:76px;">${s.totalSets || 0} set / ${Number(s.totalVolume || 0).toLocaleString('id-ID')} kg</td>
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
        <h1>Laporan Perkembangan ${isPT ? 'Klien Personal Training' : 'Latihan Pribadi'}</h1>
        <p>Periode: ${dateRange} • Dicetak ${TODAY_ISO}</p>
      </div>
    </div>

    <div class="pr-meta-grid">
      <div class="pr-box">
        <div class="pr-box-label">Nama</div>
        <div class="pr-box-val">${entity.name}</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">Usia &amp; Tinggi</div>
        <div class="pr-box-val">${entity.age} thn • ${entity.height} cm</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">Target Utama</div>
        <div class="pr-box-val">${entity.goalText || 'Kebugaran & Penguatan'}</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">Coach</div>
        <div class="pr-box-val">${appState.coach.name || 'TJEN'}</div>
      </div>
    </div>

    <div class="pr-sec-title">1. Ringkasan Transformasi (Awal vs Akhir)</div>
    <div class="pr-kpi-row">
      <div class="pr-box">
        <div class="pr-box-label">Berat Awal</div>
        <div class="pr-kpi-num">${startW.toFixed(1)} kg</div>
        <div class="pr-box-label">Baseline</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">Berat Terkini</div>
        <div class="pr-kpi-num">${curW.toFixed(1)} kg</div>
        <div class="pr-box-label">Sesi terakhir</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">Perubahan BB</div>
        <div class="pr-kpi-num">${signW}${diffW.toFixed(1)} kg</div>
        <div class="pr-box-label">Kumulatif</div>
      </div>
      <div class="pr-box">
        <div class="pr-box-label">BMI &amp; Progres</div>
        <div class="pr-kpi-num">${startBmi} → ${curBmi}</div>
        <div class="pr-box-label">${isPT ? `${usedSessions} / ${totalQuota} Sesi` : `${usedSessions} Sesi`}</div>
      </div>
    </div>

    <div class="pr-sec-title">2. Dokumentasi Visual Postur (Before vs After — 3 Sisi)</div>
    ${photoSectionHTML}

    <div class="pr-sec-title">3. Rekap Perjalanan Sesi</div>
    <table class="pr-table">
      <thead>
        <tr>
          <th>Sesi</th>
          <th>Tanggal</th>
          <th>Fokus</th>
          <th>BB</th>
          <th>Volume</th>
          <th>Catatan &amp; Evaluasi</th>
        </tr>
      </thead>
      <tbody>${rowsHTML}</tbody>
    </table>

    <div class="pr-sec-title">4. Penutup &amp; Rekomendasi Lanjutan</div>
    <div class="pr-closing">
      <strong>Rekomendasi:</strong> Pertahankan konsistensi latihan sesuai jadwal, tingkatkan beban secara bertahap dengan teknik aman, dan penuhi target asupan protein harian untuk mendukung pemulihan serta hasil jangka panjang.
    </div>
  `;

  window.print();
}
