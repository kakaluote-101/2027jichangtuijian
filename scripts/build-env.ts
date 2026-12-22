import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { ARTICLES } from '../src/data/articles';
import { BRANDS } from '../src/data/brands';

const mode = process.argv[2] === 'prod' ? 'prod' : 'preview';
const ROOT = process.cwd();
const SITE_URL = 'https://2027jichangtuijian.com';
const OUT_DIR = path.join(ROOT, mode === 'prod' ? 'dist-prod' : 'dist-preview');
const INDEXNOW_KEY = '2027jichangtuijian9f4c8e1a7b3d5027';

// Clean target directory
fs.rmSync(OUT_DIR, { recursive: true, force: true });

console.log(`Building VitePress [${mode}] -> ${OUT_DIR}`);
execSync('npx vitepress build docs', {
  stdio: 'inherit',
  env: {
    ...process.env,
    PUBLIC_INDEXABLE: mode === 'prod' ? 'true' : 'false',
    VP_OUT_DIR: mode === 'prod' ? '../dist-prod' : '../dist-preview'
  }
});

if (mode === 'preview') {
  fs.writeFileSync(
    path.join(OUT_DIR, 'robots.txt'),
    'User-agent: *\nDisallow: /\n',
    'utf-8'
  );
  // Ensure no production sitemap/rss/indexnow in preview
  for (const f of ['sitemap.xml', 'rss.xml', `${INDEXNOW_KEY}.txt`]) {
    fs.rmSync(path.join(OUT_DIR, f), { force: true });
  }
  console.log('Preview build complete: robots.txt=Disallow:/, all pages noindex, no prod sitemap.');
  process.exit(0);
}

