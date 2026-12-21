/* =========================================================================
   TJEN — COACHING & GYM JOURNAL | APPLICATION CONTROLLER (js/app.js)
   ========================================================================= */

let currentActiveTab = 'log';
let guideLevelFilter = 'ALL';
let guideFocusFilter = 'ALL';
let compareAngle = 'front';
let modalSelectedGuideId = null;
let clientFormMode = 'create';
let editingSessionContext = null;

document.addEventListener('DOMContentLoaded', () => {
  APP_STATE = loadAppState();

  applyThemeUI(APP_STATE.theme || 'dark');
  renderBrandAssets();
  syncHeaderCoachLabel();
  populateGoalSelectOptions();
  populateGuideFocusPills();
  populateExerciseDatalist();

  if (APP_STATE.security.lockOnStartup) {
    showLockScreen(true);
  } else {
    showLockScreen(false);
    refreshEntireAppUI();
  }

  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
});

function refreshIcons() {
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

/* =========================================================================
   BRANDING, THEME & LOCK SCREEN
   ========================================================================= */

function renderBrandAssets() {
  const faviconEl = document.getElementById('app-favicon');
  const appleIconEl = document.getElementById('app-apple-icon');
  if (faviconEl) faviconEl.href = TJEN_BRAND_ICON_DATA_URL;
  if (appleIconEl) appleIconEl.href = TJEN_BRAND_ICON_DATA_URL;

  const headerLogo = document.getElementById('header-logo-container');
  if (headerLogo) {
    headerLogo.innerHTML = `
      <img src="${TJEN_BRAND_ICON_DATA_URL}" alt="TJEN Logo"
        class="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border border-slate-700/70 shadow-sm" />
    `;
  }

  const lockLogo = document.getElementById('lock-logo-container');
  if (lockLogo) {
    lockLogo.innerHTML = `
      <img src="${TJEN_BRAND_ICON_DATA_URL}" alt="TJEN Logo"
        class="w-16 h-16 rounded-2xl object-cover border border-slate-700 shadow-lg" />
    `;
  }
}

function setTheme(themeName) {
  APP_STATE.theme = themeName === 'light' ? 'light' : 'dark';
  applyThemeUI(APP_STATE.theme);
  saveAppState();
  if (currentActiveTab === 'log' && APP_STATE.activeMode === 'personal') {
    renderPersonalWeightChart();
  }
}

function applyThemeUI(themeName) {
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const btnLight = document.getElementById('btn-theme-light');
  const btnDark = document.getElementById('btn-theme-dark');

  if (themeName === 'light') {
    htmlEl.classList.remove('dark');
    bodyEl.classList.remove('bg-arch-dark', 'text-slate-100');
    bodyEl.classList.add('bg-arch-light', 'text-slate-900');
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-slate-900 shadow-sm transition';
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 transition';
  } else {
    htmlEl.classList.add('dark');
    bodyEl.classList.remove('bg-arch-light', 'text-slate-900');
    bodyEl.classList.add('bg-arch-dark', 'text-slate-100');
    if (btnDark) btnDark.className = 'flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-obsidian-800 text-white shadow-sm transition';
    if (btnLight) btnLight.className = 'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white transition';
  }
}

function syncHeaderCoachLabel() {
  const coachName = APP_STATE.security.coachName || 'TJEN';
  const headerCoachEl = document.getElementById('header-coach-name');
  const lockGreetingEl = document.getElementById('lock-coach-greeting');
  const secQuestionLabel = document.getElementById('lock-security-question-label');

  if (headerCoachEl) headerCoachEl.textContent = coachName;
  if (lockGreetingEl) lockGreetingEl.textContent = `Halo, ${coachName}`;
  if (secQuestionLabel) {
    secQuestionLabel.textContent = `Pertanyaan: ${APP_STATE.security.securityQuestion || 'Nama panggilan / kode rahasia?'}`;
  }
}

function showLockScreen(show) {
  const lockEl = document.getElementById('lock-screen');
  const shellEl = document.getElementById('app-shell');
  if (!lockEl || !shellEl) return;

  if (show) {
    toggleLockRecoveryMode(false);
    const inputEl = document.getElementById('unlock-credential-input');
    if (inputEl) inputEl.value = '';
    lockEl.classList.remove('hidden');
    shellEl.classList.add('blur-sm', 'pointer-events-none', 'select-none');
    setTimeout(() => inputEl && inputEl.focus(), 50);
  } else {
    lockEl.classList.add('hidden');
    shellEl.classList.remove('blur-sm', 'pointer-events-none', 'select-none');
  }
  refreshIcons();
}

function lockApplication() {
  showLockScreen(true);
  showToast('Jurnal dikunci.', 'info');
}

function handleUnlockSubmit(event) {
  event.preventDefault();
  const inputEl = document.getElementById('unlock-credential-input');
  const val = (inputEl ? inputEl.value : '').trim();
  const sec = APP_STATE.security;

  if (!val) return;
  if (val === sec.password || val === sec.pin) {
    showLockScreen(false);
    refreshEntireAppUI();
    showToast(`Selamat datang kembali, ${sec.coachName || 'TJEN'}!`, 'success');
  } else {
    showToast('Password atau PIN salah. Silakan coba lagi.', 'error');
    if (inputEl) {
      inputEl.select();
    }
  }
}

function toggleLockRecoveryMode(isRecovery) {
  const unlockForm = document.getElementById('unlock-form');
  const recoveryForm = document.getElementById('lock-recovery-form');
  if (!unlockForm || !recoveryForm) return;

  if (isRecovery) {
    unlockForm.classList.add('hidden');
    recoveryForm.classList.remove('hidden');
    switchLockRecoveryMethod();
  } else {
    unlockForm.classList.remove('hidden');
    recoveryForm.classList.add('hidden');
  }
  refreshIcons();
}

function switchLockRecoveryMethod() {
  const method = document.getElementById('recovery-method-select')?.value || 'question';
  const qBox = document.getElementById('recovery-question-box');
  const eBox = document.getElementById('recovery-email-box');
  if (!qBox || !eBox) return;

  if (method === 'email') {
    qBox.classList.add('hidden');
    eBox.classList.remove('hidden');
  } else {
    qBox.classList.remove('hidden');
    eBox.classList.add('hidden');
  }
}

function handleLockRecoverySubmit(event) {
  event.preventDefault();
  const method = document.getElementById('recovery-method-select')?.value || 'question';
  const newPass = (document.getElementById('lock-new-pass-input')?.value || '').trim();
  const newPin = (document.getElementById('lock-new-pin-input')?.value || '').trim();
  const sec = APP_STATE.security;

  if (newPass.length < 4) {
    showToast('Password baru minimal 4 karakter.', 'error');
    return;
  }
  if (!/^\d{4,6}$/.test(newPin)) {
    showToast('PIN baru harus berupa 4–6 digit angka.', 'error');
    return;
  }

  let verified = false;
  if (method === 'question') {
    const ans = (document.getElementById('lock-security-answer-input')?.value || '').trim().toLowerCase();
    const expected = (sec.securityAnswer || '').trim().toLowerCase();
    if (ans && expected && ans === expected) {
      verified = true;
    } else {
      showToast('Jawaban pertanyaan keamanan tidak cocok.', 'error');
    }
  } else {
    const email = (document.getElementById('lock-recovery-email-input')?.value || '').trim().toLowerCase();
    const code = (document.getElementById('lock-recovery-code-input')?.value || '').trim().toUpperCase();
    const expectedEmail = (sec.recoveryEmail || '').trim().toLowerCase();
    const expectedCode = (sec.recoveryCode || '').trim().toUpperCase();
    if (email === expectedEmail && code === expectedCode) {
      verified = true;
    } else {
      showToast('Email pemulihan atau Kode Darurat tidak sesuai.', 'error');
    }
  }

  if (!verified) return;

  sec.password = newPass;
  sec.pin = newPin;
  saveAppState();

  document.getElementById('lock-security-answer-input').value = '';
  document.getElementById('lock-recovery-email-input').value = '';
  document.getElementById('lock-recovery-code-input').value = '';
  document.getElementById('lock-new-pass-input').value = '';
  document.getElementById('lock-new-pin-input').value = '';

  showLockScreen(false);
  refreshEntireAppUI();
  showToast('Password & PIN berhasil diperbarui. Jurnal terbuka!', 'success');
}

function toggleInputVisibility(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.type = el.type === 'password' ? 'text' : 'password';
}

/* =========================================================================
   MODE SWITCHING & MAIN UI REFRESH
   ========================================================================= */

function switchAppMode(mode) {
  if (mode !== 'personal' && mode !== 'pt') return;
  if (editingSessionContext) {
    editingSessionContext = null;
  }
  APP_STATE.activeMode = mode;
  saveAppState();
  refreshEntireAppUI();
  showToast(mode === 'personal' ? 'Beralih ke Mode Pribadi.' : 'Beralih ke Mode Klien PT.', 'info');
}

function refreshEntireAppUI() {
  const isPersonal = APP_STATE.activeMode === 'personal';
  const entity = getActiveEntity();

  const btnPersonal = document.getElementById('mode-btn-personal');
  const btnPT = document.getElementById('mode-btn-pt');
  const ptLabel = document.getElementById('mode-pt-btn-label');
  const ptClients = APP_STATE.ptClients || [];

  if (ptLabel) {
    const activeClient = getActivePTClient();
    const quota = activeClient ? activeClient.sessionQuota : 10;
    ptLabel.textContent = `Mode Klien PT (${quota} Sesi)`;
  }

  if (btnPersonal && btnPT) {
    if (isPersonal) {
      btnPersonal.className = 'min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 shadow-sm transition';
      btnPT.className = 'min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    } else {
      btnPT.className = 'min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 shadow-sm transition';
      btnPersonal.className = 'min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    }
  }

  const ptHeaderCard = document.getElementById('pt-client-header-card');
  const personalSummaryCards = document.getElementById('personal-summary-cards');
  const personalPrintBar = document.getElementById('personal-print-bar');
  const ptBlueprintSection = document.getElementById('pt-blueprint-section');
  const personalChartSection = document.getElementById('personal-chart-section');

  if (isPersonal) {
    ptHeaderCard?.classList.add('hidden');
    personalSummaryCards?.classList.remove('hidden');
    personalSummaryCards?.classList.add('grid');
    personalPrintBar?.classList.remove('hidden');
    personalPrintBar?.classList.add('flex');
    ptBlueprintSection?.classList.add('hidden');
    personalChartSection?.classList.remove('hidden');
    renderPersonalSummaryCards();
  } else {
    ptHeaderCard?.classList.remove('hidden');
    personalSummaryCards?.classList.add('hidden');
    personalSummaryCards?.classList.remove('grid');
    personalPrintBar?.classList.add('hidden');
    personalPrintBar?.classList.remove('flex');
    ptBlueprintSection?.classList.remove('hidden');
    personalChartSection?.classList.add('hidden');
    renderPTClientHeaderAndQuota(ptClients);
  }

  const tabGalleryLabel = document.getElementById('tab-gallery-label');
  const logHeading = document.getElementById('log-form-heading');
  const logSubheading = document.getElementById('log-form-subheading');
  const logNotesLabel = document.getElementById('log-notes-label');
  const logSaveBtnText = document.getElementById('log-save-btn-text');
  const galleryHeading = document.getElementById('gallery-heading');
  const compareHeading = document.getElementById('compare-heading');
  const historyHeading = document.getElementById('history-heading');

  if (isPersonal) {
    if (tabGalleryLabel) tabGalleryLabel.textContent = 'Gallery Pribadi';
    if (logHeading) logHeading.textContent = 'Input Sesi Latihan Pribadi';
    if (logSubheading) logSubheading.textContent = 'Catat berat badan, beban (kg), reps & evaluasi latihan harian Anda.';
    if (logNotesLabel) logNotesLabel.textContent = 'Catatan Latihan & Evaluasi Pribadi';
    if (logSaveBtnText) logSaveBtnText.textContent = 'Simpan Sesi Latihan';
    if (galleryHeading) galleryHeading.textContent = 'Folder Gallery Progress Pribadi (3 Sisi Potret)';
    if (compareHeading) compareHeading.textContent = 'Evaluasi Transformasi Pribadi: Before vs After';
    if (historyHeading) historyHeading.textContent = 'Folder Riwayat Sesi Latihan Pribadi';
  } else {
    const quota = entity ? entity.sessionQuota : 10;
    const clientName = entity ? entity.name : 'Klien';
    if (tabGalleryLabel) tabGalleryLabel.textContent = `Gallery (1–${quota})`;
    if (logHeading) logHeading.textContent = 'Input Sesi Pertemuan PT';
    if (logSubheading) logSubheading.textContent = `Catat evaluasi pertemuan & latihan untuk ${clientName}.`;
    if (logNotesLabel) logNotesLabel.textContent = 'Evaluasi Postur & Catatan Coach';
    if (logSaveBtnText) logSaveBtnText.textContent = 'Simpan Sesi Pertemuan PT';
    if (galleryHeading) galleryHeading.textContent = `Folder Gallery Progress ${clientName} (3 Sisi Potret)`;
    if (compareHeading) compareHeading.textContent = `Evaluasi Transformasi ${clientName}: Before vs After (${quota} Sesi)`;
    if (historyHeading) historyHeading.textContent = `Folder Riwayat Sesi Pertemuan PT — ${clientName}`;
  }

  syncLogFormFromActiveEntity();
  renderGymPlanPlannerPanel();
  renderEditSessionBanner();
  switchTab(currentActiveTab, true);
  refreshIcons();
}

/* =========================================================================
   PT CLIENT MANAGEMENT & QUOTA
   ========================================================================= */

function renderPTClientHeaderAndQuota(ptClients) {
  const selectEl = document.getElementById('pt-client-select');
  const client = getActivePTClient();

  if (selectEl) {
    selectEl.innerHTML = ptClients.map(c =>
      `<option value="${escapeHtml(c.id)}" ${client && c.id === client.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
    ).join('');
  }

  if (!client) return;

  const totalQuota = Math.max(1, Number(client.sessionQuota) || 10);
  const completedCount = (client.sessions || []).length;
  const remaining = Math.max(0, totalQuota - completedCount);
  const pct = Math.min(100, Math.round((completedCount / totalQuota) * 100));

  document.getElementById('pt-quota-title').textContent = `Kuota Paket PT (${totalQuota}x Pertemuan)`;
  document.getElementById('pt-quota-fraction').textContent = `${completedCount} / ${totalQuota} Sesi`;
  document.getElementById('pt-quota-progress-bar').style.width = `${pct}%`;
  document.getElementById('pt-quota-initial-label').textContent = `Paket aktif: ${totalQuota}x pertemuan`;

  const remEl = document.getElementById('pt-quota-remaining-label');
  if (remEl) {
    remEl.textContent = remaining > 0 ? `Sisa ${remaining}x` : 'Kuota habis (perpanjang)';
    remEl.className = remaining > 0
      ? 'font-semibold text-emerald-500 dark:text-emerald-400'
      : 'font-bold text-rose-500 dark:text-rose-400';
  }

  document.getElementById('pt-stat-age-height').textContent = `${client.age} thn • ${client.height} cm`;
  document.getElementById('pt-stat-start-weight').textContent = `${Number(client.startWeight || 0).toFixed(1)} kg`;
  document.getElementById('pt-stat-goal').textContent = client.goal || '-';
  document.getElementById('pt-stat-email').textContent = client.email || '-';

  document.getElementById('pt-blueprint-title').textContent = `Peta Pertemuan Paket PT (${totalQuota} Sesi)`;
  document.getElementById('pt-blueprint-subtitle').textContent =
    `Ringkasan kuota pertemuan paket ${totalQuota}x untuk ${client.name}. Klik kartu sesi terisi untuk membuka rincian di Riwayat Sesi.`;
  document.getElementById('pt-blueprint-badge').textContent = `${totalQuota}-Session Blueprint`;

  const gridEl = document.getElementById('pt-blueprint-grid');
  if (gridEl) {
    const sessionMap = {};
    (client.sessions || []).forEach(s => {
      sessionMap[Number(s.sessionNumber)] = s;
    });

    let cardsHtml = '';
    for (let i = 1; i <= totalQuota; i++) {
      const s = sessionMap[i];
      if (s) {
        cardsHtml += `
          <button type="button" onclick="jumpToHistorySession(${i})"
            class="text-left rounded-xl p-3 border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/15 transition group min-w-0">
            <div class="flex items-center justify-between text-xs font-extrabold text-rose-400">
              <span>#${i}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 truncate max-w-[90px]">${escapeHtml(s.focus || 'SESI')}</span>
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-300 mt-1.5 font-medium truncate">
              ${escapeHtml(formatShortDate(s.date))} • ${Number(s.weight || 0).toFixed(1)} kg
            </div>
          </button>
        `;
      } else {
        cardsHtml += `
          <div class="rounded-xl p-3 border border-slate-200 dark:border-slate-800/90 bg-slate-50/70 dark:bg-obsidian-900/50 opacity-75 min-w-0">
            <div class="flex items-center justify-between text-xs font-bold text-slate-400">
              <span>#${i}</span>
              <span class="text-[10px]">Kosong</span>
            </div>
            <div class="text-[11px] text-slate-400 mt-1.5">Belum tercatat</div>
          </div>
        `;
      }
    }
    gridEl.innerHTML = cardsHtml;
  }
}

function selectPTClient(clientId) {
  if (!clientId) return;
  editingSessionContext = null;
  APP_STATE.activePTClientId = clientId;
  saveAppState();
  refreshEntireAppUI();
  const c = getActivePTClient();
  if (c) showToast(`Klien aktif: ${c.name}`, 'info');
}

function openQuotaModal() {
  const client = getActivePTClient();
  if (!client) return;

  const totalQuota = Math.max(1, Number(client.sessionQuota) || 10);
  const used = (client.sessions || []).length;
  const remaining = Math.max(0, totalQuota - used);

  document.getElementById('quota-modal-client-name').textContent = `Klien: ${client.name} (${client.email || '-'})`;
  document.getElementById('qm-total-quota').textContent = `${totalQuota} Sesi`;
  document.getElementById('qm-used-quota').textContent = `${used} Sesi`;
  document.getElementById('qm-remaining-quota').textContent = `${remaining} Sesi`;
  document.getElementById('qm-add-input').value = '4';
  document.getElementById('qm-set-total-input').value = String(totalQuota);

  document.getElementById('quota-modal').classList.remove('hidden');
  refreshIcons();
}

function closeQuotaModal() {
  document.getElementById('quota-modal')?.classList.add('hidden');
}

function quickAddClientQuota(delta) {
  const client = getActivePTClient();
  if (!client) return;
  const addNum = Math.max(1, parseInt(delta, 10) || 1);
  client.sessionQuota = Math.max(1, (Number(client.sessionQuota) || 10) + addNum);
  ensureClientPhotoFolders(client);
  saveAppState();
  openQuotaModal();
  refreshEntireAppUI();
  showToast(`Kuota ${client.name} ditambah +${addNum} sesi (Total: ${client.sessionQuota} sesi).`, 'success');
}

function addClientQuotaManual() {
  const val = parseInt(document.getElementById('qm-add-input')?.value, 10);
  if (!val || val < 1) {
    showToast('Masukkan jumlah tambahan sesi minimal 1.', 'error');
    return;
  }
  quickAddClientQuota(val);
}

function overrideClientTotalQuota() {
  const client = getActivePTClient();
  if (!client) return;
  const newTotal = parseInt(document.getElementById('qm-set-total-input')?.value, 10);
  const used = (client.sessions || []).length;

  if (!newTotal || newTotal < 1) {
    showToast('Total kuota minimal 1 sesi.', 'error');
    return;
  }
  if (newTotal < used) {
    showToast(`Total kuota tidak boleh kurang dari jumlah sesi yang sudah tercatat (${used} sesi).`, 'error');
    return;
  }

  client.sessionQuota = newTotal;
  ensureClientPhotoFolders(client);
  saveAppState();
  openQuotaModal();
  refreshEntireAppUI();
  showToast(`Total kuota paket ${client.name} ditetapkan menjadi ${newTotal} sesi.`, 'success');
}

function openClientFormModal(mode) {
  clientFormMode = mode === 'edit' ? 'edit' : 'create';
  const modal = document.getElementById('client-form-modal');
  const titleEl = document.getElementById('client-modal-title');
  const delBtn = document.getElementById('cf-delete-btn');

  if (clientFormMode === 'edit') {
    const client = getActivePTClient();
    if (!client) return;
    titleEl.textContent = `Edit Profil Klien — ${client.name}`;
    document.getElementById('cf-name').value = client.name || '';
    document.getElementById('cf-gender').value = client.gender || 'female';
    document.getElementById('cf-age').value = client.age || 25;
    document.getElementById('cf-height').value = client.height || 155;
    document.getElementById('cf-weight').value = client.startWeight || 48;
    document.getElementById('cf-goal').value = client.goal || '';
    document.getElementById('cf-quota').value = client.sessionQuota || 10;
    document.getElementById('cf-email').value = client.email || '';
    delBtn.classList.toggle('hidden', (APP_STATE.ptClients || []).length <= 1);
  } else {
    titleEl.textContent = 'Tambah Klien PT Baru';
    document.getElementById('cf-name').value = '';
    document.getElementById('cf-gender').value = 'female';
    document.getElementById('cf-age').value = '25';
    document.getElementById('cf-height').value = '160';
    document.getElementById('cf-weight').value = '55.0';
    document.getElementById('cf-goal').value = 'Weight Loss & Penguatan Tubuh';
    document.getElementById('cf-quota').value = '10';
    document.getElementById('cf-email').value = '';
    delBtn.classList.add('hidden');
  }

  modal.classList.remove('hidden');
  refreshIcons();
}

function closeClientFormModal() {
  document.getElementById('client-form-modal')?.classList.add('hidden');
}

function saveClientFormSubmit(event) {
  event.preventDefault();
  const name = (document.getElementById('cf-name')?.value || '').trim();
  const gender = document.getElementById('cf-gender')?.value || 'female';
  const age = Math.max(12, parseInt(document.getElementById('cf-age')?.value, 10) || 25);
  const height = Math.max(100, parseInt(document.getElementById('cf-height')?.value, 10) || 160);
  const startWeight = Math.max(25, parseFloat(document.getElementById('cf-weight')?.value) || 50);
  const goal = (document.getElementById('cf-goal')?.value || '').trim() || 'Fitness & Strength';
  const quota = Math.max(1, parseInt(document.getElementById('cf-quota')?.value, 10) || 10);
  const email = (document.getElementById('cf-email')?.value || '').trim();

  if (!name) {
    showToast('Nama klien wajib diisi.', 'error');
    return;
  }

  if (clientFormMode === 'edit') {
    const client = getActivePTClient();
    if (!client) return;
    const used = (client.sessions || []).length;
    if (quota < used) {
      showToast(`Kuota tidak boleh kurang dari sesi tercatat (${used}).`, 'error');
      return;
    }
    client.name = name;
    client.gender = gender;
    client.age = age;
    client.height = height;
    client.startWeight = startWeight;
    if (!client.sessions || client.sessions.length === 0) {
      client.currentWeight = startWeight;
    }
    client.goal = goal;
    client.sessionQuota = quota;
    client.email = email;
    ensureClientPhotoFolders(client);
    saveAppState();
    closeClientFormModal();
    refreshEntireAppUI();
    showToast(`Profil klien "${name}" diperbarui.`, 'success');
  } else {
    const newClient = createEmptyPTClient({
      id: 'client-' + Date.now(),
      name,
      gender,
      age,
      height,
      startWeight,
      currentWeight: startWeight,
      goal,
      email,
      sessionQuota: quota
    });
    APP_STATE.ptClients.push(newClient);
    APP_STATE.activePTClientId = newClient.id;
    APP_STATE.activeMode = 'pt';
    editingSessionContext = null;
    saveAppState();
    closeClientFormModal();
    refreshEntireAppUI();
    showToast(`Klien baru "${name}" (${quota} sesi) ditambahkan!`, 'success');
  }
}

function deleteActivePTClient() {
  if ((APP_STATE.ptClients || []).length <= 1) {
    showToast('Minimal harus ada 1 klien PT tersisa.', 'error');
    return;
  }
  const active = getActivePTClient();
  if (!active) return;
  if (!confirm(`Hapus klien "${active.name}" beserta seluruh riwayat dan foto sesinya?`)) return;

  APP_STATE.ptClients = APP_STATE.ptClients.filter(c => c.id !== active.id);
  APP_STATE.activePTClientId = APP_STATE.ptClients[0].id;
  editingSessionContext = null;
  saveAppState();
  closeClientFormModal();
  refreshEntireAppUI();
  showToast(`Klien "${active.name}" telah dihapus.`, 'info');
}

function copyAndPreviewClientAccess() {
  const client = getActivePTClient();
  if (!client) return;
  const used = (client.sessions || []).length;
  const total = Math.max(1, Number(client.sessionQuota) || 10);
  const rem = Math.max(0, total - used);

  const summaryText = [
    `TJEN — COACHING & GYM JOURNAL`,
    `Coach: ${APP_STATE.security.coachName || 'TJEN'}`,
    `Klien: ${client.name}`,
    `Email: ${client.email || '-'}`,
    `Profil: ${client.age} thn • ${client.height} cm • BB Awal ${Number(client.startWeight).toFixed(1)} kg → Terkini ${Number(client.currentWeight).toFixed(1)} kg`,
    `Target: ${client.goal}`,
    `Kuota Paket PT: ${used}/${total} Sesi terpakai (Sisa ${rem}x)`
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summaryText).catch(() => {});
  }

  const box = document.getElementById('client-share-text-box');
  if (box) box.textContent = summaryText;
  document.getElementById('client-share-modal')?.classList.remove('hidden');
  refreshIcons();
}

function closeClientShareModal() {
  document.getElementById('client-share-modal')?.classList.add('hidden');
}

/* =========================================================================
   PERSONAL MODE SUMMARY & WEIGHT SVG CHART
   ========================================================================= */

function renderPersonalSummaryCards() {
  const p = APP_STATE.personalProfile;
  if (!p) return;

  const sessions = p.sessions || [];
  const currentW = Number(p.currentWeight || p.startWeight || 59.3);
  const startW = Number(p.startWeight || currentW);
  const targetW = Number(p.targetWeight || currentW);
  const diff = Number((currentW - startW).toFixed(1));
  const heightM = Math.max(1.0, (Number(p.height) || 162) / 100);
  const bmi = Number((currentW / (heightM * heightM)).toFixed(1));

  let bmiLabel = 'Normal';
  let bmiClass = 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  if (bmi < 18.5) {
    bmiLabel = 'Underweight';
    bmiClass = 'bg-sky-500/15 text-sky-400 border border-sky-500/30';
  } else if (bmi >= 25 && bmi < 30) {
    bmiLabel = 'Overweight';
    bmiClass = 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
  } else if (bmi >= 30) {
    bmiLabel = 'Obesitas';
    bmiClass = 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
  }

  const genderOffset = p.gender === 'male' ? 5 : -161;
  const bmr = Math.round(10 * currentW + 6.25 * (Number(p.height) || 162) - 5 * (Number(p.age) || 41) + genderOffset);
  const tdee = Math.round(bmr * 1.45);
  const goalMeta = GOAL_TARGETS[p.goal] || GOAL_TARGETS['Body Recomposition'];
  const targetKcal = Math.max(1200, tdee + goalMeta.kcalDelta);
  const proteinGrams = Math.round(currentW * goalMeta.proteinPerKg);

  document.getElementById('pers-current-weight').textContent = currentW.toFixed(1);
  document.getElementById('pers-start-weight').textContent = `${startW.toFixed(1)} kg`;
  document.getElementById('pers-target-weight').textContent = `${targetW.toFixed(1)} kg`;

  const badgeEl = document.getElementById('pers-weight-badge');
  if (badgeEl) {
    if (sessions.length === 0) {
      badgeEl.textContent = 'Baseline awal tercatat';
      badgeEl.className = 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-obsidian-800 text-slate-400 font-medium';
    } else if (diff < 0) {
      badgeEl.textContent = `${diff.toFixed(1)} kg dari awal`;
      badgeEl.className = 'px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-semibold';
    } else if (diff > 0) {
      badgeEl.textContent = `+${diff.toFixed(1)} kg dari awal`;
      badgeEl.className = 'px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-semibold';
    } else {
      badgeEl.textContent = 'Stabil (0.0 kg)';
      badgeEl.className = 'px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 font-semibold';
    }
  }

  document.getElementById('pers-total-sessions').textContent = String(sessions.length);
  document.getElementById('pers-age-gender').textContent = `${p.age} thn • ${p.gender === 'male' ? 'Laki-laki' : 'Perempuan'}`;

  document.getElementById('pers-bmi-score').textContent = bmi.toFixed(1);
  const bmiBadge = document.getElementById('pers-bmi-badge');
  if (bmiBadge) {
    bmiBadge.textContent = bmiLabel;
    bmiBadge.className = `px-2.5 py-0.5 rounded-full text-[11px] font-bold ${bmiClass}`;
  }

  const inlineH = document.getElementById('pers-inline-height');
  const inlineA = document.getElementById('pers-inline-age');
  if (inlineH) inlineH.value = p.height || 162;
  if (inlineA) inlineA.value = p.age || 41;

  document.getElementById('pers-daily-kcal').textContent = `${targetKcal.toLocaleString('id-ID')} kkal`;
  document.getElementById('pers-daily-protein').textContent = `Protein: ${proteinGrams}g / hari`;
  document.getElementById('pers-goal-label').textContent = p.goal || 'Body Recomposition';
  document.getElementById('pers-rep-range').textContent = goalMeta.repRange;

  renderPersonalWeightChart();
}

function handlePersonalInlineEdit() {
  const p = APP_STATE.personalProfile;
  if (!p) return;
  const h = parseInt(document.getElementById('pers-inline-height')?.value, 10);
  const a = parseInt(document.getElementById('pers-inline-age')?.value, 10);
  if (h >= 100 && h <= 230) p.height = h;
  if (a >= 12 && a <= 99) p.age = a;
  saveAppState();
  renderPersonalSummaryCards();
}

function renderPersonalWeightChart() {
  const svg = document.getElementById('weight-svg-chart');
  const emptyEl = document.getElementById('weight-chart-empty');
  if (!svg || !emptyEl) return;

  const sessions = ((APP_STATE.personalProfile && APP_STATE.personalProfile.sessions) || []).slice(-12);
  if (sessions.length === 0) {
    svg.innerHTML = '';
    svg.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  svg.classList.remove('hidden');
  emptyEl.classList.add('hidden');

  const weights = sessions.map(s => Number(s.weight) || 0);
  const minW = Math.floor(Math.min(...weights) - 1);
  const maxW = Math.ceil(Math.max(...weights) + 1);
  const spanW = Math.max(1, maxW - minW);

  const width = 800;
  const height = 180;
  const padL = 44;
  const padR = 24;
  const padT = 20;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const labelColor = isDark ? '#94a3b8' : '#64748b';
  const strokeColor = '#f43f5e';

  const coords = sessions.map((s, idx) => {
    const x = sessions.length === 1
      ? padL + plotW / 2
      : padL + (idx / (sessions.length - 1)) * plotW;
    const y = padT + plotH - ((Number(s.weight) - minW) / spanW) * plotH;
    return { x, y, w: Number(s.weight), label: formatShortDate(s.date) };
  });

  let html = '';
  for (let i = 0; i <= 4; i++) {
    const yVal = padT + (i / 4) * plotH;
    const wTick = (maxW - (i / 4) * spanW).toFixed(1);
    html += `<line x1="${padL}" y1="${yVal}" x2="${width - padR}" y2="${yVal}" stroke="${gridColor}" stroke-dasharray="4 4" />`;
    html += `<text x="${padL - 8}" y="${yVal + 4}" text-anchor="end" fill="${labelColor}" font-size="10">${wTick}</text>`;
  }

  if (coords.length > 1) {
    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    html += `<path d="${areaD}" fill="rgba(244, 63, 94, 0.14)" />`;
    html += `<path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  coords.forEach(c => {
    html += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#f43f5e" stroke="#fff" stroke-width="1.5" />`;
    html += `<text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" fill="${labelColor}" font-size="10" font-weight="bold">${c.w.toFixed(1)}</text>`;
    html += `<text x="${c.x.toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" fill="${labelColor}" font-size="10">${escapeHtml(c.label)}</text>`;
  });

  svg.innerHTML = html;
}

/* =========================================================================
   TAB NAVIGATION
   ========================================================================= */

function switchTab(tabName, silent = false) {
  const validTabs = ['log', 'guides', 'gallery', 'compare', 'history'];
  if (!validTabs.includes(tabName)) tabName = 'log';
  currentActiveTab = tabName;

  validTabs.forEach(t => {
    const viewEl = document.getElementById(`view-${t}`);
    const btnEl = document.getElementById(`tab-btn-${t}`);
    if (viewEl) viewEl.classList.toggle('hidden', t !== tabName);
    if (btnEl) {
      if (t === tabName) {
        btnEl.className = 'shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/25 transition';
      } else {
        btnEl.className = 'shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition';
      }
    }
  });

  if (tabName === 'log') {
    if (APP_STATE.activeMode === 'personal') renderPersonalWeightChart();
    renderGymPlanPlannerPanel();
    renderEditSessionBanner();
  } else if (tabName === 'guides') {
    renderExerciseGuides();
  } else if (tabName === 'gallery') {
    renderPhotoGallery();
  } else if (tabName === 'compare') {
    renderBeforeAfterView();
  } else if (tabName === 'history') {
    renderSessionHistory();
  }

  if (!silent) refreshIcons();
}

/* =========================================================================
   GYM PLANNER (DAILY & WEEKLY PLAN SAVE, EXECUTE, DELETE)
   ========================================================================= */

function renderGymPlanPlannerPanel() {
  const panelEl = document.getElementById('gym-plan-planner-panel');
  if (!panelEl) return;

  const entity = getActiveEntity();
  if (!entity) return;
  if (!Array.isArray(entity.savedPlans)) entity.savedPlans = [];

  const plans = entity.savedPlans;
  const defaultDate = document.getElementById('log-date')?.value || entity.draft?.date || TODAY_ISO;
  const defaultFocus = document.getElementById('log-focus')?.value || entity.draft?.focus || 'FULL BODY';

  panelEl.innerHTML = `
    <div class="rounded-xl bg-slate-50 dark:bg-obsidian-900/80 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
            <i data-lucide="calendar-check-2" class="w-4 h-4 text-rose-500 shrink-0"></i>
            <span>Susun &amp; Eksekusi Gym Plan (Harian &amp; Mingguan)</span>
          </div>
          <p class="text-[11px] text-slate-400">Simpan susunan latihan dari form ke plan harian/mingguan, lalu eksekusi kapan saja ke form.</p>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 dark:bg-obsidian-800 text-slate-600 dark:text-slate-300 shrink-0">
          ${plans.length} Plan Tersimpan
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end">
        <div class="lg:col-span-4 min-w-0">
          <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nama Plan</label>
          <input id="gym-plan-title-input" type="text" placeholder="Contoh: ${escapeHtml(defaultFocus)} - Hari 1"
            class="w-full min-w-0 min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:border-rose-500" />
        </div>

        <div class="lg:col-span-2 min-w-0">
          <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Tipe Plan</label>
          <select id="gym-plan-scope-select" onchange="toggleGymPlanScheduleInputs()"
            class="w-full min-w-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:border-rose-500">
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
          </select>
        </div>

        <div id="gym-plan-day-wrap" class="hidden lg:col-span-2 min-w-0">
          <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Hari Mingguan</label>
          <select id="gym-plan-day-select"
            class="w-full min-w-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:border-rose-500">
            <option value="Senin">Senin</option>
            <option value="Selasa">Selasa</option>
            <option value="Rabu">Rabu</option>
            <option value="Kamis">Kamis</option>
            <option value="Jumat">Jumat</option>
            <option value="Sabtu">Sabtu</option>
            <option value="Minggu">Minggu</option>
          </select>
        </div>

        <div id="gym-plan-date-wrap" class="lg:col-span-2 min-w-0">
          <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Tanggal Target</label>
          <input id="gym-plan-date-input" type="date" value="${escapeHtml(defaultDate)}"
            class="w-full min-w-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:border-rose-500" />
        </div>

        <div class="lg:col-span-2">
          <button type="button" onclick="handleSaveGymPlanClick()"
            class="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition">
            <i data-lucide="bookmark-plus" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Simpan Plan</span>
          </button>
        </div>
      </div>

      ${plans.length === 0
        ? `<div class="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-3 text-center text-xs text-slate-400">
             Belum ada Gym Plan tersimpan. Susun gerakan di form lalu klik <strong>Simpan Plan</strong>.
           </div>`
        : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 pt-1">
             ${plans.map(plan => {
               const exCount = (plan.exercises || []).length;
               const badgeText = plan.scope === 'weekly'
                 ? `Mingguan • ${plan.dayLabel || 'Hari'}`
                 : `Harian • ${formatShortDate(plan.scheduledDate || TODAY_ISO)}`;
               return `
                 <div class="rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-2.5 min-w-0">
                   <div class="space-y-1 min-w-0">
                     <div class="flex items-center justify-between gap-2">
                       <span class="px-2 py-0.5 rounded text-[10px] font-bold ${plan.scope === 'weekly' ? 'bg-sky-500/15 text-sky-400' : 'bg-rose-500/15 text-rose-400'} truncate">
                         ${escapeHtml(badgeText)}
                       </span>
                       <span class="text-[10px] font-semibold text-slate-400 shrink-0">${escapeHtml(plan.focus || '-')} • ${exCount} ger</span>
                     </div>
                     <div class="text-xs sm:text-sm font-extrabold truncate">${escapeHtml(plan.title || 'Gym Plan')}</div>
                     <div class="text-[11px] text-slate-400 truncate">
                       ${escapeHtml((plan.exercises || []).map(e => e.name).filter(Boolean).join(', ') || '-')}
                     </div>
                   </div>

                   <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                     <button type="button" onclick="handleExecuteGymPlanClick('${escapeHtml(plan.id)}')"
                       class="flex-1 min-h-[34px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition">
                       <i data-lucide="play" class="w-3 h-3"></i> <span>Eksekusi ke Form</span>
                     </button>
                     <button type="button" onclick="handleDeleteGymPlanClick('${escapeHtml(plan.id)}')"
                       class="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-obsidian-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs font-semibold transition"
                       title="Hapus Plan">
                       <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                     </button>
                   </div>
                 </div>
               `;
             }).join('')}
           </div>`
      }
    </div>
  `;

  toggleGymPlanScheduleInputs();
  refreshIcons();
}

function toggleGymPlanScheduleInputs() {
  const scope = document.getElementById('gym-plan-scope-select')?.value || 'daily';
  const dayWrap = document.getElementById('gym-plan-day-wrap');
  const dateWrap = document.getElementById('gym-plan-date-wrap');
  if (!dayWrap || !dateWrap) return;

  if (scope === 'weekly') {
    dayWrap.classList.remove('hidden');
    dateWrap.classList.add('hidden');
  } else {
    dayWrap.classList.add('hidden');
    dateWrap.classList.remove('hidden');
  }
}

function handleSaveGymPlanClick() {
  captureFormToDraft();
  const title = document.getElementById('gym-plan-title-input')?.value || '';
  const scope = document.getElementById('gym-plan-scope-select')?.value || 'daily';
  const dayLabel = document.getElementById('gym-plan-day-select')?.value || 'Senin';
  const scheduledDate = document.getElementById('gym-plan-date-input')?.value || TODAY_ISO;

  if (typeof saveGymPlanFromDraft === 'function') {
    const saved = saveGymPlanFromDraft({ title, scope, dayLabel, scheduledDate });
    if (saved) {
      const titleInput = document.getElementById('gym-plan-title-input');
      if (titleInput) titleInput.value = '';
      renderGymPlanPlannerPanel();
    }
  }
}

function handleExecuteGymPlanClick(planId) {
  if (typeof loadGymPlanToDraft === 'function') {
    const ok = loadGymPlanToDraft(planId);
    if (ok) {
      editingSessionContext = null;
      syncLogFormFromActiveEntity();
      renderGymPlanPlannerPanel();
      renderEditSessionBanner();
      switchTab('log');
    }
  }
}

function handleDeleteGymPlanClick(planId) {
  if (typeof deleteSavedGymPlan === 'function') {
    if (deleteSavedGymPlan(planId)) {
      renderGymPlanPlannerPanel();
    }
  }
}

/* =========================================================================
   LOG FORM, PRESETS, EXERCISE CARDS & SAVING SESSIONS
   ========================================================================= */

function syncLogFormFromActiveEntity() {
  const entity = getActiveEntity();
  if (!entity) return;

  const isPersonal = APP_STATE.activeMode === 'personal';
  const sessions = entity.sessions || [];
  const nextSessionNum = isPersonal ? (sessions.length + 1) : getNextPTSessionNumber(entity);
  const draft = entity.draft || createDefaultDraft(entity.currentWeight);

  const badgeEl = document.getElementById('log-session-badge');
  if (editingSessionContext) {
    if (badgeEl) badgeEl.textContent = `Edit Sesi #${editingSessionContext.sessionNumber}`;
  } else {
    if (badgeEl) badgeEl.textContent = isPersonal ? `Sesi #${nextSessionNum}` : `Sesi #${nextSessionNum}`;
  }

  document.getElementById('log-date').value = draft.date || TODAY_ISO;
  document.getElementById('log-weight').value = draft.weight ?? entity.currentWeight ?? '';
  document.getElementById('log-level').value = draft.level || 'Pemula';
  document.getElementById('log-focus').value = draft.focus || 'FULL BODY';
  document.getElementById('log-notes').value = draft.notes || '';

  highlightPresetButtons(draft.presetMode || '', draft.focus || '');
  renderDraftExercises(Array.isArray(draft.exercises) && draft.exercises.length > 0 ? draft.exercises : [createEmptyExercise()]);
  recalculateLiveVolume();
}

function renderEditSessionBanner() {
  const bannerEl = document.getElementById('editing-session-banner');
  if (!bannerEl) return;

  if (!editingSessionContext) {
    bannerEl.innerHTML = '';
    bannerEl.classList.add('hidden');
    return;
  }

  bannerEl.classList.remove('hidden');
  bannerEl.innerHTML = `
    <div class="rounded-xl bg-amber-500/15 border border-amber-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
      <div class="flex items-center gap-2 text-amber-300 font-bold">
        <i data-lucide="pencil-line" class="w-4 h-4 shrink-0"></i>
        <span>Mode Edit Riwayat Aktif: Mengubah Sesi #${editingSessionContext.sessionNumber} (tidak membuat sesi baru).</span>
      </div>
      <button type="button" onclick="cancelEditingHistorySession()"
        class="min-h-[34px] px-3 py-1 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-amber-200 border border-amber-500/30 font-bold transition">
        Batal Edit
      </button>
    </div>
  `;
  refreshIcons();
}

function cancelEditingHistorySession() {
  editingSessionContext = null;
  const entity = getActiveEntity();
  if (entity) {
    entity.draft = createDefaultDraft(entity.currentWeight);
    saveAppState();
  }
  syncLogFormFromActiveEntity();
  renderEditSessionBanner();
  showToast('Mode edit riwayat dibatalkan.', 'info');
}

function captureFormToDraft() {
  const entity = getActiveEntity();
  if (!entity) return;

  const dateVal = document.getElementById('log-date')?.value || TODAY_ISO;
  const weightVal = parseFloat(document.getElementById('log-weight')?.value);
  const levelVal = document.getElementById('log-level')?.value || 'Pemula';
  const focusVal = document.getElementById('log-focus')?.value || 'FULL BODY';
  const notesVal = document.getElementById('log-notes')?.value || '';

  const exercises = collectExercisesFromDOM();
  entity.draft = {
    date: dateVal,
    weight: Number.isFinite(weightVal) ? weightVal : entity.currentWeight,
    level: levelVal,
    focus: focusVal,
    presetMode: entity.draft?.presetMode || '',
    notes: notesVal,
    exercises
  };
  saveAppState();
}

function collectExercisesFromDOM() {
  const cards = document.querySelectorAll('#log-exercises-container .exercise-log-card');
  const result = [];

  cards.forEach(card => {
    const name = (card.querySelector('.ex-name-input')?.value || '').trim();
    const sets = [];
    card.querySelectorAll('.ex-set-row').forEach(row => {
      const weightRaw = row.querySelector('.set-weight-input')?.value;
      const repsRaw = (row.querySelector('.set-reps-input')?.value || '').trim();
      const weight = weightRaw === '' ? 0 : (parseFloat(weightRaw) || 0);
      sets.push({ weight, reps: repsRaw || '10-12' });
    });

    if (name || sets.length > 0) {
      result.push({
        name,
        sets: sets.length > 0 ? sets : [{ weight: 0, reps: '10-12' }]
      });
    }
  });

  return result;
}

function renderDraftExercises(exercisesList) {
  const container = document.getElementById('log-exercises-container');
  if (!container) return;

  container.innerHTML = exercisesList.map((ex, exIdx) => buildExerciseCardHTML(ex, exIdx)).join('');
  recalculateLiveVolume();
  refreshIcons();
}

function buildExerciseCardHTML(ex, exIdx) {
  const safeName = escapeHtml(ex.name || '');
  const guide = findGuideByName(ex.name || '');
  const prescriptionText = guide
    ? `Target: ${guide.sets} set × ${guide.reps} repetisi (Istirahat ${guide.rest})`
    : 'Isi nama gerakan atau pilih dari panduan/riwayat';

  const sets = Array.isArray(ex.sets) && ex.sets.length > 0 ? ex.sets : [{ weight: 0, reps: '10-12' }];
  const setsHtml = sets.map((s, sIdx) => `
    <div class="ex-set-row grid grid-cols-12 gap-1.5 sm:gap-2 items-center">
      <div class="col-span-3 sm:col-span-3 px-2 py-2 rounded-xl bg-slate-100 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-bold text-center text-slate-500 dark:text-slate-300 truncate">
        Set ${sIdx + 1}
      </div>
      <div class="col-span-4 sm:col-span-4 relative min-w-0">
        <input type="number" step="0.5" min="0" max="500" value="${escapeHtml(String(s.weight ?? 0))}"
          oninput="recalculateLiveVolume()"
          class="set-weight-input w-full min-w-0 min-h-[38px] pl-2 pr-6 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-center focus:outline-none focus:border-rose-500" />
        <span class="text-[10px] text-slate-400 absolute right-2 top-2.5 pointer-events-none">kg</span>
      </div>
      <div class="col-span-4 sm:col-span-4 min-w-0">
        <input type="text" value="${escapeHtml(String(s.reps ?? '10-12'))}"
          oninput="recalculateLiveVolume()" placeholder="10-12"
          class="set-reps-input w-full min-w-0 min-h-[38px] px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-center focus:outline-none focus:border-rose-500" />
      </div>
      <div class="col-span-1 flex justify-center">
        <button type="button" onclick="removeSetRow(this)" title="Hapus Set"
          class="min-w-[30px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition">
          <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `).join('');

  return `
    <div class="exercise-log-card rounded-2xl bg-slate-50/80 dark:bg-obsidian-900/70 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-5 space-y-3.5">
      <div class="flex items-center gap-2 sm:gap-3">
        <span class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-rose-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
          #${exIdx + 1}
        </span>
        <input type="text" list="exercise-guide-datalist" value="${safeName}"
          onchange="handleExerciseNameChanged(this)"
          placeholder="Nama gerakan (contoh: Hack Squat Machine, Barbell Hip Thrust)..."
          class="ex-name-input flex-1 min-w-0 min-h-[40px] px-3 sm:px-3.5 py-2 rounded-xl bg-white dark:bg-obsidian-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold focus:outline-none focus:border-rose-500" />
        <button type="button" onclick="removeExerciseCard(this)" title="Hapus Gerakan"
          class="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] px-0.5">
        <span class="ex-prescription-hint text-sky-500 dark:text-sky-400 font-medium">${escapeHtml(prescriptionText)}</span>
        <button type="button" onclick="openGuideModalByCardInput(this)"
          class="inline-flex items-center gap-1 font-bold text-rose-500 hover:text-rose-400 py-0.5">
          <i data-lucide="play-circle" class="w-3.5 h-3.5"></i> <span>Tutorial &amp; Video</span>
        </button>
      </div>

      <div class="space-y-2">
        <div class="grid grid-cols-12 gap-1.5 sm:gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          <div class="col-span-3">SET</div>
          <div class="col-span-4 text-center">BEBAN (KG)</div>
          <div class="col-span-4 text-center">REPS</div>
          <div class="col-span-1"></div>
        </div>
        <div class="ex-sets-list space-y-2">
          ${setsHtml}
        </div>
      </div>

      <button type="button" onclick="addSetRow(this)"
        class="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 text-xs font-bold transition">
        <i data-lucide="plus" class="w-3.5 h-3.5"></i> <span>+ Tambah Set</span>
      </button>
    </div>
  `;
}

function renumberExerciseCards() {
  const cards = document.querySelectorAll('#log-exercises-container .exercise-log-card');
  cards.forEach((card, idx) => {
    const badge = card.querySelector('span.rounded-xl');
    if (badge) badge.textContent = `#${idx + 1}`;
  });
}

function addNewExerciseCard(prefillObj = null) {
  const container = document.getElementById('log-exercises-container');
  if (!container) return;
  const currentCount = container.querySelectorAll('.exercise-log-card').length;
  const exData = prefillObj || createEmptyExercise();
  container.insertAdjacentHTML('beforeend', buildExerciseCardHTML(exData, currentCount));
  recalculateLiveVolume();
  refreshIcons();
}

function removeExerciseCard(btnEl) {
  const card = btnEl.closest('.exercise-log-card');
  if (!card) return;
  const container = document.getElementById('log-exercises-container');
  if (container.querySelectorAll('.exercise-log-card').length <= 1) {
    card.querySelector('.ex-name-input').value = '';
    card.querySelector('.ex-sets-list').innerHTML = buildExerciseCardHTML(createEmptyExercise(), 0).match(/<div class="ex-sets-list space-y-2">([\s\S]*?)<\/div>\s*<\/div>\s*<button/)[1];
    recalculateLiveVolume();
    refreshIcons();
    return;
  }
  card.remove();
  renumberExerciseCards();
  recalculateLiveVolume();
}

function addSetRow(btnEl) {
  const card = btnEl.closest('.exercise-log-card');
  if (!card) return;
  const listEl = card.querySelector('.ex-sets-list');
  const setCount = listEl.querySelectorAll('.ex-set-row').length;
  const lastRow = listEl.querySelector('.ex-set-row:last-child');
  const lastWeight = lastRow?.querySelector('.set-weight-input')?.value ?? '0';
  const lastReps = lastRow?.querySelector('.set-reps-input')?.value ?? '10-12';

  const rowHtml = `
    <div class="ex-set-row grid grid-cols-12 gap-1.5 sm:gap-2 items-center">
      <div class="col-span-3 sm:col-span-3 px-2 py-2 rounded-xl bg-slate-100 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-bold text-center text-slate-500 dark:text-slate-300 truncate">
        Set ${setCount + 1}
      </div>
      <div class="col-span-4 sm:col-span-4 relative min-w-0">
        <input type="number" step="0.5" min="0" max="500" value="${escapeHtml(String(lastWeight))}"
          oninput="recalculateLiveVolume()"
          class="set-weight-input w-full min-w-0 min-h-[38px] pl-2 pr-6 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-center focus:outline-none focus:border-rose-500" />
        <span class="text-[10px] text-slate-400 absolute right-2 top-2.5 pointer-events-none">kg</span>
      </div>
      <div class="col-span-4 sm:col-span-4 min-w-0">
        <input type="text" value="${escapeHtml(String(lastReps))}"
          oninput="recalculateLiveVolume()" placeholder="10-12"
          class="set-reps-input w-full min-w-0 min-h-[38px] px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-center focus:outline-none focus:border-rose-500" />
      </div>
      <div class="col-span-1 flex justify-center">
        <button type="button" onclick="removeSetRow(this)" title="Hapus Set"
          class="min-w-[30px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition">
          <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `;
  listEl.insertAdjacentHTML('beforeend', rowHtml);
  refreshIcons();
}

function removeSetRow(btnEl) {
  const row = btnEl.closest('.ex-set-row');
  const listEl = btnEl.closest('.ex-sets-list');
  if (!row || !listEl) return;
  if (listEl.querySelectorAll('.ex-set-row').length <= 1) {
    row.querySelector('.set-weight-input').value = '0';
    row.querySelector('.set-reps-input').value = '10-12';
    recalculateLiveVolume();
    return;
  }
  row.remove();
  listEl.querySelectorAll('.ex-set-row').forEach((r, idx) => {
    const lbl = r.firstElementChild;
    if (lbl) lbl.textContent = `Set ${idx + 1}`;
  });
  recalculateLiveVolume();
}

function handleExerciseNameChanged(inputEl) {
  const card = inputEl.closest('.exercise-log-card');
  if (!card) return;
  const guide = findGuideByName(inputEl.value);
  const hintEl = card.querySelector('.ex-prescription-hint');
  if (hintEl) {
    hintEl.textContent = guide
      ? `Target: ${guide.sets} set × ${guide.reps} repetisi (Istirahat ${guide.rest})`
      : 'Isi nama gerakan atau pilih dari panduan/riwayat';
  }
  recalculateLiveVolume();
}

function parseRepsNumber(repsStr) {
  const matches = String(repsStr || '').match(/\d+/g);
  if (!matches || matches.length === 0) return 0;
  if (matches.length === 1) return parseInt(matches[0], 10) || 0;
  return Math.round((parseInt(matches[0], 10) + parseInt(matches[1], 10)) / 2);
}

function computeSessionVolume(exercises) {
  let total = 0;
  (exercises || []).forEach(ex => {
    (ex.sets || []).forEach(s => {
      const w = parseFloat(s.weight) || 0;
      const r = parseRepsNumber(s.reps);
      total += w * r;
    });
  });
  return Math.round(total);
}

function recalculateLiveVolume() {
  const exercises = collectExercisesFromDOM();
  const vol = computeSessionVolume(exercises);
  const volEl = document.getElementById('log-live-volume');
  if (volEl) volEl.textContent = `Volume: ${vol.toLocaleString('id-ID')} kg`;
}

function applyQuickPplulPreset(focus) {
  const entity = getActiveEntity();
  if (!entity) return;
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focus;
  if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);
  entity.draft.focus = focus;
  entity.draft.presetMode = 'PPLUL';
  saveAppState();
  highlightPresetButtons('PPLUL', focus);
  fillAutomaticGuideTemplate(2, '8-12');
}

function applyQuickPplPreset(focus) {
  const entity = getActiveEntity();
  if (!entity) return;
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focus;
  if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);
  entity.draft.focus = focus;
  entity.draft.presetMode = 'PPL';
  saveAppState();
  highlightPresetButtons('PPL', focus);
  fillAutomaticGuideTemplate(3, '10-12');
}

