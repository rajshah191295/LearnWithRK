/* Software Testing track: Advanced lessons (level 'adv'): property-based tests, contract tests, end-to-end
 * tests and flakiness, TDD with mutation testing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-a- (CSS: advanced.css + core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var vis = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3400 };
  };
  var badge = function (a, id, res, yes, no) {
    a.text(id, res === null ? '–' : res ? (yes || 'PASSED') : (no || 'FAILED'));
    tone(a, id, res === null ? 'gray' : res ? 'green' : 'red');
  };
  var drawOnly = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.draw(on);
  };
  var pct1 = function (v) { return (100 * v).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. Property-based tests ======================= */
  var isDigit = function (c) { return c >= '0' && c <= '9'; };
  var pbC = function (s) {
    var out = '', i = 0;
    while (i < s.length) { var j = i; while (j < s.length && s[j] === s[i]) j++; out += (j - i) + s[i]; i = j; }
    return out;
  };
  var pbD = function (t) {
    var out = '', i = 0;
    while (i < t.length) {
      var j = i; while (j < t.length && isDigit(t[j])) j++;
      if (j >= t.length) break;
      var n = parseInt(t.slice(i, j), 10); for (var r = 0; r < n; r++) out += t[j];
      i = j + 1;
    }
    return out;
  };
  /* fixed codec: count, ':' then exactly one char */
  var pbCF = function (s) {
    var out = '', i = 0;
    while (i < s.length) { var j = i; while (j < s.length && s[j] === s[i]) j++; out += (j - i) + ':' + s[i]; i = j; }
    return out;
  };
  var pbDF = function (t) {
    var out = '', i = 0;
    while (i < t.length) { var j = t.indexOf(':', i); var n = parseInt(t.slice(i, j), 10); for (var r = 0; r < n; r++) out += t[j + 1]; i = j + 2; }
    return out;
  };
  var pbOK = function (s) { return pbD(pbC(s)) === s; };
  var pbShrink = function (s) {
    var chain = [s], go = true;
    while (go) {
      go = false;
      for (var i = 0; i < s.length; i++) {
        var c = s.slice(0, i) + s.slice(i + 1);
        if (!pbOK(c)) { s = c; chain.push(c); go = true; break; }
      }
    }
    return chain;
  };
  var PB_EX = ['aaab', 'hello', ''];
  var PB_GEN = ['', 'zz', 'qqqk', 'hello', 'x', 'ab12c'];
  var PB_CHAIN = pbShrink('ab12c');
  var PB_MIN = PB_CHAIN[PB_CHAIN.length - 1];
  if (!PB_EX.every(pbOK) || PB_GEN.map(pbOK).join() !== 'true,true,true,true,true,false' || PB_CHAIN.join('|') !== 'ab12c|b12c|12c|2c|2' ||
    pbC('2') !== '12' || pbD('12') !== '' || pbC('aaab') !== '3a1b' ||
    !PB_GEN.concat(['2', ':', '1:1', '99a']).every(function (s) { return pbDF(pbCF(s)) === s; })) throw new Error('property-based: data');
  var pbR = range(6).map(function (i) { return 'tst-a-p-r' + i; });
  var PB_ALL = ['tst-a-p-gen', 'tst-a-p-prop', 'tst-a-p-shr', 'tst-a-p-kinds', 'tst-a-p-n', 'tst-a-p-moral'];
  var PB_KINDS = [['round-trip', 'decode(encode(x)) == x'], ['invariant', 'sorted(xs) is ordered, same items'], ['idempotent', 'norm(norm(x)) == norm(x)'], ['oracle', 'fast(x) == slow_but_simple(x)']];
  var q = function (s) { return '"' + s + '"'; };

  var pbRender = function (a, k) {
    var on = ['tst-a-p-gen', 'tst-a-p-n'];
    if (k >= 1) on.push('tst-a-p-prop');
    if (k >= 4 && k <= 6) on.push('tst-a-p-shr');
    if (k >= 7) on.push('tst-a-p-kinds');
    if (k >= 8) on.push('tst-a-p-moral');
    vis(a, PB_ALL, on);
    var ex = k <= 1;
    a.text('tst-a-p-genh', ex ? 'hand-picked examples' : k >= 6 ? 'generated inputs · fixed codec' : 'generated inputs');
    pbR.forEach(function (id, i) {
      var list = ex ? PB_EX : PB_GEN;
      var n = ex ? 3 : k === 2 ? 5 : 6;
      if (i >= n) { a.hide(id); return; }
      a.show(id);
      var s = list[i];
      a.text(id + 'i', 's = ' + q(s));
      var ok = k >= 6 ? pbDF(pbCF(s)) === s : pbOK(s);
      a.text(id + 'o', k >= 6 ? q(pbCF(s)) : q(pbC(s)));
      badge(a, id + 's', ok);
      tone(a, id, ok ? '' : 'red');
    });
    if (k === 1) a.add('tst-a-p-gen', 'dim'); else a.rm('tst-a-p-gen', 'dim');
    tone(a, 'tst-a-p-prop', k >= 3 && k <= 5 ? 'red' : k >= 6 ? 'green' : 'blue');
    a.text('tst-a-p-props', k >= 6 ? '100 generated examples · all pass' : k >= 3 ? 'falsified' : 'checked on many generated strings');
    a.text('tst-a-p-shrt', k === 4 ? PB_CHAIN.map(q).join(' → ') :
      F('compress({0}) = {1} · decompress({1}) = {2}<br>The digit is read as part of the count.', q(PB_MIN), q(pbC(PB_MIN)), q(pbD(pbC(PB_MIN)))));
    if (k === 6) a.text('tst-a-p-shrt', F('Fix: write the count, then <b>:</b>, then one char. compress({0}) = {1}', q(PB_MIN), q(pbCF(PB_MIN))));
    tone(a, 'tst-a-p-shr', k === 6 ? 'green' : k === 5 ? 'red' : 'amber');
    var notes = [
      ['blue', 'Sakura Systems wrote a run-length codec: <code>"aaab"</code> becomes <code>"3a1b"</code>. Three hand-picked examples pass. But we only tested the inputs we thought of.'],
      ['blue', 'A <b>property</b> is a rule that must hold for <b>every</b> input: decompressing a compressed string gives the original string back.'],
      ['blue', 'Hypothesis <b>generates</b> inputs for <code>@given(st.text())</code>: empty strings, repeats, odd characters. The first five pass.'],
      ['red', F('Then {0} breaks it: the output is not the input. A real failure, found by an input nobody wrote by hand.', q('ab12c'))],
      ['amber', 'Hypothesis then <b>shrinks</b> the input: it keeps making it smaller while the test still fails, until no smaller failing input is found.'],
      ['red', F('The minimal case is just {0}. Now the bug is obvious: a <b>digit in the text</b> is read as part of the count.', q(PB_MIN))],
      ['green', 'Fix the format with a separator. The property passes on 100 generated examples (Hypothesis’ default), and the failing input is saved and replayed on the next run.'],
      ['purple', 'Good properties come in a few shapes: <b>round-trip</b>, <b>invariants</b>, <b>idempotence</b>, and comparing with a simple <b>oracle</b>. Keep example tests for the key cases too.'],
      ['blue', 'Describe what must always be true, let the tool search for a counterexample, and read the shrunk case.']
    ];
    setNote(a, 'tst-a-p-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'property-based', title: 'Property-Based Tests', pillar: 'Generated inputs', file: 'test_codec.py',
    tag: 'Instead of picking examples, state a <b>property</b> that holds for every input. A tool like Hypothesis generates hundreds of inputs and <b>shrinks</b> any failure to the smallest case.',
    code: [
      '# Sakura Systems · run-length codec',
      'from hypothesis import given',
      'from hypothesis import strategies as st',
      '',
      'def compress(s):  # "aaab" -> "3a1b"',
      '    out, i = [], 0',
      '    while i < len(s):',
      '        j = i',
      '        while j < len(s) and s[j]==s[i]:',
      '            j += 1',
      '        out.append(f"{j - i}{s[i]}")',
      '        i = j',
      '    return "".join(out)',
      '# decompress: read digits, then one char',
      'def rt(s): return decompress(compress(s))',
      '',
      'def test_examples():',
      '    for s in ["aaab", "hello", ""]:',
      '        assert rt(s) == s',
      '',
      '@given(st.text())',
      'def test_round_trip(s):',
      '    assert rt(s) == s',
      '',
      '# Falsifying example:',
      '#   test_round_trip(s="2")',
      '# compress("2") == "12" -> decodes to ""'
    ].join('\n'),
    html:
      I('tst-a-p-gen', 20, 20, '<div class="hd" id="tst-a-p-genh"></div>' + pbR.map(function (id) {
        return '<div class="tst-row" id="' + id + '"><span id="' + id + 'i"></span><span class="tst-sm" id="' + id + 'o"></span><b class="tst-st" id="' + id + 's"></b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      I('tst-a-p-prop', 420, 20, '<div class="hd">property</div><div class="tst-m">for every string s:<br>rt(s) == s</div><div class="tst-sm" id="tst-a-p-props"></div>', { w: 360, cls: 'tst-box blue hidden' }) +
      I('tst-a-p-shr', 420, 140, '<div class="hd">shrinking</div><div class="tst-m" id="tst-a-p-shrt"></div>', { w: 360, cls: 'tst-box amber hidden' }) +
      I('tst-a-p-kinds', 420, 140, PB_KINDS.map(function (p) {
        return '<div class="tst-row purple"><b>' + p[0] + '</b><span class="tst-m">' + p[1] + '</span></div>';
      }).join(''), { w: 360, cls: 'hidden' }) +
      note('tst-a-p-n', 20, 314, 760) +
      moral('tst-a-p-moral', 'State what is always true; let the tool hunt for a counterexample'),
    steps: [
      st(pbRender, 0, [16, 17, 18], 'Example tests check the inputs <b>we thought of</b>. Three examples pass.'),
      st(pbRender, 1, [20, 21, 22], 'A <b>property</b> must hold for every input: compress, then decompress, gives the original back.'),
      st(pbRender, 2, [20], 'Hypothesis <b>generates</b> many inputs for the property, including odd ones.'),
      st(pbRender, 3, [21, 22], 'One generated input <b>breaks</b> the property: a bug no hand-written example found.'),
      st(pbRender, 4, [24, 25], 'The tool <b>shrinks</b> the failing input step by step to the smallest one that still fails.'),
      st(pbRender, 5, [4, 10, 13, 26], 'The minimal case <b>"2"</b> explains the bug: digits in the text mix with the counts.'),
      st(pbRender, 6, [10], 'Fix the format, and the property passes on <b>every generated example</b>.'),
      st(pbRender, 7, [21, 22], 'Typical properties: <b>round-trip, invariant, idempotent, oracle</b>.'),
      st(pbRender, 8, [20, 21, 22], 'Properties test <b>rules</b>, not examples, and the shrunk case shows you the bug.', 3800)
    ]
  });

  /* ======================= 2. Contract tests ======================= */
  var CT_EXP = [['id', '7'], ['total', '3200'], ['status', '"paid"']];
  var CT_V1 = ['id', 'total', 'status', 'created'];
  var CT_V2 = ['id', 'amount_jpy', 'status', 'created'];
  var CT_V3 = ['id', 'total', 'amount_jpy', 'status', 'created'];
  var ctMiss = function (resp) { return CT_EXP.filter(function (f) { return resp.indexOf(f[0]) < 0; }).map(function (f) { return f[0]; }); };
  if (ctMiss(CT_V1).length !== 0 || ctMiss(CT_V2).join() !== 'total' || ctMiss(CT_V3).length !== 0) throw new Error('contract-tests: data');
  var ctW = ['tst-a-c-w0', 'tst-a-c-w1', 'tst-a-c-w2'];
  var ctF = range(3).map(function (i) { return 'tst-a-c-f' + i; });
  var CT_ALL = ['tst-a-c-cons', 'tst-a-c-prov', 'tst-a-c-pact', 'tst-a-c-brk', 'tst-a-c-env', 'tst-a-c-n', 'tst-a-c-moral'];

  var ctRender = function (a, k) {
    var on = ['tst-a-c-cons', 'tst-a-c-prov', 'tst-a-c-n'];
    if (k === 1) on.push('tst-a-c-env');
    if (k >= 2) on.push('tst-a-c-pact');
    if (k >= 3) on.push('tst-a-c-brk');
    if (k >= 8) on.push('tst-a-c-moral');
    vis(a, CT_ALL, on);
    drawOnly(a, ctW, k >= 4 ? ctW : k === 3 ? ctW.slice(0, 2) : k === 2 ? ctW.slice(0, 1) : []);
    var resp = k <= 4 ? CT_V1 : k <= 6 ? CT_V2 : CT_V3;
    var miss = ctMiss(resp);
    a.text('tst-a-c-conss', k <= 1 ? 'GET /orders/7 → shows order.total' : 'test runs against a mock built from its expectations');
    tone(a, 'tst-a-c-cons', 'blue');
    a.text('tst-a-c-provs', F('returns: {0}', resp.join(', ')));
    a.text('tst-a-c-provv', k < 4 ? '' : k === 5 ? 'own unit tests: pass ✓' : miss.length ? F('verify pact: FAILED · missing {0}', miss.join(', ')) : F('verify pact: {0}/{0} fields ✓', CT_EXP.length));
    tone(a, 'tst-a-c-prov', k < 4 ? 'gray' : k === 5 ? 'amber' : miss.length ? 'red' : 'green');
    ctF.forEach(function (id, i) { tone(a, id, k === 6 && miss.indexOf(CT_EXP[i][0]) >= 0 ? 'red' : 'green'); });
    a.text('tst-a-c-brks', k < 4 ? 'pact stored, version tagged' : k === 5 ? 'waiting for verification' : miss.length ? 'can-i-deploy: <b>no</b> ✗' : 'can-i-deploy: <b>yes</b> ✓');
    tone(a, 'tst-a-c-brk', k === 6 ? 'red' : k >= 4 && k !== 5 ? 'green' : 'purple');
    var notes = [
      ['blue', 'Two teams, two services. The Hanabi mobile app (the <b>consumer</b>) calls the Orders API (the <b>provider</b>) and shows <code>order.total</code>.'],
      ['red', 'The usual safety check is a shared staging environment with every service. It is slow, often broken by someone else, and finds problems late.'],
      ['green', 'In a <b>consumer-driven contract</b> test, the app team writes down what it needs: this request, and a response with id, total and status. The test runs against a mock built from that, and records a <b>pact</b> file.'],
      ['purple', 'The pact is published to a shared place, such as a Pact Broker, tagged with the app version.'],
      ['green', 'The provider’s CI <b>replays</b> every request in the pact against the real Orders API and checks the responses. 3 of 3 fields are there.'],
      ['amber', 'The provider team renames <code>total</code> to <code>amount_jpy</code>. Their own unit tests are updated and pass. Nothing inside their repo knows the app needs <code>total</code>.'],
      ['red', 'Pact verification fails: <code>total</code> is missing. <code>can-i-deploy</code> says no, so the breaking change is stopped <b>before</b> it reaches users.'],
      ['green', 'Safe path, “expand and contract”: send both <code>total</code> and <code>amount_jpy</code>, let the app move over, and remove <code>total</code> only when no pact needs it.'],
      ['blue', 'Contracts check the <b>agreement</b> between services, fast and in each team’s own pipeline. Keep a few end-to-end tests for the main journeys.']
    ];
    setNote(a, 'tst-a-c-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'contract-tests', title: 'Contract Tests Between Services', pillar: 'Services', file: 'test_orders_pact.py',
    tag: 'A <b>contract test</b> records what a consumer needs from a provider. The provider verifies it in its own CI, so a breaking API change is caught <b>before deploy</b>, without a shared test environment.',
    code: [
      '# consumer side · pact-python style',
      'pact = Consumer("hanabi-app")',
      '    .has_pact_with(Provider("orders-api"))',
      '',
      'def test_get_order():',
      '    (pact.given("order 7 exists")',
      '      .upon_receiving("a request for 7")',
      '      .with_request("GET", "/orders/7")',
      '      .will_respond_with(200, body={',
      '          "id": 7, "total": 3200,',
      '          "status": "paid"}))',
      '    with pact:',
      '        c = OrdersClient(pact.uri)',
      '        order = c.get(7)',
      '    assert order.total == 3200',
      '',
      '# -> pact file published to the broker',
      '# provider CI: replay every pact',
      '#   against the real orders-api',
      '# release gate: can-i-deploy'
    ].join('\n'),
    html: svg(wire('tst-a-c-w0', 'M 250 80 L 288 80') + wire('tst-a-c-w1', 'M 400 164 L 400 204') + wire('tst-a-c-w2', 'M 512 240 C 560 240, 640 220, 660 172')) +
      I('tst-a-c-cons', 20, 30, '<div class="hd">consumer · hanabi-app</div><div class="tst-sm" id="tst-a-c-conss"></div>', { w: 230, cls: 'tst-box blue hidden' }) +
      I('tst-a-c-prov', 550, 30, '<div class="hd">provider · orders-api</div><div class="tst-sm" id="tst-a-c-provs"></div><div class="tst-m" id="tst-a-c-provv"></div>', { w: 230, cls: 'tst-box hidden' }) +
      I('tst-a-c-pact', 290, 20, '<div class="hd">pact · GET /orders/7</div>' + CT_EXP.map(function (f, i) {
        return '<div class="tst-row" id="' + ctF[i] + '"><span>' + f[0] + '</span><span>' + f[1] + '</span></div>';
      }).join(''), { w: 220, cls: 'tst-box green hidden' }) +
      I('tst-a-c-brk', 290, 206, '<div class="hd">Pact Broker</div><div class="tst-sm" id="tst-a-c-brks"></div>', { w: 220, cls: 'tst-box purple hidden' }) +
      I('tst-a-c-env', 20, 180, '<div class="hd">shared staging</div><div class="tst-sm">9 services · one broken = all blocked · feedback after merge</div>', { w: 230, cls: 'tst-box red hidden' }) +
      note('tst-a-c-n', 20, 312, 760) +
      moral('tst-a-c-moral', 'Catch breaking API changes in the provider’s own pipeline'),
    steps: [
      st(ctRender, 0, [1, 2], 'The app (<b>consumer</b>) depends on the Orders API (<b>provider</b>), built by another team.'),
      st(ctRender, 1, [0], 'A shared <b>staging</b> environment tests them together, but it is slow and fragile.'),
      st(ctRender, 2, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 'The consumer writes its <b>expectations</b>; its test runs against a mock and records a pact.'),
      st(ctRender, 3, [16], 'The pact is <b>published</b> to a broker that both teams can reach.'),
      st(ctRender, 4, [17, 18], 'The provider’s CI <b>verifies</b> the pact against the real API: all fields present.'),
      st(ctRender, 5, [9], 'The provider <b>renames</b> a field. Their own tests still pass.'),
      st(ctRender, 6, [17, 18, 19], 'Verification fails and <b>can-i-deploy</b> blocks the release. Users never see the break.'),
      st(ctRender, 7, [9], '<b>Expand, then contract</b>: add the new field, keep the old one until no consumer needs it.'),
      st(ctRender, 8, [4, 17], 'Contract tests make each service’s <b>promises</b> checkable in its own pipeline.', 3800)
    ]
  });

  /* ======================= 3. End-to-end tests and flakiness ======================= */
  var EE_PARTS = ['browser', 'web', 'API', 'database', 'payment sandbox'];
  var EE_HIST = [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1];
  var EE_N = 8, EE_P = 0.02, EE_RUNS = 30;                    /* flaky tests, chance each fails, CI runs per day */
  var EE_RED = 1 - Math.pow(1 - EE_P, EE_N);
  var EE_RETRY = 1 - Math.pow(1 - EE_P * EE_P, EE_N);
  var EE_READY = 2.3, EE_SLEEP = 2.0, EE_MAX = 4;             /* seconds: page ready, fixed sleep, axis */
  if (pct1(EE_RED) !== '14.9%' || pct1(EE_RETRY) !== '0.3%' || (EE_RED * EE_RUNS).toFixed(1) !== '4.5' ||
    EE_HIST.filter(function (h) { return !h; }).length !== 2 || !(EE_SLEEP < EE_READY)) throw new Error('e2e-flakiness: data');
  var EE_CAUSES = ['fixed sleeps', 'shared data', 'test order', 'network', 'clock', 'animations'];
  var eeP = range(5).map(function (i) { return 'tst-a-e-p' + i; });
  var eeW = range(4).map(function (i) { return 'tst-a-e-w' + i; });
  var eeC = EE_CAUSES.map(function (c, i) { return 'tst-a-e-c' + i; });
  var EE_ALL = eeP.concat(['tst-a-e-hist', 'tst-a-e-cause', 'tst-a-e-tl', 'tst-a-e-math', 'tst-a-e-n', 'tst-a-e-moral']);

  var eeRender = function (a, k) {
    var on = eeP.concat(['tst-a-e-n']);
    if (k >= 2) on.push('tst-a-e-hist');
    if (k >= 3) on.push('tst-a-e-cause');
    if (k === 4) on.push('tst-a-e-tl');
    if (k >= 5) on.push('tst-a-e-math');
    if (k >= 8) on.push('tst-a-e-moral');
    vis(a, EE_ALL, on);
    a.draw(eeW);
    eeP.forEach(function (id, i) { tone(a, id, k === 0 ? 'blue' : k === 1 ? 'amber' : 'gray'); });
    a.text('tst-a-e-p0s', k === 1 ? F('{0} s per test', 9) : 'Playwright');
    EE_HIST.forEach(function (h, i) { tone(a, 'tst-a-e-h' + i, h ? 'green' : 'red'); });
    eeC.forEach(function (id, i) { tone(a, id, k === 4 && i === 0 ? 'red' : k === 8 && i === 1 ? 'green' : 'amber'); });
    a.css('tst-a-e-tl0b', 'width', (100 * EE_SLEEP / EE_MAX) + '%');
    a.css('tst-a-e-tl1b', 'width', (100 * EE_READY / EE_MAX) + '%');
    var m = k === 5 ? ['red', F('{0} flaky tests × {1}% each → suite red in <b>{2}</b> of runs · {3} false alarms a day at {4} runs', EE_N, 100 * EE_P, pct1(EE_RED), (EE_RED * EE_RUNS).toFixed(1), EE_RUNS), EE_RED] :
      k === 6 ? ['amber', F('retry once → red in <b>{0}</b> of runs · but a real 1-in-50 bug now hides too', pct1(EE_RETRY)), EE_RETRY] :
        ['green', 'quarantine: own job, not blocking · owner + deadline · flake rate tracked', EE_RETRY];
    tone(a, 'tst-a-e-math', m[0]);
    a.text('tst-a-e-matht', m[1]);
    a.css('tst-a-e-mathb', 'width', (100 * m[2]) + '%');
    var notes = [
      ['blue', 'An <b>end-to-end</b> test drives the real system like a user: open the shop, add tea, pay. It checks that every part works together.'],
      ['amber', 'That is its strength and its cost: five systems, a real browser and the network. About 9 s per test, and many things that can go wrong.'],
      ['red', 'A test is <b>flaky</b> when the same code passes and fails on different runs. Here: 2 red runs out of 12, with no code change.'],
      ['amber', 'Common causes: fixed sleeps, shared test data, tests that depend on order, outside services, the clock and time zones, animations.'],
      ['red', F('A fixed <code>sleep({0})</code> is a guess. On a slow run the page is ready at {1} s, so the click comes too early. Waiting <b>for a condition</b> (Playwright’s <code>expect(...).to_be_visible()</code>) passes at {1} s.', EE_SLEEP, EE_READY)],
      ['red', F('Small flake rates add up: P(red) = 1 − (1 − {0})<sup>{1}</sup> = <b>{2}</b>. People learn to ignore red builds, and then they ignore real failures too.', EE_P, EE_N, pct1(EE_RED))],
      ['amber', 'Automatic <b>retries</b> make the build green again, but they also hide real intermittent bugs, like a race condition. Use them as a stop-gap, and report every retry.'],
      ['green', '<b>Quarantine</b> a flaky test: move it out of the blocking suite, give it an owner and a deadline, and track the flake rate on a dashboard.'],
      ['blue', 'Keep end-to-end tests few, for the key journeys. Give each test its own data, control the clock, and wait for conditions, never for time.']
    ];
    setNote(a, 'tst-a-e-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'e2e-flakiness', title: 'End-to-End Tests and Flakiness', pillar: 'Reliability', file: 'test_e2e_buy.py',
    tag: '<b>End-to-end</b> tests check the whole system like a user, but they are slow and can be <b>flaky</b>. Wait for conditions, isolate data, and quarantine flaky tests instead of retrying in silence.',
    code: [
      '# e2e · Playwright for Python',
      'from playwright.sync_api import (',
      '    Page, expect)',
      '',
      'def test_buy_tea(page: Page):',
      '    page.goto(SHOP_URL)',
      '    page.get_by_role("button",',
      '        name="Add tea").click()',
      '    page.get_by_role("link",',
      '        name="Cart").click()',
      '    # time.sleep(2)   <- flaky',
      '    total = page.get_by_text("¥600")',
      '    expect(total).to_be_visible()',
      '    page.get_by_role("button",',
      '        name="Pay").click()',
      '    done = page.get_by_text("Thank you")',
      '    expect(done).to_be_visible()',
      '',
      '# 8 flaky tests at 2% each:',
      '# 1 - 0.98**8        = 0.149',
      '# retry once:',
      '# 1 - (1 - 0.02**2)**8 = 0.003'
    ].join('\n'),
    html: svg(eeW.map(function (id, i) { return wire(id, 'M ' + (158 + i * 156) + ' 50 L ' + (174 + i * 156) + ' 50'); }).join('')) +
      EE_PARTS.map(function (p, i) {
        return I(eeP[i], 20 + i * 156, 22, '<div class="hd">' + p + '</div><div class="tst-sm" id="' + eeP[i] + 's"></div>', { w: 138, h: 62, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-a-e-hist', 20, 104, '<div class="hd">test_buy_tea · last 12 runs</div><div class="tst-a-hist">' + EE_HIST.map(function (h, i) {
        return '<i id="tst-a-e-h' + i + '">' + (h ? '✓' : '✗') + '</i>';
      }).join('') + '</div><div class="tst-sm">same commit every time</div>', { w: 350, cls: 'tst-box hidden' }) +
      I('tst-a-e-cause', 390, 104, '<div class="hd">usual causes</div><div class="tst-chips">' + EE_CAUSES.map(function (c, i) {
        return '<span class="tst-chip" id="' + eeC[i] + '">' + c + '</span>';
      }).join('') + '</div>', { w: 390, cls: 'tst-box hidden' }) +
      I('tst-a-e-tl', 20, 200, '<div class="tst-m">sleep(2), then click · page ready at 2.3 s → <b>FAILED</b></div><div class="tst-a-tl red"><i id="tst-a-e-tl0b" style="left:0"></i><b style="left:57.5%"></b></div>' +
        '<div class="tst-m" style="margin-top:6px">wait until visible (max 5 s) → <b>PASSED</b> at 2.3 s</div><div class="tst-a-tl green"><i id="tst-a-e-tl1b" style="left:0"></i><b style="left:57.5%"></b></div>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-a-e-math', 20, 200, '<div class="tst-m" id="tst-a-e-matht"></div><span class="tst-bar"><i id="tst-a-e-mathb"></i></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-a-e-n', 20, 316, 760) +
      moral('tst-a-e-moral', 'Few end-to-end tests, waiting for conditions, flakes owned and fixed'),
    steps: [
      st(eeRender, 0, [4, 5, 6, 7, 8, 9], 'An <b>end-to-end</b> test drives the whole system the way a user does.'),
      st(eeRender, 1, [4], 'Many moving parts make it <b>slow</b>: about 9 seconds per test.'),
      st(eeRender, 2, [4], 'A <b>flaky</b> test passes and fails on the same code. Trust in the suite starts to drop.'),
      st(eeRender, 3, [10], 'Flakiness has <b>usual causes</b>: timing, shared data, order, network and the clock.'),
      st(eeRender, 4, [10, 11, 12], 'Never <b>sleep</b> for a fixed time. Wait until the page is in the state you need.'),
      st(eeRender, 5, [18, 19], 'Eight tests that each flake 2% of the time turn the suite red in <b>14.9%</b> of runs.'),
      st(eeRender, 6, [20, 21], '<b>Retries</b> hide the noise, and also real intermittent bugs. Use them only as a stop-gap.'),
      st(eeRender, 7, [4], '<b>Quarantine</b> flaky tests with an owner and a deadline, and measure the flake rate.'),
      st(eeRender, 8, [4, 12, 16], 'Few end-to-end tests, own data, controlled time and <b>conditional waits</b>.', 3800)
    ]
  });

  /* ======================= 4. TDD and mutation testing ======================= */
  var TM_PRICE = function (age) { return age < 12 ? 500 : age >= 65 ? 800 : 1200; };
  var TM_T = [['test_child_pays_500', [[6, 500]]], ['test_adult_pays_1200', [[30, 1200]]], ['test_senior_pays_800', [[70, 800]]],
    ['test_boundaries', [[11, 500], [12, 1200], [64, 1200], [65, 800]]]];
  var TM_M = [
    ['age < 12 → age <= 12', function (g) { return g <= 12 ? 500 : g >= 65 ? 800 : 1200; }],
    ['return 500 → return 501', function (g) { return g < 12 ? 501 : g >= 65 ? 800 : 1200; }],
    ['age >= 65 → age > 65', function (g) { return g < 12 ? 500 : g > 65 ? 800 : 1200; }],
    ['return 1200 → return 0', function (g) { return g < 12 ? 500 : g >= 65 ? 800 : 0; }],
    ['age < 12 → age > 12', function (g) { return g > 12 ? 500 : g >= 65 ? 800 : 1200; }]
  ];
  var tmKilled = function (nt) {
    var cases = []; TM_T.slice(0, nt).forEach(function (t) { cases = cases.concat(t[1]); });
    return TM_M.map(function (m) { return cases.some(function (c) { return m[1](c[0]) !== c[1]; }); });
  };
  var TM_K3 = tmKilled(3), TM_K4 = tmKilled(4);
  var cnt = function (arr) { return arr.filter(Boolean).length; };
  if (!TM_T.every(function (t) { return t[1].every(function (c) { return TM_PRICE(c[0]) === c[1]; }); }) ||
    TM_K3.join() !== 'false,true,false,true,true' || cnt(TM_K3) !== 3 || cnt(TM_K4) !== 5) throw new Error('tdd-mutation: data');
  var TM_NODES = [['Red', 'write a failing test', 'red', 40, 24], ['Green', 'simplest code to pass', 'green', 220, 24], ['Refactor', 'clean up, stay green', 'blue', 130, 168]];
  var tmN = range(3).map(function (i) { return 'tst-a-t-n' + i; });
  var tmW = range(3).map(function (i) { return 'tst-a-t-w' + i; });
  var tmT = range(4).map(function (i) { return 'tst-a-t-t' + i; });
  var tmM = range(5).map(function (i) { return 'tst-a-t-m' + i; });
  var TM_ALL = tmN.concat(['tst-a-t-tests', 'tst-a-t-mut', 'tst-a-t-n', 'tst-a-t-moral']);

  var tmRender = function (a, k) {
    var on = ['tst-a-t-tests', 'tst-a-t-n'];
    if (k <= 4) on = on.concat(tmN);
    if (k >= 5) on.push('tst-a-t-mut');
    if (k >= 8) on.push('tst-a-t-moral');
    vis(a, TM_ALL, on);
    drawOnly(a, tmW, k <= 4 ? tmW : []);
    var hot = { 1: 0, 2: 1, 3: 1, 4: 2 };
    tmN.forEach(function (id, i) { if (hot[k] === i) a.add(id, 'glow'); else a.rm(id, 'glow'); });
    if (k <= 4) a.move('tst-a-t-tests', 400, 20); else a.move('tst-a-t-tests', 20, 20);
    var nt = k === 0 ? 0 : k <= 2 ? 1 : k === 3 ? 2 : k <= 6 ? 3 : 4;
    tmT.forEach(function (id, i) {
      if (i < nt) a.show(id); else a.hide(id);
      badge(a, id + 's', !(k === 1 && i === 0));
    });
    a.text('tst-a-t-testsh', k === 1 ? 'NameError: ticket_price is not defined' : k <= 4 ? 'tests, written before the code' : 'line coverage 100%');
    var killed = k >= 7 ? TM_K4 : TM_K3;
    tmM.forEach(function (id, i) { badge(a, id + 's', k === 5 ? null : killed[i], 'killed', 'survived'); });
    a.text('tst-a-t-score', k === 5 ? '' : F('mutation score <b>{0}/{1}</b> = {2}%', cnt(killed), TM_M.length, Math.round(100 * cnt(killed) / TM_M.length)));
    tone(a, 'tst-a-t-mut', k === 6 ? 'red' : k >= 7 ? 'green' : 'purple');
    var notes = [
      ['blue', '<b>Test-driven development</b> (TDD) is a short loop: write a failing test, make it pass with the simplest code, then clean up. Repeat, one small behaviour at a time.'],
      ['red', 'Kumo Cinema needs ticket prices. First write <code>test_child_pays_500</code> and run it: it <b>fails</b>, because the function does not exist yet. Seeing red proves the test can fail.'],
      ['green', 'Write the <b>simplest</b> code that passes: <code>return 500</code>. It looks silly, but the next test will force the real rule.'],
      ['green', 'Red again: <code>test_adult_pays_1200</code> fails. Add <code>if age &lt; 12</code> and both tests go green.'],
      ['blue', 'Refactor with green tests: name the prices as constants. The senior rule arrives through the same loop. 3 tests, 100% line coverage.'],
      ['purple', 'How good are those tests? <b>Mutation testing</b> (e.g. mutmut) makes small changes to the code, called <b>mutants</b>, and runs the tests against each one.'],
      ['red', F('A test failure <b>kills</b> a mutant. Here {0} of {1} are killed. The {2} survivors change the code, yet every test still passes, even at 100% coverage.', cnt(TM_K3), TM_M.length, TM_M.length - cnt(TM_K3))],
      ['green', 'The survivors point at the gap: nobody tested ages <b>12</b> and <b>65</b>. Add boundary checks and every mutant is killed.'],
      ['amber', 'Mutation testing runs the suite once per mutant, so it is slow. Run it on changed files or nightly, and read survivors as hints, not as a score to chase.']
    ];
    setNote(a, 'tst-a-t-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'tdd-mutation', title: 'TDD and Mutation Testing', pillar: 'Test quality', file: 'test_tickets.py',
    tag: '<b>TDD</b> writes the test first and watches it fail, so every test is known to bite. <b>Mutation testing</b> plants small bugs and checks that your tests catch them.',
    code: [
      '# Kumo Cinema · ticket prices',
      'CHILD, ADULT, SENIOR = 500, 1200, 800',
      '',
      'def ticket_price(age):',
      '    if age < 12:',
      '        return CHILD',
      '    if age >= 65:',
      '        return SENIOR',
      '    return ADULT',
      '',
      '# written first, one at a time (TDD)',
      'def test_child_pays_500():',
      '    assert ticket_price(6) == 500',
      'def test_adult_pays_1200():',
      '    assert ticket_price(30) == 1200',
      'def test_senior_pays_800():',
      '    assert ticket_price(70) == 800',
      '',
      '# mutation run: 3 killed, 2 survived',
      '#   survived: age <= 12, age > 65',
      'def test_boundaries():',
      '    assert ticket_price(11) == 500',
      '    assert ticket_price(12) == 1200',
      '    assert ticket_price(64) == 1200',
      '    assert ticket_price(65) == 800',
      '# mutation run: 5 killed, 0 survived'
    ].join('\n'),
    html: svg(wire('tst-a-t-w0', 'M 142 74 L 218 74') + wire('tst-a-t-w1', 'M 280 126 C 280 170, 260 200, 234 214') +
      wire('tst-a-t-w2', 'M 128 214 C 100 200, 90 170, 90 126')) +
      TM_NODES.map(function (n, i) {
        return I(tmN[i], n[3], n[4], '<div><div>' + n[0] + '</div><div class="tst-sm">' + n[1] + '</div></div>', { w: 104, h: 104, cls: 'tst-a-node ' + n[2] + ' hidden' });
      }).join('') +
      I('tst-a-t-tests', 400, 20, '<div class="hd" id="tst-a-t-testsh"></div>' + TM_T.map(function (t, i) {
        return '<div class="tst-row item hidden" style="position:static" id="' + tmT[i] + '"><span>' + t[0] + '</span><b class="tst-st" id="' + tmT[i] + 's"></b></div>';
      }).join(''), { w: 360, cls: 'tst-box hidden' }) +
      I('tst-a-t-mut', 400, 20, '<div class="hd">mutants</div>' + TM_M.map(function (m, i) {
        return '<div class="tst-row" id="' + tmM[i] + '"><span>' + m[0] + '</span><b class="tst-st" id="' + tmM[i] + 's"></b></div>';
      }).join('') + '<div class="tst-m" id="tst-a-t-score" style="margin-top:6px"></div>', { w: 380, cls: 'tst-box purple hidden' }) +
      note('tst-a-t-n', 20, 300, 760) +
      moral('tst-a-t-moral', 'A test you never saw fail may not test anything'),
    steps: [
      st(tmRender, 0, [10], '<b>TDD</b> is a tight loop: red, green, refactor.'),
      st(tmRender, 1, [11, 12], '<b>Red</b>: write the test first and watch it fail. Now you know the test can catch a problem.'),
      st(tmRender, 2, [4, 5], '<b>Green</b>: the simplest code that passes. Later tests will push the design further.'),
      st(tmRender, 3, [4, 5, 8, 13, 14], 'The next failing test forces the real rule. <b>Both tests pass</b>.'),
      st(tmRender, 4, [1, 6, 7, 15, 16], '<b>Refactor</b> while green. The senior price comes through the same loop.'),
      st(tmRender, 5, [18], '<b>Mutation testing</b> plants small bugs (mutants) and runs your tests against each.'),
      st(tmRender, 6, [18, 19], 'Two mutants <b>survive</b> at 100% coverage: the tests miss the age boundaries.'),
      st(tmRender, 7, [20, 21, 22, 23, 24, 25], 'Boundary tests <b>kill</b> every mutant. The suite now really guards the rule.'),
      st(tmRender, 8, [10, 25], 'TDD proves each test can fail; mutation testing proves the suite <b>catches bugs</b>.', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'property-based': {
      facts: [
        ['Property', 'A rule that must hold for all valid inputs, not just chosen examples.'],
        ['Hypothesis', 'The main Python library: @given with strategies such as st.text(), st.integers(), st.lists().'],
        ['Shrinking', 'After a failure, the tool searches for a smaller input that still fails and reports that.'],
        ['max_examples', 'How many inputs Hypothesis tries per test; 100 by default, set with @settings.'],
        ['Example database', 'Hypothesis saves failing inputs (in .hypothesis/) and replays them first on the next run.'],
        ['@example', 'Pins a specific input so it is always tested alongside the generated ones.']
      ],
      pitfalls: [
        'Re-implementing the code under test inside the property, so both share the same bug.',
        'Strategies that are too narrow (only ASCII letters) and miss the interesting inputs.',
        'Filtering generated data heavily with assume(), so most examples are thrown away.',
        'Dropping example tests entirely; key business cases should still be visible as examples.'
      ],
      uses: [
        'Serializers and parsers: decode(encode(x)) == x.',
        'Comparing an optimised function with a slow, obviously correct version (an oracle).',
        'Stateful testing of APIs and data structures with Hypothesis rule-based state machines.'
      ],
      interview: [
        { q: 'How do you find properties for a function?', a: 'Look for round-trips (encode/decode), invariants (output sorted, same length, totals match), idempotence (applying twice equals once) and oracles (a simple reference version). Even “it never crashes” is a useful start.' },
        { q: 'Why is shrinking important?', a: 'A random failing input can be long and noisy. Shrinking reduces it to a minimal case, which usually makes the cause obvious.' }
      ]
    },
    'contract-tests': {
      facts: [
        ['Consumer', 'The service or app that calls an API and depends on its responses.'],
        ['Provider', 'The service that offers the API.'],
        ['Consumer-driven contract', 'The consumer states the requests it makes and the parts of responses it relies on.'],
        ['Pact', 'A widely used open-source contract-testing tool, with a Pact Broker to share and verify pacts.'],
        ['can-i-deploy', 'A Pact Broker check that a version is compatible with what is deployed in an environment.'],
        ['Expand / contract', 'Add the new form, migrate consumers, then remove the old form.']
      ],
      pitfalls: [
        'Putting the provider’s business rules into contracts; contracts check the shape and meaning of the interaction.',
        'Over-specifying responses (exact values everywhere) so harmless changes break pacts; use matchers for types.',
        'Publishing pacts but never running provider verification in CI.',
        'Assuming an OpenAPI schema alone proves consumers are compatible.'
      ],
      uses: [
        'Microservice teams that deploy independently, several times a day.',
        'Mobile apps, where old app versions stay in use long after a new API ships.'
      ],
      interview: [
        { q: 'How are contract tests different from end-to-end tests?', a: 'Each side is tested on its own: the consumer against a mock, the provider by replaying the recorded requests. No shared environment is needed, feedback comes in each team’s own pipeline, and failures name the broken interaction.' },
        { q: 'How do you rename a field safely in a public API?', a: 'Expand and contract: add the new field alongside the old one, let consumers migrate, check that no contract still needs the old field, then remove it.' }
      ]
    },
    'e2e-flakiness': {
      facts: [
        ['End-to-end test', 'Drives the deployed system through its UI or API, as a user would.'],
        ['Flaky test', 'A test that passes and fails on the same code.'],
        ['Auto-waiting', 'Playwright waits for elements to be actionable, and expect() assertions retry until a timeout.'],
        ['Quarantine', 'Moving known-flaky tests to a non-blocking job, with an owner and a deadline.'],
        ['Flake math', 'P(at least one of n tests fails) = 1 − (1 − p)^n.']
      ],
      pitfalls: [
        'time.sleep() as synchronisation: too short on slow runs, wasted time on fast ones.',
        'Tests sharing one user account or one order, so parallel runs collide.',
        'Blanket automatic retries that turn real race conditions into green builds.',
        'Re-testing every edge case end-to-end instead of in unit tests.'
      ],
      uses: [
        'A small smoke suite (log in, buy, pay) after each deploy to staging and production.',
        'Flake dashboards that list tests by failure rate across recent runs.'
      ],
      interview: [
        { q: 'How do you deal with a flaky test?', a: 'Reproduce it (run it many times, in different orders), find the cause (timing, data, order, environment), fix the root cause. Until then, quarantine it with an owner and a deadline, and never just add silent retries.' },
        { q: 'Why does a small flake rate matter?', a: 'It compounds: with n flaky tests the suite fails 1 − (1 − p)^n of the time. Frequent false reds train people to ignore real failures.' }
      ]
    },
    'tdd-mutation': {
      facts: [
        ['Red, Green, Refactor', 'The TDD loop: failing test, simplest passing code, clean-up with tests green.'],
        ['Mutant', 'A copy of the code with one small change, such as < to <= or a changed constant.'],
        ['Killed / survived', 'A mutant is killed if at least one test fails; it survives if all tests pass.'],
        ['Mutation score', 'Killed mutants ÷ all mutants (minus equivalent ones).'],
        ['Equivalent mutant', 'A change that does not alter behaviour, so no test can kill it.'],
        ['Python tools', 'mutmut and cosmic-ray generate and run mutants for Python code.']
      ],
      pitfalls: [
        'Writing the code first and the test later, then never seeing the test fail.',
        'Skipping the refactor step, so TDD code piles up as quick hacks.',
        'Running mutation testing on the whole code base on every commit; it is slow.',
        'Chasing 100% mutation score, including equivalent mutants that cannot be killed.'
      ],
      uses: [
        'TDD for business rules and bug fixes: first a test that reproduces the bug, then the fix.',
        'Nightly mutation runs on core modules to find weak assertions and missing boundary tests.'
      ],
      interview: [
        { q: 'Why watch a new test fail first?', a: 'A test that has never failed may not test anything: a wrong assertion or a typo can make it always pass. Seeing it fail for the right reason proves it is connected to the behaviour.' },
        { q: 'Your code has 100% coverage. Why run mutation testing?', a: 'Coverage shows code ran; mutation testing shows the tests notice when the code is wrong. Surviving mutants point at weak assertions and missing boundary cases.' }
      ]
    }
  });
})();
