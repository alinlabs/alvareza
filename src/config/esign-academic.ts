/**
 * Konfigurasi Tanda Tangan Elektronik Kriptografi (PKCS#7 / PAdES)
 * Modul Full View: Dokumen Akademik (S1 & SMK: SKL, Ijazah, Transkrip Nilai)
 */

import type { MasterDossierCredential, ItemIssuerCredential } from './config-esign';

export const ACADEMIC_MASTER_DOSSIER: MasterDossierCredential = {
  authority: {
    commonName: 'Digital Profile Alvareza - Academic Credentials Authority',
    organization: 'Digital Profile Alvareza Trust Network',
    organizationalUnit: 'Academic Verification & Records Division',
    country: 'ID',
    stateOrProvince: 'Jawa Barat',
    locality: 'Purwakarta',
    email: 'academic-ca@alvareza.my.id',
    validityYears: 10,
  },
  signer: {
    commonName: 'Alvareza Hilka Pratama',
    organization: 'Digital Profile Alvareza Academic Records',
    organizationalUnit: 'Alumni & Graduate Degree Holder',
    country: 'ID',
    stateOrProvince: 'Jawa Barat',
    locality: 'Purwakarta',
    email: 'alvareza@alvareza.my.id',
    validityYears: 5,
  },
  reason: 'Pengesahan Dokumen Terpadu Berkas Akademik Resmi (S1 & SMK: SKL, Ijazah, Transkrip Nilai) Alvareza Hilka Pratama',
  signatureFieldTitle: 'DigitalProfileAlvarezaAcademicMasterSignature',
};

export const ACADEMIC_ITEM_CREDENTIALS: Record<string, ItemIssuerCredential> = {
  'skl': {
    authority: {
      commonName: 'STIE Wibawa Karta Raharja (Wikara) - Administrasi Akademik S1',
      organization: 'Sekolah Tinggi Ilmu Ekonomi Wibawa Karta Raharja',
      organizationalUnit: 'Academic Records Authority',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'akademik@stiewikara.ac.id',
      validityYears: 10,
    },
    signer: {
      commonName: 'Ketua & Bagian Akademik STIE Wikara',
      organization: 'Sekolah Tinggi Ilmu Ekonomi Wibawa Karta Raharja',
      organizationalUnit: 'Pejabat Pengesahan Surat Keterangan Lulus S1',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'akademik@stiewikara.ac.id',
      validityYears: 5,
    },
    reason: 'Verifikasi Keaslian Surat Keterangan Lulus (SKL) S1 Resmi STIE Wikara - Alvareza Hilka Pratama',
  },
  'transkrip': {
    authority: {
      commonName: 'STIE Wibawa Karta Raharja (Wikara) - Ketua & Senat Akademik S1',
      organization: 'Sekolah Tinggi Ilmu Ekonomi Wibawa Karta Raharja',
      organizationalUnit: 'Academic Senate & Transcripts Board',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'akademik@stiewikara.ac.id',
      validityYears: 10,
    },
    signer: {
      commonName: 'Ketua STIE Wikara Purwakarta',
      organization: 'Sekolah Tinggi Ilmu Ekonomi Wibawa Karta Raharja',
      organizationalUnit: 'Pejabat Penandatangan Transkrip Nilai S1 Resmi',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'akademik@stiewikara.ac.id',
      validityYears: 5,
    },
    reason: 'Verifikasi Keaslian Transkrip Nilai Akademik S1 Resmi STIE Wikara (IPK 3.63 Dengan Pujian) - Alvareza Hilka Pratama',
  },
  'smk-ijazah': {
    authority: {
      commonName: 'SMK Negeri Kiarapedes Purwakarta - Kepala Sekolah & Tata Usaha',
      organization: 'SMK Negeri Kiarapedes Kabupaten Purwakarta',
      organizationalUnit: 'Vocational Academic Records Authority',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'info@smknkiarapedes.sch.id',
      validityYears: 10,
    },
    signer: {
      commonName: 'Kepala SMK Negeri Kiarapedes Purwakarta',
      organization: 'SMK Negeri Kiarapedes Kabupaten Purwakarta',
      organizationalUnit: 'Pejabat Pengesahan Ijazah SMK Akuntansi',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'info@smknkiarapedes.sch.id',
      validityYears: 5,
    },
    reason: 'Verifikasi Keaslian Ijazah Resmi SMK Negeri Kiarapedes (Akuntansi) - Alvareza Hilka Pratama',
  },
  'smk-transkrip': {
    authority: {
      commonName: 'SMK Negeri Kiarapedes Purwakarta - Kurikulum & Evaluasi Nilai',
      organization: 'SMK Negeri Kiarapedes Kabupaten Purwakarta',
      organizationalUnit: 'Vocational Transcripts & Examination Board',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'info@smknkiarapedes.sch.id',
      validityYears: 10,
    },
    signer: {
      commonName: 'Kepala SMK Negeri Kiarapedes Purwakarta',
      organization: 'SMK Negeri Kiarapedes Kabupaten Purwakarta',
      organizationalUnit: 'Pejabat Pengesahan Transkrip Nilai SMK Akuntansi',
      country: 'ID',
      stateOrProvince: 'Jawa Barat',
      locality: 'Purwakarta',
      email: 'info@smknkiarapedes.sch.id',
      validityYears: 5,
    },
    reason: 'Verifikasi Keaslian Transkrip Nilai Resmi SMK Negeri Kiarapedes (Akuntansi) - Alvareza Hilka Pratama',
  },
};
