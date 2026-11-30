import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Calculator, CheckCircle2, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { TOPICS } from '../data/topics';

const NUMERICAL_METHODS = [
  {
    name: 'Eliminasi Gauss + Partial Pivoting & Kondisi κ₁(A)',
    module: 'Solver Matriks n×n (2×2 s.d. 6×6)',
    detail:
      'Setiap kolom pivot memilih baris dengan nilai absolut terbesar guna mereduksi galat pembulatan floating-point IEEE-754. Matriks invers dihitung melalui Gauss–Jordan pada [A | I], sedangkan bilangan kondisi κ₁(A) = ||A||₁ · ||A⁻¹||₁ digunakan untuk mendeteksi sistem ill-conditioned.',
    accuracy: 'Presisi ganda (IEEE-754 ~10⁻¹⁵); peringatan otomatis bila κ₁(A) > 10⁴ atau |det(A)| < 10⁻¹².',
  },
  {
    name: 'Metode Jacobi untuk Eigenvalue & Eigenvektor Simetris',
    module: 'Analisis Struktur & Modus Getaran',
    detail:
      'Rotasi bidang Jacobi diterapkan berulang pada elemen luar-diagonal terbesar dari matriks kekakuan atau massa simetris A = Aᵀ hingga norm off-diagonal konvergen menuju nol, menghasilkan seluruh nilai eigen riil dan vektor eigen ortogonal.',
    accuracy: 'Toleransi konvergensi 10⁻¹¹ dengan batas maksimum 50·n² sapuan rotasi; dilengkapi cek definit positif.',
  },
  {
    name: 'Newton–Raphson & Bisection (Bracketing)',
    module: 'Pencarian Akar Non-Linear f(x) = 0',
    detail:
      'Newton–Raphson memanfaatkan turunan numerik sentral f′(x) ≈ [f(x+h)−f(x−h)]/(2h) untuk konvergensi kuadratik di sekitar akar sederhana, sementara Bisection menjamin konvergensi linear asalkan tanda fungsi pada batas [a, b] berlawanan (f(a)·f(b) < 0).',
    accuracy: 'Kriteria berhenti |xₙ₊₁ − xₙ| atau |f(xₙ)| ≤ 10⁻⁶ hingga 10⁻⁹; maksimum 60 iterasi.',
  },
  {
    name: 'Runge–Kutta Orde-4 (RK4) Klasik',
    module: 'Solver Persamaan Diferensial Biasa dy/dt = f(t, y)',
    detail:
      'Empat evaluasi kemiringan (k₁, k₂, k₃, k₄) digabungkan pada setiap langkah Δt untuk mengintegrasikan masalah nilai awal secara eksplisit pada sistem mekanik, termal, atau respons orde-1.',
    accuracy: 'Galat pemotongan lokal O(Δt⁵) dan global O(Δt⁴); ukuran langkah h dapat diatur hingga 0.01.',
  },
  {
    name: 'Regresi Kuadrat Terkecil (OLS) & Interpolasi Lagrange',
    module: 'Kurva Kalibrasi Pompa, Uji Tarik & Data Eksperimen',
    detail:
      'Regresi polinomial linear dan kuadratik diselesaikan melalui normal equations terpivoting disertai koefisien determinasi R² dan RMSE. Interpolasi piecewise linear maupun Lagrange memprediksi nilai di dalam rentang data.',
    accuracy: 'Interpolasi tidak disarankan untuk ekstrapolasi jauh di luar domain data pengukuran.',
  },
  {
    name: 'Teori Balok Euler–Bernoulli & Superposisi Elastis',
    module: 'Kalkulator Balok SFD / BMD / Defleksi',
    detail:
      'Diagram gaya geser V(x), momen lentur M(x), dan garis elastis defleksi y(x) dihitung menggunakan integrasi analitik superposisi antara beban titik P(a) dan beban merata w dengan 200 titik evaluasi di sepanjang bentang.',
    accuracy: 'Berlaku untuk balok prismatik homogen, material linear-elastis (σ < σᵧ), deformasi kecil, dan bentang langsing (L/h ≥ 10; deformasi geser Timoshenko diabaikan).',
  },
];

