/* Go track: Real world lessons (level 'pro'): a small HTTP service, a goroutine-leak incident, testing and shipping.
 * Uses the stage kit window.GOL from core.js. Each lesson's R(a, k) paints the full picture of step k.
 * Every class and id starts with tgolang- (CSS: realworld.css). People, companies and figures are fictional examples;
 * image sizes are example figures. */
(function () {
  'use strict';
  var K = window.GOL, I = K.I, svg = K.svg, wire = K.wire, esc = K.esc;
  var S = [];

  /* ======================= 11. A small HTTP service ======================= */
  var D11 = { STORE: [['A17', 'cooking', '12:40'], ['B02', 'delivered', '11:55']], HIT: 'A17', MISS: 'Z99' };
  var D11_ROW = D11.STORE.filter(function (r) { return r[0] === D11.HIT; })[0];
  if (!D11_ROW || D11.STORE.some(function (r) { return r[0] === D11.MISS; })) throw new Error('go-http-service: data drifted');
  var C11 = { code: {
    route: 'GET /orders/{id}', reqHit: 'GET /orders/' + D11.HIT, reqMiss: 'GET /orders/' + D11.MISS,
    pv: 'r.PathValue("id") → "' + D11.HIT + '"',
    json: '{"id":"' + D11_ROW[0] + '","status":"' + D11_ROW[1] + '","eta":"' + D11_ROW[2] + '"}',
    ok: '200 OK · application/json', nf: '404 · order not found',
    log: 'INFO req path=/orders/' + D11.HIT + ' took=2.1ms',
    srv: 'ReadHeaderTimeout: 5 * time.Second',
    tags: [['ID', '"id"'], ['Status', '"status"'], ['ETA', '"eta"']]
  } };
  var R11 = function (a, k) {
    K.on(a, 'tgolang-c11-cl', true);
    K.on(a, 'tgolang-c11-brief', k === 0);
    K.on(a, 'tgolang-c11-mw tgolang-c11-mx tgolang-c11-h tgolang-c11-w0 tgolang-c11-w1 tgolang-c11-w2', k >= 1);
    K.on(a, 'tgolang-c11-rq', k >= 2);
    a.text('tgolang-c11-rq', esc(k === 5 ? C11.code.reqMiss : C11.code.reqHit));
    K.tone(a, 'tgolang-c11-rq', k === 5 ? 'red' : 'blue');
    K.on(a, 'tgolang-c11-gr', k === 2);
    K.on(a, 'tgolang-c11-pv', k >= 3 && k <= 4);
    K.on(a, 'tgolang-c11-st tgolang-c11-w3', k >= 4);
    K.cls(a, 'tgolang-c11-r0', 'tgolang-hot', k === 4);
    K.on(a, 'tgolang-c11-js', k === 4);
    K.on(a, 'tgolang-c11-code', k === 4 || k === 5);
    a.text('tgolang-c11-code', esc(k === 5 ? C11.code.nf : C11.code.ok));
    K.tone(a, 'tgolang-c11-code', k === 5 ? 'red' : 'green');
    K.cls(a, 'tgolang-c11-mw', 'glow', k === 6);
    K.on(a, 'tgolang-c11-log', k === 6);
    K.tset(a, 'tgolang-c11-log', C11.code.log);
    K.on(a, 'tgolang-c11-to', k === 7);
    K.on(a, 'tgolang-c11-tg', k === 8);
    K.on(a, 'tgolang-c11-moral', k >= 9);
    if (k === 2) a.send('tgolang-c11-cl', 'tgolang-c11-mx', esc(C11.code.reqHit));
    if (k === 4) a.send('tgolang-c11-h', 'tgolang-c11-cl', '200');
    if (k === 5) a.send('tgolang-c11-h', 'tgolang-c11-cl', '404', 'bad');
  };
  S.push({
    level: 'pro', id: 'go-http-service', title: 'A Small HTTP Service', pillar: 'Services', file: 'main.go',
    tag: 'A client needs an order-status API. Go\'s standard library alone gives you <b>routing</b>, <b>JSON</b>, <b>logging</b> and a production <b>server</b>.',
    code: [
      '// orders-api · Sakura Systems (fictional)',
      'type Order struct {',
      '    ID     string `json:"id"`',
      '    Status string `json:"status"`',
      '    ETA    string `json:"eta"`',
      '}',
      '',
      'func getOrder(w http.ResponseWriter,',
      '    r *http.Request) {',
      '    id := r.PathValue("id") // Go 1.22+',
      '    o, ok := store.Get(id)',
      '    if !ok {',
      '        http.Error(w, "order not found",',
      '            http.StatusNotFound)',
      '        return',
      '    }',
      '    w.Header().Set("Content-Type",',
      '        "application/json")',
      '    json.NewEncoder(w).Encode(o)',
      '}',
      '',
      'func logged(h http.Handler) http.Handler {',
      '    f := func(w http.ResponseWriter,',
      '        r *http.Request) {',
      '        start := time.Now()',
      '        h.ServeHTTP(w, r)',
      '        slog.Info("req", "path", r.URL.Path,',
      '            "took", time.Since(start))',
      '    }',
      '    return http.HandlerFunc(f)',
      '}',
      '',
      'mux := http.NewServeMux()',
      'mux.HandleFunc("GET /orders/{id}",',
      '    getOrder)',
      'srv := &http.Server{Addr: ":8080",',
      '    Handler:           logged(mux),',
      '    ReadHeaderTimeout: 5 * time.Second,',
      '}',
      'log.Fatal(srv.ListenAndServe())'
    ].join('\n'),
    html: svg(wire('tgolang-c11-w0', 'M 166 62 L 196 62') + wire('tgolang-c11-w1', 'M 326 62 L 356 62') +
        wire('tgolang-c11-w2', 'M 546 62 L 576 62') + wire('tgolang-c11-w3', 'M 680 120 L 680 146')) +
      K.box('tgolang-c11-cl', 20, 30, 146, '<div class="tgolang-hd">Bento Hop app</div><div class="tgolang-sub">Customer checks the order</div>', 'gray') +
      I('tgolang-c11-mw', 200, 20, '<div class="tgolang-hd">logged</div><div class="tgolang-sub">Middleware: wraps every request</div>', { w: 126, h: 190, cls: 'card amber tgolang-tall hidden' }) +
      K.box('tgolang-c11-mx', 360, 30, 186, '<div class="tgolang-hd">ServeMux</div>' + K.code(C11.code.route), 'purple') +
      K.box('tgolang-c11-h', 580, 30, 200, '<div class="tgolang-hd">getOrder</div><div class="tgolang-sub">Handler for one route</div>', 'blue') +
      K.box('tgolang-c11-st', 580, 150, 200, '<div class="tgolang-hd">store</div>' +
        D11.STORE.map(function (r, i) { return K.field('tgolang-c11-r' + i, r[0], r[1]); }).join(''), 'gray') +
      K.chip('tgolang-c11-rq', 20, 130, '', 'blue') +
      K.note('tgolang-c11-gr', 360, 120, 200, 'net/http serves each request in its <b>own goroutine</b>.', 'blue') +
      K.chip('tgolang-c11-pv', 360, 120, esc(C11.code.pv), 'amber') +
      K.box('tgolang-c11-js', 20, 276, 520, '<div class="tgolang-hd">Response body</div>' + K.code(C11.code.json), 'green') +
      K.chip('tgolang-c11-code', 20, 176, '', 'green') +
      K.note('tgolang-c11-brief', 200, 276, 580, 'Bento Hop, a lunch-delivery start-up in Tokyo (fictional), asks Sakura Systems for an order-status API: one endpoint, a small team, low running cost.', 'gray') +
      K.term('tgolang-c11-log', 20, 276, 520) +
      K.note('tgolang-c11-to', 20, 276, 760, 'A zero-value http.Server has <b>no timeouts</b>: a slow client can hold a connection open for ever. Set ' + esc(C11.code.srv) + ' (plus read and write timeouts as needed).', 'red') +
      K.box('tgolang-c11-tg', 20, 268, 520, '<div class="tgolang-hd">Struct tags: Go field → JSON key</div>' +
        C11.code.tags.map(function (r, i) { return K.field('tgolang-c11-t' + i, r[0], esc(r[1])); }).join(''), 'purple') +
      K.moral('tgolang-c11-moral', 'net/http, encoding/json and log/slog: a real service from the standard library'),
    steps: K.steps(R11, [
      [[0], 'A client brief: Bento Hop (fictional) wants customers to check their lunch order. Small scope, small team, low cost.', 3800, 'tgolang-c11-brief'],
      [[32, 33, 34], '<b>http.ServeMux</b> routes requests. Since Go 1.22 a pattern can hold a method and a wildcard: GET /orders/{id}.', 4000, 'tgolang-c11-mx'],
      [[35, 36, 39], 'A request arrives and passes through the middleware to the mux. net/http runs each request in its <b>own goroutine</b>.', 4000, 'tgolang-c11-rq'],
      [[9], '<b>r.PathValue("id")</b> reads the wildcard from the URL: the order id is A17.', 3400, 'tgolang-c11-pv'],
      [[10, 16, 17, 18], 'The handler finds the order and <b>encodes</b> it as JSON with the right Content-Type: 200 OK.', 3800, 'tgolang-c11-js'],
      [[11, 12, 13, 14], 'An unknown id like Z99 gets <b>404</b> with a short message, and the handler returns early.', 3600, 'tgolang-c11-code'],
      [[21, 22, 23, 24, 25, 26, 27, 28, 29, 30], '<b>Middleware</b> is a handler that wraps a handler. logged times each request and writes one structured line with <b>log/slog</b>.', 4200, 'tgolang-c11-log'],
      [[35, 36, 37, 38], 'Always set server <b>timeouts</b>. The zero http.Server waits for slow clients for ever, which attackers can abuse.', 4000, 'tgolang-c11-to'],
      [[1, 2, 3, 4, 5], '<b>Struct tags</b> map Go field names to JSON keys, so the API uses lower-case "id" while the Go field stays exported.', 4000, 'tgolang-c11-tg'],
      [[32], 'Routing, JSON, logging and a hardened server, with <b>no framework</b>. Add one later only if the project needs it.', 3600]
    ])
  });

  /* ======================= 12. Incident: the goroutine leak ======================= */
  var D12 = { BASE: 1200, PER_HOUR: 8600, HOURS: ['18:00', '19:00', '20:00', '21:00'], LIMIT_S: 1, BANK_S: 5 };
  var D12_COUNTS = D12.HOURS.map(function (h, i) { return D12.BASE + D12.PER_HOUR * i; });
  var D12_LEAKED = D12_COUNTS[3] - D12.BASE;
  if (D12_COUNTS.join() !== '1200,9800,18400,27000' || D12_LEAKED !== 25800) throw new Error('go-goroutine-leak: data drifted');
  var fmtN = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var X12 = function (s) { return 430 + s * 55; };
  var C12 = { code: {
    pprof: 'GET /debug/pprof/goroutine?debug=1\ngoroutine profile: total ' + D12_COUNTS[3] + '\n' + D12_LEAKED + ' @ … chansend1 … quote.func1',
    fix1: 'ch := make(chan Rate, 1)', fix2: 'go func() { ch <- callBank(ctx) }()',
    rate: '+' + fmtN(D12.PER_HOUR) + ' goroutines / hour'
  } };
  var R12 = function (a, k) {
    K.on(a, 'tgolang-c12-ct', true);
    D12_COUNTS.forEach(function (c, i) {
      var h = Math.round(c / D12_COUNTS[3] * 150);
      K.on(a, 'tgolang-c12-k' + i + ' tgolang-c12-x' + i, true);
      a.css('tgolang-c12-k' + i + 'c', 'height', h + 'px');
      a.css('tgolang-c12-k' + i + 'v', 'bottom', (h + 4) + 'px');
      K.cls(a, 'tgolang-c12-k' + i, 'glow', k === 5 && i > 0);
    });
    K.on(a, 'tgolang-c12-al', k === 0);
    K.on(a, 'tgolang-c12-pp', k === 1);
    K.tset(a, 'tgolang-c12-pp', C12.code.pprof);
    var tl = k >= 2 && k <= 7;
    K.on(a, 'tgolang-c12-ax tgolang-c12-l0 tgolang-c12-l1 tgolang-c12-t0 tgolang-c12-t1 tgolang-c12-t2', tl);
    K.on(a, 'tgolang-c12-hb', tl);
    a.text('tgolang-c12-hb', k >= 3 ? 'quote: timeout' : 'quote: waiting');
    K.on(a, 'tgolang-c12-gb', tl);
    var gw = k === 7 ? D12.LIMIT_S : k >= 4 ? D12.BANK_S : k === 3 ? D12.LIMIT_S + 1.5 : D12.LIMIT_S;
    a.css('tgolang-c12-gb', 'width', (gw * 55) + 'px');
    a.text('tgolang-c12-gb', k === 7 ? 'stop' : 'callBank()');
    K.tone(a, 'tgolang-c12-gb', k === 6 ? 'green' : k === 7 ? 'green' : 'blue');
    K.on(a, 'tgolang-c12-stk', k >= 4 && k <= 5);
    K.on(a, 'tgolang-c12-ex', k === 6 || k === 7);
    a.text('tgolang-c12-ex', k === 7 ? 'goroutine ends at 1 s' : 'send fits the buffer: goroutine ends');
    a.move('tgolang-c12-ex', k === 7 ? X12(1) + 8 : X12(5) - 150, 312);
    K.on(a, 'tgolang-c12-rate', k === 5);
    K.on(a, 'tgolang-c12-f1', k >= 6);
    K.on(a, 'tgolang-c12-f2', k >= 7);
    K.on(a, 'tgolang-c12-pv', k === 8);
    K.on(a, 'tgolang-c12-moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'go-goroutine-leak', title: 'Incident: The Goroutine Leak', pillar: 'Operations', file: 'quote.go',
    tag: 'A payment service slowly eats memory. The cause: goroutines that can <b>never finish</b>. Find them with pprof, fix with a buffer and <b>context</b>, then guard with a test.',
    code: [
      '// quote.go · Kumo Pay FX (fictional)',
      '// BEFORE: leaks one goroutine per timeout',
      'func quote(ctx context.Context) (Rate,',
      '    error) {',
      '    ch := make(chan Rate)   // no buffer',
      '    go func() { ch <- callBank() }()',
      '    select {',
      '    case r := <-ch:',
      '        return r, nil',
      '    case <-ctx.Done():      // 1 s limit',
      '        return Rate{}, ctx.Err()',
      '    }',
      '}',
      '',
      '// FIX 1: room for the late answer',
      'ch := make(chan Rate, 1)',
      '// FIX 2: the bank call stops too',
      'go func() { ch <- callBank(ctx) }()',
      '',
      '// GET /debug/pprof/goroutine?debug=1',
      '// goroutine profile: total 27000',
      '// 25800 @ … chansend1 … quote.func1',
      '',
      '// guard: a test that compares',
      '// runtime.NumGoroutine() before/after'
    ].join('\n'),
    html: K.label('tgolang-c12-ct', 20, 12, '<b>go_goroutines</b> · Friday, JST') +
      D12_COUNTS.map(function (c, i) {
        return I('tgolang-c12-k' + i, 30 + i * 78, 40, '<div class="tgolang-col" id="tgolang-c12-k' + i + 'c" style="--c: var(--' + (i ? 'red' : 'blue') + ')"></div>' +
          '<div class="tgolang-colv" id="tgolang-c12-k' + i + 'v">' + fmtN(c) + '</div>', { w: 58, h: 176, cls: 'tgolang-colbox hidden' }) +
          I('tgolang-c12-x' + i, 34 + i * 78, 222, D12.HOURS[i], { cls: 'tgolang-tick hidden' });
      }).join('') +
      K.box('tgolang-c12-al', 360, 16, 420, '<div class="tgolang-hd">ALERT · 21:00 JST</div>Quote service memory keeps climbing; the pod restarted twice today. Payments still work, but slower.', 'red') +
      K.term('tgolang-c12-pp', 360, 16, 420) +
      I('tgolang-c12-ax', X12(0), 300, '', { w: 330, cls: 'tgolang-axis hidden' }) +
      K.label('tgolang-c12-l0', 360, 222, 'handler') + K.label('tgolang-c12-l1', 360, 262, 'goroutine') +
      I('tgolang-c12-t0', X12(0) - 6, 306, '0 s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-t1', X12(D12.LIMIT_S) - 6, 306, D12.LIMIT_S + ' s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-t2', X12(D12.BANK_S) - 6, 306, D12.BANK_S + ' s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-hb', X12(0), 218, '', { w: D12.LIMIT_S * 55 + 100, cls: 'tgolang-bar amber hidden' }) +
      I('tgolang-c12-gb', X12(0), 258, '', { w: 55, cls: 'tgolang-bar blue hidden' }) +
      I('tgolang-c12-stk', X12(D12.BANK_S), 258, 'stuck', { w: 60, cls: 'tgolang-bar red hidden' }) +
      K.chip('tgolang-c12-ex', X12(5) - 150, 312, '', 'green') +
      K.chip('tgolang-c12-rate', 360, 130, esc(C12.code.rate), 'red') +
      K.box('tgolang-c12-f1', 20, 250, 320, '<div class="tgolang-hd">Fix 1 · buffer of one</div>' + K.code(C12.code.fix1), 'green') +
      K.box('tgolang-c12-f2', 20, 322, 320, '<div class="tgolang-hd">Fix 2 · pass ctx down</div>' + K.code(C12.code.fix2), 'green') +
      K.note('tgolang-c12-pv', 360, 220, 420, '<b>Guard it:</b> a test that fails if goroutines are left over, an alert on go_goroutines, and a blameless post-mortem shared with the team.', 'purple') +
      K.moral('tgolang-c12-moral', 'Every goroutine you start needs a sure way to finish'),
    steps: K.steps(R12, [
      [[0], 'Friday 21:00 JST: the FX quote service at Kumo Pay (fictional) keeps growing. Goroutines: <b>1,200 → 27,000</b> in three hours.', 4200, 'tgolang-c12-al'],
      [[19, 20, 21], 'The <b>pprof</b> goroutine profile groups identical stacks: <b>25,800</b> goroutines wait on a channel send inside quote.', 4200, 'tgolang-c12-pp'],
      [[2, 3, 4, 5], 'Each quote starts a goroutine that calls the bank and sends the answer on an <b>unbuffered</b> channel.', 3800],
      [[9, 10], 'The bank is slow today. At <b>1 s</b> the context ends, quote returns a timeout, and nobody receives from ch any more.', 4000, 'tgolang-c12-hb'],
      [[5], 'At 5 s the bank answers. The send has no receiver, so the goroutine <b>blocks for ever</b>, holding its memory.', 4000, 'tgolang-c12-stk'],
      [[5, 9], 'One leaked goroutine per timeout: 8,600 timeouts an hour means <b>+8,600 goroutines</b> an hour. The chart matches exactly.', 4200, 'tgolang-c12-rate'],
      [[14, 15], '<b>Fix 1:</b> a buffer of one. The late send succeeds, the goroutine ends, and the garbage collector frees it.', 4000, 'tgolang-c12-f1'],
      [[16, 17], '<b>Fix 2:</b> pass ctx into callBank. The bank call itself stops at 1 s, which also saves bank API quota.', 4000, 'tgolang-c12-f2'],
      [[23, 24], 'Then guard against a repeat: a leak test, an alert on the goroutine count, and a <b>blameless post-mortem</b>.', 3800, 'tgolang-c12-pv'],
      [[5], 'Every goroutine you start needs a <b>sure way to finish</b>.', 3200]
    ])
  });

  /* ======================= 13. Testing and shipping ======================= */
  var D13 = { CASES: [['lunch', '12:00', 40, '12:40'], ['midnight', '23:40', 90, '01:10']], BUILD_MB: 800, FINAL_MB: 12 };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var naive = function (st, m) { var h = +st.slice(0, 2), mm = +st.slice(3) + m; return pad(h + Math.floor(mm / 60)) + ':' + pad(mm % 60); };
  var fixed = function (st, m) { var t = (+st.slice(0, 2) * 60 + +st.slice(3) + m) % 1440; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
  var D13_NAIVE = D13.CASES.map(function (c) { return naive(c[1], c[2]); });
  var D13_FIXED = D13.CASES.map(function (c) { return fixed(c[1], c[2]); });
  if (D13_NAIVE.join() !== '12:40,25:10' || D13_FIXED.join() !== D13.CASES.map(function (c) { return c[3]; }).join()) throw new Error('go-ship-service: data drifted');
  var C13 = { code: {
    rows: D13.CASES.map(function (c) { return [c[0], c[1] + ' +' + c[2] + ' → ' + c[3]]; }),
    fail: '--- FAIL: TestETA/midnight\n    got ' + D13_NAIVE[1] + ', want ' + D13.CASES[1][3] + '\nFAIL',
    pass: 'ok   example.com/orders-api   0.012s',
    fix: 't, _ := time.Parse("15:04", start)\nreturn t.Add(time.Duration(mins) *\n    time.Minute).Format("15:04")',
    ci: [['go vet ./...', '✓'], ['go test -race ./...', '✓'], ['go build', '✓']],
    build: 'golang:1.24 AS build', final: 'FROM scratch',
    tzBad: 'err: unknown time zone Asia/Tokyo', tzOk: 'import _ "time/tzdata"\n2026-12-25 12:40 JST ✓'
  } };
  var R13 = function (a, k) {
    K.on(a, 'tgolang-c13-tb', true);
    D13.CASES.forEach(function (c, i) {
      var st = k === 0 ? '…' : k === 1 && i === 1 ? 'FAIL' : 'PASS';
      a.text('tgolang-c13-r' + i + 'v', st);
      K.cls(a, 'tgolang-c13-r' + i, 'tgolang-badf', st === 'FAIL');
      K.cls(a, 'tgolang-c13-r' + i, 'tgolang-goodf', st === 'PASS');
    });
    K.on(a, 'tgolang-c13-out', k === 1 || k === 2);
    K.err2(a, 'tgolang-c13-out', k === 1 ? C13.code.fail : C13.code.pass, k === 2);
    K.on(a, 'tgolang-c13-fx', k === 2);
    K.on(a, 'tgolang-c13-ci', k >= 3);
    K.on(a, 'tgolang-c13-b1', k >= 4);
    K.on(a, 'tgolang-c13-b2 tgolang-c13-wb', k >= 5);
    K.on(a, 'tgolang-c13-tz', k === 6 || k === 7);
    K.err2(a, 'tgolang-c13-tz', k === 6 ? C13.code.tzBad : C13.code.tzOk, k === 7);
    K.on(a, 'tgolang-c13-ho', k === 8);
    K.on(a, 'tgolang-c13-moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'go-ship-service', title: 'Testing and Shipping a Go Service', pillar: 'Delivery', file: 'eta_test.go',
    tag: 'Before handing the service to the client: <b>table-driven tests</b>, the <b>race detector</b> in CI, a tiny <b>container image</b>, and one Japan-specific trap: time zones.',
    code: [
      '// eta_test.go · Sakura Systems (fictional)',
      'func TestETA(t *testing.T) {',
      '    tests := []struct {',
      '        name, start string',
      '        mins        int',
      '        want        string',
      '    }{',
      '        {"lunch", "12:00", 40, "12:40"},',
      '        {"midnight", "23:40", 90, "01:10"},',
      '    }',
      '    for _, tt := range tests {',
      '        t.Run(tt.name, func(t *testing.T) {',
      '            got := ETA(tt.start, tt.mins)',
      '            if got != tt.want {',
      '                t.Errorf("got %s, want %s",',
      '                    got, tt.want)',
      '            }',
      '        })',
      '    }',
      '}',
      '// $ go vet ./... && go test -race ./...',
      '',
      '// Dockerfile (two stages)',
      '// FROM golang:1.24 AS build',
      '// RUN CGO_ENABLED=0 go build -o /app .',
      '// FROM scratch',
      '// COPY --from=build /app /app',
      '// ENTRYPOINT ["/app"]',
      '',
      'import _ "time/tzdata"  // embed zones',
      'jst, err :=',
      '    time.LoadLocation("Asia/Tokyo")'
    ].join('\n'),
    html: svg(wire('tgolang-c13-wb', 'M 586 196 L 610 196')) +
      K.box('tgolang-c13-tb', 20, 16, 360, '<div class="tgolang-hd">Test table: TestETA</div>' +
        C13.code.rows.map(function (r, i) { return K.field('tgolang-c13-r' + i, esc(r[0]) + ' · ' + esc(r[1]), ''); }).join(''), 'blue') +
      K.err('tgolang-c13-out', 20, 130, 360) +
      K.box('tgolang-c13-fx', 20, 222, 360, '<div class="tgolang-hd">Fix: let the time package do the maths</div>' + K.code(C13.code.fix), 'green') +
      K.box('tgolang-c13-ci', 410, 16, 370, '<div class="tgolang-hd">CI on every push</div>' +
        C13.code.ci.map(function (r, i) { return K.field('tgolang-c13-c' + i, esc(r[0]), '<span class="tgolang-yes">' + r[1] + '</span>'); }).join(''), 'purple') +
      K.box('tgolang-c13-b1', 410, 160, 176, '<div class="tgolang-hd">Build stage</div>' + K.code(C13.code.build, '', true) +
        '<div class="tgolang-sub">≈ ' + D13.BUILD_MB + ' MB with the full toolchain</div>', 'gray') +
      K.box('tgolang-c13-b2', 612, 160, 168, '<div class="tgolang-hd">Final image</div>' + K.code(C13.code.final, '', true) +
        '<div class="tgolang-sub">≈ ' + D13.FINAL_MB + ' MB: only /app</div>', 'green') +
      K.err('tgolang-c13-tz', 410, 290, 370) +
      K.box('tgolang-c13-ho', 20, 222, 360, '<div class="tgolang-hd">Hand-over to the client team in Osaka</div>' +
        '<div class="tgolang-sub">✓ README: run, test, deploy<br>✓ /healthz for the load balancer<br>✓ Graceful shutdown on SIGTERM<br>✓ Runbook in Japanese and English</div>', 'amber') +
      K.moral('tgolang-c13-moral', 'Tested, small and self-contained: ready to hand over'),
    steps: K.steps(R13, [
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], 'A <b>table-driven test</b> lists cases as data: name, input, expected output. Adding a case is one line.', 3800],
      [[10, 11, 12, 13, 14, 15, 16, 17], '<b>t.Run</b> runs each row as a named subtest. "lunch" passes, but "midnight" fails: the code says <b>25:10</b>.', 4000, 'tgolang-c13-out'],
      [[12], 'The bug was string maths on hours. <b>time.Parse</b> and <b>Add</b> wrap past midnight correctly: 01:10, and both pass.', 4000, 'tgolang-c13-fx'],
      [[20], 'CI runs <b>go vet</b> (suspicious code) and <b>go test -race</b> on every push, before anything is built.', 3600, 'tgolang-c13-ci'],
      [[22, 23, 24], 'A two-stage Dockerfile builds with the full Go image. <b>CGO_ENABLED=0</b> gives a static binary with no C libraries.', 4000, 'tgolang-c13-b1'],
      [[25, 26, 27], 'The final stage starts <b>FROM scratch</b>: an empty image plus one file. About 12 MB in this example, with little to patch.', 4000, 'tgolang-c13-b2'],
      [[30, 31], 'In the container the order ETA breaks: scratch has no time-zone files, so <b>Asia/Tokyo</b> cannot be loaded.', 3800, 'tgolang-c13-tz'],
      [[29], 'Importing <b>time/tzdata</b> embeds the zone database in the binary. Copy CA certificates too if the app calls HTTPS.', 4000, 'tgolang-c13-tz'],
      [[0], 'Hand-over to the client: a README, a health check, <b>graceful shutdown</b>, and a runbook in Japanese and English.', 3800, 'tgolang-c13-ho'],
      [[20, 29], 'Tested, small and self-contained: <b>ready to hand over</b>.', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-http-service': {
      facts: [['http.ServeMux patterns', '"GET /orders/{id}" with r.PathValue (Go 1.22+)'], ['http.Handler', 'Interface with ServeHTTP(w, r)'],
        ['Middleware', 'func(http.Handler) http.Handler'], ['log/slog', 'Structured logging in the standard library (Go 1.21+)'],
        ['srv.Shutdown(ctx)', 'Graceful stop: finish open requests, refuse new ones']],
      pitfalls: ['Using http.ListenAndServe directly: it uses a server with no timeouts.',
        'Writing the body before calling w.WriteHeader or setting headers: headers are already sent.',
        'Using the default http.Client for outgoing calls: it has no timeout. Create a client with Timeout set.'],
      uses: ['Internal APIs and back-ends for mobile apps.', 'Webhooks receivers and small admin services that run in one container.'],
      interview: [{ q: 'Why do many Go teams start without a web framework?', a: 'net/http already has routing with methods and wildcards, middleware via handler wrapping, a production-grade server, and encoding/json and log/slog cover the rest. Fewer dependencies, easier upgrades.' },
        { q: 'How do you stop a Go HTTP server without dropping requests?', a: 'Catch SIGTERM, then call srv.Shutdown with a timeout context. It stops accepting new connections and waits for active requests to finish.' }]
    },
    'go-goroutine-leak': {
      facts: [['net/http/pprof', 'Import it to serve /debug/pprof profiles (keep it on an internal port)'],
        ['goroutine profile', 'Groups goroutines by identical stack, with a count'], ['runtime.NumGoroutine()', 'Current goroutine count'],
        ['Buffered result channel', 'make(chan T, 1) lets a late sender finish'], ['Context propagation', 'Pass ctx to every call that can block']],
      pitfalls: ['Exposing pprof on the public port: it leaks internals and costs CPU. Bind it to localhost or an admin port.',
        'Restarting pods every few hours "fixes" the symptom and hides the leak until traffic grows.',
        'Fixing only the channel and not passing ctx: the slow call still runs and still costs money.'],
      uses: ['Incident reviews for long-running Go services.', 'Load tests that watch the goroutine count, not just latency.'],
      interview: [{ q: 'What is a goroutine leak and how do you find one?', a: 'A goroutine that can never finish, usually blocked on a channel or a call with no timeout. Watch the goroutine count over time and read the goroutine profile in pprof to see where they are stuck.' },
        { q: 'Why does make(chan T, 1) fix this leak?', a: 'The worker sends exactly one value. With a buffer of one the send always completes even when nobody receives, so the goroutine ends and is collected.' }]
    },
    'go-ship-service': {
      facts: [['Table-driven tests', 'Cases as a slice of structs + t.Run per case'], ['go vet', 'Finds suspicious code (format verbs, lost cancel, copy locks)'],
        ['CGO_ENABLED=0', 'Pure-Go static binary; runs on scratch or distroless images'], ['time/tzdata', 'Embeds the time-zone database in the binary'],
        ['go test -cover', 'Shows statement coverage per package']],
      pitfalls: ['FROM scratch has no CA certificates, no time zones and no shell. Copy certificates and embed tzdata when needed.',
        'Time maths on strings ("23:40" + 90) breaks at midnight and month ends. Use time.Time and Add.',
        'Formatting dates with layouts other than the reference time (Mon Jan 2 15:04:05 2006) prints nonsense.'],
      uses: ['Client deliveries where the ops team wants a small, patchable image.', 'Services that show Japan time (JST) regardless of where they run.'],
      interview: [{ q: 'What is a table-driven test and why is it common in Go?', a: 'You list test cases as data (inputs and expected output) and loop over them with t.Run. Adding a case is one line, failures name the case, and the test logic is written once.' },
        { q: 'Why might time.LoadLocation("Asia/Tokyo") fail in production but work on your laptop?', a: 'It reads the system zoneinfo files, which minimal images like scratch do not have. Import time/tzdata (or install tzdata in the image) to embed the database.' }]
    }
  });
})();
