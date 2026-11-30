import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import ThreeStage, { type CameraPreset, type ThreeSceneContext, type ThreeSceneController } from '../components/ThreeStage';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import MechUnitConverter from '../components/MechUnitConverter';
import { fmt } from '../lib/graph';
import {
  convertMechUnit,
  displayAccelMs2,
  displayForce,
  displayPowerKw,
  displayTorque,
  displayVelocityMs,
  type UnitSystem,
} from '../lib/mechUnits';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function markPart(obj: THREE.Object3D, partName: string, partSpec: string, inspectables: THREE.Object3D[]) {
  obj.userData.partName = partName;
  obj.userData.partSpec = partSpec;
  inspectables.push(obj);
}

function evalCamLift(theta: number, liftRatio: number, profile: 'harmonic' | 'cycloidal'): number {
  const th = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  // Rise over [0, PI], Return over [PI, 2PI]
  const u = th <= Math.PI ? th / Math.PI : (2 * Math.PI - th) / Math.PI;
  if (profile === 'harmonic') {
    return liftRatio * 0.5 * (1 - Math.cos(Math.PI * u));
  }
  return liftRatio * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
}

function createCamGeometry(baseR: number, lift: number, thickness: number, profile: 'harmonic' | 'cycloidal'): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const segs = 72;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = baseR + evalCamLift(a, lift, profile);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, baseR * 0.34, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return geo;
}

class HelicalSpringCurve extends THREE.Curve<THREE.Vector3> {
  radius: number;
  height: number;
  turns: number;
  constructor(radius = 0.24, height = 1.0, turns = 5.5) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }
  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const a = t * Math.PI * 2 * this.turns;
    return optionalTarget.set(
      Math.cos(a) * this.radius,
      t * this.height,
      Math.sin(a) * this.radius
    );
  }
}

// ============================================================================
// 3. SIMULASI 3D: Mekanisme Cam–Follower & Pegas Heliks Katup (Valve Train 3D)
// ============================================================================
interface CamParams {
  profile: 'harmonic' | 'cycloidal';
  liftMm: number;
  rpm: number;
  kSpringNmm: number;
  preloadN: number;
  explodePct: number;
}

const CAM_PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometrik', position: [4.2, 3.2, 4.8], target: [0, 1.5, 0] },
  { id: 'front', label: 'Depan', position: [0, 1.8, 5.4], target: [0, 1.6, 0] },
  { id: 'side', label: 'Samping', position: [5.4, 1.8, 0.1], target: [0, 1.6, 0] },
  { id: 'top', label: 'Atas', position: [0.01, 6.4, 0.6], target: [0, 1.4, 0] },
];

