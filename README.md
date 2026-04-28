<div align="center">

# 🪄 Regex Whisperer

**Turn plain English into production-ready regular expressions — instantly.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-00e5ff?style=flat-square)](LICENSE)

</div>

---

## ✨ What is Regex Whisperer?

Regex Whisperer is an AI-powered regex toolkit that eliminates the pain of writing regular expressions. Describe what you want to match in plain English and instantly get a working pattern — with a live tester, step-by-step visualizer, token explainer, diff tool, and a library of 502 copy-ready patterns.

> No account. No subscription. No limits. 100% free.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🤖 **AI Generator** | Type a description like *"match a valid email address"* and get a regex with a full token-by-token explanation |
| 🎬 **Visualizer** | Watch your pattern scan input character-by-character with a live flow diagram and match highlights |
| 🔍 **Explainer** | Paste any regex and get every token decoded in plain English |
| ⚖️ **Diff Tool** | Compare two patterns on the same input — see "Only A", "Both", "Only B" buckets side-by-side |
| 📚 **Library** | 502 production-ready patterns with copy-ready code in **11 languages** |
| 📖 **Cheatsheet** | Full syntax reference for flags and constructs across dialects |
| ⚠️ **ReDoS Detection** | Automatic catastrophic-backtracking detection with severity badge |
| 🔗 **Shareable URLs** | Every pattern, flag, and test input is encoded in the URL — share with one click |

---

## 🛠️ Tech Stack

- **[Next.js 16](https://nextjs.org)** — App Router, server components, dynamic OG images
- **[React 19](https://react.dev)** — Latest concurrent features
- **[TypeScript 5](https://www.typescriptlang.org)** — Strict mode throughout
- **[Tailwind CSS v4](https://tailwindcss.com)** — PostCSS plugin, custom design tokens
- **[Framer Motion v12](https://motion.dev)** — Fluid animations across every panel
- **[Google Gemini AI](https://ai.google.dev)** — Powers regex generation and explanation

---

## 📦 Getting Started

### Prerequisites
- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) (free tier available)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/regex-whisperer.git
cd regex-whisperer

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# → Add your GEMINI_API_KEY to .env.local
```

### Environment Variables

Create `.env.local` in the project root:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-flash   # optional — overrides model fallback list
```

### Run

```bash
npm run dev      # development server → http://localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

---

## 🗂️ Project Structure

```
regex-whisperer/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home — AI generator
│   ├── visualizer/         # Step-by-step match visualizer
│   ├── explain/            # Token-by-token explainer
│   ├── diff/               # Pattern diff tool
│   ├── library/            # 502-pattern library
│   ├── cheatsheet/         # Syntax reference
│   └── api/generate/       # Gemini AI route (generate + explain)
├── components/             # Reusable UI components (23 total)
├── lib/
│   ├── constants.ts        # EXAMPLES, FAQS, FLAG_MAP, TOKEN_COLORS
│   ├── types.ts            # Shared TypeScript types
│   ├── tokenize.ts         # Regex tokenizer
│   ├── redos.ts            # ReDoS vulnerability detector
│   └── regex-library.json  # 502 regex entries
└── scripts/
    └── build-library.mjs   # Rebuild regex library JSON
```

---

## 📋 Code Snippets — 11 Languages

Every library pattern ships with ready-to-paste code in:

`JavaScript` · `TypeScript` · `Python` · `Java` · `C#` · `C++` · `C` · `Go` · `Ruby` · `Kotlin` · `Swift`

---

## 🤝 Contributing

Contributions are welcome! To add patterns to the library, edit the source data and run:

```bash
node scripts/build-library.mjs
```

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ using Next.js + Google Gemini AI

</div>
