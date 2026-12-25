/* API Design track: Advanced lessons (level 'adv'): versioning & deprecation, idempotency keys, rate limits,
 * webhooks, REST vs GraphQL vs gRPC. Built with the TAPI builder from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TAPI;
  var S = [];
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var each = function (list, v) { var o = {}; list.forEach(function (k) { o[k] = v; }); return o; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Versioning & deprecation ======================= */
  (function () {
    var B = T.lesson('tapidesign-vd-');
    /* change, kind: s = safe (additive), b = breaking, m = depends on the contract */
    var CH = [['+ optional field giftMessage', 's'], ['+ new endpoint /returns', 's'], ['+ optional query param', 's'],
      ['rename total → totalAmount', 'b'], ['phone becomes required', 'b'], ['id: number → string', 'b'], ['+ status value "on_hold"', 'm']];
    var MONTHS = ['Mar', 'Apr', 'May', 'Jun', 'Jul'], V1 = [100, 62, 30, 9, 2];
    var DEP = 1772323200;                  /* 2026-03-01T00:00:00Z */
    var safe = CH.filter(function (c) { return c[1] === 's'; }).length, brk = CH.filter(function (c) { return c[1] === 'b'; }).length;
    if (safe !== 3 || brk !== 3 || V1.some(function (v, i) { return i && v >= V1[i - 1]; }) ||
      new Date(DEP * 1000).toISOString() !== '2026-03-01T00:00:00.000Z' || new Date(Date.UTC(2026, 5, 30)).getUTCDay() !== 2) throw new Error('versioning-deprecation: data');
    var rows = CH.map(function (c, k) {
      return B.it('c' + k, 20, 30 + k * 36, '<span class="tapidesign-vd-n">' + c[0] + '</span>' + B.sp('k' + k, '', 'tapidesign-vd-k'), { w: 300, h: 30, cls: 'tapidesign-row', tone: 'gray' });
    }).join('');
    var idx = function (kind) { var r = []; CH.forEach(function (c, k) { if (c[1] === kind) r.push(k); }); return r; };
    var mark = function (kinds) {
      var t = {}, x = {};
      CH.forEach(function (c, k) {
        var on = kinds.indexOf(c[1]) >= 0;
        t['c' + k] = on ? { s: 'green', b: 'red', m: 'amber' }[c[1]] : 'gray';
        x['k' + k] = on ? { s: 'safe', b: 'breaking', m: 'it depends' }[c[1]] : '';
      });
      return { tone: t, text: x };
    };
    var bars = MONTHS.map(function (m, i) {
      return '<div class="tapidesign-vd-b"><span>' + m + '</span><div class="tapidesign-bar amber"><i id="@u' + i + '"></i></div><b>' + B.sp('v' + i, '–') + '</b></div>';
    }).join('');
    var usage = function (n) {
      var c = {}, t = {};
      V1.forEach(function (v, i) { c['u' + i] = { width: i < n ? v + '%' : '0%' }; t['v' + i] = i < n ? v + '%' : '–'; });
      return { css: c, text: t };
    };
    var m1 = mark(['s']), m2 = mark(['s', 'b']), m3 = mark(['s', 'b', 'm']);
    var u3 = usage(3), u5 = usage(5);

    S.push(B.scene({
      level: 'adv', id: 'versioning-deprecation', title: 'Versioning & Deprecation', pillar: 'Evolution', file: 'versions.http', lang: 'yaml',
      tag: '<b>Additive</b> changes ship in place. <b>Breaking</b> changes need a new version, a public timeline, <code>Deprecation</code> and <code>Sunset</code> headers, and usage data.',
      code: [
        '# additive = safe in v1',
        '#  + optional response field',
        '#  + new endpoint, optional param',
        '# breaking = needs v2',
        '#  - rename total -> totalAmount',
        '#  - new required input',
        '#  - change a type (number->string)',
        '',
        'GET /v2/orders/42      # URL version',
        '',
        '# v1 responses while clients move:',
        'Deprecation: @1772323200',
        'Sunset: Tue, 30 Jun 2026 23:59:59 GMT',
        'Link: <https://fern.example/v2>;',
        '      rel="deprecation"',
        '',
        '# after the sunset date:',
        'GET /v1/orders/42  -> 410 Gone'
      ],
      html: rows +
        B.it('ver', 340, 30, B.sp('vt', '–'), { w: 440, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('use', 340, 150, '<div class="hd">share of calls still on v1</div>' + bars, { w: 440, cls: 'card', tone: 'amber' }) +
        B.it('note', 20, 296, B.sp('nt', '–'), { w: 300, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Add freely · break rarely, with a version, a date and data'),
      steps: [
        { line: [0, 3], say: 'Fern Market’s backlog has seven API changes. The question for each one: will any <b>existing</b> client break?',
          only: 'c0 c1 c2 c3 c4 c5 c6', tone: mark([]).tone, text: mark([]).text },
        { line: [0, 1, 2], say: 'Adding things is <b>safe</b>: a new optional field, a new endpoint, a new optional parameter. Old clients simply ignore them.',
          show: 'note', tone: merge(m1.tone, { note: 'green' }), text: merge(m1.text, { nt: 'This works only if clients are <b>tolerant readers</b>: ignore unknown fields, never fail on them.' }) },
        { line: [3, 4, 5, 6], say: 'Renaming, removing, adding a <b>required</b> input or changing a type all <b>break</b> working clients. Those need a new version.',
          tone: merge(m2.tone, { note: 'red' }), text: merge(m2.text, { nt: 'Rule of thumb: if an old client, unchanged, could <b>fail or misread</b> a response, it is breaking.' }) },
        { line: [0], say: 'A new enum value is the grey zone: safe only if the docs told clients to <b>expect unknown values</b>. Otherwise a strict switch statement crashes.',
          tone: merge(m3.tone, { note: 'amber' }), text: merge(m3.text, { nt: 'Write it into the contract on day one: “new values may be added to <b>status</b>”.' }), flash: 'c6' },
        { line: [8], say: 'The breaking changes ship as <b>v2</b>. A version in the URL is the most visible; some APIs use a header or a dated version instead.',
          show: 'ver', tone: merge(m3.tone, { note: 'blue' }), text: merge(m3.text, {
            vt: 'GET /v2/orders/42                  URL\nAccept: application/vnd.fern.v2+json  media type\nFern-Version: 2026-03-01           dated header',
            nt: 'Pick one style for the whole API and keep v1 <b>running</b> while clients move.' }) },
        { line: [10, 11, 12, 13, 14], say: 'Every v1 response now carries <b>Deprecation</b> (RFC 9745) and <b>Sunset</b> (RFC 8594) headers and a link to the migration guide.',
          tone: merge(m3.tone, { note: 'purple' }), text: merge(m3.text, {
            vt: 'HTTP/1.1 200 OK\nDeprecation: @1772323200\nSunset: Tue, 30 Jun 2026 23:59:59 GMT\nLink: &lt;https://fern.example/v2&gt;; rel="deprecation"',
            nt: '<b>Deprecation</b> = since when it is deprecated; <b>Sunset</b> = when it may stop working. Tools and SDKs can warn developers.' }), flash: 'ver' },
        { line: [11, 12], say: 'Then <b>measure</b>. Calls on v1 fall month by month as clients upgrade: ' + V1.slice(0, 3).join('% → ') + '%.',
          show: 'use', tone: merge(m3.tone, { note: 'amber' }), css: u3.css, text: merge(m3.text, u3.text, { nt: 'Count v1 calls <b>per API key</b>, so you know exactly which clients still need a nudge.' }) },
        { line: [16, 17], say: 'By June only ' + V1[4] + '% is left: a few partners you can call by name. After the sunset date, v1 answers <b>410 Gone</b>.',
          tone: merge(m3.tone, { note: 'red' }), css: u5.css, text: merge(m3.text, u5.text, { nt: 'No surprise removals: the date was in every response for <b>four months</b>, and the last clients got a direct email.' }) },
        { line: [0, 3, 12], say: 'Evolve by adding. When you must break, version it, announce it in the protocol, and remove only what data says is unused.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Idempotency keys ======================= */
  (function () {
    var B = T.lesson('tapidesign-ik-');
    var AMT = 4800, OTHER = 5000, TTL_H = 24;
    var yen = function (n) { return '¥' + comma(n); };
    if (2 * AMT !== 9600 || OTHER === AMT) throw new Error('idempotency-keys: data');
    var KEY = '8e0f6c1a-…-4b2d';

    S.push(B.scene({
      level: 'adv', id: 'idempotency-keys', title: 'Idempotency Keys', pillar: 'Reliability', file: 'payments.http', lang: 'yaml',
      tag: 'A client-chosen <b>Idempotency-Key</b> lets the server recognise a retry of a POST and replay the first answer instead of charging twice.',
      code: [
        'POST /payments',
        'Idempotency-Key: 8e0f6c1a-...-4b2d',
        '{ "orderId": "ord_42",',
        '  "amount": 4800, "currency": "JPY" }',
        '',
        '# server, per key:',
        '# 1 unseen -> charge, then save',
        '#   key -> (hash(body), 201 + body)',
        '# 2 seen, same body -> replay',
        '#   the saved 201; no new charge',
        '# 3 seen, other body -> 422',
        '# 4 first call still running -> 409',
        '# keys expire, e.g. after 24 h'
      ],
      html: B.it('cl', 20, 30, '<b>Fern app</b><small>checkout</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('sv', 330, 30, '<b>Payments API</b><small>Fern Market</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('ks', 610, 30, '<div class="hd">key store</div>' + B.sp('kst', 'empty'), { w: 170, cls: 'card tapidesign-ik-ks', tone: 'gray' }) +
        B.it('psp', 610, 160, '<div class="hd">Kumo Pay</div><div class="field"><i>charged</i><b>' + B.sp('chg', '¥0') + '</b></div>', { w: 170, cls: 'card', tone: 'gray' }) +
        B.it('x', 170, 38, '✕ timeout', { cls: 'badge red' }) +
        B.it('rq', 20, 120, B.sp('rqt', '–'), { w: 320, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('note', 20, 270, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'One key per payment attempt: retries become replays'),
      steps: [
        { line: [0, 2, 3], say: 'Aoi taps <b>Pay ' + yen(AMT) + '</b>. The app sends <code>POST /payments</code>. POST is not idempotent, so retries are dangerous.',
          only: 'cl sv psp rq', text: { rqt: 'POST /payments\n{ "orderId": "ord_42", "amount": 4800 }', chg: '¥0' }, tone: { psp: 'gray' } },
        { line: [0], say: 'The server charges the card, but the response is lost in a tunnel. The app sees only a <b>timeout</b>.',
          show: 'x note', text: { chg: yen(AMT), nt: 'Did the payment happen? The app cannot tell a lost <b>request</b> from a lost <b>response</b>.' }, tone: { psp: 'green', note: 'amber' },
          send: [['cl', 'sv', 'POST'], ['sv', 'psp', 'charge', 'ok', 700]], late: 1300, flash: 'chg' },
        { line: [0], say: 'Without a key, the retry looks like a brand-new payment. Aoi is charged <b>twice</b>: ' + yen(2 * AMT) + '.',
          hide: 'x', text: { chg: yen(2 * AMT), nt: 'This is the classic double charge. Support refunds it by hand, and the customer loses trust.' }, tone: { psp: 'red glow', note: 'red' },
          send: [['cl', 'sv', 'POST'], ['sv', 'psp', 'charge', 'bad', 700]], late: 1300, flash: 'chg' },
        { line: [1], say: 'Rewind. This time the app creates a random <b>Idempotency-Key</b> once per payment attempt and sends it with every try.',
          show: 'ks', text: { chg: '¥0', kst: 'empty', rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 4800 }', nt: 'The key is a UUID made on the <b>client</b>, saved with the cart, and reused for retries of <b>this</b> payment only.' },
          tone: { psp: 'gray', note: 'blue', rq: 'blue' }, flash: 'rq' },
        { line: [5, 6, 7], say: 'The server has not seen this key. It charges once, then <b>saves</b> the key with a hash of the body and the response it sent.',
          text: { chg: yen(AMT), kst: KEY + '\n→ 201 · hash a91c', nt: 'Saving and charging must be one unit of work (or the key is <b>locked</b> while the charge runs), otherwise two parallel tries could both charge.' },
          tone: { psp: 'green', ks: 'purple', note: 'purple' }, send: [['cl', 'sv', 'POST + key'], ['sv', 'psp', 'charge', 'ok', 700], ['sv', 'ks', 'save', '', 1000]], late: 1400 },
        { line: [8, 9], say: 'The reply is lost again and the app retries with the <b>same key</b>. The server finds it and replays the saved 201. Still ' + yen(AMT) + '.',
          show: 'x', text: { chg: yen(AMT), kst: KEY + '\n→ 201 · hash a91c', nt: 'The second answer is <b>identical</b> to the first, so the app can show “Paid” with confidence.' },
          tone: { psp: 'green', ks: 'purple glow', note: 'green' }, send: [['cl', 'sv', 'retry + key'], ['sv', 'ks', 'lookup', '', 700], ['sv', 'cl', '201 (saved)', 'ok', 1300]] },
        { line: [10], say: 'A buggy client reuses the key for ' + yen(OTHER) + '. The body hash does not match, so the server refuses with <b>422</b> instead of guessing.',
          hide: 'x', text: { rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 5000 }', nt: 'Same key + different body = a client bug. Fail loudly. If the first call is <b>still running</b>, answer 409 and let the client wait.' },
          tone: { rq: 'red', ks: 'purple', note: 'red' }, send: [['cl', 'sv', 'POST + key'], ['sv', 'cl', '422', 'bad', 800]] },
        { line: [11, 12], say: 'Keys do not live forever. Keep them long enough to cover every retry window, for example <b>' + TTL_H + ' hours</b>, then expire them.',
          text: { rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 4800 }', nt: 'The <b>Idempotency-Key</b> header is an IETF draft, and big payment APIs already use the same idea. Document your expiry and error codes.' },
          tone: { rq: 'blue', ks: 'gray', note: 'gray' } },
        { line: [1, 8], say: 'Every endpoint that creates money or side effects should accept a key. Retries then become harmless replays.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Rate limits ======================= */
  (function () {
    var B = T.lesson('tapidesign-rl-');
    var CAP = 10, REFILL = 2, BURST = 12;
    /* the same token bucket as the code panel */
    var bucket = { tokens: CAP, at: 0 };
    var allow = function (now) {
      bucket.tokens = Math.min(CAP, bucket.tokens + (now - bucket.at) * REFILL);
      bucket.at = now;
      if (bucket.tokens < 1) return { ok: false, retryAfter: Math.ceil((1 - bucket.tokens) / REFILL) };
      bucket.tokens -= 1;
      return { ok: true };
    };
    var burst = []; for (var k = 0; k < BURST; k++) burst.push(allow(0));
    var after = [allow(1), allow(1)];
    var okN = burst.filter(function (r) { return r.ok; }).length;
    var RETRY = burst[BURST - 1].retryAfter;
    var BACKOFF = [1, 2, 4, 8];
    if (okN !== 10 || RETRY !== 1 || !after[0].ok || !after[1].ok || BACKOFF[3] !== 8) throw new Error('rate-limits: data');
    var dots = function (n) { return '<b>' + new Array(n + 1).join('●') + '</b>' + new Array(CAP - n + 1).join('○'); };
    var chips = []; for (var c = 0; c < BURST; c++) chips.push(B.it('r' + c, 20 + c * 63, 196, '#' + (c + 1), { w: 56, cls: 'tapidesign-ep tapidesign-rl-c', tone: 'gray' }));
    var rid = function (a, b) { var r = []; for (var i = a; i < b; i++) r.push('r' + i); return r; };
    var tones = function (n, rest) { var o = {}; for (var i = 0; i < BURST; i++) o['r' + i] = i < n ? (burst[i].ok ? 'green' : 'red') : 'gray'; return Object.assign(o, rest || {}); };

    S.push(B.scene({
      level: 'adv', id: 'rate-limits', title: 'Rate Limits', pillar: 'Reliability', file: 'bucket.js', lang: 'javascript',
      tag: 'A <b>token bucket</b> per client allows short bursts but caps the average rate. Over the limit: <b>429</b> plus <code>Retry-After</code>, and clients back off.',
      code: [
        'const CAP = 10, REFILL = 2; // per s',
        'const buckets = new Map();  // by key',
        '',
        'function allow(key, now) {',
        '  const b = buckets.get(key) ??',
        '    { tokens: CAP, at: now };',
        '  const add = (now - b.at) * REFILL;',
        '  b.tokens = Math.min(CAP,',
        '                      b.tokens + add);',
        '  b.at = now;',
        '  buckets.set(key, b);',
        '  if (b.tokens < 1) return { ok: false,',
        '    retryAfter: Math.ceil(',
        '      (1 - b.tokens) / REFILL) };',
        '  b.tokens -= 1;',
        '  return { ok: true };',
        '}',
        '// 429 + Retry-After when !ok'
      ],
      html: B.it('cl', 20, 30, '<b>client</b><small>api key A</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('bk', 290, 22, '<div class="hd">token bucket · key A</div><div class="tapidesign-rl-dots">' + B.sp('dt', dots(CAP)) + '</div>' +
          '<div class="field"><i>tokens</i><b>' + B.sp('tk', '' + CAP) + ' / ' + CAP + '</b></div><div class="field"><i>refill</i><b>+' + REFILL + ' / s</b></div>', { w: 220, cls: 'card', tone: 'purple' }) +
        B.it('hd', 526, 22, B.sp('hdt', '–'), { w: 254, cls: 'tapidesign-msg', tone: 'gray' }) +
        chips.join('') +
        B.it('note', 20, 250, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Bursts are fine, the average is capped, and the client is told when to retry'),
      steps: [
        { line: [0, 1], say: 'One partner’s runaway loop can slow the API for everyone. So each <b>API key</b> gets its own budget.',
          only: 'cl bk note', text: { dt: dots(CAP), tk: '' + CAP, nt: 'Limits protect the service and keep it <b>fair</b>: a single client should never use up the capacity of all the others.' }, tone: { note: 'gray' } },
        { line: [3, 4, 5, 6, 7, 8, 9], say: 'A <b>token bucket</b> holds up to ' + CAP + ' tokens and refills at ' + REFILL + ' per second. Each request spends one.',
          tone: { note: 'purple' }, text: { nt: 'The capacity allows a short <b>burst</b>; the refill rate sets the long-run average: here ' + REFILL + ' requests per second.' } },
        { line: [14, 15], say: 'The client fires ' + BURST + ' requests at once. The first <b>' + okN + '</b> each take a token and pass. The bucket is now empty.',
          show: rid(0, BURST).join(' '), tone: tones(okN, { note: 'green' }), text: { dt: dots(0), tk: '0', nt: 'A burst up to the capacity is allowed. That keeps normal page loads with many parallel calls fast.' },
          send: [['cl', 'bk', '×' + okN]] },
        { line: [11, 12, 13, 17], say: 'Requests 11 and 12 find no token. They get <b>429 Too Many Requests</b> with <code>Retry-After: ' + RETRY + '</code>.',
          show: 'hd', tone: tones(BURST, { note: 'red', hd: 'red' }), text: { dt: dots(0), tk: '0', hdt: 'HTTP/1.1 429 Too Many Requests\nRetry-After: ' + RETRY + '\nContent-Type:\n  application/problem+json', nt: 'At ' + REFILL + ' tokens per second the next one appears in 0.5 s, rounded up to <b>' + RETRY + ' s</b>. The body is a normal problem object.' },
          flash: 'r10 r11' },
        { line: [6, 7, 8], say: 'One second later ' + REFILL + ' tokens are back. A client that sends ' + REFILL + ' per second from now on is <b>never</b> limited.',
          tone: tones(BURST, { r10: 'green', r11: 'green', note: 'green', hd: 'green' }), text: { dt: dots(0), tk: '0', hdt: 'HTTP/1.1 200 OK\nX-RateLimit-Limit: 10\nX-RateLimit-Remaining: 0', nt: 'Retried after 1 s, both pass and spend the 2 new tokens. Over time a client gets exactly the <b>refill rate</b>.' },
          send: [['cl', 'bk', '#11 #12', 'ok']] },
        { line: [17], say: 'Good APIs tell clients how much budget is <b>left</b> on every response, so polite clients slow down before they ever see a 429.',
          tone: { note: 'blue', hd: 'blue' }, text: { nt: 'Many APIs send <b>X-RateLimit-*</b> headers; standard <b>RateLimit</b> header fields are an IETF draft. Document what you send.' } },
        { line: [1], say: 'Budgets are usually per key and per plan, for example a free plan with 60 requests a minute and a paid plan with 600.',
          text: { hdt: 'plan     limit\nfree     60 / min\npro      600 / min\npartner  by contract', nt: 'Limit by <b>API key</b> or user, not only by IP: many offices and phones share one IP address.' }, tone: { hd: 'purple', note: 'purple' } },
        { line: [17], say: 'On the client side, a 429 or 503 means <b>wait</b>: honour Retry-After, else back off ' + BACKOFF.join(', ') + ' s, plus random <b>jitter</b>.',
          text: { hdt: 'retry 1: wait 1 s  + jitter\nretry 2: wait 2 s  + jitter\nretry 3: wait 4 s  + jitter\nretry 4: wait 8 s, then give up', nt: 'Jitter spreads retries out, so thousands of clients do not all come back in the <b>same second</b>.' }, tone: { hd: 'amber', note: 'amber' } },
        { line: [0], say: 'A limit is part of the contract: publish it, signal it, and make clients good at waiting.',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. Webhooks ======================= */
  (function () {
    var B = T.lesson('tapidesign-wh-');
    var POLL_S = 10, DAY = 86400, POLLS = DAY / POLL_S, EVENTS = 40;
    var RETRY = ['1 min', '5 min', '30 min', '2 h', '6 h'];
    var TOL = 300;
    if (POLLS !== 8640 || Math.round(100 * EVENTS / POLLS) !== 0 || RETRY.length !== 5 || TOL / 60 !== 5) throw new Error('webhooks: data');
    var ch = RETRY.map(function (r, k) { return B.it('t' + k, 210 + k * 80, 214, r, { w: 72, cls: 'tapidesign-ep tapidesign-wh-t', tone: 'amber' }); }).join('');
    var tids = RETRY.map(function (r, k) { return 't' + k; }).join(' ');

    S.push(B.scene({
      level: 'adv', id: 'webhooks', title: 'Webhooks', pillar: 'Events', file: 'receiver.js', lang: 'javascript',
      tag: 'Instead of clients polling, the API <b>pushes</b> events to their URL. Sign every delivery, retry with backoff, and expect duplicates.',
      code: [
        '// receiver: POST /hooks/fern',
        'const sig = parse(req.header(',
        '  "Fern-Signature"));  // t=..,v1=..',
        'const mac = hmacSha256(SECRET,',
        '  sig.t + "." + req.rawBody);',
        'if (!safeEqual(mac, sig.v1))',
        '  return res.status(401).end();',
        'if (nowSec() - sig.t > 300) // 5 min',
        '  return res.status(401).end();',
        'const evt = JSON.parse(req.rawBody);',
        'if (await seen.has(evt.id))',
        '  return res.status(200).end();',
        'await queue.push(evt); // work later',
        'await seen.add(evt.id);',
        'res.status(202).end(); // answer fast',
        '',
        '// sender: retry any non-2xx',
        '// 1m, 5m, 30m, 2h, 6h, then stop'
      ],
      html: B.it('pv', 20, 30, '<b>Fern Market</b><small>event sender</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('rv', 630, 30, '<b>Hoshi Logistics</b><small>/hooks/fern</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('ev', 200, 22, B.sp('evt', '–'), { w: 400, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('q', 630, 120, '<div class="hd">queue → worker</div>' + B.sp('qt', '–'), { w: 150, cls: 'card tapidesign-wh-q', tone: 'green' }) +
        ch +
        B.it('note', 20, 270, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'Signed, retried, deduplicated: webhooks you can trust'),
      steps: [
        { line: [0], say: 'Hoshi Logistics must ship orders once they are paid. Polling every ' + POLL_S + ' s means <b>' + comma(POLLS) + '</b> calls a day for about ' + EVENTS + ' real events.',
          only: 'pv rv note', text: { nt: 'Almost every poll returns “nothing new”, and the news still arrives up to <b>' + POLL_S + ' s</b> late.' }, tone: { note: 'amber' },
          send: [['rv', 'pv', 'any news?'], ['pv', 'rv', 'no', 'bad', 800]] },
        { line: [9], say: 'With a <b>webhook</b>, Hoshi registers a URL once. When an order is paid, Fern Market POSTs a small event to it.',
          show: 'ev', text: { evt: 'POST /hooks/fern\n{ "id": "evt_901",\n  "type": "order.paid",\n  "created": "2026-03-04T09:15:02Z",\n  "data": { "orderId": "ord_42" } }', nt: 'One call per real event. The event has its own <b>id</b> and a <b>type</b> the receiver can route on.' },
          tone: { ev: 'purple', note: 'purple' }, send: [['pv', 'rv', 'order.paid', 'ok']] },
        { line: [1, 2, 3, 4, 5, 6], say: 'Anyone could POST to that URL, so each delivery is <b>signed</b>: an HMAC-SHA256 of the timestamp and raw body, using a shared secret.',
          text: { evt: 'Fern-Signature: t=1772615702,\n  v1=5d41…c3e9   (HMAC-SHA256)\n\nmac = HMAC(secret, t + "." + body)\nsame as v1?  → genuine', nt: 'The receiver recomputes the MAC over the <b>raw</b> bytes and compares in constant time. Wrong MAC → 401.' },
          tone: { ev: 'blue', note: 'blue' } },
        { line: [7, 8], say: 'The timestamp is inside the signature, so the receiver can also reject <b>old</b> deliveries. An attacker cannot replay last week’s event.',
          text: { nt: 'Reject anything signed more than <b>' + (TOL / 60) + ' minutes</b> ago. Rotate secrets with a period where both old and new are accepted.' }, tone: { note: 'blue' } },
        { line: [12, 13, 14], say: 'The receiver answers <b>202</b> at once and puts the work on a queue. Slow handlers cause timeouts, and timeouts cause retries.',
          show: 'q', text: { qt: 'evt_901 queued', nt: 'Reply within a few seconds; do the real work (book a courier, print a label) <b>after</b> the response.' }, tone: { note: 'green' },
          send: [['rv', 'q', 'evt_901', 'ok']] },
        { line: [16, 17], say: 'Hoshi deploys and is down for a while: deliveries get 503. Fern Market <b>retries</b> with growing gaps, then stops and alerts.',
          show: tids, text: { nt: 'Retry on any non-2xx or timeout, with backoff. After the last try, mark the endpoint failing and let the customer <b>redeliver</b> from a log.' }, tone: { note: 'amber' },
          send: [['pv', 'rv', 'retry', 'bad']] },
        { line: [10, 11], say: 'Retries mean <b>at-least-once</b> delivery: if Hoshi did the work but its reply was lost, evt_901 arrives again. Deduplicate by event id.',
          text: { qt: 'evt_901 seen → skip', nt: 'Store processed event ids. A second evt_901 gets a quick <b>200</b> and no second shipment.' }, tone: { note: 'red', q: 'amber' },
          send: [['pv', 'rv', 'evt_901 again', 'bad']] },
        { line: [9], say: 'Events can also arrive <b>out of order</b>: order.shipped before order.paid. Use the timestamps, or fetch the current state from the API.',
          text: { evt: 'evt_905  order.shipped   09:20:11\nevt_901  order.paid      09:15:02  (late)\n\n→ GET /orders/ord_42  (truth: "shipped")', nt: '“Thin” events that carry only ids and a type push receivers to read fresh data, which also keeps secrets out of payloads.' },
          tone: { ev: 'amber', q: 'green', note: 'purple' } },
        { line: [0, 14], say: 'Treat a webhook as an API you publish: signed, retried, documented, and safe to receive twice.',
          show: 'moral', hide: 'note ' + tids, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 5. REST vs GraphQL vs gRPC ======================= */
  (function () {
    var B = T.lesson('tapidesign-rg-');
    var RTT = 150;                                   /* ms, mobile round trip */
    var REST = [['GET /orders/42', 4.1], ['GET /customers/9', 1.2], ['GET /products?ids=p1,p2', 2.6]];
    var REST_KB = REST.reduce(function (s, r) { return s + r[1]; }, 0), GQL_KB = 0.6;
    var REST_MS = 2 * RTT, GQL_MS = RTT;           /* order first, then customer + products in parallel */
    if (REST_KB.toFixed(1) !== '7.9' || REST_MS !== 300 || GQL_MS !== 150) throw new Error('rest-graphql-grpc: data');
    var CARD = [['rest', 'REST', 'blue', 20], ['gql', 'GraphQL', 'purple', 280], ['grpc', 'gRPC', 'green', 540]];
    var cards = CARD.map(function (c) {
      return B.it(c[0], c[3], 214, '<div class="hd">' + c[1] + '</div>' + B.sp(c[0] + 't', '–'), { w: 240, cls: 'card tapidesign-rg-card', tone: c[2] });
    }).join('');
    var calls = REST.map(function (r, k) { return B.it('e' + k, 200, 30 + k * 42, r[0] + '<small>' + r[1] + ' KB</small>', { w: 260, cls: 'tapidesign-ep', tone: 'blue' }); }).join('');

    S.push(B.scene({
      level: 'adv', id: 'rest-graphql-grpc', title: 'REST vs GraphQL vs gRPC', pillar: 'Trade-offs', file: 'styles.txt', lang: 'yaml',
      tag: 'Three API styles, three sweet spots: <b>REST</b> for open, cacheable resources, <b>GraphQL</b> for screens that need many shapes, <b>gRPC</b> for fast internal calls.',
      code: [
        '# REST: several calls, fixed shapes',
        'GET /orders/42',
        'GET /customers/9',
        'GET /products?ids=p1,p2',
        '',
        '# GraphQL: one call, client picks',
        'query {',
        '  order(id: "42") {',
        '    status',
        '    customer { name }',
        '    items { product { name } }',
        '  }',
        '}',
        '',
        '# gRPC: typed contract (.proto)',
        'service Stock {',
        '  rpc Reserve(ReserveReq)',
        '    returns (ReserveReply);',
        '  rpc Watch(Sku)',
        '    returns (stream Level);',
        '}'
      ],
      html: B.it('app', 20, 30, '<b>order screen</b><small>status · customer · products</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'gray' }) +
        calls +
        B.it('gq', 200, 30, B.sp('gqt', '–'), { w: 300, cls: 'tapidesign-msg', tone: 'purple' }) +
        B.it('m', 530, 30, '<div class="hd">this screen</div><div class="field"><i>round trips</i><b>' + B.sp('mrt', '–') + '</b></div>' +
          '<div class="field"><i>wait</i><b>' + B.sp('mms', '–') + '</b></div><div class="field"><i>bytes</i><b>' + B.sp('mkb', '–') + '</b></div>', { w: 250, cls: 'card', tone: 'gray' }) +
        cards +
        B.moral('moral', 392, 'Choose the style per consumer, not per fashion'),
      steps: [
        { line: [0], say: 'A mobile order screen needs three things: the order’s <b>status</b>, the <b>customer’s</b> name, and the <b>product</b> names.',
          only: 'app', tone: {} },
        { line: [1], say: 'With REST, the app first fetches the order. It gets all <b>25 fields</b>, though it needs one, plus the ids it must look up next.',
          show: 'e0 m', text: { mrt: '1', mms: RTT + ' ms', mkb: REST[0][1] + ' KB' }, tone: { m: 'blue' }, send: [['app', 'e0', 'GET']] },
        { line: [2, 3], say: 'Then two more calls for the customer and the products. <b>' + REST.length + ' requests</b>, two waits of ' + RTT + ' ms, ' + REST_KB.toFixed(1) + ' KB, mostly unused.',
          show: 'e1 e2', text: { mrt: '2 waves · ' + REST.length + ' calls', mms: REST_MS + ' ms', mkb: REST_KB.toFixed(1) + ' KB' }, send: [['app', 'e1', 'GET'], ['app', 'e2', 'GET', '', 150]] },
        { line: [0, 1], say: 'REST still shines: plain URLs, <b>HTTP caching</b> and CDNs, status codes every tool understands. Ideal for public and partner APIs.',
          show: 'rest', text: { restt: '+ caching, CDNs, simple tools\n+ easy to secure per URL\n− fixed shapes: over- and under-fetching' } },
        { line: [5, 6, 7, 8, 9, 10, 11, 12], say: 'With <b>GraphQL</b>, the app sends one query that names exactly the fields it wants. One round trip, ' + GQL_KB + ' KB.',
          hide: 'e0 e1 e2', show: 'gq', text: { gqt: 'POST /graphql\nquery {\n  order(id: "42") {\n    status\n    customer { name }\n    items { product { name } } } }', mrt: '1', mms: GQL_MS + ' ms', mkb: GQL_KB + ' KB' },
          tone: { m: 'purple' }, send: [['app', 'gq', 'query', 'ok']] },
        { line: [9, 10], say: 'The costs move to the server: naive resolvers make <b>N+1</b> database calls, one POST URL defeats HTTP caching, and big queries need <b>cost limits</b>.',
          show: 'gql', text: { gqlt: '+ client picks fields, 1 call\n+ one typed schema\n− N+1, caching, query cost\n− errors often inside a 200' } },
        { line: [14, 15, 16, 17, 18, 19, 20], say: 'Behind the API, the order service calls the stock service thousands of times a second. <b>gRPC</b>: binary protobuf over HTTP/2, with generated stubs.',
          show: 'grpc', text: { grpct: '+ fast binary, typed .proto\n+ streaming both ways\n− browsers need gRPC-Web\n− hard to read and curl' }, tone: { m: 'gray' } },
        { line: [18, 19], say: 'Many companies <b>mix</b> them: REST for partners, GraphQL (or a backend-for-frontend) for their own apps, gRPC between internal services.',
          tone: { rest: 'blue glow', gql: 'purple glow', grpc: 'green glow' } },
        { line: [0, 5, 14], say: 'None is “best”. Ask who calls you, how often, from where, and what they need to cache.',
          show: 'moral', tone: { rest: 'blue', gql: 'purple', grpc: 'green' }, wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'versioning-deprecation': {
      facts: [
        ['Additive change', 'New optional fields, endpoints or parameters; safe if clients ignore unknown fields'],
        ['Breaking change', 'Rename or remove, new required input, changed type or meaning, stricter validation'],
        ['Version styles', 'URL (<code>/v2</code>), media type (<code>Accept</code>), or a dated version header'],
        ['Deprecation header', 'RFC 9745: since when a resource is deprecated, as <code>@</code> + Unix seconds'],
        ['Sunset header', 'RFC 8594: the HTTP date after which the resource may stop responding']
      ],
      pitfalls: [
        'Shipping a rename in a minor release because “nobody uses that field” (someone always does).',
        'Creating v2 for every small change, so you maintain five versions at once.',
        'Announcing a sunset only in a blog post that client developers never read.',
        'Removing v1 without measuring who still calls it.'
      ],
      uses: [
        'Public APIs with many unknown clients and long migration windows.',
        'Mobile apps, where old versions stay installed for months, so the server must stay compatible.',
        'Partner contracts that state the minimum notice period before a breaking change.'
      ],
      interview: [
        { q: 'Is adding a field to a response a breaking change?', a: 'Usually not, if the contract says clients must ignore unknown fields. It can break strict clients that validate against a closed schema, so state the tolerant-reader rule in your docs.' },
        { q: 'How would you retire v1 of an API?', a: 'Ship v2 alongside, add Deprecation and Sunset headers plus a migration link to v1 responses, announce the date, track v1 calls per client, contact the remaining users, and only then return 410 Gone.' }
      ]
    },
    'idempotency-keys': {
      facts: [
        ['Idempotency-Key', 'A unique value (often a UUID) the client sends with a non-idempotent request'],
        ['Stored result', 'The server saves key → request fingerprint + response and replays it for retries'],
        ['Mismatch', 'Same key with a different body is a client bug: reject (the IETF draft uses 422)'],
        ['In progress', 'A retry while the first call still runs gets 409 Conflict, not a second execution'],
        ['Expiry', 'Keys are kept for a documented time, such as 24 hours, then deleted']
      ],
      pitfalls: [
        'Generating a new key for every retry: then nothing is ever recognised as a retry.',
        'Saving the key only after the side effect, with no lock, so two parallel retries both charge.',
        'Keying on the request body alone: two genuine identical purchases would be merged.',
        'Storing keys globally instead of per client or account.'
      ],
      uses: [
        'Payments, refunds and transfers.',
        'Order creation from mobile apps on poor networks.',
        'Message sending (email, SMS) where duplicates annoy customers.'
      ],
      interview: [
        { q: 'Why not just tell clients never to retry POST?', a: 'Because networks fail after the server did the work; the client cannot know. Without retries users are left unsure; with an idempotency key, retries are safe and the result is certain.' },
        { q: 'Where is the key generated and why?', a: 'On the client, once per logical operation (for example per checkout attempt), and stored with it so every retry, even after an app restart, carries the same key.' }
      ]
    },
    'rate-limits': {
      facts: [
        ['Token bucket', 'Capacity allows bursts; refill rate sets the long-run average'],
        ['429', 'Too Many Requests; add <code>Retry-After</code> (seconds or an HTTP date)'],
        ['Rate limit headers', 'Commonly <code>X-RateLimit-*</code>; standard <code>RateLimit</code> fields are an IETF draft'],
        ['Scope', 'Per API key, user or tenant, sometimes per endpoint; IP-only limits hurt shared networks'],
        ['Backoff with jitter', 'Exponential waits plus randomness, so retries do not arrive together']
      ],
      pitfalls: [
        'One global limit for all clients: one noisy client blocks everyone.',
        'Returning 500 or 503 for “too many requests”, so clients cannot tell overload from abuse.',
        'Clients that retry immediately in a loop after a 429.',
        'Limits that are not documented, so partners find them in production.'
      ],
      uses: [
        'Public APIs with free and paid plans.',
        'Protecting expensive endpoints (search, reports) with a tighter limit.',
        'Login endpoints, where limits also slow down password guessing.'
      ],
      interview: [
        { q: 'Token bucket vs fixed window: what is the difference?', a: 'A fixed window counts requests per clock minute, so a client can send double the limit around the window edge. A token bucket refills continuously, allowing a controlled burst and a smooth average.' },
        { q: 'How should a client react to 429?', a: 'Stop, wait for Retry-After if present, otherwise back off exponentially with jitter, and cap the number of retries. Ideally it reads remaining-budget headers and slows down before hitting the limit.' }
      ]
    },
    'webhooks': {
      facts: [
        ['Webhook', 'An HTTP POST the provider sends to a URL the consumer registered, when an event happens'],
        ['Signature', 'HMAC (often SHA-256) over timestamp + raw body with a shared secret, in a header'],
        ['Replay window', 'Reject deliveries whose signed timestamp is too old (for example 5 minutes)'],
        ['At-least-once', 'Retries can deliver an event twice: deduplicate by event id'],
        ['Ordering', 'Not guaranteed: use timestamps or fetch the current state from the API']
      ],
      pitfalls: [
        'Verifying the signature over re-serialised JSON instead of the raw bytes (it never matches).',
        'Doing slow work before replying, causing timeouts and duplicate deliveries.',
        'Comparing signatures with a normal string compare (timing leaks) instead of a constant-time compare.',
        'Putting personal data in events sent to URLs you do not control.'
      ],
      uses: [
        'Payment providers telling shops a payment succeeded.',
        'Git hosting sending push events to CI.',
        'Logistics partners updating order status.'
      ],
      interview: [
        { q: 'How do you make a webhook receiver idempotent?', a: 'Record each processed event id (with a unique constraint) and skip events already seen, answering 2xx. Make the handler’s side effects safe to repeat where possible.' },
        { q: 'Why include a timestamp in the signed content?', a: 'So the receiver can reject old messages. Without it, an attacker who captured one valid delivery could replay it forever.' }
      ]
    },
    'rest-graphql-grpc': {
      facts: [
        ['REST', 'Resources over HTTP; strong caching, simple tooling, best for public and partner APIs'],
        ['GraphQL', 'One endpoint and schema; clients select fields; needs batching, depth and cost limits'],
        ['gRPC', 'Protobuf contracts over HTTP/2; fast, typed, streaming; mostly service-to-service'],
        ['N+1 problem', 'One query for a list, then one per item; fix with batching (DataLoader-style)'],
        ['BFF', 'Backend-for-frontend: a small API shaped for one app, an alternative to GraphQL']
      ],
      pitfalls: [
        'Choosing GraphQL for a simple public CRUD API and losing HTTP caching for nothing.',
        'Exposing gRPC directly to browsers without gRPC-Web or a gateway.',
        'Letting GraphQL clients run unbounded nested queries.',
        'Making “chatty” REST mobile screens that need many dependent round trips.'
      ],
      uses: [
        'REST for partner integrations and webhooks.',
        'GraphQL for product teams with many screens and fast-changing data needs.',
        'gRPC for internal microservices and streaming (prices, stock levels, telemetry).'
      ],
      interview: [
        { q: 'When would you not use GraphQL?', a: 'For simple, cacheable public resources, file downloads, or when you cannot invest in query cost limits, batching and monitoring per field. REST is simpler there.' },
        { q: 'Why is gRPC popular between microservices?', a: 'Compact binary messages, HTTP/2 multiplexing, generated typed clients from a .proto contract, deadlines and streaming. Humans and browsers are not the callers there, so readability matters less.' }
      ]
    }
  });
})();
