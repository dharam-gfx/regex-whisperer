'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import Panel from './Panel';
import ColoredRegex from './ColoredRegex';
import HelpTooltip from './HelpTooltip';

const DEFAULT_A = String.raw`\d{3}-\d{4}`;
const DEFAULT_B = String.raw`\d{3}[-.\s]?\d{4}`;
const DEFAULT_INPUT = `Phone: 555-1234
Phone: 555.1234
Phone: 5551234
Phone: 555 1234
Phone: 555-12345`;

interface MatchResult {
    matches: string[];
    error: string;
}

function runRegex(pattern: string, flags: string, input: string): MatchResult {
    if (!pattern) return { matches: [], error: '' };
    try {
        const gFlags = flags.includes('g') ? flags : flags + 'g';
        const re = new RegExp(pattern, gFlags);
        const result: string[] = [];
        for (const m of input.matchAll(re)) result.push(m[0]);
        return { matches: result, error: '' };
    } catch (e) {
        return { matches: [], error: e instanceof Error ? e.message : 'invalid regex' };
    }
}

export default function RegexDiffClient() {
    const [patternA, setPatternA] = useState(DEFAULT_A);
    const [flagsA,   setFlagsA]   = useState('g');
    const [patternB, setPatternB] = useState(DEFAULT_B);
    const [flagsB,   setFlagsB]   = useState('g');
    const [input,    setInput]    = useState(DEFAULT_INPUT);

    const resultA = useMemo(() => runRegex(patternA, flagsA, input), [patternA, flagsA, input]);
    const resultB = useMemo(() => runRegex(patternB, flagsB, input), [patternB, flagsB, input]);

    // Per-line comparison: for each line, what does each regex match?
    const lines = useMemo(() => input.split('\n'), [input]);

    const lineDiffs = useMemo(() => {
        return lines.map((line) => {
            const a = runRegex(patternA, flagsA, line).matches;
            const b = runRegex(patternB, flagsB, line).matches;
            const same = a.length === b.length && a.every((x, i) => x === b[i]);
            return { line, a, b, same };
        });
    }, [lines, patternA, flagsA, patternB, flagsB]);

    // Set diffs across the whole input
    const setA = useMemo(() => new Set(resultA.matches), [resultA]);
    const setB = useMemo(() => new Set(resultB.matches), [resultB]);
    const onlyA = [...setA].filter((m) => !setB.has(m));
    const onlyB = [...setB].filter((m) => !setA.has(m));
    const both  = [...setA].filter((m) =>  setB.has(m));

    return (
        <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-16 pt-2">
            <header className="mb-6">
                <h1 className="text-frost text-2xl sm:text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                    Regex diff
                </h1>
                <p className="text-mist mt-2 max-w-2xl text-[14px]">
                    Paste two regex patterns and a sample input. Below you&apos;ll see exactly which strings each one matches,
                    which one catches more, and where they disagree line-by-line.
                </p>
            </header>

            <Panel title="Patterns" accentDotColor="#00e5ff" delay={0} help={
                <HelpTooltip title="Patterns">
                    <p className="text-amethyst mb-3">Enter two regex patterns to compare side-by-side. Both run against the same sample input.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Fields</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['Pattern A','first regex (highlighted cyan)'],
                            ['Pattern B','second regex (highlighted yellow)'],
                            ['Flags','per-pattern flags — g is added automatically if missing'],
                            ['Match count','shown next to each label, updates live'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex gap-2">
                                <span className="text-neon shrink-0 w-24">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
                    <div className="flex flex-col gap-1 text-[11px]">
                        <div className="flex gap-2"><span className="text-neon w-12 shrink-0">A</span><code className="text-coral">{String.raw`\d{3}-\d{4}`}</code></div>
                        <div className="flex gap-2"><span className="text-amber-200 w-12 shrink-0">B</span><code className="text-coral">{String.raw`\d{3}[-.\s]?\d{4}`}</code></div>
                        <span className="text-mist">B catches more formats (dot, space, no separator)</span>
                    </div>
                </HelpTooltip>
            }>
                <div className="grid sm:grid-cols-2 gap-4">
                    <PatternEditor
                        label="Pattern A"
                        color="#00e5ff"
                        pattern={patternA}
                        flags={flagsA}
                        onPatternChange={setPatternA}
                        onFlagsChange={setFlagsA}
                        error={resultA.error}
                        count={resultA.matches.length}
                    />
                    <PatternEditor
                        label="Pattern B"
                        color="#fcd34d"
                        pattern={patternB}
                        flags={flagsB}
                        onPatternChange={setPatternB}
                        onFlagsChange={setFlagsB}
                        error={resultB.error}
                        count={resultB.matches.length}
                    />
                </div>
            </Panel>

            <Panel title="Sample input" accentDotColor="#a5b4fc" delay={0.1} help={
                <HelpTooltip title="Sample input">
                    <p className="text-amethyst mb-3">The text both patterns are tested against. Edit freely — results update instantly.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Tips</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['Multi-line', 'paste multiple lines to see per-line differences in the table below'],
                            ['Edge cases', 'include near-miss strings to see which pattern is more precise'],
                            ['Real data', 'paste actual input from your app for the most useful comparison'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex flex-col gap-0.5">
                                <span className="text-neon">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
                    <pre className="text-[11px] text-frost bg-surface2 border border-darkline2 rounded p-2 leading-relaxed">{`Phone: 555-1234\nPhone: 555.1234\nPhone: 5551234\nPhone: 555 1234`}</pre>
                </HelpTooltip>
            }>
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    rows={6}
                    className="w-full bg-surface2 border border-darkline2 rounded-xl px-3 py-2 text-frost font-mono text-[13px] leading-relaxed outline-none focus:border-amethyst placeholder:text-mist resize-y"
                />
            </Panel>

            <Panel title="Differences" accentDotColor="#ff6b9d" delay={0.15} help={
                <HelpTooltip title="Differences">
                    <p className="text-amethyst mb-3">Shows which strings each pattern matches, and highlights any lines where they disagree.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Match buckets</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['Only A matches','strings caught by A but not B (cyan)'],
                            ['Both match','strings caught by both patterns (green)'],
                            ['Only B matches','strings caught by B but not A (yellow)'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex gap-2">
                                <span className="text-neon shrink-0 w-28">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Per-line table</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['White row','both patterns agree on this line'],
                            ['Red row','patterns disagree — different matches or counts'],
                            ['A column','matches from Pattern A on that line'],
                            ['B column','matches from Pattern B on that line'],
                            ['—','no match on that line'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex gap-2">
                                <span className="text-frost shrink-0 w-20">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                </HelpTooltip>
            }>
                <div className="grid sm:grid-cols-3 gap-3 mb-5">
                    <DiffBucket label="Only A matches"   color="#00e5ff" items={onlyA} />
                    <DiffBucket label="Both match"       color="#00ff9d" items={both} />
                    <DiffBucket label="Only B matches"   color="#fcd34d" items={onlyB} />
                </div>

                <p className="text-[10px] uppercase tracking-widest text-mist mb-2">Per-line comparison</p>
                <div className="rounded-xl border border-darkline2 overflow-hidden">
                    {lineDiffs.map((d, idx) => (
                        <motion.div
                            key={`${idx}-${d.line}`}
                            className={
                                'grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_1fr_1fr] gap-x-2 gap-y-1 px-3 py-2 text-[12px] font-mono border-t border-darkline2/60 ' +
                                (d.same ? 'bg-surface' : 'bg-coral/5')
                            }
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.15 }}
                        >
                            <span className="text-mist w-6 shrink-0 row-span-3 sm:row-span-1">{idx + 1}</span>
                            <span className="text-frost truncate sm:col-auto col-start-2">
                                {d.line || <span className="text-mist italic">(empty)</span>}
                            </span>
                            <span className="text-neon truncate sm:col-auto col-start-2" title={d.a.join(', ')}>
                                <span className="sm:hidden text-[10px] uppercase tracking-wider mr-1 text-mist">A:</span>
                                {d.a.length > 0 ? d.a.join(', ') : '—'}
                            </span>
                            <span className="text-amber-200 truncate sm:col-auto col-start-2" title={d.b.join(', ')}>
                                <span className="sm:hidden text-[10px] uppercase tracking-wider mr-1 text-mist">B:</span>
                                {d.b.length > 0 ? d.b.join(', ') : '—'}
                            </span>
                        </motion.div>
                    ))}
                    <div className="hidden sm:grid grid-cols-[auto_1fr_1fr_1fr] gap-2 px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-mist bg-surface2 border-t border-darkline2">
                        <span className="w-6">#</span>
                        <span>line</span>
                        <span className="text-neon">A matches</span>
                        <span className="text-amber-200">B matches</span>
                    </div>
                </div>
            </Panel>
        </div>
    );
}

interface PatternEditorProps {
    label: string;
    color: string;
    pattern: string;
    flags: string;
    onPatternChange: (v: string) => void;
    onFlagsChange: (v: string) => void;
    error: string;
    count: number;
}

function PatternEditor({
    label, color, pattern, flags, onPatternChange, onFlagsChange, error, count,
}: Readonly<PatternEditorProps>) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest font-mono" style={{ color }}>{label}</span>
                <span className="text-[11px] text-mist font-mono">{count} match{count === 1 ? '' : 'es'}</span>
            </div>
            <div className="flex items-stretch gap-2">
                <span className="self-center text-mist font-mono text-[14px]">/</span>
                <input
                    value={pattern}
                    onChange={(e) => onPatternChange(e.target.value)}
                    className={
                        'flex-1 min-w-0 bg-surface2 border rounded-lg px-3 py-2 text-frost font-mono text-[13px] outline-none transition-colors duration-200 placeholder:text-mist ' +
                        (error ? 'border-coral/60 focus:border-coral' : 'border-darkline2 focus:border-amethyst')
                    }
                    placeholder="enter a regex pattern..."
                />
                <span className="self-center text-mist font-mono text-[14px]">/</span>
                <input
                    value={flags}
                    onChange={(e) => onFlagsChange(e.target.value.replaceAll(/[^gimsuy]/g, ''))}
                    placeholder="flags"
                    className="w-16 bg-surface2 border border-darkline2 rounded-lg px-2 py-2 text-frost font-mono text-[13px] outline-none focus:border-amethyst placeholder:text-mist"
                />
            </div>
            {!error && pattern && (
                <div className="text-[12px] font-mono">
                    <ColoredRegex value={`/${pattern}/${flags}`} />
                </div>
            )}
            {error && <div className="text-coral text-[11px] font-mono">✕ {error}</div>}
        </div>
    );
}

function DiffBucket({ label, color, items }: Readonly<{ label: string; color: string; items: string[] }>) {
    return (
        <div className="rounded-xl border border-darkline2 bg-surface p-3">
            <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
                <span className="text-[11px] uppercase tracking-widest text-mist">{label}</span>
                <span className="ml-auto text-[11px] font-mono text-mist">{items.length}</span>
            </div>
            {items.length === 0 ? (
                <span className="text-[12px] text-mist italic font-mono">none</span>
            ) : (
                <ul className="flex flex-wrap gap-1.5">
                    {items.map((item) => (
                        <li
                            key={item}
                            className="text-[12px] font-mono px-2 py-0.5 rounded bg-surface2 border border-darkline2 text-frost"
                        >{item}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}
