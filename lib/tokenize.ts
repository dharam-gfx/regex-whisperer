// Regex tokenizer used by the Visualizer flow diagram.
// Produces a flat list of tokens with depth tracking for groups
// and quantifier metadata. Not a full AST — good enough for visual
// pedagogy without bringing in a parser library.

export type TokenKind =
    | 'anchor'
    | 'group-open'
    | 'group-close'
    | 'alternation'
    | 'class'
    | 'special'
    | 'literal'
    | 'escape'
    | 'quantifier'
    | 'flag';

export interface RegexToken {
    kind: TokenKind;
    raw: string;
    depth: number;
    label: string;
    description: string;
    quantifier?: string;
}

const ANCHORS: Record<string, string> = {
    '^': 'Start of string / line',
    $: 'End of string / line',
    '\\b': 'Word boundary',
    '\\B': 'Non-word boundary',
    '\\A': 'Start of input',
    '\\Z': 'End of input',
};

const SHORTHAND: Record<string, string> = {
    '\\d': 'any digit (0-9)',
    '\\D': 'any non-digit',
    '\\w': 'word character (a-z, 0-9, _)',
    '\\W': 'non-word character',
    '\\s': 'whitespace (space, tab, newline)',
    '\\S': 'non-whitespace',
    '\\n': 'newline',
    '\\r': 'carriage return',
    '\\t': 'tab',
    '.': 'any character (except newline)',
};

function describeQuantifier(q: string): string {
    if (q === '?') return 'optional (0 or 1)';
    if (q === '*') return '0 or more';
    if (q === '+') return '1 or more';
    if (q.startsWith('{')) {
        const inside = q.slice(1, -1);
        if (inside.includes(',')) {
            const [min, max] = inside.split(',');
            if (max === '') return `at least ${min}`;
            return `between ${min} and ${max} times`;
        }
        return `exactly ${inside} times`;
    }
    return q;
}

function describeClass(body: string): string {
    if (body.startsWith('^')) return `not [${body.slice(1)}]`;
    return `any of [${body}]`;
}

function tryQuantifier(src: string, i: number): string | null {
    const ch = src[i];
    if (ch === '?' || ch === '*' || ch === '+') {
        // lazy/possessive marker
        const next = src[i + 1];
        if (next === '?' || next === '+') return ch + next;
        return ch;
    }
    if (ch === '{') {
        const close = src.indexOf('}', i);
        if (close > i) {
            const body = src.slice(i + 1, close);
            if (/^\d+(?:,\d*)?$/.test(body)) return src.slice(i, close + 1);
        }
    }
    return null;
}

export function tokenize(pattern: string): RegexToken[] {
    const out: RegexToken[] = [];
    let depth = 0;
    let i = 0;
    const len = pattern.length;

    const push = (
        kind: TokenKind,
        raw: string,
        label: string,
        description: string,
    ) => {
        out.push({ kind, raw, depth, label, description });
    };

    const attachQuantifier = (q: string) => {
        const last = out[out.length - 1];
        if (!last) return;
        last.quantifier = q;
        last.description += ` — ${describeQuantifier(q)}`;
    };

    while (i < len) {
        const ch = pattern[i];

        // Anchors
        if (ch === '^' || ch === '$') {
            push('anchor', ch, ch, ANCHORS[ch]);
            i += 1;
            continue;
        }

        // Group open: ( (?: (?= (?! (?<= (?<! (?<name>
        if (ch === '(') {
            let raw = '(';
            let label = 'group';
            let desc = 'capturing group';
            if (pattern[i + 1] === '?') {
                if (pattern[i + 2] === ':') {
                    raw = '(?:';
                    label = 'group';
                    desc = 'non-capturing group';
                } else if (pattern[i + 2] === '=') {
                    raw = '(?=';
                    label = 'lookahead';
                    desc = 'positive lookahead — must be followed by';
                } else if (pattern[i + 2] === '!') {
                    raw = '(?!';
                    label = 'lookahead';
                    desc = 'negative lookahead — must NOT be followed by';
                } else if (pattern[i + 2] === '<' && pattern[i + 3] === '=') {
                    raw = '(?<=';
                    label = 'lookbehind';
                    desc = 'positive lookbehind — must be preceded by';
                } else if (pattern[i + 2] === '<' && pattern[i + 3] === '!') {
                    raw = '(?<!';
                    label = 'lookbehind';
                    desc = 'negative lookbehind — must NOT be preceded by';
                } else if (pattern[i + 2] === '<') {
                    const close = pattern.indexOf('>', i + 3);
                    if (close > 0) {
                        const name = pattern.slice(i + 3, close);
                        raw = pattern.slice(i, close + 1);
                        label = 'group';
                        desc = `named capturing group "${name}"`;
                    }
                }
            }
            push('group-open', raw, label, desc);
            depth += 1;
            i += raw.length;
            continue;
        }

        if (ch === ')') {
            depth = Math.max(0, depth - 1);
            push('group-close', ')', 'end', 'end of group');
            i += 1;
            const q = tryQuantifier(pattern, i);
            if (q) {
                attachQuantifier(q);
                i += q.length;
            }
            continue;
        }

        // Alternation
        if (ch === '|') {
            push('alternation', '|', 'OR', 'either side may match');
            i += 1;
            continue;
        }

        // Character class [ ... ]
        if (ch === '[') {
            let j = i + 1;
            if (pattern[j] === '^') j += 1;
            if (pattern[j] === ']') j += 1;
            while (j < len && pattern[j] !== ']') {
                if (pattern[j] === '\\' && j + 1 < len) j += 2;
                else j += 1;
            }
            const raw = pattern.slice(i, j + 1);
            const body = raw.slice(1, -1);
            push('class', raw, raw, describeClass(body));
            i = j + 1;
            const q = tryQuantifier(pattern, i);
            if (q) {
                attachQuantifier(q);
                i += q.length;
            }
            continue;
        }

        // Escape sequence \d \w \s \. \\ etc.
        if (ch === '\\' && i + 1 < len) {
            const raw = pattern.slice(i, i + 2);
            if (ANCHORS[raw]) {
                push('anchor', raw, raw, ANCHORS[raw]);
            } else if (SHORTHAND[raw]) {
                push('special', raw, raw, SHORTHAND[raw]);
            } else {
                push('escape', raw, raw, `literal "${raw[1]}"`);
            }
            i += 2;
            const q = tryQuantifier(pattern, i);
            if (q) {
                attachQuantifier(q);
                i += q.length;
            }
            continue;
        }

        // Standalone . (any char)
        if (ch === '.') {
            push('special', '.', '.', SHORTHAND['.']);
            i += 1;
            const q = tryQuantifier(pattern, i);
            if (q) {
                attachQuantifier(q);
                i += q.length;
            }
            continue;
        }

        // Literal
        push('literal', ch, ch, `literal "${ch}"`);
        i += 1;
        const q = tryQuantifier(pattern, i);
        if (q) {
            attachQuantifier(q);
            i += q.length;
        }
    }

    return out;
}
