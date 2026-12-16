import { NavSection } from '../types/edusync';

export type LanguageMode = 'pelosok' | 'juri';

export interface AppCopy {
  toggleLabelPelosok: string;
  toggleLabelJuri: string;
  activeLanguageBadge: string;
  brandSubtitle: string;
  consortiumTitle: string;
  consortiumPartners: string;
  searchPlaceholder: string;
  navLabels: Record<NavSection, string>;
  sectionTitles: Record<NavSection, string>;
  heroKicker: (school: string, phase: string) => string;
  heroTitle: (name: string) => string;
  heroBody: string;
  heroPrimaryCta: (claimed: boolean) => string;
  heroSecondaryCta: string;
  kpi: {
    tpackTitle: string;
    tpackThreshold: string;
    tpackSub: (count: number) => string;
    burnoutTitle: string;
    burnoutSub: (mins: number) => string;
    supportTitle: string;
    supportSub: (khd: string, merit: string) => string;
    attentionTitle: string;
    attentionBadge: string;
    attentionSub: (badges: number) => string;
  };
  pipeline: {
    kicker: string;
    title: string;
    pauseBtn: string;
    playBtn: string;
    stages: {
      id: 'iot' | 'ai' | 'contract' | 'wallet';
      title: string;
      subtitle: string;
      stepNote: string;
    }[];
  };
  dualLayer: {
    hygieneKicker: string;
    hygieneTitle: string;
    hygieneDesc: string;
    hygieneCta: string;
    motivatorKicker: string;
    motivatorTitle: string;
    motivatorDesc: string;
    motivatorCta: string;
    tierLabel: string;
    thresholdLabel: string;
  };
  trajectory: {
    title: string;
    subtitle: string;
    scoreLegend: string;
    adminLegend: string;
    portfolioLabel: string;
    moduleLabel: string;
    efficiencyLabel: string;
  };
  ledgerPreview: {
    title: string;
    subtitle: string;
    allBtn: string;
    pdpNote: string;
  };
  hexahelix: {
    title: string;
    subtitle: string;
    playBtn: string;
    pauseBtn: string;
  };
  assessment: {
    kicker: string;
    title: string;
    burnoutLabel: string;
    teachingHoursLabel: string;
    adminHoursLabel: string;
    formTitle: string;
    formSubtitle: string;
    formSubmit: string;
    listTitle: (count: number) => string;
    thresholdNote: string;
    appealBtn: string;
    appealModalTitle: string;
    appealFieldLabel: string;
    appealSubmitBtn: string;
  };
  wallet: {
    allocatedLabel: string;
    allocatedSub: string;
    spentLabel: string;
    remainingLabel: string;
    remainingSub: string;
    meritKicker: string;
    meritTitlePrefix: string;
    badgesTitle: (count: number) => string;
    executorKicker: string;
    executorTitle: string;
    executorDesc: string;
    executorBtn: string;
    executorDone: string;
    khdBreakdownTitle: string;
    khdBreakdownSub: string;
    restrictedKicker: string;
    restrictedTitle: string;
    restrictedSub: string;
    restrictedBtn: string;
  };
  bigData: {
    kicker: string;
    title: string;
    subtitle: string;
    regionLabel: string;
    phaseLabel: string;
    tableTitle: string;
    parityColumn: string;
    parityInline: string;
    mapKicker: string;
    mapTitle: string;
    simKicker: string;
    simTitle: string;
    simSliderLabel: string;
  };
  pedagogy: {
    progressLabel: string;
    certLabel: string;
    nextLabel: string;
    title: string;
    subtitle: string;
  };
  ledger: {
    kicker: string;
    title: string;
    subtitle: string;
    verifiedLabel: string;
    volumeLabel: string;
    ribbonKicker: string;
    ribbonTitle: string;
    tamperTitle: string;
  };
  settings: {
    kicker: string;
    title: string;
    notifTitle: string;
    notifSubtitle: string;
  };
}

