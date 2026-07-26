import { mkdir, writeFile } from "node:fs/promises";

const siteUrl = (process.env.SITE_URL || "https://cv.advxm.space").replace(/\/+$/, "");
if (!/^https:\/\/[^/]+/.test(siteUrl)) {
  throw new Error("SITE_URL must be an absolute HTTPS origin, for example https://cvxm.example.com");
}
const today = new Date().toISOString().slice(0, 10);

const robots = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
Host: ${new URL(siteUrl).host}
`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}/" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/" />
  </url>
</urlset>
`;

await mkdir("public", { recursive: true });
await Promise.all([
  writeFile("public/robots.txt", robots, "utf8"),
  writeFile("public/sitemap.xml", sitemap, "utf8"),
]);

console.log(`SEO crawl files generated for ${siteUrl}`);
