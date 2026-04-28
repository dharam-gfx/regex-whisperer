import type { Metadata } from 'next';
import Link from 'next/link';
import CheatsheetHelp from '@/components/CheatsheetHelp';

export const metadata: Metadata = {
    title: 'Regex Cheatsheet',
    description:
        'A complete, copy-ready regex cheatsheet covering anchors, character classes, quantifiers, groups, lookarounds, backreferences, Unicode and flags.',
    alternates: { canonical: '/cheatsheet' },
    openGraph: {
        title: 'Regex Cheatsheet — Every Metacharacter, Quantifier & Flag',
        description:
            'A complete, copy-ready regex cheatsheet covering anchors, character classes, quantifiers, groups, lookarounds, backreferences, Unicode and flags.',
        url: '/cheatsheet',
        type: 'article',
    },
};

interface Row {
    token: string;
    name: string;
    desc: string;
    example?: string;
}

interface Section {
    title: string;
    intro?: string;
    rows: Row[];
}

const SECTIONS: Section[] = [
    {
        title: 'Anchors',
        intro: 'Match a position, not a character.',
        rows: [
            { token: '^',  name: 'Start of string/line',     desc: 'Asserts position at the start. With the `m` flag, also matches after a newline.', example: '^Hello' },
            { token: '$',  name: 'End of string/line',       desc: 'Asserts position at the end. With `m`, also matches before a newline.',           example: 'world!$' },
            { token: '\\b', name: 'Word boundary',            desc: 'Position between a word char (\\w) and non-word char.',                          example: '\\bcat\\b' },
            { token: '\\B', name: 'Non-word boundary',        desc: 'Position not at a word boundary.',                                               example: '\\Bcat\\B' },
            { token: '\\A', name: 'Start of input',           desc: 'Start of the entire input — unaffected by `m` flag (not in JS).' },
            { token: '\\Z', name: 'End of input',             desc: 'End of the entire input (not in JS).' },
        ],
    },
    {
        title: 'Character classes',
        rows: [
            { token: '.',     name: 'Any char (except \\n)',  desc: 'With the `s` flag, also matches newlines.',                                       example: 'h.t' },
            { token: '\\d',    name: 'Digit',                  desc: 'Equivalent to [0-9].',                                                            example: '\\d{3}' },
            { token: '\\D',    name: 'Non-digit',              desc: 'Equivalent to [^0-9].' },
            { token: '\\w',    name: 'Word char',              desc: 'Equivalent to [A-Za-z0-9_].',                                                     example: '\\w+' },
            { token: '\\W',    name: 'Non-word char',          desc: 'Equivalent to [^A-Za-z0-9_].' },
            { token: '\\s',    name: 'Whitespace',             desc: 'Space, tab, newline, etc.',                                                       example: '\\s+' },
            { token: '\\S',    name: 'Non-whitespace',         desc: 'Anything except whitespace.' },
            { token: '[abc]',  name: 'Character set',          desc: 'Match any one of the listed characters.',                                         example: '[aeiou]' },
            { token: '[^abc]', name: 'Negated set',            desc: 'Match any character NOT listed.',                                                 example: '[^0-9]' },
            { token: '[a-z]',  name: 'Range',                  desc: 'Match any character in the range.',                                               example: '[A-Fa-f0-9]' },
        ],
    },
    {
        title: 'Quantifiers',
        intro: 'Control how many times the previous token matches.',
        rows: [
            { token: '*',      name: '0 or more (greedy)',    desc: 'Matches as many as possible, then backs off.',                                    example: 'a*' },
            { token: '+',      name: '1 or more (greedy)',    desc: 'At least one, prefer more.',                                                      example: '\\d+' },
            { token: '?',      name: '0 or 1 (greedy)',       desc: 'Optional. After another quantifier, makes it lazy.',                              example: 'colou?r' },
            { token: '{n}',    name: 'Exactly n',             desc: 'Match exactly n times.',                                                          example: '\\d{4}' },
            { token: '{n,}',   name: 'n or more',             desc: 'Match at least n times.',                                                         example: 'a{2,}' },
            { token: '{n,m}',  name: 'Between n and m',       desc: 'Match between n and m times (inclusive).',                                        example: '\\d{2,4}' },
            { token: '*?',     name: 'Lazy 0+',               desc: 'Match as few as possible.',                                                       example: '<.*?>' },
            { token: '+?',     name: 'Lazy 1+',               desc: 'Match as few as possible, but at least one.' },
            { token: '*+',     name: 'Possessive 0+',         desc: 'Greedy and never gives back (not in JS).' },
        ],
    },
    {
        title: 'Groups & references',
        rows: [
            { token: '(abc)',       name: 'Capturing group',     desc: 'Captures the match — accessible via $1, \\1, etc.',                            example: '(\\w+)\\s\\1' },
            { token: '(?:abc)',     name: 'Non-capturing group', desc: 'Groups without capturing — faster, no slot used.',                             example: '(?:foo|bar)' },
            { token: '(?<name>abc)',name: 'Named group',         desc: 'Capture into a named slot accessible via \\k<name>.',                          example: '(?<year>\\d{4})' },
            { token: '\\1',          name: 'Backreference',       desc: 'Refers to the Nth capture group.',                                             example: '(["\']).*?\\1' },
            { token: '\\k<name>',    name: 'Named backreference', desc: 'Refers to a named group.' },
            { token: 'a|b',         name: 'Alternation',         desc: 'Match either side. Use groups to scope.',                                      example: 'cat|dog' },
        ],
    },
    {
        title: 'Lookarounds',
        intro: 'Zero-width assertions — they check context without consuming characters.',
        rows: [
            { token: '(?=abc)',  name: 'Positive lookahead',   desc: 'Match if followed by abc.',                                                       example: '\\d+(?=px)' },
            { token: '(?!abc)',  name: 'Negative lookahead',   desc: 'Match if NOT followed by abc.',                                                   example: '\\d+(?!px)' },
            { token: '(?<=abc)', name: 'Positive lookbehind',  desc: 'Match if preceded by abc.',                                                       example: '(?<=\\$)\\d+' },
            { token: '(?<!abc)', name: 'Negative lookbehind',  desc: 'Match if NOT preceded by abc.' },
        ],
    },
    {
        title: 'Escapes & special chars',
        rows: [
            { token: '\\n',  name: 'Newline',         desc: 'Line feed character.' },
            { token: '\\t',  name: 'Tab',             desc: 'Horizontal tab.' },
            { token: '\\r',  name: 'Carriage return', desc: 'CR character.' },
            { token: '\\.',  name: 'Literal dot',     desc: 'Escapes the metacharacter — matches a real period.' },
            { token: '\\\\', name: 'Literal backslash', desc: 'Matches a single backslash.' },
            { token: '\\xHH',  name: 'Hex escape',     desc: 'Character with hex code HH.',                                                            example: '\\x41' },
            { token: '\\uHHHH',name: 'Unicode escape', desc: '4-digit Unicode codepoint.',                                                              example: '\\u00e9' },
            { token: '\\u{H}', name: 'Unicode (u flag)',desc: 'Variable-width codepoint, requires `u` flag.',                                          example: '\\u{1F600}' },
            { token: '\\p{L}', name: 'Unicode property',desc: 'Match by Unicode category, requires `u` flag.',                                         example: '\\p{Letter}+' },
        ],
    },
    {
        title: 'Flags',
        intro: 'Modify how the whole pattern behaves.',
        rows: [
            { token: 'g', name: 'Global',                desc: 'Find all matches, not just the first.' },
            { token: 'i', name: 'Case-insensitive',      desc: 'Ignore case when matching.' },
            { token: 'm', name: 'Multiline',             desc: '^ and $ match per-line, not per-input.' },
            { token: 's', name: 'Dotall',                desc: 'Allow . to match newlines.' },
            { token: 'u', name: 'Unicode',               desc: 'Treat the pattern as a sequence of Unicode codepoints.' },
            { token: 'y', name: 'Sticky',                desc: 'Match starting exactly at lastIndex (JS).' },
            { token: 'd', name: 'Indices',               desc: 'Provide match indices on the result (JS).' },
        ],
    },
];

