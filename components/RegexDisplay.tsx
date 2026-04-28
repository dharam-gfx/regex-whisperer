'use client';

import { motion } from 'motion/react';
import { tokenize, type TokenKind } from '@/lib/tokenize';
import CopyAsCodeButton from './CopyAsCodeButton';

interface RegexDisplayProps {
  regex: string;
  flags: string;
  copyLabel: string;
  onCopy: () => void;
  onShare: () => void;
}

const TOKEN_COLOR: Record<TokenKind, string> = {
  anchor:       '#ff6b9d',
  'group-open': '#c084fc',
  'group-close':'#c084fc',
  alternation:  '#00e5ff',
  class:        '#60d8e8',
  special:      '#fb923c',
  literal:      '#86efac',
  escape:       '#fcd34d',
  quantifier:   '#fcd34d',
  flag:         '#a5b4fc',
};

export default function RegexDisplay({
  regex,
  flags,
  copyLabel,
  onCopy,
  onShare,
}: Readonly<RegexDisplayProps>) {
  const tokens = tokenize(regex);
  // Compute character-position-based keys (no array index) via reduce.
  const tokensKeyed = tokens.reduce<Array<{ tok: ReturnType<typeof tokenize>[0]; pos: number }>>((acc, tok) => {
    const prev = acc.at(-1);
    const pos = prev ? prev.pos + prev.tok.raw.length : 0;
    return [...acc, { tok, pos }];
  }, []);

  return (
    <motion.div
      className="relative bg-surface2 border border-darkline2 rounded-xl px-5 py-4 mb-4 overflow-hidden"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {/* Animated neon sweep */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(0,229,255,0.04), transparent)' }}
        animate={{ x: ['-100%', '200%'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
      />

      <p className="text-[10px] text-mist tracking-[0.12em] uppercase mb-2.5">Pattern</p>
      <motion.p
        className="text-[20px] font-medium tracking-wide break-all leading-relaxed font-mono"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <span className="text-mist">/</span>
        {tokensKeyed.map(({ tok, pos }) => (
          <span key={`${tok.kind}-${pos}`} style={{ color: TOKEN_COLOR[tok.kind] }}>
            {tok.raw}
            {tok.quantifier && (
              <span style={{ color: TOKEN_COLOR.quantifier }}>{tok.quantifier}</span>
            )}
          </span>
        ))}
        <span className="text-mist">/</span>
        {flags.split('').map((f) => (
          <span key={f} style={{ color: TOKEN_COLOR.flag }}>{f}</span>
        ))}
      </motion.p>

      <div className="absolute top-3.5 right-3.5 flex gap-2 items-center">
        {[{ label: copyLabel, onClick: onCopy }, { label: 'share', onClick: onShare }].map((btn) => (
          <motion.button
            key={btn.label}
            onClick={btn.onClick}
            className="bg-surface border border-darkline2 rounded-md px-2.5 py-1 text-[11px] text-mist font-mono"
            whileHover={{ scale: 1.05, color: 'var(--neon)', borderColor: 'var(--neon)' }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            {btn.label}
          </motion.button>
        ))}
        <CopyAsCodeButton pattern={regex} flags={flags} />
      </div>
    </motion.div>
  );
}
