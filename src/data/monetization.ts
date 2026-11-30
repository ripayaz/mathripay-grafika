export type ProductCategory = 'pro_plan' | 'digital_template' | 'consulting' | 'donation';

export interface CatalogProduct {
  id: string;
  category: ProductCategory;
  audience: string;
  title: string;
  priceIdr: number;
  billingLabel: string;
  summary: string;
  deliverables: string[];
  popular?: boolean;
}

export interface AffiliateItem {
  id: string;
  title: string;
  category: 'CAD & CAE' | 'Referensi Teknik' | 'Perangkat Hitung' | 'Sertifikasi Profesi';
  discipline: 'semua' | 'mesin' | 'sipil' | 'elektro' | 'kimia' | 'matematika';
  partner: string;
  description: string;
  ctaLabel: string;
  url: string;
  badgeText?: string;
}

export type PaymentProviderId = 'qris_hybrid' | 'midtrans' | 'xendit' | 'mayar';
export type PaymentMethodId =
  | 'qris'
  | 'transfer_bank'
  | 'va_bca'
  | 'va_mandiri'
  | 'va_bni'
  | 'ewallet_gopay'
  | 'gateway_link';

export interface PublicMonetizationConfig {
  adsEnabled: boolean;
  adsenseClientId: string;
  affiliateEnabled: boolean;
  paymentProvider: PaymentProviderId;
  midtransIsProduction: boolean;
  midtransClientKey: string;
  qrisMerchantName: string;
  qrisNmid: string;
  qrisImageUrl: string;
  qrisPayload: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  ewalletInfo: string;
  bankTransferInfo: string;
  ownerWhatsapp: string;
  externalProLink: string;
  externalBundleLink: string;
  donationLink: string;
  affiliates: AffiliateItem[];
  serverGateways: {
    midtransConfigured: boolean;
    xenditConfigured: boolean;
    mayarConfigured: boolean;
  };
}

