import test from 'node:test';
import assert from 'node:assert/strict';
import { getAppCopy } from './languageTerms';

test('Ramah Guru Pelosok mode provides all simplified sidebar labels and core terms', () => {
  const pelosok = getAppCopy('pelosok');
  assert.equal(pelosok.navLabels.dashboard, 'Beranda Utama');
  assert.equal(pelosok.navLabels['smart-classroom'], 'Kelas Pintar & Offline');
  assert.equal(pelosok.navLabels.assessment, 'Penilaian Bebas Ribet');
  assert.equal(pelosok.navLabels['wallet-merit'], 'Dompet Kuota & Bonus');
  assert.equal(pelosok.navLabels['big-data'], 'Peta Pemerataan SD');
  assert.equal(pelosok.navLabels.pedagogy, 'Ide & Panduan Mengajar');
  assert.equal(pelosok.navLabels.ledger, 'Catatan Anti-Potongan');
  assert.equal(pelosok.navLabels.settings, 'Profil & Jam Istirahat');

  assert.match(pelosok.dualLayer.hygieneTitle, /Dompet Bantuan Kuota & Alat Mengajar/);
  assert.match(pelosok.dualLayer.motivatorTitle, /Bonus Prestasi & Jenjang Karier/);
  assert.equal(pelosok.wallet.restrictedKicker, 'Belanja Khusus Kebutuhan Mengajar');
  assert.match(pelosok.ledger.kicker, /Catatan Dijaga 4 Lembaga Resmi/);
  assert.equal(pelosok.bigData.parityColumn, 'Indeks Keadilan Kota & Pelosok');
  assert.equal(pelosok.assessment.appealBtn, 'Minta Penilaian Ulang');
});

test('Istilah Esai / Juri mode preserves original technical terms', () => {
  const juri = getAppCopy('juri');
  assert.equal(juri.navLabels.dashboard, 'Dashboard Ekosistem');
  assert.equal(juri.navLabels['smart-classroom'], 'Smart Classroom IoT');
  assert.equal(juri.navLabels.assessment, 'Asesmen & AI');
  assert.equal(juri.navLabels['wallet-merit'], 'Dompet & Rekognisi');
  assert.equal(juri.navLabels['big-data'], 'Big Data Pedagogik');
  assert.equal(juri.navLabels.pedagogy, 'Akselerasi Pedagogik');
  assert.equal(juri.navLabels.ledger, 'Audit Ledger PoA');
  assert.equal(juri.navLabels.settings, 'Pengaturan Akun');

  assert.match(juri.dualLayer.hygieneKicker, /Hygiene Layer/);
  assert.match(juri.dualLayer.motivatorKicker, /Motivator Layer/);
  assert.match(juri.wallet.restrictedKicker, /Restricted Spending/);
  assert.match(juri.ledger.kicker, /Permissioned Proof-of-Authority/);
  assert.equal(juri.bigData.parityColumn, 'Paritas Bias');
  assert.equal(juri.assessment.appealBtn, 'Ajukan Keberatan');
});
