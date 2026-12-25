/* E-commerce track: Foundations lessons (level 'core'): how an online shop makes money, the value chain
 * of one order, and the shopping funnel with its key terms (CVR, cart abandonment, GMV, AOV).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback. All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Every class and id starts with ecm1- (CSS: core.css).
 * People, companies and figures are fictional examples; prices are example prices. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="ecm1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm1-moral hidden' }); };

  /* notes panel: rows are [key, text]; at('k1', 'k2') -> 0-indexed line numbers (throws if a key is missing) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce core ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. How an online shop makes money ======================= */
  var MO = notes('ecom-money', [
    ['h1', '# ネットで稼ぐ 3 つの方法'],
    ['r', '小売（1P）：在庫を仕入れ、利幅を乗せて販売'],
    ['p', 'マーケットプレイス（3P）：出品者が出品し、手数料を得る'],
    ['s', '定期購入：毎月繰り返される注文'],
    ['', ''],
    ['h2', '# 1 件の注文：¥6,000（税抜）'],
    ['c1', '- 売上原価（COGS）：¥2,400'],
    ['c2', '- 決済手数料 3.6%：¥216'],
    ['c3', '- 配送・梱包費：¥800'],
    ['c4', '- 注文 1 件あたりの広告費：¥1,200'],
    ['c5', '- 返品引当：¥180'],
    ['', ''],
    ['h3', '# 限界利益'],
    ['cm', '¥6,000 − ¥4,796 = ¥1,204（約 20%）'],
    ['cm2', 'ここから人件費・家賃・ソフトウェア費を払う'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '売上は利益ではない：注文ごとのコストをすべて把握する']
  ]);
  var MO_PRICE = 6000, MO_FEE_PCT = 3.6, MO_TAKE = 10, MO_SUB = 3000;
  /* [label, cost in yen, tone] */
  var MO_C = [
    ['原価', 2400, 'red'],
    ['決済手数料', Math.round(MO_PRICE * MO_FEE_PCT / 100), 'amber'],
    ['配送＋梱包', 800, 'amber'],
    ['広告費', 1200, 'purple'],
    ['返品', 180, 'gray']
  ];
  var MO_COSTS = sum(MO_C.map(function (c) { return c[1]; }));
  var MO_LEFT = MO_PRICE - MO_COSTS, MO_PCT = Math.round(100 * MO_LEFT / MO_PRICE);
  var MO_FEE3P = MO_PRICE * MO_TAKE / 100;
  if (MO_C[1][1] !== 216 || MO_COSTS !== 4796 || MO_LEFT !== 1204 || MO_PCT !== 20 || MO_FEE3P !== 600) throw new Error('ecom-money: data drifted');
  /* waterfall: 7 columns (revenue, 5 costs, margin) */
  var MO_Y0 = 392, MO_K = 270 / MO_PRICE, MO_X = function (k) { return 40 + k * 104; }, MO_BW = 84;
  var moCols = (function () {
    var cols = [{ lab: '注文金額', v: MO_PRICE, from: 0, to: MO_PRICE, t: 'blue' }], run = MO_PRICE;
    MO_C.forEach(function (c) { cols.push({ lab: c[0], v: -c[1], from: run - c[1], to: run, t: c[2] }); run -= c[1]; });
    cols.push({ lab: '限界利益', v: run, from: 0, to: run, t: 'green' });
    if (run !== MO_LEFT) throw new Error('ecom-money: waterfall');
    return cols;
  })();
  var MO_B = ids('ecm1-mo-b', 7), MO_V = ids('ecm1-mo-v', 7), MO_L = ids('ecm1-mo-l', 7);
  var MO_ALL = ['ecm1-mo-m0', 'ecm1-mo-m1', 'ecm1-mo-m2', 'ecm1-mo-head', 'ecm1-mo-left', 'ecm1-mo-base', 'ecm1-mo-moral'].concat(MO_B, MO_V, MO_L);
  var moShow = function (n) { /* the first n waterfall columns */
    return range(n).map(function (k) { return MO_B[k] + ' ' + MO_V[k] + ' ' + MO_L[k]; }).join(' ');
  };
  var moLeft = function (a, run, good) {
    a.text('ecm1-mo-left', 'この注文の残り：<b>' + yen(run) + '</b>' + (good ? ' (' + MO_PCT + '%)' : ''));
    tone(a, 'ecm1-mo-left', good ? 'green' : 'gray');
  };
  var moChart = function (a, n) {
    var run = MO_PRICE; for (var k = 1; k < Math.min(n, 6); k++) run -= MO_C[k - 1][1];
    paint(a, MO_ALL, 'ecm1-mo-head ecm1-mo-left ecm1-mo-base ' + moShow(Math.min(n, 7)) + (n === 8 ? ' ecm1-mo-moral' : ''));
    moLeft(a, n >= 7 ? MO_LEFT : run, n >= 7);
  };
  var moCard = function (k, x, t, title, lines) {
    return I('ecm1-mo-m' + k, x, 110, hd(title) + lines.map(function (l) { return li(l); }).join(''), { w: 230, cls: 'card ' + t + ' ecm1-model hidden' });
  };

  S.push({
    level: 'core', id: 'ecom-money', title: 'ネットショップの稼ぎ方', pillar: 'ビジネス', file: 'shop-money.md',
    tag: '3 つのビジネスモデルを見たあと、<b>¥6,000 の注文 1 件</b>をコストごとに分解します。最後に残るのが限界利益です。',
    code: MO.code,
    html:
      moCard(0, 30, 'blue', '小売 · 1P', ['ブランドから在庫を仕入れる', '収益：<b>価格 − 原価</b>', 'リスク：売れ残り在庫',
        '販売 ' + yen(MO_PRICE) + '、仕入れ ' + yen(MO_C[0][1])]) +
      moCard(1, 285, 'purple', 'マーケットプレイス · 3P', ['他の出品者が商品を出品', '収益：販売ごとの<b>手数料</b>', 'リスク：質の低い出品者が信頼を損なう',
        MO_TAKE + '% × ' + yen(MO_PRICE) + ' = ' + yen(MO_FEE3P)]) +
      moCard(2, 540, 'green', '定期購入', ['毎月届く定期便', '収益：<b>継続的な</b>売上', 'リスク：解約（チャーン）',
        yen(MO_SUB) + ' × 12 か月']) +
      I('ecm1-mo-head', 40, 24, '1 件の注文：<b>' + yen(MO_PRICE) + '</b>（税抜）', { w: 380, cls: 'ecm1-title hidden' }) +
      I('ecm1-mo-left', 470, 18, '', { w: 290, cls: 'card gray ecm1-read hidden' }) +
      I('ecm1-mo-base', 30, MO_Y0, '', { w: 740, h: 2, cls: 'ecm1-base hidden' }) +
      moCols.map(function (c, k) {
        var top = Math.round(MO_Y0 - c.to * MO_K), h = Math.max(3, Math.round((c.to - c.from) * MO_K));
        return I(MO_B[k], MO_X(k), top, '', { w: MO_BW, h: h, cls: 'ecm1-bar ' + c.t + ' hidden' }) +
          I(MO_V[k], MO_X(k) - 10, top - 24, (c.v < 0 ? yen(c.v) : yen(c.v)), { w: MO_BW + 20, cls: 'ecm1-val hidden' }) +
          I(MO_L[k], MO_X(k) - 10, MO_Y0 + 6, c.lab, { w: MO_BW + 20, cls: 'ecm1-lab hidden' });
      }).join('') +
      moral('ecm1-mo-moral', 62, '売上は利益ではない：注文ごとのコストをすべて把握する'),
    steps: [
      { line: MO.at('h1', 'r'), say: '<b>小売（1P、ファーストパーティ）</b>は在庫を仕入れ、利幅を乗せて販売します。価格と原価の差が手元に残りますが、売れ残り在庫のリスクを負います。', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0'); a.flash('ecm1-mo-m0');
      }, wait: 3600 },
      { line: MO.at('p'), say: '<b>マーケットプレイス（3P、サードパーティ）</b>は他の出品者に商品を出品させ、販売ごとに<b>手数料</b>を受け取ります。在庫は持ちませんが、悪質な出品者がいると評判が傷つきます。', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0 ecm1-mo-m1'); a.flash('ecm1-mo-m1');
      }, wait: 3600 },
      { line: MO.at('s'), say: '<b>定期購入</b>は同じ商品を毎月繰り返し販売します。売上が継続するため、最大のリスクは<b>解約率（チャーン）</b>、つまり解約する顧客です。', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0 ecm1-mo-m1 ecm1-mo-m2'); a.flash('ecm1-mo-m2');
      }, wait: 3600 },
      { line: MO.at('h2'), say: 'では、<b>小売の注文 1 件</b>（' + yen(MO_PRICE) + '、税抜）を追ってみましょう。代金の全額がショップに入りますが、そのすべてが手元に残るわけではありません。', run: function (a) {
        moChart(a, 1); a.flash(MO_B[0]);
      }, wait: 3400 },
      { line: MO.at('c1'), say: 'まずは<b>売上原価（COGS）</b>です。この商品のためにショップが仕入れ先に支払った金額で、ここでは ' + yen(MO_C[0][1]) + '。', run: function (a) {
        moChart(a, 2); a.flash(MO_B[1]);
      }, wait: 3400 },
      { line: MO.at('c2', 'c3'), say: '決済会社が<b>手数料</b>を差し引き（' + MO_FEE_PCT + '% = ' + yen(MO_C[1][1]) + '）、さらに商品の梱包と配送にも費用がかかります（' + yen(MO_C[2][1]) + '）。', run: function (a) {
        moChart(a, 4); a.flash(MO_B[2] + ' ' + MO_B[3]);
      }, wait: 3600 },
      { line: MO.at('c4', 'c5'), say: '買い物客を呼び込んだ広告費は注文 1 件あたり ' + yen(MO_C[3][1]) + '。また一部の注文は返品されるため、<b>返品引当</b>を見込んでおきます。', run: function (a) {
        moChart(a, 6); a.flash(MO_B[4] + ' ' + MO_B[5]);
      }, wait: 3600 },
      { line: MO.at('h3', 'cm', 'cm2'), say: '残った金額が<b>限界利益</b>です：' + yen(MO_LEFT) + '、約 ' + MO_PCT + '%。人件費、家賃、ソフトウェア費はここから支払わなければなりません。', run: function (a) {
        moChart(a, 7); a.flash(MO_B[6]);
      }, wait: 4000 },
      { line: MO.at('h4', 't'), say: '売上が伸びても赤字になることはあります。広告費を増やす前に、<b>注文ごとのコスト</b>を把握しましょう。', run: function (a) {
        moChart(a, 8);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The value chain of one order ======================= */
  var VC = notes('ecom-value-chain', [
    ['h1', '# 1 件の注文のバリューチェーン'],
    ['n0', '1. 調達：商品を仕入れる・作る'],
    ['n1', '2. カタログ：写真・仕様・価格（PIM）'],
    ['n2', '3. 集客：検索・広告・SNS・メール'],
    ['n3', '4. 購入転換：検索・商品ページ・カート'],
    ['n4', '5. 決済：カード・ウォレット・コンビニ（PSP）'],
    ['n5', '6. 出荷：ピッキング・梱包・発送（WMS）'],
    ['n6', '7. 配送：ラストワンマイルと追跡'],
    ['n7', '8. 継続：サポート・返品・リピート注文'],
    ['', ''],
    ['h2', '# お金はどこにかかるか'],
    ['k1', '- 集客と配送が最も高くつく'],
    ['k2', '- リピート客には新たな広告費が不要'],
    ['', ''],
    ['h3', '# まとめ'],
    ['t', '1 件の注文が多くのチームを通る：引き継ぎごとに失敗しうる']
  ]);
  /* [stage, what happens, system, tone] */
  var VC_N = [
    ['調達', '商品を仕入れる・作る', '仕入れ先 · 発注書', 'gray'],
    ['カタログ', '写真・仕様・価格', 'PIM', 'blue'],
    ['集客', '買い物客を呼び込む', 'SEO · 広告 · メール', 'purple'],
    ['購入転換', '検索・ページ・カート', 'ストアフロント', 'blue'],
    ['決済', 'カード・ウォレット・コンビニ', 'PSP', 'green'],
    ['出荷', 'ピッキング・梱包・発送', 'WMS · OMS', 'amber'],
    ['配送', '玄関までのラストワンマイル', '配送業者', 'amber'],
    ['継続', 'サポート・返品・リピート', 'CRM', 'red']
  ];
  if (VC_N.length !== 8) throw new Error('ecom-value-chain: data drifted');
  var VC_W = 160, VC_H = 100;
  var VC_P = [[30, 50], [225, 50], [420, 50], [615, 50], [615, 225], [420, 225], [225, 225], [30, 225]];
  var VC_WD = [
    'M 192 100 L 221 100', 'M 387 100 L 416 100', 'M 582 100 L 611 100', 'M 695 152 L 695 221',
    'M 613 275 L 584 275', 'M 418 275 L 389 275', 'M 223 275 L 194 275',
    'M 110 223 C 110 186, 305 196, 305 154'
  ];
  var VC_ND = ids('ecm1-vc-n', 8), VC_WI = ids('ecm1-vc-w', 8);
  var VC_ALL = VC_ND.concat(['ecm1-vc-ord', 'ecm1-vc-c2', 'ecm1-vc-c6', 'ecm1-vc-moral']);
  /* the order chip: above row 1, below row 2 */
  var vcOrd = function (a, k) {
    var p = VC_P[k];
    a.move('ecm1-vc-ord', Math.min(p[0] + 20, 590), k < 4 ? 12 : 334);
  };
  var vcPaint = function (a, n, extra) {
    paint(a, VC_ALL, VC_ND.slice(0, n).join(' ') + (extra ? ' ' + extra : ''));
    wires(a, VC_WI, VC_WI.slice(0, Math.max(0, Math.min(n, 8) - 1)).join(' ') + (n === 8 ? ' ' + VC_WI[7] : ''));
    mark(a, VC_ND, [VC_ND[n - 1]], 'ecm1-on');
  };

  S.push({
    level: 'core', id: 'ecom-value-chain', title: '1 件の注文のバリューチェーン', pillar: 'バリューチェーン', file: 'value-chain.md',
    tag: '1 件の注文を、調達からリピート購入までの<b>8 つの段階</b>と、それぞれを支えるシステムとともに追います。',
    code: VC.code,
    html:
      svg(VC_WD.map(function (d, k) { return wire(VC_WI[k], d, { cls: k === 7 ? 'dashed' : '' }); }).join('')) +
      VC_N.map(function (n, k) {
        return I(VC_ND[k], VC_P[k][0], VC_P[k][1], '<div class="ecm1-nk">' + (k + 1) + '</div><b>' + n[0] + '</b><small>' + n[1] + '</small><span class="chip ' + n[3] + '">' + n[2] + '</span>',
          { w: VC_W, h: VC_H, cls: 'ecm1-node ' + n[3] + ' hidden' });
      }).join('') +
      I('ecm1-vc-ord', 590, 12, '注文 #1042 · ¥7,500', { cls: 'ecm1-ord hidden' }) +
      I('ecm1-vc-c2', 400, 160, '▲ 最大のコスト：広告', { w: 200, cls: 'ecm1-tag red hidden' }) +
      I('ecm1-vc-c6', 205, 336, '▲ 2 番目：配送', { w: 200, cls: 'ecm1-tag red hidden' }) +
      moral('ecm1-vc-moral', 386, '1 件の注文が多くのチームを通る：引き継ぎごとに失敗しうる'),
    steps: [
      { line: VC.at('h1', 'n0', 'n1'), say: 'どのショップも商品から始まります。仕入れ先から<b>調達</b>し、次に<b>カタログ</b>を作ります。写真、仕様、価格は PIM（商品情報管理）で管理します。', run: function (a) {
        vcPaint(a, 2); a.flash(VC_ND[1]);
      }, wait: 3800 },
      { line: VC.at('n2'), say: '<b>集客</b>：検索結果、広告、SNS の投稿、メールで買い物客をサイトに呼び込みます。', run: function (a) {
        vcPaint(a, 3); a.flash(VC_ND[2]);
      }, wait: 3200 },
      { line: VC.at('n3'), say: '<b>購入転換</b>：買い物客が検索し、商品ページを読んでカートに入れます。ここで<b>注文</b>が生まれます。', run: function (a) {
        vcPaint(a, 4, 'ecm1-vc-ord'); vcOrd(a, 3); a.flash('ecm1-vc-ord');
      }, wait: 3400 },
      { line: VC.at('n4'), say: '<b>決済</b>：決済代行会社（PSP）がカード、ウォレット、コンビニ払いを処理するため、ショップはカード番号を保存しません。', run: function (a) {
        vcPaint(a, 5, 'ecm1-vc-ord'); vcOrd(a, 4);
      }, wait: 3600 },
      { line: VC.at('n5'), say: '<b>出荷</b>：倉庫管理システム（WMS）が、何を<b>ピッキング</b>して<b>梱包</b>し、配送業者に渡すかをスタッフに指示します。', run: function (a) {
        vcPaint(a, 6, 'ecm1-vc-ord'); vcOrd(a, 5);
      }, wait: 3400 },
      { line: VC.at('n6'), say: '<b>配送</b>：配送業者がラストワンマイルを担います。買い物客は追跡番号で配送状況を確認できます。', run: function (a) {
        vcPaint(a, 7, 'ecm1-vc-ord'); vcOrd(a, 6);
      }, wait: 3200 },
      { line: VC.at('n7'), say: '<b>継続</b>：問い合わせに答え、返品を受け付け、顧客にまた来てもらいます。リピート注文でループが再び始まります。', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-ord'); vcOrd(a, 7);
      }, wait: 3600 },
      { line: VC.at('h2', 'k1', 'k2'), say: 'お金の大半は買い物客の<b>集客</b>と荷物の<b>配送</b>にかかります。リピート客は新たな広告費なしで戻ってきます。', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-c2 ecm1-vc-c6'); mark(a, VC_ND, [VC_ND[2], VC_ND[6]], 'ecm1-on'); a.flash('ecm1-vc-c2 ecm1-vc-c6');
      }, wait: 3800 },
      { line: VC.at('h3', 't'), say: '1 件の注文は多くのチームとシステムを通ります。<b>引き継ぎ</b>のたびに止まる可能性があるので、そこを監視しましょう。', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-moral'); mark(a, VC_ND, [], 'ecm1-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The funnel: CVR, abandonment, GMV, AOV ======================= */
  var FU = notes('ecom-funnel', [
    ['h1', '# 購買ファネル（先月）'],
    ['f0', 'セッション（訪問）：20,000'],
    ['f1', '商品ページ閲覧：9,000'],
    ['f2', 'カート追加：1,600'],
    ['f3', '購入手続き開始：800'],
    ['f4', '注文：480'],
    ['', ''],
    ['h2', '# 重要用語'],
    ['k1', 'CVR = 注文数 ÷ セッション数 = 2.4%'],
    ['k2', 'カゴ落ち率 = 1 − 注文数 ÷ カート数 = 70%'],
    ['k3', 'GMV = 全注文の合計金額 = ¥3,600,000'],
    ['k4', 'AOV = GMV ÷ 注文数 = ¥7,500'],
    ['', ''],
    ['h3', '# 売上の公式'],
    ['r', '売上 = セッション数 × CVR × AOV'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '3 つのレバー：訪問を増やす、転換率を上げる、客単価を上げる']
  ]);
  var FU_D = [['セッション', 20000], ['商品閲覧', 9000], ['カート追加', 1600], ['購入手続き開始', 800], ['注文', 480]];
  var FU_AOV = 7500, FU_ORD = FU_D[4][1], FU_GMV = FU_ORD * FU_AOV;
  var FU_CVR = Math.round(1000 * FU_ORD / FU_D[0][1]) / 10;
  var FU_ABN = Math.round(100 * (1 - FU_ORD / FU_D[2][1]));
  var FU_RATE = FU_D.map(function (d, k) { return k ? Math.round(1000 * d[1] / FU_D[k - 1][1]) / 10 : 100; });
  if (FU_CVR !== 2.4 || FU_ABN !== 70 || FU_GMV !== 3600000 || FU_RATE.join() !== '100,45,17.8,50,60' ||
      Math.round(FU_D[0][1] * FU_CVR / 100 * FU_AOV) !== FU_GMV) throw new Error('ecom-funnel: data drifted');
  var FU_Y = function (k) { return 44 + k * 58; }, FU_X = 178, FU_MAX = 260;
  var FU_BW = FU_D.map(function (d) { return Math.max(4, Math.round(FU_MAX * d[1] / FU_D[0][1])); });
  var FU_L = ids('ecm1-fu-l', 5), FU_B = ids('ecm1-fu-b', 5), FU_N = ids('ecm1-fu-n', 5), FU_R = ids('ecm1-fu-r', 5);
  var FU_K = ids('ecm1-fu-k', 4);
  var FU_ALL = FU_L.concat(FU_B, FU_N, FU_R.slice(1), FU_K, ['ecm1-fu-ax', 'ecm1-fu-gap', 'ecm1-fu-f', 'ecm1-fu-moral']);
  var fuRows = function (n) {
    return range(n).map(function (k) { return FU_L[k] + ' ' + FU_B[k] + ' ' + FU_N[k] + (k ? ' ' + FU_R[k] : ''); }).join(' ');
  };
  var FU_KPI = [
    ['コンバージョン率（CVR）', num(FU_ORD) + ' ÷ ' + num(FU_D[0][1]) + ' = <b>' + FU_CVR + '%</b>', 'green'],
    ['カゴ落ち率', '1 − ' + num(FU_ORD) + ' ÷ ' + num(FU_D[2][1]) + ' = <b>' + FU_ABN + '%</b>', 'red'],
    ['GMV · 全注文', num(FU_ORD) + ' 件の注文 = <b>' + yen(FU_GMV) + '</b>', 'blue'],
    ['AOV · 客単価', yen(FU_GMV) + ' ÷ ' + num(FU_ORD) + ' = <b>' + yen(FU_AOV) + '</b>', 'purple']
  ];

  S.push({
    level: 'core', id: 'ecom-funnel', title: 'ファネル：CVR・AOV・GMV', pillar: 'KPIs', file: 'funnel.md',
    tag: '<b>20,000 回の訪問</b>から<b>480 件の注文</b>へ。ファネルと、どのショップも報告する 4 つの数字を学びます。',
    code: FU.code,
    html:
      FU_D.map(function (d, k) {
        var y = FU_Y(k);
        return I(FU_L[k], 8, y + 10, d[0], { w: 160, cls: 'ecm1-flab hidden' }) +
          I(FU_B[k], FU_X, y, '', { w: FU_BW[k], h: 40, cls: 'ecm1-bar ' + (k === 4 ? 'green' : 'blue') + ' hidden' }) +
          I(FU_N[k], FU_X + FU_BW[k] + 10, y + 10, num(d[1]), { w: 80, cls: 'ecm1-fnum hidden' }) +
          (k ? I(FU_R[k], 410, y - 12, '↓ ' + FU_RATE[k] + '%', { w: 100, cls: 'ecm1-step hidden' }) : '');
      }).join('') +
      I('ecm1-fu-ax', FU_X, FU_Y(5) - 10, '棒の長さ = 人数', { w: 330, cls: 'ecm1-cap hidden' }) +
      I('ecm1-fu-gap', 172, FU_Y(2) - 6, '', { w: 230, h: FU_Y(4) - FU_Y(2) + 52, cls: 'ecm1-gap hidden' }) +
      FU_KPI.map(function (c, k) {
        return I(FU_K[k], 528, 28 + k * 76, hd(c[0]) + '<div class="ecm1-kv">' + c[1] + '</div>', { w: 252, cls: 'card ' + c[2] + ' ecm1-kpi hidden' });
      }).join('') +
      I('ecm1-fu-f', 20, 346, hd('売上 = セッション数 × CVR × AOV') +
        '<div class="ecm1-kv">' + num(FU_D[0][1]) + ' × ' + FU_CVR + '% × ' + yen(FU_AOV) + ' = <b>' + yen(FU_GMV) + '</b></div>', { w: 480, cls: 'card amber ecm1-kpi hidden' }) +
      moral('ecm1-fu-moral', 404, '3 つのレバー：訪問を増やす、転換率を上げる、客単価を上げる'),
    steps: [
      { line: FU.at('h1', 'f0'), say: '<b>ファネル</b>は、訪問から注文までの買い物客の流れを追います。<b>セッション</b>は 1 回の訪問のことで、このショップの先月のセッション数は ' + num(FU_D[0][1]) + ' でした。', run: function (a) {
        paint(a, FU_ALL, fuRows(1) + ' ecm1-fu-ax'); a.flash(FU_B[0]);
      }, wait: 3400 },
      { line: FU.at('f1'), say: '訪問のうち ' + FU_RATE[1] + '% しか<b>商品ページ</b>に到達しません。残りはトップページや検索ページから離脱します。', run: function (a) {
        paint(a, FU_ALL, fuRows(2) + ' ecm1-fu-ax'); a.flash(FU_B[1]);
      }, wait: 3200 },
      { line: FU.at('f2'), say: '<b>カート追加</b>は購入意欲を示す最初の確かなサインです：' + num(FU_D[2][1]) + ' 件（商品閲覧の ' + FU_RATE[2] + '%）。', run: function (a) {
        paint(a, FU_ALL, fuRows(3) + ' ecm1-fu-ax'); a.flash(FU_B[2]);
      }, wait: 3200 },
      { line: FU.at('f3', 'f4'), say: 'カートの半分が<b>購入手続き</b>に進み、そのうち ' + FU_RATE[4] + '% が完了します。最終的に ' + num(FU_ORD) + ' 件の<b>注文</b>になります。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax'); a.flash(FU_B[3] + ' ' + FU_B[4]);
      }, wait: 3400 },
      { line: FU.at('h2', 'k1'), say: '<b>コンバージョン率（CVR）</b>は注文数をセッション数で割った値で、' + FU_CVR + '% です。一般的なショップでは 2〜3% がよくある水準です。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ' + FU_K[0]); a.flash(FU_K[0]);
      }, wait: 3800 },
      { line: FU.at('k2'), say: '<b>カゴ落ち</b>：カートの ' + FU_ABN + '% が注文に至りません。想定外の送料や長い入力フォームが典型的な原因です。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ecm1-fu-gap ' + FU_K.slice(0, 2).join(' ')); a.flash(FU_K[1]);
      }, wait: 3800 },
      { line: FU.at('k3', 'k4'), say: '<b>GMV</b>（流通取引総額）は、返品前の全注文の合計です。これを注文数で割ると<b>AOV</b>（客単価）になります。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ' + FU_K.join(' ')); a.flash(FU_K[2] + ' ' + FU_K[3]);
      }, wait: 3800 },
      { line: FU.at('h3', 'r'), say: 'まとめると、<b>売上 = セッション数 × CVR × AOV</b>。どんな成長計画も、この 3 つのレバーの少なくとも 1 つを動かします。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ' + FU_K.join(' ') + ' ecm1-fu-f'); a.flash('ecm1-fu-f');
      }, wait: 3800 },
      { line: FU.at('h4', 't'), say: '訪問を増やすか、転換率を上げるか、客単価を上げるか。そのプロジェクトがどのレバーをどれだけ動かすのかを問いましょう。', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ' + FU_K.join(' ') + ' ecm1-fu-f ecm1-fu-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-money': {
      facts: [
        ['1P / 3P', 'ファーストパーティ：ショップが在庫を所有して販売 · サードパーティ：外部の出品者がプラットフォーム経由で販売'],
        ['COGS', '売上原価：販売した商品に対してショップが支払った金額'],
        ['粗利率', '（売上 − 売上原価）÷ 売上：ここでは (6,000 − 2,400) ÷ 6,000 = 60%'],
        ['限界利益', '1 件の注文から変動費（商品、決済、配送、広告、返品）をすべて引いた残り'],
        ['テイクレート', 'マーケットプレイスが手数料として受け取る売上の割合'],
        ['解約率（チャーン）', '一定期間に解約した定期購入者の割合']
      ],
      pitfalls: [
        '売上（GMV）だけで成功を判断する。急成長中のショップでも、注文ごとに赤字ということがあります。',
        '決済手数料、梱包費、返品を忘れる。1 件ごとには小さくても、1 年では大きな額になります。',
        '広告費を固定費として扱う。実際には新規注文ごとに増える費用です。',
        '少額注文の利益を確認せずに送料無料にする。'
      ],
      uses: [
        '送料無料の最低注文金額を決める。',
        'ある商品ラインを続ける価値があるかを判断する。',
        '自社販売（1P）とマーケットプレイス出品（3P）のどちらにするかを選ぶ。'
      ],
      interview: [
        { q: '売上が 2 倍になったのに利益が減ったショップがあります。なぜそうなるのでしょうか？', a: '成長が大量の広告、値引き、送料無料によるものなら、注文ごとの限界利益は減ります。売上だけでなく、注文 1 件あたりのコストを確認しましょう。' },
        { q: '粗利率と限界利益の違いは何ですか？', a: '粗利は売上原価だけを差し引きます。限界利益は、さらに注文にかかる他の変動費（決済、配送、梱包、広告、返品）も差し引きます。' }
      ]
    },
    'ecom-value-chain': {
      facts: [
        ['PIM', '商品情報管理：商品ごとに 1 つのマスターデータ（説明文、仕様、画像、価格）'],
        ['PSP', '決済代行会社：ショップをカード、ウォレットなどの決済手段につなぐ'],
        ['OMS', '受注管理システム：すべての注文を受注から配達・返品まで追跡する'],
        ['WMS', '倉庫管理システム：在庫の保管場所、ピッキング、梱包、出荷'],
        ['CRM', '顧客関係管理：顧客履歴、問い合わせチケット、キャンペーン'],
        ['ラストワンマイル', '地域の配送拠点から顧客の玄関までの最後の配送区間。多くの場合、最も費用がかかる区間']
      ],
      pitfalls: [
        'EC はウェブサイトだけだと考える。仕事の大半は「購入」ボタンの後に発生します。',
        '商品データをスプレッドシートで管理し、サイト、マーケットプレイス、倉庫で情報が食い違う。',
        '引き継ぎの責任者がいない。決済と倉庫の間で止まった注文が、誰の問題にもなりません。',
        'アフターサービスを軽視する。サポートと返品対応が、顧客が戻ってくるかどうかを決めます。'
      ],
      uses: [
        'EC プロジェクトに参加したとき、各段階をどのチームとシステムが担当しているかを整理する。',
        '段階間の所要時間を測って、注文が止まっている箇所を見つける。',
        '「シンプルなウェブサイト」になぜ PSP、OMS、WMS が必要なのかを顧客に説明する。'
      ],
      interview: [
        { q: '顧客が「購入」をクリックした後に何が起きるか、順に説明してください。', a: 'PSP で決済がオーソリされ、OMS で注文が作成され、在庫が引き当てられます。WMS がピッキングリストを出し、荷物が梱包されて配送業者に渡り、追跡番号が送られます。配達後のサポートと返品は CRM で対応します。' },
        { q: '通常、最も費用がかかるのはどの段階ですか？', a: '買い物客の集客（広告と販促）と荷物の配送（送料、特にラストワンマイル）です。' }
      ]
    },
    'ecom-funnel': {
      facts: [
        ['セッション', 'サイトへの 1 回の訪問。1 人が複数のセッションを生むこともある'],
        ['CVR', 'コンバージョン率 = 注文数 ÷ セッション数。ここでは 480 ÷ 20,000 = 2.4%'],
        ['カゴ落ち率', '1 − 注文数 ÷ カート数。ここでは 70%、多くのショップでよくある水準'],
        ['GMV', '流通取引総額：返品・キャンセル前の注文金額の合計'],
        ['AOV', '客単価 = GMV ÷ 注文数'],
        ['SKU', '在庫管理単位：販売可能なバリエーション 1 つ（例：青の M サイズのシャツ）']
      ],
      pitfalls: [
        '流入の質が異なるショップ同士で CVR を比べる。広告を多用するショップは冷やかしの訪問が多くなります。',
        'GMV を売上と読み違える。GMV には返品、キャンセル、（マーケットプレイスでは）出品者の取り分が含まれます。',
        '買い物客が望まないセット販売で AOV を上げ、CVR を下げてしまう。',
        '1 つの平均値だけを見る。ファネルはデバイス、チャネル、新規・リピート客別に分けて見ましょう。'
      ],
      uses: [
        '何を改善するか決める前に、最大の離脱ポイントを見つける。',
        'トラフィック、CVR、AOV から売上予測を立てる。',
        'サイトリニューアルの目標を設定する（例：購入手続き完了率を 60% から 66% へ）。'
      ],
      interview: [
        { q: 'セッション数は 20% 増えたのに売上は横ばいでした。どこを見ますか？', a: 'CVR と AOV です。新しい流入の質が低い（例：幅広い広告キャンペーン）か、サイト変更で転換率が下がった可能性があります。チャネル別・デバイス別に分けて見ます。' },
        { q: 'コンバージョンを損なわずに AOV を上げるにはどうしますか？', a: '現在の AOV を少し上回る送料無料ライン、役立つセット商品、「よく一緒に購入される商品」の提案を用意し、AOV と CVR の両方への効果を A/B テストします。' }
      ]
    }
  });
})();
