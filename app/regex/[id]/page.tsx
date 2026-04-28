import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import library from '@/lib/regex-library.json';
import type { RegexLibraryEntry, RegexLang } from '@/lib/types';

const ENTRIES = library as RegexLibraryEntry[];

const LANG_LABELS: Record<RegexLang, string> = {
    js:      'JavaScript',
    ts:      'TypeScript',
    python:  'Python',
    java:    'Java',
    csharp:  'C#',
    cpp:     'C++',
    c:       'C',
    go:      'Go',
    ruby:    'Ruby',
    kotlin:  'Kotlin',
    swift:   'Swift',
};

const LANG_HIGHLIGHT: Record<RegexLang, string> = {
    js: 'javascript', ts: 'typescript', python: 'python', java: 'java',
    csharp: 'csharp', cpp: 'cpp', c: 'c', go: 'go', ruby: 'ruby', kotlin: 'kotlin', swift: 'swift',
};

export function generateStaticParams() {
    return ENTRIES.map((e) => ({ id: e.id }));
}

export const dynamicParams = false;

interface PageProps {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const entry = ENTRIES.find((e) => e.id === id);
    if (!entry) return { title: 'Regex not found' };
    const title = `${entry.name} regex — pattern, examples & explanation`;
    const desc = `${entry.description} Copy-ready ${entry.name.toLowerCase()} regex with examples in JavaScript, Python, Java, Go and 7 other languages.`;
    return {
        title,
        description: desc,
        alternates: { canonical: `/regex/${entry.id}` },
        openGraph: { title, description: desc, url: `/regex/${entry.id}`, type: 'article' },
        twitter: { card: 'summary_large_image', title, description: desc },
    };
}

export default async function RegexRecipePage({ params }: PageProps) {
    const { id } = await params;
    const entry = ENTRIES.find((e) => e.id === id);
    if (!entry) notFound();

    const flags = entry.flags ?? '';
    const visualizerHref = `/visualizer?p=${encodeURIComponent(entry.pattern)}${flags ? `&f=${encodeURIComponent(flags)}` : ''}`;

    const langs = (Object.keys(entry.examples) as RegexLang[]).filter((k) => entry.examples[k]);

    const breadcrumbsLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Library', item: 'https://regex-whisperer.vercel.app/library' },
            { '@type': 'ListItem', position: 2, name: entry.name, item: `https://regex-whisperer.vercel.app/regex/${entry.id}` },
        ],
    };

    return (
        <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-16 pt-2">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsLd) }}
            />

            <nav className="text-[12px] text-mist mb-4 font-mono">
                <Link href="/library" className="hover:text-neon">Library</Link>
                <span className="mx-2 opacity-50">/</span>
                <span className="text-frost">{entry.name}</span>
            </nav>

            <header className="mb-6">
                <p className="text-[11px] uppercase tracking-widest text-mist mb-2">{entry.category}</p>
                <h1 className="text-frost text-2xl sm:text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                    {entry.name} regex
                </h1>
                <p className="text-mist mt-2 max-w-2xl text-[14px]">{entry.description}</p>
            </header>

            <section className="rounded-2xl border border-darkline2 bg-surface p-4 sm:p-5 mb-6">
                <p className="text-[10px] uppercase tracking-widest text-mist mb-2">Pattern</p>
                <pre className="text-frost font-mono text-[12px] sm:text-[15px] overflow-x-auto whitespace-pre-wrap break-all">
                    /{entry.pattern}/{flags}
                </pre>
                <div className="flex flex-wrap gap-2 mt-4">
                    <Link
                        href={visualizerHref}
                        className="text-[12px] font-mono px-3 py-1.5 rounded-md bg-neon text-[#0a0f17] hover:opacity-90 transition-opacity font-bold"
                    >
                        Open in visualizer →
                    </Link>
                    {entry.tags.map((tag) => (
                        <span
                            key={tag}
                            className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface2 border border-darkline2 text-mist"
                        >#{tag}</span>
                    ))}
                </div>
            </section>

            <section className="rounded-2xl border border-darkline2 bg-surface p-5 mb-6">
                <h2 className="text-frost text-lg font-bold mb-2">Use case</h2>
                <p className="text-mist text-[13.5px] leading-relaxed">{entry.useCase}</p>
            </section>

            <section className="mb-6">
                <h2 className="text-frost text-lg font-bold mb-3">Examples in {langs.length} languages</h2>
                <div className="flex flex-col gap-3">
                    {langs.map((lang) => (
                        <details
                            key={lang}
                            className="rounded-xl border border-darkline2 bg-surface group"
                            open={lang === 'js'}
                        >
                            <summary className="px-4 py-3 cursor-pointer flex items-center justify-between text-frost font-mono text-[13px]">
                                <span>{LANG_LABELS[lang]}</span>
                                <span className="text-mist text-[11px] group-open:rotate-180 transition-transform">▾</span>
                            </summary>
                            <pre className={`language-${LANG_HIGHLIGHT[lang]} px-4 pb-4 text-[12.5px] font-mono text-frost overflow-x-auto`}>
                                <code>{entry.examples[lang]}</code>
                            </pre>
                        </details>
                    ))}
                </div>
            </section>

            <section className="rounded-2xl border border-darkline2 bg-surface p-5 mb-6">
                <h2 className="text-frost text-lg font-bold mb-3">Frequently asked</h2>
                <dl className="flex flex-col gap-3 text-[13.5px]">
                    <div>
                        <dt className="text-frost font-bold mb-1">Does this {entry.name.toLowerCase()} regex work in all languages?</dt>
                        <dd className="text-mist leading-relaxed">
                            The pattern uses standard regex syntax compatible with JavaScript, Python, Java, Go, and most other modern engines.
                            Some flags map to language-specific options — see the examples above for the right invocation.
                        </dd>
                    </div>
                    <div>
                        <dt className="text-frost font-bold mb-1">How do I test this {entry.name.toLowerCase()} regex against my own input?</dt>
                        <dd className="text-mist leading-relaxed">
                            Click <Link href={visualizerHref} className="text-neon hover:underline underline-offset-4">Open in visualizer</Link> —
                            you can paste any sample text and watch the pattern match step by step.
                        </dd>
                    </div>
                    <div>
                        <dt className="text-frost font-bold mb-1">Is this regex safe from ReDoS?</dt>
                        <dd className="text-mist leading-relaxed">
                            Our visualizer includes a built-in ReDoS heuristic that flags catastrophic-backtracking risk.
                            Open the pattern there to see any warnings.
                        </dd>
                    </div>
                </dl>
            </section>

            <div className="rounded-2xl border border-darkline2 bg-surface p-5">
                <h2 className="text-frost text-lg font-bold mb-2">Related</h2>
                <ul className="flex flex-wrap gap-2">
                    {ENTRIES
                        .filter((e) => e.id !== entry.id && e.category === entry.category)
                        .slice(0, 8)
                        .map((e) => (
                            <li key={e.id}>
                                <Link
                                    href={`/regex/${e.id}`}
                                    className="text-[12px] font-mono px-3 py-1.5 rounded-md bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors"
                                >{e.name}</Link>
                            </li>
                        ))}
                </ul>
            </div>
        </div>
    );
}
