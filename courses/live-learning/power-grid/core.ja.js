/* Power Grid & Transmission track: Foundations lessons (level 'core'):
 * the value chain and the bill, why lines run at high voltage, kW vs kWh and the daily load curve.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with tpowergrid- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowergrid-';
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
  var S = [];

  /* ======================= 1. From power plant to plug ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    /* [name, what, voltage, tone] */
    var NODES = [
      ['発電', '発電所', '20 kV → 500 kV', 'purple'],
      ['送電', '高圧送電線', '500 kV → 154 kV', 'blue'],
      ['変電所', '電圧を下げる', '154 → 6.6 kV', 'blue'],
      ['配電', '地域の配電線、柱上変圧器', '6.6 kV → 100 V', 'blue'],
      ['需要家', '家庭、店舗、工場', '100 V / 200 V', 'green']
    ];
    /* the example bill: [key, label, yen, receiver, tone] */
    var KWH = 300;
    var BILL = [
      ['en', '電力量', 4500, '→ 発電事業者', 'purple'],
      ['net', '託送料金', 2700, '→ 送配電事業者', 'blue'],
      ['ret', '小売費用と利益', 1200, '→ 小売事業者', 'green'],
      ['sur', '再エネ賦課金', 900, '→ 再エネ支援', 'amber']
    ];
    var TOTAL = BILL.reduce(function (s, b) { return s + b[2]; }, 0);
    var PER = Math.round(TOTAL / KWH);
    var PCT = BILL.map(function (b) { return Math.round(100 * b[2] / TOTAL); });
    if (TOTAL !== 9300 || PER !== 31 || PCT.join() !== '48,29,13,10' || NODES.length !== 5) throw new Error('value-chain: data');

    var NX = function (k) { return 16 + 156 * k; }, NW = 132;
    var N = ids('n0 n1 n2 n3 n4'), V = ids('v0 v1 v2 v3 v4'), W = ids('w0 w1 w2 w3'), B = ids('b0 b1 b2');
    var ALL = N.concat(V, B, ids('bill bar leg moral'));
    var html = svg(W.map(function (id, k) {
      return wire(id, 'M ' + (NX(k) + NW + 3) + ' 74 L ' + (NX(k + 1) - 5) + ' 74', { cls: P + 'wb ' + P + 'thick' });
    }).join(''));
    NODES.forEach(function (n, k) {
      html += box(N[k], NX(k), 36, NW, hd(n[0]) + '<small>' + n[1] + '</small>', n[3], P + 'node ' + p + 'node');
      html += chip(V[k], NX(k), 128, NW, n[2], n[3]);
    });
    html += I(B[0], NX(0), 172, '発電 · 競争', { w: NW, cls: p + 'br purple hidden' });
    html += I(B[1], NX(1), 172, '送配電 · 規制された独占', { w: NX(3) + NW - NX(1), cls: p + 'br blue hidden' });
    html += I(B[2], NX(4), 172, '小売 · 競争', { w: NW, cls: p + 'br green hidden' });
    html += box(p + 'bill', 16, 222, 200, hd('請求の例') + field('使用量', fmt(KWH) + ' kWh') + field('合計', '¥' + fmt(TOTAL)) + field('kWh当たり', '¥' + PER), 'gray');
    html += I(p + 'bar', 236, 222, tf('<div class="{0}c1-bar">', P) + BILL.map(function (b, k) {
      return tf('<i class="{0}" style="width:{1}%"></i>', b[4], PCT[k]);
    }).join('') + '</div>', { w: 548, cls: 'hidden' });
    html += I(p + 'leg', 236, 262, BILL.map(function (b, k) {
      return tf('<div class="{0} {1}row"><i class="{1}sw"></i>', b[4], P) + '<b>' + b[1] + '</b><em>' + b[3] + '</em>' +
        tf('<span>¥{0} · {1}%</span></div>', fmt(b[2]), PCT[k]);
    }).join(''), { w: 548, cls: 'hidden' });
    html += moral(p + 'moral', '電気はチェーンを下り、お金は逆に上っていく。');

    var st = function (a, on, w, to) { paint(a, ALL, on); wires(a, W, w); mark(a, [p + 'leg'], to ? [p + 'leg'] : [], P + 'to'); };
    var chain = function (k) { return N.slice(0, k + 1).concat(V.slice(0, k + 1)); };

    S.push({
      level: 'core', id: 'value-chain', title: '発電所からコンセントまで', pillar: 'バリューチェーン', file: 'value-chain.md',
      tag: '電気は<b>発電 → 送電 → 配電 → 需要家</b>と流れ、料金は逆向きに流れて3つの異なる事業に支払われます。',
      code: [
        '# 発電所からコンセントまで',
        '発電:発電所は約20 kVで発電し、',
        '  最高500 kVまで昇圧',
        '送電:高電圧の送電線が大量の電力を遠くへ',
        '変電所:降圧、154 kV → 66 kV → 6.6 kV',
        '配電:柱上変圧器 → 100 V / 200 V',
        '需要家:作られた瞬間に使う',
        '',
        '# 3つの事業',
        '- 発電、小売:競争に開放',
        '- 送配電:規制された独占',
        '',
        '# 請求の例:300 kWh = ¥9,300',
        '- 電力量 ¥4,500 → 発電事業者',
        '- 託送料金 ¥2,700 → 送配電事業者',
        '- 小売費用と利益 ¥1,200 → 小売事業者',
        '- 再エネ賦課金 ¥900 → 再エネ支援',
        '',
        '# まとめ',
        '電気はチェーンを下り、お金は逆に上っていく'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '<b>発電所</b>は発電機を回し、約<b>20 kV</b>で発電します。発電所の変圧器がこれを昇圧し、日本の基幹送電線では最高<b>500 kV</b>になります。',
          run: function (a) { st(a, chain(0), []); a.flash(N[0]); }, wait: 3800 },
        { line: [3], say: '<b>送電線</b>はその大量の電力を、大規模な発電所から使う地域まで長距離にわたって運びます。',
          run: function (a) { st(a, chain(1), W.slice(0, 1)); a.send(N[0], N[1], '⚡'); }, wait: 3400 },
        { line: [4], say: '<b>変電所</b>は電圧を段階的に下げます。154 kV、次に66 kV、そして地域の配電網向けの<b>6.6 kV</b>です。',
          run: function (a) { st(a, chain(2), W.slice(0, 2)); a.send(N[1], N[2], '⚡'); }, wait: 3400 },
        { line: [5], say: '<b>配電</b>網では、柱上変圧器が日本の家庭で使う100 Vと200 Vを作ります。',
          run: function (a) { st(a, chain(3), W.slice(0, 3)); a.send(N[2], N[3], '⚡'); }, wait: 3400 },
        { line: [6], say: '需要家はスイッチを入れた瞬間に電気を使います。チェーン全体が<b>リアルタイム</b>で動いており、途中で蓄えられる電気はほとんどありません。',
          run: function (a) { st(a, chain(4), W); a.send(N[3], N[4], '⚡'); }, wait: 3600 },
        { line: [8, 9, 10], say: 'このチェーンを3つの事業が分担しています。発電と小売は競争し、その間をつなぐ電線は送配電事業者が運営する<b>規制された独占</b>です。',
          run: function (a) { st(a, chain(4).concat(B), W); a.flash(B[1]); }, wait: 4000 },
        { line: [12], say: '家庭の請求の例です。1か月に<b>300 kWh</b>を使って<b>¥9,300</b>、1 kWhあたり約¥31です。',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg')), W); a.flash(p + 'bill'); }, wait: 3600 },
        { line: [13, 14, 15, 16], say: '小売事業者が料金を回収し、その大部分を支払います。電力量の代金は発電事業者へ、<b>託送料金</b>は送配電事業者へ、そして再エネ賦課金です。',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg')), W, true); a.flash(p + 'leg'); }, wait: 4400 },
        { line: [18, 19], say: '電気はチェーンを下り、お金は逆に上っていきます。この全体像を覚えておきましょう。以降のレッスンは、それぞれこの一部を詳しく見ていきます。',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg moral')), W, true); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Why lines run at high voltage ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    var PMW = 100, R = 5;                 /* send 100 MW over a line with 5 ohm resistance (simplified, one wire) */
    var KV = [50, 100, 500];
    var AMP = KV.map(function (v) { return PMW * 1e6 / (v * 1e3); });
    var LOSS = AMP.map(function (i) { return i * i * R / 1e6; });              /* MW */
    var GOT = LOSS.map(function (l) { return Math.round((PMW - l) * 10) / 10; });
    var num = function (x) { return String(Math.round(x * 10) / 10); };
    if (AMP.join() !== '2000,1000,200' || LOSS.map(num).join() !== '20,5,0.2' || GOT.join() !== '80,95,99.8') throw new Error('high-voltage: data');

    var SC = ids('s0 s1 s2'), ROWS = ids('f0 f1 f2');
    var ALL = ids('plant city r cur heat form lim moral').concat(SC, ROWS);
    var html = svg(wire(p + 'line', 'M 172 72 L 626 72', { cls: P + 'wm ' + p + 'line', marker: 'none' }));
    html += box(p + 'plant', 20, 30, 150, hd('発電所') + field('送電量', PMW + ' MW'), 'purple');
    html += box(p + 'city', 630, 30, 150, hd('都市') + field('受電量', '–', p + 'got'), 'green');
    html += chip(p + 'r', 296, 90, 206, '線路抵抗 R = 5 Ω', 'gray');
    html += chip(p + 'cur', 210, 30, 150, '', 'blue');
    html += chip(p + 'heat', 440, 30, 150, '', 'red');
    html += box(p + 'form', 20, 150, 300, hd('2つの法則') +
      tf('<div id="{0}" class="{1}txt">', ROWS[0], P) + '<b>P = V × I</b> · 電力 = 電圧 × 電流</div>' +
      tf('<div id="{0}" class="{1}txt">', ROWS[1], P) + '<b>損失 = I² × R</b> · 熱は電流の2乗で増える</div>' +
      tf('<div id="{0}" class="{1}txt">', ROWS[2], P) + '<b>10× V → 1/10 I → 1/100 損失</b></div>', 'blue');
    KV.forEach(function (v, k) {
      html += box(SC[k], 340 + 150 * k, 150, 140, hd(v + ' kV') +
        field('I', fmt(AMP[k]) + ' A') + field('損失', num(LOSS[k]) + ' MW') + tf('<small>{0}%を損失</small>', num(LOSS[k])) +
        tf('<span class="{0}hbar"><i style="--v:{1}"></i></span>', P, Math.max(1, Math.round(100 * LOSS[k] / LOSS[0]))), 'gray', p + 'sc');
    });
    html += box(p + 'lim', 340, 300, 440, '<small>電圧を上げるほどコストがかかります。より高い鉄塔、広い離隔、多くの絶縁、両端の大型変圧器が必要です。日本の交流の最高電圧は500 kVです。</small>', 'amber');
    html += moral(p + 'moral', '高電圧、低電流、小さな損失。');

    /* show scenario k on the line (or none: -1) */
    var line = function (a, k) {
      var hot = k === 0, warm = k === 1;
      a.rm(p + 'line', P + 'wm ' + P + 'wr ' + P + 'wa ' + P + 'wg');
      a.add(p + 'line', k < 0 ? P + 'wm' : hot ? P + 'wr' : warm ? P + 'wa' : P + 'wg');
      a.css(p + 'line', 'stroke-width', k < 0 ? '6' : String([14, 9, 4][k]));
      a.text(p + 'cur', k < 0 ? '' : tf('電流 <b>{0} A</b>', fmt(AMP[k])));
      a.text(p + 'heat', k < 0 ? '' : tf('熱損失 <b>{0} MW</b>', num(LOSS[k])));
      a.text(p + 'got', k < 0 ? '–' : num(GOT[k]) + ' MW');
      SC.forEach(function (id, j) { if (j === k) a.add(id, P + 'hl'); else a.rm(id, P + 'hl'); });
    };
    var st = function (a, on, k) { paint(a, ALL, ids(on)); wires(a, [p + 'line'], [p + 'line']); line(a, k); };

    S.push({
      level: 'core', id: 'high-voltage', title: '送電線が高電圧で運用される理由', pillar: '物理', file: 'high-voltage.md',
      tag: '電線は電流を熱に変えます。電圧を上げると電流が減り、損失はその<b>2乗</b>で減ります。',
      code: [
        '# 送電線が高電圧で運用される理由',
        '例:R = 5 Ωの線路で100 MWを送る',
        '(簡略化:電線1本、抵抗のみ)',
        '',
        'P = V × I     電力 = 電圧 × 電流',
        '損失 = I² × R  電線で発生する熱',
        '',
        '50 kV  → 2,000 A → 損失 20 MW (20%)',
        '100 kV → 1,000 A → 損失 5 MW (5%)',
        '500 kV →   200 A → 損失 0.2 MW (0.2%)',
        '',
        '10×電圧 → 1/10電流 → 1/100損失',
        '',
        '# 限界',
        '- より高い鉄塔、多くの絶縁、変圧器',
        '',
        'まとめ:高電圧、低電流、小さな損失'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '発電所が都市へ<b>100 MW</b>を送る必要があります。線路の電線の抵抗は<b>5 Ω</b>です。(簡略化したモデル:電線1本、抵抗のみ。)',
          run: function (a) { st(a, 'plant city r', -1); }, wait: 3800 },
        { line: [4], say: '電力は電圧と電流の積です:<b>P = V × I</b>。同じ100 MWでも、高電圧・低電流でも、低電圧・高電流でも送れます。',
          run: function (a) { st(a, 'plant city r form f0', -1); a.flash(ROWS[0]); }, wait: 4000 },
        { line: [5], say: '電流は電線を熱します。損失は<b>I² × R</b>なので、電流の<b>2乗</b>で増えます。',
          run: function (a) { st(a, 'plant city r form f0 f1', -1); a.flash(ROWS[1]); }, wait: 3600 },
        { line: [7], say: '<b>50 kV</b>では線路に2,000 Aが流れ、<b>20 MW</b>が熱として失われます。電力の5分の1が届かないのです。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0', 0); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 4000 },
        { line: [8], say: '<b>100 kV</b>では電流が半分の1,000 Aになり、損失は<b>4分の1</b>の5 MWに減ります。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0 s1', 1); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 3800 },
        { line: [9], say: '<b>500 kV</b> では電流はわずか 200 A です。損失は <b>0.2 MW</b> だけで、市には 99.8 MW が届きます。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0 s1 s2', 2); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 3800 },
        { line: [11], say: '<b>電圧を10倍</b>にすると電流は10分の1、損失は<b>100分の1</b>になります。だから大量の電力は高電圧で送られるのです。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2', 2); a.flash(ROWS[2]); }, wait: 4200 },
        { line: [13, 14], say: '高電圧にも代償があります。より高い鉄塔、より広い離隔距離、より多くの絶縁、そして両端の変圧器です。そのため電力網はいくつかの標準電圧に落ち着きます。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2 lim', 2); }, wait: 4200 },
        { line: [16], say: '高電圧、小電流、小さな損失。それでも実際の電力網では、途中でエネルギーの数パーセントが失われます。その多くは線路と変圧器での熱です。',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2 lim moral', 2); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. kW, kWh and the daily load curve ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    /* Midori City, one weekday: average demand in each hour, MW (hour 0 = 00:00-01:00) */
    var D = [520, 500, 490, 485, 490, 520, 600, 700, 780, 820, 840, 850, 845, 860, 870, 880, 890, 930, 960, 940, 880, 780, 680, 580];
    var SUM = D.reduce(function (s, v) { return s + v; }, 0);
    var PEAK = Math.max.apply(null, D), PH = D.indexOf(PEAK);
    var LOW = Math.min.apply(null, D), LH = D.indexOf(LOW);
    var AVG = Math.round(SUM / 24), LF = Math.round(100 * SUM / 24 / PEAK);
    var RAMP = D[9] - D[5], TOP = 900, TOPH = D.filter(function (v) { return v > TOP; }).length;
    if (D.length !== 24 || SUM !== 17690 || PEAK !== 960 || PH !== 18 || LOW !== 485 || LH !== 3 || AVG !== 737 || LF !== 77 || RAMP !== 300 || TOPH !== 3) throw new Error('load-curve: data');

    var X = function (h) { return 70 + 20 * h; }, Y = function (v) { return 360 - 0.28 * v; };
    var pts = D.map(function (v, h) { return X(h) + ' ' + Y(v).toFixed(1); });
    var curve = 'M ' + pts.join(' L ');
    var area = curve + ' L ' + X(23) + ' 360 L ' + X(0) + ' 360 Z';
    var topArea = 'M ' + D.map(function (v, h) { return X(h) + ' ' + Y(Math.max(v, TOP)).toFixed(1); }).join(' L ') + ' Z';
    var ROWS = ids('rv rp re ra rl');
    var SPS = ids('area top');
    var W = ids('curve base avg ramp topl');
    var ALL = ids('kw stats vdot vlbl pdot plbl rlbl tlbl moral ax0 ax1 ax2 hx0 hx1 hx2 hx3 hx4 axes').concat(ROWS);
    var html = svg(
      tf('<path id="{0}axes" class="{1}axis {1}sp" d="M 62 80 L 62 360 L 540 360"></path>', p, P) +
      tf('<path id="{0}area" class="{1}area {1}sp" d="{2}"></path>', p, P, area) +
      tf('<path id="{0}top" class="{1}area {1}redf {1}sp" d="{2}"></path>', p, P, topArea) +
      wire(p + 'curve', curve, { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      wire(p + 'base', 'M 66 ' + Y(LOW).toFixed(1) + ' L 536 ' + Y(LOW).toFixed(1), { cls: P + 'wg ' + P + 'dash', marker: 'none' }) +
      wire(p + 'avg', 'M 66 ' + Y(AVG).toFixed(1) + ' L 536 ' + Y(AVG).toFixed(1), { cls: P + 'wp ' + P + 'dash', marker: 'none' }) +
      wire(p + 'topl', 'M 66 ' + Y(TOP).toFixed(1) + ' L 536 ' + Y(TOP).toFixed(1), { cls: P + 'wr ' + P + 'dash', marker: 'none' }) +
      wire(p + 'ramp', 'M ' + (X(5) - 6) + ' ' + (Y(D[5]) + 18).toFixed(1) + ' L ' + (X(9) - 6) + ' ' + (Y(D[9]) + 18).toFixed(1), { cls: P + 'wa ' + P + 'thick' })
    );
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'ax' + k, 14, Y(v) - 8, fmt(v), { w: 42, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 6, 12, 18, 24].forEach(function (h, k) { html += I(p + 'hx' + k, X(h) - 20, 366, (h < 10 ? '0' : '') + h + ':00', { w: 40, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'vdot', X(LH) - 6, Y(LOW) - 6, '', { cls: P + 'c3-dot green hidden' });
    html += I(p + 'vlbl', X(LH) - 30, Y(LOW) + 12, tf('最小 <b>{0} MW</b>', LOW), { cls: P + 'chip green hidden' });
    html += I(p + 'pdot', X(PH) - 6, Y(PEAK) - 6, '', { cls: P + 'c3-dot red hidden' });
    html += I(p + 'plbl', X(PH) - 60, Y(PEAK) - 42, tf('ピーク <b>{0} MW</b>', PEAK), { cls: P + 'chip red hidden' });
    html += I(p + 'rlbl', X(8) + 10, Y(D[8]) + 56, tf('4時間で +{0} MW', RAMP), { cls: P + 'chip amber hidden' });
    html += I(p + 'tlbl', X(4), Y(TOP) - 34, tf('{0} MW 超:1日 {1} 時間のみ', TOP, TOPH), { cls: P + 'chip red hidden' });
    html += box(p + 'kw', 556, 40, 228, hd('電力と電力量') + field('1 kW で3時間', '3 kWh') + field('3 kW で1時間', '3 kWh') +
      '<small>kW = 使う速さ · kWh = 使った総量</small>', 'blue');
    html += box(p + 'stats', 556, 40, 228, hd('みどり市 · 1日') +
      tf('<div id="{0}">', ROWS[0]) + field('最小', LOW + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[1]) + field('ピーク', PEAK + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[2]) + field('電力量', fmt(SUM) + ' MWh') + '</div>' +
      tf('<div id="{0}">', ROWS[3]) + field('平均', AVG + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[4]) + field('負荷率', LF + '%') + '</div>', 'gray');
    html += moral(p + 'moral', '料金は電力量で決まり、設備規模はピークで決まる。');

    var CHART = 'axes ax0 ax1 ax2 hx0 hx1 hx2 hx3 hx4';
    var st = function (a, on, w, sp) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      mark(a, SPS, ids(sp || ''), P + 'on');
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
    };

    S.push({
      level: 'core', id: 'load-curve', title: 'kW、kWh と1日の負荷曲線', pillar: '需要', file: 'load-curve.md',
      tag: '電力(<b>kW</b>)は速さ、電力量(<b>kWh</b>)は量です。1日の<b>負荷曲線</b>は両方を示し、ピークが電力網に必要な規模を決めます。',
      code: [
        '# kW と kWh',
        'kW:電力、速さ(速度のようなもの)',
        'kWh:電力量、量(距離のようなもの)',
        '1 kW × 3時間 = 3 kW × 1時間 = 3 kWh',
        '',
        '# 負荷曲線(みどり市、平日1日)',
        '1時間ごとの需要(MW)',
        '最小 03:00:485 MW(ベースロード)',
        '朝の立ち上がり 05:00 → 09:00:+300 MW',
        'ピーク 18:00:960 MW',
        '',
        '電力量 = 曲線の下の面積 = 17,690 MWh',
        '平均 737 MW · 負荷率 77%',
        '',
        '# ピークが重要な理由',
        '900 MW を超える設備は1日3時間しか使われない',
        '',
        '要点:料金は電力量で決まり、設備規模はピークで決まる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2, 3], say: '電力(<b>kW</b>)は速度のような「速さ」です。電力量(<b>kWh</b>)は距離のような「量」です。1 kW で3時間も、3 kW で1時間も、どちらも <b>3 kWh</b> です。',
          run: function (a) { st(a, 'kw', ''); a.flash(p + 'kw'); }, wait: 4200 },
        { line: [5, 6], say: 'これはみどり市の平日1日の需要を、1時間ごとに MW で示したものです。この形が<b>負荷曲線</b>です。',
          run: function (a) { st(a, CHART + ' stats', 'curve'); }, wait: 3600 },
        { line: [7], say: '03:00 に需要は最小の <b>485 MW</b> になります。この常に必要な部分が<b>ベースロード</b>です。',
          run: function (a) { st(a, CHART + ' stats rv vdot vlbl', 'curve base'); }, wait: 3600 },
        { line: [8], say: '05:00 から 09:00 にかけて、街が目覚めるとともに需要は <b>300 MW</b> 増えます。発電所はそれに合わせて<b>出力を上げ</b>なければなりません。',
          run: function (a) { st(a, CHART + ' stats rv vdot vlbl rlbl', 'curve base ramp'); }, wait: 3600 },
        { line: [9], say: '<b>ピーク</b>は 18:00 の <b>960 MW</b> です。オフィス、家庭、店舗、照明の需要がすべて重なる時間帯です。',
          run: function (a) { st(a, CHART + ' stats rv rp vdot vlbl pdot plbl', 'curve base'); a.flash(p + 'pdot'); }, wait: 3600 },
        { line: [11], say: '電力量は<b>曲線の下の面積</b>です。24時間分を合計すると、1日で <b>17,690 MWh</b> になります。',
          run: function (a) { st(a, CHART + ' stats rv rp re pdot plbl', 'curve', 'area'); }, wait: 3800 },
        { line: [12], say: '均等にならすと<b>平均 737 MW</b> です。平均 ÷ ピークが<b>負荷率</b>で、77% です。高いほど電力網が均等に使われていることを意味します。',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl pdot plbl', 'curve avg', 'area'); }, wait: 4200 },
        { line: [14, 15], say: 'それでも電力網はピークに合わせて作らなければなりません。900 MW を超える設備は1日わずか <b>3時間</b>しか必要とされないため、kWh あたりのコストが高くなります。',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl tlbl', 'curve topl', 'top'); }, wait: 4200 },
        { line: [17], say: '料金は電力量で決まり、設備規模はピークで決まります。ピークを平らにすることには大きな価値があり、そこで後に学ぶデマンドレスポンスが登場します。',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl tlbl moral', 'curve topl', 'top'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'value-chain': {
      facts: [
        ['発電', '発電:あらゆる種類の発電所。日本では発電は競争に開かれています。'],
        ['送電', '送電:高圧線(日本では最大 500 kV の交流)とその変電所。'],
        ['配電', '配電:6.6 kV 以下の地域ネットワーク。家庭向けの 100 V / 200 V まで。'],
        ['託送料金', '託送料金:小売事業者が電線を使うために送配電事業者へ支払う規制料金。'],
        ['小売', '小売:顧客への電力販売と請求。日本では2016年からすべての顧客に開放されています。']
      ],
      pitfalls: [
        '電力がタンクの水のように電力網に蓄えられると考えること。供給は常に使用量と一致していなければなりません。',
        '小売事業者(請求する側)と送配電事業者(電線を所有し停電を復旧する側)を混同すること。',
        '安い小売事業者なら電線も違うと思い込むこと。すべての小売事業者は同じネットワークを使います。'
      ],
      uses: [
        '電力会社の IT プロジェクトは、発電、送配電(T&D)、小売システムなど、チェーンのどの部分かで範囲が決まります。',
        '小売の料金プランは、電力量コスト + 託送料金 + 賦課金 + 利益で組み立てられます。'
      ],
      interview: [
        { q: '発電と小売は競争なのに、なぜ送配電網は規制された独占なのですか?', a: 'すべての家に2系統の電線を引くのは無駄なので、1社が規制料金のもとでネットワークを運営し、すべての発電事業者と小売事業者に公平なアクセスを提供しなければなりません。' },
        { q: '発電所からコンセントまでに何が起きるか説明してください。', a: '発電所は約 20 kV で発電し、変圧器で昇圧して送電します。変電所で段階的に 6.6 kV まで降圧し、柱上変圧器で家庭用の 100/200 V にします。' }
      ]
    },
    'high-voltage': {
      facts: [
        ['P = V × I', '電力は電圧×電流です(交流ではさらに力率を掛けます)。'],
        ['Loss = I² × R', '抵抗(ジュール)損失。電流が2倍になると発熱は4倍になります。'],
        ['変圧器', '変圧器:交流の電圧をごくわずかな損失で上げ下げする機器。電力網が交流を使う理由です。'],
        ['HVDC', '高圧直流送電:長距離連系、海底ケーブル、同期していない電力網どうしの接続に使われます。']
      ],
      pitfalls: [
        '実際の線路が三相交流であることを忘れること。単純なモデルが示すのは傾向であり、正確な数値ではありません。',
        '電圧は高いほど良いと考えること。絶縁、鉄塔、変圧器のコストが増えます。',
        '損失をすべて線路の発熱とみなすこと。変圧器などの機器でもエネルギーは失われます。'
      ],
      uses: [
        '系統計画者は、設備投資と長年の損失を比較して電圧階級と電線サイズを選びます。',
        '損失の数値は、料金や、エリア間で電力量を精算する際の「損失率」に使われます。'
      ],
      interview: [
        { q: '電圧を10倍にすると、なぜ損失が約100分の1になるのですか?', a: '同じ電力なら電流は10分の1になり、損失は I² × R なので、損失は10の2乗分の1になります。' },
        { q: 'なぜどこでも最高電圧を使わないのですか?', a: '機器コスト、離隔距離、安全対策は電圧とともに増えます。また顧客の近くではいずれ低電圧が必要なので、電力網は段階的に降圧します。' }
      ]
    },
    'load-curve': {
      facts: [
        ['kW / MW', '電力:ある瞬間のエネルギー使用の速さ。'],
        ['kWh / MWh', '電力量:電力 × 時間。ほとんどの請求の対象です。'],
        ['負荷曲線', '負荷曲線:時間ごとの需要。通常は1時間または30分単位。'],
        ['負荷率', '負荷率:期間内の平均需要 ÷ ピーク需要。'],
        ['ベースロード / ピーク負荷', 'ベースロード / ピーク:常に存在する需要の底 / 1日または1年の最高点。']
      ],
      pitfalls: [
        '「1時間あたりの kW」と書くこと。kW はすでに速さであり、電力量は kWh です。',
        'ピークと予備ではなく、平均需要に合わせて電力網の規模を決めること。',
        '季節を忘れること。日本では年間ピークは通常、暑い夏の午後か寒い冬の日に来ます。'
      ],
      uses: [
        '法人顧客は多くの場合、ピーク kW に基づく基本料金と、kWh の電力量料金を支払います。',
        '系統運用者は各エリアの需要曲線と予測を、多くは1時間ごとに公表しています。'
      ],
      interview: [
        { q: 'ある工場は1日に 2,400 kWh を使い、ピークは 200 kW です。負荷率はいくつですか?', a: '平均 = 2,400 ÷ 24 = 100 kW なので、負荷率は 100 ÷ 200 = 50% です。' },
        { q: 'ピークの大きい負荷に供給するのはなぜ高くつくのですか?', a: '発電所と電線はピークに合わせて作る必要がありますが、1日の大半は使われないため、そのコストを少ない kWh で回収することになるからです。' }
      ]
    }
  });
})();
