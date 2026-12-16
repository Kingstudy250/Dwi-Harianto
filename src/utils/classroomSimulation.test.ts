import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIM_DURATION_SEC,
  computeSimulationFrame,
  getChaptersForPreset,
} from './classroomSimulation';

test('simulation chapters cover full 24-second timeline for every preset', () => {
  for (const presetId of ['mat-pecahan', 'ipas-air', 'literasi-cerita']) {
    const chapters = getChaptersForPreset(presetId);
    assert.equal(chapters.length, 3);
    assert.equal(chapters[0].startSec, 0);
    assert.equal(chapters[2].endSec, SIM_DURATION_SEC);
  }
});

test('simulation frame wraps modulo 24 seconds and switches chapters deterministically', () => {
  const f0 = computeSimulationFrame('mat-pecahan', 2);
  const f1 = computeSimulationFrame('mat-pecahan', 11.5);
  const f2 = computeSimulationFrame('mat-pecahan', 19.2);
  const fWrapped = computeSimulationFrame('mat-pecahan', SIM_DURATION_SEC + 2);

  assert.equal(f0.boardStep, 0);
  assert.equal(f1.boardStep, 1);
  assert.equal(f2.boardStep, 2);
  assert.equal(fWrapped.timeSec, f0.timeSec);
  assert.equal(fWrapped.activeChapter.title, f0.activeChapter.title);
});

test('students move to the Smart Interactive Board during chapter 1 and audio spectrum updates', () => {
  const seatedFrame = computeSimulationFrame('mat-pecahan', 2);
  const activeBoardFrame = computeSimulationFrame('mat-pecahan', 11.5);

  const m1Seated = seatedFrame.actors.find((a) => a.id === 'm1');
  const m1Active = activeBoardFrame.actors.find((a) => a.id === 'm1');

  assert.ok(m1Seated && m1Active);
  assert.equal(m1Seated.atBoard, false);
  assert.equal(m1Active.atBoard, true);
  assert.ok(m1Active.y < m1Seated.y, 'Student should move toward Smart Board at front');
  assert.notDeepEqual(seatedFrame.audioSpectrum, activeBoardFrame.audioSpectrum);
});

test('pelosok-3t mode exposes solar battery 94% and cycles offline-saved to online-synced', () => {
  const offlineFrame = computeSimulationFrame('mat-pecahan', 4, 'pelosok-3t');
  const onlineFrame = computeSimulationFrame('mat-pecahan', 18, 'pelosok-3t');

  assert.equal(offlineFrame.schoolCondition, 'pelosok-3t');
  assert.equal(offlineFrame.solarBatteryPct, 94);
  assert.equal(offlineFrame.offlineSyncPhase, 'offline-saved');
  assert.equal(onlineFrame.offlineSyncPhase, 'online-synced');
});
