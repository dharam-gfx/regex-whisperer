'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Panel from './Panel';
import library from '@/lib/regex-library.json';
import type { RegexLibraryEntry, RegexLang } from '@/lib/types';
import { highlight } from '@/lib/highlight';
import ColoredRegex from './ColoredRegex';
import HelpTooltip from './HelpTooltip';

const ENTRIES = library as RegexLibraryEntry[];

const PAGE_SIZE = 10;

const CATEGORIES = ['All', ...Array.from(new Set(ENTRIES.map((e) => e.category)))];

const LANGS: { id: RegexLang; label: string }[] = [
    { id: 'js', label: 'JavaScript' },
    { id: 'ts', label: 'TypeScript' },
    { id: 'python', label: 'Python' },
    { id: 'java', label: 'Java' },
    { id: 'csharp', label: 'C#' },
    { id: 'cpp', label: 'C++' },
    { id: 'c', label: 'C' },
    { id: 'go', label: 'Go' },
    { id: 'ruby', label: 'Ruby' },
    { id: 'kotlin', label: 'Kotlin' },
    { id: 'swift', label: 'Swift' },
];

export default function RegexLibrary() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<string>('All');
    const [lang, setLang] = useState<RegexLang>('js');
    const [openId, setOpenId] = useState<string | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const [visible, setVisible] = useState(PAGE_SIZE);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return ENTRIES.filter((e) => {
            if (category !== 'All' && e.category !== category) return false;
            if (!q) return true;
            const hay = [
                e.name,
                e.category,
                e.description,
                e.useCase,
                e.pattern,
                ...(e.tags ?? []),
            ]
                .join(' ')
                .toLowerCase();
            return hay.includes(q);
        });
    }, [query, category]);

    const shown = filtered.slice(0, visible);
    const hasMore = visible < filtered.length;

    function updateQuery(v: string) {
        setQuery(v);
        setVisible(PAGE_SIZE);
    }

    function updateCategory(c: string) {
        setCategory(c);
        setVisible(PAGE_SIZE);
    }

    function copyText(text: string, id: string) {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(id);
            setTimeout(() => setCopied((c) => (c === id ? null : c)), 1300);
        });
    }

    return (
        <Panel title="Regex library" accentDotColor="#7c6af7" delay={0.2} help={
            <HelpTooltip title="Regex library">
                <p className="text-amethyst mb-3">A searchable collection of production-ready regex patterns with copy-ready code snippets in 11 languages.</p>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Filtering</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['Search box', 'matches pattern name, description, use-case and tags'],
                        ['Category', 'filter by domain — email, URL, date, phone, etc.'],
                        ['Language', 'switch the code snippet to JS, TS, Python, Java, C#, Go and more'],
                    ].map(([k,v])=>(
                        <div key={k} className="flex flex-col gap-0.5">
                            <span className="text-neon">{k}</span>
                            <span className="text-mist">{v}</span>
                        </div>
                    ))}
                </div>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Using a pattern</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['Expand', 'click a card to reveal the full code snippet and description'],
                        ['Copy pattern', 'copies just the regex string'],
                        ['Copy code', 'copies the full snippet for the selected language'],
                        ['Open in Visualizer', 'launches the visualizer pre-loaded with the pattern'],
                    ].map(([k,v])=>(
                        <div key={k} className="flex gap-2">
                            <span className="text-neon shrink-0 w-28">{k}</span>
                            <span className="text-mist">{v}</span>
                        </div>
                    ))}
                </div>
                <p className="text-mist text-[10px]">The library contains <span className="text-amethyst">196 patterns</span>. Use the Load more button at the bottom to page through results.</p>
            </HelpTooltip>
        }>
            {/* Two-column layout: sticky filters left, scrollable cards right */}
            <div className="flex flex-col md:flex-row gap-4 min-h-0">

                {/* ── LEFT: filters ── */}
                <div className="w-full md:w-80 md:shrink-0 flex flex-col gap-3 md:self-start md:sticky md:top-4">
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mist text-[14px] pointer-events-none">⌕</span>
                        <input
                            value={query}
                            onChange={(e) => updateQuery(e.target.value)}
                            placeholder="Search patterns…"
                            className="w-full bg-surface2 border border-darkline2 rounded-lg pl-8 pr-3 py-2 text-frost font-mono text-[12px] outline-none transition-colors focus:border-amethyst placeholder:text-mist"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-mist font-mono">Category</span>
                        <div className="flex flex-wrap gap-1">
                            {CATEGORIES.map((c) => (
                                <motion.button
                                    key={c}
                                    onClick={() => updateCategory(c)}
                                    whileTap={{ scale: 0.95 }}
                                    className={
                                        'text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors cursor-pointer ' +
                                        (category === c
                                            ? 'bg-neon/15 border-neon text-neon'
                                            : 'bg-surface2 border-darkline2 text-mist hover:text-frost hover:border-neon/50')
                                    }
                                >
                                    {c}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-mist font-mono">
                            Language <span className="text-amethyst normal-case">— code preview</span>
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {LANGS.map((l) => (
                                <motion.button
                                    key={l.id}
                                    onClick={() => setLang(l.id)}
                                    whileTap={{ scale: 0.95 }}
                                    className={
                                        'text-[10px] font-mono px-2 py-0.5 rounded-md border transition-colors cursor-pointer ' +
                                        (lang === l.id
                                            ? 'bg-amethyst/15 border-amethyst text-amethyst'
                                            : 'bg-surface2 border-darkline2 text-mist hover:text-frost hover:border-amethyst/50')
                                    }
                                >
                                    {l.label}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <span className="text-[10px] text-mist font-mono">
                        {shown.length} / {filtered.length} shown
                        {filtered.length !== ENTRIES.length && (
                            <span className="text-mist/60"> of {ENTRIES.length}</span>
                        )}
                    </span>
                </div>

                {/* ── RIGHT: card grid ── */}
                <div className="flex-1 min-w-0 flex flex-col gap-3 md:max-h-[calc(100vh-220px)] md:overflow-y-auto md:pr-1">
                    <AnimatePresence initial={false}>
                        <div className="grid grid-cols-1 gap-2">
                            {shown.map((entry) => {
                                const isOpen = openId === entry.id;
                                const fullRegex = '/' + entry.pattern + '/' + (entry.flags ?? '');
                                const sample = entry.examples[lang] ?? '// Not provided for this language';

                                return (
                                    <motion.div
                                        key={entry.id}
                                        layout
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.2 }}
                                        className="bg-surface2 border border-darkline2 rounded-xl overflow-hidden self-start"
                                    >
                                        <button
                                            onClick={() => setOpenId(isOpen ? null : entry.id)}
                                            className="w-full text-left px-3 py-2.5 flex items-start justify-between gap-2 hover:bg-darkline/40 transition-colors cursor-pointer"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-frost text-[12px] font-semibold">{entry.name}</span>
                                                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-amethyst/10 text-amethyst border border-amethyst/20">
                                                        {entry.category}
                                                    </span>
                                                </div>
                                                <ColoredRegex value={fullRegex} className="mt-0.5 font-mono text-[11px] truncate block" />
                                            </div>
                                            <motion.span
                                                animate={{ rotate: isOpen ? 90 : 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="text-mist text-[18px] mt-0.5 shrink-0"
                                            >
                                                ▸
                                            </motion.span>
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div
                                                    key="body"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.25 }}
                                                    className="overflow-hidden border-t border-darkline2"
                                                >
                                                    <div className="p-3 flex flex-col gap-2.5">
                                                        <p className="text-[11px] text-frost leading-relaxed">{entry.description}</p>
                                                        <p className="text-[10px] text-mist leading-relaxed">
                                                            <span className="text-amethyst font-semibold">Use case:</span>{' '}
                                                            {entry.useCase}
                                                        </p>

                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[9px] uppercase tracking-wider text-mist">Pattern</span>
                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() => copyText(fullRegex, entry.id + ':re')}
                                                                className="text-[9px] font-mono px-2 py-0.5 rounded border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                                                            >
                                                                {copied === entry.id + ':re' ? 'copied!' : 'copy'}
                                                            </motion.button>
                                                        </div>
                                                        <pre
                                                            className="code-preview rounded-md p-2 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap break-all"
                                                            dangerouslySetInnerHTML={{ __html: highlight(fullRegex, lang) }}
                                                        />

                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[9px] uppercase tracking-wider text-mist">
                                                                {LANGS.find((l) => l.id === lang)?.label} example
                                                            </span>
                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() => copyText(sample, entry.id + ':code')}
                                                                className="text-[9px] font-mono px-2 py-0.5 rounded border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                                                            >
                                                                {copied === entry.id + ':code' ? 'copied!' : 'copy'}
                                                            </motion.button>
                                                        </div>
                                                        <pre
                                                            className="code-preview rounded-md p-2 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap"
                                                            dangerouslySetInnerHTML={{ __html: highlight(sample, lang) }}
                                                        />

                                                        {entry.tags?.length ? (
                                                            <div className="flex flex-wrap gap-1">
                                                                {entry.tags.map((t) => (
                                                                    <span key={t} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-darkline text-mist">
                                                                        #{t}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </AnimatePresence>

                    {filtered.length === 0 && (
                        <div className="text-[12px] text-mist text-center py-6 font-mono">
                            No patterns match &ldquo;{query}&rdquo;
                        </div>
                    )}

                    {hasMore && (
                        <motion.button
                            onClick={() => setVisible((v) => v + PAGE_SIZE)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="self-center bg-amethyst/10 border border-amethyst/40 text-amethyst rounded-full px-5 py-1.5 text-[11px] font-mono hover:bg-amethyst/20 transition-colors cursor-pointer"
                        >
                            Show {Math.min(PAGE_SIZE, filtered.length - visible)} more
                            <span className="text-mist ml-2">({filtered.length - visible} left)</span>
                        </motion.button>
                    )}
                </div>
            </div>
        </Panel>
    );
}
