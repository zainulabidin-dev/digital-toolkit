# Digital Toolkit

**Small tools. Serious speed.**

Digital Toolkit is a set of seven everyday utilities built by [Zain Ul Abidin](https://zain-studio-omega.vercel.app) with React, TypeScript and Vite. Everything runs in the browser — no sign-up, no uploads, no server — wrapped in a red/teal retro print design.

## Screenshots

![Desktop](docs/screenshots/desktop-main.png)

![Feature view](docs/screenshots/desktop-feature.png)

![Mobile](docs/screenshots/mobile-main.png)



## Tools

| # | Tool | What it does |
| --- | --- | --- |
| 01 | **JSON Formatter** | Format / minify / validate JSON, with key count, depth and the error line pointed out; copy or download `.json` |
| 02 | **Password Generator** | Cryptographically secure passwords (`crypto.getRandomValues`, rejection sampling, guaranteed character classes), length and charset options, entropy-based strength meter |
| 03 | **QR Code Generator** | Text or URL → QR code with size, colour and error-correction options; download as PNG |
| 04 | **Unit Converter** | Length, weight, temperature, data (decimal *and* binary) and speed, with the value shown in every unit at once |
| 05 | **Word Counter** | Words, characters, sentences, paragraphs, unique words, longest word, reading and speaking time, updated as you type |
| 06 | **Colour Palette** | Five-colour palettes from a base hue (retro print, analogous, complementary, triadic, monochrome); click to copy hex, export CSS variables |
| 07 | **Markdown Preview** | Live Markdown rendering via a small hand-written parser that builds a typed AST — raw HTML is shown as text, never executed; only http(s)/mailto links are kept |

Every tool has validation and error states, copy/download where it makes sense, keyboard-accessible controls with visible focus, labelled inputs, and a responsive layout down to phone width. A search box filters the tool index, and each tool has its own hash URL (e.g. `#/qr-generator`) so links can point straight at a tool.

## Stack

| Layer | Tech |
| --- | --- |
| App | React 18, TypeScript (strict), Vite 6 |
| QR encoding | [`qrcode`](https://www.npmjs.com/package/qrcode) (the only runtime dependency besides React) |
| Styling | Hand-written CSS design system — cream paper, ink borders, hard offset shadows, halftone dots |
| Tests | Vitest, covering the pure logic of every tool |

### Why Vite instead of Next.js?

The portfolio cover lists React/Next.js/TypeScript. This project is deliberately built with **React + Vite + TypeScript**: all seven tools are client-side only, with no server data, auth or SEO-critical pages, so a static single-page app is the honest fit — it deploys to any static host, loads instantly, and keeps user input (passwords, JSON, text) entirely on the device. Next.js would add a server runtime this app never uses. The component and TypeScript structure transfers to Next.js unchanged if a future version needs server features.

## Architecture

```
digital-toolkit/
├── src/
│   ├── components/        # ToolShell (printed-card frame), CopyButton
│   ├── hooks/             # useCopy, useHashRoute (tiny hash router)
│   ├── lib/               # clipboard + download helpers
│   ├── styles/            # red/teal retro print design system
│   ├── tools/             # one folder per tool
│   │   ├── registry.ts    # tool catalogue that drives nav + routing
│   │   ├── json-formatter/       logic.ts + JsonFormatter.tsx
│   │   ├── password-generator/   logic.ts + PasswordGenerator.tsx
│   │   ├── qr-generator/         logic.ts + QrGenerator.tsx
│   │   ├── unit-converter/       logic.ts + UnitConverter.tsx
│   │   ├── word-counter/         logic.ts + WordCounter.tsx
│   │   ├── color-palette/        logic.ts + ColorPalette.tsx
│   │   └── markdown-preview/     logic.ts (safe parser) + MarkdownPreview.tsx
│   ├── App.tsx            # masthead, tool index, active tool
│   └── main.tsx
├── tests/                 # Vitest suites for every tool's logic
└── docs/                  # architecture and deployment notes
```

Each tool separates **pure logic** (`logic.ts`, unit-tested, no React) from its **component** (`.tsx`, state + rendering only). Adding a tool means adding one folder and one line in `registry.ts`. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Local setup

Requirements: Node.js 20+.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev
```

No environment variables are required (`.env.example` documents why). Open the URL, pick a tool from the index, or jump straight to one, e.g. http://localhost:5173/#/password-generator.

## Tests and build

```bash
npm test          # Vitest: 35 tests over the seven tools' logic
npm run typecheck # TypeScript strict check
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build locally
```

## Deployment

The build output in `dist/` is plain static files — deploy it to Vercel, Netlify, Cloudflare Pages or any static host with build command `npm run build` and output directory `dist`. Hash routing means no rewrite rules are needed. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Privacy

There is no backend and no analytics. Passwords, JSON, text and QR contents are processed in the tab and never transmitted; closing the tab discards them.

## Author

Built by **Zain Ul Abidin** — Full-Stack / MERN Stack Developer.
Portfolio: https://zain-studio-omega.vercel.app

## Screenshots

Desktop and mobile screenshots and a demo video are showcased with this project on the portfolio: https://zain-studio-omega.vercel.app/projects

