'use client';

import { motion } from 'motion/react';

export default function Spinner() {
  return (
    <motion.div
      className="flex items-center gap-3 py-4 px-2 text-mist text-[13px]"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
    >
      {/* Concentric ring spinner */}
      <div className="relative w-5 h-5">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-neon/20"
        />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-neon"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-1 rounded-full border border-transparent border-t-amethyst"
          animate={{ rotate: -360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <motion.span
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        consulting the pattern oracle...
      </motion.span>
    </motion.div>
  );
}
