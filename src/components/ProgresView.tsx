import { Check, X } from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import { formatRupiah, getGraduationLabel } from '../utils/metrics';
import { StatusLabel, StatusKind } from './StatusLabel';

interface ProgresViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onSimulateVerifyAll: () => void;
  onOpenEntranceTest: () => void;
  onDownloadCardPdf: () => void;
}

interface TimelineStep {
  num: number;
  title: string;
  desc: string;
  visualState: 'done' | 'failed' | 'current' | 'locked';
  statusKind: StatusKind;
  statusLabel: string;
  action?: {
    label: string;
    onClick: () => void;
    variant: 'primary' | 'outline';
  };
}

export function ProgresView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onSimulateVerifyAll,
  onOpenEntranceTest,
  onDownloadCardPdf,
}: ProgresViewProps) {
  const {
    isDataComplete,
    isDocsUploaded,
    isDocsVerified,
    isFinanceCleared,
    isAllRequirementsComplete,
    currentStep,
  } = metrics;
  const { examCompleted, examScore, student, registrationNumber, graduationStatus } =
    applicant;

  const isProdiSelected = Boolean(student.prodi && student.prodi.trim().length > 0);

  const steps: TimelineStep[] = [
    {
      num: 1,
      title: 'Buat Akun, Verifikasi Email & Login Dashboard',
      desc: `Akun ${siteConfig.institutionShortName} telah dibuat, email (${student.email || '-'}) terverifikasi, dan Anda aktif di portal dengan nomor peserta ${registrationNumber}.`,
      visualState: 'done',
      statusKind: 'success',
      statusLabel: 'Selesai',
    },
    {
      num: 2,
      title: 'Mengisi Formulir Data Diri & Dokumen Persyaratan',
      desc: `Melengkapi biodata (${metrics.filledFields}/${metrics.totalFields} kolom wajib) serta mengunggah seluruh dokumen persyaratan (${metrics.uploadedDocs}/${metrics.totalDocs} diunggah · ${metrics.verifiedDocs}/${metrics.totalDocs} terverifikasi).`,
      visualState:
        isDataComplete && isDocsVerified
          ? 'done'
          : !isDataComplete || !isDocsUploaded || !isDocsVerified
            ? 'current'
            : 'locked',
      statusKind:
        isDataComplete && isDocsVerified
          ? 'success'
          : isDataComplete && isDocsUploaded
            ? 'info'
            : 'warning',
      statusLabel:
        isDataComplete && isDocsVerified
          ? 'Lengkap & Terverifikasi'
          : !isDataComplete
            ? `Data ${metrics.dataPct}%`
            : !isDocsUploaded
              ? `Dokumen ${metrics.uploadedDocs}/${metrics.totalDocs}`
              : 'Menunggu Verifikasi Admin',
      action: !isDataComplete
        ? {
            label: 'Isi Formulir Data Diri',
            onClick: () => onNavigate('datadiri'),
            variant: 'primary',
          }
        : !isDocsUploaded
          ? {
              label: 'Unggah Dokumen',
              onClick: () => onNavigate('dokumen'),
              variant: 'primary',
            }
          : !isDocsVerified
            ? {
                label: 'Simulasi Verifikasi Admin',
                onClick: onSimulateVerifyAll,
                variant: 'outline',
              }
            : undefined,
    },
    {
      num: 3,
      title: 'Memilih Program Studi (1 Pilihan)',
      desc: isProdiSelected
        ? `Program studi tujuan telah dipilih: ${student.prodi} (${student.track || 'Gelombang 1 - Reguler'}).`
        : `Anda belum memilih program studi tujuan di ${siteConfig.institutionShortName}. Pilih 1 program studi pada formulir Data Diri.`,
      visualState: isProdiSelected ? 'done' : 'current',
      statusKind: isProdiSelected ? 'success' : 'warning',
      statusLabel: isProdiSelected ? student.prodi : 'Belum Dipilih',
      action: !isProdiSelected
        ? {
            label: 'Pilih Program Studi',
            onClick: () => onNavigate('datadiri'),
            variant: 'primary',
          }
        : undefined,
    },
    {
      num: 4,
      title: 'Melakukan Pembayaran Pendaftaran & Tes Kesehatan',
      desc: `Melunasi biaya pendaftaran dan tes kesehatan (${formatRupiah(
        metrics.paidRequiredAmount
      )} / ${formatRupiah(metrics.totalRequiredAmount)}).`,
      visualState: isFinanceCleared
        ? 'done'
        : isDataComplete && isProdiSelected
          ? 'current'
          : 'locked',
      statusKind: isFinanceCleared
        ? 'success'
        : metrics.pendingRequiredBillsCount > 0
          ? 'info'
          : 'warning',
      statusLabel: isFinanceCleared
        ? 'Lunas'
        : metrics.pendingRequiredBillsCount > 0
          ? 'Menunggu Verifikasi'
          : 'Belum Lunas',
      action: !isFinanceCleared
        ? {
            label: 'Lakukan Pembayaran',
            onClick: () => onNavigate('keuangan'),
            variant: isDataComplete ? 'primary' : 'outline',
          }
        : undefined,
    },
    {
      num: 5,
      title: 'Mengisi Tes Masuk (Ujian Seleksi CBT)',
      desc: isAllRequirementsComplete
        ? examCompleted
          ? `Anda telah mengisi dan menyelesaikan Tes Masuk CBT ${siteConfig.institutionShortName} dengan skor ${examScore ?? 0}/100.`
          : 'Seluruh formulir, dokumen, pemilihan prodi, dan pembayaran telah terpenuhi. Silakan isi Tes Masuk CBT sekarang.'
        : 'Tes Masuk CBT dapat diisi setelah Data Diri & Prodi lengkap, dokumen terverifikasi, dan pembayaran wajib lunas.',
      visualState: examCompleted
        ? 'done'
        : isAllRequirementsComplete
          ? 'current'
          : 'locked',
      statusKind: examCompleted
        ? 'success'
        : isAllRequirementsComplete
          ? 'info'
          : 'muted',
      statusLabel: examCompleted
        ? `Selesai (Skor ${examScore ?? 0}/100)`
        : isAllRequirementsComplete
          ? 'Siap Mengisi Tes Masuk'
          : 'Terkunci',
      action: isAllRequirementsComplete
        ? examCompleted
          ? {
              label: 'Unduh Kartu Peserta (PDF)',
              onClick: onDownloadCardPdf,
              variant: 'outline',
            }
          : {
              label: 'Isi Tes Masuk Sekarang',
              onClick: onOpenEntranceTest,
              variant: 'primary',
            }
        : undefined,
    },
    {
      num: 6,
      title: `Pengumuman Kelulusan, Cetak Kartu & Selesai`,
      desc:
        graduationStatus === 'lulus'
          ? `Selamat! Anda dinyatakan LULUS pada program studi ${student.prodi}.${
              applicant.adminNote ? ` Catatan: ${applicant.adminNote}` : ''
            }`
          : graduationStatus === 'tidak_lulus'
            ? `Mohon maaf, Anda dinyatakan TIDAK LULUS pada gelombang ini.${
                applicant.adminNote ? ` Catatan: ${applicant.adminNote}` : ''
              }`
            : `Setelah mengisi Tes Masuk, panitia PMB ${siteConfig.institutionShortName} akan mengumumkan hasil kelulusan (Lulus / Tidak Lulus) dan peserta dapat mengunduh kartu resmi PDF.`,
      visualState:
        graduationStatus === 'lulus'
          ? 'done'
          : graduationStatus === 'tidak_lulus'
            ? 'failed'
            : examCompleted
              ? 'current'
              : 'locked',
      statusKind:
        graduationStatus === 'lulus'
          ? 'success'
          : graduationStatus === 'tidak_lulus'
            ? 'danger'
            : examCompleted
              ? 'info'
              : 'muted',
      statusLabel: getGraduationLabel(graduationStatus),
      action:
        graduationStatus !== 'dalam_proses'
          ? {
              label: 'Lihat Pengumuman & Unduh PDF',
              onClick: () => onNavigate('pengumuman'),
              variant: 'primary',
            }
          : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
        <div className="text-xs font-medium text-slate-500">
          Alur Pendaftaran Siswa {siteConfig.institutionShortName}
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Progres Pendaftaran: Tahap {currentStep} dari 6
        </h2>
        <p className="text-sm text-slate-600">
          Ikuti alur dari verifikasi akun, pengisian data & pilihan prodi, pembayaran, tes masuk, hingga pengumuman kelulusan.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <ol className="relative space-y-6">
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            return (
              <li key={step.num} className="relative pl-12">
                {!isLast && (
                  <span
                    className={`absolute left-[15px] top-9 bottom-[-24px] w-px ${
                      step.visualState === 'done' ? 'bg-emerald-300' : 'bg-slate-200'
                    }`}
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-semibold tabular-nums border ${
                    step.visualState === 'done'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : step.visualState === 'failed'
                        ? 'bg-red-600 border-red-600 text-white'
                        : step.visualState === 'current'
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  {step.visualState === 'done' ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : step.visualState === 'failed' ? (
                    <X className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    step.num
                  )}
                </span>

                <div className={!isLast ? 'pb-6 border-b border-slate-100' : ''}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3
                      className={`font-display text-base font-bold ${
                        step.visualState === 'locked'
                          ? 'text-slate-500'
                          : 'text-slate-900'
                      }`}
                    >
                      {step.num}. {step.title}
                    </h3>
                    <StatusLabel kind={step.statusKind} label={step.statusLabel} />
                  </div>

                  <p
                    className={`mt-1.5 text-sm leading-relaxed max-w-3xl ${
                      step.visualState === 'locked'
                        ? 'text-slate-400'
                        : 'text-slate-600'
                    }`}
                  >
                    {step.desc}
                  </p>

                  {step.action && (
                    <div className="mt-3.5">
                      <button
                        type="button"
                        onClick={step.action.onClick}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                          step.action.variant === 'primary'
                            ? 'bg-teal-600 hover:bg-teal-700 text-white'
                            : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {step.action.label}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
