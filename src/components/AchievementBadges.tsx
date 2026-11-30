import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Target,
} from 'lucide-react';
import type { AchievementBadge, BadgeEmblem, BadgeTone } from '../lib/achievements';

type BadgeFilter = 'all' | 'unlocked' | 'locked';

const EMBLEM_ICON: Record<
  BadgeEmblem,
  React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>
> = {
  compass: Compass,
  book: BookOpen,
  layers: Layers,
  crown: Crown,
  target: Target,
  shield: ShieldCheck,
  flame: Flame,
  globe: Globe,
};

const TONE_VAR: Record<BadgeTone, string> = {
  accent: 'var(--accent)',
  warning: 'var(--warning)',
  success: 'var(--success)',
};

function BadgeMedallion({
  emblem,
  tone,
  unlocked,
}: {
  emblem: BadgeEmblem;
  tone: BadgeTone;
  unlocked: boolean;
}) {
  const Icon = EMBLEM_ICON[emblem];
  const color = unlocked ? TONE_VAR[tone] : 'var(--border-strong)';

  return (
    <div className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center">
      <svg viewBox="0 0 44 44" fill="none" className="h-11 w-11" aria-hidden="true">
        <polygon
          points="22,2 39,12 39,32 22,42 5,32 5,12"
          fill={unlocked ? color : 'var(--surface-subtle)'}
          fillOpacity={unlocked ? 0.14 : 1}
          stroke={color}
          strokeWidth={unlocked ? 1.7 : 1.2}
          strokeDasharray={unlocked ? undefined : '3 2.5'}
          strokeLinejoin="round"
        />
      </svg>
      <Icon
        size={18}
        className="absolute"
        style={{ color: unlocked ? color : 'var(--muted)' }}
      />
    </div>
  );
}

export default function AchievementBadges({ badges }: { badges: AchievementBadge[] }) {
  const [filter, setFilter] = useState<BadgeFilter>('all');

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const lockedCount = badges.length - unlockedCount;
  const visible = badges.filter((b) =>
    filter === 'all' ? true : filter === 'unlocked' ? b.unlocked : !b.unlocked
  );

  return (
    <section
      data-testid="achievement-badges-section"
      aria-labelledby="achievement-badges-heading"
      className="studio-panel p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <div className="studio-kicker">Lencana Pencapaian</div>
          <h2
            id="achievement-badges-heading"
            className="mt-1 font-display text-xl font-bold text-[var(--ink)]"
          >
            Lencana &amp; Target Pencapaian Belajar
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)] tabular-nums">
            <span className="font-semibold text-[var(--ink)]">{unlockedCount}</span> dari{' '}
            {badges.length} lencana terbuka · {Math.round((100 * unlockedCount) / Math.max(1, badges.length))}% pencapaian
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter status lencana"
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
        >
          {(
            [
              { id: 'all', label: `Semua (${badges.length})` },
              { id: 'unlocked', label: `Terbuka (${unlockedCount})` },
              { id: 'locked', label: `Terkunci (${lockedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`badge-filter-${tab.id}`}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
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
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6 text-center text-xs text-[var(--muted)]">
          {filter === 'unlocked'
            ? 'Belum ada lencana yang terbuka. Mulai pelajari modul atau kerjakan soal latihan untuk membuka lencana pertama Anda.'
            : 'Seluruh lencana pencapaian telah berhasil dibuka.'}
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((badge) => {
            const toneColor = TONE_VAR[badge.tone];
            return (
              <article
                key={badge.id}
                data-testid={`achievement-badge-${badge.id}`}
                data-unlocked={badge.unlocked ? 'true' : 'false'}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors ${
                  badge.unlocked
                    ? 'border-[var(--border-strong)] bg-[var(--bg)]'
                    : 'border-[var(--border)] bg-[var(--bg)]/60 opacity-90'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <BadgeMedallion
                      emblem={badge.emblem}
                      tone={badge.tone}
                      unlocked={badge.unlocked}
                    />
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                        badge.unlocked ? 'text-[var(--success)]' : 'text-[var(--muted)]'
                      }`}
                    >
                      {badge.unlocked ? (
                        <>
                          <CheckCircle2 size={13} />
                          Terbuka
                        </>
                      ) : (
                        <>
                          <Lock size={12} />
                          Terkunci
                        </>
                      )}
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-[var(--muted)]">
                      {badge.category}
                    </div>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-[var(--ink)]">
                      {badge.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-[var(--muted)]">
                      {badge.current}/{badge.target} {badge.unit}
                    </span>
                    <span
                      className="font-semibold"
                      style={{ color: badge.unlocked ? toneColor : 'var(--ink)' }}
                    >
                      {badge.pct}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${badge.title}: ${badge.pct}%`}
                    aria-valuenow={badge.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${badge.pct}%`,
                        backgroundColor: badge.unlocked ? toneColor : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
