// Tiny dependency-free syntax highlighter for the regex library code preview.
// Supports JS, TS, Python, Java, C, C++, C#, Go, Ruby, Kotlin, Swift.
// Emits HTML with <span class="tok-*"> wrappers; colors come from CSS vars
// (.tok-kw, .tok-str, .tok-cmt, .tok-num, .tok-fn, .tok-re, .tok-typ, .tok-pun)
// defined in globals.css for both light and dark themes.

import type { RegexLang } from './types';

const KEYWORDS: Record<RegexLang, string[]> = {
    js: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'new', 'true', 'false', 'null', 'undefined', 'import', 'from', 'export', 'await', 'async', 'of', 'in'],
    ts: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'new', 'true', 'false', 'null', 'undefined', 'import', 'from', 'export', 'await', 'async', 'boolean', 'string', 'number', 'any', 'void', 'type', 'interface'],
    python: ['import', 'from', 'def', 'return', 'if', 'else', 'elif', 'for', 'in', 'while', 'True', 'False', 'None', 'and', 'or', 'not', 'as', 'with', 'class', 'pass', 'lambda'],
    java: ['public', 'private', 'protected', 'class', 'static', 'final', 'void', 'int', 'boolean', 'String', 'new', 'return', 'if', 'else', 'true', 'false', 'null', 'import', 'package'],
    csharp: ['var', 'string', 'int', 'bool', 'new', 'public', 'private', 'static', 'void', 'return', 'if', 'else', 'true', 'false', 'null', 'using', 'namespace', 'class'],
    cpp: ['std', 'auto', 'const', 'int', 'bool', 'void', 'return', 'if', 'else', 'true', 'false', 'nullptr', 'include', 'namespace', 'class', 'struct', 'using'],
    c: ['int', 'char', 'void', 'const', 'return', 'if', 'else', 'NULL', 'struct', 'typedef', 'static', 'sizeof'],
    go: ['package', 'import', 'func', 'var', 'const', 'return', 'if', 'else', 'for', 'range', 'true', 'false', 'nil', 'struct', 'type', 'interface', 'map'],
    ruby: ['def', 'end', 'if', 'else', 'elsif', 'unless', 'do', 'true', 'false', 'nil', 'class', 'module', 'require', 'return', 'puts'],
    kotlin: ['val', 'var', 'fun', 'class', 'object', 'return', 'if', 'else', 'true', 'false', 'null', 'import', 'package', 'when', 'is'],
    swift: ['let', 'var', 'func', 'class', 'struct', 'return', 'if', 'else', 'true', 'false', 'nil', 'import', 'guard', 'where'],
};

const TYPE_HINTS: Record<RegexLang, string[]> = {
    js: ['Array', 'Object', 'String', 'Number', 'Boolean', 'RegExp', 'Map', 'Set', 'Promise', 'console'],
    ts: ['Array', 'Object', 'String', 'Number', 'Boolean', 'RegExp', 'Map', 'Set', 'Promise', 'console', 'Pattern'],
    python: ['re', 'str', 'int', 'list', 'dict', 'set', 'tuple', 'print'],
    java: ['Pattern', 'Matcher', 'System', 'List', 'Map'],
    csharp: ['Regex', 'RegexOptions', 'Console', 'List', 'Dictionary'],
    cpp: ['regex', 'string', 'cout', 'cin', 'vector'],
    c: ['pcre2_code', 'pcre2_compile', 'PCRE2_SPTR', 'PCRE2_ZERO_TERMINATED', 'PCRE2_CASELESS'],
    go: ['regexp', 'fmt', 'string', 'bool', 'int', 'error'],
    ruby: [],
    kotlin: ['Regex', 'RegexOption', 'String', 'Int', 'Boolean'],
    swift: ['String', 'Int', 'Bool', 'NSRegularExpression'],
};

function escapeHtml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

interface Rule {
    re: RegExp;
    cls: string;
}

