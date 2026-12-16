import React, { useState } from 'react';
import { ArrowRight, Camera, FileCheck2, Wallet } from 'lucide-react';
import {
  STEP_ASSESSMENT_IMAGE_URL,
  STEP_CLASSROOM_IMAGE_URL,
  STEP_WALLET_IMAGE_URL,
} from '../data/seedData';
import { NavSection } from '../types/edusync';
import { LanguageMode } from '../utils/languageTerms';

interface ThreeStepGuideCardProps {
  languageMode: LanguageMode;
  onNavigate: (section: NavSection) => void;
}

interface GuideStepSpec {
  stepNum: 1 | 2 | 3;
  title: string;
  subtitle: string;
  ctaLabel: string;
  target: NavSection;
  imageUrl: string;
  imageAlt: string;
  fallbackIcon: React.ComponentType<{ className?: string }>;
}

export const ThreeStepGuideCard: React.FC<ThreeStepGuideCardProps> = ({
  languageMode,
  onNavigate,
}) => {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const steps: GuideStepSpec[] = [
    {
      stepNum: 1,
      title: '1. Mengajar Seperti Biasa',
      subtitle:
        languageMode === 'pelosok'
          ? 'Papan tulis atau kotak pintar di kelas mencatat keaktifan belajar tanpa mengganggu guru, bahkan saat sinyal internet mati.'
          : 'Smart Classroom IoT atau Kotak Edge 3T menangkap interaksi kelas & audio prosodi secara anonim (offline-first).',
      ctaLabel: languageMode === 'pelosok' ? 'Lihat Kelas Pintar & Offline' : 'Buka Smart Classroom',
      target: 'smart-classroom',
      imageUrl: STEP_CLASSROOM_IMAGE_URL,
      imageAlt: 'Guru SD membimbing siswa menggunakan papan pembelajaran interaktif di ruang kelas',
      fallbackIcon: Camera,
    },
    {
      stepNum: 2,
      title: '2. Dinilai Otomatis Tanpa Ribet Kertas',
      subtitle:
        languageMode === 'pelosok'
          ? 'Bukti mengajar langsung dirapikan sistem dan diperiksa oleh dosen pendamping LPTK dengan standar adil kota dan desa.'
          : 'Multimodal AI & pemindai ScribeSense menyusun rubrik TPACK (0–100) yang divalidasi asesor LPTK Human-in-the-Loop.',
      ctaLabel: languageMode === 'pelosok' ? 'Lihat Penilaian Bebas Ribet' : 'Buka Asesmen & AI',
      target: 'assessment',
      imageUrl: STEP_ASSESSMENT_IMAGE_URL,
      imageAlt: 'Lembar kerja matematika siswa di meja guru yang dipindai otomatis oleh tablet',
      fallbackIcon: FileCheck2,
    },
    {
      stepNum: 3,
      title: '3. Bantuan Kuota & Bonus Cair Utuh',
      subtitle:
        languageMode === 'pelosok'
          ? 'Bantuan kuota internet, alat mengajar, dan bonus prestasi masuk langsung ke rekening Anda tanpa potongan pihak mana pun.'
          : 'Smart Contract PoA mencairkan dana KHD (Restricted Spending) dan insentif merit Rupiah secara langsung via Bank/PSP.',
      ctaLabel: languageMode === 'pelosok' ? 'Lihat Dompet Kuota & Bonus' : 'Buka Dompet & Rekognisi',
      target: 'wallet-merit',
      imageUrl: STEP_WALLET_IMAGE_URL,
      imageAlt: 'Kartu penghargaan pendidik dan ponsel pintar penerima dana bantuan pendidikan utuh',
      fallbackIcon: Wallet,
    },
  ];

  return (
    <section
      data-testid="three-step-guide-card"
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="border-b border-black/[0.08] pb-3.5">
        <p className="text-[16px] font-semibold text-[#7A5E25]">
          {languageMode === 'pelosok'
            ? 'Panduan Cepat Untuk Ibu & Bapak Guru'
            : 'Alur Penggunaan Ekosistem (End-to-End Workflow)'}
        </p>
        <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[28px]">
          3 Langkah Mudah Menggunakan Aplikasi Ini
        </h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-stretch">
        {steps.map((step, idx) => {
          const FallbackIcon = step.fallbackIcon;
          const isImgFailed = Boolean(failedImages[step.stepNum]);
          const ctaColor = step.stepNum === 3 ? 'text-[#7A5E25]' : 'text-[#31473E]';

          return (
            <button
              key={step.stepNum}
              type="button"
              onClick={() => onNavigate(step.target)}
              className="group flex flex-col justify-between rounded-2xl bg-[#F5F5F7] p-4.5 text-left text-[#1D1D1F] transition-colors hover:bg-[#ECECEE]"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                  {!isImgFailed ? (
                    <img
                      src={step.imageUrl}
                      alt={step.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [step.stepNum]: true }))
                      }
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F5F5F7] text-[#31473E]">
                      <FallbackIcon className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D1D1F]/70 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-2.5 left-3 font-mono-num text-[15px] font-semibold tracking-wide text-white">
                    Langkah 0{step.stepNum}{idx < steps.length - 1 ? ' →' : ''}
                  </div>
                </div>

                <h3 className="mt-3.5 font-display text-[21px] font-semibold leading-snug text-[#1D1D1F]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[17px] leading-relaxed text-[#424245]">
                  {step.subtitle}
                </p>
              </div>
              <div className={`mt-4 inline-flex items-center gap-1.5 text-[16.5px] font-medium group-hover:underline ${ctaColor}`}>
                {step.ctaLabel}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
