'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Shortcut {
    keys: string[];
    desc: string;
}

const SHORTCUTS: Shortcut[] = [
    { keys: ['/'],          desc: 'Focus prompt / regex input' },
    { keys: ['Ctrl', '↵'],  desc: 'Generate or apply' },
    { keys: ['←', '→'],     desc: 'Step through matches (visualizer)' },
    { keys: ['?'],          desc: 'Show this help' },
    { keys: ['Esc'],        desc: 'Close overlays' },
];

/**
 * Global keyboard shortcut handler + help overlay.
 * - `/`  -> focus the first input/textarea with [data-shortcut-target="prompt"]
 * - `?`  -> toggle help overlay
 * - `Esc`-> close help overlay
 *
 * Arrow keys for match-stepping are handled inside the visualizer component itself,
 * since they need access to local state.
 */
export default function KeyboardShortcuts() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        function isTypingTarget(t: EventTarget | null): boolean {
            if (!(t instanceof HTMLElement)) return false;
            const tag = t.tagName;
            return tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable;
        }

        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                setOpen(false);
                return;
            }
            if (e.key === '?' && !isTypingTarget(e.target)) {
                e.preventDefault();
                setOpen((v) => !v);
                return;
            }
            if (e.key === '/' && !isTypingTarget(e.target)) {
                const target = document.querySelector<HTMLElement>('[data-shortcut-target="prompt"]');
                if (target) {
                    e.preventDefault();
                    target.focus();
                    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
                        target.select();
                    }
                }
            }
        }

        globalThis.addEventListener('keydown', onKey);
        return () => globalThis.removeEventListener('keydown', onKey);
    }, []);

    return (
        <>
            {/* Floating ? button */}
            <button
                onClick={() => setOpen((v) => !v)}
                aria-label="Show keyboard shortcuts"
                className="fixed bottom-4 right-4 z-40 w-9 h-9 rounded-full bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 font-mono text-sm flex items-center justify-center cursor-pointer transition-colors"
                type="button"
            >
                ?
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        key="kbd-backdrop"
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setOpen(false)}
                    >
                        <motion.div
                            className="bg-surface border border-darkline2 rounded-2xl p-6 max-w-md w-full"
                            initial={{ scale: 0.96, y: 8, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-frost font-mono text-sm uppercase tracking-wider">Keyboard shortcuts</h3>
                                <button
                                    onClick={() => setOpen(false)}
                                    className="text-mist hover:text-frost text-lg leading-none cursor-pointer"
                                    aria-label="Close"
                                    type="button"
                                >×</button>
                            </div>
                            <ul className="flex flex-col gap-2.5">
                                {SHORTCUTS.map((s) => (
                                    <li key={s.desc} className="flex items-center justify-between gap-3">
                                        <span className="text-mist text-[13px]">{s.desc}</span>
                                        <span className="flex gap-1">
                                            {s.keys.map((k) => (
                                                <kbd
                                                    key={`${s.desc}-${k}`}
                                                    className="px-2 py-0.5 rounded bg-surface2 border border-darkline2 text-frost font-mono text-[11px]"
                                                >{k}</kbd>
                                            ))}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
