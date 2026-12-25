/* Accounting & Finance for Non-finance People track: Intermediate lessons (level 'mid'):
 * accruals and depreciation, ratios, budgets and variance.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + intermediate.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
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
  var m1 = function (v) { return (v < 0 ? '−' : '') + '¥' + Math.abs(v).toFixed(1) + 'M'; };
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };
  var list = function (pre, n) { var o = []; for (var i = 0; i < n; i++) o.push(pre + i); return o.join(' '); };

  var S = [];

  /* ======================= 1. Accruals and Depreciation ======================= */
  (function () {
    var st = stage('taccounting-m1-');
    var COST = 6.0, LIFE = 5, DEP = COST / LIFE;
    var BV = []; for (var y = 1; y <= LIFE; y++) BV.push(COST - DEP * y);
    var SUB = 120000, MONTHLY = SUB / 12;
    if (!near(DEP, 1.2) || !near(BV[0], 4.8) || !near(BV[4], 0) || MONTHLY !== 10000) throw new Error('accruals: data drifted');
    var N = notes('accruals-depreciation', [
      ['t', '# 発生主義と減価償却'],
      ['t2', 'コストや売上はいつ計上される？'],
      ['', ''],
      ['b', '# ¥6.0Mの焙煎機を現金で購入'],
      ['b1', '- 現金は1年目に出ていく'],
      ['b2', '- 5年間、売上を生むのに役立つ'],
      ['', ''],
      ['m', '# 対応（マッチング）'],
      ['m1', '- コストは、それが売上を生む年に計上する'],
      ['', ''],
      ['d', '# 減価償却（定額法）'],
      ['d1', '- ¥6.0M ÷ 5年 = 年¥1.2M'],
      ['d2', '- 帳簿価額：4.8 → 3.6 → 2.4 → 1.2 → 0'],
      ['d3', '- キャッシュ・フローでは足し戻す：その年は現金が出ない'],
      ['', ''],
      ['r', '# 売上も同じ考え方'],
      ['r1', '- 12か月分¥120,000を前払いで受け取る'],
      ['r2', '- 毎月¥10,000を売上に、残りは預かり'],
      ['r3', '- 前受収益（契約負債）= 負債'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 発生主義：稼いだとき・使ったときに記録する']
    ]);
    var X0 = 170, DX = 120, BW = 70, B1 = 190, B2 = 340, K = 20;
    var cx = function (i) { return X0 + i * DX; };
    var html = st.I('rl1', 10, 100, '支払った現金', { w: 140, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('rl2', 10, 300, '損益計算書のコスト', { w: 140, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('base1', 150, B1, '', { w: 600, cls: 'taccounting-base' }) +
      st.I('base2', 150, B2, '', { w: 600, cls: 'taccounting-base' }) +
      st.I('cash0', cx(0), B1 - COST * K, '', { w: BW, h: COST * K, cls: 'taccounting-bar red' }) +
      st.I('cv0', cx(0) - 25, B1 - COST * K - 19, m1(-COST), { w: BW + 50, cls: 'taccounting-val' }) +
      st.I('ghost', cx(0), B2 - COST * K, '', { w: BW, h: COST * K, cls: 'taccounting-bar red taccounting-ghost' }) +
      st.I('gv', cx(0) + BW + 6, B2 - 60, '<span class="taccounting-tag red">1年目の利益が¥6.0M減る？</span>', { w: 230 });
    for (var i = 0; i < LIFE; i++) {
      html += st.I('yr' + i, cx(i) - 25, B1 + 6, T('{n}年目', { n: i + 1 }), { w: BW + 50, cls: 'taccounting-lbl' });
      if (i) html += st.I('cz' + i, cx(i) - 25, B1 - 19, '¥0', { w: BW + 50, cls: 'taccounting-val' });
      html += st.I('e' + i, cx(i), B2 - DEP * K, '', { w: BW, h: DEP * K, cls: 'taccounting-bar amber' }) +
        st.I('ev' + i, cx(i) - 25, B2 - DEP * K - 19, m1(-DEP), { w: BW + 50, cls: 'taccounting-val' }) +
        st.I('bv' + i, cx(i) - 25, B2 + 8, '<span class="taccounting-tag purple">' + m1(BV[i]) + '</span>', { w: BW + 50, cls: 'taccounting-chips' });
    }
    html += st.I('match', 400, 30, '<div class="hd">対応（マッチング）</div><div class="taccounting-note">焙煎機は5年間売上を生むので、そのコストはその<b>5年間</b>に属します。</div>', { w: 380, cls: 'card blue' }) +
      st.I('add', 400, 30, '<div class="hd">キャッシュ・フロー計算書</div><div class="taccounting-note">減価償却費は足し戻し：毎年<b>+¥1.2M</b>。現金は1年目に投資として出ています。</div>', { w: 380, cls: 'card green' }) +
      st.I('def', 400, 22, '<div class="hd">前受収益</div>' +
        '<div class="taccounting-ln"><span>4月に受け取った現金</span><b>¥120,000</b></div>' +
        '<div class="taccounting-ln"><span>毎月計上する売上</span><b>¥10,000</b></div>' +
        '<div class="taccounting-ln"><span>4月末で顧客に負っている額</span><b>¥110,000</b></div>', { w: 380, cls: 'card purple' }) +
      st.moral('現金が動いたときではなく、稼いだとき・使ったときに記録する');
    var BASE = 'rl1 rl2 base1 base2 cash0 cv0 ' + list('yr', 5) + ' cz1 cz2 cz3 cz4';
    var DEPS = list('e', 5) + ' ' + list('ev', 5);
    S.push({
      level: 'mid', id: 'accruals-depreciation', title: '発生主義と減価償却', pillar: 'タイミング', file: 'accruals.md',
      tag: '<b>発生主義会計</b>はコストと売上を、それが属する期間に計上します。<b>減価償却</b>は大きな買い物をその使用期間にわたって配分します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'b', 'b1', 'b2'), say: 'Hoshiは1年目に<b>¥6.0M</b>の焙煎機を現金で買います。約<b>5年間</b>豆を焙煎し、売上を生みます。', run: function (a) {
          st.paint(a, BASE);
        }, wait: 3400 },
        { line: N.at('b1'), say: '¥6.0Mを全部1年目のコストにすると、その年はひどく見え、残りの4年は<b>良すぎて</b>見えます。', run: function (a) {
          st.paint(a, BASE + ' ghost gv'); a.flash(st.id('ghost'));
        }, wait: 3600 },
        { line: N.at('m', 'm1'), say: '<b>対応（マッチング）</b>の考え方：コストを、それが生む売上と同じ年に計上します。', run: function (a) {
          st.paint(a, BASE + ' ghost gv match');
        }, wait: 3400 },
        { line: N.at('d', 'd1'), say: '<b>減価償却</b>で配分します：¥6.0M ÷ 5年 = 年<b>¥1.2M</b>。これが定額法です。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS); a.flash(st.id(list('e', 5)));
        }, wait: 3600 },
        { line: N.at('d2'), say: '焙煎機の<b>帳簿価額</b>は毎年¥1.2Mずつ減ります：¥4.8M、¥3.6M、¥2.4M、¥1.2M、そして¥0。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5));
        }, wait: 3800 },
        { line: N.at('b1', 'd1'), say: '1年目：現金は<b>¥6.0M</b>出ていくのに、コストは¥1.2Mだけ。2〜5年目：現金は出ないのに、毎年¥1.2Mのコスト。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5)); a.flash(st.id('cash0 e0'));
        }, wait: 3800 },
        { line: N.at('d3'), say: 'だからキャッシュ・フロー計算書では減価償却費を<b>足し戻し</b>ます。本当のコストですが、その年に現金は払っていません。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' add');
        }, wait: 3600 },
        { line: N.at('r', 'r1', 'r2', 'r3'), say: '売上も同じです。カフェが12か月の豆の定期便に<b>¥120,000</b>を払うと、Hoshiは毎月¥10,000を売上にし、残りは<b>前受収益</b>として負債になります。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' def'); a.flash(st.id('def'));
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: '発生主義会計は、現金が動いたときではなく、<b>稼いだとき・使ったとき</b>に価値を記録します。現金のタイミングはキャッシュ・フロー計算書が示します。', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Ratios That Tell a Story ======================= */
  (function () {
    var st = stage('taccounting-m2-');
    var H = { rev: 120, cogs: 48, op: 18, net: 11.9, eq: 40, recv: 15, ca: 45, cl: 20 };
    var K2 = { rev: 200, cogs: 110, op: 14, net: 8, eq: 100, recv: 40, ca: 80, cl: 50 };
    var R = function (c) {
      return [c.rev, (c.rev - c.cogs) / c.rev * 100, c.op / c.rev * 100, c.net / c.eq * 100, c.ca / c.cl, c.recv / c.rev * 365];
    };
    var FMT = [
      function (v) { return '¥' + v + 'M'; },
      function (v) { return v.toFixed(1) + '%'; },
      function (v) { return v.toFixed(1) + '%'; },
      function (v) { return Math.round(v) + '%'; },
      function (v) { return v.toFixed(2); },
      function (v) { return T('{v}日', { v: v.toFixed(1) }); }
    ];
    var RH = R(H), RK = R(K2);
    var SH = RH.map(function (v, i) { return FMT[i](v); }), SK = RK.map(function (v, i) { return FMT[i](v); });
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    if (RH[0] !== 120 || r1(RH[1]) !== 60 || r1(RH[2]) !== 15 || Math.round(RH[3]) !== 30 || RH[4] !== 2.25 || r1(RH[5]) !== 45.6 ||
      RK[0] !== 200 || r1(RK[1]) !== 45 || r1(RK[2]) !== 7 || Math.round(RK[3]) !== 8 || RK[4] !== 1.6 || r1(RK[5]) !== 73) throw new Error('ratios: data drifted');
    var ROWS = [
      ['売上高', '規模であって質ではない'],
      ['売上総利益率', '売上総利益 ÷ 売上高'],
      ['営業利益率', '営業利益 ÷ 売上高'],
      ['ROE', '純利益 ÷ 純資産'],
      ['流動比率', '流動資産 ÷ 流動負債'],
      ['回収日数', '売掛金 ÷ 売上高 × 365、短いほど良い']
    ];
    var WIN = ['k', 'h', 'h', 'h', 'h', 'h'];
    var N = notes('ratios', [
      ['t', '# 物語を語る財務比率'],
      ['t2', '架空の焙煎業者2社、1年間'],
      ['', ''],
      ['s', '# 規模'],
      ['s1', '- 売上高：Hoshi ¥120M · Kumo ¥200M'],
      ['', ''],
      ['p', '# 収益性'],
      ['p1', '- 売上総利益率 = 売上総利益 ÷ 売上高'],
      ['p2', '- 営業利益率 = 営業利益 ÷ 売上高'],
      ['p3', '- ROE = 純利益 ÷ 純資産'],
      ['', ''],
      ['l', '# 安全性と現金'],
      ['l1', '- 流動比率 = 流動資産 ÷ 流動負債'],
      ['l2', '- 回収日数（DSO）= 売掛金 ÷ 売上高 × 365'],
      ['', ''],
      ['c', '# 上手に使う'],
      ['c1', '- 同じ業界、同じ期間、同じ会計ルール'],
      ['c2', '- 比率は手がかりであって判決ではない'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 大きいことと優れていることは別']
    ]);
    var Y0 = 70, DY = 50, BX = 220, BMAX = 380;
    var html = st.I('leg', BX, 18, '<span class="chip blue">Hoshi Coffee</span> <span class="chip amber">Kumo Beans</span>', { w: 380, cls: 'taccounting-chips' });
    ROWS.forEach(function (r, i) {
      var y = Y0 + i * DY, mx = Math.max(RH[i], RK[i]);
      html += st.I('r' + i, 6, y, '<b>' + r[0] + '</b><br><small>' + r[1] + '</small>', { w: 206, cls: 'taccounting-lbl taccounting-left' }) +
        st.I('h' + i, BX, y + 1, '', { w: Math.round(RH[i] / mx * BMAX), h: 17, cls: 'taccounting-bar taccounting-hbar blue' }) +
        st.I('k' + i, BX, y + 21, '', { w: Math.round(RK[i] / mx * BMAX), h: 17, cls: 'taccounting-bar taccounting-hbar amber' }) +
        st.I('hv' + i, 606, y, SH[i], { w: 80, cls: 'taccounting-val' }) +
        st.I('kv' + i, 606, y + 21, SK[i], { w: 80, cls: 'taccounting-val' }) +
        st.I('w' + i, 694, y + 8, '<span class="taccounting-tag ' + (WIN[i] === 'h' ? 'blue">Hoshi' : 'amber">Kumo') + '</span>', { w: 96, cls: 'taccounting-chips' });
    });
    html += st.I('cav', 20, 362, '<span class="chip purple">同じ業界・期間・会計ルールで比べる。比率は手がかりであって判決ではない。</span>', { w: 760, cls: 'taccounting-chips' }) +
      st.moral('比率は金額を、比べられる問いに変える');
    var row = function (n) { var o = ['leg']; for (var i = 0; i < n; i++) o.push('r' + i, 'h' + i, 'k' + i, 'hv' + i, 'kv' + i); return o.join(' '); };
    S.push({
      level: 'mid', id: 'ratios', title: '物語を語る財務比率', pillar: '分析', file: 'ratios.md',
      tag: '比率を使うと規模の違う会社を比べられます：<b>利益率</b>、<b>リターン</b>、<b>安全性</b>、<b>現金の速さ</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 's', 's1'), say: '架空の焙煎業者2社。<b>Kumo Beans</b>の方が売上は大きく、¥200M対Hoshiの¥120M。でも、より良い事業でしょうか？', run: function (a) {
          st.paint(a, row(1));
        }, wait: 3600 },
        { line: N.at('p', 'p1'), say: '<b>売上総利益率</b>：商品原価を引いた後、Hoshiは売上の<b>60.0%</b>を残し、Kumoは45.0%だけ。', run: function (a) {
          st.paint(a, row(2));
        }, wait: 3400 },
        { line: N.at('p2'), say: '給与や家賃を引いた<b>営業利益率</b>：15.0%対<b>7.0%</b>。Kumoは間接費が売上総利益の大半を食っています。', run: function (a) {
          st.paint(a, row(3));
        }, wait: 3600 },
        { line: N.at('p3'), say: '<b>ROE</b>（自己資本利益率）は、オーナーのお金がどれだけ働いているかを示します：Hoshiは約<b>30%</b>、Kumoは8%。', run: function (a) {
          st.paint(a, row(4));
        }, wait: 3600 },
        { line: N.at('l', 'l1'), say: '<b>流動比率</b>は短期の安全性を見ます：2.25と1.60。どちらも今年期限の支払いはできます。', run: function (a) {
          st.paint(a, row(5));
        }, wait: 3600 },
        { line: N.at('l2'), say: '<b>回収日数</b>（DSO）：Hoshiは約<b>46日</b>で回収、Kumoは73日。ここでは棒が短い方が良いのです。', run: function (a) {
          st.paint(a, row(6));
        }, wait: 3600 },
        { line: N.at('k1'), say: 'Kumoが勝つのは<b>規模</b>だけ。Hoshiは売上1円・純資産1円あたりでより多く稼ぎ、現金の回収も速いのです。', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6)); a.flash(st.id(list('w', 6)));
        }, wait: 3800 },
        { line: N.at('c', 'c1', 'c2'), say: '比べるのは<b>同じ業界</b>、同じ期間、同じ会計ルールの会社どうし。比率は、どこを質問すべきかを教えてくれる手がかりです。', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6) + ' cav');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: '比率は金額を<b>比べられる問い</b>に変えます。大きいことと優れていることは別です。', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6) + ' moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Budgets and Variance ======================= */
  (function () {
    var st = stage('taccounting-m3-');
    var BQ = 10000, BP = 1200, AQ = 9000, AP = 1300, UC = 500;
    var BUD = BQ * BP / 1e6, ACT = AQ * AP / 1e6, VAR = ACT - BUD;
    var VOL = (AQ - BQ) * BP / 1e6, PRICE = (AP - BP) * AQ / 1e6;
    var GPB = BQ * (BP - UC) / 1e6, GPA = AQ * (AP - UC) / 1e6;
    if (!near(BUD, 12) || !near(ACT, 11.7) || !near(VAR, -0.3) || !near(VOL, -1.2) || !near(PRICE, 0.9) || !near(VOL + PRICE, VAR) || !near(GPB, 7) || !near(GPA, 7.2)) throw new Error('budget-variance: data drifted');
    var N = notes('budget-variance', [
      ['t', '# 予算と差異'],
      ['t2', 'Hoshi Coffee、5月の豆の売上'],
      ['', ''],
      ['b', '# 予算（計画）'],
      ['b1', '- 10,000袋 × ¥1,200 = ¥12.0M'],
      ['', ''],
      ['a', '# 実績'],
      ['a1', '- 9,000袋 × ¥1,300 = ¥11.7M'],
      ['a2', '- 差異：−¥0.3M（不利差異）'],
      ['', ''],
      ['s', '# 差異を分ける'],
      ['s1', '- 数量：(9,000 − 10,000) × ¥1,200 = −¥1.2M'],
      ['s2', '- 価格：(¥1,300 − ¥1,200) × 9,000 = +¥0.9M'],
      ['', ''],
      ['q', '# 意味を問う'],
      ['q1', '- 価格は8%上げ、袋数は10%減'],
      ['q2', '- 豆の原価は1袋¥500：売上総利益¥7.2M、計画は¥7.0M'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 差異は疑問であって判決ではない']
    ]);
    var BASEV = 9.0, KV = 60, BY = 330, CX = 380, CDX = 100, CBW = 62;
    var hh = function (v) { return (v - BASEV) * KV; };
    var bar = function (k, i, lo, hi, t, val, label) {
      var x = CX + i * CDX;
      return st.I('b' + k, x + (CDX - CBW) / 2, BY - hh(hi), '', { w: CBW, h: Math.max(3, hh(hi) - hh(lo)), cls: 'taccounting-bar ' + t }) +
        st.I('v' + k, x, BY - hh(hi) - 19, val, { w: CDX, cls: 'taccounting-val' }) +
        st.I('l' + k, x, BY + 6, label, { w: CDX, cls: 'taccounting-lbl' });
    };
    var card = function (k, y, hd, line, big, t) {
      return st.I(k, 20, y, '<div class="hd">' + hd + '</div><div class="taccounting-note">' + line + '</div><div class="taccounting-big">' + big + '</div>', { w: 320, cls: 'card ' + t });
    };
    var html =
      card('bud', 20, '予算', '10,000袋 × ¥1,200', m1(BUD), 'blue') +
      card('act', 124, '実績', '9,000袋 × ¥1,300', m1(ACT), 'purple') +
      card('var', 228, '差異', '実績 − 予算 · 不利差異', m1(VAR), 'red') +
      st.I('base', CX, BY, '', { w: CDX * 4, cls: 'taccounting-base' }) +
      bar('0', 0, BASEV, BUD, 'blue', m1(BUD), '予算') +
      bar('1', 1, BUD + VOL, BUD, 'red', '−1.2', '数量') +
      bar('2', 2, BUD + VOL, ACT, 'green', '+0.9', '価格') +
      bar('3', 3, BASEV, ACT, 'purple', m1(ACT), '実績') +
      st.I('axis', CX, 362, '軸は¥9.0Mから', { w: CDX * 4, cls: 'taccounting-lbl' }) +
      st.I('story', CX, 20, '<div class="hd">ストーリー</div><div class="taccounting-note">価格は8%上げ、袋数は10%減。その交換は割に合った？</div>', { w: 400, cls: 'card amber' }) +
      st.I('gp', CX, 20, '<div class="hd">利益を確かめる（豆の原価は1袋¥500）</div>' +
        '<div class="taccounting-ln"><span>計画：10,000 × ¥700</span><b>¥7.0M</b></div>' +
        '<div class="taccounting-ln"><span>実績：9,000 × ¥800</span><b>¥7.2M</b></div>', { w: 400, cls: 'card green' }) +
      st.moral('差異は疑問であって判決ではない：分解してストーリーを見つける');
    var CARDS = 'bud act var';
    var CH = function (k) { return 'base axis b0 v0 l0 b3 v3 l3' + (k > 1 ? ' b1 v1 l1' : '') + (k > 2 ? ' b2 v2 l2' : ''); };
    S.push({
      level: 'mid', id: 'budget-variance', title: '予算と差異', pillar: '計画', file: 'variance.md',
      tag: '<b>予算</b>は計画、<b>差異</b>はそのずれ。ずれを<b>数量</b>と<b>価格</b>に分けると、ストーリーが見えてきます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'b', 'b1'), say: '5月の計画：<b>10,000袋</b>を<b>¥1,200</b>で売るので、予算は売上¥12.0Mです。', run: function (a) {
          st.paint(a, 'bud');
        }, wait: 3400 },
        { line: N.at('a', 'a1'), say: '実績：Hoshiは価格を¥1,300に上げ、9,000袋を売って<b>¥11.7M</b>。', run: function (a) {
          st.paint(a, 'bud act');
        }, wait: 3400 },
        { line: N.at('a2'), say: '¥11.7M − ¥12.0M = <b>−¥0.3M</b>：<b>不利差異</b>です。小さく見えるので、誰も気にしません…今のところは。', run: function (a) {
          st.paint(a, CARDS); a.flash(st.id('var'));
        }, wait: 3600 },
        { line: N.at('s'), say: '予算と実績を並べ、その間に<b>ブリッジ</b>を架けます。（細部を見せるため、軸は¥9.0Mから始めています。）', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(1));
        }, wait: 3600 },
        { line: N.at('s1'), say: '<b>数量差異</b>：1,000袋少ない × 計画の¥1,200 = <b>−¥1.2M</b>。', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(2)); a.flash(st.id('b1'));
        }, wait: 3600 },
        { line: N.at('s2'), say: '<b>価格差異</b>：1袋¥100高い × 売れた9,000袋 = <b>+¥0.9M</b>。合わせて −1.2 + 0.9 = −0.3。', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3)); a.flash(st.id('b2'));
        }, wait: 3800 },
        { line: N.at('q', 'q1'), say: '小さな−¥0.3Mの中に<b>2つの大きな動き</b>が隠れています：値上げと、10%の袋数減。その交換は割に合ったでしょうか？', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' story');
        }, wait: 3600 },
        { line: N.at('q2'), say: '売上だけでなく利益を確かめます。豆の原価は1袋¥500なので、売上総利益は<b>¥7.2M</b>、計画は¥7.0M：今のところ値上げは成功です。', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' gp'); a.flash(st.id('gp'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: '差異は<b>疑問</b>であって判決ではありません。分解してから、どの顧客が離れ、戻ってくるのかを聞きましょう。', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' gp moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'accruals-depreciation': {
      facts: [
        ['発生主義', '現金のタイミングにかかわらず、売上は稼いだとき、コストは使ったときに記録する'],
        ['減価償却', '長く使う資産のコストを、その耐用年数にわたって配分する'],
        ['定額法', '毎年同じ額：取得原価 ÷ 耐用年数'],
        ['定率法', '残りの帳簿価額に一定の率をかけるので、初めの方が大きい。日本でよく使われる'],
        ['帳簿価額', '取得原価からこれまでの減価償却を引いたもの'],
        ['前受収益', 'まだ提供していない仕事に対して受け取った現金。稼ぐまでは負債']
      ],
      pitfalls: [
        '大きな買い物が今月の利益に全額響くと思うこと。',
        '前もって受け取った現金を、届いた日の売上にすること。',
        '耐用年数を自由に決められると思うこと：税法や会社の方針で決まります。日本では公式の表（法定耐用年数）を税理士や経理と確認しましょう。'
      ],
      uses: [
        'ノートPCやサーバーの購入計画：年間のコストは減価償却費、現金は最初に必要。',
        '年間ソフトウェア契約が毎月のコストとして表れる理由を理解する。',
        'サブスク事業に大きな「契約負債」や前受収益がある理由を読み解く。'
      ],
      interview: [
        { q: 'すべての買い物を、払ったときにコストにすればいいのでは？', a: '長く使う資産は何年も売上を生むからです。コストを配分すると、それが生む売上とコストが対応し、各年の利益が公正になります。現金のタイミングはキャッシュ・フロー計算書で見えます。' },
        { q: '顧客がサービス1年分を前払いしました。どう表れますか？', a: '現金が増え、負債である前受収益が記録されます。サービスを提供するにつれ、毎月12分の1ずつ負債から売上に移ります。' }
      ]
    },
    'ratios': {
      facts: [
        ['売上総利益率', '売上総利益 ÷ 売上高：価格決定力と商品原価'],
        ['営業利益率', '営業利益 ÷ 売上高：間接費を引いた後の効率'],
        ['ROE', '純利益 ÷ 純資産：オーナーのお金に対するリターン'],
        ['流動比率', '流動資産 ÷ 流動負債：短期の安全性'],
        ['DSO（売上債権回転日数）', '売掛金 ÷ 売上高 × 365：顧客の支払いの速さ'],
        ['在庫日数', '在庫 ÷ 売上原価 × 365：在庫が売れるまでの日数']
      ],
      pitfalls: [
        '業界をまたいで比率を比べること：スーパーとソフトウェア会社では、普通の利益率がまったく違います。',
        '1つの比率だけを読むこと：高いROEは、強い利益ではなく多額の借金から来ることもあります。',
        '期間を混ぜること：四半期の利益を1年分の貸借対照表と比べると、年換算しない限り意味がありません。'
      ],
      uses: [
        '2社の仕入先や提携先から選ぶ。',
        '顧客の財務チームとの会議の前に質問を準備する。',
        '自部門の健全性を毎月追う。'
      ],
      interview: [
        { q: 'ROEが35%の会社があります。良いことですか？', a: 'かもしれませんが、理由を確かめます。高い利益率と資産の有効活用なら健全です。借金が非常に多くても純資産が小さいのでROEは上がります。営業利益率と借金の水準も見ます。' },
        { q: '掛け取引を求める新しい顧客について、まずどの比率を見ますか？', a: '短期の安全性と支払いの速さ：流動比率、現金、そして自社の仕入先への支払いの速さです。支払い履歴や信用調査も役立ちます。' }
      ]
    },
    'budget-variance': {
      facts: [
        ['予算', 'ある期間の計画を数字にしたもの。ふつうは月別'],
        ['差異', '実績 − 予算'],
        ['有利差異 / 不利差異', '計画と比べて利益を増やす / 減らす差異'],
        ['数量差異', '(実績数量 − 予算数量) × 予算価格'],
        ['価格差異', '(実績価格 − 予算価格) × 実績数量'],
        ['見通し（フォーキャスト）', '期中に更新する見込み。予算はふつう物差しとして固定しておく']
      ],
      pitfalls: [
        '合計だけを見ること：反対向きの2つの大きな動きが、小さな純額に隠れることがあります。',
        '利益への影響を確かめずに売上差異を判断すること。',
        '予算を何としても達成すべき目標として扱うこと：売上を別の月に押し込むような小細工を招きます。'
      ],
      uses: [
        'チームの支出を毎月計画と比べるレビュー。',
        '売上は計画未達なのに利益は上回った理由を経営陣に説明する。',
        '来シーズンにまた価格を変えるかを決める。'
      ],
      interview: [
        { q: '売上が予算を5%下回りました。まず何をしますか？', a: '差を分解します：数量が少ないのか、価格が低いのか、商品構成が違うのか。次に利益を確かめ、どの顧客や商品が動いたかを見つけ、タイミングの問題か傾向かを判断します。' },
        { q: '予算と見通し（フォーキャスト）の違いは何ですか？', a: '予算は期初前に合意した計画で、物差しとして固定します。見通しは期中に、今の見込みで更新します。' }
      ]
    }
  });
})();
