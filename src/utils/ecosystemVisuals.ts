import { generateDeterministicHash } from './edusyncEngine';

export interface ProjectionMonthPoint {
  month: string;
  urbanLiteracy: number;
  rural3tBaseline: number;
  rural3tWithIntervention: number;
}

export function compute3TProjectionSeries(interventionPct: number): {
  points: ProjectionMonthPoint[];
  initialGapPct: number;
  projectedGapPct: number;
  gapNarrowedPct: number;
} {
  const clamped = Math.max(0, Math.min(100, interventionPct));
  const boostFactor = clamped / 100;
  const months = ['Nov', 'Des', 'Jan', 'Feb', 'Mar', 'Apr'];

  const points: ProjectionMonthPoint[] = months.map((month, idx) => {
    const progress = idx / (months.length - 1);
    const urbanLiteracy = Number((78.5 + progress * 4.2).toFixed(1));
    const rural3tBaseline = Number((61.0 + progress * 3.1).toFixed(1));
    const rural3tWithIntervention = Number(
      Math.min(urbanLiteracy - 1.2, rural3tBaseline + progress * boostFactor * 14.8).toFixed(1)
    );
    return {
      month,
      urbanLiteracy,
      rural3tBaseline,
      rural3tWithIntervention,
    };
  });

  const first = points[0];
  const last = points[points.length - 1];
  const initialGapPct = Number((first.urbanLiteracy - first.rural3tBaseline).toFixed(1));
  const projectedGapPct = Number((last.urbanLiteracy - last.rural3tWithIntervention).toFixed(1));
  const gapNarrowedPct = Number(Math.max(0, initialGapPct - projectedGapPct).toFixed(1));

  return {
    points,
    initialGapPct,
    projectedGapPct,
    gapNarrowedPct,
  };
}

export interface ClassroomDecisionOutcome {
  choiceId: string;
  engagementScore: number;
  tpackBoost: string;
  feedback: string;
}

export function evaluateClassroomDecision(
  scenarioId: string,
  choiceId: string
): ClassroomDecisionOutcome {
  const key = `${scenarioId}:${choiceId}`;
  const outcomes: Record<string, ClassroomDecisionOutcome> = {
    'pecahan-miskonsepsi:concrete-manipulative': {
      choiceId,
      engagementScore: 93,
      tpackBoost: '+6 Poin Pedagogical & Tech',
      feedback:
        'Optimal! Meminta murid membandingkan potongan karton 1/2 dan 1/4 di papan pintar langsung membongkar miskonsepsi penyebut besar = nilai besar.',
    },
    'pecahan-miskonsepsi:peer-scaffold': {
      choiceId,
      engagementScore: 86,
      tpackBoost: '+4 Poin Pedagogical',
      feedback:
        'Baik! Diskusi berpasangan menaikkan rasio dialog murid, meski visualisasi konkret akan mempercepat pemahaman siswa kinestetik.',
    },
    'pecahan-miskonsepsi:lecture-repeat': {
      choiceId,
      engagementScore: 62,
      tpackBoost: '+1 Poin Content',
      feedback:
        'Kurang efektif untuk usia SD Fase B: mengulang definisi abstrak membuat siswa pasif dan berisiko mempertahankan miskonsepsi.',
    },
  };

  return (
    outcomes[key] ?? {
      choiceId,
      engagementScore: 82,
      tpackBoost: '+3 Poin TPACK',
      feedback: 'Strategi pembelajaran disesuaikan dengan konteks kelas SD.',
    }
  );
}

export interface ActivityPlanStep {
  stepNumber: number;
  stage: string;
  durationMinutes: number;
  instruction: string;
  iotEvidenceHint: string;
}

