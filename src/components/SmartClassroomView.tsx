import React from 'react';
import {
  BatteryCharging,
  Camera,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Thermometer,
  Users,
  WifiOff,
} from 'lucide-react';
import { CLASSROOM_PRESETS } from '../data/seedData';
import { IoTSensorSnapshot, SchoolCondition } from '../types/edusync';
import { LanguageMode } from '../utils/languageTerms';
import { SmartClassroomVideoPlayer } from './SmartClassroomVideoPlayer';
import { EdgePrivacyPhotoCard } from './EdgePrivacyPhotoCard';
import { NavSectionIcon } from './NavIcons';

interface SmartClassroomViewProps {
  iotSnapshot: IoTSensorSnapshot;
  languageMode: LanguageMode;
  onSelectPreset: (presetId: string) => void;
  onSelectSchoolCondition: (condition: SchoolCondition) => void;
  onToggleLive: () => void;
  onSendCaptureToAssessment: () => void;
  onUpdateClassroomPhoto: (dataUrl: string | undefined) => void;
  onSyncTelemetryTick?: (sample: {
    visualAttentionPct: number;
    studentTalkRatioPct: number;
    boardInteractionsDelta: number;
    ambientTempC: number;
    co2Ppm: number;
    illuminanceLux: number;
  }) => void;
}

