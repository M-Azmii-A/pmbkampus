import { useEffect, useState } from 'react';
import {
  Search,
  FileDown,
  Pencil,
  CheckCircle2,
  XCircle,
  Clock3,
  ShieldCheck,
  X,
  UserPlus,
  Trash2,
  Save,
  Plus,
} from 'lucide-react';
import {
  ApplicantRecord,
  DocumentItem,
  DocumentStatus,
  FinanceItem,
  GraduationStatus,
  PaymentStatus,
  SiteConfig,
  StudentData,
} from '../types/pmb';
import {
  computeMetrics,
  formatRupiah,
  formatTimestampNow,
  getGraduationLabel,
} from '../utils/metrics';
import {
  downloadAdminApplicantsReportPdf,
  downloadAdminSingleApplicantPdf,
} from '../utils/pdfExport';
import { StatusLabel } from './StatusLabel';

interface AdminDashboardViewProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  initialApplicantId?: string | null;
  onClearInitialApplicant?: () => void;
  onAddApplicant: (payload: {
    registrationNumber?: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    schoolName: string;
    prodi: string;
    track: string;
  }) => void;
  onUpdateApplicantFull: (updated: ApplicantRecord) => void;
  onDeleteApplicant: (applicantId: string) => void;
  onVerifySingleDoc: (applicantId: string, docId: string) => void;
  onVerifyAllDocs: (applicantId: string) => void;
  onVerifyFinanceBill: (applicantId: string, billId: string) => void;
  onSetGraduationStatus: (
    applicantId: string,
    status: GraduationStatus,
    examScore?: number,
    adminNote?: string
  ) => void;
}

type StatusFilter = 'all' | GraduationStatus;

