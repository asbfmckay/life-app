/*
 * Miracle Morning (Life App) — API Worker  ("life-api")
 *
 * Saves the app's data, handles sign-in, and lets the household share what is shared.
 * WORKER_VERSION should match APP_VERSION in index.html.
 *
 * Changelog
 * v3.18.0 (2026-12-09) — PIN lock screen: POST /auth/pin with just {pin} finds the profile by PIN.
 * v3.16.0 (2026-12-07) — Milestones and 90-day sprints over the Folio link. Andrew: "I think having Milestones in Folio is
 *   important. Can we also setup a 90 Sprint arrangement as well" (chosen: milestones in both apps, one copy kept here; sprints
 *   = calendar quarters; 1–3 focus goals). /link/goals adds `ms` and `sprints`; /link/push takes `ms` ops (add / edit / del)
 *   and `sprint` {q: 'YYYY-Qn', goals, targets} saved as `sprint` sp-<q> in the person's own space.
 * v3.15.0 (2026-12-07) — PPP reset actions. Andrew: "keep this framework… the 5 point reset is very important". /link/goals
 *   also sends the monthly reset's actions (gtask with goalId 'ppp-reset', plus area name and month) so Folio can bring
 *   them across. Folio before its PPP update skips them (no matching goal), so nothing changes there until then.
 * v3.13.0 (2026-12-07) — Goal horizons. Andrew: "rather than just by Shared & Mine it should be by the Goal Type eg Faith,
 *   Family etc… How can we display longer term goals that don't necessarily have tasks yet - it might be 3 year goals, 10 year
 *   goals etc?" /link/goals now also sends each goal's horizon ('year' | '3y' | '10y') and feeds (the goal id it builds towards).
 * v3.12.0 (2026-12-04) — Folio link (goals ↔ tasks). Andrew: "When I did the refresh I talked about linking the task list
 *   to align with our Goals set in the Life App… Need to be clear as to what our personal goals are and what our shared
 *   goals are. Happy to work in lists".
 *   - /link/* is for Folio's API Worker only, never the app: it must send Authorization: Bearer <LINK_KEY> (a secret,
 *     same value as Folio's LIFE_LINK_KEY) and who = andrew | bronnia. It sees exactly what that person sees: "hh" and
 *     their own "u:" space.
 *   - GET  /link/goals?who=…  goals (v2, with their area name/colour), the progress summary the app saves per goal
 *     (`gsum`), and goal tasks (`gtask`) for Folio to bring across once.
 *   - POST /link/push {who, log, steps, imported}: `log` adds one update per step ticked in Folio (glog id gl-f-<task>,
 *     so a repeat is harmless; v is empty so it never moves a count or a weight); `steps` saves Folio's steps for a goal
 *     (`fsteps` fs-<goal>) for the app to show read-only; `imported` marks gtasks Folio now holds (`folio:true`).
 * v3.5.0 (2026-11-10) — Health & Fitness link. Andrew: "integrate seamlessly the health & fitness app".
 *   - GET /hf/summary (Andrew only): fetches the Health & Fitness worker's read-only GET /summary
 *     (weigh-ins, workouts, food-logged days, today's watch figures, targets) using the HF_READ_KEY secret.
 *     HF_URL var = that worker's address. The phone never holds a Health & Fitness key.
 * v3.1.0 (2026-11-09) — PIN sign-in with two fixed profiles. Andrew: "Can we just change this to a simple
 *   pin number to login? And have a profile for me (andrew.mckay92@gmail.com) and profile for Bronnia
 *   (andrew.bronnia@gmail.com)".
 *   - Profiles are listed in PROFILES below. Each PIN is a Cloudflare secret: PIN_ANDREW, PIN_BRONNIA
 *     (4–8 digits). Email + password sign-in removed.
 *   - 5 wrong PINs on a profile locks that profile for 15 minutes (and 10 from one connection).
 *   - The owner (Andrew) may bring across Folio habit ticks for Bronnia when importing.
 * v3.0.0 (2026-11-09) — Phase 1 of the Life App spec. First version.
 *   - Two kinds of space: "hh" (the household — goals, habits, habit ticks, family notes) and
 *     "u:<uid>" (one person's own — morning log, Scribing, reviews, settings). Nobody else can read
 *     a "u:" space.
 *   - In "hh", a habit can only be changed by its owner, and habit ticks only by the person ticking.
 *     Goals are shared and anyone in the household can edit them.
 *   - Sync is per item, newest `updatedAt` wins. Deletes are kept as tombstones.
 *   - A daily snapshot of each space is kept (last 14) as a safety net.
 */
