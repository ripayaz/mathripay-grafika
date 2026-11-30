import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';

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
        <FrozenRoute outlet={outlet} />
      </motion.div>
    </AnimatePresence>
  );
}
