// 確認用の小さなサーバー。GitHub Pages と同じように、無いURLには 404.html を返す
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const PRIVATE = ['docs-private', '.git', '.claude'];

export function serve(port = 0) {
  const server = createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '');
    if (path === '' || path === '.') path = 'index.html';
    const send = async (file, status) => {
      const body = await readFile(join(ROOT, file));
      const type = TYPES[extname(file)] ?? 'application/octet-stream';
      res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': type.startsWith('image/') ? 'max-age=600' : 'no-store' }).end(body);
    };
    try {
      if (path.startsWith('..') || PRIVATE.includes(path.split(sep)[0])) throw new Error('private');
      await send(path, 200);
    } catch {
      await send('404.html', 404);
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT) || 4173);
  console.log(`http://localhost:${server.address().port}/`);
}
