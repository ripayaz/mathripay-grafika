import type { TopicEnrichment } from './topicEnrichmentsMath.ts';

export const EXPANDED2_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'kurva-sn-fatik': {
    deepNotes: [
      'Baja karbon dan baja paduan memperlihatkan sudut tekuk datar pada kurva S–N sekitar 10⁶ siklus yang disebut batas ketahanan fatik (endurance limit S_e): selama tegangan bolak-balik di bawah S_e, komponen tidak pernah mengalami patah lelah. Sebaliknya, paduan aluminium tidak memiliki batas S_e sejati sehingga dirancang berdasar kekuatan fatik pada 5×10⁸ siklus.',
      'Kekasaran permukaan, konsentrasi tegangan pada alur pasak/takik (K_f), ukuran penampang, serta suhu kerja mereduksi nilai S_e laboratorium S_e′ melalui faktor modifikasi Marin.'
    ],
    variables: [
      { sym: 'σ_a, σ_m', desc: 'Tegangan amplitudo bolak-balik dan tegangan rata-rata siklus (MPa)' },
      { sym: 'S_e, S_ut', desc: 'Batas ketahanan fatik dan kekuatan tarik maksimum material (MPa)' },
      { sym: 'n_f', desc: 'Faktor keamanan desain terhadap kegagalan lelah (kriteria Goodman)' },
    ],
    applications: [
      'Perancangan poros transmisi berputar, batang penghubung mesin (connecting rod), dan suspensi kendaraan.',
      'Analisis umur lelah sayap pesawat dan bejana bertekanan siklus berulang.',
    ],
    commonPitfall:
      'Menggunakan faktor keamanan statis (σ_maks < S_y) pada beban berputar bolak-balik; retak fatik dapat merambat fatal meski tegangan puncak masih di bawah batas luluh.',
    secondExample: {
      problem:
        'Sebuah poros baja memiliki kekuatan tarik S_ut = 600 MPa dan batas tahan fatik terkorisi S_e = 250 MPa. Poros menerima tegangan amplitudo σ_a = 100 MPa serta tegangan rata-rata tarik σ_m = 120 MPa. Hitung faktor keamanan fatik Goodman n_f.',
      given: 'S_ut = 600 MPa, S_e = 250 MPa, σ_a = 100 MPa, σ_m = 120 MPa',
      steps: [
        'Gunakan kriteria garis Goodman: 1 / n_f = (σ_a / S_e) + (σ_m / S_ut).',
        '1 / n_f = (100 / 250) + (120 / 600) = 0,40 + 0,20 = 0,60.',
        'n_f = 1 / 0,60 ≈ 1,67.',
      ],
      answer: 'Faktor keamanan desain fatik Goodman sebesar n_f ≈ 1,67 (aman untuk target SF ≥ 1,5)',
    },
  },
  'pompa-sentrifugal-hq': {
    deepNotes: [
      'Hukum Afinitas Pompa Sentrifugal menyatakan bahwa untuk diameter impeler konstan, debit Q sebanding putaran N, head H sebanding N², dan daya poros P sebanding N³. Karenanya menurunkan kecepatan pompa lewat VFD 20% dapat menghemat konsumsi listrik hingga hampir 50%.',
      'Kavitasi terjadi apabila tekanan lokal di mata isap impeler turun di bawah tekanan uap jenuh fluida; gelembung uap meletup keras di sisi tekan sehingga mengikis logam impeler (pitting).'
    ],
    variables: [
      { sym: 'H₀, H_op', desc: 'Head penutupan katup (shutoff) dan head pada titik kerja (m)' },
      { sym: 'Q_op', desc: 'Debit aliran titik kerja perpotongan kurva pompa & sistem (m³/jam)' },
      { sym: 'NPSH_a, NPSH_r', desc: 'Net Positive Suction Head tersedia di sistem vs syarat pompa (m)' },
    ],
    applications: [
      'Jaringan pipa distribusi PDAM, pompa umpan ketel uap (boiler feedwater), dan pompa proses kilang kimia.',
      'Sistem irigasi bertekanan dan penanggulangan banjir perkotaan.',
    ],
    commonPitfall:
      'Memilih pompa hanya dari head shutoff maksimum dan debit maksimum tanpa memplot perpotongan kurva H–Q dengan kurva friksi pipa aktual.',
    secondExample: {
      problem:
        'Sebuah pompa air sentrifugal bekerja pada titik kerja debit Q = 72 m³/jam (0,02 m³/s) dan head H = 30 m dengan efisiensi pompa η = 75% (ρ = 1.000 kg/m³, g = 9,8 m/s²). Hitung daya hidrolik fluida dan daya poros penggerak motor yang diperlukan.',
      given: 'Q = 0,02 m³/s, H = 30 m, η = 0,75, ρ = 1.000 kg/m³, g = 9,8 m/s²',
      steps: [
        'Hitung daya hidrolik air: P_hyd = ρ · g · Q · H = 1.000 × 9,8 × 0,02 × 30 = 5.880 W = 5,88 kW.',
        'Bagi dengan efisiensi pompa untuk memperoleh daya poros: P_shaft = P_hyd / η = 5,88 / 0,75 = 7,84 kW.',
      ],
      answer: 'Daya hidrolik 5,88 kW dan daya poros motor penggerak minimal 7,84 kW',
    },
  },
  'siklus-refrigerasi-cop': {
    deepNotes: [
      'Berbeda dengan mesin kalor yang efisiensinya selalu kurang dari 1 (η < 100%), mesin pendingin dan pompa kalor umumnya memiliki COP di atas 2 hingga 5 karena energi listrik kompresor hanya bertugas "memompa" panas yang sudah ada di lingkungan, bukan menciptakannya dari nol.',
      'Pada kondisi operasi sama, berlaku hubungan termodinamika COP_HP = COP_R + 1.'
    ],
    variables: [
      { sym: 'h₁, h₂, h₃, h₄', desc: 'Entalpi spesifik refrigeran di 4 titik siklus P–h (kJ/kg)' },
      { sym: 'COP_R, COP_HP', desc: 'Koefisien kinerja pendingin (evaporator) dan pemanas (kondensor)' },
      { sym: 'TR', desc: 'Ton Refrigerasi (1 TR = 3,517 kW laju pendinginan)' },
    ],
    applications: [
      'Perancangan sistem HVAC gedung bertingkat, chiller industri, dan rantai dingin pangan (cold storage).',
      'Pompa kalor pemanas air komersial berdaya hemat.',
    ],
    commonPitfall:
      'Menyamakan COP dengan efisiensi termal (< 100%) atau mengira penurunan suhu evaporator gratis tanpa penalti melonjaknya kerja kompresor.',
    secondExample: {
      problem:
        'Sebuah sistem AC komersial menyerap kalor Q̇_L = 14,0 kW dari ruangan dan mengonsumsi daya kompresor listrik Ẇ_in = 3,5 kW. Hitung nilai COP pendinginan serta total kalor Q̇_H yang dibuang ke udara luar melalui kondensor.',
      given: 'Q̇_L = 14,0 kW, Ẇ_in = 3,5 kW',
      steps: [
        'Hitung Coefficient of Performance pendinginan: COP_R = Q̇_L / Ẇ_in = 14,0 / 3,5 = 4,0.',
        'Dari Hukum I Termodinamika kekekalan energi siklus: Q̇_H = Q̇_L + Ẇ_in = 14,0 + 3,5 = 17,5 kW.',
      ],
      answer: 'COP pendinginan sebesar 4,0 dan kalor yang dilepas kondensor ke luar adalah 17,5 kW',
    },
  },
  'rembesan-aliran-tanah': {
    deepNotes: [
      'Dalam jaring aliran (flow net) tanah isotropik, garis aliran dan garis ekipotensial selalu berpotongan saling tegak lurus membentuk petak bujursangkar lengkung (curvilinear squares).',
      'Selain debit rembesan dan bahaya piping di hilir, distribusi tekanan pori sepanjang dasar bendungan menghasilkan gaya angkat (uplift pressure) yang mengurangi berat efektif bendungan gravitasi terhadap guling dan geser.'
    ],
    variables: [
      { sym: 'k', desc: 'Koefisien permeabilitas hidrolik tanah (m/s)' },
      { sym: 'ΔH', desc: 'Selisih tinggi muka air hulu dan hilir bendungan (m)' },
      { sym: 'N_f, N_d', desc: 'Jumlah saluran aliran dan jumlah penurunan ekipotensial pada flow net' },
    ],
    applications: [
      'Perancangan bendungan beton, bendungan urugan tanah, tanggul sungai, dan dinding penahan galian dalam (cofferdam).',
      'Penentuan kedalaman turap baja (sheet pile) pencegah erosi buluh.',
    ],
    commonPitfall:
      'Mengabaikan bahaya piping hanya karena debit rembesan q terlihat kecil; gradien hidrolik lokal i_exit yang tinggi di ujung hilir tetap dapat mengangkat butir tanah pasir.',
    secondExample: {
      problem:
        'Rembesan di bawah bendungan beton menahan beda tinggi air ΔH = 6,0 m di atas tanah pasir halus berkekerasan hidrolik k = 2,0 × 10⁻⁵ m/s. Dari gambar flow net diperoleh N_f = 4 saluran aliran dan N_d = 12 penurunan potensial. Hitung debit rembesan per meter lebar bendungan dalam satuan m³/hari·m.',
      given: 'k = 2,0 × 10⁻⁵ m/s, ΔH = 6,0 m, N_f = 4, N_d = 12',
      steps: [
        'Hitung debit rembesan dalam detik: q = k · ΔH · (N_f / N_d) = (2,0×10⁻⁵) × 6,0 × (4 / 12).',
        'q = 1,2×10⁻⁴ × (1/3) = 4,0 × 10⁻⁵ m³/(s·m).',
        'Konversi ke harian (× 86.400 s/hari): q_harian = 4,0×10⁻⁵ × 86.400 = 3,456 m³/(hari·m).',
      ],
      answer: 'Debit rembesan di bawah bendungan adalah 3,46 m³ per hari untuk setiap 1 meter lebar bendungan',
    },
  },
  'penyeimbangan-lini-perakitan': {
    deepNotes: [
      'Jumlah stasiun kerja minimum teoretis N_min = ⌈Σtᵢ / Takt Time⌉ merupakan batas bawah matematis; dalam praktik perakitan, hubungan ketergantungan (precedence diagram) antar tugas sering membutuhkan 1 stasiun tambahan atau penggabungan tugas ulang.',
      'Waktu siklus aktual lini (T_c = waktu stasiun terlama / bottleneck) tidak pernah boleh melebihi Takt Time agar pabrik tidak tertinggal dari jadwal permintaan.'
    ],
    variables: [
      { sym: 'T_takt', desc: 'Waktu maksimum per unit agar target produksi shift tercapai (detik/unit)' },
      { sym: 'Σtᵢ', desc: 'Total waktu kerja seluruh elemen perakitan satu produk (detik)' },
      { sym: 'η_lini', desc: 'Efisiensi keseimbangan lini = Σtᵢ / (K × T_bottleneck) (%)' },
    ],
    applications: [
      'Lini perakitan akhir otomotif, elektronika konsumen, garmen, dan pengemasan makanan.',
      'Penerapan prinsip Lean Manufacturing dan penjadwalan produksi Heijunka.',
    ],
    commonPitfall:
      'Menyamakan waktu siklus stasiun rata-rata dengan output lini; kecepatan lini selalu dikunci oleh stasiun paling lambat (bottleneck), bukan rata-rata stasiun.',
    secondExample: {
      problem:
        'Sebuah lini perakitan beroperasi 450 menit efektif per shift untuk mengejar target produksi 300 unit/shift. Total waktu seluruh elemen kerja adalah Σtᵢ = 315 detik/unit. Hitung Takt Time dan jumlah stasiun kerja minimum teoretis.',
      given: 'T_tersedia = 450 × 60 = 27.000 detik, Target D = 300 unit, Σtᵢ = 315 detik',
      steps: [
        'Hitung Takt Time: T_takt = 27.000 / 300 = 90 detik/unit.',
        'Hitung stasiun kerja minimum teoretis: N_min = ⌈Σtᵢ / T_takt⌉ = ⌈315 / 90⌉ = ⌈3,5⌉ = 4 stasiun kerja.',
        'Jika tercapai waktu bottleneck pas 90 detik di 4 stasiun: η_lini = 315 / (4 × 90) = 315 / 360 = 87,5%.',
      ],
      answer: 'Takt Time = 90 detik/unit dan diperlukan minimal 4 stasiun kerja (efisiensi potensial 87,5%)',
    },
  },
  'motor-induksi-torsi-slip': {
    deepNotes: [
      'Pada slip kecil dekat operasi normal (1%–5%), torsi motor induksi berbanding hampir lurus dengan slip (T ∝ s) dan berbanding kuadrat dengan tegangan pasokan (T ∝ V²). Artinya, drop tegangan jala-jala 10% dapat menurunkan kemampuan torsi motor sebesar 19%.',
      'Slip puncak (breakdown slip) terjadi saat R₂′/s = √(R₁² + X_eq²); menariknya, nilai torsi maksimum T_maks sendiri tidak tergantung pada besar R₂′, melainkan hanya bergantung pada tegangan dan reaktansi bocor.'
    ],
    variables: [
      { sym: 'n_s, n_r', desc: 'Kecepatan medan putar sinkron stator dan putaran aktual rotor (rpm)' },
      { sym: 's', desc: 'Slip relatif motor = (n_s − n_r) / n_s' },
      { sym: 'T_maks', desc: 'Torsi breakdown maksimum sebelum motor terhenti (N·m)' },
    ],
    applications: [
      'Penggerak pompa sentrifugal, kipas HVAC, konveyor pabrik, kompresor, dan traksi kereta listrik.',
      'Pengaturan kecepatan variabel menggunakan Variable Frequency Drive (VFD).',
    ],
    commonPitfall:
      'Mengira rotor motor induksi dapat berputar menyamai kecepatan sinkron (s = 0); jika s = 0, tidak ada pemotongan fluks di batang rotor sehingga torsi elektromagnetik hilang menjadi nol.',
    secondExample: {
      problem:
        'Motor induksi 3-fasa 4-kutub disuplai jaringan 50 Hz dan berputar pada beban penuh dengan kecepatan poros n_r = 1.440 rpm. Hitung kecepatan sinkron n_s serta persentase slip rotor motor.',
      given: 'f = 50 Hz, P = 4 kutub, n_r = 1.440 rpm',
      steps: [
        'Hitung kecepatan sinkron medan putar: n_s = (120 × f) / P = (120 × 50) / 4 = 1.500 rpm.',
        'Hitung slip operasi: s = (n_s − n_r) / n_s = (1.500 − 1.440) / 1.500 = 60 / 1.500 = 0,04.',
        'Nyatakan dalam persen: %slip = 0,04 × 100% = 4,0%.',
      ],
      answer: 'Kecepatan sinkron 1.500 rpm dan slip beban penuh sebesar 4,0%',
    },
  },
  'absorpsi-gas-packed-tower': {
    deepNotes: [
      'Garis operasi proses absorpsi selalu terletak di atas kurva kesetimbangan pada diagram x–y karena gaya dorong perpindahan massa menuntut konsentrasi gas y lebih tinggi daripada tekanan uap kesetimbangan cairan y* = mx.',
      'Jika laju pelarut cair diturunkan hingga rasio L/G menyentuh garis kesetimbangan di dasar kolom, terjadi titik jepit (pinch point) dengan gaya dorong nol sehingga tinggi packing menuntut nilai tak berhingga.'
    ],
    variables: [
      { sym: 'L/G', desc: 'Rasio laju alir molar pelarut cair terhadap aliran gas pembawa' },
      { sym: 'A = L/(mG)', desc: 'Faktor absorpsi (desain ekonomis lazimnya A ≈ 1,2 – 2,0)' },
      { sym: 'Z = H_OG · N_OG', desc: 'Tinggi total isian menara (m) dari tinggi unit × jumlah unit transfer' },
    ],
    applications: [
      'Penyerapan gas asam CO₂/H₂S (sweetening) di industri gas alam dan penangkapan emisi SO₂ cerobong pembangkit.',
      'Recovery uap pelarut amonia atau aseton di pabrik kimia.',
    ],
    commonPitfall:
      'Menggunakan faktor absorpsi A < 1 saat merancang penyerapan tinggi (> 95%); secara termodinamika kurva kesetimbangan membentur garis operasi sebelum target pemisahan tercapai.',
    secondExample: {
      problem:
        'Menara packed tower menyerap polutan gas dengan Tinggi Unit Transfer keseluruhan H_OG = 0,60 m dan hasil perhitungan persamaan Colburn memberikan N_OG = 4,5 unit transfer. Hitung tinggi total hamparan packing Z serta cek bila diberi margin keamanan 15%.',
      given: 'H_OG = 0,60 m, N_OG = 4,5, margin = 15%',
      steps: [
        'Hitung tinggi packing teoretis: Z = H_OG · N_OG = 0,60 × 4,5 = 2,70 m.',
        'Tambahkan margin desain 15% untuk ketidakseragaman pembasahan: Z_desain = 2,70 × 1,15 = 3,105 m ≈ 3,1 m.',
      ],
      answer: 'Tinggi packing teoretis Z = 2,70 m (atau ~3,1 m dengan margin desain 15%)',
    },
  },
  'peluruhan-radioaktif-nuklir': {
    deepNotes: [
      'Setelah n kali waktu paruh berlalu, fraksi inti aktif yang tersisa tepat sebesar (1/2)^n dan fraksi yang telah meluruh menjadi inti anak adalah 1 − (1/2)^n.',
      'Dalam penanggalan arkeologi Karbon-14, perbandingan ¹⁴C/¹²C di organisme hidup dipertahankan konstan oleh atmosfer dan langsung menyusut eksponensial setelah organisme mati (t_½ = 5.730 tahun, efektif hingga ~50.000 tahun).'
    ],
    variables: [
      { sym: 'N₀, N(t)', desc: 'Jumlah inti atau massa radioaktif awal dan setelah waktu t' },
      { sym: 't_½', desc: 'Waktu paruh peluruhan isotop hingga tersisa 50%' },
      { sym: 'λ = ln 2 / t_½', desc: 'Konstanta peluruhan khas setiap nuklida radioaktif' },
    ],
    applications: [
      'Penanggalan umur fosil organik dan artefak purbakala menggunakan Karbon-14 serta batuan geologi via U-238.',
      'Kedokteran nuklir diagnostik PET/SPECT dan sterilisasi radiasi industri.',
    ],
    commonPitfall:
      'Mengira setelah dua kali waktu paruh (2 t_½) seluruh zat radioaktif habis (0%); kenyataannya yang tersisa adalah (1/2)² = 25% dari jumlah awal.',
    secondExample: {
      problem:
        'Sampel kayu kuno hasil ekskavasi arkeologi diukur hanya menyisakan 25% kadar Karbon-14 dibandingkan kayu pohon hidup saat ini (t_½ ¹⁴C = 5.730 tahun). Perkirakan umur sampel kayu tersebut.',
      given: 'N(t) / N₀ = 25% = 1/4, t_½ = 5.730 tahun',
      steps: [
        'Tuliskan rasio sisa: N(t) / N₀ = (1/2)^(t / t_½) = 1/4 = (1/2)².',
        'Samakan pangkat: t / t_½ = 2.',
        'Hitung umur sampel: t = 2 × 5.730 = 11.460 tahun.',
      ],
      answer: 'Sampel kayu kuno tersebut berumur sekitar 11.460 tahun',
    },
  },
  'gelombang-berdiri-akustik': {
    deepNotes: [
      'Pada instrumen dawai (gitar, biola, piano), cepat rambat gelombang sepanjang tali mengikuti rumus Melde v = √(F / μ) sehingga menaikkan tegangan tali F meninggikan nada frekuensi dasarnya.',
      'Pipa organa tertutup selalu memiliki simpul (tekanan maksimum, simpangan partikel nol) di ujung tertutup dan perut di ujung terbuka; karena syarat batas asimetris ini hanya gelombang dengan kelipatan ganjil λ/4 yang dapat beresonansi.'
    ],
    variables: [
      { sym: 'L', desc: 'Panjang tali atau kolom udara bergetar (m)' },
      { sym: 'n', desc: 'Bilangan harmonik (n=1 nada dasar, n=2 nada atas pertama pada tali/pipa terbuka)' },
      { sym: 'v', desc: 'Cepat rambat gelombang pada tali atau bunyi di udara (~340 m/s)' },
    ],
    applications: [
      'Desain akustik alat musik dawai & tiup serta peredam resonansi pipa knalpot/kompresor.',
      'Pengukuran cepat rambat bunyi di laboratorium tabung resonansi.',
    ],
    commonPitfall:
      'Tertukar menentukan nada atas ke-1 pada pipa organa tertutup: harmonik berurutan yang muncul adalah n = 1 (dasar), n = 3 (nada atas 1), dan n = 5 (nada atas 2), bukan n = 2.',
    secondExample: {
      problem:
        'Sebuah pipa organa tertutup salah satu ujungnya memiliki panjang kolom udara L = 0,85 m di udara dengan cepat rambat bunyi v = 340 m/s. Hitung frekuensi nada dasar (f₁) dan frekuensi nada atas pertama pipa tersebut.',
      given: 'L = 0,85 m, v = 340 m/s, pipa organa tertutup',
      steps: [
        'Frekuensi nada dasar pipa tertutup (harmonik ke-1, L = λ/4): f₁ = v / (4L) = 340 / (4 × 0,85) = 340 / 3,4 = 100 Hz.',
        'Pipa tertutup hanya menghasilkan harmonik ganjil (1, 3, 5, ...), sehingga nada atas pertama adalah harmonik ke-3: f₃ = 3 × f₁ = 3 × 100 = 300 Hz.',
      ],
      answer: 'Nada dasar f₁ = 100 Hz dan nada atas pertama f₃ = 300 Hz',
    },
  },
  'diagram-fasa-pt': {
    deepNotes: [
      'Menurut Persamaan Clausius–Clapeyron dP/dT = ΔH/(TΔV), kemiringan batas fasa padat–cair air bernilai negatif karena volume jenis es lebih besar dari air cair (ΔV < 0 saat es mencair)—sifat anomali langka yang menjaga ikan hidup di bawah lapisan es danau.',
      'Di atas suhu dan tekanan kritis (T_c, P_c), batas fasa cair dan gas lenyap membentuk Fluida Superkritis dengan kerapatan mirip cairan namun daya difusi mirip gas.'
    ],
    variables: [
      { sym: 'T_tripel, P_tripel', desc: 'Koordinat unik kesetimbangan tiga wujud padat–cair–gas sekaligus' },
      { sym: 'T_kritis, P_kritis', desc: 'Batas akhir kurva uap jenuh tempat terbentuknya fluida superkritis' },
    ],
    applications: [
      'Proses pengeringan beku (freeze-drying) farmasi & kopi instan di bawah tekanan titik tripel air.',
      'Ekstraksi minyak atsiri dan dekafeinasi memakai CO₂ superkritis yang ramah lingkungan.',
    ],
    commonPitfall:
      'Mengira es kering (CO₂ padat) akan mencair menjadi genangan cairan di atas meja pada tekanan 1 atm; karena P_tripel CO₂ = 5,11 atm (> 1 atm), CO₂ langsung menyublim dari padat ke gas.',
    secondExample: {
      problem:
        'Pada tekanan atmosfer standar P = 1,0 atm, air murni dipanaskan dari −10°C ke +110°C, sedangkan es kering CO₂ dipanaskan dari −90°C ke +25°C. Jelaskan urutan perubahan wujud masing-masing zat berdasarkan diagram fasa P–T.',
      given: 'P = 1,0 atm; H₂O: P_tripel = 0,006 atm; CO₂: P_tripel = 5,11 atm',
      steps: [
        'Untuk H₂O: garis P = 1 atm berada jauh di atas titik tripel (0,006 atm), sehingga garis pemanasan memotong kurva leleh di 0°C dan kurva didih di 100°C: Padat → Cair → Gas.',
        'Untuk CO₂: garis P = 1 atm berada di bawah titik tripel (5,11 atm), sehingga garis pemanasan hanya memotong kurva sublimasi pada −78,5°C: Padat langsung menjadi Gas (menyublim tanpa fasa cair).',
      ],
      answer: 'Air mengalami Padat → Cair → Gas, sedangkan CO₂ pada 1 atm langsung menyublim Padat → Gas di −78,5°C',
    },
  },
  'deret-fourier-harmonik': {
    deepNotes: [
      'Fungsi ganjil (f(−x) = −f(x), seperti gelombang kotak dan gigi gergaji simetris) hanya memuat suku sinus bₙ, sedangkan fungsi genap (f(−x) = f(x)) hanya memuat suku kosinus aₙ dan konstanta a₀/2.',
      'Laju konvergensi koefisien menentukan kehalusan gelombang: gelombang kotak dengan lompatan diskontinu meluruh lambat sebagai 1/n, sedangkan gelombang segitiga yang kontinu meluruh jauh lebih cepat sebagai 1/n².'
    ],
    variables: [
      { sym: 'aₙ, bₙ', desc: 'Koefisien amplitudo komponen harmonik kosinus dan sinus ke-n' },
      { sym: 'N', desc: 'Jumlah suku harmonik yang dijumlahkan dalam jumlahan parsial S_N(x)' },
    ],
    applications: [
      'Analisis spektrum getaran mesin, kompresi audio MP3, pemrosesan citra, dan penekanan harmonisa kelistrikan (THD).',
      'Penyelesaian persamaan diferensial parsial gelombang & konduksi panas.',
    ],
    commonPitfall:
      'Mengira Fenomena Gibbs (~8,9% overshoot di tepi loncatan gelombang kotak) dapat dihilangkan dengan terus menambah jumlah harmonik N hingga jutaan; tinggi lonjakan tetap ~8,9%, hanya lebarnya saja yang makin sempit.',
    secondExample: {
      problem:
        'Suatu sinyal gelombang kotak ganjil beramplitudo A = π memiliki deret Fourier f(x) = Σ [4A / (nπ)] sin(nx) untuk n = 1, 3, 5, …. Tulis tiga suku pertama ekspansi deretnya serta nilai amplitudo harmonik ke-5 (n = 5).',
      given: 'A = π, rumus koefisien bₙ = 4A / (nπ) untuk n ganjil',
      steps: [
        'Sederhanakan koefisien karena A = π: bₙ = 4π / (nπ) = 4 / n.',
        'Untuk n = 1: b₁ = 4/1 = 4.',
        'Untuk n = 3: b₃ = 4/3.',
        'Untuk n = 5: b₅ = 4/5 = 0,8.',
        'Tiga suku pertama deret: S(x) = 4 sin(x) + (4/3) sin(3x) + (4/5) sin(5x).',
      ],
      answer: 'S(x) = 4 sin(x) + (4/3) sin(3x) + 0,8 sin(5x), dengan amplitudo harmonik ke-5 sebesar 0,8',
    },
  },
  'uji-hipotesis-statistik': {
    deepNotes: [
      'Taraf signifikansi α adalah probabilitas menolak H₀ padahal H₀ sebenarnya benar (False Positive / Galat Tipe I). Nilai-p (p-value) adalah peluang memperoleh data seekstrem atau lebih ekstrem dari hasil sampel apabila H₀ benar.',
      'Dalam rekayasa industri dan uji klinis, rancangan eksperimen umumnya menargetkan daya statistik (1 − β) minimal 80% dengan menghitung ukuran sampel n yang cukup sebelum pengujian lapangan dimulai.'
    ],
    variables: [
      { sym: 'α, β', desc: 'Probabilitas Galat Tipe I (False Positive) dan Galat Tipe II (False Negative)' },
      { sym: 'p-value', desc: 'Peluang hasil teramati terjadi secara kebetulan di bawah asumsi H₀' },
      { sym: '1 − β', desc: 'Daya statistik (Power) mendeteksi efek nyata ketika H₁ memang benar' },
    ],
    applications: [
      'Uji A/B rekayasa produk, kontrol kualitas batch farmasi, dan validasi metode manufaktur baru.',
      'Penentuan ukuran sampel survei teknik dan uji keandalan komponen.',
    ],
    commonPitfall:
      'Menafsirkan p-value sebagai "peluang hipotesis H₀ benar"; p-value justru menyatakan P(Data ≥ teramati | H₀ dianggap benar).',
    secondExample: {
      problem:
        'Rata-rata waktu siklus lini perakitan lama adalah μ₀ = 50 detik dengan simpangan baku populasi σ = 8 detik. Setelah perbaikan jig, diambil sampel acak n = 16 unit menghasilkan rata-rata x̄ = 46 detik. Hitung statistik uji Z dan simpulkan keputusan pada uji satu arah kiri dengan α = 0,05 (Z_kritis = −1,645).',
      given: 'μ₀ = 50, σ = 8, n = 16, x̄ = 46, Z_kritis = −1,645',
      steps: [
        'Hitung Standard Error rata-rata: SE = σ / √n = 8 / √16 = 8 / 4 = 2,0 detik.',
        'Hitung nilai uji Z: Z = (x̄ − μ₀) / SE = (46 − 50) / 2,0 = −4 / 2,0 = −2,00.',
        'Bandingkan dengan daerah kritis kiri: karena Z_hitung = −2,00 < −1,645 (p ≈ 0,0228 < 0,05), maka tolak H₀.',
      ],
      answer: 'Z_hitung = −2,00 (< −1,645); tolak H₀ — perbaikan jig terbukti signifikan mempercepat waktu siklus',
    },
  },
  'diferensiasi-implisit': {
    deepNotes: [
      'Berbeda dari fungsi eksplisit y = f(x) yang sudah memisahkan variabel terikat, persamaan implisit F(x, y) = 0 mencampurkan x dan y (misalnya x² + y² = 25 atau x³ + y³ − 9xy = 0). Dengan aturan rantai (Chain Rule), setiap turunan suku yang memuat y wajib dikalikan dy/dx karena y dipandang sebagai y(x): d/dx[f(y)] = f′(y)·(dy/dx).',
      'Jika terdapat suku perkalian variabel seperti x²y atau xy², terapkan Aturan Perkalian d/dx(uv) = u′v + uv′, lalu kumpulkan seluruh suku dy/dx di satu ruas sebelum memfaktorkannya. Aturan Pangkat Umum d/dx(x^r) = r·x^(r−1) juga berlaku untuk pangkat bilangan rasional pecahan (seperti x^(2/3) maupun 3x^(4/3)).',
    ],
    variables: [
      { sym: 'F(x, y) = 0', desc: 'Persamaan relasi implisit antara variabel x dan y sebelum dipisahkan' },
      { sym: 'dy/dx', desc: 'Turunan implisit = −Fₓ(x, y) / Fᵧ(x, y) sekaligus gradien garis singgung m' },
      { sym: 'd/dx[f(y)]', desc: 'Aturan rantai implisit = f′(y) · (dy/dx)' },
      { sym: 'PV = C', desc: 'Persamaan gas isotermal pneumatik dengan sensitivitas dP/dV = −P/V' },
    ],
    applications: [
      'Proses Stamping & Inspeksi CMM: menganalisis gradien kontur lubang/kurva lingkaran komponen pada koordinat (30, 40) mm.',
      'Sistem Pneumatik & Kompresor Industri: menghitung sensitivitas perubahan tekanan terhadap volume dP/dV = −P/V pada mesin stamping & welding.',
      'Kinematika Mekanisme Jig & Fixture Welding berbentuk lintasan melingkar maupun elips.',
    ],
    commonPitfall:
      'Lupa mengalikan faktor dy/dx saat menurunkan suku y (misal menulis d/dx(y³) = 3y² alih-alih 3y² dy/dx) atau keliru menurunkan perkalian xy tanpa memakai Aturan Perkalian (Product Rule).',
    secondExample: {
      problem:
        'Pada sistem pneumatik kompresor isotermal berlaku hukum Boyle PV = C. Pada kondisi udara bertekanan P = 800 kPa dan volume tangki V = 20 liter, tentukan turunan implisit dP/dV serta turunan fungsi pangkat rasional y = 2x^(5/3) + 3x^(1/2).',
      given: 'PV = C pada P = 800 kPa, V = 20 L; y = 2x^(5/3) + 3x^(1/2)',
      steps: [
        'Turunkan persamaan PV = C terhadap V dengan memandang P = P(V) menggunakan aturan perkalian: 1·P + V·(dP/dV) = 0.',
        'Isolasi turunan implisit: V·(dP/dV) = −P ⇒ dP/dV = −P / V.',
        'Substitusi P = 800 kPa dan V = 20 L: dP/dV = −800 / 20 = −40 kPa/liter (tiap kenaikan 1 L menurunkan tekanan ~40 kPa).',
        'Untuk y = 2x^(5/3) + 3x^(1/2), terapkan aturan pangkat bilangan rasional: dy/dx = 2·(5/3)x^(2/3) + 3·(1/2)x^(−1/2) = (10/3)x^(2/3) + (3/2)x^(−1/2).',
      ],
      answer: 'Sensitivitas pneumatik dP/dV = −40 kPa/liter; dy/dx = (10/3)x^(2/3) + (3/2)x^(−1/2)',
    },
  },
  'analisis-gravimetri': {
    deepNotes: [
      'Gravimetri menentukan konsentrasi analit lewat penimbangan neraca analitik presisi hingga ±0,0001 gram sampai tercapai massa konstan (m₁ ≈ m₂ setelah pengeringan/pemijaran). Empat metode utamanya adalah Pengendapan (Ag⁺ + Cl⁻ → AgCl↓), Volatilisasi (penguapan air/gas), Elektrodeposisi (pelapisan logam Cu²⁺ + 2e⁻ → Cu), dan Termal (kalsinasi CaCO₃ → CaO + CO₂↑).',
      'Endapan yang baik wajib memenuhi 5 syarat (sukar larut, murni, partikel besar mudah disaring bukan koloid, stabil saat dipanaskan, serta tidak higroskopis) dan dimurnikan lewat 3 tahapan: Pencucian (akuades / elektrolit encer / ion senama), Digesti (pemanasan dalam mother liquor ±15–60 menit untuk mengkoagulasi kristal), dan Rekristalisasi.',
      'Empat faktor pengendali—suhu, pH, konsentrasi reaktan, dan kecepatan pengadukan—harus dijaga untuk menekan 5 jenis pengotor (impurities): adsorpsi permukaan, oklusi terperangkap di kristal, inklusi ion kisi asing, kopresipitasi, dan pengotor mekanis.',
    ],
    variables: [
      { sym: 'FG', desc: 'Faktor Gravimetri = (a/b) · (M_r analit / M_r endapan/residu)' },
      { sym: '% Analit', desc: '(Massa endapan × FG / Massa sampel) × 100%' },
      { sym: 'm₁ ≈ m₂', desc: 'Syarat massa konstan penimbangan berulang neraca analitik (0,0001 g)' },
      { sym: 'Kadar Air', desc: '[(m_awal − m_akhir) / m_awal] × 100% pada gravimetri volatilisasi' },
    ],
    applications: [
      'Industri Stamping & Welding: analisis padatan logam oli pendingin dan kehilangan massa akibat korosi/karat.',
      'Pengolahan Air & Limbah (IPAL): pengujian Total Suspended Solid (TSS), ion sulfat (BaSO₄), dan klorida air boiler.',
      'Industri Semen, Pertambangan & Pangan: kadar SiO₂/CaO klinker semen, kadar Ni/Fe/Cu bijih, serta kadar air/abu makanan.',
    ],
    commonPitfall:
      'Adanya zat pengotor (adsorpsi, oklusi, kopresipitasi) membuat massa timbangan lebih berat daripada massa analit murni sehingga hasil kadar terhitung menyimpang lebih tinggi (galat positif), sementara pencucian berlebihan memakai pelarut kelarutan tinggi justru melarutkan sebagian endapan (galat negatif).',
    secondExample: {
      problem:
        'Sebuah sampel batu kapur CaCO₃ bermassa awal 2,000 gram dipijarkan secara gravimetri termal menjadi residu stabil CaO bermassa 1,400 gram, sedangkan pada uji kemurnian AgCl terukur massa total 1,050 g padahal mengandung 0,050 g pengotor. Hitung massa CO₂ yang hilang serta persen galat penimbangan AgCl.',
      given: 'm(CaCO₃) = 2,000 g, m(CaO) = 1,400 g; m_ukur(AgCl) = 1,050 g, m_pengotor = 0,050 g',
      steps: [
        'Reaksi termal: CaCO₃(s) → CaO(s) + CO₂(g)↑. Massa gas CO₂ yang terlepas = 2,000 − 1,400 = 0,600 gram.',
        'Pada analisis endapan AgCl terkontaminasi: massa AgCl murni sebenarnya = 1,050 − 0,050 = 1,000 gram.',
        'Hitung galat relatif positif akibat pengotor: % Galat = (0,050 / 1,000) × 100% = +5,0% lebih tinggi dari kadar sebenarnya.',
      ],
      answer: 'Massa CO₂ hilang sebesar 0,600 gram; pengotor 0,050 g menimbulkan penyimpangan kadar +5,0%',
    },
  },
};