function buildRules(lang: RegexLang): Rule[] {
    const rules: Rule[] = [];

    // Comments
    if (lang === 'python' || lang === 'ruby') {
        rules.push({ re: /^#.*/, cls: 'tok-cmt' });
    }
    if (lang !== 'python' && lang !== 'ruby') {
        rules.push({ re: /^\/\/.*/, cls: 'tok-cmt' });
        rules.push({ re: /^\/\*[\s\S]*?\*\//, cls: 'tok-cmt' });
    }

    // Strings (quoted) — handle escapes
    // C# verbatim @"..."
    if (lang === 'csharp') {
        rules.push({ re: /^@"(?:[^"]|"")*"/, cls: 'tok-str' });
    }
    // C++ raw R"(...)"
    if (lang === 'cpp' || lang === 'c') {
        rules.push({ re: /^R"\([\s\S]*?\)"/, cls: 'tok-str' });
    }
    // Python raw r"..."
    if (lang === 'python') {
        rules.push({ re: /^r"(?:\\.|[^"\\])*"/, cls: 'tok-str' });
        rules.push({ re: /^r'(?:\\.|[^'\\])*'/, cls: 'tok-str' });
    }
    // Go backtick raw string
    if (lang === 'go' || lang === 'js' || lang === 'ts' || lang === 'kotlin') {
        rules.push({ re: /^`(?:\\.|[^`\\])*`/, cls: 'tok-str' });
    }
    // Standard double / single quoted strings
    rules.push({ re: /^"(?:\\.|[^"\\])*"/, cls: 'tok-str' });
    rules.push({ re: /^'(?:\\.|[^'\\])*'/, cls: 'tok-str' });

    // Regex literal /.../flags  (only JS/TS/Ruby) — must come before division
    if (lang === 'js' || lang === 'ts' || lang === 'ruby') {
        rules.push({ re: /^\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n])+\/[gimsuy]*/, cls: 'tok-re' });
    }

    // Numbers
    rules.push({ re: /^\b\d+(?:\.\d+)?\b/, cls: 'tok-num' });

    // Identifier — decided post-hoc to be keyword / type / function / plain
    rules.push({ re: /^[A-Za-z_$][\w$]*/, cls: '__id' });

    // Punctuation / operators
    rules.push({ re: /^[{}()\[\];,.:?]/, cls: 'tok-pun' });
    rules.push({ re: /^[+\-*/%=<>!&|^~]+/, cls: 'tok-op' });

    // Whitespace
    rules.push({ re: /^\s+/, cls: '__ws' });

    // Anything else — single char fallthrough
    rules.push({ re: /^[\s\S]/, cls: '__raw' });

    return rules;
}

export function highlight(code: string, lang: RegexLang): string {
    const rules = buildRules(lang);
    const kw = new Set(KEYWORDS[lang] ?? []);
    const types = new Set(TYPE_HINTS[lang] ?? []);

    let out = '';
    let i = 0;
    const len = code.length;

    while (i < len) {
        const slice = code.slice(i);
        let matched = false;

        for (const rule of rules) {
            const m = rule.re.exec(slice);
            if (!m) continue;
            const text = m[0];

            if (rule.cls === '__ws') {
                out += text;
            } else if (rule.cls === '__raw') {
                out += escapeHtml(text);
            } else if (rule.cls === '__id') {
                let cls = '';
                if (kw.has(text)) cls = 'tok-kw';
                else if (types.has(text)) cls = 'tok-typ';
                else {
                    // Function call detection: identifier followed by (
                    const next = slice[text.length];
                    if (next === '(') cls = 'tok-fn';
                }
                out += cls
                    ? `<span class="${cls}">${escapeHtml(text)}</span>`
                    : escapeHtml(text);
            } else {
                out += `<span class="${rule.cls}">${escapeHtml(text)}</span>`;
            }

            i += text.length;
            matched = true;
            break;
        }

        if (!matched) {
            out += escapeHtml(code[i]);
            i += 1;
        }
    }

    return out;
}
