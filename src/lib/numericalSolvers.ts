import { numericDerivative, parse } from './graph';

export interface EliminationStep {
  col: number;
  pivotRow: number;
  swappedWith: number | null;
  pivotVal: number;
  operations: string[];
  augmentedSnapshot: number[][];
}

export interface JacobiEigenResult {
  symmetric: boolean;
  eigenvalues: number[];
  eigenvectors: number[][]; // columns are eigenvectors: eigenvectors[row][mode]
  positiveDefinite: boolean;
  semiPositiveDefinite: boolean;
  spectralCondition: number | null;
  iterations: number;
}

export interface LinearSystemResult {
  n: number;
  singular: boolean;
  singularReason: string | null;
  determinant: number;
  x: number[] | null;
  inverse: number[][] | null;
  residualInf: number | null;
  residualL2: number | null;
  normA1: number;
  normInv1: number | null;
  conditionNumber1: number | null;
  conditioning: 'baik' | 'sedang' | 'buruk' | 'singular';
  steps: EliminationStep[];
  eigen: JacobiEigenResult | null;
}

function matrixNorm1(M: number[][]): number {
  const n = M.length;
  let maxCol = 0;
  for (let j = 0; j < n; j++) {
    let colSum = 0;
    for (let i = 0; i < n; i++) {
      colSum += Math.abs(M[i][j]);
    }
    if (colSum > maxCol) maxCol = colSum;
  }
  return maxCol;
}

function computeInverse(A: number[][]): number[][] | null {
  const n = A.length;
  const aug = A.map((row, i) => [
    ...row.map((v) => Number(v) || 0),
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > maxVal) {
        maxVal = Math.abs(aug[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
    }
    const piv = aug[col][col];
    for (let j = 0; j < 2 * n; j++) aug[col][j] /= piv;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = aug[r][col];
      if (Math.abs(factor) < 1e-15) continue;
      for (let j = 0; j < 2 * n; j++) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }
  return aug.map((row) => row.slice(n));
}

export function computeJacobiEigen(A: number[][]): JacobiEigenResult {
  const n = A.length;
  let maxAsym = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      maxAsym = Math.max(maxAsym, Math.abs(A[i][j] - A[j][i]));
    }
  }
  if (maxAsym > 1e-7) {
    return {
      symmetric: false,
      eigenvalues: [],
      eigenvectors: [],
      positiveDefinite: false,
      semiPositiveDefinite: false,
      spectralCondition: null,
      iterations: 0,
    };
  }

  // Symmetrize slightly noisy inputs within tolerance
  const S = A.map((row, i) => row.map((v, j) => (i === j ? v : 0.5 * (v + A[j][i]))));
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0))
  );

  let iter = 0;
  const maxIter = 50 * n * n;
  for (; iter < maxIter; iter++) {
    let p = 0;
    let q = 1;
    let maxOff = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(S[i][j]);
        if (val > maxOff) {
          maxOff = val;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-11) break;

    const app = S[p][p];
    const aqq = S[q][q];
    const apq = S[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    S[p][p] = app - t * apq;
    S[q][q] = aqq + t * apq;
    S[p][q] = 0;
    S[q][p] = 0;

    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue;
      const srp = S[r][p];
      const srq = S[r][q];
      S[r][p] = c * srp - s * srq;
      S[p][r] = S[r][p];
      S[r][q] = s * srp + c * srq;
      S[q][r] = S[r][q];
    }

    for (let r = 0; r < n; r++) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
  }

  const pairs = Array.from({ length: n }, (_, idx) => ({
    lambda: S[idx][idx],
    vec: V.map((row) => row[idx]),
  })).sort((a, b) => b.lambda - a.lambda);

  const eigenvalues = pairs.map((p) => p.lambda);
  const eigenvectors = Array.from({ length: n }, (_, r) => pairs.map((p) => p.vec[r]));
  const minEig = Math.min(...eigenvalues);
  const maxAbs = Math.max(...eigenvalues.map((v) => Math.abs(v)));
  const minAbs = Math.min(...eigenvalues.map((v) => Math.abs(v)));

  return {
    symmetric: true,
    eigenvalues,
    eigenvectors,
    positiveDefinite: minEig > 1e-9,
    semiPositiveDefinite: minEig >= -1e-9,
    spectralCondition: minAbs > 1e-12 ? maxAbs / minAbs : null,
    iterations: iter,
  };
}

