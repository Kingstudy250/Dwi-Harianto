import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FileBadge2,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  KhdCategoryAllocation,
  MeritBadge,
  PoaCertificateData,
  PortfolioItem,
  TeacherProfile,
} from '../types/edusync';
import {
  evaluateMeritSmartContract,
  formatIdr,
  getMeritTier,
} from '../utils/edusyncEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { PoaCertificateModal } from './PoaCertificateModal';
import { SmartContractSwitchVisualizer } from './SmartContractSwitchVisualizer';
import { CareerMedalShowcase } from './CareerMedalShowcase';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';

interface WalletMeritViewProps {
  languageMode: LanguageMode;
  profile: TeacherProfile;
  allocations: KhdCategoryAllocation[];
  portfolios: PortfolioItem[];
  meritPoolIdr: number;
  meritClaimed: boolean;
  meritBadges: MeritBadge[];
  completedModulesCount: number;
  onClaimMerit: () => void;
  onExecuteRestrictedSpending: (params: {
    merchantName: string;
    merchantCategory: 'connectivity' | 'software' | 'hardware' | 'non-education';
    amountIdr: number;
  }) => { allowed: boolean; reason: string };
}

const MERCHANT_OPTIONS: {
  id: string;
  name: string;
  category: 'connectivity' | 'software' | 'hardware' | 'non-education';
  defaultAmount: number;
}[] = [
  {
    id: 'm-kuota',
    name: 'Paket Data Kemendikdasmen 50 GB',
    category: 'connectivity',
    defaultAmount: 50000,
  },
  {
    id: 'm-perangkat',
    name: 'Cicilan Stylus & Tablet Ajar SD',
    category: 'hardware',
    defaultAmount: 75000,
  },
  {
    id: 'm-nonedu',
    name: 'Voucher Belanja Hiburan & Game',
    category: 'non-education',
    defaultAmount: 50000,
  },
];

