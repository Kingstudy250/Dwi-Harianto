import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { PedagogyModule } from '../types/edusync';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { PersonalizedResearchPanel } from './PersonalizedResearchPanel';

interface PedagogyViewProps {
  languageMode: LanguageMode;
  modules: PedagogyModule[];
  onCompleteModule: (moduleId: string) => void;
}

export const PedagogyView: React.FC<PedagogyViewProps> = ({
  languageMode,
  modules,
  onCompleteModule,
}) => {
  const copy = getAppCopy(languageMode).pedagogy;
  const [expandedId, setExpandedId] = useState<string | null>(
    modules.find((m) => !m.completed)?.id ?? modules[0]?.id ?? null
  );

  const completedCount = modules.filter((m) => m.completed).length;
  const nextModule = modules.find((m) => !m.completed);

  return (
    <div className="space-y-5">
      {/* Progress Summary */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#6E6E73]">{copy.progressLabel}</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {completedCount}/{modules.length} Modul
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#31473E]">Kurikulum Merdeka - Fase A, B, C</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#6E6E73]">{copy.certLabel}</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {completedCount}
          </div>
          <p className="mt-2.5 text-[16.5px] text-[#424245]">Tercatat pada rekam jejak merit LPTK</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#7A5E25]">{copy.nextLabel}</div>
          <div className="mt-2 truncate font-display text-[22px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
            {nextModule ? nextModule.title : 'Seluruh Jalur Pedagogik Tuntas'}
          </div>
          <p className="mt-2 text-[16.5px] text-[#424245]">
            {nextModule
              ? `Estimasi ${nextModule.durationMinutes} menit - +${nextModule.tpackGain} poin TPACK`
              : 'Siap menuju jenjang Guru Maestro Nusantara'}
          </p>
        </div>
      </section>

      {/* Personalized Research Space & Interactive Decision Scenario */}
      <PersonalizedResearchPanel />

      {/* Modules List */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
        <div className="flex items-center gap-3 border-b border-black/[0.08] pb-3.5">
          <BookOpen className="h-5.5 w-5.5 text-[#9A793A]" aria-hidden="true" />
          <div>
            <h1 className="font-display text-[26px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.title}
            </h1>
            <p className="mt-0.5 text-[17px] text-[#6E6E73]">{copy.subtitle}</p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-black/[0.08]">
          {modules.map((mod) => {
            const isExpanded = expandedId === mod.id;
            return (
              <div key={mod.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <p className="text-[16px] font-medium text-[#6E6E73]">
                      <strong className="font-mono-num font-semibold text-[#31473E]">
                        Modul 0{mod.order}
                      </strong>{' '}
                      - {mod.phaseFocus} - {mod.durationMinutes} menit -{' '}
                      <strong className="font-mono-num font-semibold text-[#7A5E25]">
                        +{mod.tpackGain} Poin TPACK
                      </strong>
                    </p>
                    <h2 className="font-display text-[21.5px] font-semibold tracking-[-0.014em] text-[#1D1D1F]">
                      {mod.title}
                    </h2>
                    <p className="text-[17.5px] leading-relaxed text-[#424245]">{mod.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15.5px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] whitespace-nowrap"
                    >
                      {isExpanded ? 'Tutup Ringkasan' : 'Lihat Materi'}
                      {isExpanded ? (
                        <ChevronUp className="h-4.5 w-4.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4.5 w-4.5" aria-hidden="true" />
                      )}
                    </button>

                    {mod.completed ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-2 text-[16px] font-semibold text-[#31473E] whitespace-nowrap">
                        <CheckCircle2 className="h-5 w-5 text-[#31473E]" aria-hidden="true" />
                        Selesai
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteModule(mod.id)}
                        className="rounded-full bg-[#31473E] px-5 py-2 text-[15.5px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
                      >
                        Selesaikan Modul
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3.5 rounded-xl bg-[#F5F5F7] p-4 text-[#1D1D1F]">
                    <div className="text-[16px] font-semibold text-[#7A5E25]">Poin Inti Pembelajaran SD:</div>
                    <ul className="mt-2 space-y-2 text-[17px] text-[#424245]">
                      {mod.keyTakeaways.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-1 h-4.5 w-4.5 shrink-0 text-[#31473E]" aria-hidden="true" />
                          <div>{point}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
