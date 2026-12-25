/* API Design track: Intermediate lessons (level 'mid'): problem details, pagination, filtering & sorting, OpenAPI.
 * Built with the TAPI builder from core.js (each step lists what changes; the builder paints the full state).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TAPI, ep = T.ep;
  var S = [];
  /* tone map for spans named p0..pN: on(list) -> { p3: '', p4: '' } ; t = tone */
  var tmap = function (p, list, t) { var o = {}; list.forEach(function (k) { o[p + k] = t; }); return o; };
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var upto = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  /* ======================= 1. Problem details ======================= */
  (function () {
    var B = T.lesson('tapidesign-pd-');
    var GOOD = ['HTTP/1.1 422 Unprocessable Content', 'Content-Type: application/problem+json', '', '{',
      '  "type": "https://fern.example/probs/stock",', '  "title": "Not enough stock",', '  "status": 422,',
      '  "detail": "Only 1 tea left; you asked for 2.",', '  "instance": "/errors/7f3a9c",', '  "errors": [',
      '    { "pointer": "#/items/0/qty",', '      "detail": "must be at most 1" }', '  ]', '}'];
    var STOCK = 1, ASKED = 2;
    if (GOOD.length !== 14 || ASKED - STOCK !== 1) throw new Error('problem-details: data');
    var lines = GOOD.map(function (l, k) { return B.sp('g' + k, l || ' ', 'off'); }).join('\n');
    var G = function (list, t) { return tmap('g', list, t); };

    S.push(B.scene({
      level: 'mid', id: 'problem-details', title: 'Errors with Problem Details', pillar: 'Contracts', file: 'error.http', lang: 'yaml',
      tag: 'Give every error the <b>same shape</b>: a status code plus an <code>application/problem+json</code> body (RFC 9457) that people and programs can both read.',
      code: [
        '# one error format for every endpoint',
        'HTTP/1.1 422 Unprocessable Content',
        'Content-Type: application/problem+json',
        '',
        '{',
        '  "type": "https://fern.example/probs/stock",',
        '  "title": "Not enough stock",',
        '  "status": 422,',
        '  "detail": "Only 1 tea left; you asked for 2.",',
        '  "instance": "/errors/7f3a9c",',
        '  "errors": [',
        '    { "pointer": "#/items/0/qty",',
        '      "detail": "must be at most 1" }',
        '  ]',
        '}'
      ],
      html: B.it('b0', 20, 22, '<span class="h">POST /orders → 400</span>{ "error": "bad" }', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('b1', 20, 90, '<span class="h">GET /users/9 → 500</span>Invalid input   (plain text)', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('b2', 20, 158, '<span class="h">PUT /carts/7 → 200 (!)</span>{ "code": 1042, "msg": "fail" }', { w: 300, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('cl', 20, 22, '<span class="h">client · one handler for all</span>if (isProblem(res)) {\n  const p = await res.json();\n  toast(p.title, p.detail);\n  p.errors?.forEach(markField);\n}',
          { w: 300, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('good', 340, 22, '<span class="h">RFC 9457 problem details</span>' + lines, { w: 440, cls: 'tapidesign-msg', tone: 'green' }) +
        B.it('note', 20, 236, B.sp('nt', '–'), { w: 300, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'One error shape: status + type + title + detail'),
      steps: [
        { line: [0], say: 'Fern Market’s three teams each invented an error format. A client calling all three needs <b>three</b> parsers.',
          only: 'b0 b1 b2 note', tone: { b0: 'amber', b1: 'amber', b2: 'amber', note: 'amber' },
          text: { nt: 'Different keys (<b>error</b>, <b>msg</b>), plain text, numeric codes: every client must special-case every endpoint.' } },
        { line: [0], say: 'Worse, one endpoint returns <b>200</b> with an error inside. Monitors count it as a success and retries never happen.',
          tone: { b2: 'red glow', b1: 'red', note: 'red' },
          text: { nt: 'The status code must match the outcome. And bad input is a <b>4xx</b>, never a 500.' }, flash: 'b2' },
        { line: [1, 2], say: 'The fix is a shared standard: <b>Problem Details</b> (RFC 9457, which replaced RFC 7807). Its media type tells clients what follows.',
          show: 'good', tone: merge({ b0: 'gray dim', b1: 'gray dim', b2: 'gray dim', note: 'green' }, G([0, 1], 'hl'), G([2], '')),
          text: { nt: 'The <b>status line</b> still carries the real code; the body adds detail in a known shape.' } },
        { line: [5, 6], say: '<b>type</b> is a URI naming the kind of problem (it can link to a docs page). <b>title</b> is its short, fixed summary.',
          tone: merge(G([0, 1, 2, 3, 13], ''), G([4, 5], 'hl')),
          text: { nt: 'Clients branch on <b>type</b>, not on the English text. The title is the same every time this problem happens.' } },
        { line: [7, 8], say: '<b>status</b> repeats the HTTP code (handy when the body is logged alone). <b>detail</b> explains this case: only ' + STOCK + ' tea left, you asked for ' + ASKED + '.',
          tone: merge(G([0, 1, 2, 3, 4, 5, 13], ''), G([6, 7], 'hl')),
          text: { nt: '<b>detail</b> is for people. Say what happened and what to do next, in plain words.' } },
        { line: [9], say: '<b>instance</b> identifies this one occurrence. Support can search the logs for it when a customer calls.',
          tone: merge(G([0, 1, 2, 3, 4, 5, 6, 7, 13], ''), G([8], 'hl')),
          text: { nt: 'Many teams also add a <b>traceId</b>. Extra members are allowed: the standard calls them extensions.' } },
        { line: [10, 11, 12, 13], say: 'An extension member <b>errors</b> lists each bad field with a JSON Pointer, so a form can mark the exact input.',
          tone: merge(G(upto(10).concat([13]), ''), G([9, 10, 11, 12], 'hl')),
          text: { nt: '<b>#/items/0/qty</b> points at the first item’s qty. Return all field errors at once, not one per attempt.' } },
        { line: [0], say: 'Now every endpoint fails the same way, and the client needs <b>one</b> error handler for the whole API.',
          hide: 'b0 b1 b2', show: 'cl', tone: merge(G(upto(14), ''), { note: 'blue' }),
          text: { nt: 'Shared client code: show title and detail, mark fields, and switch on <b>type</b> for special cases like out-of-stock.' }, flash: 'cl' },
        { line: [8], say: 'Keep secrets out: no stack traces, SQL or server names in <b>detail</b>. Log them on the server under the instance id instead.',
          tone: merge(G(upto(14), ''), G([7, 8], 'hl'), { note: 'red' }),
          text: { nt: 'Error bodies reach end users and attackers. Helpful, yes; revealing, <b>never</b>.' } },
        { line: [1, 4, 5], say: 'A predictable error is part of the contract, just like a predictable success.',
          show: 'moral', hide: 'note', tone: G(upto(14), ''), wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Pagination ======================= */
  (function () {
    var B = T.lesson('tapidesign-pg-');
    var LIMIT = 3;
    var before = ['o10', 'o9', 'o8', 'o7', 'o6', 'o5', 'o4', 'o3', 'o2', 'o1'];
    var after = ['o11'].concat(before);
    var page1 = before.slice(0, LIMIT);
    var offPage2 = after.slice(LIMIT, 2 * LIMIT);
    var curPage2 = after.slice(after.indexOf(page1[LIMIT - 1]) + 1, after.indexOf(page1[LIMIT - 1]) + 1 + LIMIT);
    var dup = offPage2.filter(function (o) { return page1.indexOf(o) >= 0; });
    var DEEP_LIMIT = 50, DEEP_OFFSET = 100000, DEEP_READ = DEEP_OFFSET + DEEP_LIMIT;
    if (page1.join() !== 'o10,o9,o8' || offPage2.join() !== 'o8,o7,o6' || curPage2.join() !== 'o7,o6,o5' || dup.join() !== 'o8' ||
      DEEP_READ !== 100050) throw new Error('pagination: data');
    var Y = function (i) { return 30 + i * 28; };
    var at = function (list) { var o = {}; list.forEach(function (id, i) { o[id] = [20, Y(i)]; }); return o; };
    var rows = after.map(function (id) { return B.it(id, 20, Y(after.indexOf(id)), '<b>' + id + '</b><small>order</small>', { w: 130, h: 24, cls: 'tapidesign-row tapidesign-pg-r', tone: 'gray' }); }).join('');
    var tone = function (list, t) { var o = {}; list.forEach(function (id) { o[id] = t; }); return o; };
    var ALLG = tone(after, 'gray');
    var pct = function (v) { return Math.max(1, Math.round(100 * v)) + '%'; };
    var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

    S.push(B.scene({
      level: 'mid', id: 'pagination', title: 'Pagination: Offset vs Cursor', pillar: 'Collections', file: 'paging.http', lang: 'yaml',
      tag: '<b>Offset</b> paging counts positions, so new rows shift pages under you. A <b>cursor</b> says “continue after this one” and stays correct and fast.',
      code: [
        '# offset: page by position',
        'GET /orders?limit=3&offset=0',
        'GET /orders?limit=3&offset=3',
        '#   a new order arrived -> o8 again',
        '',
        '# cursor: page by "after this row"',
        'GET /orders?limit=3',
        '# { "data": [o10, o9, o8],',
        '#   "nextCursor": "eyJpZCI6Im84In0" }',
        'GET /orders?limit=3',
        '    &cursor=eyJpZCI6Im84In0',
        '# { "data": [o7, o6, o5] }',
        '',
        '# SQL behind a cursor (index seek)',
        'WHERE (created_at, id) < (:t, :id)',
        'ORDER BY created_at DESC, id DESC',
        'LIMIT 3'
      ],
      html: rows +
        B.it('rl', 20, 8, 'newest first', { cls: 'label' }) +
        B.it('rq', 180, 30, B.sp('rqt', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('cost', 560, 30, '<div class="hd">rows read · page 2,001</div>' +
          '<div class="tapidesign-pg-l">offset ' + comma(DEEP_OFFSET) + '</div><div class="tapidesign-bar red"><i id="@ob"></i></div>' +
          '<div class="tapidesign-pg-v">' + comma(DEEP_READ) + '</div>' +
          '<div class="tapidesign-pg-l">cursor</div><div class="tapidesign-bar green"><i id="@cb"></i></div>' +
          '<div class="tapidesign-pg-v">' + DEEP_LIMIT + '</div>', { w: 220, cls: 'card', tone: 'gray' }) +
        B.it('note', 180, 252, B.sp('nt', '–'), { w: 600, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Feeds and big lists: page with a cursor'),
      steps: [
        { line: [0], say: 'Ten orders, newest first. Nobody wants all of them in one response, so the API returns <b>pages</b> of ' + LIMIT + '.',
          only: 'rl ' + before.join(' '), at: at(['_'].concat(before).slice(1)), tone: ALLG, wait: 3000 },
        { line: [1], say: '<b>Offset</b> paging: “skip 0, take 3”. Page 1 is o10, o9, o8.',
          show: 'rq', tone: merge(ALLG, tone(page1, 'blue')), text: { rqt: 'GET /orders?limit=3&offset=0\n→ o10, o9, o8' }, send: [['rq', 'o9', 'page 1']] },
        { line: [3], say: 'While the user reads page 1, a customer places a new order. <b>o11</b> lands on top and every row slides down one place.',
          show: 'o11', at: at(after), tone: merge(ALLG, tone(page1, 'blue'), { o11: 'green' }), flash: 'o11' },
        { line: [2, 3], say: 'Page 2 asks for “skip 3”. Positions moved, so it returns <b>o8 again</b>. A deleted row would do the opposite: one gets <b>skipped</b>.',
          show: 'note', tone: merge(ALLG, tone(page1, 'blue'), tone(offPage2, 'amber'), { o8: 'red glow', o11: 'green', note: 'red' }),
          text: { rqt: 'GET /orders?limit=3&offset=3\n→ o8, o7, o6     (o8 twice!)', nt: 'Offset counts <b>positions</b>, and positions change whenever rows are added or removed. Users see duplicates or miss items.' },
          send: [['rq', 'o7', 'page 2', 'bad']] },
        { line: [5, 6, 7, 8], say: '<b>Cursor</b> paging: page 1 comes back with a <b>nextCursor</b>, an opaque token that means “after o8”.',
          tone: merge(ALLG, tone(page1, 'blue'), { o11: 'green', note: 'blue' }),
          text: { rqt: 'GET /orders?limit=3\n→ { "data": [o10, o9, o8],\n    "nextCursor": "eyJpZCI6Im84In0" }', nt: 'The token is base64 of <b>{"id":"o8"}</b> here. Clients must not read or build it; they just send it back.' } },
        { line: [9, 10, 11], say: 'Page 2 sends the cursor back and gets o7, o6, o5: <b>no duplicate</b>, even though o11 arrived in between.',
          tone: merge(ALLG, tone(page1, 'blue'), tone(curPage2, 'green glow'), { o11: 'green', note: 'green' }),
          text: { rqt: 'GET /orders?limit=3&cursor=eyJpZCI6Im84In0\n→ { "data": [o7, o6, o5] }', nt: 'The server continues <b>after</b> a row, not after a count, so inserts above it change nothing.' },
          send: [['rq', 'o6', 'page 2', 'ok']] },
        { line: [13, 14, 15, 16], say: 'It is faster too. Deep offsets make the database walk and throw away every skipped row; a cursor jumps straight there with an index.',
          show: 'cost', css: { ob: { width: '100%' }, cb: { width: pct(DEEP_LIMIT / DEEP_READ) } }, tone: merge(ALLG, tone(curPage2, 'green'), { o11: 'green', note: 'amber' }),
          text: { nt: 'Offset 100,000 reads <b>' + comma(DEEP_READ) + '</b> rows to return 50. The cursor query reads about <b>' + DEEP_LIMIT + '</b>, on any page.' } },
        { line: [14, 15], say: 'The cursor needs a <b>unique, stable</b> sort: created time plus id as a tie-breaker, or two rows with the same time could swap pages.',
          tone: merge(ALLG, { note: 'purple' }), text: { nt: 'Sort by <b>(createdAt, id)</b>. Offset is still fine for small admin tables where users want “page 7 of 12” and a total.' } },
        { line: [6, 7, 8], say: 'Feeds, sync jobs and infinite scroll want cursors. Small, stable lists can live with offsets.',
          show: 'moral', hide: 'note', tone: ALLG, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Filtering & sorting ======================= */
  (function () {
    var B = T.lesson('tapidesign-fs-');
    var R = [['o1', 'paid', 3200], ['o2', 'pending', 1500], ['o3', 'paid', 2400], ['o4', 'paid', 3200], ['o5', 'refunded', 5000], ['o6', 'paid', 900]];
    var MIN = 2000;
    var paid = R.filter(function (r) { return r[1] === 'paid'; });
    var big = paid.filter(function (r) { return r[2] >= MIN; });
    var sorted = big.slice().sort(function (a, b) { return b[2] - a[2] || (a[0] < b[0] ? -1 : 1); });
    var ids = function (l) { return l.map(function (r) { return r[0]; }); };
    if (ids(paid).join() !== 'o1,o3,o4,o6' || ids(big).join() !== 'o1,o3,o4' || ids(sorted).join() !== 'o1,o4,o3') throw new Error('filtering-sorting: data');
    var Y = function (k) { return 112 + k * 36; };
    var cell = function (w, h) { return '<span style="width:' + w + 'px">' + h + '</span>'; };
    var rows = R.map(function (r, k) { return B.it(r[0], 20, Y(k), cell(70, '<b>' + r[0] + '</b>') + cell(120, r[1]) + cell(80, '¥' + r[2].toLocaleString('en-US')), { w: 380, h: 30, cls: 'tapidesign-row', tone: 'gray' }); }).join('');
    var all = ids(R).join(' ');
    var tn = function (list, t) { var o = {}; list.forEach(function (id) { o[id] = t; }); return o; };
    var base = tn(ids(R), 'gray');
    var out = function (list) { return tn(ids(R).filter(function (id) { return list.indexOf(id) < 0; }), 'gray dim'); };
    var place = function (order) { var o = {}, rest = ids(R).filter(function (id) { return order.indexOf(id) < 0; }); order.concat(rest).forEach(function (id, k) { o[id] = [20, Y(k)]; }); return o; };
    var unstable = ['o4', 'o1', 'o3'];

    S.push(B.scene({
      level: 'mid', id: 'filtering-sorting', title: 'Filtering & Sorting', pillar: 'Collections', file: 'query.http', lang: 'yaml',
      tag: 'Collections take a small, <b>allow-listed</b> set of query parameters to filter and sort, with a <b>tie-breaker</b> so the order never wobbles.',
      code: [
        'GET /orders',
        '    ?status=paid',
        '    &minTotal=2000',
        '    &sort=-total,id',
        '    &limit=2',
        '',
        '# sort: "-" = descending, then id',
        '# allowed filters: status,',
        '#   minTotal, createdAfter',
        '# allowed sorts: total, createdAt',
        '',
        'GET /orders?colour=red',
        '# -> 400 problem: unknown filter',
        '',
        'GET /orders?status=paid,shipped',
        '    &createdAfter=2026-03-01T00:00:00Z'
      ],
      html: B.it('qb', 20, 22, B.sp('qbt', 'GET /orders'), { w: 760, cls: 'tapidesign-msg tapidesign-fs-q', tone: 'blue' }) +
        B.it('th', 20, 80, cell(70, 'id') + cell(120, 'status') + cell(80, 'total'), { w: 380, h: 28, cls: 'tapidesign-row head' }) +
        rows +
        B.it('rs', 420, 80, B.sp('rst', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('note', 420, 236, B.sp('nt', '–'), { w: 360, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Few filters, allow-listed, with a stable sort'),
      steps: [
        { line: [0], say: 'Fern Market’s finance team wants “paid orders of at least ¥2,000, biggest first”. Start from the whole <b>orders</b> collection.',
          only: 'qb th ' + all, text: { qbt: 'GET /orders' }, tone: base, at: place([]) },
        { line: [1], say: 'Filters are query parameters named after fields: <code>status=paid</code>. Rows that do not match drop out.',
          text: { qbt: 'GET /orders?status=paid' }, tone: merge(base, out(ids(paid))), flash: 'qb' },
        { line: [2], say: 'Range filters need clear names: <code>minTotal</code>, <code>createdAfter</code>. Now o6 (¥900) drops out too.',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000' }, tone: merge(base, out(ids(big))), flash: 'qb' },
        { line: [3], say: '<code>sort=-total</code>: the minus means descending. But o1 and o4 both cost ¥3,200, so the database may return them in <b>either</b> order.',
          show: 'note', text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total', nt: 'Equal sort values have no fixed order. Two calls, or two pages, can disagree, and rows <b>repeat or vanish</b> across pages.' },
          tone: merge(base, out(ids(big)), { o1: 'amber glow', o4: 'amber glow', note: 'amber' }), at: place(unstable) },
        { line: [3, 6], say: 'Add a unique <b>tie-breaker</b>: <code>sort=-total,id</code>. Now the order is fixed: o1, o4, o3, every time.',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id', nt: 'Always end the sort with a <b>unique</b> field (usually the id). Your server can append it automatically.' },
          tone: merge(base, out(ids(big)), tn(ids(sorted), 'green'), { note: 'green' }), at: place(ids(sorted)) },
        { line: [7, 8, 9, 11, 12], say: 'Only <b>allow-listed</b> fields can be filtered or sorted, the ones with an index. Unknown names get a clear 400, not silent ignoring.',
          show: 'rs', text: { qbt: 'GET /orders?colour=red', rst: '400 Bad Request\n{ "type": ".../probs/unknown-filter",\n  "detail": "colour is not a filter.\n   Allowed: status, minTotal,\n   createdAfter" }', nt: 'Ignoring <b>colour</b> silently would return all orders, and the client would think they matched.' },
          tone: merge(base, out([]), { rs: 'red', note: 'red' }), at: place([]) },
        { line: [3, 4], say: 'Filters and sorting combine with <b>cursor</b> paging. The cursor stores the last row’s sort values: total 3200 and id o4.',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id&limit=2', rst: '200 OK\n{ "data": [o1, o4],\n  "nextCursor": "…(3200, o4)…" }\n\nnext page → { "data": [o3] }', nt: 'The next page continues “after (3200, o4)” in the <b>same</b> sort, so nothing repeats.' },
          tone: merge(base, out(ids(sorted)), { o1: 'blue', o4: 'blue', o3: 'green', rs: 'blue', note: 'blue' }), at: place(ids(sorted)) },
        { line: [14, 15], say: 'Use one style in every collection: comma lists for several values, ISO dates for ranges, the same names as the response fields.',
          text: { qbt: 'GET /orders?status=paid,shipped&createdAfter=2026-03-01T00:00:00Z', nt: 'Predictable rules beat a clever query language. If clients need much more, consider a search endpoint.' },
          hide: 'rs', tone: merge(base, out([]), { note: 'purple' }), at: place([]) },
        { line: [0, 1, 2, 3], say: 'Small, documented, allow-listed, and stable. That is a query interface clients can trust.',
          text: { qbt: 'GET /orders?status=paid&minTotal=2000&sort=-total,id' }, show: 'moral', hide: 'note',
          tone: merge(base, out(ids(sorted)), tn(ids(sorted), 'green')), at: place(ids(sorted)), wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. OpenAPI contracts ======================= */
  (function () {
    var B = T.lesson('tapidesign-oa-');
    var SEC = ['openapi · info', 'paths', 'parameters', 'responses', 'components'];
    var OUT = [['docs', 'reference docs', 20, 30], ['mock', 'mock server', 20, 196], ['sdk', 'client code', 580, 30], ['val', 'request validation', 580, 196]];
    if (SEC.length !== 5 || OUT.length !== 4) throw new Error('openapi-contracts: data');
    var secs = SEC.map(function (s, k) { return B.sp('s' + k, s, 'off'); }).join('\n');
    var S2 = function (list, t) { return tmap('s', list, t); };
    var wire = function (o) {
      var x = o[2] < 300 ? o[2] + 200 : o[2], y = o[3] + 34;
      return B.wire('w' + o[0], 'M ' + (o[2] < 300 ? 300 : 500) + ' 170 L ' + x + ' ' + y, {});
    };

    S.push(B.scene({
      level: 'mid', id: 'openapi-contracts', title: 'OpenAPI Contracts', pillar: 'Contracts', file: 'openapi.yaml', lang: 'yaml',
      tag: 'An <b>OpenAPI</b> file describes every path, parameter and schema in one place. Write it first, review it, then generate docs, mocks and checks from it.',
      code: [
        'openapi: 3.1.0',
        'info: { title: Fern Market API,',
        '        version: 1.4.0 }',
        'paths:',
        '  /orders/{orderId}:',
        '    get:',
        '      operationId: getOrder',
        '      parameters:',
        '        - name: orderId',
        '          in: path',
        '          required: true',
        '          schema: { type: string }',
        '      responses:',
        '        "200":',
        '          description: One order',
        '          content:',
        '            application/json:',
        '              schema:',
        '                $ref: "#/components/schemas/Order"',
        '        "404": { description: No such order }',
        'components:',
        '  schemas:',
        '    Order:',
        '      type: object',
        '      required: [id, status]',
        '      properties:',
        '        id: { type: string }',
        '        status:',
        '          enum: [pending, paid, shipped]'
      ],
      html: LL.svg(OUT.map(wire).join('') + B.wire('wci', 'M 400 240 L 400 296', {})) +
        B.it('spec', 300, 92, '<div class="hd">openapi.yaml</div><div class="tapidesign-oa-secs">' + secs + '</div>', { w: 200, cls: 'card', tone: 'purple' }) +
        OUT.map(function (o) { return B.it(o[0], o[2], o[3], '<div class="hd">' + o[1] + '</div>' + B.sp(o[0] + 't', '–', ''), { w: 200, cls: 'card tapidesign-oa-out', tone: 'blue' }); }).join('') +
        B.it('ci', 230, 300, '<div class="hd">CI on every pull request</div>' + B.sp('cit', '–'), { w: 340, cls: 'card tapidesign-oa-out', tone: 'amber' }) +
        B.it('note', 20, 300, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 400, 'The spec is the contract: generate from it, test against it'),
      steps: [
        { line: [0, 1, 2], say: 'Fern Market writes the API down as <b>OpenAPI 3.1</b>: a YAML file that both people and tools can read. It starts with a version and a title.',
          only: 'spec note', tone: merge(S2([0], 'hl')), text: { nt: 'The <b>info.version</b> is the version of this document; bump it with every change so readers know what they review.' } },
        { line: [3, 4, 5, 6], say: '<b>paths</b> list every URL and method. Each operation gets an <b>operationId</b>, which becomes a function name in generated code.',
          tone: merge(S2([0], ''), S2([1], 'hl')), text: { nt: '<b>getOrder</b> will appear as <b>client.getOrder(id)</b> in a generated SDK, so name it like a function.' } },
        { line: [7, 8, 9, 10, 11], say: '<b>parameters</b> say where each input lives (path, query, header), whether it is required, and its type.',
          tone: merge(S2([0, 1], ''), S2([2], 'hl')), text: { nt: 'Now tools can reject <b>GET /orders/</b> with no id before your code even runs.' } },
        { line: [12, 13, 14, 15, 16, 17, 18, 19], say: '<b>responses</b> list every status the operation can return and the body for each. <code>$ref</code> points to a shared schema.',
          tone: merge(S2([0, 1, 2], ''), S2([3], 'hl')), text: { nt: 'Document the errors too (404, 422…), ideally all with one problem-details schema.' } },
        { line: [20, 21, 22, 23, 24, 25, 26, 27, 28], say: '<b>components</b> hold reusable schemas: an Order has a string id and a status from a fixed list. Every endpoint reuses it.',
          tone: merge(S2([0, 1, 2, 3], ''), S2([4], 'hl')), text: { nt: 'Define <b>Order</b>, <b>Money</b> and <b>Problem</b> once and $ref them everywhere: one change updates the whole API.' } },
        { line: [0], say: 'Because the file is precise, tools can build from it. First, readable <b>reference docs</b> that never drift from the spec.',
          hide: 'note', show: 'docs', wires: 'wdocs', tone: S2([0, 1, 2, 3, 4], ''), text: { docst: 'always up to date' }, send: [['spec', 'docs', 'yaml']] },
        { line: [13, 14, 15, 16, 17, 18], say: 'A <b>mock server</b> answers with example data, so the client team builds screens before the real backend exists.',
          show: 'mock', wires: 'wmock', text: { mockt: 'front-end starts on day 1' }, send: [['spec', 'mock', 'yaml']] },
        { line: [6, 26, 27, 28], say: 'Generators produce typed <b>client code</b>, and the server can <b>validate</b> every request against the same schemas.',
          show: 'sdk val', wires: 'wsdk wval', text: { sdkt: 'typed getOrder(id)', valt: 'bad input → 400 early' }, send: [['spec', 'sdk', 'yaml'], ['spec', 'val', 'yaml', '', 250]] },
        { line: [0], say: 'In CI, every pull request is checked: the spec passes a <b>linter</b>, the server passes <b>contract tests</b>, and a diff flags <b>breaking</b> changes.',
          show: 'ci', wires: 'wci', text: { cit: 'lint · contract tests · breaking-change diff' }, flash: 'ci' },
        { line: [0, 3, 20], say: 'Design first, agree on the file, then let every tool follow it.',
          show: 'moral', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'problem-details': {
      facts: [
        ['RFC 9457', 'Problem Details for HTTP APIs (2023); it obsoletes RFC 7807 and keeps the same core members'],
        ['Media type', '<code>application/problem+json</code> tells the client the body is a problem object'],
        ['type / title', 'A URI naming the kind of problem, and its short fixed summary; clients branch on type'],
        ['status / detail', 'The HTTP status repeated, and a human explanation of this occurrence'],
        ['instance', 'A URI reference for this occurrence, useful for support and log search'],
        ['Extensions', 'Extra members such as <code>errors</code> or <code>traceId</code> are allowed']
      ],
      pitfalls: [
        'Returning 200 with an error object inside: monitors, caches and retry logic all misread it.',
        'Putting stack traces, SQL or internal host names in detail.',
        'Clients parsing the English title or detail text instead of the stable type.',
        'Returning only the first validation error, so users fix forms one field at a time.'
      ],
      uses: [
        'One shared error middleware in the server that turns every exception into a problem object.',
        'Front-ends that map <code>errors[].pointer</code> to form fields automatically.',
        'Support desks that ask customers for the instance or trace id shown in an error screen.'
      ],
      interview: [
        { q: 'What does RFC 9457 give you over a home-made error format?', a: 'A known media type and member names (type, title, status, detail, instance) that libraries and clients already understand, plus a clear way to add extensions. Every endpoint fails the same way.' },
        { q: 'Should clients switch on title or type?', a: 'On type. The title is for humans and may be translated or reworded; the type URI is a stable identifier for the kind of problem.' }
      ]
    },
    'pagination': {
      facts: [
        ['Offset paging', '<code>limit</code> + <code>offset</code>: simple, allows “jump to page N” and totals; shifts when rows change'],
        ['Cursor paging', 'An opaque token for “after this row”; stable under inserts and fast at any depth'],
        ['Keyset / seek', 'The SQL behind cursors: <code>WHERE (created_at, id) &lt; (:t, :id)</code> with a matching index'],
        ['Stable sort', 'Sort keys must be unique overall, so add the id as a tie-breaker'],
        ['Page size', 'Have a default and a maximum (for example 20 and 100) so no client can ask for everything']
      ],
      pitfalls: [
        'Offset paging on a busy feed: users see duplicates when rows are added and miss rows when they are deleted.',
        'Cursors that clients can read or build (plain ids or timestamps): you can never change them later.',
        'Sorting by a non-unique field only, so rows with equal values swap between pages.',
        'Returning an exact total count on huge tables: counting can cost more than the page itself.'
      ],
      uses: [
        'Infinite scroll and activity feeds in mobile apps.',
        'Sync jobs that download “everything changed since” in batches.',
        'Admin screens with small tables, where offset and page numbers are still the friendliest choice.'
      ],
      interview: [
        { q: 'Why can offset pagination show the same item twice?', a: 'Offset counts positions. If a new row is inserted before the current page, every row shifts one place, so the next page starts one row earlier and repeats an item.' },
        { q: 'What does a cursor need from the sort order?', a: 'It must be total and stable: unique keys such as (createdAt, id), so the server can continue strictly after the last row it returned.' }
      ]
    },
    'filtering-sorting': {
      facts: [
        ['Filter params', 'Named after fields: <code>status=paid</code>; ranges like <code>minTotal</code>, <code>createdAfter</code>'],
        ['Several values', 'One clear style, such as a comma list: <code>status=paid,shipped</code>'],
        ['Sort param', '<code>sort=-total,id</code>: minus for descending, comma for further keys'],
        ['Tie-breaker', 'End every sort with a unique field so the order is deterministic'],
        ['Allow-list', 'Only fields you index and support; unknown ones get 400 with the allowed list']
      ],
      pitfalls: [
        'Silently ignoring unknown filters: a typo returns everything and looks like a match.',
        'Letting clients sort or filter on any column, which creates slow, unindexed queries.',
        'Different conventions per collection (<code>order_by</code> here, <code>sort</code> there).',
        'Building SQL from query parameters by string concatenation (SQL injection).'
      ],
      uses: [
        'Back-office lists: “paid orders this month, biggest first”.',
        'Partner integrations that pull only records changed after a timestamp.',
        'Combining filters, sort and a cursor for stable exports.'
      ],
      interview: [
        { q: 'Why should the server reject unknown filter names?', a: 'Because ignoring them hides client bugs: a misspelt filter would return the unfiltered list, and the client would treat it as the filtered result.' },
        { q: 'How do filters and sort interact with cursor paging?', a: 'The cursor encodes the last row’s sort values (for example total and id) and the server continues after them in the same sort, with the same filters; changing filters or sort means starting a new cursor.' }
      ]
    },
    'openapi-contracts': {
      facts: [
        ['OpenAPI', 'A vendor-neutral format (YAML or JSON) that describes HTTP APIs; 3.1 aligns schemas with JSON Schema'],
        ['paths / operations', 'Each URL and method, with an operationId, parameters, request body and responses'],
        ['components', 'Reusable schemas, responses and parameters, referenced with <code>$ref</code>'],
        ['Contract-first', 'Write and review the spec before code; both sides build against it'],
        ['Contract tests', 'Automated checks that the running server matches the spec, run in CI']
      ],
      pitfalls: [
        'Writing the spec after the code and never updating it: docs drift and generated clients break.',
        'Leaving out error responses, so clients only learn them in production.',
        'Copy-pasting the same schema into many operations instead of using $ref.',
        'No breaking-change check in CI, so a renamed field slips into a minor release.'
      ],
      uses: [
        'Sharing a reviewable contract with a client or partner team before building.',
        'Generating docs, mock servers and typed SDKs from one file.',
        'Request validation middleware that rejects inputs the spec does not allow.'
      ],
      interview: [
        { q: 'What is contract-first API design?', a: 'You write the API description (for example OpenAPI) first, review it with consumers, and only then implement. Mocks let consumers start early, and contract tests keep the implementation honest.' },
        { q: 'How can CI catch a breaking API change?', a: 'Diff the new OpenAPI file against the released one with a breaking-change checker (removed fields, new required inputs, changed types) and fail the build unless the change is intended and versioned.' }
      ]
    }
  });
})();