const WORKER_VERSION = '3.18.0';

// The household. `pin` names the secret that holds that person's PIN.
const PROFILES = [
  { uid: 'andrew', name: 'Andrew', email: 'andrew.mckay92@gmail.com', role: 'owner', pin: 'PIN_ANDREW' },
  { uid: 'bronnia', name: 'Bronnia', email: 'andrew.bronnia@gmail.com', role: 'member', pin: 'PIN_BRONNIA' },
];

const SESSION_DAYS = 365;
const OWNED_TYPES = { habit: 'owner', hm: 'uid', famnote: 'owner' }; // field that says who may change it

export default {
  async fetch(req, env) {
    const cors = corsHeaders(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    try {
      if (url.pathname === '/health') {
        return json({ ok: true, version: WORKER_VERSION, pins: PROFILES.map(p => ({ name: p.name, set: !!env[p.pin] })) }, 200, cors);
      }
      if (url.pathname === '/profiles' && req.method === 'GET') return json({ people: PROFILES.map(pub) }, 200, cors);
      if (url.pathname === '/auth/pin' && req.method === 'POST') return pinLogin(req, env, cors);
      if (url.pathname.startsWith('/link/')) return linkRoute(req, url, env, cors);

      const s = await session(req, env);
      const me = s && PROFILES.find(p => p.uid === s.uid);
      if (!me) return json({ error: 'Please sign in again.' }, 401, cors);

      if (url.pathname === '/me' && req.method === 'GET') return json({ user: pub(me), people: PROFILES.map(pub) }, 200, cors);
      if (url.pathname === '/auth/logout' && req.method === 'POST') { await env.DB.delete('sess:' + s.token); return json({ ok: true }, 200, cors); }

      if (url.pathname === '/hf/summary' && req.method === 'GET') {
        if (me.uid !== 'andrew') return json({ error: 'Not linked for this profile.' }, 403, cors);
        if (!env.HF_URL || !env.HF_READ_KEY) return json({ error: 'Health & Fitness link not set up yet.' }, 503, cors);
        const r = await fetch(env.HF_URL.replace(/\/$/, '') + '/summary', { headers: { Authorization: 'Bearer ' + env.HF_READ_KEY } });
        const body = await r.text();
        if (!r.ok) return json({ error: 'Health & Fitness said ' + r.status }, 502, cors);
        return new Response(body, { status: 200, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      }
      if (url.pathname === '/sync' && req.method === 'GET') {
        const since = +url.searchParams.get('since') || 0, now = Date.now(), items = [];
        for (const sp of spacesFor(me)) {
          const st = await loadSpace(env, sp);
          for (const it of Object.values(st.items)) if ((it._srv || 0) > since) items.push(it);
        }
        return json({ items, now }, 200, cors);
      }
      if (url.pathname === '/sync' && req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        const incoming = Array.isArray(b.items) ? b.items.slice(0, 2000) : [];
        const allowed = spacesFor(me), bySpace = {}, refused = [];
        for (const it of incoming) {
          if (!it || typeof it.id !== 'string' || !it.type || !allowed.includes(it.space)) { refused.push(it && it.id); continue; }
          (bySpace[it.space] = bySpace[it.space] || []).push(it);
        }
        const now = Date.now(); let accepted = 0;
        for (const [sp, list] of Object.entries(bySpace)) {
          const st = await loadSpace(env, sp); let changed = false;
          for (const it of list) {
            const old = st.items[it.id];
            if (old && (old.updatedAt || 0) >= (it.updatedAt || 0)) continue;     // ours is newer or same
            if (sp === 'hh' && OWNED_TYPES[it.type]) {
              const f = OWNED_TYPES[it.type];
              const who = old ? old[f] : it[f];
              // Owner importing from Folio may write ticks for someone else (only when creating them).
              const ownerImport = me.role === 'owner' && it.type === 'hm' && (it.imp === true || String(who).startsWith('folio:')) && (!old || String(who).startsWith('folio:'));
              if (who && who !== me.uid && !ownerImport) { refused.push(it.id); continue; }
            }
            st.items[it.id] = Object.assign({}, it, { _srv: now, _by: me.uid });
            changed = true; accepted++;
          }
          if (changed) { await snapshot(env, sp, st); await env.DB.put('space:' + sp, JSON.stringify(st)); }
        }
        return json({ ok: true, accepted, refused: refused.filter(Boolean), now }, 200, cors);
      }
      return json({ error: 'Not found' }, 404, cors);
    } catch (e) {
      return json({ error: 'Something went wrong on the server.', detail: String(e && e.message || e) }, 500, cors);
    }
  },
};

/* ---------------- Folio link (v3.12.0) ---------------- */
async function linkRoute(req, url, env, cors) {
  const h = req.headers.get('Authorization') || '', key = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  const want = String(env.LINK_KEY || '').trim();   // a key piped in from PowerShell carries a line break
  if (want.length < 20 || !safeEq(key, want)) return json({ error: 'Not allowed: the link key does not match.' }, 403, cors);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  const who = String(url.searchParams.get('who') || body.who || '');
  const p = PROFILES.find(x => x.uid === who); if (!p) return json({ error: 'Unknown person.' }, 400, cors);
  const spaces = spacesFor(p), st = {};
  for (const sp of spaces) st[sp] = await loadSpace(env, sp);
  const live = (sp, type) => Object.values(st[sp].items).filter(it => it.type === type && !it.deleted);
  const goalsAll = spaces.flatMap(sp => live(sp, 'goal')).filter(g => g.v === 2);
  if (url.pathname === '/link/goals' && req.method === 'GET') {
    const areas = {}; live('hh', 'area').forEach(a => { areas[a.id] = { name: a.name || '', color: a.color || '' }; });
    const sums = {}; spaces.forEach(sp => live(sp, 'gsum').forEach(x => { sums[x.goalId] = x; }));
    const goals = goalsAll.map(g => ({ id: g.id, title: g.title || '', space: g.space, shared: g.space === 'hh', archived: !!g.archived, due: g.due || '',
      area: (areas[g.areaId] || {}).name || '', color: (areas[g.areaId] || {}).color || '', why: g.why || '', horizon: ['3y', '10y'].includes(g.horizon) ? g.horizon : 'year', feeds: g.feeds || '',
      sum: sums[g.id] ? { label: sums[g.id].label || '', pct: sums[g.id].pct || 0, pace: sums[g.id].pace || '', s: sums[g.id].s || '', next: sums[g.id].next || '', at: sums[g.id].updatedAt || 0 } : null }));
    const ids = new Set(goalsAll.map(g => g.id));
    const tasks = spaces.flatMap(sp => live(sp, 'gtask')).filter(t => (ids.has(t.goalId) || t.goalId === 'ppp-reset') && !t.folio)
      .map(t => ({ id: t.id, goalId: t.goalId, text: t.text || '', due: t.due || '', done: !!t.done, doneAt: t.doneAt || '', area: t.goalId === 'ppp-reset' ? ((live('hh', 'area').find(a => a.id === t.areaId) || {}).name || '') : undefined, month: t.month || undefined }));   // v3.15.0: reset actions too (goalId ppp-reset); Folio places them under PPP > Reset actions
    // v3.16.0: milestones (one copy, kept here; Folio edits them through /link/push) and 90-day sprints (calendar quarters)
    const ms = spaces.flatMap(sp => live(sp, 'ms')).filter(m => ids.has(m.goalId))
      .map(m => ({ id: m.id, goalId: m.goalId, text: m.text || '', due: m.due || '', done: !!m.done, doneAt: m.doneAt || '', order: m.order || 0, target: m.target == null ? null : m.target }));
    const sprints = live('u:' + who, 'sprint').map(x => ({ q: x.q, goals: Array.isArray(x.goals) ? x.goals : [], targets: x.targets || {}, at: x.updatedAt || 0 }));
    return json({ who, goals, tasks, ms, sprints, now: Date.now() }, 200, cors);
  }
  if (url.pathname === '/link/push' && req.method === 'POST') {
    const now = Date.now(), changed = new Set(), byId = {}; goalsAll.forEach(g => { byId[g.id] = g; });
    const putIt = (sp, it) => { st[sp].items[it.id] = Object.assign({}, it, { updatedAt: Math.max(now, ((st[sp].items[it.id] || {}).updatedAt || 0) + 1), _srv: now, _by: 'folio:' + who }); changed.add(sp); };
    (Array.isArray(body.log) ? body.log : []).slice(0, 200).forEach(l => {
      const g = byId[l.goalId]; const tid = String(l.taskId || '').replace(/[^\w-]/g, '').slice(0, 60); if (!g || !tid) return;
      const id = 'gl-f-' + tid; if (st[g.space].items[id]) return;
      putIt(g.space, { type: 'glog', id, space: g.space, goalId: g.id, d: /^\d{4}-\d\d-\d\d$/.test(l.d || '') ? l.d : new Date().toISOString().slice(0, 10), v: '',
        note: 'Step done: ' + String(l.text || '').slice(0, 200), by: who, src: 'folio', created: now });
    });
    (Array.isArray(body.steps) ? body.steps : []).slice(0, 200).forEach(x => {
      const g = byId[x.goalId]; if (!g) return;
      const steps = (Array.isArray(x.list) ? x.list : []).slice(0, 300).map(t => ({ id: String(t.id || '').slice(0, 60), title: String(t.title || '').slice(0, 300), due: String(t.due || '').slice(0, 10), done: !!t.done, doneAt: String(t.doneAt || '').slice(0, 10) }));
      putIt(g.space, { type: 'fsteps', id: 'fs-' + g.id, space: g.space, goalId: g.id, steps, created: now });
    });
    (Array.isArray(body.imported) ? body.imported : []).slice(0, 500).forEach(id => {
      for (const sp of spaces) { const t = st[sp].items[id]; if (t && t.type === 'gtask' && !t.folio) putIt(sp, Object.assign({}, t, { folio: true })); }
    });
    // v3.16.0: milestone edits from Folio — add / edit / del, last write wins per milestone
    (Array.isArray(body.ms) ? body.ms : []).slice(0, 200).forEach(o => {
      const id = String(o.id || '').replace(/[^\w-]/g, '').slice(0, 60); if (!id) return;
      if (o.op === 'add') {
        const g = byId[o.goalId]; if (!g || st[g.space].items[id]) return;
        putIt(g.space, { type: 'ms', id, space: g.space, goalId: g.id, areaId: g.areaId || '', text: String(o.text || '').slice(0, 300), due: /^\d{4}-\d\d-\d\d$/.test(o.due || '') ? o.due : '', target: null, done: false, order: now, created: now, src: 'folio' });
        return;
      }
      const sp = spaces.find(x => { const it = st[x].items[id]; return it && it.type === 'ms' && !it.deleted; }); if (!sp) return;
      const old = st[sp].items[id];
      if (o.op === 'del') { putIt(sp, Object.assign({}, old, { deleted: true })); return; }
      const ch = {};
      if (typeof o.text === 'string' && o.text.trim()) ch.text = o.text.trim().slice(0, 300);
      if (typeof o.due === 'string' && (o.due === '' || /^\d{4}-\d\d-\d\d$/.test(o.due))) ch.due = o.due;
      if (typeof o.done === 'boolean') { ch.done = o.done; ch.doneAt = o.done ? (/^\d{4}-\d\d-\d\d$/.test(o.doneAt || '') ? o.doneAt : new Date().toISOString().slice(0, 10)) : ''; }
      if (Object.keys(ch).length) putIt(sp, Object.assign({}, old, ch));
    });
    // v3.16.0: the 90-day sprint for a calendar quarter (1–3 focus goals, a target milestone each), in the person's own space
    if (body.sprint && /^\d{4}-Q[1-4]$/.test(body.sprint.q || '')) {
      const q = body.sprint.q, sp = 'u:' + who, id = 'sp-' + q, old = st[sp].items[id];
      const goals = (Array.isArray(body.sprint.goals) ? body.sprint.goals : []).filter(gid => byId[gid]).slice(0, 3);
      const targets = {}; Object.entries(body.sprint.targets || {}).forEach(([k, v]) => { if (goals.includes(k)) targets[k] = String(v || '').slice(0, 60); });
      putIt(sp, Object.assign({}, old || { type: 'sprint', id, space: sp, q, created: now }, { goals, targets }));
    }
    for (const sp of changed) { await snapshot(env, sp, st[sp]); await env.DB.put('space:' + sp, JSON.stringify(st[sp])); }
    return json({ ok: true, now }, 200, cors);
  }
  return json({ error: 'Not found' }, 404, cors);
}

/* ---------------- sign-in ---------------- */
async function pinLogin(req, env, cors) {
  const b = await req.json().catch(() => ({}));
  const pin = String(b.pin || '').trim();
  // v3.18.0: the lock screen sends just the PIN; it decides who you are. Wrong PINs then count
  // against your connection only (10 in 15 minutes), not against a profile.
  if (!b.uid) {
    const ip = req.headers.get('CF-Connecting-IP') || 'x', ik = 'failip:' + ip;
    const ipFails = +(await env.DB.get(ik)) || 0;
    if (ipFails >= 10) return json({ error: 'Too many wrong PINs. Wait 15 minutes and try again.' }, 429, cors);
    const who = /^\d{4,8}$/.test(pin) ? PROFILES.find(x => { const w = String(env[x.pin] || '').trim(); return /^\d{4,8}$/.test(w) && safeEq(pin, w); }) : null;
    if (!who) { await env.DB.put(ik, String(ipFails + 1), { expirationTtl: 900 }); return json({ error: 'Wrong PIN.' + (ipFails >= 6 ? ' ' + (9 - ipFails) + ' tries left.' : '') }, 401, cors); }
    const token = rand(32);
    await env.DB.put('sess:' + token, JSON.stringify({ uid: who.uid, created: Date.now() }), { expirationTtl: SESSION_DAYS * 86400 });
    return json({ token, user: pub(who), people: PROFILES.map(pub) }, 200, cors);
  }
  const p = PROFILES.find(x => x.uid === b.uid);
  if (!p) return json({ error: 'Pick your profile.' }, 400, cors);
  const want = String(env[p.pin] || '').trim();
  if (!/^\d{4,8}$/.test(want)) return json({ error: p.name + "'s PIN hasn't been set up yet." }, 400, cors);
  const ip = req.headers.get('CF-Connecting-IP') || 'x', fk = 'fail:' + p.uid, ik = 'failip:' + ip;
  const fails = +(await env.DB.get(fk)) || 0, ipFails = +(await env.DB.get(ik)) || 0;
  if (fails >= 5 || ipFails >= 10) return json({ error: 'Too many wrong PINs. Wait 15 minutes and try again.' }, 429, cors);
  if (!safeEq(pin, want)) {
    await env.DB.put(fk, String(fails + 1), { expirationTtl: 900 });
    await env.DB.put(ik, String(ipFails + 1), { expirationTtl: 900 });
    return json({ error: 'Wrong PIN.' + (fails >= 2 ? ' ' + (4 - fails) + ' tries left.' : '') }, 401, cors);
  }
  await env.DB.delete(fk);
  const token = rand(32);
  await env.DB.put('sess:' + token, JSON.stringify({ uid: p.uid, created: Date.now() }), { expirationTtl: SESSION_DAYS * 86400 });
  return json({ token, user: pub(p), people: PROFILES.map(pub) }, 200, cors);
}

async function session(req, env) {
  const h = req.headers.get('Authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!token || token.length < 20) return null;
  const s = await env.DB.get('sess:' + token, 'json');
  return s ? Object.assign(s, { token }) : null;
}
const pub = u => ({ uid: u.uid, email: u.email, name: u.name, role: u.role });
const spacesFor = u => ['hh', 'u:' + u.uid];

/* ---------------- storage ---------------- */
async function loadSpace(env, sp) {
  const st = await env.DB.get('space:' + sp, 'json');
  return st && st.items ? st : { items: {} };
}
// Once a day per space, keep a copy before the first change of the day. Last 14 kept.
async function snapshot(env, sp, st) {
  const day = new Date().toISOString().slice(0, 10), key = 'snap:' + sp + ':' + day;
  if (await env.DB.get(key)) return;
  await env.DB.put(key, JSON.stringify(st), { expirationTtl: 14 * 86400 });
}

/* ---------------- helpers ---------------- */
function corsHeaders(req, env) {
  const origin = req.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin) || (env.ALLOW_LOCALHOST === 'true' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return {
    'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || ''),
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
function rand(n) { const a = crypto.getRandomValues(new Uint8Array(n)); return Array.from(a, x => x.toString(16).padStart(2, '0')).join('').slice(0, n * 2); }
function safeEq(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
