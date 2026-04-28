'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Panel from './Panel';
import Spinner from './Spinner';
import ResultPanel from './ResultPanel';
import HelpTooltip from './HelpTooltip';
import type { RegexResult } from '@/lib/types';

const EXAMPLES = [
    String.raw`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`,
    String.raw`(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})`,
    String.raw`https?://[^\s/$.?#].[^\s]*`,
    String.raw`\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b`,
];

async function shareResult(): Promise<void> {
    const url = globalThis.location.href;
    if (navigator.share) {
        try { await navigator.share({ title: 'Regex explanation', url }); return; } catch { /* fall through */ }
    }
    navigator.clipboard.writeText(url).then(() => alert('Link copied to clipboard!'));
}

export default function RegexExplainerClient() {
    const [pattern, setPattern] = useState('');
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState('');
    const [result,  setResult]  = useState<RegexResult | null>(null);
    const [copyLabel, setCopyLabel] = useState('copy');

    async function explain(value?: string) {
        const text = (value ?? pattern).trim();
        if (!text) return;
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: text, mode: 'explain' }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? 'Unknown error');
            setResult(data as RegexResult);
        } catch (e: unknown) {
            setError('Something went wrong: ' + (e instanceof Error ? e.message : String(e)));
        } finally {
            setLoading(false);
        }
    }

    function copyRegex() {
        if (!result) return;
        const text = '/' + result.regex + '/' + (result.flags ?? '');
        navigator.clipboard.writeText(text).then(() => {
            setCopyLabel('copied!');
            setTimeout(() => setCopyLabel('copy'), 1500);
        });
    }

    return (
        <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-10">
            <header className="mb-4 mt-2">
                <h1 className="text-frost text-2xl sm:text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                    Explain my regex
                </h1>
                <p className="text-mist mt-2 max-w-2xl text-[14px]">
                    Paste any regex pattern (with or without delimiters) and our AI will break it down piece by piece in plain English.
                </p>
            </header>

            <Panel title="Your regex" delay={0.1} help={
                <HelpTooltip title="Explain my regex">
                    <p className="text-amethyst mb-3">Paste any regex pattern and the AI will decode every token in plain English.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Accepted formats</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            [String.raw`/^\d+$/gi`, 'with delimiters and flags'],
                            [String.raw`^\d+$`, 'pattern only, no slashes'],
                            [String.raw`(?<year>\d{4})-(?<month>\d{2})`, 'named groups'],
                        ].map(([p,d])=>(
                            <div key={p} className="flex flex-col gap-0.5">
                                <code className="text-coral">{p}</code>
                                <span className="text-mist text-[10px]">{d}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">What you get back</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['Pattern display', 'syntax-highlighted pattern with flags'],
                            ['Part breakdown', 'each token with a plain-English label'],
                            ['Summary', 'one-sentence description of what the regex does'],
                            ['Live tester', 'test any string against the explained pattern'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex gap-2">
                                <span className="text-neon shrink-0 w-28">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist text-[10px]">Tip: press <kbd className="bg-surface2 border border-darkline2 px-1 rounded">Ctrl+Enter</kbd> to explain without clicking the button.</p>
                </HelpTooltip>
            }>
                <textarea
                    data-shortcut-target="prompt"
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    rows={3}
                    placeholder="paste a regex like  /^\d{3}-\d{4}$/g"
                    className="w-full bg-surface2 border border-darkline2 rounded-xl px-4 py-3.5 text-frost font-mono text-[14px] leading-relaxed resize-y min-h-20 outline-none focus:border-neon placeholder:text-mist"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) explain();
                    }}
                />
                <div className="flex items-center gap-2.5 mt-3">
                    <motion.button
                        onClick={() => explain()}
                        disabled={loading || !pattern.trim()}
                        className="bg-neon text-[#0a0f17] border-none rounded-lg px-5 py-2.5 font-mono text-[13px] font-bold tracking-wide cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        whileHover={{ scale: 1.04, boxShadow: '0 0 20px rgba(0,229,255,0.45)' }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                        {loading ? 'Decoding...' : 'Explain it'}
                    </motion.button>
                </div>
                <p className="text-[11px] text-mist my-2">Or try:</p>
                <div className="flex flex-wrap gap-1.5">
                    {EXAMPLES.map((ex) => (
                        <button
                            key={ex}
                            type="button"
                            onClick={() => { setPattern(ex); explain(ex); }}
                            className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer truncate max-w-xs"
                        >{ex}</button>
                    ))}
                </div>
            </Panel>

            {loading && <Spinner />}

            <AnimatePresence>
                {error && (
                    <motion.div
                        key="err"
                        className="bg-coral/5 border border-coral/20 rounded-lg px-4 py-3 text-coral text-[13px] mb-3"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                    >{error}</motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {result && (
                    <motion.div
                        key="r"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <ResultPanel
                            result={result}
                            copyLabel={copyLabel}
                            onCopy={copyRegex}
                            onShare={shareResult}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
