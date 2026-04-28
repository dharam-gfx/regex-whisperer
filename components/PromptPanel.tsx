'use client';

import { motion } from 'motion/react';
import Panel from './Panel';
import ExamplePills from './ExamplePills';
import HelpTooltip from './HelpTooltip';

interface PromptPanelProps {
    prompt: string;
    loading: boolean;
    onPromptChange: ( value: string ) => void;
    onGenerate: () => void;
}

export default function PromptPanel( {
    prompt,
    loading,
    onPromptChange,
    onGenerate,
}: Readonly<PromptPanelProps> ) {
    return (
        <Panel title="Describe your pattern" delay={0.15} help={
            <HelpTooltip title="Describe your pattern">
                <p className="text-amethyst mb-3">Describe the text you want to match in plain English — the AI will build the regex for you.</p>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Tips for good prompts</p>
                <div className="flex flex-col gap-1 mb-3">
                    {[
                        ['Be specific', 'mention format constraints, e.g. "exactly 10 digits"'],
                        ['Name examples', 'e.g. "like 2026-04-28"'],
                        ['State anchors', 'say "start to end" if you want full-string matching'],
                        ['Mention flags', 'say "case-insensitive" if needed'],
                    ].map( ( [k, v] ) => (
                        <div key={k} className="flex flex-col gap-0.5">
                            <span className="text-neon">{k}</span>
                            <span className="text-mist">{v}</span>
                        </div>
                    ) )}
                </div>
                <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example prompts</p>
                <div className="flex flex-col gap-1">
                    {[
                        'match a valid email address',
                        'find all hex color codes like #ff0000',
                        'extract phone numbers with optional country code',
                        'validate a YYYY-MM-DD date from start to end',
                    ].map( ( p ) => (
                        <code key={p} className="text-coral text-[11px]">{p}</code>
                    ) )}
                </div>
                <p className="text-mist text-[10px] mt-3">Tip: press <kbd className="bg-surface2 border border-darkline2 px-1 rounded">Ctrl+Enter</kbd> to generate without leaving the keyboard.</p>
            </HelpTooltip>
        }>
            <motion.textarea
                data-shortcut-target="prompt"
                className="w-full bg-surface2 border border-darkline2 rounded-xl px-4 py-3.5 text-frost font-mono text-[14px] leading-relaxed resize-y min-h-20 outline-none transition-colors duration-200 focus:border-neon placeholder:text-mist"
                value={prompt}
                onChange={( e ) => onPromptChange( e.target.value )}
                placeholder={
                    'e.g. match a valid email address\ne.g. find all hex color codes like #ff0000\ne.g. extract phone numbers with country code'
                }
                rows={3}
                onKeyDown={( e ) => {
                    if ( e.key === 'Enter' && ( e.ctrlKey || e.metaKey ) ) onGenerate();
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.3 }}
            />

            <div className="flex items-center gap-2.5 mt-3">
                <motion.button
                    onClick={onGenerate}
                    disabled={loading || !prompt.trim()}
                    className="relative bg-neon text-[#0a0f17] border-none rounded-lg px-5 py-2.5 font-mono text-[13px] font-bold tracking-wide cursor-pointer overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.04, boxShadow: '0 0 20px rgba(0,229,255,0.45)' }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <motion.span
                                className="inline-block w-3 h-3 border-2 border-[#0a0f17]/40 border-t-[#0a0f17] rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                            />
                            Whispering...
                        </span>
                    ) : 'Whisper it'}
                </motion.button>
            </div>
            <p className="text-[11px] text-mist ml-auto my-2">Or try:</p>
            <ExamplePills onSelect={onPromptChange} />
        </Panel>
    );
}
