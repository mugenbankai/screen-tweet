import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { renderTweetPng } from './api/render.js';

const PORT = process.env.PORT || 3000;
const publicDir = path.join(process.cwd(), 'public');

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);

  if (reqUrl.pathname === '/api/render') {
    try {
      let url = reqUrl.searchParams.get('url');
      let theme = reqUrl.searchParams.get('theme') || 'dark';
      let format = reqUrl.searchParams.get('format') || 'card';

      if (req.method === 'POST') {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        url = body.url || url;
        theme = body.theme || theme;
        format = body.format || format;
      }

      if (!url) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Paramètre "url" manquant.' }));
        return;
      }

      const png = await renderTweetPng({ url, theme, format });
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Content-Disposition': 'inline; filename="tweet-card.png"',
      });
      res.end(png);
    } catch (err) {
      res.writeHead(err.statusCode || 500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Serve local.html in local dev if present, otherwise public/index.html
  if (reqUrl.pathname === '/') {
    const localHtml = path.join(process.cwd(), 'local.html');
    const target = fs.existsSync(localHtml) ? localHtml : path.join(publicDir, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(target).pipe(res);
    return;
  }

  const filePath = path.join(publicDir, reqUrl.pathname);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Tweet Card API running at http://localhost:${PORT}`);
});
