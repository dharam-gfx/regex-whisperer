'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import Panel from './Panel';
import { tokenize, type RegexToken, type TokenKind } from '@/lib/tokenize';
import { detectReDoS } from '@/lib/redos';
import ReplacePanel from './ReplacePanel';
import TestCasesPanel from './TestCasesPanel';
import CopyAsCodeButton from './CopyAsCodeButton';
import HelpTooltip from './HelpTooltip';

const KIND_STYLE: Record<TokenKind, { bg: string; text: string; border: string; label: string }> = {
    anchor: { bg: 'bg-[#ff6b9d]/10', text: 'text-[#ff6b9d]', border: 'border-[#ff6b9d]/40', label: 'Anchor' },
    'group-open': { bg: 'bg-[#c084fc]/10', text: 'text-[#c084fc]', border: 'border-[#c084fc]/40', label: 'Group' },
    'group-close': { bg: 'bg-[#c084fc]/10', text: 'text-[#c084fc]', border: 'border-[#c084fc]/40', label: 'Group' },
    alternation: { bg: 'bg-[#00e5ff]/10', text: 'text-[#00e5ff]', border: 'border-[#00e5ff]/40', label: 'OR' },
    class: { bg: 'bg-[#60d8e8]/10', text: 'text-[#60d8e8]', border: 'border-[#60d8e8]/40', label: 'Class' },
    special: { bg: 'bg-[#fb923c]/10', text: 'text-[#fb923c]', border: 'border-[#fb923c]/40', label: 'Special' },
    literal: { bg: 'bg-[#86efac]/10', text: 'text-[#86efac]', border: 'border-[#86efac]/40', label: 'Literal' },
    escape: { bg: 'bg-[#fcd34d]/10', text: 'text-[#fcd34d]', border: 'border-[#fcd34d]/40', label: 'Escape' },
    quantifier: { bg: 'bg-[#fcd34d]/10', text: 'text-[#fcd34d]', border: 'border-[#fcd34d]/40', label: 'Quantifier' },
    flag: { bg: 'bg-[#a5b4fc]/10', text: 'text-[#a5b4fc]', border: 'border-[#a5b4fc]/40', label: 'Flag' },
};

// Vivid per-kind glow colors used in the "Watch it match" panel so each
// regex token paints its consumed characters in a distinct hue.
const KIND_GLOW: Record<TokenKind, { bg: string; ring: string; text: string }> = {
    anchor: { bg: 'rgba(255,107,157,0.40)', ring: '0 0 14px rgba(255,107,157,0.60)', text: '#ffd0e0' },
    'group-open': { bg: 'rgba(192,132,252,0.38)', ring: '0 0 14px rgba(192,132,252,0.58)', text: '#ede9fe' },
    'group-close': { bg: 'rgba(192,132,252,0.38)', ring: '0 0 14px rgba(192,132,252,0.58)', text: '#ede9fe' },
    alternation: { bg: 'rgba(  0,229,255,0.38)', ring: '0 0 14px rgba(  0,229,255,0.58)', text: '#c8f6ff' },
    class: { bg: 'rgba( 96,216,232,0.38)', ring: '0 0 14px rgba( 96,216,232,0.58)', text: '#ccf5fa' },
    special: { bg: 'rgba(251,146, 60,0.40)', ring: '0 0 14px rgba(251,146, 60,0.60)', text: '#ffe7c2' },
    literal: { bg: 'rgba(134,239,172,0.35)', ring: '0 0 14px rgba(134,239,172,0.52)', text: '#d1fae5' },
    escape: { bg: 'rgba(252,211, 77,0.40)', ring: '0 0 14px rgba(252,211, 77,0.60)', text: '#fef9c3' },
    quantifier: { bg: 'rgba(252,211, 77,0.40)', ring: '0 0 14px rgba(252,211, 77,0.60)', text: '#fef9c3' },
    flag: { bg: 'rgba(165,180,252,0.38)', ring: '0 0 14px rgba(165,180,252,0.58)', text: '#e0e7ff' },
};

const EXAMPLES = [
    {
        label: 'email',
        pattern: String.raw`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`,
        flags: 'i',
        sample: 'hello@example.com',
    },
    {
        label: 'url',
        pattern: String.raw`https?://[^\s/$.?#].[^\s]*`,
        flags: 'gi',
        sample: 'visit https://regex.dev and http://foo.io/bar today',
    },
    {
        label: 'IPv4',
        pattern: String.raw`^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$`,
        flags: '',
        sample: '192.168.1.42',
    },
    {
        label: 'date YYYY-MM-DD',
        pattern: String.raw`^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$`,
        flags: '',
        sample: '2026-04-27',
    },
    {
        label: 'hex color',
        pattern: String.raw`#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})\b`,
        flags: 'g',
        sample: 'colors: #ff5577 background #0af border #123456',
    },
    {
        label: 'word',
        pattern: String.raw`\b\w+\b`,
        flags: 'g',
        sample: 'tokenize this short sentence',
    },
];

