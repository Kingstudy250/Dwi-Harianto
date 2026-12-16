import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  ImagePlus,
  Loader2,
  MessageSquareWarning,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react';
import { PortfolioItem, SdPhase } from '../types/edusync';
import {
  computeZeroBurnoutIndex,
  evaluatePortfolioMultimodal,
  getDimensionTotals,
} from '../utils/edusyncEngine';
import { compressImageFile, formatSha256Hex } from '../utils/imageCompression';
import { AnimatedNumber } from './AnimatedNumber';
import { ScribeSenseVisualizer } from './ScribeSenseVisualizer';
import { NavSectionIcon } from './NavIcons';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';

const PIPELINE_STAGES = [
  { id: 1, label: '1. Ekstraksi Visi & Teks OCR', detail: 'Membaca struktur soal LKS/RPP & konteks kelas' },
  { id: 2, label: '2. Pemetaan Pedagogik & HOTS Fase SD', detail: 'Menghitung bobot TPACK Kurikulum Merdeka' },
  { id: 3, label: '3. Audit Bias & Etika', detail: 'Kalibrasi kesetaraan kota/3T & verifikasi Zero-PII' },
  { id: 4, label: '4. Anchoring Hash SHA-256', detail: 'Mencatat bukti portofolio pada konsorsium PoA' },
];

