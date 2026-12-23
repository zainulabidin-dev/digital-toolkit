# Deployment — Digital Toolkit

Digital Toolkit builds to plain static files. There is no server, database
or environment configuration to provision.

## Build

```bash
npm install
npm run build     # typecheck + Vite production build → dist/
npm run preview   # optional: serve dist/ locally to sanity-check
```

## Static hosts

Any of these work with the same two settings — **build command**
`npm run build`, **output directory** `dist`:

- **Vercel** — import the repo; the Vite preset detects both settings.
- **Netlify** — same; no `netlify.toml` needed.
- **Cloudflare Pages** — framework preset "Vite", or set the two fields above.
- **GitHub Pages / any file server** — upload the contents of `dist/`.

## Routing note

Tools are addressed by hash (`#/qr-generator`), so deep links and refreshes
work on every static host with **no rewrite/redirect rules**. If the app is
ever served from a sub-path (e.g. `example.com/toolkit/`), set Vite's `base`
option in `vite.config.ts` to that path and rebuild.

## Environment variables

None. `.env.example` exists only to document that fact. Nothing in the app
reads `import.meta.env` at runtime.

## Pre-deploy checklist

```bash
npm test          # all suites green
npm run build     # exits 0, dist/ produced
npm run preview   # click through each tool once, incl. a phone-width viewport
```
