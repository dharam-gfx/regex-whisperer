'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface HelpTooltipProps {
    title: string;
    children: React.ReactNode;
}

export default function HelpTooltip({ title, children }: Readonly<HelpTooltipProps>) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setOpen(true)}
                className="ml-auto w-4.5 h-4.5 rounded-full border border-mist/40 text-mist hover:text-neon hover:border-neon/50 text-[10px] font-bold font-mono flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={`Help: ${title}`}
                title={`How ${title} works`}
            >
                ?
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        key="help-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="fixed inset-0 z-9999 flex items-center justify-center p-4"
                        style={{ backgroundColor: 'rgba(5,8,18,0.75)', backdropFilter: 'blur(6px)' }}
                        onClick={() => setOpen(false)}
                    >
                        <motion.div
                            key="help-modal"
                            initial={{ opacity: 0, scale: 0.88, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.88, y: 16 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                            className="bg-surface border border-darkline rounded-2xl max-w-lg w-full shadow-[0_0_60px_rgba(0,229,255,0.08)] overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal header */}
                            <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-darkline bg-surface2">
                                <div className="w-2 h-2 rounded-full bg-neon shadow-[0_0_8px_rgba(0,255,157,0.6)]" />
                                <div className="w-2 h-2 rounded-full bg-mist2" />
                                <div className="w-2 h-2 rounded-full bg-mist2" />
                                <span className="text-[11px] text-mist tracking-widest uppercase font-mono ml-0.5">
                                    {title} — how it works
                                </span>
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setOpen(false)}
                                    className="ml-auto text-mist hover:text-coral text-[14px] font-bold cursor-pointer transition-colors"
                                    aria-label="Close"
                                >
                                    ✕
                                </motion.button>
                            </div>

                            {/* Modal body */}
                            <div className="p-5 text-[12px] font-mono text-frost leading-relaxed max-h-[75vh] overflow-y-auto">
                                {children}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
