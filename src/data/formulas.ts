export type FormulaDomain =
  | 'Fisika'
  | 'Mekanika Teknik'
  | 'Teknik Mesin'
  | 'Teknik Sipil'
  | 'Teknik Industri'
  | 'Kimia'
  | 'Teknik Elektro'
  | 'Matematika';

export interface FormulaGroup {
  id: string;
  anchorId: string;
  domain: FormulaDomain;
  title: string;
  summary: string;
  topicId: string;
  headers: [string, string, string];
  /** [Konsep / Besaran, Persamaan Matematis, Satuan SI & Keterangan Variabel] */
  rows: [string, string, string][];
}

export const PHYSICAL_CONSTANTS: { name: string; symbol: string; value: string; unit: string }[] = [
  { name: 'Percepatan gravitasi standar', symbol: 'g', value: '9,80665', unit: 'm/s²' },
  { name: 'Konstanta gravitasi umum', symbol: 'G', value: '6,674 × 10⁻¹¹', unit: 'N·m²/kg²' },
  { name: 'Cepat rambat cahaya vakum', symbol: 'c', value: '2,998 × 10⁸', unit: 'm/s' },
  { name: 'Konstanta gas ideal', symbol: 'R', value: '8,3145', unit: 'J/(mol·K)' },
  { name: 'Konstanta Boltzmann', symbol: 'k_B', value: '1,381 × 10⁻²³', unit: 'J/K' },
  { name: 'Bilangan Avogadro', symbol: 'N_A', value: '6,022 × 10²³', unit: 'mol⁻¹' },
  { name: 'Konstanta Faraday', symbol: 'F', value: '96.485', unit: 'C/mol' },
  { name: 'Muatan elektron elementer', symbol: 'e', value: '1,602 × 10⁻¹⁹', unit: 'C' },
  { name: 'Konstanta Coulomb', symbol: 'k_e', value: '8,988 × 10⁹', unit: 'N·m²/C²' },
  { name: 'Konstanta Planck', symbol: 'h', value: '6,626 × 10⁻³⁴', unit: 'J·s' },
  { name: 'Konstanta Stefan–Boltzmann', symbol: 'σ_SB', value: '5,670 × 10⁻⁸', unit: 'W/(m²·K⁴)' },
  { name: 'Kalor jenis air cair standar', symbol: 'c_air', value: '4,184', unit: 'J/(g·°C)' },
  { name: 'Modulus Young baja struktural', symbol: 'E_baja', value: '200', unit: 'GPa' },
];

