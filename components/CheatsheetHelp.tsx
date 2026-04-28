'use client';

import HelpTooltip from './HelpTooltip';

export default function CheatsheetHelp() {
    return (
        <HelpTooltip title="Regex cheatsheet">
            <p className="text-amethyst mb-3">A complete reference of every regex token, quantifier, flag and construct — with copy-ready examples.</p>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Sections</p>
            <div className="flex flex-col gap-1 mb-3">
                {[
                    ['Anchors', 'position assertions — ^ $ \\b \\B'],
                    ['Character classes', '\\d \\w \\s [a-z] [^abc]'],
                    ['Quantifiers', '* + ? {n,m} and lazy variants'],
                    ['Groups & refs', '() (?:) (?<name>) \\1 \\k<name>'],
                    ['Lookarounds', '(?=) (?!) (?<=) (?<!)'],
                    ['Escapes', '\\n \\t \\xHH \\uHHHH \\p{L}'],
                    ['Flags', 'g i m s u y d'],
                ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                        <span className="text-neon shrink-0 w-28">{k}</span>
                        <span className="text-mist">{v}</span>
                    </div>
                ))}
            </div>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Visualize any example</p>
            <p className="mb-3">Click any example link in the table to open that pattern in the <span className="text-neon">Visualizer</span> — you can watch it match step-by-step.</p>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Quick reference</p>
            <div className="flex flex-col gap-1 text-[11px]">
                {[
                    ['^abc$', 'full-string match'],
                    ['a{2,4}', 'between 2 and 4 repetitions'],
                    ['(?<=\\$)\\d+', 'number after a dollar sign'],
                    ['<.*?>', 'lazy match — shortest possible'],
                ].map(([p, d]) => (
                    <div key={p} className="flex gap-2">
                        <code className="text-coral w-28 shrink-0">{p}</code>
                        <span className="text-mist">{d}</span>
                    </div>
                ))}
            </div>
        </HelpTooltip>
    );
}
