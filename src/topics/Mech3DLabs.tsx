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
  displayLengthMm,
  displayPressureMpa,
  displayTorque,
  displayVelocityMs,
  type UnitSystem,
} from '../lib/mechUnits';

// Reusable helpers outside render loops (zero GC churn)
const _dummyObj = new THREE.Object3D();
const _stressColor = new THREE.Color();
const _vecA = new THREE.Vector3();

function createMachinedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 115 + Math.round(Math.sin(y * 0.7) * 20 + ((y * 37) % 28));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

function createArrowMesh(colorHex: number): { group: THREE.Group; setVector: (origin: THREE.Vector3, dir: THREE.Vector3, len: number) => void } {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.2,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1, 10), mat);
  shaft.position.y = 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.19, 12), mat);
  head.position.y = 1.095;
  group.add(shaft, head);

  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  const nDir = new THREE.Vector3();

  return {
    group,
    setVector: (origin: THREE.Vector3, dir: THREE.Vector3, len: number) => {
      if (len < 0.06) {
        group.visible = false;
        return;
      }
      group.visible = true;
      group.position.copy(origin);
      nDir.copy(dir).normalize();
      q.setFromUnitVectors(up, nDir);
      group.quaternion.copy(q);
      const bodyLen = Math.max(0.05, len - 0.19);
      shaft.scale.set(1, bodyLen, 1);
      shaft.position.y = bodyLen * 0.5;
      head.position.y = bodyLen + 0.095;
    },
  };
}

function createSpurGearGeometry(
  teeth: number,
  pitchRadius: number,
  thickness: number,
  boreRadius: number
): THREE.ExtrudeGeometry {
  const m = (2 * pitchRadius) / Math.max(8, teeth);
  const addendum = 0.9 * m;
  const dedendum = 1.1 * m;
  const rOuter = pitchRadius + addendum;
  const rRoot = Math.max(boreRadius + 0.06, pitchRadius - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.28;
    const a3 = a0 + step * 0.50;
    const a4 = a0 + step * 0.62;
    const a5 = a0 + step * 0.84;

    const p0x = Math.cos(a0) * rRoot;
    const p0y = Math.sin(a0) * rRoot;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    shape.lineTo(Math.cos(a2) * rOuter, Math.sin(a2) * rOuter);
    shape.lineTo(Math.cos(a3) * rOuter, Math.sin(a3) * rOuter);
    shape.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
    shape.lineTo(Math.cos(a5) * rRoot, Math.sin(a5) * rRoot);
  }
  shape.closePath();

  const boreHole = new THREE.Path();
  boreHole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(boreHole);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.025, thickness * 0.08),
    bevelSize: Math.min(0.022, m * 0.15),
    bevelSegments: 2,
    curveSegments: 16,
  });
  extrude.translate(0, 0, -thickness / 2);
  extrude.computeVertexNormals();
  return extrude;
}

function createSteppedShaftGeometry(segments: [number, number][]): THREE.LatheGeometry {
  const pts = segments.map(([r, y]) => new THREE.Vector2(r, y));
  const geom = new THREE.LatheGeometry(pts, 32);
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

function markPart(obj: THREE.Object3D, partName: string, partSpec: string, inspectables: THREE.Object3D[]) {
  obj.userData.partName = partName;
  obj.userData.partSpec = partSpec;
  inspectables.push(obj);
}

// ============================================================================
// 1. SIMULASI 3D: Mekanisme Engkol-Peluncur & Roda Gila (Crank-Slider 3D)
// ============================================================================
interface CrankParams {
  rMm: number;
  lMm: number;
  rpm: number;
  pGasMpa: number;
  boreMm: number;
  explodePct: number;
  showVectors: boolean;
  speedScale: number;
}

const CRANK_PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometrik', position: [4.8, 3.6, 5.2], target: [0, 1.4, 0] },
  { id: 'front', label: 'Depan', position: [0, 1.7, 6.2], target: [0, 1.5, 0] },
  { id: 'side', label: 'Samping', position: [6.0, 1.8, 0.1], target: [0, 1.5, 0] },
  { id: 'top', label: 'Atas', position: [0.01, 7.2, 0.8], target: [0, 1.2, 0] },
];

