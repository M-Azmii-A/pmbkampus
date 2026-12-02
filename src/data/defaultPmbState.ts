import {
  AnnouncementItem,
  DocumentItem,
  DocumentTemplate,
  FinanceItem,
  FinanceTemplate,
  PaymentAccount,
  PmbAppState,
  SiteConfig,
} from '../types/pmb';

export const STORAGE_KEY = 'pmb_stikes_andalusia_v3';

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@stikesandalusia.ac.id',
  password: 'admin123',
  name: 'Dr. Rina Kusuma, M.Kes',
};

export const REQUIRED_STUDENT_FIELDS: (keyof PmbAppState['applicants'][number]['student'])[] = [
  'fullName',
  'nik',
  'nisn',
  'birthPlace',
  'birthDate',
  'gender',
  'religion',
  'email',
  'phone',
  'city',
  'address',
  'schoolName',
  'gradYear',
  'track',
  'prodi',
  'parentName',
  'parentPhone',
];

export const DEFAULT_DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'ktp',
    name: 'Scan KTP / Kartu Pelajar',
    desc: 'Identitas diri asli yang masih berlaku dalam format JPG, PNG, atau PDF.',
    required: true,
  },
  {
    id: 'foto',
    name: 'Pas Foto Terbaru 3x4',
    desc: 'Latar belakang merah, pakaian formal rapi, posisi wajah menghadap kamera.',
    required: true,
  },
  {
    id: 'rapor',
    name: 'Scan Rapor Semester 1 - 5',
    desc: 'Gabungan nilai rapor semester 1 hingga 5 dalam satu berkas PDF atau gambar jelas.',
    required: true,
  },
  {
    id: 'ijazah',
    name: 'Ijazah / Surat Keterangan Lulus (SKL)',
    desc: 'Dokumen kelulusan resmi yang dilegalisir oleh sekolah asal.',
    required: true,
  },
  {
    id: 'kk',
    name: 'Scan Kartu Keluarga (KK)',
    desc: 'Digunakan untuk verifikasi susunan keluarga dan data orang tua/wali.',
    required: true,
  },
  {
    id: 'bebas_buta_warna',
    name: 'Surat Keterangan Sehat & Tidak Buta Warna',
    desc: 'Khusus pendaftar program studi kesehatan dari Puskesmas / Klinik / RS.',
    required: true,
  },
];

export const DEFAULT_FINANCE_TEMPLATES: FinanceTemplate[] = [
  {
    id: 'fin-pendaftaran',
    title: 'Biaya Formulir & Pendaftaran PMB',
    category: 'pendaftaran',
    description: 'Biaya administrasi pendaftaran mahasiswa baru STIKES Andalusia.',
    amount: 250000,
    dueDate: '30 Mei 2025',
    requiredForCard: true,
  },
  {
    id: 'fin-kesehatan',
    title: 'Biaya Tes Kesehatan & Psikotes',
    category: 'kesehatan',
    description:
      'Pemeriksaan kesehatan fisik, buta warna, dan psikotes calon tenaga kesehatan.',
    amount: 350000,
    dueDate: '30 Mei 2025',
    requiredForCard: true,
  },
  {
    id: 'fin-daftar-ulang',
    title: 'Biaya Daftar Ulang, Jas Almamater & Praktik',
    category: 'daftar_ulang',
    description: 'Dibayarkan setelah calon mahasiswa dinyatakan Lulus seleksi masuk.',
    amount: 4500000,
    dueDate: '25 Jun 2025',
    requiredForCard: false,
  },
];

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    date: '12 Mei 2025',
    category: 'Administrasi',
    title: 'Batas Unggah Berkas & Pembayaran Gelombang 1',
    description:
      'Calon mahasiswa wajib melengkapi data diri, berkas persyaratan, dan pelunasan biaya pendaftaran serta tes kesehatan paling lambat 30 Mei 2025.',
  },
  {
    id: 'ann-2',
    date: '05 Jun 2025',
    category: 'Jadwal Seleksi',
    title: 'Ujian Seleksi CBT & Tes Kesehatan Lapangan',
    description:
      'Kartu peserta ujian resmi (PDF) hanya dapat dicetak setelah seluruh berkas dan administrasi keuangan berstatus Terverifikasi & Lunas.',
  },
  {
    id: 'ann-3',
    date: '15 Jun 2025',
    category: 'Kelulusan',
    title: 'Pengumuman Status Kelulusan STIKES Andalusia',
    description:
      'Hasil penetapan kelulusan (Lulus / Tidak Lulus) diumumkan pada menu Pengumuman dan Progres Pendaftaran.',
  },
  {
    id: 'ann-4',
    date: '25 Jun 2025',
    category: 'Administrasi',
    title: 'Batas Akhir Daftar Ulang & Pengukuran Jas Almamater',
    description:
      'Peserta yang dinyatakan Lulus Seleksi diharapkan menyelesaikan pembayaran daftar ulang di menu Keuangan sebelum 25 Juni 2025.',
  },
];