const PELOSOK_COPY: AppCopy = {
  toggleLabelPelosok: 'Bahasa: Ramah Guru Pelosok',
  toggleLabelJuri: 'Bahasa: Istilah Esai / Juri',
  activeLanguageBadge: 'Bahasa: Ramah Guru Pelosok',
  brandSubtitle: 'Sahabat Mengajar Guru SD',
  consortiumTitle: 'Dijaga 4 Lembaga Resmi',
  consortiumPartners: 'Kemendikdasmen, LPTK, Bank/PSP',
  searchPlaceholder: 'Cari panduan mengajar, penilaian, atau bantuan kuota...',
  navLabels: {
    dashboard: 'Beranda Utama',
    'smart-classroom': 'Kelas Pintar & Offline',
    assessment: 'Penilaian Bebas Ribet',
    'wallet-merit': 'Dompet Kuota & Bonus',
    'big-data': 'Peta Pemerataan SD',
    pedagogy: 'Ide & Panduan Mengajar',
    ledger: 'Catatan Anti-Potongan',
    settings: 'Profil & Jam Istirahat',
  },
  sectionTitles: {
    dashboard: 'Beranda Utama',
    'smart-classroom': 'Kelas Pintar & Offline',
    assessment: 'Penilaian Bebas Ribet',
    'wallet-merit': 'Dompet Kuota & Bonus',
    'big-data': 'Peta Pemerataan SD',
    pedagogy: 'Ide & Panduan Mengajar',
    ledger: 'Catatan Anti-Potongan',
    settings: 'Profil & Jam Istirahat',
  },
  heroKicker: (school, phase) => `Data Sekolah Terhubung - ${school} - ${phase}`,
  heroTitle: (name) => `Selamat Datang, ${name}`,
  heroBody:
    'Aplikasi ini membantu Ibu/Bapak guru SD mencatat kegiatan belajar secara otomatis dari kelas (bahkan saat sinyal internet susah), menilai tanpa lembur kertas, serta menyalurkan bantuan kuota dan bonus prestasi secara utuh.',
  heroPrimaryCta: (claimed) => (claimed ? 'Lihat Dompet & Bonus' : 'Cairkan Bonus Prestasi'),
  heroSecondaryCta: 'Lihat Kelas Pintar & Offline',
  kpi: {
    tpackTitle: 'Skor Kualitas Mengajar',
    tpackThreshold: 'Batas Aman ≥ 75',
    tpackSub: (count) => `${count} bukti mengajar dinilai tim kampus LPTK`,
    burnoutTitle: 'Kenyamanan Kerja (Bebas Lembur)',
    burnoutSub: (mins) => `Hemat ${mins} menit waktu ketik laporan bulan ini`,
    supportTitle: 'Total Bantuan & Bonus Bulan Ini',
    supportSub: (khd, merit) => `Kuota & Alat ${khd} - Bonus ${merit}`,
    attentionTitle: 'Keaktifan Murid di Kelas',
    attentionBadge: 'Wajah Murid Aman',
    attentionSub: (badges) => `${badges} piagam penghargaan resmi tercatat`,
  },
  pipeline: {
    kicker: 'Alur Kerja Otomatis Dari Ruang Kelas Hingga Rekening Guru',
    title: 'Perjalanan Bukti Mengajar Menjadi Bantuan Kuota & Bonus',
    pauseBtn: 'Jeda Alur',
    playBtn: 'Putar Alur',
    stages: [
      {
        id: 'iot',
        title: 'Alat Kelas & Kotak Offline',
        subtitle: 'Catat keaktifan tanpa kamera wajah',
        stepNote: '1. Wajah murid disamarkan otomatis',
      },
      {
        id: 'ai',
        title: 'Asisten Penilai Otomatis',
        subtitle: 'Cek mutu mengajar adil kota & 3T',
        stepNote: '2. Hitung skor 0–100 tanpa kertas',
      },
      {
        id: 'contract',
        title: 'Dijaga 4 Lembaga Resmi',
        subtitle: 'Kemendikdasmen, Kemenkeu, Bank, LPTK',
        stepNote: '3. Kunci dana bebas potongan',
      },
      {
        id: 'wallet',
        title: 'Dompet Kuota & Bonus',
        subtitle: 'Kuota internet & bonus Rupiah utuh',
        stepNote: '4. Cair langsung ke guru SD',
      },
    ],
  },
  dualLayer: {
    hygieneKicker: 'Dompet Bantuan Kuota & Alat Mengajar - Belanja Khusus Kebutuhan Mengajar',
    hygieneTitle: 'Dompet Bantuan Kuota & Alat Mengajar',
    hygieneDesc:
      'Bantuan rutin bulanan untuk beli kuota internet sekolah, materi belajar SD, dan alat peraga/perangkat mengajar agar gaji pribadi tidak terpakai.',
    hygieneCta: 'Buka Dompet Kuota',
    motivatorKicker: 'Bonus Prestasi & Jenjang Karier - Penilaian Adil Dibantu Dosen LPTK',
    motivatorTitle: 'Bonus Prestasi & Jenjang Karier Guru',
    motivatorDesc:
      'Penghargaan tambahan berupa uang dan kenaikan tingkat karier bagi guru SD yang aktif membimbing murid lewat praktik nyata di kelas.',
    motivatorCta: 'Lihat Bukti Mengajar',
    tierLabel: 'Tingkat Karier Anda Saat Ini',
    thresholdLabel: 'Syarat cair bonus otomatis: nilai ≥ 75',
  },
  trajectory: {
    title: 'Perkembangan Mutu Mengajar & Pengurangan Lembur (6 Bulan)',
    subtitle: 'Nilai mengajar naik sementara waktu menulis laporan kertas turun drastis',
    scoreLegend: 'Nilai Mengajar',
    adminLegend: 'Jam Nulis Laporan Manual',
    portfolioLabel: 'Bukti Mengajar Tersimpan',
    moduleLabel: 'Panduan Mengajar Selesai',
    efficiencyLabel: 'Waktu Laporan Berkurang',
  },
  ledgerPreview: {
    title: 'Catatan Dana Utuh & Anti-Potongan',
    subtitle: 'Setiap rupiah bantuan dicatat bersama oleh 4 lembaga resmi tanpa data pribadi murid',
    allBtn: 'Lihat Semua Catatan',
    pdpNote: 'Privasi Terjaga: Foto/suara murid tidak dikirim keluar sekolah; hanya ringkasan skor yang dicatat.',
  },
  hexahelix: {
    title: 'Gotong Royong 6 Pihak Pendukung Guru',
    subtitle: 'Klik lingkaran atau putar untuk melihat siapa saja yang membantu guru SD',
    playBtn: 'Putar Gotong Royong',
    pauseBtn: 'Jeda Siklus',
  },
  assessment: {
    kicker: 'Penilaian Bebas Ribet - Hemat 82% Waktu Laporan Guru',
    title: 'Penilaian Mengajar Otomatis & Didampingi Dosen LPTK',
    burnoutLabel: 'Skor Kenyamanan Kerja Guru',
    teachingHoursLabel: 'Jam Mengajar Tatap Muka / Minggu',
    adminHoursLabel: 'Waktu Menulis Laporan Manual / Minggu',
    formTitle: 'Kirim Bukti Praktik Mengajar',
    formSubtitle:
      'Ceritakan singkat kegiatan kelas Anda; sistem membantu merapikan penilaian sebelum diperiksa dosen pendamping LPTK.',
    formSubmit: 'Nilai Otomatis & Kirim ke Dosen Penilai',
    listTitle: (count) => `Daftar Penilaian Bukti Mengajar (${count})`,
    thresholdNote: 'Batas Nilai Bonus ≥ 75',
    appealBtn: 'Minta Penilaian Ulang',
    appealModalTitle: 'Minta Penilaian Ulang',
    appealFieldLabel: 'Ceritakan kondisi kelas Anda agar ditinjau dosen penilai ketiga',
    appealSubmitBtn: 'Kirim Permintaan Tinjau Ulang',
  },
  wallet: {
    allocatedLabel: 'Jatah Bantuan Kuota & Alat Bulan Ini',
    allocatedSub: 'Masuk otomatis setiap tanggal 1',
    spentLabel: 'Sudah Dipakai Belanja Kebutuhan Mengajar',
    remainingLabel: 'Sisa Saldo Bantuan Kuota & Alat',
    remainingSub: 'Belanja Khusus Kebutuhan Mengajar',
    meritKicker: 'Bonus Prestasi & Jenjang Karier - Sertifikat Resmi',
    meritTitlePrefix: 'Jenjang Karier',
    badgesTitle: (count) => `Piagam Penghargaan Resmi Anda (${count})`,
    executorKicker: 'Aturan Pencairan Otomatis Tanpa Potongan',
    executorTitle: 'Pencairan Bonus Prestasi Mengajar',
    executorDesc:
      'Bonus langsung masuk rekening bank atau dompet digital Anda utuh setelah 4 syarat di bawah terpenuhi.',
    executorBtn: 'Cairkan Bonus Sekarang',
    executorDone: 'Bonus Bulan Ini Sudah Masuk Rekening',
    khdBreakdownTitle: 'Rincian Dompet Bantuan Kuota & Alat Mengajar',
    khdBreakdownSub: 'Dana dijaga khusus untuk keperluan mengajar anak SD agar tepat sasaran.',
    restrictedKicker: 'Belanja Khusus Kebutuhan Mengajar',
    restrictedTitle: 'Coba Simulasi Belanja dengan Saldo Bantuan',
    restrictedSub:
      'Lihat bagaimana sistem meloloskan pembelian kuota/alat tulis mengajar dan menolak belanja hiburan.',
    restrictedBtn: 'Coba Bayar dengan Saldo Bantuan',
  },
  bigData: {
    kicker: 'Peta Pemerataan SD - Keadilan Penilaian Kota & Pelosok',
    title: 'Pemerataan Kualitas Mengajar & Kemampuan Membaca Siswa SD',
    subtitle:
      'Memastikan guru di desa, kepulauan, dan wilayah 3T mendapat nilai seadil guru di kota besar meskipun alat kelasnya sederhana.',
    regionLabel: 'Pilih Wilayah',
    phaseLabel: 'Kelas / Fase SD',
    tableTitle: 'Perbandingan Pemerataan Mutu & Indeks Keadilan Kota & Pelosok',
    parityColumn: 'Indeks Keadilan Kota & Pelosok',
    parityInline: 'Indeks Keadilan Kota & Pelosok',
    mapKicker: 'Peta Sebaran Sekolah SD Nusantara',
    mapTitle: 'Klik Titik SD Perkotaan, Pedesaan, atau Wilayah 3T',
    simKicker: 'Simulasi Dukungan Tambahan Wilayah 3T',
    simTitle: 'Simulasi Pengiriman Kotak Offline & Kuota 3T',
    simSliderLabel: 'Jumlah Bantuan Alat Offline, Kuota & Pendampingan Daerah 3T',
  },
  pedagogy: {
    progressLabel: 'Panduan Mengajar Selesai',
    certLabel: 'Sertifikat Pelatihan Terkumpul',
    nextLabel: 'Saran Panduan Berikutnya',
    title: 'Kumpulan Ide & Panduan Praktis Mengajar SD',
    subtitle:
      'Panduan ringkas bersama dosen LPTK untuk alat peraga sederhana, literasi numerasi, dan menjaga waktu istirahat guru.',
  },
  ledger: {
    kicker: 'Catatan Dijaga 4 Lembaga Resmi (Anti-Potongan)',
    title: 'Catatan Dana Utuh & Bukti Penyaluran Tanpa Potongan',
    subtitle:
      'Semua bantuan kuota dan bonus tercatat rapi serta diperiksa 4 lembaga (Kemendikdasmen, Kemenkeu, Bank, LPTK) agar tidak bisa dipotong sepihak.',
    verifiedLabel: 'Catatan Sah Terjaga',
    volumeLabel: 'Total Dana Tersalur Utuh',
    ribbonKicker: 'Rangkaian Catatan Terkunci Berantai',
    ribbonTitle: 'Klik Salah Satu Catatan untuk Menguji Keamanan Anti-Ubah',
    tamperTitle: 'Uji Keamanan Catatan (Coba Ubah Nominal) - Catatan #',
  },
  settings: {
    kicker: 'Data Diri Sekolah & Perlindungan Jam Istirahat',
    title: 'Profil Guru SD & Jam Istirahat',
    notifTitle: 'Pengingat & Pelindung Waktu Istirahat Guru',
    notifSubtitle: 'Hentikan pesan aplikasi setelah jam sekolah agar guru bisa beristirahat tenang bersama keluarga.',
  },
};