function applyQuickUlfPreset(focus) {
  const entity = getActiveEntity();
  if (!entity) return;
  const focusSelect = document.getElementById('log-focus');
  if (focusSelect) focusSelect.value = focus;
  if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);
  entity.draft.focus = focus;
  entity.draft.presetMode = 'ULF';
  saveAppState();
  highlightPresetButtons('ULF', focus);
  fillAutomaticGuideTemplate(3, '10-12');
}

function highlightPresetButtons(presetMode, activeFocus) {
  const allIds = [
    'pplul-preset-push', 'pplul-preset-pull', 'pplul-preset-leg', 'pplul-preset-upper', 'pplul-preset-lower',
    'ppl-preset-push', 'ppl-preset-pull', 'ppl-preset-leg',
    'ulf-preset-upper', 'ulf-preset-lower', 'ulf-preset-full'
  ];
  const baseClass = 'min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-rose-500/50 transition';
  const activeClass = 'min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500 text-white border border-rose-500 shadow-sm transition';

  allIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.className = baseClass;
  });

  if (!presetMode || !activeFocus) return;

  const focusMap = {
    'PUSH': 'push',
    'PULL': 'pull',
    'LEG': 'leg',
    'UPPER BODY': 'upper',
    'LOWER BODY': 'lower',
    'FULL BODY': 'full'
  };
  const suffix = focusMap[activeFocus];
  if (!suffix) return;

  const targetEl = document.getElementById(`${presetMode.toLowerCase()}-preset-${suffix}`);
  if (targetEl) targetEl.className = activeClass;
}

