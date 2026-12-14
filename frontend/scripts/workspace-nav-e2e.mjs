import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:13003';
const CHROME_PATH =
  process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.resolve(process.cwd(), '../docs/reports/screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const WORKSPACE_FLOW = [
  '/app/dashboard',
  '/app/explore',
  '/app/map',
  '/app/stays',
  '/app/ai-planner',
  '/app/trips',
  '/app/favorites',
  '/app/budget',
  '/app/split',
  '/app/checklist',
  '/app/community',
  '/app/pricing',
  '/app/billing/credits',
  '/app/billing/history',
  '/app/profile',
  '/app/settings',
  '/app/dashboard',
];

const VIEWPORTS = [
  { w: 360, h: 800 },
  { w: 390, h: 844 },
  { w: 768, h: 1024 },
  { w: 1280, h: 800 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function createCdpClient(port) {
  let wsUrl = '';
  for (let i = 0; i < 30; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
      const page = list.find(t => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await sleep(300);
  }
  if (!wsUrl) throw new Error('Chrome CDP not reachable');

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res);
    ws.addEventListener('error', rej);
  });

  let seq = 1;
  const pending = new Map();
  const events = [];

  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = seq++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evalJs = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'JS eval error');
    return r.result?.value;
  };

  return { ws, send, evalJs, events };
}

