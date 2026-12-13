import { writeFile } from "node:fs/promises";

const siteUrl = "https://groverbespokeindia.com";
const apiUrl = `${siteUrl}/api/v1`;
const staticPaths = [
  "/",
  "/about",
  "/category/men",
  "/category/women",
  "/swatches",
  "/enquire-now",
  "/book-an-appointment",
  "/blog-listing",
  "/terms",
  "/privacy-policy",
];

const xmlEscape = (value) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

const urls = new Set(staticPaths.map((path) => `${siteUrl}${path}`));
const requests = [
  ["/categories?limit=100", (items) => items.forEach((item) => {
    const gender = item.gender === "female" ? "women" : item.gender === "male" ? "men" : "unisex";
    urls.add(`${siteUrl}/category/${gender}/${encodeURIComponent(item.slug)}`);
  })],
  ["/products?limit=100", (items) => items.forEach((item) => urls.add(`${siteUrl}/detail-page/${encodeURIComponent(item.slug)}`))],
  ["/blogs?limit=100", (items) => items.forEach((item) => urls.add(`${siteUrl}/blog-detail/${encodeURIComponent(item.slug)}`))],
];

await Promise.allSettled(requests.map(async ([endpoint, addUrls]) => {
  const response = await fetch(`${apiUrl}${endpoint}`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${endpoint} returned ${response.status}`);
  const payload = await response.json();
  addUrls(payload.data || []);
}));

const lastmod = new Date().toISOString().slice(0, 10);
const entries = [...urls].map((url) => `  <url><loc>${xmlEscape(url)}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

await writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap, "utf8");
console.log(`Generated sitemap with ${urls.size} URLs.`);