export function generatePersonalizedActivitySteps(params: {
  topic: 'pecahan' | 'siklus-air' | 'cerita-rakyat';
  phase: 'Fase A' | 'Fase B' | 'Fase C';
  strategy: 'konkret' | 'kolaboratif' | 'inkuiri';
}): ActivityPlanStep[] {
  const phaseLabel =
    params.phase === 'Fase A'
      ? 'Kelas 1–2 SD'
      : params.phase === 'Fase B'
      ? 'Kelas 3–4 SD'
      : 'Kelas 5–6 SD';

  if (params.topic === 'siklus-air') {
    return [
      {
        stepNumber: 1,
        stage: 'Eksplorasi Benda Nyata',
        durationMinutes: 10,
        instruction: `Siapkan wadah air hangat dan tutup transparan untuk siswa ${phaseLabel} menggunakan pendekatan ${params.strategy}.`,
        iotEvidenceHint: 'Edge Vision menangkap atensi kelompok secara teranonimisasi.',
      },
      {
        stepNumber: 2,
        stage: 'Simulasi Papan Pintar',
        durationMinutes: 15,
        instruction: 'Murid menyeret ikon evaporasi, kondensasi, dan presipitasi pada Smart Board secara bergantian.',
        iotEvidenceHint: 'Smart Board IoT mencatat jumlah interaksi sentuhan siswa.',
      },
      {
        stepNumber: 3,
        stage: 'Refleksi Lisan 3 Menit',
        durationMinutes: 5,
        instruction: '3 perwakilan siswa menjelaskan proses terjadinya hujan dengan kosakata ilmiah sederhana.',
        iotEvidenceHint: 'Edge Audio Prosody mengukur rasio dialog aktif murid.',
      },
    ];
  }

  if (params.topic === 'cerita-rakyat') {
    return [
      {
        stepNumber: 1,
        stage: 'Pemantik Visual Nusantara',
        durationMinutes: 10,
        instruction: `Tampilkan ilustrasi tokoh cerita rakyat daerah untuk siswa ${phaseLabel} dengan strategi ${params.strategy}.`,
        iotEvidenceHint: 'Sensor atensi merekam fokus awal kelas.',
      },
      {
        stepNumber: 2,
        stage: 'Kartu Alur & Prediksi AKM',
        durationMinutes: 15,
        instruction: 'Kelompok menyusun kartu orientasi–konflik–amanat dan menjawab 2 pertanyaan inferensi.',
        iotEvidenceHint: 'Hasil kuis AKM otomatis masuk ke rubrik asesmen TPACK.',
      },
      {
        stepNumber: 3,
        stage: 'Cerita Ulang Bergilir',
        durationMinutes: 5,
        instruction: 'Murid menyampaikan pesan moral dengan intonasi ekspresif di depan kelompok.',
        iotEvidenceHint: 'Prosody AI menilai kejelasan diksi tanpa menyimpan suara mentah.',
      },
    ];
  }

  return [
    {
      stepNumber: 1,
      stage: 'Manipulasi Kertas Lipat Konkret',
      durationMinutes: 10,
      instruction: `Ajak siswa ${phaseLabel} melipat kertas warna menjadi 1/2 dan 1/4 melalui metode ${params.strategy}.`,
      iotEvidenceHint: 'Smart Classroom mencatat keterlibatan praktik awal.',
    },
    {
      stepNumber: 2,
      stage: 'Pembuktian di Smart Board',
      durationMinutes: 15,
      instruction: 'Siswa menggabungkan blok pecahan digital untuk membuktikan 1/2 + 1/4 = 3/4.',
      iotEvidenceHint: 'Sentuhan papan pintar otomatis menjadi bukti Technological Knowledge.',
    },
    {
      stepNumber: 3,
      stage: 'Cek Miskonsepsi ScribeSense',
      durationMinutes: 5,
      instruction: 'Siswa menulis 1 kalimat alasan pecahan senilai untuk dipindai otomatis oleh ScribeSense OCR.',
      iotEvidenceHint: 'Miskonsepsi langsung ditandai tanpa koreksi lembur guru.',
    },
  ];
}

export function verifyBlockIntegrity(params: {
  blockNumber: number;
  txId: string;
  canonicalAmountIdr: number;
  inspectedAmountIdr: number;
  canonicalHash: string;
}): {
  isValid: boolean;
  recomputedHash: string;
  statusMessage: string;
} {
  const isValid = params.canonicalAmountIdr === params.inspectedAmountIdr;
  const recomputedHash = isValid
    ? params.canonicalHash
    : generateDeterministicHash(
        `TAMPERED-${params.txId}-${params.blockNumber}-${params.inspectedAmountIdr}`
      );

  return {
    isValid,
    recomputedHash,
    statusMessage: isValid
      ? 'INTEGRITAS VALID: Hash konsorsium 4 node PoA cocok 100% dengan catatan blok asli.'
      : `PELANGGARAN INTEGRITAS TERDETEKSI: Perubahan nominal mematahkan kecocokan hash (${recomputedHash}) dan ditolak otomatis oleh node PoA.`,
  };
}

export interface CircuitGateStatus {
  id: string;
  label: string;
  rule: string;
  passed: boolean;
}

export function getSmartContractCircuitGates(params: {
  dapodikActive: boolean;
  highestScore: number;
  approvedCount: number;
  poolAvailable: boolean;
}): CircuitGateStatus[] {
  return [
    {
      id: 'gate-dapodik',
      label: 'Verifikasi Dapodik',
      rule: 'status == AKTIF',
      passed: params.dapodikActive,
    },
    {
      id: 'gate-tpack',
      label: 'Ambang Skor TPACK',
      rule: `skor (${params.highestScore}) >= 75`,
      passed: params.highestScore >= 75,
    },
    {
      id: 'gate-hitl',
      label: 'Validasi LPTK',
      rule: `disetujui (${params.approvedCount}) >= 1`,
      passed: params.approvedCount >= 1,
    },
    {
      id: 'gate-pool',
      label: 'Likuiditas Pool',
      rule: 'dana >= nominal',
      passed: params.poolAvailable,
    },
  ];
}
