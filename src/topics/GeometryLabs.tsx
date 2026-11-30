import React, { useState } from 'react';
import Graph from '../components/Graph';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function Matriks() {
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(0.6);
  const [c, setC] = useState(0.3);
  const [d, setD] = useState(1.4);

  const det = a * d - b * c;
  const transformed: [number, number][] = [
    [0, 0],
    [a, c],
    [a + b, c + d],
    [b, d],
  ];

  return (
    <LabShell
      equation={`A = [[${fmt(a)}, ${fmt(b)}], [${fmt(c)}, ${fmt(d)}]]`}
      onReset={() => {
        setA(1.5);
        setB(0.6);
        setC(0.3);
        setD(1.4);
      }}
      legend={[
        { label: 'Persegi satuan awal', colorVar: '--cv-axis', dashed: true },
        { label: 'Bayangan transformasi', colorVar: '--cv-f1' },
        { label: 'Basis î & ĵ baru', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          testId="lab-graph-matriks"
          view={{ x: [-4, 5], y: [-4, 5] }}
          draw={(g) => {
            g.path(
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ],
              g.col('axis'),
              1.6,
              [5, 4],
              true
            );
            g.poly(transformed, g.col('area'), g.col('f1'), 2.2);
            g.arrow(0, 0, a, c, g.col('f2'), 2.6);
            g.arrow(0, 0, b, d, g.col('f3'), 2.6);
            g.label(a, c, `î′(${fmt(a)},${fmt(c)})`, g.col('f2'), 6, 12);
            g.label(b, d, `ĵ′(${fmt(b)},${fmt(d)})`, g.col('f3'), 6, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="a" label="Elemen a" value={a} min={-2.5} max={2.5} step={0.1} onChange={setA} />
          <Slider id="b" label="Elemen b" value={b} min={-2.5} max={2.5} step={0.1} onChange={setB} />
          <Slider id="c" label="Elemen c" value={c} min={-2.5} max={2.5} step={0.1} onChange={setC} />
          <Slider id="d" label="Elemen d" value={d} min={-2.5} max={2.5} step={0.1} onChange={setD} />
        </>
      }
      readouts={[
        { label: 'Determinan (ad − bc)', value: fmt(det), tone: Math.abs(det) < 0.05 ? 'danger' : 'accent' },
        { label: 'Faktor Luas |det|', value: `${fmt(Math.abs(det))}×` },
        { label: 'Orientasi Ruang', value: det > 0.05 ? 'Normal (searah)' : det < -0.05 ? 'Terbalik (refleksi)' : 'Singular (kolaps)' },
        { label: 'Punya Invers?', value: Math.abs(det) > 0.05 ? 'Ya (Non-singular)' : 'Tidak (det = 0)' },
      ]}
    />
  );
}

export function Vektor() {
  const [ux, setUx] = useState(3);
  const [uy, setUy] = useState(1.5);
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(3);

  const magU = Math.hypot(ux, uy);
  const magV = Math.hypot(vx, vy);
  const dot = ux * vx + uy * vy;
  const cosTheta = magU > 0 && magV > 0 ? Math.min(1, Math.max(-1, dot / (magU * magV))) : 1;
  const deg = (Math.acos(cosTheta) * 180) / Math.PI;
  const projScalar = magV > 0 ? dot / (magV * magV) : 0;
  const projX = projScalar * vx;
  const projY = projScalar * vy;

  return (
    <LabShell
      equation={`u = (${fmt(ux)}, ${fmt(uy)})  ·  v = (${fmt(vx)}, ${fmt(vy)})`}
      onReset={() => {
        setUx(3);
        setUy(1.5);
        setVx(1);
        setVy(3);
      }}
      legend={[
        { label: 'Vektor u', colorVar: '--cv-f1' },
        { label: 'Vektor v', colorVar: '--cv-f2' },
        { label: 'Resultan u + v', colorVar: '--cv-f3' },
        { label: 'Proyeksi u ke v', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-vektor"
          view={{ x: [-5, 7], y: [-5, 7] }}
          draw={(g) => {
            g.line(ux, uy, ux + vx, uy + vy, g.col('axis'), 1.2, [4, 4]);
            g.line(vx, vy, ux + vx, uy + vy, g.col('axis'), 1.2, [4, 4]);
            g.line(ux, uy, projX, projY, g.col('tan'), 1.4, [3, 3]);
            g.arrow(0, 0, projX, projY, g.col('tan'), 2);
            g.arrow(0, 0, ux + vx, uy + vy, g.col('f3'), 2.4);
            g.arrow(0, 0, ux, uy, g.col('f1'), 3);
            g.arrow(0, 0, vx, vy, g.col('f2'), 3);
            g.label(ux, uy, 'u', g.col('f1'), 6, -8);
            g.label(vx, vy, 'v', g.col('f2'), 6, -8);
            g.label(ux + vx, uy + vy, 'u+v', g.col('f3'), 6, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="ux" label="uₓ" value={ux} min={-4} max={4} step={0.5} onChange={setUx} />
          <Slider id="uy" label="uᵧ" value={uy} min={-4} max={4} step={0.5} onChange={setUy} />
          <Slider id="vx" label="vₓ" value={vx} min={-4} max={4} step={0.5} onChange={setVx} />
          <Slider id="vy" label="vᵧ" value={vy} min={-4} max={4} step={0.5} onChange={setVy} />
        </>
      }
      readouts={[
        { label: 'Dot Product (u · v)', value: fmt(dot), tone: Math.abs(dot) < 0.05 ? 'success' : 'accent' },
        { label: 'Sudut θ', value: `${fmt(deg, 1)}°` },
        { label: 'Panjang |u| & |v|', value: `${fmt(magU)} & ${fmt(magV)}` },
        { label: 'Proyeksi u pada v', value: `(${fmt(projX)}, ${fmt(projY)})` },
      ]}
    />
  );
}

export function Lingkaran() {
  const [p, setP] = useState(1);
  const [q, setQ] = useState(0.5);
  const [r, setR] = useState(3);
  const [ang, setAng] = useState(45);

  const rad = (ang * Math.PI) / 180;
  const tx = p + r * Math.cos(rad);
  const ty = q + r * Math.sin(rad);

  const pts: [number, number][] = Array.from({ length: 121 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    return [p + r * Math.cos(a), q + r * Math.sin(a)];
  });

  // Tangent vector perpendicular to (cos rad, sin rad) is (-sin rad, cos rad)
  const dx = -Math.sin(rad);
  const dy = Math.cos(rad);

  return (
    <LabShell
      equation={`(x ${p >= 0 ? '−' : '+'} ${fmt(Math.abs(p))})² + (y ${q >= 0 ? '−' : '+'} ${fmt(Math.abs(q))})² = ${fmt(r * r)}`}
      onReset={() => {
        setP(1);
        setQ(0.5);
        setR(3);
        setAng(45);
      }}
      legend={[
        { label: 'Keliling lingkaran', colorVar: '--cv-f1' },
        { label: 'Jari-jari r', colorVar: '--cv-f2' },
        { label: 'Garis singgung (90°)', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-lingkaran"
          view={{ x: [-7, 7], y: [-6, 6] }}
          draw={(g) => {
            g.poly(pts, g.col('area'), g.col('f1'), 2.6);
            g.line(p, q, tx, ty, g.col('f2'), 2.2);
            g.line(tx - 3 * dx, ty - 3 * dy, tx + 3 * dx, ty + 3 * dy, g.col('tan'), 2);
            g.dot(p, q, g.col('f1'), 5);
            g.dot(tx, ty, g.col('tan'), 5.5);
            g.label(p, q, `P(${fmt(p)}, ${fmt(q)})`, g.col('f1'), 8, 14);
          }}
        />
      }
      controls={
        <>
          <Slider id="p" label="Pusat p (x)" value={p} min={-4} max={4} step={0.5} onChange={setP} />
          <Slider id="q" label="Pusat q (y)" value={q} min={-3} max={3} step={0.5} onChange={setQ} />
          <Slider id="r" label="Jari-jari r" value={r} min={1} max={5} step={0.2} onChange={setR} />
          <Slider id="ang" label="Sudut singgung" value={ang} min={0} max={360} step={5} unit="°" onChange={setAng} />
        </>
      }
      readouts={[
        { label: 'Keliling (2πr)', value: fmt(2 * Math.PI * r), tone: 'accent' },
        { label: 'Luas (πr²)', value: fmt(Math.PI * r * r), tone: 'success' },
        { label: 'Titik Singgung', value: `(${fmt(tx)}, ${fmt(ty)})` },
        { label: 'Jari-jari r²', value: fmt(r * r) },
      ]}
    />
  );
}

export function Transformasi() {
  const [mode, setMode] = useState<'trans' | 'refl' | 'rot' | 'dil'>('rot');
  const [tx, setTx] = useState(2);
  const [ty, setTy] = useState(1);
  const [axis, setAxis] = useState<'x' | 'y' | 'yx'>('y');
  const [angle, setAngle] = useState(90);
  const [k, setK] = useState(1.5);

  const orig: [number, number][] = [
    [1, 1],
    [3.5, 1],
    [1.8, 3],
  ];

  const transformPt = ([x, y]: [number, number]): [number, number] => {
    if (mode === 'trans') return [x + tx, y + ty];
    if (mode === 'refl') {
      if (axis === 'x') return [x, -y];
      if (axis === 'y') return [-x, y];
      return [y, x];
    }
    if (mode === 'rot') {
      const r = (angle * Math.PI) / 180;
      return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
    }
    return [x * k, y * k];
  };

  const img = orig.map(transformPt);
  const names = ['A', 'B', 'C'];

  return (
    <LabShell
      equation={
        mode === 'trans'
          ? `T = (${fmt(tx)}, ${fmt(ty)})`
          : mode === 'refl'
            ? `Refleksi sumbu ${axis === 'yx' ? 'y = x' : axis}`
            : mode === 'rot'
              ? `Rotasi θ = ${angle}° terhadap O(0,0)`
              : `Dilatasi [O, k = ${fmt(k)}]`
      }
      onReset={() => {
        setMode('rot');
        setAngle(90);
        setTx(2);
        setTy(1);
        setK(1.5);
      }}
      legend={[
        { label: 'Bangun awal ABC', colorVar: '--cv-f1' },
        { label: 'Bayangan A′B′C′', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          testId="lab-graph-transformasi"
          view={{ x: [-7, 7], y: [-6, 6] }}
          draw={(g) => {
            if (mode === 'refl' && axis === 'yx') {
              g.line(-6, -6, 6, 6, g.col('tan'), 1.5, [5, 4]);
            }
            g.poly(orig, g.col('area'), g.col('f1'), 2.2);
            g.poly(img, g.col('area2'), g.col('f2'), 2.5);
            orig.forEach((p, i) => {
              g.dot(p[0], p[1], g.col('f1'), 4.5);
              g.label(p[0], p[1], names[i], g.col('f1'), 5, -6);
              g.dot(img[i][0], img[i][1], g.col('f2'), 4.5);
              g.label(img[i][0], img[i][1], `${names[i]}′`, g.col('f2'), 6, -6);
            });
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'trans', label: 'Translasi' },
                { value: 'refl', label: 'Refleksi' },
                { value: 'rot', label: 'Rotasi' },
                { value: 'dil', label: 'Dilatasi' },
              ]}
            />
          </div>
          {mode === 'trans' && (
            <>
              <Slider id="tx" label="Geser x" value={tx} min={-4} max={4} step={0.5} onChange={setTx} />
              <Slider id="ty" label="Geser y" value={ty} min={-4} max={4} step={0.5} onChange={setTy} />
            </>
          )}
          {mode === 'refl' && (
            <Segmented
              value={axis}
              onChange={setAxis}
              options={[
                { value: 'x', label: 'Sumbu x' },
                { value: 'y', label: 'Sumbu y' },
                { value: 'yx', label: 'Garis y = x' },
              ]}
            />
          )}
          {mode === 'rot' && (
            <Slider id="rot" label="Sudut θ" value={angle} min={-180} max={180} step={15} unit="°" onChange={setAngle} />
          )}
          {mode === 'dil' && (
            <Slider id="k" label="Skala k" value={k} min={-2} max={2.5} step={0.25} onChange={setK} />
          )}
        </>
      }
      readouts={[
        { label: 'Bayangan A′', value: `(${fmt(img[0][0])}, ${fmt(img[0][1])})`, tone: 'accent' },
        { label: 'Bayangan B′', value: `(${fmt(img[1][0])}, ${fmt(img[1][1])})` },
        { label: 'Bayangan C′', value: `(${fmt(img[2][0])}, ${fmt(img[2][1])})` },
        { label: 'Faktor Luas', value: mode === 'dil' ? `${fmt(k * k)}×` : '1× (Isometri)' },
      ]}
    />
  );
}

export function Kerucut() {
  const [kind, setKind] = useState<'elips' | 'hiperbola'>('elips');
  const [a, setA] = useState(4);
  const [b, setB] = useState(2.5);

  const major = kind === 'elips' ? Math.max(a, b) : a;
  const minor = kind === 'elips' ? Math.min(a, b) : b;
  const c = kind === 'elips' ? Math.sqrt(Math.max(0, major * major - minor * minor)) : Math.sqrt(a * a + b * b);
  const ecc = c / major;
  const horizontal = kind === 'hiperbola' || a >= b;

  return (
    <LabShell
      equation={
        kind === 'elips'
          ? `x²/${fmt(a * a)} + y²/${fmt(b * b)} = 1`
          : `x²/${fmt(a * a)} − y²/${fmt(b * b)} = 1`
      }
      onReset={() => {
        setKind('elips');
        setA(4);
        setB(2.5);
      }}
      legend={[
        { label: kind === 'elips' ? 'Kurva Elips' : 'Kurva Hiperbola', colorVar: '--cv-f1' },
        { label: 'Titik Fokus F₁, F₂', colorVar: '--cv-tan' },
        ...(kind === 'hiperbola' ? [{ label: 'Garis Asimtot ±(b/a)x', colorVar: '--cv-f2', dashed: true }] : []),
      ]}
      stage={
        <Graph
          testId="lab-graph-kerucut"
          view={{ x: [-8, 8], y: [-6, 6] }}
          draw={(g) => {
            if (kind === 'elips') {
              const pts: [number, number][] = Array.from({ length: 140 }, (_, i) => {
                const t = (i / 139) * Math.PI * 2;
                return [a * Math.cos(t), b * Math.sin(t)];
              });
              g.poly(pts, g.col('area'), g.col('f1'), 2.6);
              if (horizontal) {
                g.dot(-c, 0, g.col('tan'), 5.5);
                g.dot(c, 0, g.col('tan'), 5.5);
                g.label(-c, 0, 'F₁', g.col('tan'), -14, -10);
                g.label(c, 0, 'F₂', g.col('tan'), 8, -10);
              } else {
                g.dot(0, -c, g.col('tan'), 5.5);
                g.dot(0, c, g.col('tan'), 5.5);
                g.label(0, -c, 'F₁', g.col('tan'), 8, 12);
                g.label(0, c, 'F₂', g.col('tan'), 8, -10);
              }
            } else {
              // Asymptotes
              g.curve((x) => (b / a) * x, g.col('f2'), 1.5, [5, 4]);
              g.curve((x) => -(b / a) * x, g.col('f2'), 1.5, [5, 4]);
              // Right and left branches
              g.curve((x) => (Math.abs(x) >= a ? b * Math.sqrt((x * x) / (a * a) - 1) : NaN), g.col('f1'), 2.8);
              g.curve((x) => (Math.abs(x) >= a ? -b * Math.sqrt((x * x) / (a * a) - 1) : NaN), g.col('f1'), 2.8);
              g.dot(-c, 0, g.col('tan'), 5.5);
              g.dot(c, 0, g.col('tan'), 5.5);
              g.label(-c, 0, 'F₁', g.col('tan'), -16, -10);
              g.label(c, 0, 'F₂', g.col('tan'), 8, -10);
            }
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <Segmented
              value={kind}
              onChange={setKind}
              options={[
                { value: 'elips', label: 'Elips' },
                { value: 'hiperbola', label: 'Hiperbola' },
              ]}
            />
          </div>
          <Slider id="a" label="Semi-sumbu a" value={a} min={1} max={6} step={0.25} onChange={setA} />
          <Slider id="b" label="Semi-sumbu b" value={b} min={1} max={5} step={0.25} onChange={setB} />
        </>
      }
      readouts={[
        { label: 'Jarak Fokus (c)', value: fmt(c, 3), tone: 'accent' },
        { label: 'Eksentrisitas (e)', value: fmt(ecc, 3), tone: 'success' },
        { label: 'Sumbu Utama', value: horizontal ? 'Horizontal (Sumbu x)' : 'Vertikal (Sumbu y)' },
        { label: kind === 'elips' ? 'Luas Elips (πab)' : 'Asimtot', value: kind === 'elips' ? fmt(Math.PI * a * b) : `y = ±${fmt(b / a)}x` },
      ]}
    />
  );
}

export function SegitigaTrig() {
  const [sideB, setSideB] = useState(5.5); // base along x-axis from A(0,0) to C(b,0)
  const [sideA, setSideA] = useState(4.2); // side from A(0,0) to B
  const [angleADeg, setAngleADeg] = useState(52); // angle at A

  const radA = (angleADeg * Math.PI) / 180;
  const bx = sideA * Math.cos(radA);
  const by = sideA * Math.sin(radA);
  const cx = sideB;
  const cy = 0;

  // Law of cosines for third side c (opposite A, connecting B and C)
  const sideC = Math.sqrt(sideA * sideA + sideB * sideB - 2 * sideA * sideB * Math.cos(radA));
  const area = 0.5 * sideA * sideB * Math.sin(radA);
  const perim = sideA + sideB + sideC;
  const angleB = (Math.acos(Math.max(-1, Math.min(1, (sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC)))) * 180) / Math.PI;
  const angleC = 180 - angleADeg - angleB;
  const circumR = sideC / (2 * Math.sin(radA));

  // Shift centroid near origin for nice graph framing
  const ox = -(0 + bx + cx) / 3;
  const oy = -(0 + by + cy) / 3;

  return (
    <LabShell
      equation={`c² = a² + b² − 2ab cos(${angleADeg}°) → c = ${fmt(sideC, 2)}`}
      onReset={() => {
        setSideB(5.5);
        setSideA(4.2);
        setAngleADeg(52);
      }}
      legend={[
        { label: 'Segitiga ABC & luas bidang', colorVar: '--cv-f1' },
        { label: 'Tinggi segitiga h', colorVar: '--cv-f2', dashed: true },
        { label: 'Titik sudut A, B, C', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-segitiga"
          view={{ x: [-5.5, 5.5], y: [-4, 4.5] }}
          draw={(g) => {
            const A: [number, number] = [ox, oy];
            const B: [number, number] = [bx + ox, by + oy];
            const C: [number, number] = [cx + ox, cy + oy];
            g.poly([A, B, C], g.col('area'), g.col('f1'), 2.8);
            // Altitude line from B perpendicular to base AC
            g.line(B[0], B[1], B[0], A[1], g.col('f2'), 1.8, [5, 4]);
            g.dot(A[0], A[1], g.col('tan'), 5.5);
            g.dot(B[0], B[1], g.col('tan'), 5.5);
            g.dot(C[0], C[1], g.col('tan'), 5.5);
            g.label(A[0], A[1], `A (${angleADeg}°)`, g.col('tan'), -34, 16);
            g.label(B[0], B[1], `B (${angleB.toFixed(1)}°)`, g.col('tan'), -18, -12);
            g.label(C[0], C[1], `C (${angleC.toFixed(1)}°)`, g.col('tan'), 6, 16);
            g.label((A[0] + C[0]) / 2, A[1], `b=${fmt(sideB, 1)}`, g.col('f1'), -10, 16);
            g.label((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, `a=${fmt(sideA, 1)}`, g.col('f1'), -32, -4);
            g.label((B[0] + C[0]) / 2, (B[1] + C[1]) / 2, `c=${fmt(sideC, 2)}`, g.col('f1'), 10, -4);
          }}
        />
      }
      controls={
        <>
          <Slider id="tri-a" label="Sisi a (AB)" value={sideA} min={1.5} max={7} step={0.1} onChange={setSideA} />
          <Slider id="tri-b" label="Sisi Alas b (AC)" value={sideB} min={2} max={8} step={0.1} onChange={setSideB} />
          <Slider id="tri-ang" label="Sudut Apit ∠A" value={angleADeg} min={15} max={150} step={1} unit="°" onChange={setAngleADeg} />
        </>
      }
      readouts={[
        { label: 'Sisi Ketiga c (BC)', value: fmt(sideC, 3), tone: 'accent' },
        { label: 'Luas Segitiga (½ab sin A)', value: fmt(area, 2), tone: 'success' },
        { label: 'Keliling · Jari-jari Luar R', value: `${fmt(perim, 2)} · R=${fmt(circumR, 2)}` },
        { label: 'Jenis Segitiga', value: Math.max(angleADeg, angleB, angleC) > 90.5 ? 'Tumpul' : Math.abs(Math.max(angleADeg, angleB, angleC) - 90) < 0.8 ? 'Siku-siku' : 'Lancip' },
      ]}
    />
  );
}

