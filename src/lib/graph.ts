export interface ViewBox {
  x: [number, number];
  y: [number, number];
}

export interface GraphContext {
  c: CanvasRenderingContext2D;
  X: (x: number) => number;
  Y: (y: number) => number;
  w: number;
  h: number;
  col: (name: string) => string;
  view: ViewBox;
  curve: (f: (x: number) => number, color?: string, lw?: number, dash?: number[]) => void;
  path: (pts: [number, number][], color?: string, lw?: number, dash?: number[], close?: boolean) => void;
  line: (xa: number, ya: number, xb: number, yb: number, color?: string, lw?: number, dash?: number[]) => void;
  poly: (pts: [number, number][], fill?: string, color?: string, lw?: number) => void;
  dot: (x: number, y: number, color?: string, r?: number, hollow?: boolean) => void;
  label: (x: number, y: number, text: string, color?: string, dx?: number, dy?: number) => void;
  arrow: (xa: number, ya: number, xb: number, yb: number, color?: string, lw?: number) => void;
  shadeBetween: (
    fTop: (x: number) => number,
    fBot: (x: number) => number,
    a: number,
    b: number,
    fill?: string,
    steps?: number
  ) => void;
}

export const css = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export const fmt = (v: number, d = 2): string => {
  if (!Number.isFinite(v)) return '—';
  const rounded = Math.round(v * 10 ** d) / 10 ** d;
  return Object.is(rounded, -0) ? '0' : String(rounded);
};

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-9)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

export function render(
  cv: HTMLCanvasElement,
  view: ViewBox,
  draw?: (g: GraphContext) => void
): void {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (!w || !h) return;

  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  if (!c) return;

  c.setTransform(dpr, 0, 0, dpr, 0, 0);

  const [x0, x1] = view.x;
  const [y0, y1] = view.y;
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w;
  const Y = (y: number) => h - ((y - y0) / (y1 - y0)) * h;
  const col = (name: string) => css('--cv-' + name);

  c.fillStyle = col('bg') || '#0f172a';
  c.fillRect(0, 0, w, h);

  const sx = niceStep((x1 - x0) / Math.max(w / 72, 2));
  const sy = niceStep((y1 - y0) / Math.max(h / 48, 2));

  c.font = '11px "JetBrains Mono", monospace';
  c.lineWidth = 1;

  const ax = Math.min(Math.max(X(0), 4), w - 34);
  const ay = Math.min(Math.max(Y(0), 14), h - 6);

  const gridCol = col('grid-major') || col('grid');
  for (let i = Math.ceil(x0 / sx) * sx; i <= x1 + sx * 1e-6; i += sx) {
    c.strokeStyle = gridCol;
    c.beginPath();
    c.moveTo(X(i), 0);
    c.lineTo(X(i), h);
    c.stroke();
    if (Math.abs(i) > sx * 0.25) {
      c.fillStyle = col('text');
      c.fillText(String(+i.toFixed(6)), X(i) + 3, ay - 4);
    }
  }

  for (let i = Math.ceil(y0 / sy) * sy; i <= y1 + sy * 1e-6; i += sy) {
    c.strokeStyle = gridCol;
    c.beginPath();
    c.moveTo(0, Y(i));
    c.lineTo(w, Y(i));
    c.stroke();
    if (Math.abs(i) > sy * 0.25) {
      c.fillStyle = col('text');
      c.fillText(String(+i.toFixed(6)), ax + 5, Y(i) - 3);
    }
  }

  // Primary axes
  c.strokeStyle = col('axis');
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, Y(0));
  c.lineTo(w, Y(0));
  c.moveTo(X(0), 0);
  c.lineTo(X(0), h);
  c.stroke();

  const stroke = (color: string, lw: number, dash?: number[]) => {
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.setLineDash(dash || []);
  };

  const g: GraphContext = {
    c,
    X,
    Y,
    w,
    h,
    col,
    view,
    curve(f, color = col('f1'), lw = 2.6, dash) {
      stroke(color, lw, dash);
      c.beginPath();
      let on = false;
      let py = 0;
      for (let p = 0; p <= w; p += 1) {
        const y = f(x0 + (p / w) * (x1 - x0));
        const sy2 = Y(y);
        if (!Number.isFinite(y) || Math.abs(sy2) > 1e5 || (on && Math.abs(sy2 - py) > h * 1.4)) {
          on = false;
          continue;
        }
        if (on) c.lineTo(p, sy2);
        else c.moveTo(p, sy2);
        on = true;
        py = sy2;
      }
      c.stroke();
      c.setLineDash([]);
    },
    path(pts, color = col('f1'), lw = 2.4, dash, close) {
      if (!pts.length) return;
      stroke(color, lw, dash);
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
      if (close) c.closePath();
      c.stroke();
      c.setLineDash([]);
    },
    line(xa, ya, xb, yb, color = col('f1'), lw = 2.4, dash) {
      g.path(
        [
          [xa, ya],
          [xb, yb],
        ],
        color,
        lw,
        dash
      );
    },
    poly(pts, fill, color, lw = 1.8) {
      if (!pts.length) return;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
      c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (color) {
        stroke(color, lw);
        c.stroke();
      }
    },
    dot(x, y, color = col('pt'), r = 5.5, hollow = false) {
      c.beginPath();
      c.arc(X(x), Y(y), r, 0, Math.PI * 2);
      if (hollow) {
        c.fillStyle = col('bg');
        c.fill();
        stroke(color, 2.2);
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    },
    label(x, y, text, color = col('text'), dx = 8, dy = -8) {
      c.font = '600 12px "JetBrains Mono", monospace';
      c.fillStyle = color;
      c.fillText(text, X(x) + dx, Y(y) + dy);
      c.font = '11px "JetBrains Mono", monospace';
    },
    arrow(xa, ya, xb, yb, color = col('f1'), lw = 2.8) {
      g.line(xa, ya, xb, yb, color, lw);
      const a = Math.atan2(Y(yb) - Y(ya), X(xb) - X(xa));
      const L = 11;
      c.beginPath();
      c.moveTo(X(xb), Y(yb));
      c.lineTo(X(xb) - L * Math.cos(a - 0.38), Y(yb) - L * Math.sin(a - 0.38));
      c.lineTo(X(xb) - L * Math.cos(a + 0.38), Y(yb) - L * Math.sin(a + 0.38));
      c.closePath();
      c.fillStyle = color;
      c.fill();
    },
    shadeBetween(fTop, fBot, a, b, fill = col('area'), steps = 120) {
      if (a === b) return;
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      c.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = lo + ((hi - lo) * i) / steps;
        const y = fTop(x);
        const py = Number.isFinite(y) ? Y(y) : Y(0);
        if (i === 0) c.moveTo(X(x), py);
        else c.lineTo(X(x), py);
      }
      for (let i = steps; i >= 0; i--) {
        const x = lo + ((hi - lo) * i) / steps;
        const y = fBot(x);
        const py = Number.isFinite(y) ? Y(y) : Y(0);
        c.lineTo(X(x), py);
      }
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    },
  };

  draw?.(g);
}

