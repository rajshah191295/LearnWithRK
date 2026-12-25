/* Software Testing track: Foundations lessons (level 'core'): why test, Arrange-Act-Assert, unit tests and
 * assertions, naming tests.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k, so jumping lands on the same
 * picture as playback. Numbers on stage come from fixed data with a check that throws if it drifts.
 * Every class and id starts with tst- (shared CSS in core.css). People, companies and figures are fictional examples. */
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
  /* fill {0} {1} … so a whole sentence stays one string for translation */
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
  var badge = function (a, id, res) {
    a.text(id, res === null ? '–' : res ? 'PASSED' : 'FAILED');
    tone(a, id, res === null ? 'gray' : res ? 'green' : 'red');
  };

  var S = [];

  /* ======================= 1. Why we test ======================= */
  /* the shop rule: 10% off with SAKURA10, at most ¥1,000 off */
  var W_BUG = function (total) { return total - Math.max(Math.floor(total / 10), 1000); };
  var W_FIX = function (total) { return total - Math.min(Math.floor(total / 10), 1000); };
  var W_T = [[5000, true, 4500], [20000, true, 19000], [5000, false, 5000]];   /* total, uses code, expected */
  var W_RUN = function (fn) { return W_T.map(function (t) { return (t[1] ? fn(t[0]) : t[0]) === t[2]; }); };
  var W_RB = W_RUN(W_BUG), W_RF = W_RUN(W_FIX);
  var W_COST = [1, 5, 20, 100];                         /* illustrative relative cost to fix */
  var W_FAILS = W_RB.filter(function (r) { return !r; }).length;
  if (W_BUG(5000) !== 4000 || W_FIX(5000) !== 4500 || W_RB.join() !== 'false,false,true' || W_RF.join() !== 'true,true,true' ||
    W_FAILS !== 2 || W_COST[3] / W_COST[0] !== 100) throw new Error('why-test: data');

  var W_STAGES = [['Laptop', 'seconds later'], ['CI', 'minutes later'], ['Staging', 'days later'], ['Production', 'weeks later']];
  var wS = range(4).map(function (i) { return 'tst-c-w-s' + i; });
  var wW = range(3).map(function (i) { return 'tst-c-w-w' + i; });
  var W_ALL = wS.concat(wW, ['tst-c-w-fn', 'tst-c-w-tp', 'tst-c-w-n', 'tst-c-w-moral']);
  var W_NAMES = ['test_sakura10_takes_10_percent_off', 'test_discount_is_capped_at_1000', 'test_no_code_means_full_price'];

  var wRender = function (a, k) {
    var on = ['tst-c-w-fn', 'tst-c-w-n'];
    if (k >= 2) on = on.concat(wS, wW);
    if (k >= 4) on.push('tst-c-w-tp');
    if (k >= 8) on.push('tst-c-w-moral');
    vis(a, W_ALL, on);
    if (k >= 2) a.draw(wW);
    /* the function card */
    if (k === 0) {
      a.text('tst-c-w-fnt', F('Rule: 10% off with <b>SAKURA10</b>.<br>{0} + SAKURA10 → <b>{1}</b>', yen(5000), yen(4500)));
      tone(a, 'tst-c-w-fn', 'green');
    } else if (k <= 5) {
      a.text('tst-c-w-fnt', F('New rule: at most {0} off. One edit: <code>max</code> where <code>min</code> was meant.<br>{1} + SAKURA10 → <b>{2}</b>', yen(1000), yen(5000), yen(W_BUG(5000))));
      tone(a, 'tst-c-w-fn', k === 1 ? 'amber' : 'red');
    } else {
      a.text('tst-c-w-fnt', F('Fixed: <code>min(total // 10, 1000)</code>.<br>{0} + SAKURA10 → <b>{1}</b>', yen(5000), yen(W_FIX(5000))));
      tone(a, 'tst-c-w-fn', 'green');
    }
    /* the pipeline */
    wS.forEach(function (id, i) {
      a.css(id + 'b', 'width', k >= 3 ? (100 * W_COST[i] / W_COST[3]) + '%' : '0%');
      a.text(id + 'v', k >= 3 ? F('cost to fix ×{0}', W_COST[i]) : '');
      var t = 'gray', s = 'no check here';
      if (k === 2 || k === 3) { if (i === 3) { t = 'red'; s = 'a customer finds the bug'; } else s = 'bug passes through'; }
      if (k >= 5) { if (i === 0) { t = 'green'; s = 'tests catch it here'; } else s = 'never reaches here'; }
      tone(a, id, t);
      a.text(id + 'x', s);
      if (k >= 5 && i > 0) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
    if (k === 3) a.add('tst-c-w-s3', 'glow'); else a.rm('tst-c-w-s3', 'glow');
    if (k >= 5) a.add('tst-c-w-s0', 'glow'); else a.rm('tst-c-w-s0', 'glow');
    /* the tests */
    W_NAMES.forEach(function (n, i) {
      badge(a, 'tst-c-w-r' + i + 's', k === 4 ? null : k === 5 ? W_RB[i] : W_RF[i]);
      tone(a, 'tst-c-w-r' + i, k === 8 ? 'blue' : '');
    });
    var notes = [
      ['blue', F('Hanabi Retail’s checkout: {0} with SAKURA10 costs <b>{1}</b>. Everyone has checked it by hand once.', yen(5000), yen(4500))],
      ['amber', F('Marketing adds a cap: at most {0} off. A developer types <code>max</code> instead of <code>min</code>. Now every SAKURA10 order gets at least {0} off.', yen(1000))],
      ['red', 'With no tests, nothing stops the change. It looks fine in review, passes CI (there is nothing to run) and ships.'],
      ['red', F('The later a bug is found, the more it costs: logs, a rollback, refunds, a meeting. Here production is <b>×{0}</b> the cost of the laptop (illustrative numbers).', W_COST[3] / W_COST[0])],
      ['blue', 'Now write down what “correct” means, as three small tests. Each one calls the function with fixed inputs and checks the answer.'],
      ['green', F('Run <code>pytest</code> on the laptop: <b>{0} failed</b>, 1 passed, in well under a second. The bug never leaves the machine.', W_FAILS)],
      ['green', 'Change <code>max</code> to <code>min</code> and run again: <b>3 passed</b>. The tests now guard this rule forever.'],
      ['green', 'Next month someone rewrites the rule to support more codes. If the 3 tests stay green, the old behaviour is safe. Tests are a <b>safety net</b> for change.'],
      ['blue', 'Read the test names out loud: they are the rule, written down. Tests are <b>documentation that checks itself</b>.']
    ];
    setNote(a, 'tst-c-w-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'why-test', title: 'Why We Test', pillar: 'Basics', file: 'test_checkout.py',
    tag: 'A test is a small program that checks your program. It catches a bug <b>minutes</b> after you write it, when it is cheapest to fix, and lets you change code without fear.',
    code: [
      '# Hanabi Retail · checkout rule',
      '# 10% off with SAKURA10, max ¥1,000 off',
      'def final_price(total, code=None):',
      '    if code == "SAKURA10":',
      '        off = max(total // 10, 1000)',
      '        return total - off',
      '    return total',
      '',
      '# test_checkout.py',
      'def test_sakura10_takes_10_percent_off():',
      '    got = final_price(5000, "SAKURA10")',
      '    assert got == 4500',
      '',
      'def test_discount_is_capped_at_1000():',
      '    got = final_price(20000, "SAKURA10")',
      '    assert got == 19000',
      '',
      'def test_no_code_means_full_price():',
      '    assert final_price(5000) == 5000',
      '',
      '# $ pytest -q',
      '# FF.   2 failed, 1 passed',
      '# fix: max(...) -> min(...)',
      '# ...   3 passed'
    ].join('\n'),
    html: svg(wW.map(function (id, i) { return wire(id, 'M ' + (195 + i * 195) + ' 62 L ' + (213 + i * 195) + ' 62'); }).join('')) +
      wS.map(function (id, i) {
        return I(id, 20 + i * 195, 14, '<div class="hd">' + W_STAGES[i][0] + '</div><div class="tst-sm">' + W_STAGES[i][1] + '</div>' +
          '<div class="tst-sm" id="' + id + 'x"></div><span class="tst-bar"><i id="' + id + 'b"></i></span><b class="tst-m" id="' + id + 'v"></b>',
          { w: 172, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-c-w-fn', 20, 168, '<div class="hd">final_price(total, code)</div><div id="tst-c-w-fnt"></div>', { w: 360, cls: 'tst-box hidden' }) +
      I('tst-c-w-tp', 400, 168, '<div class="hd">test_checkout.py</div>' + W_NAMES.map(function (n, i) {
        return '<div class="tst-row" id="tst-c-w-r' + i + '"><span>' + n + '</span><b class="tst-st" id="tst-c-w-r' + i + 's">–</b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      note('tst-c-w-n', 20, 312, 760) +
      moral('tst-c-w-moral', 'Find bugs early, change code without fear'),
    steps: [
      st(wRender, 0, [2, 3, 5, 6], 'A tiny checkout rule: <b>10% off</b> with the code SAKURA10. It works, and someone once checked it by hand.'),
      st(wRender, 1, [1, 4], 'A new rule caps the discount at ¥1,000. One wrong word, <b>max</b> instead of <b>min</b>, and the shop gives away too much.'),
      st(wRender, 2, [4, 5], 'With <b>no tests</b>, the bug passes every stage and reaches customers. Someone notices weeks later in the sales numbers.'),
      st(wRender, 3, [4], 'The <b>later</b> a bug is found, the more it costs to fix: more people, more data to repair, more trust lost.'),
      st(wRender, 4, [8, 9, 10, 11, 13, 14, 15, 17, 18], 'A <b>test</b> writes down what correct means: fixed inputs and the answer we expect.'),
      st(wRender, 5, [20, 21], 'pytest runs the tests on the laptop. <b>Two fail</b>, so the bug is caught seconds after it was typed.'),
      st(wRender, 6, [4, 22, 23], 'Fix it and run again: <b>all green</b>. The tests now protect this rule from every future change.'),
      st(wRender, 7, [9, 13, 17], 'Tests are a <b>safety net</b>: you can rewrite the code later, and green tests tell you the behaviour still holds.'),
      st(wRender, 8, [9, 13, 17], 'The test names read like the rule itself. Fast feedback, a safety net and <b>living documentation</b>.', 3800)
    ]
  });

  /* ======================= 2. Arrange, Act, Assert ======================= */
  var A_ITEMS = [['tea', 300, 2], ['mochi', 150, 1]];   /* name, price, qty */
  var A_TOTAL = A_ITEMS.reduce(function (s, it) { return s + it[1] * it[2]; }, 0);
  if (A_TOTAL !== 750) throw new Error('arrange-act-assert: data');
  var A_PH = [['Arrange', 'Given', 'blue'], ['Act', 'When', 'amber'], ['Assert', 'Then', 'green']];
  var aP = range(3).map(function (i) { return 'tst-c-a-p' + i; });
  var aBody = range(3).map(function (i) { return 'tst-c-a-p' + i + 'c'; });
  var A_ALL = aP.concat(['tst-c-a-res', 'tst-c-a-mess', 'tst-c-a-split', 'tst-c-a-n', 'tst-c-a-moral']);
  var A_SPLIT = ['test_total_adds_line_prices', 'test_empty_cart_total_is_zero', 'test_remove_drops_the_line'];
  var A_MESS = ['A', 'Act', 'Assert', 'Act', 'Assert', 'Act', 'Assert'];

  var aRender = function (a, k) {
    var on = aP.concat(['tst-c-a-n']);
    if (k >= 3 && k <= 4) on.push('tst-c-a-res');
    if (k === 5) on.push('tst-c-a-mess');
    if (k >= 6) on.push('tst-c-a-split');
    if (k >= 8) on.push('tst-c-a-moral');
    vis(a, A_ALL, on);
    /* phase bodies: 0 empty, 1 arrange, 2 + act, 3+ all */
    var filled = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3;
    aBody.forEach(function (id, i) { if (i < filled) a.show(id); else a.hide(id); });
    a.text('tst-c-a-p0g', k >= 4 ? 'Given' : '');
    a.text('tst-c-a-p1g', k >= 4 ? 'When' : '');
    a.text('tst-c-a-p2g', k >= 4 ? 'Then' : '');
    aP.forEach(function (id, i) {
      if (k === i + 1) a.add(id, 'glow'); else a.rm(id, 'glow');
      if (k === 5 || k === 7 && i !== 0) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
    if (k === 7) a.add('tst-c-a-p0', 'glow');
    tone(a, 'tst-c-a-res', 'green');
    a.text('tst-c-a-rest', F('<b>{0} == {0}</b> · PASSED', A_TOTAL));
    var notes = [
      ['blue', 'Every clear test has the same three parts, in the same order. Blank lines or comments between them make the shape easy to see.'],
      ['blue', F('<b>Arrange</b>: build the world the test needs. A new cart with {0} tea at {1} and {2} mochi at {3}.', A_ITEMS[0][2], yen(A_ITEMS[0][1]), A_ITEMS[1][2], yen(A_ITEMS[1][1]))],
      ['amber', '<b>Act</b>: do the one thing you are testing. Usually a single line: call <code>cart.total()</code> and keep the result.'],
      ['green', F('<b>Assert</b>: compare the result with what you expected. {0} × {1} + {2} × {3} = <b>{4}</b>, so the test passes.', A_ITEMS[0][2], A_ITEMS[0][1], A_ITEMS[1][2], A_ITEMS[1][1], A_TOTAL)],
      ['purple', 'Behaviour-driven teams say <b>Given</b> (a cart with two lines), <b>When</b> (I ask for the total), <b>Then</b> (it is 750). Same shape, other words.'],
      ['red', 'A test that acts and asserts again and again checks many behaviours at once. When it fails, which one broke? You have to read the whole test.'],
      ['green', 'Split it: <b>one behaviour per test</b>, each with its own Arrange, Act, Assert. A failure now points at one behaviour by its name.'],
      ['amber', 'If <b>Arrange</b> grows long, move it into a helper or a pytest fixture. Keep <b>Act</b> to one line; if you need two, you may be testing two things.'],
      ['blue', 'Arrange the world, act once, assert the outcome. Readers can understand any test in seconds.']
    ];
    setNote(a, 'tst-c-a-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'arrange-act-assert', title: 'Arrange, Act, Assert', pillar: 'Test shape', file: 'test_cart.py',
    tag: 'Good tests share one shape: <b>Arrange</b> the inputs, <b>Act</b> once, <b>Assert</b> the outcome. One behaviour per test makes every failure easy to read.',
    code: [
      '# Sakura Café · cart',
      'class Cart:',
      '    def __init__(self):',
      '        self.lines = []',
      '    def add(self, name, price, qty=1):',
      '        line = (name, price, qty)',
      '        self.lines.append(line)',
      '    def total(self):',
      '        return sum(p * q for _, p, q',
      '                   in self.lines)',
      '',
      'def test_total_adds_line_prices():',
      '    # Arrange',
      '    cart = Cart()',
      '    cart.add("tea", price=300, qty=2)',
      '    cart.add("mochi", price=150, qty=1)',
      '    # Act',
      '    total = cart.total()',
      '    # Assert',
      '    assert total == 750',
      '',
      'def test_empty_cart_total_is_zero():',
      '    assert Cart().total() == 0'
    ].join('\n'),
    html:
      A_PH.map(function (p, i) {
        var body = i === 0 ? '<div class="tst-m">cart = Cart()</div><div class="tst-chips">' + A_ITEMS.map(function (it) {
          return '<span class="tst-chip blue">' + it[0] + ' ' + yen(it[1]) + ' × ' + it[2] + '</span>';
        }).join('') + '</div>' :
          i === 1 ? '<div class="tst-m">total = cart.total()</div><div class="tst-big">' + A_TOTAL + '</div>' :
            '<div class="tst-m">assert total == ' + A_TOTAL + '</div><div class="tst-big">✓</div>';
        return I('tst-c-a-p' + i, 20 + i * 260, 20, '<div class="tst-c-a-lbl">' + p[0] + ' <span id="tst-c-a-p' + i + 'g"></span></div>' +
          '<div id="tst-c-a-p' + i + 'c" class="hidden">' + body + '</div>', { w: 240, h: 140, cls: 'tst-box ' + p[2] + ' hidden' });
      }).join('') +
      I('tst-c-a-res', 560, 172, '<span id="tst-c-a-rest"></span>', { w: 220, cls: 'tst-note hidden' }) +
      I('tst-c-a-mess', 20, 186, '<div class="tst-sm">test_cart_everything()</div><div class="tst-chips">' + A_MESS.map(function (m, i) {
        return '<span class="tst-chip ' + (i === 0 ? 'blue' : i % 2 ? 'amber' : 'green') + '">' + m + '</span>';
      }).join('') + '</div>', { w: 520, cls: 'tst-box red hidden' }) +
      I('tst-c-a-split', 20, 176, A_SPLIT.map(function (n) {
        return '<div class="tst-row green"><span>' + n + '</span><span class="tst-chips" style="margin:0">' +
          '<span class="tst-chip blue">A</span><span class="tst-chip amber">A</span><span class="tst-chip green">A</span></span></div>';
      }).join(''), { w: 520, cls: 'tst-box hidden' }) +
      note('tst-c-a-n', 20, 312, 760) +
      moral('tst-c-a-moral', 'Arrange the world, act once, assert the outcome'),
    steps: [
      st(aRender, 0, [11, 12, 16, 18], 'Most good tests have <b>three parts</b> in a fixed order: Arrange, Act, Assert.'),
      st(aRender, 1, [12, 13, 14, 15], '<b>Arrange</b> sets up the world: here a new cart with two lines.'),
      st(aRender, 2, [16, 17], '<b>Act</b> does the one thing under test, in one line: ask the cart for its total.'),
      st(aRender, 3, [18, 19], '<b>Assert</b> checks the result against the expected value. 600 + 150 = <b>750</b>, so the test passes.'),
      st(aRender, 4, [12, 16, 18], 'The same shape is often called <b>Given, When, Then</b>. Pick one style and use it across the team.'),
      st(aRender, 5, [11], 'A test that acts and asserts many times checks <b>many behaviours</b> at once, and its failures are hard to read.'),
      st(aRender, 6, [11, 21, 22], 'Split it: <b>one behaviour per test</b>. A short test with a clear name is easy to fix when it fails.'),
      st(aRender, 7, [13, 14, 15], 'Long Arrange blocks move into <b>helpers or fixtures</b>. Act stays one line.'),
      st(aRender, 8, [11, 19], 'Arrange, Act, Assert: a shape any reader can follow in <b>seconds</b>.', 3800)
    ]
  });

  /* ======================= 3. Unit tests and assertions ======================= */
  var U_SPLIT = 1000 / 3;
  var U_TAX = function (p, r) { return Math.round(p * (1 + (r === undefined ? 0.10 : r))); };
  if (String(U_SPLIT) !== '333.3333333333333' || U_TAX(1000) !== 1100 || U_TAX(1000, 0.08) !== 1080 ||
    Math.abs(U_SPLIT - 333.33) > 0.01 === true) throw new Error('assertions: data');
  var U_PROPS = [['Small', 'one function or class'], ['Fast', 'milliseconds each'], ['Isolated', 'no network, database or files'], ['Deterministic', 'same result every run']];
  var U_FILES = [['test_tax.py', true], ['tax.py', false], ['test_split.py', true], ['conftest.py', false]];
  var uP = range(4).map(function (i) { return 'tst-c-u-p' + i; });
  var U_ALL = ['tst-c-u-unit', 'tst-c-u-files', 'tst-c-u-term', 'tst-c-u-n', 'tst-c-u-moral'].concat(uP);
  /* terminal lines per step */
  var U_TERM = {
    3: ['$ pytest test_tax.py -q', 'test_add_tax_10_percent <span class="tst-ok">PASSED</span>'],
    4: ['$ pytest test_tax.py -q', 'test_split_bill_three_ways <span class="tst-bad">FAILED</span>',
      '<span class="tst-bad">E   assert ' + String(U_SPLIT) + ' == 333.33</span>',
      '<span class="tst-dimt"># pytest shows both sides of ==</span>'],
    5: ['$ pytest test_tax.py -q', 'test_split_bill_three_ways <span class="tst-ok">PASSED</span>',
      '<span class="tst-dimt"># == pytest.approx(333.33, abs=0.01)</span>'],
    6: ['$ pytest test_tax.py -q', 'test_split_by_zero_raises <span class="tst-ok">PASSED</span>',
      '<span class="tst-dimt"># ValueError was raised, as expected</span>'],
    7: ['$ pytest -q', '<span class="tst-ok">....</span>', '<span class="tst-ok">4 passed</span> in 0.03s'],
    8: ['$ pytest -q', '<span class="tst-ok">....</span>', '<span class="tst-ok">4 passed</span> in 0.03s']
  };

  var uRender = function (a, k) {
    var on = ['tst-c-u-unit', 'tst-c-u-n'];
    if (k >= 1) on = on.concat(uP);
    if (k === 2) on.push('tst-c-u-files');
    if (k >= 3) on.push('tst-c-u-term');
    if (k >= 8) on.push('tst-c-u-moral');
    vis(a, U_ALL, on);
    uP.forEach(function (id) { if (k === 1) a.add(id, 'glow'); else a.rm(id, 'glow'); });
    a.text('tst-c-u-unitv', k <= 2 ? F('add_tax({0}) → <b>{1}</b>', 1000, U_TAX(1000)) :
      k <= 5 ? F('split_bill({0}, 3) → <b>{1}</b>', 1000, String(U_SPLIT)) : k === 6 ? 'split_bill(1000, 0) → <b>ValueError</b>' : '4 tests · 4 behaviours');
    tone(a, 'tst-c-u-unit', k === 4 ? 'red' : k >= 3 ? 'green' : 'blue');
    if (k >= 3) a.text('tst-c-u-termt', U_TERM[k].join('\n'));
    tone(a, 'tst-c-u-term', '');
    var notes = [
      ['blue', F('A <b>unit test</b> checks one small piece of code on its own: here <code>add_tax</code>, which adds Japan’s 10% consumption tax. {0} → {1}.', yen(1000), yen(U_TAX(1000)))],
      ['blue', 'Good unit tests are <b>small</b>, <b>fast</b>, <b>isolated</b> (nothing outside the process) and <b>deterministic</b>. Thousands can run in seconds.'],
      ['purple', 'pytest finds tests by name: files <code>test_*.py</code> (or <code>*_test.py</code>), functions starting with <code>test</code>. Other files are not collected.'],
      ['green', 'In pytest a test is a plain function with a plain <code>assert</code>. If the expression is true, the test passes.'],
      ['red', F('Floats are not exact: {0} is not 333.33. pytest rewrites the <code>assert</code> so the failure shows <b>both values</b>, not just “False”.', String(U_SPLIT))],
      ['green', 'Compare floats with <code>pytest.approx</code>, which allows a small tolerance. Now the test says what we really mean.'],
      ['green', 'To test that bad input fails loudly, use <code>with pytest.raises(ValueError):</code>. The test passes only if that error is raised.'],
      ['green', 'The whole file runs in a few hundredths of a second. Fast tests get run often, so bugs are found minutes after they are made.'],
      ['blue', 'Small, fast, isolated tests with clear assertions: the base of every test suite.']
    ];
    setNote(a, 'tst-c-u-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'assertions', title: 'Unit Tests and Assertions', pillar: 'pytest', file: 'test_tax.py',
    tag: 'A <b>unit test</b> runs one small piece of code with fixed inputs and <b>asserts</b> the result. pytest finds the tests, runs them and shows exactly which values differed.',
    code: [
      '# test_tax.py · run with: pytest -q',
      'import pytest',
      'from tax import add_tax, split_bill',
      '',
      'def test_add_tax_10_percent():',
      '    assert add_tax(1000) == 1100',
      '',
      'def test_add_tax_reduced_rate():',
      '    assert add_tax(1000, 0.08) == 1080',
      '',
      'def test_split_bill_three_ways():',
      '    assert split_bill(1000, 3) == 333.33',
      '',
      'def test_split_bill_three_ways():',
      '    got = split_bill(1000, 3)',
      '    ok = pytest.approx(333.33, abs=0.01)',
      '    assert got == ok',
      '',
      'def test_split_by_zero_raises():',
      '    with pytest.raises(ValueError):',
      '        split_bill(1000, 0)',
      '',
      '# $ pytest -q',
      '# ....   4 passed in 0.03s'
    ].join('\n'),
    html:
      I('tst-c-u-unit', 20, 20, '<div class="hd">unit under test</div><div class="tst-m" id="tst-c-u-unitv"></div>', { w: 360, cls: 'tst-box hidden' }) +
      uP.map(function (id, i) {
        return I(id, 20 + (i % 2) * 185, 104 + Math.floor(i / 2) * 76, '<div class="hd">' + U_PROPS[i][0] + '</div><div class="tst-sm">' + U_PROPS[i][1] + '</div>',
          { w: 175, h: 66, cls: 'tst-box blue hidden' });
      }).join('') +
      I('tst-c-u-files', 400, 20, '<div class="hd">pytest collects…</div>' + U_FILES.map(function (f) {
        return '<div class="tst-row ' + (f[1] ? 'green' : 'gray') + '"><span>' + f[0] + '</span><b class="tst-st ' + (f[1] ? 'green' : 'gray') + '">' + (f[1] ? 'collected' : 'skipped') + '</b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      I('tst-c-u-term', 400, 20, '<span id="tst-c-u-termt"></span>', { w: 380, h: 130, cls: 'tst-term hidden' }) +
      note('tst-c-u-n', 400, 196, 380) +
      moral('tst-c-u-moral', 'Small, fast, isolated tests with clear assertions'),
    steps: [
      st(uRender, 0, [2, 4, 5], 'A <b>unit test</b> checks one small piece of code by itself, with fixed inputs and a known answer.'),
      st(uRender, 1, [4, 5], 'Good unit tests are <b>small, fast, isolated and deterministic</b>, so you can run thousands of them in seconds.'),
      st(uRender, 2, [0, 4, 7], 'pytest <b>collects</b> tests by name: <code>test_*.py</code> files and functions that start with <code>test</code>.'),
      st(uRender, 3, [4, 5], 'A pytest test is a plain function with a plain <b>assert</b>. True means PASSED.'),
      st(uRender, 4, [10, 11], 'Comparing floats with <b>==</b> fails. pytest’s report shows <b>both sides</b>, so you see the cause at once.'),
      st(uRender, 5, [13, 14, 15, 16], 'Use <b>pytest.approx</b> for floats: equal within a small tolerance.'),
      st(uRender, 6, [18, 19, 20], 'Errors can be the right answer. <b>pytest.raises</b> passes only if the expected error happens.'),
      st(uRender, 7, [22, 23], 'Four tests in <b>0.03 s</b>. Tests this fast get run on every save.'),
      st(uRender, 8, [4, 5], 'A unit test is a <b>tiny, exact claim</b> about your code that a machine checks for you.', 3800)
    ]
  });

  /* ======================= 4. Naming tests well ======================= */
  var N_BAD = ['test_1', 'test_cart', 'test_it_works'];
  var N_GOOD = ['test_total_is_zero_for_empty_cart', 'test_total_applies_member_discount', 'test_add_rejects_negative_qty'];
  var N_CASES = [['one', 1, true], ['zero', 0, false], ['negative', -1, false]];   /* id, qty, accepted */
  var N_OKQ = function (q) { return q > 0; };
  if (N_BAD.length !== N_GOOD.length || N_CASES.some(function (c) { return N_OKQ(c[1]) !== c[2]; })) throw new Error('test-naming: data');
  var N_PARTS = [['unit', 'total'], ['condition', 'for empty cart'], ['expected', 'is zero']];
  var N_ALL = ['tst-c-n-ci', 'tst-c-n-bad', 'tst-c-n-good', 'tst-c-n-parts', 'tst-c-n-par', 'tst-c-n-n', 'tst-c-n-moral'];

  var nRender = function (a, k) {
    var on = ['tst-c-n-ci', 'tst-c-n-n'];
    if (k >= 1 && k <= 3) on.push('tst-c-n-bad');
    if (k >= 2 && k <= 3) on.push('tst-c-n-parts');
    if (k >= 3 && k <= 5) on.push('tst-c-n-good');
    if (k >= 6) on.push('tst-c-n-par');
    if (k >= 8) on.push('tst-c-n-moral');
    vis(a, N_ALL, on);
    if (k === 3) { a.move('tst-c-n-bad', 20, 170); a.add('tst-c-n-bad', 'dim'); } else { a.move('tst-c-n-bad', 20, 170); a.rm('tst-c-n-bad', 'dim'); }
    var ci = k <= 2 ? ['red', 'FAILED test_cart.py::test_2', 'Night build failed. What is broken? Nobody can tell without opening the file.'] :
      k <= 5 ? ['red', 'FAILED test_cart.py::test_total_applies_member_discount', 'The name says it: the member discount on the total is broken.'] :
        k === 6 ? ['blue', 'pytest -v  ·  3 cases from one test', 'Each case gets its own id in the report.'] :
          ['red', 'FAILED test_cart.py::test_add_validates_qty[negative]', 'The exact case is in the name: a negative quantity was accepted.'];
    tone(a, 'tst-c-n-ci', ci[0]);
    a.text('tst-c-n-cih', ci[1]);
    a.text('tst-c-n-cit', ci[2]);
    N_GOOD.forEach(function (n, i) {
      var t = k === 4 && i === 1 ? 'red' : k === 5 ? 'blue' : 'green';
      tone(a, 'tst-c-n-g' + i, t);
    });
    N_CASES.forEach(function (c, i) {
      var bad = k >= 7 && i === 2;
      tone(a, 'tst-c-n-c' + i, bad ? 'red' : 'green');
      badge(a, 'tst-c-n-c' + i + 's', !bad);
    });
    var notes = [
      ['red', 'A test name is the first thing you read when it fails, often at night in a CI report. This one tells you nothing.'],
      ['red', 'Names like <code>test_1</code>, <code>test_cart</code> or <code>test_it_works</code> say which code runs, not which <b>behaviour</b> is expected.'],
      ['purple', 'A useful pattern: <b>what</b> is tested + <b>under which condition</b> + <b>what should happen</b>. Long names are fine; they are never typed by hand.'],
      ['green', 'Rename the tests so each name is a full statement. Anyone can see what is covered without reading the bodies.'],
      ['red', 'Now the same night failure reads like a bug report: <b>the member discount</b> is broken. You know where to look before opening a file.'],
      ['blue', 'Run <code>pytest -v</code> and the list of names reads like the spec of the cart. Missing behaviours stand out too.'],
      ['blue', 'One test, many inputs: <code>@pytest.mark.parametrize</code>. Give each case an <b>id</b> so the report says which case it is.'],
      ['red', 'When a case fails, the id is in the report: <code>[negative]</code>. The fix starts from the name, not from a debugger.'],
      ['blue', 'Name tests for <b>behaviour</b>, not for code. The failure report becomes a readable sentence.']
    ];
    setNote(a, 'tst-c-n-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'test-naming', title: 'Naming Tests Well', pillar: 'Readability', file: 'test_cart.py',
    tag: 'A test name is a sentence about <b>behaviour</b>: what is tested, under which condition, and what should happen. Good names turn a failure report into a bug report.',
    code: [
      '# names that say nothing',
      'def test_1(): ...',
      'def test_cart(): ...',
      'def test_it_works(): ...',
      '',
      '# unit + condition + expected (bodies cut)',
      'def test_total_is_zero_for_empty_cart():',
      'def test_total_applies_member_discount():',
      'def test_add_rejects_negative_qty():',
      '',
      '@pytest.mark.parametrize(',
      '    "qty, ok",',
      '    [(1, True), (0, False), (-1, False)],',
      '    ids=["one", "zero", "negative"])',
      'def test_add_validates_qty(qty, ok):',
      '    assert Cart().can_add(qty) is ok',
      '',
      '# $ pytest -v',
      '# test_add_validates_qty[one] PASSED',
      '# test_add_validates_qty[negative] FAILED'
    ].join('\n'),
    html:
      I('tst-c-n-ci', 20, 16, '<div class="hd" id="tst-c-n-cih"></div><div id="tst-c-n-cit"></div>', { w: 760, cls: 'tst-box red hidden' }) +
      I('tst-c-n-bad', 20, 170, '<div class="hd">before</div>' + N_BAD.map(function (n) {
        return '<div class="tst-row gray"><span>' + n + '</span></div>';
      }).join(''), { w: 240, cls: 'tst-box gray hidden' }) +
      I('tst-c-n-parts', 280, 100, '<div class="tst-chips">' + N_PARTS.map(function (p, i) {
        return '<span class="tst-chip ' + ['blue', 'amber', 'green'][i] + '">' + p[0] + ': ' + p[1] + '</span>';
      }).join('') + '</div>', { w: 500, cls: 'hidden' }) +
      I('tst-c-n-good', 280, 170, '<div class="hd">after</div>' + N_GOOD.map(function (n, i) {
        return '<div class="tst-row green" id="tst-c-n-g' + i + '"><span>' + n + '</span></div>';
      }).join(''), { w: 500, cls: 'tst-box hidden' }) +
      I('tst-c-n-par', 20, 110, '<div class="hd">test_add_validates_qty</div>' + N_CASES.map(function (c, i) {
        return '<div class="tst-row" id="tst-c-n-c' + i + '"><span>[' + c[0] + ']  qty=' + c[1] + '</span><b class="tst-st" id="tst-c-n-c' + i + 's"></b></div>';
      }).join(''), { w: 360, cls: 'tst-box hidden' }) +
      note('tst-c-n-n', 20, 312, 760) +
      moral('tst-c-n-moral', 'Name tests for behaviour, so failures read like bug reports'),
    steps: [
      st(nRender, 0, [1], 'A night build fails with <b>test_2</b>. The name gives no clue about what broke.'),
      st(nRender, 1, [0, 1, 2, 3], 'Names like these describe <b>code</b>, not <b>behaviour</b>. They help nobody when they fail.'),
      st(nRender, 2, [5], 'A simple pattern: <b>unit + condition + expected result</b>.'),
      st(nRender, 3, [6, 7, 8], 'Renamed, each test is a full statement. You can see what is covered <b>without reading the code</b>.'),
      st(nRender, 4, [7], 'The same failure now reads as a <b>bug report</b>: the member discount is broken.'),
      st(nRender, 5, [17], 'The list of names from <b>pytest -v</b> reads like a specification.'),
      st(nRender, 6, [10, 11, 12, 13, 14, 15], '<b>parametrize</b> runs one test with many inputs; <b>ids</b> name each case.'),
      st(nRender, 7, [18, 19], 'A failing case shows its id, <b>[negative]</b>, so you know the input at once.'),
      st(nRender, 8, [6, 7, 8], 'Good names cost nothing to write and save time on <b>every failure</b>.', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-test': {
      facts: [
        ['Regression', 'A bug in behaviour that used to work, often caused by a later change.'],
        ['Automated test', 'Code that runs your code with fixed inputs and checks the result, with no human in the loop.'],
        ['Feedback loop', 'Time from making a change to learning it is wrong. Tests shrink it from weeks to seconds.'],
        ['Safety net', 'A suite you trust enough to refactor under: green means the old behaviour still holds.'],
        ['Cost of late bugs', 'Fixing a bug late needs more people, data repair and lost trust. The exact ratio varies by project; the direction does not.']
      ],
      pitfalls: [
        'Thinking “I checked it by hand once” protects the code. Manual checks are not repeated on the next change.',
        'Writing tests only after a bug reaches production, so the same area keeps breaking.',
        'Tests that never fail (no assertion, or asserting on a copy of the code’s own logic) give false confidence.',
        'Skipping tests under deadline pressure; the time is paid back with interest at release.'
      ],
      uses: [
        'Every pull request runs the suite in CI before anyone can merge.',
        'Before a refactor, teams first add tests around the old behaviour (characterisation tests), then change the code.',
        'New team members read tests to learn how a module is meant to behave.'
      ],
      interview: [
        { q: 'Why write automated tests if QA checks the release?', a: 'Tests find bugs minutes after they are made, when the change is fresh and cheap to fix. They run on every change, never get tired, and let developers refactor safely. QA then spends time on exploratory work instead of repeating the same checks.' },
        { q: 'What makes a test valuable?', a: 'It fails when the behaviour breaks and passes otherwise, it runs fast enough to run often, and its name and failure message tell you what is wrong.' }
      ]
    },
    'arrange-act-assert': {
      facts: [
        ['Arrange', 'Build inputs, objects and state the test needs.'],
        ['Act', 'Call the behaviour under test, ideally one line.'],
        ['Assert', 'Check the outcome against the expected value.'],
        ['Given / When / Then', 'The same three parts in behaviour-driven (BDD) wording.'],
        ['One behaviour per test', 'Several asserts are fine if they check one outcome; several acts usually mean several tests.']
      ],
      pitfalls: [
        'Mixing several act/assert pairs in one test, so a failure hides which behaviour broke.',
        'Putting logic (loops, ifs) in tests; a test with branches can be wrong in ways nobody notices.',
        'Huge Arrange blocks copied between tests instead of a helper or fixture.',
        'Asserting on things the test did not act on, which makes tests fragile.'
      ],
      uses: [
        'Code review checklists often ask for a visible Arrange/Act/Assert shape.',
        'BDD tools (pytest-bdd, behave) write scenarios as Given/When/Then that business people can read.'
      ],
      interview: [
        { q: 'Is it wrong to have several asserts in one test?', a: 'Not if they check one behaviour, for example several fields of one returned object. It is a smell when a test acts several times and checks several behaviours, because one failure hides the rest.' },
        { q: 'What do you do when Arrange gets long?', a: 'Move setup into a well-named helper, a factory or a pytest fixture, so the test body shows only what matters for this case.' }
      ]
    },
    'assertions': {
      facts: [
        ['Unit test', 'Tests one small piece of code in isolation; fast and deterministic.'],
        ['Test discovery', 'pytest collects test_*.py or *_test.py files and test-prefixed functions (and Test-prefixed classes) by default.'],
        ['Assertion rewriting', 'pytest rewrites plain assert statements so failures show the compared values.'],
        ['pytest.approx', 'Compares floats within a relative or absolute tolerance.'],
        ['pytest.raises', 'Context manager that passes only if the expected exception is raised; match= checks the message.']
      ],
      pitfalls: [
        'Comparing floats with == and getting random-looking failures.',
        'Catching exceptions with try/except in a test and forgetting to fail when none is raised; use pytest.raises.',
        'Unit tests that touch the network, a real database or the clock, so they become slow and flaky.',
        'Asserting only that something is “not None” instead of checking the actual value.'
      ],
      uses: [
        'Business rules (tax, discounts, validation) are covered by many small unit tests.',
        'Developers run the unit suite on every save with a file watcher.'
      ],
      interview: [
        { q: 'Why does pytest prefer plain assert over assertEqual?', a: 'pytest rewrites assert statements at import time, so a failure prints the values on both sides. You get readable tests without a long list of assert methods.' },
        { q: 'How do you test floating-point results?', a: 'With a tolerance, for example pytest.approx(expected, abs=0.01) or math.isclose, never with ==.' }
      ]
    },
    'test-naming': {
      facts: [
        ['Behaviour name', 'unit + condition + expected result, e.g. test_total_is_zero_for_empty_cart.'],
        ['pytest -v', 'Verbose mode prints every test id with its result.'],
        ['Node id', 'file.py::Class::test_name[case-id], the address pytest prints and accepts to re-run one test.'],
        ['parametrize ids', 'ids=[...] names each case so the report shows which input failed.'],
        ['Test classes', 'class TestCartTotal: groups related tests; the class name becomes part of the report.']
      ],
      pitfalls: [
        'Numbered names (test_1, test_2) that say nothing in a CI report.',
        'Names that describe the implementation (test_calls_helper) and go stale after a refactor.',
        'Renaming behaviour without renaming the test, so the name now lies.',
        'Default parametrize ids built from long objects, which make reports unreadable.'
      ],
      uses: [
        'Teams paste pytest -v output into pull requests as a readable list of covered behaviour.',
        'Re-running one failing case by its node id: pytest "test_cart.py::test_add_validates_qty[negative]".'
      ],
      interview: [
        { q: 'What makes a good test name?', a: 'It states the behaviour: what is tested, under which condition, and what should happen. A reader should know what broke from the name alone.' },
        { q: 'How do you keep parametrized test reports readable?', a: 'Give every case a short id with ids= or pytest.param(..., id="negative"), so the node id names the case.' }
      ]
    }
  });
})();
