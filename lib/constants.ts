export const EXAMPLES = [
  { label: 'email address', prompt: 'match a valid email address' },
  { label: 'hex color', prompt: 'hex color codes like #ff0000 or #abc' },
  { label: 'URL', prompt: 'match a URL starting with http or https' },
  { label: 'date YYYY-MM-DD', prompt: 'match a date in YYYY-MM-DD format' },
  { label: 'capitalized words', prompt: 'find words that start with a capital letter' },
  { label: 'IPv4 address', prompt: 'match an IPv4 address like 192.168.1.1' },
] as const;

export const FLAG_MAP: Record<string, string> = {
  g: 'global — find all matches',
  i: 'case insensitive',
  m: 'multiline',
  s: 'dotAll — dot matches newlines',
  u: 'unicode mode',
};

/**
 * Token colors referenced as CSS variables so globals.css can
 * provide different values in light vs dark mode.
 * Falls back to the var() if CSS variable not set.
 */
export const TOKEN_COLORS: Record<string, string> = {
  anchor:  'var(--token-anchor,  #ff6b9d)',
  group:   'var(--token-group,   #c084fc)',
  class:   'var(--token-class,   #60d8e8)',
  quant:   'var(--token-quant,   #fcd34d)',
  literal: 'var(--token-literal, #86efac)',
  special: 'var(--token-special, #fb923c)',
  flag:    'var(--token-flag,    #a5b4fc)',
};

export const FAQS = [
  {
    q: 'What is a regex generator?',
    a: 'A regex generator automatically creates regular expression patterns from a plain-English description, removing the need to memorize complex syntax.',
  },
  {
    q: 'How do I convert text to regex?',
    a: 'Type a description like "match a valid email address" and click "Whisper it". The AI generates the pattern with a full token-by-token explanation and a live tester.',
  },
  {
    q: 'What is the Regex Visualizer?',
    a: 'The Visualizer animates how your regex engine scans input text character-by-character. It shows a flow diagram of every token, a token breakdown panel, pattern stats, a replace preview, and a test-cases runner — all updating live as you type.',
  },
  {
    q: 'How does the Explain page work?',
    a: 'Paste any existing regex (with or without / delimiters) and the AI decodes every token in plain English — ideal for understanding patterns you found online or inherited from legacy code.',
  },
  {
    q: 'What is Regex Diff?',
    a: 'Regex Diff lets you paste two patterns and a sample input. It shows which strings each pattern matches, a side-by-side per-line comparison, and three buckets — "Only A", "Both", "Only B" — so you can quickly see which pattern is more permissive or precise.',
  },
  {
    q: 'What is in the Regex Library?',
    a: 'The Library contains 502 production-ready patterns covering email, URL, date, phone, password, IP address, credit card and many more categories. Every entry includes copy-ready code snippets in JavaScript, TypeScript, Python, Java, C#, C++, C, Go, Ruby, Kotlin and Swift.',
  },
  {
    q: 'What does ReDoS detection do?',
    a: 'ReDoS (Regular Expression Denial of Service) occurs when a pattern with nested quantifiers can take exponential time on certain inputs. The Visualizer automatically warns you with a severity badge when it detects potentially catastrophic backtracking in your pattern.',
  },
  {
    q: 'Can I share a regex with someone?',
    a: 'Yes. The Visualizer and the home generator both have a "share link" button that copies a URL containing the pattern, flags and test input — so anyone opening the link sees exactly the same state.',
  },
  {
    q: 'Is Regex Whisperer free to use?',
    a: 'Yes. Regex Whisperer is 100% free — no account, no subscription, no limits.',
  },
  {
    q: 'Does it support all regex formats?',
    a: 'It generates JavaScript-compatible regex, which works in most modern languages including Python, Java, PHP, and Ruby with minor adjustments. The Cheatsheet covers every flag and construct across these dialects.',
  },
];
