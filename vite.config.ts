import path from 'path';
import http from 'http';
import https from 'https';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const localTestLogPlugin = {
      name: 'local-test-log-plugin',
      configureServer(server: any) {
        server.middlewares.use('/__local_test_log', (req: any, res: any, next: any) => {
          if (req.method !== 'POST') {
            next();
            return;
          }

          let raw = '';
          req.on('data', (chunk: any) => {
            raw += String(chunk);
            if (raw.length > 1024 * 1024) {
              raw = raw.slice(0, 1024 * 1024);
            }
          });

          req.on('end', () => {
            let payload: any = {};
            try {
              payload = raw ? JSON.parse(raw) : {};
            } catch (_err) {
              payload = { parseError: true, raw };
            }

            const line = `[${new Date().toISOString()}] CLIENT_FAILURE ${JSON.stringify(payload)}`;
            console.error(line);

            res.statusCode = 204;
            res.end();
          });
        });
      }
    };

    /** Forward WebDAV requests through the dev server to avoid CORS issues */
    const webdavProxyPlugin = {
      name: 'webdav-proxy-plugin',
      configureServer(server: any) {
        server.middlewares.use('/api/webdav-proxy/', (req: any, res: any, next: any) => {
          // Handle OPTIONS preflight (browser sends this before PROPFIND for cross-origin)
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

          // Extract target URL from request path
          // Connect strips the mount prefix (/api/webdav-proxy/) from req.url,
          // but we check both stripped and non-stripped cases for safety
          const reqPath = req.url || '';
          const mountPoint = '/api/webdav-proxy/';
          const encoded = reqPath.startsWith(mountPoint)
            ? reqPath.substring(mountPoint.length)
            : reqPath.replace(/^\//, '');

          let targetUrl: string;
          try {
            targetUrl = decodeURIComponent(encoded);
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Invalid URL encoding' }));
            return;
          }

          let parsed: URL;
          try {
            parsed = new URL(targetUrl);
          } catch (err: any) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: `Invalid WebDAV target URL: ${err.message}` }));
            return;
          }

          // Collect request body
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            try {
              const body = Buffer.concat(chunks);

              const httpModule = parsed.protocol === 'https:' ? https : http;

              // Clean headers: remove connection header, fix host
              const forwardHeaders: Record<string, string | string[]> = {};
              for (const [key, value] of Object.entries(req.headers)) {
                if (key === 'host' || key === 'connection') continue;
                if (value !== undefined) forwardHeaders[key] = Array.isArray(value) ? value : String(value);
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

              const proxyReq = httpModule.request(options, (proxyRes: any) => {
                const { statusCode, statusMessage, headers: resHeaders } = proxyRes;

                // Add CORS headers to response so it works in production too
                const responseHeaders = {
                  ...resHeaders,
                  'Access-Control-Allow-Origin': '*',
                  'Access-Control-Expose-Headers': 'Content-Type, Content-Length, ETag',
                };

                res.writeHead(statusCode, statusMessage, responseHeaders);
                proxyRes.pipe(res);
              });

              proxyReq.on('error', (err: Error) => {
                console.error('[webdav-proxy] Request error:', err.message);
                if (!res.writableEnded) {
                  res.statusCode = 502;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: err.message }));
                }
              });

              proxyReq.on('timeout', () => {
                console.error('[webdav-proxy] Request timeout');
                proxyReq.destroy(new Error('Request timeout'));
              });

              if (body.length > 0) proxyReq.write(body);
              proxyReq.end();
            } catch (err: any) {
              console.error('[webdav-proxy] Proxy error:', err.message);
              if (!res.writableEnded) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: err.message }));
              }
            }
          });

          req.on('error', (err: any) => {
            console.error('[webdav-proxy] Request body error:', err.message);
            if (!res.writableEnded) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        });
      }
    };

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
		allowedHosts: ['t3001.cqfg.fun', '.cqfg.fun', 'localhost'],
        cors: {
          origin: [
            'https://t3001.cqfg.fun',
            'https://*.cqfg.fun',
            'http://localhost:3001',
          ],
          credentials: true,
        },
        proxy: {
          '/__duomi_proxy': {
            target: 'https://duomiapi.com',
            changeOrigin: true,
            secure: true,
            rewrite: (path: string) => path.replace(/^\/__duomi_proxy/, ''),
          }
        }
      },
      plugins: [react(), localTestLogPlugin, webdavProxyPlugin],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
