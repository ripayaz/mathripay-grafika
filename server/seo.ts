import { FORMULA_GROUPS } from '../src/data/formulas.ts';
import { CATS, TOPICS, byId } from '../src/data/topics.ts';
import { TOPIC_ENRICHMENTS } from '../src/data/topicEnrichments.ts';
import { TOPIC_EXAMPLES, type TopicExample } from '../src/data/topicExamples.ts';
import { buildQuizJsonLd, buildTopicRichSchemas } from '../src/lib/seoSchema.ts';
import { QUESTIONS } from './questions.ts';

interface RouteSeo {
  title: string;
  description: string;
  robots: string;
  heading: string;
  lead: string;
  extraHtml: string;
  jsonLd: Record<string, unknown>[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderWorkedExampleHtml(example: TopicExample, headingTitle: string, idAttr: string): string {
  return `<section id="${escapeHtml(idAttr)}" style="margin-top:1.25rem;padding:1rem;border:1px solid var(--border,#e2e8f0);border-radius:10px;">
    <h2 style="margin:0 0 0.5rem 0;font-size:1.1rem;color:var(--ink,#0f172a);">${escapeHtml(headingTitle)}</h2>
    <p><strong>${escapeHtml(example.problem)}</strong></p>
    <p style="color:var(--muted,#475569);"><strong>Diketahui:</strong> ${escapeHtml(example.given)}</p>
    <ol style="line-height:1.65;padding-left:1.25rem;">${example.steps
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join('')}</ol>
    <p><strong>Jawaban:</strong> ${escapeHtml(example.answer)}</p>
  </section>`;
}

function renderQuizListHtml(
  questions: typeof QUESTIONS,
  headingTitle: string
): string {
  if (!questions.length) return '';
  const itemsHtml = questions
    .map(
      (q, qIdx) => `<li style="margin:0.85rem 0;">
        <p style="margin:0 0 0.35rem 0;"><strong>${qIdx + 1}. ${escapeHtml(q.question)}</strong> <span style="color:var(--accent,#0284c7);font-size:0.85rem;">(${escapeHtml(q.difficulty)})</span></p>
        <ul style="margin:0.25rem 0;padding-left:1.25rem;">${q.options
          .map(
            (opt, oIdx) =>
              `<li>${escapeHtml(opt)}${oIdx === q.answer ? ' <strong>(Jawaban Benar)</strong>' : ''}</li>`
          )
          .join('')}</ul>
        <p style="margin:0.35rem 0 0 0;color:var(--muted,#475569);font-size:0.9rem;"><strong>Pembahasan:</strong> ${escapeHtml(q.explanation)}</p>
      </li>`
    )
    .join('');

  return `<section style="margin-top:1.5rem;">
    <h2 style="font-size:1.15rem;margin-bottom:0.5rem;">${escapeHtml(headingTitle)}</h2>
    <ol style="list-style:none;padding-left:0;line-height:1.6;">${itemsHtml}</ol>
  </section>`;
}

function buildNavHtml(): string {
  return `<header style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid var(--border,#e2e8f0);">
    <a href="/" style="display:inline-flex;align-items:center;gap:0.6rem;color:var(--ink,#0f172a);font-weight:800;font-size:1.1rem;text-decoration:none;">
      <img src="/favicon-48x48.png" alt="Logo mathripay.grafika" width="28" height="28" style="width:28px;height:28px;border-radius:6px;" />
      <span>mathripay<span style="color:var(--accent,#0284c7);">.grafika</span></span>
    </a>
    <nav aria-label="Navigasi utama" style="display:flex;gap:1.25rem;flex-wrap:wrap;font-size:0.9rem;">
      <a href="/materi" style="color:var(--muted,#475569);text-decoration:none;">Materi (${TOPICS.length} Lab)</a>
      <a href="/plotter" style="color:var(--muted,#475569);text-decoration:none;">Plotter Grafik</a>
      <a href="/kalkulator" style="color:var(--muted,#475569);text-decoration:none;">Kalkulator &amp; Teknik</a>
      <a href="/latihan" style="color:var(--muted,#475569);text-decoration:none;">Latihan Soal</a>
      <a href="/rumus" style="color:var(--muted,#475569);text-decoration:none;">Lembar Rumus</a>
      <a href="/metodologi" style="color:var(--muted,#475569);text-decoration:none;">Metodologi</a>
      <a href="/layanan" style="color:var(--accent,#0284c7);font-weight:600;text-decoration:none;">Layanan Pro</a>
    </nav>
  </header>`;
}

function buildFooterHtml(): string {
  return `<footer style="margin-top:2.5rem;padding-top:1.25rem;border-top:1px solid var(--border,#e2e8f0);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;font-size:0.85rem;color:var(--muted,#475569);">
    <div style="display:flex;align-items:center;gap:0.75rem;">
      <img src="/assets/aistudio/IMG-20261114-WA0080_db34213e.jpg" alt="Ahmad Rifai — Mechanical Engineer" width="48" height="48" style="width:48px;height:48px;border-radius:8px;object-fit:cover;object-position:top;" />
      <div>
        <div style="color:var(--ink,#0f172a);font-weight:700;">Ahmad Rifai</div>
        <div style="color:var(--accent,#0284c7);font-size:0.78rem;">Mechanical Engineer</div>
      </div>
    </div>
    <div>&copy; ${new Date().getFullYear()} mathripay.grafika &middot; All Rights Reserved.</div>
  </footer>`;
}

function buildBreadcrumb(baseUrl: string, crumbs: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.name,
      item: c.path === '/' ? `${baseUrl}/` : `${baseUrl}${c.path}`,
    })),
  };
}

