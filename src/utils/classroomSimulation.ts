export const SIM_DURATION_SEC = 24;

export interface SimChapter {
  index: number;
  startSec: number;
  endSec: number;
  title: string;
  sensorFocus: string;
  subtitle: string;
}

export interface SimActorState {
  id: string;
  label: string;
  role: 'teacher' | 'student';
  /** Normalized 0..1 coordinates inside the 16:9 classroom stage */
  x: number;
  y: number;
  handRaised: boolean;
  atBoard: boolean;
  speaking: boolean;
  attentionScore: number;
}

export interface SimFrameState {
  presetId: string;
  timeSec: number;
  normalizedProgress: number;
  activeChapter: SimChapter;
  actors: SimActorState[];
  boardStep: 0 | 1 | 2;
  boardAnimProgress: number;
  boardTouchFlash: number;
  audioSpectrum: number[];
  instantAttentionPct: number;
  instantTalkRatioPct: number;
  instantBoardTouchesAdded: number;
  ambientTempC: number;
  co2Ppm: number;
  illuminanceLux: number;
  schoolCondition: 'pelosok-3t' | 'kota';
  solarBatteryPct: number;
  offlineSyncPhase: 'offline-saved' | 'online-synced';
}

const CHAPTERS_BY_PRESET: Record<string, SimChapter[]> = {
  'mat-pecahan': [
    {
      index: 0,
      startSec: 0,
      endSec: 8,
      title: 'Apersepsi Visual Papan Pintar',
      sensorFocus: 'Smart Board IoT',
      subtitle: 'Ibu Sari memproyeksikan balok pecahan 1/2 dan memancing pertanyaan terbuka.',
    },
    {
      index: 1,
      startSec: 8,
      endSec: 16,
      title: 'Eksplorasi Murid di Smart Board',
      sensorFocus: 'Edge Vision Anonymizer',
      subtitle: '2 murid maju memindahkan blok 1/4 sementara kamera tepi menyamarkan wajah otomatis.',
    },
    {
      index: 2,
      startSec: 16,
      endSec: 24,
      title: 'Diskusi Kelompok & Tangkap Bukti Otomatis',
      sensorFocus: 'Edge Audio Prosody',
      subtitle: 'Rasio dialog murid meningkat ke 48%; bukti TPACK tersinkronisasi ke portofolio.',
    },
  ],
  'ipas-air': [
    {
      index: 0,
      startSec: 0,
      endSec: 8,
      title: 'Simulasi Evaporasi Siklus Air',
      sensorFocus: 'Smart Board IoT',
      subtitle: 'Papan pintar menampilkan animasi penguapan air laut dan pemanasan matahari.',
    },
    {
      index: 1,
      startSec: 8,
      endSec: 16,
      title: 'Observasi Kelompok & Kondensasi',
      sensorFocus: 'Edge Vision Anonymizer',
      subtitle: 'Murid berdiskusi aktif di meja kelompok dengan atensi visual kelas mencapai 93%.',
    },
    {
      index: 2,
      startSec: 16,
      endSec: 24,
      title: 'Presentasi Presipitasi & Audit Ergonomi',
      sensorFocus: 'Ambient Comfort IoT',
      subtitle: 'Sirkulasi kelas optimal (25.6°C, 605 ppm) saat perwakilan kelompok mempresentasikan hasil.',
    },
  ],
  'literasi-cerita': [
    {
      index: 0,
      startSec: 0,
      endSec: 8,
      title: 'Membaca Interaktif Cerita Rakyat',
      sensorFocus: 'Edge Audio Prosody',
      subtitle: 'Sensor prosodi merekam intonasi ekspresif tanpa menyimpan audio mentah murid.',
    },
    {
      index: 1,
      startSec: 8,
      endSec: 16,
      title: 'Peta Alur Tokoh di Papan Pintar',
      sensorFocus: 'Smart Board IoT',
      subtitle: 'Murid menyusun kartu alur cerita Nusantara secara kolaboratif di papan digital.',
    },
    {
      index: 2,
      startSec: 16,
      endSec: 24,
      title: 'Kuis Formatif Literasi AKM',
      sensorFocus: 'Zero-Burnout Sync',
      subtitle: 'Skor pemahaman bacaan terekam otomatis sebagai bukti asesmen formatif TPACK.',
    },
  ],
};