function fillAutomaticGuideTemplate(overrideSets = null, overrideReps = null) {
  const level = document.getElementById('log-level')?.value || 'Pemula';
  const focus = document.getElementById('log-focus')?.value || 'FULL BODY';

  let matches = EXERCISE_GUIDES.filter(g => g.level === level && g.focus === focus);
  if (matches.length < 3) {
    const sameFocus = EXERCISE_GUIDES.filter(g => g.focus === focus);
    sameFocus.forEach(item => {
      if (!matches.some(m => m.id === item.id)) matches.push(item);
    });
  }
  const picked = matches.slice(0, 5);
  if (picked.length === 0) return;

  const builtExercises = picked.map(g => {
    const setCount = overrideSets || Math.max(1, Math.min(5, parseInt(g.sets, 10) || 3));
    const repsVal = overrideReps || g.reps || '10-12';
    const setsArr = [];
    for (let i = 0; i < setCount; i++) {
      setsArr.push({ weight: 0, reps: repsVal });
    }
    return { name: g.name, sets: setsArr };
  });

  renderDraftExercises(builtExercises);
  captureFormToDraft();
  showToast(`Template ${focus} (${level}) terisi otomatis (${picked.length} gerakan).`, 'info');
}

function saveCurrentSession() {
  const entity = getActiveEntity();
  if (!entity) return;

  const isPersonal = APP_STATE.activeMode === 'personal';
  const dateVal = document.getElementById('log-date')?.value || TODAY_ISO;
  const weightVal = parseFloat(document.getElementById('log-weight')?.value);
  const levelVal = document.getElementById('log-level')?.value || 'Pemula';
  const focusVal = document.getElementById('log-focus')?.value || 'FULL BODY';
  const notesVal = (document.getElementById('log-notes')?.value || '').trim();
  const exercises = collectExercisesFromDOM().filter(ex => ex.name && ex.name.trim() !== '');

  if (!Number.isFinite(weightVal) || weightVal <= 0) {
    showToast('Masukkan berat badan (kg) yang valid.', 'error');
    return;
  }
  if (exercises.length === 0) {
    showToast('Isi minimal 1 nama gerakan sebelum menyimpan sesi.', 'error');
    return;
  }

  const volume = computeSessionVolume(exercises);
  if (!Array.isArray(entity.sessions)) entity.sessions = [];

  if (editingSessionContext) {
    const targetIdx = entity.sessions.findIndex(s => s.id === editingSessionContext.sessionId);
    if (targetIdx !== -1) {
      const existing = entity.sessions[targetIdx];
      entity.sessions[targetIdx] = {
        ...existing,
        date: dateVal,
        weight: weightVal,
        level: levelVal,
        focus: focusVal,
        notes: notesVal,
        exercises,
        volume,
        updatedAt: new Date().toISOString()
      };
      entity.currentWeight = weightVal;
      const editedNum = existing.sessionNumber;
      editingSessionContext = null;
      entity.draft = createDefaultDraft(entity.currentWeight);
      saveAppState();
      refreshEntireAppUI();
      showToast(`Sesi #${editedNum} berhasil diperbarui tanpa duplikasi!`, 'success');
      return;
    }
    editingSessionContext = null;
  }

  if (!isPersonal) {
    const quota = Math.max(1, Number(entity.sessionQuota) || 10);
    if (entity.sessions.length >= quota) {
      showToast(`Kuota paket ${entity.name} (${quota} sesi) sudah penuh. Tambah kuota terlebih dahulu.`, 'error');
      openQuotaModal();
      return;
    }
  }

  const sessionNumber = isPersonal ? (entity.sessions.length + 1) : getNextPTSessionNumber(entity);
  const newSession = {
    id: 'sess-' + Date.now(),
    sessionNumber,
    date: dateVal,
    weight: weightVal,
    level: levelVal,
    focus: focusVal,
    notes: notesVal,
    exercises,
    volume,
    createdAt: new Date().toISOString()
  };

  entity.sessions.push(newSession);
  entity.currentWeight = weightVal;
  entity.draft = createDefaultDraft(weightVal);

  saveAppState();
  refreshEntireAppUI();
  showToast(`Sesi #${sessionNumber} (${focusVal}) berhasil disimpan!`, 'success');
}

