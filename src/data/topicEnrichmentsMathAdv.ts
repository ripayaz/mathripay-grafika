import type { TopicEnrichment } from './topicEnrichmentsMath.ts';

export const MATH_ADV_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'polinomial-akar': {
    deepNotes: [
      'Menurut Teorema Akar Rasional, jika polinomial berkoefisien bulat aₙxⁿ + … + a₀ = 0 memiliki akar rasional p/q (FPB(p,q)=1), maka p wajib membagi suku tetap a₀ dan q wajib membagi koefisien utama aₙ.',
      'Jika jumlah semua koefisien aₙ + … + a₀ = 0, maka x = 1 pasti merupakan salah satu akar polinomial.'
    ],
    variables: [
      { sym: 'P(x₀)', desc: 'Sisa pembagian polinomial P(x) oleh (x − x₀)' },
      { sym: 'Q(x)', desc: 'Polinomial hasil bagi berderajat n − 1 dari skema Horner' },
      { sym: 'a₀, aₙ', desc: 'Konstanta dan koefisien suku berderajat tertinggi' },
    ],
    applications: [
      'Penentuan akar persamaan karakteristik polinomial pada stabilitas sistem kendali Routh–Hurwitz.',
      'Interpolasi kurva kalibrasi sensor suhu dan lengkungan lintasan robotik (cubic spline).',
    ],
    commonPitfall:
      'Lupa menuliskan angka nol (0) sebagai koefisien suku yang tidak muncul (misalnya x² pada x³ − 4x + 3) ketika menyusun baris skema Horner.',
    secondExample: {
      problem:
        'Tentukan sisa pembagian P(x) = 2x³ − 5x + 6 jika dibagi oleh (x − 2) menggunakan skema Horner, lalu nyatakan hasil baginya Q(x).',
      given: 'P(x) = 2x³ + 0x² − 5x + 6, pembagi (x − 2) ⇒ x₀ = 2',
      steps: [
        'Susun koefisien lengkap termasuk suku x²: [2, 0, −5, 6] dengan pengali x₀ = 2.',
        'Turunkan 2; kalikan 2×2 = 4 → jumlahkan dengan 0 menjadi 4.',
        'Kalikan 4×2 = 8 → jumlahkan dengan −5 menjadi 3; kalikan 3×2 = 6 → jumlahkan dengan 6 menjadi 12.',
        'Koefisien hasil bagi Q(x) adalah 2, 4, 3 dan sisa pembagian P(2) = 12.',
      ],
      answer: 'Hasil bagi Q(x) = 2x² + 4x + 3 dengan sisa pembagian P(2) = 12',
    },
  },
  'bilangan-kompleks-argand': {
    deepNotes: [
      'Identitas Euler e^(iθ) = cos θ + i sin θ menghubungkan langsung eksponen, trigonometri, dan geometri bidang Argand—dan menghasilkan identitas terkenal e^(iπ) + 1 = 0.',
      'Dalam mencari akar ke-n dari bilangan kompleks w = r∠θ, terdapat tepat n akar berbeda yang tersebar merata setiap sudut 360°/n pada lingkaran berjari-jari r^(1/n).'
    ],
    variables: [
      { sym: '|z| = r', desc: 'Modulus atau panjang vektor kompleks √(a² + b²)' },
      { sym: 'θ = arg(z)', desc: 'Sudut fase terhadap sumbu Real positif (rad atau derajat)' },
      { sym: 'i', desc: 'Satuan imajiner dengan sifat i² = −1' },
    ],
    applications: [
      'Analisis fasor tegangan, arus, dan impedansi Z = R + j(X_L − X_C) pada teknik tenaga listrik AC.',
      'Deskripsi respons frekuensi, transformasi Fourier, dan fungsi gelombang mekanika kuantum.',
    ],
    commonPitfall:
      'Menghitung argumen θ = arctan(b/a) langsung tanpa memperhatikan kuadran letak titik (a, b) sehingga meleset 180° saat a < 0.',
    secondExample: {
      problem:
        'Hitung nilai pangkat kompleks z⁴ untuk z = 1 + i√3 menggunakan bentuk polar dan Teorema De Moivre.',
      given: 'z = 1 + i√3 (Kuadran I: a = 1, b = √3)',
      steps: [
        'Hitung modulus r = √(1² + (√3)²) = √(1 + 3) = 2.',
        'Tentukan sudut fase θ = arctan(√3 / 1) = 60° (π/3 rad).',
        'Terapkan Teorema De Moivre: z⁴ = r⁴ ∠ (4θ) = 2⁴ ∠ (4 × 60°) = 16 ∠ 240°.',
        'Konversi kembali ke kartesius: 16(cos 240° + i sin 240°) = 16(−0,5 − i·½√3) = −8 − 8√3 i.',
      ],
      answer: 'z⁴ = 16 ∠ 240° = −8 − 8√3 i',
    },
  },
  'kalkulus-multivariabel-gradien': {
    deepNotes: [
      'Turunan berarah D_û f(x, y) di sepanjang vektor satuan û sama dengan hasil kali titik ∇f · û = ‖∇f‖ cos φ, sehingga laju kenaikan mencapai maksimum tepat saat φ = 0° (searah ∇f) dan nol saat tegak lurus gradien (sepanjang kontur).',
      'Titik kritis (∇f = 0) diklasifikasikan lewat uji determinan Hessian D = f_xx·f_yy − f_xy²: minimum lokal jika D > 0 & f_xx > 0, maksimum lokal jika D > 0 & f_xx < 0, serta titik pelana jika D < 0.'
    ],
    variables: [
      { sym: '∂f/∂x, ∂f/∂y', desc: 'Turunan parsial terhadap x dan terhadap y secara terpisah' },
      { sym: '∇f', desc: 'Vektor gradien ⟨∂f/∂x, ∂f/∂y⟩ yang tegak lurus kurva level' },
      { sym: '‖∇f‖', desc: 'Besar laju perubahan maksimum permukaan di titik uji' },
    ],
    applications: [
      'Algoritma Gradient Descent dalam pelatihan jaringan saraf tiruan dan optimasi numerik.',
      'Aliran panas Fourier 3D q″ = −k∇T serta aliran potensial fluida tak termampatkan.',
    ],
    commonPitfall:
      'Menganggap gradien ∇f menunjuk ke arah kontur datar, padahal gradien selalu tegak lurus kurva kontur dan menuju kenaikan nilai fungsi tercepat.',
    secondExample: {
      problem:
        'Diberikan medan suhu pelat logam T(x, y) = 100 − 2x² − 3y² (°C). Tentukan vektor gradien ∇T di titik P(2, 1) dan laju kenaikan suhu maksimumnya.',
      given: 'T(x, y) = 100 − 2x² − 3y², titik P(2, 1)',
      steps: [
        'Hitung turunan parsial terhadap x (y dianggap konstan): ∂T/∂x = −4x ⇒ di (2,1) bernilai −8.',
        'Hitung turunan parsial terhadap y (x dianggap konstan): ∂T/∂y = −6y ⇒ di (2,1) bernilai −6.',
        'Susun vektor gradien: ∇T(2, 1) = ⟨−8, −6⟩ °C/m.',
        'Hitung magnitudo laju kenaikan maksimum: ‖∇T‖ = √((−8)² + (−6)²) = √100 = 10 °C/m.',
      ],
      answer: '∇T(2, 1) = ⟨−8, −6⟩ °C/m dengan laju kenaikan maksimum 10 °C/m ke arah menuju pusat (0, 0)',
    },
  },
  'transformasi-laplace-ode': {
    deepNotes: [
      'Sifat turunan Transformasi Laplace L{y′(t)} = sY(s) − y(0) dan L{y″(t)} = s²Y(s) − s·y(0) − y′(0) otomatis memasukkan syarat awal ke dalam aljabar fungsi alih.',
      'Agar sistem dinamik stabil BIBO, seluruh kutub (pole) penyebut fungsi alih G(s) wajib terletak di sebelah kiri sumbu imajiner bidang-s (bagian real σ < 0).'
    ],
    variables: [
      { sym: 'ζ', desc: 'Rasio redaman tak berdimensi (ζ < 1 osilasi, ζ = 1 kritis, ζ > 1 overdamped)' },
      { sym: 'ωₙ', desc: 'Frekuensi alami tak teredam sistem (rad/s)' },
      { sym: 't_s', desc: 'Waktu penetapan menuju pita ±2% dari nilai akhir (4 / (ζωₙ))' },
    ],
    applications: [
      'Analisis stabilitas suspensi otomotif, aktuator elektro-hidrolik, dan kontrol penerbangan.',
      'Penyelesaian rangkaian transien RLC dan pemodelan sistem termal orde tinggi.',
    ],
    commonPitfall:
      'Lupa mengalikan fungsi alih G(s) dengan 1/s ketika mencari respons terhadap masukan step satuan sebelum melakukan invers Laplace.',
    secondExample: {
      problem:
        'Sebuah sistem kendali orde-2 memiliki fungsi alih G(s) = 25 / (s² + 6s + 25). Tentukan frekuensi alami ωₙ, rasio redaman ζ, dan estimasi waktu penetapan t_s (kriteria 2%).',
      given: 'Penyebut karakteristik s² + 6s + 25 ≡ s² + 2ζωₙs + ωₙ²',
      steps: [
        'Samakan suku konstanta: ωₙ² = 25 ⇒ ωₙ = 5 rad/s.',
        'Samakan koefisien s: 2ζωₙ = 6 ⇒ 2·ζ·5 = 6 ⇒ ζ = 0,60 (underdamped).',
        'Hitung waktu penetapan kriteria 2%: t_s ≈ 4 / (ζωₙ) = 4 / (0,60 × 5) = 4 / 3 ≈ 1,33 detik.',
      ],
      answer: 'ωₙ = 5 rad/s, ζ = 0,60 (underdamped), dan waktu penetapan t_s ≈ 1,33 detik',
    },
  },
  'integrasi-numerik-galat': {
    deepNotes: [
      'Untuk jarak antar titik sama lebar h = (b − a)/n, error aturan Trapesium sebanding dengan h²·f″(ξ), sehingga menggandakan jumlah pias (membagi h menjadi ½h) mengecilkan galat sekitar 4 kali lipat.',
      'Aturan Simpson 1/3 menghampiri fungsi dengan polinomial berderajat 2 namun uniknya eksak untuk polinomial berderajat hingga 3! Menggandakan pias mengecilkan galatnya hingga 16 kali lipat (orde O(h⁴)).'
    ],
    variables: [
      { sym: 'n', desc: 'Jumlah sub-interval/pias (wajib genap untuk aturan Simpson 1/3)' },
      { sym: 'h', desc: 'Lebar setiap pias (b − a) / n' },
      { sym: 'O(h²), O(h⁴)', desc: 'Orde laju penyusutan galat pemotongan Trapesium vs Simpson' },
    ],
    applications: [
      'Menghitung kerja indikator P–V dari tabel data pengukuran tekanan silinder mesin.',
      'Menghitung volume galian tanah sipil atau luas bidang kapal dari offset stasiun melintang.',
    ],
    commonPitfall:
      'Menerapkan aturan Simpson 1/3 dengan jumlah pias n ganjil—aturan Simpson 1/3 selalu membutuhkan jumlah interval genap (atau jumlah titik data ganjil).',
    secondExample: {
      problem:
        'Hitung aproksimasi ∫₀⁴ (x² + 1) dx memakai Aturan Trapesium n = 4 pias dan bandingkan dengan Aturan Simpson 1/3 (n = 4).',
      given: 'f(x) = x² + 1 pada [0, 4], n = 4 ⇒ h = (4 − 0)/4 = 1',
      steps: [
        'Hitung nilai fungsi di titik simpul: f(0)=1, f(1)=2, f(2)=5, f(3)=10, f(4)=17.',
        'Trapesium: (1/2)[1 + 2(2 + 5 + 10) + 17] = 0,5 × [1 + 34 + 17] = 26,0.',
        'Simpson 1/3: (1/3)[1 + 4(2 + 10) + 2(5) + 17] = (1/3)[1 + 48 + 10 + 17] = 76/3 ≈ 25,3333.',
        'Nilai eksak ∫₀⁴(x²+1)dx = [x³/3 + x]₀⁴ = 64/3 + 4 = 76/3 ≈ 25,3333 (Simpson tepat dengan galat nol!).',
      ],
      answer: 'Trapesium = 26,0 (galat 0,6667), Simpson 1/3 = 25,3333 (eksak untuk kuadratik/kubik)',
    },
  },
  'aljabar-linear-eigen': {
    deepNotes: [
      'Untuk matriks simetri nyata (A = Aᵀ), seluruh nilai eigennya selalu bernilai real dan vektor eigen dari nilai eigen yang berbeda selalu saling ortogonal (tegak lurus).',
      'Jumlah semua nilai eigen tepat sama dengan Trace matriks (λ₁ + λ₂ = a₁₁ + a₂₂), sedangkan hasil kali seluruh nilai eigen tepat sama dengan Determinan matriks (λ₁ · λ₂ = det A).'
    ],
    variables: [
      { sym: 'λ', desc: 'Nilai eigen (eigenvalue) faktor skala pada arah invarian' },
      { sym: 'v', desc: 'Vektor eigen (eigenvector) tak nol yang memenuhi Av = λv' },
      { sym: 'tr(A), det(A)', desc: 'Jumlah diagonal utama dan faktor skala luas transformasi' },
    ],
    applications: [
      'Mencari frekuensi alami & ragam getar (mode shapes) sistem massa-pegas bertingkat [K−ω²M]Φ=0.',
      'Menentukan tegangan utama (principal stress) dari tensor tegangan mekanika dan analisis komponen utama (PCA).',
    ],
    commonPitfall:
      'Memilih vektor nol v = ⟨0, 0⟩ sebagai vektor eigen atau lupa mengecek arah tanda minus saat menyamakan (A − λI)v = 0.',
    secondExample: {
      problem:
        'Tentukan nilai eigen dari matriks A = [[4, 1], [2, 3]] serta salah satu vektor eigennya untuk nilai eigen terbesar.',
      given: 'A = [[4, 1], [2, 3]], tr(A) = 7, det(A) = 12 − 2 = 10',
      steps: [
        'Susun persamaan karakteristik λ² − tr(A)λ + det(A) = 0 ⇒ λ² − 7λ + 10 = 0.',
        'Faktorkan menjadi (λ − 5)(λ − 2) = 0 sehingga nilai eigennya λ₁ = 5 dan λ₂ = 2.',
        'Untuk λ₁ = 5, selesaikan (A − 5I)v = 0: baris pertama (−1)v₁ + 1·v₂ = 0 ⇒ v₂ = v₁.',
        'Ambil vektor eigen dasar v₁ = ⟨1, 1⟩ (cek: A⟨1,1⟩ = ⟨5,5⟩ = 5⟨1,1⟩).',
      ],
      answer: 'Nilai eigen λ₁ = 5 (vektor eigen ⟨1, 1⟩) dan λ₂ = 2',
    },
  },
  'geometri-analitik-3d-bidang': {
    deepNotes: [
      'Hasil kali silang bersifat antikomutatif (u × v = −(v × u)) dengan arah mengikuti kaidah tangan kanan.',
      'Volume paralelepipedum (balok miring 3D) yang dibentuk tiga vektor u, v, w diberikan oleh nilai mutlak hasil kali tripel skalar |u · (v × w)|.'
    ],
    variables: [
      { sym: 'u × v', desc: 'Vektor normal hasil kali silang tegak lurus u dan v' },
      { sym: '‖u × v‖', desc: 'Luas jajar genjang yang direntangkan u dan v' },
      { sym: 'd', desc: 'Jarak ortogonal terpendek dari titik uji ke bidang' },
    ],
    applications: [
      'Menghitung momen gaya torsi 3D M = r × F pada lengan robot dan sambungan struktur ruang.',
      'Menghitung pencahayaan (surface normal) dan deteksi tumbukan dalam grafika komputer 3D & CAD.',
    ],
    commonPitfall:
      'Salah tanda negatif pada komponen j (tengah) ketika mengekspansi determinan 3×3 untuk menghitung u × v.',
    secondExample: {
      problem:
        'Hitung hasil kali silang u × v dan luas jajar genjangnya untuk u = ⟨2, 1, 0⟩ dan v = ⟨1, 3, 2⟩.',
      given: 'u = ⟨2, 1, 0⟩, v = ⟨1, 3, 2⟩',
      steps: [
        'Komponen i: (1)(2) − (0)(3) = 2.',
        'Komponen j (ingat tanda negatif): −[(2)(2) − (0)(1)] = −4.',
        'Komponen k: (2)(3) − (1)(1) = 5, sehingga u × v = ⟨2, −4, 5⟩.',
        'Luas jajar genjang = ‖u × v‖ = √(2² + (−4)² + 5²) = √(4 + 16 + 25) = √45 ≈ 6,71 satuan².',
      ],
      answer: 'u × v = ⟨2, −4, 5⟩ dengan luas jajar genjang √45 ≈ 6,71 satuan²',
    },
  },
  'kombinatorika-bayes': {
    deepNotes: [
      'Teorema Bayes berasal langsung dari definisi peluang bersyarat P(A∩B) = P(A|B)P(B) = P(B|A)P(A).',
      'Penyebut P(B) dihitung lewat Hukum Peluang Total: menjumlahkan peluang munculnya B melalui cabang kondisi A dan kondisi komplemennya A′.'
    ],
    variables: [
      { sym: 'P(A)', desc: 'Peluang awal (prior) sebelum bukti pengamatan baru diperoleh' },
      { sym: 'P(+|A)', desc: 'Sensitivitas uji (kemampuan mendeteksi kondisi benar positif)' },
      { sym: 'P(A|+)', desc: 'Peluang posterior setelah hasil pengamatan positif tercatat' },
    ],
    applications: [
      'Interpretasi keandalan inspeksi ultrasonik/radiografi cacat las (NDT) pada teknik manufaktur.',
      'Diagnosis medis dan klasifikasi spam/deteksi anomali pada pembelajaran mesin.',
    ],
    commonPitfall:
      'Menyamakan P(A|B) dengan P(B|A)—kesalahan logika klasik yang disebut prosecutor’s fallacy karena mengabaikan peluang prior P(A).',
    secondExample: {
      problem:
        'Sebuah pabrik memproduksi batch komponen dengan tingkat cacat historis P(C) = 4%. Alat sensor optik mendeteksi komponen cacat dengan sensitivitas P(+|C) = 90%, namun memberi alarm palsu pada komponen baik sebesar P(+|C′) = 5%. Jika sensor menyala (+), berapa peluang komponen tersebut benar-benar cacat P(C|+)?',
      given: 'P(C) = 0,04, P(C′) = 0,96, P(+|C) = 0,90, P(+|C′) = 0,05',
      steps: [
        'Hitung pembilang True Positive: P(+|C)·P(C) = 0,90 × 0,04 = 0,036.',
        'Hitung False Positive: P(+|C′)·P(C′) = 0,05 × 0,96 = 0,048.',
        'Hitung total peluang sensor menyala P(+) = 0,036 + 0,048 = 0,084.',
        'Posterior Bayes: P(C|+) = 0,036 / 0,084 ≈ 0,4286 = 42,86%.',
      ],
      answer: 'Peluang komponen benar-benar cacat saat alarm menyala sebesar 42,86%',
    },
  },
  'pertidaksamaan-rasional-akar': {
    deepNotes: [
      'Pada garis bilangan pertidaksamaan P(x)/Q(x) ≥ 0, faktor berpangkat ganjil mengubah tanda (+ ↔ −) saat melintasi pembuat nolnya, sedangkan faktor berpangkat genap seperti (x − 2)² menjaga tanda di kiri dan kanan titik tersebut tetap sama.',
      'Untuk pertidaksamaan irasional √f(x) < g(x), selain syarat f(x) ≥ 0, ruas kanan juga wajib positif g(x) > 0 karena nilai akar prinsipal tidak pernah negatif.'
    ],
    variables: [
      { sym: 'Q(x) ≠ 0', desc: 'Titik asimtot vertikal penyebut (selalu dikecualikan dari himpunan solusi)' },
      { sym: '● / ○', desc: 'Bulatan penuh (termasuk pada ≤ atau ≥) vs bulatan kosong (eksklusif <, >, atau penyebut)' },
      { sym: 'x_uji', desc: 'Titik sembarang dalam suatu selang untuk memverifikasi tanda positif/negatif' },
    ],
    applications: [
      'Penentuan daerah domain aman fungsi dalam analisis kalkulus dan optimasi berkendala.',
      'Analisis batas rasio beban struktur serta stabilitas kendali agar tidak masuk daerah singularitas.',
    ],
    commonPitfall:
      'Mengalikan kedua ruas pertidaksamaan rasional dengan penyebut (x − 2) begitu saja; karena tanda (x − 2) bergantung pada x > 2 atau x < 2, langkah tersebut menghilangkan informasi pembalikan tanda dan berpotensi menyertakan nilai terlarang x = 2.',
    secondExample: {
      problem:
        'Tentukan himpunan penyelesaian pertidaksamaan irasional √(2x − 4) ≤ 2 untuk x ∈ ℝ.',
      given: '√(2x − 4) ≤ 2',
      steps: [
        'Terapkan syarat domain di dalam akar: 2x − 4 ≥ 0 ⇒ x ≥ 2.',
        'Karena kedua ruas non-negatif, kuadratkan kedua ruas: 2x − 4 ≤ 4 ⇒ 2x ≤ 8 ⇒ x ≤ 4.',
        'Irisan syarat domain (x ≥ 2) dan hasil kuadrat (x ≤ 4) menghasilkan 2 ≤ x ≤ 4.',
      ],
      answer: 'HP = {x | 2 ≤ x ≤ 4} atau interval [2, 4]',
    },
  },
  'induksi-logika-matematika': {
    deepNotes: [
      'Menurut Hukum De Morgan: ¬(p ∧ q) ≡ ¬p ∨ ¬q dan ¬(p ∨ q) ≡ ¬p ∧ ¬q. Adapun negasi dari implikasi ¬(p ⇒ q) adalah p ∧ ¬q (premis terjadi, tetapi akibat gagal terjadi).',
      'Dalam Induksi Kuat (Strong Induction), langkah induksi mengasumsikan semua P(1), P(2), …, P(k) benar sekaligus untuk membuktikan P(k + 1), sangat berguna untuk membuktikan teorema faktorisasi prima dan deret rekursif.'
    ],
    variables: [
      { sym: 'p ⇒ q', desc: 'Implikasi ("Jika p maka q"), salah hanya ketika p Benar dan q Salah' },
      { sym: '¬q ⇒ ¬p', desc: 'Kontraposisi, selalu memiliki nilai kebenaran identik dengan p ⇒ q' },
      { sym: 'P(k) ⇒ P(k+1)', desc: 'Langkah induksi: menurunkan kebenaran suku ke-(k+1) dari asumsi suku ke-k' },
    ],
    applications: [
      'Verifikasi kebenaran sirkuit gerbang logika digital (AND, OR, NAND, XOR) pada arsitektur prosesor.',
      'Pembuktian kompleksitas algoritma dan ketepatan loop invarian pada ilmu komputer & teknik perangkat lunak.',
    ],
    commonPitfall:
      'Menganggap konvers (q ⇒ p) atau invers (¬p ⇒ ¬q) bernilai sama dengan implikasi awal (p ⇒ q), padahal hanya kontraposisi (¬q ⇒ ¬p) yang ekuivalen logis.',
    secondExample: {
      problem:
        'Buktikan dengan induksi matematis bahwa untuk semua bilangan asli n ≥ 1 berlaku jumlah n bilangan ganjil pertama adalah 1 + 3 + 5 + … + (2n − 1) = n².',
      given: 'P(n): Σ_{i=1}^n (2i − 1) = n²',
      steps: [
        'Basis n = 1: Ruas kiri = 2(1) − 1 = 1; ruas kanan = 1² = 1 (Terbukti Benar).',
        'Hipotesis induksi: Asumsikan benar untuk n = k, yaitu 1 + 3 + … + (2k − 1) = k².',
        'Langkah n = k + 1: Jumlahkan suku berikutnya (2k + 1) ke ruas kiri ⇒ k² + (2k + 1) = (k + 1)² = ruas kanan.',
      ],
      answer: 'Terbukti benar untuk setiap bilangan asli n ≥ 1 melalui basis dan langkah induksi',
    },
  },
  'kaidah-pencacahan-binomial': {
    deepNotes: [
      'Identitas Pascal C(n, r) = C(n−1, r−1) + C(n−1, r) mendasari konstruksi Segitiga Pascal, sedangkan simetri C(n, r) = C(n, n−r) mempercepat perhitungan kombinasi besar.',
      'Jumlah seluruh entri pada baris ke-n Segitiga Pascal tepat sama dengan 2ⁿ—setara banyaknya seluruh himpunan bagian dari suatu himpunan beranggota n elemen.'
    ],
    variables: [
      { sym: 'P(n, r)', desc: 'Banyaknya susunan r objek berbeda dengan urutan diperhatikan' },
      { sym: 'C(n, r)', desc: 'Banyaknya cara memilih r objek tanpa memperhatikan urutan' },
      { sym: '(n − 1)!', desc: 'Banyaknya permutasi siklis n objek berbeda yang disusun melingkar' },
    ],
    applications: [
      'Perhitungan peluang kombinasi sandi, pengkodean pesan digital, dan topologi jaringan komputer.',
      'Ekspansi suku deret polinomial dan aproksimasi galat orde kecil (1 + ε)ⁿ ≈ 1 + nε pada fisika.',
    ],
    commonPitfall:
      'Tertukar memakai Permutasi saat soal meminta pemilihan panitia setara atau berjabat tangan (yang seharusnya Kombinasi), atau lupa membagi faktorial unsur berulang pada susunan kata seperti "MATEMATIKA".',
    secondExample: {
      problem:
        'Tentukan koefisien suku yang memuat x³ pada ekspansi binomial (x + 2)⁵.',
      given: 'Ekspansi (a + b)ⁿ dengan a = x, b = 2, n = 5; dicari pangkat x³ ⇒ n − k = 3 ⇒ k = 2',
      steps: [
        'Gunakan suku ke-(k+1): T_{k+1} = C(5, 2) · x^(5−2) · 2².',
        'Hitung C(5, 2) = 5! / (2! 3!) = 10.',
        'Kalikan dengan 2² = 4 ⇒ 10 × 4 × x³ = 40x³.',
      ],
      answer: 'Koefisien x³ adalah 40',
    },
  },
  'distribusi-probabilitas-diskrit': {
    deepNotes: [
      'Distribusi Geometri memiliki sifat unik "tanpa ingatan" (memoryless): peluang menunggu k percobaan tambahan tidak bergantung pada berapa banyak kegagalan yang sudah terjadi sebelumnya.',
      'Distribusi Poisson dapat dipakai sebagai hampiran cepat Binomial ketika n ≥ 20 dan p ≤ 0,05 dengan parameter λ = n·p.'
    ],
    variables: [
      { sym: 'n, p', desc: 'Jumlah percobaan independen dan peluang sukses per percobaan' },
      { sym: 'λ', desc: 'Rata-rata laju kejadian dalam selang waktu/ruang pada distribusi Poisson' },
      { sym: 'μ, σ²', desc: 'Nilai harapan (mean) dan varians sebaran probabilitas diskrit' },
    ],
    applications: [
      'Inspeksi sampling batch cacat manufaktur (Binomial) dan pemodelan kedatangan panggilan server (Poisson).',
      'Analisis keandalan uji ketahanan komponen hingga kegagalan pertama (Distribusi Geometri).',
    ],
    commonPitfall:
      'Lupa mengurangkan 1 − P(X ≤ k − 1) saat diminta menghitung probabilitas paling sedikit k kejadian P(X ≥ k), dan malah memakai P(X ≤ k).',
    secondExample: {
      problem:
        'Sebuah server menerima rata-rata λ = 2 permintaan kritis per menit mengikuti Distribusi Poisson. Hitung peluang muncul tepat k = 0 permintaan dalam 1 menit (e⁻² ≈ 0,1353).',
      given: 'X ~ Poisson(λ = 2), dicari P(X = 0)',
      steps: [
        'Substitusi ke PMF Poisson: P(X = k) = (λ^k · e^(−λ)) / k!.',
        'P(X = 0) = (2⁰ · e⁻²) / 0! = 1 × e⁻² / 1 = e⁻² ≈ 0,1353.',
      ],
      answer: 'P(X = 0) = e⁻² ≈ 0,1353 atau 13,53%',
    },
  },
  'integral-lipat-volume': {
    deepNotes: [
      'Bila daerah integrasi D bukan persegi panjang melainkan dibatasi fungsi kurva y₁(x) ≤ y ≤ y₂(x), integral disusun dengan batas peubah di integral dalam dan batas konstanta selalu di integral paling luar.',
      'Untuk daerah berbentuk cakram lingkaran atau cincin, transformasi ke koordinat polar (x = r cos θ, y = r sin θ) dengan elemen luas dA = r dr dθ sangat menyederhanakan perhitungan.'
    ],
    variables: [
      { sym: 'dA = dx dy', desc: 'Elemen luas persegi kecil pada bidang dasar R' },
      { sym: 'f(xᵢ*, yⱼ*)', desc: 'Tinggi balok Riemann di titik tengah setiap sel grid' },
      { sym: 'N×N', desc: 'Jumlah partisi kolom persegi pada daerah integrasi' },
    ],
    applications: [
      'Penentuan massa pelat berdensitas tak seragam M = ∬ ρ(x, y) dA, pusat massa, serta momen inersia bidang.',
      'Perhitungan volume timbunan tanah/galian topografi pada survei teknik sipil dan tambang.',
    ],
    commonPitfall:
      'Tertukar urutan diferensial dx dy terhadap batas integralnya atau lupa menyertakan faktor Jacobian r ketika mengubah dA = dx dy menjadi r dr dθ pada koordinat polar.',
    secondExample: {
      problem:
        'Hitung nilai eksak integral lipat dua V = ∫₀² ∫₀¹ (x² + 2y) dy dx.',
      given: 'Integrand f(x, y) = x² + 2y pada R = [0, 2] × [0, 1]',
      steps: [
        'Integralkan bagian dalam terhadap y (x dianggap konstan): [x²y + y²]₀¹ = x²(1) + 1² − 0 = x² + 1.',
        'Integralkan hasilnya terhadap x dari 0 hingga 2: ∫₀² (x² + 1) dx = [x³/3 + x]₀².',
        'Evaluasi batas: (8/3 + 2) − 0 = 14/3 ≈ 4,667.',
      ],
      answer: 'V = 14/3 ≈ 4,667 satuan³',
    },
  },
  'persamaan-diferensial-orde2': {
    deepNotes: [
      'Solusi umum ODE tak homogen terdiri dari jumlah solusi homogen transien y_h(t) dan solusi partikular tunak y_p(t): y(t) = y_h(t) + y_p(t).',
      'Apabila gaya paksa luar memiliki frekuensi ω tepat sama dengan frekuensi alami sistem tak teredam ωₙ (saat b = 0), terjadi resonansi murni dengan solusi partikular tumbuh linear seperti t·sin(ωₙt).'
    ],
    variables: [
      { sym: 'r₁, r₂', desc: 'Akar persamaan karakteristik ar² + br + c = 0' },
      { sym: 'ζ', desc: 'Rasio redaman b / (2√(ac)) penentu osilasi vs peluruhan monoton' },
      { sym: 'ωₙ = √(c/a)', desc: 'Frekuensi alami osilasi sistem tanpa redaman' },
    ],
    applications: [
      'Analisis suspensi pegas-damper kendaraan bermotor, isolasi getaran pondasi mesin, dan respon gempa gedung.',
      'Rangkaian RLC seri L·q″ + R·q′ + (1/C)q = E(t) pada sistem tenaga dan filter sinyal elektronik.',
    ],
    commonPitfall:
      'Pada kasus akar kembar r₁ = r₂ = r, lupa mengalikan suku kedua solusi homogen dengan t: solusi yang benar adalah (C₁ + C₂t)e^(rt), bukan (C₁ + C₂)e^(rt).',
    secondExample: {
      problem:
        'Tentukan bentuk solusi umum homogen dari ODE y″ + 5y′ + 6y = 0 beserta klasifikasi redamannya.',
      given: 'a = 1, b = 5, c = 6',
      steps: [
        'Tulis persamaan karakteristik: r² + 5r + 6 = 0.',
        'Faktorkan menjadi (r + 2)(r + 3) = 0 sehingga diperoleh dua akar real berbeda r₁ = −2 dan r₂ = −3.',
        'Susun solusi umum: y(t) = C₁ e^(−2t) + C₂ e^(−3t).',
      ],
      answer: 'y(t) = C₁ e^(−2t) + C₂ e^(−3t) (kategori Overdamped, ζ ≈ 1,02)',
    },
  },
  'transformasi-fourier-fft': {
    deepNotes: [
      'Sifat pergeseran waktu x(t − t₀) hanya mengubah fasa spektrum (dikalikan e^(−j2πft₀)) tanpa mengubah bentuk magnitudo spektrum |X(f)|.',
      'Pada komputasi digital, Fast Fourier Transform (FFT) menghitung Transformasi Fourier Diskrit secara efisien dalam waktu O(N log N) alih-alih O(N²).'
    ],
    variables: [
      { sym: 'x(t)', desc: 'Sinyal kontinu sebagai fungsi waktu (domain waktu)' },
      { sym: 'X(f)', desc: 'Spektrum frekuensi kompleks hasil transformasi integral Fourier' },
      { sym: 'τ, Δf', desc: 'Durasi efektif pulsa dan lebar pita frekuensi (memenuhi τ·Δf ∼ 1)' },
    ],
    applications: [
      'Analisis spektrum getaran bantalan mesin (monitoring getaran bearing fault dengan FFT).',
      'Kompresi audio MP3, pemfilteran derau citra digital, dan modulasi komunikasi nirkabel 5G/Wi-Fi.',
    ],
    commonPitfall:
      'Mengira memperpendek pulsa sinyal di waktu membuat frekuensinya lebih sempit; sebaliknya, sinyal yang berubah mendadak dalam waktu singkat justru memerlukan komponen frekuensi sangat tinggi sehingga spektrumnya melebar.',
    secondExample: {
      problem:
        'Sebuah sinyal radar berupa pulsa persegi unit x(t) berdurasi τ = 0,25 detik. Di manakah letak nol pertama spektrum |X(f)| = τ·|sinc(πfτ)| pada sumbu frekuensi positif?',
      given: 'τ = 0,25 detik, X(f) = 0,25 · sin(πf·0,25)/(πf·0,25)',
      steps: [
        'Titik nol spektrum terjadi saat sin(π f τ) = 0 (dengan f ≠ 0), yaitu π f τ = π.',
        'Sederhanakan menjadi f₁ = 1 / τ = 1 / 0,25 = 4,0 Hz.',
      ],
      answer: 'Nol pertama spektrum berada pada f₁ = 4,0 Hz (lebar lobe utama = 8,0 Hz)',
    },
  },
  'ruang-vektor-svd-orthogonality': {
    deepNotes: [
      'Jika vektor proyeksi pada garis u₁ digunakan sebagai hampiran terbaik dari vektor data b dalam sistem persamaan Ax = b yang tak konsisten (overdetermined), maka solusi kuadrat terkecil memenuhi Persamaan Normal: AᵀA x̂ = Aᵀb.',
      'Setelah memperoleh basis ortogonal {v₁, v₂}, normalisasi masing-masing menjadi eᵢ = vᵢ / ‖vᵢ‖ menghasilkan himpunan ortonormal yang menjadi kolom matriks ortogonal Q dalam faktorisasi QR = A.'
    ],
    variables: [
      { sym: 'proj_u(w)', desc: 'Bayangan tegak lurus vektor w di atas arah garis vektor u' },
      { sym: 'v₂ = w − p', desc: 'Komponen vektor sisa yang dijamin tegak lurus terhadap u (u · v₂ = 0)' },
      { sym: '‖v₂‖', desc: 'Jarak ortogonal minimum dari ujung vektor w ke subruang Span(u)' },
    ],
    applications: [
      'Regresi linier kuadrat terkecil (Least Squares) untuk mencocokkan kurva data eksperimen teknik.',
      'Dekomposisi matriks QR & Singular Value Decomposition (SVD) untuk kompresi data dan pseudoinverse.',
    ],
    commonPitfall:
      'Lupa membagi dengan kuadrat panjang vektor alas (u · u) dalam rumus proyeksi, atau malah membagi dengan (w · w) sehingga arah proyeksi salah total.',
    secondExample: {
      problem:
        'Terapkan satu langkah Gram–Schmidt untuk mencari proyeksi p = proj_u(w) dan vektor ortogonal v₂ bagi u = ⟨3, 0⟩ dan w = ⟨2, 5⟩.',
      given: 'u = ⟨3, 0⟩, w = ⟨2, 5⟩',
      steps: [
        'Hitung hasil kali titik: w · u = 2(3) + 5(0) = 6, dan u · u = 3² + 0² = 9.',
        'Proyeksi vektor: p = (6/9) ⟨3, 0⟩ = (2/3)⟨3, 0⟩ = ⟨2, 0⟩.',
        'Vektor ortogonal: v₂ = w − p = ⟨2, 5⟩ − ⟨2, 0⟩ = ⟨0, 5⟩.',
        'Verifikasi ortogonalitas: u · v₂ = 3(0) + 0(5) = 0 (Terbukti tegak lurus).',
      ],
      answer: 'Proyeksi p = ⟨2, 0⟩ dan vektor ortogonal v₂ = ⟨0, 5⟩',
    },
  },
};
