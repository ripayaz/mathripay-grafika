import type { ViewBox } from '../lib/graph';

export type PlotterMode = 'cartesian' | 'parametric' | 'polar' | 'ode' | 'engineering';
export type EngineeringSubMode = 'bode' | 'step' | 'fourier' | 'beam';
export type PresetDiscipline = 'semua' | 'matematika' | 'parametrik_polar' | 'ode' | 'teknik';

export interface PlotterPreset {
  id: string;
  title: string;
  discipline: Exclude<PresetDiscipline, 'semua'>;
  mode: PlotterMode;
  preview: string;
  summary: string;
  formulaHint: string;
  view: ViewBox;
  // Cartesian
  fns?: string[];
  cartesianOpts?: {
    showRoots?: boolean;
    showInt?: boolean;
    showDeriv?: boolean;
    showSecondDeriv?: boolean;
    showArea?: boolean;
    betweenCurves?: boolean;
    intA?: number;
    intB?: number;
    showTangent?: boolean;
    probeX?: number;
  };
  // Parametric
  parametric?: {
    x1: string;
    y1: string;
    x2?: string;
    y2?: string;
    uMin: number;
    uMax: number;
  };
  // Polar
  polar?: {
    exprs: string[];
    thetaMax: number;
  };
  // ODE
  ode?: {
    expr: string;
    seeds: [number, number][];
  };
  // Engineering
  engineering?: {
    subMode: EngineeringSubMode;
    gain?: number;
    wn?: number;
    zeta?: number;
    fourierType?: 'square' | 'sawtooth' | 'triangle' | 'am';
    harmonics?: number;
    beamType?: 'simple' | 'cantilever';
    beamLoadP?: number;
    beamLoadW?: number;
    beamPosA?: number;
  };
}

export const MODE_INFO: Record<
  PlotterMode,
  {
    label: string;
    shortDesc: string;
    guideTitle: string;
    guideBody: string;
    tip: string;
  }
> = {
  cartesian: {
    label: 'Kartesian & Kalkulus',
    shortDesc: 'Plot y = f(x, t) hingga 4 kurva sekaligus lengkap dengan turunan ke-1/ke-2, garis singgung, ekstremum, akar, dan luas integral.',
    guideTitle: 'Membaca Analisis Kalkulus',
    guideBody:
      'Aktifkan garis singgung untuk melihat kemiringan sesaat m = f₁′(x₀) dan cekungan f₁″(x). Titik potong dan ekstremum lokal (Maks/Min) dihitung langsung di rentang layar.',
    tip: 'Klik langsung pada kanvas atau geser slider x₀ untuk memindahkan titik singgung.',
  },
  parametric: {
    label: 'Parametrik & Gerak',
    shortDesc: 'Gambarkan lintasan x(u), y(u) seperti gerak proyektil, kurva Lissajous, sikloida roda, hingga profil gigi involute.',
    guideTitle: 'Kinematika & Kurva Parametrik',
    guideBody:
      'Berbeda dengan y = f(x), persamaan parametrik mengizinkan kurva berputar dan melingkar bebas karena x dan y sama-sama bergantung pada parameter u.',
    tip: 'Putar animasi atau geser titik pelacak u untuk mengamati vektor arah gerak (dx/du, dy/du).',
  },
  polar: {
    label: 'Polar & Antena',
    shortDesc: 'Visualisasikan koordinat r(θ) pada kisi lingkaran untuk pola radiasi antena, kurva mawar, spiral teknik, dan profil nok (cam).',
    guideTitle: 'Koordinat Kutub r(θ)',
    guideBody:
      'Setiap titik ditentukan oleh jarak radial r dari pusat dan sudut θ dalam radian. Banyak dipakai pada rancangan cam otomotif dan pola arah sinyal antena.',
    tip: 'Gunakan variabel theta (atau θ) serta t untuk animasi rotasi atau perubahan fasa.',
  },
  ode: {
    label: 'Medan Arah & ODE',
    shortDesc: 'Analisis persamaan diferensial dy/dx = F(x, y) secara visual melalui medan kemiringan dan kurva solusi numerik RK4.',
    guideTitle: 'Medan Kemiringan & Metode RK4',
    guideBody:
      'Setiap garis pendek menunjukkan kemiringan lokal dy/dx pada titik (x, y). Kurva warna mengikuti arah panah tersebut dengan integrasi Runge–Kutta orde-4.',
    tip: 'Klik di mana saja pada kanvas untuk menjatuhkan kondisi awal (x₀, y₀) dan menggambar kurva solusi baru.',
  },
  engineering: {
    label: 'Diagram Teknik & Sinyal',
    shortDesc: 'Plotter khusus rekayasa: Diagram Bode (Kontrol), Respon Step Orde-2 (Getaran), Sintesis Fourier (Sinyal), dan SFD/BMD Balok (Struktur).',
    guideTitle: 'Plotter Terapan Rekayasa',
    guideBody:
      'Ubah parameter fisik seperti rasio redaman ζ, frekuensi alami ωₙ, jumlah harmonik Fourier, atau beban balok untuk melihat dampaknya seketika pada grafik.',
    tip: 'Pilih sub-mode di panel kanan lalu ekspor grafik PNG atau tabel data CSV untuk laporan.',
  },
};

