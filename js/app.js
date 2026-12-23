// =========================================================================
// 1. GLOBAL HELPERS & INITIALIZATION (No Duplicate Declarations)
// =========================================================================
const APP_TODAY_ISO = (typeof TODAY_ISO !== 'undefined' && TODAY_ISO)
  ? TODAY_ISO
  : new Date().toISOString().split('T')[0];

function getActiveEntity() {
  if (typeof appState === 'undefined') return null;
  if (appState.appMode === 'personal') return appState.personal;
  const clients = appState.clients || [];
  let cl = clients.find(c => c.id === appState.activeClientId);
  if (!cl && clients.length > 0) {
    cl = clients[0];
    appState.activeClientId = cl.id;
  }
  return cl || appState.personal;
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const styles = {
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
    error: 'bg-rose-950/95 border-rose-500/50 text-rose-200',
    info: 'bg-obsidian-850/95 border-sky-500/40 text-slate-100'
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
  if (typeof getTjenEmblemSVG === 'function') {
    if (headerLogo) headerLogo.innerHTML = getTjenEmblemSVG(mode, 'header');
    if (lockLogo) lockLogo.innerHTML = getTjenEmblemSVG('dark', 'lock');
  }

  saveAppState();
  if (appState.appMode === 'personal' && typeof renderPersonalWeightChart === 'function') {
    renderPersonalWeightChart();
  }
}

function switchAppMode(mode) {
  appState.appMode = mode;
  const btnPers = document.getElementById('mode-btn-personal');
  const btnPt = document.getElementById('mode-btn-pt');
  const ptCard = document.getElementById('pt-client-header-card');
  const persCards = document.getElementById('personal-summary-cards');
  const persPrintBar = document.getElementById('personal-print-bar');
  const ptBlueprint = document.getElementById('pt-blueprint-section');
  const persChart = document.getElementById('personal-chart-section');

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  if (mode === 'pt') {
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 shadow-sm transition';
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (ptCard) ptCard.classList.remove('hidden');
    if (persCards) persCards.classList.add('hidden');
    if (persPrintBar) { persPrintBar.classList.add('hidden'); persPrintBar.classList.remove('flex'); }
    if (ptBlueprint) ptBlueprint.classList.remove('hidden');
    if (persChart) persChart.classList.add('hidden');

    setText('tab-log-label', 'Log Sesi Latihan');
    setText('log-form-heading', 'Input Sesi Pertemuan PT');
    setText('log-form-subheading', 'Catat evaluasi pertemuan, beban (kg) & reps per gerakan.');
    setText('log-notes-label', 'Evaluasi Postur & Catatan Coach');
    setText('log-save-btn-text', 'Simpan Sesi Pertemuan PT');
    setText('gallery-heading', 'Folder Gallery Progress Klien (3 Sisi Potret)');
    setText('history-heading', 'Folder Riwayat Sesi Pertemuan PT');
  } else {
    if (btnPers) btnPers.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-sm transition';
    if (btnPt) btnPt.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (ptCard) ptCard.classList.add('hidden');
    if (persCards) persCards.classList.remove('hidden');
    if (persPrintBar) { persPrintBar.classList.remove('hidden'); persPrintBar.classList.add('flex'); }
    if (ptBlueprint) ptBlueprint.classList.add('hidden');
    if (persChart) persChart.classList.remove('hidden');

    setText('tab-log-label', 'Log Latihan & Berat');
    setText('log-form-heading', 'Catat Sesi Latihan Pribadi');
    setText('log-form-subheading', 'Isi berat badan & detail set/beban/reps latihan hari ini.');
    setText('log-notes-label', 'Catatan Latihan Pribadi');
    setText('log-save-btn-text', 'Simpan Sesi Latihan');
    setText('gallery-heading', 'Folder Gallery Pribadi (3 Sisi Postur)');
    setText('history-heading', 'Folder Riwayat Sesi Latihan Pribadi');
  }

  refreshActiveContextUI();
  saveAppState();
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
        ? 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/25 transition'
        : 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition';
    }
  });

  if (tabName === 'log') {
    if (appState.appMode === 'pt' && typeof renderPTBlueprintGrid === 'function') renderPTBlueprintGrid();
    else if (typeof renderPersonalWeightChart === 'function') renderPersonalWeightChart();
    if (typeof renderGymPlanPlannerPanel === 'function') renderGymPlanPlannerPanel();
  }
  if (tabName === 'guides' && typeof renderExerciseGuides === 'function') renderExerciseGuides();
  if (tabName === 'gallery') renderGalleryFolders();
  if (tabName === 'compare') renderBeforeAfterView();
  if (tabName === 'history') renderHistoryFolders();

  saveAppState();
  if (window.lucide) lucide.createIcons();
}

