const fs = require("fs");
const path = require("path");

const SITE = "https://cancel-directory.k726cbzxkk.workers.dev";
const OWNER = "Luis Cepele"; 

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
function layout({ title, description, body, path: pagePath, wide }) {
  const w = wide ? "wrap wrap-wide" : "wrap";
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
    <div class="${w}"><a href="/">Cancel Directory</a></div>
  </header>
  <main class="${w}">
${body}
  </main>
    <footer class="site-footer">
    <div class="${w}">
      <p>© ${new Date().getFullYear()} ${OWNER}. All rights reserved.</p>
      <p>Always confirm on the service's own website. Menus change. Logos are trademarks of their respective owners; this site is not affiliated with them.</p>
    </div>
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

  const logo = logoFor(s);
  const logoHtml = logo
    ? `<img src="${logo}" alt="${esc(s.name)} logo" width="96" height="96">`
    : `<span class="logo-fallback" aria-hidden="true">${esc(s.name.charAt(0))}</span>`;

  const body = `    <div class="service-head">
      <div class="service-info">
        <h1>How to cancel ${esc(s.name)}</h1>
        <p class="meta">${esc(s.category)} · Last verified ${esc(s.lastVerified)}</p>
        <a class="button" href="${esc(s.cancelUrl)}" target="_blank" rel="noopener">Open ${esc(s.name)} cancel page</a>
        <div class="difficulty">
          <div class="bars" aria-hidden="true">${bars}</div>
          <span>Difficulty: ${s.difficulty} of 5</span>
        </div>
      </div>
      <div class="service-logo">${logoHtml}</div>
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

function slugify(t) {
  return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function logoFor(s) {
  for (const ext of ["svg", "png", "webp"]) {
    if (fs.existsSync(path.join(publicDir, "logos", `${s.slug}.${ext}`))) {
      return `/logos/${s.slug}.${ext}`;
    }
  }
  return null;
}

function card(s) {
  const logo = logoFor(s);
  const logoHtml = logo
    ? `<img src="${logo}" alt="${esc(s.name)} logo" width="72" height="72" loading="lazy">`
    : `<span class="logo-fallback" aria-hidden="true">${esc(s.name.charAt(0))}</span>`;
  return `      <a class="card" href="/${esc(s.slug)}/" data-name="${esc(s.name.toLowerCase())}" data-category="${slugify(s.category)}" data-pop="${s.popularity || 0}" data-diff="${s.difficulty}">
        <div class="card-logo">${logoHtml}</div>
        <h2 class="card-name">${esc(s.name)}</h2>
        <p class="card-cta">Cancel ${esc(s.name)} in ${s.steps.length} steps</p>
      </a>`;
}

function homePage(list) {
  const byPop = [...list].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  const cats = [...new Set(list.map((s) => s.category))].sort();
  const chips = [
    `<button class="chip is-active" data-cat="all" aria-pressed="true">All</button>`,
    ...cats.map(
      (c) => `<button class="chip" data-cat="${slugify(c)}" aria-pressed="false">${esc(c)}</button>`
    ),
  ].join("\n      ");

  const body = `    <h1>How to cancel any subscription</h1>
    <p class="meta">Direct links and exact steps. No hunting through menus.</p>

    <div class="search">
      <label class="sr-only" for="search">Search platforms</label>
      <input id="search" type="search" placeholder="Search Netflix, Spotify, Adobe..." autocomplete="off">
    </div>

    <nav class="chips" aria-label="Categories">
      ${chips}
    </nav>

    <div class="toolbar">
      <h2 id="list-title">Most popular</h2>
      <label>Sort by
        <select id="sort">
          <option value="pop">Most popular</option>
          <option value="easy">Easiest first</option>
          <option value="hard">Hardest first</option>
        </select>
      </label>
    </div>

    <div class="grid" id="grid">
${byPop.map(card).join("\n")}
    </div>

    <p id="empty" hidden>No platform found. Try another name.</p>

    <p class="more"><button class="button" id="see-all" type="button">See all</button></p>
    <script src="/app.js" defer></script>`;
    
  return layout({
    title: "How to cancel any subscription",
    description: "Step-by-step guides to cancel Netflix, Spotify and other subscriptions.",
    body,
    path: "/",
    wide: true,
  });
}

// Shkruaj faqet e shërbimeve
for (const s of services) {
  const dir = path.join(publicDir, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), servicePage(s));
}

// Shkruaj faqen kryesore
fs.writeFileSync(path.join(publicDir, "index.html"), homePage(services));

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