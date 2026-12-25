/* Electricity Markets & Retail track: Advanced lessons (level 'adv'):
 * risks, regulation, digital and AI: hedging wholesale price risk, Japan's market rules and who oversees them,
 * and AI forecasting with demand response.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are structural.
 * Every class and id starts with telectricit- (kit in core.css, this level in advanced.css). */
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
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Hedging price risk ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    var ALLOW = 14, BASEM = 2, MWH = 5000;           /* menu allows ¥14/kWh for energy; margin ¥2 at that cost */
    var HR = 0.75, FWD = 14.4;                       /* hedge ratio, forward price ¥/kWh */
    var SPOT = [10, 14, 18, 30];
    var UN = SPOT.map(function (s) { return r1(BASEM + ALLOW - s); });
    var HG = SPOT.map(function (s) { return r1(BASEM + ALLOW - (HR * FWD + (1 - HR) * s)); });
    var MU = UN.map(function (m) { return r1(m * MWH / 1000); }), MH = HG.map(function (m) { return r1(m * MWH / 1000); });
    var RU = r1(UN[0] - UN[3]), RH = r1(HG[0] - HG[3]);
    if (UN.join() !== '6,2,-2,-14' || HG.join() !== '2.7,1.7,0.7,-2.3' || MU.join() !== '30,10,-10,-70' ||
      MH.join() !== '13.5,8.5,3.5,-11.5' || RU !== 20 || RH !== 5) throw new Error('em-hedging: data');

    var ZERO = 200, K = 9, GX = function (g) { return 44 + 106 * g; };
    var UB = SPOT.map(function (s, g) { return p + 'u' + g; }), HB = SPOT.map(function (s, g) { return p + 'h' + g; });
    var UL = SPOT.map(function (s, g) { return p + 'ul' + g; }), HL = SPOT.map(function (s, g) { return p + 'hl' + g; });
    var SL = SPOT.map(function (s, g) { return p + 's' + g; });
    var bar = function (id, x, m, t) {
      var h = Math.round(Math.abs(m) * K);
      return I(id, x, m >= 0 ? ZERO - h : ZERO, '', { w: 34, h: Math.max(h, 2), cls: P + 'blk ' + t + ' hidden' });
    };
    var lab = function (id, x, m) {
      var h = Math.round(Math.abs(m) * K);
      return I(id, x - 8, m >= 0 ? ZERO - h - 18 : ZERO + h + 3, (m < 0 ? '−' : '+') + Math.abs(m).toFixed(1), { w: 50, cls: P + 'lbl ' + P + 'c ' + p + 'v hidden' });
    };
    var ALL = ids('set lgu lgh hed rng moral').concat(UB, HB, UL, HL, SL);
    var html = svg(tf('<path id="{0}zero" class="{1}axis" d="M 30 200 L 470 200"></path>', p, P));
    html += chip(p + 'set', 14, 14, 772, '料金は固定：電力量に1kWhあたり¥14 · 利益¥2.0 · 月5,000 MWh', 'gray');
    html += chip(p + 'lgu', 30, 60, 200, '赤：ヘッジなし', 'red');
    html += chip(p + 'lgh', 240, 60, 200, '青：75%ヘッジ', 'blue');
    SPOT.forEach(function (s, g) {
      var x = GX(g);
      html += I(SL[g], x - 10, 104, 'スポット ¥' + s, { w: 92, cls: P + 'lbl ' + P + 'c hidden' });
      html += bar(UB[g], x, UN[g], 'red') + lab(UL[g], x, UN[g]);
      html += bar(HB[g], x + 38, HG[g], 'blue') + lab(HL[g], x + 38, HG[g]);
    });
    html += box(p + 'hed', 500, 104, 286, hd('ヘッジの内訳') + field('先渡 ¥14.4', '75%') + field('スポットに残す', '25%') +
      '<small>電力量コスト = 0.75 × 14.4 + 0.25 × スポット</small>', 'blue');
    html += box(p + 'rng', 500, 250, 286, hd('寒い月、スポット¥30') + field('ヘッジなし', '−¥70M') + field('75%ヘッジ', '−¥11.5M') +
      field('利益の振れ幅', '¥20 → ¥5'), 'purple');
    html += moral(p + 'moral', 'ヘッジは上振れを少し手放し、悪い月を生き延びるためのものです。');

    var N = notes('em-hedging', [
      ['h1', '# 価格リスクのヘッジ（価格は例）'],
      ['st', '料金は固定。電力量に1kWhあたり¥14を見込む'],
      ['mg', '¥14なら利益¥2.0 · 月5,000 MWh'],
      ['b1', ''],
      ['h2', '# ヘッジなし：利益 = 2 + 14 − スポット'],
      ['un', 'スポット ¥10 / 14 / 18 / 30 → +6 / +2 / −2 / −14'],
      ['cm', '1か月スポット¥30：−¥14 × 5,000 MWh = −¥70M'],
      ['b2', ''],
      ['h3', '# ¥14.4の先渡で75%をヘッジ'],
      ['hw', '発電事業者と契約、または取引所の先物'],
      ['hc', 'コスト = 0.75 × 14.4 + 0.25 × スポット'],
      ['hg', '利益 +2.7 / +1.7 / +0.7 / −2.3'],
      ['b3', ''],
      ['h4', '# トレードオフ'],
      ['tr', '利益の振れ幅：¥20 → ¥5'],
      ['up', '平穏な月は少し減る（¥10M → ¥8.5M）'],
      ['vr', '数量リスク：寒い日は需要と価格が一緒に上がる'],
      ['b4', ''],
      ['tk', 'まとめ：上振れを少し手放し、悪い月を生き延びる']
    ]);
    var st = function (a, on, nU, nH, hl) {
      var show = ids(on).concat(SL);
      show = show.concat(UB.slice(0, nU), UL.slice(0, nU), HB.slice(0, nH), HL.slice(0, nH));
      paint(a, ALL, show);
      a.show(p + 'zero');
      mark(a, UB.concat(HB), ids(hl || ''), P + 'hl');
    };

    S.push({
      level: 'adv', id: 'em-hedging', title: '卸電力価格リスクのヘッジ', pillar: 'リスク', file: 'hedging.md',
      tag: '料金を固定している小売事業者は、卸電力価格の動きをすべて受けます。<b>ヘッジ</b>は数量の一部の価格を前もって固定し、結果の振れ幅を狭めます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'st', 'mg'), say: 'ほしぞら電気の料金は何か月も固定です。電力量に<b>1kWhあたり¥14</b>を見込み、調達コストがちょうどその額なら¥2.0の利益が出ます。',
          run: function (a) { st(a, 'set', 0, 0); a.flash(p + 'set'); }, wait: 4000 },
        { line: N.at('h2', 'un'), say: '<b>ヘッジなし</b>なら、利益は単純に 2 + 14 − スポット です。安い月は大きく稼げますが、¥18でもう¥2の損です。',
          run: function (a) { st(a, 'set lgu', 4, 0); }, wait: 4200 },
        { line: N.at('cm'), say: 'スポットが¥30の寒い月は<b>1kWhあたり¥14</b>の損です。5,000 MWhなら<b>−¥70M</b>、通常の利益の7か月分が消えます。',
          run: function (a) { st(a, 'set lgu', 4, 0, 'u3'); a.flash(p + 'u3'); }, wait: 4600 },
        { line: N.at('h3', 'hw'), say: 'そこでほしぞら電気は、翌月の数量の<b>75%</b>を<b>¥14.4</b>の固定価格で前もって買います。発電事業者との先渡契約や、取引所の先物です。',
          run: function (a) { st(a, 'set lgu hed', 4, 0); a.flash(p + 'hed'); }, wait: 4400 },
        { line: N.at('hc', 'hg'), say: 'これで価格が動くのは数量の4分の1だけです。電力量コスト = 0.75 × 14.4 + 0.25 × スポット となり、青い棒は上にも下にもずっと短くなります。',
          run: function (a) { st(a, 'set lgu lgh hed', 4, 4); }, wait: 4600 },
        { line: N.at('hg'), say: 'スポット¥30でも損は1kWhあたり¥2.3、−¥70Mではなく<b>−¥11.5M</b>です。痛手ですが、会社は生き残ります。',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4, 'u3 h3'); a.flash(p + 'rng'); }, wait: 4400 },
        { line: N.at('h4', 'up'), say: 'その代償として、平穏な月の利益は少し減り（¥2.0ではなく¥1.7）、安い月の思わぬ利益もほとんど逃します。',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4, 'u0 h0 u1 h1'); }, wait: 4400 },
        { line: N.at('tr', 'vr'), say: '結果の振れ幅は1kWhあたり<b>¥20から¥5</b>に縮みます。ただし注意点が一つ。寒い日は価格と一緒に需要も増えるので、ヘッジしていない分がいちばん痛いときに膨らみます。',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4); a.flash(p + 'rng'); }, wait: 4800 },
        { line: N.at('tk'), say: 'ヘッジの目的は勝つことではなく、事業を続けることです。どれだけ価格変動に残してよいかはリスク限度で決めます。',
          run: function (a) { st(a, 'set lgu lgh hed rng moral', 4, 4); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Rules of Japan's retail market ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    /* [key, year, text, tone] */
    var TL = [
      ['y0', 2000, '大口需要家（特別高圧）が選べるように', 'gray'],
      ['y1', 2005, '高圧の需要家全体に拡大', 'gray'],
      ['y2', 2015, '広域機関と監視委員会が発足', 'amber'],
      ['y3', 2016, '小売全面自由化：家庭も選べる', 'green'],
      ['y4', 2020, '送配電部門の法的分離', 'blue']
    ];
    if (TL.length !== 5 || TL[3][1] !== 2016) throw new Error('em-rules: data');
    var TI = TL.map(function (t) { return p + t[0]; });
    var DUTY = ['小売電気事業者として経産省に登録', '顧客に十分な供給力を確保', '契約前に条件を説明し、書面を交付', '苦情と顧客データを適切に扱う'];
    var DR = DUTY.map(function (d, k) { return p + 'r' + k; });
    var W = ids('w0 w1 w2 w3');
    var ALL = ids('meti egc occto grid ret line moral').concat(TI);
    var html = svg(
      wire(W[0], 'M 206 196 L 226 210', { cls: P + 'wa' }) +
      wire(W[1], 'M 206 306 L 226 290', { cls: P + 'wr' }) +
      wire(W[2], 'M 594 196 L 574 210', { cls: P + 'wa' }) +
      wire(W[3], 'M 594 306 L 574 290', { cls: P + 'wb' }));
    html += I(p + 'line', 20, 56, '', { w: 760, h: 2, cls: p + 'tline hidden' });
    TL.forEach(function (t, k) {
      html += box(TI[k], 14 + 156 * k, 18, 148, hd(String(t[1])) + '<small>' + t[2] + '</small>', t[3]);
    });
    html += box(p + 'meti', 14, 160, 192, hd('経済産業省') + '<small>小売事業者の登録、ルール作り</small>', 'amber');
    html += box(p + 'egc', 14, 272, 192, hd('監視委員会（EGC）') + '<small>公正な取引と顧客対応を監視</small>', 'red');
    html += box(p + 'occto', 594, 160, 192, hd('広域機関（OCCTO）') + '<small>計画、スイッチング、広域の需給</small>', 'amber');
    html += box(p + 'grid', 594, 272, 192, hd('一般送配電事業者') + '<small>送配電網とメーター。どの小売にも同じ条件</small>', 'blue');
    html += I(p + 'ret', 228, 160, hd('小売事業者の義務') + DUTY.map(function (d, k) {
      return tf('<div id="{0}" class="{1}row green"><i class="{1}sw"></i><b>', DR[k], P) + d + '</b></div>';
    }).join(''), { w: 344, cls: 'card green ' + P + 'box hidden' });
    html += moral(p + 'moral', '競争の自由には、顧客と系統への義務が伴います。');

    var N = notes('em-rules', [
      ['h1', '# 日本の市場開放の歩み'],
      ['y0', '2000年：特別高圧の需要家が供給者を選べるように'],
      ['y1', '2005年：高圧の需要家全体（50 kW以上）に拡大'],
      ['y2', '2015年：広域機関と監視委員会（EGC）が発足'],
      ['y3', '2016年4月：家庭を含む小売全面自由化'],
      ['y4', '2020年4月：送配電部門の法的分離'],
      ['b1', ''],
      ['h2', '# だれが何をするか'],
      ['me', '経済産業省：登録、ルール'],
      ['eg', '電力・ガス取引監視等委員会（EGC）：市場を監視'],
      ['oc', '広域機関（OCCTO）：計画、スイッチング、広域の需給'],
      ['gr', '一般送配電事業者：中立な送配電網とメーター'],
      ['b2', ''],
      ['h3', '# 小売事業者の義務'],
      ['d1', '小売電気事業者として登録する'],
      ['d2', '顧客に十分な供給力を確保する'],
      ['d3', '契約前に条件を説明し、書面を交付する'],
      ['d4', '苦情に対応し、顧客データを守る'],
      ['b3', ''],
      ['tk', 'まとめ：競争の自由には義務が伴う']
    ]);
    var st = function (a, nT, on, w, nD, hl) {
      paint(a, ALL, TI.slice(0, nT).concat(ids('line ' + (on || ''))));
      wires(a, W, ids(w || ''));
      DR.forEach(function (id, k) { if (k < nD) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
      mark(a, TI.concat(ids('meti egc occto grid')), ids(hl || ''), P + 'hl');
    };
    var actors = 'meti egc occto grid ret', W4 = 'w0 w1 w2 w3';

    S.push({
      level: 'adv', id: 'em-rules', title: '市場のルール：自由化とその監督', pillar: '規制', file: 'market-rules.md',
      tag: '日本は電力小売を段階的に開放し、<b>2016年の全面自由化</b>と<b>2020年の送配電分離</b>に至りました。小売事業者は自由に競争しますが、登録と顧客保護の義務を負います。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'y0', 'y1'), say: '選択の自由は大口から始まりました。<b>2000年</b>に最大級の需要家が供給者を選べるようになり、<b>2005年</b>にはオフィスや工場など高圧の需要家全体に広がりました。',
          run: function (a) { st(a, 2, '', '', 0, 'y0 y1'); }, wait: 4400 },
        { line: N.at('y2'), say: '<b>2015年</b>には二つの審判役が生まれました。エリアをまたいで系統を調整する<b>広域機関（OCCTO）</b>と、市場を監視する監視委員会です。',
          run: function (a) { st(a, 3, '', '', 0, 'y2'); }, wait: 4200 },
        { line: N.at('y3'), say: '<b>2016年4月</b>、すべての家庭が小売事業者を選べるようになりました。ガス会社や通信会社からスタートアップまで、数百の新しい小売事業者が登録しました。',
          run: function (a) { st(a, 4, '', '', 0, 'y3'); a.flash(TI[3]); }, wait: 4200 },
        { line: N.at('y4'), say: '<b>2020年4月</b>、大手電力会社の送配電部門が別会社になり、送配電網はどの小売事業者も同じように扱うようになりました。',
          run: function (a) { st(a, 5, '', '', 0, 'y4'); }, wait: 4200 },
        { line: N.at('h2', 'me', 'eg'), say: '<b>経済産業省</b>は小売事業者を登録し、ルールを定めます。<b>監視委員会</b>は公正な取引と顧客への対応をチェックし、対応を勧告できます。',
          run: function (a) { st(a, 5, actors, 'w0 w1', 0, 'meti egc'); }, wait: 4400 },
        { line: N.at('oc', 'gr'), say: '<b>広域機関</b>は計画を受け付け、スイッチングのシステムを運営します。<b>一般送配電事業者</b>は電気を運び、メーターを読み、だれにでも同じ条件を提供しなければなりません。',
          run: function (a) { st(a, 5, actors, W4, 0, 'occto grid'); }, wait: 4400 },
        { line: N.at('h3', 'd1', 'd2'), say: '小売事業者は販売前に<b>登録</b>し、顧客に<b>十分な供給力を確保</b>しなければなりません。買えない電気を約束してはいけません。',
          run: function (a) { st(a, 5, actors, W4, 2); }, wait: 4200 },
        { line: N.at('d3', 'd4'), say: '契約の前には<b>条件を説明</b>して書面を渡し、その後も苦情に対応し、顧客データを守ります。',
          run: function (a) { st(a, 5, actors, W4, 4); }, wait: 4200 },
        { line: N.at('tk'), say: '自由化はルールをなくしたのではなく、置き換えたのです。コンプライアンスも商品の一部です。',
          run: function (a) { st(a, 5, actors + ' moral', W4, 4); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. AI forecasting and demand response ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    var MWH = 5000, OLD = 5.0, NEW = 3.0, PEN = 6;          /* monthly MWh, error %, extra ¥/kWh per missed kWh */
    var MO = MWH * OLD / 100, MN = MWH * NEW / 100;
    var SAVE_M = (MO - MN) * 1000 * PEN, SAVE_Y = SAVE_M * 12;
    var HOMES = 2000, CUT = 0.5, PEAK = 40, REWARD = 15, EVENTS = 20;
    var DR_KWH = HOMES * CUT, DR_EV = DR_KWH * (PEAK - REWARD), DR_Y = DR_EV * EVENTS;
    if (MO !== 250 || MN !== 150 || SAVE_M !== 600000 || SAVE_Y !== 7200000 || DR_KWH !== 1000 || DR_EV !== 25000 || DR_Y !== 500000) throw new Error('em-ai: data');

    var G = ids('g0 g1 g2 g3');
    var W = ids('w0 w1 w2 w3');
    var ALL = ids('inp mdl old new sav dr1 dr2 dr3 dr4 moral').concat(G);
    var html = svg(
      wire(W[0], 'M 196 50 L 218 50', { cls: P + 'wm' }) +
      wire(W[1], 'M 640 78 L 640 92', { cls: P + 'wa' }) +
      wire(W[2], 'M 640 162 L 640 176', { cls: P + 'wa' }) +
      wire(W[3], 'M 640 242 L 640 256', { cls: P + 'wg' }));
    html += box(p + 'inp', 14, 14, 182, hd('入力') + '<small>30分値のメーターデータ、天気、暦</small>', 'gray');
    html += box(p + 'mdl', 220, 14, 250, hd('AI需要モデル') + '<small>パターンからコマごとに学習</small>', 'purple');
    html += box(p + 'old', 14, 94, 456, hd('旧モデル：誤差5.0%') + tf('<span class="{0}hbar" style="--c:var(--red)"><i style="--v:{1}"></i></span>', P, OLD * 18) +
      '<small>月250 MWhの外れ</small>', 'red');
    html += box(p + 'new', 14, 166, 456, hd('AIモデル：誤差3.0%') + tf('<span class="{0}hbar" style="--c:var(--green)"><i style="--v:{1}"></i></span>', P, NEW * 18) +
      '<small>月150 MWhの外れ</small>', 'green');
    html += box(p + 'sav', 14, 240, 456, field('100 MWh × ¥6 のインバランス費用', '月¥600,000') + field('年間', '¥7.2M'), 'purple');
    html += box(p + 'dr1', 494, 14, 292, hd('明日 18:00') + '<small>予想価格 1kWhあたり¥40</small>', 'amber');
    html += box(p + 'dr2', 494, 94, 292, hd('アプリの通知') + '<small>2,000世帯に節電を依頼。1kWhあたり¥15のポイント</small>', 'amber');
    html += box(p + 'dr3', 494, 178, 292, hd('各世帯が0.5 kWh節電') + '<small>¥40で買う量が1 MWh減る</small>', 'green');
    html += box(p + 'dr4', 494, 258, 292, field('1回あたり', '¥25,000') + field('年20回', '¥500,000'), 'green');
    ['データの同意', '説明できる', '劣化を監視', '人が上書き可'].forEach(function (g, k) {
      html += chip(G[k], 14 + 194 * k, 352, 184, g, 'blue');
    });
    html += moral(p + 'moral', 'AIは、測れるコストを下げるときに元が取れます。');

    var N = notes('em-ai', [
      ['h1', '# AIによる予測（数値は例）'],
      ['in', '入力：30分値のメーターデータ、天気、暦'],
      ['ol', '旧モデル：誤差5.0% → 月250 MWhの外れ'],
      ['nw', 'AIモデル：誤差3.0% → 150 MWhの外れ'],
      ['sv', '100 MWh × ¥6 = 月¥600,000、年¥7.2M'],
      ['b1', ''],
      ['h2', '# デマンドレスポンス（DR）'],
      ['d1', '価格予想：明日18:00に1kWhあたり¥40'],
      ['d2', '登録した2,000世帯に節電を依頼。1kWhあたり¥15のポイント'],
      ['d3', '2,000 × 0.5 kWh = 1 MWh買わずに済む'],
      ['d4', '1,000 × (40 − 15) = 1回¥25,000、20回で¥500,000'],
      ['b2', ''],
      ['h3', '# ガードレール'],
      ['g1', 'メーターデータは同意と利用目的の範囲内で'],
      ['g2', '説明できる予測、劣化の監視、人による上書き'],
      ['b3', ''],
      ['tk', 'まとめ：AIは測れるコストを下げるときに元が取れる']
    ]);
    var st = function (a, on, w, g) {
      paint(a, ALL, ids(on).concat(g ? G : []));
      wires(a, W, ids(w || ''));
    };
    var fc = 'inp mdl old new sav', dr = 'dr1 dr2 dr3 dr4';

    S.push({
      level: 'adv', id: 'em-ai', title: 'AIによる需要予測とデマンドレスポンス', pillar: 'デジタルとAI', file: 'ai-and-dr.md',
      tag: '小売事業者にとってすぐ効くデジタルの打ち手は二つです。<b>より良い需要予測</b>でインバランス費用を減らし、<b>デマンドレスポンス</b>で最も高いコマの使用を減らした顧客に報酬を払います。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'in'), say: 'スマートメーターは顧客ごとの使用量を30分コマで記録します。天気や暦と組み合わせたその履歴で<b>AI需要モデル</b>を学習させます。',
          run: function (a) { st(a, 'inp mdl', 'w0'); }, wait: 4000 },
        { line: N.at('ol'), say: '平均値を並べたスプレッドシートの旧モデルは<b>5%</b>外れていました。月におよそ250 MWhがインバランス価格で精算されていたのです。',
          run: function (a) { st(a, 'inp mdl old', 'w0'); }, wait: 4000 },
        { line: N.at('nw'), say: '新しいモデルは、気温や祝日、学校の休みに各コマがどう反応するかを学びます。誤差は<b>3%</b>、月150 MWhまで下がります。',
          run: function (a) { st(a, 'inp mdl old new', 'w0'); a.flash(p + 'new'); }, wait: 4200 },
        { line: N.at('sv'), say: '外れた1kWhごとに約¥6の追加費用がかかるので、外れが100 MWh減れば<b>月¥600,000</b>、年¥7.2Mの節約です。CFOが検証できる投資効果です。',
          run: function (a) { st(a, fc, 'w0'); a.flash(p + 'sav'); }, wait: 4600 },
        { line: N.at('h2', 'd1'), say: '二つ目の打ち手は<b>デマンドレスポンス</b>です。モデルは明日18:00の価格が1kWhあたり約¥40になると見ています。',
          run: function (a) { st(a, fc + ' dr1', 'w0'); }, wait: 4000 },
        { line: N.at('d2'), say: 'アプリが登録済みの2,000世帯にその時間の節電を依頼し、節電した<b>1kWhあたり¥15</b>をポイントで支払うと約束します。',
          run: function (a) { st(a, fc + ' dr1 dr2', 'w0 w1'); a.send(p + 'dr1', p + 'dr2', '通知'); }, wait: 4200 },
        { line: N.at('d3', 'd4'), say: '各世帯が0.5 kWhずつずらせば、¥40で買う量が1 MWh減ります。報酬を払っても、ほしぞら電気には1回<b>¥25,000</b>、年20回で約¥500,000が残ります。',
          run: function (a) { st(a, fc + ' ' + dr, 'w0 w1 w2 w3'); a.flash(p + 'dr4'); }, wait: 4800 },
        { line: N.at('h3', 'g1', 'g2'), say: 'メーターデータからは在宅の時間が分かるので、<b>同意</b>を得て、示した目的にだけ使います。予測は説明できるようにし、劣化を監視し、人が上書きできるようにします。',
          run: function (a) { st(a, fc + ' ' + dr, 'w0 w1 w2 w3', true); }, wait: 4800 },
        { line: N.at('tk'), say: 'AIは、コマごとの節約を円で測れるところから始めましょう。そうすれば顧客もトレーダーも監査人も信頼できます。',
          run: function (a) { st(a, fc + ' ' + dr + ' moral', 'w0 w1 w2 w3', true); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-hedging': {
      facts: [['先渡契約', '将来の期間の電気を、今決めた固定価格で買う約束'],
        ['先物', '取引所で売買される標準化された先渡。差金で決済'],
        ['ヘッジ比率', '見込み数量のうち価格を固定した割合'],
        ['オープンポジション', 'まだスポット価格にさらされている数量'],
        ['数量リスク', '実際の需要がヘッジした量とずれること。価格と同じ方向にずれやすい']],
      pitfalls: ['予測の100%をヘッジすること。穏やかな月には余った分を損して売り戻すことになります。',
        'ヘッジを、取り除いたリスクではなく、1か月の損益で評価すること。',
        '価格が動いたときに取引所や相手方から求められる担保を忘れること。'],
      uses: ['リスク委員会が、先の各月についてヘッジ比率の下限と上限を決めます。',
        '料金チームは、ヘッジ済みの分についてだけ固定料金を設定します。',
        '財務部門は、先物の追加証拠金に備えて資金を計画します。'],
      interview: [{ q: 'なぜ見込み数量の100%をヘッジしないのですか？', a: '実際の需要が不確かだからです。需要が少なければ余った分をスポット価格で、場合によっては損をして売る必要があります。また全量ヘッジでは、価格が下がったときの恩恵がすべてなくなります。' }]
    },
    'em-rules': {
      facts: [['電力小売全面自由化', '2016年4月から、日本のすべての需要家が小売事業者を選べる'],
        ['法的分離', '2020年4月から、大手電力の送配電部門は別会社'],
        ['電力広域的運営推進機関（OCCTO）', 'エリアをまたいで需給を調整し、計画を受け付け、スイッチングのシステムを運営'],
        ['EGC', '電力・ガス取引監視等委員会：公正な取引と消費者保護を監視'],
        ['経過措置料金', '旧来の地域電力会社が今も提供する、規制された家庭向け料金']],
      pitfalls: ['小売の登録と契約書類が整う前に販売キャンペーンを始めること。',
        '需給の厳しい季節に、確保できる供給力以上に販売すること。',
        '燃料費調整や市場連動価格の仕組みが分かりにくい契約説明を書くこと。'],
      uses: ['コンプライアンス部門が、新しい料金プランの説明書類を発売前にすべて確認します。',
        '商品チームが、経済産業省と監視委員会のルール変更を四半期ごとに確認します。',
        'システムチームが、計画とスイッチングのための広域機関との接続を作ります。'],
      interview: [{ q: '送配電部門が法的に分離されていることは、なぜ重要なのですか？', a: '送配電網とメーターは自然独占です。別会社にすることで、すべての小売事業者を同じように扱いやすくなります。競争的な小売市場にはそれが必要です。' }]
    },
    'em-ai': {
      facts: [['デマンドレスポンス（DR）', '決めた時間に使い方を変えてもらい、顧客に報酬を払うこと'],
        ['モデルの劣化（ドリフト）', '行動や条件が変わり、モデルの精度が落ちること'],
        ['特徴量', '気温や曜日の種類など、モデルへの入力'],
        ['ベースライン', 'DRの依頼がなければ使っていたはずの量。報酬はこれと比べて払う']],
      pitfalls: ['予測モデルを平均誤差だけで評価し、高いピークのコマで評価しないこと。',
        '顧客の同意なしにメーターデータをマーケティングに使うこと。',
        '顧客が操作できるベースラインでDRの報酬を払うこと。'],
      uses: ['小売事業者は暑い日や寒い日に、アプリでDRの依頼を送ります。',
        'トレーディング部門は、入札締切の前にAIの予測を人の目で確認します。',
        'データチームは季節ごとにモデルを再学習し、旧モデルと比べます。'],
      interview: [{ q: 'AIによる予測にお金を払う価値があることを、どう証明しますか？', a: '過去のコマで今の方法と比べるバックテストをし、外れたkWhの変化をインバランス費用に換算し、切り替える前に本番で並行運用します。' }]
    }
  });
})();