function refreshActiveContextUI() {
  if (typeof updatePTClientHeaderUI === 'function') updatePTClientHeaderUI();
  if (typeof renderLogExercises === 'function') renderLogExercises();
  if (appState.activeTab === 'gallery') renderGalleryFolders();
  if (appState.activeTab === 'compare') renderBeforeAfterView();
  if (appState.activeTab === 'history') renderHistoryFolders();
  if (appState.activeTab === 'guides' && typeof renderExerciseGuides === 'function') renderExerciseGuides();
}

// =========================================================================
// 3. EXERCISE DATALIST
// =========================================================================
function populateExerciseDatalist() {
  const dl = document.getElementById('exercise-guide-datalist') || document.getElementById('exercise-datalist');
  if (!dl || typeof EXERCISE_GUIDES === 'undefined') return;
  dl.innerHTML = EXERCISE_GUIDES.map(e => `<option value="${e.name}">${e.focus} • ${e.level}</option>`).join('');
}

// =========================================================================
// 4. PHOTO COMPRESSION & ALIGNMENT (GARIS KEPALA & KAKI + ZOOM/PAN)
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

function ensureAlignModalExists() {
  if (document.getElementById('photo-align-modal')) return;
  const div = document.createElement('div');
  div.id = 'photo-align-modal';
  div.className = 'fixed inset-0 z-50 hidden bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6';
  div.innerHTML = `
    <div class="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
      <div class="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="align-modal-title" class="text-sm sm:text-base font-bold">Sejajarkan Foto Postur</h3>
          <p id="align-modal-subtitle" class="text-xs text-slate-400">Sesuaikan zoom &amp; geser foto agar sejajar garis kepala dan kaki</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="align-guide-toggle-btn" onclick="toggleAlignGuides()"
            class="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold transition">
            Garis Pandu: ON
          </button>
          <button type="button" onclick="closePhotoAlignModal()"
            class="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition" title="Tutup">
            ✕
          </button>
        </div>
      </div>
      <div class="p-4 overflow-y-auto flex flex-col items-center gap-4">
        <div id="align-canvas-frame"
          onpointerdown="startAlignDrag(event)"
          onpointermove="moveAlignDrag(event)"
          onpointerup="endAlignDrag()"
          onpointercancel="endAlignDrag()"
          class="relative w-full max-w-[340px] aspect-[3/4] rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 select-none touch-none cursor-grab active:cursor-grabbing">
          <img id="align-target-img" src="" alt="Preview Sejajar" draggable="false"
            class="w-full h-full object-contain origin-center pointer-events-none" />
          <div id="align-guides-layer" class="absolute inset-0 pointer-events-none z-10">
            <div class="absolute inset-x-0 top-[14%] border-t-2 border-dashed border-amber-400/90 flex justify-between px-2">
              <span class="mt-0.5 px-1.5 py-0.5 rounded bg-amber-500/90 text-slate-950 text-[10px] font-extrabold tracking-wide">ATAS KEPALA</span>
            </div>
            <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l border-dashed border-white/25"></div>
            <div class="absolute inset-x-0 bottom-[10%] border-b-2 border-dashed border-emerald-400/90 flex justify-end px-2">
              <span class="mb-0.5 px-1.5 py-0.5 rounded bg-emerald-500/90 text-slate-950 text-[10px] font-extrabold tracking-wide">BAWAH KAKI</span>
            </div>
          </div>
        </div>
        <div class="w-full max-w-md space-y-3 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5">
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold text-slate-300">Zoom In / Zoom Out</span>
            <span id="align-zoom-label" class="font-mono font-bold text-rose-400">1.00x</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="stepAlignZoom(-0.1)" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">-</button>
            <input id="align-zoom-slider" type="range" min="0.5" max="3" step="0.02" value="1" oninput="setAlignZoom(this.value)" class="flex-1 accent-rose-500 cursor-pointer" />
            <button type="button" onclick="stepAlignZoom(0.1)" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">+</button>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div class="flex items-center gap-1">
              <button type="button" onclick="nudgeAlignPos(0, -8)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">↑</button>
              <button type="button" onclick="nudgeAlignPos(0, 8)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">↓</button>
              <button type="button" onclick="nudgeAlignPos(-8, 0)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">←</button>
              <button type="button" onclick="nudgeAlignPos(8, 0)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">→</button>
            </div>
            <button type="button" onclick="resetAlignTransform()" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300">Reset Posisi</button>
          </div>
        </div>
      </div>
      <div class="px-4 py-3 border-t border-slate-800 flex items-center justify-end gap-2">
        <button type="button" onclick="closePhotoAlignModal()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">Batal</button>
        <button type="button" onclick="savePhotoAlignment()" class="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold">Simpan Penyejajaran</button>
      </div>
    </div>
  `;
  document.body.appendChild(div);
}

