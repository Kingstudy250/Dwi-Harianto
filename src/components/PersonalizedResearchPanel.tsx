import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, Gauge } from 'lucide-react';
import { NavSectionIcon } from './NavIcons';
import {
  evaluateClassroomDecision,
  generatePersonalizedActivitySteps,
} from '../utils/ecosystemVisuals';

const DECISION_CHOICES = [
  {
    id: 'concrete-manipulative',
    label: 'Gunakan Blok Pecahan Konkret di Smart Board',
    detail: 'Murid membandingkan langsung luas potongan 1/2 dan 1/4.',
  },
  {
    id: 'peer-scaffold',
    label: 'Diskusi Berpasangan (Peer Scaffolding)',
    detail: 'Siswa berpasangan saling menjelaskan jawaban masing-masing.',
  },
  {
    id: 'lecture-repeat',
    label: 'Ulangi Penjelasan Definisi Pembilang & Penyebut',
    detail: 'Guru menerangkan ulang rumus pecahan secara lisan di depan kelas.',
  },
];

export const PersonalizedResearchPanel: React.FC = () => {
  const [topic, setTopic] = useState<'pecahan' | 'siklus-air' | 'cerita-rakyat'>('pecahan');
  const [phase, setPhase] = useState<'Fase A' | 'Fase B' | 'Fase C'>('Fase B');
  const [strategy, setStrategy] = useState<'konkret' | 'kolaboratif' | 'inkuiri'>('konkret');
  const [visibleStepCount, setVisibleStepCount] = useState<number>(3);
  const [isGenerating, setIsGenerating] = useState(false);

  const [selectedChoiceId, setSelectedChoiceId] = useState<string>('peer-scaffold');

  const steps = generatePersonalizedActivitySteps({ topic, phase, strategy });
  const decisionOutcome = evaluateClassroomDecision('pecahan-miskonsepsi', selectedChoiceId);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => {
      setVisibleStepCount((prev) => {
        if (prev >= 3) {
          setIsGenerating(false);
          return 3;
        }
        return prev + 1;
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setVisibleStepCount(0);
    setIsGenerating(true);
  };

  // SVG semicircular engagement meter math (radius 72, circumference ~ 226.2)
  const arcRadius = 72;
  const arcLength = Math.PI * arcRadius;
  const dashOffset = arcLength * (1 - decisionOutcome.engagementScore / 100);
  const meterColor =
    decisionOutcome.engagementScore >= 90
      ? '#31473E'
      : decisionOutcome.engagementScore >= 80
      ? '#9A793A'
      : '#DC2626';

  return (
    <section
      data-testid="personalized-research-panel"
      data-engagement={String(decisionOutcome.engagementScore)}
      data-visible-steps={String(visibleStepCount)}
      className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch"
    >
      {/* Left: Personalized Research Space (Concrete Activity Generator) */}
      <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-7">
        <div>
          <div className="border-b border-black/[0.08] pb-3.5">
            <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[0.02em] text-[#31473E]">
              <Compass className="h-5 w-5" aria-hidden="true" />
              Personalized Research Space
            </div>
            <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              Generator Aktivitas Konkret Tematik SD Bertahap
            </h2>
            <p className="mt-1 text-[17px] leading-relaxed text-[#424245]">
              Susun skenario pembelajaran konkret Kurikulum Merdeka yang langsung terhubung dengan sensor Smart Classroom IoT.
            </p>
          </div>

          <form onSubmit={handleGenerate} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="prs-topic" className="block text-[15.5px] font-medium text-[#6E6E73]">
                Topik Tematik
              </label>
              <select
                id="prs-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as typeof topic)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="pecahan">Pecahan &amp; Bilangan</option>
                <option value="siklus-air">Siklus Air (IPAS)</option>
                <option value="cerita-rakyat">Literasi Cerita Rakyat</option>
              </select>
            </div>

            <div>
              <label htmlFor="prs-phase" className="block text-[15.5px] font-medium text-[#6E6E73]">
                Fase SD
              </label>
              <select
                id="prs-phase"
                value={phase}
                onChange={(e) => setPhase(e.target.value as typeof phase)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="Fase A">Fase A (Kelas 1–2)</option>
                <option value="Fase B">Fase B (Kelas 3–4)</option>
                <option value="Fase C">Fase C (Kelas 5–6)</option>
              </select>
            </div>

            <div>
              <label htmlFor="prs-strategy" className="block text-[15.5px] font-medium text-[#6E6E73]">
                Pendekatan
              </label>
              <select
                id="prs-strategy"
                value={strategy}
                onChange={(e) => setStrategy(e.target.value as typeof strategy)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="konkret">Manipulatif Konkret</option>
                <option value="kolaboratif">Permainan Kolaboratif</option>
                <option value="inkuiri">Inkuiri Terbimbing</option>
              </select>
            </div>

            <div className="sm:col-span-3 flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-full bg-[#31473E] px-5 py-2.5 text-[16.5px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
              >
                <NavSectionIcon section="pedagogy" active className="h-5 w-5" />
                Susun Tahapan
              </button>
            </div>
          </form>
        </div>

        <div className="mt-4 space-y-3">
          {steps.map((step, idx) => {
            const isVisible = idx < visibleStepCount;
            return (
              <div
                key={step.stepNumber}
                className={`rounded-xl p-4 transition-all duration-300 ${
                  isVisible
                    ? 'bg-[#F5F5F7] text-[#1D1D1F] opacity-100 translate-y-0'
                    : 'border border-dashed border-black/[0.12] bg-[#F5F5F7]/60 text-[#6E6E73] opacity-45 translate-y-1'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[17.5px]">
                  <div className="font-semibold text-[#1D1D1F]">
                    Tahap {step.stepNumber}: {step.stage}
                  </div>
                  <div className="font-mono-num font-semibold text-[#31473E]">
                    {step.durationMinutes} menit
                  </div>
                </div>
                <p className="mt-1.5 text-[17px] leading-relaxed text-[#424245]">{step.instruction}</p>
                <div className="mt-2 flex items-center gap-1.5 text-[15.5px] font-semibold text-[#7A5E25]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  {step.iotEvidenceHint}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Interactive Classroom Decision Mini-Scenario + Engagement Gauge */}
      <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-5">
        <div>
          <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">
            <Gauge className="h-5 w-5" aria-hidden="true" />
            Simulasi Keputusan Kelas Interaktif
          </div>
          <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
            Skenario: Miskonsepsi Pecahan 1/4 &gt; 1/2
          </h2>
          <p className="mt-1 text-[17px] leading-relaxed text-[#424245]">
            Saat pembelajaran Matematika Kelas IV-B, mayoritas murid mengira 1/4 lebih besar daripada 1/2. Pilih langkah intervensi Anda:
          </p>

          {/* Animated SVG Engagement Meter */}
          <div className="mt-4 flex flex-col items-center rounded-xl bg-[#F5F5F7] p-4 text-[#1D1D1F]">
            <svg viewBox="0 0 250 136" className="h-36 w-64" role="img" aria-label="Meteran prediksi keterlibatan siswa">
              <path
                d="M 53 102 A 72 72 0 0 1 197 102"
                fill="none"
                stroke="#E0E0E5"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 53 102 A 72 72 0 0 1 197 102"
                fill="none"
                stroke={meterColor}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms ease' }}
              />
              <text x="125" y="82" textAnchor="middle" className="fill-[#1D1D1F] font-mono-num text-[32px] font-semibold">
                {decisionOutcome.engagementScore}%
              </text>
              <text x="125" y="124" textAnchor="middle" className="fill-[#6E6E73] text-[14px] font-medium">
                Prediksi Keterlibatan Murid
              </text>
            </svg>
            <div className="mt-1.5 font-mono-num text-[17px] font-semibold text-[#7A5E25]">
              {decisionOutcome.tpackBoost}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {DECISION_CHOICES.map((choice) => {
              const isSelected = selectedChoiceId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setSelectedChoiceId(choice.id)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-xl border p-3.5 text-left text-[17px] transition-colors ${
                    isSelected
                      ? 'border-[#31473E] bg-[#31473E] text-white'
                      : 'border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                  }`}
                >
                  <div className={`font-semibold ${isSelected ? 'text-white' : 'text-[#1D1D1F]'}`}>
                    {choice.label}
                  </div>
                  <div className={`mt-1 text-[15.5px] ${isSelected ? 'text-white/90' : 'text-[#6E6E73]'}`}>
                    {choice.detail}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-[#F5F5F7] p-4 text-[17px] leading-relaxed text-[#1D1D1F]">
          <strong className="font-semibold text-[#31473E]">Analisis Pedagogik AI:</strong>{' '}
          {decisionOutcome.feedback}
        </div>
      </div>
    </section>
  );
};
