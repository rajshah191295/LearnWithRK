/* OOP track — Intermediate lessons: SOLID (S + O), exceptions, immutability, Liskov substitution.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (Java, like the rest of the track).
 * Every number on stage is computed from the fixed data in this file (checks throw if they drift), and every
 * step sets its end state, so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate.css. Every class and element id is prefixed dop-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dop-m-';
  /* 'a b c' → 'dop-m-a dop-m-b dop-m-c' (ids for the a.* calls) */
  var p = function (s) { return s.split(' ').map(function (k) { return P + k; }).join(' '); };
  var J = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var W = function (id, d, o) { return wire(P + id, d, o); };
  var ID = function (k) { return ' id="' + P + k + '"'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(p(ids), TONES); if (t) a.add(p(ids), t); };
  var moral = function (id, y, text) { return J(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= M1. SOLID: Single responsibility + Open/closed ======================= */
  var SP_ITEMS = [240, 60];                       /* desk + lamp */
  var SP_T = SP_ITEMS[0] + SP_ITEMS[1];
  var SP_RATE = 0.10, SP_COUPON = 20;
  var SP_OFF1 = Math.round(SP_T * SP_RATE);       /* member discount */
  var SP_OFF2 = SP_OFF1 + SP_COUPON;              /* member + coupon */
  var SP_PAY1 = SP_T - SP_OFF1, SP_PAY2 = SP_T - SP_OFF2;
  var SP_JOBS = [
    { m: 'total()', why: '税ルール', cls: 'class Invoice', t: 'blue', req: '新しい税ルール' },
    { m: 'print()', why: 'ページレイアウト', cls: 'class Printer', t: 'purple', req: '新しい PDF レイアウト' },
    { m: 'save()', why: 'データベース', cls: 'class InvoiceRepo', t: 'amber', req: '新しいデータベースへ移行' }
  ];
  if (SP_T !== 300 || SP_OFF1 !== 30 || SP_PAY1 !== 270 || SP_OFF2 !== 50 || SP_PAY2 !== 250 || SP_JOBS.length !== 3)
    throw new Error('solid-principles: data');
  var SP_CY = function (k) { return 50 + k * 92; };

  S.push({
    level: 'mid', id: 'solid-principles', title: 'SOLID：単一責任の原則と開放閉鎖の原則', pillar: 'SOLID · S O', file: 'Invoice.java',
    tag: '各クラスに<b>変更理由を 1 つだけ</b>持たせ、新しい振る舞いは動いているコードを編集せず、コードを<b>追加</b>して実現します。',
    code: [
      '// ✗ one class, three jobs',
      'class Invoice {',
      '    double total() { /* maths */ }',
      '    String print() { /* layout */ }',
      '    void save()    { /* SQL */ }',
      '}',
      '// ✓ S: one reason to change each',
      'class Invoice     { /* total() */ }',
      'class Printer     { /* print() */ }',
      'class InvoiceRepo { /* save()  */ }',
      '',
      '// ✓ O: open to extend, closed to edit',
      'interface Discount { double off(double t); }',
      'Discount member = t -> t * 0.10;',
      'Discount coupon = t -> 20;',
      '',
      'double pay(double t, List<Discount> ds) {',
      '    double off = 0;',
      '    for (Discount d : ds) off += d.off(t);',
      '    return t - off;',
      '}',
      'pay(' + SP_T + ', List.of(member));          // ' + SP_PAY1,
      'pay(' + SP_T + ', List.of(member, coupon));  // ' + SP_PAY2
    ].join('\n'),
    html: svg() +
      J('sp-ls', 20, 16, '<span class="region-l">S · 単一責任</span>', { w: 370, h: 366, cls: 'region hidden' }) +
      J('sp-rs', 410, 16, '<span class="region-l">O · 開放 / 閉鎖</span>', { w: 370, h: 366, cls: 'region hidden' }) +
      /* the god class */
      J('sp-god', 40, 46, '<div class="hd">class Invoice</div>' +
        SP_JOBS.map(function (j, k) {
          return '<div class="field"' + ID('sp-gf' + k) + '><span>' + j.m + '</span><i>' + j.why + '</i></div>';
        }).join(''), { w: 330, cls: 'card gray hidden' }) +
      SP_JOBS.map(function (j, k) {
        return J('sp-c' + k, 40, 214 + k * 40, j.req, { cls: 'chip ' + j.t + ' hidden' });
      }).join('') +
      J('sp-bad', 40, 340, SP_JOBS.length + ' つの変更理由、クラスは 1 つ', { cls: 'badge red hidden' }) +
      /* after the split */
      SP_JOBS.map(function (j, k) {
        return J('sp-s' + k, 40, SP_CY(k), '<div class="hd">' + j.cls + '</div>' +
          '<div class="field"><span>' + j.m + '</span><i>' + j.why + '</i></div>', { w: 330, cls: 'card ' + j.t + ' hidden' });
      }).join('') +
      J('sp-good', 40, 340, '✓ クラスごとに変更理由は 1 つ', { cls: 'badge green hidden' }) +
      /* open / closed */
      J('sp-pay', 430, 46, '<div class="hd">pay(' + SP_T + ', discounts)</div>' +
        '<div class="field"><span>合計</span><b>' + SP_T + '</b></div>' +
        '<div class="field"><span>割引額</span><b' + ID('sp-off') + '>0</b></div>' +
        '<div class="field"><span>支払額</span><b' + ID('sp-to') + '>' + SP_T + '</b></div>', { w: 330, cls: 'card blue hidden' }) +
      J('sp-lock', 430, 206, '🔒 pay() は一切編集しない', { cls: 'badge amber hidden' }) +
      J('sp-if', 430, 250, '«interface» <b>Discount</b>', { cls: 'label hidden' }) +
      J('sp-d0', 430, 276, '会員 −10%', { cls: 'chip big blue hidden' }) +
      J('sp-d1', 600, 276, 'クーポン −' + SP_COUPON, { cls: 'chip big purple hidden' }) +
      J('sp-new', 600, 251, '新しいルール = 新しいオブジェクト', { cls: 'label hidden' }) +
      J('sp-ok', 430, 340, '✓ 拡張に開き、編集に閉じる', { cls: 'badge green hidden' }) +
      moral('sp-moral', 398, 'クラスごとに変更理由は 1 つ。拡張は編集ではなく追加で行う'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: '1 つの <code>Invoice</code> クラスが、計算、ページレイアウト、データベース処理という 3 つの仕事をしています。', run: function (a) {
        a.show(p('sp-ls sp-god'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: '仕事ごとに<b>変更の理由が異なります</b>。3 つのチームが 1 つのクラスを編集し、どの編集も残り 2 つの仕事を壊しかねません。', run: function (a) {
        a.show(p('sp-c0 sp-c1 sp-c2'));
        [0, 1, 2].forEach(function (k) { a.send(P + 'sp-c' + k, P + 'sp-gf' + k, '✎', 'bad'); });
        a.later(750, function () { tone(a, 'sp-god', 'red'); a.flash(p('sp-god'), 'shake'); a.show(p('sp-bad')); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: '<b>S</b>（単一責任）：クラスを分割し、それぞれの変更理由がちょうど <b>1 つ</b>になるようにします。', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.spawn(P + 'sp-s' + k, P + 'sp-god'); });
        a.hide(p('sp-god sp-c0 sp-c1 sp-c2 sp-bad'));
        a.later(500, function () { a.show(p('sp-good')); });
      }, wait: 2800 },
      { line: [11, 12, 16], say: '次は割引です。<code>pay()</code> が知っているのは <code>Discount</code> インターフェースだけで、具体的なルールは一切知りません。', run: function (a) {
        a.rm(p('sp-s0 sp-s1 sp-s2 sp-good'), 'glow');
        a.show(p('sp-rs sp-pay sp-if'));
      }, wait: 2600 },
      { line: [13, 18, 21], say: '会員割引は ' + SP_T + 'の 10%、つまり ' + SP_OFF1 + 'を引くので、顧客の支払額は <b>' + SP_PAY1 + '</b>.', run: function (a) {
        a.show(p('sp-d0'));
        a.send(P + 'sp-d0', P + 'sp-off', '−' + SP_OFF1, 'ok');
        a.later(750, function () { a.set(p('sp-off'), String(SP_OFF1)); a.set(p('sp-to'), String(SP_PAY1)); a.add(p('sp-d0'), 'glow'); });
      }, wait: 2800 },
      { line: 14, say: 'マーケティング部門がクーポンを求めています。これは<b>新しい</b> Discount オブジェクトです。追加のために <code>pay()</code> を開く人はいません。', run: function (a) {
        a.rm(p('sp-d0'), 'glow');
        a.show(p('sp-d1 sp-new sp-lock')); a.flash(p('sp-d1'));
      }, wait: 2700 },
      { line: [17, 18, 22], say: '<code>pay()</code> は渡された割引をすべて足し合わせるだけです： ' + SP_OFF1 + ' + ' + SP_COUPON + ' = ' + SP_OFF2 + ' の割引なので、支払額は <b>' + SP_PAY2 + '</b>.', run: function (a) {
        a.send(P + 'sp-d0', P + 'sp-off', '−' + SP_OFF1, 'ok');
        a.later(300, function () { a.send(P + 'sp-d1', P + 'sp-off', '−' + SP_COUPON, 'ok'); });
        a.later(1050, function () { a.set(p('sp-off'), String(SP_OFF2)); a.set(p('sp-to'), String(SP_PAY2)); a.add(p('sp-d0 sp-d1'), 'glow'); });
      }, wait: 3000 },
      { line: [11, 16, 17, 18, 19, 20], say: '<b>O</b>（開放閉鎖）：拡張に対して開いており（Discount を追加）、修正に対して閉じています（テスト済みの <code>pay()</code> のコードは変わりません）。', run: function (a) {
        a.rm(p('sp-d0 sp-d1'), 'glow');
        a.hide(p('sp-lock')); a.show(p('sp-ok')); a.add(p('sp-pay'), 'glow');
      }, wait: 3000 },
      { say: '小さく焦点の絞られたクラスとインターフェースがあれば、変更は安く安全になります。', run: function (a) {
        a.rm(p('sp-pay'), 'glow');
        a.show(p('sp-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M2. Exceptions ======================= */
  var EX_BAL0 = 100, EX_AMT = [30, 120];
  var EX_BAL1 = EX_BAL0 - EX_AMT[0];               /* after the first payment */
  var EX_SHORT = EX_AMT[1] - EX_BAL1;              /* how much is missing */
  if (EX_BAL1 !== 70 || EX_SHORT !== 50 || !(EX_AMT[0] <= EX_BAL0) || !(EX_AMT[1] > EX_BAL1)) throw new Error('exceptions: data');
  var EX_FY = [240, 150, 60];                      /* main, checkout, pay (newest on top) */
  var EX_EX = 270;
  var EX_CHK = [EX_AMT[0] + ' > ' + EX_BAL0 + ' ? いいえ', EX_AMT[1] + ' > ' + EX_BAL1 + ' ? はい'];

  S.push({
    level: 'mid', id: 'exceptions', title: '例外：throw、catch、finally', pillar: '誤り', file: 'Checkout.java',
    tag: '<b>スロー</b>された例外はコールスタックを上り、最も近い一致する <b>catch</b> へジャンプします。<b>finally</b> は必ず実行されます。',
    code: [
      'class NoFunds extends Exception {',
      '    NoFunds(String m) { super(m); }',
      '}',
      'class Wallet {',
      '    int balance = ' + EX_BAL0 + ';',
      '    void pay(int amt) throws NoFunds {',
      '        if (amt > balance)',
      '            throw new NoFunds("short by "',
      '                + (amt - balance));',
      '        balance -= amt;',
      '    }',
      '}',
      'void checkout(int amt) throws NoFunds {',
      '    wallet.pay(amt);      // no catch here',
      '    print("paid " + amt);',
      '}',
      'try {',
      '    checkout(' + EX_AMT[0] + ');         // ok: ' + EX_BAL1 + ' left',
      '    checkout(' + EX_AMT[1] + ');        // throws',
      '} catch (NoFunds e) {',
      '    log(e.getMessage());  // short by ' + EX_SHORT,
      '} finally {',
      '    closeReceipt();       // always runs',
      '}'
    ].join('\n'),
    html: svg() +
      J('ex-st', 20, 16, '<span class="region-l">コールスタック</span>', { w: 400, h: 366, cls: 'region hidden' }) +
      J('ex-f2', 40, EX_FY[2], '<div class="hd">pay(<span' + ID('ex-a2') + '>' + EX_AMT[0] + '</span>)</div>' +
        '<div class="row"><span class="chip"' + ID('ex-chk') + '>' + EX_CHK[0] + '</span></div>', { w: 360, cls: 'card blue hidden' }) +
      J('ex-f1', 40, EX_FY[1], '<div class="hd">checkout(<span' + ID('ex-a1') + '>' + EX_AMT[0] + '</span>)</div>' +
        '<div class="row"><span class="chip">wallet.pay(amt)</span><span class="chip"' + ID('ex-pr') + '>print(…)</span></div>', { w: 360, cls: 'card blue hidden' }) +
      J('ex-f0', 40, EX_FY[0], '<div class="hd">main()</div>' +
        '<div class="row"><span class="chip purple"' + ID('ex-try') + '>try</span>' +
        '<span class="chip"' + ID('ex-catch') + '>catch (NoFunds e)</span>' +
        '<span class="chip"' + ID('ex-fin') + '>finally</span></div>', { w: 360, cls: 'card gray hidden' }) +
      J('ex-top', 44, 346, '↑ 最新の呼び出しが一番上', { cls: 'label hidden' }) +
      J('ex-err', EX_EX, EX_FY[2] + 8, '⚡ NoFunds', { cls: 'chip red hidden' }) +
      J('ex-wal', 450, 40, '<div class="hd">Wallet wallet</div>' +
        '<div class="field"><span>balance</span><b' + ID('ex-bal') + '>' + EX_BAL0 + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      J('ex-con', 450, 150, '<div class="hd">コンソール</div>' +
        '<div class="dop-m-ln hidden"' + ID('ex-o0') + '>paid ' + EX_AMT[0] + '</div>' +
        '<div class="dop-m-ln dop-m-lnr hidden"' + ID('ex-o1') + '>log: short by ' + EX_SHORT + '</div>' +
        '<div class="dop-m-ln dop-m-lng hidden"' + ID('ex-o2') + '>レシートを閉じた</div>', { w: 320, h: 150, cls: 'card gray hidden' }) +
      J('ex-skip', 450, 320, 'print("paid ' + EX_AMT[1] + '") はスキップ', { cls: 'badge amber hidden' }) +
      moral('ex-moral', 398, 'throw は最も近い一致する catch へジャンプし、finally は必ず実行される'),
    steps: [
      { line: 16, say: '<code>main()</code> が <code>try</code> ブロックを開始します。ウォレットの残高は ' + EX_BAL0 + '.', run: function (a) {
        a.show(p('ex-st ex-f0 ex-top ex-wal ex-con')); a.add(p('ex-try'), 'glow');
      }, wait: 2400 },
      { line: [17, 12, 13, 5, 6, 9], say: '<code>checkout(' + EX_AMT[0] + ')</code> → <code>pay(' + EX_AMT[0] + ')</code>. ' + EX_AMT[0] + ' は ' + EX_BAL0 + '以下なので、残高は <b>' + EX_BAL1 + '</b>.', run: function (a) {
        a.rm(p('ex-try'), 'glow');
        a.show(p('ex-f1')); a.later(400, function () { a.show(p('ex-f2')); });
        a.later(1000, function () { a.set(p('ex-bal'), String(EX_BAL1)); });
      }, wait: 2800 },
      { line: [14, 17], say: 'どちらの呼び出しも正常に戻り、「paid ' + EX_AMT[0] + '」が出力されて、それぞれのフレームがスタックから外れます。', run: function (a) {
        a.hide(p('ex-f2')); a.later(300, function () { a.hide(p('ex-f1')); a.show(p('ex-o0')); });
      }, wait: 2400 },
      { line: [18, 12, 13, 5, 6], say: '次は <code>checkout(' + EX_AMT[1] + ')</code> → <code>pay(' + EX_AMT[1] + ')</code>。今回は ' + EX_AMT[1] + ' > 残高 ' + EX_BAL1 + '.', run: function (a) {
        a.text(p('ex-a1 ex-a2'), String(EX_AMT[1])); a.text(p('ex-chk'), EX_CHK[1]); tone(a, 'ex-chk', 'red');
        a.show(p('ex-f1')); a.later(400, function () { a.show(p('ex-f2')); });
      }, wait: 2600 },
      { line: [7, 8], say: '<code>throw</code> がメッセージ “short by ' + EX_SHORT + '” (' + EX_AMT[1] + ' − ' + EX_BAL1 + ') の NoFunds 例外を作成します。<code>balance -= amt</code> は実行されません。', run: function (a) {
        tone(a, 'ex-f2', 'red'); a.show(p('ex-err')); a.flash(p('ex-err'));
        a.flash(p('ex-bal'));
      }, wait: 3000 },
      { line: [5, 10], say: '<code>pay()</code> には catch がないため、例外はすぐにこのメソッドを抜けます。そのフレームは破棄されます。', run: function (a) {
        a.hide(p('ex-f2')); a.move(p('ex-err'), EX_EX, EX_FY[1] + 8); tone(a, 'ex-f1', 'red');
      }, wait: 2600 },
      { line: [12, 13, 14], say: '<code>checkout()</code> にも catch はありません。その <code>print</code> は<b>スキップ</b>され、例外はさらに上っていきます。', run: function (a) {
        a.add(p('ex-pr'), 'dop-m-strike'); a.show(p('ex-skip'));
        a.later(700, function () { a.hide(p('ex-f1')); a.move(p('ex-err'), EX_EX, EX_FY[0] + 8); });
      }, wait: 2900 },
      { line: [19, 20], say: '<code>main()</code> には<b>この型</b>の catch があります。ここで例外が止まり、メッセージが記録されます。', run: function (a) {
        tone(a, 'ex-catch ex-err', 'green'); a.add(p('ex-catch'), 'glow'); a.show(p('ex-o1'));
      }, wait: 2700 },
      { line: [21, 22], say: '<code>finally</code> は例外の有無にかかわらず実行されます。ファイル、接続、レシートを閉じる場所です。', run: function (a) {
        a.rm(p('ex-catch'), 'glow'); tone(a, 'ex-fin', 'amber'); a.add(p('ex-fin'), 'glow'); a.show(p('ex-o2'));
      }, wait: 2900 },
      { say: 'エラーは意味のある対処ができる場所で処理し、後片付けは finally で行いましょう。', run: function (a) {
        a.rm(p('ex-fin'), 'glow'); a.show(p('ex-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M3. Immutability ======================= */
  var IM_P0 = 500, IM_Q = 0, IM_ADD = 250;
  var IM_B = IM_P0 + IM_ADD;
  var IM_IN = ['new', 'sale'], IM_VIP = 'vip';
  var IM_TAGS = IM_IN.slice();                    /* List.copyOf: a separate copy */
  var IM_IN2 = IM_IN.concat([IM_VIP]);
  if (IM_B !== 750 || IM_TAGS.length !== 2 || IM_IN2.length !== 3) throw new Error('immutability: data');
  var imChips = function (arr, t) { return arr.map(function (s) { return '<span class="chip ' + t + '">"' + s + '"</span>'; }).join(''); };

  S.push({
    level: 'mid', id: 'immutability', title: 'イミュータブルなオブジェクト', pillar: '安全な状態', file: 'Money.java',
    tag: '<b>イミュータブル</b>なオブジェクトは生成後に一切変わらないため、どのコードからでも安全に共有できます。',
    code: [
      '// ✗ mutable: a shared object can change',
      'class Price { int cents; }',
      'Price p = new Price(); p.cents = ' + IM_P0 + ';',
      'Price q = p;          // same object!',
      'q.cents = ' + IM_Q + ';          // p.cents is ' + IM_Q + ' too',
      '',
      '// ✓ immutable: final fields, no setters',
      'final class Money {',
      '    private final int cents;',
      '    Money(int c) { cents = c; }',
      '    int cents() { return cents; }',
      '    Money plus(int c) {',
      '        return new Money(cents + c);',
      '    }',
      '}',
      'Money a = new Money(' + IM_P0 + ');',
      'Money b = a.plus(' + IM_ADD + ');  // a new object',
      '// a is still ' + IM_P0 + ', b is ' + IM_B,
      '',
      '// collections: copy, then freeze',
      'List<String> tags = List.copyOf(input);',
      'input.add("' + IM_VIP + '");   // tags not affected',
      'tags.add("x");      // throws: read-only'
    ].join('\n'),
    html: svg(
      W('im-wp', 'M 136 76 C 180 76, 180 104, 218 104') +
      W('im-wq', 'M 136 146 C 180 146, 180 122, 218 122') +
      W('im-wa', 'M 520 70 L 592 70') +
      W('im-wb', 'M 520 160 L 592 160') +
      W('im-wc', 'M 276 316 L 436 316')) +
      J('im-l', 20, 16, '<span class="region-l">✗ ミュータブル</span>', { w: 370, h: 210, cls: 'region hidden' }) +
      J('im-r', 410, 16, '<span class="region-l">✓ イミュータブル</span>', { w: 370, h: 210, cls: 'region hidden' }) +
      J('im-c', 20, 240, '<span class="region-l">コレクション</span>', { w: 760, h: 142, cls: 'region hidden' }) +
      /* mutable */
      J('im-p', 44, 60, 'Price p', { w: 92, cls: 'chip big blue hidden' }) +
      J('im-q', 44, 130, 'Price q', { w: 92, cls: 'chip big purple hidden' }) +
      J('im-po', 220, 72, '<div class="hd">Price</div>' +
        '<div class="field"><span>cents</span><b' + ID('im-pc') + '>' + IM_P0 + '</b></div>', { w: 150, cls: 'card gray hidden' }) +
      J('im-bad', 44, 186, 'p.cents も ' + IM_Q + ' に：p には誰も触れていないのに', { cls: 'badge red hidden' }) +
      /* immutable */
      J('im-a', 430, 54, 'Money a', { w: 90, cls: 'chip big blue hidden' }) +
      J('im-b', 430, 144, 'Money b', { w: 90, cls: 'chip big green hidden' }) +
      J('im-ao', 596, 40, '<div class="hd">Money</div>' +
        '<div class="field"><span>🔒 cents</span><b>' + IM_P0 + '</b></div>', { w: 172, cls: 'card blue hidden' }) +
      J('im-bo', 596, 132, '<div class="hd">Money</div>' +
        '<div class="field"><span>🔒 cents</span><b>' + IM_B + '</b></div>', { w: 172, cls: 'card green hidden' }) +
      J('im-ok', 430, 192, '✓ a はまだ ' + IM_P0, { cls: 'badge green hidden' }) +
      /* collections */
      J('im-in', 44, 274, '<div class="hd">input · サイズ <span' + ID('im-ins') + '>' + IM_IN.length + '</span></div>' +
        '<div class="row">' + imChips(IM_IN, 'blue') + '<span class="chip amber hidden"' + ID('im-vip') + '>"' + IM_VIP + '"</span></div>', { w: 232, cls: 'card blue hidden' }) +
      J('im-cp', 296, 290, 'List.copyOf', { cls: 'label hidden' }) +
      J('im-tg', 440, 274, '<div class="hd">🔒 tags · サイズ ' + IM_TAGS.length + '</div>' +
        '<div class="row">' + imChips(IM_TAGS, 'green') + '</div>', { w: 200, cls: 'card green hidden' }) +
      J('im-x', 654, 302, '✗ 読み取り専用', { cls: 'badge red hidden' }) +
      moral('im-moral', 398, 'イミュータブルなオブジェクトは変わらないので、共有はいつでも安全'),
    steps: [
      { line: [1, 2], say: 'ミュータブルな <code>Price</code> オブジェクトが ' + IM_P0 + ' セントを保持しています。変数 <code>p</code> がそれを指しています。', run: function (a) {
        a.show(p('im-l im-p im-po')); a.draw(p('im-wp'));
      }, wait: 2400 },
      { line: 3, say: '<code>q = p</code> がコピーするのはオブジェクトではなく<b>参照</b>です。2 つの名前が同じ Price を指すようになります。', run: function (a) {
        a.show(p('im-q')); a.draw(p('im-wq'));
      }, wait: 2400 },
      { line: 4, say: '<code>q</code> を持つコードが cents を ' + IM_Q + 'に変えると、<code>p</code> から見ても ' + IM_Q + ' になります。離れた場所の変更が「自分の」データを壊しました。', run: function (a) {
        a.send(P + 'im-q', P + 'im-pc', String(IM_Q), 'bad');
        a.later(750, function () { a.set(p('im-pc'), String(IM_Q)); tone(a, 'im-po', 'red'); a.flash(p('im-po'), 'shake'); a.show(p('im-bad')); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10], say: '<b>イミュータブル</b>なクラス：<code>final</code> クラス、<code>private final</code> フィールド、setter なし。一度生成した Money は二度と変わりません。', run: function (a) {
        a.show(p('im-r im-a im-ao')); a.draw(p('im-wa'));
      }, wait: 2800 },
      { line: [11, 12, 16], say: '<code>plus(' + IM_ADD + ')</code> は <code>a</code> に触れず、<b>新しい</b> Money を返します。その値は ' + IM_B + '.', run: function (a) {
        a.send(P + 'im-ao', P + 'im-bo', '+' + IM_ADD, 'ok');
        a.later(700, function () { a.spawn(P + 'im-bo', P + 'im-ao'); });
        a.later(1100, function () { a.show(p('im-b')); a.draw(p('im-wb')); });
      }, wait: 2900 },
      { line: [15, 17], say: '<code>a</code> は ' + IM_P0 + 'のままなので、先にコピーを作らなくても、どのメソッドやスレッドにも渡せます。', run: function (a) {
        a.show(p('im-ok')); a.add(p('im-ao'), 'glow');
      }, wait: 2700 },
      { line: [19, 20], say: 'コレクションでは、<code>List.copyOf</code> が入力リストの<b>読み取り専用コピー</b>を作ります。', run: function (a) {
        a.rm(p('im-ao'), 'glow');
        a.show(p('im-c im-in im-cp')); a.draw(p('im-wc'));
        a.later(600, function () { a.show(p('im-tg')); });
      }, wait: 2800 },
      { line: 21, say: 'その後、誰かが input に「' + IM_VIP + '」を追加します。<code>tags</code> は別のコピーなので、要素数は ' + IM_TAGS.length + ' 個のままです。', run: function (a) {
        a.show(p('im-vip')); a.set(p('im-ins'), String(IM_IN2.length)); a.add(p('im-tg'), 'glow');
      }, wait: 2800 },
      { line: 22, say: 'そして <code>tags</code> 自体は誰も変更できません。<code>add()</code> は UnsupportedOperationException をスローします。', run: function (a) {
        a.rm(p('im-tg'), 'glow');
        a.send(P + 'im-cp', P + 'im-tg', '"x"', 'bad');
        a.later(750, function () { a.flash(p('im-tg'), 'shake'); a.show(p('im-x')); });
      }, wait: 2800 },
      { say: '変更する必要のない状態はイミュータブルにしましょう。そうすれば守るべきものがなくなります。', run: function (a) {
        a.show(p('im-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M4. SOLID: Liskov substitution ======================= */
  var LV_W = 5, LV_H = 4, LV_U = 17;              /* resize() arguments; px per unit on stage */
  /* run resize() on a Rect and on a Square: returns the (w, h) after each setter */
  var lvRun = function (square) {
    var s = { w: 0, h: 0 }, out = [];
    if (square) { s.w = s.h = LV_W; } else { s.w = LV_W; }
    out.push({ w: s.w, h: s.h });
    if (square) { s.w = s.h = LV_H; } else { s.h = LV_H; }
    out.push({ w: s.w, h: s.h });
    return out;
  };
  var LV_R = lvRun(false), LV_S = lvRun(true);
  var LV_EXP = LV_W * LV_H;
  var LV_RA = LV_R[1].w * LV_R[1].h, LV_SA = LV_S[1].w * LV_S[1].h;
  if (LV_EXP !== 20 || LV_RA !== 20 || LV_SA !== 16 || LV_S[0].w !== 5 || LV_S[1].w !== 4) throw new Error('liskov-substitution: data');
  var lvPanel = function (k, title) {
    var c = k ? 'b' : 'a';
    return '<div class="hd"' + ID('lv-' + c + 'h') + '>' + title + '</div>' +
      '<div class="dop-m-read">w <b' + ID('lv-' + c + 'w') + '>0</b> · h <b' + ID('lv-' + c + 'h2') + '>0</b> · 面積 <b' + ID('lv-' + c + 'a') + '>0</b></div>' +
      '<div class="dop-m-shape"' + ID('lv-' + c + 's') + '></div>';
  };
  var lvShow = function (a, c, st) {
    a.set(p('lv-' + c + 'w'), String(st.w)); a.set(p('lv-' + c + 'h2'), String(st.h));
    a.css(p('lv-' + c + 's'), 'width', st.w * LV_U + 'px'); a.css(p('lv-' + c + 's'), 'height', st.h * LV_U + 'px');
  };

  S.push({
    level: 'mid', id: 'liskov-substitution', title: 'SOLID：リスコフの置換原則', pillar: 'SOLID · L', file: 'Shapes.java',
    tag: 'サブクラスは親が使える<b>あらゆる場所</b>で動作しなければなりません。振る舞いを追加してもよいですが、親の約束を破ってはいけません。',
    code: [
      'class Rect {',
      '    protected int w, h;',
      '    void setWidth(int x)  { w = x; }',
      '    void setHeight(int y) { h = y; }',
      '    int area() { return w * h; }',
      '}',
      'class Square extends Rect {  // is-a?',
      '    void setWidth(int x)  { w = h = x; }',
      '    void setHeight(int y) { w = h = y; }',
      '}',
      'void resize(Rect r) {',
      '    r.setWidth(' + LV_W + ');',
      '    r.setHeight(' + LV_H + ');',
      '    assert r.area() == ' + LV_EXP + '; // Rect\'s promise',
      '}',
      'resize(new Rect());    // ' + LV_W + ' × ' + LV_H + ' = ' + LV_RA + ' ✓',
      'resize(new Square());  // ' + LV_H + ' × ' + LV_H + ' = ' + LV_SA + ' ✗',
      '',
      '// ✓ fix: replace the classes above',
      'interface Shape { int area(); }',
      'record Rect(int w, int h) implements Shape',
      '    { public int area() { return w * h; } }',
      'record Square(int s) implements Shape',
      '    { public int area() { return s * s; } }'
    ].join('\n'),
    html: svg(W('lv-wx', 'M 135 196 L 135 150', { marker: 'm-tri' })) +
      J('lv-rc', 30, 30, '<div class="hd">class Rect</div>' +
        '<div class="field"><span>setWidth</span><i>w のみ</i></div>' +
        '<div class="field"><span>setHeight</span><i>h のみ</i></div>', { w: 210, cls: 'card blue hidden' }) +
      J('lv-isa', 146, 160, 'extends · is-a？', { cls: 'label hidden' }) +
      J('lv-sc', 30, 198, '<div class="hd">class Square</div>' +
        '<div class="field"><span>setWidth</span><i>w = h</i></div>' +
        '<div class="field"><span>setHeight</span><i>w = h</i></div>', { w: 210, cls: 'card purple hidden' }) +
      J('lv-fn', 268, 30, '<div class="hd">resize(Rect r)</div>' +
        '<div class="field"><span>setWidth</span><b>' + LV_W + '</b></div>' +
        '<div class="field"><span>setHeight</span><b>' + LV_H + '</b></div>' +
        '<div class="field"><span>期待する面積</span><b>' + LV_EXP + '</b></div>', { w: 222, cls: 'card amber hidden' }) +
      J('lv-pr', 268, 194, 'Rect の約束：幅を設定しても高さは変わらない。', { w: 222, cls: 'dop-m-note hidden' }) +
      J('lv-broke', 268, 300, '✗ Square は Rect の代わりにならない', { cls: 'badge red hidden' }) +
      /* result panels */
      J('lv-pa', 520, 30, lvPanel(0, 'resize(new Rect())'), { w: 260, h: 170, cls: 'card gray hidden' }) +
      J('lv-pb', 520, 214, lvPanel(1, 'resize(new Square())'), { w: 260, h: 170, cls: 'card gray hidden' }) +
      J('lv-ra', 660, 150, '✓ ' + LV_RA + ' = ' + LV_EXP, { cls: 'badge green hidden' }) +
      J('lv-rb', 660, 334, '✗ ' + LV_SA + ' ≠ ' + LV_EXP, { cls: 'badge red hidden' }) +
      J('lv-rb2', 660, 334, '✓ ' + LV_SA, { cls: 'badge green hidden' }) +
      /* the fix */
      J('lv-fix', 30, 30, '<div class="hd">«interface» Shape</div>' +
        '<div class="field"><span>int area()</span><i>唯一の約束</i></div>', { w: 460, cls: 'card blueprint purple hidden' }) +
      J('lv-r1', 30, 130, '<div class="hd">record Rect(' + LV_W + ', ' + LV_H + ')</div>' +
        '<div class="field"><span>area()</span><b>' + LV_RA + '</b></div>', { w: 222, cls: 'card blue hidden' }) +
      J('lv-r2', 268, 130, '<div class="hd">record Square(' + LV_H + ')</div>' +
        '<div class="field"><span>area()</span><b>' + LV_SA + '</b></div>', { w: 222, cls: 'card green hidden' }) +
      J('lv-ok', 30, 236, 'setter なし：サブタイプが破れるものがない', { cls: 'badge green hidden' }) +
      moral('lv-moral', 398, 'サブクラスは親のすべての約束を守らなければならない'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: '<code>Rect</code> には独立した 2 つの setter があります。幅を設定しても高さは変わりません。', run: function (a) {
        a.show(p('lv-rc'));
      }, wait: 2500 },
      { line: [6, 7, 8], say: '数学では正方形は長方形の<i>一種</i>なので、<code>Square extends Rect</code> とし、どの setter でも 2 辺を等しく保ちます。', run: function (a) {
        a.show(p('lv-sc lv-isa')); a.draw(p('lv-wx'));
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 14], say: '<code>resize()</code> はどんな Rect も受け取り、Rect の約束を信頼します：幅 ' + LV_W + '、高さ ' + LV_H + '、面積 ' + LV_EXP + '.', run: function (a) {
        a.show(p('lv-fn lv-pr'));
      }, wait: 2800 },
      { line: [15, 11, 12, 13], say: '本物の Rect の場合： ' + LV_W + ' × ' + LV_H + ' = <b>' + LV_RA + '</b>。約束は守られます。', run: function (a) {
        a.show(p('lv-pa'));
        a.later(300, function () { lvShow(a, 'a', LV_R[0]); });
        a.later(900, function () { lvShow(a, 'a', LV_R[1]); a.set(p('lv-aa'), String(LV_RA)); a.show(p('lv-ra')); tone(a, 'lv-pa', 'green'); });
      }, wait: 2900 },
      { line: [16, 11, 7], say: 'Square の場合：<code>setWidth(' + LV_W + ')</code> で<b>両方</b>の辺が ' + LV_S[0].w + '…', run: function (a) {
        a.show(p('lv-pb')); tone(a, 'lv-sc', 'purple'); a.add(p('lv-sc'), 'glow');
        a.later(400, function () { lvShow(a, 'b', LV_S[0]); });
      }, wait: 2600 },
      { line: [12, 8], say: '…次に <code>setHeight(' + LV_H + ')</code> で両方の辺が ' + LV_S[1].h + 'にします。<code>resize()</code> の知らないところで幅が変わりました。', run: function (a) {
        lvShow(a, 'b', LV_S[1]); a.flash(p('lv-bw'));
      }, wait: 2800 },
      { line: [13, 16], say: 'area() は ' + LV_SA + 'で、 ' + LV_EXP + 'ではないため、assert は失敗します。Square は Rect の<b>代わりに使えません</b>。この継承は LSP に違反しています。', run: function (a) {
        a.rm(p('lv-sc'), 'glow');
        a.set(p('lv-ba'), String(LV_SA)); a.show(p('lv-rb lv-broke')); tone(a, 'lv-pb', 'red'); a.flash(p('lv-pb'), 'shake');
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22, 23], say: '修正：誤った is-a 関係をやめます。どちらの図形も <code>Shape</code> を実装し、Shape が約束するのは <code>area()</code> だけで、どちらにも setter はありません。', run: function (a) {
        a.hide(p('lv-rc lv-sc lv-isa lv-fn lv-pr lv-broke lv-rb')); a.rm(p('lv-wx'), 'drawn');
        a.show(p('lv-fix'));
        a.later(400, function () { a.show(p('lv-r1 lv-r2 lv-ok')); });
      }, wait: 3000 },
      { line: [21, 23], say: '' + LV_RA + ' と ' + LV_SA + ' は、どちらもそれぞれの図形として正しい値です。<code>Shape</code> を受け取るコードは、どちらでも動作するようになりました。', run: function (a) {
        a.text(p('lv-ah'), 'new Rect(' + LV_W + ', ' + LV_H + ')'); a.text(p('lv-bh'), 'new Square(' + LV_H + ')');
        tone(a, 'lv-pb', 'green'); a.show(p('lv-rb2')); a.add(p('lv-pa lv-pb'), 'glow');
      }, wait: 3000 },
      { say: 'サブタイプが約束を弱める必要があるなら、それは本当のサブタイプではありません。代わりにインターフェースを共有しましょう。', run: function (a) {
        a.rm(p('lv-pa lv-pb'), 'glow'); a.show(p('lv-moral'));
      }, wait: 3500 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes for the intermediate lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'solid-principles': {
      facts: [
        ['SOLID', '5 つの設計原則：<b>S</b>（単一責任）、<b>O</b>（開放閉鎖）、<b>L</b>（リスコフの置換）、<b>I</b>（インターフェース分離）、<b>D</b>（依存性逆転）。'],
        ['S', 'クラスの変更理由は 1 つであるべきです。つまり、そのクラスに変更を求める人々のグループは 1 つだけです。'],
        ['O', 'ソフトウェアは拡張に対して開き、修正に対して閉じているべきです。テスト済みのコードを編集する代わりに、新しいクラスを追加します。'],
        ['決め方', 'インターフェースと小さなクラスを使います。新しいルールは新しい実装になります。たとえば関数型インターフェースに対するラムダです。']
      ],
      pitfalls: [
        '分割しすぎ：1 クラス 1 メソッドではコードを追いにくくなります。行数ではなく変更理由でまとめましょう。',
        '来ない変更のために「拡張ポイント」を作ること。インターフェースは 2 つ目のケースが現れたときに追加しましょう。',
        '型コードに対する長い <code>if/else</code> や <code>switch</code> は、そのクラスが修正に対して閉じていないサインです。'
      ],
      uses: [
        '価格計算エンジン：割引や税のルールを、それぞれ小さなクラスにします。',
        'レポート出力：<code>CsvExporter</code>、<code>PdfExporter</code> を 1 つの <code>Exporter</code> インターフェースの背後に置きます。',
        'プラグインシステム：アプリはコアを再コンパイルせずに新機能を読み込みます。'
      ],
      interview: [
        { q: '「変更理由は 1 つ」とはどういう意味ですか？', a: 'クラスは 1 つのアクター（関心事）に仕えるべきです。財務、デザイン、運用の各担当が同じクラスの編集を求めるなら、そのクラスには 3 つの責務があり、分割すべきです。' },
        { q: '既存のコードを編集せずに新しい振る舞いを追加するには？', a: 'インターフェースに依存し、新しい実装（新しいクラスやラムダ）を追加します。呼び出し側のコードは変わりません。これが開放閉鎖の原則です。' },
        { q: 'インターフェース分離の原則は SOLID に何を加えますか？', a: 'クライアントは使わないメソッドに依存すべきではありません。1 つの大きなインターフェースより、小さなインターフェースを複数用意します。' }
      ]
    },

    'exceptions': {
      facts: [
        ['検査例外', '<code>Exception</code> のサブクラス（<code>RuntimeException</code> 以外）：コンパイラが catch するか <code>throws</code> で宣言するよう強制します。'],
        ['非検査例外', '<code>RuntimeException</code> とそのサブクラス（<code>NullPointerException</code> など）：通常はプログラミングのバグです。'],
        ['伝播', '捕捉されない例外は各メソッドをすぐに抜け、最初に一致する <code>catch</code> までコールスタックを上っていきます。'],
        ['finally', 'try（と catch）の後に、例外がスローされたかどうかにかかわらず実行されます。try-with-resources はリソースを自動で閉じます。']
      ],
      pitfalls: [
        '空の <code>catch {}</code> はエラーを隠します。少なくともログに残すか、伝播させましょう。',
        'あらゆる場所で <code>Exception</code> を catch すると、想定外のバグまで握りつぶしてしまいます。',
        '<code>finally</code> から return すると、伝播中だった例外が破棄されます。',
        '命名：Java の慣例では、例外クラス名の末尾を「Exception」にします（例：<code>NoFundsException</code>）。'
      ],
      uses: [
        '入力の検証：不正な引数には <code>IllegalArgumentException</code> をスローします。',
        '業務ルール：独自の <code>InsufficientFundsException</code> が呼び出し側に詳細を伝えます。',
        'リソース：<code>try (var in = new FileInputStream(f)) { … }</code> は必ずファイルを閉じます。'
      ],
      interview: [
        { q: '検査例外と非検査例外の違いは？', a: '検査例外は catch するか宣言する必要があり、呼び出し側が対処できる想定内の失敗（I/O、業務ルール）に使います。非検査例外は RuntimeException を継承し、通常はバグを示します。' },
        { q: 'finally が実行されないのはどんなとき？', a: 'ほぼ必ず実行されます。例外は、JVM の終了（<code>System.exit</code>）、スレッドの強制終了、マシンのクラッシュです。' },
        { q: '例外はどこで catch すべきですか？', a: '意味のある対処ができる場所です：リトライ、デフォルト値の使用、ユーザーへの通知など。それができないなら、対処できる層まで伝播させます。' }
      ]
    },

    'immutability': {
      facts: [
        ['手順', '<code>final</code> クラス、<code>private final</code> フィールド、setter なし、すべてをコンストラクタで設定します。'],
        ['変更', '<code>plus()</code> のようなメソッドは、自分自身を変更せず<b>新しい</b>オブジェクトを返します。'],
        ['レコード', '<code>record Money(int cents) {}</code> は、final フィールド、コンストラクタ、<code>equals</code>、<code>hashCode</code> を 1 行で提供します。'],
        ['コレクション', '<code>List.copyOf</code>、<code>List.of</code>、<code>Map.of</code> は変更不可のコレクションを作ります。']
      ],
      pitfalls: [
        'ミュータブルなリストを保持する <code>final</code> フィールドは、リスト経由でまだ変更できます。防御的にコピーしましょう。',
        '<code>Collections.unmodifiableList(x)</code> は読み取り専用の<b>ビュー</b>にすぎません。<code>x</code> への変更はそのまま見えます。',
        'getter から内部の配列やリストを返すと、呼び出し側がオブジェクトを変更できてしまいます。'
      ],
      uses: [
        '<code>String</code>、<code>Integer</code>、<code>LocalDate</code>、<code>BigDecimal</code> はすべてイミュータブルです。',
        'Map のキーや Set の要素：ハッシュコードが決して変わってはいけません。',
        'ロックなしでスレッド間でデータを共有する。'
      ],
      interview: [
        { q: 'イミュータブルなオブジェクトがスレッドセーフなのはなぜですか？', a: '生成後に状態が変わらないため、スレッドが更新途中のオブジェクトを見ることはなく、ロックも不要です。' },
        { q: 'List フィールドを持つクラスをイミュータブルにするには？', a: 'コンストラクタでリストをコピーし（<code>List.copyOf</code>）、private かつ final にして、ミュータブルな形では決して公開しません。' },
        { q: 'イミュータビリティのコストは？', a: '変更のたびに新しいオブジェクトが作られます。通常は安価ですが、更新が多い場合はミュータブルなビルダーを使い、最後に結果を固定します。' }
      ]
    },

    'liskov-substitution': {
      facts: [
        ['ルール', 'S が T のサブタイプなら、T を使うコードは S を渡されても正しく動作しなければなりません。'],
        ['契約', 'サブタイプは親より多くを要求したり（より強い事前条件）、少なく約束したり（より弱い事後条件）してはいけません。'],
        ['テスト', '親のテストをサブクラスに対して実行します。1 つでも失敗すれば、その is-a は誤りです。'],
        ['SOLID', '「L」です。継承が安全かどうかを決めます。通常の逃げ道はコンポジションです。']
      ],
      pitfalls: [
        'メソッドをオーバーライドして <code>UnsupportedOperationException</code> をスローすると、親を信頼していた呼び出し側が壊れます。',
        '<code>instanceof</code> で特定のサブクラスを特別扱いするのは、階層が LSP に違反しているサインです。',
        '現実世界の「is a」（正方形は長方形）が、コード上の「is a」になるとは限りません。決めるのは振る舞いです。'
      ],
      uses: [
        'コレクション：<code>List</code> が期待される場所では、どの <code>List</code> 実装でも動作します。',
        'プラグインのインターフェース：すべての <code>PaymentGateway</code> が同じ契約を守らなければなりません。',
        'テストダブル：偽のリポジトリは本物と同じように振る舞わなければ、テストの意味がありません。'
      ],
      interview: [
        { q: 'Square extends Rectangle が LSP に違反するのはなぜですか？', a: 'Rectangle は辺を独立して設定できると約束しています。Square は 2 辺を一緒に変える必要があるため、その約束に頼るコードは誤った面積を得ます。' },
        { q: 'LSP 違反はどう直しますか？', a: '誤った継承を取り除きます。両方の型が完全に守れる小さなインターフェースを共有するか、コンポジションを使います。' },
        { q: 'LSP は契約による設計とどう関係しますか？', a: 'サブタイプは事前条件を弱め、事後条件を強めることはできますが、その逆はできません。また親の不変条件を守らなければなりません。' }
      ]
    }
  });
})();
