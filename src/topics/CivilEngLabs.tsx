import React, { useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function AnalisisBalok() {
  const [supportType, setSupportType] = useState<'simple' | 'cantilever'>('simple');
  const [L, setL] = useState(8); // m
  const [P, setP] = useState(24); // kN
  const [aRatio, setARatio] = useState(0.5); // fraction of L
  const [q, setQ] = useState(6); // kN/m
  const [EI, setEI] = useState(12000); // kN.m^2

  const a = Math.max(0.4, Math.min(L - 0.2, aRatio * L));
  const b = L - a;

  let ra = 0;
  let rb = 0;
  let maWall = 0;

  if (supportType === 'simple') {
    ra = (q * L) / 2 + (P * b) / L;
    rb = (q * L) / 2 + (P * a) / L;
  } else {
    ra = q * L + P;
    maWall = -(q * L * L) / 2 - P * a;
  }

  const evalV = (x: number): number => {
    if (x < 0 || x > L) return NaN;
    if (supportType === 'simple') {
      return ra - q * x - (x >= a ? P : 0);
    }
    return ra - q * x - (x >= a ? P : 0);
  };

  const evalM = (x: number): number => {
    if (x < 0 || x > L) return NaN;
    if (supportType === 'simple') {
      return ra * x - 0.5 * q * x * x - (x >= a ? P * (x - a) : 0);
    }
    return maWall + ra * x - 0.5 * q * x * x - (x >= a ? P * (x - a) : 0);
  };

  // Sample extrema & deflection numerically
  let vMax = 0;
  let mMaxAbs = 0;
  let mMaxSigned = 0;
  for (let i = 0; i <= 200; i++) {
    const x = (i / 200) * L;
    const v = Math.abs(evalV(x));
    const m = evalM(x);
    if (v > vMax) vMax = v;
    if (Math.abs(m) > mMaxAbs) {
      mMaxAbs = Math.abs(m);
      mMaxSigned = m;
    }
  }

  // Approximate max deflection (mm) using standard superposition formulas
  let deflMm = 0;
  if (supportType === 'simple') {
    const deflQ = (5 * q * Math.pow(L, 4)) / (384 * EI);
    const cMax = Math.max(a, b);
    const deflP = (P * Math.min(a, b) * Math.pow(L * L - Math.min(a, b) * Math.min(a, b), 1.5)) / (9 * Math.sqrt(3) * L * EI);
    deflMm = (deflQ + (cMax > 0 ? deflP : 0)) * 1000;
  } else {
    const deflQ = (q * Math.pow(L, 4)) / (8 * EI);
    const deflP = (P * a * a * (3 * L - a)) / (6 * EI);
    deflMm = (deflQ + deflP) * 1000;
  }
  const allowDeflMm = (L * 1000) / 360;
  const deflOk = deflMm <= allowDeflMm;

  const yBoundV = Math.max(20, Math.ceil((vMax * 1.25) / 10) * 10);
  const yBoundM = Math.max(20, Math.ceil((mMaxAbs * 1.25) / 10) * 10);
  const yScale = Math.max(yBoundV, yBoundM);

  return (
    <LabShell
      equation={`L = ${L} m · P = ${P} kN @ ${fmt(a, 1)} m · q = ${q} kN/m`}
      onReset={() => {
        setSupportType('simple');
        setL(8);
        setP(24);
        setARatio(0.5);
        setQ(6);
        setEI(12000);
      }}
      legend={[
        { label: 'Gaya Geser V(x) [kN]', colorVar: '--cv-f1' },
        { label: 'Momen Lentur M(x) [kN·m]', colorVar: '--cv-f2' },
        { label: 'Kurva Defleksi Balok', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-beam"
            draw={(ctx, w, h, theme) => {
              const padL = 54;
              const padR = 40;
              const bw = w - padL - padR;
              const beamY = 88;
              const toX = (xm: number) => padL + (xm / L) * bw;

              // Distributed load q arrows
              if (q > 0) {
                ctx.strokeStyle = theme.f1;
                ctx.fillStyle = theme.f1;
                ctx.lineWidth = 1.4;
                const count = 14;
                const qH = 12 + (q / 25) * 18;
                ctx.beginPath();
                ctx.moveTo(padL, beamY - qH);
                ctx.lineTo(padL + bw, beamY - qH);
                ctx.stroke();
                for (let i = 0; i <= count; i++) {
                  const ax = padL + (i / count) * bw;
                  ctx.beginPath();
                  ctx.moveTo(ax, beamY - qH);
                  ctx.lineTo(ax, beamY - 6);
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.moveTo(ax, beamY - 4);
                  ctx.lineTo(ax - 3, beamY - 10);
                  ctx.lineTo(ax + 3, beamY - 10);
                  ctx.closePath();
                  ctx.fill();
                }
                ctx.font = '10px "JetBrains Mono", monospace';
                ctx.fillText(`q = ${q} kN/m`, padL + 6, beamY - qH - 6);
              }

              // Point load P arrow
              if (P > 0) {
                const px = toX(a);
                ctx.strokeStyle = theme.f2;
                ctx.fillStyle = theme.f2;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(px, beamY - 56);
                ctx.lineTo(px, beamY - 6);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(px, beamY - 3);
                ctx.lineTo(px - 5, beamY - 13);
                ctx.lineTo(px + 5, beamY - 13);
                ctx.closePath();
                ctx.fill();
                ctx.font = 'bold 11px "JetBrains Mono", monospace';
                ctx.fillText(`P=${P}kN`, Math.min(w - 64, px + 6), beamY - 42);
              }

              // Reference beam axis
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(padL, beamY);
              ctx.lineTo(padL + bw, beamY);
              ctx.stroke();

              // Deflected elastic curve (exaggerated)
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              const maxVisSag = Math.min(34, (deflMm / Math.max(5, allowDeflMm)) * 18);
              for (let i = 0; i <= 60; i++) {
                const u = i / 60;
                const sag =
                  supportType === 'simple'
                    ? Math.sin(Math.PI * u) * maxVisSag
                    : Math.pow(u, 1.8) * maxVisSag;
                const px = padL + u * bw;
                const py = beamY + sag;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();

              // Supports
              ctx.fillStyle = theme.ink;
              ctx.strokeStyle = theme.ink;
              ctx.lineWidth = 2;
              if (supportType === 'simple') {
                // Pin at A
                ctx.beginPath();
                ctx.moveTo(padL, beamY + 2);
                ctx.lineTo(padL - 9, beamY + 18);
                ctx.lineTo(padL + 9, beamY + 18);
                ctx.closePath();
                ctx.stroke();
                // Roller at B
                ctx.beginPath();
                ctx.arc(padL + bw, beamY + 10, 7, 0, Math.PI * 2);
                ctx.stroke();
              } else {
                // Fixed wall on left
                ctx.fillRect(padL - 10, beamY - 24, 10, 48);
              }

              ctx.fillStyle = theme.success;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(`R_A=${ra.toFixed(1)} kN`, padL - 12, h - 18);
              if (supportType === 'simple') {
                ctx.fillText(`R_B=${rb.toFixed(1)} kN`, padL + bw - 52, h - 18);
              } else {
                ctx.fillStyle = theme.f2;
                ctx.fillText(`M_jepit=${maWall.toFixed(1)} kN·m`, padL + 110, h - 18);
              }
            }}
          />
          <Graph
            height={235}
            testId="lab-graph-beam"
            view={{ x: [-0.4, L + 0.5], y: [-yScale, yScale] }}
            draw={(g) => {
              g.shadeBetween(evalM, () => 0, 0, L, g.col('area'), 120);
              g.curve(evalV, g.col('f1'), 2.6);
              g.curve(evalM, g.col('f2'), 2.6);
              g.dot(a, evalM(a), g.col('tan'), 5);
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Tipe Tumpuan Balok</div>
            <Segmented
              value={supportType}
              onChange={setSupportType}
              options={[
                { value: 'simple', label: 'Sendi–Rol (Simple)' },
                { value: 'cantilever', label: 'Kantilever (Jepit)' },
              ]}
            />
          </div>
          <Slider id="span" label="Bentang (L)" value={L} min={3} max={12} step={0.5} unit="m" onChange={setL} />
          <Slider id="pointP" label="Beban P" value={P} min={0} max={80} step={2} unit="kN" onChange={setP} />
          <Slider
            id="posA"
            label="Posisi P (a/L)"
            value={aRatio}
            min={0.15}
            max={0.95}
            step={0.05}
            onChange={setARatio}
            formatValue={(v) => `${fmt(v * L, 1)} m`}
          />
          <Slider id="distQ" label="Beban Merata q" value={q} min={0} max={25} step={1} unit="kN/m" onChange={setQ} />
          <Slider id="ei" label="Kekakuan EI" value={EI} min={5000} max={30000} step={1000} unit="kN·m²" onChange={setEI} />
        </>
      }
      readouts={[
        { label: 'Gaya Geser Maks |V|', value: `${vMax.toFixed(1)} kN`, tone: 'accent' },
        { label: 'Momen Lentur Ekstrem', value: `${mMaxSigned.toFixed(1)} kN·m`, tone: 'warning' },
        {
          label: 'Defleksi Maks δ',
          value: `${deflMm.toFixed(1)} mm (${deflOk ? '● AMAN' : '▲ > L/360'})`,
          tone: deflOk ? 'success' : 'danger',
        },
        {
          label: supportType === 'simple' ? 'Reaksi R_A / R_B' : 'Reaksi R_A / M_A',
          value: supportType === 'simple' ? `${ra.toFixed(1)} / ${rb.toFixed(1)} kN` : `${ra.toFixed(1)} kN / ${maWall.toFixed(1)}`,
        },
      ]}
    />
  );
}

export function TekananTanah() {
  const [sigma1, setSigma1] = useState(210); // kPa
  const [sigma3, setSigma3] = useState(70); // kPa
  const [cohesion, setCohesion] = useState(20); // kPa
  const [phiDeg, setPhiDeg] = useState(28); // deg
  const [wallH, setWallH] = useState(4.5); // m
  const [gammaSoil, setGammaSoil] = useState(18.5); // kN/m3

  const effS3 = Math.min(sigma3, sigma1 - 10);
  const center = (sigma1 + effS3) / 2;
  const radius = (sigma1 - effS3) / 2;
  const phiRad = (phiDeg * Math.PI) / 180;

  // Distance from Mohr center to Mohr-Coulomb envelope τ = c + σ tan φ
  const tauStrengthAtCenter = cohesion * Math.cos(phiRad) + center * Math.sin(phiRad);
  const sfShear = tauStrengthAtCenter / Math.max(1e-6, radius);
  const isSafe = sfShear >= 1.25;

  // Rankine active earth pressure
  const ka = Math.pow(Math.tan(((45 - phiDeg / 2) * Math.PI) / 180), 2);
  const sigmaActiveBot = Math.max(0, gammaSoil * wallH * ka - 2 * cohesion * Math.sqrt(ka));
  const paTotal = Math.max(0, 0.5 * sigmaActiveBot * wallH);

  const viewMaxX = Math.max(300, Math.ceil((sigma1 * 1.25) / 50) * 50);
  const viewMaxY = Math.max(140, Math.ceil((radius * 1.6) / 20) * 20);

  return (
    <LabShell
      equation={`σ₁=${sigma1} kPa · σ₃=${effS3} kPa · τ_f = ${cohesion} + σ tan(${phiDeg}°)`}
      onReset={() => {
        setSigma1(210);
        setSigma3(70);
        setCohesion(20);
        setPhiDeg(28);
        setWallH(4.5);
        setGammaSoil(18.5);
      }}
      legend={[
        { label: 'Lingkaran Mohr (σ, τ)', colorVar: '--cv-f1' },
        { label: 'Selubung Keruntuhan Mohr–Coulomb', colorVar: isSafe ? '--cv-f3' : '--cv-f2' },
        { label: 'Tegangan Utama σ₃ & σ₁', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-mohr"
          view={{ x: [-20, viewMaxX], y: [-viewMaxY * 0.55, viewMaxY] }}
          draw={(g) => {
            // Mohr circle top and bottom
            const upper = (s: number) => {
              const d = radius * radius - (s - center) * (s - center);
              return d >= 0 ? Math.sqrt(d) : NaN;
            };
            const lower = (s: number) => {
              const d = radius * radius - (s - center) * (s - center);
              return d >= 0 ? -Math.sqrt(d) : NaN;
            };
            g.curve(upper, g.col('f1'), 2.8);
            g.curve(lower, g.col('f1'), 2.0, [4, 4]);

            // Failure envelope
            const env = (s: number) => (s >= 0 ? cohesion + s * Math.tan(phiRad) : NaN);
            g.curve(env, isSafe ? g.col('f3') : g.col('f2'), 2.6);

            g.dot(effS3, 0, g.col('tan'), 5);
            g.label(effS3, 0, `σ₃=${effS3}`, g.col('tan'), 4, 14);
            g.dot(sigma1, 0, g.col('tan'), 5);
            g.label(sigma1, 0, `σ₁=${sigma1}`, g.col('tan'), -38, 14);
            g.dot(center, radius, g.col('f1'), 5);
            g.label(center, radius, `τ_maks=${radius.toFixed(0)} kPa`, g.col('f1'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <Slider id="s1" label="Tegangan Utama σ₁" value={sigma1} min={80} max={360} step={10} unit="kPa" onChange={setSigma1} />
          <Slider id="s3" label="Tegangan Samping σ₃" value={effS3} min={20} max={180} step={5} unit="kPa" onChange={setSigma3} />
          <Slider id="coh" label="Kohesi Tanah (c)" value={cohesion} min={0} max={60} step={2} unit="kPa" onChange={setCohesion} />
          <Slider id="phi" label="Sudut Geser (φ)" value={phiDeg} min={15} max={42} step={1} unit="°" onChange={setPhiDeg} />
          <Slider id="wallH" label="Tinggi Dinding H" value={wallH} min={2} max={8} step={0.5} unit="m" onChange={setWallH} />
          <Slider id="gamma" label="Berat Isi γ" value={gammaSoil} min={15} max={22} step={0.5} unit="kN/m³" onChange={setGammaSoil} />
        </>
      }
      readouts={[
        {
          label: 'Stabilitas Geser (SF)',
          value: `${sfShear.toFixed(2)} (${isSafe ? '● AMAN' : '▲ KRITIS'})`,
          tone: isSafe ? 'success' : 'danger',
        },
        { label: 'Koefisien Aktif Rankine Kₐ', value: ka.toFixed(3), tone: 'accent' },
        { label: 'Gaya Tekanan Aktif Pₐ', value: `${paTotal.toFixed(1)} kN/m`, tone: 'warning' },
        { label: 'Geser Maksimum τ_maks', value: `${radius.toFixed(1)} kPa` },
      ]}
    />
  );
}

export function BetonBertulang() {
  const [bMm, setBMm] = useState(300); // width mm
  const [hMm, setHMm] = useState(500); // height mm
  const [fcMpa, setFcMpa] = useState(25); // concrete compressive strength MPa
  const [fyMpa, setFyMpa] = useState(400); // rebar yield MPa
  const [nBars, setNBars] = useState(4); // number of tension bars
  const [barDiaMm, setBarDiaMm] = useState(19); // D19

  const dMm = hMm - 50; // effective depth
  const asMm2 = nBars * Math.PI * Math.pow(barDiaMm / 2, 2);
  const rho = asMm2 / (bMm * dMm);
  const beta1 = fcMpa <= 28 ? 0.85 : Math.max(0.65, 0.85 - ((fcMpa - 28) / 7) * 0.05);
  const aMm = (asMm2 * fyMpa) / (0.85 * fcMpa * bMm);
  const cMm = aMm / beta1;
  const epsT = 0.003 * ((dMm - cMm) / Math.max(1, cMm));
  const phi = epsT >= 0.005 ? 0.9 : epsT <= 0.002 ? 0.65 : 0.65 + ((epsT - 0.002) / 0.003) * 0.25;
  const mnKnm = (asMm2 * fyMpa * (dMm - aMm / 2)) / 1e6;
  const phiMnKnm = phi * mnKnm;
  const isDuctile = epsT >= 0.005;

  return (
    <LabShell
      equation={`${bMm}×${hMm} mm · ${nBars}D${barDiaMm} · φMₙ = ${phiMnKnm.toFixed(1)} kN·m`}
      onReset={() => {
        setBMm(300);
        setHMm(500);
        setFcMpa(25);
        setFyMpa(400);
        setNBars(4);
        setBarDiaMm(19);
      }}
      legend={[
        { label: 'Blok tekan Whitney (0,85 f′c)', colorVar: '--cv-f1' },
        { label: 'Tulangan tarik baja (A_s)', colorVar: '--cv-f2' },
        { label: 'Garis sumbu netral (c)', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={360}
          testId="lab-sim-concrete"
          draw={(ctx, w, h, theme) => {
            const scale = 250 / Math.max(550, hMm);
            const rectW = bMm * scale;
            const rectH = hMm * scale;
            const x0 = w * 0.24 - rectW / 2;
            const y0 = 36;

            // Concrete section
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x0, y0, rectW, rectH);

            // Whitney compression zone a
            const aPx = Math.min(rectH, aMm * scale);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            ctx.fillRect(x0 + 2, y0 + 2, rectW - 4, aPx);

            // Neutral axis c
            const cPx = Math.min(rectH - 8, cMm * scale);
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(x0 - 14, y0 + cPx);
            ctx.lineTo(x0 + rectW + 14, y0 + cPx);
            ctx.stroke();
            ctx.restore();

            // Rebar circles at depth d
            const dPx = dMm * scale;
            const rBar = Math.max(4, (barDiaMm / 2) * scale * 0.9);
            ctx.fillStyle = theme.f2;
            for (let i = 0; i < nBars; i++) {
              const bx = x0 + 20 + ((rectW - 40) * (i + 0.5)) / nBars;
              ctx.beginPath();
              ctx.arc(bx, y0 + dPx, rBar, 0, Math.PI * 2);
              ctx.fill();
            }

            // Strain diagram & design summary on right
            const rx = w * 0.5;
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText('ANALISIS LENTUR SNI 2847 / ACI 318', rx, 46);
            ctx.fillStyle = isDuctile ? theme.success : theme.danger;
            ctx.font = 'bold 14px "JetBrains Mono", monospace';
            ctx.fillText(
              isDuctile ? '● TERKENDALI TARIK (φ = 0,90)' : '▲ REGANGAN RENDAH (OVER-REINFORCED)',
              rx,
              74
            );
            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`Luas Tulangan A_s = ${asMm2.toFixed(0)} mm² (ρ=${(rho * 100).toFixed(2)}%)`, rx, 106);
            ctx.fillText(`Tinggi Blok Tekan a = ${aMm.toFixed(1)} mm`, rx, 130);
            ctx.fillText(`Sumbu Netral c = ${cMm.toFixed(1)} mm`, rx, 154);
            ctx.fillText(`Regangan Baja ε_t = ${epsT.toFixed(4)}`, rx, 178);
            ctx.fillStyle = theme.f1;
            ctx.font = 'bold 15px "JetBrains Mono", monospace';
            ctx.fillText(`Kapasitas Desain φMₙ = ${phiMnKnm.toFixed(1)} kN·m`, rx, 214);
          }}
        />
      }
      controls={
        <>
          <Slider id="rc-b" label="Lebar Balok (b)" value={bMm} min={200} max={500} step={25} unit="mm" onChange={setBMm} />
          <Slider id="rc-h" label="Tinggi Balok (h)" value={hMm} min={350} max={800} step={25} unit="mm" onChange={setHMm} />
          <Slider id="rc-fc" label="Mutu Beton f′c" value={fcMpa} min={20} max={45} step={2.5} unit="MPa" onChange={setFcMpa} />
          <Slider id="rc-fy" label="Mutu Baja f_y" value={fyMpa} min={300} max={500} step={20} unit="MPa" onChange={setFyMpa} />
          <Slider id="rc-nb" label="Jumlah Tulangan" value={nBars} min={2} max={8} step={1} unit="bh" onChange={setNBars} />
          <Slider id="rc-db" label="Diameter Baja" value={barDiaMm} min={13} max={29} step={3} unit="mm" onChange={setBarDiaMm} />
        </>
      }
      readouts={[
        { label: 'Momen Rencana φMₙ', value: `${phiMnKnm.toFixed(1)} kN·m`, tone: 'accent' },
        { label: 'Regangan Tarik Baja ε_t', value: epsT.toFixed(4), tone: isDuctile ? 'success' : 'danger' },
        { label: 'Rasio Tulangan (ρ)', value: `${(rho * 100).toFixed(2)}%` },
        { label: 'Faktor Reduksi (φ)', value: `${phi.toFixed(2)} (${isDuctile ? '● DAKTIL' : '▲ TRANSISI'})` },
      ]}
    />
  );
}

