import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compute3TProjectionSeries,
  evaluateClassroomDecision,
  generatePersonalizedActivitySteps,
  getSmartContractCircuitGates,
  verifyBlockIntegrity,
} from './ecosystemVisuals';

test('3T intervention slider narrows urban-rural literacy gap monotonically', () => {
  const zeroIntervention = compute3TProjectionSeries(0);
  const fullIntervention = compute3TProjectionSeries(100);

  assert.equal(zeroIntervention.points.length, 6);
  assert.ok(fullIntervention.gapNarrowedPct > zeroIntervention.gapNarrowedPct);
  assert.ok(fullIntervention.projectedGapPct < zeroIntervention.projectedGapPct);
});

test('classroom decision evaluator scores concrete manipulative highest', () => {
  const concrete = evaluateClassroomDecision('pecahan-miskonsepsi', 'concrete-manipulative');
  const lecture = evaluateClassroomDecision('pecahan-miskonsepsi', 'lecture-repeat');

  assert.ok(concrete.engagementScore > lecture.engagementScore);
  assert.ok(concrete.engagementScore >= 90);
});

test('personalized activity generator produces 3 concrete SD steps per topic', () => {
  const steps = generatePersonalizedActivitySteps({
    topic: 'siklus-air',
    phase: 'Fase B',
    strategy: 'inkuiri',
  });
  assert.equal(steps.length, 3);
  assert.equal(steps[0].stepNumber, 1);
  assert.ok(steps[1].instruction.includes('Smart Board'));
});

test('ledger integrity verifier flags hash mismatch when nominal amount is tampered', () => {
  const valid = verifyBlockIntegrity({
    blockNumber: 48174,
    txId: 'TRX-2026-0881',
    canonicalAmountIdr: 350000,
    inspectedAmountIdr: 350000,
    canonicalHash: '0x4b71e208f9a1c304',
  });
  const tampered = verifyBlockIntegrity({
    blockNumber: 48174,
    txId: 'TRX-2026-0881',
    canonicalAmountIdr: 350000,
    inspectedAmountIdr: 850000,
    canonicalHash: '0x4b71e208f9a1c304',
  });

  assert.equal(valid.isValid, true);
  assert.equal(valid.recomputedHash, '0x4b71e208f9a1c304');
  assert.equal(tampered.isValid, false);
  assert.notEqual(tampered.recomputedHash, '0x4b71e208f9a1c304');
});

test('smart contract circuit gates reflect all 4 IF-THEN rules accurately', () => {
  const gates = getSmartContractCircuitGates({
    dapodikActive: true,
    highestScore: 91,
    approvedCount: 2,
    poolAvailable: true,
  });
  assert.equal(gates.length, 4);
  assert.equal(gates.every((g) => g.passed), true);
});
