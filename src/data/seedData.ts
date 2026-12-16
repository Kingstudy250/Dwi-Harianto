import {
  BlockchainTransaction,
  HexahelixNode,
  IoTSensorSnapshot,
  KhdCategoryAllocation,
  MeritBadge,
  NotificationPrefs,
  PedagogyModule,
  PortfolioItem,
  TeacherProfile,
} from '../types/edusync';

export const TEACHER_AVATAR_URL = `${import.meta.env.BASE_URL}src/assets/images/avatar_guru_sari_1796392788740.jpg`;
export const SMART_CLASSROOM_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/smart_classroom_sd_1796392788346.jpg`;
export const STEP_CLASSROOM_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/step_classroom_photo_1796883576295.jpg`;
export const STEP_ASSESSMENT_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/step_assessment_scan_1796883575175.jpg`;
export const STEP_WALLET_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/step_merit_wallet_1796883575677.jpg`;
export const BEFORE_OVERTIME_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/before_night_overtime_1796883576033.jpg`;
export const AFTER_CALM_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/after_calm_teacher_1796883574008.jpg`;
export const POA_CREST_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/poa_crest_emblem_1796883575176.jpg`;


export const INITIAL_TEACHER_PROFILE: TeacherProfile = {
  name: 'Ibu Sari Wulandari, S.Pd.',
  school: 'SD Negeri 02 Nusantara Merdeka',
  phase: 'Fase B (Kelas 3–4)',
  employmentStatus: 'Guru SD Non-ASN',
  nuptk: '4829-7621-0038-1142',
  dapodikActive: true,
  email: 'sari.wulandari@sdn02nusantara.sch.id',
  region: 'Jawa Barat - Kab. Bogor',
};

export const INITIAL_NOTIFICATION_PREFS: NotificationPrefs = {
  txEmail: true,
  pedagogyReminder: true,
  burnoutGuardrail: true,
  iotDigest: true,
};

export const INITIAL_KHD_ALLOCATIONS: KhdCategoryAllocation[] = [
  {
    id: 'connectivity',
    label: 'Konektivitas Internet & Kuota Kelas',
    description: 'Paket data pembelajaran SD 150 GB/bulan untuk akses LMS, sinkronisasi IoT, dan sumber belajar daring.',
    allocated: 300000,
    spent: 200000,
  },
  {
    id: 'software',
    label: 'Lisensi Platform & Sumber Belajar SD',
    description: 'Akses modul interaktif Kurikulum Merdeka, bank soal AKM/PISA-like SD, dan media visual kelas.',
    allocated: 250000,
    spent: 250000,
  },
  {
    id: 'hardware',
    label: 'Subsidi Perangkat & Sensor Ajar',
    description: 'Dukungan cicilan tablet ajar, stylus papan pintar, dan pemeliharaan kit IoT kelas dasar.',
    allocated: 200000,
    spent: 112500,
  },
];

export const INITIAL_PORTFOLIOS: PortfolioItem[] = [
  {
    id: 'PRT-SD-2026-01',
    title: 'Modul Interaktif Pecahan Sederhana & Papan Pintar Kelas IV',
    subject: 'Matematika SD',
    phase: 'Fase B (Kelas 3–4)',
    format: 'Modul & IoT Telemetry',
    uploadedAt: '24 Okt 2026',
    summary:
      'Pembelajaran pecahan berbasis eksplorasi visual di papan pintar interaktif dengan rasio diskusi siswa 44% dan asesmen formatif numerasi.',
    autoCapturedByIoT: true,
    privacyConsentVerified: true,
    tpack: {
      contentAccuracy: 14.2,
      contentStructure: 9.5,
      contentOriginality: 9.0,
      pedagogyEngagement: 14.0,
      pedagogyDiction: 9.2,
      pedagogyAssessment: 8.8,
      techRelevance: 14.0,
      techMediaQuality: 4.5,
      ethicsAndBiasGuard: 9.8,
    },
    aiRecommendedScore: 93,
    assessorVerifiedScore: 91,
    assessorCode: 'ASR-LPTK-014 (IPB/UPI)',
    assessorStatus: 'Disetujui Asesor',
    burnoutSavedMinutes: 70,
    blockchainHash: '0x9a3f8c21d04b7e12',
  },
  {
    id: 'PRT-SD-2026-02',
    title: 'Simulasi Siklus Air Nusantara & Pengamatan Proyek Kelompok',
    subject: 'IPAS SD',
    phase: 'Fase B (Kelas 3–4)',
    format: 'Video Praktik & Vision',
    uploadedAt: '18 Okt 2026',
    summary:
      'Rekaman otomatis sesi praktik IPAS menggunakan sensor ruang kelas dengan anonimisasi wajah murid dan rubrik observasi kolaboratif.',
    autoCapturedByIoT: true,
    privacyConsentVerified: true,
    tpack: {
      contentAccuracy: 13.5,
      contentStructure: 8.8,
      contentOriginality: 8.5,
      pedagogyEngagement: 13.2,
      pedagogyDiction: 8.5,
      pedagogyAssessment: 8.2,
      techRelevance: 13.0,
      techMediaQuality: 4.3,
      ethicsAndBiasGuard: 9.5,
    },
    aiRecommendedScore: 88,
    assessorVerifiedScore: 88,
    assessorCode: 'ASR-LPTK-029 (UNJ)',
    assessorStatus: 'Disetujui Asesor',
    burnoutSavedMinutes: 65,
    blockchainHash: '0x4b71e208f9a1c304',
  },
  {
    id: 'PRT-SD-2026-03',
    title: 'Instrumen Literasi Membaca Cerita Rakyat Berbasis AKM SD',
    subject: 'Bahasa Indonesia SD',
    phase: 'Fase B (Kelas 3–4)',
    format: 'Instrumen AKM/PISA-like',
    uploadedAt: '12 Okt 2026',
    summary:
      'Perangkat soal literasi inferensial kontekstual daerah dengan stimulus gambar dan umpan balik berjenjang untuk kelas IV SD.',
    autoCapturedByIoT: false,
    privacyConsentVerified: true,
    tpack: {
      contentAccuracy: 13.0,
      contentStructure: 8.5,
      contentOriginality: 8.2,
      pedagogyEngagement: 12.0,
      pedagogyDiction: 8.8,
      pedagogyAssessment: 9.0,
      techRelevance: 11.5,
      techMediaQuality: 4.0,
      ethicsAndBiasGuard: 9.5,
    },
    aiRecommendedScore: 85,
    assessorVerifiedScore: null,
    assessorCode: 'ASR-LPTK-014 (Menunggu Tinjauan)',
    assessorStatus: 'Menunggu Asesor',
    burnoutSavedMinutes: 42,
    blockchainHash: '0x71c9d4402a8f6e11',
  },
];

export const INITIAL_MERIT_BADGES: MeritBadge[] = [
  {
    id: 'MRB-01',
    title: 'Inovator Numerasi Sekolah Dasar',
    criteria: 'Skor TPACK ≥ 90 pada modul Matematika Fase B berbasis papan pintar',
    issuedAt: '24 Okt 2026',
    credentialHash: '0x88f1c9a03b72e41a',
    lptkEndorser: 'LPTK Konsorsium Pendidikan Dasar',
    points: 150,
  },
  {
    id: 'MRB-02',
    title: 'Pelopor Zero-Burnout Classroom',
    criteria: '≥ 80% bukti pedagogik terotomasi melalui Smart Classroom IoT tanpa borang manual',
    issuedAt: '18 Okt 2026',
    credentialHash: '0x31d4e7b290ca5512',
    lptkEndorser: 'Tim Kurasi Cyber-Physical Kemendikdasmen',
    points: 120,
  },
  {
    id: 'MRB-03',
    title: 'Penjaga Etika & Privasi Murid SD',
    criteria: '100% kepatuhan anonimisasi Computer Vision & izin wali murid',
    issuedAt: '10 Okt 2026',
    credentialHash: '0x62a0f184de93b770',
    lptkEndorser: 'Komite Audit Etika AI Pendidikan',
    points: 100,
  },
];

export const INITIAL_TRANSACTIONS: BlockchainTransaction[] = [
  {
    id: 'TRX-2026-0928',
    blockNumber: 48291,
    timestamp: '24 Okt 2026, 09:15 WIB',
    category: 'Restricted Spending',
    description: 'Subsidi Kuota Internet Pembelajaran SD 150GB',
    amountIdr: 200000,
    status: 'Terverifikasi PoA',
    txHash: '0x91e4a7c023f8b41d',
    validators: ['Kemendikdasmen', 'Bank/PSP', 'Akademisi LPTK'],
    smartContractRule: 'IF merchant IN whitelist_edukasi AND saldo_khd >= nominal THEN AUTO_RELEASE',
  },
  {
    id: 'TRX-2026-0881',
    blockNumber: 48174,
    timestamp: '18 Okt 2026, 14:38 WIB',
    category: 'Merit Smart Contract',
    description: 'Pencairan Koin Insentif Merit TPACK Fase B (Skor 88/100)',
    amountIdr: 350000,
    status: 'Terverifikasi PoA',
    txHash: '0x4b71e208f9a1c304',
    validators: ['Kemendikdasmen', 'Kemenkeu', 'Asesor LPTK'],
    smartContractRule: 'IF tpack_score >= 75 AND hitl_approved == true THEN DISBURSE_MERIT',
  },
  {
    id: 'TRX-2026-0813',
    blockNumber: 47990,
    timestamp: '10 Okt 2026, 11:02 WIB',
    category: 'Restricted Spending',
    description: 'Lisensi Sumber Belajar & Bank Soal AKM SD',
    amountIdr: 250000,
    status: 'Terverifikasi PoA',
    txHash: '0x7c39d112ab54e889',
    validators: ['Kemendikdasmen', 'Bank/PSP', 'Akademisi LPTK'],
    smartContractRule: 'IF merchant IN whitelist_edukasi THEN AUTO_RELEASE',
  },
  {
    id: 'TRX-2026-0722',
    blockNumber: 47805,
    timestamp: '02 Okt 2026, 08:00 WIB',
    category: 'KHD Auto-Release',
    description: 'Alokasi KHD Bulanan (Pool CSR BUMN + APBD)',
    amountIdr: 750000,
    status: 'Terverifikasi PoA',
    txHash: '0x2f88b61e09d4c733',
    validators: ['Kemendikdasmen', 'Kemenkeu', 'Bank/PSP'],
    smartContractRule: 'IF dapodik_non_asn == active AND day_of_month == 1 THEN ALLOCATE_KHD',
  },
];

export interface ClassroomPreset {
  id: string;
  label: string;
  subject: string;
  phase: string;
  studentAttendance: number;
  studentTalkRatioPct: number;
  visualAttentionPct: number;
  boardInteractionsCount: number;
  ambientTempC: number;
  illuminanceLux: number;
  co2Ppm: number;
  events: IoTSensorSnapshot['capturedEvents'];
}

export const CLASSROOM_PRESETS: ClassroomPreset[] = [
  {
    id: 'mat-pecahan',
    label: 'Matematika: Pecahan Sederhana (Kelas IV-B)',
    subject: 'Matematika SD',
    phase: 'Fase B',
    studentAttendance: 28,
    studentTalkRatioPct: 44,
    visualAttentionPct: 89,
    boardInteractionsCount: 34,
    ambientTempC: 25.2,
    illuminanceLux: 430,
    co2Ppm: 560,
    events: [
      {
        id: 'EV-01',
        time: '08:14',
        sensor: 'Smart Board IoT',
        observation: '14 murid bergantian memanipulasi blok pecahan 1/2 dan 1/4 di layar interaktif.',
        pedagogicSignal: 'Technological & Pedagogical Engagement (+14%)',
      },
      {
        id: 'EV-02',
        time: '08:22',
        sensor: 'Edge Audio Prosody',
        observation: 'Rasio dialog siswa mencapai 44% dengan 6 pertanyaan terbuka dari guru.',
        pedagogicSignal: 'Komunikasi Inklusif & Dialogis',
      },
      {
        id: 'EV-03',
        time: '08:31',
        sensor: 'Edge Vision Anonymizer',
        observation: 'Atensi visual kelas stabil di 89% saat diskusi kelompok kecil (wajah teranonimisasi).',
        pedagogicSignal: 'Kepatuhan Privasi Murid SD 100%',
      },
    ],
  },
  {
    id: 'ipas-air',
    label: 'IPAS: Eksperimen Siklus Air (Kelas IV-B)',
    subject: 'IPAS SD',
    phase: 'Fase B',
    studentAttendance: 27,
    studentTalkRatioPct: 51,
    visualAttentionPct: 92,
    boardInteractionsCount: 22,
    ambientTempC: 25.8,
    illuminanceLux: 455,
    co2Ppm: 610,
    events: [
      {
        id: 'EV-11',
        time: '09:40',
        sensor: 'Edge Vision Anonymizer',
        observation: '5 kelompok melakukan observasi penguapan air dengan keterlibatan merata.',
        pedagogicSignal: 'Pembelajaran Aktif Berbasis Inkuiri',
      },
      {
        id: 'EV-12',
        time: '09:52',
        sensor: 'Ambient Comfort IoT',
        observation: 'Sirkulasi udara dan pencahayaan optimal (455 lux, CO2 610 ppm).',
        pedagogicSignal: 'Lingkungan Belajar Ergonomis',
      },
    ],
  },
  {
    id: 'literasi-cerita',
    label: 'Bahasa Indonesia: Literasi Cerita Rakyat (Kelas IV-B)',
    subject: 'Bahasa Indonesia SD',
    phase: 'Fase B',
    studentAttendance: 28,
    studentTalkRatioPct: 47,
    visualAttentionPct: 86,
    boardInteractionsCount: 19,
    ambientTempC: 24.9,
    illuminanceLux: 415,
    co2Ppm: 540,
    events: [
      {
        id: 'EV-21',
        time: '10:35',
        sensor: 'Edge Audio Prosody',
        observation: 'Intonasi bercerita jelas; 11 siswa menyampaikan ringkasan lisan bergiliran.',
        pedagogicSignal: 'Literasi Lisan & Kejelasan Diksi',
      },
      {
        id: 'EV-22',
        time: '10:48',
        sensor: 'Smart Board IoT',
        observation: 'Kuis pemahaman bacaan AKM diselesaikan dengan rata-rata ketuntasan 84%.',
        pedagogicSignal: 'Asesmen Formatif Terintegrasi',
      },
    ],
  },
];

export const INITIAL_PEDAGOGY_MODULES: PedagogyModule[] = [
  {
    id: 'MOD-01',
    order: 1,
    title: 'Dasar Literasi Digital & Perlindungan Data Murid SD',
    description: 'Etika pengajaran digital, anonimisasi identitas murid, dan tata kelola perangkat kelas dasar.',
    durationMinutes: 30,
    phaseFocus: 'Fase A, B, C',
    completed: true,
    tpackGain: 2,
    keyTakeaways: [
      'Wajib memastikan persetujuan orang tua/wali sebelum dokumentasi visual di ruang kelas.',
      'Data mentah dan wajah murid diproses secara edge-anonymized dan tidak pernah disimpan on-chain.',
    ],
  },
  {
    id: 'MOD-02',
    order: 2,
    title: 'Smart Classroom IoT & Zero-Burnout Teaching Workflow',
    description: 'Mengubah sensor papan pintar dan audio prosody menjadi bukti kinerja otomatis tanpa borang manual.',
    durationMinutes: 45,
    phaseFocus: 'Fase B (Kelas 3–4)',
    completed: true,
    tpackGain: 3,
    keyTakeaways: [
      'Sensor IoT menangkap rasio interaksi siswa secara pasif sehingga guru fokus mendampingi anak.',
      'Waktu penyusunan laporan administrasi berkurang hingga 82% per pekan.',
    ],
  },
  {
    id: 'MOD-03',
    order: 3,
    title: 'Desain Modul Ajar Kurikulum Merdeka Berbasis TPACK',
    description: 'Menyelaraskan Content, Pedagogy, dan Technology untuk konsep abstrak SD seperti pecahan dan siklus alam.',
    durationMinutes: 45,
    phaseFocus: 'Fase B & C',
    completed: true,
    tpackGain: 3,
    keyTakeaways: [
      'Kualitas visual tinggi bukan pengganti kedalaman konsep dan interaksi pedagogis.',
      'Integrasi media interaktif selalu berawal dari tujuan capaian pembelajaran.',
    ],
  },
  {
    id: 'MOD-04',
    order: 4,
    title: 'Asesmen Numerasi & Literasi Berbasis AKM / PISA-like SD',
    description: 'Merancang stimulus kontekstual dan rubrik nalar kritis abad ke-21 bagi siswa sekolah dasar.',
    durationMinutes: 60,
    phaseFocus: 'Fase B & C',
    completed: true,
    tpackGain: 3,
    keyTakeaways: [
      'Menggeser pola hafalan menuju pemecahan masalah kehidupan nyata siswa.',
      'Menggunakan umpan balik formatif instan untuk memetakan kebutuhan tiap anak.',
    ],
  },
  {
    id: 'MOD-05',
    order: 5,
    title: 'Refleksi Pedagogik Berbasis Big Data & Validasi Human-in-the-Loop',
    description: 'Membaca rekomendasi Multimodal AI, memitigasi bias konteks sekolah, dan menggunakan hak sanggah.',
    durationMinutes: 40,
    phaseFocus: 'Semua Fase SD',
    completed: false,
    tpackGain: 4,
    keyTakeaways: [
      'Skor AI merupakan rekomendasi awal yang selalu diverifikasi asesor LPTK manusia.',
      'Guru berhak mengajukan keberatan (right to contest) apabila konteks kelas belum terbaca algoritma.',
    ],
  },
];

export const HEXAHELIX_NODES: HexahelixNode[] = [
  {
    id: 'pemerintah',
    label: 'Pemerintah (Kemendikdasmen & Kemenkeu)',
    shortLabel: 'Pemerintah',
    roleTitle: 'Regulator, Verifikator Dapodik & Node PoA Utama',
    contribution:
      'Menetapkan payung hukum, sinkronisasi status aktif guru SD Non-ASN via Dapodik, serta menjaga tata kelola alokasi APBN/APBD dan regulasi perlindungan data.',
    metrics: 'Node PoA #01 - Verifikasi NUPTK Otomatis',
  },
  {
    id: 'akademisi',
    label: 'Akademisi & LPTK',
    shortLabel: 'Akademisi',
    roleTitle: 'Auditor Kurikulum, Pelatih Model & Asesor Human-in-the-Loop',
    contribution:
      'Mengkurasi 2.000+ modul ajar SD, mengaudit bias algoritma antarwilayah (3T vs perkotaan), serta memvalidasi skor TPACK sebelum pencairan Smart Contract.',
    metrics: 'Reliabilitas ICC 0.89 - Weighted Kappa 0.84',
  },
  {
    id: 'bisnis',
    label: 'Dunia Usaha & BUMN (CSR)',
    shortLabel: 'Dunia Usaha',
    roleTitle: 'Penyuntik Likuiditas Pool KHD & Infrastruktur IoT SD',
    contribution:
      'Menyalurkan dana CSR terukur KPI secara langsung ke Smart Contract untuk kuota internet, lisensi belajar, dan perangkat Smart Classroom sekolah dasar.',
    metrics: 'Traceable CSR Pool - 0% Kebocoran Birokrasi',
  },
  {
    id: 'masyarakat',
    label: 'Masyarakat, Komite & Orang Tua',
    shortLabel: 'Masyarakat',
    roleTitle: 'Akuntabilitas Sosial, Izin Privasi & Umpan Balik Komunitas',
    contribution:
      'Memberikan persetujuan etis dokumentasi kelas anak SD, mengawasi dampak pembelajaran nyata, serta berpartisipasi dalam pendanaan komunitas.',
    metrics: '100% Consent Terlacak - Umpan Balik Publik',
  },
  {
    id: 'media',
    label: 'Media & Komunitas Literasi',
    shortLabel: 'Media',
    roleTitle: 'Kampanye Literasi Digital & Transparansi Dampak',
    contribution:
      'Mengamplifikasi praktik baik guru inovatif sekolah dasar serta menyebarluaskan laporan agregat transparansi dana pendidikan kepada publik.',
    metrics: 'Indeks Kepercayaan Publik - Edukasi Siber',
  },
  {
    id: 'perbankan',
    label: 'Perbankan & Penyedia Jasa Pembayaran',
    shortLabel: 'Keuangan',
    roleTitle: 'Agregator Keuangan Berizin BI/OJK & Settlement Merchant',
    contribution:
      'Mengonversi Koin Insentif merit menjadi Rupiah secara sah, menegakkan kepatuhan AML/KYC, dan memproses settlement merchant pendidikan terdaftar.',
    metrics: 'Kepatuhan BI/OJK - Settlement Instan',
  },
];

export const SIX_MONTH_TRAJECTORY = [
  { month: 'Mei', tpackScore: 71, manualAdminHours: 9.5, incentiveTenK: 15 },
  { month: 'Jun', tpackScore: 75, manualAdminHours: 7.2, incentiveTenK: 20 },
  { month: 'Jul', tpackScore: 79, manualAdminHours: 4.8, incentiveTenK: 25 },
  { month: 'Agu', tpackScore: 83, manualAdminHours: 3.1, incentiveTenK: 28 },
  { month: 'Sep', tpackScore: 86, manualAdminHours: 2.0, incentiveTenK: 32 },
  { month: 'Okt', tpackScore: 89, manualAdminHours: 1.4, incentiveTenK: 35 },
];

export interface RegionalBigDataMetric {
  region: string;
  schoolsCount: number;
  teachersVerified: number;
  avgTpack: number;
  zeroBurnoutAvg: number;
  literacyNumeracyGainPct: number;
  biasParityRatio: number;
}

export const REGIONAL_BIG_DATA: RegionalBigDataMetric[] = [
  {
    region: 'Jawa & Bali',
    schoolsCount: 420,
    teachersVerified: 2680,
    avgTpack: 86.4,
    zeroBurnoutAvg: 91,
    literacyNumeracyGainPct: 24.5,
    biasParityRatio: 0.98,
  },
  {
    region: 'Sumatra',
    schoolsCount: 285,
    teachersVerified: 1740,
    avgTpack: 84.1,
    zeroBurnoutAvg: 89,
    literacyNumeracyGainPct: 22.8,
    biasParityRatio: 0.97,
  },
  {
    region: 'Kalimantan & Sulawesi',
    schoolsCount: 195,
    teachersVerified: 1180,
    avgTpack: 82.9,
    zeroBurnoutAvg: 88,
    literacyNumeracyGainPct: 21.6,
    biasParityRatio: 0.96,
  },
  {
    region: 'Wilayah 3T (NTT, Maluku, Papua)',
    schoolsCount: 140,
    teachersVerified: 840,
    avgTpack: 81.2,
    zeroBurnoutAvg: 87,
    literacyNumeracyGainPct: 26.2,
    biasParityRatio: 0.96,
  },
];
