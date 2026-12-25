/* Clean Code & Refactoring track: Advanced (level 'adv'): refactoring safely under tests, replace conditional with
 * polymorphism, separating I/O from logic, dependency injection & legacy seams.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the stage kit window.TCLEANCODE from core.js (loaded first). Every step paints its full end state.
 * Every class and id starts with tcleancode- (CSS: core.css + advanced.css). Stage code lives under `code` keys.
 * Hoshi Bento, its people, prices and figures are fictional examples. */
(function () {
  'use strict';
  var TC = window.TCLEANCODE, I = LL.item;
  var S = [];

  /* ======================= 1. Refactoring safely under tests ======================= */
  (function () {
    var P = 'tcleancode-adv-sr-', k = TC.kit();
    var legacy = function (lines, delivery) {
      var sub = lines.reduce(function (s, l) { return s + l[0] * l[1]; }, 0);
      var fee = (sub >= 3000 || !delivery) ? 0 : 300;
      return sub + Math.floor(sub * 0.08 + 1e-9) + fee;
    };
    var CASES = [[[[680, 2], [820, 1]], true, 2654], [[[680, 2], [820, 1]], false, 2354], [[[1200, 3]], true, 3888], [[], true, 300]];
    var C = [['Pin 4 cases', 'test'], ['Rename', 'ref'], ['Extract fee', 'ref'], ['Extract tax and discount', 'fail'],
      ['Extract discount', 'ref'], ['Extract tax', 'ref'], ['Express fee ¥500', 'feat']];
    if (CASES.some(function (c) { return legacy(c[0], c[1]) !== c[2]; }) || C.length !== 7 ||
      C.filter(function (c) { return c[1] === 'fail'; }).length !== 1) throw new Error('tcleancode-safe-refactoring');
    var V = {
      code: {
        legacy: ['def invoice_total(lines, delivery=True):', '    subtotal = sum(p * q for p, q in lines)', '    fee = 0 if subtotal >= 3000 or not delivery else 300',
          '    return subtotal + int(subtotal * 0.08) + fee']
      }
    };
    var cIds = C.map(function (c, i) { return P + 'k' + i; });
    var tIds = CASES.map(function (c, i) { return P + 't' + i; });
    /* n commits visible; mode: '' (green/red), 'rev' (failed step reverted), 'hats' (blue refactors, purple behaviour) */
    var commits = function (a, n, mode) {
      C.forEach(function (c, i) {
        var t = c[1] === 'fail' ? (mode ? 'gray' : 'red') : (mode === 'hats' ? ({ test: 'green', ref: 'blue', feat: 'purple' })[c[1]] : 'green');
        TC.tone(a, cIds[i], t);
        if (c[1] === 'fail' && mode) a.add(cIds[i], 'tcleancode-x'); else a.rm(cIds[i], 'tcleancode-x');
      });
      return cIds.slice(0, n);
    };
    var tests = function (a, odd) { tIds.forEach(function (id, i) { TC.setRow(a, id, odd && i === 3 ? 'amber' : 'blue', odd && i === 3 ? '?' : String(i + 1)); }); };
    var light = function (ok) { return ok ? P + 'ok' : P + 'bad'; };
    var T = [P + 'tt'].concat(tIds);
    S.push({
      level: 'adv', id: 'safe-refactoring', title: 'Refactoring Safely Under Tests', pillar: 'Safety', file: 'pin_tests.py',
      tag: 'Refactoring changes the <b>structure</b> of code, never what it does. Pin today’s behaviour with tests, then move in <b>tiny steps</b> that stay green.',
      code: [
        '# Hoshi Bento · characterization tests pin today\'s behaviour',
        'import unittest',
        '',
        'def invoice_total(lines, delivery=True):          # legacy code under test',
        '    subtotal = sum(p * q for p, q in lines)',
        '    fee = 0 if subtotal >= 3000 or not delivery else 300',
        '    return subtotal + int(subtotal * 0.08) + fee',
        '',
        '# run the legacy code once and record what it returns today',
        'CASES = [',
        '    ([(680, 2), (820, 1)], True, 2654),',
        '    ([(680, 2), (820, 1)], False, 2354),',
        '    ([(1200, 3)], True, 3888),',
        '    ([], True, 300),  # odd: an empty order pays a fee. Pin it, ask later.',
        ']',
        '',
        'class PinBehaviour(unittest.TestCase):',
        '    def test_cases(self):',
        '        for lines, delivery, expected in CASES:',
        '            with self.subTest(lines=lines, delivery=delivery):',
        '                self.assertEqual(invoice_total(lines, delivery), expected)',
        '',
        'result = unittest.main(argv=["pin"], exit=False).result',
        'print("pinned cases pass:", result.wasSuccessful())  # True'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 420, 'billing.py · legacy', 4, 'blue') +
        k.title(P + 'tt', 460, 20, 320, 'Characterization tests: today’s answers') +
        k.row(tIds[0], 460, 44, 320, '1', '2 karaage + 1 salmon, delivery → <b>¥2,654</b>', 'blue') +
        k.row(tIds[1], 460, 84, 320, '2', '2 karaage + 1 salmon, pickup → <b>¥2,354</b>', 'blue') +
        k.row(tIds[2], 460, 124, 320, '3', '3 deluxe boxes, delivery → <b>¥3,888</b>', 'blue') +
        k.row(tIds[3], 460, 164, 320, '4', 'Empty order, delivery → <b>¥300</b>', 'blue') +
        k.I(P + 'ok', 460, 212, '<span class="chip green">tests: 4 of 4 pass</span>', {}) +
        k.I(P + 'bad', 460, 212, '<span class="chip red">tests: 3 of 4 pass</span>', {}) +
        k.I(P + 'bar', 40, 291, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar hidden' }) +
        C.map(function (c, i) {
          return k.I(cIds[i], 20 + i * 108, 282, '<b class="tcleancode-adv-dot"></b>' + c[0], { w: 100, cls: 'tcleancode-adv-cm hidden' });
        }).join('') +
        k.note(P + 'n', 20, 150, 420) +
        k.moral(P + 'moral', 'Pin the behaviour, take tiny steps, stay green'),
      steps: [
        { line: [3, 4, 5, 6], say: 'Aiko must clean up <b>invoice_total</b> before a new feature. Refactoring means changing its structure <b>without changing what it returns</b>. How will she know?', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.legacy, {});
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: 'First she writes <b>characterization tests</b>: run the code as it is and record its answers. They describe what it <b>does</b>, not what it should do.', run: function (a) {
          k.paint(a, [P + 'c'].concat(T));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, false);
        }, wait: 3600 },
        { line: [13], say: 'One answer looks wrong: an empty order pays ¥300. <b>Pin it anyway.</b> A refactor must not quietly “fix” behaviour.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(T));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('hot', [2]));
          tests(a, true);
          k.say(a, P + 'n', 'amber', 'She writes it down for Mira, the tech lead, as a separate question. If it is a bug, it gets its own change and its own test.');
        }, wait: 3800 },
        { line: [16, 17, 18, 19, 20], say: 'Now <b>tiny steps</b>: rename, run the tests, commit. Every green dot is a safe place to come back to.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 2, '')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
        }, wait: 3400 },
        { line: [5], say: 'Next, extract the delivery fee into its own function. Tests still green: commit.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 3, '')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('good', [2]));
          tests(a, true);
        }, wait: 3200 },
        { line: [6], say: 'A bigger step, tax and discount at once, turns a test <b>red</b>. Do not debug a big change: <b>revert</b> to the last green commit.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(false)].concat(T, commits(a, 4, '')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [3]));
          tests(a, true);
          a.flash(cIds[3], 'shake');
        }, wait: 3600 },
        { line: [6], say: 'Then take the same ground in <b>two smaller steps</b>. Both green. Small steps make a failure cheap: you know exactly which move caused it.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 6, 'rev')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('good', [2, 3]));
          tests(a, true);
        }, wait: 3600 },
        { line: [10, 11, 12, 13], say: 'Wear <b>two hats</b>: a commit either refactors (tests unchanged) or changes behaviour (tests change). Never both at once.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', P + 'n'].concat(T, commits(a, 7, 'hats')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
          k.say(a, P + 'n', 'blue', '<b>Blue</b>: refactoring commits, same tests, still green. <b>Purple</b>: the new ¥500 express fee, with a new test of its own.');
        }, wait: 3800 },
        { line: [22, 23], say: 'Keep the loop <b>fast</b>. Four pinned cases run in a blink; a suite that takes ten minutes will not be run after every small step.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', P + 'n', light(true)].concat(T, commits(a, 7, 'hats')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
          k.say(a, P + 'n', 'green', 'Let the editor do mechanical moves (rename, extract) for you: automated refactorings are less error-prone than typing.');
        }, wait: 3600 },
        { line: [23], say: 'Seven commits, each small, each green except the one that was thrown away.', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', P + 'moral', light(true)].concat(T, commits(a, 7, 'hats')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Replace conditional with polymorphism ======================= */
  (function () {
    var P = 'tcleancode-adv-pm-', k = TC.kit();
    var PL = { code: ['standard', 'express', 'subscription', 'eco'] };
    var COLS = { code: ['fee_yen', 'eta_min', 'label'] };
    var FEE = [300, 500, 0, 150], ETA = [60, 30, 60, 90], LAB = { code: ['blue', 'red', 'green', 'gray'] };
    var EDITS = [COLS.code.length, 1];
    if (PL.code.length !== 4 || FEE.length !== 4 || ETA.length !== 4 || EDITS[0] !== 3) throw new Error('tcleancode-polymorphism');
    var V = {
      code: {
        before: ['def fee_yen(order):', '    if order.plan == "standard": return 300', '    elif order.plan == "express": return 500', '    elif order.plan == "subscription": return 0', '',
          'def eta_minutes(order):', '    if order.plan == "standard": return 60', '    elif order.plan == "express": return 30', '    elif order.plan == "subscription": return 60', '',
          '# label_colour(order) in labels.py: same chain'],
        eco: ['def fee_yen(order):', '    if order.plan == "standard": return 300', '    elif order.plan == "express": return 500', '    elif order.plan == "subscription": return 0',
          '    elif order.plan == "eco": return 150', '', 'def eta_minutes(order):', '    if order.plan == "standard": return 60', '    elif order.plan == "express": return 30',
          '    elif order.plan == "subscription": return 60', '    # no "eco" branch: falls off the end', '# label_colour(order) in labels.py: same chain'],
        after: ['class Standard(Plan):', '    def fee_yen(self): return 300', '    def eta_minutes(self): return 60', 'class Express(Plan):', '    def fee_yen(self): return 500',
          '    def eta_minutes(self): return 30', 'class Subscription(Plan):', '    def fee_yen(self): return 0', '    def eta_minutes(self): return 60', '',
          'plan = PLANS[order.plan]', 'print(plan.fee_yen(), plan.eta_minutes())'],
        afterEco: ['class Standard(Plan):', '    def fee_yen(self): return 300', '    def eta_minutes(self): return 60', 'class Express(Plan):', '    def fee_yen(self): return 500',
          '    def eta_minutes(self): return 30', 'class Subscription(Plan):', '    def fee_yen(self): return 0', '    def eta_minutes(self): return 60',
          'class Eco(Plan):', '    def fee_yen(self): return 150', '    def eta_minutes(self): return 90'],
        dict: ['FEE_YEN = {', '    "standard": 300,', '    "express": 500,', '    "subscription": 0,', '    "eco": 150,', '}', '', 'def fee_yen(order):', '    return FEE_YEN[order.plan]'],
        none: ['None']
      }
    };
    var cell = function (r, c) { return P + 'x' + r + c; };
    var cellVal = function (r, c) { return c === 0 ? TC.yen(FEE[r]) : (c === 1 ? String(ETA[r]) : LAB.code[r]); };
    var X0 = 562, CW = 72, Y0 = 52, RH = 38;
    var html = '';
    COLS.code.forEach(function (n, c) { html += k.I(P + 'h' + c, X0 + c * CW, 30, n, { w: 66, cls: 'tcleancode-adv-colh hidden' }); });
    PL.code.forEach(function (n, r) {
      html += k.I(P + 'l' + r, 462, Y0 + r * RH, n, { w: 96, cls: 'tcleancode-adv-lab hidden' });
      COLS.code.forEach(function (x, c) { html += k.I(cell(r, c), X0 + c * CW, Y0 + r * RH, '–', { w: 66, h: 30, cls: 'tcleancode-adv-cell gray hidden' }); });
    });
    COLS.code.forEach(function (n, c) { html += k.I(P + 'fc' + c, X0 - 4 + c * CW, Y0 - 4, '', { w: 72, h: 3 * RH, cls: 'tcleancode-adv-frame purple hidden' }); });
    PL.code.forEach(function (n, r) { html += k.I(P + 'fr' + r, 458, Y0 - 4 + r * RH, '', { w: 322, h: RH, cls: 'tcleancode-adv-frame green hidden' }); });
    /* rows: how many plan rows; frames: 'col' | 'row'; eco: '', 'red' (three edits), 'none' (forgotten eta), 'green' */
    var matrix = function (a, rows, frames, eco) {
      var on = [];
      COLS.code.forEach(function (n, c) { on.push(P + 'h' + c); });
      for (var r = 0; r < rows; r++) {
        on.push(P + 'l' + r);
        for (var c = 0; c < COLS.code.length; c++) {
          on.push(cell(r, c));
          a.text(cell(r, c), r === 3 && c === 1 && eco === 'none' ? V.code.none[0] : cellVal(r, c));
          TC.tone(a, cell(r, c), r === 3 ? (eco === 'none' && c !== 1 ? 'amber' : (eco === 'green' ? 'green' : 'red')) : 'gray');
        }
        if (frames === 'row') on.push(P + 'fr' + r);
      }
      if (frames === 'col') COLS.code.forEach(function (n, c) { on.push(P + 'fc' + c); a.css(P + 'fc' + c, 'height', (rows * RH) + 'px'); });
      return on;
    };
    var edits = function (a, n) { TC.setMeter(a, P + 'm', EDITS[n] / EDITS[0], String(EDITS[n]), n ? 'green' : 'red'); };
    S.push({
      level: 'adv', id: 'polymorphism', title: 'Replace Conditional with Polymorphism', pillar: 'Design', file: 'plans.py',
      tag: 'When the same <b>if/elif chain on a type</b> appears in many functions, give each type its own class with the same methods. Adding a type then touches <b>one place</b>.',
      code: [
        '# Hoshi Bento · replace conditional with polymorphism',
        'class Plan:',
        '    def fee_yen(self):',
        '        raise NotImplementedError',
        '    def eta_minutes(self):',
        '        raise NotImplementedError',
        '',
        'class Standard(Plan):',
        '    def fee_yen(self): return 300',
        '    def eta_minutes(self): return 60',
        '',
        'class Express(Plan):',
        '    def fee_yen(self): return 500',
        '    def eta_minutes(self): return 30',
        '',
        'class Subscription(Plan):',
        '    def fee_yen(self): return 0',
        '    def eta_minutes(self): return 60',
        '',
        'class Eco(Plan):  # the new plan: one new class, no other edits',
        '    def fee_yen(self): return 150',
        '    def eta_minutes(self): return 90',
        '',
        'PLANS = {"standard": Standard(), "express": Express(),',
        '         "subscription": Subscription(), "eco": Eco()}',
        '',
        'for key, plan in PLANS.items():',
        '    print(key, plan.fee_yen(), plan.eta_minutes())',
        '',
        '# when plans differ only by a value, a dict is enough:',
        'FEE_YEN = {"standard": 300, "express": 500, "subscription": 0, "eco": 150}',
        'assert all(FEE_YEN[k] == p.fee_yen() for k, p in PLANS.items())'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 430, 'plans.py', 12, 'blue') + html +
        k.meter(P + 'm', 470, 214, 310, 'Places to edit to add a plan', 'red') +
        k.note(P + 'n', 20, 292, 760) +
        k.moral(P + 'moral', 'Put what varies by type into the type'),
      steps: [
        { line: [1, 2, 3, 4, 5], say: 'Hoshi Bento has three delivery plans. Every function that depends on the plan has its own <b>if/elif chain</b> on <code>order.plan</code>.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2, 3, 6, 7, 8]));
        }, wait: 3400 },
        { line: [0], say: 'Picture a table of plans × behaviours. Here each <b>function owns a column</b>, so what one plan means is spread across all of them.', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 3, 'col', '')));
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3600 },
        { line: [19], say: 'Marketing adds an <b>Eco</b> bicycle plan. That means editing <b>three</b> functions, and they live in different files.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm'].concat(matrix(a, 4, 'col', 'red')));
          TC.lines(a, P + 'c', V.code.before, {});
          edits(a, 0);
        }, wait: 3600 },
        { line: [19], say: 'Miss one chain and Python does not complain: <code>eta_minutes</code> falls off the end and quietly returns <b>None</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm', P + 'n'].concat(matrix(a, 4, 'col', 'none')));
          TC.lines(a, P + 'c', V.code.eco, TC.mk('good', [4], 'bad', [10]), [4, 10]);
          edits(a, 0);
          k.say(a, P + 'n', 'red', 'The customer app shows “arrives in None minutes”. No error, no test failure, just a wrong screen.');
        }, wait: 3800 },
        { line: [1, 7, 8, 9, 11, 12, 13, 15, 16, 17], say: '<b>Replace Conditional with Polymorphism</b>: one class per plan, all with the same methods. Now each <b>class owns a row</b>.', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 3, 'row', '')));
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 3, 6], 'cool', [10, 11]), [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11]);
        }, wait: 3600 },
        { line: [19, 20, 21, 23, 24], say: 'Adding Eco is now <b>one new class</b> in one place. Callers just ask <code>plan.fee_yen()</code> and never check which plan it is.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.afterEco, TC.mk('good', [9, 10, 11]), [9, 10, 11]);
          edits(a, 1);
        }, wait: 3600 },
        { line: [29, 30, 31], say: 'If the plans differ only by a <b>value</b>, a dict is simpler than classes. Use classes when the <b>behaviour</b> differs.', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.dict, TC.mk('good', [0, 1, 2, 3, 4, 5]), [0, 1, 2, 3, 4, 5, 7, 8]);
        }, wait: 3600 },
        { line: [26, 27], say: 'And two cases that will not grow? A plain <b>if</b> is fine. Polymorphism pays off when the same type check repeats in many places.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.afterEco, {});
          k.say(a, P + 'n', 'blue', 'Watch for the opposite trade-off: if you add <b>behaviours</b> (columns) more often than <b>types</b> (rows), the functions-with-chains layout can be easier.');
        }, wait: 3800 },
        { line: [26, 27], say: 'Four plans, one class each, and no chain to forget.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm', P + 'moral'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.afterEco, TC.mk('good', [0, 3, 6, 9]));
          edits(a, 1);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Separating I/O from logic ======================= */
  (function () {
    var P = 'tcleancode-adv-io-', k = TC.kit();
    var TESTS = [3, 12], SECS = [7.5, 0.04];
    var ROWS = [['Ito', 980], ['Ito', 1200], ['Sato', 3260]];
    var ito = ROWS.filter(function (r) { return r[0] === 'Ito'; }).reduce(function (s, r) { return s + r[1]; }, 0);
    if (ito !== 2180 || Math.floor(ito / 100) !== 21 || TESTS[1] / TESTS[0] !== 4) throw new Error('tcleancode-io-logic');
    var V = {
      code: {
        before: ['def send_statements():', '    with open("orders.csv") as f:', '        rows = list(csv.DictReader(f))', '    totals = {}', '    for row in rows:',
          '        c = row["customer"]', '        totals[c] = totals.get(c, 0) + int(row["yen"])', '    smtp = smtplib.SMTP("mail.hoshi.example")', '    for c, t in totals.items():',
          '        text = f"{c}: ¥{t:,}, {t // 100} points"', '        smtp.sendmail("shop@hoshi.example", c, text)'],
        core: ['def totals_by_customer(rows):', '    totals = {}', '    for row in rows:', '        c = row["customer"]', '        totals[c] = totals.get(c, 0) + int(row["yen"])',
          '    return totals', '', 'def statement_text(customer, total_yen):', '    points = total_yen // 100', '    return f"{customer}: ¥{total_yen:,}, {points} points"'],
        shell: ['def send_statements(read_file, send_mail):', '    rows = csv.DictReader(read_file())', '    for c, t in totals_by_customer(rows).items():',
          '        send_mail(c, statement_text(c, t))'],
        hd: ['core', 'shell'],
        f1: ['totals_by_customer()', 'statement_text()', 'read_file()', 'send_mail()']
      }
    };
    var meters = function (a, n) {
      TC.setMeter(a, P + 'm0', TESTS[n] / TESTS[1], String(TESTS[n]), n ? 'green' : 'red');
      TC.setMeter(a, P + 'm1', SECS[n] / SECS[0], String(SECS[n]), n ? 'green' : 'red');
    };
    var M = [P + 'm0', P + 'm1'];
    var onion = [P + 'sh', P + 'co', P + 'rd', P + 'sm'];
    S.push({
      level: 'adv', id: 'io-logic', title: 'Separating I/O from Logic', pillar: 'Architecture', file: 'statements.py',
      tag: 'Keep decisions in a <b>pure core</b> that takes and returns plain data, and push files, network and clocks to a thin <b>shell</b> around it. The core becomes trivial to test.',
      code: [
        '# Hoshi Bento · functional core, imperative shell',
        'import csv, io',
        '',
        '# core: plain data in, plain data out (no files, no network, no clock)',
        'def totals_by_customer(rows):',
        '    totals = {}',
        '    for row in rows:',
        '        c = row["customer"]',
        '        totals[c] = totals.get(c, 0) + int(row["yen"])',
        '    return totals',
        '',
        'def statement_text(customer, total_yen):',
        '    points = total_yen // 100',
        '    return f"{customer}: ¥{total_yen:,}, {points} points"',
        '',
        '# shell: does the I/O and calls the core',
        'def send_statements(read_file, send_mail):',
        '    rows = csv.DictReader(read_file())',
        '    for c, t in totals_by_customer(rows).items():',
        '        send_mail(c, statement_text(c, t))',
        '',
        '# the core is tested with plain values',
        'assert totals_by_customer([{"customer": "Ito", "yen": "980"},',
        '                           {"customer": "Ito", "yen": "1200"}]) == {"Ito": 2180}',
        'assert statement_text("Ito", 2180) == "Ito: ¥2,180, 21 points"',
        '',
        '# the shell runs with real I/O in production, fakes here',
        'CSV = "customer,yen\\nIto,980\\nIto,1200\\nSato,3260\\n"',
        'send_statements(lambda: io.StringIO(CSV), lambda to, text: print("mail:", text))'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 430, 'statements.py', 11, 'blue') +
        k.I(P + 'sh', 470, 20, '<span class="region-l">shell · I/O</span>', { w: 310, h: 250, cls: 'region tcleancode-adv-shell hidden' }) +
        k.I(P + 'rd', 490, 48, '<span class="chip amber" id="' + P + 'rdt"></span>', { cls: 'tcleancode-adv-io hidden' }) +
        k.I(P + 'co', 500, 96, '<div class="hd" id="' + P + 'coh"></div>pure logic<div class="tcleancode-chips"><span class="chip blue" id="' + P + 'c1"></span>' +
          '<span class="chip blue" id="' + P + 'c2"></span></div>', { w: 250, cls: 'card green tcleancode-adv-core hidden' }) +
        k.I(P + 'sm', 490, 226, '<span class="chip red" id="' + P + 'smt"></span>', { cls: 'tcleancode-adv-io hidden' }) +
        k.meter(P + 'm0', 470, 284, 150, 'Tests', 'red') +
        k.meter(P + 'm1', 630, 284, 150, 'Seconds to run', 'red') +
        k.row(P + 't0', 20, 262, 430, '✓', '<code>totals_by_customer(rows)</code> gives <code>{"Ito": 2180}</code>', 'green') +
        k.row(P + 't1', 20, 300, 430, '✓', '<code>statement_text("Ito", 2180)</code> gives 21 points', 'green') +
        k.note(P + 'n', 20, 346, 760) +
        k.moral(P + 'moral', 'Keep decisions pure; push I/O to the edges'),
      steps: [
        { line: [0], say: 'Each month Hoshi Bento emails every customer a statement. This function <b>reads a file, does the maths and sends mail</b>, all mixed together.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3400 },
        { line: [0], say: 'Colour it: <b>file</b>, <b>logic</b>, <b>network</b>. The interesting part, the maths, is wrapped in I/O on both sides.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2], 'cool', [3, 4, 5, 6, 8, 9], 'bad', [7, 10]));
        }, wait: 3400 },
        { line: [0], say: 'To test one points rule you need a <b>CSV on disk and a mail server</b>. So the team has only 3 slow tests, and none for the rounding.', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2], 'cool', [3, 4, 5, 6, 8, 9], 'bad', [7, 10]));
          meters(a, 0);
        }, wait: 3600 },
        { line: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13], say: 'Split it. A <b>functional core</b> takes plain data and returns plain data: no files, no network, no clock.', run: function (a) {
          k.paint(a, [P + 'c', P + 'co'].concat(M));
          TC.lines(a, P + 'c', V.code.core, TC.mk('cool', [0, 1, 2, 3, 4, 5, 7, 8, 9]), [0, 7]);
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [15, 16, 17, 18, 19], say: 'Around it, a thin <b>imperative shell</b> reads the file, calls the core and sends the mail. It has almost no logic to get wrong.', run: function (a) {
          k.paint(a, [P + 'c'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.shell, TC.mk('hot', [1], 'bad', [3], 'cool', [2]), [0, 1, 2, 3]);
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          a.send(P + 'rd', P + 'co', 'rows');
          a.later(800, function () { a.send(P + 'co', P + 'sm', 'text', 'ok'); });
          meters(a, 0);
        }, wait: 3600 },
        { line: [21, 22, 23, 24], say: 'Now the core is tested with plain values: <b>12 tests in 0.04 s</b> instead of 3 tests in 7.5 s.', run: function (a) {
          k.paint(a, [P + 'c', P + 't0', P + 't1'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.core, {});
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
        }, wait: 3600 },
        { line: [16, 26, 27, 28], say: 'The shell gets its I/O <b>passed in</b>, so even it can run with a fake file and a fake mailer. That is dependency injection, the next lesson.', run: function (a) {
          k.paint(a, [P + 'c'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.shell, TC.mk('good', [0]));
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
        }, wait: 3600 },
        { line: [3, 15], say: 'Push I/O to the <b>edges</b>: read early, decide in the middle, write late. The same shape works for web handlers, batch jobs and serverless functions.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.core, {});
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
          k.say(a, P + 'n', 'blue', 'A sign you got it right: the core never imports <code>open</code>, <code>requests</code>, <code>smtplib</code> or <code>datetime.now</code>.');
        }, wait: 3800 },
        { line: [28], say: 'The maths is now tested in milliseconds, and the I/O is a few dull lines.', run: function (a) {
          k.paint(a, [P + 'c', P + 'moral'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.core, TC.mk('good', [0, 7]));
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Dependency injection & legacy seams ======================= */
  (function () {
    var P = 'tcleancode-adv-di-', k = TC.kit();
    var RUSH = [11, 14], RUSH_FEE = 100, TOTAL = 2180, NOON = 12;
    var charged = TOTAL + (NOON >= RUSH[0] && NOON < RUSH[1] ? RUSH_FEE : 0);
    var NIGHT = [980, 1200];
    if (charged !== 2280 || NIGHT[0] + NIGHT[1] !== 2180) throw new Error('tcleancode-di-seams');
    var V = {
      code: {
        before: ['class Checkout:', '    def rush_fee_yen(self):', '        hour = datetime.now().hour', '        return 100 if 11 <= hour < 14 else 0', '',
          '    def charge(self, total_yen):', '        pay = PayClient(os.environ["PAY_KEY"])', '        return pay.charge(total_yen + self.rush_fee_yen())'],
        after: ['class Checkout:', '    def __init__(self, pay, clock=datetime.now):', '        self.pay, self.clock = pay, clock', '', '    def rush_fee_yen(self):',
          '        return 100 if 11 <= self.clock().hour < 14 else 0', '', '    def charge(self, total_yen):', '        return self.pay.charge(total_yen + self.rush_fee_yen())'],
        test: ['fake = FakePay()', 'noon = lambda: datetime(2026, 12, 1, 12, 0)', 'Checkout(fake, clock=noon).charge(2180)', 'print(fake.charged)   # [2280]'],
        prod: ['# production: the real ones', 'checkout = Checkout(PayClient(key))', '# clock defaults to datetime.now'],
        legacy: ['def nightly_report(rows):', '    total = sum(rows)', '    send_to_bank([total])   # real bank call', '    return total'],
        seam: ['def nightly_report(rows, send=send_to_bank):', '    total = sum(rows)', '    send([total])', '    return total', '', '# in the test', 'sent = []',
          'nightly_report([980, 1200], send=sent.append)', 'assert sent == [[2180]]'],
        box: ['datetime.now()', 'PayClient', 'Checkout', 'clock = 12:00', 'FakePay']
      }
    };
    var box = function (id, x, y, w, n, small, tn) {
      return k.I(id, x, y, '<span id="' + id + 't"></span>' + (small ? '<small>' + small + '</small>' : ''), { w: w, cls: 'card ' + tn + ' tcleancode-adv-dep hidden' });
    };
    var names = function (a) { ['clk', 'pay', 'ck', 'fclk', 'fpay'].forEach(function (b, i) { a.text(P + b + 't', V.code.box[i]); }); };
    var real = [P + 'clk', P + 'pay', P + 'ck'];
    var seams = [P + 'ts', P + 's0', P + 's1', P + 's2'];
    S.push({
      level: 'adv', id: 'di-seams', title: 'Dependency Injection & Legacy Seams', pillar: 'Testability', file: 'checkout.py',
      tag: 'Code that <b>creates</b> its own clock or payment client cannot be tested. <b>Pass dependencies in</b>; in legacy code, first find a <b>seam</b> where behaviour can be swapped.',
      code: [
        '# Hoshi Bento · dependency injection and seams',
        'from datetime import datetime',
        '',
        'class Checkout:',
        '    def __init__(self, pay, clock=datetime.now):  # dependencies come in',
        '        self.pay, self.clock = pay, clock',
        '',
        '    def rush_fee_yen(self):',
        '        return 100 if 11 <= self.clock().hour < 14 else 0',
        '',
        '    def charge(self, total_yen):',
        '        return self.pay.charge(total_yen + self.rush_fee_yen())',
        '',
        'class FakePay:  # a test double: records, never charges',
        '    def __init__(self):',
        '        self.charged = []',
        '    def charge(self, amount):',
        '        self.charged.append(amount)',
        '        return "ok"',
        '',
        'fake = FakePay()',
        'noon = lambda: datetime(2026, 12, 1, 12, 0)',
        'Checkout(fake, clock=noon).charge(2180)',
        'print(fake.charged)  # [2280]',
        '',
        '# legacy code: add a seam (a parameter with a default), body untouched',
        'def send_to_bank(rows):',
        '    raise RuntimeError("real bank call")',
        '',
        'def nightly_report(rows, send=send_to_bank):',
        '    total = sum(rows)',
        '    send([total])',
        '    return total',
        '',
        'sent = []',
        'print(nightly_report([980, 1200], send=sent.append), sent)  # 2180 [[2180]]'
      ].join('\n'),
      html: LL.svg(
        k.wire(P + 'w0', 'M 600 150 L 548 86', { cls: 'tcleancode-adv-red' }) +
        k.wire(P + 'w1', 'M 650 150 L 706 86', { cls: 'tcleancode-adv-red' }) +
        k.wire(P + 'w2', 'M 540 268 L 596 206', { cls: 'tcleancode-adv-green' }) +
        k.wire(P + 'w3', 'M 710 268 L 654 206', { cls: 'tcleancode-adv-green' })) +
        k.card(P + 'c', 20, 20, 430, 'checkout.py', 9, 'blue') +
        box(P + 'clk', 470, 30, 140, 0, 'real time', 'red') +
        box(P + 'pay', 640, 30, 140, 1, 'real money', 'red') +
        box(P + 'ck', 545, 150, 160, 2, '', 'blue') +
        box(P + 'fclk', 470, 270, 140, 3, 'fixed for tests', 'green') +
        box(P + 'fpay', 640, 270, 140, 4, 'records only', 'green') +
        k.title(P + 'ts', 470, 20, 310, 'Seams: change behaviour without editing that line') +
        k.row(P + 's0', 470, 56, 310, '1', 'A <b>parameter with a default</b>: <code>send=send_to_bank</code>', 'blue') +
        k.row(P + 's1', 470, 112, 310, '2', '<b>Subclass and override</b> the method that calls out', 'blue') +
        k.row(P + 's2', 470, 168, 310, '3', '<b>Patch</b> the module function in the test (<code>unittest.mock.patch</code>)', 'blue') +
        k.note(P + 'n', 20, 250, 430) +
        k.moral(P + 'moral', 'Pass dependencies in; in legacy code, find a seam first'),
      steps: [
        { line: [3], say: 'Checkout <b>creates</b> what it needs: it reads the real clock and builds a real payment client inside its methods.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [2, 6]));
        }, wait: 3400 },
        { line: [7, 8], say: 'So every test depends on the <b>time of day</b> and charges a <b>real card</b>. A test of the lunch-rush fee passes only between 11:00 and 14:00.', run: function (a) {
          k.paint(a, [P + 'c', P + 'w0', P + 'w1'].concat(real));
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [2, 6]));
          names(a);
        }, wait: 3800 },
        { line: [4, 5, 8, 11], say: '<b>Dependency injection</b>: pass the clock and the payment client in. Checkout still uses them, but no longer chooses them.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 5, 8]), [1, 2, 5, 8]);
          names(a);
        }, wait: 3600 },
        { line: [13, 14, 15, 16, 17, 18, 20, 21, 22, 23], say: 'In a test, pass a <b>FakePay</b> that only records and a clock fixed at 12:00. Same result every run: <b>¥2,280</b>, that is 2,180 plus the ¥100 rush fee.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck', P + 'fclk', P + 'fpay', P + 'w2', P + 'w3']);
          TC.lines(a, P + 'c', V.code.test, TC.mk('good', [3]));
          names(a);
        }, wait: 3800 },
        { line: [4], say: 'Production passes the real ones. A <b>default</b> such as <code>clock=datetime.now</code> keeps normal calls short. No framework is needed in Python.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck', P + 'clk', P + 'pay']);
          TC.lines(a, P + 'c', V.code.prod, {});
          names(a);
        }, wait: 3600 },
        { line: [26, 27], say: 'Ken’s <b>nightly_report</b> is legacy code: no tests, and it calls the bank directly. Redesigning it is a big job. How do we test it <b>today</b>?', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [2]));
        }, wait: 3600 },
        { line: [25], say: 'Find a <b>seam</b>: a place where you can change what the code does <b>without editing that place</b>. Michael Feathers describes several kinds.', run: function (a) {
          k.paint(a, [P + 'c'].concat(seams));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [2]));
        }, wait: 3600 },
        { line: [29, 30, 31, 32, 34, 35], say: 'The smallest seam: a parameter with a default. Old callers do not change, and the test passes <code>sent.append</code> and checks <b>2,180</b>.', run: function (a) {
          k.paint(a, [P + 'c'].concat(seams));
          TC.lines(a, P + 'c', V.code.seam, TC.mk('good', [0, 2], 'cool', [7, 8]), [0, 2, 5, 6, 7, 8]);
          a.add(P + 's0', 'glow');
          a.rm(P + 's1 ' + P + 's2', 'glow');
        }, wait: 3800 },
        { line: [29], say: 'A seam is a <b>first step</b>, not the goal. With tests in place, refactor towards clean injection; the seam shows where the dependency belongs.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(seams));
          TC.lines(a, P + 'c', V.code.seam, {});
          a.rm(P + 's0 ' + P + 's1 ' + P + 's2', 'glow');
          k.say(a, P + 'n', 'amber', 'Patching with <code>mock.patch</code> works without touching the code at all, but the test then depends on import paths. Prefer a real seam when you can add one.');
        }, wait: 3800 },
        { line: [35], say: 'Checkout is testable by design; nightly_report is testable by a seam. Both now run without a bank.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck', P + 'fclk', P + 'fpay', P + 'w2', P + 'w3', P + 'moral']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2]));
          names(a);
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'safe-refactoring': {
      facts: [['Refactoring', 'A change to the internal structure of code that keeps its observable behaviour'],
        ['Characterization test', 'A test that records what existing code does today, right or wrong'],
        ['Two hats', 'Either refactor or add behaviour in one step, never both'],
        ['Small steps', 'Each step is tiny, tested and committed, so a failure points to one move'],
        ['Revert, don’t debug', 'If a step goes red and the cause is not obvious, undo it and take a smaller step']],
      pitfalls: ['“Fixing” odd behaviour during a refactor: users may rely on it, and the change hides in a refactor commit.',
        'Refactoring without tests on the paths you touch.',
        'Long-lived refactoring branches that drift from main and end in painful merges.'],
      uses: ['Before a feature: refactor first (preparatory refactoring), then add the feature in its own commit.',
        'Legacy rescue: pin the most-used paths with characterization tests, then improve them.'],
      interview: [{ q: 'How do you refactor code that has no tests?', a: 'Add characterization tests that capture current behaviour on the paths you will change, then refactor in small steps, running them after each.' },
        { q: 'What would you do if a refactoring step breaks a test?', a: 'Revert to the last green state and redo it in smaller steps, rather than debugging a large change.' }]
    },
    'polymorphism': {
      facts: [['Polymorphism', 'Different classes answer the same method call in their own way'],
        ['Replace Conditional with Polymorphism', 'Turn a type switch repeated in many places into one class per type'],
        ['Dispatch table', 'A dict from key to value or function; simpler when only data or one behaviour varies'],
        ['Open/closed principle', 'Add new behaviour by adding code (a class) rather than editing existing branches']],
      pitfalls: ['Building a class hierarchy for two cases that will never grow.',
        'Leaving one type check behind, so the old chain and the new classes disagree.',
        'Classes that only hold a value: a dict or an Enum with data is clearer.'],
      uses: ['Delivery plans, payment methods, tax rules per region, export formats.',
        'Python’s <code>functools.singledispatch</code> picks a function by the type of the first argument.'],
      interview: [{ q: 'When is replacing a conditional with polymorphism worth it?', a: 'When the same switch on a type appears in several places and new types are added over time. Then each type keeps its behaviour together and new types touch one place.' },
        { q: 'What is a simpler alternative in Python?', a: 'A dict mapping each key to a value or a function, when the types differ only in data or in one small behaviour.' }]
    },
    'io-logic': {
      facts: [['Functional core', 'Pure functions: output depends only on input, no side effects'],
        ['Imperative shell', 'Thin outer code that reads, calls the core and writes'],
        ['Side effect', 'Anything beyond returning a value: files, network, database, printing, the clock'],
        ['Hexagonal architecture', 'A related idea: business logic in the middle, adapters for I/O at the edges']],
      pitfalls: ['Passing open file handles or database sessions into the core, which brings I/O back in.',
        'A “core” that calls <code>datetime.now()</code>: time is input; pass it in.',
        'Over-splitting simple scripts where the I/O is the whole job.'],
      uses: ['Billing, pricing and reporting rules tested without a database.',
        'Serverless handlers: parse the event, call pure logic, write the result.'],
      interview: [{ q: 'Why separate I/O from logic?', a: 'Pure logic is fast and simple to test with plain values, and easy to reuse. The I/O shell becomes thin, so fewer slow integration tests are needed.' },
        { q: 'What goes into the shell?', a: 'Reading files and requests, database and network calls, the clock, logging and sending results. It calls the core with plain data.' }]
    },
    'di-seams': {
      facts: [['Dependency injection', 'A component receives its collaborators (clock, client, repository) instead of creating them'],
        ['Test double', 'A stand-in for a real dependency: fake, stub, mock or spy'],
        ['Seam', 'A place where behaviour can be changed without editing the code at that place (Michael Feathers)'],
        ['Legacy code', 'In Feathers’ sense: code without tests']],
      pitfalls: ['Injecting everything, even pure helpers, which makes constructors noisy for no gain.',
        'Mocks that check every internal call, so tests break on every refactor.',
        'Global singletons and module-level clients created at import time: hard seams to work with.'],
      uses: ['Payment, email and SMS clients swapped for fakes in tests and sandboxes.',
        'A fixed clock in tests of cut-off times, rush fees and expiry dates.'],
      interview: [{ q: 'How do you test code that calls <code>datetime.now()</code>?', a: 'Pass the clock in (a parameter or constructor argument, with <code>datetime.now</code> as the default) and give tests a fixed clock.' },
        { q: 'What is a seam in legacy code?', a: 'A point where you can swap behaviour without editing that code, such as a parameter with a default, an overridable method or a patchable module function. It lets you add tests before refactoring.' }]
    }
  });
})();
