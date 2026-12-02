import { X, FileText, RotateCcw } from 'lucide-react';
import { StatusLabel } from './StatusLabel';

export interface PreviewPayload {
  title: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  previewUrl?: string;
  statusKind: 'success' | 'warning' | 'danger';
  statusLabel: string;
}

interface DocumentPreviewModalProps {
  preview: PreviewPayload | null;
  onClose: () => void;
}

export function DocumentPreviewModal({
  preview,
  onClose,
}: DocumentPreviewModalProps) {
  if (!preview) return null;

  const isImage =
    preview.fileType.startsWith('image/') && Boolean(preview.previewUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="preview-modal-title"
              className="font-display text-base font-bold text-slate-900 truncate"
            >
              {preview.title}
            </h3>
            <p className="text-xs text-slate-500 font-mono truncate mt-0.5">
              {preview.fileName}
              {preview.fileSize ? ` · ${preview.fileSize}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Tutup pratinjau"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[260px]">
          {isImage ? (
            <img
              src={preview.previewUrl}
              alt={`Pratinjau ${preview.title}`}
              className="max-h-[380px] w-auto rounded-lg border border-slate-200 object-contain bg-white"
            />
          ) : (
            <div className="text-center space-y-3 max-w-sm">
              <div className="w-14 h-14 mx-auto rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-600">
                <FileText className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 break-all">
                  {preview.fileName}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {preview.fileType === 'application/pdf'
                    ? 'Berkas PDF siap diperiksa oleh panitia STIKES Andalusia.'
                    : 'Berkas tersimpan. Unggah gambar JPG/PNG dari perangkat Anda untuk melihat pratinjau visual langsung.'}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-4 bg-white">
          <StatusLabel kind={preview.statusKind} label={preview.statusLabel} />
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmResetModal({
  isOpen,
  onConfirm,
  onCancel,
}: ConfirmResetModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onCancel}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 id="reset-modal-title" className="font-display text-base font-bold text-slate-900">
              Reset Data Simulasi?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Seluruh perubahan pada biodata mahasiswa, berkas dokumen, pembayaran keuangan, dan status kelulusan akan dikembalikan ke data awal STIKES Andalusia.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
          >
            Ya, Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
