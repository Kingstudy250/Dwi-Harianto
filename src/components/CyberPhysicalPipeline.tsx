import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { NavSection } from '../types/edusync';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { NavSectionIcon } from './NavIcons';

interface CyberPhysicalPipelineProps {
  languageMode: LanguageMode;
  boardAttentionPct: number;
  avgTpack: number;
  meritPoolLabel: string;
  onNavigate: (section: NavSection) => void;
}

const STAGE_TARGET: Record<'iot' | 'ai' | 'contract' | 'wallet', NavSection> = {
  iot: 'smart-classroom',
  ai: 'assessment',
  contract: 'ledger',
  wallet: 'wallet-merit',
};

export const CyberPhysicalPipeline: React.FC<CyberPhysicalPipelineProps> = ({
  languageMode,
  boardAttentionPct,
  avgTpack,
  meritPoolLabel,
  onNavigate,
}) => {
  const [isFlowPlaying, setIsFlowPlaying] = useState(true);
  const [activePacketStage, setActivePacketStage] = useState(0);
  const copy = getAppCopy(languageMode).pipeline;

  useEffect(() => {
    if (!isFlowPlaying) return;
    const timer = window.setInterval(() => {
      setActivePacketStage((prev) => (prev + 1) % copy.stages.length);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [isFlowPlaying, copy.stages.length]);

  const stageMetric = (id: string) => {
    if (id === 'iot') return languageMode === 'pelosok' ? `Aktif ${boardAttentionPct}%` : `Atensi ${boardAttentionPct}%`;
    if (id === 'ai') return languageMode === 'pelosok' ? `Nilai ${avgTpack}/100` : `Skor ${avgTpack}/100`;
    if (id === 'contract') return languageMode === 'pelosok' ? '4 Lembaga Resmi' : '4 Validator PoA';
    return meritPoolLabel;
  };

  return (
    <section
      data-testid="cyber-physical-pipeline"
      data-flow-playing={String(isFlowPlaying)}
      data-active-stage={copy.stages[activePacketStage].id}
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[16px] font-semibold text-[#7A5E25]">{copy.kicker}</p>
          <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[27px]">{copy.title}</h2>
        </div>

        <button
          type="button"
          onClick={() => setIsFlowPlaying((p) => !p)}
          aria-pressed={isFlowPlaying}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#31473E] bg-transparent px-4 py-2 text-[15.5px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap sm:self-auto"
        >
          {isFlowPlaying ? (
            <>
              <Pause className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
              {copy.pauseBtn}
            </>
          ) : (
            <>
              <Play className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
              {copy.playBtn}
            </>
          )}
        </button>
      </div>

      {/* Responsive Interactive Stage Cards (wraps cleanly with zero clipping) */}
      <div className="relative mt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[54px] right-12 left-12 hidden h-1 rounded-full bg-black/[0.08] xl:block"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#31473E] to-[#9A793A] transition-all duration-500"
            style={{ width: `${((activePacketStage + 1) / copy.stages.length) * 100}%` }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {copy.stages.map((stage, idx) => {
            const target = STAGE_TARGET[stage.id];
            const isCurrent = idx === activePacketStage && isFlowPlaying;

            return (
              <div key={stage.id} className="flex flex-col">
                <button
                  type="button"
                  aria-label={`Buka modul ${stage.title}`}
                  onClick={() => onNavigate(target)}
                  className={`flex flex-1 flex-col justify-between rounded-2xl p-4.5 text-left transition-all ${
                    isCurrent
                      ? 'bg-[#31473E] text-white'
                      : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-1.5 ${
                          isCurrent
                            ? 'bg-white/95 ring-1 ring-[#E3C992]/60 shadow-xs'
                            : 'bg-white ring-1 ring-black/[0.06]'
                        }`}
                      >
                        <NavSectionIcon section={target} active={isCurrent} className="h-full w-full" />
                      </div>
                      <div
                        className={`font-mono-num text-[15px] font-semibold ${
                          isCurrent ? 'text-[#E3C992]' : 'text-[#7A5E25]'
                        }`}
                      >
                        Tahap 0{idx + 1}
                      </div>
                    </div>

                    <div
                      className={`mt-3 font-display text-[19px] font-semibold leading-snug ${
                        isCurrent ? 'text-white' : 'text-[#1D1D1F]'
                      }`}
                    >
                      {stage.title}
                    </div>
                    <p
                      className={`mt-1.5 text-[16px] leading-relaxed ${
                        isCurrent ? 'text-[#E3ECE7]' : 'text-[#424245]'
                      }`}
                    >
                      {stage.subtitle}
                    </p>
                  </div>

                  <div
                    className={`mt-3 border-t pt-2.5 font-mono-num text-[17px] font-semibold ${
                      isCurrent
                        ? 'border-white/15 text-[#E3C992]'
                        : 'border-black/[0.08] text-[#31473E]'
                    }`}
                  >
                    {stageMetric(stage.id)}
                  </div>
                </button>

                <div className="mt-2 px-1 text-center text-[15.5px] font-medium leading-snug text-[#6E6E73]">
                  {stage.stepNote}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
