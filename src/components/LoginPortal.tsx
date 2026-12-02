import { useState } from 'react';
import {
  HeartPulse,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  UserPlus,
  LogIn,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import { ADMIN_DEMO_CREDENTIALS } from '../data/defaultPmbState';
import { ApplicantRecord, SiteConfig } from '../types/pmb';

interface LoginPortalProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  onStudentLogin: (applicantId: string) => void;
  onStudentRegister: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => ApplicantRecord;
  onVerifyStudentEmail: (applicantId: string) => void;
  onResendVerificationCode: (applicantId: string) => string;
  onAdminLogin: (adminName: string, adminEmail: string) => void;
  onRequestReset: () => void;
}

type AuthMode = 'login' | 'register' | 'verify_email';

export function LoginPortal({
  applicants,
  siteConfig,
  onStudentLogin,
  onStudentRegister,
  onVerifyStudentEmail,
  onResendVerificationCode,
  onAdminLogin,
  onRequestReset,
}: LoginPortalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [pendingVerifyId, setPendingVerifyId] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const pendingApplicant = pendingVerifyId
    ? applicants.find((a) => a.id === pendingVerifyId) ?? null
    : null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const idTrim = identifier.trim().toLowerCase();
    const passTrim = password;

    if (!idTrim || !passTrim) {
      setErrorMsg('Harap masukkan Email / Nomor Pendaftaran dan Kata Sandi.');
      return;
    }

    if (
      idTrim === ADMIN_DEMO_CREDENTIALS.email.toLowerCase() &&
      passTrim === ADMIN_DEMO_CREDENTIALS.password
    ) {
      onAdminLogin(ADMIN_DEMO_CREDENTIALS.name, ADMIN_DEMO_CREDENTIALS.email);
      return;
    }

    const foundStudent = applicants.find(
      (app) =>
        (app.student.email.toLowerCase() === idTrim ||
          app.registrationNumber.toLowerCase() === idTrim) &&
        app.password === passTrim
    );

    if (foundStudent) {
      if (foundStudent.emailVerified === false) {
        setPendingVerifyId(foundStudent.id);
        setOtpInput('');
        setAuthMode('verify_email');
        setErrorMsg(
          'Email akun ini belum diverifikasi. Silakan masukkan kode verifikasi email terlebih dahulu sebelum login.'
        );
        return;
      }
      onStudentLogin(foundStudent.id);
      return;
    }

    setErrorMsg('Email / Nomor Pendaftaran atau Kata Sandi tidak valid.');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setErrorMsg('Format email tidak valid.');
      return;
    }
    if (
      regEmail.trim().toLowerCase() === ADMIN_DEMO_CREDENTIALS.email.toLowerCase() ||
      applicants.some(
        (a) => a.student.email.toLowerCase() === regEmail.trim().toLowerCase()
      )
    ) {
      setErrorMsg(
        'Email tersebut sudah terdaftar. Silakan masuk melalui halaman Masuk.'
      );
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    const created = onStudentRegister({
      fullName: regName.trim(),
      email: regEmail.trim(),
      password: regPassword,
    });

    setPendingVerifyId(created.id);
    setOtpInput('');
    setAuthMode('verify_email');
    setRegName('');
    setRegEmail('');
    setRegPassword('');
  };

  const handleVerifyEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!pendingApplicant) {
      setAuthMode('login');
      return;
    }

    const expected = pendingApplicant.verificationCode || '';
    if (otpInput.trim() !== expected) {
      setErrorMsg('Kode verifikasi email tidak sesuai. Periksa kembali kode 6 digit Anda.');
      return;
    }

    onVerifyStudentEmail(pendingApplicant.id);
    setIdentifier(pendingApplicant.student.email);
    setPassword('');
    setOtpInput('');
    setPendingVerifyId(null);
    setAuthMode('login');
    setSuccessMsg(
      `Email ${pendingApplicant.student.email} berhasil diverifikasi! Silakan login kembali menggunakan email dan kata sandi Anda untuk masuk ke dashboard.`
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 rounded-xl bg-slate-900 text-slate-100 p-7 sm:p-8 flex flex-col justify-between gap-8 border border-slate-800">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
                <HeartPulse className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white leading-tight">
                  {siteConfig.institutionShortName}
                </div>
                <div className="text-xs text-slate-400">
                  Tahun Akademik {siteConfig.academicYear}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-snug [text-wrap:balance]">
                {siteConfig.loginHeadline}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                {siteConfig.loginDescription}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2.5 text-xs">
              <div className="text-slate-400 font-medium">
                Alur Pendaftaran Calon Mahasiswa
              </div>
              <ol className="space-y-1.5 text-slate-300 list-decimal list-inside">
                <li>Buat akun & verifikasi email</li>
                <li>Login kembali untuk masuk ke dashboard</li>
                <li>Isi formulir data diri, unggah berkas & pilih prodi</li>
                <li>Lakukan pembayaran & isi tes masuk</li>
                <li>Pengumuman kelulusan & cetak kartu PDF (Selesai)</li>
              </ol>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-3 text-xs">
              <div className="text-slate-400 font-medium">
                Jadwal Penting Gelombang 1
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">Batas Berkas & Pembayaran</span>
                  <span className="font-mono tabular-nums text-teal-300">
                    {siteConfig.deadlineDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">Ujian CBT & Tes Kesehatan</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {siteConfig.examDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">Pengumuman Kelulusan</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {siteConfig.announcementDate}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Sekretariat PMB · {siteConfig.whatsappContact}
            </span>
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Simulasi</span>
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {authMode === 'login'
                    ? 'Masuk ke Portal PMB'
                    : authMode === 'register'
                      ? 'Buat Akun Calon Mahasiswa'
                      : 'Verifikasi Email Pendaftar'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {authMode === 'login'
                    ? `Masuk menggunakan akun Calon Mahasiswa atau Admin ${siteConfig.institutionShortName}.`
                    : authMode === 'register'
                      ? `Langkah 1: Buat akun baru sebelum verifikasi email & login ke dashboard.`
                      : `Langkah 2: Masukkan kode verifikasi yang dikirim ke email Anda.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-teal-700 whitespace-nowrap shrink-0 transition-colors"
              >
                {authMode === 'login' ? (
                  <>
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buat Akun Baru</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Login</span>
                  </>
                )}
              </button>
            </div>

            {successMsg && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900"
              >
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
              >
                <AlertCircle
                  className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email atau Nomor Pendaftaran
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="contoh: aulia.putri@email.com atau AND-2025-00104"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      aria-label={
                        showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                      }
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                >
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="text-xs text-slate-500">
                    Akun Simulasi (klik untuk mengisi otomatis):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier('aulia.putri@email.com');
                        setPassword('siswa123');
                        setErrorMsg(null);
                      }}
                      className="text-left px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        Aulia Putri (Mhs)
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">
                        aulia.putri@email.com
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier('siti.rahma@email.com');
                        setPassword('siswa123');
                        setErrorMsg(null);
                      }}
                      className="text-left px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        Siti Rahmawati (Lulus)
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">
                        siti.rahma@email.com
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier(ADMIN_DEMO_CREDENTIALS.email);
                        setPassword(ADMIN_DEMO_CREDENTIALS.password);
                        setErrorMsg(null);
                      }}
                      className="text-left px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        Admin Kampus
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">
                        {ADMIN_DEMO_CREDENTIALS.email}
                      </div>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Nama Lengkap <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nama lengkap sesuai ijazah"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email Aktif <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                  <p className="text-[11px] text-slate-500">
                    Kode verifikasi akun akan dikirimkan ke alamat email ini sebelum Anda login.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Buat Kata Sandi <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                >
                  <span>Buat Akun & Lanjut Verifikasi Email</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}

            {authMode === 'verify_email' && pendingApplicant && (
              <form onSubmit={handleVerifyEmailSubmit} className="space-y-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <MailCheck className="w-4 h-4 text-teal-600" aria-hidden="true" />
                    <span>Simulasi Kotak Masuk Email Verifikasi</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Halo <strong>{pendingApplicant.student.fullName}</strong>, akun Anda dengan nomor pendaftaran{' '}
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {pendingApplicant.registrationNumber}
                    </span>{' '}
                    telah dibuat. Gunakan kode 6 digit berikut untuk memverifikasi email{' '}
                    <strong>{pendingApplicant.student.email}</strong>:
                  </p>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-lg font-bold tracking-widest text-teal-700 tabular-nums">
                      {pendingApplicant.verificationCode}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOtpInput(pendingApplicant.verificationCode || '')
                      }
                      className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                    >
                      Isi Kode Otomatis
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="otp-code"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Kode Verifikasi Email (6 Digit)
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan 6 digit kode"
                    className="w-full px-3.5 py-2.5 text-base font-mono tracking-widest tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Verifikasi Email & Lanjut Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextCode = onResendVerificationCode(pendingApplicant.id);
                      setSuccessMsg(
                        `Kode verifikasi baru (${nextCode}) telah dikirim ulang ke ${pendingApplicant.student.email}.`
                      );
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kirim Ulang Kode</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