interface MatchSpan {
    start: number;
    end: number;
    text: string;
}

function runMatch( pattern: string, flags: string, input: string ): MatchSpan[] | 'error' {
    if ( !pattern || !input ) return [];
    try {
        const gFlags = flags.includes( 'g' ) ? flags : flags + 'g';
        const re = new RegExp( pattern, gFlags );
        const out: MatchSpan[] = [];
        let m: RegExpExecArray | null;
        let safety = 0;
        while ( ( m = re.exec( input ) ) !== null ) {
            if ( safety++ > 1000 ) break;
            out.push( { start: m.index, end: m.index + m[0].length, text: m[0] } );
            if ( m[0].length === 0 ) re.lastIndex += 1;
        }
        return out;
    } catch {
        return 'error';
    }
}

interface TokenSegment {
    tokenIndex: number;
    start: number; // absolute position in input
    end: number;
}

// Best-effort mapping of which token consumed which characters within each match.
// Works for linear patterns (no alternation, no groups). Falls back to null otherwise.
function buildTokenMap(
    tokens: RegexToken[],
    flags: string,
    matches: MatchSpan[],
): TokenSegment[][] | null {
    if ( matches.length === 0 ) return [];
    const hasComplex = tokens.some(
        ( t ) => t.kind === 'group-open' || t.kind === 'group-close' || t.kind === 'alternation',
    );
    if ( hasComplex ) return null;

    // Atoms are tokens that consume characters. Anchors don't consume but we still
    // include them as zero-width markers so highlights line up at boundaries.
    const atoms = tokens
        .map( ( t, originalIndex ) => ( { t, originalIndex } ) )
        .filter( ( { t } ) => ['literal', 'escape', 'special', 'class', 'anchor'].includes( t.kind ) );
    if ( atoms.length === 0 ) return null;

    const wrapped = atoms.map( ( { t } ) => '(' + t.raw + ( t.quantifier ?? '' ) + ')' ).join( '' );
    let re: RegExp;
    try {
        re = new RegExp( '^' + wrapped, flags.replace( 'g', '' ) );
    } catch {
        return null;
    }

    return matches.map( ( m ) => {
        const r = re.exec( m.text );
        if ( !r ) return [];
        const segs: TokenSegment[] = [];
        let cursor = 0;
        for ( let i = 0; i < atoms.length; i++ ) {
            const g = r[i + 1] ?? '';
            segs.push( {
                tokenIndex: atoms[i].originalIndex,
                start: m.start + cursor,
                end: m.start + cursor + g.length,
            } );
            cursor += g.length;
        }
        return segs;
    } );
}

function FlowToken( {
    token,
    index,
    active,
    onHover,
}: Readonly<{
    token: RegexToken;
    index: number;
    active: boolean;
    onHover: ( i: number | null ) => void;
}> ) {
    const style = KIND_STYLE[token.kind];
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.85, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ delay: index * 0.025, duration: 0.25 }}
            data-flow-index={index}
            onMouseEnter={() => onHover( index )}
            onMouseLeave={() => onHover( null )}
            className="relative flex flex-col items-center"
            style={{ marginLeft: token.depth * 6, marginRight: token.depth * 6 }}
        >
            <motion.div
                animate={
                    active
                        ? { scale: 1.08, boxShadow: '0 0 20px rgba(0,229,255,0.5)' }
                        : { scale: 1, boxShadow: '0 0 0 rgba(0,0,0,0)' }
                }
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={
                    'relative px-3 py-2 rounded-lg border ' +
                    style.bg +
                    ' ' +
                    style.text +
                    ' ' +
                    style.border +
                    ' font-mono text-[13px] min-w-9 text-center'
                }
            >
                {token.label}
                {token.quantifier && (
                    <span className="absolute -top-2 -right-2 bg-coral text-[#0a0f17] text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-coral">
                        {token.quantifier}
                    </span>
                )}
            </motion.div>
            <span className="text-[9px] text-mist mt-1 uppercase tracking-wider">
                {style.label}
            </span>
        </motion.div>
    );
}

