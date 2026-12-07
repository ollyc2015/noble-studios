import http from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectRoot, renderPage } from './build.mjs';

const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png', '.mp4':'video/mp4', '.xml':'application/xml', '.txt':'text/plain; charset=utf-8' };
const contained = (root, file) => file === root || file.startsWith(root + path.sep);

export function createServer({ preview = false } = {}) {
  const root = path.join(projectRoot, preview ? 'dist' : 'public');
  return http.createServer(async (req, res) => {
    const finish = (code, message, headers = {}) => res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...headers }).end(req.method === 'HEAD' ? undefined : message);
    if (!['GET', 'HEAD'].includes(req.method)) return finish(405, 'Method not allowed', { Allow: 'GET, HEAD' });
    try {
      let pathname;
      try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
      catch { return finish(400, 'Invalid URL'); }
      if (pathname.includes('\0')) return finish(400, 'Invalid URL');
      let file = path.resolve(root, '.' + pathname);
      if (!contained(root, file)) return finish(403, 'Forbidden');
      if (!preview && (pathname.endsWith('/') || !path.extname(pathname) || pathname.endsWith('.html'))) {
        const relative = pathname.endsWith('.html') ? pathname.slice(1) : path.join(pathname.replace(/^\//, ''), 'index.html');
        const pagesRoot = path.join(projectRoot, 'src/pages');
        const source = await realpath(path.join(pagesRoot, relative));
        if (!contained(pagesRoot, source)) return finish(403, 'Forbidden');
        const body = await renderPage(relative);
        res.writeHead(200, { 'Content-Type': types['.html'], 'Content-Length': Buffer.byteLength(body) });
        return res.end(req.method === 'HEAD' ? undefined : body);
      }
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      file = await realpath(file);
      if (!contained(root, file)) return finish(403, 'Forbidden');
      const info = await stat(file);
      if (!info.isFile()) return finish(404, 'Page not found');
      const headers = { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': info.size };
      let start = 0, end = info.size - 1, status = 200;
      if (req.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (!range || (!range[1] && !range[2])) return finish(416, 'Invalid range', { 'Content-Range': `bytes */${info.size}` });
        start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
        end = range[1] && range[2] ? Math.min(Number(range[2]), end) : end;
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= info.size) return finish(416, 'Invalid range', { 'Content-Range': `bytes */${info.size}` });
        status = 206;
        headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
        headers['Content-Length'] = end - start + 1;
      }
      res.writeHead(status, headers);
      if (req.method === 'HEAD' || info.size === 0) return res.end();
      const stream = createReadStream(file, { start, end });
      stream.on('error', () => res.destroy());
      res.on('close', () => stream.destroy());
      stream.pipe(res);
    } catch (error) {
      if (['ENOENT', 'ENOTDIR'].includes(error.code)) finish(404, 'Page not found');
      else { console.error(error); finish(500, 'Internal server error'); }
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  createServer({ preview: process.argv[2] === 'dist' }).listen(port, '127.0.0.1', () => console.log(`Local: http://localhost:${port}`));
}