function openPhotoAlignModal(folderId, angleKey) {
  ensureAlignModalExists();
  const folder = (getActiveEntity().photoFolders || []).find(f => f.id === folderId);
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

  const titleEl = document.getElementById('align-modal-title');
  const imgEl = document.getElementById('align-target-img');
  const sliderEl = document.getElementById('align-zoom-slider');

  if (titleEl) titleEl.textContent = `Sejajarkan Foto • ${folder.title} (${angleKey.toUpperCase()})`;
  if (imgEl) imgEl.src = folder[angleKey];
  if (sliderEl) sliderEl.value = alignState.scale;

  updateAlignGuideVisibility();
  applyAlignPreviewStyle();

  const modal = document.getElementById('photo-align-modal');
  if (modal) modal.classList.remove('hidden');
}

function closePhotoAlignModal() {
  alignState.dragging = false;
  const modal = document.getElementById('photo-align-modal');
  if (modal) modal.classList.add('hidden');
}

function applyAlignPreviewStyle() {
  const imgEl = document.getElementById('align-target-img');
  const zoomLabel = document.getElementById('align-zoom-label');
  const sliderEl = document.getElementById('align-zoom-slider');

  if (imgEl) imgEl.style.transform = getTransformCSS(alignState);
  if (zoomLabel) zoomLabel.textContent = `${Number(alignState.scale).toFixed(2)}x`;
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
  const btn = document.getElementById('align-guide-toggle-btn');
  if (layer) layer.classList.toggle('hidden', !alignState.showGuides);
  if (btn) btn.textContent = alignState.showGuides ? 'Garis Pandu: ON' : 'Garis Pandu: OFF';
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
  const folder = (getActiveEntity().photoFolders || []).find(f => f.id === alignState.folderId);
  if (!folder) return;

  if (!folder.photoTransforms) folder.photoTransforms = {};
  folder.photoTransforms[alignState.angleKey] = {
    scale: Number(alignState.scale.toFixed(3)),
    x: Math.round(alignState.x),
    y: Math.round(alignState.y)
  };

  saveAppState();
  closePhotoAlignModal();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast('Penyejajaran foto (zoom & posisi) tersimpan!', 'success');
}

