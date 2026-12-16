import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Compass, Languages, Menu, Search, X } from 'lucide-react';
import {
  BlockchainTransaction,
  IoTSensorSnapshot,
  KhdCategoryAllocation,
  MeritBadge,
  NavSection,
  NotificationPrefs,
  PedagogyModule,
  PortfolioItem,
  SchoolCondition,
  TeacherProfile,
} from './types/edusync';
import { LanguageMode, getAppCopy } from './utils/languageTerms';
import { TOUR_PILLAR_STEPS, getNextTourStepIndex } from './utils/tourPillars';
import {
  CLASSROOM_PRESETS,
  INITIAL_KHD_ALLOCATIONS,
  INITIAL_MERIT_BADGES,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_PEDAGOGY_MODULES,
  INITIAL_PORTFOLIOS,
  INITIAL_TEACHER_PROFILE,
  INITIAL_TRANSACTIONS,
  TEACHER_AVATAR_URL,
} from './data/seedData';
import {
  generateDeterministicHash,
  validateRestrictedSpending,
} from './utils/edusyncEngine';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { SmartClassroomView } from './components/SmartClassroomView';
import { AssessmentView } from './components/AssessmentView';
import { WalletMeritView } from './components/WalletMeritView';
import { BigDataView } from './components/BigDataView';
import { PedagogyView } from './components/PedagogyView';
import { LedgerView } from './components/LedgerView';
import { SettingsView } from './components/SettingsView';
import { BrandLogo, DEFAULT_BRAND_LOGO_URL } from './components/BrandLogo';

const STORAGE_KEY = 'nusantara_edusync_state_v1';

function getNextTxId(existing: BlockchainTransaction[]): string {
  const maxNum = existing.reduce((max, tx) => {
    const match = tx.id.match(/TRX-2026-(\d+)/);
    const num = match ? Number(match[1]) : 928;
    return Math.max(max, num);
  }, 928);
  return `TRX-2026-${String(maxNum + 1).padStart(4, '0')}`;
}

