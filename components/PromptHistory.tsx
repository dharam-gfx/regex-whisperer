'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const STORAGE_KEY = 'regex-whisperer:prompt-history';
const MAX_HISTORY = 10;

interface HistoryEntry {
    id: string;
    prompt: string;
    ts: number;
}

function loadHistory(): HistoryEntry[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveHistory(items: HistoryEntry[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
        /* ignore */
    }
}

export function recordPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const existing = loadHistory().filter((e) => e.prompt !== trimmed);
    const next: HistoryEntry[] = [
        { id: Math.random().toString(36).slice(2, 9), prompt: trimmed, ts: Date.now() },
        ...existing,
    ].slice(0, MAX_HISTORY);
    saveHistory(next);
    globalThis.dispatchEvent(new CustomEvent('regex-whisperer:history-changed'));
}

interface PromptHistoryProps {
    onSelect: (prompt: string) => void;
}

export default function PromptHistory({ onSelect }: Readonly<PromptHistoryProps>) {
    const [items, setItems] = useState<HistoryEntry[]>([]);

    useEffect(() => {
        setItems(loadHistory());
        function refresh() {
            setItems(loadHistory());
        }
        globalThis.addEventListener('regex-whisperer:history-changed', refresh);
        globalThis.addEventListener('storage', refresh);
        return () => {
            globalThis.removeEventListener('regex-whisperer:history-changed', refresh);
            globalThis.removeEventListener('storage', refresh);
        };
    }, []);

    function clearHistory() {
        saveHistory([]);
        setItems([]);
    }

    function removeOne(id: string) {
        const next = items.filter((e) => e.id !== id);
        saveHistory(next);
        setItems(next);
    }

    if (items.length === 0) return null;

    return (
        <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-mist tracking-widest uppercase">Recent prompts</span>
                <button
                    type="button"
                    onClick={clearHistory}
                    className="text-[10px] text-mist hover:text-coral font-mono cursor-pointer"
                >clear</button>
            </div>
            <ul className="flex flex-col gap-1">
                <AnimatePresence initial={false}>
                    {items.map((entry) => (
                        <motion.li
                            key={entry.id}
                            layout
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            className="flex items-center gap-2 group"
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(entry.prompt)}
                                className="flex-1 text-left bg-surface2 border border-darkline2 rounded-md px-3 py-1.5 text-[12px] text-frost font-mono hover:border-neon/50 hover:text-neon transition-colors cursor-pointer truncate"
                            >
                                {entry.prompt}
                            </button>
                            <button
                                type="button"
                                onClick={() => removeOne(entry.id)}
                                aria-label="Remove from history"
                                className="text-mist hover:text-coral text-sm w-6 h-6 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                            >×</button>
                        </motion.li>
                    ))}
                </AnimatePresence>
            </ul>
        </div>
    );
}
