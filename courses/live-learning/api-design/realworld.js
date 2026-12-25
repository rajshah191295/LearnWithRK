/* API Design track: Real-world lessons (level 'pro'): designing with a client team (Japan), a breaking-change
 * incident, and an API review checklist. Built with the TAPI builder from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * Sakura Mart, Hikari Books and every person and figure here are fictional. Practices described for Japanese
 * client projects are common habits, not rules. */
(function () {
  'use strict';
  var T = window.TAPI;
  var S = [];
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Designing with a client team ======================= */
  (function () {
    var B = T.lesson('tapidesign-cs-');
    var CONV = [['field names', 'camelCase'], ['errors', 'RFC 9457'], ['times', 'ISO 8601 +09:00'], ['paging', 'cursor ≤ 100'], ['auth', 'bearer token']];
    var QA = [['Q1', 'Are points real-time?', 'yes, < 1 s'], ['Q2', 'Max items per order?', '50'], ['Q3', 'Refunds in this phase?', 'phase 2']];
    var REV = [['0.9', '04-03', 'draft for review'], ['1.0', '04-10', 'approved'], ['1.1', '05-08', '+ pointsExpireAt']];
    var WEEKS_SAVED = 3;
    if (CONV.length !== 5 || QA.length !== 3 || REV.length !== 3) throw new Error('client-team-spec: data');
    var conv = CONV.map(function (c, k) { return '<div class="tapidesign-cs-li">' + B.sp('ck' + k, '○', 'off') + ' <span>' + c[0] + '</span><b>' + c[1] + '</b></div>'; }).join('');
    var ticks = function (n) { var o = {}, t = {}; CONV.forEach(function (c, k) { o['ck' + k] = k < n ? '' : 'off'; t['ck' + k] = k < n ? '✓' : '○'; }); return { tone: o, text: t }; };
    var qa = QA.map(function (q, k) { return '<div class="tapidesign-cs-qa"><b>' + q[0] + '</b><span>' + q[1] + '</span>' + B.sp('qa' + k, 'open', 'amber') + '</div>'; }).join('');
    var answers = function (n) { var o = {}, t = {}; QA.forEach(function (q, k) { o['qa' + k] = k < n ? 'green' : 'amber'; t['qa' + k] = k < n ? q[2] : 'open'; }); return { tone: o, text: t }; };
    var rev = function (n) { return REV.slice(0, n).map(function (r) { return 'v' + r[0] + ' · ' + r[1] + ' · ' + r[2]; }).join('\n'); };
    var t0 = ticks(0), t5 = ticks(5), a0 = answers(0), a3 = answers(3);

    S.push(B.scene({
      level: 'pro', id: 'client-team-spec', title: 'Designing an API with a Client Team', pillar: 'Real world', file: 'openapi.yaml', lang: 'yaml',
      tag: 'Agree the contract <b>before</b> code: one OpenAPI source, a generated specification document for review and approval, a Q&amp;A log, and a mock server.',
      code: [
        '# openapi.yaml = source of the 仕様書',
        'openapi: 3.1.0',
        'info:',
        '  title: Sakura Mart Points API',
        '  version: 1.1.0',
        '# agreed conventions (v1.0)',
        '#  fields   camelCase',
        '#  errors   RFC 9457 problem+json',
        '#  times    ISO 8601, +09:00',
        '#  dates    2026-04-01 (no time)',
        '#  paging   cursor, limit <= 100',
        '#  auth     bearer token',
        '# 改訂履歴 revision history',
        '#  0.9  2026-04-03  draft for review',
        '#  1.0  2026-04-10  approved',
        '#  1.1  2026-05-08  + pointsExpireAt',
        '# 質疑応答表 Q&A log',
        '#  Q1 points real-time? -> yes',
        '#  Q2 items per order?  -> max 50',
        '#  Q3 refunds?          -> phase 2'
      ],
      html: LL.svg(B.wire('w1', 'M 370 56 L 418 56')) +
        B.it('cl', 20, 24, '<b>Sakura Mart</b><small>client · app team</small>', { w: 180, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('src', 230, 24, '<div class="hd">openapi.yaml</div><small>single source</small>', { w: 140, cls: 'card tapidesign-cs-c', tone: 'purple' }) +
        B.it('doc', 420, 24, '<div class="hd">API仕様書</div>' + B.sp('dv', 'v0.9 · draft'), { w: 170, cls: 'card tapidesign-cs-c', tone: 'gray' }) +
        B.it('vd', 610, 24, '<b>Our team</b><small>vendor · backend</small>', { w: 170, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('conv', 20, 120, '<div class="hd">conventions</div>' + conv, { w: 270, cls: 'card', tone: 'green' }) +
        B.it('qa', 310, 120, '<div class="hd">質疑応答表 · Q&amp;A log</div>' + qa, { w: 470, cls: 'card', tone: 'amber' }) +
        B.it('rev', 310, 120, '<div class="hd">改訂履歴 · revision history</div>' + B.sp('rvt', '–'), { w: 470, cls: 'card tapidesign-cs-rev', tone: 'purple' }) +
        B.it('mock', 20, 120, '<div class="hd">mock server</div>' + B.sp('mkt', '–'), { w: 270, cls: 'card tapidesign-cs-rev', tone: 'blue' }) +
        B.it('note', 20, 296, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Agree on paper, then build in parallel'),
      steps: [
        { line: [0], say: 'Sakura Mart, a Tokyo retailer, hires our team to build a points API for its app. Their team expects a reviewed <b>API仕様書</b> (API specification) before any code.',
          only: 'cl vd note', tone: merge(t0.tone, a0.tone, { note: 'gray' }), text: merge(t0.text, a0.text, { nt: 'In many Japanese client projects the design documents are reviewed and approved step by step, and later checked at acceptance. Plan for that.' }) },
        { line: [0, 1, 2, 3, 4], say: 'We keep <b>openapi.yaml</b> as the single source and <b>generate</b> the document the client reads (often Excel or Word) from it.',
          show: 'src doc', wires: 'w1', tone: { doc: 'gray', note: 'purple' }, text: { dv: 'v0.9 · draft', nt: 'Hand-edited spreadsheets drift from the code. Generating the document keeps the <b>review copy</b> and the contract identical.' },
          send: [['src', 'doc', 'generate']] },
        { line: [5, 6, 7, 10, 11], say: 'First meeting: agree the <b>conventions</b>, not endpoints. Naming, error format, paging and auth, once for the whole API.',
          show: 'conv', tone: merge(ticks(5).tone, { note: 'green' }), text: merge(ticks(5).text, { nt: 'Settling style early stops the same argument returning for every endpoint, and the client’s reviewers know what to check.' }) },
        { line: [8, 9], say: 'Time needs care: send times as <b>ISO 8601 with an offset</b> (+09:00 for Japan time), and business dates like a closing day as plain dates.',
          tone: merge(t5.tone, { ck2: 'hl', note: 'blue' }), text: merge(t5.text, { nt: '<b>2026-04-01T09:00:00+09:00</b> is a moment; <b>2026-04-01</b> is a calendar day. Mixing them causes “off by one day” bugs at midnight UTC.' }) },
        { line: [16, 17, 18, 19], say: 'Questions go into a <b>Q&amp;A log</b> (質疑応答表) with a number, owner and answer, so decisions are traceable later.',
          show: 'qa', tone: merge(t5.tone, a0.tone, { note: 'amber' }), text: merge(t5.text, a0.text, { nt: 'Every open question has a <b>due date</b>. Unanswered questions are the most common reason a schedule slips.' }) },
        { line: [17, 18, 19], say: 'Answers arrive: points are real-time, orders hold up to 50 items, refunds move to <b>phase 2</b>. The spec is updated to match each answer.',
          tone: merge(t5.tone, a3.tone, { note: 'green' }), text: merge(t5.text, a3.text, { nt: '“Out of scope for now” is also an answer. Writing it down protects both sides at acceptance time.' }) },
        { line: [12, 13, 14], say: 'Review meeting: comments fixed, version <b>1.0</b> is approved. The revision history records who changed what and when.',
          hide: 'qa', show: 'rev', tone: merge(t5.tone, { doc: 'green glow', note: 'purple' }), text: merge(t5.text, { dv: 'v1.0 · approved ✓', rvt: rev(2), nt: 'Approval is a <b>baseline</b>: later changes are compared against it, not against memory.' }), flash: 'doc' },
        { line: [1, 2], say: 'The same file starts a <b>mock server</b>. Sakura Mart’s app team builds screens against it while we build the real backend.',
          hide: 'conv', show: 'mock', tone: { doc: 'green', note: 'blue' }, text: { mkt: 'example responses from the spec\napp team starts now, not after us', nt: 'Building in parallel saves about <b>' + WEEKS_SAVED + ' weeks</b> here, and the client finds design problems while they are cheap to fix.' },
          send: [['src', 'mock', 'mock'], ['mock', 'cl', 'JSON', 'ok', 600]] },
        { line: [15], say: 'In May the client asks for an expiry date on points. It is <b>additive</b>, so it becomes v1.1: new field, new revision row, regenerated document.',
          tone: { doc: 'green', note: 'green' }, text: { dv: 'v1.1 · approved ✓', rvt: rev(3), nt: 'Small, recorded, additive changes keep trust. A breaking change would need a new version and a migration plan.' }, flash: 'dv' },
        { line: [0, 14], say: 'A clear contract, agreed in the client’s own review process, lets both teams move fast without surprises.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. A breaking-change incident ======================= */
  (function () {
    var B = T.lesson('tapidesign-bc-');
    var USERS = 120000, OLD_SHARE = 0.38;
    var AFFECTED = Math.round(USERS * OLD_SHARE);
    var TL = [['10:00', 'API 2.8 deployed'], ['10:05', 'old apps crash'], ['10:40', 'tickets spike'], ['10:52', 'rollback to 2.7'], ['11:10', 'all clear']];
    var mins = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
    var OUTAGE = mins(TL[3][0]) - mins(TL[0][0]);
    var CRASH = [0.2, 0.2, 37.5, 38.1, 37.9, 0.3];        /* % of order-history views that crash, by 10-minute slot */
    if (AFFECTED !== 45600 || OUTAGE !== 52 || CRASH.length !== 6) throw new Error('breaking-change-incident: data');
    var tl = TL.map(function (e, k) { return B.it('e' + k, 20, 24 + k * 46, '<b>' + e[0] + '</b> ' + e[1], { w: 240, cls: 'tapidesign-ep tapidesign-bc-e', tone: 'gray' }); }).join('');
    var bars = CRASH.map(function (v, k) { return '<i id="@k' + k + '"></i>'; }).join('');
    var crash = function (n) { var o = {}; CRASH.forEach(function (v, k) { o['k' + k] = { height: (k < n ? Math.max(2, v * 2) : 0) + 'px' }; }); return o; };
    var ev = function (n, extra) { var o = {}; TL.forEach(function (e, k) { o['e' + k] = k < n ? 'gray' : 'gray'; }); return Object.assign(o, extra || {}); };
    var shown = function (n) { return TL.slice(0, n).map(function (e, k) { return 'e' + k; }).join(' '); };

    S.push(B.scene({
      level: 'pro', id: 'breaking-change-incident', title: 'A Breaking-Change Incident', pillar: 'Real world', file: 'pr-812.js', lang: 'javascript',
      tag: 'A one-word rename broke ' + Math.round(OLD_SHARE * 100) + '% of the app while every server graph stayed green. The fix is a process: expand, migrate, contract, and test the contract in CI.',
      code: [
        '// PR #812 "cleanup: clearer names"',
        '// GET /orders response',
        '- total: 4800,',
        '+ totalAmount: 4800,',
        '',
        '// app 5.1 (still on 38% of phones)',
        'const label = yen(order.total);',
        '// yen(undefined) -> TypeError',
        '',
        '// the fix: expand, migrate, contract',
        '{ total: 4800,        // deprecated',
        '  totalAmount: 4800 } // new',
        '// CI: OpenAPI diff, fail on breaking',
        '// CI: consumer contract tests',
        '//     for every supported app'
      ],
      html: tl +
        B.it('diff', 290, 24, B.sp('dft', '–'), { w: 260, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('api', 570, 24, '<div class="hd">API dashboard</div><div class="field"><i>2xx rate</i><b>99.9%</b></div><div class="field"><i>p95</i><b>180 ms</b></div>', { w: 210, cls: 'card', tone: 'green' }) +
        B.it('app', 570, 150, '<div class="hd">app crash reports</div><div class="tapidesign-bc-ch">' + bars + '</div>', { w: 210, cls: 'card', tone: 'red' }) +
        B.it('mix', 290, 150, '<div class="hd">app versions in use</div><div class="tapidesign-bc-mix"><i style="width:' + (100 - OLD_SHARE * 100) + '%">5.2+ · ' + (100 - OLD_SHARE * 100) + '%</i><i style="width:' + OLD_SHARE * 100 + '%">≤ 5.1 · ' + OLD_SHARE * 100 + '%</i></div>', { w: 260, cls: 'card', tone: 'gray' }) +
        B.it('note', 20, 290, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Never rename in place: expand, migrate, then contract'),
      steps: [
        { line: [0, 1, 2, 3], say: 'Hikari Books’ backend team tidies field names. PR #812 renames <code>total</code> to <code>totalAmount</code>. Review sees a harmless cleanup.',
          only: 'diff', text: { dft: 'GET /orders/42  →\n- "total": 4800,\n+ "totalAmount": 4800,' }, tone: { diff: 'amber' }, css: crash(0) },
        { line: [3], say: '<b>10:00</b>: API 2.8 goes live. Tests pass, latency is fine, the server dashboard is green.',
          show: 'e0 api', tone: ev(1, { e0: 'blue' }), css: crash(0) },
        { line: [5, 6, 7], say: '<b>10:05</b>: on phones still running app 5.1 the order screen crashes. That old version is on <b>' + OLD_SHARE * 100 + '%</b> of active phones.',
          show: 'e1 app mix', tone: ev(2, { e0: 'blue', e1: 'red', mix: 'red' }), css: crash(4), flash: 'e1' },
        { line: [6, 7], say: 'Yet the API dashboard stays green: every response is a valid <b>200</b>. The failure happens inside the client, where server monitoring cannot see it.',
          show: 'note', tone: ev(2, { e0: 'blue', e1: 'red', mix: 'red', api: 'green glow', note: 'red' }), css: crash(4),
          text: { nt: 'A breaking change is often a <b>successful</b> response with the wrong shape. Watch client crash rates and errors per app version, not only server status codes.' } },
        { line: [0], say: '<b>10:40</b>: support tickets pile up. On-call links the crash spike to the deploy time. <b>10:52</b>: rollback to 2.7.',
          show: 'e2 e3', tone: ev(4, { e0: 'blue', e1: 'red', e2: 'amber', e3: 'green', mix: 'red', api: 'green', note: 'amber' }), css: crash(5),
          text: { nt: 'Rollback first, investigate second. A fast, practised <b>rollback</b> path limited the outage to ' + OUTAGE + ' minutes.' } },
        { line: [0], say: '<b>11:10</b>: crash rate back to normal. Impact: about <b>' + comma(AFFECTED) + '</b> users could not open their orders for ' + OUTAGE + ' minutes.',
          show: 'e4', tone: ev(5, { e0: 'blue', e1: 'red', e2: 'amber', e3: 'green', e4: 'green', mix: 'red', api: 'green', note: 'gray' }), css: crash(6),
          text: { nt: USERS.toLocaleString('en-US') + ' active users × ' + OLD_SHARE * 100 + '% on old versions = <b>' + comma(AFFECTED) + '</b> affected. Numbers like this go in the postmortem, not blame.' } },
        { line: [12, 13, 14], say: 'Blameless postmortem: the engineer did what the process allowed. Nothing in CI knew that a rename <b>breaks</b> the contract.',
          tone: { note: 'purple' }, text: { nt: 'Root cause: no automatic <b>breaking-change check</b> and no tests from the app’s point of view. Fix the system, not the person.' } },
        { line: [9, 10, 11], say: 'The safe way: <b>expand</b> (send both fields), <b>migrate</b> (apps move to totalAmount), <b>contract</b> (remove total once old apps are gone).',
          hide: 'app', tone: { diff: 'green', mix: 'gray', note: 'green' }, text: { dft: 'GET /orders/42  →\n  "total": 4800,       deprecated\n+ "totalAmount": 4800,', nt: 'Removal waits until data says no supported app reads <b>total</b>, for example after a forced minimum app version.' } },
        { line: [12, 13, 14], say: 'CI now diffs the OpenAPI file against the release and runs <b>consumer contract tests</b> for every supported app version. PR #812 would fail.',
          tone: { note: 'blue' }, text: { nt: 'Two cheap guards: an <b>OpenAPI diff</b> that fails on removed or renamed fields, and tests that replay what each app version expects.' } },
        { line: [9, 12], say: 'Old clients live longer than you think. Change the contract only by adding, and let CI prove it.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. API review checklist ======================= */
  (function () {
    var B = T.lesson('tapidesign-ar-');
    var CHECK = ['naming & URLs', 'method & idempotency', 'status codes & errors', 'data shapes', 'pagination', 'auth & scopes', 'rate limits', 'compatibility', 'docs & examples'];
    var BEFORE = [0, 0, 0, 0, 0, 0, 0, 1, 0];
    var passB = BEFORE.reduce(function (s, v) { return s + v; }, 0);
    if (CHECK.length !== 9 || passB !== 1) throw new Error('api-review-checklist: data');
    var rows = CHECK.map(function (c, k) { return '<div class="tapidesign-ar-li">' + B.sp('m' + k, '·', 'gray') + '<span>' + c + '</span></div>'; }).join('');
    /* state after reviewing items < n; fixed = items already fixed */
    var st = function (n, fixed) {
      var tone = {}, text = {};
      CHECK.forEach(function (c, k) {
        if (fixed.indexOf(k) >= 0) { tone['m' + k] = 'green'; text['m' + k] = '✓'; }
        else if (k < n) { tone['m' + k] = BEFORE[k] ? 'green' : 'red'; text['m' + k] = BEFORE[k] ? '✓' : '✕'; }
        else { tone['m' + k] = 'gray'; text['m' + k] = '·'; }
      });
      var pass = CHECK.filter(function (c, k) { return text['m' + k] === '✓'; }).length;
      text.sc = pass + ' / ' + CHECK.length;
      return { tone: tone, text: text, pass: pass };
    };
    var ALL = []; for (var i = 0; i < CHECK.length; i++) ALL.push(i);
    var s1 = st(2, []), s2 = st(4, []), s3 = st(5, []), s4 = st(7, []), s5 = st(9, []), s6 = st(9, ALL);
    if (s5.pass !== passB || s6.pass !== 9) throw new Error('api-review-checklist: score');
    var PROP = 'POST /getCustomerPoints\n{ "customer_id": 9 }\n→ 200 { "Points": "1,200",\n        "err": null }\nGET /pointHistory?page=3';

    S.push(B.scene({
      level: 'pro', id: 'api-review-checklist', title: 'The API Review Checklist', pillar: 'Real world', file: 'review.yaml', lang: 'yaml',
      tag: 'A short, shared <b>checklist</b> turns API review from taste into a repeatable check. Walk a real proposal through it and fix what fails.',
      code: [
        '# proposal (PR #640)',
        'POST /getCustomerPoints',
        '{ "customer_id": 9 }',
        '-> 200 { "Points": "1,200", "err": null }',
        'GET /pointHistory?page=3',
        '',
        '# after review',
        'GET /customers/{customerId}/points',
        '-> 200 { "balance": 1200,',
        '         "expiresAt": "2026-12-31" }',
        '-> 404 problem+json  # not yours',
        'GET /customers/{customerId}/point-events',
        '    ?limit=50&cursor=...',
        'security: [ { bearer: [points:read] } ]',
        '# 429 + Retry-After documented',
        '# examples for every response'
      ],
      html: B.it('prop', 20, 24, '<span class="h">proposal · PR #640</span>' + PROP, { w: 330, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('fix', 20, 160, '<span class="h">after review</span>' + B.sp('fxt', '–'), { w: 330, cls: 'tapidesign-msg', tone: 'green' }) +
        B.it('list', 370, 24, '<div class="hd">review checklist · score ' + B.sp('sc', '0 / 9') + '</div>' + rows, { w: 410, cls: 'card', tone: 'purple' }) +
        B.it('note', 20, 318, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Same checklist, every endpoint, before it ships'),
      steps: [
        { line: [0, 1, 2, 3, 4], say: 'A teammate proposes two endpoints for Sakura Mart’s points feature. The team reviews every new endpoint against the <b>same nine questions</b>.',
          only: 'prop list', tone: st(0, []).tone, text: st(0, []).text },
        { line: [1, 7], say: '<b>Naming</b> and <b>method</b> fail: a verb in the path, and POST used to read. Reading points is a safe GET on a resource.',
          show: 'fix note', tone: merge(s1.tone, { note: 'red' }), text: merge(s1.text, { fxt: 'GET /customers/{customerId}/points', nt: 'A GET can be cached and retried; a POST for reads hides that it is safe and breaks both.' }) },
        { line: [3, 8, 9, 10], say: '<b>Errors</b> hide in a 200 body, and <b>shapes</b> fail: PascalCase, a formatted string for a number. Fix both.',
          tone: merge(s2.tone, { note: 'red' }), text: merge(s2.text, { fxt: 'GET /customers/{customerId}/points\n→ 200 { "balance": 1200,\n         "expiresAt": "2026-12-31" }\n→ 404 problem+json', nt: 'Real status codes plus problem+json; an integer balance in camelCase, like every other endpoint.' }) },
        { line: [4, 11, 12], say: '<b>Pagination</b>: point history grows forever and new events arrive constantly, so page numbers will skip and repeat. Use a cursor.',
          tone: merge(s3.tone, { note: 'amber' }), text: merge(s3.text, { fxt: 'GET /customers/{customerId}/points\nGET /customers/{customerId}/point-events\n    ?limit=50&cursor=…', nt: 'History lists are the classic case for cursor paging with a sort on (createdAt, id).' }) },
        { line: [13], say: '<b>Auth</b> fails worst: any valid token could read any customer. Require a <b>scope</b> and check that the customer belongs to the caller.',
          tone: merge(s4.tone, { note: 'red', m5: 'red glow' }), text: merge(s4.text, { nt: 'Changing the id in the URL must never show another person’s points. Answer <b>404</b> (or 403) and log it: this is broken object-level authorisation.' }) },
        { line: [14], say: '<b>Rate limits</b>: missing. <b>Compatibility</b>: passes, both endpoints are new. <b>Docs</b>: no examples yet.',
          tone: merge(s5.tone, { note: 'amber' }), text: merge(s5.text, { nt: 'Only <b>' + passB + ' of 9</b> pass. That is normal for a first draft; the checklist makes the gaps visible in minutes.' }) },
        { line: [7, 8, 9, 10, 11, 12, 13, 14, 15], say: 'After one round of fixes all nine checks pass. The OpenAPI file now holds scopes, limits and an example for every response.',
          tone: merge(s6.tone, { note: 'green', list: 'purple glow' }), text: merge(s6.text, { fxt: 'GET /customers/{customerId}/points\nGET /customers/{customerId}/point-events\nsecurity: bearer [points:read]\n429 + Retry-After · examples ✓', nt: 'Score <b>9 / 9</b>. Review happened on the <b>spec</b>, before any code: the cheapest moment to change an API.' }) },
        { line: [0, 6], say: 'Keep the checklist short, put it in the pull-request template, and let a linter check the mechanical parts automatically.',
          tone: merge(s6.tone, { note: 'blue', list: 'purple' }), text: merge(s6.text, { nt: 'Linters can check naming, status codes and error schemas. People then spend review time on <b>meaning</b>: is this the right resource for the client?' }) },
        { line: [6, 7], say: 'A checklist does not replace judgement. It makes sure judgement is spent on the hard questions.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-team-spec': {
      facts: [
        ['API仕様書', 'API specification document; Japanese clients often review it with basic and detailed design (基本設計・詳細設計)'],
        ['Single source', 'Keep OpenAPI as the source and generate the review document, so they never drift'],
        ['質疑応答表', 'Q&amp;A log: numbered questions with owner, due date and answer'],
        ['改訂履歴', 'Revision history: version, date, change and author, on the document itself'],
        ['Mock server', 'Serves example responses from the spec so the client can build early']
      ],
      pitfalls: [
        'Sending endpoint lists before agreeing conventions, so every review reopens naming and error format.',
        'Keeping the spec only in a hand-edited spreadsheet that drifts from the real API.',
        'Answering questions in chat only, with nothing traceable at acceptance time.',
        'Mixing local times without offsets and calendar dates in the same field type.'
      ],
      uses: [
        'Contract development for a client in Japan with formal review and approval steps.',
        'Any multi-team project where front-end and back-end are built by different companies.',
        'Change requests after approval: compare against the approved baseline version.'
      ],
      interview: [
        { q: 'How do you keep a Word or Excel API spec in sync with the code?', a: 'Treat OpenAPI as the source of truth, generate the document from it for each review, version both together, and check the running API against the OpenAPI file in CI.' },
        { q: 'Why agree conventions before endpoints?', a: 'Because conventions (naming, errors, dates, paging, auth) apply everywhere. Settling them once makes each endpoint review short and keeps the API consistent.' }
      ]
    },
    'breaking-change-incident': {
      facts: [
        ['Breaking change', 'Any change that makes an existing client fail or misread: renames, removals, type changes'],
        ['Expand / contract', 'Add the new form next to the old, migrate clients, remove the old form last'],
        ['Contract tests', 'Tests that check the API still serves what each consumer expects'],
        ['OpenAPI diff', 'A CI step that compares specs and fails on breaking differences'],
        ['Blameless postmortem', 'Timeline, impact, root causes in the system, and owned follow-up actions']
      ],
      pitfalls: [
        'Judging a change by server metrics only: the client may be failing on a valid 200.',
        'Assuming everybody updates their app quickly.',
        'Renaming fields for style in a minor release.',
        'Postmortems that name a person as the root cause.'
      ],
      uses: [
        'Mobile backends, where old app versions stay installed for a long time.',
        'Public APIs with consumers you cannot update yourself.',
        'Designing release checklists and CI gates for API repositories.'
      ],
      interview: [
        { q: 'How would you rename a response field safely?', a: 'Add the new field and keep sending the old one, mark the old one deprecated in docs and headers, migrate clients, measure who still depends on it, and remove it only when usage is gone or behind a new version.' },
        { q: 'Why did monitoring miss this incident?', a: 'The API returned valid 200 responses. The failure was in clients parsing the new shape, so only client-side crash and error monitoring, split by app version, could see it.' }
      ]
    },
    'api-review-checklist': {
      facts: [
        ['Naming & methods', 'Nouns in paths, standard methods, safe and idempotent where possible'],
        ['Errors & status', 'Correct status codes and one problem-details format'],
        ['Shapes & paging', 'Shared conventions for fields, ids, dates, money; cursor paging for growing lists'],
        ['Security', 'Authentication, scopes, and object-level checks on every id in the URL'],
        ['Operability', 'Rate limits, idempotency keys for writes, compatibility, examples in the spec']
      ],
      pitfalls: [
        'Reviewing code instead of the contract, when changes are already expensive.',
        'A 60-item checklist nobody reads; keep it to what really breaks clients.',
        'Skipping the object-level authorisation check because the token is valid.',
        'Treating style comments and contract problems with the same weight.'
      ],
      uses: [
        'A pull-request template for every change to the OpenAPI file.',
        'Design reviews with partner or client teams.',
        'Feeding the mechanical items into an API linter in CI.'
      ],
      interview: [
        { q: 'What do you check first when reviewing a new endpoint?', a: 'Who the client is and what it needs, then whether the resource and method fit. After that the mechanical items: status codes, error format, shapes, paging, auth and limits, ideally with a linter.' },
        { q: 'What is broken object-level authorisation?', a: 'An API that checks the caller is logged in but not that the object id in the request belongs to them, so changing the id exposes someone else’s data. Every handler must check ownership or permissions on the object.' }
      ]
    }
  });
})();
