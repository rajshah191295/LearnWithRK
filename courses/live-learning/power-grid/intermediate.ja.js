/* Power Grid & Transmission track: Intermediate lessons (level 'mid'):
 * balancing supply and demand with the merit order, frequency and reserves, grid IT systems and reliability KPIs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with tpowergrid-
 * (shared kit in core.css, lesson styles in intermediate.css). */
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

  /* ======================= 4. Balancing supply and demand: the merit order ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    /* [key, name, MW available, example running cost ¥/kWh, tone] */
    var PL = [
      ['so', '太陽光', 300, 0, 'amber'],
      ['hy', '水力', 100, 1, 'blue'],
      ['co', '石炭', 400, 8, 'gray'],
      ['cc', 'LNG CC', 300, 12, 'green'],
      ['pk', 'LNGピーク電源', 150, 20, 'purple'],
      ['oi', '石油', 100, 30, 'red']
    ];
    /* [demand MW, solar available?] */
    var CASES = [[500, false], [820, true], [960, false]];
    var calc = function (c) {
      var cum = 0, out = { x: {}, on: [], last: -1 };
      PL.forEach(function (pl, k) {
        if (k === 0 && !c[1]) return;
        out.x[k] = cum;
        out.on.push(k);
        if (out.last < 0 && cum + pl[2] >= c[0]) out.last = k;
        cum += pl[2];
      });
      out.avail = cum; out.spare = cum - c[0]; out.price = PL[out.last][3];
      return out;
    };
    var R = CASES.map(calc);
    if (R.map(function (r) { return r.last + ':' + r.price + ':' + r.spare; }).join() !== '2:8:550,3:12:530,5:30:90' ||
      Math.round(100 * R[2].spare / CASES[2][0]) !== 9) throw new Error('merit-order: data');
    var EXTRA = 30, ACTUAL = CASES[2][0] + EXTRA, SPARE2 = R[2].spare - EXTRA;
    if (ACTUAL !== 990 || SPARE2 !== 60) throw new Error('merit-order: data 2');

    var X0 = 70, K = 0.33, BASE = 340, HY = 7;
    var bh = function (k) { return Math.max(6, PL[k][3] * HY); };
    var BL = ids('b0 b1 b2 b3 b4 b5'), RW = ids('r0 r1 r2 r3 r4 r5');
    var ALL = BL.concat(ids('scale plants disp dline dlbl axes y0 y1 y2 y3 x0 x1 x2 cap price fc moral'));
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 340 L 530 340"></path>', p, P) +
      wire(p + 'price', 'M 64 ' + (BASE - 30 * HY) + ' L 530 ' + (BASE - 30 * HY), { cls: P + 'wr ' + P + 'dash', marker: 'none' }));
    [0, 10, 20, 30].forEach(function (v, k) { html += I(p + 'y' + k, 18, BASE - v * HY - 8, '¥' + v, { w: 38, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'x' + k, X0 + v * K - 30, 346, fmt(v) + (k === 2 ? ' MW' : ''), { w: 70, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'cap', 70, 368, '発電所別の運転コスト(¥/kWh)、安い順', { cls: P + 'lbl hidden' });
    PL.forEach(function (pl, k) {
      html += I(BL[k], X0, BASE - bh(k), '', { w: Math.round(pl[2] * K) - 2, h: bh(k), cls: P + 'blk ' + pl[4] + ' hidden', style: 'background:color-mix(in srgb, var(--c) 70%, transparent)' });
    });
    html += I(p + 'dline', X0, 100, '', { w: 0, h: 240, cls: 'hidden', style: 'border-left:2.5px dashed var(--red);z-index:6' });
    html += I(p + 'dlbl', X0 - 70, 96, '', { w: 140, cls: P + 'chip red hidden', style: 'z-index:7' });
    html += box(p + 'plants', 560, 22, 224, hd('エリア内の発電所') + PL.map(function (pl, k) {
      return tf('<div id="{0}" class="{1}row {2}"><i class="{1}sw"></i>', RW[k], P, pl[4]) + '<b>' + pl[1] + '</b>' + tf('<span>{0} MW · ¥{1}</span></div>', pl[2], pl[3]);
    }).join(''), 'gray');
    html += box(p + 'disp', 560, 250, 224, hd('給電指令') + field('需要', '–', p + 'vd') + field('限界電源', '–', p + 'vl') +
      field('価格', '–', p + 'vp') + field('予備', '–', p + 'vs'), 'blue');
    /* the balance: supply = demand */
    html += I(p + 'scale', 90, 140, tf('<div class="{0}m1-beam"></div><div class="{0}m1-piv"></div>', P) +
      tf('<div class="{0}m1-pan {0}m1-l">', P) + '供給<b>500 MW</b></div>' +
      tf('<div class="{0}m1-pan {0}m1-r">', P) + '需要<b>500 MW</b></div>', { w: 380, h: 160, cls: 'hidden' });
    html += box(p + 'fc', 70, 150, 300, hd('リアルタイム 18:00') + field('予測', fmt(CASES[2][0]) + ' MW') + field('実績', fmt(ACTUAL) + ' MW') +
      field('調整力の発動', '+' + EXTRA + ' MW') + field('残り予備', SPARE2 + ' MW'), 'red');
    html += moral(p + 'moral', '安い順に運転し、最後に必要な電源が価格を決める。');

    var NAMES = ['夜 00:00', '昼 12:00', '夕方 18:00'];
    var show = function (a, c, extra, spare) {
      var r = R[c], on = ['plants', 'disp', 'axes', 'y0', 'y1', 'y2', 'y3', 'x0', 'x1', 'x2', 'cap', 'dline', 'dlbl'].concat(extra || []);
      var vis = r.on.map(function (k) { return 'b' + k; });
      paint(a, ALL, ids(on.concat(vis)));
      PL.forEach(function (pl, k) {
        if (k in r.x) a.move(BL[k], X0 + Math.round(r.x[k] * K), BASE - bh(k));
        var used = k in r.x && (k <= r.last);
        if (used) a.rm([BL[k], RW[k]], P + 'dim'); else a.add([BL[k], RW[k]], P + 'dim');
        if (k === r.last) a.add([BL[k], RW[k]], P + 'hl'); else a.rm([BL[k], RW[k]], P + 'hl');
        if (spare && !used && k in r.x) a.add(BL[k], P + 'hl');
      });
      var dx = X0 + Math.round(CASES[c][0] * K);
      a.move(p + 'dline', dx, 100);
      a.move(p + 'dlbl', dx - 70, 72);
      a.text(p + 'dlbl', tf('{0} · <b>{1} MW</b>', NAMES[c], fmt(CASES[c][0])));
      a.text(p + 'vd', fmt(CASES[c][0]) + ' MW');
      a.text(p + 'vl', PL[r.last][1]);
      a.text(p + 'vp', '¥' + r.price + '/kWh');
      a.text(p + 'vs', r.spare + ' MW');
      wires(a, [p + 'price'], extra && extra.indexOf('price') >= 0 ? [p + 'price'] : []);
    };
    var flat = function (a, on) {
      paint(a, ALL, ids(on));
      PL.forEach(function (pl, k) { a.move(BL[k], X0 + Math.round(PL.slice(0, k).reduce(function (s, q) { return s + q[2]; }, 0) * K), BASE - bh(k)); a.rm([BL[k], RW[k]], P + 'dim ' + P + 'hl'); });
      'vd vl vp vs'.split(' ').forEach(function (v) { a.text(p + v, '–'); });
      wires(a, [p + 'price'], []);
    };

    S.push({
      level: 'mid', id: 'merit-order', title: '需給バランス', pillar: '運用', file: 'merit-order.md',
      tag: '供給は毎秒、需要と一致していなければなりません。運用者は発電所を<b>安い順</b>に動かし、最後に必要となった電源が価格を決めます。',
      code: [
        '# 供給 = 需要、毎秒',
        '貯蔵はわずか:発電所が需要に追従',
        '前日に計画、リアルタイムで調整',
        '',
        '# メリットオーダー(運転コストの安い順)',
        'コスト例(¥/kWh):太陽光 0 · 水力 1 · 石炭 8',
        '  LNGコンバインドサイクル(CC) 12 · LNGピーク電源 20 · 石油 30',
        '',
        '夜 500 MW → 限界電源:石炭 → ¥8',
        '昼 820 MW、太陽光あり → 限界電源:LNG CC → ¥12',
        '夕方 960 MW → 限界電源:石油 → ¥30',
        '夕方ピーク時の予備力:90 MW(9%)',
        '',
        '# 限界電源が価格を決める',
        'シングルプライスオークションでは、約定した全売り手がその価格を受け取る',
        '',
        '# リアルタイム',
        '予測 960、実績 990 → 調整力で 30 MW を補う',
        '',
        '要点:安い順に運転し、限界電源が価格を決める'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '電力網にはほとんど貯蔵がないため、<b>供給は毎秒、需要と一致していなければなりません</b>。運用者は前日に計画を立て、リアルタイムで調整します。',
          run: function (a) { flat(a, ['scale']); }, wait: 3800 },
        { line: [4, 5, 6], say: '発電所は<b>運転コスト</b>順に並べられます。これが<b>メリットオーダー</b>です。太陽光や水力の運転コストはほぼゼロで、燃料を使う発電所は高くなります。幅 = MW、高さ = ¥/kWh です。',
          run: function (a) { flat(a, BL.map(function (b, k) { return 'b' + k; }).concat(['plants', 'axes', 'y0', 'y1', 'y2', 'y3', 'x0', 'x1', 'x2', 'cap', 'disp'])); }, wait: 4400 },
        { line: [8], say: '夜は太陽光がなく、需要は <b>500 MW</b> です。水力と石炭でまかない、石炭が最後に必要な電源なので、価格は <b>¥8</b> です。',
          run: function (a) { show(a, 0); }, wait: 4000 },
        { line: [9], say: '昼の需要は <b>820 MW</b> ですが、300 MW の太陽光がゼロコストで入り込み、並びを右へ押し出します。価格は LNGコンバインドサイクルが決める <b>¥12</b> です。',
          run: function (a) { show(a, 1); }, wait: 4200 },
        { line: [10], say: '18:00、需要が <b>960 MW</b> のピークを迎えるちょうどそのとき日が沈みます。高価な石油火力が必要になり、価格は <b>¥30</b> に跳ね上がります。',
          run: function (a) { show(a, 2); }, wait: 4200 },
        { line: [11], say: 'ピーク時の予備はわずか <b>90 MW</b>(9%)です。暑い夕方に運用者が注視するのは、この薄い余裕です。',
          run: function (a) { show(a, 2, [], true); a.flash(p + 'vs'); }, wait: 3800 },
        { line: [13, 14], say: '<b>限界電源</b>が価格を決めます。シングルプライスオークションでは約定したすべての売り手にその価格が支払われるため、安い発電所はコストを上回る利益を得ます。',
          run: function (a) { show(a, 2, ['price']); }, wait: 4400 },
        { line: [16, 17], say: '現実は計画どおりにはいきません。18:00 の需要は 960 ではなく <b>990 MW</b> です。調整力が数分以内に追加の 30 MW を補い、予備は 60 MW しか残りません。',
          run: function (a) { flat(a, ['plants', 'disp', 'fc']); a.text(p + 'vd', fmt(ACTUAL) + ' MW'); a.text(p + 'vl', PL[5][1]); a.text(p + 'vp', '¥30/kWh'); a.text(p + 'vs', SPARE2 + ' MW'); a.flash(p + 'fc'); }, wait: 4200 },
        { line: [19], say: '安い順に運転し、最後に必要な電源が価格を決めます。次のレッスンでは、電力網がその 30 MW の不足をどう感じ取るかを見ます。それは<b>周波数</b>を通してです。',
          run: function (a) { show(a, 2, ['price', 'moral']); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 5. Frequency and reserves ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    var LOST = 1000, AREA = 30000;
    /* [seconds after the trip, Hz]: an example 50 Hz area */
    var F = [[0, 50.00], [1, 49.93], [2, 49.86], [4, 49.77], [6, 49.74], [10, 49.79], [30, 49.88], [120, 49.93], [300, 49.97], [600, 49.99], [900, 50.00]];
    var NADIR = Math.min.apply(null, F.map(function (f) { return f[1]; }));
    var AT = F.filter(function (f) { return f[1] === NADIR; })[0][0];
    var at = function (t) { return F.filter(function (f) { return f[0] === t; })[0][1]; };
    if (NADIR !== 49.74 || AT !== 6 || at(30) !== 49.88 || at(300) !== 49.97 || at(900) !== 50 || LOST * 30 !== AREA) throw new Error('frequency: data');
    var X = function (t) { return 80 + 380 * Math.log10(1 + t) / Math.log10(901); };
    var Y = function (f) { return 120 + (50.1 - f) * 400; };
    var seg = function (t0, t1) {
      return 'M ' + F.filter(function (f) { return f[0] >= t0 && f[0] <= t1; }).map(function (f) { return X(f[0]).toFixed(1) + ' ' + Y(f[1]).toFixed(1); }).join(' L ');
    };
    var SEG = ids('s0 s1 s2 s3'), BANDS = ids('k0 k1 k2 k3'), RES = ids('q0 q1 q2');
    var CUTS = [[0, 2], [2, 30], [30, 300], [300, 900]];
    var ALL = BANDS.concat(ids('gauge hz ev rule up dn axes t0 t1 t2 t3 t4 f0 f1 f2 dot dlbl res ufls moral'));
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 320 L 480 320"></path>', p, P) +
      wire(p + 'pre', 'M 62 ' + Y(50) + ' L 80 ' + Y(50), { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      SEG.map(function (id, k) { return wire(id, seg(CUTS[k][0], CUTS[k][1]), { cls: P + 'wb ' + P + 'thick', marker: 'none' }); }).join('') +
      wire(p + 'nom', 'M 64 ' + Y(50) + ' L 478 ' + Y(50), { cls: P + 'wm ' + P + 'dash', marker: 'none' }));
    var BT = ['慣性', '一次', '二次', '三次'], BC = ['gray', 'green', 'blue', 'purple'];
    CUTS.forEach(function (c, k) {
      var x0 = Math.round(X(c[0])), x1 = Math.round(X(c[1]));
      html += I(BANDS[k], x0, 112, '<span>' + BT[k] + '</span>', { w: x1 - x0, h: 206, cls: p + 'band ' + BC[k] + ' hidden' });
    });
    [[0, '0 s'], [2, '2 s'], [30, '30 s'], [300, '5分'], [900, '15分']].forEach(function (t, k) {
      html += I(p + 't' + k, X(t[0]) - 26, 326, t[1], { w: 52, cls: P + 'lbl hidden', style: 'text-align:center' });
    });
    [50, 49.9, 49.7].forEach(function (f, k) { html += I(p + 'f' + k, 6, Y(f) - 8, f.toFixed(2), { w: 50, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    html += I(p + 'dot', X(AT) - 6, Y(NADIR) - 6, '', { cls: P + 'c3-dot red hidden' });
    html += I(p + 'dlbl', X(AT) + 12, Y(NADIR) + 4, tf('最低点 <b>{0} Hz</b>', NADIR.toFixed(2)), { cls: P + 'chip red hidden' });
    html += I(p + 'rule', 70, 70, '脱落からの時間(対数目盛) →', { cls: P + 'lbl hidden' });
    html += I(p + 'gauge', 570, 26, tf('<div class="{0}m2-arc"></div><i class="{0}m2-ndl" id="{1}ndl"></i>', P, p) +
      tf('<span class="{0}m2-l0">49.5</span><span class="{0}m2-l1">50.0</span><span class="{0}m2-l2">50.5</span>', P), { w: 200, h: 112, cls: 'hidden' });
    html += I(p + 'hz', 590, 142, '50.00 Hz', { w: 160, cls: P + 'chip blue hidden', style: 'font-size:15px' });
    html += I(p + 'dn', 70, 140, '需要 > 供給 → 発電機が減速 → 周波数低下', { w: 400, cls: P + 'chip red hidden' });
    html += I(p + 'up', 70, 190, '供給 > 需要 → 発電機が加速 → 周波数上昇', { w: 400, cls: P + 'chip green hidden' });
    html += box(p + 'ev', 560, 182, 224, '<b>電源脱落:−1,000 MW</b><small>30,000 MW を供給するエリアで</small>', 'red');
    html += box(p + 'res', 560, 250, 224, hd('調整力') +
      tf('<div id="{0}" class="{1}row green">', RES[0], P) + '<b>一次</b><span>数秒</span></div>' +
      tf('<div id="{0}" class="{1}row blue">', RES[1], P) + '<b>二次</b><span>数分</span></div>' +
      tf('<div id="{0}" class="{1}row purple">', RES[2], P) + '<b>三次</b><span>15分以上</span></div>', 'gray');
    html += box(p + 'ufls', 70, 340, 410, '<small>脱落が調整力より大きい場合、リレーが自動的に一部の顧客を遮断し(<b>UFLS</b>)、残りの電力網を守ります。</small>', 'amber');
    html += moral(p + 'moral', '周波数は需給バランスのリアルタイムの得点板。');

    var CHART = ['axes', 't0', 't1', 't2', 't3', 't4', 'f0', 'f1', 'f2', 'rule', 'gauge', 'hz', 'ev', 'res'];
    var hz = function (a, f) {
      a.css(p + 'ndl', '--a', ((f - 50) * 180).toFixed(1) + 'deg');
      a.text(p + 'hz', f.toFixed(2) + ' Hz');
      tone(a, p + 'hz', f < 49.8 ? 'red' : f < 49.95 ? 'amber' : 'blue');
    };
    /* n = how many curve segments are drawn (0-4) */
    var st = function (a, on, n, f, res) {
      paint(a, ALL, ids(on));
      wires(a, [p + 'pre', p + 'nom'].concat(SEG), n < 0 ? [] : [p + 'pre', p + 'nom'].concat(SEG.slice(0, n)));
      hz(a, f);
      mark(a, RES, res < 0 ? [] : [RES[res]], P + 'hl');
      mark(a, RES, res < 0 ? RES : RES.filter(function (r, k) { return k !== res; }), P + 'dim');
    };

    S.push({
      level: 'mid', id: 'frequency', title: '周波数:電力網の鼓動', pillar: '安定性', file: 'frequency.md',
      tag: '供給と需要がずれると、すべての発電機が一斉に加速または減速します。それを示すのが<b>周波数</b>で、3層の<b>調整力</b>がそれを正します。',
      code: [
        '# 周波数:電力網の鼓動',
        '大型発電機はすべて同期して回転:50 Hz(東日本)、60 Hz(西日本)',
        '例:30,000 MW を供給する 50 Hz エリア',
        '需要 > 供給 → 発電機が減速 → 周波数低下',
        '供給 > 需要 → 周波数上昇',
        '',
        '# 事象:t = 0 で 1,000 MW の電源が脱落',
        '0–2秒  慣性が低下を緩和',
        '2–30秒  一次調整力(ガバナ):最低点 49.74 Hz',
        '30秒–5分  二次調整力(AGC / LFC) → 50 Hz 付近へ',
        '5–15分  三次調整力が速い調整力を解放',
        '',
        '# 調整力が足りない場合',
        'UFLS:リレーが負荷の一部を自動遮断',
        '',
        '要点:周波数は需給バランスのリアルタイムの得点板'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'エリア内の大型発電機はすべて互いに同期して回転しています。その共通の速度が電力網の<b>周波数</b>で、東日本では 50 Hz、西日本では 60 Hz です。',
          run: function (a) { st(a, ['gauge', 'hz'], -1, 50, -1); }, wait: 4200 },
        { line: [3, 4], say: '需要が供給より大きいと、発電機は回転の一部を失い<b>周波数が下がります</b>。供給が大きければ上がります。周波数は需給バランスを目に見える形にしたものです。',
          run: function (a) {
            st(a, ['gauge', 'hz', 'dn', 'up'], -1, 50, -1);
            if (!a.instant) { hz(a, 49.8); a.later(1300, function () { hz(a, 50.2); }); a.later(2600, function () { hz(a, 50); }); }
          }, wait: 4200 },
        { line: [6], say: 't = 0 で <b>1,000 MW の電源が脱落</b>します。需要は変わらないため、エリアは突然 1,000 MW 不足します。',
          run: function (a) { st(a, CHART, 0, 50, -1); a.flash(p + 'ev'); }, wait: 3800 },
        { line: [7], say: '最初の数秒間、すべての発電機の回転体が蓄えたエネルギーを放出します。この<b>慣性</b>が低下を緩めますが、止めることはできません。',
          run: function (a) { st(a, CHART.concat(['k0']), 1, at(2), -1); }, wait: 3800 },
        { line: [8], say: '数秒以内に、発電所の<b>ガバナ</b>が低下を検知して自ら出力を上げます。これが<b>一次調整力</b>です。低下は <b>49.74 Hz</b> で止まり、49.88 Hz 付近に落ち着きます。',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'dot', 'dlbl']), 2, at(30), 0); }, wait: 4400 },
        { line: [9], say: '続く数分間で、中央給電指令所の <b>AGC / LFC</b> が選ばれた発電所に出力増を指令し、周波数を 50 Hz 付近まで戻します。これが<b>二次調整力</b>です。',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'dot']), 3, at(300), 1); }, wait: 4200 },
        { line: [10], say: 'その後<b>三次調整力</b>が負荷を引き継ぎ、速い調整力は次の脱落に備えて再び空きます。周波数は 50.00 Hz に戻ります。',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot']), 4, at(900), 2); }, wait: 4000 },
        { line: [12, 13], say: '脱落が調整力より大きいと、周波数は下がり続けます。するとリレーが自動的に一部の顧客を遮断します(<b>UFLS</b>)。電力網全体を守るための、計画された部分停電です。',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot', 'ufls']), 4, at(900), -1); a.flash(p + 'ufls'); }, wait: 4600 },
        { line: [15], say: '周波数は需給バランスのリアルタイムの得点板です。すべての制御室がこれを監視しており、後で学ぶ調整力の市場は、待機する発電所に対価を支払います。',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot', 'moral']), 4, at(900), -1); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 6. Grid IT systems and reliability KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var CUST = 1000000;
    /* this year's outages at Aozora Grid: [customers out, minutes] */
    var EV = [[12000, 90], [3000, 240], [50000, 20], [800, 600]];
    var CI = EV.reduce(function (s, e) { return s + e[0]; }, 0);
    var CMI = EV.reduce(function (s, e) { return s + e[0] * e[1]; }, 0);
    var SAIDI = CMI / CUST, SAIFI = CI / CUST, CAIDI = Math.round(10 * CMI / CI) / 10;
    if (CI !== 65800 || CMI !== 3280000 || SAIDI !== 3.28 || SAIFI.toFixed(3) !== '0.066' || CAIDI !== 49.8) throw new Error('grid-systems: data');

    /* [key, name, what, x, y, w, tone] */
    var BX = [
      ['sub', '変電所・線路', 'RTU・リレー・開閉器', 20, 36, 160, 'gray'],
      ['met', 'スマートメーター', '30分値', 20, 176, 160, 'gray'],
      ['der', '太陽光・蓄電池', 'DER', 20, 296, 160, 'gray'],
      ['sca', 'SCADA', '計測 + 制御', 226, 36, 160, 'blue'],
      ['hes', 'ヘッドエンド(HES)', '計量データを収集', 226, 176, 160, 'green'],
      ['ems', 'EMS / ADMS', '系統を運用', 430, 36, 160, 'blue'],
      ['mdm', 'MDMS', '検証・保存', 430, 176, 160, 'green'],
      ['fcs', '予測', '需要・太陽光', 430, 296, 160, 'purple'],
      ['oms', 'OMS', '停電・作業班', 630, 36, 154, 'red'],
      ['bil', '請求・精算', '小売事業者・CIS', 630, 176, 154, 'green'],
      ['mkt', '市場・OCCTO', '計画・データ', 630, 296, 154, 'purple']
    ];
    var B = {};
    BX.forEach(function (b) { B[b[0]] = b; });
    /* wires: [key, from, to] (left-to-right on the same row, or down a column) */
    var WS = [['w0', 'sub', 'sca'], ['w1', 'sca', 'ems'], ['w2', 'ems', 'oms'], ['w3', 'met', 'hes'], ['w4', 'hes', 'mdm'], ['w5', 'mdm', 'bil'],
      ['w6', 'der', 'fcs'], ['w7', 'fcs', 'mkt'], ['w8', 'mdm', 'fcs']];
    var path = function (f, t) {
      var a = B[f], b = B[t];
      if (a[4] === b[4]) return 'M ' + (a[3] + a[5] + 3) + ' ' + (a[4] + 34) + ' L ' + (b[3] - 5) + ' ' + (b[4] + 34);
      return 'M ' + (a[3] + a[5] / 2) + ' ' + (a[4] + 72) + ' L ' + (b[3] + b[5] / 2) + ' ' + (b[4] - 5);
    };
    var W = WS.map(function (w) { return p + w[0]; });
    var html = svg(WS.map(function (w) { return wire(p + w[0], path(w[1], w[2]), { cls: P + 'wm' }); }).join(''));
    BX.forEach(function (b) { html += box(p + b[0], b[3], b[4], b[5], hd(b[1]) + '<small>' + b[2] + '</small>', b[6], P + 'node'); });
    html += I(p + 'gis', 226, 122, '<b>GIS</b> · 全システムが共有する設備モデル', { w: 558, cls: P + 'chip blue hidden' });
    html += I(p + 'kpi', 20, 30, tf('<table class="{0}tbl">', P) +
      '<tr><th>停電</th><th>停電顧客数</th><th>分</th><th>顧客・分</th></tr>' +
      EV.map(function (e, k) { return tf('<tr><td>#{0}</td><td>{1}</td><td>{2}</td><td>{3}</td></tr>', k + 1, fmt(e[0]), e[1], fmt(e[0] * e[1])); }).join('') +
      tf('<tr class="{0}tot"><td>', P) + '合計' + tf('</td><td>{0}</td><td></td><td>{1}</td></tr></table>', fmt(CI), fmt(CMI)), { w: 440, cls: 'card gray hidden' });
    html += box(p + 'k1', 490, 30, 294, hd('SAIDI') + '<small>顧客・分 ÷ 全顧客数</small>' + tf('<div class="{0}m3-big">{1} 分</div>', P, SAIDI.toFixed(2)), 'blue');
    html += box(p + 'k2', 490, 140, 294, hd('SAIFI') + '<small>停電顧客数 ÷ 全顧客数</small>' + tf('<div class="{0}m3-big">{1}</div>', P, SAIFI.toFixed(3)), 'purple');
    html += box(p + 'k3', 490, 250, 294, hd('CAIDI') + '<small>SAIDI ÷ SAIFI:停電1回あたりの分数</small>' + tf('<div class="{0}m3-big">{1} 分</div>', P, CAIDI), 'amber');
    html += box(p + 'cust', 20, 250, 440, '<b>あおぞらグリッド</b> · 1,000,000 顧客 · 1年間<small>実際の報告では通常、大規模災害を分けて扱います。</small>', 'gray');
    html += moral(p + 'moral', '1つの設備モデル、多数のシステム、皆が注目する少数の KPI。');

    var ARCH = BX.map(function (b) { return b[0]; });
    var ALL = ids(ARCH.concat(['gis', 'kpi', 'k1', 'k2', 'k3', 'cust', 'moral']));
    var st = function (a, on, w) { paint(a, ALL, ids(on)); wires(a, W, ids(w)); };

    S.push({
      level: 'mid', id: 'grid-systems', title: '送配電の IT システムと KPI', pillar: 'システム', file: 'grid-systems.md',
      tag: '変電所やスマートメーターから SCADA、EMS、MDMS、OMS まで。送配電事業者の中でデータがどう流れ、どんな<b>信頼性 KPI</b> を報告するのかを見ます。',
      code: [
        '# 現場(OT)',
        '変電所、線路、開閉器、スマートメーター、DER',
        '',
        '# 制御センター',
        'SCADA:計測 + 遠隔制御、数秒ごと',
        'EMS(送電)· ADMS(配電)· GIS モデル',
        '',
        '# メーターデータの流れ',
        'スマートメーター → HES → MDMS → 請求・精算',
        'OMS:ラストガスプ + 通報 + 警報 → 故障を特定し作業班を派遣',
        '予測:メーター履歴 + 気象 + DER',
        '  → 前日計画、市場・OCCTO への提出',
        '',
        '# 信頼性 KPI(あおぞらグリッド、1,000,000 顧客)',
        '停電4件:停電顧客 65,800',
        '失われた顧客・分 3,280,000',
        'SAIDI = 3,280,000 ÷ 1,000,000 = 3.28 分',
        'SAIFI = 65,800 ÷ 1,000,000 = 0.066 · CAIDI = 49.8 分',
        '',
        '要点:1つの設備モデル、多数のシステム、少数の KPI'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '現場には、リレーや開閉器を備えた変電所と線路、何百万台ものスマートメーター、そして増え続ける太陽光と蓄電池(<b>DER</b>)があります。',
          run: function (a) { st(a, ['sub', 'met', 'der'], ''); }, wait: 3800 },
        { line: [3, 4], say: '<b>SCADA</b> は数秒ごとに変電所から計測値と開閉器の状態を集め、指令を送り返します。',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca'], 'w0'); a.send(p + 'sub', p + 'sca', 'MW, kV'); }, wait: 3600 },
        { line: [5], say: 'その上で、<b>EMS</b> が送電系統を運用し(状態推定、AGC、想定故障チェック)、<b>ADMS</b> が配電の切替と電圧を管理します。どちらも <b>GIS</b> の設備モデルに依存しています。',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis'], 'w0 w1'); a.send(p + 'sca', p + 'ems', '状態'); }, wait: 4600 },
        { line: [7, 8], say: 'スマートメーターは30分値を<b>ヘッドエンドシステム</b>に送ります。<b>MDMS</b> がそれを検証・保存し、すべての小売事業者の請求と精算に提供します。',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis', 'hes', 'mdm', 'bil'], 'w0 w1 w3 w4 w5'); a.send(p + 'met', p + 'hes', 'kWh'); a.later(700, function () { a.send(p + 'hes', p + 'mdm', 'kWh'); }); }, wait: 4400 },
        { line: [9], say: 'メーターは電源を失うと「ラストガスプ」を送信できます。<b>OMS</b> はこれを顧客からの通報や SCADA の警報と組み合わせ、故障箇所を特定して作業班を派遣します。',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis', 'hes', 'mdm', 'bil', 'oms'], 'w0 w1 w2 w3 w4 w5'); a.send(p + 'met', p + 'oms', 'ラストガスプ', 'red'); a.flash(p + 'oms'); }, wait: 4200 },
        { line: [10, 11], say: 'メーター履歴、気象、DER の出力が<b>予測</b>に使われ、それが前日計画や、市場と OCCTO へ送るデータの基になります。',
          run: function (a) { st(a, ARCH.concat(['gis']), 'w0 w1 w2 w3 w4 w5 w6 w7 w8'); a.send(p + 'fcs', p + 'mkt', '計画'); }, wait: 4200 },
        { line: [13, 14, 15], say: '信頼性 KPI は停電記録から算出します。あおぞらグリッドは <b>1,000,000</b> 顧客に供給しており、今年は4件の停電がありました。合計 <b>3,280,000</b> 顧客・分です。',
          run: function (a) { st(a, ['kpi', 'cust'], ''); a.flash(p + 'kpi'); }, wait: 4400 },
        { line: [16, 17], say: '<b>SAIDI</b> = 顧客1軒あたり年間 3.28 分。<b>SAIFI</b> = 顧客1軒あたり 0.066 回の停電。<b>CAIDI</b> = SAIDI ÷ SAIFI で、停電1回あたり約 49.8 分です。',
          run: function (a) { st(a, ['kpi', 'cust', 'k1', 'k2', 'k3'], ''); }, wait: 4600 },
        { line: [19], say: '1つの設備モデル、多数のシステム、皆が注目する少数の KPI。日本の電力網は、平常年の SAIDI が非常に低いことで知られています。',
          run: function (a) { st(a, ['kpi', 'cust', 'k1', 'k2', 'k3', 'moral'], ''); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'merit-order': {
      facts: [
        ['メリットオーダー', 'メリットオーダー:短期(運転)コスト順に並べた発電所。安いものから運転します。'],
        ['限界電源', '限界電源:需要を満たすために最後に必要となる最も高い電源。シングルプライス市場では価格を決めます。'],
        ['給電指令', '給電指令:各発電所にどれだけ発電するかを伝える運用者の指示。'],
        ['供給予備率', '供給予備率:需要を上回る予備の設備容量。電源脱落や予測誤差に備えて確保します。'],
        ['JEPX', '日本卸電力取引所:日本の卸電力市場。30分単位の前日オークションがあります。']
      ],
      pitfalls: [
        '価格を全発電所の平均コストと考えること。シングルプライスオークションでは限界電源が価格を決めます。',
        '安い電源にも制約があることを忘れること。水力の水量、太陽光の日照、火力の最低出力などです。',
        '予測需要だけで計画し、誤差や電源脱落への余裕を持たないこと。'
      ],
      uses: [
        '電力会社やトレーダーは、卸電力価格を予測するためにメリットオーダーをモデル化します。',
        '系統運用者は、特に夏と冬に、夕方ピーク時の余裕を毎日確認します。'
      ],
      interview: [
        { q: '太陽光が増えると、なぜ昼間の市場価格が下がることがあるのですか?', a: '太陽光の運転コストはほぼゼロなので、メリットオーダーの最下部に入り、高い電源を押し出します。その結果、より安い電源が限界電源になるからです。' },
        { q: '冬の夕方に日が沈むと、価格はどうなりますか?', a: '需要がまだ高いうちに太陽光がなくなるため、高価なピーク電源が限界電源になり、価格が上がります。' }
      ]
    },
    'frequency': {
      facts: [
        ['周波数', '周波数:交流が1秒間に繰り返す回数。東日本は 50 Hz、西日本は 60 Hz。'],
        ['慣性', '慣性:回転する機械に蓄えられたエネルギー。周波数の変化を緩やかにします。'],
        ['一次調整力', '一次調整力:数秒以内のガバナによる自動応答。'],
        ['二次調整力', '二次調整力:数分かけて周波数を戻す中央制御(AGC / LFC)。'],
        ['三次調整力', '三次調整力:速い調整力と入れ替わる、より遅い調整力。'],
        ['UFLS', '周波数低下リレーによる負荷遮断:最後の防衛策として負荷の一部を自動的に切り離すこと。']
      ],
      pitfalls: [
        '周波数は発電所の故障時にしか下がらないと考えること。大きな需要変動や連系線の喪失でも同じことが起きます。',
        '慣性の低下を無視すること。インバーター連系の太陽光や風力は、そう設計しない限り自然な慣性をほとんど持ちません。',
        '調整力を無料とみなすこと。待機する発電所は電力量の販売を諦めているため、対価を支払う必要があります。'
      ],
      uses: [
        '系統運用者は、日本の需給調整市場で一次・二次・三次調整力の商品を調達します。',
        '蓄電池はミリ秒単位で反応するため、非常に速い周波数応答に使われます。'
      ],
      interview: [
        { q: '周波数の低下は運用者に何を伝えますか?', a: '今まさに需要が供給を上回っていることです。低下の大きさと速さが、その差の大きさを示します。' },
        { q: '電力網にはなぜ3種類の調整力が必要なのですか?', a: '速い自動応答が低下を止め、中央制御が周波数を回復させ、遅い調整力が引き継ぐことで、速い調整力が次の事象に備えられるからです。' }
      ]
    },
    'grid-systems': {
      facts: [
        ['SCADA', 'SCADA(監視制御・データ収集):現場機器の計測と遠隔制御。'],
        ['EMS / ADMS', 'EMS / ADMS:エネルギー管理システム(送電)と高度配電管理システム。'],
        ['HES / MDMS', 'ヘッドエンドシステム(HES)はメーターと通信し、メーターデータ管理システム(MDMS)は検針値を検証・保存します。'],
        ['OMS', 'OMS(停電管理):故障を特定し、影響を受けた顧客と作業班を追跡します。'],
        ['SAIDI / SAIFI / CAIDI', '顧客1軒あたりの平均停電時間(分)/ 顧客1軒あたりの停電回数 / 停電1回あたりの時間(分)。']
      ],
      pitfalls: [
        '各システムに設備モデルの独自コピーを持たせること。GIS、ADMS、OMS の内容が食い違ってしまいます。',
        'IT と OT のセキュリティルールを混同すること。制御システムにはより厳格な分離と変更管理が必要です。',
        '大規模災害が除外されているかを確認せずに、会社間で SAIDI を比較すること。'
      ],
      uses: [
        'IT ベンダーは送配電事業者向けに MDMS、OMS、データ基盤を構築・統合します。',
        '規制当局と送配電事業者は、毎年信頼性 KPI を公表しています。'
      ],
      interview: [
        { q: 'メーターがラストガスプを送信しました。どのシステムがそれをどう使いますか?', a: 'HES が受信して OMS に渡し、OMS は多数のラストガスプをまとめて故障区間を特定し、作業班をより早く派遣します。' },
        { q: 'SAIDI はどのように計算しますか?', a: '期間中の停電の顧客・分を合計し、供給している顧客の総数で割ります。' }
      ]
    }
  });
})();
