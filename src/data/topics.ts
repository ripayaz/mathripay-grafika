export type CategoryName =
  | 'Aljabar'
  | 'Kalkulus'
  | 'Geometri'
  | 'Data & Peluang'
  | 'Fisika'
  | 'Kimia'
  | 'Mekanika Teknik'
  | 'Teknik Mesin'
  | 'Teknik Sipil'
  | 'Teknik Industri'
  | 'Teknik Elektro'
  | 'Teknik Kimia & Sistem';

export interface TopicMeta {
  id: string;
  cat: CategoryName;
  title: string;
  short: string;
  body: string[];
  formula: string;
  tip: string;
  isNew?: boolean;
  previewExpr: string;
}

export const CATS: CategoryName[] = [
  'Fisika',
  'Mekanika Teknik',
  'Teknik Mesin',
  'Teknik Sipil',
  'Teknik Industri',
  'Kimia',
  'Teknik Elektro',
  'Teknik Kimia & Sistem',
  'Kalkulus',
  'Aljabar',
  'Geometri',
  'Data & Peluang',
];

export const TOPICS: TopicMeta[] = [
  {
    id: 'linear',
    cat: 'Aljabar',
    title: 'Fungsi Linear',
    short: 'Garis lurus, gradien, dan titik potong.',
    body: [
      'Fungsi linear menghasilkan grafik berupa garis lurus. Nilai m disebut gradien: besarnya menunjukkan kecuraman garis, sedangkan tandanya menunjukkan arah naik atau turun.',
      'Nilai c adalah titik potong dengan sumbu y. Segitiga gradien di kanvas memperlihatkan perubahan Δy terhadap Δx secara langsung.'
    ],
    formula: 'y = mx + c',
    tip: 'Atur gradien m menjadi negatif, lalu bandingkan kemiringan garis biru dengan garis tegak lurusnya.',
    previewExpr: '0.7*x+0.5'
  },
  {
    id: 'kuadrat',
    cat: 'Aljabar',
    title: 'Fungsi Kuadrat',
    short: 'Parabola, titik puncak, diskriminan, akar.',
    body: [
      'Grafik fungsi kuadrat berbentuk parabola simetris. Nilai a menentukan arah bukaan serta kelengkungan, sedangkan b dan c menggeser posisi puncak.',
      'Diskriminan D = b² − 4ac menentukan jumlah titik potong parabola dengan sumbu x: dua akar real (D > 0), satu akar kembar (D = 0), atau tidak memotong (D < 0).'
    ],
    formula: 'f(x) = ax² + bx + c  ·  D = b² − 4ac',
    tip: 'Geser c perlahan sampai parabola tepat menyentuh sumbu x (D = 0).',
    previewExpr: '0.45*x^2-1.2'
  },
  {
    id: 'eksponen',
    cat: 'Aljabar',
    title: 'Eksponen & Logaritma',
    short: 'Pertumbuhan cepat dan fungsi kebalikannya.',
    body: [
      'Fungsi eksponen y = aˣ tumbuh sangat cepat untuk basis a > 1 dan meluruh untuk 0 < a < 1. Logaritma logₐ x adalah inversnya yang menanyakan “a dipangkatkan berapa agar menghasilkan x?”.',
      'Garis putus-putus y = x bertindak sebagai cermin simetri antara kurva eksponen dan kurva logaritma.'
    ],
    formula: 'y = aˣ  ⇔  x = logₐ y',
    tip: 'Ubah basis a ke nilai antara 0 dan 1 (misal 0,5) untuk melihat peluruhan eksponensial.',
    previewExpr: 'exp(0.5*x)-1'
  },
  {
    id: 'trigonometri',
    cat: 'Aljabar',
    title: 'Trigonometri',
    short: 'Gelombang sinus, lingkaran satuan, fase.',
    body: [
      'Fungsi sinus memodelkan fenomena periodik seperti gelombang suara dan getaran. Amplitudo A menentukan tinggi gelombang, B menentukan kerapatan frekuensi, dan C menggeser fase.',
      'Lingkaran satuan di sisi grafik memperlihatkan bagaimana proyeksi vertikal titik berputar θ membentuk kurva y = sin θ.'
    ],
    formula: 'y = A sin(Bx + C)  ·  T = 2π / |B|',
    tip: 'Aktifkan penanda sudut θ untuk mengamati hubungan titik pada lingkaran satuan dengan tinggi gelombang.',
    previewExpr: '1.3*sin(1.4*x)'
  },
  {
    id: 'komposisi',
    cat: 'Aljabar',
    title: 'Komposisi & Invers',
    short: 'Menggabungkan dua fungsi dan membaliknya.',
    body: [
      'Fungsi komposisi (f∘g)(x) = f(g(x)) memasukkan x ke g terlebih dahulu, lalu hasilnya ke f. Urutan sangat berpengaruh: umumnya f∘g berbeda dengan g∘f.',
      'Fungsi invers f⁻¹ membalik pemetaan f sehingga grafiknya mencerminkan f terhadap garis y = x.'
    ],
    formula: '(f∘g)(x) = f(g(x))  ·  f⁻¹(f(x)) = x',
    tip: 'Geser kemiringan fungsi linear f mendekati 0 untuk melihat mengapa fungsi konstan tidak memiliki invers.',
    previewExpr: '0.6*x+0.8'
  },
  {
    id: 'barisan',
    cat: 'Aljabar',
    title: 'Barisan & Deret',
    short: 'Pola aritmetika, geometri, dan jumlah suku.',
    body: [
      'Barisan aritmetika menambah setiap suku dengan beda tetap b, membentuk pola pertumbuhan linear. Barisan geometri mengalikan setiap suku dengan rasio tetap r.',
      'Deret adalah jumlah n suku pertama (Sₙ). Untuk |r| < 1, deret geometri tak hingga konvergen menuju S∞ = a / (1 − r).'
    ],
    formula: 'Uₙ = a + (n−1)b  ·  Uₙ = a·rⁿ⁻¹',
    tip: 'Pilih mode Geometri dengan r = 0,6 lalu naikkan n untuk melihat jumlah deret mendekati batas konvergensinya.',
    previewExpr: '0.35*x+0.2'
  },
  {
    id: 'spldv',
    cat: 'Aljabar',
    title: 'SPLDV',
    short: 'Dua garis linear dan titik potongnya.',
    body: [
      'Setiap persamaan linear ax + by = c merepresentasikan garis lurus pada bidang Kartesius. Penyelesaian sistem dua persamaan adalah koordinat perpotongan kedua garis.',
      'Jika determinan a₁b₂ − a₂b₁ = 0, kedua garis sejajar (tidak ada solusi) atau berimpit (tak berhingga solusi).'
    ],
    formula: 'a₁x + b₁y = c₁  ·  a₂x + b₂y = c₂',
    tip: 'Samakan perbandingan a₁/a₂ dan b₁/b₂ untuk mengamati kondisi garis sejajar.',
    previewExpr: '-0.6*x+0.9'
  },
  {
    id: 'proglin',
    cat: 'Aljabar',
    title: 'Program Linear',
    short: 'Daerah layak, titik pojok, dan garis selidik.',
    body: [
      'Program linear mengoptimalkan fungsi tujuan Z = ax + by di bawah sekumpulan kendala pertidaksamaan linear.',
      'Daerah yang diarsir adalah himpunan penyelesaian layak. Nilai optimum selalu terletak di salah satu titik sudutnya, ditunjukkan oleh garis selidik putus-putus.'
    ],
    formula: 'Maks Z = ax + by  ·  x + 2y ≤ p, 3x + y ≤ q',
    tip: 'Ubah bobot a dan b pada fungsi tujuan dan amati titik optimum berpindah antar sudut.',
    previewExpr: '-0.5*x+1.5'
  },
  {
    id: 'limit',
    cat: 'Kalkulus',
    title: 'Limit Fungsi',
    short: 'Nilai yang didekati fungsi di sekitar titik.',
    body: [
      'Limit menjelaskan kecenderungan nilai f(x) ketika x mendekati suatu titik c dari kiri maupun kanan, meskipun f(c) sendiri tidak terdefinisi.',
      'Pada f(x) = (x² − 1)/(x − 1), terdapat lubang di x = 1 (lingkaran kosong), namun nilai fungsi mendekati L = 2.'
    ],
    formula: 'lim x→c f(x) = L',
    tip: 'Perkecil jarak δ mendekati 0 untuk melihat titik pendekatan kiri dan kanan bertemu di L = 2.',
    previewExpr: 'x+0.5'
  },
  {
    id: 'turunan',
    cat: 'Kalkulus',
    title: 'Turunan & Sekan',
    short: 'Laju perubahan sesaat dan garis singgung.',
    body: [
      'Turunan f′(x) mengukur kemiringan garis singgung pada kurva f(x) di setiap titik. Secara geometris, ia adalah limit garis sekan saat jarak h → 0.',
      'Ketika f′(x) = 0, garis singgung menjadi mendatar (titik stasioner).'
    ],
    formula: 'f′(x) = lim h→0 [f(x+h) − f(x)] / h',
    tip: 'Aktifkan garis sekan dan perkecil h hingga 0,05 untuk melihat sekan menyatu dengan garis singgung.',
    previewExpr: '0.25*x^3-0.9*x'
  },
  {
    id: 'integral',
    cat: 'Kalkulus',
    title: 'Integral & Riemann',
    short: 'Aproksimasi luas kurva dengan partisi.',
    body: [
      'Integral tentu menjumlahkan luas pias-pias persegi panjang (atau trapesium) di bawah kurva pada selang [a, b]. Semakin banyak partisi n, galat terhadap luas eksak semakin kecil.',
      'Bandingkan metode Titik Kiri, Titik Tengah, Titik Kanan, dan Aturan Trapesium.'
    ],
    formula: '∫ₐᵇ f(x) dx = F(b) − F(a)',
    tip: 'Bandingkan akurasi metode Titik Tengah dengan Titik Kiri pada jumlah partisi n = 6.',
    previewExpr: '0.3*x^2'
  },
  {
    id: 'maksmin',
    cat: 'Kalkulus',
    title: 'Aplikasi Turunan: Maksimum, Minimum & Optimasi',
    short: 'Titik stasioner f′(x)=0, uji turunan kedua, interval tertutup, titik singular & optimasi industri.',
    body: [
      'Aplikasi turunan memecahkan masalah optimasi—mencari nilai terbesar (maksimum, f(c) ≥ f(x)) atau terkecil (minimum, f(c) ≤ f(x)). Titik stasioner terjadi saat turunan pertama f′(x) = 0 (garis singgung mendatar).',
      'Uji turunan kedua menentukan jenisnya: f″(c) < 0 menandakan maksimum lokal, f″(c) > 0 menandakan minimum lokal, sedangkan f″(c) = 0 perlu uji lanjutan (bisa titik belok seperti f(x) = x³ di x = 0).',
      'Menurut Teorema Titik Kritis pada interval tertutup [a, b], nilai ekstrem global dapat berada pada titik ujung (a dan b), titik stasioner (f′(x) = 0), maupun titik singular tempat f′(x) tidak terdefinisi (seperti f(x) = |x| di x = 0), dan langsung diterapkan pada optimasi luas, biaya, hingga keuntungan produksi stamping dan welding robot.'
    ],
    formula: 'f′(x) = 0  ·  f″(c) < 0 (Maks) / > 0 (Min)  ·  K(x) = R(x) − C(x)',
    tip: 'Beralihlah antara mode Kurva Polinomial, Interval Tertutup [0, 6], dan Optimasi Keuntungan Industri K(x) = R(x) − C(x) untuk membandingkan titik stasioner terhadap titik ujung batas.',
    previewExpr: '0.2*x^3-0.8*x+0.2'
  },
  {
    id: 'matriks',
    cat: 'Geometri',
    title: 'Matriks 2×2',
    short: 'Transformasi linear ruang dua dimensi.',
    body: [
      'Matriks 2×2 memetakan vektor basis î = (1, 0) ke kolom pertama (a, c) dan ĵ = (0, 1) ke kolom kedua (b, d).',
      'Determinan ad − bc menyatakan faktor skala luas jajar genjang bayangan. Jika det = 0, ruang menyusut menjadi garis atau titik.'
    ],
    formula: 'det(A) = ad − bc',
    tip: 'Buat ad = bc untuk menyaksikan persegi satuan kolaps menjadi garis lurus (matriks singular).',
    previewExpr: '0.9*x'
  },
  {
    id: 'vektor',
    cat: 'Geometri',
    title: 'Vektor Bidang',
    short: 'Resultan, dot product, sudut, dan proyeksi.',
    body: [
      'Vektor memiliki besar (magnitudo) dan arah. Penjumlahan u + v mengikuti aturan jajaran genjang atau metode poligon ujung-ke-pangkal.',
      'Hasil kali titik u · v = |u||v| cos θ mengukur keselarasan dua vektor dan membentuk proyeksi ortogonal.'
    ],
    formula: 'u · v = uₓvₓ + uᵧvᵧ = |u||v| cos θ',
    tip: 'Atur komponen vektor sehingga sudut θ = 90° untuk melihat u · v tepat bernilai 0.',
    previewExpr: '0.5*x'
  },
  {
    id: 'lingkaran',
    cat: 'Geometri',
    title: 'Persamaan Lingkaran',
    short: 'Pusat, jari-jari, dan garis singgung.',
    body: [
      'Lingkaran adalah tempat kedudukan semua titik yang berjarak konstan r dari pusat (p, q).',
      'Garis singgung di titik mana pun pada keliling lingkaran selalu tegak lurus terhadap jari-jari di titik singgung tersebut.'
    ],
    formula: '(x − p)² + (y − q)² = r²',
    tip: 'Putar sudut titik singgung θ untuk melihat garis singgung selalu membentuk sudut 90° terhadap jari-jari.',
    previewExpr: 'sqrt(max(0,4-x^2))'
  },
  {
    id: 'transformasi',
    cat: 'Geometri',
    title: 'Transformasi Geometri',
    short: 'Translasi, refleksi, rotasi, dan dilatasi.',
    body: [
      'Transformasi geometri memetakan setiap titik pada bangun asal ABC menuju bayangan A′B′C′ menurut aturan tertentu.',
      'Translasi, refleksi, dan rotasi merupakan isometri (menjaga ukuran bangun), sedangkan dilatasi mengubah skala sebesar faktor k.'
    ],
    formula: 'Rotasi θ: (x cos θ − y sin θ, x sin θ + y sin θ)',
    tip: 'Coba mode Dilatasi dengan faktor skala k negatif untuk melihat bayangan terbalik di seberang pusat.',
    previewExpr: '-0.7*x'
  },
  {
    id: 'kerucut',
    cat: 'Geometri',
    title: 'Irisan Kerucut',
    short: 'Elips, hiperbola, titik fokus, dan eksentrisitas.',
    isNew: true,
    body: [
      'Irisan kerucut muncul dari perpotongan bidang dengan kerucut ganda. Elips memiliki dua fokus dengan jumlah jarak konstan, sedangkan hiperbola memiliki selisih jarak konstan.',
      'Eksentrisitas e = c/a mengukur kelonjongan kurva: e < 1 untuk elips dan e > 1 untuk hiperbola.'
    ],
    formula: 'x²/a² ± y²/b² = 1  ·  e = c/a',
    tip: 'Pada mode Elips, samakan nilai a dan b untuk melihat kedua fokus menyatu di pusat membentuk lingkaran.',
    previewExpr: '1.2*cos(x)'
  },
  {
    id: 'statistika',
    cat: 'Data & Peluang',
    title: 'Statistika Deskriptif',
    short: 'Histogram, pemusatan, kuartil, dan sebaran.',
    body: [
      'Ukuran pemusatan (rata-rata, median, modus) merangkum lokasi tipikal data, sedangkan kuartil (Q1, Q3) dan simpangan baku mengukur keragaman sebaran data.',
      'Median lebih tahan terhadap nilai pencilan (outlier) dibandingkan rata-rata aritmetika.'
    ],
    formula: 'x̄ = Σx / n  ·  σ = √[Σ(x − x̄)² / n]',
    tip: 'Tambahkan satu angka sangat besar di kolom data dan perhatikan rata-rata bergeser jauh sementara median stabil.',
    previewExpr: 'exp(-0.4*x^2)*1.6-0.5'
  },
  {
    id: 'peluang',
    cat: 'Data & Peluang',
    title: 'Peluang & Binomial',
    short: 'Kombinatorik dan distribusi probabilitas.',
    body: [
      'Distribusi binomial memodelkan peluang memperoleh tepat k keberhasilan dari n percobaan independen dengan peluang sukses p.',
      'Nilai harapan berada di μ = np dan simpangan bakunya σ = √(np(1 − p)).'
    ],
    formula: 'P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ',
    tip: 'Geser batas k untuk menghitung peluang kumulatif P(X ≤ k) secara visual pada batang diagram.',
    previewExpr: 'exp(-0.6*(x-0.5)^2)*1.8-0.6'
  },
  {
    id: 'regresi',
    cat: 'Data & Peluang',
    title: 'Regresi Linear & Korelasi',
    short: 'Garis tren kuadrat terkecil dan koefisien r.',
    isNew: true,
    body: [
      'Regresi linear mencari garis terbaik ŷ = mx + c yang meminimalkan jumlah kuadrat residual (selisih vertikal titik data terhadap garis).',
      'Klik langsung pada area grafik untuk menambah titik data baru dan melihat garis tren serta korelasi Pearson r berubah seketika.'
    ],
    formula: 'ŷ = mx + c  ·  r = Σ(x−x̄)(y−ȳ) / √[Σ(x−x̄)²Σ(y−ȳ)²]',
    tip: 'Klik di kanvas untuk menambah titik pencilan yang jauh dari garis, lalu perhatikan penurunan nilai R².',
    previewExpr: '0.65*x+0.1'
  },
  {
    id: 'gerak-parabola',
    cat: 'Fisika',
    title: 'Kinematika Proyektil & Drag',
    short: 'Lintasan peluru, kecepatan awal, sudut elevasi, dan hambatan udara.',
    isNew: true,
    body: [
      'Dalam ruang vakum, proyektil membentuk lintasan parabola simetris dengan komponen kecepatan horizontal konstan dan percepatan gravitasi vertikal konstan.',
      'Ketika koefisien hambatan udara (drag) aktif, jarak jangkauan berkurang dan kurva menurun lebih curam di bagian akhir lintasan.'
    ],
    formula: 'x(t) = v₀ cos θ · t  ·  y(t) = v₀ sin θ · t − ½gt²',
    tip: 'Bandingkan sudut elevasi 45° tanpa hambatan udara vs dengan hambatan udara untuk melihat pergeseran sudut jarak maksimum.',
    previewExpr: '1.6-0.35*(x-0.2)^2'
  },
  {
    id: 'osilasi-pegas',
    cat: 'Fisika',
    title: 'Osilasi Harmonik & Redaman',
    short: 'Sistem massa-pegas-peredam: underdamped, kritis, dan overdamped.',
    isNew: true,
    body: [
      'Getaran mekanis dimodelkan oleh persamaan diferensial m·x″ + c·x′ + k·x = 0. Rasio redaman ζ = c / (2√(mk)) menentukan apakah sistem berosilasi atau langsung meluruh.',
      'Jika ζ < 1 terjadi osilasi teredam (underdamped), ζ = 1 adalah redaman kritis tercepat tanpa overshoot, dan ζ > 1 meluruh lambat (overdamped).'
    ],
    formula: 'ωₙ = √(k/m)  ·  ζ = c / (2√(mk))',
    tip: 'Naikkan koefisien redaman hingga ζ = 1,0 untuk melihat massa kembali ke titik setimbang tanpa berbalik arah.',
    previewExpr: 'exp(-0.25*(x+3))*1.6*cos(2.4*x)'
  },
  {
    id: 'termodinamika',
    cat: 'Fisika',
    title: 'Termodinamika & Siklus P–V',
    short: 'Ekspansi isotermal, adiabatik, isobarik, dan hukum gas ideal.',
    isNew: true,
    body: [
      'Diagram tekanan-volume (P–V) memvisualisasikan usaha mekanis W = ∫ P dV yang dilakukan gas selama ekspansi maupun kompresi.',
      'Pada proses isotermal suhu tetap konstan (PV = nRT), sedangkan proses adiabatik tidak menukar kalor sehingga kurva P·V^γ turun lebih curam.'
    ],
    formula: 'P·V = n·R·T  ·  W_iso = nRT ln(V₂/V₁)',
    tip: 'Bandingkan luas daerah di bawah kurva Isotermal dan Adiabatik pada rasio volume V₂/V₁ yang sama.',
    previewExpr: '1.8/(x+4)-0.4'
  },
  {
    id: 'titrasi-asam-basa',
    cat: 'Kimia',
    title: 'Titrasi Asam–Basa & pH',
    short: 'Kurva pH terhadap volume titran, daerah penyangga, dan titik ekuivalen.',
    isNew: true,
    body: [
      'Titrasi menentukan konsentrasi larutan asam dengan meneteskan basa kuat terukur. Untuk asam lemah, daerah sebelum titik ekuivalen membentuk larutan penyangga (buffer) dengan pH ≈ pKa.',
      'Lonjakan pH paling tajam menandai titik ekuivalen stoikiometri, dan indikator warna (Fenolftalein, BTB, atau Metil Jingga) berubah warna sesuai trayek pH-nya.'
    ],
    formula: 'pH = pKa + log([A⁻]/[HA])  ·  M₁V₁ = M₂V₂',
    tip: 'Ubah asam kuat ke asam lemah (pKa = 4,76) lalu perhatikan naiknya pH titik ekuivalen menjadi di atas 7,0.',
    previewExpr: '1.2*atan(2*(x-0.5))'
  },
  {
    id: 'kinetika-reaksi',
    cat: 'Kimia',
    title: 'Kinetika Reaksi & Arrhenius',
    short: 'Laju orde 0, 1, 2, waktu paruh, dan pengaruh suhu terhadap konstanta k.',
    isNew: true,
    body: [
      'Laju penguraian reaktan [A] bergantung pada orde reaksi. Reaksi orde satu memiliki waktu paruh tetap t₁/₂ = ln(2)/k yang tidak bergantung pada konsentrasi awal.',
      'Berdasarkan persamaan Arrhenius k = A·e^(−Ea/RT), kenaikan suhu memperbesar fraksi tumbukan molekul yang melampaui energi aktivasi Ea.'
    ],
    formula: '[A]ₜ = [A]₀ e^(−kt)  ·  k = A·exp(−Ea/RT)',
    tip: 'Naikkan suhu T dari 300 K ke 340 K dan amati seberapa cepat konsentrasi [A] meluruh akibat naiknya konstanta k.',
    previewExpr: '1.8*exp(-0.6*(x+3))-0.8'
  },
  {
    id: 'siklus-otto',
    cat: 'Teknik Mesin',
    title: 'Mesin 4-Tak & Siklus Otto',
    short: 'Rasio kompresi, diagram indikator P–V, efisiensi termal, dan piston.',
    isNew: true,
    body: [
      'Siklus Otto adalah model termodinamika ideal untuk mesin pembakaran dalam bensin (4 langkah: hisap, kompresi adiabatik, pembakaran isokorik, ekspansi daya, buang).',
      'Efisiensi termal teoritis ditentukan oleh rasio kompresi r = V₁/V₂ dan rasio kalor jenis γ: η = 1 − r^(1−γ).'
    ],
    formula: 'η_Otto = 1 − 1 / r^(γ−1)',
    tip: 'Tingkatkan rasio kompresi r dari 8 ke 12 untuk mengamati lonjakan tekanan puncak dan peningkatan efisiensi termal mesin.',
    previewExpr: '1.5/(x+3.5)+0.2'
  },
  {
    id: 'poros-torsi',
    cat: 'Teknik Mesin',
    title: 'Torsi Poros & Tegangan Geser',
    short: 'Analisis momen puntir, diameter solid/berongga, dan faktor keamanan.',
    isNew: true,
    body: [
      'Poros transmisi daya menyalurkan daya P = T·ω sambil menahan tegangan geser puntir maksimum pada permukaan terluarnya: τ_max = T·c / J.',
      'Menggunakan poros berongga menghemat massa material secara signifikan karena bagian inti hanya menyumbang sedikit momen inersia polar J.'
    ],
    formula: 'τ_max = T·r / J  ·  P = T · (2πN / 60)',
    tip: 'Naikkan rasio diameter dalam (poros berongga) hingga 0,6 lalu perhatikan penghematan bobot dibanding kenaikan tegangan gesernya.',
    previewExpr: '0.5*x+0.1'
  },
  {
    id: 'analisis-balok',
    cat: 'Teknik Sipil',
    title: 'Analisis Balok: SFD & BMD',
    short: 'Gaya geser V(x), momen lentur M(x), reaksi tumpuan, dan defleksi.',
    isNew: true,
    body: [
      'Perancangan struktur balok jembatan atau gedung membutuhkan diagram Gaya Geser (SFD) dan Momen Lentur (BMD) untuk menemukan penampang paling kritis.',
      'Di setiap titik di mana gaya geser V(x) memotong nol, momen lentur M(x) mencapai nilai maksimum lokal.'
    ],
    formula: 'dV/dx = −q(x)  ·  dM/dx = V(x)  ·  M_max = qL²/8 + Pab/L',
    tip: 'Geser posisi beban terpusat P mendekati tengah bentang (a = L/2) untuk melihat puncak diagram Momen Lentur maksimum.',
    previewExpr: '-0.45*x^2+1.2'
  },
  {
    id: 'tekanan-tanah',
    cat: 'Teknik Sipil',
    title: 'Lingkaran Mohr & Dinding Penahan',
    short: 'Kriteria keruntuhan Mohr–Coulomb, kohesi, dan tekanan tanah aktif Rankine.',
    isNew: true,
    body: [
      'Lingkaran Mohr memvisualisasikan keadaan tegangan normal (σ) dan geser (τ) di segala sudut bidang miring di dalam elemen tanah maupun batuan.',
      'Jika lingkaran menyentuh garis selubung keruntuhan Mohr–Coulomb τ_f = c + σ tan φ, tanah mengalami kelongsoran geser.'
    ],
    formula: 'τ_f = c + σ·tan φ  ·  K_a = tan²(45° − φ/2)',
    tip: 'Perbesar sudut geser dalam φ untuk melihat garis keruntuhan terangkat sehingga faktor keamanan dinding penahan meningkat.',
    previewExpr: 'sqrt(max(0,3.2-x^2))-0.4'
  },
  {
    id: 'rangkaian-rlc',
    cat: 'Teknik Elektro',
    title: 'Rangkaian RLC AC & Resonansi',
    short: 'Diagram fasor, osiloskop v(t)/i(t), impedansi Z, dan puncak resonansi f₀.',
    isNew: true,
    body: [
      'Pada rangkaian seri R-L-C arus bolak-balik, reaktansi induktif X_L = 2πfL mendahului arus 90° sedangkan reaktansi kapasitif X_C = 1/(2πfC) tertinggal 90°.',
      'Resonansi terjadi pada frekuensi f₀ = 1/(2π√(LC)) saat X_L = X_C, menghasilkan impedansi minimum Z = R dan arus puncak maksimum.'
    ],
    formula: 'Z = √[R² + (X_L − X_C)²]  ·  f₀ = 1 / (2π√(LC))',
    tip: 'Atur frekuensi sumber tepat menyamai frekuensi resonansi f₀ agar sudut fase φ = 0° dan arus mencapai puncak.',
    previewExpr: '1.4*sin(2*x)'
  },
  {
    id: 'transistor-opamp',
    cat: 'Teknik Elektro',
    title: 'Op-Amp & Filter Sinyal RC',
    short: 'Penguatan inverting/non-inverting, klip saturasi Vcc, dan respons filter.',
    isNew: true,
    body: [
      'Operational Amplifier (Op-Amp) mengatur tegangan keluaran dengan umpan balik negatif menggunakan rasio resistor R_f / R_in, namun dibatasi oleh tegangan catu ±V_cc (saturasi klip).',
      'Kombinasi RC membentuk filter lolos rendah (Low-Pass) yang meredam frekuensi tinggi di atas frekuensi potong f_c = 1/(2πRC).'
    ],
    formula: 'A_v(inv) = −R_f / R_in  ·  f_c = 1 / (2π R C)',
    tip: 'Perbesar amplitudo sinyal input V_in atau resistor R_f hingga puncak gelombang terpotong datar pada batas ±V_cc.',
    previewExpr: 'max(-1.2,min(1.2,1.9*sin(1.7*x)))'
  },
  {
    id: 'reaktor-cstr',
    cat: 'Teknik Kimia & Sistem',
    title: 'Reaktor CSTR & Kontrol PID',
    short: 'Dinamika tangki pengaduk kontinu dan penalaan kendali Kp, Ki, Kd.',
    isNew: true,
    body: [
      'Dalam teknik kimia dan otomasi industri, kontroler PID menjaga suhu atau konsentrasi keluaran reaktor CSTR agar cepat mencapai setpoint tanpa osilasi berlebihan.',
      'Penguatan proporsional (Kp) mempercepat respons, integral (Ki) menghilangkan galat tunak (steady-state error), dan derivatif (Kd) meredam overshoot.'
    ],
    formula: 'u(t) = K_p·e(t) + K_i∫e(τ)dτ + K_d·de/dt',
    tip: 'Tambahkan nilai Kd saat sistem terlalu berosilasi (overshoot tinggi) akibat Kp dan Ki yang besar.',
    previewExpr: '1.1-1.3*exp(-0.7*(x+2.5))*cos(1.8*(x+2.5))'
  },
  {
    id: 'nilai-mutlak',
    cat: 'Aljabar',
    title: 'Nilai Mutlak & Pertidaksamaan',
    short: 'Grafik berbentuk V, titik sudut, dan selang himpunan penyelesaian.',
    isNew: true,
    body: [
      'Fungsi nilai mutlak y = a|x − h| + k membentuk grafik simetris berbentuk huruf V dengan titik sudut di (h, k). Nilai |x| selalu menyatakan jarak tak negatif dari nol pada garis bilangan.',
      'Pada pertidaksamaan a|x − h| + k ≤ y_ref (atau ≥ y_ref), himpunan penyelesaian dapat dibaca langsung dari daerah arsiran serta dua titik potong garis horizontal y = y_ref.'
    ],
    formula: 'f(x) = a|x − h| + k  ·  |u| ≤ c ⇔ −c ≤ u ≤ c',
    tip: 'Ubah mode pertidaksamaan antara ≤ dan ≥ lalu geser batas y_ref untuk melihat himpunan penyelesaian menyempit, melebar, atau kosong.',
    previewExpr: '0.85*abs(x)-1.1'
  },
  {
    id: 'deret-taylor',
    cat: 'Kalkulus',
    title: 'Deret Taylor & Maclaurin',
    short: 'Aproksimasi fungsi transenden dengan polinomial pangkat berderajat n.',
    isNew: true,
    body: [
      'Teorema Taylor mendekati fungsi halus f(x) di sekitar titik ekspansi x = a menggunakan jumlah tak hingga turunan ke-k di titik tersebut: Σ [f⁽ᵏ⁾(a)/k!](x − a)ᵏ.',
      'Ketika a = 0 disebut Deret Maclaurin. Menambah orde polinomial n memperluas selang konvergensi dan menekan galat mutlak |f(x) − Pₙ(x)|.'
    ],
    formula: 'Pₙ(x) = Σₖ₌₀ⁿ [f⁽ᵏ⁾(a) / k!] (x − a)ᵏ',
    tip: 'Pilih sin(x) dengan pusat a = 0 lalu naikkan orde n dari 1 ke 9 untuk melihat polinomial memeluk kurva sinus lebih jauh.',
    previewExpr: 'x-(x^3)/6'
  },
  {
    id: 'segitiga-sinus-kosinus',
    cat: 'Geometri',
    title: 'Aturan Sinus & Kosinus',
    short: 'Geometri segitiga sembarang, luas trigonometri, dan lingkaran luar.',
    isNew: true,
    body: [
      'Untuk segitiga sembarang dengan sisi a, b, c dan sudut hadap A, B, C, Aturan Kosinus menggeneralisasi Teorema Pythagoras: a² = b² + c² − 2bc cos A.',
      'Sementara Aturan Sinus (a/sin A = b/sin B = c/sin C = 2R) menghubungkan panjang sisi dengan diameter lingkaran luar 2R.'
    ],
    formula: 'a² = b² + c² − 2bc cos A  ·  a/sin A = 2R  ·  L = ½bc sin A',
    tip: 'Atur sudut A tepat menjadi 90° untuk menyaksikan Aturan Kosinus kembali ke bentuk klasik Pythagoras a² = b² + c².',
    previewExpr: '1.1*sin(1.2*x+0.4)'
  },
  {
    id: 'distribusi-normal',
    cat: 'Data & Peluang',
    title: 'Distribusi Normal & Skor-Z',
    short: 'Kurva lonceng Gauss N(μ, σ²), aturan empiris 68–95–99,7%, dan luas peluang.',
    isNew: true,
    body: [
      'Distribusi Normal merupakan distribusi probabilitas kontinu paling fundamental dalam statistika dan kendali mutu rekayasa, ditentukan oleh rata-rata μ dan simpangan baku σ.',
      'Skor baku Z = (x − μ)/σ menstandarkan nilai ke distribusi N(0, 1). Sekitar 68,27% data berada dalam ±1σ, 95,45% dalam ±2σ, dan 99,73% dalam ±3σ.'
    ],
    formula: 'f(x) = (1/(σ√(2π))) exp(−(x−μ)²/(2σ²))  ·  Z = (x − μ)/σ',
    tip: 'Atur batas selang [a, b] tepat di [μ − σ, μ + σ] untuk memverifikasi peluang terarsir sekitar 68,3%.',
    previewExpr: '1.9*exp(-0.9*x^2)-0.6'
  },
  {
    id: 'gelombang-optik',
    cat: 'Fisika',
    title: 'Interferensi & Difraksi Optik',
    short: 'Celah ganda Young, pola terang-gelap layar, dan profil intensitas I(y).',
    isNew: true,
    body: [
      'Cahaya koheren yang melewati dua celah sempit berjarak d mengalami interferensi konstruktif (pita terang) saat selisih lintasan d sin θ = mλ, dan destruktif (pita gelap) saat (m + ½)λ.',
      'Pada layar berjarak L, jarak antar pita terang berdekatan Δy = λL / d. Lebar celah juga memunculkan selubung difraksi celah tunggal yang meredam pita orde tinggi.'
    ],
    formula: 'Δy = λL / d  ·  I(θ) = I₀ cos²(πd sinθ / λ) · sinc²(πa sinθ / λ)',
    tip: 'Ubah panjang gelombang λ dari violet (420 nm) ke merah (650 nm) dan amati jarak antar pita terang pada layar melebar.',
    previewExpr: '1.4*(cos(2.6*x))^2-0.4'
  },
  {
    id: 'kesetimbangan-kimia',
    cat: 'Kimia',
    title: 'Kesetimbangan Kimia & Le Chatelier',
    short: 'Sintesis amonia Haber–Bosch, konstanta Kp(T), dan pergeseran hasil.',
    isNew: true,
    body: [
      'Reaksi kesetimbangan N₂ + 3H₂ ⇌ 2NH₃ bersifat eksotermis (ΔH = −92,4 kJ/mol) dengan penurunan jumlah mol gas dari 4 mol reaktan menjadi 2 mol produk.',
      'Sesuai Prinsip Le Chatelier, menaikkan tekanan P menggeser kesetimbangan ke kanan (arah mol gas lebih sedikit), sedangkan menaikkan suhu T menurunkan Kp namun mempercepat laju menuju setimbang.'
    ],
    formula: 'Kₚ = P(NH₃)² / [P(N₂) · P(H₂)³]  ·  ln Kₚ = −ΔH°/(RT) + ΔS°/R',
    tip: 'Naikkan tekanan reaktor ke 250 atm lalu bandingkan persentase amonia NH₃ pada 650 K vs 900 K.',
    previewExpr: '1.4/(1+exp(0.9*x))-0.3'
  },
  {
    id: 'dinamika-fluida',
    cat: 'Teknik Mesin',
    title: 'Dinamika Fluida & Pipa Venturi',
    short: 'Persamaan Bernoulli, kontinuitas A₁v₁ = A₂v₂, penurunan tekanan, dan Bilangan Reynolds.',
    isNew: true,
    body: [
      'Fluida tak termampatkan yang mengalir melalui penyempitan pipa Venturi mengalami percepatan di bagian leher (v₂ = v₁·(D₁/D₂)²) akibat hukum kontinuitas.',
      'Berdasarkan Persamaan Bernoulli P + ½ρv² = konstan, kenaikan energi kinetik di leher menyebabkan penurunan tekanan statis ΔP yang terbaca pada kolom piezometer, sementara Bilangan Reynolds Re menentukan rezim aliran laminar atau turbulen.'
    ],
    formula: 'P₁ + ½ρv₁² = P₂ + ½ρv₂²  ·  Q = A₁v₁ = A₂v₂  ·  Re = ρvD/μ',
    tip: 'Perkecil rasio diameter leher D₂/D₁ hingga 0,45 lalu amati kolom tinggi tekan piezometer di leher turun tajam.',
    previewExpr: '-1.3*exp(-1.5*x^2)+0.8'
  },
  {
    id: 'beton-bertulang',
    cat: 'Teknik Sipil',
    title: 'Desain Lentur Beton Bertulang',
    short: 'Blok tekan Whitney SNI 2847 / ACI 318, sumbu netral, daktilitas εₜ, dan φMₙ.',
    isNew: true,
    body: [
      'Dalam perencanaan balok beton bertulang persegi terhadap lentur, tegangan tekan beton yang non-linear disederhanakan memakai blok tekan persegi ekivalen Whitney sebesar 0,85 f′c sedalam a = β₁c.',
      'Memeriksa regangan tarik baja εₜ memastikan balok mengalami keruntuhan daktail (tension-controlled, εₜ ≥ 0,005 sehingga φ = 0,90) sebelum beton hancur mendadak.'
    ],
    formula: 'a = Aₛ·fᵧ / (0,85·f′c·b)  ·  Mₙ = Aₛ·fᵧ·(d − a/2)  ·  φMₙ ≥ Mᵤ',
    tip: 'Perbesar luas tulangan tarik Aₛ terlalu tinggi pada beton mutu rendah dan amati peringatan transisi/over-reinforced saat εₜ turun di bawah 0,005.',
    previewExpr: '-0.35*x^2+1.3'
  },
  {
    id: 'konverter-buck-daya',
    cat: 'Teknik Elektro',
    title: 'Konverter Buck DC–DC & PWM',
    short: 'Regulator step-down, duty cycle D, riak arus induktor ΔI_L, dan mode CCM/DCM.',
    isNew: true,
    body: [
      'Konverter Buck menurunkan tegangan DC masukan V_in menjadi tegangan keluaran lebih rendah V_out ≈ D · V_in (pada mode kontinu CCM) dengan menyaklar MOSFET pada frekuensi tinggi f_sw.',
      'Induktor L meredam perubahan arus menjadi bentuk gelombang segitiga dengan riak puncak-ke-puncak ΔI_L = (V_in − V_out)·D / (L·f_sw). Jika beban terlalu ringan, arus menyentuh nol dan masuk ke Mode Konduksi Diskontinu (DCM).'
    ],
    formula: 'V_out = D · V_in (CCM)  ·  ΔI_L = V_out(1 − D) / (L · f_sw)',
    tip: 'Turunkan beban arus (perbesar R_load) atau perkecil induktansi L sampai I_min jatuh ke 0 A dan mode berganti menjadi DCM.',
    previewExpr: '0.8*(sin(3*x)>0?1:-1)+0.2*x'
  },
  {
    id: 'penukar-kalor',
    cat: 'Teknik Kimia & Sistem',
    title: 'Penukar Kalor Shell & Tube',
    short: 'Profil suhu ΔT_LMTD, efektivitas ε–NTU, dan aliran Counter-Flow vs Parallel-Flow.',
    isNew: true,
    body: [
      'Alat penukar kalor (Heat Exchanger) memindahkan energi termal dari fluida panas ke fluida dingin melalui dinding pemisah dengan laju Q = U · A · F · ΔT_LMTD.',
      'Konfigurasi aliran berlawanan arah (Counter-Flow) menjaga gradien suhu tetap efektif di sepanjang alat sehingga suhu keluar fluida dingin dapat melampaui suhu keluar fluida panas, menghasilkan efisiensi termal jauh lebih tinggi dibanding aliran searah (Parallel-Flow).'
    ],
    formula: 'Q = U · A · ΔT_LMTD  ·  ΔT_LMTD = (ΔT₁ − ΔT₂) / ln(ΔT₁ / ΔT₂)',
    tip: 'Bandingkan mode Counter-Flow dengan Parallel-Flow pada nilai UA tinggi dan perhatikan suhu keluaran fluida dingin T_c,out.',
    previewExpr: '1.2*exp(-0.5*(x+2))-0.4'
  },
  {
    id: 'benda-putar',
    cat: 'Kalkulus',
    title: 'Benda Putar 3D (Cakram & Cincin)',
    short: 'Volume benda putar V = π∫(R² − r²)dx dengan proyeksi 3D interaktif.',
    isNew: true,
    body: [
      'Memutar daerah di bawah kurva y = R(x) mengelilingi sumbu-x menghasilkan benda putar tiga dimensi yang volumenya dijumlahkan dari irisan cakram (Disk) seluas π[R(x)]² dx.',
      'Jika terdapat batas dalam r(x) sehingga terbentuk rongga di tengah, digunakan Metode Cincin (Washer) dengan luas penampang π(R(x)² − r(x)²).'
    ],
    formula: 'V = π ∫ₐᵇ ([R(x)]² − [r(x)]²) dx',
    tip: 'Ubah sudut putaran dari 45° ke 360° dan aktifkan mode Cincin (Washer) untuk melihat rongga di dalam volume 3D.',
    previewExpr: 'sqrt(max(0,x+3))-0.8'
  },
  {
    id: 'medan-arah-ode',
    cat: 'Kalkulus',
    title: 'Medan Arah & Persamaan Diferensial',
    short: 'Visualisasi slope field dy/dx = f(x, y), kurva solusi RK4, dan Metode Euler.',
    isNew: true,
    body: [
      'Medan arah (slope field) menggambar segmen garis kecil bergradien dy/dx = f(x, y) di seluruh bidang untuk memetakan keluarga kurva solusi persamaan diferensial orde satu.',
      'Menentukan titik kondisi awal (x₀, y₀) memilih tepat satu kurva solusi unik yang menyinggung segmen medan arah di sepanjang lintasannya, sekaligus membandingkan galat Metode Euler langkah besar.'
    ],
    formula: 'dy/dx = f(x, y)  ·  yₙ₊₁ = yₙ + h · f(xₙ, yₙ)',
    tip: 'Pilih persamaan Logistik lalu geser y₀ di atas dan di bawah daya dukung K = 2,5 untuk mengamati konvergensi kurva solusi.',
    previewExpr: '1.8/(1+exp(-1.5*x))-0.9'
  },
  {
    id: 'hukum-newton-bidang',
    cat: 'Fisika',
    title: 'Hukum Newton & Bidang Miring (FBD)',
    short: 'Diagram benda bebas (W, N, f_g), gesekan statis-kinetis, dan percepatan blok.',
    isNew: true,
    body: [
      'Pada bidang miring bersudut θ, gaya berat W = m·g terurai menjadi komponen sejajar bidang Wₓ = m·g·sin θ dan komponen tegak lurus bidang yang diimbangi gaya normal N = m·g·cos θ.',
      'Benda baru mulai meluncur saat resultan gaya sejajar bidang melampaui batas gaya gesek maksimum μ·N, menghasilkan percepatan a = ΣF / m sesuai Hukum II Newton.'
    ],
    formula: 'ΣF = m · a  ·  Wₓ = m·g sin θ  ·  f_g ≤ μ·N',
    tip: 'Turunkan sudut θ perlahan atau naikkan koefisien gesek μ hingga status berubah menjadi DIAM.',
    previewExpr: '0.6*x+0.4'
  },
  {
    id: 'tumbukan-momentum',
    cat: 'Fisika',
    title: 'Tumbukan 1D & Kekekalan Momentum',
    short: 'Simulasi tumbukan lenting sempurna, sebagian, tidak lenting, dan energi kinetik.',
    isNew: true,
    body: [
      'Selama tumbukan tanpa gaya luar horizontal, jumlah momentum linear total p = m₁v₁ + m₂v₂ selalu kekal untuk segala jenis tumbukan.',
      'Koefisien restitusi e ∈ [0, 1] menentukan elastisitas tumbukan: e = 1 (lenting sempurna, energi kinetik kekal) hingga e = 0 (tidak lenting sama sekali, kedua benda menyatu).'
    ],
    formula: 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′  ·  e = −(v₂′ − v₁′)/(v₂ − v₁)',
    tip: 'Setel massa m₁ = m₂ dengan v₂ = 0 dan e = 1 untuk mengamati pertukaran kecepatan sempurna seperti bola biliar.',
    previewExpr: 'abs(x)*0.7-0.8'
  },
  {
    id: 'medan-listrik',
    cat: 'Fisika',
    title: 'Medan Listrik & Hukum Coulomb',
    short: 'Peta vektor E(x, y) dua muatan titik, potensial listrik, dan titik uji.',
    isNew: true,
    body: [
      'Setiap muatan listrik titik q memancarkan medan listrik radial E = k·q/r² (menjauhi muatan positif, menuju muatan negatif). Medan total di ruang adalah superposisi vektor dari semua muatan.',
      'Potensial listrik V = Σ k·q/r merupakan besaran skalar yang menggambarkan energi potensial per satuan muatan positif.'
    ],
    formula: 'E = k·q / r² r̂  ·  F = k·|q₁q₂| / r²  ·  V = Σ k·q / r',
    tip: 'Atur q₁ = +4 µC dan q₂ = +4 µC (sejenis) lalu posisikan titik uji tepat di tengah (0, 0) untuk melihat medan saling meniadakan (|E| = 0).',
    previewExpr: '1.3/(x^2+0.6)-0.5'
  },
  {
    id: 'gaya-lorentz',
    cat: 'Fisika',
    title: 'Medan Magnet & Gaya Lorentz',
    short: 'Lintasan siklotron partikel bermuatan (proton, elektron, alfa) di medan B.',
    isNew: true,
    body: [
      'Partikel bermuatan q yang bergerak dengan kecepatan v tegak lurus medan magnet seragam B mengalami Gaya Lorentz F_B = q(v × B) yang selalu tegak lurus terhadap arah gerak.',
      'Karena gaya bekerja sebagai gaya sentripetal murni tanpa mengubah kelajuan, partikel menempuh lintasan melingkar siklotron berjari-jari R = m·v / (|q|·B).'
    ],
    formula: 'F_B = |q|·v·B sin θ  ·  R = m·v / (|q|·B)',
    tip: 'Ubah partikel dari Proton (+) ke Elektron (−) dan amati arah putaran berbalik serta jari-jari lintasan mengecil drastis.',
    previewExpr: 'sqrt(max(0,3.2-x^2))-0.2'
  },
  {
    id: 'listrik-dinamis',
    cat: 'Fisika',
    title: 'Rangkaian DC, Hukum Ohm & Kirchhoff',
    short: 'Perbandingan rangkaian seri vs paralel, arus cabang, hambatan ekivalen, dan daya.',
    isNew: true,
    body: [
      'Pada rangkaian seri, arus listrik bernilai seragam melewati seluruh resistor sementara tegangan terbagi sebanding dengan hambatan (R_ek = R₁ + R₂ + R₃).',
      'Pada rangkaian paralel, seluruh cabang menerima tegangan sumber penuh V_s sehingga arus terbagi berdasarkan hukum Kirchhoff KCL (1/R_ek = 1/R₁ + 1/R₂ + 1/R₃).'
    ],
    formula: 'V = I · R  ·  P = V · I = I²R  ·  ΣI_masuk = ΣI_keluar',
    tip: 'Beralih antara mode Seri dan Paralel dengan nilai resistor yang sama untuk melihat lonjakan arus total dan daya disipasi.',
    previewExpr: '0.4*x+0.3'
  },
  {
    id: 'efek-doppler-gelombang',
    cat: 'Fisika',
    title: 'Efek Doppler & Gelombang Kejut',
    short: 'Animasi muka gelombang sumber bergerak, pergeseran frekuensi, dan bilangan Mach.',
    isNew: true,
    body: [
      'Saat sumber bunyi bergerak mendekati pengamat, muka gelombang di bagian depan terkompresi sehingga panjang gelombang memendek dan frekuensi terdengar lebih tinggi.',
      'Jika kelajuan sumber melampaui cepat rambat gelombang (Mach ≥ 1), muka gelombang bertumpuk membentuk kerucut gelombang kejut supersonik (sonic boom).'
    ],
    formula: 'f′ = f₀ · (v ± v_p) / (v ∓ v_s)  ·  Mach = v_s / v',
    tip: 'Naikkan kecepatan sumber v_s hingga menyamai atau melampaui kecepatan gelombang 340 m/s untuk menyaksikan penumpukan muka gelombang Mach ≥ 1.',
    previewExpr: '1.2*sin(2.4*x)*exp(-0.15*x^2)'
  },
  {
    id: 'lingkaran-mohr',
    cat: 'Mekanika Teknik',
    title: 'Lingkaran Mohr & Tegangan 2D',
    short: 'Transformasi tegangan bidang (σₓ, σᵧ, τₓᵧ), tegangan utama σ₁/σ₂, dan τ_maks.',
    isNew: true,
    body: [
      'Lingkaran Mohr adalah metode grafis paling fundamental dalam Mekanika Teknik dan Mekanika Bahan untuk memvisualisasikan transformasi tegangan normal σ dan tegangan geser τ pada berbagai sudut orientasi elemen θ.',
      'Titik potong lingkaran dengan sumbu mendatar menghasilkan tegangan utama σ₁ dan σ₂ (tempat tegangan geser nol), sementara jari-jari lingkaran R menyatakan tegangan geser maksimum τ_maks.'
    ],
    formula: 'σ₁,₂ = (σₓ+σᵧ)/2 ± √[((σₓ−σᵧ)/2)² + τₓᵧ²]  ·  τ_maks = R',
    tip: 'Putar sudut elemen θ hingga tepat menyamai sudut utama θ_p untuk menyaksikan tegangan geser τ_x′y′ menghilang menjadi nol.',
    previewExpr: 'sqrt(max(0,3.4-x^2))'
  },
  {
    id: 'rangka-batang-truss',
    cat: 'Mekanika Teknik',
    title: 'Analisis Rangka Batang (Truss)',
    short: 'Kesetimbangan gaya statika ΣF = 0, reaksi tumpuan, dan batang Tarik vs Tekan.',
    isNew: true,
    body: [
      'Struktur rangka batang (truss) memikul beban luar melalui gaya aksial murni tarik (tension) atau tekan (compression) pada tiap batangnya yang dihubungkan oleh sambungan sendi.',
      'Dengan Metode Titik Simpul (Method of Joints), persamaan kesetimbangan ΣFₓ = 0, ΣFᵧ = 0, dan ΣM = 0 menentukan seluruh reaksi tumpuan serta besar gaya di batang miring AB, BC, dan batang bawah AC.'
    ],
    formula: 'ΣFₓ = 0  ·  ΣFᵧ = 0  ·  ΣM = 0  ·  F_batang = ±R / sin θ',
    tip: 'Ubah sudut arah beban P dari 90° (vertikal murni) menjadi miring 60° dan amati munculnya reaksi horizontal R_Ax di tumpuan sendi A.',
    previewExpr: '1.3-abs(0.8*x)'
  },
  {
    id: 'kolom-tekuk-euler',
    cat: 'Mekanika Teknik',
    title: 'Tekuk Kolom Euler (Buckling)',
    short: 'Beban kritis kolom langsing P_cr = π²EI/(KL)², faktor K tumpuan, dan faktor keamanan.',
    isNew: true,
    body: [
      'Kolom langsing yang menerima beban tekan aksial P dapat gagal akibat ketidakstabilan tekuk lateral (buckling) jauh sebelum tegangan tekan material mencapai batas lelehnya.',
      'Rumus Euler P_cr = π²EI / (KL)² menunjukkan bahwa beban kritis sangat sensitif terhadap panjang efektif kolom (K·L), di mana menjepit kedua ujung (K = 0,5) menaikkan kapasitas tekuk hingga 4 kali lipat dibanding sendi-sendi.'
    ],
    formula: 'P_cr = π² E I / (K · L)²  ·  SF = P_cr / P',
    tip: 'Bandingkan kondisi Jepit-Bebas (K = 2,0) dengan Jepit-Jepit (K = 0,5) pada panjang L yang sama untuk melihat lonjakan P_cr hingga 16 kali lipat.',
    previewExpr: '1.4*sin(x+1.5)-0.2'
  },
  {
    id: 'antrean-eoq-industri',
    cat: 'Teknik Industri',
    title: 'Optimasi EOQ & Antrean M/M/1',
    short: 'Kurva total biaya persediaan EOQ Q* dan teori antrean teknik industri.',
    isNew: true,
    body: [
      'Dalam Teknik Industri, model Economic Order Quantity (EOQ) menyeimbangkan biaya pesan/setup (D/Q · S) terhadap biaya simpan persediaan (Q/2 · H) untuk menentukan ukuran pemesanan paling ekonomis Q*.',
      'Model antrean Markovian M/M/1 menganalisis kemacetan layanan berdasarkan laju kedatangan λ dan kapasitas layanan μ; saat utilisasi ρ = λ/μ mendekati 100%, panjang antrean L_q melonjak eksponensial.'
    ],
    formula: 'Q* = √(2DS / H)  ·  L_q = ρ² / (1 − ρ)  ·  ρ = λ / μ',
    tip: 'Beralih ke mode Antrean M/M/1 dan naikkan laju kedatangan λ hingga ρ > 85% untuk mengamati lonjakan waktu tunggu W_q.',
    previewExpr: '0.8/max(0.25,x+3.4)+0.25*(x+3.4)-0.9'
  },
  {
    id: 'peta-kendali-spc',
    cat: 'Teknik Industri',
    title: 'Kendali Kualitas SPC (X̄ & Cₚₖ)',
    short: 'Peta kendali statistik ±3σ (UCL/CL/LCL), indeks kapabilitas proses Cₚ dan Cₚₖ.',
    isNew: true,
    body: [
      'Statistical Process Control (SPC) memantau kestabilan proses manufaktur secara real-time memakai Peta Kendali Rata-Rata X̄ dengan batas kontrol ±3σ/√n dari garis tengah target μ₀.',
      'Sementara batas kontrol mengukur kestabilan internal mesin, indeks kapabilitas Cₚ dan Cₚₖ menilai apakah produk yang dihasilkan mampu memenuhi batas toleransi spesifikasi desain (USL dan LSL).'
    ],
    formula: 'UCL/LCL = μ₀ ± 3σ/√n  ·  Cₚₖ = min[(USL−μ)/(3σ), (μ−LSL)/(3σ)]',
    tip: 'Geser Mean Drift ke +0,40 mm dan amati bagaimana Cₚ tetap tinggi tetapi Cₚₖ turun drastis serta titik sampel menembus garis UCL.',
    previewExpr: '0.45*sin(2.5*x)+0.15*x'
  },
  {
    id: 'roda-gigi-kinematika',
    cat: 'Teknik Mesin',
    title: 'Transmisi Roda Gigi & Torsi',
    short: 'Animasi pasangan pinion–gear, rasio reduksi Z₂/Z₁, penguatan torsi, dan daya poros.',
    isNew: true,
    body: [
      'Transmisi roda gigi (gear train) mengubah kecepatan sudut dan torsi antara poros penggerak (pinion Z₁) dan poros digerakkan (gear Z₂) melalui rasio gigi i = Z₂ / Z₁.',
      'Pada transmisi reduksi (Z₂ > Z₁), putaran keluaran melambat menjadi n₁ / i namun torsi keluaran meningkat sebanding T₂ = η · i · T₁ sambil mempertahankan kesetimbangan daya P = T · ω.'
    ],
    formula: 'i = Z₂ / Z₁ = n₁ / n₂  ·  T₂ = η · i · T₁  ·  P = T · ω',
    tip: 'Perbesar jumlah gigi keluaran Z₂ hingga 60 pada Z₁ = 15 (rasio 4:1) untuk mengamati penurunan kecepatan n₂ berbanding lurus dengan penguatan torsi.',
    previewExpr: '0.7*sin(3*x)'
  },
  {
    id: 'siklus-carnot-rankine',
    cat: 'Teknik Mesin',
    title: 'Mesin Kalor Carnot & Rankine',
    short: 'Batas efisiensi termodinamika Carnot 1 − T_C/T_H vs turbin uap Rankine dan COP.',
    isNew: true,
    body: [
      'Hukum II Termodinamika menetapkan batas maksimum efisiensi teoretis bagi setiap mesin kalor yang bekerja di antara reservoir panas T_H dan dingin T_C, yaitu efisiensi Carnot η_Carnot = 1 − T_C/T_H (dalam skala Kelvin).',
      'Pada pembangkit listrik tenaga uap (siklus Rankine), ireversibilitas di boiler dan turbin menyebabkan efisiensi aktual sedikit di bawah kurva Carnot, yang dikuantifikasi lewat efisiensi isentropik turbin.'
    ],
    formula: 'η_Carnot = 1 − T_C / T_H  ·  W_net = Q_H − Q_C  ·  COP = T_C / (T_H − T_C)',
    tip: 'Turunkan suhu kondensor T_C dan naikkan suhu boiler T_H secara bersamaan untuk memaksimalkan efisiensi konversi energi turbin.',
    previewExpr: '1.4*(1-exp(-0.6*(x+3)))-0.5'
  },
  {
    id: 'elektrokimia-nernst',
    cat: 'Kimia',
    title: 'Sel Galvani, Nernst & Hukum Faraday',
    short: 'Potensial sel non-standar E_sel, energi bebas ΔG = −nFE, dan massa endapan elektrolisis.',
    isNew: true,
    body: [
      'Sel Galvani menghasilkan tegangan listrik spontan dari reaksi redoks ketika perubahan energi bebas Gibbs bernilai negatif (ΔG = −n · F · E_sel < 0). Pada konsentrasi non-standar, Persamaan Nernst mengoreksi tegangan sel sebesar −(0,0592/n) log Q.',
      'Sebaliknya pada elektrolisis, Hukum I Faraday menghitung massa logam yang diendapkan di katoda sebanding dengan muatan listrik Q = I · t yang dialirkan: m = (I · t · M) / (n · F).'
    ],
    formula: 'E_sel = E° − (0,0592/n) log Q  ·  m = (I · t · M) / (n · F)',
    tip: 'Tingkatkan konsentrasi ion katoda [Cu²⁺] hingga 2,0 M dan turunkan [Zn²⁺] ke 0,05 M untuk melihat E_sel melampaui potensial standar E°.',
    previewExpr: '0.5*log(max(0.1,x+3.2))+0.3'
  },
  {
    id: 'efek-fotolistrik-kuantum',
    cat: 'Fisika',
    title: 'Efek Fotolistrik & Foton Kuantum',
    short: 'Energi foton E = hf, fungsi kerja logam Φ, elektron keluar, dan grafik K_maks(f).',
    isNew: true,
    body: [
      'Menurut hipotesis foton Einstein, cahaya terdiri atas paket energi kuanta E = h·f = hc/λ. Elektron hanya dapat terlepas dari permukaan katoda logam jika energi foton melampaui fungsi kerja logam Φ (atau λ < λ₀).',
      'Kelebihan energi foton diubah menjadi energi kinetik maksimum elektron K_maks = hf − Φ = e·V_s, sedangkan intensitas cahaya hanya memperbanyak jumlah foton (arus fotoelektron), bukan energi per elektron.'
    ],
    formula: 'E = h·f = h·c / λ  ·  K_maks = h·f − Φ = e·V_s',
    tip: 'Pilih logam Seng (Φ = 4,30 eV) lalu geser panjang gelombang λ ke cahaya hijau (520 nm) dan amati elektron berhenti terpancar hingga Anda masuk ke rentang UV (< 288 nm).',
    previewExpr: 'max(0,0.45*x-0.3)'
  },
  {
    id: 'hukum-snellius-lensa',
    cat: 'Fisika',
    title: 'Hukum Snellius, TIR & Lensa Tipis',
    short: 'Pembiasan antar-medium n₁ sin θ₁ = n₂ sin θ₂, pemantulan total, dan diagram sinar lensa.',
    isNew: true,
    body: [
      'Saat berkas cahaya melintasi batas dua medium transparan berbeda kerapatan optik, arah rambatnya berbelok memenuhi Hukum Snellius n₁ sin θ₁ = n₂ sin θ₂. Jika cahaya bergerak dari medium rapat ke renggang (n₁ > n₂) melebihi sudut kritis θ_c, seluruh sinar mengalami Pemantulan Internal Total (prinsip serat optik).',
      'Pada mode Lensa Tipis, persamaan pembuat lensa 1/f = 1/s + 1/s′ menentukan posisi, ukuran perbesaran M = −s′/s, serta sifat bayangan nyata atau maya dari dua sinar utama.'
    ],
    formula: 'n₁ sin θ₁ = n₂ sin θ₂  ·  sin θ_c = n₂/n₁  ·  1/f = 1/s + 1/s′',
    tip: 'Atur n₁ = 1,50 (kaca) ke n₂ = 1,00 (udara) lalu naikkan sudut datang θ₁ melampaui 42° untuk menyaksikan Pemantulan Internal Total (TIR).',
    previewExpr: '0.8*atan(x)'
  },
  {
    id: 'termokimia-entalpi',
    cat: 'Kimia',
    title: 'Termokimia, Entalpi ΔH & Kalorimeter',
    short: 'Profil energi reaksi eksoterm/endoterm, penurunan Eₐ oleh katalis, dan kalorimetri q = mcΔT.',
    isNew: true,
    body: [
      'Termokimia mempelajari pertukaran energi kalor selama reaksi kimia pada tekanan tetap (ΔH = H_produk − H_reaktan). Reaksi eksotermis (ΔH < 0) melepas panas sehingga menaikkan suhu air kalorimeter, sedangkan reaksi endotermis (ΔH > 0) menyerap panas.',
      'Katalis menyediakan jalur mekanisme alternatif dengan energi aktivasi Eₐ lebih rendah sehingga mempercepat reaksi maju dan balik tanpa mengubah nilai ΔH bersih.'
    ],
    formula: 'ΔH = H_produk − H_reaktan  ·  q = m · c · ΔT  ·  ΔH°_rxn = ΣΔH°_f(prod) − ΣΔH°_f(reak)',
    tip: 'Bandingkan reaksi eksotermis (ΔH = −90 kJ/mol) dengan dan tanpa centang katalis untuk melihat ΔH tetap sama sementara puncak penghalang energi turun 35%.',
    previewExpr: '1.3*exp(-3*(x-0.2)^2)-0.3*x'
  },
  {
    id: 'kelarutan-ksp',
    cat: 'Kimia',
    title: 'Kelarutan Molar & Tetapan K_sp',
    short: 'Kesetimbangan garam sukar larut, efek ion senama, dan prediksi endapan Q_sp vs K_sp.',
    isNew: true,
    body: [
      'Garam sukar larut seperti AgCl atau PbI₂ membentuk kesetimbangan heterogen dengan ion-ion terlarutnya yang dinyatakan oleh hasil kali kelarutan K_sp. Penambahan ion senama dari elektrolit lain menggeser kesetimbangan ke kiri dan menekan kelarutan molar garam secara drastis.',
      'Dengan membandingkan hasil kali ion sesaat Q_sp terhadap K_sp, kita dapat memprediksi apakah campuran larutan masih tak jenuh (Q_sp < K_sp) atau langsung membentuk endapan kristal jenuh (Q_sp > K_sp).'
    ],
    formula: 'K_sp(AB) = s²  ·  K_sp(AB₂) = 4s³  ·  Mengendap jika Q_sp > K_sp',
    tip: 'Tambahkan konsentrasi ion senama ke 0,10 M pada PbI₂ lalu lihat bagaimana grafik log(kelarutan s) anjlok berbanding terbalik kuadratik.',
    previewExpr: '-0.6*log(max(0.15,x+3.3))+0.1'
  },
  {
    id: 'integral-substitusi-parsial',
    cat: 'Kalkulus',
    title: 'Teknik Integrasi: Substitusi-u & Parsial',
    short: 'Visualisasi integran f(x), antiturunan F(x), substitusi rantai, dan integrasi parsial ∫u dv.',
    isNew: true,
    body: [
      'Saat integran memuat fungsi komposisi g(x) beserta turunannya g′(x), teknik Substitusi-u mengubah ∫ f(g(x))g′(x) dx menjadi bentuk sederhana ∫ f(u) du dengan batas baru [u(a), u(b)].',
      'Untuk perkalian dua fungsi berbeda jenis seperti x·e^(−kx), digunakan Metode Integral Parsial ∫ u dv = uv − ∫ v du (aturan LIATE untuk memilih u). Kedua hasil eksak langsung dibandingkan dengan integrasi numerik Simpson di kanvas.'
    ],
    formula: '∫ f(g(x))g′(x) dx = ∫ f(u) du  ·  ∫ u dv = u·v − ∫ v du',
    tip: 'Beralih antara mode Substitusi-u dan Integral Parsial pada batas atas b = 2,0 untuk membandingkan kelengkungan antiturunan F(x) serta luas daerah terarsir.',
    previewExpr: '2*x*exp(-x^2)'
  },
  {
    id: 'kurva-polar-parametrik',
    cat: 'Kalkulus',
    title: 'Kurva Polar, Kardioid & Parametrik',
    short: 'Grafik mawar polar r = a cos(nθ), kardioid, kurva Lissajous, vektor kecepatan, dan luas ½∫r² dθ.',
    isNew: true,
    body: [
      'Koordinat polar memetakan jarak radial r terhadap sudut θ menuju koordinat Kartesius x = r cos θ dan y = r sin θ. Persamaan sederhana r = a cos(nθ) menghasilkan kelopak mawar simetris (n kelopak jika n ganjil, 2n jika n genap).',
      'Dalam bentuk parametrik (x(t), y(t)), turunan (x′(t), y′(t)) membentuk vektor kecepatan singgung sepanjang lintasan, dan luas sektor polar dihitung oleh integral A = ½ ∫ r(θ)² dθ.'
    ],
    formula: 'x = r cos θ, y = r sin θ  ·  A = ½ ∫ₐᵇ r² dθ  ·  dy/dx = (dy/dt)/(dx/dt)',
    tip: 'Pada mode Mawar Polar, ubah frekuensi daun n dari bilangan ganjil (3) ke genap (4) untuk menyaksikan jumlah kelopak berlipat dua menjadi 8.',
    previewExpr: '1.2*cos(3*x)'
  },
  {
    id: 'gesekan-statis-kinetis',
    cat: 'Fisika',
    title: 'Gaya Gesek Statis, Kinetis & Slip',
    short: 'Kurva transisi gesek f_g(F), ambang μ_s·N, pasangan material, dan percepatan luncur.',
    isNew: true,
    body: [
      'Gaya gesek statis f_s menyesuaikan besar gaya tarik yang bekerja (f_s = F) hingga mencapai batas maksimum f_s,maks = μ_s · N. Selama F ≤ f_s,maks, benda tetap diam dalam kesetimbangan statis.',
      'Begitu gaya tarik melampaui ambang slip f_s,maks, ikatan mikroskopik permukaan terputus dan benda meluncur dengan gaya gesek kinetis lebih rendah f_k = μ_k · N (karena umumnya μ_k < μ_s), menghasilkan percepatan bersih a = (F − f_k) / m.'
    ],
    formula: 'f_s ≤ μ_s · N  ·  f_k = μ_k · N  ·  a = (F − f_k) / m',
    tip: 'Pilih material Karet/Aspal atau Baja/Baja lalu geser Gaya Tarik (F) melewati nilai ambang f_s,maks untuk melihat lonjakan turunnya gaya gesek pada grafik.',
    previewExpr: 'x<1.2?(x+1.5)*0.6:1.0'
  },
  {
    id: 'perpindahan-kalor',
    cat: 'Fisika',
    title: 'Perpindahan Kalor: Konduksi, Konveksi & Radiasi',
    short: 'Hukum Fourier kAΔT/d, pendinginan konveksi Newton, dan radiasi benda hitam Stefan–Boltzmann T⁴.',
    isNew: true,
    body: [
      'Energi termal mengalir spontan dari suhu tinggi T₁ ke suhu rendah T₂ melalui tiga mekanisme utama: konduksi melalui padatan (Q̇ = k·A·ΔT/d), konveksi aliran fluida (Q̇ = h·A·ΔT), dan radiasi gelombang elektromagnetik (Q̇ = ε·σ·A·(T₁⁴ − T₂⁴)).',
      'Konduktivitas termal k membedakan konduktor panas unggul seperti tembaga (401 W/m·K) dari isolator seperti kayu (0,15 W/m·K), sementara laju radiasi tumbuh amat tajam berbanding pangkat empat suhu mutlak Kelvin.'
    ],
    formula: 'Q̇_kond = kAΔT/d  ·  Q̇_konv = hAΔT  ·  Q̇_rad = εσA(T₁⁴ − T₂⁴)',
    tip: 'Bandingkan laju kalor Q̇ antara dinding Tembaga dan Kayu pada mode Konduksi, lalu pindah ke mode Radiasi untuk mengamati kurva pangkat empat terhadap suhu.',
    previewExpr: '0.12*(x+3)^2-0.6'
  },
  {
    id: 'momen-inersia-sentroid',
    cat: 'Mekanika Teknik',
    title: 'Sentroid, Momen Inersia & Sumbu Sejajar',
    short: 'Titik berat penampang komposit profil-T, Teorema Sumbu Sejajar I = Ī + Ad², radius girasi, dan modulus penampang.',
    isNew: true,
    body: [
      'Sentroid (titik berat luas) menyatakan pusat distribusi geometris suatu penampang melintang dan menentukan letak sumbu netral saat balok mengalami lenturan murni.',
      'Momen inersia luas Iₓ mengukur ketahanan geometris penampang terhadap lenturan: bagian material yang jauh dari sumbu netral (seperti flens profil I atau T) menyumbang kekakuan jauh lebih besar melalui suku A·d² pada Teorema Sumbu Sejajar.'
    ],
    formula: 'ȳ = Σ(Aᵢ yᵢ) / ΣAᵢ  ·  Iₓ = Σ(Īₓ,ᵢ + Aᵢ dᵢ²)  ·  rₓ = √(Iₓ / A)',
    tip: 'Perbesar lebar flens b_f dan tinggi web h_w untuk melihat bagaimana lonjakan jarak d² melipatgandakan momen inersia Iₓ serta modulus penampang S.',
    previewExpr: '0.35*x^2+0.3'
  },
  {
    id: 'tegangan-gabungan-bejana',
    cat: 'Mekanika Teknik',
    title: 'Bejana Tekan Dinding Tipis & Tegangan Gabungan',
    short: 'Tegangan keliling hoop σ_θ = Pr/t, aksial σ_z = Pr/2t, torsi gabungan, dan evaluasi kriteria von Mises.',
    isNew: true,
    body: [
      'Bejana tekan silindris berdinding tipis (rasio r/t ≥ 10) seperti ketel uap, pipa transmisi gas, dan tangki LNG memikul dua tegangan tarik utama serentak: tegangan keliling (hoop stress σ_θ = Pr/t) dan tegangan memanjang (longitudinal σ_z = Pr/(2t)).',
      'Karena tegangan hoop dua kali lebih besar daripada tegangan aksial, pengelasan memanjang pipa harus dirancang jauh lebih kuat. Jika bejana juga mengalami torsi luar T, gabungan σ_θ, σ_z, dan τ dievaluasi memakai tegangan ekivalen von Mises.'
    ],
    formula: 'σ_θ = P·r / t  ·  σ_z = P·r / (2t)  ·  σ_v = √(σ₁² − σ₁σ₂ + σ₂²)',
    tip: 'Kurangi ketebalan dinding t hingga faktor keamanan SF turun di bawah 1,5 untuk menyaksikan ambang bahaya luluh pada dinding bejana.',
    previewExpr: '1.2/max(0.3,x+3.5)'
  },
  {
    id: 'getaran-mekanis-mesin',
    cat: 'Teknik Mesin',
    title: 'Getaran Mekanis 1-DOF, Redaman & Resonansi',
    short: 'Frekuensi alami ωₙ = √(k/m), rasio redaman ζ, kurva transmisibilitas TR, dan desain isolator getaran mesin.',
    isNew: true,
    body: [
      'Setiap mesin berputar memiliki frekuensi alami ωₙ = √(k/m) yang ditentukan oleh massa mesin dan kekakuan dudukan pegas. Bila frekuensi eksitasi putaran mesin ω menyamai ωₙ (rasio r = 1), terjadi resonansi dengan lonjakan getaran berbahaya.',
      'Untuk mengisolasi getaran mesin agar gaya tidak diteruskan ke lantai (TR < 1), rasio frekuensi r harus dirancang melampaui √2 ≈ 1,414 dengan peredam karet atau pegas lunak.'
    ],
    formula: 'ωₙ = √(k / m)  ·  ζ = c / (2√(km))  ·  TR = √[(1+(2ζr)²)/((1−r²)²+(2ζr)²)]',
    tip: 'Geser rasio ω/ωₙ melewati 1,41 ke 2,4 untuk menyaksikan lonjakan resonansi mereda menuju daerah isolasi getaran aman.',
    previewExpr: '1/sqrt((1-(x/2+1)^2)^2+0.15*(x/2+1)^2)'
  },
  {
    id: 'konduksi-sirip-pendingin',
    cat: 'Teknik Mesin',
    title: 'Perpindahan Panas Sirip Pendingin (Heat Sink Fin)',
    short: 'Profil distribusi suhu θ(x)/θ_b, parameter sirip m = √(hP/kA_c), efisiensi sirip η_f, dan pemilihan material.',
    isNew: true,
    body: [
      'Sirip pendingin (extended surface / fin) memperluas luas kontak konveksi pada silinder mesin, radiator, dan pendingin prosesor tanpa memperbesar bodi utama peralatan.',
      'Suhu sepanjang sirip menurun secara hiperbolik menuju suhu lingkungan karena kombinasi konduksi ke dalam sirip (k) dan pelepasan konveksi (h). Material berkonduktivitas tinggi seperti aluminium dan tembaga mempertahankan suhu tinggi hingga ujung sirip sehingga efisiensi η_f tinggi.'
    ],
    formula: 'm = √(hP / (k A_c))  ·  η_f = tanh(mL) / (mL)  ·  Q̇_f = η_f h A_f ΔT',
    tip: 'Bandingkan material Tembaga (k = 398) terhadap Baja Karbon (k = 45) pada panjang sirip L = 60 mm untuk mengamati anjloknya efisiensi ujung sirip pada baja.',
    previewExpr: 'cosh(1.5*(1-max(0,min(1,(x+2)/4))))/cosh(1.5)'
  },
  {
    id: 'elemen-mesin-baut-pegas',
    cat: 'Teknik Mesin',
    title: 'Elemen Mesin: Bantalan Gelinding & Sambungan Baut',
    short: 'Umur lelah bantalan L₁₀ = (C/P)^p jam operasi, perbandingan ball vs roller bearing, serta torsi pratarik baut.',
    isNew: true,
    body: [
      'Bantalan gelinding (ball & roller bearing) dirancang berdasar umur kelelahan L₁₀—yaitu jumlah putaran sebelum 10% populasi mengalami spalling pertama pada lintasan bola/rol akibat tegangan kontak siklik Hertzian.',
      'Dalam perancangan sambungan flange dan kepala silinder, torsi pengencangan T = K · d · F_i menghasilkan gaya pratarik F_i guna mencegah kebocoran maupun kegagalan fatik baut di bawah beban berfluktuasi.'
    ],
    formula: 'L₁₀ = (C / P)^p × 10⁶ putaran  ·  L₁₀h = L₁₀ / (60·n)  ·  T = K · d · Fᵢ',
    tip: 'Perhatikan betapa sensitifnya umur bantalan: menggandakan beban ekivalen P menurunkan umur kerja ball bearing menjadi 1/8 kali semula (2³ = 8)!',
    previewExpr: '1.6/max(0.2,x+2.8)^2'
  },
  {
    id: 'perencanaan-agregat-mrp',
    cat: 'Teknik Industri',
    title: 'Perencanaan Produksi MRP, Safety Stock & Kanban',
    short: 'Kurva persediaan siklus, cadangan pengaman z·σ_d·√L, Reorder Point (ROP), dan kalkulasi kartu Kanban JIT.',
    isNew: true,
    body: [
      'Material Requirements Planning (MRP) dan pengendalian inventori modern menetapkan kapan pesanan pengisian ulang harus dikirim (Reorder Point / ROP) agar stok tidak habis selama waktu tunggu pemasok (lead time L).',
      'Untuk meredam ketidakpastian fluktuasi permintaan harian σ_d, perusahaan menyediakan Safety Stock SS = z·σ_d·√L sesuai tingkat layanan (95% atau 99%), atau memakai kartu Kanban tarik dalam sistem Just-In-Time (JIT).'
    ],
    formula: 'SS = z · σ_d √L  ·  ROP = d · L + SS  ·  N_Kanban = ⌈d · L (1 + α) / C⌉',
    tip: 'Naikkan Service Level dari 95% ke 99% lalu amati lonjakan cadangan pengaman (Safety Stock) untuk menutup variansi ekor distribusi permintaan.',
    previewExpr: '1.5-((x+3)%2)*0.7'
  },
  {
    id: 'ergonomi-beban-kerja-niosh',
    cat: 'Teknik Industri',
    title: 'Ergonomi Industri: Persamaan NIOSH RWL & Waktu Baku',
    short: 'Evaluasi batas beban angkat aman RWL, Lifting Index (LI), dan perhitungan waktu standar stasiun kerja.',
    isNew: true,
    body: [
      'Persamaan Pengangkatan NIOSH memprediksi Recommended Weight Limit (RWL) dari konstanta beban 23 kg yang dikalikan faktor penalti jarak horizontal (HM), ketinggian (VM), dan sudut putar tulang belakang (AM).',
      'Jika Lifting Index LI = Beban / RWL melebihi 1,0, risiko cedera punggung bawah (musculoskeletal disorder) meningkat tajam sehingga tata letak stasiun kerja atau alat bantu angkat wajib dirancang ulang, sekaligus memengaruhi kelonggaran waktu baku produksi.'
    ],
    formula: 'RWL = 23 · HM · VM · DM · AM · FM · CM  ·  LI = Load / RWL  ·  W_b = W_n (1 + allowance)',
    tip: 'Dekatkan jarak horizontal beban H dari 60 cm ke 25 cm dari tubuh dan amati bagaimana RWL aman langsung melonjak hampir dua kali lipat.',
    previewExpr: '1.4/(1+0.3*(x+2))'
  },
  {
    id: 'lintasan-kritis-cpm-pert',
    cat: 'Teknik Industri',
    title: 'Manajemen Proyek CPM/PERT & Penyeimbangan Lini',
    short: 'Jaringan kerja aktivitas, estimasi tiga titik PERT (a+4m+b)/6, penentuan lintasan kritis (slack = 0), dan varians proyek.',
    isNew: true,
    body: [
      'Critical Path Method (CPM) memetakan rangkaian aktivitas proyek untuk menemukan lintasan kritis—yakni jalur aktivitas dengan kelonggaran waktu (Slack = LS − ES) sama dengan nol.',
      'Jika durasi aktivitas memiliki ketidakpastian, metode PERT menghitung waktu ekspektasi tₑ = (a + 4m + b)/6 serta deviasi standar σ = (b − a)/6 agar manajer proyek dapat memperkirakan probabilitas ketepatan tenggat penyelesaian.'
    ],
    formula: 'tₑ = (a + 4m + b) / 6  ·  σ = (b − a) / 6  ·  Slack = LS − ES = LF − EF',
    tip: 'Naikkan durasi jalur bawah C melewati jalur atas B untuk menyaksikan perpindahan otomatis Lintasan Kritis pada diagram jaringan.',
    previewExpr: '0.5*x+0.4'
  },
  {
    id: 'hidrologi-saluran-manning',
    cat: 'Teknik Sipil',
    title: 'Hidrolika Saluran Terbuka (Manning) & Debit Banjir',
    short: 'Rumus kecepatan aliran seragam Manning, jari-jari hidrolik R_h = A/P, debit Q, dan bilangan Froude sub/superkritis.',
    isNew: true,
    body: [
      'Dalam perencanaan drainase perkotaan, irigasi, dan kanal pengendali banjir, Persamaan Manning menghubungkan kecepatan aliran gravitasi terbuka v dengan kekasaran dinding saluran (n), jari-jari hidrolik penampang basah R_h = A/P, dan kemiringan dasar S.',
      'Bilangan Froude Fr = v / √(g·y) membedakan aliran tenang subkritis (Fr < 1) dengan aliran deras berkecepatan tinggi superkritis (Fr > 1) yang rentan menimbulkan loncatan hidrolik (hydraulic jump) penggerus lantai saluran.'
    ],
    formula: 'v = (1/n) R_h^(2/3) S^(1/2)  ·  Q = A · v  ·  Fr = v / √(g · y)',
    tip: 'Naikkan kemiringan dasar S dan perkecil kekasaran n beton halus hingga Fr menembus 1,0 untuk mengamati transisi aliran subkritis ke superkritis.',
    previewExpr: '0.7*sqrt(max(0,x+3))'
  },
  {
    id: 'pondasi-daya-dukung-terzaghi',
    cat: 'Teknik Sipil',
    title: 'Fondasi Dangkal & Daya Dukung Tanah Terzaghi',
    short: 'Kapasitas ultimit q_u = 1,3cN_c + qN_q + 0,4γBN_γ, faktor daya dukung φ′, dan beban kolom izin (SF = 3).',
    isNew: true,
    body: [
      'Fondasi telapak dangkal menyalurkan beban kolom gedung ke lapisan tanah keras tanpa memicu keruntuhan geser tanah ataupun penurunan berlebih. Teori Terzaghi memadukan kontribusi kohesi tanah c, tekanan tanah penutup di atas dasar fondasi (q = γ·D_f), serta lebar telapak B.',
      'Nilai kapasitas daya dukung ultimit q_u kemudian dibagi Faktor Keamanan standar geoteknik (umumnya SF = 3,0) untuk mendapatkan tegangan izin tanah q_izin dan beban kolom aman maksimum.'
    ],
    formula: 'q_u = 1,3 c N_c + γ D_f N_q + 0,4 γ B N_γ  ·  q_izin = q_u / SF',
    tip: 'Perhatikan lonjakan nonlinier faktor N_q dan N_γ ketika sudut geser dalam tanah pasir φ ditingkatkan dari 20° menjadi 36°.',
    previewExpr: '0.22*(x+3)^2'
  },
  {
    id: 'geometrik-jalan-superelevasi',
    cat: 'Teknik Sipil',
    title: 'Rekayasa Jalan: Tikungan Horizontal & Superelevasi',
    short: 'Jari-jari tikungan minimum R_min, kemiringan melintang superelevasi e, gesek ban f_s, dan jarak pandang henti SSD.',
    isNew: true,
    body: [
      'Saat kendaraan melaju di tikungan jalan raya berkecepatan rencana V (km/jam), gaya sentrifugal mendorong kendaraan tergelincir keluar lintasan. Jalan raya dimiringkan ke sisi dalam (superelevasi e) bekerja sama dengan gesekan melintang ban–aspal f_s untuk menjaga kestabilan.',
      'Selain jari-jari minimum R_min, perencana geometrik jalan wajib memeriksa Jarak Pandang Henti (Stopping Sight Distance / SSD) agar pengemudi sempat berhenti sebelum menabrak rintangan di tikungan.'
    ],
    formula: 'R_min = V² / [127(e_max + f_s)]  ·  SSD = 0,278 V tₚ + V² / (254 f)',
    tip: 'Tingkatkan kecepatan rencana jalan V ke 110 km/jam pada tikungan R = 260 m untuk melihat status tikungan berubah dari Aman menjadi Terlalu Tajam.',
    previewExpr: '0.18*x^2'
  },
  {
    id: 'daya-ac-faktor-daya',
    cat: 'Teknik Elektro',
    title: 'Sistem Daya AC, Segitiga Daya & Koreksi Faktor Daya',
    short: 'Hubungan daya aktif P (kW), reaktif Q (kVAR), semu S (kVA), dan ukuran bank kapasitor koreksi cos φ.',
    isNew: true,
    body: [
      'Beban induktif industri seperti motor listrik dan transformator menyerap daya reaktif Q (kVAR) selain daya aktif kerja P (kW), menghasilkan daya semu total S = √(P² + Q²) lebih besar sehingga memperbesar arus saluran dan tagihan kVA.',
      'Dengan memasang bank kapasitor paralel berkapasitas Q_C = P(tan φ₁ − tan φ₂), faktor daya cos φ ditingkatkan mendekati 0,95, menurunkan arus kabel distribusi dan susut daya I²R secara signifikan.'
    ],
    formula: 'P = S cos φ  ·  Q_C = P(tan φ₁ − tan φ₂)  ·  C = Q_C / (2π f V²)',
    tip: 'Geser target faktor daya dari 0,72 menjadi 0,98 untuk melihat ukuran kapasitor kVAR dan penurunan arus saluran listrik.',
    previewExpr: 'sqrt(1+0.4*x^2)'
  },
  {
    id: 'kontrol-pid-respon',
    cat: 'Teknik Elektro',
    title: 'Sistem Kendali PID & Respons Transien Orde-2',
    short: 'Tuning Kₚ, Kᵢ, K_d pada loop umpan balik tertutup, maksimum overshoot (%OS), settling time, dan steady-state error.',
    isNew: true,
    body: [
      'Pengendali PID (Proportional–Integral–Derivative) menjadi tulang punggung otomasi industri mulai dari penggerak servo robotika hingga pengendali suhu dan kecepatan motor DC.',
      'Suku Proporsional Kₚ mempercepat respons naik, suku Integral Kᵢ menghilangkan kesalahan tunak (steady-state error = 0), sementara suku Derivatif K_d meredam osilasi berlebih (overshoot) sebelum sinyal mencapai setpoint.'
    ],
    formula: 'u(t) = Kₚ e(t) + Kᵢ ∫e(τ)dτ + K_d (de/dt)  ·  %OS = exp(−πζ/√(1−ζ²)) × 100%',
    tip: 'Naikkan Kₚ terlalu tinggi dengan K_d = 0 untuk melihat overshoot besar dan osilasi, lalu tambahkan K_d secara bertahap untuk menstabilkan kurva.',
    previewExpr: '1-exp(-0.9*(x+3))*cos(2.5*(x+3))'
  },
  {
    id: 'filter-bode-frekuensi',
    cat: 'Teknik Elektro',
    title: 'Filter Pasif RC & Diagram Bode Frekuensi Potong',
    short: 'Fungsi alih H(jω), frekuensi potong −3 dB f_c = 1/(2πRC), kemiringan −20 dB/dekade, dan respon fasa.',
    isNew: true,
    body: [
      'Filter RC memisahkan sinyal frekuensi yang diinginkan dari derau (noise) berdasarkan sifat reaktansi kapasitor X_C = 1/(2πfC) yang makin kecil pada frekuensi tinggi.',
      'Pada frekuensi potong f_c = 1/(2πRC), daya keluaran turun tepat separuh (−3,01 dB) dan sudut fasa bergeser 45°, diikuti pelemahan seragam sebesar 20 dB setiap kenaikan frekuensi 10 kali lipat (1 dekade).'
    ],
    formula: 'f_c = 1 / (2π R C)  ·  |H(f)|_dB = −10 log₁₀[1 + (f/f_c)²]  ·  φ = −arctan(f/f_c)',
    tip: 'Beralih antara Low-Pass dan High-Pass Filter serta geser frekuensi uji f tepat di f_c untuk mengamati jatuhnya penguatan tepat pada garis −3,01 dB.',
    previewExpr: '-0.8*log(1+exp(2*(x-0.5)))'
  },
  {
    id: 'stoikiometri-pereaksi-pembatas',
    cat: 'Kimia',
    title: 'Reaksi Kimia Industri, Stoikiometri & Pereaksi Pembatas',
    short: 'Pemurnian Bayer–Hall-Héroult, desulfurisasi HDS/Claus, 6 jenis reaksi industri, Avogadro & pereaksi pembatas.',
    isNew: true,
    body: [
      'Reaksi kimia di industri mengubah bahan mentah menjadi produk bernilai tinggi melalui enam kelompok reaksi utama: kombinasi/sintesis (Haber–Bosch N₂ + 3H₂ → 2NH₃), dekomposisi termal semen (CaCO₃ → CaO + CO₂), pengendapan (BaSO₄), pembakaran boiler, netralisasi asam–basa, serta redoks/elektrolisis.',
      'Pada pemurnian logam dan energi, bauksit dimurnikan menjadi alumina lewat Proses Bayer lalu dilebur dalam kriolit cair (Proses Hall–Héroult 2Al₂O₃ + 3C → 4Al + 3CO₂ pada 950°C), sementara bahan bakar dan baja dibebaskan dari pengotor belerang melalui hidrodesulfurisasi (HDS + Proses Claus) dan terak CaO.',
      'Secara kuantitatif, stoikiometri berlandaskan Hukum Kekekalan Massa Lavoisier memadukan rasio molar koefisien, jumlah partikel Bilangan Avogadro (N = n · 6,022×10²³), volume gas STP (22,4 L/mol), identifikasi pereaksi pembatas, dan efisiensi rendemen (% Yield).'
    ],
    formula: 'n = m/M_r = N/N_A  ·  V_STP = n×22,4 L  ·  % Yield = (Aktual/Teoretis)×100%',
    tip: 'Pilih reaksi industri (Amonia Haber–Bosch, Metanol, Air, atau Kalsinasi Semen) lalu ubah massa reaktan untuk mengamati perpindahan pereaksi pembatas, jumlah partikel Avogadro, dan volume gas STP.',
    previewExpr: 'min(1.5,0.5*(x+3))'
  },
  {
    id: 'sifat-koligatif-larutan',
    cat: 'Kimia',
    title: 'Sifat Koligatif Larutan & Tekanan Osmotik',
    short: 'Kenaikan titik didih ΔT_b, penurunan titik beku ΔT_f, tekanan osmotik π = MRTi, dan efek disosiasi ion van ’t Hoff.',
    isNew: true,
    body: [
      'Sifat koligatif larutan bergantung murni pada jumlah partikel zat terlarut di dalam pelarut, bukan pada identitas kimianya. Zat elektrolit seperti NaCl terdisosiasi menjadi 2 ion (i ≈ 2) dan CaCl₂ menjadi 3 ion (i ≈ 3) sehingga efek koligatifnya berlipat ganda dibanding zat nonelektrolit seperti glukosa.',
      'Prinsip penurunan titik beku digunakan pada antibeku radiator mesin (etilen glikol) serta penaburan garam di jalan bersalju, sedangkan tekanan osmotik menjadi dasar pemurnian air laut sistem Reverse Osmosis (RO).'
    ],
    formula: 'ΔT_b = K_b m i  ·  ΔT_f = K_f m i  ·  π = M R T i',
    tip: 'Bandingkan Glukosa (i=1) dengan CaCl₂ (i=3) pada molalitas sama 2,0 m untuk menyaksikan penurunan titik beku tiga kali lebih dalam.',
    previewExpr: '0.6*(x+1)'
  },
  {
    id: 'hukum-laju-arrhenius',
    cat: 'Kimia',
    title: 'Persamaan Arrhenius & Energi Aktivasi Kinetika',
    short: 'Ketergantungan konstanta laju k terhadap suhu mutlak T, plot linear ln(k) vs 1/T, dan peran katalis menurunkan Eₐ.',
    isNew: true,
    body: [
      'Svante Arrhenius merumuskan bahwa konstanta laju reaksi k meningkat secara eksponensial seiring kenaikan suhu Kelvin karena fraksi tumbukan molekul yang melampaui penghalang energi aktivasi Eₐ bertambah pesat sesuai faktor Boltzmann e^(−Eₐ/RT).',
      'Plot ln(k) terhadap 1/T membentuk garis lurus bergradien negatif −Eₐ/R. Penambahan katalis melandaikan kemiringan garis tersebut dengan menyediakan jalur reaksi berenergi aktivasi lebih rendah.'
    ],
    formula: 'k = A exp(−Eₐ / (RT))  ·  ln(k₂/k₁) = −(Eₐ/R)(1/T₂ − 1/T₁)',
    tip: 'Aktifkan opsi Katalis (−28% Eₐ) dan lihat bagaimana konstanta laju k melonjak ratusan kali lipat bahkan pada suhu ruangan yang sama.',
    previewExpr: '-0.8*(x+1)+0.4'
  },
  {
    id: 'induksi-faraday-transformator',
    cat: 'Fisika',
    title: 'Induksi Faraday, Fluks Magnetik & Transformator',
    short: 'Hukum Faraday ε = −N dΦ_B/dt, arah arus induksi Lenz, serta trafo Step-Up & Step-Down V_s/V_p = N_s/N_p.',
    isNew: true,
    body: [
      'Hukum Induksi Faraday menyatakan bahwa perubahan fluks magnetik Φ_B yang menembus suatu kumparan menghasilkan Gaya Gerak Listrik (GGL) induksi sebanding dengan laju perubahan fluks dan jumlah lilitan N, sedangkan tanda minus (Hukum Lenz) menunjukkan arah arus induksi selalu melawan perubahan fluks penyebabnya.',
      'Prinsip induksi bersama ini menggerakkan transformator daya AC untuk menaikkan tegangan transmisi listrik jarak jauh (memperkecil arus I dan susut daya I²R) serta menurunkannya kembali secara aman untuk rumah tangga dan mesin pabrik.'
    ],
    formula: 'ε = −N (dΦ_B / dt)  ·  V_s / V_p = N_s / N_p = I_p / I_s',
    tip: 'Ubah jumlah lilitan sekunder N_s melampaui N_p untuk beralih dari transformator Step-Down menjadi Step-Up dan amati gelombang keluaran v_s(t).',
    previewExpr: '1.3*sin(2*x)'
  },
  {
    id: 'gravitasi-orbit-kepler',
    cat: 'Fisika',
    title: 'Gravitasi Newton, Kecepatan Lepas & Hukum Kepler',
    short: 'Medan gravitasi g(r), kecepatan orbit melingkar v_orb = √(GM/r), kecepatan lepas v_esc, dan periode satelit.',
    isNew: true,
    body: [
      'Gaya gravitasi sentral F = GMm/r² bertindak sebagai gaya sentripetal mv²/r yang menahan planet maupun satelit komunikasi di lintasan orbitnya dengan kelajuan orbit v_orb = √(GM/r) serta periode orbit mematuhi Hukum III Kepler T² = (4π²/GM)r³.',
      'Agar sebuah wahana antariksa terlepas permanen dari sumur gravitasi planet (energi mekanik total = 0 di tak hingga), roket harus mencapai kecepatan lepas v_esc = √(2GM/r) = √2 · v_orb (≈ 11,2 km/s di permukaan Bumi).'
    ],
    formula: 'v_orb = √(GM / r)  ·  v_esc = √(2GM / r)  ·  T² = (4π² / GM) r³',
    tip: 'Naikkan ketinggian satelit ke 35.800 km untuk menyaksikan periode orbit mendekati 24 jam (orbit geostasioner satelit komunikasi).',
    previewExpr: '1.2/sqrt(max(0.25,x+3.5))'
  },
  {
    id: 'distilasi-mccabe-thiele',
    cat: 'Teknik Kimia & Sistem',
    title: 'Kolom Distilasi Biner McCabe–Thiele',
    short: 'Kurva kesetimbangan uap–cair VLE, rasio refluks R, garis operasi pengayaan/pelucutan, dan jumlah stage teoretis.',
    body: [
      'Distilasi fraksionasi memisahkan campuran biner berdasarkan perbedaan volatilitas relatif α antar komponen di dalam kolom bertingkat tray demi tray.',
      'Metode grafis McCabe–Thiele memetakan kurva kesetimbangan y* = αx/[1+(α−1)x] bersama garis operasi seksi pengayaan (kemiringan R/(R+1)) dan seksi pelucutan untuk menghitung jumlah tahap kesetimbangan (stage teoretis) minimum dalam perancangan kilang kimia dan migas.'
    ],
    formula: 'y* = αx / [1 + (α − 1)x]  ·  y_{n+1} = [R/(R+1)] xₙ + x_D/(R+1)',
    tip: 'Turunkan rasio refluks R mendekati refluks minimum hingga garis operasi hampir menyentuh kurva kesetimbangan dan amati melonjaknya jumlah stage yang dibutuhkan.',
    previewExpr: '2.6*(max(0,min(1,(x+3)/6)))/(1+1.6*(max(0,min(1,(x+3)/6))))'
  },
  {
    id: 'kurva-sn-fatik',
    cat: 'Mekanika Teknik',
    title: 'Kelelahan Logam (Kurva S–N) & Kriteria Goodman',
    short: 'Batas tahan fatik S_e, persamaan Basquin S–N, garis keamanan Goodman–Soderberg, dan faktor keamanan siklik.',
    isNew: true,
    body: [
      'Komponen mesin yang memikul beban berulang seperti poros engkol, bilah turbin, dan pegas dapat patah pada tegangan jauh di bawah kekuatan luluh statisnya melalui fenomena kelelahan logam (fatigue). Kurva S–N memetakan amplitudo tegangan terhadap jumlah siklus N hingga patah.',
      'Jika terdapat tegangan rata-rata σ_m (mean stress) selain amplitudo bolak-balik σ_a, kriteria Goodman 1/n_f = σ_a/S_e + σ_m/S_ut membatasi zona aman umur tak terhingga maupun risiko luluh statis.'
    ],
    formula: '1/n_f = σ_a / S_e + σ_m / S_ut  ·  S_e ≈ 0,5 S_ut  ·  S_f(N) = a · N^b',
    tip: 'Pada Diagram Goodman, naikkan tegangan rata-rata σ_m dan amati menyempitnya amplitudo tegangan σ_a yang diizinkan agar tetap berada di dalam zona aman.',
    previewExpr: '1.5*exp(-0.28*(x+3))'
  },
  {
    id: 'pompa-sentrifugal-hq',
    cat: 'Teknik Mesin',
    title: 'Pompa Sentrifugal: Kurva H–Q, Titik Kerja & NPSH',
    short: 'Perpotongan kurva head pompa H_p(Q) dan sistem pipa H_s(Q), daya poros, efisiensi BEP, serta cek kavitasi NPSH.',
    isNew: true,
    body: [
      'Pompa sentrifugal memasok head tekanan ke fluida kerja, yang menurun kuadratis seiring bertambahnya laju alir Q. Sebaliknya, kebutuhan head sistem pemipaan meningkat seiring kuadrat debit akibat kerugian gesekan Darcy–Weisbach.',
      'Titik kerja (operating point) terbentuk tepat di perpotongan kurva pompa dan kurva sistem. Perancang juga wajib memastikan Net Positive Suction Head Tersedia (NPSH_a) melampaui NPSH_r pompa agar gelembung uap kavitasi tidak merusak impeler.'
    ],
    formula: 'H_p(Q) = H₀ − k_p Q²  ·  P = ρ g Q H / η  ·  NPSH_a > NPSH_r',
    tip: 'Tingkatkan faktor hambatan katup pipa untuk menyaksikan titik kerja Q_op bergeser ke kiri dan head kerja H_op naik mengikuti kurva pompa.',
    previewExpr: '2.0-0.16*(x+2)^2'
  },
  {
    id: 'siklus-refrigerasi-cop',
    cat: 'Teknik Mesin',
    title: 'Siklus Refrigerasi Kompresi Uap & Pompa Kalor (P–h)',
    short: 'Diagram tekanan–entalpi P–h refrigeran R134a/R410A/R32, kerja kompresor, kapasitas pendinginan, dan nilai COP.',
    isNew: true,
    body: [
      'Mesin pendingin, AC, dan cold storage memindahkan panas dari ruang bersuhu rendah T_evap ke lingkungan lebih hangat T_cond lewat empat proses: kompresi uap (1→2), kondensasi pelepasan kalor (2→3), ekspansi katup isentalpik (3→4), dan evaporasi penyerapan kalor (4→1).',
      'Kinerja mesin pendingin diukur dengan Coefficient of Performance COP_R = (h₁ − h₄)/(h₂ − h₁), yang selalu dibatasi oleh nilai ideal siklus Carnot terbalik.'
    ],
    formula: 'COP_R = q_L / w_in = (h₁ − h₄) / (h₂ − h₁)  ·  Q̇_L = ṁ (h₁ − h₄)',
    tip: 'Turunkan suhu evaporator T_evap ke −20°C dengan suhu kondensor tinggi untuk menyaksikan kerja kompresor w_in melonjak dan COP turun drastis.',
    previewExpr: '1.2-0.25*x'
  },
  {
    id: 'rembesan-aliran-tanah',
    cat: 'Teknik Sipil',
    title: 'Aliran Air Tanah Darcy & Rembesan Bendungan (Flow Net)',
    short: 'Jaring aliran N_f/N_d di bawah bendungan & turap potong, debit rembesan q = k·ΔH·N_f/N_d, dan faktor aman piping.',
    isNew: true,
    body: [
      'Perbedaan tinggi muka air hulu dan hilir bendungan mendorong air merembes melalui pori tanah di bawah pondasi sesuai Hukum Darcy. Metode grafis jaring aliran (flow net) membagi medan rembesan menjadi N_f saluran aliran dan N_d penurunan potensial.',
      'Bila gradien hidrolik keluar di kaki hilir bendungan melampaui gradien kritis (i_c ≈ 1,0), butiran pasir terangkat membentuk gejala didih/erosi buluh (piping) yang mengancam keruntuhan bendungan—sehingga perlu dipasang turap potong (sheet pile cut-off).'
    ],
    formula: 'q = k · ΔH · (N_f / N_d)  ·  i_exit = ΔH / (N_d · Δl)  ·  SF = i_c / i_exit',
    tip: 'Perpanjang lintasan turap potong (cut-off wall) untuk menurunkan gradien hidrolik keluar i_exit dan menaikkan faktor keamanan piping.',
    previewExpr: '-0.5*cos(x)'
  },
  {
    id: 'penyeimbangan-lini-perakitan',
    cat: 'Teknik Industri',
    title: 'Penyeimbangan Lini Perakitan (Line Balancing) & Takt Time',
    short: 'Kalkulasi Takt Time dari target shift, distribusi beban stasiun kerja, identifikasi bottleneck, dan efisiensi lini.',
    isNew: true,
    body: [
      'Dalam manufaktur aliran kontinu, Takt Time menetapkan ritme produksi maksimum per unit agar pabrik memenuhi permintaan pelanggan tepat waktu: T_takt = Waktu Kerja Tersedia / Target Output.',
      'Line Balancing membagi elemen kerja ke sejumlah stasiun kerja (workstation) seimbang tanpa melebihi Takt Time di stasiun mana pun sehingga idle time (balance delay) minimal dan efisiensi lini melampaui 80%.'
    ],
    formula: 'T_takt = T_tersedia / D  ·  η_lini = Σtᵢ / (K · T_bottleneck) × 100%',
    tip: 'Kurangi jumlah stasiun kerja dari 4 ke 3 untuk melihat munculnya stasiun bottleneck berwarna oranye yang melampaui garis Takt Time target.',
    previewExpr: '0.8+0.4*sin(2*x)'
  },
  {
    id: 'motor-induksi-torsi-slip',
    cat: 'Teknik Elektro',
    title: 'Motor Induksi 3-Fasa: Kurva Torsi–Slip & Efisiensi',
    short: 'Kecepatan sinkron 120f/P, slip operasi s, torsi start & breakdown puncak, serta kontrol kecepatan V/f.',
    isNew: true,
    body: [
      'Motor induksi 3-fasa bekerja berdasarkan medan putar stator berkecepatan sinkron n_s = 120f/P. Agar arus induksi dan torsi elektromagnetik terbangkit, rotor berputar sedikit lebih lambat dengan slip s = (n_s − n_r)/n_s.',
      'Mengubah resistansi rotor R₂′ menggeser letak puncak torsi breakdown ke putaran rendah untuk meningkatkan torsi start, sementara pengendali VFD mengatur frekuensi f secara proporsional dengan tegangan (V/f konstan) untuk kontrol kecepatan tanpa kehilangan torsi.'
    ],
    formula: 'n_s = 120 f / P  ·  s = (n_s − n_r) / n_s  ·  T ∝ V² (R₂′/s) / [(R₁+R₂′/s)² + X²]',
    tip: 'Naikkan resistansi rotor R₂′ untuk melihat torsi awal (starting torque pada n = 0) meningkat drastis tanpa mengubah besar torsi maksimum T_maks.',
    previewExpr: '2.2*(1-x/3)/((1-x/3)^2+0.3)'
  },
  {
    id: 'absorpsi-gas-packed-tower',
    cat: 'Teknik Kimia & Sistem',
    title: 'Absorpsi Gas–Cair & Tinggi Kolom Packed Tower (HTU–NTU)',
    short: 'Garis operasi rasio L/G vs kurva kesetimbangan Henry y* = mx, faktor absorpsi A, jumlah unit transfer N_OG, dan tinggi packing Z.',
    isNew: true,
    body: [
      'Menara absorpsi berkemasan (packed tower) melarutkan polutan atau komponen gas berharga (seperti CO₂, H₂S, NH₃) ke dalam pelarut cair yang mengalir berlawanan arah (counter-current) dari puncak menara.',
      'Tinggi hamparan isian kolom dihitung dari perkalian Tinggi Unit Transfer (H_OG, bergantung hidrodinamika packing) dengan Jumlah Unit Transfer (N_OG) yang meningkat tajam apabila faktor absorpsi A = L/(mG) mendekati batas 1.'
    ],
    formula: 'A = L / (m G)  ·  Z = H_OG · N_OG  ·  y = (L/G) x + y₂',
    tip: 'Turunkan rasio aliran pelarut L/G mendekati kemiringan kesetimbangan m untuk menyaksikan garis operasi berimpit (pinch) dan tinggi menara Z melonjak.',
    previewExpr: '0.65*(x+3)*0.4'
  },
  {
    id: 'peluruhan-radioaktif-nuklir',
    cat: 'Fisika',
    title: 'Peluruhan Radioaktif, Waktu Paruh & Penanggalan Karbon-14',
    short: 'Hukum peluruhan eksponensial N(t) = N₀ e^(−λt), konstanta peluruhan λ = ln2/t_½, aktivitas isotop, dan umur fosil.',
    isNew: true,
    body: [
      'Inti atom tidak stabil meluruh secara acak dengan laju sebanding jumlah inti yang tersisa, mengikuti fungsi eksponensial murni N(t) = N₀ e^(−λt) = N₀ (½)^(t/t_½).',
      'Waktu paruh t_½ merupakan selang waktu khas yang diperlukan agar separuh inti meluruh—sifat konstan tak terpengaruh suhu maupun tekanan, yang menjadi dasar penanggalan radiokarbon fosil (C-14, t_½ = 5.730 tahun) dan terapi kedokteran nuklir (I-131).'
    ],
    formula: 'N(t) = N₀ e^(−λt)  ·  t_½ = ln(2) / λ  ·  A(t) = λ N(t)',
    tip: 'Pilih isotop Karbon-14 lalu geser waktu berlalu ke 3,0 t_½ untuk memeriksa bagaimana sisa isotop tepat menyisakan 12,5% dari kadar awal.',
    previewExpr: '1.8*exp(-0.5*(x+2.5))'
  },
  {
    id: 'gelombang-berdiri-akustik',
    cat: 'Fisika',
    title: 'Gelombang Berdiri Tali, Pipa Organa & Harmonik Akustik',
    short: 'Superposisi gelombang berlawanan arah pada tali terikat, pipa organa terbuka/tertutup, posisi simpul–perut, dan frekuensi nada atas.',
    isNew: true,
    body: [
      'Interferensi dua gelombang harmonik identik yang merambat berlawanan arah menghasilkan pola gelombang berdiri (standing wave) dengan titik-titik simpul (node) yang selalu diam dan titik perut (antinode) bergetar maksimum.',
      'Pada tali terikat kedua ujung dan pipa organa terbuka kedua ujung, semua bilangan harmonik n = 1, 2, 3, … muncul sebagai frekuensi resonansi f_n = n·v/(2L), sedangkan pipa organa tertutup satu ujung hanya mengizinkan harmonik ganjil f_n = (2k−1)·v/(4L).'
    ],
    formula: 'Tali / Pipa Terbuka: f_n = n v / (2L)  ·  Pipa Tertutup: f_n = (2k−1) v / (4L)',
    tip: 'Bandingkan mode Pipa Terbuka dan Pipa Tertutup pada orde ke-2 untuk melihat perbedaan simpul di ujung tertutup serta loncatan frekuensi harmonik ganjil.',
    previewExpr: '1.3*sin(2*x)'
  },
  {
    id: 'diagram-fasa-pt',
    cat: 'Kimia',
    title: 'Diagram Fasa P–T, Titik Tripel & Fluida Superkritis',
    short: 'Peta batas kesetimbangan padat–cair–gas pada Air (H₂O) & CO₂, Titik Tripel, Titik Kritis, serta ekstraksi fluida superkritis.',
    isNew: true,
    body: [
      'Diagram fasa P–T memetakan wujud kesetimbangan termodinamika suatu zat murni pada setiap kombinasi suhu dan tekanan. Tiga garis batas fasa (sublimasi, pelelehan, penguapan) bertemu tepat di Titik Tripel di mana padat, cair, dan gas hadir bersamaan.',
      'Air memiliki anomali kemiringan garis leleh negatif (es mengapung di air dan mencair bila ditekan), sedangkan CO₂ pada tekanan 1 atm langsung menyublim menjadi gas karena titik tripelnya berada di atas 5,11 atm.'
    ],
    formula: 'Persamaan Clausius–Clapeyron: dP/dT = ΔH / (T ΔV)',
    tip: 'Pindahkan mode ke CO₂ lalu atur suhu 40°C dan tekanan 80 atm untuk masuk ke zona Fluida Superkritis yang banyak dipakai dalam dekafeinasi kopi industri.',
    previewExpr: '0.3*exp(0.45*x)-0.4'
  },
  {
    id: 'deret-fourier-harmonik',
    cat: 'Kalkulus',
    title: 'Deret Fourier & Spektrum Harmonik Gelombang Periodik',
    short: 'Ekspansi fungsi periodik menjadi jumlahan sinus–kosinus S_N(x), gelombang kotak/gigi gergaji/segitiga, dan fenomena Gibbs.',
    isNew: true,
    body: [
      'Teorema Fourier membuktikan bahwa hampir setiap sinyal periodik—bahkan gelombang kotak yang memiliki loncatan diskontinu tajam—dapat direkonstruksi sebagai jumlahan tak hingga gelombang sinus dan kosinus harmonik.',
      'Semakin banyak suku harmonik N dijumlahkan pada gelombang kotak, kurva makin rapat mengikuti target kecuali di dekat titik lompatan tempat munculnya lonjakan stabil ~8,9% yang dikenal sebagai Fenomena Gibbs.'
    ],
    formula: 'f(x) = a₀/2 + Σ [aₙ cos(nx) + bₙ sin(nx)]  ·  Kotak: bₙ = 4A / (nπ), n ganjil',
    tip: 'Geser jumlah suku harmonik N dari 1 hingga 25 pada mode Gelombang Kotak lalu bandingkan kehalusan konvergensi pada mode Gelombang Segitiga.',
    previewExpr: '1.1*(sin(x)+sin(3*x)/3+sin(5*x)/5)'
  },
  {
    id: 'uji-hipotesis-statistik',
    cat: 'Data & Peluang',
    title: 'Uji Hipotesis Statistik, Nilai-p & Kurva Daya (α vs β)',
    short: 'Distribusi H₀ vs H₁, daerah kritis taraf signifikansi α, galat Tipe II (β), statistical power (1−β), serta keputusan uji-Z.',
    isNew: true,
    body: [
      'Dalam pengambilan keputusan berbasis data eksperimen dan kendali mutu, uji hipotesis membandingkan statistik sampel terhadap distribusi hipotesis nol H₀ guna mengukur peluang munculnya hasil ekstrem secara kebetulan (p-value).',
      'Memperkecil batas kesalahan Tipe I (α) secara langsung memperbesar risiko kesalahan Tipe II (β), sementara menambah ukuran sampel n mempersempit simpangan baku SE = σ/√n sehingga daya uji (1 − β) meningkat tajam.'
    ],
    formula: 'Z = (x̄ − μ₀) / (σ/√n)  ·  Daya Uji = 1 − β = P(Tolak H₀ | H₁ benar)',
    tip: 'Naikkan ukuran sampel n dari 9 ke 65 pada efek δ/σ tetap untuk menyaksikan kurva H₀ dan H₁ menyempit tajam hingga daya statistik melampaui 95%.',
    previewExpr: '1.6*exp(-0.9*(x+0.7)^2)+1.4*exp(-0.9*(x-0.9)^2)'
  },
  {
    id: 'diferensiasi-implisit',
    cat: 'Kalkulus',
    title: 'Diferensiasi Implisit, Garis Singgung & Aplikasi Industri',
    short: 'Fungsi implisit F(x,y)=0, aturan rantai dy/dx, aturan perkalian, pangkat rasional x^(m/n), dan sistem pneumatik PV = C.',
    isNew: true,
    body: [
      'Berbeda dengan fungsi eksplisit y = f(x), fungsi implisit F(x, y) = 0 mencampurkan variabel x dan y dalam satu persamaan (misalnya x² + y² = 25 atau x³ + y³ − 9xy = 0). Dengan diferensiasi implisit, kedua ruas diturunkan langsung terhadap x tanpa memisahkan y terlebih dahulu.',
      'Kunci utamanya adalah Aturan Rantai d/dx[f(y)] = f′(y)·(dy/dx) karena y dipandang sebagai fungsi dari x, disertai Aturan Perkalian d/dx(uv) = u′v + uv′ bila muncul suku campuran x·y, serta berlaku pula aturan pangkat bilangan rasional d/dx(x^(m/n)) = (m/n) x^(m/n − 1).',
      'Nilai dy/dx = −Fₓ/Fᵧ langsung menghasilkan gradien garis singgung kurva m di titik (x₁, y₁) untuk inspeksi kontur lubang stamping maupun jig welding, serta mengukur sensitivitas tekanan terhadap volume dP/dV = −P/V pada sistem pneumatik dan kompresor gas isothermal PV = C.'
    ],
    formula: 'd/dx[F(x,y)] = 0  ·  dy/dx = −Fₓ / Fᵧ  ·  dP/dV = −P / V  ·  d/dx(x^r) = r x^(r−1)',
    tip: 'Coba mode Lingkaran / Stamping pada R = 5 di titik (3, 4) untuk memverifikasi garis singgung 3x + 4y = 25, lalu pindah ke mode Pneumatik PV = C untuk mengamati sensitivitas dP/dV.',
    previewExpr: 'sqrt(max(0,4-x^2))'
  },
  {
    id: 'analisis-gravimetri',
    cat: 'Kimia',
    title: 'Kimia Analitik & Industri: Analisis Gravimetri',
    short: 'Metode pengendapan, volatilisasi, elektrodeposisi & termal; pencucian–digesti–rekristalisasi; pengotor dan faktor gravimetri.',
    isNew: true,
    body: [
      'Gravimetri adalah metode analisis kimia kuantitatif berpresisi tinggi yang menentukan kadar analit dalam sampel berdasarkan pengukuran massa dengan neraca analitik (±0,0001 g) setelah diubah menjadi senyawa murni, stabil, dan berkorespondensi stoikiometris hingga massa konstan (m₁ ≈ m₂).',
      'Terdapat empat metode utama gravimetri: Pengendapan/Presipitasi (misalnya Ag⁺ + Cl⁻ → AgCl↓ atau Ba²⁺ + SO₄²⁻ → BaSO₄↓), Volatilisasi (pengukuran kadar air pangan dari susut massa penguapan), Elektrodeposisi (pelapisan logam Cu di katoda), serta Gravimetri Termal (dekomposisi kalsinasi batu kapur CaCO₃ → CaO + CO₂↑).',
      'Kualitas endapan dijaga lewat pencucian (akuades, elektrolit encer pencegah peptisasi, atau larutan ion senama), digesti/pematangan kristal 15–60 menit, dan rekristalisasi guna menekan lima jenis pengotor (adsorpsi, oklusi, inklusi, kopresipitasi, dan pengotor mekanis) yang menyebabkan galat massa positif.'
    ],
    formula: '% Analit = [(m_endapan × FG) / m_sampel] × 100%  ·  FG = (a · M_r,analit) / (b · M_r,endapan)',
    tip: 'Pada mode Pengendapan Cl⁻/AgCl, naikkan massa pengotor (oklusi/adsorpsi) untuk melihat langsung persentase galat positif pada perhitungan kadar analit, lalu uji mode Volatilisasi, Elektrodeposisi, dan Termal.',
    previewExpr: '0.6*(x+1.5)-0.4'
  },
  {
    id: 'polinomial-akar',
    cat: 'Aljabar',
    title: 'Polinomial, Skema Horner & Akar Rasional',
    short: 'Pembagian sintetis Horner, teorema sisa P(x₀), deteksi akar real kubik, dan titik belok/stasioner.',
    isNew: true,
    body: [
      'Suku banyak (polinomial) berderajat n berbentuk P(x) = aₙxⁿ + … + a₁x + a₀ muncul luas mulai dari aljabar SMA hingga pemodelan sistem teknik. Menurut Teorema Sisa, hasil pembagian P(x) oleh (x − x₀) menghasilkan sisa tepat sebesar P(x₀).',
      'Jika P(x₀) = 0, maka (x − x₀) merupakan faktor linear tepat dari polinomial tersebut (Teorema Faktor). Skema Horner mengevaluasi nilai P(x₀) sekaligus menghasilkan koefisien hasil bagi Q(x) berderajat lebih rendah.'
    ],
    formula: 'P(x) = (x − x₀)Q(x) + P(x₀)  ·  P(x₀) = 0 ⇔ (x − x₀) faktor',
    tip: 'Atur x₀ tepat di salah satu titik potong sumbu-x (misal x₀ = 1 atau −1 pada polinomial baku) untuk memverifikasi sisa pembagian Horner bernilai nol.',
    previewExpr: '0.25*x^3-0.75*x^2-0.25*x+0.75'
  },
  {
    id: 'bilangan-kompleks-argand',
    cat: 'Aljabar',
    title: 'Bilangan Kompleks, Bidang Argand & Teorema De Moivre',
    short: 'Representasi kartesius a+bi, polar r∠θ, eksponensial Euler r·e^(iθ), perkalian rotasi, dan pangkat De Moivre.',
    isNew: true,
    body: [
      'Bilangan kompleks z = a + bi memperluas garis bilangan real ke bidang dua dimensi (Bidang Argand) dengan sumbu datar Real dan sumbu tegak Imajiner. Dalam teknik elektro AC dan getaran mekanik, representasi fasor polar z = r(cos θ + i sin θ) = r e^(iθ) sangat menyederhanakan analisis fase.',
      'Saat dua bilangan kompleks dikalikan, modulusnya saling dikalikan (r₁·r₂) dan sudut fasenya saling dijumlahkan (θ₁ + θ₂), sehingga pemangkatan zⁿ memenuhi Teorema De Moivre: zⁿ = rⁿ∠nθ.'
    ],
    formula: 'z = a + bi = r e^(iθ)  ·  z₁·z₂ = (r₁r₂)∠(θ₁+θ₂)  ·  zⁿ = rⁿ(cos nθ + i sin nθ)',
    tip: 'Pilih mode De Moivre z₁ⁿ lalu ubah pangkat n dari 1 hingga 5 untuk mengamati vektor berputar kelipatan sudut θ₁ sambil memanjang secara eksponensial bila |z₁| > 1.',
    previewExpr: '1.2*cos(x)'
  },
  {
    id: 'kalkulus-multivariabel-gradien',
    cat: 'Kalkulus',
    title: 'Kalkulus Multivariabel: Kontur f(x,y) & Vektor Gradien',
    short: 'Peta kontur level f(x,y)=C, turunan parsial ∂f/∂x & ∂f/∂y, vektor gradien ∇f, dan titik pelana (saddle point).',
    isNew: true,
    body: [
      'Fungsi dua peubah z = f(x, y) membentuk permukaan ruang tiga dimensi yang dapat dipetakan pada bidang datar melalui kurva ketinggian (kurva kontur f(x, y) = C). Turunan parsial ∂f/∂x mengukur laju perubahan permukaan hanya searah sumbu-x dengan y ditahan konstan.',
      'Vektor gradien ∇f = ⟨∂f/∂x, ∂f/∂y⟩ selalu menunjuk tepat ke arah kenaikan paling curam (steepest ascent) dan selalu tegak lurus terhadap garis singgung kurva kontur di titik tersebut—prinsip inti optimasi gradien dan mekanika fluida.'
    ],
    formula: '∇f = ⟨∂f/∂x, ∂f/∂y⟩  ·  D_u f = ∇f · û  ·  Arah naik maks: û = ∇f / ‖∇f‖',
    tip: 'Pindah ke mode Pelana 0,6(x² − y²) dan geser titik P(x₀, y₀) melintasi titik asal (0,0) untuk menyaksikan arah vektor gradien berbalik akibat titik pelana.',
    previewExpr: '0.5*x^2-0.8'
  },
  {
    id: 'transformasi-laplace-ode',
    cat: 'Kalkulus',
    title: 'Transformasi Laplace, Bidang-s & Respons ODE Orde-2',
    short: 'Fungsi alih G(s), lokasi pole di bidang kompleks s, rasio redaman ζ, % overshoot, dan respons step y(t).',
    isNew: true,
    body: [
      'Transformasi Laplace L{f(t)} = ∫₀^∞ f(t) e^(−st) dt mengubah persamaan diferensial linear (ODE) yang rumit menjadi persamaan aljabar polinomial dalam variabel kompleks s = σ + jω.',
      'Pada sistem orde-2 standar (suspensi kendaraan, rangkaian RLC, kontrol servo), letak kutub (poles) penyebut s² + 2ζωₙs + ωₙ² menentukan apakah respons sistem berosilasi (underdamped ζ < 1), tercepat tanpa overshoot (critically damped ζ = 1), atau lambat tanpa osilasi (overdamped ζ > 1).'
    ],
    formula: 'G(s) = ωₙ² / (s² + 2ζωₙs + ωₙ²)  ·  %OS = exp(−πζ / √(1−ζ²)) × 100%',
    tip: 'Naikkan rasio redaman ζ dari 0,2 menjadi 1,0 untuk melihat osilasi dan overshoot menghilang tepat di batas redaman kritis.',
    previewExpr: '1-exp(-0.5*(x+3))*cos(2.5*(x+3))'
  },
  {
    id: 'integrasi-numerik-galat',
    cat: 'Kalkulus',
    title: 'Integrasi Numerik: Trapesium, Simpson 1/3 & Analisis Galat',
    short: 'Aproksimasi integral tentu pada fungsi non-elementer (Gaussian), perbandingan galat O(h²) Trapesium vs O(h⁴) Simpson.',
    isNew: true,
    body: [
      'Banyak fungsi penting di sains dan teknik—seperti kurva lonceng Gaussian e^(−x²) atau data hasil uji mesin—tidak memiliki antiturunan elementer tertutup sehingga wajib dihitung dengan metode integrasi numerik.',
      'Aturan Trapesium menghampiri tiap pias dengan garis lurus (orde galat O(h²)), sedangkan Aturan Simpson 1/3 mencocokkan kurva parabola kuadratik pada pasangan sub-interval genap sehingga galatnya menyusut sangat cepat seorde O(h⁴).'
    ],
    formula: 'Trap: (h/2)[y₀ + 2Σyᵢ + yₙ]  ·  Simpson: (h/3)[y₀ + 4Σy_ganjil + 2Σy_genap + yₙ]',
    tip: 'Pilih fungsi Gaussian 2,2·e^(−0,5x²) dengan n = 4 pias lalu bandingkan ketelitian galat Trapesium vs Simpson 1/3.',
    previewExpr: '1.8*exp(-0.4*x^2)'
  },
  {
    id: 'aljabar-linear-eigen',
    cat: 'Geometri',
    title: 'Aljabar Linear: Nilai Eigen, Vektor Eigen & Transformasi 2×2',
    short: 'Persamaan karakteristik det(A − λI) = 0, arah invarian Av = λv, trace, determinan luas, dan rotasi kompleks.',
    isNew: true,
    body: [
      'Ketika matriks bujursangkar A mentransformasikan vektor-vektor pada bidang, hampir semua arah vektor berubah miring—kecuali arah khusus bernama vektor eigen v yang tetap segaris dan hanya diskalakan sebesar nilai eigen λ (Av = λv).',
      'Nilai eigen λ diperoleh dari akar polinomial karakteristik det(A − λI) = λ² − tr(A)λ + det(A) = 0. Konsep ini merupakan tulang punggung analisis frekuensi alami getaran multi-DOF, tegangan utama (principal stress), dan PCA dalam sains data.'
    ],
    formula: 'A v = λ v  ·  λ² − tr(A)·λ + det(A) = 0  ·  det(A) = λ₁·λ₂',
    tip: 'Atur a₁₁ = 0, a₁₂ = −1, a₂₁ = 1, a₂₂ = 0 untuk melihat matriks rotasi murni 90° yang memiliki nilai eigen kompleks (±i) tanpa arah vektor real invarian.',
    previewExpr: '0.8*x+0.3'
  },
  {
    id: 'geometri-analitik-3d-bidang',
    cat: 'Geometri',
    title: 'Vektor 3D, Hasil Kali Silang & Jarak Titik ke Bidang',
    short: 'Proyeksi isometrik vektor ruang R³, cross product u×v, luas jajar genjang, sudut antar vektor, dan persamaan bidang normal.',
    isNew: true,
    body: [
      'Di ruang tiga dimensi R³, hasil kali titik (dot product u·v) menghasilkan skalar untuk mengukur proyeksi dan sudut antar dua gaya atau garis, sedangkan hasil kali silang (cross product u × v) menghasilkan vektor baru yang tegak lurus terhadap bidang yang dibentuk u dan v.',
      'Besar ‖u × v‖ sama persis dengan luas jajar genjang yang direntangkan kedua vektor tersebut. Bersama titik acuan, vektor normal n = u × v mendefinisikan persamaan bidang Ax + By + Cz = D serta jarak terpendek titik ke bidang.'
    ],
    formula: 'u × v = |i  j  k; uₓ uᵧ u_z; vₓ vᵧ v_z|  ·  d = |Ax₀+By₀+Cz₀−D| / √(A²+B²+C²)',
    tip: 'Putar sudut kamera 3D sambil mengatur komponen u_z untuk melihat vektor normal oranye n = u × v tetap tegak lurus bidang hijau.',
    previewExpr: '0.6*x+0.4'
  },
  {
    id: 'kombinatorika-bayes',
    cat: 'Data & Peluang',
    title: 'Peluang Bersyarat, Teorema Bayes & Pohon Keputusan',
    short: 'Pembaruan probabilitas posterior P(A|B), tingkat alarm palsu (false positive), sensitivitas, dan spesifisitas inspeksi.',
    isNew: true,
    body: [
      'Teorema Bayes menghitung probabilitas bersyarat terbalik P(A|B)—yaitu seberapa besar peluang kondisi A benar terjadi setelah muncul bukti uji positif B—dengan menggabungkan peluang awal (prior) P(A) dan akurasi alat uji.',
      'Fenomena paradoks alarm palsu terjadi ketika prevalensi kejadian P(A) sangat kecil (misalnya cacat las 2% atau penyakit langka 1%): meskipun alat uji memiliki sensitivitas 95% dan spesifisitas 92%, proporsi false positive sering masih lebih besar daripada true positive.'
    ],
    formula: 'P(A | B) = [P(B | A) · P(A)] / [P(B|A)P(A) + P(B|A′)P(A′)]',
    tip: 'Turunkan prevalensi prior P(A) ke 2% pada spesifisitas 90% dan perhatikan mengapa probabilitas posterior P(A|+) masih di bawah 20%.',
    previewExpr: '1.4/(1+exp(-2*x))-0.3'
  },
  {
    id: 'desain-poros-asme',
    cat: 'Teknik Mesin',
    title: 'Perancangan Poros Transmisi Lentur–Torsi (Standar ASME)',
    short: 'Kalkulasi torsi dari daya & rpm, tegangan von Mises, faktor konsentrasi pasak K_f, dan penentuan diameter poros standar.',
    isNew: true,
    body: [
      'Poros transmisi mesin pada konveyor, pompa, maupun gearbox secara bersamaan memikul beban momen lentur M dari berat/tarikan sabuk-roda gigi (berulang bolak-balik saat berputar) dan beban torsi T dari transmisi daya mekanik P = T·ω.',
      'Mengacu standar perancangan ASME / kriteria Distortion Energy (von Mises), perancang mengombinasikan tegangan lentur bolak-balik dan geser puntir bersama faktor konsentrasi tegangan alur pasak K_f untuk menetapkan diameter minimum d_min sebelum dibulatkan ke ukuran poros metrik standar.'
    ],
    formula: 'T = 9.549·P(kW)/n(rpm)  ·  σ_vm = √(σ_b² + 3τ²)  ·  d_min = [(32·SF·M_eq)/(π·S_e)]^(1/3)',
    tip: 'Naikkan faktor takik pasak K_f dari 1,0 ke 2,2 lalu amati bagaimana diameter minimum aman melonjak dan melampaui diameter coba 40 mm.',
    previewExpr: '1.8/(max(0.4,x+3))^0.33'
  },
  {
    id: 'bantalan-gelinding-umur',
    cat: 'Teknik Mesin',
    title: 'Pemilihan Bantalan Gelinding & Umur L₁₀ (ISO 281)',
    short: 'Beban dinamis ekuivalen P = X·F_r + Y·F_a, rating kapasitas dinamis C, serta umur nominal putaran L₁₀ & jam kerja L₁₀h.',
    isNew: true,
    body: [
      'Bantalan gelinding (rolling element bearing) gagal bukan karena luluh statis, melainkan akibat kelelahan kontak Hertzian (spalling/pitting) pada lintasan bola atau rol setelah jutaan siklus beban.',
      'Standar ISO 281 merumuskan umur ketahanan 90% (L₁₀) sebagai fungsi pangkat hubungan antara kapasitas beban dinamis katalog C dan beban ekuivalen P: L₁₀ = (C/P)^p juta putaran, dengan eksponen p = 3 untuk bantalan bola dan p = 10/3 untuk bantalan rol.'
    ],
    formula: 'P = X·F_r + Y·F_a  ·  L₁₀ = (C/P)^p × 10⁶ putaran  ·  L₁₀h = L₁₀ / (60 · n)',
    tip: 'Bandingkan jenis Ball Bearing (p = 3) dan Roller Bearing (p = 10/3) pada kapasitas C sama untuk melihat lonjakan umur jam kerja pada bantalan rol.',
    previewExpr: '2.2/max(0.5,(x+3.5)^1.4)'
  },
  {
    id: 'transmisi-sabuk-v-rantai',
    cat: 'Teknik Mesin',
    title: 'Perancangan Transmisi Sabuk-V (V-Belt) & Pulley',
    short: 'Rasio kecepatan pulley, sudut kontak θ₁, panjang sabuk pitch L_p, perbandingan tarik sisi kencang–kendor T₁/T₂, dan jumlah sabuk.',
    isNew: true,
    body: [
      'Transmisi sabuk-V memindahkan daya putar antar dua poros sejajar dengan memanfaatkan aksi baji alur pulley sudut β (≈ 34°–38°) yang melipatgandakan gaya gesek efektif sebesar 1/sin(β/2) dibanding sabuk datar.',
      'Perancang menghitung kecepatan keliling v (umumnya optimal 5–25 m/s), panjang sabuk pitch standar L_p, sudut lilitan pada pulley kecil θ₁, gaya tarik sisi kencang T₁ serta kendor T₂ untuk mencegah selip, sekaligus menentukan gaya radial yang membebani bantalan poros.'
    ],
    formula: 'T₁/T₂ = exp(μ·θ₁ / sin(β/2))  ·  P = (T₁ − T₂) v  ·  L_p = 2C + π(D₁+D₂)/2 + (D₂−D₁)²/(4C)',
    tip: 'Perkecil jarak sumbu C atau perbesar selisih D₂ − D₁ untuk melihat sudut lilitan θ₁ menyusut dan mendorong peningkatan jumlah sabuk yang dibutuhkan.',
    previewExpr: '0.4*exp(0.35*x)'
  },
  {
    id: 'sambungan-las-struktur',
    cat: 'Teknik Mesin',
    title: 'Desain Sambungan Las Fillet: Geser Primer & Torsi Sekunder',
    short: 'Tebal leher efektif a = 0,707h, luas bidang geser A_w, momen inersia polar satuan J_u, dan cek tegangan izin elektroda AWS D1.1.',
    isNew: true,
    body: [
      'Dalam perancangan rangka mesin, penyiku beban (cantilever bracket), dan bejana industri, sambungan las fillet sering memikul gaya eksentrik yang menimbulkan kombinasi geser langsung merata (geser primer τ′ = F/A_w) dan momen puntir dalam bidang (geser sekunder τ″ = M·r/J).',
      'Tegangan kritis terjadi di ujung terluar jalur las di mana komponen vektor geser primer dan sekunder saling menjumlah searah. Tebal leher efektif las a = h·cos 45° = 0,707h wajib didesain agar resultan τ_R berada di bawah tegangan geser izin elektroda (144,6 MPa untuk E70xx).'
    ],
    formula: 'a = 0,707 h  ·  τ′ = F / A_w  ·  τ″ = M·r / (a·J_u)  ·  τ_R = √[τ″_x² + (τ′ + τ″_y)²]',
    tip: 'Perbesar eksentrisitas e dari 0 ke 250 mm pada ukuran kaki las 6 mm untuk melihat momen puntir sekunder mendominasi kegagalan ujung las.',
    previewExpr: '0.45*abs(x)+0.5'
  },
  {
    id: 'kopling-rem-gesek',
    cat: 'Teknik Mesin',
    title: 'Perancangan Kopling Pelat & Rem Gesek (Uniform Wear)',
    short: 'Model keausan seragam p·r = konstan vs tekanan seragam, radius gesek efektif r_f, kapasitas torsi T, dan tekanan maksimum kampas.',
    isNew: true,
    body: [
      'Kopling gesek (friction clutch) dan rem cakram menyalurkan atau menghentikan torsi mesin melalui kontak gesek aksial antara pelat baja dan kampas bergesekan pada cincin radius rᵢ hingga rₒ.',
      'Pada kampas yang sudah mengalami running-in, laju keausan sebanding dengan perkalian tekanan dan kecepatan keliling (p·r = konstan, teori Uniform Wear), menghasilkan jari-jari gesek efektif r_f = (rₒ + rᵢ)/2 dan puncak tekanan berada di tepi dalam rᵢ.'
    ],
    formula: 'T = n · μ · Fₐ · r_f  ·  r_f(wear) = (rₒ + rᵢ)/2  ·  p_maks = Fₐ / [2π rᵢ (rₒ − rᵢ)]',
    tip: 'Perkecil radius dalam rᵢ mendekati sumbu poros saat Fₐ besar dan amati tekanan lokal p_maks di sisi dalam meningkat tajam hingga berisiko mengikis kampas.',
    previewExpr: '1.4/(max(0.35,x+3))'
  },
  {
    id: 'pegas-heliks-tekan',
    cat: 'Teknik Mesin',
    title: 'Perancangan Pegas Heliks Tekan: Faktor Wahl & Stabilitas Tekuk',
    short: 'Indeks pegas C = D/d, faktor kelengkungan Wahl K_w, tegangan geser puntir terkoreksi, kekakuan k, dan cek buckling L₀/D.',
    isNew: true,
    body: [
      'Kawat pegas heliks yang ditekan secara aksial memikul beban utama berupa torsi puntir ditambah geser langsung serta konsentrasi tegangan di sisi dalam kelengkungan kumparan—yang dirangkum oleh faktor koreksi Wahl K_w.',
      'Dalam praktik perancangan teknik mesin (Shigley), indeks pegas optimal dijaga pada rentang C = D/d antara 4 hingga 12 agar kawat mudah digulung tanpa risiko tekuk berlebih, dan rasio panjang bebas terhadap diameter L₀/D ≤ 4 agar pegas tidak tertekuk menyamping (buckling) saat tertekan penuh.'
    ],
    formula: 'K_w = (4C−1)/(4C−4) + 0,615/C  ·  τ_maks = K_w · 8FD/(πd³)  ·  k = G d⁴ / (8 D³ N_a)',
    tip: 'Naikkan jumlah lilitan aktif N_a atau perkecil diameter kawat d untuk mengamati kekakuan pegas k menurun dan panjang padat ikut berubah.',
    previewExpr: '0.6*sin(4*x)'
  },
  {
    id: 'roda-gigi-lurus-lewis',
    cat: 'Teknik Mesin',
    title: 'Perancangan Kekuatan Roda Gigi Lurus (Lewis & AGMA Bending)',
    short: 'Modul metrik m, gaya tangensial F_t, faktor bentuk gigi Lewis Y, faktor dinamis kecepatan K_v, dan tegangan lentur akar gigi σ_b.',
    isNew: true,
    body: [
      'Setiap gigi pada roda gigi lurus (spur gear) bertindak seperti balok kantilever pendek yang menerima gaya dorong tangensial F_t di ujung gigi sehingga mengalami konsentrasi tegangan lentur maksimum di fillet akar gigi.',
      'Persamaan Lewis yang dilengkapi faktor kecepatan dinamis Barth K_v menghitung tegangan lentur akar gigi σ_b = F_t / (b·m·Y·K_v) sebagai dasar menentukan modul m dan lebar muka gigi b agar gigi tidak patah pada beban kejut.'
    ],
    formula: 'F_t = 2T / d₁  ·  σ_b = F_t / (b · m · Y · K_v)  ·  K_v = 6,1 / (6,1 + v)',
    tip: 'Turunkan modul metrik m dari 3 mm ke 2 mm pada daya tetap 12 kW dan lihat tegangan lentur akar gigi melonjak melewati batas izin baja 210 MPa.',
    previewExpr: '2.1/max(0.4,x+3.5)'
  },
  {
    id: 'bejana-tekan-asme-viii',
    cat: 'Teknik Mesin',
    title: 'Desain Tebal Dinding Bejana Tekan (ASME Sec. VIII Div. 1)',
    short: 'Ketebalan minimum shell silinder & tutup ellipsoidal 2:1, efisiensi sambungan las E, corrosion allowance CA, dan MAWP.',
    isNew: true,
    body: [
      'Bejana tekan (pressure vessel) seperti tangki kompresor udara, boiler, dan reaktor kimia dirancang mengikuti kode keselamatan ketat ASME Boiler & Pressure Vessel Code Section VIII Division 1.',
      'Rumus tebal minimum memperhitungkan tekanan desain internal P, jari-jari dalam R, tegangan izin material pada suhu kerja S (misal SA-516 Gr.70), faktor efisiensi radiografi las E (0,70–1,00), serta tambahan toleransi korosi CA sebelum dipilih ke pelat baja komersial terdekat.'
    ],
    formula: 't_shell = P·R / (S·E − 0,6P) + CA  ·  t_head(2:1) = P·Dᵢ / (2S·E − 0,2P) + CA',
    tip: 'Turunkan efisiensi las E dari 1,00 (full radiography) ke 0,70 (spot/visual) untuk melihat konsekuensi penambahan ketebalan pelat dinding bejana.',
    previewExpr: '0.25*(x+3)+0.3'
  },
  {
    id: 'pertidaksamaan-rasional-akar',
    cat: 'Aljabar',
    title: 'Pertidaksamaan Kuadrat, Rasional & Irasional',
    short: 'Garis bilangan uji tanda, syarat penyebut asimtot tak nol, syarat domain akar ≥ 0, dan himpunan penyelesaian interval.',
    isNew: true,
    body: [
      'Menyelesaikan pertidaksamaan kuadrat, pecahan rasional P(x)/Q(x) ≥ k, atau bentuk akar irasional √(ax+b) ≥ g(x) tidak boleh sembarang mengalikan silang penyebut yang mengandung variabel x karena tanda pertidaksamaan dapat berbalik atau memunculkan akar asing.',
      'Langkah baku SMA mewajibkan pengumpulan satu ruas terhadap nol, menentukan pembuat nol pembilang serta asimtot pembuat nol penyebut Q(x) ≠ 0 (selalu bertanda bulatan kosong ○), syarat non-negatif dalam akar, lalu menguji tanda (+/−) tiap selang pada garis bilangan.'
    ],
    formula: 'P(x) / Q(x) ≥ 0  (Q(x) ≠ 0)   ·   √A(x) ≥ B(x)  ⇒  A(x) ≥ 0',
    tip: 'Pindahkan mode ke Rasional, geser nilai asimtot q serta k, lalu geser Titik Uji x_uji melintasi garis asimtot untuk melihat tanda fungsi berbalik seketika.',
    previewExpr: '(x+1)/(x-1.5)'
  },
  {
    id: 'induksi-logika-matematika',
    cat: 'Aljabar',
    title: 'Logika Matematika, Tabel Kebenaran & Induksi Matematis',
    short: 'Operasi konjungsi ∧, disjungsi ∨, implikasi ⇒, ekuivalensi kontraposisi ¬q ⇒ ¬p, serta pembuktian induksi P(1) & P(k)→P(k+1).',
    isNew: true,
    body: [
      'Logika proposisional memformalkan penalaran deduktif menjadi nilai kebenaran Benar (B) atau Salah (S). Implikasi p ⇒ q hanya bernilai Salah jika premis p Benar namun kesimpulan q Salah, dan selalu ekuivalen logis dengan kontraposisinya ¬q ⇒ ¬p.',
      'Di sisi lain, Induksi Matematis membuktikan kebenaran pernyataan P(n) untuk seluruh bilangan asli n ∈ ℕ lewat dua langkah pasti: Basis Induksi (memeriksa n = 1) dan Langkah Induksi (mengasumsikan P(k) benar untuk membuktikan P(k + 1) juga benar).'
    ],
    formula: 'p ⇒ q  ≡  ¬p ∨ q  ≡  ¬q ⇒ ¬p   ·   Basis P(1) & Langkah P(k) ⇒ P(k+1)',
    tip: 'Uji kombinasi p=B, q=S pada mode Implikasi untuk melihat satu-satunya kasus di mana implikasi bernilai Salah, lalu buka tab Induksi Matematis.',
    previewExpr: '0.35*x^2'
  },
  {
    id: 'kaidah-pencacahan-binomial',
    cat: 'Data & Peluang',
    title: 'Kaidah Pencacahan, Permutasi, Kombinasi & Binomial Newton',
    short: 'Perbandingan permutasi nPr vs kombinasi nCr, permutasi siklis (n−1)!, Segitiga Pascal, dan ekspansi pangkat (a+b)ⁿ.',
    isNew: true,
    body: [
      'Kaidah pencacahan membedakan situasi di mana urutan pilihan diperhitungkan (Permutasi P(n, r) = n!/(n−r)!) dan situasi di mana urutan tidak berpengaruh seperti pemilihan tim atau jabat tangan (Kombinasi C(n, r) = n!/[r!(n−r)!]).',
      'Koefisien kombinasi C(n, k) sekaligus menyusun setiap baris Segitiga Pascal dan menentukan koefisien ekspansi suku ke-(k+1) pada Teorema Binomial Newton: (a + b)ⁿ = Σ C(n, k) a^(n−k) b^k.'
    ],
    formula: 'P(n,r) = n!/(n−r)!  ·  C(n,r) = n!/[r!(n−r)!]  ·  (a+b)ⁿ = Σ C(n,k) a^(n−k) b^k',
    tip: 'Naikkan pangkat n di tab Segitiga Pascal & Binomial dan amati bagaimana setiap sel merupakan penjumlahan dua sel tepat di atasnya.',
    previewExpr: '1.6*exp(-0.6*x^2)'
  },
  {
    id: 'distribusi-probabilitas-diskrit',
    cat: 'Data & Peluang',
    title: 'Distribusi Probabilitas Diskrit: Binomial, Poisson & Geometri',
    short: 'Grafik PMF P(X = k) dan CDF kumulatif P(X ≤ k), nilai harapan μ = E[X], varians σ², dan pemodelan kedatangan kejadian langka.',
    isNew: true,
    body: [
      'Variabel acak diskrit memetakan hasil eksperimen acak yang dapat dicacah menjadi probabilitas bernilai positif. Distribusi Binomial Bin(n, p) menghitung banyaknya sukses dalam n percobaan Bernoulli independen, sedangkan Distribusi Geometri menghitung percobaan ke-k saat sukses pertama tercapai.',
      'Ketika jumlah percobaan n sangat besar dan peluang p amat kecil dengan laju rata-rata konstan λ = np, Binomial menghampiri Distribusi Poisson—standar untuk memodelkan kedatangan antrean pelanggan maupun jumlah cacat per meter kabel.'
    ],
    formula: 'Bin: C(n,k)p^k(1−p)^(n−k)  ·  Poisson: λ^k e^(−λ)/k!  ·  Geom: (1−p)^(k−1)p',
    tip: 'Geser laju rata-rata λ pada mode Poisson untuk melihat bagaimana distribusi bergeser ke kanan dan makin mendekati bentuk simetris lonceng.',
    previewExpr: '1.7*exp(-0.5*(x-0.5)^2)'
  },
  {
    id: 'integral-lipat-volume',
    cat: 'Kalkulus',
    title: 'Kalkulus Peubah Banyak: Integral Lipat Dua & Volume 3D',
    short: 'Aproksimasi volume di bawah permukaan z = f(x, y) pada daerah R lewat jumlah Riemann 3D, integral berulang (Fubini), dan analisis galat grid.',
    isNew: true,
    body: [
      'Integral lipat dua ∬_R f(x, y) dA memperluas konsep integral tentu dari luas di bawah kurva 2D menjadi volume benda pejal 3D yang terletak di antara bidang-xy dan permukaan z = f(x, y) di atas daerah persegi R.',
      'Secara analitik (Teorema Fubini), integral lipat dua diselesaikan dengan mengintegralkan berulang terhadap x lalu y (atau sebaliknya). Secara numerik, partisi daerah menjadi grid N×N menjumlahkan volume balok-balok kecil ΣΣ f(xᵢ*, yⱼ*) ΔxΔy.'
    ],
    formula: 'V = ∬_R f(x, y) dA = ∫_a^b ∫_c^d f(x, y) dy dx',
    tip: 'Naikkan resolusi grid N×N dari 2 ke 10 sambil memutar sudut kamera 3D untuk menyaksikan balok Riemann menyatu mengikuti kontur paraboloid mulus.',
    previewExpr: '0.4*x^2+0.6'
  },
  {
    id: 'persamaan-diferensial-orde2',
    cat: 'Kalkulus',
    title: 'Persamaan Diferensial Biasa (ODE) Orde-2 & Resonansi',
    short: 'Akar persamaan karakteristik ar²+br+c=0 (real berbeda, kembar, kompleks konjugat), respons transien, dan getaran paksa harmonik.',
    isNew: true,
    body: [
      'Persamaan diferensial linear orde dua dengan koefisien konstan ay″ + by′ + cy = g(t) merupakan model matematika utama untuk sistem pegas-peredam, rangkaian seri RLC, serta dinamika kendali.',
      'Diskriminan b² − 4ac membagi solusi homogen menjadi tiga rezim fisik: overdamped (dua akar real), teredam kritis (akar kembar), dan underdamped berosilasi (akar kompleks). Bila diberi gaya paksa F₀cos(ωt) mendekati ωₙ = √(c/a), amplitudo melonjak akibat resonansi.'
    ],
    formula: 'ay″ + by′ + cy = F₀cos(ωt)   ·   ar² + br + c = 0   ·   ωₙ = √(c/a)',
    tip: 'Nolkan redaman b atau berikan gaya paksa F₀ > 0 dengan frekuensi ω mendekati √c untuk mengamati pertumbuhan amplitudo resonansi secara real-time.',
    previewExpr: '1.5*exp(-0.25*(x+3))*cos(2.5*(x+3))'
  },
  {
    id: 'transformasi-fourier-fft',
    cat: 'Kalkulus',
    title: 'Transformasi Fourier Kontinu & Dualitas Waktu–Frekuensi',
    short: 'Dekomposisi sinyal non-periodik ke domain frekuensi X(f), pasangan transformasi rect(t/τ) ↔ τ·sinc(πfτ), Gaussian, dan spektrum dual-tone.',
    isNew: true,
    body: [
      'Sementara Deret Fourier mengurai sinyal periodik menjadi harmonik diskrit, Transformasi Fourier X(f) = ∫ x(t) e^(−j2πft) dt mengurai sinyal umum non-periodik menjadi spektrum frekuensi kontinu.',
      'Sifat paling mendasarnya adalah Dualitas Skala (Prinsip Ketidakpastian Sinyal): mempersempit durasi pulsa x(t) dalam waktu τ otomatis melebarkan sebaran spektrum frekuensinya Δf ∼ 1/τ—prinsip vital pada telekomunikasi pita lebar, radar, dan spektroskopi.'
    ],
    formula: 'X(f) = ∫_{−∞}^∞ x(t) e^(−j2πft) dt   ·   rect(t/τ) ↔ τ·sinc(πfτ)',
    tip: 'Pilih mode Pulsa Persegi ↔ Sinc lalu kecilkan lebar pulsa τ dari 3,0 s menjadi 0,5 s untuk melihat lobe utama spektrum |X(f)| melebar tajam.',
    previewExpr: 'sin(3*x)/(x+0.001)'
  },
  {
    id: 'ruang-vektor-svd-orthogonality',
    cat: 'Geometri',
    title: 'Aljabar Linear: Proyeksi Ortogonal & Proses Gram–Schmidt',
    short: 'Proyeksi vektor proj_u(w), ortogonalisasi Gram–Schmidt v₂ = w − proj_u(w), garis aproksimasi kuadrat terkecil, dan syarat tegak lurus.',
    isNew: true,
    body: [
      'Dua vektor u dan v di ruang hasil kali dalam ℝⁿ dikatakan saling ortogonal apabila hasil kali titiknya bernilai nol (u · v = 0). Basis ortonormal sangat disukai dalam komputasi numerik karena mencegah ketakstabilan matriks dan mempermudah dekomposisi SVD maupun QR.',
      'Proses Gram–Schmidt mengubah vektor sembarang w menjadi komponen v₂ yang tepat tegak lurus u₁ dengan mengurangkan bayangan proyeksinya: v₂ = w − [(w·u₁)/(u₁·u₁)]u₁—yang juga meminimalkan jarak kuadrat terkecil dari w ke subruang Span(u₁).'
    ],
    formula: 'proj_u(w) = [(w·u)/(u·u)] u   ·   v₂ = w − proj_u(w)   ·   u · v₂ = 0',
    tip: 'Putar arah vektor asal w mendekati garis putus-putus Span(u₁) atau tegak lurus terhadap u₁, dan pastikan nilai u₁ · v₂ selalu tetap 0,0000.',
    previewExpr: '0.6*x'
  },
  {
    id: 'bantalan-distribusi-beban-stribeck',
    cat: 'Teknik Mesin',
    title: 'Kinematika Bantalan Gelinding, Beban Stribeck & Diagnostik (Bearing)',
    short: 'Penampang putar bantalan bola/rol, distribusi beban Hertzian Stribeck Q_maks, kecepatan sangkar n_c, serta frekuensi cacat BPFO & BPFI.',
    isNew: true,
    body: [
      'Di dalam bantalan gelinding (rolling bearing) yang memikul beban radial F_r, hanya kurang dari separuh jumlah elemen gelinding (zona beban bawah) yang benar-benar memikul beban secara bersamaan. Bola atau rol yang tepat sejajar arah beban menerima gaya tekan Hertzian terbesar Q_maks menurut persamaan Stribeck.',
      'Untuk keperluan perawatan prediktif (predictive maintenance) berbasis sensor getaran, setiap geometri bantalan memiliki frekuensi cacat khas—yakni BPFO (Ball Pass Frequency Outer) dan BPFI (Ball Pass Frequency Inner)—yang dihitung dari jumlah elemen Z, diameter bola d, diameter pitch D_m, dan putaran poros.'
    ],
    formula: 'Q_maks ≈ 5·F_r / Z   ·   n_c = (nᵢ/2)(1 − d/D_m)   ·   BPFO = (Z/2) f_r (1 − d/D_m)',
    tip: 'Ubah jumlah bola Z dari 16 turun ke 6 pada beban tetap 6 kN untuk melihat beban puncak tiap bola Q_maks melonjak lebih dari dua kali lipat.',
    previewExpr: '1.8*cos(x)^1.5*(cos(x)>0?1:0)'
  },
  {
    id: 'roda-gigi-heliks-planet',
    cat: 'Teknik Mesin',
    title: 'Roda Gigi Heliks (Gaya 3D) & Rangkaian Gigi Planet (Epicyclic Gear)',
    short: 'Dekomposisi gaya tiga sumbu roda gigi miring (F_t, F_r, F_a), modul transversal m_t, serta analisis rasio kecepatan Sun–Planet–Ring (Willis).',
    isNew: true,
    body: [
      'Berbeda dari roda gigi lurus yang hanya menghasilkan gaya tangensial F_t dan radial F_r, gigi miring pada roda gigi heliks (helical gear) bersinggungan secara bertahap dengan sudut heliks β sehingga lebih senyap dan kuat, tetapi memunculkan gaya dorong aksial F_a = F_t · tan β yang wajib ditopang bantalan aksial/angular.',
      'Pada kotak transmisi otomatis maupun pengurang kecepatan ringkas torsi tinggi, rangkaian roda gigi planet (planetary gearset) menyusun roda gigi matahari (Sun Z_s), beberapa roda gigi planet (Z_p) pada lengan pembawa (Carrier), dan ring bergigi dalam (Z_r = Z_s + 2Z_p) untuk memperoleh rasio reduksi besar dalam sumbu konsentris.'
    ],
    formula: 'm_t = m_n / cos β   ·   F_a = F_t tan β   ·   Z_r = Z_s + 2Z_p   ·   i_(ring tetap) = 1 + Z_r / Z_s',
    tip: 'Naikkan sudut heliks β ke 30° lalu bandingkan F_a dengan mode 0°, kemudian beralih ke mode Planet untuk membandingkan putaran Carrier tetap (berbalik arah) vs Ring tetap.',
    previewExpr: '1.2*sin(2*x)+0.4*cos(x)'
  },
  {
    id: 'mekanisme-engkol-peluncur-3d',
    cat: 'Teknik Mesin',
    title: 'Simulasi 3D Mekanisme Engkol–Peluncur & Roda Gila (Crank-Slider)',
    short: 'Model WebGL 3D interaktif poros engkol, batang hubung, piston dalam silinder cutaway, roda gila, fitur Exploded View, dan analisis torsi engkol.',
    isNew: true,
    body: [
      'Mekanisme engkol–peluncur (slider-crank) mengubah gerak putar kontinu poros engkol menjadi gerak bolak-balik (translasi) piston di dalam silinder mesin bakar maupun kompresor torak, atau sebaliknya mengubah tekanan gas di kepala piston menjadi torsi penggerak roda gila (flywheel).',
      'Rasio engkol terhadap batang hubung (λ = r/L) menentukan derajat penyimpangan gerak terhadap harmonik murni: makin kecil λ, makin kecil pula percepatan harmonik orde-2 dan gaya dorong samping dinding silinder F_n = F_g tan β. Anda dapat memutar kamera 3D, mengklik komponen untuk inspeksi, dan menggeser slider Exploded View.'
    ],
    formula: 'x(θ) = r cosθ + √(L² − r² sin²θ)  ·  v_p ≈ rω(sinθ + ½λ sin2θ)  ·  T(θ) = F_g r sin(θ+β)/cosβ',
    tip: 'Tarik slider Exploded View 3D ke 60% lalu klik tiap komponen 3D di kanvas (Piston, Con-Rod, Roda Gila) untuk membaca spesifikasi mekaniknya secara interaktif.',
    previewExpr: 'cos(x)+0.25*cos(2*x)'
  },
  {
    id: 'poros-transmisi-gearbox-3d',
    cat: 'Teknik Mesin',
    title: 'Simulasi 3D Perakitan Gearbox, Bantalan Bola & Peta Tegangan Poros',
    short: 'Rakitan 3D WebGL poros bertingkat, pasangan roda gigi berprofil gigi 3D, 4 bantalan bola berputar, kopling flens, dan peta tegangan von Mises.',
    isNew: true,
    body: [
      'Sebuah kotak reduksi gearbox industrial memadukan dua poros bertingkat (input pinion dan output torsi tinggi), pasangan roda gigi saling bertautan, pasak pengunci (feather key), empat buah bantalan bola beralur dalam (deep-groove ball bearings), dan kopling flens berbaut di sisi keluaran.',
      'Pada simulasi 3D interaktif ini Anda dapat menukar mode Material Logam PBR ke Peta Tegangan Poros σ_vm untuk memantau faktor keamanan poros ketika daya motor dinaikkan atau diameter poros diperkecil, serta membongkar susunan rakitan lewat Exploded View.'
    ],
    formula: 'i = z₂ / z₁ = n₁ / n₂  ·  T₂ = η · i · T₁  ·  σ_vm = √(σ_b² + 3τ²)',
    tip: 'Aktifkan mode Peta Tegangan Poros σ_vm, naikkan Daya Motor ke 50 kW sambil memperkecil Diameter Poros ke 26 mm, lalu amati perubahan warna poros dari biru aman menjadi merah kritis.',
    previewExpr: '0.8*sin(3*x)+0.8'
  },
  {
    id: 'mekanisme-cam-follower-pegas-3d',
    cat: 'Teknik Mesin',
    title: 'Simulasi 3D Mekanisme Cam–Follower & Pegas Katup (Valve Train)',
    short: 'Model WebGL 3D profil cam Harmonik vs Sikloidal, roller follower, kompresi pegas heliks TubeGeometry, deteksi risiko follower jump, dan kurva s(θ)/a(θ).',
    isNew: true,
    body: [
      'Mekanisme cam dan pengikut (cam–follower) pada sistem katup mesin bakar (valve train) maupun mesin pengemasan otomatis mengubah putaran poros cam menjadi gerak translasi katup secara presisi sesuai profil kurva angkat s(θ).',
      'Profil Harmonik Sederhana (SHM) menghasilkan percepatan kosinus mulus namun melonjak di tepi sudut angkat, sedangkan profil Sikloidal menjaga percepatan berawal dan berakhir tepat di nol (zero-jerk) untuk mencegah benturan di putaran tinggi. Pegas heliks pengembali wajib memberi gaya F_pegas melebihi gaya inersia perlambatan m·|a_neg| agar roller tidak melompat lepas dari permukaan cam (follower jump).'
    ],
    formula: 's(θ) = ½ h (1 − cos πθ/β)  ·  F_pegas = F₀ + k·s  ·  F_pegas > m·|a_neg|',
    tip: 'Naikkan putaran cam n hingga 3.200 rpm sambil menurunkan preload F₀ ke 60 N untuk menyaksikan pegas heliks berubah merah menandakan risiko follower jump!',
    previewExpr: '0.5*(1-cos(x))'
  },
  {
    id: 'turbin-aksial-rotor-3d',
    cat: 'Teknik Mesin',
    title: 'Simulasi 3D Turbin Aksial Gas/Uap & Segitiga Kecepatan Euler',
    short: 'Rakitan 3D WebGL 14 nozel stator α₁, 18 sudu rotor β₂, casing cutaway, aliran partikel fluida bergradasi suhu, Exploded View, dan diagram segitiga kecepatan.',
    isNew: true,
    body: [
      'Turbin aksial gas maupun uap mengekstraksi entalpi fluida bertekanan tinggi melalui dua barisan sudu berurutan: cincin nozel stator stasioner yang mempercepat dan membelokkan jet fluida bersudut α₁, diikuti cakram rotor berputar dengan kecepatan keliling U = ω·r_m.',
      'Berdasarkan persamaan Euler untuk mesin turbo, kerja spesifik yang dipindahkan ke poros rotor sebanding langsung dengan perubahan komponen kecepatan tangensial (pusaran): w_Euler = U·(C_u1 − C_u2) = U·ΔC_u. Diagram segitiga kecepatan (C₁, U, W₁) di bawah kanvas 3D tersinkronisasi langsung dengan kemiringan 3D sudu stator dan rotor.'
    ],
    formula: 'w_Euler = U · (C_u1 − C_u2)  ·  P = ṁ · U · ΔC_u  ·  η_b = 2 U ΔC_u / C₁²',
    tip: 'Ubah sudut nozel α₁ dan putaran rotor n hingga kecepatan keliling sudu U mendekati separuh C_u1 untuk memaksimalkan efisiensi diagram η_b dan melihat warna aliran gas mendingin.',
    previewExpr: '1.1*sin(2*x)+0.6'
  }
];

export const byId: Record<string, TopicMeta> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

