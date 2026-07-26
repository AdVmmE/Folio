# Folio — AI Resume Builder

A fully independent React and Vite resume builder. The application is device-local: resume data and preferences are stored in the browser with `localStorage`.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local address shown in the terminal.

## Production build

```bash
npm run build
npm run preview
```

The deployable static site is generated in `dist/`.

## Deploy it yourself

### Vercel

1. Push this folder to a GitHub repository you own.
2. Import the repository at Vercel.
3. Choose the Vite preset.
4. Build command: `npm run build`
5. Output directory: `dist`

### Netlify

1. Import your GitHub repository in Netlify.
2. Build command: `npm run build`
3. Publish directory: `dist`

### Cloudflare Pages

1. Connect your GitHub repository in Cloudflare Pages.
2. Framework preset: Vite
3. Build command: `npm run build`
4. Build output directory: `dist`

No hosting account, service token, database, or OpenAI key is embedded in this project.