const STANDARDS_TABLE = [
  {
    code: 'ASME B106.1M / Shigley',
    scope: 'Desain Poros Transmisi (Torsi & Lentur)',
    notes: 'Tegangan geser dan tarik gabungan dengan faktor keamanan terhadap kekuatan luluh σᵧ.',
  },
  {
    code: 'ISO 281',
    scope: 'Umur Fatik Bantalan Gelinding (L₁₀)',
    notes: 'Umur nominal L₁₀ = (C / P)ᵖ × 10⁶ putaran dengan p = 3 (ball) atau p = 10/3 (roller).',
  },
  {
    code: 'AGMA / ISO 6336 (Sederhana)',
    scope: 'Tegangan Lentur Gigi Lurus Lewis–AGMA',
    notes: 'Estimasi tegangan akar gigi dari beban tangensial Wₜ, modul m, lebar gigi b, dan faktor Lewis Y.',
  },
  {
    code: 'Darcy–Weisbach & Colebrook–White / HI',
    scope: 'Aliran Pipa, Head Loss & Daya Pompa',
    notes: 'Faktor gesek f iteratif pada aliran turbulen (Re > 4000) dan pemilihan head/daya hidrolik pompa.',
  },
  {
    code: 'ASME TEMA',
    scope: 'Penukar Kalor Shell & Tube (LMTD / ε-NTU)',
    notes: 'Perhitungan beda suhu rata-rata logaritmik (Counter/Parallel) dan estimasi luas perpindahan panas A.',
  },
  {
    code: 'IEC 60364 / PUIL',
    scope: 'Sizing Kabel Penghantar & MCB',
    notes: 'Evaluasi KHA (ampacity), batas drop tegangan 3%–5%, dan arus nominal pengaman fasa tunggal/3-fasa.',
  },
  {
    code: 'SNI 8460:2017 / Terzaghi',
    scope: 'Kapasitas Dukung Tanah Fondasi Dangkal',
    notes: 'Faktor daya dukung Nc, Nq, Nγ untuk fondasi menerus/bujursangkar/lingkaran serta cek SF ≥ 3.0.',
  },
  {
    code: 'ASM Metals Handbook & MatWeb',
    scope: 'Basis Data Sifat Mekanik & Termal Material',
    notes: 'Nilai referensi tipikal E, σᵧ, σᵤ, ρ, ν, α, k, dan Cp pada suhu ruang (~20 °C) disertai konversi ASTM E140.',
  },
  {
    code: 'ASME Sec. VIII Div. 1 & AWS D1.1',
    scope: 'Bejana Tekan Berdinding Tipis–Sedang & Sambungan Las Fillet',
    notes: 'Tegangan membran silinder/hemisphere dengan efisiensi sambungan E, batas tekuk pegas, serta geser primer + torsi sekunder kelompok las.',
  },
];

