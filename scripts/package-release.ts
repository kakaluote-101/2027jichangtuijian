import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import archiver from 'archiver';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');

if (!fs.existsSync(PROD_DIR)) {
  console.error('dist-prod/ not found. Run npm run build:prod first.');
  process.exit(1);
}

function createZip(outputPath: string, addEntries: (archive: archiver.Archiver) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    out.on('close', () => resolve());
    archive.on('error', reject);
    archive.pipe(out);
    addEntries(archive);
    archive.finalize();
  });
}

function sha256File(filePath: string): string {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

const SOURCE_ZIP = path.join(ROOT, '2027jichangtuijian-com-github-source-v4.3-final.zip');
const APACHE_ZIP = path.join(ROOT, '2027jichangtuijian-com-apache-v4.3-final.zip');
const CF_ZIP = path.join(ROOT, '2027jichangtuijian-com-cloudflare-pages-v4.3-final.zip');

// 1. GitHub Source Package (strictly excluding node_modules, dist-*, private, cache, zips)
await createZip(SOURCE_ZIP, (archive) => {
  archive.glob('**/*', {
    cwd: ROOT,
    dot: true,
    ignore: [
      'node_modules/**',
      'dist-preview/**',
      'dist-prod/**',
      'docs/.vitepress/cache/**',
      'docs/.vitepress/dist/**',
      'private/**',
      'release/**',
      '*.zip',
      'SHA256SUMS*.txt'
    ]
  });
});

// 2. Apache Static Package (includes .htaccess & 404.html, excludes _headers & _redirects)
await createZip(APACHE_ZIP, (archive) => {
  archive.glob('**/*', {
    cwd: PROD_DIR,
    dot: true,
    ignore: ['_headers', '_redirects']
  });
});

// 3. Cloudflare Pages Static Package (includes _headers, _redirects & 404.html, excludes .htaccess)
await createZip(CF_ZIP, (archive) => {
  archive.glob('**/*', {
    cwd: PROD_DIR,
    dot: true,
    ignore: ['.htaccess']
  });
});

const sums = [SOURCE_ZIP, APACHE_ZIP, CF_ZIP].map((p) => `${sha256File(p)}  ${path.basename(p)}`).join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'SHA256SUMS-v4.3.txt'), sums, 'utf-8');

console.log('=== RELEASE PACKAGES GENERATED ===');
console.log(sums);
