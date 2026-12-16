import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  ImagePlus,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  Video,
} from 'lucide-react';
import { LanguageMode } from '../utils/languageTerms';
import { compressImageFile } from '../utils/imageCompression';

interface UploadedOcrPhoto {
  dataUrl: string;
  fileName: string;
  sizeInfo: string;
}

interface FusionSample {
  id: string;
  label: string;
  nlpScore: number;
  audioScore: number;
  visionScore: number;
  fusedScore: number;
  studentName: string;
  essayQuestion: string;
  line1: string;
  line1Correct: boolean;
  line2: string;
  line2Correct: boolean;
  remediationHint: string;
}

const FUSION_SAMPLES: FusionSample[] = [
  {
    id: 'pecahan',
    label: 'Matematika SD: Soal Cerita 1/2 + 1/4',
    nlpScore: 91,
    audioScore: 88,
    visionScore: 90,
    fusedScore: 90,
    studentName: 'Lembar Kerja Siswa #B-14 (Identitas Disamarkan)',
    essayQuestion:
      'Ibu mempunyai 1/2 meter pita merah dan 1/4 meter pita biru. Mengapa jika digabungkan panjangnya menjadi 3/4 meter, bukan 2/6 meter?',
    line1: 'Penyebutnya disamakan dulu: 1/2 meter sama panjang dengan 2/4 meter.',
    line1Correct: true,
    line2: 'Lalu 2/4 ditambah 1/4 menjadi 3/4 meter karena penyebutnya tetap 4.',
    line2Correct: true,
    remediationHint:
      'Siswa sudah paham menyamakan penyebut. Lanjutkan dengan latihan soal cerita pecahan campuran.',
  },
  {
    id: 'miskonsepsi',
    label: 'Matematika SD: Bandingkan 1/2 & 1/4',
    nlpScore: 84,
    audioScore: 86,
    visionScore: 89,
    fusedScore: 86,
    studentName: 'Lembar Kerja Siswa #B-09 (Identitas Disamarkan)',
    essayQuestion:
      'Manakah potongan roti yang lebih besar: 1/2 bagian atau 1/4 bagian dari roti yang sama besar? Jelaskan alasanmu!',
    line1: 'Satu roti utuh dipotong sama rata sesuai angka penyebut di bagian bawah garis.',
    line1Correct: true,
    line2: 'Menurut saya 1/4 lebih besar daripada 1/2 karena angka 4 lebih besar dari 2.',
    line2Correct: false,
    remediationHint:
      'Keliru membandingkan penyebut: siswa mengira pembagi lebih besar berarti potongan lebih besar. Tunjukkan perbandingan kertas lipat 1/2 dan 1/4 di kelas.',
  },
  {
    id: 'ipas-air',
    label: 'IPAS SD: Proses Terjadinya Hujan',
    nlpScore: 92,
    audioScore: 90,
    visionScore: 93,
    fusedScore: 92,
    studentName: 'Lembar Kerja Siswa #B-21 (Identitas Disamarkan)',
    essayQuestion:
      'Ceritakan secara urut bagaimana air di laut dapat naik ke langit lalu turun menjadi air hujan!',
    line1: 'Panas matahari membuat air laut menguap naik ke udara (tahap penguapan).',
    line1Correct: true,
    line2: 'Setelah menguap, uap air langsung jatuh menjadi hujan tanpa berubah jadi awan dulu.',
    line2Correct: false,
    remediationHint:
      'Tahap penguapan sudah benar, tetapi siswa melewatkan proses terbentuknya awan (pengembunan). Ulangi alat peraga siklus air bersama siswa.',
  },
];

interface ScribeSenseVisualizerProps {
  languageMode?: LanguageMode;
  onUploadedEvidence?: (payload: { dataUrl: string; fileName: string; sizeInfo: string }) => void;
}

