/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  createBaseDocuments,
  createBaseFinances,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_PMB_STATE,
  DEFAULT_SITE_CONFIG,
  STORAGE_KEY,
} from './data/defaultPmbState';
import {
  compressImageToDataUrl,
  computeMetrics,
  formatFileSize,
  formatTimestampNow,
  getGraduationLabel,
} from './utils/metrics';
import {
  downloadAdminApplicantsReportPdf,
  downloadApplicantCardPdf,
} from './utils/pdfExport';
import {
  AdminTabId,
  AnnouncementItem,
  ApplicantRecord,
  DocumentItem,
  DocumentTemplate,
  FinanceItem,
  FinanceTemplate,
  GraduationStatus,
  PmbAppState,
  SiteConfig,
  StudentData,
  TabId,
} from './types/pmb';
import { LoginPortal } from './components/LoginPortal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { ProgresView } from './components/ProgresView';
import { DokumenView } from './components/DokumenView';
import { KeuanganView } from './components/KeuanganView';
import { DataDiriView } from './components/DataDiriView';
import { CetakKartuView } from './components/CetakKartuView';
import { PengumumanView } from './components/PengumumanView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AdminHomeView } from './components/AdminHomeView';
import {
  AdminAnnouncementsTab,
  AdminMasterConfigTab,
  AdminSettingsTab,
  AdminVerificationTab,
} from './components/AdminCmsTabs';
import {
  ConfirmResetModal,
  DocumentPreviewModal,
  PreviewPayload,
} from './components/Modals';
import { EntranceTestModal } from './components/EntranceTestModal';

function loadInitialState(): PmbAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PmbAppState>;
      if (parsed && Array.isArray(parsed.applicants) && parsed.applicants.length > 0) {
        return {
          authSession: parsed.authSession ?? null,
          siteConfig: {
            ...DEFAULT_SITE_CONFIG,
            ...(parsed.siteConfig ?? {}),
            paymentAccounts:
              parsed.siteConfig?.paymentAccounts &&
              parsed.siteConfig.paymentAccounts.length > 0
                ? parsed.siteConfig.paymentAccounts
                : DEFAULT_PAYMENT_ACCOUNTS,
          },
          applicants: parsed.applicants,
        };
      }
    }
  } catch {
    // Fallback to default state
  }
  return structuredClone(DEFAULT_PMB_STATE);
}