/* =========================================================================
   TAB 2: EXERCISE GUIDES (70 EXERCISES)
   ========================================================================= */

function populateGuideFocusPills() {
  const container = document.getElementById('guide-focus-pills');
  if (!container) return;

  const focuses = ['ALL', 'PUSH', 'PULL', 'LEG', 'UPPER BODY', 'LOWER BODY', 'FULL BODY', 'DADA', 'PUNGGUNG', 'BAHU', 'KAKI & GLUTES', 'LENGAN & CORE'];
  container.innerHTML = focuses.map(f => {
    const label = f === 'ALL' ? 'Semua Fokus' : f;
    const isActive = guideFocusFilter === f;
    return `
      <button type="button" onclick="setGuideFocusFilter('${escapeHtml(f)}')"
        class="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border transition ${
          isActive
            ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
            : 'bg-slate-50 dark:bg-obsidian-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-rose-500/50'
        }">
        ${escapeHtml(label)}
      </button>
    `;
  }).join('');
}

function setGuideLevelFilter(level) {
  guideLevelFilter = level;
  ['ALL', 'Pemula', 'Lanjutan'].forEach(lvl => {
    const btn = document.getElementById(`guide-lvl-${lvl}`);
    if (!btn) return;
    if (lvl === level) {
      btn.className = 'min-h-[36px] px-3 py-1.5 rounded-lg bg-obsidian-800 text-white shadow-sm transition';
    } else {
      btn.className = 'min-h-[36px] px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    }
  });
  renderExerciseGuides();
}

function setGuideFocusFilter(focus) {
  guideFocusFilter = focus;
  populateGuideFocusPills();
  renderExerciseGuides();
}

function populateExerciseDatalist() {
  const dl = document.getElementById('exercise-guide-datalist');
  if (!dl) return;
  dl.innerHTML = EXERCISE_GUIDES.map(g => `<option value="${escapeHtml(g.name)}"></option>`).join('');
}

function renderExerciseGuides() {
  const grid = document.getElementById('exercise-guides-grid');
  const badge = document.getElementById('guide-mastered-badge');
  if (!grid) return;

  const mastered = new Set(APP_STATE.masteredGuideIds || []);
  if (badge) {
    badge.textContent = `${mastered.size}/${EXERCISE_GUIDES.length} Dipahami`;
  }

  const query = (document.getElementById('guide-search-input')?.value || '').trim().toLowerCase();
  const filtered = EXERCISE_GUIDES.filter(g => {
    if (guideLevelFilter !== 'ALL' && g.level !== guideLevelFilter) return false;
    if (guideFocusFilter !== 'ALL' && g.focus !== guideFocusFilter) return false;
    if (query) {
      const hay = `${g.name} ${g.focus} ${g.muscles} ${g.level}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-slate-400">Tidak ada gerakan yang cocok dengan filter saat ini.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(g => {
    const isMastered = mastered.has(g.id);
    return `
      <div class="rounded-2xl bg-slate-50 dark:bg-obsidian-900/80 border ${isMastered ? 'border-emerald-500/40' : 'border-slate-200 dark:border-slate-800'} p-4 flex flex-col justify-between gap-3.5 min-w-0">
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400">${escapeHtml(g.focus)}</span>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-obsidian-800 text-slate-600 dark:text-slate-300">${escapeHtml(g.level)}</span>
            </div>
            <button type="button" onclick="toggleGuideMastered('${escapeHtml(g.id)}')"
              class="text-xs font-bold ${isMastered ? 'text-emerald-400' : 'text-slate-400 hover:text-emerald-400'} transition">
              ${isMastered ? '✓ Paham' : 'Tandai'}
            </button>
          </div>

          <h4 class="text-sm sm:text-base font-extrabold leading-snug">${escapeHtml(g.name)}</h4>
          <p class="text-[11px] font-mono text-sky-500 dark:text-sky-400">${escapeHtml(g.sets)} set × ${escapeHtml(g.reps)} reps • Rest ${escapeHtml(g.rest)}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">${escapeHtml(g.muscles)}</p>
        </div>

        <div class="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
          <button type="button" onclick="openGuideModal('${escapeHtml(g.id)}')"
            class="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-obsidian-850 hover:bg-slate-100 dark:hover:bg-obsidian-800 border border-slate-200 dark:border-slate-700 text-xs font-bold transition">
            Detail &amp; Video
          </button>
          <button type="button" onclick="addGuideToActiveDraft('${escapeHtml(g.id)}')"
            class="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition">
            + Form
          </button>
        </div>
      </div>
    `;
  }).join('');
  refreshIcons();
}

function toggleGuideMastered(guideId) {
  if (!Array.isArray(APP_STATE.masteredGuideIds)) APP_STATE.masteredGuideIds = [];
  const idx = APP_STATE.masteredGuideIds.indexOf(guideId);
  if (idx >= 0) {
    APP_STATE.masteredGuideIds.splice(idx, 1);
  } else {
    APP_STATE.masteredGuideIds.push(guideId);
  }
  saveAppState();
  renderExerciseGuides();
}

function openGuideModal(guideId) {
  const g = EXERCISE_GUIDES.find(item => item.id === guideId);
  if (!g) return;
  modalSelectedGuideId = g.id;

  const isMastered = (APP_STATE.masteredGuideIds || []).includes(g.id);
  document.getElementById('modal-guide-badges').innerHTML = `
    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400">${escapeHtml(g.focus)}</span>
    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 dark:bg-obsidian-800">${escapeHtml(g.level)}</span>
  `;
  document.getElementById('modal-guide-title').textContent = g.name;
  document.getElementById('modal-guide-prescription').textContent = `Rekomendasi: ${g.sets} set × ${g.reps} repetisi • Istirahat ${g.rest}`;
  document.getElementById('modal-guide-muscles').textContent = g.muscles;
  document.getElementById('modal-guide-steps').textContent = g.steps;
  document.getElementById('modal-guide-mistakes').textContent = g.mistakes;

  const vidLink = document.getElementById('modal-guide-video-url');
  if (vidLink) {
    vidLink.href = g.videoUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(g.name + ' proper form tutorial')}`;
  }

  const mBtn = document.getElementById('modal-guide-mastered-btn');
  if (mBtn) {
    mBtn.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> <span>${isMastered ? 'Sudah Paham' : 'Tandai Paham'}</span>`;
  }

  document.getElementById('guide-tutorial-modal')?.classList.remove('hidden');
  refreshIcons();
}

function openGuideModalByCardInput(btnEl) {
  const card = btnEl.closest('.exercise-log-card');
  const nameVal = (card?.querySelector('.ex-name-input')?.value || '').trim();
  const guide = findGuideByName(nameVal) || EXERCISE_GUIDES[0];
  if (guide) openGuideModal(guide.id);
}

function closeGuideModal() {
  document.getElementById('guide-tutorial-modal')?.classList.add('hidden');
  modalSelectedGuideId = null;
}

function toggleMasteredFromModal() {
  if (!modalSelectedGuideId) return;
  toggleGuideMastered(modalSelectedGuideId);
  openGuideModal(modalSelectedGuideId);
}

function addGuideToActiveDraft(guideId) {
  const g = EXERCISE_GUIDES.find(item => item.id === guideId);
  if (!g) return;

  const setCount = Math.max(1, Math.min(5, parseInt(g.sets, 10) || 3));
  const sets = [];
  for (let i = 0; i < setCount; i++) {
    sets.push({ weight: 0, reps: g.reps || '10-12' });
  }

  const entity = getActiveEntity();
  if (entity) {
    if (!entity.draft) entity.draft = createDefaultDraft(entity.currentWeight);
    if (!Array.isArray(entity.draft.exercises)) entity.draft.exercises = [];
    const nonEmpty = entity.draft.exercises.filter(e => e.name && e.name.trim() !== '');
    nonEmpty.push({ name: g.name, sets });
    entity.draft.exercises = nonEmpty;
    saveAppState();
  }

  closeGuideModal();
  switchTab('log');
  syncLogFormFromActiveEntity();
  showToast(`"${g.name}" dimasukkan ke form latihan.`, 'success');
}

function addModalExerciseToForm() {
  if (!modalSelectedGuideId) return;
  addGuideToActiveDraft(modalSelectedGuideId);
}

/* =========================================================================
   TAB 3: PHOTO GALLERY (3 ANGLES PER FOLDER)
   ========================================================================= */

function renderPhotoGallery() {
  const container = document.getElementById('gallery-folders-container');
  const entity = getActiveEntity();
  if (!container || !entity) return;

  ensureClientPhotoFolders(entity);
  const folders = entity.photoFolders || [];

  container.innerHTML = folders.map(folder => {
    const angles = [
      { key: 'front', label: 'Tampak Depan (Front)' },
      { key: 'side', label: 'Tampak Samping (Side)' },
      { key: 'back', label: 'Tampak Belakang (Back)' }
    ];

    const angleCards = angles.map(ang => {
      const dataUrl = folder.photos ? folder.photos[ang.key] : '';
      return `
        <div class="rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5 min-w-0">
          <div class="flex items-center justify-between text-xs font-bold">
            <span class="truncate">${ang.label}</span>
            ${dataUrl ? `<button type="button" onclick="deleteFolderPhoto('${escapeHtml(folder.id)}', '${ang.key}')" class="text-rose-400 hover:text-rose-300 text-[11px] shrink-0 ml-1">Hapus</button>` : ''}
          </div>

          <div class="aspect-[3/4] rounded-xl bg-slate-200/70 dark:bg-obsidian-950 border border-dashed border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center relative">
            ${dataUrl
              ? `<img src="${dataUrl}" alt="${ang.label}" onclick="openPhotoPreview('${escapeHtml(folder.title)} — ${ang.label}', '${dataUrl}')" class="w-full h-full object-cover cursor-pointer hover:scale-[1.02] transition" />`
              : `<div class="text-center p-3 text-slate-400 text-[11px]">Belum ada foto ${ang.label}</div>`
            }
          </div>

          <label class="w-full min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-obsidian-850 hover:bg-slate-100 dark:hover:bg-obsidian-800 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer transition">
            <i data-lucide="camera" class="w-3.5 h-3.5 text-rose-500"></i>
            <span>${dataUrl ? 'Ganti Foto' : 'Upload Foto'}</span>
            <input type="file" accept="image/*" onchange="handleFolderPhotoUpload(event, '${escapeHtml(folder.id)}', '${ang.key}')" class="hidden" />
          </label>
        </div>
      `;
    }).join('');

    return `
      <div class="rounded-2xl bg-slate-50/70 dark:bg-obsidian-900/50 border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <i data-lucide="folder" class="w-4 h-4 text-rose-500"></i>
            <h3 class="text-sm sm:text-base font-extrabold">${escapeHtml(folder.title)}</h3>
          </div>
          <span class="text-[11px] text-slate-400">Ketuk foto untuk memperbesar</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          ${angleCards}
        </div>
      </div>
    `;
  }).join('');

  refreshIcons();
}

function createNewPhotoFolder() {
  const entity = getActiveEntity();
  if (!entity) return;
  ensureClientPhotoFolders(entity);
  const nextNum = entity.photoFolders.length + 1;
  entity.photoFolders.push({
    id: `folder-${Date.now()}`,
    sessionNumber: nextNum,
    title: `Folder Sesi #${nextNum}`,
    photos: { front: '', side: '', back: '' }
  });
  saveAppState();
  renderPhotoGallery();
  showToast(`Folder Sesi #${nextNum} ditambahkan.`, 'success');
}

function handleFolderPhotoUpload(event, folderId, angleKey) {
  const file = event.target?.files?.[0];
  if (!file) return;
  const entity = getActiveEntity();
  if (!entity) return;
  const folder = (entity.photoFolders || []).find(f => f.id === folderId);
  if (!folder) return;

  compressImageFile(file, 900, 0.78, (compressedDataUrl) => {
    if (!folder.photos) folder.photos = { front: '', side: '', back: '' };
    folder.photos[angleKey] = compressedDataUrl;
    saveAppState();
    renderPhotoGallery();
    if (currentActiveTab === 'compare') renderBeforeAfterView();
    showToast('Foto postur berhasil disimpan & dikompresi.', 'success');
  });
}

function deleteFolderPhoto(folderId, angleKey) {
  const entity = getActiveEntity();
  if (!entity) return;
  const folder = (entity.photoFolders || []).find(f => f.id === folderId);
  if (!folder || !folder.photos) return;
  folder.photos[angleKey] = '';
  saveAppState();
  renderPhotoGallery();
  if (currentActiveTab === 'compare') renderBeforeAfterView();
  showToast('Foto dihapus.', 'info');
}

function compressImageFile(file, maxDim, quality, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function openPhotoPreview(caption, dataUrl) {
  document.getElementById('photo-preview-img').src = dataUrl;
  document.getElementById('photo-preview-caption').textContent = caption;
  document.getElementById('photo-preview-modal')?.classList.remove('hidden');
}

function closePhotoPreviewModal() {
  document.getElementById('photo-preview-modal')?.classList.add('hidden');
}

/* =========================================================================
   TAB 4: BEFORE VS AFTER COMPARISON
   ========================================================================= */

function setCompareAngle(angle) {
  compareAngle = ['front', 'side', 'back'].includes(angle) ? angle : 'front';
  ['front', 'side', 'back'].forEach(a => {
    const btn = document.getElementById(`cmp-angle-${a}`);
    if (!btn) return;
    if (a === compareAngle) {
      btn.className = 'min-h-[34px] px-3 py-1 rounded-lg bg-obsidian-800 text-rose-400 shadow-sm transition';
    } else {
      btn.className = 'min-h-[34px] px-3 py-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    }
  });
  renderBeforeAfterView();
}

function renderBeforeAfterView() {
  const entity = getActiveEntity();
  if (!entity) return;

  ensureClientPhotoFolders(entity);
  const sessions = entity.sessions || [];
  const folders = entity.photoFolders || [];
  const isPersonal = APP_STATE.activeMode === 'personal';

  const startW = Number(entity.startWeight || entity.currentWeight || 48);
  const currentW = Number(entity.currentWeight || startW);
  const diff = Number((currentW - startW).toFixed(1));
  const heightM = Math.max(1.0, (Number(entity.height) || 160) / 100);
  const startBmi = (startW / (heightM * heightM)).toFixed(1);
  const currBmi = (currentW / (heightM * heightM)).toFixed(1);

  document.getElementById('cmp-start-weight').textContent = `${startW.toFixed(1)} kg`;
  document.getElementById('cmp-current-weight').textContent = `${currentW.toFixed(1)} kg`;
  document.getElementById('cmp-current-sub').textContent = sessions.length > 0
    ? `Setelah ${sessions.length} sesi tercatat`
    : 'Belum ada sesi';

  const diffEl = document.getElementById('cmp-weight-diff');
  if (diffEl) {
    diffEl.textContent = `${diff > 0 ? '+' : ''}${diff.toFixed(1)} kg`;
    diffEl.className = `text-lg sm:text-xl font-extrabold mt-1 truncate ${diff <= 0 ? 'text-emerald-400' : 'text-amber-400'}`;
  }

  document.getElementById('cmp-bmi-progress').textContent = `${startBmi} → ${currBmi}`;
  if (isPersonal) {
    document.getElementById('cmp-session-progress').textContent = `${sessions.length} Sesi Pribadi`;
  } else {
    const quota = Math.max(1, Number(entity.sessionQuota) || 10);
    document.getElementById('cmp-session-progress').textContent = `${sessions.length} / ${quota} Sesi Selesai`;
  }

  const leftSel = document.getElementById('compare-left-select');
  const rightSel = document.getElementById('compare-right-select');

  const optionsHtml = folders.map((f, idx) =>
    `<option value="${idx}">${escapeHtml(f.title)}</option>`
  ).join('');

  if (leftSel && rightSel && folders.length > 0) {
    const prevLeft = Math.min(folders.length - 1, Math.max(0, parseInt(leftSel.value, 10) || 0));
    const defaultRight = folders.length > 1 ? folders.length - 1 : 0;
    const prevRight = rightSel.value !== '' ? Math.min(folders.length - 1, Math.max(0, parseInt(rightSel.value, 10))) : defaultRight;

    leftSel.innerHTML = optionsHtml;
    rightSel.innerHTML = optionsHtml;
    leftSel.value = String(prevLeft);
    rightSel.value = String(prevRight);
  }

  const leftIdx = parseInt(leftSel?.value, 10) || 0;
  const rightIdx = parseInt(rightSel?.value, 10) || (folders.length > 1 ? folders.length - 1 : 0);

  const leftFolder = folders[leftIdx] || folders[0];
  const rightFolder = folders[rightIdx] || folders[folders.length - 1] || folders[0];

  document.getElementById('compare-badge-label').textContent =
    `${leftFolder ? leftFolder.title : 'Awal'} vs ${rightFolder ? rightFolder.title : 'Akhir'}`;

  const grid = document.getElementById('compare-cards-grid');
  if (!grid) return;

  const buildSideCard = (folder, tagLabel) => {
    if (!folder) return '';
    const imgSrc = folder.photos ? folder.photos[compareAngle] : '';
    const matchedSession = sessions.find(s => Number(s.sessionNumber) === Number(folder.sessionNumber));
    const weightInfo = matchedSession
      ? `${Number(matchedSession.weight).toFixed(1)} kg • ${formatShortDate(matchedSession.date)}`
      : 'Data sesi belum tercatat';

    return `
      <div class="rounded-2xl bg-slate-50 dark:bg-obsidian-900/80 border border-slate-200 dark:border-slate-800 p-4 space-y-3 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400">${tagLabel}</span>
          <span class="text-xs font-extrabold truncate">${escapeHtml(folder.title)}</span>
        </div>
        <div class="aspect-[3/4] rounded-xl bg-slate-200/70 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-800 overflow-hidden flex items-center justify-center">
          ${imgSrc
            ? `<img src="${imgSrc}" alt="${escapeHtml(folder.title)}" onclick="openPhotoPreview('${escapeHtml(folder.title)} (${compareAngle.toUpperCase()})', '${imgSrc}')" class="w-full h-full object-cover cursor-pointer" />`
            : `<div class="text-xs text-slate-400 p-4 text-center">Belum ada foto sudut <strong>${compareAngle.toUpperCase()}</strong> di ${escapeHtml(folder.title)}</div>`
          }
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400 font-medium">${escapeHtml(weightInfo)}</div>
      </div>
    `;
  };

  grid.innerHTML = buildSideCard(leftFolder, 'BEFORE') + buildSideCard(rightFolder, 'AFTER');
}

/* =========================================================================
   TAB 5: SESSION HISTORY FOLDERS, EDIT SESSION & EXPORT
   ========================================================================= */

function renderSessionHistory() {
  const container = document.getElementById('history-folders-container');
  const countBadge = document.getElementById('history-folder-count');
  const entity = getActiveEntity();
  if (!container || !entity) return;

  const sessions = [...(entity.sessions || [])].sort((a, b) => Number(a.sessionNumber) - Number(b.sessionNumber));
  if (countBadge) {
    countBadge.textContent = `${sessions.length} Folder`;
  }

  if (sessions.length === 0) {
    container.innerHTML = `
      <div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-8 text-center text-xs text-slate-400">
        Belum ada sesi tersimpan. Isi form di tab <strong>Log Sesi</strong> lalu klik simpan.
      </div>
    `;
    return;
  }

  container.innerHTML = sessions.map(s => {
    const vol = s.volume || computeSessionVolume(s.exercises || []);
    const exercisesHtml = (s.exercises || []).map((ex, idx) => {
      const setsPills = (ex.sets || []).map((st, sIdx) =>
        `<span class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono">
          Set ${sIdx + 1}: <strong>${escapeHtml(String(st.weight ?? 0))} kg</strong> × <strong>${escapeHtml(String(st.reps ?? '-'))}</strong>
        </span>`
      ).join('');

      return `
        <div class="rounded-xl bg-white dark:bg-obsidian-950/80 border border-slate-200 dark:border-slate-800/90 p-3 space-y-2 min-w-0">
          <div class="text-xs font-extrabold">${idx + 1}. ${escapeHtml(ex.name || 'Gerakan')}</div>
          <div class="flex flex-wrap gap-1.5">${setsPills}</div>
        </div>
      `;
    }).join('');

    return `
      <details id="history-folder-${s.sessionNumber}" class="history-session-details group rounded-2xl bg-slate-50 dark:bg-obsidian-900/70 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <summary class="list-none cursor-pointer px-4 py-3.5 flex flex-wrap items-center justify-between gap-2.5 hover:bg-slate-100/70 dark:hover:bg-obsidian-900 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="folder" class="w-4 h-4 text-rose-500 shrink-0"></i>
            <span class="text-xs sm:text-sm font-extrabold truncate">Sesi #${s.sessionNumber} — ${escapeHtml(s.focus || 'LATIHAN')}</span>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-obsidian-800 text-slate-600 dark:text-slate-300 shrink-0">
              ${escapeHtml(s.level || 'Pemula')}
            </span>
          </div>

          <div class="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>${escapeHtml(formatShortDate(s.date))}</span>
            <span class="font-bold text-slate-700 dark:text-slate-200">${Number(s.weight || 0).toFixed(1)} kg</span>
            <span class="hidden sm:inline font-semibold text-sky-500 dark:text-sky-400">${vol.toLocaleString('id-ID')} kg vol</span>
            <i data-lucide="chevron-down" class="w-4 h-4 transition-transform group-open:rotate-180"></i>
          </div>
        </summary>

        <div class="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
          ${s.notes ? `<div class="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200"><strong>Catatan:</strong> ${escapeHtml(s.notes)}</div>` : ''}

          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            ${exercisesHtml}
          </div>

          <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            <button type="button" onclick="startEditingHistorySession('${escapeHtml(s.id)}')"
              class="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-bold transition">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i> <span>Edit Sesi</span>
            </button>
            <button type="button" onclick="cloneSessionToDraft('${escapeHtml(s.id)}')"
              class="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-xs font-bold transition">
              <i data-lucide="copy-plus" class="w-3.5 h-3.5"></i> <span>Salin ke Form</span>
            </button>
            <button type="button" onclick="deleteHistorySession('${escapeHtml(s.id)}')"
              class="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> <span>Hapus</span>
            </button>
          </div>
        </div>
      </details>
    `;
  }).join('');

  refreshIcons();
}

function startEditingHistorySession(sessionId) {
  const entity = getActiveEntity();
  if (!entity) return;
  const session = (entity.sessions || []).find(s => s.id === sessionId);
  if (!session) return;

  editingSessionContext = {
    sessionId: session.id,
    sessionNumber: session.sessionNumber
  };

  entity.draft = {
    date: session.date || TODAY_ISO,
    weight: session.weight ?? entity.currentWeight,
    level: session.level || 'Pemula',
    focus: session.focus || 'FULL BODY',
    presetMode: '',
    notes: session.notes || '',
    exercises: JSON.parse(JSON.stringify(session.exercises || []))
  };

  saveAppState();
  syncLogFormFromActiveEntity();
  renderEditSessionBanner();
  switchTab('log');
  showToast(`Memuat Sesi #${session.sessionNumber} ke mode edit.`, 'info');
}

function cloneSessionToDraft(sessionId) {
  const entity = getActiveEntity();
  if (!entity) return;
  const session = (entity.sessions || []).find(s => s.id === sessionId);
  if (!session) return;

  editingSessionContext = null;
  entity.draft = {
    date: TODAY_ISO,
    weight: entity.currentWeight,
    level: session.level || 'Pemula',
    focus: session.focus || 'FULL BODY',
    presetMode: '',
    notes: session.notes || '',
    exercises: JSON.parse(JSON.stringify(session.exercises || []))
  };

  saveAppState();
  syncLogFormFromActiveEntity();
  renderEditSessionBanner();
  switchTab('log');
  showToast(`Program dari Sesi #${session.sessionNumber} disalin ke form baru.`, 'success');
}

function deleteHistorySession(sessionId) {
  const entity = getActiveEntity();
  if (!entity) return;
  const target = (entity.sessions || []).find(s => s.id === sessionId);
  if (!target) return;

  if (!confirm(`Hapus riwayat Sesi #${target.sessionNumber} (${formatShortDate(target.date)})?`)) return;

  if (editingSessionContext && editingSessionContext.sessionId === sessionId) {
    editingSessionContext = null;
  }

  entity.sessions = (entity.sessions || []).filter(s => s.id !== sessionId);
  if (APP_STATE.activeMode === 'personal') {
    entity.sessions.forEach((s, idx) => {
      s.sessionNumber = idx + 1;
    });
  }

  saveAppState();
  refreshEntireAppUI();
  showToast(`Sesi #${target.sessionNumber} dihapus.`, 'info');
}

function toggleAllHistoryFolders(openState) {
  document.querySelectorAll('#history-folders-container details.history-session-details').forEach(el => {
    el.open = Boolean(openState);
  });
}

function jumpToHistorySession(sessionNumber) {
  switchTab('history');
  setTimeout(() => {
    const target = document.getElementById(`history-folder-${sessionNumber}`);
    if (target) {
      target.open = true;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 80);
}

function exportActiveSessionsCSV() {
  const entity = getActiveEntity();
  if (!entity) return;
  const sessions = entity.sessions || [];
  if (sessions.length === 0) {
    showToast('Belum ada data sesi untuk di-export ke CSV.', 'error');
    return;
  }

  const rows = [['Mode', 'Nama', 'Sesi Ke', 'Tanggal', 'Berat (kg)', 'Level', 'Fokus', 'Gerakan', 'Set', 'Beban (kg)', 'Reps', 'Catatan']];
  sessions.forEach(s => {
    (s.exercises || []).forEach(ex => {
      (ex.sets || []).forEach((st, idx) => {
        rows.push([
          APP_STATE.activeMode === 'personal' ? 'Pribadi' : 'PT',
          entity.name || 'TJEN',
          s.sessionNumber,
          s.date || '',
          s.weight ?? '',
          s.level || '',
          s.focus || '',
          ex.name || '',
          idx + 1,
          st.weight ?? 0,
          st.reps ?? '',
          s.notes || ''
        ]);
      });
    });
  });

  const csvContent = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tjen-sessions-${(entity.name || 'journal').toLowerCase().replace(/\s+/g, '-')}-${TODAY_ISO}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File CSV berhasil diunduh.', 'success');
}

/* =========================================================================
   COACH ACCOUNT SETTINGS, PERSONAL PROFILE & BACKUP/RESTORE
   ========================================================================= */

function populateGoalSelectOptions() {
  const sel = document.getElementById('ps-goal');
  if (!sel) return;
  sel.innerHTML = Object.keys(GOAL_TARGETS).map(g =>
    `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`
  ).join('');
}

function openCoachSettingsModal(initialTab = 'account') {
  const sec = APP_STATE.security;
  const p = APP_STATE.personalProfile;

  document.getElementById('cs-lock-startup').checked = Boolean(sec.lockOnStartup);
  document.getElementById('cs-coach-name').value = sec.coachName || 'TJEN';
  document.getElementById('cs-recovery-email').value = sec.recoveryEmail || '';
  document.getElementById('cs-new-password').value = '';
  document.getElementById('cs-new-pin').value = sec.pin || '1234';
  document.getElementById('cs-sec-question').value = sec.securityQuestion || '';
  document.getElementById('cs-sec-answer').value = sec.securityAnswer || '';
  document.getElementById('cs-recovery-code').textContent = sec.recoveryCode || 'TJEN-9921';

  if (p) {
    document.getElementById('ps-gender').value = p.gender || 'female';
    document.getElementById('ps-age').value = p.age || 41;
    document.getElementById('ps-height').value = p.height || 162;
    document.getElementById('ps-start-weight').value = p.startWeight ?? 59.3;
    document.getElementById('ps-current-weight').value = p.currentWeight ?? 59.3;
    document.getElementById('ps-target-weight').value = p.targetWeight ?? 54.0;
    document.getElementById('ps-goal').value = p.goal || 'Body Recomposition';
  }

  switchCoachSettingsTab(initialTab);
  document.getElementById('coach-settings-modal')?.classList.remove('hidden');
  refreshIcons();
}

function closeCoachSettingsModal() {
  document.getElementById('coach-settings-modal')?.classList.add('hidden');
}

function switchCoachSettingsTab(tab) {
  ['account', 'personal', 'backup'].forEach(t => {
    const btn = document.getElementById(`cs-tab-${t}`);
    const secEl = document.getElementById(`cs-sec-${t}`);
    if (btn) {
      btn.className = t === tab
        ? 'py-3 px-2 text-rose-500 border-b-2 border-rose-500 bg-rose-500/5'
        : 'py-3 px-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
    }
    if (secEl) {
      secEl.classList.toggle('hidden', t !== tab);
    }
  });
}

function saveCoachAccountSettings(event) {
  event.preventDefault();
  const sec = APP_STATE.security;
  const newPass = (document.getElementById('cs-new-password')?.value || '').trim();
  const newPin = (document.getElementById('cs-new-pin')?.value || '').trim();

  if (newPass && newPass.length < 4) {
    showToast('Password baru minimal 4 karakter.', 'error');
    return;
  }
  if (!/^\d{4,6}$/.test(newPin)) {
    showToast('PIN harus terdiri dari 4–6 digit angka.', 'error');
    return;
  }

  sec.lockOnStartup = Boolean(document.getElementById('cs-lock-startup')?.checked);
  sec.coachName = (document.getElementById('cs-coach-name')?.value || '').trim() || 'TJEN';
  sec.recoveryEmail = (document.getElementById('cs-recovery-email')?.value || '').trim();
  if (newPass) sec.password = newPass;
  sec.pin = newPin;
  sec.securityQuestion = (document.getElementById('cs-sec-question')?.value || '').trim();
  sec.securityAnswer = (document.getElementById('cs-sec-answer')?.value || '').trim();

  saveAppState();
  syncHeaderCoachLabel();
  closeCoachSettingsModal();
  showToast('Pengaturan akun & keamanan disimpan.', 'success');
}

function savePersonalProfileSettings(event) {
  event.preventDefault();
  const p = APP_STATE.personalProfile;
  if (!p) return;

  p.gender = document.getElementById('ps-gender')?.value || 'female';
  p.age = Math.max(12, parseInt(document.getElementById('ps-age')?.value, 10) || 41);
  p.height = Math.max(100, parseInt(document.getElementById('ps-height')?.value, 10) || 162);
  p.startWeight = parseFloat(document.getElementById('ps-start-weight')?.value) || p.startWeight;
  p.currentWeight = parseFloat(document.getElementById('ps-current-weight')?.value) || p.currentWeight;
  p.targetWeight = parseFloat(document.getElementById('ps-target-weight')?.value) || p.targetWeight;
  p.goal = document.getElementById('ps-goal')?.value || 'Body Recomposition';

  saveAppState();
  closeCoachSettingsModal();
  refreshEntireAppUI();
  showToast('Profil mode pribadi diperbarui.', 'success');
}

function exportFullBackupJSON() {
  const jsonStr = JSON.stringify(APP_STATE, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tjen-gym-journal-backup-${TODAY_ISO}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File backup (.json) berhasil diunduh.', 'success');
}

function importFullBackupJSON(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || typeof parsed !== 'object') throw new Error('Format tidak valid');
      APP_STATE = normalizeLoadedState(parsed);
      editingSessionContext = null;
      saveAppState();
      applyThemeUI(APP_STATE.theme || 'dark');
      renderBrandAssets();
      syncHeaderCoachLabel();
      closeCoachSettingsModal();
      refreshEntireAppUI();
      showToast('Data backup berhasil dipulihkan!', 'success');
    } catch (err) {
      showToast('Gagal memulihkan file backup: format JSON tidak valid.', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* =========================================================================
   PRINTABLE REPORT (PDF)
   ========================================================================= */

function printClientReport() {
  const printRoot = document.getElementById('print-report-root');
  const entity = getActiveEntity();
  if (!printRoot || !entity) return;

  const isPersonal = APP_STATE.activeMode === 'personal';
  const coachName = APP_STATE.security.coachName || 'TJEN';
  const sessions = entity.sessions || [];
  const startW = Number(entity.startWeight || entity.currentWeight || 0);
  const currW = Number(entity.currentWeight || startW);
  const heightM = Math.max(1.0, (Number(entity.height) || 160) / 100);
  const bmi = (currW / (heightM * heightM)).toFixed(1);

  const sessionRowsHtml = sessions.map(s => {
    const exSummary = (s.exercises || []).map(ex => {
      const setsStr = (ex.sets || []).map((st, idx) => `S${idx + 1}:${st.weight}kg×${st.reps}`).join(', ');
      return `<div><strong>${escapeHtml(ex.name)}</strong> (${setsStr})</div>`;
    }).join('');
    return `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">#${s.sessionNumber}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">${escapeHtml(s.date || '-')}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">${Number(s.weight || 0).toFixed(1)} kg</td>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">${escapeHtml(s.focus || '-')} (${escapeHtml(s.level || '-')})</td>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">${exSummary || '-'}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;">${escapeHtml(s.notes || '-')}</td>
      </tr>
    `;
  }).join('');

  printRoot.innerHTML = `
    <div style="font-family:Arial,sans-serif;color:#0f172a;padding:24px;">
      <h1 style="margin:0 0 4px 0;font-size:20px;">TJEN — COACHING &amp; GYM JOURNAL</h1>
      <p style="margin:0 0 16px 0;font-size:12px;color:#475569;">
        Coach: <strong>${escapeHtml(coachName)}</strong> • Mode: <strong>${isPersonal ? 'Jurnal Pribadi' : 'Klien PT'}</strong> • Dicetak: ${TODAY_ISO}
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:12px;">
        <tr>
          <td style="border:1px solid #cbd5e1;padding:8px;"><strong>Nama:</strong> ${escapeHtml(entity.name || 'TJEN')}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;"><strong>Usia / TB:</strong> ${entity.age} thn / ${entity.height} cm</td>
          <td style="border:1px solid #cbd5e1;padding:8px;"><strong>BB Awal → Terkini:</strong> ${startW.toFixed(1)} → ${currW.toFixed(1)} kg (BMI ${bmi})</td>
          <td style="border:1px solid #cbd5e1;padding:8px;"><strong>Target:</strong> ${escapeHtml(entity.goal || '-')}</td>
        </tr>
      </table>
      <h2 style="font-size:14px;margin:0 0 8px 0;">Riwayat Sesi (${sessions.length} Sesi)</h2>
      <table style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Sesi</th>
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Tanggal</th>
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">BB</th>
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Fokus</th>
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Rincian Gerakan &amp; Set</th>
            <th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Catatan</th>
          </tr>
        </thead>
        <tbody>
          ${sessionRowsHtml || '<tr><td colspan="6" style="border:1px solid #cbd5e1;padding:10px;text-align:center;">Belum ada sesi tercatat.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  window.print();
}

/* =========================================================================
   HELPERS & TOAST NOTIFICATIONS
   ========================================================================= */

function findGuideByName(name) {
  const q = String(name || '').trim().toLowerCase();
  if (!q) return null;
  return EXERCISE_GUIDES.find(g => g.name.toLowerCase() === q)
    || EXERCISE_GUIDES.find(g => g.name.toLowerCase().includes(q))
    || null;
}

function formatShortDate(isoDate) {
  if (!isoDate) return '-';
  const parts = String(isoDate).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return isoDate;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  let colorClass = 'bg-slate-900 text-white border-slate-700';
  if (type === 'success') colorClass = 'bg-emerald-950/95 text-emerald-200 border-emerald-500/40';
  else if (type === 'error') colorClass = 'bg-rose-950/95 text-rose-200 border-rose-500/40';
  else if (type === 'info') colorClass = 'bg-obsidian-850/95 text-slate-100 border-slate-700';

  const toastEl = document.createElement('div');
  toastEl.className = `px-4 py-3 rounded-xl border shadow-xl text-xs font-semibold flex items-center gap-2 transition-all duration-200 ${colorClass}`;
  toastEl.textContent = message;

  container.appendChild(toastEl);
  setTimeout(() => {
    toastEl.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toastEl.remove(), 220);
  }, 2800);
}
