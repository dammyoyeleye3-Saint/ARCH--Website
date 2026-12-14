/** Small local preview server. Binds only to this computer. */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { ROOT } from './build.mjs';

const directory = path.join(ROOT, 'website/dist');
const port = Number(process.env.ARCH_PREVIEW_PORT || 8000);
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.ico': 'image/x-icon'
};
if (!fs.existsSync(path.join(directory, 'index.html'))) {
  console.error('The generated website is missing. Run npm run build first.');
  process.exit(1);
}
const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }); return response.end();
  }
  let relative;
  try { relative = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname); }
  catch { response.writeHead(400); return response.end('Invalid path'); }
  if (relative.endsWith('/')) relative += 'index.html';
  const file = path.resolve(directory, '.' + relative);
  if (!file.startsWith(directory + path.sep) || relative.includes('\\') || relative.includes('\0')) {
    response.writeHead(403); return response.end('Forbidden');
  }
  let stat;
  try {
    stat = fs.statSync(file);
    if (!stat.isFile() || fs.realpathSync(file) !== file) throw new Error('Invalid file');
  } catch { response.writeHead(404); return response.end('Page not found'); }
  const headers = { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  // Byte ranges allow seeking through local video files.
  let start = 0, end = stat.size - 1, status = 200;
  if (request.headers.range) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range);
    if (!match || Number(match[1]) >= stat.size || (match[2] && Number(match[2]) < Number(match[1]))) {
      response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return response.end();
    }
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : end;
    status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
  }
  headers['Content-Length'] = Math.max(0, end - start + 1);
  response.writeHead(status, headers);
  if (request.method === 'HEAD' || stat.size === 0) return response.end();
  fs.createReadStream(file, { start, end }).on('error', () => response.destroy()).pipe(response);
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? `Port ${port} is already in use. Close the other preview, or set ARCH_PREVIEW_PORT to another port.`
    : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`ARCH preview: http://127.0.0.1:${port}/`);
  console.log('Run npm run build after editing content, then refresh. Press Ctrl+C to stop.');
});