export function solveLinearSystem(matrixA: number[][], vecB: number[]): LinearSystemResult {
  const n = matrixA.length;
  const A = matrixA.map((r) => r.map((v) => (Number.isFinite(v) ? v : 0)));
  const b = vecB.map((v) => (Number.isFinite(v) ? v : 0));
  const normA1 = matrixNorm1(A);
  const eigen = computeJacobiEigen(A);

  // Build augmented copy [A | b]
  const aug = A.map((row, i) => [...row, b[i]]);
  const steps: EliminationStep[] = [];
  let swapSign = 1;
  let singular = false;
  let singularReason: string | null = null;

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > maxVal) {
        maxVal = Math.abs(aug[r][col]);
        pivotRow = r;
      }
    }

    let swappedWith: number | null = null;
    if (pivotRow !== col) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
      swapSign *= -1;
      swappedWith = pivotRow;
    }

    const pivotVal = aug[col][col];
    const ops: string[] = [];
    if (swappedWith !== null) {
      ops.push(`Tukar baris R${col + 1} ↔ R${swappedWith + 1} (pivoting parsial)`);
    }

    if (Math.abs(pivotVal) < 1e-12) {
      singular = true;
      const isZeroCol = aug.slice(col).every((row) => Math.abs(row[col]) < 1e-12);
      singularReason = isZeroCol
        ? `Pivot kolom ke-${col + 1} bernilai nol (kolom bebas / tidak ada kekakuan pada DOF-${col + 1}). Kemungkinan: struktur tidak tertumpu penuh (mekanisme) atau satu variabel tidak muncul.`
        : `Baris ke-${col + 1} merupakan kombinasi linear dari baris sebelumnya (persamaan duplikat atau ketergantungan linear).`;
      steps.push({
        col: col + 1,
        pivotRow: col + 1,
        swappedWith: swappedWith !== null ? swappedWith + 1 : null,
        pivotVal,
        operations: ops.length ? ops : [`Pivot ≈ 0 pada kolom ${col + 1}; eliminasi dihentikan.`],
        augmentedSnapshot: aug.map((r) => [...r]),
      });
      break;
    }

    for (let r = col + 1; r < n; r++) {
      const m = aug[r][col] / pivotVal;
      if (Math.abs(m) < 1e-15) continue;
      for (let j = col; j <= n; j++) {
        aug[r][j] -= m * aug[col][j];
      }
      aug[r][col] = 0;
      ops.push(`R${r + 1} ← R${r + 1} − (${m.toFixed(4)})·R${col + 1}`);
    }

    steps.push({
      col: col + 1,
      pivotRow: col + 1,
      swappedWith: swappedWith !== null ? swappedWith + 1 : null,
      pivotVal,
      operations: ops.length ? ops : [`Entri di bawah pivot kolom ${col + 1} sudah nol.`],
      augmentedSnapshot: aug.map((r) => [...r]),
    });
  }

  let det = swapSign;
  for (let i = 0; i < n; i++) det *= aug[i][i];
  if (singular) det = 0;

  if (singular) {
    return {
      n,
      singular: true,
      singularReason,
      determinant: 0,
      x: null,
      inverse: null,
      residualInf: null,
      residualL2: null,
      normA1,
      normInv1: null,
      conditionNumber1: null,
      conditioning: 'singular',
      steps,
      eigen,
    };
  }

  // Back substitution
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = aug[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= aug[i][j] * x[j];
    }
    x[i] = sum / aug[i][i];
  }

  const inverse = computeInverse(A);
  const normInv1 = inverse ? matrixNorm1(inverse) : null;
  const conditionNumber1 = normInv1 !== null ? normA1 * normInv1 : null;

  let residualInf = 0;
  let resSq = 0;
  for (let i = 0; i < n; i++) {
    let ax = 0;
    for (let j = 0; j < n; j++) ax += A[i][j] * x[j];
    const diff = Math.abs(ax - b[i]);
    if (diff > residualInf) residualInf = diff;
    resSq += diff * diff;
  }

  let conditioning: LinearSystemResult['conditioning'] = 'baik';
  if (conditionNumber1 === null) conditioning = 'singular';
  else if (conditionNumber1 > 1e6) conditioning = 'buruk';
  else if (conditionNumber1 > 1e3) conditioning = 'sedang';

  return {
    n,
    singular: false,
    singularReason: null,
    determinant: det,
    x,
    inverse,
    residualInf,
    residualL2: Math.sqrt(resSq),
    normA1,
    normInv1,
    conditionNumber1,
    conditioning,
    steps,
    eigen,
  };
}