export const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccount[] = [
  {
    id: 'acc-bsi',
    bankName: 'Bank Syariah Indonesia (BSI)',
    accountNumber: '7189023456',
    accountHolder: 'PMB STIKES Andalusia',
    note: 'Transfer Bank / Virtual Account BSI',
  },
  {
    id: 'acc-mandiri',
    bankName: 'Bank Mandiri',
    accountNumber: '1300024589012',
    accountHolder: 'Yayasan Kesehatan Andalusia',
    note: 'Transfer Antar Bank / Livin Mandiri',
  },
  {
    id: 'acc-bni',
    bankName: 'Bank BNI',
    accountNumber: '0891234567',
    accountHolder: 'STIKES Andalusia',
    note: 'Transfer Bank / BNI Mobile',
  },
  {
    id: 'acc-qris',
    bankName: 'QRIS STIKES Andalusia',
    accountNumber: 'ID102003004005',
    accountHolder: 'PMB STIKES Andalusia',
    note: 'Scan QRIS semua e-wallet & m-banking',
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  institutionShortName: 'STIKES Andalusia',
  institutionFullName: 'Sekolah Tinggi Ilmu Kesehatan Andalusia',
  academicYear: '2025/2026',
  whatsappContact: '0812-3456-7890',
  officeHours: 'Senin–Jumat · 08.00–16.00 WIB',
  deadlineDate: '30 Mei 2025',
  examDate: '05 Jun 2025',
  announcementDate: '15 Jun 2025',
  loginHeadline: 'Portal Penerimaan Mahasiswa Baru',
  loginDescription:
    'Sistem terpadu pendaftaran mahasiswa baru Sekolah Tinggi Ilmu Kesehatan Andalusia untuk pengelolaan biodata, dokumen persyaratan, administrasi keuangan, dan hasil seleksi.',
  prodiOptions: [
    'S1 Ilmu Keperawatan',
    'D3 Kebidanan',
    'S1 Farmasi',
    'S1 Kesehatan Masyarakat',
    'D3 Teknologi Laboratorium Medis',
    'S1 Administrasi Rumah Sakit',
  ],
  trackOptions: [
    'Gelombang 1 - Reguler',
    'Jalur Prestasi Akademik (PMDK)',
    'Jalur Beasiswa KIP-Kuliah',
    'Jalur Alih Jenjang / RPL',
  ],
  paymentMethods: DEFAULT_PAYMENT_ACCOUNTS.map((a) => a.bankName),
  paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
  documentTemplates: DEFAULT_DOCUMENT_TEMPLATES,
  financeTemplates: DEFAULT_FINANCE_TEMPLATES,
  announcements: DEFAULT_ANNOUNCEMENTS,
};

export function createBaseDocuments(
  statusPreset: 'empty' | 'partial' | 'pending_all' | 'verified_all',
  templates: DocumentTemplate[] = DEFAULT_DOCUMENT_TEMPLATES
): DocumentItem[] {
  const isEmpty = statusPreset === 'empty';
  return templates.map((tpl, index) => {
    let status: DocumentItem['status'] = 'unuploaded';
    let fileName = '';
    let fileSize = '';
    let fileType = '';
    let uploadedAt: string | undefined;
    let verifiedAt: string | undefined;

    if (!isEmpty) {
      if (statusPreset === 'verified_all') {
        status = 'verified';
        fileName = `${tpl.id}_berkas.pdf`;
        fileSize = '1.15 MB';
        fileType = 'application/pdf';
        uploadedAt = '10 Mei 2025, 09:14';
        verifiedAt = '12 Mei 2025, 09:30';
      } else if (statusPreset === 'pending_all') {
        status = index === 0 ? 'verified' : 'pending';
        fileName = `${tpl.id}_berkas.pdf`;
        fileSize = '1.05 MB';
        fileType = 'application/pdf';
        uploadedAt = '11 Mei 2025, 16:05';
        verifiedAt = index === 0 ? '11 Mei 2025, 17:00' : undefined;
      } else if (statusPreset === 'partial') {
        if (index === 0) {
          status = 'verified';
          fileName = 'ktp_peserta.jpg';
          fileSize = '1.24 MB';
          fileType = 'image/jpeg';
          uploadedAt = '10 Mei 2025, 09:14';
          verifiedAt = '10 Mei 2025, 14:20';
        } else if (index === 1) {
          status = 'pending';
          fileName = 'pas_foto_3x4.png';
          fileSize = '840 KB';
          fileType = 'image/png';
          uploadedAt = '11 Mei 2025, 16:05';
        }
      }
    }

    return {
      id: tpl.id,
      name: tpl.name,
      desc: tpl.desc,
      required: tpl.required,
      status,
      fileName,
      fileSize,
      fileType,
      uploadedAt,
      verifiedAt,
    };
  });
}

export function createBaseFinances(
  regSuffix: string,
  preset: 'empty' | 'partial' | 'pending_all' | 'paid_all' | 'paid_with_reg',
  templates: FinanceTemplate[] = DEFAULT_FINANCE_TEMPLATES
): FinanceItem[] {
  const isEmpty = preset === 'empty';
  return templates.map((tpl, idx) => {
    const vaPrefix = `88420${idx + 1}`;
    let status: FinanceItem['status'] = 'unpaid';
    let paymentMethod: string | undefined;
    let proofFileName: string | undefined;
    let proofFileSize: string | undefined;
    let proofFileType: string | undefined;
    let paidAt: string | undefined;
    let verifiedAt: string | undefined;

    if (!isEmpty) {
      if (tpl.category === 'pendaftaran') {
        status = 'paid';
        paymentMethod = 'Virtual Account BSI';
        proofFileName = 'bukti_bayar_formulir.jpg';
        proofFileSize = '420 KB';
        proofFileType = 'image/jpeg';
        paidAt = '10 Mei 2025, 08:45';
        verifiedAt = '10 Mei 2025, 10:15';
      } else if (tpl.category === 'kesehatan') {
        if (preset === 'paid_all' || preset === 'paid_with_reg') {
          status = 'paid';
          paymentMethod = 'Virtual Account Mandiri';
          proofFileName = 'bukti_tes_kesehatan.jpg';
          proofFileSize = '510 KB';
          proofFileType = 'image/jpeg';
          paidAt = '11 Mei 2025, 14:10';
          verifiedAt = '12 Mei 2025, 10:00';
        } else if (preset === 'pending_all') {
          status = 'pending';
          paymentMethod = 'Virtual Account Mandiri';
          proofFileName = 'bukti_tes_kesehatan.jpg';
          proofFileSize = '510 KB';
          proofFileType = 'image/jpeg';
          paidAt = '11 Mei 2025, 14:10';
        }
      } else if (tpl.category === 'daftar_ulang' && preset === 'paid_with_reg') {
        status = 'paid';
        paymentMethod = 'Virtual Account BNI';
        proofFileName = 'bukti_daftar_ulang.pdf';
        proofFileSize = '780 KB';
        proofFileType = 'application/pdf';
        paidAt = '16 Jun 2025, 11:20';
        verifiedAt = '16 Jun 2025, 13:05';
      }
    }

    return {
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      description: tpl.description,
      amount: tpl.amount,
      dueDate: tpl.dueDate,
      requiredForCard: tpl.requiredForCard,
      status,
      paymentMethod,
      virtualAccount: `${vaPrefix}${regSuffix}`,
      proofFileName,
      proofFileSize,
      proofFileType,
      paidAt,
      verifiedAt,
    };
  });
}

export const DEFAULT_PMB_STATE: PmbAppState = {
  authSession: null,
  siteConfig: DEFAULT_SITE_CONFIG,
  applicants: [
    {
      id: 'app-1',
      registrationNumber: 'AND-2025-00104',
      registeredAt: '10 Mei 2025',
      password: 'siswa123',
      student: {
        fullName: 'Aulia Putri Maharani',
        nik: '3273015508060004',
        nisn: '0065432198',
        birthPlace: 'Bandung',
        birthDate: '2006-08-15',
        gender: 'Perempuan',
        religion: 'Islam',
        email: 'aulia.putri@email.com',
        phone: '081298765432',
        city: 'Kota Bandung, Jawa Barat',
        address: 'Jl. Kesehatan Raya No. 18, Kec. Sukajadi',
        schoolName: 'SMAN 3 Bandung',
        gradYear: '2025',
        track: 'Gelombang 1 - Reguler',
        prodi: 'S1 Ilmu Keperawatan',
        parentName: '',
        parentJob: '',
        parentPhone: '',
      },
      documents: createBaseDocuments('partial'),
      finances: createBaseFinances('00104', 'partial'),
      examCompleted: false,
      graduationStatus: 'dalam_proses',
      emailVerified: true,
    },
    {
      id: 'app-2',
      registrationNumber: 'AND-2025-00105',
      registeredAt: '09 Mei 2025',
      password: 'siswa123',
      student: {
        fullName: 'Siti Rahmawati',
        nik: '3204124403060002',
        nisn: '0061122334',
        birthPlace: 'Cimahi',
        birthDate: '2006-03-04',
        gender: 'Perempuan',
        religion: 'Islam',
        email: 'siti.rahma@email.com',
        phone: '081344556677',
        city: 'Kota Cimahi, Jawa Barat',
        address: 'Jl. Gatot Subroto No. 12, Cimahi Tengah',
        schoolName: 'SMK Kesehatan Rajawali',
        gradYear: '2025',
        track: 'Jalur Prestasi Akademik (PMDK)',
        prodi: 'D3 Kebidanan',
        parentName: 'Hendra Wijaya',
        parentJob: 'Wiraswasta',
        parentPhone: '081222334455',
      },
      documents: createBaseDocuments('verified_all'),
      finances: createBaseFinances('00105', 'paid_with_reg'),
      examCompleted: true,
      examScore: 91,
      graduationStatus: 'lulus',
      adminNote: 'Lulus peringkat 5 besar Jalur PMDK D3 Kebidanan.',
      emailVerified: true,
    },
    {
      id: 'app-3',
      registrationNumber: 'AND-2025-00106',
      registeredAt: '11 Mei 2025',
      password: 'siswa123',
      student: {
        fullName: 'Muhammad Rizky Pratama',
        nik: '3273051209050008',
        nisn: '0059988776',
        birthPlace: 'Garut',
        birthDate: '2005-09-12',
        gender: 'Laki-laki',
        religion: 'Islam',
        email: 'm.rizky@email.com',
        phone: '085211223344',
        city: 'Kab. Garut, Jawa Barat',
        address: 'Jl. Cimanuk No. 77, Tarogong Kidul',
        schoolName: 'MAN 1 Garut',
        gradYear: '2024',
        track: 'Gelombang 1 - Reguler',
        prodi: 'S1 Farmasi',
        parentName: 'Ahmad Fauzi',
        parentJob: 'ASN Guru',
        parentPhone: '081399887766',
      },
      documents: createBaseDocuments('pending_all'),
      finances: createBaseFinances('00106', 'pending_all'),
      examCompleted: false,
      graduationStatus: 'dalam_proses',
      emailVerified: true,
    },
    {
      id: 'app-4',
      registrationNumber: 'AND-2025-00107',
      registeredAt: '08 Mei 2025',
      password: 'siswa123',
      student: {
        fullName: 'Dewi Kartika Sari',
        nik: '3273086101060001',
        nisn: '0067788990',
        birthPlace: 'Tasikmalaya',
        birthDate: '2006-01-21',
        gender: 'Perempuan',
        religion: 'Kristen Protestan',
        email: 'dewi.kartika@email.com',
        phone: '082133445566',
        city: 'Kota Tasikmalaya, Jawa Barat',
        address: 'Jl. Siliwangi No. 92, Tawang',
        schoolName: 'SMAN 1 Tasikmalaya',
        gradYear: '2025',
        track: 'Gelombang 1 - Reguler',
        prodi: 'D3 Teknologi Laboratorium Medis',
        parentName: 'Yohanes Sitorus',
        parentJob: 'Karyawan Swasta',
        parentPhone: '081266778899',
      },
      documents: createBaseDocuments('verified_all'),
      finances: createBaseFinances('00107', 'paid_all'),
      examCompleted: true,
      examScore: 54,
      graduationStatus: 'tidak_lulus',
      adminNote: 'Nilai ambang batas tes potensi akademik belum terpenuhi pada Gelombang 1.',
      emailVerified: true,
    },
    {
      id: 'app-5',
      registrationNumber: 'AND-2025-00108',
      registeredAt: '12 Mei 2025',
      password: 'siswa123',
      student: {
        fullName: 'Nadia Kusuma Wardani',
        nik: '3273114907060003',
        nisn: '0063344556',
        birthPlace: 'Sumedang',
        birthDate: '2006-07-09',
        gender: 'Perempuan',
        religion: 'Islam',
        email: 'nadia.wardani@email.com',
        phone: '087855667788',
        city: 'Kab. Sumedang, Jawa Barat',
        address: 'Jl. Mayor Abdurahman No. 33, Sumedang Utara',
        schoolName: 'SMAN 1 Sumedang',
        gradYear: '2025',
        track: 'Jalur Beasiswa KIP-Kuliah',
        prodi: 'S1 Kesehatan Masyarakat',
        parentName: 'Suparman',
        parentJob: 'Petani',
        parentPhone: '085311220099',
      },
      documents: createBaseDocuments('verified_all'),
      finances: createBaseFinances('00108', 'paid_all'),
      examCompleted: false,
      graduationStatus: 'dalam_proses',
      emailVerified: true,
    },
  ],
};
