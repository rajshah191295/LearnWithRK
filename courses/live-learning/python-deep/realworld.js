/* Python Deep Dive track: Real world lessons (level 'pro'): a late nightly batch, a rate-limited partner API,
 * and adding types to a legacy codebase.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css).
 * All companies (Hoshizora Mart, Kaze Logistics, Minato Systems), people and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  var kit = function (pre) {
    var all = [];
    var full = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return P + pre + x; }).join(' '); };
    return {
      id: function (s) { return P + pre + s; },
      box: function (id, x, y, html, o) {
        o = o || {}; all.push(P + pre + id);
        return I(P + pre + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (id, d) { all.push(P + pre + id); return wire(P + pre + id, d, { cls: 'drawn hidden' }); },
      paint: function (a, shown) {
        var on = full(shown).split(' ').filter(Boolean);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      cls: function (a, s, c, on) { if (on) a.add(full(s), c); else a.rm(full(s), c); }
    };
  };
  var steps = function (draw, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { draw(a, k); } };
    });
  };
  var S = [];

  /* ======================= 10. The nightly batch that ran late ======================= */
  (function () {
    var L = kit('bi-');
    var START = 60, OPEN = 360, N0 = 200000, N1 = 800000, T0 = 20, FIXED = 6;
    var GROW = N1 / N0, T_LIN = T0 * GROW, T_QUAD = T0 * GROW * GROW;
    var END = START + T_QUAD, LATE = END - OPEN, WINDOW = OPEN - START, ALERT = 0.8 * WINDOW;
    if (GROW !== 4 || T_LIN !== 80 || T_QUAD !== 320 || END !== 380 || LATE !== 20 || WINDOW !== 300 || ALERT !== 240) throw new Error('py-batch-incident: data');
    var X0 = 40, PXM = 1.7;                     /* 00:00 at x=40, 1.7 px per minute (07:00 = 754) */
    var X = function (m) { return X0 + m * PXM; };
    var hhmm = function (m) { var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
    if (hhmm(END) !== '06:20' || hhmm(START + ALERT) !== '05:00') throw new Error('py-batch-incident: clock');
    var html = svg(L.wire('open', 'M ' + X(OPEN) + ' 34 L ' + X(OPEN) + ' 150') + L.wire('alert', 'M ' + X(START + ALERT) + ' 34 L ' + X(START + ALERT) + ' 150')) +
      L.box('win', X(START), 40, '<span class="region-l">batch window 01:00–06:00</span>', { w: WINDOW * PXM, h: 104, cls: 'region' }) +
      L.box('ax', X0, 152, [0, 1, 2, 3, 4, 5, 6, 7].map(function (h) { return '<span style="left:' + (h * 60 * PXM) + 'px">' + (h < 10 ? '0' : '') + h + ':00</span>'; }).join(''), { w: 7 * 60 * PXM, h: 20, cls: 'tpythondeep-axis' }) +
      L.box('ol', X(OPEN) + 4, 14, 'stores open', { cls: 'label' }) +
      L.box('al', X(START + ALERT) - 76, 14, 'alert at 80%', { cls: 'label' }) +
      L.box('ghost', X(START), 106, 'linear guess: 80 min', { w: T_LIN * PXM, cls: 'tpythondeep-blk gray' }) +
      L.box('bar', X(START), 70, '20 min', { w: T0 * PXM, cls: 'tpythondeep-blk blue' }) +
      L.box('fl', X(START + FIXED) + 8, 76, '<b>6 min</b> · ends 01:06', { cls: 'label' }) +
      L.box('c0', 20, 196, '<div class="hd">Members</div><div class="field"><i>last year</i><b>200,000</b></div><div class="field"><i>after campaign</i><b>800,000</b></div>', { w: 240, cls: 'card blue tpythondeep-card' }) +
      L.box('c1', 280, 196, '<div class="hd">Profile (copy of prod data)</div><div class="field"><i>m.id in done</i><b>97%</b></div><div class="field"><i>grant()</i><b>3%</b></div>', { w: 240, cls: 'card red tpythondeep-card' }) +
      L.box('c2', 540, 196, '<div class="hd">Quadratic growth</div><div class="field"><i>data</i><b>× 4</b></div><div class="field"><i>time</i><b>× 4² = × 16</b></div>', { w: 240, cls: 'card amber tpythondeep-card' }) +
      L.box('pm', 280, 196, '<div class="hd">Prevention measures</div><div class="tpythondeep-chips"><span class="chip green">test at prod size</span><span class="chip blue">runtime trend chart</span><span class="chip amber">80% alert</span><span class="chip purple">review: no in-list checks in loops</span></div>', { w: 500, cls: 'card green tpythondeep-card' }) +
      L.box('nt', 20, 316, '–', { w: 760, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Test with tomorrow’s data size, and alert before the deadline, not after</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'The batch starts at 01:00. Stores open at 06:00, and the tills must show the new point balances.',
      1: 'A campaign quadrupled the members. If the job were linear, it would take about 80 minutes: still fine.',
      2: 'It took 320 minutes and ended at <b>06:20</b>. For 20 minutes, tills showed yesterday’s balances.',
      3: 'Profiling a copy of production data: almost all the time is the <code>m.id in done</code> check.',
      4: 'A list membership check inside a loop is quadratic: 4× the data means 16× the time.',
      5: 'With a set the same run takes <b>6 minutes</b> (measured on the copy) and ends at 01:06.',
      6: 'If the job is still running at 05:00 (80% of the window), page the on-call engineer while there is time to act.',
      7: 'Japanese clients often expect a written report with root cause and prevention measures (再発防止策), not only the fix.'
    };
    var draw = function (a, k) {
      var on = 'win ax open ol bar nt';
      if (k === 1) on += ' ghost';
      if (k >= 1 && k <= 4) on += ' c0';
      if (k >= 3 && k <= 4) on += ' c1';
      if (k === 4) on += ' c2';
      if (k >= 5) on += ' fl';
      if (k >= 6) on += ' alert al';
      if (k >= 7) on += ' pm';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var w = k === 0 || k === 1 ? T0 : k >= 5 ? FIXED : T_QUAD;
      a.css(L.id('bar'), 'width', (w * PXM) + 'px');
      a.text(L.id('bar'), k === 0 || k === 1 ? '20 min' : k >= 5 ? '' : '320 min · ends 06:20');
      L.tone(a, 'bar', k >= 5 ? 'green' : k >= 2 ? 'red' : 'blue');
      L.cls(a, 'c1', 'glow', k === 3);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 3 ? 'red' : k === 5 ? 'green' : k === 4 || k === 6 ? 'amber' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-batch-incident', title: 'Incident: The Nightly Batch Ran Late', pillar: 'Incident', file: 'points_batch.py',
      tag: 'A loyalty-points batch at a fictional retail chain missed store opening after the member count grew 4×. A <b>profile</b>, a <b>set</b> and a <b>runtime alert</b> fixed it for good.',
      code: [
        '# Hoshizora Mart points batch (fictional)',
        '# runs 01:00, must finish by 06:00',
        'def run(members, purchases):',
        '    done = []                # BUG: list',
        '    for m in members:',
        '        if m.id in done:     # scans list',
        '            continue',
        '        done.append(m.id)',
        '        grant(m, purchases[m.id])',
        '',
        '# 200,000 members: 20 min',
        '# 800,000 members: 20 x 4**2 = 320 min',
        '',
        'def run(members, purchases):',
        '    done: set[str] = set()   # O(1) avg',
        '    for m in members:',
        '        if m.id in done:',
        '            continue',
        '        done.add(m.id)',
        '        grant(m, purchases[m.id])',
        '',
        '# guard: alert at 80% of the window',
        'WINDOW_MIN = 300',
        'if elapsed_min > 0.8 * WINDOW_MIN:',
        '    page_on_call("points batch at risk")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 10], 'Hoshizora Mart (fictional) runs a points batch at <b>01:00</b>. It must end before stores open at <b>06:00</b>. Last year it took 20 minutes.', 3800],
        [[10, 11], 'A spring campaign grew the members from 200,000 to <b>800,000</b>. Nobody worried: four times the data, maybe 80 minutes.', 3800],
        [[11], 'The batch took <b>320 minutes</b> and finished at 06:20. Customers at the till saw old point balances and complained.', 3800],
        [[2, 3, 4, 5, 6, 7, 8], 'The team profiled the job on a <b>copy of production data</b>. Almost all time was in one line: <b>m.id in done</b>.', 3800],
        [[3, 5, 11], '<b>done</b> is a list, so each check scans everything seen so far. Work grows with n²: 4× the members, <b>16×</b> the time.', 4000],
        [[13, 14, 15, 16, 17, 18, 19], 'The fix is one line: a <b>set</b>. The same 800,000 members now take <b>6 minutes</b>, and grant() is the biggest cost again.', 3800],
        [[21, 22, 23, 24], 'A guard for next time: if the job still runs at 80% of the 300-minute window (05:00), page the on-call engineer.', 3800],
        [[21], 'The blameless review lists <b>prevention measures</b>: test at production size, chart runtime per night, keep the alert, add a review rule.', 4000],
        [[14, 23], 'Fix the cause, then add the test and the alert that would have caught it.', 3400]
      ])
    });
  })();

  /* ======================= 11. Calling a partner API politely ======================= */
  (function () {
    var L = kit('rl-');
    var N = 1200, T = 0.4, C = 5, BACK = [0.5, 1, 2];
    var SEQ = Math.round(N * T), PAR = Math.round(N / C * T * 10) / 10;
    var BACKSUM = BACK.reduce(function (s, v) { return s + v; }, 0);
    if (SEQ !== 480 || PAR !== 96 || BACKSUM !== 3.5 || BACK.join() !== [0, 1, 2].map(function (k) { return 0.5 * Math.pow(2, k); }).join()) throw new Error('py-rate-limit-client: data');
    var SKU = ['SKU-0001', 'SKU-0002', 'SKU-0003', 'SKU-0004', 'SKU-0005', 'SKU-0006', 'SKU-0007'];
    var SY = function (i) { return 30 + i * 46; };
    var html = svg([0, 1, 2, 3, 4].map(function (i) { return L.wire('w' + i, 'M 450 ' + (SY(i) + 17) + ' L 560 ' + (SY(i) + 17)); }).join('')) +
      L.box('ql', 20, 6, 'queue: 1,200 SKUs', { cls: 'label' }) +
      SKU.map(function (s, i) { return L.box('q' + i, 20, 30 + i * 36, s, { w: 120, h: 30, cls: 'tpythondeep-row gray tpythondeep-flow' }); }).join('') +
      L.box('sl', 180, 6, 'in flight', { cls: 'label' }) +
      [0, 1, 2, 3, 4].map(function (i) { return L.box('s' + i, 180, SY(i), '<span>slot ' + (i + 1) + '</span><span id="' + L.id('s' + i + 'v') + '">–</span>', { w: 270, h: 34, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('api', 560, 30, '<div class="hd">Kaze Logistics API</div><div class="tpythondeep-small">fictional partner · max 5 requests at once · about 0.4 s each</div>' +
        '<div class="field"><i>answer</i><b id="' + L.id('apiv') + '">200 OK</b></div>', { w: 220, cls: 'card purple tpythondeep-card' }) +
      L.box('m', 560, 170, '<div class="field"><i>one by one</i><b>480 s</b></div><div class="field" id="' + L.id('mp') + '"><i>5 at once</i><b>96 s</b></div>', { w: 220, cls: 'card blue tpythondeep-card' }) +
      L.box('bk', 180, 268, '<span class="tpythondeep-k">retry waits:</span> <span class="chip amber">0.5 s</span> <span class="chip amber">1 s</span> <span class="chip amber">2 s</span> <span class="chip gray">+ jitter</span>', { w: 600, cls: 'tpythondeep-chips' }) +
      L.box('nt', 180, 310, '–', { w: 600, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Respect the partner’s limit: cap concurrency, back off on 429, give up loudly</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'Every night 1,200 stock levels must be fetched. The contract allows <b>5 requests at once</b>; more get HTTP 429.',
      1: 'One by one: 1,200 × 0.4 s = <b>480 s</b>. Safe, but only one slot is ever used.',
      2: 'gather() on all 1,200 at once: the partner answers <b>429 Too Many Requests</b> and may block the key.',
      3: 'A <code>Semaphore(5)</code> lets only 5 requests in at a time: 1,200 ÷ 5 × 0.4 s = <b>96 s</b>.',
      4: 'Other clients share the limit, so 429 can still happen. Wait 0.5 s, then 1 s, then 2 s: exponential backoff.',
      5: 'If the server sends <code>Retry-After</code>, use it. Random jitter stops all clients retrying at the same moment.',
      6: 'A timeout on every request, raise_for_status() for 4xx/5xx, and a clear error after 3 tries: failures are loud.',
      7: 'Agree the limit and the night window with the partner in writing, and log 429 counts for the monthly report.'
    };
    var draw = function (a, k) {
      var on = 'ql q0 q1 q2 q3 q4 q5 q6 sl s0 s1 s2 s3 s4 api nt';
      if (k >= 1) on += ' m';
      if (k >= 1) on += ' w0';
      if (k >= 2) on += ' w1 w2 w3 w4';
      if (k >= 4) on += ' bk';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var inflight = k === 0 ? 0 : k === 1 ? 1 : 5;
      [0, 1, 2, 3, 4].forEach(function (i) {
        var busy = i < inflight;
        var v = !busy ? 'idle' : k === 2 ? '429 ×240' : k === 4 && i === 2 ? '429 → wait 0.5 s' : SKU[i] + ' · 0.4 s';
        a.text(L.id('s' + i + 'v'), v);
        L.tone(a, 's' + i, !busy ? 'gray' : k === 2 ? 'red' : k === 4 && i === 2 ? 'amber' : 'green');
      });
      SKU.forEach(function (s, i) { L.cls(a, 'q' + i, 'dim', i < inflight); });
      a.text(L.id('apiv'), k === 2 ? '429 Too Many Requests' : k === 4 ? 'mostly 200, one 429' : '200 OK');
      L.tone(a, 'api', k === 2 ? 'red' : 'purple');
      L.cls(a, 'mp', 'dim', k < 3);
      L.cls(a, 'm', 'glow', k === 3);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 ? 'red' : k === 3 ? 'green' : k === 4 || k === 5 ? 'amber' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-rate-limit-client', title: 'Calling a Partner API Politely', pillar: 'Integration', file: 'sync_stock.py',
      tag: 'A nightly stock sync must call a partner API 1,200 times without breaking its <b>rate limit</b>. A <b>semaphore</b> caps concurrency; <b>backoff with jitter</b> handles HTTP 429.',
      code: [
        'import asyncio, random',
        'import httpx',
        '',
        'BASE = "https://api.kaze.example"',
        'LIMIT = asyncio.Semaphore(5)  # contract',
        '',
        'async def get_stock(c, sku: str) -> dict:',
        '    for attempt in range(3):',
        '        async with LIMIT:',
        '            r = await c.get(f"/stock/{sku}")',
        '        if r.status_code != 429:',
        '            r.raise_for_status()',
        '            return r.json()',
        '        wait = 0.5 * 2 ** attempt  # 0.5/1/2',
        '        ra = r.headers.get("Retry-After")',
        '        if ra and ra.isdigit():',
        '            wait = float(ra)',
        '        await asyncio.sleep(',
        '            wait + random.uniform(0, 0.1))',
        '    raise RuntimeError(f"{sku}: gave up")',
        '',
        'async def main(skus: list[str]):',
        '    async with httpx.AsyncClient(',
        '        base_url=BASE, timeout=10.0) as c:',
        '        return await asyncio.gather(',
        '            *(get_stock(c, s) for s in skus))'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[3, 4], 'A Japanese retailer syncs stock from <b>Kaze Logistics</b> (fictional) every night: 1,200 SKUs. Their API allows <b>5 requests at once</b>.', 3800],
        [[6, 9], 'Calling one SKU at a time is polite but slow: 1,200 × 0.4 s = <b>480 seconds</b>, with four allowed slots unused.', 3600],
        [[24, 25], 'Plain <b>gather()</b> fires all 1,200 at once. The partner answers <b>429 Too Many Requests</b>, and repeated abuse can get the key blocked.', 3800],
        [[4, 8, 9], 'An <b>asyncio.Semaphore(5)</b> admits only 5 requests at a time; the rest wait their turn. 1,200 ÷ 5 × 0.4 s = <b>96 seconds</b>.', 3800],
        [[10, 13, 17, 18], 'Other clients share the limit, so a 429 can still come back. Wait and retry with <b>exponential backoff</b>: 0.5 s, 1 s, 2 s.', 3800],
        [[14, 15, 16, 18], 'If the answer carries <b>Retry-After</b> in seconds, obey it. A little random <b>jitter</b> keeps many clients from retrying in lockstep.', 3800],
        [[11, 19, 23], 'Every request has a <b>timeout</b>; other errors raise at once; after three 429s the SKU fails with a clear error instead of hanging.', 3800],
        [[4], 'Outside the code: agree the limit and the time window with the partner in writing, and track 429 counts so you notice trouble early.', 3800],
        [[4, 13, 19], 'Cap, back off, give up loudly: the three rules of a good API citizen.', 3400]
      ])
    });
  })();

  /* ======================= 12. Adding types to a legacy codebase ======================= */
  (function () {
    var L = kit('gt-');
    var MODS = ['api', 'billing', 'auth', 'orders', 'stock', 'shipping', 'reports', 'batch', 'admin', 'legacy.pos', 'legacy.points', 'legacy.csv'];
    /* per step: how many modules are strict (green) / checked (blue); the rest are ignored (gray) */
    var STRICT = [0, 0, 2, 2, 2, 4, 6, 9, 9], CHECKED = [0, 9, 7, 7, 7, 5, 6, 3, 3];
    var ERR = [1240, 980, 710, 430, 160];
    var DROP = Math.round(1000 * (ERR[0] - ERR[ERR.length - 1]) / ERR[0]) / 10;
    if (MODS.length !== 12 || DROP !== 87.1 || STRICT.some(function (s, i) { return s + CHECKED[i] > 12; }) || STRICT[7] !== 9) throw new Error('py-gradual-typing: data');
    var html =
      L.box('sit', 20, 14, '<div class="hd">Minato Systems takes over</div><div class="tpythondeep-small">60,000 lines, no type hints, about 3 production bugs a month from None or wrong types (fictional).</div>', { w: 300, cls: 'card gray tpythondeep-card' }) +
      MODS.map(function (m, i) {
        return L.box('m' + i, 340 + (i % 4) * 112, 14 + Math.floor(i / 4) * 44, m, { w: 106, h: 36, style: 'padding:0 4px;font-size:11.5px;justify-content:center', cls: 'tpythondeep-row gray tpythondeep-flow' });
      }).join('') +
      L.box('lg', 340, 152, '<span class="chip green">strict</span> <span class="chip blue">checked</span> <span class="chip gray">ignored for now</span>', { w: 440, cls: 'tpythondeep-chips' }) +
      L.box('ch', 20, 120, '<div class="hd">mypy errors per sprint</div>' + ERR.map(function (e, i) {
        return '<div class="tpythondeep-bars" style="margin-top:6px"><b>sprint ' + (i + 1) + '</b><span class="tpythondeep-track"><i id="' + L.id('e' + i) + '"></i></span><em>' + e.toLocaleString('en-US') + '</em></div>';
      }).join(''), { w: 300, cls: 'card amber tpythondeep-card' }) +
      L.box('nt', 340, 200, '–', { w: 440, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Type the boundaries first, ratchet the count down, never let it grow</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'A client’s retail system moves to a new vendor. Typing it all at once would freeze feature work for months.',
      1: 'Start mypy with default settings: it skips the bodies of functions without hints, so the first run is calm.',
      2: 'New and rewritten modules (api, billing) are <b>strict</b> from day one. Legacy modules are ignored for now.',
      3: 'Type the <b>boundaries</b> first: DB rows, API payloads, config. A TypedDict or dataclass documents the shape.',
      4: 'Turning on <code>check_untyped_defs</code> shows 1,240 errors. CI fails if the count goes <b>up</b>: a ratchet.',
      5: 'Each sprint fixes some errors and promotes modules. Third-party gaps are filled with stub packages such as types-requests.',
      6: 'Five sprints later: 160 errors left, <b>87.1%</b> fewer. Hints also made code reviews faster for the new team.',
      7: 'The monthly report to the client shows modules strict (9 of 12), the error trend and the production bugs avoided.'
    };
    var draw = function (a, k) {
      var on = 'sit nt';
      for (var i = 0; i < MODS.length; i++) on += ' m' + i;
      if (k >= 2) on += ' lg';
      if (k >= 4) on += ' ch';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      MODS.forEach(function (m, i) {
        var t = i < STRICT[k] ? 'green' : i < STRICT[k] + CHECKED[k] ? 'blue' : 'gray';
        L.tone(a, 'm' + i, t);
      });
      var shown = k <= 4 ? 1 : k === 5 ? 3 : 5;
      ERR.forEach(function (e, i) { a.css(L.id('e' + i), 'width', (i < shown ? 100 * e / ERR[0] : 0) + '%'); });
      L.cls(a, 'sit', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 6 ? 'green' : k === 4 ? 'amber' : k === 7 ? 'purple' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-gradual-typing', title: 'Adding Types to a Legacy Codebase', pillar: 'Legacy code', file: 'pyproject.toml',
      tag: 'A vendor takes over an untyped 60,000-line system. Instead of a big rewrite, it adds types <b>module by module</b>: strict for new code, boundaries first, and a CI <b>ratchet</b> on the error count.',
      code: [
        '# pyproject.toml (excerpt)',
        '[tool.mypy]',
        'python_version = "3.12"',
        'files = ["src"]',
        'warn_unused_ignores = true',
        '',
        '[[tool.mypy.overrides]]',
        'module = ["billing.*", "api.*"]',
        'strict = true            # new code',
        '',
        '[[tool.mypy.overrides]]',
        'module = ["legacy.*"]',
        'ignore_errors = true     # for now',
        '',
        '# legacy/orders.py: before',
        'def load(order_id):',
        '    return db.fetch_one(SQL, order_id)',
        '',
        '# after: typed at the boundary',
        'class OrderRow(TypedDict):',
        '    id: str',
        '    total_yen: int',
        '',
        'def load(order_id: str) -> OrderRow | None:',
        '    return db.fetch_one(SQL, order_id)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[14, 15, 16], '<b>Minato Systems</b> (fictional) takes over a Tokyo retailer’s Python system: 60,000 lines and no hints. Nobody knows what load() returns.', 3800],
        [[1, 2, 3, 4], 'Step one: add <b>mypy</b> to CI with default settings. Unannotated functions are not checked inside, so the start is gentle.', 3600],
        [[6, 7, 8, 10, 11, 12], 'New code is <b>strict</b> from day one; old modules are ignored for now. The type-safe area can only grow.', 3600],
        [[18, 19, 20, 21, 23, 24], 'Next, type the <b>boundaries</b>: what the database and APIs return. One TypedDict makes every caller checkable, and None must be handled.', 4000],
        [[1, 4], 'Turning on deeper checks shows 1,240 errors. CI records the number and fails if it <b>rises</b>, so every change leaves things a little better.', 3800],
        [[6, 7], 'Sprint by sprint the count falls and modules are promoted. Missing types for libraries come from stub packages.', 3600],
        [[8], 'After five sprints: <b>160</b> errors, 87.1% fewer. Production None bugs became rare, and reviews got faster.', 3600],
        [[7, 8], 'Progress goes into the monthly report to the client: modules strict, error trend, incidents avoided. Visible numbers keep the budget.', 3800],
        [[7, 11, 23], 'Strict for the new, boundaries first, a ratchet for the rest: typing a legacy codebase without stopping the business.', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-batch-incident': {
      facts: [['Quadratic (O(n²))', 'Work grows with the square of the input: 4× the data, 16× the time'],
        ['Batch window', 'The time a job is allowed to run before something depends on its result'],
        ['Blameless postmortem', 'An incident review that looks for causes in systems and process, not people'],
        ['Prevention measures', 'Actions that stop a repeat (再発防止策 in Japanese incident reports)']],
      pitfalls: ['Testing batch jobs only with small sample data.',
        'Alerting only when the job fails, not when it is about to miss its deadline.',
        'Fixing the line and skipping the test, chart or review rule that would catch the next one.'],
      uses: ['Nightly points, billing, payroll and report jobs with a hard deadline.',
        'Capacity planning before a campaign or a merger brings more data.',
        'Writing incident reports for clients with timeline, cause and measures.'],
      interview: [{ q: 'A nightly job suddenly misses its deadline after data growth. How do you investigate?', a: 'Compare growth in data with growth in runtime: 4× data and 16× time points to quadratic code. Profile on a production-size copy, fix the hot spot, measure again, then add a runtime alert and a production-size test so it cannot creep back.' }]
    },
    'py-rate-limit-client': {
      facts: [['HTTP 429', 'Too Many Requests: the client went over a rate limit'],
        ['Retry-After', 'Response header with seconds (or an HTTP date) to wait before retrying'],
        ['Exponential backoff', 'Waits that double after each failure, usually with a maximum and a retry limit'],
        ['asyncio.Semaphore(n)', 'Lets at most n tasks into a block at once; the others wait']],
      pitfalls: ['Retrying immediately in a tight loop, which makes the overload worse.',
        'Holding the semaphore while sleeping, so retries block healthy requests.',
        'Retrying non-idempotent requests (orders, payments) without an idempotency key.'],
      uses: ['Syncing stock, prices or orders with partners and marketplaces.',
        'Calling SaaS APIs with published rate limits from batch jobs.',
        'Web scrapers and crawlers that must stay polite.'],
      interview: [{ q: 'Why add jitter to backoff?', a: 'Without jitter, many clients that failed at the same moment retry at the same moment again and hit the server in waves. A small random delay spreads the retries out, so the server recovers faster.' }]
    },
    'py-gradual-typing': {
      facts: [['Gradual typing', 'Mixing typed and untyped code; the checker only checks what is annotated (and what you enable)'],
        ['check_untyped_defs', 'mypy option to also check the bodies of functions without annotations'],
        ['Overrides', 'Per-module mypy settings, e.g. strict for new packages, ignore_errors for legacy ones'],
        ['Stub packages', 'types-* packages with type information for libraries that ship none']],
      pitfalls: ['Switching on strict for the whole codebase on day one and drowning the team in errors.',
        'Silencing errors with # type: ignore without a code or a ticket, so they are never fixed.',
        'Typing internal helpers first while the risky boundaries (DB, APIs) stay untyped.'],
      uses: ['Taking over a legacy system from another vendor or team.',
        'Preparing a large refactor or a Python version upgrade safely.',
        'Showing a client measurable quality progress in monthly reports.'],
      interview: [{ q: 'How would you introduce type checking to a large untyped codebase?', a: 'Add the checker to CI with lenient defaults, make new modules strict, type the boundaries (DB rows, API payloads) first, then enable stricter options per module while a ratchet stops the error count from growing. Report progress so the work stays visible.' }]
    }
  });
})();
