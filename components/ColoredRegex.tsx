'use client';

import { tokenize, type TokenKind } from '@/lib/tokenize';

const TOKEN_COLOR: Record<TokenKind, string> = {
  anchor:        '#ff6b9d',
  'group-open':  '#c084fc',
  'group-close': '#c084fc',
  alternation:   '#00e5ff',
  class:         '#60d8e8',
  special:       '#fb923c',
  literal:       '#86efac',
  escape:        '#fcd34d',
  quantifier:    '#fcd34d',
  flag:          '#a5b4fc',
};

interface ColoredRegexProps {
  /** Full regex string like /pattern/flags or just the pattern */
  value: string;
  className?: string;
}

/**
 * Renders a regex string with per-token syntax highlighting.
 * Accepts either a bare pattern or a /pattern/flags string.
 */
export default function ColoredRegex({ value, className }: Readonly<ColoredRegexProps>) {
  // Strip surrounding /…/ delimiters if present
  const delimited = /^\/(.*)\/([gimsuy]*)$/.exec(value);
  const pattern = delimited ? delimited[1] : value;
  const flags   = delimited ? delimited[2] : '';

  const tokens = tokenize(pattern);
  const tokensKeyed = tokens.reduce<Array<{ tok: ReturnType<typeof tokenize>[0]; pos: number }>>((acc, tok) => {
    const prev = acc[acc.length - 1];
    const pos = prev ? prev.pos + prev.tok.raw.length : 0;
    return [...acc, { tok, pos }];
  }, []);

  return (
    <span className={className}>
      <span style={{ color: 'var(--muted)' }}>/</span>
      {tokensKeyed.map(({ tok, pos }) => (
        <span key={`${tok.kind}-${pos}`} style={{ color: TOKEN_COLOR[tok.kind] }}>
          {tok.raw}
          {tok.quantifier && (
            <span style={{ color: TOKEN_COLOR.quantifier }}>{tok.quantifier}</span>
          )}
        </span>
      ))}
      <span style={{ color: 'var(--muted)' }}>/</span>
      {flags.split('').map((f) => (
        <span key={f} style={{ color: TOKEN_COLOR.flag }}>{f}</span>
      ))}
    </span>
  );
}
