import React, { Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';

function RouteSkeleton() {
  return (
    <div className="py-10 space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-8 w-56 rounded-lg bg-[var(--surface-subtle)]" />
      <div className="h-4 w-96 max-w-full rounded bg-[var(--surface-subtle)]" />
      <div className="h-64 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)]" />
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
