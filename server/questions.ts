export interface QuestionItem {
  id: string;
  topic: string;
  difficulty: 'dasar' | 'menengah' | 'tantangan';
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const QUESTIONS: QuestionItem[] = [
  // 1. linear
  {
    id: 'linear-1',
    topic: 'linear',
    difficulty: 'dasar',
    question: 'Gradien dari garis y = 3x − 5 adalah …',
    options: ['−5', '3', '5', '−3'],
    answer: 1,
    explanation: 'Pada bentuk eksplisit y = mx + c, koefisien x yaitu m = 3 adalah gradien garis.'
  },
  {
    id: 'linear-2',
    topic: 'linear',
    difficulty: 'dasar',
    question: 'Titik potong garis y = −2x + 6 dengan sumbu y adalah …',
    options: ['(3, 0)', '(0, −2)', '(0, 6)', '(6, 0)'],
    answer: 2,
    explanation: 'Titik potong sumbu y terjadi saat x = 0, sehingga y = −2(0) + 6 = 6, yaitu (0, 6).'
  },
  {
    id: 'linear-3',
    topic: 'linear',
    difficulty: 'menengah',
    question: 'Garis yang melalui (1, 2) dan (3, 8) memiliki gradien …',
    options: ['2', '3', '4', '6'],
    answer: 1,
    explanation: 'm = (y₂ − y₁)/(x₂ − x₁) = (8 − 2)/(3 − 1) = 6/2 = 3.'
  },
  {
    id: 'linear-4',
    topic: 'linear',
    difficulty: 'tantangan',
    question: 'Garis yang tegak lurus dengan y = 4x + 1 memiliki gradien …',
    options: ['4', '−4', '1/4', '−1/4'],
    answer: 3,
    explanation: 'Dua garis saling tegak lurus memenuhi m₁ · m₂ = −1, sehingga m₂ = −1/4.'
  },

  // 2. kuadrat
  {
    id: 'kuadrat-1',
    topic: 'kuadrat',
    difficulty: 'dasar',
    question: 'Grafik fungsi f(x) = −2x² + 4x + 1 terbuka ke …',
    options: ['atas', 'bawah', 'kanan', 'kiri'],
    answer: 1,
    explanation: 'Karena koefisien a = −2 < 0, parabola terbuka ke bawah.'
  },
  {
    id: 'kuadrat-2',
    topic: 'kuadrat',
    difficulty: 'menengah',
    question: 'Absis titik puncak parabola y = x² − 4x + 3 adalah …',
    options: ['−2', '2', '4', '1'],
    answer: 1,
    explanation: 'Sumbu simetri parabola berada di x = −b/(2a) = −(−4)/(2·1) = 2.'
  },
  {
    id: 'kuadrat-3',
    topic: 'kuadrat',
    difficulty: 'menengah',
    question: 'Nilai diskriminan D dari x² − 6x + 9 = 0 adalah …',
    options: ['0', '9', '36', '−9'],
    answer: 0,
    explanation: 'D = b² − 4ac = (−6)² − 4(1)(9) = 36 − 36 = 0, artinya parabola menyinggung sumbu x.'
  },
  {
    id: 'kuadrat-4',
    topic: 'kuadrat',
    difficulty: 'tantangan',
    question: 'Akar-akar persamaan x² − 5x + 6 = 0 adalah …',
    options: ['1 dan 6', '−2 dan −3', '2 dan 3', '−1 dan 6'],
    answer: 2,
    explanation: 'Faktorisasi x² − 5x + 6 = (x − 2)(x − 3) = 0 menghasilkan akar x = 2 dan x = 3.'
  },

  // 3. eksponen
  {
    id: 'eksponen-1',
    topic: 'eksponen',
    difficulty: 'dasar',
    question: 'Nilai ²log 8 adalah …',
    options: ['2', '3', '4', '8'],
    answer: 1,
    explanation: 'Karena 2³ = 8, maka ²log 8 = 3.'
  },
  {
    id: 'eksponen-2',
    topic: 'eksponen',
    difficulty: 'dasar',
    question: 'Grafik y = 3ˣ selalu melalui titik …',
    options: ['(1, 0)', '(0, 0)', '(0, 1)', '(3, 1)'],
    answer: 2,
    explanation: 'Untuk setiap basis a > 0, a⁰ = 1, sehingga grafik selalu melewati (0, 1).'
  },
  {
    id: 'eksponen-3',
    topic: 'eksponen',
    difficulty: 'menengah',
    question: 'Jika 3^(x + 1) = 27, maka nilai x adalah …',
    options: ['1', '2', '3', '4'],
    answer: 1,
    explanation: '27 = 3³, sehingga x + 1 = 3 dan x = 2.'
  },
  {
    id: 'eksponen-4',
    topic: 'eksponen',
    difficulty: 'tantangan',
    question: 'Nilai dari log(20) + log(5) adalah …',
    options: ['1', '2', '25', '100'],
    answer: 1,
    explanation: 'log(20) + log(5) = log(20 × 5) = log(100) = 2.'
  },

  // 4. trigonometri
  {
    id: 'trigonometri-1',
    topic: 'trigonometri',
    difficulty: 'dasar',
    question: 'Nilai sin 30° adalah …',
    options: ['0', '1/2', '√2/2', '√3/2'],
    answer: 1,
    explanation: 'Pada sudut istimewa 30°, sin 30° = 1/2.'
  },
  {
    id: 'trigonometri-2',
    topic: 'trigonometri',
    difficulty: 'dasar',
    question: 'Amplitudo dari fungsi y = 3 sin(2x) adalah …',
    options: ['2', '3', '6', 'π'],
    answer: 1,
    explanation: 'Pada y = A sin(Bx + C), amplitudo adalah |A| = 3.'
  },
  {
    id: 'trigonometri-3',
    topic: 'trigonometri',
    difficulty: 'menengah',
    question: 'Periode dari fungsi y = sin(4x) adalah …',
    options: ['π/2', 'π', '2π', '4π'],
    answer: 0,
    explanation: 'Periode T = 2π / |B| = 2π / 4 = π/2.'
  },
  {
    id: 'trigonometri-4',
    topic: 'trigonometri',
    difficulty: 'tantangan',
    question: 'Nilai sin²(45°) + cos²(45°) adalah …',
    options: ['0', '1/2', '1', '2'],
    answer: 2,
    explanation: 'Berdasarkan identitas dasar Pythagoras trigonometri, sin²θ + cos²θ = 1 untuk semua θ.'
  },

  // 5. komposisi
  {
    id: 'komposisi-1',
    topic: 'komposisi',
    difficulty: 'dasar',
    question: 'Jika f(x) = 2x + 1 dan g(x) = x², maka (f∘g)(2) = …',
    options: ['9', '25', '5', '8'],
    answer: 0,
    explanation: 'g(2) = 2² = 4, lalu f(4) = 2(4) + 1 = 9.'
  },
  {
    id: 'komposisi-2',
    topic: 'komposisi',
    difficulty: 'menengah',
    question: 'Jika f(x) = 2x + 1 dan g(x) = x², maka (g∘f)(2) = …',
    options: ['9', '25', '5', '16'],
    answer: 1,
    explanation: 'f(2) = 2(2) + 1 = 5, lalu g(5) = 5² = 25.'
  },
  {
    id: 'komposisi-3',
    topic: 'komposisi',
    difficulty: 'menengah',
    question: 'Invers dari f(x) = 3x − 6 adalah …',
    options: ['(x + 6)/3', '(x − 6)/3', '3x + 6', 'x/3 − 6'],
    answer: 0,
    explanation: 'Misal y = 3x − 6 → y + 6 = 3x → x = (y + 6)/3, sehingga f⁻¹(x) = (x + 6)/3.'
  },
  {
    id: 'komposisi-4',
    topic: 'komposisi',
    difficulty: 'tantangan',
    question: 'Grafik fungsi invers f⁻¹(x) merupakan pencerminan grafik f(x) terhadap garis …',
    options: ['x = 0', 'y = 0', 'y = x', 'y = −x'],
    answer: 2,
    explanation: 'Menukar koordinat (x, y) menjadi (y, x) identik dengan refleksi terhadap garis y = x.'
  },

  // 6. barisan
  {
    id: 'barisan-1',
    topic: 'barisan',
    difficulty: 'dasar',
    question: 'Suku ke-5 barisan aritmetika 2, 5, 8, 11, … adalah …',
    options: ['13', '14', '15', '17'],
    answer: 1,
    explanation: 'Beda b = 3 dan a = 2, maka U₅ = 2 + (5 − 1)·3 = 14.'
  },
  {
    id: 'barisan-2',
    topic: 'barisan',
    difficulty: 'dasar',
    question: 'Suku ke-4 barisan geometri 3, 6, 12, … adalah …',
    options: ['18', '24', '48', '21'],
    answer: 1,
    explanation: 'Rasio r = 2, sehingga U₄ = 3 · 2³ = 24.'
  },
  {
    id: 'barisan-3',
    topic: 'barisan',
    difficulty: 'menengah',
    question: 'Jumlah 4 suku pertama deret aritmetika dengan a = 1 dan b = 2 adalah …',
    options: ['12', '14', '16', '20'],
    answer: 2,
    explanation: 'S₄ = 4/2 · (2(1) + (4 − 1)·2) = 2 · (2 + 6) = 16.'
  },
  {
    id: 'barisan-4',
    topic: 'barisan',
    difficulty: 'tantangan',
    question: 'Jumlah deret geometri tak hingga 8 + 4 + 2 + 1 + … adalah …',
    options: ['15', '16', '24', '∞'],
    answer: 1,
    explanation: 'a = 8, r = 1/2 (< 1), maka S∞ = a / (1 − r) = 8 / (1 − 1/2) = 16.'
  },

  // 7. spldv
  {
    id: 'spldv-1',
    topic: 'spldv',
    difficulty: 'dasar',
    question: 'Penyelesaian dari x + y = 5 dan x − y = 1 adalah …',
    options: ['(2, 3)', '(3, 2)', '(4, 1)', '(1, 4)'],
    answer: 1,
    explanation: 'Jumlahkan kedua persamaan: 2x = 6 → x = 3, lalu y = 5 − 3 = 2.'
  },
  {
    id: 'spldv-2',
    topic: 'spldv',
    difficulty: 'dasar',
    question: 'Penyelesaian 2x + y = 7 dan x = 2 adalah y = …',
    options: ['3', '5', '2', '11'],
    answer: 0,
    explanation: 'Substitusi x = 2: 2(2) + y = 7 → 4 + y = 7 → y = 3.'
  },
  {
    id: 'spldv-3',
    topic: 'spldv',
    difficulty: 'menengah',
    question: 'Jika dua garis pada SPLDV sejajar dan tidak berimpit, banyak penyelesaiannya adalah …',
    options: ['1', '2', 'tak berhingga', '0 (tidak ada)'],
    answer: 3,
    explanation: 'Garis sejajar tidak pernah berpotongan, sehingga sistem tidak memiliki penyelesaian.'
  },
  {
    id: 'spldv-4',
    topic: 'spldv',
    difficulty: 'tantangan',
    question: 'Agar sistem 2x + 3y = 6 dan 4x + ky = 10 tidak memiliki penyelesaian, nilai k = …',
    options: ['3', '6', '−6', '12'],
    answer: 1,
    explanation: 'Garis sejajar memiliki rasio koefisien sama: 2/4 = 3/k → k = 6 (dan konstanta 6/12 ≠ 10).'
  },

  // 8. proglin
  {
    id: 'proglin-1',
    topic: 'proglin',
    difficulty: 'dasar',
    question: 'Apakah titik (2, 3) memenuhi pertidaksamaan x + y ≤ 6?',
    options: ['Ya', 'Tidak', 'Hanya jika x ≥ 3', 'Tidak dapat ditentukan'],
    answer: 0,
    explanation: '2 + 3 = 5 ≤ 6, sehingga titik (2, 3) memenuhi kendala tersebut.'
  },
  {
    id: 'proglin-2',
    topic: 'proglin',
    difficulty: 'dasar',
    question: 'Nilai optimum fungsi tujuan program linear selalu terletak di …',
    options: ['pusat daerah', 'titik pojok daerah penyelesaian', 'sumbu y', 'titik asal'],
    answer: 1,
    explanation: 'Berdasarkan teorema titik pojok, nilai ekstrem fungsi linear tercapai pada salah satu titik sudut daerah layak.'
  },
  {
    id: 'proglin-3',
    topic: 'proglin',
    difficulty: 'menengah',
    question: 'Maksimum Z = 3x + 2y pada titik pojok (0,0), (4,0), (0,5), (2,3) adalah …',
    options: ['12', '10', '13', '15'],
    answer: 0,
    explanation: 'Uji titik pojok: (0,0)→0, (4,0)→12, (0,5)→10, (2,3)→12. Nilai maksimumnya 12.'
  },
  {
    id: 'proglin-4',
    topic: 'proglin',
    difficulty: 'menengah',
    question: 'Daerah dengan kendala x ≥ 0 dan y ≥ 0 berada di kuadran …',
    options: ['I', 'II', 'III', 'IV'],
    answer: 0,
    explanation: 'Kuadran I memuat seluruh titik dengan absis x ≥ 0 dan ordinat y ≥ 0.'
  },

  // 9. limit
  {
    id: 'limit-1',
    topic: 'limit',
    difficulty: 'dasar',
    question: 'Nilai lim x→3 (2x + 1) adalah …',
    options: ['6', '7', '5', '3'],
    answer: 1,
    explanation: 'Fungsi polinomial kontinu di x = 3, sehingga substitusi langsung memberi 2(3) + 1 = 7.'
  },
  {
    id: 'limit-2',
    topic: 'limit',
    difficulty: 'menengah',
    question: 'Nilai lim x→2 (x² − 4)/(x − 2) adalah …',
    options: ['0', '2', '4', 'tidak ada'],
    answer: 2,
    explanation: 'Faktorkan pembilang: (x − 2)(x + 2)/(x − 2) = x + 2 untuk x ≠ 2, lalu substitusi x = 2 menghasilkan 4.'
  },
  {
    id: 'limit-3',
    topic: 'limit',
    difficulty: 'menengah',
    question: 'Nilai lim x→1 (x² − 1)/(x − 1) adalah …',
    options: ['0', '1', '2', 'tak terdefinisi'],
    answer: 2,
    explanation: '(x² − 1)/(x − 1) = x + 1 untuk x ≠ 1, sehingga nilainya mendekati 1 + 1 = 2.'
  },
  {
    id: 'limit-4',
    topic: 'limit',
    difficulty: 'tantangan',
    question: 'Nilai lim x→0 (sin x) / x adalah …',
    options: ['0', '1', '∞', 'tidak ada'],
    answer: 1,
    explanation: 'Limit trigonometri fundamental: saat x mendekati 0 dalam radian, sin x / x mendekati 1.'
  },

  // 10. turunan
  {
    id: 'turunan-1',
    topic: 'turunan',
    difficulty: 'dasar',
    question: 'Turunan pertama dari f(x) = x³ adalah …',
    options: ['x²', '3x', '3x²', 'x³/3'],
    answer: 2,
    explanation: 'Aturan pangkat d/dx(xⁿ) = n·xⁿ⁻¹ menghasilkan 3x².'
  },
  {
    id: 'turunan-2',
    topic: 'turunan',
    difficulty: 'menengah',
    question: 'Gradien garis singgung kurva y = x² di titik (2, 4) adalah …',
    options: ['2', '4', '8', '1'],
    answer: 1,
    explanation: 'y′ = 2x. Pada x = 2, gradiennya adalah y′(2) = 2(2) = 4.'
  },
  {
    id: 'turunan-3',
    topic: 'turunan',
    difficulty: 'menengah',
    question: 'Turunan dari f(x) = sin(2x) adalah …',
    options: ['cos(2x)', '2 cos(2x)', '−2 cos(2x)', '2 sin(2x)'],
    answer: 1,
    explanation: 'Dengan aturan rantai, d/dx[sin(2x)] = cos(2x) · 2 = 2 cos(2x).'
  },
  {
    id: 'turunan-4',
    topic: 'turunan',
    difficulty: 'tantangan',
    question: 'Jika f(x) = x³ − 3x, titik dengan garis singgung mendatar terjadi di x = …',
    options: ['0', '1 dan −1', '3', '−3'],
    answer: 1,
    explanation: 'Garis singgung mendatar berarti f′(x) = 3x² − 3 = 0 → x² = 1 → x = 1 dan x = −1.'
  },

  // 11. integral
  {
    id: 'integral-1',
    topic: 'integral',
    difficulty: 'dasar',
    question: 'Hasil dari ∫ 3x² dx adalah …',
    options: ['6x + C', 'x³ + C', '3x³ + C', 'x² + C'],
    answer: 1,
    explanation: '∫ 3x² dx = 3 · (x³/3) + C = x³ + C.'
  },
  {
    id: 'integral-2',
    topic: 'integral',
    difficulty: 'dasar',
    question: '∫ cos x dx = …',
    options: ['−sin x + C', 'sin x + C', 'cos x + C', 'tan x + C'],
    answer: 1,
    explanation: 'Karena turunan sin x adalah cos x, antiturunan cos x adalah sin x + C.'
  },
  {
    id: 'integral-3',
    topic: 'integral',
    difficulty: 'menengah',
    question: 'Nilai integral tentu ∫₀² x dx adalah …',
    options: ['1', '2', '4', '8'],
    answer: 1,
    explanation: '[x²/2]₀² = 2²/2 − 0 = 2 (luas segitiga dengan alas 2 dan tinggi 2).'
  },
  {
    id: 'integral-4',
    topic: 'integral',
    difficulty: 'tantangan',
    question: 'Luas daerah di bawah kurva y = x² dari x = 0 hingga x = 3 adalah …',
    options: ['3', '6', '9', '27'],
    answer: 2,
    explanation: '∫₀³ x² dx = [x³/3]₀³ = 27/3 = 9.'
  },

  // 12. maksmin
  {
    id: 'maksmin-1',
    topic: 'maksmin',
    difficulty: 'dasar',
    question: 'f(x) = x² − 6x + 5 mencapai minimum pada x = …',
    options: ['−3', '6', '3', '5'],
    answer: 2,
    explanation: 'f′(x) = 2x − 6 = 0 → x = 3. Karena f″(3) = 2 > 0, titik ini minimum.'
  },
  {
    id: 'maksmin-2',
    topic: 'maksmin',
    difficulty: 'menengah',
    question: 'Jika f″(a) < 0 di titik stasioner x = a, maka titik itu merupakan …',
    options: ['minimum lokal', 'maksimum lokal', 'titik belok', 'asimtot'],
    answer: 1,
    explanation: 'Turunan kedua negatif menandakan kurva cekung ke bawah, sehingga titik stasionernya adalah maksimum lokal.'
  },
  {
    id: 'maksmin-3',
    topic: 'maksmin',
    difficulty: 'menengah',
    question: 'Nilai maksimum f(x) = −x² + 4x adalah …',
    options: ['2', '4', '8', '0'],
    answer: 1,
    explanation: 'f′(x) = −2x + 4 = 0 → x = 2. Substitusi: f(2) = −4 + 8 = 4.'
  },
  {
    id: 'maksmin-4',
    topic: 'maksmin',
    difficulty: 'tantangan',
    question: 'Jumlah dua bilangan real adalah 20. Hasil kali maksimumnya adalah …',
    options: ['80', '96', '100', '120'],
    answer: 2,
    explanation: 'P(x) = x(20 − x) = 20x − x². P′(x) = 20 − 2x = 0 → x = 10, hasil kali 10 × 10 = 100.'
  },
  {
    id: 'maksmin-5',
    topic: 'maksmin',
    difficulty: 'menengah',
    question: 'Diketahui fungsi f(x) = x³ − 6x² − 15x + 20 pada selang tertutup 0 ≤ x ≤ 6. Nilai maksimum global dan minimum globalnya secara berturut-turut adalah …',
    options: ['20 (di x = 0) dan −70 (di x = 6)', '20 (di x = 0) dan −80 (di x = 5)', '−70 (di x = 6) dan −80 (di x = 5)', '28 (di x = −1) dan −80 (di x = 5)'],
    answer: 1,
    explanation: 'Titik stasioner f′(x) = 3x² − 12x − 15 = 0 memberi x = 5 ∈ [0, 6] (x = −1 di luar selang). Bandingkan kandidat: f(0) = 20, f(5) = −80, f(6) = −70. Jadi maksimum global 20 dan minimum global −80.'
  },
  {
    id: 'maksmin-6',
    topic: 'maksmin',
    difficulty: 'tantangan',
    question: 'Suatu lini stamping memiliki pendapatan R(x) = 150x dan biaya produksi C(x) = x² + 30x + 50 (dalam juta rupiah). Jumlah unit x optimal dan keuntungan maksimum K(x) yang diperoleh adalah …',
    options: ['x = 50 unit, K = 3.450 juta rupiah', 'x = 60 unit, K = 3.550 juta rupiah', 'x = 75 unit, K = 3.325 juta rupiah', 'x = 120 unit, K = 3.550 juta rupiah'],
    answer: 1,
    explanation: 'K(x) = R(x) − C(x) = −x² + 120x − 50. Turunan K′(x) = −2x + 120 = 0 ⇒ x = 60 unit (K″ = −2 < 0 maksimum). K(60) = −3.600 + 7.200 − 50 = 3.550 juta rupiah.'
  },

  // 13. matriks
  {
    id: 'matriks-1',
    topic: 'matriks',
    difficulty: 'dasar',
    question: 'Determinan matriks [[3, 1], [2, 4]] adalah …',
    options: ['10', '12', '14', '6'],
    answer: 0,
    explanation: 'det = ad − bc = 3(4) − 1(2) = 12 − 2 = 10.'
  },
  {
    id: 'matriks-2',
    topic: 'matriks',
    difficulty: 'dasar',
    question: 'Hasil 2·[[1, 3], [0, 2]] adalah …',
    options: ['[[2, 6], [0, 4]]', '[[3, 5], [2, 4]]', '[[2, 3], [0, 2]]', '[[1, 6], [0, 4]]'],
    answer: 0,
    explanation: 'Perkalian skalar mengalikan setiap elemen matriks dengan 2.'
  },
  {
    id: 'matriks-3',
    topic: 'matriks',
    difficulty: 'menengah',
    question: 'Matriks 2×2 tidak memiliki invers (singular) apabila determinannya …',
    options: ['1', '−1', '0', 'positif'],
    answer: 2,
    explanation: 'Rumus invers memakai faktor 1/det(A), sehingga jika det(A) = 0 invers tidak terdefinisi dan luas transformasinya 0.'
  },
  {
    id: 'matriks-4',
    topic: 'matriks',
    difficulty: 'tantangan',
    question: 'Jika determinan matriks transformasi adalah −3, luas jajar genjang bayangan persegi satuan adalah …',
    options: ['−3', '3', '9', '1/3'],
    answer: 1,
    explanation: 'Luas area bayangan adalah |det(A)| = |−3| = 3; tanda negatif berarti orientasi bidang terbalik.'
  },

  // 14. vektor
  {
    id: 'vektor-1',
    topic: 'vektor',
    difficulty: 'dasar',
    question: 'Panjang (magnitudo) vektor u = (3, 4) adalah …',
    options: ['7', '5', '12', '25'],
    answer: 1,
    explanation: '|u| = √(3² + 4²) = √(9 + 16) = √25 = 5.'
  },
  {
    id: 'vektor-2',
    topic: 'vektor',
    difficulty: 'dasar',
    question: 'Vektor satuan yang searah dengan (0, 5) adalah …',
    options: ['(0, 5)', '(0, 1)', '(1, 0)', '(0, 1/5)'],
    answer: 1,
    explanation: 'Panjang vektor = 5, sehingga vektor satuannya (0/5, 5/5) = (0, 1).'
  },
  {
    id: 'vektor-3',
    topic: 'vektor',
    difficulty: 'menengah',
    question: 'Hasil kali titik (dot product) dari u = (2, −1) dan v = (3, 6) adalah …',
    options: ['0', '6', '12', '−12'],
    answer: 0,
    explanation: 'u · v = 2(3) + (−1)(6) = 6 − 6 = 0, sehingga kedua vektor tegak lurus.'
  },
  {
    id: 'vektor-4',
    topic: 'vektor',
    difficulty: 'tantangan',
    question: 'Sudut antara vektor u = (1, 0) dan v = (1, 1) adalah …',
    options: ['30°', '45°', '60°', '90°'],
    answer: 1,
    explanation: 'cos θ = (u·v)/(|u||v|) = 1 / (1·√2) = √2/2, sehingga θ = 45°.'
  },

  // 15. lingkaran
  {
    id: 'lingkaran-1',
    topic: 'lingkaran',
    difficulty: 'dasar',
    question: 'Pusat lingkaran (x − 3)² + (y + 2)² = 16 adalah …',
    options: ['(−3, 2)', '(3, −2)', '(3, 2)', '(−3, −2)'],
    answer: 1,
    explanation: 'Bentuk baku (x − p)² + (y − q)² = r² memberi pusat (p, q) = (3, −2).'
  },
  {
    id: 'lingkaran-2',
    topic: 'lingkaran',
    difficulty: 'dasar',
    question: 'Jari-jari lingkaran x² + y² = 25 adalah …',
    options: ['25', '5', '12,5', '√5'],
    answer: 1,
    explanation: 'r² = 25, maka jari-jari r = √25 = 5.'
  },
  {
    id: 'lingkaran-3',
    topic: 'lingkaran',
    difficulty: 'menengah',
    question: 'Luas lingkaran berjari-jari 7 cm (gunakan π ≈ 22/7) adalah …',
    options: ['44 cm²', '154 cm²', '49 cm²', '22 cm²'],
    answer: 1,
    explanation: 'L = πr² = (22/7) × 7 × 7 = 154 cm².'
  },
  {
    id: 'lingkaran-4',
    topic: 'lingkaran',
    difficulty: 'tantangan',
    question: 'Kedudukan titik (3, 4) terhadap lingkaran x² + y² = 25 adalah …',
    options: ['di dalam lingkaran', 'tepat pada lingkaran', 'di luar lingkaran', 'di pusat'],
    answer: 1,
    explanation: '3² + 4² = 9 + 16 = 25 = r², artinya titik berada tepat pada keliling lingkaran.'
  },

  // 16. transformasi
  {
    id: 'transformasi-1',
    topic: 'transformasi',
    difficulty: 'dasar',
    question: 'Bayangan titik (2, 3) oleh translasi T = (1, −4) adalah …',
    options: ['(3, −1)', '(1, 7)', '(3, 7)', '(−1, 1)'],
    answer: 0,
    explanation: 'Translasi menjumlahkan komponen: (2 + 1, 3 + (−4)) = (3, −1).'
  },
  {
    id: 'transformasi-2',
    topic: 'transformasi',
    difficulty: 'dasar',
    question: 'Refleksi titik (4, −5) terhadap sumbu x menghasilkan …',
    options: ['(−4, −5)', '(4, 5)', '(−4, 5)', '(−5, 4)'],
    answer: 1,
    explanation: 'Refleksi terhadap sumbu x mengubah tanda ordinat: (x, y) → (x, −y), sehingga menjadi (4, 5).'
  },
  {
    id: 'transformasi-3',
    topic: 'transformasi',
    difficulty: 'menengah',
    question: 'Rotasi 90° berlawanan arah jarum jam dari titik (1, 0) terhadap pusat O(0, 0) adalah …',
    options: ['(0, 1)', '(0, −1)', '(−1, 0)', '(1, 1)'],
    answer: 0,
    explanation: 'Aturan rotasi +90° terhadap O: (x, y) → (−y, x), sehingga (1, 0) → (0, 1).'
  },
  {
    id: 'transformasi-4',
    topic: 'transformasi',
    difficulty: 'tantangan',
    question: 'Dilatasi [O, −2] pada titik (3, −1) menghasilkan bayangan …',
    options: ['(6, −2)', '(−6, 2)', '(1, −3)', '(−1.5, 0.5)'],
    answer: 1,
    explanation: 'Dilatasi pusat O faktor k mengalikan setiap koordinat dengan k: (−2·3, −2·(−1)) = (−6, 2).'
  },

  // 17. kerucut (NEW)
  {
    id: 'kerucut-1',
    topic: 'kerucut',
    difficulty: 'dasar',
    question: 'Persamaan x²/25 + y²/9 = 1 membentuk grafik berupa …',
    options: ['lingkaran', 'elips horizontal', 'hiperbola', 'parabola'],
    answer: 1,
    explanation: 'Karena kedua suku kuadrat bertanda positif dan a² = 25 > b² = 9, grafik berbentuk elips mendatar.'
  },
  {
    id: 'kerucut-2',
    topic: 'kerucut',
    difficulty: 'menengah',
    question: 'Jarak fokus c dari pusat pada elips x²/25 + y²/9 = 1 adalah …',
    options: ['3', '4', '5', '16'],
    answer: 1,
    explanation: 'Pada elips, c² = a² − b² = 25 − 9 = 16, sehingga c = 4.'
  },
  {
    id: 'kerucut-3',
    topic: 'kerucut',
    difficulty: 'menengah',
    question: 'Persamaan asimtot hiperbola x²/4 − y²/9 = 1 adalah …',
    options: ['y = ±(2/3)x', 'y = ±(3/2)x', 'y = ±(4/9)x', 'y = ±x'],
    answer: 1,
    explanation: 'Asimtot hiperbola x²/a² − y²/b² = 1 adalah y = ±(b/a)x = ±(3/2)x.'
  },
  {
    id: 'kerucut-4',
    topic: 'kerucut',
    difficulty: 'tantangan',
    question: 'Nilai eksentrisitas e untuk setiap elips (bukan lingkaran) selalu memenuhi …',
    options: ['e = 0', '0 < e < 1', 'e = 1', 'e > 1'],
    answer: 1,
    explanation: 'Eksentrisitas e = c/a; pada elips 0 < c < a sehingga 0 < e < 1 (sedangkan e = 0 untuk lingkaran dan e > 1 untuk hiperbola).'
  },

  // 18. statistika
  {
    id: 'statistika-1',
    topic: 'statistika',
    difficulty: 'dasar',
    question: 'Rata-rata dari data 4, 6, 8, 10 adalah …',
    options: ['6', '7', '8', '28'],
    answer: 1,
    explanation: 'x̄ = (4 + 6 + 8 + 10) / 4 = 28 / 4 = 7.'
  },
  {
    id: 'statistika-2',
    topic: 'statistika',
    difficulty: 'dasar',
    question: 'Median dari data 3, 9, 5, 7, 11 adalah …',
    options: ['5', '7', '9', '3'],
    answer: 1,
    explanation: 'Setelah diurutkan menjadi 3, 5, 7, 9, 11, nilai tengahnya adalah 7.'
  },
  {
    id: 'statistika-3',
    topic: 'statistika',
    difficulty: 'menengah',
    question: 'Jangkauan (range) dari data 12, 5, 9, 20 adalah …',
    options: ['8', '15', '20', '11'],
    answer: 1,
    explanation: 'Jangkauan = nilai maksimum − nilai minimum = 20 − 5 = 15.'
  },
  {
    id: 'statistika-4',
    topic: 'statistika',
    difficulty: 'tantangan',
    question: 'Jika setiap nilai pada suatu dataset ditambah 5, maka simpangan bakunya …',
    options: ['bertambah 5', 'berkurang 5', 'tetap sama', 'menjadi 5 kali lipat'],
    answer: 2,
    explanation: 'Menggeser seluruh data sebesar konstanta tidak mengubah jarak antar data, sehingga simpangan baku tetap sama.'
  },

  // 19. peluang
  {
    id: 'peluang-1',
    topic: 'peluang',
    difficulty: 'dasar',
    question: 'Peluang muncul mata dadu genap pada satu kali pelemparan dadu bersisi enam adalah …',
    options: ['1/6', '1/3', '1/2', '2/3'],
    answer: 2,
    explanation: 'Mata dadu genap ada 3 ({2, 4, 6}) dari 6 kemungkinan: 3/6 = 1/2.'
  },
  {
    id: 'peluang-2',
    topic: 'peluang',
    difficulty: 'menengah',
    question: 'Banyak cara memilih 2 siswa dari 5 kandidat tanpa memperhatikan urutan adalah …',
    options: ['10', '20', '25', '5'],
    answer: 0,
    explanation: 'Kombinasi C(5, 2) = 5! / (2! · 3!) = (5 × 4) / 2 = 10.'
  },
  {
    id: 'peluang-3',
    topic: 'peluang',
    difficulty: 'menengah',
    question: 'Pada distribusi binomial dengan n = 10 dan p = 0,4, nilai harapannya (E[X]) adalah …',
    options: ['2,4', '4', '6', '0,4'],
    answer: 1,
    explanation: 'Nilai harapan distribusi binomial adalah μ = n · p = 10 × 0,4 = 4.'
  },
  {
    id: 'peluang-4',
    topic: 'peluang',
    difficulty: 'tantangan',
    question: 'Peluang muncul tepat 2 gambar saat melempar 3 koin seimbang adalah …',
    options: ['1/8', '2/8', '3/8', '4/8'],
    answer: 2,
    explanation: 'C(3, 2) · (0,5)² · (0,5)¹ = 3 · 1/8 = 3/8.'
  },

  // 20. regresi (NEW)
  {
    id: 'regresi-1',
    topic: 'regresi',
    difficulty: 'dasar',
    question: 'Jika koefisien korelasi Pearson r = −0,95, maka hubungan kedua variabel bersifat …',
    options: ['positif sangat kuat', 'negatif sangat kuat', 'tidak berkorelasi', 'konstan'],
    answer: 1,
    explanation: 'Nilai r mendekati −1 menunjukkan hubungan linear negatif yang sangat kuat (x naik, y turun).'
  },
  {
    id: 'regresi-2',
    topic: 'regresi',
    difficulty: 'menengah',
    question: 'Jika r = 0,8, maka koefisien determinasi R² bernilai …',
    options: ['0,40', '0,64', '0,80', '1,60'],
    answer: 1,
    explanation: 'Koefisien determinasi R² = r² = (0,8)² = 0,64 (64% variasi y dijelaskan oleh x).'
  },
  {
    id: 'regresi-3',
    topic: 'regresi',
    difficulty: 'menengah',
    question: 'Pada metode kuadrat terkecil (least squares), garis regresi meminimalkan …',
    options: ['jumlah nilai y', 'jumlah kuadrat residual (y − ŷ)²', 'jumlah nilai x', 'selisih maksimum'],
    answer: 1,
    explanation: 'Regresi linear kuadrat terkecil mencari garis yang meminimalkan total kuadrat jarak vertikal titik ke garis.'
  },
  {
    id: 'regresi-4',
    topic: 'regresi',
    difficulty: 'tantangan',
    question: 'Garis regresi linear selalu melewati titik pusat data yaitu …',
    options: ['(0, 0)', '(1, 1)', '(x̄, ȳ)', '(median x, median y)'],
    answer: 2,
    explanation: 'Karena c = ȳ − m·x̄, substitusi x = x̄ selalu menghasilkan ŷ = ȳ.'
  },

  // 21. gerak-parabola (Fisika)
  {
    id: 'gerak-parabola-1',
    topic: 'gerak-parabola',
    difficulty: 'dasar',
    question: 'Dalam ruang vakum tanpa hambatan udara, sudut elevasi yang menghasilkan jangkauan horizontal maksimum pada tanah datar adalah …',
    options: ['30°', '45°', '60°', '90°'],
    answer: 1,
    explanation: 'Jangkauan proyektil R = v₀² sin(2θ) / g mencapai maksimum ketika sin(2θ) = 1, yaitu 2θ = 90° atau θ = 45°.'
  },
  {
    id: 'gerak-parabola-2',
    topic: 'gerak-parabola',
    difficulty: 'menengah',
    question: 'Ketika hambatan udara (drag) ikut bekerja pada peluru yang ditembakkan, dampak langsungnya terhadap lintasan adalah …',
    options: ['jangkauan memendek dan lintasan tidak lagi simetris', 'tinggi maksimum menjadi tak hingga', 'kecepatan horizontal terus bertambah', 'gravitasi berubah menjadi nol'],
    answer: 0,
    explanation: 'Gaya drag selalu berlawanan arah dengan vektor kecepatan sehingga mengikis energi kinetik, memperpendek jangkauan, dan membuat bagian turun lebih curam.'
  },

  // 22. osilasi-pegas (Fisika)
  {
    id: 'osilasi-pegas-1',
    topic: 'osilasi-pegas',
    difficulty: 'dasar',
    question: 'Jika massa m = 2 kg digantung pada pegas dengan konstanta k = 18 N/m, frekuensi sudut alami ωₙ bernilai …',
    options: ['2 rad/s', '3 rad/s', '6 rad/s', '9 rad/s'],
    answer: 1,
    explanation: 'ωₙ = √(k / m) = √(18 / 2) = √9 = 3 rad/s.'
  },
  {
    id: 'osilasi-pegas-2',
    topic: 'osilasi-pegas',
    difficulty: 'menengah',
    question: 'Kondisi sistem pegas-peredam yang kembali ke posisi setimbang paling cepat tanpa berosilasi melewati titik nol disebut …',
    options: ['underdamped (ζ < 1)', 'redaman kritis (ζ = 1)', 'resonansi (ζ = 0)', 'tak stabil'],
    answer: 1,
    explanation: 'Pada redaman kritis (ζ = 1), koefisien redaman tepat c = 2√(mk) sehingga peluruhan paling cepat tanpa overshoot.'
  },

  // 23. termodinamika (Fisika)
  {
    id: 'termodinamika-1',
    topic: 'termodinamika',
    difficulty: 'dasar',
    question: 'Pada proses ekspansi isotermal gas ideal (suhu konstan), perubahan energi dalam gas ΔU bernilai …',
    options: ['selalu positif', 'sama dengan nol', 'negatif dua kali usaha', 'tak terhingga'],
    answer: 1,
    explanation: 'Energi dalam gas ideal hanya bergantung pada suhu (ΔU = nCvΔT). Karena suhu tetap (ΔT = 0), maka ΔU = 0 dan Q = W.'
  },
  {
    id: 'termodinamika-2',
    topic: 'termodinamika',
    difficulty: 'menengah',
    question: 'Pada grafik P–V dari volume awal V₁ ke V₂ yang sama, kurva ekspansi adiabatik berada … dibanding kurva isotermal.',
    options: ['lebih tinggi dan lebih datar', 'lebih rendah dan turun lebih curam', 'berimpit tepat sama', 'vertikal lurus'],
    answer: 1,
    explanation: 'Karena tidak ada kalor masuk (Q = 0), suhu gas turun saat berekspansi sehingga tekanan P ∝ V^(−γ) turun lebih curam daripada isotermal P ∝ V⁻¹.'
  },

  // 24. titrasi-asam-basa (Kimia)
  {
    id: 'titrasi-asam-basa-1',
    topic: 'titrasi-asam-basa',
    difficulty: 'dasar',
    question: 'Jika 25 mL larutan HCl 0,1 M tepat dititrasi dengan larutan NaOH 0,1 M, titik ekuivalen tercapai pada volume NaOH …',
    options: ['12,5 mL', '25 mL', '50 mL', '100 mL'],
    answer: 1,
    explanation: 'Menggunakan stoikiometri M₁V₁ = M₂V₂: 0,1 × 25 = 0,1 × V₂, diperoleh V₂ = 25 mL pada pH = 7.'
  },
  {
    id: 'titrasi-asam-basa-2',
    topic: 'titrasi-asam-basa',
    difficulty: 'menengah',
    question: 'Saat menitrasi asam lemah (misal CH₃COOH, pKa = 4,76) dengan basa kuat NaOH, pH pada titik setengah ekuivalen bernilai …',
    options: ['7,00', '4,76 (sama dengan pKa)', '1,00', '9,52'],
    answer: 1,
    explanation: 'Pada setengah ekuivalen, [HA] = [A⁻] sehingga menurut persamaan Henderson–Hasselbalch: pH = pKa + log(1) = pKa = 4,76.'
  },

  // 25. kinetika-reaksi (Kimia)
  {
    id: 'kinetika-reaksi-1',
    topic: 'kinetika-reaksi',
    difficulty: 'dasar',
    question: 'Suatu reaksi orde satu memiliki konstanta laju k = 0,0693 s⁻¹. Waktu paruh (t₁/₂) reaksi tersebut adalah …',
    options: ['5 detik', '10 detik', '20 detik', '69,3 detik'],
    answer: 1,
    explanation: 'Untuk reaksi orde satu, t₁/₂ = ln(2) / k ≈ 0,693 / 0,0693 = 10 detik.'
  },
  {
    id: 'kinetika-reaksi-2',
    topic: 'kinetika-reaksi',
    difficulty: 'menengah',
    question: 'Menurut persamaan Arrhenius k = A·exp(−Eₐ/RT), menaikkan suhu T akan menyebabkan …',
    options: ['konstanta laju k turun', 'konstanta laju k meningkat eksponensial', 'energi aktivasi Eₐ menjadi nol', 'orde reaksi berubah menjadi nol'],
    answer: 1,
    explanation: 'Peningkatan T mengecilkan nilai mutlak eksponen negatif −Eₐ/(RT), sehingga exp(−Eₐ/RT) membesar dan mempercepat laju reaksi.'
  },

  // 26. siklus-otto (Teknik Mesin)
  {
    id: 'siklus-otto-1',
    topic: 'siklus-otto',
    difficulty: 'dasar',
    question: 'Dalam siklus Otto ideal dengan rasio kalor jenis udara γ = 1,4, jika rasio kompresi r diperbesar dari 8 menjadi 10, efisiensi termal mesin …',
    options: ['menurun drastis', 'tetap konstan', 'meningkat', 'menjadi nol'],
    answer: 2,
    explanation: 'η_Otto = 1 − r^(1−γ). Semakin tinggi rasio kompresi r, suku pengurang r^(−0,4) mengecil sehingga efisiensi termal meningkat.'
  },
  {
    id: 'siklus-otto-2',
    topic: 'siklus-otto',
    difficulty: 'menengah',
    question: 'Pada siklus Otto 4-langkah ideal, proses penambahan kalor dari pembakaran busi (langkah 2 → 3) dimodelkan terjadi pada …',
    options: ['tekanan konstan (isobarik)', 'volume konstan (isokorik)', 'suhu konstan (isotermal)', 'entropi konstan'],
    answer: 1,
    explanation: 'Pembakaran cepat di Titik Mati Atas (TMA) pada siklus Otto dimodelkan sebagai pemanasan pada volume konstan (isokorik).'
  },

  // 27. poros-torsi (Teknik Mesin)
  {
    id: 'poros-torsi-1',
    topic: 'poros-torsi',
    difficulty: 'dasar',
    question: 'Pada penampang poros lingkaran yang menerima torsi murni T, tegangan geser puntir τ mencapai nilai maksimum di …',
    options: ['tepat di pusat sumbu poros (r = 0)', 'permukaan terluar poros (r = r_maks)', 'setengah jari-jari', 'merata sama di seluruh titik'],
    answer: 1,
    explanation: 'Karena τ(r) = T·r / J berbanding lurus dengan jarak radial r, tegangan geser nol di pusat dan maksimum di tepi terluar.'
  },
  {
    id: 'poros-torsi-2',
    topic: 'poros-torsi',
    difficulty: 'tantangan',
    question: 'Poros berputar pada 1500 RPM (ω ≈ 157,1 rad/s) menyalurkan torsi 200 N·m. Daya mekanis yang ditransmisikan mendekati …',
    options: ['3,14 kW', '15,7 kW', '31,4 kW', '300 kW'],
    answer: 2,
    explanation: 'P = T · ω = 200 × (2π × 1500 / 60) ≈ 200 × 157,08 ≈ 31.416 W = 31,4 kW.'
  },

  // 28. analisis-balok (Teknik Sipil)
  {
    id: 'analisis-balok-1',
    topic: 'analisis-balok',
    difficulty: 'dasar',
    question: 'Untuk balok tumpuan sederhana (sendi-rol) dengan bentang L dan beban merata q sepanjang bentang, momen lentur maksimum di tengah bentang adalah …',
    options: ['qL / 2', 'qL² / 8', 'qL² / 2', 'qL² / 12'],
    answer: 1,
    explanation: 'Dengan reaksi R = qL/2, momen di tengah bentang x = L/2 adalah (qL/2)(L/2) − (q/2)(L/2)² = qL² / 8.'
  },
  {
    id: 'analisis-balok-2',
    topic: 'analisis-balok',
    difficulty: 'menengah',
    question: 'Hubungan kalkulus antara diagram Gaya Geser V(x) dan Momen Lentur M(x) pada balok adalah …',
    options: ['dM/dx = V(x), sehingga M ekstrem saat V = 0', 'M selalu sama dengan 0 saat V maksimum', 'V adalah turunan kedua dari q', 'tidak saling berhubungan'],
    answer: 0,
    explanation: 'Karena V(x) = dM/dx, titik tempat kurva gaya geser memotong nol merupakan titik stasioner momen lentur maksimum.'
  },

  // 29. tekanan-tanah (Teknik Sipil)
  {
    id: 'tekanan-tanah-1',
    topic: 'tekanan-tanah',
    difficulty: 'dasar',
    question: 'Pada Lingkaran Mohr tegangan dua dimensi dengan σ₁ = 200 kPa dan σ₃ = 80 kPa, tegangan geser maksimum τ_maks bernilai …',
    options: ['60 kPa', '120 kPa', '140 kPa', '280 kPa'],
    answer: 0,
    explanation: 'Jari-jari Lingkaran Mohr adalah τ_maks = (σ₁ − σ₃) / 2 = (200 − 80) / 2 = 60 kPa.'
  },
  {
    id: 'tekanan-tanah-2',
    topic: 'tekanan-tanah',
    difficulty: 'menengah',
    question: 'Untuk tanah pasir tak berkohesi dengan sudut geser dalam φ = 30°, koefisien tekanan tanah aktif Rankine K_a = tan²(45° − φ/2) adalah …',
    options: ['1/2 (0,50)', '1/3 (0,333)', '1,00', '3,00'],
    answer: 1,
    explanation: 'K_a = tan²(45° − 15°) = tan²(30°) = (1/√3)² = 1/3 ≈ 0,333.'
  },

  // 30. rangkaian-rlc (Teknik Elektro)
  {
    id: 'rangkaian-rlc-1',
    topic: 'rangkaian-rlc',
    difficulty: 'dasar',
    question: 'Pada rangkaian seri R-L-C dengan R = 30 Ω, X_L = 80 Ω, dan X_C = 40 Ω, impedansi total Z adalah …',
    options: ['50 Ω', '70 Ω', '150 Ω', '10 Ω'],
    answer: 0,
    explanation: 'Z = √[R² + (X_L − X_C)²] = √[30² + (80 − 40)²] = √(900 + 1600) = √2500 = 50 Ω.'
  },
  {
    id: 'rangkaian-rlc-2',
    topic: 'rangkaian-rlc',
    difficulty: 'menengah',
    question: 'Saat rangkaian seri RLC berada tepat pada frekuensi resonansi f₀ = 1/(2π√(LC)), kondisi yang terjadi adalah …',
    options: ['X_L = X_C, impedansi minimum Z = R, dan sudut fase φ = 0°', 'impedansi menjadi tak terhingga', 'arus rangkaian tepat nol', 'daya nyata menjadi nol'],
    answer: 0,
    explanation: 'Pada f = f₀, reaktansi induktif dan kapasitif saling meniadakan (X_L − X_C = 0), sehingga Z = R dan faktor daya cos φ = 1.'
  },

  // 31. transistor-opamp (Teknik Elektro)
  {
    id: 'transistor-opamp-1',
    topic: 'transistor-opamp',
    difficulty: 'dasar',
    question: 'Penguat Op-Amp Inverting memakai R_in = 2 kΩ dan R_f = 10 kΩ. Jika V_in = +1,5 V (catu ±15 V), tegangan keluaran V_out adalah …',
    options: ['+7,5 V', '−7,5 V', '−9,0 V', '+3,0 V'],
    answer: 1,
    explanation: 'Penguatan inverting A_v = −R_f / R_in = −10 / 2 = −5. Maka V_out = −5 × 1,5 V = −7,5 V (aman di dalam batas ±15 V).'
  },
  {
    id: 'transistor-opamp-2',
    topic: 'transistor-opamp',
    difficulty: 'menengah',
    question: 'Pada filter lolos rendah (Low-Pass Filter) RC, pada frekuensi sinyal sama dengan frekuensi potong f_c = 1/(2πRC), penguatan turun sebesar …',
    options: ['0 dB', '−3 dB (sekitar 0,707 dari amplitudo input)', '−20 dB', 'menjadi nol total'],
    answer: 1,
    explanation: 'Di f = f_c, magnitudo penguatan |H(jω)| = 1/√2 ≈ 0,707 atau 20 log₁₀(1/√2) ≈ −3,01 dB.'
  },

  // 32. reaktor-cstr (Teknik Kimia & Sistem)
  {
    id: 'reaktor-cstr-1',
    topic: 'reaktor-cstr',
    difficulty: 'dasar',
    question: 'Dalam kendali proses PID pada reaktor kimia, komponen mana yang bertugas khusus menghilangkan galat tunak (steady-state error)?',
    options: ['Proporsional (P) saja', 'Integral (I)', 'Derivatif (D)', 'Gangguan eksternal'],
    answer: 1,
    explanation: 'Aksi Integral (Ki ∫e dt) terus mengakumulasi sisa selisih error hingga suhu atau konsentrasi tepat menyentuh setpoint.'
  },
  {
    id: 'reaktor-cstr-2',
    topic: 'reaktor-cstr',
    difficulty: 'menengah',
    question: 'Jika respons suhu reaktor berosilasi terlalu liar dengan overshoot tinggi akibat Kp terlalu besar, aksi penalaan PID yang tepat adalah …',
    options: ['menaikkan Ki setinggi mungkin', 'menambah aksi Derivatif (Kd) atau menurunkan Kp', 'mematikan umpan balik', 'menggandakan gangguan beban'],
    answer: 1,
    explanation: 'Suku Derivatif (Kd de/dt) membaca laju perubahan error dan bekerja seperti peredam untuk menekan overshoot serta osilasi.'
  },

  // 33. nilai-mutlak (Aljabar)
  {
    id: 'nilai-mutlak-1',
    topic: 'nilai-mutlak',
    difficulty: 'dasar',
    question: 'Himpunan penyelesaian dari pertidaksamaan |x − 3| ≤ 2 adalah …',
    options: ['1 ≤ x ≤ 5', 'x ≤ 1 atau x ≥ 5', '−2 ≤ x ≤ 2', '−5 ≤ x ≤ −1'],
    answer: 0,
    explanation: '|x − 3| ≤ 2 berarti −2 ≤ x − 3 ≤ 2. Tambah semua ruas dengan 3 sehingga diperoleh 1 ≤ x ≤ 5.'
  },
  {
    id: 'nilai-mutlak-2',
    topic: 'nilai-mutlak',
    difficulty: 'menengah',
    question: 'Titik sudut (puncak V) dari grafik fungsi f(x) = −2|x + 4| + 5 berada di koordinat …',
    options: ['(4, 5)', '(−4, 5)', '(−4, −5)', '(2, 5)'],
    answer: 1,
    explanation: 'Pada bentuk f(x) = a|x − h| + k, nilai mutlak nol saat x + 4 = 0 (x = −4) dan f(−4) = 5, sehingga titik sudutnya (−4, 5).'
  },

  // 34. deret-taylor (Kalkulus)
  {
    id: 'deret-taylor-1',
    topic: 'deret-taylor',
    difficulty: 'dasar',
    question: 'Polinomial Maclaurin derajat 3 untuk f(x) = sin x di sekitar x = 0 adalah …',
    options: ['1 − x²/2', 'x − x³/6', '1 + x + x²/2 + x³/6', 'x + x³/3'],
    answer: 1,
    explanation: 'Deret Maclaurin sin x = x − x³/3! + x⁵/5! − …, sehingga hingga derajat 3 diperoleh x − x³/6.'
  },
  {
    id: 'deret-taylor-2',
    topic: 'deret-taylor',
    difficulty: 'menengah',
    question: 'Suku kuadrat (pangkat x²) dalam ekspansi deret Maclaurin untuk eˣ adalah …',
    options: ['x²', 'x² / 2', 'x² / 3', '−x² / 2'],
    answer: 1,
    explanation: 'Karena f″(0) = e⁰ = 1, koefisien suku x² adalah f″(0)/2! = 1/2, sehingga sukunya x²/2.'
  },

  // 35. segitiga-sinus-kosinus (Geometri)
  {
    id: 'segitiga-sinus-kosinus-1',
    topic: 'segitiga-sinus-kosinus',
    difficulty: 'dasar',
    question: 'Pada segitiga ABC dengan sisi b = 6 cm, c = 8 cm, dan sudut apit A = 60°, panjang sisi a berdasarkan Aturan Kosinus adalah …',
    options: ['√52 cm (≈ 7,21 cm)', '10 cm', '√148 cm', '14 cm'],
    answer: 0,
    explanation: 'a² = b² + c² − 2bc cos A = 36 + 64 − 2(6)(8)(0,5) = 100 − 48 = 52, sehingga a = √52 cm.'
  },
  {
    id: 'segitiga-sinus-kosinus-2',
    topic: 'segitiga-sinus-kosinus',
    difficulty: 'menengah',
    question: 'Jika dalam segitiga ABC diketahui sisi a = 10 cm berhadapan dengan sudut A = 30°, jari-jari lingkaran luar R bernilai …',
    options: ['5 cm', '10 cm', '20 cm', '5√3 cm'],
    answer: 1,
    explanation: 'Dari Aturan Sinus a / sin A = 2R: 10 / sin 30° = 10 / 0,5 = 20 = 2R, maka R = 10 cm.'
  },

  // 36. distribusi-normal (Data & Peluang)
  {
    id: 'distribusi-normal-1',
    topic: 'distribusi-normal',
    difficulty: 'dasar',
    question: 'Nilai ujian berdistribusi normal dengan rata-rata μ = 70 dan simpangan baku σ = 8. Skor baku Z untuk nilai x = 86 adalah …',
    options: ['+1,0', '+1,5', '+2,0', '−2,0'],
    answer: 2,
    explanation: 'Z = (x − μ) / σ = (86 − 70) / 8 = 16 / 8 = +2,0.'
  },
  {
    id: 'distribusi-normal-2',
    topic: 'distribusi-normal',
    difficulty: 'menengah',
    question: 'Berdasarkan aturan empiris distribusi normal, persentase data yang terletak pada selang μ − 2σ hingga μ + 2σ sekitar …',
    options: ['68,3%', '95,4%', '99,7%', '50,0%'],
    answer: 1,
    explanation: 'Aturan empiris kurva Gauss menyatakan ~68,3% berada dalam ±1σ, ~95,4% dalam ±2σ, dan ~99,7% dalam ±3σ.'
  },

  // 37. gelombang-optik (Fisika)
  {
    id: 'gelombang-optik-1',
    topic: 'gelombang-optik',
    difficulty: 'dasar',
    question: 'Pada percobaan interferensi celah ganda Young (Δy = λL/d), jika jarak layar L digandakan menjadi 2 kali semula sedangkan λ dan d tetap, jarak antar pita terang Δy menjadi …',
    options: ['setengahnya', 'tetap sama', '2 kali lebih lebar', '4 kali lebih lebar'],
    answer: 2,
    explanation: 'Karena Δy = λL/d berbanding lurus dengan jarak layar L, menggandakan L membuat jarak antar pita terang Δy ikut menjadi 2 kali semula.'
  },
  {
    id: 'gelombang-optik-2',
    topic: 'gelombang-optik',
    difficulty: 'menengah',
    question: 'Cahaya dengan λ = 600 nm melewati dua celah berjarak d = 0,3 mm menuju layar berjarak L = 1,5 m. Jarak antara dua pita terang berdekatan Δy adalah …',
    options: ['1,5 mm', '3,0 mm', '4,5 mm', '6,0 mm'],
    answer: 1,
    explanation: 'Δy = (600×10⁻⁹ m × 1,5 m) / (0,3×10⁻³ m) = 9×10⁻⁷ / 3×10⁻⁴ = 3×10⁻³ m = 3,0 mm.'
  },

  // 38. kesetimbangan-kimia (Kimia)
  {
    id: 'kesetimbangan-kimia-1',
    topic: 'kesetimbangan-kimia',
    difficulty: 'dasar',
    question: 'Pada sintesis amonia N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = −92,4 kJ), jika tekanan total reaktor dinaikkan pada suhu tetap, kesetimbangan akan bergeser ke …',
    options: ['kiri (menghasilkan N₂ dan H₂ lebih banyak)', 'kanan (menghasilkan lebih banyak NH₃)', 'tidak bergeser sama sekali', 'menghentikan reaksi maju'],
    answer: 1,
    explanation: 'Menurut Prinsip Le Chatelier, kenaikan tekanan menggeser kesetimbangan ke sisi dengan jumlah mol gas lebih kecil: 4 mol reaktan → 2 mol produk (kanan).'
  },
  {
    id: 'kesetimbangan-kimia-2',
    topic: 'kesetimbangan-kimia',
    difficulty: 'menengah',
    question: 'Karena reaksi Haber–Bosch bersifat eksotermis (ΔH < 0), menaikkan suhu operasi terlalu tinggi menyebabkan nilai konstanta kesetimbangan Kₚ …',
    options: ['meningkat drastis', 'menurun', 'tetap sama karena Kₚ tidak bergantung suhu', 'menjadi negatif'],
    answer: 1,
    explanation: 'Menurut persamaan Van’t Hoff untuk reaksi eksotermis (ΔH < 0), kenaikan suhu menurunkan nilai Kₚ sehingga hasil konversi kesetimbangan NH₃ berkurang.'
  },

  // 39. dinamika-fluida (Teknik Mesin)
  {
    id: 'dinamika-fluida-1',
    topic: 'dinamika-fluida',
    difficulty: 'dasar',
    question: 'Air mengalir melewati pipa menyempit di mana diameter bagian leher D₂ adalah setengah diameter pipa masuk D₁ (D₂ = ½D₁). Kecepatan aliran di leher v₂ dibanding v₁ menjadi …',
    options: ['2 kali v₁', '4 kali v₁', '½ kali v₁', '¼ kali v₁'],
    answer: 1,
    explanation: 'Dari kontinuitas A₁v₁ = A₂v₂ dengan A ∝ D², maka v₂ = v₁·(D₁/D₂)² = v₁·(2)² = 4v₁.'
  },
  {
    id: 'dinamika-fluida-2',
    topic: 'dinamika-fluida',
    difficulty: 'menengah',
    question: 'Di leher pipa Venturi tempat kecepatan fluida v₂ meningkat tajam, pembacaan tekanan statis P₂ dibandingkan tekanan hulu P₁ berdasarkan Persamaan Bernoulli adalah …',
    options: ['lebih tinggi dari P₁', 'lebih rendah dari P₁', 'tepat sama dengan P₁', 'selalu nol'],
    answer: 1,
    explanation: 'Karena P + ½ρv² konstan pada elevasi datar, peningkatan energi kinetik ½ρv₂² di leher mengonversi energi tekanan sehingga tekanan statis P₂ turun.'
  },

  // 40. beton-bertulang (Teknik Sipil)
  {
    id: 'beton-bertulang-1',
    topic: 'beton-bertulang',
    difficulty: 'dasar',
    question: 'Dalam standar SNI 2847 / ACI 318 untuk balok beton bertulang terkendali tarik (tension-controlled, εₜ ≥ 0,005), nilai faktor reduksi kekuatan lentur φ yang digunakan adalah …',
    options: ['0,65', '0,75', '0,90', '1,00'],
    answer: 2,
    explanation: 'Penampang balok daktail dengan regangan tarik baja εₜ ≥ 0,005 mendapat faktor reduksi φ = 0,90.'
  },
  {
    id: 'beton-bertulang-2',
    topic: 'beton-bertulang',
    difficulty: 'menengah',
    question: 'Mengapa desain balok beton bertulang dihindarkan dari kondisi over-reinforced (tulangan tarik berlebih hingga εₜ < ε_y)?',
    options: ['agar biaya baja meningkat', 'karena beton dapat hancur tekan secara getas (mendadak) sebelum baja meleleh', 'karena balok menjadi terlalu ringan', 'agar tinggi blok tekan a menjadi nol'],
    answer: 1,
    explanation: 'Jika baja belum leleh saat beton mencapai regangan hancur 0,003, balok runtuh tiba-tiba tanpa peringatan retak dan lendutan besar.'
  },

  // 41. konverter-buck-daya (Teknik Elektro)
  {
    id: 'konverter-buck-daya-1',
    topic: 'konverter-buck-daya',
    difficulty: 'dasar',
    question: 'Sebuah konverter Buck ideal disuplai tegangan DC V_in = 24 V dan dioperasikan dalam mode CCM dengan duty cycle D = 0,25. Tegangan keluaran V_out adalah …',
    options: ['6 V', '12 V', '18 V', '96 V'],
    answer: 0,
    explanation: 'Pada mode konduksi kontinu (CCM) ideal, V_out = D · V_in = 0,25 × 24 V = 6 V.'
  },
  {
    id: 'konverter-buck-daya-2',
    topic: 'konverter-buck-daya',
    difficulty: 'menengah',
    question: 'Untuk memperkecil riak arus induktor (ΔI_L) pada perancangan konverter Buck tanpa mengubah tegangan masukan dan keluaran, langkah yang paling efektif adalah …',
    options: ['memperkecil induktansi L hingga mendekati nol', 'memperbesar induktansi L atau menaikkan frekuensi switching f_sw', 'menurunkan beban sampai 0 Ω', 'menghilangkan dioda freewheeling'],
    answer: 1,
    explanation: 'Karena ΔI_L = V_out(1 − D) / (L · f_sw), memperbesar L atau menaikkan f_sw berbanding terbalik sehingga langsung menekan riak arus.'
  },

  // 42. penukar-kalor (Teknik Kimia & Sistem)
  {
    id: 'penukar-kalor-1',
    topic: 'penukar-kalor',
    difficulty: 'dasar',
    question: 'Untuk luas perpindahan panas A dan koefisien menyeluruh U yang sama, konfigurasi aliran penukar kalor mana yang umumnya memberikan ΔT_LMTD dan efektivitas tertinggi?',
    options: ['Aliran searah (Parallel-Flow)', 'Aliran berlawanan arah (Counter-Flow)', 'Aliran terhenti tanpa sirkulasi', 'Keduanya selalu identik'],
    answer: 1,
    explanation: 'Aliran Counter-Flow mempertahankan selisih temperatur relatif seragam sepanjang pipa dan memungkinkan T_c,out melampaui T_h,out.'
  },
  {
    id: 'penukar-kalor-2',
    topic: 'penukar-kalor',
    difficulty: 'menengah',
    question: 'Dalam penukar kalor, selisih temperatur ujung-ujungnya adalah ΔT₁ = 60 °C dan ΔT₂ = 20 °C. Beda suhu rata-rata logaritmik (ΔT_LMTD) bernilai sekitar …',
    options: ['36,4 °C', '40,0 °C', '45,0 °C', '30,0 °C'],
    answer: 0,
    explanation: 'ΔT_LMTD = (ΔT₁ − ΔT₂) / ln(ΔT₁ / ΔT₂) = (60 − 20) / ln(3) = 40 / 1,0986 ≈ 36,4 °C.'
  },

  // 43. benda-putar (Kalkulus)
  {
    id: 'benda-putar-1',
    topic: 'benda-putar',
    difficulty: 'dasar',
    question: 'Daerah di bawah kurva y = √x dari x = 0 hingga x = 4 diputar 360° mengelilingi sumbu-x. Volume benda putar yang terbentuk dengan Metode Cakram adalah …',
    options: ['4π satuan³', '8π satuan³', '16π satuan³', '2π satuan³'],
    answer: 1,
    explanation: 'V = π ∫₀⁴ (√x)² dx = π ∫₀⁴ x dx = π [x²/2]₀⁴ = π (16/2 − 0) = 8π satuan³.'
  },
  {
    id: 'benda-putar-2',
    topic: 'benda-putar',
    difficulty: 'menengah',
    question: 'Dalam Metode Cincin (Washer) untuk daerah antara kurva luar R(x) dan kurva dalam r(x) mengelilingi sumbu-x, integran yang benar adalah …',
    options: ['π · (R(x) − r(x))²', 'π · ([R(x)]² − [r(x)]²)', '2π · (R(x) − r(x))', 'π · (R(x) + r(x))'],
    answer: 1,
    explanation: 'Luas cincin adalah luas cakram luar dikurangi luas lubang dalam: πR² − πr² = π([R(x)]² − [r(x)]²).'
  },

  // 44. medan-arah-ode (Kalkulus)
  {
    id: 'medan-arah-ode-1',
    topic: 'medan-arah-ode',
    difficulty: 'dasar',
    question: 'Diberikan persamaan diferensial dy/dx = x − y. Pada titik kondisi awal (2, 5), kemiringan segmen medan arah di titik tersebut bernilai …',
    options: ['+3', '−3', '+7', '0'],
    answer: 1,
    explanation: 'Substitusi x = 2 dan y = 5 ke dy/dx = x − y menghasilkan 2 − 5 = −3.'
  },
  {
    id: 'medan-arah-ode-2',
    topic: 'medan-arah-ode',
    difficulty: 'menengah',
    question: 'Diketahui dy/dx = 2x dengan kondisi awal y(1) = 3. Menggunakan Metode Euler dengan ukuran langkah h = 0,5, nilai aproksimasi y(1,5) adalah …',
    options: ['3,5', '4,0', '4,5', '5,0'],
    answer: 1,
    explanation: 'y₁ = y₀ + h · f(x₀, y₀) = 3 + 0,5 × (2·1) = 3 + 1 = 4,0.'
  },

  // 45. hukum-newton-bidang (Fisika)
  {
    id: 'hukum-newton-bidang-1',
    topic: 'hukum-newton-bidang',
    difficulty: 'dasar',
    question: 'Sebuah balok bermassa m = 10 kg diletakkan di atas bidang miring licin bersudut 30° (g = 9,8 m/s²). Besar gaya normal N yang bekerja pada balok adalah sekitar …',
    options: ['49,0 N', '84,9 N', '98,0 N', '19,6 N'],
    answer: 1,
    explanation: 'N = m · g · cos 30° = 10 × 9,8 × (√3/2) ≈ 98 × 0,866 ≈ 84,9 N.'
  },
  {
    id: 'hukum-newton-bidang-2',
    topic: 'hukum-newton-bidang',
    difficulty: 'menengah',
    question: 'Pada bidang miring licin (tanpa gesekan) bersudut θ, percepatan balok yang meluncur turun akibat gravitasi saja memenuhi …',
    options: ['a = g cos θ', 'a = g sin θ', 'a = m·g sin θ', 'a = g tan θ'],
    answer: 1,
    explanation: 'Dari ΣF = m·a ⇒ m·g sin θ = m·a, massa m saling meniadakan sehingga a = g sin θ.'
  },

  // 46. tumbukan-momentum (Fisika)
  {
    id: 'tumbukan-momentum-1',
    topic: 'tumbukan-momentum',
    difficulty: 'dasar',
    question: 'Sebuah balok 2 kg bergerak dengan kecepatan 6 m/s menumbuk balok diam 4 kg secara tidak lenting sama sekali (e = 0, kedua balok menyatu). Kecepatan gabungan setelah tumbukan adalah …',
    options: ['1 m/s', '2 m/s', '3 m/s', '4 m/s'],
    answer: 1,
    explanation: 'Kekekalan momentum: m₁v₁ + 0 = (m₁ + m₂)v′ ⇒ 2(6) = (2 + 4)v′ ⇒ v′ = 12 / 6 = 2 m/s.'
  },
  {
    id: 'tumbukan-momentum-2',
    topic: 'tumbukan-momentum',
    difficulty: 'menengah',
    question: 'Besaran fisis apa yang selalu kekal pada segala jenis tumbukan (lenting sempurna maupun tidak lenting) dalam sistem terisolasi?',
    options: ['Energi kinetik total saja', 'Momentum linear total', 'Kecepatan masing-masing benda', 'Energi mekanik tanpa kalor'],
    answer: 1,
    explanation: 'Momentum linear total selalu kekal jika tidak ada gaya eksternal neto, sedangkan energi kinetik hanya kekal pada tumbukan lenting sempurna (e = 1).'
  },

  // 47. medan-listrik (Fisika)
  {
    id: 'medan-listrik-1',
    topic: 'medan-listrik',
    difficulty: 'dasar',
    question: 'Jika jarak antara dua muatan titik digandakan menjadi 2 kali semula (r′ = 2r), besar gaya elektrostatis Coulomb di antara keduanya menjadi …',
    options: ['2 kali semula', '½ kali semula', '¼ kali semula', '4 kali semula'],
    answer: 2,
    explanation: 'Hukum Coulomb F ∝ 1/r²: jika r menjadi 2r, maka F′ = F / 2² = ¼ F.'
  },
  {
    id: 'medan-listrik-2',
    topic: 'medan-listrik',
    difficulty: 'menengah',
    question: 'Dua muatan identik +q dan +q terpisah sejauh 2a. Besar kuat medan listrik resultan E tepat di titik tengah garis hubung kedua muatan adalah …',
    options: ['2 kq/a²', 'kq/a²', '0 (nol)', 'kq/(4a²)'],
    answer: 2,
    explanation: 'Di titik tengah, medan listrik dari kedua muatan positif sama besar tetapi berlawanan arah sehingga saling meniadakan (E_total = 0).'
  },

  // 48. gaya-lorentz (Fisika)
  {
    id: 'gaya-lorentz-1',
    topic: 'gaya-lorentz',
    difficulty: 'dasar',
    question: 'Partikel bermuatan q bergerak dengan kecepatan v sejajar penuh dengan arah medan magnet B (θ = 0°). Besar gaya magnetik Lorentz yang dialami partikel adalah …',
    options: ['q·v·B', '0 (nol)', 'q·v / B', 'B / (q·v)'],
    answer: 1,
    explanation: 'F_B = |q|·v·B sin θ. Karena θ = 0° (sin 0° = 0), partikel tidak mengalami gaya magnetik sama sekali.'
  },
  {
    id: 'gaya-lorentz-2',
    topic: 'gaya-lorentz',
    difficulty: 'menengah',
    question: 'Proton bergerak melingkar dalam medan magnet B dengan jari-jari lintasan R = mv/(qB). Jika kuat medan magnet B dinaikkan menjadi 2 kali lipat pada laju v tetap, jari-jari R menjadi …',
    options: ['2R', 'R/2', '4R', 'tetap R'],
    answer: 1,
    explanation: 'Karena R = mv/(qB) berbanding terbalik dengan B, menggandakan medan magnet B memperkecil jari-jari lintasan menjadi setengahnya (R/2).'
  },

  // 49. listrik-dinamis (Fisika)
  {
    id: 'listrik-dinamis-1',
    topic: 'listrik-dinamis',
    difficulty: 'dasar',
    question: 'Tiga resistor identik masing-masing 12 Ω dirangkai secara paralel dan dihubungkan ke sumber tegangan 12 V. Arus total yang keluar dari sumber adalah …',
    options: ['1 A', '3 A', '4 A', '0,33 A'],
    answer: 1,
    explanation: 'R_paralel = 12 Ω / 3 = 4 Ω. Menurut Hukum Ohm I = V / R_ek = 12 V / 4 Ω = 3 A.'
  },
  {
    id: 'listrik-dinamis-2',
    topic: 'listrik-dinamis',
    difficulty: 'menengah',
    question: 'Sebuah lampu bertuliskan hambatan R = 20 Ω dialiri arus konstan I = 0,5 A. Daya listrik yang diserap oleh lampu tersebut adalah …',
    options: ['5 W', '10 W', '20 W', '2,5 W'],
    answer: 0,
    explanation: 'P = I² · R = (0,5)² × 20 = 0,25 × 20 = 5 W.'
  },

  // 50. efek-doppler-gelombang (Fisika)
  {
    id: 'efek-doppler-gelombang-1',
    topic: 'efek-doppler-gelombang',
    difficulty: 'dasar',
    question: 'Mobil ambulans membunyikan sirene berfrekuensi f₀ = 600 Hz dan melaju mendekati pengamat yang diam dengan laju 20 m/s (v_bunyi = 340 m/s). Frekuensi yang didengar pengamat …',
    options: ['600 Hz', '637,5 Hz (lebih tinggi)', '566,7 Hz (lebih rendah)', '320 Hz'],
    answer: 1,
    explanation: 'f′ = f₀ · v / (v − v_s) = 600 × 340 / (340 − 20) = 600 × 340 / 320 = 637,5 Hz.'
  },
  {
    id: 'efek-doppler-gelombang-2',
    topic: 'efek-doppler-gelombang',
    difficulty: 'menengah',
    question: 'Ketika kecepatan sumber bunyi v_s melebihi kecepatan rambat bunyi di udara (Bilangan Mach ≥ 1), fenomena gelombang yang terbentuk adalah …',
    options: ['frekuensi terdengar menjadi nol sebelum sumber tiba', 'muka gelombang bertumpuk membentuk kerucut gelombang kejut (sonic boom)', 'bunyi berhenti merambat di udara', 'panjang gelombang membesar tak hingga di depan sumber'],
    answer: 1,
    explanation: 'Pada kondisi Mach ≥ 1, sumber melaju lebih cepat dari muka gelombang yang dipancarkannya sehingga terbentuk selubung kerucut Mach (gelombang kejut).'
  },

  // 51. lingkaran-mohr (Mekanika Teknik)
  {
    id: 'lingkaran-mohr-1',
    topic: 'lingkaran-mohr',
    difficulty: 'dasar',
    question: 'Diketahui elemen tegangan 2D dengan σₓ = 100 MPa, σᵧ = 20 MPa, dan τₓᵧ = 30 MPa. Tegangan rata-rata (pusat Lingkaran Mohr) bernilai …',
    options: ['40 MPa', '50 MPa', '60 MPa', '80 MPa'],
    answer: 2,
    explanation: 'Pusat Lingkaran Mohr berada di σ_avg = (σₓ + σᵧ) / 2 = (100 + 20) / 2 = 60 MPa.'
  },
  {
    id: 'lingkaran-mohr-2',
    topic: 'lingkaran-mohr',
    difficulty: 'menengah',
    question: 'Dengan σₓ = 100 MPa, σᵧ = 20 MPa, dan τₓᵧ = 30 MPa, besar tegangan geser maksimum τ_maks (jari-jari Lingkaran Mohr) adalah …',
    options: ['30 MPa', '40 MPa', '50 MPa', '70 MPa'],
    answer: 2,
    explanation: 'R = √[((σₓ − σᵧ)/2)² + τₓᵧ²] = √[(40)² + (30)²] = √(1600 + 900) = 50 MPa = τ_maks.'
  },

  // 52. rangka-batang-truss (Mekanika Teknik)
  {
    id: 'rangka-batang-truss-1',
    topic: 'rangka-batang-truss',
    difficulty: 'dasar',
    question: 'Rangka batang segitiga sama kaki simetris bertumpuan sendi-rol memikul beban vertikal ke bawah P = 60 kN tepat di puncak tengah. Reaksi vertikal di masing-masing tumpuan R_Ay dan R_Cy adalah …',
    options: ['60 kN dan 0 kN', '30 kN dan 30 kN', '40 kN dan 20 kN', '15 kN dan 45 kN'],
    answer: 1,
    explanation: 'Karena geometri dan beban vertikal simetris tepat di tengah bentang, gaya reaksi terbagi merata: R_Ay = R_Cy = P / 2 = 30 kN.'
  },
  {
    id: 'rangka-batang-truss-2',
    topic: 'rangka-batang-truss',
    difficulty: 'menengah',
    question: 'Pada rangka batang jembatan sederhana dengan tumpuan di kedua ujung dan beban gravitasi di tengah atas, batang miring atas umumnya mengalami gaya aksial …',
    options: ['Tarik (Tension)', 'Tekan (Compression)', 'Selalu nol', 'Puntir murni'],
    answer: 1,
    explanation: 'Beban tekan dari puncak menekan batang miring atas (AB dan BC) ke arah tumpuan sehingga mengalami gaya tekan (compression), sementara batang bawah AC mengalami tarik.'
  },

  // 53. kolom-tekuk-euler (Mekanika Teknik)
  {
    id: 'kolom-tekuk-euler-1',
    topic: 'kolom-tekuk-euler',
    difficulty: 'dasar',
    question: 'Menurut rumus beban tekuk kritis Euler P_cr = π²EI / (KL)², apabila kedua ujung kolom dibuat terjepit penuh (K = 0,5) dibanding sendi-sendi (K = 1,0), kapasitas beban kritis menjadi …',
    options: ['setengahnya', '2 kali lebih besar', '4 kali lebih besar', '8 kali lebih besar'],
    answer: 2,
    explanation: 'Karena P_cr berbanding terbalik dengan K², memperkecil K menjadi ½ membuat P_cr meningkat 1 / (0,5)² = 4 kali lipat.'
  },
  {
    id: 'kolom-tekuk-euler-2',
    topic: 'kolom-tekuk-euler',
    difficulty: 'menengah',
    question: 'Jika panjang kolom bebas tanpa pengekang lateral dilipatgandakan menjadi 2L pada profil penampang yang sama, beban kritis tekuk Euler turun menjadi …',
    options: ['½ kali semula', '¼ kali semula', '⅛ kali semula', 'tetap sama'],
    answer: 1,
    explanation: 'P_cr ∝ 1 / L²: menggandakan panjang L menurunkan kapasitas beban tekuk menjadi 1 / 2² = ¼ kali semula.'
  },

  // 54. antrean-eoq-industri (Teknik Industri)
  {
    id: 'antrean-eoq-industri-1',
    topic: 'antrean-eoq-industri',
    difficulty: 'dasar',
    question: 'Suatu pabrik memiliki permintaan D = 1.600 unit/tahun, biaya pesan S = Rp 50 rb/order, dan biaya simpan H = Rp 4 rb/unit/tahun. Ukuran pesanan ekonomis Q* = √(2DS/H) adalah …',
    options: ['100 unit', '200 unit', '400 unit', '800 unit'],
    answer: 1,
    explanation: 'Q* = √[(2 × 1600 × 50) / 4] = √(160.000 / 4) = √40.000 = 200 unit.'
  },
  {
    id: 'antrean-eoq-industri-2',
    topic: 'antrean-eoq-industri',
    difficulty: 'menengah',
    question: 'Pada sistem antrean M/M/1 dengan laju kedatangan λ = 12 pelanggan/jam dan laju pelayanan μ = 15 pelanggan/jam (ρ = 0,8), rata-rata panjang antrean L_q = ρ²/(1 − ρ) adalah …',
    options: ['0,8 pelanggan', '1,6 pelanggan', '3,2 pelanggan', '4,0 pelanggan'],
    answer: 2,
    explanation: 'ρ = 12 / 15 = 0,8. Maka L_q = (0,8)² / (1 − 0,8) = 0,64 / 0,2 = 3,2 pelanggan.'
  },

  // 55. peta-kendali-spc (Teknik Industri)
  {
    id: 'peta-kendali-spc-1',
    topic: 'peta-kendali-spc',
    difficulty: 'dasar',
    question: 'Proses produksi terpusat tepat di target dengan toleransi ±0,60 mm (USL − LSL = 1,20 mm) dan simpangan baku σ = 0,15 mm. Nilai indeks kapabilitas proses Cₚ = (USL − LSL)/(6σ) adalah …',
    options: ['1,00', '1,33', '1,67', '2,00'],
    answer: 1,
    explanation: 'Cₚ = 1,20 / (6 × 0,15) = 1,20 / 0,90 = 1,33.'
  },
  {
    id: 'peta-kendali-spc-2',
    topic: 'peta-kendali-spc',
    difficulty: 'menengah',
    question: 'Perbedaan utama antara indeks kapabilitas Cₚ dan Cₚₖ dalam Statistical Process Control (SPC) adalah …',
    options: [
      'Cₚₖ memperhitungkan seberapa jauh rata-rata proses bergeser dari pusat toleransi',
      'Cₚ selalu lebih kecil daripada Cₚₖ',
      'Cₚₖ tidak bergantung pada simpangan baku σ',
      'Keduanya identik meskipun rata-rata proses melenceng'
    ],
    answer: 0,
    explanation: 'Cₚ hanya menilai lebar sebaran 6σ terhadap lebar toleransi, sedangkan Cₚₖ mengukur kedekatan mean aktual μ terhadap batas spesifikasi terdekat (USL atau LSL).'
  },

  // 56. roda-gigi-kinematika (Teknik Mesin)
  {
    id: 'roda-gigi-kinematika-1',
    topic: 'roda-gigi-kinematika',
    difficulty: 'dasar',
    question: 'Roda gigi penggerak berjumlah Z₁ = 15 gigi berputar pada 1.600 RPM memutar roda gigi keluaran Z₂ = 60 gigi. Putaran poros keluaran n₂ adalah …',
    options: ['400 RPM', '800 RPM', '3.200 RPM', '6.400 RPM'],
    answer: 0,
    explanation: 'Rasio transmisi i = Z₂ / Z₁ = 60 / 15 = 4. Maka putaran keluaran n₂ = n₁ / i = 1.600 / 4 = 400 RPM.'
  },
  {
    id: 'roda-gigi-kinematika-2',
    topic: 'roda-gigi-kinematika',
    difficulty: 'menengah',
    question: 'Jika transmisi roda gigi memiliki rasio reduksi i = 4 dengan efisiensi mekanis η = 90% dan torsi masuk T₁ = 25 N·m, besar torsi keluaran T₂ adalah …',
    options: ['62,5 N·m', '90 N·m', '100 N·m', '111 N·m'],
    answer: 1,
    explanation: 'T₂ = η · i · T₁ = 0,90 × 4 × 25 = 90 N·m.'
  },

  // 57. siklus-carnot-rankine (Teknik Mesin)
  {
    id: 'siklus-carnot-rankine-1',
    topic: 'siklus-carnot-rankine',
    difficulty: 'dasar',
    question: 'Mesin kalor Carnot bekerja antara reservoir panas T_H = 600 K dan reservoir dingin T_C = 300 K. Efisiensi maksimum mesin tersebut adalah …',
    options: ['25%', '50%', '67%', '75%'],
    answer: 1,
    explanation: 'η_Carnot = 1 − T_C / T_H = 1 − 300 / 600 = 0,50 = 50%.'
  },
  {
    id: 'siklus-carnot-rankine-2',
    topic: 'siklus-carnot-rankine',
    difficulty: 'menengah',
    question: 'Sebuah turbin uap menerima laju kalor Q_H = 1.000 kW dengan efisiensi termal siklus aktual 36%. Laju kalor yang dibuang di kondensor Q_C adalah …',
    options: ['360 kW', '500 kW', '640 kW', '1.360 kW'],
    answer: 2,
    explanation: 'Kerja bersih W_net = 0,36 × 1.000 = 360 kW. Kalor terbuang Q_C = Q_H − W_net = 1.000 − 360 = 640 kW.'
  },

  // 58. elektrokimia-nernst (Kimia)
  {
    id: 'elektrokimia-nernst-1',
    topic: 'elektrokimia-nernst',
    difficulty: 'dasar',
    question: 'Sel Galvani Zn|Zn²⁺(1M) || Cu²⁺(1M)|Cu memiliki potensial standar E° = +1,10 V dengan n = 2 mol elektron. Jika konsentrasi [Zn²⁺] = 0,1 M dan [Cu²⁺] = 1,0 M (Q = 0,1), nilai E_sel menjadi …',
    options: ['kurang dari 1,10 V (sekitar 1,07 V)', 'lebih besar dari 1,10 V (sekitar 1,13 V)', 'tepat 0 V', 'negatif −1,10 V'],
    answer: 1,
    explanation: 'E_sel = 1,10 − (0,0592 / 2) log(0,1) = 1,10 − 0,0296(−1) = 1,1296 V ≈ 1,13 V.'
  },
  {
    id: 'elektrokimia-nernst-2',
    topic: 'elektrokimia-nernst',
    difficulty: 'menengah',
    question: 'Arus listrik sebesar 9,65 A dialirkan selama 1.000 detik ke dalam larutan CuSO₄ (Ar Cu = 63,5 g/mol, n = 2, F = 96.500 C/mol). Massa logam tembaga Cu yang mengendap di katoda adalah …',
    options: ['1,59 gram', '3,175 gram', '6,35 gram', '12,7 gram'],
    answer: 1,
    explanation: 'Mol elektron = (I · t) / F = (9,65 × 1000) / 96500 = 0,10 mol e⁻. Massa Cu = (0,10 / 2) × 63,5 = 3,175 gram.'
  },

  // 59. efek-fotolistrik-kuantum (Fisika)
  {
    id: 'efek-fotolistrik-kuantum-1',
    topic: 'efek-fotolistrik-kuantum',
    difficulty: 'dasar',
    question: 'Cahaya dengan energi foton E = 4,10 eV menumbuk logam Natrium yang memiliki fungsi kerja Φ = 2,75 eV. Energi kinetik maksimum elektron yang terpancar adalah …',
    options: ['1,35 eV', '2,75 eV', '4,10 eV', '6,85 eV'],
    answer: 0,
    explanation: 'Menurut persamaan efek fotolistrik Einstein, K_maks = E_foton − Φ = 4,10 − 2,75 = 1,35 eV.'
  },
  {
    id: 'efek-fotolistrik-kuantum-2',
    topic: 'efek-fotolistrik-kuantum',
    difficulty: 'menengah',
    question: 'Logam Sesium memiliki fungsi kerja Φ = 2,14 eV (dengan hc ≈ 1240 eV·nm). Agar efek fotolistrik terjadi, panjang gelombang cahaya λ yang digunakan harus …',
    options: ['lebih panjang dari 579 nm', 'lebih pendek dari sekitar 579 nm', 'tepat 700 nm atau lebih', 'tidak bergantung pada panjang gelombang'],
    answer: 1,
    explanation: 'Panjang gelombang ambang λ₀ = hc / Φ ≈ 1240 / 2,14 ≈ 579 nm. Emisi hanya terjadi jika energi foton cukup besar, yaitu λ < λ₀.'
  },

  // 60. hukum-snellius-lensa (Fisika)
  {
    id: 'hukum-snellius-lensa-1',
    topic: 'hukum-snellius-lensa',
    difficulty: 'dasar',
    question: 'Berkas cahaya merambat dari kaca (n₁ = 1,50) menuju udara (n₂ = 1,00). Besar sudut kritis θ_c untuk terjadinya Pemantulan Internal Total (TIR) memenuhi …',
    options: ['sin θ_c = 1,50', 'sin θ_c = 2/3 (sekitar 41,8°)', 'θ_c = 45,0°', 'θ_c = 60,0°'],
    answer: 1,
    explanation: 'Dari hukum Snellius saat θ₂ = 90°: n₁ sin θ_c = n₂ sin 90° ⇒ sin θ_c = 1,00 / 1,50 = 2/3 ⇒ θ_c ≈ 41,8°.'
  },
  {
    id: 'hukum-snellius-lensa-2',
    topic: 'hukum-snellius-lensa',
    difficulty: 'menengah',
    question: 'Benda diletakkan pada jarak s = 15 cm di depan lensa cembung tipis dengan panjang fokus f = +10 cm. Letak dan sifat bayangan yang terbentuk adalah …',
    options: ['s′ = +30 cm (nyata, terbalik, diperbesar 2×)', 's′ = +6 cm (nyata, diperkecil)', 's′ = −30 cm (maya, tegak)', 's′ = ∞'],
    answer: 0,
    explanation: '1/s′ = 1/f − 1/s = 1/10 − 1/15 = 1/30 ⇒ s′ = +30 cm. Perbesaran M = −30/15 = −2× (nyata & terbalik).'
  },

  // 61. termokimia-entalpi (Kimia)
  {
    id: 'termokimia-entalpi-1',
    topic: 'termokimia-entalpi',
    difficulty: 'dasar',
    question: 'Sebanyak 0,10 mol basa kuat menetralkan asam kuat di dalam kalorimeter berisi 200 gram air (c = 4,18 J/g°C), menyebabkan suhu naik dari 25,0 °C menjadi 31,5 °C. Besar kalor yang dilepas reaksi tersebut adalah …',
    options: ['1,09 kJ', '2,72 kJ', '5,43 kJ', '10,87 kJ'],
    answer: 2,
    explanation: 'ΔT = 31,5 − 25,0 = 6,5 °C. Kalor q = m·c·ΔT = 200 × 4,18 × 6,5 = 5.434 J ≈ 5,43 kJ (sehingga ΔH ≈ −54,3 kJ/mol).'
  },
  {
    id: 'termokimia-entalpi-2',
    topic: 'termokimia-entalpi',
    difficulty: 'menengah',
    question: 'Penambahan katalis positif pada reaksi kesetimbangan termokimia berperan untuk …',
    options: ['mengubah ΔH reaksi menjadi lebih negatif', 'menurunkan energi aktivasi Eₐ tanpa mengubah entalpi bersih ΔH', 'menggeser kesetimbangan ke arah produk saja', 'menaikkan suhu kalorimeter secara spontan'],
    answer: 1,
    explanation: 'Katalis menurunkan penghalang energi aktivasi (keadaan transisi) baik reaksi maju maupun balik secara seimbang, tetapi H_produk − H_reaktan (ΔH) tetap konstan.'
  },

  // 62. kelarutan-ksp (Kimia)
  {
    id: 'kelarutan-ksp-1',
    topic: 'kelarutan-ksp',
    difficulty: 'dasar',
    question: 'Garam sukar larut AgCl (1:1) memiliki K_sp = 1,6 × 10⁻¹⁰ pada 25 °C. Kelarutan molar s garam AgCl dalam air murni adalah …',
    options: ['1,26 × 10⁻⁵ M', '1,60 × 10⁻⁵ M', '8,00 × 10⁻¹¹ M', '4,00 × 10⁻⁶ M'],
    answer: 0,
    explanation: 'AgCl ⇌ Ag⁺ + Cl⁻ ⇒ K_sp = s² = 1,6 × 10⁻¹⁰ ⇒ s = √(16 × 10⁻¹¹) ≈ 1,265 × 10⁻⁵ M.'
  },
  {
    id: 'kelarutan-ksp-2',
    topic: 'kelarutan-ksp',
    difficulty: 'menengah',
    question: 'Jika larutan dicampur sehingga hasil kali ion sesaatnya memenuhi Q_sp > K_sp, kondisi yang terjadi di dalam gelas kimia adalah …',
    options: ['larutan masih tak jenuh dan semua ion larut', 'terbentuk endapan garam jenuh sampai Q_sp turun menyamai K_sp', 'konstanta K_sp ikut membesar', 'kelarutan garam meningkat drastis'],
    answer: 1,
    explanation: 'Ketika Q_sp melampaui K_sp, larutan berada dalam kondisi lewat jenuh sehingga ion bergabung membentuk endapan padat hingga kesetimbangan tercapai.'
  },

  // 63. integral-substitusi-parsial (Kalkulus)
  {
    id: 'integral-substitusi-parsial-1',
    topic: 'integral-substitusi-parsial',
    difficulty: 'dasar',
    question: 'Dengan metode substitusi u = x², nilai integral tentu ∫₀¹ 2x · e^(x²) dx adalah …',
    options: ['e', 'e − 1', 'e + 1', '2e − 1'],
    answer: 1,
    explanation: 'du = 2x dx dengan batas u(0) = 0 dan u(1) = 1. Hasilnya ∫₀¹ eᵘ du = e¹ − e⁰ = e − 1.'
  },
  {
    id: 'integral-substitusi-parsial-2',
    topic: 'integral-substitusi-parsial',
    difficulty: 'menengah',
    question: 'Dalam menghitung ∫ x · eˣ dx dengan integrasi parsial ∫ u dv = uv − ∫ v du (pilih u = x, dv = eˣ dx), hasil antiturunannya adalah …',
    options: ['x·eˣ + eˣ + C', 'eˣ(x − 1) + C', '½x²·eˣ + C', '−x·eˣ + C'],
    answer: 1,
    explanation: 'du = dx dan v = eˣ. Maka uv − ∫v du = x·eˣ − ∫ eˣ dx = x·eˣ − eˣ + C = eˣ(x − 1) + C.'
  },

  // 64. kurva-polar-parametrik (Kalkulus)
  {
    id: 'kurva-polar-parametrik-1',
    topic: 'kurva-polar-parametrik',
    difficulty: 'dasar',
    question: 'Titik dalam koordinat polar memiliki koordinat (r, θ) = (4, 60°). Koordinat Kartesius (x, y) titik tersebut adalah …',
    options: ['(2, 2√3)', '(2√3, 2)', '(4, 2)', '(2, 4)'],
    answer: 0,
    explanation: 'x = r cos θ = 4 cos 60° = 4(½) = 2 dan y = r sin θ = 4 sin 60° = 4(√3/2) = 2√3.'
  },
  {
    id: 'kurva-polar-parametrik-2',
    topic: 'kurva-polar-parametrik',
    difficulty: 'menengah',
    question: 'Banyaknya kelopak (daun) berbeda pada grafik kurva mawar polar r = 3 cos(4θ) untuk θ ∈ [0, 2π] adalah …',
    options: ['4 kelopak', '6 kelopak', '8 kelopak', '12 kelopak'],
    answer: 2,
    explanation: 'Pada kurva mawar r = a cos(nθ), jika n bilangan bulat ganjil terdapat n kelopak, sedangkan jika n genap (n = 4) terbentuk 2n = 8 kelopak.'
  },

  // 65. gesekan-statis-kinetis (Fisika)
  {
    id: 'gesekan-statis-kinetis-1',
    topic: 'gesekan-statis-kinetis',
    difficulty: 'dasar',
    question: 'Sebuah peti bermassa 10 kg diam di lantai datar dengan μ_s = 0,50 dan μ_k = 0,30 (g = 10 m/s²). Jika peti ditarik gaya mendatar F = 40 N, besar gaya gesek yang bekerja pada peti adalah …',
    options: ['30 N', '40 N', '50 N', '100 N'],
    answer: 1,
    explanation: 'Batas gesek statis f_s,maks = μ_s·N = 0,50 × (10 × 10) = 50 N. Karena F = 40 N ≤ 50 N, benda tetap diam sehingga gaya gesek statis tepat mengimbangi gaya tarik, yaitu f_s = 40 N.'
  },
  {
    id: 'gesekan-statis-kinetis-2',
    topic: 'gesekan-statis-kinetis',
    difficulty: 'menengah',
    question: 'Pada sistem yang sama (m = 10 kg, μ_s = 0,50, μ_k = 0,30, g = 10 m/s²), apabila gaya tarik dinaikkan menjadi F = 60 N, besar percepatan peti adalah …',
    options: ['1,0 m/s²', '2,0 m/s²', '3,0 m/s²', '6,0 m/s²'],
    answer: 2,
    explanation: 'Karena F = 60 N > f_s,maks (50 N), peti mulai meluncur dan berlaku gesek kinetis f_k = μ_k·N = 0,30 × 100 = 30 N. Percepatan a = (F − f_k)/m = (60 − 30)/10 = 3,0 m/s².'
  },

  // 66. perpindahan-kalor (Fisika)
  {
    id: 'perpindahan-kalor-1',
    topic: 'perpindahan-kalor',
    difficulty: 'dasar',
    question: 'Batang logam sepanjang d dengan luas penampang A mengalirkan kalor konduksi sebesar Q̇. Jika ketebalan d diperbesar menjadi 2 kali lipat sementara A, k, dan beda suhu ΔT tetap, laju aliran kalor menjadi …',
    options: ['4 Q̇', '2 Q̇', '½ Q̇', '¼ Q̇'],
    answer: 2,
    explanation: 'Berdasarkan Hukum Fourier Q̇ = k·A·ΔT/d, laju konduksi berbanding terbalik dengan ketebalan d, sehingga menggandakan tebal d menurunkan laju kalor menjadi setengahnya (½ Q̇).'
  },
  {
    id: 'perpindahan-kalor-2',
    topic: 'perpindahan-kalor',
    difficulty: 'menengah',
    question: 'Menurut hukum radiasi Stefan–Boltzmann, apabila suhu mutlak (Kelvin) permukaan sebuah benda hitam dinaikkan menjadi 2 kali lipat semula, daya pancar radiasi termalnya meningkat sebesar …',
    options: ['2 kali lipat', '4 kali lipat', '8 kali lipat', '16 kali lipat'],
    answer: 3,
    explanation: 'Daya radiasi Q̇_rad = ε·σ·A·T⁴ sebanding dengan pangkat empat suhu mutlak T⁴, sehingga menggandakan T menghasilkan 2⁴ = 16 kali lipat daya radiasi.'
  },

  // 67. momen-inersia-sentroid (Mekanika Teknik)
  {
    id: 'momen-inersia-sentroid-1',
    topic: 'momen-inersia-sentroid',
    difficulty: 'dasar',
    question: 'Menurut Teorema Sumbu Sejajar (Steiner), momen inersia luas terhadap sumbu sejajar berjarak d dari sumbu sentroidal penampang seluas A adalah …',
    options: ['I = Ī + A·d', 'I = Ī + A·d²', 'I = Ī − A·d²', 'I = ½ Ī + A·d²'],
    answer: 1,
    explanation: 'Teorema Sumbu Sejajar menyatakan I = Ī + A·d², dengan Ī adalah momen inersia sentroidal komponen dan d jarak tegak lurus antarsumbu.'
  },
  {
    id: 'momen-inersia-sentroid-2',
    topic: 'momen-inersia-sentroid',
    difficulty: 'menengah',
    question: 'Balok persegi panjang lebar b = 60 mm dan tinggi h = 120 mm memiliki momen inersia sentroidal Iₓ = bh³/12 sebesar …',
    options: ['4,32 × 10⁶ mm⁴', '8,64 × 10⁶ mm⁴', '1,037 × 10⁷ mm⁴', '3,456 × 10⁷ mm⁴'],
    answer: 1,
    explanation: 'Iₓ = (60 × 120³) / 12 = 5 × 1.728.000 = 8.640.000 mm⁴ = 8,64 × 10⁶ mm⁴.'
  },

  // 68. tegangan-gabungan-bejana (Mekanika Teknik)
  {
    id: 'tegangan-gabungan-bejana-1',
    topic: 'tegangan-gabungan-bejana',
    difficulty: 'dasar',
    question: 'Tangki silindris berdinding tipis (r = 500 mm, t = 10 mm) menampung gas bertekanan dalam P = 1,2 MPa. Besar tegangan keliling (hoop stress) σ_θ pada dinding tangki adalah …',
    options: ['30 MPa', '60 MPa', '90 MPa', '120 MPa'],
    answer: 1,
    explanation: 'Tegangan keliling bejana silinder tipis dirumuskan σ_θ = P·r / t = (1,2 × 500) / 10 = 60 MPa (sementara σ_z = 30 MPa).'
  },
  {
    id: 'tegangan-gabungan-bejana-2',
    topic: 'tegangan-gabungan-bejana',
    difficulty: 'menengah',
    question: 'Pada bejana tekan silindris berdinding tipis tanpa beban torsi luar, perbandingan tegangan keliling (σ_θ) terhadap tegangan memanjang aksial (σ_z) selalu bernilai …',
    options: ['1 : 2', '1 : 1', '2 : 1', '4 : 1'],
    answer: 2,
    explanation: 'Karena σ_θ = Pr/t dan σ_z = Pr/(2t), tegangan keliling selalu dua kali lebih besar daripada tegangan aksial (2 : 1).'
  },

  // 69. getaran-mekanis-mesin (Teknik Mesin)
  {
    id: 'getaran-mekanis-mesin-1',
    topic: 'getaran-mekanis-mesin',
    difficulty: 'dasar',
    question: 'Sebuah mesin bermassa m = 100 kg ditumpu pegas ekivalen berkekakuan k = 40.000 N/m. Frekuensi alami ωₙ = √(k/m) sistem mesin tersebut adalah …',
    options: ['10 rad/s', '20 rad/s', '40 rad/s', '200 rad/s'],
    answer: 1,
    explanation: 'ωₙ = √(40.000 / 100) = √400 = 20 rad/s (sekitar 3,18 Hz).'
  },
  {
    id: 'getaran-mekanis-mesin-2',
    topic: 'getaran-mekanis-mesin',
    difficulty: 'menengah',
    question: 'Agar dudukan isolator getaran mesin mampu meredam gaya ke lantai (transmisibilitas TR < 1), rasio frekuensi eksitasi terhadap frekuensi alami r = ω/ωₙ wajib dirancang …',
    options: ['r < 0,5', 'r = 1,0', 'r > √2 (sekitar 1,414)', 'tidak bergantung pada r'],
    answer: 2,
    explanation: 'Semua kurva transmisibilitas getaran berpotongan di TR = 1 saat r = √2 ≈ 1,414. Daerah isolasi efektif (TR < 1) berada pada r > √2.'
  },

  // 70. konduksi-sirip-pendingin (Teknik Mesin)
  {
    id: 'konduksi-sirip-pendingin-1',
    topic: 'konduksi-sirip-pendingin',
    difficulty: 'dasar',
    question: 'Parameter sirip m = √(hP / (k A_c)) menentukan efektivitas distribusi suhu sepanjang sirip pendingin. Agar efisiensi sirip η_f setinggi mungkin, material sirip sebaiknya memiliki …',
    options: ['konduktivitas termal k sangat rendah', 'konduktivitas termal k sangat tinggi (seperti Cu atau Al)', 'luas penampang A_c mendekati nol', 'panjang sirip tak hingga'],
    answer: 1,
    explanation: 'Nilai k tinggi memperkecil parameter m sehingga suku tanh(mL)/(mL) tetap tinggi mendekati 100% dan ujung sirip tetap panas aktif melepas kalor.'
  },
  {
    id: 'konduksi-sirip-pendingin-2',
    topic: 'konduksi-sirip-pendingin',
    difficulty: 'menengah',
    question: 'Sebuah sirip pendingin dengan ujung terisolasi mempunyai parameter mL = 1,0 (diketahui tanh(1,0) ≈ 0,762). Efisiensi sirip tersebut adalah …',
    options: ['38,1%', '50,0%', '76,2%', '100%'],
    answer: 2,
    explanation: 'Efisiensi sirip adiabatik η_f = tanh(mL) / (mL) = 0,762 / 1,0 = 0,762 = 76,2%.'
  },

  // 71. elemen-mesin-baut-pegas (Teknik Mesin)
  {
    id: 'elemen-mesin-baut-pegas-1',
    topic: 'elemen-mesin-baut-pegas',
    difficulty: 'dasar',
    question: 'Suatu ball bearing (p = 3) memiliki kapasitas beban dinamis C = 24 kN dan memikul beban ekivalen P = 6 kN. Umur nominal bantalan L₁₀ = (C/P)³ × 10⁶ putaran adalah …',
    options: ['4 × 10⁶ putaran', '16 × 10⁶ putaran', '64 × 10⁶ putaran', '256 × 10⁶ putaran'],
    answer: 2,
    explanation: 'Rasio C/P = 24/6 = 4. Untuk ball bearing eksponen p = 3, sehingga L₁₀ = 4³ × 10⁶ = 64 × 10⁶ putaran.'
  },
  {
    id: 'elemen-mesin-baut-pegas-2',
    topic: 'elemen-mesin-baut-pegas',
    difficulty: 'menengah',
    question: 'Baut ukuran M16 (d = 0,016 m) dengan faktor torsi ulir K = 0,20 dikencangkan hingga pratarik Fᵢ = 25.000 N. Torsi kunci pengencangan T = K · d · Fᵢ yang diperlukan adalah …',
    options: ['40 N·m', '80 N·m', '120 N·m', '160 N·m'],
    answer: 1,
    explanation: 'T = 0,20 × 0,016 m × 25.000 N = 80 N·m.'
  },

  // 72. perencanaan-agregat-mrp (Teknik Industri)
  {
    id: 'perencanaan-agregat-mrp-1',
    topic: 'perencanaan-agregat-mrp',
    difficulty: 'dasar',
    question: 'Permintaan harian rata-rata d = 50 unit/hari, lead time pengiriman L = 4 hari, dan cadangan pengaman (Safety Stock) = 30 unit. Reorder Point (ROP) pemesanan ulang berada pada level stok …',
    options: ['170 unit', '200 unit', '230 unit', '280 unit'],
    answer: 2,
    explanation: 'ROP = d × L + SS = (50 × 4) + 30 = 230 unit.'
  },
  {
    id: 'perencanaan-agregat-mrp-2',
    topic: 'perencanaan-agregat-mrp',
    difficulty: 'menengah',
    question: 'Dalam sistem tarik Just-In-Time (JIT), lintasan perakitan membutuhkan d = 400 unit/hari dengan waktu tunggu siklus L = 0,5 hari, kapasitas kontainer C = 50 unit, dan faktor pengaman α = 0,10. Jumlah kartu Kanban N = ⌈d·L(1+α)/C⌉ yang dibutuhkan adalah …',
    options: ['4 kartu', '5 kartu', '6 kartu', '8 kartu'],
    answer: 1,
    explanation: 'N = ⌈400 × 0,5 × 1,10 / 50⌉ = ⌈220 / 50⌉ = ⌈4,4⌉ = 5 kartu Kanban.'
  },

  // 73. ergonomi-beban-kerja-niosh (Teknik Industri)
  {
    id: 'ergonomi-beban-kerja-niosh-1',
    topic: 'ergonomi-beban-kerja-niosh',
    difficulty: 'dasar',
    question: 'Hasil evaluasi stasiun gudang menunjukkan Recommended Weight Limit RWL = 14 kg, sedangkan operator rutin mengangkat boks bermassa 21 kg. Nilai Lifting Index (LI) dan status keselamatannya adalah …',
    options: ['LI = 0,67 (Aman)', 'LI = 1,00 (Batas Kritis)', 'LI = 1,50 (Berisiko Cedera, Perlu Perbaikan)', 'LI = 3,00 (Sangat Aman)'],
    answer: 2,
    explanation: 'LI = Load / RWL = 21 / 14 = 1,50. Karena LI > 1,0, tugas angkat berisiko tinggi menimbulkan cedera punggung bawah.'
  },
  {
    id: 'ergonomi-beban-kerja-niosh-2',
    topic: 'ergonomi-beban-kerja-niosh',
    difficulty: 'menengah',
    question: 'Pengukuran waktu kerja menghasilkan waktu siklus rata-rata 40 detik dengan Performance Rating 110% dan total kelonggaran (allowance) 15%. Waktu baku (standard time) operasi tersebut adalah …',
    options: ['44,0 detik', '46,0 detik', '50,6 detik', '55,0 detik'],
    answer: 2,
    explanation: 'Waktu normal W_n = 40 × 1,10 = 44,0 detik. Waktu baku W_b = W_n × (1 + 0,15) = 44,0 × 1,15 = 50,6 detik.'
  },

  // 74. lintasan-kritis-cpm-pert (Teknik Industri)
  {
    id: 'lintasan-kritis-cpm-pert-1',
    topic: 'lintasan-kritis-cpm-pert',
    difficulty: 'dasar',
    question: 'Aktivitas proyek memiliki estimasi PERT optimis a = 4 hari, paling mungkin m = 6 hari, dan pesimis b = 14 hari. Waktu ekspektasi tₑ = (a + 4m + b)/6 aktivitas tersebut adalah …',
    options: ['6 hari', '7 hari', '8 hari', '9 hari'],
    answer: 1,
    explanation: 'tₑ = (4 + 4(6) + 14) / 6 = (4 + 24 + 14) / 6 = 42 / 6 = 7 hari.'
  },
  {
    id: 'lintasan-kritis-cpm-pert-2',
    topic: 'lintasan-kritis-cpm-pert',
    difficulty: 'menengah',
    question: 'Dalam metode Critical Path Method (CPM), ciri utama aktivitas yang berada pada Lintasan Kritis adalah …',
    options: [
      'memiliki durasi paling pendek di jaringan',
      'memiliki nilai kelonggaran waktu (Slack = LS − ES) sama dengan nol',
      'selalu dapat ditunda tanpa memengaruhi tanggal selesai proyek',
      'memiliki biaya sumber daya terendah'
    ],
    answer: 1,
    explanation: 'Aktivitas pada lintasan kritis memiliki Slack = 0; setiap keterlambatan 1 hari pada aktivitas kritis langsung menunda penyelesaian total proyek.'
  },

  // 75. hidrologi-saluran-manning (Teknik Sipil)
  {
    id: 'hidrologi-saluran-manning-1',
    topic: 'hidrologi-saluran-manning',
    difficulty: 'dasar',
    question: 'Saluran drainase persegi panjang lebar b = 2,0 m mengalirkan air setinggi y = 1,0 m. Jari-jari hidrolik R_h = A / P saluran tersebut adalah …',
    options: ['0,25 m', '0,50 m', '1,00 m', '2,00 m'],
    answer: 1,
    explanation: 'Luas basah A = 2,0 × 1,0 = 2,0 m². Keliling basah P = b + 2y = 2,0 + 2(1,0) = 4,0 m. Maka R_h = A / P = 2,0 / 4,0 = 0,50 m.'
  },
  {
    id: 'hidrologi-saluran-manning-2',
    topic: 'hidrologi-saluran-manning',
    difficulty: 'menengah',
    question: 'Jika aliran air pada saluran berkedalaman y = 1,0 m memiliki kecepatan v = 1,5 m/s (g = 10 m/s²), Bilangan Froude Fr = v / √(g·y) dan rezim alirannya adalah …',
    options: ['Fr ≈ 0,47 (Subkritis)', 'Fr = 1,00 (Kritis)', 'Fr ≈ 1,50 (Superkritis)', 'Fr ≈ 3,16 (Superkritis)'],
    answer: 0,
    explanation: 'Fr = 1,5 / √(10 × 1,0) = 1,5 / 3,162 ≈ 0,474 < 1, sehingga aliran termasuk rezim tenang Subkritis.'
  },

  // 76. pondasi-daya-dukung-terzaghi (Teknik Sipil)
  {
    id: 'pondasi-daya-dukung-terzaghi-1',
    topic: 'pondasi-daya-dukung-terzaghi',
    difficulty: 'dasar',
    question: 'Fondasi dangkal telapak memiliki daya dukung tanah ultimit Terzaghi q_u = 600 kPa dan direncanakan memakai Faktor Keamanan SF = 3,0 dengan luas telapak 2 m × 2 m. Beban kolom izin maksimum Q_izin adalah …',
    options: ['200 kN', '600 kN', '800 kN', '2.400 kN'],
    answer: 2,
    explanation: 'Tegangan izin tanah q_izin = q_u / SF = 600 / 3 = 200 kPa. Luas telapak A = 2 × 2 = 4 m², sehingga Q_izin = 200 × 4 = 800 kN.'
  },
  {
    id: 'pondasi-daya-dukung-terzaghi-2',
    topic: 'pondasi-daya-dukung-terzaghi',
    difficulty: 'menengah',
    question: 'Pada persamaan daya dukung Terzaghi q_u = 1,3 c N_c + γ D_f N_q + 0,4 γ B N_γ untuk tanah lempung jenuh tanpa sudut geser (φ = 0°, N_c = 5,7, N_q = 1,0, N_γ = 0), daya dukung ultimitnya didominasi oleh …',
    options: ['suku berat jenis dan lebar fondasi 0,4 γ B N_γ', 'kohesi tanah 1,3 c N_c dan beban penutup γ D_f', 'tekanan angin lateral saja', 'kelangsingan kolom Euler'],
    answer: 1,
    explanation: 'Saat φ = 0°, faktor N_γ = 0 dan N_q = 1, sehingga suku lebar fondasi lenyap dan daya dukung ditentukan oleh kohesi tanah c serta kedalaman tanam D_f.'
  },

  // 77. geometrik-jalan-superelevasi (Teknik Sipil)
  {
    id: 'geometrik-jalan-superelevasi-1',
    topic: 'geometrik-jalan-superelevasi',
    difficulty: 'dasar',
    question: 'Jalan raya dirancang untuk kecepatan rencana V = 80 km/jam dengan superelevasi maksimum e = 0,08 dan koefisien gesek melintang f_s = 0,14 (nilai V²/127 ≈ 50,4). Jari-jari tikungan minimum R_min = V²/[127(e+f_s)] adalah sekitar …',
    options: ['115 m', '180 m', '229 m', '360 m'],
    answer: 2,
    explanation: 'R_min = 80² / [127 × (0,08 + 0,14)] = 6400 / (127 × 0,22) = 6400 / 27,94 ≈ 229,1 m.'
  },
  {
    id: 'geometrik-jalan-superelevasi-2',
    topic: 'geometrik-jalan-superelevasi',
    difficulty: 'menengah',
    question: 'Jika jarak pandang henti (Stopping Sight Distance) kendaraan melaju 90 km/jam lebih panjang daripada jarak pandang bebas penghalang di sisi dalam tikungan, risiko utama di jalan tersebut adalah …',
    options: [
      'pengemudi tidak sempat menghentikan kendaraan sebelum menabrak objek di jalur tikungan',
      'ban mengalami kelebihan tekanan udara',
      'koefisien gesek aspal meningkat tak berhingga',
      'superelevasi berbalik menjadi negatif'
    ],
    answer: 0,
    explanation: 'SSD harus lebih kecil daripada jarak pandang bebas horizontal (sight distance) agar pengemudi memiliki cukup waktu reaksi dan jarak pengereman penuh.'
  },

  // 78. daya-ac-faktor-daya (Teknik Elektro)
  {
    id: 'daya-ac-faktor-daya-1',
    topic: 'daya-ac-faktor-daya',
    difficulty: 'dasar',
    question: 'Suatu motor industri 1-fasa menarik daya aktif P = 40 kW dengan faktor daya tertinggal cos φ = 0,80. Besar daya semu S (kVA) dan daya reaktif Q (kVAR) yang diserap motor adalah …',
    options: ['S = 32 kVA, Q = 24 kVAR', 'S = 50 kVA, Q = 30 kVAR', 'S = 50 kVA, Q = 40 kVAR', 'S = 60 kVA, Q = 20 kVAR'],
    answer: 1,
    explanation: 'S = P / cos φ = 40 / 0,80 = 50 kVA. Dari segitiga daya S² = P² + Q², diperoleh Q = √(50² − 40²) = 30 kVAR.'
  },
  {
    id: 'daya-ac-faktor-daya-2',
    topic: 'daya-ac-faktor-daya',
    difficulty: 'menengah',
    question: 'Untuk memperbaiki faktor daya beban induktif pabrik dari cos φ₁ = 0,80 (tan φ₁ = 0,75) menjadi cos φ₂ = 0,96 (tan φ₂ ≈ 0,29) pada daya aktif P = 100 kW, daya reaktif kapasitor Q_C = P(tan φ₁ − tan φ₂) yang harus dipasang adalah sekitar …',
    options: ['29 kVAR', '46 kVAR', '75 kVAR', '104 kVAR'],
    answer: 1,
    explanation: 'Q_C = 100 × (0,75 − 0,29) = 100 × 0,46 = 46 kVAR.'
  },

  // 79. kontrol-pid-respon (Teknik Elektro)
  {
    id: 'kontrol-pid-respon-1',
    topic: 'kontrol-pid-respon',
    difficulty: 'dasar',
    question: 'Dalam sistem kendali loop tertutup PID, peran utama suku Integral (Kᵢ ∫ e(t) dt) terhadap respons keluaran sistem adalah …',
    options: [
      'menghilangkan kesalahan tunak (steady-state error) hingga nol',
      'menghapus kebutuhan sensor umpan balik',
      'meningkatkan derau frekuensi tinggi tanpa batas',
      'membuat sistem selalu berosilasi tak teredam'
    ],
    answer: 0,
    explanation: 'Aksi integral mengakumulasi galat sepanjang waktu sehingga menjaga keluaran aktuator tepat di nilai yang membuat galat tunak (e_ss) menuju nol.'
  },
  {
    id: 'kontrol-pid-respon-2',
    topic: 'kontrol-pid-respon',
    difficulty: 'menengah',
    question: 'Apabila respons transien motor servo mengalami overshoot (%OS) terlalu besar dan berosilasi setelah diberi penguatan Kₚ tinggi, tindakan tuning PID yang paling tepat untuk meredam osilasi adalah …',
    options: [
      'menurunkan K_d menjadi nol dan menaikkan Kᵢ drastis',
      'menaikkan aksi Derivatif (K_d) untuk menambah redaman aktif sistem',
      'menaikkan Kₚ dua kali lipat lagi',
      'memutus loop umpan balik'
    ],
    answer: 1,
    explanation: 'Aksi derivatif K_d(de/dt) merespons laju perubahan galat sehingga bekerja seperti peredam viskos yang menekan overshoot dan mempercepat settling time.'
  },

  // 80. filter-bode-frekuensi (Teknik Elektro)
  {
    id: 'filter-bode-frekuensi-1',
    topic: 'filter-bode-frekuensi',
    difficulty: 'dasar',
    question: 'Filter Low-Pass RC disusun dengan R = 1 kΩ dan C = 1 µF (RC = 10⁻³ s). Frekuensi potong f_c = 1 / (2π R C) filter tersebut adalah sekitar …',
    options: ['15,9 Hz', '159 Hz', '1.592 Hz', '3.183 Hz'],
    answer: 1,
    explanation: 'f_c = 1 / (2π × 1000 × 10⁻⁶) = 1000 / (2π) ≈ 159,15 Hz.'
  },
  {
    id: 'filter-bode-frekuensi-2',
    topic: 'filter-bode-frekuensi',
    difficulty: 'menengah',
    question: 'Pada diagram Bode magnitudo Filter Low-Pass RC orde-1, besar penguatan pada frekuensi f = 10 · f_c (satu dekade di atas frekuensi potong) mengalami pelemahan mendekati …',
    options: ['−3 dB', '−6 dB', '−20 dB', '−40 dB'],
    answer: 2,
    explanation: '|H(10f_c)|_dB = −10 log₁₀(1 + 10²) = −10 log₁₀(101) ≈ −20,04 dB (kemiringan roll-off −20 dB/dekade).'
  },

  // 81. stoikiometri-pereaksi-pembatas (Kimia)
  {
    id: 'stoikiometri-pereaksi-pembatas-1',
    topic: 'stoikiometri-pereaksi-pembatas',
    difficulty: 'dasar',
    question: 'Reaksi sintesis amonia N₂ + 3 H₂ → 2 NH₃ direaksikan dari 2 mol gas N₂ dan 3 mol gas H₂. Pereaksi pembatas dan jumlah mol NH₃ maksimum yang terbentuk adalah …',
    options: ['N₂ pembatas, terbentuk 4 mol NH₃', 'H₂ pembatas, terbentuk 2 mol NH₃', 'N₂ pembatas, terbentuk 2 mol NH₃', 'H₂ pembatas, terbentuk 6 mol NH₃'],
    answer: 1,
    explanation: 'Untuk 2 mol N₂ dibutuhkan 6 mol H₂, sedangkan tersedia hanya 3 mol H₂. Jadi H₂ adalah pereaksi pembatas dan menghasilkan (2/3) × 3 = 2 mol NH₃.'
  },
  {
    id: 'stoikiometri-pereaksi-pembatas-2',
    topic: 'stoikiometri-pereaksi-pembatas',
    difficulty: 'menengah',
    question: 'Dari perhitungan stoikiometri, reaksi diharapkan menghasilkan massa produk teoretis 50,0 gram. Setelah disaring dan dikeringkan, produk aktual yang diperoleh adalah 42,5 gram. Persen hasil (% Yield) reaksi tersebut adalah …',
    options: ['75%', '80%', '85%', '92,5%'],
    answer: 2,
    explanation: '% Yield = (42,5 / 50,0) × 100% = 85%.'
  },
  {
    id: 'stoikiometri-pereaksi-pembatas-3',
    topic: 'stoikiometri-pereaksi-pembatas',
    difficulty: 'dasar',
    question: 'Pada proses pemurnian dan elektrolisis aluminium Hall–Héroult, fungsi pelarutan alumina (Al₂O₃) murni hasil Proses Bayer ke dalam kriolit cair (Na₃AlF₆) adalah …',
    options: [
      'mengikat pengotor sulfur menjadi terak CaS',
      'menurunkan titik leleh alumina dari sekitar 2.050 °C menjadi sekitar 950 °C sehingga hemat energi listrik',
      'mengubah karbon dioksida menjadi amonia cair',
      'meningkatkan kelarutan silika dan besi oksida dalam air'
    ],
    answer: 1,
    explanation: 'Kriolit cair Na₃AlF₆ bertindak sebagai pelarut fluks pada sel Hall–Héroult untuk menurunkan titik leleh Al₂O₃ dari 2.050 °C ke ~950 °C.'
  },
  {
    id: 'stoikiometri-pereaksi-pembatas-4',
    topic: 'stoikiometri-pereaksi-pembatas',
    difficulty: 'menengah',
    question: 'Diketahui sebanyak 2,0 mol gas amonia (NH₃) pada kondisi standar STP (0 °C, 1 atm) serta Tetapan Avogadro N_A = 6,022 × 10²³ mol⁻¹. Volume gas NH₃ pada STP dan jumlah molekulnya berturut-turut adalah …',
    options: [
      '22,4 L dan 6,022 × 10²³ molekul',
      '44,8 L dan 1,2044 × 10²⁴ molekul',
      '44,8 L dan 6,022 × 10²³ molekul',
      '11,2 L dan 3,011 × 10²³ molekul'
    ],
    answer: 1,
    explanation: 'Volume STP = n × 22,4 = 2,0 × 22,4 = 44,8 L. Jumlah molekul = n × N_A = 2,0 × 6,022×10²³ = 1,2044 × 10²⁴ molekul.'
  },

  // 82. sifat-koligatif-larutan (Kimia)
  {
    id: 'sifat-koligatif-larutan-1',
    topic: 'sifat-koligatif-larutan',
    difficulty: 'dasar',
    question: 'Sebanyak 1,0 molal larutan elektrolit kuat CaCl₂ (terdisosiasi sempurna menjadi 3 ion, i = 3) dilarutkan dalam air (K_f = 1,86 °C/m). Titik beku larutan tersebut turun menjadi …',
    options: ['−1,86 °C', '−3,72 °C', '−5,58 °C', '+5,58 °C'],
    answer: 2,
    explanation: 'ΔT_f = K_f · m · i = 1,86 × 1,0 × 3 = 5,58 °C. Maka titik beku larutan = 0 − 5,58 = −5,58 °C.'
  },
  {
    id: 'sifat-koligatif-larutan-2',
    topic: 'sifat-koligatif-larutan',
    difficulty: 'menengah',
    question: 'Pada konsentrasi molar dan suhu yang sama (0,1 M, 27 °C), larutan manakah yang memiliki tekanan osmotik π = M·R·T·i paling tinggi?',
    options: ['Glukosa C₆H₁₂O₆ (i = 1)', 'Urea CO(NH₂)₂ (i = 1)', 'Natrium Klorida NaCl (i ≈ 2)', 'Magnesium Klorida MgCl₂ (i ≈ 3)'],
    answer: 3,
    explanation: 'Tekanan osmotik berbanding lurus dengan faktor van ’t Hoff i. MgCl₂ terionisasi menghasilkan 3 ion (Mg²⁺ + 2Cl⁻) sehingga memiliki nilai π tertinggi.'
  },

  // 83. hukum-laju-arrhenius (Kimia)
  {
    id: 'hukum-laju-arrhenius-1',
    topic: 'hukum-laju-arrhenius',
    difficulty: 'dasar',
    question: 'Dalam bentuk linear Persamaan Arrhenius ln(k) = ln(A) − (Eₐ / R) · (1/T), kemiringan (gradien) garis plot ln(k) terhadap 1/T menyatakan nilai …',
    options: ['+Eₐ', '−Eₐ / R', 'A · R', '−ln(A)'],
    answer: 1,
    explanation: 'Dengan menyamakan y = ln(k) dan x = 1/T, gradien garis lurus m = −Eₐ / R sehingga energi aktivasi Eₐ = −m · R.'
  },
  {
    id: 'hukum-laju-arrhenius-2',
    topic: 'hukum-laju-arrhenius',
    difficulty: 'menengah',
    question: 'Apabila katalis ditambahkan ke dalam reaktor pada suhu T konstan sehingga energi aktivasi Eₐ turun dari 70 kJ/mol menjadi 50 kJ/mol, pengaruh langsung terhadap konstanta laju reaksi k = A·exp(−Eₐ/RT) adalah …',
    options: ['konstanta laju k meningkat tajam secara eksponensial', 'konstanta laju k mengecil setengahnya', 'energi aktivasi naik dua kali lipat', 'nilai ΔH reaksi berubah menjadi positif'],
    answer: 0,
    explanation: 'Penurunan Eₐ memperkecil nilai negatif eksponen −Eₐ/(RT), menyebabkan faktor e^(−Eₐ/RT) dan konstanta laju k melonjak tajam.'
  },

  // 84. induksi-faraday-transformator (Fisika)
  {
    id: 'induksi-faraday-transformator-1',
    topic: 'induksi-faraday-transformator',
    difficulty: 'dasar',
    question: 'Fluks magnetik yang menembus kumparan 200 lilitan berubah secara seragam dari 0,08 Wb menjadi 0,02 Wb dalam waktu 0,04 detik. Besar GGL induksi rata-rata |ε| = N |ΔΦ/Δt| adalah …',
    options: ['150 V', '300 V', '600 V', '1.200 V'],
    answer: 1,
    explanation: '|ε| = 200 × |(0,02 − 0,08) / 0,04| = 200 × (0,06 / 0,04) = 200 × 1,5 = 300 V.'
  },
  {
    id: 'induksi-faraday-transformator-2',
    topic: 'induksi-faraday-transformator',
    difficulty: 'menengah',
    question: 'Transformator ideal memiliki N_p = 1.000 lilitan primer dengan tegangan masukan V_p = 220 V dan lilitan sekunder N_s = 100 lilitan yang memikul beban 22 Ω. Tegangan sekunder V_s dan arus primer I_p berturut-turut adalah …',
    options: ['V_s = 22 V, I_p = 0,1 A', 'V_s = 22 V, I_p = 1,0 A', 'V_s = 2.200 V, I_p = 10 A', 'V_s = 110 V, I_p = 0,5 A'],
    answer: 0,
    explanation: 'V_s = V_p(N_s/N_p) = 220 × (100/1000) = 22 V. Arus sekunder I_s = 22 / 22 = 1,0 A, sehingga arus primer I_p = I_s(N_s/N_p) = 1,0 × 0,1 = 0,1 A.'
  },

  // 85. gravitasi-orbit-kepler (Fisika)
  {
    id: 'gravitasi-orbit-kepler-1',
    topic: 'gravitasi-orbit-kepler',
    difficulty: 'dasar',
    question: 'Jika kecepatan orbit melingkar sebuah satelit di ketinggian tertentu adalah v_orb = 7,5 km/s, kecepatan lepas minimum (escape velocity) agar wahana keluar dari sumur gravitasi planet dari titik orbit tersebut adalah …',
    options: ['3,75 km/s', '7,50 km/s', '7,5√2 km/s (sekitar 10,6 km/s)', '15,0 km/s'],
    answer: 2,
    explanation: 'Kecepatan lepas memenuhi v_esc = √(2GM/r) = √2 · v_orb ≈ 1,414 × 7,5 ≈ 10,61 km/s.'
  },
  {
    id: 'gravitasi-orbit-kepler-2',
    topic: 'gravitasi-orbit-kepler',
    difficulty: 'menengah',
    question: 'Menurut Hukum III Kepler T² ∝ r³, apabila planet A mengorbit Matahari pada jari-jari r_A = 4 AU (satuan astronomi) dibanding Bumi pada r_B = 1 AU dengan periode 1 tahun, periode orbit planet A adalah …',
    options: ['2 tahun', '4 tahun', '8 tahun', '16 tahun'],
    answer: 2,
    explanation: '(T_A / T_B)² = (r_A / r_B)³ = 4³ = 64 ⇒ T_A = √64 = 8 tahun.'
  },

  // 86. distilasi-mccabe-thiele (Teknik Kimia & Sistem)
  {
    id: 'distilasi-mccabe-thiele-1',
    topic: 'distilasi-mccabe-thiele',
    difficulty: 'dasar',
    question: 'Dalam metode McCabe–Thiele, gradien garis operasi seksi pengayaan (rectifying section) pada kolom distilasi dengan rasio refluks R = L / D adalah …',
    options: ['R', 'R / (R + 1)', '(R + 1) / R', '1 / R'],
    answer: 1,
    explanation: 'Persamaan garis operasi atas McCabe–Thiele adalah y_{n+1} = [R / (R + 1)] xₙ + x_D / (R + 1), sehingga kemiringannya bernilai R / (R + 1).'
  },
  {
    id: 'distilasi-mccabe-thiele-2',
    topic: 'distilasi-mccabe-thiele',
    difficulty: 'menengah',
    question: 'Jika rasio refluks operasi R kolom distilasi dinaikkan di atas rasio refluks minimum (R > R_min), dampak langsung terhadap kebutuhan jumlah stage teoretis (tray) dan beban kondensor–reboiler adalah …',
    options: [
      'jumlah tray teoretis berkurang, tetapi beban energi kondensor/reboiler meningkat',
      'jumlah tray teoretis naik menuju tak hingga',
      'kemurnian distilat x_D otomatis turun menjadi nol',
      'kurva kesetimbangan VLE berubah menjadi garis lurus y = x'
    ],
    answer: 0,
    explanation: 'Refluks yang lebih tinggi menjauhkan garis operasi dari kurva kesetimbangan sehingga jumlah stage pemisahan yang diperlukan lebih sedikit, dengan kompensasi konsumsi kalor reboiler & pendingin lebih besar.'
  },

  // 87. kurva-sn-fatik (Mekanika Teknik)
  {
    id: 'kurva-sn-fatik-1',
    topic: 'kurva-sn-fatik',
    difficulty: 'dasar',
    question: 'Komponen poros baja paduan berputar memiliki kekuatan tarik S_ut = 600 MPa dan batas tahan fatik S_e = 250 MPa. Jika tegangan rata-rata σ_m = 0 (beban bolak-balik murni) dan amplitudo tegangan kerja σ_a = 125 MPa, faktor keamanan fatik Goodman n_f bernilai …',
    options: ['1,2', '2,0', '2,4', '4,8'],
    answer: 1,
    explanation: 'Untuk σ_m = 0, rumus Goodman menjadi 1/n_f = σ_a / S_e = 125 / 250 = 0,5 ⇒ n_f = 2,0.'
  },
  {
    id: 'kurva-sn-fatik-2',
    topic: 'kurva-sn-fatik',
    difficulty: 'menengah',
    question: 'Berdasarkan kriteria kelelahan Goodman 1/n_f = σ_a/S_e + σ_m/S_ut, jika tegangan tarik rata-rata (mean stress σ_m > 0) pada pegas ditingkatkan, maka batas amplitudo tegangan siklik σ_a yang diizinkan agar tidak patah lelah akan …',
    options: ['meningkat secara kuadratis', 'tetap konstan tidak berubah', 'menurun secara linear menuju nol saat σ_m mendekati S_ut', 'berubah menjadi tak terhingga'],
    answer: 2,
    explanation: 'Persamaan garis Goodman σ_a = S_e(1 − σ_m/S_ut) menurun linear: semakin besar tegangan tarik rata-rata σ_m, semakin kecil amplitudo siklik σ_a yang mampu ditahan material.'
  },

  // 88. pompa-sentrifugal-hq (Teknik Mesin)
  {
    id: 'pompa-sentrifugal-hq-1',
    topic: 'pompa-sentrifugal-hq',
    difficulty: 'dasar',
    question: 'Kurva karakteristik pompa H_p = 40 − 0,01 Q² melayani jaringan pipa dengan kurva sistem H_s = 13 + 0,02 Q² (H dalam meter, Q dalam m³/jam). Debit kerja Q_op sistem pompa tersebut adalah …',
    options: ['20 m³/jam', '30 m³/jam', '40 m³/jam', '52 m³/jam'],
    answer: 1,
    explanation: 'Titik kerja H_p = H_s ⇒ 40 − 0,01 Q² = 13 + 0,02 Q² ⇒ 0,03 Q² = 27 ⇒ Q² = 900 ⇒ Q_op = 30 m³/jam.'
  },
  {
    id: 'pompa-sentrifugal-hq-2',
    topic: 'pompa-sentrifugal-hq',
    difficulty: 'menengah',
    question: 'Untuk mencegah kerusakan impeler pompa sentrifugal akibat kavitasi (pembentukan dan pecahnya gelembung uap di sisi isap), syarat desain mutlak antara NPSH tersedia (NPSH_a) dan NPSH yang disyaratkan pompa (NPSH_r) adalah …',
    options: ['NPSH_a selalu lebih besar dari NPSH_r', 'NPSH_a harus tepat sama dengan nol', 'NPSH_a lebih kecil dari NPSH_r', 'NPSH tidak bergantung pada tekanan uap fluida'],
    answer: 0,
    explanation: 'Agar fluida tidak mendidih pada tekanan rendah di mata isap impeler, Net Positive Suction Head Tersedia (NPSH_a) wajib melampaui NPSH_r ditambah margin aman.'
  },

  // 89. siklus-refrigerasi-cop (Teknik Mesin)
  {
    id: 'siklus-refrigerasi-cop-1',
    topic: 'siklus-refrigerasi-cop',
    difficulty: 'dasar',
    question: 'Sebuah chiller industri menyerap kalor Q̇_L = 21 kW dari air dingin dengan mengonsumsi daya listrik kompresor Ẇ_in = 6 kW. Coefficient of Performance (COP_R) mesin pendingin tersebut adalah …',
    options: ['0,29', '2,5', '3,5', '4,5'],
    answer: 2,
    explanation: 'COP_R = Q̇_L / Ẇ_in = 21 / 6 = 3,5.'
  },
  {
    id: 'siklus-refrigerasi-cop-2',
    topic: 'siklus-refrigerasi-cop',
    difficulty: 'menengah',
    question: 'Jika mesin pendingin memiliki COP_R = 3,5 dan daya masukan kompresor 4 kW, besar laju kalor Q̇_H yang harus dibuang oleh kondensor ke udara luar adalah …',
    options: ['10 kW', '14 kW', '18 kW', '22 kW'],
    answer: 2,
    explanation: 'Kapasitas pendinginan Q̇_L = COP_R × Ẇ_in = 3,5 × 4 = 14 kW. Dari kekekalan energi Q̇_H = Q̇_L + Ẇ_in = 14 + 4 = 18 kW.'
  },

  // 90. rembesan-aliran-tanah (Teknik Sipil)
  {
    id: 'rembesan-aliran-tanah-1',
    topic: 'rembesan-aliran-tanah',
    difficulty: 'dasar',
    question: 'Rembesan di bawah bendungan dengan beda tinggi muka air ΔH = 10 m, koefisien permeabilitas tanah k = 3 × 10⁻⁵ m/s, jumlah saluran aliran N_f = 4, dan jumlah penurunan potensial N_d = 12 memiliki debit rembesan per meter lebar bendungan sebesar …',
    options: ['1,0 × 10⁻⁵ m³/(s·m)', '1,0 × 10⁻⁴ m³/(s·m)', '3,6 × 10⁻⁴ m³/(s·m)', '9,0 × 10⁻⁴ m³/(s·m)'],
    answer: 1,
    explanation: 'q = k · ΔH · (N_f / N_d) = 3×10⁻⁵ × 10 × (4 / 12) = 3×10⁻⁴ × (1/3) = 1,0 × 10⁻⁴ m³/(s·m).'
  },
  {
    id: 'rembesan-aliran-tanah-2',
    topic: 'rembesan-aliran-tanah',
    difficulty: 'menengah',
    question: 'Tujuan utama pemasangan dinding turap potong (sheet pile cut-off) di bawah fondasi bendungan beton pada tanah berpasir adalah …',
    options: [
      'memperpanjang lintasan rembesan guna menurunkan gradien hidrolik keluar dan mencegah erosi piping',
      'memperbesar koefisien permeabilitas k tanah dasar',
      'menghilangkan seluruh gaya berat beton bendungan',
      'meningkatkan tekanan uplift di bagian hilir'
    ],
    answer: 0,
    explanation: 'Turap potong memaksa air menempuh jalur rembesan lebih panjang (menambah N_d) sehingga gradien keluar i_exit mengecil dan mencegah erosi buluh (piping).'
  },

  // 91. penyeimbangan-lini-perakitan (Teknik Industri)
  {
    id: 'penyeimbangan-lini-perakitan-1',
    topic: 'penyeimbangan-lini-perakitan',
    difficulty: 'dasar',
    question: 'Pabrik beroperasi 400 menit efektif per shift untuk memproduksi target 200 unit komponen. Takt Time lini perakitan tersebut adalah …',
    options: ['60 detik/unit', '90 detik/unit', '120 detik/unit', '150 detik/unit'],
    answer: 2,
    explanation: 'T_takt = Waktu tersedia / Target output = (400 × 60 detik) / 200 unit = 24.000 / 200 = 120 detik/unit.'
  },
  {
    id: 'penyeimbangan-lini-perakitan-2',
    topic: 'penyeimbangan-lini-perakitan',
    difficulty: 'menengah',
    question: 'Lini perakitan memiliki 5 stasiun kerja dengan total seluruh waktu tugas Σtᵢ = 200 detik dan waktu stasiun terlama (bottleneck) 50 detik. Efisiensi keseimbangan lini (η_lini) bernilai …',
    options: ['75%', '80%', '85%', '90%'],
    answer: 1,
    explanation: 'η_lini = Σtᵢ / (K × T_bottleneck) × 100% = [200 / (5 × 50)] × 100% = (200 / 250) × 100% = 80%.'
  },

  // 92. motor-induksi-torsi-slip (Teknik Elektro)
  {
    id: 'motor-induksi-torsi-slip-1',
    topic: 'motor-induksi-torsi-slip',
    difficulty: 'dasar',
    question: 'Motor induksi 3-fasa 4-kutub yang terhubung ke sumber frekuensi 50 Hz memiliki kecepatan medan putar sinkron n_s sebesar …',
    options: ['750 rpm', '1.000 rpm', '1.500 rpm', '3.000 rpm'],
    answer: 2,
    explanation: 'n_s = 120 · f / P = (120 × 50) / 4 = 6.000 / 4 = 1.500 rpm.'
  },
  {
    id: 'motor-induksi-torsi-slip-2',
    topic: 'motor-induksi-torsi-slip',
    difficulty: 'menengah',
    question: 'Jika kecepatan sinkron motor 1.500 rpm dan rotor berputar pada beban penuh dengan slip s = 4% (0,04), kecepatan putaran poros rotor n_r adalah …',
    options: ['1.380 rpm', '1.440 rpm', '1.460 rpm', '1.485 rpm'],
    answer: 1,
    explanation: 'n_r = n_s (1 − s) = 1.500 × (1 − 0,04) = 1.500 × 0,96 = 1.440 rpm.'
  },

  // 93. absorpsi-gas-packed-tower (Teknik Kimia & Sistem)
  {
    id: 'absorpsi-gas-packed-tower-1',
    topic: 'absorpsi-gas-packed-tower',
    difficulty: 'dasar',
    question: 'Menara absorpsi berkemasan dirancang memiliki Tinggi Unit Transfer H_OG = 0,50 m dan membutuhkan N_OG = 6,4 unit transfer. Tinggi total hamparan packing Z menara adalah …',
    options: ['2,8 m', '3,2 m', '6,9 m', '12,8 m'],
    answer: 1,
    explanation: 'Z = H_OG · N_OG = 0,50 × 6,4 = 3,2 m.'
  },
  {
    id: 'absorpsi-gas-packed-tower-2',
    topic: 'absorpsi-gas-packed-tower',
    difficulty: 'menengah',
    question: 'Dalam desain kolom absorpsi gas dengan garis kesetimbangan y* = m·x, agar pemisahan tinggi dapat dicapai secara ekonomis tanpa menyentuh titik jepit (pinch), nilai faktor absorpsi A = L/(m·G) sebaiknya memenuhi …',
    options: ['A < 0,5', 'A tepat nol', 'A > 1,0 (lazimnya 1,2 – 2,0)', 'A negatif'],
    answer: 2,
    explanation: 'Faktor absorpsi A = L/(mG) > 1 menjamin kemiringan garis operasi lebih curam daripada kurva kesetimbangan sehingga gaya dorong transfer massa tetap terbuka hingga puncak kolom.'
  },

  // 94. peluruhan-radioaktif-nuklir (Fisika)
  {
    id: 'peluruhan-radioaktif-nuklir-1',
    topic: 'peluruhan-radioaktif-nuklir',
    difficulty: 'dasar',
    question: 'Isotop Kobalt-60 memiliki waktu paruh sekitar 5,3 tahun. Jika massa awal sampel adalah 80 gram, massa Kobalt-60 yang tersisa setelah 15,9 tahun (3 kali waktu paruh) adalah …',
    options: ['20 gram', '10 gram', '5 gram', '0 gram'],
    answer: 1,
    explanation: 'Setelah n = 15,9 / 5,3 = 3 waktu paruh: N(t) = 80 × (1/2)³ = 80 / 8 = 10 gram.'
  },
  {
    id: 'peluruhan-radioaktif-nuklir-2',
    topic: 'peluruhan-radioaktif-nuklir',
    difficulty: 'menengah',
    question: 'Sebuah fosil purba diukur hanya menyisakan 12,5% (seperdelapan) kadar Karbon-14 dibanding sampel organisme hidup (waktu paruh ¹⁴C = 5.730 tahun). Perkiraan umur fosil tersebut adalah …',
    options: ['5.730 tahun', '11.460 tahun', '17.190 tahun', '22.920 tahun'],
    answer: 2,
    explanation: '12,5% = 1/8 = (1/2)³, berarti sudah berlalu n = 3 waktu paruh: t = 3 × 5.730 = 17.190 tahun.'
  },

  // 95. gelombang-berdiri-akustik (Fisika)
  {
    id: 'gelombang-berdiri-akustik-1',
    topic: 'gelombang-berdiri-akustik',
    difficulty: 'dasar',
    question: 'Seutas tali panjang 1,0 m terikat di kedua ujungnya dan bergetar pada harmonik ke-3 dengan cepat rambat gelombang 120 m/s. Frekuensi getaran tali f₃ bernilai …',
    options: ['60 Hz', '120 Hz', '180 Hz', '360 Hz'],
    answer: 2,
    explanation: 'Untuk tali terikat dua ujung, f_n = n·v/(2L) = (3 × 120) / (2 × 1,0) = 360 / 2 = 180 Hz.'
  },
  {
    id: 'gelombang-berdiri-akustik-2',
    topic: 'gelombang-berdiri-akustik',
    difficulty: 'menengah',
    question: 'Pipa organa tertutup salah satu ujungnya beresonansi dengan nada dasar f₁ = 150 Hz. Frekuensi nada atas berikutnya yang dapat dihasilkan pipa organa tertutup tersebut adalah …',
    options: ['225 Hz', '300 Hz', '450 Hz', '600 Hz'],
    answer: 2,
    explanation: 'Pipa organa tertutup hanya menghasilkan harmonik ganjil (1, 3, 5, ...), sehingga nada atas pertamanya adalah f₃ = 3 × f₁ = 3 × 150 = 450 Hz.'
  },

  // 96. diagram-fasa-pt (Kimia)
  {
    id: 'diagram-fasa-pt-1',
    topic: 'diagram-fasa-pt',
    difficulty: 'dasar',
    question: 'Pada diagram fasa P–T zat murni, titik pertemuan tempat fasa padat, cair, dan gas dapat hadir dalam kesetimbangan secara bersamaan disebut …',
    options: ['Titik Didih Normal', 'Titik Tripel', 'Titik Kritis', 'Titik Inversi'],
    answer: 1,
    explanation: 'Titik Tripel adalah koordinat unik (T, P) di mana ketiga kurva batas fasa (sublimasi, leleh, uap) bertemu dan ketiga wujud berada dalam kesetimbangan.'
  },
  {
    id: 'diagram-fasa-pt-2',
    topic: 'diagram-fasa-pt',
    difficulty: 'menengah',
    question: 'Mengapa es kering (CO₂ padat) langsung menyublim menjadi gas pada tekanan atmosfer 1 atm tanpa mencair lebih dulu?',
    options: [
      'karena tekanan titik tripel CO₂ berada di 5,11 atm (> 1 atm)',
      'karena titik kritis CO₂ bernilai negatif',
      'karena CO₂ memiliki kemiringan garis leleh negatif seperti air',
      'karena tekanan 1 atm melampaui tekanan kritis CO₂'
    ],
    answer: 0,
    explanation: 'Fasa cair CO₂ hanya stabil pada tekanan di atas tekanan titik tripelnya (5,11 atm); pada 1 atm pemanasan langsung melintasi kurva sublimasi padat → gas.'
  },

  // 97. deret-fourier-harmonik (Kalkulus)
  {
    id: 'deret-fourier-harmonik-1',
    topic: 'deret-fourier-harmonik',
    difficulty: 'dasar',
    question: 'Fungsi gelombang kotak ganjil f(x) = −f(−x) diekspansi menggunakan Deret Fourier. Suku deret trigonometri manakah yang seluruh koefisiennya pasti bernilai nol?',
    options: ['koefisien sinus bₙ', 'koefisien kosinus aₙ (termasuk a₀)', 'harmonik ganjil n = 1, 3, 5', 'semua koefisien frekuensi'],
    answer: 1,
    explanation: 'Karena f(x) fungsi ganjil dan cos(nx) fungsi genap, hasil perkalian f(x)cos(nx) ganjil sehingga integral pada [−π, π] seluruh koefisien aₙ bernilai nol.'
  },
  {
    id: 'deret-fourier-harmonik-2',
    topic: 'deret-fourier-harmonik',
    difficulty: 'menengah',
    question: 'Lonjakan berosilasi stabil sekitar 8,9% dari tinggi lompatan di sekitar titik diskontinuitas gelombang kotak saat diaproksimasi dengan jumlahan parsial Deret Fourier berhingga disebut …',
    options: ['Efek Doppler', 'Fenomena Gibbs', 'Aturan L’Hôpital', 'Teorema Rolle'],
    answer: 1,
    explanation: 'Fenomena Gibbs merupakan overshoot ~8,9% di dekat titik diskontinuitas loncatan yang tetap bertahan meskipun jumlah suku harmonik N diperbesar.'
  },

  // 98. uji-hipotesis-statistik (Data & Peluang)
  {
    id: 'uji-hipotesis-statistik-1',
    topic: 'uji-hipotesis-statistik',
    difficulty: 'dasar',
    question: 'Dalam uji hipotesis statistik pada taraf signifikansi α = 0,05, apabila perhitungan data sampel menghasilkan nilai p-value = 0,012, keputusan statistik yang benar adalah …',
    options: ['gagal menolak H₀ karena p < α', 'menolak H₀ karena bukti sampel signifikan pada taraf 5%', 'menaikkan α menjadi 0,001', 'menyimpulkan H₀ pasti benar 100%'],
    answer: 1,
    explanation: 'Karena p-value = 0,012 < α = 0,05, probabilitas hasil teramati terjadi secara kebetulan sangat kecil sehingga H₀ ditolak.'
  },
  {
    id: 'uji-hipotesis-statistik-2',
    topic: 'uji-hipotesis-statistik',
    difficulty: 'menengah',
    question: 'Jika ukuran sampel n diperbesar 4 kali lipat (misalnya dari n = 16 menjadi n = 64) sementara standar deviasi populasi σ dan taraf α tetap, maka Standard Error (SE = σ/√n) akan menjadi …',
    options: ['4 kali lebih besar', '2 kali lebih besar', 'setengah kali semula (daya uji 1 − β meningkat)', 'seperempat kali semula'],
    answer: 2,
    explanation: 'SE berbanding terbalik dengan √n; menaikkan n menjadi 4n membuat √n menjadi 2√n sehingga SE menyusut separuhnya dan daya statistik (1 − β) meningkat tajam.'
  },

  // 99. diferensiasi-implisit (Kalkulus)
  {
    id: 'diferensiasi-implisit-1',
    topic: 'diferensiasi-implisit',
    difficulty: 'dasar',
    question: 'Diberikan persamaan kurva lingkaran x² + y² = 25. Menggunakan diferensiasi implisit, nilai gradien garis singgung dy/dx di titik (3, 4) serta persamaan garis singgungnya adalah …',
    options: [
      'm = +3/4 dan 3x − 4y = −7',
      'm = −3/4 dan 3x + 4y = 25',
      'm = −4/3 dan 4x + 3y = 24',
      'm = +4/3 dan 4x − 3y = 0'
    ],
    answer: 1,
    explanation: 'Turunkan kedua ruas: 2x + 2y(dy/dx) = 0 ⇒ dy/dx = −x/y. Di (3, 4), gradien m = −3/4 sehingga y − 4 = (−3/4)(x − 3) ⇒ 3x + 4y = 25.'
  },
  {
    id: 'diferensiasi-implisit-2',
    topic: 'diferensiasi-implisit',
    difficulty: 'menengah',
    question: 'Pada sistem kompresor pneumatik berlaku hubungan gas isotermal PV = C. Jika tekanan P = 800 kPa dan volume tangki V = 20 liter, laju perubahan tekanan terhadap volume dP/dV adalah …',
    options: ['−20 kPa/liter', '−40 kPa/liter', '+40 kPa/liter', '−160 kPa/liter'],
    answer: 1,
    explanation: 'Turunkan PV = C terhadap V memakai aturan perkalian: P + V(dP/dV) = 0 ⇒ dP/dV = −P/V = −800 / 20 = −40 kPa/liter.'
  },

  // 100. analisis-gravimetri (Kimia)
  {
    id: 'analisis-gravimetri-1',
    topic: 'analisis-gravimetri',
    difficulty: 'dasar',
    question: 'Dalam analisis gravimetri air boiler, terbentuk endapan AgCl murni bermassa 0,287 g (diketahui A_r Cl = 35,5 dan M_r AgCl = 143,5). Massa ion klorida (Cl⁻) dalam sampel air tersebut adalah …',
    options: ['0,0355 gram', '0,0710 gram', '0,1420 gram', '0,2160 gram'],
    answer: 1,
    explanation: 'Massa Cl⁻ = Faktor Gravimetri × m(AgCl) = (35,5 / 143,5) × 0,287 = 0,0710 gram.'
  },
  {
    id: 'analisis-gravimetri-2',
    topic: 'analisis-gravimetri',
    difficulty: 'menengah',
    question: 'Ketika menimbang endapan AgCl yang seharusnya bermassa murni 1,000 g ternyata ikut terbawa 0,050 g zat pengotor (total tertimbang 1,050 g). Dampak kontaminasi pengotor tersebut terhadap perhitungan kadar analit Cl⁻ adalah …',
    options: [
      'kadar analit tidak berubah karena pengotor diabaikan',
      'kadar analit menjadi 5% lebih rendah dari nilai sebenarnya',
      'kadar analit menjadi 5% lebih tinggi dari nilai sebenarnya (galat positif)',
      'endapan langsung menguap habis pada suhu ruang'
    ],
    answer: 2,
    explanation: 'Pengotor menambah massa timbangan (+0,050 g dari 1,000 g = +5%), sehingga rumus % analit menghasilkan nilai kadar 5% lebih tinggi dari kadar sebenarnya.'
  },

  // 101. polinomial-akar (Aljabar SMA–Kuliah)
  {
    id: 'polinomial-akar-1',
    topic: 'polinomial-akar',
    difficulty: 'dasar',
    question: 'Menurut Teorema Sisa, sisa pembagian polinomial P(x) = x³ − 2x² + 4x − 5 oleh (x − 2) adalah …',
    options: ['−3', '3', '5', '11'],
    answer: 1,
    explanation: 'Berdasarkan Teorema Sisa, sisanya sama dengan P(2) = 2³ − 2(2²) + 4(2) − 5 = 8 − 8 + 8 − 5 = 3.'
  },
  {
    id: 'polinomial-akar-2',
    topic: 'polinomial-akar',
    difficulty: 'menengah',
    question: 'Jika (x − 1) merupakan salah satu faktor tepat dari P(x) = 2x³ + kx² − 5x + 1, nilai koefisien k adalah …',
    options: ['−2', '0', '2', '4'],
    answer: 2,
    explanation: 'Karena (x − 1) faktor, berlaku P(1) = 0 ⇒ 2(1) + k(1) − 5(1) + 1 = 0 ⇒ k − 2 = 0 ⇒ k = 2.'
  },

  // 102. bilangan-kompleks-argand (Aljabar SMA–Kuliah)
  {
    id: 'bilangan-kompleks-argand-1',
    topic: 'bilangan-kompleks-argand',
    difficulty: 'dasar',
    question: 'Modulus |z| dan letak kuadran dari bilangan kompleks z = −3 + 4i pada bidang Argand adalah …',
    options: ['|z| = 5 di Kuadran II', '|z| = 7 di Kuadran II', '|z| = 5 di Kuadran IV', '|z| = √7 di Kuadran I'],
    answer: 0,
    explanation: '|z| = √((−3)² + 4²) = √25 = 5; karena bagian real negatif (−3) dan imajiner positif (+4), titik berada di Kuadran II.'
  },
  {
    id: 'bilangan-kompleks-argand-2',
    topic: 'bilangan-kompleks-argand',
    difficulty: 'menengah',
    question: 'Menurut Teorema De Moivre, hasil dari (2∠30°)³ dalam bentuk kartesius adalah …',
    options: ['8i', '−8i', '6 + 6i', '8 + 0i'],
    answer: 0,
    explanation: '(2∠30°)³ = 2³ ∠ (3×30°) = 8∠90° = 8(cos 90° + i sin 90°) = 8(0 + i) = 8i.'
  },

  // 103. kalkulus-multivariabel-gradien (Kalkulus Kuliah)
  {
    id: 'kalkulus-multivariabel-gradien-1',
    topic: 'kalkulus-multivariabel-gradien',
    difficulty: 'menengah',
    question: 'Vektor gradien ∇f dari fungsi dua peubah f(x, y) = x²y + 3y² di titik (2, 1) adalah …',
    options: ['⟨4, 10⟩', '⟨2, 6⟩', '⟨4, 4⟩', '⟨10, 4⟩'],
    answer: 0,
    explanation: '∂f/∂x = 2xy ⇒ di (2,1) bernilai 2(2)(1) = 4; ∂f/∂y = x² + 6y ⇒ di (2,1) bernilai 4 + 6 = 10. Jadi ∇f = ⟨4, 10⟩.'
  },
  {
    id: 'kalkulus-multivariabel-gradien-2',
    topic: 'kalkulus-multivariabel-gradien',
    difficulty: 'tantangan',
    question: 'Pada peta kontur f(x, y) = C, sudut antara vektor gradien ∇f dengan vektor singgung kurva kontur di titik yang sama selalu …',
    options: ['0° (sejajar)', '45°', '90° (saling tegak lurus)', '180° (berlawanan)'],
    answer: 2,
    explanation: 'Sepanjang kurva kontur nilai f konstan sehingga df = ∇f · dr = 0; artinya vektor gradien ∇f selalu ortogonal (90°) terhadap garis singgung kontur.'
  },

  // 104. transformasi-laplace-ode (Kalkulus Kuliah)
  {
    id: 'transformasi-laplace-ode-1',
    topic: 'transformasi-laplace-ode',
    difficulty: 'menengah',
    question: 'Transformasi Laplace dari fungsi eksponensial f(t) = 5e^(−4t) untuk t ≥ 0 adalah …',
    options: ['5 / (s − 4)', '5 / (s + 4)', '5s / (s² + 16)', '4 / (s + 5)'],
    answer: 1,
    explanation: 'Dengan rumus baku L{e^(at)} = 1 / (s − a) dengan a = −4, diperoleh L{5e^(−4t)} = 5 / (s + 4).'
  },
  {
    id: 'transformasi-laplace-ode-2',
    topic: 'transformasi-laplace-ode',
    difficulty: 'tantangan',
    question: 'Sebuah sistem orde-2 mempunyai penyebut fungsi alih s² + 8s + 16 = 0. Respons transiennya termasuk kategori …',
    options: ['Underdamped (ζ < 1)', 'Critically Damped (ζ = 1)', 'Overdamped (ζ > 1)', 'Tak Stabil (kutub kanan)'],
    answer: 1,
    explanation: 'ωₙ² = 16 ⇒ ωₙ = 4 rad/s; 2ζωₙ = 8 ⇒ 8ζ = 8 ⇒ ζ = 1,0 (dua kutub kembar di s = −4, Critically Damped).'
  },

  // 105. integrasi-numerik-galat (Kalkulus Kuliah)
  {
    id: 'integrasi-numerik-galat-1',
    topic: 'integrasi-numerik-galat',
    difficulty: 'menengah',
    question: 'Jika langkah pias h diperkecil menjadi setengahnya (jumlah pias n digandakan), galat pemotongan global Aturan Trapesium O(h²) dan Simpson 1/3 O(h⁴) berturut-turut menyusut menjadi …',
    options: ['1/2 kali dan 1/4 kali', '1/4 kali dan 1/16 kali', '1/8 kali dan 1/32 kali', 'tetap sama'],
    answer: 1,
    explanation: 'Untuk h_baru = h/2, (h/2)² = ¼h² (Trapesium 4× lebih teliti) dan (h/2)⁴ = 1/16 h⁴ (Simpson 1/3 16× lebih teliti).'
  },
  {
    id: 'integrasi-numerik-galat-2',
    topic: 'integrasi-numerik-galat',
    difficulty: 'menengah',
    question: 'Aturan Simpson 1/3 memodelkan tiap pasangan pias dengan kurva parabola dan mewajibkan jumlah sub-interval n harus berupa bilangan …',
    options: ['prima', 'ganjil', 'genap positif (2, 4, 6, …)', 'kelipatan 3'],
    answer: 2,
    explanation: 'Setiap segmen parabola Simpson 1/3 membutuhkan 2 pias (3 titik), sehingga total jumlah sub-interval n wajib genap.'
  },

  // 106. aljabar-linear-eigen (Geometri Kuliah)
  {
    id: 'aljabar-linear-eigen-1',
    topic: 'aljabar-linear-eigen',
    difficulty: 'menengah',
    question: 'Matriks A = [[6, 0], [0, 3]] memiliki nilai eigen λ₁ dan λ₂ berturut-turut sebesar …',
    options: ['0 dan 0', '6 dan 3', '9 dan 18', '2 dan 1'],
    answer: 1,
    explanation: 'Nilai eigen matriks diagonal langsung terbaca dari entri diagonal utamanya: λ₁ = 6 dan λ₂ = 3.'
  },
  {
    id: 'aljabar-linear-eigen-2',
    topic: 'aljabar-linear-eigen',
    difficulty: 'tantangan',
    question: 'Suatu matriks A berukuran 2×2 memiliki trace tr(A) = 8 dan determinan det(A) = 15. Kedua nilai eigen matriks tersebut adalah …',
    options: ['1 dan 15', '3 dan 5', '2 dan 6', '−3 dan −5'],
    answer: 1,
    explanation: 'Persamaan karakteristik λ² − tr(A)λ + det(A) = 0 ⇒ λ² − 8λ + 15 = 0 ⇒ (λ − 3)(λ − 5) = 0 ⇒ λ = 3 dan λ = 5.'
  },

  // 107. geometri-analitik-3d-bidang (Geometri SMA–Kuliah)
  {
    id: 'geometri-analitik-3d-bidang-1',
    topic: 'geometri-analitik-3d-bidang',
    difficulty: 'dasar',
    question: 'Hasil kali silang (cross product) antara vektor satuan i = ⟨1, 0, 0⟩ dan j = ⟨0, 1, 0⟩ adalah …',
    options: ['0', '1', 'k = ⟨0, 0, 1⟩', '−k = ⟨0, 0, −1⟩'],
    answer: 2,
    explanation: 'Menurut kaidah tangan kanan sistem koordinat ruang R³, i × j = k = ⟨0, 0, 1⟩.'
  },
  {
    id: 'geometri-analitik-3d-bidang-2',
    topic: 'geometri-analitik-3d-bidang',
    difficulty: 'menengah',
    question: 'Jarak terpendek dari titik asal O(0, 0, 0) menuju bidang 2x + 3y + 6z − 14 = 0 adalah …',
    options: ['2 satuan', '7 satuan', '14/11 satuan', '14 satuan'],
    answer: 0,
    explanation: 'd = |2(0) + 3(0) + 6(0) − 14| / √(2² + 3² + 6²) = 14 / √(4 + 9 + 36) = 14 / √49 = 14 / 7 = 2 satuan.'
  },

  // 108. kombinatorika-bayes (Data & Peluang SMA–Kuliah)
  {
    id: 'kombinatorika-bayes-1',
    topic: 'kombinatorika-bayes',
    difficulty: 'dasar',
    question: 'Jika peluang hari hujan P(H) = 0,30 dan peluang jalan macet jika hari hujan P(M|H) = 0,80, maka peluang gabungan hari ini hujan DAN jalan macet P(H ∩ M) adalah …',
    options: ['0,24', '0,50', '0,80', '1,10'],
    answer: 0,
    explanation: 'Dari aturan perkalian peluang bersyarat: P(H ∩ M) = P(M|H) · P(H) = 0,80 × 0,30 = 0,24 (24%).'
  },
  {
    id: 'kombinatorika-bayes-2',
    topic: 'kombinatorika-bayes',
    difficulty: 'menengah',
    question: 'Mengapa alat uji kualitas dengan akurasi 95% masih menghasilkan proporsi alarm palsu yang tinggi bila diterapkan pada batch dengan tingkat cacat sangat jarang (misal 1%)?',
    options: [
      'karena rumus Bayes mengabaikan sensitivitas alat',
      'karena populasi komponen baik sangat dominan (99%) sehingga 5% false positive dari 99% lebih besar daripada 95% true positive dari 1%',
      'karena peluang prior tidak boleh kurang dari 50%',
      'karena P(A|B) selalu sama dengan P(B|A)'
    ],
    answer: 1,
    explanation: 'Pada 1.000 sampel (10 cacat, 990 baik): TP = 9,5 sedangkan FP = 5% × 990 = 49,5 sehingga mayoritas hasil positif justru berasal dari populasi baik.'
  },

  // 109. desain-poros-asme (Teknik Mesin)
  {
    id: 'desain-poros-asme-1',
    topic: 'desain-poros-asme',
    difficulty: 'menengah',
    question: 'Pada poros berputar yang menyalurkan daya konstan 10 kW, jika putaran poros diturunkan menjadi separuhnya (misalnya dari 1.500 rpm menjadi 750 rpm) akibat pemasangan gearbox reduksi, torsi T pada poros menjadi …',
    options: ['setengahnya', 'tetap sama', '2 kali lipat lebih besar', '4 kali lipat lebih besar'],
    answer: 2,
    explanation: 'Karena T = P / ω = 9.549·P(kW)/n(rpm), menurunkan putaran n menjadi ½ kali pada daya sama menggandakan torsi menjadi 2 kali lipat.'
  },
  {
    id: 'desain-poros-asme-2',
    topic: 'desain-poros-asme',
    difficulty: 'tantangan',
    question: 'Mengapa menurut standar ASME alur pasak (keyway) atau pengurangan diameter mendadak pada poros memerlukan faktor konsentrasi tegangan K_f > 1 saat menghitung diameter poros?',
    options: [
      'karena baja menjadi lebih berat saat dibubut',
      'karena perubahan geometri tajam memusatkan tegangan lokal dan memicu retak kelelahan (fatigue) di bawah beban lentur bolak-balik',
      'karena torsi poros menjadi nol di sekitar alur pasak',
      'karena modulus elastisitas E turun menjadi setengahnya'
    ],
    answer: 1,
    explanation: 'Takik geometris pada alur pasak dan bahu poros meningkatkan tegangan puncak lokal sehingga mempercepat inisiasi retak fatik pada poros berputar.'
  },

  // 110. bantalan-gelinding-umur (Teknik Mesin)
  {
    id: 'bantalan-gelinding-umur-1',
    topic: 'bantalan-gelinding-umur',
    difficulty: 'menengah',
    question: 'Sebuah bantalan bola (p = 3) memiliki rating kapasitas dinamis C = 20 kN dan menerima beban ekuivalen murni P = 10 kN. Umur nominal L₁₀ bantalan tersebut adalah …',
    options: ['2 juta putaran', '4 juta putaran', '8 juta putaran', '16 juta putaran'],
    answer: 2,
    explanation: 'Menurut ISO 281 untuk ball bearing (p = 3): L₁₀ = (C / P)³ = (20 / 10)³ = 2³ = 8 juta putaran.'
  },
  {
    id: 'bantalan-gelinding-umur-2',
    topic: 'bantalan-gelinding-umur',
    difficulty: 'tantangan',
    question: 'Jika beban ekuivalen P pada suatu bantalan bola (p = 3) meningkat menjadi 2 kali lipat dari kondisi desain awal, umur pakai L₁₀ bantalan akan …',
    options: ['berkurang menjadi 1/2 kalinya', 'berkurang menjadi 1/4 kalinya', 'berkurang menjadi 1/8 kalinya (12,5%)', 'tetap sama'],
    answer: 2,
    explanation: 'Karena L₁₀ ∝ (1/P)³, menggandakan beban menjadi 2P memangkas umur menjadi (1/2)³ = 1/8 dari umur semula.'
  },

  // 111. transmisi-sabuk-v-rantai (Teknik Mesin)
  {
    id: 'transmisi-sabuk-v-rantai-1',
    topic: 'transmisi-sabuk-v-rantai',
    difficulty: 'dasar',
    question: 'Pulley motor D₁ = 120 mm berputar pada 1.500 rpm menggerakkan pulley kipas D₂ = 360 mm melalui sabuk-V tanpa selip. Kecepatan putar pulley kipas n₂ adalah …',
    options: ['4.500 rpm', '750 rpm', '500 rpm', '300 rpm'],
    answer: 2,
    explanation: 'Rasio reduksi i = D₂ / D₁ = 360 / 120 = 3, sehingga n₂ = n₁ / i = 1.500 / 3 = 500 rpm.'
  },
  {
    id: 'transmisi-sabuk-v-rantai-2',
    topic: 'transmisi-sabuk-v-rantai',
    difficulty: 'menengah',
    question: 'Mengapa sabuk-V mampu memindahkan torsi jauh lebih besar dibanding sabuk datar pada tegangan awal yang sama?',
    options: [
      'karena luas penampang sabuk-V selalu lebih lebar dari sabuk datar',
      'karena efek baji pada sisi miring alur pulley sudut β melipatgandakan gaya normal dan gesekan efektif sebesar 1 / sin(β/2)',
      'karena sabuk-V tidak menghasilkan panas saat melentur',
      'karena sabuk-V terbuat dari baja solid'
    ],
    answer: 1,
    explanation: 'Gaya tekan normal di kedua dinding miring alur pulley teramplifikasi oleh faktor 1/sin(β/2) ≈ 3,2 kali pada sudut alur 36°.'
  },

  // 112. sambungan-las-struktur (Teknik Mesin)
  {
    id: 'sambungan-las-struktur-1',
    topic: 'sambungan-las-struktur',
    difficulty: 'dasar',
    question: 'Untuk sambungan las fillet berkaki sama sisi dengan ukuran kaki las h = 10 mm, tebal leher efektif (effective throat) a bernilai …',
    options: ['5,00 mm', '7,07 mm', '10,00 mm', '14,14 mm'],
    answer: 1,
    explanation: 'Bidang keruntuhan geser minimum las fillet membentuk sudut 45° sehingga a = h · cos(45°) ≈ 0,707 × 10 = 7,07 mm.'
  },
  {
    id: 'sambungan-las-struktur-2',
    topic: 'sambungan-las-struktur',
    difficulty: 'tantangan',
    question: 'Pada sambungan las braket yang menerima gaya vertikal eksentrik sejauh e dari titik berat kelompok las, tegangan total tertinggi pada jalur las merupakan hasil superposisi vektor dari …',
    options: [
      'tegangan tekan beton dan gaya apung',
      'tegangan geser langsung primer (F/A_w) dan tegangan geser puntir sekunder (M·r/J)',
      'tegangan hoop silinder dan gaya sentrifugal',
      'tegangan listrik dan induksi termal'
    ],
    answer: 1,
    explanation: 'Beban eksentrik diurai menjadi gaya langsung F melalui sentroid (menghasilkan geser primer τ′) ditambah momen M = F·e (menghasilkan geser torsi τ″ = M·r/J).'
  },

  // 113. kopling-rem-gesek (Teknik Mesin)
  {
    id: 'kopling-rem-gesek-1',
    topic: 'kopling-rem-gesek',
    difficulty: 'menengah',
    question: 'Menurut asumsi keausan seragam (Uniform Wear: p·r = konstan) pada kopling pelat cincin radius dalam rᵢ = 60 mm dan radius luar rₒ = 100 mm, besar jari-jari gesek efektif r_f adalah …',
    options: ['40 mm', '80 mm', '82,5 mm', '160 mm'],
    answer: 1,
    explanation: 'Dalam teori Uniform Wear, jari-jari gesek efektif merupakan rata-rata aritmetika kedua radius: r_f = (rₒ + rᵢ)/2 = (100 + 60)/2 = 80 mm.'
  },
  {
    id: 'kopling-rem-gesek-2',
    topic: 'kopling-rem-gesek',
    difficulty: 'menengah',
    question: 'Di bagian manakah tekanan kontak lokal kampas kopling mencapai nilai maksimum menurut teori Uniform Wear (p·r = konstan)?',
    options: [
      'di tepi terluar r = rₒ',
      'di tepi terdalam r = rᵢ',
      'tepat di radius tengah r_f',
      'nol di seluruh permukaan'
    ],
    answer: 1,
    explanation: 'Karena p(r) = C / r berbanding terbalik terhadap radius, tekanan kontak p mencapai puncaknya saat radius r paling kecil yaitu di tepi dalam r = rᵢ.'
  },

  // 114. pegas-heliks-tekan (Teknik Mesin)
  {
    id: 'pegas-heliks-tekan-1',
    topic: 'pegas-heliks-tekan',
    difficulty: 'menengah',
    question: 'Jika diameter kawat d suatu pegas heliks digandakan (menjadi 2d) sementara diameter lilitan rata-rata D, jumlah lilitan aktif N_a, dan material G tetap, kekakuan pegas k akan menjadi …',
    options: ['2 kali lebih kaku', '4 kali lebih kaku', '8 kali lebih kaku', '16 kali lebih kaku'],
    answer: 3,
    explanation: 'Dari k = G d⁴ / (8 D³ N_a), kekakuan berbanding lurus pangkat empat diameter kawat: 2⁴ = 16 kali lipat.'
  },
  {
    id: 'pegas-heliks-tekan-2',
    topic: 'pegas-heliks-tekan',
    difficulty: 'tantangan',
    question: 'Mengapa rumus tegangan geser pegas heliks menggunakan faktor koreksi Wahl K_w > 1?',
    options: [
      'untuk memperhitungkan geser langsung F/A dan konsentrasi tegangan akibat kelengkungan kawat di sisi dalam lilitan',
      'untuk mengonversi satuan Newton ke Psi',
      'karena panjang padat pegas selalu lebih besar dari panjang bebas',
      'untuk menghilangkan pengaruh modulus geser G'
    ],
    answer: 0,
    explanation: 'Sisi dalam gulungan pegas memiliki panjang serat lebih pendek dibanding sisi luar sehingga terjadi konsentrasi tegangan geser puntir ditambah geser melintang langsung.'
  },

  // 115. roda-gigi-lurus-lewis (Teknik Mesin)
  {
    id: 'roda-gigi-lurus-lewis-1',
    topic: 'roda-gigi-lurus-lewis',
    difficulty: 'dasar',
    question: 'Sebuah roda gigi lurus berstandar metrik memiliki modul m = 4 mm dan jumlah gigi z = 25. Diameter lingkaran pitch d roda gigi tersebut adalah …',
    options: ['6,25 mm', '29 mm', '100 mm', '200 mm'],
    answer: 2,
    explanation: 'Diameter lingkaran pitch dalam sistem modul metrik dirumuskan d = m × z = 4 mm × 25 = 100 mm.'
  },
  {
    id: 'roda-gigi-lurus-lewis-2',
    topic: 'roda-gigi-lurus-lewis',
    difficulty: 'menengah',
    question: 'Dalam persamaan lentur gigi Lewis σ_b = F_t / (b · m · Y · K_v), cara paling langsung memperbesar kekuatan lentur gigi tanpa mengubah diameter maupun rasio gigi adalah …',
    options: [
      'memperkecil modul m',
      'memperlebar lebar muka gigi b (face width)',
      'menaikkan putaran motor 3 kali lipat',
      'mengurangi jumlah gigi z menjadi 6'
    ],
    answer: 1,
    explanation: 'Tegangan lentur σ_b berbanding terbalik terhadap lebar muka gigi b, sehingga menambah lebar muka b langsung menurunkan tegangan akar gigi.'
  },

  // 116. bejana-tekan-asme-viii (Teknik Mesin)
  {
    id: 'bejana-tekan-asme-viii-1',
    topic: 'bejana-tekan-asme-viii',
    difficulty: 'menengah',
    question: 'Pada rumus ketebalan shell silinder ASME Sec. VIII Div. 1: t = P·R / (S·E − 0,6P) + CA, arti huruf E dan CA berturut-turut adalah …',
    options: [
      'Modulus Elastisitas dan Faktor Keamanan',
      'Efisiensi sambungan las (radiografi) dan Corrosion Allowance (cadangan korosi)',
      'Energi potensial dan Kapasitas aliran',
      'Tegangan luluh dan Eksentrisitas beban'
    ],
    answer: 1,
    explanation: 'E adalah joint efficiency sambungan las (0,70–1,00 sesuai tingkat pemeriksaan radiografi/NDT) dan CA adalah ketebalan ekstra untuk mengantisipasi korosi.'
  },
  {
    id: 'bejana-tekan-asme-viii-2',
    topic: 'bejana-tekan-asme-viii',
    difficulty: 'tantangan',
    question: 'Jika sebuah tangki bertekanan diperiksa ulang dengan radiografi penuh (100% RT sehingga efisiensi las E naik dari 0,70 menjadi 1,00) pada tekanan & diameter tetap, maka kebutuhan ketebalan dinding minimum shell murninya akan …',
    options: [
      'meningkat sekitar 43%',
      'berkurang secara signifikan karena kekuatan izin efektif S·E meningkat',
      'tetap identik karena E tidak masuk rumus shell',
      'menjadi nol'
    ],
    answer: 1,
    explanation: 'Karena S·E berada di penyebut rumus t = PR/(SE − 0,6P), menaikkan E dari 0,70 ke 1,00 memungkinkan dinding shell dirancang sekitar 30% lebih tipis namun tetap aman.'
  },

  // 117. pertidaksamaan-rasional-akar (Aljabar SMA)
  {
    id: 'pertidaksamaan-rasional-akar-1',
    topic: 'pertidaksamaan-rasional-akar',
    difficulty: 'dasar',
    question: 'Himpunan penyelesaian dari pertidaksamaan rasional (x − 2) / (x + 3) ≤ 0 untuk x ∈ ℝ adalah …',
    options: ['−3 ≤ x ≤ 2', '−3 < x ≤ 2', 'x < −3 atau x ≥ 2', 'x ≤ −3 atau x > 2'],
    answer: 1,
    explanation: 'Pembuat nol pembilang x = 2 (termasuk karena ≤), sedangkan pembuat nol penyebut x = −3 wajib dikecualikan (○). Uji x = 0 memberi (−2)/(+3) < 0, sehingga selangnya −3 < x ≤ 2.'
  },
  {
    id: 'pertidaksamaan-rasional-akar-2',
    topic: 'pertidaksamaan-rasional-akar',
    difficulty: 'menengah',
    question: 'Syarat domain mutlak yang harus dipenuhi sebelum mengkuadratkan pertidaksamaan irasional √(3x − 6) > x − 4 adalah …',
    options: ['x > 4 saja', '3x − 6 ≥ 0 sehingga x ≥ 2', 'x ≤ 2', '3x − 6 < 0'],
    answer: 1,
    explanation: 'Nilai di dalam akar kuadrat real tidak boleh negatif, sehingga syarat domain mutlaknya adalah 3x − 6 ≥ 0 atau x ≥ 2.'
  },

  // 118. induksi-logika-matematika (Aljabar SMA–Kuliah)
  {
    id: 'induksi-logika-matematika-1',
    topic: 'induksi-logika-matematika',
    difficulty: 'dasar',
    question: 'Pernyataan majemuk yang nilai kebenarannya selalu identik (ekuivalen logis) dengan implikasi "p ⇒ q" adalah …',
    options: ['Konvers: q ⇒ p', 'Invers: ¬p ⇒ ¬q', 'Kontraposisi: ¬q ⇒ ¬p', 'Negasi: p ∧ ¬q'],
    answer: 2,
    explanation: 'Berdasarkan tabel kebenaran, implikasi p ⇒ q selalu memiliki nilai kebenaran tepat sama dengan kontraposisinya ¬q ⇒ ¬p.'
  },
  {
    id: 'induksi-logika-matematika-2',
    topic: 'induksi-logika-matematika',
    difficulty: 'menengah',
    question: 'Dalam pembuktian Induksi Matematis untuk P(n): 1 + 2 + … + n = n(n+1)/2, setelah mengasumsikan P(k) benar, suku tambahan apa yang dijumlahkan ke kedua ruas untuk membuktikan P(k+1)?',
    options: ['k', 'k + 1', '2k − 1', 'k²'],
    answer: 1,
    explanation: 'Suku ke-(k+1) deret bilangan asli adalah (k+1). Menambahkan (k+1) pada k(k+1)/2 menghasilkan (k+1)(k+2)/2 sesuai rumus P(k+1).'
  },

  // 119. kaidah-pencacahan-binomial (Data & Peluang SMA)
  {
    id: 'kaidah-pencacahan-binomial-1',
    topic: 'kaidah-pencacahan-binomial',
    difficulty: 'dasar',
    question: 'Banyaknya jabat tangan berbeda yang terjadi apabila 8 insinyur dalam suatu rapat saling berjabat tangan satu sama lain tepat satu kali adalah …',
    options: ['16', '28', '56', '64'],
    answer: 1,
    explanation: 'Jabat tangan tidak memperhatikan urutan sehingga memakai Kombinasi: C(8, 2) = (8 × 7) / 2 = 28.'
  },
  {
    id: 'kaidah-pencacahan-binomial-2',
    topic: 'kaidah-pencacahan-binomial',
    difficulty: 'menengah',
    question: 'Suku ke-3 (memuat a²b²) dalam ekspansi binomial (a + b)⁴ menurut Segitiga Pascal memiliki koefisien sebesar …',
    options: ['4', '6', '8', '12'],
    answer: 1,
    explanation: 'Baris ke-4 Segitiga Pascal adalah [1, 4, 6, 4, 1], dan C(4, 2) = 4!/(2!2!) = 6.'
  },

  // 120. distribusi-probabilitas-diskrit (Data & Peluang SMA–Kuliah)
  {
    id: 'distribusi-probabilitas-diskrit-1',
    topic: 'distribusi-probabilitas-diskrit',
    difficulty: 'dasar',
    question: 'Sebuah mesin menguji n = 100 baut dengan peluang sebuah baut cacat p = 0,03. Nilai harapan (mean) jumlah baut cacat yang ditemukan adalah …',
    options: ['0,3 baut', '3,0 baut', '9,7 baut', '30 baut'],
    answer: 1,
    explanation: 'Untuk distribusi Binomial X ~ Bin(n, p), nilai harapan dirumuskan μ = n · p = 100 × 0,03 = 3,0 baut.'
  },
  {
    id: 'distribusi-probabilitas-diskrit-2',
    topic: 'distribusi-probabilitas-diskrit',
    difficulty: 'tantangan',
    question: 'Salah satu ciri unik Distribusi Poisson dengan parameter laju rata-rata λ adalah nilai harapan E[X] dan varians Var(X) memenuhi hubungan …',
    options: ['E[X] = λ dan Var(X) = λ', 'E[X] = λ dan Var(X) = λ²', 'E[X] = 1/λ dan Var(X) = λ', 'Var(X) selalu nol'],
    answer: 0,
    explanation: 'Distribusi Poisson memiliki sifat khas bahwa mean maupun variansnya bernilai identik sama dengan λ.'
  },

  // 121. integral-lipat-volume (Kalkulus Kuliah)
  {
    id: 'integral-lipat-volume-1',
    topic: 'integral-lipat-volume',
    difficulty: 'menengah',
    question: 'Nilai integral lipat dua berulang ∫₀² ∫₀³ (x · y) dy dx adalah …',
    options: ['6', '9', '12', '18'],
    answer: 1,
    explanation: 'Integral dalam terhadap y: ∫₀³ xy dy = x[y²/2]₀³ = 4,5x. Kemudian ∫₀² 4,5x dx = 4,5[x²/2]₀² = 4,5 × 2 = 9.'
  },
  {
    id: 'integral-lipat-volume-2',
    topic: 'integral-lipat-volume',
    difficulty: 'tantangan',
    question: 'Saat mengubah integral lipat dua ∬_D f(x, y) dx dy di atas cakram lingkaran x² + y² ≤ R² ke dalam koordinat polar (r, θ), elemen luas dx dy wajib diubah menjadi …',
    options: ['dr dθ', 'r dr dθ', 'r² dr dθ', '(1/r) dr dθ'],
    answer: 1,
    explanation: 'Determinan matriks Jacobian transformasi polar bernilai r, sehingga elemen luas dA = dx dy = r dr dθ.'
  },

  // 122. persamaan-diferensial-orde2 (Kalkulus Kuliah)
  {
    id: 'persamaan-diferensial-orde2-1',
    topic: 'persamaan-diferensial-orde2',
    difficulty: 'menengah',
    question: 'Persamaan diferensial y″ + 4y = 0 memiliki persamaan karakteristik r² + 4 = 0 dengan akar imajiner r = ±2i. Bentuk solusi umumnya adalah …',
    options: [
      'y(t) = C₁ e^(2t) + C₂ e^(−2t)',
      'y(t) = C₁ cos(2t) + C₂ sin(2t)',
      'y(t) = (C₁ + C₂t) e^(−2t)',
      'y(t) = C₁ + C₂t'
    ],
    answer: 1,
    explanation: 'Untuk akar kompleks α ± βi dengan α = 0 dan β = 2, solusi umum berupa osilasi harmonik murni C₁ cos(2t) + C₂ sin(2t).'
  },
  {
    id: 'persamaan-diferensial-orde2-2',
    topic: 'persamaan-diferensial-orde2',
    difficulty: 'tantangan',
    question: 'Pada sistem pegas-peredam m·y″ + b·y′ + k·y = F₀ cos(ωt), nilai rasio redaman kritis tercapai tepat ketika diskriminan persamaan karakteristik b² − 4mk bernilai …',
    options: ['positif (> 0)', 'nol (= 0)', 'negatif (< 0)', 'tak hingga'],
    answer: 1,
    explanation: 'Redaman kritis (ζ = 1) terjadi tepat saat b² − 4mk = 0 sehingga persamaan karakteristik mempunyai sepasang akar real kembar.'
  },

  // 123. transformasi-fourier-fft (Kalkulus Kuliah)
  {
    id: 'transformasi-fourier-fft-1',
    topic: 'transformasi-fourier-fft',
    difficulty: 'menengah',
    question: 'Transformasi Fourier dari fungsi pulsa persegi simetris rect(t/τ) di domain waktu menghasilkan bentuk fungsi apa pada domain frekuensi?',
    options: ['Fungsi tangga periodik', 'Fungsi sinc: τ · sin(πfτ) / (πfτ)', 'Garis lurus konstan', 'Parabola terbuka ke bawah'],
    answer: 1,
    explanation: 'Integral Fourier dari pulsa kotak simetris lebar τ tepat menghasilkan fungsi sampling τ · sinc(πfτ).'
  },
  {
    id: 'transformasi-fourier-fft-2',
    topic: 'transformasi-fourier-fft',
    difficulty: 'tantangan',
    question: 'Jika durasi suatu pulsa persegi dipersempit menjadi setengah kali semula (τ_baru = ½τ), maka lebar lobe utama spektrum frekuensinya akan …',
    options: ['menyusut menjadi setengahnya', 'melebar menjadi 2 kali lipat', 'tetap tidak berubah', 'menjadi nol'],
    answer: 1,
    explanation: 'Karena sifat penskalaan Fourier (τ·Δf konstan), mempersempit sinyal dalam domain waktu memperlebar spektrum frekuensinya berbanding terbalik.'
  },

  // 124. ruang-vektor-svd-orthogonality (Geometri Kuliah)
  {
    id: 'ruang-vektor-svd-orthogonality-1',
    topic: 'ruang-vektor-svd-orthogonality',
    difficulty: 'dasar',
    question: 'Diketahui vektor w = ⟨5, 4⟩ dan vektor basis u = ⟨1, 0⟩. Proyeksi ortogonal proj_u(w) dan komponen ortogonal v₂ = w − proj_u(w) berturut-turut adalah …',
    options: ['⟨5, 0⟩ dan ⟨0, 4⟩', '⟨0, 4⟩ dan ⟨5, 0⟩', '⟨4, 0⟩ dan ⟨1, 4⟩', '⟨1, 0⟩ dan ⟨4, 4⟩'],
    answer: 0,
    explanation: 'Proyeksi w ke sumbu-x (u = ⟨1, 0⟩) mengambil komponen sejajar x yakni ⟨5, 0⟩, sehingga komponen tegak lurus sisanya adalah ⟨0, 4⟩.'
  },
  {
    id: 'ruang-vektor-svd-orthogonality-2',
    topic: 'ruang-vektor-svd-orthogonality',
    difficulty: 'menengah',
    question: 'Dua vektor tak nol v₁ dan v₂ hasil proses Gram–Schmidt dijamin saling ortogonal karena hasil kali titiknya memenuhi …',
    options: ['v₁ · v₂ = 1', 'v₁ · v₂ = −1', 'v₁ · v₂ = 0', 'v₁ × v₂ = 0'],
    answer: 2,
    explanation: 'Syarat definisi ortogonalitas (tegak lurus) dua vektor di ruang Euclid adalah dot product keduanya bernilai nol (v₁ · v₂ = 0).'
  },

  // 125. bantalan-distribusi-beban-stribeck (Teknik Mesin)
  {
    id: 'bantalan-distribusi-beban-stribeck-1',
    topic: 'bantalan-distribusi-beban-stribeck',
    difficulty: 'menengah',
    question: 'Sebuah bantalan bola dengan Z = 10 bola memikul beban radial total F_r = 6 kN. Menurut pendekatan Stribeck untuk celah radial standar, beban tekan maksimum Q_maks yang dipikul oleh bola paling bawah adalah sekitar …',
    options: ['0,60 kN', '1,20 kN', '3,00 kN', '6,00 kN'],
    answer: 2,
    explanation: 'Karena hanya sebagian bola di zona tekan bawah yang memikul beban, Stribeck merumuskan Q_maks ≈ 5·F_r / Z = (5 × 6) / 10 = 3,00 kN.'
  },
  {
    id: 'bantalan-distribusi-beban-stribeck-2',
    topic: 'bantalan-distribusi-beban-stribeck',
    difficulty: 'tantangan',
    question: 'Suatu bantalan bola memiliki Z = 8 bola, rasio diameter d/D_m = 0,25, dan berputar pada frekuensi poros f_r = 20 Hz (1.200 rpm) dengan cincin luar diam. Frekuensi lewat bola pada cincin luar (BPFO) dan cincin dalam (BPFI) berturut-turut adalah …',
    options: ['60 Hz dan 100 Hz', '80 Hz dan 80 Hz', '40 Hz dan 120 Hz', '100 Hz dan 60 Hz'],
    answer: 0,
    explanation: 'BPFO = (Z/2)·f_r·(1 − d/D_m) = 4 × 20 × 0,75 = 60 Hz, sedangkan BPFI = (Z/2)·f_r·(1 + d/D_m) = 4 × 20 × 1,25 = 100 Hz.'
  },

  // 126. roda-gigi-heliks-planet (Teknik Mesin)
  {
    id: 'roda-gigi-heliks-planet-1',
    topic: 'roda-gigi-heliks-planet',
    difficulty: 'menengah',
    question: 'Sebuah roda gigi heliks berputar dengan gaya tangensial F_t = 2.000 N dan sudut heliks β = 30° (tan 30° ≈ 0,577). Besar gaya dorong aksial F_a yang wajib ditahan oleh bantalan aksial/angular adalah …',
    options: ['577 N', '1.155 N', '1.732 N', '2.000 N'],
    answer: 1,
    explanation: 'Pada roda gigi heliks, gaya aksial memenuhi F_a = F_t · tan β = 2.000 × 0,5774 ≈ 1.155 N.'
  },
  {
    id: 'roda-gigi-heliks-planet-2',
    topic: 'roda-gigi-heliks-planet',
    difficulty: 'tantangan',
    question: 'Sebuah planetary gearset memiliki gigi matahari Z_s = 18 dan tiap roda gigi planet Z_p = 18 dengan Ring luar Z_r ditahan diam (fixed ring). Jika input memutar Sun pada 1.200 rpm, besar putaran lengan Carrier adalah …',
    options: ['200 rpm', '300 rpm', '400 rpm', '600 rpm'],
    answer: 1,
    explanation: 'Syarat konsentris menghasilkan Z_r = Z_s + 2Z_p = 18 + 36 = 54 gigi. Saat Ring ditahan diam, rasio reduksi i = 1 + Z_r/Z_s = 1 + 54/18 = 4, sehingga n_carrier = 1.200 / 4 = 300 rpm.'
  },

  // 127. mekanisme-engkol-peluncur-3d (Teknik Mesin)
  {
    id: 'mekanisme-engkol-peluncur-3d-1',
    topic: 'mekanisme-engkol-peluncur-3d',
    difficulty: 'menengah',
    question: 'Sebuah mekanisme engkol–peluncur memiliki jari-jari engkol r = 40 mm dan panjang batang hubung L = 160 mm (λ = 0,25). Jika poros berputar pada kecepatan sudut ω = 100 rad/s, besar percepatan piston tepat pada Titik Mati Atas (θ = 0°) adalah …',
    options: ['300 m/s²', '400 m/s²', '500 m/s²', '600 m/s²'],
    answer: 2,
    explanation: 'Pada Titik Mati Atas (θ = 0°), cos 0° = 1 sehingga a_p = r · ω² · (1 + λ) = 0,04 × 100² × (1 + 0,25) = 400 × 1,25 = 500 m/s².'
  },
  {
    id: 'mekanisme-engkol-peluncur-3d-2',
    topic: 'mekanisme-engkol-peluncur-3d',
    difficulty: 'tantangan',
    question: 'Mengapa panjang batang hubung L pada mekanisme engkol–peluncur dirancang jauh lebih besar dari jari-jari engkol r (umumnya L/r ≥ 3)?',
    options: [
      'Agar langkah piston membesar dua kali lipat',
      'Untuk memperkecil sudut miring batang hubung β sehingga gaya tekan samping F_n pada dinding silinder berkurang',
      'Agar piston berhenti di tengah langkah',
      'Untuk meniadakan kebutuhan roda gila'
    ],
    answer: 1,
    explanation: 'Karena sin β = (r/L) sin θ, memperbesar L/r menurunkan sudut miring β dan menekan gaya samping F_n = F_g tan β penyebab keausan dinding silinder.'
  },

  // 128. poros-transmisi-gearbox-3d (Teknik Mesin)
  {
    id: 'poros-transmisi-gearbox-3d-1',
    topic: 'poros-transmisi-gearbox-3d',
    difficulty: 'dasar',
    question: 'Sebuah gearbox satu tingkat berpasangan z₁ = 16 gigi dan z₂ = 48 gigi dengan efisiensi mekanis η = 95%. Jika motor input menyuplai torsi T₁ = 50 N·m, besar torsi pada poros keluaran T₂ adalah …',
    options: ['142,5 N·m', '150,0 N·m', '158,0 N·m', '47,5 N·m'],
    answer: 0,
    explanation: 'Rasio reduksi i = z₂/z₁ = 48/16 = 3. Maka T₂ = η · i · T₁ = 0,95 × 3 × 50 = 142,5 N·m.'
  },
  {
    id: 'poros-transmisi-gearbox-3d-2',
    topic: 'poros-transmisi-gearbox-3d',
    difficulty: 'tantangan',
    question: 'Dalam tata letak poros transmisi gearbox, mengapa roda gigi sebaiknya dipasang sedekat mungkin dengan dudukan bantalan (bearing) dibanding tepat di bentangan panjang tak bertumpu?',
    options: [
      'Untuk mengecilkan rasio gigi',
      'Untuk memperkecil momen lentur poros M dan defleksi lateral di daerah kontak gigi',
      'Untuk menghilangkan kebutuhan pelumas',
      'Untuk menaikkan kecepatan putar motor'
    ],
    answer: 1,
    explanation: 'Momen lentur poros akibat gaya radial/tangensial gigi sebanding dengan jarak ke tumpuan bantalan; memperpendek lengan bentangan langsung menurunkan σ_vm dan kelengkungan poros.'
  },

  // 129. mekanisme-cam-follower-pegas-3d (Teknik Mesin)
  {
    id: 'mekanisme-cam-follower-pegas-3d-1',
    topic: 'mekanisme-cam-follower-pegas-3d',
    difficulty: 'menengah',
    question: 'Pada mekanisme cam–follower putaran tinggi, keunggulan utama profil kurva angkat Sikloidal dibanding profil Harmonik Sederhana (SHM) adalah …',
    options: [
      'memiliki gaya pegas nol di seluruh siklus',
      'percepatan awal dan akhirnya tepat bernilai nol (zero-jerk) sehingga mencegah benturan kejut di batas angkat',
      'tidak membutuhkan roller maupun pelumasan',
      'menghasilkan tinggi angkat dua kali lipat dari diameter cam'
    ],
    answer: 1,
    explanation: 'Profil Sikloidal s(θ) = h[θ/β − sin(2πθ/β)/(2π)] memberi turunan kedua (percepatan) nol pada θ = 0 dan θ = β sehingga tidak menimbulkan hentakan jerk tak hingga.'
  },
  {
    id: 'mekanisme-cam-follower-pegas-3d-2',
    topic: 'mekanisme-cam-follower-pegas-3d',
    difficulty: 'tantangan',
    question: 'Kapan fenomena berbahaya "cam follower jump" (katup terlepas dari permukaan cam) mulai terjadi saat kecepatan putar poros cam dinaikkan terlalu tinggi?',
    options: [
      'Saat gaya inersia perlambatan follower m·|a_neg| melampaui gaya tekan pegas pengembali (F₀ + k·s)',
      'Saat gaya pegas jauh lebih besar dari gaya inersia',
      'Saat sudut cam berada tepat di 0° (lingkaran dasar diam)',
      'Saat kekakuan pegas k digandakan'
    ],
    answer: 0,
    explanation: 'Di daerah puncak lobus cam, follower mengalami perlambatan ke bawah; jika gaya inersia negatif melebihi gaya dorong pegas, roller kehilangan kontak dengan permukaan cam.'
  },

  // 130. turbin-aksial-rotor-3d (Teknik Mesin)
  {
    id: 'turbin-aksial-rotor-3d-1',
    topic: 'turbin-aksial-rotor-3d',
    difficulty: 'dasar',
    question: 'Menurut persamaan turbin Euler w_Euler = U · (C_u1 − C_u2), sebuah tingkat turbin aksial berkecepatan sudu U = 150 m/s menghasilkan perubahan komponen kecepatan tangensial ΔC_u = 400 m/s pada laju alir massa ṁ = 10 kg/s. Daya poros turbin tersebut adalah …',
    options: ['60 kW', '250 kW', '600 kW', '6.000 kW'],
    answer: 2,
    explanation: 'Kerja spesifik w = U · ΔC_u = 150 × 400 = 60.000 J/kg = 60 kJ/kg, sehingga daya P = ṁ · w = 10 × 60 = 600 kW.'
  },
  {
    id: 'turbin-aksial-rotor-3d-2',
    topic: 'turbin-aksial-rotor-3d',
    difficulty: 'tantangan',
    question: 'Pada tingkat turbin impuls aksial sederhana, rasio kecepatan keliling sudu terhadap kecepatan semburan nozel (U / C₁) yang menghasilkan efisiensi diagram sudu paling tinggi adalah sekitar …',
    options: ['U / C₁ ≈ 0,1', 'U / C₁ ≈ (cos α₁) / 2', 'U / C₁ ≈ 2,0', 'U / C₁ = 0'],
    answer: 1,
    explanation: 'Dengan menurunkan rumus efisiensi diagram η_b = 4(U/C₁)(cos α₁ − U/C₁) terhadap U/C₁ diperoleh titik maksimum tepat di U / C₁ = (cos α₁) / 2.'
  },
];