async function run() {
  const cdpPort = 9333;
  const userDataDir = path.join(process.env.TEMP || 'C:\\Temp', `tm-nav-e2e-${Date.now()}`);
  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const report = {
    steps: [],
    aiDraftPersistence: null,
    responsive: [],
    jsErrors: [],
    http5xx: [],
    screenshots: [],
  };

  try {
    const { ws, send, evalJs, events } = await createCdpClient(cdpPort);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const navAndWait = async url => {
      await send('Page.navigate', { url });
      await sleep(1100);
    };

    // 1. Register & Login via real browser fetch (same-origin cookie)
    await navAndWait(`${FRONTEND_URL}/login`);
    const email = `nav_e2e_${Date.now()}@tripmate.test`;
    const authRes = await evalJs(`(async () => {
      const c1 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
      const r1 = await fetch('/api/auth/register', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', [c1.headerName]: c1.token },
        body: JSON.stringify({ name: 'Nav E2E User', email: '${email}', password: 'Password123!' })
      });
      const c2 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
      const r2 = await fetch('/api/auth/login', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', [c2.headerName]: c2.token },
        body: new URLSearchParams({ username: '${email}', password: 'Password123!' }).toString()
      });
      return { reg: r1.status, login: r2.status };
    })()`);
    if (authRes.login !== 200) throw new Error(`Login failed: ${JSON.stringify(authRes)}`);

    // 2. Navigate to /app/dashboard and click through all 17 sidebar routes via Next.js Link!
    await navAndWait(`${FRONTEND_URL}/app/dashboard`);

    for (let i = 0; i < WORKSPACE_FLOW.length; i++) {
      const target = WORKSPACE_FLOW[i];
      if (i > 0) {
        const clicked = await evalJs(`(() => {
          const link = document.querySelector('aside[aria-label="Thanh điều hướng không gian làm việc"] a[href="${target}"]');
          if (link) { link.click(); return true; }
          return false;
        })()`);
        if (!clicked) {
          await navAndWait(`${FRONTEND_URL}${target}`);
        } else {
          await sleep(850);
        }
      }

      const state = await evalJs(`(() => {
        const aside = document.querySelector('aside[aria-label="Thanh điều hướng không gian làm việc"]');
        const header = document.querySelector('header');
        const footer = document.querySelector('footer');
        const activeLink = aside ? aside.querySelector('a[aria-current="page"]') : null;
        const breadcrumb = header ? header.querySelector('nav[aria-label="Breadcrumb"]')?.textContent?.trim() : '';
        return {
          path: window.location.pathname,
          hasSidebar: Boolean(aside),
          hasTopbar: Boolean(header),
          hasPublicFooter: Boolean(footer),
          activeHref: activeLink ? activeLink.getAttribute('href') : null,
          breadcrumb: breadcrumb || ''
        };
      })()`);

      const pass =
        state.path === target &&
        state.hasSidebar &&
        state.hasTopbar &&
        !state.hasPublicFooter &&
        state.activeHref === target;

      report.steps.push({ step: i + 1, target, pass, ...state });

      if (['/app/stays', '/app/map', '/app/pricing'].includes(target)) {
        const shotName = `nav-${target.replace(/\//g, '-').slice(1)}.png`;
        const { data } = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(SHOT_DIR, shotName), Buffer.from(data, 'base64'));
        report.screenshots.push(shotName);
      }
    }

    // 3. Test AI Questionnaire Draft Persistence (Step 1 -> Step 3 + Phú Quốc -> /app/stays -> back to /app/ai-planner)
    await evalJs(`document.querySelector('aside a[href="/app/ai-planner"]')?.click()`);
    await sleep(900);
    await evalJs(`(() => {
      const destInput = document.querySelector('input[placeholder*="Đà Lạt"], input[value="Đà Lạt"]');
      if (destInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(destInput, 'Phú Quốc');
        destInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const nextBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Tiếp tục'));
      if (nextBtn) nextBtn.click();
    })()`);
    await sleep(350);
    await evalJs(`(() => {
      const nextBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Tiếp tục'));
      if (nextBtn) nextBtn.click();
    })()`);
    await sleep(350);

    // Navigate away to /app/stays via Sidebar, then come back to /app/ai-planner
    await evalJs(`document.querySelector('aside a[href="/app/stays"]')?.click()`);
    await sleep(750);
    await evalJs(`document.querySelector('aside a[href="/app/ai-planner"]')?.click()`);
    await sleep(850);

    const draftCheck = await evalJs(`(() => {
      const keys = Object.keys(window.localStorage).filter(k => k.startsWith('tripmate_ai_draft_u_'));
      const raw = keys.length ? JSON.parse(window.localStorage.getItem(keys[0])) : null;
      const bodyText = document.body.innerText;
      return {
        hasDraftKey: keys.length === 1,
        savedStep: raw?.step || null,
        savedDestination: raw?.form?.destination || null,
        uiShowsStep3: bodyText.includes('Bước 3 / 9') || bodyText.includes('Phong cách')
      };
    })()`);

    report.aiDraftPersistence = {
      pass: draftCheck.hasDraftKey && draftCheck.savedStep === 3 && draftCheck.savedDestination === 'Phú Quốc',
      ...draftCheck,
    };

    const { data: aiShot } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, 'nav-app-ai-draft.png'), Buffer.from(aiShot, 'base64'));
    report.screenshots.push('nav-app-ai-draft.png');

    // 4. Responsive overflow test across 6 viewports on /app/stays & /app/dashboard
    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: vp.w < 768,
      });
      for (const route of ['/app/dashboard', '/app/stays']) {
        await navAndWait(`${FRONTEND_URL}${route}`);
        const ov = await evalJs(`(() => ({
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth
        }))()`);
        report.responsive.push({
          viewport: `${vp.w}x${vp.h}`,
          route,
          overflowPx: Math.max(0, ov.scrollW - ov.clientW),
          pass: ov.scrollW <= ov.clientW + 2,
        });
      }
    }

    for (const ev of events) {
      if (ev.method === 'Runtime.exceptionThrown') {
        report.jsErrors.push(ev.params?.exceptionDetails?.text || 'exception');
      }
      if (ev.method === 'Network.responseReceived' && ev.params?.response?.status >= 500) {
        report.http5xx.push(`${ev.params.response.status} ${ev.params.response.url}`);
      }
    }

    ws.close();
  } finally {
    chrome.kill('SIGKILL');
  }

  const passedSteps = report.steps.filter(s => s.pass).length;
  const passedResp = report.responsive.filter(r => r.pass).length;
  console.log(`WORKSPACE_NAV_STEPS: ${passedSteps}/${report.steps.length}`);
  console.log(`AI_DRAFT_PERSISTENCE: ${JSON.stringify(report.aiDraftPersistence)}`);
  console.log(`RESPONSIVE_CHECKS: ${passedResp}/${report.responsive.length}`);
  console.log(`JS_ERRORS: ${report.jsErrors.length} | HTTP_5XX: ${report.http5xx.length}`);
  console.log(`SCREENSHOTS: ${report.screenshots.join(', ')}`);

  if (passedSteps !== report.steps.length || !report.aiDraftPersistence?.pass || passedResp !== report.responsive.length || report.jsErrors.length > 0 || report.http5xx.length > 0) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(1);
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
