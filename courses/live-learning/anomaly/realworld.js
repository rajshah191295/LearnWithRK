/* Anomaly Detection track — Real-world lessons: per-store baselines, sizing a review team,
 * taming an alert storm, and debugging a silent detector.
 * Stage is 800 x 450 px; step `line` values are 0-indexed lines of `code`.
 * Every number on stage is computed below from fixed data (the same values the code would print),
 * and a check throws if they drift. Every step sets its own end state, so fast-forward
 * (a.instant) lands on the same picture as live playback.
 * Every element id and class is prefixed `dan-p-` (see realworld.css). */
(function () {
  'use strict';
  var LI = LL.item, svg = LL.svg, wire = LL.wire;
  var PF = 'dan-p-';
  var TONES = 'gray blue green red amber purple';

  /* prefix a space-separated list of short ids */
  var px = function (l) { return l.split(' ').filter(Boolean).map(function (k) { return PF + k; }).join(' '); };
  var I = function (id, x, y, html, o) { return LI(PF + id, x, y, html, o); };
  /* the animation API, with ids prefixed */
  var B = function (a) {
    var b = {
      show: function (l) { a.show(px(l)); },
      hide: function (l) { a.hide(px(l)); },
      add: function (l, c) { a.add(px(l), c); },
      rm: function (l, c) { a.rm(px(l), c); },
      css: function (l, p, v) { a.css(px(l), p, v); },
      move: function (l, x, y) { a.move(px(l), x, y); },
      text: function (l, h) { a.text(px(l), h); },
      set: function (l, h) { a.set(px(l), h); },
      flash: function (l, c) { a.flash(px(l), c); },
      draw: function (l) { a.draw(px(l)); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, lb, c) { a.send(PF + f, PF + t, lb, c); },
      tone: function (l, t) { a.rm(px(l), TONES); if (t) a.add(px(l), t); },
      on: function (l) { a.rm(px(l), PF + 'off'); },
      off: function (l) { a.add(px(l), PF + 'off'); }
    };
    return b;
  };
  var R = function (fn) { return function (a) { fn(B(a)); }; };

  var moral = function (text) { return I('moral', 0, 394, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var list = function (p, ks) { return ks.map(function (k) { return p + k; }).join(' '); };
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var neg = function (s) { return s.charAt(0) === '-' ? '−' + s.slice(1) : s; };
  var fix = function (v, d) { return neg(v.toFixed(d)); };
  var grp = function (n) { return neg(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); };
  var usd = function (n) { return (n < 0 ? '−$' : '$') + grp(Math.abs(n)); };
  var pct = function (v, d) { return (v * 100).toFixed(d) + '%'; };
  var poly = function (pts, close) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ') + (close ? ' Z' : '');
  };
  var pth = function (id, d, cls) { return '<path id="' + PF + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>'; };
  var fld = function (label, id, val, cls) {
    return '<div class="field ' + (cls || '') + '" id="' + PF + id + 'f"><i>' + label + '</i><b id="' + PF + id + '">' + val + '</b></div>';
  };
  /* a second SVG layer drawn above the cards (uses the arrow marker of the first layer) */
  var svgTop = function (inner) {
    return '<svg class="wires ' + PF + 'top" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' + inner + '</svg>';
  };

  var S = [];

  /* ======================= 1. Per-store baselines ======================= */
  /* Hana Mart: refunds per day at 3 stores over 14 days (Sapporo day 9 and Tokyo day 10 are real incidents) */
  var GS = ['Tokyo', 'Osaka', 'Sapporo'];
  var GX = [
    [198, 212, 189, 225, 204, 231, 195, 208, 186, 290, 214, 201, 222, 193],
    [78, 84, 75, 81, 88, 79, 83, 76, 85, 80, 77, 86, 82, 79],
    [19, 22, 18, 21, 20, 23, 17, 21, 46, 19, 22, 20, 18, 21]
  ];
  var gMed = function (v) { var s = v.slice().sort(function (p, q) { return p - q; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  var gRob = function (x) {                                        /* median and robust sigma (1.4826 * MAD) */
    var m = gMed(x), r = 1.4826 * gMed(x.map(function (v) { return Math.abs(v - m); }));
    return { med: m, rsd: r, z: x.map(function (v) { return (v - m) / r; }) };
  };
  var G_ALL = gRob([].concat(GX[0], GX[1], GX[2]));
  var G_ST = GX.map(gRob);
  var gMaxZ = function (z) { return Math.max.apply(null, z.map(Math.abs)); };
  var G_ALLZ = GX.map(function (x, k) { return G_ALL.z.slice(k * 14, k * 14 + 14); });
  var G_ALERT_ALL = G_ALL.z.filter(function (z) { return Math.abs(z) > 3; }).length;
  var G_HITS = [];
  G_ST.forEach(function (st, k) { st.z.forEach(function (z, d) { if (Math.abs(z) > 3) G_HITS.push([k, d]); }); });
  var G_SAPZ = Math.max.apply(null, G_ALLZ[2]);
  if (G_ALL.med !== 80.5 || G_ALL.rsd.toFixed(1) !== '89.0' || G_ALERT_ALL !== 0 || G_SAPZ.toFixed(2) !== '-0.39' ||
    G_ST.map(function (s) { return s.med; }).join() !== '206,80.5,20.5' ||
    G_ST.map(function (s) { return s.rsd.toFixed(1); }).join() !== '17.8,4.4,2.2' ||
    G_HITS.join('|') !== '0,9|2,8' || G_ST[0].z[9].toFixed(2) !== '4.72' || G_ST[2].z[8].toFixed(2) !== '11.47' ||
    gMaxZ(G_ST[1].z).toFixed(2) !== '1.69' || gMaxZ(G_ALL.z).toFixed(2) !== '2.36') throw new Error('segment-baselines: data');

  var gx = function (d) { return 90 + d * 28; };
  var gy = function (v) { return 360 - Math.min(v, 330) * 0.9; };
  var GP = [[52, 140, 150, 300], [158, 246, 60, 100], [264, 352, 10, 50]];   /* panel top, bottom, value lo, hi */
  var gpy = function (k, v) { var P = GP[k]; return P[1] - (v - P[2]) / (P[3] - P[2]) * (P[1] - P[0]); };
  var gLineS = function (k) { return poly(GX[k].map(function (v, d) { return [gx(d), gy(v)]; })); };
  var gLineP = function (k) { return poly(GX[k].map(function (v, d) { return [gx(d), gpy(k, v)]; })); };
  var gRect = function (y0, y1) { return poly([[84, y0], [460, y0], [460, y1], [84, y1]], true); };
  var G_BAND_ALL = gRect(gy(Math.max(0, G_ALL.med + 3 * G_ALL.rsd)), gy(Math.max(0, G_ALL.med - 3 * G_ALL.rsd)));
  var gBandP = function (k) {
    var st = G_ST[k], P = GP[k];
    return gRect(gpy(k, Math.min(P[3], st.med + 3 * st.rsd)), gpy(k, Math.max(P[2], st.med - 3 * st.rsd)));
  };
  var G_TONE = ['blue', 'purple', 'green'];
  var gLabS = [[90, gy(GX[0][0]) - 26], [90, gy(GX[1][0]) - 26], [90, gy(GX[2][0]) - 24]];
  var G_SPK = [[2, 8], [0, 9]];                                    /* ring 0 = Sapporo day 9, ring 1 = Tokyo day 10 */
  var gRing = function (b, panel) {
    G_SPK.forEach(function (h, j) {
      var y = panel ? gpy(h[0], GX[h[0]][h[1]]) : gy(GX[h[0]][h[1]]);
      b.move('rg' + j, gx(h[1]) - 9, Math.round(y) - 9);
    });
  };
  var gRow = function (id, name) {
    return '<div class="' + PF + 'trow" id="' + PF + id + '"><i>' + name + '</i><b id="' + PF + id + 'm">—</b><b id="' + PF + id + 's">—</b><b id="' + PF + id + 'z">—</b></div>';
  };
  var gFill = function (b, id, st, z) { b.set(id + 'm', fix(st.med, 1)); b.set(id + 's', st.rsd.toFixed(1)); b.set(id + 'z', z.toFixed(2)); };
  var gPanel = function (b) {
    b.off('gband');
    b.hide(list('gyt', [0, 100, 200, 300]));
    GX.forEach(function (x, k) {
      b.css('gl' + k, 'd', 'path("' + gLineP(k) + '")');
      b.move('gn' + k, 90, GP[k][0] - 2);
    });
    b.on('pb0 pb1 pb2 psep');
    gRing(b, true);
  };

  S.push({
    level: 'pro', id: 'segment-baselines', title: 'Per-Store Baselines', pillar: 'Segmentation', file: 'store_refunds.py',
    tag: 'One chain-wide baseline hides incidents in small stores. Compare <b>each store with itself</b>.',
    code: [
      'import pandas as pd',
      '# Hana Mart: refunds per store per day',
      'df = pd.read_csv("refunds.csv")  # 42 rows',
      'df.groupby("store").n.median()',
      '# Osaka 80.5, Sapporo 20.5, Tokyo 206',
      'def rz(x):                       # robust z',
      '    med = x.median()',
      '    rsd = 1.4826 * (x - med).abs().median()',
      '    return (x - med) / rsd',
      '',
      'df["z_all"] = rz(df.n)          # chain-wide',
      '(df.z_all.abs() > 3).sum()       # 0 alerts',
      'df[df.store == "Sapporo"].z_all.max()',
      '# -0.39: looks below normal!',
      'by_store = df.groupby("store").n',
      'df["z"] = by_store.transform(rz)',
      'alerts = df[df.z.abs() > 3]',
      'print(alerts[["day", "store", "n", "z"]])',
      '# day 9   Sapporo   46  11.47',
      '# day 10  Tokyo    290   4.72'
    ].join('\n'),
    html: svg(
      pth('gband', G_BAND_ALL, PF + 'band ' + PF + 'off') +
      GX.map(function (x, k) { return pth('pb' + k, gBandP(k), PF + 'band ' + PF + 'off'); }).join('') +
      '<path id="' + PF + 'psep" class="' + PF + 'grid ' + PF + 'off" d="M 84 149 L 460 149 M 84 255 L 460 255"/>' +
      '<path class="' + PF + 'axis" d="M 80 48 L 80 362 L 462 362"/>' +
      GX.map(function (x, k) { return pth('gl' + k, gLineS(k), PF + 'sline ' + PF + 'morph ' + G_TONE[k] + ' ' + PF + 'off'); }).join('')
    ) +
      [0, 100, 200, 300].map(function (v) { return I('gyt' + v, 24, Math.round(gy(v)) - 7, String(v), { w: 50, cls: PF + 'tick ' + PF + 'rt' }); }).join('') +
      I('gyl', 86, 30, 'refunds per day', { cls: 'label' }) +
      [0, 4, 8, 12].map(function (d) { return I('gdt' + d, gx(d) - 22, 368, 'day ' + (d + 1), { w: 44, cls: PF + 'tick' }); }).join('') +
      GS.map(function (n, k) { return I('gn' + k, gLabS[k][0], Math.round(gLabS[k][1]), n, { cls: PF + 'lab ' + PF + 'left ' + PF + 'store ' + G_TONE[k] + ' hidden' }); }).join('') +
      I('gbl', 236, Math.round(gy(330)) + 6, 'chain-wide ±3σ: everything', { w: 220, cls: PF + 'lab ' + PF + 'rt ' + PF + 'grnt hidden' }) +
      G_SPK.map(function (h, j) { return I('rg' + j, gx(h[1]) - 9, Math.round(gy(GX[h[0]][h[1]])) - 9, '', { w: 18, h: 18, cls: PF + 'dot ' + PF + 'ring amber hidden' }); }).join('') +
      I('gt', 490, 36, '<div class="hd">baselines</div>' +
        '<div class="' + PF + 'trow ' + PF + 'thead"><i>baseline</i><b>median</b><b>σ</b><b>max |z|</b></div>' +
        gRow('ga', 'chain-wide') + GS.map(function (n, k) { return gRow('g' + k, n); }).join(''),
        { w: 290, cls: 'card purple hidden' }) +
      I('gal', 490, 236, '<div class="hd">alerts, |z| &gt; 3</div>' +
        fld('chain-wide baseline', 'h-all', String(G_ALERT_ALL), 'hidden') +
        fld('per-store baseline', 'h-st', String(G_HITS.length), 'hidden') +
        fld('Sapporo, day 9', 'h-sp', GX[2][8] + ' · z ' + G_ST[2].z[8].toFixed(1), 'hidden'),
        { w: 290, cls: 'card gray hidden' }) +
      moral('Compare each group with itself, not with the whole chain'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Hana Mart tracks refunds per day at 3 stores. Tokyo is big (median ' + G_ST[0].med + '), Sapporo is small (' + G_ST[2].med + ').', run: R(function (b) {
        b.on('gl0 gl1 gl2'); b.show('gn0 gn1 gn2');
      }), wait: 2800 },
      { line: [5, 6, 7, 8, 10], say: 'First try: one <b>chain-wide</b> robust baseline. Median ' + G_ALL.med + ', robust σ <b>' + G_ALL.rsd.toFixed(1) + '</b>. The ±3σ band covers the whole chart.', run: R(function (b) {
        b.on('gband'); b.show('gbl gt');
        gFill(b, 'ga', G_ALL, gMaxZ(G_ALL.z));
      }), wait: 3000 },
      { line: [11, 12, 13], say: 'Result: <b>0 alerts</b>. Sapporo more than doubled on day 9 (' + GX[2][8] + ' refunds), yet its chain-wide z is ' + fix(G_SAPZ, 2) + ': it looks <i>below</i> normal.', run: R(function (b) {
        b.show('gal h-allf rg0'); b.tone('h-allf', 'red');
      }), wait: 3200 },
      { line: [3, 4], say: 'The chain-wide σ measures how <b>different the stores are</b>, not how much one store moves from day to day.', run: R(function (b) {
        b.flash('gn0 gn2', 'pulse');
      }), wait: 2900 },
      { line: [14, 15], say: 'Fix: <code>groupby("store")</code>. Each store gets its own median and σ, on its own scale.', run: R(function (b) {
        b.hide('gbl'); gPanel(b);
      }), wait: 3000 },
      { line: [5, 6, 7, 8, 15], say: 'Robust σ per store: Tokyo <b>' + G_ST[0].rsd.toFixed(1) + '</b>, Osaka <b>' + G_ST[1].rsd.toFixed(1) + '</b>, Sapporo <b>' + G_ST[2].rsd.toFixed(1) + '</b>. Each band now fits its own store.', run: R(function (b) {
        GX.forEach(function (x, k) { gFill(b, 'g' + k, G_ST[k], gMaxZ(G_ST[k].z)); });
      }), wait: 3000 },
      { line: [16, 17, 18, 19], say: '<b>' + G_HITS.length + ' alerts</b>: Sapporo day 9 (z ' + G_ST[2].z[8].toFixed(2) + ') and Tokyo day 10 (z ' + G_ST[0].z[9].toFixed(2) + '). Osaka stays quiet (max |z| ' + gMaxZ(G_ST[1].z).toFixed(2) + ').', run: R(function (b) {
        b.show('rg0 rg1'); b.tone('rg0 rg1', 'red'); b.add('rg0 rg1', 'glow');
        b.show('h-stf'); b.tone('h-stf', 'green'); b.tone('g2z g0z', 'red');
      }), wait: 3200 },
      { line: [18], say: 'Loss prevention checked Sapporo day 9: 24 refunds had no receipt. A small store’s incident is only visible against its <b>own</b> history.', run: R(function (b) {
        b.show('h-spf'); b.tone('h-spf', 'red'); b.tone('gal', 'green');
      }), wait: 3200 },
      { say: 'A new store has no history yet: start it on a similar store’s baseline until it has two weeks of data.', run: R(function (b) {
        b.rm('rg0 rg1', 'glow');
        b.show('moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 2. Sizing a review team ======================= */
  /* Mirai Insurance: 500 claims a day, ranked by model risk and cut into 10 buckets of 50 */
  var RF = [14, 6, 3, 2, 1, 0, 1, 0, 0, 1];                      /* fraud found per bucket */
  var R_LOSS = 1200, R_REV = 15, R_PER = 50, R_N = 500, R_TODAY = 3;
  var R_POS = sum(RF);
  var R_VAL = RF.map(function (f) { return f * R_LOSS - R_PER * R_REV; });
  var R_NET = []; R_VAL.reduce(function (s, v, k) { R_NET[k] = s + v; return R_NET[k]; }, 0);
  var R_BEST = R_NET.indexOf(Math.max.apply(null, R_NET)) + 1;
  var R_BE = R_REV / R_LOSS;
  var rCaught = function (n) { return sum(RF.slice(0, n)); };
  if (R_POS !== 28 || R_BEST !== 5 || R_NET[2] !== 25350 || R_NET[4] !== 27450 || R_VAL[3] !== 1650 || R_VAL[4] !== 450 ||
    R_VAL[5] !== -750 || rCaught(3) !== 23 || rCaught(5) !== 26 || R_BE !== 0.0125 || RF[0] / R_PER !== 0.28 ||
    R_POS / R_N !== 0.056 || R_NET.slice(0, 6).join() !== '16050,22500,25350,27000,27450,26700') throw new Error('review-budget: data');

  var rbx = function (k) { return 70 + k * 38; };                 /* bucket k slot left edge (38 wide) */
  var rbc = function (k) { return rbx(k) + 19; };
  var RH = 7.5, R_AX = 190;
  var rny = function (v) { return 372 - v / 30000 * 120; };
  var kfmt = function (v) { return (v < 0 ? '−' : '') + (Math.abs(v) / 1000).toFixed(1) + 'k'; };
  var R_LINE = poly(R_NET.map(function (v, k) { return [rbc(k), rny(v)]; }));

  S.push({
    level: 'pro', id: 'review-budget', title: 'Sizing a Review Team', pillar: 'Decision', file: 'review_budget.py',
    tag: 'Rank cases by risk, then grow the review team only while the <b>next reviewer still pays for themselves</b>.',
    code: [
      'import numpy as np',
      '# Mirai Insurance: one day of claims',
      'claims = load_claims()         # 500 rows',
      'y = claims["fraud"].to_numpy() # 28 fraud',
      'risk = model.score(claims)     # 0..1',
      'LOSS, REVIEW = 1200, 15        # $',
      'PER_ANALYST = 50               # reviews/day',
      'order = np.argsort(-risk)   # riskiest first',
      'found = y[order].reshape(10, 50).sum(1)',
      '# [14, 6, 3, 2, 1, 0, 1, 0, 0, 1]',
      'found[0] / 50, y.mean()        # 0.28, 0.056',
      'REVIEW / LOSS                  # 0.0125',
      'cost = PER_ANALYST * REVIEW    # 750',
      'value = found * LOSS - cost',
      'net = np.cumsum(value)         # $ per day',
      'net[2]                         # 25350 (3)',
      'team = net.argmax() + 1        # 5 analysts',
      'net[team - 1]                  # 27450',
      'found[:team].sum()             # 26 of 28',
      'net[team]                      # 26700 (6)'
    ].join('\n'),
    html: svg(
      '<path class="' + PF + 'axis" d="M 66 ' + R_AX + ' L 456 ' + R_AX + '"/>' +
      '<path id="' + PF + 'nax" class="' + PF + 'axis ' + PF + 'off" d="M 66 372 L 456 372 M 66 372 L 66 244"/>' +
      '<path id="' + PF + 'be" class="' + PF + 'lim ' + PF + 'off" d="M 66 ' + f1(R_AX - R_BE * R_PER * RH) + ' L 456 ' + f1(R_AX - R_BE * R_PER * RH) + '"/>' +
      wire(PF + 'nl', R_LINE, { cls: PF + 'nline', marker: 'none' })
    ) +
      I('rtop', 70, 36, 'fraud found per 50 claims, riskiest first', { cls: 'label' }) +
      RF.map(function (f, k) {
        return I('rb' + k, rbx(k) + 4, R_AX - f * RH, (f ? '<b>' + f + '</b>' : ''), { w: 30, h: f * RH, cls: PF + 'bar purple hidden' });
      }).join('') +
      range(10).map(function (k) { return I('rk' + k, rbx(k), 196, String(k + 1), { w: 38, cls: PF + 'tick' }); }).join('') +
      R_VAL.map(function (v, k) { return I('rv' + k, rbx(k), 214, kfmt(v), { w: 38, cls: PF + 'tick ' + PF + 'val hidden' }); }).join('') +
      I('rkl', 2, 196, 'bucket', { w: 60, cls: PF + 'tick ' + PF + 'rt' }) +
      I('rvl', 2, 214, 'value $', { w: 60, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      I('bel', 2, f1(R_AX - R_BE * R_PER * RH) - 18, '1.25%', { w: 60, cls: PF + 'tick ' + PF + 'rt ' + PF + 'redt hidden' }) +
      I('rbot', 70, 238, 'net $ per day by team size (1 analyst = 1 bucket)', { cls: 'label hidden' }) +
      I('ry0', 2, 364, '$0', { w: 58, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      I('ry1', 2, f1(rny(30000)) - 2, '$30k', { w: 58, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      R_NET.map(function (v, k) {
        return I('np' + k, rbc(k) - 5, rny(v) - 5, '', { w: 10, h: 10, cls: PF + 'dot purple hidden' });
      }).join('') +
      I('n3c', 74, 334, R_TODAY + ' analysts: ' + usd(R_NET[R_TODAY - 1]), { w: 176, cls: PF + 'chip amber hidden' }) +
      I('n5c', 262, 334, R_BEST + ' analysts: ' + usd(R_NET[R_BEST - 1]), { w: 176, cls: PF + 'chip green hidden' }) +
      I('pc', 490, 36, '<div class="hd">Mirai Insurance · per day</div>' +
        fld('claims · fraud', 'p-n', R_N + ' · ' + R_POS + ' (' + pct(R_POS / R_N, 1) + ')') +
        fld('loss · review', 'p-l', usd(R_LOSS) + ' · ' + usd(R_REV), 'hidden') +
        fld('reviews per analyst', 'p-a', String(R_PER), 'hidden') + fld('break-even hit rate', 'p-b', pct(R_BE, 2), 'hidden'),
        { w: 290, cls: 'card purple hidden' }) +
      I('dd', 490, 214, '<div class="hd">decision</div>' +
        '<div class="' + PF + 'trow ' + PF + 't3 ' + PF + 'thead"><i>analysts</i><b>net $ / day</b><b>caught</b></div>' +
        [[R_TODAY, 'q-3f', 'today'], [R_BEST, 'q-5f', 'best'], [R_BEST + 1, 'q-6f', '']].map(function (r) {
          return '<div class="' + PF + 'trow ' + PF + 't3 hidden" id="' + PF + r[1] + '"><i>' + r[0] + (r[2] ? ' · ' + r[2] : '') + '</i><b>' +
            usd(R_NET[r[0] - 1]) + '</b><b>' + rCaught(r[0]) + '/' + R_POS + '</b></div>';
        }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      moral('Rank by risk; stop adding reviews when the next one stops paying'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Mirai Insurance gets <b>' + R_N + ' claims a day</b>; ' + R_POS + ' are fraud (' + pct(R_POS / R_N, 1) + '). A model gives each claim a risk score.', run: R(function (b) {
        b.show('pc');
      }), wait: 2600 },
      { line: [7, 8, 9], say: 'Sort by risk, riskiest first, and cut the list into <b>10 buckets of 50</b>. Count the fraud found in each bucket.', run: R(function (b) {
        range(10).forEach(function (k) { b.later(k * 110, function () { b.show('rb' + k); }); });
      }), wait: 2900 },
      { line: [10], say: 'The top bucket is <b>' + pct(RF[0] / R_PER, 0) + '</b> fraud, against ' + pct(R_POS / R_N, 1) + ' overall: 5× better than reviewing at random.', run: R(function (b) {
        b.show(list('rb', range(10)));
        b.tone('rb0', 'green'); b.add('rb0', 'glow');
      }), wait: 2900 },
      { line: [5, 6, 11], say: 'A missed fraud costs <b>' + usd(R_LOSS) + '</b>; one review costs <b>' + usd(R_REV) + '</b>. A review pays off only if the hit rate beats ' + usd(R_REV) + ' / ' + usd(R_LOSS) + ' = <b>' + pct(R_BE, 2) + '</b>.', run: R(function (b) {
        b.rm('rb0', 'glow'); b.tone('rb0', 'purple');
        b.show('p-lf p-af p-bf bel'); b.on('be');
        RF.forEach(function (f, k) { if (f / R_PER < R_BE) b.tone('rb' + k, 'gray'); });
      }), wait: 3200 },
      { line: [12, 13], say: 'Value of a bucket = fraud found × ' + usd(R_LOSS) + ' − 50 reviews × ' + usd(R_REV) + '. Bucket 1 is worth <b>' + usd(R_VAL[0]) + '</b>; empty buckets lose ' + usd(-R_VAL[5]) + '.', run: R(function (b) {
        b.show('rvl ' + list('rv', range(10)));
        R_VAL.forEach(function (v, k) { b.tone('rv' + k, v > 0 ? 'green' : 'red'); });
      }), wait: 3200 },
      { line: [14, 15], say: 'Add the buckets up in order. Today <b>' + R_TODAY + ' analysts</b> review 150 claims: ' + usd(R_NET[R_TODAY - 1]) + ' a day, catching ' + rCaught(R_TODAY) + ' of ' + R_POS + '.', run: R(function (b) {
        b.show('rbot ry0 ry1'); b.on('nax'); b.draw('nl');
        range(10).forEach(function (k) { b.later(k * 70, function () { b.show('np' + k); }); });
        b.later(700, function () { b.show('n3c dd q-3f'); b.tone('np' + (R_TODAY - 1), 'amber'); b.add('np' + (R_TODAY - 1), 'glow'); });
      }), wait: 3200 },
      { line: [16, 17, 18], say: 'The total peaks at <b>' + R_BEST + ' analysts</b>: ' + usd(R_NET[R_BEST - 1]) + ', catching ' + rCaught(R_BEST) + ' of ' + R_POS + '. The 4th adds ' + usd(R_VAL[3]) + ', the 5th ' + usd(R_VAL[4]) + '.', run: R(function (b) {
        b.rm('np' + (R_TODAY - 1), 'glow');
        b.show('n5c q-5f'); b.tone('np' + (R_BEST - 1), 'green'); b.add('np' + (R_BEST - 1), 'glow');
        b.tone('dd', 'green');
      }), wait: 3200 },
      { line: [19], say: 'A 6th analyst would review a bucket with no fraud: the total falls to ' + usd(R_NET[R_BEST]) + ', <b>' + usd(R_VAL[R_BEST]) + ' a day</b>. Catching the last 2 frauds costs more than they are worth.', run: R(function (b) {
        b.show('q-6f'); b.tone('q-6f', 'red'); b.tone('np' + R_BEST, 'red');
      }), wait: 3200 },
      { say: 'Rank by risk, then size the team where the next review stops paying for itself.', run: R(function (b) {
        b.show('moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 3. Taming an alert storm ======================= */
  var SV = ['db', 'auth', 'api', 'cart', 'web', 'search'];
  var MET = [['lat', 'cpu'], ['err', 'lat'], ['lat', 'err'], ['err', 'lat'], ['err', 'lat'], ['disk', 'cpu']];
  var UP = { auth: 'db', api: 'db', cart: 'api', web: 'api' };
  /* pages sent to on-call between 02:00 and 02:20: [minute, service index, metric index] */
  var PG = [];
  [[0, 0, [10, 11, 12, 13, 14, 15]], [0, 1, [10, 11, 12, 13]], [1, 0, [11, 12, 13, 14]], [1, 1, [12]],
    [2, 0, [11, 12, 13, 14, 15]], [2, 1, [12, 13]], [3, 0, [12, 13, 14]], [3, 1, [16]],
    [4, 0, [12, 13, 14, 15]], [4, 1, [13]], [5, 0, [3, 4, 5]], [5, 1, [14]]].forEach(function (g) {
    g[2].forEach(function (m) { PG.push([m, g[0], g[1]]); });
  });
  var aKey = function (p) { return p[1] + '.' + p[2]; };          /* (service, metric) key */
  var aRuns = {};
  PG.forEach(function (p) { (aRuns[aKey(p)] = aRuns[aKey(p)] || []).push(p[0]); });
  var aSteady = function (p) { var r = aRuns[aKey(p)]; return r.indexOf(p[0] - 1) >= 0 || r.indexOf(p[0] + 1) >= 0; };
  var A_KEPT = PG.filter(aSteady);
  var A_FLAP = range(PG.length).filter(function (i) { return !aSteady(PG[i]); });
  var A_GRP = [];                                                  /* deduped alerts: first..last minute */
  A_KEPT.slice().sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }).forEach(function (p) {
    var g = A_GRP.filter(function (x) { return x.s === p[1] && x.m === p[2]; })[0];
    if (g) g.last = Math.max(g.last, p[0]); else A_GRP.push({ s: p[1], m: p[2], first: p[0], last: p[0] });
  });
  var aRoot = function (s) { var n = SV[s]; while (UP[n]) n = UP[n]; return n; };
  var A_INC = {};
  A_GRP.forEach(function (g) {
    var r = aRoot(g.s);
    A_INC[r] = A_INC[r] || { n: 0, first: 99 };
    A_INC[r].n++; A_INC[r].first = Math.min(A_INC[r].first, g.first);
  });
  var A_INCK = Object.keys(A_INC);
  if (PG.length !== 35 || A_KEPT.length !== 31 || A_FLAP.length !== 4 || A_GRP.length !== 8 || A_INCK.join() !== 'search,db' ||
    A_INC.db.n !== 7 || A_INC.db.first !== 10 || A_INC.search.first !== 3 || A_INC.search.n !== 1) throw new Error('alert-storm: data');

  var atx = function (m) { return 110 + m * 17; };
  var aty = function (s, m) { return 74 + s * 44 + (m ? 8 : -8); };
  var hh = function (m) { return '02:' + (m < 10 ? '0' : '') + m; };
  var A_ND = { db: [500, 288], auth: [610, 250], api: [610, 326], cart: [712, 290], web: [712, 344], search: [500, 346] };
  var aEdge = function (from, to) {
    var f = A_ND[from], t = A_ND[to];
    return poly([[f[0] + 64, f[1] + 14], [t[0] - 2, t[1] + 14]]);
  };
  var A_EDGES = [['db', 'auth'], ['db', 'api'], ['api', 'cart'], ['api', 'web']];
  var A_DBG = range(A_GRP.length).filter(function (j) { return aRoot(A_GRP[j].s) === 'db'; });
  var A_SEG = range(A_GRP.length).filter(function (j) { return aRoot(A_GRP[j].s) !== 'db'; });
  var aFunnel = function (b, n) {
    ['f-raw', 'f-st', 'f-dd', 'f-in'].forEach(function (k, i) { if (i < n) b.show(k + 'f'); });
  };

  S.push({
    level: 'pro', id: 'alert-storm', title: 'Taming an Alert Storm', pillar: 'Operations', file: 'alert_storm.py',
    tag: 'One slow database can page on-call <b>35 times</b>. Drop blips, merge repeats and group by dependency to send <b>2 pages</b> instead.',
    code: [
      'from collections import defaultdict',
      'fires = load_pages()  # 35: (min, svc, met)',
      'UPSTREAM = {"auth": "db", "api": "db",',
      '            "cart": "api", "web": "api"}',
      'runs = defaultdict(set)',
      'for m, svc, met in fires:',
      '    runs[(svc, met)].add(m)',
      'def steady(m, key):  # 2+ minutes in a row',
      '    r = runs[key]',
      '    return m - 1 in r or m + 1 in r',
      'kept = [f for f in fires',
      '        if steady(f[0], f[1:])]       # 31',
      'first = {}             # 1 per (svc, metric)',
      'for m, svc, met in sorted(kept):',
      '    first.setdefault((svc, met), m)   # 8',
      'def root(svc):',
      '    while svc in UPSTREAM:',
      '        svc = UPSTREAM[svc]',
      '    return svc',
      'incidents = defaultdict(list)',
      'for (svc, met), m in first.items():',
      '    incidents[root(svc)].append(m)',
      '{r: min(ms) for r, ms in incidents.items()}',
      '# {\'search\': 3, \'db\': 10}: 2 pages, not 35'
    ].join('\n'),
    html: svg(
      SV.map(function (s, k) {
        return '<path class="' + PF + 'lane" d="M 106 ' + (74 + k * 44) + ' L 454 ' + (74 + k * 44) + '"/>';
      }).join('') +
      '<path class="' + PF + 'axis" d="M 106 312 L 454 312"/>'
    ) +
      SV.map(function (s, k) { return I('sv' + k, 14, 74 + k * 44 - 10, s, { w: 80, cls: PF + 'svc' }); }).join('') +
      [0, 5, 10, 15, 20].map(function (m) { return I('at' + m, atx(m) - 22, 318, hh(m), { w: 44, cls: PF + 'tick' }); }).join('') +
      PG.map(function (p, i) { return I('pg' + i, atx(p[0]) - 5, aty(p[1], p[2]) - 5, '', { w: 10, h: 10, cls: PF + 'dot amber hidden' }); }).join('') +
      A_GRP.map(function (g, j) {
        return I('gb' + j, atx(g.first) - 6, aty(g.s, g.m) - 6, '<span>' + MET[g.s][g.m] + '</span>',
          { w: (g.last - g.first) * 17 + 12, h: 12, cls: PF + 'gbar amber hidden' });
      }).join('') +
      I('fst', atx(A_INC.db.first) - 40, 30, 'db first: ' + hh(A_INC.db.first), { w: 120, cls: PF + 'chip purple hidden' }) +
      I('inc1', 110, 342, 'db incident · ' + A_INC.db.n + ' alerts', { w: 180, cls: PF + 'chip purple hidden' }) +
      I('inc2', 302, 342, 'search disk', { w: 112, cls: PF + 'chip amber hidden' }) +
      I('fn', 486, 36, '<div class="hd">pages to on-call</div>' +
        fld('raw pages', 'f-raw', String(PG.length), 'hidden') + fld('2+ minutes in a row', 'f-st', String(A_KEPT.length), 'hidden') +
        fld('one per service + metric', 'f-dd', String(A_GRP.length), 'hidden') + fld('incidents', 'f-in', String(A_INCK.length), 'hidden'),
        { w: 300, cls: 'card amber hidden' }) +
      I('dp', 486, 214, '<div class="hd">impact flows downstream</div>', { w: 300, h: 172, cls: 'card gray hidden' }) +
      Object.keys(A_ND).map(function (n) {
        return I('nd-' + n, A_ND[n][0], A_ND[n][1], n, { w: 64, h: 28, cls: PF + 'node gray' + (n === 'search' ? ' ' + PF + 'alone' : '') + ' hidden' });
      }).join('') +
      svgTop(A_EDGES.map(function (e) {
        return wire(PF + 'e-' + e[0] + '-' + e[1], aEdge(e[0], e[1]), { cls: PF + 'edge' });
      }).join('')) +
      moral('Page people for incidents, not for every metric that twitches'),
    steps: [
      { line: [1], say: 'Kaze Cloud, 02:00 to 02:20: the on-call phone gets <b>' + PG.length + ' pages</b> from 6 services. Which one is the real problem?', run: R(function (b) {
        b.show('fn'); aFunnel(b, 1);
        PG.forEach(function (p, i) { b.later(i * 40, function () { b.show('pg' + i); }); });
      }), wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: 'Rule 1: a one-minute blip is not an incident. Keep a page only if the same alert also fired the minute before or after: <b>' + A_FLAP.length + ' blips</b> dropped.', run: R(function (b) {
        b.show(list('pg', range(PG.length))); aFunnel(b, 2);
        b.add(list('pg', A_FLAP), PF + 'gone');
      }), wait: 3200 },
      { line: [12, 13, 14], say: 'Rule 2: one alert per service + metric, not one per minute. ' + A_KEPT.length + ' pages become <b>' + A_GRP.length + ' alerts</b>.', run: R(function (b) {
        aFunnel(b, 3);
        b.hide(list('pg', range(PG.length)));
        b.show(list('gb', range(A_GRP.length)));
      }), wait: 3000 },
      { line: [2, 3], say: 'The dependency map: <b>auth</b> and <b>api</b> call <b>db</b>; <b>cart</b> and <b>web</b> call api. Search stands alone.', run: R(function (b) {
        b.show('dp ' + Object.keys(A_ND).map(function (n) { return 'nd-' + n; }).join(' '));
        b.draw(A_EDGES.map(function (e) { return 'e-' + e[0] + '-' + e[1]; }).join(' '));
      }), wait: 3000 },
      { line: [15, 16, 17, 18], say: '<code>root()</code> walks upstream until it finds a service with no parent: cart → api → <b>db</b>.', run: R(function (b) {
        b.tone('nd-cart nd-api nd-db', 'purple'); b.add('e-api-cart e-db-api', PF + 'hot');
        b.send('nd-cart', 'nd-api', 'root?');
        b.later(700, function () { b.send('nd-api', 'nd-db', 'root?'); });
        b.later(1400, function () { b.add('nd-db', 'glow'); });
      }), wait: 3200 },
      { line: [19, 20, 21], say: 'Rule 3: group alerts by root. ' + A_INC.db.n + ' alerts share the root <b>db</b>; the search disk alert is its own group. <b>' + A_INCK.length + ' incidents</b>.', run: R(function (b) {
        aFunnel(b, 4);
        b.tone('nd-auth nd-web', 'purple'); b.add('e-db-auth e-api-web', PF + 'hot');
        b.tone('nd-search', 'amber');
        b.tone(list('gb', A_DBG), 'purple'); b.tone(list('gb', A_SEG), 'amber');
      }), wait: 3200 },
      { line: [22], say: 'A timing check agrees: db alerted first at <b>' + hh(A_INC.db.first) + '</b>, the services that call it one or two minutes later.', run: R(function (b) {
        b.show('fst');
      }), wait: 3000 },
      { line: [23], say: 'On-call gets <b>2 pages, not 35</b>: start with db, and look at the search disk separately. Grouping did not hide it.', run: R(function (b) {
        b.show('inc1 inc2'); b.tone('fn', 'green');
      }), wait: 3200 },
      { say: 'Page people for incidents, not for every metric that twitches.', run: R(function (b) {
        b.show('moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 4. Debugging a silent detector ======================= */
  var DP = [-18.4, -17.8, -18.1, -17.6, -18.3, -18.0, -17.9, -18.2, -18.5, -17.7, -18.0, -18.1,
    -17.9, -18.3, -17.8, -18.2, -18.0, -17.7, -18.4, -17.9, -18.1, -17.6, -18.0];
  var D_OK = [].concat(DP, DP, DP, DP);                            /* 92 good readings */
  var D_ZI = [7, 19, 33, 48, 52, 66, 80, 95];                      /* where the logger wrote 0.0 */
  var D_TR = D_OK.slice(); D_ZI.forEach(function (i) { D_TR.splice(i, 0, 0); });
  var D_ST = D_TR.map(function (v, i) { return D_ZI.indexOf(i) >= 0 ? 'offline' : 'ok'; });
  var D_NT = [-18.1, -17.9, -18.2, -16.4, -15.1, -13.8, -12.6, -11.5, -10.2, -9.4, -8.8, -8.1]; /* 22:00 .. 09:00 */
  var D_HR = range(12).map(function (i) { var h = (22 + i) % 24; return (h < 10 ? '0' : '') + h + ':00'; });
  var dFit = function (x) {
    var m = sum(x) / x.length;
    return { mu: m, sd: Math.sqrt(sum(x.map(function (v) { return (v - m) * (v - m); })) / x.length) };  /* np.std, ddof=0 */
  };
  var D_BAD = dFit(D_TR), D_GOOD = dFit(D_TR.filter(function (v, i) { return D_ST[i] === 'ok'; }));
  var dAl = function (f) { return range(12).filter(function (i) { return Math.abs(D_NT[i] - f.mu) / f.sd > 3; }); };
  var D_HIST = range(11).map(function (k) {                        /* np.histogram(bins=11, range=(-20, 2)) */
    var lo = -20 + 2 * k, hi = lo + 2;
    return D_TR.filter(function (v) { return v >= lo && (k === 10 ? v <= hi : v < hi); }).length;
  });
  var D_FIRST = dAl(D_GOOD)[0], D_UNSAFE = D_NT.map(function (v) { return v > -12; }).indexOf(true);
  if (D_TR.length !== 100 || fix(D_BAD.mu, 2) !== '−16.58' || D_BAD.sd.toFixed(2) !== '4.90' || dAl(D_BAD).length !== 0 ||
    fix(D_GOOD.mu, 2) !== '−18.02' || D_GOOD.sd.toFixed(2) !== '0.25' || D_FIRST !== 3 || D_HR[D_FIRST] !== '01:00' ||
    D_UNSAFE !== 7 || D_HR[D_UNSAFE] !== '05:00' || dAl(D_GOOD).length !== 9 || D_HIST[10] !== 8 ||
    sum(D_HIST) !== 100) throw new Error('sensor-debug: data');

  var dx = function (i) { return 96 + i * 33; };
  var dy = function (v) { return 52 + (2 - v) * 5.8; };
  var dBand = function (f) {
    var hi = dy(f.mu + 3 * f.sd), lo = dy(f.mu - 3 * f.sd);
    return poly([[84, hi], [470, hi], [470, lo], [84, lo]], true);
  };
  var D_LINE = poly(D_NT.map(function (v, i) { return [dx(i), dy(v)]; }));
  var dhx = function (k) { return 84 + k * 34; };
  var dhh = function (c) { return c * 1.4; };
  var bandTxt = function (f) { return '±3σ: ' + fix(f.mu - 3 * f.sd, 1) + ' … ' + fix(f.mu + 3 * f.sd, 1); };

  S.push({
    level: 'pro', id: 'sensor-debug', title: 'Debugging a Silent Detector', pillar: 'Debugging', file: 'freezer_debug.py',
    tag: 'A freezer failed and <b>no alarm fired</b>. The model was fine; the training data was not.',
    code: [
      'import numpy as np',
      '# Aoba Foods, freezer F3: hourly °C',
      'train = np.load("f3_train.npy")  # 100',
      'mu, sd = train.mean(), train.std()',
      'print(mu, sd)          # -16.58 4.90 ?!',
      'night = np.load("f3_night.npy")  # 12 h',
      'z = np.abs(night - mu) / sd',
      'print((z > 3).sum())             # 0',
      '',
      'np.histogram(train, 11, range=(-20, 2))',
      '# 8 readings are exactly 0.0: offline',
      'status = np.load("f3_status.npy")',
      'clean = train[status == "ok"]  # not != 0',
      'mu, sd = clean.mean(), clean.std()',
      'print(mu, sd)                 # -18.02 0.25',
      'z = np.abs(night - mu) / sd',
      'first = np.argmax(z > 3)      # 3: 01:00',
      'print(night[first])           # -16.4',
      'assert (z[:4] > 3).any()  # replay test'
    ].join('\n'),
    html: svg(
      pth('band', dBand(D_BAD), PF + 'band ' + PF + 'morph ' + PF + 'off') +
      '<path class="' + PF + 'axis" d="M 80 48 L 80 262 L 470 262"/>' +
      [0, -10, -20, -30].map(function (v) { return '<path class="' + PF + 'grid" d="M 80 ' + f1(dy(v)) + ' L 470 ' + f1(dy(v)) + '"/>'; }).join('') +
      '<path id="' + PF + 'unsafe" class="' + PF + 'lim ' + PF + 'off" d="M 80 ' + f1(dy(-12)) + ' L 470 ' + f1(dy(-12)) + '"/>' +
      wire(PF + 'sl', D_LINE, { cls: PF + 'sline', marker: 'none' }) +
      '<path id="' + PF + 'hax" class="' + PF + 'axis ' + PF + 'off" d="M 80 372 L 460 372"/>'
    ) +
      [0, -10, -20, -30].map(function (v) { return I('dyt' + (-v), 24, f1(dy(v)) - 7, fix(v, 0), { w: 50, cls: PF + 'tick ' + PF + 'rt' }); }).join('') +
      I('dyl', 86, 30, 'freezer F3 last night, °C', { cls: 'label' }) +
      [0, 2, 4, 6, 8, 10].map(function (i) { return I('dht' + i, dx(i) - 22, 268, D_HR[i], { w: 44, cls: PF + 'tick' }); }).join('') +
      I('unl', 86, f1(dy(-12)) - 22, '−12 °C: product unsafe', { cls: PF + 'lab ' + PF + 'redt hidden' }) +
      I('bnl', 296, f1(dy(D_BAD.mu - 3 * D_BAD.sd)) - 20, bandTxt(D_BAD), { w: 170, cls: PF + 'lab ' + PF + 'rt ' + PF + 'grnt hidden' }) +
      D_NT.map(function (v, i) { return I('nd' + i, dx(i) - 5, f1(dy(v)) - 5, '', { w: 10, h: 10, cls: PF + 'dot blue hidden' }); }).join('') +
      I('alc', dx(D_FIRST) - 48, 180, 'alarm ' + D_HR[D_FIRST], { w: 96, cls: PF + 'chip red hidden' }) +
      I('htl', 160, 318, 'training data (100 readings)', { cls: 'label hidden' }) +
      D_HIST.map(function (c, k) {
        return I('hb' + k, dhx(k), 372 - dhh(c), c ? '<b>' + c + '</b>' : '', { w: 26, h: dhh(c), cls: PF + 'bar purple hidden' });
      }).join('') +
      [[-20, 'h20'], [-10, 'h10'], [0, 'h0']].map(function (e) {
        return I('hx' + e[1], dhx((e[0] + 20) / 2) - 18, 376, fix(e[0], 0), { w: 36, cls: PF + 'tick hidden' });
      }).join('') +
      I('dt', 490, 36, '<div class="hd">detector F3</div>' +
        fld('mean μ', 'z-mu', '—') + fld('σ', 'z-sd', '—') + fld('alarm band', 'z-bd', '—') + fld('alarms last night', 'z-al', '—'),
        { w: 290, cls: 'card blue hidden' }) +
      I('fx', 490, 222, '<div class="hd">investigation</div>' +
        fld('readings of 0.0', 'x-z', D_HIST[10] + ' · offline', 'hidden') + fld('filter', 'x-f', 'status == "ok"', 'hidden') +
        fld('first alarm', 'x-a', D_HR[D_FIRST] + ' · ' + fix(D_NT[D_FIRST], 1) + ' °C', 'hidden') +
        fld('warning time', 'x-w', (D_UNSAFE - D_FIRST) + ' h before −12 °C', 'hidden'),
        { w: 290, cls: 'card purple hidden' }) +
      moral('Check the data before you blame the model'),
    steps: [
      { line: [1, 5], say: 'Aoba Foods: freezer F3 failed overnight. It warmed from ' + fix(D_NT[0], 1) + ' to <b>' + fix(D_NT[11], 1) + ' °C</b> and passed the −12 °C safety line at ' + D_HR[D_UNSAFE] + '. No alarm fired.', run: R(function (b) {
        b.draw('sl'); b.on('unsafe'); b.show('unl');
        range(12).forEach(function (i) { b.later(i * 80, function () { b.show('nd' + i); }); });
      }), wait: 3000 },
      { line: [2, 3, 4], say: 'Look at what the detector learned: mean <b>' + fix(D_BAD.mu, 2) + '</b>, σ <b>' + D_BAD.sd.toFixed(2) + ' °C</b>. The freezer spec is −18 ± 0.5 °C. That σ is suspicious.', run: R(function (b) {
        b.show('dt'); b.set('z-mu', fix(D_BAD.mu, 2)); b.set('z-sd', D_BAD.sd.toFixed(2));
        b.tone('z-sdf', 'amber'); b.add('z-sdf', 'glow');
      }), wait: 3000 },
      { line: [6, 7], say: 'Replay last night: the ±3σ band runs from ' + fix(D_BAD.mu - 3 * D_BAD.sd, 1) + ' to ' + fix(D_BAD.mu + 3 * D_BAD.sd, 1) + ' °C. Every reading is inside it: <b>0 alarms</b>.', run: R(function (b) {
        b.rm('z-sdf', 'glow');
        b.on('band'); b.show('bnl');
        b.set('z-bd', fix(D_BAD.mu - 3 * D_BAD.sd, 1) + ' … ' + fix(D_BAD.mu + 3 * D_BAD.sd, 1)); b.set('z-al', '0');
        b.tone(list('nd', range(12)), 'green');
      }), wait: 3000 },
      { line: [9], say: 'Look at the data, not the model. A histogram of the training readings shows a spike at exactly <b>0.0 °C</b>.', run: R(function (b) {
        b.show('htl hxh20 hxh10 hxh0'); b.on('hax');
        range(11).forEach(function (k) { if (D_HIST[k]) b.show('hb' + k); });
        b.tone('hb10', 'red'); b.add('hb10', 'glow');
      }), wait: 3000 },
      { line: [10], say: 'When the sensor goes offline, the logger writes <b>0.0</b>. Those ' + D_HIST[10] + ' fake readings drag the mean up and blow σ up about ' + Math.round(D_BAD.sd / D_GOOD.sd) + '×.', run: R(function (b) {
        b.show('fx x-zf');
      }), wait: 3000 },
      { line: [11, 12], say: 'Fix: drop readings by the logger’s <b>status flag</b>, not by “value == 0”. In a real failure the freezer could truly read 0 °C.', run: R(function (b) {
        b.rm('hb10', 'glow'); b.add('hb10', PF + 'gone');
        b.show('x-ff');
      }), wait: 3000 },
      { line: [13, 14], say: 'Refit on clean data: mean <b>' + fix(D_GOOD.mu, 2) + '</b>, σ <b>' + D_GOOD.sd.toFixed(2) + '</b>. The band shrinks to ' + fix(D_GOOD.mu - 3 * D_GOOD.sd, 2) + ' … ' + fix(D_GOOD.mu + 3 * D_GOOD.sd, 2) + ' °C.', run: R(function (b) {
        b.css('band', 'd', 'path("' + dBand(D_GOOD) + '")');
        b.move('bnl', 296, Math.round(dy(D_GOOD.mu - 3 * D_GOOD.sd)) + 6);
        b.text('bnl', bandTxt(D_GOOD));
        b.set('z-mu', fix(D_GOOD.mu, 2)); b.set('z-sd', D_GOOD.sd.toFixed(2));
        b.set('z-bd', fix(D_GOOD.mu - 3 * D_GOOD.sd, 2) + ' … ' + fix(D_GOOD.mu + 3 * D_GOOD.sd, 2)); b.set('z-al', '—');
        b.tone('dt', 'green');
      }), wait: 3200 },
      { line: [15, 16, 17], say: 'Replay again: the first alarm fires at <b>' + D_HR[D_FIRST] + '</b> (' + fix(D_NT[D_FIRST], 1) + ' °C), <b>' + (D_UNSAFE - D_FIRST) + ' hours</b> before the food became unsafe.', run: R(function (b) {
        dAl(D_GOOD).forEach(function (i) { b.tone('nd' + i, 'red'); });
        b.add('nd' + D_FIRST, 'glow');
        b.show('alc x-af x-wf'); b.set('z-al', String(dAl(D_GOOD).length));
      }), wait: 3200 },
      { line: [18], say: 'Keep last night as a <b>replay test</b>, so this bug can never come back silently.', run: R(function (b) {
        b.show('moral');
      }), wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'segment-baselines': {
      facts: [
        ['Segment', 'A group with its own normal level: store, customer, server, sensor, country'],
        ['Per-group baseline', '<code>groupby(key).transform(rz)</code>: score each row against its own group'],
        ['Robust z', '(x − median) / (1.4826 · MAD); one spike barely moves the baseline'],
        ['Pooled σ trap', 'Across groups, σ mostly measures the gap between groups, so small groups never alarm'],
        ['Cold start', 'New groups borrow a similar group’s baseline, or the chain-wide one, until they have history']
      ],
      pitfalls: [
        'Tiny groups have noisy baselines: require a minimum number of days, or shrink their σ towards the chain-wide value.',
        'Thousands of groups × a 3σ rule still gives many false alarms by chance; check the total alert count.',
        'Normalising by size (refunds per 1,000 orders) is another fix, but only if the rate is stable across groups.',
        'A plain mean and σ include the spike itself and can hide it; use median and MAD, or exclude the day being scored.'
      ],
      uses: [
        'Retail chains: refunds, voids and discounts per store',
        'Per-customer spending and login patterns',
        'Per-host metrics in a server fleet'
      ],
      interview: [
        { q: 'Why can a single global threshold miss anomalies?', a: 'If groups have very different normal levels, the global spread is dominated by the gaps between groups. A small group’s spike stays inside the wide global band.' },
        { q: 'How do you handle a group with very little history?', a: 'Start it on a baseline from a similar group or the whole population, blend towards its own baseline as data arrives, and require a minimum history before paging on it alone.' }
      ]
    },
    'review-budget': {
      facts: [
        ['Precision@k', 'Share of fraud among the k highest-risk cases'],
        ['Lift', 'Precision@k ÷ base rate: how much better than random review'],
        ['Break-even hit rate', 'cost per review ÷ loss per missed case'],
        ['Marginal value', 'Value of the next batch of reviews; stop when it turns negative'],
        ['Capacity', 'Reviews per day is fixed by the team, so rank by score and review from the top']
      ],
      pitfalls: [
        'One day of data is noisy: buckets of 0 and 1 fraud swing the answer. Average several weeks before you hire.',
        'Losses are not equal: rank by expected loss (risk × claim amount), not by risk alone.',
        'If analysts only ever see high scores, you never learn about fraud the model misses. Review a small random sample too.',
        'Fraudsters adapt; re-check the curve every month.'
      ],
      uses: [
        'Sizing fraud, compliance and content-moderation review teams',
        'Choosing how many maintenance inspections to schedule',
        'Setting alert budgets for on-call teams'
      ],
      interview: [
        { q: 'How do you decide how many alerts a team should review?', a: 'Rank alerts by risk and estimate the hit rate at each depth. Keep reviewing while hit rate × loss per case is greater than the cost of a review; that point sets the team size.' },
        { q: 'What is precision@k and why use it?', a: 'The share of true positives among the top k scored cases. It matches how review queues work: a fixed number of cases get reviewed, starting from the top.' }
      ]
    },
    'alert-storm': {
      facts: [
        ['Alert fatigue', 'Too many pages train people to ignore them, including the real one'],
        ['Persistence', 'Fire only if the condition holds for N minutes (Prometheus <code>for:</code>)'],
        ['Deduplication', 'One open alert per (service, metric) key, updated instead of re-sent'],
        ['Grouping', 'Merge alerts that share a root in the dependency graph, or fire in the same time window'],
        ['Inhibition', 'While the upstream alert is open, mute the downstream ones']
      ],
      pitfalls: [
        'A long persistence window delays real alerts. Use short windows for severe signals.',
        'A stale dependency map groups the wrong things. Generate it from service config or tracing, not by hand.',
        'Grouping by time alone can merge two unrelated incidents. Keep separate roots separate, as search was here.',
        'Do not drop alerts you mute: keep them attached to the incident for the post-mortem.'
      ],
      uses: [
        'On-call paging for microservices',
        'Network operations centres (root-cause on a topology)',
        'Monitoring of factory lines with many linked sensors'
      ],
      interview: [
        { q: 'How would you reduce alert noise without missing incidents?', a: 'Require persistence to drop blips, deduplicate per alert key, group by dependency root, and page on symptoms users feel. Then measure pages per incident and missed incidents.' },
        { q: 'What is the difference between deduplication and grouping?', a: 'Deduplication merges repeats of the same alert. Grouping merges different alerts that have one cause, such as everything downstream of a slow database.' }
      ]
    },
    'sensor-debug': {
      facts: [
        ['Sentinel values', '0, −1, 9999 written for “no data” look like real readings to a model'],
        ['Effect', 'A few fake values far from normal shift the mean and inflate σ, so the band gets too wide'],
        ['Fix', 'Mark missing data as NaN or by a status flag at the source, then drop or impute it'],
        ['Robust fit', 'Median and MAD barely move when a few bad points sneak in'],
        ['Replay test', 'Run past incidents through the detector in CI; it must alarm in time']
      ],
      pitfalls: [
        'Filtering with “value != 0” also removes real readings of 0, which may be the failure you need to see.',
        'A model that never alarms looks healthy on a dashboard. Track the alarm rate and alert when it is zero for too long.',
        'Unit changes (°F vs °C) and sensor swaps cause the same silent drift. Check data contracts on ingest.',
        'Fixing the data without a test lets the bug return with the next logger update.'
      ],
      uses: [
        'Cold-chain and freezer monitoring',
        'Industrial sensor and IoT pipelines',
        'Any detector trained on logged data'
      ],
      interview: [
        { q: 'Your anomaly detector missed an obvious incident. Where do you start?', a: 'Replay the incident through it and print the learned parameters. If the threshold is too wide, inspect the training data: histograms, missing values, sentinel values, units and time gaps.' },
        { q: 'Why might a robust estimator help here?', a: 'Median and MAD ignore a small share of extreme values, so a few fake zeros would barely change them. It is a safety net, but the real fix is clean data.' }
      ]
    }
  });
})();