// =========================================================================
// 5. TAB 3: FOLDER GALLERY
// =========================================================================
async function uploadPosturePhoto(event, folderId, angleKey) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    showToast('Mengompresi & menyimpan foto postur...', 'info');
    const dataUrl = await compressPhoto(file);
    const folder = (getActiveEntity().photoFolders || []).find(f => f.id === folderId);
    if (folder) {
      folder[angleKey] = dataUrl;
      if (!folder.photoTransforms) folder.photoTransforms = {};
      folder.photoTransforms[angleKey] = { scale: 1, x: 0, y: 0 };
      saveAppState();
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
  const folder = (getActiveEntity().photoFolders || []).find(f => f.id === folderId);
  if (folder) {
    folder[angleKey] = null;
    if (folder.photoTransforms) delete folder.photoTransforms[angleKey];
    saveAppState();
    renderGalleryFolders();
    renderBeforeAfterView();
    showToast('Foto dihapus.', 'info');
  }
}

function createNewPhotoFolder() {
  const entity = getActiveEntity();
  if (!entity.photoFolders) entity.photoFolders = [];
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
  saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast(`Folder Foto Sesi #${num} ditambahkan!`, 'success');
}

function deletePhotoFolder(folderId) {
  const entity = getActiveEntity();
  entity.photoFolders = (entity.photoFolders || []).filter(f => f.id !== folderId);
  saveAppState();
  renderGalleryFolders();
  renderBeforeAfterView();
  showToast('Folder foto dihapus.', 'info');
}

