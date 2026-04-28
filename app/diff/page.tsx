import type { Metadata } from 'next';
import { Suspense } from 'react';
import RegexDiffClient from '@/components/RegexDiffClient';

export const metadata: Metadata = {
    title: 'Regex Diff',
    description:
        'Paste two regex patterns and see exactly which one catches more matches, which strings differ, and which edge cases each one misses.',
    alternates: { canonical: '/diff' },
    openGraph: {
        title: 'Regex Diff — Compare Two Regex Patterns Side-by-Side',
        description:
            'Paste two regex patterns and see exactly which one catches more matches, which strings differ, and which edge cases each one misses.',
        url: '/diff',
        type: 'website',
    },
};

export default function DiffPage() {
    return (
        <Suspense fallback={null}>
            <RegexDiffClient />
        </Suspense>
    );
}
