'use client';

import { motion } from 'motion/react';

interface PanelProps {
  title: string;
  accentDotColor?: string;
  children: React.ReactNode;
  delay?: number;
  help?: React.ReactNode;
}

const DOT_COLORS = ['#ff6b9d', '#00e5ff', '#00ff9d'] as const;

export default function Panel( { title, accentDotColor, children, delay = 0, help }: Readonly<PanelProps> ) {
  // Use accentDotColor for first dot if provided, else fall back to the chaser palette
  const dots = accentDotColor
    ? [accentDotColor, '#00e5ff', '#00ff9d']
    : DOT_COLORS;

  return (
    <motion.div
      className="bg-surface border border-darkline rounded-2xl overflow-hidden mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ borderColor: 'rgba(0,229,255,0.25)', boxShadow: '0 0 0 1px rgba(0,229,255,0.08)' }}
    >
      <div className="flex items-center gap-2.5 px-4.5 py-3 border-b border-darkline bg-surface2">
        {dots.map( ( color, i ) => (
          <motion.div
            key={color + i}
            className="w-2 h-2 rounded-full"
            style={{ background: color }}
            animate={{
              opacity: [0.25, 1, 0.25],
              boxShadow: [`0 0 0px ${color}`, `0 0 7px ${color}`, `0 0 0px ${color}`],
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.28,
            }}
          />
        ) )}
        <span className="text-[11px] text-mist tracking-widest uppercase">{title}</span>
        {help && <div className="ml-auto flex items-center">{help}</div>}
      </div>
      <div className="p-4.5">{children}</div>
    </motion.div>
  );
}
