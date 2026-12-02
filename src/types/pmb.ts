export type UserRole = 'student' | 'admin';

export type TabId =
  | 'dashboard'
  | 'datadiri'
  | 'dokumen'
  | 'keuangan'
  | 'progres'
  | 'cetakkartu'
  | 'pengumuman';

export type AdminTabId =
  | 'home'
  | 'applicants'
  | 'verification'
  | 'announcements'
  | 'master'
  | 'settings';

export type DocumentStatus = 'unuploaded' | 'pending' | 'verified';

export type PaymentStatus = 'unpaid' | 'pending' | 'paid';

export type GraduationStatus = 'dalam_proses' | 'lulus' | 'tidak_lulus';

export interface StudentData {
  fullName: string;
  nik: string;
  nisn: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  religion: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  schoolName: string;
  gradYear: string;
  track: string;
  prodi: string;
  parentName: string;
  parentJob: string;
  parentPhone: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  desc: string;
  required: boolean;
}

export interface DocumentItem {
  id: string;
  name: string;
  desc: string;
  required: boolean;
  status: DocumentStatus;
  fileName: string;
  fileSize: string;
  fileType: string;
  previewUrl?: string;
  uploadedAt?: string;
  verifiedAt?: string;
}

export interface FinanceTemplate {
  id: string;
  title: string;
  category: 'pendaftaran' | 'kesehatan' | 'daftar_ulang';
  description: string;
  amount: number;
  dueDate: string;
  requiredForCard: boolean;
}

export interface FinanceItem {
  id: string;
  title: string;
  category: 'pendaftaran' | 'kesehatan' | 'daftar_ulang';
  description: string;
  amount: number;
  dueDate: string;
  requiredForCard: boolean;
  status: PaymentStatus;
  paymentMethod?: string;
  virtualAccount: string;
  senderAccount?: string;
  senderName?: string;
  proofFileName?: string;
  proofFileSize?: string;
  proofFileType?: string;
  proofPreviewUrl?: string;
  paidAt?: string;
  verifiedAt?: string;
}

export interface PaymentAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  note?: string;
}

export interface ApplicantRecord {
  id: string;
  registrationNumber: string;
  registeredAt: string;
  password: string;
  student: StudentData;
  documents: DocumentItem[];
  finances: FinanceItem[];
  examCompleted: boolean;
  examScore?: number;
  graduationStatus: GraduationStatus;
  adminNote?: string;
  emailVerified?: boolean;
  verificationCode?: string;
  photoUrl?: string;
}

export interface AnnouncementItem {
  id: string;
  date: string;
  category?: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  institutionShortName: string;
  institutionFullName: string;
  academicYear: string;
  whatsappContact: string;
  officeHours: string;
  deadlineDate: string;
  examDate: string;
  announcementDate: string;
  loginHeadline: string;
  loginDescription: string;
  prodiOptions: string[];
  trackOptions: string[];
  paymentMethods: string[];
  paymentAccounts: PaymentAccount[];
  documentTemplates: DocumentTemplate[];
  financeTemplates: FinanceTemplate[];
  announcements: AnnouncementItem[];
}

export type AuthSession =
  | { role: 'student'; applicantId: string }
  | { role: 'admin'; adminName: string; adminEmail: string };

export interface PmbAppState {
  authSession: AuthSession | null;
  siteConfig: SiteConfig;
  applicants: ApplicantRecord[];
}

export interface AdmissionMetrics {
  filledFields: number;
  totalFields: number;
  dataPct: number;
  uploadedDocs: number;
  verifiedDocs: number;
  totalDocs: number;
  docPct: number;
  requiredBillsCount: number;
  paidRequiredBillsCount: number;
  pendingRequiredBillsCount: number;
  totalRequiredAmount: number;
  paidRequiredAmount: number;
  financePct: number;
  overallPct: number;
  currentStep: number;
  isDataComplete: boolean;
  isDocsUploaded: boolean;
  isDocsVerified: boolean;
  isFinanceCleared: boolean;
  isAllRequirementsComplete: boolean;
}