export function getChaptersForPreset(presetId: string): SimChapter[] {
  return CHAPTERS_BY_PRESET[presetId] ?? CHAPTERS_BY_PRESET['mat-pecahan'];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function computeSimulationFrame(
  presetId: string,
  rawTimeSec: number,
  schoolCondition: 'pelosok-3t' | 'kota' = 'kota'
): SimFrameState {
  const timeSec = ((rawTimeSec % SIM_DURATION_SEC) + SIM_DURATION_SEC) % SIM_DURATION_SEC;
  const chapters = getChaptersForPreset(presetId);
  const activeChapter =
    chapters.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ?? chapters[0];
  const boardStep = activeChapter.index as 0 | 1 | 2;
  const boardAnimProgress = (timeSec - activeChapter.startSec) / 8;

  // Teacher moves between front-left podium and center Smart Board
  const teacherWalkPhase = Math.sin((timeSec / SIM_DURATION_SEC) * Math.PI * 2);
  const teacherX =
    boardStep === 0
      ? lerp(0.30, 0.44, smoothstep(1, 6, timeSec))
      : boardStep === 1
      ? lerp(0.44, 0.25, smoothstep(8, 11, timeSec))
      : lerp(0.25, 0.56, smoothstep(16, 21, timeSec));
  const teacherY = 0.44 + Math.sin(timeSec * 1.4) * 0.012;

  // Student 1 (front left) walks up to Smart Board during chapter 1 (t=8..16)
  const s1ToBoard =
    boardStep === 1
      ? timeSec < 12
        ? smoothstep(8, 10.5, timeSec)
        : 1 - smoothstep(13.5, 16, timeSec)
      : 0;
  const s1X = lerp(0.24, 0.46, s1ToBoard);
  const s1Y = lerp(0.66, 0.44, s1ToBoard);

  // Student 4 (middle right) walks up briefly at t=11..15 or raises hand in chapter 2
  const s4ToBoard =
    boardStep === 1
      ? timeSec < 13.5
        ? smoothstep(10.5, 12.2, timeSec)
        : 1 - smoothstep(14.0, 15.8, timeSec)
      : 0;
  const s4X = lerp(0.72, 0.56, s4ToBoard);
  const s4Y = lerp(0.68, 0.45, s4ToBoard);

  const boardTouchFlash =
    boardStep === 1 && ((timeSec >= 10.2 && timeSec <= 11.4) || (timeSec >= 12.2 && timeSec <= 13.8))
      ? 0.5 + 0.5 * Math.sin(timeSec * 10)
      : boardStep === 2 && timeSec >= 18 && timeSec <= 19.5
      ? 0.5 + 0.5 * Math.sin(timeSec * 9)
      : 0;

  const actors: SimActorState[] = [
    {
      id: 'teacher',
      label: 'Ibu Sari',
      role: 'teacher',
      x: teacherX,
      y: teacherY,
      handRaised: boardStep === 0 && Math.sin(timeSec * 2.5) > 0.2,
      atBoard: boardStep === 0,
      speaking: boardStep === 0 || (boardStep === 2 && timeSec > 20),
      attentionScore: 100,
    },
    {
      id: 'm1',
      label: 'Murid 01',
      role: 'student',
      x: s1X,
      y: s1Y,
      handRaised: boardStep === 0 && timeSec > 4.5,
      atBoard: s1ToBoard > 0.75,
      speaking: boardStep === 1 && timeSec >= 10.5 && timeSec <= 13.5,
      attentionScore: Math.round(91 + Math.sin(timeSec * 1.1) * 4),
    },
    {
      id: 'm2',
      label: 'Murid 02',
      role: 'student',
      x: 0.36 + Math.sin(timeSec * 0.9) * 0.01,
      y: 0.67,
      handRaised: boardStep === 2 && timeSec >= 17 && timeSec <= 20,
      atBoard: false,
      speaking: boardStep === 2 && timeSec >= 17 && timeSec <= 19.8,
      attentionScore: Math.round(88 + Math.cos(timeSec * 1.3) * 5),
    },
    {
      id: 'm3',
      label: 'Murid 03',
      role: 'student',
      x: 0.52 + Math.cos(timeSec * 0.8) * 0.012,
      y: 0.68,
      handRaised: boardStep === 0 && timeSec > 3 && timeSec < 6.5,
      atBoard: false,
      speaking: false,
      attentionScore: Math.round(87 + Math.sin(timeSec * 1.5) * 4),
    },
    {
      id: 'm4',
      label: 'Murid 04',
      role: 'student',
      x: s4X,
      y: s4Y,
      handRaised: boardStep === 2 && timeSec >= 19 && timeSec <= 22.5,
      atBoard: s4ToBoard > 0.75,
      speaking: boardStep === 1 && timeSec >= 12.2 && timeSec <= 14.5,
      attentionScore: Math.round(92 + Math.sin(timeSec * 1.2) * 3),
    },
    {
      id: 'm5',
      label: 'Murid 05',
      role: 'student',
      x: 0.28 + Math.sin(timeSec * 0.7 + 1) * 0.009,
      y: 0.83,
      handRaised: false,
      atBoard: false,
      speaking: boardStep === 2 && timeSec >= 20 && timeSec <= 22,
      attentionScore: Math.round(86 + Math.cos(timeSec * 1.1) * 5),
    },
    {
      id: 'm6',
      label: 'Murid 06',
      role: 'student',
      x: 0.62 + Math.cos(timeSec * 0.7 + 2) * 0.01,
      y: 0.83,
      handRaised: boardStep === 1 && timeSec > 13,
      atBoard: false,
      speaking: false,
      attentionScore: Math.round(90 + Math.sin(timeSec * 1.7) * 4),
    },
  ];

  // 14-bar Edge Audio Prosody spectrum modulated by active speaker & time
  const hasStudentSpeaker = actors.some((a) => a.role === 'student' && a.speaking);
  const audioSpectrum = Array.from({ length: 14 }, (_, idx) => {
    const wave = Math.abs(
      Math.sin(timeSec * (hasStudentSpeaker ? 7.2 : 5.1) + idx * 0.65) *
        Math.cos(timeSec * 2.3 + idx * 0.35)
    );
    return Number(clamp(0.18 + wave * (hasStudentSpeaker ? 0.82 : 0.64), 0.15, 1).toFixed(2));
  });

  const baseAttention =
    presetId === 'ipas-air' ? 91 : presetId === 'literasi-cerita' ? 86 : 89;
  const baseTalk =
    presetId === 'ipas-air' ? 49 : presetId === 'literasi-cerita' ? 46 : 44;

  const instantAttentionPct = Math.round(
    clamp(
      baseAttention +
        (boardStep === 1 ? 3 : boardStep === 2 ? 2 : 0) +
        Math.sin(timeSec * 0.8) * 2,
      80,
      97
    )
  );
  const instantTalkRatioPct = Math.round(
    clamp(
      baseTalk +
        (boardStep === 2 ? 5 : boardStep === 1 ? 3 : -2) +
        Math.cos(timeSec * 0.6) * 2,
      36,
      58
    )
  );
  const instantBoardTouchesAdded = Math.floor(
    (timeSec >= 10.5 ? 1 : 0) + (timeSec >= 12.5 ? 1 : 0) + (timeSec >= 18.5 ? 1 : 0)
  );

  return {
    presetId,
    timeSec,
    normalizedProgress: timeSec / SIM_DURATION_SEC,
    activeChapter,
    actors,
    boardStep,
    boardAnimProgress,
    boardTouchFlash,
    audioSpectrum,
    instantAttentionPct,
    instantTalkRatioPct,
    instantBoardTouchesAdded,
    ambientTempC: Number((25.1 + teacherWalkPhase * 0.15).toFixed(1)),
    co2Ppm: Math.round(555 + boardStep * 18 + Math.sin(timeSec * 0.5) * 8),
    illuminanceLux: Math.round(425 + Math.cos(timeSec * 0.4) * 10),
    schoolCondition,
    solarBatteryPct: 94,
    offlineSyncPhase: timeSec < 12 ? 'offline-saved' : 'online-synced',
  };
}
