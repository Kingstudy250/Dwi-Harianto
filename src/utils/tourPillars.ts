import { NavSection } from '../types/edusync';

export interface TourPillarStep {
  stepNumber: number;
  section: NavSection;
  title: string;
  highlight: string;
  explanation: string;
}

export const TOUR_PILLAR_STEPS: TourPillarStep[] = [
  {
    stepNumber: 1,
    section: 'smart-classroom',
    title: 'Cyber-Physical & Smart Classroom IoT (Kota vs. Pelosok 3T)',
    highlight: 'Pilar 1 dari 5 - Otomatisasi Kelas & Privacy Shield',
    explanation:
      'Menampilkan simulasi ruang kelas kota dengan papan pintar serta mode SD Pelosok/3T dengan kotak Edge hemat daya surya 94%, sinkronisasi offline otomatis, dan sensor Edge-AI Privacy Shield yang memburamkan wajah murid.',
  },
  {
    stepNumber: 2,
    section: 'assessment',
    title: 'Multimodal AI & Zero-Burnout Assessment (Scan LKS/RPP)',
    highlight: 'Pilar 2 dari 5 - Hemat 82% Waktu Administrasi Guru',
    explanation:
      'Menggabungkan 3 sinyal kelas (Teks, Suara, Visual) dan pemindai laser OCR pada foto LKS/RPP asli untuk memetakan skor TPACK, mengaudit bias antarwilayah, serta mencatat menit waktu kerja guru yang berhasil dihemat.',
  },
  {
    stepNumber: 3,
    section: 'wallet-merit',
    title: 'Merit-Based Recognition & Smart Contract KHD (Anti-Fraud)',
    highlight: 'Pilar 3 dari 5 - Dual-Layer KHD & Bonus Prestasi',
    explanation:
      'Memisahkan dompet bantuan kuota/alat mengajar (Restricted Spending yang menolak transaksi hiburan) dari pencairan insentif merit berbasis aturan Smart Contract IF-THEN dan medali jenjang karier guru.',
  },
  {
    stepNumber: 4,
    section: 'ledger',
    title: 'Blockchain PoA Ledger & Sertifikat Digital',
    highlight: 'Pilar 4 dari 5 - Konsorsium 4 Lembaga & Anti-Potongan',
    explanation:
      'Setiap transaksi bantuan dan kredensial merit dikunci secara permanen oleh 4 validator resmi (Kemendikdasmen, Kemenkeu, Bank/PSP, LPTK) lengkap dengan sertifikat digital SHA-256 dan uji anti-manipulasi blok.',
  },
  {
    stepNumber: 5,
    section: 'big-data',
    title: 'Big Data Pedagogik Nusantara',
    highlight: 'Pilar 5 dari 5 - Pemerataan Kualitas Kota & Wilayah 3T',
    explanation:
      'Memantau distribusi TPACK, rasio keadilan evaluasi lintas fasilitas (Indeks Keadilan Kota & Pelosok), serta simulasi dampak bantuan perangkat dan modul LPTK terhadap kesenjangan literasi wilayah 3T.',
  },
];

export function getNextTourStepIndex(currentIndex: number, direction: 'next' | 'prev'): number {
  const total = TOUR_PILLAR_STEPS.length;
  if (direction === 'next') {
    return (currentIndex + 1) % total;
  }
  return (currentIndex - 1 + total) % total;
}
