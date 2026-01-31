const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 9990;
const STATIC_DIR = path.join(__dirname, 'static');
const PAGES_DIR = path.join(__dirname, 'pages');

// MIME 类型映射
const MIME_TYPES = {
  '.html': 'text/html',
  '.htm': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.swf': 'application/x-shockwave-flash',
  '.xml': 'text/xml',
  '.txt': 'text/plain',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

const server = http.createServer((req, res) => {
  let url = req.url || '/';

  // 移除查询字符串
  const queryIndex = url.indexOf('?');
  if (queryIndex !== -1) {
    url = url.substring(0, queryIndex);
  }

  // 默认页面
  if (url === '/') {
    url = '/game.html';
  }

  // Try pages directory first for HTML files, then static directory
  let filePath;
  if (url.endsWith('.html')) {
    const pagesPath = path.join(PAGES_DIR, path.basename(url));
    if (fs.existsSync(pagesPath)) {
      filePath = pagesPath;
    } else {
      filePath = path.join(STATIC_DIR, url);
    }
  } else {
    filePath = path.join(STATIC_DIR, url);
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  console.log(`[HTTP] ${req.method} ${url} -> ${filePath}`);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        console.log(`[HTTP] 404 Not Found: ${url}`);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        console.error(`[HTTP] 500 Error: ${err.message}`);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error');
      }
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': data.length,
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[HTTP Server] 启动 http://127.0.0.1:${PORT}`);
  console.log(`[HTTP Server] 静态目录: ${STATIC_DIR}`);
});

module.exports = { server, PORT };