interface PersistedState {
  profile: TeacherProfile;
  prefs: NotificationPrefs;
  allocations: KhdCategoryAllocation[];
  portfolios: PortfolioItem[];
  meritPoolIdr: number;
  meritClaimed: boolean;
  meritBadges: MeritBadge[];
  transactions: BlockchainTransaction[];
  modules: PedagogyModule[];
  classroomPhotoUrl?: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.profile && Array.isArray(parsed.portfolios)) {
        return {
          profile: parsed.profile,
          prefs: parsed.prefs ?? INITIAL_NOTIFICATION_PREFS,
          allocations: parsed.allocations ?? INITIAL_KHD_ALLOCATIONS,
          portfolios: parsed.portfolios,
          meritPoolIdr: parsed.meritPoolIdr ?? 350000,
          meritClaimed: parsed.meritClaimed ?? false,
          meritBadges: parsed.meritBadges ?? INITIAL_MERIT_BADGES,
          transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
          modules: parsed.modules ?? INITIAL_PEDAGOGY_MODULES,
          classroomPhotoUrl: parsed.classroomPhotoUrl,
        };
      }
    }
  } catch {
    // Fall back to clean seed state if localStorage is unavailable or malformed
  }
  return {
    profile: INITIAL_TEACHER_PROFILE,
    prefs: INITIAL_NOTIFICATION_PREFS,
    allocations: INITIAL_KHD_ALLOCATIONS,
    portfolios: INITIAL_PORTFOLIOS,
    meritPoolIdr: 350000,
    meritClaimed: false,
    meritBadges: INITIAL_MERIT_BADGES,
    transactions: INITIAL_TRANSACTIONS,
    modules: INITIAL_PEDAGOGY_MODULES,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [languageMode, setLanguageMode] = useState<LanguageMode>('pelosok');
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  const copy = useMemo(() => getAppCopy(languageMode), [languageMode]);

  const [profile, setProfile] = useState<TeacherProfile>(initial.profile);
  const [prefs, setPrefs] = useState<NotificationPrefs>(initial.prefs);
  const [allocations, setAllocations] = useState<KhdCategoryAllocation[]>(initial.allocations);
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(initial.portfolios);
  const [meritPoolIdr, setMeritPoolIdr] = useState<number>(initial.meritPoolIdr);
  const [meritClaimed, setMeritClaimed] = useState<boolean>(initial.meritClaimed);
  const [meritBadges] = useState<MeritBadge[]>(initial.meritBadges);
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>(initial.transactions);
  const [modules, setModules] = useState<PedagogyModule[]>(initial.modules);

  const [prefillDraft, setPrefillDraft] = useState<{
    title: string;
    subject: string;
    summary: string;
    includeIoTCapture: boolean;
  } | null>(null);

  const defaultPreset = CLASSROOM_PRESETS[0];
  const [iotSnapshot, setIotSnapshot] = useState<IoTSensorSnapshot>({
    classroomId: 'Ruang IV-B - SDN 02 Nusantara Merdeka',
    activePresetId: defaultPreset.id,
    schoolCondition: 'pelosok-3t',
    isLiveStreaming: false,
    studentAttendance: defaultPreset.studentAttendance,
    studentCapacity: 28,
    studentTalkRatioPct: defaultPreset.studentTalkRatioPct,
    visualAttentionPct: defaultPreset.visualAttentionPct,
    boardInteractionsCount: defaultPreset.boardInteractionsCount,
    ambientTempC: defaultPreset.ambientTempC,
    illuminanceLux: defaultPreset.illuminanceLux,
    co2Ppm: defaultPreset.co2Ppm,
    edgePrivacyMaskActive: true,
    capturedEvents: defaultPreset.events,
    classroomPhotoUrl: initial.classroomPhotoUrl,
  });

  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        prefs,
        allocations,
        portfolios,
        meritPoolIdr,
        meritClaimed,
        meritBadges,
        transactions,
        modules,
        classroomPhotoUrl: iotSnapshot.classroomPhotoUrl,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    profile,
    prefs,
    allocations,
    portfolios,
    meritPoolIdr,
    meritClaimed,
    meritBadges,
    transactions,
    modules,
    iotSnapshot.classroomPhotoUrl,
  ]);

  useEffect(() => {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) return;
    iconLink.type = profile.logoUrl ? 'image/jpeg' : 'image/png';
    iconLink.href = profile.logoUrl || DEFAULT_BRAND_LOGO_URL;
  }, [profile.logoUrl]);

  const activeTourStep = TOUR_PILLAR_STEPS[tourStepIndex];

  const handleStartTour = () => {
    setTourStepIndex(0);
    setTourOpen(true);
    setActiveSection(TOUR_PILLAR_STEPS[0].section);
  };

  const handleJumpTourStep = (nextIdx: number) => {
    setTourStepIndex(nextIdx);
    setActiveSection(TOUR_PILLAR_STEPS[nextIdx].section);
  };

  const handleStepTour = (direction: 'next' | 'prev') => {
    const nextIdx = getNextTourStepIndex(tourStepIndex, direction);
    handleJumpTourStep(nextIdx);
  };

  const handleSyncTelemetryTick = (sample: {
    visualAttentionPct: number;
    studentTalkRatioPct: number;
    boardInteractionsDelta: number;
    ambientTempC: number;
    co2Ppm: number;
    illuminanceLux: number;
  }) => {
    setIotSnapshot((prev) => ({
      ...prev,
      boardInteractionsCount: prev.boardInteractionsCount + sample.boardInteractionsDelta,
      visualAttentionPct: sample.visualAttentionPct,
      studentTalkRatioPct: sample.studentTalkRatioPct,
      ambientTempC: sample.ambientTempC,
      co2Ppm: sample.co2Ppm,
      illuminanceLux: sample.illuminanceLux,
    }));
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = CLASSROOM_PRESETS.find((p) => p.id === presetId) ?? CLASSROOM_PRESETS[0];
    setIotSnapshot((prev) => ({
      ...prev,
      activePresetId: preset.id,
      studentAttendance: preset.studentAttendance,
      studentTalkRatioPct: preset.studentTalkRatioPct,
      visualAttentionPct: preset.visualAttentionPct,
      boardInteractionsCount: preset.boardInteractionsCount,
      ambientTempC: preset.ambientTempC,
      illuminanceLux: preset.illuminanceLux,
      co2Ppm: preset.co2Ppm,
      capturedEvents: preset.events,
    }));
  };

  const handleSelectSchoolCondition = (schoolCondition: SchoolCondition) => {
    setIotSnapshot((prev) => ({
      ...prev,
      schoolCondition,
    }));
  };

  const handleUpdateClassroomPhoto = (classroomPhotoUrl: string | undefined) => {
    setIotSnapshot((prev) => ({
      ...prev,
      classroomPhotoUrl,
    }));
  };

  const handleSendIoTCaptureToAssessment = () => {
    const preset = CLASSROOM_PRESETS.find((p) => p.id === iotSnapshot.activePresetId) ?? CLASSROOM_PRESETS[0];
    setPrefillDraft({
      title: `Bukti Otomatis IoT: ${preset.label}`,
      subject: preset.subject,
      summary: `Sesi Smart Classroom (${preset.phase}) dengan ${iotSnapshot.boardInteractionsCount} interaksi papan pintar, rasio dialog siswa ${iotSnapshot.studentTalkRatioPct}%, atensi kelas ${iotSnapshot.visualAttentionPct}%, serta instrumen asesmen formatif numerasi/literasi.`,
      includeIoTCapture: true,
    });
    setActiveSection('assessment');
  };

  const handleAddPortfolio = (item: PortfolioItem) => {
    setPortfolios((prev) => [item, ...prev]);
    setTransactions((prev) => {
      const nextBlock = (prev[0]?.blockNumber ?? 48291) + 1;
      const newTx: BlockchainTransaction = {
        id: getNextTxId(prev),
        blockNumber: nextBlock,
        timestamp: 'Baru saja',
        category: 'Credential Anchor',
        description: `Jangkar Hash Evaluasi AI TPACK: ${item.title.slice(0, 42)}`,
        amountIdr: 0,
        status: 'Terverifikasi PoA',
        txHash: item.blockchainHash,
        validators: ['Kemendikdasmen', 'Akademisi LPTK'],
        smartContractRule: 'IF privacy_consent == true THEN ANCHOR_PORTFOLIO_HASH',
      };
      return [newTx, ...prev];
    });
  };

  const handleSubmitAppeal = (portfolioId: string, reason: string) => {
    setPortfolios((prev) =>
      prev.map((p) =>
        p.id === portfolioId
          ? {
              ...p,
              assessorStatus: 'Banding Diajukan',
              appealReason: reason,
            }
          : p
      )
    );
  };

  const handleClaimMerit = () => {
    if (meritClaimed) return;
    setMeritClaimed(true);
    setTransactions((prev) => {
      const nextBlock = (prev[0]?.blockNumber ?? 48291) + 1;
      const txId = getNextTxId(prev);
      const newTx: BlockchainTransaction = {
        id: txId,
        blockNumber: nextBlock,
        timestamp: 'Baru saja',
        category: 'Merit Smart Contract',
        description: 'Pencairan Koin Insentif Merit ke Rekening Rupiah (Bank/PSP)',
        amountIdr: meritPoolIdr,
        status: 'Terverifikasi PoA',
        txHash: generateDeterministicHash(`${txId}-${meritPoolIdr}-${Date.now()}`),
        validators: ['Kemendikdasmen', 'Kemenkeu', 'Bank/PSP', 'Asesor LPTK'],
        smartContractRule: 'IF tpack_score >= 75 AND hitl_approved == true THEN DISBURSE_MERIT',
      };
      return [newTx, ...prev];
    });
  };

  const handleExecuteRestrictedSpending = (params: {
    merchantName: string;
    merchantCategory: 'connectivity' | 'software' | 'hardware' | 'non-education';
    amountIdr: number;
  }) => {
    const result = validateRestrictedSpending(params, allocations);
    if (result.allowed && result.updatedAllocations) {
      setAllocations(result.updatedAllocations);
      setTransactions((prev) => {
        const nextBlock = (prev[0]?.blockNumber ?? 48291) + 1;
        const txId = getNextTxId(prev);
        const newTx: BlockchainTransaction = {
          id: txId,
          blockNumber: nextBlock,
          timestamp: 'Baru saja',
          category: 'Restricted Spending',
          description: `${params.merchantName} (Auto-Release KHD)`,
          amountIdr: params.amountIdr,
          status: 'Terverifikasi PoA',
          txHash: generateDeterministicHash(`${txId}-${params.merchantName}-${Date.now()}`),
          validators: ['Kemendikdasmen', 'Bank/PSP', 'Akademisi LPTK'],
          smartContractRule: 'IF merchant IN whitelist_edukasi AND saldo_khd >= nominal THEN AUTO_RELEASE',
        };
        return [newTx, ...prev];
      });
    }
    return { allowed: result.allowed, reason: result.reason };
  };

  const handleCompleteModule = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, completed: true } : m))
    );
    setMeritPoolIdr((prev) => prev + 50000);
  };

  const completedModulesCount = modules.filter((m) => m.completed).length;

  // Quick search jump items across views
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const items: { label: string; category: string; target: NavSection }[] = [
      ...portfolios.map((p) => ({
        label: p.title,
        category: 'Portofolio TPACK',
        target: 'assessment' as NavSection,
      })),
      ...modules.map((m) => ({
        label: m.title,
        category: 'Modul Pedagogik SD',
        target: 'pedagogy' as NavSection,
      })),
      ...transactions.map((t) => ({
        label: `${t.id} - ${t.description}`,
        category: 'Audit Ledger PoA',
        target: 'ledger' as NavSection,
      })),
      { label: 'Smart Classroom IoT & Sensor Kelas', category: 'Navigasi', target: 'smart-classroom' },
      { label: 'Big Data Pedagogik & Audit Bias', category: 'Navigasi', target: 'big-data' },
      { label: 'Dompet KHD & Restricted Spending', category: 'Navigasi', target: 'wallet-merit' },
    ];
    return items.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 5);
  }, [globalQuery, portfolios, modules, transactions]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
        <Sidebar
          activeSection={activeSection}
          languageMode={languageMode}
          profile={profile}
          onSelectSection={setActiveSection}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
          {/* Top Workspace Header — Apple slim frosted bar */}
          <header className="sticky top-0 z-30 flex min-h-[56px] flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.08] bg-white/85 px-4 py-2 text-[#1D1D1F] backdrop-blur-md sm:flex-nowrap lg:gap-3 lg:px-6">
            <div className="flex min-w-0 items-center gap-3 xl:shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-full p-2 text-[#424245] hover:bg-[#F5F5F7] lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <BrandLogo logoUrl={profile.logoUrl} size="sm" alt="Logo NUSANTARA-EDUSYNC" />
              </div>
              <div className="hidden max-w-[200px] truncate text-[18px] font-semibold tracking-tight text-[#1D1D1F] sm:block xl:max-w-none xl:whitespace-nowrap">
                {copy.sectionTitles[activeSection]}
              </div>
            </div>

            <div className="relative order-3 basis-full min-w-0 sm:order-none sm:basis-auto sm:min-w-[100px] sm:max-w-[220px] xl:max-w-[260px] 2xl:max-w-sm sm:flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E6E73]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="w-full rounded-full border border-black/[0.08] bg-[#F5F5F7] py-2 pr-3.5 pl-10 text-[16px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute top-full right-0 left-0 z-40 mt-1.5 rounded-2xl border border-black/[0.08] bg-white p-1.5 shadow-xl">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.label}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveSection(res.target);
                        setGlobalQuery('');
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[16px] hover:bg-[#F5F5F7]"
                    >
                      <div className="truncate font-medium text-[#1D1D1F]">{res.label}</div>
                      <div className="shrink-0 text-[14.5px] font-semibold text-[#7A5E25]">{res.category}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="start-tour-btn"
                onClick={tourOpen ? () => setTourOpen(false) : handleStartTour}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[15.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tourOpen
                    ? 'border-[#9A793A] bg-[#9A793A] text-white'
                    : 'border-black/[0.1] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                }`}
              >
                <Compass className={`h-4 w-4 shrink-0 ${tourOpen ? 'text-white' : 'text-[#7A5E25]'}`} aria-hidden="true" />
                <div className="hidden 2xl:block">Tur 5 Pilar Ekosistem</div>
                <div className="2xl:hidden">Tur 5 Pilar</div>
              </button>

              <button
                type="button"
                data-testid="language-mode-toggle"
                aria-pressed={languageMode === 'juri'}
                onClick={() => setLanguageMode((prev) => (prev === 'pelosok' ? 'juri' : 'pelosok'))}
                title={
                  languageMode === 'pelosok'
                    ? 'Klik untuk beralih ke Bahasa: Istilah Esai / Juri'
                    : 'Klik untuk beralih ke Bahasa: Ramah Guru Pelosok'
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[15.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  languageMode === 'pelosok'
                    ? 'border-[#31473E] bg-[#31473E] text-white hover:bg-[#24372F]'
                    : 'border-[#31473E] bg-white text-[#31473E] hover:bg-[#31473E]/5'
                }`}
              >
                <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="hidden sm:block">{copy.activeLanguageBadge}</div>
                <div className="sm:hidden">{languageMode === 'pelosok' ? 'Pelosok' : 'Juri'}</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('settings')}
                aria-label={`Pengaturan akun ${profile.name}`}
                className="flex items-center gap-2.5 rounded-full p-1 text-left transition-colors hover:bg-[#F5F5F7] shrink-0"
              >
                <img
                  src={profile.avatarUrl || TEACHER_AVATAR_URL}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full border border-black/[0.08] object-cover object-center"
                />
                <div className="hidden pr-1.5 text-right xl:block">
                  <div className="max-w-[140px] truncate text-[15.5px] font-semibold text-[#1D1D1F] 2xl:max-w-[190px]">
                    {profile.name}
                  </div>
                  <div className="max-w-[140px] truncate text-[14px] text-[#6E6E73] 2xl:max-w-[190px]">
                    {profile.school}
                  </div>
                </div>
              </button>
            </div>
          </header>

          {/* Main Viewport */}
          <main className={`mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-5 lg:p-6 ${tourOpen ? 'pb-44' : ''}`}>
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'dashboard' && (
                  <DashboardView
                    languageMode={languageMode}
                    profile={profile}
                    allocations={allocations}
                    portfolios={portfolios}
                    meritPoolIdr={meritPoolIdr}
                    meritClaimed={meritClaimed}
                    meritBadges={meritBadges}
                    transactions={transactions}
                    completedModulesCount={completedModulesCount}
                    iotAttentionPct={iotSnapshot.visualAttentionPct}
                    onNavigate={setActiveSection}
                  />
                )}

                {activeSection === 'smart-classroom' && (
                  <SmartClassroomView
                    iotSnapshot={iotSnapshot}
                    languageMode={languageMode}
                    onSelectPreset={handleSelectPreset}
                    onSelectSchoolCondition={handleSelectSchoolCondition}
                    onToggleLive={() =>
                      setIotSnapshot((prev) => ({ ...prev, isLiveStreaming: !prev.isLiveStreaming }))
                    }
                    onSendCaptureToAssessment={handleSendIoTCaptureToAssessment}
                    onUpdateClassroomPhoto={handleUpdateClassroomPhoto}
                    onSyncTelemetryTick={handleSyncTelemetryTick}
                  />
                )}

                {activeSection === 'assessment' && (
                  <AssessmentView
                    languageMode={languageMode}
                    portfolios={portfolios}
                    prefillDraft={prefillDraft}
                    onConsumePrefill={() => setPrefillDraft(null)}
                    onAddPortfolio={handleAddPortfolio}
                    onSubmitAppeal={handleSubmitAppeal}
                  />
                )}

                {activeSection === 'wallet-merit' && (
                  <WalletMeritView
                    languageMode={languageMode}
                    profile={profile}
                    allocations={allocations}
                    portfolios={portfolios}
                    meritPoolIdr={meritPoolIdr}
                    meritClaimed={meritClaimed}
                    meritBadges={meritBadges}
                    completedModulesCount={completedModulesCount}
                    onClaimMerit={handleClaimMerit}
                    onExecuteRestrictedSpending={handleExecuteRestrictedSpending}
                  />
                )}

                {activeSection === 'big-data' && <BigDataView languageMode={languageMode} />}

                {activeSection === 'pedagogy' && (
                  <PedagogyView
                    languageMode={languageMode}
                    modules={modules}
                    onCompleteModule={handleCompleteModule}
                  />
                )}

                {activeSection === 'ledger' && (
                  <LedgerView
                    languageMode={languageMode}
                    transactions={transactions}
                    profile={profile}
                  />
                )}

                {activeSection === 'settings' && (
                  <SettingsView
                    languageMode={languageMode}
                    profile={profile}
                    prefs={prefs}
                    onSaveProfile={setProfile}
                    onUpdatePrefs={setPrefs}
                  />
                )}
            </motion.div>
          </main>
        </div>

        {/* Floating 5-Pillar Presentation Tour Dock */}
        <AnimatePresence>
          {tourOpen && activeTourStep && (
            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Tur 5 Pilar Ekosistem"
              data-testid="tour-pillar-dock"
              className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-black/[0.08] bg-white/95 p-5 text-[#1D1D1F] shadow-2xl backdrop-blur-md lg:left-[312px]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#7A5E25]">
                    {activeTourStep.highlight}
                  </div>
                  <h2 className="mt-0.5 font-display text-[21px] font-semibold text-[#1D1D1F] sm:text-[23px]">
                    {activeTourStep.title}
                  </h2>
                  <p className="mt-1 text-[16px] leading-relaxed text-[#424245] sm:text-[17px]">
                    {activeTourStep.explanation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTourOpen(false)}
                  aria-label="Tutup tur presentasi"
                  className="shrink-0 rounded-full p-1.5 text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-3">
                <div className="flex items-center gap-1.5">
                  {TOUR_PILLAR_STEPS.map((step, idx) => (
                    <button
                      key={step.stepNumber}
                      type="button"
                      onClick={() => handleJumpTourStep(idx)}
                      aria-label={`Pilar ${step.stepNumber}: ${step.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === tourStepIndex
                          ? 'w-7 bg-[#31473E]'
                          : 'w-2 bg-black/15 hover:bg-[#31473E]/50'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepTour('prev')}
                    className="inline-flex items-center gap-1 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepTour('next')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#31473E] px-4 py-2 text-[15px] font-medium text-white transition-colors hover:bg-[#24372F]"
                  >
                    {tourStepIndex === TOUR_PILLAR_STEPS.length - 1 ? 'Ulang Pilar 1' : 'Pilar Berikutnya'}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
