'use client';

import { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'motion/react';
import Panel from './Panel';
import HelpTooltip from './HelpTooltip';
import type { RegexResult } from '@/lib/types';

interface LiveTesterProps {
  result: RegexResult;
}

interface TestOutput {
  count: number;
  matches: string[];
  error?: false;
}

function runTest(regex: string, flags: string, input: string): TestOutput | { error: true } {
  try {
    const gFlags = flags.includes('g') ? flags : flags + 'g';
    const matches = [...input.matchAll(new RegExp(regex, gFlags))];
    return { count: matches.length, matches: matches.map((m) => m[0]) };
  } catch {
    return { error: true };
  }
}

const resultVariants: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: [0.0, 0.0, 0.2, 1] } },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.15 } },
};

export default function LiveTester({ result }: Readonly<LiveTesterProps>) {
  const [testInput, setTestInput] = useState('');

  const testData = testInput ? runTest(result.regex, result.flags || '', testInput) : null;

  let status: 'empty' | 'match' | 'nomatch' | 'error' = 'empty';
  if (testData) {
    if ('error' in testData) status = 'error';
    else if (testData.count > 0) status = 'match';
    else status = 'nomatch';
  }

  return (
    <Panel title="Live tester" accentDotColor="#7c6af7" delay={0.1} help={
      <HelpTooltip title="Live tester">
          <p className="text-amethyst mb-3">Type any text to instantly test whether the generated regex matches it.</p>
          <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Status indicators</p>
          <div className="flex flex-col gap-1 mb-3">
              {[
                  ['Green ✓ match','the regex matched — shows count and each match value'],
                  ['Red ✗ no match','the regex did not match the input'],
                  ['Error','the pattern is invalid (should not happen with AI output)'],
              ].map(([k,v])=>(
                  <div key={k} className="flex flex-col gap-0.5">
                      <span className="text-neon">{k}</span>
                      <span className="text-mist">{v}</span>
                  </div>
              ))}
          </div>
          <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
          <div className="flex flex-col gap-1 text-[11px]">
              {[['Pattern',String.raw`\d+`],['Input','"order 42 shipped in 3 days"'],['Result','2 matches: 42, 3'],].map(([k,v])=>(
                  <div key={k} className="flex gap-2"><span className="text-frost w-16 shrink-0">{k}</span><code className="text-coral">{v}</code></div>
              ))}
          </div>
          <p className="text-mist text-[10px] mt-3">For step-by-step animation of how the engine scans your text, use the <span className="text-neon">Visualizer</span> page.</p>
      </HelpTooltip>
    }>
      <motion.input
        className="w-full bg-surface2 border border-darkline2 rounded-xl px-4 py-3 text-frost font-mono text-[14px] outline-none transition-colors duration-200 focus:border-amethyst mb-2.5 placeholder:text-mist"
        value={testInput}
        onChange={(e) => setTestInput(e.target.value)}
        placeholder="Type something to test against the pattern..."
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.3 }}
      />

      <AnimatePresence mode="wait">
        {status === 'empty' && (
          <motion.div key="empty" variants={resultVariants} initial="hidden" animate="visible" exit="exit"
            className="text-[12px] px-3.5 py-2.5 rounded-lg min-h-9 leading-relaxed bg-surface2 border border-darkline text-mist">
            Start typing above to test the pattern
          </motion.div>
        )}
        {status === 'error' && (
          <motion.div key="error" variants={resultVariants} initial="hidden" animate="visible" exit="exit"
            className="text-[12px] px-3.5 py-2.5 rounded-lg min-h-9 leading-relaxed bg-coral/5 border border-coral/20 text-coral">
            Invalid regex
          </motion.div>
        )}
        {status === 'match' && testData && !('error' in testData) && (
          <motion.div key="match" variants={resultVariants} initial="hidden" animate="visible" exit="exit"
            className="text-[12px] px-3.5 py-2.5 rounded-lg min-h-9 leading-relaxed bg-mint/5 border border-mint/20 text-mint">
            <motion.span
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="inline-block"
            >
              ✓
            </motion.span>{' '}
            {testData.count} match{testData.count > 1 ? 'es' : ''}{' — '}
            {testData.matches.map((m) => `"${m}"`).join(', ')}
          </motion.div>
        )}
        {status === 'nomatch' && (
          <motion.div key="nomatch" variants={resultVariants} initial="hidden" animate="visible" exit="exit"
            className="text-[12px] px-3.5 py-2.5 rounded-lg min-h-9 leading-relaxed bg-coral/5 border border-coral/20 text-coral">
            ✕ no match
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}
