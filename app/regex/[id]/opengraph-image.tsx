import { ImageResponse } from 'next/og';
import library from '@/lib/regex-library.json';
import type { RegexLibraryEntry } from '@/lib/types';

export const runtime = 'edge';
export const alt = 'Regex pattern preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ENTRIES = library as RegexLibraryEntry[];

export default async function OG({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const entry = ENTRIES.find((e) => e.id === id);
    const name = entry?.name ?? 'Regex';
    const pattern = entry?.pattern ?? '';
    const flags = entry?.flags ?? '';
    const description = entry?.description ?? 'AI-powered regex generator and visualizer';

    // Truncate pattern for visual safety
    const display = pattern.length > 80 ? pattern.slice(0, 77) + '…' : pattern;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    background: 'linear-gradient(135deg, #080c10 0%, #0e1318 60%, #141b22 100%)',
                    padding: '60px',
                    color: '#e9f4ff',
                    fontFamily: 'monospace',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                        style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: '#00e5ff',
                            boxShadow: '0 0 24px #00e5ff',
                        }}
                    />
                    <div style={{ fontSize: 22, color: '#9aa9bd', letterSpacing: 4, textTransform: 'uppercase' }}>
                        Regex Whisperer
                    </div>
                </div>

                <div style={{ display: 'flex', fontSize: 56, fontWeight: 800, marginTop: 30, color: '#e9f4ff', lineHeight: 1.1 }}>
                    {name}
                </div>

                <div
                    style={{
                        display: 'flex',
                        marginTop: 38,
                        padding: '28px 30px',
                        background: '#0e1318',
                        border: '1px solid #1d2630',
                        borderRadius: 18,
                        fontSize: 32,
                        color: '#e9f4ff',
                        wordBreak: 'break-all',
                        maxWidth: '100%',
                    }}
                >
                    <span style={{ color: '#9aa9bd', marginRight: 6 }}>/</span>
                    <span>{display}</span>
                    <span style={{ color: '#9aa9bd', marginLeft: 6 }}>/</span>
                    <span style={{ color: '#a5b4fc', marginLeft: 4 }}>{flags}</span>
                </div>

                <div style={{ display: 'flex', marginTop: 28, fontSize: 24, color: '#9aa9bd', maxWidth: 1080, lineHeight: 1.4 }}>
                    {description}
                </div>

                <div style={{ display: 'flex', flex: 1 }} />

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 20,
                        color: '#9aa9bd',
                    }}
                >
                    <div>regex-whisperer.vercel.app/regex/{id}</div>
                    <div style={{ color: '#00ff9d' }}>● live tester · 11 languages · ReDoS warnings</div>
                </div>
            </div>
        ),
        { ...size },
    );
}
