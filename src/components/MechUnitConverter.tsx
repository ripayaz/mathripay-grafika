import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import {
  MECH_CATEGORY_ORDER,
  MECH_UNIT_CATEGORIES,
  convertAllInCategory,
  convertMechUnit,
  formatConvertedNumber,
  type MechPropertyCategory,
} from '../lib/mechUnits';

export interface SimQuickSample {
  label: string;
  category: MechPropertyCategory;
  unitId: string;
  value: number;
}

interface MechUnitConverterProps {
  defaultCategory?: MechPropertyCategory;
  samples?: SimQuickSample[];
  testId?: string;
}

export default function MechUnitConverter({
  defaultCategory = 'torque',
  samples = [],
  testId = 'mech-unit-converter',
}: MechUnitConverterProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<MechPropertyCategory>(defaultCategory);
  const [inputText, setInputText] = useState<string>(() => {
    const first = samples.find((s) => s.category === defaultCategory) ?? samples[0];
    return first ? String(Number(first.value.toFixed(3))) : '100';
  });
  const [fromUnit, setFromUnit] = useState<string>(() => {
    const first = samples.find((s) => s.category === defaultCategory);
    return first ? first.unitId : MECH_UNIT_CATEGORIES[defaultCategory].units[0].id;
  });
  const [toUnit, setToUnit] = useState<string>(() => {
    const units = MECH_UNIT_CATEGORIES[defaultCategory].units;
    return units.find((u) => u.system === 'Imperial')?.id || units[units.length - 1].id;
  });

  const meta = MECH_UNIT_CATEGORIES[category];
  const numericVal = Number.parseFloat(inputText.replace(',', '.'));

  const convertedDirect = useMemo(
    () => convertMechUnit(numericVal, category, fromUnit, toUnit),
    [numericVal, category, fromUnit, toUnit]
  );

  const allTargets = useMemo(
    () => convertAllInCategory(numericVal, category, fromUnit),
    [numericVal, category, fromUnit]
  );

  const handleCategoryChange = (nextCat: MechPropertyCategory) => {
    setCategory(nextCat);
    const units = MECH_UNIT_CATEGORIES[nextCat].units;
    const sample = samples.find((s) => s.category === nextCat);
    if (sample) {
      setFromUnit(sample.unitId);
      setInputText(String(Number(sample.value.toFixed(3))));
    } else {
      setFromUnit(units[0].id);
    }
    const imp = units.find((u) => u.system === 'Imperial' && u.id !== (sample?.unitId ?? units[0].id));
    setToUnit(imp ? imp.id : units[units.length - 1].id);
  };

  const handleLoadSample = (s: SimQuickSample) => {
    setCategory(s.category);
    setFromUnit(s.unitId);
    setInputText(String(Number(s.value.toFixed(3))));
    const units = MECH_UNIT_CATEGORIES[s.category].units;
    const target = units.find((u) => u.system === 'Imperial' && u.id !== s.unitId) || units.find((u) => u.id !== s.unitId);
    if (target) setToUnit(target.id);
    if (!open) setOpen(true);
  };

  const handleSwap = () => {
    const prevFrom = fromUnit;
    const prevTo = toUnit;
    setFromUnit(prevTo);
    setToUnit(prevFrom);
    if (Number.isFinite(convertedDirect)) {
      setInputText(String(Number(convertedDirect.toPrecision(5))));
    }
  };

  return (
    <div
      data-testid={testId}
      className="border-t border-[var(--border)] pt-4"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-left transition-colors hover:border-[var(--border-strong)]"
      >
        <div className="min-w-0 flex items-center gap-2">
          <ArrowLeftRight size={14} className="shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-[var(--ink)]">
              Konverter Satuan Teknik Mesin
            </div>
            <div className="truncate font-mono text-[10.5px] text-[var(--muted)] tabular-nums">
              Gaya · Torsi · Tekanan/Tegangan · Daya · Kecepatan
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
          {open ? 'Tutup' : 'Buka'}
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-3 rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          {/* Quick sample injectors from live 3D simulation */}
          {samples.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Sparkles size={11} className="text-[var(--accent)]" />
                Ambil Nilai Simulasi Saat Ini
              </div>
              <div className="flex flex-wrap gap-1.5">
                {samples.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => handleLoadSample(s)}
                    className="min-h-[34px] rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] tabular-nums"
                  >
                    {s.label}: {formatConvertedNumber(s.value)} {s.unitId}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Property Category Switcher */}
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
            {MECH_CATEGORY_ORDER.map((catId) => {
              const active = category === catId;
              const shortLabel =
                catId === 'force'
                  ? 'Gaya'
                  : catId === 'torque'
                    ? 'Torsi'
                    : catId === 'pressure'
                      ? 'Tekanan'
                      : catId === 'power'
                        ? 'Daya'
                        : catId === 'length'
                          ? 'Panjang'
                          : 'Laju';
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => handleCategoryChange(catId)}
                  className={`min-h-[34px] rounded-md px-1.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          {/* Bidirectional Input & Target Selector */}
          <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            <div className="space-y-1">
              <label htmlFor={`${testId}-val`} className="block text-[10.5px] font-medium text-[var(--muted)]">
                Dari ({meta.label.split(' (')[0]})
              </label>
              <div className="flex gap-1.5">
                <input
                  id={`${testId}-val`}
                  type="number"
                  step="any"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[38px] w-full min-w-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                />
                <select
                  aria-label="Satuan asal"
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="min-h-[38px] shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs font-semibold text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {meta.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              title="Tukar satuan asal & tujuan"
              className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeftRight size={14} />
            </button>

            <div className="space-y-1">
              <label htmlFor={`${testId}-to`} className="block text-[10.5px] font-medium text-[var(--muted)]">
                Hasil Konversi
              </label>
              <div className="flex items-center gap-1.5">
                <div
                  data-testid={`${testId}-result`}
                  className="flex min-h-[38px] flex-1 min-w-0 items-center rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent)] tabular-nums truncate"
                >
                  {formatConvertedNumber(convertedDirect)}
                </div>
                <select
                  id={`${testId}-to`}
                  aria-label="Satuan tujuan"
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="min-h-[38px] shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs font-semibold text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {meta.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Multi-Unit Equivalence Matrix */}
          <div className="grid grid-cols-2 gap-1.5 border-t border-[var(--border)] pt-2.5 sm:grid-cols-3">
            {allTargets.map(({ unit, value }) => (
              <div
                key={unit.id}
                className={`rounded border px-2 py-1.5 font-mono tabular-nums ${
                  unit.id === fromUnit
                    ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
                  <span>{unit.symbol}</span>
                  <span>{unit.system}</span>
                </div>
                <div className="truncate text-[11.5px] font-semibold text-[var(--ink)]">
                  {formatConvertedNumber(value)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
