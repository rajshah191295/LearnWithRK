/* OOP track — REAL-WORLD lessons (level 'pro'): applied cases at fictional companies.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (Java, like the rest of the track).
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts,
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * Every CSS class and element id is prefixed dop-p- (styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dop-p-';
  /* 'a b c' -> 'dop-p-a dop-p-b dop-p-c' */
  var q = function (s) { return s.split(' ').map(function (x) { return P + x; }).join(' '); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (c) { return '$' + (c / 100).toFixed(2); };

  var S = [];

  /* ======================= 1. Refactoring a God Class ======================= */
  var GC_JOBS = [
    { name: '検証', cls: 'OrderValidator', t: 'blue' },
    { name: '価格計算', cls: 'PriceCalculator', t: 'amber' },
    { name: '保存', cls: 'OrderRepository', t: 'purple' },
    { name: '通知', cls: 'OrderNotifier', t: 'green' }
  ];
  /* [method, job index] */
  var GC_M = [
    ['checkItems()', 0], ['subtotal()', 1], ['saveOrder()', 2],
    ['sendEmail()', 3], ['checkStock()', 0], ['coupon()', 1],
    ['loadOrder()', 2], ['sendSms()', 3], ['checkAddress()', 0],
    ['addTax()', 1], ['shipping()', 1], ['buildReceipt()', 3]
  ];
  /* job index of each commit to OrderService.java last month */
  var GC_COMMITS = [1, 1, 3, 0, 1, 3, 2, 1, 0, 3];
  var GC_TESTS = 6;
  var GC_NM = GC_JOBS.map(function (j, k) { return GC_M.filter(function (m) { return m[1] === k; }).length; });
  var GC_NC = GC_JOBS.map(function (j, k) { return GC_COMMITS.filter(function (c) { return c === k; }).length; });
  var GC_TOTAL = GC_M.length + 1;   /* + place() */
  var GC_MAXM = Math.max.apply(null, GC_NM);
  var GC_MAXC = Math.max.apply(null, GC_NC);
  if (GC_NM.join() !== '3,4,2,3' || GC_NC.join() !== '2,4,1,3' || GC_TOTAL !== 13 ||
      GC_COMMITS.length !== 10 || GC_MAXM !== 4) throw new Error('op-refactor-god-class: data');
  var GC_OF = function (j) { return range(GC_M.length).filter(function (k) { return GC_M[k][1] === j; }); };
  var gcMid = function (k) { return 'gc-m' + k; };
  var gcCard = function (j) {
    return I(P + 'gc-c' + j, 410, 30 + j * 82,
      '<div class="hd">class ' + GC_JOBS[j].cls + ' <small class="' + P + 'sub hidden" id="' + P + 'gc-c' + j + 's">' +
        GC_NM[j] + ' メソッド · ' + GC_NC[j] + ' コミット</small></div>' +
      '<div class="' + P + 'chips">' + GC_OF(j).map(function (k) {
        return '<span class="chip ' + P + 'm ' + GC_JOBS[j].t + '">' + GC_M[k][0] + '</span>';
      }).join('') + '</div>', { w: 370, cls: 'card ' + GC_JOBS[j].t + ' hidden' });
  };
  var gcExtract = function (a, j) {
    var ids = GC_OF(j).map(function (k) { return P + gcMid(k); });
    a.send(ids[0], P + 'gc-c' + j, GC_JOBS[j].cls, 'ok');
    a.later(700, function () {
      a.add(ids, P + 'gone');
      a.show(P + 'gc-c' + j);
    });
  };
  var GC_WIRES = range(4).map(function (j) {
    var y = 30 + j * 82 + 36;
    return wire(P + 'gc-w' + j, 'M 352 78 C 384 78, 380 ' + y + ', 408 ' + y);
  }).join('');

  S.push({
    level: 'pro', id: 'op-refactor-god-class', title: 'ゴッドクラスのリファクタリング', pillar: 'リファクタリング', file: 'OrderService.java',
    tag: '何でもこなす 1 つのクラスは、すべてのチームの足を引っ張ります。テストで振る舞いを固定し、<b>仕事を 1 つずつ移します</b>。',
    code: [
      '// before: 4 jobs in 1 class, 13 methods',
      'class OrderService {',
      '    void place(Order o) { ... }',
      '    void checkStock(Order o) { ... }',
      '    long addTax(long cents) { ... }',
      '    void sendEmail(Order o) { ... }',
      '}',
      '// 1. pin today\'s behaviour with tests',
      '@Test void sampleOrderStaysSame() {...}',
      '// 2. extract one job at a time',
      'class PriceCalculator {',
      '    long total(Order o) { ... }',
      '}',
      'class OrderService {   // 3. coordinator',
      '    private final OrderValidator check;',
      '    private final PriceCalculator price;',
      '    private final OrderRepository repo;',
      '    private final OrderNotifier notify;',
      '    void place(Order o) {',
      '        check.validate(o);',
      '        o.setTotal(price.total(o));',
      '        repo.save(o);',
      '        notify.confirm(o);',
      '    }',
      '}'
    ].join('\n'),
    html: svg(GC_WIRES) +
      I(P + 'gc-svc', 20, 30,
        '<div class="hd">class OrderService <small class="' + P + 'sub" id="' + P + 'gc-n">' + GC_TOTAL + ' メソッド</small></div>' +
        '<div class="' + P + 'chips">' +
          '<span class="chip ' + P + 'm purple" id="' + P + 'gc-mp">place()</span>' +
          GC_M.map(function (m, k) { return '<span class="chip ' + P + 'm" id="' + P + gcMid(k) + '">' + m[0] + '</span>'; }).join('') +
        '</div>' +
        '<div class="' + P + 'legend hidden" id="' + P + 'gc-leg">' + GC_JOBS.map(function (j) {
          return '<span class="' + j.t + '"><i></i>' + j.name + '</span>';
        }).join('') + '</div>', { w: 332, cls: 'card gray hidden' }) +
      I(P + 'gc-cm', 20, 252,
        '<div class="hd">OrderService.java へのコミット · 先月</div>' +
        GC_JOBS.map(function (j, k) {
          return '<div class="' + P + 'brow ' + j.t + '"><span class="' + P + 'bl">' + j.name + '</span>' +
            '<span class="' + P + 'bar"><i id="' + P + 'gc-b' + k + '"></i></span><b>' + GC_NC[k] + '</b></div>';
        }).join('') +
        '<p class="' + P + 'note">' + GC_COMMITS.length + ' 件のコミット · ' + GC_JOBS.length + ' チーム、すべて 1 つのファイル</p>',
        { w: 332, cls: 'card red hidden' }) +
      GC_JOBS.map(function (j, k) { return gcCard(k); }).join('') +
      I(P + 'gc-t', 410, 362, '✓ <b>' + GC_TESTS + ' / ' + GC_TESTS + '</b> 件の固定テストが合格', { cls: 'chip green hidden' }) +
      I(P + 'gc-after', 20, 252,
        '<div class="hd">リファクタリング後</div>' +
        '<div class="field"><span>最大のクラス</span><b>' + GC_MAXM + ' メソッド、以前は ' + GC_TOTAL + '</b></div>' +
        '<div class="field"><span>クラスあたりのチーム数</span><b>1、以前は ' + GC_JOBS.length + '</b></div>' +
        '<div class="field"><span>価格変更で編集する場所</span><b>PriceCalculator のみ</b></div>',
        { w: 332, cls: 'card green hidden' }) +
      moral('gc-moral', 404, 'テストで振る舞いを固定し、仕事を 1 つずつ移す'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Kumo Market の <code>OrderService</code> は小さく始まりました。2 年後には <b>' + GC_TOTAL + ' メソッド</b>になり、すべてのチームが編集しています。', run: function (a) {
        a.show(q('gc-svc'));
      }, wait: 2600 },
      { line: [0], say: 'メソッドを担当する仕事ごとにまとめます：検証、価格計算、保存、通知。<b>仕事が 4 つ</b>ということは、1 つのクラスに 4 つの異なる変更理由があるということです。', run: function (a) {
        a.show(q('gc-leg'));
        GC_M.forEach(function (m, k) { tone(a, P + gcMid(k), GC_JOBS[m[1]].t); });
      }, wait: 3000 },
      { line: [1], say: '先月：<b>' + GC_COMMITS.length + ' 件のコミット · ' + GC_JOBS.length + ' チーム</b>が、すべてこの 1 つのファイルを編集。価格計算だけで ' + GC_NC[1] + '件。毎週マージコンフリクトが起きます。', run: function (a) {
        a.show(q('gc-cm'));
        GC_NC.forEach(function (n, k) { a.css(P + 'gc-b' + k, 'width', (n / GC_MAXC * 100) + '%'); });
      }, wait: 3000 },
      { line: [7, 8], say: '何かを移す前に、<b>今の振る舞いを固定します</b>： ' + GC_TESTS + ' 件のテストがサンプル注文を <code>place()</code> に通し、合計金額とメールを確認します。', run: function (a) {
        a.show(q('gc-t'));
        a.flash(q('gc-t'));
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: '仕事を 1 つ抽出します：価格計算の ' + GC_NM[1] + ' メソッドを <code>PriceCalculator</code> へ移します。 ' + GC_TESTS + ' 件のテストを実行：まだグリーンです。', run: function (a) {
        gcExtract(a, 1);
        a.set(q('gc-n'), (GC_TOTAL - GC_NM[1]) + ' メソッド');
        a.later(800, function () { a.flash(q('gc-t')); });
      }, wait: 3000 },
      { line: [9], say: '検証、保存、通知でも同じことを繰り返し、<b>移すたびにテストを実行します</b>。小さなステップなら、ショップは常に動き続けます。', run: function (a) {
        [0, 2, 3].forEach(function (j, s) { a.later(s * 500, function () { gcExtract(a, j); }); });
        a.set(q('gc-n'), '1 メソッド');
        a.later(2200, function () { a.flash(q('gc-t')); });
      }, wait: 3400 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22], say: '残ったものは<b>調整役</b>だけです：<code>place()</code> は、コンストラクタで設定したフィールドを通じて 4 つのヘルパーを呼び出します。', run: function (a) {
        a.add(q('gc-leg'), P + 'gone');
        tone(a, q('gc-svc'), 'purple');
        a.draw(range(4).map(function (j) { return P + 'gc-w' + j; }));
        a.add(q('gc-mp'), 'glow');
      }, wait: 3000 },
      { line: [20], say: '価格の変更で編集するのは、今や <b> ' + GC_NM[1] + ' メソッドを持つクラス 1 つ</b>だけです。以前はメソッド ' + GC_TOTAL + '個のファイルでした。そして各クラスには担当チームが 1 つあります。', run: function (a) {
        a.rm(q('gc-mp'), 'glow');
        a.hide(q('gc-cm'));
        a.show(q('gc-after') + ' ' + range(4).map(function (j) { return P + 'gc-c' + j + 's'; }).join(' '));
        a.add(q('gc-c1'), 'glow');
      }, wait: 3200 },
      { line: [13], say: '振る舞いは同じで、部品は小さく。途中で何も壊れていないことをテストが証明しました。', run: function (a) {
        a.rm(q('gc-c1'), 'glow');
        a.show(q('gc-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Designing a Payment Module ======================= */
  var PM_ORDER = 12000;   /* cents */
  var PM_M = [
    { cls: 'Card', key: 'card', bps: 290, fix: 30, t: 'blue' },
    { cls: 'Wallet', key: 'wallet', bps: 250, fix: 0, t: 'purple' },
    { cls: 'PayLater', key: 'paylater', bps: 400, fix: 0, t: 'amber' }
  ];
  var pmFee = function (m, c) { return Math.floor(c * m.bps / 10000) + m.fix; };   /* Java long division */
  var pmRule = function (m) { return (m.bps / 100).toFixed(1) + '%' + (m.fix ? ' + ' + m.fix + '¢' : ''); };
  var PM_FEE = PM_M.map(function (m) { return pmFee(m, PM_ORDER); });
  var PM_TOT = PM_FEE.map(function (f) { return PM_ORDER + f; });
  var PM_PLACES = ['checkout()', 'refund()', 'receipt()'];
  var PM_FORGOT = 1;   /* the place someone forgot to update */
  var PM_DBL = String(0.1 + 0.2);
  if (PM_FEE.join() !== '378,300,480' || PM_TOT.join() !== '12378,12300,12480' ||
      PM_DBL !== '0.30000000000000004' || 10 + 20 !== 30 || PM_PLACES.length !== 3) throw new Error('op-payment-module: data');

  var PM_X = [430, 543, 656];
  var pmImpl = function (m, k) {
    return I(P + 'pm-i' + k, PM_X[k], 168, '<div class="hd center">' + m.cls + '</div>' +
      '<div class="' + P + 'rule">' + pmRule(m) + '</div>', { w: 104, cls: 'card ' + m.t + ' hidden' });
  };
  var PM_WIRES = PM_M.map(function (m, k) {
    var x = PM_X[k] + 52;
    return wire(P + 'pm-w' + k, 'M ' + x + ' 166 C ' + x + ' 150, 595 152, 595 136', { marker: 'm-tri', cls: 'dashed' });
  }).join('');
  var pmRow = function (m, k) {
    return '<div class="field hidden ' + P + 'frow" id="' + P + 'pm-r' + k + '"><span>' + m.key + '</span><i>' + pmRule(m) +
      '</i><b class="' + m.t + '">' + money(PM_FEE[k]) + '</b></div>';
  };
  var pmPay = function (a, k) {
    a.send(P + 'pm-i' + k, P + 'pm-co', PM_M[k].key, 'ok');
    a.set(q('pm-cm'), PM_M[k].key);
    a.set(q('pm-cf'), money(PM_FEE[k]));
    a.set(q('pm-ct'), money(PM_TOT[k]));
    tone(a, q('pm-co'), PM_M[k].t);
  };

  S.push({
    level: 'pro', id: 'op-payment-module', title: '決済モジュールの設計', pillar: '設計ケース', file: 'Payments.java',
    tag: '各決済方式を 1 つの<b>インターフェース</b>の背後に置けば、新しい方式の追加はコードのあちこちの編集ではなく、新しいクラス 1 つで済みます。',
    code: [
      '// before: switch (type) in 3 methods',
      'interface PaymentMethod {',
      '    String id();',
      '    long fee(long cents); // no double',
      '}',
      'class Card implements PaymentMethod {',
      '    public String id() { return "card"; }',
      '    public long fee(long c) {',
      '        return c * 290 / 10_000 + 30;',
      '    }',
      '}',
      'class Wallet implements PaymentMethod {',
      '    // "wallet": c * 250 / 10_000',
      '}',
      '// new method: 1 new class, 0 edits',
      'class PayLater implements PaymentMethod {',
      '    // "paylater": c * 400 / 10_000',
      '}',
      'class Checkout {',
      '    Map<String, PaymentMethod> byId;',
      '    long total(String id, long cents) {',
      '        var m = byId.get(id);',
      '        return cents + m.fee(cents);',
      '    }',
      '}'
    ].join('\n'),
    html: svg(PM_WIRES) +
      I(P + 'pm-before', 20, 30, '<div class="hd">変更前 · OrderFlow.java</div>' +
        PM_PLACES.map(function (p, k) {
          return '<div class="field" id="' + P + 'pm-b' + k + '"><span>' + p + '</span><b id="' + P + 'pm-bv' + k + '">switch: card, wallet</b></div>';
        }).join(''), { w: 520, cls: 'card gray hidden' }) +
      I(P + 'pm-bx', 20, 190, PM_PLACES.length + ' 箇所を編集、1 つ漏れ：返金がクラッシュ', { cls: 'badge red hidden' }) +
      I(P + 'pm-if', 430, 30, '<div class="hd">«interface» PaymentMethod</div>' +
        '<div class="field"><span>id()</span><i>String</i></div>' +
        '<div class="field"><span>fee(cents)</span><i>long</i></div>', { w: 330, cls: 'card blueprint purple hidden' }) +
      PM_M.map(pmImpl).join('') +
      I(P + 'pm-co', 430, 250, '<div class="hd">Checkout.total(id, 12000)</div>' +
        '<div class="field"><span>方式</span><b id="' + P + 'pm-cm">–</b></div>' +
        '<div class="field"><span>手数料</span><b id="' + P + 'pm-cf">–</b></div>' +
        '<div class="field"><span>合計</span><b id="' + P + 'pm-ct">–</b></div>', { w: 330, cls: 'card gray hidden' }) +
      I(P + 'pm-tab', 20, 30, '<div class="hd">手数料： ' + money(PM_ORDER) + ' の注文</div>' +
        PM_M.map(pmRow).join(''), { w: 360, cls: 'card gray hidden' }) +
      I(P + 'pm-cents', 20, 200, '<div class="hd">金額は long 型のセントで</div>' +
        '<div class="field ' + P + 'dbl"><span>double: 0.1 + 0.2</span><b class="red">' + PM_DBL + '</b></div>' +
        '<div class="field ' + P + 'dbl"><span>cents: 10 + 20</span><b class="green">30</b></div>', { w: 380, cls: 'card amber hidden' }) +
      I(P + 'pm-cmp', 20, 200, '<div class="hd">PayLater の追加</div>' +
        '<div class="field"><span>変更前</span><b class="red">' + PM_PLACES.length + ' 箇所を編集、1 つ漏れ</b></div>' +
        '<div class="field"><span>after</span><b class="green">新しいクラス 1 つ、編集 0 箇所</b></div>', { w: 360, cls: 'card green hidden' }) +
      moral('pm-moral', 404, 'インターフェースに対してコーディング：新しい決済方式 = 新しいクラス、編集なし'),
    steps: [
      { line: [0], say: 'Kumo Pay の決済はカードとウォレットに対応しています。古いコードは<b>型を表す文字列で switch</b> しており、その場所は ' + PM_PLACES.length + ' つの別々のメソッドにあります。', run: function (a) {
        a.show(q('pm-before'));
      }, wait: 2600 },
      { line: [0], say: 'プロダクト担当が「後払い」を求めます。誰かが <b> ' + PM_PLACES.length + ' 個の switch すべて</b>を探して編集しなければなりません。<code>refund()</code> を見落とし、本番で返金がクラッシュします。', run: function (a) {
        PM_PLACES.forEach(function (p, k) {
          var bad = k === PM_FORGOT;
          a.set(P + 'pm-bv' + k, bad ? 'switch: card, wallet ✗' : 'switch: card, wallet, paylater');
          tone(a, P + 'pm-bv' + k, bad ? 'red' : 'amber');
        });
        a.show(q('pm-bx'));
        a.flash(P + 'pm-b' + PM_FORGOT, 'shake');
      }, wait: 3200 },
      { line: [1, 2, 3, 4], say: '再設計：変化する部分を<b>インターフェース</b>にします。各決済方式は自分の id と手数料を知っています。', run: function (a) {
        a.hide(q('pm-before pm-bx'));
        a.show(q('pm-if'));
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: '<code>Card</code> と <code>Wallet</code> がこれを実装します。 ' + money(PM_ORDER) + ' の注文では、カードの手数料は <b>' + money(PM_FEE[0]) + '</b>、ウォレットの手数料は <b>' + money(PM_FEE[1]) + '</b>.', run: function (a) {
        a.show(q('pm-i0 pm-i1 pm-tab pm-r0 pm-r1'));
        a.draw(q('pm-w0 pm-w1'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: '<code>Checkout</code> が知っているのはインターフェースだけです。id で方式を探し、その手数料を足します：カードなら <b>' + money(PM_TOT[0]) + '</b>.', run: function (a) {
        a.show(q('pm-co'));
        pmPay(a, 0);
      }, wait: 3000 },
      { line: [3, 8], say: '手数料は double ではなく<b>long 型の整数セント</b>で持ちます。double では 0.1 + 0.2 が ' + PM_DBL + 'になります。セントなら正確なままです。', run: function (a) {
        a.show(q('pm-cents'));
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'これで「後払い」は、マップに登録する<b>新しいクラス 1 つ</b>です。Checkout、Card、Wallet の<b>編集は 0 箇所</b>です。', run: function (a) {
        a.show(q('pm-i2 pm-r2'));
        a.draw(q('pm-w2'));
        a.flash(q('pm-i2'));
      }, wait: 3000 },
      { line: [20, 21, 22], say: '同じ <code>total()</code> 呼び出しがすぐにそのまま使えます：手数料 <b>' + money(PM_FEE[2]) + '</b>、合計 <b>' + money(PM_TOT[2]) + '</b>.', run: function (a) {
        pmPay(a, 2);
      }, wait: 2800 },
      { line: [14], say: '変更前： ' + PM_PLACES.length + ' 箇所を編集し、1 つ漏れました。変更後：新しいクラス 1 つだけで、ほかには一切触れていません。', run: function (a) {
        a.hide(q('pm-cents'));
        a.show(q('pm-cmp pm-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Testing with Test Doubles ======================= */
  var TD_RATE = 50;   /* cents per late day */
  var TD_TODAY = Date.UTC(2026, 2, 10);   /* March 10 */
  var TD_CASES = [
    { due: Date.UTC(2026, 2, 4), dueTxt: 'Mar 4' },
    { due: Date.UTC(2026, 2, 12), dueTxt: 'Mar 12' }
  ];
  var tdDays = function (c) { return Math.round((TD_TODAY - c.due) / 86400000); };
  var TD_D = TD_CASES.map(tdDays);
  var TD_FEE = TD_D.map(function (d) { return Math.max(0, d) * TD_RATE; });
  var TD_N = 40, TD_REAL_MS = 1200, TD_FAKE_MS = 2;
  var TD_REAL = TD_N * TD_REAL_MS, TD_FAKE = TD_N * TD_FAKE_MS;
  if (TD_D.join() !== '6,-2' || TD_FEE.join() !== '300,0' || TD_REAL !== 48000 || TD_FAKE !== 80) throw new Error('op-test-doubles: data');
  var tdSec = function (ms) { return (ms / 1000) + ' s'; };
  var tdCalls = function (k) { return k < 0 || !TD_FEE[k] ? '[ ]' : '[' + TD_FEE[k] + ']'; };

  var TD_W = {
    pc: 'M 288 88 C 262 88, 262 105, 236 105', pp: 'M 288 118 C 262 118, 262 225, 236 225',
    tc: 'M 512 88 C 545 88, 545 105, 578 105', tp: 'M 512 118 C 545 118, 545 225, 578 225'
  };
  var tdRun = function (a, k) {
    var c = TD_CASES[k], f = TD_FEE[k];
    a.show(q('td-run'));
    a.set(q('td-rh'), 'テスト ' + (k + 1) + ' · bill(' + c.dueTxt + ')');
    a.set(q('td-rd'), String(TD_D[k]));
    a.set(q('td-rf'), f + '¢');
    tone(a, q('td-rf'), f ? 'amber' : 'gray');
    a.set(q('td-calls'), tdCalls(k));
    if (f) a.send(P + 'td-lf', P + 'td-spy', 'charge(' + f + ')', 'ok');
    a.show(q('td-ok'));
    a.set(q('td-okt'), f ? 'calls == [' + f + ']' : 'calls == [ ]');
    a.later(700, function () { a.flash(q('td-ok')); });
  };

  S.push({
    level: 'pro', id: 'op-test-doubles', title: 'テストダブルを使ったテスト', pillar: 'テスト', file: 'LateFeesTest.java',
    tag: '協調オブジェクトをインターフェース経由で渡し、<b>スタブ</b>の時計と<b>スパイ</b>のゲートウェイに差し替えれば、速く再現性のあるテストになります。',
    code: [
      'interface Clock { LocalDate today(); }',
      'interface Gateway { void charge(long c); }',
      '// prod: SystemClock, BankGateway',
      'record LateFees(Clock clock, Gateway pay) {',
      '    void bill(LocalDate due) {',
      '        long d = DAYS.between(due,',
      '                clock.today());',
      '        long fee = Math.max(0, d) * 50;',
      '        if (fee > 0) pay.charge(fee);',
      '    }',
      '}',
      '// test double: records every call',
      'class SpyGateway implements Gateway {',
      '    List<Long> calls = new ArrayList<>();',
      '    public void charge(long c) {',
      '        calls.add(c);',
      '    }',
      '}',
      '@Test void sixDaysLateCosts300() {',
      '    var spy = new SpyGateway();',
      '    Clock mar10 = () -> MAR_10; // stub',
      '    new LateFees(mar10, spy).bill(MAR_4);',
      '    assertEquals(List.of(300L), spy.calls);',
      '}',
      '// due MAR_12: fee 0, spy.calls == []'
    ].join('\n'),
    html: svg(Object.keys(TD_W).map(function (k) { return wire(P + 'td-w' + k, TD_W[k]); }).join('')) +
      I(P + 'td-lp', 20, 40, '<b>本番</b>', { cls: 'label hidden' }) +
      I(P + 'td-lt', 580, 40, '<b>テスト</b>', { cls: 'label hidden' }) +
      I(P + 'td-lf', 290, 40, '<div class="hd">record LateFees</div>' +
        '<div class="field"><span>clock</span><b id="' + P + 'td-fc">Clock</b></div>' +
        '<div class="field"><span>pay</span><b id="' + P + 'td-fp">Gateway</b></div>', { w: 220, cls: 'card blue hidden' }) +
      I(P + 'td-sc', 20, 70, '<div class="hd">SystemClock</div>' +
        '<div class="field"><span>today()</span><b class="red">実際の日付</b></div>', { w: 214, cls: 'card gray hidden' }) +
      I(P + 'td-bg', 20, 190, '<div class="hd">BankGateway</div>' +
        '<div class="field"><span>charge()</span><b class="red">本物のお金</b></div>' +
        '<div class="field"><span>1 回あたり</span><b class="red">' + TD_REAL_MS + ' ms</b></div>', { w: 214, cls: 'card gray hidden' }) +
      I(P + 'td-fx', 580, 70, '<div class="hd">FixedClock <small class="' + P + 'sub">スタブ</small></div>' +
        '<div class="field"><span>today()</span><b class="green">Mar 10</b></div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'td-spy', 580, 190, '<div class="hd">SpyGateway <small class="' + P + 'sub">スパイ</small></div>' +
        '<div class="field"><span>calls</span><b id="' + P + 'td-calls">[ ]</b></div>' +
        '<div class="field"><span>1 回あたり</span><b class="green">' + TD_FAKE_MS + ' ms</b></div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'td-run', 290, 164, '<div class="hd" id="' + P + 'td-rh">テスト</div>' +
        '<div class="field"><span>今日</span><i>Mar 10</i></div>' +
        '<div class="field"><span>延滞日数</span><b id="' + P + 'td-rd">–</b></div>' +
        '<div class="field"><span>手数料</span><b id="' + P + 'td-rf">–</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I(P + 'td-ok', 580, 300, '✓ <span id="' + P + 'td-okt">合格</span>', { cls: 'badge green hidden' }) +
      I(P + 'td-terms', 20, 70, '<div class="hd">テストダブルの種類</div>' +
        '<div class="' + P + 'term"><b>スタブ</b><span>固定の答えを返す（FixedClock）</span></div>' +
        '<div class="' + P + 'term"><b>スパイ</b><span>受けた呼び出しを記録する（SpyGateway）</span></div>' +
        '<div class="' + P + 'term"><b>フェイク</b><span>インメモリデータベースのような、小さな動く実装</span></div>' +
        '<div class="' + P + 'term"><b>モック</b><span>期待する呼び出しを指定され、そうならなければテストを失敗させる</span></div>',
        { w: 250, cls: 'card purple hidden' }) +
      I(P + 'td-time', 20, 330, '<div class="' + P + 'brow red"><span class="' + P + 'bl">本物の銀行 + 時計</span>' +
          '<span class="' + P + 'bar"><i id="' + P + 'td-b0"></i></span><b>' + tdSec(TD_REAL) + '</b></div>' +
        '<div class="' + P + 'brow green"><span class="' + P + 'bl">スタブ + スパイ</span>' +
          '<span class="' + P + 'bar"><i id="' + P + 'td-b1"></i></span><b>' + tdSec(TD_FAKE) + '</b></div>',
        { w: 760, cls: 'card gray ' + P + 'tight hidden' }) +
      moral('td-moral', 404, '制御できないものは注入し、テストでは差し替える'),
    steps: [
      { line: [0, 1, 3], say: 'Pageturn Library は延滞 1 日につき <b>' + TD_RATE + '¢ を請求します</b>。<code>LateFees</code> は時計と決済ゲートウェイを、2 つのインターフェースとして外部から受け取ります。', run: function (a) {
        a.show(q('td-lf'));
      }, wait: 2800 },
      { line: [2, 6, 8], say: '本番では、時計は実際の日付を読み、ゲートウェイは<b>本物のお金</b>を動かします。これらを使うテストは遅く、お金がかかり、日によって結果が変わります。', run: function (a) {
        a.show(q('td-lp td-sc td-bg'));
        a.draw(q('td-wpc td-wpp'));
        a.set(q('td-fc'), 'SystemClock'); a.set(q('td-fp'), 'BankGateway');
        tone(a, q('td-fc td-fp'), 'red');
      }, wait: 3200 },
      { line: [20], say: 'テストでは、<b>スタブ</b>の時計が常に 3 月 10 日と答えます。<code>Clock</code> のメソッドは 1 つなので、ラムダで十分です。', run: function (a) {
        a.show(q('td-lt td-fx'));
        a.rm(q('td-wpc'), 'drawn'); a.draw(q('td-wtc'));
        a.set(q('td-fc'), 'FixedClock'); tone(a, q('td-fc'), 'green');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 16, 17, 19], say: '<b>スパイ</b>のゲートウェイは誰にも請求しません。各呼び出しをリストに書き込むだけなので、テストは後からそれを確認できます。', run: function (a) {
        a.show(q('td-spy'));
        a.rm(q('td-wpp'), 'drawn'); a.draw(q('td-wtp'));
        a.set(q('td-fp'), 'SpyGateway'); tone(a, q('td-fp'), 'green');
        a.add(q('td-sc td-bg'), 'dim');
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 21, 22], say: 'テスト 1：返却期限は 3 月 4 日なので <b>' + TD_D[0] + ' 日の延滞</b>です。延滞料 = ' + TD_D[0] + ' × ' + TD_RATE + ' = <b>' + TD_FEE[0] + '¢</b>。スパイには、次の額の請求がちょうど 1 回記録されます： ' + TD_FEE[0] + '.', run: function (a) {
        tdRun(a, 0);
      }, wait: 3200 },
      { line: [7, 8, 24], say: 'テスト 2：返却期限は 3 月 12 日なので ' + TD_D[1] + ' 日です。<code>max(0, d)</code> により延滞料は 0 になります。<b>請求なし</b>：スパイのリストは空のままです。', run: function (a) {
        tdRun(a, 1);
      }, wait: 3200 },
      { line: [11, 20], say: 'これらは 2 種類の<b>テストダブル</b>です。フェイクとモックを加えると 4 種類になります。確認したいことを確認できる、最も単純なものを選びましょう。', run: function (a) {
        a.hide(q('td-lp td-sc td-bg'));
        a.rm(q('td-wpc td-wpp'), 'drawn');
        a.show(q('td-terms'));
      }, wait: 3400 },
      { line: [18, 19, 20, 21, 22, 23], say: 'テスト ' + TD_N + ' 件の場合：本物の銀行では <b>' + tdSec(TD_REAL) + '</b>、テストダブルでは <b>' + tdSec(TD_FAKE) + '</b> かかり、結果は日付によって変わりません。', run: function (a) {
        a.show(q('td-time'));
        a.css(q('td-b0'), 'width', '100%');
        a.css(q('td-b1'), 'width', Math.max(1, TD_FAKE / TD_REAL * 100) + '%');
      }, wait: 3200 },
      { line: [3], say: 'テストを簡単にしたのは設計です。<code>LateFees</code> は自分で時計やゲートウェイを作らないため、テストは安全なものを渡せます。', run: function (a) {
        a.show(q('td-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Designing a Library API ======================= */
  var LA_APPS = 37;
  var LA_FROM = [1, 4, 0];
  var LA_A = { pub: ['conn', 'cache', 'getRates', 'listType'], deprecates: false };
  var LA_B = { pub: ['create', 'rates', 'getRates'], deprecates: true };
  var LA_CH = [
    { m: 'conn', kind: 'change', txt: 'HttpConn をより高速な HTTP ライブラリに替える' },
    { m: 'cache', kind: 'change', txt: 'キャッシュに有効期限を付ける' },
    { m: 'listType', kind: 'change', txt: '読み取り専用のリストを返す' },
    { m: 'getRates', kind: 'rename', txt: 'getRates() を rates() に名前変更' },
    { m: 'timeout', kind: 'add', txt: 'タイムアウト設定を追加' }
  ];
  var laBreaks = function (d, c) {
    if (c.kind === 'add' || d.pub.indexOf(c.m) < 0) return false;
    return !(c.kind === 'rename' && d.deprecates);
  };
  var LA_RES = [LA_A, LA_B].map(function (d) { return LA_CH.map(function (c) { return laBreaks(d, c); }); });
  var LA_NB = LA_RES.map(function (r) { return r.filter(Boolean).length; });
  var LA_ADDS = LA_CH.some(function (c) { return c.kind === 'add'; });
  var laBump = function (nb) {
    var v = LA_FROM.slice();
    if (nb) { v = [v[0] + 1, 0, 0]; } else if (LA_ADDS) { v = [v[0], v[1] + 1, 0]; } else { v[2]++; }
    return v.join('.');
  };
  var LA_V = LA_NB.map(laBump);
  if (LA_NB.join() !== '4,0' || LA_V.join() !== '2.0.0,1.5.0' || LA_A.pub.length !== 4 || LA_B.pub.length !== 3) throw new Error('op-library-api: data');

  /* member rows: [key, visibility, text] */
  var LA_MA = [['conn', 'public', 'HttpConn conn'], ['cache', 'public', 'HashMap cache'],
    ['getRates', 'public', 'getRates(country)'], ['listType', 'public', '→ returns ArrayList&lt;Rate&gt;']];
  var LA_MB = [['net', 'private', 'Transport net'], ['cache', 'private', 'Map cache'],
    ['create', 'public', 'static create()'], ['rates', 'public', 'rates(to) → List&lt;Rate&gt;'],
    ['getRates', 'public', '@Deprecated getRates(to)']];
  var laCls = function (id, title, rows, d) {
    return I(P + id, 20, 30, '<div class="hd">' + title + '</div>' + rows.map(function (r, k) {
      var pub = d.pub.indexOf(r[0]) >= 0;
      return '<div class="' + P + 'mem" id="' + P + id + k + '"><i class="' + P + 'vis ' + (pub ? 'amber' : 'gray') + '">' + r[1] + '</i>' +
        '<span>' + r[2] + '</span></div>';
    }).join(''), { w: 330, cls: 'card gray hidden' });
  };
  var laFill = function (a, di) {
    LA_CH.forEach(function (c, k) {
      a.later(k * 220, function () {
        var b = LA_RES[di][k], id = P + 'la-r' + k + (di ? 'b' : 'a');
        a.set(id, b ? '✗' : '✓');
        tone(a, id, b ? 'red' : 'green');
      });
    });
  };
  var laVer = function (a, di) {
    a.show(q('la-ver') + ' ' + P + 'la-v' + di);
  };

  S.push({
    level: 'pro', id: 'op-library-api', title: 'ライブラリ API の設計', pillar: 'API 設計', file: 'RateClient.java',
    tag: 'ライブラリの public メンバーはすべて、利用者への<b>約束</b>です。公開部分を小さく保てば、内部を自由に変更できます。',
    code: [
      '// design A: everything public (v1.4)',
      'public class RateClient {',
      '    public HttpConn conn;',
      '    public HashMap<String, Rate> cache;',
      '    public ArrayList<Rate> getRates(',
      '            String country) { ... }',
      '}',
      '// design B: a small, stable surface',
      'public final class RateClient {',
      '    private final Transport net;',
      '    private final Map<String, Rate> cache;',
      '    private RateClient(Transport t) {...}',
      '    public static RateClient create() {',
      '        return new RateClient(',
      '                Transport.defaults());',
      '    }',
      '    public List<Rate> rates(String to) {',
      '        ...',
      '    }',
      '    @Deprecated(since = "1.5")',
      '    public List<Rate> getRates(String to) {',
      '        return rates(to);',
      '    }',
      '}'
    ].join('\n'),
    html: svg() +
      laCls('la-a', '設計 A · class RateClient', LA_MA, LA_A) +
      laCls('la-b', '設計 B · final class RateClient', LA_MB, LA_B) +
      I(P + 'la-sa', 20, 248, LA_A.pub.length + ' 個の公開の約束、対象アプリ数 ' + LA_APPS + ' 件', { cls: 'chip amber hidden' }) +
      I(P + 'la-sb', 20, 248, LA_B.pub.length + ' 個の公開の約束、内部は非公開', { cls: 'chip green hidden' }) +
      I(P + 'la-th', 370, 30, '<span class="' + P + 'txt">次のリリースで予定している変更</span>' +
        '<span class="' + P + 'cell">A</span><span class="' + P + 'cell">B</span>', { w: 410, h: 22, cls: P + 'tr ' + P + 'head hidden' }) +
      LA_CH.map(function (c, k) {
        return I(P + 'la-r' + k, 370, 58 + k * 50, '<span class="' + P + 'txt">' + c.txt + '</span>' +
          '<span class="' + P + 'cell" id="' + P + 'la-r' + k + 'a">–</span><span class="' + P + 'cell" id="' + P + 'la-r' + k + 'b">–</span>',
          { w: 410, h: 44, cls: P + 'tr gray hidden' });
      }).join('') +
      I(P + 'la-ver', 20, 290, '<div class="hd">次のバージョン (現在 ' + LA_FROM.join('.') + ')</div>' +
        '<div class="field hidden" id="' + P + 'la-v0"><span>設計 A</span><b class="red">' + LA_V[0] + ' · ' + LA_APPS + ' 件のアプリが変更</b></div>' +
        '<div class="field hidden" id="' + P + 'la-v1"><span>設計 B</span><b class="green">' + LA_V[1] + ' · 変更が必要なアプリ 0 件</b></div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral('la-moral', 404, '公開部分は小さく、詳細は private に：内部は自由に変えられる'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Shipwise は送料計算ライブラリを販売しており、<b>' + LA_APPS + ' 件の顧客アプリ</b>で使われています。設計 A はすべてを public にしています。', run: function (a) {
        a.show(q('la-a'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: 'public なフィールド、メソッド、戻り値の型はすべて<b>約束</b>です。どこかのアプリが <code>conn</code> を読んだり、<code>ArrayList</code> を期待したりしているかもしれません。', run: function (a) {
        a.show(q('la-sa'));
        a.add(range(LA_MA.length).map(function (k) { return P + 'la-a' + k; }), P + 'hot');
      }, wait: 3000 },
      { line: [0], say: 'チームは次のリリースで 5 つの変更を予定しています。設計 A では <b>' + LA_NB[0] + ' / 5 件が</b>誰かのコードを壊します。どれも public な部分に触れるからです。', run: function (a) {
        a.show(q('la-th') + ' ' + range(LA_CH.length).map(function (k) { return P + 'la-r' + k; }).join(' '));
        laFill(a, 0);
      }, wait: 3400 },
      { line: [0], say: '破壊的変更は<b>メジャーバージョン</b>アップを強制します： ' + LA_FROM.join('.') + ' から ' + LA_V[0] + 'となり、 ' + LA_APPS + ' 件すべてのアプリが、アップグレードのためにコードを変更しなければなりません。', run: function (a) {
        laVer(a, 0);
        a.flash(q('la-v0'), 'shake');
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: '設計 B は仕組みを隠します：フィールドは <b>private</b>、クラスは <b>final</b>、オブジェクトはファクトリ <code>create()</code> から作られます。', run: function (a) {
        a.hide(q('la-a la-sa'));
        a.show(q('la-b'));
      }, wait: 3000 },
      { line: [12, 16], say: '<b>' + LA_B.pub.length + ' 個だけが public</b> で、<code>rates()</code> は <code>List</code> インターフェースを返すため、内部のリスト型を変更できます。', run: function (a) {
        a.show(q('la-sb'));
        a.add(q('la-b2 la-b3'), P + 'hot');
      }, wait: 3000 },
      { line: [19, 20, 21], say: '壊さずに名前を変える：古い <code>getRates()</code> は<b>非推奨（deprecated）</b>の別名として残します。古いコードはコンパイルでき、警告が出ます。2.0 で削除します。', run: function (a) {
        a.add(q('la-b4'), P + 'hot');
        a.flash(q('la-b4'));
      }, wait: 3000 },
      { line: [8, 20], say: '同じ 5 つの変更を設計 B に当てはめると：<b>' + LA_NB[1] + ' 件が壊れます</b>。リリースはマイナーバージョン ' + LA_V[1] + 'で、変更が必要なアプリはありません。', run: function (a) {
        laFill(a, 1);
        laVer(a, 1);
      }, wait: 3400 },
      { line: [7], say: '隠したものは変えられる。公開したものは守り続けなければならない。', run: function (a) {
        a.show(q('la-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'op-refactor-god-class': {
      facts: [
        ['ゴッドクラス', '知りすぎ、やりすぎの 1 つのクラス。たいていフィールドもメソッドも変更理由も多い'],
        ['特性テスト（characterization test）', '正しいかどうかにかかわらず、コードが今何をしているかを記録するテスト。リファクタリングで何も変わっていないことを証明できる'],
        ['クラスの抽出（Extract Class）', 'まとまりのあるフィールドとメソッドのグループを新しいクラスへ移し、そこに処理を委譲する'],
        ['兆候', '1 つのファイルでのマージコンフリクト、互いのフィールドに触れないメソッド群、「and」や「Manager」を含む名前']
      ],
      pitfalls: [
        'クラス全体を一度に書き直す：一括の書き直しは機能開発を止め、新しいバグを隠します。',
        'テストなしでリファクタリングする：整理なのか振る舞いの変更なのか区別できません。',
        '仕事と、それを変更するチームではなく、技術的な層だけで分割する（「ヘルパー」を全部まとめる など）。'
      ],
      uses: [
        'バグ報告やマージコンフリクトの多くに登場するホットスポットを解消する。',
        '2 つのチームが同じファイルに触れずに並行して作業できるようにする。',
        'モノリスの一部を、後で独立したモジュールやサービスにする準備をする。'
      ],
      interview: [
        { q: '大きなクラスを安全にリファクタリングするには？', a: 'public な振る舞いの周りに特性テストを追加し、まとまりのあるメソッドのグループを 1 つずつ新しいクラスへ抽出します。ステップごとにテストを実行し、各変更はレビューできる小ささに保ちます。' },
        { q: 'どこで分割するかはどう決めますか？', a: 'メソッドを、使うフィールドと変更を求める人でまとめます。一緒に変わり同じデータを使うメソッドは同じ場所に属します。各グループの変更理由は 1 つにします。' },
        { q: '分割後、残ったクラスは何をしますか？', a: '薄い調整役になります。新しいクラスをコンストラクタで受け取り、順番に呼び出すだけで、独自の業務ルールは持ちません。' }
      ]
    },
    'op-payment-module': {
      facts: [
        ['開放閉鎖の原則', '拡張に対して開き、修正に対して閉じる：新しい振る舞いは編集ではなく新しいクラスとしてやって来る'],
        ['条件分岐をポリモーフィズムに置き換える', '型コードに対する switch が、型ごとに実装されるインターフェースの 1 つのメソッドになる'],
        ['レジストリ', '<code>Map&lt;String, PaymentMethod&gt;</code> がリクエストの id を適切なオブジェクトに変換する'],
        ['お金', '金額は <code>long</code> の整数セントで保存する（または <code>BigDecimal</code> を使う）。float や double は使わない']
      ],
      pitfalls: [
        '同じ switch を多くのメソッドにコピーする：新しいケースを全箇所に追加する必要があり、必ずどこかで漏れます。',
        '価格に <code>double</code> を使う：合計や返金に丸め誤差が出ます。',
        'インターフェースを広くしすぎる（refund、payout、report…）：新しい実装はサポートしない部分を偽装しなければなりません。'
      ],
      uses: [
        '国やプロバイダーによって異なる決済、配送、税のルール。',
        '本物のカードに一切請求しないテスト用実装を差し込む。',
        '実装を登録・削除することで、顧客ごとに機能を有効にする。'
      ],
      interview: [
        { q: '型に対する switch をインターフェースに置き換えるのはなぜですか？', a: 'switch はたいてい多くの場所で繰り返されるため、新しい型を追加するたびにコードのあちこちを編集することになります。インターフェースなら、各型は自分のロジックを 1 つのクラスに持ち、呼び出し側は変わりません。' },
        { q: 'Java ではお金をどう保存しますか？', a: '最小単位（セント）の数を long で持つか、丸めモードを明示した BigDecimal を使います。double は使いません。2 進浮動小数点ではほとんどの 10 進小数を正確に表せないからです。' },
        { q: 'switch で問題ない場合はありますか？', a: 'はい。id から適切なオブジェクトを作るファクトリのように、1 か所にだけ現れる場合です。問題なのは、同じ switch が多くのメソッドにコピーされることです。' }
      ]
    },
    'op-test-doubles': {
      facts: [
        ['テストダブル', 'テスト中に本物の協調オブジェクトの代わりをするあらゆるオブジェクト'],
        ['スタブとスパイ', 'スタブは固定の答えを返す。スパイはさらに、どう呼ばれたかを記録してテストで確認できるようにする'],
        ['フェイクとモック', 'フェイクは小さな動く実装（インメモリデータベース）。モックは期待する呼び出しを設定され、それが起きなければ失敗する'],
        ['シーム（seam）', 'コードを編集せずに振る舞いを差し替えられる場所。ここでは LateFees のコンストラクタ引数']
      ],
      pitfalls: [
        'クラスの中で協調オブジェクトを <code>new</code> で作る：何も差し替えられず、テストは本物に当たります。',
        'すべてをモックにして、あらゆる呼び出しを検証する：無害なリファクタリングでもテストが壊れます。',
        '業務ロジックの中で <code>LocalDate.now()</code> を使って実際の時計を読む：日によってテストが成功したり失敗したりします。'
      ],
      uses: [
        '時刻、乱数、ネットワーク、メール、決済に依存するコード。',
        'プッシュのたびに CI でミリ秒単位で実行される単体テスト。',
        'ゲートウェイのタイムアウトなど、実際には起こしにくい障害のシミュレーション。'
      ],
      interview: [
        { q: 'スタブとモックの違いは何ですか？', a: 'スタブは、テスト対象のコードが動くように決まった答えを返すだけです。モックはさらに、どう呼ばれるべきかという期待を持ち、その呼び出しが起きなければテストを失敗させます。' },
        { q: '現在の日付を使うコードはどうテストしますか？', a: 'now() を直接呼ぶ代わりに時計を渡し（Java には java.time.Clock があります）、テストでは固定の時計を渡します。' },
        { q: 'テストダブルを使うべきでないのはどんなときですか？', a: '単純な値オブジェクトや純粋関数のテスト、そして本物のデータベースやサービスが動くことを証明する必要がある少数の結合テストです。' }
      ]
    },
    'op-library-api': {
      facts: [
        ['API サーフェス', '利用者に見えるものすべて：public なクラス、メソッド、フィールド、引数と戻り値の型'],
        ['セマンティックバージョニング', 'MAJOR.MINOR.PATCH：破壊的変更 → メジャー、新機能 → マイナー、バグ修正 → パッチ'],
        ['静的ファクトリ', 'public なコンストラクタの代わりに <code>create()</code> を使えば、サブクラスを返す、オブジェクトをキャッシュする、組み立て方を後で変える、といったことができる'],
        ['非推奨化（deprecation）', '古い名前を動くまま残し、<code>@Deprecated</code> を付けて新しい名前を案内し、次のメジャーバージョンで初めて削除する']
      ],
      pitfalls: [
        'public フィールド：利用者が直接読み書きするため、型を変えたりチェックを追加したりできなくなります。',
        '<code>List</code> や <code>Map</code> ではなく、<code>ArrayList</code> や <code>HashMap</code> などの具象型を返す。',
        'うっかりクラスをサブクラス化可能なままにする：利用者がメソッドをオーバーライドし、内部の呼び出し順に依存してしまいます。'
      ],
      uses: [
        '他のチームや顧客が使う共有ライブラリ（SDK、クライアントライブラリ、社内プラットフォームのコード）。',
        '1 つの大きなアプリケーション内のモジュール境界。',
        'リリース計画：変更を一覧にし、それぞれが公開部分に触れるかどうかを確認する。'
      ],
      interview: [
        { q: 'Java ライブラリで、変更が破壊的になるのはどんなときですか？', a: 'public メンバーの削除や名前変更、public な型やシグネチャの変更、呼び出し側が頼っている振る舞いの変更です。新しいメソッドやクラスの追加は、通常は破壊的ではありません。' },
        { q: '戻り値の型にインターフェースを使うのはなぜですか？', a: '呼び出し側は契約（List）だけに依存するため、呼び出し側を壊さずに実装（ArrayList、変更不可のリスト）を切り替えられます。' },
        { q: 'public メソッドの名前を安全に変えるには？', a: '新しいメソッドを追加し、古いメソッドはそれに委譲させて @Deprecated を付け、マイナーバージョンとしてリリースします。古いメソッドを削除するのは次のメジャーバージョンです。' }
      ]
    }
  });
})();