export const PLOTTER_PRESETS: PlotterPreset[] = [
  // Matematika: Aljabar & Kalkulus
  {
    id: 'kubik-kalkulus',
    title: 'Polinomial Kubik & Garis Singgung',
    discipline: 'matematika',
    mode: 'cartesian',
    preview: 'f₁(x) = 0.4x³ − 2.4x + 1',
    summary:
      'Menampilkan bukit maksimum lokal, lembah minimum lokal, titik belok (f″ = 0), serta garis singgung yang menyentuh kurva tepat di x₀.',
    formulaHint: 'f′(x₀) = 0 di puncak/lembah · f″(x₀) = 0 di titik belok',
    view: { x: [-5, 5], y: [-4.5, 5.5] },
    fns: ['0.4*x^3 - 2.4*x + 1', '0.5*x - 0.5'],
    cartesianOpts: {
      showRoots: true,
      showInt: true,
      showDeriv: true,
      showTangent: true,
      probeX: -1.1,
      showArea: false,
    },
  },
  {
    id: 'luas-antar-kurva',
    title: 'Luas Daerah Antar Dua Kurva',
    discipline: 'matematika',
    mode: 'cartesian',
    preview: 'f₁ = 3 − 0.5x², f₂ = 0.5x² − 1',
    summary:
      'Menghitung integral tentu ∫ₐᵇ [f₁(x) − f₂(x)] dx dengan metode Simpson. Dua parabola simetris berpotongan tepat di x = ±2.',
    formulaHint: 'Luas = ∫₋₂² (4 − x²) dx = 10.67 satuan luas',
    view: { x: [-5, 5], y: [-4, 5] },
    fns: ['3 - 0.5*x^2', '0.5*x^2 - 1'],
    cartesianOpts: {
      showRoots: true,
      showInt: true,
      showArea: true,
      betweenCurves: true,
      intA: -2,
      intB: 2,
      showDeriv: false,
    },
  },
  {
    id: 'gaussian-probabilitas',
    title: 'Kurva Lonceng Gaussian & Standar Deviasi',
    discipline: 'matematika',
    mode: 'cartesian',
    preview: 'f₁(x) = 3.2·exp(−0.5x²)',
    summary:
      'Distribusi normal menjadi dasar statistika teknik, kendali mutu Six Sigma, dan analisis galat pengukuran. Titik belok berada tepat di ±1σ.',
    formulaHint: 'y = A·exp(−x² / 2σ²) · Luas total −1σ s/d +1σ ≈ 68.3%',
    view: { x: [-5, 5], y: [-1.5, 4.5] },
    fns: ['3.2*exp(-0.5*x^2)'],
    cartesianOpts: {
      showRoots: false,
      showDeriv: true,
      showSecondDeriv: true,
      showArea: true,
      betweenCurves: false,
      intA: -1,
      intB: 1,
    },
  },
  {
    id: 'rasional-asimtot',
    title: 'Fungsi Rasional & Asimtot Tegak',
    discipline: 'matematika',
    mode: 'cartesian',
    preview: 'f₁(x) = (x² − 1)/(x − 2)',
    summary:
      'Plotter otomatis memutus garis pada diskontinuitas x = 2 agar asimtot tegak terlihat bersih bersama asimtot miringnya y = x + 2.',
    formulaHint: 'Asimtot tegak: x = 2 · Asimtot miring: y = x + 2',
    view: { x: [-6, 8], y: [-8, 10] },
    fns: ['(x^2 - 1)/(x - 2)', 'x + 2'],
    cartesianOpts: {
      showRoots: true,
      showInt: false,
      showDeriv: false,
      showArea: false,
    },
  },

  // Parametrik & Polar
  {
    id: 'lissajous-3-2',
    title: 'Kurva Lissajous (Osiloskop 3:2)',
    discipline: 'parametrik_polar',
    mode: 'parametric',
    preview: 'x = 4·sin(3u + t), y = 3·sin(2u)',
    summary:
      'Dalam teknik elektro, pola Lissajous pada osiloskop XY dipakai untuk mengukur perbandingan frekuensi dan beda fasa dua sinyal AC.',
    formulaHint: 'Rasio fₓ : fᵧ = 3 : 2 · Beda fasa diatur parameter t',
    view: { x: [-5.5, 5.5], y: [-4.5, 4.5] },
    parametric: {
      x1: '4*sin(3*u + t)',
      y1: '3*sin(2*u)',
      uMin: 0,
      uMax: 6.2832,
    },
  },
  {
    id: 'sikloida-roda',
    title: 'Sikloida & Lintasan Titik Roda',
    discipline: 'parametrik_polar',
    mode: 'parametric',
    preview: 'x = u − sin(u), y = 1 − cos(u)',
    summary:
      'Jejak satu titik di tepi roda yang menggelinding tanpa slip. Sikloida juga merupakan kurva brakistokron—lintasan tercepat di bawah gravitasi.',
    formulaHint: 'x = R(u − sin u), y = R(1 − cos u) · Panjang satu lengkung = 8R',
    view: { x: [-1, 13.5], y: [-1.5, 4.5] },
    parametric: {
      x1: 'u - sin(u)',
      y1: '1 - cos(u)',
      x2: '0.6*(u - 0.8*sin(u))',
      y2: '0.6*(1 - 0.8*cos(u))',
      uMin: 0,
      uMax: 12.566,
    },
  },
  {
    id: 'profil-involute-trokoid',
    title: 'Epitrokoid & Profil Roda Gigi',
    discipline: 'parametrik_polar',
    mode: 'parametric',
    preview: 'x = 2.6cos(u) − 0.8cos(5u), ...',
    summary:
      'Bentuk epitrokoid dan hipotrokoid mendasari geometri rotor pompa gerotor, mesin Wankel, serta profil kontak roda gigi sikloidal.',
    formulaHint: 'Rasio gigi N = 4 lobus · Kurva tertutup periodik [0, 2π]',
    view: { x: [-4.5, 4.5], y: [-4.5, 4.5] },
    parametric: {
      x1: '2.6*cos(u) - 0.75*cos(5*u + t)',
      y1: '2.6*sin(u) - 0.75*sin(5*u + t)',
      uMin: 0,
      uMax: 6.2832,
    },
  },
  {
    id: 'polar-antena-dipol',
    title: 'Pola Radiasi Antena & Kardioid Mikrofon',
    discipline: 'parametrik_polar',
    mode: 'polar',
    preview: 'r₁(θ) = 3.5|cos(θ)|, r₂(θ) = 1.8(1 + cos θ)',
    summary:
      'Dalam telekomunikasi dan akustik, diagram polar menunjukkan kepekaan sinyal terhadap sudut datang: pola angka-8 (bidireksional) vs kardioid (searah).',
    formulaHint: 'Dipol: r ∝ |cos θ| · Kardioid: r = a(1 + cos θ)',
    view: { x: [-4.8, 4.8], y: [-4.2, 4.2] },
    polar: {
      exprs: ['3.5*abs(cos(theta))', '1.6*(1 + cos(theta))'],
      thetaMax: 6.2832,
    },
  },
  {
    id: 'polar-mawar-cam',
    title: 'Mawar Polar & Profil Nok (Cam) Harmonik',
    discipline: 'parametrik_polar',
    mode: 'polar',
    preview: 'r₁ = 3.4·cos(4θ), r₂ = 2.2 + 0.5cos(2θ)',
    summary:
      'Fungsi r = A cos(nθ) membentuk kelopak simetris, sedangkan r = R₀ + L cos(nθ) memodelkan profil cam eksentrik mesin penggerak katup.',
    formulaHint: 'n genap menghasilkan 2n kelopak; n ganjil menghasilkan n kelopak',
    view: { x: [-4.5, 4.5], y: [-4.5, 4.5] },
    polar: {
      exprs: ['3.4*cos(4*theta - t)', '2.1 + 0.45*cos(2*theta)'],
      thetaMax: 6.2832,
    },
  },

  // Medan Arah & ODE
  {
    id: 'ode-logistik',
    title: 'Pertumbuhan Logistik & Daya Dukung',
    discipline: 'ode',
    mode: 'ode',
    preview: "y′ = 0.8·y·(1 − y/3)",
    summary:
      'Memodelkan pertumbuhan populasi atau penyebaran teknologi dengan kapasitas maksimum K = 3. Semua kurva di atas/bawah y = 3 menuju asimtot stabil y = 3.',
    formulaHint: 'dy/dx = r·y·(1 − y/K) · Titik setimbang: y = 0 (tak stabil), y = 3 (stabil)',
    view: { x: [-4, 6], y: [-2, 5] },
    ode: {
      expr: '0.8*y*(1 - y/3)',
      seeds: [
        [-3, 0.35],
        [-3, 1.4],
        [-3, 4.2],
        [-2, -0.4],
      ],
    },
  },
  {
    id: 'ode-pendinginan-newton',
    title: 'Hukum Pendinginan Newton / Rangkaian RC',
    discipline: 'ode',
    mode: 'ode',
    preview: "y′ = −0.65·(y − 1.5)",
    summary:
      'Laju perubahan suhu benda atau tegangan kapasitor berbanding lurus dengan selisihnya terhadap kondisi tunak y = 1.5.',
    formulaHint: 'dT/dt = −k(T − T_lingk) · Solusi eksponensial menuju T_lingk = 1.5',
    view: { x: [-3, 6], y: [-2.5, 5.5] },
    ode: {
      expr: '-0.65*(y - 1.5)',
      seeds: [
        [-2, 4.5],
        [-2, 2.8],
        [-2, 0.2],
        [-2, -1.6],
      ],
    },
  },
  {
    id: 'ode-aliran-pusaran',
    title: 'Medan Aliran Pusaran & Gelombang Periodik',
    discipline: 'ode',
    mode: 'ode',
    preview: 'y′ = sin(x)·cos(y)',
    summary:
      'Memodelkan garis arus (streamlines) non-linear periodik yang membentuk pita gelombang dan pusaran di antara garis kesetimbangan y = ±π/2.',
    formulaHint: 'dy/dx = sin(x)·cos(y) · Kesetimbangan horizontal pada y = ±π/2',
    view: { x: [-5, 5], y: [-3.5, 3.5] },
    ode: {
      expr: 'sin(x)*cos(y)',
      seeds: [
        [-4, 0.2],
        [-2.5, 1.1],
        [0, -0.8],
        [2.2, 2.2],
      ],
    },
  },

  // Teknik: Mesin, Sipil & Elektro
  {
    id: 'tek-osilasi-teredam',
    title: 'Getaran Teredam & Selubung Eksponensial',
    discipline: 'teknik',
    mode: 'cartesian',
    preview: 'y = 3.5·exp(−0.32x)·cos(3.2x − t)',
    summary:
      'Respon getaran bebas sistem pegas–massa–peredam (underdamped). Garis putus-putus hijau/oranye membentuk selubung peluruhan amplitudo.',
    formulaHint: 'x(t) = X₀·e^(−ζωₙt)·cos(ω_d t) · Peluruhan logaritmik δ = 2πζ/√(1−ζ²)',
    view: { x: [-0.5, 11], y: [-4.2, 4.2] },
    fns: ['3.5*exp(-0.32*x)*cos(3.2*x - t)', '3.5*exp(-0.32*x)', '-3.5*exp(-0.32*x)'],
    cartesianOpts: {
      showRoots: true,
      showInt: false,
      showDeriv: false,
      showArea: false,
    },
  },
  {
    id: 'tek-pompa-sistem',
    title: 'Titik Operasi Pompa Sentrifugal (Kurva H–Q)',
    discipline: 'teknik',
    mode: 'cartesian',
    preview: 'H_pompa = 4.6 − 0.14x² vs H_pipa = 1.2 + 0.18x²',
    summary:
      'Titik potong antara kurva head pompa f₁(Q) dan kurva tahanan pipa f₂(Q) menentukan laju alir operasi Q_op dan head sistem H_op.',
    formulaHint: 'H_pompa(Q) = H₀ − k_p Q² = H_statis + k_f Q² = H_sistem(Q)',
    view: { x: [-0.5, 6.5], y: [-0.5, 5.5] },
    fns: ['4.6 - 0.14*x^2', '1.2 + 0.18*x^2'],
    cartesianOpts: {
      showRoots: false,
      showInt: true,
      showDeriv: false,
      showArea: false,
    },
  },
  {
    id: 'tek-bode-kontrol',
    title: 'Diagram Bode Orde-2 (Kontrol & Resonansi)',
    discipline: 'teknik',
    mode: 'engineering',
    preview: 'G(s) = K·ωₙ² / (s² + 2ζωₙs + ωₙ²)',
    summary:
      'Memetakan penguatan Magnitudo (dB) dan pergeseran Fase (°) terhadap frekuensi logaritmik. Ketika ζ < 0.707 muncul puncak resonansi!',
    formulaHint: 'ω_r = ωₙ√(1 − 2ζ²) · Kemiringan asimtot frekuensi tinggi −40 dB/dekade',
    view: { x: [-1.2, 2.2], y: [-50, 28] },
    engineering: {
      subMode: 'bode',
      gain: 1.5,
      wn: 4,
      zeta: 0.28,
    },
  },
  {
    id: 'tek-step-orde2',
    title: 'Respon Step Orde-2 & Overshoot Sistem',
    discipline: 'teknik',
    mode: 'engineering',
    preview: 'Step y(t) · ωₙ = 3.5 rad/s, ζ = 0.30',
    summary:
      'Menunjukkan transien motor servo atau suspensi kendaraan saat diberi input tangga: waktu naik, % Overshoot, dan waktu tunak 2% (settling time).',
    formulaHint: '%OS = 100·exp(−πζ / √(1−ζ²)) · Tₛ ≈ 4 / (ζωₙ)',
    view: { x: [-0.3, 6.5], y: [-0.2, 1.8] },
    engineering: {
      subMode: 'step',
      gain: 1.0,
      wn: 3.5,
      zeta: 0.3,
    },
  },
  {
    id: 'tek-fourier-sinyal',
    title: 'Sintesis Fourier Gelombang Kotak (Harmonik)',
    discipline: 'teknik',
    mode: 'engineering',
    preview: 'f(x) = (4/π) ∑ sin((2k−1)x)/(2k−1)',
    summary:
      'Setiap sinyal periodik dapat disusun dari penjumlahan gelombang sinus harmonik ganjil. Perhatikan osilasi kecil (~9%) di tepi lonjakan (Fenomena Gibbs).',
    formulaHint: 'Harmonik ganjil N suku membentuk sinyal digital kotak / PWM',
    view: { x: [-6.5, 6.5], y: [-1.8, 1.8] },
    engineering: {
      subMode: 'fourier',
      fourierType: 'square',
      harmonics: 7,
    },
  },
  {
    id: 'tek-balok-sfd-bmd',
    title: 'Diagram Geser (SFD), Momen (BMD) & Lendutan Balok',
    discipline: 'teknik',
    mode: 'engineering',
    preview: 'Balok Sendi–Rol · Beban Titik P + Merata w',
    summary:
      'Visualisasi gaya geser V(x), momen lentur M(x) (menentukan tegangan lentur σ = M·c/I), dan bentuk kurva lendutan y(x) sepanjang bentang L.',
    formulaHint: 'dM/dx = V(x) · dV/dx = −w(x) · EI·y″ = M(x)',
    view: { x: [-0.6, 6.6], y: [-1.5, 1.5] },
    engineering: {
      subMode: 'beam',
      beamType: 'simple',
      beamLoadP: 12,
      beamLoadW: 4,
      beamPosA: 2.5,
    },
  },
];