export function MekanismeEngkolPeluncur3D() {
  const [rMm, setRMm] = useState(45);
  const [lMm, setLMm] = useState(150);
  const [rpm, setRpm] = useState(900);
  const [pGasMpa, setPGasMpa] = useState(2.8);
  const [boreMm, setBoreMm] = useState(82);
  const [explodePct, setExplodePct] = useState(0);
  const [showVectors, setShowVectors] = useState<'on' | 'off'>('on');
  const [speedScale, setSpeedScale] = useState<'0.25' | '1'>('1');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('SI');
  const [playing, setPlaying] = useState(true);
  const [liveAngleDeg, setLiveAngleDeg] = useState(35);

  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const safeLMm = Math.max(rMm * 2.1, lMm);

  const calc = useMemo(() => {
    const r = rMm * 1e-3;
    const L = safeLMm * 1e-3;
    const lambda = r / L;
    const omega = (2 * Math.PI * rpm) / 60;
    const strokeMm = 2 * rMm;

    const th = (liveAngleDeg * Math.PI) / 180;
    const sinTh = Math.sin(th);
    const cosTh = Math.cos(th);
    const sinBeta = THREE.MathUtils.clamp(lambda * sinTh, -0.95, 0.95);
    const cosBeta = Math.sqrt(1 - sinBeta * sinBeta);
    const betaDeg = (Math.asin(sinBeta) * 180) / Math.PI;

    const xSliderMm = rMm * cosTh + safeLMm * cosBeta;
    const vPiston = r * omega * (sinTh + (lambda / 2) * Math.sin(2 * th));
    const aPiston = r * omega * omega * (cosTh + lambda * Math.cos(2 * th));
    const vMax = r * omega * Math.sqrt(1 + lambda * lambda);

    const areaM2 = (Math.PI * (boreMm * 1e-3) ** 2) / 4;
    const fGas = pGasMpa * 1e6 * areaM2;
    const fThrust = Math.abs(fGas * (sinBeta / cosBeta));
    const torqueNm = (fGas * r * Math.sin(th + Math.asin(sinBeta))) / cosBeta;

    return {
      lambda,
      omega,
      strokeMm,
      xSliderMm,
      vPiston,
      aPiston,
      vMax,
      betaDeg,
      fGas,
      fThrust,
      torqueNm,
    };
  }, [rMm, safeLMm, rpm, pGasMpa, boreMm, liveAngleDeg]);

  // Synchronized Torque & Velocity curve canvas
  useEffect(() => {
    const cv = chartRef.current;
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
    const muted = styles.getPropertyValue('--muted').trim() || '#94a3b8';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 42;
    const padR = 14;
    const padT = 18;
    const padB = 20;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    const midY = padT + ph * 0.5;

    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, midY);
    ctx.lineTo(w - padR, midY);
    ctx.stroke();

    const r = rMm * 1e-3;
    const lam = rMm / safeLMm;
    const areaM2 = (Math.PI * (boreMm * 1e-3) ** 2) / 4;
    const fGas = pGasMpa * 1e6 * areaM2;
    const tScale = Math.max(1, fGas * r * 1.15);

    // Torque T(theta)
    ctx.strokeStyle = f1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * Math.PI * 2;
      const sinB = THREE.MathUtils.clamp(lam * Math.sin(th), -0.95, 0.95);
      const tVal = (fGas * r * Math.sin(th + Math.asin(sinB))) / Math.sqrt(1 - sinB * sinB);
      const px = padL + (i / 90) * pw;
      const py = midY - (tVal / tScale) * (ph * 0.44);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Piston velocity v_p(theta)
    ctx.strokeStyle = tan;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * Math.PI * 2;
      const vNorm = Math.sin(th) + (lam / 2) * Math.sin(2 * th);
      const px = padL + (i / 90) * pw;
      const py = midY - (vNorm / 1.2) * (ph * 0.42);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active angle cursor
    const curX = padL + (liveAngleDeg / 360) * pw;
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(curX, padT);
    ctx.lineTo(curX, h - padB);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = muted;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('T(θ)', 8, padT + 10);
    ctx.fillText('0°', padL, h - 6);
    ctx.fillText('180°', padL + pw * 0.5 - 12, h - 6);
    ctx.fillText('360°', w - padR - 24, h - 6);
    const tDisp = displayTorque(calc.torqueNm, unitSystem);
    const vDisp = displayVelocityMs(calc.vPiston, unitSystem);
    ctx.fillStyle = f1;
    ctx.fillText(`T=${fmt(tDisp.val, tDisp.digits)} ${tDisp.unit}`, padL + 8, 13);
    ctx.fillStyle = tan;
    ctx.fillText(`v_p=${fmt(vDisp.val, vDisp.digits)} ${vDisp.unit}`, padL + 128, 13);
  }, [rMm, safeLMm, pGasMpa, boreMm, liveAngleDeg, calc.torqueNm, calc.vPiston, unitSystem]);

  const stageParams = useMemo<CrankParams>(
    () => ({
      rMm,
      lMm: safeLMm,
      rpm,
      pGasMpa,
      boreMm,
      explodePct,
      showVectors: showVectors === 'on',
      speedScale: Number(speedScale),
    }),
    [rMm, safeLMm, rpm, pGasMpa, boreMm, explodePct, showVectors, speedScale]
  );

  const buildCrankScene = useCallback((ctx: ThreeSceneContext): ThreeSceneController<CrankParams> => {
    const { scene, inspectables, renderer } = ctx;
    const metalRoughTex = createMachinedMetalTexture(renderer.capabilities.getMaxAnisotropy());

    const root = new THREE.Group();
    scene.add(root);

    const castBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
    const steelCrankMat = new THREE.MeshStandardMaterial({
      color: 0xa8b5c7,
      roughness: 0.25,
      metalness: 0.92,
      roughnessMap: metalRoughTex,
    });
    const brassBearingMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.88 });
    const forgedRodMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.78 });
    const aluminumPistonMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.88,
      roughnessMap: metalRoughTex,
    });
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.65 });
    const flywheelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 });
    const boltMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.94 });
    const glassCylinderMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.05,
      roughness: 0.12,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.24 : 0.25,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.58, metalness: 0.55 });
    const gasGlowMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });

    // 1. Cast Iron Pedestal Base
    const baseGroup = new THREE.Group();
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.2), castBaseMat);
    basePlate.position.y = 0.11;
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    baseGroup.add(basePlate);

    const pillarGeo = new THREE.BoxGeometry(0.24, 0.95, 0.56);
    const leftPillar = new THREE.Mesh(pillarGeo, castBaseMat);
    leftPillar.position.set(0, 0.68, -0.68);
    leftPillar.castShadow = true;
    const rightPillar = new THREE.Mesh(pillarGeo, castBaseMat);
    rightPillar.position.set(0, 0.68, 0.58);
    rightPillar.castShadow = true;
    baseGroup.add(leftPillar, rightPillar);
    markPart(baseGroup, 'Rangka Dudukan Mesin', 'Cast Iron Pedestal · Base & Pillow Blocks', inspectables);
    root.add(baseGroup);

    const crankCenterY = 0.96;

    // 2. Crankshaft Group
    const crankGroup = new THREE.Group();
    crankGroup.position.set(0, crankCenterY, 0);

    const mainShaftMesh = new THREE.Mesh(
      createSteppedShaftGeometry([
        [0.10, -1.05],
        [0.10, -0.45],
        [0.14, -0.45],
        [0.14, -0.34],
        [0.01, -0.34],
      ]),
      steelCrankMat
    );
    mainShaftMesh.castShadow = true;

    const rearShaftMesh = new THREE.Mesh(
      createSteppedShaftGeometry([
        [0.01, 0.34],
        [0.14, 0.34],
        [0.14, 0.45],
        [0.10, 0.45],
        [0.10, 0.95],
      ]),
      steelCrankMat
    );
    rearShaftMesh.castShadow = true;

    const webShape = new THREE.Shape();
    webShape.moveTo(-0.16, -0.18);
    webShape.lineTo(0.16, -0.18);
    webShape.lineTo(0.11, 0.72);
    webShape.absarc(0, 0.72, 0.11, 0, Math.PI, false);
    webShape.lineTo(-0.16, -0.18);

    const webGeo = new THREE.ExtrudeGeometry(webShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    webGeo.translate(0, 0, -0.055);
    const webFront = new THREE.Mesh(webGeo, forgedRodMat);
    webFront.position.z = 0.23;
    webFront.castShadow = true;
    const webBack = new THREE.Mesh(webGeo, forgedRodMat);
    webBack.position.z = -0.23;
    webBack.castShadow = true;

    const crankPinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.46, 24), steelCrankMat);
    crankPinMesh.rotation.x = Math.PI / 2;
    crankPinMesh.position.set(0, 0.5, 0);
    crankPinMesh.castShadow = true;

    crankGroup.add(mainShaftMesh, rearShaftMesh, webFront, webBack, crankPinMesh);
    markPart(crankGroup, 'Poros Engkol (Crankshaft)', 'Forged Alloy Steel AISI 4340 · Counterweighted', inspectables);
    root.add(crankGroup);

    // 3. Heavy Flywheel + 8 Timing Holes/Bolts (InstancedMesh)
    const flywheelGroup = new THREE.Group();
    flywheelGroup.position.set(0, crankCenterY, -0.92);
    const fwLathe = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.11, -0.10),
        new THREE.Vector2(0.32, -0.10),
        new THREE.Vector2(0.32, -0.05),
        new THREE.Vector2(0.70, -0.05),
        new THREE.Vector2(0.70, -0.12),
        new THREE.Vector2(0.86, -0.12),
        new THREE.Vector2(0.86, 0.12),
        new THREE.Vector2(0.70, 0.12),
        new THREE.Vector2(0.70, 0.05),
        new THREE.Vector2(0.32, 0.05),
        new THREE.Vector2(0.32, 0.10),
        new THREE.Vector2(0.11, 0.10),
      ],
      40
    );
    fwLathe.rotateX(Math.PI / 2);
    const fwMesh = new THREE.Mesh(fwLathe, flywheelMat);
    fwMesh.castShadow = true;
    const fwRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 10, 48), brassBearingMat);

    const fwBolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.038, 0.038, 0.14, 6), boltMat, 8);
    fwBolts.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      _dummyObj.position.set(Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      fwBolts.setMatrixAt(i, _dummyObj.matrix);
    }
    fwBolts.instanceMatrix.needsUpdate = true;
    fwBolts.frustumCulled = false;

    flywheelGroup.add(fwMesh, fwRing, fwBolts);
    markPart(flywheelGroup, 'Roda Gila (Flywheel)', 'Peredam Fluktuasi Torsi · 8 Baut Penyeimbang', inspectables);
    root.add(flywheelGroup);

    // 4. Connecting Rod
    const rodGroup = new THREE.Group();
    const rodShank = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.09), forgedRodMat);
    rodShank.position.y = 0.5;
    rodShank.castShadow = true;
    const bigEndCap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.18, 24), brassBearingMat);
    bigEndCap.rotation.x = Math.PI / 2;
    bigEndCap.castShadow = true;
    const smallEndBushing = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.16, 20), brassBearingMat);
    smallEndBushing.rotation.x = Math.PI / 2;
    smallEndBushing.position.y = 1.0;
    smallEndBushing.castShadow = true;
    rodGroup.add(rodShank, bigEndCap, smallEndBushing);
    markPart(rodGroup, 'Batang Hubung (Con-Rod)', 'Forged H-Beam + Bronze Journal Bushings', inspectables);
    root.add(rodGroup);

    // 5. Piston + Rings + Wrist Pin
    const pistonGroup = new THREE.Group();
    const pistonBody = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.42),
          new THREE.Vector2(0.42, 0.42),
          new THREE.Vector2(0.42, 0.25),
          new THREE.Vector2(0.39, 0.25),
          new THREE.Vector2(0.39, 0.21),
          new THREE.Vector2(0.42, 0.21),
          new THREE.Vector2(0.42, -0.26),
          new THREE.Vector2(0.35, -0.26),
          new THREE.Vector2(0.35, 0.05),
          new THREE.Vector2(0.0, 0.05),
        ],
        32
      ),
      aluminumPistonMat
    );
    pistonBody.castShadow = true;
    const compRing = new THREE.Mesh(new THREE.TorusGeometry(0.422, 0.015, 8, 36), ringMat);
    compRing.rotation.x = Math.PI / 2;
    compRing.position.y = 0.23;
    const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.72, 20), steelCrankMat);
    wristPin.rotation.x = Math.PI / 2;
    pistonGroup.add(pistonBody, compRing, wristPin);
    markPart(pistonGroup, 'Piston & Pena Piston', 'Aluminium Silikon + Cincin Kompresi', inspectables);
    root.add(pistonGroup);

    // 6. Optical Cutaway Cylinder Sleeve + Combustion Volume Indicator + Cooling Fins
    const cylGroup = new THREE.Group();
    const cylSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.05, 36, 1, true), glassCylinderMat);
    cylSleeve.renderOrder = 4;
    const topHeadFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 36), castBaseMat);
    topHeadFlange.position.y = 1.08;
    topHeadFlange.castShadow = true;

    const chamberGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.42, 28), gasGlowMat);
    chamberGlow.position.y = 0.80;

    const finCount = 6;
    const finMesh = new THREE.InstancedMesh(new THREE.RingGeometry(0.49, 0.68, 36), finMat, finCount);
    finMesh.rotation.x = -Math.PI / 2;
    for (let i = 0; i < finCount; i++) {
      _dummyObj.position.set(0, 0, -0.55 + i * 0.24);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      finMesh.setMatrixAt(i, _dummyObj.matrix);
    }
    finMesh.instanceMatrix.needsUpdate = true;
    finMesh.frustumCulled = false;

    cylGroup.add(cylSleeve, topHeadFlange, chamberGlow, finMesh);
    markPart(cylGroup, 'Blok Silinder & Ruang Bakar', 'Optical Cutaway Sleeve · Cooling Fins', inspectables);
    root.add(cylGroup);

    // 7. Live 3D Engineering Force & Velocity Arrows
    const gasArrow = createArrowMesh(0xf97316); // Orange downward gas pressure F_g
    const thrustArrow = createArrowMesh(0x34d399); // Emerald lateral cylinder wall thrust F_n
    const velArrow = createArrowMesh(0x38bdf8); // Sky piston velocity v_p
    root.add(gasArrow.group, thrustArrow.group, velArrow.group);

    let crankAngle = 0.6;
    let curExplode = 0;
    let frameThrottle = 0;
    const _dirDown = new THREE.Vector3(0, -1, 0);
    const _dirLat = new THREE.Vector3(1, 0, 0);
    const _dirVel = new THREE.Vector3(0, 1, 0);

    return {
      updateParams: () => {},
      tick: (dt, _elapsed, p) => {
        const visualScale = 0.011;
        const r = p.rMm * visualScale;
        const L = p.lMm * visualScale;
        const boreScale = p.boreMm / 82;

        curExplode = THREE.MathUtils.damp(curExplode, p.explodePct / 100, 7, Math.max(0.016, dt));

        const visualOmega = Math.min(8.5, Math.max(0.5, (p.rpm / 600) * 2.4)) * p.speedScale;
        if (dt > 0) {
          crankAngle = (crankAngle + visualOmega * dt) % (Math.PI * 2);
          frameThrottle += dt;
          if (frameThrottle > 0.08) {
            frameThrottle = 0;
            setLiveAngleDeg(Math.round((crankAngle * 180) / Math.PI) % 360);
          }
        }

        crankPinMesh.position.y = r;
        const webScaleY = Math.max(0.55, r / 0.5);
        webFront.scale.y = webScaleY;
        webBack.scale.y = webScaleY;

        crankGroup.rotation.z = -crankAngle;
        flywheelGroup.rotation.z = -crankAngle;

        const pinX = r * Math.sin(crankAngle);
        const pinY = r * Math.cos(crankAngle);
        const sinBeta = THREE.MathUtils.clamp(-pinX / L, -0.92, 0.92);
        const beta = Math.asin(sinBeta);
        const pistonLocalY = pinY + L * Math.cos(beta);

        flywheelGroup.position.z = -0.92 - curExplode * 0.95;
        rodGroup.position.set(pinX, crankCenterY + pinY, curExplode * 0.65);
        rodGroup.rotation.z = -beta;
        rodShank.scale.y = L;
        rodShank.position.y = L * 0.5;
        smallEndBushing.position.y = L;

        const pistonWorldY = crankCenterY + pistonLocalY + curExplode * 0.75;
        pistonGroup.position.set(0, pistonWorldY, curExplode * 0.25);
        pistonGroup.scale.set(boreScale, 1, boreScale);

        cylGroup.position.set(0, crankCenterY + r + L * 0.95 + curExplode * 1.45, -curExplode * 0.45);
        cylGroup.scale.set(boreScale, 1, boreScale);

        // Combustion glow brightest right after TDC (power stroke phase)
        const powerPhase = Math.max(0, Math.cos(crankAngle - 0.35));
        gasGlowMat.opacity = (0.08 + 0.38 * powerPhase * (p.pGasMpa / 6.0)) * (1 - curExplode * 0.6);

        // 3D Force Vectors
        if (p.showVectors && curExplode < 0.2) {
          _vecA.set(0, pistonWorldY + 0.95, 0);
          gasArrow.setVector(_vecA, _dirDown, 0.35 + (p.pGasMpa / 6.0) * 0.55);

          const thrustSign = sinBeta >= 0 ? 1 : -1;
          _dirLat.set(thrustSign, 0, 0);
          _vecA.set(thrustSign * 0.45 * boreScale, pistonWorldY + 0.1, 0);
          thrustArrow.setVector(_vecA, _dirLat, Math.min(0.95, Math.abs(Math.tan(beta)) * 2.2));

          const vNorm = Math.sin(crankAngle) + ((p.rMm / p.lMm) * 0.5) * Math.sin(2 * crankAngle);
          _dirVel.set(0, vNorm >= 0 ? -1 : 1, 0);
          _vecA.set(-0.62 * boreScale, pistonWorldY + 0.1, 0);
          velArrow.setVector(_vecA, _dirVel, Math.min(1.0, Math.abs(vNorm) * 0.85));
        } else {
          gasArrow.group.visible = false;
          thrustArrow.group.visible = false;
          velArrow.group.visible = false;
        }
      },
      dispose: () => {
        metalRoughTex.dispose();
        webGeo.dispose();
        fwLathe.dispose();
      },
    };
  }, []);

  return (
    <LabShell
      equation="x(θ) = r cosθ + √(L² − r² sin²θ)   ·   T(θ) = F_g · r · sin(θ+β)/cosβ"
      onReset={() => {
        setRMm(45);
        setLMm(150);
        setRpm(900);
        setPGasMpa(2.8);
        setBoreMm(82);
        setExplodePct(0);
        setShowVectors('on');
        setSpeedScale('1');
        setUnitSystem('SI');
        setPlaying(true);
      }}
      legend={[
        { label: 'Poros Engkol & Kecepatan v_p', colorVar: '--cv-f1' },
        { label: 'Tekanan Gas F_g & Bantalan', colorVar: '--cv-f2' },
        { label: 'Gaya Samping Dinding F_n', colorVar: '--cv-f3' },
      ]}
      stage={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              testId="crank-vectors-toggle"
              value={showVectors}
              onChange={setShowVectors}
              options={[
                { value: 'on', label: 'Vektor Gaya 3D' },
                { value: 'off', label: 'Tanpa Vektor' },
              ]}
            />
            <Segmented
              testId="crank-speed-toggle"
              value={speedScale}
              onChange={setSpeedScale}
              options={[
                { value: '0.25', label: '0,25× Lambat' },
                { value: '1', label: '1× Normal' },
              ]}
            />
            <Segmented
              testId="crank-unit-toggle"
              value={unitSystem}
              onChange={setUnitSystem}
              options={[
                { value: 'SI', label: 'SI (N·m, MPa)' },
                { value: 'Imperial', label: 'Imperial (lbf, psi)' },
              ]}
            />
          </div>

          <ThreeStage
            height={380}
            testId="lab-sim-crank-slider-3d"
            title="WebGL 3D · Crank-Slider & Flywheel"
            subtitle={`θ ≈ ${liveAngleDeg}° · L/r = ${fmt(safeLMm / rMm, 2)} · Klik bagian untuk inspeksi`}
            params={stageParams}
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            cameraPresets={CRANK_PRESETS}
            buildScene={buildCrankScene}
          />

          <div className="overflow-hidden rounded-lg border border-[var(--border)]">
            <canvas ref={chartRef} className="block h-[112px] w-full" aria-label="Grafik torsi engkol dan kecepatan piston vs sudut" />
          </div>
        </div>
      }
      controls={
        <div className="space-y-1">
          <Slider
            id="cs-r"
            label="Jari-jari Engkol r"
            value={rMm}
            min={30}
            max={75}
            step={1}
            unit={unitSystem === 'Imperial' ? 'in' : 'mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'length', 'mm', 'in'), 2) : String(v))}
            onChange={setRMm}
          />
          <Slider
            id="cs-l"
            label="Batang Hubung L"
            value={safeLMm}
            min={Math.round(rMm * 2.1)}
            max={240}
            step={2}
            unit={unitSystem === 'Imperial' ? 'in' : 'mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'length', 'mm', 'in'), 2) : String(v))}
            onChange={setLMm}
          />
          <Slider id="cs-rpm" label="Putaran Poros n" value={rpm} min={150} max={3000} step={50} unit="rpm" onChange={setRpm} />
          <Slider
            id="cs-pgas"
            label="Tekanan Gas P"
            value={pGasMpa}
            min={0.5}
            max={6.0}
            step={0.1}
            unit={unitSystem === 'Imperial' ? 'psi' : 'MPa'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'pressure', 'MPa', 'psi'), 0) : fmt(v, 1))}
            onChange={setPGasMpa}
          />
          <Slider
            id="cs-bore"
            label="Diameter Piston D"
            value={boreMm}
            min={60}
            max={110}
            step={2}
            unit={unitSystem === 'Imperial' ? 'in' : 'mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'length', 'mm', 'in'), 2) : String(v))}
            onChange={setBoreMm}
          />
          <Slider id="cs-exp" label="Exploded View 3D" value={explodePct} min={0} max={100} step={5} unit="%" onChange={setExplodePct} />
        </div>
      }
      readouts={(() => {
        const strokeD = displayLengthMm(calc.strokeMm, unitSystem);
        const velD = displayVelocityMs(calc.vMax, unitSystem);
        const accD = displayAccelMs2(calc.aPiston, unitSystem);
        const fnD = displayForce(calc.fThrust, unitSystem);
        const tqD = displayTorque(calc.torqueNm, unitSystem);
        return [
          { label: 'Langkah Piston (2r)', value: `${fmt(strokeD.val, strokeD.digits)} ${strokeD.unit}`, tone: 'accent' as const },
          { label: 'Sudut Batang β', value: `${fmt(calc.betaDeg, 1)}°`, tone: 'default' as const },
          { label: 'Laju Piston Maks v_maks', value: `${fmt(velD.val, velD.digits)} ${velD.unit}`, tone: 'success' as const },
          { label: 'Percepatan a_p (θ)', value: `${fmt(accD.val, accD.digits)} ${accD.unit}`, tone: 'warning' as const },
          { label: 'Gaya Samping Dinding F_n', value: `${fmt(fnD.val, fnD.digits)} ${fnD.unit}`, tone: 'default' as const },
          { label: 'Torsi Engkol Sesaat T', value: `${fmt(tqD.val, tqD.digits)} ${tqD.unit}`, tone: 'accent' as const },
        ];
      })()}
      controlsFooter={
        <MechUnitConverter
          defaultCategory="torque"
          testId="crank-unit-converter"
          samples={[
            { label: 'Torsi T', category: 'torque', unitId: 'N·m', value: Math.abs(calc.torqueNm) },
            { label: 'Gaya Gas F_g', category: 'force', unitId: 'kN', value: calc.fGas / 1000 },
            { label: 'Gaya Samping F_n', category: 'force', unitId: 'kN', value: calc.fThrust / 1000 },
            { label: 'Tekanan Gas P', category: 'pressure', unitId: 'MPa', value: pGasMpa },
          ]}
        />
      }
    />
  );
}

