import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, Crown, Star } from 'lucide-react';
import { POA_CREST_IMAGE_URL } from '../data/seedData';
import { LanguageMode } from '../utils/languageTerms';

interface CareerMedalShowcaseProps {
  currentTier: string;
  languageMode: LanguageMode;
}

interface TierMedalSpec {
  name: string;
  rank: 1 | 2 | 3 | 4;
  minScoreLabel: string;
  simpleBenefit: string;
  juriBenefit: string;
  ringClass: string;
  imageFilterClass: string;
}

const CAREER_MEDALS: TierMedalSpec[] = [
  {
    name: 'Guru Perintis',
    rank: 1,
    minScoreLabel: 'Skor < 75',
    simpleBenefit: 'Dapat bantuan kuota belajar dan alat mengajar dasar tiap bulan.',
    juriBenefit: 'Hygiene KHD dasar untuk konektivitas & modul pendampingan awal.',
    ringClass: 'border-black/[0.08]',
    imageFilterClass: 'grayscale contrast-95 brightness-95',
  },
  {
    name: 'Guru Adaptif Tier 1',
    rank: 2,
    minScoreLabel: 'Skor 75–84',
    simpleBenefit: 'Bonus prestasi awal Rp 200.000/bln + akses penuh panduan mengajar.',
    juriBenefit: 'Pembukaan gerbang Smart Contract Merit Tier 1 (≥ 75 poin TPACK).',
    ringClass: 'border-[#31473E]',
    imageFilterClass: 'saturate-110 brightness-100',
  },
  {
    name: 'Guru Inovatif Tier 2',
    rank: 3,
    minScoreLabel: 'Skor ≥ 85 & 3+ Modul',
    simpleBenefit: 'Bonus prestasi Rp 350.000/bln + prioritas alat kelas pintar.',
    juriBenefit: 'Koin Insentif Merit Tier 2 + sertifikat mikro-kredensial LPTK.',
    ringClass: 'border-[#B39150] shadow-sm',
    imageFilterClass: 'saturate-110 brightness-105',
  },
  {
    name: 'Guru Maestro Nusantara',
    rank: 4,
    minScoreLabel: 'Skor ≥ 92 & 5 Modul',
    simpleBenefit: 'Bonus tertinggi Rp 500.000/bln + menjadi guru pembimbing daerah.',
    juriBenefit: 'Rekognisi tertinggi Nusantara, mentor LPTK & penguji sejawat.',
    ringClass: 'border-[#9A793A] ring-2 ring-[#E5D3AF] shadow-md',
    imageFilterClass: 'saturate-125 contrast-105 brightness-105',
  },
];

export const CareerMedalShowcase: React.FC<CareerMedalShowcaseProps> = ({
  currentTier,
  languageMode,
}) => {
  const [crestFailed, setCrestFailed] = useState(false);

  return (
    <div
      data-testid="career-medal-showcase"
      className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {CAREER_MEDALS.map((medal) => {
        const isCurrent = medal.name === currentTier;
        return (
          <motion.div
            key={medal.name}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-colors ${
              isCurrent
                ? 'border-[#B39150] bg-[#FAF6EC] text-[#1D1D1F]'
                : 'border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F]'
            }`}
          >
            <div className="relative flex flex-col items-center">
              <div className="relative h-20 w-20">
                <div
                  className={`relative h-full w-full overflow-hidden rounded-full border-2 bg-white ${medal.ringClass}`}
                >
                  {!crestFailed ? (
                    <img
                      src={POA_CREST_IMAGE_URL}
                      alt={`Lambang medali ${medal.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setCrestFailed(true)}
                      className={`h-full w-full object-cover object-center ${medal.imageFilterClass}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F5F5F7] text-[#31473E]">
                      <Award className="h-9 w-9" aria-hidden="true" />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B39150] bg-[#31473E]/95 font-mono-num text-[14px] font-semibold text-[#E3C992]">
                      {medal.rank}
                    </div>
                  </div>
                </div>

                {medal.rank === 4 && (
                  <div
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 z-10 inline-flex items-center justify-center rounded-full border border-[#B39150] bg-white p-1 text-[#9A793A]"
                  >
                    <Crown className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-center gap-0.5" aria-hidden="true">
                {Array.from({ length: medal.rank }).map((_, starIdx) => (
                  <Star
                    key={starIdx}
                    className="h-3.5 w-3.5 fill-[#B39150] text-[#9A793A]"
                  />
                ))}
              </div>
            </div>

            <div className="mt-2 font-display text-[18.5px] font-semibold leading-snug text-[#1D1D1F]">
              {medal.name}
            </div>
            <div
              className={`mt-1 font-mono-num text-[15.5px] font-semibold ${
                isCurrent ? 'text-[#7A5E25]' : 'text-[#31473E]'
              }`}
            >
              {medal.minScoreLabel}
            </div>
            <p className="mt-2 text-[15.5px] leading-relaxed text-[#424245]">
              {languageMode === 'pelosok' ? medal.simpleBenefit : medal.juriBenefit}
            </p>
            {isCurrent && (
              <div className="mt-2.5 text-[15px] font-semibold text-[#31473E]">
                Aktif Saat Ini
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
