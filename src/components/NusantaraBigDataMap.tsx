import React, { useState } from 'react';
import { BookOpen, MapPin, Sliders, TrendingUp } from 'lucide-react';
import { REGIONAL_BIG_DATA } from '../data/seedData';
import { compute3TProjectionSeries } from '../utils/ecosystemVisuals';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { AnimatedNumber } from './AnimatedNumber';

interface NusantaraBigDataMapProps {
  languageMode: LanguageMode;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
}

const REGION_RECOMMENDATIONS: Record<
  string,
  { moduleTitle: string; literacyRatio: string; focusNote: string }
> = {
  'Jawa & Bali': {
    moduleTitle: 'Modul 04: Asesmen Numerasi AKM / PISA-like SD',
    literacyRatio: '84.5 : 81.2',
    focusNote: 'Fokus akselerasi soal penalaran HOTS dan papan pintar kolaboratif.',
  },
  Sumatra: {
    moduleTitle: 'Modul 03: Desain Modul Ajar Kurikulum Merdeka TPACK',
    literacyRatio: '81.0 : 78.4',
    focusNote: 'Penguatan media visual kontekstual untuk kelas paralel SD pedesaan.',
  },
  'Kalimantan & Sulawesi': {
    moduleTitle: 'Modul 02: Smart Classroom IoT & Zero-Burnout Workflow',
    literacyRatio: '79.4 : 76.8',
    focusNote: 'Sinkronisasi kotak Edge offline-first dan diskusi kelompok aktif.',
  },
  'Wilayah 3T (NTT, Maluku, Papua)': {
    moduleTitle: 'Modul 01 + 02: Kit Offline Surya & Alat Peraga Konkret',
    literacyRatio: '75.8 : 73.1',
    focusNote: 'Prioritas bantuan kuota KHD, kotak surya 3T, dan pendampingan LPTK.',
  },
};

const MAP_NODES: {
  id: string;
  regionName: string;
  categoryLabel: 'Perkotaan' | 'Pedesaan' | '3T';
  badgeLabel: string;
  shortTitle: string;
  x: number;
  y: number;
  color: string;
}[] = [
  {
    id: 'node-sumatra',
    regionName: 'Sumatra',
    categoryLabel: 'Pedesaan',
    badgeLabel: 'Pedesaan: Sumatra',
    shortTitle: 'Sumatra (Pedesaan)',
    x: 98,
    y: 86,
    color: '#4D7C6F',
  },
  {
    id: 'node-jawa',
    regionName: 'Jawa & Bali',
    categoryLabel: 'Perkotaan',
    badgeLabel: 'Perkotaan: Jawa',
    shortTitle: 'Jawa & Bali (Perkotaan)',
    x: 184,
    y: 155,
    color: '#31473E',
  },
  {
    id: 'node-kalsul',
    regionName: 'Kalimantan & Sulawesi',
    categoryLabel: 'Pedesaan',
    badgeLabel: 'Pedesaan: Kal-Sul',
    shortTitle: 'Kalimantan & Sulawesi',
    x: 278,
    y: 94,
    color: '#4D7C6F',
  },
  {
    id: 'node-3t',
    regionName: 'Wilayah 3T (NTT, Maluku, Papua)',
    categoryLabel: '3T',
    badgeLabel: '3T: NTT-Papua',
    shortTitle: 'Wilayah 3T (NTT/Maluku/Papua)',
    x: 418,
    y: 133,
    color: '#9A793A',
  },
];

