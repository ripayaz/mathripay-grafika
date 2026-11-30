export type UnitSystem = 'SI' | 'Imperial';

export type MechPropertyCategory =
  | 'force'
  | 'torque'
  | 'pressure'
  | 'power'
  | 'length'
  | 'velocity';

export interface MechUnitDef {
  id: string;
  symbol: string;
  label: string;
  system: 'SI' | 'Imperial' | 'Metrik';
  /** Multiplicative factor to convert 1 unit -> canonical SI base (N, N·m, Pa, W, m, m/s) */
  toBase: number;
}

export interface MechCategoryMeta {
  id: MechPropertyCategory;
  label: string;
  baseSymbol: string;
  units: MechUnitDef[];
}

export const MECH_UNIT_CATEGORIES: Record<MechPropertyCategory, MechCategoryMeta> = {
  force: {
    id: 'force',
    label: 'Gaya (Force)',
    baseSymbol: 'N',
    units: [
      { id: 'N', symbol: 'N', label: 'Newton', system: 'SI', toBase: 1 },
      { id: 'kN', symbol: 'kN', label: 'Kilonewton', system: 'SI', toBase: 1e3 },
      { id: 'kgf', symbol: 'kgf', label: 'Kilogram-force', system: 'Metrik', toBase: 9.80665 },
      { id: 'lbf', symbol: 'lbf', label: 'Pound-force', system: 'Imperial', toBase: 4.4482216152605 },
      { id: 'kip', symbol: 'kip', label: 'Kilopound-force', system: 'Imperial', toBase: 4448.2216152605 },
    ],
  },
  torque: {
    id: 'torque',
    label: 'Torsi & Momen (Torque)',
    baseSymbol: 'N·m',
    units: [
      { id: 'N·m', symbol: 'N·m', label: 'Newton-meter', system: 'SI', toBase: 1 },
      { id: 'kN·m', symbol: 'kN·m', label: 'Kilonewton-meter', system: 'SI', toBase: 1e3 },
      { id: 'kgf·m', symbol: 'kgf·m', label: 'Kilogram-force meter', system: 'Metrik', toBase: 9.80665 },
      { id: 'lbf·ft', symbol: 'lbf·ft', label: 'Pound-foot', system: 'Imperial', toBase: 1.3558179483314 },
      { id: 'lbf·in', symbol: 'lbf·in', label: 'Pound-inch', system: 'Imperial', toBase: 0.1129848290276 },
    ],
  },
  pressure: {
    id: 'pressure',
    label: 'Tekanan & Tegangan (Pressure / Stress)',
    baseSymbol: 'Pa',
    units: [
      { id: 'Pa', symbol: 'Pa', label: 'Pascal (N/m²)', system: 'SI', toBase: 1 },
      { id: 'kPa', symbol: 'kPa', label: 'Kilopascal', system: 'SI', toBase: 1e3 },
      { id: 'MPa', symbol: 'MPa', label: 'Megapascal (N/mm²)', system: 'SI', toBase: 1e6 },
      { id: 'bar', symbol: 'bar', label: 'Bar', system: 'Metrik', toBase: 1e5 },
      { id: 'psi', symbol: 'psi', label: 'Pound per sq inch', system: 'Imperial', toBase: 6894.757293168361 },
      { id: 'ksi', symbol: 'ksi', label: 'Kilopound per sq inch', system: 'Imperial', toBase: 6894757.293168361 },
      { id: 'kgf/cm²', symbol: 'kgf/cm²', label: 'Technical Atmosphere', system: 'Metrik', toBase: 98066.5 },
    ],
  },
  power: {
    id: 'power',
    label: 'Daya Mekanis (Power)',
    baseSymbol: 'W',
    units: [
      { id: 'W', symbol: 'W', label: 'Watt', system: 'SI', toBase: 1 },
      { id: 'kW', symbol: 'kW', label: 'Kilowatt', system: 'SI', toBase: 1e3 },
      { id: 'MW', symbol: 'MW', label: 'Megawatt', system: 'SI', toBase: 1e6 },
      { id: 'hp', symbol: 'hp', label: 'Horsepower (Mech)', system: 'Imperial', toBase: 745.6998715822702 },
      { id: 'PS', symbol: 'PS', label: 'Metric Horsepower', system: 'Metrik', toBase: 735.49875 },
    ],
  },
  length: {
    id: 'length',
    label: 'Panjang & Diameter (Length)',
    baseSymbol: 'm',
    units: [
      { id: 'mm', symbol: 'mm', label: 'Milimeter', system: 'SI', toBase: 1e-3 },
      { id: 'cm', symbol: 'cm', label: 'Sentimeter', system: 'SI', toBase: 1e-2 },
      { id: 'm', symbol: 'm', label: 'Meter', system: 'SI', toBase: 1 },
      { id: 'in', symbol: 'in', label: 'Inch', system: 'Imperial', toBase: 0.0254 },
      { id: 'ft', symbol: 'ft', label: 'Foot', system: 'Imperial', toBase: 0.3048 },
    ],
  },
  velocity: {
    id: 'velocity',
    label: 'Kecepatan Linear (Velocity)',
    baseSymbol: 'm/s',
    units: [
      { id: 'm/s', symbol: 'm/s', label: 'Meter per detik', system: 'SI', toBase: 1 },
      { id: 'km/h', symbol: 'km/jam', label: 'Kilometer per jam', system: 'SI', toBase: 1 / 3.6 },
      { id: 'ft/s', symbol: 'ft/s', label: 'Feet per second', system: 'Imperial', toBase: 0.3048 },
      { id: 'fpm', symbol: 'ft/min', label: 'Feet per minute', system: 'Imperial', toBase: 0.3048 / 60 },
    ],
  },
};

