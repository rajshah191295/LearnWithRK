/* HTTP & Web Basics track: Real world lessons (level 'pro').
 * debugging with DevTools & curl · a CORS incident after a deploy · a CDN serving stale pages · a web performance budget.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with thw-p- (CSS: realworld.css).
 * Numbers on stage come from the fixed data at the top of each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples; domains use the reserved .example name. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-p-note gray hidden' }); };
  /* paint(a, list): show exactly the listed ids of this lesson, hide every other one */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat(shown).join(' ').split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) { a.hide(off); a.rm(off, 'drawn'); }
      if (on.length) a.show(on);
    };
  };
  var S = [];

  /* ================= 1. Debugging with DevTools & curl ================= */
  /* waterfall: name, type, status, size KB, start ms, duration ms */
  var D_ROWS = [
    ['checkout', 'document', 200, 14, 0, 180],
    ['app.js', 'script', 200, 220, 190, 260],
    ['style.css', 'stylesheet', 200, 38, 190, 120],
    ['hero.webp', 'image', 200, 96, 320, 310],
    ['api/cart', 'fetch', 200, 3, 460, 140],
    ['api/shipping', 'fetch', 200, 2, 610, 2350]
  ];
  var D_SCALE = 3000, D_SLOW = 5;
  /* curl -w phases (ms): DNS, TCP connect, TLS, waiting for the server, download */
  var D_PH = [12, 26, 57, 2215, 40];
  var D_CUM = []; D_PH.reduce(function (s, v) { D_CUM.push(s + v); return s + v; }, 0);
  var D_CARRIER = 2180;
  var D_RUNS = [[200, 2.35], [200, 2.41], [504, 3.00], [200, 2.28], [504, 3.00]];
  var D_AFTER = 180;
  var D_DONE = Math.max.apply(null, D_ROWS.map(function (r) { return r[4] + r[5]; }));
  var D_OTHER = Math.max.apply(null, D_ROWS.filter(function (r, i) { return i !== D_SLOW; }).map(function (r) { return r[5]; }));
  if (D_CUM.join() !== '12,38,95,2310,2350' || D_CUM[4] !== D_ROWS[D_SLOW][5] || D_DONE !== 2960 || D_OTHER !== 310 ||
    D_CUM[2] !== 95 || D_PH[3] !== 2215 || D_CARRIER >= D_PH[3] ||
    D_RUNS.filter(function (r) { return r[0] === 504; }).length !== 2 || D_AFTER !== 180) throw new Error('debug-devtools-curl: data');

  var dRows = ids('thw-p-d-r', D_ROWS.length), dPh = ids('thw-p-d-p', D_PH.length), dRuns = ids('thw-p-d-u', D_RUNS.length);
  var D_ALL = ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-cp', 'thw-p-d-hd', 'thw-p-d-ul', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2', 'thw-p-d-moral']
    .concat(dRows, dPh, dRuns);
  var dPaint = painter(D_ALL);
  var D_PHN = ['DNS', 'TCP', 'TLS', 'Waiting', 'Download'];
  var pc = function (v) { return (100 * v / D_SCALE).toFixed(2) + '%'; };
  var phc = function (v) { return (100 * v / D_CUM[4]).toFixed(2) + '%'; };
  var dNote = function (a, t, html) { tone(a, 'thw-p-d-n', t); a.text('thw-p-d-nt', html); };
  var dRowsTone = function (a, hot) {
    dRows.forEach(function (id, i) {
      tone(a, id, hot && i === D_SLOW ? 'red' : 'gray');
      if (hot && i !== D_SLOW) a.add(id, 'thw-p-dim'); else a.rm(id, 'thw-p-dim');
    });
  };
  var dPhase = function (a, hot, carrier) {
    D_PH.forEach(function (v, i) { tone(a, 'thw-p-d-p' + i, hot && i === 3 ? 'red' : i < 3 ? 'blue' : 'gray'); });
    if (carrier) a.show('thw-p-d-sub'); else a.hide('thw-p-d-sub');
  };

  S.push({
    level: 'pro', id: 'debug-devtools-curl', title: 'Debugging with DevTools & curl', pillar: 'Debugging', file: 'ticket-km1042.sh', lang: 'shell',
    tag: 'Find the slow request in the <b>Network</b> panel, replay it with <b>curl</b>, split its time into phases, and let the <b>headers</b> name the slow hop.',
    code: [
      '# KM-1042 "checkout slow, some errors"',
      '# DevTools > Network > reload > sort',
      '# slow row > Copy > Copy as cURL:',
      '$ U=https://tsubame.example/api/shipping',
      '$ curl "$U?cart=881" \\',
      '    -H \'accept: application/json\' \\',
      '    -H \'cookie: sid=REDACTED\'',
      '# headers only (a HEAD request):',
      '$ curl -sI https://tsubame.example/checkout',
      '< HTTP/2 200',
      '< content-type: text/html; charset=utf-8',
      '# where does the time go?',
      '$ curl -so /dev/null -w @t.txt "$U"',
      'dns 0.012  connect 0.038  tls 0.095',
      'ttfb 2.310  total 2.350',
      '# what did the server say?',
      '$ curl -sv "$U" 2>&1 | grep \'^<\'',
      '< HTTP/2 200',
      '< server-timing: carrier;dur=2180',
      '# repeat it: the "sometimes" part',
      '$ F=\'%{http_code} %{time_total}\\n\'',
      '$ for i in 1 2 3 4 5; do',
      '    curl -so /dev/null -w "$F" "$U"; done',
      '200 2.35  200 2.41  504 3.00',
      '200 2.28  504 3.00',
      '# after the fix (carrier rates cached):',
      'ttfb 0.140  total 0.180'
    ].join('\n'),
    html: svg() +
      I('thw-p-d-tk', 20, 8, '<b>KM-1042</b><span>“Checkout takes ages and sometimes shows an error”</span><i>Tsubame Shop · from support</i>',
        { w: 760, h: 36, cls: 'thw-p-tk amber hidden' }) +
      I('thw-p-d-wh', 20, 52, '<span class="thw-p-c" style="width:112px">name</span><span class="thw-p-c" style="width:84px">type</span>' +
        '<span class="thw-p-c" style="width:46px">status</span><span class="thw-p-c r" style="width:54px">size</span>' +
        '<span class="thw-p-c thw-p-fl">waterfall · 0–3 s</span><span class="thw-p-c r" style="width:70px">time</span>',
        { w: 760, h: 22, cls: 'thw-p-row thw-p-head hidden' }) +
      D_ROWS.map(function (r, i) {
        return I('thw-p-d-r' + i, 20, 78 + i * 28, '<span class="thw-p-c m b" style="width:112px">' + r[0] + '</span>' +
          '<span class="thw-p-c m" style="width:84px">' + r[1] + '</span><span class="thw-p-c m" style="width:46px">' + r[2] + '</span>' +
          '<span class="thw-p-c m r" style="width:54px">' + r[3] + ' KB</span>' +
          '<span class="thw-p-trk thw-p-fl"><i style="left:' + pc(r[4]) + ';width:' + pc(r[5]) + '"></i></span>' +
          '<span class="thw-p-c m b r" style="width:70px">' + comma(r[5]) + ' ms</span>',
          { w: 760, h: 24, cls: 'thw-p-row gray hidden' });
      }).join('') +
      noteBox('thw-p-d-n', 20, 254, 360) +
      I('thw-p-d-cp', 400, 262, '<div class="thw-p-ct">Copy as cURL</div><div class="thw-p-ln">✓ method and URL</div>' +
        '<div class="thw-p-ln">✓ every header the browser sent</div><div class="thw-p-ln thw-p-warn">⚠ the session cookie too</div>',
        { w: 380, cls: 'thw-p-box blue hidden' }) +
      I('thw-p-d-hd', 400, 262, '<div class="thw-p-ct">curl -I · HEAD request</div><div class="thw-p-ln">HTTP/2 <b>200</b></div>' +
        '<div class="thw-p-ln">content-type: text/html</div><div class="thw-p-ln">no body: status and headers only</div>',
        { w: 380, cls: 'thw-p-box gray hidden' }) +
      D_PH.map(function (v, i) {
        var start = i ? D_CUM[i - 1] : 0;
        return I('thw-p-d-p' + i, 400, 258 + i * 28, '<span class="thw-p-c b" style="width:82px">' + D_PHN[i] + '</span>' +
          '<span class="thw-p-trk thw-p-fl"><i style="left:' + phc(start) + ';width:' + phc(v) + '"></i>' +
          (i === 3 ? '<em id="thw-p-d-sub" class="hidden" style="left:' + phc(start) + ';width:' + phc(D_CARRIER) + '"></em>' : '') + '</span>' +
          '<span class="thw-p-c m b r" style="width:76px">' + comma(v) + ' ms</span>',
          { w: 380, h: 24, cls: 'thw-p-row gray hidden' });
      }).join('') +
      D_RUNS.map(function (r, i) {
        return I('thw-p-d-u' + i, 400 + (i % 3) * 128, 262 + Math.floor(i / 3) * 62, '<b>' + r[0] + '</b><span>' + r[1].toFixed(2) + ' s</span>',
          { w: 120, h: 52, cls: 'thw-p-run ' + (r[0] === 200 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('thw-p-d-ul', 656, 324, '<b>LB timeout</b><span>3.00 s</span>', { w: 120, h: 52, cls: 'thw-p-run amber hidden' }) +
      I('thw-p-d-f0', 400, 262, '<span class="thw-p-c b" style="width:70px">before</span><span class="thw-p-trk thw-p-fl"><i style="left:0;width:100%"></i></span>' +
        '<span class="thw-p-c m b r" style="width:80px">2,350 ms</span>', { w: 380, h: 28, cls: 'thw-p-row red hidden' }) +
      I('thw-p-d-f1', 400, 298, '<span class="thw-p-c b" style="width:70px">after</span><span class="thw-p-trk thw-p-fl"><i style="left:0;width:' +
        phc(D_AFTER) + '"></i></span><span class="thw-p-c m b r" style="width:80px">180 ms</span>', { w: 380, h: 28, cls: 'thw-p-row green hidden' }) +
      I('thw-p-d-f2', 400, 338, '50 runs · 0 × 504', { w: 380, cls: 'thw-p-ok hidden' }) +
      moral('thw-p-d-moral', 'Reproduce with curl, split the time, and let the headers name the slow hop'),
    steps: [
      { line: [0, 1], say: 'Support forwards ticket <b>KM-1042</b>: checkout is slow and sometimes fails. Open DevTools, choose <b>Network</b> and reload: every request becomes a row in the <b>waterfall</b>.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh'].concat(dRows));
        dRowsTone(a, false);
      }, wait: 3600 },
      { line: [1], say: 'Sort by time. One row stands out: <b>api/shipping</b> takes 2,350 ms of a 2,960 ms page. Nothing else takes more than 310 ms.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'red', '<b>Suspect:</b> api/shipping · 2,350 ms. The page waits for it before it shows the delivery price.');
      }, wait: 3400 },
      { line: [2, 3, 4, 5, 6], say: '<b>Copy as cURL</b> turns that row into a command with the same method, URL, headers and cookies. Now you can repeat it outside the browser.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-cp'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'amber', 'The copied command carries a <b>live session cookie</b>. Remove it before you paste the command into a ticket or chat.');
      }, wait: 3600 },
      { line: [7, 8, 9, 10], say: '<b>curl -I</b> sends a HEAD request: only the status line and headers come back. It is a quick first check of status, type and caching.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-hd'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'gray', 'The page itself answers <b>200</b> fast. Only the shipping API is slow, so we follow that request.');
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: '<b>curl -w</b> prints timers counted from the start: name lookup done at 12 ms, connected at 38 ms, TLS done at 95 ms, first byte at 2,310 ms.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, false, false);
        dNote(a, 'blue', 'Each phase = this timer minus the one before it. The waterfall on the right draws those differences.');
      }, wait: 3800 },
      { line: [13, 14], say: 'DNS, TCP and TLS together take only <b>95 ms</b>. The request then <b>waits 2,215 ms</b> for the server’s first byte. The network is fine; the server is slow.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, true, false);
        dNote(a, 'red', '<b>Waiting</b> (time to first byte) is 94% of the total. Look inside the server, not at the network.');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: 'Verbose mode shows the response headers. A <b>Server-Timing</b> header names the slow part: 2,180 ms is a live call to the delivery carrier’s rate API.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, true, true);
        dNote(a, 'purple', '<b>server-timing: carrier;dur=2180</b>. The purple part of the waiting bar is the carrier call. Every checkout waits for it.');
      }, wait: 3800 },
      { line: [19, 20, 21, 22, 23, 24], say: 'Run it five times. Two runs return <b>504</b> at exactly 3.00 s: the load balancer gives up after 3 s. One root cause explains both symptoms.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-ul'].concat(dRows, dRuns));
        dRowsTone(a, true);
        dNote(a, 'red', 'When the carrier is slower than usual, the request passes the <b>3 s</b> limit and the user sees an error. Slow and “sometimes fails” are the same bug.');
      }, wait: 3800 },
      { line: [25, 26], say: 'Fix: cache carrier rates for 10 minutes and give the call a 1 s timeout with a flat-rate fallback. The same curl now takes <b>180 ms</b>, with no 504 in 50 runs.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'green', 'Verify with the <b>same command</b> you used to find the bug, then paste the before and after numbers into the ticket.');
      }, wait: 3800 },
      { line: [0], say: 'The method: find the slow row, replay it, split the time, and read the headers. It works the same for any web bug.', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2', 'thw-p-d-moral'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'green', 'Network panel → Copy as cURL → <b>-w</b> timers → <b>-v</b> headers → fix → same command again.');
      }, wait: 3600 }
    ]
  });

  /* ================= 2. Incident: the CORS error after a deploy ================= */
  /* timeline: minutes after 10:00 */
  var C_EV = [[0, '10:00', 'deploy'], [4, '10:04', 'alert'], [12, '10:12', 'console'], [40, '10:40', 'hotfix ✗'], [65, '11:05', 'fix ✓'], [70, '11:10', 'recovered']];
  var C_RATE = 6;                                /* bookings per minute on a normal morning */
  var C_DOWN = C_EV[4][0] - C_EV[0][0];          /* minutes with no bookings */
  var C_LOST = C_RATE * C_DOWN;
  if (C_DOWN !== 65 || C_LOST !== 390 || C_EV[5][0] !== 70) throw new Error('cors-incident: data');
  var cEv = ids('thw-p-c-e', C_EV.length), cH = ids('thw-p-c-h', 9);
  var C_ALL = ['thw-p-c-tl', 'thw-p-c-br', 'thw-p-c-sv', 'thw-p-c-w1', 'thw-p-c-w2', 'thw-p-c-m1', 'thw-p-c-m2', 'thw-p-c-bk', 'thw-p-c-con',
    'thw-p-c-hc', 'thw-p-c-n', 'thw-p-c-moral'].concat(cEv, cH);
  var cPaint = painter(C_ALL);
  var cTime = function (a, k) {
    cEv.forEach(function (id, i) { if (i <= k) a.show(id); else a.hide(id); if (i === k) a.add(id, 'thw-p-now'); else a.rm(id, 'thw-p-now'); });
  };
  var cNote = function (a, t, html) { tone(a, 'thw-p-c-n', t); a.text('thw-p-c-nt', html); };
  var cHead = function (a, t, title, on) {
    tone(a, 'thw-p-c-hc', t);
    a.text('thw-p-c-hct', title);
    cH.forEach(function (id, i) { if (on.indexOf(i) >= 0) a.show(id); else a.hide(id); });
  };
  var cMsg = function (a, m2, t2) { a.text('thw-p-c-m1', 'OPTIONS /bookings + origin'); a.text('thw-p-c-m2', m2); tone(a, 'thw-p-c-m2', t2); };
  var cBook = function (a, n, t) { a.text('thw-p-c-bkv', String(n)); tone(a, 'thw-p-c-bk', t); };
  var C_BASE = ['thw-p-c-tl', 'thw-p-c-br', 'thw-p-c-sv', 'thw-p-c-bk'];
  var C_PRE = ['thw-p-c-w1', 'thw-p-c-w2', 'thw-p-c-m1', 'thw-p-c-m2'];
  var C_HL = [
    'HTTP/2 <b>401</b> · from the auth layer',
    'no access-control-allow-origin',
    'allow-origin: <b>*</b>',
    'allow-credentials: true',
    'HTTP/2 <b>204</b> · OPTIONS skips auth',
    'allow-origin: https://app.hoshi.example',
    'allow-credentials: true',
    'allow-methods: GET, POST · allow-headers: content-type',
    'max-age: 600 · vary: Origin'
  ];

  S.push({
    level: 'pro', id: 'cors-incident', title: 'Incident: The CORS Error After a Deploy', pillar: 'Incident', file: 'inc-0312-cors.sh', lang: 'shell',
    tag: 'A new API host turns every booking into a <b>cross-origin</b> request. The <b>preflight</b> hits the auth layer, a <b>wildcard</b> hotfix fails, and an exact allowlist fixes it.',
    code: [
      '# 10:00 deploy: API gets its own host',
      '#   before: app.hoshi.example/api/...',
      '#   after:  api.hoshi.example/...',
      '# 10:12 console: "blocked by CORS policy:',
      '#   Response to preflight request doesn\'t',
      '#   pass access control check"',
      '# the preflight the browser sends first:',
      '> OPTIONS /bookings HTTP/2',
      '> origin: https://app.hoshi.example',
      '> access-control-request-method: POST',
      '> access-control-request-headers: content-type',
      '# replay: curl -si -X OPTIONS + same -H',
      '< HTTP/2 401',
      '# 10:40 hotfix attempt:',
      '< access-control-allow-origin: *',
      '< access-control-allow-credentials: true',
      '# 11:05 fix: OPTIONS skips auth',
      '< HTTP/2 204',
      '< access-control-allow-origin: https://app.hoshi.example',
      '< access-control-allow-credentials: true',
      '< access-control-allow-methods: GET, POST',
      '< access-control-allow-headers: content-type',
      '< access-control-max-age: 600',
      '< vary: Origin',
      '# the POST itself: 201 + the same allow-*'
    ].join('\n'),
    html: svg(
      wire('thw-p-c-w1', 'M 244 116 L 554 116', { cls: 'thw-p-wire' }) +
      wire('thw-p-c-w2', 'M 554 176 L 244 176', { cls: 'thw-p-wire' })) +
      I('thw-p-c-tl', 20, 8, C_EV.map(function (e, i) {
        return '<span id="thw-p-c-e' + i + '" class="thw-p-ev hidden"><b>' + e[1] + '</b><i>' + e[2] + '</i></span>';
      }).join(''), { w: 760, h: 40, cls: 'thw-p-tl hidden' }) +
      I('thw-p-c-br', 20, 60, '<div class="hd">Browser</div><div class="thw-p-ln">app.hoshi.example</div>' +
        '<div class="thw-p-ln">fetch POST /bookings</div><div class="thw-p-ln">JSON + session cookie</div>', { w: 220, h: 140, cls: 'card blue hidden' }) +
      I('thw-p-c-sv', 560, 60, '<div class="hd">API</div><div class="thw-p-ln">api.hoshi.example</div>' +
        '<div class="thw-p-ln">1. auth (needs cookie)</div><div class="thw-p-ln">2. CORS · 3. app</div>', { w: 220, h: 140, cls: 'card purple hidden' }) +
      I('thw-p-c-m1', 262, 84, 'OPTIONS /bookings + origin', { w: 276, cls: 'thw-p-msg blue hidden' }) +
      I('thw-p-c-m2', 262, 184, '401', { w: 276, cls: 'thw-p-msg red hidden' }) +
      I('thw-p-c-bk', 300, 132, 'bookings / min <b id="thw-p-c-bkv">6</b>', { w: 200, cls: 'thw-p-msg green hidden' }) +
      I('thw-p-c-con', 20, 210, '<b>✖</b> Access to fetch at \'https://api.hoshi.example/bookings\' from origin \'https://app.hoshi.example\' has been blocked by CORS policy: <span id="thw-p-c-cont">Response to preflight request doesn\'t pass access control check</span>',
        { w: 390, cls: 'thw-p-con hidden' }) +
      noteBox('thw-p-c-n', 20, 330, 390) +
      I('thw-p-c-hc', 430, 214, '<div class="thw-p-ct" id="thw-p-c-hct">preflight response</div>' + C_HL.map(function (h, i) {
        return '<div id="thw-p-c-h' + i + '" class="thw-p-ln hidden">' + h + '</div>';
      }).join(''), { w: 350, cls: 'thw-p-box gray hidden' }) +
      moral('thw-p-c-moral', 'Test the preflight, allowlist exact origins, and alert on business numbers'),
    steps: [
      { line: [0, 1, 2], say: '10:00, Hoshi Travel. A deploy moves the API from <b>app.hoshi.example/api</b> to its own host, <b>api.hoshi.example</b>. A different host is a different <b>origin</b>, so the browser now applies CORS.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n'));
        cTime(a, 0);
        cBook(a, C_RATE, 'green');
        cNote(a, 'gray', 'Before the deploy the page and the API shared one origin, so CORS never came up.');
      }, wait: 3800 },
      { line: [0], say: '10:04: the booking rate drops from 6 per minute to <b>0</b>. The API health check is still green, and the page loads, but every “Book now” click fails.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n'));
        cTime(a, 1);
        cBook(a, 0, 'red');
        cNote(a, 'red', 'Health checks call the API directly, without a browser. They cannot see a CORS failure.');
      }, wait: 3600 },
      { line: [3, 4, 5], say: '10:12: an engineer opens the browser console and finds the real error. The <b>preflight</b> request failed, so the browser never sent the booking.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con'));
        cTime(a, 2);
        cBook(a, 0, 'red');
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'amber', 'The Network panel shows the OPTIONS row in red. The POST row never appears.');
      }, wait: 3600 },
      { line: [6, 7, 8, 9, 10], say: 'Why a preflight? A cross-origin POST with <b>Content-Type: application/json</b> is not a “simple” request. The browser first asks with <b>OPTIONS</b>: may this origin send this method and these headers?', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-w1', 'thw-p-c-m1'));
        a.draw('thw-p-c-w1');
        a.text('thw-p-c-m1', 'OPTIONS /bookings + origin');
        cTime(a, 2);
        cBook(a, 0, 'red');
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'blue', 'Plain form posts are “simple” and skip the preflight; a JSON body or a custom header triggers one.');
      }, wait: 4000 },
      { line: [11, 12], say: 'Replay the preflight with curl: <b>401</b>. A browser never sends cookies on a preflight, so the auth layer, which runs first, rejects it before any CORS header is added.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 2);
        cBook(a, 0, 'red');
        cMsg(a, '401 · no allow-origin', 'red');
        cHead(a, 'red', 'preflight response', [0, 1]);
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'amber', '“It works in curl and Postman” proves nothing here: only <b>browsers</b> enforce CORS.');
      }, wait: 4000 },
      { line: [13, 14, 15], say: '10:40, hotfix: allow-origin <b>*</b> with allow-credentials true. Still blocked: a request that carries cookies may not use the wildcard.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 3);
        cBook(a, 0, 'red');
        cMsg(a, 'allow-origin: * · rejected', 'red');
        cHead(a, 'red', 'preflight response', [2, 3]);
        a.text('thw-p-c-cont', 'The value of the \'Access-Control-Allow-Origin\' header must not be the wildcard \'*\' when the request\'s credentials mode is \'include\'');
        cNote(a, 'red', 'Rushed fixes under pressure often widen access without fixing the bug. This one did both.');
      }, wait: 4000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23], say: '11:05, the real fix: OPTIONS skips auth and returns <b>204</b>. The server echoes the origin only if it is on an <b>allowlist</b>, and adds Vary: Origin so caches keep one answer per origin.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 4);
        cBook(a, 0, 'amber');
        cMsg(a, '204 · allowed', 'green');
        cHead(a, 'green', 'preflight response', [4, 5, 6, 7, 8]);
        cNote(a, 'green', 'max-age: 600 lets the browser reuse this answer for 10 minutes, so it does not preflight every call.');
      }, wait: 4200 },
      { line: [24], say: 'Now the real POST goes out with the cookie and returns <b>201</b>. Its response needs allow-origin and allow-credentials too. By 11:10 bookings are back to 6 per minute.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        cMsg(a, '201 Created + allow-origin', 'green');
        a.text('thw-p-c-m1', 'POST /bookings + cookie');
        cHead(a, 'green', 'POST response', [5, 6, 8]);
        cNote(a, 'green', 'Allowed headers on the preflight alone are not enough: the actual response is checked again.');
      }, wait: 4000 },
      { line: [0, 11], say: 'Impact: 65 minutes with no bookings, about <b>390</b> lost at the usual rate. The postmortem is blameless and adds checks that a browser-only bug would have tripped.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc'));
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        a.text('thw-p-c-m1', 'POST /bookings + cookie');
        cHead(a, 'blue', 'postmortem actions', []);
        a.text('thw-p-c-hct', 'postmortem actions<div class="thw-p-ln">1. preflight curl test in CI and smoke tests</div><div class="thw-p-ln">2. staging uses the same host split</div><div class="thw-p-ln">3. alert on bookings per minute</div><div class="thw-p-ln">4. origin allowlist in config, reviewed</div>');
        cNote(a, 'blue', '6 bookings a minute × 65 minutes = <b>390</b> bookings. Alerts on business numbers catch what health checks miss.');
      }, wait: 4000 },
      { line: [9, 10, 18], say: 'CORS is the browser protecting users. Plan for the preflight whenever the page and the API live on different origins.', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', 'thw-p-c-moral'));
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        cHead(a, 'green', 'preflight response', [4, 5, 6, 7, 8]);
        cNote(a, 'green', 'Exact origins, OPTIONS before auth, the same allow-* on the real response.');
      }, wait: 3600 }
    ]
  });

  /* ================= 3. Incident: the CDN serving stale pages ================= */
  var S_MAXAGE = 86400;                   /* seconds: the HTML rule set by mistake */
  var S_AGE = 5400;                       /* Age header seen at 18:30 */
  var S_FIX = 30, S_CHECK = 90, S_PURGE = 130;   /* minutes after 17:00 */
  var S_RATE = 1.6;                       /* orders per minute on the sale page */
  var S_WRONG = Math.round(S_RATE * S_PURGE);
  var S_LEFT = S_MAXAGE - S_AGE;          /* freshness left for a browser that fetched at 18:30 */
  if (S_AGE !== S_CHECK * 60 || S_WRONG !== 208 || S_LEFT !== 81000 || (S_LEFT + S_AGE) / 3600 !== 24 ||
    S_PURGE - S_FIX !== 100) throw new Error('stale-cache-incident: data');
  var S_EV = [['17:00', 'sale page live (typo)'], ['17:30', 'origin fixed'], ['18:30', 'curl -I'], ['19:10', 'CDN purge'], ['17:00 +1d', 'last browser copy expires']];
  var sEv = ids('thw-p-s-e', S_EV.length), sH = ids('thw-p-s-h', 10);
  var S_ALL = ['thw-p-s-tl', 'thw-p-s-o', 'thw-p-s-c', 'thw-p-s-b', 'thw-p-s-w1', 'thw-p-s-w2', 'thw-p-s-or', 'thw-p-s-hc', 'thw-p-s-n', 'thw-p-s-moral']
    .concat(sEv, sH);
  var sPaint = painter(S_ALL);
  var S_HL = [
    'cache-control: public, max-age=86400',
    'age: <b>5400</b> (90 min)',
    'x-cache: HIT',
    'cache-control: max-age=0, s-maxage=60',
    'etag: "b7c2" → browser asks if-none-match',
    'HTTP/2 <b>304</b> Not Modified · no body',
    'GET /assets/app.3f9c2b.js',
    'cache-control: max-age=31536000, immutable',
    'key = host + path + ?lang= + Vary',
    'logged-in HTML: private, never shared'
  ];
  var sTime = function (a, k) {
    sEv.forEach(function (id, i) { if (i <= k) a.show(id); else a.hide(id); if (i === k) a.add(id, 'thw-p-now'); else a.rm(id, 'thw-p-now'); });
  };
  var sBox = function (a, o, c, b) {
    [['o', o], ['c', c], ['b', b]].forEach(function (p) {
      var ok = p[1] === 1980;
      a.text('thw-p-s-' + p[0] + 'v', '¥' + comma(p[1]));
      tone(a, 'thw-p-s-' + p[0], ok ? 'green' : 'red');
    });
  };
  var sHead = function (a, t, title, on) {
    tone(a, 'thw-p-s-hc', t);
    a.text('thw-p-s-hct', title);
    sH.forEach(function (id, i) { if (on.indexOf(i) >= 0) a.show(id); else a.hide(id); });
  };
  var sNote = function (a, t, html) { tone(a, 'thw-p-s-n', t); a.text('thw-p-s-nt', html); };
  var sOrders = function (a, n, t) { a.text('thw-p-s-orv', String(n)); tone(a, 'thw-p-s-or', t); };
  var S_BASE = ['thw-p-s-tl', 'thw-p-s-o', 'thw-p-s-c', 'thw-p-s-b', 'thw-p-s-w1', 'thw-p-s-w2', 'thw-p-s-or', 'thw-p-s-n'];
  var sBoxHtml = function (k, head, sub) {
    return '<div class="hd">' + head + '</div><div class="thw-p-price" id="thw-p-s-' + k + 'v">¥980</div><div class="thw-p-ln">' + sub + '</div>';
  };

  S.push({
    level: 'pro', id: 'stale-cache-incident', title: 'Incident: The CDN Serving Stale Pages', pillar: 'Incident', file: 'inc-0419-stale.sh', lang: 'shell',
    tag: 'A one-day <b>max-age</b> on HTML keeps a wrong price live after the fix. Read <b>Age</b>, purge the edge, and split the rules: short, revalidated HTML and <b>fingerprinted</b> assets cached for a year.',
    code: [
      '# 17:00 sale page goes live (typo: ¥980)',
      '# 17:30 fixed at origin, users still',
      '#       see ¥980. Why?',
      '$ curl -sI https://midori.example/sale',
      '< HTTP/2 200',
      '< cache-control: public, max-age=86400',
      '< age: 5400',
      '< x-cache: HIT',
      '# bypass the CDN: ask the origin',
      '$ curl -s "$ORIGIN/sale" | grep price',
      '<p class="price">¥1,980</p>',
      '# 19:10 purge the edge (CDN API)',
      '$ curl -X POST "$CDN_API/purge" \\',
      '    -d \'{"paths": ["/sale"]}\'',
      '# new rule for HTML',
      '< cache-control: max-age=0, s-maxage=60',
      '< etag: "b7c2"',
      '# browser revalidates: cheap if unchanged',
      '> if-none-match: "b7c2"',
      '< HTTP/2 304',
      '# assets: new name per build, keep 1 year',
      '# GET /assets/app.3f9c2b.js',
      '< cache-control: max-age=31536000, immutable',
      '# cache key: host + path + query + Vary'
    ].join('\n'),
    html: svg(
      wire('thw-p-s-w1', 'M 252 124 L 282 124', { cls: 'thw-p-wire' }) +
      wire('thw-p-s-w2', 'M 518 124 L 548 124', { cls: 'thw-p-wire' })) +
      I('thw-p-s-tl', 20, 8, S_EV.map(function (e, i) {
        return '<span id="thw-p-s-e' + i + '" class="thw-p-ev hidden"><b>' + e[0] + '</b><i>' + e[1] + '</i></span>';
      }).join(''), { w: 760, h: 40, cls: 'thw-p-tl hidden' }) +
      I('thw-p-s-o', 20, 62, sBoxHtml('o', 'Origin', 'Midori Books server'), { w: 230, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-c', 286, 62, sBoxHtml('c', 'CDN edge', 'copy from 17:00'), { w: 230, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-b', 552, 62, sBoxHtml('b', 'Browser', 'copy from the edge'), { w: 228, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-or', 286, 188, 'orders at ¥980: <b id="thw-p-s-orv">0</b>', { w: 230, cls: 'thw-p-msg red hidden' }) +
      I('thw-p-s-hc', 20, 226, '<div class="thw-p-ct" id="thw-p-s-hct">response headers</div>' + S_HL.map(function (h, i) {
        return '<div id="thw-p-s-h' + i + '" class="thw-p-ln hidden">' + h + '</div>';
      }).join(''), { w: 380, cls: 'thw-p-box gray hidden' }) +
      noteBox('thw-p-s-n', 420, 226, 360) +
      moral('thw-p-s-moral', 'Short, revalidated HTML · long-lived fingerprinted assets · purge on publish'),
    steps: [
      { line: [0], say: '17:00, Midori Books. The year-end sale page goes live with a typo: <b>¥980</b> instead of ¥1,980. The CDN edge and the browsers take a copy.', run: function (a) {
        sPaint(a, S_BASE);
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 0);
        sBox(a, 980, 980, 980);
        sOrders(a, 0, 'red');
        sNote(a, 'gray', 'Each layer can keep its own copy: the origin server, the CDN edge near the user, and the browser.');
      }, wait: 3600 },
      { line: [1, 2], say: '17:30: the price is fixed at the <b>origin</b>. But customers still see ¥980, and orders at the wrong price keep coming in.', run: function (a) {
        sPaint(a, S_BASE);
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 1);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_FIX), 'red');
        sNote(a, 'red', 'Fixing the source is not enough when copies of the old page are still <b>fresh</b> somewhere else.');
      }, wait: 3600 },
      { line: [3, 4, 5, 6, 7], say: '18:30: curl -I shows the cause. <b>max-age=86400</b> lets every cache keep the page for a day, <b>Age: 5400</b> says this copy is 90 minutes old, and x-cache: HIT says the edge served it.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 2);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_CHECK), 'red');
        sHead(a, 'red', 'response headers · 18:30', [0, 1, 2]);
        sNote(a, 'red', 'Root cause: last month a “speed-up” ticket set a one-day cache on <b>every</b> response, HTML included.');
      }, wait: 4000 },
      { line: [8, 9, 10], say: 'Bypass the CDN and ask the origin directly: it answers <b>¥1,980</b>. The code is right; the problem is only the cached copies.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 2);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_CHECK), 'red');
        sHead(a, 'red', 'response headers · 18:30', [0, 1, 2]);
        a.flash('thw-p-s-o');
        sNote(a, 'amber', 'Compare the origin with the edge before you change code. Here they disagree, so it is a cache bug.');
      }, wait: 3600 },
      { line: [11, 12, 13], say: '19:10: purge /sale at the CDN. The edge now fetches ¥1,980. Browsers keep their ¥980 copy: a purge cannot reach them. By now <b>208</b> orders were placed at ¥980.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 3);
        sBox(a, 1980, 1980, 980);
        sOrders(a, S_WRONG, 'amber');
        sHead(a, 'red', 'response headers · 18:30', [0, 1, 2]);
        sNote(a, 'amber', 'A browser that fetched at 18:30 got Age 5400, so it may reuse its copy for 86,400 − 5,400 s = <b>22.5 h</b>: until 17:00 tomorrow.');
      }, wait: 4200 },
      { line: [4, 6], say: 'That is the meaning of <b>Age</b>: browsers subtract it from max-age. Every browser copy expires 24 hours after the edge fetched the page, at <b>17:00 the next day</b>.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 980);
        sOrders(a, S_WRONG, 'amber');
        sHead(a, 'red', 'response headers · 18:30', [0, 1, 2]);
        sNote(a, 'blue', 'Support tells customers to reload; a normal reload revalidates. Midori decides to honour the 208 orders.');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'New rule for HTML: <b>max-age=0, s-maxage=60</b> with an ETag. The edge may keep the page for 60 s; browsers check every time and get a tiny <b>304</b> when nothing changed.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', 'new rule · HTML', [3, 4, 5]);
        sNote(a, 'green', 'Worst case after a fix: 60 s of old HTML, not 24 h. The 304 keeps revalidation cheap.');
      }, wait: 4000 },
      { line: [20, 21, 22], say: 'Assets keep the long cache, but safely: each build puts a content hash in the file name. A new build means a new URL, so an old copy can never be served for it.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', 'new rule · JS, CSS, images', [6, 7]);
        sNote(a, 'green', '<b>immutable</b> tells the browser not to revalidate this URL at all. Only fingerprinted files may use it.');
      }, wait: 3800 },
      { line: [23], say: 'While you are here, check the <b>cache key</b>. If the edge ignores ?lang=, Japanese and English visitors share one copy. Pages for logged-in users must be <b>private</b>.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'amber', 'cache key', [8, 9]);
        sNote(a, 'amber', 'A wrong key is worse than stale data: one user’s page can be served to another user.');
      }, wait: 3800 },
      { line: [15, 22], say: 'Postmortem actions: the CMS purges a page when it is published, and an alert fires if HTML is served with an Age above 120 s.', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc', 'thw-p-s-moral'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', 'new rules', [3, 4, 7]);
        sNote(a, 'green', 'Cache rules are part of the release: review them like code, per type of content.');
      }, wait: 3600 }
    ]
  });

  /* ================= 4. A web performance budget ================= */
  /* name, budget, before, after (compressed KB transferred, mobile) */
  var B_RES = [['JavaScript', 300, 610, 280], ['Images', 500, 1240, 420], ['CSS', 60, 72, 55], ['Fonts', 100, 180, 90]];
  var B_TOTAL = [1000, 0, 0], B_REQ = [60, 96, 52];
  B_RES.forEach(function (r) { B_TOTAL[1] += r[2]; B_TOTAL[2] += r[3]; });
  /* metric, good threshold, before, after, unit */
  var B_MET = [['LCP', 2.5, 4.1, 2.2, ' s'], ['INP', 200, 320, 160, ' ms'], ['CLS', 0.1, 0.18, 0.05, '']];
  var B_PR = 360;                            /* JS after a later pull request adds a chat widget */
  if (B_TOTAL[1] !== 2102 || B_TOTAL[2] !== 845 || B_TOTAL[2] > B_TOTAL[0] || B_REQ[2] > B_REQ[0] ||
    B_MET.some(function (m) { return !(m[2] > m[1] && m[3] <= m[1]); }) || !(B_PR > B_RES[0][1]) ||
    B_RES.some(function (r) { return !(r[2] > r[1] && r[3] <= r[1]); })) throw new Error('perf-budget: data');
  var B_ROWS = B_RES.map(function (r) { return [r[0], r[1], r[2], r[3], ' KB']; })
    .concat([['Total', B_TOTAL[0], B_TOTAL[1], B_TOTAL[2], ' KB'], ['Requests', B_REQ[0], B_REQ[1], B_REQ[2], '']]);
  var bRows = ids('thw-p-b-r', B_ROWS.length), bMet = ids('thw-p-b-m', B_MET.length);
  var B_ALL = ['thw-p-b-lb', 'thw-p-b-n', 'thw-p-b-moral'].concat(bRows, bMet);
  var bPaint = painter(B_ALL);
  var bNote = function (a, t, html) { tone(a, 'thw-p-b-n', t); a.text('thw-p-b-nt', html); };
  /* bars: the budget line sits at 40% of every track, so 2.5 x the budget fills it */
  var bPct = function (v, budget) { return Math.min(100, 40 * v / budget).toFixed(1) + '%'; };
  /* state: array of 'b' | 'a' | '' per row (before / after / empty) */
  var bBars = function (a, st) {
    B_ROWS.forEach(function (r, i) {
      var s = st[i], v = s === 'b' ? r[2] : s === 'a' ? r[3] : 0;
      a.css('thw-p-b-r' + i + 'f', 'width', s ? bPct(v, r[1]) : '0%');
      a.text('thw-p-b-r' + i + 'v', s ? comma(v) + ' / ' + comma(r[1]) : '– / ' + comma(r[1]));
      tone(a, 'thw-p-b-r' + i, !s ? 'gray' : v > r[1] ? 'red' : 'green');
    });
  };
  var bFmt = function (m, v) { return (m[0] === 'CLS' ? v.toFixed(2) : String(v)) + m[4]; };
  var bMets = function (a, s) {
    B_MET.forEach(function (m, i) {
      var v = s === 'b' ? m[2] : s === 'a' ? m[3] : null;
      a.text('thw-p-b-m' + i + 'v', v === null ? '–' : bFmt(m, v));
      tone(a, 'thw-p-b-m' + i, v === null ? 'gray' : v > m[1] ? 'red' : 'green');
    });
  };
  var B_ST = { none: ['', '', '', '', '', ''], before: ['b', 'b', 'b', 'b', 'b', 'b'],
    img: ['b', 'a', 'b', 'b', 'b', 'b'], js: ['a', 'a', 'b', 'b', 'b', 'b'], all: ['a', 'a', 'a', 'a', 'a', 'a'] };

  S.push({
    level: 'pro', id: 'perf-budget', title: 'A Web Performance Budget', pillar: 'Performance', file: 'budget-hanabi.sh', lang: 'shell',
    tag: 'Agree on limits before you build: <b>bytes</b> per type, <b>requests</b>, and the <b>Core Web Vitals</b>. Measure, fix the biggest offender first, and let CI block a change that breaks the budget.',
    code: [
      '# Hanabi Gifts: 78% of visits on phones',
      '# budget (compressed KB, mobile)',
      '#   js 300  img 500  css 60  font 100',
      '#   total 1000  requests 60',
      '# Core Web Vitals, "good" at p75:',
      '#   LCP 2.5 s  INP 200 ms  CLS 0.1',
      '# bytes over the wire for one file:',
      '$ curl -so /dev/null --compressed \\',
      '    -w \'%{size_download}\\n\' "$U/app.js"',
      '# whole page: DevTools > Network,',
      '#   filter by type, read "transferred"',
      '# before: js 610 img 1240 css 72 font 180',
      '#   total 2102 KB, 96 requests',
      '#   LCP 4.1 s  INP 320 ms  CLS 0.18',
      '# fixes',
      '#   img: AVIF/WebP, srcset, loading=lazy',
      '#   js: drop unused libs, split checkout',
      '#   font: subset the Japanese web font',
      '#   LCP: preload hero, fetchpriority=high',
      '#   CLS: width and height on every <img>',
      '# CI: fail the build on a broken budget',
      '$ js=$(cat dist/*.js.gz | wc -c)',
      '$ js=$((js / 1024))',
      '$ [ "$js" -le 300 ] || {',
      '    echo "JS $js KB > 300"; exit 1; }',
      'JS 360 KB > 300    # chat widget PR'
    ].join('\n'),
    html:
      I('thw-p-b-lb', 20, 8, 'Hanabi Gifts · mobile · <b>example figures</b> · line = budget', { cls: 'label hidden' }) +
      B_ROWS.map(function (r, i) {
        return I('thw-p-b-r' + i, 20, 36 + i * 44, '<span class="thw-p-c b" style="width:92px">' + r[0] + '</span>' +
          '<span class="thw-p-trk thw-p-fl thw-p-bud"><i id="thw-p-b-r' + i + 'f" style="left:0;width:0"></i><u></u></span>' +
          '<span class="thw-p-c m b r" id="thw-p-b-r' + i + 'v" style="width:120px">–</span>',
          { w: 470, h: 36, cls: 'thw-p-row gray hidden' });
      }).join('') +
      B_MET.map(function (m, i) {
        return I('thw-p-b-m' + i, 510, 36 + i * 88, '<div class="thw-p-mh"><b>' + m[0] + '</b><span id="thw-p-b-m' + i + 'v">–</span></div>' +
          '<div class="thw-p-ln">good ≤ ' + m[1] + m[4] + '</div>', { w: 270, h: 78, cls: 'thw-p-box gray hidden' });
      }).join('') +
      noteBox('thw-p-b-n', 20, 306, 760) +
      moral('thw-p-b-moral', 'A budget turns “make it fast” into numbers a build can check'),
    steps: [
      { line: [0], say: 'Hanabi Gifts, a gift shop in Japan: <b>78%</b> of visits come from phones, often on busy mobile networks. Mobile shoppers buy less, and the pages feel slow.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'gray', '“Make it faster” is not a goal anyone can check. The team agrees on <b>numbers</b> first.');
      }, wait: 3600 },
      { line: [1, 2, 3], say: 'First the budget for <b>weight</b>: kilobytes per type of file, a total, and a request count. The line on each bar is the limit.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'blue', 'Count <b>compressed</b> bytes over the wire, the way a phone downloads them.');
      }, wait: 3600 },
      { line: [4, 5], say: 'Then the user-facing timings, the <b>Core Web Vitals</b>: LCP for loading, INP for response to taps, CLS for layout jumps. “Good” is judged at the 75th percentile of real visits.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'blue', 'Lab tools give quick, repeatable numbers; field data from real phones decides whether you meet the goal.');
      }, wait: 4000 },
      { line: [6, 7, 8, 9, 10, 11, 12], say: 'Measure the current page. Every weight is over budget: <b>2,102 KB</b> in 96 requests, more than twice the 1,000 KB limit.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.before); bMets(a, '');
        bNote(a, 'red', 'Images alone are <b>1,240 KB</b>: the biggest bar, so the first place to look.');
      }, wait: 3800 },
      { line: [13], say: 'The vitals are red too: <b>LCP 4.1 s</b>, INP 320 ms, CLS 0.18. The big hero image loads late, heavy JavaScript blocks taps, and banners push the page down.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.before); bMets(a, 'b');
        bNote(a, 'red', 'Weight and timings are linked: fewer bytes usually means a faster LCP on a slow network.');
      }, wait: 3800 },
      { line: [15], say: 'Images first: modern formats, <b>srcset</b> so a phone gets a phone-sized file, and lazy loading below the fold. 1,240 KB becomes <b>420 KB</b>.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.img); bMets(a, 'b');
        bNote(a, 'amber', 'The hero photo was 2,400 px wide for a 390 px screen. The biggest win is often the simplest.');
      }, wait: 3800 },
      { line: [16, 17], say: 'JavaScript: remove an unused carousel library and two old tags, and load checkout code only on checkout. <b>610 → 280 KB</b>. Subsetting the Japanese font halves it to 90 KB.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'b');
        bNote(a, 'amber', 'A full Japanese font holds thousands of characters. A subset keeps only the ones the site uses.');
      }, wait: 4000 },
      { line: [18, 19], say: 'Preload the hero image with fetchpriority=high and give every image a width and height. <b>LCP 2.2 s, INP 160 ms, CLS 0.05</b>: all within “good”.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        bNote(a, 'green', 'Total <b>845 KB</b> in 52 requests: inside the budget, with room for the next feature.');
      }, wait: 3800 },
      { line: [20, 21, 22, 23, 24, 25], say: 'Two weeks later a pull request adds a chat widget: JavaScript grows to <b>360 KB</b>. The CI check fails the build before it reaches users.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        a.css('thw-p-b-r0f', 'width', bPct(B_PR, B_RES[0][1]));
        a.text('thw-p-b-r0v', '360 / 300');
        tone(a, 'thw-p-b-r0', 'red');
        bNote(a, 'red', 'Now the team must choose: load the widget only after a tap, or cut something else. The budget forces the trade-off.');
      }, wait: 4000 },
      { line: [1, 4, 20], say: 'A budget is a team agreement: limits per type, real-user vitals, and an automatic check on every change.', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n', 'thw-p-b-moral'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        bNote(a, 'green', 'Review the budget every quarter, and track the field vitals on a dashboard.');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'debug-devtools-curl': {
      facts: [
        ['Copy as cURL', 'DevTools turns any request into a curl command with the same method, URL, headers and cookies'],
        ['curl -I', 'Sends a HEAD request and prints only the status line and headers'],
        ['curl -w timers', 'time_namelookup, time_connect, time_appconnect (TLS), time_starttransfer (first byte), time_total; all counted from the start'],
        ['TTFB', 'Time to first byte: long waiting after the connection is ready points at the server'],
        ['Server-Timing', 'A response header in which the server reports its own phases, e.g. db;dur=12'],
        ['504 Gateway Timeout', 'A proxy or load balancer stopped waiting for the server behind it']
      ],
      pitfalls: [
        'Pasting a copied curl command with a live cookie or token into a ticket or chat.',
        'Blaming “the network” before splitting the time: here the network part was only 95 ms.',
        'Testing once. Intermittent errors only show when you repeat the request.',
        'Measuring with a warm cache or a fast office network and calling the bug fixed.'
      ],
      uses: [
        'Turning a vague user report into one reproducible command that the whole team can run.',
        'Before-and-after numbers in an incident ticket or a pull request.',
        'Quick checks of status, redirects and cache headers from a CI job or a server.'
      ],
      interview: [
        { q: 'A page is slow. How do you find out whether the network or the server is the problem?', a: 'Replay the slow request with curl -w and split the time: DNS, connect and TLS are the network; the wait until the first byte is the server. Then read the response headers, such as Server-Timing, to see inside the server.' },
        { q: 'Why can one root cause produce both “slow” and “sometimes an error”?', a: 'A slow dependency makes most requests slow; when it is slower than a timeout somewhere in the chain, such as a 3 s load balancer limit, the proxy gives up and returns 504.' }
      ]
    },
    'cors-incident': {
      facts: [
        ['Origin', 'Scheme + host + port. app.hoshi.example and api.hoshi.example are different origins'],
        ['Preflight', 'An OPTIONS request the browser sends first for non-simple requests, e.g. a JSON body or custom headers'],
        ['Credentials', 'Cookies or HTTP auth sent with credentials: \'include\'; preflights never carry them'],
        ['Wildcard rule', 'With credentials, Access-Control-Allow-Origin must be the exact origin, never *'],
        ['Vary: Origin', 'Tells caches that the answer depends on the Origin header'],
        ['Access-Control-Max-Age', 'How long the browser may reuse a preflight answer']
      ],
      pitfalls: [
        'Putting auth in front of CORS so that OPTIONS gets 401.',
        'Answering “it works in curl”: CORS is enforced only by browsers.',
        'Echoing any Origin back without an allowlist, which lets every site read user data with the user’s cookies.',
        'Adding CORS headers to the preflight but not to the real response.'
      ],
      uses: [
        'Splitting a front end and an API onto different hosts or a CDN.',
        'Smoke tests that send a real preflight with curl -X OPTIONS after every deploy.',
        'Postmortems that add business alerts, such as bookings per minute, next to health checks.'
      ],
      interview: [
        { q: 'Why does a CORS error not appear in server logs as an error?', a: 'The server may answer normally or answer the preflight with 401; the browser decides to block the response. Only the browser console shows the CORS message, so health checks and curl stay green.' },
        { q: 'How do you allow a credentialed cross-origin call safely?', a: 'Check the request Origin against an allowlist, echo that exact origin in Access-Control-Allow-Origin, set Access-Control-Allow-Credentials: true and Vary: Origin, answer OPTIONS before auth, and send the same headers on the real response.' }
      ]
    },
    'stale-cache-incident': {
      facts: [
        ['max-age', 'Seconds a response stays fresh in any cache, browser or shared'],
        ['s-maxage', 'Overrides max-age for shared caches such as a CDN'],
        ['Age', 'Seconds since a shared cache got the response; browsers subtract it from max-age'],
        ['ETag / 304', 'A version tag; If-None-Match lets the server answer 304 Not Modified with no body'],
        ['immutable', 'The response never changes at this URL, so the browser need not revalidate'],
        ['Purge', 'Removes copies from the CDN edge; it cannot reach browser caches']
      ],
      pitfalls: [
        'One cache rule for everything: long max-age on HTML as well as on assets.',
        'Believing a CDN purge fixes what users see; browser copies stay until they expire.',
        'Long caching on file names without a content hash (app.js), so users mix old and new files.',
        'A cache key that ignores language, device or login, which serves one user’s page to another.'
      ],
      uses: [
        'Cache policy by content type: HTML short and revalidated, fingerprinted assets for a year.',
        'A purge hook in the CMS or deploy pipeline when content is published.',
        'Monitoring the Age and x-cache headers of key pages.'
      ],
      interview: [
        { q: 'You fixed a page at the origin but users still see the old one. What do you check?', a: 'The response headers: Cache-Control, Age and the CDN hit header. Compare the origin with the edge, purge the edge, and remember that browsers keep their fresh copies until max-age minus Age runs out.' },
        { q: 'How would you cache HTML and static assets differently?', a: 'HTML: short or no browser freshness (max-age=0) with an ETag, and a short s-maxage at the CDN. Assets: a content hash in the file name and max-age of a year with immutable, so a new build simply uses new URLs.' }
      ]
    },
    'perf-budget': {
      facts: [
        ['Performance budget', 'Agreed limits on page weight, request count and timings that a build can check'],
        ['LCP', 'Largest Contentful Paint: when the main content appears; good ≤ 2.5 s'],
        ['INP', 'Interaction to Next Paint: delay after taps and clicks; good ≤ 200 ms'],
        ['CLS', 'Cumulative Layout Shift: how much the page jumps; good ≤ 0.1'],
        ['p75', 'Core Web Vitals are judged at the 75th percentile of real page loads'],
        ['Lab vs field', 'Lab = a controlled test run; field = data from real users’ devices']
      ],
      pitfalls: [
        'Testing only on a fast laptop and office Wi-Fi when most users are on phones.',
        'Counting uncompressed bytes, or only the HTML, instead of what is transferred.',
        'A budget nobody enforces: without a CI check it slowly fills up again.',
        'Optimising small files first while one big image costs more than everything else.'
      ],
      uses: [
        'Agreeing performance goals with a client in a statement of work.',
        'A CI step that fails a pull request when a bundle passes its limit.',
        'Quarterly reviews of field vitals by page type (top, product, checkout).'
      ],
      interview: [
        { q: 'What would you put in a performance budget for a mobile shop?', a: 'Compressed KB per type (JS, images, CSS, fonts) and in total, a request count, and Core Web Vitals targets at p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Plus who owns it and how CI checks it.' },
        { q: 'Which fixes usually help LCP most?', a: 'Make the main image or text arrive early: right-sized, modern-format images, preload and fetchpriority=high for the hero, fewer render-blocking scripts and styles, and a fast server response.' }
      ]
    }
  });
})();
