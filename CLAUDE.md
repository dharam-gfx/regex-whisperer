@AGENTS.md

# Regex Whisperer — Project Guide

## Stack
- **Next.js 16** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind CSS v4** (PostCSS plugin, no `tailwind.config.js`)
- **Google Gemini AI** via `@google/generative-ai` for regex generation/explanation
- **motion** (Framer Motion v12) — imported as `from 'motion/react'`

## Environment Setup
Create `.env.local` in the project root:
```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-flash   # optional, overrides model fallback list
```
Without `GEMINI_API_KEY`, the `/api/generate` route returns a 500 error.

## Commands
```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # ESLint
node scripts/build-library.mjs  # rebuild regex library JSON
```

## Pages (`app/`)
| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | Home — AI regex generator (prompt → result → live tester) |
| `/visualizer` | `app/visualizer/page.tsx` | Step-by-step match visualizer with flow diagram |
| `/explain` | `app/explain/page.tsx` | Paste any regex, get token-by-token AI explanation |
| `/diff` | `app/diff/page.tsx` | Compare two patterns on the same input |
| `/library` | `app/library/page.tsx` | 502 copy-ready patterns across 11 languages |
| `/cheatsheet` | `app/cheatsheet/page.tsx` | Regex syntax reference |
| `/regex/[id]` | `app/regex/[id]/page.tsx` | Individual library entry detail + OG image |
| `/api/generate` | `app/api/generate/route.js` | POST `{ prompt, mode }` → Gemini AI; mode: `generate` or `explain` |
| `/llms.txt` | `app/llms.txt/route.ts` | Plain-text sitemap for LLM crawlers |
| `/sitemap.ts` | `app/sitemap.ts` | Next.js sitemap generator |

## Components (`components/`)
| File | Purpose |
|---|---|
| `Panel.tsx` | Base card used on every page. Props: `title`, `accentDotColor?`, `delay?`, `help?`. Header has 3 dots that blink left-to-right in multi-color chaser animation (coral → cyan → mint). Pass `accentDotColor` to override dot 1's color. |
| `HelpTooltip.tsx` | `?` button that opens an animated backdrop modal. Used inside Panel's `help` prop. Props: `title`, `children`. |
| `CheatsheetHelp.tsx` | Client island wrapping `HelpTooltip` for the server-rendered cheatsheet page. |
| `Header.tsx` | Site nav. Desktop (`lg:flex`), hamburger + slide-in sheet below `lg` (1024 px). Logo scales `text-[16px] sm:text-[20px] md:text-[24px] lg:text-[28px]`. |
| `Footer.tsx` | Site footer. Active page links get cyan color + bold + `›` chevron via `usePathname()`. |
| `FaqSection.tsx` | Animated accordion. State: `useState<number \| null>(null)`. Keys on `item.q`. Spring expand/collapse via `height: 'auto'`. |
| `RegexWhispererClient.tsx` | Home page client island — prompt form, result display, live tester. |
| `PromptPanel.tsx` | AI prompt input with example pills and history. |
| `ResultPanel.tsx` | Shows generated regex with copy, share, flags. |
| `LiveTester.tsx` | Real-time input field with match highlights. |
| `RegexVisualizerClient.tsx` | Visualizer page — 5 panels all with `help` tooltips. |
| `RegexExplainerClient.tsx` | Explain page client island. |
| `RegexDiffClient.tsx` | Diff page — "Patterns", "Sample input", "Differences" panels. |
| `RegexLibrary.tsx` | Library page — search, filter, 502 entries. |
| `RegexDisplay.tsx` | Colored tokenized regex display. |
| `ColoredRegex.tsx` | Inline colored regex span using token colors. |
| `PartsList.tsx` | Token-by-token breakdown list. |
| `FlagsRow.tsx` | Row of flag toggle buttons. |
| `ReplacePanel.tsx` | Replacement string input + preview. |
| `TestCasesPanel.tsx` | Add/run test cases with pass/fail badges. |
| `ExamplePills.tsx` | Clickable example prompt chips. |
| `PromptHistory.tsx` | Dropdown of recent prompts. |
| `KeyboardShortcuts.tsx` | Keyboard shortcut cheat-sheet modal. |
| `SavedRegex.tsx` | Saved/bookmarked regex list. |
| `SeoSection.tsx` | SEO text block rendered below the fold. |
| `CopyAsCodeButton.tsx` | Copy regex as code snippet in chosen language. |
| `Spinner.tsx` | Loading spinner. |
| `ThemeToggle.tsx` | Dark/light mode toggle. |

## Lib (`lib/`)
| File | Purpose |
|---|---|
| `types.ts` | Shared types: `RegexResult`, `RegexPart`, `RegexLibraryEntry`, etc. |
| `constants.ts` | `EXAMPLES`, `FAQS` (10 entries, single source of truth for faqSchema), `FLAG_MAP`, `TOKEN_COLORS` |
| `regex-library.json` | 502 regex entries — built by `scripts/build-library.mjs` |
| `tokenize.ts` | Tokenizes a regex string into `RegexPart[]` for coloring and breakdown |
| `highlight.ts` | Match highlighting utilities |
| `redos.ts` | ReDoS (catastrophic backtracking) detection — returns severity badge |

## Key Conventions
- Client components use `"use client"` directive and live in `components/`
- `*Client.tsx` suffix = client component (uses hooks/state)
- All panels use `<Panel>` from `components/Panel.tsx` with optional `help={<HelpTooltip>}` prop
- `FAQS` in `lib/constants.ts` is the single source of truth — `app/layout.tsx` derives `faqSchema` from it
- Tailwind custom color tokens: `text-neon` (#00e5ff), `text-frost`, `text-mist`, `text-mist2`, `bg-surface`, `bg-surface2`, `border-darkline`, `border-darkline2`, `text-coral`, `text-mint`, `text-amethyst`
- Animation: `motion.div` / `AnimatePresence` from `'motion/react'` (not `'framer-motion'`)
- ESLint rules: backslash strings → `String.raw`; `w-[18px]` → `w-4.5`; no array index keys; no functions nested > 4 deep
- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px (nav hamburger threshold)

## SEO / Structured Data (`app/layout.tsx`)
- `title` uses template: `{ default: '...', template: '%s | Regex Whisperer' }`
- 20 keywords in `metadata`
- Three JSON-LD `<Script>` tags: `schema-webapp` (WebApplication + featureList), `schema-faq` (FAQPage derived from `FAQS`), `schema-breadcrumb` (6 routes)
- OG image per library entry via `app/regex/[id]/opengraph-image.tsx`
