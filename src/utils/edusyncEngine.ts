import {
  BlockchainTransaction,
  KhdCategoryAllocation,
  PortfolioItem,
  SdPhase,
  TpackBreakdown,
} from '../types/edusync';

export const TPACK_INCENTIVE_THRESHOLD = 75;

/**
 * Computes ordinal score conversion per essay Lampiran 8C:
 * Skor indikator = (tingkat_penilaian / 4) * bobot_maksimal
 */
export function convertOrdinalLevelToScore(level: 0 | 1 | 2 | 3 | 4, maxWeight: number): number {
  const clampedLevel = Math.max(0, Math.min(4, level));
  return Number(((clampedLevel / 4) * maxWeight).toFixed(2));
}

export function sumTpackBreakdown(tpack: TpackBreakdown): number {
  const raw =
    tpack.contentAccuracy +
    tpack.contentStructure +
    tpack.contentOriginality +
    tpack.pedagogyEngagement +
    tpack.pedagogyDiction +
    tpack.pedagogyAssessment +
    tpack.techRelevance +
    tpack.techMediaQuality +
    tpack.ethicsAndBiasGuard;
  return Math.round(Math.max(0, Math.min(100, raw)));
}

export function getDimensionTotals(tpack: TpackBreakdown) {
  return {
    content: Number((tpack.contentAccuracy + tpack.contentStructure + tpack.contentOriginality).toFixed(1)),
    pedagogy: Number((tpack.pedagogyEngagement + tpack.pedagogyDiction + tpack.pedagogyAssessment).toFixed(1)),
    technology: Number((tpack.techRelevance + tpack.techMediaQuality).toFixed(1)),
    ethics: Number(tpack.ethicsAndBiasGuard.toFixed(1)),
  };
}

export interface MultimodalEvalInput {
  title: string;
  subject: string;
  phase: SdPhase;
  summary: string;
  includeIoTCapture: boolean;
  privacyConsentVerified: boolean;
}

/**
 * Deterministic Multimodal AI (NLP + Computer Vision + IoT Telemetry) TPACK evaluator
 * calibrated to NUSANTARA-EDUSYNC & Lampiran 10 Rubric (0-100).
 */
export function evaluatePortfolioMultimodal(input: MultimodalEvalInput): {
  tpack: TpackBreakdown;
  aiRecommendedScore: number;
  burnoutSavedMinutes: number;
  eligibleForSmartContract: boolean;
} {
  const trimmedSummary = input.summary.trim();
  const wordCount = trimmedSummary ? trimmedSummary.split(/\s+/).length : 0;
  const lower = `${input.title} ${trimmedSummary}`.toLowerCase();

  // NLP structural & pedagogic keyword signals for elementary (SD) teaching
  const hasLearningGoal = /(tujuan|capaian|fase|pecahan|literasi|numerasi|siklus|ekosistem|pancasila)/.test(lower);
  const hasInteractiveStrategy = /(diskusi|kelompok|eksplorasi|permainan|kuis|proyek|praktik|simulasi|kolaborasi)/.test(lower);
  const hasAssessmentSignal = /(asesmen|rubrik|akm|pisa|evaluasi|lkpd|soal|refleksi|umpan balik)/.test(lower);
  const hasMediaSignal = /(video|audio|papan pintar|iot|interaktif|gambar|visual|digital|animasi)/.test(lower);

  const lengthFactor = Math.min(1, wordCount / 28);

  const contentAccuracy = Number((10 + lengthFactor * 3 + (hasLearningGoal ? 2 : 0)).toFixed(1));
  const contentStructure = Number((6.5 + lengthFactor * 2.5 + (wordCount >= 15 ? 1 : 0)).toFixed(1));
  const contentOriginality = Number((6.5 + lengthFactor * 2 + (hasInteractiveStrategy ? 1.5 : 0)).toFixed(1));

  const iotBonus = input.includeIoTCapture ? 2.5 : 0;
  const pedagogyEngagement = Number(Math.min(15, 9 + lengthFactor * 3 + (hasInteractiveStrategy ? 1.5 : 0) + iotBonus).toFixed(1));
  const pedagogyDiction = Number((6.5 + lengthFactor * 2.5 + (hasLearningGoal ? 1 : 0)).toFixed(1));
  const pedagogyAssessment = Number((6 + lengthFactor * 2 + (hasAssessmentSignal ? 2 : 0)).toFixed(1));

  const techRelevance = Number(Math.min(15, 9 + (hasMediaSignal ? 3.5 : 1) + (input.includeIoTCapture ? 2.5 : 0)).toFixed(1));
  const techMediaQuality = Number(Math.min(5, 3 + (input.includeIoTCapture ? 1.5 : 0.8) + (hasMediaSignal ? 0.5 : 0)).toFixed(1));

  const ethicsAndBiasGuard = input.privacyConsentVerified ? 9.5 : 4.0;

  const tpack: TpackBreakdown = {
    contentAccuracy: Math.min(15, contentAccuracy),
    contentStructure: Math.min(10, contentStructure),
    contentOriginality: Math.min(10, contentOriginality),
    pedagogyEngagement,
    pedagogyDiction: Math.min(10, pedagogyDiction),
    pedagogyAssessment: Math.min(10, pedagogyAssessment),
    techRelevance,
    techMediaQuality,
    ethicsAndBiasGuard,
  };

  const aiRecommendedScore = sumTpackBreakdown(tpack);
  // Zero-burnout time saved: base 35 min + 25 min if IoT auto-capture enabled
  const burnoutSavedMinutes = input.includeIoTCapture ? 65 : 38;
  const eligibleForSmartContract =
    aiRecommendedScore >= TPACK_INCENTIVE_THRESHOLD && input.privacyConsentVerified;

  return {
    tpack,
    aiRecommendedScore,
    burnoutSavedMinutes,
    eligibleForSmartContract,
  };
}