const CHANGELOG = [
  {
    version: 'v3.1',
    date: 'Nov 2026',
    title: 'Ekspansi Kurikulum Matematika SMA–Kuliah & Perancangan Teknik Mesin',
    items: [
      'Menambahkan 8 laboratorium Matematika SMA hingga Perguruan Tinggi: Polinomial & Skema Horner, Bilangan Kompleks Argand–De Moivre, Kalkulus Multivariabel & Gradien, Transformasi Laplace, Integrasi Numerik (Trapesium & Simpson 1/3), Nilai/Vektor Eigen 2×2, Geometri Analitik 3D, serta Teorema Bayes.',
      'Menambahkan 8 laboratorium Perancangan Teknik Mesin: Poros Transmisi ASME, Bantalan Gelinding ISO 281, Transmisi Sabuk-V, Sambungan Las Fillet AWS D1.1, Kopling & Rem Gesek, Pegas Heliks Tekan (Faktor Wahl), Roda Gigi Lurus Lewis–AGMA, serta Bejana Tekan ASME Sec. VIII Div. 1.',
      'Menambahkan 2 modul Kalkulator Desain Mesin baru (Pegas Heliks & Las Fillet, Sabuk-V & Bejana Tekan), 32 contoh soal bertahap, dan memperluas bank soal menjadi 276 butir.',
    ],
  },
  {
    version: 'v3.0',
    date: 'Nov 2026',
    title: 'Ekspansi Rekayasa Profesional, Solver Numerik & Laporan Terstruktur',
    items: [
      'Menambahkan Solver Matriks n×n (Eliminasi Gauss dengan Partial Pivoting, determinan, invers, residu ||Ax−b||, bilangan kondisi κ₁, serta Jacobi Eigenvalue untuk matriks simetri).',
      'Menambahkan Solver Akar Non-Linear (Newton–Raphson & Bisection), Solver ODE Runge–Kutta Orde-4 (RK4), serta Regresi/Interpolasi Kurva.',
      'Menambahkan Kalkulator Desain Rekayasa berstandar: Balok SFD/BMD & Defleksi (Tumpuan Sederhana & Kantilever), Poros/Bantalan/Roda Gigi, Pipa Darcy–Weisbach & Pompa, Heat Exchanger LMTD/NTU, Kabel & MCB IEC/PUIL, serta Fondasi Terzaghi SNI.',
      'Melengkapi ekspor CSV/PDF laporan siap cetak, berbagi parameter skenario via URL, filter tingkat kesulitan di Materi, konverter SI↔Imperial 12 besaran + ASTM E140, serta tabel material ASM/MatWeb.',
    ],
  },
  {
    version: 'v2.0',
    date: 'Nov 2026',
    title: 'Kompendium Rumus, Bank 244 Soal & Pencarian Global',
    items: [
      'Mengintegrasikan pencarian global (⌘K) lintas simulasi, rumus, latihan, dan kalkulator.',
      'Menambahkan 244 soal evaluasi bertingkat lengkap dengan pembahasan langkah demi langkah dan mode ujian berwaktu.',
      'Menambahkan dukungan PWA offline-ready serta optimasi metadata SEO per rute.',
    ],
  },
  {
    version: 'v1.0',
    date: '2026',
    title: 'Fondasi Studio 100 Laboratorium Interaktif',
    items: [
      'Peluncuran 100 ruang simulasi interaktif Matematika, Kalkulus, Fisika, Kimia, Mekanika Teknik, Mesin, Sipil, Industri & Elektro.',
      'Plotter multi-fungsi 4 kurva dengan turunan, integral numerik, akar, dan ekspor grafik PNG.',
    ],
  },
];

