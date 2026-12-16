export type NavSection =
  | 'dashboard'
  | 'smart-classroom'
  | 'assessment'
  | 'wallet-merit'
  | 'big-data'
  | 'pedagogy'
  | 'ledger'
  | 'settings';

export type SdPhase = 'Fase A (Kelas 1–2)' | 'Fase B (Kelas 3–4)' | 'Fase C (Kelas 5–6)';

export type AssessorStatus = 'Disetujui Asesor' | 'Menunggu Asesor' | 'Banding Diajukan' | 'Perlu Revisi';

export interface TeacherProfile {
  name: string;
  school: string;
  phase: SdPhase;
  employmentStatus: string;
  nuptk: string;
  dapodikActive: boolean;
  email: string;
  region: string;
  avatarUrl?: string;
  logoUrl?: string;
}

export interface NotificationPrefs {
  txEmail: boolean;
  pedagogyReminder: boolean;
  burnoutGuardrail: boolean;
  iotDigest: boolean;
}

export interface TpackBreakdown {
  contentAccuracy: number; // max 15
  contentStructure: number; // max 10
  contentOriginality: number; // max 10
  pedagogyEngagement: number; // max 15
  pedagogyDiction: number; // max 10
  pedagogyAssessment: number; // max 10
  techRelevance: number; // max 15
  techMediaQuality: number; // max 5
  ethicsAndBiasGuard: number; // max 10
}

export interface PortfolioItem {
  id: string;
  title: string;
  subject: string;
  phase: SdPhase;
  format: 'Modul & IoT Telemetry' | 'Video Praktik & Vision' | 'Instrumen AKM/PISA-like' | 'Refleksi Pedagogik';
  uploadedAt: string;
  summary: string;
  autoCapturedByIoT: boolean;
  privacyConsentVerified: boolean;
  tpack: TpackBreakdown;
  aiRecommendedScore: number;
  assessorVerifiedScore: number | null;
  assessorCode: string;
  assessorStatus: AssessorStatus;
  burnoutSavedMinutes: number;
  blockchainHash: string;
  appealReason?: string;
  evidenceImageUrl?: string;
  evidenceImageName?: string;
}

export interface KhdCategoryAllocation {
  id: 'connectivity' | 'software' | 'hardware';
  label: string;
  description: string;
  allocated: number;
  spent: number;
}

export interface MeritBadge {
  id: string;
  title: string;
  criteria: string;
  issuedAt: string;
  credentialHash: string;
  lptkEndorser: string;
  points: number;
}

export interface BlockchainTransaction {
  id: string;
  blockNumber: number;
  timestamp: string;
  category: 'KHD Auto-Release' | 'Merit Smart Contract' | 'Restricted Spending' | 'Credential Anchor';
  description: string;
  amountIdr: number;
  status: 'Terverifikasi PoA' | 'Ditahan Audit' | 'Menunggu Konsensus';
  txHash: string;
  validators: string[];
  smartContractRule: string;
}

export interface PoaCertificateData {
  id: string;
  title: string;
  subtitle: string;
  recipientName: string;
  schoolName: string;
  issuedAt: string;
  blockNumber?: number;
  txHash: string;
  validators: string[];
  smartContractRule: string;
  amountLabel?: string;
  statusLabel: string;
  logoUrl?: string;
}

export type SchoolCondition = 'pelosok-3t' | 'kota';

export interface IoTSensorSnapshot {
  classroomId: string;
  activePresetId: string;
  schoolCondition: SchoolCondition;
  isLiveStreaming: boolean;
  studentAttendance: number;
  studentCapacity: number;
  studentTalkRatioPct: number;
  visualAttentionPct: number;
  boardInteractionsCount: number;
  ambientTempC: number;
  illuminanceLux: number;
  co2Ppm: number;
  edgePrivacyMaskActive: boolean;
  classroomPhotoUrl?: string;
  capturedEvents: {
    id: string;
    time: string;
    sensor: string;
    observation: string;
    pedagogicSignal: string;
  }[];
}

export interface PedagogyModule {
  id: string;
  order: number;
  title: string;
  description: string;
  durationMinutes: number;
  phaseFocus: string;
  completed: boolean;
  tpackGain: number;
  keyTakeaways: string[];
}

export interface HexahelixNode {
  id: 'pemerintah' | 'akademisi' | 'bisnis' | 'masyarakat' | 'media' | 'perbankan';
  label: string;
  shortLabel: string;
  roleTitle: string;
  contribution: string;
  metrics: string;
}
