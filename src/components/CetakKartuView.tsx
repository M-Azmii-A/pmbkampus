import { useRef } from 'react';
import {
  FileDown,
  Printer,
  HeartPulse,
  CheckCircle2,
  AlertCircle,
  Camera,
  UserRound,
} from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import {
  formatRupiah,
  getApplicantPhotoUrl,
  getGraduationLabel,
} from '../utils/metrics';
import { StatusLabel } from './StatusLabel';

interface CetakKartuViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onDownloadPdf: () => void;
  onUploadPhoto?: (file: File) => void;
}

export function CetakKartuView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onDownloadPdf,
  onUploadPhoto,
}: CetakKartuViewProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const { student, registrationNumber, examCompleted, examScore, graduationStatus } =
    applicant;
  const canPrintFinal = metrics.isAllRequirementsComplete;
  const photoUrl = getApplicantPhotoUrl(applicant);

  const requirements = [
    {
      id: 'req-data',
      label: 'Kelengkapan Data Diri & Pilihan Program Studi',
      detail: `${metrics.filledFields}/${metrics.totalFields} kolom wajib (${metrics.dataPct}%)`,
      done: metrics.isDataComplete,
      tab: 'datadiri' as TabId,
      cta: 'Lengkapi Data',
    },
    {
      id: 'req-docs',
      label: 'Verifikasi Dokumen Persyaratan',
      detail: `${metrics.verifiedDocs}/${metrics.totalDocs} berkas wajib terverifikasi`,
      done: metrics.isDocsVerified,
      tab: 'dokumen' as TabId,
      cta: 'Cek Dokumen',
    },
    {
      id: 'req-fin',
      label: 'Pelunasan Biaya Pendaftaran & Tes Kesehatan',
      detail: `${metrics.paidRequiredBillsCount}/${metrics.requiredBillsCount} tagihan wajib lunas`,
      done: metrics.isFinanceCleared,
      tab: 'keuangan' as TabId,
      cta: 'Buka Keuangan',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Cetak Kartu Peserta PMB
          </h2>
          <p className="text-sm text-slate-600">
            Unduh kartu peserta resmi berfoto dalam format PDF setelah seluruh persyaratan pendaftaran selesai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!canPrintFinal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Browser</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={!canPrintFinal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold whitespace-nowrap transition-colors"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Unduh Kartu (PDF)</span>
          </button>
        </div>
      </div>

      {/* Requirement Verification Gate */}
      <div className="no-print bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {canPrintFinal ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            )}
            <span className="text-sm font-bold text-slate-900">
              {canPrintFinal
                ? 'Semua syarat terpenuhi — Kartu Peserta PDF siap diunduh'
                : 'Syarat pencetakan kartu belum lengkap'}
            </span>
          </div>
          <StatusLabel
            kind={canPrintFinal ? 'success' : 'warning'}
            label={canPrintFinal ? 'Siap Cetak PDF' : 'Belum Lengkap'}
          />
        </div>

        {requirements.map((req) => (
          <div
            key={req.id}
            className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3">
              {req.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              )}
              <div>
                <span className="font-semibold text-slate-900">{req.label}</span>
                <span className="text-slate-400 mx-2" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600 tabular-nums">{req.detail}</span>
              </div>
            </div>

            {!req.done && (
              <button
                type="button"
                onClick={() => onNavigate(req.tab)}
                className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold whitespace-nowrap self-start sm:self-auto"
              >
                {req.cta}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Printable Official Card Preview */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
              <HeartPulse className="w-6 h-6 text-teal-400" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display font-bold text-lg text-slate-900">
                {siteConfig.institutionFullName}
              </div>
              <div className="text-xs text-slate-500">
                Kartu Peserta Penerimaan Mahasiswa Baru · Tahun Akademik {siteConfig.academicYear}
              </div>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs text-slate-500">Nomor Pendaftaran</div>
            <div className="font-mono font-bold text-lg text-teal-700 tabular-nums">
              {registrationNumber}
            </div>
          </div>
        </div>

        {/* Biodata + Pas Foto 3x4 */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-sm">
            <div>
              <div className="text-xs text-slate-500">Nama Lengkap</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {student.fullName || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">NIK / NISN</div>
              <div className="font-mono text-slate-900 tabular-nums mt-0.5">
                {student.nik || '-'} / {student.nisn || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Tempat, Tanggal Lahir</div>
              <div className="font-medium text-slate-900 mt-0.5 tabular-nums">
                {student.birthPlace || '-'}, {student.birthDate || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Asal Sekolah</div>
              <div className="font-medium text-slate-900 mt-0.5">
                {student.schoolName || '-'} ({student.gradYear || '-'})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Jalur Pendaftaran</div>
              <div className="font-medium text-slate-900 mt-0.5">
                {student.track || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Pilihan Program Studi</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {student.prodi || '-'}
              </div>
            </div>
          </div>

          {/* Pas Foto 3x4 Frame */}
          <div className="shrink-0 flex flex-col items-center gap-2 self-center md:self-start">
            <div className="w-[114px] h-[152px] rounded-lg border border-slate-300 bg-slate-50 overflow-hidden flex flex-col items-center justify-center text-center relative">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={`Pas Foto ${student.fullName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="px-3 space-y-1.5 text-slate-400">
                  <UserRound className="w-8 h-8 mx-auto text-slate-300" aria-hidden="true" />
                  <div className="text-[11px] font-semibold text-slate-500 leading-tight">
                    Pas Foto
                    <br />3 x 4 cm
                  </div>
                </div>
              )}
            </div>

            {onUploadPhoto && (
              <>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onUploadPhoto(file);
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 whitespace-nowrap transition-colors"
                >
                  <Camera className="w-3 h-3 text-teal-600" aria-hidden="true" />
                  <span>{photoUrl ? 'Ganti Foto' : 'Unggah Foto 3x4'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-600 space-y-1">
            <div>
              Kelengkapan Data:{' '}
              <strong className="tabular-nums text-slate-900">{metrics.dataPct}%</strong> ·
              Dokumen Terverifikasi:{' '}
              <strong className="tabular-nums text-slate-900">
                {metrics.verifiedDocs}/{metrics.totalDocs}
              </strong>{' '}
              · Administrasi Keuangan:{' '}
              <strong className="tabular-nums text-slate-900">
                {formatRupiah(metrics.paidRequiredAmount)}
              </strong>
            </div>
            {examCompleted && (
              <div className="font-medium text-slate-800 tabular-nums">
                Skor Ujian Seleksi CBT: {examScore ?? 88}/100
              </div>
            )}
          </div>

          <StatusLabel
            kind={
              graduationStatus === 'lulus'
                ? 'success'
                : graduationStatus === 'tidak_lulus'
                  ? 'danger'
                  : canPrintFinal
                    ? 'info'
                    : 'warning'
            }
            label={
              graduationStatus !== 'dalam_proses'
                ? getGraduationLabel(graduationStatus)
                : canPrintFinal
                  ? 'Siap Mengikuti Ujian'
                  : 'Menunggu Kelengkapan'
            }
          />
        </div>
      </div>
    </div>
  );
}
