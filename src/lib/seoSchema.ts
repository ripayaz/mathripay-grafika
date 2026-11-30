import type { TopicEnrichment } from '../data/topicEnrichments.ts';
import type { TopicExample } from '../data/topicExamples.ts';
import type { TopicMeta } from '../data/topics.ts';

export interface QuizQuestionSchemaInput {
  id: string;
  topic: string;
  difficulty: 'dasar' | 'menengah' | 'tantangan';
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export function buildQuizJsonLd(params: {
  name: string;
  description: string;
  subjectName: string;
  subjectCategory?: string;
  canonicalUrl: string;
  questions: QuizQuestionSchemaInput[];
}): Record<string, unknown> {
  const { name, description, subjectName, subjectCategory, canonicalUrl, questions } = params;

  const alignments: Record<string, unknown>[] = [
    {
      '@type': 'AlignmentObject',
      alignmentType: 'educationalLevel',
      targetName: 'SMA & Universitas',
    },
  ];
  if (subjectCategory) {
    alignments.unshift({
      '@type': 'AlignmentObject',
      alignmentType: 'educationalSubject',
      targetName: subjectCategory,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    '@id': `${canonicalUrl}#quiz`,
    name,
    description,
    url: canonicalUrl,
    inLanguage: 'id',
    isAccessibleForFree: true,
    about: {
      '@type': 'Thing',
      name: subjectName,
    },
    educationalAlignment: alignments,
    hasPart: questions.map((q) => ({
      '@type': 'Question',
      eduQuestionType: 'Multiple choice',
      learningResourceType: 'Practice problem',
      name: q.question,
      text: q.question,
      typicalAgeRange: '15-22',
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.options[q.answer] ?? q.options[0] ?? '',
        answerExplanation: {
          '@type': 'Comment',
          text: q.explanation,
        },
      },
      suggestedAnswer: q.options
        .filter((_, optIdx) => optIdx !== q.answer)
        .map((opt) => ({
          '@type': 'Answer',
          text: opt,
        })),
    })),
  };
}

function buildHowToJsonLd(params: {
  id: string;
  name: string;
  example: TopicExample;
  topicTitle: string;
  formula: string;
  canonicalUrl: string;
  anchorFragment: string;
}): Record<string, unknown> {
  const { id, name, example, topicTitle, formula, canonicalUrl, anchorFragment } = params;
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': id,
    name,
    description: `${example.problem} (Diketahui: ${example.given}. Jawaban: ${example.answer})`,
    inLanguage: 'id',
    totalTime: 'PT5M',
    tool: [
      {
        '@type': 'HowToTool',
        name: `Simulasi Interaktif ${topicTitle}`,
      },
    ],
    supply: [
      {
        '@type': 'HowToSupply',
        name: `Rumus Utama: ${formula}`,
      },
    ],
    step: example.steps.map((stepText, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: `Langkah ${idx + 1}`,
      text: stepText,
      url: `${canonicalUrl}#${anchorFragment}`,
    })),
  };
}

