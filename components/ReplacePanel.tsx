'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import Panel from './Panel';
import HelpTooltip from './HelpTooltip';

interface ReplacePanelProps {
    pattern: string;
    flags: string;
    input: string;
}

/**
 * Live `String.prototype.replace` preview.
 * Supports $1, $2, $<name> backrefs (native JS replace semantics).
 */
export default function ReplacePanel({ pattern, flags, input }: Readonly<ReplacePanelProps>) {
    const [replacement, setReplacement] = useState('[$&]');
    const [copied, setCopied] = useState(false);

    const { output, error, count } = useMemo(() => {
        if (!pattern || !input) return { output: input, error: '', count: 0 };
        try {
            const gFlags = flags.includes('g') ? flags : flags + 'g';
            // Count first (separate regex because matchAll consumes lastIndex on the same instance)
            const matches = input.match(new RegExp(pattern, gFlags));
            const n = matches?.length ?? 0;
            // Native replaceAll handles $&, $1..$9, $<name>, $$, $`, $' for free
            const result = input.replaceAll(new RegExp(pattern, gFlags), replacement);
            return { output: result, error: '', count: n };
        } catch (e) {
            return { output: '', error: e instanceof Error ? e.message : 'Replace failed', count: 0 };
        }
    }, [pattern, flags, input, replacement]);

    function copyOutput() {
        if (!output) return;
        navigator.clipboard.writeText(output).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1300);
        });
    }

    return (
        <Panel title="Replace" accentDotColor="#fcd34d" delay={0.18} help={
            <HelpTooltip title="Replace">
                <p className="text-amethyst mb-3">Live <code className="text-neon">String.replaceAll()</code> preview — enter a replacement template and see the result instantly.</p>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Special sequences</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['$&', 'the whole matched text'],
                        ['$1 $2 …', 'captured group 1, 2, …'],
                        ['$<name>', 'named capture group'],
                        ['$$', 'literal $ sign'],
                        ["$`", 'text before the match'],
                        ["$'", 'text after the match'],
                    ].map(([k,v])=>(
                        <div key={k} className="flex gap-2">
                            <code className="text-amber-200 w-16 shrink-0">{k}</code>
                            <span className="text-mist">{v}</span>
                        </div>
                    ))}
                </div>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
                <div className="flex flex-col gap-1 text-[11px]">
                    <div className="flex gap-2"><span className="text-frost w-24 shrink-0">Pattern</span><code className="text-coral">(\w+)@(\w+\.\w+)</code></div>
                    <div className="flex gap-2"><span className="text-frost w-24 shrink-0">Input</span><code className="text-neon">user@example.com</code></div>
                    <div className="flex gap-2"><span className="text-frost w-24 shrink-0">Replace with</span><code className="text-amber-200">$2/$1</code></div>
                    <div className="flex gap-2"><span className="text-frost w-24 shrink-0">Output</span><code className="text-mint">example.com/user</code></div>
                </div>
                <p className="text-mist text-[10px] mt-3">Tip: click the quick-insert pills (<code className="text-amber-200">$&amp;</code> <code className="text-amber-200">$1</code> …) below the field to append them.</p>
            </HelpTooltip>
        }>
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase tracking-wider text-mist font-mono shrink-0">replace with:</span>
                    <input
                        value={replacement}
                        onChange={(e) => setReplacement(e.target.value)}
                        placeholder="e.g. [$&]   $1-$2   <b>$&</b>"
                        className="flex-1 min-w-50 bg-surface2 border border-darkline2 rounded-lg px-3 py-1.5 text-frost font-mono text-[12px] outline-none focus:border-amber-300 placeholder:text-mist"
                    />
                    <span className="text-[10px] text-mist font-mono">
                        {count} replacement{count === 1 ? '' : 's'}
                    </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
                    <span className="text-mist uppercase tracking-wider">tip:</span>
                    {[
                        ['$&', 'whole match'],
                        ['$1', 'group 1'],
                        ['$<name>', 'named group'],
                        ['$$', 'literal $'],
                    ].map(([code, desc]) => (
                        <button
                            key={code}
                            type="button"
                            onClick={() => setReplacement((r) => r + code)}
                            className="text-amber-200 bg-amber-200/10 border border-amber-200/30 px-1.5 py-0.5 rounded hover:bg-amber-200/20 cursor-pointer transition-colors"
                            title={`Insert ${code} (${desc})`}
                        >
                            {code}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="text-coral text-[12px] font-mono">✕ {error}</div>
                )}

                <div className="relative">
                    <pre className="bg-surface2 border border-darkline2 rounded-lg p-3 font-mono text-[13px] text-mint leading-relaxed whitespace-pre-wrap break-all min-h-12 max-h-48 overflow-auto">
                        {output || <span className="text-mist">— output will appear here —</span>}
                    </pre>
                    {output && (
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={copyOutput}
                            className="absolute top-2 right-2 bg-surface border border-darkline2 text-mist hover:text-neon hover:border-neon/50 font-mono text-[10px] px-2 py-0.5 rounded transition-colors cursor-pointer"
                        >
                            {copied ? '✓ copied' : 'copy'}
                        </motion.button>
                    )}
                </div>
            </div>
        </Panel>
    );
}
