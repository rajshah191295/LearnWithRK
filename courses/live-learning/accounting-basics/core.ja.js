/* Accounting & Finance for Non-finance People track: Foundations lessons (level 'core'):
 * the three statements, reading a P&L, the balance sheet, and profit vs cash.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes(): ['key', 'text'] pairs, so translations never break the lookup).
 * Every step paints its full end state (st.paint shows exactly the listed items), so a deep link lands on the
 * same picture as playback. Every number on stage comes from the data arrays, with checks that throw.
 * Every class and id starts with taccounting- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* notes panel from ['key', 'line'] pairs; at('k1', 'k2') -> line indexes (throws on a missing key) */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* one lesson's stage: items start hidden; paint(a, 'k1 k2') shows exactly those keys */
  var stage = function (pre) {
    var keys = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); }
    };
    return st;
  };
  var yen = function (v) {
    var s = String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + '¥' + s;
  };
  var sgn = function (v) { return v === 0 ? '¥0' : (v > 0 ? '+' : '') + yen(v); };
  var m1 = function (v) { return (v < 0 ? '−' : '') + '¥' + Math.abs(v).toFixed(1) + 'M'; };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };
  var keysUpTo = function (n, pre) { var o = []; for (var i = 0; i < n; i++) pre.forEach(function (p) { o.push(p + i); }); return o.join(' '); };

  /* waterfall chart: bars [{ label, from, to, kind: 'total' | 'step', tone }] in ¥M */
  var waterfall = function (st, bars, o) {
    return bars.map(function (b, i) {
      var lo = Math.min(b.from, b.to), hi = Math.max(b.from, b.to);
      var x = o.x0 + i * o.dx, top = o.base - hi * o.k, h = Math.max(3, (hi - lo) * o.k);
      var v = b.kind === 'total' ? m1(b.to) : (b.to > b.from ? '+' : '−') + Math.abs(b.to - b.from).toFixed(1);
      return st.I('b' + i, x + (o.dx - o.bw) / 2, top, '', { w: o.bw, h: h, cls: 'taccounting-bar ' + b.tone }) +
        st.I('v' + i, x, top - 19, v, { w: o.dx, cls: 'taccounting-val' }) +
        st.I('l' + i, x, o.base + 6, b.label, { w: o.dx, cls: 'taccounting-lbl' });
    }).join('');
  };

  var S = [];

  /* ======================= 1. The Three Statements ======================= */
  (function () {
    var st = stage('taccounting-c1-');
    var N = notes('three-statements', [
      ['t', '# 3つの財務諸表'],
      ['t2', '1つの事業、3つの問い'],
      ['', ''],
      ['pl', '# 損益計算書（P&L）'],
      ['pl1', '- 期間を対象にする：1か月、四半期、1年'],
      ['pl2', '- 売上 − コスト = 利益'],
      ['', ''],
      ['bs', '# 貸借対照表'],
      ['bs1', '- ある1日のスナップショット'],
      ['bs2', '- 資産 = 負債 + 純資産'],
      ['', ''],
      ['cf', '# キャッシュ・フロー計算書'],
      ['cf1', '- 期間中の実際の現金の出入り'],
      ['cf2', '- 営業 · 投資 · 財務'],
      ['', ''],
      ['ev', '# 今月のHoshi Coffee'],
      ['ev1', '- 豆を¥300,000で掛け売り（原価¥120,000）'],
      ['ev2', '- 1週間後にカフェが支払う'],
      ['ev3', '- ¥200,000のグラインダーを現金で買う'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 利益 ≠ 現金：3つをあわせて読む']
    ]);
    /* events in yen: P&L (rev, cost), balance sheet changes, cash flow groups */
    var E = [
      { rev: 300000, cost: 120000, cash: 0, recv: 300000, inv: -120000, equip: 0, op: 0, invest: 0, fin: 0 },
      { rev: 0, cost: 0, cash: 300000, recv: -300000, inv: 0, equip: 0, op: 300000, invest: 0, fin: 0 },
      { rev: 0, cost: 0, cash: -200000, recv: 0, inv: 0, equip: 200000, op: 0, invest: -200000, fin: 0 }
    ];
    var sum = function (n) {
      var s = { rev: 0, cost: 0, cash: 0, recv: 0, inv: 0, equip: 0, op: 0, invest: 0, fin: 0 };
      for (var i = 0; i < n; i++) for (var k in s) s[k] += E[i][k];
      s.profit = s.rev - s.cost; s.eq = s.profit; s.net = s.op + s.invest + s.fin;
      return s;
    };
    E.forEach(function (e) {
      if (e.cash + e.recv + e.inv + e.equip !== e.rev - e.cost || e.cash !== e.op + e.invest + e.fin) throw new Error('three-statements: event does not balance');
    });
    var END = sum(3);
    if (END.profit !== 180000 || END.net !== 100000 || END.cash !== 100000 || sum(1).cash !== 0) throw new Error('three-statements: data drifted');

    var F = [['rev', 'pl'], ['cost', 'pl'], ['profit', 'pl'], ['cash', 'bs'], ['recv', 'bs'], ['inv', 'bs'], ['equip', 'bs'], ['eq', 'bs'], ['op', 'cf'], ['invest', 'cf'], ['fin', 'cf'], ['net', 'cf']];
    var fld = function (k, label) { return '<div class="field"><i>' + label + '</i><b id="taccounting-c1-f-' + k + '">¥0</b></div>'; };
    var setAll = function (a, n) {
      var s = sum(n);
      F.forEach(function (f) {
        var v = f[0] === 'cost' ? -s.cost : s[f[0]];
        var id = 'taccounting-c1-f-' + f[0];
        a.text(id, sgn(v)); a.rm(id, 'taccounting-pos taccounting-neg');
        if (v > 0) a.add(id, 'taccounting-pos'); else if (v < 0) a.add(id, 'taccounting-neg');
      });
    };
    var CARDS = 'pl bs cf';
    S.push({
      level: 'core', id: 'three-statements', title: '3つの財務諸表', pillar: '全体像', file: 'three-statements.md',
      tag: '<b>損益計算書（P&amp;L）</b>、<b>貸借対照表</b>、<b>キャッシュ・フロー計算書</b>：1つの事業を3つの角度から見ます。',
      code: N.code,
      html:
        st.I('ev', 200, 14, '<div class="hd">今月</div><div class="taccounting-note" id="taccounting-c1-evt">Hoshi Coffeeが帳簿を開きます。</div>', { w: 400, cls: 'card amber' }) +
        st.I('pl', 18, 96, '<div class="hd">損益計算書</div><div class="taccounting-q">もうかった？</div>' +
          fld('rev', '売上高') + fld('cost', '売上原価') + fld('profit', '利益'), { w: 236, cls: 'card blue taccounting-c1-card' }) +
        st.I('bs', 282, 96, '<div class="hd">貸借対照表（増減）</div><div class="taccounting-q">何を持ち、何を借りている？</div>' +
          fld('cash', '現金') + fld('recv', '売掛金') + fld('inv', '在庫') + fld('equip', '設備') + fld('eq', '純資産'), { w: 236, cls: 'card purple taccounting-c1-card' }) +
        st.I('cf', 546, 96, '<div class="hd">キャッシュ・フロー</div><div class="taccounting-q">現金はどこへ行った？</div>' +
          fld('op', '営業') + fld('invest', '投資') + fld('fin', '財務') + fld('net', '現金の増減'), { w: 236, cls: 'card green taccounting-c1-card' }) +
        st.I('gap', 546, 330, '<span class="taccounting-tag red">利益 ¥180,000 · 現金 ¥0</span>', { w: 236, cls: 'taccounting-chips' }) +
        st.moral('1つの事業を3つの角度で：利益、財政状態、現金'),
      steps: [
        { line: N.at('t', 't2'), say: '小さな焙煎業者のHoshi Coffeeは<b>3つの財務諸表</b>を作ります。それぞれが同じ事業について違う問いに答えます。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0);
          a.text('taccounting-c1-evt', 'Hoshi Coffeeが帳簿を開きます。');
        }, wait: 3200 },
        { line: N.at('pl', 'pl1', 'pl2'), say: '<b>損益計算書</b>（P&amp;L）は<b>期間</b>を対象にします。いくら稼ぎ、いくらかかり、いくら利益が残ったか。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('pl'));
          a.text('taccounting-c1-evt', 'Hoshi Coffeeが帳簿を開きます。');
        }, wait: 3200 },
        { line: N.at('bs', 'bs1', 'bs2'), say: '<b>貸借対照表</b>はある1日の<b>スナップショット</b>です。何を持っていて、それをどうまかなったか。ここではその増減を追います。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('bs'));
          a.text('taccounting-c1-evt', 'Hoshi Coffeeが帳簿を開きます。');
        }, wait: 3400 },
        { line: N.at('cf', 'cf1', 'cf2'), say: '<b>キャッシュ・フロー計算書</b>は実際の現金の出入りを、営業・投資・財務の3つに分けて追います。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('cf'));
          a.text('taccounting-c1-evt', 'Hoshi Coffeeが帳簿を開きます。');
        }, wait: 3400 },
        { line: N.at('ev', 'ev1'), say: 'Hoshiが豆を<b>¥300,000</b>で掛け売りしました。損益計算書にはすぐに売上が載り、豆の原価を引いて<b>¥180,000の利益</b>です。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 1); a.flash(st.id('pl'));
          a.text('taccounting-c1-evt', '① 豆を¥300,000で掛け売り（原価¥120,000）');
        }, wait: 3800 },
        { line: N.at('ev1', 'k1'), say: 'でも現金はまだ届いていません。貸借対照表には¥300,000の<b>売掛金</b>があり、キャッシュ・フローは<b>¥0</b>。利益は現金ではありません。', run: function (a) {
          st.paint(a, 'ev gap ' + CARDS); setAll(a, 1); a.flash(st.id('gap'));
          a.text('taccounting-c1-evt', '① 豆を¥300,000で掛け売り（原価¥120,000）');
        }, wait: 3800 },
        { line: N.at('ev2'), say: '1週間後、カフェが支払います。現金が<b>¥300,000</b>増え、売掛金は消えます。売上はもう計上済みなので、損益計算書は変わりません。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 2); a.flash(st.id('cf'));
          a.text('taccounting-c1-evt', '② カフェが¥300,000を支払った');
        }, wait: 3800 },
        { line: N.at('ev3'), say: 'Hoshiが<b>¥200,000のグラインダー</b>を買います。現金が出ていき（投資）、貸借対照表に設備が増えます。今日の損益計算書は変わりません。', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 3); a.flash(st.id('bs'));
          a.text('taccounting-c1-evt', '③ ¥200,000のグラインダーを現金で購入');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: '月末：利益<b>¥180,000</b>、現金の増減<b>+¥100,000</b>。どちらか1つでは全体が見えないので、3つとも読みましょう。', run: function (a) {
          st.paint(a, 'ev moral ' + CARDS); setAll(a, 3);
          a.text('taccounting-c1-evt', '月末：利益 ¥180,000 · 現金の増減 +¥100,000');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Reading a P&L ======================= */
  (function () {
    var st = stage('taccounting-c2-');
    var REV = 120.0, COGS = 48.0, SGA = 54.0, INT = 1.0, TAX = 5.1;
    var GP = REV - COGS, OP = GP - SGA, ORD = OP - INT, NET = ORD - TAX;
    var pc = function (v) { return (v / REV * 100).toFixed(1) + '%'; };
    if (!near(GP, 72) || !near(OP, 18) || !near(ORD, 17) || !near(NET, 11.9) || pc(GP) !== '60.0%' || pc(OP) !== '15.0%' || pc(NET) !== '9.9%' || !near(TAX, ORD * 0.3)) throw new Error('pnl: data drifted');
    var N = notes('pnl', [
      ['t', '# 損益計算書を読む'],
      ['t2', 'Hoshi Coffee、1年間、単位：百万円'],
      ['', ''],
      ['r', '売上高                    120.0'],
      ['c', '− 売上原価                 48.0'],
      ['g', '= 売上総利益               72.0  (60.0%)'],
      ['s', '− 販管費：給与・家賃・広告 54.0'],
      ['o', '= 営業利益                 18.0  (15.0%)'],
      ['i', '− 支払利息（純額）          1.0'],
      ['d', '= 経常利益                 17.0'],
      ['x', '− 法人税等                  5.1'],
      ['n', '= 当期純利益               11.9   (9.9%)'],
      ['', ''],
      ['h', '# 読み方'],
      ['h1', '- 上から下へ：1行ごとに1種類のコストを引く'],
      ['h2', '- 利益率 = 利益 ÷ 売上高'],
      ['h3', '- 経常利益：日本基準にある段階'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 金額だけでなく利益率の推移を比べる']
    ]);
    var BARS = [
      { label: '売上高', from: 0, to: REV, kind: 'total', tone: 'blue' },
      { label: '売上原価', from: REV, to: GP, kind: 'step', tone: 'red' },
      { label: '売上総利益', from: 0, to: GP, kind: 'total', tone: 'green' },
      { label: '販管費', from: GP, to: OP, kind: 'step', tone: 'red' },
      { label: '営業利益', from: 0, to: OP, kind: 'total', tone: 'green' },
      { label: '支払利息', from: OP, to: ORD, kind: 'step', tone: 'red' },
      { label: '経常利益', from: 0, to: ORD, kind: 'total', tone: 'green' },
      { label: '法人税等', from: ORD, to: NET, kind: 'step', tone: 'red' },
      { label: '当期純利益', from: 0, to: NET, kind: 'total', tone: 'purple' }
    ];
    var O = { x0: 18, dx: 85, bw: 56, base: 316, k: 2.25 };
    var mg = function (k, i, v) { return st.I(k, O.x0 + i * O.dx + 6, 352, '<span class="taccounting-tag green">' + v + '</span>', { w: O.dx - 12, cls: 'taccounting-chips' }); };
    var upto = function (n) { return 'base ' + keysUpTo(n, ['b', 'v', 'l']); };
    S.push({
      level: 'core', id: 'pnl', title: '損益計算書を読む', pillar: 'P&L', file: 'pnl.md',
      tag: '損益計算書は<b>上から下へ</b>読みます。段階ごとに1種類のコストを引き、<b>利益率</b>で比べられるようにします。',
      code: N.code,
      html:
        st.I('base', O.x0, O.base, '', { w: O.dx * 9, cls: 'taccounting-base' }) +
        waterfall(st, BARS, O) +
        mg('m2', 2, pc(GP)) + mg('m4', 4, pc(OP)) + mg('m8', 8, pc(NET)) +
        st.I('hint', 470, 20, '<div class="taccounting-note">利益率 = 利益 ÷ 売上高。<br>前年や同業他社と比べましょう。</div>', { w: 310, cls: 'card purple' }) +
        st.moral('上から下へ：段階ごとに1種類のコストを引く'),
      steps: [
        { line: N.at('t', 't2', 'r'), say: '<b>売上高</b>は、Hoshiが今年顧客に請求したすべて：<b>¥120.0M</b>。いちばん上の行です。', run: function (a) {
          st.paint(a, upto(1));
        }, wait: 3200 },
        { line: N.at('c'), say: '<b>売上原価</b>は商品そのもののコスト：生豆、焙煎、包装。<b>¥48.0M</b>を引きます。', run: function (a) {
          st.paint(a, upto(2));
        }, wait: 3400 },
        { line: N.at('g'), say: '残りが<b>売上総利益</b>：¥72.0M、売上総利益率<b>60.0%</b>。間接費を払う前に、売上1つでいくら稼ぐかを示します。', run: function (a) {
          st.paint(a, upto(3) + ' m2'); a.flash(st.id('m2'));
        }, wait: 3600 },
        { line: N.at('s'), say: '<b>販管費</b>（販売費及び一般管理費）は給与、家賃、広告など：<b>¥54.0M</b>。', run: function (a) {
          st.paint(a, upto(4) + ' m2');
        }, wait: 3400 },
        { line: N.at('o'), say: '<b>営業利益</b>は本業の稼ぎ：¥18.0M、利益率<b>15.0%</b>。多くのアナリストがまずここを見ます。', run: function (a) {
          st.paint(a, upto(5) + ' m2 m4'); a.flash(st.id('m4'));
        }, wait: 3600 },
        { line: N.at('i', 'd', 'h3'), say: '銀行借入の利息で¥1.0M減り、<b>経常利益</b>は¥17.0M。日本基準の決算書に出てくる段階です。', run: function (a) {
          st.paint(a, upto(7) + ' m2 m4');
        }, wait: 3800 },
        { line: N.at('x', 'n'), say: '法人税等（ここでは例として30%）で¥5.1M。<b>当期純利益</b>が最終行：<b>¥11.9M</b>、純利益率9.9%です。', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8'); a.flash(st.id('m8'));
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: '金額だけではあまり分かりません。<b>利益率</b>（利益 ÷ 売上高）なら、年度どうしや規模の違う会社どうしを比べられます。', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8 hint'); a.flash(st.id('m2 m4 m8'));
        }, wait: 3600 },
        { line: N.at('k', 'k1'), say: '損益計算書は<b>上から下へ</b>段階ごとに読み、利益率が時間とともにどう動くかを見ましょう。', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. The Balance Sheet ======================= */
  (function () {
    var st = stage('taccounting-c3-');
    var N = notes('balance-sheet', [
      ['t', '# 貸借対照表'],
      ['t2', 'Hoshi Coffee、3月31日時点、単位：百万円'],
      ['', ''],
      ['a', '# 資産：持っているもの'],
      ['a1', '- 現金 20 · 売掛金 15 · 在庫 10'],
      ['a2', '- 設備 35 · 合計 80'],
      ['', ''],
      ['l', '# 負債：借りているもの'],
      ['l1', '- 買掛金 12 · 短期借入金 8'],
      ['l2', '- 長期借入金 20 · 合計 40'],
      ['', ''],
      ['e', '# 純資産：オーナーの持ち分'],
      ['e1', '- 出資 + 貯めた利益 = 40'],
      ['e2', '- 資産 = 負債 + 純資産'],
      ['', ''],
      ['x', '# どの取引でも釣り合う'],
      ['x1', '- 10借りる：現金 +10、借入金 +10'],
      ['x2', '- 8で焙煎機を買う：現金 −8、設備 +8'],
      ['x3', '- 利益6を稼ぐ：現金 +6、純資産 +6'],
      ['', ''],
      ['c', '# 流動比率'],
      ['c1', '- 流動資産 ÷ 流動負債'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 左右は必ず釣り合う']
    ]);
    /* blocks bottom-up; cur = current item (due or usable within a year) */
    var AS = [['equip', '設備', 0], ['inv', '在庫', 1], ['recv', '売掛金', 1], ['cash', '現金', 1]];
    var LS = [['eq', '純資産', 0], ['lt', '長期借入金', 0], ['st', '短期借入金', 1], ['pay', '買掛金', 1]];
    var ST = [
      { cash: 20, recv: 15, inv: 10, equip: 35, pay: 12, st: 8, lt: 20, eq: 40 },
      { cash: 30, recv: 15, inv: 10, equip: 35, pay: 12, st: 8, lt: 30, eq: 40 },
      { cash: 22, recv: 15, inv: 10, equip: 43, pay: 12, st: 8, lt: 30, eq: 40 },
      { cash: 28, recv: 15, inv: 10, equip: 43, pay: 12, st: 8, lt: 30, eq: 46 }
    ];
    var tot = function (s, side) { return side.reduce(function (t, b) { return t + s[b[0]]; }, 0); };
    var cur = function (s, side) { return side.reduce(function (t, b) { return t + (b[2] ? s[b[0]] : 0); }, 0); };
    ST.forEach(function (s) { if (tot(s, AS) !== tot(s, LS)) throw new Error('balance-sheet: does not balance'); });
    var CR = cur(ST[3], AS) / cur(ST[3], LS);
    if (tot(ST[0], AS) !== 80 || tot(ST[3], AS) !== 96 || cur(ST[3], AS) !== 53 || cur(ST[3], LS) !== 20 || CR.toFixed(2) !== '2.65') throw new Error('balance-sheet: data drifted');
    var K = 3, BASE = 350, XA = 70, XL = 530, W = 200;
    var blocks = function (side, x, s) {
      var y = BASE;
      return side.map(function (b) {
        var h = s[b[0]] * K; y -= h;
        return st.I(b[0], x, y, '<span>' + b[1] + '</span><b id="taccounting-c3-n-' + b[0] + '">¥' + s[b[0]] + 'M</b>', { w: W, h: h, cls: 'card taccounting-blk ' + (side === AS ? 'blue' : b[0] === 'eq' ? 'green' : 'red') });
      }).join('');
    };
    var lay = function (a, n) {
      var s = ST[n];
      [[AS, XA], [LS, XL]].forEach(function (p) {
        var y = BASE;
        p[0].forEach(function (b) {
          var h = s[b[0]] * K; y -= h;
          a.css(st.id(b[0]), 'top', y + 'px'); a.css(st.id(b[0]), 'height', h + 'px');
          a.text('taccounting-c3-n-' + b[0], '¥' + s[b[0]] + 'M');
        });
      });
      a.text('taccounting-c3-tot', '¥' + tot(s, AS) + 'M = ¥' + tot(s, LS) + 'M');
      a.rm(st.id('cash recv inv pay st'), 'taccounting-cur');
    };
    var ALLB = 'cash recv inv equip pay st lt eq';
    var EV = ['', '銀行から¥10Mを借りる', '¥8Mの焙煎機を現金で買う', '¥6Mの利益を稼ぎ、現金で持つ'];
    S.push({
      level: 'core', id: 'balance-sheet', title: '貸借対照表', pillar: '貸借対照表', file: 'balance-sheet.md',
      tag: '会社が何を持ち、何を借りているかの<b>スナップショット</b>。どの取引のあとでも<b>資産 = 負債 + 純資産</b>。',
      code: N.code,
      html:
        st.I('ha', XA, 18, '資産：持っているもの', { w: W, cls: 'taccounting-h' }) +
        st.I('hl', XL, 18, '負債＋純資産：誰が出したか', { w: W, cls: 'taccounting-h' }) +
        st.I('base', XA - 10, BASE, '', { w: XL + W - XA + 20, cls: 'taccounting-base' }) +
        blocks(AS, XA, ST[0]) + blocks(LS, XL, ST[0]) +
        st.I('ev', 290, 58, '<span class="taccounting-tag amber" id="taccounting-c3-evt">取引</span>', { w: 220, cls: 'taccounting-chips' }) +
        st.I('eq2', 300, 150, '<div class="hd center">釣り合いチェック</div><div class="taccounting-big" id="taccounting-c3-tot" style="text-align:center;font-size:16px">¥80M = ¥80M</div>', { w: 200, cls: 'card green' }) +
        st.I('cr', 300, 250, '<div class="hd center">流動比率</div><div class="taccounting-note" style="text-align:center">53 ÷ 20 = <b>2.65</b></div>', { w: 200, cls: 'card amber' }) +
        st.moral('資産はいつも負債と純資産の合計に等しい'),
      steps: [
        { line: N.at('t', 't2'), say: '貸借対照表はある1日の<b>スナップショット</b>です。左はHoshiが<b>持っているもの</b>、右はそのお金が<b>どこから来たか</b>。', run: function (a) {
          st.paint(a, 'ha hl base'); lay(a, 0);
        }, wait: 3200 },
        { line: N.at('a', 'a1', 'a2'), say: '<b>資産</b>：現金、顧客がまだ払っていないお金（売掛金）、在庫の豆（棚卸資産）、設備。合計<b>¥80M</b>。', run: function (a) {
          st.paint(a, 'ha hl base cash recv inv equip'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('l', 'l1', 'l2'), say: '<b>負債</b>はHoshiが<b>払うべきもの</b>：仕入先への未払いと2つの銀行借入、合計<b>¥40M</b>。', run: function (a) {
          st.paint(a, 'ha hl base cash recv inv equip pay st lt'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('e', 'e1', 'e2'), say: '<b>純資産</b>はオーナーの持ち分：出資したお金と貯めた利益。¥40M + ¥40M = ¥80Mで、左右が<b>釣り合います</b>。', run: function (a) {
          st.paint(a, 'ha hl base eq2 ' + ALLB); lay(a, 0); a.flash(st.id('eq2'));
        }, wait: 3800 },
        { line: N.at('x', 'x1'), say: 'Hoshiが<b>¥10M</b>を借ります。現金が増え、借入金も増える：左右とも¥90Mになります。', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 1); a.text('taccounting-c3-evt', EV[1]); a.flash(st.id('cash lt'));
        }, wait: 3600 },
        { line: N.at('x2'), say: '<b>¥8M</b>の焙煎機を現金で買います。現金が減り設備が増える：資産の形が変わっただけで、合計は¥90Mのまま。', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 2); a.text('taccounting-c3-evt', EV[2]); a.flash(st.id('cash equip'));
        }, wait: 3800 },
        { line: N.at('x3'), say: '事業が<b>¥6M</b>の利益を稼ぎ、現金で持ちます。純資産（利益剰余金）も増えて、¥96M = ¥96M。', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 3); a.text('taccounting-c3-evt', EV[3]); a.flash(st.id('cash eq'));
        }, wait: 3800 },
        { line: N.at('c', 'c1'), say: '<b>流動</b>項目は1年以内に現金になるか支払期限が来るもの。流動資産 ÷ 流動負債 = 53 ÷ 20 = <b>2.65</b>：短期の支払いは十分まかなえます。', run: function (a) {
          st.paint(a, 'ha hl base eq2 cr ' + ALLB); lay(a, 3); a.add(st.id('cash recv inv pay st'), 'taccounting-cur'); a.flash(st.id('cr'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'どの取引も少なくとも2つの行を動かすので、左右は<b>必ず釣り合います</b>。これが複式簿記の働きです。', run: function (a) {
          st.paint(a, 'ha hl base eq2 moral ' + ALLB); lay(a, 3);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Profit Is Not Cash ======================= */
  (function () {
    var st = stage('taccounting-c4-');
    var NP = 11.9, DEP = 6.0, AR = -5.0, INV = -2.0, AP = 1.1, CAPEX = -8.0, FIN = -3.0;
    var OCF = NP + DEP + AR + INV + AP, FCF = OCF + CAPEX, CHG = FCF + FIN;
    if (!near(OCF, 12) || !near(FCF, 4) || !near(CHG, 1)) throw new Error('cash-flow: data drifted');
    var N = notes('cash-flow', [
      ['t', '# 利益は現金ではない'],
      ['t2', 'Hoshi Coffee、1年間、単位：百万円'],
      ['', ''],
      ['o', '# 営業キャッシュ・フロー（純利益から）'],
      ['o1', '  当期純利益                    11.9'],
      ['o2', '+ 減価償却費（現金の支払いなし） 6.0'],
      ['o3', '− 売掛金の増加                   5.0'],
      ['o4', '− 在庫の増加                     2.0'],
      ['o5', '+ 買掛金の増加                   1.1'],
      ['o6', '= 営業キャッシュ・フロー        12.0'],
      ['', ''],
      ['i', '# 投資'],
      ['i1', '− 新しい焙煎機                   8.0'],
      ['i2', '= フリー・キャッシュ・フロー     4.0'],
      ['', ''],
      ['f', '# 財務'],
      ['f1', '− 借入金の返済                   3.0'],
      ['f2', '= 現金の増減                    +1.0'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 利益が現金になるのは、顧客が払ったときだけ']
    ]);
    var BARS = [
      { label: '当期純利益', from: 0, to: NP, kind: 'total', tone: 'purple' },
      { label: '減価償却費', from: NP, to: NP + DEP, kind: 'step', tone: 'green' },
      { label: '売掛金', from: NP + DEP, to: NP + DEP + AR, kind: 'step', tone: 'red' },
      { label: '在庫', from: NP + DEP + AR, to: NP + DEP + AR + INV, kind: 'step', tone: 'red' },
      { label: '買掛金', from: OCF - AP, to: OCF, kind: 'step', tone: 'green' },
      { label: '営業キャッシュ・フロー', from: 0, to: OCF, kind: 'total', tone: 'blue' },
      { label: '焙煎機', from: OCF, to: FCF, kind: 'step', tone: 'red' },
      { label: '借入金返済', from: FCF, to: CHG, kind: 'step', tone: 'red' },
      { label: '現金の増減', from: 0, to: CHG, kind: 'total', tone: 'blue' }
    ];
    var O = { x0: 18, dx: 85, bw: 56, base: 316, k: 14 };
    var sec = function (k, i0, n, label, t) { return st.I(k, O.x0 + i0 * O.dx + 4, 358, label, { w: n * O.dx - 8, cls: 'taccounting-sec ' + t }); };
    var upto = function (n) { return 'base ' + keysUpTo(n, ['b', 'v', 'l']); };
    S.push({
      level: 'core', id: 'cash-flow', title: '利益は現金ではない', pillar: 'キャッシュ・フロー', file: 'cash-flow.md',
      tag: '<b>キャッシュ・フロー計算書</b>は、純利益から実際の現金までをたどります。払っていないもの、回収していないもの、投資したもの。',
      code: N.code,
      html:
        st.I('base', O.x0, O.base, '', { w: O.dx * 9, cls: 'taccounting-base' }) +
        waterfall(st, BARS, O) +
        sec('so', 0, 6, '営業', 'blue') + sec('si', 6, 1, '投資', 'amber') + sec('sf', 7, 1, '財務', 'purple') +
        st.I('fcf', 450, 24, '<span class="taccounting-tag amber">フリー・キャッシュ・フロー ¥4.0M</span>', { w: 330, cls: 'taccounting-chips' }) +
        st.moral('現金を追う：利益が現金になるのは顧客が払ったとき'),
      steps: [
        { line: N.at('t', 't2', 'o', 'o1'), say: '損益計算書の<b>当期純利益</b>¥11.9Mから始めます。では、そのうちいくらが<b>現金</b>として入ったでしょう？', run: function (a) {
          st.paint(a, upto(1));
        }, wait: 3200 },
        { line: N.at('o2'), say: '<b>減価償却費</b>（¥6.0M）は損益計算書ではコストですが、今年は現金が出ていません。機械の代金は以前に払っています。足し戻します。', run: function (a) {
          st.paint(a, upto(2));
        }, wait: 3800 },
        { line: N.at('o3'), say: '<b>売掛金</b>が¥5.0M増加：売上は計上したのに、顧客はまだ払っていません。その現金はまだ入っていません。', run: function (a) {
          st.paint(a, upto(3));
        }, wait: 3600 },
        { line: N.at('o4'), say: '<b>在庫</b>が¥2.0M増加：現金が、棚に置かれたまだ売れていない豆に変わっています。', run: function (a) {
          st.paint(a, upto(4));
        }, wait: 3400 },
        { line: N.at('o5'), say: '<b>買掛金</b>が¥1.1M増加：Hoshiは商品を受け取ったけれど支払いは後なので、その現金はまだ口座にあります。', run: function (a) {
          st.paint(a, upto(5));
        }, wait: 3600 },
        { line: N.at('o6'), say: 'これで<b>営業キャッシュ・フロー</b>は¥12.0M：事業そのものが生んだ現金です。', run: function (a) {
          st.paint(a, upto(6) + ' so');
        }, wait: 3400 },
        { line: N.at('i', 'i1', 'i2'), say: '<b>投資</b>：新しい焙煎機に¥8.0M。残りの¥4.0Mが<b>フリー・キャッシュ・フロー</b>：返済、貯蓄、オーナーへの還元に自由に使える現金です。', run: function (a) {
          st.paint(a, upto(7) + ' so si fcf'); a.flash(st.id('fcf'));
        }, wait: 3800 },
        { line: N.at('f', 'f1', 'f2'), say: '<b>財務</b>：借入金を¥3.0M返済。利益¥11.9Mの年なのに、現金はわずか<b>¥1.0M</b>しか増えませんでした。', run: function (a) {
          st.paint(a, upto(9) + ' so si sf fcf');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: '黒字の会社でも現金が足りなくなることがあります。損益計算書と並べて<b>キャッシュ・フロー計算書</b>を読みましょう。', run: function (a) {
          st.paint(a, upto(9) + ' so si sf fcf moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'three-statements': {
      facts: [
        ['P&L', '損益計算書：ある期間の売上、コスト、利益'],
        ['貸借対照表', '貸借対照表：ある1日の資産、負債、純資産'],
        ['キャッシュ・フロー計算書', 'キャッシュ・フロー計算書：営業・投資・財務に分けた現金の出入り'],
        ['発生主義', '売上やコストは、現金が動いたときではなく、取引が起きたときに記録する'],
        ['売掛金', 'すでに納品したものについて、顧客がまだ払っていないお金']
      ],
      pitfalls: [
        '利益だけで事業を判断すること：黒字の会社でも現金が尽きることがあります。',
        '期間（損益計算書、キャッシュ・フロー）と時点（貸借対照表）を混同すること。',
        '大きな買い物は支払った日のコストだと思うこと：設備はまず貸借対照表に載ります。'
      ],
      uses: [
        '契約を結ぶ前に、顧客や仕入先の年次報告書を読む。',
        '経理が月末までに請求書を出すよう求める理由を理解する。',
        '忙しくて黒字の月でも資金が苦しくなりうる理由をチームに説明する。'
      ],
      interview: [
        { q: '最初にどの財務諸表を見ますか？その理由は？', a: '問い次第です。「もうかっているか」なら損益計算書、「支払いができるか」ならキャッシュ・フロー計算書と貸借対照表。実際には、互いを説明し合うので3つとも読みます。' },
        { q: '利益を出していても現金が減ることがあるのはなぜですか？', a: '掛け売りの未回収、在庫や設備への支出、借入金の返済などがあるからです。利益は稼いだ価値を数え、現金は動いたお金を数えます。' }
      ]
    },
    'pnl': {
      facts: [
        ['売上高', 'いちばん上の行：その期間に顧客へ請求した金額'],
        ['売上総利益', '売上高から、販売した商品やサービスの原価を引いたもの'],
        ['販管費', '販売費及び一般管理費：給与、家賃、マーケティング'],
        ['営業利益', '本業からの利益'],
        ['経常利益', '日本基準の段階：営業利益に、利息などの営業外損益を加減したもの'],
        ['当期純利益', '最終行：特別損益と法人税等を差し引いた後の利益']
      ],
      pitfalls: [
        '規模がまったく違う会社の金額を比べること：利益率で比べましょう。',
        '1年分だけを見ること：3〜5年の推移を見ましょう。',
        '一時的な項目を忘れること：土地の売却で、事業が良くならなくても純利益は増えます。',
        'どの会社も経常利益を示すと思うこと：IFRSで報告する会社にはこの段階がありません。'
      ],
      uses: [
        '値上げで売上総利益率が上がったかを確かめる。',
        'どのコストの行が売上より速く伸びたかを見る。',
        '自部門が負担する販管費について経理と話す。'
      ],
      interview: [
        { q: '売上は20%伸びたのに営業利益が減りました。どんな理由が考えられますか？', a: 'コストが売上より速く伸びたからです。値引きや仕入価格の上昇で売上総利益率が下がったか、採用やマーケティングなどの販管費が急増したか。各行の伸びと利益率を前年と比べます。' },
        { q: '売上総利益率と営業利益率の違いは何ですか？', a: '売上総利益率は売れたものの原価だけを引きます。営業利益率は給与や家賃などの運営コストも引くので、間接費を払った後の本業の力を示します。' }
      ]
    },
    'balance-sheet': {
      facts: [
        ['資産', '会社が持っているもの、受け取る権利のあるもの：現金、売掛金、在庫、設備'],
        ['負債', '払うべきもの：買掛金、借入金、未払税金'],
        ['純資産', 'オーナーの持ち分：払い込まれた資本と利益剰余金'],
        ['流動', '1年以内に現金になる、または支払期限が来る'],
        ['流動比率', '流動資産 ÷ 流動負債。1を超えると、ひとまず安心とされることが多い'],
        ['複式簿記', 'どの取引も少なくとも2つの勘定を動かすので、貸借対照表は必ず釣り合う']
      ],
      pitfalls: [
        '帳簿価額を時価と思うこと：何十年も前に買った建物は、今はずっと高いことも低いこともあります。',
        '流動比率が高ければ常に良いと思うこと：使われない現金や売れない在庫でも上がります。',
        '日付を忘れること：貸借対照表は1か月後にはまったく違って見えることがあります。'
      ],
      uses: [
        '掛け売りの条件を出す前に、新しい顧客が支払えるかを確かめる。',
        '長期契約の前に、仕入先がどれだけ借金を抱えているかを見る。',
        '大きな設備購入が一度に利益に響かない理由を理解する。'
      ],
      interview: [
        { q: '貸借対照表はなぜ必ず釣り合うのですか？', a: 'どの資産も、誰かがお金を出しています：債権者（負債）かオーナー（純資産）です。複式簿記はすべての取引の両面を記録するので、資産は負債と純資産の合計に等しくなります。' },
        { q: '会社が機械を現金で買いました。貸借対照表の何が変わりますか？', a: '現金が減り、同じ額だけ設備が増えます。資産の合計は変わらず、負債と純資産はそのままです。' }
      ]
    },
    'cash-flow': {
      facts: [
        ['営業キャッシュ・フロー', '日々の事業が生み出した現金'],
        ['投資キャッシュ・フロー', '機械などの長期資産に使った、または売って得た現金'],
        ['財務キャッシュ・フロー', '貸し手やオーナーとの間の現金：借入、返済、配当'],
        ['フリー・キャッシュ・フロー', '営業キャッシュ・フローから投資を引いたもの。定義は会社によって少し異なる'],
        ['間接法', '純利益から始め、非資金費用と運転資本の増減を調整する'],
        ['減価償却費', '設備のコストを耐用年数にわたって配分する。計上するときに現金は動かない']
      ],
      pitfalls: [
        '売掛金が積み上がっているのに利益を喜ぶこと：その現金は入らないかもしれません。',
        '投資キャッシュ・フローのマイナスを悪いと読むこと：成長する会社は投資します。',
        '財務を無視すること：借りただけで現金が増えて見えることがあります。'
      ],
      uses: [
        '黒字の製品ラインになぜまだ借入が必要なのかを問う。',
        '会社が成長を営業で賄っているのか、借金で賄っているのかを確かめる。',
        '請求書の回収を早めることがなぜ大切かを上司に説明する。'
      ],
      interview: [
        { q: '営業キャッシュ・フローでなぜ減価償却費を足し戻すのですか？', a: '損益計算書ではコストですが、計上するときに現金は出ていきません。現金が出たのは資産を買ったときで、それは投資キャッシュ・フローに表れます。' },
        { q: '営業キャッシュ・フローが3年続けて純利益を大きく下回っています。何を確認しますか？', a: '売掛金と在庫が売上より速く増えていないか、稼ぐ前に売上を計上していないか、利益に大きな非資金の利益がないかです。' }
      ]
    }
  });
})();