export function MekanismeCamFollower3D() {
  const [profile, setProfile] = useState<'harmonic' | 'cycloidal'>('harmonic');
  const [liftMm, setLiftMm] = useState(14);
  const [rpm, setRpm] = useState(1200);
  const [kSpringNmm, setKSpringNmm] = useState(32);
  const [preloadN, setPreloadN] = useState(160);
  const [explodePct, setExplodePct] = useState(0);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('SI');
  const [playing, setPlaying] = useState(true);
  const [liveDeg, setLiveDeg] = useState(45);

  const svajRef = useRef<HTMLCanvasElement | null>(null);

  const calc = useMemo(() => {
    const h = liftMm * 1e-3;
    const omega = (2 * Math.PI * rpm) / 60;
    const betaRise = Math.PI; // 180 deg rise

    const vMax =
      profile === 'harmonic'
        ? (Math.PI / 2) * (h * omega) / betaRise
        : 2 * (h * omega) / betaRise;

    const aMax =
      profile === 'harmonic'
        ? ((Math.PI * Math.PI) / 2) * (h * omega * omega) / (betaRise * betaRise)
        : (2 * Math.PI) * (h * omega * omega) / (betaRise * betaRise);

    const mFollower = 0.28; // kg effective tappet + valve mass
    const fInertia = mFollower * aMax; // peak downward decel inertia
    const fSpringMax = preloadN + kSpringNmm * liftMm;
    const fSpringMin = preloadN;
    const marginN = fSpringMin - fInertia;
    const safe = marginN > 20;

    return { vMax, aMax, fInertia, fSpringMax, marginN, safe };
  }, [profile, liftMm, rpm, kSpringNmm, preloadN]);

  // Synchronized S–V–A Cam Follower Diagram
  useEffect(() => {
    const cv = svajRef.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || 520;
    const h = 112;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--cv-bg').trim() || '#0f172a';
    const grid = styles.getPropertyValue('--cv-grid').trim() || '#1e293b';
    const f1 = styles.getPropertyValue('--cv-f1').trim() || '#38bdf8';
    const tan = styles.getPropertyValue('--cv-tan').trim() || '#fbbf24';
    const f3 = styles.getPropertyValue('--cv-f3').trim() || '#34d399';
    const muted = styles.getPropertyValue('--muted').trim() || '#94a3b8';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 40;
    const padR = 14;
    const padT = 18;
    const padB = 20;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    const midY = padT + ph * 0.52;

    ctx.strokeStyle = grid;
    ctx.beginPath();
    ctx.moveTo(padL, midY);
    ctx.lineTo(w - padR, midY);
    ctx.stroke();

    // Displacement s(theta) (0..1 -> base to top)
    ctx.strokeStyle = f1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * Math.PI * 2;
      const s = evalCamLift(th, 1, profile);
      const px = padL + (i / 90) * pw;
      const py = h - padB - s * (ph - 8);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Acceleration normalized (-1..1 around midY)
    ctx.strokeStyle = tan;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * Math.PI * 2;
      const u = th <= Math.PI ? th / Math.PI : (2 * Math.PI - th) / Math.PI;
      const aNorm =
        profile === 'harmonic'
          ? Math.cos(Math.PI * u)
          : Math.sin(2 * Math.PI * u);
      const px = padL + (i / 90) * pw;
      const py = midY - aNorm * (ph * 0.42);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const curX = padL + (liveDeg / 360) * pw;
    ctx.strokeStyle = f3;
    ctx.beginPath();
    ctx.moveTo(curX, padT);
    ctx.lineTo(curX, h - padB);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('0°', padL, h - 6);
    ctx.fillText('180° (Puncak)', padL + pw * 0.5 - 30, h - 6);
    ctx.fillText('360°', w - padR - 24, h - 6);
    ctx.fillStyle = f1;
    ctx.fillText(`Lift s(θ)`, padL, 12);
    ctx.fillStyle = tan;
    ctx.fillText(`Percepatan a(θ) · ${profile === 'harmonic' ? 'SHM' : 'Sikloid'}`, padL + 72, 12);
  }, [profile, liveDeg]);

  const stageParams = useMemo<CamParams>(
    () => ({ profile, liftMm, rpm, kSpringNmm, preloadN, explodePct }),
    [profile, liftMm, rpm, kSpringNmm, preloadN, explodePct]
  );

  const buildCamScene = useCallback((ctx: ThreeSceneContext): ThreeSceneController<CamParams> => {
    const { scene, inspectables } = ctx;
    const root = new THREE.Group();
    scene.add(root);

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.35 });
    const camMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.88 });
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.92 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.30, metalness: 0.86 });
    const springMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.32, metalness: 0.78 });
    const glassGuideMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.05,
      roughness: 0.14,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.22 : 0.25,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Base Pedestal & Bearing Blocks
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.2), baseMat);
    basePlate.position.y = 0.11;
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    const camTower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.75, 0.28), baseMat);
    camTower.position.set(0, 1.48, -0.58);
    camTower.castShadow = true;
    const topRetainer = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.95), baseMat);
    topRetainer.position.set(0, 3.05, -0.15);
    topRetainer.castShadow = true;
    markPart(basePlate, 'Blok Dudukan Cam & Retainer', 'Cast Housing Base · Upper Spring Retainer', inspectables);
    root.add(basePlate, camTower, topRetainer);

    const camCenterY = 0.98;
    const camGroup = new THREE.Group();
    camGroup.position.set(0, camCenterY, 0);

    const camShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.75, 28), shaftMat);
    camShaft.rotation.x = Math.PI / 2;
    camShaft.castShadow = true;

    let lastLift = -1;
    let lastProf: 'harmonic' | 'cycloidal' = 'harmonic';
    let camGeo = createCamGeometry(0.48, 0.32, 0.36, 'harmonic');
    const camMesh = new THREE.Mesh(camGeo, camMat);
    camMesh.castShadow = true;
    camMesh.receiveShadow = true;
    camGroup.add(camShaft, camMesh);
    markPart(camGroup, 'Poros & Profil Cam', 'Hardened Alloy Cam Lobe · 0–360°', inspectables);
    root.add(camGroup);

    // Follower + Roller + Valve Stem + Brass Guide + Return Spring
    const followerGroup = new THREE.Group();
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 24), brassMat);
    roller.rotation.x = Math.PI / 2;
    roller.castShadow = true;
    const rollerFork = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.32), shaftMat);
    rollerFork.position.y = 0.16;
    const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.65, 22), shaftMat);
    valveStem.position.y = 0.98;
    valveStem.castShadow = true;
    const springCap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 0.10, 28), brassMat);
    springCap.position.y = 0.48;
    followerGroup.add(roller, rollerFork, valveStem, springCap);
    markPart(followerGroup, 'Roller Follower & Batang Katup', 'Low-Friction Chrome Roller + Valve Tappet', inspectables);
    root.add(followerGroup);

    // Translucent Guide Sleeve
    const guideSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.35, 32, 1, true), glassGuideMat);
    guideSleeve.position.set(0, 2.28, 0);
    guideSleeve.renderOrder = 4;
    markPart(guideSleeve, 'Bantalan Pandu & Rumah Pegas', 'Optical Cutaway Spring Housing', inspectables);
    root.add(guideSleeve);

    // True Helical Return Spring (TubeGeometry scaled axially smoothly as follower rises)
    const springCurve = new HelicalSpringCurve(0.24, 1.0, 5.5);
    const springGeo = new THREE.TubeGeometry(springCurve, 84, 0.036, 10, false);
    const springMesh = new THREE.Mesh(springGeo, springMat);
    springMesh.castShadow = true;
    markPart(springMesh, 'Pegas Heliks Pengembali', 'Spring Steel ASTM A228 · Preload & Kekakuan k', inspectables);
    root.add(springMesh);

    let camAngle = 0.5;
    let curExplode = 0;
    let frameThrottle = 0;

    return {
      updateParams: (p) => {
        const liftScene = 0.14 + ((p.liftMm - 6) / 18) * 0.34;
        if (Math.abs(p.liftMm - lastLift) > 0.1 || p.profile !== lastProf) {
          lastLift = p.liftMm;
          lastProf = p.profile;
          const nextGeo = createCamGeometry(0.48, liftScene, 0.36, p.profile);
          camMesh.geometry = nextGeo;
          camGeo.dispose();
          camGeo = nextGeo;
        }
      },
      tick: (dt, _elapsed, p) => {
        const liftScene = 0.14 + ((p.liftMm - 6) / 18) * 0.34;
        curExplode = THREE.MathUtils.damp(curExplode, p.explodePct / 100, 7, Math.max(0.016, dt));

        const visOmega = Math.min(7.5, Math.max(0.5, (p.rpm / 900) * 2.3));
        if (dt > 0) {
          camAngle = (camAngle + visOmega * dt) % (Math.PI * 2);
          frameThrottle += dt;
          if (frameThrottle > 0.08) {
            frameThrottle = 0;
            setLiveDeg(Math.round((camAngle * 180) / Math.PI) % 360);
          }
        }

        // Rotate cam lobe CW so top contact point (+Y = pi/2) experiences profile at angle theta
        camGroup.rotation.z = -camAngle;
        const contactAngle = (Math.PI / 2 + camAngle) % (Math.PI * 2);
        const rContact = 0.48 + evalCamLift(contactAngle, liftScene, p.profile);

        // Follower rides cleanly on top of cam surface (+ roller radius 0.16)
        const followerY = camCenterY + rContact + 0.16 + curExplode * 0.55;
        followerGroup.position.set(0, followerY, curExplode * 0.45);
        roller.rotation.z = camAngle * 3.0;

        // Top retainer sits at 2.97 bottom; spring sits between springCap (followerY + 0.53) and topRetainer
        const springBottomY = followerY + 0.53;
        const springTopY = 2.97 + curExplode * 1.15;
        topRetainer.position.y = 3.05 + curExplode * 1.15;
        guideSleeve.position.set(0, 2.28 + curExplode * 0.85, -curExplode * 0.5);

        const springSpan = Math.max(0.25, springTopY - springBottomY);
        springMesh.position.set(0, springBottomY, curExplode * 0.45);
        springMesh.scale.set(1, springSpan, 1);

        // Highlight spring tint orange if follower jump risk detected
        if (p.preloadN - 0.28 * ((2 * Math.PI * p.rpm) / 60) ** 2 * (p.liftMm * 1e-3) * (p.profile === 'harmonic' ? 0.5 : 2 / Math.PI) < 20) {
          springMat.color.setHex(0xf87171);
        } else {
          springMat.color.setHex(0x34d399);
        }
      },
      dispose: () => {
        camGeo.dispose();
        springGeo.dispose();
      },
    };
  }, []);

  return (
    <LabShell
      equation="s(θ) = ½ h (1 − cos πθ/β)   ·   F_pegas = F₀ + k · s   ·   F_pegas > m·|a_neg|"
      onReset={() => {
        setProfile('harmonic');
        setLiftMm(14);
        setRpm(1200);
        setKSpringNmm(32);
        setPreloadN(160);
        setExplodePct(0);
        setUnitSystem('SI');
        setPlaying(true);
      }}
      legend={[
        { label: 'Profil Cam & Kurva Angkat s(θ)', colorVar: '--cv-f1' },
        { label: 'Percepatan Follower a(θ)', colorVar: '--cv-tan' },
        { label: 'Pegas Heliks Katup (Hijau Aman / Merah Jump)', colorVar: '--cv-f3' },
      ]}
      stage={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              testId="cam-profile-mode"
              value={profile}
              onChange={setProfile}
              options={[
                { value: 'harmonic', label: 'Profil Harmonik (SHM)' },
                { value: 'cycloidal', label: 'Profil Sikloidal (Zero-Jerk)' },
              ]}
            />
            <Segmented
              testId="cam-unit-toggle"
              value={unitSystem}
              onChange={setUnitSystem}
              options={[
                { value: 'SI', label: 'SI (N, mm)' },
                { value: 'Imperial', label: 'Imperial (lbf, in)' },
              ]}
            />
          </div>

          <ThreeStage
            height={380}
            testId="lab-sim-cam-follower-3d"
            title="WebGL 3D · Cam–Follower & Helical Valve Spring"
            subtitle={`θ = ${liveDeg}° · Lift h = ${unitSystem === 'Imperial' ? `${fmt(convertMechUnit(liftMm, 'length', 'mm', 'in'), 2)} in` : `${liftMm} mm`} · Klik komponen untuk inspeksi`}
            params={stageParams}
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            cameraPresets={CAM_PRESETS}
            buildScene={buildCamScene}
          />

          <div className="overflow-hidden rounded-lg border border-[var(--border)]">
            <canvas ref={svajRef} className="block h-[112px] w-full" aria-label="Diagram langkah dan percepatan cam follower" />
          </div>
        </div>
      }
      controls={
        <div className="space-y-1">
          <Slider
            id="cam-h"
            label="Angkat Maks h"
            value={liftMm}
            min={6}
            max={24}
            step={1}
            unit={unitSystem === 'Imperial' ? 'in' : 'mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'length', 'mm', 'in'), 2) : String(v))}
            onChange={setLiftMm}
          />
          <Slider id="cam-rpm" label="Putaran Cam n" value={rpm} min={300} max={3600} step={100} unit="rpm" onChange={setRpm} />
          <Slider
            id="cam-k"
            label="Kekakuan Pegas k"
            value={kSpringNmm}
            min={10}
            max={70}
            step={2}
            unit={unitSystem === 'Imperial' ? 'lbf/in' : 'N/mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(v * 5.710147, 0) : String(v))}
            onChange={setKSpringNmm}
          />
          <Slider
            id="cam-pre"
            label="Preload Pegas F₀"
            value={preloadN}
            min={40}
            max={400}
            step={10}
            unit={unitSystem === 'Imperial' ? 'lbf' : 'N'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'force', 'N', 'lbf'), 1) : String(v))}
            onChange={setPreloadN}
          />
          <Slider id="cam-exp" label="Exploded View 3D" value={explodePct} min={0} max={100} step={5} unit="%" onChange={setExplodePct} />
        </div>
      }
      readouts={(() => {
        const vD = displayVelocityMs(calc.vMax, unitSystem);
        const aD = displayAccelMs2(calc.aMax, unitSystem);
        const fsD = displayForce(calc.fSpringMax, unitSystem);
        const fiD = displayForce(calc.fInertia, unitSystem);
        const mD = displayForce(calc.marginN, unitSystem);
        return [
          { label: 'Laju Follower Maks', value: `${fmt(vD.val, vD.digits)} ${vD.unit}`, tone: 'accent' as const },
          { label: 'Percepatan Puncak', value: `${fmt(aD.val, aD.digits)} ${aD.unit}`, tone: 'default' as const },
          { label: 'Gaya Pegas Puncak', value: `${fmt(fsD.val, fsD.digits)} ${fsD.unit}`, tone: 'success' as const },
          { label: 'Gaya Inersia Puncak', value: `${fmt(fiD.val, fiD.digits)} ${fiD.unit}`, tone: 'warning' as const },
          { label: 'Margin Kontak Cam', value: `${fmt(mD.val, mD.digits)} ${mD.unit}`, tone: calc.safe ? 'success' as const : 'danger' as const },
          { label: 'Status Operasi', value: calc.safe ? 'Kontak Rapat' : 'Risiko Follower Jump!', tone: calc.safe ? 'success' as const : 'danger' as const },
        ];
      })()}
      controlsFooter={
        <MechUnitConverter
          defaultCategory="force"
          testId="cam-unit-converter"
          samples={[
            { label: 'Gaya Pegas Maks', category: 'force', unitId: 'N', value: calc.fSpringMax },
            { label: 'Gaya Inersia', category: 'force', unitId: 'N', value: calc.fInertia },
            { label: 'Preload F₀', category: 'force', unitId: 'N', value: preloadN },
            { label: 'Angkat Maks h', category: 'length', unitId: 'mm', value: liftMm },
          ]}
        />
      }
    />
  );
}

