import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  Check,
  X,
  Megaphone,
  Layers,
  Sliders,
  RefreshCw,
  Landmark,
  ClipboardCheck,
  Eye,
  CheckCircle2,
  XCircle,
  FileText,
  FolderOpen,
  Users,
} from 'lucide-react';
import {
  AnnouncementItem,
  ApplicantRecord,
  DocumentItem,
  DocumentTemplate,
  FinanceItem,
  FinanceTemplate,
  PaymentAccount,
  SiteConfig,
} from '../types/pmb';
import { formatRupiah } from '../utils/metrics';

/* -------------------------------------------------------------------------- */
/* 1. AdminAnnouncementsTab                                                   */
/* -------------------------------------------------------------------------- */

interface AdminAnnouncementsTabProps {
  announcements: AnnouncementItem[];
  institutionShortName: string;
  onUpdateAnnouncements: (next: AnnouncementItem[]) => void;
}

const ANNOUNCEMENT_CATEGORIES = ['Administrasi', 'Jadwal Seleksi', 'Kelulusan'];

export function AdminAnnouncementsTab({
  announcements,
  institutionShortName,
  onUpdateAnnouncements,
}: AdminAnnouncementsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateInput, setDateInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Administrasi');
  const [titleInput, setTitleInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setDateInput(
      new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    );
    setCategoryInput('Administrasi');
    setTitleInput('');
    setDescInput('');
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEditForm = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setDateInput(item.date);
    setCategoryInput(item.category || 'Administrasi');
    setTitleInput(item.title);
    setDescInput(item.description);
    setErrorMsg(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !descInput.trim() || !dateInput.trim()) {
      setErrorMsg('Tanggal, judul, dan isi pengumuman wajib diisi.');
      return;
    }

    if (editingId) {
      onUpdateAnnouncements(
        announcements.map((a) =>
          a.id === editingId
            ? {
                ...a,
                date: dateInput.trim(),
                category: categoryInput,
                title: titleInput.trim(),
                description: descInput.trim(),
              }
            : a
        )
      );
    } else {
      const created: AnnouncementItem = {
        id: `ann-${Date.now()}`,
        date: dateInput.trim(),
        category: categoryInput,
        title: titleInput.trim(),
        description: descInput.trim(),
      };
      onUpdateAnnouncements([created, ...announcements]);
    }
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Kelola Pengumuman Resmi {institutionShortName}
          </h2>
          <p className="text-sm text-slate-600">
            Tambah, ubah, atau hapus jadwal & informasi pengumuman yang tampil di dashboard dan portal mahasiswa.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Pengumuman</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingId ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Tutup form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="ann-date"
                className="block text-xs font-semibold text-slate-700"
              >
                Tanggal Pengumuman
              </label>
              <input
                id="ann-date"
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder="Contoh: 20 Mei 2025"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ann-category"
                className="block text-xs font-semibold text-slate-700"
              >
                Kategori
              </label>
              <select
                id="ann-category"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
              >
                {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ann-title"
              className="block text-xs font-semibold text-slate-700"
            >
              Judul Pengumuman
            </label>
            <input
              id="ann-title"
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={`Contoh: Pembukaan Gelombang 2 PMB ${institutionShortName}`}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ann-desc"
              className="block text-xs font-semibold text-slate-700"
            >
              Isi Pengumuman
            </label>
            <textarea
              id="ann-desc"
              rows={3}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="Tuliskan detail pengumuman..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{editingId ? 'Simpan Perubahan' : 'Terbitkan Pengumuman'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {announcements.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada pengumuman. Klik &ldquo;Tambah Pengumuman&rdquo; untuk membuat pengumuman pertama.
          </div>
        ) : (
          announcements.map((item) => (
            <div
              key={item.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 tabular-nums">
                    <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.date}
                  </span>
                  {item.category && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {confirmDeleteId === item.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateAnnouncements(
                          announcements.filter((a) => a.id !== item.id)
                        );
                        setConfirmDeleteId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-medium"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600"
                      aria-label={`Hapus pengumuman ${item.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. AdminMasterConfigTab                                                    */
/* -------------------------------------------------------------------------- */

interface AdminMasterConfigTabProps {
  siteConfig: SiteConfig;
  onUpdateSiteConfig: (updater: (prev: SiteConfig) => SiteConfig) => void;
  onSyncTemplatesToApplicants: (
    docs: DocumentTemplate[],
    finances: FinanceTemplate[]
  ) => void;
}

export function AdminMasterConfigTab({
  siteConfig,
  onUpdateSiteConfig,
  onSyncTemplatesToApplicants,
}: AdminMasterConfigTabProps) {
  const [newProdi, setNewProdi] = useState('');
  const [newTrack, setNewTrack] = useState('');

  // Inline edit for string lists (prodi & track)
  const [editListTarget, setEditListTarget] = useState<{
    key: 'prodiOptions' | 'trackOptions';
    index: number;
    value: string;
  } | null>(null);

  // Payment Account Form (Rekening Tujuan Pembayaran)
  const [accFormOpen, setAccFormOpen] = useState(false);
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [accBankName, setAccBankName] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [accHolder, setAccHolder] = useState('');
  const [accNote, setAccNote] = useState('');

  // Document Template Form
  const [docFormOpen, setDocFormOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docName, setDocName] = useState('');
  const [docDesc, setDocDesc] = useState('');
  const [docRequired, setDocRequired] = useState(true);

  // Finance Template Form
  const [finFormOpen, setFinFormOpen] = useState(false);
  const [editingFinId, setEditingFinId] = useState<string | null>(null);
  const [finTitle, setFinTitle] = useState('');
  const [finCategory, setFinCategory] =
    useState<FinanceTemplate['category']>('pendaftaran');
  const [finDesc, setFinDesc] = useState('');
  const [finAmount, setFinAmount] = useState('250000');
  const [finDueDate, setFinDueDate] = useState('30 Mei 2025');
  const [finRequiredForCard, setFinRequiredForCard] = useState(true);

  const addStringOption = (
    key: 'prodiOptions' | 'trackOptions',
    val: string,
    reset: () => void
  ) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    if (siteConfig[key].includes(trimmed)) return;
    onUpdateSiteConfig((prev) => ({
      ...prev,
      [key]: [...prev[key], trimmed],
    }));
    reset();
  };

  const removeStringOption = (
    key: 'prodiOptions' | 'trackOptions',
    index: number
  ) => {
    if (siteConfig[key].length <= 1) return;
    onUpdateSiteConfig((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));
  };

  const commitListEdit = () => {
    if (!editListTarget || !editListTarget.value.trim()) {
      setEditListTarget(null);
      return;
    }
    const { key, index, value } = editListTarget;
    onUpdateSiteConfig((prev) => ({
      ...prev,
      [key]: prev[key].map((item, idx) => (idx === index ? value.trim() : item)),
    }));
    setEditListTarget(null);
  };

  const handleSavePaymentAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accBankName.trim() || !accNumber.trim() || !accHolder.trim()) return;

    const currentAccounts = siteConfig.paymentAccounts ?? [];
    const nextAccounts: PaymentAccount[] = editingAccId
      ? currentAccounts.map((acc) =>
          acc.id === editingAccId
            ? {
                ...acc,
                bankName: accBankName.trim(),
                accountNumber: accNumber.trim(),
                accountHolder: accHolder.trim(),
                note: accNote.trim() || undefined,
              }
            : acc
        )
      : [
          ...currentAccounts,
          {
            id: `acc-${Date.now()}`,
            bankName: accBankName.trim(),
            accountNumber: accNumber.trim(),
            accountHolder: accHolder.trim(),
            note: accNote.trim() || undefined,
          },
        ];

    onUpdateSiteConfig((prev) => ({
      ...prev,
      paymentAccounts: nextAccounts,
      paymentMethods: nextAccounts.map((a) => a.bankName),
    }));
    setAccFormOpen(false);
    setEditingAccId(null);
  };

  const handleDeletePaymentAccount = (accId: string) => {
    const currentAccounts = siteConfig.paymentAccounts ?? [];
    if (currentAccounts.length <= 1) return;
    const nextAccounts = currentAccounts.filter((a) => a.id !== accId);
    onUpdateSiteConfig((prev) => ({
      ...prev,
      paymentAccounts: nextAccounts,
      paymentMethods: nextAccounts.map((a) => a.bankName),
    }));
  };

  const handleSaveDocTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;

    const nextTemplates = editingDocId
      ? siteConfig.documentTemplates.map((d) =>
          d.id === editingDocId
            ? {
                ...d,
                name: docName.trim(),
                desc: docDesc.trim() || 'Berkas persyaratan pendaftaran.',
                required: docRequired,
              }
            : d
        )
      : [
          ...siteConfig.documentTemplates,
          {
            id: `doc-${Date.now()}`,
            name: docName.trim(),
            desc: docDesc.trim() || 'Berkas persyaratan pendaftaran.',
            required: docRequired,
          },
        ];

    onUpdateSiteConfig((prev) => ({
      ...prev,
      documentTemplates: nextTemplates,
    }));
    setDocFormOpen(false);
    setEditingDocId(null);
  };

  const handleSaveFinTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finTitle.trim()) return;
    const numericAmount = Math.max(0, Number(finAmount) || 0);

    const nextTemplates = editingFinId
      ? siteConfig.financeTemplates.map((f) =>
          f.id === editingFinId
            ? {
                ...f,
                title: finTitle.trim(),
                category: finCategory,
                description: finDesc.trim() || 'Tagihan administrasi mahasiswa baru.',
                amount: numericAmount,
                dueDate: finDueDate.trim() || '-',
                requiredForCard: finRequiredForCard,
              }
            : f
        )
      : [
          ...siteConfig.financeTemplates,
          {
            id: `fin-${Date.now()}`,
            title: finTitle.trim(),
            category: finCategory,
            description: finDesc.trim() || 'Tagihan administrasi mahasiswa baru.',
            amount: numericAmount,
            dueDate: finDueDate.trim() || '-',
            requiredForCard: finRequiredForCard,
          },
        ];

    onUpdateSiteConfig((prev) => ({
      ...prev,
      financeTemplates: nextTemplates,
    }));
    setFinFormOpen(false);
    setEditingFinId(null);
  };

  const paymentAccounts = siteConfig.paymentAccounts ?? [];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Master Konfigurasi PMB</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Program Studi, Rekening Pembayaran, Berkas & Tarif
          </h2>
          <p className="text-sm text-slate-600">
            Atur daftar Program Studi, jalur masuk, rekening tujuan pembayaran, syarat dokumen, serta nominal biaya pendaftaran.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onSyncTemplatesToApplicants(
              siteConfig.documentTemplates,
              siteConfig.financeTemplates
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Terapkan Berkas & Tarif ke Semua Pendaftar</span>
        </button>
      </div>

      {/* Bank Accounts & Payment Channels CRUD */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Rekening Bank & Metode Pembayaran ({paymentAccounts.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Masukkan nomor rekening bank atau QRIS tujuan yang tampil di halaman Keuangan calon mahasiswa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingAccId(null);
              setAccBankName('');
              setAccNumber('');
              setAccHolder(siteConfig.institutionShortName);
              setAccNote('');
              setAccFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Rekening</span>
          </button>
        </div>

        {accFormOpen && (
          <form
            onSubmit={handleSavePaymentAccount}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Nama Bank / Metode *
                </label>
                <input
                  type="text"
                  value={accBankName}
                  onChange={(e) => setAccBankName(e.target.value)}
                  placeholder="Contoh: Bank BCA"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Nomor Rekening / VA *
                </label>
                <input
                  type="text"
                  value={accNumber}
                  onChange={(e) => setAccNumber(e.target.value)}
                  placeholder="Contoh: 1234567890"
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Atas Nama Rekening *
                </label>
                <input
                  type="text"
                  value={accHolder}
                  onChange={(e) => setAccHolder(e.target.value)}
                  placeholder="Contoh: Yayasan STIKES Andalusia"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Keterangan (Opsional)
                </label>
                <input
                  type="text"
                  value={accNote}
                  onChange={(e) => setAccNote(e.target.value)}
                  placeholder="Contoh: Transfer / M-Banking"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAccFormOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                {editingAccId ? 'Simpan Rekening' : 'Tambahkan Rekening'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200">
          {paymentAccounts.map((acc) => (
            <div
              key={acc.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">
                    {acc.bankName}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono font-bold text-blue-700 tabular-nums text-sm">
                    {acc.accountNumber}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-700 font-medium">
                    a.n. {acc.accountHolder}
                  </span>
                </div>
                {acc.note && <p className="text-slate-500">{acc.note}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAccId(acc.id);
                    setAccBankName(acc.bankName);
                    setAccNumber(acc.accountNumber);
                    setAccHolder(acc.accountHolder);
                    setAccNote(acc.note || '');
                    setAccFormOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit Rekening</span>
                </button>
                <button
                  type="button"
                  disabled={paymentAccounts.length <= 1}
                  onClick={() => handleDeletePaymentAccount(acc.id)}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Hapus rekening ${acc.bankName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Prodi & Jalur Pendaftaran String Option Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(
          [
            {
              key: 'prodiOptions',
              title: 'Daftar Program Studi',
              placeholder: 'Tambah Prodi baru...',
              value: newProdi,
              setValue: setNewProdi,
            },
            {
              key: 'trackOptions',
              title: 'Jalur Pendaftaran',
              placeholder: 'Tambah Jalur baru...',
              value: newTrack,
              setValue: setNewTrack,
            },
          ] as const
        ).map((group) => (
          <section
            key={group.key}
            className="bg-white border border-slate-200 rounded-xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                {group.title}
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {siteConfig[group.key].length}
              </span>
            </div>

            <div className="p-4 border-b border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={group.value}
                onChange={(e) => group.setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStringOption(group.key, group.value, () => group.setValue(''));
                  }
                }}
                placeholder={group.placeholder}
                className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() =>
                  addStringOption(group.key, group.value, () => group.setValue(''))
                }
                className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shrink-0"
                aria-label={`Tambah ${group.title}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 flex-1 max-h-72 overflow-y-auto">
              {siteConfig[group.key].map((item, idx) => {
                const isEditing =
                  editListTarget?.key === group.key && editListTarget.index === idx;

                return (
                  <div
                    key={`${group.key}-${idx}`}
                    className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          value={editListTarget.value}
                          onChange={(e) =>
                            setEditListTarget({ ...editListTarget, value: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              commitListEdit();
                            }
                          }}
                          className="flex-1 min-w-0 px-2.5 py-1 text-xs border border-blue-400 rounded-md focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={commitListEdit}
                          className="p-1 text-emerald-700 hover:bg-emerald-50 rounded"
                          aria-label="Simpan"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditListTarget(null)}
                          className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                          aria-label="Batal"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-slate-800 truncate">{item}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setEditListTarget({
                                key: group.key,
                                index: idx,
                                value: item,
                              })
                            }
                            className="p-1 text-slate-400 hover:text-blue-600 rounded"
                            aria-label={`Edit ${item}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={siteConfig[group.key].length <= 1}
                            onClick={() => removeStringOption(group.key, idx)}
                            className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 rounded"
                            aria-label={`Hapus ${item}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Document Templates CRUD */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Template Dokumen Persyaratan ({siteConfig.documentTemplates.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar berkas yang wajib/opsional diunggah oleh pendaftar baru
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingDocId(null);
              setDocName('');
              setDocDesc('');
              setDocRequired(true);
              setDocFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Syarat Dokumen</span>
          </button>
        </div>

        {docFormOpen && (
          <form
            onSubmit={handleSaveDocTemplate}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="Nama berkas (misal: Surat Rekomendasi Sekolah)"
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 px-2">
                <input
                  type="checkbox"
                  checked={docRequired}
                  onChange={(e) => setDocRequired(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Dokumen Wajib Diunggah</span>
              </label>
            </div>
            <input
              type="text"
              value={docDesc}
              onChange={(e) => setDocDesc(e.target.value)}
              placeholder="Deskripsi atau petunjuk unggah berkas..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDocFormOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                {editingDocId ? 'Simpan Dokumen' : 'Tambah Dokumen'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200">
          {siteConfig.documentTemplates.map((doc) => (
            <div
              key={doc.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">
                    {doc.name}
                  </span>
                  <span
                    className={`font-medium ${
                      doc.required ? 'text-red-600' : 'text-slate-500'
                    }`}
                  >
                    · {doc.required ? 'Wajib' : 'Opsional'}
                  </span>
                </div>
                <p className="text-slate-500">{doc.desc}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDocId(doc.id);
                    setDocName(doc.name);
                    setDocDesc(doc.desc);
                    setDocRequired(doc.required);
                    setDocFormOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={siteConfig.documentTemplates.length <= 1}
                  onClick={() =>
                    onUpdateSiteConfig((prev) => ({
                      ...prev,
                      documentTemplates: prev.documentTemplates.filter(
                        (d) => d.id !== doc.id
                      ),
                    }))
                  }
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Hapus ${doc.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Finance Templates CRUD */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Template Tarif & Biaya Keuangan ({siteConfig.financeTemplates.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian biaya pendaftaran, tes kesehatan, maupun registrasi ulang
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingFinId(null);
              setFinTitle('');
              setFinCategory('pendaftaran');
              setFinDesc('');
              setFinAmount('250000');
              setFinDueDate(siteConfig.deadlineDate);
              setFinRequiredForCard(true);
              setFinFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Komponen Biaya</span>
          </button>
        </div>

        {finFormOpen && (
          <form
            onSubmit={handleSaveFinTemplate}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={finTitle}
                onChange={(e) => setFinTitle(e.target.value)}
                placeholder="Nama tagihan"
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
              <input
                type="number"
                min={0}
                value={finAmount}
                onChange={(e) => setFinAmount(e.target.value)}
                placeholder="Nominal (Rp)"
                className="px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                required
              />
              <input
                type="text"
                value={finDueDate}
                onChange={(e) => setFinDueDate(e.target.value)}
                placeholder="Jatuh tempo (misal: 30 Mei 2025)"
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <select
                value={finCategory}
                onChange={(e) =>
                  setFinCategory(e.target.value as FinanceTemplate['category'])
                }
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="pendaftaran">Kategori: Pendaftaran</option>
                <option value="kesehatan">Kategori: Tes Kesehatan</option>
                <option value="daftar_ulang">Kategori: Daftar Ulang</option>
              </select>

              <input
                type="text"
                value={finDesc}
                onChange={(e) => setFinDesc(e.target.value)}
                placeholder="Keterangan tagihan"
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 px-1">
                <input
                  type="checkbox"
                  checked={finRequiredForCard}
                  onChange={(e) => setFinRequiredForCard(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Syarat Cetak Kartu PDF</span>
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFinFormOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                {editingFinId ? 'Simpan Biaya' : 'Tambah Biaya'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200">
          {siteConfig.financeTemplates.map((fin) => (
            <div
              key={fin.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">
                    {fin.title}
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    · {formatRupiah(fin.amount)}
                  </span>
                  <span className="text-slate-500">
                    · {fin.requiredForCard ? 'Syarat Kartu' : 'Pasca Kelulusan'} · Jatuh
                    tempo {fin.dueDate}
                  </span>
                </div>
                <p className="text-slate-500">{fin.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingFinId(fin.id);
                    setFinTitle(fin.title);
                    setFinCategory(fin.category);
                    setFinDesc(fin.description);
                    setFinAmount(String(fin.amount));
                    setFinDueDate(fin.dueDate);
                    setFinRequiredForCard(fin.requiredForCard);
                    setFinFormOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={siteConfig.financeTemplates.length <= 1}
                  onClick={() =>
                    onUpdateSiteConfig((prev) => ({
                      ...prev,
                      financeTemplates: prev.financeTemplates.filter(
                        (f) => f.id !== fin.id
                      ),
                    }))
                  }
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Hapus ${fin.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. AdminSettingsTab                                                        */
/* -------------------------------------------------------------------------- */

interface AdminSettingsTabProps {
  siteConfig: SiteConfig;
  onSaveSettings: (partial: Partial<SiteConfig>) => void;
}

export function AdminSettingsTab({
  siteConfig,
  onSaveSettings,
}: AdminSettingsTabProps) {
  const [form, setForm] = useState({
    institutionShortName: siteConfig.institutionShortName,
    institutionFullName: siteConfig.institutionFullName,
    academicYear: siteConfig.academicYear,
    whatsappContact: siteConfig.whatsappContact,
    officeHours: siteConfig.officeHours,
    deadlineDate: siteConfig.deadlineDate,
    examDate: siteConfig.examDate,
    announcementDate: siteConfig.announcementDate,
    loginHeadline: siteConfig.loginHeadline,
    loginDescription: siteConfig.loginDescription,
  });

  useEffect(() => {
    setForm({
      institutionShortName: siteConfig.institutionShortName,
      institutionFullName: siteConfig.institutionFullName,
      academicYear: siteConfig.academicYear,
      whatsappContact: siteConfig.whatsappContact,
      officeHours: siteConfig.officeHours,
      deadlineDate: siteConfig.deadlineDate,
      examDate: siteConfig.examDate,
      announcementDate: siteConfig.announcementDate,
      loginHeadline: siteConfig.loginHeadline,
      loginDescription: siteConfig.loginDescription,
    });
  }, [siteConfig]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      institutionShortName: form.institutionShortName.trim() || siteConfig.institutionShortName,
      institutionFullName: form.institutionFullName.trim() || siteConfig.institutionFullName,
      academicYear: form.academicYear.trim() || siteConfig.academicYear,
      whatsappContact: form.whatsappContact.trim() || siteConfig.whatsappContact,
      officeHours: form.officeHours.trim() || siteConfig.officeHours,
      deadlineDate: form.deadlineDate.trim() || siteConfig.deadlineDate,
      examDate: form.examDate.trim() || siteConfig.examDate,
      announcementDate: form.announcementDate.trim() || siteConfig.announcementDate,
      loginHeadline: form.loginHeadline.trim() || siteConfig.loginHeadline,
      loginDescription: form.loginDescription.trim() || siteConfig.loginDescription,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
          <Sliders className="w-4 h-4" aria-hidden="true" />
          <span>Pengaturan Global Portal</span>
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Identitas Kampus, Jadwal & Teks Halaman Login
        </h2>
        <p className="text-sm text-slate-600">
          Seluruh perubahan di sini langsung memperbarui halaman login, sidebar, dashboard mahasiswa, serta dokumen PDF.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            01. Identitas Institusi & Kontak Sekretariat
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Singkat Institusi
              </label>
              <input
                type="text"
                value={form.institutionShortName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, institutionShortName: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap Institusi (Header PDF & Kartu)
              </label>
              <input
                type="text"
                value={form.institutionFullName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, institutionFullName: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tahun Akademik
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, academicYear: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                WhatsApp Sekretariat PMB
              </label>
              <input
                type="text"
                value={form.whatsappContact}
                onChange={(e) =>
                  setForm((p) => ({ ...p, whatsappContact: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Jam Layanan Kampus
              </label>
              <input
                type="text"
                value={form.officeHours}
                onChange={(e) =>
                  setForm((p) => ({ ...p, officeHours: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            02. Jadwal Penting Gelombang Aktif
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Batas Berkas & Pembayaran
              </label>
              <input
                type="text"
                value={form.deadlineDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deadlineDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tanggal Ujian CBT & Tes Kesehatan
              </label>
              <input
                type="text"
                value={form.examDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, examDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tanggal Pengumuman Kelulusan
              </label>
              <input
                type="text"
                value={form.announcementDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, announcementDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            03. Teks Halaman Login & Sambutan
          </h3>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Judul Utama Halaman Login
              </label>
              <input
                type="text"
                value={form.loginHeadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, loginHeadline: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Deskripsi Portal Login
              </label>
              <textarea
                rows={3}
                value={form.loginDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, loginDescription: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <div className="px-6 sm:px-8 py-4 bg-slate-50 rounded-b-xl flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. AdminVerificationTab                                                    */
/* -------------------------------------------------------------------------- */

interface AdminVerificationTabProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  focusFilter?: 'all' | 'docs' | 'payments';
  onChangeFocusFilter?: (next: 'all' | 'docs' | 'payments') => void;
  onVerifyDoc: (applicantId: string, docId: string) => void;
  onVerifyManyDocs?: (
    items: { applicantId: string; docId: string }[],
    sectionLabel: string
  ) => void;
  onRejectDoc: (applicantId: string, docId: string) => void;
  onVerifyFinanceBill: (applicantId: string, billId: string) => void;
  onRejectFinanceBill: (applicantId: string, billId: string) => void;
  onPreviewDoc: (doc: DocumentItem, studentName: string) => void;
  onPreviewPayment: (bill: FinanceItem, studentName: string) => void;
}

type DocQueueGroupMode = 'by_section' | 'by_applicant';

export function AdminVerificationTab({
  applicants,
  siteConfig,
  focusFilter = 'all',
  onChangeFocusFilter,
  onVerifyDoc,
  onVerifyManyDocs,
  onRejectDoc,
  onVerifyFinanceBill,
  onRejectFinanceBill,
  onPreviewDoc,
  onPreviewPayment,
}: AdminVerificationTabProps) {
  const [docGroupMode, setDocGroupMode] = useState<DocQueueGroupMode>('by_section');
  const [selectedDocSection, setSelectedDocSection] = useState<string>('all');

  const pendingDocs = applicants.flatMap((app) =>
    app.documents
      .filter((doc) => doc.status === 'pending')
      .map((doc) => ({ applicant: app, doc }))
  );

  const templateSectionMap = new Map<
    string,
    { id: string; name: string; required: boolean; desc: string }
  >();
  siteConfig.documentTemplates.forEach((tpl) => {
    templateSectionMap.set(tpl.id, {
      id: tpl.id,
      name: tpl.name,
      required: tpl.required,
      desc: tpl.desc,
    });
  });
  pendingDocs.forEach(({ doc }) => {
    if (!templateSectionMap.has(doc.id)) {
      templateSectionMap.set(doc.id, {
        id: doc.id,
        name: doc.name,
        required: doc.required,
        desc: doc.desc,
      });
    }
  });

  const docSections = Array.from(templateSectionMap.values()).map((section) => ({
    ...section,
    items: pendingDocs.filter(({ doc }) => doc.id === section.id),
  }));

  const visibleDocSections =
    selectedDocSection === 'all'
      ? docSections
      : docSections.filter((s) => s.id === selectedDocSection);

  const applicantDocGroups = applicants
    .map((app) => ({
      applicant: app,
      items: app.documents.filter((d) => d.status === 'pending'),
    }))
    .filter((group) => group.items.length > 0);

  const handleApproveSection = (
    items: { applicantId: string; docId: string }[],
    sectionLabel: string
  ) => {
    if (items.length === 0) return;
    if (onVerifyManyDocs) {
      onVerifyManyDocs(items, sectionLabel);
    } else {
      items.forEach((item) => onVerifyDoc(item.applicantId, item.docId));
    }
  };

  const pendingBills = applicants.flatMap((app) =>
    app.finances
      .filter((bill) => bill.status === 'pending')
      .map((bill) => ({ applicant: app, bill }))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Pusat Verifikasi Panitia PMB</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Verifikasi Berkas Dokumen & Bukti Pembayaran
          </h2>
          <p className="text-sm text-slate-600">
            Setujui atau tolak berkas dokumen per bagian serta bukti pembayaran yang menunggu pemeriksaan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
          {onChangeFocusFilter && (
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'docs', label: `Dokumen (${pendingDocs.length})` },
                  { id: 'payments', label: `Pembayaran (${pendingBills.length})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFocusFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    focusFilter === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="text-xs text-slate-600 tabular-nums shrink-0">
            Antrean Pending:{' '}
            <strong className="font-mono text-slate-900">
              {pendingDocs.length + pendingBills.length} item
            </strong>
          </div>
        </div>
      </div>

      {/* 01. Pending Document Verification Queue (Separated by Section) */}
      {(focusFilter === 'all' || focusFilter === 'docs') && (
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                01. Antrean Verifikasi Dokumen ({pendingDocs.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                File berkas yang menunggu persetujuan dipisahkan per bagian agar lebih mudah diperiksa
              </p>
            </div>

            <div
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
              role="tablist"
              aria-label="Mode pemisahan antrean dokumen"
            >
              <button
                type="button"
                role="tab"
                aria-selected={docGroupMode === 'by_section'}
                onClick={() => setDocGroupMode('by_section')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  docGroupMode === 'by_section'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Per Bagian Berkas</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={docGroupMode === 'by_applicant'}
                onClick={() => setDocGroupMode('by_applicant')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  docGroupMode === 'by_applicant'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Per Pendaftar</span>
              </button>
            </div>
          </div>

          {docGroupMode === 'by_section' && (
            <div
              className="flex flex-wrap items-center gap-1.5 pt-1"
              role="tablist"
              aria-label="Filter bagian dokumen"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedDocSection === 'all'}
                onClick={() => setSelectedDocSection('all')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedDocSection === 'all'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Bagian ({pendingDocs.length})
              </button>
              {docSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedDocSection === section.id}
                  onClick={() => setSelectedDocSection(section.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap tabular-nums transition-colors ${
                    selectedDocSection === section.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : section.items.length > 0
                        ? 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {section.name} ({section.items.length})
                </button>
              ))}
            </div>
          )}
        </div>

        {docGroupMode === 'by_section' ? (
          <div className="divide-y divide-slate-200">
            {visibleDocSections.map((section, idx) => (
              <div key={section.id} className="bg-white">
                {/* Section Subheader */}
                <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <FileText
                      className="w-4 h-4 text-blue-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      Bagian {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {section.name}
                    </h4>
                    <span
                      className={`text-xs font-medium ${
                        section.required ? 'text-red-600' : 'text-slate-500'
                      }`}
                    >
                      · {section.required ? 'Wajib' : 'Opsional'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-mono text-xs tabular-nums font-semibold ${
                        section.items.length > 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {section.items.length > 0
                        ? `${section.items.length} file menunggu`
                        : '0 menunggu'}
                    </span>
                    {section.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleApproveSection(
                            section.items.map(({ applicant, doc }) => ({
                              applicantId: applicant.id,
                              docId: doc.id,
                            })),
                            section.name
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Setujui Bagian Ini</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Files inside this document section */}
                {section.items.length === 0 ? (
                  <div className="px-6 py-3.5 text-xs text-slate-500">
                    Tidak ada file pada bagian {section.name} yang menunggu review.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {section.items.map(({ applicant, doc }) => (
                      <div
                        key={`${applicant.id}-${doc.id}`}
                        className="px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">
                              {applicant.student.fullName}
                            </span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              ({applicant.registrationNumber})
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-slate-600">
                              {applicant.student.prodi}
                            </span>
                          </div>
                          <div className="text-slate-700 flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-blue-700">
                              {doc.fileName}
                            </span>
                            {doc.fileSize && (
                              <span className="text-slate-500 tabular-nums">
                                ({doc.fileSize})
                              </span>
                            )}
                            {doc.uploadedAt && (
                              <span className="text-slate-400">
                                · Diunggah {doc.uploadedAt}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewDoc(doc, applicant.student.fullName)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pratinjau</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectDoc(applicant.id, doc.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 font-semibold whitespace-nowrap"
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onVerifyDoc(applicant.id, doc.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Setujui Berkas</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {applicantDocGroups.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Semua berkas yang diunggah sudah selesai direview.
              </div>
            ) : (
              applicantDocGroups.map(({ applicant, items }) => (
                <div key={applicant.id} className="bg-white">
                  <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {applicant.student.fullName}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        ({applicant.registrationNumber})
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600">{applicant.student.prodi}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs tabular-nums font-semibold text-amber-700">
                        {items.length} file menunggu
                      </span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleApproveSection(
                              items.map((doc) => ({
                                applicantId: applicant.id,
                                docId: doc.id,
                              })),
                              applicant.student.fullName
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Setujui Semua Pendaftar Ini</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {items.map((doc) => (
                      <div
                        key={`${applicant.id}-${doc.id}`}
                        className="px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="font-semibold text-slate-900">
                            {doc.name}
                          </div>
                          <div className="text-slate-700 flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-blue-700">
                              {doc.fileName}
                            </span>
                            {doc.fileSize && (
                              <span className="text-slate-500 tabular-nums">
                                ({doc.fileSize})
                              </span>
                            )}
                            {doc.uploadedAt && (
                              <span className="text-slate-400">
                                · Diunggah {doc.uploadedAt}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewDoc(doc, applicant.student.fullName)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pratinjau</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectDoc(applicant.id, doc.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 font-semibold whitespace-nowrap"
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onVerifyDoc(applicant.id, doc.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Setujui Berkas</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
      )}

      {/* 02. Pending Payment Verification Queue */}
      {(focusFilter === 'all' || focusFilter === 'payments') && (
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              02. Antrean Verifikasi Pembayaran ({pendingBills.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bukti transfer pembayaran pendaftar yang menunggu konfirmasi lunas
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {pendingBills.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Tidak ada bukti pembayaran yang menunggu verifikasi.
            </div>
          ) : (
            pendingBills.map(({ applicant, bill }) => (
              <div
                key={`${applicant.id}-${bill.id}`}
                className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {applicant.student.fullName}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      ({applicant.registrationNumber})
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatRupiah(bill.amount)}
                    </span>
                  </div>
                  <div className="text-slate-700">
                    <strong>{bill.title}</strong> · {bill.paymentMethod || 'Transfer'}
                    {bill.senderAccount ? ` · Rek. ${bill.senderAccount}` : ''}
                    {bill.senderName ? ` (a.n. ${bill.senderName})` : ''}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {bill.proofFileName && (
                    <button
                      type="button"
                      onClick={() => onPreviewPayment(bill, applicant.student.fullName)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Bukti</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRejectFinanceBill(applicant.id, bill.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tolak</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onVerifyFinanceBill(applicant.id, bill.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tandai Lunas</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      )}
    </div>
  );
}
