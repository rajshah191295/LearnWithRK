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
  var GS = ['東京', '大阪', '札幌'];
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
    level: 'pro', id: 'segment-baselines', title: '店舗ごとのベースライン', pillar: 'セグメンテーション', file: 'store_refunds.py',
    tag: 'チェーン全体で 1 つのベースラインだと、小さな店舗のインシデントが隠れます。<b>各店舗をその店舗自身と</b>比べます。',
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
      I('gyl', 86, 30, '1 日あたりの返金数', { cls: 'label' }) +
      [0, 4, 8, 12].map(function (d) { return I('gdt' + d, gx(d) - 22, 368, 'day ' + (d + 1), { w: 44, cls: PF + 'tick' }); }).join('') +
      GS.map(function (n, k) { return I('gn' + k, gLabS[k][0], Math.round(gLabS[k][1]), n, { cls: PF + 'lab ' + PF + 'left ' + PF + 'store ' + G_TONE[k] + ' hidden' }); }).join('') +
      I('gbl', 236, Math.round(gy(330)) + 6, 'チェーン全体の ±3σ：すべてが範囲内', { w: 220, cls: PF + 'lab ' + PF + 'rt ' + PF + 'grnt hidden' }) +
      G_SPK.map(function (h, j) { return I('rg' + j, gx(h[1]) - 9, Math.round(gy(GX[h[0]][h[1]])) - 9, '', { w: 18, h: 18, cls: PF + 'dot ' + PF + 'ring amber hidden' }); }).join('') +
      I('gt', 490, 36, '<div class="hd">ベースライン</div>' +
        '<div class="' + PF + 'trow ' + PF + 'thead"><i>ベースライン</i><b>中央値</b><b>σ</b><b>max |z|</b></div>' +
        gRow('ga', 'chain-wide') + GS.map(function (n, k) { return gRow('g' + k, n); }).join(''),
        { w: 290, cls: 'card purple hidden' }) +
      I('gal', 490, 236, '<div class="hd">アラート、|z| &gt; 3</div>' +
        fld('チェーン全体のベースライン', 'h-all', String(G_ALERT_ALL), 'hidden') +
        fld('店舗ごとのベースライン', 'h-st', String(G_HITS.length), 'hidden') +
        fld('札幌、9 日目', 'h-sp', GX[2][8] + ' · z ' + G_ST[2].z[8].toFixed(1), 'hidden'),
        { w: 290, cls: 'card gray hidden' }) +
      moral('各グループをチェーン全体ではなく、そのグループ自身と比べる'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Hana Mart は 3 店舗で 1 日あたりの返金件数を追跡しています。東京は大規模 (中央値 ' + G_ST[0].med + ')、札幌は小規模 (' + G_ST[2].med + ').', run: R(function (b) {
        b.on('gl0 gl1 gl2'); b.show('gn0 gn1 gn2');
      }), wait: 2800 },
      { line: [5, 6, 7, 8, 10], say: '最初の試み：<b>チェーン全体</b>で 1 つのロバストなベースライン。中央値 ' + G_ALL.med + '、ロバスト σ <b>' + G_ALL.rsd.toFixed(1) + '</b>。±3σ の帯域がグラフ全体を覆います。', run: R(function (b) {
        b.on('gband'); b.show('gbl gt');
        gFill(b, 'ga', G_ALL, gMaxZ(G_ALL.z));
      }), wait: 3000 },
      { line: [11, 12, 13], say: '結果：<b>アラート 0 件</b>。札幌は 9 日目に 2 倍以上になりました（' + GX[2][8] + ' 件の返金）が、チェーン全体での z は ' + fix(G_SAPZ, 2) + '：<i>平常より低く</i>見えます。', run: R(function (b) {
        b.show('gal h-allf rg0'); b.tone('h-allf', 'red');
      }), wait: 3200 },
      { line: [3, 4], say: 'チェーン全体の σ が測っているのは<b>店舗同士の違い</b>であり、1 つの店舗の日々の変動ではありません。', run: R(function (b) {
        b.flash('gn0 gn2', 'pulse');
      }), wait: 2900 },
      { line: [14, 15], say: '対策：<code>groupby("store")</code>。各店舗が自分の規模で、自分の中央値と σ を持ちます。', run: R(function (b) {
        b.hide('gbl'); gPanel(b);
      }), wait: 3000 },
      { line: [5, 6, 7, 8, 15], say: '店舗ごとのロバスト σ：東京 <b>' + G_ST[0].rsd.toFixed(1) + '</b>、大阪 <b>' + G_ST[1].rsd.toFixed(1) + '</b>、札幌 <b>' + G_ST[2].rsd.toFixed(1) + '</b>。それぞれの帯域が自店舗に合うようになりました。', run: R(function (b) {
        GX.forEach(function (x, k) { gFill(b, 'g' + k, G_ST[k], gMaxZ(G_ST[k].z)); });
      }), wait: 3000 },
      { line: [16, 17, 18, 19], say: '<b>' + G_HITS.length + ' 件のアラート</b>：札幌の 9 日目（z ' + G_ST[2].z[8].toFixed(2) + '）と東京の 10 日目（z ' + G_ST[0].z[9].toFixed(2) + '）。大阪は静かなままです (最大 |z| ' + gMaxZ(G_ST[1].z).toFixed(2) + ').', run: R(function (b) {
        b.show('rg0 rg1'); b.tone('rg0 rg1', 'red'); b.add('rg0 rg1', 'glow');
        b.show('h-stf'); b.tone('h-stf', 'green'); b.tone('g2z g0z', 'red');
      }), wait: 3200 },
      { line: [18], say: '損失防止チームが札幌の 9 日目を確認しました：24 件の返金にレシートがありませんでした。小さな店舗のインシデントは、その店舗<b>自身の</b>履歴と比べて初めて見えます。', run: R(function (b) {
        b.show('h-spf'); b.tone('h-spf', 'red'); b.tone('gal', 'green');
      }), wait: 3200 },
      { say: '新しい店舗にはまだ履歴がありません。2 週間分のデータがたまるまでは、似た店舗のベースラインから始めます。', run: R(function (b) {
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
    level: 'pro', id: 'review-budget', title: 'レビューチームの規模を決める', pillar: '決定', file: 'review_budget.py',
    tag: '案件をリスク順に並べ、<b>次のレビュー担当者がまだ元を取れる</b>間だけレビューチームを増やします。',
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
      I('rtop', 70, 36, 'リスクの高い順に、50 件の請求ごとに見つかった不正の数', { cls: 'label' }) +
      RF.map(function (f, k) {
        return I('rb' + k, rbx(k) + 4, R_AX - f * RH, (f ? '<b>' + f + '</b>' : ''), { w: 30, h: f * RH, cls: PF + 'bar purple hidden' });
      }).join('') +
      range(10).map(function (k) { return I('rk' + k, rbx(k), 196, String(k + 1), { w: 38, cls: PF + 'tick' }); }).join('') +
      R_VAL.map(function (v, k) { return I('rv' + k, rbx(k), 214, kfmt(v), { w: 38, cls: PF + 'tick ' + PF + 'val hidden' }); }).join('') +
      I('rkl', 2, 196, 'バケット', { w: 60, cls: PF + 'tick ' + PF + 'rt' }) +
      I('rvl', 2, 214, '価値 $', { w: 60, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      I('bel', 2, f1(R_AX - R_BE * R_PER * RH) - 18, '1.25%', { w: 60, cls: PF + 'tick ' + PF + 'rt ' + PF + 'redt hidden' }) +
      I('rbot', 70, 238, 'チーム規模ごとの 1 日の純額 $（アナリスト 1 人 = 1 バケット）', { cls: 'label hidden' }) +
      I('ry0', 2, 364, '$0', { w: 58, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      I('ry1', 2, f1(rny(30000)) - 2, '$30k', { w: 58, cls: PF + 'tick ' + PF + 'rt hidden' }) +
      R_NET.map(function (v, k) {
        return I('np' + k, rbc(k) - 5, rny(v) - 5, '', { w: 10, h: 10, cls: PF + 'dot purple hidden' });
      }).join('') +
      I('n3c', 74, 334, R_TODAY + ' 人のアナリスト: ' + usd(R_NET[R_TODAY - 1]), { w: 176, cls: PF + 'chip amber hidden' }) +
      I('n5c', 262, 334, R_BEST + ' 人のアナリスト: ' + usd(R_NET[R_BEST - 1]), { w: 176, cls: PF + 'chip green hidden' }) +
      I('pc', 490, 36, '<div class="hd">Mirai Insurance · 1 日あたり</div>' +
        fld('請求 · 不正', 'p-n', R_N + ' · ' + R_POS + ' (' + pct(R_POS / R_N, 1) + ')') +
        fld('損失 · レビュー', 'p-l', usd(R_LOSS) + ' · ' + usd(R_REV), 'hidden') +
        fld('reviews per analyst', 'p-a', String(R_PER), 'hidden') + fld('break-even hit rate', 'p-b', pct(R_BE, 2), 'hidden'),
        { w: 290, cls: 'card purple hidden' }) +
      I('dd', 490, 214, '<div class="hd">判断</div>' +
        '<div class="' + PF + 'trow ' + PF + 't3 ' + PF + 'thead"><i>アナリスト</i><b>純額 $ / 日</b><b>捕捉</b></div>' +
        [[R_TODAY, 'q-3f', '現在'], [R_BEST, 'q-5f', '最良'], [R_BEST + 1, 'q-6f', '']].map(function (r) {
          return '<div class="' + PF + 'trow ' + PF + 't3 hidden" id="' + PF + r[1] + '"><i>' + r[0] + (r[2] ? ' · ' + r[2] : '') + '</i><b>' +
            usd(R_NET[r[0] - 1]) + '</b><b>' + rCaught(r[0]) + '/' + R_POS + '</b></div>';
        }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      moral('リスク順に並べ、次のレビューが元を取れなくなったらレビューを増やすのをやめる'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Mirai Insurance には <b>' + R_N + ' 件の請求</b>が毎日届き、そのうち ' + R_POS + ' 件が不正です（' + pct(R_POS / R_N, 1) + '）。モデルが各請求にリスクスコアを付けます。', run: R(function (b) {
        b.show('pc');
      }), wait: 2600 },
      { line: [7, 8, 9], say: 'リスクの高い順に並べ、リストを <b>50 件ずつ 10 個のバケット</b>に分けます。各バケットで見つかった不正を数えます。', run: R(function (b) {
        range(10).forEach(function (k) { b.later(k * 110, function () { b.show('rb' + k); }); });
      }), wait: 2900 },
      { line: [10], say: '最上位のバケットは不正が <b>' + pct(RF[0] / R_PER, 0) + '</b> で、全体の ' + pct(R_POS / R_N, 1) + ' と比べると、ランダムにレビューするより 5 倍優れています。', run: R(function (b) {
        b.show(list('rb', range(10)));
        b.tone('rb0', 'green'); b.add('rb0', 'glow');
      }), wait: 2900 },
      { line: [5, 6, 11], say: '不正を 1 件見逃すと <b>' + usd(R_LOSS) + '</b> の損失、レビュー 1 件には <b>' + usd(R_REV) + '</b> かかります。レビューが元を取れるのは、ヒット率が次の値を上回るときだけです： ' + usd(R_REV) + ' / ' + usd(R_LOSS) + ' = <b>' + pct(R_BE, 2) + '</b>.', run: R(function (b) {
        b.rm('rb0', 'glow'); b.tone('rb0', 'purple');
        b.show('p-lf p-af p-bf bel'); b.on('be');
        RF.forEach(function (f, k) { if (f / R_PER < R_BE) b.tone('rb' + k, 'gray'); });
      }), wait: 3200 },
      { line: [12, 13], say: 'バケットの価値 = 見つかった不正 × ' + usd(R_LOSS) + ' − 50 件のレビュー × ' + usd(R_REV) + '。バケット 1 の価値は <b>' + usd(R_VAL[0]) + '</b>。空のバケットの損失は ' + usd(-R_VAL[5]) + '.', run: R(function (b) {
        b.show('rvl ' + list('rv', range(10)));
        R_VAL.forEach(function (v, k) { b.tone('rv' + k, v > 0 ? 'green' : 'red'); });
      }), wait: 3200 },
      { line: [14, 15], say: 'バケットを順に足していきます。現在は <b>' + R_TODAY + ' 人のアナリスト</b>が 150 件の請求をレビューしています： ' + usd(R_NET[R_TODAY - 1]) + ' / 日、捕捉した不正は ' + rCaught(R_TODAY) + ' / ' + R_POS + '.', run: R(function (b) {
        b.show('rbot ry0 ry1'); b.on('nax'); b.draw('nl');
        range(10).forEach(function (k) { b.later(k * 70, function () { b.show('np' + k); }); });
        b.later(700, function () { b.show('n3c dd q-3f'); b.tone('np' + (R_TODAY - 1), 'amber'); b.add('np' + (R_TODAY - 1), 'glow'); });
      }), wait: 3200 },
      { line: [16, 17, 18], say: '合計は <b>' + R_BEST + ' 人のアナリスト</b>で最大になります： ' + usd(R_NET[R_BEST - 1]) + '、捕捉した不正は ' + rCaught(R_BEST) + ' / ' + R_POS + '。4 人目が加えるのは ' + usd(R_VAL[3]) + '、5 人目は ' + usd(R_VAL[4]) + '.', run: R(function (b) {
        b.rm('np' + (R_TODAY - 1), 'glow');
        b.show('n5c q-5f'); b.tone('np' + (R_BEST - 1), 'green'); b.add('np' + (R_BEST - 1), 'glow');
        b.tone('dd', 'green');
      }), wait: 3200 },
      { line: [19], say: '6 人目のアナリストは不正のないバケットをレビューすることになり、合計は次の額に下がります： ' + usd(R_NET[R_BEST]) + ', <b>' + usd(R_VAL[R_BEST]) + ' / 日</b>。最後の 2 件の不正を捕捉するコストは、その価値を上回ります。', run: R(function (b) {
        b.show('q-6f'); b.tone('q-6f', 'red'); b.tone('np' + R_BEST, 'red');
      }), wait: 3200 },
      { say: 'リスク順に並べ、次のレビューが元を取れなくなる点でチームの規模を決めます。', run: R(function (b) {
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
    level: 'pro', id: 'alert-storm', title: 'アラートストームを鎮める', pillar: '運用', file: 'alert_storm.py',
    tag: '遅いデータベース 1 つで、オンコールが <b>35 回</b>呼び出されることがあります。一時的な揺れを捨て、繰り返しをまとめ、依存関係でグループ化すれば、呼び出しは <b>2 回</b>で済みます。',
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
      I('fst', atx(A_INC.db.first) - 40, 30, 'db が最初: ' + hh(A_INC.db.first), { w: 120, cls: PF + 'chip purple hidden' }) +
      I('inc1', 110, 342, 'db のインシデント · ' + A_INC.db.n + ' 件のアラート', { w: 180, cls: PF + 'chip purple hidden' }) +
      I('inc2', 302, 342, 'search disk', { w: 112, cls: PF + 'chip amber hidden' }) +
      I('fn', 486, 36, '<div class="hd">オンコールへの呼び出し</div>' +
        fld('すべての呼び出し', 'f-raw', String(PG.length), 'hidden') + fld('2 分以上連続', 'f-st', String(A_KEPT.length), 'hidden') +
        fld('サービス + メトリクスごとに 1 件', 'f-dd', String(A_GRP.length), 'hidden') + fld('インシデント', 'f-in', String(A_INCK.length), 'hidden'),
        { w: 300, cls: 'card amber hidden' }) +
      I('dp', 486, 214, '<div class="hd">影響は下流へ伝わる</div>', { w: 300, h: 172, cls: 'card gray hidden' }) +
      Object.keys(A_ND).map(function (n) {
        return I('nd-' + n, A_ND[n][0], A_ND[n][1], n, { w: 64, h: 28, cls: PF + 'node gray' + (n === 'search' ? ' ' + PF + 'alone' : '') + ' hidden' });
      }).join('') +
      svgTop(A_EDGES.map(function (e) {
        return wire(PF + 'e-' + e[0] + '-' + e[1], aEdge(e[0], e[1]), { cls: PF + 'edge' });
      }).join('')) +
      moral('呼び出すのはインシデントのときだけ。メトリクスがぴくっと動くたびではない'),
    steps: [
      { line: [1], say: 'Kaze Cloud、02:00〜02:20：オンコールの電話に、6 つのサービスから <b>' + PG.length + ' 回の呼び出し</b>が届きます。本当の問題はどれでしょうか？', run: R(function (b) {
        b.show('fn'); aFunnel(b, 1);
        PG.forEach(function (p, i) { b.later(i * 40, function () { b.show('pg' + i); }); });
      }), wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: 'ルール 1：1 分だけの一時的な揺れはインシデントではありません。同じアラートが直前か直後の分にも発火した場合だけ呼び出しを残します：<b>' + A_FLAP.length + ' 件の一時的な揺れ</b>を除外。', run: R(function (b) {
        b.show(list('pg', range(PG.length))); aFunnel(b, 2);
        b.add(list('pg', A_FLAP), PF + 'gone');
      }), wait: 3200 },
      { line: [12, 13, 14], say: 'ルール 2：アラートは 1 分ごとではなく、サービス + メトリクスごとに 1 件。 ' + A_KEPT.length + ' 件の呼び出しが <b>' + A_GRP.length + ' 件のアラート</b>になります。', run: R(function (b) {
        aFunnel(b, 3);
        b.hide(list('pg', range(PG.length)));
        b.show(list('gb', range(A_GRP.length)));
      }), wait: 3000 },
      { line: [2, 3], say: '依存関係マップ：<b>auth</b> と <b>api</b> は <b>db</b> を呼び出し、<b>cart</b> と <b>web</b> は api を呼び出します。search は独立しています。', run: R(function (b) {
        b.show('dp ' + Object.keys(A_ND).map(function (n) { return 'nd-' + n; }).join(' '));
        b.draw(A_EDGES.map(function (e) { return 'e-' + e[0] + '-' + e[1]; }).join(' '));
      }), wait: 3000 },
      { line: [15, 16, 17, 18], say: '<code>root()</code> は、親を持たないサービスが見つかるまで上流へたどります：cart → api → <b>db</b>。', run: R(function (b) {
        b.tone('nd-cart nd-api nd-db', 'purple'); b.add('e-api-cart e-db-api', PF + 'hot');
        b.send('nd-cart', 'nd-api', 'ルート？');
        b.later(700, function () { b.send('nd-api', 'nd-db', 'ルート？'); });
        b.later(1400, function () { b.add('nd-db', 'glow'); });
      }), wait: 3200 },
      { line: [19, 20, 21], say: 'ルール 3：アラートをルートでグループ化します。 ' + A_INC.db.n + ' 件のアラートがルート <b>db</b> を共有し、search のディスクのアラートは単独のグループです。<b>' + A_INCK.length + ' 件のインシデント</b>。', run: R(function (b) {
        aFunnel(b, 4);
        b.tone('nd-auth nd-web', 'purple'); b.add('e-db-auth e-api-web', PF + 'hot');
        b.tone('nd-search', 'amber');
        b.tone(list('gb', A_DBG), 'purple'); b.tone(list('gb', A_SEG), 'amber');
      }), wait: 3200 },
      { line: [22], say: 'タイミングの確認も一致します：db が最初に <b>' + hh(A_INC.db.first) + '</b> にアラートを出し、それを呼び出すサービスは 1〜2 分後に出しています。', run: R(function (b) {
        b.show('fst');
      }), wait: 3000 },
      { line: [23], say: 'オンコールへの呼び出しは <b>35 回ではなく 2 回</b>：まず db から着手し、search のディスクは別に調べます。グループ化によって隠れることはありませんでした。', run: R(function (b) {
        b.show('inc1 inc2'); b.tone('fn', 'green');
      }), wait: 3200 },
      { say: '呼び出すのはインシデントのときだけ。メトリクスがぴくっと動くたびではありません。', run: R(function (b) {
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
    level: 'pro', id: 'sensor-debug', title: '沈黙した検知器のデバッグ', pillar: 'デバッグ', file: 'freezer_debug.py',
    tag: '冷凍庫が故障したのに、<b>アラームが一度も鳴りませんでした</b>。モデルは正常で、問題は学習データでした。',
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
      I('dyl', 86, 30, '昨夜の冷凍庫 F3、°C', { cls: 'label' }) +
      [0, 2, 4, 6, 8, 10].map(function (i) { return I('dht' + i, dx(i) - 22, 268, D_HR[i], { w: 44, cls: PF + 'tick' }); }).join('') +
      I('unl', 86, f1(dy(-12)) - 22, '−12 °C：商品が安全でなくなる', { cls: PF + 'lab ' + PF + 'redt hidden' }) +
      I('bnl', 296, f1(dy(D_BAD.mu - 3 * D_BAD.sd)) - 20, bandTxt(D_BAD), { w: 170, cls: PF + 'lab ' + PF + 'rt ' + PF + 'grnt hidden' }) +
      D_NT.map(function (v, i) { return I('nd' + i, dx(i) - 5, f1(dy(v)) - 5, '', { w: 10, h: 10, cls: PF + 'dot blue hidden' }); }).join('') +
      I('alc', dx(D_FIRST) - 48, 180, 'アラーム ' + D_HR[D_FIRST], { w: 96, cls: PF + 'chip red hidden' }) +
      I('htl', 160, 318, '学習データ（100 個の測定値）', { cls: 'label hidden' }) +
      D_HIST.map(function (c, k) {
        return I('hb' + k, dhx(k), 372 - dhh(c), c ? '<b>' + c + '</b>' : '', { w: 26, h: dhh(c), cls: PF + 'bar purple hidden' });
      }).join('') +
      [[-20, 'h20'], [-10, 'h10'], [0, 'h0']].map(function (e) {
        return I('hx' + e[1], dhx((e[0] + 20) / 2) - 18, 376, fix(e[0], 0), { w: 36, cls: PF + 'tick hidden' });
      }).join('') +
      I('dt', 490, 36, '<div class="hd">検知器 F3</div>' +
        fld('平均 μ', 'z-mu', '—') + fld('σ', 'z-sd', '—') + fld('アラーム帯域', 'z-bd', '—') + fld('昨夜のアラーム', 'z-al', '—'),
        { w: 290, cls: 'card blue hidden' }) +
      I('fx', 490, 222, '<div class="hd">調査</div>' +
        fld('0.0 の測定値', 'x-z', D_HIST[10] + ' · オフライン', 'hidden') + fld('filter', 'x-f', 'status == "ok"', 'hidden') +
        fld('最初のアラーム', 'x-a', D_HR[D_FIRST] + ' · ' + fix(D_NT[D_FIRST], 1) + ' °C', 'hidden') +
        fld('猶予時間', 'x-w', (D_UNSAFE - D_FIRST) + ' 時間前（−12 °C まで）', 'hidden'),
        { w: 290, cls: 'card purple hidden' }) +
      moral('モデルを疑う前にデータを確認する'),
    steps: [
      { line: [1, 5], say: 'Aoba Foods：冷凍庫 F3 が夜間に故障しました。温度は ' + fix(D_NT[0], 1) + ' °C から <b>' + fix(D_NT[11], 1) + ' °C</b> まで上がり、−12 °C の安全ラインを越えたのは ' + D_HR[D_UNSAFE] + '。アラームは鳴りませんでした。', run: R(function (b) {
        b.draw('sl'); b.on('unsafe'); b.show('unl');
        range(12).forEach(function (i) { b.later(i * 80, function () { b.show('nd' + i); }); });
      }), wait: 3000 },
      { line: [2, 3, 4], say: '検知器が学習した内容を見ます：平均 <b>' + fix(D_BAD.mu, 2) + '</b>, σ <b>' + D_BAD.sd.toFixed(2) + ' °C</b>。冷凍庫の仕様は −18 ± 0.5 °C です。この σ は怪しいです。', run: R(function (b) {
        b.show('dt'); b.set('z-mu', fix(D_BAD.mu, 2)); b.set('z-sd', D_BAD.sd.toFixed(2));
        b.tone('z-sdf', 'amber'); b.add('z-sdf', 'glow');
      }), wait: 3000 },
      { line: [6, 7], say: '昨夜を再生します：±3σ の帯域は ' + fix(D_BAD.mu - 3 * D_BAD.sd, 1) + ' 〜 ' + fix(D_BAD.mu + 3 * D_BAD.sd, 1) + ' °C。すべての測定値がその中に収まります：<b>アラーム 0 回</b>。', run: R(function (b) {
        b.rm('z-sdf', 'glow');
        b.on('band'); b.show('bnl');
        b.set('z-bd', fix(D_BAD.mu - 3 * D_BAD.sd, 1) + ' … ' + fix(D_BAD.mu + 3 * D_BAD.sd, 1)); b.set('z-al', '0');
        b.tone(list('nd', range(12)), 'green');
      }), wait: 3000 },
      { line: [9], say: 'モデルではなくデータを見ます。学習データの測定値のヒストグラムには、ちょうど <b>0.0 °C</b> にスパイクがあります。', run: R(function (b) {
        b.show('htl hxh20 hxh10 hxh0'); b.on('hax');
        range(11).forEach(function (k) { if (D_HIST[k]) b.show('hb' + k); });
        b.tone('hb10', 'red'); b.add('hb10', 'glow');
      }), wait: 3000 },
      { line: [10], say: 'センサーがオフラインになると、ロガーは <b>0.0</b> を書き込みます。これら ' + D_HIST[10] + ' 個の偽の測定値が平均を引き上げ、σ を膨らませます。倍率は約 ' + Math.round(D_BAD.sd / D_GOOD.sd) + '×.', run: R(function (b) {
        b.show('fx x-zf');
      }), wait: 3000 },
      { line: [11, 12], say: '対策：「value == 0」ではなく、ロガーの<b>ステータスフラグ</b>で測定値を除外します。実際の故障では、冷凍庫が本当に 0 °C を示すこともあり得ます。', run: R(function (b) {
        b.rm('hb10', 'glow'); b.add('hb10', PF + 'gone');
        b.show('x-ff');
      }), wait: 3000 },
      { line: [13, 14], say: 'クリーンなデータで再学習します：平均 <b>' + fix(D_GOOD.mu, 2) + '</b>, σ <b>' + D_GOOD.sd.toFixed(2) + '</b>。帯域は次の範囲まで狭まります： ' + fix(D_GOOD.mu - 3 * D_GOOD.sd, 2) + ' … ' + fix(D_GOOD.mu + 3 * D_GOOD.sd, 2) + ' °C.', run: R(function (b) {
        b.css('band', 'd', 'path("' + dBand(D_GOOD) + '")');
        b.move('bnl', 296, Math.round(dy(D_GOOD.mu - 3 * D_GOOD.sd)) + 6);
        b.text('bnl', bandTxt(D_GOOD));
        b.set('z-mu', fix(D_GOOD.mu, 2)); b.set('z-sd', D_GOOD.sd.toFixed(2));
        b.set('z-bd', fix(D_GOOD.mu - 3 * D_GOOD.sd, 2) + ' … ' + fix(D_GOOD.mu + 3 * D_GOOD.sd, 2)); b.set('z-al', '—');
        b.tone('dt', 'green');
      }), wait: 3200 },
      { line: [15, 16, 17], say: 'もう一度再生します：最初のアラームは <b>' + D_HR[D_FIRST] + '</b> (' + fix(D_NT[D_FIRST], 1) + ' °C), <b>' + (D_UNSAFE - D_FIRST) + ' 時間</b>の猶予を残して鳴ります（食品が安全でなくなる前）。', run: R(function (b) {
        dAl(D_GOOD).forEach(function (i) { b.tone('nd' + i, 'red'); });
        b.add('nd' + D_FIRST, 'glow');
        b.show('alc x-af x-wf'); b.set('z-al', String(dAl(D_GOOD).length));
      }), wait: 3200 },
      { line: [18], say: '昨夜の記録を<b>リプレイテスト</b>として残しておけば、このバグが気付かれないまま再発することはありません。', run: R(function (b) {
        b.show('moral');
      }), wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'segment-baselines': {
      facts: [
        ['セグメント', '固有の通常レベルを持つグループ：店舗、顧客、サーバー、センサー、国'],
        ['グループごとのベースライン', '<code>groupby(key).transform(rz)</code>：各行をその行自身のグループと比べてスコア化'],
        ['ロバスト z', '(x − median) / (1.4826 · MAD)。スパイクが 1 つあってもベースラインはほとんど動かない'],
        ['プールした σ の罠', 'グループをまたぐと、σ が主に測るのはグループ間の差になり、小さなグループは決してアラームを出さない'],
        ['コールドスタート', '新しいグループは、履歴がたまるまで似たグループのベースラインかチェーン全体のベースラインを借りる']
      ],
      pitfalls: [
        'ごく小さなグループのベースラインはノイズが多くなります。最低日数を要求するか、σ をチェーン全体の値に向けて縮小します。',
        '数千のグループ × 3σ ルールでは、偶然だけでも多くの誤報が出ます。アラートの総数を確認します。',
        '規模による正規化（注文 1,000 件あたりの返金数）も対策の 1 つですが、比率がグループ間で安定している場合に限ります。',
        '単純な平均と σ はスパイク自体を含むため、スパイクを隠すことがあります。中央値と MAD を使うか、スコア化する日を除外します。'
      ],
      uses: [
        '小売チェーン：店舗ごとの返金、取消、値引き',
        '顧客ごとの支出とログインのパターン',
        'サーバー群におけるホストごとのメトリクス'
      ],
      interview: [
        { q: '1 つのグローバルなしきい値で異常を見逃すことがあるのはなぜですか？', a: 'グループごとに通常のレベルが大きく違うと、全体のばらつきはグループ間の差に支配されます。小さなグループのスパイクは、広い全体の帯域の中に収まったままになります。' },
        { q: '履歴がほとんどないグループはどう扱いますか？', a: '似たグループか母集団全体のベースラインから始め、データがたまるにつれて自身のベースラインへ徐々に移します。そのグループ単独で呼び出す前には、最低限の履歴を要求します。' }
      ]
    },
    'review-budget': {
      facts: [
        ['Precision@k', 'リスクが最も高い k 件のうち、不正が占める割合'],
        ['リフト', 'Precision@k ÷ 基準率：ランダムなレビューに比べて何倍良いか'],
        ['損益分岐となるヒット率', 'レビュー 1 件のコスト ÷ 見逃し 1 件あたりの損失'],
        ['限界価値', '次のレビューのまとまりの価値。負になったらやめる'],
        ['容量', '1 日のレビュー件数はチームで決まるので、スコア順に並べて上からレビューする']
      ],
      pitfalls: [
        '1 日分のデータはノイズが多く、不正 0 件と 1 件のバケットで答えが揺れます。人を雇う前に、数週間分を平均します。',
        '損失は均等ではありません。リスクだけでなく、期待損失（リスク × 請求額）で順位を付けます。',
        'アナリストが高スコアしか見ないと、モデルが見逃す不正について何も分かりません。小さなランダムサンプルもレビューします。',
        '不正を働く者は手口を変えます。曲線は毎月確認し直します。'
      ],
      uses: [
        '不正対策、コンプライアンス、コンテンツモデレーションのレビューチームの規模決定',
        '保守点検を何件予定するかの決定',
        'オンコールチームのアラート予算の設定'
      ],
      interview: [
        { q: 'チームがいくつのアラートをレビューすべきか、どう決めますか？', a: 'アラートをリスク順に並べ、各深さでのヒット率を見積もります。ヒット率 × 1 件あたりの損失がレビュー 1 件のコストを上回る間はレビューを続けます。その点がチームの規模を決めます。' },
        { q: 'precision@k とは何で、なぜ使うのですか？', a: 'スコア上位 k 件のうち、真陽性が占める割合です。決まった件数を上から順にレビューする、レビューキューの実際の動き方に合っています。' }
      ]
    },
    'alert-storm': {
      facts: [
        ['アラート疲れ', '呼び出しが多すぎると、人は呼び出しを無視するようになり、本物も無視してしまう'],
        ['持続', '条件が N 分間続いたときだけ発火する（Prometheus の <code>for:</code>）'],
        ['重複排除', '(サービス, メトリクス) のキーごとに開いているアラートは 1 件。再送せずに更新する'],
        ['グループ化', '依存関係グラフでルートを共有するアラートや、同じ時間枠で発火したアラートをまとめる'],
        ['抑制', '上流のアラートが開いている間は、下流のアラートをミュートする']
      ],
      pitfalls: [
        '持続時間の枠が長いと、本物のアラートが遅れます。深刻なシグナルには短い枠を使います。',
        '古い依存関係マップは、間違ったものをグループ化します。手作業ではなく、サービスの設定やトレーシングから生成します。',
        '時間だけでグループ化すると、無関係な 2 つのインシデントがまとまることがあります。この例の search のように、別のルートは別のままにします。',
        'ミュートしたアラートを捨てないでください。ポストモーテムのためにインシデントに紐付けておきます。'
      ],
      uses: [
        'マイクロサービスのオンコール呼び出し',
        'ネットワークオペレーションセンター（トポロジー上での根本原因の特定）',
        '多数のセンサーが連動する工場ラインの監視'
      ],
      interview: [
        { q: 'インシデントを見逃さずにアラートのノイズを減らすにはどうしますか？', a: '持続条件で一時的な揺れを捨て、アラートキーごとに重複排除し、依存関係のルートでグループ化し、ユーザーが感じる症状で呼び出します。そのうえで、インシデントあたりの呼び出し数と見逃したインシデントを測定します。' },
        { q: '重複排除とグループ化の違いは何ですか？', a: '重複排除は、同じアラートの繰り返しをまとめます。グループ化は、原因が 1 つの異なるアラートをまとめます。例えば、遅いデータベースの下流にあるものすべてです。' }
      ]
    },
    'sensor-debug': {
      facts: [
        ['センチネル値', '「データなし」の意味で書かれた 0、−1、9999 は、モデルには本物の測定値に見える'],
        ['影響', '正常から遠い偽の値が少しあるだけで平均がずれ、σ が膨らみ、帯域が広くなりすぎる'],
        ['対策', '欠損データは発生源で NaN やステータスフラグとして記録し、その後除外または補完する'],
        ['ロバストな学習', '不正な点が少し紛れ込んでも、中央値と MAD はほとんど動かない'],
        ['リプレイテスト', '過去のインシデントを CI で検知器に通す。時間内にアラームを出さなければならない']
      ],
      pitfalls: [
        '「value != 0」でフィルタすると、本物の 0 の測定値も除かれます。それこそが見るべき故障かもしれません。',
        '一度もアラームを出さないモデルは、ダッシュボード上では健全に見えます。アラーム率を追跡し、長くゼロが続いたらアラートを出します。',
        '単位の変更（°F と °C）やセンサーの交換も、同じように気付かれないドリフトを起こします。取り込み時にデータコントラクトを確認します。',
        'テストなしでデータを修正すると、次のロガー更新でバグが再発します。'
      ],
      uses: [
        'コールドチェーンと冷凍庫の監視',
        '産業用センサーと IoT のパイプライン',
        '記録されたデータで学習するあらゆる検知器'
      ],
      interview: [
        { q: '異常検知器が明らかなインシデントを見逃しました。どこから始めますか？', a: 'そのインシデントを検知器で再生し、学習したパラメータを出力します。しきい値が広すぎるなら、学習データを調べます：ヒストグラム、欠損値、センチネル値、単位、時間の欠落。' },
        { q: 'ここでロバスト推定量が役立つのはなぜですか？', a: '中央値と MAD は少数の極端な値を無視するので、偽のゼロが少しあってもほとんど変わりません。安全網にはなりますが、本当の対策はクリーンなデータです。' }
      ]
    }
  });
})();
