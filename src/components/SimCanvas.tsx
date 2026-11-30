import React, { useEffect, useRef } from 'react';

export interface SimTheme {
  bg: string;
  grid: string;
  axis: string;
  ink: string;
  muted: string;
  f1: string;
  f2: string;
  f3: string;
  f4: string;
  tan: string;
  success: string;
  danger: string;
}

function readTheme(): SimTheme {
  const s = getComputedStyle(document.documentElement);
  const g = (v: string, fb: string) => s.getPropertyValue(v).trim() || fb;
  return {
    bg: g('--cv-bg', '#0f172a'),
    grid: g('--cv-grid', '#172033'),
    axis: g('--cv-axis', '#475569'),
    ink: g('--ink', '#f8fafc'),
    muted: g('--muted', '#94a3b8'),
    f1: g('--cv-f1', '#38bdf8'),
    f2: g('--cv-f2', '#fb923c'),
    f3: g('--cv-f3', '#34d399'),
    f4: g('--cv-f4', '#a78bfa'),
    tan: g('--cv-tan', '#fbbf24'),
    success: g('--success', '#34d399'),
    danger: g('--danger', '#f87171'),
  };
}

export default function SimCanvas({
  height = 380,
  testId = 'sim-canvas',
  draw,
}: {
  height?: number;
  testId?: string;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, theme: SimTheme) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const paint = () => {
      const parent = cv.parentElement;
      const w = Math.max(200, parent ? parent.clientWidth : 640);
      const h = height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.floor(w * dpr) || cv.height !== Math.floor(h * dpr)) {
        cv.width = Math.floor(w * dpr);
        cv.height = Math.floor(h * dpr);
        cv.style.width = '100%';
        cv.style.height = `${h}px`;
      }
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      const theme = readTheme();
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle calibration grid
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let x = 28; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 28; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      drawRef.current(ctx, w, h, theme);
      ctx.restore();
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(cv.parentElement || cv);
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  });

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--cv-bg)]">
      <canvas
        ref={canvasRef}
        data-testid={testId}
        className="block w-full select-none"
        style={{ height, touchAction: 'pan-y', WebkitTouchCallout: 'none' }}
      />
    </div>
  );
}