export interface RootStep {
  iter: number;
  x: number;
  fx: number;
  aux: string;
  err: number | null;
}

export interface RootResult {
  ok: boolean;
  method: 'newton' | 'bisection';
  root: number | null;
  fxAtRoot: number | null;
  converged: boolean;
  message: string;
  steps: RootStep[];
}

export function solveRootNewton(
  expr: string,
  x0: number,
  tol = 1e-6,
  maxIter = 30
): RootResult {
  const fn = parse(expr);
  if (!fn) {
    return {
      ok: false,
      method: 'newton',
      root: null,
      fxAtRoot: null,
      converged: false,
      message: 'Ekspresi f(x) tidak valid.',
      steps: [],
    };
  }
  const f = (x: number) => fn(x, 0);
  const steps: RootStep[] = [];
  let x = x0;
  let converged = false;
  let message = 'Maksimum iterasi tercapai.';

  for (let k = 1; k <= maxIter; k++) {
    const fx = f(x);
    const dfx = numericDerivative(f, x, 1e-5);
    if (!Number.isFinite(fx) || !Number.isFinite(dfx)) {
      message = 'Fungsi atau turunannya tidak terdefinisi (NaN/∞) pada iterasi ini.';
      break;
    }
    if (Math.abs(dfx) < 1e-12) {
      steps.push({ iter: k, x, fx, aux: `f′=${dfx.toExponential(2)}`, err: null });
      message = 'Turunan f′(x) mendekati nol (garis singgung datar). Ubah tebakan awal x₀.';
      break;
    }
    const nextX = x - fx / dfx;
    const err = Math.abs(nextX - x);
    steps.push({
      iter: k,
      x,
      fx,
      aux: `f′=${dfx.toFixed(4)}`,
      err,
    });
    x = nextX;
    if (err <= tol || Math.abs(f(x)) <= tol * 0.1) {
      converged = true;
      message = `Konvergen dalam ${k} iterasi (|Δx| ≤ ${tol.toExponential(1)}).`;
      break;
    }
  }

  return {
    ok: true,
    method: 'newton',
    root: x,
    fxAtRoot: f(x),
    converged,
    message,
    steps,
  };
}

