import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  GraduationCap,
  Lightbulb,
  NotebookPen,
  Save,
  Variable,
} from 'lucide-react';
import { CATS, TOPICS, byId } from '../data/topics';
import { TOPIC_ENRICHMENTS } from '../data/topicEnrichments';
import { TOPIC_EXAMPLES, type TopicExample } from '../data/topicExamples';
import { useAuth } from '../lib/auth';
import { mastery, useProgress } from '../lib/progress';
import { buildTopicRichSchemas } from '../lib/seoSchema';
import { LABS } from '../topics';
import { CuratedAdSlot, CuratedRecommendations } from '../components/CuratedRecommendations';

interface TopicPreviewQuestion {
  id: string;
  topic: string;
  difficulty: 'dasar' | 'menengah' | 'tantangan';
  question: string;
  options: string[];
}

function applyJsonLdToHead(pathKey: string, schemas: Record<string, unknown>[], title: string, description: string, canonical: string) {
  if (typeof document === 'undefined') return;
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  let linkCanon = document.querySelector('link[rel="canonical"]');
  if (!linkCanon) {
    linkCanon = document.createElement('link');
    linkCanon.setAttribute('rel', 'canonical');
    document.head.appendChild(linkCanon);
  }
  linkCanon.setAttribute('href', canonical);

  document.querySelectorAll('script[type="application/ld+json"][data-seo-route="true"]').forEach((el) => el.remove());
  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-route', 'true');
    script.setAttribute('data-seo-path', pathKey);
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

function WorkedExampleBlock({
  example,
  badgeLabel,
}: {
  example: TopicExample;
  badgeLabel: string;
}) {
  return (
    <div className="min-w-0 space-y-4 border-t border-[var(--border)] pt-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="studio-kicker">{badgeLabel}</div>
        <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
          {example.steps.length} langkah
        </span>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Soal Terapan
        </div>
        <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--ink)] break-words">
          {example.problem}
        </p>
        <div className="rounded-lg bg-[var(--bg)] px-3.5 py-2.5 font-mono text-xs text-[var(--muted)] break-words tabular-nums">
          <span className="font-semibold text-[var(--ink)]">Diketahui: </span>
          {example.given}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Penyelesaian
        </div>
        <ol className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {example.steps.map((step, sIdx) => (
            <li
              key={sIdx}
              className="flex items-start gap-3 py-3 text-sm leading-relaxed text-[var(--ink)]"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)] tabular-nums">
                {sIdx + 1}
              </span>
              <span className="min-w-0 flex-1 break-words tabular-nums">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-lg bg-[var(--success)]/10 px-4 py-3 text-sm break-words tabular-nums">
        <span className="font-semibold text-[var(--success)]">Kesimpulan / Jawaban Akhir: </span>
        <span className="font-mono font-semibold text-[var(--ink)]">{example.answer}</span>
      </div>
    </div>
  );
}

