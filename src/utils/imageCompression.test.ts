import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScaledDimensions,
  estimateDataUrlSizeKb,
  formatSha256Hex,
  generateDeterministicQrMatrix,
} from './imageCompression';
import { TOUR_PILLAR_STEPS, getNextTourStepIndex } from './tourPillars';

test('computeScaledDimensions scales images wider than maxWidth proportionally', () => {
  const res = computeScaledDimensions(1800, 1200, 900);
  assert.equal(res.width, 900);
  assert.equal(res.height, 600);

  const small = computeScaledDimensions(640, 480, 900);
  assert.equal(small.width, 640);
  assert.equal(small.height, 480);
});

test('formatSha256Hex always produces 64-hex-char 0x-prefixed hash deterministically', () => {
  const h1 = formatSha256Hex('0x9a3f8c21d04b7e12');
  const h2 = formatSha256Hex('0x9a3f8c21d04b7e12');
  assert.equal(h1, h2);
  assert.equal(h1.length, 66);
  assert.ok(h1.startsWith('0x'));
});

test('generateDeterministicQrMatrix returns 21x21 boolean grid with finder corners', () => {
  const qr = generateDeterministicQrMatrix('TRX-2026-0928');
  assert.equal(qr.length, 21);
  assert.equal(qr[0].length, 21);
  assert.equal(qr[0][0], true);
  assert.equal(qr[3][3], true);
  assert.equal(qr[0][20], true);
  assert.equal(qr[20][0], true);
});

test('estimateDataUrlSizeKb returns positive integer KB estimate', () => {
  const kb = estimateDataUrlSizeKb('data:image/jpeg;base64,' + 'A'.repeat(4096));
  assert.ok(kb >= 3);
});

test('TOUR_PILLAR_STEPS covers all 5 essay sections and cycles deterministically', () => {
  assert.equal(TOUR_PILLAR_STEPS.length, 5);
  assert.deepEqual(
    TOUR_PILLAR_STEPS.map((s) => s.section),
    ['smart-classroom', 'assessment', 'wallet-merit', 'ledger', 'big-data']
  );
  assert.equal(getNextTourStepIndex(0, 'next'), 1);
  assert.equal(getNextTourStepIndex(4, 'next'), 0);
  assert.equal(getNextTourStepIndex(0, 'prev'), 4);
});