const JURI_COPY: AppCopy = {
  toggleLabelPelosok: 'Bahasa: Ramah Guru Pelosok',
  toggleLabelJuri: 'Bahasa: Istilah Esai / Juri',
  activeLanguageBadge: 'Bahasa: Istilah Esai / Juri',
  brandSubtitle: 'Cyber-Physical Guru SD',
  consortiumTitle: 'Konsorsium PoA',
  consortiumPartners: 'Kemendikdasmen, LPTK, Bank/PSP',
  searchPlaceholder: 'Cari modul pedagogik, portofolio, atau transaksi...',
  navLabels: {
    dashboard: 'Dashboard Ekosistem',
    'smart-classroom': 'Smart Classroom IoT',
    assessment: 'Asesmen & AI',
    'wallet-merit': 'Dompet & Rekognisi',
    'big-data': 'Big Data Pedagogik',
    pedagogy: 'Akselerasi Pedagogik',
    ledger: 'Audit Ledger PoA',
    settings: 'Pengaturan Akun',
  },
  sectionTitles: {
    dashboard: 'Dashboard Ekosistem',
    'smart-classroom': 'Smart Classroom IoT',
    assessment: 'Zero-Burnout Assessment & AI',
    'wallet-merit': 'Dompet KHD & Rekognisi Merit',
    'big-data': 'Big Data Pedagogik SD',
    pedagogy: 'Akselerasi Pedagogik SD',
    ledger: 'Audit Ledger PoA',
    settings: 'Pengaturan Akun',
  },
  heroKicker: (school, phase) => `Dapodik & NUPTK Aktif - ${school} - ${phase}`,
  heroTitle: (name) => `Selamat Datang, ${name}`,
  heroBody:
    'Ekosistem Cyber-Physical NUSANTARA-EDUSYNC mengotomatisasi bukti pedagogik kelas SD melalui Smart Classroom IoT dan Multimodal AI agar Anda bebas dari beban administrasi dan memperoleh rekognisi merit secara transparan.',
  heroPrimaryCta: (claimed) => (claimed ? 'Lihat Rekognisi Merit' : 'Klaim Insentif Merit'),
  heroSecondaryCta: 'Smart Classroom IoT',
  kpi: {
    tpackTitle: 'Kompetensi TPACK SD',
    tpackThreshold: 'Ambang ≥ 75',
    tpackSub: (count) => `${count} portofolio dievaluasi Multimodal AI & LPTK`,
    burnoutTitle: 'Indeks Zero-Burnout',
    burnoutSub: (mins) => `Menghemat ${mins} menit kerja admin bulan ini`,
    supportTitle: 'Dukungan Bulan Ini',
    supportSub: (khd, merit) => `KHD ${khd} - Merit ${merit}`,
    attentionTitle: 'Atensi Kelas IoT',
    attentionBadge: 'Teranonimisasi',
    attentionSub: (badges) => `${badges} lencana merit tersertifikasi on-chain`,
  },
  pipeline: {
    kicker: 'Arsitektur Aliran Data Real-Time Cyber-Physical',
    title: 'Aliran Paket Bukti Kelas Menuju Rekognisi & Dompet Guru',
    pauseBtn: 'Jeda Aliran Paket',
    playBtn: 'Putar Aliran Paket',
    stages: [
      {
        id: 'iot',
        title: 'Smart Classroom IoT',
        subtitle: 'Edge Vision & Audio',
        stepNote: '1. Enkripsi Edge Tanpa PII',
      },
      {
        id: 'ai',
        title: 'Multimodal AI',
        subtitle: 'Rubrik TPACK & Bias',
        stepNote: '2. Penilaian Rubrik 0–100',
      },
      {
        id: 'contract',
        title: 'Smart Contract PoA',
        subtitle: 'Konsorsium 4 Node',
        stepNote: '3. Validasi IF-THEN & LPTK',
      },
      {
        id: 'wallet',
        title: 'Dompet Guru',
        subtitle: 'KHD & Merit Rupiah',
        stepNote: '4. Settlement KHD & Merit',
      },
    ],
  },
  dualLayer: {
    hygieneKicker: 'Hygiene Layer - Smart E-Wallet & Restricted Spending',
    hygieneTitle: 'Dukungan Kebutuhan Hidup Digital (KHD)',
    hygieneDesc:
      'Alokasi otomatis melalui Smart Contract PoA untuk kuota pembelajaran, lisensi AKM/LMS SD, dan perangkat ajar tanpa potongan birokrasi.',
    hygieneCta: 'Kelola Dompet',
    motivatorKicker: 'Motivator Layer - Multimodal AI & Human-in-the-Loop',
    motivatorTitle: 'Merit-Based Professional Recognition',
    motivatorDesc:
      'Penghargaan profesional guru SD berbasis bukti praktik kelas nyata yang dievaluasi NLP, Computer Vision, dan divalidasi asesor LPTK.',
    motivatorCta: 'Buka Asesmen AI',
    tierLabel: 'Tingkat Rekognisi Saat Ini',
    thresholdLabel: 'Ambang pencairan Smart Contract: ≥ 75 poin',
  },
  trajectory: {
    title: 'Trajektori Akselerasi Pedagogik & Zero-Burnout (6 Bulan)',
    subtitle: 'Kenaikan skor TPACK seiring penurunan jam administrasi manual guru SD',
    scoreLegend: 'Skor TPACK',
    adminLegend: 'Jam Admin Manual',
    portfolioLabel: 'Portofolio Terunggah',
    moduleLabel: 'Modul Pedagogik SD',
    efficiencyLabel: 'Efisiensi Asesmen AI',
  },
  ledgerPreview: {
    title: 'Transparansi Dana & Audit Ledger PoA',
    subtitle: 'Pencatatan hash transaksi terverifikasi konsorsium tanpa menyimpan PII on-chain',
    allBtn: 'Semua Ledger',
    pdpNote: 'Kepatuhan PDP: Hanya bukti hash dan metadata audit yang disimpan pada ledger konsorsium.',
  },
  hexahelix: {
    title: 'Tata Kelola Hexahelix (HCMM)',
    subtitle: 'Pilih simpul atau putar siklus kolaborasi 6 aktor',
    playBtn: 'Putar Siklus Hexahelix',
    pauseBtn: 'Jeda Siklus Hexahelix',
  },
  assessment: {
    kicker: 'Zero-Burnout Assessment Engine - Pengurangan Beban Admin 82%',
    title: 'Asesmen Multimodal AI & Validasi Human-in-the-Loop',
    burnoutLabel: 'Indeks Zero-Burnout',
    teachingHoursLabel: 'Jam Mengajar Tatap Muka / Minggu',
    adminHoursLabel: 'Beban Administrasi Manual / Minggu',
    formTitle: 'Evaluasi Portofolio Multimodal AI',
    formSubtitle: 'NLP dan Computer Vision memetakan bukti ke rubrik TPACK (0–100) sebelum divalidasi asesor LPTK.',
    formSubmit: 'Analisis Multimodal AI & Kirim ke Asesor',
    listTitle: (count) => `Daftar Evaluasi Rubrik TPACK (${count})`,
    thresholdNote: 'Ambang Smart Contract ≥ 75',
    appealBtn: 'Ajukan Keberatan',
    appealModalTitle: 'Ajukan Keberatan (Hak Sanggah)',
    appealFieldLabel: 'Alasan Kontekstual untuk Adjudikasi Asesor Ketiga LPTK',
    appealSubmitBtn: 'Kirim ke Asesor Ketiga',
  },
  wallet: {
    allocatedLabel: 'Alokasi KHD Bulan Ini',
    allocatedSub: 'Pool CSR BUMN + APBD - Auto-Release tgl 1',
    spentLabel: 'Telah Digunakan (Merchant Edukasi)',
    remainingLabel: 'Sisa Saldo KHD Tersedia',
    remainingSub: 'Restricted Spending - Khusus Pendidikan',
    meritKicker: 'Merit-Based Professional Recognition - On-Chain Credentials',
    meritTitlePrefix: 'Rekognisi Profesional',
    badgesTitle: (count) => `Lencana Merit Terverifikasi Blockchain (${count})`,
    executorKicker: 'Smart Contract IF-THEN Executor',
    executorTitle: 'Pencairan Koin Insentif Merit',
    executorDesc:
      'Dana dicairkan ke rekening Rupiah melalui agregator Bank/PSP berizin BI & OJK setelah 4 syarat terpenuhi.',
    executorBtn: 'Eksekusi Smart Contract & Cairkan',
    executorDone: 'Insentif Telah Dicairkan via Smart Contract',
    khdBreakdownTitle: 'Rincian Alokasi KHD (Hygiene Factor)',
    khdBreakdownSub: 'Dana terkunci pada kategori penunjang pengajaran sekolah dasar.',
    restrictedKicker: 'Simulasi Pembelanjaan Terbatas (Restricted Spending)',
    restrictedTitle: 'Uji Transaksi Merchant KHD',
    restrictedSub:
      'Uji bagaimana Smart Contract meloloskan merchant edukasi dan memblokir merchant non-pendidikan.',
    restrictedBtn: 'Uji Transaksi Smart Contract',
  },
  bigData: {
    kicker: 'Big Data Pedagogik SD - Audit Bias & Konsistensi Antarasesor',
    title: 'Analitik Kompetensi Guru & Dampak Literasi Siswa SD',
    subtitle:
      'Pemantauan lintas wilayah untuk memastikan kesetaraan evaluasi antara sekolah perkotaan dan wilayah 3T tanpa bias fasilitas digital.',
    regionLabel: 'Wilayah',
    phaseLabel: 'Fase Sekolah Dasar',
    tableTitle: 'Perbandingan Big Data Kompetensi & Paritas Bias Wilayah',
    parityColumn: 'Paritas Bias',
    parityInline: 'Paritas Bias',
    mapKicker: 'Peta Sebaran Simpul Nusantara',
    mapTitle: 'Klik Simpul Perkotaan, Pedesaan, atau Wilayah 3T',
    simKicker: 'Proyeksi Pemerataan Nasional',
    simTitle: 'Simulasi Intervensi Bantuan 3T',
    simSliderLabel: 'Intensitas Intervensi Kit IoT, Kuota & Pendampingan LPTK 3T',
  },
  pedagogy: {
    progressLabel: 'Progres Akselerasi Pedagogik SD',
    certLabel: 'Sertifikat Mikro-Kredensial',
    nextLabel: 'Rekomendasi Berikutnya',
    title: 'Modul Akselerasi Kompetensi Pedagogik Guru Sekolah Dasar',
    subtitle: 'Pendampingan terstruktur bersama LPTK untuk penguatan TPACK, literasi digital, dan kelas bebas burnout',
  },
  ledger: {
    kicker: 'Permissioned Proof-of-Authority (PoA) Consortium',
    title: 'Audit Ledger Blockchain & Jejak Smart Contract',
    subtitle:
      'Setiap aliran dana KHD, pencairan merit, dan jangkar sertifikat diverifikasi oleh node institusi berwenang dengan jejak audit permanen.',
    verifiedLabel: 'Blok Terverifikasi',
    volumeLabel: 'Volume Terlacak',
    ribbonKicker: 'Rantai Blok Proof-of-Authority (PoA) Real-Time',
    ribbonTitle: 'Pita Rantai Blok Konsorsium (Klik Blok untuk Uji Integritas)',
    tamperTitle: 'Uji Integritas Hash (Tamper-Proof Demo) - Block #',
  },
  settings: {
    kicker: 'Preferensi Akun & Identitas Dapodik',
    title: 'Profil Pendidik Sekolah Dasar',
    notifTitle: 'Preferensi Notifikasi & Guardrail Burnout',
    notifSubtitle: 'Atur pengingat otomatis dan perlindungan jam istirahat guru',
  },
};

export function getAppCopy(mode: LanguageMode): AppCopy {
  return mode === 'pelosok' ? PELOSOK_COPY : JURI_COPY;
}