export default function CheatsheetPage() {
    return (
        <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-16 pt-2">
            <header className="mb-8">
                <div className="flex items-start gap-3">
                    <h1 className="text-frost text-2xl sm:text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                        Regex cheatsheet
                    </h1>
                    <div className="mt-1.5">
                        <CheatsheetHelp />
                    </div>
                </div>
                <p className="text-mist mt-2 max-w-2xl text-[14px]">
                    Every metacharacter, quantifier, group construct, lookaround and flag — with copy-ready examples.
                    Open any pattern in the{' '}
                    <Link href="/visualizer" className="text-neon underline-offset-4 hover:underline">visualizer</Link>{' '}
                    to see it match step by step.
                </p>
            </header>

            <div className="flex flex-col gap-8">
                {SECTIONS.map((section) => (
                    <section key={section.title}>
                        <h2 className="text-frost text-xl font-bold tracking-tight mb-1" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                            {section.title}
                        </h2>
                        {section.intro && <p className="text-mist text-[13px] mb-3">{section.intro}</p>}
                        <div className="overflow-x-auto rounded-2xl border border-darkline2 bg-surface">
                            <table className="w-full min-w-[640px] text-[13px] font-mono">
                                <thead className="bg-surface2 text-mist text-[11px] uppercase tracking-wider">
                                    <tr>
                                        <th className="text-left px-4 py-2.5 w-32">Token</th>
                                        <th className="text-left px-4 py-2.5 w-44">Name</th>
                                        <th className="text-left px-4 py-2.5">Description</th>
                                        <th className="text-left px-4 py-2.5 w-44">Example</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {section.rows.map((row) => (
                                        <tr key={`${section.title}-${row.token}`} className="border-t border-darkline2/60">
                                            <td className="px-4 py-2.5 align-top">
                                                <code className="text-amethyst bg-surface2 rounded px-1.5 py-0.5 text-[12px] whitespace-nowrap">{row.token}</code>
                                            </td>
                                            <td className="px-4 py-2.5 align-top text-frost">{row.name}</td>
                                            <td className="px-4 py-2.5 align-top text-mist text-[12.5px] leading-relaxed">{row.desc}</td>
                                            <td className="px-4 py-2.5 align-top">
                                                {row.example && (
                                                    <Link
                                                        href={`/visualizer?p=${encodeURIComponent(row.example)}`}
                                                        className="text-neon hover:underline underline-offset-4 text-[12px] break-all"
                                                    >
                                                        <code>{row.example}</code>
                                                    </Link>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ))}
            </div>

            <div className="mt-10 p-5 rounded-2xl border border-darkline2 bg-surface">
                <h2 className="text-frost text-lg font-bold mb-2">Need a specific pattern?</h2>
                <p className="text-mist text-[13px] mb-3">
                    Browse <Link href="/library" className="text-neon hover:underline underline-offset-4">our library of common regexes</Link>,
                    {' '}or describe what you need on the{' '}
                    <Link href="/" className="text-neon hover:underline underline-offset-4">homepage</Link>{' '}
                    and our AI will build it for you.
                </p>
            </div>
        </div>
    );
}
