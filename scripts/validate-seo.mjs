import { access, readFile } from "node:fs/promises";

const html = await readFile("index.html", "utf8");
const app = await readFile("src/App.tsx", "utf8");
const robots = await readFile("public/robots.txt", "utf8");
const sitemap = await readFile("public/sitemap.xml", "utf8");
const manifest = JSON.parse(await readFile("public/manifest.json", "utf8"));
const failures = [];

const requireMatch = (pattern, label) => {
  if (!pattern.test(html)) failures.push(`Missing ${label}`);
};

requireMatch(/<title>[^<]{25,65}<\/title>/, "25–65 character title");
requireMatch(/<meta\s+name="description"\s+content="[^"]{120,170}"/, "120–170 character meta description");
requireMatch(/<link\s+rel="canonical"\s+href="https:\/\/[^"]+"[,/]?/, "absolute canonical URL");
requireMatch(/property="og:title"/, "Open Graph title");
requireMatch(/property="og:image"/, "Open Graph image");
requireMatch(/name="twitter:card"/, "Twitter Card");
requireMatch(/name="robots"\s+content="index, follow/, "indexable robots meta");

const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if (!jsonLdBlocks.length) failures.push("Missing JSON-LD");
const schemaTypes = new Set();
for (const block of jsonLdBlocks) {
  try {
    const parsed = JSON.parse(block[1]);
    for (const item of parsed["@graph"] || [parsed]) {
      const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
      types.filter(Boolean).forEach(type => schemaTypes.add(type));
    }
  } catch {
    failures.push("Invalid JSON-LD");
  }
}
for (const type of ["WebApplication", "SoftwareApplication", "Organization", "FAQPage", "BreadcrumbList"]) {
  if (!schemaTypes.has(type)) failures.push(`Missing ${type} schema`);
}

const h1Count = (html.match(/<h1\b/g) || []).length + (app.match(/<h1\b/g) || []).length;
if (h1Count !== 1) failures.push(`Expected exactly one H1, found ${h1Count}`);

const seoSection = html.match(/<section class="seo-home"[\s\S]*?<\/section>\s*<noscript>/)?.[0] || "";
const visibleText = seoSection
  .replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&[a-z]+;/gi, " ")
  .replace(/\s+/g, " ")
  .trim();
const wordCount = visibleText ? visibleText.split(" ").length : 0;
if (wordCount < 1000 || wordCount > 1500) failures.push(`Homepage SEO copy is ${wordCount} words; expected 1000–1500`);

for (const image of app.matchAll(/<img\b[^>]*>/g)) {
  if (!/\balt=/.test(image[0])) failures.push(`Image missing alt text: ${image[0].slice(0, 80)}`);
}

if (!robots.includes("Allow: /") || !robots.includes("Sitemap: https://")) failures.push("robots.txt is incomplete");
if (!sitemap.includes("<urlset") || !sitemap.includes("<loc>https://")) failures.push("sitemap.xml is incomplete");
if (!manifest.name || !manifest.short_name || !manifest.icons?.length) failures.push("manifest.json is incomplete");

for (const file of ["public/favicon.svg", "public/icon-192.png", "public/icon-512.png", "public/icon-maskable-512.png", "public/og.png"]) {
  try {
    await access(file);
  } catch {
    failures.push(`Missing asset: ${file}`);
  }
}

if (failures.length) {
  console.error(failures.map(item => `- ${item}`).join("\n"));
  process.exit(1);
}

console.log(`SEO validation passed (${wordCount} words of indexable homepage copy).`);
