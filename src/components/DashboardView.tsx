import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { NavSectionIcon } from './NavIcons';
import { CyberPhysicalPipeline } from './CyberPhysicalPipeline';
import { ThreeStepGuideCard } from './ThreeStepGuideCard';
import { ZeroBurnoutBeforeAfter } from './ZeroBurnoutBeforeAfter';
import {
  BlockchainTransaction,
  HexahelixNode,
  KhdCategoryAllocation,
  MeritBadge,
  NavSection,
  PortfolioItem,
  TeacherProfile,
} from '../types/edusync';
import { HEXAHELIX_NODES, SIX_MONTH_TRAJECTORY, TEACHER_AVATAR_URL } from '../data/seedData';
import { computeZeroBurnoutIndex, formatIdr, getMeritTier } from '../utils/edusyncEngine';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { AnimatedNumber } from './AnimatedNumber';
import { BrandLogo } from './BrandLogo';

interface DashboardViewProps {
  languageMode: LanguageMode;
  profile: TeacherProfile;
  allocations: KhdCategoryAllocation[];
  portfolios: PortfolioItem[];
  meritPoolIdr: number;
  meritClaimed: boolean;
  meritBadges: MeritBadge[];
  transactions: BlockchainTransaction[];
  completedModulesCount: number;
  iotAttentionPct: number;
  onNavigate: (section: NavSection) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  languageMode,
  profile,
  allocations,
  portfolios,
  meritPoolIdr,
  meritClaimed,
  meritBadges,
  transactions,
  completedModulesCount,
  iotAttentionPct,
  onNavigate,
}) => {
  const [selectedHexaId, setSelectedHexaId] = useState<HexahelixNode['id']>('akademisi');
  const [isHexaCyclePlaying, setIsHexaCyclePlaying] = useState(false);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number>(SIX_MONTH_TRAJECTORY.length - 1);

  const copy = getAppCopy(languageMode);

  useEffect(() => {
    if (!isHexaCyclePlaying) return;
    const order: HexahelixNode['id'][] = [
      'pemerintah',
      'akademisi',
      'bisnis',
      'masyarakat',
      'media',
      'perbankan',
    ];
    const timer = window.setInterval(() => {
      setSelectedHexaId((prev) => {
        const idx = order.indexOf(prev);
        return order[(idx + 1) % order.length];
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [isHexaCyclePlaying]);

  const totalKhdAllocated = allocations.reduce((s, a) => s + a.allocated, 0);
  const totalKhdSpent = allocations.reduce((s, a) => s + a.spent, 0);
  const totalSupport = totalKhdAllocated + meritPoolIdr;

  const avgTpack =
    portfolios.length > 0
      ? Math.round(
          portfolios.reduce((s, p) => s + (p.assessorVerifiedScore ?? p.aiRecommendedScore), 0) /
            portfolios.length
        )
      : 88;

  const burnout = computeZeroBurnoutIndex({
    weeklyTeachingHours: 24,
    manualAdminHoursPerWeek: 1.4,
    portfolios,
  });

  const tier = getMeritTier(avgTpack, completedModulesCount);
  const activeHexa = HEXAHELIX_NODES.find((n) => n.id === selectedHexaId) ?? HEXAHELIX_NODES[0];
  const activePoint = SIX_MONTH_TRAJECTORY[hoveredMonthIdx] ?? SIX_MONTH_TRAJECTORY[5];

  const hexPositions: Record<HexahelixNode['id'], { x: number; y: number }> = {
    pemerintah: { x: 184, y: 34 },
    akademisi: { x: 298, y: 88 },
    bisnis: { x: 298, y: 190 },
    masyarakat: { x: 184, y: 244 },
    media: { x: 70, y: 190 },
    perbankan: { x: 70, y: 88 },
  };

  const chartW = 540;
  const chartH = 185;
  const padX = 38;
  const padY = 22;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;

  const tpackPoints = SIX_MONTH_TRAJECTORY.map((d, i) => {
    const x = padX + (i / (SIX_MONTH_TRAJECTORY.length - 1)) * plotW;
    const y = padY + plotH - (d.tpackScore / 100) * plotH;
    return `${x},${y}`;
  }).join(' ');

  const adminHoursPoints = SIX_MONTH_TRAJECTORY.map((d, i) => {
    const x = padX + (i / (SIX_MONTH_TRAJECTORY.length - 1)) * plotW;
    const y = padY + plotH - ((d.manualAdminHours * 10) / 100) * plotH;
    return `${x},${y}`;
  }).join(' ');

  const teacherAvatar = profile.avatarUrl || TEACHER_AVATAR_URL;

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-5">
            <img
              src={teacherAvatar}
              alt={`Foto profil ${profile.name}`}
              referrerPolicy="no-referrer"
              data-testid="dashboard-teacher-avatar"
              className="hidden h-16 w-16 shrink-0 rounded-full border border-black/[0.08] object-cover object-center sm:block"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <BrandLogo logoUrl={profile.logoUrl} size="sm" alt={`Logo ${profile.school}`} />
                <p className="text-[16px] font-semibold tracking-tight text-[#7A5E25]">
                  {copy.heroKicker(profile.school, profile.phase)}
                </p>
              </div>
              <h1
                className="font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1D1D1F] sm:text-[40px] lg:text-[44px]"
                style={{ textWrap: 'balance' }}
              >
                {copy.heroTitle(profile.name)}
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#424245] sm:text-[19px]">{copy.heroBody}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('wallet-merit')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#31473E] px-6 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
            >
              <Award className="h-5 w-5 text-[#E3C992]" aria-hidden="true" />
              {copy.heroPrimaryCta(meritClaimed)}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('smart-classroom')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#31473E] bg-transparent px-6 py-3 text-[17px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap"
            >
              <NavSectionIcon section="smart-classroom" className="h-5 w-5" />
              {copy.heroSecondaryCta}
            </button>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Guide Card */}
      <ThreeStepGuideCard languageMode={languageMode} onNavigate={onNavigate} />

      {/* 4-Column KPI Strip */}
      <section aria-label="Ringkasan indikator utama" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[16px] font-semibold text-[#6E6E73]">{copy.kpi.tpackTitle}</div>
            <div className="text-[14.5px] font-semibold text-[#31473E] whitespace-nowrap">
              {copy.kpi.tpackThreshold}
            </div>
          </div>
          <div className="mt-2 font-mono-num text-[36px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F] sm:text-[40px] whitespace-nowrap">
            <AnimatedNumber value={avgTpack} /> / 100
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">{copy.kpi.tpackSub(portfolios.length)}</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[16px] font-semibold text-[#6E6E73]">{copy.kpi.burnoutTitle}</div>
            <div className="text-[14.5px] font-semibold text-[#31473E] whitespace-nowrap">
              {burnout.index >= 80 ? 'Nyaman' : burnout.index >= 65 ? 'Waspada' : 'Tinggi'}
            </div>
          </div>
          <div className="mt-2 font-mono-num text-[36px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F] sm:text-[40px] whitespace-nowrap">
            <AnimatedNumber value={burnout.index} /> / 100
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            {copy.kpi.burnoutSub(burnout.totalMinutesSaved)}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[16px] font-semibold text-[#6E6E73]">{copy.kpi.supportTitle}</div>
            <div className="text-[14.5px] font-medium text-[#6E6E73] whitespace-nowrap">Okt 2026</div>
          </div>
          <div className="mt-2 font-mono-num text-[31px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F] sm:text-[34px]">
            <AnimatedNumber value={totalSupport} formatter={(v) => formatIdr(Math.round(v))} />
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            {copy.kpi.supportSub(formatIdr(totalKhdAllocated), formatIdr(meritPoolIdr))}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[16px] font-semibold text-[#6E6E73]">{copy.kpi.attentionTitle}</div>
            <div className="text-[14.5px] font-semibold text-[#7A5E25] whitespace-nowrap">
              {copy.kpi.attentionBadge}
            </div>
          </div>
          <div className="mt-2 font-mono-num text-[36px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F] sm:text-[40px]">
            <AnimatedNumber value={iotAttentionPct} />%
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">{copy.kpi.attentionSub(meritBadges.length)}</p>
        </div>
      </section>

      {/* Interactive Before vs After (Zero-Burnout) SVG Comparison */}
      <ZeroBurnoutBeforeAfter languageMode={languageMode} />

      {/* Real-Time Cyber-Physical Data Packet Flow */}
      <CyberPhysicalPipeline
        languageMode={languageMode}
        boardAttentionPct={iotAttentionPct}
        avgTpack={avgTpack}
        meritPoolLabel={formatIdr(meritPoolIdr)}
        onNavigate={onNavigate}
      />

      {/* Dual-Layer Architecture */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6">
          <div>
            <p className="text-[16px] font-semibold text-[#31473E]">{copy.dualLayer.hygieneKicker}</p>
            <h2 className="mt-1 font-display text-[26px] font-semibold leading-[1.18] tracking-[-0.018em] text-[#1D1D1F]">
              {copy.dualLayer.hygieneTitle}
            </h2>
            <p className="mt-1.5 text-[17.5px] leading-relaxed text-[#424245]">{copy.dualLayer.hygieneDesc}</p>
            <div className="mt-4 grid grid-cols-3 divide-x divide-black/[0.08] rounded-xl bg-[#F5F5F7] p-4">
              {allocations.map((cat) => {
                const shortLabel =
                  cat.id === 'connectivity'
                    ? 'Kuota Internet'
                    : cat.id === 'software'
                    ? 'Materi Belajar'
                    : 'Alat Mengajar';
                return (
                  <div key={cat.id} className="px-3 first:pl-0 last:pr-0">
                    <div className="text-[15.5px] font-medium leading-snug text-[#6E6E73]">{shortLabel}</div>
                    <div className="mt-1 font-mono-num text-[18px] font-semibold text-[#1D1D1F]">
                      {formatIdr(cat.allocated)}
                    </div>
                    <div className="mt-0.5 text-[15px] font-semibold text-[#31473E]">
                      Sisa {formatIdr(cat.allocated - cat.spent)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[16px] font-medium text-[#6E6E73] tabular-nums">
              Terpakai {Math.round((totalKhdSpent / totalKhdAllocated) * 100)}% dari {formatIdr(totalKhdAllocated)}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('wallet-merit')}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full bg-[#31473E] px-5 py-2.5 text-[16.5px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
            >
              {copy.dualLayer.hygieneCta}
              <ArrowRight className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6">
          <div>
            <p className="text-[16px] font-semibold text-[#7A5E25]">{copy.dualLayer.motivatorKicker}</p>
            <h2 className="mt-1 font-display text-[26px] font-semibold leading-[1.18] tracking-[-0.018em] text-[#1D1D1F]">
              {copy.dualLayer.motivatorTitle}
            </h2>
            <p className="mt-1.5 text-[17.5px] leading-relaxed text-[#424245]">{copy.dualLayer.motivatorDesc}</p>
            <div className="mt-4 space-y-3 rounded-xl bg-[#F5F5F7] p-4">
              <div className="flex items-center justify-between text-[17px]">
                <div className="font-medium text-[#6E6E73]">{copy.dualLayer.tierLabel}</div>
                <div className="font-semibold text-[#1D1D1F]">{tier.currentTier}</div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/[0.08]">
                <div
                  className="h-full rounded-full bg-[#9A793A] transition-all duration-300"
                  style={{ width: `${Math.min(100, avgTpack)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[15.5px] text-[#6E6E73]">
                <div>{copy.dualLayer.thresholdLabel}</div>
                <div className="tabular-nums font-semibold text-[#1D1D1F]">
                  {tier.pointsToNext > 0
                    ? `+${tier.pointsToNext} poin menuju ${tier.nextTier}`
                    : tier.nextTier}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[16px] font-semibold text-[#7A5E25]">
              {meritClaimed
                ? 'Bonus bulan ini telah dicairkan'
                : `Siap dicairkan: ${formatIdr(meritPoolIdr)}`}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#31473E] bg-transparent px-5 py-2.5 text-[16.5px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap"
            >
              {copy.dualLayer.motivatorCta}
              <ArrowRight className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Trajectory Chart */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">{copy.trajectory.title}</h2>
            <p className="mt-0.5 text-[17px] text-[#6E6E73]">{copy.trajectory.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[16px]">
            <div className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
              <div className="h-3 w-3 rounded-full bg-[#31473E]" />
              {copy.trajectory.scoreLegend} ({activePoint.month}: {activePoint.tpackScore}%)
            </div>
            <div className="inline-flex items-center gap-2 font-medium text-[#424245]">
              <div className="h-3 w-3 rounded-full bg-[#9A793A]" />
              {copy.trajectory.adminLegend} ({activePoint.manualAdminHours} jam/mgg)
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between gap-2.5 lg:col-span-4">
            <div className="flex flex-1 items-center justify-between rounded-xl bg-[#F5F5F7] px-4 py-3 text-[17px]">
              <div className="font-medium text-[#424245]">{copy.trajectory.portfolioLabel}</div>
              <div className="font-mono-num text-[19px] font-semibold text-[#1D1D1F]">{portfolios.length} Dokumen</div>
            </div>
            <div className="flex flex-1 items-center justify-between rounded-xl bg-[#F5F5F7] px-4 py-3 text-[17px]">
              <div className="font-medium text-[#424245]">{copy.trajectory.moduleLabel}</div>
              <div className="font-mono-num text-[19px] font-semibold text-[#31473E]">{completedModulesCount}/5 Selesai</div>
            </div>
            <div className="flex flex-1 items-center justify-between rounded-xl bg-[#FAF6EC] px-4 py-3 text-[17px]">
              <div className="font-medium text-[#424245]">{copy.trajectory.efficiencyLabel}</div>
              <div className="font-mono-num text-[19px] font-semibold text-[#7A5E25]">-82% Waktu</div>
            </div>
          </div>

          <div className="flex items-center rounded-xl bg-[#F5F5F7]/60 p-3 lg:col-span-8">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-56 w-full overflow-visible"
              role="img"
              aria-label="Grafik perkembangan nilai mengajar dan pengurangan jam kerja admin 6 bulan terakhir"
            >
              {[0, 25, 50, 75, 100].map((val) => {
                const y = padY + plotH - (val / 100) * plotH;
                return (
                  <g key={val}>
                    <line x1={padX} y1={y} x2={chartW - padX} y2={y} stroke="rgba(29,29,31,0.08)" strokeDasharray="3 3" />
                    <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-[#6E6E73] text-[14px] font-mono-num">
                      {val}
                    </text>
                  </g>
                );
              })}
              <polyline fill="none" stroke="#31473E" strokeWidth="3.2" points={tpackPoints} />
              <polyline fill="none" stroke="#9A793A" strokeWidth="2.8" strokeDasharray="5 4" points={adminHoursPoints} />
              {SIX_MONTH_TRAJECTORY.map((d, i) => {
                const x = padX + (i / (SIX_MONTH_TRAJECTORY.length - 1)) * plotW;
                const yTpack = padY + plotH - (d.tpackScore / 100) * plotH;
                const isSelected = i === hoveredMonthIdx;
                return (
                  <g key={d.month}>
                    <circle
                      cx={x}
                      cy={yTpack}
                      r={isSelected ? 6.5 : 5}
                      fill={isSelected ? '#9A793A' : '#31473E'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredMonthIdx(i)}
                      onClick={() => setHoveredMonthIdx(i)}
                    />
                    <text x={x} y={chartH - 2} textAnchor="middle" className="fill-[#424245] text-[14.5px] font-medium">
                      {d.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column: Audit Ledger Preview + Hexahelix */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-7 lg:p-6">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] pb-4">
              <div>
                <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">{copy.ledgerPreview.title}</h2>
                <p className="mt-0.5 text-[17px] text-[#6E6E73]">{copy.ledgerPreview.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ledger')}
                className="rounded-full border border-[#31473E] bg-transparent px-4 py-2 text-[15.5px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap"
              >
                {copy.ledgerPreview.allBtn}
              </button>
            </div>

            <div className="mt-4 divide-y divide-black/[0.08]">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[17.5px] font-semibold text-[#1D1D1F]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#31473E]" aria-hidden="true" />
                      <div className="truncate">{tx.description}</div>
                    </div>
                    <p className="mt-0.5 text-[15.5px] font-medium text-[#6E6E73] font-mono-num">
                      {tx.id} - Block #{tx.blockNumber} - {tx.timestamp}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono-num text-[18px] font-semibold text-[#1D1D1F]">
                      +{formatIdr(tx.amountIdr)}
                    </div>
                    <div className="text-[15px] font-semibold text-[#7A5E25]">
                      {languageMode === 'pelosok' ? 'Sah & Utuh' : tx.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#F5F5F7] px-4 py-3.5 text-[16px] text-[#424245]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
            <p>{copy.ledgerPreview.pdpNote}</p>
          </div>
        </div>

        <div
          data-testid="hexahelix-panel"
          data-hexa-cycling={String(isHexaCyclePlaying)}
          data-hexa-selected={selectedHexaId}
          className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-5 lg:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-4">
            <div>
              <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">{copy.hexahelix.title}</h2>
              <p className="mt-0.5 text-[17px] text-[#6E6E73]">{copy.hexahelix.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsHexaCyclePlaying((p) => !p)}
              aria-pressed={isHexaCyclePlaying}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15.5px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
            >
              {isHexaCyclePlaying ? (
                <>
                  <Pause className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
                  {copy.hexahelix.pauseBtn}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
                  {copy.hexahelix.playBtn}
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex flex-col items-center">
            <svg viewBox="0 0 368 278" className="h-60 w-full max-w-[380px]" role="img" aria-label="Diagram interaktif Hexahelix">
              <polygon
                points="184,34 298,88 298,190 184,244 70,190 70,88"
                fill="none"
                stroke={isHexaCyclePlaying ? '#9A793A' : '#D2D2D7'}
                strokeWidth={isHexaCyclePlaying ? 2 : 1.2}
                className={isHexaCyclePlaying ? 'animate-dash-flow' : ''}
              />

              {HEXAHELIX_NODES.map((node) => {
                const pos = hexPositions[node.id];
                const isSelected = selectedHexaId === node.id;
                return (
                  <g key={`line-${node.id}`}>
                    <line
                      x1={184}
                      y1={139}
                      x2={pos.x}
                      y2={pos.y}
                      stroke={isSelected ? '#31473E' : '#D2D2D7'}
                      strokeWidth={isSelected ? 2.5 : 1.4}
                      className={isSelected && isHexaCyclePlaying ? 'animate-dash-flow' : ''}
                    />
                  </g>
                );
              })}

              <circle cx="184" cy="139" r="38" fill="#31473E" stroke="#B39150" strokeWidth="1.5" />
              <text x="184" y="135" textAnchor="middle" className="fill-white text-[13.5px] font-bold">
                EDUSYNC
              </text>
              <text x="184" y="153" textAnchor="middle" className="fill-[#E3C992] text-[12.5px] font-semibold">
                {languageMode === 'pelosok' ? '6 PIHAK' : 'HCMM'}
              </text>

              {HEXAHELIX_NODES.map((node) => {
                const pos = hexPositions[node.id];
                const isSelected = selectedHexaId === node.id;
                return (
                  <g
                    key={node.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setIsHexaCyclePlaying(false);
                      setSelectedHexaId(node.id);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Lihat peran ${node.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsHexaCyclePlaying(false);
                        setSelectedHexaId(node.id);
                      }
                    }}
                  >
                    {isSelected && isHexaCyclePlaying && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={26}
                        fill="none"
                        stroke="#9A793A"
                        strokeWidth={2}
                        className="animate-beacon-ring"
                      />
                    )}
                    <rect
                      x={pos.x - 68}
                      y={pos.y - 21}
                      width="136"
                      height="42"
                      rx="10"
                      fill={isSelected ? '#31473E' : '#FFFFFF'}
                      stroke={isSelected ? '#B39150' : '#D2D2D7'}
                      strokeWidth="1.4"
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 5}
                      textAnchor="middle"
                      className={`text-[14.5px] font-semibold ${isSelected ? 'fill-white' : 'fill-[#1D1D1F]'}`}
                    >
                      {node.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-2 w-full rounded-xl bg-[#F5F5F7] p-4">
              <div className="text-[17px] font-semibold text-[#1D1D1F]">{activeHexa.label}</div>
              <div className="mt-0.5 text-[16px] font-semibold text-[#31473E]">{activeHexa.roleTitle}</div>
              <p className="mt-1.5 text-[16px] leading-relaxed text-[#424245]">{activeHexa.contribution}</p>
              <div className="mt-2 font-mono-num text-[15px] font-semibold text-[#7A5E25]">{activeHexa.metrics}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