export function solveRootBisection(
  expr: string,
  aInit: number,
  bInit: number,
  tol = 1e-6,
  maxIter = 50
): RootResult {
  const fn = parse(expr);
  if (!fn) {
    return {
      ok: false,
      method: 'bisection',
      root: null,
      fxAtRoot: null,
      converged: false,
      message: 'Ekspresi f(x) tidak valid.',
      steps: [],
    };
  }
  const f = (x: number) => fn(x, 0);
  let a = Math.min(aInit, bInit);
  let b = Math.max(aInit, bInit);
  let fa = f(a);
  let fb = f(b);

  if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
    return {
      ok: false,
      method: 'bisection',
      root: null,
      fxAtRoot: null,
      converged: false,
      message: 'f(a) atau f(b) tidak terdefinisi pada batas interval.',
      steps: [],
    };
  }

  if (fa * fb > 0) {
    return {
      ok: false,
      method: 'bisection',
      root: null,
      fxAtRoot: null,
      converged: false,
      message: `Syarat tanda berlawanan tidak terpenuhi: f(${a}) = ${fa.toFixed(3)} dan f(${b}) = ${fb.toFixed(3)} bertanda sama.`,
      steps: [],
    };
  }

  const steps: RootStep[] = [];
  let mid = (a + b) / 2;
  let converged = false;
  let message = 'Maksimum iterasi tercapai.';

  for (let k = 1; k <= maxIter; k++) {
    mid = (a + b) / 2;
    const fm = f(mid);
    const halfWidth = (b - a) / 2;
    steps.push({
      iter: k,
      x: mid,
      fx: fm,
      aux: `[${a.toFixed(4)}, ${b.toFixed(4)}]`,
      err: halfWidth,
    });
    if (Math.abs(fm) <= tol * 0.1 || halfWidth <= tol) {
      converged = true;
      message = `Konvergen dalam ${k} iterasi pada interval [${a.toFixed(5)}, ${b.toFixed(5)}].`;
      break;
    }
    if (fa * fm <= 0) {
      b = mid;
      fb = fm;
    } else {
      a = mid;
      fa = fm;
    }
  }

  return {
    ok: true,
    method: 'bisection',
    root: mid,
    fxAtRoot: f(mid),
    converged,
    message,
    steps,
  };
}

export interface OdeStep {
  step: number;
  x: number;
  y: number;
  k1: number;
  k2: number;
  k3: number;
  k4: number;
}

export interface OdeResult {
  ok: boolean;
  error?: string;
  steps: OdeStep[];
}

export function solveOdeRk4(
  exprXY: string,
  x0: number,
  y0: number,
  xEnd: number,
  hRaw: number
): OdeResult {
  const transformed = (exprXY || '').replace(/\by\b/gi, 't');
  const fn = parse(transformed);
  if (!fn) {
    return { ok: false, error: 'Ekspresi dy/dx = f(x, y) tidak valid.', steps: [] };
  }
  const f = (x: number, y: number) => fn(x, y);

  if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(xEnd) || xEnd === x0) {
    return { ok: false, error: 'Pastikan x₀, y₀ valid dan x_akhir ≠ x₀.', steps: [] };
  }
  const span = Math.abs(xEnd - x0);
  const hMag = Math.max(1e-4, Math.abs(hRaw));
  const totalSteps = Math.min(400, Math.max(1, Math.round(span / hMag)));
  const h = (xEnd - x0) / totalSteps;

  const steps: OdeStep[] = [];
  let x = x0;
  let y = y0;

  for (let i = 0; i < totalSteps; i++) {
    const k1 = f(x, y);
    const k2 = f(x + 0.5 * h, y + 0.5 * h * k1);
    const k3 = f(x + 0.5 * h, y + 0.5 * h * k2);
    const k4 = f(x + h, y + h * k3);
    if (![k1, k2, k3, k4].every(Number.isFinite)) {
      return { ok: false, error: `Solusi divergen atau NaN pada x = ${x.toFixed(3)}.`, steps };
    }
    steps.push({ step: i, x, y, k1, k2, k3, k4 });
    y = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    x = x0 + (i + 1) * h;
  }
  const lastK = f(x, y);
  steps.push({ step: totalSteps, x, y, k1: lastK, k2: lastK, k3: lastK, k4: lastK });

  return { ok: true, steps };
}

export interface RegressionResult {
  ok: boolean;
  error?: string;
  coeffs: number[]; // [c0, c1] or [c0, c1, c2]
  equationText: string;
  r2: number;
  rmse: number;
  predictReg: (x: number) => number;
  predictLagrange: (x: number) => number;
  predictPiecewise: (x: number) => number;
}

