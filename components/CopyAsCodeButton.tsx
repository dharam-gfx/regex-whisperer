'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CopyAsCodeButtonProps {
    pattern: string;
    flags?: string;
}

interface Lang {
    id: string;
    label: string;
    render: (pattern: string, flags: string) => string;
}

// Escape a regex pattern for embedding inside a quoted string literal.
function escapeForString(p: string, quote: '"' | "'" | '`'): string {
    return p
        .replaceAll('\\', '\\\\')
        .replaceAll(quote, '\\' + quote);
}

const SLASH_ESCAPE = String.raw`\/`;
const SHELL_QUOTE_ESCAPE = String.raw`'\''`;

const LANGS: Lang[] = [
    {
        id: 'js',
        label: 'JavaScript',
        render: (p, f) => `const re = /${p}/${f};`,
    },
    {
        id: 'ts',
        label: 'TypeScript',
        render: (p, f) => `const re: RegExp = /${p}/${f};`,
    },
    {
        id: 'py',
        label: 'Python',
        render: (p, f) => {
            const flagMap: Record<string, string> = { i: 're.IGNORECASE', m: 're.MULTILINE', s: 're.DOTALL', x: 're.VERBOSE' };
            const fs = [...f].map((c) => flagMap[c]).filter(Boolean).join(' | ');
            return `import re\npattern = re.compile(r"${escapeForString(p, '"')}"${fs ? ', ' + fs : ''})`;
        },
    },
    {
        id: 'java',
        label: 'Java',
        render: (p, f) => {
            const flagMap: Record<string, string> = { i: 'Pattern.CASE_INSENSITIVE', m: 'Pattern.MULTILINE', s: 'Pattern.DOTALL', x: 'Pattern.COMMENTS' };
            const fs = [...f].map((c) => flagMap[c]).filter(Boolean).join(' | ');
            return `Pattern p = Pattern.compile("${escapeForString(p, '"')}"${fs ? ', ' + fs : ''});`;
        },
    },
    {
        id: 'go',
        label: 'Go',
        render: (p, f) => {
            const prefix = f.includes('i') ? '(?i)' : '';
            return `re := regexp.MustCompile(\`${prefix}${p}\`)`;
        },
    },
    {
        id: 'rust',
        label: 'Rust',
        render: (p, f) => {
            const prefix = f.includes('i') ? '(?i)' : '';
            return `let re = Regex::new(r"${escapeForString(prefix + p, '"')}").unwrap();`;
        },
    },
    {
        id: 'php',
        label: 'PHP',
        render: (p, f) => `$re = '/${p.replaceAll('/', SLASH_ESCAPE)}/${f}';`,
    },
    {
        id: 'rb',
        label: 'Ruby',
        render: (p, f) => `re = /${p}/${f}`,
    },
    {
        id: 'cs',
        label: 'C#',
        render: (p, f) => {
            const flagMap: Record<string, string> = { i: 'RegexOptions.IgnoreCase', m: 'RegexOptions.Multiline', s: 'RegexOptions.Singleline', x: 'RegexOptions.IgnorePatternWhitespace' };
            const fs = [...f].map((c) => flagMap[c]).filter(Boolean).join(' | ');
            return `var re = new Regex(@"${p.replaceAll('"', '""')}"${fs ? ', ' + fs : ''});`;
        },
    },
    {
        id: 'sed',
        label: 'sed',
        render: (p) => `sed -E 's/${p.replaceAll('/', SLASH_ESCAPE)}/REPLACEMENT/g'`,
    },
    {
        id: 'grep',
        label: 'grep',
        render: (p, f) => `grep -E${f.includes('i') ? 'i' : ''} '${p.replaceAll("'", SHELL_QUOTE_ESCAPE)}'`,
    },
];

export default function CopyAsCodeButton({ pattern, flags = '' }: Readonly<CopyAsCodeButtonProps>) {
    const [open, setOpen] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    function copy(lang: Lang) {
        const code = lang.render(pattern, flags);
        navigator.clipboard.writeText(code).then(() => {
            setCopiedId(lang.id);
            setTimeout(() => setCopiedId(null), 1200);
        });
    }

    return (
        <div className="relative inline-block">
            <button
                onClick={() => setOpen((v) => !v)}
                aria-label="Copy as code"
                aria-expanded={open}
                className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                type="button"
            >
                {'</> copy as code'}
            </button>

            <AnimatePresence>
                {open && (
                    <>
                        <button
                            type="button"
                            aria-label="Close menu"
                            className="fixed inset-0 z-40 bg-transparent border-0 cursor-default"
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            className="absolute right-0 top-full mt-1 z-50 bg-surface border border-darkline2 rounded-lg shadow-xl p-1.5 min-w-44 max-h-80 overflow-auto"
                            initial={{ opacity: 0, y: -4, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.14 }}
                        >
                            {LANGS.map((lang) => (
                                <button
                                    key={lang.id}
                                    onClick={() => copy(lang)}
                                    className="w-full text-left px-2.5 py-1.5 rounded text-[12px] font-mono text-frost hover:bg-surface2 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                                    type="button"
                                >
                                    <span>{lang.label}</span>
                                    {copiedId === lang.id && <span className="text-mint text-[10px]">✓</span>}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
