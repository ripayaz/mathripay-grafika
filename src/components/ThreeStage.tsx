import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface InspectInfo {
  name: string;
  spec: string;
}

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  inspectables: THREE.Object3D[];
}

export interface ThreeSceneController<P> {
  updateParams: (params: P) => void;
  tick: (dt: number, elapsed: number, params: P) => void;
  dispose: () => void;
}

interface ThreeStageProps<P> {
  height?: number;
  testId?: string;
  title: string;
  subtitle?: string;
  params: P;
  playing: boolean;
  onTogglePlay?: () => void;
  cameraPresets: CameraPreset[];
  buildScene: (ctx: ThreeSceneContext) => ThreeSceneController<P>;
}

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function ThreeStage<P>({
  height = 410,
  testId = 'three-stage',
  title,
  subtitle,
  params,
  playing,
  onTogglePlay,
  cameraPresets,
  buildScene,
}: ThreeStageProps<P>) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef<P>(params);
  const playingRef = useRef<boolean>(playing);
  const buildSceneRef = useRef(buildScene);
  const presetsRef = useRef(cameraPresets);

  paramsRef.current = params;
  playingRef.current = playing;
  buildSceneRef.current = buildScene;
  presetsRef.current = cameraPresets;

  const [activePreset, setActivePreset] = useState<string>(cameraPresets[0]?.id ?? 'iso');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [inspected, setInspected] = useState<InspectInfo | null>(null);
  const [webglError, setWebglError] = useState(false);

  const activePresetCmdRef = useRef<CameraPreset | null>(null);
  const controllerRef = useRef<ThreeSceneController<P> | null>(null);

  useEffect(() => {
    controllerRef.current?.updateParams(params);
  }, [params]);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    activePresetCmdRef.current = preset;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const readIsDark = () => document.documentElement.classList.contains('dark');
    const getBgHex = (dark: boolean) => (dark ? 0x0b1220 : 0xf1f5f9);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const rect0 = container.getBoundingClientRect();
    const w0 = Math.max(300, Math.round(rect0.width));
    const h0 = Math.max(260, Math.round(rect0.height || height));
    renderer.setSize(w0, h0, false);

    const scene = new THREE.Scene();
    const initDark = readIsDark();
    const initBg = getBgHex(initDark);
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.FogExp2(initBg, 0.028);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 100);
    const firstPreset = presetsRef.current[0] ?? {
      id: 'iso',
      label: 'Isometrik',
      position: [5.5, 4.0, 6.2] as [number, number, number],
      target: [0, 0.5, 0] as [number, number, number],
    };
    camera.position.set(...firstPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...firstPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // 3-Point Warm/Cool Studio Lighting Rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xcbe5ff, 0x334155, initDark ? 0.72 : 0.88);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 5.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.95);
    rimLight.position.set(-6, 4.5, -5);
    scene.add(rimLight);

    // Subtle grounded workshop floor + radial contact shadow disc
    const floorGeom = new THREE.CircleGeometry(14, 48);
    floorGeom.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: initDark ? 0x0f172a : 0xe2e8f0,
      roughness: 0.88,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const grid = new THREE.GridHelper(12, 24, initDark ? 0x334155 : 0x94a3b8, initDark ? 0x1e293b : 0xcbd5e1);
    grid.position.y = 0;
    scene.add(grid);

    const inspectables: THREE.Object3D[] = [];
    const controller = buildSceneRef.current({
      scene,
      camera,
      renderer,
      isSoftwareGl,
      inspectables,
    });
    controllerRef.current = controller;
    controller.updateParams(paramsRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for click-to-inspect components
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    let highlightedMesh: THREE.Mesh | null = null;
    let savedEmissive = 0;

    const clearHighlight = () => {
      if (highlightedMesh && highlightedMesh.material instanceof THREE.MeshStandardMaterial) {
        highlightedMesh.material.emissive.setHex(savedEmissive);
      }
      highlightedMesh = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(inspectables, true);
      clearHighlight();
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData?.partName && obj.parent) {
          obj = obj.parent;
        }
        const hitMesh = hits[0].object instanceof THREE.Mesh ? hits[0].object : null;
        if (hitMesh && hitMesh.material instanceof THREE.MeshStandardMaterial) {
          savedEmissive = hitMesh.material.emissive.getHex();
          hitMesh.material.emissive.setHex(0x1d4ed8);
          highlightedMesh = hitMesh;
        }
        if (obj?.userData?.partName) {
          setInspected({
            name: String(obj.userData.partName),
            spec: String(obj.userData.partSpec || ''),
          });
          return;
        }
      }
      setInspected(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onControlsStart = () => {
      activePresetCmdRef.current = null;
    };
    controls.addEventListener('start', onControlsStart);

    // Sync light/dark theme dynamically
    const syncTheme = () => {
      const dark = readIsDark();
      const bgHex = getBgHex(dark);
      (scene.background as THREE.Color).setHex(bgHex);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(bgHex);
      }
      floorMat.color.setHex(dark ? 0x0f172a : 0xe2e8f0);
      hemiLight.intensity = dark ? 0.72 : 0.88;
    };
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // ResizeObserver for fluid responsive canvas
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(280, Math.round(entry.contentRect.width));
        const h = Math.max(240, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    ro.observe(container);

    // Animation loop (paced properly on software WebGL via afterDraw)
    let disposed = false;
    let frameId = 0;
    let simElapsed = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (playingRef.current) {
        simElapsed += dt;
      }

      const cmd = activePresetCmdRef.current;
      if (cmd) {
        _camTargetPos.set(...cmd.position);
        _camTargetLook.set(...cmd.target);
        const lambda = isSoftwareGl ? 18 : 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, lambda, dt);
        if (
          camera.position.distanceTo(_camTargetPos) < 0.03 &&
          controls.target.distanceTo(_camTargetLook) < 0.02
        ) {
          camera.position.copy(_camTargetPos);
          controls.target.copy(_camTargetLook);
          activePresetCmdRef.current = null;
        }
      }

      controls.update();
      controller.tick(playingRef.current ? dt : 0, simElapsed, paramsRef.current);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      observer.disconnect();
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      clearHighlight();
      controller.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      envTarget.dispose();
      renderer.dispose();
      controllerRef.current = null;
    };
  }, [height]);

  return (
    <div
      data-testid={testId}
      className="relative w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--cv-bg)]"
      style={{ height }}
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-[var(--muted)]">
          Browser atau perangkat tidak mendukung WebGL 3D. Aktifkan akselerasi grafis untuk melihat simulasi 3D.
        </div>
      )}

      {/* Minimal Top-Left Badge (no backdrop-filter, no pulsing dots) */}
      <div className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-24px)] rounded-lg border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2 shadow-sm">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          {title}
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[var(--ink)]">
          {inspected ? `${inspected.name} — ${inspected.spec}` : subtitle || 'Seret untuk memutar · Cubit/gulir untuk zoom · Klik komponen'}
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)]/95 px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)] shadow-sm transition-colors hover:text-[var(--ink)]"
        >
          {dockCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          <span>{dockCollapsed ? 'Tampilkan Kontrol 3D' : 'Sembunyikan Kontrol'}</span>
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-sm">
            {onTogglePlay && (
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                <span>{playing ? 'Jeda' : 'Putar'}</span>
              </button>
            )}

            <div className="flex flex-wrap items-center gap-1">
              {cameraPresets.map((preset) => {
                const active = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`min-h-[40px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {inspected && (
              <button
                type="button"
                onClick={() => {
                  setInspected(null);
                  if (cameraPresets[0]) applyPreset(cameraPresets[0]);
                }}
                title="Reset inspeksi & kamera"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
