import { REQUIRED_STUDENT_FIELDS } from '../data/defaultPmbState';
import { AdmissionMetrics, ApplicantRecord } from '../types/pmb';

export function computeMetrics(applicant: ApplicantRecord): AdmissionMetrics {
  const totalFields = REQUIRED_STUDENT_FIELDS.length;
  const filledFields = REQUIRED_STUDENT_FIELDS.filter((key) => {
    const val = applicant.student[key];
    return typeof val === 'string' && val.trim().length > 0;
  }).length;
  const dataPct = Math.round((filledFields / totalFields) * 100);

  const requiredDocs = applicant.documents.filter((doc) => doc.required);
  const totalDocs = requiredDocs.length;
  const uploadedDocs = requiredDocs.filter((doc) => doc.status !== 'unuploaded').length;
  const verifiedDocs = requiredDocs.filter((doc) => doc.status === 'verified').length;
  const docPct = Math.round((uploadedDocs / totalDocs) * 100);

  const requiredBills = applicant.finances.filter((bill) => bill.requiredForCard);
  const requiredBillsCount = requiredBills.length;
  const paidRequiredBillsCount = requiredBills.filter((b) => b.status === 'paid').length;
  const pendingRequiredBillsCount = requiredBills.filter((b) => b.status === 'pending').length;
  const totalRequiredAmount = requiredBills.reduce((acc, b) => acc + b.amount, 0);
  const paidRequiredAmount = requiredBills
    .filter((b) => b.status === 'paid')
    .reduce((acc, b) => acc + b.amount, 0);
  const financePct =
    requiredBillsCount > 0
      ? Math.round((paidRequiredBillsCount / requiredBillsCount) * 100)
      : 100;

  const overallPct = Math.round(dataPct * 0.35 + docPct * 0.35 + financePct * 0.3);

  const isDataComplete = filledFields === totalFields;
  const isDocsUploaded = uploadedDocs === totalDocs;
  const isDocsVerified = verifiedDocs === totalDocs;
  const isFinanceCleared = paidRequiredBillsCount === requiredBillsCount;
  const isAllRequirementsComplete =
    isDataComplete && isDocsVerified && isFinanceCleared;

  let currentStep = 2;
  if (isDataComplete && !isDocsUploaded) {
    currentStep = 3;
  } else if (isDataComplete && isDocsUploaded && !isFinanceCleared) {
    currentStep = 4;
  } else if (
    isDataComplete &&
    isDocsUploaded &&
    isFinanceCleared &&
    !isDocsVerified
  ) {
    currentStep = 4;
  } else if (
    isAllRequirementsComplete &&
    !applicant.examCompleted &&
    applicant.graduationStatus === 'dalam_proses'
  ) {
    currentStep = 5;
  } else if (
    applicant.examCompleted ||
    applicant.graduationStatus !== 'dalam_proses'
  ) {
    currentStep = 6;
  }

  return {
    filledFields,
    totalFields,
    dataPct,
    uploadedDocs,
    verifiedDocs,
    totalDocs,
    docPct,
    requiredBillsCount,
    paidRequiredBillsCount,
    pendingRequiredBillsCount,
    totalRequiredAmount,
    paidRequiredAmount,
    financePct,
    overallPct,
    currentStep,
    isDataComplete,
    isDocsUploaded,
    isDocsVerified,
    isFinanceCleared,
    isAllRequirementsComplete,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatTimestampNow(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart}, ${timePart}`;
}

export function getGraduationLabel(status: ApplicantRecord['graduationStatus']): string {
  if (status === 'lulus') return 'Lulus Seleksi';
  if (status === 'tidak_lulus') return 'Tidak Lulus';
  return 'Dalam Proses';
}

export function getApplicantPhotoUrl(applicant: ApplicantRecord): string | undefined {
  if (applicant.photoUrl && applicant.photoUrl.trim().length > 0) {
    return applicant.photoUrl;
  }
  const fotoDoc = applicant.documents.find(
    (d) =>
      d.id === 'foto' &&
      Boolean(d.previewUrl) &&
      d.fileType.startsWith('image/')
  );
  return fotoDoc?.previewUrl;
}

export function compressImageToDataUrl(
  file: File,
  maxSizePx = 480
): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(undefined);
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!rawUrl) {
        resolve(undefined);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSizePx / Math.max(img.width, img.height));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
