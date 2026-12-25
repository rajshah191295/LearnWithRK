/* API Design track: Foundations lessons (level 'core') + the shared lesson builder TAPI used by all four level files.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Lessons are written declaratively: every step lists what changes (show / hide / tone / text / css / at / wires),
 * and TAPI turns the running total into a run() that paints the FULL end state of that step, so a jump lands
 * on the same picture as playback. Every class and id starts with tapidesign- (CSS: core.css).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple glow dim strike off hl bad';
  var words = function (s) { return s ? String(s).split(/\s+/).filter(Boolean) : []; };

  /* ---------- the builder (shared with intermediate.js, advanced.js, realworld.js) ----------
   * var B = TAPI.lesson('tapidesign-xx-');
   * B.it(name, x, y, html, { w, h, cls, tone, style })  item, starts hidden; html may use id="@name" for inner ids
   * B.sp(name, html, cls)                                 inner span with a default text (target of text:)
   * B.wire(name, 'M x y L x y', { cls, marker })          svg wire (put the result inside LL.svg(...))
   * B.scene({ level, id, title, pillar, file, lang, tag, code: [...], html, steps: [...] })
   * step: { line, say, wait,
   *   only: 'a b' (reset shown set) | show: 'a b' | hide: 'a b'          cumulative
   *   tone: { a: 'green glow' }   text: { a: 'html' }   css: { a: { width: '40%' } }   at: { a: [x, y] }
   *   wires: 'w1 w2'  unwire: 'w1'                                       cumulative
   *   late: ms     paint the previous state first, then this one after ms (e.g. when a packet lands)
   *   send: [[from, to, 'label', 'ok|bad', delayMs]]   flash: 'a b'      one-off decoration }            */
  var lesson = function (px) {
    var items = [], wires = [], defaults = {}, toned = {}, pos = {}, B = {};
    var P = function (s) { return words(s).map(function (x) { return px + x; }).join(' '); };
    var fix = function (h) { return String(h).replace(/id="@/g, 'id="' + px); };
    B.P = P;
    B.sp = function (name, html, cls) {
      defaults[name] = html;
      if (cls) toned[name] = cls;
      return '<span id="' + px + name + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</span>';
    };
    B.it = function (name, x, y, html, o) {
      o = o || {};
      items.push(name);
      pos[name] = [x, y];
      if (o.tone) toned[name] = o.tone;
      if (!(name in defaults)) defaults[name] = fix(html);
      return I(px + name, x, y, fix(html), { w: o.w, h: o.h, style: o.style, cls: [o.cls, o.tone, 'hidden'].filter(Boolean).join(' ') });
    };
    B.wire = function (name, d, o) { wires.push(name); return LL.wire(px + name, d, o); };
    B.moral = function (name, y, text) { return B.it(name, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
    B.scene = function (spec) {
      var toneKeys = Object.assign({}, toned), textKeys = {}, cssKeys = {}, atKeys = {};
      spec.steps.forEach(function (st) {
        Object.keys(st.tone || {}).forEach(function (k) { if (!(k in toneKeys)) toneKeys[k] = ''; });
        Object.keys(st.text || {}).forEach(function (k) { textKeys[k] = 1; });
        Object.keys(st.css || {}).forEach(function (k) { Object.keys(st.css[k]).forEach(function (p) { cssKeys[k + '|' + p] = [k, p]; }); });
        Object.keys(st.at || {}).forEach(function (k) { atKeys[k] = 1; });
      });
      var shown = {}, tone = {}, text = {}, css = {}, at = {}, won = {};
      var states = spec.steps.map(function (st) {
        if (st.only !== undefined) { shown = {}; }
        words(st.only).concat(words(st.show)).forEach(function (k) { shown[k] = 1; });
        words(st.hide).forEach(function (k) { delete shown[k]; });
        Object.assign(tone, st.tone || {});
        Object.assign(text, st.text || {});
        Object.keys(st.css || {}).forEach(function (k) { Object.keys(st.css[k]).forEach(function (p) { css[k + '|' + p] = st.css[k][p]; }); });
        Object.assign(at, st.at || {});
        words(st.wires).forEach(function (k) { won[k] = 1; });
        words(st.unwire).forEach(function (k) { delete won[k]; });
        return { shown: Object.assign({}, shown), tone: Object.assign({}, tone), text: Object.assign({}, text),
          css: Object.assign({}, css), at: Object.assign({}, at), won: Object.assign({}, won) };
      });
      states.forEach(function (s) {
        Object.keys(s.shown).forEach(function (k) { if (items.indexOf(k) < 0) throw new Error(spec.id + ': unknown item ' + k); });
      });
      var paint = function (a, s) {
        items.forEach(function (n) { if (s.shown[n]) a.show(px + n); else a.hide(px + n); });
        wires.forEach(function (n) { if (s.won[n]) a.add(px + n, 'drawn'); else a.rm(px + n, 'drawn'); });
        Object.keys(textKeys).forEach(function (n) {
          var v = n in s.text ? s.text[n] : defaults[n];
          if (v === undefined) return;
          v = fix(v);
          var e = a.el(px + n);
          if (e && e.innerHTML !== v) a.text(px + n, v);
        });
        Object.keys(toneKeys).forEach(function (n) {
          var t = n in s.tone ? s.tone[n] : toneKeys[n];
          a.rm(px + n, TONES);
          if (t) a.add(px + n, t);
        });
        Object.keys(cssKeys).forEach(function (k) { a.css(px + cssKeys[k][0], cssKeys[k][1], k in s.css ? s.css[k] : ''); });
        Object.keys(atKeys).forEach(function (n) { var p = s.at[n] || pos[n]; a.move(px + n, p[0], p[1]); });
      };
      var steps = spec.steps.map(function (st, k) {
        var s = states[k], prev = k ? states[k - 1] : null;
        return {
          line: st.line, say: st.say, wait: st.wait || 3200,
          run: function (a) {
            if (st.late && prev && !a.instant) {
              paint(a, prev);
              a.later(st.late, function () { paint(a, s); if (st.flash) a.flash(P(st.flash)); });
            } else {
              paint(a, s);
              if (st.flash) a.later(st.late || 0, function () { a.flash(P(st.flash)); });
            }
            (st.send || []).forEach(function (m) {
              var go = function () { a.send(px + m[0], px + m[1], m[2], m[3]); };
              if (m[4]) a.later(m[4], go); else go();
            });
          }
        };
      });
      var sc = { level: spec.level, id: spec.id, title: spec.title, pillar: spec.pillar, file: spec.file, tag: spec.tag,
        code: spec.code.join('\n'), html: spec.html, steps: steps };
      if (spec.lang) sc.lang = spec.lang;
      var n = sc.code.split('\n').length;
      spec.steps.forEach(function (st, i) {
        [].concat(st.line === undefined ? [] : st.line).forEach(function (l) { if (l >= n) throw new Error(spec.id + ': step ' + (i + 1) + ' line ' + l); });
      });
      return sc;
    };
    return B;
  };

  /* small markup helpers */
  var ep = function (method, path) { return '<i>' + method + '</i>' + path; };     /* endpoint: METHOD /path */
  var kv = function (k, v) { return '<span class="tapidesign-kv"><i>' + k + '</i><b>' + v + '</b></span>'; };
  window.TAPI = { lesson: lesson, ep: ep, kv: kv, TONES: TONES, words: words };

  var S = [];

  /* ======================= 1. Resources & URLs ======================= */
  (function () {
    var B = lesson('tapidesign-ru-');
    /* verb-style URL -> resource-style URL (same five actions) */
    var MAP = [
      ['POST', '/createOrder', 'POST', '/orders'],
      ['GET', '/getOrder?id=42', 'GET', '/orders/42'],
      ['POST', '/orders/42/delete', 'DELETE', '/orders/42'],
      ['POST', '/updateOrderStatus', 'PATCH', '/orders/42'],
      ['GET', '/getOrderItems?order=42', 'GET', '/orders/42/items']
    ];
    var paths = {};
    MAP.forEach(function (m) { paths[m[3]] = 1; });
    if (MAP.length !== 5 || Object.keys(paths).length !== 3) throw new Error('resources-urls: data');
    var Y = function (k) { return 52 + k * 44; };
    var bad = MAP.map(function (m, k) { return 'b' + k; }).join(' ');
    var good = MAP.map(function (m, k) { return 'g' + k; }).join(' ');

    S.push(B.scene({
      level: 'core', id: 'resources-urls', title: 'Resources & URLs', pillar: 'Foundations', file: 'paths.yaml', lang: 'yaml',
      tag: 'Name the <b>things</b> (nouns), not the actions. The HTTP method already says what to do.',
      code: [
        '# Fern Market API (sketch)',
        'paths:',
        '  /orders:            # collection',
        '    get:    list (?status=paid)',
        '    post:   create an order',
        '  /orders/{orderId}:  # one item',
        '    get:    read it',
        '    patch:  change some fields',
        '    delete: cancel it',
        '  /orders/{orderId}/items:  # owned',
        '    get:    list its lines',
        '  /gift-cards:   # plural, hyphens',
        '    get:    list gift cards'
      ],
      html: LL.svg(B.wire('w1', 'M 400 104 L 400 132') + B.wire('w2', 'M 400 190 L 400 218')) +
        B.it('bl', 20, 22, 'action-style URLs', { cls: 'label' }) +
        MAP.map(function (m, k) { return B.it('b' + k, 20, Y(k), ep(m[0], m[1]), { w: 236, cls: 'tapidesign-ep', tone: 'gray' }); }).join('') +
        B.it('t0', 290, 52, '<div class="hd">/orders</div><small>collection: all orders</small>', { w: 220, cls: 'card', tone: 'blue' }) +
        B.it('t1', 290, 136, '<div class="hd">/orders/{orderId}</div><small>item: one order</small>', { w: 220, cls: 'card', tone: 'purple' }) +
        B.it('t2', 290, 222, '<div class="hd">/orders/{orderId}/items</div><small>sub-collection: its lines</small>', { w: 220, cls: 'card', tone: 'amber' }) +
        B.it('gl', 544, 22, 'resource-style URLs', { cls: 'label' }) +
        MAP.map(function (m, k) { return B.it('g' + k, 544, Y(k), ep(m[2], m[3]), { w: 236, cls: 'tapidesign-ep', tone: 'green' }); }).join('') +
        B.it('q', 290, 222, ep('GET', '/orders?status=paid'), { w: 220, cls: 'tapidesign-ep', tone: 'blue' }) +
        B.it('note', 20, 290, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Nouns in the path, verbs in the method'),
      steps: [
        { line: [0, 1], say: 'Fern Market’s first API named every URL after an <b>action</b>: createOrder, getOrder, updateOrderStatus…',
          only: 'bl ' + bad, wait: 3000 },
        { line: [0], say: 'Each new action means a new URL, and the method and the path say the same thing twice. Clients must learn every name by heart.',
          show: 'note', tone: { b0: 'red', b1: 'red', b2: 'red', b3: 'red', b4: 'red', note: 'red' },
          text: { nt: '<b>POST /orders/42/delete</b>: the verb “delete” hides in the path, so caches, logs and tools cannot see that this request deletes something.' }, flash: 'b2' },
        { line: [2, 3, 4], say: 'Start from the <b>things</b> the business talks about. All orders together are a <b>collection</b>: <code>/orders</code>.',
          show: 't0', tone: { note: 'blue' }, text: { nt: 'A <b>collection</b> URL lists things (GET) and creates a new one inside it (POST).' }, flash: 't0' },
        { line: [5, 6, 7, 8], say: 'One order is an <b>item</b> of that collection, found by its id: <code>/orders/{orderId}</code>. Read it, change it, delete it, all on the same URL.',
          show: 't1', wires: 'w1', tone: { note: 'purple' }, text: { nt: 'The <b>same URL</b> takes GET, PATCH and DELETE. The method says what to do; the path says to what.' }, flash: 't1' },
        { line: [9, 10], say: 'Things that belong to an order nest <b>one level</b> under it: <code>/orders/{orderId}/items</code>. Deeper nesting makes URLs long and fragile.',
          show: 't2', wires: 'w2', tone: { note: 'amber' }, text: { nt: 'Nest only for real ownership, and only one level. An item line can also have its own top-level URL if clients need it.' }, flash: 't2' },
        { line: [3, 4, 6, 7, 8, 10], say: 'Now map each old URL to a method plus a resource. Five names collapse onto <b>three</b> paths.',
          show: 'gl ' + good, tone: { b0: 'red dim', b1: 'red dim', b2: 'red dim', b3: 'red dim', b4: 'red dim', note: 'green' },
          text: { nt: 'Five action names → <b>3 paths</b> + standard methods. A new client can guess the next URL without reading the docs.' },
          send: MAP.map(function (m, k) { return ['b' + k, 'g' + k, m[2], 'ok', k * 120]; }), late: 700 },
        { line: [3], say: 'Filters are not new resources. “Paid orders” is the <b>orders</b> collection with a <b>query string</b>.',
          hide: 't2', unwire: 'w2', show: 'q', tone: { note: 'blue' },
          text: { nt: 'Use <b>/orders?status=paid</b>, not /paidOrders. Query parameters filter, sort and page a collection.' }, flash: 'q' },
        { line: [11, 12], say: 'House rules keep URLs predictable: <b>plural</b> nouns, <b>lowercase</b>, <b>hyphens</b> between words, no file endings, no verbs.',
          tone: { note: 'gray' }, text: { nt: '<b>/gift-cards</b> ✓ · /GiftCard ✕ · /gift_cards.json ✕ · /getGiftCards ✕. Pick one style and use it in every path.' } },
        { line: [1, 2, 5, 9], say: 'Good URLs read like a map of your data. The methods do the verbs.',
          hide: 'q', show: 't2 moral', wires: 'w2', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Methods & idempotency ======================= */
  (function () {
    var B = lesson('tapidesign-mi-');
    /* method, safe, idempotent (row order = code lines 1..5) */
    var M = [['GET', '✓', '✓'], ['PUT', '✕', '✓'], ['DELETE', '✕', '✓'], ['POST', '✕', '✕'], ['PATCH', '✕', '?']];
    var ORD0 = 3, QTY0 = 1, PUT_QTY = 2, POSTS = 2, ADD = 1;
    var ORD_AFTER = ORD0 + POSTS, QTY_AFTER = PUT_QTY + 2 * ADD;
    if (ORD_AFTER !== 5 || QTY_AFTER !== 4 || M.length !== 5) throw new Error('methods-idempotency: data');
    var row = function (k, s, i) {
      return '<span style="width:96px"><b>' + M[k][0] + '</b></span>' + B.sp('s' + k, s || '–') + B.sp('i' + k, i || '–');
    };
    var cells = function (upto) {   /* text map: rows < upto filled, rest '–' */
      var t = {};
      M.forEach(function (m, k) { t['s' + k] = upto.indexOf(k) >= 0 ? m[1] : '–'; t['i' + k] = upto.indexOf(k) >= 0 ? m[2] : '–'; });
      return t;
    };
    var st = function (o, q, d) { return { so: '' + o, sq: '' + q, sd: d }; };
    var all = function (t, extra) { return Object.assign({}, t, extra); };

    S.push(B.scene({
      level: 'core', id: 'methods-idempotency', title: 'Methods & Idempotency', pillar: 'Foundations', file: 'methods.http', lang: 'yaml',
      tag: '<b>Safe</b> methods change nothing. <b>Idempotent</b> methods leave the same state however often you repeat them, so retries are harmless.',
      code: [
        '# method   safe  idempotent',
        '# GET      yes   yes',
        '# PUT      no    yes',
        '# DELETE   no    yes',
        '# POST     no    no',
        '# PATCH    no    not promised',
        '',
        'GET    /orders/42',
        'PUT    /carts/7/items/tea',
        '       { "qty": 2 }     # set',
        'POST   /orders          # new id',
        'DELETE /orders/42',
        'PATCH  /carts/7/items/tea',
        '       { "add": 1 }     # +1'
      ],
      html: B.it('th', 20, 28, '<span style="width:96px">method</span><span style="width:84px">safe</span><span>idempotent</span>', { w: 300, h: 30, cls: 'tapidesign-row head tapidesign-mi-r' }) +
        M.map(function (m, k) { return B.it('m' + k, 20, 62 + k * 40, row(k), { w: 300, h: 34, cls: 'tapidesign-row tapidesign-mi-r', tone: 'gray' }); }).join('') +
        B.it('cl', 350, 28, '<b>client</b><small>mobile app</small>', { w: 120, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('sv', 650, 28, '<b>server</b><small>Fern Market</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('x', 488, 40, '✕ reply lost', { cls: 'badge red' }) +
        B.it('rq', 350, 118, B.sp('rqt', 'GET /orders/42'), { w: 280, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('st', 650, 118, '<div class="hd">server state</div>' +
          '<div class="field"><i>orders</i><b>' + B.sp('so', '' + ORD0) + '</b></div>' +
          '<div class="field"><i>tea qty</i><b>' + B.sp('sq', '' + QTY0) + '</b></div>' +
          '<div class="field"><i>#42</i><b>' + B.sp('sd', 'exists') + '</b></div>', { w: 130, cls: 'card', tone: 'purple' }) +
        B.it('note', 20, 272, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Safe = changes nothing · Idempotent = repeat-proof'),
      steps: [
        { line: [0], say: 'HTTP gives you a handful of methods. For each, ask two questions: does it <b>change</b> anything, and is it safe to <b>repeat</b>?',
          only: 'th m0 m1 m2 m3 m4 cl sv st note', text: all(cells([]), st(ORD0, QTY0, 'exists')),
          tone: { note: 'gray' }, wait: 3400,
          flash: 'th' },
        { line: [1, 7], say: '<b>GET</b> only reads. It is <b>safe</b> (no change) and therefore also idempotent: ask a hundred times, the order is still there.',
          show: 'rq', text: all(cells([0]), { rqt: 'GET /orders/42\n→ 200 OK', nt: '<b>Safe</b>: the request does not change server state. Caches and browsers may send it again freely.' }),
          tone: { m0: 'green', note: 'green' }, send: [['cl', 'sv', 'GET'], ['sv', 'cl', '200', 'ok', 800]] },
        { line: [8, 9], say: 'Now a write. The phone sends <b>PUT</b> “tea qty = 2”. The server does it, but the <b>reply is lost</b> on a bad train connection.',
          show: 'x', text: { rqt: 'PUT /carts/7/items/tea\n{ "qty": 2 }', sq: '' + PUT_QTY, nt: 'Did it work? The client cannot know. The only safe move is to <b>send it again</b>, and that is only safe if repeating changes nothing more.' },
          tone: { note: 'amber', st: 'amber' }, send: [['cl', 'sv', 'PUT']], late: 700, flash: 'sq' },
        { line: [2, 8, 9], say: 'The client retries the same PUT. It <b>sets</b> qty to 2 again, so the state is still 2. PUT is <b>idempotent</b>.',
          hide: 'x', text: all(cells([0, 1]), { sq: '' + PUT_QTY, nt: 'PUT replaces the resource with what you send. Sending the same thing twice ends in the <b>same state</b>.' }),
          tone: { m1: 'green', note: 'green', st: 'purple' }, send: [['cl', 'sv', 'PUT'], ['sv', 'cl', '200', 'ok', 800]] },
        { line: [4, 10], say: 'Try the same with <b>POST /orders</b>: the reply is lost, the client retries, and the server creates a <b>second</b> order. ' + ORD0 + ' → ' + ORD_AFTER + '.',
          text: all(cells([0, 1, 3]), { rqt: 'POST /orders\n{ "items": [...] }', so: '' + ORD_AFTER, nt: 'POST means “create a new one here”. Each call makes a new order with a new id, so a blind retry means a <b>duplicate order</b> and a double charge.' }),
          tone: { m3: 'red', note: 'red', st: 'red' }, send: [['cl', 'sv', 'POST'], ['cl', 'sv', 'POST', '', 450]], late: 1100, flash: 'so' },
        { line: [3, 11], say: '<b>DELETE</b> twice: the first reply is 204, the second 404, yet the order is gone either way. Idempotent is about the <b>state</b>, not the reply.',
          text: all(cells([0, 1, 2, 3]), { rqt: 'DELETE /orders/42\n→ 204, then 404', so: '' + ORD_AFTER, sd: 'deleted', nt: 'Same end state after one call or ten: the order is deleted. The <b>status code may differ</b>, and that is fine.' }),
          tone: { m2: 'green', note: 'green', st: 'purple' }, send: [['cl', 'sv', 'DELETE'], ['sv', 'cl', '204', 'ok', 800], ['cl', 'sv', 'DELETE', '', 1400], ['sv', 'cl', '404', 'bad', 2200]] },
        { line: [5, 12, 13], say: '<b>PATCH</b> depends on the body. <code>{"add": 1}</code> twice turns ' + PUT_QTY + ' into <b>' + QTY_AFTER + '</b>. HTTP does not promise PATCH is idempotent.',
          text: all(cells([0, 1, 2, 3, 4]), { rqt: 'PATCH /carts/7/items/tea\n{ "add": 1 }', sq: '' + QTY_AFTER, sd: 'deleted', nt: 'A PATCH that <b>sets</b> fields (<code>{"qty": 2}</code>) can be repeated; one that <b>adds</b> or appends cannot. Document which kind yours is.' }),
          tone: { m4: 'amber', note: 'amber', st: 'amber' }, send: [['cl', 'sv', 'PATCH'], ['cl', 'sv', 'PATCH', '', 450]], late: 1100, flash: 'sq' },
        { line: [0, 1, 2, 3, 4, 5], say: 'So clients, proxies and SDKs may retry GET, PUT and DELETE on a timeout. For POST, the Advanced level adds an <b>idempotency key</b>.',
          hide: 'rq', text: { nt: 'Safe: <b>GET</b> (also HEAD, OPTIONS). Idempotent: <b>GET, PUT, DELETE</b>. Not by itself: <b>POST</b>, and PATCH unless you design it so.' },
          tone: { m0: 'green glow', m1: 'green glow', m2: 'green glow', note: 'blue', st: 'purple' }, wait: 3600 },
        { line: [0], say: 'Pick the method by what it does to the server, and retries stop being scary.',
          show: 'moral', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Status codes ======================= */
  (function () {
    var B = lesson('tapidesign-sc-');
    /* code, name, bin (2..5), column inside the bin */
    var C = [
      [200, 'OK'], [201, 'Created'], [204, 'No Content'], [304, 'Not Modified'],
      [400, 'Bad Request'], [422, 'Unprocessable'], [401, 'Unauthorized'], [403, 'Forbidden'],
      [404, 'Not Found'], [409, 'Conflict'], [429, 'Too Many'], [500, 'Internal Error'], [503, 'Unavailable']
    ];
    var BIN = { 2: [16, 150], 3: [174, 150], 4: [332, 292], 5: [632, 152] };
    var place = {}, seen = { 2: 0, 3: 0, 4: 0, 5: 0 };
    C.forEach(function (c) {
      var b = Math.floor(c[0] / 100), n = seen[b]++;
      var x = BIN[b][0] + 8 + (b === 4 ? (n % 2) * 142 : 0), y = 94 + (b === 4 ? Math.floor(n / 2) : n) * 36;
      place[c[0]] = [x, y, b === 4 ? 134 : BIN[b][1] - 16];
    });
    if (C.length !== 13 || seen[4] !== 7 || seen[2] !== 3 || place[429][1] !== 202) throw new Error('status-codes: data');
    var chip = function (c) { var p = place[c[0]]; return B.it('c' + c[0], p[0], p[1], '<i>' + c[0] + '</i>' + c[1], { w: p[2], cls: 'tapidesign-ep tapidesign-sc-c', tone: ['', '', 'green', 'blue', 'amber', 'red'][Math.floor(c[0] / 100)] }); };
    var bin = function (b, title, tn) { return B.it('b' + b, BIN[b][0], 30, '<div class="hd">' + b + 'xx</div><small>' + title + '</small>', { w: BIN[b][1], h: 214, cls: 'card tapidesign-sc-bin', tone: tn }); };
    var on = function (codes) { return codes.map(function (c) { return 'c' + c; }).join(' '); };

    S.push(B.scene({
      level: 'core', id: 'status-codes', title: 'Status Codes', pillar: 'Foundations', file: 'status.http', lang: 'yaml',
      tag: 'The <b>first digit</b> says who must act: 2xx it worked, 3xx look elsewhere, 4xx the client must fix it, 5xx the server failed.',
      code: [
        'POST /orders',
        '→ 201 Created',
        '  Location: /orders/43',
        'GET /orders/42',
        '  If-None-Match: "v7"',
        '→ 304 Not Modified',
        'POST /orders  { "qty": "two" }',
        '→ 400 Bad Request   # not valid',
        'POST /orders  { "qty": -1 }',
        '→ 422 Unprocessable # breaks a rule',
        'GET /orders        # no token',
        '→ 401 Unauthorized  # who are you?',
        'GET /admin/stats   # clerk role',
        '→ 403 Forbidden     # not allowed',
        'GET /orders/999  → 404 Not Found',
        'PUT /orders/42 (stale) → 409',
        '→ 429 Too Many Requests',
        '  Retry-After: 30',
        '→ 500 Internal Server Error',
        '→ 503 Service Unavailable'
      ],
      html: bin(2, 'success', 'green') + bin(3, 'look elsewhere', 'blue') + bin(4, 'client error', 'amber') + bin(5, 'server error', 'red') +
        C.map(chip).join('') +
        B.it('rq', 20, 260, B.sp('rqt', '–'), { w: 360, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('note', 400, 260, B.sp('nt', '–'), { w: 380, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Read the first digit: 4xx = client fixes it · 5xx = server fixes it'),
      steps: [
        { line: [1], say: 'Every response starts with a three-digit <b>status code</b>. Clients branch on it before they read the body, so it must be right.',
          only: 'b2 b3 b4 b5 note', text: { nt: 'Four families matter for APIs. The <b>first digit</b> alone tells the client what kind of thing happened.' }, tone: { note: 'gray' } },
        { line: [0, 1, 2], say: 'Success: <b>200</b> with a body, <b>201 Created</b> with a <code>Location</code> header for the new thing, <b>204</b> when there is nothing to return.',
          show: 'c200 c201 c204 rq', text: { rqt: 'POST /orders\n→ 201 Created\n  Location: /orders/43', nt: '201 + <b>Location</b> tells the client where the new order lives. 204 suits a DELETE.' },
          tone: { note: 'green', rq: 'green' }, send: [['rq', 'c201', '201', 'ok']], flash: 'c201' },
        { line: [3, 4, 5], say: '<b>304 Not Modified</b>: the client asked “has v7 changed?” and the answer is no, so no body is sent. Redirects (301, 308) also live here.',
          show: 'c304', text: { rqt: 'GET /orders/42\n  If-None-Match: "v7"\n→ 304 Not Modified', nt: 'A <b>conditional GET</b> with an ETag saves bandwidth: the client keeps using its cached copy.' },
          tone: { note: 'blue', rq: 'blue' }, send: [['rq', 'c304', '304']], flash: 'c304' },
        { line: [6, 7, 8, 9], say: '<b>400</b>: the request is malformed (bad JSON, wrong type). <b>422</b>: it is well-formed but breaks a business rule, like a negative quantity.',
          show: 'c400 c422', text: { rqt: 'POST /orders { "qty": "two" } → 400\nPOST /orders { "qty": -1 }    → 422', nt: 'Many APIs use 400 for both. Whatever you pick, use it the <b>same way</b> everywhere and say which field failed.' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c400', '400', 'bad'], ['rq', 'c422', '422', 'bad', 300]] },
        { line: [10, 11, 12, 13], say: '<b>401</b> means “I don’t know who you are” (missing or expired token). <b>403</b> means “I know you, and you may not do this”.',
          show: 'c401 c403', text: { rqt: 'GET /orders       (no token)   → 401\nGET /admin/stats  (clerk role) → 403', nt: '401 → log in or refresh the token. 403 → logging in again will <b>not</b> help; you need more rights.' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c401', '401', 'bad'], ['rq', 'c403', '403', 'bad', 300]] },
        { line: [14, 15], say: '<b>404</b>: no such resource. <b>409 Conflict</b>: the request clashes with the current state, for example an update based on an old version.',
          show: 'c404 c409', text: { rqt: 'GET /orders/999          → 404\nPUT /orders/42 (stale v6) → 409', nt: '409 tells the client to <b>re-read</b> the resource and try again with fresh data.' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c404', '404', 'bad'], ['rq', 'c409', '409', 'bad', 300]] },
        { line: [16, 17], say: '<b>429 Too Many Requests</b>: slow down. A <code>Retry-After</code> header says how many seconds to wait.',
          show: 'c429', text: { rqt: '→ 429 Too Many Requests\n  Retry-After: 30', nt: 'The client did nothing <b>wrong</b> in shape, only in pace. Waiting and retrying is the right fix.' },
          tone: { note: 'amber', rq: 'amber' }, send: [['rq', 'c429', '429', 'bad']], flash: 'c429' },
        { line: [18, 19], say: '<b>5xx</b> means the server failed. <b>500</b> for a bug, <b>503</b> when it is overloaded or in maintenance. Never answer bad input with a 500.',
          show: 'c500 c503', text: { rqt: '→ 500 Internal Server Error\n→ 503 Service Unavailable', nt: 'The client cannot fix a 5xx. It may <b>retry later</b> (idempotent calls only), and your on-call gets paged.' },
          tone: { note: 'red', rq: 'red' }, send: [['rq', 'c500', '500', 'bad'], ['rq', 'c503', '503', 'bad', 300]] },
        { line: [1, 7, 11, 19], say: 'Thirteen codes cover almost every API. Fewer, well-chosen codes beat a creative zoo.',
          show: 'moral', hide: 'rq note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. Request & response shapes ======================= */
  (function () {
    var B = lesson('tapidesign-rs-');
    var BAD = ['{', '  "OrderID": 42,', '  "created": "03/04/26 9:15",', '  "total": "1,250円",', '  "cust_name": "Aoi Tanaka",',
      '  "items": "tea x2, cup x1",', '  "status": 2', '}'];
    var GOOD = ['{', '  "id": "ord_42",', '  "createdAt": "2026-03-04T09:15:00+09:00",', '  "total": {', '    "amount": 1250, "currency": "JPY" },',
      '  "customer": {', '    "id": "cus_9", "name": "Aoi Tanaka" },', '  "items": [', '    { "sku": "tea", "qty": 2 },',
      '    { "sku": "cup", "qty": 1 }', '  ],', '  "status": "paid"', '}'];
    var QTY = [2, 1];
    if (QTY.reduce(function (s, q) { return s + q; }, 0) !== 3 || GOOD.length !== 13 || BAD.length !== 8) throw new Error('request-response-shapes: data');
    var lines = function (p, arr) { return arr.map(function (l, k) { return B.sp(p + k, l, p === 'g' ? 'off' : '') ; }).join('\n'); };
    var G = function (list, t) { var o = {}; list.forEach(function (k) { o['g' + k] = t; }); return o; };
    var Bd = function (list, t) { var o = {}; list.forEach(function (k) { o['b' + k] = t; }); return o; };
    var tones = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
    var GOOD_ON = function (n) { var r = []; for (var k = 0; k < GOOD.length; k++) r.push(k); return r.filter(function (k) { return n.indexOf(k) >= 0; }); };

    S.push(B.scene({
      level: 'core', id: 'request-response-shapes', title: 'Request & Response Shapes', pillar: 'Foundations', file: 'order.js', lang: 'javascript',
      tag: 'A good JSON body is <b>boring and predictable</b>: one naming style, string ids, ISO dates, money with a currency, real lists and named states.',
      code: [
        '// response: GET /orders/ord_42',
        'const order = {',
        '  id: "ord_42",          // string',
        '  createdAt:',
        '    "2026-03-04T09:15:00+09:00",',
        '  total: {               // money',
        '    amount: 1250,        // minor unit',
        '    currency: "JPY" },',
        '  customer: { id: "cus_9",',
        '    name: "Aoi Tanaka" },',
        '  items: [{ sku: "tea", qty: 2 },',
        '          { sku: "cup", qty: 1 }],',
        '  status: "paid",        // enum',
        '};',
        '// request: POST /orders',
        'const body = {',
        '  customerId: "cus_9",',
        '  items: [{ sku: "tea", qty: 2 }],',
        '};'
      ],
      html: B.it('bad', 20, 30, '<span class="h">first draft</span>' + lines('b', BAD), { w: 360, cls: 'tapidesign-msg', tone: 'red' }) +
        B.it('req', 20, 30, '<span class="h">request body · POST /orders</span>{\n  "customerId": "cus_9",\n  "items": [\n    { "sku": "tea", "qty": 2 } ]\n}', { w: 360, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('good', 400, 30, '<span class="h">cleaned up</span>' + lines('g', GOOD), { w: 380, cls: 'tapidesign-msg tapidesign-rs-good', tone: 'green' }) +
        B.it('note', 20, 236, B.sp('nt', '–'), { w: 360, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Same names, same formats, every endpoint'),
      steps: [
        { line: [0], say: 'Fern Market’s first draft of <b>GET /orders/42</b>. It works, but every field surprises the client in a different way.',
          only: 'bad note', tone: {}, text: { nt: 'Clients copy your shapes into their code. Every odd choice here becomes <b>their</b> bug later.' } },
        { line: [1, 8, 9], say: '<b>Naming</b>: “OrderID”, “created”, “cust_name” mix three styles. Pick one (camelCase here) and group related fields into objects.',
          show: 'good', tone: tones(Bd([1, 4], 'bad'), G([0, 5, 6, 12], '')),
          text: { nt: 'One style everywhere: <b>camelCase</b> (or snake_case, but never both). The customer becomes a small <b>object</b>.' } },
        { line: [2], say: '<b>Ids</b> are strings, even if the database uses numbers today. A prefix like <code>ord_</code> makes logs readable.',
          tone: tones(Bd([1], 'bad'), G([0, 5, 6, 12], ''), G([1], 'hl')),
          text: { nt: 'String ids let you change storage later, and JavaScript cannot hold very large numbers exactly. Clients must treat ids as <b>opaque</b>.' } },
        { line: [3, 4], say: '<b>Dates</b>: “03/04/26” is March 4th in one country and April 3rd in another. Use <b>ISO 8601</b> with a time-zone offset.',
          tone: tones(Bd([2], 'bad'), G([0, 1, 5, 6, 12], ''), G([2], 'hl')),
          text: { nt: '<b>2026-03-04T09:15:00+09:00</b> is unambiguous: date, time and offset (here Japan time). Many APIs send UTC with a <b>Z</b>.' } },
        { line: [5, 6, 7], say: '<b>Money</b>: never a formatted string or a float. Send an integer <b>amount</b> in the currency’s smallest unit, plus the <b>currency</b> code.',
          tone: tones(Bd([3], 'bad'), G([0, 1, 2, 5, 6, 12], ''), G([3, 4], 'hl')),
          text: { nt: 'Yen has no smaller unit, so 1250 means ¥1,250. For USD the same field would hold cents. Floats like 12.5 lose precision.' } },
        { line: [10, 11], say: '<b>Lists</b> are JSON arrays of objects, not comma-separated text. Now the client can loop, count and sum: ' + QTY.join(' + ') + ' = <b>3</b> items.',
          tone: tones(Bd([5], 'bad'), G([0, 1, 2, 3, 4, 5, 6, 12], ''), G([7, 8, 9, 10], 'hl')),
          text: { nt: 'Each line has the same small shape (<b>sku</b>, <b>qty</b>), so adding a price later does not break anyone.' } },
        { line: [12], say: '<b>States</b> are readable strings, not magic numbers. “2” means nothing; <code>"paid"</code> is self-explaining and easy to extend.',
          tone: tones(Bd([6], 'bad'), G(GOOD_ON([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), ''), G([11], 'hl')),
          text: { nt: 'List the allowed values in the docs (<b>pending, paid, shipped, cancelled</b>) and tell clients to expect new ones.' } },
        { line: [14, 15, 16, 17, 18], say: 'The <b>request</b> body uses the same names. The client sends only what it decides; the server fills in id, createdAt and status.',
          hide: 'bad', show: 'req', tone: G(GOOD_ON([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), ''),
          text: { nt: 'Server-owned fields are <b>read-only</b>. Reject or ignore them in requests, and say which in the docs.' } },
        { line: [1, 13], say: 'Agree these rules once, write them in a style guide, and every new endpoint looks familiar.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'methods-idempotency': {
      facts: [
        ['Safe method', 'Does not change server state: GET, HEAD, OPTIONS. Caches and crawlers may call it freely'],
        ['Idempotent method', 'Repeating it leaves the same state as doing it once: GET, PUT, DELETE (and the safe ones)'],
        ['POST', 'Creates something new or runs a process. Not idempotent: a retry can create a duplicate'],
        ['PUT vs PATCH', 'PUT replaces the whole resource with the body; PATCH changes part of it'],
        ['Retry rule', 'Retry idempotent calls on timeouts; make POST retry-safe with an idempotency key']
      ],
      pitfalls: [
        'Using GET for actions (<code>GET /orders/42/cancel</code>): a link preview or crawler can cancel real orders.',
        'Thinking idempotent means “same response”: the second DELETE may return 404, and that is fine.',
        'A PATCH body with relative changes (<code>{"add": 1}</code>) while clients retry it blindly.',
        'Retrying POST in a client library by default, which turns network blips into duplicate orders.'
      ],
      uses: [
        'Deciding which calls a mobile SDK may retry automatically after a timeout.',
        'Designing “set” operations (PUT, PATCH with absolute values) so that offline apps can resend safely.',
        'Explaining to a client team why payment creation needs an idempotency key.'
      ],
      interview: [
        { q: 'Is DELETE idempotent if the second call returns 404?', a: 'Yes. Idempotency is about the state of the server after the calls, not the response. After one or ten DELETEs the resource is gone.' },
        { q: 'When would you choose PUT over PATCH?', a: 'PUT when the client sends the full representation and wants it stored as is; PATCH for partial updates. PUT is idempotent by definition; a PATCH is only if its body sets values rather than changing them relatively.' }
      ]
    },
    'status-codes': {
      facts: [
        ['2xx', 'It worked: 200 OK, 201 Created (+ Location), 202 Accepted (work queued), 204 No Content'],
        ['3xx', 'Look elsewhere: 301/308 moved, 304 Not Modified for a conditional GET'],
        ['4xx', 'The client must change something: 400, 401, 403, 404, 409, 422, 429'],
        ['5xx', 'The server failed: 500 bug, 502/504 upstream problem, 503 overloaded or in maintenance'],
        ['401 vs 403', '401 = not authenticated (who are you?); 403 = authenticated but not allowed']
      ],
      pitfalls: [
        'Returning 200 with <code>{"error": "..."}</code> in the body: clients, monitors and retries all think it worked.',
        'Answering invalid input with 500: it pages your on-call for a client mistake and hides real bugs.',
        'Using 403 when the user simply is not logged in (that is 401), or 404 vs 403 inconsistently.',
        'Inventing rare codes (418, 451) for ordinary cases; clients will not handle them.'
      ],
      uses: [
        'Client code that branches on the first digit: show a form error on 4xx, retry or show “try later” on 5xx.',
        'Dashboards and alerts: a jump in 5xx rate is an incident; a jump in 4xx often means a client release bug.',
        'Returning 404 instead of 403 for resources a user must not even know exist.'
      ],
      interview: [
        { q: 'What should a successful POST that creates a resource return?', a: '201 Created, a Location header with the new URL, and usually the created resource in the body. If the work is only queued, 202 Accepted with a way to check progress.' },
        { q: 'A client sends a well-formed order with a quantity of -1. Which status?', a: '422 Unprocessable Content (or 400 if the API uses 400 for all validation errors), plus a body that names the field and the rule it broke.' }
      ]
    },
    'request-response-shapes': {
      facts: [
        ['Naming', 'One style for every field in every endpoint: camelCase or snake_case'],
        ['Ids', 'Strings, treated as opaque by clients; a type prefix (<code>ord_</code>) helps in logs'],
        ['Dates', 'ISO 8601 / RFC 3339 with an offset or Z: <code>2026-03-04T09:15:00+09:00</code>'],
        ['Money', 'Integer amount in the currency’s minor unit + ISO 4217 currency code (JPY has no minor unit)'],
        ['Enums', 'Readable strings (<code>"paid"</code>); document the list and tell clients to expect new values']
      ],
      pitfalls: [
        'Floats for money: 0.1 + 0.2 is not 0.3 in binary floating point.',
        'Dates without a time zone, or local formats like 03/04/26.',
        'Different shapes for the same thing in different endpoints (an order in a list vs on its own page).',
        'Accepting server-owned fields (id, createdAt, status) from clients and silently storing them.'
      ],
      uses: [
        'Writing a short API style guide before the first endpoint, so many teams produce the same shapes.',
        'Mobile apps: string ids and ISO dates avoid number-precision and time-zone bugs across devices.',
        'Multi-currency shops: amount + currency in every price field.'
      ],
      interview: [
        { q: 'Why send ids as strings even if they are numbers in the database?', a: 'Clients must not do maths on ids, JavaScript loses precision above 2^53, and strings let you change the id scheme later (UUIDs, prefixes) without breaking anyone.' },
        { q: 'How would you represent a price in JSON?', a: 'As an object with an integer amount in the minor unit and a currency code, for example <code>{"amount": 1250, "currency": "JPY"}</code> or 1999 cents in USD. Never a float or a formatted string.' }
      ]
    },
    'resources-urls': {
      facts: [
        ['Resource', 'A thing the API exposes (an order, a customer, a gift card), addressed by a URL'],
        ['Collection', 'A URL that lists things and accepts new ones: <code>/orders</code>'],
        ['Item', 'One member of a collection, found by its id: <code>/orders/{orderId}</code>'],
        ['Sub-resource', 'Something owned by an item: <code>/orders/{orderId}/items</code>'],
        ['Query string', 'Filters, sorting and paging on a collection: <code>?status=paid&amp;sort=-createdAt</code>']
      ],
      pitfalls: [
        'Verbs in paths (<code>/createOrder</code>, <code>/orders/42/delete</code>): the method is ignored and every action needs a new URL.',
        'Nesting three or four levels deep (<code>/shops/1/customers/9/orders/42/items/3</code>): long, fragile and hard to cache.',
        'Mixing styles in one API: <code>/giftCards</code>, <code>/gift_cards</code> and <code>/GiftCards</code> side by side.',
        'Exposing database tables one to one instead of the things clients actually work with.'
      ],
      uses: [
        'Designing a new public or partner API so that clients can guess URLs.',
        'Reviewing an existing API before version 2 and listing the URLs to clean up.',
        'For real actions that are not plain CRUD (for example cancel or refund), a small sub-resource such as <code>POST /orders/42/cancellation</code> keeps the noun style.'
      ],
      interview: [
        { q: 'How would you model “cancel an order” in a REST API?', a: 'Either change state with <code>PATCH /orders/42</code> and <code>{"status": "cancelled"}</code>, or, when cancelling has its own data and rules, create a cancellation resource with <code>POST /orders/42/cancellation</code>. Avoid <code>POST /cancelOrder</code>.' },
        { q: 'When do you nest a resource under another?', a: 'When it is owned by the parent and only makes sense inside it, like the lines of an order. Keep it to one level; give things with their own life a top-level URL.' }
      ]
    }
  });
})();