export const NusantaraBigDataMap: React.FC<NusantaraBigDataMapProps> = ({
  languageMode,
  selectedRegion,
  onSelectRegion,
}) => {
  const [interventionPct, setInterventionPct] = useState<number>(65);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const copy = getAppCopy(languageMode).bigData;

  const projection = compute3TProjectionSeries(interventionPct);
  const inspectedRegionName =
    hoveredRegion ?? (selectedRegion !== 'Semua Wilayah' ? selectedRegion : 'Wilayah 3T (NTT, Maluku, Papua)');
  const activeRegionRow =
    REGIONAL_BIG_DATA.find((r) => r.region === inspectedRegionName) ?? REGIONAL_BIG_DATA[3];
  const activeRec =
    REGION_RECOMMENDATIONS[activeRegionRow.region] ?? REGION_RECOMMENDATIONS['Wilayah 3T (NTT, Maluku, Papua)'];

  const totalNationalSchools = REGIONAL_BIG_DATA.reduce((s, r) => s + r.schoolsCount, 0);
  const totalNationalTeachers = REGIONAL_BIG_DATA.reduce((s, r) => s + r.teachersVerified, 0);

  // Projection SVG chart geometry
  const cw = 480;
  const ch = 175;
  const padX = 46;
  const padY = 20;
  const pw = cw - padX * 2;
  const ph = ch - padY * 2;

  const toXY = (idx: number, val: number) => {
    const x = padX + (idx / (projection.points.length - 1)) * pw;
    const y = padY + ph - ((val - 55) / 35) * ph;
    return { x, y };
  };

  const urbanLine = projection.points
    .map((p, i) => {
      const pt = toXY(i, p.urbanLiteracy);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const baseline3tLine = projection.points
    .map((p, i) => {
      const pt = toXY(i, p.rural3tBaseline);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const intervention3tLine = projection.points
    .map((p, i) => {
      const pt = toXY(i, p.rural3tWithIntervention);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  return (
    <section
      data-testid="nusantara-bigdata-map"
      data-intervention={String(interventionPct)}
      data-gap-narrowed={String(projection.gapNarrowedPct)}
      className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch"
    >
      {/* Left: Nusantara Contour SVG Map with Pulsing Nodes */}
      <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-3.5">
          <div>
            <div className="flex items-center gap-1.5 text-[16px] font-semibold tracking-[0.02em] text-[#31473E]">
              <MapPin className="h-4.5 w-4.5 text-[#9A793A]" aria-hidden="true" />
              {copy.mapKicker}
            </div>
            <h2 className="mt-0.5 font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
              {copy.mapTitle}
            </h2>
          </div>

          {selectedRegion !== 'Semua Wilayah' && (
            <button
              type="button"
              onClick={() => onSelectRegion('Semua Wilayah')}
              className="rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
            >
              Reset Semua Wilayah
            </button>
          )}
        </div>

        <div className="mt-4 rounded-xl bg-[#F5F5F7] p-3">
          <svg
            viewBox="0 0 520 215"
            className="h-auto w-full"
            role="img"
            aria-label="Peta kontur Nusantara dengan titik simpul wilayah perkotaan, pedesaan, dan 3T"
          >
            {/* Ocean grid */}
            <line x1="22" y1="68" x2="498" y2="68" stroke="#D2D2D7" strokeDasharray="3 3" />
            <line x1="22" y1="136" x2="498" y2="136" stroke="#D2D2D7" strokeDasharray="3 3" />

            {/* Stylized Nusantara Island Contours */}
            {/* Sumatra */}
            <path
              d="M 48 46 L 84 42 L 132 104 L 118 126 L 72 95 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            {/* Jawa & Bali */}
            <path
              d="M 132 142 L 220 151 L 252 162 L 236 171 L 139 158 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            {/* Kalimantan */}
            <path
              d="M 186 52 L 252 45 L 268 92 L 222 115 L 188 97 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            {/* Sulawesi */}
            <path
              d="M 286 52 L 328 58 L 310 88 L 326 117 L 288 119 L 283 86 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            {/* Nusa Tenggara & Maluku */}
            <path
              d="M 263 162 L 360 167 L 356 178 L 268 174 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            <path
              d="M 365 77 L 390 84 L 381 120 L 358 108 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />
            {/* Papua */}
            <path
              d="M 405 95 L 480 106 L 491 153 L 444 156 L 408 129 Z"
              fill="#D4E0DA"
              stroke="#6E8B7D"
              strokeWidth="1.2"
            />

            {/* Network Backbone Arcs */}
            <path
              d="M 92 86 Q 140 128 184 155 T 278 94 T 428 133"
              fill="none"
              stroke="#9A793A"
              strokeWidth="2"
              className="animate-dash-flow"
            />

            {/* Clickable Regional Beacon Nodes */}
            {MAP_NODES.map((node) => {
              const isSelected = selectedRegion === node.regionName;
              return (
                <g
                  key={node.id}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`Filter peta ${node.shortTitle}`}
                  onClick={() => onSelectRegion(node.regionName)}
                  onMouseEnter={() => setHoveredRegion(node.regionName)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRegion(node.regionName);
                    }
                  }}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected || hoveredRegion === node.regionName ? 17 : 13}
                    fill="none"
                    stroke={node.color}
                    strokeWidth="2.2"
                    className="animate-beacon-ring"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected || hoveredRegion === node.regionName ? 9 : 7}
                    fill={node.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <rect
                    x={node.x - 84}
                    y={node.y + 13}
                    width="168"
                    height="28"
                    rx="14"
                    fill={isSelected ? '#31473E' : '#FFFFFF'}
                    stroke={isSelected ? '#B39150' : '#D2D2D7'}
                    strokeWidth="1"
                  />
                  <text
                    x={node.x}
                    y={node.y + 32}
                    textAnchor="middle"
                    className={`text-[13.5px] font-semibold ${isSelected ? 'fill-white' : 'fill-[#1D1D1F]'}`}
                  >
                    {node.badgeLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Region Detail Card */}
        <div
          data-testid="region-detail-card"
          className="mt-4 space-y-3 rounded-xl bg-[#F5F5F7] p-4 text-[#1D1D1F]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[15.5px] font-semibold text-[#7A5E25]">
                Detail Wilayah Interaktif ({activeRegionRow.schoolsCount} SD Mitra - {activeRegionRow.teachersVerified.toLocaleString('id-ID')} Guru)
              </div>
              <div className="font-display text-[20px] font-semibold text-[#1D1D1F]">{activeRegionRow.region}</div>
            </div>
            <div className="font-mono-num text-[15.5px] font-semibold text-[#31473E]">
              {copy.parityInline}: {activeRegionRow.biasParityRatio.toFixed(2)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-y border-black/[0.08] py-2.5 text-[15.5px]">
            <div>
              <div className="font-medium text-[#6E6E73]">Rata TPACK</div>
              <div className="font-mono-num text-[20px] font-semibold text-[#1D1D1F]">
                {activeRegionRow.avgTpack.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="font-medium text-[#6E6E73]">Rasio Lit : Num</div>
              <div className="font-mono-num text-[20px] font-semibold text-[#1D1D1F]">
                {activeRec.literacyRatio}
              </div>
            </div>
            <div>
              <div className="font-medium text-[#6E6E73]">Dampak AKM</div>
              <div className="font-mono-num text-[20px] font-semibold text-[#31473E]">
                +{activeRegionRow.literacyNumeracyGainPct}%
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-[16.5px] text-[#424245]">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#9A793A]" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-[#1D1D1F]">Rekomendasi Modul Otomatis:</strong>{' '}
              {activeRec.moduleTitle} - {activeRec.focusNote}
            </div>
          </div>
        </div>
      </div>

      {/* Right: 3T Intervention Simulator & Dynamic Gap-Narrowing Curve */}
      <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-6">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.08] pb-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">
                <Sliders className="h-4.5 w-4.5 text-[#9A793A]" aria-hidden="true" />
                {copy.simKicker}
              </div>
              <h2 className="mt-0.5 font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
                {copy.simTitle}
              </h2>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-[15px] text-[#6E6E73]">Penyempitan Kesenjangan</div>
              <div className="text-[20px] font-semibold text-[#31473E]">
                -<AnimatedNumber value={projection.gapNarrowedPct} formatter={(v) => v.toFixed(1)} />% Gap
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[17px] font-semibold text-[#1D1D1F]">
              <label htmlFor="intervention-3t-slider">{copy.simSliderLabel}</label>
              <div className="font-mono-num font-semibold text-[#7A5E25]">{interventionPct}%</div>
            </div>
            <input
              id="intervention-3t-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={interventionPct}
              onChange={(e) => setInterventionPct(Number(e.target.value))}
              className="mt-2 w-full accent-[#31473E]"
            />
          </div>

          <div className="mt-4 rounded-xl bg-[#F5F5F7] p-3">
            <svg
              viewBox={`0 0 ${cw} ${ch}`}
              className="h-48 w-full overflow-visible"
              role="img"
              aria-label="Kurva proyeksi penyempitan kesenjangan literasi SD Perkotaan dan Wilayah 3T"
            >
              {[60, 70, 80, 90].map((v) => {
                const y = padY + ph - ((v - 55) / 35) * ph;
                return (
                  <g key={v}>
                    <line x1={padX} y1={y} x2={cw - padX} y2={y} stroke="#D2D2D7" strokeDasharray="3 3" />
                    <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-[#6E6E73] font-mono-num text-[14px]">
                      {v}%
                    </text>
                  </g>
                );
              })}

              {/* Baseline 3T (no intervention) */}
              <polyline
                fill="none"
                stroke="#86868B"
                strokeWidth="1.8"
                strokeDasharray="4 4"
                points={baseline3tLine}
              />

              {/* Urban trajectory */}
              <polyline fill="none" stroke="#31473E" strokeWidth="2.8" points={urbanLine} />

              {/* 3T with Intervention trajectory */}
              <polyline
                fill="none"
                stroke="#9A793A"
                strokeWidth="3.2"
                points={intervention3tLine}
                style={{ transition: 'all 250ms ease' }}
              />

              {projection.points.map((pt, i) => {
                const u = toXY(i, pt.urbanLiteracy);
                const r = toXY(i, pt.rural3tWithIntervention);
                return (
                  <g key={pt.month}>
                    <circle cx={u.x} cy={u.y} r="3.5" fill="#31473E" />
                    <circle cx={r.x} cy={r.y} r="4" fill="#9A793A" stroke="#FFFFFF" strokeWidth="1.2" />
                    <text x={u.x} y={ch - 2} textAnchor="middle" className="fill-[#424245] text-[14.5px]">
                      {pt.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="mt-4 space-y-3 border-t border-black/[0.08] pt-4 text-[16px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center gap-1.5 font-medium text-[#31473E]">
                <div className="h-3 w-3 rounded-sm bg-[#31473E]" />
                Perkotaan
              </div>
              <div className="inline-flex items-center gap-1.5 font-medium text-[#7A5E25]">
                <div className="h-3 w-3 rounded-sm bg-[#9A793A]" />
                3T + Intervensi ({interventionPct}%)
              </div>
              <div className="inline-flex items-center gap-1.5 text-[#6E6E73]">
                <div className="h-3 w-3 rounded-sm bg-[#86868B]" />
                3T Baseline
              </div>
            </div>
            <div className="font-mono-num font-semibold text-[#7A5E25]">
              Sisa Gap: {projection.projectedGapPct}%
            </div>
          </div>

          {/* National Impact Projection Summary Card */}
          <div
            data-testid="national-impact-summary"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5D3AF] bg-[#FAF6EC] px-4 py-3 text-[#1D1D1F]"
          >
            <div className="flex items-center gap-2.5">
              <TrendingUp className="h-5 w-5 shrink-0 text-[#9A793A]" aria-hidden="true" />
              <div>
                <div className="text-[16px] font-semibold text-[#7A5E25]">
                  Ringkasan Proyeksi Dampak Nasional
                </div>
                <div className="text-[15.5px] text-[#424245]">
                  {totalNationalSchools.toLocaleString('id-ID')} SD &amp; {totalNationalTeachers.toLocaleString('id-ID')} Guru Non-ASN Terhubung
                </div>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-[17.5px] font-semibold text-[#1D1D1F]">
                +{Math.round(interventionPct * 0.28 + 12)}% Kenaikan Literasi 3T
              </div>
              <div className="text-[15px] font-semibold text-[#7A5E25]">Indeks Paritas Bias ≥ 0.96</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
