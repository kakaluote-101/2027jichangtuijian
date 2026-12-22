import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const dirArg = process.argv[2] || 'dist-prod';
const portArg = Number(process.argv[3] || 4173);
const ROOT = path.resolve(process.cwd(), dirArg);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream'
};

export function createStaticServer(rootDir: string) {
  return http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let decoded = '/';
    try {
      decoded = decodeURIComponent(rawUrl);
    } catch {
      decoded = rawUrl;
    }

    const safeRel = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    const candidates: string[] = [];

    if (decoded === '/' || decoded === '') {
      candidates.push(path.join(rootDir, 'index.html'));
    } else if (decoded.endsWith('/')) {
      candidates.push(path.join(rootDir, safeRel, 'index.html'));
    } else {
      candidates.push(path.join(rootDir, safeRel));
      candidates.push(path.join(rootDir, `${safeRel}.html`));
      candidates.push(path.join(rootDir, safeRel, 'index.html'));
    }

    for (const filePath of candidates) {
      if (filePath.startsWith(rootDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME[ext] || 'application/octet-stream';
        const compressible = ['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.csv', '.svg'].includes(ext);
        const acceptGzip = (req.headers['accept-encoding'] || '').includes('gzip');
        const cacheHeader =
          decoded.startsWith('/assets/')
            ? 'public, max-age=31536000, immutable'
            : decoded.startsWith('/images/') || decoded.startsWith('/logos/')
              ? 'public, max-age=2592000'
              : 'public, max-age=0, must-revalidate';

        if (compressible && acceptGzip) {
          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Encoding': 'gzip',
            'Cache-Control': cacheHeader,
            Vary: 'Accept-Encoding'
          });
          fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
        } else {
          res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': cacheHeader
          });
          fs.createReadStream(filePath).pipe(res);
        }
        return;
      }
    }

    const notFoundPath = path.join(rootDir, '404.html');
    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow'
    });
    if (fs.existsSync(notFoundPath)) {
      fs.createReadStream(notFoundPath).pipe(res);
    } else {
      res.end('404 Not Found');
    }
  });
}

if (process.argv[1] && process.argv[1].endsWith('serve-static.ts')) {
  const server = createStaticServer(ROOT);
  server.listen(portArg, '127.0.0.1', () => {
    console.log(`Static preview server running at http://127.0.0.1:${portArg}/ (${ROOT})`);
  });
}
