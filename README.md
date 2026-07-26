# CVxm — Resume Builder

CVxm is a resume builder I wanted to feel more like a focused design studio than another generic dashboard. You edit your information on one side, watch the finished resume update on the other, and export it when everything feels right.

![CVxm resume builder interface](public/cvxm-preview.png)

## What it can do

- Edit your resume with a live, synchronized preview
- Add work experience, education, skills, projects, certifications, and languages
- Create your own custom resume sections
- Upload a profile photo
- Switch between eight resume templates and multiple accent colors
- Change between A4 and Letter page sizes
- Export a print-ready PDF
- Import and export resume data as JSON
- Undo and redo edits
- Use writing helpers for summaries, experience, and skill suggestions
- Save progress automatically in the browser
- Work comfortably on desktop, tablet, and mobile
- Switch between light and dark modes

## A quick note about privacy

Your resume is stored in your browser using `localStorage`. There is no database, account system, analytics service, or hidden cloud connection in this project.

That means your information stays on the device you are using. Export a JSON backup if you plan to clear your browser data or move your resume to another device.

## Getting started

You will need [Node.js](https://nodejs.org/) version 20 or newer.

```bash
git clone YOUR_REPOSITORY_URL
cd cvMaker
npm install
npm run dev
```

Vite will print a local address in the terminal, usually `http://localhost:5173`.

## Useful commands

```bash
# Start the development version
npm run dev

# Check the code
npm run lint

# Create the production build
npm run build

# Preview the production build locally
npm run preview
```

The finished static site is generated inside the `dist` folder.

## Project structure

```text
cvMaker/
├── public/             Static images and icons
├── src/
│   ├── App.tsx         Resume data, editor, preview, and interactions
│   ├── index.css       Complete visual system and responsive styles
│   └── main.tsx        Application entry point
├── index.html          Page metadata and root element
├── package.json        Scripts and dependencies
└── vite.config.ts      Vite configuration
```

The project is intentionally compact. It is easy to understand today and can be split into smaller components, stores, and templates as it grows.

## Built with

- React
- TypeScript
- Vite
- Framer Motion
- Lucide Icons
- Plain CSS

No paid service or API key is required.

## SEO deployment URL

CVxm uses `https://cv.advxm.space` as its default production URL. If you deploy to another domain, set the `SITE_URL` environment variable in your hosting provider:

```text
SITE_URL=https://your-real-domain.com
```

The production build uses this value for canonical and social URLs, while the prebuild script generates a matching `robots.txt` and `sitemap.xml`. Keeping these URLs consistent prevents search engines from treating deployments as duplicate websites.

You can validate the SEO files and structured data locally with:

```bash
npm run seo:check
```

## Deploying your own copy

First, push the project to a GitHub repository that you own:

```bash
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Then connect that repository to your preferred host.

### Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

### Cloudflare Pages

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`

## Making it yours

A few good places to start:

- Change the sample resume data in `src/App.tsx`
- Adjust the color palette near the top of `src/App.tsx`
- Refine the visual system in `src/index.css`
- Replace `public/og.png` with your own social preview image
- Update the title and description in `index.html`

If you extend the project, keep the experience simple: editing should feel immediate, the preview should remain readable, and exporting should never be stressful.

## Current limitations

- Data is local to one browser and device
- The writing helpers are built-in improvements, not calls to an external AI service
- PDF export uses the browser’s print dialog
- There is no authentication or cloud synchronization yet

Those choices keep CVxm private, fast, and easy to deploy yourself.
