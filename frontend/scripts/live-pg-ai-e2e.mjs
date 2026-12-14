const BASE = process.env.API_BASE || 'http://127.0.0.1:8082';

class CookieJar {
  constructor() { this.cookies = new Map(); }
  absorb(res) {
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const [pair] = sc.split(';');
      const eq = pair.indexOf('=');
      if (eq > 0) this.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
    }
  }
  header() {
    return Array.from(this.cookies.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

async function req(jar, method, path, body, csrf) {
  const headers = {};
  const cookie = jar.header();
  if (cookie) headers.Cookie = cookie;
  if (csrf) headers[csrf.headerName] = csrf.token;
  let payload;
  if (body instanceof URLSearchParams) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    payload = body.toString();
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const t0 = Date.now();
  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  jar.absorb(res);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, ms: Date.now() - t0, json, text };
}

async function getCsrf(jar) {
  const r = await req(jar, 'GET', '/api/auth/csrf');
  return { headerName: r.json?.headerName || 'X-CSRF-TOKEN', token: r.json?.token };
}

async function main() {
  const jar = new CookieJar();
  const out = { steps: [] };
  const email = `live-pg-${Date.now()}@tripmate.vn`;

  // 1. Register + Login
  let csrf = await getCsrf(jar);
  const reg = await req(jar, 'POST', '/api/auth/register', {
    name: 'Live PG Acceptance User', email, password: 'StrongPass123!'
  }, csrf);
  out.steps.push({ step: 'Register on PostgreSQL 17', status: reg.status, pass: reg.status === 201 || reg.status === 200 });

  csrf = await getCsrf(jar);
  const login = await req(jar, 'POST', '/api/auth/login', new URLSearchParams({ username: email, password: 'StrongPass123!' }), csrf);
  out.steps.push({ step: 'Login on PostgreSQL 17', status: login.status, pass: login.status === 200 });

  csrf = await getCsrf(jar);
  const quotaBefore = (await req(jar, 'GET', '/api/ai/quota')).json?.data;
  out.creditsInitial = quotaBefore?.creditsRemaining;

  // 2. LIVE GEMINI AI REQUEST #1: Generate 3 Travel Options (1 Credit)
  const optRes = await req(jar, 'POST', '/api/ai/options', {
    origin: 'TP. Hồ Chí Minh',
    destination: 'Đà Lạt',
    undecidedDestination: false,
    startDate: '2026-12-26',
    endDate: '2026-12-27',
    travelerCount: 2,
    totalBudgetVnd: 4000000,
    companionType: 'Cặp đôi',
    interests: ['Thiên nhiên', 'Cafe', 'Ẩm thực'],
    pace: 'Thư giãn',
    crowdPreference: 'Yên tĩnh',
    spendingStyle: 'Cân bằng',
    includeReserve: true,
    idempotencyKey: `live-opt-${Date.now()}`
  }, csrf);
  const gen = optRes.json?.data;
  const opt1 = gen?.options?.[0];
  out.liveAiOptions = {
    httpStatus: optRes.status,
    latencyMs: optRes.ms,
    generationId: gen?.generationId,
    optionCount: gen?.options?.length || 0,
    optionTitles: (gen?.options || []).map((o) => o.title),
    creditsRemaining: gen?.creditsRemaining,
  };
  out.steps.push({ step: 'LIVE Gemini Request #1 (3 Options)', status: optRes.status, ms: optRes.ms, pass: optRes.status === 201 && (gen?.options?.length === 3) });
  if (!opt1) throw new Error(`Option generation failed: ${optRes.status} ${optRes.text}`);

  // Select Option #1 (0 Credit)
  const sel = await req(jar, 'PATCH', `/api/ai/options/${gen.generationId}/select`, { optionId: opt1.optionId }, csrf);
  out.steps.push({ step: 'Select Option #1 (0 Credit)', status: sel.status, pass: sel.status === 200 });

  // 3. LIVE GEMINI AI REQUEST #2: Generate Detailed Itinerary (2 Credits)
  const itinRes = await req(jar, 'POST', '/api/ai/itineraries', {
    generationId: gen.generationId,
    optionId: opt1.optionId,
    idempotencyKey: `live-itin-${Date.now()}`,
    forceRegenerate: false
  }, csrf);
  const itin = itinRes.json?.data;
  out.liveAiItinerary = {
    httpStatus: itinRes.status,
    latencyMs: itinRes.ms,
    itineraryId: itin?.itineraryId,
    durationDays: itin?.durationDays,
    dayCount: itin?.days?.length || 0,
    estimatedTotalCost: itin?.estimatedTotalCost,
    creditsRemaining: itin?.creditsRemaining,
  };
  out.steps.push({ step: 'LIVE Gemini Request #2 (Detailed Itinerary)', status: itinRes.status, ms: itinRes.ms, pass: itinRes.status === 201 && (itin?.days?.length >= 2) });
  if (!itin?.itineraryId) throw new Error(`Itinerary generation failed: ${itinRes.status} ${itinRes.text}`);

  // 4. Refresh / Read-Back does NOT call AI or deduct credits
  const readBack = await req(jar, 'GET', `/api/ai/itineraries/${itin.itineraryId}`);
  const quotaAfter = (await req(jar, 'GET', '/api/ai/quota')).json?.data;
  out.creditsAfter = quotaAfter?.creditsRemaining;
  out.steps.push({
    step: 'Read-Back Saved Itinerary (0 Credit)',
    status: readBack.status,
    pass: readBack.status === 200 && quotaAfter?.creditsRemaining === out.creditsInitial - 3
  });

  // 5. Convert AI Itinerary -> Active Trip (0 Credit)
  const applyRes = await req(jar, 'POST', `/api/ai/itineraries/${itin.itineraryId}/apply`, {
    mode: 'CREATE_NEW',
    title: 'Đà Lạt Live AI + PG17',
    status: 'PLANNED',
    idempotencyKey: `live-apply-${Date.now()}`
  }, csrf);
  const tripId = applyRes.json?.data?.tripId;
  out.tripId = tripId;
  out.steps.push({ step: 'Convert AI Itinerary -> Active Trip (0 Credit)', status: applyRes.status, pass: applyRes.status === 201 && Boolean(tripId) });

  // 6. Add Members + Budget + Split Expense + Settlement on PostgreSQL 17
  await req(jar, 'POST', `/api/trips/${tripId}/members`, { name: 'Minh' }, csrf);
  const m2 = await req(jar, 'POST', `/api/trips/${tripId}/members`, { name: 'Linh' }, csrf);
  const members = m2.json?.members || [];
  await req(jar, 'PUT', `/api/trips/${tripId}/budget`, { totalBudgetVnd: 4000000, reserveBudgetVnd: 400000, currency: 'VND' }, csrf);
  const exp = await req(jar, 'POST', `/api/trips/${tripId}/finance/expenses`, {
    title: 'Cà phê đồi chè Cầu Đất', category: 'FOOD', amountVnd: 300000, currency: 'VND',
    paidByMemberId: members[0].id, splitMethod: 'EQUAL',
    participants: [{ memberId: members[0].id }, { memberId: members[1].id }],
    idempotencyKey: 'pg-live-exp-1'
  }, csrf);
  const settle = await req(jar, 'POST', `/api/trips/${tripId}/finance/settlements`, {
    fromMemberId: members[1].id, toMemberId: members[0].id, amountVnd: 150000, currency: 'VND',
    paymentMethod: 'BANK_TRANSFER', paymentReference: 'PG17-TEST', idempotencyKey: 'pg-live-set-1'
  }, csrf);
  const conf = await req(jar, 'POST', `/api/trips/${tripId}/finance/settlements/${settle.json?.data?.id}/confirm`, {}, csrf);
  const bal = (await req(jar, 'GET', `/api/trips/${tripId}/finance/balances`)).json?.data;
  out.steps.push({
    step: 'Finance Split + Settlement Confirm + NetBalance==0',
    status: conf.status,
    pass: exp.status === 201 && conf.status === 200 && bal?.netBalanceCheckSumVnd === 0
  });

  // 7. Usage Summary (real Token Usage from Gemini 3.5 Flash Lite!)
  const usage = (await req(jar, 'GET', '/api/ai/usage/summary')).json?.data;
  out.realTokenUsage = usage;

  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error('LIVE_PG_AI_E2E_FAILED:', err);
  process.exit(1);
});