export const FORMULA_GROUPS: FormulaGroup[] = [
  // =========================================================================
  // #eq-mechanics : FISIKA — MEKANIKA KLASIK (KINEMATIKA, DINAMIKA, ENERGI, MOMENTUM, ROTASI, GRAVITASI)
  // =========================================================================
  {
    id: 'eq-mechanics-kinematics',
    anchorId: 'eq-mechanics',
    domain: 'Fisika',
    title: 'Mekanika Klasik: Kinematika & Gerak Proyektil',
    summary: 'Deskripsi matematis posisi, kecepatan, dan percepatan tanpa memandang gaya penyebabnya.',
    topicId: 'gerak-parabola',
    headers: ['Besaran / Hukum', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Kecepatan rata-rata & sesaat', 'v̄ = Δs / Δt  ·  v = ds / dt', 'm/s  (s: perpindahan m, t: waktu s)'],
      ['Percepatan rata-rata & sesaat', 'ā = Δv / Δt  ·  a = dv / dt = d²s / dt²', 'm/s²  (v: kecepatan m/s)'],
      ['GLBB I (kecepatan–waktu)', 'v = v₀ + a · t', 'm/s  (v₀: kec. awal)'],
      ['GLBB II (perpindahan–waktu)', 's = v₀t + ½ a t²', 'm'],
      ['GLBB III (tanpa waktu / Torricelli)', 'v² = v₀² + 2 a s', 'm²/s²'],
      ['Gerak parabola (jangkauan & H_maks)', 'R = v₀² sin(2θ) / g  ·  H_maks = v₀² sin²θ / (2g)', 'm  (θ: sudut elevasi)'],
      ['Gerak melingkar beraturan', 'v = ω · r  ·  a_c = v² / r = ω² r', 'm/s²  (ω: kec. sudut rad/s)'],
    ],
  },
  {
    id: 'eq-mechanics-dynamics',
    anchorId: 'eq-mechanics-dynamics',
    domain: 'Fisika',
    title: 'Mekanika Klasik: Dinamika Newton & Gesekan',
    summary: 'Hubungan antara gaya bersih, massa inersia, batas gesek statis/kinetis, dan percepatan benda.',
    topicId: 'gesekan-statis-kinetis',
    headers: ['Hukum / Gaya', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Hukum II Newton (massa konstan)', 'ΣF = m · a = dp / dt', 'N = kg·m/s²  (m: massa kg)'],
      ['Gaya berat & komponen bidang miring', 'W = m · g  ·  Wₓ = mg sin θ  ·  N = mg cos θ', 'N  (θ: kemiringan bidang)'],
      ['Gaya gesek statis & kinetis', 'f_s ≤ μ_s N  ·  f_k = μ_k N', 'N  (μ: koef. gesek tak berdimensi)'],
      ['Gaya pegas (Hukum Hooke)', 'F_s = −k · x', 'N  (k: konstanta pegas N/m)'],
      ['Gaya sentripetal', 'F_c = m v² / r = m ω² r', 'N  (r: jari-jari lintasan m)'],
      ['Gravitasi universal Newton', 'F_g = G (m₁ m₂) / r²  ·  g = G M / r²', 'N  (G = 6,674×10⁻¹¹ N·m²/kg²)'],
    ],
  },
  {
    id: 'eq-mechanics-energy-momentum',
    anchorId: 'eq-mechanics-momentum',
    domain: 'Fisika',
    title: 'Usaha, Energi, Daya, Momentum & Rotasi',
    summary: 'Hukum kekekalan energi mekanik, kekekalan momentum linear tumbukan, dan dinamika rotasi benda tegar.',
    topicId: 'tumbukan-momentum',
    headers: ['Besaran / Hukum', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Usaha mekanis gaya konstan / variabel', 'W = F · d cos θ  ·  W = ∫ F(x) dx', 'J = N·m'],
      ['Energi kinetik & Teorema Usaha-Energi', 'E_k = ½ m v²  ·  W_net = ΔE_k', 'J'],
      ['Energi potensial gravitasi & pegas', 'U_g = m g h  ·  U_p = ½ k x²', 'J  (h: ketinggian m)'],
      ['Daya mekanis rata-rata & sesaat', 'P = ΔW / Δt = F · v cos θ', 'W = J/s'],
      ['Momentum linear & Impuls', 'p = m v  ·  J = F Δt = Δp', 'kg·m/s = N·s'],
      ['Kekekalan momentum & restitusi 1D', 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′  ·  e = −(v₂′−v₁′)/(v₂−v₁)', 'e ∈ [0, 1]'],
      ['Torsi, Momen Inersia & Hukum II Rotasi', 'τ = r F sin θ = I α  ·  I = Σ mᵢ rᵢ²', 'N·m  (I: kg·m², α: rad/s²)'],
      ['Momentum sudut & Energi kinetik rotasi', 'L = I ω  ·  E_k,rot = ½ I ω²', 'kg·m²/s  ·  J'],
      ['Osilasi harmonik sederhana (pegas / bandul)', 'ωₙ = √(k/m)  ·  T_pegas = 2π√(m/k)  ·  T_bandul = 2π√(L/g)', 's  (f = 1/T Hz)'],
    ],
  },

  // =========================================================================
  // #eq-mekanika-teknik : MEKANIKA TEKNIK (STATIKA, MEKANIKA BAHAN, TEGANGAN, TRUSS, BUCKLING)
  // =========================================================================
  {
    id: 'eq-mekanika-statika-truss',
    anchorId: 'eq-mekanika-teknik',
    domain: 'Mekanika Teknik',
    title: 'Mekanika Teknik: Statika, Rangka Batang & Tegangan Bahan',
    summary: 'Kesetimbangan statis struktur 2D/3D, gaya batang rangka (truss), tegangan normal, dan deformasi elastis.',
    topicId: 'rangka-batang-truss',
    headers: ['Konsep Struktur', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Syarat kesetimbangan statis 2D', 'ΣFₓ = 0  ·  ΣFᵧ = 0  ·  ΣM_O = 0', 'N & N·m'],
      ['Tegangan & regangan aksial (Hooke)', 'σ = P / A  ·  ε = ΔL / L  ·  σ = E · ε', 'Pa = N/m²  (E: Modulus Young)'],
      ['Deformasi aksial batang majemuk', 'δ = Σ (Pᵢ Lᵢ) / (Aᵢ Eᵢ)', 'm  (A: luas penampang m²)'],
      ['Rasio Poisson (regangan lateral)', 'ν = −ε_lateral / ε_aksial', 'tak berdimensi (baja ≈ 0,30)'],
      ['Tegangan lentur murni balok (Navier)', 'σ_lentur = −M · y / I  ·  σ_maks = M · c / I', 'MPa  (I: inersia penampang m⁴)'],
      ['Tegangan geser lentur balok (Jourawski)', 'τ = (V · Q) / (I · b)', 'MPa  (Q: momen statis luasan)'],
      ['Hubungan konstanta elastis isotropik', 'E = 2 G (1 + ν) = 3 K (1 − 2ν)', 'GPa  (G: modulus geser, K: bulk)'],
    ],
  },
  {
    id: 'eq-mekanika-mohr-buckling',
    anchorId: 'eq-mohr-buckling',
    domain: 'Mekanika Teknik',
    title: 'Lingkaran Mohr, Kriteria Kegagalan & Tekuk Kolom Euler',
    summary: 'Transformasi tegangan bidang 2D, tegangan utama, teori leleh von Mises/Tresca, dan stabilitas kolom tekan.',
    topicId: 'lingkaran-mohr',
    headers: ['Analisis Tegangan', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Transformasi tegangan normal sudut θ', 'σ_x′ = (σₓ+σᵧ)/2 + [(σₓ−σᵧ)/2]cos 2θ + τₓᵧ sin 2θ', 'MPa'],
      ['Transformasi tegangan geser sudut θ', 'τ_x′y′ = −[(σₓ−σᵧ)/2]sin 2θ + τₓᵧ cos 2θ', 'MPa'],
      ['Tegangan utama & geser maksimum (Mohr)', 'σ₁,₂ = σ_avg ± √[((σₓ−σᵧ)/2)² + τₓᵧ²]  ·  τ_maks = R', 'MPa'],
      ['Sudut bidang utama θₚ', 'tan(2θₚ) = 2 τₓᵧ / (σₓ − σᵧ)', 'rad atau °'],
      ['Kriteria leleh von Mises (bahan daktail)', 'σ_v = √(σ₁² − σ₁σ₂ + σ₂²) ≤ σ_y / SF', 'MPa  (σ_y: kuat luluh)'],
      ['Beban tekuk kritis kolom Euler', 'P_cr = π² E I / (K · L)²', 'N  (K: faktor panjang efektif)'],
      ['Tegangan kritis & rasio kelangsingan', 'σ_cr = π² E / (KL / r)²  ·  λ = KL / r  (r = √(I/A))', 'Pa  (r: jari-jari girasi m)'],
    ],
  },

  // =========================================================================
  // #eq-teknik-mesin : TEKNIK MESIN (MEKANIKA FLUIDA, TERMODINAMIKA, ELEMEN MESIN)
  // =========================================================================
  {
    id: 'eq-mesin-fluida-poros',
    anchorId: 'eq-teknik-mesin',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin: Mekanika Fluida, Poros Torsi & Roda Gigi',
    summary: 'Aliran fluida pipa (Bernoulli, Darcy–Weisbach, Reynolds), transmisi torsi poros, dan kinematika roda gigi.',
    topicId: 'dinamika-fluida',
    headers: ['Sistem Mekanik / Fluida', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Persamaan kontinuitas aliran tunak', 'ṁ = ρ₁ A₁ v₁ = ρ₂ A₂ v₂  ·  Q = A v', 'm³/s  (ρ: kg/m³)'],
      ['Persamaan Bernoulli (inviscid)', 'P + ½ ρ v² + ρ g z = konstan', 'Pa  (z: elevasi m)'],
      ['Bilangan Reynolds aliran pipa', 'Re = (ρ v D) / μ = (v D) / ν', 'Laminar < 2300 < Turbulen'],
      ['Kerugian gesek pipa (Darcy–Weisbach)', 'h_f = f · (L / D) · (v² / 2g)', 'm  (f: faktor gesek Moody)'],
      ['Torsi & tegangan geser puntir poros', 'τ_maks = T · r / J  ·  θ = T L / (G J)', 'Pa  (J = π(r_o⁴−r_i⁴)/2)'],
      ['Daya transmisi poros & rasio roda gigi', 'P = T · ω = 2π n T / 60  ·  i = Z₂ / Z₁ = n₁ / n₂', 'W  (n: RPM, Z: jumlah gigi)'],
    ],
  },
  {
    id: 'eq-mesin-termo-siklus',
    anchorId: 'eq-mesin-termo',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin: Siklus Mesin Kalor (Carnot, Otto, Rankine)',
    summary: 'Konversi energi termal menjadi kerja mekanik pada motor bakar dan turbin pembangkit listrik.',
    topicId: 'siklus-carnot-rankine',
    headers: ['Siklus Termal', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Efisiensi termal mesin Carnot maks', 'η_Carnot = 1 − T_C / T_H', 'T dalam Kelvin (K)'],
      ['Koefisien kinerja (COP) mesin pendingin', 'COP_R = T_C / (T_H − T_C)  ·  COP_HP = T_H / (T_H − T_C)', 'tak berdimensi'],
      ['Efisiensi siklus Otto (motor bensin)', 'η_Otto = 1 − 1 / r^(γ − 1)', 'r = V₁/V₂, γ = c_p/c_v'],
      ['Efisiensi siklus Diesel (motor solar)', 'η_Diesel = 1 − [1 / r^(γ−1)] · [(r_c^γ − 1)/(γ(r_c − 1))]', 'r_c: rasio potong (cutoff)'],
      ['Kerja netto siklus turbin Rankine', 'w_net = w_turbin − w_pompa = q_boiler − q_kondensor', 'kJ/kg'],
    ],
  },
  {
    id: 'eq-mesin-bantalan-roda-gigi',
    anchorId: 'eq-bantalan-roda-gigi',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin: Bantalan Gelinding (ISO 281 / Stribeck) & Roda Gigi (Lewis, Heliks, Planet)',
    summary: 'Umur lelah bantalan gelinding, distribusi beban Stribeck, frekuensi cacat BPFO/BPFI, tegangan lentur Lewis, gaya 3D roda gigi heliks, dan persamaan Willis.',
    topicId: 'bantalan-distribusi-beban-stribeck',
    headers: ['Elemen Transmisi', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Umur lelah nominal ISO 281 (90%)', 'L₁₀ = (C / P)^p  ·  L₁₀h = (10⁶ · L₁₀) / (60 n)', 'juta putaran · jam (p=3 bola, 10/3 rol)'],
      ['Beban puncak Stribeck elemen gelinding', 'Q_maks ≈ (5 F_r)/Z (bola)  ·  Q_maks ≈ (4,6 F_r)/Z (rol)', 'kN  (Z: jumlah elemen)'],
      ['Kecepatan sangkar & frekuensi cacat', 'n_c = ½ nᵢ (1 − d/D_m)  ·  BPFO = ½ Z f_r (1 − d/D_m)', 'rpm · Hz  (BPFI pakai tanda +)'],
      ['Tegangan lentur akar gigi (Lewis)', 'σ_b = F_t / (b · m · Y · K_v)  ·  F_t = 2T / d', 'MPa  (m: modul mm, b: lebar mm)'],
      ['Gaya 3D roda gigi heliks (β, α_n)', 'm_t = m_n / cos β  ·  F_a = F_t tan β  ·  F_r = F_t tan α_n / cos β', 'N  (m_n: modul normal)'],
      ['Rangkaian planet (Persamaan Willis)', 'Z_r = Z_s + 2Z_p  ·  (ω_r − ω_c)/(ω_s − ω_c) = −Z_s / Z_r', 'i_ring-tetap = 1 + Z_r / Z_s'],
    ],
  },
  {
    id: 'eq-mesin-mekanisme-3d',
    anchorId: 'eq-mekanisme-3d',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin 3D: Engkol–Peluncur, Gearbox, Cam–Follower & Turbin Aksial',
    summary: 'Kinematika piston crank-slider, tegangan von Mises poros gearbox, profil angkat cam–pegas katup, serta segitiga kecepatan & kerja Euler turbin aksial.',
    topicId: 'mekanisme-engkol-peluncur-3d',
    headers: ['Mekanisme / Rakitan 3D', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Posisi & sudut batang hubung (Crank-Slider)', 'x(θ) = r cosθ + √(L² − r² sin²θ)  ·  sin β = (r/L) sinθ', 'm · rad  (λ = r/L)'],
      ['Kecepatan & percepatan piston', 'v_p ≈ rω(sinθ + ½λ sin2θ)  ·  a_p ≈ rω²(cosθ + λ cos2θ)', 'm/s · m/s²'],
      ['Gaya dinding silinder & torsi engkol', 'F_n = F_g tan β  ·  T(θ) = F_g · r · sin(θ + β) / cos β', 'N · N·m'],
      ['Tegangan gabungan poros gearbox (von Mises)', 'σ_vm = √[(32 K_f M / π d³)² + 3(16 T / π d³)²] ≤ S_y / SF', 'MPa  (d: diameter poros m)'],
      ['Cam–Follower SHM & anti-jump pegas', 's(θ) = ½h(1 − cos πθ/β)  ·  F₀ + k·s > m·|a_neg|', 'm · N  (h: angkat, k: kekakuan)'],
      ['Turbin aksial (Kerja Euler & efisiensi sudu)', 'w_Euler = U(C_u1 − C_u2)  ·  η_b = 2 U ΔC_u / C₁²', 'J/kg · %  (U = ω·r_m)'],
    ],
  },

  // =========================================================================
  // #eq-teknik-sipil : TEKNIK SIPIL (ANALISIS BALOK, BETON SNI, GEOTEKNIK)
  // =========================================================================
  {
    id: 'eq-sipil-struktur-geoteknik',
    anchorId: 'eq-teknik-sipil',
    domain: 'Teknik Sipil',
    title: 'Teknik Sipil: Analisis Balok, Beton Bertulang & Geoteknik',
    summary: 'Diagram SFD/BMD, lendutan elastis, kapasitas lentur penampang beton bertulang SNI 2847, dan tekanan tanah.',
    topicId: 'analisis-balok',
    headers: ['Perencanaan Sipil', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Hubungan diferensial balok SFD/BMD', 'dV/dx = −q(x)  ·  dM/dx = V(x)  ·  EI(d⁴y/dx⁴) = −q(x)', 'V: kN, M: kN·m'],
      ['Momen & lendutan maks balok sederhana', 'M_maks = qL² / 8  ·  δ_maks = 5 q L⁴ / (384 E I)', 'm  (batas izin L/360)'],
      ['Kapasitas lentur beton (Blok Whitney)', 'a = Aₛ fᵧ / (0,85 f′c b)  ·  φMₙ = φ Aₛ fᵧ (d − a/2)', 'N·m  (φ=0,90 bila εₜ ≥ 0,005)'],
      ['Kriteria keruntuhan geser tanah Mohr–Coulomb', 'τ_f = c′ + σ′ tan φ′', 'kPa  (c′: kohesi, φ′: sudut geser)'],
      ['Tekanan tanah aktif & pasif Rankine', 'K_a = tan²(45° − φ/2)  ·  K_p = tan²(45° + φ/2)', 'tak berdimensi'],
      ['Rumus aliran saluran terbuka (Manning)', 'v = (1 / n) R_h^(2/3) S^(1/2)  ·  Q = A · v', 'm/s  (R_h: jari-jari hidrolik m)'],
    ],
  },

  // =========================================================================
  // #eq-teknik-industri : TEKNIK INDUSTRI (EOQ, ANTREAN M/M/1, SPC, ERGONOMI / OEE)
  // =========================================================================
  {
    id: 'eq-industri-operasi-kualitas',
    anchorId: 'eq-teknik-industri',
    domain: 'Teknik Industri',
    title: 'Teknik Industri: Persediaan EOQ, Antrean M/M/1 & Kendali Mutu SPC',
    summary: 'Model riset operasi manufaktur, optimasi inventori, teori antrean Markovian, kapabilitas proses, dan OEE.',
    topicId: 'antrean-eoq-industri',
    headers: ['Model Sistem Industri', 'Persamaan', 'Satuan & Variabel'],
    rows: [
      ['Kuantitas pesanan ekonomis (EOQ)', 'Q* = √(2 D S / H)  ·  TC_min = √(2 D S H)', 'unit  (D: demand, S: pesan, H: simpan)'],
      ['Titik pemesanan ulang (Reorder Point)', 'ROP = d · L + z · σ_d √L', 'unit  (L: lead time)'],
      ['Teori Antrean M/M/1 (Hukum Little)', 'ρ = λ / μ  ·  L_q = ρ² / (1 − ρ)  ·  W_q = L_q / λ', 'pelanggan / jam (ρ < 1)'],
      ['Batas kendali peta rata-rata (X̄-chart)', 'UCL / LCL = X̿ ± A₂ R̄  atau  μ₀ ± 3σ / √n', 'satuan dimensi (n: ukuran subgrup)'],
      ['Indeks kapabilitas proses Cₚ & Cₚₖ', 'Cₚ = (USL − LSL)/(6σ)  ·  Cₚₖ = min[(USL−μ)/(3σ), (μ−LSL)/(3σ)]', '≥ 1,33 standar industri'],
      ['Overall Equipment Effectiveness (OEE)', 'OEE = Availability × Performance × Quality', '% (kelas dunia ≥ 85%)'],
    ],
  },

  // =========================================================================
  // #eq-fisika-termal : FISIKA TERMAL & TERMODINAMIKA
  // =========================================================================
  {
    id: 'eq-thermal-physics',
    anchorId: 'eq-fisika-termal',
    domain: 'Fisika',
    title: 'Fisika Termal: Gas Ideal, Kalorimetri & Termodinamika',
    summary: 'Pemuaian termal, perpindahan panas (konduksi, konveksi, radiasi), teori kinetik gas, dan entropi.',
    topicId: 'termodinamika',
    headers: ['Hukum Termal', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Pemuaian panjang & volume', 'ΔL = α L₀ ΔT  ·  ΔV = β V₀ ΔT (β ≈ 3α)', 'm / m³  (ΔT dalam K atau °C)'],
      ['Kalor sensibel & kalor laten', 'Q = m c ΔT  ·  Q = m L', 'J  (c: kalor jenis J/(kg·K))'],
      ['Konduksi (Fourier) & Radiasi (Stefan)', 'P_kond = k A (ΔT / d)  ·  P_rad = ε σ_SB A T⁴', 'W  (k: konduktivitas W/(m·K))'],
      ['Persamaan keadaan gas ideal', 'P V = n R T = N k_B T', 'Pa·m³ = J  (n: mol)'],
      ['Energi kinetik rata-rata & laju rms gas', 'E_k,avg = (3/2) k_B T  ·  v_rms = √(3 R T / M)', 'J  ·  m/s'],
      ['Hukum I Termodinamika & Proses Gas', 'ΔU = Q − W  ·  W_isob = PΔV  ·  W_isoterm = nRT ln(V₂/V₁)', 'J'],
      ['Perubahan entropi & Hukum II', 'ΔS = ∫ dQ_rev / T ≥ 0', 'J/K'],
    ],
  },
  {
    id: 'eq-thermal-heat-transfer',
    anchorId: 'eq-perpindahan-kalor',
    domain: 'Fisika',
    title: 'Termodinamika & Perpindahan Kalor: Konduksi, Konveksi & Radiasi',
    summary: 'Laju transfer energi termal melalui mekanisme konduksi Fourier, konveksi fluida Newton, dan radiasi benda hitam.',
    topicId: 'perpindahan-kalor',
    headers: ['Mekanisme Kalor', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Hukum Konduksi Fourier', 'Q̇_kond = −k A (dT / dx) = k A ΔT / d', 'W  (k: W/(m·K), d: tebal m)'],
      ['Hukum Pendinginan Konveksi Newton', 'Q̇_konv = h A (T_s − T_∞)', 'W  (h: koef. konveksi W/(m²·K))'],
      ['Hukum Radiasi Stefan–Boltzmann', 'Q̇_rad = ε σ_SB A (T_s⁴ − T_∞⁴)', 'W  (ε ∈ [0,1], T dalam Kelvin)'],
      ['Resistansi Termal Seri (Dinding Majemuk)', 'R_tot = Σ(dᵢ / (kᵢ A)) + 1 / (h A)', 'K/W  (Q̇ = ΔT_total / R_tot)'],
    ],
  },

  // =========================================================================
  // #eq-fisika-gelombang & #eq-fisika-optik : GELOMBANG, BUNYI & OPTIK
  // =========================================================================
  {
    id: 'eq-waves-optics',
    anchorId: 'eq-fisika-gelombang',
    domain: 'Fisika',
    title: 'Gelombang, Akustik Doppler & Interferensi Cahaya',
    summary: 'Persamaan gelombang berjalan, efek Doppler bunyi/kejut, dan pola interferensi difraksi celah Young.',
    topicId: 'efek-doppler-gelombang',
    headers: ['Fenomena Gelombang', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Persamaan dasar gelombang periodik', 'v = λ · f = ω / k  ·  y(x, t) = A sin(kx − ωt)', 'm/s  (λ: panjang gelombang m)'],
      ['Cepat rambat gelombang dawai & bunyi', 'v_dawai = √(F_T / μ)  ·  v_bunyi = √(γ R T / M)', 'm/s  (μ: massa per panjang kg/m)'],
      ['Efek Doppler & Bilangan Mach', 'f′ = f₀ (v ± v_p) / (v ∓ v_s)  ·  M = v_s / v', 'Hz  (+ mendekat di pembilang)'],
      ['Taraf intensitas bunyi (Desibel)', 'β = 10 log₁₀(I / I₀)  (I₀ = 10⁻¹² W/m²)', 'dB'],
      ['Interferensi celah ganda Young & Difraksi', 'd sin θ = m λ  ·  Δy = λ L / d  ·  a sin θ_min = m λ', 'm'],
    ],
  },
  {
    id: 'eq-optics-geometrical',
    anchorId: 'eq-fisika-optik',
    domain: 'Fisika',
    title: 'Optik Geometris: Hukum Snellius, TIR & Lensa Tipis',
    summary: 'Pembiasan sinar antar medium berbeda indeks bias, pemantulan internal total (TIR), dan pembentukan bayangan lensa.',
    topicId: 'hukum-snellius-lensa',
    headers: ['Hukum Optik', 'Persamaan', 'Satuan & Keterangan'],
    rows: [
      ['Indeks bias absolut & kelajuan cahaya', 'n = c / v  ·  n₁ λ₁ = n₂ λ₂', 'n ≥ 1 (vakum n = 1, kaca ≈ 1,50)'],
      ['Hukum pembiasan Snellius', 'n₁ sin θ₁ = n₂ sin θ₂', 'θ diukur terhadap garis normal'],
      ['Sudut kritis & Pemantulan Total (TIR)', 'sin θ_c = n₂ / n₁  (syarat n₁ > n₂, θ₁ ≥ θ_c)', 'serat optik & prisma'],
      ['Persamaan lensa tipis & cermin lengkung', '1 / f = 1 / s + 1 / s′', 'f > 0 cembung/cekung, f < 0 penyebar'],
      ['Perbesaran bayangan & kuat lensa', 'M = −s′ / s = h′ / h  ·  P = 1 / f(m) = 100 / f(cm)', 'Dioptri (m⁻¹)'],
    ],
  },

  // =========================================================================
  // #eq-fisika-listrik : LISTRIK, MAGNET & TEKNIK ELEKTRO
  // =========================================================================
  {
    id: 'eq-electricity-magnetism',
    anchorId: 'eq-fisika-listrik',
    domain: 'Teknik Elektro',
    title: 'Listrik, Magnet, Rangkaian RLC AC & Elektronika Daya',
    summary: 'Elektrostatika Coulomb, Hukum Ohm/Kirchhoff, Gaya Lorentz, induksi Faraday, impedansi AC, dan konverter daya.',
    topicId: 'rangkaian-rlc',
    headers: ['Hukum Elektromagnetik', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Gaya Coulomb, Medan & Potensial Listrik', 'F = k |q₁q₂|/r²  ·  E = F/q  ·  V = k q / r', 'N  ·  N/C = V/m  ·  V'],
      ['Kapasitansi & Energi Kapasitor', 'Q = C · V  ·  C = ε₀ A / d  ·  U_C = ½ C V²', 'F = C/V  ·  J'],
      ['Hukum Ohm, Daya DC & Hambatan Seri/Paralel', 'V = I R  ·  P = V I = I² R  ·  1/R_par = Σ(1/Rᵢ)', 'V, A, Ω, W'],
      ['Gaya Lorentz & Jari-jari Siklotron', 'F_B = q (v × B) = qvB sin θ  ·  R = mv / (|q|B)', 'N  (B: Tesla = Wb/m²)'],
      ['Induksi Elektromagnetik Faraday–Lenz', 'ε = −N (dΦ_B / dt)  ·  Φ_B = B A cos θ', 'V  (Φ_B: Weber)'],
      ['Impedansi RLC AC & Frekuensi Resonansi', 'Z = √[R² + (X_L − X_C)²]  ·  f₀ = 1 / (2π√(LC))', 'Ω, Hz  (X_L=2πfL, X_C=1/(2πfC))'],
      ['Konverter Buck DC–DC & Penguat Op-Amp', 'V_out = D · V_in (CCM)  ·  A_v(inv) = −R_f / R_in', 'V  (D ∈ (0, 1) duty cycle)'],
    ],
  },

  // =========================================================================
  // #eq-fisika-modern : FISIKA MODERN (RELATIVITAS, KUANTUM, NUKLIR)
  // =========================================================================
  {
    id: 'eq-modern-physics',
    anchorId: 'eq-fisika-modern',
    domain: 'Fisika',
    title: 'Fisika Modern: Relativitas Khusus, Efek Fotolistrik & Peluruhan Nuklir',
    summary: 'Dilatasi waktu Einstein, efek fotolistrik Planck–Einstein, panjang gelombang de Broglie, dan radioaktivitas.',
    topicId: 'efek-fotolistrik-kuantum',
    headers: ['Konsep Modern', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Faktor Lorentz & Dilatasi Waktu', 'γ = 1 / √(1 − v²/c²)  ·  Δt = γ Δt₀', 'γ ≥ 1'],
      ['Energi relativistik & kesetaraan massa', 'E = γ m c²  ·  E² = (pc)² + (mc²)²', 'J atau eV'],
      ['Energi foton, Efek Fotolistrik & V_henti', 'E = h f = h c / λ  ·  K_maks = h f − Φ = e V_s', 'eV  (hc ≈ 1240 eV·nm)'],
      ['Panjang gelombang de Broglie', 'λ = h / p = h / (m v)', 'm'],
      ['Prinsip ketidakpastian Heisenberg', 'Δx · Δp ≥ ħ / 2  (ħ = h / 2π)', 'J·s'],
      ['Peluruhan radioaktif & waktu paruh', 'N(t) = N₀ e^(−λt)  ·  t₁/₂ = ln(2) / λ', 's  (λ: konstanta peluruhan s⁻¹)'],
    ],
  },

  // =========================================================================
  // #eq-kimia & #eq-kimia-termokimia : KIMIA, TERMOKIMIA, Ksp & PROSES
  // =========================================================================
  {
    id: 'eq-chemistry-process',
    anchorId: 'eq-kimia',
    domain: 'Kimia',
    title: 'Kimia Larutan, Kinetika, Elektrokimia & Proses Industri',
    summary: 'Stoikiometri pH/buffer, kinetika Arrhenius, kesetimbangan Van’t Hoff, sel Nernst–Faraday, CSTR PID & Heat Exchanger.',
    topicId: 'elektrokimia-nernst',
    headers: ['Hukum Kimia & Proses', 'Persamaan', 'Satuan & Variabel'],
    rows: [
      ['Pengenceran & Buffer Henderson–Hasselbalch', 'M₁V₁ = M₂V₂  ·  pH = pKa + log([A⁻]/[HA])', 'M = mol/L'],
      ['Laju reaksi orde 1 & Persamaan Arrhenius', 'ln([A]₀/[A]ₜ) = k t  ·  k = A exp(−Eₐ / (RT))', 'k dalam s⁻¹'],
      ['Kesetimbangan Van’t Hoff & Le Chatelier', 'ln(K₂/K₁) = −(ΔH°/R)(1/T₂ − 1/T₁)', 'ΔH°: J/mol'],
      ['Persamaan Nernst & Hukum I Faraday', 'E_sel = E° − (0,0592/n) log Q  ·  m = (I t M) / (n F)', 'V, gram  (F = 96.485 C/mol)'],
      ['Kontroler PID & Neraca Reaktor CSTR', 'u(t) = Kₚe + Kᵢ∫e dt + K_d(de/dt)  ·  C_A = C_A0/(1+kτ)', 'τ = V / F₀'],
      ['Penukar kalor Shell & Tube (LMTD)', 'Q = U · A · ΔT_LMTD  ·  ΔT_LMTD = (ΔT₁−ΔT₂)/ln(ΔT₁/ΔT₂)', 'W  (U: W/(m²·K))'],
    ],
  },
  {
    id: 'eq-chemistry-thermo-ksp',
    anchorId: 'eq-kimia-termokimia',
    domain: 'Kimia',
    title: 'Termokimia Kalorimetri, Hukum Hess & Kelarutan K_sp',
    summary: 'Perhitungan entalpi reaksi, energi bebas Gibbs ΔG = ΔH − TΔS, tetapan kelarutan K_sp, dan prediksi endapan.',
    topicId: 'termokimia-entalpi',
    headers: ['Konsep Termokimia / Larutan', 'Persamaan', 'Satuan & Kondisi'],
    rows: [
      ['Kalorimetri larutan / air', 'q = m · c · ΔT  ·  ΔH = −q / n', 'J atau kJ/mol  (c_air = 4,184 J/g°C)'],
      ['Hukum Hess & Entalpi Pembentukan', 'ΔH°_rxn = Σ n ΔH°_f(produk) − Σ m ΔH°_f(reaktan)', 'kJ/mol (ΔH°_f unsur bebas = 0)'],
      ['Energi ikatan rata-rata', 'ΔH_rxn ≈ Σ E_ikatan(putus) − Σ E_ikatan(terbentuk)', 'kJ/mol (gas)'],
      ['Spontanitas Reaksi (Gibbs–Helmholtz)', 'ΔG° = ΔH° − T ΔS°', 'Spontan jika ΔG < 0 (T dalam K)'],
      ['Hasil kali kelarutan garam 1:1 & 1:2', 'K_sp(AB) = s²  ·  K_sp(AB₂) = 4 s³', 's: kelarutan molar (M)'],
      ['Prediksi pengendapan Q_sp vs K_sp', 'Q_sp < K_sp (larut)  ·  Q_sp > K_sp (mengendap)', 'Perbandingan kuosien ion'],
    ],
  },

  // =========================================================================
  // #eq-matematika & #eq-kalkulus-lanjut : MATEMATIKA & KALKULUS LANJUT
  // =========================================================================
  {
    id: 'eq-mathematics-core',
    anchorId: 'eq-matematika',
    domain: 'Matematika',
    title: 'Matematika Inti: Aljabar, Geometri, Kalkulus Dasar & Statistika',
    summary: 'Persamaan kuadrat, aturan trigonometri, matriks 2×2, turunan, integral benda putar, ODE Euler, dan distribusi normal.',
    topicId: 'benda-putar',
    headers: ['Bidang Matematika', 'Persamaan', 'Catatan Kunci'],
    rows: [
      ['Kuadrat & Pertidaksamaan Mutlak', 'x₁,₂ = (−b ± √(b²−4ac))/(2a)  ·  |u| ≤ c ⇔ −c ≤ u ≤ c', 'D = b² − 4ac'],
      ['Aturan Sinus, Kosinus & Lingkaran', 'a/sin A = 2R  ·  a² = b² + c² − 2bc cos A  ·  (x−p)²+(y−q)² = r²', 'Geometri analitik'],
      ['Matriks 2×2 & Dot Product Vektor', 'det(A) = ad − bc  ·  u · v = |u||v| cos θ', 'Transformasi linear ℝ²'],
      ['Turunan & Teorema Dasar Kalkulus', 'f′(x) = lim(h→0)[f(x+h)−f(x)]/h  ·  ∫ₐᵇ f(x)dx = F(b) − F(a)', 'Aturan rantai, kali, bagi'],
      ['Benda Putar 3D & Deret Taylor', 'V = π ∫ₐᵇ (R² − r²) dx  ·  Pₙ(x) = Σ [f⁽ᵏ⁾(a)/k!](x−a)ᵏ', 'Cakram, Cincin & Maclaurin'],
      ['ODE Orde 1 (Euler & Logistik)', 'yₙ₊₁ = yₙ + h · f(xₙ, yₙ)  ·  dP/dt = kP(1 − P/K)', 'Medan arah dy/dx = f(x, y)'],
      ['Distribusi Normal & Regresi Linier', 'Z = (x − μ)/σ  ·  m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²', 'Aturan empiris 68–95–99,7%'],
    ],
  },
  {
    id: 'eq-calculus-advanced',
    anchorId: 'eq-kalkulus-lanjut',
    domain: 'Matematika',
    title: 'Kalkulus Lanjut: Teknik Integrasi, Polar & Parametrik',
    summary: 'Metode substitusi-u, integrasi parsial (LIATE), integral tak wajar, luas koordinat polar, dan turunan parametrik.',
    topicId: 'integral-substitusi-parsial',
    headers: ['Metode Kalkulus Lanjut', 'Persamaan', 'Aplikasi / Syarat'],
    rows: [
      ['Integrasi Substitusi-u', '∫ₐᵇ f(g(x)) g′(x) dx = ∫_{g(a)}^{g(b)} f(u) du', 'Pilih u = fungsi dalam turunan'],
      ['Integrasi Parsial (aturan LIATE)', '∫ u dv = u · v − ∫ v du', 'Log, Invers, Aljabar, Trig, Eksponen'],
      ['Gradien & Kelajuan Kurva Parametrik', 'dy/dx = (dy/dt)/(dx/dt)  ·  |r′(t)| = √[(x′)² + (y′)²]', 'dx/dt ≠ 0'],
      ['Panjang Busur Parametrik', 'L = ∫ₐᵇ √[(dx/dt)² + (dy/dt)²] dt', 'Lintasan 2D mulus'],
      ['Luas Sektor Koordinat Polar', 'A = ½ ∫_{θ₁}^{θ₂} [r(θ)]² dθ', 'Mawar polar, kardioid, spiral'],
      ['Integral Tak Wajar (Improper)', '∫ₐ^∞ f(x) dx = lim_{b→∞} ∫ₐᵇ f(x) dx', 'Konvergen bila limit berhingga'],
      ['Diferensiasi Implisit (Aturan Rantai)', 'd/dx[F(x, y)] = 0  ⇒  dy/dx = −Fₓ(x, y) / Fᵧ(x, y)', 'Suku y wajib dikali dy/dx'],
      ['Garis Singgung Implisit & Pangkat Rasional', 'y − y₁ = (dy/dx)(x − x₁)  ·  d/dx(x^{m/n}) = (m/n) x^{m/n−1}', 'x²+y²=25 di (3,4) → 3x+4y=25'],
      ['Optimasi & Titik Kritis Industri', 'f′(x) = 0  ·  f″(c) < 0 Maks, f″(c) > 0 Min  ·  K(x) = R(x) − C(x)', 'Uji juga ujung selang [a, b] & titik singular'],
    ],
  },

  // =========================================================================
  // EKSPANSI KURIKULUM TEKNIK, KIMIA & FISIKA (20 TOPIK LANJUT)
  // =========================================================================
  {
    id: 'eq-mekanika-inersia-bejana',
    anchorId: 'eq-inersia-bejana',
    domain: 'Mekanika Teknik',
    title: 'Sentroid Penampang, Momen Inersia & Bejana Tekan Dinding Tipis',
    summary: 'Teorema sumbu sejajar penampang komposit (profil T/I), modulus penampang, dan analisis tegangan bejana tekan silindris/sferis.',
    topicId: 'momen-inersia-sentroid',
    headers: ['Konsep Mekanika Bahan', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Sentroid gabungan penampang', 'ȳ = Σ(Aᵢ · yᵢ) / ΣAᵢ  ·  x̄ = Σ(Aᵢ · xᵢ) / ΣAᵢ', 'mm atau m  (Aᵢ: luas bagian)'],
      ['Teorema Sumbu Sejajar (Steiner)', 'Iₓ = Σ(Īₓ,ᵢ + Aᵢ · dᵢ²)  ·  I_rect = (1/12) b h³', 'mm⁴ atau m⁴  (dᵢ = |yᵢ − ȳ|)'],
      ['Radius girasi & Modulus penampang', 'rₓ = √(Iₓ / A)  ·  S = Iₓ / c_maks', 'm  ·  m³  (σ_maks = M / S)'],
      ['Bejana silinder tipis (r/t ≥ 10)', 'σ_θ (hoop) = P·r / t  ·  σ_z (aksial) = P·r / (2t)', 'MPa  (P: tekanan dalam, t: tebal)'],
      ['Bejana bola berdinding tipis', 'σ_sferis = P·r / (2t)', 'MPa  (tegangan membran seragam)'],
      ['Tegangan gabungan torsi + tekan', 'σ_v = √(σ₁² − σ₁σ₂ + σ₂²)  ·  SF = σ_y / σ_v', 'MPa  (kriteria luluh von Mises)'],
    ],
  },
  {
    id: 'eq-mesin-getaran-sirip-elemen',
    anchorId: 'eq-mesin-lanjut',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin Lanjut: Getaran 1-DOF, Sirip Pendingin & Bantalan',
    summary: 'Frekuensi alami & isolasi getaran mesin, efisiensi konduksi–konveksi sirip radiator, umur lelah bantalan L₁₀, dan torsi baut.',
    topicId: 'getaran-mekanis-mesin',
    headers: ['Sistem Teknik Mesin', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Frekuensi alami & rasio redaman', 'ωₙ = √(k / m)  ·  ζ = c / (2√(k m))', 'rad/s  (fₙ = ωₙ / 2π Hz)'],
      ['Transmisibilitas isolator getaran', 'TR = √[(1 + (2ζr)²) / ((1 − r²)² + (2ζr)²)]', 'r = ω/ωₙ (isolasi efektif bila r > √2)'],
      ['Parameter & efisiensi sirip (fin)', 'm = √(h P / (k A_c))  ·  η_f = tanh(m L) / (m L)', 'Q̇_f = η_f h A_f (T_b − T_∞)'],
      ['Umur lelah bantalan gelinding (ISO 281)', 'L₁₀ = (C / P)^p × 10⁶ putaran  ·  L₁₀h = L₁₀ / (60·n)', 'jam  (p=3 ball, p=10/3 roller)'],
      ['Torsi pengencangan pratarik baut', 'T = K · d · Fᵢ  (K ≈ 0,20 baut baja kering)', 'N·m  (d: diameter nominal m)'],
    ],
  },
  {
    id: 'eq-industri-mrp-ergonomi-cpm',
    anchorId: 'eq-industri-lanjut',
    domain: 'Teknik Industri',
    title: 'Teknik Industri Lanjut: MRP/Kanban, Ergonomi NIOSH & CPM/PERT',
    summary: 'Manajemen persediaan stok pengaman & Kanban JIT, batas beban angkat ergonomis NIOSH RWL, dan penjadwalan lintasan kritis.',
    topicId: 'perencanaan-agregat-mrp',
    headers: ['Metode Teknik Industri', 'Persamaan', 'Satuan & Kriteria Keputusan'],
    rows: [
      ['Safety Stock & Reorder Point (ROP)', 'SS = z · σ_d √L  ·  ROP = d · L + SS', 'unit  (z = 1,645 untuk SL 95%)'],
      ['Kalkulasi jumlah kartu Kanban (JIT)', 'N_Kanban = ⌈d · L · (1 + α) / C⌉', 'kartu  (C: kapasitas kontainer)'],
      ['Batas beban angkat NIOSH (RWL & LI)', 'RWL = 23 · HM · VM · DM · AM · FM · CM  ·  LI = Load/RWL', 'kg  (aman jika LI ≤ 1,0)'],
      ['Waktu baku pengukuran kerja', 'W_baku = W_rata × RF × (1 + Allowance)', 'detik/unit  (RF: rating factor)'],
      ['Estimasi durasi & varians PERT', 'tₑ = (a + 4m + b) / 6  ·  σ = (b − a) / 6', 'hari  (Slack = LS − ES = 0 kritis)'],
    ],
  },
  {
    id: 'eq-sipil-hidrologi-pondasi-jalan',
    anchorId: 'eq-sipil-lanjut',
    domain: 'Teknik Sipil',
    title: 'Teknik Sipil Lanjut: Saluran Manning, Fondasi Terzaghi & Geometrik Jalan',
    summary: 'Hidrolika drainase saluran terbuka, kapasitas daya dukung fondasi dangkal Terzaghi, serta superelevasi dan jarak pandang tikungan.',
    topicId: 'pondasi-daya-dukung-terzaghi',
    headers: ['Perencanaan Sipil', 'Persamaan', 'Satuan SI & Kriteria'],
    rows: [
      ['Persamaan Manning & Bilangan Froude', 'v = (1/n) R_h^(2/3) S^(1/2)  ·  Fr = v / √(g y)', 'Fr < 1 subkritis, Fr > 1 superkritis'],
      ['Daya dukung ultimit Terzaghi (bujursangkar)', 'q_u = 1,3 c N_c + γ D_f N_q + 0,4 γ B N_γ', 'kPa  (q_izin = q_u / SF, SF = 3)'],
      ['Daya dukung fondasi menerus (strip)', 'q_u = c N_c + γ D_f N_q + 0,5 γ B N_γ', 'kPa  (Q_izin = q_izin · B · L)'],
      ['Jari-jari tikungan minimum jalan raya', 'R_min = V² / [127 (e_max + f_s)]', 'm  (V dalam km/jam, e superelevasi)'],
      ['Jarak pandang henti (SSD)', 'SSD = 0,278 V tₚ + V² / (254 f)', 'm  (tₚ ≈ 2,5 s waktu reaksi)'],
    ],
  },
  {
    id: 'eq-elektro-daya-pid-bode',
    anchorId: 'eq-elektro-lanjut',
    domain: 'Teknik Elektro',
    title: 'Teknik Elektro Lanjut: Koreksi Faktor Daya AC, Kendali PID & Filter Bode',
    summary: 'Segitiga daya kW–kVAR–kVA, ukuran kapasitor bank, kendali umpan balik PID, dan diagram Bode filter pasif RC.',
    topicId: 'daya-ac-faktor-daya',
    headers: ['Sistem Elektro & Kendali', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Segitiga daya AC & faktor daya', 'S = V·I = √(P² + Q²)  ·  P = S cos φ  ·  Q = S sin φ', 'S: VA, P: W, Q: VAR'],
      ['Kapasitas bank kapasitor koreksi PF', 'Q_C = P (tan φ₁ − tan φ₂)  ·  C = Q_C / (2π f V²)', 'VAR & Farad'],
      ['Algoritma pengendali PID waktu-kontinu', 'u(t) = Kₚ e(t) + Kᵢ ∫ e(τ)dτ + K_d (de/dt)', '%OS = exp(−πζ/√(1−ζ²)) × 100%'],
      ['Frekuensi potong −3 dB Filter RC', 'f_c = 1 / (2π R C)  ·  ω_c = 1 / (R C)', 'Hz  (roll-off ±20 dB/dekade)'],
      ['Respon magnitudo & fasa Low-Pass RC', '|H(f)|_dB = −10 log₁₀[1 + (f/f_c)²]  ·  φ = −arctan(f/f_c)', 'dB  ·  derajat (−45° pada f = f_c)'],
    ],
  },
  {
    id: 'eq-kimia-stoikiometri-koligatif-distilasi',
    anchorId: 'eq-kimia-lanjut',
    domain: 'Kimia',
    title: 'Kimia & Proses Lanjut: Stoikiometri, Koligatif, Arrhenius & Distilasi',
    summary: 'Perhitungan pereaksi pembatas & % hasil, efek ion van ’t Hoff, kinetika suhu Arrhenius, serta desain tray McCabe–Thiele.',
    topicId: 'stoikiometri-pereaksi-pembatas',
    headers: ['Konsep Kimia & Teknik Kimia', 'Persamaan', 'Satuan & Variabel'],
    rows: [
      ['Konversi mol & persen hasil reaksi', 'n = m / M_r  ·  % Yield = (m_aktual / m_teoretis) × 100%', 'mol, gram, %'],
      ['Titik didih & beku koligatif larutan', 'ΔT_b = K_b · m · i  ·  ΔT_f = K_f · m · i', '°C  (i = 1 + (n−1)α faktor van ’t Hoff)'],
      ['Tekanan osmotik larutan', 'π = M · R · T · i', 'atm atau kPa  (R = 0,08206 L·atm/mol·K)'],
      ['Persamaan Arrhenius dua suhu', 'ln(k₂ / k₁) = −(Eₐ / R)(1/T₂ − 1/T₁)', 'Eₐ: J/mol, R = 8,3145 J/(mol·K)'],
      ['VLE & Garis Operasi McCabe–Thiele', 'y* = αx / [1 + (α − 1)x]  ·  y_{n+1} = [R/(R+1)]xₙ + x_D/(R+1)', 'α: volatilitas relatif, R: refluks'],
      ['Bilangan Avogadro & Volume Gas STP', 'N = n · N_A (6,022×10²³ mol⁻¹)  ·  V_STP = n × 22,4 L', '0 °C & 1 atm (1 mol gas = 22,4 L)'],
      ['Analisis Gravimetri (Endapan & Volatilisasi)', '% Analit = (m_endapan · FG / m_sampel) × 100%  ·  FG = (a/b)(M_r A / M_r E)', 'Neraca 0,0001 g hingga m₁ ≈ m₂'],
    ],
  },
  {
    id: 'eq-fisika-induksi-gravitasi',
    anchorId: 'eq-fisika-lanjut',
    domain: 'Fisika',
    title: 'Fisika Lanjut: Induksi Faraday, Transformator & Mekanika Orbit Kepler',
    summary: 'GGL induksi fluks magnetik, transformator step-up/down ideal, kecepatan orbit satelit, kecepatan lepas, dan Hukum III Kepler.',
    topicId: 'induksi-faraday-transformator',
    headers: ['Hukum Fisika Lanjut', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Hukum Induksi Faraday & Lenz', 'ε = −N (dΦ_B / dt)  ·  Φ_B = B · A · cos θ', 'V  (B dalam Tesla, Φ_B dalam Weber)'],
      ['Persamaan Transformator Ideal AC', 'V_s / V_p = N_s / N_p = I_p / I_s  ·  P_s = η P_p', 'Step-Up (N_s > N_p), Step-Down (N_s < N_p)'],
      ['Kecepatan orbit melingkar satelit', 'v_orb = √(G M / r)', 'm/s  (r = R_planet + ketinggian h)'],
      ['Kecepatan lepas (Escape Velocity)', 'v_esc = √(2 G M / r) = √2 · v_orb', 'm/s  (Bumi ≈ 11,19 km/s)'],
      ['Hukum III Kepler (Periode Orbit)', 'T² = (4π² / (G M)) r³  ·  E_tot = −G M m / (2r)', 's  ·  J (orbit terikat E_tot < 0)'],
    ],
  },
  {
    id: 'eq-mesin-fatik-pompa-refrigerasi',
    anchorId: 'eq-mesin-fluida-termal',
    domain: 'Teknik Mesin',
    title: 'Teknik Mesin Terapan: Fatik S–N/Goodman, Pompa H–Q & Refrigerasi',
    summary: 'Kriteria kelelahan Goodman–Soderberg, titik kerja pompa sentrifugal & daya hidrolik, serta siklus pendinginan kompresi uap COP.',
    topicId: 'pompa-sentrifugal-hq',
    headers: ['Konsep Mesin Terapan', 'Persamaan', 'Satuan SI & Variabel'],
    rows: [
      ['Kriteria kelelahan Goodman & Soderberg', '1/n_f = σ_a/S_e + σ_m/S_ut  ·  1/n_s = σ_a/S_e + σ_m/S_y', 'MPa  (S_e ≈ 0,5 S_ut baja)'],
      ['Kurva Pompa & Daya Poros', 'H_p(Q) = H₀ − k_p Q²  ·  P_poros = ρ g Q H / η', 'W atau kW  (Q dalam m³/s)'],
      ['Cek Kavitasi NPSH Pompa', 'NPSH_a = (P_atm − P_v)/(ρg) ± z_s − h_f  >  NPSH_r', 'm kolom fluida'],
      ['Coefficient of Performance (COP)', 'COP_R = q_L / w_in = (h₁ − h₄)/(h₂ − h₁)  ·  COP_HP = COP_R + 1', 'tak berdimensi (1 TR = 3,517 kW)'],
    ],
  },
  {
    id: 'eq-sipil-industri-elektro-2',
    anchorId: 'eq-rekayasa-sistem-2',
    domain: 'Teknik Industri',
    title: 'Rekayasa Lanjut: Rembesan Flow Net, Line Balancing & Motor Induksi',
    summary: 'Debit rembesan bendungan Darcy, efisiensi lini perakitan Takt Time, serta kurva torsi–slip motor induksi 3-fasa.',
    topicId: 'penyeimbangan-lini-perakitan',
    headers: ['Sistem Rekayasa', 'Persamaan', 'Satuan & Kriteria'],
    rows: [
      ['Debit rembesan bendungan (Flow Net)', 'q = k · ΔH · (N_f / N_d)  ·  SF_piping = i_c / i_exit', 'm³/(s·m)  (i_c ≈ 1,0 pasir)'],
      ['Takt Time & Line Balancing', 'T_takt = T_tersedia / D  ·  η_lini = Σtᵢ / (K · T_bottleneck)', 'detik/unit  (target η ≥ 80%)'],
      ['Kecepatan sinkron & slip motor 3-fasa', 'n_s = 120 f / P  ·  s = (n_s − n_r) / n_s', 'rpm  (P jumlah kutub)'],
      ['Daya mekanik poros motor induksi', 'P_mech = T_L · ω_r = T_L · (2π n_r / 60)', 'W atau kW'],
    ],
  },
  {
    id: 'eq-kimia-absorpsi-fasa',
    anchorId: 'eq-kimia-fasa-absorpsi',
    domain: 'Kimia',
    title: 'Proses & Termodinamika Fasa: Absorpsi Packed Tower & Diagram P–T',
    summary: 'Desain tinggi kolom absorpsi gas–cair HTU–NTU dan hubungan Clausius–Clapeyron batas fasa P–T.',
    topicId: 'absorpsi-gas-packed-tower',
    headers: ['Konsep Kimia & Proses', 'Persamaan', 'Satuan & Variabel'],
    rows: [
      ['Faktor absorpsi & tinggi menara packed', 'A = L / (m G)  ·  Z = H_OG · N_OG', 'm  (A > 1 operasi efektif)'],
      ['Kremser N_OG (kesetimbangan linear)', 'N_OG = ln[(y₁/y₂)(1 − 1/A) + 1/A] / (1 − 1/A)', 'unit transfer gas (untuk x₂ = 0)'],
      ['Persamaan Clausius–Clapeyron', 'dP / dT = ΔH / (T ΔV)  ·  ln(P₂/P₁) = −(ΔH_vap/R)(1/T₂ − 1/T₁)', 'atm / K'],
    ],
  },
  {
    id: 'eq-fisika-math-nuklir-fourier-uji',
    anchorId: 'eq-fisika-math-lanjut',
    domain: 'Matematika',
    title: 'Fisika Modern, Gelombang Berdiri, Deret Fourier & Uji Hipotesis',
    summary: 'Peluruhan radioaktif t_½, resonansi tali & pipa organa, ekspansi harmonik Fourier, dan uji-Z daya statistik.',
    topicId: 'deret-fourier-harmonik',
    headers: ['Konsep Sains & Matematika', 'Persamaan', 'Satuan & Keterangan'],
    rows: [
      ['Peluruhan radioaktif & waktu paruh', 'N(t) = N₀ e^(−λt) = N₀ (½)^(t/t_½)  ·  t_½ = ln(2)/λ', 'Aktivitas A(t) = λ N(t) (Bq)'],
      ['Gelombang berdiri tali / pipa organa', 'Terbuka/Tali: f_n = nv/(2L)  ·  Tertutup: f_n = (2k−1)v/(4L)', 'Hz  (v: cepat rambat m/s)'],
      ['Deret Fourier fungsi periodik 2π', 'f(x) = a₀/2 + Σ[aₙ cos(nx) + bₙ sin(nx)]', 'Gelombang kotak: bₙ = 4A/(nπ), n ganjil'],
      ['Uji-Z satu sampel & daya statistik', 'Z = (x̄ − μ₀) / (σ / √n)  ·  Power = 1 − β', 'Tolak H₀ jika p-value < α'],
    ],
  },
  {
    id: 'eq-math-sma-kuliah-lanjut',
    anchorId: 'eq-matematika-sma-kuliah',
    domain: 'Matematika',
    title: 'Matematika SMA–Kuliah: Polinomial, Kompleks, Multivariabel, Laplace & Eigen',
    summary: 'Teorema Sisa Horner, bentuk polar/Euler bilangan kompleks, gradien ∇f, Transformasi Laplace orde-2, Simpson 1/3, nilai eigen,cross product 3D, dan Teorema Bayes.',
    topicId: 'aljabar-linear-eigen',
    headers: ['Topik SMA–Kuliah', 'Persamaan Inti', 'Catatan & Keterangan'],
    rows: [
      ['Polinomial & Teorema Sisa', 'P(x) = (x − x₀)Q(x) + P(x₀)', 'P(x₀) = 0 ⇔ (x − x₀) faktor tepat'],
      ['Bilangan Kompleks & De Moivre', 'z = r e^(iθ) = r(cos θ + i sin θ)  ·  zⁿ = rⁿ∠nθ', '|z| = √(a² + b²), i² = −1'],
      ['Multivariabel & Vektor Gradien', '∇f = ⟨∂f/∂x, ∂f/∂y⟩  ·  D_û f = ∇f · û', '∇f tegak lurus kurva kontur'],
      ['Transformasi Laplace Sistem Orde-2', 'G(s) = ωₙ² / (s² + 2ζωₙs + ωₙ²)  ·  t_s ≈ 4/(ζωₙ)', 'ζ < 1 underdamped, ζ = 1 kritis'],
      ['Integrasi Numerik Trapesium & Simpson', 'Trap O(h²): (h/2)[y₀+2Σyᵢ+yₙ]  ·  Simp O(h⁴): (h/3)[y₀+4Σy_g+2Σy_p+yₙ]', 'n wajib genap untuk Simpson 1/3'],
      ['Nilai Eigen & Vektor Eigen 2×2', 'A v = λ v  ·  λ² − tr(A)λ + det(A) = 0', 'tr(A) = λ₁+λ₂, det(A) = λ₁·λ₂'],
      ['Vektor Ruang 3D & Jarak ke Bidang', '‖u × v‖ = ‖u‖‖v‖ sin θ  ·  d = |Ax₀+By₀+Cz₀−D|/√(A²+B²+C²)', 'u × v vektor normal bidang'],
      ['Teorema Bayes & Peluang Bersyarat', 'P(A|B) = [P(B|A)·P(A)] / [P(B|A)P(A) + P(B|A′)P(A′)]', 'Memperbarui prior menjadi posterior'],
    ],
  },
  {
    id: 'eq-perancangan-teknik-mesin',
    anchorId: 'eq-desain-teknik-mesin',
    domain: 'Teknik Mesin',
    title: 'Perancangan Teknik Mesin: Poros ASME, Bantalan ISO 281, V-Belt, Las, Pegas & Bejana Tekan',
    summary: 'Rumus standar perancangan elemen mesin (Shigley, ASME B106/VIII, ISO 281, AWS D1.1, dan AGMA/Lewis).',
    topicId: 'desain-poros-asme',
    headers: ['Elemen & Standar Desain', 'Persamaan Perancangan', 'Satuan SI & Kriteria Aman'],
    rows: [
      ['Poros Transmisi Lentur–Torsi (ASME)', 'σ_vm = √(σ_b² + 3τ²)  ·  d_min = [(32·SF·M_eq)/(π·S_e)]^(1/3)', 'M, T (N·m), S_e (Pa), pilih Ø standar'],
      ['Umur Bantalan Gelinding (ISO 281)', 'P = X·F_r + Y·F_a  ·  L₁₀ = (C / P)^p × 10⁶ putaran', 'p = 3 (ball), p = 10/3 (roller), L₁₀h = L₁₀/(60n)'],
      ['Transmisi Sabuk-V (V-Belt)', 'T₁/T₂ = exp(μθ₁ / sin(β/2))  ·  L_p = 2C + π(D₁+D₂)/2 + (D₂−D₁)²/(4C)', 'β ≈ 34°–38°, θ₁ ≥ 120°'],
      ['Sambungan Las Fillet (AWS D1.1)', 'a = 0,707 h  ·  τ′ = F/A_w  ·  τ_R = √[τ″_x² + (τ′ + τ″_y)²]', 'Izin E70xx: 0,30 F_EXX = 144,6 MPa'],
      ['Kopling & Rem (Uniform Wear)', 'T = n · μ · Fₐ · (rₒ + rᵢ)/2  ·  p_maks = Fₐ / [2π rᵢ(rₒ − rᵢ)]', 'r_f = (rₒ + rᵢ)/2 (tekanan maks di rᵢ)'],
      ['Pegas Heliks Tekan (Faktor Wahl)', 'K_w = (4C−1)/(4C−4) + 0,615/C  ·  τ = K_w·8FD/(πd³)  ·  k = Gd⁴/(8D³N_a)', 'Ideal C = D/d ∈ [4, 12], L₀/D ≤ 4'],
      ['Roda Gigi Lurus (Lewis & Barth)', 'd₁ = m·z₁  ·  σ_b = F_t / (b · m · Y · K_v)  ·  K_v = 6,1/(6,1+v)', 'b (mm), m (mm), F_t (N)'],
      ['Bejana Tekan (ASME VIII Div. 1)', 't_shell = P·R/(S·E − 0,6P) + CA  ·  t_head = P·Dᵢ/(2S·E − 0,2P) + CA', 'E ∈ [0,70; 1,00], CA toleransi korosi (mm)'],
    ],
  },
];


