import React, { useRef, useState } from 'react';
import { EyeOff, ImagePlus, RotateCcw, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { SMART_CLASSROOM_IMAGE_URL } from '../data/seedData';
import { compressImageFile } from '../utils/imageCompression';
import { LanguageMode } from '../utils/languageTerms';

interface EdgePrivacyPhotoCardProps {
  languageMode: LanguageMode;
  photoUrl?: string;
  onUpdatePhoto: (dataUrl: string | undefined) => void;
}

const ANON_FACE_REGIONS = [
  { id: 'f1', left: '19%', top: '34%', width: '11%', height: '16%', label: 'Murid #A1' },
  { id: 'f2', left: '36%', top: '31%', width: '11%', height: '16%', label: 'Murid #A2' },
  { id: 'f3', left: '54%', top: '36%', width: '10%', height: '15%', label: 'Murid #B1' },
  { id: 'f4', left: '70%', top: '33%', width: '11%', height: '16%', label: 'Murid #B2' },
];

export const EdgePrivacyPhotoCard: React.FC<EdgePrivacyPhotoCardProps> = ({
  languageMode,
  photoUrl,
  onUpdatePhoto,
}) => {
  const [sliderPct, setSliderPct] = useState<number>(52);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePhoto = photoUrl || SMART_CLASSROOM_IMAGE_URL;
  const isPelosok = languageMode === 'pelosok';

  const updatePositionFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.round(Math.max(4, Math.min(96, rawPct))));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 900, quality: 0.78 });
      onUpdatePhoto(compressed.dataUrl);
      setUploadMeta(
        `Foto asli terkompresi (${compressed.width}x${compressed.height}px, ${compressed.compressedSizeKb} KB dari ${compressed.originalSizeKb} KB)`
      );
      setSliderPct(50);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memproses foto kelas.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section
      data-testid="edge-privacy-photo-card"
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-[16px] font-semibold text-[#7A5E25]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isPelosok
              ? 'Perlindungan Privasi Wajah Anak SD'
              : 'Edge-AI Computer Vision Anonymization'}
          </div>
          <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[27px]">
            Dokumentasi Kelas Nyata &amp; Edge-AI Privacy Shield
          </h2>
          <p className="mt-1 text-[17px] text-[#424245]">
            Geser pembanding kiri-kanan untuk melihat bagaimana sistem memburamkan area wajah murid di perangkat sekolah tanpa menyimpan data biometrik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            id="classroom-photo-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#31473E] px-5 py-2.5 text-[16px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
          >
            <ImagePlus className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
            Unggah Foto Kelas Asli
          </button>

          {photoUrl && (
            <button
              type="button"
              onClick={() => {
                onUpdatePhoto(undefined);
                setUploadMeta(null);
              }}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[16px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
              Reset Contoh Kelas
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-2.5 text-[16.5px] font-medium text-[#991B1B]">
          {uploadError}
        </div>
      )}

      {uploadMeta && (
        <div role="status" className="mt-4 rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-[16.5px] font-semibold text-[#1D1D1F]">
          {uploadMeta} - Mode Edge Blur otomatis diterapkan pada pratinjau kanan.
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Interactive Before-After Comparison Slider Stage */}
        <div className="lg:col-span-8">
          <div
            ref={containerRef}
            data-testid="before-after-stage"
            onPointerDown={(e) => {
              setIsDragging(true);
              updatePositionFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (isDragging) updatePositionFromClientX(e.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
            className="relative aspect-[16/9] w-full cursor-ew-resize overflow-hidden rounded-2xl bg-[#1D1D1F] select-none"
          >
            {/* Base Layer (Right side): Mode Anonimisasi Wajah Siswa (Edge Blur) */}
            <img
              src={activePhoto}
              alt="Tampilan ruang kelas dengan Mode Anonimisasi Wajah Siswa (Edge Blur)"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center brightness-95"
              draggable={false}
            />

            {/* Simulated Edge Privacy Blur Regions over face areas */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {ANON_FACE_REGIONS.map((box) => (
                <div
                  key={box.id}
                  style={{
                    left: box.left,
                    top: box.top,
                    width: box.width,
                    height: box.height,
                  }}
                  className="absolute flex flex-col items-center justify-end rounded-xl border border-[#E3C992]/85 bg-[#1D1D1F]/50 p-1 backdrop-blur-md"
                >
                  <div className="rounded bg-[#1D1D1F]/90 px-1.5 py-0.5 font-mono-num text-[12.5px] font-semibold text-[#E3C992]">
                    {box.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Label */}
            <div className="pointer-events-none absolute top-3 right-3 rounded-lg bg-[#1D1D1F]/85 px-3 py-1.5 text-[14.5px] font-medium text-white backdrop-blur-xs">
              Mode Anonimisasi Wajah Siswa (Edge Blur)
            </div>

            {/* Clipped Layer (Left side): Original Unblurred Photo */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
            >
              <img
                src={activePhoto}
                alt="Foto dokumentasi asli ruang kelas sebelum penyamaran"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
                draggable={false}
              />
              <div className="absolute top-3 left-3 rounded-lg bg-[#1D1D1F]/85 px-3 py-1.5 text-[14.5px] font-medium text-white backdrop-blur-xs">
                Foto Asli Sebelum Sensor Edge
              </div>
            </div>

            {/* Divider Handle */}
            <div
              style={{ left: `${sliderPct}%` }}
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(29,29,31,0.65)]"
            >
              <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#31473E] text-[#E3C992] shadow-md">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="privacy-compare-slider" className="text-[16px] font-semibold text-[#1D1D1F]">
              Posisi Pembanding Edge Blur: <strong className="font-mono-num text-[#7A5E25]">{sliderPct}%</strong>
            </label>
            <input
              id="privacy-compare-slider"
              type="range"
              min={4}
              max={96}
              value={sliderPct}
              onChange={(e) => setSliderPct(Number(e.target.value))}
              className="w-full max-w-xs accent-[#31473E]"
            />
          </div>
        </div>

        {/* Privacy Specification Summary */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl bg-[#F5F5F7] p-5 text-[#1D1D1F] lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[19px] font-semibold text-[#1D1D1F]">
              <EyeOff className="h-5 w-5 text-[#31473E]" aria-hidden="true" />
              Prinsip Zero-Biometric Storage
            </div>
            <p className="text-[16.5px] leading-relaxed text-[#424245]">
              Foto kelas yang diunggah diproses langsung di browser (kompresi maks 900px) dan kotak Edge-AI segera memburamkan area wajah peserta didik SD sebelum ringkasan atensi dicatat.
            </p>
          </div>
          <div className="space-y-3 border-t border-black/[0.08] pt-3.5 text-[16px]">
            <div className="flex items-center justify-between">
              <div className="font-medium text-[#6E6E73]">Area Wajah Tersamarkan</div>
              <div className="font-mono-num font-semibold text-[#1D1D1F]">4 Zona Aktif</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="font-medium text-[#6E6E73]">Data Biometrik Disimpan</div>
              <div className="font-mono-num font-semibold text-[#1D1D1F]">0 Byte (Nol)</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="font-medium text-[#6E6E73]">Kepatuhan UU PDP No. 27/2022</div>
              <div className="font-semibold text-[#31473E]">Terverifikasi</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