export default function App() {
  const [state, setState] = useState<PmbAppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTabId>('home');
  const [adminVerificationFocus, setAdminVerificationFocus] = useState<
    'all' | 'docs' | 'payments'
  >('all');
  const [focusedApplicantId, setFocusedApplicantId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewPayload, setPreviewPayload] = useState<PreviewPayload | null>(null);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const loggedInStudent = useMemo(() => {
    if (state.authSession?.role !== 'student') return null;
    const studentSession = state.authSession;
    return (
      state.applicants.find((a) => a.id === studentSession.applicantId) ?? null
    );
  }, [state.authSession, state.applicants]);

  const studentMetrics = useMemo(
    () => (loggedInStudent ? computeMetrics(loggedInStudent) : undefined),
    [loggedInStudent]
  );

  const pendingDocsCount = useMemo(
    () =>
      state.applicants.reduce(
        (sum, app) =>
          sum + app.documents.filter((d) => d.status === 'pending').length,
        0
      ),
    [state.applicants]
  );

  const pendingBillsCount = useMemo(
    () =>
      state.applicants.reduce(
        (sum, app) =>
          sum + app.finances.filter((f) => f.status === 'pending').length,
        0
      ),
    [state.applicants]
  );

  const pendingVerificationCount = pendingDocsCount + pendingBillsCount;

  const showToast = (msg: string) => setToastMessage(msg);

  const updateApplicant = (
    applicantId: string,
    updater: (prev: ApplicantRecord) => ApplicantRecord
  ) => {
    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((app) =>
        app.id === applicantId ? updater(app) : app
      ),
    }));
  };

  const updateSiteConfig = (updater: (prev: SiteConfig) => SiteConfig) => {
    setState((prev) => ({
      ...prev,
      siteConfig: updater(prev.siteConfig),
    }));
  };

  // Auth Handlers
  const handleStudentLogin = (applicantId: string) => {
    const found = state.applicants.find((a) => a.id === applicantId);
    if (!found) return;
    setState((prev) => ({
      ...prev,
      authSession: { role: 'student', applicantId },
    }));
    setActiveTab('dashboard');
    setMobileMenuOpen(false);
    showToast(`Selamat datang, ${found.student.fullName}.`);
  };

  const buildNewApplicant = (payload: {
    registrationNumber?: string;
    fullName: string;
    email: string;
    phone?: string;
    schoolName?: string;
    prodi?: string;
    track?: string;
    password: string;
    emailVerified?: boolean;
    verificationCode?: string;
  }): ApplicantRecord => {
    const nextNum = 104 + state.applicants.length;
    const suffix = String(nextNum).padStart(5, '0');
    const regNumber = payload.registrationNumber?.trim() || `AND-2025-${suffix}`;
    const regSuffix = regNumber.slice(-5).replace(/\D/g, '') || suffix;
    const newId = `app-${Date.now()}`;

    return {
      id: newId,
      registrationNumber: regNumber,
      registeredAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      password: payload.password,
      student: {
        fullName: payload.fullName,
        nik: '',
        nisn: '',
        birthPlace: '',
        birthDate: '',
        gender: '',
        religion: '',
        email: payload.email,
        phone: payload.phone || '',
        city: '',
        address: '',
        schoolName: payload.schoolName || '',
        gradYear: '2025',
        track: payload.track ?? (state.siteConfig.trackOptions[0] || ''),
        prodi: payload.prodi ?? '',
        parentName: '',
        parentJob: '',
        parentPhone: '',
      },
      documents: createBaseDocuments('empty', state.siteConfig.documentTemplates),
      finances: createBaseFinances(
        regSuffix,
        'empty',
        state.siteConfig.financeTemplates
      ),
      examCompleted: false,
      graduationStatus: 'dalam_proses',
      emailVerified: payload.emailVerified ?? true,
      verificationCode: payload.verificationCode,
    };
  };

  const generateOtpCode = () =>
    String(Math.floor(100000 + Math.random() * 900000));

  const handleStudentRegister = (payload: {
    fullName: string;
    email: string;
    password: string;
  }): ApplicantRecord => {
    const otp = generateOtpCode();
    const newRecord = buildNewApplicant({
      ...payload,
      prodi: '',
      track: state.siteConfig.trackOptions[0] || 'Gelombang 1 - Reguler',
      emailVerified: false,
      verificationCode: otp,
    });

    setState((prev) => ({
      ...prev,
      applicants: [newRecord, ...prev.applicants],
    }));
    showToast(
      `Akun dibuat! Silakan cek kode verifikasi email untuk ${newRecord.student.email}.`
    );
    return newRecord;
  };

  const handleVerifyStudentEmail = (applicantId: string) => {
    updateApplicant(applicantId, (app) => ({
      ...app,
      emailVerified: true,
    }));
    showToast('Email berhasil diverifikasi! Silakan login kembali untuk masuk ke dashboard.');
  };

  const handleResendVerificationCode = (applicantId: string): string => {
    const nextCode = generateOtpCode();
    updateApplicant(applicantId, (app) => ({
      ...app,
      verificationCode: nextCode,
    }));
    showToast('Kode verifikasi baru telah dikirim ke email Anda.');
    return nextCode;
  };

  const handleAdminLogin = (adminName: string, adminEmail: string) => {
    setState((prev) => ({
      ...prev,
      authSession: { role: 'admin', adminName, adminEmail },
    }));
    setActiveAdminTab('home');
    setAdminVerificationFocus('all');
    setMobileMenuOpen(false);
    showToast(`Berhasil masuk sebagai Admin (${adminName}).`);
  };

  const handleLogout = () => {
    setState((prev) => ({
      ...prev,
      authSession: null,
    }));
    setPreviewPayload(null);
    setMobileMenuOpen(false);
    showToast('Anda telah keluar dari portal.');
  };

  // Student Portal Handlers
  const handleSaveStudent = (updated: StudentData) => {
    if (!loggedInStudent) return;
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      student: updated,
    }));
    showToast(
      `Data diri calon mahasiswa ${state.siteConfig.institutionShortName} berhasil disimpan.`
    );
  };

  const handleUploadDocFile = async (docId: string, file: File) => {
    if (!loggedInStudent) return;
    const isImage = file.type.startsWith('image/');
    const previewUrl = isImage ? await compressImageToDataUrl(file, 480) : undefined;
    const nowStr = formatTimestampNow();

    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      photoUrl: docId === 'foto' && previewUrl ? previewUrl : app.photoUrl,
      documents: app.documents.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'pending',
              fileName: file.name,
              fileSize: formatFileSize(file.size),
              fileType: file.type || 'application/octet-stream',
              previewUrl,
              uploadedAt: nowStr,
              verifiedAt: undefined,
            }
          : doc
      ),
    }));
    const targetDoc = loggedInStudent.documents.find((d) => d.id === docId);
    showToast(`Berkas "${targetDoc?.name ?? file.name}" berhasil diunggah.`);
  };

  const handleUploadCardPhoto = async (file: File) => {
    if (!loggedInStudent) return;
    if (!file.type.startsWith('image/')) {
      showToast('Format foto harus berupa JPG atau PNG.');
      return;
    }
    const compressedUrl = await compressImageToDataUrl(file, 480);
    if (!compressedUrl) {
      showToast('Gagal memproses gambar pas foto.');
      return;
    }
    const nowStr = formatTimestampNow();
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      photoUrl: compressedUrl,
      documents: app.documents.map((doc) =>
        doc.id === 'foto'
          ? {
              ...doc,
              status: doc.status === 'verified' ? 'verified' : 'pending',
              fileName: file.name,
              fileSize: formatFileSize(file.size),
              fileType: file.type || 'image/jpeg',
              previewUrl: compressedUrl,
              uploadedAt: nowStr,
            }
          : doc
      ),
    }));
    showToast('Pas foto peserta 3x4 berhasil diperbarui untuk kartu peserta.');
  };

  const handleRemoveDoc = (docId: string) => {
    if (!loggedInStudent) return;
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      photoUrl: docId === 'foto' ? undefined : app.photoUrl,
      documents: app.documents.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'unuploaded',
              fileName: '',
              fileSize: '',
              fileType: '',
              previewUrl: undefined,
              uploadedAt: undefined,
              verifiedAt: undefined,
            }
          : doc
      ),
    }));
    showToast('Berkas dokumen dihapus.');
  };

  const handlePreviewDoc = (doc: DocumentItem) => {
    setPreviewPayload({
      title: doc.name,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      fileType: doc.fileType,
      previewUrl: doc.previewUrl,
      statusKind:
        doc.status === 'verified'
          ? 'success'
          : doc.status === 'pending'
            ? 'warning'
            : 'danger',
      statusLabel:
        doc.status === 'verified'
          ? 'Terverifikasi'
          : doc.status === 'pending'
            ? 'Menunggu Verifikasi'
            : 'Belum Diunggah',
    });
  };

  // Finance Handlers
  const handleUploadPaymentProof = (
    billId: string,
    method: string,
    file: File,
    senderAccount?: string,
    senderName?: string
  ) => {
    if (!loggedInStudent) return;
    const reader = new FileReader();
    const isImage = file.type.startsWith('image/');

    const commitProof = (previewUrl?: string) => {
      const nowStr = formatTimestampNow();
      updateApplicant(loggedInStudent.id, (app) => ({
        ...app,
        finances: app.finances.map((bill) =>
          bill.id === billId
            ? {
                ...bill,
                status: 'pending',
                paymentMethod: method,
                senderAccount: senderAccount ?? bill.senderAccount,
                senderName: senderName ?? bill.senderName,
                proofFileName: file.name,
                proofFileSize: formatFileSize(file.size),
                proofFileType: file.type || 'application/octet-stream',
                proofPreviewUrl: previewUrl,
                paidAt: nowStr,
                verifiedAt: undefined,
              }
            : bill
        ),
      }));
      showToast('Bukti transfer berhasil diunggah dan menunggu verifikasi keuangan.');
    };

    if (isImage && file.size <= 1.5 * 1024 * 1024) {
      reader.onload = () =>
        commitProof(typeof reader.result === 'string' ? reader.result : undefined);
      reader.readAsDataURL(file);
    } else if (isImage) {
      commitProof(URL.createObjectURL(file));
    } else {
      commitProof(undefined);
    }
  };

  const handleConfirmPaymentInstant = (
    billId: string,
    method: string,
    senderAccount?: string,
    senderName?: string
  ) => {
    if (!loggedInStudent) return;
    const nowStr = formatTimestampNow();
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      finances: app.finances.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              status: 'paid',
              paymentMethod: method,
              senderAccount: senderAccount ?? bill.senderAccount,
              senderName: senderName ?? bill.senderName,
              proofFileName: `va_receipt_${bill.virtualAccount}.pdf`,
              proofFileSize: '128 KB',
              proofFileType: 'application/pdf',
              paidAt: nowStr,
              verifiedAt: nowStr,
            }
          : bill
      ),
    }));
    showToast(`Pembayaran melalui ${method} berhasil dikonfirmasi Lunas.`);
  };

  const handleUpdatePaymentDetails = (
    billId: string,
    method: string,
    senderAccount: string,
    senderName: string
  ) => {
    if (!loggedInStudent) return;
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      finances: app.finances.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              paymentMethod: method,
              senderAccount: senderAccount || undefined,
              senderName: senderName || undefined,
            }
          : bill
      ),
    }));
    showToast('Informasi rekening pembayaran berhasil disimpan.');
  };

  const handleSimulateVerifyFinance = () => {
    if (!loggedInStudent) return;
    const pendingCount = loggedInStudent.finances.filter(
      (b) => b.status === 'pending'
    ).length;
    if (pendingCount === 0) return;

    const nowStr = formatTimestampNow();
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      finances: app.finances.map((bill) =>
        bill.status === 'pending'
          ? { ...bill, status: 'paid', verifiedAt: nowStr }
          : bill
      ),
    }));
    showToast(`${pendingCount} pembayaran berhasil diverifikasi Lunas.`);
  };

  const handlePreviewPaymentProof = (bill: FinanceItem) => {
    setPreviewPayload({
      title: `Bukti Pembayaran: ${bill.title}`,
      fileName: bill.proofFileName || 'bukti_transfer.jpg',
      fileSize: bill.proofFileSize || '',
      fileType: bill.proofFileType || 'image/jpeg',
      previewUrl: bill.proofPreviewUrl,
      statusKind: bill.status === 'paid' ? 'success' : 'warning',
      statusLabel: bill.status === 'paid' ? 'Lunas' : 'Menunggu Verifikasi',
    });
  };

  const handleSimulateVerifyAllDocsForStudent = () => {
    if (!loggedInStudent) return;
    handleAdminVerifyAllDocs(loggedInStudent.id);
  };

  const handleSubmitEntranceTestScore = (score: number) => {
    if (!loggedInStudent) return;
    updateApplicant(loggedInStudent.id, (app) => ({
      ...app,
      examCompleted: true,
      examScore: score,
    }));
    setTestModalOpen(false);
    showToast(`Tes Masuk selesai! Skor Anda: ${score}/100. Menunggu pengumuman kelulusan.`);
  };

  const handleDownloadActiveCardPdf = () => {
    if (!loggedInStudent || !studentMetrics) return;
    if (!studentMetrics.isAllRequirementsComplete) {
      setActiveTab('cetakkartu');
      showToast(
        'Lengkapi Data Diri, Verifikasi Dokumen, dan Keuangan terlebih dahulu.'
      );
      return;
    }
    downloadApplicantCardPdf(loggedInStudent, state.siteConfig);
    showToast(
      `Kartu Peserta ${state.siteConfig.institutionShortName} (PDF) berhasil diunduh.`
    );
  };

  // Admin Handlers: Applicants CRUD & Quick Actions
  const handleAdminAddApplicant = (payload: {
    registrationNumber?: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    schoolName: string;
    prodi: string;
    track: string;
  }) => {
    const newRecord = buildNewApplicant(payload);
    setState((prev) => ({
      ...prev,
      applicants: [newRecord, ...prev.applicants],
    }));
    showToast(
      `Pendaftar baru "${newRecord.student.fullName}" (${newRecord.registrationNumber}) berhasil ditambahkan.`
    );
  };

  const handleAdminUpdateApplicantFull = (updated: ApplicantRecord) => {
    updateApplicant(updated.id, () => updated);
    showToast(
      `Seluruh data pendaftar "${updated.student.fullName}" berhasil diperbarui.`
    );
  };

  const handleAdminDeleteApplicant = (applicantId: string) => {
    const target = state.applicants.find((a) => a.id === applicantId);
    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.filter((a) => a.id !== applicantId),
    }));
    showToast(
      `Data pendaftar "${target?.student.fullName ?? applicantId}" telah dihapus.`
    );
  };

  const handleAdminVerifySingleDoc = (applicantId: string, docId: string) => {
    const nowStr = formatTimestampNow();
    updateApplicant(applicantId, (app) => ({
      ...app,
      documents: app.documents.map((doc) =>
        doc.id === docId ? { ...doc, status: 'verified', verifiedAt: nowStr } : doc
      ),
    }));
    showToast('Dokumen berhasil diverifikasi.');
  };

  const handleAdminVerifyAllDocs = (applicantId: string) => {
    const target = state.applicants.find((a) => a.id === applicantId);
    const pendingCount =
      target?.documents.filter((d) => d.status === 'pending').length ?? 0;
    if (pendingCount === 0) {
      showToast('Tidak ada berkas yang menunggu verifikasi.');
      return;
    }

    const nowStr = formatTimestampNow();
    updateApplicant(applicantId, (app) => ({
      ...app,
      documents: app.documents.map((doc) =>
        doc.status === 'pending'
          ? { ...doc, status: 'verified', verifiedAt: nowStr }
          : doc
      ),
    }));
    showToast(`${pendingCount} berkas berhasil diverifikasi.`);
  };

  const handleAdminVerifyManyDocs = (
    items: { applicantId: string; docId: string }[],
    sectionLabel: string
  ) => {
    if (items.length === 0) return;
    const nowStr = formatTimestampNow();
    const targetMap = new Map<string, Set<string>>();
    items.forEach(({ applicantId, docId }) => {
      if (!targetMap.has(applicantId)) targetMap.set(applicantId, new Set());
      targetMap.get(applicantId)!.add(docId);
    });

    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((app) => {
        const docSet = targetMap.get(app.id);
        if (!docSet) return app;
        return {
          ...app,
          documents: app.documents.map((doc) =>
            docSet.has(doc.id)
              ? { ...doc, status: 'verified', verifiedAt: nowStr }
              : doc
          ),
        };
      }),
    }));
    showToast(
      `${items.length} berkas pada bagian "${sectionLabel}" berhasil disetujui.`
    );
  };

  const handleAdminVerifyFinanceBill = (applicantId: string, billId: string) => {
    const nowStr = formatTimestampNow();
    updateApplicant(applicantId, (app) => ({
      ...app,
      finances: app.finances.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              status: 'paid',
              paymentMethod: bill.paymentMethod || 'Transfer Bank (Admin)',
              paidAt: bill.paidAt || nowStr,
              verifiedAt: nowStr,
            }
          : bill
      ),
    }));
    showToast('Tagihan keuangan berhasil ditandai Lunas.');
  };

  const handleAdminRejectDoc = (applicantId: string, docId: string) => {
    updateApplicant(applicantId, (app) => ({
      ...app,
      documents: app.documents.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'unuploaded',
              fileName: '',
              fileSize: '',
              fileType: '',
              previewUrl: undefined,
              uploadedAt: undefined,
              verifiedAt: undefined,
            }
          : doc
      ),
    }));
    showToast('Berkas ditolak dan dikembalikan agar diunggah ulang.');
  };

  const handleAdminRejectFinanceBill = (applicantId: string, billId: string) => {
    updateApplicant(applicantId, (app) => ({
      ...app,
      finances: app.finances.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              status: 'unpaid',
              proofFileName: undefined,
              proofFileSize: undefined,
              proofFileType: undefined,
              proofPreviewUrl: undefined,
              paidAt: undefined,
              verifiedAt: undefined,
            }
          : bill
      ),
    }));
    showToast('Bukti pembayaran ditolak dan dikembalikan ke status Belum Bayar.');
  };

  const handleAdminSetGraduationStatus = (
    applicantId: string,
    status: GraduationStatus,
    examScore?: number,
    adminNote?: string
  ) => {
    updateApplicant(applicantId, (app) => ({
      ...app,
      graduationStatus: status,
      examCompleted: status !== 'dalam_proses' ? true : app.examCompleted,
      examScore: examScore !== undefined ? examScore : app.examScore,
      adminNote: adminNote?.trim() ? adminNote.trim() : undefined,
    }));
    showToast(`Status kelulusan diperbarui menjadi: ${getGraduationLabel(status)}.`);
  };

  // Admin Handlers: CMS Announcements, Master Templates & Settings
  const handleAdminUpdateAnnouncements = (next: AnnouncementItem[]) => {
    updateSiteConfig((prev) => ({
      ...prev,
      announcements: next,
    }));
    showToast('Daftar pengumuman resmi berhasil diperbarui.');
  };

  const handleAdminSyncTemplatesToApplicants = (
    docTemplates: DocumentTemplate[],
    finTemplates: FinanceTemplate[]
  ) => {
    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((app) => {
        const regSuffix = app.registrationNumber.slice(-5) || '00100';

        // Preserve existing document upload/verification states matching template id
        const syncedDocs: DocumentItem[] = docTemplates.map((tpl) => {
          const existing = app.documents.find((d) => d.id === tpl.id);
          if (existing) {
            return {
              ...existing,
              name: tpl.name,
              desc: tpl.desc,
              required: tpl.required,
            };
          }
          return {
            id: tpl.id,
            name: tpl.name,
            desc: tpl.desc,
            required: tpl.required,
            status: 'unuploaded',
            fileName: '',
            fileSize: '',
            fileType: '',
          };
        });
        const customDocs = app.documents.filter((d) =>
          d.id.startsWith('custom-doc-')
        );

        // Preserve existing payment status/proofs matching template id
        const syncedFinances: FinanceItem[] = finTemplates.map((tpl, idx) => {
          const existing = app.finances.find((f) => f.id === tpl.id);
          if (existing) {
            return {
              ...existing,
              title: tpl.title,
              category: tpl.category,
              description: tpl.description,
              amount: tpl.amount,
              dueDate: tpl.dueDate,
              requiredForCard: tpl.requiredForCard,
            };
          }
          return {
            id: tpl.id,
            title: tpl.title,
            category: tpl.category,
            description: tpl.description,
            amount: tpl.amount,
            dueDate: tpl.dueDate,
            requiredForCard: tpl.requiredForCard,
            status: 'unpaid',
            virtualAccount: `88420${idx + 1}${regSuffix}`,
          };
        });
        const customFinances = app.finances.filter((f) =>
          f.id.startsWith('custom-fin-')
        );

        return {
          ...app,
          documents: [...syncedDocs, ...customDocs],
          finances: [...syncedFinances, ...customFinances],
        };
      }),
    }));
    showToast(
      'Perubahan syarat berkas & tarif keuangan berhasil diterapkan ke semua pendaftar.'
    );
  };

  const handleAdminSaveSettings = (partial: Partial<SiteConfig>) => {
    updateSiteConfig((prev) => ({
      ...prev,
      ...partial,
    }));
    showToast('Pengaturan website & identitas kampus berhasil disimpan.');
  };

  const handleConfirmReset = () => {
    const fresh = structuredClone(DEFAULT_PMB_STATE);
    setState(fresh);
    setActiveTab('dashboard');
    setActiveAdminTab('home');
    setAdminVerificationFocus('all');
    setFocusedApplicantId(null);
    setResetModalOpen(false);
    showToast('Seluruh data simulasi berhasil direset ke kondisi awal.');
  };

  const session = state.authSession;
  const isAuthenticatedAdmin = session?.role === 'admin';
  const isAuthenticatedStudent =
    session?.role === 'student' && loggedInStudent && studentMetrics;

  return (
    <>
      {!isAuthenticatedAdmin && !isAuthenticatedStudent ? (
        <LoginPortal
          applicants={state.applicants}
          siteConfig={state.siteConfig}
          onStudentLogin={handleStudentLogin}
          onStudentRegister={handleStudentRegister}
          onVerifyStudentEmail={handleVerifyStudentEmail}
          onResendVerificationCode={handleResendVerificationCode}
          onAdminLogin={handleAdminLogin}
          onRequestReset={() => setResetModalOpen(true)}
        />
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex">
          <Sidebar
            activeRole={isAuthenticatedAdmin ? 'admin' : 'student'}
            activeTab={activeTab}
            activeAdminTab={activeAdminTab}
            verificationFocus={adminVerificationFocus}
            onSelectTab={setActiveTab}
            onSelectAdminTab={(tab, focus) => {
              setActiveAdminTab(tab);
              setAdminVerificationFocus(focus ?? 'all');
            }}
            siteConfig={state.siteConfig}
            metrics={studentMetrics}
            totalApplicants={state.applicants.length}
            pendingDocsCount={pendingDocsCount}
            pendingBillsCount={pendingBillsCount}
            isOpen={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
            onLogout={handleLogout}
            onRequestReset={() => setResetModalOpen(true)}
          />

          <div className="flex-1 lg:pl-[280px] flex flex-col min-w-0">
            <TopBar
              activeRole={isAuthenticatedAdmin ? 'admin' : 'student'}
              activeTab={activeTab}
              activeAdminTab={activeAdminTab}
              institutionShortName={state.siteConfig.institutionShortName}
              academicYear={state.siteConfig.academicYear}
              pendingVerificationCount={pendingVerificationCount}
              userName={
                isAuthenticatedAdmin
                  ? session.adminName
                  : loggedInStudent?.student.fullName || 'Calon Mahasiswa'
              }
              userSubLabel={
                isAuthenticatedAdmin
                  ? session.adminEmail
                  : loggedInStudent?.registrationNumber || ''
              }
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onOpenCardModal={() => setActiveTab('cetakkartu')}
              onOpenVerification={() => {
                setActiveAdminTab('verification');
                setAdminVerificationFocus('all');
              }}
              onExportAdminPdf={() => {
                downloadAdminApplicantsReportPdf(
                  state.applicants,
                  'Semua Pendaftar',
                  state.siteConfig
                );
                showToast('Laporan rekap pendaftar (PDF) berhasil diunduh.');
              }}
              onLogout={handleLogout}
            />

            <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-7 py-7">
              {isAuthenticatedAdmin ? (
                <>
                  {activeAdminTab === 'home' && (
                    <AdminHomeView
                      applicants={state.applicants}
                      siteConfig={state.siteConfig}
                      onNavigateAdmin={(tab, options) => {
                        setActiveAdminTab(tab);
                        if (options?.verificationFocus) {
                          setAdminVerificationFocus(options.verificationFocus);
                        } else if (tab === 'verification') {
                          setAdminVerificationFocus('all');
                        }
                        if (options?.applicantId) {
                          setFocusedApplicantId(options.applicantId);
                        }
                      }}
                    />
                  )}

                  {activeAdminTab === 'applicants' && (
                    <AdminDashboardView
                      applicants={state.applicants}
                      siteConfig={state.siteConfig}
                      initialApplicantId={focusedApplicantId}
                      onClearInitialApplicant={() => setFocusedApplicantId(null)}
                      onAddApplicant={handleAdminAddApplicant}
                      onUpdateApplicantFull={handleAdminUpdateApplicantFull}
                      onDeleteApplicant={handleAdminDeleteApplicant}
                      onVerifySingleDoc={handleAdminVerifySingleDoc}
                      onVerifyAllDocs={handleAdminVerifyAllDocs}
                      onVerifyFinanceBill={handleAdminVerifyFinanceBill}
                      onSetGraduationStatus={handleAdminSetGraduationStatus}
                    />
                  )}

                  {activeAdminTab === 'verification' && (
                    <AdminVerificationTab
                      applicants={state.applicants}
                      siteConfig={state.siteConfig}
                      focusFilter={adminVerificationFocus}
                      onChangeFocusFilter={setAdminVerificationFocus}
                      onVerifyDoc={handleAdminVerifySingleDoc}
                      onVerifyManyDocs={handleAdminVerifyManyDocs}
                      onRejectDoc={handleAdminRejectDoc}
                      onVerifyFinanceBill={handleAdminVerifyFinanceBill}
                      onRejectFinanceBill={handleAdminRejectFinanceBill}
                      onPreviewDoc={(doc, studentName) =>
                        setPreviewPayload({
                          title: `${doc.name} — ${studentName}`,
                          fileName: doc.fileName,
                          fileSize: doc.fileSize,
                          fileType: doc.fileType,
                          previewUrl: doc.previewUrl,
                          statusKind: 'warning',
                          statusLabel: 'Menunggu Verifikasi',
                        })
                      }
                      onPreviewPayment={(bill, studentName) =>
                        setPreviewPayload({
                          title: `Bukti: ${bill.title} — ${studentName}`,
                          fileName: bill.proofFileName || 'bukti_transfer.jpg',
                          fileSize: bill.proofFileSize || '',
                          fileType: bill.proofFileType || 'image/jpeg',
                          previewUrl: bill.proofPreviewUrl,
                          statusKind: 'warning',
                          statusLabel: 'Menunggu Verifikasi',
                        })
                      }
                    />
                  )}

                  {activeAdminTab === 'announcements' && (
                    <AdminAnnouncementsTab
                      announcements={state.siteConfig.announcements}
                      institutionShortName={state.siteConfig.institutionShortName}
                      onUpdateAnnouncements={handleAdminUpdateAnnouncements}
                    />
                  )}

                  {activeAdminTab === 'master' && (
                    <AdminMasterConfigTab
                      siteConfig={state.siteConfig}
                      onUpdateSiteConfig={(updater) => {
                        updateSiteConfig(updater);
                        showToast('Konfigurasi master diperbarui.');
                      }}
                      onSyncTemplatesToApplicants={
                        handleAdminSyncTemplatesToApplicants
                      }
                    />
                  )}

                  {activeAdminTab === 'settings' && (
                    <AdminSettingsTab
                      siteConfig={state.siteConfig}
                      onSaveSettings={handleAdminSaveSettings}
                    />
                  )}
                </>
              ) : (
                loggedInStudent &&
                studentMetrics && (
                  <>
                    {activeTab === 'dashboard' && (
                      <DashboardView
                        applicant={loggedInStudent}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        onNavigate={setActiveTab}
                        onOpenEntranceTest={() => setTestModalOpen(true)}
                        onOpenCardModal={() => setActiveTab('cetakkartu')}
                        onDownloadCardPdf={handleDownloadActiveCardPdf}
                      />
                    )}

                    {activeTab === 'datadiri' && (
                      <DataDiriView
                        student={loggedInStudent.student}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        onSave={handleSaveStudent}
                      />
                    )}

                    {activeTab === 'dokumen' && (
                      <DokumenView
                        documents={loggedInStudent.documents}
                        metrics={studentMetrics}
                        onUploadFile={handleUploadDocFile}
                        onRemoveDoc={handleRemoveDoc}
                        onPreviewDoc={handlePreviewDoc}
                        onSimulateVerifyAll={handleSimulateVerifyAllDocsForStudent}
                      />
                    )}

                    {activeTab === 'keuangan' && (
                      <KeuanganView
                        finances={loggedInStudent.finances}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        graduationStatus={loggedInStudent.graduationStatus}
                        onUploadPaymentProof={handleUploadPaymentProof}
                        onConfirmPaymentInstant={handleConfirmPaymentInstant}
                        onUpdatePaymentDetails={handleUpdatePaymentDetails}
                        onSimulateVerifyFinance={handleSimulateVerifyFinance}
                        onPreviewProof={handlePreviewPaymentProof}
                      />
                    )}

                    {activeTab === 'progres' && (
                      <ProgresView
                        applicant={loggedInStudent}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        onNavigate={setActiveTab}
                        onSimulateVerifyAll={handleSimulateVerifyAllDocsForStudent}
                        onOpenEntranceTest={() => setTestModalOpen(true)}
                        onDownloadCardPdf={handleDownloadActiveCardPdf}
                      />
                    )}

                    {activeTab === 'cetakkartu' && (
                      <CetakKartuView
                        applicant={loggedInStudent}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        onNavigate={setActiveTab}
                        onDownloadPdf={handleDownloadActiveCardPdf}
                        onUploadPhoto={handleUploadCardPhoto}
                      />
                    )}

                    {activeTab === 'pengumuman' && (
                      <PengumumanView
                        applicant={loggedInStudent}
                        siteConfig={state.siteConfig}
                        metrics={studentMetrics}
                        onNavigate={setActiveTab}
                        onDownloadCardPdf={handleDownloadActiveCardPdf}
                      />
                    )}
                  </>
                )
              )}
            </main>
          </div>
        </div>
      )}

      {/* Modals */}
      <DocumentPreviewModal
        preview={previewPayload}
        onClose={() => setPreviewPayload(null)}
      />

      {loggedInStudent && (
        <EntranceTestModal
          isOpen={testModalOpen}
          applicant={loggedInStudent}
          siteConfig={state.siteConfig}
          onClose={() => setTestModalOpen(false)}
          onSubmitScore={handleSubmitEntranceTestScore}
        />
      )}

      <ConfirmResetModal
        isOpen={resetModalOpen}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-700 shadow-lg flex items-center gap-2.5 text-xs font-medium max-w-sm"
        >
          <CheckCircle2
            className="w-4 h-4 text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
