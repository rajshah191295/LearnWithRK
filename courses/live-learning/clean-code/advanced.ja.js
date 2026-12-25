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
    var C = [['4ケースを固定', 'test'], ['名前を変更', 'ref'], ['送料を抽出', 'ref'], ['税と割引を一度に抽出', 'fail'],
      ['割引を抽出', 'ref'], ['税を抽出', 'ref'], ['特急料金 ¥500', 'feat']];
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
      level: 'adv', id: 'safe-refactoring', title: 'テストに守られた安全なリファクタリング', pillar: '安全性', file: 'pin_tests.py',
      tag: 'リファクタリングはコードの<b>構造</b>を変えるもので、動作は決して変えません。今日の動作をテストで固定し、緑のままの<b>小さな一歩</b>で進みます。',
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
        k.card(P + 'c', 20, 20, 420, 'billing.py · レガシー', 4, 'blue') +
        k.title(P + 'tt', 460, 20, 320, '特性テスト：現在の答え') +
        k.row(tIds[0], 460, 44, 320, '1', '唐揚げ 2 + 鮭 1、配達 → <b>¥2,654</b>', 'blue') +
        k.row(tIds[1], 460, 84, 320, '2', '唐揚げ 2 + 鮭 1、店頭受取 → <b>¥2,354</b>', 'blue') +
        k.row(tIds[2], 460, 124, 320, '3', 'デラックス 3 箱、配達 → <b>¥3,888</b>', 'blue') +
        k.row(tIds[3], 460, 164, 320, '4', '空の注文、配達 → <b>¥300</b>', 'blue') +
        k.I(P + 'ok', 460, 212, '<span class="chip green">テスト：4 件中 4 件成功</span>', {}) +
        k.I(P + 'bad', 460, 212, '<span class="chip red">テスト：4 件中 3 件成功</span>', {}) +
        k.I(P + 'bar', 40, 291, '', { w: 720, h: 3, cls: 'tcleancode-adv-bar hidden' }) +
        C.map(function (c, i) {
          return k.I(cIds[i], 20 + i * 108, 282, '<b class="tcleancode-adv-dot"></b>' + c[0], { w: 100, cls: 'tcleancode-adv-cm hidden' });
        }).join('') +
        k.note(P + 'n', 20, 150, 420) +
        k.moral(P + 'moral', '動作を固定し、小さく進み、緑を保つ'),
      steps: [
        { line: [3, 4, 5, 6], say: '新機能の前に、アイコは <b>invoice_total</b> を整理しなければなりません。リファクタリングとは、<b>返す値を変えずに</b>構造を変えることです。どうやってそれを確かめるのでしょうか？', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.legacy, {});
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: 'まず<b>特性テスト</b>を書きます。今のままコードを動かし、その答えを記録します。あるべき姿ではなく、実際に<b>何をしているか</b>を表すテストです。', run: function (a) {
          k.paint(a, [P + 'c'].concat(T));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, false);
        }, wait: 3600 },
        { line: [13], say: '一つの答えがおかしく見えます。空の注文に ¥300 かかるのです。<b>それでも固定します。</b>リファクタリングで動作をこっそり「直して」はいけません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(T));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('hot', [2]));
          tests(a, true);
          k.say(a, P + 'n', 'amber', 'テックリードのミラに、別の質問として書き残します。バグなら、それ専用の変更とテストで直します。');
        }, wait: 3800 },
        { line: [16, 17, 18, 19, 20], say: 'ここからは<b>小さな一歩</b>です。名前を変え、テストを走らせ、コミットします。緑の点はどれも、安全に戻れる場所です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 2, '')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
        }, wait: 3400 },
        { line: [5], say: '次に、送料を独自の関数に抽出します。テストは緑のまま。コミットします。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 3, '')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('good', [2]));
          tests(a, true);
        }, wait: 3200 },
        { line: [6], say: '税と割引を一度に変える大きな一歩で、テストが<b>赤</b>になりました。大きな変更をデバッグしてはいけません。最後の緑のコミットまで<b>元に戻し</b>ます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(false)].concat(T, commits(a, 4, '')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [3]));
          tests(a, true);
          a.flash(cIds[3], 'shake');
        }, wait: 3600 },
        { line: [6], say: '同じ範囲を<b>小さな二歩</b>でやり直します。どちらも緑です。小さく進めば失敗は安く済み、どの一手が原因かすぐに分かります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', light(true)].concat(T, commits(a, 6, 'rev')));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('good', [2, 3]));
          tests(a, true);
        }, wait: 3600 },
        { line: [10, 11, 12, 13], say: '<b>二つの帽子</b>をかぶり分けます。コミットはリファクタリング（テストは不変）か、動作の変更（テストも変わる）のどちらかです。同時に両方はしません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', P + 'n'].concat(T, commits(a, 7, 'hats')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
          k.say(a, P + 'n', 'blue', '<b>青</b>：リファクタリングのコミット。テストは同じで緑のまま。<b>紫</b>：新しい ¥500 の特急料金。専用の新しいテスト付きです。');
        }, wait: 3800 },
        { line: [22, 23], say: 'ループは<b>速く</b>保ちます。固定した 4 ケースは一瞬で終わります。10 分かかるテストは、小さな一歩ごとには実行されません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'bar', P + 'n', light(true)].concat(T, commits(a, 7, 'hats')));
          TC.lines(a, P + 'c', V.code.legacy, {});
          tests(a, true);
          k.say(a, P + 'n', 'green', '機械的な操作（名前変更、抽出）はエディタに任せましょう。自動リファクタリングは手で打つより間違いが少ないです。');
        }, wait: 3600 },
        { line: [23], say: '7 つのコミットはどれも小さく、捨てた 1 つを除いてすべて緑です。', run: function (a) {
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
      level: 'adv', id: 'polymorphism', title: '条件分岐をポリモーフィズムに置き換える', pillar: '設計', file: 'plans.py',
      tag: '同じ<b>型による if/elif の連鎖</b>が多くの関数に現れたら、型ごとに同じメソッドを持つクラスを作ります。型の追加は<b>一か所</b>で済むようになります。',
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
        k.meter(P + 'm', 470, 214, 310, 'プランを追加するときに直す場所', 'red') +
        k.note(P + 'n', 20, 292, 760) +
        k.moral(P + 'moral', '型によって変わるものは、その型の中に置く'),
      steps: [
        { line: [1, 2, 3, 4, 5], say: 'ほしべんとうには 3 つの配達プランがあります。プランに依存する関数は、それぞれ <code>order.plan</code> の<b>if/elif の連鎖</b>を持っています。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2, 3, 6, 7, 8]));
        }, wait: 3400 },
        { line: [0], say: 'プラン × 振る舞いの表を思い浮かべてください。ここでは<b>関数が列を持つ</b>ので、一つのプランの意味がすべての関数に散らばっています。', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 3, 'col', '')));
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3600 },
        { line: [19], say: 'マーケティングが自転車配達の <b>Eco</b> プランを追加します。<b>3 つ</b>の関数を直す必要があり、しかもそれぞれ別のファイルにあります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm'].concat(matrix(a, 4, 'col', 'red')));
          TC.lines(a, P + 'c', V.code.before, {});
          edits(a, 0);
        }, wait: 3600 },
        { line: [19], say: '連鎖を一つ直し忘れても Python は何も言いません。<code>eta_minutes</code> は最後まで抜けて、黙って <b>None</b> を返します。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm', P + 'n'].concat(matrix(a, 4, 'col', 'none')));
          TC.lines(a, P + 'c', V.code.eco, TC.mk('good', [4], 'bad', [10]), [4, 10]);
          edits(a, 0);
          k.say(a, P + 'n', 'red', 'お客様アプリには「None 分で到着」と表示されます。エラーもテスト失敗もなく、ただ画面が間違っています。');
        }, wait: 3800 },
        { line: [1, 7, 8, 9, 11, 12, 13, 15, 16, 17], say: '<b>条件分岐をポリモーフィズムに置き換え</b>ます。プランごとに 1 クラス、すべて同じメソッドを持ちます。今度は<b>クラスが行を持ちます</b>。', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 3, 'row', '')));
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 3, 6], 'cool', [10, 11]), [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11]);
        }, wait: 3600 },
        { line: [19, 20, 21, 23, 24], say: 'Eco の追加は、一か所に<b>新しいクラスを 1 つ</b>書くだけになりました。呼び出し側は <code>plan.fee_yen()</code> と聞くだけで、どのプランかを確かめません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'm'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.afterEco, TC.mk('good', [9, 10, 11]), [9, 10, 11]);
          edits(a, 1);
        }, wait: 3600 },
        { line: [29, 30, 31], say: 'プランの違いが<b>値</b>だけなら、クラスより dict のほうが簡単です。<b>振る舞い</b>が違うときにクラスを使います。', run: function (a) {
          k.paint(a, [P + 'c'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.dict, TC.mk('good', [0, 1, 2, 3, 4, 5]), [0, 1, 2, 3, 4, 5, 7, 8]);
        }, wait: 3600 },
        { line: [26, 27], say: '増えることのない 2 つのケースなら？ 普通の <b>if</b> で十分です。ポリモーフィズムが効くのは、同じ型チェックが多くの場所で繰り返されるときです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(matrix(a, 4, 'row', 'green')));
          TC.lines(a, P + 'c', V.code.afterEco, {});
          k.say(a, P + 'n', 'blue', '逆のトレードオフにも注意しましょう。<b>型</b>（行）より<b>振る舞い</b>（列）を頻繁に追加するなら、関数と連鎖の形のほうが楽な場合があります。');
        }, wait: 3800 },
        { line: [26, 27], say: '4 つのプランに 1 クラスずつ。直し忘れる連鎖はもうありません。', run: function (a) {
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
      level: 'adv', id: 'io-logic', title: 'I/O とロジックを分ける', pillar: 'アーキテクチャ', file: 'statements.py',
      tag: '判断はプレーンなデータを受け取って返す<b>純粋なコア</b>に置き、ファイル・ネットワーク・時計はその周りの薄い<b>シェル</b>に押し出します。コアのテストは簡単になります。',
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
        k.I(P + 'sh', 470, 20, '<span class="region-l">シェル · I/O</span>', { w: 310, h: 250, cls: 'region tcleancode-adv-shell hidden' }) +
        k.I(P + 'rd', 490, 48, '<span class="chip amber" id="' + P + 'rdt"></span>', { cls: 'tcleancode-adv-io hidden' }) +
        k.I(P + 'co', 500, 96, '<div class="hd" id="' + P + 'coh"></div>純粋なロジック<div class="tcleancode-chips"><span class="chip blue" id="' + P + 'c1"></span>' +
          '<span class="chip blue" id="' + P + 'c2"></span></div>', { w: 250, cls: 'card green tcleancode-adv-core hidden' }) +
        k.I(P + 'sm', 490, 226, '<span class="chip red" id="' + P + 'smt"></span>', { cls: 'tcleancode-adv-io hidden' }) +
        k.meter(P + 'm0', 470, 284, 150, 'テスト数', 'red') +
        k.meter(P + 'm1', 630, 284, 150, '実行秒数', 'red') +
        k.row(P + 't0', 20, 262, 430, '✓', '<code>totals_by_customer(rows)</code> の結果は <code>{"Ito": 2180}</code>', 'green') +
        k.row(P + 't1', 20, 300, 430, '✓', '<code>statement_text("Ito", 2180)</code> の結果は 21 ポイント', 'green') +
        k.note(P + 'n', 20, 346, 760) +
        k.moral(P + 'moral', '判断は純粋に保ち、I/O は端に押し出す'),
      steps: [
        { line: [0], say: 'ほしべんとうは毎月、すべてのお客様に明細をメールします。この関数は<b>ファイルを読み、計算し、メールを送る</b>ことを全部まとめて行っています。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3400 },
        { line: [0], say: '色分けしましょう。<b>ファイル</b>、<b>ロジック</b>、<b>ネットワーク</b>。いちばん大事な計算が、両側から I/O に包まれています。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2], 'cool', [3, 4, 5, 6, 8, 9], 'bad', [7, 10]));
        }, wait: 3400 },
        { line: [0], say: 'ポイントのルール一つをテストするのに、<b>ディスク上の CSV とメールサーバー</b>が必要です。だからチームには遅いテストが 3 つだけで、端数処理のテストはありません。', run: function (a) {
          k.paint(a, [P + 'c'].concat(M));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2], 'cool', [3, 4, 5, 6, 8, 9], 'bad', [7, 10]));
          meters(a, 0);
        }, wait: 3600 },
        { line: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13], say: '分割します。<b>関数型のコア</b>はプレーンなデータを受け取り、プレーンなデータを返します。ファイルも、ネットワークも、時計もありません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'co'].concat(M));
          TC.lines(a, P + 'c', V.code.core, TC.mk('cool', [0, 1, 2, 3, 4, 5, 7, 8, 9]), [0, 7]);
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          meters(a, 0);
        }, wait: 3600 },
        { line: [15, 16, 17, 18, 19], say: 'その周りの薄い<b>命令型のシェル</b>がファイルを読み、コアを呼び、メールを送ります。間違えるようなロジックはほとんどありません。', run: function (a) {
          k.paint(a, [P + 'c'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.shell, TC.mk('hot', [1], 'bad', [3], 'cool', [2]), [0, 1, 2, 3]);
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          a.send(P + 'rd', P + 'co', 'rows');
          a.later(800, function () { a.send(P + 'co', P + 'sm', 'text', 'ok'); });
          meters(a, 0);
        }, wait: 3600 },
        { line: [21, 22, 23, 24], say: 'これでコアはプレーンな値でテストできます。3 つのテストに 7.5 秒かかっていたのが、<b>12 のテストで 0.04 秒</b>です。', run: function (a) {
          k.paint(a, [P + 'c', P + 't0', P + 't1'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.core, {});
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
        }, wait: 3600 },
        { line: [16, 26, 27, 28], say: 'シェルは I/O を<b>引数で受け取る</b>ので、シェルさえ偽のファイルと偽のメーラーで動かせます。これが依存性の注入で、次のレッスンのテーマです。', run: function (a) {
          k.paint(a, [P + 'c'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.shell, TC.mk('good', [0]));
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
        }, wait: 3600 },
        { line: [3, 15], say: 'I/O は<b>端</b>へ。早く読み、真ん中で判断し、遅く書きます。同じ形は Web ハンドラ、バッチ処理、サーバーレス関数にも使えます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(onion, M));
          TC.lines(a, P + 'c', V.code.core, {});
          a.text(P + 'coh', V.code.hd[0]); a.text(P + 'c1', V.code.f1[0]); a.text(P + 'c2', V.code.f1[1]);
          a.text(P + 'rdt', V.code.f1[2]); a.text(P + 'smt', V.code.f1[3]);
          meters(a, 1);
          k.say(a, P + 'n', 'blue', 'うまくいったかどうかの目安：コアが <code>open</code>、<code>requests</code>、<code>smtplib</code>、<code>datetime.now</code> を一切使わないこと。');
        }, wait: 3800 },
        { line: [28], say: '計算はミリ秒でテストされ、I/O は退屈な数行だけになりました。', run: function (a) {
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
      level: 'adv', id: 'di-seams', title: '依存性の注入とレガシーコードのシーム', pillar: 'テスト容易性', file: 'checkout.py',
      tag: '自分で時計や決済クライアントを<b>作る</b>コードはテストできません。<b>依存を外から渡し</b>ましょう。レガシーコードでは、まず振る舞いを差し替えられる<b>シーム</b>を探します。',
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
        box(P + 'fclk', 470, 270, 140, 3, 'テスト用に固定', 'green') +
        box(P + 'fpay', 640, 270, 140, 4, 'records only', 'green') +
        k.title(P + 'ts', 470, 20, 310, 'シーム：その行を編集せずに振る舞いを変える') +
        k.row(P + 's0', 470, 56, 310, '1', '<b>デフォルト付きの引数</b>：<code>send=send_to_bank</code>', 'blue') +
        k.row(P + 's1', 470, 112, 310, '2', '外部を呼ぶメソッドを<b>サブクラスでオーバーライド</b>する', 'blue') +
        k.row(P + 's2', 470, 168, 310, '3', 'テストでモジュールの関数を<b>パッチ</b>する（<code>unittest.mock.patch</code>）', 'blue') +
        k.note(P + 'n', 20, 250, 430) +
        k.moral(P + 'moral', '依存は外から渡す。レガシーコードでは、まずシームを探す'),
      steps: [
        { line: [3], say: 'Checkout は必要なものを自分で<b>作って</b>います。メソッドの中で本物の時計を読み、本物の決済クライアントを生成します。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [2, 6]));
        }, wait: 3400 },
        { line: [7, 8], say: 'そのため、どのテストも<b>時刻</b>に左右され、<b>本物のカード</b>に課金します。ランチ混雑料金のテストは 11:00 から 14:00 の間しか通りません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'w0', P + 'w1'].concat(real));
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [2, 6]));
          names(a);
        }, wait: 3800 },
        { line: [4, 5, 8, 11], say: '<b>依存性の注入</b>：時計と決済クライアントを外から渡します。Checkout はそれらを使いますが、もう自分では選びません。', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 5, 8]), [1, 2, 5, 8]);
          names(a);
        }, wait: 3600 },
        { line: [13, 14, 15, 16, 17, 18, 20, 21, 22, 23], say: 'テストでは記録するだけの <b>FakePay</b> と、12:00 に固定した時計を渡します。毎回同じ結果、<b>¥2,280</b>（2,180 に混雑料金 ¥100 を足した額）になります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck', P + 'fclk', P + 'fpay', P + 'w2', P + 'w3']);
          TC.lines(a, P + 'c', V.code.test, TC.mk('good', [3]));
          names(a);
        }, wait: 3800 },
        { line: [4], say: '本番では本物を渡します。<code>clock=datetime.now</code> のような<b>デフォルト値</b>で、普段の呼び出しは短いままです。Python ではフレームワークは不要です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'ck', P + 'clk', P + 'pay']);
          TC.lines(a, P + 'c', V.code.prod, {});
          names(a);
        }, wait: 3600 },
        { line: [26, 27], say: 'ケンの <b>nightly_report</b> はレガシーコードです。テストがなく、銀行を直接呼んでいます。作り直すのは大仕事です。<b>今日</b>テストするにはどうすればよいでしょう？', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [2]));
        }, wait: 3600 },
        { line: [25], say: '<b>シーム</b>を探します。<b>その場所を編集せずに</b>コードの動きを変えられる場所のことです。Michael Feathers はいくつかの種類を挙げています。', run: function (a) {
          k.paint(a, [P + 'c'].concat(seams));
          TC.lines(a, P + 'c', V.code.legacy, TC.mk('bad', [2]));
        }, wait: 3600 },
        { line: [29, 30, 31, 32, 34, 35], say: 'いちばん小さなシームは、デフォルト付きの引数です。既存の呼び出し側は変わらず、テストは <code>sent.append</code> を渡して <b>2,180</b> を確かめます。', run: function (a) {
          k.paint(a, [P + 'c'].concat(seams));
          TC.lines(a, P + 'c', V.code.seam, TC.mk('good', [0, 2], 'cool', [7, 8]), [0, 2, 5, 6, 7, 8]);
          a.add(P + 's0', 'glow');
          a.rm(P + 's1 ' + P + 's2', 'glow');
        }, wait: 3800 },
        { line: [29], say: 'シームは<b>最初の一歩</b>であって、ゴールではありません。テストがそろったら、きれいな注入へとリファクタリングします。シームは依存の置き場所を示してくれます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(seams));
          TC.lines(a, P + 'c', V.code.seam, {});
          a.rm(P + 's0 ' + P + 's1 ' + P + 's2', 'glow');
          k.say(a, P + 'n', 'amber', '<code>mock.patch</code> を使えばコードに一切触れずに済みますが、テストが import パスに依存します。追加できるなら本物のシームを選びましょう。');
        }, wait: 3800 },
        { line: [35], say: 'Checkout は設計によってテスト可能に、nightly_report はシームによってテスト可能になりました。どちらも銀行なしで動きます。', run: function (a) {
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
      facts: [['リファクタリング', '外から見える振る舞いを保ったまま、コードの内部構造を変えること'],
        ['特性テスト', '既存のコードが今何をしているかを、正しくても間違っていても記録するテスト'],
        ['二つの帽子', '一つの手順では、リファクタリングか振る舞いの追加のどちらか一方だけを行う'],
        ['小さな一歩', '各ステップを小さくし、テストしてコミットするので、失敗の原因は一手に絞られる'],
        ['デバッグせずに戻す', 'ステップが赤になり原因がすぐ分からないなら、元に戻してより小さく進む']],
      pitfalls: ['リファクタリング中に妙な振る舞いを「直す」こと。利用者が頼っているかもしれず、変更がリファクタリングのコミットに埋もれます。',
        '触る部分にテストがないままリファクタリングすること。',
        '長く生きるリファクタリング用ブランチ。main から離れていき、つらいマージで終わります。'],
      uses: ['機能追加の前に：まずリファクタリングし（準備のためのリファクタリング）、機能は別のコミットで追加する。',
        'レガシーの救出：最もよく使われる経路を特性テストで固定してから改善する。'],
      interview: [{ q: 'テストのないコードをどうリファクタリングしますか？', a: '変更する経路について、現在の振る舞いを捉える特性テストを追加します。その後、小さな手順でリファクタリングし、毎回テストを実行します。' },
        { q: 'リファクタリングの一手でテストが壊れたらどうしますか？', a: '大きな変更をデバッグするのではなく、最後の緑の状態に戻して、より小さな手順でやり直します。' }]
    },
    'polymorphism': {
      facts: [['ポリモーフィズム', '異なるクラスが、同じメソッド呼び出しにそれぞれのやり方で応えること'],
        ['条件分岐をポリモーフィズムに置き換える', '多くの場所で繰り返される型による分岐を、型ごとのクラスに変える'],
        ['ディスパッチテーブル', 'キーから値や関数への dict。データや一つの振る舞いだけが違う場合はこちらが簡単'],
        ['開放閉鎖の原則', '既存の分岐を編集するのではなく、コード（クラス）を追加して新しい振る舞いを加える']],
      pitfalls: ['増えることのない 2 つのケースのためにクラス階層を作ること。',
        '型チェックを 1 か所残してしまい、古い連鎖と新しいクラスの結果が食い違うこと。',
        '値を持つだけのクラス。dict やデータ付きの Enum のほうが分かりやすいです。'],
      uses: ['配達プラン、決済方法、地域ごとの税ルール、エクスポート形式。',
        'Python の <code>functools.singledispatch</code> は、最初の引数の型で関数を選びます。'],
      interview: [{ q: '条件分岐をポリモーフィズムに置き換える価値があるのはいつですか？', a: '同じ型による分岐が複数の場所にあり、時間とともに新しい型が追加されるときです。各型が振る舞いをまとめて持ち、新しい型の追加は一か所で済みます。' },
        { q: 'Python でのもっと簡単な代わりは何ですか？', a: '型の違いがデータか小さな振る舞い一つだけなら、各キーを値や関数に対応させる dict です。' }]
    },
    'io-logic': {
      facts: [['関数型のコア', '純粋関数：出力は入力だけで決まり、副作用がない'],
        ['命令型のシェル', '読み込み、コアの呼び出し、書き込みを行う薄い外側のコード'],
        ['副作用', '値を返す以外のすべて：ファイル、ネットワーク、データベース、出力、時計'],
        ['ヘキサゴナルアーキテクチャ', '関連する考え方：ビジネスロジックを中心に置き、I/O 用のアダプターを端に置く']],
      pitfalls: ['開いたファイルハンドルや DB セッションをコアに渡し、I/O を持ち込んでしまうこと。',
        '<code>datetime.now()</code> を呼ぶ「コア」。時刻は入力なので、引数で渡します。',
        'I/O が仕事のすべてであるような単純なスクリプトを分けすぎること。'],
      uses: ['データベースなしでテストする請求・価格・レポートのルール。',
        'サーバーレスのハンドラ：イベントを解析し、純粋なロジックを呼び、結果を書き込む。'],
      interview: [{ q: 'なぜ I/O とロジックを分けるのですか？', a: '純粋なロジックはプレーンな値で速く簡単にテストでき、再利用もしやすいからです。I/O のシェルは薄くなり、遅い結合テストは少なくて済みます。' },
        { q: 'シェルには何を置きますか？', a: 'ファイルやリクエストの読み込み、データベースやネットワークの呼び出し、時計、ログ、結果の送信です。シェルはプレーンなデータでコアを呼びます。' }]
    },
    'di-seams': {
      facts: [['依存性の注入', 'コンポーネントが協力者（時計、クライアント、リポジトリ）を自分で作らず、外から受け取ること'],
        ['テストダブル', '本物の依存の代役：フェイク、スタブ、モック、スパイ'],
        ['シーム', 'その場所のコードを編集せずに振る舞いを変えられる場所（Michael Feathers）'],
        ['レガシーコード', 'Feathers の意味では、テストのないコード']],
      pitfalls: ['純粋なヘルパーまで何でも注入し、コンストラクタを無意味に騒がしくすること。',
        '内部の呼び出しをすべて検証するモック。リファクタリングのたびにテストが壊れます。',
        'import 時に作られるグローバルなシングルトンやモジュールレベルのクライアント。扱いにくいシームです。'],
      uses: ['テストやサンドボックスで、決済・メール・SMS のクライアントをフェイクに差し替える。',
        '締め切り時刻、混雑料金、有効期限のテストで使う固定の時計。'],
      interview: [{ q: '<code>datetime.now()</code> を呼ぶコードをどうテストしますか？', a: '時計を外から渡し（<code>datetime.now</code> をデフォルトにした引数やコンストラクタ引数）、テストでは固定の時計を渡します。' },
        { q: 'レガシーコードにおけるシームとは何ですか？', a: 'そのコードを編集せずに振る舞いを差し替えられる点です。デフォルト付きの引数、オーバーライドできるメソッド、パッチできるモジュール関数などがあります。リファクタリングの前にテストを追加できるようになります。' }]
    }
  });
})();