export function computeRegressionAndInterp(
  rawPoints: { x: number; y: number }[],
  degree: 1 | 2
): RegressionResult {
  const pts = [...rawPoints].filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x);
  if (pts.length < degree + 1) {
    return {
      ok: false,
      error: `Minimal diperlukan ${degree + 1} titik data (x, y) untuk regresi orde ${degree}.`,
      coeffs: [],
      equationText: '',
      r2: 0,
      rmse: 0,
      predictReg: () => NaN,
      predictLagrange: () => NaN,
      predictPiecewise: () => NaN,
    };
  }

  const m = degree + 1;
  const A = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  const b = new Array<number>(m).fill(0);

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < m; c++) {
      A[r][c] = pts.reduce((acc, p) => acc + Math.pow(p.x, r + c), 0);
    }
    b[r] = pts.reduce((acc, p) => acc + p.y * Math.pow(p.x, r), 0);
  }

  const solved = solveLinearSystem(A, b);
  if (solved.singular || !solved.x) {
    return {
      ok: false,
      error: 'Titik-titik x tidak boleh identik semuanya (matriks normal singular).',
      coeffs: [],
      equationText: '',
      r2: 0,
      rmse: 0,
      predictReg: () => NaN,
      predictLagrange: () => NaN,
      predictPiecewise: () => NaN,
    };
  }

  const coeffs = solved.x;
  const predictReg = (x: number) => coeffs.reduce((sum, c, idx) => sum + c * Math.pow(x, idx), 0);

  const meanY = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const ssTot = pts.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = pts.reduce((s, p) => s + (p.y - predictReg(p.x)) ** 2, 0);
  const r2 = ssTot > 1e-12 ? 1 - ssRes / ssTot : 1;
  const rmse = Math.sqrt(ssRes / pts.length);

  const equationText =
    degree === 1
      ? `y = ${coeffs[1].toFixed(4)}·x ${coeffs[0] >= 0 ? '+' : '−'} ${Math.abs(coeffs[0]).toFixed(4)}`
      : `y = ${coeffs[2].toFixed(4)}·x² ${coeffs[1] >= 0 ? '+' : '−'} ${Math.abs(coeffs[1]).toFixed(4)}·x ${
          coeffs[0] >= 0 ? '+' : '−'
        } ${Math.abs(coeffs[0]).toFixed(4)}`;

  const predictLagrange = (x: number) => {
    const sample = pts.slice(0, 10); // cap at 10 nodes to avoid extreme Runge blowup
    let total = 0;
    for (let i = 0; i < sample.length; i++) {
      let term = sample[i].y;
      for (let j = 0; j < sample.length; j++) {
        if (i === j) continue;
        const denom = sample[i].x - sample[j].x;
        if (Math.abs(denom) < 1e-12) return NaN;
        term *= (x - sample[j].x) / denom;
      }
      total += term;
    }
    return total;
  };

  const predictPiecewise = (x: number) => {
    if (x <= pts[0].x) {
      const dx = pts[1].x - pts[0].x || 1;
      return pts[0].y + ((pts[1].y - pts[0].y) / dx) * (x - pts[0].x);
    }
    if (x >= pts[pts.length - 1].x) {
      const k = pts.length - 1;
      const dx = pts[k].x - pts[k - 1].x || 1;
      return pts[k].y + ((pts[k].y - pts[k - 1].y) / dx) * (x - pts[k].x);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      if (x >= pts[i].x && x <= pts[i + 1].x) {
        const dx = pts[i + 1].x - pts[i].x || 1;
        return pts[i].y + ((pts[i + 1].y - pts[i].y) / dx) * (x - pts[i].x);
      }
    }
    return NaN;
  };

  return {
    ok: true,
    coeffs,
    equationText,
    r2,
    rmse,
    predictReg,
    predictLagrange,
    predictPiecewise,
  };
}
