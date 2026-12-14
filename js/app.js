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

    ctx.fillStyle = '#0b0f19';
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
  appState.appMode = mode;
  const btnPers = document.getElementById('mode-btn-personal');
  const btnPt = document.getElementById('mode-btn-pt');
  const ptCard = document.getElementById('pt-client-header-card');
  const persCards = document.getElementById('personal-summary-cards');
  const ptBlueprint = document.getElementById('pt-blueprint-section');
  const persChart = document.getElementById('personal-chart-section');

  if (mode === 'pt') {
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 shadow-sm transition';
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (ptCard) ptCard.classList.remove('hidden');
    if (persCards) persCards.classList.add('hidden');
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
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 shadow-sm transition';
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (ptCard) ptCard.classList.add('hidden');
    if (persCards) persCards.classList.remove('hidden');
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
      btnEl.className = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/25 transition';
    } else {
      viewEl.classList.add('hidden');
      btnEl.className = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition';
    }
  });

  if (tabName === 'log') {
    if (appState.appMode === 'pt') renderPTBlueprintGrid();
    else renderPersonalWeightChart();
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
          class="rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 p-2.5 text-center transition flex flex-col items-center justify-center min-h-[68px] group">
          <div class="text-xs font-extrabold text-rose-500 dark:text-rose-400">#${i}</div>
          <div class="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate w-full mt-0.5">${ses.focus}</div>
          <div class="text-[9px] text-slate-400">${ses.date.slice(5)} • ${ses.weight}kg</div>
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

let clientModalMode = 'create';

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
    const newClient = {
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
      photoFolders: createInitialPhotoFolders(weight),
      draft: createDefaultDraft(weight)
    };
    appState.clients.push(newClient);
    appState.activeClientId = newId;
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
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
  const textColor = isDark ? '#94A3B8' : '#64748B';
  const lineColor = '#F43F5E';

  const width = 800, height = 175, padL = 48, padR = 24, padT
