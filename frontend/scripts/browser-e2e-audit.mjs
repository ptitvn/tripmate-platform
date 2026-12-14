import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const SCREENSHOT_DIR = path.resolve(process.cwd(), '../docs/reports/screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.networkFailures = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(msg.params?.exceptionDetails?.text || 'Uncaught exception');
      } else if (msg.method === 'Console.messageAdded') {
        const m = msg.params?.message;
        if (m?.level === 'error') this.consoleErrors.push(m.text);
      } else if (msg.method === 'Network.responseReceived') {
        const res = msg.params?.response;
        if (res && res.status >= 500) {
          this.networkFailures.push(`${res.status} ${res.url}`);
        }
      }
    });
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('Console.enable');
    await this.send('Network.enable');
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async setViewport(width, height = 900) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
  }

  async goto(route, waitMs = 1200) {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.networkFailures = [];
    await this.send('Page.navigate', { url: `${BASE_URL}${route}` });
    await new Promise((r) => setTimeout(r, waitMs));
  }

  async evalJs(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res?.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'JS eval error');
    }
    return res?.result?.value;
  }

  async screenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, filename), Buffer.from(res.data, 'base64'));
  }

  close() {
    this.ws.close();
  }
}

async function run() {
  const targets = await (await fetch(`${CDP_URL}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error('No CDP page target found');
  }

  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();

  const report = {
    viewportsTested: [360, 390, 768, 1024, 1280, 1440, 1920],
    responsiveChecks: [],
    routeChecks: [],
    e2eSteps: [],
    screenshots: [],
  };

  // 1. Responsive overflow check across ALL 7 viewports on key public & app routes
  const responsiveRoutes = ['/', '/explore', '/map', '/stays', '/community'];
  for (const vp of report.viewportsTested) {
    await cdp.setViewport(vp, 900);
    for (const r of responsiveRoutes) {
      await cdp.goto(r, 900);
      const metrics = await cdp.evalJs(`({
        title: document.title,
        textLen: (document.body.innerText || '').trim().length,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        brokenImgs: Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).length
      })`);
      const overflowPx = metrics.scrollWidth - metrics.clientWidth;
      report.responsiveChecks.push({
        route: r,
        viewport: vp,
        overflowPx,
        brokenImgs: metrics.brokenImgs,
        textLen: metrics.textLen,
        consoleErrors: cdp.consoleErrors.length,
        pageErrors: cdp.pageErrors.length,
        http5xx: cdp.networkFailures.length,
        pass: overflowPx <= 2 && metrics.textLen > 20 && cdp.pageErrors.length === 0 && cdp.networkFailures.length === 0,
      });
    }
  }

  await cdp.setViewport(1440, 900);
  await cdp.goto('/', 1000);
  await cdp.screenshot('home-1440.png');
  report.screenshots.push('home-1440.png');

  await cdp.goto('/explore', 1200);
  await cdp.screenshot('explore-1440.png');
  report.screenshots.push('explore-1440.png');

  // 2. REAL Full-Stack E2E User Journey inside Browser Session
  const email = `e2e-${Date.now()}@tripmate.vn`;
  const e2eResult = await cdp.evalJs(`(async () => {
    const steps = [];
    const csrf1 = await (await fetch('/api/auth/csrf', { credentials: 'include' })).json();
    const hdr = csrf1.headerName || 'X-CSRF-TOKEN';

    const reg = await fetch('/api/auth/register', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hdr]: csrf1.token },
      body: JSON.stringify({ name: 'E2E Browser User', email: '${email}', password: 'StrongPass123!' })
    });
    steps.push({ step: 'Register', status: reg.status, pass: reg.status === 201 || reg.status === 200 });

    const csrf2 = await (await fetch('/api/auth/csrf', { credentials: 'include' })).json();
    const form = new URLSearchParams({ username: '${email}', password: 'StrongPass123!' });
    const login = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', [csrf2.headerName || hdr]: csrf2.token },
      body: form.toString()
    });
    steps.push({ step: 'Login', status: login.status, pass: login.status === 200 });

    const csrf3 = await (await fetch('/api/auth/csrf', { credentials: 'include' })).json();
    const token = csrf3.token;
    const hName = csrf3.headerName || hdr;

    const me = await (await fetch('/api/auth/me', { credentials: 'include' })).json();
    steps.push({ step: 'Get /api/auth/me', status: 200, pass: me?.email === '${email}' });

    // Create real Trip
    const tripRes = await fetch('/api/trips', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({
        title: 'E2E Đà Lạt 3N2Đ',
        destination: 'Đà Lạt',
        startDate: '2026-12-20',
        endDate: '2026-12-22',
        budgetVnd: 5000000
      })
    });
    const trip = await tripRes.json();
    steps.push({ step: 'Create Trip', status: tripRes.status, pass: tripRes.status === 201 && Boolean(trip?.id) });

    // Add 2 members
    const m1 = await fetch('/api/trips/' + trip.id + '/members', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({ name: 'An' })
    });
    const m2 = await fetch('/api/trips/' + trip.id + '/members', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({ name: 'Bình' })
    });
    const detail = await m2.json();
    const members = detail.members || [];
    steps.push({ step: 'Add Trip Members', status: m2.status, pass: members.length >= 2 });

    // Set Budget & Add Expense (EQUAL split)
    const bud = await fetch('/api/trips/' + trip.id + '/budget', {
      method: 'PUT', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({ totalBudgetVnd: 5000000, reserveBudgetVnd: 500000, currency: 'VND' })
    });
    steps.push({ step: 'Set Budget', status: bud.status, pass: bud.status === 200 });

    const exp = await fetch('/api/trips/' + trip.id + '/finance/expenses', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({
        title: 'Lẩu gà lá é', category: 'FOOD', amountVnd: 600000, currency: 'VND',
        paidByMemberId: members[0].id, splitMethod: 'EQUAL',
        participants: [{ memberId: members[0].id }, { memberId: members[1].id }],
        idempotencyKey: 'e2e-exp-1'
      })
    });
    steps.push({ step: 'Create Split Expense', status: exp.status, pass: exp.status === 201 });

    const bal = await (await fetch('/api/trips/' + trip.id + '/finance/balances', { credentials: 'include' })).json();
    steps.push({ step: 'Verify Net Balance Sum == 0', status: 200, pass: bal?.data?.netBalanceCheckSumVnd === 0 });

    // Add & Toggle Checklist Item
    const chk = await fetch('/api/trips/' + trip.id + '/checklist/items', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: JSON.stringify({ title: 'Áo khoác Đà Lạt', category: 'Quần áo', quantity: 1, priority: 'ESSENTIAL', visibility: 'SHARED' })
    });
    const chkData = await chk.json();
    const tog = await fetch('/api/trips/' + trip.id + '/checklist/items/' + chkData.data.id + '/toggle', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', [hName]: token },
      body: '{}'
    });
    steps.push({ step: 'Checklist Add & Toggle', status: tog.status, pass: tog.status === 200 });

    // Verify USER is blocked on Admin API (403)
    const adm = await fetch('/api/admin/dashboard/summary', { credentials: 'include' });
    steps.push({ step: 'Admin RBAC Block USER (403)', status: adm.status, pass: adm.status === 403 });

    return { tripId: trip.id, steps };
  })()`);
  report.e2eSteps = e2eResult.steps;

  // 3. Visit all Authenticated Workspace Pages in real Chrome & capture screenshots
  const authRoutes = [
    '/dashboard', '/trips', `/trips/${e2eResult.tripId}`, '/ai-planner',
    '/preferences', '/ai-credits', '/ai-history', '/favorites',
    '/budget', '/split', '/checklist', '/notifications', '/admin'
  ];
  for (const r of authRoutes) {
    await cdp.goto(r, 1300);
    const info = await cdp.evalJs(`({
      textLen: (document.body.innerText || '').trim().length,
      overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hasAdmin403: (document.body.innerText || '').includes('403')
    })`);
    report.routeChecks.push({
      route: r,
      textLen: info.textLen,
      overflowPx: info.overflowPx,
      consoleErrors: cdp.consoleErrors,
      pageErrors: cdp.pageErrors,
      http5xx: cdp.networkFailures,
      pass: info.textLen > 20 && info.overflowPx <= 2 && cdp.pageErrors.length === 0 && cdp.networkFailures.length === 0
        && (r !== '/admin' || info.hasAdmin403),
    });
    if (r === '/budget') { await cdp.screenshot('budget-1440.png'); report.screenshots.push('budget-1440.png'); }
    if (r === '/checklist') { await cdp.screenshot('checklist-1440.png'); report.screenshots.push('checklist-1440.png'); }
    if (r === '/admin') { await cdp.screenshot('admin-403-1440.png'); report.screenshots.push('admin-403-1440.png'); }
  }

  // Mobile screenshot of /split at 390px
  await cdp.setViewport(390, 844);
  await cdp.goto('/split', 1200);
  await cdp.screenshot('split-390.png');
  report.screenshots.push('split-390.png');

  cdp.close();
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error('E2E_FAILED:', err);
  process.exit(1);
});