// ============================================================================
// 4. SIMULASI 3D: Turbin Aksial Gas/Uap & Segitiga Kecepatan (Turbine Rotor 3D)
// ============================================================================
interface TurbineParams {
  rpm: number;
  c1Ms: number;
  alpha1Deg: number;
  beta2Deg: number;
  massFlowKgs: number;
  explodePct: number;
}

const TURBINE_PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometrik', position: [4.6, 3.2, 5.2], target: [0, 1.35, 0] },
  { id: 'front', label: 'Depan', position: [0, 1.5, 6.2], target: [0, 1.35, 0] },
  { id: 'side', label: 'Samping', position: [6.0, 1.5, 0.0], target: [0, 1.35, 0] },
  { id: 'top', label: 'Atas', position: [0.01, 6.6, 0.8], target: [0, 1.35, 0] },
];

export function TurbinAksialRotor3D() {
  const [rpm, setRpm] = useState(3000);
  const [c1Ms, setC1Ms] = useState(340);
  const [alpha1Deg, setAlpha1Deg] = useState(22);
  const [beta2Deg, setBeta2Deg] = useState(28);
  const [massFlowKgs, setMassFlowKgs] = useState(14);
  const [explodePct, setExplodePct] = useState(0);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('SI');
  const [playing, setPlaying] = useState(true);

  const triRef = useRef<HTMLCanvasElement | null>(null);

  const calc = useMemo(() => {
    const rMeanM = 0.42; // 420 mm mean pitch radius
    const uBlade = (2 * Math.PI * rpm * rMeanM) / 60;
    const a1 = (alpha1Deg * Math.PI) / 180;
    const b2 = (beta2Deg * Math.PI) / 180;

    // Nozzle exit components (inlet angle alpha1 measured from tangential plane as standard nozzle angle)
    const ca = c1Ms * Math.sin(a1); // axial flow velocity
    const cu1 = c1Ms * Math.cos(a1); // tangential whirl inlet
    const wu1 = cu1 - uBlade;
    const w1 = Math.hypot(ca, wu1);

    // Rotor exit (impulse-reaction blade discharge angle beta2 from tangential)
    const wu2 = -ca / Math.max(0.2, Math.tan(b2));
    const cu2 = wu2 + uBlade;
    const deltaCu = cu1 - cu2;
    const eulerWorkKjKg = (uBlade * deltaCu) / 1000;
    const powerKw = massFlowKgs * uBlade * deltaCu * 1e-3;
    const torqueNm = (powerKw * 1000) / Math.max(1, (2 * Math.PI * rpm) / 60);
    const etaBlade = THREE.MathUtils.clamp((2 * uBlade * deltaCu) / Math.max(1, c1Ms * c1Ms), 0, 0.96) * 100;

    return { uBlade, ca, cu1, cu2, wu1, wu2, w1, deltaCu, eulerWorkKjKg, powerKw, torqueNm, etaBlade };
  }, [rpm, c1Ms, alpha1Deg, beta2Deg, massFlowKgs]);

  // Synchronized Velocity Triangle Diagram (C1, U, W1)
  useEffect(() => {
    const cv = triRef.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || 520;
    const h = 114;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--cv-bg').trim() || '#0f172a';
    const f1 = styles.getPropertyValue('--cv-f1').trim() || '#38bdf8';
    const f2 = styles.getPropertyValue('--cv-f2').trim() || '#fb923c';
    const tan = styles.getPropertyValue('--cv-tan').trim() || '#fbbf24';
    const muted = styles.getPropertyValue('--muted').trim() || '#94a3b8';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const ox = 28;
    const oy = 24;
    const maxC = Math.max(380, c1Ms, calc.uBlade + 100);
    const sc = Math.min((w - 80) / maxC, 0.65);

    const c1x = ox + calc.cu1 * sc;
    const c1y = oy + Math.min(72, Math.max(24, calc.ca * sc * 0.55));
    const ux = ox + calc.uBlade * sc;

    const drawVec = (x1: number, y1: number, x2: number, y2: number, col: string, label: string) => {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 7 * Math.cos(ang - 0.35), y2 - 7 * Math.sin(ang - 0.35));
      ctx.lineTo(x2 - 7 * Math.cos(ang + 0.35), y2 - 7 * Math.sin(ang + 0.35));
      ctx.closePath();
      ctx.fill();
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(label, (x1 + x2) * 0.5 + 4, (y1 + y2) * 0.5 - 4);
    };

    const uDisp = displayVelocityMs(calc.uBlade, unitSystem);
    const c1Disp = displayVelocityMs(c1Ms, unitSystem);
    const w1Disp = displayVelocityMs(calc.w1, unitSystem);
    drawVec(ox, oy, ux, oy, tan, `U=${fmt(uDisp.val, 0)}`);
    drawVec(ox, oy, c1x, c1y, f2, `C₁=${fmt(c1Disp.val, 0)}`);
    drawVec(ux, oy, c1x, c1y, f1, `W₁=${fmt(w1Disp.val, 0)}`);

    ctx.fillStyle = muted;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(`Segitiga Kecepatan Sisi Masuk Rotor (${uDisp.unit})`, ox, h - 8);
  }, [c1Ms, calc.uBlade, calc.cu1, calc.ca, calc.w1, unitSystem]);

  const stageParams = useMemo<TurbineParams>(
    () => ({ rpm, c1Ms, alpha1Deg, beta2Deg, massFlowKgs, explodePct }),
    [rpm, c1Ms, alpha1Deg, beta2Deg, massFlowKgs, explodePct]
  );

  const buildTurbineScene = useCallback((ctx: ThreeSceneContext): ThreeSceneController<TurbineParams> => {
    const { scene, inspectables } = ctx;
    const root = new THREE.Group();
    scene.add(root);

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.90 });
    const discMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.86 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.84 });
    const statorMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.34, metalness: 0.82 });
    const glassCasingMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.08,
      roughness: 0.15,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.20 : 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Pedestal Base & Bearing Saddles
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 3.0), baseMat);
    basePlate.position.y = 0.11;
    basePlate.receiveShadow = true;
    basePlate.castShadow = true;
    const bearingFront = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.24), baseMat);
    bearingFront.position.set(0, 0.72, 1.05);
    const bearingBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.24), baseMat);
    bearingBack.position.set(0, 0.72, -1.05);
    markPart(basePlate, 'Dudukan Bantalan Turbin', 'Base Frame + Front/Rear Journal Pedestals', inspectables);
    root.add(basePlate, bearingFront, bearingBack);

    const axisY = 1.35;

    // Translucent Cutaway Casing Shroud
    const casingMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 1.8, 40, 1, true), glassCasingMat);
    casingMesh.rotation.x = Math.PI / 2;
    casingMesh.position.set(0, axisY, 0);
    casingMesh.renderOrder = 4;
    markPart(casingMesh, 'Casing Turbin Cutaway', 'High-Pressure Turbine Housing Shroud', inspectables);
    root.add(casingMesh);

    // Stator Nozzle Ring (Stationary upstream Z = -0.38)
    const statorGroup = new THREE.Group();
    statorGroup.position.set(0, axisY, -0.38);
    const statorRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.08, 12, 36), discMat);
    const vaneGeo = new THREE.BoxGeometry(0.06, 0.42, 0.28);
    const vaneInst = new THREE.InstancedMesh(vaneGeo, statorMat, 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      _dummy.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
      _dummy.rotation.set(0, 0, a);
      _dummy.updateMatrix();
      vaneInst.setMatrixAt(i, _dummy.matrix);
    }
    vaneInst.instanceMatrix.needsUpdate = true;
    vaneInst.frustumCulled = false;
    statorGroup.add(statorRing, vaneInst);
    markPart(statorGroup, 'Cincin Nozel Stator (α₁)', '14 Stationary Nozzle Guide Vanes', inspectables);
    root.add(statorGroup);

    // Rotor Assembly (Shaft + Hub Disc + 18 Aerodynamic Rotor Blades)
    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(0, axisY, 0.22);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.55, 28), shaftMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = -0.22;
    shaft.castShadow = true;

    const rotorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.24, 36), discMat);
    rotorDisc.rotation.x = Math.PI / 2;
    rotorDisc.castShadow = true;

    const bladeGeo = new THREE.BoxGeometry(0.05, 0.46, 0.30);
    const bladeCount = 18;
    const bladesInst = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
    bladesInst.castShadow = true;
    bladesInst.frustumCulled = false;

    rotorGroup.add(shaft, rotorDisc, bladesInst);
    markPart(rotorGroup, 'Rotor Turbin & 18 Sudu (β₂)', 'Nickel-Alloy Bladed Disc · Kerja Euler U·ΔCu', inspectables);
    root.add(rotorGroup);

    // Animated Steam / Hot-Gas Jet Particles (InstancedMesh)
    const particleCount = 36;
    const particleGeo = new THREE.SphereGeometry(0.038, 8, 8);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const particleInst = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particleInst.frustumCulled = false;
    root.add(particleInst);

    let rotAngle = 0;
    let curExplode = 0;
    let lastBeta = -1;
    let lastAlpha = -1;

    return {
      updateParams: (p) => {
        if (p.alpha1Deg !== lastAlpha) {
          lastAlpha = p.alpha1Deg;
          const tilt = THREE.MathUtils.degToRad(90 - p.alpha1Deg);
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            _dummy.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
            _dummy.rotation.set(0, 0, a);
            _dummy.rotateX(tilt * 0.45);
            _dummy.updateMatrix();
            vaneInst.setMatrixAt(i, _dummy.matrix);
          }
          vaneInst.instanceMatrix.needsUpdate = true;
        }
        if (p.beta2Deg !== lastBeta) {
          lastBeta = p.beta2Deg;
          const tilt = THREE.MathUtils.degToRad(90 - p.beta2Deg);
          for (let i = 0; i < bladeCount; i++) {
            const a = (i / bladeCount) * Math.PI * 2;
            _dummy.position.set(Math.cos(a) * 0.79, Math.sin(a) * 0.79, 0);
            _dummy.rotation.set(0, 0, a);
            _dummy.rotateX(-tilt * 0.5);
            _dummy.updateMatrix();
            bladesInst.setMatrixAt(i, _dummy.matrix);
          }
          bladesInst.instanceMatrix.needsUpdate = true;
        }
      },
      tick: (dt, elapsed, p) => {
        curExplode = THREE.MathUtils.damp(curExplode, p.explodePct / 100, 7, Math.max(0.016, dt));

        const visOmega = Math.min(8.0, Math.max(0.7, (p.rpm / 1800) * 3.0));
        if (dt > 0) {
          rotAngle = (rotAngle + visOmega * dt) % (Math.PI * 200);
        }

        rotorGroup.rotation.z = rotAngle;
        rotorGroup.position.z = 0.22 + curExplode * 0.65;
        statorGroup.position.z = -0.38 - curExplode * 0.65;
        casingMesh.position.y = axisY + curExplode * 1.45;

        // Animate axial fluid particles deflected by nozzle alpha1 -> rotor exhaust
        const flowSpeed = 0.45 + (p.c1Ms / 500) * 1.1;
        for (let i = 0; i < particleCount; i++) {
          const phase = (elapsed * flowSpeed + i / particleCount) % 1;
          const z = -1.15 + phase * 2.3;
          const laneAngle = (i / particleCount) * Math.PI * 2 + (z > -0.25 ? phase * (1.2 - p.alpha1Deg * 0.02) : 0);
          const rad = 0.72 + (i % 3) * 0.08;
          _dummy.position.set(Math.cos(laneAngle) * rad, axisY + Math.sin(laneAngle) * rad, z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(1, 1, 1.8);
          _dummy.updateMatrix();
          particleInst.setMatrixAt(i, _dummy.matrix);

          // Color transitions from hot orange inlet -> cool sky-blue expanded exhaust
          _color.setHSL(0.07 + phase * 0.48, 0.92, 0.58);
          particleInst.setColorAt(i, _color);
        }
        particleInst.instanceMatrix.needsUpdate = true;
        if (particleInst.instanceColor) particleInst.instanceColor.needsUpdate = true;
      },
      dispose: () => {
        vaneGeo.dispose();
        bladeGeo.dispose();
        particleGeo.dispose();
      },
    };
  }, []);

  return (
    <LabShell
      equation="w_Euler = U · (C_u1 − C_u2)   ·   P = ṁ · U · ΔC_u   ·   η_b = 2 U ΔC_u / C₁²"
      onReset={() => {
        setRpm(3000);
        setC1Ms(340);
        setAlpha1Deg(22);
        setBeta2Deg(28);
        setMassFlowKgs(14);
        setExplodePct(0);
        setUnitSystem('SI');
        setPlaying(true);
      }}
      legend={[
        { label: 'Kecepatan Relatif W₁ & Sudu Rotor', colorVar: '--cv-f1' },
        { label: 'Kecepatan Mutlak Nozel C₁ & Gas Masuk', colorVar: '--cv-f2' },
        { label: 'Kecepatan Keliling Sudu U', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Segmented
              testId="turbine-unit-toggle"
              value={unitSystem}
              onChange={setUnitSystem}
              options={[
                { value: 'SI', label: 'SI (MW, N·m, m/s)' },
                { value: 'Imperial', label: 'Imperial (hp, lbf·ft, ft/s)' },
              ]}
            />
          </div>

          <ThreeStage
            height={380}
            testId="lab-sim-turbine-3d"
            title="WebGL 3D · Axial Gas/Steam Turbine Rotor"
            subtitle={(() => {
              const uSub = displayVelocityMs(calc.uBlade, unitSystem);
              return `U = ${fmt(uSub.val, uSub.digits)} ${uSub.unit} · η_b = ${fmt(calc.etaBlade, 1)}% · Klik komponen untuk inspeksi`;
            })()}
            params={stageParams}
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            cameraPresets={TURBINE_PRESETS}
            buildScene={buildTurbineScene}
          />

          <div className="overflow-hidden rounded-lg border border-[var(--border)]">
            <canvas ref={triRef} className="block h-[114px] w-full" aria-label="Segitiga kecepatan turbin aksial" />
          </div>
        </div>
      }
      controls={
        <div className="space-y-1">
          <Slider id="tb-rpm" label="Putaran Rotor n" value={rpm} min={900} max={6000} step={100} unit="rpm" onChange={setRpm} />
          <Slider
            id="tb-c1"
            label="Laju Semburan C₁"
            value={c1Ms}
            min={180}
            max={600}
            step={10}
            unit={unitSystem === 'Imperial' ? 'ft/s' : 'm/s'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'velocity', 'm/s', 'ft/s'), 0) : String(v))}
            onChange={setC1Ms}
          />
          <Slider id="tb-a1" label="Sudut Nozel α₁" value={alpha1Deg} min={12} max={40} step={1} unit="°" onChange={setAlpha1Deg} />
          <Slider id="tb-b2" label="Sudut Sudu Keluar β₂" value={beta2Deg} min={15} max={45} step={1} unit="°" onChange={setBeta2Deg} />
          <Slider id="tb-m" label="Laju Alir Massa ṁ" value={massFlowKgs} min={2} max={40} step={1} unit="kg/s" onChange={setMassFlowKgs} />
          <Slider id="tb-exp" label="Exploded View 3D" value={explodePct} min={0} max={100} step={5} unit="%" onChange={setExplodePct} />
        </div>
      }
      readouts={(() => {
        const uD = displayVelocityMs(calc.uBlade, unitSystem);
        const pD = displayPowerKw(calc.powerKw, unitSystem);
        const tD = displayTorque(calc.torqueNm, unitSystem);
        const dcuD = displayVelocityMs(calc.deltaCu, unitSystem);
        return [
          { label: 'Kecepatan Sudu U', value: `${fmt(uD.val, uD.digits)} ${uD.unit}`, tone: 'accent' as const },
          { label: 'Kerja Spesifik Euler', value: `${fmt(calc.eulerWorkKjKg, 1)} kJ/kg`, tone: 'default' as const },
          { label: 'Daya Poros Turbin Ẇ', value: `${fmt(pD.val, pD.digits)} ${pD.unit}`, tone: 'success' as const },
          { label: 'Torsi Poros Turbin T', value: `${fmt(tD.val, tD.digits)} ${tD.unit}`, tone: 'default' as const },
          { label: 'Defleksi Tangensial ΔC_u', value: `${fmt(dcuD.val, 0)} ${dcuD.unit}`, tone: 'warning' as const },
          { label: 'Efisiensi Diagram η_b', value: `${fmt(calc.etaBlade, 1)} %`, tone: calc.etaBlade >= 70 ? 'success' as const : 'warning' as const },
        ];
      })()}
      controlsFooter={
        <MechUnitConverter
          defaultCategory="power"
          testId="turbine-unit-converter"
          samples={[
            { label: 'Daya Turbin Ẇ', category: 'power', unitId: 'kW', value: calc.powerKw },
            { label: 'Torsi Poros T', category: 'torque', unitId: 'N·m', value: calc.torqueNm },
            { label: 'Kecepatan Sudu U', category: 'velocity', unitId: 'm/s', value: calc.uBlade },
            { label: 'Jet Nozel C₁', category: 'velocity', unitId: 'm/s', value: c1Ms },
          ]}
        />
      }
    />
  );
}