export const MECH_CATEGORY_ORDER: MechPropertyCategory[] = [
  'force',
  'torque',
  'pressure',
  'power',
  'length',
  'velocity',
];

export function convertMechUnit(
  value: number,
  category: MechPropertyCategory,
  fromUnitId: string,
  toUnitId: string
): number {
  if (!Number.isFinite(value)) return NaN;
  const units = MECH_UNIT_CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const toUnit = units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) return NaN;
  const baseValue = value * fromUnit.toBase;
  return baseValue / toUnit.toBase;
}

export function convertAllInCategory(
  value: number,
  category: MechPropertyCategory,
  fromUnitId: string
): { unit: MechUnitDef; value: number }[] {
  const units = MECH_UNIT_CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === fromUnitId) || units[0];
  const baseValue = Number.isFinite(value) ? value * fromUnit.toBase : NaN;
  return units.map((unit) => ({
    unit,
    value: Number.isFinite(baseValue) ? baseValue / unit.toBase : NaN,
  }));
}

export function formatConvertedNumber(val: number): string {
  if (!Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 1e-4) return val.toExponential(3);
  if (abs >= 1000) return val.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  if (abs >= 100) return val.toFixed(1);
  if (abs >= 10) return val.toFixed(2);
  if (abs >= 1) return val.toFixed(3);
  return val.toFixed(4);
}

// Direct SI -> display helpers for the 3D simulation system switcher
export function displayForce(newtons: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    const lbf = convertMechUnit(newtons, 'force', 'N', 'lbf');
    if (Math.abs(lbf) >= 2000) return { val: lbf / 1000, unit: 'kip', digits: 2 };
    return { val: lbf, unit: 'lbf', digits: Math.abs(lbf) >= 100 ? 0 : 1 };
  }
  if (Math.abs(newtons) >= 1000) return { val: newtons / 1000, unit: 'kN', digits: 2 };
  return { val: newtons, unit: 'N', digits: 0 };
}

export function displayTorque(newtonMeters: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    const lbfft = convertMechUnit(newtonMeters, 'torque', 'N·m', 'lbf·ft');
    return { val: lbfft, unit: 'lbf·ft', digits: Math.abs(lbfft) >= 100 ? 0 : 1 };
  }
  return { val: newtonMeters, unit: 'N·m', digits: Math.abs(newtonMeters) >= 100 ? 0 : 1 };
}

export function displayPressureMpa(mpa: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    const psi = convertMechUnit(mpa, 'pressure', 'MPa', 'psi');
    if (Math.abs(psi) >= 5000) return { val: psi / 1000, unit: 'ksi', digits: 2 };
    return { val: psi, unit: 'psi', digits: 0 };
  }
  return { val: mpa, unit: 'MPa', digits: 1 };
}

export function displayLengthMm(mm: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    return { val: convertMechUnit(mm, 'length', 'mm', 'in'), unit: 'in', digits: 2 };
  }
  return { val: mm, unit: 'mm', digits: 0 };
}

export function displayVelocityMs(ms: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    return { val: convertMechUnit(ms, 'velocity', 'm/s', 'ft/s'), unit: 'ft/s', digits: 1 };
  }
  return { val: ms, unit: 'm/s', digits: 2 };
}

export function displayAccelMs2(ms2: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    return { val: ms2 / 0.3048, unit: 'ft/s²', digits: 0 };
  }
  return { val: ms2, unit: 'm/s²', digits: 0 };
}

export function displayPowerKw(kw: number, sys: UnitSystem): { val: number; unit: string; digits: number } {
  if (sys === 'Imperial') {
    const hp = convertMechUnit(kw, 'power', 'kW', 'hp');
    return { val: hp, unit: 'hp', digits: Math.abs(hp) >= 100 ? 0 : 1 };
  }
  if (Math.abs(kw) >= 1000) return { val: kw / 1000, unit: 'MW', digits: 2 };
  return { val: kw, unit: 'kW', digits: 1 };
}