// PROD post-processing
function walkHtml(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue;
      walkHtml(full, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const htmlFiles = walkHtml(OUT_DIR);
const indexableEntries: Array<{ url: string; lastmod: string }> = [];

for (const file of htmlFiles) {
  const rel = path.relative(OUT_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(file, 'utf-8');
  if (/name="robots"\s+content="[^"]*noindex/i.test(html)) continue;

  let urlPath = '/';
  if (rel === 'index.html') {
    urlPath = '/';
  } else if (rel.endsWith('/index.html')) {
    urlPath = '/' + rel.slice(0, -'index.html'.length);
  } else {
    urlPath = '/' + rel.replace(/\.html$/, '');
  }

  // Extract real dateModified from JSON-LD or default baseline date 2026-12-20
  const dateMatch = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/);
  const lastmod = dateMatch ? dateMatch[1] : '2026-12-20';
  indexableEntries.push({ url: `${SITE_URL}${urlPath}`, lastmod });
}

indexableEntries.sort((a, b) => a.url.localeCompare(b.url));

// 1. sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableEntries
  .map(
    (e) => `  <url>
    <loc>${e.url}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

// 2. robots.txt
fs.writeFileSync(
  path.join(OUT_DIR, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf-8'
);

// 3. rss.xml (48 articles + 8 brand profiles)
const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const rssItems = [
  ...BRANDS.map((b) => ({
    title: `${b.name}机场深度档案`,
    link: `${SITE_URL}${b.profilePath}`,
    desc: b.summary,
    date: `${b.verifiedAt}T08:00:00+08:00`
  })),
  ...ARTICLES.map((a) => ({
    title: a.title,
    link: `${SITE_URL}${a.path}`,
    desc: a.description,
    date: `${a.updatedAt}T08:00:00+08:00`
  }))
];

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>2027机场推荐</title>
    <link>${SITE_URL}/</link>
    <description>2027机场推荐年度套餐基线、品牌档案、网络技术与客户端指南更新源</description>
    <language>zh-CN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems
  .map(
    (i) => `    <item>
      <title>${escapeXml(i.title)}</title>
      <link>${i.link}</link>
      <guid>${i.link}</guid>
      <description>${escapeXml(i.desc)}</description>
      <pubDate>${new Date(i.date).toUTCString()}</pubDate>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(OUT_DIR, 'rss.xml'), rssXml, 'utf-8');

// 4. IndexNow verification key file + local dry-run manifest (NO live submission!)
fs.writeFileSync(path.join(OUT_DIR, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, 'utf-8');
const privateDir = path.join(ROOT, 'private');
if (fs.existsSync(privateDir)) {
  fs.writeFileSync(
    path.join(privateDir, 'indexnow-dry-run.json'),
    JSON.stringify(
      {
        mode: 'local-dry-run-only',
        host: '2027jichangtuijian.com',
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlCount: indexableEntries.length,
        urlList: indexableEntries.map((e) => e.url)
      },
      null,
      2
    ),
    'utf-8'
  );
}

// 5. Cloudflare _headers & Apache .htaccess (V4.3 hardened)
fs.writeFileSync(
  path.join(OUT_DIR, '_headers'),
  `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/sitemap.xml
  Cache-Control: public, max-age=0, must-revalidate

/rss.xml
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=2592000

/logos/*
  Cache-Control: public, max-age=2592000

/404.html
  X-Robots-Tag: noindex, nofollow
`,
  'utf-8'
);

fs.writeFileSync(
  path.join(OUT_DIR, '.htaccess'),
  `Options -Indexes
ErrorDocument 404 /404.html

RewriteEngine On

# 1. Canonical host & HTTPS (uses native Apache %{HTTPS}, never trusts spoofable client X-Forwarded-Proto)
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\.2027jichangtuijian\\.com$ [NC]
RewriteRule ^ https://2027jichangtuijian.com%{REQUEST_URI} [R=301,L,NE,QSA]

# 2. 301 redirect /index.html and /subdir/index.html to clean directory slash FIRST (prevents /index 404)
RewriteCond %{THE_REQUEST} \\s/+(.*?)index\\.html[\\s?] [NC]
RewriteRule ^ /%1 [R=301,L,NE,QSA]

# 3. 301 redirect direct .html requests (except 404.html) to clean canonical URLs without redirect loops
RewriteCond %{THE_REQUEST} \\s/+(.+?)\\.html[\\s?] [NC]
RewriteCond %{REQUEST_URI} !^/404\\.html$ [NC]
RewriteRule ^ /%1 [R=301,L,NE,QSA]

# 4. Internally serve clean URLs from .html files
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME}.html -f
RewriteRule ^(.+?)/?$ $1.html [L]

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  # Enable HSTS only after confirming HTTPS is stable (do NOT add preload unless all subdomains support HTTPS):
  # Header always set Strict-Transport-Security "max-age=31536000"
  <FilesMatch "\\.(html|xml)$">
    Header set Cache-Control "public, max-age=0, must-revalidate"
  </FilesMatch>
</IfModule>
`,
  'utf-8'
);

// Cloudflare Pages _redirects (safe explicit .html -> clean URL rules; Cloudflare natively handles /index.html)
const cfRedirects = [
  '# Cloudflare Pages explicit .html -> clean URL 301 rules (no loop; configure www->apex & pages.dev noindex in CF Rules)',
  ...indexableEntries
    .map((e) => e.url.replace(SITE_URL, ''))
    .filter((p) => p !== '/' && !p.endsWith('/'))
    .map((p) => `${p}.html ${p} 301`)
].join('\n');
fs.writeFileSync(path.join(OUT_DIR, '_redirects'), cfRedirects + '\n', 'utf-8');

// 6. Run Pagefind Chinese full-text search indexing
console.log('Running Pagefind Chinese indexing on dist-prod...');
execSync(`npx pagefind --site "${OUT_DIR}" --output-subdir pagefind`, { stdio: 'inherit' });

console.log(
  `Production build complete: ${indexableEntries.length} indexable URLs in sitemap.xml, ${rssItems.length} RSS items, Pagefind indexed, IndexNow dry-run ready.`
);