/**
 * Checks whether Human-in-the-Loop third-assessor adjudication is required (Lampiran 8E).
 */
export function needsAdjudication(params: {
  scoreA: number;
  scoreB: number;
  maxIndicatorDiffOrdinal: number;
  ethicsFlag?: boolean;
}): { required: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (Math.abs(params.scoreA - params.scoreB) > 10) {
    reasons.push('Selisih skor total antarasesor melebihi 10 poin (skala 0–100).');
  }
  if (params.maxIndicatorDiffOrdinal >= 2) {
    reasons.push('Terdapat selisih ≥2 tingkat pada salah satu indikator rubrik (skala 0–4).');
  }
  const aPass = params.scoreA >= TPACK_INCENTIVE_THRESHOLD;
  const bPass = params.scoreB >= TPACK_INCENTIVE_THRESHOLD;
  if (aPass !== bPass) {
    reasons.push('Perbedaan skor mengubah kategori kelayakan ambang batas (<75 vs ≥75).');
  }
  if (params.ethicsFlag) {
    reasons.push('Terdapat catatan verifikasi etika, izin subjek murid SD, atau keabsahan bukti.');
  }
  return {
    required: reasons.length > 0,
    reasons,
  };
}

export interface SmartContractGateInput {
  dapodikActive: boolean;
  tpackScore: number;
  assessorApproved: boolean;
  poolLiquidityAvailable: boolean;
}

export function evaluateMeritSmartContract(input: SmartContractGateInput): {
  approved: boolean;
  failedChecks: string[];
} {
  const failedChecks: string[] = [];
  if (!input.dapodikActive) failedChecks.push('Status aktif Dapodik / NUPTK belum terverifikasi');
  if (input.tpackScore < TPACK_INCENTIVE_THRESHOLD)
    failedChecks.push(`Skor TPACK (${input.tpackScore}) di bawah ambang batas ≥${TPACK_INCENTIVE_THRESHOLD}`);
  if (!input.assessorApproved) failedChecks.push('Validasi Human-in-the-Loop Asesor LPTK belum selesai');
  if (!input.poolLiquidityAvailable) failedChecks.push('Likuiditas pool CSR/APBN tidak mencukupi');

  return {
    approved: failedChecks.length === 0,
    failedChecks,
  };
}

export interface RestrictedSpendingRequest {
  merchantName: string;
  merchantCategory: 'connectivity' | 'software' | 'hardware' | 'non-education';
  amountIdr: number;
}