// ============================================================================
// 2. SIMULASI 3D: Perakitan Gearbox, Bantalan & Peta Tegangan Poros 3D
// ============================================================================
interface GearboxParams {
  z1: number;
  z2: number;
  powerKw: number;
  rpmIn: number;
  shaftDiaMm: number;
  materialMode: 'pbr' | 'stress';
  explodePct: number;
}

const GEARBOX_PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometrik', position: [4.6, 3.3, 5.2], target: [0, 1.0, 0] },
  { id: 'front', label: 'Depan', position: [0, 1.4, 6.0], target: [0, 1.0, 0] },
  { id: 'side', label: 'Samping', position: [5.8, 1.5, 0.2], target: [0, 1.0, 0] },
  { id: 'top', label: 'Atas', position: [0.01, 6.8, 0.6], target: [0, 1.0, 0] },
];

export function PorosGearbox3D() {
  const [z1, setZ1] = useState(18);
  const [z2, setZ2] = useState(34);
  const [powerKw, setPowerKw] = useState(18);
  const [rpmIn, setRpmIn] = useState(1450);
  const [shaftDiaMm, setShaftDiaMm] = useState(38);
  const [materialMode, setMaterialMode] = useState<'pbr' | 'stress'>('pbr');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('SI');
  const [explodePct, setExplodePct] = useState(0);
  const [playing, setPlaying] = useState(true);

  const bmdRef = useRef<HTMLCanvasElement | null>(null);

  const calc = useMemo(() => {
    const ratio = z2 / z1;
    const rpmOut = rpmIn / ratio;
    const omegaIn = (2 * Math.PI * rpmIn) / 60;
    const omegaOut = (2 * Math.PI * rpmOut) / 60;
    const tIn = (powerKw * 1000) / Math.max(1, omegaIn);
    const tOut = (powerKw * 1000 * 0.97) / Math.max(1, omegaOut);

    const modMm = 4;
    const dPitch1 = (z1 * modMm) * 1e-3;
    const ft = (2 * tIn) / dPitch1;
    const fr = ft * Math.tan((20 * Math.PI) / 180);
    const fRes = Math.hypot(ft, fr);
    const mBend = (fRes * 0.16) / 4; // span L = 160 mm

    const dM = shaftDiaMm * 1e-3;
    const sigmaB = ((32 * 1.4 * mBend) / (Math.PI * dM ** 3)) / 1e6;
    const tauT = ((16 * tIn) / (Math.PI * dM ** 3)) / 1e6;
    const sigmaVm = Math.sqrt(sigmaB * sigmaB + 3 * tauT * tauT);
    const sfShaft = 240 / Math.max(1, sigmaVm);

    return { ratio, rpmOut, tIn, tOut, ft, fr, mBend, sigmaVm, sfShaft };
  }, [z1, z2, powerKw, rpmIn, shaftDiaMm]);

  // Synchronized Shaft Bending Moment M(z) & Stress Diagram
  useEffect(() => {
    const cv = bmdRef.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || 520;
    const h = 110;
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
    const muted = styles.getPropertyValue('--muted').trim() || '#94a3b8';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 44;
    const padR = 16;
    const padT = 20;
    const padB = 20;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    const baseY = h - padB;

    // Reference axis line
    ctx.strokeStyle = grid;
    ctx.beginPath();
    ctx.moveTo(padL, baseY);
    ctx.lineTo(w - padR, baseY);
    ctx.stroke();

    // Bearing positions at z = 0.15 and z = 0.85, gear hub at 0.50
    const b1x = padL + pw * 0.15;
    const gx = padL + pw * 0.5;
    const b2x = padL + pw * 0.85;

    ctx.fillStyle = `${f1}24`;
    ctx.beginPath();
    ctx.moveTo(b1x, baseY);
    ctx.lineTo(gx, padT + 10);
    ctx.lineTo(b2x, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = f1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b1x, baseY);
    ctx.lineTo(gx, padT + 10);
    ctx.lineTo(b2x, baseY);
    ctx.stroke();

    // Torque step line from input end (0) to gear hub (0.5)
    ctx.strokeStyle = tan;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, padT + ph * 0.55);
    ctx.lineTo(gx, padT + ph * 0.55);
    ctx.lineTo(gx, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = muted;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('Brg A', b1x - 14, h - 6);
    ctx.fillText('Hub Gigi', gx - 22, h - 6);
    ctx.fillText('Brg B', b2x - 14, h - 6);
    const mDisp = displayTorque(calc.mBend, unitSystem);
    const tDisp = displayTorque(calc.tIn, unitSystem);
    ctx.fillStyle = f1;
    ctx.fillText(`M_maks=${fmt(mDisp.val, mDisp.digits)} ${mDisp.unit}`, padL, 13);
    ctx.fillStyle = tan;
    ctx.fillText(`T₁=${fmt(tDisp.val, tDisp.digits)} ${tDisp.unit}`, padL + 145, 13);
  }, [calc.mBend, calc.tIn, unitSystem]);

  const stageParams = useMemo<GearboxParams>(
    () => ({ z1, z2, powerKw, rpmIn, shaftDiaMm, materialMode, explodePct }),
    [z1, z2, powerKw, rpmIn, shaftDiaMm, materialMode, explodePct]
  );

  const buildGearboxScene = useCallback((ctx: ThreeSceneContext): ThreeSceneController<GearboxParams> => {
    const { scene, inspectables, renderer } = ctx;
    const metalRoughTex = createMachinedMetalTexture(renderer.capabilities.getMaxAnisotropy());

    const root = new THREE.Group();
    scene.add(root);

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.90,
      roughnessMap: metalRoughTex,
    });
    const pinionMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.30,
      metalness: 0.82,
      roughnessMap: metalRoughTex,
    });
    const gearMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.34,
      metalness: 0.84,
      roughnessMap: metalRoughTex,
    });
    const bearingRingMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.28, metalness: 0.88 });
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12, metalness: 0.96 });
    const flangeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.75 });
    const keyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.40, metalness: 0.65 });
    const coverMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.15,
      roughness: 0.2,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.18 : 0.20,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Base housing saddle
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 2.5), baseMat);
    basePlate.position.y = 0.11;
    basePlate.receiveShadow = true;
    basePlate.castShadow = true;
    markPart(basePlate, 'Rumah Bawah Gearbox', 'Cast Housing Base · Machined Pads', inspectables);
    root.add(basePlate);

    const saddleGeo = new THREE.BoxGeometry(3.4, 0.82, 0.24);
    const saddleFront = new THREE.Mesh(saddleGeo, baseMat);
    saddleFront.position.set(0, 0.56, 0.9);
    saddleFront.castShadow = true;
    const saddleBack = new THREE.Mesh(saddleGeo, baseMat);
    saddleBack.position.set(0, 0.56, -0.9);
    saddleBack.castShadow = true;
    root.add(saddleFront, saddleBack);

    // Translucent Protective Inspection Shroud
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.55, 1.95), coverMat);
    shroud.position.set(0, 1.25, 0);
    shroud.renderOrder = 5;
    markPart(shroud, 'Tutup Inspeksi Gearbox', 'Cutaway Acrylic Shroud · Pelindung Oli', inspectables);
    root.add(shroud);

    const shaftY = 1.12;
    const inputGroup = new THREE.Group();
    const outputGroup = new THREE.Group();
    root.add(inputGroup, outputGroup);

    // Input Shaft & Pinion
    const inputShaft = new THREE.Mesh(
      createSteppedShaftGeometry([
        [0.14, -1.25],
        [0.14, -0.78],
        [0.19, -0.78],
        [0.19, 0.78],
        [0.14, 0.78],
        [0.14, 1.38],
      ]),
      shaftMat
    );
    inputShaft.castShadow = true;
    markPart(inputShaft, 'Poros Input Pinion', 'Baja Paduan AISI 4140 · Torsi Masuk T₁', inspectables);

    const keyPinion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.42), keyMat);
    keyPinion.position.set(0, 0.20, 0);

    let lastZ1 = -1;
    let lastZ2 = -1;
    let pinionGeo = createSpurGearGeometry(18, 0.54, 0.34, 0.19);
    let drivenGeo = createSpurGearGeometry(34, 1.02, 0.34, 0.21);

    const pinionMesh = new THREE.Mesh(pinionGeo, pinionMat);
    pinionMesh.castShadow = true;
    pinionMesh.receiveShadow = true;
    markPart(pinionMesh, 'Roda Gigi Pinion (z₁)', 'Modul 4 mm · Gigi Pengerasan Induksi', inspectables);

    const outputShaft = new THREE.Mesh(
      createSteppedShaftGeometry([
        [0.17, -1.25],
        [0.17, -0.78],
        [0.21, -0.78],
        [0.21, 0.78],
        [0.17, 0.78],
        [0.17, 1.45],
      ]),
      shaftMat
    );
    outputShaft.castShadow = true;
    markPart(outputShaft, 'Poros Output Torsi Tinggi', 'Poros Keluaran T₂ = η · i · T₁', inspectables);

    const drivenMesh = new THREE.Mesh(drivenGeo, gearMat);
    drivenMesh.castShadow = true;
    drivenMesh.receiveShadow = true;
    markPart(drivenMesh, 'Roda Gigi Penggerak (z₂)', 'Rasio Reduksi i = z₂ / z₁', inspectables);

    // Output Flange Coupling
    const couplingGroup = new THREE.Group();
    const flangeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 32), flangeMat);
    flangeDisc.rotation.x = Math.PI / 2;
    const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.19, 6);
    boltGeo.rotateX(Math.PI / 2);
    const boltInst = new THREE.InstancedMesh(boltGeo, ballMat, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      _dummyObj.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      boltInst.setMatrixAt(i, _dummyObj.matrix);
    }
    boltInst.instanceMatrix.needsUpdate = true;
    boltInst.frustumCulled = false;
    couplingGroup.add(flangeDisc, boltInst);
    couplingGroup.position.z = 1.32;
    markPart(couplingGroup, 'Kopling Flens Output', 'Flens Baut 6× M10 · Penyalur Torsi Beban', inspectables);

    const createBearingUnit = (zPos: number, label: string) => {
      const bGroup = new THREE.Group();
      bGroup.position.z = zPos;
      const outer = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 12, 28), bearingRingMat);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 10, 24), bearingRingMat);
      const ballCount = 8;
      const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 12, 12), ballMat, ballCount);
      for (let i = 0; i < ballCount; i++) {
        const a = (i / ballCount) * Math.PI * 2;
        _dummyObj.position.set(Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        balls.setMatrixAt(i, _dummyObj.matrix);
      }
      balls.instanceMatrix.needsUpdate = true;
      balls.frustumCulled = false;
      bGroup.add(outer, inner, balls);
      markPart(bGroup, label, 'Deep-Groove Ball Bearing 6208 · Chrome Steel Balls', inspectables);
      return { bGroup, balls };
    };

    const brgInF = createBearingUnit(0.9, 'Bantalan Bola Input Depan');
    const brgInB = createBearingUnit(-0.9, 'Bantalan Bola Input Belakang');
    const brgOutF = createBearingUnit(0.9, 'Bantalan Bola Output Depan');
    const brgOutB = createBearingUnit(-0.9, 'Bantalan Bola Output Belakang');

    inputGroup.add(inputShaft, keyPinion, pinionMesh, brgInF.bGroup, brgInB.bGroup);
    outputGroup.add(outputShaft, drivenMesh, couplingGroup, brgOutF.bGroup, brgOutB.bGroup);

    // 3D Gear Contact Force Arrows at Pitch Point (Ft vertical, Fr radial)
    const ftArrow = createArrowMesh(0x34d399);
    const frArrow = createArrowMesh(0xf87171);
    root.add(ftArrow.group, frArrow.group);
    const _upDir = new THREE.Vector3(0, 1, 0);
    const _radDir = new THREE.Vector3(1, 0, 0);

    let angle1 = 0;
    let curExplode = 0;

    return {
      updateParams: (p) => {
        const modScale = 0.028;
        const r1 = p.z1 * modScale;
        const r2 = p.z2 * modScale;

        if (p.z1 !== lastZ1) {
          lastZ1 = p.z1;
          const nextGeo = createSpurGearGeometry(p.z1, r1, 0.34, 0.19);
          pinionMesh.geometry = nextGeo;
          pinionGeo.dispose();
          pinionGeo = nextGeo;
        }
        if (p.z2 !== lastZ2) {
          lastZ2 = p.z2;
          const nextGeo = createSpurGearGeometry(p.z2, r2, 0.34, 0.21);
          drivenMesh.geometry = nextGeo;
          drivenGeo.dispose();
          drivenGeo = nextGeo;
        }

        if (p.materialMode === 'stress') {
          const omega = (2 * Math.PI * p.rpmIn) / 60;
          const tIn = (p.powerKw * 1000) / Math.max(1, omega);
          const stressProxy = Math.min(1, tIn / (0.04 * (p.shaftDiaMm / 30) ** 3 * 5500));
          _stressColor.setHSL(0.62 - stressProxy * 0.62, 0.85, 0.52);
          shaftMat.color.copy(_stressColor);
          shaftMat.roughness = 0.45;
          shaftMat.metalness = 0.25;
        } else {
          shaftMat.color.setHex(0xcbd5e1);
          shaftMat.roughness = 0.22;
          shaftMat.metalness = 0.90;
        }
      },
      tick: (dt, _elapsed, p) => {
        const modScale = 0.028;
        const r1 = p.z1 * modScale;
        const r2 = p.z2 * modScale;
        const centerDist = r1 + r2;

        curExplode = THREE.MathUtils.damp(curExplode, p.explodePct / 100, 7, Math.max(0.016, dt));

        const inX = -centerDist * 0.5 - curExplode * 0.25;
        const outX = centerDist * 0.5 + curExplode * 0.25;
        inputGroup.position.set(inX, shaftY, 0);
        outputGroup.position.set(outX, shaftY, 0);
        shroud.position.y = 1.25 + curExplode * 1.45;

        const diaScale = p.shaftDiaMm / 38;
        inputShaft.scale.set(diaScale, diaScale, 1);
        outputShaft.scale.set(diaScale, diaScale, 1);

        pinionMesh.position.z = curExplode * 0.52;
        keyPinion.position.z = curExplode * 0.25;
        drivenMesh.position.z = -curExplode * 0.52;
        brgInF.bGroup.position.z = 0.9 + curExplode * 0.72;
        brgInB.bGroup.position.z = -0.9 - curExplode * 0.72;
        brgOutF.bGroup.position.z = 0.9 + curExplode * 0.72;
        brgOutB.bGroup.position.z = -0.9 - curExplode * 0.72;
        couplingGroup.position.z = 1.32 + curExplode * 1.15;

        const omegaVis = Math.min(7.5, Math.max(0.6, (p.rpmIn / 900) * 2.2));
        if (dt > 0) {
          angle1 = (angle1 + omegaVis * dt) % (Math.PI * 200);
        }
        const angle2 = -(angle1 * p.z1) / p.z2 + Math.PI / p.z2;

        inputShaft.rotation.z = angle1;
        pinionMesh.rotation.z = angle1;
        keyPinion.rotation.z = angle1;

        outputShaft.rotation.z = angle2;
        drivenMesh.rotation.z = angle2;
        couplingGroup.rotation.z = angle2;

        brgInF.balls.rotation.z = angle1 * 0.42;
        brgInB.balls.rotation.z = angle1 * 0.42;
        brgOutF.balls.rotation.z = angle2 * 0.42;
        brgOutB.balls.rotation.z = angle2 * 0.42;

        // 3D Pitch Contact Forces Ft (tangential) & Fr (radial separating)
        if (curExplode < 0.15) {
          const pitchX = inX + r1;
          const forceScale = Math.min(0.95, 0.35 + (p.powerKw / 60) * 0.55);
          _vecA.set(pitchX, shaftY, 0.22);
          ftArrow.setVector(_vecA, _upDir, forceScale);
          frArrow.setVector(_vecA, _radDir, forceScale * 0.42);
        } else {
          ftArrow.group.visible = false;
          frArrow.group.visible = false;
        }
      },
      dispose: () => {
        metalRoughTex.dispose();
        pinionGeo.dispose();
        drivenGeo.dispose();
      },
    };
  }, []);

  return (
    <LabShell
      equation="i = z₂ / z₁ = n₁ / n₂   ·   T₂ = η · i · T₁   ·   σ_vm = √(σ_b² + 3τ²)"
      onReset={() => {
        setZ1(18);
        setZ2(34);
        setPowerKw(18);
        setRpmIn(1450);
        setShaftDiaMm(38);
        setMaterialMode('pbr');
        setUnitSystem('SI');
        setExplodePct(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Pinion & Momen Lentur M(z)', colorVar: '--cv-f1' },
        { label: 'Roda Gigi Output & Torsi T₁', colorVar: '--cv-tan' },
        { label: 'Gaya Kontak Tangensial F_t', colorVar: '--cv-f3' },
      ]}
      stage={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              testId="gearbox-3d-mode"
              value={materialMode}
              onChange={setMaterialMode}
              options={[
                { value: 'pbr', label: 'Material Logam PBR' },
                { value: 'stress', label: 'Peta Tegangan Poros σ_vm' },
              ]}
            />
            <Segmented
              testId="gearbox-unit-toggle"
              value={unitSystem}
              onChange={setUnitSystem}
              options={[
                { value: 'SI', label: 'SI (kN, N·m, MPa)' },
                { value: 'Imperial', label: 'Imperial (lbf, ksi)' },
              ]}
            />
          </div>

          <ThreeStage
            height={380}
            testId="lab-sim-gearbox-3d"
            title="WebGL 3D · Gearbox & Bearing Assembly"
            subtitle={(() => {
              const tSub = displayTorque(calc.tOut, unitSystem);
              return `i = ${fmt(calc.ratio, 2)} : 1 · T₂ = ${fmt(tSub.val, tSub.digits)} ${tSub.unit} · Klik bagian untuk inspeksi`;
            })()}
            params={stageParams}
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            cameraPresets={GEARBOX_PRESETS}
            buildScene={buildGearboxScene}
          />

          <div className="overflow-hidden rounded-lg border border-[var(--border)]">
            <canvas ref={bmdRef} className="block h-[110px] w-full" aria-label="Diagram momen lentur dan torsi poros gearbox" />
          </div>
        </div>
      }
      controls={
        <div className="space-y-1">
          <Slider id="gb-z1" label="Gigi Pinion z₁" value={z1} min={14} max={28} step={1} unit="gigi" onChange={setZ1} />
          <Slider id="gb-z2" label="Gigi Driven z₂" value={z2} min={22} max={46} step={1} unit="gigi" onChange={setZ2} />
          <Slider
            id="gb-p"
            label="Daya Motor P"
            value={powerKw}
            min={2}
            max={60}
            step={1}
            unit={unitSystem === 'Imperial' ? 'hp' : 'kW'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'power', 'kW', 'hp'), 1) : String(v))}
            onChange={setPowerKw}
          />
          <Slider id="gb-rpm" label="Putaran Input n₁" value={rpmIn} min={400} max={3000} step={50} unit="rpm" onChange={setRpmIn} />
          <Slider
            id="gb-d"
            label="Diameter Poros d"
            value={shaftDiaMm}
            min={24}
            max={65}
            step={1}
            unit={unitSystem === 'Imperial' ? 'in' : 'mm'}
            formatValue={(v) => (unitSystem === 'Imperial' ? fmt(convertMechUnit(v, 'length', 'mm', 'in'), 2) : String(v))}
            onChange={setShaftDiaMm}
          />
          <Slider id="gb-exp" label="Exploded View 3D" value={explodePct} min={0} max={100} step={5} unit="%" onChange={setExplodePct} />
        </div>
      }
      readouts={(() => {
        const tOutD = displayTorque(calc.tOut, unitSystem);
        const ftD = displayForce(calc.ft, unitSystem);
        const vmD = displayPressureMpa(calc.sigmaVm, unitSystem);
        return [
          { label: 'Rasio Reduksi i', value: `${fmt(calc.ratio, 2)} : 1`, tone: 'accent' as const },
          { label: 'Putaran Output n₂', value: `${fmt(calc.rpmOut, 0)} rpm`, tone: 'default' as const },
          { label: 'Torsi Output T₂', value: `${fmt(tOutD.val, tOutD.digits)} ${tOutD.unit}`, tone: 'success' as const },
          { label: 'Gaya Tangensial F_t', value: `${fmt(ftD.val, ftD.digits)} ${ftD.unit}`, tone: 'default' as const },
          { label: 'Tegangan Poros σ_vm', value: `${fmt(vmD.val, vmD.digits)} ${vmD.unit}`, tone: calc.sfShaft >= 2 ? 'success' as const : 'warning' as const },
          { label: 'Faktor Keamanan Poros', value: `${fmt(calc.sfShaft, 2)}×`, tone: calc.sfShaft >= 2 ? 'success' as const : 'danger' as const },
        ];
      })()}
      controlsFooter={
        <MechUnitConverter
          defaultCategory="pressure"
          testId="gearbox-unit-converter"
          samples={[
            { label: 'Tegangan σ_vm', category: 'pressure', unitId: 'MPa', value: calc.sigmaVm },
            { label: 'Torsi Output T₂', category: 'torque', unitId: 'N·m', value: calc.tOut },
            { label: 'Gaya Gigi F_t', category: 'force', unitId: 'kN', value: calc.ft / 1000 },
            { label: 'Daya Motor P', category: 'power', unitId: 'kW', value: powerKw },
          ]}
        />
      }
    />
  );
}
