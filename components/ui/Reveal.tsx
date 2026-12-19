'use client';

import type { ReactNode } from 'react';
import { cubicBezier, motion, useReducedMotion } from 'framer-motion';

const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

export default function Reveal({
  children,
  className = '',
  delay = 0,
  y = 16,
  once = true,
  amount = 0.15,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