function FlowDiagram( {
    tokens,
    activeIndex,
    onHover,
}: Readonly<{
    tokens: RegexToken[];
    activeIndex: number | null;
    onHover: ( i: number | null ) => void;
}> ) {
    if ( tokens.length === 0 ) {
        return (
            <div className="text-center text-mist text-[12px] py-10 font-mono">
                Type a pattern above to see its flow
            </div>
        );
    }

    return (
        <LayoutGroup>
            <div className="flex flex-wrap items-start gap-x-1 gap-y-4 py-2">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="w-3 h-3 rounded-full bg-mint shadow-[0_0_8px_rgba(0,255,157,0.6)] mt-3"
                    title="start"
                />
                {tokens.map( ( t, i ) => (
                    <div key={`${t.kind}-${t.raw}-${i}`} className="flex items-start gap-1">
                        <FlowToken
                            token={t}
                            index={i}
                            active={activeIndex === i}
                            onHover={onHover}
                        />
                        {i < tokens.length - 1 && (
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: 12 }}
                                transition={{ delay: i * 0.025 + 0.1 }}
                                className="h-px bg-darkline2 mt-5"
                            />
                        )}
                    </div>
                ) )}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20, delay: tokens.length * 0.025 }}
                    className="w-3 h-3 rounded-full bg-coral shadow-[0_0_8px_rgba(255,77,106,0.6)] mt-3"
                    title="end"
                />
            </div>
        </LayoutGroup>
    );
}

