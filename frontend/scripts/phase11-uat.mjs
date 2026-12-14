import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:13005';
const SHOT_DIR = path.resolve(process.cwd(), '../docs/reports/screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = spawn(
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--remote-debugging-port=9336',
    `--user-data-dir=${path.join(process.env.TEMP || 'C:\\Temp', `tm-p11-uat-${Date.now()}`)}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

try {
  let wsUrl = '';
  for (let i = 0; i < 25; i++) {
    try {
      const list = await fetch('http://127.0.0.1:9336/json/list').then(r => r.json());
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
  const httpErrors = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result);
      pending.delete(m.id);
    } else if (m.method === 'Network.responseReceived' && m.params?.response?.status >= 400 && !m.params.response.url.includes('/api/auth/me') && !m.params.response.url.endsWith('/favicon.ico')) {
      httpErrors.push(`${m.params.response.status} ${m.params.response.url}`);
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
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const email = `ledong_uat_${Date.now()}@tripmate.test`;
  await send('Page.navigate', { url: `${BASE}/login` });
  await sleep(1000);

  // Register & Login as Lê Đông UAT
  const loginRes = await evalJs(`(async () => {
    const c1 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
    await fetch('/api/auth/register', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', [c1.headerName]: c1.token },
      body: JSON.stringify({ name: 'Lê Đông UAT', email: '${email}', password: 'Password123!' })
    });
    const c2 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
    const r2 = await fetch('/api/auth/login', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', [c2.headerName]: c2.token },
      body: new URLSearchParams({ username: '${email}', password: 'Password123!' }).toString()
    });
    return r2.status;
  })()`);
  if (loginRes !== 200) throw new Error(`UAT login failed: ${loginRes}`);

  // UAT-01: Profile Edit + Persistence + No Mock "Nguyễn Minh Anh"
  await send('Page.navigate', { url: `${BASE}/app/profile` });
  await sleep(1400);
  const beforeProfile = await evalJs(`document.body.innerText`);
  if (beforeProfile.includes('Nguyễn Minh Anh')) throw new Error('MOCK_DATA_STILL_PRESENT on /app/profile');

  await evalJs(`(() => {
    const inputs = document.querySelectorAll('form input[type="text"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(inputs[0], 'Lê Đông Phase 11');
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    setter.call(inputs[1], 'Hà Nội');
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('form button[type="submit"]').click();
  })()`);
  await sleep(1400);

  await send('Page.reload');
  await sleep(1400);
  const afterProfile = await evalJs(`({
    sidebarHasNewName: document.querySelector('aside')?.innerText?.includes('Lê Đông Phase 11') || false,
    bodyHasNewName: document.body.innerText.includes('Lê Đông Phase 11'),
    bodyHasCity: document.body.innerText.includes('Hà Nội'),
    hasMockName: document.body.innerText.includes('Nguyễn Minh Anh')
  })`);
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOT_DIR, 'uat-profile-saved.png'), Buffer.from(shot1.data, 'base64'));

  // UAT-02: Notifications — zero constraint error across reloads
  await send('Page.navigate', { url: `${BASE}/app/notifications` });
  await sleep(1300);
  await send('Page.reload');
  await sleep(1300);
  const notifState = await evalJs(`({
    hasConstraintErr: document.body.innerText.includes('vi phạm ràng buộc'),
    hasTitle: document.body.innerText.includes('Thông báo'),
    hasSidebar: Boolean(document.querySelector('aside'))
  })`);
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOT_DIR, 'uat-notifications-clean.png'), Buffer.from(shot2.data, 'base64'));

  // UAT-05: Settings — real user data + Password change + Re-login with new password
  await send('Page.navigate', { url: `${BASE}/settings` });
  await sleep(1300);
  const settingsCheck = await evalJs(`({
    hasRealName: document.body.innerText.includes('Lê Đông Phase 11'),
    hasRealEmail: document.body.innerText.includes('${email}'),
    hasMockName: document.body.innerText.includes('Nguyễn Minh Anh')
  })`);
  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOT_DIR, 'uat-settings-real.png'), Buffer.from(shot3.data, 'base64'));

  // Switch to Security tab and change password
  await evalJs(`(() => {
    const secBtn = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Bảo mật');
    if (secBtn) secBtn.click();
  })()`);
  await sleep(400);
  await evalJs(`(() => {
    const pws = document.querySelectorAll('main form input[type="password"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(pws[0], 'Password123!'); pws[0].dispatchEvent(new Event('input', { bubbles: true }));
    setter.call(pws[1], 'NewPass456!'); pws[1].dispatchEvent(new Event('input', { bubbles: true }));
    setter.call(pws[2], 'NewPass456!'); pws[2].dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await sleep(250);
  await evalJs(`document.querySelector('main form button[type="submit"]').click()`);
  await sleep(1200);

  const reloginStatus = await evalJs(`(async () => {
    const c1 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { [c1.headerName]: c1.token } });
    const c2 = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(r => r.json());
    const r = await fetch('/api/auth/login', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', [c2.headerName]: c2.token },
      body: new URLSearchParams({ username: '${email}', password: 'NewPass456!' }).toString()
    });
    return r.status;
  })()`);

  console.log('UAT01_PROFILE:', JSON.stringify(afterProfile));
  console.log('UAT02_NOTIFICATIONS:', JSON.stringify(notifState));
  console.log('UAT05_SETTINGS:', JSON.stringify({ ...settingsCheck, reloginWithNewPassword: reloginStatus === 200 }));
  console.log('HTTP_ERRORS:', httpErrors.length, httpErrors);

  ws.close();
  const ok =
    afterProfile.sidebarHasNewName &&
    afterProfile.bodyHasNewName &&
    afterProfile.bodyHasCity &&
    !afterProfile.hasMockName &&
    !notifState.hasConstraintErr &&
    notifState.hasTitle &&
    notifState.hasSidebar &&
    settingsCheck.hasRealName &&
    settingsCheck.hasRealEmail &&
    !settingsCheck.hasMockName &&
    reloginStatus === 200 &&
    httpErrors.length === 0;

  if (!ok) process.exit(1);
} finally {
  chrome.kill('SIGKILL');
}