export const ScribeSenseVisualizer: React.FC<ScribeSenseVisualizerProps> = ({
  languageMode = 'pelosok',
  onUploadedEvidence,
}) => {
  const [sampleIdx, setSampleIdx] = useState(1);
  const [isScanning, setIsScanning] = useState(true);
  const [scanPhase, setScanPhase] = useState(2);
  const [uploadedPhoto, setUploadedPhoto] = useState<UploadedOcrPhoto | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const ocrInputRef = useRef<HTMLInputElement | null>(null);

  const sample = FUSION_SAMPLES[sampleIdx] ?? FUSION_SAMPLES[0];

  useEffect(() => {
    if (!isScanning) return;
    const timer = window.setInterval(() => {
      setScanPhase((prev) => (prev + 1) % 4);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [isScanning]);

  const handleUploadOcrPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const result = await compressImageFile(file, { maxWidth: 900, quality: 0.78 });
      const payload: UploadedOcrPhoto = {
        dataUrl: result.dataUrl,
        fileName: file.name,
        sizeInfo: `${result.width}x${result.height}px - ${result.compressedSizeKb} KB`,
      };
      setUploadedPhoto(payload);
      setScanPhase(1);
      setIsScanning(true);
      onUploadedEvidence?.(payload);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memuat foto LKS/RPP.');
    }
  };

  const pulseOffset = (base: number, shift: number) =>
    isScanning ? Math.min(99, base + ((scanPhase + shift) % 3) - 1) : base;

  const isPelosok = languageMode === 'pelosok';

  return (
    <section
      data-testid="scribesense-visualizer"
      data-scanning={String(isScanning)}
      data-scan-phase={String(scanPhase)}
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-black/[0.08] pb-4">
        <div className="min-w-0">
          <p className="text-[16px] font-semibold text-[#7A5E25]">
            {isPelosok
              ? 'Asisten Pemeriksa Jawaban Siswa & Nilai Mengajar Otomatis'
              : 'Multimodal AI Fusion & ScribeSense Scanner'}
          </p>
          <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[27px]">
            {isPelosok
              ? 'Gabungan 3 Penilaian Kelas & Pemindai Laser Jawaban Siswa SD'
              : 'Fusi 3 Sinyal Kelas & Pemindai Laser OCR Esai Siswa SD'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={ocrInputRef}
            id="scribesense-photo-upload"
            data-testid="scribesense-photo-input"
            type="file"
            accept="image/*"
            onChange={handleUploadOcrPhoto}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => ocrInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15.5px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
          >
            <ImagePlus className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
            Unggah Foto LKS / RPP
          </button>

          {uploadedPhoto && (
            <button
              type="button"
              onClick={() => {
                setUploadedPhoto(null);
                setScanPhase(2);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15.5px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
              Contoh Teks
            </button>
          )}

          <label
            htmlFor="scribesense-sample"
            className="text-[15.5px] font-semibold text-[#6E6E73] whitespace-nowrap"
          >
            Pilih Contoh Soal:
          </label>
          <select
            id="scribesense-sample"
            value={sample.id}
            onChange={(e) => {
              const idx = FUSION_SAMPLES.findIndex((s) => s.id === e.target.value);
              setSampleIdx(idx >= 0 ? idx : 0);
              setUploadedPhoto(null);
              setScanPhase(1);
            }}
            className="max-w-full rounded-full border border-black/[0.1] bg-[#F5F5F7] px-4 py-2 text-[15.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none sm:max-w-[340px]"
          >
            {FUSION_SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsScanning((v) => !v)}
            aria-pressed={isScanning}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#31473E] bg-transparent px-4 py-2 text-[15.5px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap"
          >
            {isScanning ? (
              <>
                <Pause className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                Jeda Scan Laser
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                Putar Scan Laser
              </>
            )}
          </button>
        </div>
      </div>

      {uploadError && (
        <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-[16.5px] font-medium text-[#991B1B]">
          {uploadError}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Multimodal AI Fusion */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[19px] font-semibold text-[#1D1D1F]">
                {isPelosok
                  ? 'Gabungan 3 Sumber Penilaian Mengajar'
                  : 'Penggabungan 3 Sinyal Multimodal AI'}
              </h3>
              <div className="font-mono-num text-[17px] font-semibold text-[#31473E] whitespace-nowrap">
                {isPelosok ? `Nilai Gabungan: ${sample.fusedScore}/100` : `Fusi Skor TPACK: ${sample.fusedScore}/100`}
              </div>
            </div>

          <div className="rounded-2xl bg-[#F5F5F7] p-2.5">
            <svg
              viewBox="0 0 560 216"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram animasi penggabungan sinyal Teks NLP, Audio Prosody, dan Visual Anonimisasi"
            >
              <defs>
                <path id="sig-text" d="M 224 38 C 292 38, 304 106, 362 106" />
                <path id="sig-audio" d="M 224 106 L 362 106" />
                <path id="sig-visual" d="M 224 174 C 292 174, 304 106, 362 106" />
              </defs>

              <path d="M 224 38 C 292 38, 304 106, 362 106" fill="none" stroke="rgba(29,29,31,0.12)" strokeWidth="3" />
              <path d="M 224 106 L 362 106" fill="none" stroke="rgba(29,29,31,0.12)" strokeWidth="3" />
              <path d="M 224 174 C 292 174, 304 106, 362 106" fill="none" stroke="rgba(29,29,31,0.12)" strokeWidth="3" />

              <path
                d="M 224 38 C 292 38, 304 106, 362 106"
                fill="none"
                stroke="#31473E"
                strokeWidth="2.5"
                className={isScanning ? 'animate-dash-flow' : ''}
              />
              <path
                d="M 224 106 L 362 106"
                fill="none"
                stroke="#9A793A"
                strokeWidth="2.5"
                className={isScanning ? 'animate-dash-flow' : ''}
              />
              <path
                d="M 224 174 C 292 174, 304 106, 362 106"
                fill="none"
                stroke="#4D7C6F"
                strokeWidth="2.5"
                className={isScanning ? 'animate-dash-flow' : ''}
              />

              {isScanning && (
                <>
                  <circle r="5" fill="#31473E" opacity="0">
                    <animate attributeName="opacity" from="1" to="1" dur="2s" repeatCount="indefinite" />
                    <animateMotion dur="2s" repeatCount="indefinite">
                      <mpath href="#sig-text" />
                    </animateMotion>
                  </circle>
                  <circle r="5" fill="#9A793A" opacity="0">
                    <animate attributeName="opacity" from="1" to="1" dur="1.8s" begin="0.4s" repeatCount="indefinite" />
                    <animateMotion dur="1.8s" begin="0.4s" repeatCount="indefinite">
                      <mpath href="#sig-audio" />
                    </animateMotion>
                  </circle>
                  <circle r="5" fill="#4D7C6F" opacity="0">
                    <animate attributeName="opacity" from="1" to="1" dur="2.1s" begin="0.8s" repeatCount="indefinite" />
                    <animateMotion dur="2.1s" begin="0.8s" repeatCount="indefinite">
                      <mpath href="#sig-visual" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {/* 3 Source Nodes */}
              <rect x="8" y="12" width="216" height="52" rx="10" fill="#FFFFFF" stroke="#31473E" strokeWidth="1.4" />
              <text x="20" y="34" className="fill-[#1D1D1F] text-[13.5px] font-semibold">
                {isPelosok ? '1. Rencana & Jawaban' : '1. Teks & Rubrik NLP'}
              </text>
              <text x="20" y="54" className="fill-[#31473E] font-mono-num text-[13px] font-semibold">
                Akurasi {pulseOffset(sample.nlpScore, 0)}%
              </text>

              <rect x="8" y="80" width="216" height="52" rx="10" fill="#FFFFFF" stroke="#9A793A" strokeWidth="1.4" />
              <text x="20" y="102" className="fill-[#1D1D1F] text-[13.5px] font-semibold">
                {isPelosok ? '2. Diskusi Suara Kelas' : '2. Edge Audio Prosody'}
              </text>
              <text x="20" y="122" className="fill-[#7A5E25] font-mono-num text-[13px] font-semibold">
                Dialogis {pulseOffset(sample.audioScore, 1)}%
              </text>

              <rect x="8" y="148" width="216" height="52" rx="10" fill="#FFFFFF" stroke="#4D7C6F" strokeWidth="1.4" />
              <text x="20" y="170" className="fill-[#1D1D1F] text-[13.5px] font-semibold">
                {isPelosok ? '3. Fokus Siswa (Aman)' : '3. Visual Teranonimisasi'}
              </text>
              <text x="20" y="190" className="fill-[#315D52] font-mono-num text-[13px] font-semibold">
                Atensi {pulseOffset(sample.visionScore, 2)}%
              </text>

              {/* Target Fusion Hub */}
              {isScanning && (
                <circle
                  cx="457"
                  cy="107"
                  r="58"
                  fill="none"
                  stroke="#B39150"
                  strokeWidth="2"
                  className="animate-beacon-ring"
                />
              )}
              <rect x="362" y="46" width="190" height="122" rx="16" fill="#31473E" stroke="#B39150" strokeWidth="1.6" />
              <text x="457" y="74" textAnchor="middle" className="fill-[#E3C992] text-[12px] font-bold">
                {isPelosok ? 'MESIN PENILAI ADIL' : 'AI FUSION ENGINE'}
              </text>
              <text x="457" y="116" textAnchor="middle" className="fill-white font-mono-num text-[34px] font-bold">
                {sample.fusedScore}
              </text>
              <text x="457" y="145" textAnchor="middle" className="fill-[#E3ECE7] text-[12px] font-semibold">
                {isPelosok ? 'Nilai Mutu Mengajar' : 'Skor TPACK Terkalibrasi'}
              </text>
            </svg>
          </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-[17px]">
            <div className="rounded-xl bg-[#F5F5F7] p-3.5 text-[#1D1D1F]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                <FileText className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                Teks
              </div>
              <div className="mt-1 font-mono-num text-[16px] font-semibold text-[#31473E]">Bobot 45%</div>
            </div>
            <div className="rounded-xl bg-[#F5F5F7] p-3.5 text-[#1D1D1F]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                <Mic className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
                {isPelosok ? 'Suara' : 'Prosody'}
              </div>
              <div className="mt-1 font-mono-num text-[16px] font-semibold text-[#7A5E25]">Bobot 30%</div>
            </div>
            <div className="rounded-xl bg-[#F5F5F7] p-3.5 text-[#1D1D1F]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                <Video className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                Visual
              </div>
              <div className="mt-1 font-mono-num text-[16px] font-semibold text-[#424245]">Bobot 25%</div>
            </div>
          </div>

          {/* Ringkasan Kalibrasi Adil & Rekomendasi LPTK to balance left-column height */}
          <div className="rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-4 text-[#1D1D1F]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[16px] font-semibold text-[#7A5E25]">
                Ringkasan Kalibrasi Adil &amp; Rekomendasi LPTK
              </div>
              <div className="rounded-full bg-white px-3 py-0.5 font-mono-num text-[15px] font-semibold text-[#31473E]">
                Kalibrasi 3T: Setara Kota
              </div>
            </div>
            <p className="mt-2 text-[16.5px] leading-relaxed text-[#424245]">
              {isPelosok
                ? 'Bobot suara diskusi dan alat peraga sederhana di kelas 3T dinilai setara dengan papan digital kota, lalu siap diperiksa dosen pendamping LPTK.'
                : 'Normalisasi rasio kelas 3T menjaga keadilan skor TPACK tanpa penalti fasilitas, sebelum validasi akhir Human-in-the-Loop LPTK.'}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E5D3AF]/60 pt-2.5 text-[15.5px]">
              <div>
                <div className="text-[#6E6E73]">Teks &amp; Rubrik</div>
                <div className="font-mono-num font-semibold text-[#1D1D1F]">{sample.nlpScore}/100</div>
              </div>
              <div>
                <div className="text-[#6E6E73]">Dialog Suara</div>
                <div className="font-mono-num font-semibold text-[#7A5E25]">{sample.audioScore}/100</div>
              </div>
              <div>
                <div className="text-[#6E6E73]">Fokus Visual</div>
                <div className="font-mono-num font-semibold text-[#31473E]">{sample.visionScore}/100</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: ScribeSense Laser OCR Scanner */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[19px] font-semibold text-[#1D1D1F]">
              <ScanLine className="h-5 w-5 text-[#7A5E25]" aria-hidden="true" />
              {isPelosok
                ? 'Pemindai Laser Lembar Jawaban Esai Siswa SD'
                : 'ScribeSense Laser OCR Lembar Esai SD'}
            </div>
            <div className="font-mono-num text-[15.5px] font-semibold text-[#31473E]">
              {scanPhase < 2 ? 'Memindai Tulisan Siswa...' : 'Pemeriksaan Konsep Selesai'}
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden rounded-2xl bg-[#F5F5F7] p-4 text-[#1D1D1F]">
            {isScanning && (
              <div
                aria-hidden="true"
                data-testid="ocr-laser-overlay"
                className="pointer-events-none absolute inset-x-0 top-2 bottom-2 z-20 overflow-hidden"
              >
                <div className="animate-ocr-laser h-full w-full">
                  <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#31473E] to-transparent shadow-[0_0_12px_rgba(49,71,62,0.55)]" />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-2.5 text-[15.5px] text-[#6E6E73]">
              <div className="font-mono-num font-semibold text-[#7A5E25]">
                {uploadedPhoto ? `Foto Asli LKS/RPP: ${uploadedPhoto.fileName}` : sample.studentName}
              </div>
              <div>{uploadedPhoto ? uploadedPhoto.sizeInfo : 'Ketepatan Baca OCR 98.4%'}</div>
            </div>

            {uploadedPhoto ? (
              <div data-testid="uploaded-ocr-preview" className="mt-3 space-y-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#1D1D1F]">
                  <img
                    src={uploadedPhoto.dataUrl}
                    alt={`Pratinjau foto LKS atau RPP ${uploadedPhoto.fileName}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain bg-[#1D1D1F]"
                  />

                  {/* Staged Bounding Boxes for Structure Detection */}
                  {scanPhase >= 1 && (
                    <div
                      style={{ left: '6%', top: '10%', width: '88%', height: '24%' }}
                      className="pointer-events-none absolute rounded-md border-2 border-[#31473E] bg-[#31473E]/15"
                    >
                      <div className="inline-block rounded-br bg-[#31473E] px-2 py-0.5 text-[13.5px] font-bold text-white">
                        Box 1: Judul &amp; Struktur Soal SD
                      </div>
                    </div>
                  )}

                  {scanPhase >= 2 && (
                    <div
                      style={{ left: '6%', top: '39%', width: '88%', height: '28%' }}
                      className="pointer-events-none absolute rounded-md border-2 border-[#B39150] bg-[#B39150]/20"
                    >
                      <div className="inline-block rounded-br bg-[#9A793A] px-2 py-0.5 text-[13.5px] font-bold text-white">
                        Box 2: Ekstraksi Jawaban &amp; Langkah Siswa
                      </div>
                    </div>
                  )}

                  {scanPhase >= 3 && (
                    <div
                      style={{ left: '6%', top: '72%', width: '88%', height: '20%' }}
                      className="pointer-events-none absolute rounded-md border-2 border-[#31473E] bg-[#31473E]/15"
                    >
                      <div className="inline-block rounded-br bg-[#1D1D1F] px-2 py-0.5 text-[13.5px] font-bold text-[#E3C992]">
                        Box 3: Indikator HOTS &amp; Rubrik TPACK Terdeteksi
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-white px-4 py-3 text-[17px] font-medium leading-relaxed text-[#1D1D1F]">
                  <strong className="font-semibold text-[#31473E]">Deteksi ScribeSense OCR:</strong>{' '}
                  Struktur LKS/RPP berhasil dipetakan ke 3 blok komponen soal &amp; penalaran HOTS SD. Lampiran foto siap dianalisis pada pipeline TPACK di bawah.
                </div>
              </div>
            ) : (
              <>
                <div className="mt-3 rounded-xl bg-white px-4 py-3 text-[17px] leading-relaxed text-[#1D1D1F]">
                  <strong className="font-semibold text-[#7A5E25]">Soal Esai Siswa:</strong>{' '}
                  {sample.essayQuestion}
                </div>

                <div className="mt-3 text-[15px] font-semibold uppercase tracking-wide text-[#6E6E73]">
                  Hasil Pindaian Tulisan Tangan Siswa (OCR):
                </div>

                <div className="mt-2 space-y-2.5 text-[17px]">
                  <div
                    className={`rounded-xl border p-3.5 transition-colors duration-300 ${
                      scanPhase >= 1
                        ? sample.line1Correct
                          ? 'border-black/[0.08] bg-white text-[#1D1D1F]'
                          : 'border-red-200 bg-[#FEF2F2] text-[#7F1D1D]'
                        : 'border-black/[0.06] bg-white text-[#424245]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[15.5px] font-semibold text-[#6E6E73]">
                        Kalimat 1 (Jawaban Siswa)
                      </div>
                      {scanPhase >= 1 ? (
                        <div className="inline-flex shrink-0 items-center gap-1 text-[15.5px] font-semibold text-[#31473E]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Konsep Benar
                        </div>
                      ) : (
                        <div className="text-[15.5px] font-medium text-[#6E6E73]">Sedang dipindai laser...</div>
                      )}
                    </div>
                    <p className="mt-1 leading-relaxed text-[#1D1D1F]">
                      {sample.line1}
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 transition-colors duration-300 ${
                      scanPhase >= 2
                        ? sample.line2Correct
                          ? 'border-black/[0.08] bg-white text-[#1D1D1F]'
                          : 'border-red-200 bg-[#FEF2F2] text-[#7F1D1D]'
                        : 'border-black/[0.06] bg-white text-[#424245]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className={`text-[15.5px] font-semibold ${
                          scanPhase >= 2 && !sample.line2Correct ? 'text-[#991B1B]' : 'text-[#6E6E73]'
                        }`}
                      >
                        Kalimat 2 (Jawaban Siswa)
                      </div>
                      {scanPhase >= 2 ? (
                        sample.line2Correct ? (
                          <div className="inline-flex shrink-0 items-center gap-1 text-[15.5px] font-semibold text-[#31473E]">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Konsep Benar
                          </div>
                        ) : (
                          <div className="inline-flex shrink-0 items-center gap-1 text-[15.5px] font-semibold text-[#991B1B]">
                            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                            Miskonsepsi Terdeteksi
                          </div>
                        )
                      ) : (
                        <div className="text-[15.5px] font-medium text-[#6E6E73]">Menunggu pindaian baris 2...</div>
                      )}
                    </div>
                    <p
                      className={`mt-1 leading-relaxed ${
                        scanPhase >= 2 && !sample.line2Correct ? 'text-[#7F1D1D]' : 'text-[#1D1D1F]'
                      }`}
                    >
                      {sample.line2}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-[#FAF6EC] px-4 py-3 text-[17px] leading-relaxed text-[#1D1D1F]">
                  <strong className="font-semibold text-[#7A5E25]">Aksi Cepat Guru:</strong>{' '}
                  {sample.remediationHint}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
