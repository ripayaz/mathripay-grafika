import type { TopicEnrichment } from './topicEnrichmentsMath';

export const ENG_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'lingkaran-mohr': {
    deepNotes: [
      'Pada elemen tegangan 2D, sudut putar di ruang fisik θ berkorespondensi dengan sudut 2θ pada Lingkaran Mohr dalam arah putaran yang sama. Setiap dua bidang saling tegak lurus di benda nyata berjarak 180° (berseberangan diameter) pada lingkaran.',
      'Tegangan geser maksimum dalam bidang τ_maks sama dengan jari-jari lingkaran R = √[((σₓ − σᵧ)/2)² + τₓᵧ²], yang selalu terjadi pada orientasi 45° dari bidang tegangan utama σ₁ dan σ₂.',
    ],
    variables: [
      { sym: 'σₓ, σᵧ', desc: 'Tegangan normal awal arah sumbu x dan y (MPa)' },
      { sym: 'τₓᵧ', desc: 'Tegangan geser awal pada elemen tegangan bidang (MPa)' },
      { sym: 'σ₁, σ₂', desc: 'Tegangan utama maksimum dan minimum (tempat τ = 0)' },
    ],
    applications: [
      'Evaluasi kriteria kegagalan daktail von Mises pada bejana tekan, poros transmisi, dan sayap pesawat.',
      'Interpretasi pembacaan strain gauge rosette tiga arah di pengujian mekanik struktur.',
    ],
    commonPitfall:
      'Lupa menggandakan sudut rotasi θ menjadi 2θ saat memutar titik referensi di Lingkaran Mohr.',
    secondExample: {
      problem:
        'Suatu titik kritis struktur mengalami tegangan bidang σₓ = +100 MPa, σᵧ = +20 MPa, dan τₓᵧ = +30 MPa. Tentukan pusat lingkaran C, jari-jari R (τ_maks), serta tegangan utama σ₁ dan σ₂.',
      given: 'σₓ = 100 MPa, σᵧ = 20 MPa, τₓᵧ = 30 MPa',
      steps: [
        'Hitung tegangan rata-rata (pusat lingkaran C): σ_avg = (100 + 20) / 2 = 60 MPa.',
        'Hitung setengah selisih: (σₓ − σᵧ)/2 = (100 − 20)/2 = 40 MPa.',
        'Hitung jari-jari R (τ_maks): R = √(40² + 30²) = √(1600 + 900) = √2500 = 50 MPa.',
        'Tegangan utama: σ₁ = 60 + 50 = 110 MPa dan σ₂ = 60 − 50 = 10 MPa.',
      ],
      answer: 'Pusat (60, 0) MPa, τ_maks = 50 MPa, dengan σ₁ = 110 MPa dan σ₂ = 10 MPa',
    },
  },
  'rangka-batang-truss': {
    deepNotes: [
      'Rangka batang ideal mengasumsikan semua beban hanya bekerja pada titik simpul (joint) dan seluruh batang terhubung engsel tanpa gesekan, sehingga tiap batang hanya menahan gaya aksial murni (tarik atau tekan) tanpa momen lentur.',
      'Suatu rangka batang statis tertentu 2D memenuhi rumus kestabilan m + r = 2j (m jumlah batang, r jumlah reaksi tumpuan = 3, j jumlah simpul).',
    ],
    variables: [
      { sym: 'R_A, R_B', desc: 'Gaya reaksi tumpuan sendi dan rol penyeimbang struktur (kN)' },
      { sym: 'F_AB', desc: 'Gaya aksial internal batang (+ tarik/tension, − tekan/compression)' },
      { sym: 'θ', desc: 'Sudut kemiringan batang terhadap bidang horizontal (°)' },
    ],
    applications: [
      'Konstruksi jembatan rangka baja bentang panjang, menara transmisi SUTET, dan rangka atap stadion.',
      'Desain lengan menara derek (tower crane) dan rangka sasis pesawat ringan.',
    ],
    commonPitfall:
      'Memulai metode titik simpul di simpul yang memiliki lebih dari 2 gaya batang tak diketahui sekaligus (sehingga tak dapat diselesaikan oleh 2 persamaan ΣFₓ = 0 dan ΣFᵧ = 0).',
    secondExample: {
      problem:
        'Rangka segitiga simetris berspan L = 8 m ditumpu sendi di A dan rol di C dengan puncak simpul B tepat di tengah bersudut batang 45°. Jika beban vertikal P = 20 kN bekerja ke bawah di simpul B, hitung reaksi R_Ay, R_Cy, dan besar gaya tekan pada batang miring AB.',
      given: 'Simetris, P = 20 kN ke bawah di tengah, θ_AB = 45°',
      steps: [
        'Karena simetris tanpa gaya horizontal, reaksi vertikal terbagi rata: R_Ay = R_Cy = 20 / 2 = 10 kN.',
        'Tinjau kesetimbangan vertikal di simpul A: ΣFᵧ = R_Ay + F_AB sin(45°) = 0.',
        'F_AB = −10 / sin(45°) = −10 / (0,7071) ≈ −14,14 kN (tanda minus = gaya tekan).',
      ],
      answer: 'Reaksi R_Ay = R_Cy = 10 kN dan batang AB memikul gaya tekan 14,14 kN',
    },
  },
  'kolom-tekuk-euler': {
    deepNotes: [
      'Ketidakstabilan tekuk Euler merupakan fenomena kekakuan E·I, bukan kekuatan material σ_y: mengganti baja biasa menjadi baja mutu tinggi dengan E sama (200 GPa) hampir tidak menaikkan beban kritis P_cr kolom langsing.',
      'Persamaan Euler hanya berlaku di daerah elastis selama tegangan kritis σ_cr = P_cr / A di bawah batas proporsional material (rasio kelangsingan λ = KL/r cukup besar); kolom pendek gagal oleh leleh tekan langsung.',
    ],
    variables: [
      { sym: 'E·I', desc: 'Kekakuan lentur minimum penampang kolom (N·m²)' },
      { sym: 'K', desc: 'Faktor panjang efektif tumpuan (0,5 jepit-jepit; 1,0 sendi-sendi; 2,0 kantilever)' },
      { sym: 'P_cr', desc: 'Beban aksial kritis penyebab tekuk mendadak (N atau kN)' },
    ],
    applications: [
      'Perancangan tiang kolom bangunan baja bertingkat, batang piston hidrolik panjang, dan kaki penopang jembatan.',
      'Penentuan batas jarak pengaku (bracing) untuk memperkecil panjang efektif K·L.',
    ],
    commonPitfall:
      'Memakai momen inersia sumbu kuat I_x saat menghitung tekuk padahal kolom tanpa penahan samping selalu menekuk ke arah sumbu lemah I_min (I_y).',
    secondExample: {
      problem:
        'Batang tekan aluminium (E = 70 GPa) sepanjang L = 2 m dengan kedua ujung sendi (K = 1,0) memiliki momen inersia minimum I = 2,0 × 10⁻⁶ m⁴. Hitung beban kritis Euler P_cr dan beban izin jika disyaratkan faktor keamanan SF = 2,5.',
      given: 'E = 70×10⁹ Pa, I = 2,0×10⁻⁶ m⁴, L = 2 m, K = 1,0, SF = 2,5',
      steps: [
        'Hitung P_cr = π² · E · I / (K·L)² = (9,8696 × 70×10⁹ × 2,0×10⁻⁶) / (1,0 × 2)².',
        'P_cr = 1.381.744 / 4 = 345.436 N ≈ 345,4 kN.',
        'Hitung beban izin kerja: P_izin = P_cr / SF = 345,4 / 2,5 ≈ 138,2 kN.',
      ],
      answer: 'Beban tekuk kritis Euler P_cr ≈ 345,4 kN dan beban kerja izin maksimal 138,2 kN',
    },
  },
  'siklus-otto': {
    deepNotes: [
      'Siklus Otto ideal memodelkan pembakaran bensin sebagai penambahan kalor pada volume tetap (isokorik 2→3) sesaat piston berada di Titik Mati Atas (TMA). Menambah rasio kompresi r langsung meningkatkan efisiensi termal mesin.',
      'Namun pada mesin bensin nyata, r dibatasi sekitar 9–12 karena tekanan dan suhu kompresi terlalu tinggi dapat memicu pembakaran dini tak terkendali (ketukan mesin / engine knocking) sebelum busi menyala.',
    ],
    variables: [
      { sym: 'r = V₁/V₂', desc: 'Rasio kompresi volume silinder BDC terhadap TDC' },
      { sym: 'γ', desc: 'Rasio kapasitas kalor udara standar (c_p/c_v ≈ 1,40)' },
      { sym: 'η_Otto', desc: 'Efisiensi termal ideal siklus motor bensin' },
    ],
    applications: [
      'Desain ruang bakar mesin bensin kendaraan bermotor dan generator daya portabel.',
      'Evaluasi pengaruh angka oktan bahan bakar terhadap batas rasio kompresi mesin.',
    ],
    commonPitfall:
      'Salah mengira kenaikan rasio kompresi memperkecil daya; menaikkan r menaikkan tekanan kerja rata-rata efektif (MEP) serta efisiensi sekaligus.',
    secondExample: {
      problem:
        'Sebuah mesin bensin berkerja dengan siklus Otto ideal berasio kompresi r = 10 dan γ = 1,4. Hitung efisiensi termal siklus tersebut, serta kerja bersih yang dihasilkan per kg udara jika kalor pembakaran masuk q_in = 1.800 kJ/kg.',
      given: 'r = 10, γ = 1,4 (γ − 1 = 0,4), q_in = 1.800 kJ/kg',
      steps: [
        'Hitung 1 / r^(γ − 1) = 1 / 10⁰·⁴ ≈ 1 / 2,5119 ≈ 0,3981.',
        'Efisiensi termal Otto: η = 1 − 0,3981 = 0,6019 (60,2%).',
        'Kerja bersih per kg udara: w_net = η · q_in = 0,6019 × 1.800 ≈ 1.083,4 kJ/kg.',
      ],
      answer: 'Efisiensi termal siklus Otto 60,2% dengan kerja bersih 1.083,4 kJ/kg',
    },
  },
  'poros-torsi': {
    deepNotes: [
      'Pada poros silinder pejal maupun berongga yang memikul puntiran murni, distribusi tegangan geser bernilai nol di pusat sumbu dan meningkat linier hingga mencapai maksimum di kulit terluar (τ_maks = T·c/J).',
      'Sudut puntir total φ = TL/(GJ) penting diperiksa pada poros mesin presisi karena kerap kali batas kekakuan puntir (°/m) jauh lebih menentukan diameter poros dibanding batas kekuatan luluh gesernya.',
    ],
    variables: [
      { sym: 'T', desc: 'Momen puntir / torsi yang bekerja pada poros (N·m)' },
      { sym: 'J', desc: 'Momen inersia polar penampang = π(d_o⁴ − d_i⁴)/32 (m⁴)' },
      { sym: 'τ_maks', desc: 'Tegangan geser puntir maksimum di permukaan luar poros (MPa)' },
    ],
    applications: [
      'Perancangan poros penggerak gardan kendaraan (drive shaft) dan poros turbin generator.',
      'Pemilihan ukuran baut penahan kopel transmisi dan poros pompa industri.',
    ],
    commonPitfall:
      'Memakai momen inersia lentur I = πd⁴/64 alih-alih momen inersia polar J = πd⁴/32 pada rumus puntiran.',
    secondExample: {
      problem:
        'Poros pejal menyalurkan daya P = 62,8 kW pada putaran n = 1.500 RPM (ω = 2πn/60). Hitung torsi poros T, lalu hitung tegangan geser maksimum jika diameter poros d = 40 mm (J = πd⁴/32).',
      given: 'P = 62.800 W, n = 1.500 RPM, d = 0,04 m (r = 0,02 m)',
      steps: [
        'Hitung kecepatan sudut: ω = 2π(1.500)/60 = 50π ≈ 157,08 rad/s.',
        'Hitung torsi: T = P / ω = 62.800 / 157,08 ≈ 400 N·m.',
        'Momen inersia polar: J = π(0,04)⁴ / 32 ≈ 2,513 × 10⁻⁷ m⁴.',
        'Tegangan geser maksimum: τ_maks = T·r / J = (400 × 0,02) / (2,513×10⁻⁷) ≈ 31,8 MPa.',
      ],
      answer: 'Torsi poros sebesar 400 N·m dengan tegangan geser maksimum τ_maks ≈ 31,8 MPa',
    },
  },
  'dinamika-fluida': {
    deepNotes: [
      'Hukum Kontinuitas Q = A·v memaksa fluida tak termampatkan mengalir semakin cepat saat melewati penyempitan pipa. Energi untuk mempercepat aliran tersebut diambil dari penurunan tekanan statis sesuai Persamaan Bernoulli.',
      'Bilangan Reynolds Re = ρvD/μ membandingkan gaya inersia terhadap gaya viskos: di bawah Re = 2.300 aliran mulus teratur (laminar), sementara di atas 4.000 terbentuk pusaran acak turbulen yang memperbesar kerugian gesek.',
    ],
    variables: [
      { sym: 'Q', desc: 'Debit aliran volumetrik fluida (m³/s)' },
      { sym: 'P₁, P₂', desc: 'Tekanan statis hulu dan tekanan di leher penyempitan Venturi (Pa)' },
      { sym: 'Re', desc: 'Bilangan Reynolds tak berdimensi penentu rezim aliran' },
    ],
    applications: [
      'Pengukuran laju aliran air atau gas pipa industri menggunakan Venturi meter dan orifice plate.',
      'Desain sayap pesawat terbang dan sistem penyemprot karburator berdasar efek penurunan tekanan.',
    ],
    commonPitfall:
      'Memakai persamaan Bernoulli ideal tanpa memperhitungkan head loss gesekan h_f pada sistem pipa yang sangat panjang atau banyak belokan.',
    secondExample: {
      problem:
        'Air (ρ = 1.000 kg/m³) mengalir di pipa horizontal berpenampang A₁ = 0,04 m² dengan kelajuan v₁ = 2 m/s dan tekanan P₁ = 200 kPa menuju bagian menyempit berpenampang A₂ = 0,01 m². Hitung kelajuan v₂ dan tekanan statis P₂.',
      given: 'ρ = 1.000 kg/m³, A₁ = 0,04 m², v₁ = 2 m/s, P₁ = 200.000 Pa, A₂ = 0,01 m²',
      steps: [
        'Hukum kontinuitas: v₂ = (A₁ / A₂) v₁ = (0,04 / 0,01) × 2 = 8 m/s.',
        'Persamaan Bernoulli horizontal (z₁ = z₂): P₂ = P₁ + ½ρ(v₁² − v₂²).',
        'P₂ = 200.000 + 500(2² − 8²) = 200.000 + 500(4 − 64) = 200.000 − 30.000 = 170.000 Pa = 170 kPa.',
      ],
      answer: 'Kelajuan air di penyempitan v₂ = 8 m/s dan tekanannya turun menjadi P₂ = 170 kPa',
    },
  },
  'roda-gigi-kinematika': {
    deepNotes: [
      'Dua roda gigi luar yang bertaut (external mesh) selalu berputar berlawanan arah dengan kecepatan garis pitch yang sama v = ω₁r₁ = ω₂r₂, menghasilkan penguatan torsi sebanding rasio gigi i = Z₂/Z₁.',
      'Pada transmisi multi-tingkat (compound gear train), rasio reduksi total merupakan hasil kali rasio tiap pasangan tahap sehingga reduksi besar dapat dicapai dalam ukuran kotak transmisi yang ringkas.',
    ],
    variables: [
      { sym: 'Z₁, Z₂', desc: 'Jumlah gigi pada roda gigi penggerak (pinion) dan keluaran (gear)' },
      { sym: 'i = Z₂/Z₁', desc: 'Rasio reduksi transmisi putaran' },
      { sym: 'η', desc: 'Efisiensi mekanis akibat gesekan antar gigi (≈ 0,95–0,98 per tahap)' },
    ],
    applications: [
      'Gearbox transmisi otomotif, penggerak turbin angin, dan aktuator presisi lengan robot.',
      'Penyesuaian torsi tinggi dan putaran rendah pada mesin pengaduk industri maupun crane.',
    ],
    commonPitfall:
      'Mengabaikan efisiensi mekanis η sehingga menyangka daya keluar tepat sama dengan daya masuk P_out = P_in.',
    secondExample: {
      problem:
        'Transmisi dua tingkat menyambungkan pinion 1 (Z₁ = 16) dengan gear 2 (Z₂ = 48), lalu seporos dengan pinion 3 (Z₃ = 20) yang menggerakkan gear 4 (Z₄ = 60). Jika putaran masuk n₁ = 1.800 RPM dan efisiensi total η = 92% pada torsi masuk T₁ = 15 N·m, hitung putaran keluar n₄ dan torsi T₄.',
      given: 'Z₁=16, Z₂=48, Z₃=20, Z₄=60, n₁=1.800 RPM, T₁=15 N·m, η=0,92',
      steps: [
        'Rasio reduksi total: i_tot = (Z₂/Z₁) × (Z₄/Z₃) = (48/16) × (60/20) = 3 × 3 = 9.',
        'Putaran poros keluaran: n₄ = n₁ / i_tot = 1.800 / 9 = 200 RPM.',
        'Torsi poros keluaran: T₄ = η · i_tot · T₁ = 0,92 × 9 × 15 = 124,2 N·m.',
      ],
      answer: 'Putaran keluaran n₄ = 200 RPM dan torsi penguatan akhir T₄ = 124,2 N·m',
    },
  },
  'siklus-carnot-rankine': {
    deepNotes: [
      'Menurut Teorema Carnot, tidak ada mesin kalor nyata mana pun yang dapat melampaui efisiensi mesin reversibel η_Carnot = 1 − T_C / T_H saat beroperasi antara kedua reservoir suhu yang sama. Semakin lebar selisih suhu mutlaknya, semakin tinggi pula batas efisiensi konversi energinya.',
      'Siklus Rankine pada PLTU mengadaptasi prinsip Carnot untuk fluida kerja air–uap dengan memompa fasa cair (kerja pompa amat kecil) alih-alih mengompresi gas dua fasa.',
    ],
    variables: [
      { sym: 'T_H, T_C', desc: 'Suhu mutlak reservoir sumber panas dan pembuangan dingin (Kelvin)' },
      { sym: 'Q_H, Q_C', desc: 'Kalor masuk dari boiler dan kalor dilepas ke kondensor (kJ atau kW)' },
      { sym: 'COP', desc: 'Koefisien unjuk kerja mesin pendingin / pompa kalor' },
    ],
    applications: [
      'Pembangkit listrik tenaga uap (PLTU), geothermal, dan nuklir berbasis turbin uap Rankine.',
      'Mesin pendingin kulkas, AC gedung, dan heat pump pemanas air hemat energi.',
    ],
    commonPitfall:
      'Memasukkan suhu °C langsung ke rumus Carnot η = 1 − T_C/T_H; semua rasio suhu mutlak termodinamika wajib dikonversi ke Kelvin (+ 273,15).',
    secondExample: {
      problem:
        'Sebuah pendingin ruangan (AC) ideal Carnot mempertahankan ruang dalam pada 20 °C (293 K) di saat suhu luar 35 °C (308 K). Hitung Koefisien Kinerja (COP) pendingin tersebut dan daya listrik kompresor minimum W yang dibutuhkan untuk membuang laju kalor Q_C = 3.000 W.',
      given: 'T_C = 293 K, T_H = 308 K, Q_C = 3.000 W',
      steps: [
        'Hitung COP pendingin Carnot: COP_R = T_C / (T_H − T_C) = 293 / (308 − 293) = 293 / 15 ≈ 19,53.',
        'Dari definisi COP_R = Q_C / W ⇒ W = Q_C / COP_R = 3.000 / 19,53 ≈ 153,6 W.',
      ],
      answer: 'COP pendingin Carnot sebesar 19,53 dengan kebutuhan daya listrik teoretis minimum 153,6 W',
    },
  },
  'analisis-balok': {
    deepNotes: [
      'Diagram Gaya Geser (SFD) dan Momen Lentur (BMD) terhubung lewat hubungan integral-diferensial: perubahan gaya geser ΔV antara dua titik sama dengan negatif luas diagram beban di antaranya, dan perubahan momen ΔM sama dengan luas diagram SFD.',
      'Nilai momen maksimum selalu berlokasi pada titik belok di mana kurva SFD melintasi sumbu nol—atau di pangkal jepit pada kasus balok kantilever.',
    ],
    variables: [
      { sym: 'V(x), M(x)', desc: 'Gaya geser vertikal (kN) dan momen lentur internal penampang (kN·m)' },
      { sym: 'q', desc: 'Intensitas beban merata sepanjang bentang balok (kN/m)' },
      { sym: 'δ_maks', desc: 'Lendutan vertikal maksimum balok akibat kelenturan elastis (mm)' },
    ],
    applications: [
      'Perancangan balok lantai gedung bertingkat, gelagar jembatan baja/beton, dan rel derek pabrik.',
      'Pemeriksaan kriteria kenyamanan layan lendutan izin struktur L/360 atau L/240.',
    ],
    commonPitfall:
      'Lupa meletakkan reaksi arah tumpuan sendi/rol dan mencampuradukkan beban total merata (q·L) dengan intensitas beban (q) di rumus M_maks = qL²/8.',
    secondExample: {
      problem:
        'Balok sederhana berbentang L = 6 m memikul beban merata penuh q = 12 kN/m. Hitung reaksi kedua tumpuan R_A dan R_B, gaya geser maksimum V_maks, dan momen lentur maksimum M_maks di tengah bentang.',
      given: 'L = 6 m, q = 12 kN/m, simetris',
      steps: [
        'Beban total W = q · L = 12 × 6 = 72 kN, terbagi rata di tumpuan: R_A = R_B = 72 / 2 = 36 kN.',
        'Gaya geser maksimum tepat di tumpuan: V_maks = 36 kN (memotong nol di x = 3 m).',
        'Momen lentur maksimum di tengah bentang: M_maks = qL² / 8 = (12 × 6²) / 8 = 432 / 8 = 54 kN·m.',
      ],
      answer: 'Reaksi tumpuan R_A = R_B = 36 kN, V_maks = 36 kN, dan momen maksimum M_maks = 54 kN·m',
    },
  },
  'tekanan-tanah': {
    deepNotes: [
      'Dalam geoteknik, tanah tidak mampu menahan tegangan tarik secara efektif. Saat dinding penahan bergeser sedikit menjauhi urugan, tanah mengerahkan kekuatan gesernya menuju kondisi aktif Rankine dengan faktor tekanan horizontal mengecil K_a = tan²(45° − φ/2).',
      'Sebaliknya, saat dinding didorong menekan tanah (seperti sisi depan fondasi), tanah memberikan tahanan pasif K_p = 1/K_a yang berkali-kali lebih besar.',
    ],
    variables: [
      { sym: 'c, φ', desc: 'Kohesi tanah (kPa) dan sudut geser dalam butiran tanah (°)' },
      { sym: 'K_a, K_p', desc: 'Koefisien tekanan tanah lateral aktif dan pasif Rankine' },
      { sym: 'γ_t', desc: 'Berat isi tanah urugan (kN/m³)' },
    ],
    applications: [
      'Perancangan dinding penahan tanah basement gedung (retaining wall), turap pelabuhan, dan abutmen jembatan.',
      'Analisis stabilitas tebing galian tanah dalam proyek infrastruktur jalan tol.',
    ],
    commonPitfall:
      'Tidak memperhitungkan kenaikan drastis tekanan hidrostatis apabila air tanah di belakang dinding gagal didrainase melalui lubang suling (weep holes).',
    secondExample: {
      problem:
        'Tanah pasir kering tak berkohesi (c = 0) dengan sudut geser dalam φ = 30° dan berat isi γ = 18 kN/m³ ditahan dinding setinggi H = 4 m. Hitung koefisien aktif Rankine K_a dan total gaya dorong tanah aktif P_a per meter panjang dinding.',
      given: 'c = 0, φ = 30°, γ = 18 kN/m³, H = 4 m',
      steps: [
        'Hitung K_a = tan²(45° − 30°/2) = tan²(30°) = (1/√3)² = 1/3 ≈ 0,333.',
        'Tekanan dasar dinding pada z = 4 m: σ_a = K_a · γ · H = (1/3) × 18 × 4 = 24 kPa.',
        'Total gaya segitiga tekanan tanah: P_a = ½ · σ_a · H = ½ × 24 × 4 = 48 kN/m (bekerja pada H/3 = 1,33 m dari dasar).',
      ],
      answer: 'Koefisien aktif K_a = 0,333 dengan gaya dorong total tanah aktif P_a = 48 kN/m dinding',
    },
  },
  'beton-bertulang': {
    deepNotes: [
      'Karena beton kuat terhadap tekan tetapi lemah dan getas terhadap tarik, baja tulangan dipasang di zona serat tarik agar balok tetap berkapasitas besar sekaligus memberikan peringatan lentur yang daktail sebelum runtuh.',
      'Standar SNI 2847 / ACI 318 mensyaratkan regangan tarik baja εₜ ≥ 0,005 agar baja dipastikan telah leleh lebih dahulu (tension-controlled, faktor reduksi kekuatan penuh φ = 0,90).',
    ],
    variables: [
      { sym: 'f′c, fᵧ', desc: 'Kuat tekan silinder beton 28 hari dan kuat leleh baja tulangan (MPa)' },
      { sym: 'Aₛ', desc: 'Luas total penampang batang baja tulangan tarik (mm²)' },
      { sym: 'φMₙ', desc: 'Kapasitas momen lentur rencana terfaktor balok beton (kN·m)' },
    ],
    applications: [
      'Perencanaan dimensi balok dan tulangan struktur gedung bertingkat, pelat lantai, dan balok jembatan.',
      'Audit kapasitas aman struktur bangunan terhadap penambahan beban lantai baru.',
    ],
    commonPitfall:
      'Memasang rasio tulangan baja terlalu banyak (over-reinforced) sehingga beton di zona tekan hancur mendadak sebelum baja sempat leleh.',
    secondExample: {
      problem:
        'Balok beton bertulang berlebar b = 300 mm dan tinggi efektif d = 450 mm memakai beton f′c = 25 MPa serta baja tulangan tarik Aₛ = 1.470 mm² bermutu fᵧ = 400 MPa. Hitung kedalaman blok tekan Whitney a dan kapasitas momen rencana φMₙ (φ = 0,90).',
      given: 'b = 300 mm, d = 450 mm, f′c = 25 MPa, Aₛ = 1.470 mm², fᵧ = 400 MPa, φ = 0,90',
      steps: [
        'Hitung gaya tarik baja: T = Aₛ · fᵧ = 1.470 × 400 = 588.000 N.',
        'Hitung kedalaman blok tekan ekuivalen: a = T / (0,85 · f′c · b) = 588.000 / (0,85 × 25 × 300) = 588.000 / 6.375 ≈ 92,24 mm.',
        'Hitung momen nominal: Mₙ = T · (d − a/2) = 588.000 × (450 − 46,12) ≈ 237,5 × 10⁶ N·mm = 237,5 kN·m.',
        'Momen rencana φMₙ = 0,90 × 237,5 ≈ 213,7 kN·m.',
      ],
      answer: 'Kedalaman blok tekan a ≈ 92,2 mm dengan kapasitas momen rencana φMₙ ≈ 213,7 kN·m',
    },
  },
  'antrean-eoq-industri': {
    deepNotes: [
      'Pada kurva biaya total persediaan EOQ, garis biaya pemesanan tahunan menurun hiperbolik seiring membesarnya ukuran pesanan Q, sementara garis biaya simpan gudang naik linier—titik perpotongan kedua garis tepat menghasilkan ukuran pesanan optimal Q*.',
      'Dalam teori antrean M/M/1, tingkat utilitas server ρ = λ/μ harus selalu lebih kecil dari 1; mendekati ρ = 0,9, sedikit penambahan kedatangan pelanggan menyebabkan lonjakan eksponensial panjang dan waktu antrean.',
    ],
    variables: [
      { sym: 'Q*', desc: 'Kuantitas pemesanan paling ekonomis meminimalkan biaya total (unit)' },
      { sym: 'λ, μ', desc: 'Laju kedatangan pelanggan dan laju kapasitas pelayanan per jam' },
      { sym: 'ρ, L_q', desc: 'Utilisasi sistem pelayanan (λ/μ) dan rata-rata panjang antrean' },
    ],
    applications: [
      'Manajemen inventori bahan baku manufaktur, pergudangan ritel, dan perencanaan pembelian suku cadang.',
      'Penentuan jumlah loket kasir bank, gerbang tol, dan stasiun kerja perakitan.',
    ],
    commonPitfall:
      'Mencampur satuan waktu antara Demand D (misal per tahun) dengan biaya simpan H (per bulan) dalam rumus EOQ, atau menghitung antrean saat ρ ≥ 1.',
    secondExample: {
      problem:
        'Loket inspeksi truk di pelabuhan menerima kedatangan rata-rata λ = 18 truk/jam sementara laju pelayanan petugas adalah μ = 24 truk/jam (model M/M/1). Hitung tingkat utilisasi ρ, rata-rata truk menunggu di antrean L_q, dan waktu tunggu rata-rata W_q (menit).',
      given: 'λ = 18/jam, μ = 24/jam',
      steps: [
        'Hitung utilisasi server: ρ = λ / μ = 18 / 24 = 0,75 (75%).',
        'Rata-rata jumlah antrean menunggu: L_q = ρ² / (1 − ρ) = (0,75)² / (1 − 0,75) = 0,5625 / 0,25 = 2,25 truk.',
        'Gunakan Hukum Little untuk waktu tunggu: W_q = L_q / λ = 2,25 / 18 = 0,125 jam = 7,5 menit.',
      ],
      answer: 'Utilisasi 75%, rata-rata antrean L_q = 2,25 truk dengan waktu tunggu W_q = 7,5 menit',
    },
  },
  'peta-kendali-spc': {
    deepNotes: [
      'Peta kendali statistik membedakan dua sumber variasi proses: variasi alami bawaan mesin (common cause) dan variasi khusus akibat penyimpangan alat atau material (special cause) yang menembus batas kontrol ±3σ/√n.',
      'Indeks Cₚ hanya menilai sebaran potensi proses dibanding lebar toleransi, sedangkan Cₚₖ memperhitungkan pergeseran rata-rata proses (mean shift); proses disebut mampu secara industri jika Cₚₖ ≥ 1,33.',
    ],
    variables: [
      { sym: 'UCL, LCL', desc: 'Batas kendali atas dan bawah statistik rata-rata sampel (±3σ/√n)' },
      { sym: 'USL, LSL', desc: 'Batas spesifikasi desain atas dan bawah yang diminta pelanggan' },
      { sym: 'Cₚ, Cₚₖ', desc: 'Indeks kapabilitas potensi dan indeks kapabilitas aktual terpusat' },
    ],
    applications: [
      'Pemantauan stabilitas diameter komponen mesin CNC di lini produksi otomotif.',
      'Pengendalian mutu berat isi kemasan produk farmasi dan industri pangan.',
    ],
    commonPitfall:
      'Menyamakan batas kendali statistik (UCL/LCL dari data mesin) dengan batas spesifikasi toleransi gambar teknik (USL/LSL).',
    secondExample: {
      problem:
        'Sebuah proses bubut poros memiliki spesifikasi desain 50,0 ± 0,30 mm (LSL = 49,70; USL = 50,30). Pengukuran stabil menunjukkan rata-rata aktual μ = 50,06 mm dengan simpangan baku proses σ = 0,05 mm. Hitung indeks Cₚ dan Cₚₖ.',
      given: 'USL = 50,30 mm, LSL = 49,70 mm, μ = 50,06 mm, σ = 0,05 mm',
      steps: [
        'Hitung Cₚ = (USL − LSL) / (6σ) = (50,30 − 49,70) / (6 × 0,05) = 0,60 / 0,30 = 2,00.',
        'Hitung sisi atas: (USL − μ) / (3σ) = (50,30 − 50,06) / 0,15 = 0,24 / 0,15 = 1,60.',
        'Hitung sisi bawah: (μ − LSL) / (3σ) = (50,06 − 49,70) / 0,15 = 0,36 / 0,15 = 2,40.',
        'Ambil nilai minimum: Cₚₖ = min(1,60; 2,40) = 1,60 (≥ 1,33, proses sangat mampu).',
      ],
      answer: 'Indeks kapabilitas potensi Cₚ = 2,00 dan indeks aktual terpusat Cₚₖ = 1,60',
    },
  },
  'rangkaian-rlc': {
    deepNotes: [
      'Pada rangkaian seri R-L-C arus bolak-balik, tegangan induktor selalu mendahului arus 90° sedangkan tegangan kapasitor tertinggal 90°—keduanya saling meniadakan berlawanan fase (180°).',
      'Saat frekuensi mencapai titik resonansi f₀ = 1/(2π√(LC)), X_L tepat sama dengan X_C sehingga tegangan pada masing-masing L dan C bisa jauh melampaui tegangan sumber sementara impedansi total menyusut minimum Z = R.',
    ],
    variables: [
      { sym: 'X_L, X_C', desc: 'Reaktansi induktif (2πfL) dan reaktansi kapasitif (1/(2πfC)) (Ω)' },
      { sym: 'Z', desc: 'Impedansi total rangkaian seri AC = √[R² + (X_L − X_C)²] (Ω)' },
      { sym: 'f₀', desc: 'Frekuensi resonansi saat impedansi minimum dan faktor daya = 1 (Hz)' },
    ],
    applications: [
      'Rangkaian penala (tuner) pemilih saluran radio/TV dan filter pita lolos (band-pass).',
      'Kompensasi faktor daya listrik pabrik industri menggunakan bank kapasitor.',
    ],
    commonPitfall:
      'Menjumlahkan langsung hambatan dan reaktansi R + X_L + X_C tanpa menggunakan penjumlahan vektor fase (Pythagoras / fasor kompleks).',
    secondExample: {
      problem:
        'Rangkaian seri R = 30 Ω, L = 100 mH (X_L = 80 Ω pada frekuensi operasi), dan X_C = 40 Ω dihubungkan ke sumber AC V_rms = 100 V. Hitung impedansi total Z, arus rms I, dan faktor daya cos φ.',
      given: 'R = 30 Ω, X_L = 80 Ω, X_C = 40 Ω, V_rms = 100 V',
      steps: [
        'Hitung selisih reaktansi bersih: X_L − X_C = 80 − 40 = 40 Ω (bersifat induktif).',
        'Hitung impedansi: Z = √(30² + 40²) = √(900 + 1600) = 50 Ω.',
        'Hitung arus efektif: I_rms = V_rms / Z = 100 / 50 = 2,0 A.',
        'Faktor daya rangkaian: cos φ = R / Z = 30 / 50 = 0,60 (lagging).',
      ],
      answer: 'Impedansi Z = 50 Ω, arus rms I = 2,0 A, dan faktor daya cos φ = 0,60',
    },
  },
  'transistor-opamp': {
    deepNotes: [
      'Pada konfigurasi Op-Amp dengan umpan balik negatif linier, prinsip "hubungan singkat semu" (virtual short) menjaga beda tegangan antara kedua pin masukan (+ dan −) hampir tepat nol selama keluaran belum menyentuh batas tegangan catu daya ±V_cc.',
      'Rangkaian filter aktif menggabungkan Op-Amp dengan jaringan RC untuk meredam derau sinyal berfrekuensi tinggi di atas frekuensi potong f_c = 1/(2πRC) dengan penurunan −20 dB/dekade.',
    ],
    variables: [
      { sym: 'R_f, R_in', desc: 'Resistor umpan balik dan resistor masukan penguat Op-Amp (Ω)' },
      { sym: 'A_v', desc: 'Penguatan tegangan linier rasio V_out / V_in' },
      { sym: 'f_c', desc: 'Frekuensi potong −3 dB pada filter lolos rendah RC (Hz)' },
    ],
    applications: [
      'Pengkondisian sinyal tegangan lemah termokopel atau sel beban (load cell) di instrumentasi industri.',
      'Pre-amplifier audio dan filter anti-aliasing sebelum konversi ADC mikrokontroler.',
    ],
    commonPitfall:
      'Mengira penguat non-inverting memiliki penguatan A_v = R_f/R_in seperti inverting; rumus penguatan non-inverting yang benar adalah A_v = 1 + R_f/R_in.',
    secondExample: {
      problem:
        'Penguat Op-Amp Non-Inverting menggunakan resistor R_in = 2 kΩ dan R_f = 18 kΩ dengan tegangan catu ±15 V. Hitung penguatan tegangan A_v dan keluaran V_out ketika input V_in = +1,2 V.',
      given: 'Mode Non-Inverting, R_in = 2 kΩ, R_f = 18 kΩ, V_in = +1,2 V, V_cc = ±15 V',
      steps: [
        'Hitung penguatan Non-Inverting: A_v = 1 + (R_f / R_in) = 1 + (18 / 2) = 1 + 9 = 10 kali.',
        'Hitung tegangan keluar: V_out = A_v · V_in = 10 × 1,2 = +12,0 V.',
        'Periksa saturasi: |12,0 V| < 15 V sehingga sinyal tidak terpotong (tidak mengalami clipping).',
      ],
      answer: 'Penguatan A_v = +10× dan tegangan keluaran V_out = +12,0 V (bebas klip)',
    },
  },
  'konverter-buck-daya': {
    deepNotes: [
      'Konverter Buck mengatur tegangan DC keluaran rata-rata dengan mencacah tegangan input lewat sakelar MOSFET berfrekuensi puluhan hingga ratusan kHz, lalu menghaluskannya dengan filter LC.',
      'Pada Mode Konduksi Kontinu (CCM), duty cycle D = V_out / V_in langsung mengatur rasio penurunan tegangan hampir bebas dari besar arus beban, sementara induktansi L cukup besar menjaga arus induktor selalu di atas nol.',
    ],
    variables: [
      { sym: 'D', desc: 'Duty cycle fraksi waktu sakelar ON dalam satu periode (0 < D < 1)' },
      { sym: 'ΔI_L', desc: 'Riak arus puncak-ke-puncak induktor (A)' },
      { sym: 'f_sw', desc: 'Frekuensi pensaklaran PWM konverter daya (Hz atau kHz)' },
    ],
    applications: [
      'Regulator VRM penyuplai daya prosesor motherboard PC (12 V menjadi 1,1 V efisien).',
      'Sistem pengisi daya baterai panel surya (MPPT) dan catu daya kendaraan listrik.',
    ],
    commonPitfall:
      'Memilih frekuensi switching atau nilai induktansi L terlalu kecil sehingga riak arus melampaui batas DCM dan menyebabkan tegangan keluar naik tak teregulasi pada beban ringan.',
    secondExample: {
      problem:
        'Konverter Buck beroperasi pada frekuensi f_sw = 100 kHz untuk menurunkan tegangan V_in = 24 V menjadi V_out = 6 V dengan arus beban rata-rata I_out = 4 A. Tentukan nilai duty cycle D dan induktansi minimum L agar riak arus ΔI_L tidak melebihi 1,0 A.',
      given: 'V_in = 24 V, V_out = 6 V, f_sw = 100.000 Hz, ΔI_L ≤ 1,0 A',
      steps: [
        'Hitung duty cycle CCM: D = V_out / V_in = 6 / 24 = 0,25 (25%).',
        'Dari ΔI_L = V_out(1 − D) / (L · f_sw), isolasi L = V_out(1 − D) / (ΔI_L · f_sw).',
        'L_min = [6 × (1 − 0,25)] / (1,0 × 100.000) = 4,5 / 100.000 = 4,5×10⁻⁵ H = 45 µH.',
      ],
      answer: 'Duty cycle D = 25% dengan induktansi induktor minimum L = 45 µH',
    },
  },
  'reaktor-cstr': {
    deepNotes: [
      'Asumsi pencampuran sempurna di dalam CSTR menjadikan konsentrasi dan suhu aliran keluar sama persis dengan kondisi di seluruh bagian dalam tangki reaktor, sehingga laju reaksi dievaluasi pada konsentrasi keluaran rendah C_A.',
      'Untuk sistem proses yang memiliki waktu tunda atau dinamika orde tinggi, penalaan tiga parameter PID (Proporsional, Integral, Derivatif) menyeimbangkan kecepatan naik (rise time) terhadap redaman overshoot.',
    ],
    variables: [
      { sym: 'τ = V/F₀', desc: 'Waktu tinggal rata-rata fluida di dalam tangki CSTR (menit)' },
      { sym: 'X_A', desc: 'Fraksi konversi reaktan terubah menjadi produk = 1 − C_A/C_A0' },
      { sym: 'K_p, K_i, K_d', desc: 'Penguatan proporsional, integral, dan derivatif kontroler PID' },
    ],
    applications: [
      'Produksi polimer, reaktor netralisasi pH air limbah pabrik, dan fermentor industri bioteknologi.',
      'Pengendali suhu ruang pemanas dan pengatur kendali kecepatan pelayaran (cruise control).',
    ],
    commonPitfall:
      'Menaikkan penguatan integral K_i berlebihan tanpa batas anti-windup yang dapat menyebabkan osilasi parah atau ketidakstabilan loop tertutup.',
    secondExample: {
      problem:
        'Sebuah reaktor CSTR bervolume V = 1.200 L digunakan untuk melangsungkan reaksi orde satu dengan k = 0,20 menit⁻¹ dan diharapkan mencapai konversi X_A = 80% (C_A = 0,2 C_A0). Tentukan waktu tinggal τ dan laju alir umpan maksimum F₀.',
      given: 'V = 1.200 L, k = 0,20 min⁻¹, X_A = 0,80 (C_A/C_A0 = 0,20)',
      steps: [
        'Dari neraca CSTR orde satu C_A / C_A0 = 1 / (1 + kτ): 0,20 = 1 / (1 + 0,20 τ).',
        'Balik persamaan: 1 + 0,20 τ = 5 ⇒ 0,20 τ = 4 ⇒ τ = 20 menit.',
        'Hitung laju alir umpan maksimum: F₀ = V / τ = 1.200 / 20 = 60 L/menit.',
      ],
      answer: 'Dibutuhkan waktu tinggal τ = 20 menit dengan laju alir umpan maksimum F₀ = 60 L/menit',
    },
  },
  'penukar-kalor': {
    deepNotes: [
      'Beda suhu rata-rata logaritmik (ΔT_LMTD) selalu lebih kecil daripada rata-rata aritmetika biasa karena perbedaan suhu di sepanjang pipa menurun secara eksponensial seiring pertukaran energi panas.',
      'Aliran berlawanan arah (Counter-Flow) selalu menghasilkan ΔT_LMTD lebih besar serta distribusi tegangan termal dinding yang jauh lebih seragam dibandingkan aliran searah (Parallel-Flow) pada luas kontak A yang sama.',
    ],
    variables: [
      { sym: 'U', desc: 'Koefisien perpindahan panas keseluruhan alat (W/(m²·K))' },
      { sym: 'ΔT_LMTD', desc: 'Beda suhu rata-rata logaritmik di antara kedua aliran fluida (K)' },
      { sym: 'A', desc: 'Luas permukaan perpindahan panas selubung pipa bagian dalam (m²)' },
    ],
    applications: [
      'Pemanasan awal umpan minyak mentah kilang (preheater) dan kondensor pembangkit uap.',
      'Pendingin oli mesin industri (oil cooler) serta pasteurisasi susu dan minuman industri pangan.',
    ],
    commonPitfall:
      'Tertukar memasang beda suhu ujung ΔT₁ dan ΔT₂ antara konfigurasi Parallel-Flow dan Counter-Flow dalam menghitung ΔT_LMTD.',
    secondExample: {
      problem:
        'Sebuah alat penukar kalor Counter-Flow memiliki beda suhu pada salah satu ujung ΔT₁ = 60 °C dan ujung lainnya ΔT₂ = 20 °C dengan kapasitas U·A = 2.500 W/K. Hitung nilai ΔT_LMTD dan total laju perpindahan kalor Q yang terjadi.',
      given: 'ΔT₁ = 60 °C, ΔT₂ = 20 °C, U·A = 2.500 W/K',
      steps: [
        'Hitung ΔT_LMTD = (ΔT₁ − ΔT₂) / ln(ΔT₁ / ΔT₂) = (60 − 20) / ln(60 / 20) = 40 / ln(3).',
        'Karena ln(3) ≈ 1,0986, maka ΔT_LMTD ≈ 40 / 1,0986 ≈ 36,41 °C.',
        'Hitung laju perpindahan kalor: Q = U·A · ΔT_LMTD = 2.500 × 36,41 ≈ 91.025 W ≈ 91,0 kW.',
      ],
      answer: 'ΔT_LMTD ≈ 36,41 °C dengan laju perpindahan kalor Q ≈ 91,0 kW',
    },
  },
};
