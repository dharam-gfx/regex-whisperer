'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';

const PRODUCT_LINKS = [
    { href: '/', label: 'Whisper' },
    { href: '/visualizer', label: 'Visualizer' },
    { href: '/explain', label: 'Explain' },
    { href: '/diff', label: 'Diff' },
];

const RESOURCE_LINKS = [
    { href: '/library', label: 'Library' },
    { href: '/cheatsheet', label: 'Cheatsheet' },
    { href: '/regex/email-rfc-strict', label: 'Recipes' },
    { href: '/llms.txt', label: 'llms.txt' },
];

const GITHUB_URL = 'https://github.com/dharam-gfx/regex-whisperer';

const STATS = [
    { value: '500+', label: 'recipes' },
    { value: '6', label: 'tools' },
    { value: '11', label: 'languages' },
    { value: '$0', label: 'forever' },
];

export default function Footer() {
    const pathname = usePathname();
    return (
        <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="border-t border-darkline bg-surface2 mt-10"
        >
            <div className="max-w-300 mx-auto px-3 sm:px-4 py-8">

                {/* Stats strip */}
                <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-8 pb-6 border-b border-darkline">
                    {STATS.map( ( s ) => (
                        <div key={s.label} className="flex flex-col items-center sm:items-start">
                            <span className="text-frost font-display font-extrabold text-[20px] sm:text-[24px] leading-none">
                                {s.value}
                            </span>
                            <span className="text-[10px] uppercase tracking-widest text-mist2 font-mono mt-1">
                                {s.label}
                            </span>
                        </div>
                    ) )}
                </div>

                {/* Main grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 mb-6">

                    {/* Brand */}
                    <div className="col-span-2 flex flex-col gap-3">
                        <Link href="/" className="flex items-center gap-2 w-fit">
                            <span className="text-neon font-display font-extrabold text-[18px]">Regex</span>
                            <span className="text-frost font-display font-extrabold text-[18px]">Whisperer</span>
                        </Link>
                        <p className="text-[12px] text-mist leading-relaxed max-w-xs">
                            Describe a pattern in plain English, get the regex instantly.
                            Free, no sign-up, no limits.
                        </p>
                        <span className="text-[10px] text-mist2 uppercase tracking-widest font-mono">
                            Powered by Google Gemini
                        </span>
                    </div>

                    {/* Product */}
                    <div className="flex flex-col gap-2">
                        <span className="text-[10px] uppercase tracking-widest text-mist font-mono mb-1">Product</span>
                        {PRODUCT_LINKS.map( ( l ) => (
                            <Link
                                key={l.href}
                                href={l.href}
                                className={
                                    'text-[12.5px] transition-colors font-mono w-fit ' +
                                    ( pathname === l.href
                                        ? 'text-neon font-bold'
                                        : 'text-mist hover:text-neon' )
                                }
                            >
                                {pathname === l.href && (
                                    <span className="mr-1 text-neon">&rsaquo;</span>
                                )}
                                {l.label}
                            </Link>
                        ) )}
                    </div>

                    {/* Resources */}
                    <div className="flex flex-col gap-2">
                        <span className="text-[10px] uppercase tracking-widest text-mist font-mono mb-1">Resources</span>
                        {RESOURCE_LINKS.map( ( l ) => (
                            <Link
                                key={l.href}
                                href={l.href}
                                className={
                                    'text-[12.5px] transition-colors font-mono w-fit ' +
                                    ( pathname === l.href
                                        ? 'text-neon font-bold'
                                        : 'text-mist hover:text-neon' )
                                }
                            >
                                {pathname === l.href && (
                                    <span className="mr-1 text-neon">&rsaquo;</span>
                                )}
                                {l.label}
                            </Link>
                        ) )}
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-darkline pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-mist2 font-mono text-center sm:text-left">
                        © {new Date().getFullYear()} Regex Whisperer — open for learning, free forever.
                    </p>
                    <div className="flex items-center gap-4">
                        <a
                            href={GITHUB_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-mist2 hover:text-neon transition-colors"
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.745 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                            </svg>
                            GitHub
                        </a>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-mist2">
                            <motion.span
                                className="w-1.5 h-1.5 rounded-full bg-mint"
                                animate={{ opacity: [1, 0.3, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            />
                            regex made simple
                        </span>
                    </div>
                </div>
            </div>
        </motion.footer>
    );
}