function openPhotoPreviewModal(folderId, angleKey) {
  const folder = (getActiveEntity().photoFolders || []).find(f => f.id === folderId);
  if (!folder || !folder[angleKey]) return;
  const imgEl = document.getElementById('photo-preview-img');
  const capEl = document.getElementById('photo-preview-caption');
  const modal = document.getElementById('photo-preview-modal');
  if (imgEl) imgEl.src = folder[angleKey];
  if (capEl) capEl.textContent = `${folder.title} (${parseFloat(folder.weight || 0).toFixed(1)} kg) — ${angleKey.toUpperCase()}`;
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
  const folders = entity.photoFolders || [];
  container.innerHTML = '';

  const angles = [
    { key: 'front', label: 'Tampak Depan', btn: 'Unggah Depan', badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
    { key: 'side', label: 'Tampak Samping', btn: 'Unggah Samping', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    { key: 'back', label: 'Tampak Belakang', btn: 'Unggah Belakang', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
  ];

  folders.forEach((folder, idx) => {
    const slotsHTML = angles.map(a => {
      const img = folder[a.key];
      if (img) {
        const transformCSS = getTransformCSS(getPhotoTransform(folder, a.key));
        return `
          <div class="relative group rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-obsidian-900 overflow-hidden aspect-[3/4]">
            <div class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${a.badge}">
              ${a.label}
            </div>
            <img src="${img}" alt="${a.label}" onclick="openPhotoPreviewModal('${folder.id}', '${a.key}')"
              style="transform: ${transformCSS}; transform-origin: center center;"
              class="w-full h-full object-contain cursor-zoom-in transition duration-200" />
            <div class="absolute bottom-3 inset-x-3 flex items-center justify-center gap-1.5">
              <button type="button" onclick="openPhotoAlignModal('${folder.id}', '${a.key}')"
                class="px-2.5 py-1.5 rounded-xl bg-amber-500/90 hover:bg-amber-500 text-slate-950 text-[11px] font-bold backdrop-blur-md transition">
                Sejajarkan
              </button>
              <label class="px-2.5 py-1.5 rounded-xl bg-obsidian-950/85 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer backdrop-blur-md transition">
                Ganti
                <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', '${a.key}')" class="hidden" />
              </label>
              <button type="button" onclick="deletePosturePhoto('${folder.id}', '${a.key}')"
                class="p-1.5 rounded-xl bg-obsidian-950/85 hover:bg-rose-600 text-white backdrop-blur-md transition" title="Hapus Foto">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
      }
      return `
        <div class="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-obsidian-900/90 aspect-[3/4] p-4 flex flex-col items-center justify-center text-center hover:border-rose-500/50 transition">
          <span class="px-3 py-1 rounded-full text-[11px] font-bold border mb-5 ${a.badge}">
            ${a.label}
          </span>
          ${getSilhouetteSVG(a.key)}
          <p class="text-xs text-slate-400 mt-4 mb-3">Belum ada foto</p>
          <label class="px-4 py-2 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-rose-500 hover:text-white border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer shadow-sm transition">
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
          <span class="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-extrabold">Sesi #${idx + 1}</span>
          <span class="text-sm sm:text-base font-bold">${folder.title}</span>
          <span class="text-xs text-slate-400">• ${parseFloat(folder.weight || 0).toFixed(1)} kg</span>
        </div>
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs font-semibold cursor-pointer transition">
            <i data-lucide="camera" class="w-3.5 h-3.5"></i> Unggah / Perbarui Foto Sesi #${idx + 1}
            <input type="file" accept="image/*" onchange="uploadPosturePhoto(event, '${folder.id}', 'front')" class="hidden" />
          </label>
          ${idx > 0 ? `
            <button type="button" onclick="deletePhotoFolder('${folder.id}')" class="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 transition" title="Hapus Folder">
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

// =========================================================================
// 6. TAB 4: BEFORE VS AFTER
// =========================================================================
let compareAngle = 'front';

function setCompareAngle(angle) {
  compareAngle = angle;
  ['front', 'side', 'back'].forEach(a => {
    const btn = document.getElementById(`cmp-angle-${a}`);
    if (!btn) return;
    btn.className = a === angle
      ? 'px-3 py-1.5 rounded-lg bg-obsidian-800 text-rose-400 shadow-sm transition'
      : 'px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
  renderBeforeAfterView();
}

function renderBeforeAfterView() {
  const grid = document.getElementById('compare-cards-grid');
  if (!grid) return;
  const entity = getActiveEntity();
  const totalQuota = appState.appMode === 'pt' ? (parseInt(entity.totalQuota, 10) || 10) : Math.max(1, (entity.sessions || []).length);

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('compare-heading', appState.appMode === 'pt'
    ? `Evaluasi Transformasi: Before vs After (${totalQuota} Sesi)`
    : 'Evaluasi Transformasi Pribadi: Before vs After');

  const startW = parseFloat(entity.startWeight) || 48.0;
  const curW = parseFloat(entity.currentWeight) || startW;
  const diffW = curW - startW;
  const signW = diffW > 0 ? '+' : '';
  const startBmi = calculateBMI(startW, entity.height).score;
  const curBmi = calculateBMI(curW, entity.height).score;

  setText('cmp-start-weight', `${startW.toFixed(1)} kg`);
  setText('cmp-current-weight', `${curW.toFixed(1)} kg`);
  setText('cmp-current-sub', (entity.sessions && entity.sessions.length > 0) ? entity.sessions[0].date : 'Belum ada sesi');
  setText('cmp-weight-diff', `${signW}${diffW.toFixed(1)} kg`);
  setText('cmp-bmi-progress', `${startBmi} → ${curBmi}`);
  setText('cmp-session-progress', appState.appMode === 'pt'
    ? `${(entity.sessions || []).length} / ${totalQuota} Sesi Selesai`
    : `${(entity.sessions || []).length} Sesi Selesai`);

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
  setText('compare-badge-label', `Baseline Awal vs Sesi #${rightIdx >= 0 ? rightIdx + 1 : 1}`);

  const leftF = folders[leftIdx] || folders[0];
  const rightF = folders[rightIdx] || folders[folders.length - 1];
  const angleTitle = compareAngle === 'front' ? 'Front' : compareAngle === 'side' ? 'Side' : 'Back';

  const buildPortraitCard = (folder, isBefore) => {
    const photo = folder ? folder[compareAngle] : null;
    const photoTransformCSS = folder ? getTransformCSS(getPhotoTransform(folder, compareAngle)) : 'translate(0px, 0px) scale(1)';
    const badgeClass = isBefore ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    const badgeText = isBefore ? 'BEFORE (Baseline)' : 'AFTER (Terkini)';
    const helperSub = isBefore ? 'Unggah foto Sesi #1 di tab Folder Gallery' : 'Unggah foto sesi lanjutan di tab Folder Gallery';

    return `
      <div class="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-obsidian-900/90 aspect-[3/4] p-5 flex flex-col items-center justify-center text-center overflow-hidden relative">
        ${photo
          ? `<span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${badgeClass}">${badgeText}</span>
             <button type="button" onclick="openPhotoAlignModal('${folder.id}', '${compareAngle}')"
               class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-amber-500/90 hover:bg-amber-500 text-slate-950 text-[10px] font-bold backdrop-blur-md transition">
               Sejajarkan
             </button>
             <img src="${photo}" style="transform: ${photoTransformCSS}; transform-origin: center center;"
               class="w-full h-full object-contain rounded-xl transition-transform duration-200" />`
          : `<span class="px-3.5 py-1 rounded-full text-[11px] font-bold border mb-5 ${badgeClass}">${badgeText}</span>
             ${getSilhouetteSVG(compareAngle)}
             <div class="text-xs font-bold text-slate-300 mt-4">Foto ${angleTitle} belum tersedia</div>
             <p class="text-[11px] text-slate-400 mt-1 max-w-[220px]">${helperSub}</p>`
        }
      </div>
    `;
  };

  grid.innerHTML = buildPortraitCard(leftF, true) + buildPortraitCard(rightF, false);
}

// =========================================================================
// 7. TAB 5: FOLDER RIWAYAT SESI
// =========================================================================
const expandedHistoryIds = new Set();

function openSpecificHistorySession(sessionId) {
  expandedHistoryIds.add(sessionId);
  switchTab('history');
}

function toggleAllHistoryFolders(openAll) {
  const entity = getActiveEntity();
  if (openAll) (entity.sessions || []).forEach(s => expandedHistoryIds.add(s.id));
  else expandedHistoryIds.clear();
  renderHistoryFolders();
}

function renderHistoryFolders() {
  const container = document.getElementById('history-folders-container');
  const countBadge = document.getElementById('history-folder-count');
  if (!container || !countBadge) return;
  const entity = getActiveEntity();
  const sessions = entity.sessions || [];
  countBadge.textContent = `${sessions.length} Folder`;
}

// =========================================================================
// 8. LOCK SCREEN & ACCOUNT SETTINGS
// =========================================================================
function toggleInputVisibility(inputId) {
  const el = document.getElementById(inputId);
  if (el) el.type = el.type === 'password' ? 'text' : 'password';
}

function lockApplication() {
  appState.isLocked = true;
  saveAppState();
  const greet = document.getElementById('lock-coach-greeting');
  const qLabel = document.getElementById('lock-security-question-label');
  const cred = document.getElementById('unlock-credential-input');
  if (greet) greet.textContent = `Halo, ${appState.coach.name}`;
  if (qLabel) qLabel.textContent = `Pertanyaan: ${appState.coach.securityQuestion}`;
  if (cred) cred.value = '';
  const ls = document.getElementById('lock-screen');
  if (ls) ls.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function handleUnlockSubmit(evt) {
  evt.preventDefault();
  const val = (document.getElementById('unlock-credential-input')?.value || '').trim();
  if (val === appState.coach.password || val === appState.coach.pin) {
    appState.isLocked = false;
    saveAppState();
    const ls = document.getElementById('lock-screen');
    if (ls) ls.classList.add('hidden');
    showToast(`Selamat datang kembali, ${appState.coach.name}!`, 'success');
  } else {
    showToast('Password atau PIN salah.', 'error');
  }
}

function openCoachSettingsModal(tab = 'account') {
  const modal = document.getElementById('coach-settings-modal');
  if (modal) modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeCoachSettingsModal() {
  const modal = document.getElementById('coach-settings-modal');
  if (modal) modal.classList.add('hidden');
}

// =========================================================================
// 9. BOOTSTRAP ON LOAD
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (typeof appState === 'undefined') return;
  populateExerciseDatalist();
  if (typeof generateDynamicAppIcons === 'function') generateDynamicAppIcons();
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
