import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Flame,
  LogIn,
  LogOut,
  NotebookPen,
  Star,
  Target,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { CATS, TOPICS, byId } from '../data/topics';
import AchievementBadges from '../components/AchievementBadges';
import { computeDashboardSummary } from '../lib/achievements';
import { useAuth } from '../lib/auth';
import { mastery, useProgress } from '../lib/progress';
import { downloadFileSafe } from '../lib/reportExport';

export default function Progress() {
  const st = useProgress();
  const {
    user,
    logout,
    updateProfile,
    requestEmailVerifyOtp,
    confirmEmailVerifyOtp,
    bookmarks,
    toggleBookmark,
    savedPlots,
    deletePlotPreset,
    notes,
  } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [verifyOtpOpen, setVerifyOtpOpen] = useState(false);
  const [verifyOtpCode, setVerifyOtpCode] = useState('');
  const [verifyOtpBusy, setVerifyOtpBusy] = useState(false);
  const [verifyOtpMsg, setVerifyOtpMsg] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [topicFilter, setTopicFilter] = useState<'all' | 'visited' | 'mastered' | 'unvisited'>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const archiveCount = bookmarks.length + savedPlots.length + Object.keys(notes).length;
  const summary = computeDashboardSummary(st, archiveCount);
  const { totalAnswered, totalRight, avgMastery } = summary;

  const kpis = [
    { icon: Award, value: `${st.xp} XP`, label: 'Total XP', testId: 'progress-total-xp' },
    { icon: Flame, value: `${st.streak.count} hari`, label: 'Hari Beruntun', testId: 'progress-streak' },
    {
      icon: BookOpen,
      value: `${Object.keys(st.visited).length}/${TOPICS.length}`,
      label: 'Topik Dibuka',
      testId: 'progress-visited',
    },
    {
      icon: Target,
      value: totalAnswered ? `${Math.round((100 * totalRight) / totalAnswered)}%` : '—',
      label: `Akurasi (${totalRight}/${totalAnswered})`,
      testId: 'progress-accuracy',
    },
  ];

  const handleExport = () => {
    const payload = JSON.stringify(
      {
        xp: st.xp,
        streak: st.streak,
        visited: st.visited,
        topics: st.topics,
        sessionsCompleted: st.sessionsCompleted,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadFileSafe(url, `mathripay-progres-${new Date().toISOString().slice(0, 10)}.json`, true);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = st.importState(text);
    setImportFeedback(ok ? 'Data progres berhasil dipulihkan.' : 'Format file JSON tidak valid.');
    e.target.value = '';
    setTimeout(() => setImportFeedback(null), 3500);
  };

  return (
    <div className="min-w-0 py-6 sm:py-9 space-y-8 sm:space-y-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <div className="studio-kicker">Statistik Belajar</div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-5xl">
            Progres &amp; Penguasaan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--muted)]">
            Rata-rata penguasaan seluruh kurikulum saat ini:{' '}
            <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">{avgMastery}%</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={14} />
            Ekspor Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Upload size={14} />
            Impor Backup
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
          >
            <Trash2 size={14} />
            Reset Progres
          </button>
        </div>
      </div>

      {importFeedback && (
        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--ink)]">
          {importFeedback}
        </div>
      )}

      {/* Account & Sync Banner */}
      <section className="studio-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        {user ? (
          <>
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] font-display text-base font-bold text-[var(--accent-fg)]">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-display text-base font-bold text-[var(--ink)] truncate">{user.name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)]">
                    <CheckCircle2 size={12} />
                    {user.provider === 'firebase' ? 'Tersinkronisasi · Firebase' : 'Tersinkronisasi · Database'}
                  </span>
                </div>
                <div className="truncate text-xs text-[var(--muted)]">
                  {user.email || user.phone || 'Akun Terdaftar'} · {user.role}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1">
                <Star size={13} className="text-[var(--warning)]" /> {bookmarks.length} Rumus
              </span>
              <span className="inline-flex items-center gap-1">
                <Bookmark size={13} className="text-[var(--accent)]" /> {savedPlots.length} Grafik
              </span>
              <span className="inline-flex items-center gap-1">
                <NotebookPen size={13} className="text-[var(--accent)]" /> {Object.keys(notes).length} Catatan
              </span>
              {user.provider === 'server' && Boolean(user.email) && user.emailVerified === false && (
                <button
                  type="button"
                  disabled={verifyOtpBusy}
                  onClick={async () => {
                    setVerifyOtpBusy(true);
                    setVerifyOtpMsg(null);
                    const res = await requestEmailVerifyOtp();
                    setVerifyOtpBusy(false);
                    if (res.ok) {
                      setVerifyOtpOpen(true);
                      setVerifyOtpMsg(`Kode OTP telah dikirim ke ${user.email}.`);
                    } else {
                      setVerifyOtpOpen(true);
                      setVerifyOtpMsg(res.error || 'Gagal mengirim OTP.');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--warning)]/50 bg-[var(--warning)]/10 px-3 py-1.5 font-semibold text-[var(--warning)] hover:opacity-90"
                >
                  Verifikasi Email OTP
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditName(user.name);
                  setEditRole(user.role);
                  setEditingProfile((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <Edit3 size={13} />
                Ubah Profil
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
              >
                <LogOut size={13} />
                Keluar
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <UserCheck size={18} />
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--ink)]">
                  Simpan progres &amp; grafik Anda di akun pribadi
                </div>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Saat ini data tersimpan di peramban ini ({bookmarks.length} rumus favorit, {savedPlots.length} grafik, {Object.keys(notes).length} catatan). Daftar atau masuk agar tersimpan permanen.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/masuk"
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <LogIn size={13} />
                Masuk
              </Link>
              <Link
                to="/daftar"
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
              >
                <UserPlus size={13} />
                Daftar Gratis
              </Link>
            </div>
          </>
        )}
      </section>

      {user && verifyOtpOpen && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setVerifyOtpBusy(true);
            const res = await confirmEmailVerifyOtp(verifyOtpCode);
            setVerifyOtpBusy(false);
            if (res.ok) {
              setVerifyOtpOpen(false);
              setVerifyOtpCode('');
              setVerifyOtpMsg(null);
            } else {
              setVerifyOtpMsg(res.error || 'Kode OTP tidak sesuai.');
            }
          }}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] p-4"
        >
          <div className="space-y-1 flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-[var(--ink)]">
              Masukkan 6 Digit Kode OTP Email
            </label>
            <input
              type="text"
              name="manual_verify_otp"
              inputMode="numeric"
              autoComplete="off"
              data-lpignore="true"
              maxLength={6}
              required
              value={verifyOtpCode}
              onChange={(e) => setVerifyOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm tracking-widest text-[var(--ink)]"
            />
            {verifyOtpMsg && <div className="text-[11px] text-[var(--muted)]">{verifyOtpMsg}</div>}
          </div>
          <button
            type="submit"
            disabled={verifyOtpBusy || verifyOtpCode.length !== 6}
            className="min-h-[40px] rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] disabled:opacity-50"
          >
            Verifikasi
          </button>
          <button
            type="button"
            onClick={() => setVerifyOtpOpen(false)}
            className="min-h-[40px] rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--muted)]"
          >
            Batal
          </button>
        </form>
      )}

      {user && editingProfile && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await updateProfile({ name: editName, role: editRole });
            if (res.ok) {
              setEditingProfile(false);
              setProfileSaved(true);
              setTimeout(() => setProfileSaved(false), 2500);
            }
          }}
          className="grid gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--ink)]">Nama Tampilan</label>
            <input
              type="text"
              required
              minLength={2}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--ink)]">Peran / Jenjang</label>
            <select
              value={editRole}
              onChange={(e) => setEditRole(e.target.value)}
              className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
            >
              {['Pelajar SMA', 'Mahasiswa Teknik', 'Insinyur / Praktisi', 'Pengajar / Dosen', 'Umum'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)]"
          >
            <Check size={14} />
            Simpan Profil
          </button>
        </form>
      )}

      {profileSaved && (
        <div className="rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
          Profil akun berhasil diperbarui.
        </div>
      )}

      {/* Visual Study & Exercise Progress Bar Panel */}
      <section
        data-testid="learning-progress-panel"
        aria-labelledby="learning-progress-heading"
        className="studio-panel p-4 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <div className="studio-kicker">Pelacakan Studi &amp; Latihan</div>
            <h2
              id="learning-progress-heading"
              className="mt-1 font-display text-xl font-bold text-[var(--ink)]"
            >
              Progres Modul &amp; Penyelesaian Latihan
            </h2>
          </div>

          <div className="min-w-[210px] space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs tabular-nums">
              <span className="font-semibold text-[var(--ink)]">
                Tingkat {summary.rank.level} · {summary.rank.title}
              </span>
              <span className="font-mono font-semibold text-[var(--accent)]">
                {summary.rank.isMax
                  ? `${st.xp} XP (Maks)`
                  : `${st.xp}/${summary.rank.nextXp} XP`}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`Progres level XP: ${summary.rank.pct}%`}
              aria-valuenow={summary.rank.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                style={{ width: `${summary.rank.pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {[
            {
              id: 'modules',
              label: 'Penyelesaian Modul Studi',
              detail: `${summary.visitedCount} dari ${summary.totalModules} laboratorium simulasi dibuka · ${summary.categoriesExplored}/${summary.totalCategories} bidang`,
              pct: summary.modulePct,
              countText: `${summary.visitedCount}/${summary.totalModules} modul`,
              barColor: 'var(--accent)',
            },
            {
              id: 'exercises',
              label: 'Latihan Soal & Uji Pemahaman',
              detail: `${totalRight} jawaban benar dari ${summary.totalQuestionsBank} bank soal · ${totalAnswered} soal dijawab di ${summary.exercisedTopicsCount} topik`,
              pct: summary.exercisePct,
              countText: `${totalRight}/${summary.totalQuestionsBank} soal`,
              barColor: 'var(--success)',
            },
            {
              id: 'mastery',
              label: 'Penguasaan Materi Tuntas (≥ 80%)',
              detail: `${summary.masteredTopicsCount} topik tuntas dikuasai · ${st.sessionsCompleted} sesi latihan selesai`,
              pct: summary.masteredPct,
              countText: `${summary.masteredTopicsCount}/${summary.totalModules} tuntas`,
              barColor: 'var(--warning)',
            },
          ].map((track) => (
            <div key={track.id} data-testid={`progress-track-${track.id}`} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-[var(--ink)]">{track.label}</span>
                  <span className="ml-2 font-mono text-xs text-[var(--muted)] tabular-nums">
                    {track.countText}
                  </span>
                </div>
                <span
                  className="font-mono text-sm font-bold tabular-nums"
                  style={{ color: track.barColor }}
                >
                  {track.pct}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${track.label}: ${track.pct}%`}
                aria-valuenow={track.pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${track.pct}%`, backgroundColor: track.barColor }}
                />
                {[25, 50, 75].map((mark) => (
                  <span
                    key={mark}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--bg)]/70"
                    style={{ left: `${mark}%` }}
                  />
                ))}
              </div>
              <div className="text-xs text-[var(--muted)]">{track.detail}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs">
          <div className="text-[var(--muted)] tabular-nums">
            Lencana terbuka:{' '}
            <span className="font-semibold text-[var(--ink)]">
              {summary.unlockedBadgesCount}/{summary.badges.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/materi"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
            >
              Lanjutkan Modul Studi
              <ArrowRight size={13} />
            </Link>
            <Link
              to="/latihan"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
            >
              Kerjakan Latihan Soal
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.testId}
              data-testid={item.testId}
              className="studio-panel p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-[var(--muted)]">
                <span className="truncate text-[11px] sm:text-xs font-medium">{item.label}</span>
                <Icon size={15} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievement Badges Showcase */}
      <AchievementBadges badges={summary.badges} />

      {/* Category Breakdown */}
      <section className="studio-panel p-4 sm:p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-[var(--ink)]">Penguasaan per Bidang</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {CATS.map((cat) => {
            const catTopics = TOPICS.filter((t) => t.cat === cat);
            const catAvg = Math.round(
              catTopics.reduce((sum, t) => sum + mastery(st, t.id), 0) / catTopics.length
            );
            return (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[var(--ink)]">{cat}</span>
                  <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                    {catAvg}% ({catTopics.length} topik)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-[width] duration-300"
                    style={{ width: `${catAvg}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-topic table with visual progress bar & filter */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[var(--ink)]">
            Rincian {TOPICS.length} Topik
          </h2>
          <div
            role="group"
            aria-label="Filter topik pembelajaran"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
          >
            {(
              [
                { id: 'all', label: `Semua (${TOPICS.length})` },
                { id: 'visited', label: `Dibuka (${summary.visitedCount})` },
                { id: 'mastered', label: `Tuntas (${summary.masteredTopicsCount})` },
                { id: 'unvisited', label: `Belum (${TOPICS.length - summary.visitedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTopicFilter(tab.id)}
                className={`touch-target-pill min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  topicFilter === tab.id
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {(() => {
          const filteredTopics = TOPICS.filter((t) => {
            const pct = mastery(st, t.id);
            if (topicFilter === 'visited') return Boolean(st.visited[t.id]);
            if (topicFilter === 'mastered') return pct >= 80;
            if (topicFilter === 'unvisited') return !st.visited[t.id];
            return true;
          });
          if (filteredTopics.length === 0) {
            return (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6 text-center text-xs text-[var(--muted)]">
                Belum ada topik yang sesuai dengan filter ini. Jelajahi modul simulasi atau kerjakan soal latihan untuk memperbarui statistik Anda.
              </div>
            );
          }
          return (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((t) => {
                const pct = mastery(st, t.id);
                const rec = st.topics[t.id];
                return (
                  <Link
                    key={t.id}
                    to={`/materi/${t.id}`}
                    className="min-w-0 flex flex-col justify-between gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--muted)]">{t.cat}</div>
                        <div className="font-semibold text-sm text-[var(--ink)] break-words">{t.title}</div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-[var(--accent)] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <div
                          className="h-full rounded-full transition-[width] duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: pct >= 80 ? 'var(--success)' : 'var(--accent)',
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
                        <span>{st.visited[t.id] ? 'Sudah dibuka' : 'Belum dibuka'}</span>
                        <span>{rec ? `${rec.right}/${rec.answered} benar` : '0 soal'}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          );
        })()}
      </section>

      {/* Saved Workspace Archive: Plots, Formulas, Notes */}
      {(savedPlots.length > 0 || bookmarks.length > 0 || Object.keys(notes).length > 0) && (
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">Grafik Plotter Tersimpan</h3>
              <span className="font-mono text-xs text-[var(--muted)]">{savedPlots.length}</span>
            </div>
            {savedPlots.length ? (
              <ul className="space-y-2 text-xs">
                {savedPlots.map((sp) => (
                  <li
                    key={sp.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                  >
                    <Link
                      to={`/plotter?fns=${encodeURIComponent(sp.exprs.join('|'))}`}
                      className="min-w-0 min-h-[44px] flex flex-col justify-center flex-1 hover:text-[var(--accent)]"
                    >
                      <div className="truncate font-semibold text-[var(--ink)]">{sp.title}</div>
                      <div className="truncate font-mono text-[11px] text-[var(--muted)]">
                        {sp.exprs.join(' | ')}
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => deletePlotPreset(sp.id)}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--danger)]"
                      aria-label={`Hapus ${sp.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--muted)]">Belum ada grafik tersimpan.</p>
            )}
          </div>

          <div className="min-w-0 studio-panel p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">Rumus Favorit</h3>
              <span className="font-mono text-xs text-[var(--muted)]">{bookmarks.length}</span>
            </div>
            {bookmarks.length ? (
              <ul className="space-y-2 text-xs">
                {bookmarks.map((bk) => {
                  const [grpId, ...rest] = bk.split('-');
                  return (
                    <li
                      key={bk}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5"
                    >
                      <Link to="/rumus" className="min-w-0 min-h-[44px] flex items-center flex-1 truncate font-medium text-[var(--ink)] hover:text-[var(--accent)]">
                        <span className="truncate">{rest.join('-')} <span className="text-[var(--muted)]">({grpId})</span></span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(bk)}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--warning)]"
                        aria-label={`Hapus favorit ${bk}`}
                      >
                        <Star size={14} className="fill-current" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-[var(--muted)]">Belum ada rumus bertanda bintang.</p>
            )}
          </div>

          <div className="min-w-0 studio-panel p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">Catatan Belajar</h3>
              <span className="font-mono text-xs text-[var(--muted)]">{Object.keys(notes).length}</span>
            </div>
            {Object.keys(notes).length ? (
              <ul className="space-y-2 text-xs">
                {Object.entries(notes).map(([topicId, content]) => (
                  <li key={topicId} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                    <Link
                      to={`/materi/${topicId}`}
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      {byId[topicId]?.title || topicId}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-[var(--muted)]">{content}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--muted)]">Belum ada catatan pada topik lab.</p>
            )}
          </div>
        </section>
      )}

      {/* Reset Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="reset-dialog-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Reset seluruh progres belajar?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Tindakan ini akan menghapus total XP, hari beruntun, daftar topik dibuka, dan riwayat akurasi latihan pada peramban ini.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  st.resetAll();
                  setConfirmOpen(false);
                }}
                className="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Hapus Progres
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Logout Confirmation Modal */}
      {confirmLogoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="progress-logout-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="progress-logout-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Apakah Anda yakin ingin keluar?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Anda dapat masuk kembali kapan saja untuk melanjutkan sinkronisasi progres dan catatan belajar Anda.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogoutOpen(false);
                  void logout();
                }}
                className="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
