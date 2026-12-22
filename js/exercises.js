// =========================================================================
// js/exercises.js — GOAL CONFIGS, SPLIT SCHEDULES & EXERCISE GUIDES
// =========================================================================
const PERSONAL_GOALS = {
  recomp: { id: 'recomp', label: 'Rekomposisi Tubuh', repRange: '3-4 set × 8-12 reps', calMult: 1.0, protPerKg: 2.0 },
  fatloss: { id: 'fatloss', label: 'Fat Loss / Cutting', repRange: '3-4 set × 12-15 reps', calMult: 0.82, protPerKg: 2.2 },
  hypertrophy: { id: 'hypertrophy', label: 'Hypertrophy / Otot', repRange: '3-4 set × 8-12 reps', calMult: 1.12, protPerKg: 1.9 },
  strength: { id: 'strength', label: 'Strength & Power', repRange: '4-5 set × 4-6 reps', calMult: 1.08, protPerKg: 1.8 }
};

const FOCUS_CATEGORIES = [
  { id: 'ALL', label: 'Semua Fokus' },
  { id: 'PUSH', label: 'PUSH' },
  { id: 'PULL', label: 'PULL' },
  { id: 'LEG', label: 'LEG' },
  { id: 'UPPER BODY', label: 'UPPER BODY' },
  { id: 'LOWER BODY', label: 'LOWER BODY' },
  { id: 'FULL BODY', label: 'FULL BODY' },
  { id: 'ARM SHOULDER ABS/CORE', label: 'ARM SHOULDER ABS/CORE' }
];

// =========================================================================
// PPLUL FAILURE SCHEDULES (2 SET KE FAILURE)
// =========================================================================
const PPLUL_FAILURE_SCHEDULES = {
  'PUSH': [
    { name: 'Incline Dumbbell Press atau Incline Chest Press Machine', sets: 2, reps: '8-12', note: 'Senin • 2 set × 8–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Flat Dumbbell Press atau Machine Chest Press', sets: 2, reps: '8-12', note: 'Senin • 2 set × 8–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Cable atau Dumbbell Lateral Raise', sets: 2, reps: '12-15', note: 'Senin • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Cable Tricep Pushdown', sets: 2, reps: '10-15', note: 'Senin • 2 set × 10–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Overhead Cable Tricep Extension', sets: 2, reps: '10-15', note: 'Senin • 2 set × 10–15 reps (ke failure) • Istirahat 1–2 mnt' }
  ],
  'PULL': [
    { name: 'Lat Pulldown', sets: 2, reps: '8-12', note: 'Selasa • 2 set × 8–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Seated Cable Row atau Chest-Supported Row', sets: 2, reps: '8-12', note: 'Selasa • 2 set × 8–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Single-Arm Cable Row atau Dumbbell Row', sets: 2, reps: '10-12 / sisi', note: 'Selasa • 2 set × 10–12 reps per sisi (ke failure) • Istirahat 1.5–2 mnt' },
    { name: 'Face Pull atau Reverse Pec Deck', sets: 2, reps: '12-15', note: 'Selasa • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Cable atau Dumbbell Bicep Curl', sets: 2, reps: '10-15', note: 'Selasa • 2 set × 10–15 reps (ke failure) • Istirahat 1–2 mnt' }
  ],
  'LEG': [
    { name: 'Goblet Squat atau Leg Press', sets: 2, reps: '8-12', note: 'Rabu • 2 set × 8–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Seated atau Lying Leg Curl', sets: 2, reps: '10-15', note: 'Rabu • 2 set × 10–15 reps (ke failure) • Istirahat 1.5–2 mnt' },
    { name: 'Hip Thrust Machine', sets: 2, reps: '10-12', note: 'Rabu • 2 set × 10–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Hip Abduction Machine', sets: 2, reps: '12-20', note: 'Rabu • 2 set × 12–20 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Standing atau Seated Calf Raise', sets: 2, reps: '12-15', note: 'Rabu • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' }
  ],
  'UPPER BODY': [
    { name: 'Machine Chest Press atau Dumbbell Press', sets: 2, reps: '10-12', note: 'Jumat • 2 set × 10–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Lat Pulldown atau Cable Row', sets: 2, reps: '10-12', note: 'Jumat • 2 set × 10–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Lateral Raise', sets: 2, reps: '12-15', note: 'Jumat • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Bicep Curl', sets: 2, reps: '10-15', note: 'Jumat • 2 set × 10–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Tricep Pushdown', sets: 2, reps: '10-15', note: 'Jumat • 2 set × 10–15 reps (ke failure) • Istirahat 1–2 mnt' }
  ],
  'LOWER BODY': [
    { name: 'Seated atau Lying Leg Curl', sets: 2, reps: '10-15', note: 'Sabtu • 2 set × 10–15 reps (ke failure) • Istirahat 1.5–2 mnt' },
    { name: 'Hip Thrust Machine', sets: 2, reps: '10-12', note: 'Sabtu • 2 set × 10–12 reps (ke failure) • Istirahat 2–3 mnt' },
    { name: 'Hip Abduction Machine', sets: 2, reps: '12-20', note: 'Sabtu • 2 set × 12–20 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Hip Adduction Machine', sets: 2, reps: '12-15', note: 'Sabtu • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' },
    { name: 'Calf Raise', sets: 2, reps: '12-15', note: 'Sabtu • 2 set × 12–15 reps (ke failure) • Istirahat 1–2 mnt' }
  ]
};

