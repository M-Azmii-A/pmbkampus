import { useState } from 'react';
import { MonitorCheck, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ApplicantRecord, SiteConfig } from '../types/pmb';

interface EntranceTestModalProps {
  isOpen: boolean;
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  onClose: () => void;
  onSubmitScore: (score: number) => void;
}

interface TestQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
}

const ENTRANCE_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: 'q1',
    category: 'Pengetahuan Kesehatan Dasar',
    question:
      'Rentang tekanan darah sistolik dan diastolik normal pada orang dewasa sehat menurut pedoman klinis umum adalah:',
    options: [
      '90/60 mmHg hingga 120/80 mmHg',
      '140/90 mmHg hingga 160/100 mmHg',
      '70/40 mmHg hingga 85/55 mmHg',
      '150/95 mmHg hingga 180/110 mmHg',
    ],
    correctIndex: 0,
  },
  {
    id: 'q2',
    category: 'Biologi & Anatomi Manusia',
    question:
      'Organ tubuh manusia yang berfungsi utama menyaring darah serta mengatur keseimbangan cairan dan elektrolit melalui produksi urin adalah:',
    options: ['Hati', 'Ginjal', 'Pankreas', 'Limpa'],
    correctIndex: 1,
  },
  {
    id: 'q3',
    category: 'Pencegahan Infeksi',
    question:
      'Langkah pertama yang paling efektif untuk mencegah penularan infeksi silang di fasilitas pelayanan kesehatan adalah:',
    options: [
      'Menutup tirai ruang rawat pasien',
      'Melakukan kebersihan tangan (cuci tangan 6 langkah) sesuai momen WHO',
      'Memberikan antibiotik sebelum pemeriksaan dokter',
      'Mengukur suhu ruangan setiap hari',
    ],
    correctIndex: 1,
  },
  {
    id: 'q4',
    category: 'Numerasi Klinis',
    question:
      'Seorang pasien membutuhkan dosis obat 500 mg dalam sehari yang dibagi ke dalam 2 kali pemberian yang sama. Berapa mg obat yang diberikan pada setiap kali minum?',
    options: ['125 mg', '200 mg', '250 mg', '300 mg'],
    correctIndex: 2,
  },
  {
    id: 'q5',
    category: 'Etika & Komunikasi Kesehatan',
    question:
      'Sikap profesional tenaga kesehatan saat menerima keluhan pasien atau keluarga pasien adalah:',
    options: [
      'Mengabaikan keluhan jika pasien belum melunasi biaya',
      'Mendengarkan dengan empati, menjaga kerahasiaan rekam medis, dan menjelaskan prosedur secara jelas',
      'Membagikan kondisi pasien di media sosial untuk edukasi tanpa izin',
      'Menyerahkan sepenuhnya kepada petugas keamanan',
    ],
    correctIndex: 1,
  },
];

export function EntranceTestModal({
  isOpen,
  applicant,
  siteConfig,
  onClose,
  onSubmitScore,
}: EntranceTestModalProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = ENTRANCE_TEST_QUESTIONS.length;

  const handleSelect = (qId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      setErrorMsg(
        `Harap lengkapi seluruh ${totalQuestions} soal tes masuk sebelum mengirim jawaban (terjawab ${answeredCount}/${totalQuestions}).`
      );
      return;
    }

    const correctCount = ENTRANCE_TEST_QUESTIONS.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const computedScore = Math.round((correctCount / totalQuestions) * 100);
    onSubmitScore(computedScore);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entrance-test-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl my-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
              <MonitorCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="entrance-test-title"
                className="font-display text-base font-bold text-slate-900 truncate"
              >
                Tes Masuk Seleksi PMB {siteConfig.institutionShortName}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {applicant.student.fullName} ·{' '}
                <span className="font-mono tabular-nums">
                  {applicant.registrationNumber}
                </span>{' '}
                · {applicant.student.prodi || '-'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
            aria-label="Tutup tes masuk"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto divide-y divide-slate-200">
          <div className="px-6 py-3.5 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2 text-xs text-teal-950">
            <span>
              Jawab seluruh <strong>{totalQuestions} soal pilihan ganda</strong> potensi akademik & pengetahuan dasar kesehatan.
            </span>
            <span className="font-mono font-semibold tabular-nums">
              Terjawab: {answeredCount}/{totalQuestions}
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mx-6 my-4 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle
                className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="divide-y divide-slate-200">
            {ENTRANCE_TEST_QUESTIONS.map((q, idx) => (
              <fieldset key={q.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-teal-700 tabular-nums">
                    Soal {idx + 1} dari {totalQuestions}
                  </span>
                  <span className="text-slate-500">{q.category}</span>
                </div>

                <legend className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {q.question}
                </legend>

                <div className="space-y-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const checked = answers[q.id] === optIdx;
                    return (
                      <label
                        key={optIdx}
                        className={`flex items-start gap-3 p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'border-teal-600 bg-teal-50/70 text-slate-900 font-medium'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={checked}
                          onChange={() => handleSelect(q.id, optIdx)}
                          className="mt-0.5 text-teal-600 focus:ring-teal-500"
                        />
                        <span className="leading-relaxed">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-50 flex items-center justify-between gap-3 sticky bottom-0 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Simpan Nanti
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Kirim Jawaban Tes Masuk</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
