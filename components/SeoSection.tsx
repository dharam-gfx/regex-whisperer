'use client';

import { motion } from 'motion/react';
import FaqSection from './FaqSection';

export default function SeoSection() {
    return (
        <motion.div
            className="mt-16 pt-10 border-t border-darkline"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <h2 className="font-display text-[20px] font-bold text-frost mb-3">
                What is a Regex Generator?
            </h2>
            <p className="text-[13px] text-mist leading-[1.8] mb-3">
                A regex generator is a tool that automatically creates regular expression patterns based on
                a plain-English description. Regular expressions (regex) are powerful character sequences
                that define search patterns — used in form validation, text parsing, log analysis, and more.
                Writing them by hand requires deep syntax knowledge. A regex generator eliminates that
                barrier entirely.
            </p>

            <h2 className="font-display text-[20px] font-bold text-frost mt-9 mb-3">
                How This Tool Works
            </h2>
            <p className="text-[13px] text-mist leading-[1.8] mb-3">
                Regex Whisperer uses Google&apos;s Gemini AI to interpret your description and produce a
                precise regex pattern. It also provides a visual breakdown of every token — so you
                don&apos;t just get the answer, you understand it. Use the live tester to validate patterns
                against real input instantly.
            </p>

            <h2 className="font-display text-[20px] font-bold text-frost mt-9 mb-3">
                Common Regex Examples
            </h2>
            <ul className="flex flex-col gap-2 mb-3 list-none p-0">
                {[
                    {
                        label: 'Email address',
                        code: String.raw`/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/i`,
                    },
                    { label: 'URL (http/https)', code: String.raw`/https?:\/\/[^\s/$.?#].[^\s]*/gi` },
                    { label: 'Phone number', code: String.raw`/\+?[\d\s\-().]{7,15}/g` },
                    {
                        label: 'Hex color',
                        code: String.raw`/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/gi`,
                    },
                ].map( ( ex ) => (
                    <li key={ex.label} className="relative pl-6 text-[13px] text-mist leading-relaxed">
                        <span className="absolute left-0 text-neon">→</span>
                        <strong className="text-frost">{ex.label}:</strong>{' '}
                        <code className="font-mono text-[12px] text-mint bg-surface2 px-1.5 py-0.5 rounded">
                            {ex.code}
                        </code>
                    </li>
                ) )}
            </ul>

            <h2 className="font-display text-[20px] font-bold text-frost mt-9 mb-3">
                Benefits of Using Regex Whisperer
            </h2>
            <ul className="flex flex-col gap-2 mb-3 list-none p-0">
                {[
                    'No regex syntax memorization required',
                    'Instant pattern generation with AI accuracy',
                    'Visual token-by-token breakdown builds understanding',
                    'Live tester — validate patterns in real time',
                    'Shareable URLs — send patterns to teammates',
                    'Completely free, no sign-up needed',
                ].map( ( benefit ) => (
                    <li key={benefit} className="relative pl-6 text-[13px] text-mist leading-relaxed">
                        <span className="absolute left-0 text-neon">→</span>
                        {benefit}
                    </li>
                ) )}
            </ul>

            <FaqSection />
        </motion.div>
    );
}
