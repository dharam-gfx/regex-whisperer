import library from '@/lib/regex-library.json';
import type { RegexLibraryEntry } from '@/lib/types';

const ENTRIES = library as RegexLibraryEntry[];

export const dynamic = 'force-static';

export function GET() {
    const lines: string[] = [];
    lines.push('# Regex Whisperer');
    lines.push('');
    lines.push('> AI-powered regex generator, tester and visualizer. Convert plain English to regex patterns, test against live input, see the match unfold step-by-step, and copy ready-to-paste code in 11 languages.');
    lines.push('');
    lines.push('Regex Whisperer is a free web tool that helps developers build and understand regular expressions. The site exposes:');
    lines.push('');
    lines.push('- An AI generator that converts natural-language descriptions into regex.');
    lines.push('- A visualizer that animates how a pattern walks through input text.');
    lines.push('- A library of common, copy-ready regexes with examples in JavaScript, TypeScript, Python, Java, C#, C++, C, Go, Ruby, Kotlin and Swift.');
    lines.push('- A cheatsheet covering every metacharacter, quantifier, group, lookaround and flag.');
    lines.push('- Built-in ReDoS (catastrophic-backtracking) detection.');
    lines.push('');

    lines.push('## Core pages');
    lines.push('');
    lines.push('- [Homepage — generate regex from text](https://regex-whisperer.vercel.app/): Describe a pattern in plain English, get a working regex with explanations.');
    lines.push('- [Visualizer](https://regex-whisperer.vercel.app/visualizer): Type a pattern, watch it match a sample input character-by-character. Includes test cases, replace mode, share links.');
    lines.push('- [Library](https://regex-whisperer.vercel.app/library): Browse curated regex recipes by category.');
    lines.push('- [Cheatsheet](https://regex-whisperer.vercel.app/cheatsheet): Reference for every regex token and flag with copyable examples.');
    lines.push('');

    // Group entries by category
    const byCategory: Record<string, RegexLibraryEntry[]> = {};
    for (const entry of ENTRIES) {
        if (!byCategory[entry.category]) byCategory[entry.category] = [];
        byCategory[entry.category].push(entry);
    }

    lines.push('## Regex recipes');
    lines.push('');
    for (const [category, entries] of Object.entries(byCategory)) {
        lines.push(`### ${category}`);
        lines.push('');
        for (const e of entries) {
            lines.push(`- [${e.name}](https://regex-whisperer.vercel.app/regex/${e.id}): ${e.description}`);
        }
        lines.push('');
    }

    return new Response(lines.join('\n'), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
}
