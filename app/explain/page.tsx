import type { Metadata } from 'next';
import { Suspense } from 'react';
import RegexExplainerClient from '@/components/RegexExplainerClient';

export const metadata: Metadata = {
    title: 'Explain My Regex',
    description:
        'Paste any regex pattern and get a plain-English explanation, token-by-token breakdown, and live tester. Free AI-powered regex decoder.',
    alternates: { canonical: '/explain' },
    openGraph: {
        title: 'Explain My Regex — Decode Any Regular Expression with AI',
        description:
            'Paste any regex pattern and get a plain-English explanation, token-by-token breakdown, and live tester.',
        url: '/explain',
        type: 'website',
    },
};

export default function ExplainPage() {
    return (
        <Suspense fallback={null}>
            <RegexExplainerClient />
        </Suspense>
    );
}
