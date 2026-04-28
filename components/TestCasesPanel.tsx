'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Panel from './Panel';
import HelpTooltip from './HelpTooltip';

interface TestCase {
    id: string;
    text: string;
    expect: 'match' | 'no-match';
}

const STORAGE_KEY = 'regex-whisperer:test-cases';

function loadCases(): Record<string, TestCase[]> {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch { return {}; }
}

function saveCases(all: Record<string, TestCase[]>) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)); } catch { /* ignore */ }
}

interface TestCasesPanelProps {
    pattern: string;
    flags: string;
}

/**
 * Per-pattern test runner. Stores cases in localStorage keyed by /pattern/flags.
 * Each case has expected outcome — green dot = pass, red = fail.
 */
export default function TestCasesPanel({ pattern, flags }: Readonly<TestCasesPanelProps>) {
    const key = `/${pattern}/${flags}`;
    const [allCases, setAllCases] = useState<Record<string, TestCase[]>>({});
    const [draft, setDraft] = useState('');
    const [draftExpect, setDraftExpect] = useState<'match' | 'no-match'>('match');

    // Load once on mount
    useEffect(() => { setAllCases(loadCases()); }, []);

    const cases = allCases[key] ?? [];

    const results = useMemo(() => {
        if (!pattern) return cases.map(() => ({ pass: false, actual: 'no-match' as const, error: '' }));
        let re: RegExp;
        try { re = new RegExp(pattern, flags); }
        catch (e) { return cases.map(() => ({ pass: false, actual: 'no-match' as const, error: e instanceof Error ? e.message : 'invalid' })); }
        return cases.map((c) => {
            const actual: 'match' | 'no-match' = re.test(c.text) ? 'match' : 'no-match';
            return { pass: actual === c.expect, actual, error: '' };
        });
    }, [cases, pattern, flags]);

    const passCount = results.filter((r) => r.pass).length;
    const total     = cases.length;

    function update(next: TestCase[]) {
        const all = { ...allCases, [key]: next };
        setAllCases(all);
        saveCases(all);
    }

    function addCase() {
        if (!draft) return;
        update([...cases, { id: Math.random().toString(36).slice(2, 9), text: draft, expect: draftExpect }]);
        setDraft('');
    }

    function removeCase(id: string) {
        update(cases.filter((c) => c.id !== id));
    }

    function toggleExpect(id: string) {
        update(cases.map((c) => c.id === id ? { ...c, expect: c.expect === 'match' ? 'no-match' : 'match' } : c));
    }

    return (
        <Panel title="Test cases" accentDotColor="#00ff9d" delay={0.22} help={
            <HelpTooltip title="Test cases">
                <p className="text-amethyst mb-3">Build a regression suite for your pattern. Cases are saved in <code className="text-neon">localStorage</code> per pattern/flags combination — they persist across page reloads.</p>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Adding a case</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['1.', 'Type a test string in the input field'],
                        ['2.', 'Choose expected outcome: match or no-match'],
                        ['3.', 'Click Add or press Enter'],
                    ].map(([n,v])=>(
                        <div key={n} className="flex gap-2"><span className="text-neon shrink-0">{n}</span><span className="text-mist">{v}</span></div>
                    ))}
                </div>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Results</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['🟢 green','test passes (actual matches expected)'],
                        ['🔴 red','test fails (actual differs from expected)'],
                        ['badge click','toggle expected outcome between match / no-match'],
                    ].map(([k,v])=>(
                        <div key={k} className="flex gap-2"><span className="text-frost shrink-0 w-24">{k}</span><span className="text-mist">{v}</span></div>
                    ))}
                </div>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example — /^\d&#123;3&#125;-\d&#123;4&#125;$/</p>
                <div className="flex flex-col gap-1 text-[11px]">
                    {[
                        ['"555-1234"','match','✓'],
                        ['"abc"','no-match','✓'],
                        ['"1234"','no-match','✓'],
                        ['"555-12345"','no-match','✓'],
                    ].map(([t,e,r])=>(
                        <div key={t} className="flex gap-2">
                            <code className="text-neon w-28 shrink-0">{t}</code>
                            <span className="text-amethyst w-16 shrink-0">expect: {e}</span>
                            <span className="text-mint">{r}</span>
                        </div>
                    ))}
                </div>
            </HelpTooltip>
        }>
            <div className="flex flex-col gap-2">
                {/* Add row */}
                <div className="flex gap-2 flex-wrap">
                    <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') addCase(); }}
                        placeholder="add a string to test..."
                        className="flex-1 min-w-50 bg-surface2 border border-darkline2 rounded-lg px-3 py-1.5 text-frost font-mono text-[12px] outline-none focus:border-mint placeholder:text-mist"
                    />
                    <select
                        value={draftExpect}
                        onChange={(e) => setDraftExpect(e.target.value as 'match' | 'no-match')}
                        className="bg-surface2 border border-darkline2 rounded-lg px-2 py-1.5 text-frost font-mono text-[11px] outline-none focus:border-mint cursor-pointer"
                    >
                        <option value="match">should match</option>
                        <option value="no-match">should NOT match</option>
                    </select>
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={addCase}
                        disabled={!draft}
                        className="bg-mint text-[#0a0f17] font-mono text-[12px] font-bold px-3 py-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                        + add
                    </motion.button>
                </div>

                {/* Summary */}
                {total > 0 && (
                    <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span
                            className={
                                'px-2 py-0.5 rounded-full ' +
                                (passCount === total
                                    ? 'bg-mint/15 text-mint border border-mint/40'
                                    : 'bg-coral/10 text-coral border border-coral/40')
                            }
                        >
                            {passCount} / {total} pass
                        </span>
                        {passCount === total && <span className="text-mist">✓ all good</span>}
                    </div>
                )}

                {/* List */}
                <ul className="flex flex-col gap-1 max-h-60 overflow-auto pr-1">
                    <AnimatePresence initial={false}>
                        {cases.map((c, i) => {
                            const r = results[i];
                            const pass = r?.pass ?? false;
                            return (
                                <motion.li
                                    key={c.id}
                                    layout
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 8 }}
                                    transition={{ duration: 0.18 }}
                                    className={
                                        'flex items-center gap-2 px-2 py-1.5 rounded-md border ' +
                                        (pass ? 'bg-mint/5 border-mint/30' : 'bg-coral/5 border-coral/30')
                                    }
                                >
                                    <span
                                        className={
                                            'w-2 h-2 rounded-full shrink-0 ' +
                                            (pass ? 'bg-mint shadow-[0_0_6px_rgba(0,255,157,0.7)]' : 'bg-coral shadow-[0_0_6px_rgba(255,77,106,0.7)]')
                                        }
                                    />
                                    <code className="font-mono text-[12px] text-frost flex-1 break-all">{c.text || '(empty)'}</code>
                                    <button
                                        type="button"
                                        onClick={() => toggleExpect(c.id)}
                                        className={
                                            'text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border cursor-pointer transition-colors ' +
                                            (c.expect === 'match'
                                                ? 'border-mint/40 text-mint hover:bg-mint/10'
                                                : 'border-coral/40 text-coral hover:bg-coral/10')
                                        }
                                        title="toggle expectation"
                                    >
                                        {c.expect === 'match' ? 'match' : 'no-match'}
                                    </button>
                                    <span className="text-[9px] uppercase tracking-wider text-mist shrink-0">
                                        actual: {r?.actual ?? '?'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => removeCase(c.id)}
                                        className="text-mist hover:text-coral text-[14px] leading-none cursor-pointer"
                                        title="remove"
                                    >
                                        ✕
                                    </button>
                                </motion.li>
                            );
                        })}
                    </AnimatePresence>
                    {cases.length === 0 && (
                        <li className="text-mist text-[12px] text-center py-3 font-mono">
                            No test cases yet — add some above.
                        </li>
                    )}
                </ul>
            </div>
        </Panel>
    );
}
