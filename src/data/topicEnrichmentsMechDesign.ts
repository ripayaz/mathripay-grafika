import type { TopicEnrichment } from './topicEnrichmentsMath.ts';

export const MECH_DESIGN_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'desain-poros-asme': {
    deepNotes: [
      'Pada poros berputar, tegangan lentur akibat gaya radial roda gigi atau pulley mengalami siklus bolak-balik murni (σ_m = 0, σ_a = M·c/I) di setiap putaran, sedangkan torsi daya relatif mantap (τ_m = T·r/J).',
      'Jika poros membawa elemen berat di tengah bentangan, selain cek tegangan fatik von Mises wajib pula memeriksa defleksi lateral (≤ 0,0003 m/m jarak bantalan) dan sudut kemiringan di dudukan bantalan agar bantalan tidak cepat aus.'
    ],
    variables: [
      { sym: 'M, T', desc: 'Momen lentur maksimum dan torsi transmisi poros (N·m)' },
      { sym: 'K_f', desc: 'Faktor konsentrasi tegangan fatik akibat alur pasak/bahu poros' },
      { sym: 'σ_vm', desc: 'Tegangan ekuivalen von Mises gabungan lentur–torsi (MPa)' },
    ],
    applications: [
      'Perancangan poros utama gearbox industri, pompa sentrifugal, dan konveyor tambang.',
      'Penentuan ukuran pasak paralel DIN 6885 serta dudukan bahu bantalan.',
    ],
    commonPitfall:
      'Menghitung diameter poros hanya berdasarkan torsi murni τ = 16T/(πd³) dan melupakan momen lentur radial pulley/roda gigi serta konsentrasi tegangan di alur pasak.',
    secondExample: {
      problem:
        'Sebuah poros motor baja (batas aman ekuivalen S_e = 180 MPa) menyalurkan daya P = 15 kW pada n = 1.450 rpm sambil memikul momen lentur M = 110 N·m dengan faktor alur pasak K_f = 1,5. Hitung torsi T serta tegangan von Mises bila dipilih poros berdiameter d = 35 mm.',
      given: 'P = 15.000 W, n = 1.450 rpm, M = 110 N·m, K_f = 1,5, d = 0,035 m',
      steps: [
        'Hitung torsi T = (60 · P) / (2π · n) = (60 × 15.000) / (2π × 1.450) ≈ 98,79 N·m.',
        'Hitung tegangan lentur terkoreksi: σ_b = (32 · K_f · M) / (π d³) = (32 × 1,5 × 110) / (π × 0,035³) ≈ 39,23 MPa.',
        'Hitung tegangan geser puntir: τ = (16 · T) / (π d³) = (16 × 98,79) / (π × 0,035³) ≈ 11,74 MPa.',
        'Gabungkan dengan von Mises: σ_vm = √(39,23² + 3 × 11,74²) ≈ √(1539 + 413,5) ≈ 44,19 MPa (SF ≈ 4,0 terhadap 180 MPa).',
      ],
      answer: 'Torsi T = 98,79 N·m dan tegangan von Mises σ_vm ≈ 44,2 MPa pada d = 35 mm',
    },
  },
  'bantalan-gelinding-umur': {
    deepNotes: [
      'Reliabilitas 90% (L₁₀) berarti 90% populasi bantalan identik mampu melampaui jumlah putaran tersebut sebelum muncul spalling kelelahan pertama. Untuk aplikasi kritis dengan keandalan lebih tinggi (misalnya 99%), faktor koreksi keandalan ISO 281 a₁ = 0,25 diterapkan.',
      'Pada kecepatan sangat tinggi, pelumasan elastohidrodinamik (EHL) dan batas putaran termal bantalan wajib diverifikasi bersama katalog produsen (SKF/NSK/FAG).'
    ],
    variables: [
      { sym: 'C', desc: 'Kapasitas beban dinamis dasar katalog bantalan (kN)' },
      { sym: 'P', desc: 'Beban dinamis ekuivalen hasil kombinasi F_r dan F_a (kN)' },
      { sym: 'L₁₀h', desc: 'Umur operasi nominal pada keandalan 90% (jam kerja)' },
    ],
    applications: [
      'Pemilihan bantalan motor listrik, pompa proses kontinyu (target ≥ 25.000 jam), dan spindel CNC.',
      'Evaluasi peningkatan umur mesin saat beban radial sabuk-V dikurangi.',
    ],
    commonPitfall:
      'Mengira umur bantalan turun linear saat beban naik dua kali lipat—pada bantalan bola (p = 3), menggandakan beban justru memangkas umur hingga tersisa 1/8 (12,5%) saja!',
    secondExample: {
      problem:
        'Sebuah bantalan rol (roller bearing, p = 10/3) memiliki kapasitas dinamis katalog C = 48 kN dan memikul beban radial murni F_r = 8 kN pada putaran n = 1.000 rpm. Hitung umur nominal L₁₀ (juta putaran) dan L₁₀h (jam).',
      given: 'C = 48 kN, P = F_r = 8 kN, p = 10/3, n = 1.000 rpm',
      steps: [
        'Hitung rasio kapasitas terhadap beban: C / P = 48 / 8 = 6.',
        'Hitung umur putaran L₁₀ = 6^(10/3) ≈ 6^3,333 ≈ 392,7 juta putaran.',
        'Konversi ke jam kerja: L₁₀h = (392,7 × 10⁶) / (60 × 1.000) ≈ 6.545 jam.',
      ],
      answer: 'Umur nominal L₁₀ ≈ 392,7 juta putaran atau sekitar 6.545 jam kerja kontinu',
    },
  },
  'transmisi-sabuk-v-rantai': {
    deepNotes: [
      'Sudut alur pulley V-belt umumnya 34°–38°, sehingga faktor aksi baji 1/sin(β/2) menaikkan gesekan efektif sekitar 3 kali lipat dibanding sabuk datar pada tegangan tarik awal yang sama.',
      'Sudut kontak θ₁ pada pulley kecil disarankan minimal 120° agar selip tidak terjadi; bila jarak sumbu terlalu pendek dan rasio besar, disarankan memakai idler pulley atau sabuk lebih banyak.'
    ],
    variables: [
      { sym: 'T₁, T₂', desc: 'Gaya tarik sabuk sisi kencang dan sisi kendor (N)' },
      { sym: 'θ₁', desc: 'Sudut lilitan kontak pada pulley penggerak kecil (rad atau °)' },
      { sym: 'L_p', desc: 'Panjang keliling pitch standar sabuk-V (mm)' },
    ],
    applications: [
      'Penggerak kompresor udara, kipas HVAC blower, pompa lumpur, dan mesin bubut konvensional.',
      'Reduksi putaran motor induksi 1.450 rpm menuju putaran rendah tanpa gearbox mahal.',
    ],
    commonPitfall:
      'Mengabaikan gaya tarik radial T₁ + T₂ ke poros motor dan bantalan; ketegangan sabuk berlebihan sering menjadi penyebab utama patahnya poros atau rusaknya bantalan motor.',
    secondExample: {
      problem:
        'Transmisi sabuk-V berkecepatan linier v = 16 m/s menyalurkan daya P = 12,8 kW. Bila perbandingan tarik sisi kencang/kendor T₁/T₂ = 5, hitung besar gaya tarik sisi kencang T₁ dan sisi kendor T₂.',
      given: 'P = 12.800 W, v = 16 m/s, T₁/T₂ = 5',
      steps: [
        'Hitung gaya tarik efektif neto: T₁ − T₂ = P / v = 12.800 / 16 = 800 N.',
        'Substitusi T₁ = 5 T₂ ke persamaan neto: 5 T₂ − T₂ = 800 ⇒ 4 T₂ = 800 ⇒ T₂ = 200 N.',
        'Hitung sisi kencang: T₁ = 5 × 200 = 1.000 N.',
      ],
      answer: 'Gaya tarik sisi kencang T₁ = 1.000 N dan sisi kendor T₂ = 200 N',
    },
  },
  'sambungan-las-struktur': {
    deepNotes: [
      'Dalam analisis sambungan las eksentrik (metode elastis konservatif), seluruh segmen las diperlakukan sebagai garis berlebar satuan untuk menghitung luas A_w = t_e·L_total dan momen inersia polar satuan J_u terlebih dahulu sebelum dikalikan tebal leher a = 0,707h.',
      'Untuk pengelasan struktural baja karbon rendah–menengah (A36/SS400), elektroda AWS E7018 memiliki kekuatan tarik F_EXX = 482 MPa (70 ksi) dengan batas tegangan geser izin 0,30 F_EXX = 144,6 MPa.'
    ],
    variables: [
      { sym: 'h, a', desc: 'Ukuran kaki las fillet (mm) dan tebal leher efektif (a = 0,707h)' },
      { sym: 'τ′, τ″', desc: 'Tegangan geser langsung primer dan tegangan geser puntir sekunder (MPa)' },
      { sym: 'τ_R', desc: 'Resultan vektor tegangan di sudut jalur las paling kritis (MPa)' },
    ],
    applications: [
      'Desain dudukan motor listrik, braket penopang pipa, dan rangka crane/hoist pabrik.',
      'Verifikasi ukuran las minimum agar lolos inspeksi standar AWS D1.1.',
    ],
    commonPitfall:
      'Menggunakan ukuran kaki las h secara langsung sebagai luas penampang geser tanpa mengalikannya dengan faktor 0,707 (sin 45°) untuk tebal leher efektif.',
    secondExample: {
      problem:
        'Sebuah pelat memikul beban tarik aksial murni simetris F = 60 kN melalui dua jalur las fillet paralel sepanjang masing-masing L = 75 mm (total panjang 150 mm) dengan ukuran kaki las h = 8 mm. Hitung tegangan geser leher las τ′.',
      given: 'F = 60.000 N, L_total = 150 mm, h = 8 mm ⇒ a = 0,707 × 8 = 5,656 mm',
      steps: [
        'Hitung luas bidang geser efektif las: A_w = a × L_total = 5,656 × 150 = 848,4 mm².',
        'Karena beban simetris tanpa eksentrisitas (e = 0), hanya bekerja geser primer: τ′ = F / A_w.',
        'τ′ = 60.000 / 848,4 ≈ 70,72 MPa (jauh di bawah batas izin E70xx 144,6 MPa, SF ≈ 2,04).',
      ],
      answer: 'Tegangan geser efektif las sebesar τ′ ≈ 70,7 MPa (aman dengan SF ≈ 2,04)',
    },
  },
  'kopling-rem-gesek': {
    deepNotes: [
      'Teori Uniform Pressure berlaku untuk pelat baru yang sangat rata dan kaku (r_f = (2/3)(rₒ³−rᵢ³)/(rₒ²−rᵢ²)), sedangkan teori Uniform Wear berlaku setelah pelat mengalami keausan merata dan selalu menghasilkan estimasi torsi sedikit lebih kecil sehingga lebih aman (konservatif) dipakai dalam desain.',
      'Selain kapasitas torsi, perancang rem wajib memeriksa produk p·v (tekanan × kecepatan selip) agar kampas tidak mengalami fading akibat suhu berlebih.'
    ],
    variables: [
      { sym: 'rᵢ, rₒ', desc: 'Radius dalam dan radius luar permukaan kampas gesek (mm)' },
      { sym: 'r_f', desc: 'Jari-jari gesek efektif pengali gaya tekan aksial (mm)' },
      { sym: 'p_maks', desc: 'Tekanan kontak lokal maksimum di tepi dalam rᵢ (MPa)' },
    ],
    applications: [
      'Perancangan kopling pelat tunggal/ganda transmisi otomotif serta rem cakram industri.',
      'Pembatas torsi pengaman (torque limiter) pada mesin pengaduk dan konveyor.',
    ],
    commonPitfall:
      'Membuat rasio rᵢ / rₒ terlalu kecil (< 0,45)—bagian dekat sumbu hampir tidak menyumbang torsi namun justru memicu tekanan lokal p_maks sangat tinggi dan keausan tak merata.',
    secondExample: {
      problem:
        'Sebuah kopling pelat ganda (n = 2 bidang gesek) mempunyai kampas berdiameter dalam 160 mm (rᵢ = 0,08 m) dan luar 280 mm (rₒ = 0,14 m), koefisien gesek μ = 0,30, serta gaya tekan pegas Fₐ = 5.000 N. Hitung kapasitas torsi kopling menurut teori Uniform Wear.',
      given: 'n = 2, rᵢ = 0,08 m, rₒ = 0,14 m, μ = 0,30, Fₐ = 5.000 N',
      steps: [
        'Hitung jari-jari gesek efektif Uniform Wear: r_f = (rₒ + rᵢ)/2 = (0,14 + 0,08)/2 = 0,11 m.',
        'Hitung torsi total: T = n · μ · Fₐ · r_f = 2 × 0,30 × 5.000 × 0,11 = 330 N·m.',
      ],
      answer: 'Kapasitas torsi kopling pelat ganda tersebut sebesar T = 330 N·m',
    },
  },
  'pegas-heliks-tekan': {
    deepNotes: [
      'Faktor Wahl K_w menggabungkan faktor konsentrasi tegangan kelengkungan kawat dengan tegangan geser transversal langsung F/A. Ketika indeks pegas C < 4, faktor Wahl melonjak tajam dan kawat berisiko retak saat dibentuk.',
      'Pada pegas tekan dengan ujung diratakan dan digerinda (squared and ground ends), jumlah total lilitan N_t = N_a + 2 dan panjang padat (solid height) adalah L_s = N_t · d.'
    ],
    variables: [
      { sym: 'C = D/d', desc: 'Indeks pegas (perbandingan diameter lilitan rata-rata vs kawat)' },
      { sym: 'K_w', desc: 'Faktor koreksi kelengkungan & geser langsung Wahl' },
      { sym: 'k', desc: 'Konstanta kekakuan pegas (N/mm) berbanding lurus d⁴' },
    ],
    applications: [
      'Pegas katup mesin bakar (valve spring), suspensi koil kendaraan, dan katup pengaman boiler.',
      'Aktuator mekanis pengembali (return spring) pada press stamping.',
    ],
    commonPitfall:
      'Melupakan pangkat empat pada diameter kawat d⁴ saat menyetel kekakuan pegas k—mengubah diameter kawat dari 4 mm ke 5 mm meningkatkan kekakuan sebesar (5/4)⁴ = 2,44 kali lipat!',
    secondExample: {
      problem:
        'Sebuah pegas heliks tekan baja (G = 79.300 MPa) memiliki diameter kawat d = 5 mm, diameter rata-rata lilitan D = 40 mm, dan N_a = 8 lilitan aktif. Hitung faktor Wahl K_w, kekakuan pegas k, dan tegangan geser maksimum saat dibebani F = 600 N.',
      given: 'd = 5 mm, D = 40 mm, N_a = 8, G = 79.300 MPa, F = 600 N',
      steps: [
        'Hitung indeks pegas C = D / d = 40 / 5 = 8.',
        'Hitung faktor Wahl: K_w = (4(8)−1)/(4(8)−4) + 0,615/8 = 31/28 + 0,0769 = 1,184.',
        'Hitung kekakuan: k = (79.300 × 5⁴) / (8 × 40³ × 8) = 49.562.500 / 4.096.000 ≈ 12,10 N/mm.',
        'Hitung tegangan geser maksimum: τ_maks = 1,184 × (8 × 600 × 40) / (π × 5³) ≈ 578,8 MPa.',
      ],
      answer: 'K_w ≈ 1,184, kekakuan k ≈ 12,1 N/mm, dan τ_maks ≈ 578,8 MPa',
    },
  },
  'roda-gigi-lurus-lewis': {
    deepNotes: [
      'Dalam sistem metrik ISO/DIN, ukuran gigi dinyatakan dengan modul m = d / z (mm). Agar dua roda gigi dapat berpasangan dengan baik, keduanya wajib memiliki modul m dan sudut tekan (umumnya 20°) yang identik.',
      'Selain cek lentur akar gigi (Lewis/AGMA bending), roda gigi berkecepatan tinggi juga dicek terhadap kelelahan permukaan (pitting) menggunakan tegangan kontak Hertzian AGMA.'
    ],
    variables: [
      { sym: 'm', desc: 'Modul metrik roda gigi (rasio diameter pitch d terhadap jumlah gigi z, mm)' },
      { sym: 'F_t', desc: 'Gaya tangensial penggerak torsi di lingkaran pitch (N)' },
      { sym: 'Y, K_v', desc: 'Faktor bentuk geometri gigi Lewis dan faktor dinamis kecepatan' },
    ],
    applications: [
      'Perancangan kotak reduksi kecepatan (speed reducer gearbox), mesin perkakas bubut, dan winch.',
      'Penentuan material perlakuan panas (carburizing / induction hardening) pada gigi transmisi.',
    ],
    commonPitfall:
      'Mengabaikan faktor kecepatan dinamis K_v pada putaran tinggi—benturan antar gigi saat masuk kontak di garis pitch dapat menggandakan beban efektif gigi.',
    secondExample: {
      problem:
        'Sebuah pinion baja z₁ = 20 gigi dengan modul m = 4 mm (d₁ = 80 mm) menyalurkan torsi T₁ = 160 N·m pada kecepatan keliling v = 4 m/s (K_v = 6,1/(6,1+4) = 0,604), faktor Lewis Y = 0,32, dan lebar muka gigi b = 40 mm. Hitung tegangan lentur akar gigi σ_b.',
      given: 'd₁ = 0,08 m, T₁ = 160 N·m, m = 4 mm, b = 40 mm, Y = 0,32, K_v = 0,604',
      steps: [
        'Hitung gaya tangensial F_t = 2 T₁ / d₁ = (2 × 160) / 0,08 = 4.000 N.',
        'Substitusi ke persamaan Lewis: σ_b = F_t / (b · m · Y · K_v).',
        'σ_b = 4.000 / (40 × 4 × 0,32 × 0,604) = 4.000 / 30,92 ≈ 129,4 MPa.',
      ],
      answer: 'Tegangan lentur akar gigi sebesar σ_b ≈ 129,4 MPa',
    },
  },
  'bejana-tekan-asme-viii': {
    deepNotes: [
      'ASME Sec. VIII Div. 1 UG-27 menggunakan rumus berdinding tipis terkoreksi P·R / (S·E − 0,6P) untuk tegangan melingkar (hoop stress) karena pada silinder bertekanan, tegangan hoop dua kali lebih besar daripada tegangan aksial.',
      'Untuk tutup ujung berbentuk 2:1 ellipsoidal (UG-32), ketebalan yang dibutuhkan hampir sama dengan tebal shell silinder sehingga sangat efisien untuk tangki bertekanan menengah hingga tinggi.'
    ],
    variables: [
      { sym: 'P', desc: 'Tekanan desain internal gauge (MPa, 1 MPa = 10 bar)' },
      { sym: 'S, E', desc: 'Tegangan izin pelat material (MPa) dan efisiensi sambungan las (0,70–1,00)' },
      { sym: 'CA', desc: 'Corrosion allowance atau cadangan pengikisan korosi sepanjang umur pakai (mm)' },
    ],
    applications: [
      'Perancangan tangki penerima udara kompresor (air receiver), ketel uap, dan separator migas.',
      'Verifikasi uji hidrostatik (1,3 × MAWP) dan inspeksi ketebalan ultrasonik berkala.',
    ],
    commonPitfall:
      'Mengisi diameter luar atau jari-jari dalam tanpa memasukkan tambahan Corrosion Allowance (CA) ke rumus saat memeriksa MAWP aktual pada kondisi terkorosi.',
    secondExample: {
      problem:
        'Sebuah bejana tekan silinder berdiameter dalam Dᵢ = 1.000 mm (R = 500 mm) dirancang untuk tekanan P = 1,5 MPa (15 bar) menggunakan pelat SA-516 Gr.70 (S = 138 MPa), efisiensi las E = 0,85, dan toleransi korosi CA = 2 mm. Hitung tebal pelat minimum shell.',
      given: 'P = 1,5 MPa, R = 500 mm, S = 138 MPa, E = 0,85, CA = 2 mm',
      steps: [
        'Hitung tebal minimum murni ASME UG-27: t = (P · R) / (S · E − 0,6 P).',
        't = (1,5 × 500) / (138 × 0,85 − 0,6 × 1,5) = 750 / (117,3 − 0,9) = 750 / 116,4 ≈ 6,44 mm.',
        'Tambahkan toleransi korosi CA = 2 mm: t_req = 6,44 + 2,0 = 8,44 mm.',
        'Bulatkan ke ukuran pelat baja komersial terdekat di atasnya yaitu 10 mm.',
      ],
      answer: 'Tebal minimum butuh 8,44 mm sehingga dipilih pelat standar 10 mm',
    },
  },
  'bantalan-distribusi-beban-stribeck': {
    deepNotes: [
      'Pendekatan Stribeck (q = Q_maks · cos^(3/2)(ψ) untuk bantalan bola dan cos^(1,1)(ψ) untuk bantalan rol) menunjukkan bahwa pada celah radial nol hampir separuh busur bantalan (±90°) menerima beban tekan, namun adanya celah internal standar mempersempit zona beban menjadi sekitar ±70° sehingga faktor puncak naik dari 4,37 menjadi 5,0.',
      'Dalam pemantauan kondisi mesin industri (Condition-Based Monitoring), sensor akselerometer membaca puncak spektrum pada BPFO (cacat cincin luar), BPFI (cacat cincin dalam), dan BSF (cacat bola/rol) jauh sebelum bantalan mengalami macet atau keretakan fatal.'
    ],
    variables: [
      { sym: 'Q_maks', desc: 'Beban kontak Hertzian maksimum pada elemen gelinding paling bawah (kN)' },
      { sym: 'd, D_m', desc: 'Diameter elemen bola/rol dan diameter lingkaran pitch bantalan (mm)' },
      { sym: 'BPFO, BPFI', desc: 'Frekuensi lewat elemen pada lintasan luar dan lintasan dalam (Hz)' },
    ],
    applications: [
      'Diagnostik getaran motor listrik, blower kilang, dan spindel mesin perkakas CNC.',
      'Pemilihan pelumas gemuk (grease) vs oli sirkulasi berdasarkan parameter kecepatan d·n (mm·rpm).',
    ],
    commonPitfall:
      'Mengira seluruh Z bola dalam bantalan memikul beban radial secara merata F_r / Z—pada kenyataannya hanya bola di zona tekan bawah yang bekerja dan bola terbawah memikul sekitar 5·F_r / Z.',
    secondExample: {
      problem:
        'Sebuah bantalan rol silinder memiliki Z = 12 rol berdiameter d = 14 mm, diameter pitch D_m = 70 mm (d/D_m = 0,20), dan beroperasi pada putaran poros nᵢ = 1.500 rpm (f_r = 25 Hz) dengan beban radial F_r = 12 kN. Hitung beban rol puncak Q_maks (faktor Stribeck rol 4,6), BPFO, dan BPFI.',
      given: 'Z = 12, d/D_m = 0,20, F_r = 12 kN, f_r = 25 Hz',
      steps: [
        'Hitung beban puncak rol: Q_maks ≈ (4,6 · F_r) / Z = (4,6 × 12) / 12 = 4,6 kN.',
        'Hitung BPFO (outer race): BPFO = (Z / 2) · f_r · (1 − d/D_m) = 6 × 25 × (1 − 0,20) = 150 × 0,80 = 120 Hz.',
        'Hitung BPFI (inner race): BPFI = (Z / 2) · f_r · (1 + d/D_m) = 6 × 25 × (1 + 0,20) = 150 × 1,20 = 180 Hz.',
      ],
      answer: 'Q_maks = 4,6 kN, BPFO = 120 Hz, dan BPFI = 180 Hz',
    },
  },
  'roda-gigi-heliks-planet': {
    deepNotes: [
      'Pada roda gigi heliks, sudut tekan normal standar α_n = 20° menghasilkan rasio gaya radial F_r = F_t · tan α_n / cos β. Makin besar sudut heliks β (umumnya 15°–30°), kontak antar gigi berlangsung makin halus (rasio kontak aksial meningkat), namun komponen dorong aksial F_a = F_t · tan β ikut membesar sehingga memerlukan bantalan rol tirus atau bantalan bola kontak sudut.',
      'Untuk rangkaian planet satu tingkat, ketiga anggota (Sun, Carrier, Ring) dihubungkan oleh persamaan Willis (ω_r − ω_c)/(ω_s − ω_c) = −Z_s/Z_r. Agar N_p buah roda gigi planet dapat dipasang simetris mengelilingi sumbu, jumlah gigi wajib memenuhi syarat koaksial Z_r = Z_s + 2Z_p serta (Z_s + Z_r)/N_p berupa bilangan bulat.'
    ],
    variables: [
      { sym: 'β, m_n, m_t', desc: 'Sudut heliks (°), modul normal katalog (mm), dan modul transversal (mm)' },
      { sym: 'F_t, F_r, F_a', desc: 'Gaya tangensial, radial, dan dorong aksial roda gigi heliks (N)' },
      { sym: 'Z_s, Z_p, Z_r', desc: 'Jumlah gigi Sun, Planet, dan Ring internal pada planetary gearset' },
    ],
    applications: [
      'Girboks transmisi heliks kecepatan tinggi (otomotif, turbin angin, kompresor sentrifugal).',
      'Reduktor planet kompak pada hub roda alat berat, aktuator robotik, dan transmisi otomatis.',
    ],
    commonPitfall:
      'Memakai diameter pitch roda gigi heliks m_n · z tanpa dibagi cos β; diameter pitch yang benar pada bidang putar adalah d = (m_n / cos β) · z.',
    secondExample: {
      problem:
        'Sebuah pinion heliks memiliki sudut heliks β = 25°, sudut tekan normal α_n = 20°, modul normal m_n = 4 mm, jumlah gigi z₁ = 20, dan menyalurkan torsi T = 200 N·m. Hitung diameter pitch d₁, gaya tangensial F_t, dan gaya dorong aksial F_a.',
      given: 'β = 25°, α_n = 20°, m_n = 4 mm, z₁ = 20, T = 200 N·m',
      steps: [
        'Hitung modul transversal: m_t = m_n / cos 25° = 4 / 0,9063 ≈ 4,4135 mm.',
        'Hitung diameter pitch: d₁ = m_t · z₁ = 4,4135 × 20 ≈ 88,27 mm (r₁ = 0,04414 m).',
        'Hitung gaya tangensial: F_t = T / r₁ = 200 / 0,04414 ≈ 4.531,5 N.',
        'Hitung gaya dorong aksial: F_a = F_t · tan 25° = 4.531,5 × 0,4663 ≈ 2.113 N.',
      ],
      answer: 'd₁ ≈ 88,3 mm, gaya tangensial F_t ≈ 4.532 N, dan gaya dorong aksial F_a ≈ 2.113 N',
    },
  },
  'mekanisme-engkol-peluncur-3d': {
    deepNotes: [
      'Percepatan piston pada Titik Mati Atas (θ = 0°) bernilai a_p = rω²(1 + λ), lebih besar dibandingkan besar percepatan di Titik Mati Bawah (θ = 180°) yaitu rω²(1 − λ) karena sudut batang hubung asimetris terhadap gerakan bolak-balik.',
      'Roda gila (flywheel) menyimpan energi kinetik saat langkah ekspansi bertenaga tinggi dan melepaskannya selama langkah kompresi/isap sehingga fluktuasi kecepatan sudut C_s = (ω_maks − ω_min)/ω_avg tetap halus.'
    ],
    variables: [
      { sym: 'r, L, λ', desc: 'Jari-jari engkol (mm), panjang batang hubung (mm), dan rasio λ = r/L' },
      { sym: 'β', desc: 'Sudut miring batang hubung terhadap sumbu silinder (sin β = λ sin θ)' },
      { sym: 'F_n, T(θ)', desc: 'Gaya dorong samping ke dinding silinder (kN) dan torsi engkol sesaat (N·m)' },
    ],
    applications: [
      'Mesin piston pembakaran dalam (motor bensin/diesel), pompa piston tekanan tinggi, dan mesin press engkol.',
      'Penentuan ukuran roda gila (momen inersia I) untuk membatasi koefisien fluktuasi putaran.',
    ],
    commonPitfall:
      'Membuat rasio L/r terlalu pendek (< 2,5); batang hubung yang terlalu pendek menghasilkan sudut β sangat besar sehingga gaya gesek samping piston ke dinding silinder (F_n) melonjak drastis dan memicu keausan oval silinder.',
    secondExample: {
      problem:
        'Pada posisi sudut engkol θ = 30°, gaya dorong gas di atas kepala piston F_g = 12 kN bekerja pada mekanisme dengan λ = r/L = 0,25 dan jari-jari engkol r = 40 mm (0,04 m). Hitung sudut miring batang hubung β, gaya samping ke dinding silinder F_n, serta torsi sesaat poros engkol T.',
      given: 'θ = 30°, F_g = 12.000 N, λ = 0,25, r = 0,04 m',
      steps: [
        'Hitung sudut miring batang hubung: sin β = λ sin 30° = 0,25 × 0,5 = 0,125 ⇒ β ≈ 7,18° (cos β ≈ 0,9922).',
        'Hitung gaya dorong samping ke dinding silinder: F_n = F_g tan β = 12.000 × (0,125 / 0,9922) ≈ 1.512 N.',
        'Hitung torsi engkol sesaat: T = F_g · r · sin(θ + β) / cos β = 12.000 × 0,04 × sin(37,18°) / 0,9922.',
        'T = 480 × 0,6043 / 0,9922 ≈ 292,3 N·m.',
      ],
      answer: 'Sudut β ≈ 7,18°, gaya samping F_n ≈ 1.512 N, dan torsi sesaat engkol T ≈ 292,3 N·m',
    },
  },
  'poros-transmisi-gearbox-3d': {
    deepNotes: [
      'Pada perakitan gearbox nyata, bantalan gelinding ditempatkan di kedua sisi berdekatan dengan roda gigi untuk meminimalkan lengan momen lentur (M = F_gear · a·b / L) sehingga defleksi poros di garis kontak gigi tetap di bawah 0,05 mm.',
      'Desain bertingkat pada poros (stepped shaft) bukan hanya menyediakan bahu penahan aksial bagi cincin dalam bantalan dan hub roda gigi, melainkan juga memusatkan diameter besar hanya pada bentangan bermomen lentur tinggi.'
    ],
    variables: [
      { sym: 'z₁, z₂, i', desc: 'Jumlah gigi pinion, jumlah gigi roda gigi digerakkan, dan rasio reduksi i = z₂/z₁' },
      { sym: 'F_t, T₂', desc: 'Gaya tangensial di lingkaran pitch (N) dan torsi poros keluaran (N·m)' },
      { sym: 'σ_vm, SF', desc: 'Tegangan ekuivalen von Mises gabungan lentur–torsi (MPa) dan faktor aman' },
    ],
    applications: [
      'Perancangan unit kotak reduksi (speed reducer) konveyor tambang, mixer industri, dan penggerak derek.',
      'Visualisasi tata letak pasak, bahu poros, dan pasangan bantalan untuk instruksi perakitan mekanik.',
    ],
    commonPitfall:
      'Memasang dua roda gigi berjarak sangat jauh dari dudukan bantalan—momen lentur M meningkat linear terhadap jarak bentangan sehingga poros melengkung berlebih dan memakan ujung gigi (edge loading).',
    secondExample: {
      problem:
        'Sebuah pinion z₁ = 20 gigi bermodul m = 4 mm (diameter pitch d₁ = 80 mm) memikul torsi input T₁ = 120 N·m pada poros baja berdiameter d = 35 mm yang mengalami momen lentur puncak M = 180 N·m dengan faktor bahu K_f = 1,4. Hitung gaya tangensial F_t dan tegangan von Mises poros σ_vm.',
      given: 'd₁ = 0,08 m, T₁ = 120 N·m, d = 0,035 m, M = 180 N·m, K_f = 1,4',
      steps: [
        'Hitung gaya tangensial di lingkaran pitch: F_t = 2 T₁ / d₁ = (2 × 120) / 0,08 = 3.000 N (3,0 kN).',
        'Hitung tegangan lentur terkoreksi di bahu poros: σ_b = (32 · K_f · M) / (π d³) = (32 × 1,4 × 180) / (π × 0,035³) ≈ 59,90 MPa.',
        'Hitung tegangan geser torsi: τ = (16 · T₁) / (π d³) = (16 × 120) / (π × 0,035³) ≈ 14,26 MPa.',
        'Gabungkan dengan von Mises: σ_vm = √(59,90² + 3 × 14,26²) ≈ √(3.588 + 610) ≈ 64,79 MPa.',
      ],
      answer: 'Gaya tangensial F_t = 3.000 N dan tegangan von Mises poros σ_vm ≈ 64,8 MPa',
    },
  },
  'mekanisme-cam-follower-pegas-3d': {
    deepNotes: [
      'Pada mesin putaran tinggi, profil cam Sikloidal [s = h(θ/β − sin(2πθ/β)/(2π))] lebih unggul daripada Harmonik Sederhana karena percepatannya bernilai tepat nol pada awal dan akhir gerak (jerk berhingga), sehingga mengurangi kebisingan dan keausan pitting di kaki lobus cam.',
      'Jika gaya perlambatan inersia follower m·|a_neg| melebihi gaya tekan pegas (F₀ + k·s), terjadilah fenomena cam follower jump yang memicu ketukan keras (valve float) dan hilangnya kompresi silinder.'
    ],
    variables: [
      { sym: 'h, β', desc: 'Tinggi angkat maksimum follower (mm) dan sudut durasi naik cam (rad)' },
      { sym: 'k, F₀', desc: 'Kekakuan pegas heliks pengembali (N/mm) dan gaya preload awal terpasang (N)' },
      { sym: 'm·|a_neg|', desc: 'Gaya inersia pelepasan kontak follower di puncak lobus cam (N)' },
    ],
    applications: [
      'Sistem penggerak katup mesin pembakaran dalam (SOHC/DOHC valve train) dengan roller tappet.',
      'Mekanisme pengumpan, pemotong, dan penyortir kecepatan tinggi pada lini otomasi industri.',
    ],
    commonPitfall:
      'Memakai pegas terlalu lemah atau preload F₀ terlalu kecil untuk mengejar torsi penggerak rendah—pada putaran puncak n tinggi, percepatan balik meningkat kuadratik (∝ ω²) sehingga katup melompat tidak kembali tepat waktu.',
    secondExample: {
      problem:
        'Bandingkan laju puncak follower v_maks antara profil Harmonik (SHM) dan profil Sikloidal untuk angkat h = 15 mm, durasi naik β = π rad (180°), dan kecepatan sudut cam ω = 120 rad/s.',
      given: 'h = 0,015 m, β = π rad, ω = 120 rad/s',
      steps: [
        'Untuk profil Harmonik (SHM): v_maks = (π / 2) · (h · ω) / β = (π / 2) × (0,015 × 120) / π = 0,5 × 1,80 = 0,90 m/s.',
        'Untuk profil Sikloidal: v_maks = 2 · (h · ω) / β = 2 × (0,015 × 120) / π = 3,60 / 3,1416 ≈ 1,146 m/s.',
        'Profil Sikloidal memiliki kecepatan puncak ~27% lebih tinggi tetapi menghilangkan lonjakan percepatan tak hingga (zero-jerk) di batas awal dan akhir angkat.',
      ],
      answer: 'v_maks Harmonik = 0,90 m/s dan v_maks Sikloidal ≈ 1,15 m/s',
    },
  },
  'turbin-aksial-rotor-3d': {
    deepNotes: [
      'Pada turbin impuls satu tingkat sederhana (De Laval), efisiensi diagram sudu mencapai puncaknya η_b,maks = cos²α₁ tepat ketika rasio kecepatan sudu terhadap jet fluida memenuhi kondisi optimal U / C₁ = (cos α₁) / 2.',
      'Barisan sudu stator (nozel) mengubah energi tekanan/entalpi panas menjadi energi kinetik kecepatan tinggi bersudut miring α₁, sedangkan barisan sudu rotor mengubah momentum sudut pusaran fluida menjadi torsi putar poros T = ṁ · r_m · ΔC_u.'
    ],
    variables: [
      { sym: 'U, C₁, W₁', desc: 'Kecepatan keliling sudu rotor, kecepatan mutlak nozel, dan kecepatan relatif masuk rotor (m/s)' },
      { sym: 'α₁, β₂', desc: 'Sudut pancar nozel stator dan sudut buang sudu rotor terhadap arah tangensial (°)' },
      { sym: 'w_Euler, η_b', desc: 'Kerja spesifik per satuan massa gas/uap (kJ/kg) dan efisiensi diagram sudu (%)' },
    ],
    applications: [
      'Turbin uap pembangkit listrik tenaga uap (PLTU), panas bumi (PLTP), dan turbin gas pesawat/industri.',
      'Analisis segitiga kecepatan dan penyetelan sudut nozel untuk mengoptimalkan transfer energi per tingkat.',
    ],
    commonPitfall:
      'Memutar rotor terlalu lambat atau jauh melampaui ½ C₁ cos α₁—selisih vektor U dan C_u1 membesar sehingga sudut datang relatif terhadap ujung sudu rotor meleset dan memicu rugi kejut (incidence loss) yang menjatuhkan efisiensi turbin.',
    secondExample: {
      problem:
        'Suatu turbin impuls aksial memiliki sudut nozel stator α₁ = 20° (cos 20° ≈ 0,9397) dan kecepatan semburan uap keluar nozel C₁ = 450 m/s. Tentukan kecepatan keliling sudu optimal U_opt agar efisiensi diagram maksimum serta hitung nilai η_b,maks.',
      given: 'α₁ = 20°, C₁ = 450 m/s',
      steps: [
        'Kondisi optimal rasio kecepatan sudu turbin impuls: U_opt / C₁ = (cos α₁) / 2 = 0,9397 / 2 ≈ 0,4698.',
        'Hitung kecepatan keliling optimal sudu rotor: U_opt = 0,4698 × 450 ≈ 211,4 m/s.',
        'Hitung efisiensi diagram maksimum teoretis (sudu tanpa gesekan simetris): η_b,maks = cos²(20°) = (0,9397)² ≈ 0,8830 (88,3%).',
      ],
      answer: 'Kecepatan sudu optimal U_opt ≈ 211,4 m/s dengan efisiensi diagram maksimum 88,3%',
    },
  },
};
