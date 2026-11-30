import { CATS, TOPICS } from '../data/topics';
import { mastery, type ProgressState } from './progress';

export type BadgeEmblem =
  | 'compass'
  | 'book'
  | 'layers'
  | 'crown'
  | 'target'
  | 'shield'
  | 'flame'
  | 'globe';

export type BadgeTone = 'accent' | 'warning' | 'success';

export interface AchievementBadge {
  id: string;
  title: string;
  category: 'Modul Studi' | 'Latihan Soal' | 'Konsistensi' | 'Eksplorasi';
  description: string;
  emblem: BadgeEmblem;
  tone: BadgeTone;
  current: number;
  target: number;
  unit: string;
  pct: number;
  unlocked: boolean;
}

export interface StudyRank {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
  pct: number;
  isMax: boolean;
}

export interface DashboardSummary {
  visitedCount: number;
  totalModules: number;
  modulePct: number;
  exercisedTopicsCount: number;
  masteredTopicsCount: number;
  masteredPct: number;
  totalAnswered: number;
  totalRight: number;
  totalQuestionsBank: number;
  exercisePct: number;
  accuracy: number;
  categoriesExplored: number;
  totalCategories: number;
  avgMastery: number;
  rank: StudyRank;
  badges: AchievementBadge[];
  unlockedBadgesCount: number;
}

const RANK_TIERS = [
  { level: 1, title: 'Eksplorator Dasar', minXp: 0, nextXp: 100 },
  { level: 2, title: 'Analis Sains', minXp: 100, nextXp: 300 },
  { level: 3, title: 'Praktisi Teknik', minXp: 300, nextXp: 700 },
  { level: 4, title: 'Insinyur Madya', minXp: 700, nextXp: 1500 },
  { level: 5, title: 'Insinyur Utama', minXp: 1500, nextXp: 1500 },
];

export const TOTAL_QUESTIONS_BANK = 304;

export function computeStudyRank(xp: number): StudyRank {
  let tier = RANK_TIERS[0];
  for (const t of RANK_TIERS) {
    if (xp >= t.minXp) tier = t;
  }
  const isMax = tier.level === RANK_TIERS[RANK_TIERS.length - 1].level;
  if (isMax) {
    return { ...tier, pct: 100, isMax: true };
  }
  const span = Math.max(1, tier.nextXp - tier.minXp);
  const pct = Math.min(100, Math.max(0, Math.round((100 * (xp - tier.minXp)) / span)));
  return { ...tier, pct, isMax: false };
}

