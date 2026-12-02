import { useRef, useState } from 'react';
import {
  Wallet,
  Upload,
  Eye,
  Copy,
  Check,
  ShieldCheck,
  AlertCircle,
  Landmark,
  Pencil,
  Save,
} from 'lucide-react';
import {
  AdmissionMetrics,
  FinanceItem,
  GraduationStatus,
  PaymentAccount,
  SiteConfig,
} from '../types/pmb';
import { formatRupiah } from '../utils/metrics';
import { StatusLabel } from './StatusLabel';

interface KeuanganViewProps {
  finances: FinanceItem[];
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  graduationStatus: GraduationStatus;
  onUploadPaymentProof: (
    billId: string,
    method: string,
    file: File,
    senderAccount?: string,
    senderName?: string
  ) => void;
  onConfirmPaymentInstant: (
    billId: string,
    method: string,
    senderAccount?: string,
    senderName?: string
  ) => void;
  onUpdatePaymentDetails: (
    billId: string,
    method: string,
    senderAccount: string,
    senderName: string
  ) => void;
  onSimulateVerifyFinance: () => void;
  onPreviewProof: (bill: FinanceItem) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

export function KeuanganView({
  finances,
  siteConfig,
  metrics,
  graduationStatus,
  onUploadPaymentProof,
  onConfirmPaymentInstant,
  onUpdatePaymentDetails,
  onSimulateVerifyFinance,
  onPreviewProof,
}: KeuanganViewProps) {
  const [selectedMethods, setSelectedMethods] = useState<Record<string, string>>({});
  const [senderAccounts, setSenderAccounts] = useState<Record<string, string>>({});
  const [senderNames, setSenderNames] = useState<Record<string, string>>({});
  const [editingPaidBillId, setEditingPaidBillId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const activeBillIdRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const accounts: PaymentAccount[] =
    siteConfig.paymentAccounts && siteConfig.paymentAccounts.length > 0
      ? siteConfig.paymentAccounts
      : siteConfig.paymentMethods.map((name, idx) => ({
          id: `fallback-${idx}`,
          bankName: name,
          accountNumber: '-',
          accountHolder: siteConfig.institutionShortName,
        }));

  const totalAllBills = finances.reduce((sum, b) => sum + b.amount, 0);
  const totalPaidAll = finances
    .filter((b) => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);
  const remainingRequired = metrics.totalRequiredAmount - metrics.paidRequiredAmount;
  const pendingBillsCount = finances.filter((b) => b.status === 'pending').length;

  const getMethodForBill = (bill: FinanceItem) =>
    selectedMethods[bill.id] ??
    bill.paymentMethod ??
    accounts[0]?.bankName ??
    'Virtual Account';

  const getSenderAccountForBill = (bill: FinanceItem) =>
    senderAccounts[bill.id] !== undefined
      ? senderAccounts[bill.id]
      : bill.senderAccount ?? '';

  const getSenderNameForBill = (bill: FinanceItem) =>
    senderNames[bill.id] !== undefined
      ? senderNames[bill.id]
      : bill.senderName ?? '';

  const findAccountByName = (name: string): PaymentAccount | undefined =>
    accounts.find((a) => a.bankName === name);

  const handleCopyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleTriggerUpload = (billId: string) => {
    setUploadError(null);
    activeBillIdRef.current = billId;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const billId = activeBillIdRef.current;
    activeBillIdRef.current = null;
    if (!file || !billId) return;

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const validExt = ['pdf', 'jpg', 'jpeg', 'png'].includes(ext);
    if (!ALLOWED_TYPES.includes(file.type) && !validExt) {
      setUploadError(
        `Format bukti transfer "${file.name}" tidak didukung. Gunakan PDF, JPG, atau PNG.`
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError(
        `Ukuran berkas "${file.name}" melebihi batas maksimal 5 MB.`
      );
      return;
    }

    const bill = finances.find((b) => b.id === billId);
    if (bill) {
      onUploadPaymentProof(
        billId,
        getMethodForBill(bill),
        file,
        getSenderAccountForBill(bill).trim() || undefined,
        getSenderNameForBill(bill).trim() || undefined
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Keuangan & Administrasi Pembayaran
            </h2>
            <p className="text-sm text-slate-600">
              Kelola pembayaran formulir pendaftaran, tes kesehatan, serta registrasi ulang {siteConfig.institutionShortName}.
            </p>
          </div>

          <button
            type="button"
            onClick={onSimulateVerifyFinance}
            disabled={pendingBillsCount === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Simulasi Verifikasi Keuangan ({pendingBillsCount})</span>
          </button>
        </div>

        {/* 4-Column Finance KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pt-1">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-xs text-slate-500">Syarat Cetak Kartu Ujian</div>
            <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
              {formatRupiah(metrics.totalRequiredAmount)}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {metrics.paidRequiredBillsCount}/{metrics.requiredBillsCount} tagihan wajib lunas
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-xs text-slate-500">Sisa Tagihan Pendaftaran</div>
            <div
              className={`font-display text-lg font-bold tabular-nums ${
                remainingRequired === 0 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {formatRupiah(remainingRequired)}
            </div>
            <div className="text-xs text-slate-500">
              {remainingRequired === 0 ? 'Seluruh syarat pendaftaran lunas' : 'Perlu segera diselesaikan'}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-xs text-slate-500">Total Sudah Dibayar</div>
            <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
              {formatRupiah(totalPaidAll)}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              Dari total {formatRupiah(totalAllBills)}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-xs text-slate-500">Status Administrasi</div>
            <div>
              <StatusLabel
                kind={
                  metrics.isFinanceCleared
                    ? 'success'
                    : pendingBillsCount > 0
                      ? 'info'
                      : 'warning'
                }
                label={
                  metrics.isFinanceCleared
                    ? 'Syarat Kartu Lunas'
                    : pendingBillsCount > 0
                      ? 'Menunggu Verifikasi'
                      : 'Ada Tagihan Belum Lunas'
                }
              />
            </div>
            <div className="text-xs text-slate-500">
              Pendaftaran & Tes Kesehatan
            </div>
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Official Destination Bank Accounts Directory */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Rekening Tujuan Pembayaran Resmi {siteConfig.institutionShortName}
              </h3>
              <p className="text-xs text-slate-500">
                Pilih salah satu rekening di bawah atau masukkan nomor rekening Anda saat konfirmasi pembayaran
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-200 sm:divide-y-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:divide-x">
          {accounts.map((acc) => {
            const copyId = `dir-${acc.id}`;
            return (
              <div key={acc.id} className="p-4 sm:p-5 space-y-1.5">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {acc.bankName}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-teal-700 tabular-nums truncate">
                    {acc.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(copyId, acc.accountNumber)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700 shrink-0"
                    title={`Salin rekening ${acc.bankName}`}
                  >
                    {copiedKey === copyId ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700">Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="text-xs text-slate-600 truncate">
                  a.n. {acc.accountHolder}
                </div>
                {acc.note && (
                  <div className="text-[11px] text-slate-400 truncate">
                    {acc.note}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Invoices List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {finances.map((bill) => {
          const isLockedDaftarUlang =
            bill.category === 'daftar_ulang' && graduationStatus !== 'lulus';
          const statusProps =
            bill.status === 'paid'
              ? { kind: 'success' as const, label: 'Lunas' }
              : bill.status === 'pending'
                ? { kind: 'warning' as const, label: 'Menunggu Verifikasi' }
                : isLockedDaftarUlang
                  ? { kind: 'muted' as const, label: 'Aktif Jika Lulus' }
                  : { kind: 'danger' as const, label: 'Belum Dibayar' };

          const activeMethod = getMethodForBill(bill);
          const matchedAccount = findAccountByName(activeMethod);
          const currentSenderAccount = getSenderAccountForBill(bill);
          const currentSenderName = getSenderNameForBill(bill);
          const isEditingPaid = editingPaidBillId === bill.id;

          return (
            <div key={bill.id} className="p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                      bill.status === 'paid'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : bill.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <Wallet className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {bill.title}
                      </h3>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          bill.requiredForCard ? 'text-teal-700' : 'text-slate-500'
                        }`}
                      >
                        {bill.requiredForCard
                          ? 'Syarat Cetak Kartu'
                          : 'Registrasi Mahasiswa Baru'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {bill.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
                      <span>
                        Jatuh tempo:{' '}
                        <strong className="text-slate-700 tabular-nums">
                          {bill.dueDate}
                        </strong>
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span>VA Tagihan:</span>
                        <span className="font-mono font-medium text-slate-800 tabular-nums">
                          {bill.virtualAccount}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(bill.id, bill.virtualAccount)}
                          className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-800 font-medium ml-1"
                          title="Salin Nomor Virtual Account"
                        >
                          {copiedKey === bill.id ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Disalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-2 shrink-0">
                  <div className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {formatRupiah(bill.amount)}
                  </div>
                  <StatusLabel kind={statusProps.kind} label={statusProps.label} />
                </div>
              </div>

              {/* Payment Controls */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                {bill.status === 'paid' && !isEditingPaid ? (
                  <div className="flex flex-wrap items-center justify-between w-full gap-3">
                    <div className="text-xs text-slate-600 tabular-nums space-y-0.5">
                      <div>
                        Dibayar via{' '}
                        <strong className="text-slate-900">
                          {bill.paymentMethod || 'Virtual Account'}
                        </strong>{' '}
                        {bill.paidAt ? `pada ${bill.paidAt}` : ''}
                        {bill.verifiedAt ? ` · Diverifikasi ${bill.verifiedAt}` : ''}
                      </div>
                      {(bill.senderAccount || bill.senderName) && (
                        <div className="text-slate-500">
                          Rekening pengirim:{' '}
                          <span className="font-mono text-slate-800">
                            {bill.senderAccount || '-'}
                          </span>
                          {bill.senderName ? ` (a.n. ${bill.senderName})` : ''}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPaidBillId(bill.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit Rekening</span>
                      </button>
                      {bill.proofFileName && (
                        <button
                          type="button"
                          onClick={() => onPreviewProof(bill)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Lihat Bukti ({bill.proofFileName})</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : isLockedDaftarUlang ? (
                  <div className="text-xs text-slate-500">
                    Tagihan daftar ulang akan aktif secara otomatis setelah panitia menetapkan status Anda sebagai <strong>Lulus Seleksi</strong>.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor={`method-${bill.id}`}
                          className="block text-[11px] font-semibold text-slate-600"
                        >
                          Rekening / Metode Tujuan
                        </label>
                        <select
                          id={`method-${bill.id}`}
                          value={activeMethod}
                          onChange={(e) =>
                            setSelectedMethods((prev) => ({
                              ...prev,
                              [bill.id]: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:border-teal-600"
                        >
                          {accounts.map((acc) => (
                            <option key={acc.id} value={acc.bankName}>
                              {acc.bankName} ({acc.accountNumber})
                            </option>
                          ))}
                          {!accounts.some((a) => a.bankName === activeMethod) && (
                            <option value={activeMethod}>{activeMethod}</option>
                          )}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`sender-acc-${bill.id}`}
                          className="block text-[11px] font-semibold text-slate-600"
                        >
                          No. Rekening Pengirim / Referensi
                        </label>
                        <input
                          id={`sender-acc-${bill.id}`}
                          type="text"
                          value={currentSenderAccount}
                          onChange={(e) =>
                            setSenderAccounts((prev) => ({
                              ...prev,
                              [bill.id]: e.target.value,
                            }))
                          }
                          placeholder="Masukkan nomor rekening pengirim"
                          className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`sender-name-${bill.id}`}
                          className="block text-[11px] font-semibold text-slate-600"
                        >
                          Atas Nama Rekening Pengirim
                        </label>
                        <input
                          id={`sender-name-${bill.id}`}
                          type="text"
                          value={currentSenderName}
                          onChange={(e) =>
                            setSenderNames((prev) => ({
                              ...prev,
                              [bill.id]: e.target.value,
                            }))
                          }
                          placeholder="Nama pemilik rekening"
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
                        />
                      </div>
                    </div>

                    {matchedAccount && (
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                        <span>Transfer ke:</span>
                        <strong className="text-slate-900">
                          {matchedAccount.bankName}
                        </strong>
                        <span className="font-mono font-semibold text-teal-700 tabular-nums">
                          {matchedAccount.accountNumber}
                        </span>
                        <span>(a.n. {matchedAccount.accountHolder})</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {bill.proofFileName && (
                          <button
                            type="button"
                            onClick={() => onPreviewProof(bill)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="font-mono truncate max-w-[180px]">
                              {bill.proofFileName}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdatePaymentDetails(
                              bill.id,
                              activeMethod,
                              currentSenderAccount.trim(),
                              currentSenderName.trim()
                            );
                            if (isEditingPaid) setEditingPaidBillId(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold whitespace-nowrap transition-colors"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Simpan Data Rekening</span>
                        </button>

                        {isEditingPaid ? (
                          <button
                            type="button"
                            onClick={() => setEditingPaidBillId(null)}
                            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                          >
                            Selesai
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleTriggerUpload(bill.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold whitespace-nowrap transition-colors"
                            >
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {bill.proofFileName
                                  ? 'Ganti Bukti Transfer'
                                  : 'Unggah Bukti Transfer'}
                              </span>
                            </button>

                            {bill.status === 'unpaid' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onConfirmPaymentInstant(
                                    bill.id,
                                    activeMethod,
                                    currentSenderAccount.trim() || undefined,
                                    currentSenderName.trim() || undefined
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                              >
                                <span>Konfirmasi Bayar Sekarang</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
