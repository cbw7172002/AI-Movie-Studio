import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const STATIC_DIR = path.join(__dirname, 'dist');

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};

function serveStatic(req, res) {
  let filePath = path.join(STATIC_DIR, req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(path.join(STATIC_DIR, 'index.html'), (err2, data2) => {
        if (err2) {
          res.writeHead(500);
          res.end('Internal Server Error');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data2);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function handleWebDAVProxy(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PROPFIND, OPTIONS, HEAD, PUT, DELETE, MKCOL, MOVE, COPY',
      'Access-Control-Allow-Headers': 'Depth, Content-Type, Authorization, If-None-Match, Destination, Overwrite, Lock-Token, Timeout',
      'Access-Control-Max-Age': '86400',
    });
    res.end();
    return;
  }

  const mountPoint = '/api/webdav-proxy/';
  const encoded = req.url.startsWith(mountPoint)
    ? req.url.substring(mountPoint.length)
    : req.url.replace(/^\//, '');

  let targetUrl;
  try {
    targetUrl = decodeURIComponent(encoded);
  } catch {
    res.writeHead(400);
    res.end(JSON.stringify({ error: 'Invalid URL encoding' }));
    return;
  }

  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch (err) {
    res.writeHead(400);
    res.end(JSON.stringify({ error: `Invalid target URL: ${err.message}` }));
    return;
  }

  const httpModule = parsed.protocol === 'https:' ? https : http;

  const chunks = [];
  req.on('data', chunk => chunks.push(chunk));
  req.on('end', () => {
    const body = Buffer.concat(chunks);

    const forwardHeaders = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (key === 'host' || key === 'connection') continue;
      if (value !== undefined) forwardHeaders[key] = Array.isArray(value) ? value[0] : String(value);
    }
    forwardHeaders['host'] = parsed.host;

    const options = {
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: req.method,
      headers: forwardHeaders,
      timeout: 30000,
    };

    const proxyReq = httpModule.request(options, proxyRes => {
      const responseHeaders = {
        ...proxyRes.headers,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'Content-Type, Content-Length, ETag',
      };
      res.writeHead(proxyRes.statusCode, proxyRes.statusMessage, responseHeaders);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', err => {
      console.error('[proxy] Request error:', err.message);
      if (!res.writableEnded) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy(new Error('Request timeout'));
    });

    if (body.length > 0) proxyReq.write(body);
    proxyReq.end();
  });

  req.on('error', err => {
    console.error('[proxy] Body error:', err.message);
    if (!res.writableEnded) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/webdav-proxy/')) {
    handleWebDAVProxy(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
