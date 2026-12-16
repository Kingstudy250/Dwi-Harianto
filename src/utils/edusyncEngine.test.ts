import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeZeroBurnoutIndex,
  convertOrdinalLevelToScore,
  evaluateMeritSmartContract,
  evaluatePortfolioMultimodal,
  getMeritTier,
  needsAdjudication,
  sumTpackBreakdown,
  validateRestrictedSpending,
} from './edusyncEngine';
import { INITIAL_KHD_ALLOCATIONS, INITIAL_PORTFOLIOS } from '../data/seedData';

test('ordinal rubric score conversion follows (level / 4) * maxWeight', () => {
  assert.equal(convertOrdinalLevelToScore(4, 15), 15);
  assert.equal(convertOrdinalLevelToScore(3, 15), 11.25);
  assert.equal(convertOrdinalLevelToScore(2, 10), 5);
  assert.equal(convertOrdinalLevelToScore(0, 10), 0);
});

test('multimodal evaluation scores complete SD module above threshold and saves burnout minutes', () => {
  const result = evaluatePortfolioMultimodal({
    title: 'Eksplorasi Pecahan Sederhana Berbasis Papan Pintar',
    subject: 'Matematika SD',
    phase: 'Fase B (Kelas 3–4)',
    summary:
      'Tujuan capaian fase B melalui diskusi kelompok, simulasi papan pintar IoT, instrumen asesmen AKM berbasis numerasi, dan refleksi video interaktif siswa.',
    includeIoTCapture: true,
    privacyConsentVerified: true,
  });

  assert.ok(result.aiRecommendedScore >= 75);
  assert.equal(result.eligibleForSmartContract, true);
  assert.equal(result.burnoutSavedMinutes, 65);
  assert.equal(sumTpackBreakdown(result.tpack), result.aiRecommendedScore);
});

test('multimodal evaluation blocks Smart Contract eligibility when privacy consent is missing', () => {
  const result = evaluatePortfolioMultimodal({
    title: 'Praktik Mengajar IPAS Siklus Air',
    subject: 'IPAS SD',
    phase: 'Fase B (Kelas 3–4)',
    summary: 'Simulasi video pembelajaran dan asesmen formatif kelompok.',
    includeIoTCapture: true,
    privacyConsentVerified: false,
  });

  assert.equal(result.eligibleForSmartContract, false);
  assert.equal(result.tpack.ethicsAndBiasGuard, 4);
});

test('adjudication triggers when score gap > 10 or threshold classification differs', () => {
  const gapCase = needsAdjudication({ scoreA: 86, scoreB: 72, maxIndicatorDiffOrdinal: 1 });
  assert.equal(gapCase.required, true);
  assert.ok(gapCase.reasons.length >= 2);

  const consensusCase = needsAdjudication({ scoreA: 84, scoreB: 80, maxIndicatorDiffOrdinal: 1 });
  assert.equal(consensusCase.required, false);
});

test('merit smart contract requires all four IF-THEN gates', () => {
  const pass = evaluateMeritSmartContract({
    dapodikActive: true,
    tpackScore: 88,
    assessorApproved: true,
    poolLiquidityAvailable: true,
  });
  assert.equal(pass.approved, true);
  assert.equal(pass.failedChecks.length, 0);

  const fail = evaluateMeritSmartContract({
    dapodikActive: true,
    tpackScore: 71,
    assessorApproved: false,
    poolLiquidityAvailable: true,
  });
  assert.equal(fail.approved, false);
  assert.equal(fail.failedChecks.length, 2);
});

test('restricted spending blocks non-education merchants and deducts approved ones', () => {
  const blocked = validateRestrictedSpending(
    { merchantName: 'Toko Hiburan Digital', merchantCategory: 'non-education', amountIdr: 50000 },
    INITIAL_KHD_ALLOCATIONS
  );
  assert.equal(blocked.allowed, false);

  const approved = validateRestrictedSpending(
    { merchantName: 'Paket Data Kemendikdasmen 50GB', merchantCategory: 'connectivity', amountIdr: 50000 },
    INITIAL_KHD_ALLOCATIONS
  );
  assert.equal(approved.allowed, true);
  const conn = approved.updatedAllocations?.find((a) => a.id === 'connectivity');
  assert.equal(conn?.spent, 250000);
});

test('zero burnout index and merit tier calculate deterministically', () => {
  const burnout = computeZeroBurnoutIndex({
    weeklyTeachingHours: 24,
    manualAdminHoursPerWeek: 1.5,
    portfolios: INITIAL_PORTFOLIOS,
  });
  assert.ok(burnout.index >= 85);
  assert.equal(burnout.statusLabel, 'Optimal - Zero-Burnout');

  const tier = getMeritTier(88, 4);
  assert.equal(tier.currentTier, 'Guru Inovatif Tier 2');
  assert.equal(tier.nextTier, 'Guru Maestro Nusantara');
});
