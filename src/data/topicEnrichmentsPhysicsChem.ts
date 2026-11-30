import type { TopicEnrichment } from './topicEnrichmentsMath';

export const PHYSICS_CHEM_ENRICHMENTS: Record<string, TopicEnrichment> = {
  'gerak-parabola': {
    deepNotes: [
      'Prinsip superposisi Galileo memisahkan gerak 2D menjadi dua gerak 1D independen: arah mendatar mengalami GLB (aₓ = 0, selama hambatan udara diabaikan) sementara arah vertikal mengalami GLBB (aᵧ = −g).',
      'Ketika ketinggian awal peluncuran h₀ > 0, sudut optimal untuk mencapai jarak horizontal terjauh menjadi lebih kecil dari 45°. Dengan hambatan udara kuadratik F_drag ∝ v², kedua komponen x dan y saling terkopel sehingga lintasan tidak lagi simetris.',
    ],
    variables: [
      { sym: 'v₀, θ', desc: 'Laju tembak awal (m/s) dan sudut elevasi terhadap horizontal (°)' },
      { sym: 'h₀', desc: 'Ketinggian titik luncur awal di atas tanah datar (m)' },
      { sym: 'g', desc: 'Percepatan gravitasi lokal (Bumi ≈ 9,81 m/s²)' },
    ],
    applications: [
      'Perhitungan jangkauan semburan nosel irigasi, air mancur, dan lintasan bola olahraga.',
      'Kalibrasi lintasan peluncuran wahana serta pemodelan hambatan aerodinamika peluru.',
    ],
    commonPitfall:
      'Mengasumsikan kecepatan total proyektil di puncak lintasan bernilai nol; di puncak hanya vᵧ = 0 sementara komponen vₓ tetap bergerak.',
    secondExample: {
      problem:
        'Sebuah bola dilempar mendatar (θ = 0°) dengan kecepatan awal v₀ = 15 m/s dari atap gedung setinggi h₀ = 20 m (g = 10 m/s²). Hitung waktu jatuh ke tanah dan jarak horizontal bola dari kaki gedung.',
      given: 'h₀ = 20 m, v₀ₓ = 15 m/s, v₀ᵧ = 0 m/s, g = 10 m/s²',
      steps: [
        'Gunakan gerak vertikal dari atas ke bawah: y(t) = h₀ − ½gt² = 0 ⇒ 20 − 5t² = 0.',
        'Selesaikan waktu jatuh: t² = 4 ⇒ t = 2,0 detik.',
        'Hitung jangkauan mendatar: x = v₀ₓ · t = 15 × 2,0 = 30 m.',
      ],
      answer: 'Waktu jatuh t = 2,0 s dan jarak horizontal dari kaki gedung sejauh 30 meter',
    },
  },
  'gesekan-statis-kinetis': {
    deepNotes: [
      'Gaya gesek statis bersifat adaptif: nilainya sama besar dan berlawanan arah dengan komponen gaya dorong sejajar permukaan agar benda tetap diam, tetapi hanya sampai batas maksimum μ_s · N.',
      'Secara mikroskopik, kekasaran permukaan membentuk penguncian dingin (cold welding) saat diam sehingga koefisien gesek statis μ_s hampir selalu lebih besar dibanding koefisien gesek kinetis μ_k saat ikatan tersebut sudah terputus dalam gerak.',
    ],
    variables: [
      { sym: 'μ_s, μ_k', desc: 'Koefisien gesek statis dan kinetis tak berdimensi (μ_k < μ_s)' },
      { sym: 'N', desc: 'Gaya normal tegak lurus bidang sentuh (N)' },
      { sym: 'f_s, f_k', desc: 'Gaya gesek statis (diam) dan gaya gesek kinetis (meluncur)' },
    ],
    applications: [
      'Perancangan sistem rem anti-terkunci (ABS) agar ban mempertahankan gesekan statis pengereman puncak daripada selip kinetis.',
      'Analisis keamanan cengkeraman ban di jalan aspal basah maupun desain sabuk konveyor industri.',
    ],
    commonPitfall:
      'Langsung menyubstitusi f_s = μ_s · N padahal gaya tarik masih di bawah ambang slip; saat diam berlaku f_s = F_tarik, bukan nilai maksimumnya.',
    secondExample: {
      problem:
        'Sebuah mobil bermassa 1.200 kg melaju di jalan datar kering lalu mengerem mendadak dengan koefisien gesek ban-aspal kinetis μ_k = 0,70 (g = 10 m/s²). Jika kecepatan awal 28 m/s, hitung jarak pengereman hingga berhenti.',
      given: 'm = 1.200 kg, μ_k = 0,70, g = 10 m/s², v₀ = 28 m/s, v = 0',
      steps: [
        'Hitung perlambatan akibat gaya gesek kinetis: a = −(μ_k·m·g)/m = −μ_k·g = −0,70 × 10 = −7,0 m/s².',
        'Gunakan persamaan kinematika tanpa waktu: v² = v₀² + 2 a s.',
        '0 = 28² + 2(−7,0)s ⇒ 14 s = 784 ⇒ s = 784 / 14 = 56 m.',
      ],
      answer: 'Jarak pengereman mobil hingga berhenti penuh adalah 56 meter',
    },
  },
  'hukum-newton-bidang': {
    deepNotes: [
      'Diagram Benda Bebas (FBD) adalah langkah mutlak sebelum menuliskan Hukum II Newton ΣF = m·a. Memilih sumbu koordinat sejajar bidang miring menyederhanakan percepatan menjadi satu sumbu karena tidak ada gerakan menembus bidang (a_tegak_lurus = 0).',
      'Pada bidang miring tanpa gaya dorong luar, balok mulai tepat akan meluncur ketika sudut kemiringan mencapai sudut kritis tan θ_c = μ_s.',
    ],
    variables: [
      { sym: 'W = mg', desc: 'Gaya berat vertikal menuju pusat gravitasi (N)' },
      { sym: 'θ', desc: 'Sudut kemiringan bidang miring terhadap lantai datar (°)' },
      { sym: 'N', desc: 'Gaya normal penahan dari permukaan bidang miring (mg cos θ)' },
    ],
    applications: [
      'Perencanaan jalur luncur logistik paket gudang (chute) dan kemiringan maksimum tanjakan kendaraan berat.',
      'Analisis stabilitas lereng miring pada pekerjaan sipil dan tambang.',
    ],
    commonPitfall:
      'Tertukar memakai N = mg alih-alih N = mg cos θ pada bidang miring, serta salah arah komponen sin dan cos sudut θ.',
    secondExample: {
      problem:
        'Balok bermassa 5 kg diletakkan di atas bidang miring kasar dengan koefisien gesek statis μ_s = 0,577. Berapa sudut kemiringan maksimum θ_maks sebelum balok mulai meluncur sendiri?',
      given: 'm = 5 kg, μ_s = 0,577 ≈ 1/√3',
      steps: [
        'Syarat tepat akan meluncur: komponen berat sejajar bidang sama dengan gesek statis maksimum.',
        'm·g sin θ_maks = μ_s · (m·g cos θ_maks).',
        'Bagi kedua ruas dengan m·g cos θ_maks: tan θ_maks = μ_s = 0,577 ≈ tan 30°.',
      ],
      answer: 'Sudut kritis kemiringan bidang maksimum adalah θ_maks = 30°',
    },
  },
  'osilasi-pegas': {
    deepNotes: [
      'Osilasi harmonik terjadi saat gaya pemulih berbanding lurus dengan simpangan (F = −kx). Frekuensi alami ωₙ = √(k/m) hanya bergantung pada kekakuan dan massa sistem, tidak bergantung pada amplitudo awal.',
      'Pada sistem nyata terdapat peredam viskos (c·v) yang mendisipasi energi mekanik menjadi panas. Perancang suspensi mobil dan peredam gempa gedung memilih rasio redaman di kisaran ζ ≈ 0,6–1,0 agar guncangan cepat reda tanpa memantul berkepanjangan.',
    ],
    variables: [
      { sym: 'ωₙ', desc: 'Frekuensi sudut alami tak teredam √(k/m) (rad/s)' },
      { sym: 'ζ', desc: 'Rasio redaman tak berdimensi c / (2√(mk))' },
      { sym: 'k, c', desc: 'Kekakuan pegas (N/m) dan koefisien peredam (N·s/m)' },
    ],
    applications: [
      'Perancangan sistem suspensi kendaraan (shock absorber) dan isolasi getaran mesin pabrik.',
      'Pemodelan respons dinamik struktur bangunan pencakar langit terhadap beban gempa.',
    ],
    commonPitfall:
      'Menyamakan periode osilasi teredam dengan periode alami saat redaman besar; sebenarnya ω_d = ωₙ√(1 − ζ²) melambat seiring naiknya ζ.',
    secondExample: {
      problem:
        'Sistem suspensi bermassa m = 250 kg menggunakan pegas berkekakuan k = 10.000 N/m. Hitung frekuensi alami ωₙ, periode T, dan nilai koefisien peredam kritis c_c agar tercapai redaman kritis (ζ = 1).',
      given: 'm = 250 kg, k = 10.000 N/m, ζ = 1',
      steps: [
        'Hitung frekuensi alami: ωₙ = √(k/m) = √(10.000 / 250) = √40 ≈ 6,325 rad/s.',
        'Hitung periode alami: T = 2π / ωₙ ≈ 6,283 / 6,325 ≈ 0,993 detik.',
        'Hitung redaman kritis: c_c = 2√(mk) = 2√(250 × 10.000) = 2 × 50 × 31,62 ≈ 3.162 N·s/m.',
      ],
      answer: 'ωₙ ≈ 6,32 rad/s, periode T ≈ 0,99 s, dan redaman kritis c_c ≈ 3.162 N·s/m',
    },
  },
  termodinamika: {
    deepNotes: [
      'Hukum I Termodinamika ΔU = Q − W menyatakan kekekalan energi: kalor masuk positif (Q > 0) menaikkan energi dalam atau melakukan kerja ekspansi gas W = ∫ P dV (sama dengan luas daerah di bawah kurva P–V).',
      'Energi dalam U gas ideal monoatomik maupun diatomik murni bergantung pada suhu mutlak T (ΔU = n C_v ΔT), sehingga sepanjang proses isotermal (ΔT = 0) seluruh kalor masuk Q berubah menjadi kerja eksternal W.',
    ],
    variables: [
      { sym: 'P, V, T', desc: 'Tekanan (Pa), volume (m³), dan suhu mutlak (Kelvin)' },
      { sym: 'Q, W', desc: 'Kalor diserap sistem dan usaha ekspansi yang dilakukan gas (J)' },
      { sym: 'γ = Cₚ/Cᵥ', desc: 'Rasio kalor jenis (1,67 monoatomik, 1,40 diatomik/udara)' },
    ],
    applications: [
      'Analisis siklus kerja kompresor udara industri, pneumatik, dan ruang bakar mesin.',
      'Pemahaman perubahan suhu atmosfer (pendinginan adiabatik) saat udara naik ke ketinggian.',
    ],
    commonPitfall:
      'Memasukkan suhu dalam satuan °C alih-alih Kelvin (K = °C + 273,15) ke persamaan gas ideal P·V = n·R·T.',
    secondExample: {
      problem:
        'Sebanyak n = 2 mol gas ideal berada pada tekanan tetap P = 150 kPa dan memuai secara isobarik dari volume 0,02 m³ menjadi 0,05 m³. Hitung usaha ekspansi gas W dan perubahan energi dalam jika ΔT = +120 K (C_v = 20,8 J/mol·K).',
      given: 'P = 150.000 Pa, ΔV = 0,05 − 0,02 = 0,03 m³, n = 2 mol, ΔT = 120 K',
      steps: [
        'Hitung usaha proses isobarik: W = P · ΔV = 150.000 × 0,03 = 4.500 J (4,5 kJ).',
        'Hitung perubahan energi dalam: ΔU = n · C_v · ΔT = 2 × 20,8 × 120 = 4.992 J.',
        'Total kalor yang diserap gas: Q = ΔU + W = 4.992 + 4.500 = 9.492 J (≈ 9,49 kJ).',
      ],
      answer: 'Usaha W = 4.500 J, perubahan energi dalam ΔU = 4.992 J, dan kalor masuk Q = 9.492 J',
    },
  },
  'perpindahan-kalor': {
    deepNotes: [
      'Dalam teknik termal, konsep resistansi termal R_th menganalogikan aliran kalor Q̇ seperti arus listrik I = ΔV / R: semakin kecil konduktivitas k atau semakin tebal dinding isolator d, semakin besar hambatan termalnya.',
      'Pada suhu rendah, konduksi dan konveksi sering mendominasi; namun pada suhu tinggi tungku atau luar angkasa, mekanisme radiasi Stefan–Boltzmann tumbuh sangat cepat menurut selisih T⁴.',
    ],
    variables: [
      { sym: 'k', desc: 'Konduktivitas termal material konduktor/isolator (W/(m·K))' },
      { sym: 'h', desc: 'Koefisien perpindahan kalor konveksi fluida (W/(m²·K))' },
      { sym: 'ε', desc: 'Emisivitas permukaan benda pemancar radiasi (0 ≤ ε ≤ 1)' },
      { sym: 'Q̇', desc: 'Laju aliran energi kalor per satuan waktu (Watt = J/s)' },
    ],
    applications: [
      'Desain ketebalan insulasi dinding lemari pendingin, termos vakum, dan dinding bangunan hemat energi.',
      'Perhitungan sirip pendingin (heatsink) prosesor komputer dan pengendali termal satelit melalui radiasi.',
    ],
    commonPitfall:
      'Menggunakan °C pada rumus radiasi T₁⁴ − T₂⁴ (wajib menggunakan Kelvin T_K = °C + 273,15!), padahal ΔT konduksi dan konveksi bernilai sama dalam °C maupun K.',
    secondExample: {
      problem:
        'Pelat pemanas bersuhu T_s = 127 °C (400 K) seluas A = 0,5 m² dengan emisivitas ε = 0,8 berada di ruang bersuhu dinding T_∞ = 27 °C (300 K). Hitung laju kalor radiasi Q̇_rad (σ = 5,67×10⁻⁸ W/m²K⁴) serta bandingkan dengan konveksi udara h = 15 W/m²K.',
      given: 'A = 0,5 m², ε = 0,8, T_s = 400 K, T_∞ = 300 K, h = 15 W/m²K',
      steps: [
        'Hitung selisih T⁴: 400⁴ − 300⁴ = (256 − 81) × 10⁸ = 175 × 10⁸ = 1,75 × 10¹⁰ K⁴.',
        'Kalor radiasi: Q̇_rad = 0,8 × (5,67×10⁻⁸) × 0,5 × (1,75×10¹⁰) ≈ 396,9 W.',
        'Kalor konveksi: Q̇_konv = h · A · ΔT = 15 × 0,5 × (127 − 27) = 750 W.',
        'Total kalor dilepas: 396,9 + 750 = 1.146,9 W.',
      ],
      answer: 'Laju radiasi Q̇_rad ≈ 397 W dan konveksi Q̇_konv = 750 W (total pelepasan 1.147 W)',
    },
  },
  'tumbukan-momentum': {
    deepNotes: [
      'Gaya tumbukan internal antara dua benda bekerja sama besar dan berlawanan arah (aksi-reaksi Newton III) selama selang kontak Δt yang sama, sehingga impuls total J₁ + J₂ = 0 dan momentum total sistem selalu kekal.',
      'Pada tumbukan tak lenting (e < 1), sebagian energi kinetik awal hilang berubah menjadi deformasi plastis, panas, dan bunyi—proporsi energi hilang maksimum terjadi ketika e = 0 (tumbukan tidak lenting sempurna).',
    ],
    variables: [
      { sym: 'p = mv', desc: 'Momentum linear benda berarah vektor (kg·m/s)' },
      { sym: 'e', desc: 'Koefisien restitusi kelentingan tumbukan (0 ≤ e ≤ 1)' },
      { sym: 'ΔE_k', desc: 'Energi kinetik yang terdisipasi selama tumbukan tak elastis (J)' },
    ],
    applications: [
      'Rekonstruksi kecepatan awal kecelakaan lalu lintas serta desain zona remuk bumper mobil (crumple zone).',
      'Analisis tembakan balistik dan turbin impuls air Pelton.',
    ],
    commonPitfall:
      'Lupa memberikan tanda kecepatan negatif untuk benda yang bergerak berlawanan arah sumbu acuan (ke kiri).',
    secondExample: {
      problem:
        'Gerbong kereta 10 ton bergerak 4 m/s menumbuk gerbong diam bermassa 15 ton lalu keduanya menggandeng bergerak bersama (e = 0). Hitung kecepatan bersama dan persentase energi kinetik yang hilang.',
      given: 'm₁ = 10.000 kg, v₁ = 4 m/s, m₂ = 15.000 kg, v₂ = 0 m/s, e = 0',
      steps: [
        'Kekekalan momentum: (10.000)(4) + 0 = (10.000 + 15.000) v′ ⇒ 40.000 = 25.000 v′ ⇒ v′ = 1,6 m/s.',
        'Energi kinetik awal: E_k,awal = ½(10.000)(4²) = 80.000 J.',
        'Energi kinetik akhir: E_k,akhir = ½(25.000)(1,6²) = 12.500 × 2,56 = 32.000 J.',
        'Persentase energi hilang = (80.000 − 32.000) / 80.000 × 100% = 60%.',
      ],
      answer: 'Kecepatan bersama kedua gerbong v′ = 1,6 m/s dengan 60% energi kinetik terdisipasi',
    },
  },
  'medan-listrik': {
    deepNotes: [
      'Medan listrik E adalah besaran vektor yang mengikuti prinsip superposisi vektor: di titik mana pun, E_total = E₁ + E₂. Garis-garis medan selalu keluar dari muatan positif dan berakhir pada muatan negatif.',
      'Potensial listrik V adalah besaran skalar yang sangat praktis menghitung usaha pemindahan muatan uji: W = q_uji · (V_A − V_B), dengan muatan negatif memberi kontribusi potensial V < 0.',
    ],
    variables: [
      { sym: 'k_e', desc: 'Konstanta Coulomb ≈ 8,988 × 10⁹ N·m²/C²' },
      { sym: 'E', desc: 'Kuat medan listrik per satuan muatan uji (N/C atau V/m)' },
      { sym: 'V', desc: 'Potensial listrik elektrostatik skalar (Volt = J/C)' },
    ],
    applications: [
      'Prinsip presipitator elektrostatik penangkap debu asap cerobong industri dan printer laser.',
      'Desain pelindung Faraday dan pengendali berkas elektron tabung osiloskop.',
    ],
    commonPitfall:
      'Memasukkan tanda negatif muatan q ke dalam rumus magnitudo skalar |E| padahal tanda muatan seharusnya dipakai untuk menentukan arah vektor medan.',
    secondExample: {
      problem:
        'Muatan q₁ = +4 µC berada di x = 0 dan muatan q₂ = −2 µC berada di x = 0,6 m. Hitung potensial listrik total V di titik tengah x = 0,3 m (k = 9×10⁹ N·m²/C²).',
      given: 'q₁ = +4×10⁻⁶ C, q₂ = −2×10⁻⁶ C, r₁ = r₂ = 0,3 m',
      steps: [
        'Hitung potensial oleh q₁: V₁ = k q₁ / r₁ = (9×10⁹)(4×10⁻⁶) / 0,3 = 120.000 V.',
        'Hitung potensial oleh q₂: V₂ = k q₂ / r₂ = (9×10⁹)(−2×10⁻⁶) / 0,3 = −60.000 V.',
        'Jumlahkan secara aljabar skalar: V_total = V₁ + V₂ = 120.000 − 60.000 = +60.000 V (60 kV).',
      ],
      answer: 'Potensial listrik total di titik tengah sebesar +60 kV (+60.000 V)',
    },
  },
  'gaya-lorentz': {
    deepNotes: [
      'Gaya magnetik F_B = q(v × B) selalu tegak lurus terhadap vektor kecepatan v, sehingga usaha oleh medan magnet murni selalu nol dan kelajuan partikel |v| tetap konstan—medan magnet hanya membelokkan arah gerak.',
      'Frekuensi sudut siklotron ω_c = |q|B/m tidak bergantung pada jari-jari lintasan maupun kelajuan non-relativistik partikel, menjadi dasar prinsip akselerator siklotron.',
    ],
    variables: [
      { sym: 'B', desc: 'Rapat fluks induksi magnetik (Tesla = Wb/m²)' },
      { sym: 'R', desc: 'Jari-jari kelengkungan lintasan siklotron (m)' },
      { sym: 'v', desc: 'Kecepatan partikel bermuatan tegak lurus B (m/s)' },
    ],
    applications: [
      'Spektrometer massa untuk memisahkan isotop kimia berdasarkan rasio massa terhadap muatan (m/q).',
      'Pengungkungan plasma fusi nuklir (tokamak) dan pemindaian MRI medis.',
    ],
    commonPitfall:
      'Lupa menggunakan kaidah tangan kanan berbalik arah untuk partikel bermuatan negatif seperti elektron.',
    secondExample: {
      problem:
        'Sebuah ion bermuatan +1e (q = 1,6×10⁻¹⁹ C) bergerak dengan kecepatan 4×10⁵ m/s tegak lurus medan magnet seragam B = 0,5 T sehingga menempuh lintasan melingkar berjari-jari R = 0,02 m. Tentukan massa ion m tersebut.',
      given: 'q = 1,6×10⁻¹⁹ C, v = 4×10⁵ m/s, B = 0,5 T, R = 0,02 m',
      steps: [
        'Dari persamaan siklotron R = m·v / (q·B), isolasi massa m = (q · B · R) / v.',
        'Substitusi nilai: m = (1,6×10⁻¹⁹ × 0,5 × 0,02) / (4×10⁵).',
        'm = (1,6×10⁻²¹) / (4×10⁵) = 4,0 × 10⁻²⁷ kg.',
      ],
      answer: 'Massa ion terukur dalam spektrometer adalah 4,0 × 10⁻²⁷ kg',
    },
  },
  'listrik-dinamis': {
    deepNotes: [
      'Hukum Arus Kirchhoff (KCL) merupakan konsekuensi kekekalan muatan listrik di setiap simpul, sedangkan Hukum Tegangan Kirchhoff (KVL) merupakan kekekalan energi sepanjang setiap lintasan loop tertutup.',
      'Ketika banyak peralatan listrik rumah tangga disambung paralel pada tegangan jala-jala tetap, penambahan cabang justru menurunkan hambatan total sehingga arus sumber dan disipasi daya meningkat.',
    ],
    variables: [
      { sym: 'V, I', desc: 'Beda potensial tegangan (Volt) dan kuat arus listrik (Ampere)' },
      { sym: 'R_ek', desc: 'Hambatan pengganti ekivalen jaringan resistor (Ohm, Ω)' },
      { sym: 'P', desc: 'Daya disipasi termal pada beban resistif (Watt)' },
    ],
    applications: [
      'Perencanaan distribusi instalasi listrik gedung paralel dan ukuran pengaman sekering MCB.',
      'Rangkaian pembagi tegangan (voltage divider) pada pembacaan sensor mikrokontroler.',
    ],
    commonPitfall:
      'Menjumlahkan hambatan paralel secara langsung atau lupa membalik hasil akhir 1/R_ek menjadi R_ek.',
    secondExample: {
      problem:
        'Dua resistor R₁ = 6 Ω dan R₂ = 12 Ω dirangkai paralel, lalu dihubungkan seri dengan R₃ = 8 Ω dan sumber baterai 24 V. Hitung arus total sumber dan daya yang terdisipasi pada R₃.',
      given: 'R₁ = 6 Ω, R₂ = 12 Ω, R₃ = 8 Ω, V_s = 24 V',
      steps: [
        'Hitung hambatan paralel R₁₂ = (6 × 12)/(6 + 12) = 72 / 18 = 4 Ω.',
        'Hambatan total rangkaian: R_tot = R₁₂ + R₃ = 4 + 8 = 12 Ω.',
        'Arus total sumber (yang juga melewati R₃): I_tot = V_s / R_tot = 24 / 12 = 2 A.',
        'Daya disipasi di R₃: P₃ = I_tot² · R₃ = 2² × 8 = 32 W.',
      ],
      answer: 'Arus total rangkaian sebesar 2 A dan daya pada resistor seri R₃ sebesar 32 W',
    },
  },
  'efek-doppler-gelombang': {
    deepNotes: [
      'Konvensi tanda mudah diingat: pengamat mendekat menambah frekuensi (+) di pembilang, sementara sumber mendekat juga mempertinggi frekuensi dengan memperkecil penyebut (−).',
      'Efek yang sama berlaku pada gelombang elektromagnetik (radar Doppler polisi/cuaca dan pergeseran merah galaksi dalam astrofisika) dengan pendekatan Δf/f ≈ v/c untuk kelajuan v ≪ c.',
    ],
    variables: [
      { sym: 'f₀, f′', desc: 'Frekuensi asli sumber dan frekuensi yang diterima pengamat (Hz)' },
      { sym: 'v_s, v_p', desc: 'Kelajuan sumber dan pengamat relatif terhadap medium udara (m/s)' },
      { sym: 'Mach', desc: 'Rasio kelajuan sumber terhadap kecepatan suara medium (v_s / v)' },
    ],
    applications: [
      'Radar Doppler cuaca untuk memantau kecepatan angin badai dan USG Doppler aliran darah medis.',
      'Desain pesawat supersonik untuk meminimalkan dampak gelombang kejut (sonic boom).',
    ],
    commonPitfall:
      'Tertukar arah tanda (+ atau −) pada v_s di penyebut ketika sumber bergerak menjauhi pengamat dibanding mendekati pengamat.',
    secondExample: {
      problem:
        'Sebuah mobil bergerak menjauhi pengamat diam dengan kelajuan v_s = 20 m/s sambil membunyikan klakson berfrekuensi f₀ = 720 Hz. Jika cepat rambat bunyi di udara v = 340 m/s, hitung frekuensi yang terdengar.',
      given: 'f₀ = 720 Hz, v = 340 m/s, v_p = 0, v_s = 20 m/s (menjauh ⇒ penyebut v + v_s)',
      steps: [
        'Terapkan rumus Doppler sumber menjauh: f′ = f₀ · v / (v + v_s).',
        'Substitusi nilai: f′ = 720 × 340 / (340 + 20) = 720 × (340 / 360).',
        'Sederhanakan 720/360 = 2, sehingga f′ = 2 × 340 = 680 Hz.',
      ],
      answer: 'Pengamat mendengar bunyi klakson dengan frekuensi 680 Hz',
    },
  },
  'gelombang-optik': {
    deepNotes: [
      'Pola interferensi celah ganda Young muncul karena beda fase antara kedua gelombang koheren yang bertemu di layar sejauh L. Pita terang orde ke-m muncul saat beda lintasan Δr = d sin θ = mλ.',
      'Dalam percobaan nyata, pola interferensi terang-gelap tajam selalu termodulasi oleh kurva selubung difraksi celah tunggal a, sehingga beberapa pita orde tinggi meredup hilang pada sudut θ di mana a sin θ = nλ.',
    ],
    variables: [
      { sym: 'λ', desc: 'Panjang gelombang cahaya monokromatik (nm atau m)' },
      { sym: 'd, a', desc: 'Jarak antar dua celah (d) dan lebar masing-masing celah (a)' },
      { sym: 'Δy', desc: 'Jarak antar pita terang berdekatan pada layar pengamat' },
    ],
    applications: [
      'Kalibrasi panjang presisi tinggi memakai interferometer laser Michelson dan detektor gelombang gravitasi LIGO.',
      'Spektroskopi kisi difraksi untuk mengidentifikasi spektrum unsur kimia.',
    ],
    commonPitfall:
      'Lupa menyamakan satuan panjang gelombang λ (nanometer, 10⁻⁹ m), jarak celah d (milimeter, 10⁻³ m), dan jarak layar L (meter).',
    secondExample: {
      problem:
        'Cahaya laser λ = 600 nm melewati celah ganda berjarak d = 0,3 mm menuju layar sejauh L = 1,5 m. Hitung jarak antar dua pita terang berdekatan Δy dan jarak pita terang ke-3 dari terang pusat.',
      given: 'λ = 600×10⁻⁹ m, d = 3×10⁻⁴ m, L = 1,5 m, m = 3',
      steps: [
        'Hitung jarak antar pita terang: Δy = (λ · L) / d = (600×10⁻⁹ × 1,5) / (3×10⁻⁴) = 9×10⁻⁷ / 3×10⁻⁴ = 3×10⁻³ m = 3,0 mm.',
        'Jarak pita terang ke-3 dari terang pusat: y₃ = m · Δy = 3 × 3,0 = 9,0 mm.',
      ],
      answer: 'Jarak antar pita terang Δy = 3,0 mm dan terang ke-3 berjarak 9,0 mm dari pusat',
    },
  },
  'hukum-snellius-lensa': {
    deepNotes: [
      'Saat cahaya memasuki medium lebih rapat (n₂ > n₁), kelajuannya melambat sehingga sinar berbelok mendekati garis normal dan panjang gelombangnya memendek (λ₂ = λ₁·n₁/n₂), namun frekuensinya tetap.',
      'Pada Pemantulan Internal Total (TIR), batas sudut kritis θ_c = arcsin(n₂/n₁) hanya mungkin tercapai jika n₁ > n₂; inilah mekanisme yang menjaga sinyal laser tetap terkurung di dalam inti serat optik.',
    ],
    variables: [
      { sym: 'n₁, n₂', desc: 'Indeks bias medium datang dan medium tujuan' },
      { sym: 'θ_c', desc: 'Sudut kritis minimum untuk terjadinya pemantulan total' },
      { sym: 'f, s, s′', desc: 'Jarak fokus lensa, jarak benda, dan jarak bayangan (cm/m)' },
    ],
    applications: [
      'Transmisi data internet berkecepatan tinggi melalui serat optik TIR.',
      'Perancangan lensa kamera, mikroskop, kacamata minus/plus, dan endoskopi medis.',
    ],
    commonPitfall:
      'Mengukur sudut datang θ₁ terhadap permukaan batas alih-alih terhadap garis normal permukaan.',
    secondExample: {
      problem:
        'Berkas cahaya merambat dari udara (n₁ = 1,00) ke dalam air (n₂ = 1,33) dengan sudut datang θ₁ = 53° (sin 53° = 0,80). Hitung sin sudut bias θ₂ serta cepat rambat cahaya di dalam air.',
      given: 'n₁ = 1,00, n₂ = 1,33, sin θ₁ = 0,80, c = 3,0×10⁸ m/s',
      steps: [
        'Terapkan Hukum Snellius: n₁ sin θ₁ = n₂ sin θ₂ ⇒ 1,00 × 0,80 = 1,33 sin θ₂.',
        'Hitung sin θ₂ = 0,80 / 1,33 ≈ 0,6015 (θ₂ ≈ 37,0°).',
        'Cepat rambat cahaya di air: v₂ = c / n₂ = 3,0×10⁸ / 1,33 ≈ 2,26 × 10⁸ m/s.',
      ],
      answer: 'Sudut bias θ₂ ≈ 37,0° (sin θ₂ = 0,60) dengan laju cahaya di air ≈ 2,26 × 10⁸ m/s',
    },
  },
  'efek-fotolistrik-kuantum': {
    deepNotes: [
      'Penemuan efek fotolistrik membuktikan energi cahaya datang dalam paket diskret (foton) sebesar E = hf. Menaikkan intensitas cahaya berfrekuensi di bawah ambang f₀ tetap gagal melepaskan satu elektron pun, walau disinari sangat lama.',
      'Jika energi foton melampaui fungsi kerja logam Φ, menaikkan intensitas memperbanyak jumlah foton sehingga arus fotoelektron meningkat, sedangkan energi kinetik maksimum tiap elektron hanya ditentukan oleh frekuensi cahaya dan fungsi kerja logam.',
    ],
    variables: [
      { sym: 'Φ', desc: 'Fungsi kerja energi minimum pelepas elektron dari logam (eV)' },
      { sym: 'K_maks', desc: 'Energi kinetik maksimum fotoelektron yang terpancar (eV)' },
      { sym: 'V_s', desc: 'Tegangan henti (stopping potential) penahan arus fotoelektron (V)' },
    ],
    applications: [
      'Sel surya fotovoltaik (solar panel), sensor otomatis fotodioda, dan tabung pengganda foton (PMT).',
      'Spektroskopi fotoelektron sinar-X (XPS) untuk menganalisis komposisi permukaan material.',
    ],
    commonPitfall:
      'Mengira menaikkan intensitas/kecerahan lampu akan memperbesar energi kinetik maksimum elektron K_maks; sebenarnya intensitas hanya menambah jumlah arus elektron.',
    secondExample: {
      problem:
        'Permukaan katoda logam memiliki fungsi kerja Φ = 2,20 eV disinari cahaya berpanjang gelombang λ = 400 nm (hc = 1.240 eV·nm). Hitung energi kinetik maksimum elektron dan besar tegangan henti V_s.',
      given: 'Φ = 2,20 eV, λ = 400 nm, hc = 1.240 eV·nm',
      steps: [
        'Hitung energi satu foton: E = hc / λ = 1.240 / 400 = 3,10 eV.',
        'Hitung energi kinetik maksimum elektron: K_maks = E − Φ = 3,10 − 2,20 = 0,90 eV.',
        'Karena K_maks = e · V_s, diperoleh tegangan henti V_s = 0,90 Volt.',
      ],
      answer: 'Energi kinetik maksimum K_maks = 0,90 eV dengan tegangan henti V_s = 0,90 V',
    },
  },
  'titrasi-asam-basa': {
    deepNotes: [
      'Pada titik setengah ekuivalen titrasi asam lemah oleh basa kuat (V_basa = ½ V_ek), konsentrasi asam tersisa tepat sama dengan basa konjugasinya ([HA] = [A⁻]), sehingga pH larutan tepat sama dengan pKa asam lemah tersebut.',
      'Bentuk kurva pH sangat berbeda antara asam kuat (mulai di pH sangat rendah dengan lonjakan curam melalui pH = 7) dan asam lemah (memiliki daerah datar penyangga/buffer lalu berpusat ekuivalen di pH > 7 karena hidrolisis garam basa).',
    ],
    variables: [
      { sym: 'M₁, V₁', desc: 'Molaritas (M) dan volume (mL) larutan analit dalam labu' },
      { sym: 'pKa', desc: '−log(Ka) konstanta kekuatan asam lemah' },
      { sym: 'V_ek', desc: 'Volume titran basa tepat saat mol H⁺ = mol OH⁻' },
    ],
    applications: [
      'Penentuan kadar asam asetat cuka industri, kualitas keasaman air limbah, dan analisis farmasi.',
      'Pengaturan sistem penyangga (buffer) darah dan media kultur bioproses.',
    ],
    commonPitfall:
      'Menganggap titik ekuivalen titrasi asam lemah + basa kuat selalu berada di pH 7,0 (sebenarnya pH > 7 akibat sifat basa garam konjugasinya).',
    secondExample: {
      problem:
        'Sebanyak 25 mL larutan asam asetat CH₃COOH (pKa = 4,76) dititrasi dengan NaOH 0,10 M dan mencapai titik ekuivalen tepat pada penambahan 20 mL NaOH. Hitung konsentrasi awal CH₃COOH dan pH saat penambahan tepat 10 mL NaOH.',
      given: 'V_asam = 25 mL, M_basa = 0,10 M, V_ek = 20 mL, pKa = 4,76',
      steps: [
        'Stoikiometri di titik ekuivalen: M_asam × 25 = 0,10 × 20 ⇒ M_asam = 2,0 / 25 = 0,080 M.',
        'Volume 10 mL adalah tepat setengah titik ekuivalen (10 = ½ × 20), sehingga terbentuk larutan penyangga dengan [A⁻] = [HA].',
        'Menurut Henderson–Hasselbalch: pH = pKa + log(1) = 4,76 + 0 = 4,76.',
      ],
      answer: 'Konsentrasi awal asam asetat 0,080 M dan pH pada setengah ekuivalen adalah 4,76',
    },
  },
  'kinetika-reaksi': {
    deepNotes: [
      'Orde reaksi tidak dapat ditebak langsung dari koefisien persamaan stoikiometri keseluruhan, melainkan ditentukan secara eksperimental melalui grafik kelinieran: ln[A] vs t (orde 1) atau 1/[A] vs t (orde 2).',
      'Persamaan Arrhenius dalam bentuk linear ln k = ln A − (Ea/R)(1/T) memungkinkan penentuan energi aktivasi reaksi Ea dari gradien kurva terhadap 1/T.',
    ],
    variables: [
      { sym: 'k', desc: 'Konstanta laju reaksi yang bergantung kuat pada suhu' },
      { sym: 'E_a', desc: 'Energi aktivasi penghalang minimum agar tumbukan berhasil (J/mol)' },
      { sym: 't₁/₂', desc: 'Waktu paruh agar konsentrasi reaktan turun menjadi ½[A]₀' },
    ],
    applications: [
      'Penentuan umur simpan (shelf-life) obat-obatan dan bahan makanan berdasarkan suhu penyimpanan.',
      'Optimasi suhu operasi reaktor katalitik di kilang petrokimia.',
    ],
    commonPitfall:
      'Memakai satuan R = 8,314 J/(mol·K) sementara nilai Ea masih dalam kJ/mol tanpa dikalikan 1.000.',
    secondExample: {
      problem:
        'Suatu reaksi orde satu memiliki waktu paruh t₁/₂ = 20 menit pada suhu konstan. Hitung konstanta laju k (menit⁻¹) dan sisa persentase konsentrasi reaktan setelah 60 menit.',
      given: 'Orde 1, t₁/₂ = 20 menit, t = 60 menit',
      steps: [
        'Hitung konstanta laju orde 1: k = ln(2) / t₁/₂ ≈ 0,6931 / 20 ≈ 0,03466 menit⁻¹.',
        'Karena 60 menit = 3 kali waktu paruh (60 / 20 = 3), sisa fraksi = (½)³ = 1/8 = 0,125.',
        'Atau lewat rumus eksponensial: e^(−0,03466 × 60) = 0,125 = 12,5%.',
      ],
      answer: 'Konstanta laju k ≈ 0,0347 menit⁻¹ dengan sisa reaktan 12,5% setelah 60 menit',
    },
  },
  'kesetimbangan-kimia': {
    deepNotes: [
      'Pada keadaan setimbang dinamis, reaksi maju dan reaksi balik tetap berlangsung dengan laju yang persis sama sehingga komposisi makroskopik gas tidak lagi berubah.',
      'Nilai konstanta kesetimbangan Kₚ atau Kc hanya berubah jika suhu T diubah (mengikuti persamaan Van’t Hoff); perubahan tekanan atau penambahan pereaksi menggeser kuosien reaksi Q namun nilai tetapan K tetap konstan.',
    ],
    variables: [
      { sym: 'Kₚ, Kc', desc: 'Tetapan kesetimbangan berdasarkan tekanan parsial / molaritas' },
      { sym: 'ΔH°', desc: 'Entalpi standar reaksi (negatif = eksotermis, positif = endotermis)' },
      { sym: 'Q', desc: 'Kuosien reaksi sesaat pembanding arah pergeseran terhadap K' },
    ],
    applications: [
      'Optimasi sintesis amonia Haber–Bosch (pupuk) dan pembuatan asam sulfat Proses Kontak.',
      'Pengaturan tekanan CO₂ dalam produksi minuman berkarbonasi.',
    ],
    commonPitfall:
      'Memasukkan fase padat murni (s) atau cairan murni (l) ke dalam ungkapan Kₚ atau Kc—hanya gas (g) dan larutan (aq) yang dimasukkan.',
    secondExample: {
      problem:
        'Untuk reaksi gas N₂O₄(g) ⇌ 2NO₂(g) dalam wadah tertutup pada suhu tetap, tekanan kesetimbangan adalah P(N₂O₄) = 0,40 atm dan P(NO₂) = 0,60 atm. Hitung nilai Kₚ dan prediksikan arah pergeseran bila tekanan total tiba-tiba dinaikkan.',
      given: 'P(N₂O₄) = 0,40 atm, P(NO₂) = 0,60 atm, Δn_gas = 2 − 1 = +1',
      steps: [
        'Tulis ungkapan Kₚ = P(NO₂)² / P(N₂O₄) = (0,60)² / 0,40.',
        'Hitung: Kₚ = 0,36 / 0,40 = 0,90.',
        'Sesuai Prinsip Le Chatelier, menaikkan tekanan menggeser kesetimbangan ke arah jumlah mol gas lebih kecil (ke kiri, membentuk lebih banyak N₂O₄).',
      ],
      answer: 'Nilai Kₚ = 0,90; kenaikan tekanan menggeser reaksi ke kiri membentuk N₂O₄',
    },
  },
  'elektrokimia-nernst': {
    deepNotes: [
      'Sel Galvani menghasilkan energi listrik secara spontan (E_sel > 0, ΔG° < 0) dengan elektron mengalir dari Anoda (oksidasi) menuju Katoda (reduksi). Sebaliknya, Sel Elektrolisis membutuhkan sumber tegangan luar untuk menggerakkan reaksi tak spontan.',
      'Pada suhu standar 298 K, persamaan Nernst disederhanakan memakai faktor 0,0592/n · log Q yang menunjukkan potensial baterai menurun secara logaritmik saat reaktan habis dan Q membesar.',
    ],
    variables: [
      { sym: 'E°_sel', desc: 'Potensial standar sel = E°_katoda − E°_anoda (Volt)' },
      { sym: 'n', desc: 'Jumlah mol elektron yang ditransfer per mol reaksi' },
      { sym: 'F', desc: 'Konstanta Faraday = 96.485 Coulomb per mol elektron' },
    ],
    applications: [
      'Pelapisan logam anti-korosi (electroplating krom/emas) dan pemurnian tembaga industri.',
      'Desain sel baterai Lithium-Ion dan sel bahan bakar hidrogen (Fuel Cell).',
    ],
    commonPitfall:
      'Mengalikan nilai E° standar setengah-reaksi saat menyetarakan koefisien elektron; potensial elektroda E° adalah sifat intensif yang tidak pernah dikalikan.',
    secondExample: {
      problem:
        'Hitung potensial standar E°_sel dan energi bebas Gibbs standar ΔG° = −n F E°_sel untuk sel Zn|Zn²⁺||Ag⁺|Ag jika diketahui E°(Zn²⁺/Zn) = −0,76 V dan E°(Ag⁺/Ag) = +0,80 V (F = 96.500 C/mol).',
      given: 'E°_anoda(Zn) = −0,76 V, E°_katoda(Ag) = +0,80 V, n = 2 mol e⁻ (reaksi Zn + 2Ag⁺ → Zn²⁺ + 2Ag)',
      steps: [
        'Hitung E°_sel = E°_katoda − E°_anoda = +0,80 − (−0,76) = +1,56 V (jangan kalikan E°(Ag) dengan 2!).',
        'Hitung ΔG° = −n · F · E°_sel = −2 × 96.500 × 1,56 = −301.080 J/mol.',
        'Konversi ke kJ/mol: ΔG° = −301,08 kJ/mol (negatif ⇒ reaksi spontan).',
      ],
      answer: 'E°_sel = +1,56 V dan ΔG° = −301,08 kJ/mol',
    },
  },
  'termokimia-entalpi': {
    deepNotes: [
      'Entalpi adalah fungsi keadaan: menurut Hukum Hess, total perubahan entalpi reaksi hanya bergantung pada keadaan awal reaktan dan akhir produk, tidak bergantung pada jumlah maupun rute tahap reaksi perantara.',
      'Kalorimeter bom beroperasi pada volume konstan (mengukur ΔU), sedangkan kalorimeter gelas kopi bekerja pada tekanan atmosfer konstan sehingga q_reaksi = −q_larutan secara langsung mengukur ΔH.',
    ],
    variables: [
      { sym: 'ΔH', desc: 'Perubahan entalpi reaksi (< 0 eksotermis, > 0 endotermis)' },
      { sym: 'c', desc: 'Kalor jenis larutan (air standar ≈ 4,184 J/(g·°C))' },
      { sym: 'E_a', desc: 'Energi aktivasi penghalang reaksi yang dapat diturunkan katalis' },
    ],
    applications: [
      'Pengukuran nilai kalor pembakaran bahan bakar pesawat, batubara, dan nilai gizi makanan.',
      'Perencanaan sistem pendinginan reaktor kimia eksotermis agar tidak terjadi thermal runaway.',
    ],
    commonPitfall:
      'Lupa membalik tanda kalor saat berpindah dari kalor yang diserap air (+q_air) ke entalpi yang dilepas oleh reaksi kimia (q_reaksi = −q_air).',
    secondExample: {
      problem:
        'Hitung perubahan entalpi pembakaran standar CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l) jika diketahui ΔH°_f: CH₄ = −75 kJ/mol, CO₂ = −393,5 kJ/mol, dan H₂O(l) = −285,8 kJ/mol.',
      given: 'ΔH°_f(O₂) = 0 (unsur bebas)',
      steps: [
        'Hitung total ΔH°_f produk: 1(−393,5) + 2(−285,8) = −393,5 − 571,6 = −965,1 kJ/mol.',
        'Hitung total ΔH°_f reaktan: 1(−75) + 2(0) = −75,0 kJ/mol.',
        'Kurangkan produk terhadap reaktan: ΔH°_rxn = −965,1 − (−75,0) = −890,1 kJ/mol.',
      ],
      answer: 'Entalpi pembakaran standar metana ΔH°_rxn = −890,1 kJ/mol (eksotermis)',
    },
  },
  'kelarutan-ksp': {
    deepNotes: [
      'Tetapan hasil kali kelarutan K_sp hanya bergantung pada suhu dan jenis garam, sedangkan kelarutan molar s dapat menurun drastis akibat Efek Ion Senama saat larutan sudah mengandung salah satu ion penyusunnya.',
      'Membandingkan Q_sp dan K_sp adalah metode kuantitatif baku di analisis air dan hidrometalurgi untuk mengendapkan ion logam berharga atau logam berat beracun secara selektif.',
    ],
    variables: [
      { sym: 'K_sp', desc: 'Tetapan hasil kali ion kesetimbangan jenuh larutan garam' },
      { sym: 's', desc: 'Kelarutan molar garam maksimum yang dapat melarut (mol/L)' },
      { sym: 'Q_sp', desc: 'Hasil kali konsentrasi ion sesaat sebelum kesetimbangan tercapai' },
    ],
    applications: [
      'Pengolahan air limbah untuk mengendapkan logam berat seperti Pb²⁺ dan Hg²⁺ menjadi garam tak larut.',
      'Pemahaman pembentukan batu ginjal (kalsium oksalat) dan kerak mineral CaCO₃ pada pipa ketel uap.',
    ],
    commonPitfall:
      'Lupa memangkatkan koefisien stoikiometri ion pada garam 1:2 (seperti PbI₂ ⇒ K_sp = [Pb²⁺][I⁻]² = (s)(2s)² = 4s³, bukan 2s³).',
    secondExample: {
      problem:
        'Garam CaF₂ (1:2) memiliki K_sp = 4,0 × 10⁻¹¹ pada 25 °C. Hitung kelarutan molar s CaF₂ dalam air murni, lalu tentukan kelarutan barunya s′ di dalam larutan NaF 0,10 M (ion senama F⁻).',
      given: 'K_sp(CaF₂) = 4,0×10⁻¹¹, [F⁻]_awal = 0,10 M',
      steps: [
        'Dalam air murni: CaF₂ ⇌ Ca²⁺ + 2F⁻ ⇒ K_sp = s(2s)² = 4s³ = 4,0×10⁻¹¹ ⇒ s³ = 10⁻¹¹ ⇒ s ≈ 2,15 × 10⁻⁴ M.',
        'Dalam NaF 0,10 M: karena [F⁻] ≈ 0,10 + 2s′ ≈ 0,10 M, maka K_sp ≈ s′ · (0,10)² = 0,01 s′.',
        'Diperoleh s′ = (4,0×10⁻¹¹) / 0,01 = 4,0 × 10⁻⁹ M (turun sekitar 50.000 kali lipat!).',
      ],
      answer: 'Kelarutan di air murni s ≈ 2,15×10⁻⁴ M, turun drastis menjadi s′ = 4,0×10⁻⁹ M di NaF 0,10 M',
    },
  },
};
