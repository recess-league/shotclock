#!/usr/bin/env node
/*
  Recess League shot clock: network relay (optional, no installs needed).
  Use this when displays run on OTHER computers / video-wall players than the operator console.

    node relay.js            (port 8080)
    PORT=9000 node relay.js  (custom port)

  Operator console:  http://<this-computer-ip>:8080/
  Each display:      http://<this-computer-ip>:8080/?view=display   (add &clocks=3, &cols=2&rows=1, etc.)

  The console pushes state here ~4x a second and on every button press;
  displays receive it instantly over Server-Sent Events and count down locally between updates.
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 8080;
const HTML = path.join(__dirname, 'shotclock.html');
const clients = new Set();
let last = null;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/shotclock.html')) {
    fs.readFile(HTML, (err, buf) => {
      if (err) { res.writeHead(500); return res.end('shotclock.html must sit next to relay.js'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
    return;
  }

  if (url.pathname === '/ping') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ ok: true, displays: clients.size }));
  }

  if (req.method === 'GET' && url.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 1000\n\n');
    if (last) res.write(`data: ${last}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/state') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try { JSON.parse(body); } catch { res.writeHead(400); return res.end(); }
      last = body;
      for (const c of clients) c.write(`data: ${body}\n\n`);
      res.writeHead(204); res.end();
    });
    return;
  }

  res.writeHead(404); res.end();
});

setInterval(() => { for (const c of clients) c.write(': keepalive\n\n'); }, 15000);

server.listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat()
    .filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\nRecess League shot clock relay running\n');
  console.log(`  Console (this computer):  http://localhost:${PORT}/`);
  ips.forEach(ip => console.log(`  Displays (same network):  http://${ip}:${PORT}/?view=display`));
  console.log('\nCtrl+C to stop.\n');
});