interface AssessmentViewProps {
  languageMode: LanguageMode;
  portfolios: PortfolioItem[];
  prefillDraft: {
    title: string;
    subject: string;
    summary: string;
    includeIoTCapture: boolean;
  } | null;
  onConsumePrefill: () => void;
  onAddPortfolio: (item: PortfolioItem) => void;
  onSubmitAppeal: (portfolioId: string, reason: string) => void;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  languageMode,
  portfolios,
  prefillDraft,
  onConsumePrefill,
  onAddPortfolio,
  onSubmitAppeal,
}) => {
  const copy = getAppCopy(languageMode).assessment;
  const prefersReduced = useReducedMotion();
  const [weeklyTeachingHours, setWeeklyTeachingHours] = useState<number>(24);
  const [manualAdminHours, setManualAdminHours] = useState<number>(1.5);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Matematika SD');
  const [phase, setPhase] = useState<SdPhase>('Fase B (Kelas 3–4)');
  const [format, setFormat] = useState<PortfolioItem['format']>('Modul & IoT Telemetry');
  const [summary, setSummary] = useState('');
  const [includeIoTCapture, setIncludeIoTCapture] = useState(true);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [evidencePhoto, setEvidencePhoto] = useState<{
    dataUrl: string;
    fileName: string;
    sizeInfo: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const [pipelineStage, setPipelineStage] = useState<number>(0); // 0 idle, 1..4 running, 5 done
  const [latestResult, setLatestResult] = useState<PortfolioItem | null>(null);
  const pipelineTimerRef = useRef<number | null>(null);
  const formPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const [appealTarget, setAppealTarget] = useState<PortfolioItem | null>(null);
  const [appealText, setAppealText] = useState('');
  const [appealError, setAppealError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prefillDraft) {
      setTitle(prefillDraft.title);
      setSubject(prefillDraft.subject);
      setSummary(prefillDraft.summary);
      setIncludeIoTCapture(prefillDraft.includeIoTCapture);
      setPrivacyConsent(true);
      setFormError(null);
      onConsumePrefill();
    }
  }, [prefillDraft, onConsumePrefill]);

  const burnout = computeZeroBurnoutIndex({
    weeklyTeachingHours,
    manualAdminHoursPerWeek: manualAdminHours,
    portfolios,
  });

  const handleFormPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 900, quality: 0.78 });
      setEvidencePhoto({
        dataUrl: compressed.dataUrl,
        fileName: file.name,
        sizeInfo: `${compressed.width}x${compressed.height}px (${compressed.compressedSizeKb} KB)`,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memuat foto LKS/RPP.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(null);

    if (title.trim().length < 5) {
      setFormError('Judul modul atau bukti praktik mengajar minimal 5 karakter.');
      return;
    }
    if (summary.trim().length < 20) {
      setFormError('Ringkasan aktivitas pembelajaran & asesmen minimal 20 karakter agar NLP dapat mengekstrak rubrik TPACK.');
      return;
    }
    if (!privacyConsent) {
      setFormError('Konfirmasi persetujuan privasi & anonimisasi peserta didik SD wajib dicentang sesuai protokol etika.');
      return;
    }

    const evalResult = evaluatePortfolioMultimodal({
      title: title.trim(),
      subject,
      phase,
      summary: summary.trim(),
      includeIoTCapture,
      privacyConsentVerified: privacyConsent,
    });

    const newId = `PRT-SD-2026-0${portfolios.length + 1}`;
    const newItem: PortfolioItem = {
      id: newId,
      title: title.trim(),
      subject,
      phase,
      format,
      uploadedAt: 'Baru saja',
      summary: summary.trim(),
      autoCapturedByIoT: includeIoTCapture,
      privacyConsentVerified: privacyConsent,
      tpack: evalResult.tpack,
      aiRecommendedScore: evalResult.aiRecommendedScore,
      assessorVerifiedScore: null,
      assessorCode: 'ASR-LPTK-014 (Menunggu Tinjauan)',
      assessorStatus: 'Menunggu Asesor',
      burnoutSavedMinutes: evalResult.burnoutSavedMinutes,
      blockchainHash: formatSha256Hex(`${newId}-${title}-${Date.now()}`),
      evidenceImageUrl: evidencePhoto?.dataUrl,
      evidenceImageName: evidencePhoto?.fileName,
    };

    const finalizePipeline = () => {
      onAddPortfolio(newItem);
      setLatestResult(newItem);
      setPipelineStage(5);
      setTitle('');
      setSummary('');
      setEvidencePhoto(null);
      setSubmitSuccess(
        `Portofolio "${newItem.title}" dievaluasi Multimodal AI (Skor TPACK: ${newItem.aiRecommendedScore}/100, hemat ${newItem.burnoutSavedMinutes} menit admin) dan disimpan ke galeri.`
      );
    };

    if (prefersReduced) {
      finalizePipeline();
      return;
    }

    if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
    setPipelineStage(1);
    let current = 1;
    pipelineTimerRef.current = window.setInterval(() => {
      current += 1;
      if (current <= 4) {
        setPipelineStage(current);
      } else {
        if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
        pipelineTimerRef.current = null;
        finalizePipeline();
      }
    }, 380);
  };

  const handleConfirmAppeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealTarget) return;
    if (appealText.trim().length < 15) {
      setAppealError('Jelaskan alasan kontekstual sanggahan minimal 15 karakter untuk ditinjau asesor ketiga.');
      return;
    }
    onSubmitAppeal(appealTarget.id, appealText.trim());
    setAppealTarget(null);
    setAppealText('');
    setAppealError(null);
  };

  return (
    <div className="space-y-5">
      {/* Zero-Burnout Guardrail Strip */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-[16px] font-semibold text-[#7A5E25]">{copy.kicker}</p>
            <h1 className="mt-1 font-display text-[32px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1D1D1F] sm:text-[36px]">{copy.title}</h1>
          </div>
          <div className="shrink-0 rounded-2xl bg-[#F5F5F7] px-5 py-3 text-left text-[#1D1D1F] lg:text-right">
            <div className="text-[15px] font-medium text-[#6E6E73]">{copy.burnoutLabel}</div>
            <div className="mt-0.5 whitespace-nowrap font-mono-num text-[27px] font-semibold text-[#31473E] sm:text-[29px]">
              <AnimatedNumber value={burnout.index} />/100 ({burnout.statusLabel})
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-[17px] font-semibold text-[#1D1D1F]">
              <label htmlFor="teaching-hours" className="inline-flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                {copy.teachingHoursLabel}
              </label>
              <div className="font-mono-num font-semibold text-[#7A5E25]">{weeklyTeachingHours} jam/minggu</div>
            </div>
            <input
              id="teaching-hours"
              type="range"
              min={16}
              max={36}
              step={1}
              value={weeklyTeachingHours}
              onChange={(e) => setWeeklyTeachingHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#31473E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[17px] font-semibold text-[#1D1D1F]">
              <label htmlFor="admin-hours" className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                {copy.adminHoursLabel}
              </label>
              <div className="font-mono-num font-semibold text-[#7A5E25]">{manualAdminHours.toFixed(1)} jam/minggu</div>
            </div>
            <input
              id="admin-hours"
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={manualAdminHours}
              onChange={(e) => setManualAdminHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#31473E]"
            />
          </div>
        </div>
      </section>

      {/* Multimodal AI Fusion & ScribeSense Laser OCR Visualizer */}
      <ScribeSenseVisualizer
        languageMode={languageMode}
        onUploadedEvidence={(payload) => {
          setEvidencePhoto(payload);
          if (!title.trim()) {
            setTitle(`Analisis LKS/RPP: ${payload.fileName.replace(/\.[^.]+$/, '')}`);
          }
          if (!summary.trim()) {
            setSummary(
              'Hasil pindaian LKS/RPP kelas SD berbasis eksplorasi visual dan diskusi kelompok siswa dengan rubrik formatif numerasi/literasi terintegrasi.'
            );
          }
          setPrivacyConsent(true);
        }}
      />

      {/* Main 2-Column: Upload / Multimodal Analyzer + Portfolio List */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form Column */}
        <section className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-5 lg:p-6">
          <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">{copy.formTitle}</h2>
          <p className="mt-1 text-[17px] text-[#6E6E73]">{copy.formSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="portfolio-title" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Judul Modul / Praktik Mengajar SD
              </label>
              <input
                id="portfolio-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Simulasi Pecahan Sederhana dengan Papan Pintar"
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="portfolio-subject" className="block text-[16px] font-semibold text-[#1D1D1F]">
                  Mata Pelajaran SD
                </label>
                <select
                  id="portfolio-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
                >
                  <option value="Matematika SD">Matematika SD</option>
                  <option value="IPAS SD">IPAS SD</option>
                  <option value="Bahasa Indonesia SD">Bahasa Indonesia SD</option>
                  <option value="Pendidikan Pancasila SD">Pendidikan Pancasila SD</option>
                </select>
              </div>

              <div>
                <label htmlFor="portfolio-phase" className="block text-[16px] font-semibold text-[#1D1D1F]">
                  Fase Kurikulum Merdeka
                </label>
                <select
                  id="portfolio-phase"
                  value={phase}
                  onChange={(e) => setPhase(e.target.value as SdPhase)}
                  className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
                >
                  <option value="Fase A (Kelas 1–2)">Fase A (Kelas 1–2)</option>
                  <option value="Fase B (Kelas 3–4)">Fase B (Kelas 3–4)</option>
                  <option value="Fase C (Kelas 5–6)">Fase C (Kelas 5–6)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="portfolio-format" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Jenis Bukti Digital
              </label>
              <select
                id="portfolio-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as PortfolioItem['format'])}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="Modul & IoT Telemetry">Modul &amp; IoT Telemetry</option>
                <option value="Video Praktik & Vision">Video Praktik &amp; Vision</option>
                <option value="Instrumen AKM/PISA-like">Instrumen AKM/PISA-like</option>
                <option value="Refleksi Pedagogik">Refleksi Pedagogik</option>
              </select>
            </div>

            {/* Optional Real LKS/RPP Attachment */}
            <div className="rounded-xl border border-dashed border-[#B39150] bg-[#FAF6EC] p-3.5">
              <input
                ref={formPhotoInputRef}
                id="portfolio-photo-upload"
                type="file"
                accept="image/*"
                onChange={handleFormPhotoUpload}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[15.5px] font-semibold text-[#1D1D1F]">
                  Lampiran Foto Asli LKS / RPP (Opsional, Kompresi Otomatis)
                </div>
                <button
                  type="button"
                  onClick={() => formPhotoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15px] font-medium text-white hover:bg-[#24372F] whitespace-nowrap"
                >
                  <ImagePlus className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
                  {evidencePhoto ? 'Ganti Foto LKS/RPP' : 'Pilih Foto LKS/RPP'}
                </button>
              </div>
              {evidencePhoto && (
                <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-white p-2.5">
                  <img
                    src={evidencePhoto.dataUrl}
                    alt={`Lampiran ${evidencePhoto.fileName}`}
                    referrerPolicy="no-referrer"
                    className="h-12 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15.5px] font-semibold text-[#1D1D1F]">{evidencePhoto.fileName}</div>
                    <div className="font-mono-num text-[14.5px] text-[#31473E]">{evidencePhoto.sizeInfo}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEvidencePhoto(null)}
                    className="rounded-full p-1 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                    aria-label="Hapus lampiran foto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="portfolio-summary" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Deskripsi Tujuan, Strategi Interaktif &amp; Asesmen
              </label>
              <textarea
                id="portfolio-summary"
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Tuliskan tujuan pembelajaran, aktivitas diskusi kelompok atau simulasi visual, serta instrumen asesmen AKM/rubrik..."
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-3 rounded-xl bg-[#F5F5F7] p-4 text-[16px] text-[#424245]">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={includeIoTCapture}
                  onChange={(e) => setIncludeIoTCapture(e.target.checked)}
                  className="mt-1.5 h-4 w-4 rounded accent-[#31473E]"
                />
                Lampirkan telemetri otomatis Smart Classroom IoT (menghemat ±27 menit penulisan bukti)
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-1.5 h-4 w-4 rounded accent-[#31473E]"
                />
                Saya memastikan identitas pribadi telah disamarkan &amp; persetujuan orang tua/wali murid SD tersedia.
              </label>
            </div>

            {formError && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-[#FEF2F2] p-3.5 text-[16.5px] font-medium text-[#991B1B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>{formError}</div>
              </div>
            )}

            {/* 4-Stage Multimodal AI Pipeline Progress Indicator */}
            {pipelineStage > 0 && (
              <div
                data-testid="multimodal-pipeline-panel"
                className="space-y-2.5 rounded-2xl bg-[#F5F5F7] p-4"
              >
                <div className="flex items-start justify-between text-[15px] font-semibold text-[#1D1D1F]">
                  <div className="flex items-center gap-1.5">
                    <NavSectionIcon section="assessment" className="h-5 w-5 shrink-0" />
                    Pipeline Simulasi Multimodal AI (4 Tahap)
                  </div>
                  <div className="font-mono-num text-[#31473E]">
                    {pipelineStage === 5 ? '4/4 Selesai' : `Tahap ${pipelineStage}/4`}
                  </div>
                </div>

                <div className="space-y-2">
                  {PIPELINE_STAGES.map((st) => {
                    const done = pipelineStage > st.id;
                    const active = pipelineStage === st.id;
                    return (
                      <motion.div
                        key={st.id}
                        initial={false}
                        animate={{ opacity: done || active ? 1 : 0.6 }}
                        className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-[15px] ${
                          done
                            ? 'border-black/[0.08] bg-white text-[#1D1D1F]'
                            : active
                            ? 'border-[#E5D3AF] bg-[#FAF6EC] text-[#1D1D1F]'
                            : 'border-black/[0.06] bg-white text-[#6E6E73]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#31473E]" aria-hidden="true" />
                        ) : active ? (
                          <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#7A5E25]" aria-hidden="true" />
                        ) : (
                          <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border border-[#8E8E93]" />
                        )}
                        <div>
                          <div className="font-semibold text-[#1D1D1F]">{st.label}</div>
                          <div className="text-[14.5px] text-[#424245]">{st.detail}</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {pipelineStage === 5 && latestResult && (
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#31473E] p-3.5 text-white">
                    <div>
                      <div className="text-[14.5px] font-semibold text-[#E3ECE7]">Skor TPACK Multimodal</div>
                      <div className="font-mono-num text-[24px] font-semibold text-white">
                        <AnimatedNumber value={latestResult.aiRecommendedScore} /> / 100
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[14.5px] font-semibold text-[#E3ECE7]">Zero-Burnout Counter</div>
                      <div className="font-mono-num text-[24px] font-semibold text-[#E3C992]">
                        +<AnimatedNumber value={latestResult.burnoutSavedMinutes} /> mnt dihemat
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {submitSuccess && (
              <div role="status" className="flex items-start gap-2 rounded-xl border border-black/[0.08] bg-[#F5F5F7] p-3.5 text-[16.5px] font-semibold text-[#1D1D1F]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#31473E]" aria-hidden="true" />
                <div>{submitSuccess}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={pipelineStage >= 1 && pipelineStage <= 4}
              className="min-h-[48px] w-full rounded-full bg-[#31473E] px-5 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#24372F] disabled:cursor-wait disabled:bg-[#8E8E93] disabled:text-white"
            >
              {pipelineStage >= 1 && pipelineStage <= 4
                ? 'Memproses Pipeline Multimodal AI...'
                : 'Jalankan Analisis Multimodal AI'}
            </button>
          </form>
        </section>

        {/* Portfolio Evaluation List Column */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white px-5 py-4 text-[#1D1D1F]">
            <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.listTitle(portfolios.length)}
            </h2>
            <div className="text-[16px] font-semibold text-[#7A5E25]">{copy.thresholdNote}</div>
          </div>

          <div className="space-y-4">
            {portfolios.map((item) => {
              const dims = getDimensionTotals(item.tpack);
              const finalScore = item.assessorVerifiedScore ?? item.aiRecommendedScore;
              const isApproved = item.assessorStatus === 'Disetujui Asesor';
              const isAppealed = item.assessorStatus === 'Banding Diajukan';
              const cardTheme = isAppealed
                ? 'border-[#E5D3AF] bg-[#FAF6EC] text-[#1D1D1F]'
                : 'border-black/[0.08] bg-white text-[#1D1D1F]';

              const textPrimary = 'text-[#1D1D1F]';
              const textSecondary = 'text-[#424245]';
              const textMuted = 'text-[#6E6E73]';
              const textAccent = isApproved ? 'text-[#31473E]' : 'text-[#7A5E25]';
              const dividerBorder = 'border-black/[0.08]';

              return (
                <article key={item.id} className={`rounded-2xl border p-5 ${cardTheme}`}>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 items-start gap-3.5">
                      {item.evidenceImageUrl && (
                        <img
                          src={item.evidenceImageUrl}
                          alt={`Lampiran ${item.title}`}
                          referrerPolicy="no-referrer"
                          className="h-16 w-20 shrink-0 rounded-xl border border-black/[0.08] object-cover"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <p className={`text-[15.5px] ${textMuted}`}>
                          <strong className={`font-mono-num ${textAccent}`}>{item.id}</strong> - {item.subject} - {item.phase} - {item.uploadedAt}
                        </p>
                        <h3 className={`font-display text-[22px] font-semibold leading-snug ${textPrimary}`}>{item.title}</h3>
                        <p className={`text-[17px] leading-relaxed ${textSecondary}`}>{item.summary}</p>
                      </div>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <div className={`font-mono-num text-[34px] font-semibold leading-none ${textPrimary}`}>
                        {finalScore}/100
                      </div>
                      <div className={`mt-1 text-[16px] font-semibold ${textAccent}`}>
                        {item.assessorStatus}
                      </div>
                    </div>
                  </div>

                  {/* 4-Dimension TPACK Breakdown */}
                  <div className={`mt-4 grid grid-cols-2 gap-3 border-y ${dividerBorder} py-3.5 sm:grid-cols-4`}>
                    <div>
                      <div className={`text-[15px] ${textMuted}`}>Content (Maks 35)</div>
                      <div className={`mt-0.5 font-mono-num text-[19px] font-semibold ${textPrimary}`}>{dims.content}</div>
                    </div>
                    <div>
                      <div className={`text-[15px] ${textMuted}`}>Pedagogy (Maks 35)</div>
                      <div className={`mt-0.5 font-mono-num text-[19px] font-semibold ${textPrimary}`}>{dims.pedagogy}</div>
                    </div>
                    <div>
                      <div className={`text-[15px] ${textMuted}`}>Technology (Maks 20)</div>
                      <div className={`mt-0.5 font-mono-num text-[19px] font-semibold ${textPrimary}`}>{dims.technology}</div>
                    </div>
                    <div>
                      <div className={`text-[15px] ${textMuted}`}>Etika &amp; Bias (Maks 10)</div>
                      <div className={`mt-0.5 font-mono-num text-[19px] font-semibold ${textAccent}`}>{dims.ethics}</div>
                    </div>
                  </div>

                  {item.appealReason && (
                    <div className="mt-3 rounded-xl bg-white px-4 py-3 text-[16.5px] text-[#1D1D1F]">
                      <strong className="text-[#7A5E25]">Catatan Hak Sanggah:</strong> {item.appealReason}
                    </div>
                  )}

                  <div className={`mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[16px] ${textSecondary}`}>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                        {item.assessorCode}
                      </div>
                      <div className="inline-flex items-center gap-1.5 font-mono-num">
                        <FileText className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
                        Hemat {item.burnoutSavedMinutes} mnt
                      </div>
                    </div>

                    {item.assessorStatus !== 'Banding Diajukan' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppealTarget(item);
                          setAppealText('');
                          setAppealError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#31473E] bg-transparent px-4 py-2 text-[15.5px] font-medium text-[#31473E] transition-colors hover:bg-[#31473E]/5 whitespace-nowrap"
                      >
                        <MessageSquareWarning className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
                        {copy.appealBtn}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Hak Sanggah Modal */}
      {appealTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1D1F]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="appeal-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-black/[0.08] bg-white p-6 text-[#1D1D1F] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="appeal-modal-title" className="font-display text-[25px] font-semibold text-[#1D1D1F]">
                  {copy.appealModalTitle}
                </h2>
                <p className="mt-1 text-[17px] text-[#6E6E73]">
                  {appealTarget.id} - {appealTarget.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppealTarget(null)}
                className="rounded-full p-1.5 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                aria-label="Tutup dialog sanggahan"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAppeal} className="mt-4 space-y-4">
              <div>
                <label htmlFor="appeal-reason" className="block text-[17px] font-semibold text-[#1D1D1F]">
                  {copy.appealFieldLabel}
                </label>
                <textarea
                  id="appeal-reason"
                  rows={4}
                  value={appealText}
                  onChange={(e) => setAppealText(e.target.value)}
                  placeholder="Contoh: Kondisi sekolah di wilayah dengan perangkat terbatas membuat resolusi kamera rendah, namun keterlibatan diskusi siswa di kelas sangat tinggi..."
                  className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:border-[#31473E] focus:bg-white focus:outline-none"
                />
              </div>

              {appealError && (
                <div role="alert" className="rounded-xl border border-red-200 bg-[#FEF2F2] p-3 text-[16.5px] font-medium text-[#991B1B]">
                  {appealError}
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAppealTarget(null)}
                  className="rounded-full border border-black/[0.12] bg-white px-5 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#31473E] px-5 py-2.5 text-[16.5px] font-medium text-white hover:bg-[#24372F]"
                >
                  {copy.appealSubmitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
