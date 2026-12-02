import { ArrowRight, Calendar, CheckCircle2, Clock3, FileDown, XCircle } from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import { formatRupiah, getGraduationLabel } from '../utils/metrics';
import { StatusLabel } from './StatusLabel';

interface DashboardViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onOpenEntranceTest: () => void;
  onOpenCardModal: () => void;
  onDownloadCardPdf: () => void;
}

export function DashboardView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onOpenEntranceTest,
  onOpenCardModal,
  onDownloadCardPdf,
}: DashboardViewProps) {
  const { student, registrationNumber, examCompleted, graduationStatus } = applicant;

  let nextActionLabel = 'Lihat Kartu Peserta (PDF)';
  let onPrimaryAction = onOpenCardModal;
  let heroDescription =
    'Seluruh data diri, verifikasi dokumen, dan administrasi keuangan Anda telah lengkap. Anda dapat mengunduh Kartu Peserta dalam format PDF.';

  if (!metrics.isDataComplete) {
    nextActionLabel = 'Lengkapi Data Diri';
    onPrimaryAction = () => onNavigate('datadiri');
    heroDescription = `Tersisa ${metrics.totalFields - metrics.filledFields} kolom wajib pada Data Diri yang perlu dilengkapi sebelum batas akhir pendaftaran Gelombang 1 pada ${siteConfig.deadlineDate}.`;
  } else if (!metrics.isDocsUploaded) {
    nextActionLabel = 'Unggah Dokumen';
    onPrimaryAction = () => onNavigate('dokumen');
    heroDescription = `Tersisa ${metrics.totalDocs - metrics.uploadedDocs} dokumen persyaratan wajib ${siteConfig.institutionShortName} yang belum diunggah.`;
  } else if (!metrics.isFinanceCleared) {
    nextActionLabel = 'Selesaikan Pembayaran';
    onPrimaryAction = () => onNavigate('keuangan');
    heroDescription = `Masih terdapat tagihan wajib pendaftaran/tes kesehatan sebesar ${formatRupiah(
      metrics.totalRequiredAmount - metrics.paidRequiredAmount
    )} yang perlu diselesaikan agar kartu peserta dapat dicetak.`;
  } else if (!metrics.isDocsVerified) {
    nextActionLabel = 'Pantau Verifikasi';
    onPrimaryAction = () => onNavigate('progres');
    heroDescription = `Biodata, berkas, dan pembayaran wajib telah terpenuhi. Panitia ${siteConfig.institutionShortName} sedang memverifikasi berkas Anda.`;
  } else if (graduationStatus === 'lulus') {
    nextActionLabel = 'Unduh Kartu & Bukti Lulus (PDF)';
    onPrimaryAction = onDownloadCardPdf;
    heroDescription = `Selamat! Anda dinyatakan LULUS seleksi penerimaan mahasiswa baru ${siteConfig.institutionShortName} pada program studi ${student.prodi}.`;
  } else if (graduationStatus === 'tidak_lulus') {
    nextActionLabel = 'Lihat Rincian Hasil Seleksi';
    onPrimaryAction = () => onNavigate('pengumuman');
    heroDescription =
      'Hasil seleksi Gelombang 1 telah diumumkan. Silakan tinjau catatan panitia pada halaman Pengumuman.';
  } else if (!examCompleted) {
    nextActionLabel = 'Isi Tes Masuk Sekarang';
    onPrimaryAction = onOpenEntranceTest;
    heroDescription =
      'Seluruh data diri, dokumen, dan pembayaran Anda sudah lengkap & terverifikasi. Silakan lanjut mengisi Tes Masuk Seleksi CBT.';
  }

  const graduationBadge = (() => {
    if (graduationStatus === 'lulus') {
      return { kind: 'success' as const, label: 'Lulus Seleksi' };
    }
    if (graduationStatus === 'tidak_lulus') {
      return { kind: 'danger' as const, label: 'Tidak Lulus' };
    }
    if (metrics.isAllRequirementsComplete && !examCompleted) {
      return { kind: 'info' as const, label: 'Siap Mengisi Tes Masuk' };
    }
    if (metrics.isAllRequirementsComplete) {
      return { kind: 'info' as const, label: 'Tes Selesai · Menunggu Hasil' };
    }
    return { kind: 'warning' as const, label: 'Dalam Proses' };
  })();

  const checklistTasks: {
    id: string;
    title: string;
    detail: string;
    done: boolean;
    failed?: boolean;
    cta: string;
    onClick: () => void;
  }[] = [
    {
      id: 'data',
      title: 'Formulir Data Diri & Pilihan 1 Program Studi',
      detail: metrics.isDataComplete
        ? `Seluruh ${metrics.totalFields} kolom wajib terisi (${student.prodi}).`
        : student.prodi
          ? `Terisi ${metrics.filledFields} dari ${metrics.totalFields} kolom wajib (Prodi: ${student.prodi}).`
          : `Terisi ${metrics.filledFields} dari ${metrics.totalFields} kolom wajib. Pilih Program Studi & lengkapi formulir.`,
      done: metrics.isDataComplete,
      cta: metrics.isDataComplete ? 'Tinjau Data' : 'Lengkapi Data',
      onClick: () => onNavigate('datadiri'),
    },
    {
      id: 'docs',
      title: 'Kelengkapan & Verifikasi Dokumen Persyaratan',
      detail: metrics.isDocsVerified
        ? `Seluruh ${metrics.totalDocs} dokumen wajib telah terverifikasi panitia.`
        : `${metrics.uploadedDocs}/${metrics.totalDocs} berkas diunggah · ${metrics.verifiedDocs}/${metrics.totalDocs} terverifikasi.`,
      done: metrics.isDocsVerified,
      cta: metrics.isDocsUploaded ? 'Cek Dokumen' : 'Unggah Berkas',
      onClick: () => onNavigate('dokumen'),
    },
    {
      id: 'finance',
      title: 'Pembayaran Biaya Pendaftaran & Tes Kesehatan',
      detail: metrics.isFinanceCleared
        ? `Seluruh tagihan pendaftaran (${formatRupiah(metrics.totalRequiredAmount)}) berstatus Lunas.`
        : `Terbayar ${formatRupiah(metrics.paidRequiredAmount)} dari ${formatRupiah(metrics.totalRequiredAmount)} tagihan wajib.`,
      done: metrics.isFinanceCleared,
      cta: metrics.isFinanceCleared ? 'Lihat Kwitansi' : 'Bayar Tagihan',
      onClick: () => onNavigate('keuangan'),
    },
    {
      id: 'exam',
      title: 'Mengisi Tes Masuk Seleksi (CBT)',
      detail: examCompleted
        ? `Tes masuk telah diselesaikan dengan skor ${applicant.examScore ?? 0}/100.`
        : metrics.isAllRequirementsComplete
          ? 'Syarat administrasi terpenuhi. Anda dapat langsung mengisi Tes Masuk sekarang.'
          : 'Tersedia setelah Data Diri, Program Studi, Dokumen, dan Pembayaran lengkap.',
      done: examCompleted,
      cta: examCompleted
        ? 'Lihat Progres'
        : metrics.isAllRequirementsComplete
          ? 'Isi Tes Masuk'
          : 'Pantau Progres',
      onClick:
        !examCompleted && metrics.isAllRequirementsComplete
          ? onOpenEntranceTest
          : () => onNavigate('progres'),
    },
    {
      id: 'result',
      title: `Pengumuman Kelulusan & Cetak Kartu ${siteConfig.institutionShortName}`,
      detail:
        graduationStatus === 'dalam_proses'
          ? examCompleted
            ? 'Tes masuk selesai, menunggu penetapan kelulusan oleh panitia.'
            : 'Penetapan status Lulus / Tidak Lulus diumumkan setelah Tes Masuk selesai.'
          : `Keputusan Panitia: ${getGraduationLabel(graduationStatus)}${
              applicant.adminNote ? ` — ${applicant.adminNote}` : ''
            }`,
      done: graduationStatus === 'lulus',
      failed: graduationStatus === 'tidak_lulus',
      cta: 'Lihat Pengumuman',
      onClick: () => onNavigate('pengumuman'),
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span>{siteConfig.institutionShortName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-teal-300">
                {registrationNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{student.prodi || 'Program Studi Belum Dipilih'}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight [text-wrap:balance]">
              Selamat Datang, {student.fullName || 'Calon Mahasiswa'}
            </h2>

            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              {heroDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              {metrics.isAllRequirementsComplete && graduationStatus === 'lulus' ? (
                <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{nextActionLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <div className="text-xs text-slate-400 tabular-nums">
              {metrics.isAllRequirementsComplete
                ? 'Semua kelengkapan selesai · Kartu PDF siap dicetak'
                : `Batas akhir berkas & pembayaran: ${siteConfig.deadlineDate}`}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Ringkasan Pendaftaran">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="text-xs font-medium text-slate-500">Progres Kelengkapan</div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.overallPct}%
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${metrics.overallPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">Data Diri & Dokumen</div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.verifiedDocs}/{metrics.totalDocs}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            Data {metrics.dataPct}% · {metrics.uploadedDocs}/{metrics.totalDocs} berkas diunggah
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">Keuangan Pendaftaran</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(metrics.paidRequiredAmount)}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {metrics.paidRequiredBillsCount}/{metrics.requiredBillsCount} tagihan syarat lunas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">Status Kelulusan</div>
          <div className="py-1">
            <StatusLabel kind={graduationBadge.kind} label={graduationBadge.label} />
          </div>
          <div className="text-xs text-slate-500 truncate">
            Prodi: {student.prodi || 'Belum dipilih'}
          </div>
        </div>
      </section>

      {metrics.isAllRequirementsComplete && graduationStatus !== 'lulus' && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-emerald-950">
                Semua Kelengkapan Pendaftaran Telah Selesai
              </div>
              <div className="text-xs text-emerald-800">
                Data Diri lengkap, dokumen wajib terverifikasi, dan pembayaran pendaftaran telah lunas. Kartu Peserta {siteConfig.institutionShortName} sudah dapat diunduh sebagai PDF.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDownloadCardPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Unduh Kartu (PDF)</span>
          </button>
        </section>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Ringkasan Kelengkapan & Seleksi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Syarat wajib untuk pencetakan Kartu Peserta PDF dan penetapan kelulusan
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
              Tahap {metrics.currentStep}/6
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {checklistTasks.map((task) => (
              <div
                key={task.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`mt-0.5 shrink-0 ${
                      task.failed
                        ? 'text-red-600'
                        : task.done
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                  >
                    {task.failed ? (
                      <XCircle className="w-5 h-5" aria-hidden="true" />
                    ) : task.done ? (
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Clock3 className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {task.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {task.detail}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={task.onClick}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    task.done || task.failed
                      ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'bg-teal-600 text-white hover:bg-teal-700'
                  }`}
                >
                  {task.cta}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Jadwal & Pengumuman PMB
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Informasi resmi {siteConfig.institutionShortName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pengumuman')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Semua
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {siteConfig.announcements.slice(0, 3).map((item) => (
              <article key={item.id} className="px-6 py-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-teal-700 font-medium tabular-nums">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.date}</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-900">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
