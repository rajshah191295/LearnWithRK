/* Clean Code & Refactoring track: Intermediate (level 'mid'): code smells, extract function/variable,
 * long parameter lists & feature envy, guard clauses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the stage kit window.TCLEANCODE from core.js (loaded first). Every step paints its full end state.
 * Every class and id starts with tcleancode- (CSS: core.css + intermediate.css). Stage code lives under `code` keys.
 * Hoshi Bento, its people, prices and figures are fictional examples. */
(function () {
  'use strict';
  var TC = window.TCLEANCODE;
  var S = [];

  /* ======================= 1. Spotting code smells ======================= */
  (function () {
    var P = 'tcleancode-mid-sm-', k = TC.kit();
    /* name, lines, params, smells (l = long function, d = duplicated fee rule, p = long parameter list, e = feature envy) */
    var F = [['build_invoice', 64, 3, 'ld'], ['send_reminder', 18, 2, 'd'], ['print_label', 22, 7, 'pd'], ['loyalty_points', 9, 1, 'e'], ['refund_order', 26, 5, 'p']];
    var MAX_LINES = 30, MAX_PARAMS = 4;
    var BLOCKS = [12, 15, 11, 6, 8, 12];               /* build_invoice: validate, price lines, discounts, fee, tax, format+save */
    var MINS = [3500, 3000, 3000], SUB = 3200;         /* the three copies of the free-delivery minimum after one fix */
    var fees = MINS.map(function (m) { return SUB >= m ? 0 : 300; });
    var count = function (c) { return F.filter(function (f) { return f[3].indexOf(c) >= 0; }).length; };
    if (F.filter(function (f) { return f[1] > MAX_LINES; }).length !== 1 || count('l') !== 1 ||
      F.filter(function (f) { return f[2] > MAX_PARAMS; }).length !== 2 || count('p') !== 2 || count('d') !== 3 || count('e') !== 1 ||
      BLOCKS.reduce(function (s, b) { return s + b; }, 0) !== F[0][1] || fees.join() !== '300,0,0') throw new Error('tcleancode-code-smells');
    var BADGE = { l: 'Long', d: 'Copy', p: 'Many args', e: 'Envy' };
    var V = {
      code: {
        long: ['def build_invoice(order, customer, now):', '    # validate          12 lines', '    # price the lines   15 lines', '    # discounts         11 lines',
          '    # delivery fee       6 lines', '    # tax                8 lines', '    # format and save   12 lines'],
        dup: ['# in build_invoice, send_reminder', '# and print_label:', 'if subtotal >= 3000:', '    fee = 0', 'else:', '    fee = 300'],
        drift: ['# build_invoice (updated)', 'if subtotal >= 3500: fee = 0', '# send_reminder (missed)', 'if subtotal >= 3000: fee = 0',
          '# print_label (missed)', 'if subtotal >= 3000: fee = 0'],
        params: ['def print_label(name, street, city,', '                postcode, phone,', '                boxes, is_express):', '    ...', '',
          'print_label("Ito", "2-1 Sakura",', '            "Tokyo", "150-0001",'],
        envy: ['def loyalty_points(customer):', '    years = 2026 - customer.joined', '    base = len(customer.orders) * 10', '    gold = customer.tier == "gold"',
          '    return (base + years) * (2 if gold else 1)']
      }
    };
    var rows = F.map(function (f, i) { return P + 'r' + i; });
    var badges = function (a, kinds) {
      F.forEach(function (f, i) {
        var on = f[3].split('').filter(function (c) { return kinds.indexOf(c) >= 0; });
        a.text(P + 'r' + i + 's', on.map(function (c) { return '<b>' + BADGE[c] + '</b>'; }).join(''));
        TC.tone(a, P + 'r' + i, on.length ? 'red' : 'gray');
      });
    };
    var hiRow = function (a, list) { rows.forEach(function (id, i) { if (list.indexOf(i) >= 0) a.add(id, 'glow'); else a.rm(id, 'glow'); }); };
    var base = [P + 'hd'].concat(rows);
    S.push({
      level: 'mid', id: 'code-smells', title: 'Spotting Code Smells', pillar: 'Smells', file: 'smells.py',
      tag: 'A <b>code smell</b> is a surface sign that the design may need work. The code still runs; the smell tells you <b>where the next change will hurt</b>.',
      code: [
        '# Hoshi Bento · sniffing billing.py for smells (fictional numbers)',
        'FUNCS = {  # name: (lines, params)',
        '    "build_invoice":  (64, 3),',
        '    "send_reminder":  (18, 2),',
        '    "print_label":    (22, 7),',
        '    "loyalty_points": (9, 1),',
        '    "refund_order":   (26, 5),',
        '}',
        'MAX_LINES, MAX_PARAMS = 30, 4   # team rules of thumb',
        '',
        'long_funcs = [n for n, (l, _) in FUNCS.items() if l > MAX_LINES]',
        'long_params = [n for n, (_, p) in FUNCS.items() if p > MAX_PARAMS]',
        'print("long function:", long_funcs)         # build_invoice',
        'print("long parameter list:", long_params)  # print_label, refund_order',
        '',
        'FEE_RULE_COPIES = ["build_invoice", "send_reminder", "print_label"]',
        'def fee(subtotal, free_from):',
        '    return 0 if subtotal >= free_from else 300',
        '# one copy was updated to 3500, two still say 3000',
        'print([fee(3200, m) for m in (3500, 3000, 3000)])  # [300, 0, 0]',
        '',
        '# feature envy: everything loyalty_points reads belongs to Customer',
        'READS = ["customer.orders", "customer.tier", "customer.joined"]',
        'print(all(r.startswith("customer.") for r in READS))  # True'
      ].join('\n'),
      html:
        k.I(P + 'hd', 20, 20, '<span class="tcleancode-mid-fn">Function</span><span class="tcleancode-mid-nb">Lines</span><span class="tcleancode-mid-nb">Params</span>' +
          '<span class="tcleancode-mid-bd">Smells</span>', { w: 400, cls: 'tcleancode-mid-mr tcleancode-mid-hd hidden' }) +
        F.map(function (f, i) {
          return k.I(rows[i], 20, 42 + i * 40, '<span class="tcleancode-mid-fn">' + f[0] + '</span><span class="tcleancode-mid-nb">' + f[1] + '</span>' +
            '<span class="tcleancode-mid-nb">' + f[2] + '</span><span class="tcleancode-mid-bd" id="' + rows[i] + 's"></span>',
            { w: 400, h: 34, cls: 'tcleancode-row tcleancode-mid-mr gray hidden' });
        }).join('') +
        k.card(P + 'c', 440, 20, 340, 'billing.py', 7, 'red') +
        k.meter(P + 'm', 440, 196, 340, 'Lines in build_invoice (team limit: 30)', 'red') +
        k.row(P + 'f0', 440, 196, 340, '¥', 'Invoice (updated copy): fee <b>¥300</b>', 'green') +
        k.row(P + 'f1', 440, 236, 340, '¥', 'Label (old copy): fee <b>¥0</b>', 'red') +
        k.meter(P + 'mp', 440, 196, 340, 'Parameters of print_label (team limit: 4)', 'red') +
        k.title(P + 'ts', 440, 20, 340, 'Smells found in billing.py') +
        k.row(P + 's0', 440, 44, 340, '1', 'Long function: <b>1</b>', 'red') +
        k.row(P + 's1', 440, 88, 340, '3', 'Duplicated fee rule: <b>3</b> copies', 'red') +
        k.row(P + 's2', 440, 132, 340, '2', 'Long parameter list: <b>2</b>', 'red') +
        k.row(P + 's3', 440, 176, 340, '1', 'Feature envy: <b>1</b>', 'red') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'Smells point at where the next change will hurt: start there'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7], say: 'Hoshi Bento’s <b>billing.py</b> has five functions. It works, but every change takes Ken a day. Let’s look for <b>smells</b>.', run: function (a) {
          k.paint(a, base);
          badges(a, ''); hiRow(a, []);
        }, wait: 3200 },
        { line: [2, 8, 10, 12], say: '<b>Long function</b>: build_invoice has 64 lines and at least six jobs. Long functions hide bugs and are hard to test.', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'm']));
          badges(a, 'l'); hiRow(a, [0]);
          TC.lines(a, P + 'c', V.code.long, TC.mk('hot', [1, 2, 3, 4, 5, 6]));
          TC.setMeter(a, P + 'm', 1, '64', 'red');
        }, wait: 3400 },
        { line: [15], say: '<b>Duplicated code</b>: the same delivery-fee rule is pasted into three functions.', run: function (a) {
          k.paint(a, base.concat([P + 'c']));
          badges(a, 'ld'); hiRow(a, [0, 1, 2]);
          TC.lines(a, P + 'c', V.code.dup, TC.mk('hot', [2, 3, 4, 5]));
        }, wait: 3200 },
        { line: [16, 17, 18, 19], say: 'Ken updates one copy to the new ¥3,500 minimum and misses two. A ¥3,200 order now shows a <b>¥300</b> fee on the invoice and <b>¥0</b> on the label.', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'f0', P + 'f1']));
          badges(a, 'ld'); hiRow(a, [0, 1, 2]);
          TC.lines(a, P + 'c', V.code.drift, TC.mk('good', [1], 'bad', [3, 5]));
        }, wait: 3800 },
        { line: [4, 6, 11, 13], say: '<b>Long parameter list</b>: print_label takes 7 arguments. Callers mix up the order, and every new field changes every call.', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'mp']));
          badges(a, 'ldp'); hiRow(a, [2, 4]);
          TC.lines(a, P + 'c', V.code.params, TC.mk('hot', [0, 1, 2]));
          TC.setMeter(a, P + 'mp', 1, '7', 'red');
        }, wait: 3400 },
        { line: [21, 22, 23], say: '<b>Feature envy</b>: loyalty_points reads only Customer’s data. The logic wants to live on Customer.', run: function (a) {
          k.paint(a, base.concat([P + 'c']));
          badges(a, 'ldpe'); hiRow(a, [3]);
          TC.lines(a, P + 'c', V.code.envy, TC.mk('pur', [1, 2, 3]));
        }, wait: 3400 },
        { line: [10, 11, 12, 13, 15], say: 'Count from the code, not from taste: lines, parameters, copies. Now the team knows <b>where to start</b>.', run: function (a) {
          k.paint(a, base.concat([P + 'ts', P + 's0', P + 's1', P + 's2', P + 's3']));
          badges(a, 'ldpe'); hiRow(a, []);
        }, wait: 3400 },
        { line: [8], say: 'Smells are <b>hints, not rules</b>. Judge each one by how much it slows the next change.', run: function (a) {
          k.paint(a, base.concat([P + 'ts', P + 's0', P + 's1', P + 's2', P + 's3', P + 'n']));
          badges(a, 'ldpe'); hiRow(a, []);
          k.say(a, P + 'n', 'blue', 'A 40-line function that is a flat table of menu prices is fine. A 25-line function with four nested ifs may not be. The limits 30 and 4 are this team’s choice, not a law.');
        }, wait: 3800 },
        { line: [0], say: 'Start with the smell that sits where the team changes code most: here, the <b>duplicated fee rule</b>.', run: function (a) {
          k.paint(a, base.concat([P + 'ts', P + 's0', P + 's1', P + 's2', P + 's3', P + 'moral']));
          badges(a, 'ldpe'); hiRow(a, []);
          a.add(P + 's1', 'glow');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Extract function & extract variable ======================= */
  (function () {
    var P = 'tcleancode-mid-ex-', k = TC.kit();
    var LINES = [['karaage', 680, 2], ['salmon', 820, 1]];
    var SUB = LINES.reduce(function (s, l) { return s + l[1] * l[2]; }, 0);
    var DISC = Math.floor(SUB / 10), AFTER = SUB - DISC, FEE = AFTER >= 3000 ? 0 : 300, TOTAL = AFTER + FEE;
    var LEN = [11, 4], COPIES = [3, 1], TESTS = 12;
    if (SUB !== 2180 || DISC !== 218 || TOTAL !== 2262 || LEN[0] - LEN[1] !== 7 || COPIES[0] !== 3) throw new Error('tcleancode-extract');
    var V = {
      code: {
        before: ['def invoice_total(order):', '    subtotal = sum(p * q for _, p, q in order.lines)', '    if (order.customer.tier == "gold"', '            and order.customer.years >= 3',
          '            and subtotal >= 2000):', '        subtotal -= subtotal // 10', '    if subtotal >= 3000:', '        fee = 0', '    else:', '        fee = 300', '    return subtotal + fee'],
        v1: ['def invoice_total(order):', '    subtotal = sum(p * q for _, p, q in order.lines)', '    c = order.customer', '    is_loyal_gold = c.tier == "gold" and c.years >= 3',
          '    if is_loyal_gold and subtotal >= 2000:', '        subtotal -= subtotal // 10', '    if subtotal >= 3000:', '        fee = 0', '    else:', '        fee = 300', '    return subtotal + fee'],
        v2: ['def invoice_total(order):', '    subtotal = sum(p * q for _, p, q in order.lines)', '    c = order.customer', '    is_loyal_gold = c.tier == "gold" and c.years >= 3',
          '    if is_loyal_gold and subtotal >= 2000:', '        subtotal -= subtotal // 10', '    fee = delivery_fee_yen(subtotal)', '    return subtotal + fee'],
        v3: ['def invoice_total(order):', '    subtotal = sum(p * q for _, p, q in order.lines)', '    subtotal = apply_loyalty_discount(order, subtotal)', '    return subtotal + delivery_fee_yen(subtotal)'],
        fee: ['def delivery_fee_yen(subtotal):', '    if subtotal >= FREE_DELIVERY_MIN_YEN:', '        return 0', '    return DELIVERY_FEE_YEN'],
        disc: ['def apply_loyalty_discount(order, subtotal):', '    c = order.customer', '    is_loyal_gold = (c.tier == "gold"', '                     and c.years >= 3)',
          '    if is_loyal_gold and subtotal >= 2000:', '        return subtotal - subtotal // 10', '    return subtotal']
      }
    };
    var mech = [P + 'e0', P + 'e1', P + 'e2', P + 'e3', P + 'e4'];
    var mechTone = function (a, cur) { mech.forEach(function (id, i) { TC.setRow(a, id, i < cur ? 'green' : (i === cur ? 'amber' : 'gray')); }); };
    S.push({
      level: 'mid', id: 'extract', title: 'Extract Function & Extract Variable', pillar: 'Extract', file: 'invoice.py',
      tag: 'Two of the most used refactorings: give a puzzling expression a <b>name</b> (extract variable), and move a block that does one thing into a <b>named function</b> (extract function).',
      code: [
        '# Hoshi Bento · extract variable, extract function',
        'from types import SimpleNamespace as NS',
        '',
        'FREE_DELIVERY_MIN_YEN = 3000',
        'DELIVERY_FEE_YEN = 300',
        '',
        'def delivery_fee_yen(subtotal):',
        '    if subtotal >= FREE_DELIVERY_MIN_YEN:',
        '        return 0',
        '    return DELIVERY_FEE_YEN',
        '',
        'def apply_loyalty_discount(order, subtotal):',
        '    c = order.customer',
        '    is_loyal_gold = c.tier == "gold" and c.years >= 3',
        '    if is_loyal_gold and subtotal >= 2000:',
        '        return subtotal - subtotal // 10',
        '    return subtotal',
        '',
        'def invoice_total(order):',
        '    subtotal = sum(p * q for _, p, q in order.lines)',
        '    subtotal = apply_loyalty_discount(order, subtotal)',
        '    return subtotal + delivery_fee_yen(subtotal)',
        '',
        'mira = NS(tier="gold", years=4)',
        'order = NS(customer=mira, lines=[("karaage", 680, 2), ("salmon", 820, 1)])',
        'print(invoice_total(order))  # 2180 - 218 + 300 = 2262'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 420, 'invoice.py', 11, 'blue') +
        k.title(P + 'te', 460, 20, 320, 'Extract Function in five moves') +
        k.row(P + 'e0', 460, 42, 320, '1', 'Pick a block that does <b>one thing</b>', 'gray') +
        k.row(P + 'e1', 460, 82, 320, '2', 'Find its <b>inputs</b> and its <b>output</b>', 'gray') +
        k.row(P + 'e2', 460, 122, 320, '3', 'Create a function named for <b>what</b>, not how', 'gray') +
        k.row(P + 'e3', 460, 162, 320, '4', 'Replace the block with a <b>call</b>', 'gray') +
        k.row(P + 'e4', 460, 202, 320, '5', '<b>Run the tests</b>', 'gray') +
        k.card(P + 'f', 460, 250, 320, 'new function', 4, 'green') +
        k.card(P + 'd', 460, 20, 320, 'new function', 7, 'green') +
        k.I(P + 'ok', 20, 262, '<span class="chip green">tests: 12 passed</span>', {}) +
        k.meter(P + 'm', 20, 300, 420, 'Copies of the fee rule in billing.py', 'green') +
        k.note(P + 'n', 20, 356, 760) +
        k.I(P + 'res', 20, 262, '<span class="chip green">→ ¥2,262</span>', {}) +
        k.moral(P + 'moral', 'Name the idea, then call it'),
      steps: [
        { line: [18], say: 'Lines 3 to 5 of <b>invoice_total</b> are a puzzle: three facts joined by <b>and</b>. What do they mean together?', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2, 3, 4]));
        }, wait: 3400 },
        { line: [12, 13, 14], say: '<b>Extract Variable</b>: give the puzzle a name. <code>is_loyal_gold</code> turns the condition into a sentence.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.v1, TC.mk('good', [2, 3, 4]), [2, 3, 4]);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: '<b>Extract Function</b> moves a block into its own function. Do it in five small, checkable moves.', run: function (a) {
          k.paint(a, [P + 'c', P + 'te'].concat(mech));
          TC.lines(a, P + 'c', V.code.v1, TC.mk('cool', [6, 7, 8, 9]));
          mechTone(a, 1);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: 'The fee block reads one value, <b>subtotal</b>, and produces one, <b>fee</b>. One input and one output make a clean cut.', run: function (a) {
          k.paint(a, [P + 'c', P + 'te', P + 'f'].concat(mech));
          TC.lines(a, P + 'c', V.code.v1, TC.mk('cool', [6, 7, 8, 9]));
          TC.lines(a, P + 'f', V.code.fee, TC.mk('good', [0]));
          mechTone(a, 3);
          a.send(P + 'c-6', P + 'f-0', 'subtotal');
          a.later(700, function () { a.send(P + 'f-3', P + 'c-9', 'fee', 'ok'); });
        }, wait: 3600 },
        { line: [6, 7, 8, 9, 21], say: 'Replace the block with a call and <b>run the tests</b>. Green means the behaviour did not change.', run: function (a) {
          k.paint(a, [P + 'c', P + 'te', P + 'f', P + 'ok'].concat(mech));
          TC.lines(a, P + 'c', V.code.v2, TC.mk('good', [6]), [6]);
          TC.lines(a, P + 'f', V.code.fee, {});
          mechTone(a, 5);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: 'The same four lines lived in <b>three</b> functions. Replace each copy with the call: one rule, one place to change.', run: function (a) {
          k.paint(a, [P + 'c', P + 'f', P + 'm', P + 'ok']);
          TC.lines(a, P + 'c', V.code.v2, TC.mk('good', [6]));
          TC.lines(a, P + 'f', V.code.fee, {});
          TC.setMeter(a, P + 'm', COPIES[1] / COPIES[0], COPIES[0] + ' → ' + COPIES[1], 'green');
        }, wait: 3400 },
        { line: [11, 12, 13, 14, 15, 16, 20], say: 'Extract the discount the same way. <b>invoice_total</b> is now four lines that say <b>what</b> happens, not how.', run: function (a) {
          k.paint(a, [P + 'c', P + 'd', P + 'f', P + 'ok']);
          TC.lines(a, P + 'c', V.code.v3, TC.mk('good', [2, 3]), [2, 3]);
          TC.lines(a, P + 'd', V.code.disc, {});
          TC.lines(a, P + 'f', V.code.fee, {});
          a.move(P + 'f', 460, 186);
        }, wait: 3600 },
        { line: [6], say: 'When should copies be merged? A common guide is the <b>rule of three</b>: the third copy is the signal to extract.', run: function (a) {
          k.paint(a, [P + 'c', P + 'd', P + 'f', P + 'n']);
          TC.lines(a, P + 'c', V.code.v3, {});
          TC.lines(a, P + 'd', V.code.disc, {});
          TC.lines(a, P + 'f', V.code.fee, {});
          a.move(P + 'f', 460, 186);
          k.say(a, P + 'n', 'amber', 'But two blocks that only <b>look</b> alike and change for different reasons should stay apart. Merging them couples two rules that will drift.');
        }, wait: 3800 },
        { line: [25], say: 'Same answer, <b>¥2,262</b>: 2,180 minus the 10% loyalty discount (218) plus the ¥300 fee.', run: function (a) {
          k.paint(a, [P + 'c', P + 'd', P + 'f', P + 'res', P + 'moral']);
          TC.lines(a, P + 'c', V.code.v3, TC.mk('good', [2, 3]));
          TC.lines(a, P + 'd', V.code.disc, {});
          TC.lines(a, P + 'f', V.code.fee, {});
          a.move(P + 'f', 460, 186);
        }, wait: 3600 }
      ]
    });
    /* positions: the fee card starts low and moves up next to the discount card */
    S[S.length - 1].steps.slice(0, 6).forEach(function (st) {
      var run = st.run;
      st.run = function (a) { a.move(P + 'f', 460, 250); run(a); };
    });
  })();

  /* ======================= 3. Long parameter lists & feature envy ======================= */
  (function () {
    var P = 'tcleancode-mid-pe-', k = TC.kit();
    var PARAMS = [7, 5, 2, 1];                 /* before, parameter object, whole object, flag split */
    var SUB = 2180, EXPRESS_FEE = 500, FEE = 300, FREE = 3000;
    var fee = function (sub, ex) { return sub >= FREE ? 0 : (ex ? EXPRESS_FEE : FEE); };
    if (PARAMS[0] !== 7 || PARAMS[PARAMS.length - 1] !== 1 || fee(SUB, true) !== 500 || fee(3200, true) !== 0) throw new Error('tcleancode-params-envy');
    var V = {
      code: {
        before: ['def print_label(name, street, city, postcode,', '                phone, boxes, is_express):', '    ...', '',
          'print_label("Ito", "2-1 Sakura", "Tokyo",', '            "150-0001", "03-0000-0000", 2, False)',
          'print_label("Sato", "Shibuya", "3-4 Momo",', '            "150-0002", "03-0000-0001", 1, True)'],
        po: ['@dataclass', 'class Address:', '    street: str', '    city: str', '    postcode: str', '',
          'def print_label(name, address, phone, boxes,', '                is_express):', '    ...'],
        whole: ['def print_label(order, is_express):', '    ...', '', 'print_label(order_a17, False)', 'print_label(order_b02, True)   # True means?'],
        split: ['def print_label(order): ...', 'def print_express_label(order): ...', '', 'print_label(order_a17)', 'print_express_label(order_b02)'],
        envy: ['# labels.py', 'def delivery_fee_yen(order):', '    if order.subtotal_yen >= 3000:', '        return 0', '    return 500 if order.express else 300'],
        moved: ['# labels.py', 'fee = order.delivery_fee_yen()'],
        cls: ['class Order:']
      }
    };
    var meter = function (a, n) { TC.setMeter(a, P + 'm', PARAMS[n] / PARAMS[0], String(PARAMS[n]), n ? 'green' : 'red'); };
    var order = function (a, withMethod) {
      a.text(P + 'oh', V.code.cls[0]);
      if (withMethod) a.show(P + 'om'); else a.hide(P + 'om');
    };
    S.push({
      level: 'mid', id: 'params-envy', title: 'Long Parameter Lists & Feature Envy', pillar: 'Data & behaviour', file: 'labels.py',
      tag: 'Values that travel together belong in <b>one object</b>, and logic belongs <b>next to the data it uses</b>. Both make calls shorter and changes local.',
      code: [
        '# Hoshi Bento · parameter object, whole object, move method',
        'from dataclasses import dataclass',
        '',
        '@dataclass',
        'class Address:',
        '    street: str',
        '    city: str',
        '    postcode: str',
        '',
        '@dataclass',
        'class Order:',
        '    customer: str',
        '    address: Address',
        '    phone: str',
        '    boxes: int',
        '    subtotal_yen: int',
        '    express: bool = False',
        '',
        '    def delivery_fee_yen(self):  # moved here: it only used Order data',
        '        if self.subtotal_yen >= 3000:',
        '            return 0',
        '        return 500 if self.express else 300',
        '',
        'def print_label(order):',
        '    a = order.address',
        '    print(f"{order.customer} | {a.postcode} {a.city} {a.street} | {order.boxes} boxes")',
        '',
        'def print_express_label(order):',
        '    print("EXPRESS")',
        '    print_label(order)',
        '',
        'order = Order("Ito", Address("2-1 Sakura", "Tokyo", "150-0001"),',
        '              "03-0000-0000", 2, 2180, express=True)',
        'print_express_label(order)',
        'print(order.delivery_fee_yen())  # 500'
      ].join('\n'),
      html: LL.svg(
        k.wire(P + 'w0', 'M 438 93 C 470 93 470 104 500 104', { cls: 'tcleancode-mid-wr' }) +
        k.wire(P + 'w1', 'M 438 127 C 470 127 470 136 500 136', { cls: 'tcleancode-mid-wr' })) +
        k.card(P + 'c', 20, 20, 418, 'labels.py', 9, 'blue') +
        k.meter(P + 'm', 470, 20, 310, 'Arguments per print_label call', 'red') +
        k.I(P + 'o', 500, 64, '<div class="hd" id="' + P + 'oh"></div><div class="tcleancode-chips"><span class="chip">subtotal_yen</span><span class="chip">express</span>' +
          '<span class="chip">address</span><span class="chip">boxes</span><span class="chip">phone</span></div>' +
          '<div class="tcleancode-chips"><span class="chip green hidden" id="' + P + 'om">delivery_fee_yen()</span></div>', { w: 280, cls: 'card purple tcleancode-mid-box hidden' }) +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'Pass fewer, richer arguments; keep behaviour next to its data'),
      steps: [
        { line: [23], say: '<b>print_label</b> takes 7 arguments and is called from many places. Look at these two calls: can you spot the bug?', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [0, 1]));
          meter(a, 0);
        }, wait: 3400 },
        { line: [23], say: 'In the second call <b>street and city are swapped</b>. Both are strings, so Python runs it and prints a wrong label.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [6]));
          meter(a, 0);
        }, wait: 3400 },
        { line: [3, 4, 5, 6, 7], say: 'Values that always travel together become a <b>parameter object</b>. An Address with named fields makes that swap hard to write.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.po, TC.mk('good', [0, 1, 2, 3, 4, 6]), [0, 1, 2, 3, 4, 6, 7]);
          meter(a, 1);
        }, wait: 3400 },
        { line: [10, 11, 12, 13, 14, 23], say: '<b>Pass the whole object</b>: name, address, phone and boxes all come from the order anyway.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.whole, TC.mk('good', [0], 'hot', [4]), [0, 3, 4]);
          meter(a, 2);
        }, wait: 3400 },
        { line: [23, 27, 28, 29], say: 'A boolean <b>flag argument</b> means one function does two things. Two named functions read clearly where they are called.', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.split, TC.mk('good', [0, 1, 3, 4]), [0, 1, 3, 4]);
          meter(a, 3);
        }, wait: 3400 },
        { line: [18, 19, 20, 21], say: 'Now look at <b>delivery_fee_yen</b> in labels.py: every value it reads belongs to Order. That is <b>feature envy</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'o', P + 'w0', P + 'w1']);
          TC.lines(a, P + 'c', V.code.envy, TC.mk('pur', [2, 4]));
          order(a, false);
        }, wait: 3400 },
        { line: [18, 19, 20, 21], say: '<b>Move Method</b>: put the logic next to its data. The fee rule now changes in one class, and labels.py simply asks the order.', run: function (a) {
          k.paint(a, [P + 'c', P + 'o']);
          TC.lines(a, P + 'c', V.code.moved, TC.mk('good', [1]), [1]);
          order(a, true);
          a.flash(P + 'om');
        }, wait: 3600 },
        { line: [18], say: 'Do not move a method just because it touches another object once. Move it when <b>most</b> of what it reads lives elsewhere.', run: function (a) {
          k.paint(a, [P + 'c', P + 'o', P + 'n']);
          TC.lines(a, P + 'c', V.code.moved, {});
          order(a, true);
          k.say(a, P + 'n', 'blue', 'Arguments per call went from <b>7</b> to <b>1</b>, and the fee for Ito’s ¥2,180 express order (¥500) is computed in exactly one place.');
        }, wait: 3800 },
        { line: [33, 34], say: 'Short calls, no swapped strings, one home for the fee rule.', run: function (a) {
          k.paint(a, [P + 'c', P + 'o', P + 'm', P + 'moral']);
          TC.lines(a, P + 'c', V.code.split, {});
          order(a, true);
          meter(a, 3);
          a.move(P + 'm', 20, 160);
        }, wait: 3400 }
      ]
    });
    S[S.length - 1].steps.slice(0, 8).forEach(function (st) {
      var run = st.run;
      st.run = function (a) { a.move(P + 'm', 470, 20); run(a); };
    });
  })();

  /* ======================= 4. Guard clauses ======================= */
  (function () {
    var P = 'tcleancode-mid-gc-', k = TC.kit();
    var DEPTH = [4, 1], LEN = [14, 10], GAP = [12, 1], CASES = 5;
    var V = {
      code: {
        before: ['def check(order, shop):', '    if shop.is_open:', '        if order.lines:', '            if order.boxes <= 20:', '                if order.in_area:',
          '                    return "ok"', '                else:', '                    return "outside area"', '            else:', '                return "too many boxes"',
          '        else:', '            return "empty order"', '    else:', '        return "shop closed"'],
        mid: ['def check(order, shop):', '    if not shop.is_open:', '        return "shop closed"', '    if order.lines:', '        if order.boxes <= 20:', '            if order.in_area:',
          '                return "ok"', '            else:', '                return "outside area"', '        else:', '            return "too many boxes"', '    else:', '        return "empty order"'],
        after: ['def check(order, shop):', '    if not shop.is_open:', '        return "shop closed"', '    if not order.lines:', '        return "empty order"',
          '    if order.boxes > 20:', '        return "too many boxes"', '    if not order.in_area:', '        return "outside area"', '    return "ok"']
      }
    };
    var depth = function (lines) { return Math.max.apply(null, lines.filter(function (l) { return /^\s*if /.test(l); }).map(function (l) { return (l.match(/^ */)[0].length / 4); })); };
    if (V.code.before.length !== LEN[0] || V.code.after.length !== LEN[1] || depth(V.code.before) !== DEPTH[0] || depth(V.code.after) !== DEPTH[1] ||
      V.code.before.indexOf('        return "shop closed"') - V.code.before.indexOf('    if shop.is_open:') !== GAP[0]) throw new Error('tcleancode-guard-clauses');
    var caseIds = [0, 1, 2, 3, 4].map(function (i) { return P + 'k' + i; });
    if (caseIds.length !== CASES) throw new Error('tcleancode-guard-cases');
    var meters = function (a, n) {
      TC.setMeter(a, P + 'm0', DEPTH[n] / DEPTH[0], String(DEPTH[n]), n ? 'green' : 'red');
      TC.setMeter(a, P + 'm1', LEN[n] / LEN[0], String(LEN[n]), n ? 'green' : 'red');
      TC.setMeter(a, P + 'm2', GAP[n] / GAP[0], String(GAP[n]), n ? 'green' : 'red');
    };
    var cases = function (a, ok) { caseIds.forEach(function (id) { TC.setRow(a, id, ok ? 'green' : 'gray', ok ? '✓' : '·'); }); };
    var M = [P + 'm0', P + 'm1', P + 'm2'];
    S.push({
      level: 'mid', id: 'guard-clauses', title: 'Guard Clauses', pillar: 'Control flow', file: 'accept.py',
      tag: 'Deep if/else nesting hides the normal path. <b>Guard clauses</b> handle each bad case first and return, so the happy path runs straight down the left edge.',
      code: [
        '# Hoshi Bento · guard clauses',
        'from types import SimpleNamespace as NS',
        '',
        'MAX_BOXES = 20',
        '',
        'def check(order, shop):',
        '    if not shop.is_open:',
        '        return "shop closed"',
        '    if not order.lines:',
        '        return "empty order"',
        '    if order.boxes > MAX_BOXES:',
        '        return "too many boxes"',
        '    if not order.in_area:',
        '        return "outside area"',
        '    return "ok"',
        '',
        'OPEN, CLOSED = NS(is_open=True), NS(is_open=False)',
        'def o(lines=1, boxes=2, in_area=True):',
        '    return NS(lines=lines, boxes=boxes, in_area=in_area)',
        '',
        'CASES = [(o(), CLOSED, "shop closed"), (o(lines=0), OPEN, "empty order"),',
        '         (o(boxes=25), OPEN, "too many boxes"), (o(in_area=False), OPEN, "outside area"),',
        '         (o(), OPEN, "ok")]',
        'for order, shop, want in CASES:',
        '    assert check(order, shop) == want',
        'print(len(CASES), "cases pass")  # 5 cases pass'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 420, 'accept.py', 14, 'blue') +
        k.meter(P + 'm0', 460, 20, 320, 'Deepest nesting (levels of if)', 'red') +
        k.meter(P + 'm1', 460, 78, 320, 'Lines in check()', 'red') +
        k.meter(P + 'm2', 460, 136, 320, 'Worst distance from a test to its answer (lines)', 'red') +
        k.title(P + 'tk', 460, 200, 320, 'Five cases, before and after') +
        k.row(caseIds[0], 460, 222, 320, '·', 'Closed shop → <code>"shop closed"</code>', 'gray') +
        k.row(caseIds[1], 460, 256, 320, '·', 'No lines → <code>"empty order"</code>', 'gray') +
        k.row(caseIds[2], 460, 290, 320, '·', '25 boxes → <code>"too many boxes"</code>', 'gray') +
        k.row(caseIds[3], 460, 324, 320, '·', 'Outside area → <code>"outside area"</code>', 'gray') +
        k.row(caseIds[4], 460, 358, 320, '·', 'Normal order → <code>"ok"</code>', 'gray') +
        k.note(P + 'n', 20, 300, 420) +
        k.moral(P + 'moral', 'Handle the bad cases first and leave; keep the happy path flat'),
      steps: [
        { line: [5], say: 'Ken’s order check works, but its shape is an <b>arrow</b>: four ifs deep, with the normal answer, "ok", buried in the middle.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('good', [5]));
        }, wait: 3400 },
        { line: [5], say: 'To see why an order fails, match each <b>if</b> with its <b>else</b> far below. "shop closed" sits <b>12 lines</b> away from its test.', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.before, TC.mk('cool', [1, 12, 13], 'pur', [2, 10, 11], 'hot', [3, 8, 9], 'good', [4, 6, 7]));
          meters(a, 0);
        }, wait: 3800 },
        { line: [6, 7], say: '<b>Invert</b> the first test and return at once. That case is done, and everything below moves one level left.', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.mid, TC.mk('good', [1, 2], 'pur', [3, 11, 12], 'hot', [4, 9, 10], 'cool', [5, 7, 8]), [1, 2]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [6, 7, 8, 9, 10, 11, 12, 13, 14], say: 'Repeat for each check. Every <b>guard clause</b> handles one bad case and leaves; the happy path runs down the left edge.', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 3, 4, 5, 6, 7, 8], 'cool', [9]), [3, 4, 5, 6, 7, 8, 9]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [5, 14], say: 'Nesting <b>4 → 1</b>, lines <b>14 → 10</b>, and every answer sits right under its test.', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.after, TC.mk('cool', [9]));
          meters(a, 1);
        }, wait: 3400 },
        { line: [20, 21, 22, 23, 24, 25], say: 'The same five cases give the same five answers before and after. A refactor changes <b>shape</b>, not behaviour.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk'].concat(M, caseIds));
          TC.lines(a, P + 'c', V.code.after, {});
          meters(a, 1); cases(a, true);
        }, wait: 3600 },
        { line: [6, 7, 8, 9], say: 'The <b>order</b> of guards is behaviour too: a closed shop with an empty order says "shop closed" because that check comes first.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk'].concat(M, caseIds));
          TC.lines(a, P + 'c', V.code.after, TC.mk('hot', [1, 2, 3, 4]));
          meters(a, 1); cases(a, true);
        }, wait: 3600 },
        { line: [14], say: 'Guard clauses are for <b>edge cases</b>. When both branches are normal paths, a plain if/else says that more honestly.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk', P + 'n'].concat(caseIds));
          TC.lines(a, P + 'c', V.code.after, {});
          cases(a, true);
          k.say(a, P + 'n', 'blue', 'Pickup or delivery are both normal: <code>if order.pickup: … else: …</code> is clearer than an early return there.');
        }, wait: 3800 },
        { line: [25], say: 'Five cases still pass. The check is shorter, flatter and easier to extend.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk', P + 'moral'].concat(M, caseIds));
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 3, 5, 7], 'cool', [9]));
          meters(a, 1); cases(a, true);
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'code-smells': {
      facts: [['Code smell', 'A surface pattern that often points to a deeper design problem; not a bug by itself'],
        ['Long function', 'Many lines and several jobs; hard to name, test and change'],
        ['Duplicated code', 'The same logic in several places; a fix in one copy misses the others'],
        ['Long parameter list', 'Many arguments; easy to pass in the wrong order, painful to extend'],
        ['Feature envy', 'A function that uses another object’s data more than its own']],
      pitfalls: ['Treating limits like “30 lines” as laws and splitting code that was fine.',
        'Fixing every smell at once in a big-bang change instead of where the next change goes.',
        'Removing “duplication” between code that only looks alike and will change for different reasons.'],
      uses: ['Planning refactoring work: list the smells in a hotspot file before a feature lands there.',
        'Code review: name the smell (“this looks like feature envy”) so the discussion is short and shared.',
        'Static tools (linters, complexity checkers) count lines, arguments and branches for you.'],
      interview: [{ q: 'Is a code smell a bug?', a: 'No. The code may work. A smell is a hint that the design makes change harder, so it is worth a closer look.' },
        { q: 'Name four common smells and one fix for each.', a: 'Long function: extract functions. Duplicated code: extract and reuse. Long parameter list: parameter object or pass the whole object. Feature envy: move the method to the data.' }]
    },
    'extract': {
      facts: [['Extract Variable', 'Name a sub-expression so the code reads like a sentence'],
        ['Extract Function', 'Move a block that does one thing into a named function and call it'],
        ['Inline', 'The reverse: put a trivial function or variable back where it was used'],
        ['Rule of three', 'A guide: tolerate two copies, extract on the third'],
        ['IDE support', 'Most editors and Python tools offer automated extract and rename refactorings']],
      pitfalls: ['Extracting a block with many inputs and outputs: the cut is in the wrong place.',
        'Naming the new function after how it works (<code>loop_and_sum</code>) instead of what it gives.',
        'Skipping the test run after each move, then not knowing which move broke something.'],
      uses: ['Removing pasted business rules (fees, discounts) so they live in one function.',
        'Preparing a long function for a change: extract the part you need to edit first.'],
      interview: [{ q: 'Walk me through Extract Function safely.', a: 'Pick a block with one purpose, identify its inputs and outputs, create a well-named function, replace the block with a call, then run the tests before the next step.' },
        { q: 'When should you not merge duplicated code?', a: 'When the copies represent different rules that just happen to look the same today; merging them would force them to change together.' }]
    },
    'params-envy': {
      facts: [['Introduce Parameter Object', 'Group values that travel together (street, city, postcode) into one type'],
        ['Preserve Whole Object', 'Pass the object instead of several values taken from it'],
        ['Flag argument', 'A boolean that switches behaviour; often better as two named functions'],
        ['Move Method', 'Put a function on the class whose data it mostly uses'],
        ['dataclass', 'Python’s <code>@dataclass</code> builds a simple data class with fields, <code>__init__</code> and <code>__repr__</code>']],
      pitfalls: ['Creating a “bag” object that groups unrelated values just to shorten a signature.',
        'Passing a huge object when the function needs one value, which hides its real dependency.',
        'Moving a method that uses two objects equally; then either place is fine.'],
      uses: ['Address, Money or DateRange objects in billing and logistics code.',
        'Keyword arguments in Python (<code>f(city="Tokyo")</code>) as a quick guard against swapped values.'],
      interview: [{ q: 'Why are boolean flag arguments a smell?', a: 'The call site <code>f(x, True)</code> does not say what True means, and the function does two jobs. Two well-named functions are clearer.' },
        { q: 'What is feature envy and how do you fix it?', a: 'A function that mostly reads another object’s data. Move it (or the envious part) onto that object so behaviour sits next to its data.' }]
    },
    'guard-clauses': {
      facts: [['Guard clause', 'An early check that handles an edge case and returns or raises at once'],
        ['Arrow code', 'Deeply nested if/else that drifts right like an arrow head'],
        ['Happy path', 'The normal case, ideally readable straight down without nesting'],
        ['Single exit', 'An older rule (one return per function); less useful in languages with exceptions and <code>with</code>']],
      pitfalls: ['Changing the order of guards during a refactor, which changes which message a user sees.',
        'Using early returns for two equally normal branches, which hides that both are expected.',
        'Guards that do work (side effects) instead of just checking and leaving.'],
      uses: ['Input validation at the top of API handlers and service functions.',
        'Permission checks: return 403 first, then do the real work.'],
      interview: [{ q: 'What is a guard clause?', a: 'An early return or raise for an invalid or special case, so the rest of the function handles only the normal path without extra nesting.' },
        { q: 'Does replacing nested ifs with guards change behaviour?', a: 'It should not, if each condition is inverted correctly and the order of checks is kept. Tests on each case confirm it.' }]
    }
  });
})();
