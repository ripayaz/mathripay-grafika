import type { TopicEnrichment } from './topicEnrichmentsMath';

export const EXPANDED_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'momen-inersia-sentroid': {
    deepNotes: [
      'Sumbu netral sebuah balok homogen elastis linier selalu melewati sentroid penampang. Oleh karena itu, mencari sentroid ȳ adalah langkah pertama mutlak sebelum menghitung tegangan lentur maksimum σ = M·y/I di serat tarik dan tekan terjauh.',
      'Teorema Sumbu Sejajar I = Ī + A·d² menjelaskan mengapa profil I-beam jauh lebih efisien daripada batang pejal berbentuk bujur sangkar dengan luas (berat) sama: memindahkan luas penampang jauh ke bagian flens atas dan bawah memperbesar d² sehingga Iₓ melesat berkali-kali lipat.',
    ],
    variables: [
      { sym: 'ȳ', desc: 'Koordinat sentroid terhadap sumbu acuan dasar penampang (mm atau m)' },
      { sym: 'Iₓ', desc: 'Momen inersia luas penampang terhadap sumbu netral sentroidal (mm⁴ atau m⁴)' },
      { sym: 'S = I / c', desc: 'Modulus penampang elastis penentu momen lentur izin M_maks = σ_izin · S (cm³)' },
      { sym: 'rₓ = √(I/A)', desc: 'Jari-jari girasi penampang untuk perhitungan rasio kelangsingan tekuk kolom' },
    ],
    applications: [
      'Optimasi pemilihan profil baja WF, kanal C, dan penampang komposit gelagar jembatan.',
      'Analisis kekuatan puntir dan kekakuan lengan robot aluminium ekstrusi.',
    ],
    commonPitfall:
      'Mengukur jarak d pada I = Ī + A·d² dari sumbu dasar (y = 0) alih-alih selisih jarak |yᵢ − ȳ| menuju sentroid gabungan.',
    secondExample: {
      problem:
        'Sebuah profil persegi panjang berlubang memiliki dimensi luar B = 100 mm, H = 160 mm dengan lubang sentris di tengah berukuran b = 60 mm, h = 120 mm. Hitung momen inersia netto Iₓ terhadap sumbu horizontal pusatnya.',
      given: 'Luar 100×160 mm, lubang sentris 60×120 mm (d = 0 karena berimpit sentroid)',
      steps: [
        'Hitung momen inersia persegi pejal luar: I_luar = (100 × 160³) / 12 = 409.600.000 / 12 ≈ 34,13 × 10⁶ mm⁴.',
        'Hitung momen inersia lubang dalam: I_lubang = (60 × 120³) / 12 = 103.680.000 / 12 = 8,64 × 10⁶ mm⁴.',
        'Kurangkan langsung karena kedua sentroid berimpit: Iₓ = 34,13×10⁶ − 8,64×10⁶ = 25,49 × 10⁶ mm⁴.',
      ],
      answer: 'Momen inersia netto profil kotak berongga Iₓ ≈ 25,49 × 10⁶ mm⁴ (2.549 cm⁴)',
    },
  },
  'tegangan-gabungan-bejana': {
    deepNotes: [
      'Aproksimasi bejana dinding tipis mengasumsikan distribusi tegangan hoop dan longitudinal merata di seluruh ketebalan dinding selama rasio r/t ≥ 10; untuk silinder sangat tebal (misalnya laras meriam atau selongsong hidrolik 300 bar), diperlukan rumus Lamé dinding tebal.',
      'Pada bejana bulat sempurna (bola/spherical pressure vessel), simetri ke segala arah membuat tegangan membran hanya bernilai σ = Pr/(2t) di semua bidang—separuh dari tegangan hoop tangki silinder berdiameter sama, sehingga bola paling efisien menyimpan gas bertekanan tinggi.',
    ],
    variables: [
      { sym: 'P', desc: 'Tekanan internal gage fluida/gas di dalam bejana (MPa atau Pa)' },
      { sym: 'σ_θ', desc: 'Tegangan keliling (hoop/circumferential stress) arah melingkari dinding (MPa)' },
      { sym: 'σ_z', desc: 'Tegangan longitudinal sejajar sumbu panjang tangki silinder (MPa)' },
      { sym: 't', desc: 'Ketebalan minimum dinding pelat bejana (mm)' },
    ],
    applications: [
      'Perancangan ketel uap (boiler), tangki kompresor udara pabrik, dan pipa penyalur gas alam bertekanan.',
      'Analisis batas luluh biaxial menggunakan standar ASME Boiler & Pressure Vessel Code.',
    ],
    commonPitfall:
      'Memakai σ_z = Pr/(2t) sebagai penentu ketebalan minimum silinder padahal σ_θ = Pr/t dua kali lebih besar.',
    secondExample: {
      problem:
        'Sebuah tangki bola berdiameter dalam D = 1,6 m (r = 800 mm) memikul tekanan gas P = 3,0 MPa menggunakan baja bertegangan tarik izin σ_izin = 120 MPa. Hitung ketebalan dinding minimum t yang dibutuhkan.',
      given: 'Bola: r = 800 mm, P = 3,0 MPa, σ_izin = 120 MPa',
      steps: [
        'Untuk bejana berbentuk bola, tegangan membran di semua arah adalah σ = P · r / (2 t).',
        'Susun ulang untuk mencari tebal minimum: t_min = P · r / (2 · σ_izin).',
        'Substitusi nilai: t_min = (3,0 × 800) / (2 × 120) = 2.400 / 240 = 10,0 mm.',
      ],
      answer: 'Ketebalan dinding minimum tangki bola adalah t = 10,0 mm',
    },
  },
  'getaran-mekanis-mesin': {
    deepNotes: [
      'Kurva transmisibilitas TR mengukur rasio gaya yang diteruskan ke fondasi lantai terhadap gaya eksitasi mesin. Menariknya, di daerah isolasi (r > √2), penambahan redaman yang terlalu besar justru sedikit menaikkan TR di frekuensi sangat tinggi; karenanya pegas baja + karet peredam ringan sering dipakai bersamaan.',
      'Waktu mesin dinyalakan dan melaju melewati kecepatan kritis (r = 1), peredaman yang memadai menjaga amplitudo resonansi tetap terkendali sesaat sebelum mesin melewati wilayah kritis menuju rpm kerja nominalnya.',
    ],
    variables: [
      { sym: 'ωₙ', desc: 'Frekuensi alami sistem pegas–massa tanpa redaman √(k/m) (rad/s)' },
      { sym: 'ζ', desc: 'Rasio redaman tak berdimensi c / c_cr (ζ < 1 underdamped)' },
      { sym: 'r = ω/ωₙ', desc: 'Rasio frekuensi gangguan mesin terhadap frekuensi alami' },
      { sym: 'TR', desc: 'Transmisibilitas gaya atau perpindahan; isolasi efektif bila TR < 1' },
    ],
    applications: [
      'Desain dudukan karet/pegas mesin diesel, kompresor sentrifugal, dan unit chiller HVAC di atas atap gedung.',
      'Sistem suspensi peredam kejut kendaraan dan meja anti-getar instrumen optik presisi.',
    ],
    commonPitfall:
      'Menambah kekakuan pegas saat terjadi resonansi di r = 1 tanpa mengecek ke arah mana fₙ bergeser; bila ω operasi tetap tepat di dekat ωₙ baru, getaran tetap parah.',
    secondExample: {
      problem:
        'Sebuah motor listrik berputar pada 900 RPM (f = 15 Hz) di atas dudukan elastis. Agar transmisibilitas getaran rendah dengan target rasio frekuensi minimum r = ω / ωₙ = 3,0, tentukan frekuensi alami maksimum sistem dudukan fₙ (Hz) dan defleksi statis pegas δ_st (mm) yang menyertainya (g = 9,81 m/s²).',
      given: 'f = 15 Hz, r = f / fₙ = 3,0, g = 9,81 m/s²',
      steps: [
        'Hitung frekuensi alami target: fₙ = f / r = 15 / 3,0 = 5,0 Hz.',
        'Hitung ωₙ = 2π · fₙ = 2 × 3,1416 × 5,0 ≈ 31,42 rad/s.',
        'Karena ωₙ² = k/m = g/δ_st, maka δ_st = g / ωₙ² = 9,81 / 31,42² = 9,81 / 987,0 ≈ 0,00994 m ≈ 9,9 mm.',
      ],
      answer: 'Frekuensi alami dudukan fₙ = 5,0 Hz yang bersesuaian dengan defleksi statis pegas ~10 mm',
    },
  },
  'konduksi-sirip-pendingin': {
    deepNotes: [
      'Efektivitas sirip ε_f = Q̇_sirip / Q̇_tanpa_sirip perlu bernilai di atas 2 agar penambahan sirip ekonomis. Hal ini terjadi ketika rasio konduktansi internal (k·P)/(h·A_c) besar—artinya sirip bekerja optimal di sisi fluida gas/udara berkoefisien h kecil dengan material logam k tinggi.',
      'Pada desain pendingin nyata dengan puluhan sirip paralel, jarak celah antar sirip harus melampaui dua kali ketebalan lapisan batas termal agar aliran udara tidak tercekik.',
    ],
    variables: [
      { sym: 'k', desc: 'Konduktivitas termal material sirip (Al ≈ 205, Cu ≈ 398 W/m·K)' },
      { sym: 'h', desc: 'Koefisien perpindahan panas konveksi fluida sekitar (W/m²·K)' },
      { sym: 'm', desc: 'Parameter peluruhan suhu sepanjang sirip √(hP / (kA_c)) (m⁻¹)' },
      { sym: 'η_f', desc: 'Efisiensi sirip terhadap kondisi ideal bersuhu seragam setinggi pangkal T_b' },
    ],
    applications: [
      'Sirip pendingin silinder sepeda motor berpendingin udara dan heatsink VRM/CPU komputer.',
      'Penukar kalor sirip pelat pada evaporator AC, kondensor kulkas, dan radiator otomotif.',
    ],
    commonPitfall:
      'Membuat sirip terlampau panjang tanpa menambah ketebalan atau konduktivitas; bagian ujung yang suhunya sudah sama dengan udara tidak lagi membuang panas secara efektif.',
    secondExample: {
      problem:
        'Sebuah papan pendingin memiliki efisiensi sirip η_f = 0,85 untuk setiap sirip berukuran luas total permukaan basah A_f = 0,006 m². Jika beda suhu pangkal terhadap udara ΔT = 40 °C dengan h = 50 W/(m²·K), berapa kalor yang dilepas oleh 12 batang sirip identik?',
      given: 'η_f = 0,85, A_f = 0,006 m², ΔT = 40 K, h = 50 W/m²K, N = 12 sirip',
      steps: [
        'Hitung kalor ideal satu sirip: Q_ideal = h · A_f · ΔT = 50 × 0,006 × 40 = 12,0 W.',
        'Hitung kalor aktual satu sirip: Q_1 = η_f · Q_ideal = 0,85 × 12,0 = 10,2 W.',
        'Kalor total untuk 12 sirip: Q_tot = 12 × 10,2 = 122,4 W.',
      ],
      answer: 'Sebanyak 12 sirip pendingin melepaskan daya kalor total sebesar 122,4 W',
    },
  },
  'elemen-mesin-baut-pegas': {
    deepNotes: [
      'Standar ISO 281 menetapkan pangkat umur p = 3 untuk ball bearing (kontak titik) dan p = 10/3 = 3,333 untuk roller bearing (kontak garis). Penambahan gaya aksial F_a dan radial F_r digabungkan ke dalam beban ekuivalen P = X·V·F_r + Y·F_a sebelum menghitung L₁₀.',
      'Pada sambungan baut pratarik (preloaded bolted joint), gaya eksternal pembuka sambungan dipikul sebagian besar oleh pengurangan kompresi pelat yang dijepit dan hanya sebagian kecil (faktor kekakuan C_joint ≈ k_b/(k_b+k_m)) yang membebani baut sehingga umur fatik baut amat awet.',
    ],
    variables: [
      { sym: 'C', desc: 'Kapasitas beban dinamis dasar bantalan dari katalog pabrikan (kN)' },
      { sym: 'P', desc: 'Beban dinamis ekuivalen yang bekerja pada bantalan (kN)' },
      { sym: 'L₁₀', desc: 'Umur kelelahan dasar di mana 90% bantalan masih bertahan tanpa cacat (10⁶ rev)' },
      { sym: 'Fᵢ', desc: 'Gaya tarik awal baut (preload) hasil pengencangan torsi T = K·d·Fᵢ (N)' },
    ],
    applications: [
      'Pemilihan ukuran bearing poros motor listrik, gearbox industri, serta hub roda otomotif.',
      'Spesifikasi torsi kunci momen baut sambungan baja struktural dan kepala silinder mesin.',
    ],
    commonPitfall:
      'Memakai pangkat p = 3 untuk roller bearing atau lupa bahwa baut berulir kasar berpelumas (K ≈ 0,15) menghasilkan pratarik berbeda jauh dengan baut kering berkarat (K ≈ 0,25) pada torsi kunci sama.',
    secondExample: {
      problem:
        'Baut mesin berdiameter nominal d = 20 mm (M20) akan dikencangkan untuk menghasilkan gaya pratarik Fᵢ = 60 kN menggunakan pelumas standar pabrik dengan koefisien torsi K = 0,18. Berapa torsi pengencangan yang harus disetel pada kunci momen?',
      given: 'd = 20 mm = 0,020 m, Fᵢ = 60.000 N, K = 0,18',
      steps: [
        'Gunakan rumus empiris torsi baut: T = K · d · Fᵢ.',
        'Substitusi dalam satuan SI: T = 0,18 × 0,020 m × 60.000 N.',
        'T = 0,0036 × 60.000 = 216 N·m.',
      ],
      answer: 'Kunci momen harus disetel tepat pada torsi T = 216 N·m',
    },
  },
  'perencanaan-agregat-mrp': {
    deepNotes: [
      'Di dalam sistem MRP berjenjang (Bill of Materials), kebutuhan kotor komponen turunan diturunkan dari jadwal induk produksi produk jadi (MPS) dengan menggeser rencana pemesanan mundur (lead-time offsetting) dan menghitung netting terhadap stok di tangan serta jadwal penerimaan terbuka.',
      'Kanban pada sistem Lean Manufacturing mengganti peramalan dorong menjadi sinyal tarik fisik: jumlah kartu Kanban yang beredar di lantai produksi secara otomatis membatasi tingkat Work-In-Process (WIP) maksimum.',
    ],
    variables: [
      { sym: 'd, L', desc: 'Laju permintaan rata-rata harian (unit/hari) dan waktu tunggu (hari)' },
      { sym: 'SS', desc: 'Safety Stock peredam ketidakpastian permintaan selama waktu tunggu' },
      { sym: 'ROP', desc: 'Reorder Point pemicu rilis order pembelian atau produksi baru' },
      { sym: 'N_Kanban', desc: 'Jumlah kartu atau kontainer tarik yang diizinkan beredar di lantai kerja' },
    ],
    applications: [
      'Penjadwalan komponen perakitan otomotif, elektronik, dan rantai pasok gudang distribusi.',
      'Pengendalian stok suku cadang kritis perawatan mesin pabrik (MRO inventory).',
    ],
    commonPitfall:
      'Mengalikan z·σ_d langsung dengan L alih-alih √L; varians permintaan harian independen berjumlah linier sehingga simpangan bakunya berbanding akar waktu tunggu (σ_L = σ_d √L).',
    secondExample: {
      problem:
        'Lini perakitan mengonsumsi rata-rata d = 150 komponen/jam dengan waktu putar pengisian kontainer L = 2 jam, faktor pengaman Kanban α = 20% (0,20), dan kapasitas tiap keranjang C = 60 unit. Hitung jumlah kartu Kanban yang dibutuhkan.',
      given: 'd = 150/jam, L = 2 jam, α = 0,20, C = 60 unit',
      steps: [
        'Hitung kebutuhan bersih selama siklus tunggu: d × L = 150 × 2 = 300 unit.',
        'Tambahkan faktor penyangga 20%: 300 × (1 + 0,20) = 360 unit.',
        'Bagi dengan kapasitas kontainer: N = 360 / 60 = 6 kartu/keranjang Kanban.',
      ],
      answer: 'Diperlukan tepat N = 6 kartu/keranjang Kanban yang bersirkulasi di lini perakitan',
    },
  },
  'ergonomi-beban-kerja-niosh': {
    deepNotes: [
      'Persamaan pengangkatan NIOSH 1991 mereduksi beban aman dasar 23 kg lewat enam pengali geometris/tugas. Faktor jarak horizontal H memberi penalti paling besar karena lengan momen beban langsung menekan diskus lumbal L5/S1 pada punggung bawah.',
      'Di sisi pengukuran kerja (Work Study), waktu normal diperoleh dari perkalian waktu observasi rata-rata dengan Performance Rating (%), kemudian ditambah kelonggaran kebutuhan pribadi, kelelahan otot, dan hambatan tak terhindarkan (Allowance) untuk mendapatkan Waktu Baku per siklus.',
    ],
    variables: [
      { sym: 'LC = 23 kg', desc: 'Konstanta beban angkat ideal NIOSH pada kondisi ergonomis sempurna' },
      { sym: 'HM, VM, AM', desc: 'Faktor pengali jarak horizontal (25/H), vertikal, dan sudut putar tubuh' },
      { sym: 'LI', desc: 'Lifting Index = Berat Beban / RWL (aman bila ≤ 1,0)' },
      { sym: 'W_b', desc: 'Waktu Baku standar produksi per unit setelah penyesuaian allowance' },
    ],
    applications: [
      'Desain ketinggian konveyor gudang, stasiun pengemasan, dan tata letak perakitan manual.',
      'Penentuan kapasitas produksi standar, jumlah operator lini, dan target insentif kerja pabrik.',
    ],
    commonPitfall:
      'Menghitung Waktu Baku memakai W_normal / (1 − allowance) vs W_normal × (1 + allowance) tanpa konsisten mengikuti konvensi industri perusahaan.',
    secondExample: {
      problem:
        'Dari studi waktu 20 siklus perakitan bracket, diperoleh waktu observasi rata-rata 1,80 menit dengan rating performa operator sebesar 110%. Bila total kelonggaran (pribadi, fatik, dan delay) ditetapkan 15%, hitung Waktu Normal dan Waktu Baku proses tersebut.',
      given: 'W_obs = 1,80 menit, Rating = 110% (1,10), Allowance = 15% (0,15)',
      steps: [
        'Hitung Waktu Normal: W_n = W_obs × Rating = 1,80 × 1,10 = 1,98 menit.',
        'Hitung Waktu Baku (metode penambahan): W_b = W_n × (1 + Allowance) = 1,98 × 1,15 = 2,277 menit/unit.',
        'Kapasitas standar per jam per operator: 60 / 2,277 ≈ 26,3 unit/jam.',
      ],
      answer: 'Waktu Normal = 1,98 menit dan Waktu Baku = 2,28 menit per unit (~26 unit/jam)',
    },
  },
  'lintasan-kritis-cpm-pert': {
    deepNotes: [
      'Untuk mempercepat durasi proyek (project crashing), manajer proyek harus hanya memotong durasi aktivitas yang berada di lintasan kritis; memangkas aktivitas non-kritis yang sudah memiliki kelonggaran (Slack > 0) hanya memboroskan biaya lembur tanpa memajukan tanggal selesai.',
      'Dalam Line Balancing manufaktur berulang, efisiensi lini diukur lewat rasio jumlah seluruh waktu elemen tugas dibagi hasil kali jumlah stasiun kerja dan waktu siklus (Cycle Time = Waktu Tersedia / Target Output).',
    ],
    variables: [
      { sym: 'ES, EF', desc: 'Earliest Start & Earliest Finish dari penelusuran maju (Forward Pass)' },
      { sym: 'LS, LF', desc: 'Latest Start & Latest Finish dari penelusuran mundur (Backward Pass)' },
      { sym: 'Slack', desc: 'Waktu tunda yang tersedia tanpa menunda proyek (LS − ES); = 0 di jalur kritis' },
      { sym: 'tₑ', desc: 'Waktu rata-rata PERT berbobot (a + 4m + b) / 6' },
    ],
    applications: [
      'Penjadwalan proyek konstruksi gedung, turnaround kilang minyak, dan peluncuran produk baru.',
      'Penyeimbangan stasiun kerja perakitan elektronik dan otomotif (Assembly Line Balancing).',
    ],
    commonPitfall:
      'Menganggap proyek dapat selesai lebih cepat sebelum mengecek apakah pemangkasan jalur kritis memunculkan jalur paralel lain menjadi lintasan kritis kedua.',
    secondExample: {
      problem:
        'Sebuah lintasan perakitan beroperasi 480 menit/hari dengan target produksi 120 unit/hari. Total waktu seluruh elemen tugas perakitan adalah 14,4 menit. Hitung Cycle Time yang diperlukan serta jumlah stasiun kerja teoretis minimumnya.',
      given: 'Waktu tersedia = 480 menit, Target = 120 unit, Σt_tugas = 14,4 menit',
      steps: [
        'Hitung Cycle Time maksimum per stasiun: C = 480 / 120 = 4,0 menit/unit.',
        'Hitung jumlah stasiun kerja teoretis minimum: N_min = ⌈Σt_tugas / C⌉ = ⌈14,4 / 4,0⌉.',
        'N_min = ⌈3,6⌉ = 4 stasiun kerja, dengan efisiensi teoretis 14,4 / (4 × 4,0) = 90%.',
      ],
      answer: 'Cycle Time 4,0 menit/unit memerlukan minimal 4 stasiun kerja (efisiensi 90%)',
    },
  },
  'hidrologi-saluran-manning': {
    deepNotes: [
      'Persamaan Manning merupakan rumus empiris aliran seragam terbuka yang sangat andal pada saluran beton (n ≈ 0,013–0,015), saluran pasangan batu kali (n ≈ 0,025), maupun sungai alami bervegetasi (n ≈ 0,035–0,050).',
      'Untuk meminimalkan galian dan beton pelapis pada luas basah tertentu, penampang persegi panjang paling efisien hidrolik terjadi saat lebar dasar sama dengan dua kali kedalaman aliran (b = 2y, sehingga R_h = y/2).',
    ],
    variables: [
      { sym: 'n', desc: 'Koefisien kekasaran Manning dinding saluran (tak berdimensi)' },
      { sym: 'R_h = A/P', desc: 'Jari-jari hidrolik = luas penampang basah dibagi keliling basah (m)' },
      { sym: 'S', desc: 'Kemiringan energi / dasar saluran (m/m)' },
      { sym: 'Fr', desc: 'Bilangan Froude v/√(g·y); Fr = 1 menandai aliran kritis' },
    ],
    applications: [
      'Dimensi saluran drainase jalan raya, parit tambang, dan saluran primer irigasi pertanian.',
      'Analisis debit limpasan hujan metode Rasional Q = 0,278 · C · I · A pada tata kota.',
    ],
    commonPitfall:
      'Memasukkan lebar atas bebas permukaan air ke dalam keliling basah P; keliling basah P hanya menghitung panjang dinding dan dasar yang bersentuhan dengan air.',
    secondExample: {
      problem:
        'Kawasan komersial seluas A = 25 hektar (0,25 km²) dengan koefisien limpasan permukaan beraspal C = 0,75 mengalami hujan rencana berintensitas I = 80 mm/jam. Hitung debit puncak banjir Q (m³/s) menggunakan Metode Rasional.',
      given: 'C = 0,75, I = 80 mm/jam, A = 25 ha = 0,25 km²',
      steps: [
        'Gunakan rumus Metode Rasional satuan metrik: Q = 0,278 · C · I · A (dengan I dalam mm/jam dan A dalam km²).',
        'Substitusi nilai: Q = 0,278 × 0,75 × 80 × 0,25.',
        'Q = 0,278 × 15 = 4,17 m³/s.',
      ],
      answer: 'Debit puncak limpasan rencana kawasan tersebut adalah Q = 4,17 m³/s',
    },
  },
  'pondasi-daya-dukung-terzaghi': {
    deepNotes: [
      'Keberadaan muka air tanah (MAT) yang naik sampai dasar atau di atas dasar fondasi mengurangi berat isi efektif tanah dari γ_jenuh menjadi γ′ = γ_sat − γ_air (sekitar separuhnya), sehingga memangkas tajam kontribusi suku geseran 0,4 γ′ B N_γ pada tanah berpasir.',
      'Di luar kekuatan geser tanah (Terzaghi/Meyerhof), fondasi di atas lempung lunak juga wajib diperiksa terhadap penurunan konsolidasi jangka panjang (settlement) agar tidak melebihi batas izin struktur (biasanya ≤ 25–50 mm).',
    ],
    variables: [
      { sym: 'c, φ', desc: 'Kohesi (kPa) dan sudut geser dalam (°) dari uji laboratorium triaksial/direct shear' },
      { sym: 'B, D_f', desc: 'Lebar telapak fondasi (m) dan kedalaman dasar fondasi dari muka tanah (m)' },
      { sym: 'N_c, N_q, N_γ', desc: 'Faktor daya dukung tak berdimensi fungsi dari sudut geser dalam φ' },
      { sym: 'q_izin', desc: 'Tekanan kontak aman maksimum fondasi setelah dibagi SF (umumnya SF = 3)' },
    ],
    applications: [
      'Perancangan fondasi telapak (footplate) bangunan gedung, dudukan tangki pabrik, dan abutmen jembatan.',
      'Penafsiran uji lapangan SPT/CPT menjadi kapasitas dukung tanah izin.',
    ],
    commonPitfall:
      'Memakai sudut geser φ tinggi pada kondisi lempung jenuh pembebanan cepat (undrained φ_u = 0) alih-alih parameter c_u yang berlaku sesaat setelah bangunan didirikan.',
    secondExample: {
      problem:
        'Kolom bangunan memikul beban vertikal layan P = 720 kN dan akan disokong oleh fondasi telapak bujur sangkar di atas lapisan pasir padat dengan daya dukung izin tanah q_izin = 180 kPa. Tentukan lebar minimum B fondasi tersebut.',
      given: 'P = 720 kN, q_izin = 180 kPa, bentuk bujur sangkar A = B²',
      steps: [
        'Luas tapak minimum yang diperlukan: A_min = P / q_izin = 720 / 180 = 4,0 m².',
        'Untuk fondasi persegi A = B² ⇒ B = √4,0 = 2,0 m.',
      ],
      answer: 'Diperlukan ukuran fondasi telapak minimum 2,0 m × 2,0 m',
    },
  },
  'geometrik-jalan-superelevasi': {
    deepNotes: [
      'Superelevasi e di daerah tropis umumnya dibatasi antara 8% hingga 10% agar kendaraan truk berat yang berjalan sangat lambat (atau berhenti saat macet) di tikungan tidak tergelincir ke sisi dalam jalan akibat gravitasi.',
      'Sebelum memasuki tikungan melingkar berjari-jari konstan R, dipasang lengkung peralihan (spiral clothoid) yang mengubah kemiringan melintang jalan secara berangsur-angsur dari mahkota normal (−2%) ke kemiringan penuh superelevasi (+e) untuk kenyamanan pengemudi.',
    ],
    variables: [
      { sym: 'V', desc: 'Kecepatan rencana jalan raya (km/jam)' },
      { sym: 'e', desc: 'Kemiringan melintang tikungan atau superelevasi (m/m atau %)' },
      { sym: 'f_s', desc: 'Koefisien gesek samping izin antara ban dan perkerasan aspal/beton' },
      { sym: 'SSD', desc: 'Stopping Sight Distance — jarak henti aman termasuk waktu reaksi 2,5 detik' },
    ],
    applications: [
      'Perencanaan alinyemen horizontal dan vertikal jalan tol, jalan arteri nasional, serta jalur angkut tambang.',
      'Penentuan batas kecepatan aman di tikungan tajam serta posisi rambu peringatan lalu lintas.',
    ],
    commonPitfall:
      'Memasukkan kecepatan dalam satuan m/s alih-alih km/jam ke rumus standar R = V² / [127(e + f_s)], karena konstanta 127 sudah mengakomodasi faktor konversi 1000/3600 dan g = 9,81.',
    secondExample: {
      problem:
        'Hitung Jarak Pandang Henti (SSD) pada jalan datar (grade 0%) untuk kecepatan rencana V = 80 km/jam jika waktu reaksi pengemudi tₚ = 2,5 detik dan perlambatan pengereman ekuivalen memberikan faktor gesek memanjang f = 0,35.',
      given: 'V = 80 km/jam, tₚ = 2,5 s, f = 0,35',
      steps: [
        'Hitung jarak reaksi pengemudi sebelum menginjak rem: d₁ = 0,278 · V · tₚ = 0,278 × 80 × 2,5 = 55,6 m.',
        'Hitung jarak pengereman hingga berhenti: d₂ = V² / (254 · f) = 80² / (254 × 0,35) = 6.400 / 88,9 ≈ 72,0 m.',
        'Jumlahkan keduanya: SSD = 55,6 + 72,0 = 127,6 m (dibulatkan aman ≥ 130 m).',
      ],
      answer: 'Jarak pandang henti minimum jalan tersebut adalah SSD ≈ 127,6 m (disarankan ≥ 130 m)',
    },
  },
  'daya-ac-faktor-daya': {
    deepNotes: [
      'Segitiga daya AC menghubungkan daya nyata kerja P (Watt/kW), daya reaktif penyimpan energi medan magnet/listrik Q (VAR/kVAR), serta daya semu total S = V·I (VA/kVA) dengan hubungan Pythagoras S² = P² + Q² dan cos φ = P/S.',
      'PLN mengenakan biaya tambahan kVARh kepada pelanggan industri apabila faktor daya rata-rata bulanan di bawah 0,85 lagging karena tingginya daya reaktif menyita kapasitas transformator gardu induk dan memperbesar rugi pemanasan kabel.',
    ],
    variables: [
      { sym: 'P', desc: 'Daya aktif sejati penggerak kerja mekanis/panas (kW)' },
      { sym: 'Q', desc: 'Daya reaktif bolak-balik medan induktor atau kapasitor (kVAR)' },
      { sym: 'S', desc: 'Daya semu total hasil kali tegangan RMS dan arus RMS (kVA)' },
      { sym: 'cos φ', desc: 'Faktor daya (Power Factor) antara gelombang tegangan dan arus' },
    ],
    applications: [
      'Pemasangan panel capacitor bank otomatis pada pabrik manufaktur dan gedung bertingkat.',
      'Pemilihan kapasitas kVA generator set dan transformator distribusi daya.',
    ],
    commonPitfall:
      'Menjumlahkan secara skalar P + Q untuk memperoleh daya semu S; keduanya ortogonal 90° di bidang kompleks (S = P + jQ) sehingga wajib memakai √(P² + Q²).',
    secondExample: {
      problem:
        'Beban listrik 1-fasa pada jaringan V = 220 V, 50 Hz menyerap daya aktif P = 4,4 kW pada faktor daya 0,80 lagging. Hitung daya semu S (kVA), besar arus saluran I (Ampere), dan daya reaktif Q (kVAR).',
      given: 'V = 220 V, P = 4,4 kW = 4.400 W, cos φ = 0,80 (sin φ = 0,60)',
      steps: [
        'Hitung daya semu: S = P / cos φ = 4,4 / 0,80 = 5,50 kVA.',
        'Hitung arus saluran: I = S / V = 5.500 VA / 220 V = 25,0 A.',
        'Hitung daya reaktif: Q = S · sin φ = 5,50 × 0,60 = 3,30 kVAR.',
      ],
      answer: 'Daya semu S = 5,50 kVA, arus saluran I = 25,0 A, dan daya reaktif Q = 3,30 kVAR',
    },
  },
  'kontrol-pid-respon': {
    deepNotes: [
      'Pengaruh masing-masing parameter PID dalam closed-loop control bersifat saling melengkapi: menaikkan Kₚ mempercepat rise time namun mengurangi margin stabilitas; menaikkan Kᵢ menyingkirkan galat tunak (steady-state error) pada sinyal step tetapi cenderung menambah overshoot; sementara K_d bertindak sebagai peredam kecepatan error untuk menekan osilasi.',
      'Pada proses nyata dengan derau sensor frekuensi tinggi, blok Derivatif perlu dilengkapi filter low-pass agar lonjakan noise tidak memicu getaran liar pada aktuator katup atau motor.',
    ],
    variables: [
      { sym: 'Kₚ', desc: 'Penguatan Proporsional terhadap error sesaat e(t) = r(t) − y(t)' },
      { sym: 'Kᵢ', desc: 'Penguatan Integral terhadap akumulasi error sepanjang waktu' },
      { sym: 'K_d', desc: 'Penguatan Derivatif terhadap laju perubahan error (redaman antisipatif)' },
      { sym: '%OS', desc: 'Maximum Overshoot di atas setpoint sebelum respons melandai stabil' },
    ],
    applications: [
      'Pengendali kecepatan motor CNC, penyeimbang drone quadcopter, dan kendali posisi aktuator robot.',
      'Kontrol loop suhu reaktor, aliran pipa minyak, serta sistem cruise control kendaraan.',
    ],
    commonPitfall:
      'Memasang gain Kᵢ besar pada sistem yang sudah mencapai batas aktuator (windup) tanpa mekanisme anti-windup pembatas integral.',
    secondExample: {
      problem:
        'Respons step sebuah sistem kontrol orde-2 memiliki rasio redaman terukur ζ = 0,50 dan frekuensi alami ωₙ = 4,0 rad/s. Hitung persentase overshoot maksimum (%OS) serta perkiraan settling time T_s (kriteria pita ±2% ≈ 4 / (ζ·ωₙ)).',
      given: 'ζ = 0,50, ωₙ = 4,0 rad/s',
      steps: [
        'Hitung −πζ / √(1 − ζ²) = −(3,1416 × 0,50) / √(1 − 0,25) = −1,5708 / 0,8660 = −1,8138.',
        'Hitung %OS = e^(−1,8138) × 100% ≈ 0,1630 × 100% = 16,3%.',
        'Hitung settling time ±2%: T_s ≈ 4 / (ζ · ωₙ) = 4 / (0,50 × 4,0) = 4 / 2,0 = 2,0 detik.',
      ],
      answer: 'Overshoot maksimum sekitar 16,3% dengan waktu penetapan T_s ≈ 2,0 detik',
    },
  },
  'filter-bode-frekuensi': {
    deepNotes: [
      'Diagram Bode memetakan respons frekuensi dalam skala logaritmik (dekade pada sumbu x dan desibel 20 log₁₀|H| pada sumbu y) sehingga penguatan filter berorde tinggi tinggal dijumlahkan secara visual melalui kemiringan −20n dB/dekade.',
      'Pada filter RC orde pertama di f = f_c, reaktansi kapasitif X_C tepat sama dengan hambatan resistor R, sehingga tegangan terbagi menjadi 1/√2 ≈ 0,7071 kali tegangan masukan (−3,01 dB).',
    ],
    variables: [
      { sym: 'f_c', desc: 'Frekuensi potong −3 dB sebesar 1 / (2π R C) (Hz)' },
      { sym: '|H(f)|_dB', desc: 'Penguatan magnitudo dalam skala desibel 20 log₁₀(V_out / V_in)' },
      { sym: 'τ = RC', desc: 'Konstanta waktu pengisian kapasitor (detik)' },
      { sym: 'φ', desc: 'Sudut pergeseran fasa antara sinyal keluaran dan masukan (°)' },
    ],
    applications: [
      'Rangkaian anti-aliasing sebelum konversi ADC mikrokontroler dan penghalus sinyal PWM.',
      'Pemisah frekuensi crossover audio speaker (woofer & tweeter) serta penerima radio.',
    ],
    commonPitfall:
      'Lupa faktor 2π pada f_c = 1/(2πRC) dan mencampuradukkan frekuensi sudut ω_c = 1/(RC) [rad/s] dengan frekuensi siklik f_c [Hz].',
    secondExample: {
      problem:
        'Untuk menyaring derau frekuensi tinggi di atas 500 Hz pada modul sensor tekanan memakai resistor R = 3,3 kΩ, berapakah nilai kapasitor C yang perlu dipasang pada rangkaian Low-Pass Filter RC?',
      given: 'f_c = 500 Hz, R = 3.300 Ω',
      steps: [
        'Dari f_c = 1 / (2π R C) ⇒ C = 1 / (2π R f_c).',
        'Substitusi nilai: C = 1 / (2 × 3,1416 × 3.300 × 500) = 1 / 10.367.256 ≈ 9,65 × 10⁻⁸ F.',
        'Konversi ke nanofarad: C ≈ 96,5 nF (nilai standar terdekat di pasaran adalah 100 nF).',
      ],
      answer: 'Dibutuhkan kapasitor C ≈ 96,5 nF (dipilih komponen standar 100 nF)',
    },
  },
  'stoikiometri-pereaksi-pembatas': {
    deepNotes: [
      'Dalam industri kimia modern, reaksi kimia dikelompokkan ke enam tipe utama—kombinasi/sintesis (Haber–Bosch N₂ + 3H₂ → 2NH₃), dekomposisi termal (CaCO₃ → CaO + CO₂ di pabrik semen), pengendapan (BaSO₄), pembakaran boiler, netralisasi asam–basa, dan redoks/elektrolisis—yang lajunya dikendalikan lewat lima parameter kunci: konsentrasi, suhu, tekanan gas, katalis (misal katalis Fe pada Haber), serta luas permukaan padatan.',
      'Pemurnian bahan baku industri krusial meliputi Proses Bayer (pelindian bauksit Al₂O₃·2H₂O dalam NaOH panas lalu kalsinasi 1.200 °C) dilanjutkan Elektrolisis Hall–Héroult (Al₂O₃ dilarutkan dalam kriolit Na₃AlF₆ cair pada 950 °C memakai arus DC), serta Desulfurisasi hidrodesulfurisasi (HDS + Proses Claus) dan pengikatan sulfur terak baja (FeS + CaO → FeO + CaS) untuk mencegah hujan asam SO₂.',
      'Semua perhitungan mengikuti Hukum Kekekalan Massa Lavoisier (massa reaktan = massa produk) dan menghubungkan satuan makroskopis ke mikroskopis: atom (partikel terkecil unsur), molekul (gabungan atom sejenis O₂ maupun senyawa H₂O), serta ion melalui Tetapan Avogadro N_A = 6,022 × 10²³ partikel/mol dan volume gas STP 22,4 L/mol.',
    ],
    variables: [
      { sym: 'n = m / M_r', desc: 'Jumlah mol zat dari massa sampel (g) dibagi massa molar (g/mol)' },
      { sym: 'N = n · N_A', desc: 'Jumlah atom/molekul/partikel dengan N_A = 6,022 × 10²³ mol⁻¹' },
      { sym: 'V_STP = n · 22,4', desc: 'Volume gas ideal pada kondisi standar STP (0 °C, 1 atm) dalam liter' },
      { sym: '% Yield', desc: 'Rasio hasil produk aktual di pabrik terhadap hasil teoretis stoikiometris' },
    ],
    applications: [
      'Pabrik Pupuk Urea/NPK (Sintesis amonia Haber–Bosch pada 400 °C, 200 atm) dan Pabrik Metanol (CO + 2H₂ → CH₃OH).',
      'Metalurgi Aluminium (Proses Bayer & Hall–Héroult) serta pemurnian baja rendah sulfur memakai kapur CaO.',
      'Kilang Migas & Petrokimia (Hydrodesulfurization HDS & Proses Claus pengubah H₂S menjadi sulfur elemental).',
    ],
    commonPitfall:
      'Menentukan pereaksi pembatas langsung dari massa (gram) terkecil tanpa mengonversinya ke mol dan membagi koefisien persamaan setara, atau menyamakan jumlah molekul dengan jumlah atom penyusunnya (1 mol H₂O memiliki 6,022×10²³ molekul namun 3 × 6,022×10²³ atom total).',
    secondExample: {
      problem:
        'Pembakaran sempurna propana: C₃H₈ + 5O₂ → 3CO₂ + 4H₂O (M_r C₃H₈ = 44, O₂ = 32, CO₂ = 44). Jika 22 gram C₃H₈ direaksikan dengan 64 gram O₂, tentukan pereaksi pembatas, massa CO₂, volume gas CO₂ pada STP, serta jumlah molekul CO₂ yang terbentuk (N_A = 6,022 × 10²³).',
      given: 'm(C₃H₈) = 22 g, m(O₂) = 64 g, V_m(STP) = 22,4 L/mol',
      steps: [
        'Hitung mol awal: n(C₃H₈) = 22 / 44 = 0,50 mol; n(O₂) = 64 / 32 = 2,0 mol.',
        'Bagi koefisien reaksi setara: C₃H₈ = 0,50 / 1 = 0,50; O₂ = 2,0 / 5 = 0,40 (< 0,50 ⇒ O₂ sebagai pereaksi pembatas!).',
        'Mol CO₂ terbentuk mengikuti O₂: n(CO₂) = (3/5) × 2,0 = 1,20 mol ⇒ massa CO₂ = 1,20 × 44 = 52,8 gram.',
        'Volume gas pada STP (0 °C, 1 atm): V_STP = 1,20 × 22,4 = 26,88 Liter.',
        'Jumlah molekul CO₂: N = 1,20 × 6,022 × 10²³ = 7,226 × 10²³ molekul.',
      ],
      answer: 'Pereaksi pembatas O₂ menghasilkan 52,8 g CO₂ (volume STP 26,88 L atau 7,226 × 10²³ molekul)',
    },
  },
  'sifat-koligatif-larutan': {
    deepNotes: [
      'Molalitas m (mol terlarut per kg pelarut) dipakai pada ΔT_b dan ΔT_f karena massa pelarut tidak memuai atau menyusut ketika suhu larutan berubah, berbeda dengan Molaritas M (mol/L) yang dipakai pada rumus tekanan osmotik π = M·R·T·i.',
      'Untuk elektrolit lemah berderajat ionisasi α, faktor van ’t Hoff dihitung lewat i = 1 + (n − 1)α di mana n merupakan jumlah total kation + anion dari satu satuan rumus garam.',
    ],
    variables: [
      { sym: 'm', desc: 'Molalitas larutan (mol zat terlarut per kg pelarut)' },
      { sym: 'i', desc: 'Faktor van ’t Hoff (jumlah partikel terdisosiasi; nonelektrolit i = 1)' },
      { sym: 'K_b, K_f', desc: 'Tetapan kenaikan titik didih & penurunan titik beku molal pelarut' },
      { sym: 'π', desc: 'Tekanan osmotik larutan (atm)' },
    ],
    applications: [
      'Desain sistem desalinasi air laut Reverse Osmosis (memerlukan P > π ≈ 27 atm).',
      'Formulasi cairan infus medis isotonis dan cairan pendingin antibeku radiator (coolant).',
    ],
    commonPitfall:
      'Lupa mengalikan faktor van ’t Hoff i untuk senyawa ionik seperti NaCl (i=2) atau MgCl₂ (i=3), maupun salah memakai kg larutan alih-alih kg pelarut pada molalitas.',
    secondExample: {
      problem:
        'Hitung tekanan osmotik larutan glukosa (nonelektrolit, i = 1) berkonsentrasi M = 0,25 mol/L pada suhu ruang 27 °C (300 K) dengan R = 0,08206 L·atm/(mol·K).',
      given: 'M = 0,25 M, T = 300 K, i = 1, R = 0,08206',
      steps: [
        'Gunakan rumus van ’t Hoff tekanan osmotik: π = M · R · T · i.',
        'Substitusi nilai: π = 0,25 × 0,08206 × 300 × 1.',
        'π = 0,25 × 24,618 ≈ 6,15 atm.',
      ],
      answer: 'Tekanan osmotik larutan glukosa 0,25 M pada 27 °C adalah π ≈ 6,15 atm',
    },
  },
  'hukum-laju-arrhenius': {
    deepNotes: [
      'Kaidah praktis industri menyatakan banyak reaksi fasa cair di dekat suhu ruang kecepatannya berlipat dua setiap kenaikan suhu ~10 °C, yang bersesuaian dengan energi aktivasi sekitar 50–55 kJ/mol pada persamaan Arrhenius.',
      'Katalis heterogen seperti platina pada knalpot kendaraan ataupun besi pada sintesis amonia mempercepat reaksi bukan dengan menaikkan suhu reaktan, melainkan menurunkan energi aktivasi transisi permukaan sehingga k tumbuh eksponensial pada suhu kerja lebih hemat energi.',
    ],
    variables: [
      { sym: 'k', desc: 'Konstanta laju reaksi (satuan bergantung orde reaksi)' },
      { sym: 'A', desc: 'Faktor pra-eksponensial / frekuensi tumbukan berorientasi tepat' },
      { sym: 'Eₐ', desc: 'Energi aktivasi minimum penghalang reaksi (J/mol atau kJ/mol)' },
      { sym: 'T', desc: 'Suhu mutlak reaksi dalam Kelvin (T = °C + 273,15)' },
    ],
    applications: [
      'Penentuan suhu operasi optimal reaktor kimia serta batas umur simpan produk obat/pangan (accelerated shelf-life testing).',
      'Perancangan konverter katalitik gas buang mesin otomotif.',
    ],
    commonPitfall:
      'Memasukkan suhu dalam °C ke dalam T atau menggunakan Eₐ dalam kJ/mol tanpa mengalikannya 1.000 agar cocok dengan R = 8,3145 J/(mol·K).',
    secondExample: {
      problem:
        'Suatu reaksi memiliki energi aktivasi Eₐ = 83,14 kJ/mol dan faktor frekuensi A = 2,0 × 10¹⁰ s⁻¹. Berapakah konstanta laju reaksi k pada suhu T = 500 K (R = 8,314 J/mol·K)?',
      given: 'Eₐ = 83.140 J/mol, R = 8,314 J/mol·K, T = 500 K, A = 2,0 × 10¹⁰ s⁻¹',
      steps: [
        'Hitung pangkat eksponen: −Eₐ / (RT) = −83.140 / (8,314 × 500) = −10.000 / 500 = −20,0.',
        'Hitung e^(−20) ≈ 2,061 × 10⁻⁹.',
        'Hitung k = A · e^(−20) = (2,0 × 10¹⁰) × (2,061 × 10⁻⁹) ≈ 41,2 s⁻¹.',
      ],
      answer: 'Konstanta laju reaksi pada suhu 500 K adalah k ≈ 41,2 s⁻¹',
    },
  },
  'induksi-faraday-transformator': {
    deepNotes: [
      'GGL induksi timbul tidak hanya ketika kuat medan magnet B berubah terhadap waktu, melainkan pula ketika luas kumparan A atau sudut orientasi θ berubah (Φ_B = B·A·cos θ)—sebagaimana prinsip kerja generator listrik AC yang memutar rotor kumparan di dalam medan stator.',
      'Pada transformator nyata, efisiensi tinggi (> 97%) dicapai dengan inti besi lunak berlaminasi tipis terisolasi (laminated silicon steel core) untuk memangkas kerugian arus pusar (eddy current) dan histeresis magnetik.',
    ],
    variables: [
      { sym: 'Φ_B = BA cos θ', desc: 'Fluks magnetik penembus satu lilitan kumparan (Weber = T·m²)' },
      { sym: 'ε', desc: 'GGL induksi hasil perubahan fluks terhadap waktu (Volt)' },
      { sym: 'N_p, N_s', desc: 'Jumlah lilitan kumparan primer dan sekunder transformator' },
    ],
    applications: [
      'Pembangkit listrik generator sinkron, trafo gardu distribusi PLN, dan pengisi daya nirkabel (wireless charging).',
      'Kompor induksi elektromagnetik dan sensor kecepatan pickup magnetik.',
    ],
    commonPitfall:
      'Mengira transformator dapat bekerja pada tegangan baterai DC murni; karena fluks DC tunak dΦ_B/dt = 0, tidak ada induksi tegangan di kumparan sekunder.',
    secondExample: {
      problem:
        'Kumparan berbentuk cincin sebanyak N = 200 lilitan memiliki fluks magnetik yang berubah seragam dari Φ₁ = 0,04 Wb menjadi Φ₂ = 0,01 Wb dalam selang waktu Δt = 0,15 detik. Hitung besar rata-rata GGL induksi yang terbangkitkan.',
      given: 'N = 200, ΔΦ = 0,01 − 0,04 = −0,03 Wb, Δt = 0,15 s',
      steps: [
        'Gunakan Hukum Faraday bentuk selisih rata-rata: ε = −N · (ΔΦ / Δt).',
        'Substitusi nilai: ε = −200 × (−0,03 / 0,15) = −200 × (−0,20) = +40 V.',
      ],
      answer: 'Besar GGL induksi rata-rata yang terbangkit pada kumparan adalah 40 Volt',
    },
  },
  'gravitasi-orbit-kepler': {
    deepNotes: [
      'Hukum III Kepler T² = (4π²/GM) r³ menghubungkan langsung ketinggian orbit satelit terhadap lama satu putarannya mengelilingi planet: semakin tinggi orbitnya, semakin lambat laju orbit v_orb maupun makin lama periodenya (satelit ISS pada h = 400 km mengitari Bumi hanya 92 menit, sedangkan satelit geostasioner di h = 35.786 km berperiode tepat 23 jam 56 menit mengikuti rotasi Bumi).',
      'Energi total orbit terikat bernilai negatif E = −GMm/(2r), sementara syarat tepat lepas ke tak hingga adalah E = 0 yang menuntut energi kinetik dua kali lebih besar daripada energi kinetik orbit melingkar.',
    ],
    variables: [
      { sym: 'r = R + h', desc: 'Jarak pusat ke pusat dari pusat massa planet ke satelit (m)' },
      { sym: 'v_orb', desc: 'Kelajuan tangensial orbit melingkar stabil √(GM / r) (m/s)' },
      { sym: 'v_esc', desc: 'Kecepatan lepas minimum dari gravitasi √2 · v_orb (m/s)' },
    ],
    applications: [
      'Penempatan satelit komunikasi geostasioner, GPS orbit menengah (MEO), dan stasiun luar angkasa LEO.',
      'Perhitungan manuver transfer orbit Hohmann antar-planet.',
    ],
    commonPitfall:
      'Menggunakan ketinggian permukaan h saja sebagai r pada rumus gaya gravitasi GMm/r², padahal jarak r wajib dihitung dari pusat planet (R_planet + h).',
    secondExample: {
      problem:
        'Sebuah satelit memiliki periode orbit 1 hari (24 jam) pada jarak pusat r₁. Menggunakan Hukum III Kepler, berapa periode orbit satelit kedua yang berada pada jarak r₂ = 0,25 r₁ (seperempat radius orbit satelit pertama)?',
      given: 'T₁ = 24 jam, r₂ / r₁ = 1/4 = 0,25',
      steps: [
        'Gunakan perbandingan Hukum III Kepler untuk planet induk yang sama: (T₂ / T₁)² = (r₂ / r₁)³.',
        '(T₂ / 24)² = (1/4)³ = 1/64.',
        'T₂ / 24 = √(1/64) = 1/8 ⇒ T₂ = 24 / 8 = 3,0 jam.',
      ],
      answer: 'Periode orbit satelit kedua adalah 3,0 jam',
    },
  },
  'distilasi-mccabe-thiele': {
    deepNotes: [
      'Volatilitas relatif α = (y_A/x_A) / (y_B/x_B) mengukur kemudahan dua komponen cairan dipisahkan melalui penguapan: α = 1 berarti campuran azeotrop tak terpisahkan lewat distilasi sederhana, sementara semakin besar α semakin sedikit tray (stage) yang dibutuhkan.',
      'Menaikkan rasio refluks R (mengembalikan lebih banyak kondensat puncak ke kolom) mengurangi jumlah tray investasi modal kolom, namun memperbesar beban energi kalor reboiler dan pendingin kondensor.',
    ],
    variables: [
      { sym: 'α', desc: 'Volatilitas relatif komponen ringan terhadap komponen berat' },
      { sym: 'R = L / D', desc: 'Rasio refluks aliran balik cairan terhadap laju produk distilat' },
      { sym: 'x_D, x_B', desc: 'Fraksi mol komponen ringan pada distilat puncak dan produk bawah' },
    ],
    applications: [
      'Fraksionasi minyak bumi mentah menjadi bensin, kerosin, dan diesel di kilang migas.',
      'Pemurnian bioetanol industri, pemisahan udara kriogenik (N₂/O₂), dan solvent recovery.',
    ],
    commonPitfall:
      'Mengoperasikan kolom di bawah rasio refluks minimum R_min; garis operasi memotong kurva kesetimbangan sehingga pemisahan hingga x_D mustahil dicapai bahkan dengan jumlah tray tak berhingga.',
    secondExample: {
      problem:
        'Campuran benzena–toluena bervolatilitas relatif α = 2,50 memiliki fraksi mol fasa cair benzena x = 0,40 di salah satu tray kolom distilasi. Hitung fraksi mol fasa uap setimbang y* benzena pada tray tersebut.',
      given: 'α = 2,50, x = 0,40',
      steps: [
        'Gunakan persamaan kesetimbangan biner: y* = (α · x) / [1 + (α − 1) · x].',
        'Pembilang: 2,50 × 0,40 = 1,00.',
        'Penyebut: 1 + (2,50 − 1) × 0,40 = 1 + 1,50 × 0,40 = 1 + 0,60 = 1,60.',
        'y* = 1,00 / 1,60 = 0,625 (uap diperkaya menjadi 62,5% benzena).',
      ],
      answer: 'Fraksi mol uap kesetimbangan pada tray tersebut adalah y* = 0,625 (62,5%)',
    },
  },
};