export const DONATION_PRODUCTS: CatalogProduct[] = [
  {
    id: 'donasi-kopi',
    category: 'donation',
    audience: 'Apresiasi Ringan',
    title: 'Traktir Kopi Pengembang',
    priceIdr: 15000,
    billingLabel: 'sekali dukung',
    summary: 'Membantu biaya pemeliharaan server & pengembangan modul simulasi gratis.',
    deliverables: ['Ucapan tercatat di daftar pendukung', 'Menjaga akses simulasi gratis terbuka'],
  },
  {
    id: 'donasi-riset',
    category: 'donation',
    audience: 'Dukungan Populer',
    title: 'Sponsor Modul Simulasi Baru',
    priceIdr: 50000,
    billingLabel: 'sekali dukung',
    summary: 'Mendukung pembuatan lab fisika, matematika kuliah, dan kalkulator desain baru.',
    deliverables: ['Prioritas usulan topik simulasi', 'Konfirmasi bukti dukungan resmi'],
    popular: true,
  },
  {
    id: 'donasi-server',
    category: 'donation',
    audience: 'Supporter Utama',
    title: 'Dukungan Infrastruktur & Server',
    priceIdr: 100000,
    billingLabel: 'sekali dukung',
    summary: 'Menutup biaya bandwidth CDN, basis data, dan pembaruan soal latihan.',
    deliverables: ['Prioritas usulan fitur & soal', 'Tanda terima dukungan resmi'],
  },
  {
    id: 'donasi-kustom',
    category: 'donation',
    audience: 'Nominal Bebas',
    title: 'Donasi Nominal Bebas',
    priceIdr: 25000,
    billingLabel: 'sesuai pilihan',
    summary: 'Dukung pengembangan mathripay.grafika dengan nominal berapa pun mulai Rp 5.000.',
    deliverables: ['Bebas tentukan nominal dukungan', 'Langsung via transfer Bank Mandiri'],
  },
];

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'pro-bulanan',
    category: 'pro_plan',
    audience: 'Untuk Insinyur & Praktisi',
    title: 'Insinyur Pro (Bulanan)',
    priceIdr: 49000,
    billingLabel: '/ bulan',
    summary:
      'Ekspor laporan PDF profesional lengkap dengan kop proyek/perusahaan, penyimpanan skenario cloud, dan akses penuh mode latihan lanjutan FE/PE.',
    deliverables: [
      'Kop proyek & nama perusahaan kustom pada laporan PDF',
      'Tanpa batas penyimpanan skenario kalkulator desain',
      'Paket tryout terkurasi level Lanjut / FE–PE',
      'Dukungan prioritas pembaruan standar ASME / SNI / IEC',
    ],
    popular: true,
  },
  {
    id: 'pro-tahunan',
    category: 'pro_plan',
    audience: 'Untuk Pemakaian Berkelanjutan (Hemat 24%)',
    title: 'Insinyur Pro (Tahunan)',
    priceIdr: 449000,
    billingLabel: '/ tahun',
    summary:
      'Seluruh fasilitas Insinyur Pro selama 12 bulan penuh ditambah akses unduh pembaruan lembar kerja teknik tanpa biaya tambahan.',
    deliverables: [
      'Semua fitur Paket Insinyur Pro selama 12 bulan',
      'Bonus akses arsip studi kasus industri baru tiap rilis',
      'Ekspor laporan PDF & CSV tanpa batas perangkat',
      'Tagihan invoice resmi berformat PDF untuk klaim kantor',
    ],
  },
  {
    id: 'tim-institusi',
    category: 'pro_plan',
    audience: 'Untuk Tim Teknik, Dosen & Bimbel (20 Kursi)',
    title: 'Lisensi Tim & Kampus',
    priceIdr: 350000,
    billingLabel: '/ bulan',
    summary:
      'Dirancang bagi tim engineering, laboratorium kampus, atau lembaga bimbingan yang membutuhkan standar laporan seragam.',
    deliverables: [
      'Aktivasi hingga 20 akun anggota terdaftar',
      'Kop laporan resmi organisasi / laboratorium',
      'Panduan modul praktikum virtual 116 simulasi',
      'Konsultasi penyesuaian rubrik latihan kelas',
    ],
  },
  {
    id: 'bundel-excel-teknik',
    category: 'digital_template',
    audience: 'Sekali Bayar · Unduh Permanen',
    title: 'Bundel 12 Template Excel Desain Rekayasa',
    priceIdr: 149000,
    billingLabel: 'sekali bayar',
    summary:
      'Lembar kerja Microsoft Excel siap pakai (unlocked formulas) untuk perhitungan pipa Darcy–Weisbach, pompa, poros ASME, bantalan ISO 281, LMTD, balok SFD/BMD, dan Terzaghi SNI.',
    deliverables: [
      '12 workbook Excel (.xlsx) dengan rumus terbuka & tervalidasi',
      'Grafik otomatis kurva pompa H–Q & diagram SFD/BMD',
      'Rujukan tabel baja profil WF/H-Beam & properti fluida',
      'Gratis pembaruan minor versi selamanya',
    ],
    popular: true,
  },
  {
    id: 'ebook-kompendium-kasus',
    category: 'digital_template',
    audience: 'Mahasiswa Teknik & Persiapan Kerja',
    title: 'E-Book Kompendium Rumus & 200 Studi Kasus',
    priceIdr: 79000,
    billingLabel: 'sekali bayar',
    summary:
      'Buku pegangan digital PDF berindeks rapi berisi penurunan rumus inti, tabel konstanta SI, dan 200 penyelesaian soal terapan angka industri.',
    deliverables: [
      'File PDF beresolusi tinggi (180+ halaman terstruktur)',
      'Langkah substitusi satuan SI ↔ Imperial lengkap',
      'Bab khusus Mekanika Teknik, Mesin, Sipil, Elektro & Proses',
    ],
  },
  {
    id: 'konsultasi-custom-tool',
    category: 'consulting',
    audience: 'B2B · Vendor & Industri',
    title: 'Jasa Desain Teknik / Kalkulator Web Kustom (DP)',
    priceIdr: 500000,
    billingLabel: 'uang muka proyek',
    summary:
      'Layanan asistensi perhitungan prarancangan mekanikal/pipa/struktur atau pembuatan kalkulator sizing interaktif khusus produk perusahaan Anda.',
    deliverables: [
      'Sesi scoping teknis 60 menit bersama Mechanical Engineer',
      'Laporan verifikasi awal atau prototipe kalkulator sizing',
      'Penawaran resmi lingkup kerja & jadwal penyelesaian',
    ],
  },
];

