// Мини-сервер для собранной папки dist (без зависимостей).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.json': 'application/json' };

export function startServer(root = new URL('../dist/', import.meta.url).pathname, port = 0) {
  return new Promise((res) => {
    const srv = createServer(async (req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = join(root, normalize(p).replace(/^(\.\.[/\\])+/, ''));
      try {
        const body = await readFile(file);
        rsp.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
        rsp.end(body);
      } catch { rsp.writeHead(404); rsp.end('404'); }
    });
    srv.listen(port, '127.0.0.1', () => res({ url: `http://127.0.0.1:${srv.address().port}`, close: () => srv.close() }));
  });
}
