import { useState } from 'react';
import {
  Megaphone,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock3,
  FileDown,
} from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import { getGraduationLabel } from '../utils/metrics';
import { StatusLabel } from './StatusLabel';

interface PengumumanViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onDownloadCardPdf: () => void;
}

export function PengumumanView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onDownloadCardPdf,
}: PengumumanViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const {
    student,
    registrationNumber,
    graduationStatus,
    examCompleted,
    examScore,
    adminNote,
  } = applicant;

  const categories = ['Semua', 'Jadwal Seleksi', 'Administrasi', 'Kelulusan'];
  const filteredAnnouncements = siteConfig.announcements.filter(
    (item) => categoryFilter === 'Semua' || item.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                graduationStatus === 'lulus'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : graduationStatus === 'tidak_lulus'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
              }`}
            >
              {graduationStatus === 'lulus' ? (
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              ) : graduationStatus === 'tidak_lulus' ? (
                <XCircle className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Clock3 className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">
                Pengumuman Hasil Seleksi ·{' '}
                <span className="font-mono tabular-nums">{registrationNumber}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                {graduationStatus === 'lulus'
                  ? `Selamat! ${student.fullName} Dinyatakan Lulus Seleksi`
                  : graduationStatus === 'tidak_lulus'
                    ? 'Hasil Seleksi: Belum Lulus Pada Gelombang Ini'
                    : 'Status Kelulusan: Menunggu Penetapan Panitia'}
              </h2>
            </div>
          </div>

          <StatusLabel
            kind={
              graduationStatus === 'lulus'
                ? 'success'
                : graduationStatus === 'tidak_lulus'
                  ? 'danger'
                  : 'info'
            }
            label={getGraduationLabel(graduationStatus)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <span className="text-slate-500">Program Studi Pilihan:</span>
            <div className="font-semibold text-slate-900 mt-0.5">
              {student.prodi || '-'}
            </div>
          </div>
          <div>
            <span className="text-slate-500">Jalur Pendaftaran:</span>
            <div className="font-medium text-slate-900 mt-0.5">
              {student.track || '-'}
            </div>
          </div>
          <div>
            <span className="text-slate-500">Nilai Ujian CBT:</span>
            <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {examCompleted ? `${examScore ?? 88} / 100` : 'Belum mengikuti ujian'}
            </div>
          </div>
        </div>

        {adminNote && (
          <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
            <strong className="text-slate-900">Catatan Panitia PMB:</strong> {adminNote}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {graduationStatus === 'lulus' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('keuangan')}
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
              >
                Lanjut Pembayaran Daftar Ulang
              </button>
              {metrics.isAllRequirementsComplete && (
                <button
                  type="button"
                  onClick={onDownloadCardPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
                >
                  <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unduh Bukti Kelulusan (PDF)</span>
                </button>
              )}
            </>
          )}
          {graduationStatus === 'dalam_proses' && (
            <button
              type="button"
              onClick={() => onNavigate('progres')}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
            >
              Pantau Progres Pendaftaran
            </button>
          )}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-teal-600 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Pengumuman & Informasi Resmi {siteConfig.institutionShortName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Agenda seleksi, jadwal tes kesehatan, dan informasi daftar ulang
              </p>
            </div>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label="Filter kategori pengumuman"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredAnnouncements.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada pengumuman pada kategori ini.
            </div>
          ) : (
            filteredAnnouncements.map((item) => (
              <article
                key={item.id}
                className="p-6 space-y-2 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-teal-700 font-medium tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.date}
                  </span>
                  {item.category && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </>
                  )}
                </div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  {item.title}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                  {item.description}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
