// Heuristic detection of regex patterns prone to catastrophic backtracking (ReDoS).
// This is not a complete static analysis — it flags the most common dangerous shapes:
// nested quantifiers, alternation with overlap inside a quantifier, and ambiguous
// repetition across a boundary. Good enough to warn users before shipping.

export interface ReDoSWarning {
    severity: 'high' | 'medium';
    message: string;
    snippet?: string;
}

const QUANT = String.raw`[*+?]|\{\d+(?:,\d*)?\}`;

const HEURISTICS: { regex: RegExp; severity: ReDoSWarning['severity']; message: string }[] = [
    {
        regex: new RegExp(String.raw`\([^)]*(?:${QUANT})[^)]*\)(?:${QUANT})`),
        severity: 'high',
        message: 'Nested quantifier — a group containing a quantifier is itself quantified (e.g. (a+)+ or (a*)*). This is the classic catastrophic backtracking pattern.',
    },
    {
        regex: /(\\?[a-zA-Z0-9])\1[*+]/,
        severity: 'medium',
        message: 'Adjacent identical atoms with quantifier — e.g. `aa+` is ambiguous and can backtrack.',
    },
    {
        regex: /\([^)]*\|[^)]*\)[*+]/,
        severity: 'medium',
        message: 'Alternation inside an unbounded quantifier — overlapping alternatives like (a|a)* explode under failure.',
    },
    {
        regex: /\.\*\.\*|\.\+\.\+/,
        severity: 'high',
        message: 'Multiple unanchored greedy wildcards (.*.*  or  .+.+) cause exponential backtracking on non-matching input.',
    },
];

export function detectReDoS(pattern: string): ReDoSWarning[] {
    if (!pattern) return [];
    const out: ReDoSWarning[] = [];
    const seen = new Set<string>();
    for (const h of HEURISTICS) {
        const m = h.regex.exec(pattern);
        if (m && !seen.has(h.message)) {
            seen.add(h.message);
            out.push({ severity: h.severity, message: h.message, snippet: m[0] });
        }
    }
    return out;
}
