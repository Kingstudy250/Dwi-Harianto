import React, { useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { AFTER_CALM_IMAGE_URL, BEFORE_OVERTIME_IMAGE_URL } from '../data/seedData';
import { LanguageMode } from '../utils/languageTerms';
import { NavSectionIcon } from './NavIcons';

interface ZeroBurnoutBeforeAfterProps {
  languageMode: LanguageMode;
}

export const ZeroBurnoutBeforeAfter: React.FC<ZeroBurnoutBeforeAfterProps> = ({
  languageMode,
}) => {
  const [focusView, setFocusView] = useState<'both' | 'before' | 'after'>('both');
  const [beforeImgError, setBeforeImgError] = useState(false);
  const [afterImgError, setAfterImgError] = useState(false);

  const showBefore = focusView === 'both' || focusView === 'before';
  const showAfter = focusView === 'both' || focusView === 'after';

  return (
    <section
      data-testid="zero-burnout-before-after"
      data-focus={focusView}
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-4 xl:flex-row xl:items-center">
        <div className="min-w-0">
          <p className="text-[16px] font-semibold text-[#7A5E25]">
            {languageMode === 'pelosok'
              ? 'Perbandingan Kerja Guru Sehari-hari (Zero-Burnout)'
              : 'Dampak Zero-Burnout Assessment terhadap Beban Administrasi'}
          </p>
          <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[28px]">
            {languageMode === 'pelosok'
              ? 'Cara Lama (Ribet Kertas) vs. Cara Baru (Otomatis & Tenang)'
              : 'Komparasi Beban Manual Sebelum vs. Sesudah Ekosistem Cyber-Physical'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1 shrink-0 self-start xl:self-auto">
          {[
            { id: 'both' as const, label: 'Bandingkan Keduanya' },
            { id: 'before' as const, label: 'Cara Lama (Ribet)' },
            { id: 'after' as const, label: 'Cara Baru (Otomatis)' },
          ].map((tab) => {
            const active = focusView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFocusView(tab.id)}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-[15.5px] transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#31473E] font-medium text-white'
                    : 'font-medium text-[#424245] hover:text-[#1D1D1F]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`mt-4 grid grid-cols-1 gap-4 ${
          focusView === 'both' ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
        }`}
      >
        {/* BEFORE: Cara Lama (Ribet) */}
        {showBefore && (
          <div className="flex flex-col justify-between rounded-2xl border border-red-200/80 bg-[#FEF2F2] p-5 text-[#7F1D1D]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[19px] font-semibold text-[#7F1D1D]">Cara Lama (Ribet)</div>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-[16px] font-semibold text-[#991B1B]">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  12+ jam/minggu
                </div>
              </div>

              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#1B0910]">
                {!beforeImgError ? (
                  <img
                    src={BEFORE_OVERTIME_IMAGE_URL}
                    alt="Guru bekerja lembur malam menghadapi tumpukan berkas RPP dan laporan foto manual"
                    referrerPolicy="no-referrer"
                    onError={() => setBeforeImgError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-red-200">
                    <Clock className="h-12 w-12" aria-hidden="true" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19060C]/90 via-[#19060C]/20 to-transparent"
                />
                <div className="absolute top-3 right-3 rounded-lg bg-[#3B0F1A]/90 px-3 py-1 font-mono-num text-[15px] font-medium text-red-100 backdrop-blur-xs">
                  21:45 WIB - Lembur Malam
                </div>
                <div className="absolute inset-x-3 bottom-3 rounded-lg bg-[#7F1D1D]/90 px-3 py-2 text-[15.5px] font-medium text-red-50 backdrop-blur-xs">
                  Mengetik &amp; unggah foto manual 12+ jam/minggu
                </div>
              </div>
            </div>

            <p className="mt-3.5 text-[17px] leading-relaxed text-[#7F1D1D]">
              {languageMode === 'pelosok'
                ? 'Guru terpaksa lembur malam mengetik ulang RPP, memilah foto kegiatan murid, dan mengisi berkas kertas hingga kelelahan (12+ jam per minggu).'
                : 'Sebelum ekosistem aktif, guru menghabiskan 12+ jam/minggu menyusun borang administrasi, dokumentasi foto manual, dan rekap rubrik kertas.'}
            </p>
          </div>
        )}

        {/* AFTER: Cara Baru (Otomatis) */}
        {showAfter && (
          <div className="flex flex-col justify-between rounded-2xl bg-[#F5F5F7] p-5 text-[#1D1D1F]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[19px] font-semibold text-[#1D1D1F]">Cara Baru (Otomatis)</div>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-[16px] font-semibold text-[#31473E]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#31473E]" aria-hidden="true" />
                  Hemat 82% Waktu
                </div>
              </div>

              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#1D1D1F]">
                {!afterImgError ? (
                  <img
                    src={AFTER_CALM_IMAGE_URL}
                    alt="Guru pulang tepat waktu dengan tenang sementara alat kelas pintar mencatat bukti otomatis"
                    referrerPolicy="no-referrer"
                    onError={() => setAfterImgError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#E3C992]">
                    <NavSectionIcon section="smart-classroom" active className="h-12 w-12" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D1D1F]/85 via-[#1D1D1F]/15 to-transparent"
                />
                <div className="absolute top-3 right-3 rounded-lg bg-[#31473E]/95 px-3 py-1 font-mono-num text-[15px] font-medium text-white backdrop-blur-xs">
                  15:30 WIB - Pulang Tepat
                </div>
                <div className="absolute inset-x-3 bottom-3 rounded-lg bg-[#1D1D1F]/85 px-3 py-2 text-[15.5px] font-medium text-white backdrop-blur-xs">
                  Alat kelas mencatat otomatis - Guru bebas burnout
                </div>
              </div>
            </div>

            <div className="mt-3.5 flex items-start gap-2 text-[17px] leading-relaxed text-[#424245]">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#31473E]" aria-hidden="true" />
              <p>
                {languageMode === 'pelosok'
                  ? 'Alat kelas mencatat keaktifan belajar secara otomatis. Guru cukup mengajar seperti biasa, hemat 82% waktu administrasi, dan bisa pulang tepat waktu.'
                  : 'Sensor Smart Classroom & Edge Box mengotomatisasi bukti praktik kelas (1.4 jam admin/minggu), memangkas beban administrasi hingga 82% (Zero-Burnout).'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
