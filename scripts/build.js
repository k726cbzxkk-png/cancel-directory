const fs = require("fs");
const path = require("path");

const SITE = "https://cancel-directory.k726cbzxkk.workers.dev";

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const services = JSON.parse(
  fs.readFileSync(path.join(root, "data", "services.json"), "utf8")
);

// Kthen karakteret speciale në tekst të sigurt për HTML
function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Skeleti i përbashkët i çdo faqeje
function layout({ title, description, body, path: pagePath }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${SITE}${pagePath}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE}${pagePath}">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site-header">
    <div class="wrap"><a href="/">Cancel Directory</a></div>
  </header>
  <main class="wrap">
${body}
  </main>
  <footer class="site-footer">
    <div class="wrap">Always confirm on the service's own website. Menus change.</div>
  </footer>
</body>
</html>
`;
}

function servicePage(s) {
  const bars = Array.from(
    { length: 5 },
    (_, i) => `<span${i < s.difficulty ? ' class="on"' : ""}></span>`
  ).join("");

  const steps = s.steps.map((step) => `      <li>${esc(step)}</li>`).join("\n");

  const body = `    <h1>How to cancel ${esc(s.name)}</h1>
    <p class="meta">${esc(s.category)} · Last verified ${esc(s.lastVerified)}</p>
    <a class="button" href="${esc(s.cancelUrl)}" target="_blank" rel="noopener">Open ${esc(s.name)} cancel page</a>
    <div class="difficulty">
      <div class="bars" aria-hidden="true">${bars}</div>
      <span>Difficulty: ${s.difficulty} of 5</span>
    </div>
    <ol class="steps">
${steps}
    </ol>
    <p class="note">${esc(s.notes)}</p>`;

  return layout({
    title: `How to cancel ${s.name}: direct link and steps`,
    description: `Cancel ${s.name} in ${s.steps.length} steps. Direct link to the cancel page.`,
    body,
    path: `/${s.slug}/`,
  });
}

function homePage(list) {
  const items = list
    .map((s) => `      <li><a href="/${esc(s.slug)}/">${esc(s.name)}</a> <span class="meta">${esc(s.category)}</span></li>`)
    .join("\n");

  const body = `    <h1>How to cancel any subscription</h1>
    <p class="meta">Direct links and exact steps. No hunting through menus.</p>
    <ul class="list">
${items}
    </ul>`;

  return layout({
    title: "How to cancel any subscription",
    description: "Step-by-step guides to cancel Netflix, Spotify and other subscriptions.",
    body,
    path: "/",
  });
}

// Shkruaj faqet e shërbimeve
for (const s of services) {
  const dir = path.join(publicDir, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), servicePage(s));
}

// Shkruaj faqen kryesore
const sorted = [...services].sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(publicDir, "index.html"), homePage(sorted));

// Sitemap
const urls = [
  { loc: `${SITE}/`, lastmod: new Date().toISOString().slice(0, 10) },
  ...services.map((s) => ({ loc: `${SITE}/${s.slug}/`, lastmod: s.lastVerified })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemap);

// Robots
fs.writeFileSync(
  path.join(publicDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
);

console.log(`Built ${services.length} service pages + home page + sitemap + robots`);