export function buildTopicRichSchemas(params: {
  topic: TopicMeta;
  enrichment?: TopicEnrichment;
  example?: TopicExample;
  questions?: QuizQuestionSchemaInput[];
  baseUrl: string;
  totalTopics: number;
}): Record<string, unknown>[] {
  const { topic, enrichment, example, questions = [], baseUrl, totalTopics } = params;
  const canonical = `${baseUrl}/materi/${topic.id}`;
  const hasQuestions = questions.length > 0;
  const hasSecondExample = Boolean(enrichment?.secondExample);

  const hasPartRefs: Record<string, unknown>[] = [
    { '@id': `${canonical}#simulation` },
  ];
  if (example) {
    hasPartRefs.push({ '@id': `${canonical}#howto-contoh-1` });
  }
  if (hasSecondExample) {
    hasPartRefs.push({ '@id': `${canonical}#howto-contoh-2` });
  }
  if (hasQuestions) {
    hasPartRefs.push({ '@id': `${canonical}#quiz` });
  }

  const teachesList = [
    topic.short,
    `Rumus utama: ${topic.formula}`,
    ...(enrichment?.applications.slice(0, 3) || []),
  ].filter(Boolean);

  const learningResourceSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': `${canonical}#learning-resource`,
    name: `${topic.title} — Simulasi Interaktif & Pembahasan`,
    headline: `${topic.title} (${topic.cat})`,
    description: `${topic.short} ${topic.body[0] || ''}`.trim(),
    url: canonical,
    inLanguage: 'id',
    educationalLevel: ['SMA', 'Universitas Dasar', 'Rekayasa Teknik'],
    learningResourceType: ['Interactive Simulation', 'Worked Example', 'Practice Problem'],
    educationalUse: ['instruction', 'practice', 'self-assessment'],
    interactivityType: 'active',
    isAccessibleForFree: true,
    teaches: teachesList,
    assesses: [topic.title, topic.cat],
    about: {
      '@type': 'DefinedTerm',
      name: topic.title,
      description: topic.short,
      inDefinedTermSet: topic.cat,
    },
    educationalAlignment: {
      '@type': 'AlignmentObject',
      alignmentType: 'educationalSubject',
      targetName: topic.cat,
    },
    author: {
      '@type': 'Person',
      name: 'Ahmad Rifai',
      jobTitle: 'Mechanical Engineer',
    },
    publisher: {
      '@type': 'Organization',
      name: 'mathripay.grafika',
      url: `${baseUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/pwa-512x512.png`,
      },
    },
    image: `${baseUrl}/pwa-512x512.png`,
    keywords: [
      topic.title,
      topic.cat,
      topic.formula,
      'simulasi interaktif',
      'contoh soal',
      'latihan soal',
      'mathripay.grafika',
    ].join(', '),
    isPartOf: {
      '@type': 'Course',
      '@id': `${baseUrl}/materi#course`,
      name: `Kurikulum ${totalTopics} Laboratorium Simulasi mathripay.grafika`,
    },
    hasPart: hasPartRefs,
  };

  const simulationAppSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${canonical}#simulation`,
    name: `Simulasi Interaktif: ${topic.title}`,
    applicationCategory: 'EducationalApplication',
    applicationSubCategory: topic.cat,
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. HTML5 Canvas & WebGL',
    url: canonical,
    inLanguage: 'id',
    description: `${topic.short} Eksperimen interaktif: ${topic.tip}`,
    featureList: [
      `Persamaan utama: ${topic.formula}`,
      ...(enrichment?.variables.map((v) => `${v.sym}: ${v.desc}`) || []),
    ],
    screenshot: `${baseUrl}/pwa-512x512.png`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock',
    },
  };

  const schemas: Record<string, unknown>[] = [learningResourceSchema, simulationAppSchema];

  if (example) {
    schemas.push(
      buildHowToJsonLd({
        id: `${canonical}#howto-contoh-1`,
        name: `Cara Menyelesaikan Soal ${topic.title}`,
        example,
        topicTitle: topic.title,
        formula: topic.formula,
        canonicalUrl: canonical,
        anchorFragment: 'contoh-1',
      })
    );
  }

  if (enrichment?.secondExample) {
    schemas.push(
      buildHowToJsonLd({
        id: `${canonical}#howto-contoh-2`,
        name: `Studi Kasus Terapan: ${topic.title}`,
        example: enrichment.secondExample,
        topicTitle: topic.title,
        formula: topic.formula,
        canonicalUrl: canonical,
        anchorFragment: 'contoh-2',
      })
    );
  }

  if (hasQuestions) {
    schemas.push(
      buildQuizJsonLd({
        name: `Latihan Soal & Pembahasan: ${topic.title}`,
        description: `Uji pemahaman ${topic.title} (${topic.cat}) dengan ${questions.length} soal pilihan ganda bertingkat beserta pembahasan langkah demi langkah.`,
        subjectName: topic.title,
        subjectCategory: topic.cat,
        canonicalUrl: canonical,
        questions,
      })
    );
  }

  const faqEntities: Record<string, unknown>[] = [
    {
      '@type': 'Question',
      name: `Apa rumus utama dan konsep dasar ${topic.title}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${topic.short} Rumus utama: ${topic.formula}. ${topic.body[0] || ''}`.trim(),
      },
    },
    {
      '@type': 'Question',
      name: `Bagaimana cara bereksperimen pada simulasi ${topic.title}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: topic.tip,
      },
    },
  ];

  if (enrichment?.commonPitfall) {
    faqEntities.push({
      '@type': 'Question',
      name: `Apa kesalahan umum yang perlu dihindari pada materi ${topic.title}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: enrichment.commonPitfall,
      },
    });
  }

  if (enrichment && enrichment.applications.length > 0) {
    faqEntities.push({
      '@type': 'Question',
      name: `Apa saja penerapan nyata ${topic.title} di sains dan industri?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: enrichment.applications.join(' '),
      },
    });
  }

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    mainEntity: faqEntities,
  });

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Materi', item: `${baseUrl}/materi` },
      { '@type': 'ListItem', position: 3, name: topic.title, item: canonical },
    ],
  });

  return schemas;
}
