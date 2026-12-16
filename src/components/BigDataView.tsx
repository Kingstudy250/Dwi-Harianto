import React, { useState } from 'react';
import { BarChart3, CheckCircle2, Database, Scale } from 'lucide-react';
import { REGIONAL_BIG_DATA } from '../data/seedData';
import { SdPhase } from '../types/edusync';
import { NusantaraBigDataMap } from './NusantaraBigDataMap';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';

interface BigDataViewProps {
  languageMode: LanguageMode;
}

export const BigDataView: React.FC<BigDataViewProps> = ({ languageMode }) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua Wilayah');
  const [selectedPhase, setSelectedPhase] = useState<'Semua Fase' | SdPhase>('Semua Fase');
  const copy = getAppCopy(languageMode).bigData;

  const regions = ['Semua Wilayah', ...REGIONAL_BIG_DATA.map((r) => r.region)];
  const phaseOffset =
    selectedPhase === 'Fase A (Kelas 1–2)'
      ? -0.8
      : selectedPhase === 'Fase C (Kelas 5–6)'
      ? 1.1
      : 0;

  const filteredRows =
    selectedRegion === 'Semua Wilayah'
      ? REGIONAL_BIG_DATA
      : REGIONAL_BIG_DATA.filter((r) => r.region === selectedRegion);

  const totalTeachers = filteredRows.reduce((s, r) => s + r.teachersVerified, 0);
  const totalSchools = filteredRows.reduce((s, r) => s + r.schoolsCount, 0);
  const avgTpack = (
    filteredRows.reduce((s, r) => s + (r.avgTpack + phaseOffset), 0) / filteredRows.length
  ).toFixed(1);
  const avgGain = (
    filteredRows.reduce((s, r) => s + r.literacyNumeracyGainPct, 0) / filteredRows.length
  ).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">{copy.kicker}</div>
            <h1 className="mt-1 font-display text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
              {copy.title}
            </h1>
            <p className="mt-1.5 text-[17.5px] leading-relaxed text-[#424245]">{copy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="bigdata-region" className="block text-[15.5px] font-medium text-[#6E6E73]">
                {copy.regionLabel}
              </label>
              <select
                id="bigdata-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="mt-1 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                {regions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bigdata-phase" className="block text-[15.5px] font-medium text-[#6E6E73]">
                Fase Sekolah Dasar
              </label>
              <select
                id="bigdata-phase"
                value={selectedPhase}
                onChange={(e) => setSelectedPhase(e.target.value as 'Semua Fase' | SdPhase)}
                className="mt-1 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[16.5px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="Semua Fase">Semua Fase SD</option>
                <option value="Fase A (Kelas 1–2)">Fase A (Kelas 1–2)</option>
                <option value="Fase B (Kelas 3–4)">Fase B (Kelas 3–4)</option>
                <option value="Fase C (Kelas 5–6)">Fase C (Kelas 5–6)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Big Data KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#6E6E73]">Sekolah Dasar Terhubung</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {totalSchools.toLocaleString('id-ID')} <strong className="text-[18px] font-normal text-[#6E6E73]">SD</strong>
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#31473E]">
            {totalTeachers.toLocaleString('id-ID')} guru SD terverifikasi Dapodik
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#6E6E73]">Rata-rata Skor TPACK</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {avgTpack} <strong className="text-[18px] font-semibold text-[#6E6E73]">/ 100</strong>
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#7A5E25]">Di atas ambang batas ≥ 75</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#7A5E25]">Kenaikan Literasi &amp; Numerasi AKM</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            +{avgGain}%
          </div>
          <p className="mt-2.5 text-[16.5px] text-[#424245]">Dibandingkan baseline PISA/AKM awal</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="text-[16px] font-medium text-[#6E6E73]">Reliabilitas Asesor (ICC / Kappa)</div>
          <div className="mt-2 font-mono-num text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            0.89 <strong className="text-[18px] font-normal text-[#31473E]">/ κ 0.84</strong>
          </div>
          <p className="mt-2.5 text-[16.5px] font-medium text-[#31473E]">Kesepakatan kuat antarasesor LPTK</p>
        </div>
      </section>

      {/* Interactive Nusantara Contour Map & 3T Intervention Simulator */}
      <NusantaraBigDataMap
        languageMode={languageMode}
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
      />

      {/* Regional Comparison Table */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
        <div className="flex items-center justify-between border-b border-black/[0.08] pb-3.5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#7A5E25]" aria-hidden="true" />
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
              {copy.tableTitle}
            </h2>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-[17px]">
            <thead>
              <tr className="border-b border-black/[0.08] text-[15.5px] text-[#6E6E73]">
                <th className="py-3 pr-4 font-semibold">Wilayah</th>
                <th className="px-3 py-3 text-right font-semibold">SD Mitra</th>
                <th className="px-3 py-3 text-right font-semibold">Guru Aktif</th>
                <th className="px-3 py-3 text-right font-semibold">Skor Mengajar</th>
                <th className="px-3 py-3 text-right font-semibold">Zero-Burnout</th>
                <th className="px-3 py-3 text-right font-semibold">Dampak AKM</th>
                <th className="pl-3 py-3 text-right font-semibold">{copy.parityColumn}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {filteredRows.map((row) => (
                <tr key={row.region} className="hover:bg-[#F5F5F7]/70">
                  <td className="py-3.5 pr-4 font-medium text-[#1D1D1F]">{row.region}</td>
                  <td className="px-3 py-3.5 text-right font-mono-num text-[#424245]">
                    {row.schoolsCount}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono-num text-[#424245]">
                    {row.teachersVerified.toLocaleString('id-ID')}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono-num font-semibold text-[#1D1D1F]">
                    {(row.avgTpack + phaseOffset).toFixed(1)}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono-num text-[#424245]">
                    {row.zeroBurnoutAvg}/100
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono-num font-semibold text-[#31473E]">
                    +{row.literacyNumeracyGainPct}%
                  </td>
                  <td className="pl-3 py-3.5 text-right font-mono-num font-semibold text-[#7A5E25]">
                    {row.biasParityRatio.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Curated Dataset & Fairness Guardrails */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[0.02em] text-[#31473E]">
              <Database className="h-5 w-5" aria-hidden="true" />
              Arsitektur Dataset Pelatihan Multimodal AI
            </div>
            <h2 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
              Target Kurasi 2.000 Modul Ajar SD Terizin
            </h2>
          </div>
          <div className="mt-4 space-y-3 rounded-xl bg-[#F5F5F7] p-4 text-[17px]">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-2.5">
              <div className="font-medium text-[#424245]">Data Pelatihan (70% - Terkurasi Anonim)</div>
              <div className="font-mono-num font-semibold text-[#1D1D1F]">1.400 Dokumen</div>
            </div>
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-2.5">
              <div className="font-medium text-[#424245]">Data Validasi Kalibrasi (15%)</div>
              <div className="font-mono-num font-semibold text-[#1D1D1F]">300 Dokumen</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="font-medium text-[#424245]">Data Pengujian Independen (15%)</div>
              <div className="font-mono-num font-semibold text-[#1D1D1F]">300 Dokumen</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D3AF] bg-[#FAF6EC] p-5 lg:p-6 text-[#1D1D1F]">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">
              <Scale className="h-5 w-5" aria-hidden="true" />
              Pengendalian Bias &amp; Adjudikasi Asesor
            </div>
            <h2 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
              Keadilan Evaluasi Lintas Fasilitas Sekolah
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-[17px] leading-relaxed text-[#424245]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#7A5E25]" aria-hidden="true" />
              <div>
                Kualitas kamera atau perangkat tidak boleh otomatis dianggap sebagai kompetensi pedagogik yang lebih tinggi.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#7A5E25]" aria-hidden="true" />
              <div>
                Adjudikasi asesor ketiga otomatis aktif jika selisih dua asesor &gt; 10 poin atau melintasi ambang 75.
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
