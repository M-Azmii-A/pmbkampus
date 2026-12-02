import { useEffect, useState } from 'react';
import { Save, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AdmissionMetrics, SiteConfig, StudentData } from '../types/pmb';

interface DataDiriViewProps {
  student: StudentData;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onSave: (updated: StudentData) => void;
}

type FormErrors = Partial<Record<keyof StudentData, string>>;

export function DataDiriView({
  student,
  siteConfig,
  metrics,
  onSave,
}: DataDiriViewProps) {
  const [formData, setFormData] = useState<StudentData>(student);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setFormData(student);
    setErrors({});
  }, [student]);

  const isDirty = JSON.stringify(formData) !== JSON.stringify(student);

  const handleChange = (field: keyof StudentData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!formData.fullName.trim()) nextErrors.fullName = 'Nama lengkap wajib diisi.';
    if (!/^\d{16}$/.test(formData.nik.trim())) {
      nextErrors.nik = 'NIK harus terdiri dari tepat 16 digit angka.';
    }
    if (!/^\d{10}$/.test(formData.nisn.trim())) {
      nextErrors.nisn = 'NISN harus terdiri dari tepat 10 digit angka.';
    }
    if (!formData.birthPlace.trim()) nextErrors.birthPlace = 'Tempat lahir wajib diisi.';
    if (!formData.birthDate.trim()) nextErrors.birthDate = 'Tanggal lahir wajib diisi.';
    if (!formData.gender) nextErrors.gender = 'Jenis kelamin wajib dipilih.';
    if (!formData.religion) nextErrors.religion = 'Agama wajib dipilih.';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Format email tidak valid.';
    }
    if (!/^08\d{8,12}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
      nextErrors.phone = 'Nomor HP/WhatsApp harus diawali 08 (10–14 digit).';
    }
    if (!formData.city.trim()) nextErrors.city = 'Kota/Kabupaten wajib diisi.';
    if (!formData.address.trim()) nextErrors.address = 'Alamat lengkap wajib diisi.';

    if (!formData.schoolName.trim()) nextErrors.schoolName = 'Asal sekolah wajib diisi.';
    if (!formData.gradYear.trim()) nextErrors.gradYear = 'Tahun lulus wajib diisi.';
    if (!formData.track) nextErrors.track = 'Jalur pendaftaran wajib dipilih.';
    if (!formData.prodi) nextErrors.prodi = 'Program studi pilihan wajib dipilih.';

    if (!formData.parentName.trim()) {
      nextErrors.parentName = 'Nama orang tua / wali wajib diisi.';
    }
    if (!/^08\d{8,12}$/.test(formData.parentPhone.replace(/[\s-]/g, ''))) {
      nextErrors.parentPhone = 'Nomor HP orang tua wajib diawali 08 (10–14 digit).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleaned: StudentData = {
      ...formData,
      fullName: formData.fullName.trim(),
      nik: formData.nik.trim(),
      nisn: formData.nisn.trim(),
      birthPlace: formData.birthPlace.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      schoolName: formData.schoolName.trim(),
      parentName: formData.parentName.trim(),
      parentJob: formData.parentJob.trim(),
      parentPhone: formData.parentPhone.trim(),
    };

    onSave(cleaned);
  };

  const handleResetChanges = () => {
    setFormData(student);
    setErrors({});
  };

  const inputClass = (field: keyof StudentData) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Formulir Data Diri Calon Mahasiswa {siteConfig.institutionShortName}
          </h2>
          <p className="text-sm text-slate-600">
            Lengkapi identitas diri sesuai KTP/KK dan pilih 1 program studi tujuan Anda.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          {metrics.isDataComplete ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                100% Lengkap ({metrics.filledFields}/{metrics.totalFields})
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                {metrics.dataPct}% Lengkap ({metrics.filledFields}/{metrics.totalFields} kolom wajib)
              </span>
            </span>
          )}
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold">
              Terdapat data yang belum valid atau belum lengkap
            </div>
            <div className="mt-0.5 text-red-700">
              Mohon periksa kolom bertanda merah di bawah sebelum menyimpan formulir.
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {/* Section 1 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              01. Informasi Pribadi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Identitas resmi calon mahasiswa sesuai dokumen kependudukan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700">
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className={inputClass('fullName')}
                placeholder="Sesuai akta lahir / ijazah"
              />
              {errors.fullName && (
                <p className="text-xs text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="nik" className="block text-xs font-semibold text-slate-700">
                NIK (Nomor Induk Kependudukan) <span className="text-red-600">*</span>
              </label>
              <input
                id="nik"
                type="text"
                maxLength={16}
                value={formData.nik}
                onChange={(e) => handleChange('nik', e.target.value.replace(/\D/g, ''))}
                className={`${inputClass('nik')} font-mono tabular-nums`}
                placeholder="16 digit angka"
              />
              {errors.nik && <p className="text-xs text-red-600">{errors.nik}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="birthPlace" className="block text-xs font-semibold text-slate-700">
                Tempat Lahir <span className="text-red-600">*</span>
              </label>
              <input
                id="birthPlace"
                type="text"
                value={formData.birthPlace}
                onChange={(e) => handleChange('birthPlace', e.target.value)}
                className={inputClass('birthPlace')}
              />
              {errors.birthPlace && (
                <p className="text-xs text-red-600">{errors.birthPlace}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="birthDate" className="block text-xs font-semibold text-slate-700">
                Tanggal Lahir <span className="text-red-600">*</span>
              </label>
              <input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={(e) => handleChange('birthDate', e.target.value)}
                className={`${inputClass('birthDate')} tabular-nums`}
              />
              {errors.birthDate && (
                <p className="text-xs text-red-600">{errors.birthDate}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="gender" className="block text-xs font-semibold text-slate-700">
                Jenis Kelamin <span className="text-red-600">*</span>
              </label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
                className={inputClass('gender')}
              >
                <option value="">-- Pilih Jenis Kelamin --</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
              {errors.gender && <p className="text-xs text-red-600">{errors.gender}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="religion" className="block text-xs font-semibold text-slate-700">
                Agama <span className="text-red-600">*</span>
              </label>
              <select
                id="religion"
                value={formData.religion}
                onChange={(e) => handleChange('religion', e.target.value)}
                className={inputClass('religion')}
              >
                <option value="">-- Pilih Agama --</option>
                <option value="Islam">Islam</option>
                <option value="Kristen Protestan">Kristen Protestan</option>
                <option value="Katolik">Katolik</option>
                <option value="Hindu">Hindu</option>
                <option value="Buddha">Buddha</option>
                <option value="Konghucu">Konghucu</option>
              </select>
              {errors.religion && (
                <p className="text-xs text-red-600">{errors.religion}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              02. Kontak & Alamat Domisili
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Digunakan panitia {siteConfig.institutionShortName} untuk pengiriman jadwal ujian dan hasil seleksi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                Email Aktif <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={inputClass('email')}
                placeholder="nama@email.com"
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="block text-xs font-semibold text-slate-700">
                Nomor WhatsApp / HP <span className="text-red-600">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className={`${inputClass('phone')} tabular-nums`}
                placeholder="0812xxxxxxxx"
              />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="city" className="block text-xs font-semibold text-slate-700">
                Kota / Kabupaten & Provinsi <span className="text-red-600">*</span>
              </label>
              <input
                id="city"
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={inputClass('city')}
              />
              {errors.city && <p className="text-xs text-red-600">{errors.city}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="address" className="block text-xs font-semibold text-slate-700">
                Alamat Lengkap (Jalan, RT/RW, Kelurahan, Kecamatan) <span className="text-red-600">*</span>
              </label>
              <textarea
                id="address"
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className={inputClass('address')}
              />
              {errors.address && (
                <p className="text-xs text-red-600">{errors.address}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 3 - 1 Pilihan Program Studi */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              03. Asal Sekolah & Pilihan Program Studi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih 1 program studi yang dituju di {siteConfig.institutionShortName}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="schoolName" className="block text-xs font-semibold text-slate-700">
                Asal Sekolah (SMA / SMK / MA) <span className="text-red-600">*</span>
              </label>
              <input
                id="schoolName"
                type="text"
                value={formData.schoolName}
                onChange={(e) => handleChange('schoolName', e.target.value)}
                className={inputClass('schoolName')}
              />
              {errors.schoolName && (
                <p className="text-xs text-red-600">{errors.schoolName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nisn" className="block text-xs font-semibold text-slate-700">
                  NISN <span className="text-red-600">*</span>
                </label>
                <input
                  id="nisn"
                  type="text"
                  maxLength={10}
                  value={formData.nisn}
                  onChange={(e) => handleChange('nisn', e.target.value.replace(/\D/g, ''))}
                  className={`${inputClass('nisn')} font-mono tabular-nums`}
                  placeholder="10 digit"
                />
                {errors.nisn && <p className="text-xs text-red-600">{errors.nisn}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="gradYear" className="block text-xs font-semibold text-slate-700">
                  Tahun Lulus <span className="text-red-600">*</span>
                </label>
                <select
                  id="gradYear"
                  value={formData.gradYear}
                  onChange={(e) => handleChange('gradYear', e.target.value)}
                  className={`${inputClass('gradYear')} tabular-nums`}
                >
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                </select>
                {errors.gradYear && (
                  <p className="text-xs text-red-600">{errors.gradYear}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="track" className="block text-xs font-semibold text-slate-700">
                Jalur Pendaftaran <span className="text-red-600">*</span>
              </label>
              <select
                id="track"
                value={formData.track}
                onChange={(e) => handleChange('track', e.target.value)}
                className={inputClass('track')}
              >
                {siteConfig.trackOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.track && <p className="text-xs text-red-600">{errors.track}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prodi" className="block text-xs font-semibold text-slate-700">
                Pilihan Program Studi (1 Pilihan) <span className="text-red-600">*</span>
              </label>
              <select
                id="prodi"
                value={formData.prodi}
                onChange={(e) => handleChange('prodi', e.target.value)}
                className={inputClass('prodi')}
              >
                <option value="">-- Pilih Program Studi --</option>
                {siteConfig.prodiOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.prodi && <p className="text-xs text-red-600">{errors.prodi}</p>}
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              04. Data Orang Tua / Wali
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Kontak darurat keluarga dan penanggung jawab administrasi mahasiswa
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="parentName" className="block text-xs font-semibold text-slate-700">
                Nama Ayah / Ibu / Wali <span className="text-red-600">*</span>
              </label>
              <input
                id="parentName"
                type="text"
                value={formData.parentName}
                onChange={(e) => handleChange('parentName', e.target.value)}
                className={inputClass('parentName')}
                placeholder="Contoh: Budi Santoso"
              />
              {errors.parentName && (
                <p className="text-xs text-red-600">{errors.parentName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="parentJob" className="block text-xs font-semibold text-slate-700">
                Pekerjaan Orang Tua (Opsional)
              </label>
              <input
                id="parentJob"
                type="text"
                value={formData.parentJob}
                onChange={(e) => handleChange('parentJob', e.target.value)}
                className={inputClass('parentJob')}
                placeholder="Contoh: Tenaga Medis / Swasta"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="parentPhone" className="block text-xs font-semibold text-slate-700">
                Nomor HP Orang Tua / Wali <span className="text-red-600">*</span>
              </label>
              <input
                id="parentPhone"
                type="tel"
                value={formData.parentPhone}
                onChange={(e) => handleChange('parentPhone', e.target.value)}
                className={`${inputClass('parentPhone')} tabular-nums`}
                placeholder="0812xxxxxxxx"
              />
              {errors.parentPhone && (
                <p className="text-xs text-red-600">{errors.parentPhone}</p>
              )}
            </div>
          </div>
        </section>

        {/* Footer Actions */}
        <div className="px-6 sm:px-8 py-5 bg-slate-50/80 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {isDirty
              ? 'Anda memiliki perubahan yang belum disimpan.'
              : 'Semua perubahan pada formulir telah tersimpan.'}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetChanges}
              disabled={!isDirty}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Batal Perubahan</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simpan Data Diri</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