function MatchPlayer( {
    pattern,
    flags,
    input,
    tokens,
    onActiveToken,
}: Readonly<{
    pattern: string;
    flags: string;
    input: string;
    tokens: RegexToken[];
    onActiveToken: ( i: number | null ) => void;
}> ) {
    const [step, setStep] = useState( 0 );
    const [playing, setPlaying] = useState( false );

    const matches = useMemo( () => runMatch( pattern, flags, input ), [pattern, flags, input] );
    const tokenMap = useMemo(
        () => ( matches === 'error' ? null : buildTokenMap( tokens, flags, matches ) ),
        [tokens, flags, matches],
    );
    const max = input.length;

    useEffect( () => {
        if ( !playing ) return;
        const id = setTimeout( () => {
            setStep( ( s ) => {
                const next = s + 1;
                if ( next >= max ) setPlaying( false );
                return next;
            } );
        }, 90 );
        return () => clearTimeout( id );
    }, [playing, step, max] );

    // ←/→ keyboard navigation: jump between match boundaries (skip empty input fields)
    useEffect( () => {
        function onKey( e: KeyboardEvent ) {
            const t = e.target;
            const typing = t instanceof HTMLElement && ( t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable );
            if ( typing ) return;
            if ( matches === 'error' || matches.length === 0 ) return;
            if ( e.key === 'ArrowRight' ) {
                e.preventDefault();
                setPlaying( false );
                const next = matches.find( ( m ) => m.end > step );
                setStep( next ? next.end : max );
            } else if ( e.key === 'ArrowLeft' ) {
                e.preventDefault();
                setPlaying( false );
                const reversed = [...matches].reverse();
                const prev = reversed.find( ( m ) => m.end < step );
                setStep( prev ? prev.end : 0 );
            }
        }
        globalThis.addEventListener( 'keydown', onKey );
        return () => globalThis.removeEventListener( 'keydown', onKey );
    }, [matches, step, max] );

    // Find which token the cursor is currently sitting on and push it up.
    const cursorPos = step - 1;
    let activeToken: number | null = null;
    if ( tokenMap && cursorPos >= 0 && matches !== 'error' ) {
        for ( const segs of tokenMap ) {
            const hit = segs.find( ( s ) => cursorPos >= s.start && cursorPos < s.end );
            if ( hit ) {
                activeToken = hit.tokenIndex;
                break;
            }
        }
    }
    useEffect( () => {
        onActiveToken( activeToken );
        return () => onActiveToken( null );
    }, [activeToken, onActiveToken] );

    if ( matches === 'error' ) {
        return (
            <div className="text-coral text-[12px] font-mono">Invalid regex pattern.</div>
        );
    }

    // Show match once cursor has fully consumed it (end <= step).
    // Capture narrowed type — TS can't narrow through closure boundaries.
    const spans: MatchSpan[] = matches;
    const visibleMatches = spans.filter( ( m ) => m.end <= step );
    // Hide scan cursor once playback finished (step === max).
    const cursorVisible = step > 0 && step < max;

    const NEUTRAL = { backgroundColor: 'rgba(0,0,0,0)', boxShadow: '0 0 0 rgba(0,0,0,0)', scale: 1, color: 'var(--text)' } as const;

    function getCharState(i: number) {
        const matched = visibleMatches.some((m: MatchSpan) => i >= m.start && i < m.end);
        const inProgress = !matched && spans.some((m: MatchSpan) => i >= m.start && i < m.end && step > m.start && step <= m.end);
        const isCursor = cursorVisible && i === step - 1;

        let glow: { bg: string; ring: string; text: string } | null = null;
        if (isCursor && (matched || inProgress) && tokenMap) {
            for (const segs of tokenMap) {
                const hit = segs.find((s) => i >= s.start && i < s.end);
                if (hit) { glow = KIND_GLOW[tokens[hit.tokenIndex].kind]; break; }
            }
        }

        if (isCursor && (matched || inProgress)) {
            return { backgroundColor: glow?.bg ?? 'rgba(0,229,255,0.55)', boxShadow: glow?.ring ?? '0 0 16px rgba(0,229,255,0.75)', scale: 1.3, color: glow?.text ?? '#c8f6ff' };
        }
        if (inProgress) {
            return { backgroundColor: 'rgba(0,229,255,0.15)', boxShadow: '0 0 0 rgba(0,0,0,0)', scale: 1, color: '#c8f6ff' };
        }
        if (matched) {
            return { backgroundColor: 'rgba(0,255,157,0.22)', boxShadow: '0 0 0 rgba(0,0,0,0)', scale: 1, color: '#caffe6' };
        }
        return NEUTRAL;
    }

    return (
        <div className="flex flex-col gap-3">
            <div className="bg-surface2 border border-darkline2 rounded-lg p-4 font-mono text-[14px] leading-relaxed break-all min-h-16">
                {input.split( '' ).map( ( ch, i ) => {
                    const animateState = getCharState(i);
                    return (
                        <motion.span
                            key={`${i}-${ch}`}
                            animate={animateState}
                            transition={{ duration: 0.18 }}
                            className="inline-block px-0.5 rounded font-bold"
                        >
                            {ch === ' ' ? '\u00A0' : ch}
                        </motion.span>
                    );
                } )}
            </div>

            {/* Color legend */}
            <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
                <span className="uppercase tracking-wider text-mist">legend:</span>
                {(
                    [
                        ['literal', 'Literal'],
                        ['class', 'Class'],
                        ['special', 'Special'],
                        ['escape', 'Escape'],
                        ['anchor', 'Anchor'],
                        ['group-open', 'Group'],
                    ] as const
                ).map( ( [k, lbl] ) => {
                    const g = KIND_GLOW[k];
                    return (
                        <span
                            key={k}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-darkline2"
                            style={{ backgroundColor: g.bg, color: g.text, boxShadow: g.ring }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: g.text }} />
                            {lbl}
                        </span>
                    );
                } )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        if ( step >= max ) setStep( 0 );
                        setPlaying( ( p ) => !p );
                    }}
                    disabled={!input}
                    className="bg-neon text-[#0a0f17] font-mono text-[12px] font-bold px-4 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                    {( () => {
                        if ( playing ) return '⏸ pause';
                        if ( step >= max ) return '↻ replay';
                        return '▶ play';
                    } )()}
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setPlaying(false); setStep(( s ) => Math.max( 0, s - 1 )); }}
                    disabled={!input || step === 0}
                    className="bg-surface2 border border-darkline2 text-mist hover:text-frost font-mono text-[12px] px-3 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                    ◀ step
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setStep( ( s ) => Math.min( max, s + 1 ) )}
                    disabled={!input || step >= max}
                    className="bg-surface2 border border-darkline2 text-mist hover:text-frost font-mono text-[12px] px-3 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                    step ▶
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        setStep( 0 );
                        setPlaying( false );
                    }}
                    disabled={!input}
                    className="bg-surface2 border border-darkline2 text-mist hover:text-frost font-mono text-[12px] px-3 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                    reset
                </motion.button>
                <span className="text-[11px] text-mist font-mono ml-auto">
                    {visibleMatches.length} / {spans.length} matches •{' '}
                    pos {step}/{max}
                    {tokenMap === null && spans.length > 0 && (
                        <span className="text-amethyst ml-2">
                            (token sync disabled for groups/alternation)
                        </span>
                    )}
                </span>
            </div>
        </div>
    );
}