export default function MethodologyPage() {
  return (
    <div className="min-w-0 py-6 sm:py-9 space-y-9">
      <div className="max-w-3xl border-b border-[var(--border)] pb-6">
        <div className="studio-kicker">Transparansi &amp; Rujukan Ilmiah</div>
        <h1 className="balance mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-5xl">
          Metodologi Numerik, Standar Rekayasa &amp; Disclaimer
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--muted)]">
          Dokumentasi lengkap algoritma numerik, rujukan standar teknik yang digunakan di dalam modul hitung{' '}
          <strong className="text-[var(--ink)]">mathripay.grafika</strong>, batasan asumsi model, serta catatan riwayat versi aplikasi.
        </p>
      </div>

      {/* Explicit Engineering Disclaimer */}
      <section
        aria-label="Penafian penggunaan teknik"
        className="rounded-xl border border-[var(--warning)]/45 bg-[var(--warning)]/8 p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert size={22} className="mt-0.5 shrink-0 text-[var(--warning)]" />
          <div className="space-y-2 text-sm">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              Penafian Rekayasa (Engineering Disclaimer)
            </h2>
            <p className="leading-relaxed text-[var(--muted)]">
              Seluruh simulator, kalkulator desain, dan tabel data material di{' '}
              <strong className="text-[var(--ink)]">mathripay.grafika</strong> disusun{' '}
              <strong className="text-[var(--ink)]">untuk keperluan edukasi, verifikasi konsep, dan estimasi awal (preliminary sizing)</strong>.
              Platform ini <strong className="text-[var(--ink)]">bukan pengganti</strong> perhitungan desain resmi maupun verifikasi akhir yang wajib ditandatangani oleh insinyur bersertifikat kompetensi (SKA / IPM / Professional Engineer) sesuai peraturan bangunan, bejana tekan, ketenagalistrikan, dan keselamatan kerja yang berlaku.
            </p>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Selalu lakukan pengecekan ulang terhadap sertifikat uji pabrik (mill certificate), faktor beban lokal, kondisi batas aktual di lapangan, serta edisi standar terbaru sebelum eksekusi konstruksi atau manufaktur.
            </p>
          </div>
        </div>
      </section>

      {/* Numerical Methods */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="studio-kicker">Algoritma &amp; Akurasi</div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">
              Metode Numerik yang Digunakan
            </h2>
          </div>
          <Link
            to="/kalkulator?tab=matriks"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <Calculator size={14} />
            Buka Solver Matriks &amp; ODE
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {NUMERICAL_METHODS.map((item) => (
            <article key={item.name} className="studio-panel flex flex-col justify-between p-4 sm:p-5 space-y-3">
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">{item.module}</div>
                <h3 className="font-display text-base font-bold text-[var(--ink)]">{item.name}</h3>
                <p className="text-xs leading-relaxed text-[var(--muted)]">{item.detail}</p>
              </div>
              <div className="border-t border-[var(--border)] pt-2.5 text-[11px] leading-relaxed text-[var(--ink)]/90">
                <span className="font-semibold text-[var(--accent)]">Akurasi &amp; Batas: </span>
                {item.accuracy}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Standards & Material Data Sources */}
      <section className="space-y-5 border-t border-[var(--border)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="studio-kicker">Rujukan Kode Desain</div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">
              Standar Rekayasa &amp; Sumber Data Material
            </h2>
          </div>
          <Link
            to="/kalkulator?tab=teknik"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <FileSpreadsheet size={14} />
            Buka Kalkulator Desain &amp; Tabel Material
          </Link>
        </div>

        <div className="studio-panel overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]">
                <th className="px-4 py-3 font-semibold">Standar / Sumber</th>
                <th className="px-4 py-3 font-semibold">Cakupan Modul</th>
                <th className="px-4 py-3 font-semibold">Asumsi &amp; Parameter Utama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {STANDARDS_TABLE.map((row) => (
                <tr key={row.code} className="hover:bg-[var(--surface-subtle)]/40">
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                    {row.code}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">{row.scope}</td>
                  <td className="px-4 py-3 text-[var(--muted)] leading-relaxed">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-4 text-xs text-[var(--muted)]">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
          <p className="leading-relaxed">
            Setiap kalkulator desain selalu menampilkan kotak <strong className="text-[var(--ink)]">Asumsi Model &amp; Faktor Keamanan (SF)</strong> serta tautan cetak laporan PDF / ekspor CSV agar seluruh input dan langkah substitusi rumus dapat diaudit kembali secara transparan.
          </p>
        </div>
      </section>

      {/* Changelog */}
      <section className="space-y-5 border-t border-[var(--border)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="studio-kicker">Riwayat Pembaruan</div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">
              Catatan Versi Platform
            </h2>
          </div>
          <Link
            to="/materi"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <BookOpen size={14} />
            Jelajahi {TOPICS.length} Laboratorium
          </Link>
        </div>

        <div className="space-y-4">
          {CHANGELOG.map((rel) => (
            <div key={rel.version} className="studio-panel p-4 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
                    {rel.version}
                  </span>
                  <h3 className="font-display text-base font-bold text-[var(--ink)]">{rel.title}</h3>
                </div>
                <span className="font-mono text-xs text-[var(--muted)]">{rel.date}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--muted)]">
                {rel.items.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--success)]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
