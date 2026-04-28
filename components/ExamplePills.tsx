'use client';

import { motion } from 'motion/react';
import { EXAMPLES } from '@/lib/constants';

interface ExamplePillsProps {
  onSelect: (prompt: string) => void;
}

export default function ExamplePills({ onSelect }: Readonly<ExamplePillsProps>) {
  return (
    <motion.div
      className="flex flex-wrap gap-1.5 mt-2.5"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.3 } } }}
    >
      {EXAMPLES.map((ex) => (
        <motion.button
          key={ex.label}
          onClick={() => onSelect(ex.prompt)}
          className="bg-surface2 border border-darkline2 rounded-full px-3 py-1 text-[11px] text-mist font-mono cursor-pointer"
          variants={{ hidden: { opacity: 0, scale: 0.8 }, visible: { opacity: 1, scale: 1 } }}
          whileHover={{ scale: 1.06, borderColor: 'var(--neon)', color: 'var(--neon)' }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
        >
          {ex.label}
        </motion.button>
      ))}
    </motion.div>
  );
}
