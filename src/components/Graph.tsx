import React, { useEffect, useRef, useState } from 'react';
import { fmt, render, type GraphContext, type ViewBox } from '../lib/graph';

interface GraphProps {
  view: ViewBox;
  draw?: (g: GraphContext) => void;
  height?: number;
  testId?: string;
  onView?: (next: ViewBox) => void;
  onClickWorld?: (pt: { x: number; y: number }) => void;
  canvasRefExternal?: React.RefObject<HTMLCanvasElement | null>;
  className?: string;
}

interface PointerPos {
  x: number;
  y: number;
}

export default function Graph({
  view,
  draw,
  height = 380,
  testId = 'graph-canvas',
  onView,
  onClickWorld,
  canvasRefExternal,
  className = '',
}: GraphProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const ref = canvasRefExternal ?? internalRef;

  const stateRef = useRef<{
    view: ViewBox;
    draw?: (g: GraphContext) => void;
    onView?: (next: ViewBox) => void;
    pointers: Map<number, PointerPos>;
    drag?: { cx: number; cy: number; v: ViewBox; moved: boolean };
    pinch?: { dist: number; midX: number; midY: number; v: ViewBox };
  }>({ view, draw, onView, pointers: new Map() });

  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  stateRef.current.view = view;
  stateRef.current.draw = draw;
  stateRef.current.onView = onView;

  const redraw = () => {
    if (ref.current) {
      render(ref.current, stateRef.current.view, stateRef.current.draw);
    }
  };

  useEffect(() => {
    redraw();
  });

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;

    const ro = new ResizeObserver(redraw);
    ro.observe(cv);

    const mo = new MutationObserver(redraw);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onWheel = (e: WheelEvent) => {
      if (!stateRef.current.onView) return;
      e.preventDefault();
      const { view: v } = stateRef.current;
      const r = cv.getBoundingClientRect();
      const k = e.deltaY > 0 ? 1.12 : 1 / 1.12;
      const mx = v.x[0] + ((e.clientX - r.left) / r.width) * (v.x[1] - v.x[0]);
      const my = v.y[1] - ((e.clientY - r.top) / r.height) * (v.y[1] - v.y[0]);
      stateRef.current.onView({
        x: [mx + (v.x[0] - mx) * k, mx + (v.x[1] - mx) * k],
        y: [my + (v.y[0] - my) * k, my + (v.y[1] - my) * k],
      });
    };

    const preventIosGesture = (e: Event) => {
      if (stateRef.current.onView) {
        e.preventDefault();
      }
    };

    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('gesturestart', preventIosGesture, { passive: false });
    cv.addEventListener('gesturechange', preventIosGesture, { passive: false });
    return () => {
      ro.disconnect();
      mo.disconnect();
      cv.removeEventListener('wheel', onWheel);
      cv.removeEventListener('gesturestart', preventIosGesture);
      cv.removeEventListener('gesturechange', preventIosGesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toWorld = (clientX: number, clientY: number) => {
    const cv = ref.current;
    if (!cv) return { x: 0, y: 0 };
    const r = cv.getBoundingClientRect();
    const v = stateRef.current.view;
    return {
      x: v.x[0] + ((clientX - r.left) / r.width) * (v.x[1] - v.x[0]),
      y: v.y[1] - ((clientY - r.top) / r.height) * (v.y[1] - v.y[0]),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!onView && !onClickWorld) return;
    if (onView) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if pointer capture unsupported
      }
    }
    stateRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (stateRef.current.pointers.size === 2 && onView) {
      const pts = Array.from(stateRef.current.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      stateRef.current.pinch = { dist: Math.max(dist, 1), midX, midY, v: view };
      stateRef.current.drag = undefined;
    } else if (stateRef.current.pointers.size === 1) {
      stateRef.current.drag = {
        cx: e.clientX,
        cy: e.clientY,
        v: view,
        moved: false,
      };
      stateRef.current.pinch = undefined;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'touch') {
      setHover(toWorld(e.clientX, e.clientY));
    }

    if (stateRef.current.pointers.has(e.pointerId)) {
      stateRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger iPhone/iPad pinch-to-zoom + pan
    if (stateRef.current.pointers.size === 2 && stateRef.current.pinch && onView && ref.current) {
      const pts = Array.from(stateRef.current.pointers.values());
      const dist = Math.max(Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y), 1);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const p = stateRef.current.pinch;
      const scale = p.dist / dist;
      const r = ref.current.getBoundingClientRect();

      const anchorWorldX = p.v.x[0] + ((p.midX - r.left) / r.width) * (p.v.x[1] - p.v.x[0]);
      const anchorWorldY = p.v.y[1] - ((p.midY - r.top) / r.height) * (p.v.y[1] - p.v.y[0]);
      const panDx = ((midX - p.midX) / r.width) * (p.v.x[1] - p.v.x[0]) * scale;
      const panDy = ((midY - p.midY) / r.height) * (p.v.y[1] - p.v.y[0]) * scale;

      onView({
        x: [
          anchorWorldX + (p.v.x[0] - anchorWorldX) * scale - panDx,
          anchorWorldX + (p.v.x[1] - anchorWorldX) * scale - panDx,
        ],
        y: [
          anchorWorldY + (p.v.y[0] - anchorWorldY) * scale + panDy,
          anchorWorldY + (p.v.y[1] - anchorWorldY) * scale + panDy,
        ],
      });
      return;
    }

    const s = stateRef.current.drag;
    if (!s || !onView || !ref.current) return;
    if (Math.hypot(e.clientX - s.cx, e.clientY - s.cy) > 3) {
      s.moved = true;
    }
    const r = ref.current.getBoundingClientRect();
    const dx = ((e.clientX - s.cx) / r.width) * (s.v.x[1] - s.v.x[0]);
    const dy = ((e.clientY - s.cy) / r.height) * (s.v.y[1] - s.v.y[0]);
    onView({
      x: [s.v.x[0] - dx, s.v.x[1] - dx],
      y: [s.v.y[0] + dy, s.v.y[1] + dy],
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current.drag;
    stateRef.current.pointers.delete(e.pointerId);
    if (stateRef.current.pointers.size < 2) {
      stateRef.current.pinch = undefined;
    }
    if (stateRef.current.pointers.size === 0) {
      stateRef.current.drag = undefined;
    }
    if (e.pointerType === 'touch') {
      setHover(null);
    }
    if (onClickWorld && (!s || !s.moved) && stateRef.current.pointers.size === 0) {
      onClickWorld(toWorld(e.clientX, e.clientY));
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.pointers.delete(e.pointerId);
    stateRef.current.drag = undefined;
    stateRef.current.pinch = undefined;
    setHover(null);
  };

  return (
    <div className={`relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--cv-bg)] ${className}`}>
      <canvas
        ref={ref}
        data-testid={testId}
        style={{ height, touchAction: onView ? 'none' : 'pan-y', WebkitTouchCallout: 'none' }}
        className={`block w-full select-none ${
          onView
            ? 'cursor-grab active:cursor-grabbing'
            : onClickWorld
              ? 'cursor-crosshair'
              : 'cursor-default'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => {
          setHover(null);
          stateRef.current.drag = undefined;
          stateRef.current.pinch = undefined;
          stateRef.current.pointers.clear();
        }}
      />
      {hover && (
        <div
          aria-live="off"
          className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md border border-[var(--border)] bg-[var(--surface)]/90 px-2.5 py-1 font-mono text-[11px] text-[var(--muted)] backdrop-blur-sm tabular-nums"
        >
          ({fmt(hover.x, 2)}, {fmt(hover.y, 2)})
        </div>
      )}
    </div>
  );
}