export function AdminDashboardView({
  applicants,
  siteConfig,
  initialApplicantId,
  onClearInitialApplicant,
  onAddApplicant,
  onUpdateApplicantFull,
  onDeleteApplicant,
  onVerifySingleDoc,
  onVerifyAllDocs,
  onVerifyFinanceBill,
  onSetGraduationStatus,
}: AdminDashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [prodiFilter, setProdiFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(
    initialApplicantId ?? null
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [confirmDeleteApplicant, setConfirmDeleteApplicant] =
    useState<ApplicantRecord | null>(null);

  useEffect(() => {
    if (initialApplicantId) {
      setSelectedApplicantId(initialApplicantId);
      onClearInitialApplicant?.();
    }
  }, [initialApplicantId, onClearInitialApplicant]);

  const selectedApplicant =
    applicants.find((a) => a.id === selectedApplicantId) ?? null;

  const filteredApplicants = applicants.filter((app) => {
    const matchesProdi =
      prodiFilter === 'all' || app.student.prodi === prodiFilter;
    const matchesStatus =
      statusFilter === 'all' || app.graduationStatus === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.student.fullName.toLowerCase().includes(q) ||
      app.registrationNumber.toLowerCase().includes(q) ||
      app.student.nik.includes(q) ||
      app.student.email.toLowerCase().includes(q) ||
      app.student.schoolName.toLowerCase().includes(q);
    return matchesProdi && matchesStatus && matchesQuery;
  });

  const totalCount = applicants.length;
  const lulusCount = applicants.filter((a) => a.graduationStatus === 'lulus').length;
  const tidakLulusCount = applicants.filter(
    (a) => a.graduationStatus === 'tidak_lulus'
  ).length;
  const needReviewCount = applicants.filter((a) => {
    const hasPendingDoc = a.documents.some((d) => d.status === 'pending');
    const hasPendingBill = a.finances.some((f) => f.status === 'pending');
    return hasPendingDoc || hasPendingBill;
  }).length;

  const filterSummaryText = [
    prodiFilter === 'all' ? 'Semua Prodi' : prodiFilter,
    statusFilter === 'all' ? 'Semua Status' : getGraduationLabel(statusFilter),
  ].join(' · ');

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label="Statistik Admin PMB"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Total Pendaftar</div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalCount}
          </div>
          <div className="text-xs text-slate-500">Calon mahasiswa terdaftar</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Perlu Verifikasi</div>
          <div className="font-display text-3xl font-bold text-amber-700 tabular-nums">
            {needReviewCount}
          </div>
          <div className="text-xs text-slate-500">Berkas atau bukti bayar menunggu</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Lulus Seleksi</div>
          <div className="font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {lulusCount}
          </div>
          <div className="text-xs text-slate-500">
            Dinyatakan diterima {siteConfig.institutionShortName}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Tidak Lulus</div>
          <div className="font-display text-3xl font-bold text-red-700 tabular-nums">
            {tidakLulusCount}
          </div>
          <div className="text-xs text-slate-500">Belum memenuhi kriteria gelombang</div>
        </div>
      </section>

      {/* Filter & Export Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Data Pendaftar Mahasiswa Baru {siteConfig.institutionShortName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambah, edit biodata, kelola dokumen & tagihan keuangan, tetapkan kelulusan, atau cetak laporan PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah Pendaftar</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadAdminApplicantsReportPdf(
                  filteredApplicants,
                  filterSummaryText,
                  siteConfig
                )
              }
              disabled={filteredApplicants.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Unduh Rekap Pendaftar (PDF)</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, no. reg, email, NIK..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              aria-label="Filter Program Studi"
              value={prodiFilter}
              onChange={(e) => setProdiFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="all">Semua Program Studi</option>
              {siteConfig.prodiOptions.map((prodi) => (
                <option key={prodi} value={prodi}>
                  {prodi}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label="Filter status kelulusan"
          >
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'dalam_proses', label: 'Dalam Proses' },
                { id: 'lulus', label: 'Lulus' },
                { id: 'tidak_lulus', label: 'Tidak Lulus' },
              ] as { id: StatusFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applicants Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5 whitespace-nowrap">No. Pendaftaran</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Calon Mahasiswa</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Program Studi</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Biodata</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Berkas</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Keuangan</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Status Kelulusan</th>
                <th className="py-3.5 px-5 whitespace-nowrap text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredApplicants.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 px-6 text-center text-slate-500">
                    Tidak ada pendaftar yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredApplicants.map((app) => {
                  const m = computeMetrics(app);

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {app.registrationNumber}
                      </td>
                      <td className="py-3.5 px-4 min-w-[190px]">
                        <div className="font-semibold text-slate-900">
                          {app.student.fullName || '-'}
                        </div>
                        <div className="text-slate-500">
                          {app.student.schoolName || '-'} · {app.student.track}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                        {app.student.prodi || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {m.dataPct}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {m.verifiedDocs}/{m.totalDocs}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel
                          kind={
                            m.isFinanceCleared
                              ? 'success'
                              : m.pendingRequiredBillsCount > 0
                                ? 'warning'
                                : 'danger'
                          }
                          label={
                            m.isFinanceCleared
                              ? 'Lunas'
                              : m.pendingRequiredBillsCount > 0
                                ? 'Perlu Cek'
                                : 'Belum Lunas'
                          }
                        />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel
                          kind={
                            app.graduationStatus === 'lulus'
                              ? 'success'
                              : app.graduationStatus === 'tidak_lulus'
                                ? 'danger'
                                : 'info'
                          }
                          label={getGraduationLabel(app.graduationStatus)}
                        />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedApplicantId(app.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Kelola / Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              downloadAdminSingleApplicantPdf(app, siteConfig)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors"
                            title={`Unduh PDF ${app.student.fullName}`}
                          >
                            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDeleteApplicant(app)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 transition-colors"
                            aria-label={`Hapus ${app.student.fullName}`}
                            title="Hapus Pendaftar"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Inspector & Editor Modal */}
      {selectedApplicant && (
        <AdminApplicantEditorModal
          applicant={selectedApplicant}
          siteConfig={siteConfig}
          onClose={() => setSelectedApplicantId(null)}
          onSaveFull={(updated) => {
            onUpdateApplicantFull(updated);
          }}
          onVerifySingleDoc={onVerifySingleDoc}
          onVerifyAllDocs={onVerifyAllDocs}
          onVerifyFinanceBill={onVerifyFinanceBill}
          onSetGraduationStatus={onSetGraduationStatus}
        />
      )}

      {/* Add Applicant Modal */}
      {addModalOpen && (
        <AdminAddApplicantModal
          siteConfig={siteConfig}
          existingEmails={applicants.map((a) => a.student.email.toLowerCase())}
          onClose={() => setAddModalOpen(false)}
          onSubmit={(payload) => {
            onAddApplicant(payload);
            setAddModalOpen(false);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteApplicant && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDeleteApplicant(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                Hapus Data Pendaftar?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Anda akan menghapus data pendaftar{' '}
                <strong>{confirmDeleteApplicant.student.fullName}</strong> (
                <span className="font-mono">
                  {confirmDeleteApplicant.registrationNumber}
                </span>
                ). Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteApplicant(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteApplicant(confirmDeleteApplicant.id);
                  if (selectedApplicantId === confirmDeleteApplicant.id) {
                    setSelectedApplicantId(null);
                  }
                  setConfirmDeleteApplicant(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                Ya, Hapus Pendaftar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Add Applicant Modal                                                        */
/* -------------------------------------------------------------------------- */

interface AddApplicantModalProps {
  siteConfig: SiteConfig;
  existingEmails: string[];
  onClose: () => void;
  onSubmit: (payload: {
    registrationNumber?: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    schoolName: string;
    prodi: string;
    track: string;
  }) => void;
}

function AdminAddApplicantModal({
  siteConfig,
  existingEmails,
  onClose,
  onSubmit,
}: AddApplicantModalProps) {
  const [regNumber, setRegNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [prodi, setProdi] = useState(siteConfig.prodiOptions[0] ?? '');
  const [track, setTrack] = useState(siteConfig.trackOptions[0] ?? '');
  const [password, setPassword] = useState('siswa123');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim() || !email.trim()) {
      setErrorMsg('Nama lengkap dan email wajib diisi.');
      return;
    }
    if (existingEmails.includes(email.trim().toLowerCase())) {
      setErrorMsg('Email tersebut sudah terdaftar pada data pendaftar lain.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    onSubmit({
      registrationNumber: regNumber.trim() || undefined,
      password,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      schoolName: schoolName.trim(),
      prodi,
      track,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-slate-900">
            Tambah Pendaftar Baru Manual
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Email Login *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                No. Pendaftaran (Opsional / Otomatis)
              </label>
              <input
                type="text"
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
                placeholder="Kosongkan untuk nomor otomatis"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kata Sandi Akun *
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                No. WhatsApp / HP
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Asal Sekolah
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Program Studi (1 Pilihan)
              </label>
              <select
                value={prodi}
                onChange={(e) => setProdi(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {siteConfig.prodiOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jalur Pendaftaran
              </label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {siteConfig.trackOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simpan Pendaftar Baru</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Full Inspector & Editor Modal                                              */
/* -------------------------------------------------------------------------- */

type EditorSubTab = 'biodata' | 'dokumen' | 'keuangan' | 'kelulusan';

interface EditorModalProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  onClose: () => void;
  onSaveFull: (updated: ApplicantRecord) => void;
  onVerifySingleDoc: (applicantId: string, docId: string) => void;
  onVerifyAllDocs: (applicantId: string) => void;
  onVerifyFinanceBill: (applicantId: string, billId: string) => void;
  onSetGraduationStatus: (
    applicantId: string,
    status: GraduationStatus,
    examScore?: number,
    adminNote?: string
  ) => void;
}

function AdminApplicantEditorModal({
  applicant,
  siteConfig,
  onClose,
  onSaveFull,
  onVerifySingleDoc,
  onVerifyAllDocs,
  onVerifyFinanceBill,
  onSetGraduationStatus,
}: EditorModalProps) {
  const [subTab, setSubTab] = useState<EditorSubTab>('biodata');
  const [draft, setDraft] = useState<ApplicantRecord>(() =>
    structuredClone(applicant)
  );

  // Add custom bill inline form
  const [newBillOpen, setNewBillOpen] = useState(false);
  const [newBillTitle, setNewBillTitle] = useState('');
  const [newBillAmount, setNewBillAmount] = useState('250000');
  const [newBillDue, setNewBillDue] = useState(siteConfig.deadlineDate);
  const [newBillReq, setNewBillReq] = useState(false);

  // Add custom doc inline form
  const [newDocOpen, setNewDocOpen] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocReq, setNewDocReq] = useState(true);

  useEffect(() => {
    setDraft(structuredClone(applicant));
  }, [applicant]);

  const metrics = computeMetrics(draft);
  const pendingDocsCount = draft.documents.filter(
    (d) => d.status === 'pending'
  ).length;

  const updateStudentField = (field: keyof StudentData, value: string) => {
    setDraft((prev) => ({
      ...prev,
      student: { ...prev.student, [field]: value },
    }));
  };

  const updateDocItem = (docId: string, patch: Partial<DocumentItem>) => {
    setDraft((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === docId ? { ...d, ...patch } : d
      ),
    }));
  };

  const updateFinanceItem = (billId: string, patch: Partial<FinanceItem>) => {
    setDraft((prev) => ({
      ...prev,
      finances: prev.finances.map((f) =>
        f.id === billId ? { ...f, ...patch } : f
      ),
    }));
  };

  const handleSaveEverything = () => {
    onSaveFull(draft);
  };

  const isDirty = JSON.stringify(draft) !== JSON.stringify(applicant);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h3
              id="inspector-title"
              className="font-display text-base font-bold text-slate-900 truncate"
            >
              Kelola & Edit Pendaftar: {draft.student.fullName || 'Tanpa Nama'}
            </h3>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              {draft.registrationNumber} · {draft.student.prodi || '-'} · Biodata{' '}
              {metrics.dataPct}% · Berkas {metrics.verifiedDocs}/{metrics.totalDocs}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadAdminSingleApplicantPdf(draft, siteConfig)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Tutup panel editor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div
            className="inline-flex flex-wrap items-center gap-1"
            role="tablist"
          >
            {(
              [
                { id: 'biodata', label: 'Biodata & Akun' },
                {
                  id: 'dokumen',
                  label: `Dokumen (${metrics.verifiedDocs}/${metrics.totalDocs})`,
                },
                {
                  id: 'keuangan',
                  label: `Keuangan (${metrics.paidRequiredBillsCount}/${metrics.requiredBillsCount})`,
                },
                { id: 'kelulusan', label: 'Ujian & Kelulusan' },
              ] as { id: EditorSubTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={subTab === t.id}
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  subTab === t.id
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {isDirty && (
            <span className="text-xs font-medium text-amber-700">
              Ada perubahan belum disimpan — klik &ldquo;Simpan Semua Perubahan&rdquo;
            </span>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {subTab === 'biodata' && (
            <div className="space-y-6">
              {/* Account Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Nomor Pendaftaran
                  </label>
                  <input
                    type="text"
                    value={draft.registrationNumber}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        registrationNumber: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Kata Sandi Login Siswa
                  </label>
                  <input
                    type="text"
                    value={draft.password}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, password: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tanggal Registrasi
                  </label>
                  <input
                    type="text"
                    value={draft.registeredAt}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, registeredAt: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* All 18 StudentData fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={draft.student.fullName}
                    onChange={(e) => updateStudentField('fullName', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">NIK</label>
                  <input
                    type="text"
                    value={draft.student.nik}
                    onChange={(e) => updateStudentField('nik', e.target.value)}
                    className="w-full px-3 py-2 font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">NISN</label>
                  <input
                    type="text"
                    value={draft.student.nisn}
                    onChange={(e) => updateStudentField('nisn', e.target.value)}
                    className="w-full px-3 py-2 font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Tempat Lahir
                  </label>
                  <input
                    type="text"
                    value={draft.student.birthPlace}
                    onChange={(e) => updateStudentField('birthPlace', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={draft.student.birthDate}
                    onChange={(e) => updateStudentField('birthDate', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Jenis Kelamin
                  </label>
                  <select
                    value={draft.student.gender}
                    onChange={(e) => updateStudentField('gender', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="">-- Pilih --</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Agama</label>
                  <select
                    value={draft.student.religion}
                    onChange={(e) => updateStudentField('religion', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="">-- Pilih --</option>
                    <option value="Islam">Islam</option>
                    <option value="Kristen Protestan">Kristen Protestan</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                    <option value="Konghucu">Konghucu</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={draft.student.email}
                    onChange={(e) => updateStudentField('email', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    No. HP / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={draft.student.phone}
                    onChange={(e) => updateStudentField('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Kota / Kabupaten
                  </label>
                  <input
                    type="text"
                    value={draft.student.city}
                    onChange={(e) => updateStudentField('city', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Alamat Lengkap
                  </label>
                  <input
                    type="text"
                    value={draft.student.address}
                    onChange={(e) => updateStudentField('address', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Asal Sekolah
                  </label>
                  <input
                    type="text"
                    value={draft.student.schoolName}
                    onChange={(e) => updateStudentField('schoolName', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Tahun Lulus
                  </label>
                  <input
                    type="text"
                    value={draft.student.gradYear}
                    onChange={(e) => updateStudentField('gradYear', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Jalur Pendaftaran
                  </label>
                  <select
                    value={draft.student.track}
                    onChange={(e) => updateStudentField('track', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    {siteConfig.trackOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    {draft.student.track &&
                      !siteConfig.trackOptions.includes(draft.student.track) && (
                        <option value={draft.student.track}>
                          {draft.student.track}
                        </option>
                      )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Program Studi (1 Pilihan)
                  </label>
                  <select
                    value={draft.student.prodi}
                    onChange={(e) => updateStudentField('prodi', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="">-- Belum Dipilih --</option>
                    {siteConfig.prodiOptions.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                    {draft.student.prodi &&
                      !siteConfig.prodiOptions.includes(draft.student.prodi) && (
                        <option value={draft.student.prodi}>
                          {draft.student.prodi}
                        </option>
                      )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Nama Orang Tua / Wali
                  </label>
                  <input
                    type="text"
                    value={draft.student.parentName}
                    onChange={(e) => updateStudentField('parentName', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Pekerjaan Orang Tua
                  </label>
                  <input
                    type="text"
                    value={draft.student.parentJob}
                    onChange={(e) => updateStudentField('parentJob', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    No. HP Orang Tua / Wali
                  </label>
                  <input
                    type="tel"
                    value={draft.student.parentPhone}
                    onChange={(e) => updateStudentField('parentPhone', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {subTab === 'dokumen' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  Admin dapat mengubah status berkas, mengganti nama berkas/file, atau menambah berkas khusus untuk siswa ini.
                </div>
                <div className="flex items-center gap-2">
                  {pendingDocsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onVerifyAllDocs(applicant.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verifikasi Semua Pending ({pendingDocsCount})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNewDocOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tambah Berkas Siswa</span>
                  </button>
                </div>
              </div>

              {newDocOpen && (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-3 text-xs">
                  <input
                    type="text"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="Nama dokumen tambahan..."
                    className="flex-1 w-full px-3 py-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <label className="inline-flex items-center gap-1.5 text-slate-700 shrink-0">
                    <input
                      type="checkbox"
                      checked={newDocReq}
                      onChange={(e) => setNewDocReq(e.target.checked)}
                    />
                    <span>Wajib</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newDocName.trim()) return;
                      const created: DocumentItem = {
                        id: `custom-doc-${Date.now()}`,
                        name: newDocName.trim(),
                        desc: 'Berkas tambahan dari panitia PMB.',
                        required: newDocReq,
                        status: 'unuploaded',
                        fileName: '',
                        fileSize: '',
                        fileType: '',
                      };
                      setDraft((p) => ({
                        ...p,
                        documents: [...p.documents, created],
                      }));
                      setNewDocName('');
                      setNewDocOpen(false);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 text-white font-semibold shrink-0"
                  >
                    Tambahkan
                  </button>
                </div>
              )}

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                {draft.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={doc.name}
                        onChange={(e) =>
                          updateDocItem(doc.id, { name: e.target.value })
                        }
                        className="px-2.5 py-1.5 font-semibold text-slate-900 border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                        aria-label="Nama dokumen"
                      />
                      <input
                        type="text"
                        value={doc.fileName}
                        onChange={(e) =>
                          updateDocItem(doc.id, { fileName: e.target.value })
                        }
                        placeholder="Nama file (kosong jika belum unggah)"
                        className="px-2.5 py-1.5 font-mono text-slate-700 border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                        aria-label="Nama file dokumen"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1 text-slate-600 mr-1">
                        <input
                          type="checkbox"
                          checked={doc.required}
                          onChange={(e) =>
                            updateDocItem(doc.id, { required: e.target.checked })
                          }
                        />
                        <span>Wajib</span>
                      </label>

                      <select
                        value={doc.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as DocumentStatus;
                          const nowStr = formatTimestampNow();
                          updateDocItem(doc.id, {
                            status: nextStatus,
                            fileName:
                              nextStatus !== 'unuploaded' && !doc.fileName
                                ? `${doc.id}_berkas.pdf`
                                : nextStatus === 'unuploaded'
                                  ? ''
                                  : doc.fileName,
                            verifiedAt:
                              nextStatus === 'verified' ? nowStr : undefined,
                          });
                        }}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-medium text-slate-800"
                      >
                        <option value="unuploaded">Belum Diunggah</option>
                        <option value="pending">Menunggu Verifikasi</option>
                        <option value="verified">Terverifikasi</option>
                      </select>

                      {doc.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => onVerifySingleDoc(applicant.id, doc.id)}
                          className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          Verifikasi Cepat
                        </button>
                      )}

                      {draft.documents.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              documents: p.documents.filter((d) => d.id !== doc.id),
                            }))
                          }
                          className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600"
                          aria-label={`Hapus ${doc.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'keuangan' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  Edit nominal tagihan, nomor VA, metode, atau status lunas per tagihan siswa.
                </div>
                <button
                  type="button"
                  onClick={() => setNewBillOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Tagihan Khusus</span>
                </button>
              </div>

              {newBillOpen && (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-center">
                  <input
                    type="text"
                    value={newBillTitle}
                    onChange={(e) => setNewBillTitle(e.target.value)}
                    placeholder="Nama tagihan..."
                    className="sm:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="number"
                    min={0}
                    value={newBillAmount}
                    onChange={(e) => setNewBillAmount(e.target.value)}
                    placeholder="Nominal"
                    className="px-3 py-2 font-mono bg-white border border-slate-200 rounded-lg"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newBillReq}
                        onChange={(e) => setNewBillReq(e.target.checked)}
                      />
                      <span>Syarat Kartu</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newBillTitle.trim()) return;
                        const regSuffix = draft.registrationNumber.slice(-5) || '00100';
                        const created: FinanceItem = {
                          id: `custom-fin-${Date.now()}`,
                          title: newBillTitle.trim(),
                          category: 'pendaftaran',
                          description: 'Tagihan tambahan dari admin keuangan.',
                          amount: Math.max(0, Number(newBillAmount) || 0),
                          dueDate: newBillDue,
                          requiredForCard: newBillReq,
                          status: 'unpaid',
                          virtualAccount: `884299${regSuffix}`,
                        };
                        setDraft((p) => ({
                          ...p,
                          finances: [...p.finances, created],
                        }));
                        setNewBillTitle('');
                        setNewBillOpen(false);
                      }}
                      className="px-3 py-2 rounded-lg bg-blue-600 text-white font-semibold"
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              )}

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                {draft.finances.map((bill) => (
                  <div key={bill.id} className="p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          Judul Tagihan
                        </label>
                        <input
                          type="text"
                          value={bill.title}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, { title: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 font-semibold text-slate-900 border border-slate-200 rounded-md"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          Nominal (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={bill.amount}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              amount: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2.5 py-1.5 font-mono tabular-nums border border-slate-200 rounded-md"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          Status Pembayaran
                        </label>
                        <select
                          value={bill.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as PaymentStatus;
                            const nowStr = formatTimestampNow();
                            updateFinanceItem(bill.id, {
                              status: nextStatus,
                              paidAt:
                                nextStatus !== 'unpaid'
                                  ? bill.paidAt || nowStr
                                  : undefined,
                              verifiedAt:
                                nextStatus === 'paid' ? nowStr : undefined,
                            });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-medium"
                        >
                          <option value="unpaid">Belum Bayar</option>
                          <option value="pending">Menunggu Verifikasi</option>
                          <option value="paid">Lunas</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          No. VA / Rekening Tagihan
                        </label>
                        <input
                          type="text"
                          value={bill.virtualAccount}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              virtualAccount: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-md"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          Bank / Metode Tujuan
                        </label>
                        <select
                          value={bill.paymentMethod || ''}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              paymentMethod: e.target.value || undefined,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md"
                        >
                          <option value="">-- Belum dipilih --</option>
                          {(siteConfig.paymentAccounts ?? []).map((acc) => (
                            <option key={acc.id} value={acc.bankName}>
                              {acc.bankName} ({acc.accountNumber})
                            </option>
                          ))}
                          {bill.paymentMethod &&
                            !(siteConfig.paymentAccounts ?? []).some(
                              (a) => a.bankName === bill.paymentMethod
                            ) && (
                              <option value={bill.paymentMethod}>
                                {bill.paymentMethod}
                              </option>
                            )}
                          <option value="Transfer Bank (Admin)">
                            Transfer Bank (Admin)
                          </option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          No. Rekening Pengirim
                        </label>
                        <input
                          type="text"
                          value={bill.senderAccount ?? ''}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              senderAccount: e.target.value || undefined,
                            })
                          }
                          placeholder="No. rekening siswa"
                          className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-md"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] text-slate-500">
                          Atas Nama Pengirim
                        </label>
                        <input
                          type="text"
                          value={bill.senderName ?? ''}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              senderName: e.target.value || undefined,
                            })
                          }
                          placeholder="Pemilik rekening"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-1.5 text-slate-700">
                        <input
                          type="checkbox"
                          checked={bill.requiredForCard}
                          onChange={(e) =>
                            updateFinanceItem(bill.id, {
                              requiredForCard: e.target.checked,
                            })
                          }
                        />
                        <span>Wajib Cetak Kartu</span>
                      </label>

                      <div className="flex items-center gap-2">
                        {bill.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => onVerifyFinanceBill(applicant.id, bill.id)}
                            className="px-2.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                          >
                            Lunas Cepat
                          </button>
                        )}
                        {draft.finances.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                finances: p.finances.filter((f) => f.id !== bill.id),
                              }))
                            }
                            className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600"
                            aria-label={`Hapus tagihan ${bill.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'kelulusan' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Nilai Ujian CBT & Status Kelulusan
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ubah skor seleksi, status keikutsertaan ujian, catatan panitia, dan penetapan kelulusan.
                  </p>
                </div>
                <StatusLabel
                  kind={
                    draft.graduationStatus === 'lulus'
                      ? 'success'
                      : draft.graduationStatus === 'tidak_lulus'
                        ? 'danger'
                        : 'info'
                  }
                  label={getGraduationLabel(draft.graduationStatus)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Status Ujian CBT
                  </label>
                  <select
                    value={draft.examCompleted ? 'done' : 'not_yet'}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        examCompleted: e.target.value === 'done',
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="not_yet">Belum Selesai Ujian</option>
                    <option value="done">Sudah Menyelesaikan Ujian</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Nilai Ujian CBT (0–100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.examScore ?? ''}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        examScore:
                          e.target.value === ''
                            ? undefined
                            : Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      }))
                    }
                    placeholder="0 - 100"
                    className="w-full px-3 py-2 font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Status Kelulusan
                  </label>
                  <select
                    value={draft.graduationStatus}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        graduationStatus: e.target.value as GraduationStatus,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-blue-600"
                  >
                    <option value="dalam_proses">Dalam Proses</option>
                    <option value="lulus">Lulus</option>
                    <option value="tidak_lulus">Tidak Lulus</option>
                  </select>
                </div>

                <div className="sm:col-span-3 space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Catatan Panitia PMB (Ditampilkan ke Siswa & PDF)
                  </label>
                  <textarea
                    rows={2}
                    value={draft.adminNote ?? ''}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, adminNote: e.target.value }))
                    }
                    placeholder="Contoh: Lulus Gelombang 1 dengan syarat daftar ulang sebelum batas akhir."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() =>
                    onSetGraduationStatus(
                      applicant.id,
                      'lulus',
                      draft.examScore ?? 85,
                      draft.adminNote
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Tetapkan Lulus Cepat</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSetGraduationStatus(
                      applicant.id,
                      'tidak_lulus',
                      draft.examScore ?? 55,
                      draft.adminNote
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                >
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Tetapkan Tidak Lulus</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSetGraduationStatus(
                      applicant.id,
                      'dalam_proses',
                      undefined,
                      draft.adminNote
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <Clock3 className="w-4 h-4" aria-hidden="true" />
                  <span>Kembalikan ke Dalam Proses</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-slate-500">
            Total Tagihan Syarat Kartu:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatRupiah(metrics.totalRequiredAmount)}
            </strong>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleSaveEverything}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simpan Semua Perubahan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