const FN_RE = /\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|abs|exp|floor|ceil|sign|max|min)\b/g;

export type MathFn = (x: number, t?: number) => number;

function compileMathExpr(s: string, vars: readonly string[]): ((...args: number[]) => number) | null {
  const src = (s || '')
    .replace(/θ/g, 'theta')
    .replace(/π/g, 'pi')
    .toLowerCase()
    .trim();
  if (!src) return null;

  const sortedVars = [...vars].sort((a, b) => b.length - a.length);
  const varAlt = sortedVars.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const wordWhitelist = new RegExp(
    `\\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|abs|exp|floor|ceil|sign|max|min|log|ln|pi|e${varAlt ? `|${varAlt}` : ''})\\b`,
    'g'
  );

  const stripped = src.replace(wordWhitelist, '').replace(/[\d+\-*/^().,\s]/g, '');
  if (stripped !== '') return null;

  let jsExpr = src
    .replace(/\^/g, '**')
    .replace(/(\d)(?=[a-z(])/g, '$1*')
    .replace(/\)(?=[\da-z(])/g, ')*');

  if (varAlt) {
    const varCallRe = new RegExp(`\\b(${varAlt})\\b(?=[(\\d])`, 'g');
    jsExpr = jsExpr.replace(varCallRe, '$1*');
  }

  jsExpr = jsExpr
    .replace(/\bln\b/g, 'Math.log')
    .replace(/\blog\b/g, 'Math.log10')
    .replace(FN_RE, 'Math.$1')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E');

  try {
    // eslint-disable-next-line no-new-func
    const f = new Function(...vars, `return ${jsExpr};`) as (...args: number[]) => number;
    const probe = vars.map((_, idx) => 1.15 + idx * 0.37);
    f(...probe);
    return f;
  } catch {
    return null;
  }
}

export function parse(s: string): MathFn | null {
  const fn = compileMathExpr(s, ['x', 't']);
  if (!fn) return null;
  return (x: number, t = 0) => fn(x, t);
}

export function parseVars<T extends readonly string[]>(
  s: string,
  vars: T
): ((...args: number[]) => number) | null {
  return compileMathExpr(s, vars);
}

export function roots(h: (x: number) => number, x0: number, x1: number, N = 1200): number[] {
  const r: number[] = [];
  let px = x0;
  let py = h(x0);
  for (let i = 1; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    const y = h(x);
    if (
      Number.isFinite(py) &&
      Number.isFinite(y) &&
      py * y <= 0 &&
      !(py === 0 && r.length && Math.abs(r[r.length - 1] - px) < 1e-5)
    ) {
      let a = px;
      let b = x;
      let fa = py;
      for (let k = 0; k < 50; k++) {
        const m = (a + b) / 2;
        const fm = h(m);
        if (fa * fm <= 0) b = m;
        else {
          a = m;
          fa = fm;
        }
      }
      const m = (a + b) / 2;
      if (Math.abs(h(m)) < 1e-3 && !r.some((q) => Math.abs(q - m) < 1e-5)) {
        r.push(m);
      }
    }
    px = x;
    py = y;
  }
  return r;
}

export function numericDerivative(f: (x: number) => number, x: number, h = 1e-4): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

export function secondDerivative(f: (x: number) => number, x: number, h = 1e-3): number {
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}

export function findExtrema(
  f: (x: number) => number,
  x0: number,
  x1: number,
  N = 500
): { x: number; y: number; kind: 'Maks' | 'Min' }[] {
  const xs = roots((x) => numericDerivative(f, x, 1e-4), x0, x1, N);
  const out: { x: number; y: number; kind: 'Maks' | 'Min' }[] = [];
  for (const x of xs) {
    const y = f(x);
    const d2 = secondDerivative(f, x, 1e-3);
    if (!Number.isFinite(y) || !Number.isFinite(d2) || Math.abs(d2) < 1e-4) continue;
    out.push({ x, y, kind: d2 < 0 ? 'Maks' : 'Min' });
  }
  return out;
}

export function rk4FieldTrace(
  F: (x: number, y: number) => number,
  x0: number,
  y0: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  step = 0.06,
  maxSteps = 320
): [number, number][] {
  const march = (dir: 1 | -1): [number, number][] => {
    const pts: [number, number][] = [];
    let x = x0;
    let y = y0;
    const padX = (xMax - xMin) * 0.15;
    const padY = (yMax - yMin) * 0.35;
    for (let i = 0; i < maxSteps; i++) {
      if (x < xMin - padX || x > xMax + padX || y < yMin - padY || y > yMax + padY) break;
      const k1 = F(x, y);
      if (!Number.isFinite(k1)) break;
      const h = dir * Math.min(step, step / Math.max(1, Math.hypot(1, k1) * 0.45));
      const k2 = F(x + 0.5 * h, y + 0.5 * h * k1);
      const k3 = F(x + 0.5 * h, y + 0.5 * h * k2);
      const k4 = F(x + h, y + h * k3);
      if (!Number.isFinite(k2) || !Number.isFinite(k3) || !Number.isFinite(k4)) break;
      const ny = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      const nx = x + h;
      if (!Number.isFinite(ny) || Math.abs(ny - y) > (yMax - yMin) * 0.5) break;
      x = nx;
      y = ny;
      pts.push([x, y]);
    }
    return pts;
  };

  const back = march(-1).reverse();
  const fwd = march(1);
  return [...back, [x0, y0], ...fwd];
}

export function drawPolarGrid(g: GraphContext, maxR = 6): void {
  const { c, X, Y, col } = g;
  const ringStep = maxR <= 2 ? 0.5 : maxR <= 5 ? 1 : maxR <= 12 ? 2 : 5;
  c.save();
  c.strokeStyle = col('grid-major') || col('grid');
  c.lineWidth = 1;
  c.setLineDash([3, 3]);

  const pxPerUnitX = Math.abs(X(1) - X(0));
  const pxPerUnitY = Math.abs(Y(0) - Y(1));
  const cx = X(0);
  const cy = Y(0);

  for (let r = ringStep; r <= maxR + ringStep * 0.5; r += ringStep) {
    c.beginPath();
    c.ellipse(cx, cy, r * pxPerUnitX, r * pxPerUnitY, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = col('text');
    c.font = '10px "JetBrains Mono", monospace';
    c.fillText(`r=${fmt(r, 1)}`, X(r) + 3, cy - 3);
  }

  for (let deg = 0; deg < 360; deg += 30) {
    if (deg % 90 === 0) continue;
    const rad = (deg * Math.PI) / 180;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(X(maxR * Math.cos(rad)), Y(maxR * Math.sin(rad)));
    c.stroke();
  }
  c.setLineDash([]);
  c.restore();
}

export function simpsonIntegral(f: (x: number) => number, a: number, b: number, n = 100): number {
  if (a === b) return 0;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / steps;
  let sum = f(a) + f(b);
  for (let i = 1; i < steps; i++) {
    const y = f(a + i * h);
    if (!Number.isFinite(y)) return NaN;
    sum += (i % 2 === 0 ? 2 : 4) * y;
  }
  return (sum * h) / 3;
}
