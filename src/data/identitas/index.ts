export interface IdentityDocItem {
  id: 'pas-foto-3x4' | 'pas-foto-4x6' | 'pas-foto-setengah-badan' | 'ktp' | 'npwp' | 'bpjs-tk' | 'bpjs-k' | 'kk';
  title: string;
  badgeLabel: string;
  headerText: string;
  url: string;
  filename: string;
  printWidthMm?: number;
  printHeightMm?: number;
}

export const ALL_IDENTITY_DOCS: IdentityDocItem[] = [
  {
    id: 'npwp',
    title: 'Kartu NPWP',
    badgeLabel: 'NPWP',
    headerText: 'Lampiran : Kartu NPWP',
    url: '/identitas/npwp.webp',
    filename: 'npwp.webp',
    printWidthMm: 95,
  },
  {
    id: 'ktp',
    title: 'Kartu Tanda Penduduk (KTP)',
    badgeLabel: 'KTP',
    headerText: 'Lampiran : Kartu Tanda Penduduk',
    url: '/identitas/ktp.webp',
    filename: 'ktp.webp',
    printWidthMm: 95,
  },
  {
    id: 'bpjs-tk',
    title: 'Kartu BPJS Ketenagakerjaan',
    badgeLabel: 'BPJS TK',
    headerText: 'Lampiran : Kartu BPJS Ketenagakerjaan',
    url: '/identitas/bpjs-tk.webp',
    filename: 'bpjs-tk.webp',
    printWidthMm: 95,
  },
  {
    id: 'bpjs-k',
    title: 'Kartu BPJS Kesehatan',
    badgeLabel: 'BPJS Kes',
    headerText: 'Lampiran : Kartu BPJS Kesehatan',
    url: '/identitas/bpjs-k.webp',
    filename: 'bpjs-k.webp',
    printWidthMm: 95,
  },
  {
    id: 'kk',
    title: 'Kartu Keluarga (KK)',
    badgeLabel: 'KK',
    headerText: 'Lampiran : Kartu Keluarga',
    url: '/identitas/kk.webp',
    filename: 'kk.webp',
  },
  {
    id: 'pas-foto-3x4',
    title: 'Pas Foto 3x4',
    badgeLabel: 'Foto 3x4',
    headerText: 'Lampiran : Foto 3x4',
    url: '/identitas/pas-foto-3x4.webp',
    filename: 'pas-foto-3x4.webp',
    printWidthMm: 30,
    printHeightMm: 40,
  },
  {
    id: 'pas-foto-4x6',
    title: 'Pas Foto 4x6',
    badgeLabel: 'Foto 4x6',
    headerText: 'Lampiran : Foto 4x6',
    url: '/identitas/pas-foto-4x6.webp',
    filename: 'pas-foto-4x6.webp',
    printWidthMm: 40,
    printHeightMm: 60,
  },
  {
    id: 'pas-foto-setengah-badan',
    title: 'Pas Foto Setengah Badan',
    badgeLabel: 'Foto Badan',
    headerText: 'Lampiran : Foto Setengah Badan',
    url: '/identitas/pas-foto-setengah-badan.webp',
    filename: 'pas-foto-setengah-badan.webp',
    printHeightMm: 60,
  },
];

