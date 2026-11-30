import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

/**
 * Teknik Mesin: Kinematika Bantalan Gelinding, Beban Stribeck & Frekuensi Cacat (Bearing)
 */
export function BantalanGelindingKinematika() {
  const [bearingType, setBearingType] = useState<'ball' | 'roller'>('ball');
  const [zCount, setZCount] = useState(10);
  const [ballDiaMm, setBallDiaMm] = useState(12);
  const [pitchDiaMm, setPitchDiaMm] = useState(64);
  const [frKn, setFrKn] = useState(6.0);
  const [rpm, setRpm] = useState(1450);
  const [playing, setPlaying] = useState(true);
  const [thetaShaft, setThetaShaft] = useState(0);

  const calc = useMemo(() => {
    // Physical geometry guard: ensure rolling elements fit cleanly around pitch circle
    const maxSafeBall = Math.max(6, Math.floor((pitchDiaMm * Math.sin(Math.PI / zCount)) * 0.85));
    const effBallMm = Math.min(ballDiaMm, maxSafeBall);
    const ratioD = effBallMm / Math.max(25, pitchDiaMm);

    const frHz = rpm / 60;
    const cageFactor = 0.5 * (1 - ratioD);
    const cageRpm = rpm * cageFactor;

    // Stribeck equation with nominal radial clearance: Q_max ≈ (5 * Fr) / Z (ball) or (4.6 * Fr) / Z (roller)
    const stribeckFactor = bearingType === 'ball' ? 5.0 : 4.6;
    const qMaxKn = (stribeckFactor * frKn) / zCount;

    // Bearing characteristic defect frequencies (Hz) at α = 0°
    const bpfoHz = 0.5 * zCount * frHz * (1 - ratioD);
    const bpfiHz = 0.5 * zCount * frHz * (1 + ratioD);
    const bsfHz = (pitchDiaMm / (2 * Math.max(4, effBallMm))) * frHz * (1 - ratioD * ratioD);

    // Speed parameter dn (lubrication regime indicator)
    const dnVal = pitchDiaMm * rpm;

    return {
      effBallMm,
      ratioD,
      cageFactor,
      cageRpm,
      frHz,
      qMaxKn,
      bpfoHz,
      bpfiHz,
      bsfHz,
      dnVal,
    };
  }, [bearingType, zCount, ballDiaMm, pitchDiaMm, frKn, rpm]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const visualOmega = Math.max(0.8, Math.min(6.5, rpm / 360));
      setThetaShaft((prev) => (prev + dt * visualOmega) % (Math.PI * 200));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, rpm]);

  return (
    <LabShell
      equation={`Q_maks ≈ ${bearingType === 'ball' ? '5,0' : '4,6'}·F_r/Z = ${fmt(calc.qMaxKn, 2)} kN · n_c = ${fmt(calc.cageRpm, 0)} RPM`}
      onReset={() => {
        setBearingType('ball');
        setZCount(10);
        setBallDiaMm(12);
        setPitchDiaMm(64);
        setFrKn(6.0);
        setRpm(1450);
      }}
      legend={[
        { label: 'Cincin Dalam (nᵢ) & Elemen Gelinding', colorVar: '--cv-f1' },
        { label: 'Zona Beban Hertzian Q(ψ) · F_r', colorVar: '--cv-tan' },
        { label: 'Cincin Luar Tetap & Sangkar (n_c)', colorVar: '--cv-f3' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={365}
            testId="lab-sim-bearing-stribeck"
            draw={(ctx, w, h, theme) => {
              const cx = w * 0.45;
              const cy = h * 0.54;
              const maxR = Math.min(w * 0.34, h * 0.40);
              const rm = maxR * 0.68;
              const rElem = Math.max(5, Math.min(maxR * 0.16, (rm * calc.ratioD)));
              const rInnerRace = rm - rElem;
              const rOuterRace = rm + rElem;
              const rShaft = Math.max(12, rInnerRace * 0.62);
              const rHousing = rOuterRace + Math.max(12, maxR * 0.14);

              // Load zone arc on bottom half (-80 deg to +80 deg around +Y downward)
              ctx.save();
              ctx.beginPath();
              ctx.arc(cx, cy, rOuterRace + 5, Math.PI * 0.1, Math.PI * 0.9);
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 4;
              ctx.globalAlpha = 0.45;
              ctx.stroke();
              ctx.restore();

              // Outer ring (stationary housing)
              ctx.beginPath();
              ctx.arc(cx, cy, rHousing, 0, Math.PI * 2);
              ctx.arc(cx, cy, rOuterRace, 0, Math.PI * 2, true);
              ctx.fillStyle = `${theme.f3}22`;
              ctx.fill('evenodd');
              ctx.strokeStyle = theme.f3;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(cx, cy, rHousing, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(cx, cy, rOuterRace, 0, Math.PI * 2);
              ctx.stroke();

              // Inner ring (rotating with shaft)
              ctx.beginPath();
              ctx.arc(cx, cy, rInnerRace, 0, Math.PI * 2);
              ctx.arc(cx, cy, rShaft, 0, Math.PI * 2, true);
              ctx.fillStyle = `${theme.f1}26`;
              ctx.fill('evenodd');
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(cx, cy, rInnerRace, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(cx, cy, rShaft, 0, Math.PI * 2);
              ctx.stroke();

              // Rotating shaft keyway / marker on inner ring
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(thetaShaft);
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(rShaft * 0.45, 0);
              ctx.lineTo(rInnerRace - 2, 0);
              ctx.stroke();
              ctx.fillStyle = theme.f1;
              ctx.fillRect(rShaft - 3, -4, 6, 8);
              ctx.restore();

              // Cage pitch circle
              ctx.save();
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = theme.muted;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(cx, cy, rm, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();

              // Orbiting rolling elements
              const thetaCage = thetaShaft * calc.cageFactor;
              const spinRate = (pitchDiaMm / (2 * Math.max(4, calc.effBallMm))) * (1 - calc.ratioD * calc.ratioD);
              const expM = bearingType === 'ball' ? 1.5 : 1.11;

              for (let i = 0; i < zCount; i++) {
                const ang = thetaCage + (i / zCount) * Math.PI * 2;
                const bx = cx + Math.cos(ang) * rm;
                const by = cy + Math.sin(ang) * rm;

                // ψ = 0 at bottom (+Y direction -> sin(ang) = 1, ang = PI/2)
                const cosPsi = Math.sin(ang);
                const loadRatio = cosPsi > 0 ? Math.pow(cosPsi, expM) : 0;

                // Element fill color shifts toward amber/orange inside load zone
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(-thetaShaft * spinRate);

                if (bearingType === 'ball') {
                  ctx.beginPath();
                  ctx.arc(0, 0, rElem - 0.8, 0, Math.PI * 2);
                  ctx.fillStyle = loadRatio > 0.15 ? `${theme.tan}44` : `${theme.f1}28`;
                  ctx.fill();
                  ctx.lineWidth = 1.8;
                  ctx.strokeStyle = loadRatio > 0.15 ? theme.tan : theme.ink;
                  ctx.stroke();
                } else {
                  const rw = (rElem - 1) * 1.65;
                  const rh = (rElem - 1) * 1.45;
                  ctx.beginPath();
                  ctx.roundRect(-rw / 2, -rh / 2, rw, rh, 3);
                  ctx.fillStyle = loadRatio > 0.15 ? `${theme.tan}44` : `${theme.f1}28`;
                  ctx.fill();
                  ctx.lineWidth = 1.8;
                  ctx.strokeStyle = loadRatio > 0.15 ? theme.tan : theme.ink;
                  ctx.stroke();
                }

                // Spin tick mark to show rolling rotation
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(rElem * 0.62, 0);
                ctx.strokeStyle = theme.ink;
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.restore();

                // Radial Stribeck force vector arrow outside loaded balls
                if (loadRatio > 0.08) {
                  const vecLen = 10 + loadRatio * 28;
                  const sx = cx + Math.cos(ang) * (rOuterRace + 2);
                  const sy = cy + Math.sin(ang) * (rOuterRace + 2);
                  const ex = cx + Math.cos(ang) * (rOuterRace + 2 + vecLen);
                  const ey = cy + Math.sin(ang) * (rOuterRace + 2 + vecLen);
                  ctx.strokeStyle = theme.tan;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.moveTo(sx, sy);
                  ctx.lineTo(ex, ey);
                  ctx.stroke();
                }
              }

              // Downward radial load vector F_r into shaft center
              ctx.strokeStyle = theme.f2;
              ctx.fillStyle = theme.f2;
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(cx, cy - rShaft * 0.85);
              ctx.lineTo(cx, cy + rShaft * 0.48);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(cx - 5, cy + rShaft * 0.3);
              ctx.lineTo(cx + 5, cy + rShaft * 0.3);
              ctx.lineTo(cx, cy + rShaft * 0.58);
              ctx.closePath();
              ctx.fill();

              // Clean right-side telemetry readout panel inside canvas
              const tx = Math.max(cx + rHousing + 22, w * 0.72);
              if (w > 460) {
                ctx.fillStyle = theme.ink;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.fillText('ANALISIS BEARING', tx, 56);
                ctx.fillStyle = theme.muted;
                ctx.font = '11px "JetBrains Mono", monospace';
                ctx.fillText(`Elemen Z = ${zCount} (${bearingType === 'ball' ? 'Bola' : 'Rol'})`, tx, 78);
                ctx.fillText(`d_eff  = ${calc.effBallMm} mm`, tx, 96);
                ctx.fillText(`D_m    = ${pitchDiaMm} mm`, tx, 114);
                ctx.fillStyle = theme.tan;
                ctx.fillText(`Q_maks = ${fmt(calc.qMaxKn, 2)} kN`, tx, 138);
                ctx.fillStyle = theme.f1;
                ctx.fillText(`n_cage = ${fmt(calc.cageRpm, 0)} RPM`, tx, 158);
                ctx.fillStyle = theme.f3;
                ctx.fillText(`BPFO   = ${fmt(calc.bpfoHz, 1)} Hz`, tx, 178);
                ctx.fillText(`BPFI   = ${fmt(calc.bpfiHz, 1)} Hz`, tx, 196);
              }

              ctx.fillStyle = theme.tan;
              ctx.font = 'bold 11.5px "JetBrains Mono", monospace';
              ctx.fillText(
                `F_r = ${fmt(frKn, 1)} kN  ·  Q_maks = ${fmt(calc.qMaxKn, 2)} kN  ·  BPFO = ${fmt(calc.bpfoHz, 1)} Hz`,
                18,
                26
              );
            }}
          />
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="touch-target-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Jeda Putaran' : 'Putar Bantalan'}
            </button>
          </div>
        </div>
      }
      controls={
        <div className="space-y-2">
          <Segmented
            value={bearingType}
            onChange={setBearingType}
            options={[
              { value: 'ball', label: 'Ball Bearing (Kontak Titik)' },
              { value: 'roller', label: 'Roller Bearing (Kontak Garis)' },
            ]}
          />
          <Slider id="bk-z" label="Jumlah Elemen Z" value={zCount} min={6} max={16} step={1} unit="buah" onChange={setZCount} />
          <Slider id="bk-d" label="Diameter Elemen d" value={ballDiaMm} min={6} max={22} step={1} unit="mm" onChange={setBallDiaMm} />
          <Slider id="bk-dm" label="Diameter Pitch D_m" value={pitchDiaMm} min={40} max={110} step={2} unit="mm" onChange={setPitchDiaMm} />
          <Slider id="bk-fr" label="Beban Radial F_r" value={frKn} min={1} max={20} step={0.5} unit="kN" onChange={setFrKn} formatValue={(v) => fmt(v, 1)} />
          <Slider id="bk-rpm" label="Putaran Poros nᵢ" value={rpm} min={300} max={3600} step={50} unit="RPM" onChange={setRpm} />
        </div>
      }
      readouts={[
        { label: 'Beban Elemen Maks Stribeck Q_maks', value: `${fmt(calc.qMaxKn, 2)} kN`, tone: 'warning' },
        { label: 'Putaran Sangkar (n_cage)', value: `${fmt(calc.cageRpm, 0)} RPM (${fmt(calc.cageFactor * 100, 1)}%)`, tone: 'accent' },
        { label: 'Frekuensi Cacat BPFO / BPFI', value: `${fmt(calc.bpfoHz, 1)} / ${fmt(calc.bpfiHz, 1)} Hz` },
        {
          label: 'Faktor Kecepatan d·n (Pelumasan)',
          value: `${fmt(calc.dnVal / 1000, 1)}k mm·RPM (${calc.dnVal > 180000 ? 'Oli Sirkulasi' : 'Gemuk / Grease'})`,
          tone: calc.dnVal > 180000 ? 'warning' : 'success',
        },
      ]}
    />
  );
}

/**
 * Teknik Mesin: Roda Gigi Heliks (Gaya 3D) & Rangkaian Gigi Planet (Epicyclic Gear Train)
 */
export function RodaGigiHeliksPlanet() {
  const [mode, setMode] = useState<'helical' | 'planetary'>('helical');
  const [playing, setPlaying] = useState(true);
  const [theta, setTheta] = useState(0);

  // Helical gear parameters
  const [z1, setZ1] = useState(18);
  const [z2, setZ2] = useState(36);
  const [helixDeg, setHelixDeg] = useState(20);
  const [modNormal, setModNormal] = useState(3);
  const [powerKw, setPowerKw] = useState(15);
  const [rpmIn, setRpmIn] = useState(1450);

  // Planetary gear parameters (Zr = Zs + 2*Zp)
  const [zSun, setZSun] = useState(20);
  const [zPlanet, setZPlanet] = useState(16);
  const [heldMember, setHeldMember] = useState<'ring' | 'carrier' | 'sun'>('ring');

  const helicalCalc = useMemo(() => {
    const betaRad = (helixDeg * Math.PI) / 180;
    const alphaNRad = (20 * Math.PI) / 180;
    const cosB = Math.max(0.5, Math.cos(betaRad));
    const mt = modNormal / cosB;
    const d1Mm = mt * z1;
    const d2Mm = mt * z2;
    const ratio = z2 / z1;
    const rpmOut = rpmIn / ratio;
    const omega1 = (2 * Math.PI * Math.max(10, rpmIn)) / 60;
    const t1Nm = (powerKw * 1000) / omega1;
    const ftN = (2 * t1Nm) / (d1Mm * 1e-3);
    const frN = ftN * (Math.tan(alphaNRad) / cosB);
    const faN = ftN * Math.tan(betaRad);
    const fResN = Math.sqrt(ftN * ftN + frN * frN + faN * faN);
    return { mt, d1Mm, d2Mm, ratio, rpmOut, t1Nm, ftN, frN, faN, fResN };
  }, [z1, z2, helixDeg, modNormal, powerKw, rpmIn]);

  const planetCalc = useMemo(() => {
    const zRing = zSun + 2 * zPlanet;
    // Standard input on Sun (except when Sun is fixed -> Ring drives Carrier)
    let ratio = 1 + zRing / zSun;
    let omegaSun = 1;
    let omegaCarrier = 1 / ratio;
    let omegaRing = 0;
    let omegaPlanetRel = -zSun / zPlanet;
    let outRpm = rpmIn / ratio;
    let configDesc = 'Input Sun → Output Carrier (Ring Ditahan)';

    if (heldMember === 'carrier') {
      ratio = -zRing / zSun; // reversing reducer
      omegaSun = 1;
      omegaCarrier = 0;
      omegaRing = -zSun / zRing;
      omegaPlanetRel = -zSun / zPlanet;
      outRpm = rpmIn / ratio;
      configDesc = 'Input Sun → Output Ring Terbalik (Carrier Ditahan)';
    } else if (heldMember === 'sun') {
      ratio = 1 + zSun / zRing; // Ring drives Carrier forward
      omegaSun = 0;
      omegaRing = 1;
      omegaCarrier = zRing / (zSun + zRing);
      omegaPlanetRel = (omegaRing - omegaCarrier) * (zRing / zPlanet);
      outRpm = rpmIn / ratio;
      configDesc = 'Input Ring → Output Carrier (Sun Ditahan)';
    }

    const tIn = (powerKw * 1000) / ((2 * Math.PI * Math.max(10, rpmIn)) / 60);
    const tOut = Math.abs(tIn * ratio * 0.96);
    return { zRing, ratio, omegaSun, omegaCarrier, omegaRing, omegaPlanetRel, outRpm, tOut, configDesc };
  }, [zSun, zPlanet, heldMember, rpmIn, powerKw]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const spd = Math.max(0.7, Math.min(5.0, rpmIn / 450));
      setTheta((t) => (t + dt * spd) % (Math.PI * 200));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, rpmIn]);

  return (
    <LabShell
      equation={
        mode === 'helical'
          ? `F_t = ${fmt(helicalCalc.ftN, 0)} N · F_a = F_t·tan(${helixDeg}°) = ${fmt(helicalCalc.faN, 0)} N`
          : `Z_r = Z_s + 2Z_p = ${planetCalc.zRing} · i = ${fmt(planetCalc.ratio, 2)}:1 (${fmt(planetCalc.outRpm, 0)} RPM)`
      }
      onReset={() => {
        setZ1(18);
        setZ2(36);
        setHelixDeg(20);
        setModNormal(3);
        setPowerKw(15);
        setRpmIn(1450);
        setZSun(20);
        setZPlanet(16);
        setHeldMember('ring');
      }}
      legend={
        mode === 'helical'
          ? [
              { label: 'Pinion Heliks Z₁ & Gaya Tangensial F_t', colorVar: '--cv-f1' },
              { label: 'Gear Heliks Z₂ & Gaya Radial F_r', colorVar: '--cv-f2' },
              { label: 'Gaya Dorong Aksial F_a (ke Bantalan)', colorVar: '--cv-tan' },
            ]
          : [
              { label: `Sun Gear (Z_s=${zSun})`, colorVar: '--cv-f1' },
              { label: `3 Planet Gear (Z_p=${zPlanet}) & Carrier`, colorVar: '--cv-tan' },
              { label: `Ring Gear Internal (Z_r=${planetCalc.zRing})`, colorVar: '--cv-f3' },
            ]
      }
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={365}
            testId="lab-sim-gear-helical-planet"
            draw={(ctx, w, h, theme) => {
              if (mode === 'helical') {
                const r1 = 22 + z1 * 1.25;
                const r2 = 22 + z2 * 1.25;
                const scale = Math.min(1, (w * 0.56) / Math.max(160, (r1 + r2) * 2));
                const sr1 = r1 * scale;
                const sr2 = r2 * scale;
                const cy = h * 0.55;
                const c1x = Math.max(sr1 + 26, w * 0.34 - sr2 * 0.35);
                const c2x = c1x + sr1 + sr2 - 4;
                const angle1 = theta;
                const angle2 = -(theta * z1) / z2 + Math.PI / z2;

                const drawHelicalWheel = (cx: number, r: number, teeth: number, rot: number, col: string, dirSign: number) => {
                  ctx.save();
                  ctx.translate(cx, cy);
                  ctx.rotate(rot);
                  ctx.strokeStyle = col;
                  ctx.fillStyle = `${col}24`;
                  ctx.lineWidth = 1.9;
                  ctx.beginPath();
                  const outer = r + 6;
                  const inner = r - 5;
                  for (let i = 0; i < teeth; i++) {
                    const a0 = (i / teeth) * Math.PI * 2;
                    const a1 = ((i + 0.32) / teeth) * Math.PI * 2;
                    const a2 = ((i + 0.58) / teeth) * Math.PI * 2;
                    const a3 = ((i + 0.9) / teeth) * Math.PI * 2;
                    if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                    else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
                    ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
                    ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
                  }
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();

                  // Helical slanted tooth marks on pitch annulus
                  const skew = (helixDeg / 35) * 0.14 * dirSign;
                  ctx.strokeStyle = col;
                  ctx.lineWidth = 1.2;
                  ctx.globalAlpha = 0.65;
                  for (let i = 0; i < teeth; i++) {
                    const a = (i / teeth) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(a - skew) * (r * 0.72), Math.sin(a - skew) * (r * 0.72));
                    ctx.lineTo(Math.cos(a + skew) * (r - 4), Math.sin(a + skew) * (r - 4));
                    ctx.stroke();
                  }
                  ctx.globalAlpha = 1;
                  ctx.beginPath();
                  ctx.arc(0, 0, Math.max(7, r * 0.24), 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                };

                drawHelicalWheel(c1x, sr1, z1, angle1, theme.f1, 1);
                drawHelicalWheel(c2x, sr2, z2, angle2, theme.f2, -1);

                // Pitch mesh force vector overlay
                const mx = c1x + sr1;
                const my = cy;
                ctx.fillStyle = theme.tan;
                ctx.beginPath();
                ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
                ctx.fill();

                // F_t vertical arrow, F_r horizontal arrow, F_a diagonal Z-projection
                ctx.strokeStyle = theme.f1;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(mx, my - 48);
                ctx.stroke();
                ctx.fillStyle = theme.f1;
                ctx.font = 'bold 11px "JetBrains Mono", monospace';
                ctx.fillText(`F_t=${fmt(helicalCalc.ftN, 0)}N`, mx - 24, my - 54);

                ctx.strokeStyle = theme.f2;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(mx + 38, my);
                ctx.stroke();
                ctx.fillStyle = theme.f2;
                ctx.fillText(`F_r=${fmt(helicalCalc.frN, 0)}N`, mx + 42, my + 4);

                const faLen = Math.max(8, (helixDeg / 35) * 44);
                ctx.strokeStyle = theme.tan;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(mx - faLen * 0.78, my + faLen * 0.65);
                ctx.stroke();
                ctx.fillStyle = theme.tan;
                ctx.fillText(`F_a=${fmt(helicalCalc.faN, 0)}N (Aksial)`, Math.max(12, mx - faLen - 64), my + faLen * 0.65 + 16);

                ctx.fillStyle = theme.ink;
                ctx.font = 'bold 11.5px "JetBrains Mono", monospace';
                ctx.fillText(
                  `Heliks β=${helixDeg}° · m_t=${fmt(helicalCalc.mt, 2)}mm · Ø₁=${fmt(helicalCalc.d1Mm, 0)}mm / Ø₂=${fmt(helicalCalc.d2Mm, 0)}mm`,
                  16,
                  26
                );
              } else {
                // Planetary (Epicyclic) Gearset Canvas
                const cx = w * 0.5;
                const cy = h * 0.54;
                const zR = planetCalc.zRing;
                const rRing = Math.min(w * 0.38, h * 0.41);
                const rSun = rRing * (zSun / zR);
                const rPlanet = rRing * (zPlanet / zR);
                const rOrbit = rSun + rPlanet;

                const aSun = theta * planetCalc.omegaSun;
                const aCarrier = theta * planetCalc.omegaCarrier;
                const aRing = theta * planetCalc.omegaRing;

                const drawSimpleGear = (gx: number, gy: number, r: number, teeth: number, rot: number, col: string, isInternal = false) => {
                  ctx.save();
                  ctx.translate(gx, gy);
                  ctx.rotate(rot);
                  ctx.strokeStyle = col;
                  ctx.fillStyle = `${col}22`;
                  ctx.lineWidth = 1.8;

                  if (isInternal) {
                    ctx.beginPath();
                    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
                    ctx.arc(0, 0, r, 0, Math.PI * 2, true);
                    ctx.fill('evenodd');
                    ctx.beginPath();
                    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
                    ctx.stroke();
                    for (let i = 0; i < teeth; i++) {
                      const a = (i / teeth) * Math.PI * 2;
                      ctx.beginPath();
                      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                      ctx.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5));
                      ctx.stroke();
                    }
                  } else {
                    const outer = r + 4.5;
                    const inner = Math.max(4, r - 3.5);
                    ctx.beginPath();
                    for (let i = 0; i < teeth; i++) {
                      const a0 = (i / teeth) * Math.PI * 2;
                      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
                      const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
                      const a3 = ((i + 0.9) / teeth) * Math.PI * 2;
                      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                      ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
                      ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
                      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
                    }
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(-r * 0.65, 0);
                    ctx.lineTo(r * 0.65, 0);
                    ctx.stroke();
                  }
                  ctx.restore();
                };

                // Ring Gear (outer)
                drawSimpleGear(cx, cy, rRing, zR, aRing, theme.f3, true);

                // Sun Gear (center)
                drawSimpleGear(cx, cy, rSun, zSun, aSun, theme.f1, false);

                // Carrier Arms + 3 Orbiting Planet Gears
                for (let k = 0; k < 3; k++) {
                  const pAng = aCarrier + (k * Math.PI * 2) / 3;
                  const px = cx + Math.cos(pAng) * rOrbit;
                  const py = cy + Math.sin(pAng) * rOrbit;

                  // Carrier arm
                  ctx.strokeStyle = theme.muted;
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.moveTo(cx, cy);
                  ctx.lineTo(px, py);
                  ctx.stroke();

                  const aPlanet = aCarrier + theta * planetCalc.omegaPlanetRel;
                  drawSimpleGear(px, py, rPlanet, zPlanet, aPlanet, theme.tan, false);

                  ctx.fillStyle = theme.ink;
                  ctx.beginPath();
                  ctx.arc(px, py, 3.2, 0, Math.PI * 2);
                  ctx.fill();
                }

                ctx.fillStyle = theme.ink;
                ctx.font = 'bold 11.5px "JetBrains Mono", monospace';
                ctx.fillText(
                  `${planetCalc.configDesc}  ·  i = ${fmt(planetCalc.ratio, 2)}:1`,
                  16,
                  26
                );
              }
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'helical', label: 'Roda Gigi Heliks (Gaya 3D)' },
                { value: 'planetary', label: 'Roda Gigi Planet (Epicyclic)' },
              ]}
            />
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="touch-target-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Jeda' : 'Putar'}
            </button>
          </div>
        </div>
      }
      controls={
        mode === 'helical' ? (
          <div className="space-y-2">
            <Slider id="hg-beta" label="Sudut Heliks β" value={helixDeg} min={0} max={35} step={1} unit="°" onChange={setHelixDeg} />
            <Slider id="hg-z1" label="Gigi Pinion Z₁" value={z1} min={12} max={36} step={1} unit="gigi" onChange={setZ1} />
            <Slider id="hg-z2" label="Gigi Gear Z₂" value={z2} min={18} max={64} step={1} unit="gigi" onChange={setZ2} />
            <Slider id="hg-mn" label="Modul Normal m_n" value={modNormal} min={1.5} max={6} step={0.5} unit="mm" onChange={setModNormal} formatValue={(v) => fmt(v, 1)} />
            <Slider id="hg-kw" label="Daya P" value={powerKw} min={2} max={60} step={1} unit="kW" onChange={setPowerKw} />
            <Slider id="hg-rpm" label="Putaran n₁" value={rpmIn} min={400} max={3000} step={50} unit="RPM" onChange={setRpmIn} />
          </div>
        ) : (
          <div className="space-y-2">
            <Segmented
              value={heldMember}
              onChange={setHeldMember}
              options={[
                { value: 'ring', label: 'Ring Tetap' },
                { value: 'carrier', label: 'Carrier Tetap' },
                { value: 'sun', label: 'Sun Tetap' },
              ]}
            />
            <Slider id="pg-zs" label="Gigi Sun Z_s" value={zSun} min={12} max={36} step={2} unit="gigi" onChange={setZSun} />
            <Slider id="pg-zp" label="Gigi Planet Z_p" value={zPlanet} min={10} max={28} step={2} unit="gigi" onChange={setZPlanet} />
            <Slider id="pg-kw" label="Daya Input P" value={powerKw} min={2} max={60} step={1} unit="kW" onChange={setPowerKw} />
            <Slider id="pg-rpm" label="Putaran Input" value={rpmIn} min={300} max={3000} step={50} unit="RPM" onChange={setRpmIn} />
          </div>
        )
      }
      readouts={
        mode === 'helical'
          ? [
              { label: 'Gaya Tangensial F_t & Radial F_r', value: `${fmt(helicalCalc.ftN, 0)} N / ${fmt(helicalCalc.frN, 0)} N` },
              {
                label: 'Gaya Aksial Thrust F_a',
                value: `${fmt(helicalCalc.faN, 0)} N (${helixDeg === 0 ? 'Gigi Lurus' : 'Butuh Thrust Bearing'})`,
                tone: helixDeg >= 20 ? 'warning' : 'accent',
              },
              { label: 'Modul Transversal m_t & Ø₁', value: `${fmt(helicalCalc.mt, 2)} mm · Ø${fmt(helicalCalc.d1Mm, 1)} mm` },
              { label: 'Resultan Beban Bantalan F_res', value: `${fmt(helicalCalc.fResN, 0)} N`, tone: 'success' },
            ]
          : [
              { label: 'Jumlah Gigi Ring (Z_r = Z_s + 2Z_p)', value: `${planetCalc.zRing} gigi`, tone: 'accent' },
              { label: 'Rasio Transmisi Willis (i)', value: `${fmt(planetCalc.ratio, 2)} : 1` },
              { label: 'Putaran Keluaran', value: `${fmt(planetCalc.outRpm, 0)} RPM`, tone: planetCalc.outRpm < 0 ? 'warning' : 'success' },
              { label: 'Torsi Keluaran (η=96%)', value: `${fmt(planetCalc.tOut, 1)} N·m`, tone: 'success' },
            ]
      }
    />
  );
}
