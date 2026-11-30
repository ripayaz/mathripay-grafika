import React from 'react';
import { RotateCcw } from 'lucide-react';

interface SliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  formatValue?: (val: number) => string;
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 0.1,
  unit = '',
  onChange,
  formatValue,
}: SliderProps) {
  const display = formatValue ? formatValue(value) : String(value);
  return (
    <div className="grid min-h-[44px] grid-cols-[minmax(68px,auto)_1fr_minmax(52px,auto)] items-center gap-2 sm:gap-3 py-1">
      <label htmlFor={`sl-${id}`} className="font-mono text-xs font-medium text-[var(--muted)] truncate">
        {label}
      </label>
      <input
        id={`sl-${id}`}
        data-testid={`slider-param-${id}`}
        type="range"
        aria-label={unit ? `${label} (${unit})` : label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${display}${unit ? ` ${unit}` : ''}`}
        className="mr-range min-w-0"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
      <span
        data-testid={`slider-value-${id}`}
        className="text-right font-mono text-xs font-semibold text-[var(--ink)] tabular-nums"
      >
        {display}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
  );
}

interface SegOption<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  testId,
}: {
  value: T;
  options: SegOption<T>[];
  onChange: (v: T) => void;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`touch-target-pill min-h-[40px] sm:min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              active
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export interface ReadoutItem {
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'success' | 'warning' | 'danger';
}

export function StatGrid({ items }: { items: ReadoutItem[] }) {
  const toneClass = (t?: ReadoutItem['tone']) => {
    switch (t) {
      case 'accent':
        return 'text-[var(--accent)]';
      case 'success':
        return 'text-[var(--success)]';
      case 'warning':
        return 'text-[var(--warning)]';
      case 'danger':
        return 'text-[var(--danger)]';
      default:
        return 'text-[var(--ink)]';
    }
  };

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 border-t border-[var(--border)] pt-4">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <div className="text-[11px] font-medium text-[var(--muted)]">{item.label}</div>
          <div className={`mt-0.5 truncate font-mono text-[13.5px] font-semibold tabular-nums ${toneClass(item.tone)}`}>
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}

export function LegendRow({ items }: { items: { label: string; colorVar: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--muted)]">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-2 font-mono">
          <span
            className="inline-block h-0.5 w-4"
            style={{
              backgroundColor: it.dashed ? 'transparent' : `var(${it.colorVar})`,
              borderTop: it.dashed ? `2px dashed var(${it.colorVar})` : undefined,
            }}
          />
          {it.label}
        </span>
      ))}
    </div>
  );
}

interface LabShellProps {
  stage: React.ReactNode;
  controls: React.ReactNode;
  equation?: string;
  legend?: { label: string; colorVar: string; dashed?: boolean }[];
  readouts?: ReadoutItem[];
  onReset?: () => void;
  stageFooter?: React.ReactNode;
  controlsFooter?: React.ReactNode;
}

export function LabShell({
  stage,
  controls,
  equation,
  legend,
  readouts,
  onReset,
  stageFooter,
  controlsFooter,
}: LabShellProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
      <div className="min-w-0 space-y-3">
        {stage}
        {(legend || stageFooter) && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
            {legend && <LegendRow items={legend} />}
            {stageFooter}
          </div>
        )}
      </div>

      <div className="studio-panel min-w-0 p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-[var(--border)] pb-3.5">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Persamaan Aktif
            </div>
            {equation && (
              <div className="mt-1 font-mono text-xs sm:text-[13px] font-semibold text-[var(--ink)] tabular-nums break-words">
                {equation}
              </div>
            )}
          </div>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              title="Kembalikan nilai awal"
              className="touch-target-pill inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] whitespace-nowrap shrink-0"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>

        <div className="space-y-1.5">{controls}</div>

        {readouts && readouts.length > 0 && <StatGrid items={readouts} />}

        {controlsFooter}
      </div>
    </div>
  );
}
