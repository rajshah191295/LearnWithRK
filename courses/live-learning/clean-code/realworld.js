/* Clean Code & Refactoring track: Real world (level 'pro'): a legacy module refactored step by step, an incident
 * caused by a "pure refactor", code review etiquette, and when not to refactor.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the stage kit window.TCLEANCODE from core.js (loaded first). Every step paints its full end state.
 * Every class and id starts with tcleancode- (CSS: core.css, advanced.css for commit dots, realworld.css).
 * Hoshi Bento, its people, its review data, invoices and the incident are fictional examples. */
(function () {
  'use strict';
  var TC = window.TCLEANCODE;
  var S = [];

  /* ======================= 1. A legacy module, step by step ======================= */
  (function () {
    var P = 'tcleancode-pro-lm-', k = TC.kit();
    /* commit label, longest function (lines), tests, copy-pasted tax blocks, globals */
    var C = [['Before', 212, 0, 4, 6], ['Pin 18 cases', 212, 18, 4, 6], ['Rename', 212, 18, 4, 6], ['Name constants', 204, 18, 4, 6],
      ['Extract functions', 58, 26, 4, 6], ['Remove copies', 41, 26, 0, 6], ['Pass config in', 41, 30, 0, 0], ['Split I/O', 24, 38, 0, 0]];
    var MAX = [212, 38, 4, 6];
    var mono = function (col, dir) { return C.every(function (c, i) { return i === 0 || (dir < 0 ? c[col] <= C[i - 1][col] : c[col] >= C[i - 1][col]); }); };
    var tax = function (sub, disc) { return Math.floor((sub - disc) * 8 / 100); };
    if (C.length !== 8 || !mono(1, -1) || !mono(2, 1) || !mono(3, -1) || !mono(4, -1) || C[7][2] !== MAX[1] ||
      2180 + tax(2180, 0) + 300 !== 2654 || 3600 - 360 + tax(3600, 360) !== 3499) throw new Error('tcleancode-legacy-module');
    var V = {
      code: [
        ['# billing.py (2019) · run() is 212 lines', 'TOTAL = 0; DISC = 0; FLAG = False  # + 3 more', 'def run(d):', '    global TOTAL, DISC, FLAG',
          '    for x in d["l"]:', '        TOTAL += x[1] * x[2]', '    print("DEBUG", TOTAL)', '    # ... 200 more lines, tax rule pasted 4 times'],
        ['# test_billing_pin.py', 'CASES = load_recorded("orders-2026-11.json")  # 18', '', 'def test_pinned():', '    for order, expected in CASES:',
          '        reset_globals()', '        assert run(order) == expected'],
        ['def run(order):', '    global TOTAL, DISC, FLAG', '    for name, price, qty in order["lines"]:', '        TOTAL += price * qty', '    # ... print("DEBUG") removed'],
        ['TAX_RATE_TAKEOUT = 0.08', 'FREE_DELIVERY_MIN_YEN = 3000', 'DELIVERY_FEE_YEN = 300', '', 'def run(order):', '    ...'],
        ['def run(order):', '    subtotal = lines_total(order)', '    discount = loyalty_discount(order, subtotal)', '    tax = tax_yen(subtotal - discount)',
          '    fee = delivery_fee_yen(subtotal)', '    ...'],
        ['# 4 pasted copies of the tax rule -> 1 function', 'def tax_yen(amount_yen):', '    return int(amount_yen * TAX_RATE_TAKEOUT)'],
        ['def run(order, config):   # no more globals', '    subtotal = lines_total(order)', '    ...', '', 'run(order, Config.from_file("shop.toml"))'],
        ['def build_invoice(order):   # pure', '    ...', '    return Invoice(subtotal, discount, tax, fee)', '', 'def main():   # shell: read, call, write',
          '    invoice = build_invoice(read_order())', '    save_pdf(invoice)']
      ]
    };
    var cIds = C.map(function (c, i) { return P + 'k' + i; });
    var M = [P + 'm0', P + 'm1', P + 'm2', P + 'm3'];
    var meters = function (a, n) {
      [1, 2, 3, 4].forEach(function (col, j) {
        var v = C[n][col], good = j === 1 ? v >= 18 : (j === 0 ? v <= 60 : v === 0);
        TC.setMeter(a, M[j], v / MAX[j], String(v), good ? 'green' : 'red');
      });
    };
    /* commits 1..n done (green), commit 0 = start (gray), the rest planned (dim) */
    var line = function (a, n) {
      C.forEach(function (c, i) {
        TC.tone(a, cIds[i], i === 0 ? 'gray' : (i <= n ? 'green' : 'gray'));
        if (i > n) a.add(cIds[i], 'dim'); else a.rm(cIds[i], 'dim');
      });
      return [P + 'bar'].concat(cIds);
    };
    var at = function (n, marks) {
      return function (a) {
        k.paint(a, [P + 'c'].concat(M, line(a, n)));
        TC.lines(a, P + 'c', V.code[n], marks || {}, Object.keys(marks || {}).map(Number));
        meters(a, n);
      };
    };
    S.push({
      level: 'pro', id: 'legacy-module', title: 'Refactoring a Legacy Module, Step by Step', pillar: 'Legacy', file: 'billing.py',
      tag: 'A real cleanup is not a rewrite. It is a <b>sequence of small, green commits</b> with a goal, each one easy to review and easy to undo.',
      code: [
        '# Hoshi Bento · billing.py after 7 small commits (simplified)',
        'from dataclasses import dataclass',
        '',
        'TAX_RATE_TAKEOUT = 0.08',
        'FREE_DELIVERY_MIN_YEN = 3000',
        'DELIVERY_FEE_YEN = 300',
        '',
        '@dataclass',
        'class Invoice:',
        '    subtotal: int',
        '    discount: int',
        '    tax: int',
        '    fee: int',
        '',
        '    @property',
        '    def total(self):',
        '        return self.subtotal - self.discount + self.tax + self.fee',
        '',
        'def lines_total(order):',
        '    return sum(price * qty for _, price, qty in order["lines"])',
        '',
        'def loyalty_discount(order, subtotal):',
        '    return subtotal // 10 if order.get("gold") else 0',
        '',
        'def tax_yen(amount_yen):',
        '    return int(amount_yen * TAX_RATE_TAKEOUT)',
        '',
        'def delivery_fee_yen(subtotal):',
        '    return 0 if subtotal >= FREE_DELIVERY_MIN_YEN else DELIVERY_FEE_YEN',
        '',
        'def build_invoice(order):  # pure: no globals, no I/O',
        '    subtotal = lines_total(order)',
        '    discount = loyalty_discount(order, subtotal)',
        '    tax = tax_yen(subtotal - discount)',
        '    return Invoice(subtotal, discount, tax, delivery_fee_yen(subtotal))',
        '',
        '# pinned cases recorded from the 2019 code before refactoring (2 of 18 shown)',
        'PINNED = [({"lines": [("karaage", 680, 2), ("salmon", 820, 1)]}, 2654),',
        '          ({"lines": [("deluxe", 1200, 3)], "gold": True}, 3499)]',
        'for order, expected in PINNED:',
        '    assert build_invoice(order).total == expected',
        'print("pinned cases pass:", len(PINNED), "of 18 shown")'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 430, 'billing.py', 8, 'blue') +
        k.meter(M[0], 470, 20, 310, 'Longest function (lines)', 'red') +
        k.meter(M[1], 470, 76, 310, 'Tests', 'red') +
        k.meter(M[2], 470, 132, 310, 'Pasted copies of the tax rule', 'red') +
        k.meter(M[3], 470, 188, 310, 'Global variables', 'red') +
        k.I(P + 'bar', 40, 287, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar' }) +
        C.map(function (c, i) {
          return k.I(cIds[i], 16 + i * 97, 278, '<b class="tcleancode-adv-dot"></b>' + c[0], { w: 90, cls: 'tcleancode-adv-cm' });
        }).join('') +
        k.note(P + 'n', 20, 196, 430) +
        k.moral(P + 'moral', 'Small green commits with a goal beat a heroic rewrite'),
      steps: [
        { line: [0], say: 'Hoshi Bento’s <b>billing.py</b> dates from 2019: a 212-line <code>run()</code>, six globals, the tax rule pasted four times, debug prints and <b>no tests</b>.', run: at(0, { 1: 'bad', 3: 'bad', 6: 'hot', 7: 'hot' }) },
        { line: [0], say: 'Mira sets a goal, not a rewrite: make billing <b>safe to change</b> before the express plan lands next month. Seven small commits are planned.', run: function (a) {
          at(0, {})(a);
          k.paint(a, [P + 'c', P + 'n'].concat(M, line(a, 0)));
          k.say(a, P + 'n', 'blue', 'Rule for every commit: the tests stay green, and a reviewer can read the diff in about 15 minutes.');
        } },
        { line: [36, 37, 38, 39, 40], say: 'Commit 1: <b>characterization tests</b>. Aiko replays 18 recorded November orders and pins today’s totals, odd ones included.', run: at(1, { 1: 'good', 5: 'hot', 6: 'good' }) },
        { line: [18, 19], say: 'Commit 2: <b>rename</b> <code>d</code>, <code>x[1]</code>, <code>x[2]</code> and remove the debug prints. Nothing else changes, so the diff is trivial to review.', run: at(2, { 0: 'good', 2: 'good', 3: 'good' }) },
        { line: [3, 4, 5], say: 'Commit 3: <b>name the constants</b>. 0.08, 3000 and 300 get names, in one place.', run: at(3, { 0: 'good', 1: 'good', 2: 'good' }) },
        { line: [18, 21, 24, 27, 30, 31, 32, 33], say: 'Commit 4: <b>extract functions</b> for lines, discount, tax and fee, each with its own small tests. The longest function drops from 204 to <b>58</b> lines.', run: at(4, { 1: 'good', 2: 'good', 3: 'good', 4: 'good' }) },
        { line: [24, 25], say: 'Commit 5: <b>remove the copies</b>. The four pasted tax blocks now call one <code>tax_yen()</code>. One rule, one place.', run: at(5, { 1: 'good', 2: 'good' }) },
        { line: [30], say: 'Commit 6: <b>pass config in</b> instead of reading six globals. Tests no longer have to reset hidden state between cases.', run: at(6, { 0: 'good', 4: 'cool' }) },
        { line: [30, 34, 39, 40], say: 'Commit 7: <b>split I/O</b>. <code>build_invoice</code> is pure; reading the order and saving the PDF live in a thin <code>main()</code>.', run: at(7, { 0: 'good', 4: 'cool', 5: 'cool', 6: 'cool' }) },
        { line: [41], say: 'Seven commits over two weeks, every one green and reviewable. The express plan then took <b>one day</b> instead of a week.', run: function (a) {
          at(7, {})(a);
          k.paint(a, [P + 'c', P + 'moral'].concat(M, line(a, 7)));
        } }
      ].map(function (st) { st.wait = st.wait || 3600; return st; })
    });
  })();

  /* ======================= 2. When a refactor broke billing ======================= */
  (function () {
    var P = 'tcleancode-pro-in-', k = TC.kit();
    var AM = [2180, 2310, 1990, 3260, 1460, 2730, 980, 3640, 1570, 2060];
    var oldTax = function (a) { return Math.floor(a * 8 / 100); };
    var newTax = function (a) { return Math.round(a * 8 / 100); };
    var diff = AM.filter(function (a) { return oldTax(a) !== newTax(a); });
    var PIN = [2180, 3240];
    if (diff.length !== 5 || PIN.some(function (a) { return oldTax(a) !== newTax(a); }) ||
      AM.some(function (a) { return (a * 8) % 100 === 50; })) throw new Error('tcleancode-refactor-incident');
    var EV = [['Mon 10:00', 'PR #212 merged'], ['Mon 14:00', 'Deployed'], ['Wed 09:40', 'Customer reports +¥1'], ['Wed 10:15', 'Rolled back'], ['Fri', 'Blameless postmortem']];
    var V = {
      code: {
        diff: ['def tax_yen(amount_yen):', '-    return int(amount_yen * TAX_RATE)', '+    return round(amount_yen * TAX_RATE)'],
        shadow: ['# shadow run: old vs new on real past invoices', 'diffs = [a for a in AMOUNTS', '         if old_tax(a) != new_tax(a)]', 'print(len(diffs), "of", len(AMOUNTS))  # 5 of 10'],
        fix: ['def tax_yen(amount_yen):', '    exact = Decimal(amount_yen) * Decimal("0.08")', '    return int(exact.quantize(Decimal("1"),', '                              rounding=ROUND_DOWN))']
      }
    };
    var rows = AM.map(function (a, i) { return P + 'r' + i; });
    var table = function (a, mode) {
      AM.forEach(function (amt, i) {
        var d = oldTax(amt) !== newTax(amt), pin = PIN.indexOf(amt) >= 0;
        a.text(rows[i] + 'a', TC.yen(amt));
        a.text(rows[i] + 'x', (amt * 8 / 100).toFixed(1));
        a.text(rows[i] + 'o', TC.yen(oldTax(amt)));
        a.text(rows[i] + 'n', mode === 'old' ? '' : TC.yen(newTax(amt)));
        TC.tone(a, rows[i], mode === 'pin' ? (pin ? 'blue' : 'gray') : (mode !== 'old' && d ? 'red' : 'gray'));
      });
      return [P + 'th'].concat(rows);
    };
    var eIds = EV.map(function (e, i) { return P + 'e' + i; });
    var events = function (a, n) {
      eIds.forEach(function (id, i) { TC.tone(a, id, i === 2 ? 'red' : (i === 3 ? 'green' : (i === 4 ? 'purple' : 'blue'))); });
      return [P + 'bar'].concat(eIds.slice(0, n));
    };
    var acts = [P + 'ta', P + 'a0', P + 'a1', P + 'a2', P + 'a3'];
    S.push({
      level: 'pro', id: 'refactor-incident', title: 'When a Refactor Broke Billing', pillar: 'Incident', file: 'incident_212.py',
      tag: 'A “pure refactor” changed how tax was rounded, and invoices went up by <b>¥1</b>. What happened, how the team responded, and what they changed so it cannot repeat.',
      code: [
        '# Hoshi Bento · incident review: int() vs round() on tax (fictional data)',
        'from decimal import Decimal, ROUND_DOWN',
        '',
        'TAX_RATE = 0.08',
        '',
        'def old_tax(amount_yen):  # 2019 code: drops the fraction',
        '    return int(amount_yen * TAX_RATE)',
        '',
        'def new_tax(amount_yen):  # PR #212: "just a cleanup"',
        '    return round(amount_yen * TAX_RATE)',
        '',
        '# a sample of November invoices (before tax, yen)',
        'AMOUNTS = [2180, 2310, 1990, 3260, 1460, 2730, 980, 3640, 1570, 2060]',
        'diffs = [a for a in AMOUNTS if old_tax(a) != new_tax(a)]',
        'print(len(diffs), "of", len(AMOUNTS), "invoices differ")  # 5 of 10',
        '',
        '# the pinned cases only had fractions below .5, so both versions agreed',
        'print([a * 8 / 100 for a in (2180, 3240)])  # [174.4, 259.2]',
        '',
        '# the fix: one explicit rule, in Decimal, with its own edge-case test',
        'def tax_yen(amount_yen):',
        '    exact = Decimal(amount_yen) * Decimal("0.08")',
        '    return int(exact.quantize(Decimal("1"), rounding=ROUND_DOWN))',
        '',
        'assert all(tax_yen(a) == old_tax(a) for a in AMOUNTS)',
        'print(round(2.5), round(3.5))  # 2 4: Python rounds halves to even'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 400, 'billing.py · PR #212', 4, 'blue') +
        k.I(P + 'ok', 20, 128, '<span class="chip green">pinned cases: 18 of 18 pass</span>', {}) +
        k.I(P + 'th', 440, 18, '<span>Amount</span><span>× 8%</span><span>int()</span><span>round()</span>', { w: 340, h: 20, cls: 'tcleancode-pro-tr tcleancode-pro-th' }) +
        AM.map(function (a, i) {
          return k.I(rows[i], 440, 42 + i * 23, '<span id="' + rows[i] + 'a"></span><span id="' + rows[i] + 'x"></span><span id="' + rows[i] + 'o"></span><span id="' + rows[i] + 'n"></span>',
            { w: 340, h: 20, cls: 'tcleancode-pro-tr gray' });
        }).join('') +
        k.title(P + 'ta', 440, 20, 340, 'Postmortem actions') +
        k.row(P + 'a0', 440, 44, 340, '1', 'Test edge cases: tax fractions .0, .4, .5, .6 and .9', 'green') +
        k.row(P + 'a1', 440, 96, 340, '2', 'Money in integer yen or <code>Decimal</code>, with one written rounding rule', 'green') +
        k.row(P + 'a2', 440, 148, 340, '3', 'Rounding is behaviour: never inside a “refactor” PR', 'green') +
        k.row(P + 'a3', 440, 200, 340, '4', 'Before release, compare old and new on last month’s real invoices', 'green') +
        k.I(P + 'bar', 40, 309, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar' }) +
        EV.map(function (e, i) {
          return k.I(eIds[i], 16 + i * 156, 300, '<b class="tcleancode-adv-dot"></b>' + e[1] + '<small>' + e[0] + '</small>', { w: 140, cls: 'tcleancode-adv-cm' });
        }).join('') +
        k.note(P + 'n', 20, 166, 400) +
        k.moral(P + 'moral', 'A refactor that changes a single yen is a behaviour change'),
      steps: [
        { line: [8, 9], say: 'PR #212: “Refactor: tidy the tax function”. One line changed <code>int()</code> to <code>round()</code>. It <b>looked</b> like a cleanup.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [16, 17], say: 'All 18 pinned cases passed, Ken approved, and it shipped on Monday afternoon.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ok'].concat(events(a, 2)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [0], say: 'Wednesday 09:40: a company customer reports that their invoice is <b>¥1 higher</b> than the menu price calculator.', run: function (a) {
          k.paint(a, [P + 'c', P + 'ok'].concat(events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
          a.flash(eIds[2], 'shake');
        } },
        { line: [5, 6, 8, 9, 12, 13, 14], say: '<code>int()</code> drops the fraction; <code>round()</code> goes to the nearest yen. When the tax ends in .5 or more, the new code charges <b>¥1 more</b>: 5 of these 10 invoices.', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [16, 17], say: 'Why did the tests miss it? Every pinned order had a fraction <b>below .5</b>, where both versions agree. The tests were real; they just did not cover the edge.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(table(a, 'pin'), events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, {});
          k.say(a, P + 'n', 'amber', 'Pinned 2,180 → tax 174.4 and 3,240 → 259.2. Both round <b>down</b> either way, so the change was invisible to them.');
        } },
        { line: [5, 6], say: 'Wednesday 10:15: <b>roll back first</b>, investigate second. Reverting the commit stopped new wrong invoices within the hour.', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 4)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('good', [1], 'fade', [2]));
        } },
        { line: [12, 13, 14], say: 'Then repair: find the affected invoices, issue corrected ones, refund the extra yen, and <b>tell customers plainly</b> what happened.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(table(a, 'new'), events(a, 4)));
          TC.lines(a, P + 'c', V.code.shadow, TC.mk('cool', [1, 2, 3]));
          k.say(a, P + 'n', 'blue', 'For a business customer, a short, honest note with the corrected invoice keeps trust. Silence or a vague answer costs more than ¥1.');
        } },
        { line: [19, 20, 21, 22, 23, 24], say: 'A <b>blameless postmortem</b> asks what in the process let this through, not who typed it. Four actions came out of it.', run: function (a) {
          k.paint(a, [P + 'c'].concat(acts, events(a, 5)));
          TC.lines(a, P + 'c', V.code.fix, TC.mk('good', [1, 2, 3]));
        } },
        { line: [12, 13, 14], say: 'The cheapest guard is a <b>shadow comparison</b>: run old and new code on real past data. A pure refactor must give <b>0</b> differences; this one gave 5 in 10.', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 5)));
          TC.lines(a, P + 'c', V.code.shadow, TC.mk('hot', [3]));
        } },
        { line: [25], say: 'Bonus trap: Python’s <code>round()</code> sends halves to the <b>even</b> number, so <code>round(2.5)</code> is 2. Write the money rule down and use <code>Decimal</code>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'moral'].concat(acts, events(a, 5)));
          TC.lines(a, P + 'c', V.code.fix, TC.mk('good', [1, 2, 3]));
        } }
      ].map(function (st) { st.wait = 3700; return st; })
    });
  })();

  /* ======================= 3. Code review etiquette ======================= */
  (function () {
    var P = 'tcleancode-pro-cr-', k = TC.kit();
    var PRS = [[80, 10], [350, 14], [1400, 15]];           /* changed lines, minutes of review (fictional team data) */
    var per = PRS.map(function (p) { return p[1] / p[0] * 100; });
    var CHANGED = 140, FILES = 3;
    if (per[0] !== 12.5 || per[1] !== 4 || per[2].toFixed(1) !== '1.1' || CHANGED !== 140) throw new Error('tcleancode-code-review');
    var bad = [P + 'b0', P + 'b1', P + 'b2'], good = [P + 'g0', P + 'g1', P + 'g2', P + 'g3'];
    var bars = [P + 'm0', P + 'm1', P + 'm2'];
    var auth = [P + 'ta', P + 'u0', P + 'u1', P + 'u2', P + 'u3'];
    var chart = function (a) { bars.forEach(function (id, i) { TC.setMeter(a, id, per[i] / per[0], per[i].toFixed(1), i ? (i === 1 ? 'amber' : 'red') : 'green'); }); return [P + 'tc'].concat(bars); };
    var pr = [P + 'pr'];
    S.push({
      level: 'pro', id: 'code-review', title: 'Code Review Etiquette', pillar: 'Teamwork', file: 'review.py',
      tag: 'A review is a conversation about <b>code</b>, not a verdict on a person. Small PRs, clear reasons and explicit <b>severity labels</b> make reviews fast and kind.',
      code: [
        '# Hoshi Bento · review data and comment labels (fictional team data)',
        'PRS = [  # changed lines, minutes of review',
        '    (80, 10),',
        '    (350, 14),',
        '    (1400, 15),',
        ']',
        'for lines, minutes in PRS:',
        '    print(f"{lines:>5} lines: {minutes / lines * 100:.1f} min per 100 lines")',
        '# 12.5, 4.0 and 1.1 minutes per 100 lines',
        '',
        'LABELS = {"blocking": "must change before merge",',
        '          "suggestion": "worth discussing, the author decides",',
        '          "nit": "tiny and optional",',
        '          "praise": "keep doing this"}',
        '',
        'COMMENTS = [',
        '    ("blocking", "fee_yen() returns None for \'eco\'. Could we add a test per plan?"),',
        '    ("suggestion", "Only the value differs per plan. Would a dict be simpler?"),',
        '    ("nit", "Typo in the docstring: \'recieve\'."),',
        '    ("praise", "The guard clauses make check() much easier to read."),',
        ']',
        'for label, text in COMMENTS:',
        '    assert label in LABELS',
        '    print(f"[{label}] {text}")'
      ].join('\n'),
      html:
        k.I(P + 'pr', 20, 20, '<div class="hd">PR #230</div><p>Extract delivery fee and add guard clauses</p>' +
          '<div class="field"><i>changed lines</i><b>140</b></div><div class="field"><i>files</i><b>3</b></div><div class="field"><i>author → reviewer</i><b>Aiko → Ken</b></div>',
          { w: 340, cls: 'card blue tcleancode-pro-pr' }) +
        k.title(P + 'tc', 400, 20, 380, 'Review minutes per 100 changed lines (team data)') +
        k.meter(bars[0], 400, 46, 380, 'Small PR: 80 lines', 'green') +
        k.meter(bars[1], 400, 102, 380, 'Medium PR: 350 lines', 'amber') +
        k.meter(bars[2], 400, 158, 380, 'Large PR: 1,400 lines', 'red') +
        k.row(bad[0], 400, 30, 380, 'K', '“This is wrong.”', 'red') +
        k.row(bad[1], 400, 84, 380, 'K', '“Why would anyone write it like this?”', 'red') +
        k.row(bad[2], 400, 138, 380, 'K', '“Use a dict.”', 'red') +
        k.row(good[0], 400, 20, 380, '!', '<b>[blocking]</b> <code>fee_yen()</code> returns None for “eco”. Could we add a test per plan?', 'red') +
        k.row(good[1], 400, 84, 380, '?', '<b>[suggestion]</b> Only the value differs per plan. Would a dict be simpler? Happy either way.', 'amber') +
        k.row(good[2], 400, 148, 380, '·', '<b>[nit]</b> Typo in the docstring: “recieve”.', 'gray') +
        k.row(good[3], 400, 196, 380, '★', '<b>[praise]</b> The guard clauses make <code>check()</code> much easier to read.', 'green') +
        k.I(P + 'lg', 20, 200, '<div class="tcleancode-chips"><span class="chip red">blocking: fix before merge</span><span class="chip amber">suggestion: author decides</span>' +
          '<span class="chip">nit: optional</span><span class="chip green">praise: keep doing this</span></div>', { w: 340 }) +
        k.title(auth[0], 400, 20, 380, 'The author’s side') +
        k.row(auth[1], 400, 44, 380, '1', 'Write a description: <b>why</b>, what changed, how it was tested', 'blue') +
        k.row(auth[2], 400, 96, 380, '2', '<b>Review your own diff</b> before asking anyone else', 'blue') +
        k.row(auth[3], 400, 148, 380, '3', 'Keep refactoring and behaviour changes in <b>separate PRs</b>', 'blue') +
        k.row(auth[4], 400, 200, 380, '4', 'Answer every comment: “fixed in 3f2a” or <b>why not</b>, without defending yourself', 'blue') +
        k.I(P + 'ok', 20, 200, '<span class="chip green">Approved · 1 suggestion and 1 nit left to Aiko</span>', {}) +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'Review the code, not the coder; make reasons and severity explicit'),
      steps: [
        { line: [0], say: 'Aiko opens PR #230, “Extract delivery fee and add guard clauses”: <b>140 changed lines</b> in 3 files. Ken reviews it.', run: function (a) {
          k.paint(a, pr);
        } },
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'Size matters. In this team’s data, reviewers spend <b>12.5 minutes</b> per 100 lines on small PRs and about <b>1 minute</b> on huge ones. Big PRs get skimmed.', run: function (a) {
          k.paint(a, pr.concat(chart(a)));
        } },
        { line: [15], say: 'Three comments that hurt: they judge the person, give orders with no reason, and hide <b>how serious</b> each point is.', run: function (a) {
          k.paint(a, pr.concat(bad));
        } },
        { line: [15, 16, 17, 18, 19, 20], say: 'The same points, rewritten: talk about the <b>code</b>, ask a question, give the <b>reason</b>, and label the <b>severity</b>.', run: function (a) {
          k.paint(a, pr.concat(good));
        } },
        { line: [10, 11, 12, 13], say: 'Labels let Aiko <b>prioritise</b>: blocking must be fixed before merge, a suggestion is open to discussion, a nit is optional.', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'lg']));
          a.rm(good, 'glow'); a.add(good[0], 'glow');
        } },
        { line: [19], say: 'Say what is good, <b>specifically</b>. It tells the author what to keep doing and makes the hard comments easier to hear.', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'lg']));
          a.rm(good, 'glow'); a.add(good[3], 'glow');
        } },
        { line: [0], say: 'The author has etiquette too. A good PR makes the reviewer’s job short.', run: function (a) {
          k.paint(a, pr.concat(auth));
        } },
        { line: [0], say: 'In many teams in Japan, blunt written criticism reads as harsh. Soften the tone with questions, but keep the <b>label</b>, so a polite blocking comment is not mistaken for a nit.', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'n']));
          a.rm(good, 'glow');
          k.say(a, P + 'n', 'blue', 'A soft question such as “Could we add a test per plan?” plus <b>[blocking]</b> is polite <b>and</b> clear. Without the label, the author may treat it as optional.');
        } },
        { line: [21, 22, 23], say: 'Aiko adds the missing test. Ken approves and leaves the suggestion and the nit for her to decide.', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'ok', P + 'moral']));
          a.rm(good, 'glow');
          TC.setRow(a, good[0], 'green', '✓');
        } }
      ].map(function (st, i) {
        var run = st.run;
        st.run = function (a) { if (i < 8) TC.setRow(a, good[0], 'red', '!'); run(a); };
        st.wait = 3700; return st;
      })
    });
  })();

  /* ======================= 4. When not to refactor ======================= */
  (function () {
    var P = 'tcleancode-pro-wn-', k = TC.kit();
    /* file, commits in last 6 months, complexity score, label side (1 = left of the dot) */
    var F = { code: [['billing.py', 48, 38, 1], ['labels.py', 22, 26, 0], ['orders.py', 35, 12, 1], ['menu_import.py', 3, 30, 0], ['utils.py', 6, 8, 0], ['legacy_fax.py', 1, 44, 0]] };
    var CH = 20, CX = 25;                                        /* quadrant lines */
    var score = F.code.map(function (f) { return f[1] * f[2]; });
    var rank = F.code.map(function (f, i) { return i; }).sort(function (i, j) { return score[j] - score[i]; });
    if (score[0] !== 1824 || score[1] !== 572 || score[2] !== 420 || rank.slice(0, 3).join() !== '0,1,2' ||
      !(F.code[5][1] < CH && F.code[5][2] >= CX) || !(F.code[3][1] < CH && F.code[3][2] >= CX)) throw new Error('tcleancode-when-not');
    var X = function (c) { return 60 + c / 50 * 370; }, Y = function (c) { return 340 - c / 50 * 300; };
    var pIds = F.code.map(function (f, i) { return P + 'p' + i; });
    var tone = function (f) { return f[1] >= CH && f[2] >= CX ? 'red' : (f[1] >= CH ? 'blue' : (f[2] >= CX ? 'amber' : 'gray')); };
    var points = function (a, hi) {
      F.code.forEach(function (f, i) {
        TC.tone(a, pIds[i], hi === 'none' ? 'gray' : tone(f));
        if (hi !== 'none' && hi !== 'all' && hi.indexOf(i) < 0) a.add(pIds[i], 'dim'); else a.rm(pIds[i], 'dim');
      });
      return pIds;
    };
    var axes = [P + 'ax', P + 'ay', P + 'lx', P + 'ly'];
    var quads = [P + 'q0', P + 'q1', P + 'q2', P + 'q3', P + 'vx', P + 'vy'];
    var list = [P + 'tl', P + 'l0', P + 'l1', P + 'l2', P + 'l3'];
    var plan = [P + 'tp', P + 'r0', P + 'r1', P + 'r2'];
    S.push({
      level: 'pro', id: 'when-not', title: 'When Not to Refactor', pillar: 'Trade-offs', file: 'hotspots.py',
      tag: 'Refactoring time is limited. Spend it where code is both <b>complex</b> and <b>changed often</b>, and know the good reasons to leave code alone.',
      code: [
        '# Hoshi Bento · where to refactor: churn x complexity (fictional numbers)',
        'FILES = {  # file: (commits in last 6 months, complexity score)',
        '    "billing.py":     (48, 38),',
        '    "labels.py":      (22, 26),',
        '    "orders.py":      (35, 12),',
        '    "menu_import.py": (3, 30),',
        '    "utils.py":       (6, 8),',
        '    "legacy_fax.py":  (1, 44),',
        '}',
        'REPLACED_SOON = {"menu_import.py"}  # new supplier API next quarter',
        '',
        'def hotspot(churn, complexity):',
        '    return churn * complexity',
        '',
        'ranked = sorted(FILES, key=lambda f: -hotspot(*FILES[f]))',
        'for f in ranked:',
        '    note = "  (being replaced: skip)" if f in REPLACED_SOON else ""',
        '    print(f"{f:15} {hotspot(*FILES[f]):5}{note}")',
        '# billing.py 1824, labels.py 572, orders.py 420, ...'
      ].join('\n'),
      html:
        k.I(P + 'q0', X(CH), 40, 'Hotspot: refactor here', { w: X(50) - X(CH), h: Y(CX) - 40, cls: 'tcleancode-pro-q tcleancode-pro-qr red' }) +
        k.I(P + 'q1', 60, 40, 'Complex but quiet', { w: X(CH) - 60, h: Y(CX) - 40, cls: 'tcleancode-pro-q amber' }) +
        k.I(P + 'q2', X(CH), Y(CX), 'Busy but simple', { w: X(50) - X(CH), h: 340 - Y(CX), cls: 'tcleancode-pro-q tcleancode-pro-qr blue' }) +
        k.I(P + 'q3', 60, Y(CX), 'Quiet and simple', { w: X(CH) - 60, h: 340 - Y(CX), cls: 'tcleancode-pro-q gray' }) +
        k.I(P + 'vx', X(CH), 40, '', { w: 1, h: 300, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'vy', 60, Y(CX), '', { w: 370, h: 1, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'ax', 60, 340, '', { w: 372, h: 2, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'ay', 59, 36, '', { w: 2, h: 306, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'lx', 60, 348, 'Churn: commits in 6 months →', { cls: 'tcleancode-pro-axl' }) +
        k.I(P + 'ly', 20, 16, '↑ Complexity', { cls: 'tcleancode-pro-axl' }) +
        F.code.map(function (f, i) {
          var left = f[3] === 1;
          return k.I(pIds[i], left ? X(f[1]) - 123 : X(f[1]) - 7, Y(f[2]) - 7, '<i></i>' + f[0],
            { w: left ? 130 : undefined, cls: 'tcleancode-pro-pt' + (left ? ' tcleancode-pro-left' : '') + ' gray' });
        }).join('') +
        k.title(list[0], 460, 20, 320, 'Good reasons to wait') +
        k.row(list[1], 460, 44, 320, '1', 'It works and is <b>rarely touched</b> (legacy_fax.py: 1 change in 6 months)', 'amber') +
        k.row(list[2], 460, 104, 320, '2', 'It will be <b>replaced or deleted</b> soon (menu_import.py)', 'amber') +
        k.row(list[3], 460, 164, 320, '3', 'A <b>release freeze</b>: the year-end order peak', 'amber') +
        k.row(list[4], 460, 214, 320, '4', '<b>No tests</b> and no time to add them: add tests first, or wait', 'amber') +
        k.title(plan[0], 460, 20, 320, 'Mira’s plan for the sprint') +
        k.row(plan[1], 460, 44, 320, '1', '<b>billing.py</b> · score 1,824: this sprint', 'red') +
        k.row(plan[2], 460, 92, 320, '2', '<b>labels.py</b> · score 572: when the label redesign starts', 'blue') +
        k.row(plan[3], 460, 140, 320, '3', 'Everything else: boy-scout fixes only', 'gray') +
        k.note(P + 'n', 460, 250, 320) +
        k.moral(P + 'moral', 'Refactor where change happens; leave quiet, working code alone'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'Mira has one sprint of refactoring time and six files that “need work”. Plot each one by <b>churn</b> (how often it changes) and <b>complexity</b>.', run: function (a) {
          k.paint(a, axes.concat(points(a, 'none')));
        } },
        { line: [11, 12, 14], say: 'Top right is the <b>hotspot</b>: billing.py changes often <b>and</b> is complex (48 × 38 = 1,824). Every hour spent there pays back on the next change.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0])));
          a.add(pIds[0], 'glow');
        } },
        { line: [7], say: 'legacy_fax.py is the most complex file, but it changed <b>once</b> in six months and it works. Refactoring it buys little and risks breaking it.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [5]), [list[0], list[1]]));
          a.rm(pIds[0], 'glow');
        } },
        { line: [5, 9], say: 'menu_import.py will be <b>replaced</b> next quarter by the supplier’s new API. Do not polish code you are about to delete.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [3, 5]), [list[0], list[1], list[2]]));
          a.rm(pIds[0], 'glow');
        } },
        { line: [0], say: 'Two more reasons to wait: a <b>release freeze</b> before the year-end peak, and code with <b>no tests</b> and no time to add them.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), list));
          a.rm(pIds[0], 'glow');
        } },
        { line: [2], say: 'Tempted to <b>rewrite</b> billing.py from scratch instead? A rewrite must rediscover every odd rule the old code encodes, while the old one keeps changing.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0]), [P + 'n']));
          a.add(pIds[0], 'glow');
          k.say(a, P + 'n', 'amber', 'Prefer refactoring in place, or replace it <b>piece by piece</b> behind a stable interface (the “strangler fig” pattern) so old and new run side by side.');
        } },
        { line: [0], say: 'Most refactoring should not be a separate project: leave each file a bit <b>cleaner</b> than you found it, and refactor <b>right before</b> a feature that needs it.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), [P + 'n']));
          a.rm(pIds[0], 'glow');
          k.say(a, P + 'n', 'blue', 'Kent Beck’s advice, in short: first make the change easy (that part may be hard), then make the easy change.');
        } },
        { line: [14, 15, 16, 17, 18], say: 'Mira’s plan: the sprint goes to <b>billing.py</b>; labels.py waits for the label redesign; the rest gets only small boy-scout fixes.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0, 1]), plan));
          a.add(pIds[0], 'glow');
        } },
        { line: [18], say: 'Refactoring is an investment. Put it where the <b>next changes</b> will land.', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), plan, [P + 'moral']));
          a.rm(pIds[0], 'glow');
        } }
      ].map(function (st) { st.wait = 3700; return st; })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legacy-module': {
      facts: [['Characterization tests first', 'Record current outputs for real inputs before changing anything'],
        ['Order of moves', 'Usually: tests → rename → constants → extract → remove duplication → remove globals → split I/O'],
        ['Reviewable commits', 'Each commit small enough to read in minutes, with tests green'],
        ['Recorded inputs', 'Real past orders (with personal data removed) make realistic pinned cases']],
      pitfalls: ['Starting with the hardest part (the globals) before there are tests.',
        'Mixing a rename across 40 files with a logic change in the same commit.',
        'Using real customer data in tests without removing personal information.'],
      uses: ['Preparing old billing, payroll or inventory code for a new feature or regulation.',
        'Onboarding: a newcomer learns the module by pinning and renaming it under review.'],
      interview: [{ q: 'You inherit a 200-line function with no tests. What do you do first?', a: 'Pin its behaviour with characterization tests using realistic inputs, then refactor in small, green, reviewable steps toward a goal, such as making the next feature easy.' },
        { q: 'How do you justify the time to a manager?', a: 'Tie it to a concrete upcoming change: the cleanup makes that feature faster and safer, and each small commit delivers value on its own.' }]
    },
    'refactor-incident': {
      facts: [['Truncation vs rounding', '<code>int(174.8)</code> is 174; <code>round(174.8)</code> is 175'],
        ['Python <code>round()</code>', 'Rounds halves to the even number: <code>round(2.5) == 2</code>, <code>round(3.5) == 4</code>'],
        ['<code>Decimal</code>', 'Exact decimal arithmetic with an explicit rounding mode such as <code>ROUND_DOWN</code> or <code>ROUND_HALF_UP</code>'],
        ['Blameless postmortem', 'A review of an incident that looks for system causes and actions, not people to blame'],
        ['Shadow comparison', 'Run old and new code on the same real inputs and compare outputs before switching']],
      pitfalls: ['Calling a change a “refactor” when it changes any observable output, even by ¥1.',
        'Debugging in production before rolling back while wrong invoices keep going out.',
        'Floating-point money: binary floats cannot represent most decimal fractions exactly.'],
      uses: ['Billing, payroll and tax code: one written rounding rule, tested at the edges.',
        'Release safety: feature flags and shadow runs for risky internal changes.'],
      interview: [{ q: 'A refactor passed all tests but changed results in production. What failed?', a: 'Test coverage of the edge cases where the old and new behaviour differ. Add edge-case or property tests, and compare old vs new on real past data before release.' },
        { q: 'How should money be represented in Python?', a: 'As integers of the smallest unit (yen) or as <code>Decimal</code>, with an explicit, documented rounding rule. Not as binary floats.' }]
    },
    'code-review': {
      facts: [['Small PRs', 'Fewer changed lines get more careful attention per line and merge faster'],
        ['Severity labels', 'Prefixes such as blocking / suggestion / nit make priority explicit'],
        ['Conventional Comments', 'A published convention for labelled review comments (praise, suggestion, issue, nitpick…)'],
        ['Self-review', 'Reading your own diff first catches typos and debug code before anyone else spends time']],
      pitfalls: ['Comments about the person (“you always…”) instead of the code.',
        'Approving a huge PR after a skim because reading it properly feels impossible.',
        'Style debates in review that an automatic formatter or linter should settle.'],
      uses: ['Every merge to main in most teams goes through review.',
        'Reviews spread knowledge: at least two people understand each change.'],
      interview: [{ q: 'How do you give critical feedback in a review?', a: 'Comment on the code, explain why, suggest an alternative or ask a question, and label the severity so the author knows what must change before merge.' },
        { q: 'How do you make your own PRs easy to review?', a: 'Keep them small and focused, separate refactors from behaviour changes, write a clear description with how it was tested, and review your own diff first.' }]
    },
    'when-not': {
      facts: [['Hotspot', 'Code that is both complex and changed often; churn × complexity ranks them'],
        ['Churn', 'How often a file changes; for example count commits per file with <code>git log --name-only</code>'],
        ['Boy-scout rule', 'Leave the code a little cleaner than you found it'],
        ['Preparatory refactoring', 'Refactor just before a feature so the feature becomes easy to add'],
        ['Strangler fig', 'Replace an old system piece by piece behind a stable interface instead of a big-bang rewrite']],
      pitfalls: ['Refactoring the ugliest file instead of the one that changes most.',
        'Big-bang rewrites that run for months while the old system keeps changing.',
        'Refactoring during a freeze or an incident, adding risk when stability matters most.'],
      uses: ['Planning tech-debt work with data from version control.',
        'Explaining to managers why some messy code is deliberately left alone.'],
      interview: [{ q: 'How do you choose what to refactor?', a: 'Look for hotspots: code that changes often and is complex, especially where upcoming features land. Leave stable, rarely touched code alone unless it blocks something.' },
        { q: 'When is a rewrite better than refactoring?', a: 'Rarely: when the platform is truly obsolete or the code is small and well understood. Even then, replacing piece by piece with old and new side by side lowers the risk.' }]
    }
  });
})();