export function buildRouteSeo(rawPathname: string, baseUrl: string): RouteSeo {
  const pathname = rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  const canonical = `${baseUrl}${pathname}`;

  const orgJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${baseUrl}/#organization`,
    name: 'mathripay.grafika',
    alternateName: ['mathripay', 'Studio Simulasi mathripay.grafika'],
    url: `${baseUrl}/`,
    description:
      `Platform simulasi sains, matematika, kalkulus 3D, fisika, kimia, dan rekayasa teknik interaktif dengan ${TOPICS.length} laboratorium virtual dan ${QUESTIONS.length} bank soal SI.`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/pwa-512x512.png`,
      width: 512,
      height: 512,
    },
    image: `${baseUrl}/pwa-512x512.png`,
    founder: {
      '@type': 'Person',
      name: 'Ahmad Rifai',
      jobTitle: 'Mechanical Engineer',
    },
  };

  const siteJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: 'mathripay.grafika',
    alternateName: ['mathripay', 'mathripay.grafika Studio', 'Studio Simulasi Matematika, Sains & Teknik'],
    url: `${baseUrl}/`,
    inLanguage: 'id',
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/materi?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const appJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${canonical}#webapp`,
    name: 'mathripay.grafika',
    alternateName: 'Simulasi Matematika, Fisika & Teknik Interaktif',
    url: canonical,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    inLanguage: 'id',
    keywords:
      'simulasi matematika, simulasi fisika, simulasi teknik, laboratorium virtual matematika, kalkulus 3D, mekanika teknik, teknik mesin, teknik sipil, teknik elektro, teknik kimia',
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    screenshot: `${baseUrl}/pwa-512x512.png`,
    description:
      `Platform simulasi matematika, simulasi fisika, kalkulus 3D, kimia, dan teknik interaktif dengan ${TOPICS.length} laboratorium virtual, plotter grafik & ${QUESTIONS.length} soal SI.`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IDR',
    },
  };

  if (pathname.startsWith('/kelola-studio-rifai')) {
    return {
      title: 'Akses Terbatas — mathripay.grafika',
      description: 'Area privat pengelola studio.',
      robots: 'noindex, nofollow, noarchive',
      heading: 'Akses Terbatas',
      lead: 'Memverifikasi izin akses...',
      extraHtml: '',
      jsonLd: [],
    };
  }

  if (pathname === '/materi') {
    const topicLinks = TOPICS.map(
      (t) =>
        `<li style="margin:0.4rem 0;"><a href="/materi/${escapeHtml(t.id)}" style="color:var(--accent,#0284c7);">${escapeHtml(
          t.title
        )}</a> — ${escapeHtml(t.short)} (<code>${escapeHtml(t.formula)}</code>)</li>`
    ).join('');

    return {
      title: `${TOPICS.length} Laboratorium Simulasi Fisika, Matematika & Teknik — mathripay.grafika`,
      description:
        `Jelajahi ${TOPICS.length} laboratorium simulasi interaktif: Kalkulus 3D, Fisika Mekanika, Optik & Kuantum, Matematika, Kimia, dan Rekayasa Teknik.`,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: `${TOPICS.length} Laboratorium Simulasi Fisika, Matematika & Teknik`,
      lead: 'Pilih disiplin Fisika, Kalkulus, Aljabar, Geometri, Kimia, atau Rekayasa Teknik untuk bereksperimen secara real-time.',
      extraHtml: `<ul style="line-height:1.6;padding-left:1.25rem;">${topicLinks}</ul>`,
      jsonLd: [
        siteJsonLd,
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          '@id': `${baseUrl}/materi#course`,
          name: `Studio Simulasi Fisika, Matematika & Teknik — ${TOPICS.length} Lab Interaktif`,
          description:
            `Kurikulum ${TOPICS.length} simulasi interaktif Matematika, Fisika, Kimia, Teknik Mesin, Teknik Sipil, Teknik Industri, dan Teknik Elektro lengkap dengan ${QUESTIONS.length} soal latihan.`,
          provider: {
            '@type': 'Organization',
            name: 'mathripay.grafika',
            url: `${baseUrl}/`,
          },
          about: CATS,
          educationalLevel: ['SMA', 'Universitas Dasar', 'Rekayasa Teknik'],
          inLanguage: 'id',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            category: 'Free',
            price: '0',
            priceCurrency: 'IDR',
          },
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'online',
            inLanguage: 'id',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Daftar ${TOPICS.length} Topik Simulasi Interaktif`,
          numberOfItems: TOPICS.length,
          itemListElement: TOPICS.map((t, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${t.title} (${t.cat})`,
            url: `${baseUrl}/materi/${t.id}`,
          })),
        },
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Materi & Simulasi', path: '/materi' },
        ]),
      ],
    };
  }

  if (pathname.startsWith('/materi/')) {
    const id = pathname.slice('/materi/'.length);
    const topic = byId[id];
    if (topic) {
      const enrich = TOPIC_ENRICHMENTS[id];
      const ex1 = TOPIC_EXAMPLES[id];
      const topicQuestions = QUESTIONS.filter((q) => q.topic === id);
      const allBody = [...topic.body, ...(enrich?.deepNotes || [])];
      const bodyHtml = allBody.map((p) => `<p style="margin:0.75rem 0;line-height:1.7;">${escapeHtml(p)}</p>`).join('');

      const varsHtml =
        enrich && enrich.variables.length > 0
          ? `<section style="margin-top:1.25rem;"><h2 style="font-size:1.1rem;">Variabel &amp; Satuan SI</h2><ul style="line-height:1.6;padding-left:1.25rem;">${enrich.variables
              .map((v) => `<li><code>${escapeHtml(v.sym)}</code> — ${escapeHtml(v.desc)}</li>`)
              .join('')}</ul></section>`
          : '';

      const appsHtml =
        enrich && enrich.applications.length > 0
          ? `<section style="margin-top:1.25rem;"><h2 style="font-size:1.1rem;">Penerapan Nyata di Sains &amp; Industri</h2><ul style="line-height:1.6;padding-left:1.25rem;">${enrich.applications
              .map((a) => `<li>${escapeHtml(a)}</li>`)
              .join('')}</ul></section>`
          : '';

      const pitfallHtml = enrich?.commonPitfall
        ? `<p style="color:var(--danger,#dc2626);margin-top:0.75rem;"><strong>Kesalahan Umum yang Perlu Dihindari:</strong> ${escapeHtml(enrich.commonPitfall)}</p>`
        : '';

      const ex1Html = ex1 ? renderWorkedExampleHtml(ex1, 'Contoh 1: Penerapan Konsep Dasar', 'contoh-1') : '';
      const ex2Html = enrich?.secondExample
        ? renderWorkedExampleHtml(enrich.secondExample, 'Contoh 2: Studi Kasus Lanjutan / Teknik', 'contoh-2')
        : '';
      const quizHtml = renderQuizListHtml(
        topicQuestions,
        `Latihan Soal ${topic.title} (${topicQuestions.length} Soal)`
      );

      const richSchemas = buildTopicRichSchemas({
        topic,
        enrichment: enrich,
        example: ex1,
        questions: topicQuestions,
        baseUrl,
        totalTopics: TOPICS.length,
      });

      return {
        title: `${topic.title} (${topic.cat}) — mathripay.grafika`,
        description: `${topic.title}: ${topic.short} Rumus utama ${topic.formula}. Simulasi grafik interaktif, 2 contoh penyelesaian, dan ${topicQuestions.length} soal latihan di mathripay.grafika.`,
        robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
        heading: `${topic.title} — ${topic.cat}`,
        lead: topic.short,
        extraHtml: `<p style="font-family:monospace;color:var(--accent,#0284c7);margin:0.75rem 0;"><strong>Rumus Utama:</strong> ${escapeHtml(
          topic.formula
        )}</p>${bodyHtml}${varsHtml}${appsHtml}<p style="color:var(--muted,#475569);"><strong>Tips Eksperimen Simulasi:</strong> ${escapeHtml(
          topic.tip
        )}</p>${pitfallHtml}${ex1Html}${ex2Html}${quizHtml}`,
        jsonLd: [siteJsonLd, ...richSchemas],
      };
    }
  }

  if (pathname === '/plotter') {
    return {
      title: 'Plotter Grafik Matematika Online — mathripay.grafika',
      description:
        'Plot hingga 4 kurva fungsi f(x), hitung akar, titik potong, turunan pertama, dan integral tentu secara real-time di browser.',
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Plotter Multi-Fungsi Interaktif',
      lead: 'Gambar grafik fungsi matematika f(x) dengan parameter animasi t, deteksi akar, titik potong, turunan, integral tentu, serta ekspor PNG.',
      extraHtml: '',
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Plotter Grafik', path: '/plotter' },
        ]),
      ],
    };
  }

  if (pathname === '/latihan') {
    const sampleTopics = [
      'maksmin',
      'diferensiasi-implisit',
      'stoikiometri-pereaksi-pembatas',
      'analisis-gravimetri',
      'hukum-newton',
      'termodinamika',
      'lingkaran-mohr',
      'pompa-sentrifugal-hq',
      'hidrologi-saluran-manning',
      'perencanaan-agregat-mrp',
      'daya-ac-faktor-daya',
      'distilasi-mccabe-thiele',
    ];
    const featuredQuestions = sampleTopics
      .map((tid) => QUESTIONS.find((q) => q.topic === tid))
      .filter((q): q is (typeof QUESTIONS)[number] => Boolean(q));

    return {
      title: 'Bank Soal & Latihan Sains & Teknik — mathripay.grafika',
      description:
        `Latih pemahaman Fisika, Matematika, Kalkulus, Kimia & Teknik dengan ${QUESTIONS.length} soal terkurasi dan pembahasan langkah demi langkah.`,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Latihan Soal & Pembahasan',
      lead: `Uji penguasaan konsep melalui ${QUESTIONS.length} soal pilihan ganda bertingkat lengkap dengan umpan balik dan pembahasan detail.`,
      extraHtml: renderQuizListHtml(featuredQuestions, 'Contoh Soal Unggulan Lintas Disiplin'),
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        buildQuizJsonLd({
          name: `Bank ${QUESTIONS.length} Soal Sains, Matematika & Teknik — mathripay.grafika`,
          description: `Kumpulan ${QUESTIONS.length} soal latihan pilihan ganda bertingkat (Dasar, Menengah, Tantangan) lintas Fisika, Kimia, Kalkulus, dan Rekayasa Teknik.`,
          subjectName: 'Matematika, Fisika, Kimia & Rekayasa Teknik',
          canonicalUrl: canonical,
          questions: featuredQuestions,
        }),
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Latihan Soal', path: '/latihan' },
        ]),
      ],
    };
  }

  if (pathname === '/rumus') {
    const formulaTerms = FORMULA_GROUPS.map((g) => ({
      '@type': 'DefinedTerm',
      name: g.title,
      description: `${g.summary} (${g.rows.map((r) => `${r[0]}: ${r[1]}`).slice(0, 3).join('; ')})`,
      inDefinedTermSet: g.domain,
      url: `${baseUrl}/rumus#${g.anchorId}`,
    }));

    return {
      title: 'Lembar Rumus Matematika, Fisika, Kimia & Teknik — mathripay.grafika',
      description:
        'Kumpulan rumus cepat Aljabar, Kalkulus, Fisika, Kimia, Teknik Mesin, Teknik Sipil, Teknik Elektro & Kontrol PID siap salin.',
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Lembar Rumus Sains & Teknik',
      lead: 'Referensi cepat rumus inti Matematika, Fisika, Kimia, dan Rekayasa Teknik untuk belajar maupun praktik profesional.',
      extraHtml: `<ul style="line-height:1.65;padding-left:1.25rem;">${FORMULA_GROUPS.map(
        (g) =>
          `<li style="margin:0.4rem 0;"><strong>${escapeHtml(g.title)}</strong> (${escapeHtml(g.domain)}) — ${escapeHtml(g.summary)}</li>`
      ).join('')}</ul>`,
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        {
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          '@id': `${canonical}#defined-terms`,
          name: 'Kompendium Rumus Matematika, Fisika, Kimia & Teknik SI',
          description: `Kumpulan ${FORMULA_GROUPS.length} kelompok persamaan baku SI lintas sains dan teknik.`,
          inLanguage: 'id',
          hasDefinedTerm: formulaTerms,
        },
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Lembar Rumus', path: '/rumus' },
        ]),
      ],
    };
  }

  if (pathname === '/kalkulator') {
    return {
      title: 'Kalkulator Ilmiah, Solver & Konverter Teknik — mathripay.grafika',
      description:
        'Hitung ekspresi matematika, turunan & integral numerik, selesaikan kuadrat dan SPLDV, serta konverter satuan teknik dan tabel sifat material.',
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Kalkulator Ilmiah, Solver & Konverter Teknik',
      lead: 'Evaluasi ekspresi ilmiah, selesaikan persamaan kuadrat dan sistem linear 2×2, serta konversi satuan tekanan, energi, daya & gaya.',
      extraHtml: '',
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Kalkulator Teknik', path: '/kalkulator' },
        ]),
      ],
    };
  }

  if (pathname === '/masuk' || pathname === '/daftar' || pathname === '/akun') {
    const labelMap: Record<string, string> = {
      '/daftar': 'Daftar Akun — mathripay.grafika',
      '/masuk': 'Masuk Akun — mathripay.grafika',
      '/akun': 'Pengaturan Akun & Simpanan — mathripay.grafika',
    };
    return {
      title: labelMap[pathname] || 'Akun — mathripay.grafika',
      description:
        'Masuk, daftar, atau kelola akun mathripay.grafika untuk menyimpan progres belajar, XP, rumus favorit, catatan lab, dan grafik Plotter Anda.',
      robots: 'noindex, follow',
      heading:
        pathname === '/daftar'
          ? 'Buat Akun Belajar'
          : pathname === '/akun'
            ? 'Pengaturan Akun & Simpanan'
            : 'Masuk ke Akun Anda',
      lead: `Sinkronkan progres ${TOPICS.length} lab simulasi, XP, rumus favorit, dan persamaan Plotter tersimpan di seluruh perangkat.`,
      extraHtml: '',
      jsonLd: [siteJsonLd],
    };
  }

  if (pathname === '/progres') {
    return {
      title: 'Progres Belajar & Penguasaan — mathripay.grafika',
      description: `Pantau kemajuan penguasaan ${TOPICS.length} lab simulasi Fisika, Matematika & Teknik, XP, dan akurasi latihan soal Anda.`,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Progres Belajar',
      lead: `Ringkasan ${TOPICS.length} laboratorium simulasi yang sudah dipelajari dan pencapaian latihan soal.`,
      extraHtml: '',
      jsonLd: [siteJsonLd, appJsonLd],
    };
  }

  if (pathname === '/metodologi') {
    return {
      title: 'Metodologi Numerik, Standar Rekayasa & Disclaimer — mathripay.grafika',
      description:
        'Dokumentasi algoritma numerik (Gauss pivoting, Jacobi Eigen, RK4, Newton–Raphson), rujukan standar ASME, SNI, IEC, ISO, disclaimer rekayasa, dan changelog platform.',
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Metodologi Numerik, Standar Rekayasa & Disclaimer',
      lead: 'Transparansi metode numerik, batas akurasi, sumber data material (ASM Handbook & MatWeb), penafian penggunaan edukatif, dan riwayat versi.',
      extraHtml: '',
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Metodologi & Disclaimer', path: '/metodologi' },
        ]),
      ],
    };
  }

  if (pathname === '/layanan') {
    return {
      title: 'Paket Pro, Template Excel Rekayasa & Pembayaran — mathripay.grafika',
      description:
        'Upgrade ke Insinyur Pro, pesan bundel 12 template Excel berstandar ASME/SNI/IEC, E-Book studi kasus, serta akses rekomendasi alat & referensi teknik terkurasi.',
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      heading: 'Paket Pro, Template Teknik & Gerbang Pembayaran',
      lead: 'Ekspor laporan PDF berkop proyek, bundel template Excel desain rekayasa, serta rekomendasi perangkat teknik terkurasi dengan pembayaran QRIS, VA & E-Wallet.',
      extraHtml: '',
      jsonLd: [
        siteJsonLd,
        appJsonLd,
        buildBreadcrumb(baseUrl, [
          { name: 'Beranda', path: '/' },
          { name: 'Layanan & Pro', path: '/layanan' },
        ]),
      ],
    };
  }

  const balancedFeaturedIds = [
    'analisis-balok',
    'lingkaran-mohr',
    'poros-torsi',
    'pompa-sentrifugal-hq',
    'tekanan-tanah',
    'rembesan-aliran-tanah',
    'motor-induksi-torsi-slip',
    'siklus-carnot-rankine',
    'kurva-sn-fatik',
    'distilasi-mccabe-thiele',
    'maksmin',
    'diferensiasi-implisit',
    'turunan',
    'integral',
    'hukum-newton',
    'termodinamika',
    'stoikiometri-pereaksi-pembatas',
    'analisis-gravimetri',
    'perencanaan-agregat-mrp',
    'deret-fourier-harmonik',
  ];
  const featuredList = balancedFeaturedIds
    .map((id) => byId[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const featuredTopics = (featuredList.length ? featuredList : TOPICS.slice(-20))
    .map(
      (t) =>
        `<li style="margin:0.35rem 0;"><a href="/materi/${escapeHtml(t.id)}" style="color:var(--accent,#0284c7);">${escapeHtml(
          t.title
        )}</a> (${escapeHtml(t.cat)}) — ${escapeHtml(t.short)}</li>`
    )
    .join('');

  const homeNavigationSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${baseUrl}/#sitelinks`,
    name: 'Fitur Utama mathripay.grafika',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: `Kurikulum ${TOPICS.length} Lab Simulasi Interaktif`,
        description: 'Simulasi real-time Matematika, Fisika, Kimia, Mekanika Teknik, Mesin, Sipil, Industri, dan Elektro.',
        url: `${baseUrl}/materi`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'Plotter Grafik Multi-Fungsi & Kalkulus',
        description: 'Plot hingga 4 kurva f(x), deteksi akar, titik potong, turunan, dan integral tentu dengan ekspor PNG.',
        url: `${baseUrl}/plotter`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Kalkulator Ilmiah, Solver Matriks & Desain Teknik',
        description: 'Solver matriks n×n, ODE RK4, analisis balok SFD/BMD, dan modul perancangan berstandar ASME/SNI/IEC.',
        url: `${baseUrl}/kalkulator`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: `Bank ${QUESTIONS.length} Soal Latihan & Pembahasan`,
        description: 'Latihan soal pilihan ganda bertingkat dengan koreksi otomatis dan pembahasan langkah demi langkah.',
        url: `${baseUrl}/latihan`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'Kompendium Rumus & Konstanta SI',
        description: 'Referensi cepat persamaan Fisika, Kimia, Matematika, dan Rekayasa Teknik lengkap dengan satuan SI.',
        url: `${baseUrl}/rumus`,
      },
    ],
  };

  const homeFaqSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${baseUrl}/#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Apa itu mathripay.grafika?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `mathripay.grafika adalah platform studio simulasi sains, matematika, dan rekayasa teknik interaktif yang dirancang oleh Ahmad Rifai (Mechanical Engineer), menyediakan ${TOPICS.length} laboratorium simulasi visual, ${TOPICS.length * 2} studi kasus terapan, plotter kalkulus multi-fungsi, kalkulator teknik, dan ${QUESTIONS.length} bank soal SI.`,
        },
      },
      {
        '@type': 'Question',
        name: 'Bidang apa saja yang tersedia di mathripay.grafika?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Bidang yang tersedia mencakup Matematika SMA hingga Kuliah (Aljabar, Kalkulus 3D, Geometri, Data & Peluang), Fisika, Kimia, Mekanika Teknik, Teknik Mesin, Teknik Sipil, Teknik Industri, Teknik Elektro, dan Teknik Kimia & Sistem.',
        },
      },
      {
        '@type': 'Question',
        name: 'Apakah simulasi dan soal latihan di mathripay.grafika dapat diakses gratis?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Ya, seluruh ${TOPICS.length} laboratorium simulasi inti, plotter grafik, lembar rumus SI, dan ${QUESTIONS.length} bank soal dapat digunakan gratis oleh pelajar, mahasiswa, dan pengajar.`,
        },
      },
    ],
  };

  return {
    title: 'Simulasi Matematika, Fisika & Teknik — mathripay.grafika',
    description:
      `Web simulasi matematika, simulasi fisika, kalkulus 3D, kimia & simulasi teknik interaktif. ${TOPICS.length} lab virtual, plotter grafik & ${QUESTIONS.length} soal SI gratis.`,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    heading: 'Simulasi Matematika, Fisika & Teknik Interaktif',
    lead: `Web simulasi matematika, simulasi fisika, kalkulus 3D, kimia, dan simulasi teknik oleh Ahmad Rifai (Mechanical Engineer)—jelajahi ${TOPICS.length} laboratorium simulasi interaktif, ${TOPICS.length * 2} studi kasus terstruktur, plotter grafik multi-fungsi, kalkulator teknik berstandar SI/ASME/SNI, serta ${QUESTIONS.length} latihan soal.`,
    extraHtml: `<section style="margin-top:1.25rem;">
      <h2 style="font-size:1.15rem;margin-bottom:0.5rem;">Kategori Simulasi Utama</h2>
      <ul style="line-height:1.6;padding-left:1.25rem;">
        <li><a href="/materi" style="color:var(--accent,#0284c7);">Simulasi Matematika &amp; Kalkulus Interaktif</a> — Aljabar, trigonometri, turunan, integral, matriks &amp; persamaan diferensial</li>
        <li><a href="/materi" style="color:var(--accent,#0284c7);">Simulasi Fisika Online</a> — Mekanika Newton, gelombang, optik, termodinamika, listrik &amp; fisika modern</li>
        <li><a href="/materi" style="color:var(--accent,#0284c7);">Simulasi Rekayasa &amp; Teknik</a> — Mekanika teknik, teknik mesin, teknik sipil, teknik elektro, teknik industri &amp; teknik kimia</li>
      </ul>
    </section>
    <section style="margin-top:1.5rem;">
      <h2 style="font-size:1.15rem;margin-bottom:0.5rem;">Topik Laboratorium Simulasi Matematika, Fisika &amp; Teknik</h2>
      <ul style="line-height:1.6;padding-left:1.25rem;">${featuredTopics}</ul>
    </section>`,
    jsonLd: [siteJsonLd, orgJsonLd, appJsonLd, homeNavigationSchema, homeFaqSchema],
  };
}