export const DEFAULT_AFFILIATES: AffiliateItem[] = [
  {
    id: 'aff-solidworks-cswa',
    title: 'Pelatihan CAD 3D & Persiapan Sertifikasi CSWA / CSWP',
    category: 'CAD & CAE',
    discipline: 'mesin',
    partner: 'Partner Pelatihan CAD',
    description:
      'Kurikulum pemodelan komponen mesin, assembly, dan gambar teknik standar ISO untuk melengkapi analisis tegangan poros & roda gigi.',
    ctaLabel: 'Lihat Program',
    url: 'https://www.coursera.org/search?query=solidworks%20cad%20engineering',
    badgeText: 'Teknik Mesin & Manufaktur',
  },
  {
    id: 'aff-ansys-fea',
    title: 'Simulasi Elemen Hingga (FEA) & CFD dengan ANSYS',
    category: 'CAD & CAE',
    discipline: 'sipil',
    partner: 'Partner Simulasi CAE',
    description:
      'Pelajari validasi tegangan von Mises 3D, tekuk struktur, dan profil aliran turbulen di luar pendekatan 1D Euler–Bernoulli.',
    ctaLabel: 'Pelajari Kursus',
    url: 'https://www.edx.org/learn/finite-element-analysis',
    badgeText: 'Analisis Lanjut',
  },
  {
    id: 'aff-shigley-handbook',
    title: 'Referensi Shigley’s Mechanical Engineering Design & Perry’s Handbook',
    category: 'Referensi Teknik',
    discipline: 'semua',
    partner: 'Pustaka Referensi Teknik',
    description:
      'Buku pegangan standar industri sebagai rujukan utama persamaan poros ASME, faktor kelelahan S–N, roda gigi AGMA, dan penukar kalor.',
    ctaLabel: 'Cek Referensi',
    url: 'https://www.amazon.com/s?k=shigley+mechanical+engineering+design',
    badgeText: 'Literatur Wajib',
  },
  {
    id: 'aff-casio-fx991',
    title: 'Kalkulator Ilmiah Rekomendasi Ujian (Casio fx-991CW / ClassWiz)',
    category: 'Perangkat Hitung',
    discipline: 'matematika',
    partner: 'Rekomendasi Perangkat',
    description:
      'Kalkulator fisik dengan solver matriks 4×4, integrasi numerik, dan konversi konstanta SI untuk ruang ujian tatap muka.',
    ctaLabel: 'Lihat Spesifikasi',
    url: 'https://www.tokopedia.com/search?q=casio+fx-991cw+original',
    badgeText: 'Siap Ujian Kampus & FE',
  },
  {
    id: 'aff-ska-fe-prep',
    title: 'Program Persiapan Sertifikasi Insinyur (FE / SKA / IPM)',
    category: 'Sertifikasi Profesi',
    discipline: 'elektro',
    partner: 'Partner Sertifikasi',
    description:
      'Materi pendalaman uji kompetensi profesional lintas disiplin Sipil, Mesin, Elektro, dan K3 industri.',
    ctaLabel: 'Telusuri Modul',
    url: 'https://www.coursera.org/search?query=engineering%20certification%20exam',
    badgeText: 'Karier Insinyur',
  },
];

export function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}
