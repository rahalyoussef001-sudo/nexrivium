import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const baseDir = fileURLToPath(new URL('../', import.meta.url));

const routes = {
  '/': 'design/nexrivium-home-v3.html',
  '/home': 'design/nexrivium-home-v3.html',
  '/article': 'design/nexrivium-unified-article-v3.html',
  '/admin': 'design/nexrivium-admin-v3.html',
  '/admin-v3': 'design/nexrivium-admin-v3.html',
  '/admin-v3.html': 'design/nexrivium-admin-v3.html',
  '/v1': 'design/nexrivium-unified-article-v1.html',
  '/home-v2': 'design/nexrivium-home-v2.html',
  '/article-v2': 'design/nexrivium-unified-article-v2.html'
};

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = createServer(async (request, response) => {
  try {
    const rawUrl = request.url || '/';
    const cleanUrl = rawUrl.split('?')[0].replace(/\/$/, '') || '/';

    // 1. Matched routes
    if (routes[cleanUrl]) {
      const filePath = join(baseDir, routes[cleanUrl]);
      const html = await readFile(filePath);
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(html);
      return;
    }

    // 2. Static files (public/ or design/)
    let relPath = cleanUrl.replace(/^\//, '');
    let filePath = join(baseDir, 'public', relPath);
    let ext = extname(filePath).toLowerCase();

    try {
      const data = await readFile(filePath);
      const mime = mimeTypes[ext] || 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
      response.end(data);
      return;
    } catch {
      // Try inside design/
      try {
        filePath = join(baseDir, 'design', relPath);
        ext = extname(filePath).toLowerCase();
        const data = await readFile(filePath);
        const mime = mimeTypes[ext] || 'application/octet-stream';
        response.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
        response.end(data);
        return;
      } catch {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found: ' + cleanUrl);
      }
    }
  } catch (err) {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Server Error: ' + err.message);
  }
});

const PORT = 4380;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    const altPort = 4381;
    server.listen(altPort, '127.0.0.1', () => {
      console.log(`Port 4380 in use, running preview on: http://127.0.0.1:${altPort}`);
    });
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Article design preview running at: http://127.0.0.1:${PORT}`);
  console.log(`Admin V3 preview available at: http://127.0.0.1:${PORT}/admin`);
});
