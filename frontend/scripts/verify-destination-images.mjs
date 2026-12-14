import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:13004';
const SHOT_DIR = path.resolve(process.cwd(), '../docs/reports/screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = spawn(
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--remote-debugging-port=9335',
    `--user-data-dir=${path.join(process.env.TEMP || 'C:\\Temp', `tm-img-qa-${Date.now()}`)}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

try {
  let wsUrl = '';
  for (let i = 0; i < 25; i++) {
    try {
      const list = await fetch('http://127.0.0.1:9335/json/list').then(r => r.json());
      const p = list.find(x => x.type === 'page');
      if (p?.webSocketDebuggerUrl) {
        wsUrl = p.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await sleep(300);
  }
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let seq = 1;
  const pending = new Map();
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise(res => {
      const id = seq++;
      pending.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evalJs = async expr =>
    (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }))?.result?.value;

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const routes = ['/', '/explore', '/explore/chua-thien-mu-song-huong', '/explore/dai-noi-hue', '/explore/lang-tu-duc-hue'];
  const hueSrcs = new Set();
  let totalBroken = 0;

  for (const r of routes) {
    await send('Page.navigate', { url: `${BASE}${r}` });
    await sleep(1600);
    const imgs = await evalJs(`Array.from(document.querySelectorAll('img')).map(i => ({
      src: i.getAttribute('src'),
      ok: i.complete && i.naturalWidth > 0,
      w: i.naturalWidth
    }))`);
    const broken = imgs.filter(x => !x.ok).length;
    totalBroken += broken;
    if (r.startsWith('/explore/')) {
      imgs.forEach(x => {
        if (x.src && x.src.includes('/images/destinations/hue/')) hueSrcs.add(x.src);
      });
    }
    console.log(`ROUTE ${r.padEnd(34)} | imgs=${imgs.length} | broken=${broken}`);
    if (r === '/' || r === '/explore/chua-thien-mu-song-huong') {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const fname = r === '/' ? 'img-home-verified.png' : 'img-hue-thien-mu.png';
      fs.writeFileSync(path.join(SHOT_DIR, fname), Buffer.from(shot.data, 'base64'));
    }
  }

  console.log(`HUE_UNIQUE_DETAIL_IMAGES: ${hueSrcs.size}/3 -> ${[...hueSrcs].join(', ')}`);
  ws.close();
  if (totalBroken > 0 || hueSrcs.size !== 3) process.exit(1);
} finally {
  chrome.kill('SIGKILL');
}
