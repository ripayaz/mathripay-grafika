export interface TopicExample {
  problem: string;
  given: string;
  steps: string[];
  answer: string;
}

export const TOPIC_EXAMPLES: Record<string, TopicExample> = {
  // Aljabar
  linear: {
    problem:
      'Tentukan persamaan garis lurus yang melewati titik A(2, 3) dan B(6, 11), lalu tentukan titik potongnya dengan sumbu-y.',
    given: 'Titik A(x₁, y₁) = (2, 3) dan B(x₂, y₂) = (6, 11)',
    steps: [
      'Hitung gradien m = (y₂ − y₁) / (x₂ − x₁) = (11 − 3) / (6 − 2) = 8 / 4 = 2.',
      'Substitusi gradien m = 2 dan titik A(2, 3) ke y − y₁ = m(x − x₁): y − 3 = 2(x − 2).',
      'Sederhanakan menjadi bentuk eksplisit y = 2x − 4 + 3 = 2x − 1.',
      'Titik potong sumbu-y terjadi saat x = 0 ⇒ y = 2(0) − 1 = −1.',
    ],
    answer: 'y = 2x − 1, dengan gradien m = 2 dan titik potong sumbu-y di (0, −1)',
  },
  kuadrat: {
    problem:
      'Diketahui fungsi kuadrat f(x) = x² − 6x + 5. Tentukan akar-akarnya, koordinat titik puncak, dan nilai diskriminannya.',
    given: 'a = 1, b = −6, c = 5',
    steps: [
      'Hitung diskriminan D = b² − 4ac = (−6)² − 4(1)(5) = 36 − 20 = 16 > 0 (dua akar real berbeda).',
      'Faktorkan x² − 6x + 5 = (x − 1)(x − 5) = 0 sehingga diperoleh akar x₁ = 1 dan x₂ = 5.',
      'Tentukan absis puncak x_p = −b / (2a) = 6 / (2·1) = 3.',
      'Hitung ordinat puncak y_p = f(3) = 3² − 6(3) + 5 = 9 − 18 + 5 = −4.',
    ],
    answer: 'Akar x = 1 & x = 5, Titik puncak minimum di (3, −4), Diskriminan D = 16',
  },
  eksponen: {
    problem:
      'Sebuah populasi bakteri berlipat dua setiap 3 jam dari jumlah awal N₀ = 500 sel. Hitung jumlah sel setelah 12 jam dan selesaikan t bila jumlah sel mencapai 16.000.',
    given: 'N₀ = 500, waktu penggandaan T_d = 3 jam, model N(t) = N₀ · 2^(t / T_d)',
    steps: [
      'Pada t = 12 jam: pangkat t / T_d = 12 / 3 = 4.',
      'N(12) = 500 × 2⁴ = 500 × 16 = 8.000 sel.',
      'Untuk N(t) = 16.000: 500 · 2^(t/3) = 16.000 ⇒ 2^(t/3) = 32 = 2⁵.',
      'Samakan eksponen (atau ambil ²log 32 = 5): t / 3 = 5 ⇒ t = 15 jam.',
    ],
    answer: 'Setelah 12 jam terdapat 8.000 sel; mencapai 16.000 sel pada t = 15 jam',
  },
  trigonometri: {
    problem:
      'Diketahui fungsi gelombang y = 4 sin(2x − π/3). Tentukan amplitudo, periode gelombang, dan nilai y saat x = π/4 rad.',
    given: 'A = 4, B = 2, C = −π/3, evaluasi di x = π/4',
    steps: [
      'Amplitudo gelombang dibaca dari |A| = |4| = 4 satuan.',
      'Periode gelombang T = 2π / |B| = 2π / 2 = π rad.',
      'Substitusi x = π/4 ke dalam sudut fase: 2(π/4) − π/3 = π/2 − π/3 = π/6 (atau 30°).',
      'Hitung y = 4 sin(π/6) = 4 × 0,5 = 2 satuan.',
    ],
    answer: 'Amplitudo = 4, Periode T = π rad, dan y(π/4) = 2',
  },
  komposisi: {
    problem:
      'Diketahui f(x) = 3x − 2 dan g(x) = x² + 1. Tentukan rumus fungsi komposisi (f ∘ g)(x), nilai (f ∘ g)(2), serta fungsi invers f⁻¹(x).',
    given: 'f(x) = 3x − 2, g(x) = x² + 1',
    steps: [
      'Substitusikan g(x) ke dalam f: (f ∘ g)(x) = f(x² + 1) = 3(x² + 1) − 2 = 3x² + 1.',
      'Evaluasi pada x = 2: (f ∘ g)(2) = 3(2²) + 1 = 12 + 1 = 13.',
      'Untuk mencari f⁻¹(x), misalkan y = 3x − 2 ⇒ 3x = y + 2 ⇒ x = (y + 2) / 3.',
      'Tukar kembali simbol variabel sehingga f⁻¹(x) = (x + 2) / 3.',
    ],
    answer: '(f ∘ g)(x) = 3x² + 1, (f ∘ g)(2) = 13, dan f⁻¹(x) = (x + 2)/3',
  },
  barisan: {
    problem:
      'Barisan geometri memiliki suku pertama a = 12 dan rasio r = 1/3. Tentukan suku ke-4 dan jumlah deret tak hingganya (S∞).',
    given: 'a = 12, r = 1/3 (|r| < 1 konvergen), n = 4',
    steps: [
      'Gunakan rumus suku ke-n geometri: Uₙ = a · r^(n−1).',
      'U₄ = 12 × (1/3)^(4−1) = 12 × (1/27) = 12/27 = 4/9.',
      'Karena |r| = 1/3 < 1, jumlah tak hingga konvergen menuju S∞ = a / (1 − r).',
      'S∞ = 12 / (1 − 1/3) = 12 / (2/3) = 12 × 3/2 = 18.',
    ],
    answer: 'U₄ = 4/9 (≈ 0,444) dan jumlah tak hingga S∞ = 18',
  },
  spldv: {
    problem:
      'Tentukan titik potong dua persamaan linear 2x + y = 11 dan 3x − y = 9 menggunakan metode eliminasi-substitusi.',
    given: '(1) 2x + y = 11, (2) 3x − y = 9',
    steps: [
      'Jumlahkan persamaan (1) dan (2) untuk mengeliminasi variabel y: (2x + 3x) + (y − y) = 11 + 9.',
      'Diperoleh 5x = 20 ⇒ x = 20 / 5 = 4.',
      'Substitusikan x = 4 ke persamaan (1): 2(4) + y = 11 ⇒ 8 + y = 11 ⇒ y = 3.',
      'Verifikasi ke persamaan (2): 3(4) − 3 = 12 − 3 = 9 (benar).',
    ],
    answer: 'Himpunan penyelesaian tunggal di titik potong (x, y) = (4, 3)',
  },
  proglin: {
    problem:
      'Tentukan nilai maksimum fungsi tujuan Z = 5x + 4y yang memenuhi kendala x + y ≤ 8, 2x + y ≤ 12, x ≥ 0, dan y ≥ 0.',
    given: 'Kendala: x + y ≤ 8, 2x + y ≤ 12, kuadran I',
    steps: [
      'Cari titik potong kedua garis pembatas dengan mengurangkan: (2x + y) − (x + y) = 12 − 8 ⇒ x = 4, sehingga y = 8 − 4 = 4.',
      'Daftar seluruh titik pojok daerah layak: O(0, 0), A(6, 0) dari 2x=12, B(4, 4), dan C(0, 8) dari y=8.',
      'Uji nilai Z = 5x + 4y pada tiap pojok: Z(0,0) = 0; Z(6,0) = 30; Z(4,4) = 5(4)+4(4) = 36; Z(0,8) = 32.',
      'Nilai terbesar terletak pada titik pojok B(4, 4).',
    ],
    answer: 'Nilai maksimum Z_maks = 36 dicapai pada (x, y) = (4, 4)',
  },
  'nilai-mutlak': {
    problem:
      'Tentukan himpunan penyelesaian dari pertidaksamaan nilai mutlak |2x − 4| ≤ 6 beserta titik sudut grafik f(x) = |2x − 4|.',
    given: '|2x − 4| ≤ 6',
    steps: [
      'Ubah pertidaksamaan |u| ≤ c ke bentuk selang ganda −6 ≤ 2x − 4 ≤ 6.',
      'Tambahkan ketiga ruas dengan +4: −6 + 4 ≤ 2x ≤ 6 + 4 ⇒ −2 ≤ 2x ≤ 10.',
      'Bagi ketiga ruas dengan 2: −1 ≤ x ≤ 5.',
      'Titik sudut grafik f(x) = |2x − 4| terjadi saat 2x − 4 = 0 ⇒ (2, 0).',
    ],
    answer: 'Himpunan penyelesaian {x | −1 ≤ x ≤ 5} atau [−1, 5], titik sudut di (2, 0)',
  },

  // Kalkulus
  limit: {
    problem:
      'Hitung nilai limit tak tentu lim x→3 (x² − 9) / (x² − 2x − 3).',
    given: 'Substitusi langsung x = 3 memberi bentuk tak tentu 0/0',
    steps: [
      'Faktorkan pembilang (selisih kuadrat): x² − 9 = (x − 3)(x + 3).',
      'Faktorkan penyebut: x² − 2x − 3 = (x − 3)(x + 1).',
      'Coret faktor pembuat nol (x − 3) karena x → 3 (x ≠ 3): tersisa (x + 3) / (x + 1).',
      'Substitusikan x = 3: (3 + 3) / (3 + 1) = 6 / 4 = 3/2 = 1,5.',
    ],
    answer: 'lim x→3 = 3/2 (atau 1,5)',
  },
  turunan: {
    problem:
      'Tentukan persamaan garis singgung kurva f(x) = x³ − 2x + 1 di titik berabsis x = 2.',
    given: 'f(x) = x³ − 2x + 1 di x₀ = 2',
    steps: [
      'Hitung ordinat titik singgung: f(2) = 2³ − 2(2) + 1 = 8 − 4 + 1 = 5 ⇒ titik (2, 5).',
      'Cari fungsi turunan pertama: f′(x) = 3x² − 2.',
      'Gradien garis singgung di x = 2 adalah m = f′(2) = 3(2²) − 2 = 12 − 2 = 10.',
      'Susun persamaan garis singgung: y − 5 = 10(x − 2) ⇒ y = 10x − 15.',
    ],
    answer: 'Gradien m = 10 dan persamaan garis singgung y = 10x − 15',
  },
  integral: {
    problem:
      'Hitung integral tentu ∫₁³ (3x² − 2x + 4) dx dan bandingkan dengan aproksimasi jumlah Riemann titik tengah (n = 2).',
    given: 'f(x) = 3x² − 2x + 4 pada selang [1, 3]',
    steps: [
      'Cari antiturunan F(x) = x³ − x² + 4x.',
      'Gunakan Teorema Dasar Kalkulus: F(3) = 3³ − 3² + 4(3) = 27 − 9 + 12 = 30.',
      'F(1) = 1³ − 1² + 4(1) = 1 − 1 + 4 = 4 ⇒ Integral eksak = 30 − 4 = 26.',
      'Jumlah Riemann Tengah (n = 2, Δx = 1) di titik x = 1,5 dan x = 2,5: 1·[f(1,5) + f(2,5)] = 7,75 + 17,75 = 25,5.',
    ],
    answer: 'Nilai eksak integral tentu = 26 satuan luas (Riemann Tengah n=2: 25,5)',
  },
  maksmin: {
    problem:
      'Tentukan nilai maksimum global dan minimum global dari fungsi f(x) = x³ − 6x² − 15x + 20 pada selang tertutup 0 ≤ x ≤ 6 beserta identifikasi titik kritisnya.',
    given: 'f(x) = x³ − 6x² − 15x + 20 pada selang tertutup [0, 6]',
    steps: [
      'Cari turunan pertama: f′(x) = 3x² − 12x − 15.',
      'Cari titik stasioner f′(x) = 0 ⇒ 3(x² − 4x − 5) = 3(x − 5)(x + 1) = 0 ⇒ x = 5 atau x = −1.',
      'Periksa domain selang [0, 6]: titik x = −1 berada di luar selang sehingga diabaikan; kandidat kritisnya adalah titik ujung x = 0, x = 6, dan titik stasioner x = 5.',
      'Hitung nilai fungsi pada ketiga kandidat: f(0) = 20; f(5) = 125 − 150 − 75 + 20 = −80; f(6) = 216 − 216 − 90 + 20 = −70.',
      'Uji turunan kedua pada x = 5: f″(x) = 6x − 12 ⇒ f″(5) = +18 > 0 (minimum lokal sekaligus minimum global).',
    ],
    answer: 'Nilai maksimum global = 20 di x = 0, dan nilai minimum global = −80 di x = 5',
  },
  'deret-taylor': {
    problem:
      'Tentukan polinomial Maclaurin derajat 4 untuk f(x) = cos(x) di sekitar x = 0 dan aproksimasikan nilai cos(0,5 rad).',
    given: 'f(x) = cos x, pusat ekspansi a = 0, orde n = 4',
    steps: [
      'Evaluasi turunan di 0: f(0) = cos 0 = 1; f′(0) = −sin 0 = 0; f″(0) = −cos 0 = −1; f‴(0) = 0; f⁽⁴⁾(0) = +1.',
      'Susun polinomial P₄(x) = 1 + 0·x + (−1/2!)x² + 0·x³ + (1/4!)x⁴ = 1 − x²/2 + x⁴/24.',
      'Substitusi x = 0,5: P₄(0,5) = 1 − (0,25)/2 + (0,0625)/24 = 1 − 0,125 + 0,002604 = 0,877604.',
      'Bandingkan dengan nilai kalkulator cos(0,5) ≈ 0,877583 (galat < 0,00003!).',
    ],
    answer: 'P₄(x) = 1 − x²/2 + x⁴/24, dengan cos(0,5) ≈ 0,877604',
  },
  'benda-putar': {
    problem:
      'Hitung volume benda putar yang dibentuk dengan memutar daerah di bawah kurva y = x + 1 pada selang [0, 3] sejauh 360° mengelilingi sumbu-x.',
    given: 'R(x) = x + 1, batas [a, b] = [0, 3], metode cakram (r(x) = 0)',
    steps: [
      'Gunakan rumus Metode Cakram: V = π ∫₀³ [R(x)]² dx = π ∫₀³ (x + 1)² dx.',
      'Uraikan integran: (x + 1)² = x² + 2x + 1.',
      'Integralkan: V = π [x³/3 + x² + x]₀³ = π (27/3 + 9 + 3 − 0) = π (9 + 9 + 3) = 21π.',
      'Konversi desimal: V = 21 × 3,14159 ≈ 65,97 satuan³.',
    ],
    answer: 'Volume benda putar V = 21π satuan³ (≈ 65,97 satuan³)',
  },
  'medan-arah-ode': {
    problem:
      'Diketahui persamaan diferensial dy/dx = 2x − y dengan kondisi awal y(0) = 2. Hitung aproksimasi y(0,4) menggunakan 2 langkah Metode Euler (h = 0,2).',
    given: 'f(x, y) = 2x − y, x₀ = 0, y₀ = 2, h = 0,2',
    steps: [
      'Langkah 1 dari x₀ = 0 menuju x₁ = 0,2: gradien f(0, 2) = 2(0) − 2 = −2.',
      'Hitung y₁ = y₀ + h · f(x₀, y₀) = 2 + 0,2(−2) = 1,6.',
      'Langkah 2 dari x₁ = 0,2 menuju x₂ = 0,4: gradien f(0,2, 1,6) = 2(0,2) − 1,6 = 0,4 − 1,6 = −1,2.',
      'Hitung y₂ = y₁ + h · f(x₁, y₁) = 1,6 + 0,2(−1,2) = 1,6 − 0,24 = 1,36.',
    ],
    answer: 'Aproksimasi Euler pada x = 0,4 adalah y(0,4) ≈ 1,36',
  },
  'integral-substitusi-parsial': {
    problem:
      'Hitung integral tentu ∫₀¹ (4x · e^(x²) − 2x) dx dengan teknik Substitusi-u, lalu integralkan ∫ x cos(x) dx menggunakan Integrasi Parsial.',
    given: '(a) I₁ = ∫₀¹ 4x e^(x²) dx − ∫₀¹ 2x dx; (b) I₂ = ∫ x cos(x) dx',
    steps: [
      'Untuk ∫₀¹ 4x e^(x²) dx: misalkan u = x² ⇒ du = 2x dx ⇒ 4x dx = 2 du, batas baru u(0)=0 dan u(1)=1.',
      'Hasil integral pertama: ∫₀¹ 2 eᵘ du = 2(e¹ − e⁰) = 2e − 2. Dikurangi ∫₀¹ 2x dx = [x²]₀¹ = 1 ⇒ I₁ = 2e − 3 ≈ 2,437.',
      'Untuk I₂ = ∫ x cos(x) dx (LIATE): pilih u = x ⇒ du = dx, dv = cos(x) dx ⇒ v = sin(x).',
      'Terapkan ∫u dv = uv − ∫v du: x sin(x) − ∫ sin(x) dx = x sin(x) + cos(x) + C.',
    ],
    answer: '(a) 2e − 3 (≈ 2,437);  (b) x sin x + cos x + C',
  },
  'kurva-polar-parametrik': {
    problem:
      'Hitung luas satu kelopak penuh kurva mawar polar r = 4 cos(3θ), serta tentukan kemiringan garis singgung kurva parametrik x = t², y = t³ − 3t saat t = 2.',
    given: '(a) r(θ) = 4 cos(3θ); (b) x(t) = t², y(t) = t³ − 3t di t = 2',
    steps: [
      'Satu kelopak mawar r = 4 cos(3θ) terbentuk saat 3θ ∈ [−π/2, π/2], yaitu θ ∈ [−π/6, π/6].',
      'Luas 1 kelopak A = ½ ∫₋π/₆^π/₆ 16 cos²(3θ) dθ = 8 · 2 ∫₀^π/₆ ½(1 + cos 6θ) dθ = 8 [θ + (sin 6θ)/6]₀^π/₆ = 4π/3.',
      'Untuk kurva parametrik di t = 2: hitung dx/dt = 2t = 4 dan dy/dt = 3t² − 3 = 3(4) − 3 = 9.',
      'Gradien kurva dy/dx = (dy/dt) / (dx/dt) = 9 / 4 = 2,25.',
    ],
    answer: '(a) Luas 1 kelopak = 4π/3 (≈ 4,19 sat²);  (b) dy/dx(t=2) = 9/4 = 2,25',
  },

  // Geometri
  matriks: {
    problem:
      'Diketahui matriks transformasi A = [[3, 1], [2, 4]]. Hitung determinan det(A), bayangan vektor v = (2, −1), serta invers matriks A⁻¹.',
    given: 'A = [[3, 1], [2, 4]], vektor v = (2, −1)ᵀ',
    steps: [
      'Hitung determinan: det(A) = (3)(4) − (1)(2) = 12 − 2 = 10 ≠ 0 (punya invers, faktor skala luas = 10).',
      'Hitung bayangan v′ = A·v = (3·2 + 1·(−1), 2·2 + 4·(−1)) = (5, 0).',
      'Gunakan rumus invers 2×2: A⁻¹ = (1 / det A) [[d, −b], [−c, a]].',
      'A⁻¹ = (1/10) [[4, −1], [−2, 3]] = [[0,4, −0,1], [−0,2, 0,3]].',
    ],
    answer: 'det(A) = 10, bayangan v′ = (5, 0), A⁻¹ = [[0,4, −0,1], [−0,2, 0,3]]',
  },
  vektor: {
    problem:
      'Diketahui vektor u = (3, 4) dan v = (4, −3). Hitung panjang |u| dan |v|, dot product u · v, serta besar sudut θ di antara kedua vektor.',
    given: 'u = (3, 4), v = (4, −3)',
    steps: [
      'Panjang |u| = √(3² + 4²) = √25 = 5 dan |v| = √(4² + (−3)²) = √25 = 5.',
      'Hitung hasil kali titik: u · v = (3)(4) + (4)(−3) = 12 − 12 = 0.',
      'Substitusi ke cos θ = (u · v) / (|u|·|v|) = 0 / (5 × 5) = 0.',
      'arc cos(0) = 90°, artinya kedua vektor saling tegak lurus (ortogonal).',
    ],
    answer: '|u| = |v| = 5, u · v = 0, dan sudut apit θ = 90° (tegak lurus)',
  },
  lingkaran: {
    problem:
      'Tentukan pusat dan jari-jari lingkaran x² + y² − 6x + 4y − 12 = 0, lalu periksa kedudukan titik P(7, 1) terhadap lingkaran.',
    given: 'Persamaan umum x² + y² − 6x + 4y − 12 = 0, titik uji P(7, 1)',
    steps: [
      'Lengkapi kuadrat: (x² − 6x + 9) + (y² + 4y + 4) = 12 + 9 + 4.',
      'Diperoleh bentuk baku (x − 3)² + (y + 2)² = 25 ⇒ pusat (3, −2) dan jari-jari r = √25 = 5.',
      'Substitusi P(7, 1) ke ruas kiri: (7 − 3)² + (1 + 2)² = 4² + 3² = 16 + 9 = 25.',
      'Karena hasil kuasa titik tepat sama dengan r² = 25, titik P berada tepat PADA keliling lingkaran.',
    ],
    answer: 'Pusat (3, −2), jari-jari r = 5, titik P(7, 1) terletak tepat pada keliling lingkaran',
  },
  transformasi: {
    problem:
      'Titik P(4, −2) dicerminkan terhadap garis y = x, kemudian dirotasikan sebesar +90° (berlawanan jarum jam) terhadap pusat O(0, 0). Tentukan koordinat bayangan akhir P″.',
    given: 'P(4, −2) → Refleksi (y = x) → Rotasi (O, +90°)',
    steps: [
      'Refleksi terhadap garis y = x menukar posisi koordinat (x, y) → (y, x).',
      'Maka bayangan pertama P′ = (−2, 4).',
      'Aturan rotasi +90° terhadap pusat O(0, 0) adalah (x′, y′) → (−y′, x′).',
      'Terapkan pada P′(−2, 4): P″ = (−4, −2).',
    ],
    answer: 'Bayangan akhir berada di koordinat P″(−4, −2)',
  },
  kerucut: {
    problem:
      'Diketahui persamaan elips x²/100 + y²/36 = 1. Tentukan panjang sumbu semi-mayor a, sumbu semi-minor b, koordinat kedua fokus, serta eksentrisitas e.',
    given: 'a² = 100, b² = 36 (elips horizontal karena penyebut x² lebih besar)',
    steps: [
      'Diperoleh a = √100 = 10 dan b = √36 = 6.',
      'Hitung jarak fokus c dari pusat: c = √(a² − b²) = √(100 − 36) = √64 = 8.',
      'Karena sumbu utama mendatar, kedua fokus terletak di F₁(−8, 0) dan F₂(8, 0).',
      'Hitung eksentrisitas e = c / a = 8 / 10 = 0,80 (< 1).',
    ],
    answer: 'a = 10, b = 6, Fokus di (±8, 0), Eksentrisitas e = 0,80',
  },
  'segitiga-sinus-kosinus': {
    problem:
      'Pada segitiga ABC diketahui panjang sisi b = 8 cm, sisi c = 5 cm, dan sudut apit A = 60°. Hitung panjang sisi a dan luas segitiga ABC.',
    given: 'b = 8 cm, c = 5 cm, sudut A = 60°',
    steps: [
      'Gunakan Aturan Kosinus: a² = b² + c² − 2bc cos A.',
      'a² = 8² + 5² − 2(8)(5) cos 60° = 64 + 25 − 80(0,5) = 89 − 40 = 49 ⇒ a = √49 = 7 cm.',
      'Hitung luas segitiga dengan rumus sinus: Luas = ½ · b · c · sin A.',
      'Luas = ½ × 8 × 5 × sin 60° = 20 × (√3 / 2) = 10√3 ≈ 17,32 cm².',
    ],
    answer: 'Panjang sisi a = 7 cm dan luas segitiga = 10√3 cm² (≈ 17,32 cm²)',
  },

  // Data & Peluang
  statistika: {
    problem:
      'Diberikan sampel data waktu siklus produksi (detik): 10, 12, 14, 14, 20. Hitung rata-rata (mean), median, jangkauan, dan simpangan baku populasi σ.',
    given: 'Data n = 5: [10, 12, 14, 14, 20]',
    steps: [
      'Mean x̄ = (10 + 12 + 14 + 14 + 20) / 5 = 70 / 5 = 14 detik.',
      'Data sudah terurut; nilai tengah (suku ke-3) adalah Median = 14, Modus = 14, Range = 20 − 10 = 10.',
      'Jumlah kuadrat simpangan: Σ(xᵢ − 14)² = (−4)² + (−2)² + 0² + 0² + 6² = 16 + 4 + 0 + 0 + 36 = 56.',
      'Simpangan baku populasi σ = √(56 / 5) = √11,2 ≈ 3,35 detik.',
    ],
    answer: 'Mean = 14, Median = 14, Jangkauan = 10, Simpangan baku σ ≈ 3,35 detik',
  },
  peluang: {
    problem:
      'Sebuah mesin memproduksi komponen dengan peluang cacat p = 0,10. Jika diambil sampel acak n = 4 komponen, hitung peluang tepat 1 komponen cacat P(X = 1).',
    given: 'Distribusi Binomial: n = 4, k = 1, p = 0,10, (1 − p) = 0,90',
    steps: [
      'Gunakan rumus peluang binomial P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ.',
      'Hitung koefisien kombinasi C(4, 1) = 4! / (1! · 3!) = 4.',
      'P(X = 1) = 4 × (0,10)¹ × (0,90)³ = 4 × 0,10 × 0,729.',
      'P(X = 1) = 0,2916 atau 29,16%.',
    ],
    answer: 'Peluang tepat 1 cacat adalah 0,2916 (29,16%), dengan ekspektasi μ = np = 0,4',
  },
  regresi: {
    problem:
      'Diberikan tiga titik pengamatan uji tarik (1, 2), (2, 5), dan (3, 5). Tentukan persamaan garis regresi kuadrat terkecil ŷ = mx + c.',
    given: 'Titik: (1, 2), (2, 5), (3, 5) ⇒ n = 3',
    steps: [
      'Hitung rata-rata: x̄ = (1 + 2 + 3)/3 = 2; ȳ = (2 + 5 + 5)/3 = 4.',
      'Hitung Σ(x − x̄)(y − ȳ) = (1−2)(2−4) + (2−2)(5−4) + (3−2)(5−4) = (−1)(−2) + 0 + (1)(1) = 3.',
      'Hitung Σ(x − x̄)² = (−1)² + 0² + 1² = 2 ⇒ gradien m = 3 / 2 = 1,5.',
      'Titik potong c = ȳ − m·x̄ = 4 − 1,5(2) = 1.',
    ],
    answer: 'Garis regresi linear terbaik adalah ŷ = 1,5x + 1',
  },
  'distribusi-normal': {
    problem:
      'Kuat tekan silinder beton berdistribusi normal dengan rata-rata μ = 30 MPa dan simpangan baku σ = 4 MPa. Hitung skor-Z beton bermutu x = 38 MPa dan perkirakan persentase sampel di antara 22–38 MPa.',
    given: 'μ = 30 MPa, σ = 4 MPa, x = 38 MPa',
    steps: [
      'Hitung skor baku Z = (x − μ) / σ = (38 − 30) / 4 = +2,0.',
      'Periksa batas bawah 22 MPa: Z_bawah = (22 − 30) / 4 = −2,0.',
      'Selang [22, 38] tepat berada dalam rentang [μ − 2σ, μ + 2σ].',
      'Berdasarkan aturan empiris distribusi normal (±2σ), luas kurvanya sekitar 95,45%.',
    ],
    answer: 'Skor-Z = +2,0; sekitar 95,45% sampel berada pada rentang 22–38 MPa',
  },

  // Fisika
  'gerak-parabola': {
    problem:
      'Sebuah peluru ditembakkan dari tanah datar dengan kecepatan awal v₀ = 40 m/s pada sudut elevasi θ = 30° (tanpa hambatan udara, g = 10 m/s²). Hitung tinggi maksimum H_maks, waktu terbang, dan jangkauan R.',
    given: 'v₀ = 40 m/s, θ = 30°, g = 10 m/s² (sin 30° = 0,5; sin 60° = 0,866)',
    steps: [
      'Komponen kecepatan awal: v₀ₓ = 40 cos 30° ≈ 34,64 m/s dan v₀ᵧ = 40 sin 30° = 20 m/s.',
      'Tinggi maksimum H_maks = v₀ᵧ² / (2g) = 20² / (2 × 10) = 400 / 20 = 20 m.',
      'Waktu total di udara t_total = 2 v₀ᵧ / g = 2(20) / 10 = 4,0 detik.',
      'Jangkauan horizontal R = v₀ₓ · t_total = v₀² sin(2θ) / g = 1600 × sin 60° / 10 ≈ 138,56 m.',
    ],
    answer: 'H_maks = 20 m, waktu terbang = 4,0 s, dan jangkauan mendatar R ≈ 138,6 m',
  },
  'osilasi-pegas': {
    problem:
      'Sistem suspensi massa-pegas memiliki massa m = 4 kg, kekakuan pegas k = 100 N/m, dan koefisien redaman c = 20 N·s/m. Tentukan frekuensi alami ωₙ, rasio redaman ζ, dan jenis osilasinya.',
    given: 'm = 4 kg, k = 100 N/m, c = 20 N·s/m',
    steps: [
      'Hitung frekuensi sudut alami ωₙ = √(k / m) = √(100 / 4) = √25 = 5,0 rad/s.',
      'Hitung redaman kritis c_cr = 2 √(m·k) = 2 √(4 × 100) = 2 × 20 = 40 N·s/m.',
      'Hitung rasio redaman ζ = c / c_cr = 20 / 40 = 0,50.',
      'Karena 0 < ζ < 1, sistem berada dalam kondisi Underdamped (berosilasi meluruh) dengan ω_d = ωₙ√(1−ζ²) = 5√0,75 ≈ 4,33 rad/s.',
    ],
    answer: 'ωₙ = 5,0 rad/s, ζ = 0,50 (Underdamped / osilasi teredam)',
  },
  termodinamika: {
    problem:
      'Sebanyak n = 2 mol gas ideal berada pada suhu konstan T = 300 K berekspansi secara isotermal dari volume V₁ = 10 L menjadi V₂ = 20 L (R = 8,314 J/(mol·K), ln 2 ≈ 0,693). Hitung usaha W dan kalor Q.',
    given: 'n = 2 mol, T = 300 K (konstan), V₂/V₁ = 2, R = 8,314 J/mol·K',
    steps: [
      'Karena proses isotermal (ΔT = 0), perubahan energi dalam gas ideal ΔU = 0.',
      'Hitung usaha ekspansi: W = n · R · T · ln(V₂ / V₁).',
      'W = 2 × 8,314 × 300 × ln(2) = 4.988,4 × 0,69315 ≈ 3.457,7 J ≈ 3,46 kJ.',
      'Dari Hukum I Termodinamika Q = ΔU + W = 0 + 3,46 kJ = +3,46 kJ (gas menyerap kalor).',
    ],
    answer: 'Usaha W = 3,46 kJ, ΔU = 0, dan kalor yang diserap gas Q = 3,46 kJ',
  },
  'gelombang-optik': {
    problem:
      'Cahaya monokromatik dengan panjang gelombang λ = 500 nm menyinari celah ganda berjarak d = 0,25 mm. Jika layar berada pada jarak L = 2,0 m, hitung jarak pita terang berdekatan Δy dan letak terang ke-3.',
    given: 'λ = 500 × 10⁻⁹ m, d = 0,25 × 10⁻³ m, L = 2,0 m, m = 3',
    steps: [
      'Konversi semua satuan ke meter: λ = 5×10⁻⁷ m dan d = 2,5×10⁻⁴ m.',
      'Hitung jarak antara dua garis terang berurutan: Δy = (λ · L) / d = (5×10⁻⁷ × 2,0) / (2,5×10⁻⁴).',
      'Δy = 10×10⁻⁷ / 2,5×10⁻⁴ = 4 × 10⁻³ m = 4,0 mm.',
      'Jarak terang orde ke-3 dari terang pusat adalah y₃ = m · Δy = 3 × 4,0 mm = 12,0 mm.',
    ],
    answer: 'Jarak antar pita terang Δy = 4,0 mm; posisi terang ke-3 berjarak 12,0 mm dari pusat',
  },
  'hukum-newton-bidang': {
    problem:
      'Balok bermassa m = 5 kg diletakkan di atas bidang miring kasar bersudut θ = 37° (sin 37° = 0,6; cos 37° = 0,8) dengan koefisien gesek kinetis μ_k = 0,25 (g = 10 m/s²). Hitung gaya normal N, gaya gesek f_k, dan percepatan turun balok.',
    given: 'm = 5 kg, θ = 37°, μ_k = 0,25, g = 10 m/s²',
    steps: [
      'Komponen gaya berat sejajar bidang: Wₓ = m·g sin 37° = 5 × 10 × 0,6 = 30 N.',
      'Gaya Normal tegak lurus bidang: N = m·g cos 37° = 5 × 10 × 0,8 = 40 N.',
      'Gaya gesek kinetis melawan luncuran: f_k = μ_k · N = 0,25 × 40 = 10 N.',
      'Dari Hukum II Newton: a = (Wₓ − f_k) / m = (30 − 10) / 5 = 20 / 5 = 4,0 m/s².',
    ],
    answer: 'N = 40 N, gaya gesek f_k = 10 N, percepatan meluncur a = 4,0 m/s²',
  },
  'tumbukan-momentum': {
    problem:
      'Bola A bermassa 3 kg bergerak ke kanan dengan kecepatan 8 m/s menumbuk bola B bermassa 1 kg yang diam. Jika tumbukan bersifat lenting sempurna (e = 1), hitung kecepatan akhir v_A′ dan v_B′.',
    given: 'm₁ = 3 kg, v₁ = +8 m/s, m₂ = 1 kg, v₂ = 0 m/s, e = 1',
    steps: [
      'Kekekalan momentum: 3(8) + 1(0) = 3v₁′ + 1v₂′ ⇒ 3v₁′ + v₂′ = 24.',
      'Persamaan koefisien restitusi e = 1: −(v₂′ − v₁′) / (0 − 8) = 1 ⇒ v₂′ − v₁′ = 8 ⇒ v₂′ = v₁′ + 8.',
      'Substitusi ke kekekalan momentum: 3v₁′ + (v₁′ + 8) = 24 ⇒ 4v₁′ = 16 ⇒ v₁′ = +4 m/s.',
      'Hitung v₂′ = 4 + 8 = +12 m/s (keduanya bergerak ke kanan).',
    ],
    answer: 'Kecepatan akhir v_A′ = +4 m/s dan v_B′ = +12 m/s ke kanan',
  },
  'medan-listrik': {
    problem:
      'Dua muatan titik q₁ = +4 µC di x = −2 m dan q₂ = +1 µC di x = +2 m terletak di sumbu-x (k = 9 × 10⁹ N·m²/C²). Hitung kuat medan listrik E dan potensial V tepat di titik asal O(0, 0).',
    given: 'q₁ = +4×10⁻⁶ C (r₁ = 2 m, arah +x); q₂ = +1×10⁻⁶ C (r₂ = 2 m, arah −x)',
    steps: [
      'Medan dari q₁ di O mengarah ke kanan (+x): E₁ = k q₁ / r₁² = (9×10⁹ × 4×10⁻⁶) / 2² = 9.000 N/C.',
      'Medan dari q₂ di O mengarah ke kiri (−x): E₂ = k q₂ / r₂² = (9×10⁹ × 1×10⁻⁶) / 2² = 2.250 N/C.',
      'Resultan medan vektor: E_net = E₁ − E₂ = 9.000 − 2.250 = 6.750 N/C (6,75 kN/C ke arah +x).',
      'Potensial skalar di O: V = k(q₁/r₁ + q₂/r₂) = 9×10⁹ (4×10⁻⁶/2 + 1×10⁻⁶/2) = 22.500 V (22,5 kV).',
    ],
    answer: '|E| = 6,75 kN/C ke arah +x dan Potensial listrik V = 22,5 kV',
  },
  'gaya-lorentz': {
    problem:
      'Sebuah proton (q = 1,6×10⁻¹⁹ C, m = 1,67×10⁻²⁷ kg) ditembakkan tegak lurus dengan laju v = 2 × 10⁶ m/s ke dalam medan magnet homogen B = 0,50 Tesla. Hitung gaya Lorentz F_B dan jari-jari lintasan siklotron R.',
    given: 'q = 1,6×10⁻¹⁹ C, m = 1,67×10⁻²⁷ kg, v = 2×10⁶ m/s, B = 0,50 T, θ = 90°',
    steps: [
      'Hitung gaya magnetik Lorentz: F_B = q · v · B · sin 90°.',
      'F_B = (1,6×10⁻¹⁹) × (2×10⁶) × 0,50 = 1,6 × 10⁻¹³ N.',
      'Gaya Lorentz bertindak sebagai gaya sentripetal: R = (m · v) / (|q| · B).',
      'R = (1,67×10⁻²⁷ × 2×10⁶) / (1,6×10⁻¹⁹ × 0,50) = 3,34×10⁻²¹ / 8×10⁻²⁰ = 0,04175 m ≈ 4,18 cm.',
    ],
    answer: 'Gaya Lorentz F_B = 1,6 × 10⁻¹³ N dan jari-jari lintasan R ≈ 4,18 cm',
  },
  'listrik-dinamis': {
    problem:
      'Dua resistor R₁ = 6 Ω dan R₂ = 12 Ω disusun paralel, kemudian dihubungkan dengan sumber tegangan DC V_s = 12 V. Hitung hambatan ekivalen R_ek, arus total sumber, dan daya total.',
    given: 'R₁ = 6 Ω, R₂ = 12 Ω (paralel), V_s = 12 V',
    steps: [
      'Hitung hambatan ekivalen paralel: 1/R_ek = 1/6 + 1/12 = 2/12 + 1/12 = 3/12 ⇒ R_ek = 4 Ω.',
      'Arus masing-masing cabang: I₁ = 12 / 6 = 2,0 A dan I₂ = 12 / 12 = 1,0 A.',
      'Arus total sumber (Kirchhoff KCL): I_total = I₁ + I₂ = 2 + 1 = 3,0 A (sama dengan V_s / R_ek = 12/4).',
      'Daya listrik total yang diserap: P = V_s · I_total = 12 × 3,0 = 36 W.',
    ],
    answer: 'R_ek = 4 Ω, Arus sumber I = 3,0 A (I₁ = 2 A, I₂ = 1 A), dan Daya P = 36 W',
  },
  'efek-doppler-gelombang': {
    problem:
      'Kereta api membunyikan peluit berfrekuensi f₀ = 680 Hz sambil bergerak mendekati peron pengamat diam dengan kelajuan v_s = 20 m/s (cepat rambat bunyi di udara v = 340 m/s). Hitung frekuensi f′ yang terdengar dan bilangan Mach kereta.',
    given: 'f₀ = 680 Hz, v_s = 20 m/s (mendekat), v_p = 0, v = 340 m/s',
    steps: [
      'Gunakan rumus Efek Doppler saat sumber mendekat: f′ = f₀ · v / (v − v_s).',
      'Substitusikan nilai: f′ = 680 × 340 / (340 − 20) = 680 × (340 / 320).',
      'f′ = 680 × 1,0625 = 722,5 Hz (terdengar lebih nyaring/tinggi).',
      'Hitung bilangan Mach = v_s / v = 20 / 340 ≈ 0,059 (subsonik).',
    ],
    answer: 'Frekuensi terdengar pengamat f′ = 722,5 Hz; Bilangan Mach ≈ 0,059',
  },
  'efek-fotolistrik-kuantum': {
    problem:
      'Cahaya ultraviolet berpanjang gelombang λ = 248 nm menyinari katoda logam Natrium dengan fungsi kerja Φ = 2,75 eV (gunakan hc ≈ 1240 eV·nm). Hitung energi foton, energi kinetik maksimum fotoelektron K_maks, dan tegangan henti V_s.',
    given: 'λ = 248 nm, Φ = 2,75 eV, hc = 1240 eV·nm',
    steps: [
      'Hitung energi foton datang: E_foton = hc / λ = 1240 / 248 = 5,00 eV.',
      'Karena E_foton (5,00 eV) > Φ (2,75 eV), elektron berhasil terlepas dari permukaan logam.',
      'Hitung energi kinetik maksimum elektron: K_maks = E_foton − Φ = 5,00 − 2,75 = 2,25 eV.',
      'Tegangan henti yang menghentikan elektron tercepat memenuhi e · V_s = K_maks ⇒ V_s = 2,25 Volt.',
    ],
    answer: 'E_foton = 5,00 eV, K_maks = 2,25 eV, dan tegangan henti V_s = 2,25 V',
  },
  'hukum-snellius-lensa': {
    problem:
      'Sebuah benda diletakkan 15 cm di depan lensa cembung tipis berkekuatan +10 cm fokusnya. Tentukan letak bayangan s′, perbesaran M, dan sifat bayangannya (serta uji sudut kritis kaca n=1,5 ke udara n=1,0).',
    given: 'f = +10 cm, s = 15 cm; kaca n₁ = 1,50 → udara n₂ = 1,00',
    steps: [
      'Persamaan lensa tipis: 1/s′ = 1/f − 1/s = 1/10 − 1/15 = (3 − 2)/30 = 1/30 ⇒ s′ = +30 cm.',
      'Perbesaran bayangan M = −s′ / s = −30 / 15 = −2× (tanda negatif berarti terbalik; s′ > 0 berarti nyata).',
      'Kuat lensa P = 100 / f(cm) = 100 / 10 = +10 Dioptri.',
      'Untuk optik pembiasan kaca→udara: sin θ_c = n₂/n₁ = 1,00/1,50 = 0,667 ⇒ θ_c ≈ 41,8°.',
    ],
    answer: 'Bayangan pada s′ = +30 cm (nyata, terbalik, 2× diperbesar), θ_c kaca–udara = 41,8°',
  },

  // Kimia
  'titrasi-asam-basa': {
    problem:
      'Sebanyak 50 mL larutan asam asetat (CH₃COOH, Ka = 1,8×10⁻⁵, pKa = 4,74) 0,10 M dititrasi dengan basa kuat NaOH 0,10 M. Hitung pH larutan saat penambahan 25 mL NaOH (setengah ekuivalen) dan volume titik ekuivalen.',
    given: 'V_a = 50 mL, M_a = 0,10 M (n_a = 5 mmol), M_b = 0,10 M, pKa = 4,74',
    steps: [
      'Mol awal asam lemah HA = 50 mL × 0,10 M = 5,0 mmol. Titik ekuivalen terjadi saat mol NaOH = 5,0 mmol ⇒ V_eq = 5,0 / 0,10 = 50 mL.',
      'Saat ditambah V_b = 25 mL NaOH: mmol OH⁻ = 25 × 0,10 = 2,5 mmol.',
      'Sisa asam [HA] setara 5,0 − 2,5 = 2,5 mmol, dan garam konjugasi [A⁻] terbentuk = 2,5 mmol.',
      'Menurut persamaan buffer Henderson–Hasselbalch: pH = pKa + log(2,5 / 2,5) = 4,74 + 0 = 4,74.',
    ],
    answer: 'Titik setengah ekuivalen pH = 4,74 (= pKa); Titik ekuivalen pada V_NaOH = 50 mL',
  },
  'kinetika-reaksi': {
    problem:
      'Dekomposisi N₂O₅ mengikuti kinetika orde satu dengan konstanta laju k = 0,03465 menit⁻¹ pada 45 °C. Hitung waktu paruh t₁/₂ serta sisa konsentrasi setelah 40 menit jika [A]₀ = 0,80 M.',
    given: 'Orde 1: k = 0,03465 min⁻¹, [A]₀ = 0,80 M, t = 40 menit',
    steps: [
      'Hitung waktu paruh orde satu: t₁/₂ = ln(2) / k ≈ 0,693 / 0,03465 = 20 menit.',
      'Waktu t = 40 menit setara dengan n = 40 / 20 = 2 kali waktu paruh.',
      'Hitung sisa konsentrasi: [A]ₜ = [A]₀ · (½)ⁿ = 0,80 × (½)² = 0,80 × 0,25 = 0,20 M.',
      '(Cek lewat e^(−kt): 0,80 × exp(−0,03465 × 40) = 0,80 × exp(−1,386) = 0,20 M.)',
    ],
    answer: 'Waktu paruh t₁/₂ = 20 menit dan konsentrasi tersisa [A]₄₀ = 0,20 M',
  },
  'kesetimbangan-kimia': {
    problem:
      'Dalam wadah 2 liter pada suhu tetap terjadi kesetimbangan PCl₅(g) ⇌ PCl₃(g) + Cl₂(g). Mula-mula dimasukkan 1,0 mol PCl₅, dan saat setimbang tersisa 0,4 mol PCl₅. Hitung tetapan kesetimbangan K_c dan arah pergeseran jika volume diperkecil.',
    given: 'V = 2 L, n_awal(PCl₅) = 1,0 mol, n_setimbang(PCl₅) = 0,4 mol',
    steps: [
      'Mol PCl₅ yang terurai = 1,0 − 0,4 = 0,6 mol. Berdasarkan koefisien 1:1:1, terbentuk 0,6 mol PCl₃ dan 0,6 mol Cl₂.',
      'Hitung molaritas saat setimbang (bagi V = 2 L): [PCl₅] = 0,2 M, [PCl₃] = 0,3 M, [Cl₂] = 0,3 M.',
      'Hitung K_c = ([PCl₃]·[Cl₂]) / [PCl₅] = (0,3 × 0,3) / 0,2 = 0,09 / 0,2 = 0,45 M.',
      'Jika volume diperkecil (tekanan naik), reaksi bergeser ke sisi mol gas lebih sedikit (kiri: 1 mol vs 2 mol).',
    ],
    answer: 'K_c = 0,45 M; memperkecil volume menggeser kesetimbangan ke kiri (arah PCl₅)',
  },
  'elektrokimia-nernst': {
    problem:
      'Sel Galvani Zn|Zn²⁺(0,01 M) || Cu²⁺(1,0 M)|Cu memiliki potensial sel standar E° = +1,10 V (n = 2). Hitung potensial sel E_sel dan massa tembaga (Ar = 63,5) yang terendapkan oleh arus 1,93 A selama 500 detik.',
    given: 'E° = +1,10 V, n = 2, [Zn²⁺] = 0,01 M, [Cu²⁺] = 1,0 M, I = 1,93 A, t = 500 s, F = 96.500 C/mol',
    steps: [
      'Hitung kuosien reaksi Q = [Zn²⁺] / [Cu²⁺] = 0,01 / 1,0 = 10⁻² ⇒ log Q = −2.',
      'Terapkan Persamaan Nernst: E_sel = 1,10 − (0,0592 / 2)(−2) = 1,10 + 0,0592 = 1,159 V.',
      'Untuk elektrolisis Faraday: muatan Q_listrik = I · t = 1,93 × 500 = 965 Coulomb = 0,01 mol e⁻.',
      'Massa Cu = (0,01 / 2) × 63,5 = 0,3175 gram.',
    ],
    answer: 'E_sel = +1,159 V (lebih besar dari E°) dan massa endapan Cu = 0,318 gram',
  },
  'termokimia-entalpi': {
    problem:
      'Sebanyak 0,05 mol logam Mg dilarutkan dalam kalorimeter berisi 100 gram larutan asam encer (c = 4,18 J/(g·°C)), menaikkan suhu dari 24,0 °C menjadi 34,0 °C. Hitung kalor reaksi q dan entalpi molar reaksi ΔH dalam kJ/mol.',
    given: 'n = 0,05 mol, m = 100 g, c = 4,18 J/g°C, ΔT = 34,0 − 24,0 = +10,0 °C',
    steps: [
      'Hitung kalor yang diserap larutan air: q_larutan = m · c · ΔT = 100 × 4,18 × 10,0 = 4.180 J = 4,18 kJ.',
      'Karena suhu larutan naik, reaksi bersifat eksotermis sehingga q_reaksi = −4,18 kJ.',
      'Hitung entalpi per mol Mg bereaksi: ΔH = q_reaksi / n = −4,18 kJ / 0,05 mol.',
      'Diperoleh ΔH = −83,6 kJ/mol.',
    ],
    answer: 'Kalor dilepas q = 4,18 kJ dengan entalpi reaksi ΔH = −83,6 kJ/mol (eksotermis)',
  },
  'kelarutan-ksp': {
    problem:
      'Garam PbI₂ memiliki K_sp = 4 × 10⁻⁹ pada 25 °C. Hitung kelarutan molar PbI₂ dalam air murni, serta kelarutannya dalam larutan NaI 0,10 M (efek ion senama I⁻).',
    given: 'PbI₂(s) ⇌ Pb²⁺ + 2I⁻, K_sp = 4 × 10⁻⁹, [I⁻]_tambahan = 0,10 M',
    steps: [
      'Dalam air murni: [Pb²⁺] = s dan [I⁻] = 2s ⇒ K_sp = s · (2s)² = 4s³.',
      '4s³ = 4 × 10⁻⁹ ⇒ s³ = 10⁻⁹ ⇒ s_murni = 1,0 × 10⁻³ M.',
      'Dalam NaI 0,10 M: ion senama [I⁻] ≈ 0,10 M mendominasi kelarutan garam.',
      'Substitusi ke K_sp: s′ · (0,10)² = 4 × 10⁻⁹ ⇒ s′ = (4 × 10⁻⁹) / 0,01 = 4,0 × 10⁻⁷ M (turun 2.500×).',
    ],
    answer: 'Kelarutan air murni s = 1,0 × 10⁻³ M; dalam NaI 0,1 M turun menjadi s′ = 4,0 × 10⁻⁷ M',
  },

  // Mekanika Teknik
  'lingkaran-mohr': {
    problem:
      'Suatu elemen tegangan 2D mengalami σₓ = 110 MPa, σᵧ = 30 MPa, dan tegangan geser τₓᵧ = 30 MPa. Tentukan pusat Lingkaran Mohr σ_avg, tegangan utama σ₁ dan σ₂, serta tegangan geser maksimum τ_maks.',
    given: 'σₓ = 110 MPa, σᵧ = 30 MPa, τₓᵧ = 30 MPa',
    steps: [
      'Hitung pusat Lingkaran Mohr: σ_avg = (σₓ + σᵧ)/2 = (110 + 30)/2 = 70 MPa.',
      'Hitung jari-jari lingkaran R (sekaligus τ_maks): R = √[((110 − 30)/2)² + 30²] = √(40² + 30²) = √2500 = 50 MPa.',
      'Hitung tegangan utama maksimum σ₁ = σ_avg + R = 70 + 50 = 120 MPa.',
      'Hitung tegangan utama minimum σ₂ = σ_avg − R = 70 − 50 = 20 MPa.',
    ],
    answer: 'σ₁ = 120 MPa, σ₂ = 20 MPa, tegangan geser maksimum τ_maks = 50 MPa',
  },
  'rangka-batang-truss': {
    problem:
      'Rangka batang segitiga sama sisi ABC (sudut 60°) bertumpuan sendi-rol di alas AC dengan bentang 4 m memikul beban vertikal P = 20 kN di simpul puncak B. Hitung reaksi tumpuan R_Ay, R_Cy dan gaya aksial pada batang miring AB.',
    given: 'Simetris, sudut alas θ = 60°, P = 20 kN ke bawah di puncak B',
    steps: [
      'Kesetimbangan gaya vertikal dan simetri beban: R_Ay = R_Cy = P / 2 = 20 / 2 = 10 kN (ke atas).',
      'Karena tidak ada gaya horizontal luar, reaksi horizontal tumpuan sendi A adalah R_Ax = 0.',
      'Tinjau kesetimbangan simpul A (ΣFᵧ = 0): R_Ay + F_AB sin 60° = 0.',
      'F_AB = −10 / (√3/2) = −20 / √3 ≈ −11,55 kN (tanda negatif berarti batang AB mengalami TEKAN / Compression).',
    ],
    answer: 'R_Ay = R_Cy = 10 kN, gaya batang AB & BC = 11,55 kN (Tekan / Compression)',
  },
  'kolom-tekuk-euler': {
    problem:
      'Kolom baja dengan E = 200 GPa dan momen inersia I = 2,0 × 10⁻⁶ m⁴ memiliki panjang L = 4 m dengan kedua ujung bertumpuan sendi (K = 1,0). Hitung beban tekuk kritis Euler P_cr dan faktor keamanan bila memikul beban aksial 80 kN.',
    given: 'E = 2×10¹¹ Pa, I = 2×10⁻⁶ m⁴, L = 4 m, K = 1,0, P_kerja = 80 kN (π² ≈ 9,87)',
    steps: [
      'Hitung panjang efektif kolom: L_eff = K · L = 1,0 × 4 = 4 m.',
      'Gunakan rumus Euler: P_cr = (π² · E · I) / (K·L)².',
      'P_cr = (9,87 × 2×10¹¹ × 2×10⁻⁶) / 4² = (3,948 × 10⁶) / 16 = 246.740 N ≈ 246,7 kN.',
      'Faktor keamanan SF = P_cr / P_kerja = 246,7 / 80 ≈ 3,08 (> 1, aman dari tekuk).',
    ],
    answer: 'Beban tekuk kritis P_cr ≈ 246,7 kN dengan Safety Factor SF = 3,08',
  },

  // Teknik Mesin
  'siklus-otto': {
    problem:
      'Sebuah mesin bensin Siklus Otto ideal memiliki rasio kompresi r = 9 dengan rasio kalor jenis udara γ = 1,4. Hitung efisiensi termal siklus Otto dan kerja bersih jika panas masuk q_in = 1.200 kJ/kg.',
    given: 'r = V₁/V₂ = 9, γ = 1,4, q_in = 1.200 kJ/kg',
    steps: [
      'Gunakan rumus efisiensi termal Siklus Otto: η_Otto = 1 − 1 / r^(γ − 1).',
      'Hitung r^(1,4 − 1) = 9^0,4 = (3²)^0,4 = 3^0,8 ≈ 2,408.',
      'η_Otto = 1 − (1 / 2,408) = 1 − 0,4152 = 0,5848 atau 58,5%.',
      'Kerja spesifik bersih w_net = η_Otto × q_in = 0,5848 × 1.200 ≈ 701,8 kJ/kg.',
    ],
    answer: 'Efisiensi termal η_Otto = 58,5% dengan kerja bersih 701,8 kJ/kg',
  },
  'poros-torsi': {
    problem:
      'Sebuah poros transmisi pejal berdiameter d = 40 mm (r = 0,02 m) menyalurkan torsi T = 400 N·m pada putaran 1.500 RPM. Hitung tegangan geser puntir maksimum τ_maks dan daya P yang disalurkan.',
    given: 'r = 0,02 m, T = 400 N·m, N = 1.500 RPM',
    steps: [
      'Hitung momen inersia polar penampang pejal: J = (π · r⁴) / 2 = π(0,02)⁴ / 2 = 2,513 × 10⁻⁷ m⁴.',
      'Tegangan geser maksimum di permukaan luar: τ_maks = T · r / J = (400 × 0,02) / (2,513×10⁻⁷) = 31,83 MPa.',
      'Konversi RPM ke kecepatan sudut ω = 2πN / 60 = 2π(1500)/60 = 50π ≈ 157,08 rad/s.',
      'Daya transmisi P = T · ω = 400 × 157,08 = 62.832 W ≈ 62,8 kW.',
    ],
    answer: 'τ_maks = 31,8 MPa dan daya transmisi poros P = 62,8 kW',
  },
  'dinamika-fluida': {
    problem:
      'Air (ρ = 1.000 kg/m³) mengalir horizontal di pipa Venturi dari penampang masuk D₁ = 10 cm dengan kecepatan v₁ = 2 m/s menuju leher D₂ = 5 cm. Hitung kecepatan v₂ dan penurunan tekanan statis ΔP = P₁ − P₂.',
    given: 'D₁ = 0,10 m, D₂ = 0,05 m, v₁ = 2 m/s, ρ = 1.000 kg/m³',
    steps: [
      'Dari persamaan kontinuitas A₁v₁ = A₂v₂: v₂ = v₁ · (D₁ / D₂)² = 2 × (10 / 5)² = 2 × 4 = 8 m/s.',
      'Terapkan Persamaan Bernoulli pada pipa datar (z₁ = z₂): P₁ + ½ρv₁² = P₂ + ½ρv₂².',
      'ΔP = P₁ − P₂ = ½ · ρ · (v₂² − v₁²) = 0,5 × 1.000 × (8² − 2²).',
      'ΔP = 500 × (64 − 4) = 30.000 Pa = 30 kPa.',
    ],
    answer: 'Kecepatan di leher v₂ = 8 m/s dan penurunan tekanan ΔP = 30 kPa',
  },
  'roda-gigi-kinematika': {
    problem:
      'Pasangan roda gigi reduksi memiliki pinion penggerak Z₁ = 18 gigi (putaran n₁ = 1.800 RPM, torsi T₁ = 30 N·m) dan gear keluaran Z₂ = 72 gigi dengan efisiensi mekanis η = 92%. Hitung rasio transmisi, putaran keluaran n₂, dan torsi keluaran T₂.',
    given: 'Z₁ = 18, Z₂ = 72, n₁ = 1.800 RPM, T₁ = 30 N·m, η = 0,92',
    steps: [
      'Hitung rasio reduksi gigi i = Z₂ / Z₁ = 72 / 18 = 4 : 1.',
      'Putaran poros keluaran melambat menjadi n₂ = n₁ / i = 1.800 / 4 = 450 RPM.',
      'Torsi keluaran diperkuat oleh rasio i dengan koreksi efisiensi: T₂ = η · i · T₁.',
      'T₂ = 0,92 × 4 × 30 = 110,4 N·m.',
    ],
    answer: 'Rasio 4:1, putaran keluaran n₂ = 450 RPM, torsi keluaran T₂ = 110,4 N·m',
  },
  'siklus-carnot-rankine': {
    problem:
      'Sebuah pembangkit tenaga uap bekerja di antara suhu boiler T_H = 800 K dan suhu kondensor T_C = 320 K sambil menyerap panas Q_H = 500 MW. Hitung efisiensi ideal Carnot serta daya keluaran aktual jika efisiensi relatifnya 60% Carnot.',
    given: 'T_H = 800 K, T_C = 320 K, Q_H = 500 MW, faktor aktual = 0,60',
    steps: [
      'Hitung batas efisiensi maksimum Carnot: η_Carnot = 1 − (T_C / T_H) = 1 − (320 / 800) = 1 − 0,40 = 60%.',
      'Efisiensi siklus pembangkit aktual η_aktual = 0,60 × 60% = 36%.',
      'Daya listrik bersih turbin W_net = η_aktual × Q_H = 0,36 × 500 MW = 180 MW.',
      'Kalor yang harus dibuang di kondensor Q_C = 500 − 180 = 320 MW.',
    ],
    answer: 'η_Carnot = 60%, efisiensi aktual = 36%, menghasilkan daya bersih 180 MW',
  },

  // Teknik Sipil
  'analisis-balok': {
    problem:
      'Balok tumpuan sederhana (sendi-rol) dengan bentang L = 6 m memikul beban merata q = 12 kN/m di seluruh bentang (EI = 2,4 × 10⁴ kN·m²). Hitung reaksi tumpuan, momen lentur maksimum M_maks, dan lendutan maksimum δ_maks.',
    given: 'L = 6 m, q = 12 kN/m, EI = 24.000 kN·m²',
    steps: [
      'Reaksi di tumpuan kiri & kanan simetris: R_A = R_B = (q · L) / 2 = (12 × 6) / 2 = 36 kN.',
      'Momen lentur maksimum terjadi di tengah bentang (x = 3 m saat gaya geser V = 0): M_maks = qL² / 8 = (12 × 36) / 8 = 54 kN·m.',
      'Hitung lendutan elastis maksimum: δ_maks = (5 q L⁴) / (384 E I).',
      'δ_maks = (5 × 12 × 6⁴) / (384 × 24.000) = 77.760 / 9.216.000 ≈ 0,00844 m = 8,44 mm (< batas L/360 = 16,7 mm).',
    ],
    answer: 'R_A = R_B = 36 kN, M_maks = 54 kN·m, dan lendutan tengah δ_maks = 8,44 mm (Aman)',
  },
  'tekanan-tanah': {
    problem:
      'Dinding penahan tanah setinggi H = 4 m menahan tanah timbunan pasir tanpa kohesi (c = 0, γ = 18 kN/m³, sudut geser dalam φ = 30°). Hitung koefisien tekanan aktif Rankine K_a dan total gaya dorong tanah aktif P_a per meter lebar.',
    given: 'H = 4 m, γ = 18 kN/m³, φ = 30°, c = 0',
    steps: [
      'Hitung koefisien tekanan aktif Rankine: K_a = tan²(45° − φ/2) = tan²(45° − 15°) = tan²(30°) = 1/3 ≈ 0,333.',
      'Tekanan tanah aktif lateral di dasar dinding (z = H): σ_a = K_a · γ · H = (1/3) × 18 × 4 = 24 kPa.',
      'Resultan gaya dorong segitiga Rankine P_a = ½ · σ_a · H = ½ × 24 × 4 = 48 kN/m.',
      'Titik tangkap gaya dorong P_a berada pada ketinggian H/3 = 1,33 m dari dasar dinding.',
    ],
    answer: 'K_a = 0,333, tekanan dasar 24 kPa, dan total gaya dorong aktif P_a = 48 kN/m',
  },
  'beton-bertulang': {
    problem:
      'Balok beton bertulang persegi berukuran b = 300 mm dan tinggi efektif d = 450 mm memakai mutu beton f′c = 25 MPa dan baja fy = 400 MPa dengan tulangan tarik As = 1.256 mm². Hitung tinggi blok tekan Whitney a dan kapasitas lentur desain φMn.',
    given: 'b = 300 mm, d = 450 mm, f′c = 25 MPa, fy = 400 MPa, As = 1.256 mm², φ = 0,90',
    steps: [
      'Hitung gaya tarik baja Ts = As · fy = 1.256 × 400 = 502.400 N = 502,4 kN.',
      'Kedalaman blok tekan ekivalen Whitney: a = Ts / (0,85 · f′c · b) = 502.400 / (0,85 × 25 × 300) = 502.400 / 6.375 = 78,8 mm.',
      'Hitung momen nominal Mn = Ts · (d − a/2) = 502,4 kN × (0,45 − 0,0788/2) m = 502,4 × 0,4106 = 206,3 kN·m.',
      'Karena c = a / 0,85 = 92,7 mm (ε_t ≈ 0,0116 ≥ 0,005), pakai φ = 0,90 ⇒ φMn = 0,90 × 206,3 = 185,7 kN·m.',
    ],
    answer: 'Tinggi blok tekan a = 78,8 mm dan kapasitas lentur desain φMn = 185,7 kN·m',
  },

  // Teknik Industri
  'antrean-eoq-industri': {
    problem:
      'Permintaan komponen tahunan D = 4.500 unit dengan biaya pesan S = Rp 100.000/order dan biaya simpan H = Rp 2.500/unit/tahun. Hitung kuantitas pemesanan ekonomis Q*, serta panjang antrean L_q jika pos inspeksi kedatangan λ = 18/jam dilayani μ = 24/jam.',
    given: 'EOQ: D = 4.500, S = 100.000, H = 2.500; Antrean M/M/1: λ = 18/jam, μ = 24/jam',
    steps: [
      'Hitung EOQ optimal: Q* = √(2DS / H) = √[(2 × 4.500 × 100.000) / 2.500] = √(360.000) = 600 unit.',
      'Frekuensi order per tahun = D / Q* = 4.500 / 600 = 7,5 kali/tahun.',
      'Untuk sistem antrean M/M/1, hitung utilisasi stasiun ρ = λ / μ = 18 / 24 = 0,75 (75%).',
      'Rata-rata panjang antrean L_q = ρ² / (1 − ρ) = 0,75² / 0,25 = 0,5625 / 0,25 = 2,25 unit menunggu.',
    ],
    answer: 'EOQ Q* = 600 unit/pesan; Utilitas stasiun ρ = 75% dengan antrean L_q = 2,25 unit',
  },
  'peta-kendali-spc': {
    problem:
      'Diameter poros desain berspesifikasi 25,00 ± 0,30 mm (LSL = 24,70, USL = 25,30). Data sampel (n = 4) menunjukkan rata-rata proses μ = 25,05 mm dan σ = 0,05 mm. Hitung batas kendali ±3σ X̄-chart dan indeks kapabilitas Cₚ & Cₚₖ.',
    given: 'Target μ₀ = 25,00, μ = 25,05, σ = 0,05 mm, n = 4, USL = 25,30, LSL = 24,70',
    steps: [
      'Hitung batas kendali peta X̄ (±3σ/√n): 25,00 ± 3(0,05)/√4 = 25,00 ± 0,075 ⇒ UCL = 25,075 mm, LCL = 24,925 mm.',
      'Hitung potensi kapabilitas proses Cₚ = (USL − LSL) / (6σ) = (25,30 − 24,70) / (6 × 0,05) = 0,60 / 0,30 = 2,00.',
      'Hitung Cₚₖ terhadap batas atas & bawah: (25,30 − 25,05)/(3×0,05) = 0,25/0,15 = 1,67; (25,05 − 24,70)/0,15 = 2,33.',
      'Ambil nilai minimum ⇒ Cₚₖ = 1,67 (> 1,33, proses sangat kapabel).',
    ],
    answer: 'UCL/LCL = 25,075 / 24,925 mm; Indeks kapabilitas Cₚ = 2,00 dan Cₚₖ = 1,67',
  },

  // Teknik Elektro
  'rangkaian-rlc': {
    problem:
      'Rangkaian seri R-L-C memiliki R = 40 Ω, L = 100 mH, dan C = 25,33 µF dihubungkan ke sumber AC V_rms = 100 V pada frekuensi f = 100 Hz. Hitung frekuensi resonansi f₀, impedansi Z, dan arus I_rms.',
    given: 'R = 40 Ω, L = 0,10 H, C = 25,33×10⁻⁶ F, f = 100 Hz, V_rms = 100 V',
    steps: [
      'Frekuensi resonansi f₀ = 1 / [2π√(0,10 × 25,33×10⁻⁶)] = 1 / (2π × 1,5915×10⁻³) ≈ 100,0 Hz.',
      'Hitung reaktansi pada f = 100 Hz: X_L = 2π(100)(0,10) ≈ 62,83 Ω; X_C = 1/(2π·100·25,33×10⁻⁶) ≈ 62,83 Ω.',
      'Karena X_L = X_C, rangkaian sedang BERESONANSI ⇒ Impedansi minimum Z = √[R² + (X_L − X_C)²] = 40 Ω.',
      'Arus rangkaian I_rms = V_rms / Z = 100 / 40 = 2,50 A (sudut fase φ = 0°).',
    ],
    answer: 'Frekuensi resonansi f₀ = 100 Hz, Impedansi Z = 40 Ω, dan Arus I_rms = 2,50 A',
  },
  'transistor-opamp': {
    problem:
      'Penguat Op-Amp Inverting menggunakan R_in = 4 kΩ dan R_f = 20 kΩ dengan catu daya ±12 V. Hitung tegangan keluaran V_out jika sinyal masuk V_in = +1,8 V dan +3,0 V, serta hitung frekuensi potong filter RC jika R = 10 kΩ dan C = 15,9 nF.',
    given: 'R_in = 4 kΩ, R_f = 20 kΩ, V_cc = ±12 V; Filter RC: R = 10⁴ Ω, C = 15,9×10⁻⁹ F',
    steps: [
      'Hitung penguatan tegangan inverting: A_v = −R_f / R_in = −20 / 4 = −5 kali.',
      'Untuk V_in = +1,8 V: V_out = −5 × 1,8 = −9,0 V (masih aman di dalam batas ±12 V).',
      'Untuk V_in = +3,0 V: teoretis −15,0 V, namun terklip saturasi oleh catu menjadi −12,0 V.',
      'Frekuensi potong −3 dB filter lolos rendah: f_c = 1 / (2πRC) = 1 / (2π × 10⁴ × 15,9×10⁻⁹) ≈ 1.000 Hz (1 kHz).',
    ],
    answer: 'A_v = −5× (V_out = −9 V untuk 1,8 V; klip −12 V untuk 3 V), f_c filter = 1,0 kHz',
  },
  'konverter-buck-daya': {
    problem:
      'Konverter Buck DC–DC menurunkan tegangan masukan V_in = 48 V ke keluaran V_out = 12 V pada beban R = 6 Ω, dengan induktor L = 150 µH dan frekuensi switching f_sw = 50 kHz. Hitung duty cycle D, arus beban rata-rata I_out, dan riak arus ΔI_L.',
    given: 'V_in = 48 V, V_out = 12 V, R = 6 Ω, L = 150×10⁻⁶ H, f_sw = 50.000 Hz',
    steps: [
      'Hitung duty cycle CCM: D = V_out / V_in = 12 / 48 = 0,25 (25%).',
      'Arus rata-rata induktor/beban: I_out = V_out / R = 12 / 6 = 2,0 A.',
      'Hitung riak arus puncak-ke-puncak: ΔI_L = [V_out (1 − D)] / (L · f_sw) = [12 × 0,75] / (150×10⁻⁶ × 50.000).',
      'ΔI_L = 9 / 7,5 = 1,2 A ⇒ I_min = 2,0 − 0,6 = 1,4 A > 0 (Mode Kontinu CCM terkonfirmasi).',
    ],
    answer: 'Duty Cycle D = 25%, Arus beban 2,0 A, Riak ΔI_L = 1,2 A (Operasi CCM)',
  },

  // Teknik Kimia & Sistem
  'reaktor-cstr': {
    problem:
      'Reaktor pengaduk kontinu (CSTR) bervolume V = 500 L dialiri umpan laju F₀ = 100 L/menit dengan konsentrasi awal C_A0 = 2,0 mol/L dan konstanta laju orde-1 k = 0,25 menit⁻¹. Hitung waktu tinggal τ dan konsentrasi keluaran tunak C_A.',
    given: 'V = 500 L, F₀ = 100 L/min, C_A0 = 2,0 mol/L, k = 0,25 min⁻¹',
    steps: [
      'Hitung waktu tinggal hidraulik (residence time): τ = V / F₀ = 500 / 100 = 5,0 menit.',
      'Hitung bilangan Damköhler tak berdimensi: Da = k · τ = 0,25 × 5,0 = 1,25.',
      'Gunakan neraca massa CSTR tunak reaksi orde-1: C_A = C_A0 / (1 + k·τ).',
      'C_A = 2,0 / (1 + 1,25) = 2,0 / 2,25 = 0,889 mol/L (konversi X_A = 1,25/2,25 = 55,6%).',
    ],
    answer: 'Waktu tinggal τ = 5,0 menit, konsentrasi keluar C_A = 0,889 mol/L (konversi 55,6%)',
  },
  'penukar-kalor': {
    problem:
      'Penukar kalor aliran berlawanan arah (Counter-Flow) mendinginkan fluida panas dari 140 °C ke 80 °C, sementara air pendingin masuk 20 °C dan keluar 60 °C. Jika U = 500 W/(m²·K) dan laju kalor Q = 100 kW, hitung ΔT_LMTD dan luas perpindahan panas A.',
    given: 'T_h,in = 140 °C, T_h,out = 80 °C; T_c,in = 20 °C, T_c,out = 60 °C; U = 500 W/m²K, Q = 100.000 W',
    steps: [
      'Hitung beda temperatur pada kedua ujung Counter-Flow: ΔT₁ = T_h,in − T_c,out = 140 − 60 = 80 °C.',
      'ΔT₂ = T_h,out − T_c,in = 80 − 20 = 60 °C.',
      'Hitung ΔT_LMTD = (80 − 60) / ln(80 / 60) = 20 / ln(1,333) = 20 / 0,2877 ≈ 69,52 °C.',
      'Dari Q = U · A · ΔT_LMTD ⇒ A = 100.000 / (500 × 69,52) ≈ 2,88 m².',
    ],
    answer: 'ΔT_LMTD = 69,52 °C dan luas penukar kalor yang dibutuhkan A = 2,88 m²',
  },
  'gesekan-statis-kinetis': {
    problem:
      'Sebuah balok baja bermassa m = 10 kg berada di atas lantai horizontal kasar (μ_s = 0,60 dan μ_k = 0,40; g = 9,8 m/s²). Hitung gaya gesek jika ditarik gaya horizontal F = 50 N, lalu hitung percepatan jika gaya tarik dinaikkan menjadi F = 79,2 N.',
    given: 'm = 10 kg, g = 9,8 m/s², μ_s = 0,60, μ_k = 0,40',
    steps: [
      'Hitung gaya normal pada permukaan horizontal: N = m · g = 10 × 9,8 = 98,0 N.',
      'Hitung batas gaya gesek statis maksimum: f_s,maks = μ_s · N = 0,60 × 98,0 = 58,8 N.',
      'Saat F = 50 N (< 58,8 N), balok belum bergeser (diam), sehingga f_s = F = 50 N dan percepatan a = 0 m/s².',
      'Saat F = 79,2 N (> 58,8 N), balok meluncur sehingga berlaku gaya gesek kinetis f_k = μ_k · N = 0,40 × 98,0 = 39,2 N.',
      'Hitung percepatan luncur: a = (F − f_k) / m = (79,2 − 39,2) / 10 = 40 / 10 = 4,0 m/s².',
    ],
    answer: 'Saat F = 50 N balok diam (f_s = 50 N); saat F = 79,2 N balok meluncur dengan a = 4,0 m/s² (f_k = 39,2 N)',
  },
  'perpindahan-kalor': {
    problem:
      'Dinding baja datar (k = 50 W/(m·K)) seluas A = 0,8 m² dan tebal d = 4 cm memisahkan ruang panas 150 °C dari sisi luar 30 °C. Hitung laju perpindahan kalor konduksi Q̇ serta resistansi termal dinding R_th.',
    given: 'k = 50 W/(m·K), A = 0,8 m², d = 0,04 m, T₁ = 150 °C, T₂ = 30 °C',
    steps: [
      'Hitung selisih suhu ΔT = T₁ − T₂ = 150 − 30 = 120 °C = 120 K.',
      'Gunakan Hukum Konduksi Fourier: Q̇ = k · A · ΔT / d.',
      'Substitusi nilai: Q̇ = 50 × 0,8 × 120 / 0,04 = 4.800 / 0,04 = 120.000 W = 120 kW.',
      'Hitung resistansi termal konduksi: R_th = d / (k · A) = 0,04 / (50 × 0,8) = 0,04 / 40 = 0,001 K/W.',
    ],
    answer: 'Laju perpindahan kalor Q̇ = 120 kW (120.000 W) dengan resistansi termal R_th = 0,001 K/W',
  },
  'momen-inersia-sentroid': {
    problem:
      'Suatu balok penampang T tersusun atas web vertikal (lebar 20 mm, tinggi 100 mm) di bawah flens horizontal (lebar 120 mm, tebal 20 mm). Hitung posisi sentroid ȳ dari sisi dasar dan momen inersia Iₓ terhadap sumbu netral horizontalnya.',
    given: 'Web: b₁ = 20 mm, h₁ = 100 mm; Flens: b₂ = 120 mm, h₂ = 20 mm',
    steps: [
      'Luas & sentroid web (bagian 1): A₁ = 20 × 100 = 2.000 mm², y₁ = 100 / 2 = 50 mm.',
      'Luas & sentroid flens (bagian 2): A₂ = 120 × 20 = 2.400 mm², y₂ = 100 + 20 / 2 = 110 mm.',
      'Sentroid gabungan: ȳ = (2000×50 + 2400×110) / (2000 + 2400) = 364.000 / 4.400 ≈ 82,73 mm dari dasar.',
      'Teorema Sumbu Sejajar pada web: I₁ = (20×100³)/12 + 2000×(50 − 82,73)² ≈ 1,667×10⁶ + 2,142×10⁶ = 3,809×10⁶ mm⁴.',
      'Pada flens: I₂ = (120×20³)/12 + 2400×(110 − 82,73)² ≈ 0,080×10⁶ + 1,785×10⁶ = 1,865×10⁶ mm⁴ ⇒ Iₓ ≈ 5,67×10⁶ mm⁴.',
    ],
    answer: 'Sentroid ȳ = 82,73 mm dari dasar dengan momen inersia total Iₓ ≈ 5,67 × 10⁶ mm⁴',
  },
  'tegangan-gabungan-bejana': {
    problem:
      'Sebuah tangki silindris berdiameter dalam D = 1,0 m (r = 500 mm) dengan tebal dinding t = 10 mm menyimpan gas bertekanan internal P = 2,0 MPa. Hitung tegangan keliling (hoop) σ_θ, tegangan aksial σ_z, serta faktor keamanan bila kuat luluh baja σ_y = 250 MPa.',
    given: 'r = 500 mm, t = 10 mm (r/t = 50 ≥ 10 dinding tipis), P = 2,0 MPa, σ_y = 250 MPa',
    steps: [
      'Hitung tegangan keliling (hoop): σ_θ = (P · r) / t = (2,0 × 500) / 10 = 100 MPa.',
      'Hitung tegangan memanjang (longitudinal): σ_z = (P · r) / (2t) = 100 / 2 = 50 MPa.',
      'Hitung tegangan von Mises (tanpa torsi): σ_v = √(100² − 100×50 + 50²) = √7.500 ≈ 86,60 MPa.',
      'Hitung faktor keamanan terhadap luluh: SF = σ_y / σ_v = 250 / 86,60 ≈ 2,89.',
    ],
    answer: 'σ_θ = 100 MPa, σ_z = 50 MPa, tegangan von Mises 86,6 MPa, dan faktor keamanan SF = 2,89',
  },
  'getaran-mekanis-mesin': {
    problem:
      'Mesin kompresor bermassa m = 50 kg dipasang di atas empat pegas isolator paralel dengan kekakuan total k = 20.000 N/m. Tentukan frekuensi alami sistem (rad/s dan Hz) serta kecepatan putar kritis mesin (RPM) yang memicu resonansi.',
    given: 'm = 50 kg, k = 20.000 N/m',
    steps: [
      'Hitung frekuensi sudut alami: ωₙ = √(k / m) = √(20.000 / 50) = √400 = 20 rad/s.',
      'Konversi ke Hertz: fₙ = ωₙ / (2π) = 20 / 6,2832 ≈ 3,18 Hz.',
      'Konversi ke putaran kritis RPM: n_kritis = 60 × fₙ = 60 × 3,183 ≈ 191 RPM.',
      'Agar tercapai isolasi getaran aman (r > √2), mesin harus dioperasikan di atas √2 × 191 ≈ 270 RPM.',
    ],
    answer: 'ωₙ = 20 rad/s (fₙ = 3,18 Hz), resonansi terjadi pada 191 RPM (zona isolasi > 270 RPM)',
  },
  'konduksi-sirip-pendingin': {
    problem:
      'Sirip pendingin aluminium datar (k = 200 W/m·K) berukuran tebal t = 4 mm dan panjang L = 50 mm berada di aliran udara konveksi h = 40 W/(m²·K). Hitung parameter sirip m (dengan aproksimasi keliling/luas P/A_c ≈ 2/t) serta efisiensi termal sirip η_f.',
    given: 'k = 200 W/m·K, t = 0,004 m, L = 0,05 m, h = 40 W/m²K',
    steps: [
      'Untuk pelat lebar tipis, P / A_c ≈ 2 / t = 2 / 0,004 = 500 m⁻¹.',
      'Hitung m = √(h · P / (k · A_c)) = √(40 × 500 / 200) = √100 = 10 m⁻¹.',
      'Hitung nilai tak berdimensi m · L = 10 × 0,05 = 0,50.',
      'Efisiensi sirip ujung terisolasi: η_f = tanh(0,50) / 0,50 ≈ 0,4621 / 0,50 ≈ 0,924 (92,4%).',
    ],
    answer: 'Parameter sirip m = 10 m⁻¹ dan efisiensi sirip pendingin sangat tinggi sebesar 92,4%',
  },
  'elemen-mesin-baut-pegas': {
    problem:
      'Sebuah ball bearing (p = 3) berkapasitas beban dinamis C = 24 kN menerima beban radial ekuivalen konstan P = 4 kN pada kecepatan poros n = 1.200 RPM. Hitung umur kelelahan dasar bantalan L₁₀ dalam juta putaran dan jam operasi.',
    given: 'Ball bearing (p = 3), C = 24 kN, P = 4 kN, n = 1.200 RPM',
    steps: [
      'Hitung rasio beban C / P = 24 / 4 = 6.',
      'Hitung umur putaran dasar: L₁₀ = (C / P)³ = 6³ = 216 juta putaran.',
      'Konversi ke jam kerja: L₁₀h = (L₁₀ × 10⁶) / (60 × n) = (216 × 10⁶) / (60 × 1.200).',
      'L₁₀h = 216.000.000 / 72.000 = 3.000 jam operasi.',
    ],
    answer: 'Umur kelelahan dasar bantalan L₁₀ = 216 juta putaran atau tepat 3.000 jam operasi',
  },
  'perencanaan-agregat-mrp': {
    problem:
      'Kebutuhan harian komponen baut di lini perakitan adalah d = 100 unit/hari dengan deviasi standar permintaan σ_d = 15 unit/hari dan waktu tunggu pengiriman pemasok L = 4 hari. Bila perusahaan menetapkan tingkat layanan 95% (z = 1,645), hitung Safety Stock dan Reorder Point (ROP).',
    given: 'd = 100 unit/hari, σ_d = 15 unit/hari, L = 4 hari, z = 1,645',
    steps: [
      'Hitung stok pengaman: SS = z · σ_d · √L = 1,645 × 15 × √4 = 1,645 × 15 × 2 = 49,35 ≈ 50 unit.',
      'Hitung kebutuhan rata-rata selama lead time: d · L = 100 × 4 = 400 unit.',
      'Hitung Reorder Point: ROP = d · L + SS = 400 + 50 = 450 unit.',
    ],
    answer: 'Safety Stock sebesar 50 unit dan pemesanan ulang wajib dilakukan saat stok menyentuh 450 unit',
  },
  'ergonomi-beban-kerja-niosh': {
    problem:
      'Operator gudang mengangkat karton secara berulang dengan jarak horizontal tangan H = 40 cm, ketinggian awal V = 75 cm, sudut putar tubuh A = 30°, serta pengali lainnya DM = 0,90, FM = 0,90, dan CM = 1,00. Hitung Recommended Weight Limit (RWL) dan evaluasi Lifting Index jika berat karton 15 kg.',
    given: 'LC = 23 kg, H = 40 cm, V = 75 cm, A = 30°, DM = 0,90, FM = 0,90, CM = 1,00, Beban = 15 kg',
    steps: [
      'Hitung pengali horizontal: HM = 25 / H = 25 / 40 = 0,625.',
      'Hitung pengali vertikal: VM = 1 − 0,003 |75 − 75| = 1,00.',
      'Hitung pengali asimetri: AM = 1 − 0,0032(30) = 1 − 0,096 = 0,904.',
      'Hitung RWL = 23 × 0,625 × 1,00 × 0,90 × 0,904 × 0,90 × 1,00 ≈ 10,53 kg.',
      'Hitung Lifting Index: LI = 15 / 10,53 ≈ 1,42 (> 1,0 sehingga berisiko ergonomi sedang).',
    ],
    answer: 'Batas angkat aman RWL = 10,53 kg; dengan beban 15 kg diperoleh LI = 1,42 (perlu perbaikan posisi H)',
  },
  'lintasan-kritis-cpm-pert': {
    problem:
      'Pada proyek instalasi mesin, pekerjaan kritis kandidat B memiliki estimasi optimis a = 5 hari, paling mungkin m = 8 hari, dan pesimis b = 17 hari menurut metode PERT. Hitung waktu ekspektasi tₑ dan simpangan baku σ pekerjaan B.',
    given: 'a = 5 hari, m = 8 hari, b = 17 hari',
    steps: [
      'Hitung waktu ekspektasi PERT: tₑ = (a + 4m + b) / 6 = (5 + 4(8) + 17) / 6.',
      'tₑ = (5 + 32 + 17) / 6 = 54 / 6 = 9,0 hari.',
      'Hitung simpangan baku: σ = (b − a) / 6 = (17 − 5) / 6 = 12 / 6 = 2,0 hari (varians σ² = 4 hari²).',
    ],
    answer: 'Waktu ekspektasi PERT tₑ = 9,0 hari dengan deviasi standar σ = 2,0 hari',
  },
  'hidrologi-saluran-manning': {
    problem:
      'Saluran drainase beton berpenampang persegi panjang (n = 0,015) memiliki lebar dasar b = 2,0 m, kedalaman aliran air y = 1,0 m, dan kemiringan dasar S = 0,0016. Hitung kecepatan aliran Manning v dan debit Q saluran.',
    given: 'b = 2,0 m, y = 1,0 m, n = 0,015, S = 0,0016 (√S = 0,04)',
    steps: [
      'Hitung luas penampang basah: A = b · y = 2,0 × 1,0 = 2,0 m².',
      'Hitung keliling basah: P = b + 2y = 2,0 + 2(1,0) = 4,0 m.',
      'Hitung jari-jari hidrolik: R_h = A / P = 2,0 / 4,0 = 0,50 m.',
      'Hitung kecepatan Manning: v = (1 / 0,015) × (0,50)^(2/3) × 0,04 ≈ 66,67 × 0,630 × 0,04 ≈ 1,68 m/s.',
      'Hitung debit saluran: Q = A · v = 2,0 × 1,68 = 3,36 m³/s.',
    ],
    answer: 'Kecepatan aliran v ≈ 1,68 m/s dengan debit saluran Q ≈ 3,36 m³/s',
  },
  'pondasi-daya-dukung-terzaghi': {
    problem:
      'Fondasi telapak persegi berukuran B = 2,0 m × 2,0 m ditanam pada kedalaman D_f = 1,0 m di atas tanah lempung jenuh lunak murni kohesif (φ = 0°, c = 35 kPa, berat isi γ = 18 kN/m³, faktor Terzaghi N_c = 5,7, N_q = 1,0, N_γ = 0). Hitung daya dukung ultimit q_u serta beban kolom izin total bila SF = 3.',
    given: 'B = 2,0 m, D_f = 1,0 m, c = 35 kPa, γ = 18 kN/m³, N_c = 5,7, N_q = 1,0, N_γ = 0, SF = 3',
    steps: [
      'Hitung tekanan overburden dasar fondasi: q = γ · D_f = 18 × 1,0 = 18 kPa.',
      'Gunakan rumus Terzaghi fondasi bujur sangkar: q_u = 1,3 c N_c + q N_q + 0,4 γ B N_γ.',
      'Substitusi nilai: q_u = 1,3(35)(5,7) + 18(1,0) + 0 = 259,35 + 18 = 277,35 kPa.',
      'Daya dukung izin tanah: q_izin = q_u / SF = 277,35 / 3 ≈ 92,45 kPa.',
      'Beban kolom izin maksimum: P_izin = q_izin × B² = 92,45 × (2 × 2) = 369,8 kN.',
    ],
    answer: 'q_u = 277,35 kPa, daya dukung izin 92,45 kPa, dan beban kolom aman maksimal 369,8 kN',
  },
  'geometrik-jalan-superelevasi': {
    problem:
      'Suatu ruas jalan tol dirancang untuk kecepatan rencana V = 100 km/jam dengan superelevasi maksimum e_max = 8% (0,08) dan koefisien gesek melintang izin ban–aspal f_s = 0,12. Hitung jari-jari lengkung horizontal minimum R_min yang diperbolehkan.',
    given: 'V = 100 km/jam, e_max = 0,08, f_s = 0,12',
    steps: [
      'Gunakan rumus keseimbangan gaya sentrifugal AASHTO/Bina Marga: R_min = V² / [127(e_max + f_s)].',
      'Hitung penyebut: 127 × (0,08 + 0,12) = 127 × 0,20 = 25,4.',
      'Hitung R_min = 100² / 25,4 = 10.000 / 25,4 ≈ 393,7 m.',
    ],
    answer: 'Jari-jari tikungan minimum yang disyaratkan adalah R_min ≈ 393,7 m (dibulatkan aman ≥ 395 m)',
  },
  'daya-ac-faktor-daya': {
    problem:
      'Sebuah bengkel industri menarik beban aktif total P = 20 kW dengan faktor daya awal buruk cos φ₁ = 0,60 (tan φ₁ = 1,333). Tentukan ukuran bank kapasitor Q_C (kVAR) yang perlu dipasang agar faktor daya membaik menjadi cos φ₂ = 0,95 (tan φ₂ ≈ 0,329).',
    given: 'P = 20 kW, cos φ₁ = 0,60 (tan φ₁ = 1,3333), cos φ₂ = 0,95 (tan φ₂ = 0,3287)',
    steps: [
      'Hitung daya reaktif awal: Q₁ = P · tan φ₁ = 20 × 1,3333 = 26,67 kVAR.',
      'Hitung daya reaktif target setelah koreksi: Q₂ = P · tan φ₂ = 20 × 0,3287 = 6,57 kVAR.',
      'Kapasitas bank kapasitor kompensasi: Q_C = Q₁ − Q₂ = 26,67 − 6,57 = 20,10 kVAR.',
    ],
    answer: 'Dibutuhkan bank kapasitor sebesar Q_C ≈ 20,1 kVAR untuk menaikkan cos φ dari 0,60 ke 0,95',
  },
  'kontrol-pid-respon': {
    problem:
      'Sebuah pengendali PI bekerja dengan Kₚ = 2,5 dan Kᵢ = 1,2. Pada detik ke-t, galat sistem sesaat tercatat e(t) = +4,0°C dan akumulasi integral galat ∫e dt = +3,5°C·s. Hitung sinyal keluaran kontroler u(t) serta kontribusi masing-masing suku.',
    given: 'Kₚ = 2,5, Kᵢ = 1,2, K_d = 0, e = 4,0, ∫e dt = 3,5',
    steps: [
      'Hitung aksi Proporsional: u_P = Kₚ · e(t) = 2,5 × 4,0 = 10,0 satuan.',
      'Hitung aksi Integral: u_I = Kᵢ · ∫e dt = 1,2 × 3,5 = 4,2 satuan.',
      'Jumlahkan sinyal kendali total: u(t) = u_P + u_I = 10,0 + 4,2 = 14,2 satuan (bila batas saturasi 0–100%, masih dalam rentang linier).',
    ],
    answer: 'Sinyal kendali total u(t) = 14,2 satuan (kontribusi P = 10,0 dan I = 4,2)',
  },
  'filter-bode-frekuensi': {
    problem:
      'Rangkaian filter pasif Low-Pass RC disusun memakai resistor R = 1,0 kΩ dan kapasitor C = 159 nF. Hitung frekuensi potong f_c (−3 dB) filter serta pelemahan penguatan dalam dB saat sinyal masukan memiliki frekuensi f = 10 kHz.',
    given: 'R = 1.000 Ω, C = 159 × 10⁻⁹ F, f = 10.000 Hz',
    steps: [
      'Hitung frekuensi potong: f_c = 1 / (2π R C) = 1 / (2 × 3,1416 × 1000 × 159×10⁻⁹) ≈ 1 / 0,000999 ≈ 1.001 Hz ≈ 1,0 kHz.',
      'Pada f = 10 kHz (10 × f_c = 1 dekade di atas f_c), rasio frekuensi f/f_c = 10.',
      'Magnitudo fungsi alih: |H| = 1 / √(1 + 10²) = 1 / √101 ≈ 0,0995.',
      'Konversi ke desibel: |H|_dB = 20 log₁₀(0,0995) ≈ −20,04 dB.',
    ],
    answer: 'Frekuensi potong f_c ≈ 1,0 kHz; sinyal 10 kHz diredam sekitar −20,0 dB (turun ~10×)',
  },
  'stoikiometri-pereaksi-pembatas': {
    problem:
      'Sebanyak 28 gram gas nitrogen (N₂, M_r = 28) direaksikan dengan 9 gram gas hidrogen (H₂, M_r = 2) membentuk amonia menurut reaksi: N₂ + 3H₂ → 2NH₃ (M_r NH₃ = 17). Tentukan pereaksi pembatas, massa NH₃ teoretis, serta persen hasil jika produk aktual tertimbang 27,2 gram.',
    given: 'm(N₂) = 28 g, m(H₂) = 9 g, hasil aktual NH₃ = 27,2 g',
    steps: [
      'Ubah massa ke mol: n(N₂) = 28 / 28 = 1,0 mol; n(H₂) = 9 / 2 = 4,5 mol.',
      'Bandingkan kebutuhan koefisien: 1,0 mol N₂ hanya memerlukan 3 × 1,0 = 3,0 mol H₂.',
      'Karena H₂ tersedia 4,5 mol (> 3,0 mol), maka N₂ habis duluan (Pereaksi Pembatas) dan H₂ bersisa 1,5 mol (3,0 g).',
      'Mol NH₃ terbentuk = 2 × n(N₂) = 2,0 mol ⇒ massa teoretis = 2,0 × 17 = 34,0 gram.',
      'Persen hasil: % Yield = (27,2 / 34,0) × 100% = 80,0%.',
    ],
    answer: 'Pereaksi pembatas N₂, massa teoretis NH₃ = 34,0 g (sisa H₂ = 3,0 g), dan persen hasil 80,0%',
  },
  'sifat-koligatif-larutan': {
    problem:
      'Sebanyak 11,7 gram NaCl (M_r = 58,5; elektrolit kuat i = 2) dilarutkan sempurna ke dalam 500 gram air (K_f = 1,86 °C·kg/mol, K_b = 0,512 °C·kg/mol). Hitung titik beku serta titik didih larutan tersebut pada tekanan 1 atm.',
    given: 'm(NaCl) = 11,7 g, M_r = 58,5, pelarut = 0,5 kg, i = 2',
    steps: [
      'Hitung jumlah mol NaCl: n = 11,7 / 58,5 = 0,20 mol.',
      'Hitung molalitas larutan: m = n / massa pelarut (kg) = 0,20 / 0,50 = 0,40 molal.',
      'Hitung penurunan titik beku: ΔT_f = K_f · m · i = 1,86 × 0,40 × 2 = 1,488 °C ⇒ T_f = 0 − 1,488 = −1,49 °C.',
      'Hitung kenaikan titik didih: ΔT_b = K_b · m · i = 0,512 × 0,40 × 2 = 0,410 °C ⇒ T_b = 100 + 0,410 = 100,41 °C.',
    ],
    answer: 'Titik beku larutan −1,49 °C dan titik didih larutan 100,41 °C',
  },
  'hukum-laju-arrhenius': {
    problem:
      'Konstanta laju reaksi dekomposisi meningkat 2 kali lipat ketika suhu dinaikkan dari 300 K ke 310 K. Hitung energi aktivasi Eₐ reaksi tersebut (R = 8,314 J/(mol·K)).',
    given: 'T₁ = 300 K, T₂ = 310 K, k₂ / k₁ = 2, R = 8,314 J/(mol·K)',
    steps: [
      'Gunakan Persamaan Arrhenius dua suhu: ln(k₂ / k₁) = (Eₐ / R) · (1/T₁ − 1/T₂).',
      'Hitung ln(2) ≈ 0,69315.',
      'Hitung selisih kebalikan suhu: 1/300 − 1/310 = (310 − 300) / (300 × 310) = 10 / 93.000 ≈ 1,0753 × 10⁻⁴ K⁻¹.',
      'Eₐ = (0,69315 × 8,314) / (1,0753 × 10⁻⁴) ≈ 53.593 J/mol ≈ 53,6 kJ/mol.',
    ],
    answer: 'Energi aktivasi reaksi adalah Eₐ ≈ 53,6 kJ/mol',
  },
  'induksi-faraday-transformator': {
    problem:
      'Transformator ideal step-down memiliki N_p = 1.200 lilitan primer terhubung ke sumber listrik AC V_p = 240 V dan N_s = 120 lilitan sekunder menyuplai beban resistif murni R_L = 6 Ω. Hitung tegangan sekunder V_s, arus sekunder I_s, dan arus primer I_p.',
    given: 'N_p = 1.200, N_s = 120, V_p = 240 V, R_L = 6 Ω',
    steps: [
      'Hitung tegangan sekunder lewat rasio lilitan: V_s = V_p × (N_s / N_p) = 240 × (120 / 1.200) = 24 V.',
      'Hitung arus keluaran beban sekunder: I_s = V_s / R_L = 24 / 6 = 4,0 A.',
      'Dari kekekalan daya trafo ideal (V_p · I_p = V_s · I_s): I_p = I_s × (N_s / N_p) = 4,0 × 0,1 = 0,40 A.',
    ],
    answer: 'Tegangan sekunder V_s = 24 V, arus sekunder I_s = 4,0 A, dan arus primer I_p = 0,40 A',
  },
  'gravitasi-orbit-kepler': {
    problem:
      'Sebuah satelit mengorbit Bumi secara melingkar pada ketinggian h = 3.600 km di atas permukaan (R_Bumi = 6.400 km sehingga r = 10.000 km = 10⁷ m, dan GM_Bumi ≈ 4,0 × 10¹⁴ m³/s²). Hitung kecepatan orbit melingkar v_orb dan kecepatan lepas v_esc pada orbit tersebut.',
    given: 'r = 1,0 × 10⁷ m, GM = 4,0 × 10¹⁴ m³/s²',
    steps: [
      'Hitung kecepatan orbit melingkar: v_orb = √(GM / r) = √(4,0×10¹⁴ / 1,0×10⁷) = √(4,0×10⁷).',
      'Sederhanakan: v_orb = √(40 × 10⁶) ≈ 6,325 × 10³ m/s = 6,32 km/s.',
      'Kecepatan lepas dari posisi orbit yang sama: v_esc = √2 · v_orb = 1,4142 × 6,325 ≈ 8,94 km/s.',
    ],
    answer: 'Kecepatan orbit satelit v_orb ≈ 6,32 km/s dan kecepatan lepasnya v_esc ≈ 8,94 km/s',
  },
  'distilasi-mccabe-thiele': {
    problem:
      'Kolom distilasi biner memisahkan campuran dengan target kemurnian atas x_D = 0,90 menggunakan rasio refluks operasi R = 2,0. Tentukan persamaan garis operasi seksi pengayaan (rectifying operating line) dan nilai perpotongannya dengan garis umpan cair jenuh pada x_F = 0,45.',
    given: 'x_D = 0,90, R = 2,0, x_F = 0,45',
    steps: [
      'Hitung kemiringan garis operasi pengayaan: L/V = R / (R + 1) = 2,0 / (2,0 + 1) = 2/3 ≈ 0,667.',
      'Hitung intersep pada sumbu y (x = 0): x_D / (R + 1) = 0,90 / 3 = 0,30.',
      'Persamaan garis operasi pengayaan: y = 0,667 x + 0,30.',
      'Pada garis umpan cair jenuh x = x_F = 0,45: y_q = (2/3)(0,45) + 0,30 = 0,30 + 0,30 = 0,60.',
    ],
    answer: 'Garis operasi y = 0,667x + 0,30 dan memotong garis umpan tepat pada titik (0,45 ; 0,60)',
  },
  'kurva-sn-fatik': {
    problem:
      'Sebuah komponen baja paduan memiliki kekuatan tarik S_ut = 500 MPa (sehingga estimasi batas fatik S_e = 0,5 S_ut = 250 MPa) mengalami pembebanan siklik dengan tegangan rata-rata σ_m = 100 MPa dan faktor keamanan desain Goodman n_f = 2,0. Hitung amplitudo tegangan σ_a maksimum yang masih diizinkan.',
    given: 'S_ut = 500 MPa, S_e = 250 MPa, σ_m = 100 MPa, n_f = 2,0',
    steps: [
      'Tuliskan kriteria kelelahan Goodman: σ_a / S_e + σ_m / S_ut = 1 / n_f.',
      'Substitusi nilai yang diketahui: σ_a / 250 + 100 / 500 = 1 / 2,0.',
      'σ_a / 250 + 0,20 = 0,50 ⇒ σ_a / 250 = 0,30.',
      'σ_a = 0,30 × 250 = 75 MPa.',
    ],
    answer: 'Amplitudo tegangan siklik maksimum yang diizinkan adalah σ_a = 75 MPa',
  },
  'pompa-sentrifugal-hq': {
    problem:
      'Kurva karakteristik head pompa sentrifugal dirumuskan oleh H_p = 45 − 0,01 Q² (H dalam meter, Q dalam m³/jam), melayani jaringan pipa dengan persamaan kurva sistem H_s = 15 + 0,02 Q². Tentukan debit titik kerja Q_op dan head operasi H_op.',
    given: 'H_p(Q) = 45 − 0,01 Q², H_s(Q) = 15 + 0,02 Q²',
    steps: [
      'Titik kerja terjadi saat head pompa menyamai kebutuhan head sistem: H_p(Q) = H_s(Q).',
      '45 − 0,01 Q² = 15 + 0,02 Q² ⇒ 30 = 0,03 Q².',
      'Q² = 30 / 0,03 = 1.000 ⇒ Q_op = √1.000 ≈ 31,62 m³/jam.',
      'Hitung head titik kerja: H_op = 15 + 0,02(1.000) = 15 + 20 = 35,0 m.',
    ],
    answer: 'Titik kerja sistem pompa berada pada debit Q_op ≈ 31,6 m³/jam dan head H_op = 35,0 m',
  },
  'siklus-refrigerasi-cop': {
    problem:
      'Sebuah mesin pendingin ideal menyerap kalor sebesar q_L = 160 kJ/kg di evaporator dan membutuhkan kerja spesifik kompresor w_in = 40 kJ/kg dengan laju aliran massa refrigeran ṁ = 0,05 kg/s. Hitung COP_R dan kapasitas pendinginan dalam kW.',
    given: 'q_L = 160 kJ/kg, w_in = 40 kJ/kg, ṁ = 0,05 kg/s',
    steps: [
      'Hitung Coefficient of Performance pendinginan: COP_R = q_L / w_in = 160 / 40 = 4,0.',
      'Hitung kapasitas laju pendinginan total: Q̇_L = ṁ · q_L = 0,05 × 160 = 8,0 kW.',
      'Daya penggerak kompresor: Ẇ_in = ṁ · w_in = 0,05 × 40 = 2,0 kW.',
    ],
    answer: 'COP pendinginan sebesar 4,0 dengan kapasitas pendinginan Q̇_L = 8,0 kW',
  },
  'rembesan-aliran-tanah': {
    problem:
      'Suatu bendungan beton menahan tinggi muka air hulu 10 m dan hilir 2 m (ΔH = 8 m). Dari analisis jaring aliran (flow net) diketahui N_f = 3, N_d = 10, dan pada elemen keluar sepanjang Δl = 1,6 m gradien kritis pasir adalah i_c = 1,0. Hitung gradien keluar i_exit dan faktor keamanan terhadap erosi piping.',
    given: 'ΔH = 8,0 m, N_d = 10, Δl = 1,6 m, i_c = 1,0',
    steps: [
      'Hitung penurunan tinggi potensial tiap sel: Δh = ΔH / N_d = 8,0 / 10 = 0,80 m.',
      'Hitung gradien hidrolik keluar di hilir: i_exit = Δh / Δl = 0,80 / 1,6 = 0,50.',
      'Hitung faktor keamanan piping: SF = i_c / i_exit = 1,0 / 0,50 = 2,0.',
    ],
    answer: 'Gradien keluar i_exit = 0,50 dengan faktor keamanan piping SF = 2,0 (masih disarankan ditambah filter atau turap untuk mencapai SF ≥ 3)',
  },
  'penyeimbangan-lini-perakitan': {
    problem:
      'Sebuah lini perakitan terdiri atas 4 stasiun kerja dengan waktu masing-masing stasiun 42 s, 48 s, 45 s, dan 39 s untuk mengejar Takt Time 50 s/unit. Hitung total waktu kerja, efisiensi keseimbangan lini (η_lini), dan balance delay.',
    given: 'Waktu stasiun: 42 s, 48 s, 45 s, 39 s; K = 4 stasiun; T_takt = 50 s',
    steps: [
      'Jumlahkan total waktu kerja: Σtᵢ = 42 + 48 + 45 + 39 = 174 detik.',
      'Identifikasi waktu stasiun bottleneck (terlama): T_bottleneck = 48 detik (≤ Takt Time 50 s, target tercapai).',
      'Hitung efisiensi lini: η_lini = [174 / (4 × 48)] × 100% = (174 / 192) × 100% = 90,625%.',
      'Balance delay = 100% − 90,625% = 9,375%.',
    ],
    answer: 'Efisiensi lini perakitan sebesar 90,6% dengan balance delay hanya 9,4%',
  },
  'motor-induksi-torsi-slip': {
    problem:
      'Motor induksi 3-fasa 6-kutub digerakkan oleh inverter pada frekuensi f = 60 Hz dan berputar melayani konveyor pada kecepatan rotor n_r = 1.140 rpm dengan torsi beban T_L = 50 N·m. Hitung kecepatan sinkron n_s, slip operasi, dan daya mekanik poros.',
    given: 'P = 6 kutub, f = 60 Hz, n_r = 1.140 rpm, T_L = 50 N·m',
    steps: [
      'Hitung kecepatan sinkron: n_s = 120 f / P = (120 × 60) / 6 = 1.200 rpm.',
      'Hitung slip: s = (1.200 − 1.140) / 1.200 = 60 / 1.200 = 0,05 (5,0%).',
      'Hitung kecepatan sudut poros: ω_r = (2π × 1.140) / 60 = 38π ≈ 119,38 rad/s.',
      'Hitung daya mekanik poros: P_mech = T_L · ω_r = 50 × 119,38 ≈ 5.969 W ≈ 5,97 kW.',
    ],
    answer: 'Kecepatan sinkron 1.200 rpm, slip 5,0%, dan daya mekanik poros sekitar 5,97 kW',
  },
  'absorpsi-gas-packed-tower': {
    problem:
      'Sebuah kolom absorpsi gas–cair mengolah campuran gas dengan konsentrasi masuk y₁ = 0,06 ingin diturunkan hingga y₂ = 0,006 menggunakan pelarut murni (x₂ = 0) pada rasio molar L/G = 1,8 dan kemiringan kesetimbangan m = 1,2. Hitung fraksi kaya cairan keluar x₁ serta faktor absorpsi A.',
    given: 'y₁ = 0,06, y₂ = 0,006, x₂ = 0, L/G = 1,8, m = 1,2',
    steps: [
      'Gunakan neraca massa kolom: L(x₁ − x₂) = G(y₁ − y₂) ⇒ x₁ = (y₁ − y₂) / (L/G).',
      'x₁ = (0,06 − 0,006) / 1,8 = 0,054 / 1,8 = 0,030 (3,0% mol).',
      'Hitung faktor absorpsi A = (L/G) / m = 1,8 / 1,2 = 1,50 (> 1, operasi absorpsi sangat efektif).',
    ],
    answer: 'Fraksi mol cairan kaya keluar x₁ = 0,030 dan faktor absorpsi A = 1,50',
  },
  'peluruhan-radioaktif-nuklir': {
    problem:
      'Suatu sumber radioaktif medis Iodium-131 (waktu paruh t_½ = 8 hari) disiapkan dengan massa awal N₀ = 64 mg. Berapa massa I-131 yang masih tersisa aktif setelah disimpan selama 24 hari?',
    given: 'N₀ = 64 mg, t_½ = 8 hari, t = 24 hari',
    steps: [
      'Hitung banyaknya waktu paruh yang telah berlalu: n = t / t_½ = 24 / 8 = 3 kali waktu paruh.',
      'Gunakan persamaan peluruhan: N(t) = N₀ · (1/2)^n = 64 × (1/2)³.',
      'N(24) = 64 × (1/8) = 8,0 mg.',
    ],
    answer: 'Massa Iodium-131 aktif yang tersisa setelah 24 hari adalah 8,0 mg',
  },
  'gelombang-berdiri-akustik': {
    problem:
      'Seutas dawai panjang L = 0,80 m terikat kedua ujungnya dan bergetar membentuk pola harmonik ke-4 dengan cepat rambat gelombang sepanjang tali v = 160 m/s. Hitung panjang gelombang λ₄, frekuensi f₄, dan jumlah titik simpul (node) pada tali.',
    given: 'L = 0,80 m, n = 4, v = 160 m/s (tali terikat dua ujung)',
    steps: [
      'Hitung panjang gelombang harmonik ke-4: λ₄ = 2L / n = (2 × 0,80) / 4 = 0,40 m.',
      'Hitung frekuensi getaran: f₄ = v / λ₄ = 160 / 0,40 = 400 Hz.',
      'Jumlah titik simpul pada tali terikat dua ujung: N_simpul = n + 1 = 4 + 1 = 5 simpul (termasuk kedua ujung).',
    ],
    answer: 'Panjang gelombang 0,40 m, frekuensi resonansi 400 Hz, dan terbentuk 5 titik simpul',
  },
  'diagram-fasa-pt': {
    problem:
      'Titik tripel air (H₂O) berada pada T_tr = 0,01°C dan P_tr = 0,006 atm, sedangkan titik kritisnya di T_c = 374°C dan P_c = 218 atm. Tentukan wujud fasa air pada kondisi (a) 20°C dan 0,002 atm, serta (b) 400°C dan 250 atm.',
    given: 'Titik Tripel H₂O (0,01°C; 0,006 atm), Titik Kritis (374°C; 218 atm)',
    steps: [
      'Kondisi (a): Tekanan 0,002 atm lebih rendah dari tekanan titik tripel (0,006 atm) dan bersuhu 20°C (> 0°C), berada di daerah kanan-bawah kurva sublimasi/penguapan → berwujud Uap / Gas.',
      'Kondisi (b): Suhu 400°C > T_c (374°C) sekaligus tekanan 250 atm > P_c (218 atm) → berada pada daerah Fluida Superkritis.',
    ],
    answer: 'Pada (a) berwujud Uap/Gas, sedangkan pada (b) berwujud Fluida Superkritis',
  },
  'deret-fourier-harmonik': {
    problem:
      'Diketahui fungsi gelombang gigi gergaji ganjil berperiode 2π memiliki koefisien sinus bₙ = 2(−1)^(n+1) / n untuk n = 1, 2, 3, …. Tuliskan ekspansi tiga suku pertama deret Fourier S₃(x) serta tentukan nilai b₁, b₂, dan b₃.',
    given: 'bₙ = 2(−1)^(n+1) / n',
    steps: [
      'Untuk n = 1: b₁ = 2(−1)² / 1 = +2.',
      'Untuk n = 2: b₂ = 2(−1)³ / 2 = −1.',
      'Untuk n = 3: b₃ = 2(−1)⁴ / 3 = +2/3.',
      'Susun jumlahan parsial: S₃(x) = 2 sin(x) − sin(2x) + (2/3) sin(3x).',
    ],
    answer: 'S₃(x) = 2 sin(x) − sin(2x) + (2/3) sin(3x) dengan b₁ = 2, b₂ = −1, b₃ = 2/3',
  },
  'uji-hipotesis-statistik': {
    problem:
      'Pengujian kekuatan beton menuntut rata-rata minimum μ₀ = 30 MPa dengan simpangan baku σ = 4 MPa. Dari n = 25 sampel silinder diperoleh rata-rata x̄ = 31,6 MPa. Hitung nilai statistik uji Z untuk H₁: μ > 30 MPa dan tentukan keputusan pada taraf signifikansi α = 0,05 (Z_kritis = 1,645).',
    given: 'μ₀ = 30 MPa, σ = 4 MPa, n = 25, x̄ = 31,6 MPa, Z_kritis = 1,645',
    steps: [
      'Hitung Standard Error: SE = σ / √n = 4 / √25 = 4 / 5 = 0,80 MPa.',
      'Hitung statistik uji Z: Z = (x̄ − μ₀) / SE = (31,6 − 30) / 0,80 = 1,60 / 0,80 = +2,00.',
      'Karena Z_hitung = 2,00 > Z_kritis = 1,645 (p ≈ 0,0228 < 0,05), maka tolak H₀.',
    ],
    answer: 'Nilai Z = +2,00 (> 1,645); tolak H₀ — rata-rata kuat tekan beton terbukti signifikan melampaui 30 MPa',
  },
  'diferensiasi-implisit': {
    problem:
      'Tentukan turunan implisit dy/dx dari kurva folium x³ + y³ − 9xy = 0, lalu tentukan persamaan garis singgung lingkaran x² + y² = 25 di titik (3, 4).',
    given: '(a) x³ + y³ − 9xy = 0; (b) x² + y² = 25 di titik (x₁, y₁) = (3, 4)',
    steps: [
      'Untuk x³ + y³ − 9xy = 0, turunkan setiap suku terhadap x memakai aturan rantai pada y dan aturan perkalian pada 9xy: 3x² + 3y²(dy/dx) − 9[y + x(dy/dx)] = 0.',
      'Kelompokkan suku yang memuat dy/dx: (3y² − 9x)(dy/dx) = 9y − 3x² ⇒ dy/dx = (9y − 3x²) / (3y² − 9x) = (3y − x²) / (y² − 3x).',
      'Untuk lingkaran x² + y² = 25: 2x + 2y(dy/dx) = 0 ⇒ dy/dx = −x / y.',
      'Substitusi titik (3, 4) untuk memperoleh gradien garis singgung: m = −3 / 4.',
      'Susun garis singgung: y − 4 = (−3/4)(x − 3) ⇒ 4y − 16 = −3x + 9 ⇒ 3x + 4y = 25.',
    ],
    answer: '(a) dy/dx = (3y − x²) / (y² − 3x); (b) Persamaan garis singgung di (3, 4) adalah 3x + 4y = 25',
  },
  'analisis-gravimetri': {
    problem:
      'Pada analisis gravimetri air boiler, endapan AgCl murni bermassa 0,287 g ditimbang setelah dikeringkan hingga massa konstan (M_r AgCl = 143,5; A_r Cl = 35,5). Hitung massa ion klorida (Cl⁻) dalam sampel, serta hitung kadar air bila 5,0 g sampel tepung dikeringkan menjadi 4,2 g.',
    given: 'm(AgCl) = 0,287 g, M_r AgCl = 143,5, A_r Cl = 35,5; m_awal = 5,0 g, m_akhir = 4,2 g',
    steps: [
      'Hitung Faktor Gravimetri (FG) klorida dalam endapan AgCl: FG = A_r(Cl) / M_r(AgCl) = 35,5 / 143,5 ≈ 0,24739.',
      'Hitung massa ion klorida: m(Cl⁻) = FG × m(AgCl) = (35,5 / 143,5) × 0,287 = 0,071 gram (71 mg).',
      'Untuk uji volatilisasi kadar air: massa air menguap = m_awal − m_akhir = 5,0 − 4,2 = 0,80 gram.',
      'Hitung persen kadar air: % Air = (0,80 / 5,0) × 100% = 16,0%.',
    ],
    answer: 'Massa ion klorida Cl⁻ = 0,071 gram, dan kadar air metode volatilisasi = 16,0%',
  },
  'polinomial-akar': {
    problem:
      'Faktorkan secara tuntas polinomial kubik P(x) = x³ − 6x² + 11x − 6 dengan menguji akar rasional x₀ = 1 melalui skema Horner.',
    given: 'P(x) = x³ − 6x² + 11x − 6, koefisien [1, −6, 11, −6], uji x₀ = 1',
    steps: [
      'Cek jumlah koefisien: 1 − 6 + 11 − 6 = 0 ⇒ x = 1 dipastikan akar rasional.',
      'Jalankan skema Horner dengan x₀ = 1: turunkan 1; 1(1) + (−6) = −5; −5(1) + 11 = 6; 6(1) + (−6) = 0 (sisa nol).',
      'Hasil bagi kuadratiknya adalah Q(x) = x² − 5x + 6.',
      'Faktorkan Q(x) = (x − 2)(x − 3), sehingga diperoleh seluruh akar real polinomial.',
    ],
    answer: 'P(x) = (x − 1)(x − 2)(x − 3) dengan akar-akar x = 1, 2, dan 3',
  },
  'bilangan-kompleks-argand': {
    problem:
      'Diketahui dua bilangan kompleks z₁ = 3 + 4i dan z₂ = 1 − 2i. Tentukan hasil perkalian z₁ · z₂ dalam bentuk kartesius serta modulus |z₁| dan |z₁ · z₂|.',
    given: 'z₁ = 3 + 4i, z₂ = 1 − 2i, dengan sifat i² = −1',
    steps: [
      'Kalikan secara distributif: z₁·z₂ = (3 + 4i)(1 − 2i) = 3 − 6i + 4i − 8i².',
      'Substitusi i² = −1 ⇒ −8(−1) = +8, lalu gabungkan real dan imajiner: (3 + 8) + (−6 + 4)i = 11 − 2i.',
      'Hitung modulus |z₁| = √(3² + 4²) = √25 = 5.',
      'Hitung modulus hasil kali |z₁·z₂| = √(11² + (−2)²) = √125 = 5√5 (sama dengan |z₁|·|z₂| = 5·√5).',
    ],
    answer: 'z₁ · z₂ = 11 − 2i, |z₁| = 5, dan |z₁ · z₂| = 5√5',
  },
  'kalkulus-multivariabel-gradien': {
    problem:
      'Diketahui fungsi ketinggian bukit f(x, y) = 4x − x² + 2y − y². Tentukan vektor gradien ∇f di titik (1, 0) serta koordinat titik puncak maksimumnya (∇f = 0).',
    given: 'f(x, y) = 4x − x² + 2y − y²',
    steps: [
      'Hitung turunan parsial: ∂f/∂x = 4 − 2x dan ∂f/∂y = 2 − 2y.',
      'Evaluasi di titik (1, 0): ∇f(1, 0) = ⟨4 − 2(1), 2 − 2(0)⟩ = ⟨2, 2⟩.',
      'Titik stasioner tercapai saat kedua komponen nol: 4 − 2x = 0 ⇒ x = 2 dan 2 − 2y = 0 ⇒ y = 1.',
      'Nilai puncak maksimum f(2, 1) = 4(2) − 4 + 2(1) − 1 = 5.',
    ],
    answer: '∇f(1, 0) = ⟨2, 2⟩ dan puncak maksimum terletak di (2, 1) dengan nilai 5',
  },
  'transformasi-laplace-ode': {
    problem:
      'Selesaikan persamaan diferensial linear orde-1 y′(t) + 3y(t) = 6 dengan syarat awal y(0) = 0 memakai Transformasi Laplace.',
    given: 'y′ + 3y = 6, y(0) = 0, L{1} = 1/s, L{y′} = sY(s) − y(0)',
    steps: [
      'Terapkan Transformasi Laplace pada kedua ruas: [sY(s) − 0] + 3Y(s) = 6 / s.',
      'Keluarkan Y(s): (s + 3)Y(s) = 6 / s ⇒ Y(s) = 6 / [s(s + 3)].',
      'Urai menjadi pecahan parsial: 6 / [s(s + 3)] = A/s + B/(s + 3) ⇒ A = 2, B = −2.',
      'Lakukan invers Laplace suku demi suku: y(t) = L⁻¹{2/s − 2/(s + 3)} = 2 − 2e^(−3t).',
    ],
    answer: 'Solusi eksak ODE adalah y(t) = 2(1 − e^(−3t)) untuk t ≥ 0',
  },
  'integrasi-numerik-galat': {
    problem:
      'Aproksimasi nilai integral tentu I = ∫₁³ (1/x) dx menggunakan Aturan Trapesium n = 4 pias dan bandingkan dengan nilai eksak ln(3).',
    given: 'f(x) = 1/x, a = 1, b = 3, n = 4 ⇒ h = (3 − 1)/4 = 0,5',
    steps: [
      'Daftar ordinat di tiap titik: f(1)=1,000; f(1,5)=0,6667; f(2)=0,500; f(2,5)=0,400; f(3)=0,3333.',
      'Terapkan Aturan Trapesium: I_trap = (0,5 / 2)[1,000 + 2(0,6667 + 0,500 + 0,400) + 0,3333].',
      'I_trap = 0,25 × [1,000 + 3,1333 + 0,3333] = 0,25 × 4,4667 ≈ 1,1167.',
      'Bandingkan dengan nilai eksak ln(3) ≈ 1,0986 ⇒ galat absolut = 0,0181 (≈ 1,6%).',
    ],
    answer: 'Hasil Aturan Trapesium n = 4 adalah 1,1167 (galat +0,0181 terhadap ln 3 ≈ 1,0986)',
  },
  'aljabar-linear-eigen': {
    problem:
      'Diberikan matriks simetri A = [[5, 2], [2, 2]]. Hitung determinan, trace, dan kedua nilai eigennya λ₁ dan λ₂.',
    given: 'A = [[5, 2], [2, 2]]',
    steps: [
      'Hitung trace tr(A) = 5 + 2 = 7 dan determinan det(A) = (5)(2) − (2)(2) = 10 − 4 = 6.',
      'Susun polinomial karakteristik: λ² − 7λ + 6 = 0.',
      'Faktorkan: (λ − 6)(λ − 1) = 0.',
      'Verifikasi: λ₁ + λ₂ = 6 + 1 = 7 = tr(A) dan λ₁·λ₂ = 6·1 = 6 = det(A).',
    ],
    answer: 'Kedua nilai eigen matriks adalah λ₁ = 6 dan λ₂ = 1 (definit positif)',
  },
  'geometri-analitik-3d-bidang': {
    problem:
      'Tentukan jarak tegak lurus terdekat dari titik P(3, −2, 4) ke bidang datar 2x − y + 2z − 6 = 0.',
    given: 'Titik P(3, −2, 4), bidang 2x − 1y + 2z − 6 = 0 (A = 2, B = −1, C = 2, D = −6)',
    steps: [
      'Hitung nilai pembilang dengan mensubstitusi koordinat P ke persamaan bidang: |2(3) − (−2) + 2(4) − 6| = |6 + 2 + 8 − 6| = 10.',
      'Hitung panjang vektor normal ‖n‖ = √(A² + B² + C²) = √(2² + (−1)² + 2²) = √(4 + 1 + 4) = √9 = 3.',
      'Bagi pembilang dengan panjang vektor normal: d = 10 / 3 ≈ 3,33 satuan.',
    ],
    answer: 'Jarak terpendek titik P ke bidang adalah 10/3 ≈ 3,33 satuan panjang',
  },
  'kombinatorika-bayes': {
    problem:
      'Dua mesin A dan B memproduksi masing-masing 60% dan 40% total baut pabrik. Tingkat cacat mesin A adalah 2% dan mesin B 5%. Jika satu baut diambil acak ternyata cacat (D), berapa peluang baut itu berasal dari mesin B?',
    given: 'P(A) = 0,60, P(B) = 0,40, P(D|A) = 0,02, P(D|B) = 0,05',
    steps: [
      'Hitung peluang gabungan cacat dari mesin A: P(D∩A) = 0,60 × 0,02 = 0,012.',
      'Hitung peluang gabungan cacat dari mesin B: P(D∩B) = 0,40 × 0,05 = 0,020.',
      'Total peluang baut cacat P(D) = 0,012 + 0,020 = 0,032.',
      'Terapkan Teorema Bayes: P(B|D) = P(D∩B) / P(D) = 0,020 / 0,032 = 0,625 = 62,5%.',
    ],
    answer: 'Peluang baut cacat tersebut berasal dari mesin B adalah 62,5%',
  },
  'desain-poros-asme': {
    problem:
      'Sebuah poros transmisi baja (S_e = 180 MPa) harus mentransmisikan torsi konstan T = 250 N·m dan menahan momen lentur bolak-balik M = 300 N·m dengan faktor takik K_f = 1,4 serta faktor keamanan desain SF = 2,0. Hitung diameter minimum poros menurut persamaan ASME.',
    given: 'T = 250 N·m, M = 300 N·m, K_f = 1,4, S_e = 180 MPa, S_y = 360 MPa, SF = 2,0',
    steps: [
      'Hitung momen lentur ekuivalen: M_eq = √[(K_f·M)² + 0,75·(T·S_e/S_y)²] = √[(1,4×300)² + 0,75×(250×0,5)²].',
      'M_eq = √(420² + 0,75×125²) = √(176.400 + 11.719) ≈ 433,7 N·m.',
      'Hitung d_min = [(32 · SF · M_eq) / (π · S_e)]^(1/3) = [(32 × 2,0 × 433,7) / (π × 180×10⁶)]^(1/3).',
      'd_min = (4,909 × 10⁻⁵)^(1/3) ≈ 0,0366 m = 36,6 mm ⇒ dibulatkan ke poros standar Ø40 mm.',
    ],
    answer: 'Diameter minimum 36,6 mm → gunakan poros metrik standar Ø40 mm',
  },
  'bantalan-gelinding-umur': {
    problem:
      'Suatu poros berputar pada n = 1.200 rpm ditopang deep-groove ball bearing (p = 3) dengan beban radial F_r = 4,0 kN dan beban aksial F_a = 2,0 kN (faktor X = 0,56; Y = 1,45). Bila kapasitas dinamis bantalan C = 35 kN, hitung beban ekuivalen P serta umur jam kerja L₁₀h.',
    given: 'F_r = 4,0 kN, F_a = 2,0 kN, X = 0,56, Y = 1,45, C = 35 kN, n = 1.200 rpm, p = 3',
    steps: [
      'Hitung beban dinamis ekuivalen P = X·F_r + Y·F_a = (0,56 × 4,0) + (1,45 × 2,0) = 2,24 + 2,90 = 5,14 kN.',
      'Hitung umur nominal putaran L₁₀ = (C / P)³ = (35 / 5,14)³ = (6,809)³ ≈ 315,7 juta putaran.',
      'Konversi ke jam kerja: L₁₀h = (315,7 × 10⁶) / (60 × 1.200) ≈ 4.385 jam.',
    ],
    answer: 'Beban ekuivalen P = 5,14 kN dengan umur nominal L₁₀h ≈ 4.385 jam kerja',
  },
  'transmisi-sabuk-v-rantai': {
    problem:
      'Sepasang pulley sabuk-V berdiameter D₁ = 150 mm dan D₂ = 450 mm dipasang dengan jarak antar sumbu C = 600 mm. Hitung panjang keliling sabuk pitch L_p dan sudut lilitan kontak θ₁ (radian & derajat) pada pulley kecil.',
    given: 'D₁ = 150 mm, D₂ = 450 mm, C = 600 mm',
    steps: [
      'Hitung panjang sabuk pitch: L_p = 2C + π(D₁ + D₂)/2 + (D₂ − D₁)²/(4C).',
      'L_p = 2(600) + π(150 + 450)/2 + (450 − 150)²/(4×600) = 1.200 + 942,5 + 37,5 = 2.180 mm.',
      'Hitung sudut lilitan pada pulley kecil: θ₁ ≈ π − (D₂ − D₁)/C = 3,1416 − 300/600 = 2,6416 rad.',
      'Konversi ke derajat: 2,6416 × (180/π) ≈ 151,4°.',
    ],
    answer: 'Panjang sabuk pitch L_p = 2.180 mm dan sudut kontak pulley kecil θ₁ ≈ 151,4°',
  },
  'sambungan-las-struktur': {
    problem:
      'Sebuah braket dilas dengan dua jalur fillet horizontal sepanjang masing-masing L = 100 mm berjarak vertikal d = 100 mm, ukuran kaki las h = 6 mm (a = 4,242 mm). Braket memikul gaya vertikal ujung F = 20 kN pada jarak eksentrik e = 150 mm dari pusat las. Hitung komponen geser primer τ′ dan torsi M.',
    given: 'F = 20.000 N, e = 150 mm, L = 100 mm (2 jalur ⇒ L_tot = 200 mm), h = 6 mm ⇒ a = 4,242 mm',
    steps: [
      'Hitung total luas bidang geser leher las: A_w = a × L_tot = 4,242 × 200 = 848,4 mm².',
      'Hitung tegangan geser primer merata: τ′ = F / A_w = 20.000 / 848,4 ≈ 23,57 MPa.',
      'Hitung momen puntir dalam bidang terhadap titik berat kelompok las: M = F · e = 20.000 × 150 = 3,0 × 10⁶ N·mm (3,0 kN·m).',
    ],
    answer: 'Luas leher A_w = 848,4 mm², geser primer τ′ ≈ 23,6 MPa, dan momen puntir M = 3,0 kN·m',
  },
  'kopling-rem-gesek': {
    problem:
      'Sebuah rem cakram tunggal memiliki dua sisi kampas (n = 2 bidang gesek) dengan radius efektif gesek r_f = 0,12 m dan koefisien gesek μ = 0,35. Jika kaliper menekan pelat dengan gaya aksial Fₐ = 3.000 N, hitung torsi pengereman dan daya disipasi awal pada putaran 900 rpm.',
    given: 'n = 2, r_f = 0,12 m, μ = 0,35, Fₐ = 3.000 N, N = 900 rpm',
    steps: [
      'Hitung torsi pengereman: T = n · μ · Fₐ · r_f = 2 × 0,35 × 3.000 × 0,12 = 252 N·m.',
      'Hitung kecepatan sudut: ω = 2πN / 60 = 2π(900) / 60 = 30π ≈ 94,25 rad/s.',
      'Hitung daya kalor pengereman sesaat: P = T · ω = 252 × 94,25 ≈ 23.750 W = 23,75 kW.',
    ],
    answer: 'Torsi pengereman T = 252 N·m dan daya disipasi awal 23,75 kW',
  },
  'pegas-heliks-tekan': {
    problem:
      'Pegas heliks tekan baja mempunyai diameter rata-rata lilitan D = 30 mm dan diameter kawat d = 3 mm, menerima gaya F = 250 N. Hitung indeks pegas C, faktor koreksi Wahl K_w, dan tegangan geser maksimumnya.',
    given: 'D = 30 mm, d = 3 mm, F = 250 N',
    steps: [
      'Hitung indeks pegas C = D / d = 30 / 3 = 10 (berada dalam rentang ideal 4–12).',
      'Hitung faktor Wahl: K_w = (4C − 1)/(4C − 4) + 0,615/C = 39/36 + 0,0615 = 1,0833 + 0,0615 ≈ 1,145.',
      'Hitung tegangan geser terkoreksi: τ_maks = K_w · (8 · F · D) / (π · d³) = 1,145 × (8 × 250 × 30) / (π × 27).',
      'τ_maks = 1,145 × (60.000 / 84,82) ≈ 810 MPa.',
    ],
    answer: 'C = 10, faktor Wahl K_w ≈ 1,145, dan tegangan geser maksimum τ_maks ≈ 810 MPa',
  },
  'roda-gigi-lurus-lewis': {
    problem:
      'Sepasang roda gigi lurus modul m = 3 mm dengan jumlah gigi pinion z₁ = 20 berputar pada 1.500 rpm. Jika lebar muka b = 30 mm, faktor bentuk Lewis Y = 0,32, faktor dinamis K_v = 0,56, dan batas izin lentur σ_izin = 180 MPa, hitung gaya tangensial maksimum F_t yang diizinkan.',
    given: 'm = 3 mm, b = 30 mm, Y = 0,32, K_v = 0,56, σ_izin = 180 MPa',
    steps: [
      'Gunakan persamaan Lewis terbalik: F_t,maks = σ_izin · b · m · Y · K_v.',
      'F_t,maks = 180 × 30 × 3 × 0,32 × 0,56 = 16.200 × 0,1792 ≈ 2.903 N.',
      'Dengan diameter pitch d₁ = m·z₁ = 60 mm (r₁ = 0,03 m), torsi maksimum T₁ = F_t × r₁ = 2.903 × 0,03 ≈ 87,1 N·m.',
    ],
    answer: 'Gaya tangensial izin maksimum F_t ≈ 2.903 N (setara torsi pinion 87,1 N·m)',
  },
  'bejana-tekan-asme-viii': {
    problem:
      'Sebuah tangki udara bertekanan (bejana silinder ASME VIII Div. 1) berdiameter dalam Dᵢ = 800 mm (R = 400 mm), tekanan desain P = 2,0 MPa (20 bar), tegangan izin material S = 138 MPa, efisiensi las E = 1,00, dan corrosion allowance CA = 1,5 mm. Hitung tebal minimum shell dan tutup ellipsoidal 2:1.',
    given: 'P = 2,0 MPa, Dᵢ = 800 mm, R = 400 mm, S = 138 MPa, E = 1,00, CA = 1,5 mm',
    steps: [
      'Hitung tebal minimum shell silinder: t_shell = (P·R)/(S·E − 0,6P) + CA = (2,0×400)/(138×1 − 1,2) + 1,5 = 800/136,8 + 1,5 ≈ 7,35 mm.',
      'Hitung tebal minimum tutup ellipsoidal 2:1: t_head = (P·Dᵢ)/(2S·E − 0,2P) + CA = (2,0×800)/(276 − 0,4) + 1,5 = 1600/275,6 + 1,5 ≈ 7,31 mm.',
      'Pilih ketebalan pelat baja standar di atas keduanya yaitu pelat 8 mm atau 10 mm.',
    ],
    answer: 'Tebal minimum shell 7,35 mm dan head 2:1 sebesar 7,31 mm → pilih pelat standar minimal 8 mm',
  },
  'pertidaksamaan-rasional-akar': {
    problem:
      'Tentukan himpunan penyelesaian pertidaksamaan rasional (x − 1) / (x − 4) ≥ 0 pada garis bilangan real.',
    given: 'Pembilang (x − 1), Penyebut (x − 4) ≠ 0',
    steps: [
      'Cari pembuat nol pembilang: x − 1 = 0 ⇒ x = 1 (bulatan penuh ● karena tanda ≥).',
      'Cari pembuat nol penyebut: x − 4 = 0 ⇒ x = 4 (bulatan kosong ○ karena penyebut tak boleh nol).',
      'Uji tanda per selang: di x = 0 ⇒ (−1)/(−4) = +¼ (+); di x = 2 ⇒ (+1)/(−2) = −½ (−); di x = 5 ⇒ (+4)/(+1) = +4 (+).',
      'Ambil selang bertanda positif: x ≤ 1 atau x > 4.',
    ],
    answer: 'HP = {x | x ≤ 1 atau x > 4} = (−∞, 1] ∪ (4, ∞)',
  },
  'induksi-logika-matematika': {
    problem:
      'Diketahui pernyataan p = "Suhu boiler > 100 °C" (Benar) dan q = "Katup pengaman terbuka" (Salah). Tentukan nilai kebenaran implikasi p ⇒ q dan tuliskan kalimat kontraposisinya.',
    given: 'p bernilai Benar (B), q bernilai Salah (S)',
    steps: [
      'Evaluasi implikasi p ⇒ q: B ⇒ S bernilai SALAH (S), karena syarat terpenuhi tetapi akibat tidak terjadi.',
      'Susun kontraposisi ¬q ⇒ ¬p: "Jika katup pengaman TIDAK terbuka, maka suhu boiler TIDAK lebih dari 100 °C".',
      'Evaluasi ¬q ⇒ ¬p: ¬S ⇒ ¬B sama dengan B ⇒ S yang juga bernilai SALAH (ekuivalen).',
    ],
    answer: 'p ⇒ q bernilai Salah; kontraposisi identiknya adalah ¬q ⇒ ¬p',
  },
  'kaidah-pencacahan-binomial': {
    problem:
      'Dari 6 mahasiswa teknik, akan dipilih 2 orang untuk menjabat posisi Ketua dan Sekretaris berbeda, serta dibandingkan dengan pemilihan 2 orang sebagai anggota tim tanpa jabatan. Hitung banyaknya masing-masing cara!',
    given: 'n = 6 orang, r = 2 posisi',
    steps: [
      'Untuk Ketua & Sekretaris (urutan diperhatikan) gunakan Permutasi: P(6, 2) = 6! / (6 − 2)! = 6 × 5 = 30 cara.',
      'Untuk anggota tim setara (urutan diabaikan) gunakan Kombinasi: C(6, 2) = 6! / (2! · 4!) = (6 × 5)/2 = 15 cara.',
    ],
    answer: 'P(6, 2) = 30 susunan jabatan dan C(6, 2) = 15 pilihan tim',
  },
  'distribusi-probabilitas-diskrit': {
    problem:
      'Peluang sebuah komponen lolos uji kualitas adalah p = 0,8. Dari n = 3 komponen yang diambil acak (X ~ Bin(3; 0,8)), hitung peluang tepat 2 komponen lolos uji P(X = 2).',
    given: 'n = 3, p = 0,8, q = 1 − p = 0,2, k = 2',
    steps: [
      'Hitung koefisien kombinasi C(3, 2) = 3! / (2! 1!) = 3.',
      'Substitusi ke rumus Binomial: P(X = 2) = 3 × (0,8)² × (0,2)¹.',
      'Hitung hasil: 3 × 0,64 × 0,2 = 0,384 (38,4%).',
    ],
    answer: 'P(X = 2) = 0,384 atau 38,4%',
  },
  'integral-lipat-volume': {
    problem:
      'Gunakan jumlah Riemann 2×2 (titik tengah) untuk memperkirakan integral lipat dua ∬_R (x + y) dA pada persegi R = [0, 2] × [0, 2], lalu bandingkan dengan nilai eksaknya.',
    given: 'f(x, y) = x + y, R = [0, 2] × [0, 2], grid 2×2 ⇒ Δx = 1, Δy = 1, dA = 1',
    steps: [
      'Titik tengah keempat sel adalah (0,5; 0,5), (1,5; 0,5), (0,5; 1,5), dan (1,5; 1,5).',
      'Nilai fungsi di keempat titik: f = 1, f = 2, f = 2, dan f = 3.',
      'Jumlah Riemann: V ≈ (1 + 2 + 2 + 3) × 1 = 8,0 satuan³.',
      'Cek eksak: ∫₀²∫₀²(x+y) dy dx = ∫₀² (2x + 2) dx = [x² + 2x]₀² = 8,0 satuan³.',
    ],
    answer: 'Volume pendekatan Riemann dan eksak sama-sama 8,0 satuan³',
  },
  'persamaan-diferensial-orde2': {
    problem:
      'Carilah solusi umum persamaan diferensial homogen y″ − 2y′ − 3y = 0 dan tentukan apakah sistem bersifat stabil meluruh atau tumbuh eksponensial.',
    given: 'a = 1, b = −2, c = −3',
    steps: [
      'Susun persamaan karakteristik: r² − 2r − 3 = 0.',
      'Faktorkan menjadi (r − 3)(r + 1) = 0, sehingga akar karakteristiknya r₁ = 3 dan r₂ = −1.',
      'Susun solusi umum: y(t) = C₁ e^(3t) + C₂ e^(−t).',
      'Karena ada akar positif r₁ = +3 > 0, suku e^(3t) membesar tanpa batas (tak stabil).',
    ],
    answer: 'y(t) = C₁ e^(3t) + C₂ e^(−t) (sistem tidak stabil karena r₁ > 0)',
  },
  'transformasi-fourier-fft': {
    problem:
      'Sebuah sinyal dual-tone x(t) = 2 cos(2π · 50 t) + cos(2π · 120 t) diukur dengan penganalisis spektrum. Sebutkan komponen frekuensi positif apa saja yang muncul beserta rasio amplitudonya.',
    given: 'x(t) = 2 cos(2π·50t) + 1 cos(2π·120t)',
    steps: [
      'Identifikasi suku pertama: frekuensi f₁ = 50 Hz dengan amplitudo A₁ = 2.',
      'Identifikasi suku kedua: frekuensi f₂ = 120 Hz dengan amplitudo A₂ = 1.',
      'Pada spektrum satu sisi |X(f)|, muncul dua garis impuls terpisah pada f₁ = 50 Hz dan f₂ = 120 Hz dengan perbandingan tinggi puncak 2 : 1.',
    ],
    answer: 'Dua puncak spektrum di 50 Hz dan 120 Hz dengan perbandingan amplitudo 2 : 1',
  },
  'ruang-vektor-svd-orthogonality': {
    problem:
      'Hitung proyeksi ortogonal vektor w = ⟨4, 3⟩ ke atas vektor basis u = ⟨2, 0⟩ serta verifikasi bahwa vektor residu e = w − proj_u(w) tegak lurus terhadap u.',
    given: 'u = ⟨2, 0⟩, w = ⟨4, 3⟩',
    steps: [
      'Hitung w · u = 4(2) + 3(0) = 8 dan u · u = 2² + 0² = 4.',
      'Proyeksi vektor: proj_u(w) = (8 / 4)⟨2, 0⟩ = 2⟨2, 0⟩ = ⟨4, 0⟩.',
      'Vektor residu ortogonal: e = ⟨4, 3⟩ − ⟨4, 0⟩ = ⟨0, 3⟩.',
      'Cek tegak lurus: e · u = 0(2) + 3(0) = 0 ⇒ terbukti ortogonal.',
    ],
    answer: 'proj_u(w) = ⟨4, 0⟩ dan vektor ortogonal e = ⟨0, 3⟩',
  },
  'bantalan-distribusi-beban-stribeck': {
    problem:
      'Sebuah bantalan bola alur dalam memiliki Z = 10 bola berdiameter d = 12 mm dengan diameter pitch D_m = 60 mm, memikul beban radial F_r = 8,0 kN pada putaran poros nᵢ = 1.200 rpm (f_r = 20 Hz). Hitung beban elemen maksimum Stribeck Q_maks, kecepatan sangkar n_c, serta frekuensi cacat lintasan luar BPFO.',
    given: 'Z = 10, d = 12 mm, D_m = 60 mm (d/D_m = 0,20), F_r = 8,0 kN, nᵢ = 1.200 rpm, f_r = 20 Hz',
    steps: [
      'Hitung beban elemen puncak Stribeck (dengan celah radial standar): Q_maks ≈ (5 · F_r) / Z = (5 × 8,0) / 10 = 4,0 kN.',
      'Hitung kecepatan putar sangkar: n_c = (nᵢ / 2)(1 − d/D_m) = (1.200 / 2)(1 − 0,20) = 600 × 0,80 = 480 rpm.',
      'Hitung frekuensi cacat lintasan luar: BPFO = (Z / 2) · f_r · (1 − d/D_m) = (10 / 2) × 20 × 0,80 = 80 Hz.',
    ],
    answer: 'Q_maks = 4,0 kN pada bola terbawah, putaran sangkar n_c = 480 rpm, dan BPFO = 80 Hz',
  },
  'roda-gigi-heliks-planet': {
    problem:
      'Sebuah rangkaian roda gigi planet (planetary gearset) memiliki gigi matahari Z_s = 20 dan tiap roda gigi planet Z_p = 15, dengan ring luar Z_r ditahan diam. Jika poros input memutar Sun pada 1.500 rpm, tentukan jumlah gigi Ring Z_r, rasio reduksi i, dan putaran lengan Carrier.',
    given: 'Z_s = 20 gigi, Z_p = 15 gigi, Ring diam (ω_r = 0), n_sun = 1.500 rpm',
    steps: [
      'Hitung jumlah gigi Ring dari syarat perakitan konsentris: Z_r = Z_s + 2Z_p = 20 + 2(15) = 50 gigi.',
      'Untuk Ring ditahan dan input di Sun menuju output Carrier, rasio Willis: i = 1 + Z_r / Z_s = 1 + 50 / 20 = 3,50 : 1.',
      'Hitung putaran lengan Carrier: n_carrier = n_sun / i = 1.500 / 3,50 ≈ 428,6 rpm (searah putaran Sun).',
    ],
    answer: 'Z_r = 50 gigi, rasio reduksi i = 3,50 : 1, dan putaran Carrier ≈ 428,6 rpm',
  },
  'mekanisme-engkol-peluncur-3d': {
    problem:
      'Sebuah kompresor torak mekanisme engkol–peluncur memiliki jari-jari engkol r = 50 mm, panjang batang hubung L = 200 mm, dan berputar pada n = 1.200 rpm. Hitung rasio λ = r/L, kecepatan sudut ω, panjang langkah piston S, serta pendekatan kecepatan piston saat engkol berada di sudut θ = 90°.',
    given: 'r = 0,05 m, L = 0,20 m, n = 1.200 rpm, θ = 90°',
    steps: [
      'Hitung rasio engkol terhadap batang: λ = r / L = 50 / 200 = 0,25.',
      'Hitung kecepatan sudut poros: ω = 2π n / 60 = 2π(1.200) / 60 = 40π ≈ 125,66 rad/s.',
      'Hitung panjang langkah total (TMA ke TMB): S = 2r = 2 × 50 = 100 mm.',
      'Hitung kecepatan piston pada θ = 90°: v_p ≈ r ω (sin 90° + (λ/2) sin 180°) = 0,05 × 125,66 × (1 + 0) ≈ 6,28 m/s.',
    ],
    answer: 'λ = 0,25, panjang langkah 100 mm, dan kecepatan piston v_p ≈ 6,28 m/s pada θ = 90°',
  },
  'poros-transmisi-gearbox-3d': {
    problem:
      'Sebuah gearbox satu tingkat menyalurkan daya motor P = 15 kW pada putaran input n₁ = 1.450 rpm melalui pasangan roda gigi z₁ = 20 dan z₂ = 40 (efisiensi mekanis η = 96%). Hitung rasio reduksi i, putaran output n₂, serta torsi output aktual T₂.',
    given: 'P = 15.000 W, n₁ = 1.450 rpm, z₁ = 20, z₂ = 40, η = 0,96',
    steps: [
      'Hitung rasio reduksi gigi: i = z₂ / z₁ = 40 / 20 = 2,00 : 1.',
      'Hitung putaran poros output: n₂ = n₁ / i = 1.450 / 2 = 725 rpm.',
      'Hitung torsi input: T₁ = 60 P / (2π n₁) = (60 × 15.000) / (2π × 1.450) ≈ 98,79 N·m.',
      'Hitung torsi output terkoreksi efisiensi: T₂ = η · i · T₁ = 0,96 × 2 × 98,79 ≈ 189,7 N·m.',
    ],
    answer: 'i = 2,00 : 1, putaran output n₂ = 725 rpm, dan torsi output T₂ ≈ 189,7 N·m',
  },
  'mekanisme-cam-follower-pegas-3d': {
    problem:
      'Sebuah mekanisme cam–follower berprofil Harmonik (SHM) memiliki tinggi angkat maksimum h = 12 mm (0,012 m) selama sudut naik β = 180° (π rad) pada putaran cam n = 1.500 rpm (ω = 50π rad/s). Massa efektif follower + katup adalah m = 0,28 kg dan pegas memiliki kekakuan k = 32 N/mm serta preload F₀ = 160 N. Hitung percepatan puncak a_maks, gaya inersia puncak, dan cek apakah follower aman dari loncatan (jump).',
    given: 'h = 0,012 m, β = π rad, ω = 157,08 rad/s, m = 0,28 kg, F₀ = 160 N',
    steps: [
      'Hitung percepatan puncak profil Harmonik: a_maks = (π² / 2) · h · (ω / β)² = (9,8696 / 2) × 0,012 × (50π / π)² = 4,9348 × 0,012 × 2.500 = 148,0 m/s².',
      'Hitung gaya inersia tarik-lepas puncak pada perlambatan di puncak lobus: F_in = m · a_maks = 0,28 × 148,0 ≈ 41,5 N.',
      'Bandingkan dengan gaya dorong pegas minimum (preload F₀ = 160 N) serta gaya pegas di puncak angkat F_s(h) = 160 + 32×12 = 544 N.',
      'Margin kontak = 160 − 41,5 = +118,5 N > 0 ⇒ follower menempel rapat dan aman dari jump.',
    ],
    answer: 'Percepatan puncak 148,0 m/s², gaya inersia 41,5 N < preload 160 N (Aman menempel rapat)',
  },
  'turbin-aksial-rotor-3d': {
    problem:
      'Suatu tingkat turbin aksial berjari-jari rata-rata r_m = 0,42 m berputar pada n = 3.000 rpm dialiri uap bersudut nozel α₁ = 20° (dari bidang tangensial) dengan kelajuan semburan keluar nozel C₁ = 400 m/s dan laju alir massa ṁ = 12 kg/s. Jika komponen tangensial keluar rotor C_u2 = −40 m/s, hitung kecepatan keliling sudu U, kerja spesifik Euler w_Euler, dan daya poros turbin P.',
    given: 'r_m = 0,42 m, n = 3.000 rpm, C₁ = 400 m/s, α₁ = 20°, C_u2 = −40 m/s, ṁ = 12 kg/s',
    steps: [
      'Hitung kecepatan keliling rata-rata sudu rotor: U = 2π n r_m / 60 = 2π(3.000)(0,42) / 60 ≈ 131,95 m/s.',
      'Hitung komponen pusaran masuk: C_u1 = C₁ cos α₁ = 400 × cos 20° ≈ 375,88 m/s.',
      'Hitung defleksi tangensial total: ΔC_u = C_u1 − C_u2 = 375,88 − (−40) = 415,88 m/s.',
      'Hitung kerja spesifik & daya poros: w_Euler = U · ΔC_u = 131,95 × 415,88 ≈ 54,88 kJ/kg; daya P = ṁ · w_Euler = 12 × 54,88 ≈ 658,5 kW (0,66 MW).',
    ],
    answer: 'Kecepatan sudu U ≈ 132,0 m/s, kerja spesifik 54,9 kJ/kg, dan daya poros turbin P ≈ 658,5 kW',
  },
};

