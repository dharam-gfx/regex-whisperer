'use client';

import { useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Panel from './Panel';
import ColoredRegex from './ColoredRegex';
import type { RegexResult } from '@/lib/types';

export interface SavedItem {
    id: string;
    prompt: string;
    savedAt: number;
    result: RegexResult;
}

const STORAGE_KEY = 'regex-whisperer:saved';

export function loadSaved(): SavedItem[] {
    if (globalThis.window === undefined) return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveItem(prompt: string, result: RegexResult): SavedItem[] {
    if (globalThis.window === undefined) return [];
    const list = loadSaved();
    const key = prompt.trim().toLowerCase();

    // Remove any existing entry with the same prompt — keep only the latest.
    const filtered = list.filter((i) => i.prompt.trim().toLowerCase() !== key);

    const item: SavedItem = {
        id: crypto.randomUUID(),
        prompt: prompt.trim(),
        savedAt: Date.now(),
        result,
    };
    const next = [item, ...filtered].slice(0, 100);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    globalThis.dispatchEvent(new CustomEvent('regex-saved-changed'));
    return next;
}

function removeItem(id: string): SavedItem[] {
    const next = loadSaved().filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    globalThis.dispatchEvent(new CustomEvent('regex-saved-changed'));
    return next;
}

function clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
    globalThis.dispatchEvent(new CustomEvent('regex-saved-changed'));
}

function formatTime(ts: number): string {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + 'm ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'h ago';
    return Math.floor(hrs / 24) + 'd ago';
}

// useSyncExternalStore plumbing — keeps a stable cached snapshot so React
// can compare references and avoid an infinite re-render loop.
let cachedSnapshot: SavedItem[] = [];
let cachedRaw = '';

function getSnapshot(): SavedItem[] {
    if (globalThis.window === undefined) return cachedSnapshot;
    const raw = localStorage.getItem(STORAGE_KEY) ?? '';
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedSnapshot = loadSaved();
    }
    return cachedSnapshot;
}

const EMPTY_SNAPSHOT: SavedItem[] = [];

function getServerSnapshot(): SavedItem[] {
    return EMPTY_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
    globalThis.addEventListener('regex-saved-changed', listener);
    globalThis.addEventListener('storage', listener);
    return () => {
        globalThis.removeEventListener('regex-saved-changed', listener);
        globalThis.removeEventListener('storage', listener);
    };
}

export default function SavedRegex() {
    const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const [openId, setOpenId] = useState<string | null>(null);
    const [copied, setCopied] = useState<string | null>(null);

    if (items.length === 0) return null;

    function copyText(text: string, key: string) {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(key);
            setTimeout(() => setCopied((c) => (c === key ? null : c)), 1300);
        });
    }

    return (
        <Panel title={`Saved patterns (${items.length})`} accentDotColor="#00b866" delay={0.1}>
            <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] text-mist font-mono">
                    Auto-saved on every &ldquo;Whisper it&rdquo;. Stored locally in your browser.
                </p>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        if (confirm('Clear all saved patterns?')) {
                            clearAll();
                            setOpenId(null);
                        }
                    }}
                    className="text-[10px] font-mono px-2 py-1 rounded border border-darkline2 text-mist hover:text-coral hover:border-coral/50 transition-colors cursor-pointer"
                >
                    clear all
                </motion.button>
            </div>

            <div className="flex flex-col gap-2">
                <AnimatePresence initial={false}>
                    {items.map((item) => {
                        const isOpen = openId === item.id;
                        const fullRegex =
                            '/' + item.result.regex + '/' + (item.result.flags ?? '');
                        return (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                                transition={{ duration: 0.2 }}
                                className="bg-surface2 border border-darkline2 rounded-xl overflow-hidden"
                            >
                                <div className="flex items-stretch">
                                    <button
                                        onClick={() => setOpenId(isOpen ? null : item.id)}
                                        className="flex-1 text-left px-4 py-3 hover:bg-darkline/40 transition-colors min-w-0 cursor-pointer"
                                    >
                                        <div className="flex items-center gap-2">
                                            <motion.span
                                                animate={{ rotate: isOpen ? 90 : 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="text-mist text-[18px]"
                                            >
                                                ▸
                                            </motion.span>
                                            <span className="text-frost text-[13px] font-semibold truncate">
                                                {item.prompt || '(no prompt)'}
                                            </span>
                                            <span className="text-[10px] text-mist ml-auto whitespace-nowrap">
                                                {formatTime(item.savedAt)}
                                            </span>
                                        </div>
                                        <ColoredRegex value={fullRegex} className="mt-1 ml-5 font-mono text-[12px] truncate block" />
                                    </button>
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => {
                                            removeItem(item.id);
                                            if (openId === item.id) setOpenId(null);
                                        }}
                                        title="Delete"
                                        className="px-3 text-mist hover:text-coral hover:bg-coral/5 transition-colors text-[14px] border-l border-darkline2 cursor-pointer"
                                    >
                                        ✕
                                    </motion.button>
                                </div>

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
                                            <div className="p-4 flex flex-col gap-3">
                                                {item.result.summary && (
                                                    <p className="text-[12px] text-frost leading-relaxed">
                                                        {item.result.summary}
                                                    </p>
                                                )}

                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] uppercase tracking-wider text-mist">
                                                        Pattern
                                                    </span>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => copyText(fullRegex, item.id)}
                                                        className="text-[10px] font-mono px-2 py-1 rounded border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                                                    >
                                                        {copied === item.id ? 'copied!' : 'copy'}
                                                    </motion.button>
                                                </div>
                                                <div className="bg-bg/60 border border-darkline2 rounded-lg p-3 font-mono text-[12px] overflow-x-auto whitespace-pre-wrap break-all">
                                                    <ColoredRegex value={fullRegex} />
                                                </div>

                                                {item.result.parts?.length > 0 && (
                                                    <div className="flex flex-col gap-1.5">
                                                        <span className="text-[10px] uppercase tracking-wider text-mist">
                                                            Breakdown
                                                        </span>
                                                        <ul className="flex flex-col gap-1">
                                                            {item.result.parts.map((p, i) => (
                                                                <li
                                                                    key={item.id + ':' + i}
                                                                    className="text-[11px] flex gap-2"
                                                                >
                                                                    <code className="font-mono text-mint shrink-0">
                                                                        {p.token}
                                                                    </code>
                                                                    <span className="text-mist">
                                                                        — {p.description}
                                                                    </span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </Panel>
    );
}
