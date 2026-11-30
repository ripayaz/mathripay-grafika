import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Flame, Loader2, Play, RotateCcw, Search, Trophy, XCircle } from 'lucide-react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';
import { TOPICS, byId } from '../data/topics';
import { useProgress } from '../lib/progress';

interface LeaderboardRow {
  displayName: string;
  role: string;
  xp: number;
  visitedCount: number;
  streakCount: number;
}

interface PublicQuestion {
  id: string;
  topic: string;
  difficulty: 'dasar' | 'menengah' | 'tantangan';
  question: string;
  options: string[];
}

interface CheckResult {
  correct: boolean;
  answer: number;
  explanation: string;
  xpEarned: number;
}

const DIFF_LABELS: Record<string, string> = {
  semua: 'Semua Level',
  dasar: 'Dasar (+10 XP)',
  menengah: 'Menengah (+15 XP)',
  tantangan: 'Lanjut / FE-PE (+20 XP)',
};

export default function Practice() {
  const [searchParams] = useSearchParams();
  const st = useProgress();

  const [topic, setTopic] = useState<string>(() => searchParams.get('topic') || '');
  const [discipline, setDiscipline] = useState<'semua' | 'matematika' | 'sains' | 'teknik'>(() => {
    const d = searchParams.get('discipline');
    return d === 'matematika' || d === 'sains' || d === 'teknik' ? d : 'semua';
  });
  const [difficulty, setDifficulty] = useState<string>(() => searchParams.get('difficulty') || 'semua');
  const [topicSearch, setTopicSearch] = useState('');
  const [count, setCount] = useState<number>(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [res, setRes] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);

  const [score, setScore] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timedMode, setTimedMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [history, setHistory] = useState<
    { question: PublicQuestion; picked: number | null; result: CheckResult }[]
  >([]);
  const [serverBoard, setServerBoard] = useState<LeaderboardRow[]>([]);
  const [cloudBoard, setCloudBoard] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    fetch('/api/leaderboard?limit=10')
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => setServerBoard(Array.isArray(d.entries) ? d.entries : []))
      .catch(() => {});

    const q = query(collection(db, 'leaderboard'), orderBy('xp', 'desc'), limit(10));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data();
          return {
            displayName: String(data.displayName || 'Pelajar'),
            role: String(data.role || 'Pelajar SMA'),
            xp: Number(data.xp) || 0,
            visitedCount: Number(data.visitedCount) || 0,
            streakCount: Number(data.streakCount) || 0,
          };
        });
        setCloudBoard(list);
      },
      (err) => {
        console.warn('Leaderboard snapshot notice:', err.message);
      }
    );
    return () => unsub();
  }, []);

  const leaderboard = [...cloudBoard, ...serverBoard]
    .sort((a, b) => b.xp - a.xp || b.visitedCount - a.visitedCount)
    .slice(0, 8);

  useEffect(() => {
    const qTopic = searchParams.get('topic');
    if (qTopic && byId[qTopic]) {
      setTopic(qTopic);
    }
    const qDisc = searchParams.get('discipline');
    if (qDisc === 'matematika' || qDisc === 'sains' || qDisc === 'teknik' || qDisc === 'semua') {
      setDiscipline(qDisc);
    }
    const qDiff = searchParams.get('difficulty');
    if (qDiff === 'dasar' || qDiff === 'menengah' || qDiff === 'tantangan' || qDiff === 'semua') {
      setDifficulty(qDiff);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!timedMode || !questions || finished || timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          st.finishSession();
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timedMode, questions, finished, timeLeft, st]);

  const startSession = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (topic) qs.set('topic', topic);
      if (difficulty !== 'semua') qs.set('difficulty', difficulty);
      qs.set('limit', String(count));

      const resp = await fetch(`/api/questions?${qs.toString()}`);
      if (!resp.ok) throw new Error('Gagal memuat soal dari server.');
      const data: PublicQuestion[] = await resp.json();
      if (!data.length) {
        setError('Belum ada soal yang cocok dengan kombinasi filter tersebut. Coba ubah level kesulitan atau pilih Campuran.');
        setLoading(false);
        return;
      }
      setQuestions(data);
      setIdx(0);
      setPick(null);
      setRes(null);
      setScore(0);
      setSessionXp(0);
      setHistory([]);
      setTimeLeft(data.length * 45);
      setFinished(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan saat memuat soal.');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (choiceIdx: number) => {
    if (!questions || res || checking) return;
    const current = questions[idx];
    setPick(choiceIdx);
    setChecking(true);
    try {
      const resp = await fetch('/api/questions/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: current.id, answer: choiceIdx }),
      });
      if (!resp.ok) throw new Error('Gagal memeriksa jawaban.');
      const data: CheckResult = await resp.json();
      setRes(data);
      setHistory((prev) => [...prev, { question: current, picked: choiceIdx, result: data }]);
      const bonus = timedMode && data.correct ? 5 : 0;
      st.recordAnswer(current.topic, data.correct, data.xpEarned + bonus);
      if (data.correct) {
        setScore((s) => s + 1);
        setSessionXp((x) => x + data.xpEarned + bonus);
      } else {
        setSessionXp((x) => x + 2);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghubungi server.');
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    if (!questions) return;
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setPick(null);
      setRes(null);
    } else {
      st.finishSession();
      setFinished(true);
    }
  };

  const resetToPicker = () => {
    setQuestions(null);
    setFinished(false);
    setRes(null);
    setPick(null);
    setHistory([]);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-w-0 py-6 sm:py-9 space-y-8">
      <div className="max-w-2xl border-b border-[var(--border)] pb-6">
        <div className="studio-kicker">Evaluasi Pemahaman</div>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-5xl">
          Latihan Soal Interaktif
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--muted)]">
          Pilih topik dan tingkat kesulitan. Setiap jawaban langsung diperiksa beserta penjelasan langkah demi langkah.
        </p>
      </div>

      {error && (
        <div className="max-w-3xl rounded-xl border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-4 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {/* Setup Picker + Community Leaderboard */}
      {!questions && (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div
            data-testid="practice-picker"
            className="studio-panel min-w-0 p-4 sm:p-6 space-y-6"
          >
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  1. Pilih Topik ({TOPICS.length} Laboratorium)
                </span>
                <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
                  {(
                    [
                      ['semua', 'Semua'],
                      ['matematika', 'Matematika'],
                      ['sains', 'Fisika & Kimia'],
                      ['teknik', 'Teknik'],
                    ] as const
                  ).map(([dKey, dLabel]) => (
                    <button
                      key={dKey}
                      type="button"
                      onClick={() => setDiscipline(dKey)}
                      className={`touch-target-pill min-h-[36px] rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        discipline === dKey
                          ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {dLabel}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    data-testid="practice-topic-campuran"
                    onClick={() => setTopic('')}
                    className={`min-h-[44px] shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      topic === ''
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    Campuran Semua Topik
                  </button>
                  <div className="relative min-w-0 flex-1">
                    <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                    <input
                      type="search"
                      value={topicSearch}
                      onChange={(e) => setTopicSearch(e.target.value)}
                      placeholder="Filter topik tertentu (cth. Mohr, Turunan, Pompa)..."
                      aria-label="Filter topik latihan"
                      className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                {topic && byId[topic] && (
                  <div className="text-[11px] font-medium text-[var(--accent)]">
                    Topik dipilih: <strong className="font-semibold">{byId[topic].title}</strong> ({byId[topic].cat})
                  </div>
                )}

                <div className="grid min-w-0 max-h-56 gap-1 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 sm:grid-cols-2">
                  {TOPICS.filter((t) => {
                    const matchDisc =
                      discipline === 'matematika'
                        ? ['Aljabar', 'Kalkulus', 'Geometri', 'Data & Peluang'].includes(t.cat)
                        : discipline === 'sains'
                          ? ['Fisika', 'Kimia'].includes(t.cat)
                          : discipline === 'teknik'
                            ? t.cat.startsWith('Teknik') || t.cat === 'Mekanika Teknik'
                            : true;
                    const q = topicSearch.trim().toLowerCase();
                    const matchQ = !q || t.title.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q);
                    return matchDisc && matchQ;
                  }).map((t) => {
                    const active = topic === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        data-testid={`practice-topic-${t.id}`}
                        onClick={() => setTopic(t.id)}
                        className={`min-w-0 min-h-[44px] flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-[var(--accent)] font-semibold text-[var(--accent-fg)]'
                            : 'text-[var(--ink)]/85 hover:bg-[var(--surface)]'
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate">{t.title}</span>
                        <span
                          className={`shrink-0 font-mono text-[10px] ${
                            active ? 'text-[var(--accent-fg)]/80' : 'text-[var(--muted)]'
                          }`}
                        >
                          {t.cat}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
              <div>
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  2. Tingkat Kesulitan
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(DIFF_LABELS).map(([key, label]) => {
                    const active = difficulty === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDifficulty(key)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  3. Jumlah Soal
                </div>
                <div className="flex gap-2">
                  {[4, 5, 10, 15].map((n) => (
                    <button
                      key={n}
                      type="button"
                      data-testid={`practice-count-${n}`}
                      onClick={() => setCount(n)}
                      className={`h-10 w-14 rounded-lg border font-mono text-sm font-semibold tabular-nums transition-colors ${
                        count === n
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                <input
                  type="checkbox"
                  data-testid="practice-timed-toggle"
                  checked={timedMode}
                  onChange={(e) => setTimedMode(e.target.checked)}
                  className="accent-[var(--accent)] h-4 w-4"
                />
                <Clock size={14} className="text-[var(--accent)]" />
                Mode Simulasi Ujian (45 detik/soal, +5 XP bonus benar)
              </label>

              <button
                type="button"
                data-testid="practice-start-btn"
                onClick={startSession}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                Mulai Latihan
              </button>
            </div>
          </div>

          <aside className="studio-panel min-w-0 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-[var(--warning)]" />
                <h2 className="font-display text-base font-bold text-[var(--ink)]">
                  Papan Peringkat XP
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--muted)]">Komunitas</span>
            </div>

            {leaderboard.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border)] p-5 text-center text-xs text-[var(--muted)]">
                Belum ada peringkat terdaftar. Daftar atau masuk untuk mencatat poin XP Anda di papan peringkat!
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {leaderboard.map((row, idx) => (
                  <li
                    key={`${row.displayName}-${idx}`}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                          idx === 0
                            ? 'bg-[var(--warning)]/20 text-[var(--warning)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--muted)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--ink)]">{row.displayName}</div>
                        <div className="truncate text-[11px] text-[var(--muted)]">
                          {row.role} · {row.visitedCount}/{TOPICS.length} Lab
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <div className="font-bold text-[var(--accent)]">{row.xp} XP</div>
                      {row.streakCount > 0 && (
                        <div className="inline-flex items-center gap-0.5 text-[10px] text-[var(--muted)]">
                          <Flame size={10} className="text-[var(--warning)]" />
                          {row.streakCount}h
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted)]">
              Nama ditampilkan secara anonim demi privasi.{' '}
              <Link to="/daftar" className="font-semibold text-[var(--accent)] hover:underline">
                Buat akun
              </Link>{' '}
              untuk ikut berkompetisi.
            </div>
          </aside>
        </div>
      )}

      {/* Active Quiz Card */}
      {questions && !finished && (
        <div
          data-testid="quiz-question-card"
          className="studio-panel max-w-3xl p-4 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--muted)] tabular-nums">
            <span data-testid="quiz-progress">
              Soal {idx + 1} / {questions.length}
            </span>
            <div className="flex items-center gap-3">
              {timedMode && (
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    timeLeft <= 20 ? 'text-[var(--danger)]' : 'text-[var(--accent)]'
                  }`}
                >
                  <Clock size={13} />
                  {formatTimer(timeLeft)}
                </span>
              )}
              <span>
                {byId[questions[idx].topic]?.title || questions[idx].topic} ·{' '}
                <span className="capitalize">{questions[idx].difficulty}</span>
              </span>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full bg-[var(--accent)] transition-[width] duration-300"
              style={{ width: `${((idx + (res ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <h2 data-testid="quiz-question-text" className="font-display text-2xl font-bold leading-snug text-[var(--ink)]">
            {questions[idx].question}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {questions[idx].options.map((opt, j) => {
              let stateCls =
                'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]';
              if (res) {
                if (j === res.answer) {
                  stateCls = 'border-[var(--success)] bg-[var(--success)]/12 text-[var(--success)]';
                } else if (j === pick) {
                  stateCls = 'border-[var(--danger)] bg-[var(--danger)]/10 text-[var(--danger)]';
                } else {
                  stateCls = 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] opacity-55';
                }
              }

              return (
                <button
                  key={j}
                  type="button"
                  data-testid={`quiz-option-${j}`}
                  disabled={Boolean(res) || checking}
                  onClick={() => submitAnswer(j)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors ${stateCls}`}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-current font-mono text-xs font-semibold">
                    {'ABCD'[j]}
                  </span>
                  <span className="min-w-0 flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {res && (
            <div className="space-y-4 border-t border-[var(--border)] pt-5">
              <div
                data-testid="quiz-feedback"
                className={`flex items-start gap-3 rounded-xl p-4 ${
                  res.correct ? 'bg-[var(--success)]/10' : 'bg-[var(--danger)]/10'
                }`}
              >
                {res.correct ? (
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[var(--success)]" />
                ) : (
                  <XCircle size={20} className="mt-0.5 shrink-0 text-[var(--danger)]" />
                )}
                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-[var(--ink)]">
                    {res.correct
                      ? `Benar! +${res.xpEarned} XP`
                      : `Belum tepat. Jawaban benar: ${questions[idx].options[res.answer]}`}
                  </div>
                  <p className="leading-relaxed text-[var(--muted)]">{res.explanation}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <Link
                  to={`/materi/${questions[idx].topic}`}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Buka Lab {byId[questions[idx].topic]?.title}
                </Link>
                <button
                  type="button"
                  data-testid="quiz-next-btn"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
                >
                  {idx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* End Summary */}
      {questions && finished && (
        <div
          data-testid="quiz-summary"
          className="studio-panel max-w-2xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--success)]">
              Sesi Selesai
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[var(--ink)]">
              Hasil Latihan Anda
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-4 border-y border-[var(--border)] py-5 tabular-nums">
            <div>
              <div className="text-xs text-[var(--muted)]">Skor Benar</div>
              <div className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">
                {score} / {questions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted)]">Akurasi</div>
              <div className="mt-1 font-display text-2xl font-bold text-[var(--accent)]">
                {Math.round((100 * score) / questions.length)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted)]">XP Diperoleh</div>
              <div className="mt-1 font-display text-2xl font-bold text-[var(--success)]">
                +{sessionXp + 15} XP
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90"
            >
              <RotateCcw size={15} />
              Ulangi Topik Sama
            </button>
            <button
              type="button"
              onClick={resetToPicker}
              className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              Pilih Topik Lain
            </button>
            <Link
              to="/progres"
              className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              Lihat Progres
            </Link>
          </div>

          {history.length > 0 && (
            <div className="space-y-3 border-t border-[var(--border)] pt-6">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">
                Tinjauan Pembahasan ({history.length} Soal)
              </h3>
              <div className="space-y-2.5">
                {history.map((item, i) => (
                  <div
                    key={item.question.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 text-xs space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[var(--ink)]">
                        {i + 1}. {item.question.question}
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${
                          item.result.correct ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                        }`}
                      >
                        {item.result.correct ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                    <div className="text-[var(--muted)]">
                      Jawaban benar:{' '}
                      <strong className="text-[var(--ink)]">
                        {item.question.options[item.result.answer]}
                      </strong>
                    </div>
                    <p className="leading-relaxed text-[var(--muted)]">{item.result.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
