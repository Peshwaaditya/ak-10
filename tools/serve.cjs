// Local static preview. Run npm start from the project root.
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
http
  .createServer((req, res) => {
    let file;
    try {
      const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      file = path.resolve(root, '.' + (url === '/' ? '/index.html' : url));
      if (
        !file.startsWith(root + path.sep) ||
        file.includes('node_modules') ||
        !fs.statSync(file).isFile()
      )
        throw Error();
    } catch {
      res.writeHead(404);
      res.end('File not found');
      return;
    }
    res.setHeader('Content-Type', types[path.extname(file)] || 'text/plain; charset=utf-8');
    fs.createReadStream(file).pipe(res);
  })
  .listen(8080, '127.0.0.1', () => console.log('AK-10 is ready at http://127.0.0.1:8080/'));
