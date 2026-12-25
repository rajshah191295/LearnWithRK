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
    var BADGE = { l: '長い', d: '重複', p: '引数過多', e: '横恋慕' };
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
      level: 'mid', id: 'code-smells', title: 'コードの臭いを見つける', pillar: '臭い', file: 'smells.py',
      tag: '<b>コードの臭い</b>とは、設計に手入れが必要かもしれないという表面上のサインです。コードは動きますが、臭いは<b>次の変更がどこで痛むか</b>を教えてくれます。',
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
        k.I(P + 'hd', 20, 20, '<span class="tcleancode-mid-fn">関数</span><span class="tcleancode-mid-nb">行数</span><span class="tcleancode-mid-nb">引数</span>' +
          '<span class="tcleancode-mid-bd">臭い</span>', { w: 400, cls: 'tcleancode-mid-mr tcleancode-mid-hd hidden' }) +
        F.map(function (f, i) {
          return k.I(rows[i], 20, 42 + i * 40, '<span class="tcleancode-mid-fn">' + f[0] + '</span><span class="tcleancode-mid-nb">' + f[1] + '</span>' +
            '<span class="tcleancode-mid-nb">' + f[2] + '</span><span class="tcleancode-mid-bd" id="' + rows[i] + 's"></span>',
            { w: 400, h: 34, cls: 'tcleancode-row tcleancode-mid-mr gray hidden' });
        }).join('') +
        k.card(P + 'c', 440, 20, 340, 'billing.py', 7, 'red') +
        k.meter(P + 'm', 440, 196, 340, 'build_invoice の行数（チームの上限：30）', 'red') +
        k.row(P + 'f0', 440, 196, 340, '¥', '請求書（更新した写し）：送料 <b>¥300</b>', 'green') +
        k.row(P + 'f1', 440, 236, 340, '¥', 'ラベル（古い写し）：送料 <b>¥0</b>', 'red') +
        k.meter(P + 'mp', 440, 196, 340, 'print_label の引数（チームの上限：4）', 'red') +
        k.title(P + 'ts', 440, 20, 340, 'billing.py で見つかった臭い') +
        k.row(P + 's0', 440, 44, 340, '1', '長い関数：<b>1</b>', 'red') +
        k.row(P + 's1', 440, 88, 340, '3', '重複した送料ルール：<b>3</b> か所', 'red') +
        k.row(P + 's2', 440, 132, 340, '2', '長い引数リスト：<b>2</b>', 'red') +
        k.row(P + 's3', 440, 176, 340, '1', '機能の横恋慕：<b>1</b>', 'red') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', '臭いは次の変更が痛む場所を指す：そこから始めよう'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7], say: 'ほしべんとうの <b>billing.py</b> には 5 つの関数があります。動いてはいますが、ケンはどの変更にも丸一日かかります。<b>臭い</b>を探しましょう。', run: function (a) {
          k.paint(a, base);
          badges(a, ''); hiRow(a, []);
        }, wait: 3200 },
        { line: [2, 8, 10, 12], say: '<b>長い関数</b>：build_invoice は 64 行あり、少なくとも 6 つの仕事をしています。長い関数はバグを隠し、テストしにくいものです。', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'm']));
          badges(a, 'l'); hiRow(a, [0]);
          TC.lines(a, P + 'c', V.code.long, TC.mk('hot', [1, 2, 3, 4, 5, 6]));
          TC.setMeter(a, P + 'm', 1, '64', 'red');
        }, wait: 3400 },
        { line: [15], say: '<b>重複したコード</b>：同じ送料ルールが 3 つの関数に貼り付けられています。', run: function (a) {
          k.paint(a, base.concat([P + 'c']));
          badges(a, 'ld'); hiRow(a, [0, 1, 2]);
          TC.lines(a, P + 'c', V.code.dup, TC.mk('hot', [2, 3, 4, 5]));
        }, wait: 3200 },
        { line: [16, 17, 18, 19], say: 'ケンは 1 つの写しを新しい ¥3,500 の下限に更新し、2 つを見落とします。¥3,200 の注文は、請求書では送料 <b>¥300</b>、ラベルでは <b>¥0</b> になりました。', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'f0', P + 'f1']));
          badges(a, 'ld'); hiRow(a, [0, 1, 2]);
          TC.lines(a, P + 'c', V.code.drift, TC.mk('good', [1], 'bad', [3, 5]));
        }, wait: 3800 },
        { line: [4, 6, 11, 13], say: '<b>長い引数リスト</b>：print_label は 7 つの引数を取ります。呼び出し側は順番を間違え、新しい項目のたびにすべての呼び出しが変わります。', run: function (a) {
          k.paint(a, base.concat([P + 'c', P + 'mp']));
          badges(a, 'ldp'); hiRow(a, [2, 4]);
          TC.lines(a, P + 'c', V.code.params, TC.mk('hot', [0, 1, 2]));
          TC.setMeter(a, P + 'mp', 1, '7', 'red');
        }, wait: 3400 },
        { line: [21, 22, 23], say: '<b>機能の横恋慕</b>：loyalty_points は Customer のデータしか読みません。このロジックは Customer に住みたがっています。', run: function (a) {
          k.paint(a, base.concat([P + 'c']));
          badges(a, 'ldpe'); hiRow(a, [3]);
          TC.lines(a, P + 'c', V.code.envy, TC.mk('pur', [1, 2, 3]));
        }, wait: 3400 },
        { line: [10, 11, 12, 13, 15], say: '好みではなくコードから数えます：行数、引数、写しの数。これでチームは<b>どこから始めるか</b>が分かります。', run: function (a) {
          k.paint(a, base.concat([P + 'ts', P + 's0', P + 's1', P + 's2', P + 's3']));
          badges(a, 'ldpe'); hiRow(a, []);
        }, wait: 3400 },
        { line: [8], say: '臭いは<b>ヒントであってルールではありません</b>。次の変更をどれだけ遅くするかで、一つずつ判断します。', run: function (a) {
          k.paint(a, base.concat([P + 'ts', P + 's0', P + 's1', P + 's2', P + 's3', P + 'n']));
          badges(a, 'ldpe'); hiRow(a, []);
          k.say(a, P + 'n', 'blue', 'メニュー価格の平らな表になっている 40 行の関数は問題ありません。if が 4 段ネストした 25 行の関数は問題かもしれません。30 と 4 という上限はこのチームの選択であって、法律ではありません。');
        }, wait: 3800 },
        { line: [0], say: 'チームが最もよくコードを変える場所にある臭いから始めます。ここでは<b>重複した送料ルール</b>です。', run: function (a) {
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
      level: 'mid', id: 'extract', title: '関数の抽出と変数の抽出', pillar: '抽出', file: 'invoice.py',
      tag: '最もよく使われる 2 つのリファクタリングです。分かりにくい式に<b>名前</b>を付ける（変数の抽出）と、一つのことをするブロックを<b>名前付きの関数</b>に移す（関数の抽出）。',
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
        k.title(P + 'te', 460, 20, 320, '関数の抽出を 5 手で') +
        k.row(P + 'e0', 460, 42, 320, '1', '<b>一つのこと</b>をするブロックを選ぶ', 'gray') +
        k.row(P + 'e1', 460, 82, 320, '2', 'その<b>入力</b>と<b>出力</b>を見つける', 'gray') +
        k.row(P + 'e2', 460, 122, 320, '3', 'どうやってではなく<b>何を</b>するかで名前を付けた関数を作る', 'gray') +
        k.row(P + 'e3', 460, 162, 320, '4', 'ブロックを<b>呼び出し</b>に置き換える', 'gray') +
        k.row(P + 'e4', 460, 202, 320, '5', '<b>テストを実行する</b>', 'gray') +
        k.card(P + 'f', 460, 250, 320, 'new function', 4, 'green') +
        k.card(P + 'd', 460, 20, 320, 'new function', 7, 'green') +
        k.I(P + 'ok', 20, 262, '<span class="chip green">テスト：12 件成功</span>', {}) +
        k.meter(P + 'm', 20, 300, 420, 'billing.py にある送料ルールの写し', 'green') +
        k.note(P + 'n', 20, 356, 760) +
        k.I(P + 'res', 20, 262, '<span class="chip green">→ ¥2,262</span>', {}) +
        k.moral(P + 'moral', '考えに名前を付け、それを呼ぶ'),
      steps: [
        { line: [18], say: '<b>invoice_total</b> の 3〜5 行目はパズルです。3 つの事実が <b>and</b> でつながっています。合わせると何を意味するのでしょう？', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2, 3, 4]));
        }, wait: 3400 },
        { line: [12, 13, 14], say: '<b>変数の抽出</b>：パズルに名前を付けます。<code>is_loyal_gold</code> によって条件が文章になります。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.v1, TC.mk('good', [2, 3, 4]), [2, 3, 4]);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: '<b>関数の抽出</b>はブロックを独自の関数に移します。確認できる小さな 5 手で行いましょう。', run: function (a) {
          k.paint(a, [P + 'c', P + 'te'].concat(mech));
          TC.lines(a, P + 'c', V.code.v1, TC.mk('cool', [6, 7, 8, 9]));
          mechTone(a, 1);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: '送料のブロックは一つの値 <b>subtotal</b> を読み、一つの値 <b>fee</b> を作ります。入力が一つ、出力が一つなら、きれいに切り出せます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'te', P + 'f'].concat(mech));
          TC.lines(a, P + 'c', V.code.v1, TC.mk('cool', [6, 7, 8, 9]));
          TC.lines(a, P + 'f', V.code.fee, TC.mk('good', [0]));
          mechTone(a, 3);
          a.send(P + 'c-6', P + 'f-0', 'subtotal');
          a.later(700, function () { a.send(P + 'f-3', P + 'c-9', 'fee', 'ok'); });
        }, wait: 3600 },
        { line: [6, 7, 8, 9, 21], say: 'ブロックを呼び出しに置き換え、<b>テストを実行</b>します。緑なら振る舞いは変わっていません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'te', P + 'f', P + 'ok'].concat(mech));
          TC.lines(a, P + 'c', V.code.v2, TC.mk('good', [6]), [6]);
          TC.lines(a, P + 'f', V.code.fee, {});
          mechTone(a, 5);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: '同じ 4 行が<b>3 つ</b>の関数にありました。それぞれを呼び出しに置き換えます。ルールは一つ、変える場所も一つです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'f', P + 'm', P + 'ok']);
          TC.lines(a, P + 'c', V.code.v2, TC.mk('good', [6]));
          TC.lines(a, P + 'f', V.code.fee, {});
          TC.setMeter(a, P + 'm', COPIES[1] / COPIES[0], COPIES[0] + ' → ' + COPIES[1], 'green');
        }, wait: 3400 },
        { line: [11, 12, 13, 14, 15, 16, 20], say: '割引も同じように抽出します。<b>invoice_total</b> は、どうやってではなく<b>何が</b>起きるかを語る 4 行になりました。', run: function (a) {
          k.paint(a, [P + 'c', P + 'd', P + 'f', P + 'ok']);
          TC.lines(a, P + 'c', V.code.v3, TC.mk('good', [2, 3]), [2, 3]);
          TC.lines(a, P + 'd', V.code.disc, {});
          TC.lines(a, P + 'f', V.code.fee, {});
          a.move(P + 'f', 460, 186);
        }, wait: 3600 },
        { line: [6], say: '写しはいつまとめるべき？ よく使われる目安は<b>3 回ルール</b>です。3 つ目の写しが抽出の合図です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'd', P + 'f', P + 'n']);
          TC.lines(a, P + 'c', V.code.v3, {});
          TC.lines(a, P + 'd', V.code.disc, {});
          TC.lines(a, P + 'f', V.code.fee, {});
          a.move(P + 'f', 460, 186);
          k.say(a, P + 'n', 'amber', 'ただし、<b>見た目</b>が似ているだけで、別の理由で変わる 2 つのブロックは分けたままにします。まとめると、いずれずれていく 2 つのルールを結び付けてしまいます。');
        }, wait: 3800 },
        { line: [25], say: '答えは同じ <b>¥2,262</b>。2,180 から 10% のロイヤルティ割引（218）を引き、送料 ¥300 を足した額です。', run: function (a) {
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
      level: 'mid', id: 'params-envy', title: '長い引数リストと機能の横恋慕', pillar: 'データと振る舞い', file: 'labels.py',
      tag: '一緒に動く値は<b>一つのオブジェクト</b>にまとめ、ロジックは<b>使うデータの隣</b>に置きます。どちらも呼び出しを短くし、変更を局所的にします。',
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
        k.meter(P + 'm', 470, 20, 310, 'print_label 呼び出しあたりの引数', 'red') +
        k.I(P + 'o', 500, 64, '<div class="hd" id="' + P + 'oh"></div><div class="tcleancode-chips"><span class="chip">subtotal_yen</span><span class="chip">express</span>' +
          '<span class="chip">address</span><span class="chip">boxes</span><span class="chip">phone</span></div>' +
          '<div class="tcleancode-chips"><span class="chip green hidden" id="' + P + 'om">delivery_fee_yen()</span></div>', { w: 280, cls: 'card purple tcleancode-mid-box hidden' }) +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', '引数は少なく豊かに。振る舞いはデータの隣に置く'),
      steps: [
        { line: [23], say: '<b>print_label</b> は 7 つの引数を取り、多くの場所から呼ばれています。この 2 つの呼び出しを見てください。バグが見つかりますか？', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [0, 1]));
          meter(a, 0);
        }, wait: 3400 },
        { line: [23], say: '2 つ目の呼び出しでは<b>番地と市区町村が入れ替わって</b>います。どちらも文字列なので Python はそのまま実行し、間違ったラベルを印刷します。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [6]));
          meter(a, 0);
        }, wait: 3400 },
        { line: [3, 4, 5, 6, 7], say: 'いつも一緒に動く値は<b>引数オブジェクト</b>にします。名前付きの項目を持つ Address なら、あの入れ替えは書きにくくなります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.po, TC.mk('good', [0, 1, 2, 3, 4, 6]), [0, 1, 2, 3, 4, 6, 7]);
          meter(a, 1);
        }, wait: 3400 },
        { line: [10, 11, 12, 13, 14, 23], say: '<b>オブジェクトをまるごと渡します</b>。名前、住所、電話、箱数は、どれにしても注文から来るものです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.whole, TC.mk('good', [0], 'hot', [4]), [0, 3, 4]);
          meter(a, 2);
        }, wait: 3400 },
        { line: [23, 27, 28, 29], say: '真偽値の<b>フラグ引数</b>は、一つの関数が二つのことをしている印です。名前の付いた二つの関数なら、呼び出し側ではっきり読めます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm']);
          TC.lines(a, P + 'c', V.code.split, TC.mk('good', [0, 1, 3, 4]), [0, 1, 3, 4]);
          meter(a, 3);
        }, wait: 3400 },
        { line: [18, 19, 20, 21], say: '次に labels.py の <b>delivery_fee_yen</b> を見てください。読む値はすべて Order のものです。これが<b>機能の横恋慕</b>です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'o', P + 'w0', P + 'w1']);
          TC.lines(a, P + 'c', V.code.envy, TC.mk('pur', [2, 4]));
          order(a, false);
        }, wait: 3400 },
        { line: [18, 19, 20, 21], say: '<b>メソッドの移動</b>：ロジックをデータの隣に置きます。送料ルールは一つのクラスの中で変わるようになり、labels.py は注文に聞くだけです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'o']);
          TC.lines(a, P + 'c', V.code.moved, TC.mk('good', [1]), [1]);
          order(a, true);
          a.flash(P + 'om');
        }, wait: 3600 },
        { line: [18], say: '別のオブジェクトに一度触れるだけでメソッドを移してはいけません。読むものの<b>大半</b>が別の場所にあるときに移します。', run: function (a) {
          k.paint(a, [P + 'c', P + 'o', P + 'n']);
          TC.lines(a, P + 'c', V.code.moved, {});
          order(a, true);
          k.say(a, P + 'n', 'blue', '呼び出しあたりの引数は <b>7</b> から <b>1</b> に減り、伊藤さんの ¥2,180 の特急注文の送料（¥500）は、ちょうど一か所で計算されます。');
        }, wait: 3800 },
        { line: [33, 34], say: '短い呼び出し、入れ替わる文字列もなし、送料ルールの住みかは一つ。', run: function (a) {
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
      level: 'mid', id: 'guard-clauses', title: 'ガード節', pillar: '制御フロー', file: 'accept.py',
      tag: '深い if/else のネストは通常の流れを隠します。<b>ガード節</b>は悪いケースを先に一つずつ処理して戻るので、正常系は左端をまっすぐ下に流れます。',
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
        k.meter(P + 'm0', 460, 20, 320, '最も深いネスト（if の段数）', 'red') +
        k.meter(P + 'm1', 460, 78, 320, 'check() の行数', 'red') +
        k.meter(P + 'm2', 460, 136, 320, '条件から答えまでの最大距離（行）', 'red') +
        k.title(P + 'tk', 460, 200, 320, '変更前後の 5 ケース') +
        k.row(caseIds[0], 460, 222, 320, '·', '休業中 → <code>"shop closed"</code>', 'gray') +
        k.row(caseIds[1], 460, 256, 320, '·', '明細なし → <code>"empty order"</code>', 'gray') +
        k.row(caseIds[2], 460, 290, 320, '·', '25 箱 → <code>"too many boxes"</code>', 'gray') +
        k.row(caseIds[3], 460, 324, 320, '·', '配達エリア外 → <code>"outside area"</code>', 'gray') +
        k.row(caseIds[4], 460, 358, 320, '·', '通常の注文 → <code>"ok"</code>', 'gray') +
        k.note(P + 'n', 20, 300, 420) +
        k.moral(P + 'moral', '悪いケースを先に処理して抜け、正常系は平らに保つ'),
      steps: [
        { line: [5], say: 'ケンの注文チェックは動きますが、形は<b>矢じり</b>です。if が 4 段深く、通常の答え "ok" が真ん中に埋もれています。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('good', [5]));
        }, wait: 3400 },
        { line: [5], say: '注文が失敗する理由を知るには、各 <b>if</b> をずっと下の <b>else</b> と対応させる必要があります。"shop closed" は条件から <b>12 行</b>も離れています。', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.before, TC.mk('cool', [1, 12, 13], 'pur', [2, 10, 11], 'hot', [3, 8, 9], 'good', [4, 6, 7]));
          meters(a, 0);
        }, wait: 3800 },
        { line: [6, 7], say: '最初の条件を<b>反転</b>して、すぐに戻ります。そのケースは片付き、下のすべてが一段左に移ります。', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.mid, TC.mk('good', [1, 2], 'pur', [3, 11, 12], 'hot', [4, 9, 10], 'cool', [5, 7, 8]), [1, 2]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [6, 7, 8, 9, 10, 11, 12, 13, 14], say: '各チェックで繰り返します。どの<b>ガード節</b>も悪いケースを一つ処理して抜け、正常系は左端を下っていきます。', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 3, 4, 5, 6, 7, 8], 'cool', [9]), [3, 4, 5, 6, 7, 8, 9]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [5, 14], say: 'ネスト <b>4 → 1</b>、行数 <b>14 → 10</b>。どの答えも条件のすぐ下にあります。', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.after, TC.mk('cool', [9]));
          meters(a, 1);
        }, wait: 3400 },
        { line: [20, 21, 22, 23, 24, 25], say: '同じ 5 ケースが、前後で同じ 5 つの答えを返します。リファクタリングが変えるのは<b>形</b>で、振る舞いではありません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk'].concat(M, caseIds));
          TC.lines(a, P + 'c', V.code.after, {});
          meters(a, 1); cases(a, true);
        }, wait: 3600 },
        { line: [6, 7, 8, 9], say: 'ガードの<b>順番</b>も振る舞いです。休業中に空の注文が来ると、そのチェックが先にあるので "shop closed" を返します。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk'].concat(M, caseIds));
          TC.lines(a, P + 'c', V.code.after, TC.mk('hot', [1, 2, 3, 4]));
          meters(a, 1); cases(a, true);
        }, wait: 3600 },
        { line: [14], say: 'ガード節は<b>例外的なケース</b>のためのものです。両方の分岐が通常の流れなら、普通の if/else のほうが正直に伝わります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tk', P + 'n'].concat(caseIds));
          TC.lines(a, P + 'c', V.code.after, {});
          cases(a, true);
          k.say(a, P + 'n', 'blue', '店頭受取も配達もどちらも通常です：そこでは早期リターンより <code>if order.pickup: … else: …</code> のほうが明快です。');
        }, wait: 3800 },
        { line: [25], say: '5 ケースはすべて通ります。チェックは短く、平らになり、拡張しやすくなりました。', run: function (a) {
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
      facts: [['コードの臭い', 'より深い設計上の問題を指すことが多い表面的なパターン。それ自体はバグではない'],
        ['長い関数', '行が多く仕事も複数。名前付け、テスト、変更が難しい'],
        ['重複したコード', '同じロジックが複数の場所にある。一つの写しを直しても他は直らない'],
        ['長い引数リスト', '引数が多い。順番を間違えやすく、拡張がつらい'],
        ['機能の横恋慕', '自分のデータより、別のオブジェクトのデータを多く使う関数']],
      pitfalls: ['「30 行」のような上限を法律のように扱い、問題のないコードまで分割すること。',
        '次の変更が入る場所ではなく、すべての臭いを一度に大きな変更で直そうとすること。',
        '見た目が似ているだけで、別の理由で変わるコードの間の「重複」を取り除くこと。'],
      uses: ['リファクタリングの計画：機能が入る前に、ホットスポットのファイルにある臭いを一覧にする。',
        'コードレビュー：臭いに名前を付ける（「これは機能の横恋慕に見えます」）と、議論が短く共有しやすくなる。',
        '静的ツール（リンター、複雑度チェッカー）が行数、引数、分岐を数えてくれる。'],
      interview: [{ q: 'コードの臭いはバグですか？', a: 'いいえ。コードは動いているかもしれません。臭いは設計が変更を難しくしているというヒントなので、よく見る価値があります。' },
        { q: 'よくある臭いを 4 つと、それぞれの直し方を挙げてください。', a: '長い関数：関数を抽出する。重複したコード：抽出して再利用する。長い引数リスト：引数オブジェクトにするか、オブジェクトをまるごと渡す。機能の横恋慕：メソッドをデータの側に移す。' }]
    },
    'extract': {
      facts: [['変数の抽出', '部分式に名前を付けて、コードを文章のように読めるようにする'],
        ['関数の抽出', '一つのことをするブロックを名前付きの関数に移し、それを呼ぶ'],
        ['インライン化', '逆の操作：些細な関数や変数を、使われていた場所に戻す'],
        ['3 回ルール', '目安：2 つの写しまでは許し、3 つ目で抽出する'],
        ['IDE のサポート', '多くのエディタや Python ツールには、抽出や名前変更の自動リファクタリングがある']],
      pitfalls: ['入力と出力の多いブロックを抽出すること。切る場所が間違っています。',
        '新しい関数に、何を返すかではなくどう動くか（<code>loop_and_sum</code>）で名前を付けること。',
        '一手ごとのテスト実行を省き、どの一手が壊したのか分からなくなること。'],
      uses: ['貼り付けられた業務ルール（送料、割引）を取り除き、一つの関数にまとめる。',
        '変更に向けて長い関数を準備する：まず編集したい部分を抽出する。'],
      interview: [{ q: '関数の抽出を安全に行う手順を説明してください。', a: '目的が一つのブロックを選び、入力と出力を特定し、良い名前の関数を作り、ブロックを呼び出しに置き換え、次の手の前にテストを実行します。' },
        { q: '重複したコードをまとめるべきでないのはどんなときですか？', a: '写しが、たまたま今は同じに見えるだけの別々のルールを表しているときです。まとめると、両者を一緒に変えざるを得なくなります。' }]
    },
    'params-envy': {
      facts: [['引数オブジェクトの導入', '一緒に動く値（番地、市区町村、郵便番号）を一つの型にまとめる'],
        ['オブジェクトをまるごと渡す', 'オブジェクトから取り出した複数の値ではなく、オブジェクト自体を渡す'],
        ['フラグ引数', '振る舞いを切り替える真偽値。名前付きの 2 つの関数にしたほうがよいことが多い'],
        ['メソッドの移動', '関数を、そのデータを主に使っているクラスに置く'],
        ['dataclass', 'Python の <code>@dataclass</code> は、項目、<code>__init__</code>、<code>__repr__</code> を持つ単純なデータクラスを作る']],
      pitfalls: ['シグネチャを短くするためだけに、無関係な値を詰め込んだ「袋」オブジェクトを作ること。',
        '値一つしか要らない関数に巨大なオブジェクトを渡し、本当の依存を隠してしまうこと。',
        '2 つのオブジェクトを同じくらい使うメソッドを移すこと。その場合はどちらに置いても構いません。'],
      uses: ['請求や物流のコードで使う Address、Money、DateRange のようなオブジェクト。',
        'Python のキーワード引数（<code>f(city="Tokyo")</code>）は、値の入れ替わりを防ぐ手軽な守りになる。'],
      interview: [{ q: '真偽値のフラグ引数はなぜ臭いなのですか？', a: '呼び出し箇所の <code>f(x, True)</code> では True の意味が分からず、関数は二つの仕事をしています。名前の良い 2 つの関数のほうが明快です。' },
        { q: '機能の横恋慕とは何で、どう直しますか？', a: '主に別のオブジェクトのデータを読む関数のことです。その関数（または横恋慕している部分）をそのオブジェクトに移し、振る舞いをデータの隣に置きます。' }]
    },
    'guard-clauses': {
      facts: [['ガード節', '例外的なケースを処理して、すぐに return や raise をする早めのチェック'],
        ['矢じり型のコード', '深くネストした if/else が、矢じりのように右へずれていく形'],
        ['正常系（ハッピーパス）', '通常のケース。理想的にはネストなしでまっすぐ下に読める'],
        ['単一出口', '古いルール（関数ごとに return は一つ）。例外や <code>with</code> のある言語ではあまり役立たない']],
      pitfalls: ['リファクタリング中にガードの順番を変え、ユーザーが見るメッセージを変えてしまうこと。',
        '同じくらい通常の 2 つの分岐に早期リターンを使い、どちらも想定内であることを隠すこと。',
        'チェックして抜けるだけでなく、仕事（副作用）をするガード。'],
      uses: ['API ハンドラやサービス関数の冒頭での入力検証。',
        '権限チェック：まず 403 を返し、それから本来の仕事をする。'],
      interview: [{ q: 'ガード節とは何ですか？', a: '不正なケースや特別なケースのための早めの return や raise です。関数の残りは、余計なネストなしで通常の流れだけを扱えます。' },
        { q: 'ネストした if をガードに置き換えると振る舞いは変わりますか？', a: '各条件を正しく反転し、チェックの順番を保てば変わりません。各ケースのテストで確かめます。' }]
    }
  });
})();