export function injectSeoHtml(
  rawHtml: string,
  rawPathname: string,
  baseUrl: string,
  googleVerificationToken?: string
): string {
  const pathname = rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}${pathname}`;
  const seo = buildRouteSeo(pathname, baseUrl);
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(canonicalUrl);
  const safePathAttr = escapeHtml(pathname);

  const jsonLdScripts = seo.jsonLd
    .map(
      (schema) =>
        `<script type="application/ld+json" data-seo-route="true" data-seo-path="${safePathAttr}">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n    ');

  const rawTokens: string[] = [];
  const rawInput = googleVerificationToken || '';
  const strippedRemainder = rawInput
    .replace(/<meta\b[^>]*>/gi, (tag) => {
      const contentMatch = /content\s*=\s*["']([^"']+)["']/i.exec(tag);
      if (contentMatch?.[1]?.trim()) {
        rawTokens.push(contentMatch[1].trim());
      }
      return ' ';
    })
    .replace(/content\s*=\s*["']([^"']+)["']/gi, (_m, val: string) => {
      if (val?.trim()) rawTokens.push(val.trim());
      return ' ';
    });
  for (const part of strippedRemainder.split(/[\s,]+/)) {
    const clean = part.trim();
    if (clean && !clean.includes('=') && !clean.includes('<') && !clean.includes('>')) {
      rawTokens.push(clean);
    }
  }
  const uniqueVerificationTokens = Array.from(new Set(rawTokens));
  const verificationTag = uniqueVerificationTokens
    .map((t) => `\n    <meta name="google-site-verification" content="${escapeHtml(t)}" />`)
    .join('');

  const dynamicHeadTags = `<link rel="canonical" href="${safeCanonical}" />
    <meta property="og:url" content="${safeCanonical}" />${verificationTag}
    ${jsonLdScripts}`;

  let html = rawHtml
    .replace(/\s*<meta\s+name="google-site-verification"\s+content="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${escapeHtml(seo.robots)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(`${baseUrl}/pwa-512x512.png`)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(`${baseUrl}/pwa-512x512.png`)}" />`
    )
    .replace(/\s*<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<\/head>/i, `    ${dynamicHeadTags}\n  </head>`);

  const rootShell = `<div id="root"><!--SEO_ROOT_START--><main style="max-width:72rem;margin:0 auto;padding:2.5rem 1.25rem;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;color:var(--ink,#0f172a);">
    ${buildNavHtml()}
    <h1 style="font-size:2rem;line-height:1.2;margin:0 0 0.75rem 0;color:var(--ink,#0f172a);">${escapeHtml(seo.heading)}</h1>
    <p style="color:var(--muted,#475569);line-height:1.65;max-width:46rem;">${escapeHtml(seo.lead)}</p>
    ${seo.extraHtml}
    ${buildFooterHtml()}
  </main><!--SEO_ROOT_END--></div>`;

  if (html.includes('<!--SEO_ROOT_START-->')) {
    html = html.replace(/<div id="root"><!--SEO_ROOT_START-->[\s\S]*?<!--SEO_ROOT_END--><\/div>/, rootShell);
  } else {
    html = html.replace('<div id="root"></div>', rootShell);
  }
  return html;
}