function Sidebar({ active }: { active: string }) {
  const st = useProgress();
  return (
    <aside
      data-testid="topic-sidebar"
      className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto pr-3 lg:block"
    >
      {CATS.map((cat) => (
        <div key={cat} className="mb-6">
          <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            {cat}
          </div>
          <div className="space-y-0.5">
            {TOPICS.filter((t) => t.cat === cat).map((t) => {
              const isActive = t.id === active;
              const isMastered = mastery(st, t.id) >= 100;
              return (
                <Link
                  key={t.id}
                  to={`/materi/${t.id}`}
                  data-testid={`sidebar-topic-${t.id}`}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="truncate">{t.title}</span>
                  {isMastered && <CheckCircle2 size={14} className="shrink-0 text-[var(--success)]" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </aside>
  );
}

export default function TopicPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const st = useProgress();
  const { notes, saveTopicNote, user } = useAuth();
  const topic = byId[id];
  const { visit } = st;
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [exampleTab, setExampleTab] = useState<'semua' | 'contoh1' | 'contoh2'>('semua');
  const [previewQuestions, setPreviewQuestions] = useState<TopicPreviewQuestion[]>([]);

  useEffect(() => {
    if (topic) {
      visit(topic.id);
      setNoteDraft(notes[topic.id] || '');
      setNoteSaved(false);
      setExampleTab('semua');
    }
  }, [topic, visit, notes]);

  useEffect(() => {
    if (!topic) return;
    let cancelled = false;
    const topicPath = `/materi/${topic.id}`;
    const baseUrl = window.location.origin;

    const existingSsr = document.querySelector(`script[type="application/ld+json"][data-seo-path="${topicPath}"]`);
    if (!existingSsr) {
      const syncSchemas = buildTopicRichSchemas({
        topic,
        enrichment: TOPIC_ENRICHMENTS[topic.id],
        example: TOPIC_EXAMPLES[topic.id],
        baseUrl,
        totalTopics: TOPICS.length,
      });
      applyJsonLdToHead(
        topicPath,
        syncSchemas,
        `${topic.title} (${topic.cat}) — mathripay.grafika`,
        `${topic.title}: ${topic.short} Rumus utama ${topic.formula}. Simulasi interaktif dan pembahasan di mathripay.grafika.`,
        `${baseUrl}${topicPath}`
      );

      fetch(`/api/seo/topic/${encodeURIComponent(topic.id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data || !Array.isArray(data.jsonLd)) return;
          applyJsonLdToHead(topicPath, data.jsonLd, data.title, data.description, data.canonical);
        })
        .catch(() => {});
    }

    fetch(`/api/questions?topic=${encodeURIComponent(topic.id)}&limit=10`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) {
          setPreviewQuestions(rows);
        }
      })
      .catch(() => {
        if (!cancelled) setPreviewQuestions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [topic]);

  if (!topic) {
    return <Navigate to="/materi" replace />;
  }

  const LabComponent = LABS[topic.id];
  const example = TOPIC_EXAMPLES[topic.id];
  const enrichment = TOPIC_ENRICHMENTS[topic.id];
  const idx = TOPICS.indexOf(topic);
  const prev = idx > 0 ? TOPICS[idx - 1] : null;
  const next = idx < TOPICS.length - 1 ? TOPICS[idx + 1] : null;
  const pct = mastery(st, topic.id);

  return (
    <div className="min-w-0 grid gap-8 sm:gap-10 py-6 sm:py-9 lg:grid-cols-[240px_1fr]">
      <Sidebar active={topic.id} />

      <div className="min-w-0 space-y-8">
        {/* Mobile/iPhone Topic Switcher */}
        <div className="lg:hidden">
          <label htmlFor="mobile-topic-select" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
            Pindah Topik Laboratorium
          </label>
          <select
            id="mobile-topic-select"
            value={topic.id}
            onChange={(e) => navigate(`/materi/${e.target.value}`)}
            className="min-h-[44px] w-full max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          >
            {CATS.map((cat) => (
              <optgroup key={cat} label={cat}>
                {TOPICS.filter((t) => t.cat === cat).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <Link to="/materi" className="hover:text-[var(--ink)]">
                Kurikulum
              </Link>
              <span aria-hidden="true">/</span>
              <span>{topic.cat}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Penguasaan {pct}%</span>
              {enrichment && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">2 Contoh Terapan</span>
                </>
              )}
            </div>
            <h1 className="balance mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
              {topic.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--muted)]">{topic.short}</p>
          </div>

          <Link
            to={`/latihan?topic=${topic.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <GraduationCap size={15} />
            Latih Topik Ini
          </Link>
        </div>

        {/* Interactive Lab Stage */}
        {LabComponent && (
          <React.Suspense
            fallback={
              <div className="h-80 w-full animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]" />
            }
          >
            <LabComponent />
          </React.Suspense>
        )}

        {/* Concept Notes, Variables, Applications & Exploration Tip */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 space-y-6">
            <div className="studio-panel p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2 studio-kicker">
                  <Compass size={14} />
                  Konsep Inti &amp; Penjelasan Mendalam
                </div>
                <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                  {topic.body.length + (enrichment?.deepNotes.length || 0)} paragraf
                </span>
              </div>
              <div className="space-y-3.5 text-sm leading-relaxed text-[var(--ink)] sm:text-base">
                {topic.body.map((paragraph, i) => (
                  <p key={`base-${i}`} className="break-words">
                    {paragraph}
                  </p>
                ))}
                {enrichment?.deepNotes.map((paragraph, i) => (
                  <p key={`deep-${i}`} className="break-words text-[var(--muted)]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {enrichment && (
              <div className="studio-panel p-4 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 studio-kicker border-b border-[var(--border)] pb-3">
                  <Briefcase size={14} />
                  Penerapan Nyata di Sains &amp; Teknik
                </div>
                <ul className="divide-y divide-[var(--border)] text-sm leading-relaxed text-[var(--ink)]">
                  {enrichment.applications.map((app, aIdx) => (
                    <li
                      key={aIdx}
                      className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
                    >
                      <span className="font-mono text-xs font-bold text-[var(--accent)] tabular-nums pt-0.5 shrink-0">
                        {String(aIdx + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1 break-words">{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <div className="studio-panel p-4 sm:p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Rumus Utama
              </div>
              <div className="mt-2 font-mono text-xs sm:text-sm font-semibold text-[var(--ink)] break-words tabular-nums">
                {topic.formula}
              </div>
            </div>

            {enrichment && enrichment.variables.length > 0 && (
              <div className="studio-panel p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 studio-kicker">
                  <Variable size={14} />
                  Rincian Variabel &amp; Satuan SI
                </div>
                <dl className="divide-y divide-[var(--border)] text-xs sm:text-sm">
                  {enrichment.variables.map((v, vIdx) => (
                    <div key={vIdx} className="flex items-baseline gap-3 py-2 first:pt-0 last:pb-0">
                      <dt className="min-w-[4.25rem] shrink-0 font-mono font-semibold text-[var(--accent)] tabular-nums">
                        {v.sym}
                      </dt>
                      <dd className="min-w-0 flex-1 break-words text-[var(--muted)] leading-relaxed">
                        {v.desc}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="studio-panel p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--warning)]">
                <Lightbulb size={14} />
                Tantangan Eksplorasi
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] break-words">{topic.tip}</p>
            </div>

            {enrichment?.commonPitfall && (
              <div className="studio-panel p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--danger)]">
                  <AlertTriangle size={14} />
                  Perhatian &amp; Kesalahan Umum
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] break-words">
                  {enrichment.commonPitfall}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Worked Examples Section */}
        {example && (
          <section
            data-testid="topic-worked-example"
            className="studio-panel min-w-0 p-4 sm:p-6 space-y-5"
          >
            <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 studio-kicker">
                  <BookOpenCheck size={15} />
                  Contoh Soal &amp; Pembahasan Langkah demi Langkah
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {topic.cat} · Pilih tampilan contoh soal dasar maupun studi kasus terapan
                </p>
              </div>

              {enrichment?.secondExample && (
                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1 self-start sm:self-auto">
                  {(
                    [
                      { id: 'semua', label: 'Semua (2)' },
                      { id: 'contoh1', label: 'Contoh 1: Konsep' },
                      { id: 'contoh2', label: 'Contoh 2: Terapan' },
                    ] as const
                  ).map((tab) => {
                    const active = exampleTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setExampleTab(tab.id)}
                        className={`touch-target-pill min-h-[38px] whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-5">
              {(exampleTab === 'semua' || exampleTab === 'contoh1') && (
                <WorkedExampleBlock
                  example={example}
                  badgeLabel="Contoh 1 · Penerapan Konsep Dasar"
                />
              )}
              {enrichment?.secondExample && (exampleTab === 'semua' || exampleTab === 'contoh2') && (
                <WorkedExampleBlock
                  example={enrichment.secondExample}
                  badgeLabel="Contoh 2 · Studi Kasus Lanjutan / Teknik"
                />
              )}
            </div>
          </section>
        )}

        {/* Practice Question Preview aligned with Quiz Schema */}
        {previewQuestions.length > 0 && (
          <section
            data-testid="topic-quiz-preview"
            className="studio-panel min-w-0 p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
              <div>
                <div className="flex items-center gap-2 studio-kicker">
                  <GraduationCap size={15} />
                  Pratinjau Soal Latihan ({previewQuestions.length} Soal)
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Uji penguasaan {topic.title} pada mode kuis interaktif lengkap dengan koreksi &amp; pembahasan.
                </p>
              </div>
              <Link
                to={`/latihan?topic=${topic.id}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap"
              >
                Kerjakan Kuis Interaktif
                <ArrowRight size={13} />
              </Link>
            </div>
            <ol className="divide-y divide-[var(--border)]">
              {previewQuestions.map((q, qIdx) => (
                <li
                  key={q.id}
                  className="py-4 first:pt-1 last:pb-0 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[var(--accent)]">
                      Soal {qIdx + 1} · {q.difficulty}
                    </span>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-[var(--ink)] break-words">{q.question}</p>
                  <ul className="grid min-w-0 gap-1.5 sm:grid-cols-2 text-xs text-[var(--muted)]">
                    {q.options.map((opt, optIdx) => (
                      <li
                        key={optIdx}
                        className="min-w-0 rounded-md bg-[var(--bg)] px-3 py-2 break-words"
                      >
                        <span className="font-mono font-semibold text-[var(--ink)] mr-1.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Personal Topic Study Notes */}
        <section className="studio-panel p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 studio-kicker">
              <NotebookPen size={14} />
              Catatan Pribadi ({topic.title})
            </div>
            <span className="text-xs text-[var(--muted)]">
              {user ? `Tersimpan di akun ${user.name}` : 'Tersimpan lokal · Masuk untuk sinkronisasi'}
            </span>
          </div>
          <textarea
            rows={3}
            data-testid="topic-personal-note"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Tulis catatan konsep, rumus penting, atau hasil pengamatan eksperimen Anda di sini..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              data-testid="btn-save-topic-note"
              onClick={() => {
                saveTopicNote(topic.id, noteDraft);
                setNoteSaved(true);
                setTimeout(() => setNoteSaved(false), 2000);
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
            >
              {noteSaved ? <Check size={14} /> : <Save size={14} />}
              {noteSaved ? 'Catatan Tersimpan' : 'Simpan Catatan'}
            </button>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6">
          {prev ? (
            <Link
              to={`/materi/${prev.id}`}
              className="min-w-0 max-w-full min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
            >
              <ArrowLeft size={15} className="shrink-0" />
              <span className="min-w-0 truncate">{prev.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {next && (
            <Link
              to={`/materi/${next.id}`}
              className="min-w-0 max-w-full min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
            >
              <span className="min-w-0 truncate">{next.title}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          )}
        </div>

        <div className="space-y-6 border-t border-[var(--border)] pt-6">
          <CuratedRecommendations compact discipline={topic.cat} />
          <CuratedAdSlot placement={`topic-${topic.id}`} />
        </div>
      </div>
    </div>
  );
}
