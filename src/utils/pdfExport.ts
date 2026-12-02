import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ApplicantRecord, SiteConfig } from '../types/pmb';
import {
  computeMetrics,
  formatRupiah,
  formatTimestampNow,
  getApplicantPhotoUrl,
  getGraduationLabel,
} from './metrics';

function drawInstitutionHeader(doc: jsPDF, title: string, subtitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title.toUpperCase(), 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(subtitle, 14, 21);

  doc.setTextColor(15, 23, 42);
}

export function downloadApplicantCardPdf(
  applicant: ApplicantRecord,
  siteConfig: SiteConfig
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const metrics = computeMetrics(applicant);
  const { student } = applicant;

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    `Panitia Penerimaan Mahasiswa Baru · Tahun Akademik ${siteConfig.academicYear}`
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('KARTU PESERTA & BUKTI KELENGKAPAN PMB', 14, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Dicetak pada: ${formatTimestampNow()}`, 14, 48);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 53, 182, 20, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.text('NOMOR PENDAFTARAN', 20, 60);
  doc.text('PILIHAN PROGRAM STUDI', 85, 60);
  doc.text('STATUS KELULUSAN', 150, 60);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(applicant.registrationNumber, 20, 67);
  doc.text(student.prodi || '-', 85, 67);
  doc.text(getGraduationLabel(applicant.graduationStatus).toUpperCase(), 150, 67);

  const photoUrl = getApplicantPhotoUrl(applicant);
  const photoBoxX = 162;
  const photoBoxY = 80;
  const photoBoxW = 34;
  const photoBoxH = 45;

  // Draw Pas Foto 3x4 frame beside biodata table
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 2, 2, 'FD');

  let photoDrawn = false;
  if (photoUrl && photoUrl.startsWith('data:image/')) {
    try {
      const imgFormat = photoUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
      doc.addImage(
        photoUrl,
        imgFormat,
        photoBoxX + 1,
        photoBoxY + 1,
        photoBoxW - 2,
        photoBoxH - 2
      );
      photoDrawn = true;
    } catch {
      photoDrawn = false;
    }
  }

  if (!photoDrawn) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('PAS FOTO', photoBoxX + photoBoxW / 2, photoBoxY + 20, {
      align: 'center',
    });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('3 x 4 cm', photoBoxX + photoBoxW / 2, photoBoxY + 26, {
      align: 'center',
    });
  }

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Foto Resmi Peserta', photoBoxX + photoBoxW / 2, photoBoxY + photoBoxH + 4.5, {
    align: 'center',
  });

  autoTable(doc, {
    startY: 80,
    margin: { left: 14, right: 54 },
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5,
    },
    styles: {
      fontSize: 8.8,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [['Data Calon Mahasiswa', 'Keterangan']],
    body: [
      ['Nama Lengkap', student.fullName || '-'],
      ['NIK / NISN', `${student.nik || '-'} / ${student.nisn || '-'}`],
      [
        'Tempat, Tanggal Lahir',
        `${student.birthPlace || '-'}, ${student.birthDate || '-'}`,
      ],
      ['Jenis Kelamin / Agama', `${student.gender || '-'} / ${student.religion || '-'}`],
      ['Asal Sekolah (Lulus)', `${student.schoolName || '-'} (${student.gradYear || '-'})`],
      ['Jalur Pendaftaran', student.track || '-'],
      ['Email / WhatsApp', `${student.email || '-'} / ${student.phone || '-'}`],
      ['Alamat Domisili', `${student.address || '-'}, ${student.city || '-'}`],
      [
        'Orang Tua / Wali',
        `${student.parentName || '-'} (${student.parentPhone || '-'})`,
      ],
    ],
  });

  const tableEndY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 170;
  const afterBioY = Math.max(tableEndY, photoBoxY + photoBoxH + 8);

  autoTable(doc, {
    startY: afterBioY + 8,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.8,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [['Aspek Kelengkapan', 'Progres', 'Status']],
    body: [
      [
        'Biodata & Pilihan Program Studi',
        `${metrics.filledFields}/${metrics.totalFields} kolom wajib (${metrics.dataPct}%)`,
        metrics.isDataComplete ? 'Lengkap' : 'Belum Lengkap',
      ],
      [
        'Verifikasi Berkas Persyaratan',
        `${metrics.verifiedDocs}/${metrics.totalDocs} berkas terverifikasi`,
        metrics.isDocsVerified ? 'Terverifikasi' : 'Belum Lengkap',
      ],
      [
        'Administrasi Keuangan Pendaftaran & Tes Kesehatan',
        `${formatRupiah(metrics.paidRequiredAmount)} / ${formatRupiah(metrics.totalRequiredAmount)}`,
        metrics.isFinanceCleared ? 'Lunas' : 'Belum Lunas',
      ],
      [
        'Hasil Seleksi & Kelulusan',
        applicant.examCompleted ? `Skor CBT: ${applicant.examScore ?? '-'} / 100` : 'Belum Ujian',
        getGraduationLabel(applicant.graduationStatus),
      ],
    ],
  });

  const afterStatusY = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 230;

  if (applicant.adminNote) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Catatan Panitia PMB:', 14, afterStatusY + 10);
    doc.setFont('helvetica', 'normal');
    doc.text(applicant.adminNote, 14, afterStatusY + 15, { maxWidth: 182 });
  }

  const signY = Math.min(afterStatusY + 28, 265);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Mengetahui,', 140, signY);
  doc.setFont('helvetica', 'bold');
  doc.text(`Panitia PMB ${siteConfig.institutionShortName}`, 140, signY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Dokumen ini sah secara elektronik dari sistem PMB.', 140, signY + 20);

  doc.save(`Kartu_Peserta_${applicant.registrationNumber}.pdf`);
}

export function downloadAdminApplicantsReportPdf(
  applicants: ApplicantRecord[],
  filterLabel: string,
  siteConfig: SiteConfig
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    `Rekapitulasi Data Pendaftar Mahasiswa Baru · T.A. ${siteConfig.academicYear}`
  );

  const lulusCount = applicants.filter((a) => a.graduationStatus === 'lulus').length;
  const tidakLulusCount = applicants.filter(
    (a) => a.graduationStatus === 'tidak_lulus'
  ).length;
  const prosesCount = applicants.filter(
    (a) => a.graduationStatus === 'dalam_proses'
  ).length;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LAPORAN DATA PENDAFTAR MAHASISWA BARU', 14, 41);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Filter: ${filterLabel} · Total: ${applicants.length} Pendaftar (Lulus: ${lulusCount}, Tidak Lulus: ${tidakLulusCount}, Dalam Proses: ${prosesCount}) · Dicetak: ${formatTimestampNow()}`,
    14,
    47
  );

  autoTable(doc, {
    startY: 53,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8.2,
      cellPadding: 2.8,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [
      [
        'No. Reg',
        'Nama Lengkap',
        'Asal Sekolah',
        'Program Studi',
        'Jalur',
        'Data',
        'Berkas',
        'Keuangan',
        'Status Kelulusan',
      ],
    ],
    body: applicants.map((app) => {
      const m = computeMetrics(app);
      return [
        app.registrationNumber,
        app.student.fullName || '-',
        app.student.schoolName || '-',
        app.student.prodi || '-',
        app.student.track || '-',
        `${m.dataPct}%`,
        `${m.verifiedDocs}/${m.totalDocs} verif`,
        m.isFinanceCleared ? 'Lunas' : 'Belum Lunas',
        getGraduationLabel(app.graduationStatus),
      ];
    }),
  });

  doc.save('Rekap_Pendaftar_PMB.pdf');
}