export const SmartClassroomView: React.FC<SmartClassroomViewProps> = ({
  iotSnapshot,
  languageMode,
  onSelectPreset,
  onSelectSchoolCondition,
  onToggleLive,
  onSendCaptureToAssessment,
  onUpdateClassroomPhoto,
  onSyncTelemetryTick,
}) => {
  const activePreset =
    CLASSROOM_PRESETS.find((p) => p.id === iotSnapshot.activePresetId) ?? CLASSROOM_PRESETS[0];
  const isRural = iotSnapshot.schoolCondition === 'pelosok-3t';

  return (
    <div className="space-y-5">
      {/* Cyber-Physical Classroom Hero & Interactive Video Simulation */}
      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SmartClassroomVideoPlayer
            presetId={iotSnapshot.activePresetId}
            presetLabel={activePreset.label}
            schoolCondition={iotSnapshot.schoolCondition}
            studentAttendance={iotSnapshot.studentAttendance}
            studentCapacity={iotSnapshot.studentCapacity}
            isLiveTelemetry={iotSnapshot.isLiveStreaming}
            onSyncTelemetryTick={onSyncTelemetryTick}
          />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:col-span-5 lg:p-6">
          <div>
            <p className="text-[16px] font-semibold text-[#7A5E25]">
              {iotSnapshot.classroomId} - {activePreset.subject} - {activePreset.phase}
            </p>
            <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1D1D1F] sm:text-[32px]">
              {languageMode === 'pelosok'
                ? 'Kelas Pintar & Kotak Simpan Offline 3T'
                : 'Smart Classroom IoT & Edge Privacy Capture'}
            </h1>
            <p className="mt-2 text-[17.5px] leading-relaxed text-[#424245]">
              {languageMode === 'pelosok'
                ? 'Simulasi kelas nyata menunjukan bagaimana alat tetap mencatat keaktifan belajar meskipun tanpa sinyal internet, sambil menjaga wajah anak tetap disamarkan.'
                : 'Simulasi video langsung menunjukkan interaksi papan pintar atau kotak Edge 3T hemat daya, spektrum Edge Audio Prosody, serta penyamaran wajah otomatis sebelum bukti dikirim ke asesmen AI.'}
            </p>

            {/* School Condition Toggle (SD Pelosok / 3T vs SD Kota) */}
            <div className="mt-4">
              <div className="text-[16px] font-semibold text-[#1D1D1F]">
                Kondisi Fasilitas Sekolah Dasar
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onSelectSchoolCondition('pelosok-3t')}
                  aria-pressed={isRural}
                  className={`flex items-start gap-2 rounded-xl p-3.5 text-left text-[15.5px] font-semibold transition-colors ${
                    isRural
                      ? 'bg-[#31473E] text-white'
                      : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                  }`}
                >
                  <WifiOff
                    className={`mt-0.5 h-4 w-4 shrink-0 ${isRural ? 'text-[#E3C992]' : 'text-[#7A5E25]'}`}
                    aria-hidden="true"
                  />
                  <div>SD Pelosok / 3T (Kotak Edge Hemat Daya &amp; Simpan Offline)</div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectSchoolCondition('kota')}
                  aria-pressed={!isRural}
                  className={`flex items-start gap-2 rounded-xl p-3.5 text-left text-[15.5px] font-semibold transition-colors ${
                    !isRural
                      ? 'bg-[#31473E] text-white'
                      : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                  }`}
                >
                  <NavSectionIcon section="smart-classroom" active={!isRural} className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>SD Kota (Papan Pintar)</div>
                </button>
              </div>
            </div>

            {isRural && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF6EC] px-4 py-3 text-[15.5px] text-[#1D1D1F]">
                <div className="flex items-center gap-2 font-semibold">
                  <BatteryCharging className="h-4 w-4 shrink-0 text-[#7A5E25]" aria-hidden="true" />
                  <div>Surya 94% - Offline ↔ Sinkron Aktif</div>
                </div>
                <div className="shrink-0 font-semibold text-[#31473E] whitespace-nowrap">Memori Aman</div>
              </div>
            )}

            <div className="mt-4">
              <label htmlFor="classroom-preset" className="block text-[16px] font-semibold text-[#1D1D1F]">
                {languageMode === 'pelosok' ? 'Pelajaran SD yang Sedang Berlangsung' : 'Sesi Pembelajaran SD yang Dipantau'}
              </label>
              <select
                id="classroom-preset"
                value={iotSnapshot.activePresetId}
                onChange={(e) => onSelectPreset(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] font-medium text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                {CLASSROOM_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 rounded-xl bg-[#F5F5F7] p-4 text-[16px] text-[#424245]">
              <div className="font-semibold text-[#31473E]">
                {languageMode === 'pelosok' ? 'Status Alat Kelas: ' : 'Status Stream Sensor: '}
                {iotSnapshot.isLiveStreaming
                  ? 'Sinkronisasi Berjalan Langsung'
                  : 'Mode Pratinjau Simulasi'}
              </div>
              <p className="mt-0.5 leading-relaxed">
                {languageMode === 'pelosok'
                  ? 'Tekan tombol di bawah untuk melihat angka keaktifan kelas berubah otomatis mengikuti simulasi.'
                  : 'Aktifkan telemetri untuk menyinkronkan angka sensor di bawah secara langsung mengikuti kejadian dalam video simulasi.'}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onToggleLive}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-[16px] font-medium transition-colors whitespace-nowrap ${
                iotSnapshot.isLiveStreaming
                  ? 'bg-[#9A793A] text-white hover:bg-[#82642D]'
                  : 'border border-[#31473E] bg-transparent text-[#31473E] hover:bg-[#31473E]/5'
              }`}
            >
              {iotSnapshot.isLiveStreaming ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  {languageMode === 'pelosok' ? 'Jeda Pemantauan' : 'Jeda Telemetri IoT'}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                  {languageMode === 'pelosok' ? 'Jalankan Pemantauan Langsung' : 'Aktifkan Telemetri IoT'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onSendCaptureToAssessment}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#31473E] px-5 py-2.5 text-[16px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
            >
              <Send className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
              {languageMode === 'pelosok' ? 'Kirim Bukti Kelas ke Penilaian' : 'Kirim Bukti IoT ke Asesmen AI'}
            </button>
          </div>
        </div>
      </section>

      {/* 4 IoT Sensor Telemetry Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between text-[16px] font-semibold text-[#6E6E73]">
            <div>{isRural ? 'Alat Peraga & Papan Tulis' : 'Smart Interactive Board'}</div>
            <NavSectionIcon section="smart-classroom" className="h-5 w-5 shrink-0" />
          </div>
          <div className="mt-2 font-mono-num text-[32px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {iotSnapshot.boardInteractionsCount} {isRural ? 'interaksi' : 'sentuhan'}
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            {isRural
              ? 'Partisipasi murid maju mengerjakan alat peraga kertas lipat / papan'
              : 'Partisipasi murid langsung pada papan tulis digital'}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between text-[16px] font-semibold text-[#6E6E73]">
            <div>{languageMode === 'pelosok' ? 'Keaktifan Diskusi Suara' : 'Edge Audio & Prosody'}</div>
            <Mic className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono-num text-[32px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {iotSnapshot.studentTalkRatioPct}% dialog
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            {languageMode === 'pelosok'
              ? 'Suara dihitung lokal di kotak alat tanpa menyimpan rekaman murid'
              : 'Audio diproses lokal tanpa menyimpan rekaman suara mentah'}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between text-[16px] font-semibold text-[#6E6E73]">
            <div>{languageMode === 'pelosok' ? 'Pelindung Wajah Murid' : 'Edge Vision Anonymizer'}</div>
            <Camera className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono-num text-[32px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {iotSnapshot.visualAttentionPct}% atensi
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            Wajah peserta didik SD disamarkan otomatis di perangkat sekolah
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F]">
          <div className="flex items-center justify-between text-[16px] font-semibold text-[#6E6E73]">
            <div>{languageMode === 'pelosok' ? 'Kenyamanan Ruang Kelas' : 'Ergonomi & Udara Kelas'}</div>
            <Thermometer className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono-num text-[30px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F]">
            {iotSnapshot.ambientTempC.toFixed(1)}°C - {iotSnapshot.co2Ppm} ppm
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-[#6E6E73]">
            Pencahayaan {iotSnapshot.illuminanceLux} lux - Kondisi belajar nyaman
          </p>
        </div>
      </section>

      {/* Real Classroom Photo & Interactive Before-After Edge Privacy Shield */}
      <EdgePrivacyPhotoCard
        languageMode={languageMode}
        photoUrl={iotSnapshot.classroomPhotoUrl}
        onUpdatePhoto={onUpdateClassroomPhoto}
      />

      {/* Auto-Captured Zero-Burnout Evidence Feed */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {languageMode === 'pelosok'
                ? 'Catatan Bukti Mengajar Otomatis (Guru Tidak Perlu Ngetik)'
                : 'Rekam Bukti Pedagogik Otomatis (Zero-Burnout Feed)'}
            </h2>
            <p className="mt-0.5 text-[17px] text-[#6E6E73]">
              {languageMode === 'pelosok'
                ? 'Setiap kegiatan di kelas tersimpan rapi menjadi bukti penilaian tanpa perlu ditulis ulang malam hari'
                : 'Setiap sinyal IoT terkonversi menjadi bukti portofolio TPACK tanpa pengetikan ulang oleh guru'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[16px] font-semibold text-[#31473E] whitespace-nowrap">
            <ShieldCheck className="h-5 w-5 text-[#7A5E25]" aria-hidden="true" />
            Anonimisasi Wajah &amp; Suara Aktif
          </div>
        </div>

        <div className="mt-4 divide-y divide-black/[0.08]">
          {iotSnapshot.capturedEvents.map((ev) => (
            <div key={ev.id} className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-[15.5px] font-medium text-[#6E6E73]">
                  <strong className="font-mono-num text-[#7A5E25]">{ev.time} WIB</strong> - {ev.sensor}
                </p>
                <p className="text-[18px] text-[#1D1D1F]">{ev.observation}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-[#31473E] shrink-0">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {ev.pedagogicSignal}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#F5F5F7] px-4 py-3 text-[16px] text-[#424245]">
          <Users className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
          <p>
            Perlindungan Peserta Didik: Foto atau metrik kelas hanya diproses untuk ringkasan mengajar sesuai persetujuan komite orang tua/wali murid.
          </p>
        </div>
      </section>
    </div>
  );
};
