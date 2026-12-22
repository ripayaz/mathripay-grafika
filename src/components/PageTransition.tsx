import React, { Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';

import BrandLogo from './BrandLogo';

function RouteSkeleton() {
  return (
    <div
      className="flex min-h-[58vh] w-full flex-col items-center justify-center px-6 py-16 text-center"
      aria-busy="true"
      aria-label="Memuat halaman mathripay.grafika"
    >
      <BrandLogo variant="mark" className="h-12 w-12 shrink-0" />
      <p className="mt-4 font-display text-lg font-extrabold tracking-[-0.025em] text-[var(--ink)]">
        mathripay<span className="text-[var(--accent)]">.grafika</span>
      </p>
      <p className="mt-1.5 max-w-xs text-sm text-[var(--muted)]">
        Menyiapkan ruang simulasi sains &amp; teknik…
      </p>
      <div
        aria-hidden="true"
        className="mt-5 h-[2px] w-36 overflow-hidden rounded-full bg-[var(--border)]"
      >
        <motion.div
          className="h-full w-1/2 rounded-full bg-[var(--accent)]"
          initial={{ x: '-100%' }}
          animate={{ x: '200%' }}
          transition={{ duration: 1.15, ease: 'easeInOut', repeat: Infinity }}
        />
      </div>
    </div>
  );
}

function FrozenRoute({ outlet }: { outlet: React.ReactNode }) {
  const [captured] = useState<React.ReactNode>(() => outlet);
  return <>{captured}</>;
}

export default function PageTransition() {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        }
      }}
    >
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
        }}
        exit={{
          opacity: 0,
          transition: { duration: 0.1, ease: [0.4, 0, 1, 1] },
        }}
        className="w-full min-w-0"
      >
        <Suspense fallback={<RouteSkeleton />}>
          <FrozenRoute outlet={outlet} />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