export function downloadAdminSingleApplicantPdf(
  applicant: ApplicantRecord,
  siteConfig: SiteConfig
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { student } = applicant;

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    `Arsip Berkas Pendaftar Mahasiswa Baru · Admin ${siteConfig.institutionShortName}`
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(
    `DATA PENDAFTAR: ${student.fullName.toUpperCase()} (${applicant.registrationNumber})`,
    14,
    41
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Program Studi: ${student.prodi || '-'} · Status Kelulusan: ${getGraduationLabel(applicant.graduationStatus)} · Dicetak: ${formatTimestampNow()}`,
    14,
    47
  );

  autoTable(doc, {
    startY: 53,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 2.8, lineColor: [226, 232, 240] },
    head: [['Biodata Pendaftar', 'Nilai']],
    body: [
      ['Nomor Pendaftaran', applicant.registrationNumber],
      ['Nama Lengkap', student.fullName || '-'],
      ['NIK / NISN', `${student.nik || '-'} / ${student.nisn || '-'}`],
      ['Tempat, Tanggal Lahir', `${student.birthPlace || '-'}, ${student.birthDate || '-'}`],
      ['Jenis Kelamin / Agama', `${student.gender || '-'} / ${student.religion || '-'}`],
      ['Email / No. HP', `${student.email || '-'} / ${student.phone || '-'}`],
      ['Alamat', `${student.address || '-'}, ${student.city || '-'}`],
      ['Asal Sekolah', `${student.schoolName || '-'} (Lulus ${student.gradYear || '-'})`],
      ['Pilihan Program Studi', student.prodi || '-'],
      ['Jalur Pendaftaran', student.track || '-'],
      ['Orang Tua / Wali', `${student.parentName || '-'} (${student.parentPhone || '-'})`],
    ],
  });

  const afterBioY = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 140;

  autoTable(doc, {
    startY: afterBioY + 7,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8.8 },
    styles: { fontSize: 8.2, cellPadding: 2.6, lineColor: [226, 232, 240] },
    head: [['Dokumen Persyaratan', 'Nama File', 'Status']],
    body: applicant.documents.map((d) => [
      d.name,
      d.fileName || '-',
      d.status === 'verified'
        ? 'Terverifikasi'
        : d.status === 'pending'
          ? 'Menunggu Verifikasi'
          : 'Belum Diunggah',
    ]),
  });

  const afterDocsY = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 200;

  autoTable(doc, {
    startY: afterDocsY + 7,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8.8 },
    styles: { fontSize: 8.2, cellPadding: 2.6, lineColor: [226, 232, 240] },
    head: [['Tagihan Keuangan', 'Nominal', 'Metode & Rekening', 'Status']],
    body: applicant.finances.map((f) => [
      f.title,
      formatRupiah(f.amount),
      f.senderAccount
        ? `${f.paymentMethod || '-'} (${f.senderAccount})`
        : f.paymentMethod || '-',
      f.status === 'paid'
        ? 'Lunas'
        : f.status === 'pending'
          ? 'Menunggu Verifikasi'
          : 'Belum Dibayar',
    ]),
  });

  doc.save(
    `Data_Pendaftar_${applicant.registrationNumber}_${(student.fullName || 'Siswa').replace(/\s+/g, '_')}.pdf`
  );
}
