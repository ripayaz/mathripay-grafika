import type { TopicExample } from './topicExamples';

export interface TopicVariable {
  sym: string;
  desc: string;
}

export interface TopicEnrichment {
  deepNotes: string[];
  variables: TopicVariable[];
  applications: string[];
  commonPitfall: string;
  secondExample: TopicExample;
}

export const MATH_ENRICHMENTS: Record<string, TopicEnrichment> = {
  linear: {
    deepNotes: [
      'Secara geometris, gradien m menggambarkan laju perubahan konstan y terhadap x: setiap kenaikan x sebesar 1 satuan selalu mengubah y sebesar m satuan. Dua garis sejajar memiliki gradien sama (m₁ = m₂), sedangkan dua garis saling tegak lurus memenuhi m₁ · m₂ = −1.',
      'Bentuk umum Ax + By + C = 0 mudah diubah ke bentuk eksplisit y = mx + c dengan m = −A/B selama B ≠ 0. Apabila B = 0, garis berbentuk vertikal x = −C/A dengan gradien tak terdefinisi.',
    ],
    variables: [
      { sym: 'm', desc: 'Gradien atau kemiringan garis (Δy / Δx)' },
      { sym: 'c', desc: 'Titik potong sumbu-y saat x = 0' },
      { sym: '(x₁, y₁)', desc: 'Koordinat salah satu titik yang dilalui garis' },
    ],
    applications: [
      'Pemodelan fungsi biaya tetap + biaya variabel per unit (C = F + v·q) pada analisis titik impas.',
      'Kalibrasi sensor linier (tegangan keluaran terhadap suhu atau tekanan).',
    ],
    commonPitfall:
      'Membalik selisih koordinat menjadi (x₂ − x₁)/(y₂ − y₁) atau tidak konsisten menukar urutan titik antara pembilang dan penyebut.',
    secondExample: {
      problem:
        'Tentukan persamaan garis h yang melalui titik P(4, −1) dan tegak lurus terhadap garis g: 2x + 4y = 8.',
      given: 'Titik P(4, −1), garis g: 2x + 4y = 8, syarat tegak lurus m_h · m_g = −1',
      steps: [
        'Ubah garis g ke bentuk eksplisit: 4y = −2x + 8 ⇒ y = −½x + 2, sehingga gradien m_g = −½.',
        'Hitung gradien garis tegak lurus h: m_h = −1 / m_g = −1 / (−½) = 2.',
        'Gunakan rumus titik-gradien melalui P(4, −1): y − (−1) = 2(x − 4).',
        'Sederhanakan: y + 1 = 2x − 8 ⇒ y = 2x − 9.',
      ],
      answer: 'Persamaan garis h adalah y = 2x − 9 (atau 2x − y − 9 = 0)',
    },
  },
  kuadrat: {
    deepNotes: [
      'Bentuk kuadrat f(x) = ax² + bx + c selalu dapat ditulis dalam bentuk puncak f(x) = a(x − x_p)² + y_p melalui pelengkapan kuadrat sempurna. Sumbu simetri selalu berada tepat di tengah-tengah dua akarnya: x_p = (x₁ + x₂)/2 = −b/(2a).',
      'Jika a > 0 parabola terbuka ke atas sehingga y_p merupakan nilai minimum global; sebaliknya untuk a < 0 parabola terbuka ke bawah sehingga y_p merupakan nilai maksimum global.',
    ],
    variables: [
      { sym: 'a, b, c', desc: 'Koefisien kuadrat (a ≠ 0), linear, dan konstanta' },
      { sym: 'D', desc: 'Diskriminan (b² − 4ac) penentu jenis dan banyaknya akar real' },
      { sym: '(x_p, y_p)', desc: 'Koordinat titik puncak ekstrem parabola' },
    ],
    applications: [
      'Optimasi luas lahan maksimum dengan keliling pagar terbatas.',
      'Lintasan balistik vertikal h(t) = h₀ + v₀t − ½gt² di bawah pengaruh gravitasi.',
    ],
    commonPitfall:
      'Lupa memeriksa tanda koefisien a saat menentukan apakah titik puncak adalah maksimum (a < 0) atau minimum (a > 0).',
    secondExample: {
      problem:
        'Kawat sepanjang 80 m digunakan untuk memagari halaman persegi panjang di sisi sebuah tembok lurus (hanya 3 sisi yang dipagari). Tentukan luas maksimum halaman tersebut.',
      given: 'Panjang kawat P = 2x + y = 80 m, luas L = x · y',
      steps: [
        'Nyatakan y dalam x: y = 80 − 2x (dengan 0 < x < 40).',
        'Susun fungsi kuadrat luas: L(x) = x(80 − 2x) = −2x² + 80x (a = −2 < 0, memiliki maksimum).',
        'Cari sumbu simetri puncak: x_p = −b / (2a) = −80 / (2·(−2)) = 20 m.',
        'Hitung nilai y = 80 − 2(20) = 40 m dan luas maksimum L_maks = 20 × 40 = 800 m².',
      ],
      answer: 'Luas maksimum adalah 800 m² saat lebar x = 20 m dan panjang sejajar tembok y = 40 m',
    },
  },
  eksponen: {
    deepNotes: [
      'Sifat paling khas fungsi eksponen f(x) = a·bˣ adalah laju pertumbuhannya selalu sebanding dengan nilainya sendiri. Bilangan natural e ≈ 2,71828 muncul saat peluruhan atau pertumbuhan berlangsung kontinu dengan rumus N(t) = N₀e^(kt).',
      'Logaritma logₐ(x) hanya terdefinisi untuk argumen x > 0 dan basis a > 0, a ≠ 1. Karena merupakan invers fungsi eksponen, aturan perkalian logaritma log(pq) = log p + log q mengubah skala multiplikatif menjadi aditif.',
    ],
    variables: [
      { sym: 'a / e', desc: 'Basis eksponen (a > 0, a ≠ 1) atau bilangan Euler e ≈ 2,71828' },
      { sym: 'k', desc: 'Konstanta laju pertumbuhan (k > 0) atau peluruhan (k < 0)' },
      { sym: 't₁/₂', desc: 'Waktu paruh agar kuantitas menyusut menjadi separuh nilai awal' },
    ],
    applications: [
      'Peluruhan isotop radioaktif (Karbon-14), pengosongan kapasitor RC, dan farmakokinetika obat dalam darah.',
      'Skala desibel (dB) intensitas suara dan skala Richter energi gempa berbasis logaritma basis 10.',
    ],
    commonPitfall:
      'Salah menganggap log(A + B) = log A + log B; penjumlahan di luar logaritma berasal dari perkalian argumen log(A · B).',
    secondExample: {
      problem:
        'Suatu bahan pendingin bersuhu awal 90 °C didinginkan mengikuti model eksponensial selisih suhu ΔT(t) = 65 · (0,5)^(t/10) terhadap suhu ruangan 25 °C (t dalam menit). Berapa suhu bahan setelah 30 menit?',
      given: 'T_ruang = 25 °C, ΔT₀ = 65 °C, t = 30 menit, waktu paruh beda suhu = 10 menit',
      steps: [
        'Hitung pangkat waktu: t / 10 = 30 / 10 = 3.',
        'Hitung selisih suhu pada t = 30 menit: ΔT(30) = 65 × (0,5)³ = 65 × (1/8) = 8,125 °C.',
        'Tambahkan kembali suhu ruangan: T(30) = T_ruang + ΔT(30) = 25 + 8,125 = 33,125 °C.',
      ],
      answer: 'Suhu bahan setelah 30 menit adalah 33,125 °C (≈ 33,1 °C)',
    },
  },
  trigonometri: {
    deepNotes: [
      'Pada lingkaran satuan berjari-jari 1, koordinat titik sudut θ selalu bernilai (cos θ, sin θ). Identitas fundamental Pythagoras sin²θ + cos²θ = 1 berlaku untuk setiap sudut real θ dan menjadi dasar penyederhanaan gelombang fasor AC.',
      'Pergeseran fase C pada y = A sin(Bx + C) menggeser kurva secara horizontal sebesar −C/B radian. Nilai B menentukan kerapatan osilasi dengan frekuensi f = |B|/(2π).',
    ],
    variables: [
      { sym: 'A', desc: 'Amplitudo maksimum simpangan gelombang dari garis setimbang' },
      { sym: 'B', desc: 'Frekuensi sudut ω (rad/s atau rad/satuan x)' },
      { sym: 'C', desc: 'Sudut fase awal (rad)' },
      { sym: 'T', desc: 'Periode satu siklus penuh = 2π / |B|' },
    ],
    applications: [
      'Analisis tegangan arus bolak-balik AC v(t) = V_m sin(ωt + φ) dan sinyal audio/radio.',
      'Pemodelan gerak harmonik mekanis serta siklus pasang surut laut periodik.',
    ],
    commonPitfall:
      'Menggunakan mode derajat di kalkulator saat rumus memakai sudut radian (2π), atau lupa membagi pergeseran fase C dengan faktor B.',
    secondExample: {
      problem:
        'Sebuah sinyal listrik bolak-balik memiliki persamaan tegangan v(t) = 220√2 sin(100πt) Volt. Tentukan frekuensi f sinyal dan nilai v pada saat t = 1/300 detik.',
      given: 'V_maks = 220√2 V, ω = 100π rad/s, t = 1/300 s',
      steps: [
        'Hitung frekuensi sinyal dari ω = 2πf: f = ω / (2π) = 100π / (2π) = 50 Hz.',
        'Substitusi t = 1/300 s ke dalam argumen sinus: θ = 100π × (1/300) = π/3 rad (= 60°).',
        'Hitung nilai tegangan sesaat: v = 220√2 sin(π/3) = 220√2 × (½√3) = 110√6 ≈ 269,4 V.',
      ],
      answer: 'Frekuensi f = 50 Hz dan tegangan sesaat v(1/300) = 110√6 V (≈ 269,4 V)',
    },
  },
  komposisi: {
    deepNotes: [
      'Fungsi komposisi (f ∘ g)(x) memerlukan kecocokan daerah hasil (range) fungsi dalam g terhadap daerah asal (domain) fungsi luar f. Secara umum operasi komposisi bersifat asosiatif namun tidak komutatif.',
      'Suatu fungsi f memiliki fungsi invers f⁻¹ jika dan hanya jika f bersifat bijektif (satu-satu / lulus uji garis horizontal). Untuk mencari invers, tukar posisi variabel input-output lalu isolasi kembali variabel keluaran.',
    ],
    variables: [
      { sym: '(f∘g)(x)', desc: 'Fungsi komposisi f(g(x)) dengan g dikerjakan lebih dahulu' },
      { sym: 'f⁻¹(x)', desc: 'Fungsi kebalikan yang memetakan output y kembali ke x' },
      { sym: 'D_f, R_f', desc: 'Domain dan Range fungsi' },
    ],
    applications: [
      'Konversi berantai satuan atau penskalaan sinyal berjenjang pada sistem kontrol instrumen.',
      'Fungsi enkripsi dan dekripsi simetris pada pengolahan data.',
    ],
    commonPitfall:
      'Menukar urutan evaluasi menjadi g(f(x)) saat diminta menghitung (f ∘ g)(x), serta lupa membatasi domain agar fungsi kuadrat memiliki invers.',
    secondExample: {
      problem:
        'Diketahui fungsi f(x) = (2x + 1)/(x − 3) untuk x ≠ 3. Tentukan rumus fungsi invers f⁻¹(x) dan nilai f⁻¹(4).',
      given: 'y = (2x + 1)/(x − 3), x ≠ 3',
      steps: [
        'Kalikan kedua ruas dengan (x − 3): y(x − 3) = 2x + 1 ⇒ xy − 3y = 2x + 1.',
        'Kumpulkan suku mengandung x di sisi kiri: xy − 2x = 3y + 1 ⇒ x(y − 2) = 3y + 1.',
        'Bagi dengan (y − 2): x = (3y + 1)/(y − 2), sehingga f⁻¹(x) = (3x + 1)/(x − 2) untuk x ≠ 2.',
        'Evaluasi di x = 4: f⁻¹(4) = (3(4) + 1)/(4 − 2) = 13/2 = 6,5.',
      ],
      answer: 'f⁻¹(x) = (3x + 1)/(x − 2) dengan syarat x ≠ 2, dan f⁻¹(4) = 6,5',
    },
  },
  barisan: {
    deepNotes: [
      'Barisan aritmetika memiliki selisih konstan b antar suku berdekatan sehingga fungsi suku ke-n linier terhadap n, dengan jumlah Sₙ = (n/2)(a + Uₙ). Barisan geometri mempertahankan rasio r = Uₙ/Uₙ₋₁ yang memodelkan bunga majemuk atau peluruhan bertahap.',
      'Untuk deret geometri dengan |r| < 1, suku ke-n menuju nol saat n → ∞ sehingga jumlah tak hingganya konvergen menuju nilai berhingga S∞ = a/(1 − r).',
    ],
    variables: [
      { sym: 'a (U₁)', desc: 'Nilai suku pertama barisan' },
      { sym: 'b / r', desc: 'Beda konstan aritmetika (b) atau rasio konstan geometri (r)' },
      { sym: 'Sₙ', desc: 'Jumlah parsial n suku pertama deret' },
    ],
    applications: [
      'Perhitungan anuitas cicilan pinjaman, depresiasi aset, dan bunga majemuk finansial.',
      'Analisis pantulan bola yang memantul berulang dengan rasio ketinggian tetap.',
    ],
    commonPitfall:
      'Menerapkan rumus deret geometri tak hingga S∞ = a/(1 − r) saat |r| ≥ 1 (deret divergen).',
    secondExample: {
      problem:
        'Sebuah bola dijatuhkan dari ketinggian 12 m dan selalu memantul setinggi 3/4 dari tinggi sebelumnya. Hitung total panjang lintasan bola sampai berhenti.',
      given: 'Tinggi jatuh awal h₀ = 12 m, rasio pantulan r = 3/4',
      steps: [
        'Bola jatuh pertama kali sejauh 12 m. Setelah itu setiap pantulan naik-turun membentuk deret geometri dengan suku pertama U₁ = 2 × (3/4 × 12) = 18 m.',
        'Hitung jumlah pantulan naik-turun tak hingga: S_pantul = a / (1 − r) = 18 / (1 − 3/4) = 18 / (1/4) = 72 m.',
        'Jumlahkan dengan lintasan jatuh pertama: Total = 12 + 72 = 84 m.',
      ],
      answer: 'Total panjang lintasan bola hingga berhenti adalah 84 meter',
    },
  },
  spldv: {
    deepNotes: [
      'Sistem Persamaan Linear Dua Variabel dapat diselesaikan secara eliminasi, substitusi, grafik, maupun aturan determinan Cramer: x = Dₓ/D dan y = Dᵧ/D dengan D = a₁b₂ − a₂b₁.',
      'Secara geometris, jika D ≠ 0 terdapat tepat satu titik potong; jika D = 0 namun perbandingan suku konstanta berbeda maka kedua garis sejajar tanpa solusi; jika seluruh koefisien proporsional garis berimpit (tak hingga solusi).',
    ],
    variables: [
      { sym: 'aᵢ, bᵢ', desc: 'Koefisien variabel x dan y pada persamaan ke-i' },
      { sym: 'cᵢ', desc: 'Konstanta ruas kanan pada persamaan ke-i' },
      { sym: 'D', desc: 'Determinan utama matriks koefisien (a₁b₂ − a₂b₁)' },
    ],
    applications: [
      'Analisis simpul (nodal) dan arus loop pada rangkaian listrik DC dua simpul.',
      'Kesetimbangan dua gaya tarik atau pencampuran dua kadar larutan kimia berbeda konsentrasi.',
    ],
    commonPitfall:
      'Kesalahan tanda negatif saat mengurangkan dua persamaan dalam proses eliminasi atau tidak memeriksa kembali solusi pada kedua persamaan.',
    secondExample: {
      problem:
        'Campuran larutan garam 10% (sebanyak x liter) dan 30% (sebanyak y liter) ingin dibuat menjadi 20 liter larutan berkadar 18%. Tentukan volume x dan y.',
      given: 'Total volume x + y = 20, neraca garam 0,10x + 0,30y = 0,18(20) = 3,6',
      steps: [
        'Kalikan persamaan kedua dengan 10 agar bulat: x + 3y = 36.',
        'Kurangkan dengan persamaan pertama (x + y = 20): (x + 3y) − (x + y) = 36 − 20 ⇒ 2y = 16.',
        'Diperoleh y = 8 liter, lalu substitusi ke x + y = 20 ⇒ x = 12 liter.',
      ],
      answer: 'Dibutuhkan 12 liter larutan 10% dan 8 liter larutan 30%',
    },
  },
  proglin: {
    deepNotes: [
      'Menurut Teorema Fundamental Program Linear, jika himpunan daerah layak berbentuk poligon cembung tertutup dan tak kosong, maka nilai maksimum dan minimum fungsi objektif linear Z = ax + by selalu tercapai pada paling sedikit satu titik sudut (titik pojok).',
      'Garis selidik ax + by = k digeser sejajar hingga tepat menyinggung batas terluar atau terdalam daerah layak untuk mengidentifikasi titik optimum tanpa perlu menghitung seluruh titik interior.',
    ],
    variables: [
      { sym: 'Z(x, y)', desc: 'Fungsi tujuan yang akan dimaksimalkan atau diminimalkan' },
      { sym: 'x, y ≥ 0', desc: 'Kendala non-negativitas jumlah unit keputusan' },
      { sym: '(x*, y*)', desc: 'Koordinat titik pojok optimum daerah penyelesaian layak' },
    ],
    applications: [
      'Alokasi bahan baku dan jam kerja mesin pabrik untuk memaksimalkan laba produksi.',
      'Optimasi komposisi pakan ternak atau logistik rute distribusi dengan biaya minimum.',
    ],
    commonPitfall:
      'Salah menentukan sisi daerah yang memenuhi pertidaksamaan (≤ atau ≥) karena tidak menguji titik uji seperti (0, 0).',
    secondExample: {
      problem:
        'Pabrik memproduksi meja (x) dan kursi (y). Setiap meja butuh 3 jam tukang & 2 m² kayu; kursi butuh 1 jam tukang & 2 m² kayu. Tersedia 18 jam tukang & 16 m² kayu. Jika laba meja Rp300 ribu dan kursi Rp200 ribu, tentukan laba maksimum.',
      given: '3x + y ≤ 18, 2x + 2y ≤ 16 (atau x + y ≤ 8), x ≥ 0, y ≥ 0, Z = 300x + 200y (ribu Rp)',
      steps: [
        'Tentukan titik potong 3x + y = 18 dan x + y = 8: kurangkan menjadi 2x = 10 ⇒ x = 5, y = 3.',
        'Titik pojok daerah layak: (0,0), (6,0), (5,3), dan (0,8).',
        'Uji fungsi laba Z: Z(6,0) = 1.800; Z(5,3) = 300(5) + 200(3) = 2.100; Z(0,8) = 1.600.',
      ],
      answer: 'Laba maksimum Rp2.100.000 tercapai saat memproduksi 5 meja dan 3 kursi',
    },
  },
  'nilai-mutlak': {
    deepNotes: [
      'Definisi formal |u| = u jika u ≥ 0 dan |u| = −u jika u < 0 menjelaskan mengapa grafik fungsi nilai mutlak terdiri atas dua segmen garis lurus bergradien berlawanan yang bertemu di puncak tajam (cusp) pada u = 0.',
      'Dalam analisis toleransi teknik, pertidaksamaan |x − x_nominal| ≤ δ menyatakan semua dimensi produk yang diterima berada dalam rentang [x_nominal − δ, x_nominal + δ].',
    ],
    variables: [
      { sym: '(h, k)', desc: 'Koordinat titik sudut (puncak huruf V) fungsi' },
      { sym: 'a', desc: 'Kemiringan kedua cabang dan arah bukaan (a > 0 ke atas, a < 0 ke bawah)' },
      { sym: 'δ', desc: 'Setengah lebar selang toleransi di sekitar pusat' },
    ],
    applications: [
      'Penentuan batas toleransi dimensi manufaktur dan batas galat aproksimasi numerik.',
      'Perhitungan jarak selisih suhu atau penyimpangan tegangan listrik dari nilai nominal.',
    ],
    commonPitfall:
      'Mengabaikan kondisi cabang negatif saat menyelesaikan persamaan |ax + b| = c sehingga kehilangan akar kedua.',
    secondExample: {
      problem:
        'Sebuah piston mesin dirancang berdiameter nominal 85,00 mm dengan batas penyimpangan |d − 85,00| ≤ 0,15 mm. Tentukan rentang diameter d yang lolos kontrol kualitas.',
      given: '|d − 85,00| ≤ 0,15',
      steps: [
        'Uraikan pertidaksamaan nilai mutlak |u| ≤ c menjadi −c ≤ u ≤ c: −0,15 ≤ d − 85,00 ≤ 0,15.',
        'Tambahkan 85,00 ke ketiga ruas: 85,00 − 0,15 ≤ d ≤ 85,00 + 0,15.',
        'Diperoleh 84,85 mm ≤ d ≤ 85,15 mm.',
      ],
      answer: 'Diameter piston yang diterima berada pada rentang [84,85 mm, 85,15 mm]',
    },
  },
  limit: {
    deepNotes: [
      'Konsep limit lim x→c f(x) = L hanya memeriksa perilaku f(x) pada lingkungan sekitar titik c (x ≠ c), bukan nilai eksak f(c). Suatu limit ada jika dan hanya jika limit kiri sama dengan limit kanan (L⁻ = L⁺ = L).',
      'Saat substitusi langsung menghasilkan bentuk tak tentu 0/0 atau ∞/∞, teknik pemfaktoran, perkalian sekawan akar, atau aturan L’Hôpital digunakan untuk menyederhanakan faktor pembuat nol.',
    ],
    variables: [
      { sym: 'c', desc: 'Titik sasaran pendekatan variabel bebas x' },
      { sym: 'L', desc: 'Nilai batas fungsi yang didekati saat x → c' },
      { sym: 'δ, ε', desc: 'Radius selang input δ dan toleransi keluaran ε' },
    ],
    applications: [
      'Definisi formal kecepatan sesaat dan turunan fungsi sebagai limit rasio perubahan.',
      'Analisis kestabilan perilaku tunak sistem (steady-state lim t→∞) dalam teknik kendali.',
    ],
    commonPitfall:
      'Menganggap lim x→c f(x) tidak ada hanya karena f(c) menghasilkan pembagian 0/0 atau berlubang di x = c.',
    secondExample: {
      problem: 'Hitung nilai limit tak tentu lim_{x→4} (√x − 2) / (x − 4) menggunakan perkalian sekawan.',
      given: 'f(x) = (√x − 2) / (x − 4), substitusi x = 4 menghasilkan 0/0',
      steps: [
        'Kalikan pembilang dan penyebut dengan bentuk sekawan (√x + 2): [(√x − 2)(√x + 2)] / [(x − 4)(√x + 2)].',
        'Sederhanakan pembilang menjadi (x − 4) dan coret faktor (x − 4) karena x ≠ 4.',
        'Tersisa lim_{x→4} 1 / (√x + 2) = 1 / (√4 + 2) = 1 / (2 + 2) = 1/4 = 0,25.',
      ],
      answer: 'Nilai limit adalah 1/4 (0,25)',
    },
  },
  turunan: {
    deepNotes: [
      'Turunan f′(x) mengukur kemiringan garis singgung kurva di titik (x, f(x)) sekaligus laju perubahan sesaat. Untuk fungsi komposisi y = f(g(x)), Aturan Rantai menyatakan dy/dx = f′(g(x)) · g′(x).',
      'Secara fisis, turunan pertama posisi terhadap waktu s′(t) adalah kecepatan v(t), dan turunan keduanya s″(t) = v′(t) adalah percepatan a(t).',
    ],
    variables: [
      { sym: 'f′(x)', desc: 'Turunan pertama / kemiringan garis singgung di x' },
      { sym: 'h (Δx)', desc: 'Lebar langkah garis sekan yang menyusut menuju nol' },
      { sym: 'dy/dx', desc: 'Notasi Leibniz untuk laju perubahan y terhadap x' },
    ],
    applications: [
      'Menghitung kecepatan sesaat, percepatan, laju pengosongan tangki fluida, dan tegangan sesaat.',
      'Algoritma Gradient Descent dalam optimasi numerik dan pembelajaran mesin.',
    ],
    commonPitfall:
      'Lupa mengalikan dengan turunan fungsi dalam (g′(x)) saat mendiferensialkan fungsi pangkat komposisi atau trigonometri seperti sin(3x).',
    secondExample: {
      problem:
        'Sebuah muatan listrik mengalir melalui penghantar mengikuti Q(t) = 2t³ − 5t + 4 (Coulomb). Hitung arus listrik sesaat I(t) = dQ/dt pada t = 2 detik dan tentukan persamaan garis singgung Q(t) di t = 2.',
      given: 'Q(t) = 2t³ − 5t + 4, t = 2 s',
      steps: [
        'Turunkan Q(t): I(t) = Q′(t) = 6t² − 5.',
        'Evaluasi di t = 2: I(2) = 6(2²) − 5 = 24 − 5 = 19 Ampere.',
        'Hitung nilai titik singgung Q(2) = 2(8) − 5(2) + 4 = 16 − 10 + 4 = 10 C.',
        'Persamaan garis singgung: y − 10 = 19(t − 2) ⇒ y = 19t − 28.',
      ],
      answer: 'Arus sesaat I(2) = 19 A dengan garis singgung y = 19t − 28',
    },
  },
  integral: {
    deepNotes: [
      'Menurut Teorema Dasar Kalkulus, diferensiasi dan integrasi merupakan operasi saling invers. Integral tentu ∫ₐᵇ f(x) dx menghasilkan luas bersih bertanda: daerah di atas sumbu-x bernilai positif sedangkan di bawah sumbu-x bernilai negatif.',
      'Metode numerik seperti Jumlah Riemann Titik Tengah dan Aturan Trapesium memperkirakan integral dari fungsi kompleks yang tidak memiliki antiturunan elementer.',
    ],
    variables: [
      { sym: '[a, b]', desc: 'Batas bawah dan batas atas selang integrasi' },
      { sym: 'n', desc: 'Jumlah partisi persegi panjang / trapesium Riemann' },
      { sym: 'F(x)', desc: 'Fungsi antiturunan sehingga F′(x) = f(x)' },
    ],
    applications: [
      'Menghitung usaha mekanis gaya variabel W = ∫ F(x) dx dan perpindahan dari kurva v(t).',
      'Menghitung total konsumsi energi listrik (kWh) dari kurva daya sesaat P(t).',
    ],
    commonPitfall:
      'Menganggap integral tentu sama dengan total luas geometris padahal bagian kurva di bawah sumbu-x bernilai negatif dan perlu diberi tanda mutlak.',
    secondExample: {
      problem:
        'Gaya pegas variabel bekerja sebesar F(x) = 12x + 4 Newton sepanjang lintasan x = 0 hingga x = 3 m. Hitung total usaha mekanis W = ∫₀³ F(x) dx.',
      given: 'F(x) = 12x + 4 N, batas x ∈ [0, 3] m',
      steps: [
        'Cari antiturunan F(x): ∫ (12x + 4) dx = 6x² + 4x.',
        'Evaluasi batas atas x = 3: 6(3²) + 4(3) = 54 + 12 = 66 J.',
        'Evaluasi batas bawah x = 0: 6(0) + 4(0) = 0 J ⇒ W = 66 − 0 = 66 Joule.',
      ],
      answer: 'Total usaha mekanis yang dilakukan gaya adalah 66 Joule',
    },
  },
  maksmin: {
    deepNotes: [
      'Menurut Teorema Titik Kritis, nilai ekstrem suatu fungsi pada domainnya hanya dapat muncul pada salah satu dari tiga kandidat: titik ujung selang [a, b], titik stasioner (f′(x) = 0), atau titik singular tempat fungsi terdefinisi tetapi f′(x) tidak ada—contohnya sudut tajam f(x) = |x| di x = 0.',
      'Tidak semua titik stasioner merupakan maksimum atau minimum! Fungsi f(x) = x³ memiliki f′(0) = 0 tetapi tetap naik monoton sehingga x = 0 adalah titik belok stasioner. Selalu konfirmasi jenis titik stasioner menggunakan Uji Turunan Kedua (f″(c) < 0 maksimum lokal, f″(c) > 0 minimum lokal) dan periksa batasan domain fisik (x ≥ 0).',
    ],
    variables: [
      { sym: 'f′(x) = 0', desc: 'Syarat titik stasioner bergradien garis singgung horizontal (m = 0)' },
      { sym: 'f″(x)', desc: 'Uji turunan kedua: f″ < 0 maksimum lokal, f″ > 0 minimum lokal' },
      { sym: 'Titik Kritis', desc: 'Gabungan titik ujung [a, b], titik stasioner, dan titik singular' },
      { sym: 'K(x) = R − C', desc: 'Fungsi objektif keuntungan bersih dari pendapatan R(x) dikurangi biaya C(x)' },
    ],
    applications: [
      'Industri Stamping & Manufaktur: menentukan target produksi harian optimal agar laba K(x) maksimum dan scrap minimum.',
      'Robotika Welding & Maintenance: menentukan jumlah siklus produksi atau jadwal perawatan pencegahan agar biaya operasional M(x) minimum.',
      'Optimasi luas lahan berpagar tetap (p = l membentuk persegi) maupun dimensi kemasan silinder hemat material.',
    ],
    commonPitfall:
      'Menganggap semua titik f′(x) = 0 otomatis maksimum/minimum tanpa menguji f″(x), melupakan titik ujung pada interval tertutup [a, b], atau memilih nilai x negatif di luar domain produksi nyata.',
    secondExample: {
      problem:
        'Sebuah pabrik stamping menjual produk dengan pendapatan R(x) = 150x (dalam juta rupiah) dan fungsi biaya produksi C(x) = x² + 30x + 50 (dalam juta rupiah), dengan x jumlah batch produksi. Tentukan x optimal dan keuntungan maksimum K(x).',
      given: 'R(x) = 150x, C(x) = x² + 30x + 50, fungsi keuntungan K(x) = R(x) − C(x)',
      steps: [
        'Susun fungsi keuntungan: K(x) = 150x − (x² + 30x + 50) = −x² + 120x − 50.',
        'Hitung turunan pertama dan samakan dengan nol: K′(x) = −2x + 120 = 0 ⇒ 2x = 120 ⇒ x = 60 unit.',
        'Uji turunan kedua: K″(x) = −2 < 0 (negatif), terbukti x = 60 merupakan titik maksimum.',
        'Hitung keuntungan maksimum: K(60) = −(60²) + 120(60) − 50 = −3.600 + 7.200 − 50 = 3.550 juta rupiah.',
      ],
      answer: 'Produksi optimal x = 60 unit menghasilkan keuntungan maksimum 3.550 juta rupiah (Rp3,55 miliar)',
    },
  },
  matriks: {
    deepNotes: [
      'Setiap transformasi linear T: ℝ² → ℝ² sepenuhnya ditentukan oleh bayangan kedua vektor basis î = (1, 0) dan ĵ = (0, 1). Invers matriks A⁻¹ ada selama det(A) ≠ 0, yang membalikkan kembali hasil transformasi.',
      'Jika det(A) bernilai negatif, orientasi ruang ikut terbalik seperti efek pencerminan di samping penskalaan luas sebesar |det(A)|.',
    ],
    variables: [
      { sym: 'det(A)', desc: 'Determinan (ad − bc) yang mengukur faktor skala luas bayangan' },
      { sym: 'A⁻¹', desc: 'Matriks invers yang membatalkan transformasi A' },
      { sym: 'Tr(A)', desc: 'Trace matriks (a + d) jumlah elemen diagonal utama' },
    ],
    applications: [
      'Transformasi koordinat 2D/3D pada grafika komputer, mesin game, dan kinematika lengan robot.',
      'Penyelesaian sistem rangkaian multi-loop dan analisis mekanika kontinu.',
    ],
    commonPitfall:
      'Melakukan perkalian dua matriks secara komutatif padahal secara umum AB ≠ BA.',
    secondExample: {
      problem:
        'Tentukan invers dari matriks A = [[5, 2], [3, 2]] lalu gunakan untuk menyelesaikan A·[x, y]ᵀ = [14, 10]ᵀ.',
      given: 'A = [[5, 2], [3, 2]], vektor kanan b = [14, 10]ᵀ',
      steps: [
        'Hitung determinan: det(A) = (5)(2) − (2)(3) = 10 − 6 = 4 ≠ 0.',
        'Susun invers A⁻¹ = (1/4) [[2, −2], [−3, 5]].',
        'Kalikan A⁻¹ dengan b: x = (1/4)(2·14 − 2·10) = 8/4 = 2; y = (1/4)(−3·14 + 5·10) = 8/4 = 2.',
      ],
      answer: 'A⁻¹ = [[0,5, −0,5], [−0,75, 1,25]] dan solusi sistem adalah x = 2, y = 2',
    },
  },
  vektor: {
    deepNotes: [
      'Hasil kali titik u · v = |u||v| cos θ bersifat skalar dan bernilai nol apabila kedua vektor saling tegak lurus (ortogonal). Proyeksi vektor u pada arah v ditulis sebagai proj_v(u) = [(u · v) / |v|²] v.',
      'Komponen vektor memudahkan dekomposisi gaya atau kecepatan menjadi sumbu-x dan sumbu-y yang independen sebelum dijumlahkan secara aljabar.',
    ],
    variables: [
      { sym: '|u|', desc: 'Panjang / magnitudo vektor √(uₓ² + uᵧ²)' },
      { sym: 'u · v', desc: 'Dot product skalar (uₓvₓ + uᵧvᵧ)' },
      { sym: 'θ', desc: 'Sudut apit antara pangkal vektor u dan vektor v' },
    ],
    applications: [
      'Menghitung usaha gaya miring W = F · s serta mengurai gaya pada jembatan rangka.',
      'Menghitung sudut pantulan cahaya dan pencahayaan permukaan dalam grafika 3D.',
    ],
    commonPitfall:
      'Menjumlahkan langsung magnitudo dua vektor tanpa memperhatikan sudut arah (|u + v| ≠ |u| + |v| kecuali searah).',
    secondExample: {
      problem:
        'Dua vektor gaya F₁ = (6, 8) N dan F₂ = (2, −4) N bekerja pada satu titik. Hitung besar resultan R = F₁ + F₂ dan sudut θ antara F₁ dan F₂.',
      given: 'F₁ = (6, 8), F₂ = (2, −4)',
      steps: [
        'Jumlahkan per komponen: R = (6 + 2, 8 − 4) = (8, 4) N.',
        'Hitung magnitudo resultan: |R| = √(8² + 4²) = √(64 + 16) = √80 ≈ 8,94 N.',
        'Hitung dot product F₁ · F₂ = 6(2) + 8(−4) = 12 − 32 = −20; |F₁| = 10, |F₂| = √20 = 2√5.',
        'cos θ = −20 / (10 · 2√5) = −1/√5 ≈ −0,4472 ⇒ θ ≈ 116,6°.',
      ],
      answer: 'Resultan R = (8, 4) N dengan besar 8,94 N dan sudut apit θ ≈ 116,6°',
    },
  },
  lingkaran: {
    deepNotes: [
      'Persamaan umum x² + y² + Ax + By + C = 0 dapat diubah ke bentuk baku dengan melengkapkan kuadrat sehingga pusatnya (−A/2, −B/2) dan jari-jari r = √(A²/4 + B²/4 − C).',
      'Garis singgung di titik (x₁, y₁) pada lingkaran (x − p)² + (y − q)² = r² memiliki persamaan cepat (x₁ − p)(x − p) + (y₁ − q)(y − q) = r².',
    ],
    variables: [
      { sym: '(p, q)', desc: 'Koordinat pusat lingkaran pada bidang Kartesius' },
      { sym: 'r', desc: 'Jari-jari lingkaran (r > 0)' },
      { sym: '(x₁, y₁)', desc: 'Titik singgung yang dilalui garis tangen' },
    ],
    applications: [
      'Perancangan roda gigi, lintasan kamera orbital, dan jangkauan pemancar sinyal/radar.',
      'Konstruksi Lingkaran Mohr dalam analisis tegangan dua dimensi Mekanika Teknik.',
    ],
    commonPitfall:
      'Lupa menguadratkan jari-jari pada ruas kanan atau lupa membalik tanda pusat (p, q) saat membaca (x + 3)² + (y − 2)² = 25 (pusatnya (−3, 2)).',
    secondExample: {
      problem:
        'Tentukan pusat, jari-jari, dan persamaan garis singgung lingkaran (x − 1)² + (y + 2)² = 25 di titik T(4, 2).',
      given: 'Pusat (1, −2), r² = 25 (r = 5), titik T(4, 2) pada lingkaran',
      steps: [
        'Verifikasi T pada lingkaran: (4 − 1)² + (2 + 2)² = 3² + 4² = 9 + 16 = 25 (benar).',
        'Gunakan persamaan bagi adil garis singgung: (x₁ − 1)(x − 1) + (y₁ + 2)(y + 2) = 25.',
        'Substitusi T(4, 2): 3(x − 1) + 4(y + 2) = 25 ⇒ 3x − 3 + 4y + 8 = 25 ⇒ 3x + 4y = 20.',
      ],
      answer: 'Pusat (1, −2), jari-jari r = 5, garis singgung di T(4, 2) adalah 3x + 4y = 20',
    },
  },
  transformasi: {
    deepNotes: [
      'Setiap transformasi geometri affine pada bidang dapat dinyatakan sebagai perkalian matriks 2×2 ditambah vektor translasi. Komposisi dua rotasi berpusat sama berturut-turut sebesar α dan β setara dengan rotasi tunggal bersudut α + β.',
      'Pada dilatasi faktor skala k terhadap pusat (a, b), panjang sisi bangun berubah menjadi |k| kali semula dan luasnya menjadi k² kali luas asal.',
    ],
    variables: [
      { sym: '(a, b)', desc: 'Vektor translasi atau titik pusat rotasi / dilatasi' },
      { sym: 'θ', desc: 'Sudut rotasi (positif berlawanan jarum jam)' },
      { sym: 'k', desc: 'Faktor skala dilatasi (pembesaran |k| > 1, pengecilan |k| < 1)' },
    ],
    applications: [
      'Animasi CAD 2D, pemetaan koordinat peta kartografi, dan kalibrasi kamera.',
      'Desain pola simetri arsitektur dan pemrosesan citra digital.',
    ],
    commonPitfall:
      'Mengubah urutan rotasi lalu translasi sering menghasilkan posisi bayangan akhir berbeda dibanding translasi lalu rotasi.',
    secondExample: {
      problem:
        'Titik P(3, −2) didilatasikan dengan faktor skala k = 3 terhadap pusat C(1, 2), lalu dicerminkan terhadap sumbu-x. Tentukan koordinat bayangan akhir P″.',
      given: 'P(3, −2), pusat dilatasi C(1, 2), k = 3, refleksi sumbu-x',
      steps: [
        'Hitung dilatasi terhadap C(a, b): x′ = a + k(x − a) = 1 + 3(3 − 1) = 7; y′ = 2 + 3(−2 − 2) = 2 − 12 = −10.',
        'Diperoleh P′(7, −10).',
        'Cerminkan P′ terhadap sumbu-x (mengubah tanda koordinat y): P″ = (7, 10).',
      ],
      answer: 'Koordinat bayangan akhir P″ adalah (7, 10)',
    },
  },
  kerucut: {
    deepNotes: [
      'Semua irisan kerucut diklasifikasikan berdasarkan eksentrisitas e: e = 0 lingkaran, 0 < e < 1 elips, e = 1 parabola, dan e > 1 hiperbola. Untuk elips berlaku c² = a² − b², sedangkan untuk hiperbola berlaku c² = a² + b².',
      'Sifat pantulan elips menjamin gelombang yang dipancarkan dari salah satu fokus selalu memantul tepat menuju fokus pasangannya—dimanfaatkan pada reflektor medis penghancur batu ginjal (lithotripter).',
    ],
    variables: [
      { sym: 'a, b', desc: 'Setengah sumbu mayor (a) dan setengah sumbu minor / konjugasi (b)' },
      { sym: 'c', desc: 'Jarak fokus ke titik pusat irisan kerucut' },
      { sym: 'e = c/a', desc: 'Eksentrisitas pengukur kelonjongan kurva' },
    ],
    applications: [
      'Hukum I Kepler menyatakan orbit planet dan satelit berbentuk elips dengan Matahari di salah satu fokusnya.',
      'Cermin parabola pada antena satelit dan lensa hiperbola pada sistem navigasi suara.',
    ],
    commonPitfall:
      'Tertukar antara rumus jarak fokus elips c² = a² − b² dengan hiperbola c² = a² + b².',
    secondExample: {
      problem:
        'Diketahui persamaan hiperbola horizontal x²/16 − y²/9 = 1. Tentukan koordinat kedua puncak, jarak fokus c, eksentrisitas e, dan persamaan garis asimtotnya.',
      given: 'a² = 16 (a = 4), b² = 9 (b = 3)',
      steps: [
        'Koordinat puncak terletak di (±a, 0) = (−4, 0) dan (4, 0).',
        'Hitung jarak fokus hiperbola: c = √(a² + b²) = √(16 + 9) = √25 = 5, sehingga fokus di (±5, 0).',
        'Eksentrisitas: e = c / a = 5 / 4 = 1,25 (> 1).',
        'Persamaan kedua garis asimtot: y = ±(b/a)x = ±(3/4)x.',
      ],
      answer: 'Puncak (±4, 0), Fokus (±5, 0), e = 1,25, dan asimtot y = ±(3/4)x',
    },
  },
  statistika: {
    deepNotes: [
      'Pemilihan ukuran pemusatan dan penyebaran bergantung pada simetri distribusi: untuk data miring (skewed) atau berpencilan ekstrem, pasangan Median dan Jangkauan Antarkuartil (IQR = Q₃ − Q₁) jauh lebih representatif daripada Rata-rata dan Simpangan Baku.',
      'Pada statistik sampel berjumlah kecil (n < 30), penyebut varians sampel memakai (n − 1) derajat kebebasan untuk koreksi Bessel agar penaksir tidak bias.',
    ],
    variables: [
      { sym: 'x̄', desc: 'Rata-rata aritmetika seluruh pengamatan' },
      { sym: 'Me, Q₁, Q₃', desc: 'Median dan kuartil bawah/atas pengurut posisi data' },
      { sym: 'σ / s', desc: 'Simpangan baku pengukur rata-rata jarak data dari mean' },
    ],
    applications: [
      'Evaluasi mutu kekuatan tekan beton, distribusi waktu siklus pabrik, dan skor hasil belajar.',
      'Deteksi anomali/pencilan (outlier) data sensor di luar batas Q₁ − 1,5·IQR hingga Q₃ + 1,5·IQR.',
    ],
    commonPitfall:
      'Menghitung median sebelum mengurutkan data dari terkecil ke terbesar.',
    secondExample: {
      problem:
        'Data hasil uji tarik 6 sampel kawat (dalam MPa) adalah 410, 420, 415, 425, 420, dan 430. Tentukan rata-rata, median, dan jangkauan (range) data tersebut.',
      given: 'Data n = 6: 410, 420, 415, 425, 420, 430',
      steps: [
        'Urutkan data: 410, 415, 420, 420, 425, 430.',
        'Hitung rata-rata: x̄ = (410 + 415 + 420 + 420 + 425 + 430) / 6 = 2.520 / 6 = 420 MPa.',
        'Karena n = 6 genap, median adalah rata-rata data ke-3 dan ke-4: Me = (420 + 420)/2 = 420 MPa.',
        'Jangkauan Range = maks − min = 430 − 410 = 20 MPa.',
      ],
      answer: 'Rata-rata = 420 MPa, Median = 420 MPa, dan Jangkauan = 20 MPa',
    },
  },
  peluang: {
    deepNotes: [
      'Distribusi Binomial B(n, p) mengasumsikan empat syarat Bernoulli: jumlah percobaan n tetap, hanya ada 2 hasil (sukses/gagal), peluang sukses p konstan, dan setiap percobaan saling independen.',
      'Peluang komplemen P(minimal 1 sukses) = 1 − P(0 sukses) = 1 − (1 − p)ⁿ sering jauh lebih ringkas dihitung daripada menjumlahkan k = 1 hingga n.',
    ],
    variables: [
      { sym: 'n, k', desc: 'Banyaknya percobaan independen dan jumlah sukses target' },
      { sym: 'p', desc: 'Peluang sukses dalam satu kali percobaan (0 ≤ p ≤ 1)' },
      { sym: 'C(n, k)', desc: 'Koefisien kombinasi n! / [k!(n − k)!]' },
    ],
    applications: [
      'Inspeksi pengendalian mutu lot barang (acceptance sampling) untuk menentukan persentase cacat.',
      'Analisis keandalan komponen redundan paralel pada sistem teknik penerbangan.',
    ],
    commonPitfall:
      'Melupakan faktor kombinasi C(n, k) saat menghitung peluang tepat k sukses dalam urutan acak.',
    secondExample: {
      problem:
        'Sebuah sistem keamanan memiliki 3 sensor independen yang masing-masing memiliki peluang mendeteksi intrusi sebesar p = 0,80. Hitung peluang minimal 1 sensor berhasil mendeteksi intrusi.',
      given: 'n = 3 sensor, p = 0,80 (gagal 1 − p = 0,20)',
      steps: [
        'Gunakan aturan komplemen: P(minimal 1 terdeteksi) = 1 − P(ketiganya gagal, X = 0).',
        'P(X = 0) = C(3, 0) · (0,80)⁰ · (0,20)³ = 1 × 1 × 0,008 = 0,008.',
        'Maka P(X ≥ 1) = 1 − 0,008 = 0,992 (99,2%).',
      ],
      answer: 'Peluang sistem mendeteksi intrusi adalah 0,992 atau 99,2%',
    },
  },
  regresi: {
    deepNotes: [
      'Metode kuadrat terkecil (Ordinary Least Squares) menentukan gradien garis regresi m = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² dan perpotongan c = ȳ − m·x̄ sehingga jumlah kuadrat simpangan vertikal minimum.',
      'Koefisien korelasi Pearson r ∈ [−1, 1] mengukur kekuatan hubungan linier, sedangkan R² = r² menunjukkan proporsi variasi y yang mampu dijelaskan oleh model linier x. Korelasi tinggi tidak otomatis berarti sebab-akibat.',
    ],
    variables: [
      { sym: 'ŷ = mx + c', desc: 'Nilai prediksi variabel respons berdasarkan prediktor x' },
      { sym: 'r', desc: 'Koefisien korelasi Pearson arah & kekuatan linear' },
      { sym: 'R²', desc: 'Koefisien determinasi (kecocokan model, 0 ≤ R² ≤ 1)' },
    ],
    applications: [
      'Pemodelan hubungan biaya listrik bulanan terhadap volume jam produksi pabrik.',
      'Estimasi kurva kalibrasi instrumen spektrofotometer kimia dan uji kekuatan material.',
    ],
    commonPitfall:
      'Melakukan ekstrapolasi jauh di luar rentang data pengamatan di mana hubungan fisik mungkin tidak lagi linier.',
    secondExample: {
      problem:
        'Tiga titik data pengamatan gaya P (kN) dan defleksi δ (mm) berturut-turut adalah (1, 2), (2, 4), dan (3, 7). Tentukan persamaan garis regresi linier kuadrat terkecil ŷ = mx + c.',
      given: 'n = 3, x = [1, 2, 3], y = [2, 4, 7]',
      steps: [
        'Hitung rata-rata x̄ = (1+2+3)/3 = 2 dan ȳ = (2+4+7)/3 = 13/3 ≈ 4,333.',
        'Hitung Σ(x − x̄)² = (−1)² + 0² + 1² = 2 dan Σ(x − x̄)(y − ȳ) = (−1)(−7/3) + 0 + (1)(8/3) = 15/3 = 5.',
        'Gradien m = 5 / 2 = 2,5 dan intersep c = 13/3 − 2,5(2) = 4,333 − 5 = −0,667.',
      ],
      answer: 'Persamaan garis regresi adalah ŷ = 2,5x − 0,67',
    },
  },
  'distribusi-normal': {
    deepNotes: [
      'Fungsi kepadatan peluang Gauss membentuk kurva simetris berbentuk lonceng di sekitar mean μ, dengan titik belok tepat pada jarak μ ± σ. Total luas di bawah seluruh kurva selalu tepat bernilai 1.',
      'Transformasi Skor-Z (Z = (x − μ)/σ) memetakan setiap distribusi normal N(μ, σ²) menjadi distribusi normal baku N(0, 1) agar peluang kumulatif mudah dibandingkan dan dibaca pada tabel Z.',
    ],
    variables: [
      { sym: 'μ', desc: 'Nilai tengah / rata-rata pusat simetri kurva lonceng' },
      { sym: 'σ', desc: 'Simpangan baku penentu lebar penyebaran kurva' },
      { sym: 'Z', desc: 'Skor baku jarak terhadap rata-rata dalam satuan σ' },
    ],
    applications: [
      'Penentuan standar kendali mutu Six Sigma dan prediksi persentase produk cacat di luar toleransi.',
      'Analisis kesalahan pengukuran acak di laboratorium sains dan teknik.',
    ],
    commonPitfall:
      'Mengisi penyebut Z dengan varians σ² alih-alih simpangan baku σ = √(σ²).',
    secondExample: {
      problem:
        'Kuat tekan silinder beton terdistribusi normal dengan rata-rata μ = 32 MPa dan simpangan baku σ = 2,5 MPa. Hitung skor-Z untuk sampel berkekuatan 27 MPa dan tentukan persentase sampel di bawah 27 MPa (P(Z < −2) ≈ 2,28%).',
      given: 'μ = 32 MPa, σ = 2,5 MPa, x = 27 MPa',
      steps: [
        'Hitung skor baku Z = (x − μ) / σ = (27 − 32) / 2,5 = −5 / 2,5 = −2,00.',
        'Nilai x = 27 MPa berada tepat 2 simpangan baku di bawah rata-rata.',
        'Sesuai aturan empiris simetris 95,45% di [−2σ, +2σ], peluang ekor kiri P(Z < −2) = (100% − 95,45%)/2 ≈ 2,28%.',
      ],
      answer: 'Skor-Z = −2,00 dan sekitar 2,28% sampel beton memiliki kuat tekan di bawah 27 MPa',
    },
  },
  'segitiga-sinus-kosinus': {
    deepNotes: [
      'Aturan Kosinus dipakai ketika diketahui tiga sisi (SSS) atau dua sisi mengapit satu sudut (SAS), sedangkan Aturan Sinus efektif saat diketahui dua sudut dan satu sisi (AAS/ASA) atau dua sisi dan satu sudut hadap (SSA — waspadai kasus ambigu dua segitiga!).',
      'Luas segitiga sembarang dapat langsung dihitung tanpa mencari tinggi tegak lurus melalui L = ½ab sin C maupun rumus Heron L = √[s(s−a)(s−b)(s−c)] dengan s = (a+b+c)/2.',
    ],
    variables: [
      { sym: 'a, b, c', desc: 'Panjang ketiga sisi segitiga di hadapan sudut A, B, C' },
      { sym: 'A, B, C', desc: 'Besar sudut interior segitiga (A + B + C = 180°)' },
      { sym: 'R', desc: 'Jari-jari lingkaran luar yang melewati ketiga titik sudut' },
    ],
    applications: [
      'Survei topografi pemetaan lahan teknik sipil dan triangulasi jarak kapal/pesawat.',
      'Analisis gaya batang pada struktur rangka atap segitiga (truss) non-siku.',
    ],
    commonPitfall:
      'Tidak memeriksa kemungkinan sudut tumpul (180° − θ) pada kasus ambigu Aturan Sinus (SSA).',
    secondExample: {
      problem:
        'Sebuah segitiga survei lahan memiliki dua sisi b = 10 m, c = 12 m, dan sudut apit A = 60°. Hitung panjang sisi a dan luas segitiga tersebut.',
      given: 'b = 10 m, c = 12 m, A = 60° (cos 60° = 0,5; sin 60° = ½√3)',
      steps: [
        'Gunakan Aturan Kosinus: a² = b² + c² − 2bc cos A = 10² + 12² − 2(10)(12)(0,5).',
        'Hitung: a² = 100 + 144 − 120 = 124 ⇒ a = √124 = 2√31 ≈ 11,14 m.',
        'Hitung luas segitiga: L = ½ b c sin A = ½(10)(12)(½√3) = 30√3 ≈ 51,96 m².',
      ],
      answer: 'Panjang sisi a ≈ 11,14 m dan luas segitiga 30√3 m² (≈ 51,96 m²)',
    },
  },
  'deret-taylor': {
    deepNotes: [
      'Deret Taylor menghampiri perilaku lokal fungsi tak-polinomial di sekitar pusat x = a dengan menyamakan nilai fungsi, kemiringan, kecekungan, hingga turunan orde ke-n antara fungsi asli f(x) dan polinomial Pₙ(x).',
      'Kesalahan sisa (Remainder Lagrange) Rₙ(x) = f⁽ⁿ⁺¹⁾(ξ)(x−a)ⁿ⁺¹ / (n+1)! membatasi galat maksimum aproksimasi polinomial pada selang tertentu.',
    ],
    variables: [
      { sym: 'a', desc: 'Titik pusat ekspansi (a = 0 untuk Deret Maclaurin)' },
      { sym: 'n', desc: 'Derajat polinomial hampiran Taylor tertinggi' },
      { sym: 'f⁽ᵏ⁾(a)', desc: 'Nilai turunan ke-k fungsi yang dievaluasi di titik a' },
    ],
    applications: [
      'Komputasi nilai sin(x), cos(x), dan eˣ pada prosesor kalkulator maupun sistem tertanam (embedded).',
      'Linearisasi persamaan diferensial non-linear fisika (misal hampiran sudut kecil sin θ ≈ θ untuk bandul).',
    ],
    commonPitfall:
      'Menggunakan aproksimasi sudut kecil sin θ ≈ θ pada sudut dalam derajat alih-alih satuan radian.',
    secondExample: {
      problem:
        'Tuliskan Polinomial Maclaurin derajat 3 untuk fungsi f(x) = cos(x) + x, lalu gunakan untuk menghampiri nilai f(0,2).',
      given: 'f(x) = cos(x) + x, pusat a = 0, x = 0,2 rad',
      steps: [
        'Hitung turunan di x = 0: f(0) = 1; f′(x) = −sin(x) + 1 ⇒ f′(0) = 1.',
        'f″(x) = −cos(x) ⇒ f″(0) = −1; f‴(x) = sin(x) ⇒ f‴(0) = 0.',
        'Susun P₃(x) = 1 + 1·x − (1/2!)x² + 0·x³ = 1 + x − ½x².',
        'Hampiri f(0,2) ≈ 1 + 0,2 − 0,5(0,04) = 1,2 − 0,02 = 1,18 (bandingkan nilai eksak ≈ 1,18007).',
      ],
      answer: 'P₃(x) = 1 + x − 0,5x² dengan hampiran f(0,2) ≈ 1,1800',
    },
  },
  'benda-putar': {
    deepNotes: [
      'Pada Metode Cakram (Disk), irisan tegak lurus sumbu putar berbentuk lingkaran penuh dengan jari-jari luar R(x). Apabila ada lubang internal berjari-jari r(x), digunakan Metode Cincin (Washer) V = π∫(R² − r²)dx.',
      'Alternatifnya, Metode Kulit Tabung (Cylindrical Shells) V = 2π∫ x · h(x) dx memutar pias sejajar sumbu putar, sangat praktis saat fungsi y = f(x) diputar mengelilingi sumbu-y.',
    ],
    variables: [
      { sym: 'R(x)', desc: 'Jari-jari luar benda putar terhadap sumbu rotasi' },
      { sym: 'r(x)', desc: 'Jari-jari rongga dalam pada metode Cincin (Washer)' },
      { sym: 'V', desc: 'Volume bangun tiga dimensi hasil putaran penuh 360°' },
    ],
    applications: [
      'Perhitungan kapasitas volume tangki bahan bakar roket, nosel turbin, dan wadah industri.',
      'Penentuan massa dan momen inersia komponen mesin bubut berprofil kurva.',
    ],
    commonPitfall:
      'Mengkuadratkan selisih [R(x) − r(x)]² padahal rumus metode cincin yang benar adalah selisih kuadrat [R(x)² − r(x)²].',
    secondExample: {
      problem:
        'Daerah yang dibatasi kurva y = x² + 1, sumbu-x, garis x = 0, dan x = 1 diputar 360° mengelilingi sumbu-x. Hitung volume benda putar yang terbentuk.',
      given: 'R(x) = x² + 1, batas x ∈ [0, 1]',
      steps: [
        'Kuadratkan jari-jari cakram: [R(x)]² = (x² + 1)² = x⁴ + 2x² + 1.',
        'Integralkan: V = π ∫₀¹ (x⁴ + 2x² + 1) dx = π [x⁵/5 + 2x³/3 + x]₀¹.',
        'Evaluasi di x = 1: V = π (1/5 + 2/3 + 1) = π (3 + 10 + 15)/15 = (28/15)π satuan volume.',
      ],
      answer: 'Volume benda putar adalah (28/15)π satuan volume (≈ 5,864)',
    },
  },
  'medan-arah-ode': {
    deepNotes: [
      'Persamaan diferensial biasa orde satu dy/dx = f(x, y) sering tidak dapat diselesaikan secara analitik sederhana. Medan arah (slope field) menggambarkan geometri solusi langsung dari persamaan diferensial tanpa perlu mengintegralkannya terlebih dulu.',
      'Metode Runge-Kutta orde 4 (RK4) jauh lebih akurat dibanding Metode Euler karena mengambil rata-rata tertimbang gradien di awal, dua titik tengah, dan ujung langkah h.',
    ],
    variables: [
      { sym: 'dy/dx', desc: 'Kemiringan kurva solusi di titik (x, y) pada bidang fase' },
      { sym: 'h', desc: 'Ukuran langkah diskret Metode Euler numerik' },
      { sym: '(x₀, y₀)', desc: 'Syarat awal penentu satu kurva partikular tunggal' },
    ],
    applications: [
      'Model pertumbuhan populasi logistik dP/dt = kP(1 − P/K) dan penyebaran wabah SIR.',
      'Dinamika respon transien arus rangkaian RL/RC dan pengosongan tangki reaktor.',
    ],
    commonPitfall:
      'Menggunakan langkah h terlalu besar pada Metode Euler sehingga kurva solusi numerik melenceng jauh dari kurva eksak atau berosilasi tak stabil.',
    secondExample: {
      problem:
        'Diberikan persamaan diferensial dy/dx = 2x − y dengan kondisi awal y(0) = 1. Hitung hampiran nilai y(0,4) memakai 2 langkah Metode Euler (ukuran langkah h = 0,2).',
      given: 'f(x, y) = 2x − y, x₀ = 0, y₀ = 1, h = 0,2',
      steps: [
        'Langkah 1 (menuju x₁ = 0,2): kemiringan f(0, 1) = 2(0) − 1 = −1 ⇒ y₁ = 1 + 0,2(−1) = 0,80.',
        'Langkah 2 (menuju x₂ = 0,4): kemiringan f(0,2, 0,80) = 2(0,2) − 0,80 = −0,40.',
        'Hitung y₂ = 0,80 + 0,2(−0,40) = 0,80 − 0,08 = 0,72.',
      ],
      answer: 'Hampiran Metode Euler 2 langkah menghasilkan y(0,4) ≈ 0,72',
    },
  },
  'integral-substitusi-parsial': {
    deepNotes: [
      'Substitusi-u bekerja efektif jika bagian integran dapat ditulis sebagai f(g(x))·g′(x), lalu untuk integral tentu langsung ubah batas [a, b] menjadi [u(a), u(b)] agar tidak perlu substitusi balik.',
      'Pada Integrasi Parsial ∫ u dv = u·v − ∫ v du, urutan prioritas pemilihan u mengikuti akronim LIATE (Logaritma, Invers trig, Aljabar polinomial, Trigonometri, Eksponen) agar integral baru ∫ v du semakin sederhana.',
    ],
    variables: [
      { sym: 'u, du', desc: 'Variabel substitusi beserta diferensial turunannya g′(x) dx' },
      { sym: 'u, dv', desc: 'Faktor yang diturunkan (u) dan faktor yang diintegralkan (dv) pada parsial' },
      { sym: 'C', desc: 'Konstanta integrasi sembarang untuk integral tak tentu' },
    ],
    applications: [
      'Menghitung momen inersia, pusat massa kurva distribusi tak seragam, dan deret Fourier.',
      'Penyelesaian eksak transformasi Laplace dan fungsi peluang eksponensial.',
    ],
    commonPitfall:
      'Lupa mengubah batas integrasi a dan b saat memakai substitusi-u atau salah memilih faktor u dan dv sehingga integral parsial makin rumit.',
    secondExample: {
      problem: 'Gunakan teknik integrasi parsial untuk menentukan integral tentu ∫₁ᵉ ln(x) dx.',
      given: 'Integran ln(x) = 1 · ln(x), batas x ∈ [1, e]',
      steps: [
        'Sesuai prioritas LIATE (Logaritma terlebih dahulu), pilih u = ln(x) ⇒ du = (1/x) dx, dan dv = 1 dx ⇒ v = x.',
        'Terapkan ∫ u dv = u·v − ∫ v du: ∫ ln(x) dx = x ln(x) − ∫ x·(1/x) dx = x ln(x) − x.',
        'Evaluasi pada batas [1, e]: [e ln(e) − e] − [1 ln(1) − 1] = [e·1 − e] − [0 − 1] = 0 − (−1) = 1.',
      ],
      answer: 'Nilai integral tentu ∫₁ᵉ ln(x) dx = 1',
    },
  },
  'kurva-polar-parametrik': {
    deepNotes: [
      'Persamaan parametrik memisahkan koordinat x(t) dan y(t) sebagai fungsi waktu t, sehingga mampu menggambarkan lintasan berputar maupun berpotongan diri yang tidak lolos uji garis vertikal fungsi y = f(x).',
      'Di koordinat polar, luas daerah bukan dihitung dari persegi panjang Δx, melainkan penjumlahan juring lingkaran tipis ½ r(θ)² dθ yang terentang dari titik kutub O(0, 0).',
    ],
    variables: [
      { sym: '(r, θ)', desc: 'Jarak radial terhadap kutub asal dan sudut orientasi (rad)' },
      { sym: '(x(t), y(t))', desc: 'Posisi lintasan parametrik sebagai fungsi parameter t' },
      { sym: 'dy/dx', desc: 'Kemiringan garis singgung = (dy/dt)/(dx/dt)' },
    ],
    applications: [
      'Pola radiasi direktivitas mikrofon (kardioid) dan diagram antena nirkabel.',
      'Lintasan robotik, lengan cam mekanis, dan orbit lintasan ruang angkasa.',
    ],
    commonPitfall:
      'Mengintegralkan luas polar dengan rumus ∫ r(θ) dθ biasa tanpa faktor ½ dan kuadrat r².',
    secondExample: {
      problem:
        'Suatu kurva parametrik dinyatakan oleh x(t) = t² − 2t dan y(t) = t³ − 3t. Tentukan kemiringan garis singgung kurva dy/dx pada saat t = 2.',
      given: 'x(t) = t² − 2t, y(t) = t³ − 3t, evaluasi di t = 2',
      steps: [
        'Hitung turunan masing-masing terhadap t: dx/dt = 2t − 2 dan dy/dt = 3t² − 3.',
        'Evaluasi di t = 2: dx/dt = 2(2) − 2 = 2 dan dy/dt = 3(2²) − 3 = 9.',
        'Hitung kemiringan garis singgung: dy/dx = (dy/dt) / (dx/dt) = 9 / 2 = 4,5.',
      ],
      answer: 'Kemiringan garis singgung kurva parametrik pada t = 2 adalah 4,5 (9/2)',
    },
  },
};
