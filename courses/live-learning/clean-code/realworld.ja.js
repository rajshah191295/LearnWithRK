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
    var C = [['開始前', 212, 0, 4, 6], ['18 件を固定', 212, 18, 4, 6], ['名前を変更', 212, 18, 4, 6], ['定数に名前', 204, 18, 4, 6],
      ['関数の抽出', 58, 26, 4, 6], ['写しの削除', 41, 26, 0, 6], ['設定を渡す', 41, 30, 0, 0], ['I/O の分離', 24, 38, 0, 0]];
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
      level: 'pro', id: 'legacy-module', title: 'レガシーモジュールを一歩ずつリファクタリング', pillar: 'レガシー', file: 'billing.py',
      tag: '本当の整理は書き直しではありません。目標を持った<b>小さなグリーンのコミットの連続</b>で、どれもレビューしやすく、元に戻しやすいものです。',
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
        k.meter(M[0], 470, 20, 310, '最長の関数（行）', 'red') +
        k.meter(M[1], 470, 76, 310, 'テスト数', 'red') +
        k.meter(M[2], 470, 132, 310, '貼り付けられた税ルールの写し', 'red') +
        k.meter(M[3], 470, 188, 310, 'グローバル変数', 'red') +
        k.I(P + 'bar', 40, 287, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar' }) +
        C.map(function (c, i) {
          return k.I(cIds[i], 16 + i * 97, 278, '<b class="tcleancode-adv-dot"></b>' + c[0], { w: 90, cls: 'tcleancode-adv-cm' });
        }).join('') +
        k.note(P + 'n', 20, 196, 430) +
        k.moral(P + 'moral', '目標を持った小さなグリーンのコミットは、英雄的な書き直しに勝ります'),
      steps: [
        { line: [0], say: 'Hoshi Bento の <b>billing.py</b> は 2019 年のものです。212 行の <code>run()</code>、6 つのグローバル変数、4 回貼り付けられた税ルール、デバッグ用 print があり、<b>テストはありません</b>。', run: at(0, { 1: 'bad', 3: 'bad', 6: 'hot', 7: 'hot' }) },
        { line: [0], say: 'ミラは書き直しではなく目標を決めます。来月の特急プランの前に、請求処理を<b>安全に変更できる</b>ようにすることです。小さなコミットを 7 つ計画します。', run: function (a) {
          at(0, {})(a);
          k.paint(a, [P + 'c', P + 'n'].concat(M, line(a, 0)));
          k.say(a, P + 'n', 'blue', 'すべてのコミットのルール：テストはグリーンのまま、レビュアーが約 15 分で差分を読めること。');
        } },
        { line: [36, 37, 38, 39, 40], say: 'コミット 1：<b>特性テスト</b>。アイコが 11 月の注文 18 件を再生し、変わった結果も含めて今の合計を固定します。', run: at(1, { 1: 'good', 5: 'hot', 6: 'good' }) },
        { line: [18, 19], say: 'コミット 2：<code>d</code>、<code>x[1]</code>、<code>x[2]</code> の<b>名前を変え</b>、デバッグ用 print を消します。他は何も変えないので、差分のレビューは簡単です。', run: at(2, { 0: 'good', 2: 'good', 3: 'good' }) },
        { line: [3, 4, 5], say: 'コミット 3：<b>定数に名前を付けます</b>。0.08、3000、300 に一か所で名前を付けます。', run: at(3, { 0: 'good', 1: 'good', 2: 'good' }) },
        { line: [18, 21, 24, 27, 30, 31, 32, 33], say: 'コミット 4：明細、割引、税、送料の<b>関数を抽出</b>し、それぞれに小さなテストを付けます。最長の関数は 204 行から <b>58</b> 行になります。', run: at(4, { 1: 'good', 2: 'good', 3: 'good', 4: 'good' }) },
        { line: [24, 25], say: 'コミット 5：<b>写しを取り除きます</b>。貼り付けられた 4 つの税のブロックは、一つの <code>tax_yen()</code> を呼ぶようになります。一つのルールは一か所に。', run: at(5, { 1: 'good', 2: 'good' }) },
        { line: [30], say: 'コミット 6：6 つのグローバル変数を読む代わりに<b>設定を渡します</b>。テストはケースの間で隠れた状態をリセットする必要がなくなります。', run: at(6, { 0: 'good', 4: 'cool' }) },
        { line: [30, 34, 39, 40], say: 'コミット 7：<b>I/O を分けます</b>。<code>build_invoice</code> は純粋になり、注文の読み込みと PDF の保存は薄い <code>main()</code> に置きます。', run: at(7, { 0: 'good', 4: 'cool', 5: 'cool', 6: 'cool' }) },
        { line: [41], say: '2 週間で 7 つのコミット。どれもグリーンでレビュー可能でした。その後の特急プランは 1 週間ではなく <b>1 日</b>で済みました。', run: function (a) {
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
    var EV = [['月 10:00', 'PR #212 をマージ'], ['月 14:00', 'デプロイ'], ['水 09:40', '顧客から +¥1 の報告'], ['水 10:15', 'ロールバック'], ['金', '非難しないポストモーテム']];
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
      level: 'pro', id: 'refactor-incident', title: 'リファクタリングが請求を壊したとき', pillar: 'インシデント', file: 'incident_212.py',
      tag: '「純粋なリファクタリング」が税の丸め方を変え、請求書が <b>¥1</b> 上がりました。何が起き、チームがどう対応し、再発しないよう何を変えたかを見ます。',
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
        k.I(P + 'ok', 20, 128, '<span class="chip green">固定したケース：18 件中 18 件合格</span>', {}) +
        k.I(P + 'th', 440, 18, '<span>金額</span><span>× 8%</span><span>int()</span><span>round()</span>', { w: 340, h: 20, cls: 'tcleancode-pro-tr tcleancode-pro-th' }) +
        AM.map(function (a, i) {
          return k.I(rows[i], 440, 42 + i * 23, '<span id="' + rows[i] + 'a"></span><span id="' + rows[i] + 'x"></span><span id="' + rows[i] + 'o"></span><span id="' + rows[i] + 'n"></span>',
            { w: 340, h: 20, cls: 'tcleancode-pro-tr gray' });
        }).join('') +
        k.title(P + 'ta', 440, 20, 340, 'ポストモーテムの対策') +
        k.row(P + 'a0', 440, 44, 340, '1', '境界値をテストする：税の端数 .0、.4、.5、.6、.9', 'green') +
        k.row(P + 'a1', 440, 96, 340, '2', 'お金は整数の円か <code>Decimal</code> で扱い、丸めのルールを一つ文書にする', 'green') +
        k.row(P + 'a2', 440, 148, 340, '3', '丸めは振る舞いである：「リファクタリング」の PR には決して入れない', 'green') +
        k.row(P + 'a3', 440, 200, 340, '4', 'リリース前に、先月の実際の請求書で新旧を比べる', 'green') +
        k.I(P + 'bar', 40, 309, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar' }) +
        EV.map(function (e, i) {
          return k.I(eIds[i], 16 + i * 156, 300, '<b class="tcleancode-adv-dot"></b>' + e[1] + '<small>' + e[0] + '</small>', { w: 140, cls: 'tcleancode-adv-cm' });
        }).join('') +
        k.note(P + 'n', 20, 166, 400) +
        k.moral(P + 'moral', '1 円でも変わるリファクタリングは、振る舞いの変更です'),
      steps: [
        { line: [8, 9], say: 'PR #212：「Refactor: tidy the tax function」。1 行で <code>int()</code> を <code>round()</code> に変えました。整理のように<b>見えました</b>。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [16, 17], say: '固定した 18 ケースはすべて合格し、ケンが承認し、月曜の午後にリリースされました。', run: function (a) {
          k.paint(a, [P + 'c', P + 'ok'].concat(events(a, 2)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [0], say: '水曜 09:40：法人のお客様から、請求書がメニューの価格計算より <b>¥1 高い</b>と報告がありました。', run: function (a) {
          k.paint(a, [P + 'c', P + 'ok'].concat(events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
          a.flash(eIds[2], 'shake');
        } },
        { line: [5, 6, 8, 9, 12, 13, 14], say: '<code>int()</code> は端数を切り捨て、<code>round()</code> は最も近い円に丸めます。税の端数が .5 以上だと、新しいコードは <b>¥1 多く</b>請求します。この 10 件の請求書のうち 5 件です。', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('bad', [1], 'good', [2]));
        } },
        { line: [16, 17], say: 'なぜテストは見逃したのでしょう？固定した注文はどれも端数が <b>.5 未満</b>で、両方のバージョンが一致していました。テストは本物でしたが、境目を含んでいなかったのです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(table(a, 'pin'), events(a, 3)));
          TC.lines(a, P + 'c', V.code.diff, {});
          k.say(a, P + 'n', 'amber', '固定したケース 2,180 → 税 174.4、3,240 → 259.2。どちらも、どちらの方法でも<b>切り下がる</b>ので、テストには変化が見えませんでした。');
        } },
        { line: [5, 6], say: '水曜 10:15：<b>まずロールバック</b>、調査はその後。コミットを戻したことで、1 時間以内に新たな誤った請求書は止まりました。', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 4)));
          TC.lines(a, P + 'c', V.code.diff, TC.mk('good', [1], 'fade', [2]));
        } },
        { line: [12, 13, 14], say: '次に修復です。影響を受けた請求書を探し、訂正版を発行し、多く取った円を返金し、何が起きたかを<b>お客様に率直に伝えます</b>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(table(a, 'new'), events(a, 4)));
          TC.lines(a, P + 'c', V.code.shadow, TC.mk('cool', [1, 2, 3]));
          k.say(a, P + 'n', 'blue', '法人のお客様には、訂正した請求書に短く正直な説明を添えると信頼が保たれます。沈黙やあいまいな答えは 1 円より高くつきます。');
        } },
        { line: [19, 20, 21, 22, 23, 24], say: '<b>非難しないポストモーテム</b>は、誰が入力したかではなく、プロセスの何がこれを通したかを問います。そこから 4 つの対策が出ました。', run: function (a) {
          k.paint(a, [P + 'c'].concat(acts, events(a, 5)));
          TC.lines(a, P + 'c', V.code.fix, TC.mk('good', [1, 2, 3]));
        } },
        { line: [12, 13, 14], say: '最も安い守りは<b>シャドー比較</b>です。過去の実データで新旧のコードを動かします。純粋なリファクタリングなら違いは <b>0</b> のはずですが、これは 10 件中 5 件でした。', run: function (a) {
          k.paint(a, [P + 'c'].concat(table(a, 'new'), events(a, 5)));
          TC.lines(a, P + 'c', V.code.shadow, TC.mk('hot', [3]));
        } },
        { line: [25], say: 'おまけの罠：Python の <code>round()</code> はちょうど半分を<b>偶数</b>に丸めるので、<code>round(2.5)</code> は 2 です。お金のルールを文書にし、<code>Decimal</code> を使いましょう。', run: function (a) {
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
      level: 'pro', id: 'code-review', title: 'コードレビューのエチケット', pillar: 'チームワーク', file: 'review.py',
      tag: 'レビューは<b>コード</b>についての対話であって、人への判決ではありません。小さな PR、明確な理由、はっきりした<b>深刻度ラベル</b>で、レビューは速く、優しくなります。',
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
        k.I(P + 'pr', 20, 20, '<div class="hd">PR #230</div><p>送料の抽出とガード節の追加</p>' +
          '<div class="field"><i>変更行数</i><b>140</b></div><div class="field"><i>ファイル</i><b>3</b></div><div class="field"><i>作成者 → レビュアー</i><b>アイコ → ケン</b></div>',
          { w: 340, cls: 'card blue tcleancode-pro-pr' }) +
        k.title(P + 'tc', 400, 20, 380, '変更 100 行あたりのレビュー時間（分、チームのデータ）') +
        k.meter(bars[0], 400, 46, 380, '小さな PR：80 行', 'green') +
        k.meter(bars[1], 400, 102, 380, '中くらいの PR：350 行', 'amber') +
        k.meter(bars[2], 400, 158, 380, '大きな PR：1,400 行', 'red') +
        k.row(bad[0], 400, 30, 380, 'K', '「これは間違っています。」', 'red') +
        k.row(bad[1], 400, 84, 380, 'K', '「なぜこんな書き方をするのですか？」', 'red') +
        k.row(bad[2], 400, 138, 380, 'K', '「dict を使って。」', 'red') +
        k.row(good[0], 400, 20, 380, '!', '<b>[blocking]</b> <code>fee_yen()</code> は “eco” のとき None を返します。プランごとにテストを追加できますか？', 'red') +
        k.row(good[1], 400, 84, 380, '?', '<b>[suggestion]</b> プランごとに違うのは値だけです。dict のほうがシンプルでしょうか？どちらでも構いません。', 'amber') +
        k.row(good[2], 400, 148, 380, '·', '<b>[nit]</b> docstring に誤字があります：“recieve”。', 'gray') +
        k.row(good[3], 400, 196, 380, '★', '<b>[praise]</b> ガード節のおかげで <code>check()</code> がとても読みやすくなりました。', 'green') +
        k.I(P + 'lg', 20, 200, '<div class="tcleancode-chips"><span class="chip red">blocking：マージ前に修正</span><span class="chip amber">suggestion：作成者が決める</span>' +
          '<span class="chip">nit：任意</span><span class="chip green">praise：この調子で</span></div>', { w: 340 }) +
        k.title(auth[0], 400, 20, 380, '作成者の側') +
        k.row(auth[1], 400, 44, 380, '1', '説明を書く：<b>なぜ</b>、何を変えたか、どうテストしたか', 'blue') +
        k.row(auth[2], 400, 96, 380, '2', '他の人に頼む前に<b>自分の差分をレビューする</b>', 'blue') +
        k.row(auth[3], 400, 148, 380, '3', 'リファクタリングと振る舞いの変更は<b>別々の PR</b> にする', 'blue') +
        k.row(auth[4], 400, 200, 380, '4', 'すべてのコメントに答える：「3f2a で修正」または<b>しない理由</b>を、言い訳せずに', 'blue') +
        k.I(P + 'ok', 20, 200, '<span class="chip green">承認 · suggestion 1 件と nit 1 件はアイコに任せる</span>', {}) +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'コーダーではなくコードをレビューし、理由と深刻度を明確にする'),
      steps: [
        { line: [0], say: 'アイコが PR #230「送料の抽出とガード節の追加」を出します。3 ファイルで <b>140 行の変更</b>です。ケンがレビューします。', run: function (a) {
          k.paint(a, pr);
        } },
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '大きさは重要です。このチームのデータでは、小さな PR には 100 行あたり <b>12.5 分</b>、巨大な PR には約 <b>1 分</b>しか使われません。大きな PR は流し読みされます。', run: function (a) {
          k.paint(a, pr.concat(chart(a)));
        } },
        { line: [15], say: '人を傷つける 3 つのコメント：人を評価し、理由なしに命令し、それぞれの点が<b>どれほど深刻か</b>を隠しています。', run: function (a) {
          k.paint(a, pr.concat(bad));
        } },
        { line: [15, 16, 17, 18, 19, 20], say: '同じ指摘を書き直すと：<b>コード</b>について話し、質問し、<b>理由</b>を示し、<b>深刻度</b>のラベルを付けます。', run: function (a) {
          k.paint(a, pr.concat(good));
        } },
        { line: [10, 11, 12, 13], say: 'ラベルがあればアイコは<b>優先順位</b>を付けられます。blocking はマージ前に必ず修正、suggestion は話し合いの余地あり、nit は任意です。', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'lg']));
          a.rm(good, 'glow'); a.add(good[0], 'glow');
        } },
        { line: [19], say: '良い点を<b>具体的に</b>伝えます。作成者が続けるべきことが分かり、厳しいコメントも受け止めやすくなります。', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'lg']));
          a.rm(good, 'glow'); a.add(good[3], 'glow');
        } },
        { line: [0], say: '作成者にもエチケットがあります。良い PR はレビュアーの仕事を短くします。', run: function (a) {
          k.paint(a, pr.concat(auth));
        } },
        { line: [0], say: '日本の多くのチームでは、率直な文字での批判はきつく読まれます。質問の形で口調を和らげつつ、<b>ラベル</b>は残しましょう。丁寧な blocking コメントが nit と誤解されないようにするためです。', run: function (a) {
          k.paint(a, pr.concat(good, [P + 'n']));
          a.rm(good, 'glow');
          k.say(a, P + 'n', 'blue', '「プランごとにテストを追加できますか？」のような柔らかい質問に <b>[blocking]</b> を付ければ、丁寧<b>かつ</b>明確です。ラベルがないと、作成者は任意だと受け取るかもしれません。');
        } },
        { line: [21, 22, 23], say: 'アイコは足りないテストを追加します。ケンは承認し、suggestion と nit は彼女の判断に任せます。', run: function (a) {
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
      level: 'pro', id: 'when-not', title: 'リファクタリングすべきでないとき', pillar: 'トレードオフ', file: 'hotspots.py',
      tag: 'リファクタリングの時間は限られています。<b>複雑</b>で<b>よく変わる</b>コードに使い、コードをそのままにしておく正当な理由を知っておきましょう。',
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
        k.I(P + 'q0', X(CH), 40, 'ホットスポット：ここをリファクタリング', { w: X(50) - X(CH), h: Y(CX) - 40, cls: 'tcleancode-pro-q tcleancode-pro-qr red' }) +
        k.I(P + 'q1', 60, 40, '複雑だが静か', { w: X(CH) - 60, h: Y(CX) - 40, cls: 'tcleancode-pro-q amber' }) +
        k.I(P + 'q2', X(CH), Y(CX), '忙しいが単純', { w: X(50) - X(CH), h: 340 - Y(CX), cls: 'tcleancode-pro-q tcleancode-pro-qr blue' }) +
        k.I(P + 'q3', 60, Y(CX), '静かで単純', { w: X(CH) - 60, h: 340 - Y(CX), cls: 'tcleancode-pro-q gray' }) +
        k.I(P + 'vx', X(CH), 40, '', { w: 1, h: 300, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'vy', 60, Y(CX), '', { w: 370, h: 1, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'ax', 60, 340, '', { w: 372, h: 2, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'ay', 59, 36, '', { w: 2, h: 306, cls: 'tcleancode-pro-ax' }) +
        k.I(P + 'lx', 60, 348, '変更頻度：6 か月のコミット数 →', { cls: 'tcleancode-pro-axl' }) +
        k.I(P + 'ly', 20, 16, '↑ 複雑度', { cls: 'tcleancode-pro-axl' }) +
        F.code.map(function (f, i) {
          var left = f[3] === 1;
          return k.I(pIds[i], left ? X(f[1]) - 123 : X(f[1]) - 7, Y(f[2]) - 7, '<i></i>' + f[0],
            { w: left ? 130 : undefined, cls: 'tcleancode-pro-pt' + (left ? ' tcleancode-pro-left' : '') + ' gray' });
        }).join('') +
        k.title(list[0], 460, 20, 320, '待つべき正当な理由') +
        k.row(list[1], 460, 44, 320, '1', '動いていて<b>めったに触られない</b>（legacy_fax.py：6 か月で変更 1 回）', 'amber') +
        k.row(list[2], 460, 104, 320, '2', 'もうすぐ<b>置き換えられる、または削除される</b>（menu_import.py）', 'amber') +
        k.row(list[3], 460, 164, 320, '3', '<b>リリースフリーズ</b>：年末の注文ピーク', 'amber') +
        k.row(list[4], 460, 214, 320, '4', '<b>テストがなく</b>、追加する時間もない：先にテストを書くか、待つ', 'amber') +
        k.title(plan[0], 460, 20, 320, 'ミラのスプリント計画') +
        k.row(plan[1], 460, 44, 320, '1', '<b>billing.py</b> · スコア 1,824：このスプリントで', 'red') +
        k.row(plan[2], 460, 92, 320, '2', '<b>labels.py</b> · スコア 572：ラベルの再設計が始まるときに', 'blue') +
        k.row(plan[3], 460, 140, 320, '3', 'その他：ボーイスカウト的な小さな修正だけ', 'gray') +
        k.note(P + 'n', 460, 250, 320) +
        k.moral(P + 'moral', '変更が起きる場所をリファクタリングし、静かに動いているコードはそのままに'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'ミラにはリファクタリングに使えるスプリントが 1 つあり、「手を入れるべき」ファイルが 6 つあります。それぞれを<b>変更頻度</b>（どれだけよく変わるか）と<b>複雑度</b>で図にします。', run: function (a) {
          k.paint(a, axes.concat(points(a, 'none')));
        } },
        { line: [11, 12, 14], say: '右上が<b>ホットスポット</b>です。billing.py はよく変わり、<b>しかも</b>複雑です（48 × 38 = 1,824）。そこに使った 1 時間は、次の変更で元が取れます。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0])));
          a.add(pIds[0], 'glow');
        } },
        { line: [7], say: 'legacy_fax.py は最も複雑なファイルですが、6 か月で<b>1 回</b>しか変わっておらず、動いています。リファクタリングしても得るものは少なく、壊すリスクがあります。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [5]), [list[0], list[1]]));
          a.rm(pIds[0], 'glow');
        } },
        { line: [5, 9], say: 'menu_import.py は次の四半期に仕入れ先の新しい API に<b>置き換えられます</b>。消す予定のコードを磨いてはいけません。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [3, 5]), [list[0], list[1], list[2]]));
          a.rm(pIds[0], 'glow');
        } },
        { line: [0], say: '待つ理由はあと 2 つ：年末のピーク前の<b>リリースフリーズ</b>と、<b>テストがなく</b>追加する時間もないコードです。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), list));
          a.rm(pIds[0], 'glow');
        } },
        { line: [2], say: 'billing.py を一から<b>書き直したく</b>なりましたか？書き直しでは、古いコードが持つ変わったルールをすべて再発見しなければならず、その間も古いコードは変わり続けます。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0]), [P + 'n']));
          a.add(pIds[0], 'glow');
          k.say(a, P + 'n', 'amber', 'その場でのリファクタリングを選ぶか、安定したインターフェースの裏で<b>少しずつ</b>置き換え（「ストラングラーフィグ」パターン）、新旧を並べて動かしましょう。');
        } },
        { line: [0], say: 'ほとんどのリファクタリングは別プロジェクトにすべきではありません。ファイルを見つけたときより少し<b>きれいに</b>して離れ、それを必要とする機能の<b>直前に</b>リファクタリングします。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), [P + 'n']));
          a.rm(pIds[0], 'glow');
          k.say(a, P + 'n', 'blue', 'ケント・ベックの助言を短く言えば：まず変更を簡単にする（そこは難しいかもしれない）、それから簡単な変更をする。');
        } },
        { line: [14, 15, 16, 17, 18], say: 'ミラの計画：スプリントは <b>billing.py</b> に使い、labels.py はラベルの再設計まで待ち、残りは小さなボーイスカウト的修正だけにします。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, [0, 1]), plan));
          a.add(pIds[0], 'glow');
        } },
        { line: [18], say: 'リファクタリングは投資です。<b>次の変更</b>が来る場所に置きましょう。', run: function (a) {
          k.paint(a, axes.concat(quads, points(a, 'all'), plan, [P + 'moral']));
          a.rm(pIds[0], 'glow');
        } }
      ].map(function (st) { st.wait = 3700; return st; })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legacy-module': {
      facts: [['まず特性テスト', '何かを変える前に、実際の入力に対する今の出力を記録する'],
        ['手の順番', '通常は：テスト → 名前変更 → 定数 → 抽出 → 重複の削除 → グローバル変数の削除 → I/O の分離'],
        ['レビューしやすいコミット', '各コミットは数分で読める小ささで、テストはグリーン'],
        ['記録した入力', '過去の実際の注文（個人データは除去）を使うと、現実的な固定ケースになる']],
      pitfalls: ['テストがないうちに、最も難しい部分（グローバル変数）から始める。',
        '40 ファイルにわたる名前変更とロジックの変更を同じコミットに混ぜる。',
        '個人情報を取り除かずに、実際の顧客データをテストで使う。'],
      uses: ['新機能や新しい規制に向けて、古い請求・給与・在庫のコードを準備する。',
        'オンボーディング：新人がレビューを受けながら、モジュールの固定と名前変更を通して学ぶ。'],
      interview: [{ q: 'テストのない 200 行の関数を引き継ぎました。最初に何をしますか？', a: '現実的な入力を使った特性テストで振る舞いを固定し、次の機能を簡単にするといった目標に向けて、小さくグリーンでレビュー可能なステップでリファクタリングします。' },
        { q: 'その時間をマネージャーにどう説明しますか？', a: '具体的な今後の変更に結び付けます。整理によってその機能が速く安全になり、小さなコミットはそれぞれ単独でも価値を生みます。' }]
    },
    'refactor-incident': {
      facts: [['切り捨てと丸め', '<code>int(174.8)</code> は 174、<code>round(174.8)</code> は 175'],
        ['Python の <code>round()</code>', 'ちょうど半分を偶数に丸める：<code>round(2.5) == 2</code>、<code>round(3.5) == 4</code>'],
        ['<code>Decimal</code>', '<code>ROUND_DOWN</code> や <code>ROUND_HALF_UP</code> など、丸め方を明示した正確な 10 進数の計算'],
        ['非難しないポストモーテム', '責める人を探すのではなく、システムの原因と対策を探すインシデントの振り返り'],
        ['シャドー比較', '切り替える前に、同じ実際の入力で新旧のコードを動かし、出力を比べる']],
      pitfalls: ['観察できる出力が 1 円でも変わる変更を「リファクタリング」と呼ぶ。',
        '誤った請求書が出続けているのに、ロールバックより先に本番でデバッグする。',
        '浮動小数点のお金：2 進の浮動小数点数は、ほとんどの 10 進の小数を正確に表せない。'],
      uses: ['請求・給与・税のコード：丸めのルールを一つ文書にし、境界でテストする。',
        'リリースの安全性：リスクのある内部変更にはフィーチャーフラグとシャドー実行。'],
      interview: [{ q: 'リファクタリングはすべてのテストに合格したのに、本番で結果が変わりました。何が足りなかったのですか？', a: '新旧の振る舞いが食い違う境界値のテストです。境界値テストやプロパティテストを追加し、リリース前に過去の実データで新旧を比べます。' },
        { q: 'Python でお金はどう表すべきですか？', a: '最小単位（円）の整数か <code>Decimal</code> で、明示的に文書化した丸めのルールとともに表します。2 進の浮動小数点数では表しません。' }]
    },
    'code-review': {
      facts: [['小さな PR', '変更行が少ないほど 1 行あたり丁寧に見てもらえ、早くマージされる'],
        ['深刻度ラベル', 'blocking / suggestion / nit のような接頭辞で優先度をはっきりさせる'],
        ['Conventional Comments', 'ラベル付きレビューコメント（praise、suggestion、issue、nitpick…）の公開された規約'],
        ['セルフレビュー', '先に自分の差分を読めば、他の人が時間を使う前に誤字やデバッグ用コードが見つかる']],
      pitfalls: ['コードではなく人についてのコメント（「あなたはいつも…」）。',
        'ちゃんと読むのは無理だと感じて、巨大な PR を流し読みだけで承認する。',
        '自動フォーマッタやリンターが決めるべきスタイルを、レビューで議論する。'],
      uses: ['ほとんどのチームでは、main へのすべてのマージがレビューを通る。',
        'レビューは知識を広める：どの変更も少なくとも 2 人が理解している。'],
      interview: [{ q: 'レビューで批判的なフィードバックをどう伝えますか？', a: 'コードについてコメントし、理由を説明し、代案を示すか質問し、深刻度のラベルを付けて、マージ前に何を変えるべきかを作成者に分かるようにします。' },
        { q: '自分の PR をレビューしやすくするには？', a: '小さく焦点を絞り、リファクタリングと振る舞いの変更を分け、テスト方法を含めた明確な説明を書き、まず自分の差分をレビューします。' }]
    },
    'when-not': {
      facts: [['ホットスポット', '複雑で、しかもよく変わるコード。変更頻度 × 複雑度で順位付けする'],
        ['変更頻度（チャーン）', 'ファイルがどれだけよく変わるか。例えば <code>git log --name-only</code> でファイルごとのコミット数を数える'],
        ['ボーイスカウトのルール', 'コードを見つけたときより少しきれいにして離れる'],
        ['準備のためのリファクタリング', '機能の直前にリファクタリングして、その機能を簡単に追加できるようにする'],
        ['ストラングラーフィグ', '一気に書き直すのではなく、安定したインターフェースの裏で古いシステムを少しずつ置き換える']],
      pitfalls: ['最も変わるファイルではなく、最も醜いファイルをリファクタリングする。',
        '古いシステムが変わり続ける中で、何か月も続く一気の書き直し。',
        'フリーズ中やインシデント中にリファクタリングし、安定性が最も大事なときにリスクを増やす。'],
      uses: ['バージョン管理のデータを使って技術的負債の作業を計画する。',
        '散らかったコードの一部をあえてそのままにする理由を、マネージャーに説明する。'],
      interview: [{ q: '何をリファクタリングするか、どう選びますか？', a: 'ホットスポットを探します。よく変わり、複雑なコード、特に今後の機能が入る場所です。安定してめったに触られないコードは、何かを妨げていない限りそのままにします。' },
        { q: 'リファクタリングより書き直しが良いのはいつですか？', a: 'まれです。プラットフォームが本当に古くなったときや、コードが小さくよく理解されているときです。その場合でも、新旧を並べて少しずつ置き換えればリスクが下がります。' }]
    }
  });
})();