export function validateRestrictedSpending(
  req: RestrictedSpendingRequest,
  allocations: KhdCategoryAllocation[]
): {
  allowed: boolean;
  reason: string;
  updatedAllocations?: KhdCategoryAllocation[];
} {
  if (req.amountIdr <= 0 || Number.isNaN(req.amountIdr)) {
    return { allowed: false, reason: 'Nominal transaksi harus lebih dari Rp0.' };
  }
  if (req.merchantCategory === 'non-education') {
    return {
      allowed: false,
      reason: `DITOLAK SMART CONTRACT: Merchant "${req.merchantName}" bukan mitra pendidikan terdaftar (Restricted Spending Policy).`,
    };
  }
  const target = allocations.find((a) => a.id === req.merchantCategory);
  if (!target) {
    return { allowed: false, reason: 'Kategori alokasi KHD tidak ditemukan.' };
  }
  const remaining = target.allocated - target.spent;
  if (req.amountIdr > remaining) {
    return {
      allowed: false,
      reason: `DITOLAK SMART CONTRACT: Sisa alokasi kategori ${target.label} (${formatIdr(remaining)}) tidak mencukupi.`,
    };
  }
  const updatedAllocations = allocations.map((a) =>
    a.id === req.merchantCategory ? { ...a, spent: a.spent + req.amountIdr } : a
  );
  return {
    allowed: true,
    reason: `AUTO RELEASE: Transaksi pada ${req.merchantName} disetujui konsorsium PoA.`,
    updatedAllocations,
  };
}

/**
 * Computes Zero-Burnout Index (0-100, higher is healthier/lower burnout)
 * based on weekly teaching hours, automated admin reduction, and IoT auto-capture ratio.
 */
export function computeZeroBurnoutIndex(params: {
  weeklyTeachingHours: number;
  manualAdminHoursPerWeek: number;
  portfolios: PortfolioItem[];
}): {
  index: number;
  statusLabel: 'Optimal - Zero-Burnout' | 'Waspada Beban Admin' | 'Risiko Kelelahan';
  totalMinutesSaved: number;
  automationRatioPct: number;
} {
  const totalMinutesSaved = params.portfolios.reduce((sum, p) => sum + p.burnoutSavedMinutes, 0);
  const autoCapturedCount = params.portfolios.filter((p) => p.autoCapturedByIoT).length;
  const automationRatioPct =
    params.portfolios.length > 0 ? Math.round((autoCapturedCount / params.portfolios.length) * 100) : 0;

  const overloadPenalty = Math.max(0, params.weeklyTeachingHours - 24) * 1.5;
  const adminPenalty = Math.max(0, params.manualAdminHoursPerWeek - 2) * 5;
  const iotReliefBonus = Math.min(12, autoCapturedCount * 3);

  const raw = 90 - overloadPenalty - adminPenalty + iotReliefBonus;
  const index = Math.round(Math.max(25, Math.min(99, raw)));

  let statusLabel: 'Optimal - Zero-Burnout' | 'Waspada Beban Admin' | 'Risiko Kelelahan' =
    'Optimal - Zero-Burnout';
  if (index < 65) statusLabel = 'Risiko Kelelahan';
  else if (index < 80) statusLabel = 'Waspada Beban Admin';

  return {
    index,
    statusLabel,
    totalMinutesSaved,
    automationRatioPct,
  };
}

export function getMeritTier(tpackAvg: number, completedModules: number): {
  currentTier: string;
  nextTier: string;
  pointsToNext: number;
} {
  const composite = tpackAvg + completedModules * 1.5;
  if (composite >= 97) {
    return { currentTier: 'Guru Maestro Nusantara', nextTier: 'Tier Maksimal Tercapai', pointsToNext: 0 };
  }
  if (composite >= 85) {
    return {
      currentTier: 'Guru Inovatif Tier 2',
      nextTier: 'Guru Maestro Nusantara',
      pointsToNext: Math.max(1, Math.ceil(97 - composite)),
    };
  }
  if (composite >= 75) {
    return {
      currentTier: 'Guru Adaptif Tier 1',
      nextTier: 'Guru Inovatif Tier 2',
      pointsToNext: Math.max(1, Math.ceil(85 - composite)),
    };
  }
  return {
    currentTier: 'Guru Perintis',
    nextTier: 'Guru Adaptif Tier 1',
    pointsToNext: Math.max(1, Math.ceil(75 - composite)),
  };
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateDeterministicHash(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  return `0x${hex}e4a9`;
}

export function summarizeLedgerTotals(transactions: BlockchainTransaction[]) {
  return transactions.reduce(
    (acc, tx) => {
      if (tx.status === 'Terverifikasi PoA') {
        acc.verifiedCount += 1;
        acc.totalVerifiedVolume += tx.amountIdr;
      } else if (tx.status === 'Ditahan Audit') {
        acc.heldCount += 1;
      }
      return acc;
    },
    { verifiedCount: 0, heldCount: 0, totalVerifiedVolume: 0 }
  );
}