export function computeDashboardSummary(
  st: ProgressState,
  archiveCount = 0
): DashboardSummary {
  const totalModules = TOPICS.length;
  const visitedCount = TOPICS.filter((t) => Boolean(st.visited[t.id])).length;
  const modulePct = totalModules > 0 ? Math.round((100 * visitedCount) / totalModules) : 0;

  const topicValues = Object.values(st.topics);
  const totalAnswered = topicValues.reduce((sum, t) => sum + t.answered, 0);
  const totalRight = topicValues.reduce((sum, t) => sum + t.right, 0);
  const accuracy = totalAnswered > 0 ? Math.round((100 * totalRight) / totalAnswered) : 0;

  const exercisedTopicsCount = TOPICS.filter((t) => (st.topics[t.id]?.answered || 0) > 0).length;
  const masteredTopicsCount = TOPICS.filter((t) => mastery(st, t.id) >= 80).length;
  const masteredPct = totalModules > 0 ? Math.round((100 * masteredTopicsCount) / totalModules) : 0;
  const avgMastery =
    totalModules > 0
      ? Math.round(TOPICS.reduce((sum, t) => sum + mastery(st, t.id), 0) / totalModules)
      : 0;

  const exercisePct = Math.min(
    100,
    Math.round((100 * Math.min(TOTAL_QUESTIONS_BANK, totalRight)) / TOTAL_QUESTIONS_BANK)
  );

  const categoriesExplored = CATS.filter((cat) =>
    TOPICS.some((t) => t.cat === cat && Boolean(st.visited[t.id]))
  ).length;

  const makeBadge = (
    item: Omit<AchievementBadge, 'pct' | 'unlocked'>
  ): AchievementBadge => {
    const clampedCurrent = Math.min(item.target, Math.max(0, item.current));
    const pct = item.target > 0 ? Math.round((100 * clampedCurrent) / item.target) : 0;
    return {
      ...item,
      current: clampedCurrent,
      pct,
      unlocked: item.current >= item.target,
    };
  };

  const badges: AchievementBadge[] = [
    makeBadge({
      id: 'first-lab',
      title: 'Langkah Pertama',
      category: 'Modul Studi',
      description: 'Buka minimal 1 modul laboratorium simulasi.',
      emblem: 'compass',
      tone: 'accent',
      current: visitedCount,
      target: 1,
      unit: 'modul',
    }),
    makeBadge({
      id: 'explorer-15',
      title: 'Penjelajah Kurikulum',
      category: 'Modul Studi',
      description: 'Pelajari minimal 15 modul simulasi berbeda.',
      emblem: 'book',
      tone: 'accent',
      current: visitedCount,
      target: 15,
      unit: 'modul',
    }),
    makeBadge({
      id: 'halfway-50',
      title: 'Separuh Kurikulum',
      category: 'Modul Studi',
      description: 'Buka 50 modul laboratorium lintas disiplin.',
      emblem: 'layers',
      tone: 'warning',
      current: visitedCount,
      target: 50,
      unit: 'modul',
    }),
    makeBadge({
      id: 'master-all',
      title: `Master ${totalModules} Modul`,
      category: 'Modul Studi',
      description: `Selesaikan eksplorasi seluruh ${totalModules} modul studi.`,
      emblem: 'crown',
      tone: 'warning',
      current: visitedCount,
      target: totalModules,
      unit: 'modul',
    }),
    makeBadge({
      id: 'first-practice',
      title: 'Latihan Perdana',
      category: 'Latihan Soal',
      description: 'Jawab minimal 10 soal latihan interaktif.',
      emblem: 'target',
      tone: 'success',
      current: totalAnswered,
      target: 10,
      unit: 'soal',
    }),
    makeBadge({
      id: 'engineer-precision',
      title: 'Ketepatan Insinyur',
      category: 'Latihan Soal',
      description: 'Kumpulkan minimal 25 jawaban latihan yang benar.',
      emblem: 'shield',
      tone: 'success',
      current: totalRight,
      target: 25,
      unit: 'benar',
    }),
    makeBadge({
      id: 'daily-streak-3',
      title: 'Tekun Harian',
      category: 'Konsistensi',
      description: 'Pertahankan rekor belajar 3 hari berturut-turut.',
      emblem: 'flame',
      tone: 'warning',
      current: st.streak.count,
      target: 3,
      unit: 'hari',
    }),
    makeBadge({
      id: 'multi-discipline',
      title: 'Lintas Disiplin & Arsip',
      category: 'Eksplorasi',
      description: 'Eksplorasi 6 bidang ilmu atau simpan 6 item arsip.',
      emblem: 'globe',
      tone: 'accent',
      current: Math.max(categoriesExplored, archiveCount),
      target: 6,
      unit: 'bidang',
    }),
  ];

  return {
    visitedCount,
    totalModules,
    modulePct,
    exercisedTopicsCount,
    masteredTopicsCount,
    masteredPct,
    totalAnswered,
    totalRight,
    totalQuestionsBank: TOTAL_QUESTIONS_BANK,
    exercisePct,
    accuracy,
    categoriesExplored,
    totalCategories: CATS.length,
    avgMastery,
    rank: computeStudyRank(st.xp),
    badges,
    unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
  };
}
