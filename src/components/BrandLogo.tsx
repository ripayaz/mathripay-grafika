import React from 'react';

interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'mark';
  className?: string;
}

export const GEAR_PATH =
  'M 29.68 12.9 L 33.69 12.11 L 35.26 15.9 L 31.86 18.17 L 31.86 21.83 L 35.26 24.1 L 33.69 27.89 L 29.68 27.1 L 27.1 29.68 L 27.89 33.69 L 24.1 35.26 L 21.83 31.86 L 18.17 31.86 L 15.9 35.26 L 12.11 33.69 L 12.9 29.68 L 10.32 27.1 L 6.31 27.89 L 4.74 24.1 L 8.14 21.83 L 8.14 18.17 L 4.74 15.9 L 6.31 12.11 L 10.32 12.9 L 12.9 10.32 L 12.11 6.31 L 15.9 4.74 L 18.17 8.14 L 21.83 8.14 L 24.1 4.74 L 27.89 6.31 L 27.1 10.32 Z';

export const SINE_PATH =
  'M 7.5 20 C 9.54 16.31 11.49 12.8 13.75 12.8 C 16.01 12.8 17.96 16.31 20 20 C 22.04 23.69 23.99 27.2 26.25 27.2 C 28.51 27.2 30.46 23.69 32.5 20';

export const SINE_AREA_PATH = `${SINE_PATH} L 7.5 20 Z`;

function GearSineMark() {
  return (
    <g>
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="9"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="1.15"
      />
      <path
        d={GEAR_PATH}
        fill="var(--warning)"
        fillOpacity="0.2"
        stroke="var(--warning)"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <circle
        cx="20"
        cy="20"
        r="8.2"
        fill="var(--surface)"
        stroke="var(--warning)"
        strokeOpacity="0.85"
        strokeWidth="1.3"
      />
      <line
        x1="6.5"
        y1="20"
        x2="33.5"
        y2="20"
        stroke="var(--border-strong)"
        strokeWidth="0.95"
      />
      <path d={SINE_AREA_PATH} fill="var(--accent-soft)" />
      <path
        d={SINE_PATH}
        stroke="var(--surface)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={SINE_PATH}
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="20"
        cy="20"
        r="1.75"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="1.15"
      />
    </g>
  );
}

export default function BrandLogo({ variant = 'header', className }: BrandLogoProps) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-label="mathripay.grafika"
        className={`pointer-events-none select-none ${className || 'h-8 w-8 shrink-0'}`}
      >
        <title>mathripay.grafika</title>
        <GearSineMark />
      </svg>
    );
  }

  if (variant === 'footer') {
    return (
      <svg
        viewBox="0 0 262 44"
        fill="none"
        role="img"
        aria-label="mathripay.grafika — Studio Simulasi Sains & Teknik"
        className={`pointer-events-none select-none ${className || 'h-11 w-auto max-w-full shrink-0'}`}
      >
        <title>mathripay.grafika — Studio Simulasi Sains &amp; Teknik</title>
        <g transform="translate(0, 2)">
          <GearSineMark />
        </g>
        <text
          x="46"
          y="21.5"
          fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="20.5"
          fontWeight="700"
          letterSpacing="-0.5"
          fill="var(--ink)"
        >
          mathripay<tspan fill="var(--accent)">.grafika</tspan>
        </text>
        <text
          x="46"
          y="37.5"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="11.2"
          fontWeight="500"
          letterSpacing="0.2"
          fill="var(--muted)"
        >
          Studio Simulasi Sains &amp; Teknik
        </text>
      </svg>
    );
  }

  return (
    <span
      aria-label="mathripay.grafika"
      className={`inline-flex min-w-0 max-w-full items-center gap-1.5 min-[400px]:gap-2 sm:gap-2.5 select-none whitespace-nowrap ${className || ''}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 min-[390px]:h-7.5 min-[390px]:w-7.5 min-[410px]:h-8 min-[410px]:w-8 sm:h-9 sm:w-9 md:h-9.5 md:w-9.5 lg:h-10.5 lg:w-10.5 shrink-0"
      >
        <GearSineMark />
      </svg>
      <span className="min-w-0 truncate font-display -translate-y-[0.5px] md:-translate-y-[1px] text-[12.5px] min-[375px]:text-[13.5px] min-[390px]:text-[14px] min-[410px]:text-[15.5px] sm:text-[18.5px] md:text-[20px] lg:text-[22.5px] xl:text-[24px] font-extrabold tracking-[-0.02em] leading-none text-[var(--ink)]">
        mathripay<span className="text-[var(--accent)]">.grafika</span>
      </span>
    </span>
  );
}
