'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

const NAV = [
    { href: '/', label: 'Whisper' },
    { href: '/visualizer', label: 'Visualizer' },
    { href: '/explain', label: 'Explain' },
    { href: '/diff', label: 'Diff' },
    { href: '/library', label: 'Library' },
    { href: '/cheatsheet', label: 'Cheatsheet' },
];

export default function Header() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState( false );

    // Lock body scroll while open
    useEffect( () => {
        if ( typeof document === 'undefined' ) return;
        document.body.style.overflow = menuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [menuOpen] );
    return (
        <motion.header
            className="flex items-center gap-3 sm:gap-4 mb-6 min-w-0"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            {/* Pulsing logo icon */}
            <motion.div
                className="relative w-9 h-9 sm:w-11 sm:h-11 bg-surface2 border border-neon rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
                animate={{ boxShadow: ['0 0 8px rgba(0,229,255,0.2)', '0 0 20px rgba(0,229,255,0.5)', '0 0 8px rgba(0,229,255,0.2)'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.08, rotate: 5 }}
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#00e5ff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 sm:w-5 sm:h-5"
                >
                    <path d="M4 9h16M4 15h16M8 5l-4 7 4 7M16 5l4 7-4 7" />
                </svg>
            </motion.div>

            <div className="min-w-0 flex-1">
                <motion.h1
                    className="font-display text-[16px] sm:text-[20px] md:text-[24px] lg:text-[28px] font-extrabold tracking-tight text-frost leading-tight whitespace-nowrap truncate"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                >
                    Regex{' '}
                    <motion.span
                        className="text-neon"
                        animate={{ textShadow: ['0 0 0px #00e5ff', '0 0 12px #00e5ff', '0 0 0px #00e5ff'] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    >
                        Whisperer
                    </motion.span>
                </motion.h1>
                <motion.p
                    className="hidden sm:block text-[11px] text-mist tracking-[0.12em] uppercase mt-0.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                >
                    describe it in english — get the pattern
                </motion.p>
            </div>

            {/* Desktop nav (lg+) */}
            <nav className="hidden lg:flex items-center gap-1 ml-auto">
                {NAV.map( ( n ) => {
                    const active = pathname === n.href;
                    return (
                        <Link
                            key={n.href}
                            href={n.href}
                            className={
                                'relative text-[12px] font-mono px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ' +
                                ( active
                                    ? 'bg-neon/10 border-neon text-neon'
                                    : 'bg-surface2 border-darkline2 text-mist hover:text-frost hover:border-neon/40' )
                            }
                        >
                            {n.label}
                            {active && (
                                <motion.span
                                    layoutId="nav-underline"
                                    className="absolute inset-0 rounded-lg ring-1 ring-neon/40 pointer-events-none"
                                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                                />
                            )}
                        </Link>
                    );
                } )}
                <motion.div
                    className="ml-2"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.35, duration: 0.3 }}
                >
                    <ThemeToggle />
                </motion.div>
            </nav>

            {/* Mobile/tablet controls (sub-lg) */}
            <div className="flex lg:hidden items-center gap-2 shrink-0">
                <ThemeToggle />
                <button
                    type="button"
                    onClick={() => setMenuOpen( ( v ) => !v )}
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                    className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-darkline2 bg-surface2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                >
                    <span className="sr-only">Menu</span>
                    <span className="relative w-4 h-3 block">
                        <motion.span
                            className="absolute left-0 right-0 h-[1.5px] bg-current rounded-full"
                            animate={menuOpen ? { top: '50%', y: '-50%', rotate: 45 } : { top: 0, y: 0, rotate: 0 }}
                            transition={{ duration: 0.18 }}
                        />
                        <motion.span
                            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-current rounded-full"
                            animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                            transition={{ duration: 0.12 }}
                        />
                        <motion.span
                            className="absolute left-0 right-0 h-[1.5px] bg-current rounded-full"
                            animate={menuOpen ? { bottom: '50%', y: '50%', rotate: -45 } : { bottom: 0, y: 0, rotate: 0 }}
                            transition={{ duration: 0.18 }}
                        />
                    </span>
                </button>
            </div>

            {/* Mobile menu sheet */}
            <AnimatePresence>
                {menuOpen && (
                    <>
                        <motion.button
                            key="nav-backdrop"
                            type="button"
                            aria-label="Close menu"
                            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden border-0 cursor-default"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMenuOpen( false )}
                        />
                        <motion.div
                            key="nav-sheet"
                            className="fixed top-0 right-0 bottom-0 z-50 w-72 max-w-[85vw] bg-surface border-l border-darkline2 shadow-2xl flex flex-col lg:hidden"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        >
                            <div className="flex items-center justify-between px-5 py-4 border-b border-darkline2">
                                <span className="text-[11px] uppercase tracking-widest text-mist font-mono">Menu</span>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen( false )}
                                    aria-label="Close menu"
                                    className="text-mist hover:text-frost text-2xl leading-none cursor-pointer w-8 h-8 flex items-center justify-center"
                                >×</button>
                            </div>
                            <ul className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
                                {NAV.map( ( n ) => {
                                    const active = pathname === n.href;
                                    return (
                                        <li key={n.href}>
                                            <Link
                                                href={n.href}
                                                onClick={() => setMenuOpen( false )}
                                                className={
                                                    'block px-4 py-3 rounded-lg font-mono text-[14px] border transition-colors ' +
                                                    ( active
                                                        ? 'bg-neon/10 border-neon text-neon'
                                                        : 'bg-surface2 border-darkline2 text-frost hover:text-neon hover:border-neon/40' )
                                                }
                                            >
                                                {n.label}
                                            </Link>
                                        </li>
                                    );
                                } )}
                            </ul>
                            <div className="px-5 py-3 border-t border-darkline2 text-[11px] text-mist font-mono">
                                Press <kbd className="px-1.5 py-0.5 rounded bg-surface2 border border-darkline2 text-frost">?</kbd> for shortcuts
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
