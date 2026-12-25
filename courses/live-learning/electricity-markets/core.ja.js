/* Electricity Markets & Retail track: Foundations lessons (level 'core'):
 * how a power retailer makes money (wholesale vs retail), 48 thirty-minute slots a day, and reading a retail bill.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest),
 * so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with telectricit- (CSS: core.css holds the shared kit). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen1 = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(n).toFixed(1); };
  var S = [];

  /* ======================= 1. How a power retailer makes money ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    var PRICE = 34.0;                     /* average retail price, ¥/kWh (all charges spread over kWh) */
    var MWH = 5000;                       /* Hoshizora Denki sells 5,000 MWh a month to 20,000 homes */
    var HOMES = 20000;
    /* where each ¥ per kWh goes: [key, label, note, ¥/kWh, tone] (bottom of the stack first) */
    var COST = [
      ['en', '卸電力の調達', 'JEPX＋相対契約', 14.0, 'purple'],
      ['net', '託送料金', '送配電事業者へ', 9.0, 'blue'],
      ['sur', '再エネ賦課金', 'そのまま受け渡し', 3.5, 'amber'],
      ['cap', '容量拠出金', 'そのまま受け渡し', 1.0, P + 'teal'],
      ['imb', 'インバランスと需給調整', '予測の外れ', 0.5, 'red'],
      ['ops', '自社の費用', '請求、コールセンター、営業', 4.0, 'gray']
    ];
    var COSTS = COST.reduce(function (s, c) { return s + c[3]; }, 0);
    var MARGIN = Math.round((PRICE - COSTS) * 10) / 10;
    var MPCT = Math.round(100 * MARGIN / PRICE);
    var MONTH = Math.round(MARGIN * MWH * 1000 / 1e6);           /* ¥ million a month */
    var SPIKE = 18.0;
    var SMARGIN = Math.round((MARGIN - (SPIKE - COST[0][3])) * 10) / 10;
    var SMONTH = Math.round(SMARGIN * MWH * 1000 / 1e6);
    if (COSTS !== 32 || MARGIN !== 2 || MPCT !== 6 || MONTH !== 10 || SMARGIN !== -2 || SMONTH !== -10 || MWH * 1000 / HOMES !== 250) throw new Error('em-money: data');

    var BASE = 380, K = 6, BX = 110, BW = 90;
    var BL = ids('b0 b1 b2 b3 b4 b5'), RW = ids('r0 r1 r2 r3 r4 r5');
    var W = ids('w0 w1');
    var ALL = ids('whs ret home grid price ptag bm leg sum spk moral').concat(BL);
    var html = svg(
      wire(W[0], 'M 222 56 L 296 56', { cls: P + 'wp ' + P + 'thick' }) +
      wire(W[1], 'M 502 56 L 576 56', { cls: P + 'wg ' + P + 'thick' }));
    html += box(p + 'whs', 20, 20, 200, hd('卸電力市場') + '<small>発電事業者が売り、JEPXの価格は30分ごとに変わる</small>', 'purple', P + 'node');
    html += box(p + 'ret', 300, 20, 200, hd('小売事業者') + '<small>ほしぞら電気 · 1kWhを¥14で買い¥34で売る</small>', 'green', P + 'node');
    html += box(p + 'home', 580, 20, 200, hd('家庭') + tf('<small>{0}世帯 · 月{1} MWh</small>', fmt(HOMES), fmt(MWH)), 'blue', P + 'node');
    html += chip(p + 'grid', 300, 112, 480, '電気そのものは送配電事業者の電線を通って届く', 'gray');
    COST.forEach(function (c, k) {
      html += I(BL[k], BX, BASE, '', { w: BW, h: 0, cls: P + 'blk ' + c[4] + ' hidden' });
    });
    html += I(p + 'bm', BX, BASE, '', { w: BW, h: 0, cls: P + 'blk green hidden' });
    html += I(p + 'price', 16, BASE - K * PRICE, '', { w: 200, cls: p + 'price hidden' });
    html += I(p + 'ptag', 16, BASE - K * PRICE - 34, '小売価格<br>¥34 / kWh', { w: 90, cls: p + 'tag hidden' });
    var rows = COST.map(function (c, k) {
      return tf('<div id="{0}" class="{1} {2}row"><i class="{2}sw"></i>', RW[k], c[4], P) + '<b>' + c[1] + '</b><small>' + c[2] + '</small>' +
        tf('<span id="{0}v">{1}</span></div>', RW[k], yen1(c[3]));
    }).join('') + tf('<div id="{0}rm" class="green {1}row {1}tot"><i class="{1}sw"></i>', p, P) + '<b>利益</b>' +
      tf('<span id="{0}rmv">{1}</span></div>', p, yen1(MARGIN));
    html += I(p + 'leg', 230, 148, rows, { w: 330, cls: 'card gray ' + P + 'box ' + p + 'legend hidden' });
    html += box(p + 'sum', 580, 148, 200, hd('通常の月') + field('利益', yen1(MARGIN) + ' / kWh') + field('割合', MPCT + '%') +
      field('× ' + fmt(MWH) + ' MWh', '¥' + MONTH + 'M'), 'green');
    html += box(p + 'spk', 580, 276, 200, hd('卸価格 ¥18') + field('利益', yen1(SMARGIN) + ' / kWh') + field('月間', '−¥' + Math.abs(SMONTH) + 'M'), 'red');
    html += moral(p + 'moral', '小売事業者は、固定の価格と動くコストの間の薄い差額で生きています。');

    /* stack the blocks for a given wholesale price */
    var stack = function (a, en, upto) {
      var vals = COST.map(function (c, k) { return k === 0 ? en : c[3]; });
      var cum = 0;
      vals.forEach(function (v, k) {
        a.css(BL[k], 'top', (BASE - K * (cum + v)) + 'px');
        a.css(BL[k], 'height', (K * v) + 'px');
        cum += v;
      });
      var m = Math.round((PRICE - cum) * 10) / 10;
      var top = m >= 0 ? BASE - K * PRICE : BASE - K * cum;
      a.css(p + 'bm', 'top', top + 'px');
      a.css(p + 'bm', 'height', (K * Math.abs(m)) + 'px');
      if (m < 0) a.add(p + 'bm', p + 'neg'); else a.rm(p + 'bm', p + 'neg');
      a.text(RW[0] + 'v', yen1(en));
      a.text(p + 'rmv', yen1(m));
      tone(a, p + 'rm', m < 0 ? 'red' : 'green');
      RW.forEach(function (id, k) { if (k < upto) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
      if (upto > COST.length) a.rm(p + 'rm', P + 'off'); else a.add(p + 'rm', P + 'off');
    };
    var st = function (a, on, w, upto, en, hl) {
      var show = ids(on).concat(BL.slice(0, Math.min(upto, BL.length)));
      paint(a, ALL, show);
      wires(a, W, ids(w));
      stack(a, en || COST[0][3], upto);
      mark(a, RW.concat(p + 'rm'), ids(hl || ''), P + 'hl');
    };
    var top3 = 'whs ret home';

    S.push({
      level: 'core', id: 'em-money', title: '電力小売事業者はどう稼ぐか', pillar: 'ビジネス', file: 'retailer-money.md',
      tag: '小売事業者は<b>卸</b>市場で電気を買い、前もって決めた<b>小売</b>価格で売り、多くの受け渡し費用を引いた薄い差額を手元に残します。',
      code: [
        '# 電力小売事業者の稼ぎ方',
        '卸：発電事業者が売り、価格は30分ごとに変わる',
        '小売：家庭は前もって決めた料金を払う',
        '小売事業者：ほしぞら電気、20,000世帯、月5,000 MWh',
        '',
        '# 1kWhあたり¥34の行き先（価格は例）',
        '- 卸電力の調達 ¥14.0（JEPX＋相対契約）',
        '- 託送料金 ¥9.0 → 送配電事業者',
        '- 再エネ賦課金 ¥3.5 → そのまま受け渡し',
        '- 容量拠出金 ¥1.0 → そのまま受け渡し',
        '- インバランスと需給調整 ¥0.5',
        '- 自社の費用 ¥4.0（請求、コールセンター、営業）',
        '- 利益 ¥2.0（約6%）→ 月¥10M',
        '',
        '# リスク',
        '卸価格 ¥14 → ¥18、小売価格は¥34のまま',
        '利益 ¥2.0 → −¥2.0：月¥10Mの赤字',
        '',
        '# まとめ',
        '固定の価格と動くコストの間の薄い差額'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '小売事業者では二つの市場が出会います。<b>卸</b>の側では発電事業者が電気を売り、価格は30分ごとに動きます。<b>小売</b>の側では家庭が前もって決まった料金を払います。',
          run: function (a) { st(a, top3, 'w0 w1', 0); a.flash(p + 'whs'); }, wait: 4400 },
        { line: [3], say: '例に使う小売事業者<b>ほしぞら電気</b>は、発電所も電線も持っていません。電気を買い、送配電事業者が届け、ほしぞら電気が請求書を送ります。',
          run: function (a) { st(a, top3 + ' grid', 'w0 w1', 0); a.flash(p + 'ret'); }, wait: 4000 },
        { line: [5, 6], say: '1kWhあたりの平均価格¥34の行き先を追いましょう。最初で最大の部分<b>¥14</b>は、JEPXや相対契約で電気そのものを買う費用です。',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 1, null, 'r0'); }, wait: 4000 },
        { line: [7], say: '<b>託送料金</b>は、電気を運ぶ規制下の送配電事業者に払う料金で、ここでは1kWhあたり¥9です。同じエリアではどの小売事業者も同じ単価を払います。',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 2, null, 'r1'); }, wait: 4200 },
        { line: [8, 9], say: '通り過ぎるだけのお金もあります。<b>再エネ賦課金</b>は国の支援制度へ、<b>容量拠出金</b>は何年も先に十分な発電所を用意するための費用です。',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 4, null, 'r2 r3'); }, wait: 4400 },
        { line: [10, 11], say: '次に小売事業者自身の費用です。予測が外れたときの<b>インバランス</b>料金に、請求、コールセンター、新規顧客の獲得が加わります。',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 6, null, 'r4 r5'); }, wait: 4200 },
        { line: [12], say: '残るのが<b>利益</b>で、1kWhあたり¥2、価格の約6%です。月5,000 MWhなら<b>¥10M</b>。確かに利益ですが、薄いのです。',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum', 'w0 w1', 7, null, 'rm'); a.flash(p + 'sum'); }, wait: 4200 },
        { line: [14, 15, 16], say: 'ここで寒い月が来て、卸価格が<b>¥18</b>に上がります。料金はすぐには変えられないので、コストが価格の線を超え、利益は<b>¥10Mの赤字</b>に変わります。',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum spk', 'w0 w1', 7, SPIKE, 'r0 rm'); a.flash(p + 'spk'); }, wait: 4800 },
        { line: [18, 19], say: 'これがビジネスの全体像です。固定の価格、動くコスト、そして薄い差額。この後のレッスンはすべて、その差額を守る話です。',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum spk moral', 'w0 w1', 7, SPIKE, 'r0 rm'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. 48 products a day ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    /* Hoshizora's demand (MWh per 30-min slot) and the JEPX price (¥/kWh) at the start of each hour; the
       half-hour slot in between is the average of its neighbours (rounded to 0.1). A cold weekday. */
    var HD = [3.5, 3.2, 3.0, 2.9, 2.9, 3.2, 3.8, 4.6, 4.9, 4.5, 4.1, 3.8, 3.7, 3.6, 3.6, 3.8, 4.2, 5.0, 5.6, 5.7, 5.5, 5.0, 4.5, 3.9];
    var HP = [9, 8.5, 8, 8, 8, 8.5, 11, 15, 16, 13, 10, 8, 7, 6.5, 7, 9, 13, 19, 24, 22, 17, 14, 12, 10];
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    var ex = function (a) { var o = []; a.forEach(function (v, h) { o.push(v); o.push(r1((v + a[(h + 1) % 24]) / 2)); }); return o; };
    var D = ex(HD), Q = ex(HP);
    var E = r1(D.reduce(function (s, v) { return s + v; }, 0));
    var C = Math.round(D.reduce(function (s, v, i) { return s + v * 1000 * Q[i]; }, 0));
    var WAVG = r1(C / (E * 1000)), SAVG = r1(Q.reduce(function (s, v) { return s + v; }, 0) / 48);
    var PK = 36, CH = 26;                                        /* slot index: 18:00–18:30 and 13:00–13:30 */
    var PKC = Math.round(D[PK] * 1000 * Q[PK]), CHC = Math.round(D[CH] * 1000 * Q[CH]);
    var METERS = 20000;
    if (D.length !== 48 || E !== 197.5 || C !== 2500970 || WAVG !== 12.7 || SAVG !== 11.8 || D[PK] !== 5.6 || Q[PK] !== 24 ||
      PKC !== 134400 || D[CH] !== 3.6 || Q[CH] !== 6.5 || CHC !== 23400 || METERS * 48 !== 960000) throw new Error('em-slots: data');

    var X0 = 60, SW = 10, BASE = 330, KD = 30, KP = 7;
    var BARS = D.map(function (v, i) { return p + 'q' + i; });
    var cx = function (i) { return X0 + SW * i + 4; };
    var pts = Q.map(function (v, i) { return cx(i) + ' ' + (BASE - KP * v); }).join(' L ');
    var ALL = ids('s1 s48 mid lgd lgp bars axl pk ch tot mtr dpk dch moral');
    var html = svg(
      tf('<path id="{0}axes" class="{1}axis" d="M 56 136 L 56 330 L 544 330"></path>', p, P));
    html += chip(p + 's1', 30, 24, 186, 'コマ1 · 00:00–00:30', 'blue');
    html += chip(p + 'mid', 222, 24, 126, '1日48コマ', 'gray');
    html += chip(p + 's48', 354, 24, 186, 'コマ48 · 23:30–24:00', 'blue');
    html += chip(p + 'lgd', 40, 72, 236, '棒：コマごとの調達量（MWh）', 'blue');
    html += chip(p + 'lgp', 288, 72, 252, '線：JEPX価格（¥/kWh）', 'red');
    html += I(p + 'bars', X0, 136, D.map(function (v, i) {
      return tf('<i id="{0}" class="{1}blk {2}bar" style="left:{3}px;top:{4}px;height:{5}px;width:8px"></i>', BARS[i], P, p, SW * i, 194 - Math.round(KD * v), Math.round(KD * v));
    }).join(''), { w: 480, h: 194, cls: p + 'bars hidden' });
    html += tf('<svg class="wires" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true" style="z-index:3"><path id="{0}pl" class="{1}pline {1}sp" d="M {2}"></path></svg>', p, P, pts);
    html += I(p + 'axl', 40, 336, [0, 6, 12, 18, 24].map(function (h, k) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px">{2}:00</span>', P, 120 * k, (h < 10 ? '0' : '') + h);
    }).join(''), { w: 520, cls: 'hidden' });
    html += I(p + 'dpk', cx(PK) - 5, BASE - KP * Q[PK] - 5, '', { cls: p + 'dot red hidden' });
    html += I(p + 'dch', cx(CH) - 5, BASE - KP * Q[CH] - 5, '', { cls: p + 'dot green hidden' });
    html += box(p + 'pk', 560, 20, 220, hd('コマ37 · 18:00–18:30') + field('平均負荷', fmt(D[PK] * 2000) + ' kW') +
      field('電力量', D[PK] + ' MWh') + tf('<div class="field" id="{0}pkc"><i>× ¥{1}</i><b>¥{2}</b></div>', p, Q[PK], fmt(PKC)), 'amber');
    html += box(p + 'ch', 560, 154, 220, hd('コマ27 · 13:00–13:30') + field('電力量', D[CH] + ' MWh') +
      field('× ¥' + Q[CH], '¥' + fmt(CHC)), 'green');
    html += box(p + 'tot', 560, 258, 220, hd('1日全体') + field('電力量', E + ' MWh') + field('費用', '¥' + fmt(C)) +
      field('1kWhあたりの支払い', '¥' + WAVG) + field('単純平均', '¥' + SAVG), 'purple');
    html += chip(p + 'mtr', 40, 362, 500, fmt(METERS) + ' 台のスマートメーター × 48回 = ' + fmt(METERS * 48) + ' 件の値（1日）', 'gray');
    html += moral(p + 'moral', '電気は1日1つではなく、48の商品として取引されます。');

    var st = function (a, on, hl) {
      paint(a, ALL, ids(on));
      mark(a, [p + 'pl'], lst(on).indexOf('lgp') >= 0 ? [p + 'pl'] : [], P + 'on');
      mark(a, [BARS[PK]], hl === 'pk' || hl === 'both' ? [BARS[PK]] : [], P + 'hl');
      mark(a, [BARS[CH]], hl === 'ch' || hl === 'both' ? [BARS[CH]] : [], P + 'cheap');
    };
    var base = 's1 s48 mid axl';

    S.push({
      level: 'core', id: 'em-slots', title: '30分コマ：1日48の商品', pillar: '市場の基本', file: 'thirty-minute-slots.md',
      tag: '日本の市場では、1日を<b>30分ずつ48コマ</b>に分けます。コマごとに調達し、価格が付き、計量され、精算されます。',
      code: [
        '# 1日48コマ',
        'コマ1 = 00:00–00:30 … コマ48 = 23:30–24:00',
        'ほしぞら電気はコマごとに調達・計画・精算する',
        '  （寒い平日、データは例）',
        '',
        '# 1コマのkWとkWh',
        '電力量（kWh）= 平均kW × 0.5時間',
        'JEPXはコマごとに価格を付ける',
        '',
        'コマ37：5.6 MWh × ¥24 = ¥134,400',
        '  （平均負荷11,200 kWが30分）',
        'コマ27：3.6 MWh × ¥6.5 = ¥23,400',
        '',
        '# 1日全体',
        '197.5 MWh、費用¥2,500,970',
        '支払いは1kWhあたり¥12.7、単純平均価格は¥11.8',
        '価格のピークに需要もピーク',
        '',
        '# 計量',
        'メーター20,000台 × 48 = 1日960,000件',
        'まとめ：1日1つではなく48の商品'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '市場は「1日分の電気」を売るのではありません。30分ずつの<b>48コマ</b>を売ります。コマ1は午前0時に始まり、コマ48は次の午前0時に終わります。',
          run: function (a) { st(a, base); a.flash(p + 'mid'); }, wait: 4000 },
        { line: [2, 3], say: '寒い平日に、ほしぞら電気が各コマで買う必要のある電力量です。棒の一本一本が別々の調達です。',
          run: function (a) { st(a, base + ' lgd bars'); }, wait: 3600 },
        { line: [5, 6, 10], say: 'kWは速さ、kWhは量です。コマ37では家庭が30分間、平均<b>11,200 kW</b>を使います。11,200 × 0.5 = <b>5,600 kWh</b>、つまり5.6 MWhです。',
          run: function (a) { st(a, base + ' lgd bars pk', 'pk'); a.flash(p + 'pk'); }, wait: 4400 },
        { line: [7], say: 'コマごとに<b>JEPX価格</b>もあります。夜間と昼は安く、冬の夕方がいちばん高くなります。',
          run: function (a) { st(a, base + ' lgd lgp bars pk', 'pk'); }, wait: 3800 },
        { line: [9], say: 'コマの費用は電力量 × 価格です。コマ37は需要が大きく価格も最高で、5.6 MWh × ¥24 = わずか30分で<b>¥134,400</b>です。',
          run: function (a) { st(a, base + ' lgd lgp bars pk dpk', 'pk'); a.flash(p + 'pkc'); }, wait: 4200 },
        { line: [11], say: '13:00の価格は¥6.5。コマ27はたった<b>¥23,400</b>です。同じ日の二つのコマで、費用がほぼ6倍違います。',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch dpk dch', 'both'); a.flash(p + 'ch'); }, wait: 4200 },
        { line: [13, 14, 15, 16], say: '48コマを合計すると197.5 MWhで<b>¥2.5M</b>。ほしぞら電気の支払いは1kWhあたり<b>¥12.7</b>で、単純平均価格の¥11.8より高くなります。価格のピークに需要もピークになるからです。',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch', 'both'); a.flash(p + 'tot'); }, wait: 4800 },
        { line: [18, 19], say: '顧客も同じように計量されます。<b>スマートメーター</b>は30分ごとに記録するので、20,000世帯で1日960,000件の値が生まれ、コマごとに精算されます。',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch mtr', 'both'); a.flash(p + 'mtr'); }, wait: 4400 },
        { line: [20], say: '予測も調達もメーターも請求も、同じ30分の区切りを使います。日ではなく<b>コマ</b>で考えましょう。',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch mtr moral', 'both'); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Reading a retail bill ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    var KWH = 260, AMP = 30;
    var T1 = 120, T2 = 300;                                     /* tier limits, kWh */
    var R = [30.00, 36.50, 40.00];                               /* example energy rates, ¥/kWh (tax included) */
    var BASIC = 900, FCA = 1.50, SUR = 3.50;
    var Q1 = Math.min(KWH, T1), Q2 = Math.max(0, Math.min(KWH, T2) - T1), Q3 = Math.max(0, KWH - T2);
    /* [key, label, calc, yen, who decides, tone] */
    var ROWS = [
      ['bas', '基本料金', AMP + ' A契約', BASIC, '小売事業者の料金', 'green'],
      ['t1', '電力量料金 第1段階', Q1 + ' kWh × ¥' + R[0].toFixed(2), Math.round(Q1 * R[0]), '小売事業者の料金', 'green'],
      ['t2', '電力量料金 第2段階', Q2 + ' kWh × ¥' + R[1].toFixed(2), Math.round(Q2 * R[1]), '小売事業者の料金', 'green'],
      ['fca', '燃料費調整額', KWH + ' kWh × +¥' + FCA.toFixed(2), Math.round(KWH * FCA), '算定式：燃料の輸入価格', 'amber'],
      ['sur', '再エネ賦課金', KWH + ' kWh × ¥' + SUR.toFixed(2), Math.round(KWH * SUR), '全国一律、毎年決定', 'purple']
    ];
    var TOTAL = ROWS.reduce(function (s, r) { return s + r[3]; }, 0);
    var PER = Math.round(10 * TOTAL / KWH) / 10;
    if (Q3 !== 0 || ROWS.map(function (r) { return r[3]; }).join() !== '900,3600,5110,390,910' || TOTAL !== 10910 || PER !== 42) throw new Error('em-bill: data');

    var RY = function (k) { return 24 + 54 * k; };
    var RI = ROWS.map(function (r) { return p + 'r' + r[0]; }), WI = ROWS.map(function (r) { return p + 'w' + r[0]; });
    var ALL = ids('mtr tot moral').concat(RI, WI);
    var html = box(p + 'mtr', 20, 24, 170, hd('スマートメーター') + tf('<div class="{0}meter">{1} kWh</div>', p, KWH) +
      '<small>今月 · ' + AMP + ' A契約</small>' +
      tf('<span class="{0}hbar blue" style="--c:var(--blue)"><i style="--v:{1}"></i></span>', P, Math.round(100 * KWH / 350)) +
      '<small>第1段階は120 kWhまで · 第2段階は300まで · それ以上は第3段階</small>', 'blue');
    ROWS.forEach(function (r, k) {
      html += I(RI[k], 210, RY(k), tf('<div class="{0}row" style="margin:0">', P) + '<b>' + r[1] + '</b>' +
        tf('<span>¥{0}</span></div>', fmt(r[3])) + '<small>' + r[2] + '</small>', { w: 340, cls: 'card ' + r[5] + ' ' + P + 'box ' + p + 'bill hidden' });
      html += chip(WI[k], 570, RY(k) + 10, 210, r[4], r[5]);
    });
    html += I(p + 'tot', 210, RY(5), tf('<div class="{0}row" style="margin:0">', P) + '<b>今月の合計</b>' +
      tf('<span>¥{0}</span></div>', fmt(TOTAL)) + '<small>¥' + PER.toFixed(1) + ' /kWh（平均）</small>', { w: 340, cls: 'card gray ' + P + 'box ' + p + 'bill hidden' });
    html += moral(p + 'moral', '請求のうち小売事業者自身の価格は一部だけです。');

    var upto = function (k) { return RI.slice(0, k).concat(WI.slice(0, k)); };
    var st = function (a, k, more, hl, dim) {
      paint(a, ALL, [p + 'mtr'].concat(upto(k), ids(more || '')));
      mark(a, RI, ids(hl || ''), P + 'hl');
      mark(a, RI.concat(WI), dim ? RI.slice(3).concat(WI.slice(3)) : [], P + 'dim');
    };

    S.push({
      level: 'core', id: 'em-bill', title: '電気料金の請求書を読む', pillar: '料金', file: 'retail-bill.md',
      tag: '日本の家庭の電気料金は四つの部分からなります。<b>基本料金</b>、段階制の<b>電力量料金</b>、<b>燃料費調整額</b>、<b>再エネ賦課金</b>です。',
      code: [
        '# 家庭の請求（価格は例、税込み）',
        '今月の使用量：260 kWh · 契約30 A',
        '',
        '# 基本料金',
        '30 A契約：¥900、0 kWhでもかかる',
        '',
        '# 電力量料金（3段階）',
        '第1段階 120 kWhまで：120 × ¥30.00 = ¥3,600',
        '第2段階 120–300 kWh：140 × ¥36.50 = ¥5,110',
        '第3段階 300 kWh超：¥40.00（今回は該当なし）',
        '',
        '# 燃料費調整額',
        '260 × +¥1.50 = ¥390（マイナスもある）',
        '',
        '# 再エネ賦課金',
        '260 × ¥3.50 = ¥910',
        '',
        '合計 ¥10,910 · 1kWhあたり約¥42',
        'まとめ：小売事業者自身の価格は請求の一部だけ'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'まずメーターから。この家庭は30 A契約で、今月<b>260 kWh</b>を使いました。請求のすべての行は、この二つの事実から計算されます。',
          run: function (a) { st(a, 0); a.flash(p + 'mtr'); }, wait: 3800 },
        { line: [3, 4], say: '<b>基本料金</b>は使用量ではなく契約の大きさ（ここでは30アンペア）で決まります。使用量がゼロの月でもかかります。',
          run: function (a) { st(a, 1, '', 'rbas'); }, wait: 4000 },
        { line: [6, 7], say: '<b>電力量料金</b>は1kWhごとに増えます。最初の120 kWhは最も安い¥30。生活に必要な基本的な量は安く抑えられています。',
          run: function (a) { st(a, 2, '', 'rt1'); }, wait: 4000 },
        { line: [8, 9], say: '次の140 kWhは<b>第2段階</b>の¥36.50です。300 kWhを超えると、さらに高い第3段階の単価になります。段階制は節電を後押しします。',
          run: function (a) { st(a, 3, '', 'rt2'); }, wait: 4000 },
        { line: [11, 12], say: '<b>燃料費調整額</b>は、数か月前のLNGや石炭など燃料の平均輸入価格に連動します。ここでは1kWhあたり+¥1.50。燃料が安いときはマイナスになります。',
          run: function (a) { st(a, 4, '', 'rfca'); }, wait: 4600 },
        { line: [14, 15], say: '<b>再エネ賦課金</b>は再生可能エネルギーの支援制度の財源です。国が毎年、全国一律の1kWhあたりの単価を決め、どの小売事業者も請求します。',
          run: function (a) { st(a, 5, '', 'rsur'); }, wait: 4600 },
        { line: [17], say: '合計は<b>¥10,910</b>、1kWhあたり約¥42です。料金表が変わらなくても、燃料の高い月には同じ260 kWhがもっと高くなります。',
          run: function (a) { st(a, 5, 'tot'); a.flash(p + 'tot'); }, wait: 4000 },
        { line: [3, 6], say: '小売事業者はどこで競争できるのでしょう。<b>料金メニュー</b>、つまり基本料金と電力量料金（とサービス）だけです。残りの二行は算定式と全国一律の単価で決まります。',
          run: function (a) { st(a, 5, 'tot', 'rbas rt1 rt2', true); }, wait: 4600 },
        { line: [18], say: 'ですからプランを比べるときは、小売事業者が決められる部分を比べ、燃料費調整の仕組みも確認しましょう。',
          run: function (a) { st(a, 5, 'tot moral', 'rbas rt1 rt2', true); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-money': {
      facts: [['卸', '発電事業者やトレーダーがJEPXや相対契約でまとめて売る電気'],
        ['小売', '需給契約と料金メニューに基づいて最終需要家に売る電気'],
        ['託送料金', '顧客に電気を届けてもらうために小売事業者が送配電事業者に払う、規制された料金'],
        ['受け渡し費用', '再エネ賦課金のように、小売事業者が集めてそのまま渡す費用'],
        ['スプレッド（差額）', '1kWhあたりの小売価格からすべての費用を引いた額。小売事業者の利益']],
      pitfalls: ['売上を利益と思い込むこと。1円の大半は数週間のうちに出ていきます。',
        '寒い月への余裕を持たずに、今日の卸価格で固定料金を決めること。',
        '自社の費用（請求、コールセンター、営業）がkWhではなく顧客ごとにかかることを忘れること。'],
      uses: ['新しい小売事業者は、料金プランを出す前に1kWhあたりのコスト構成を作ります。',
        '財務チームは、1kWhあたりの利益を月別・顧客層別に追います。',
        'リスクチームは、高い卸価格でコスト構成のストレステストをします。'],
      interview: [{ q: '電力小売の利益はなぜこれほど薄いのですか？', a: '価格の大半は電力量、託送料金、受け渡し費用で、小売事業者には変えられません。競争できるのは小さな部分だけで、しかも料金は固定のまま卸価格が動きます。' },
        { q: '発電所を持たない小売事業者は、実際には何を持っているのですか？', a: '顧客、契約、予測と取引の力、そして請求とサービスのシステムです。電気は市場から来て、電線は送配電事業者のものです。' }]
    },
    'em-slots': {
      facts: [['コマ', '30分の区切り。1日に48ある'],
        ['kWとkWh', 'kWは使う速さ。kWh = 平均kW × 時間。1コマならkWh = kW × 0.5'],
        ['数量加重平均価格', '総費用 ÷ 総kWh。小売事業者が実際に1kWhあたり払った額'],
        ['30分値', 'スマートメーターの1コマ分の値。精算の基礎']],
      pitfalls: ['市場価格の単純平均を供給コストとみなすこと。需要で加重したコストのほうが普通は高くなります。',
        '負荷を1コマの電力量に換算するときにkWとkWhを取り違えること。',
        '1日の合計を予測して、48コマに均等に割り振ること。'],
      uses: ['調達チームは翌日分の電気をコマごとに買います。',
        '料金チームは顧客の30分ごとの使い方をコマの価格と比べ、プランが利益を出すか判断します。',
        '精算では、すべてのコマで計画値と計量値を比べます。'],
      interview: [{ q: '月のkWhが同じ二人の顧客で、小売事業者のコストが違うことがあるのはなぜですか？', a: 'コストは30分コマごとに決まるからです。高い夕方のコマに多く使う顧客は、夜間や昼に使う顧客よりコストがかかります。' }]
    },
    'em-bill': {
      facts: [['基本料金', '契約の大きさで決まる毎月の定額（エリアやプランによりアンペアまたはkVA）'],
        ['電力量料金', '1kWhあたりの価格。規制料金の家庭向けは上がっていく3段階'],
        ['燃料費調整額', '過去の燃料平均輸入価格に連動する、1kWhあたりのプラスまたはマイナス'],
        ['再エネ賦課金', '再エネ支援の財源となる1kWhあたりの料金。全国一律で年度ごとに決定'],
        ['検針日', '顧客ごとの請求の月が始まり、終わる日']],
      pitfalls: ['使用量の少ない人について、電力量料金だけで比べて基本料金を無視すること。',
        '燃料費調整の仕組みが、どの小売事業者の自由料金プランでも同じだと思い込むこと。',
        '再エネ賦課金を小売事業者の収入として扱うこと。'],
      uses: ['請求システムは計量したkWhと料金表から各行を計算します。',
        'カスタマーサービスは、値上げではなく燃料費調整による請求増を説明します。',
        '比較サイトは、代表的な使用量での請求総額でプランを並べます。'],
      interview: [{ q: '小売事業者は価格を変えていないのに、顧客の請求が上がりました。考えられる理由は？', a: '使用量の増加、上の段階への移行、燃料価格の上昇による燃料費調整額の上昇、または新年度の再エネ賦課金の単価です。' }]
    }
  });
})();