// =========================================================================
// PPL SCHEDULES (PUSH / PULL / LEG)
// =========================================================================
const PPL_SCHEDULES = {
  advance: {
    'PUSH': [
      { name: 'Incline Dumbbell Press (Sudut 15–30°)', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Machine Chest Press', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Dumbbell Lateral Raise', sets: 3, reps: '12-15', note: '3 set × 12–15 reps' },
      { name: 'Seated Dumbbell Shoulder Press', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps' },
      { name: 'Cable Tricep Pushdown (Rope)', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ],
    'PULL': [
      { name: 'Wide-Grip Lat Pulldown', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Seated Cable Row (V-Bar)', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Chest-Supported Machine Row', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps' },
      { name: 'Cable Face Pull (Rope)', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Dumbbell Alternating Bicep Curl', sets: 3, reps: '12', note: '2–3 set × 12 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ],
    'LEG': [
      { name: 'Goblet Squat', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Hip Thrust Machine', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Seated atau Lying Leg Curl Machine', sets: 3, reps: '12', note: '3 set × 12 reps' },
      { name: 'Hip Abduction Machine', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Standing Calf Raise Machine', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ]
  },
  beginner: {
    'PUSH': [
      { name: 'Machine Chest Press', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Dada & bahu depan stabil; punggung rata di sandaran.' },
      { name: 'Incline Dumbbell Press (Sudut 15–30°)', sets: 2, reps: '10-12', note: '2 set × 10–12 reps (RIR 2–3) • Kontrol penurunan beban 2–3 detik.' },
      { name: 'Dumbbell Lateral Raise', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Angkat sebatas bahu, siku sedikit ditekuk.' },
      { name: 'Cable Tricep Pushdown (Rope)', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Siku tetap di samping rusuk.' }
    ],
    'PULL': [
      { name: 'Wide-Grip Lat Pulldown', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Tarik ke dada atas tanpa mengayun.' },
      { name: 'Seated Cable Row (V-Bar)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Rapatkan tulang belikat, jaga postur tegak.' },
      { name: 'Cable Face Pull (Rope)', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Tarik ke arah mata/dahi untuk melatih bahu belakang & postur.' },
      { name: 'Dumbbell Hammer Curl', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Gerakan terkontrol tanpa ayunan pinggul.' }
    ],
    'LEG': [
      { name: 'Goblet Squat', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Jaga lutut searah ujung jari kaki dan dada tegak.' },
      { name: 'Hip Thrust Machine', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Fokus kontraksi glutes tanpa melengkungkan pinggang.' },
      { name: 'Seated Leg Curl Machine', sets: 3, reps: '12', note: '2–3 set × 12 reps (RIR 2–3) • Fokus hamstring secara perlahan.' },
      { name: 'Hip Abduction Machine', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Stabilitas pinggul & glute medius.' }
    ]
  }
};

// =========================================================================
// ULF SCHEDULES (UPPER / LOWER / FULL BODY)
// =========================================================================
const ULF_SCHEDULES = {
  advance: {
    'UPPER BODY': [
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Lat Pulldown', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Dumbbell Lateral Raise', sets: 3, reps: '12-15', note: '3 set × 12–15 reps' },
      { name: 'Face Pulls', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Bicep Curl (Dumbbell atau Cable)', sets: 3, reps: '12', note: '2–3 set × 12 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ],
    'LOWER BODY': [
      { name: 'Goblet Squat', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Hip Thrust Machine', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Seated atau Lying Leg Curl Machine', sets: 3, reps: '12', note: '3 set × 12 reps' },
      { name: 'Hip Abduction Machine', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Calf Raises', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ],
    'FULL BODY': [
      { name: 'Hip Thrust Machine (atau Goblet Squat)', sets: 3, reps: '10-12', note: '3 set × 10–12 reps' },
      { name: 'Chest Press Machine', sets: 3, reps: '10-12', note: '3 set × 10–12 reps (melengkapi Incline DB Press)' },
      { name: 'Cable Row', sets: 3, reps: '10-12', note: '3 set × 10–12 reps (melengkapi Lat Pulldown)' },
      { name: 'Back Extensions (atau Leg Curl Machine)', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Tricep Pushdown (atau Hammer Curl)', sets: 3, reps: '12-15', note: '2–3 set × 12–15 reps' },
      { name: 'Opsional — Walking - Treadmill', sets: 1, reps: '8-10 menit', note: 'Opsional: 8–10 menit' }
    ]
  },
  beginner: {
    'UPPER BODY': [
      { name: 'Chest Press Machine (kedua tangan)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Dada & bahu depan stabil; punggung rata di sandaran.' },
      { name: 'Lat Pulldown (kedua tangan)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Punggung atas/lat; tarik ke dada atas tanpa mengayun.' },
      { name: 'Seated Machine Shoulder Press (kedua tangan)', sets: 2, reps: '10-12', note: '2 set × 10–12 reps (RIR 2–3) • Bahu dengan sandaran penuh agar pinggang tidak melengkung.' },
      { name: 'Dumbbell Lateral Raise (kedua tangan, beban ringan)', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Bahu samping; angkat sebatas bahu, siku sedikit ditekuk.' },
      { name: 'Single-Arm Cable Tricep Pushdown / Bicep Curl (Metode SA)', sets: 2, reps: '12-15 / sisi', note: '2 set × 12–15 reps/sisi (RIR 2–3) • Mulai sisi lebih lemah dulu, samakan reps sisi kuat.' }
    ],
    'LOWER BODY': [
      { name: 'Goblet Squat to Bench / Box (kedua kaki)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Paha depan & koordinasi jongkok aman dengan batas bench.' },
      { name: 'Hip Thrust Machine (kedua kaki)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Glutes nyaman dengan minim tekanan punggung bawah.' },
      { name: 'Seated Leg Curl Machine (kedua kaki)', sets: 3, reps: '12', note: '2–3 set × 12 reps (RIR 2–3) • Hamstring (paha belakang) secara terkontrol.' },
      { name: 'Hip Abduction Machine (kedua kaki)', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Stabilitas pinggul dan glute medius.' },
      { name: 'Opsional — Standing Calf Raises', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Opsional penguatan otot betis.' }
    ],
    'FULL BODY': [
      { name: 'Hip Thrust Machine atau Goblet Squat to Bench', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Melengkapi Lower Body hari sebelumnya.' },
      { name: 'Seated Machine Shoulder Press atau Chest Press Machine', sets: 2, reps: '10-12', note: '2 set × 10–12 reps (RIR 2–3) • Gerakan dorong tubuh atas.' },
      { name: 'Cable Row (kedua tangan)', sets: 3, reps: '10-12', note: '2–3 set × 10–12 reps (RIR 2–3) • Melengkapi Lat Pulldown di Upper Body.' },
      { name: 'Seated Leg Curl atau Hip Abduction Machine', sets: 2, reps: '12-15', note: '2 set × 12–15 reps (RIR 2–3) • Pelengkap tubuh bagian bawah.' },
      { name: 'Single-Arm Cable Bicep Curl / Tricep Pushdown (Metode SA)', sets: 2, reps: '12-15 / sisi', note: '2 set × 12–15 reps/sisi (RIR 2–3) • Kebalikan fokus lengan Upper Body, mulai sisi lemah.' }
    ]
  }
};

// =========================================================================
// EXERCISE GUIDES LIBRARY
// =========================================================================
const EXERCISE_GUIDES = [
  // 1. PUSH
  { id: 'push-1', focus: 'PUSH', level: 'Pemula', name: 'Machine Chest Press', sets: 3, reps: '10-15', rest: '90 dtk', muscles: 'Pectoralis Major, Anterior Deltoid, Triceps', mistakes: 'Mengangkat bahu ke atas (shrugging) dan mengunci siku secara kasar di puncak dorongan.', steps: 'Jaga tulang belakang netral, kontrol fase eksentrik 2–3 detik, dan kunci stabilitas inti (core brace) di setiap repetisi.' },
  { id: 'push-2', focus: 'PUSH', level: 'Pemula', name: 'Incline Dumbbell Press (Sudut 15–30°)', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Upper Chest (Clavicular), Front Deltoid, Triceps', mistakes: 'Sudut bangku terlalu tegak (>45°) sehingga beban berpindah ke bahu depan.', steps: 'Jaga tulang belakang netral, kontrol fase eksentrik 2–3 detik, dan dorong dumbbell membentuk busur halus ke atas dada.' },
  { id: 'push-3', focus: 'PUSH', level: 'Pemula', name: 'Seated Dumbbell Shoulder Press', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Anterior & Lateral Deltoid, Triceps', mistakes: 'Punggung bawah melengkung berlebihan saat kelelahan.', steps: 'Sandarkan punggung rapat pada bangku tegak, kunci perut, dan dorong dumbbell lurus ke atas kepala tanpa membenturkan beban.' },
  { id: 'push-4', focus: 'PUSH', level: 'Pemula', name: 'Pec Deck Machine Fly', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Pectoralis Major (Sternal & Inner)', mistakes: 'Membuka lengan terlalu jauh ke belakang melewati garis bahu.', steps: 'Atur ketinggian kursi sejajar dada tengah, pertahankan siku sedikit menekuk, dan rapatkan kedua bantalan di depan dada.' },
  { id: 'push-5', focus: 'PUSH', level: 'Pemula', name: 'Cable Tricep Pushdown (Rope)', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Triceps Brachii (Lateral & Medial Head)', mistakes: 'Siku bergerak maju-mundur menggunakan momentum bahu.', steps: 'Kunci siku menempel di samping rusuk, dorong tali ke bawah hingga lengan lurus penuh, dan pisahkan ujung tali di titik terbawah.' },
  { id: 'push-6', focus: 'PUSH', level: 'Lanjutan', name: 'Barbell Flat Bench Press', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Pectoralis Major, Anterior Deltoid, Triceps', mistakes: 'Pantat terangkat dari bangku dan pergelangan tangan tertekuk ke belakang.', steps: 'Tarik tulang belikat ke bawah & rapat (retracted), turunkan bar menyentuh dada tengah secara terkontrol, lalu dorong eksplosif.' },
  { id: 'push-7', focus: 'PUSH', level: 'Lanjutan', name: 'Incline Barbell Bench Press', sets: 4, reps: '8-10', rest: '120 dtk', muscles: 'Upper Pectoralis, Anterior Deltoid, Triceps', mistakes: 'Siku melebar 90° keluar sehingga menekan sendi bahu.', steps: 'Genggam bar sedikit lebih lebar dari bahu, turunkan ke dada bagian atas di bawah tulang selangka, lalu dorong kembali.' },
  { id: 'push-8', focus: 'PUSH', level: 'Lanjutan', name: 'Standing Barbell Overhead Press', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Deltoids, Upper Chest, Triceps, Core', mistakes: 'Hyperextension pada punggung bawah saat mendorong beban melewati kepala.', steps: 'Kencangkan glutes dan otot perut, dorong bar lurus vertikal melewati wajah, dan masukkan kepala sedikit ke depan di puncak.' },
  { id: 'push-9', focus: 'PUSH', level: 'Lanjutan', name: 'Weighted Parallel Bar Dips', sets: 3, reps: '8-12', rest: '90 dtk', muscles: 'Lower Chest, Triceps, Anterior Deltoid', mistakes: 'Bahu merosot ke depan (anterior roll) di titik terbawah.', steps: 'Condongkan torso 15–20° ke depan untuk fokus dada, turunkan hingga lengan atas sejajar lantai, lalu dorong naik.' },
  { id: 'push-10', focus: 'PUSH', level: 'Lanjutan', name: 'High-to-Low Cable Crossover', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Lower & Inner Pectoralis Major', mistakes: 'Menarik beban dengan menekuk siku seperti gerakan press.', steps: 'Ambil langkah maju untuk tegangan konstan, bawa kedua pegangan menyilang ringan di depan pinggul bawah.' },
  { id: 'push-11', focus: 'PUSH', level: 'Pemula', name: 'Single Arm Dumbbell Chest Press', sets: 3, reps: '10-12 / sisi', rest: '75 dtk', muscles: 'Pectoralis Major, Anterior Deltoid, Triceps, Core', mistakes: 'Pinggul atau bahu terangkat miring saat mendorong satu dumbbell.', steps: 'Jaga punggung dan panggul tetap stabil di bangku, dorong satu dumbbell ke atas secara terkontrol, lalu ulangi di sisi lain.' },
  { id: 'push-12', focus: 'PUSH', level: 'Pemula', name: 'Single Arm Cable Chest Press', sets: 3, reps: '10-15 / sisi', rest: '75 dtk', muscles: 'Pectoralis Major, Anterior Deltoid, Triceps, Obliques', mistakes: 'Tubuh ikut berputar mengikuti tarikan kabel ke belakang.', steps: 'Kunci posisi kuda-kuda/berdiri stabil dengan core aktif, dorong handle ke depan dada, lalu samakan repetisi tiap sisi.' },
  { id: 'push-13', focus: 'PUSH', level: 'Lanjutan', name: 'Single Arm Overhead Press', sets: 3, reps: '8-12 / sisi', rest: '75 dtk', muscles: 'Anterior & Lateral Deltoid, Triceps, Core', mistakes: 'Memiringkan badan ke samping atau melengkungkan punggung bawah.', steps: 'Stabilkan tubuh dengan perut terkunci, dorong satu beban lurus ke atas kepala hingga sejajar, lalu ganti sisi.' },
  { id: 'push-14', focus: 'PUSH', level: 'Pemula', name: 'Single Arm Tricep Pushdown', sets: 3, reps: '12-15 / sisi', rest: '60 dtk', muscles: 'Triceps Brachii (Lateral & Medial Head)', mistakes: 'Siku maju ke depan atau badan ikut miring saat mendorong.', steps: 'Kunci siku di samping rusuk, dorong handle ke bawah hingga lurus penuh, dan samakan repetisi kiri serta kanan.' },

  // 2. PULL
  { id: 'pull-1', focus: 'PULL', level: 'Pemula', name: 'Wide-Grip Lat Pulldown', sets: 3, reps: '10-15', rest: '90 dtk', muscles: 'Latissimus Dorsi, Teres Major, Biceps', mistakes: 'Mengayunkan torso jauh ke belakang dan menarik bar ke belakang leher.', steps: 'Depresikan tulang belikat terlebih dahulu, tarik bar ke dada bagian atas sambil membusungkan dada.' },
  { id: 'pull-2', focus: 'PULL', level: 'Pemula', name: 'Seated Cable Row (V-Bar)', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Mid-Back (Rhomboids, Trapezius), Lats, Biceps', mistakes: 'Membungkukkan punggung atas saat mengembalikan beban ke depan.', steps: 'Jaga torso tegak stabil, tarik pegangan ke perut bagian bawah sambil merapatkan kedua tulang belikat.' },
  { id: 'pull-3', focus: 'PULL', level: 'Pemula', name: 'Chest-Supported Machine Row', sets: 3, reps: '10-12', rest: '75 dtk', muscles: 'Rhomboids, Mid-Traps, Rear Deltoid, Lats', mistakes: 'Dada terlepas dari bantalan saat beban terasa berat.', steps: 'Tempelkan dada rapat pada bantalan depan, tarik tuas hingga siku sejajar punggung.' },
  { id: 'pull-4', focus: 'PULL', level: 'Pemula', name: 'Cable Face Pull (Rope)', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Rear Deltoid, Rotator Cuff, Lower Traps', mistakes: 'Menarik terlalu rendah ke arah dada atau leher.', steps: 'Tarik tali ke arah dahi sambil melakukan rotasi eksternal bahu sehingga ibu jari mengarah ke belakang.' },
  { id: 'pull-5', focus: 'PULL', level: 'Pemula', name: 'Straight-Arm Cable Pulldown', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Latissimus Dorsi, Teres Major, Long Head Triceps', mistakes: 'Menekuk siku terlalu banyak sehingga berubah menjadi tricep pushdown.', steps: 'Pertahankan lengan hampir lurus, tekan bar dari sejajar mata menuju paha depan dengan mengaktifkan otot lats.' },
  { id: 'pull-6', focus: 'PULL', level: 'Lanjutan', name: 'Bent-Over Barbell Row', sets: 4, reps: '8-10', rest: '120 dtk', muscles: 'Latissimus Dorsi, Rhomboids, Erector Spinae', mistakes: 'Punggung bawah membulat (lumbar flexion) atau berdiri terlalu tegak.', steps: 'Engsel pinggul hingga torso ±45°, tarik bar ke arah pusar dengan siku rapat, dan tahan 1 detik di puncak.' },
  { id: 'pull-7', focus: 'PULL', level: 'Lanjutan', name: 'Weighted Pull-Up', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Latissimus Dorsi, Biceps, Mid-Back, Core', mistakes: 'Mengayunkan kaki (kipping) dan tidak turun hingga lengan lurus penuh.', steps: 'Mulai dari dead-hang dengan bahu aktif, tarik dada mendekati palang, lalu turun terkontrol 2–3 detik.' },
  { id: 'pull-8', focus: 'PULL', level: 'Lanjutan', name: 'Single Arm Dumbbell Row', sets: 3, reps: '10-12 / sisi', rest: '75 dtk', muscles: 'Latissimus Dorsi, Rear Deltoid, Biceps', mistakes: 'Memutar tulang belakang (torso twist) untuk mengangkat dumbbell.', steps: 'Tumpukan satu tangan dan lutut di bangku, tarik dumbbell melengkung ke arah pinggul tanpa memutar bahu.' },
  { id: 'pull-9', focus: 'PULL', level: 'Lanjutan', name: 'T-Bar Row (Chest Supported / Landmine)', sets: 4, reps: '8-10', rest: '90 dtk', muscles: 'Mid-Back, Lats, Trapezius, Rear Delt', mistakes: 'Menghentak beban dari posisi bawah menggunakan pinggang.', steps: 'Kunci postur punggung lurus, tarik beban ke arah dada bawah dan remas tulang belikat secara maksimal.' },
  { id: 'pull-10', focus: 'PULL', level: 'Lanjutan', name: 'Rear Delt Cable Reverse Fly', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Posterior Deltoid, Rhomboids', mistakes: 'Merapatkan tulang belikat terlalu cepat sehingga traps mengambil alih.', steps: 'Silangkan pegangan kabel setinggi bahu, buka lengan ke samping belakang dengan fokus pada bahu belakang.' },
  { id: 'pull-11', focus: 'PULL', level: 'Pemula', name: 'Single Arm Lat Pulldown', sets: 3, reps: '10-12 / sisi', rest: '75 dtk', muscles: 'Latissimus Dorsi, Teres Major, Core', mistakes: 'Menarik dengan lengan menekuk berlebih atau membiarkan bahu terangkat.', steps: 'Duduk stabil, tarik handle satu tangan ke arah rusuk samping dengan bahu tetap turun dan terkontrol.' },
  { id: 'pull-12', focus: 'PULL', level: 'Lanjutan', name: 'Single Arm Cable Row', sets: 3, reps: '10-12 / sisi', rest: '75 dtk', muscles: 'Latissimus Dorsi, Rhomboids, Anti-Rotation Core', mistakes: 'Badan ikut berputar saat menarik pegangan ke belakang.', steps: 'Jaga torso tetap menghadap ke depan, tarik handle ke sisi pinggang, dan tahan kontraksi punggung sesaat.' },

  // 3. LEG
  { id: 'leg-1', focus: 'LEG', level: 'Pemula', name: '45-Degree Leg Press', sets: 3, reps: '10-15', rest: '90 dtk', muscles: 'Quadriceps, Gluteus Maximus, Adductors', mistakes: 'Mengunci lutut lurus 100% di atas dan pinggul terangkat di titik terbawah.', steps: 'Letakkan kaki selebar bahu di tengah platform, turunkan hingga lutut 90°, lalu dorong kuat melalui tumit.' },
  { id: 'leg-2', focus: 'LEG', level: 'Pemula', name: 'Seated Leg Curl Machine', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Hamstrings (Biceps Femoris, Semitendinosus)', mistakes: 'Bantalan paha terlalu longgar sehingga pinggul terangkat.', steps: 'Sejajarkan poros lutut dengan titik putar mesin, tekuk kaki ke bawah sejauh mungkin dan tahan 1 detik.' },
  { id: 'leg-3', focus: 'LEG', level: 'Pemula', name: 'Leg Extension Machine', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Quadriceps (Rectus Femoris, Vastus)', mistakes: 'Mengayunkan beban secara eksplosif lalu menjatuhkannya.', steps: 'Luruskan kedua lutut hingga paha depan berkontraksi penuh, turunkan kembali secara perlahan selama 2 detik.' },
  { id: 'leg-4', focus: 'LEG', level: 'Pemula', name: 'Dumbbell Goblet Squat', sets: 3, reps: '10-15', rest: '75 dtk', muscles: 'Quadriceps, Glutes, Core', mistakes: 'Lutut jatuh ke dalam (knee valgus) dan tumit terangkat dari lantai.', steps: 'Pegang dumbbell vertikal di depan dada, dorong lutut searah ujung jari kaki saat turun jongkok.' },
  { id: 'leg-5', focus: 'LEG', level: 'Pemula', name: 'Standing Calf Raise Machine', sets: 4, reps: '12-20', rest: '45 dtk', muscles: 'Gastrocnemius, Soleus', mistakes: 'Memantulkan gerakan dengan cepat tanpa jeda di posisi regangan bawah.', steps: 'Turunkan tumit di bawah pijakan selama 1 detik, lalu jinjit setinggi mungkin dengan lutut tetap lurus.' },
  { id: 'leg-6', focus: 'LEG', level: 'Lanjutan', name: 'Barbell Back Squat', sets: 4, reps: '6-10', rest: '150 dtk', muscles: 'Quadriceps, Glutes, Hamstrings, Core', mistakes: 'Lutut masuk ke dalam (valgus) atau dada jatuh condong ke depan.', steps: 'Ambil napas dalam (abdominal bracing), dorong pinggul ke belakang & tekuk lutut hingga paha paralel lantai.' },
  { id: 'leg-7', focus: 'LEG', level: 'Lanjutan', name: 'Romanian Deadlift (RDL)', sets: 4, reps: '8-10', rest: '120 dtk', muscles: 'Hamstrings, Gluteus Maximus, Erector Spinae', mistakes: 'Menekuk lutut terlalu banyak seperti squat atau membulatkan punggung bawah.', steps: 'Pertahankan lutut sedikit menekuk statis, dorong pinggul sejauh mungkin ke belakang hingga hamstring teregang penuh.' },
  { id: 'leg-8', focus: 'LEG', level: 'Lanjutan', name: 'Bulgarian Split Squat', sets: 3, reps: '8-12 / kaki', rest: '90 dtk', muscles: 'Quadriceps, Glutes, Core Stabilizers', mistakes: 'Langkah terlalu pendek sehingga tumit depan terangkat.', steps: 'Letakkan punggung kaki belakang di bangku, turunkan pinggul vertikal hingga lutut belakang mendekati lantai.' },
  { id: 'leg-9', focus: 'LEG', level: 'Lanjutan', name: 'Hack Squat Machine', sets: 4, reps: '8-12', rest: '120 dtk', muscles: 'Quadriceps, Glutes', mistakes: 'Punggung bawah terlepas dari sandaran saat turun dalam.', steps: 'Tempelkan punggung dan bahu penuh pada bantalan, turun terkontrol hingga kedalaman maksimal tanpa mengangkat tumit.' },
  { id: 'leg-10', focus: 'LEG', level: 'Lanjutan', name: 'Lying Leg Curl Machine', sets: 3, reps: '10-12', rest: '75 dtk', muscles: 'Hamstrings, Gastrocnemius', mistakes: 'Pinggul terangkat dari bangku saat menarik beban berat.', steps: 'Tekan tulang pinggul menempel rapat pada bangku, tekuk lutut ke arah bokong secara terkontrol.' },
  { id: 'leg-11', focus: 'LEG', level: 'Lanjutan', name: 'Single Leg Leg Press', sets: 3, reps: '10-12 / kaki', rest: '90 dtk', muscles: 'Quadriceps, Glutes (Per Kaki)', mistakes: 'Pinggul terangkat dari sandaran saat lutut turun terlalu dalam.', steps: 'Tempatkan satu kaki di tengah platform, turunkan terkontrol tanpa mengangkat pinggul, lalu dorong lewat tumit.' },
  { id: 'leg-12', focus: 'LEG', level: 'Pemula', name: 'Single Leg Seated Leg Curl', sets: 3, reps: '10-15 / kaki', rest: '60 dtk', muscles: 'Hamstrings (Per Kaki)', mistakes: 'Pinggul miring atau mengayunkan kaki saat menarik bantalan.', steps: 'Lakukan tekukan lutut satu kaki secara terkontrol hingga penuh, turunkan perlahan, lalu samakan repetisi sisi lainnya.' },
  { id: 'leg-13', focus: 'LEG', level: 'Lanjutan', name: 'Single Leg Lying Leg Curl', sets: 3, reps: '10-12 / kaki', rest: '75 dtk', muscles: 'Hamstrings, Gastrocnemius (Per Kaki)', mistakes: 'Pinggul terangkat dari bangku saat menarik satu kaki.', steps: 'Jaga tulang pinggul tetap menempel di bangku, tekuk satu lutut ke arah bokong secara terkontrol, lalu ganti kaki.' },
  { id: 'leg-14', focus: 'LEG', level: 'Pemula', name: 'Single Leg Leg Extension', sets: 3, reps: '10-15 / kaki', rest: '60 dtk', muscles: 'Quadriceps (Per Kaki)', mistakes: 'Mengayunkan beban atau mengunci lutut terlalu kasar di atas.', steps: 'Luruskan satu kaki hingga paha depan berkontraksi penuh, turunkan perlahan selama 2 detik, lalu samakan sisi lain.' },
  { id: 'leg-15', focus: 'LEG', level: 'Pemula', name: 'Single Leg Standing Calf Raise', sets: 3, reps: '12-15 / kaki', rest: '45 dtk', muscles: 'Gastrocnemius, Soleus (Per Kaki)', mistakes: 'Lutut ikut menekuk atau memantul cepat di bawah.', steps: 'Jaga lutut tetap lurus terkontrol, turunkan tumit perlahan lalu jinjit setinggi mungkin pada satu kaki, lalu ganti kaki.' },

  // 4. UPPER BODY
  { id: 'upper-1', focus: 'UPPER BODY', level: 'Pemula', name: 'Dumbbell Flat Bench Press', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Pectoralis Major, Triceps, Front Deltoid', mistakes: 'Pergelangan tangan menekuk ke belakang dan dumbbell beradu di atas.', steps: 'Jaga pergelangan tangan lurus tepat di atas siku, turunkan dumbbell ke samping dada tengah.' },
  { id: 'upper-2', focus: 'UPPER BODY', level: 'Pemula', name: 'Neutral-Grip Lat Pulldown', sets: 3, reps: '10-12', rest: '75 dtk', muscles: 'Latissimus Dorsi, Brachialis, Mid-Back', mistakes: 'Menarik beban dengan bahu terangkat ke telinga.', steps: 'Gunakan pegangan paralel selebar bahu, tarik siku lurus ke bawah menuju rusuk samping.' },
  { id: 'upper-3', focus: 'UPPER BODY', level: 'Pemula', name: 'Dumbbell Lateral Raise', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Lateral Deltoid', mistakes: 'Mengayunkan pinggul dan mengangkat tangan lebih tinggi dari bahu.', steps: 'Angkat dumbbell ke samping sedikit ke depan (scapular plane) hingga sejajar bahu dengan siku memimpin.' },
  { id: 'upper-4', focus: 'UPPER BODY', level: 'Pemula', name: 'Machine Shoulder Press', sets: 3, reps: '10-12', rest: '75 dtk', muscles: 'Anterior & Lateral Deltoid, Triceps', mistakes: 'Leher maju ke depan saat mendorong beban.', steps: 'Atur pegangan sejajar bahu, dorong ke atas dengan kepala tetap menempel pada sandaran.' },
  { id: 'upper-5', focus: 'UPPER BODY', level: 'Pemula', name: 'Assisted Pull-Up / Dip Machine', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Lats, Chest, Triceps, Biceps', mistakes: 'Turun terlalu cepat menggunakan pantulan beban penyeimbang.', steps: 'Gunakan beban bantuan secukupnya agar klien mampu menyelesaikan 10–12 repetisi dengan teknik penuh.' },
  { id: 'upper-6', focus: 'UPPER BODY', level: 'Lanjutan', name: 'Arnold Dumbbell Press', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Anterior, Lateral & Posterior Deltoid, Triceps', mistakes: 'Memutar lengan terlalu cepat sebelum mulai mendorong.', steps: 'Mulai dengan telapak tangan menghadap wajah, putar halus keluar sambil mendorong dumbbell ke atas kepala.' },
  { id: 'upper-7', focus: 'UPPER BODY', level: 'Lanjutan', name: 'Pendlay Barbell Row', sets: 4, reps: '6-8', rest: '120 dtk', muscles: 'Upper Back, Lats, Rear Delts, Core', mistakes: 'Mengangkat dada terlalu tinggi sehingga berubah menjadi row biasa.', steps: 'Mulai setiap repetisi dari bar diam di lantai dengan punggung paralel lantai, tarik eksplosif ke dada bawah.' },
  { id: 'upper-8', focus: 'UPPER BODY', level: 'Lanjutan', name: 'Incline Dumbbell Fly', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Upper & Inner Pectoralis Major', mistakes: 'Meluruskan siku penuh sehingga membebani tendon bisep.', steps: 'Buka lengan membentuk busur lebar dengan siku sedikit ditekuk hingga terasa regangan dada, lalu rapatkan kembali.' },
  { id: 'upper-9', focus: 'UPPER BODY', level: 'Lanjutan', name: 'Chin-Up (Underhand Grip)', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Latissimus Dorsi, Biceps Brachii, Core', mistakes: 'Setengah repetisi (tidak meluruskan siku di posisi bawah).', steps: 'Genggam palang selebar bahu dengan telapak menghadap wajah, tarik dada hingga menyentuh palang.' },
  { id: 'upper-10', focus: 'UPPER BODY', level: 'Lanjutan', name: 'Cable Upright Row', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Lateral Deltoid, Upper Trapezius', mistakes: 'Menarik bar terlalu tinggi melewati dada atas yang memicu shoulder impingement.', steps: 'Tarik bar lurus mendekati tubuh hingga siku sejajar bahu, lalu turunkan terkontrol.' },
  { id: 'upper-11', focus: 'UPPER BODY', level: 'Pemula', name: 'Single Arm Dumbbell Lateral Raise', sets: 3, reps: '12-15 / sisi', rest: '60 dtk', muscles: 'Lateral Deltoid, Core Stabilizers', mistakes: 'Mengayunkan pinggul atau mengangkat lengan terlalu tinggi.', steps: 'Angkat satu dumbbell ke samping sedikit ke depan hingga sejajar bahu dengan siku sedikit ditekuk, lalu ganti sisi.' },
  { id: 'upper-12', focus: 'UPPER BODY', level: 'Pemula', name: 'Single Arm Cable Lateral Raise', sets: 3, reps: '12-15 / sisi', rest: '60 dtk', muscles: 'Lateral Deltoid, Core Stabilizers', mistakes: 'Mengangkat bahu ke atas atau memiringkan tubuh berlebihan.', steps: 'Pegang kabel rendah, angkat lengan ke samping setinggi bahu dengan siku sedikit ditekuk, lalu samakan sisi lain.' },

  // 5. LOWER BODY
  { id: 'lower-1', focus: 'LOWER BODY', level: 'Pemula', name: 'Machine Glute Bridge / Hip Thrust', sets: 3, reps: '12-15', rest: '75 dtk', muscles: 'Gluteus Maximus, Hamstrings', mistakes: 'Melengkungkan punggung bawah (lumbar hyperextension) di titik puncak.', steps: 'Jaga dagu sedikit menunduk, dorong pinggul lewat tumit hingga sejajar lantai dan remas glutes 2 detik.' },
  { id: 'lower-2', focus: 'LOWER BODY', level: 'Pemula', name: 'Step-Up', sets: 3, reps: '10-12 / kaki', rest: '75 dtk', muscles: 'Quadriceps, Glutes, Balance Stabilizers', mistakes: 'Mendorong tubuh naik menggunakan tolakan kaki yang berada di lantai.', steps: 'Fokuskan seluruh dorongan dari tumit kaki yang berada di atas pijakan/kotak, turun perlahan secara terkontrol.' },
  { id: 'lower-3', focus: 'LOWER BODY', level: 'Pemula', name: 'Hip Abduction Machine', sets: 3, reps: '15-20', rest: '45 dtk', muscles: 'Gluteus Medius & Minimus', mistakes: 'Menggunakan momentum ayunan tubuh ke depan.', steps: 'Duduk tegak, dorong kedua bantalan paha keluar secara perlahan dan tahan kontraksi di titik terlebar.' },
  { id: 'lower-4', focus: 'LOWER BODY', level: 'Pemula', name: 'Hip Adduction Machine', sets: 3, reps: '15-20', rest: '45 dtk', muscles: 'Adductor Magnus, Longus & Brevis', mistakes: 'Membuka kaki terlalu cepat tanpa kontrol.', steps: 'Rapatkan kedua bantalan paha ke tengah secara terkontrol untuk memperkuat otot paha dalam.' },
  { id: 'lower-5', focus: 'LOWER BODY', level: 'Pemula', name: 'Seated Calf Raise', sets: 4, reps: '15-20', rest: '45 dtk', muscles: 'Soleus, Gastrocnemius', mistakes: 'Gerakan pendek-pendek dan terburu-buru.', steps: 'Dengan lutut tertekuk 90°, jinjit setinggi mungkin lalu turunkan tumit penuh di setiap repetisi.' },
  { id: 'lower-6', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Conventional Barbell Deadlift', sets: 4, reps: '5-8', rest: '150 dtk', muscles: 'Posterior Chain, Glutes, Hamstrings, Back, Traps', mistakes: 'Pinggul naik lebih cepat daripada bahu dan punggung bawah melengkung.', steps: 'Tarik slack dari bar, kunci punggung lurus, dorong lantai dengan kaki dan kunci pinggul di atas.' },
  { id: 'lower-7', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Barbell Hip Thrust', sets: 4, reps: '8-12', rest: '90 dtk', muscles: 'Gluteus Maximus, Hamstrings', mistakes: 'Posisi kaki terlalu dekat atau terlalu jauh sehingga tulang kering tidak vertikal.', steps: 'Sandarkan tulang belikat bawah di bangku, dorong bar ke atas hingga tulang kering tegak lurus 90° dengan lantai.' },
  { id: 'lower-8', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Walking Lunge', sets: 3, reps: '10-12 / kaki', rest: '90 dtk', muscles: 'Quadriceps, Glutes, Hamstrings, Core', mistakes: 'Lutut depan goyang ke dalam saat melangkah.', steps: 'Ambil langkah terkontrol, turunkan lutut belakang mendekati lantai, lalu dorong maju lewat tumit depan.' },
  { id: 'lower-9', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Barbell Front Squat', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Quadriceps, Upper Back, Core', mistakes: 'Siku turun ke bawah sehingga bar menggelinding ke depan.', steps: 'Angkat siku tinggi sejajar lantai, jaga torso tetap tegak vertikal saat turun dan naik.' },
  { id: 'lower-10', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Cable Pull-Through', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Gluteus Maximus, Hamstrings', mistakes: 'Menarik tali dengan lengan daripada dorongan pinggul.', steps: 'Berdiri membelakangi mesin kabel rendah, tekuk pinggul ke belakang lalu dorong pinggul eksplosif ke depan.' },
  { id: 'lower-11', focus: 'LOWER BODY', level: 'Pemula', name: 'Reverse Lunge', sets: 3, reps: '10-12 / kaki', rest: '75 dtk', muscles: 'Quadriceps, Glutes, Hamstrings, Balance', mistakes: 'Langkah mundur terlalu pendek sehingga lutut depan terdorong berlebih.', steps: 'Melangkah mundur terkontrol hingga lutut belakang mendekati lantai, lalu dorong kembali lewat tumit depan.' },
  { id: 'lower-12', focus: 'LOWER BODY', level: 'Pemula', name: 'Forward Lunge', sets: 3, reps: '10-12 / kaki', rest: '75 dtk', muscles: 'Quadriceps, Glutes, Hamstrings', mistakes: 'Lutut depan melewati jari kaki secara agresif atau kehilangan keseimbangan.', steps: 'Melangkah maju terkontrol, turunkan pinggul hingga kedua lutut membentuk sudut nyaman, lalu dorong balik ke posisi awal.' },
  { id: 'lower-13', focus: 'LOWER BODY', level: 'Pemula', name: 'Single Leg Glute Bridge', sets: 3, reps: '10-15 / kaki', rest: '60 dtk', muscles: 'Gluteus Maximus, Hamstrings, Core', mistakes: 'Pinggul miring turun ke sisi kaki yang terangkat.', steps: 'Berbaring telentang dengan satu kaki menapak dan satu kaki terangkat, dorong pinggul ke atas sambil mengunci glutes.' },
  { id: 'lower-14', focus: 'LOWER BODY', level: 'Lanjutan', name: 'Single Leg Barbell Hip Thrust', sets: 3, reps: '10-12 / kaki', rest: '90 dtk', muscles: 'Gluteus Maximus, Hamstrings, Glute Medius', mistakes: 'Bar bergeser atau pinggul berputar miring saat mendorong.', steps: 'Sandarkan punggung atas di bangku dengan bar terkontrol dan satu kaki menapak, dorong pinggul ke atas lalu ganti kaki.' },
  { id: 'lower-15', focus: 'LOWER BODY', level: 'Pemula', name: 'Single Leg Seated Calf Raise', sets: 3, reps: '12-15 / kaki', rest: '45 dtk', muscles: 'Soleus, Gastrocnemius (Per Kaki)', mistakes: 'Gerakan pendek tanpa regangan penuh di bawah.', steps: 'Dengan lutut tertekuk 90° pada satu kaki, jinjit setinggi mungkin lalu turunkan tumit perlahan, lalu ganti kaki.' },

  // 6. FULL BODY
  { id: 'full-1', focus: 'FULL BODY', level: 'Pemula', name: 'Kettlebell Deadlift to High Pull', sets: 3, reps: '12-15', rest: '75 dtk', muscles: 'Glutes, Hamstrings, Traps, Deltoids', mistakes: 'Mengangkat beban hanya dengan bahu tanpa dorongan pinggul.', steps: 'Lakukan hip hinge untuk mengangkat kettlebell, lalu lanjutkan tarikan siku tinggi sejajar tulang selangka.' },
  { id: 'full-2', focus: 'FULL BODY', level: 'Pemula', name: 'Incline / Standard Push-Up', sets: 3, reps: '10-15', rest: '60 dtk', muscles: 'Chest, Shoulders, Triceps, Core', mistakes: 'Pinggul turun (sagging) dan siku melebar 90° keluar.', steps: 'Kunci tubuh lurus dari kepala hingga tumit, turunkan dada mendekati lantai dengan siku 45°.' },
  { id: 'full-3', focus: 'FULL BODY', level: 'Pemula', name: "Single Arm Farmer's Carry", sets: 3, reps: '30-40 meter / sisi', rest: '60 dtk', muscles: 'Obliques, Core Stabilizers, Forearms, Traps', mistakes: 'Tubuh condong ke sisi beban atau bahu merosot ke bawah.', steps: 'Jinjing satu beban di satu sisi tubuh sambil berjalan tegak lurus, lalu ulangi dengan tangan di sisi lainnya.' },
  { id: 'full-4', focus: 'FULL BODY', level: 'Pemula', name: 'TRX / Ring Inverted Row', sets: 3, reps: '10-15', rest: '60 dtk', muscles: 'Upper Back, Lats, Biceps, Core', mistakes: 'Pinggul turun atau leher mendongak ke atas.', steps: 'Pertahankan tubuh lurus seperti papan, tarik dada menyentuh pegangan TRX lalu turunkan perlahan.' },
  { id: 'full-5', focus: 'FULL BODY', level: 'Pemula', name: 'Medicine Ball Squat to Press', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Quads, Glutes, Shoulders, Core', mistakes: 'Lutut masuk ke dalam saat posisi squat terbawah.', steps: 'Pegang bola di depan dada, lakukan squat penuh, lalu dorong bola lurus ke atas saat berdiri.' },
  { id: 'full-6', focus: 'FULL BODY', level: 'Lanjutan', name: 'Barbell Clean and Press', sets: 4, reps: '6-8', rest: '120 dtk', muscles: 'Legs, Posterior Chain, Shoulders, Triceps, Core', mistakes: 'Bar menjauh dari tubuh saat fase tarikan ke bahu.', steps: 'Tarik bar dekat dengan tubuh ke posisi front rack di bahu, stabilkan core, lalu dorong lurus ke atas kepala.' },
  { id: 'full-7', focus: 'FULL BODY', level: 'Lanjutan', name: 'Dumbbell Thruster', sets: 3, reps: '10-12', rest: '90 dtk', muscles: 'Quadriceps, Glutes, Deltoids, Triceps, Core', mistakes: 'Berhenti terlalu lama di atas sebelum turun ke repetisi berikutnya.', steps: 'Gabungkan front squat dan overhead press dalam satu aliran gerakan mulus dan bertenaga.' },
  { id: 'full-8', focus: 'FULL BODY', level: 'Lanjutan', name: 'Renegade Row with Push-Up', sets: 3, reps: '8-10 / sisi', rest: '90 dtk', muscles: 'Chest, Lats, Triceps, Anti-Rotation Core', mistakes: 'Pinggul berputar miring saat menarik satu dumbbell.', steps: 'Buka kaki lebih lebar dari bahu dalam posisi plank, lakukan push-up lalu tarik dumbbell kanan & kiri bergantian.' },
  { id: 'full-9', focus: 'FULL BODY', level: 'Lanjutan', name: 'Kettlebell Swing (Two-Hand)', sets: 4, reps: '15-20', rest: '60 dtk', muscles: 'Glutes, Hamstrings, Core, Grip', mistakes: 'Melakukan gerakan squat alih-alih hip hinge.', steps: 'Ayunkan kettlebell di antara paha dengan engsel pinggul tajam, lalu kunci pinggul untuk melontarkan beban setinggi dada.' },
  { id: 'full-10', focus: 'FULL BODY', level: 'Lanjutan', name: 'Trap Bar Deadlift', sets: 4, reps: '6-10', rest: '120 dtk', muscles: 'Quads, Glutes, Hamstrings, Traps, Forearms', mistakes: 'Membungkukkan punggung atas saat mulai menarik.', steps: 'Berdiri di tengah trap bar, genggam pegangan sejajar, dorong lantai dengan kuat hingga berdiri tegak.' },

  // 7. ARM SHOULDER ABS/CORE
  { id: 'core-1', focus: 'ARM SHOULDER ABS/CORE', level: 'Pemula', name: 'Single Arm Bicep Curl', sets: 3, reps: '10-15 / sisi', rest: '60 dtk', muscles: 'Biceps Brachii, Brachialis', mistakes: 'Mengayunkan siku ke depan dan menggunakan momentum punggung.', steps: 'Kunci siku di samping tubuh, angkat beban secara terkontrol, lalu samakan repetisi di sisi lainnya.' },
  { id: 'core-2', focus: 'ARM SHOULDER ABS/CORE', level: 'Pemula', name: 'Single Arm Overhead Tricep Extension', sets: 3, reps: '12-15 / sisi', rest: '60 dtk', muscles: 'Triceps Brachii (Long Head), Core', mistakes: 'Siku terbuka terlalu lebar ke samping atau punggung melengkung.', steps: 'Luruskan satu lengan ke atas secara terkontrol hingga trisep berkontraksi penuh, lalu ganti sisi.' },
  { id: 'core-3', focus: 'ARM SHOULDER ABS/CORE', level: 'Pemula', name: 'Dumbbell Hammer Curl', sets: 3, reps: '10-12', rest: '60 dtk', muscles: 'Brachialis, Brachioradialis, Biceps', mistakes: 'Menjatuhkan beban terlalu cepat di fase turun.', steps: 'Pegang dumbbell dengan telapak tangan saling berhadapan (neutral grip), angkat terkontrol tanpa mengayun.' },
  { id: 'core-4', focus: 'ARM SHOULDER ABS/CORE', level: 'Pemula', name: 'Forearm Plank Hold', sets: 3, reps: '45-60 dtk', rest: '45 dtk', muscles: 'Transverse Abdominis, Rectus Abdominis, Obliques', mistakes: 'Pinggul terlalu tinggi atau punggung bawah melengkung turun.', steps: 'Bertumpu pada lengan bawah sejajar bahu, kencangkan perut dan bokong sambil bernapas teratur.' },
  { id: 'core-5', focus: 'ARM SHOULDER ABS/CORE', level: 'Pemula', name: 'Dead Bug Core Stability', sets: 3, reps: '10-12 / sisi', rest: '45 dtk', muscles: 'Deep Core Stabilizers, Transverse Abdominis', mistakes: 'Punggung bawah terangkat dari matras saat kaki diluruskan.', steps: 'Tekan punggung bawah rapat ke matras, turunkan tangan kanan dan kaki kiri secara perlahan bergantian.' },
  { id: 'core-6', focus: 'ARM SHOULDER ABS/CORE', level: 'Lanjutan', name: 'EZ-Bar Skull Crusher', sets: 3, reps: '10-12', rest: '75 dtk', muscles: 'Triceps Brachii (Long & Medial Head)', mistakes: 'Lengan atas bergeser maju-mundur terlalu banyak.', steps: 'Berbaring di bangku datar, tekuk siku menurunkan EZ-bar ke belakang garis kepala, lalu luruskan siku penuh.' },
  { id: 'core-7', focus: 'ARM SHOULDER ABS/CORE', level: 'Lanjutan', name: 'Incline Dumbbell Bicep Curl', sets: 3, reps: '10-12', rest: '60 dtk', muscles: 'Biceps Brachii (Long Head Stretch)', mistakes: 'Mengangkat bahu ke depan saat memulai curl.', steps: 'Sandarkan punggung di bangku incline 45°, biarkan lengan menggantung vertikal untuk regangan bisep maksimal.' },
  { id: 'core-8', focus: 'ARM SHOULDER ABS/CORE', level: 'Lanjutan', name: 'Kneeling Cable Crunch', sets: 3, reps: '12-15', rest: '60 dtk', muscles: 'Rectus Abdominis', mistakes: 'Menarik beban dengan duduk ke tumit (hip flexion) bukan menggulung tulang belakang.', steps: 'Kunci pinggul tetap diam vertikal, tekuk tulang rusuk ke arah pinggul dengan kontraksi otot perut.' },
  { id: 'core-9', focus: 'ARM SHOULDER ABS/CORE', level: 'Lanjutan', name: 'Hanging Leg Raise', sets: 3, reps: '10-15', rest: '60 dtk', muscles: 'Lower Rectus Abdominis, Hip Flexors, Grip', mistakes: 'Mengayunkan badan ke depan-belakang.', steps: 'Bergantung stabil pada palang, angkat kedua kaki lurus hingga sejajar lantai dengan sedikit posterior pelvic tilt.' },
  { id: 'core-10', focus: 'ARM SHOULDER ABS/CORE', level: 'Lanjutan', name: 'Cable Pallof Press (Anti-Rotation)', sets: 3, reps: '12 / sisi', rest: '45 dtk', muscles: 'Obliques, Transverse Abdominis', mistakes: 'Torso ikut tertarik berputar ke arah mesin kabel.', steps: 'Berdiri menyamping dari mesin kabel, dorong pegangan lurus ke depan dada dan tahan dari gaya putar samping.' }
];
