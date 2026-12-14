# Privacy Policy & Contact Us Generator

A config-driven **Next.js + Tailwind CSS** project built for effortless deployment on **Vercel**. Add your app content, logo, and contact details in one file (`site.config.json`) — or configure them visually at `/customize` — and get production-ready **Privacy Policy** (`/privacy-policy`) and **Contact Us** (`/contact`) pages.

## Quick Setup

1. **Add your logo**: Place your logo (e.g. `logo.png` or `logo.svg`) inside `public/`.
2. **Add your content & contact details**: Edit `site.config.json` directly, **or** run the app locally (`npm run dev`), open `/customize`, fill out the form, and click **Download `site.config.json`** to replace the root `site.config.json`.
3. **Hide customizer in production (optional)**: Set `"showCustomizerLink": false` in `site.config.json` if you only want to show Overview, Privacy Policy, and Contact Us in the navigation bar.

## Routes

- `/` — Brand overview & quick links
- `/privacy-policy` (and `/privacy`) — Generated Privacy Policy with Table of Contents, Copy Markdown, and Print/PDF
- `/contact` (and `/contact-us`) — Contact Us page with one-click email copy, direct contact details, social links, and contact form
- `/customize` — Interactive editor with live preview, `site.config.json` export, and **Publish Live Pages** (backed by Vercel Blob)
- `/p/[slug]`, `/p/[slug]/privacy-policy`, `/p/[slug]/contact` — Live hosted URLs for each published site configuration

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

```bash
npx vercel
```
Or push this repository to GitHub and import it in the Vercel dashboard.
