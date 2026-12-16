import React, { useRef, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, ImagePlus, RotateCcw } from 'lucide-react';
import { NotificationPrefs, SdPhase, TeacherProfile } from '../types/edusync';
import { TEACHER_AVATAR_URL } from '../data/seedData';
import { compressImageFile } from '../utils/imageCompression';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { BrandLogo } from './BrandLogo';

interface SettingsViewProps {
  languageMode: LanguageMode;
  profile: TeacherProfile;
  prefs: NotificationPrefs;
  onSaveProfile: (updated: TeacherProfile) => void;
  onUpdatePrefs: (updated: NotificationPrefs) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  languageMode,
  profile,
  prefs,
  onSaveProfile,
  onUpdatePrefs,
}) => {
  const copy = getAppCopy(languageMode).settings;
  const [name, setName] = useState(profile.name);
  const [school, setSchool] = useState(profile.school);
  const [phase, setPhase] = useState<SdPhase>(profile.phase);
  const [email, setEmail] = useState(profile.email);
  const [region, setRegion] = useState(profile.region);
  const [avatarNotice, setAvatarNotice] = useState<string | null>(null);
  const [logoNotice, setLogoNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const activeAvatar = profile.avatarUrl || TEACHER_AVATAR_URL;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setAvatarNotice(null);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 900, quality: 0.78 });
      onSaveProfile({
        ...profile,
        name: name.trim() || profile.name,
        school: school.trim() || profile.school,
        phase,
        email: email.trim() || profile.email,
        region: region.trim() || profile.region,
        avatarUrl: compressed.dataUrl,
      });
      setAvatarNotice(
        `Foto profil diperbarui (${compressed.width}x${compressed.height}px, ${compressed.compressedSizeKb} KB).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto profil.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLogoNotice(null);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 400, quality: 0.85 });
      onSaveProfile({
        ...profile,
        name: name.trim() || profile.name,
        school: school.trim() || profile.school,
        phase,
        email: email.trim() || profile.email,
        region: region.trim() || profile.region,
        logoUrl: compressed.dataUrl,
      });
      setLogoNotice(
        `Gambar dimasukkan ke dalam logo (${compressed.width}x${compressed.height}px, ${compressed.compressedSizeKb} KB).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses gambar logo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (name.trim().length < 3) {
      setError('Nama lengkap pendidik minimal 3 karakter.');
      return;
    }
    if (school.trim().length < 5) {
      setError('Nama Sekolah Dasar minimal 5 karakter.');
      return;
    }
    if (!email.includes('@')) {
      setError('Format alamat email sekolah tidak valid.');
      return;
    }

    onSaveProfile({
      ...profile,
      name: name.trim(),
      school: school.trim(),
      phase,
      email: email.trim(),
      region: region.trim(),
    });
    setSavedNotice('Perubahan profil pendidik SD dan preferensi akun berhasil disimpan.');
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-7">
        <div className="border-b border-black/[0.08] pb-3.5">
          <div className="text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">{copy.kicker}</div>
          <h1 className="mt-1 font-display text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            {copy.title}
          </h1>
        </div>

        {/* Real Teacher Photo Upload + Circular Preview */}
        <div className="mt-4 flex flex-col gap-4 rounded-xl bg-[#F5F5F7] p-4 text-[#1D1D1F] sm:flex-row sm:items-center">
          <img
            src={activeAvatar}
            alt={`Foto profil ${profile.name}`}
            referrerPolicy="no-referrer"
            className="h-20 w-20 shrink-0 rounded-full border-2 border-[#B39150] object-cover object-center"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <div className="text-[18px] font-semibold text-[#1D1D1F]">Foto Profil Pendidik SD</div>
              <p className="text-[15.5px] text-[#6E6E73]">
                Foto langsung tampil di navigasi dan kartu sambutan beranda (dikompresi otomatis maks 900px agar aman di penyimpanan lokal).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={avatarInputRef}
                id="profile-avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15.5px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
              >
                <Camera className="h-4.5 w-4.5 text-[#E3C992]" aria-hidden="true" />
                Unggah Foto Profil Asli
              </button>
              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveProfile({ ...profile, avatarUrl: undefined });
                    setAvatarNotice('Foto profil dikembalikan ke avatar bawaan.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15.5px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#ECECEE] whitespace-nowrap"
                >
                  <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
                  Gunakan Foto Bawaan
                </button>
              )}
            </div>
            {avatarNotice && (
              <div role="status" className="text-[15.5px] font-semibold text-[#31473E]">
                {avatarNotice}
              </div>
            )}
          </div>
        </div>

        {/* Custom Logo Upload + Preview */}
        <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#E5D3AF] bg-[#FAF6EC] p-4 text-[#1D1D1F] sm:flex-row sm:items-center">
          <BrandLogo
            logoUrl={profile.logoUrl}
            size="lg"
            alt="Pratinjau logo NUSANTARA-EDUSYNC"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <div className="text-[18px] font-semibold text-[#1D1D1F]">Logo Aplikasi &amp; Sekolah</div>
              <p className="text-[15.5px] text-[#424245]">
                Masukkan gambar ke dalam logo utama di bilah navigasi, kartu beranda, tab browser, dan sertifikat digital PoA.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={logoInputRef}
                id="profile-logo-upload"
                data-testid="logo-upload-input"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9A793A] px-4 py-2 text-[15.5px] font-semibold text-white transition-colors hover:bg-[#82642D] whitespace-nowrap"
              >
                <ImagePlus className="h-4.5 w-4.5 text-white" aria-hidden="true" />
                Masukkan Gambar ke Logo
              </button>
              {profile.logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveProfile({ ...profile, logoUrl: undefined });
                    setLogoNotice('Logo dikembalikan ke lambang resmi NUSANTARA-EDUSYNC.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2 text-[15.5px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] whitespace-nowrap"
                >
                  <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
                  Gunakan Logo Bawaan
                </button>
              )}
            </div>
            {logoNotice && (
              <div role="status" className="text-[15.5px] font-semibold text-[#31473E]">
                {logoNotice}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-status" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Status Kepegawaian &amp; NUPTK
              </label>
              <input
                id="profile-status"
                type="text"
                readOnly
                value={`${profile.employmentStatus} - ${profile.nuptk}`}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 font-mono-num text-[16.5px] text-[#6E6E73]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-school" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Instansi Sekolah Dasar
              </label>
              <input
                id="profile-school"
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-phase" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Fase Mengajar Utama
              </label>
              <select
                id="profile-phase"
                value={phase}
                onChange={(e) => setPhase(e.target.value as SdPhase)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              >
                <option value="Fase A (Kelas 1–2)">Fase A (Kelas 1–2)</option>
                <option value="Fase B (Kelas 3–4)">Fase B (Kelas 3–4)</option>
                <option value="Fase C (Kelas 5–6)">Fase C (Kelas 5–6)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-email" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Email Institusi
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-region" className="block text-[16px] font-semibold text-[#1D1D1F]">
                Wilayah Dinas Pendidikan
              </label>
              <input
                id="profile-region"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-[#FEF2F2] p-3.5 text-[16.5px] text-[#7F1D1D]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <div>{error}</div>
            </div>
          )}

          {savedNotice && (
            <div role="status" className="flex items-start gap-2 rounded-xl border border-[#31473E]/20 bg-[#F5F5F7] p-3.5 text-[16.5px] font-semibold text-[#1D1D1F]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
              <div>{savedNotice}</div>
            </div>
          )}

          <button
            type="submit"
            className="rounded-full bg-[#31473E] px-6 py-3 text-[17px] font-semibold text-white transition-colors hover:bg-[#24372F]"
          >
            Simpan Perubahan
          </button>
        </form>
      </section>

      <section className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F] lg:col-span-5">
        <div>
          <div className="border-b border-black/[0.08] pb-3.5">
            <h2 className="font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F]">
              {copy.notifTitle}
            </h2>
            <p className="mt-1 text-[17px] text-[#6E6E73]">{copy.notifSubtitle}</p>
          </div>

          <div className="mt-4 divide-y divide-black/[0.08]">
            {[
              {
                key: 'txEmail' as const,
                label: 'Notifikasi Transaksi Smart Contract',
                desc: 'Kirim ringkasan saat KHD atau Merit Insentif cair.',
              },
              {
                key: 'pedagogyReminder' as const,
                label: 'Pengingat Modul Pedagogik SD',
                desc: 'Notifikasi mingguan untuk modul akselerasi TPACK.',
              },
              {
                key: 'burnoutGuardrail' as const,
                label: 'Mode Hening Zero-Burnout (Setelah 17.00 WIB)',
                desc: 'Tahan notifikasi non-darurat di luar jam sekolah.',
              },
              {
                key: 'iotDigest' as const,
                label: 'Ringkasan Harian Smart Classroom IoT',
                desc: 'Rekap otomatis keterlibatan siswa tiap akhir sesi ajar.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="text-[18px] font-semibold text-[#1D1D1F]">{item.label}</div>
                  <div className="mt-0.5 text-[16px] text-[#6E6E73]">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, [item.key]: e.target.checked })
                  }
                  className="h-5 w-5 shrink-0 rounded accent-[#31473E]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#E5D3AF] bg-[#FAF6EC] p-4 text-[#1D1D1F]">
          <div className="text-[16px] font-semibold text-[#7A5E25]">
            Ringkasan Kepatuhan Data &amp; Identitas Pendidik
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-3 text-[16px]">
            <div className="rounded-lg bg-white px-3.5 py-2.5">
              <div className="text-[15px] text-[#6E6E73]">Status Dapodik</div>
              <div className="mt-0.5 font-semibold text-[#31473E]">
                {profile.dapodikActive ? 'Terhubung Aktif' : 'Perlu Sinkronisasi'}
              </div>
            </div>
            <div className="rounded-lg bg-white px-3.5 py-2.5">
              <div className="text-[15px] text-[#6E6E73]">Enkripsi Lokal</div>
              <div className="mt-0.5 font-semibold text-[#1D1D1F]">Zero-PII UU PDP</div>
            </div>
          </div>
          <p className="mt-3 text-[16px] leading-relaxed text-[#424245]">
            Semua preferensi notifikasi, foto profil, dan penyesuaian identitas sekolah tersimpan aman di perangkat Anda tanpa membocorkan data murid ke jaringan luar.
          </p>
        </div>
      </section>
    </div>
  );
};
