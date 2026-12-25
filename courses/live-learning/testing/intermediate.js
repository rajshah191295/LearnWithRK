/* Software Testing track: Intermediate lessons (level 'mid'): fixtures, test doubles, the test pyramid with
 * database integration tests, and what coverage means.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-m- (CSS: intermediate.css + core.css).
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
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + comma(n); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3400 };
  };
  var drawOnly = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.draw(on);
  };

  var S = [];

  /* ======================= 1. Fixtures ======================= */
  var FX_BAL = 10000, FX_DEP = 500, FX_WD = 2000;
  var FX_N = 40, FX_LOAD = 2;                   /* tests that need the rates table, seconds to load it once */
  var FX_FN = FX_N * FX_LOAD, FX_SES = FX_LOAD;
  if (FX_BAL + FX_DEP !== 10500 || FX_BAL - FX_WD !== 8000 || FX_FN !== 80 || FX_FN - FX_SES !== 78) throw new Error('fixtures: data');
  var FX_T = [['test_deposit_adds', 'account'], ['test_withdraw_logs', 'account, ledger'], ['test_fx_convert', 'rates']];
  var FX_F = [['account', 'function scope · fresh each test', 'blue'], ['ledger', 'yield · teardown closes the file', 'purple'], ['rates', 'session scope · built once', 'amber']];
  /* wires: fixture index -> test index */
  var FX_W = [[0, 0], [0, 1], [1, 1], [2, 2]];
  var fxT = range(3).map(function (i) { return 'tst-m-f-t' + i; });
  var fxF = range(3).map(function (i) { return 'tst-m-f-f' + i; });
  var fxW = FX_W.map(function (w, i) { return 'tst-m-f-w' + i; });
  var FX_ALL = fxT.concat(fxF, ['tst-m-f-tl', 'tst-m-f-n', 'tst-m-f-moral']);

  var fxRender = function (a, k) {
    var on = fxT.concat(['tst-m-f-n']);
    var nf = k === 0 ? 0 : k <= 2 ? 1 : k <= 4 ? 2 : 3;
    on = on.concat(fxF.slice(0, nf));
    if (k >= 2) on.push('tst-m-f-tl');
    if (k >= 8) on.push('tst-m-f-moral');
    vis(a, FX_ALL, on);
    drawOnly(a, fxW, fxW.filter(function (id, i) { return FX_W[i][0] < nf; }));
    fxT.forEach(function (id, i) {
      var uses = FX_W.some(function (w) { return w[1] === i && w[0] < nf; });
      a.text(id + 's', k === 0 ? 'setup copied: 4 lines' : uses ? 'gets fixtures by argument name' : 'setup copied: 4 lines');
      tone(a, id, k === 0 || !uses ? 'red' : 'green');
    });
    fxF.forEach(function (id, i) {
      if ((k === 1 && i === 0) || (k === 3 && i === 1) || (k === 5 && i === 2) || (k === 6 && i === 2)) a.add(id, 'glow'); else a.rm(id, 'glow');
      tone(a, id, k === 6 && i === 2 ? 'red' : FX_F[i][2]);
    });
    var tl = {
      2: ['blue', F('<b>test_deposit_adds</b>: new account {0} → deposit {1} → {2} · thrown away<br><b>test_withdraw_logs</b>: new account {0} → withdraw {3} → {4}', yen(FX_BAL), yen(FX_DEP), yen(FX_BAL + FX_DEP), yen(FX_WD), yen(FX_BAL - FX_WD))],
      3: ['purple', 'open ledger.csv in tmp_path → <b>yield</b> f → test runs → back in the fixture → <b>f.close()</b> (also when the test fails)'],
      4: ['purple', 'Built-in fixtures: <b>tmp_path</b> a fresh folder · <b>monkeypatch</b> set env vars and attributes, undone after · <b>capsys</b> read printed output'],
      5: ['amber', F('function scope: {0} tests × {1} s = <b>{2} s</b><br>session scope: built once = <b>{3} s</b> · {4} s saved', FX_N, FX_LOAD, FX_FN, FX_SES, FX_FN - FX_SES)],
      6: ['red', 'test_a sets <code>rates["USD"] = 0</code> on the shared object → test_fx_convert fails, but only when it runs after test_a'],
      7: ['blue', 'tests/conftest.py → account, ledger, rates<br>tests/test_account.py · tests/test_fx.py use them with no import'],
      8: ['blue', 'tests/conftest.py → account, ledger, rates<br>tests/test_account.py · tests/test_fx.py use them with no import']
    };
    if (tl[k]) { tone(a, 'tst-m-f-tl', tl[k][0]); a.text('tst-m-f-tlt', tl[k][1]); }
    var notes = [
      ['red', 'Three Kumo Bank tests each start with the same lines: make an account, open a file, load the rates. Copied setup drifts apart and hides what each test is about.'],
      ['blue', 'A <b>fixture</b> is a function marked <code>@pytest.fixture</code>. A test asks for it just by naming it as an argument; pytest builds it and passes it in.'],
      ['green', 'By default a fixture is built <b>fresh for every test</b>. One test’s deposit can never leak into another test’s balance.'],
      ['purple', 'Code after <code>yield</code> is <b>teardown</b>: it runs when the test ends, pass or fail. Fixtures can also use other fixtures, like <code>tmp_path</code>.'],
      ['purple', 'pytest ships useful fixtures. <code>tmp_path</code> gives each test its own empty folder, so file tests never collide.'],
      ['amber', F('A slow fixture can be shared with <code>scope="session"</code>: built once for the whole run. Here that saves <b>{0} s</b>.', FX_FN - FX_SES)],
      ['red', 'The price of sharing: if a test changes a shared object, later tests see the change. Results then depend on <b>test order</b>. Share only read-only things.'],
      ['blue', 'Put shared fixtures in <code>conftest.py</code>. pytest finds them for every test file in that folder and below, with no import.'],
      ['blue', 'Fixtures keep Arrange short and named, give each test a clean world, and clean up after it.']
    ];
    setNote(a, 'tst-m-f-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'fixtures', title: 'Fixtures: Shared Setup', pillar: 'pytest', file: 'conftest.py',
    tag: 'A pytest <b>fixture</b> builds what a test needs and cleans it up afterwards. Tests ask for fixtures by argument name; <b>scope</b> decides how often a fixture is rebuilt.',
    code: [
      '# conftest.py · Kumo Bank',
      'import pytest',
      '',
      '@pytest.fixture',
      'def account():',
      '    return Account("Aoi", balance=10_000)',
      '',
      '@pytest.fixture',
      'def ledger(tmp_path):',
      '    f = open(tmp_path / "ledger.csv", "w")',
      '    yield f        # the test runs here',
      '    f.close()      # teardown',
      '',
      '@pytest.fixture(scope="session")',
      'def rates():',
      '    return load_rates()   # slow: 2 s',
      '',
      '# test_account.py',
      'def test_deposit_adds(account):',
      '    account.deposit(500)',
      '    assert account.balance == 10_500',
      '',
      'def test_withdraw_logs(account, ledger):',
      '    account.withdraw(2_000, log=ledger)',
      '    assert account.balance == 8_000'
    ].join('\n'),
    html: svg(FX_W.map(function (w, i) {
      var fy = 20 + w[0] * 76 + 30, ty = 20 + w[1] * 76 + 30;
      return wire(fxW[i], 'M 470 ' + fy + ' C 420 ' + fy + ', 370 ' + ty + ', 332 ' + ty);
    }).join('')) +
      FX_T.map(function (t, i) {
        return I(fxT[i], 20, 20 + i * 76, '<div class="tst-m">' + t[0] + '(' + t[1] + ')</div><div class="tst-sm" id="' + fxT[i] + 's"></div>', { w: 310, h: 64, cls: 'tst-box hidden' });
      }).join('') +
      FX_F.map(function (f, i) {
        return I(fxF[i], 470, 20 + i * 76, '<div class="hd">@fixture ' + f[0] + '</div><div class="tst-sm">' + f[1] + '</div>', { w: 310, h: 64, cls: 'tst-box ' + f[2] + ' hidden' });
      }).join('') +
      I('tst-m-f-tl', 20, 244, '<span id="tst-m-f-tlt"></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-m-f-n', 20, 318, 760) +
      moral('tst-m-f-moral', 'Fixtures: named setup, a clean world per test, automatic cleanup'),
    steps: [
      st(fxRender, 0, [17, 18, 22], 'Copy-pasted setup in every test is long, drifts apart and hides <b>what the test is about</b>.'),
      st(fxRender, 1, [3, 4, 5, 18], 'A <b>fixture</b> builds the setup once. A test receives it just by naming it as an <b>argument</b>.'),
      st(fxRender, 2, [18, 19, 20, 22, 23, 24], 'Each test gets a <b>fresh</b> account, so tests cannot affect each other.'),
      st(fxRender, 3, [7, 8, 9, 10, 11], 'With <b>yield</b>, the code after it is teardown: the file is closed even if the test fails.'),
      st(fxRender, 4, [8, 9], 'pytest has built-in fixtures such as <b>tmp_path</b>, <b>monkeypatch</b> and <b>capsys</b>.'),
      st(fxRender, 5, [13, 14, 15], '<b>scope="session"</b> builds a slow fixture once for the whole run instead of once per test.'),
      st(fxRender, 6, [13], 'Shared fixtures must stay <b>read-only</b>, or test results start to depend on test order.'),
      st(fxRender, 7, [0], '<b>conftest.py</b> makes fixtures available to every test file in its folder, with no import.'),
      st(fxRender, 8, [3, 7, 13], 'Fixtures turn long, copied setup into <b>short, named</b> building blocks.', 3800)
    ]
  });

  /* ======================= 2. Mocks, fakes and stubs ======================= */
  var TD_ID = 7, TD_TOTAL = 3200, TD_DAY = '2026-04-01';
  var TD_DEP = [
    ['database', 'real: needs a server, slow', 'fake: in-memory dict'],
    ['mail server', 'real: sends real emails', 'mock: records the call'],
    ['clock', 'real: a new answer each run', 'stub: always ' + TD_DAY],
    ['payment API', 'real: charges a card', 'patched: returns "ok"']
  ];
  var TD_POS = [[20, 20], [580, 20], [20, 212], [580, 212]];
  var TD_KINDS = ['dummy', 'stub', 'spy', 'mock', 'fake'];
  var tdD = range(4).map(function (i) { return 'tst-m-d-d' + i; });
  var tdW = range(4).map(function (i) { return 'tst-m-d-w' + i; });
  var tdK = TD_KINDS.map(function (k, i) { return 'tst-m-d-k' + i; });
  var TD_ALL = tdD.concat(['tst-m-d-svc', 'tst-m-d-kinds', 'tst-m-d-n', 'tst-m-d-moral']);
  if (TD_KINDS.length !== 5 || TD_DEP.length !== tdD.length || TD_ID * 0 + TD_TOTAL !== 3200) throw new Error('test-doubles: data');

  var tdRender = function (a, k) {
    var on = tdD.concat(['tst-m-d-svc', 'tst-m-d-n']);
    if (k >= 1) on.push('tst-m-d-kinds');
    if (k >= 8) on.push('tst-m-d-moral');
    vis(a, TD_ALL, on);
    a.draw(tdW);
    /* which dependency is a double at step k: 0 none; stub clock at 2; fake db at 3; mock mail at 4; payment patched at 6 */
    var dbl = [k >= 3, k >= 4, k >= 2, k >= 6];
    tdD.forEach(function (id, i) {
      a.text(id + 's', dbl[i] ? TD_DEP[i][2] : TD_DEP[i][1]);
      tone(a, id, dbl[i] ? 'green' : k === 0 ? 'red' : 'gray');
      var hot = (k === 2 && i === 2) || (k === 3 && i === 0) || ((k === 4 || k === 5) && i === 1) || (k === 6 && i === 3) || (k === 7 && i === 1);
      if (hot) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    if (k === 7) { tone(a, 'tst-m-d-d1', 'red'); a.text('tst-m-d-d1s', 'real send() now needs 3 args; the mock accepts anything'); }
    if (k === 6) a.text('tst-m-d-d3s', 'patch("shop.orders.charge") ✓ · patch("shop.payments.charge") ✗ (wrong place)');
    var cur = { 2: 1, 3: 4, 4: 3, 5: 2 };
    tdK.forEach(function (id, i) {
      tone(a, id, cur[k] === i || (k === 5 && i === 0) ? 'green' : 'gray');
    });
    a.text('tst-m-d-svct', k === 0 ? 'place(order) touches 4 outside systems' :
      k >= 4 && k !== 7 ? F('place(order {0}) → saved {1} · 1 email on {2}', TD_ID, yen(TD_TOTAL), TD_DAY) : 'place(order) under test');
    tone(a, 'tst-m-d-svc', k === 7 ? 'red' : 'blue');
    var notes = [
      ['red', 'Hanabi Retail’s <code>OrderService</code> talks to a database, a mail server, the clock and a payment API. A unit test that uses the real ones is slow, flaky and sends real emails.'],
      ['blue', 'A <b>test double</b> is a stand-in for a real dependency, like a stunt double in a film. There are five common kinds, each for a different job.'],
      ['green', F('A <b>stub</b> gives canned answers. The clock always says {0}, so a test about dates gives the same result every day.', TD_DAY)],
      ['green', 'A <b>fake</b> is a small working version: an in-memory repository built on a dict. Save, then get, really works, with no server.'],
      ['green', F('A <b>mock</b> records how it was called, so the test can check the outgoing message: <code>mailer.send.assert_called_once_with("order-{0}", "{1}")</code>.', TD_ID, TD_DAY)],
      ['green', 'A <b>spy</b> records calls while still doing the real work (<code>Mock(wraps=real)</code>). A <b>dummy</b> is only there to fill an argument that the test never uses.'],
      ['amber', '<code>patch</code> replaces a name where the code under test <b>looks it up</b>. If <code>shop/orders.py</code> did <code>from shop.payments import charge</code>, patch <code>shop.orders.charge</code>.'],
      ['red', 'Over-mocking: the mail library changed, the real call now needs 3 arguments, but a loose mock accepts anything. Tests pass, production fails. Use <code>autospec=True</code> and keep a few integration tests.'],
      ['blue', 'Replace what is slow, random or outside your control. Prefer fakes and stubs for state, mocks for outgoing commands, and keep the doubles honest.']
    ];
    setNote(a, 'tst-m-d-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'test-doubles', title: 'Mocks, Fakes and Stubs', pillar: 'Isolation', file: 'test_orders.py',
    tag: 'A <b>test double</b> stands in for a slow or outside dependency. Stubs answer, fakes work in memory, mocks record calls. Too many mocks and your tests stop telling the truth.',
    code: [
      '# Hanabi Retail · order service tests',
      'from unittest.mock import Mock, patch',
      '',
      'class FakeRepo:                # fake',
      '    def __init__(self):',
      '        self.rows = {}',
      '    def save(self, o):',
      '        self.rows[o.id] = o',
      '    def get(self, i):',
      '        return self.rows[i]',
      '',
      'def test_place_saves_and_mails():',
      '    repo, mailer = FakeRepo(), Mock()',
      '    svc = OrderService(',
      '        repo, mailer,',
      '        clock=lambda: "2026-04-01")  # stub',
      '    svc.place(Order(id=7, total=3200))',
      '    assert repo.get(7).total == 3200',
      '    mailer.send.assert_called_once_with(',
      '        "order-7", "2026-04-01")',
      '',
      '@patch("shop.orders.charge",',
      '       autospec=True)',
      'def test_declined_card(charge):',
      '    charge.return_value = "declined"'
    ].join('\n'),
    html: svg(TD_POS.map(function (p, i) {
      var x1 = p[0] === 20 ? 220 : 580, y1 = p[1] + 40, x2 = p[0] === 20 ? 300 : 500, y2 = p[1] < 100 ? 140 : 180;
      return wire(tdW[i], 'M ' + x2 + ' ' + y2 + ' L ' + x1 + ' ' + y1, { cls: 'dashed', marker: 'none' });
    }).join('')) +
      TD_DEP.map(function (d, i) {
        return I(tdD[i], TD_POS[i][0], TD_POS[i][1], '<div class="hd">' + d[0] + '</div><div class="tst-sm" id="' + tdD[i] + 's"></div>', { w: 200, h: 80, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-m-d-svc', 300, 120, '<div class="hd">OrderService</div><div class="tst-sm" id="tst-m-d-svct"></div>', { w: 200, h: 80, cls: 'tst-box blue hidden' }) +
      I('tst-m-d-kinds', 240, 20, '<div class="tst-chips" style="justify-content:center">' + TD_KINDS.map(function (n, i) {
        return '<span class="tst-chip" id="' + tdK[i] + '">' + n + '</span>';
      }).join('') + '</div>', { w: 320, cls: 'hidden' }) +
      note('tst-m-d-n', 20, 304, 760) +
      moral('tst-m-d-moral', 'Double what is slow or outside; keep the doubles honest'),
    steps: [
      st(tdRender, 0, [11], 'The order service depends on <b>four outside systems</b>. Real ones make unit tests slow, flaky and dangerous.'),
      st(tdRender, 1, [1], '<b>Test doubles</b> stand in for real dependencies. Five kinds: dummy, stub, spy, mock and fake.'),
      st(tdRender, 2, [15], 'A <b>stub</b> returns a fixed answer, like a clock that is always the same day.'),
      st(tdRender, 3, [3, 4, 5, 6, 7, 8, 9], 'A <b>fake</b> is a light, working implementation: a repository kept in a dict.'),
      st(tdRender, 4, [12, 16, 17, 18, 19], 'A <b>mock</b> records calls, so the test can check that exactly one email was sent.'),
      st(tdRender, 5, [12], 'A <b>spy</b> records calls on a real object; a <b>dummy</b> just fills an unused argument.'),
      st(tdRender, 6, [21, 22, 23, 24], '<b>patch</b> the name where the code under test <b>looks it up</b>, not where it was defined.'),
      st(tdRender, 7, [18, 19, 22], 'Mocks can <b>lie</b>: if the real API changes, a loose mock still passes. Use autospec and integration tests.'),
      st(tdRender, 8, [3, 12, 15], 'Use doubles for what is <b>slow, random or outside</b> your control, and nothing more.', 3800)
    ]
  });

  /* ======================= 3. Test pyramid + database tests ======================= */
  /* layer: name, tests, seconds per test */
  var PY_L = [['unit', 1200, 0.005], ['integration', 150, 0.2], ['end-to-end', 20, 9]];
  var PY_CONE = [100, 60, 300];                 /* the ice-cream cone: same layers, other counts */
  var PY_SEC = PY_L.map(function (l) { return Math.round(l[1] * l[2]); });
  var PY_TOT = PY_SEC.reduce(function (s, v) { return s + v; }, 0);
  var PY_CSEC = PY_CONE.map(function (n, i) { return Math.round(n * PY_L[i][2]); });
  var PY_CTOT = PY_CSEC.reduce(function (s, v) { return s + v; }, 0);
  var PY_ROWS = [[7, 3200], [8, 1500]];
  var PY_SUM = PY_ROWS.reduce(function (s, r) { return s + r[1]; }, 0);
  if (PY_SEC.join() !== '6,30,180' || PY_TOT !== 216 || PY_CSEC.join() !== '1,12,2700' || PY_CTOT !== 2713 || PY_SUM !== 4700) throw new Error('pyramid-integration: data');
  var PY_W = [440, 300, 160], PY_CX = 250;      /* bottom (unit) is widest */
  var PY_Y = [196, 128, 60];
  var pyL = range(3).map(function (i) { return 'tst-m-p-l' + i; });
  var PY_ALL = pyL.concat(['tst-m-p-tot', 'tst-m-p-db', 'tst-m-p-n', 'tst-m-p-moral']);
  var PY_TONE = ['green', 'blue', 'purple'];
  var mins = function (s) { return s >= 120 ? F('{0} min', (s / 60).toFixed(1)) : F('{0} s', s); };

  var pyRender = function (a, k) {
    var on = ['tst-m-p-n'];
    var nl = k === 0 ? 3 : k <= 3 ? k : 3;
    on = on.concat(pyL.slice(0, nl));
    if (k >= 4 && k <= 5) on.push('tst-m-p-tot');
    if (k >= 6) on.push('tst-m-p-db');
    if (k >= 9) on.push('tst-m-p-moral');
    vis(a, PY_ALL, on);
    var cone = k === 5;
    pyL.forEach(function (id, i) {
      var w = cone ? PY_W[2 - i] : PY_W[i];
      a.css(id, 'width', w + 'px');
      a.move(id, PY_CX - w / 2, PY_Y[i]);
      var n = cone ? PY_CONE[i] : PY_L[i][1], s = cone ? PY_CSEC[i] : PY_SEC[i];
      a.text(id + 'v', k === 0 ? '' : F('{0} tests · {1}', comma(n), mins(s)));
      tone(a, id, cone && i === 2 ? 'red' : PY_TONE[i]);
      if (k >= 6 && i !== 1) a.add(id, 'dim'); else a.rm(id, 'dim');
      if ((k >= 1 && k <= 3 && i === k - 1) || (k >= 6 && i === 1)) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    a.text('tst-m-p-tott', cone ? F('total <b>{0}</b> · slow, flaky, late feedback', mins(PY_CTOT)) : F('total <b>{0}</b> · most checks are fast', mins(PY_TOT)));
    tone(a, 'tst-m-p-tot', cone ? 'red' : 'green');
    /* database panel: rows visible at 6, cleared at 7 */
    PY_ROWS.forEach(function (r, i) { if (k === 6) a.show('tst-m-p-r' + i); else a.hide('tst-m-p-r' + i); });
    a.text('tst-m-p-dbs', k === 6 ? F('repo.total_sales() → <b>{0}</b> ✓', PY_SUM) : k === 7 ? 'next test: a brand-new empty database' : 'SQLite here · PostgreSQL in production');
    tone(a, 'tst-m-p-db', k === 8 ? 'amber' : 'blue');
    var notes = [
      ['blue', 'The <b>test pyramid</b>: many small tests at the bottom, fewer bigger tests above. Each layer checks something the others cannot.'],
      ['green', F('<b>Unit</b> tests: {0} of them, {1} s each, {2} s in total. They check logic in isolation.', comma(PY_L[0][1]), PY_L[0][2], PY_SEC[0])],
      ['blue', F('<b>Integration</b> tests check that your code works with real parts: SQL against a real database, files, queues. {0} tests, {1} s.', PY_L[1][1], PY_SEC[1])],
      ['purple', F('<b>End-to-end</b> tests drive the whole system like a user. Only {0}, but they take {1}: slow, so keep them for key journeys.', PY_L[2][1], mins(PY_SEC[2]))],
      ['green', F('The whole suite runs in {0}. Most failures show up in the fast layers, seconds after a change.', mins(PY_TOT))],
      ['red', F('The <b>ice-cream cone</b>: mostly end-to-end tests and few unit tests. The suite takes {0}, breaks for random reasons, and nobody runs it before pushing.', mins(PY_CTOT))],
      ['blue', F('Zoom into the middle layer. This integration test runs <b>real SQL</b> on an in-memory SQLite database: two orders saved, total {0}.', yen(PY_SUM))],
      ['blue', 'The <code>db</code> fixture builds a <b>fresh database for every test</b> and closes it after. With a big server database, teams instead wrap each test in a transaction and roll it back.'],
      ['amber', 'SQLite is not your production database: types, JSON functions and locking differ. Run the same tests against the <b>real engine</b>, for example PostgreSQL in a container in CI.'],
      ['blue', 'Many fast tests, some integration, few end-to-end. And integration tests that talk to a real database, cleaned between tests.']
    ];
    setNote(a, 'tst-m-p-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'pyramid-integration', title: 'The Test Pyramid and Database Tests', pillar: 'Strategy', file: 'test_repo.py',
    tag: 'Keep <b>many fast unit tests</b>, fewer integration tests and a few end-to-end tests. Integration tests prove your code really works with a <b>real database</b>, cleaned between tests.',
    code: [
      '# suite: 1200 unit · 150 integ · 20 e2e',
      '# integration test · real SQL in memory',
      'import sqlite3, pytest',
      'from shop.repo import OrderRepo',
      '',
      '@pytest.fixture',
      'def db():',
      '    con = sqlite3.connect(":memory:")',
      '    con.execute("CREATE TABLE orders"',
      '        "(id INTEGER PRIMARY KEY,"',
      '        " total INTEGER)")',
      '    yield con',
      '    con.close()   # fresh DB per test',
      '',
      'def test_repo_round_trip(db):',
      '    repo = OrderRepo(db)',
      '    repo.save(7, 3200)',
      '    repo.save(8, 1500)',
      '    assert repo.total_sales() == 4700',
      '',
      '# CI: same tests on PostgreSQL',
      '# in a container (service / compose)'
    ].join('\n'),
    html:
      PY_L.map(function (l, i) {
        return I(pyL[i], PY_CX - PY_W[i] / 2, PY_Y[i], '<span>' + l[0] + '</span><b id="' + pyL[i] + 'v"></b>', { w: PY_W[i], h: 58, cls: 'tst-m-layer ' + PY_TONE[i] + ' hidden' });
      }).join('') +
      I('tst-m-p-tot', 30, 268, '<span id="tst-m-p-tott"></span>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-m-p-db', 500, 20, '<div class="hd">orders · sqlite3 :memory:</div><table class="tst-m-db"><tr><th>id</th><th>total</th></tr>' +
        PY_ROWS.map(function (r, i) { return '<tr id="tst-m-p-r' + i + '" class="item hidden" style="position:static"><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') +
        '</table><div class="tst-sm" id="tst-m-p-dbs" style="margin-top:8px"></div>', { w: 280, cls: 'tst-box blue hidden' }) +
      note('tst-m-p-n', 20, 316, 760) +
      moral('tst-m-p-moral', 'Many fast tests, some integration, a few end-to-end'),
    steps: [
      st(pyRender, 0, [0], 'The <b>test pyramid</b>: lots of small tests at the bottom, few big ones at the top.'),
      st(pyRender, 1, [0], '<b>Unit</b> tests form the base: thousands of them, a few milliseconds each.'),
      st(pyRender, 2, [0], '<b>Integration</b> tests check your code together with real parts, such as a database.'),
      st(pyRender, 3, [0], '<b>End-to-end</b> tests run the whole system like a user. Powerful, but slow, so keep few.'),
      st(pyRender, 4, [0], 'The whole suite runs in under <b>4 minutes</b>, and most problems appear in seconds.'),
      st(pyRender, 5, [0], 'Turned upside down it becomes the <b>ice-cream cone</b>: a 45-minute suite nobody waits for.'),
      st(pyRender, 6, [14, 15, 16, 17, 18], 'An <b>integration test</b> runs real SQL. Save two orders, read the total back: 4,700.'),
      st(pyRender, 7, [5, 6, 7, 11, 12], 'The fixture gives every test a <b>fresh database</b>, so tests never see each other’s rows.'),
      st(pyRender, 8, [20, 21], 'For <b>parity</b>, run the same tests on the real engine (e.g. PostgreSQL) in a CI container.'),
      st(pyRender, 9, [0], 'Shape your suite like a pyramid, and make integration tests <b>real and clean</b>.', 3800)
    ]
  });

  /* ======================= 4. Coverage ======================= */
  var CV_SRC = ['def shipping(total, member):', '    fee = 500', '    if total >= 5000 or member:', '        fee = 0', '    return fee'];
  var CV_RUN = [[0, 1, 2, 3, 4], [0, 1, 2, 4]];                 /* lines run by test 1 (6000) and test 2 (1000) */
  var CV_BR = [['T'], ['F']];
  var CV_SHIP = function (total, member) { return total >= 5000 || member ? 0 : 500; };
  var CV_BUG = function (total, member) { return total > 5000 || member ? 0 : 500; };
  var cvLines = function (n) {
    var s = {}; CV_RUN.slice(0, n).forEach(function (r) { r.forEach(function (l) { s[l] = 1; }); }); return Object.keys(s).length;
  };
  var cvBr = function (n) {
    var s = {}; CV_BR.slice(0, n).forEach(function (r) { r.forEach(function (b) { s[b] = 1; }); }); return Object.keys(s).length;
  };
  if (cvLines(1) !== 5 || cvBr(1) !== 1 || cvLines(2) !== 5 || cvBr(2) !== 2 || CV_SHIP(6000, false) !== 0 || CV_SHIP(1000, false) !== 500 ||
    CV_BUG(6000, false) !== 0 || CV_BUG(1000, false) !== 500 || CV_SHIP(5000, false) !== 0 || CV_BUG(5000, false) !== 500 ||
    CV_SHIP(100, true) !== 0) throw new Error('coverage: data');
  var CV_T = [['test_big_order_ships_free', 'shipping(6000, False) == 0'], ['test_small_order_pays', 'shipping(1000, False) · no assert!']];
  var cvL = range(CV_SRC.length).map(function (i) { return 'tst-m-c-s' + i; });
  var CV_ALL = ['tst-m-c-src', 'tst-m-c-t0', 'tst-m-c-t1', 'tst-m-c-rep', 'tst-m-c-n', 'tst-m-c-moral'];
  var pc = function (n, d) { return Math.round(100 * n / d) + '%'; };

  var cvRender = function (a, k) {
    var nt = k === 0 ? 0 : k <= 2 ? 1 : 2;
    var on = ['tst-m-c-src', 'tst-m-c-n'];
    if (nt >= 1) on.push('tst-m-c-t0', 'tst-m-c-rep');
    if (nt >= 2) on.push('tst-m-c-t1');
    if (k >= 8) on.push('tst-m-c-moral');
    vis(a, CV_ALL, on);
    var ran = {}; CV_RUN.slice(0, nt).forEach(function (r) { r.forEach(function (l) { ran[l] = 1; }); });
    cvL.forEach(function (id, i) {
      a.rm(id + 'g', 'on half');
      if (ran[i]) a.add(id + 'g', i === 2 && k >= 2 && cvBr(nt) < 2 ? 'half' : 'on');
      a.rm(id, 'hot');
    });
    if (k === 5) a.add('tst-m-c-s2', 'hot');
    if (k === 6) a.add('tst-m-c-s2', 'hot');
    if (k === 4) a.add('tst-m-c-s4', 'hot');
    a.text('tst-m-c-s2c', k === 5 ? '    if total > 5000 or member:' : CV_SRC[2]);
    var lineP = pc(cvLines(nt), CV_SRC.length), brP = pc(cvBr(nt), 2);
    a.text('tst-m-c-rl', lineP);
    a.text('tst-m-c-rb', k >= 2 ? brP : '–');
    a.css('tst-m-c-rlb', 'width', nt ? lineP : '0%');
    a.css('tst-m-c-rbb', 'width', k >= 2 ? brP : '0%');
    badgeT(a, 'tst-m-c-t0s', true);
    badgeT(a, 'tst-m-c-t1s', true);
    tone(a, 'tst-m-c-t1', k === 4 ? 'red' : 'green');
    tone(a, 'tst-m-c-rep', k >= 4 && k <= 6 ? 'red' : 'green');
    a.text('tst-m-c-rept', k === 4 ? 'still 100% if return fee became return 0' : k === 5 ? 'still 100% with > instead of >=' :
      k === 6 ? 'still 100%: member=True never tried' : k >= 7 ? 'shows what never ran, not what is checked' : '');
    var notes = [
      ['blue', '<b>Coverage</b> tools (coverage.py, or pytest-cov with <code>--cov</code>) record which lines run while the tests run. Here is a small shipping-fee function.'],
      ['green', F('One test with a big order runs <b>every line</b>: line coverage {0}. Does that mean the function is fully tested?', pc(cvLines(1), CV_SRC.length))],
      ['amber', F('Add <code>--cov-branch</code>. The <code>if</code> was only ever true: branch coverage is <b>{0}</b>. The “not free” path never ran.', pc(cvBr(1), 2))],
      ['green', 'A second test with a small order takes the other branch. The report now says <b>100% lines, 100% branches</b>.'],
      ['red', 'But <code>test_small_order_pays</code> has <b>no assert</b>. Coverage counts code that <b>ran</b>, not code that was <b>checked</b>. A wrong fee would still pass.'],
      ['red', F('Change <code>&gt;=</code> to <code>&gt;</code>: an order of exactly {0} now pays {1} shipping. Every test passes and coverage stays 100%, because nobody tested the boundary.', yen(5000), yen(CV_BUG(5000, false)))],
      ['red', 'Branch coverage counts the two outcomes of the <code>if</code>, not each condition inside it. <code>member=True</code> was never tried, and the report cannot tell you.'],
      ['amber', 'So read coverage the other way round: <b>uncovered lines are surely untested</b>. Use it to find gaps, set a sensible floor (many teams use about 80%), and check <b>diff coverage</b> on new code.'],
      ['blue', 'Coverage shows what never ran. Only assertions on the right cases, boundaries included, show that the code is correct.']
    ];
    setNote(a, 'tst-m-c-n', notes[k][0], notes[k][1]);
  };
  var badgeT = function (a, id, pass) { a.text(id, pass ? 'PASSED' : 'FAILED'); tone(a, id, pass ? 'green' : 'red'); };

  S.push({
    level: 'mid', id: 'coverage', title: 'Coverage: What It Means and What It Doesn’t', pillar: 'Metrics', file: 'test_shipping.py',
    tag: '<b>Coverage</b> tells you which code ran during the tests, not whether it was checked. Use it to find <b>untested code</b>, never as proof of quality.',
    code: [
      '# shop/shipping.py · Hanabi Retail',
      'def shipping(total, member):',
      '    fee = 500',
      '    if total >= 5000 or member:',
      '        fee = 0',
      '    return fee',
      '',
      '# tests/test_shipping.py',
      'def test_big_order_ships_free():',
      '    assert shipping(6000, False) == 0',
      '',
      'def test_small_order_pays():',
      '    shipping(1000, False)   # no assert!',
      '',
      '# $ pytest --cov=shop --cov-branch',
      '# Name             Stmts Miss Branch Cover',
      '# shop/shipping.py     5    0      2  100%',
      '',
      '# missing: total == 5000, member=True'
    ].join('\n'),
    html:
      I('tst-m-c-src', 20, 20, '<div class="hd">shop/shipping.py</div>' + CV_SRC.map(function (l, i) {
        return '<div class="tst-m-code" id="' + cvL[i] + '"><span class="tst-m-gut" id="' + cvL[i] + 'g"></span><span id="' + cvL[i] + 'c">' + l + '</span></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      CV_T.map(function (t, i) {
        return I('tst-m-c-t' + i, 420, 20 + i * 70, '<div class="tst-row" style="margin:0"><span>' + t[0] + '</span><b class="tst-st" id="tst-m-c-t' + i + 's"></b></div><div class="tst-sm">' + t[1] + '</div>', { w: 360, cls: 'tst-box green hidden' });
      }).join('') +
      I('tst-m-c-rep', 20, 196, '<div class="hd">coverage report</div>' +
        '<div class="tst-m">lines <b id="tst-m-c-rl"></b></div><span class="tst-bar"><i id="tst-m-c-rlb"></i></span>' +
        '<div class="tst-m" style="margin-top:6px">branches <b id="tst-m-c-rb"></b></div><span class="tst-bar"><i id="tst-m-c-rbb"></i></span>' +
        '<div class="tst-sm" id="tst-m-c-rept" style="margin-top:4px"></div>', { w: 380, cls: 'tst-box hidden' }) +
      note('tst-m-c-n', 420, 160, 360) +
      moral('tst-m-c-moral', 'Coverage finds untested code; it cannot prove tested code'),
    steps: [
      st(cvRender, 0, [1, 2, 3, 4, 5], '<b>Coverage</b> records which lines of code run while the tests run.'),
      st(cvRender, 1, [8, 9], 'One test runs <b>every line</b>: 100% line coverage already.'),
      st(cvRender, 2, [3, 14], '<b>Branch coverage</b> also checks both ways out of each <code>if</code>. Only one was taken: 50%.'),
      st(cvRender, 3, [11, 12, 15, 16], 'A second test takes the other branch: <b>100% lines and branches</b>.'),
      st(cvRender, 4, [11, 12], 'Yet that test has <b>no assert</b>. Code that ran is not code that was checked.'),
      st(cvRender, 5, [3, 18], 'A boundary bug (<b>&gt;</b> instead of <b>&gt;=</b>) passes every test at 100% coverage.'),
      st(cvRender, 6, [3, 18], 'The <b>member</b> condition was never true, and branch coverage cannot see that.'),
      st(cvRender, 7, [14, 15, 16], 'Use coverage to <b>find gaps</b>: a floor for the project and diff coverage for new code.'),
      st(cvRender, 8, [9, 18], 'Coverage shows what <b>never ran</b>. Good assertions show what is <b>right</b>.', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fixtures': {
      facts: [
        ['@pytest.fixture', 'Marks a function whose return (or yield) value tests receive by argument name.'],
        ['yield fixture', 'Code before yield is setup, code after it is teardown; teardown runs even if the test fails.'],
        ['scope', 'function (default), class, module, package or session: how often the fixture is rebuilt.'],
        ['conftest.py', 'Fixtures here are visible to all tests in the folder and its subfolders, with no import.'],
        ['Built-ins', 'tmp_path, monkeypatch, capsys, caplog and request are provided by pytest.'],
        ['autouse=True', 'Applies a fixture to every test in scope without naming it; use sparingly.']
      ],
      pitfalls: [
        'Session-scoped fixtures that tests modify, so results depend on test order.',
        'Deep chains of fixtures that hide what a test really sets up.',
        'autouse fixtures that surprise readers by changing global state.',
        'Teardown written after a return instead of after yield, so it never runs.'
      ],
      uses: [
        'A session-scoped database container plus a function-scoped transaction rolled back per test.',
        'monkeypatch to set environment variables like API keys for one test only.',
        'tmp_path for any test that writes files, so runs never collide.'
      ],
      interview: [
        { q: 'When would you use scope="session"?', a: 'For expensive, read-only resources like a loaded reference table or a started container. Anything tests modify should stay function-scoped, or be reset per test.' },
        { q: 'How do you guarantee cleanup in a fixture?', a: 'Use yield: put teardown after the yield (or use request.addfinalizer). pytest runs it after the test, whether it passed or failed.' }
      ]
    },
    'test-doubles': {
      facts: [
        ['Dummy', 'Passed only to fill a parameter; never used.'],
        ['Stub', 'Returns canned answers to calls made during the test.'],
        ['Spy', 'Records calls while doing real or partial work.'],
        ['Mock', 'Records calls so the test can verify the interactions it expects.'],
        ['Fake', 'A working but simplified implementation, e.g. an in-memory repository.'],
        ['autospec', 'create_autospec / patch(autospec=True) makes a mock reject calls the real signature would reject.']
      ],
      pitfalls: [
        'Patching where a name is defined instead of where the code under test looks it up.',
        'Mocking types you do not own without autospec, so API changes go unnoticed.',
        'Asserting on every internal call, which makes tests break on harmless refactors.',
        'Mocking so much that the test only checks the mocks talking to each other.'
      ],
      uses: [
        'Freezing time with a stub clock (or a library such as freezegun) for date logic.',
        'Fake repositories for fast service-layer tests, with a few integration tests for the real one.',
        'Mocks to check that an email, event or payment call is made exactly once.'
      ],
      interview: [
        { q: 'Mock or fake: which do you prefer?', a: 'For state (repositories, caches) a fake keeps tests about behaviour and survives refactors. For outgoing commands with no return value, such as sending an email, a mock is the simple way to check the call happened.' },
        { q: 'Why does patch("payments.charge") sometimes not work?', a: 'Because the module under test imported the function into its own namespace with from ... import. You must patch the name where it is looked up, e.g. "shop.orders.charge".' }
      ]
    },
    'pyramid-integration': {
      facts: [
        ['Test pyramid', 'Many unit tests, fewer integration tests, few end-to-end tests (idea popularised by Mike Cohn).'],
        ['Integration test', 'Checks your code working with a real dependency: database, file system, queue, another module.'],
        ['End-to-end test', 'Drives the whole deployed system through its UI or public API.'],
        ['Ice-cream cone', 'Anti-pattern: mostly slow end-to-end and manual tests, few unit tests.'],
        ['Test containers', 'Start the real database engine in a container for tests, e.g. Testcontainers or a CI service container.']
      ],
      pitfalls: [
        'Testing SQL only against SQLite when production runs PostgreSQL or MySQL.',
        'Integration tests that share one database and leave rows behind for the next test.',
        'Re-testing every business rule end-to-end instead of in fast unit tests.',
        'Treating the pyramid as a strict ratio; it is a guide to cost and speed, not a quota.'
      ],
      uses: [
        'Repository and migration tests running against a containerised database in CI.',
        'A handful of end-to-end smoke tests after each deploy.'
      ],
      interview: [
        { q: 'Why not test everything end-to-end? It is the most realistic.', a: 'End-to-end tests are slow, flaky and give vague failures. Fast lower-level tests find most bugs in seconds and point at the cause; keep end-to-end for the key user journeys.' },
        { q: 'How do you isolate database integration tests?', a: 'Give each test a clean state: a fresh in-memory database, a per-test transaction rolled back at the end, or truncating tables between tests. Never rely on rows from another test.' }
      ]
    },
    'coverage': {
      facts: [
        ['Line (statement) coverage', 'Share of statements that ran at least once during the tests.'],
        ['Branch coverage', 'Share of possible jumps (e.g. both outcomes of an if) that were taken; --cov-branch in pytest-cov.'],
        ['coverage.py / pytest-cov', 'The standard Python tools; pytest --cov=pkg --cov-report=term-missing lists missed lines.'],
        ['Diff coverage', 'Coverage of only the lines changed in a pull request, e.g. with the diff-cover tool.'],
        ['Goodhart’s law', 'When a measure becomes a target, it stops being a good measure; true of coverage quotas.']
      ],
      pitfalls: [
        'Tests without assertions that raise coverage but check nothing.',
        'Chasing 100% with tests of trivial getters while the risky boundaries stay untested.',
        'Reading 100% branch coverage as “every condition tested”: compound conditions can hide untested parts.',
        'A hard coverage gate on legacy code that blocks every small fix.'
      ],
      uses: [
        'term-missing reports in code review to spot untested error paths.',
        'A floor (for example 80%) on the whole project plus a higher bar on new code.'
      ],
      interview: [
        { q: 'Your project has 95% coverage. Is it well tested?', a: 'Not necessarily. Coverage shows code that ran, not that results were checked or that boundaries and error cases were tried. I would look at assertion quality, boundary tests and, if possible, mutation testing.' },
        { q: 'What is coverage actually good for?', a: 'Finding code no test touches at all, and keeping new changes from arriving without tests (diff coverage).' }
      ]
    }
  });
})();