export default function RegexVisualizerClient() {
    const searchParams = useSearchParams();
    const router       = useRouter();

    // Hydrate from URL params on first render
    const initialPattern = searchParams.get('p') ?? EXAMPLES[0].pattern;
    const initialFlags   = searchParams.get('f') ?? EXAMPLES[0].flags;
    const initialInput   = searchParams.get('i') ?? EXAMPLES[0].sample;

    const [pattern, setPattern] = useState( initialPattern );
    const [flags, setFlags] = useState( initialFlags );
    const [input, setInput] = useState( initialInput );
    const [activeIndex, setActiveIndex] = useState<number | null>( null );
    const [shareLabel, setShareLabel] = useState( 'share link' );
    // Refs for each breakdown row so we can scroll them into view
    const rowRefs = useRef<Map<number, HTMLLIElement>>( new Map() );
    const breakdownRef = useRef<HTMLUListElement>( null );
    // Ref for the flow diagram scroll container
    const flowContainerRef = useRef<HTMLDivElement>( null );

    // When activeIndex changes, scroll the active item into view in both panels
    useEffect( () => {
        if ( activeIndex === null ) return;

        // Scroll Token breakdown row into view
        const row = rowRefs.current.get( activeIndex );
        const bContainer = breakdownRef.current;
        if ( row && bContainer ) {
            const elTop = row.offsetTop;
            const elBottom = elTop + row.offsetHeight;
            const cTop = bContainer.scrollTop;
            const cBottom = cTop + bContainer.clientHeight;
            if ( elTop < cTop || elBottom > cBottom ) {
                row.scrollIntoView( { block: 'nearest', behavior: 'smooth' } );
            }
        }

        // Scroll Flow diagram pill into view
        const fContainer = flowContainerRef.current;
        if ( fContainer ) {
            const pill = fContainer.querySelector<HTMLElement>( `[data-flow-index="${activeIndex}"]` );
            if ( pill ) {
                const pLeft = pill.offsetLeft;
                const pRight = pLeft + pill.offsetWidth;
                const pTop = pill.offsetTop;
                const pBottom = pTop + pill.offsetHeight;
                const cLeft = fContainer.scrollLeft;
                const cRight = cLeft + fContainer.clientWidth;
                const cTop = fContainer.scrollTop;
                const cBottom = cTop + fContainer.clientHeight;
                if ( pLeft < cLeft || pRight > cRight || pTop < cTop || pBottom > cBottom ) {
                    pill.scrollIntoView( { block: 'nearest', inline: 'nearest', behavior: 'smooth' } );
                }
            }
        }
    }, [activeIndex] );

    const tokens = useMemo( () => tokenize( pattern ), [pattern] );
    const redosWarnings = useMemo( () => detectReDoS( pattern ), [pattern] );

    // Sync URL with current state (debounced) so the page is shareable.
    useEffect( () => {
        const id = setTimeout( () => {
            const params = new URLSearchParams();
            params.set( 'p', pattern );
            if ( flags ) params.set( 'f', flags );
            params.set( 'i', input );
            router.replace( '?' + params.toString(), { scroll: false } );
        }, 350 );
        return () => clearTimeout( id );
    }, [pattern, flags, input, router] );

    function copyShareLink() {
        const params = new URLSearchParams();
        params.set( 'p', pattern );
        if ( flags ) params.set( 'f', flags );
        params.set( 'i', input );
        const url = `${globalThis.location.origin}${globalThis.location.pathname}?${params.toString()}`;
        navigator.clipboard.writeText( url ).then( () => {
            setShareLabel( '✓ copied!' );
            setTimeout( () => setShareLabel( 'share link' ), 1300 );
        } );
    }

    let isValid = true;
    try {
        if ( pattern ) new RegExp( pattern, flags );
    } catch {
        isValid = false;
    }

    return (
        <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-10">

            <Panel title="Regex visualizer" accentDotColor="#7c6af7" delay={0} help={
                <HelpTooltip title="Regex visualizer">
                    <p className="text-amethyst mb-3">Enter any regex pattern and optional flags to visualize, test, and analyze it live.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Pattern field</p>
                    <p className="mb-3">Type between the <span className="text-neon">/&nbsp;&nbsp;/</span> slashes. The border turns red for invalid syntax.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Flags field</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[['g','find all matches (global)'],['i','case-insensitive'],['m','^ $ match line boundaries'],['s','dot matches newline'],['u','full Unicode'],].map(([f,d])=>(
                            <div key={f} className="flex gap-2"><span className="text-neon w-4">{f}</span><span className="text-mist">{d}</span></div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Examples</p>
                    <div className="flex flex-col gap-1">
                        {[
                            [String.raw`/^\d{3}-\d{4}$/`, 'anchored US phone segment'],
                            ['/[a-z]+/gi','all words, case-insensitive'],
                            [String.raw`/(?P<user>\w+)@(\w+\.\w+)/`,'named capture group'],
                        ].map(([p,d])=>(
                            <div key={p} className="flex flex-col gap-0.5">
                                <code className="text-coral">{p}</code>
                                <span className="text-mist text-[10px]">{d}</span>
                            </div>
                        ))}
                    </div>
                </HelpTooltip>
            }>
                <div className="flex flex-col gap-2">
                    <div className="flex items-stretch gap-2 flex-wrap">
                        <span className="self-center text-mist font-mono text-[14px]">/</span>
                        <input
                            data-shortcut-target="prompt"
                            value={pattern}
                            onChange={( e ) => setPattern( e.target.value )}
                            placeholder="enter a regex pattern..."
                            className={
                                'flex-1 min-w-0 sm:min-w-50 bg-surface2 border rounded-lg px-3 py-2 text-frost font-mono text-[13px] outline-none transition-colors duration-200 placeholder:text-mist ' +
                                ( isValid
                                    ? 'border-darkline2 focus:border-amethyst'
                                    : 'border-coral/60 focus:border-coral' )
                            }
                        />
                        <span className="self-center text-mist font-mono text-[14px]">/</span>
                        <input
                            value={flags}
                            onChange={( e ) => setFlags( e.target.value )}
                            placeholder="gimsy"
                            maxLength={6}
                            className="w-16 bg-surface2 border border-darkline2 rounded-lg px-2 py-2 text-frost font-mono text-[13px] outline-none focus:border-amethyst placeholder:text-mist"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-mist font-mono mr-1">
                            Try:
                        </span>
                        {EXAMPLES.map( ( ex ) => (
                            <motion.button
                                key={ex.label}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setPattern( ex.pattern );
                                    setFlags( ex.flags );
                                    setInput( ex.sample );
                                    setActiveIndex( null );
                                }}
                                className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                            >
                                {ex.label}
                            </motion.button>
                        ) )}
                    </div>

                    {!isValid && (
                        <div className="text-coral text-[12px] font-mono">
                            ✕ invalid regex syntax
                        </div>
                    )}

                    {/* ReDoS warnings */}
                    {redosWarnings.length > 0 && (
                        <div className="flex flex-col gap-1.5 mt-1">
                            {redosWarnings.map( ( w ) => (
                                <div
                                    key={w.message}
                                    className={
                                        'flex items-start gap-2 px-2.5 py-1.5 rounded-md border text-[11px] font-mono ' +
                                        ( w.severity === 'high'
                                            ? 'bg-coral/10 border-coral/40 text-coral'
                                            : 'bg-amber-200/10 border-amber-200/40 text-amber-200' )
                                    }
                                >
                                    <span className="shrink-0">⚠</span>
                                    <div className="flex-1">
                                        <span className="uppercase tracking-wider mr-1.5">
                                            {w.severity === 'high' ? 'ReDoS risk' : 'Possible ReDoS'}
                                        </span>
                                        {w.snippet && (
                                            <code className="bg-bg/50 px-1 rounded mr-1.5 text-frost">{w.snippet}</code>
                                        )}
                                        <span className="text-frost">{w.message}</span>
                                    </div>
                                </div>
                            ) )}
                        </div>
                    )}

                    {/* Share link */}
                    <div className="flex justify-end items-center gap-2">
                        <CopyAsCodeButton pattern={pattern} flags={flags} />
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={copyShareLink}
                            className="text-[11px] font-mono px-3 py-1 rounded-md bg-surface2 border border-darkline2 text-mist hover:text-neon hover:border-neon/50 transition-colors cursor-pointer"
                        >
                            🔗 {shareLabel}
                        </motion.button>
                    </div>
                </div>
            </Panel>

            <Panel title="Watch it match" accentDotColor="#ff4d6a" delay={0.05} help={
                <HelpTooltip title="Watch it match">
                    <p className="text-amethyst mb-3">Animates the regex engine scanning your test string left-to-right, lighting up matched characters as they&apos;re found.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Controls</p>
                    <div className="flex flex-col gap-1 mb-3">
                        {[
                            ['▶ play','auto-step at ~90 ms per character'],
                            ['◀ / ▶ step','move exactly one character'],
                            ['← →  keys','jump between match boundaries'],
                            ['reset','return to position 0'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex gap-2"><span className="text-neon shrink-0 w-20">{k}</span><span className="text-mist">{v}</span></div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Colours</p>
                    <p className="mb-3">Each character glows in the colour of the token that consumed it — hover the legend pills to see which is which.</p>
                    <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
                    <p>Pattern <code className="text-coral">/\d+/g</code> on <code className="text-neon">&quot;abc 42 xyz 7&quot;</code> — press play and watch <span className="text-mint">42</span> and <span className="text-mint">7</span> light up green.</p>
                </HelpTooltip>
            }>
                <textarea
                    value={input}
                    onChange={( e ) => setInput( e.target.value )}
                    rows={1}
                    placeholder="paste some text to test against..."
                    className="w-full bg-surface2 border border-darkline2 rounded-lg px-3 py-2 text-frost font-mono text-[13px] outline-none focus:border-coral placeholder:text-mist mb-2 resize-y"
                />
                <MatchPlayer
                    key={`${pattern}|${flags}|${input}`}
                    pattern={pattern}
                    flags={flags}
                    input={input}
                    tokens={tokens}
                    onActiveToken={setActiveIndex}
                />
            </Panel>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <Panel title="Flow diagram" accentDotColor="#00e5ff" delay={0.1} help={
                    <HelpTooltip title="Flow diagram">
                        <p className="text-amethyst mb-3">Each bubble is one regex token, arranged left-to-right in the order the engine processes them.</p>
                        <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Interactions</p>
                        <div className="flex flex-col gap-1 mb-3">
                            {[
                                ['Hover a bubble','cross-highlights the matching row in Token breakdown and the matched characters in Watch it match'],
                                ['Quantifier badge','a small pill (top-right) shows * + ? or {n,m} when a token has a quantifier'],
                                ['Indentation','deeper nesting moves the bubble right — shows group-within-group structure'],
                            ].map(([k,v])=>(
                                <div key={k} className="flex flex-col gap-0.5 mb-1">
                                    <span className="text-neon">{k}</span>
                                    <span className="text-mist">{v}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Colours</p>
                        <div className="flex flex-col gap-1">
                            {[['Anchor','pink'],['Group','purple'],['Class','cyan'],['Special','orange'],['Literal','green'],['Escape / Quant','yellow'],].map(([k,v])=>(
                                <div key={k} className="flex gap-2"><span className="text-frost w-24">{k}</span><span className="text-mist">{v}</span></div>
                            ))}
                        </div>
                    </HelpTooltip>
                }>
                    <div ref={flowContainerRef} className="max-h-60 overflow-auto">
                        <FlowDiagram
                            tokens={tokens}
                            activeIndex={activeIndex}
                            onHover={setActiveIndex}
                        />
                    </div>
                </Panel>

                <Panel title="Token breakdown" accentDotColor="#00ff9d" delay={0.15} help={
                    <HelpTooltip title="Token breakdown">
                        <p className="text-amethyst mb-3">Every token in the pattern is listed with its raw text, a plain-English description, and its type tag.</p>
                        <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Interactions</p>
                        <p className="mb-3">Hover a row ↔ hover a bubble in the flow diagram — both panels cross-highlight each other.</p>
                        <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Token types</p>
                        <div className="flex flex-col gap-1 mb-3">
                            {[
                                ['Anchor',String.raw`^ $ \b \B — assert position`],
                                ['Literal','plain characters like a b 1 @'],
                                ['Class','[a-z] [^0-9] character sets'],
                                ['Special',String.raw`\w \d \s . built-in shorthands`],
                                ['Escape',String.raw`\n \t \ escaped characters`],
                                ['Quantifier','* + ? {2,5} repeat counts'],
                                ['Group','( ) capturing / non-capturing'],
                                ['Flag','i g m s u appended after /'],
                            ].map(([k,v])=>(
                                <div key={k} className="flex gap-2"><span className="text-neon w-20 shrink-0">{k}</span><span className="text-mist">{v}</span></div>
                            ))}
                        </div>
                        <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example — /^(\\w+)@\\w+\\.\\w&#123;2,&#125;$/i</p>
                        <div className="flex flex-col gap-1 text-[11px]">
                            {[['^','Anchor','start of string'],[String.raw`(\w+)`,'Group','capture word chars'],['@','Literal','at sign'],[String.raw`\w+`,'Special + Quant','1+ word chars'],[String.raw`\.`,'Escape','literal dot'],[String.raw`\w{2,}`,'Special + Quant','2+ word chars'],['$','Anchor','end of string'],].map(([r,t,d])=>(
                                <div key={r} className="flex gap-2"><code className="text-coral w-16 shrink-0">{r}</code><span className="text-amethyst w-20 shrink-0">{t}</span><span className="text-mist">{d}</span></div>
                            ))}
                        </div>
                    </HelpTooltip>
                }>
                    <ul ref={breakdownRef} className="flex flex-col gap-1 max-h-60 overflow-auto pr-1">
                        <AnimatePresence initial={false}>
                            {tokens.map( ( t, i ) => (
                                <motion.li
                                    key={`${t.kind}-${t.raw}-${i}`}
                                    ref={( el ) => {
                                        if ( el ) rowRefs.current.set( i, el );
                                        else rowRefs.current.delete( i );
                                    }}
                                    layout
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 8 }}
                                    transition={{ delay: i * 0.02, duration: 0.2 }}
                                    onMouseEnter={() => setActiveIndex( i )}
                                    onMouseLeave={() => setActiveIndex( null )}
                                    className={
                                        'flex items-start gap-2 px-2 py-1.5 rounded-md border transition-colors ' +
                                        ( activeIndex === i
                                            ? 'bg-amethyst/10 border-amethyst/50'
                                            : 'bg-surface2 border-darkline2' )
                                    }
                                >
                                    <code
                                        className={
                                            'font-mono text-[12px] shrink-0 ' +
                                            KIND_STYLE[t.kind].text
                                        }
                                    >
                                        {t.raw}
                                        {t.quantifier ?? ''}
                                    </code>
                                    <span className="text-[11px] text-frost flex-1 leading-snug">
                                        {t.description}
                                    </span>
                                    <span className="text-[9px] uppercase tracking-wider text-mist shrink-0 mt-0.5">
                                        {KIND_STYLE[t.kind].label}
                                    </span>
                                </motion.li>
                            ) )}
                        </AnimatePresence>
                        {tokens.length === 0 && (
                            <li className="text-mist text-[12px] text-center py-4 font-mono">
                                No tokens yet
                            </li>
                        )}
                    </ul>
                </Panel>
            </div>

            <Panel title="Pattern stats" accentDotColor="#60d8e8" delay={0.2} help={
                <HelpTooltip title="Pattern stats">
                    <p className="text-amethyst mb-3">At-a-glance counts for the current pattern — updates instantly as you type.</p>
                    <div className="flex flex-col gap-2">
                        {[
                            ['Tokens','Total number of regex tokens (every meaningful unit the engine sees)'],
                            ['Groups','Number of ( ) capturing groups — used with $1 $2 in Replace'],
                            ['Anchors',String.raw`Count of ^ $ \b \B \A \Z position assertions`],
                            ['Quantifiers','Tokens that carry a repeat modifier (* + ? {n,m})'],
                            ['Classes',String.raw`Character class expressions [a-z] and shorthands \w \d \s`],
                            ['Flags','How many flags are active (g, i, m, s, u, …)'],
                        ].map(([k,v])=>(
                            <div key={k} className="flex flex-col gap-0.5">
                                <span className="text-neon">{k}</span>
                                <span className="text-mist">{v}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-mist uppercase tracking-wider text-[10px] mt-3 mb-1">Example — /^(\\w+)@\\w+\\.\\w&#123;2,&#125;$/gi</p>
                    <div className="flex flex-col gap-1 text-[11px]">
                        {[['Tokens','7'],['Groups','1'],['Anchors','2'],['Quantifiers','3'],['Classes','0'],['Flags','2'],].map(([k,v])=>(
                            <div key={k} className="flex gap-2"><span className="text-frost w-24">{k}</span><span className="text-amethyst">{v}</span></div>
                        ))}
                    </div>
                </HelpTooltip>
            }>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {(
                        [
                            { label: 'Tokens',      value: tokens.length,                                           color: '#00e5ff' },
                            { label: 'Groups',      value: tokens.filter( ( t ) => t.kind === 'group-open' ).length, color: '#c084fc' },
                            { label: 'Anchors',     value: tokens.filter( ( t ) => t.kind === 'anchor' ).length,    color: '#ff6b9d' },
                            { label: 'Quantifiers', value: tokens.filter( ( t ) => t.quantifier ).length,           color: '#fcd34d' },
                            { label: 'Classes',     value: tokens.filter( ( t ) => t.kind === 'class' ).length,     color: '#60d8e8' },
                            { label: 'Flags',       value: flags.length,                                            color: '#a5b4fc' },
                        ] as const
                    ).map( ( { label, value, color } ) => (
                        <div
                            key={label}
                            className="flex flex-col items-center rounded-xl border border-darkline2 bg-surface2 py-3 px-2"
                        >
                            <span className="text-[26px] font-bold font-mono" style={{ color }}>{value}</span>
                            <span className="text-[10px] text-mist text-center mt-1 leading-tight">{label}</span>
                        </div>
                    ) )}
                </div>
            </Panel>

            <ReplacePanel pattern={pattern} flags={flags} input={input} />

            <TestCasesPanel pattern={pattern} flags={flags} />
        </div>
    );
}