export const WalletMeritView: React.FC<WalletMeritViewProps> = ({
  languageMode,
  profile,
  allocations,
  portfolios,
  meritPoolIdr,
  meritClaimed,
  meritBadges,
  completedModulesCount,
  onClaimMerit,
  onExecuteRestrictedSpending,
}) => {
  const [selectedMerchantId, setSelectedMerchantId] = useState(MERCHANT_OPTIONS[0].id);
  const [spendAmount, setSpendAmount] = useState<string>(String(MERCHANT_OPTIONS[0].defaultAmount));
  const [spendFeedback, setSpendFeedback] = useState<{ allowed: boolean; reason: string } | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<PoaCertificateData | null>(null);
  const copy = getAppCopy(languageMode).wallet;

  const totalAllocated = allocations.reduce((s, a) => s + a.allocated, 0);
  const totalSpent = allocations.reduce((s, a) => s + a.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;

  const approvedPortfolios = portfolios.filter((p) => p.assessorStatus === 'Disetujui Asesor');
  const highestApprovedScore =
    approvedPortfolios.length > 0
      ? Math.max(...approvedPortfolios.map((p) => p.assessorVerifiedScore ?? p.aiRecommendedScore))
      : 0;

  const avgTpack =
    portfolios.length > 0
      ? Math.round(
          portfolios.reduce((s, p) => s + (p.assessorVerifiedScore ?? p.aiRecommendedScore), 0) /
            portfolios.length
        )
      : 88;
  const tier = getMeritTier(avgTpack, completedModulesCount);

  const contractCheck = evaluateMeritSmartContract({
    dapodikActive: profile.dapodikActive,
    tpackScore: highestApprovedScore,
    assessorApproved: approvedPortfolios.length > 0,
    poolLiquidityAvailable: true,
  });

  const handleSpendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const merchant = MERCHANT_OPTIONS.find((m) => m.id === selectedMerchantId) ?? MERCHANT_OPTIONS[0];
    const parsedAmount = Number(spendAmount);
    const outcome = onExecuteRestrictedSpending({
      merchantName: merchant.name,
      merchantCategory: merchant.category,
      amountIdr: parsedAmount,
    });
    setSpendFeedback(outcome);
  };

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium tracking-[0.01em] text-[#6E6E73]">{copy.allocatedLabel}</div>
          <div className="mt-2 font-mono-num text-[36px] sm:text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            <AnimatedNumber value={totalAllocated} formatter={(v) => formatIdr(Math.round(v))} />
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#31473E]">{copy.allocatedSub}</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium tracking-[0.01em] text-[#7A5E25]">{copy.spentLabel}</div>
          <div className="mt-2 font-mono-num text-[36px] sm:text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            <AnimatedNumber value={totalSpent} formatter={(v) => formatIdr(Math.round(v))} />
          </div>
          <p className="mt-2.5 text-[16.5px] text-[#424245]">
            {Math.round((totalSpent / totalAllocated) * 100)}% terpakai sesuai kebutuhan mengajar
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium tracking-[0.01em] text-[#6E6E73]">{copy.remainingLabel}</div>
          <div className="mt-2 font-mono-num text-[36px] sm:text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            <AnimatedNumber value={totalRemaining} formatter={(v) => formatIdr(Math.round(v))} />
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#7A5E25]">{copy.remainingSub}</p>
        </div>
      </section>

      {/* Smart Contract IF-THEN State Machine & Multi-Channel Switch */}
      <SmartContractSwitchVisualizer
        dapodikActive={profile.dapodikActive}
        highestScore={highestApprovedScore}
        approvedCount={approvedPortfolios.length}
        meritClaimed={meritClaimed}
        spendFeedback={spendFeedback}
      />

      {/* Merit-Based Professional Recognition & Smart Contract Executor */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">{copy.meritKicker}</div>
              <h1 className="mt-1 font-display text-[28px] sm:text-[31px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                {copy.meritTitlePrefix}: {tier.currentTier}
              </h1>
            </div>
            <div className="font-mono-num text-[18px] font-semibold text-[#31473E]">
              Skor Mengajar: <AnimatedNumber value={avgTpack} />/100
            </div>
          </div>

          {/* Tiered SVG Career Medal Showcase */}
          <CareerMedalShowcase currentTier={tier.currentTier} languageMode={languageMode} />

          {/* Blockchain Merit Badges */}
          <div className="mt-5 space-y-3">
            <h2 className="font-display text-[22px] font-semibold tracking-[-0.014em] text-[#1D1D1F]">
              {copy.badgesTitle(meritBadges.length)}
            </h2>
            <div className="divide-y divide-black/[0.08] rounded-xl bg-[#F5F5F7]">
              {meritBadges.map((badge) => (
                <div key={badge.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[18px] font-semibold text-[#1D1D1F]">
                      <Award className="h-5 w-5 shrink-0 text-[#7A5E25]" aria-hidden="true" />
                      <div className="truncate">{badge.title}</div>
                    </div>
                    <p className="text-[16.5px] text-[#424245]">{badge.criteria}</p>
                    <div className="truncate font-mono-num text-[15px] text-[#6E6E73]">
                      {badge.lptkEndorser} - {badge.credentialHash}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <div className="font-mono-num text-[16px] font-semibold text-[#31473E]">
                      +{badge.points} Poin Merit
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCertificate({
                          id: badge.id,
                          title: badge.title,
                          subtitle: badge.criteria,
                          recipientName: profile.name,
                          schoolName: `${profile.school} - ${profile.region}`,
                          issuedAt: badge.issuedAt,
                          blockNumber: 48190 + badge.points,
                          txHash: badge.credentialHash,
                          validators: ['Kemendikdasmen', 'Akademisi LPTK', 'Kemenkeu', 'Bank/PSP'],
                          smartContractRule: 'IF tpack_score >= 75 AND hitl_lptk == VERIFIED THEN ISSUE_MERIT_BADGE',
                          amountLabel: `+${badge.points} Poin Merit`,
                          statusLabel: 'Tersertifikasi PoA',
                          logoUrl: profile.logoUrl,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
                    >
                      <FileBadge2 className="h-4.5 w-4.5 text-[#E3C992]" aria-hidden="true" />
                      Lihat Sertifikat Digital PoA
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Smart Contract IF-THEN Executor */}
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-5">
          <div>
            <div className="text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">{copy.executorKicker}</div>
            <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.executorTitle}
            </h2>
            <p className="mt-1.5 text-[17px] leading-relaxed text-[#424245]">
              {copy.executorDesc}
            </p>

            <div className="mt-4 space-y-3 rounded-xl bg-[#F5F5F7] p-4 text-[16.5px]">
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5">
                <div className="font-medium text-[#424245]">1. Status Aktif Dapodik &amp; NUPTK</div>
                <div className="font-semibold text-[#1D1D1F]">
                  {profile.dapodikActive ? 'Terverifikasi' : 'Belum Aktif'}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5">
                <div className="font-medium text-[#424245]">2. Skor TPACK Tertinggi (≥ 75)</div>
                <div className="font-mono-num font-semibold text-[#1D1D1F]">
                  {highestApprovedScore} / 100
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5">
                <div className="font-medium text-[#424245]">3. Validasi Human-in-the-Loop LPTK</div>
                <div className="font-semibold text-[#1D1D1F]">
                  {approvedPortfolios.length} Disetujui
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium text-[#424245]">4. Likuiditas Pool CSR/APBN</div>
                <div className="font-semibold text-[#31473E]">Tersedia</div>
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-black/[0.08] pt-4">
              <div className="text-[16px] font-medium text-[#6E6E73]">Nominal Koin Insentif</div>
              <div className="font-mono-num text-[34px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                <AnimatedNumber value={meritPoolIdr} formatter={(v) => formatIdr(Math.round(v))} />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {meritClaimed ? (
              <div className="flex items-center justify-center gap-2 rounded-full bg-[#F5F5F7] px-5 py-3 text-[16.5px] font-semibold text-[#31473E]">
                <CheckCircle2 className="h-5 w-5 text-[#31473E]" aria-hidden="true" />
                {copy.executorDone}
              </div>
            ) : (
              <button
                type="button"
                disabled={!contractCheck.approved}
                onClick={onClaimMerit}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#31473E] px-5 py-3 text-[16.5px] font-semibold text-white transition-colors hover:bg-[#24372F] disabled:cursor-not-allowed disabled:bg-[#8FA197]"
              >
                <Wallet className="h-5 w-5 text-[#E3C992]" aria-hidden="true" />
                {copy.executorBtn}
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setActiveCertificate({
                  id: 'CERT-MERIT-2026-B',
                  title: `Rekognisi Merit ${tier.currentTier}`,
                  subtitle: `Validasi TPACK Tertinggi ${highestApprovedScore}/100 - ${approvedPortfolios.length} Portofolio LPTK`,
                  recipientName: profile.name,
                  schoolName: `${profile.school} - ${profile.region}`,
                  issuedAt: '24 Okt 2026',
                  blockNumber: 48291,
                  txHash: approvedPortfolios[0]?.blockchainHash ?? '0x9a3f8c21d04b7e12',
                  validators: ['Kemendikdasmen', 'Akademisi LPTK', 'Kemenkeu', 'Bank/PSP'],
                  smartContractRule: 'IF tpack_score >= 75 AND hitl_approved == true THEN DISBURSE_MERIT',
                  amountLabel: formatIdr(meritPoolIdr),
                  statusLabel: meritClaimed ? 'Sudah Dicairkan PoA' : 'Siap Dicairkan PoA',
                  logoUrl: profile.logoUrl,
                })
              }
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#31473E] bg-transparent px-5 py-3 text-[16.5px] font-semibold text-[#31473E] transition-colors hover:bg-[#31473E]/5"
            >
              <FileBadge2 className="h-5 w-5 text-[#7A5E25]" aria-hidden="true" />
              Lihat Sertifikat Digital PoA
            </button>
          </div>
        </div>
      </section>

      {/* KHD Category Breakdown + Restricted Spending Simulator */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-7">
          <div>
            <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.khdBreakdownTitle}
            </h2>
            <p className="mt-1 text-[17px] text-[#6E6E73]">{copy.khdBreakdownSub}</p>
          </div>

          <div className="mt-5 space-y-4">
            {allocations.map((cat) => {
              const pct = Math.min(100, Math.round((cat.spent / cat.allocated) * 100));
              const remaining = cat.allocated - cat.spent;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[18px] font-semibold text-[#1D1D1F]">{cat.label}</div>
                    <div className="font-mono-num text-[15.5px] font-semibold text-[#31473E]">
                      Terpakai {formatIdr(cat.spent)} / {formatIdr(cat.allocated)} (Sisa {formatIdr(remaining)})
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8E8ED]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 95 ? 'bg-[#9A793A]' : 'bg-[#31473E]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[16px] text-[#6E6E73]">{cat.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-5 lg:p-6 text-[#1D1D1F] lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">
              <Lock className="h-4.5 w-4.5 text-[#7A5E25]" aria-hidden="true" />
              {copy.restrictedKicker}
            </div>
            <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.restrictedTitle}
            </h2>
            <p className="mt-1 text-[17px] leading-relaxed text-[#424245]">{copy.restrictedSub}</p>
          </div>

          <form onSubmit={handleSpendSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="merchant-select" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Pilih Merchant
              </label>
              <select
                id="merchant-select"
                value={selectedMerchantId}
                onChange={(e) => {
                  const m = MERCHANT_OPTIONS.find((opt) => opt.id === e.target.value);
                  setSelectedMerchantId(e.target.value);
                  if (m) setSpendAmount(String(m.defaultAmount));
                  setSpendFeedback(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:outline-none"
              >
                {MERCHANT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="spend-amount" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Nominal Transaksi (IDR)
              </label>
              <input
                id="spend-amount"
                type="number"
                min={1000}
                step={1000}
                value={spendAmount}
                onChange={(e) => setSpendAmount(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 font-mono-num text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:outline-none"
              />
            </div>

            {spendFeedback && (
              <div
                role="status"
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-[16px] ${
                  spendFeedback.allowed
                    ? 'border-[#31473E]/25 bg-white font-semibold text-[#1D1D1F]'
                    : 'border-red-200 bg-[#FEF2F2] font-medium text-[#991B1B]'
                }`}
              >
                {spendFeedback.allowed ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
                )}
                <div>{spendFeedback.reason}</div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#31473E] px-5 py-3 text-[16.5px] font-semibold text-white transition-colors hover:bg-[#24372F]"
            >
              {copy.restrictedBtn}
            </button>
          </form>
        </div>
      </section>

      <PoaCertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
};
