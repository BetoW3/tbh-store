const http  = require('http');
const https = require('https');
const url   = require('url');

const PORT   = process.env.PORT || 3000;
const APP_ID = 3678970;

// Simple in-memory cache (5 min TTL)
const cache = new Map();
const TTL   = 5 * 60 * 1000;

function steamFetch(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'steamcommunity.com',
      path,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    };
    https.get(options, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(new Error('Invalid JSON from Steam')); }
      });
    }).on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  // CORS headers — allow any origin so your frontend works
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const parsed = url.parse(req.url, true);

  // Health check
  if (parsed.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  // /api/items?start=0&count=100
  if (parsed.pathname === '/api/items') {
    const start = parseInt(parsed.query.start) || 0;
    const count = Math.min(parseInt(parsed.query.count) || 100, 100);
    const cacheKey = `${start}-${count}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.ts < TTL) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(cached.data));
      return;
    }

    try {
      const steamPath = `/market/search/render/?appid=${APP_ID}&start=${start}&count=${count}&search_descriptions=0&sort_column=popular&sort_dir=desc&norender=1`;
      const data = await steamFetch(steamPath);
      cache.set(cacheKey, { ts: Date.now(), data });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch(e) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  // Serve index.html for everything else
  if (parsed.pathname === '/' || parsed.pathname === '/index.html') {
    const fs = require('fs');
    const htmlPath = __dirname + '/public/index.html';
    if (fs.existsSync(htmlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(htmlPath));
    } else {
      res.writeHead(404); res.end('index.html not found');
    }
    return;
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, () => console.log(`TBH Market proxy running on http://localhost:${PORT}`));
