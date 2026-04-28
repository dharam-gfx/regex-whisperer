'use client';

import { motion, type Variants } from 'motion/react';
import { TOKEN_COLORS } from '@/lib/constants';
import type { RegexPart } from '@/lib/types';

interface PartsListProps {
  parts: RegexPart[];
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function PartsList({ parts }: Readonly<PartsListProps>) {
  return (
    <motion.div
      className="flex flex-col gap-1.5 mb-4"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {parts.map((p, i) => (
        <motion.div
          key={p.token + String(i)}
          variants={item}
          className="flex items-start gap-3 bg-surface2 border border-darkline rounded-lg px-3.5 py-2.5 overflow-hidden relative"
          whileHover={{ x: 3, borderColor: 'rgba(0,229,255,0.3)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {/* Left color accent bar */}
          <motion.div
            className="absolute left-0 top-0 bottom-0 w-0.5"
            style={{ background: TOKEN_COLORS[p.color] ?? '#e2eaf2' }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.05 * i + 0.1, duration: 0.3 }}
          />
          <span
            className="text-[13px] font-bold min-w-22.5 break-all font-mono pl-1.5"
            style={{ color: TOKEN_COLORS[p.color] ?? '#e2eaf2' }}
          >
            {p.token}
          </span>
          <span className="text-[12px] text-mist leading-relaxed flex-1">{p.description}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}
