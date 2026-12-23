/* Anomaly Detection track — intermediate lessons: EWMA vs rolling windows, alert thresholds
 * (precision / recall / cost), PCA reconstruction error and offline change-point search
 * (binary segmentation). Stage is 800 x 450 px; step `line` values are 0-indexed lines of `code`.
 * Every number on stage is computed below from the fixed data (the same values the Python on the
 * right prints), with checks that throw if they drift. Every step sets its end state explicitly, so
 * fast-forward (a.instant) lands on the same picture as live playback.
 * Element ids and new classes are prefixed `dan-m-` (see intermediate.css); the track's own `an-`
 * classes from track.css are reused so the level looks like the same course. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = function (s) { return 'dan-m-' + s; };
  var moral = function (id, text) { return I(P(id), 0, 394, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var span = function (a, b) { var r = []; for (var k = a; k <= b; k++) r.push(k); return r; };
  /* list of numeric keys -> prefixed id list */
  var ids = function (list, p) { return list.map(function (k) { return P(p + k); }); };
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var on = function (a, list) { a.rm(list, 'an-off'); };
  var off = function (a, list) { a.add(list, 'an-off'); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  /* fixed decimals with a real minus sign */
  var fix = function (v, d) { var s = v.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var dot = function (id, x, y, s, cls, html) { return I(P(id), x - s / 2, y - s / 2, html || '', { w: s, h: s, cls: 'an-dot ' + cls }); };
  var fld = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + P(id) + '">' + val + '</b></div>'; };
  var line = function (id, d, cls) { return wire(P(id), d, { cls: cls, marker: 'none' }); };
  var shape = function (id, d, cls) { return '<path id="' + P(id) + '" class="' + cls + '" d="' + d + '"/>'; };
  var key = function (id, x, y, cls, text) {
    return I(P(id), x, y, '<i class="dan-m-sw ' + cls + '"></i>' + text, { cls: 'dan-m-key hidden' });
  };

  var S = [];

  /* ======================= 1. EWMA vs rolling window ======================= */
  var EX = [50, 52, 49, 51, 50, 48, 51, 50, 90, 50, 49, 51, 50, 52, 49, 50, 51, 50];
  var EW = 5, EA = 0.3, ESPK = 8;
  /* rolling mean of the last EW values (np.convolve "valid" -> defined from t = EW - 1) */
  var eRoll = EX.map(function (_, t) {
    return t < EW - 1 ? null : EX.slice(t - EW + 1, t + 1).reduce(function (s, v) { return s + v; }, 0) / EW;
  });
  /* EWMA mean m and variance v, plain (learns everything) and gated (skips |z| > 3 after warm-up) */
  var ewma = function (gated) {
    var m = [EX[0]], v = [0], z = [0], alerts = [];
    for (var t = 1; t < EX.length; t++) {
      var d = EX[t] - m[t - 1];
      z[t] = v[t - 1] ? d / Math.sqrt(v[t - 1]) : 0;
      if (t >= EW && Math.abs(z[t]) > 3) {
        alerts.push(t);
        if (gated) { m[t] = m[t - 1]; v[t] = v[t - 1]; continue; }
      }
      m[t] = m[t - 1] + EA * d;
      v[t] = (1 - EA) * (v[t - 1] + EA * d * d);
    }
    return { m: m, v: v, z: z, alerts: alerts, sd: v.map(Math.sqrt) };
  };
  var EP = ewma(false), EG = ewma(true);
  var EHALF = Math.log(0.5) / Math.log(1 - EA);
  var EJUMP = eRoll[ESPK] - eRoll[ESPK - 1], EJUMPE = EP.m[ESPK] - EP.m[ESPK - 1];
  var EBAND = EP.m[ESPK] + 3 * EP.sd[ESPK];
  if (EG.alerts.join() !== '8' || fix(EP.z[ESPK], 1) !== '38.8' || fix(eRoll[7], 2) !== '50.00' || fix(eRoll[8], 2) !== '57.80' ||
    fix(eRoll[12], 2) !== '58.00' || fix(eRoll[13], 2) !== '50.40' || fix(EP.m[7], 2) !== '50.01' || fix(EP.m[8], 2) !== '62.01' ||
    fix(EP.sd[7], 2) !== '1.03' || fix(EP.sd[8], 2) !== '18.35' || fix(EHALF, 2) !== '1.94' || Math.round(EBAND) !== 117 ||
    fix(EG.m[8], 2) !== '50.01' || fix(EG.sd[8], 2) !== '1.03') throw new Error('ewma-rolling: data');

  var etx = function (t) { return 62 + t * 24; };
  var ety = function (v) { return 340 - (v - 40) * 4.4; };
  var eLine = function (vals, a, b) { return poly(span(a, b).map(function (t) { return [etx(t), ety(vals[t])]; })); };
  var eField = function (a, t, which) {
    a.set(P('e-t'), String(t)); a.set(P('e-x'), EX[t] + ' ms');
    a.set(P('e-r'), eRoll[t] === null ? '—' : fix(eRoll[t], 2));
    var src = which === 'gate' ? EG : EP;
    a.set(P('e-m'), fix(src.m[t], 2)); a.set(P('e-s'), fix(src.sd[t], 2));
  };
  S.push({
    level: 'mid', id: 'ewma-rolling', title: 'EWMA と移動ウィンドウ', pillar: '時系列', file: 'ewma_baseline.py',
    tag: '移動するベースラインを保つ 2 つの方法：<b>移動ウィンドウ</b>は崖のように一気に忘れ、<b>EWMA</b> は O(1) のメモリでなめらかに忘れます。',
    code: [
      'import numpy as np',
      'x = np.array(latency_ms)   # 18 readings',
      'w, alpha = 5, 0.3',
      '',
      '# rolling mean: keeps the last w values',
      'roll = np.convolve(x, np.ones(w)/w, "valid")',
      '',
      '# EWMA: two numbers, O(1) per reading',
      'm, v = x[0], 0.0',
      'for t in range(1, len(x)):',
      '    d = x[t] - m',
      '    z = d / np.sqrt(v) if v else 0.0',
      '    if t >= w and abs(z) > 3:',
      '        print(t, round(z, 1))  # 8 38.8',
      '        continue  # gate: skip the spike',
      '    m += alpha * d       # a*x + (1-a)*m',
      '    v = (1 - alpha) * (v + alpha * d * d)',
      '',
      'half_life = np.log(0.5) / np.log(1 - alpha)',
      'print(round(half_life, 2))   # 1.94'
    ].join('\n'),
    html: svg(
      '<path class="an-grid" d="M 50 ' + ety(50) + ' L 480 ' + ety(50) + ' M 50 ' + ety(70) + ' L 480 ' + ety(70) + ' M 50 ' + ety(90) + ' L 480 ' + ety(90) + '"/>' +
      '<path class="an-axis" d="M 46 ' + ety(40) + ' L 484 ' + ety(40) + ' M 46 ' + ety(40) + ' L 46 ' + ety(95) + '"/>' +
      line('e-ra', eLine(eRoll, EW - 1, ESPK - 1), 'dan-m-ln purple') +
      line('e-rb', eLine(eRoll, ESPK - 1, EX.length - 1), 'dan-m-ln purple') +
      line('e-ma', eLine(EP.m, 0, ESPK - 1), 'dan-m-ln green') +
      line('e-mb', eLine(EP.m, ESPK - 1, EX.length - 1), 'dan-m-ln green') +
      line('e-g', eLine(EG.m, ESPK - 1, EX.length - 1), 'dan-m-ln dan-m-thick amber')
    ) +
      [40, 50, 70, 90].map(function (v) { return I(P('e-yt' + v), 4, ety(v) - 7, String(v), { w: 36, cls: 'an-tick an-right' }); }).join('') +
      [0, 5, 10, 15].map(function (t) { return I(P('e-xt' + t), etx(t) - 16, ety(40) + 6, String(t), { w: 32, cls: 'an-tick' }); }).join('') +
      I(P('e-yl'), 50, 52, 'API レイテンシ（ms）、1 分ごとに 1 回の測定値', { cls: 'label' }) +
      I(P('e-win'), etx(3) - 11, 98, '<span class="dan-m-winl">w = 5</span>', { w: 4 * 24 + 22, h: 246, cls: 'dan-m-win hidden' }) +
      EX.map(function (v, t) { return dot('e-p' + t, etx(t), ety(v), 10, (t === ESPK ? 'red' : 'blue') + ' hidden'); }).join('') +
      I(P('e-c1'), etx(9), 200, '移動平均: 約 ' + Math.round(EJUMP) + ' ms 高い状態が 5 ステップ続き、その後に急落', { w: 200, cls: 'an-zchip purple dan-m-wrap hidden' }) +
      I(P('e-c2'), etx(9), 150, 'EWMA: +' + fix(EJUMPE, 1) + '、その後は 1 ステップごとに ×0.7', { w: 200, cls: 'an-zchip green dan-m-wrap hidden' }) +
      I(P('e-c3'), etx(9), 70, '現在の帯域上限 ' + Math.round(EBAND) + ' ms。100 ms のスパイクでも通過してしまう', { w: 200, cls: 'an-zchip red dan-m-wrap hidden' }) +
      I(P('e-al'), etx(ESPK) - 70, ety(EX[ESPK]) - 12, 'z = ' + fix(EP.z[ESPK], 1), { w: 62, cls: 'an-zchip red hidden' }) +
      key('e-k0', 50, 366, 'blue', '測定値') +
      key('e-k1', 140, 366, 'purple', '移動平均') +
      key('e-k2', 262, 366, 'green', 'EWMA') +
      key('e-k3', 334, 366, 'amber', 'ゲート付き EWMA') +
      I(P('e-panel'), 510, 56, '<div class="hd">t 分目のベースライン</div>' +
        fld('t 分目', 'e-t', '—') + fld('測定値', 'e-x', '—') + fld('移動平均、w = 5', 'e-r', '—') +
        fld('EWMA の平均 m', 'e-m', '—') + fld('EWMA の σ = √v', 'e-s', '—') + fld('EWMA に対する z', 'e-z', '—') +
        fld('メモリ', 'e-mem', '—'), { w: 266, cls: 'card blue hidden' }) +
      moral('e-moral', '移動ウィンドウは崖のように忘れ、EWMA はなめらかに忘れる。そしてアラートからは決して学習しない'),
    steps: [
      { line: 1, say: 'API レイテンシを 1 分ごとに 1 回測定します。最初の 8 分間は落ち着いていて、<b>50 ms</b> 前後です。', run: function (a) {
        a.show(ids(range(ESPK), 'e-p')); a.show(P('e-panel') + ' ' + P('e-k0'));
        eField(a, ESPK - 1);
        a.set(P('e-r'), '—'); a.set(P('e-m'), '—'); a.set(P('e-s'), '—');
      }, wait: 2300 },
      { line: [4, 5], say: '<b>移動平均</b>は直近 5 個の値を保持して平均します：<b>' + fix(eRoll[ESPK - 1], 2) + '</b>（7 分目）。', run: function (a) {
        a.move(P('e-win'), etx(3) - 11, 98); a.show(P('e-win'));
        a.draw(P('e-ra')); a.show(P('e-k1'));
        a.set(P('e-r'), fix(eRoll[ESPK - 1], 2)); a.set(P('e-mem'), '5 個の値');
      }, wait: 2700 },
      { line: [7, 8, 15, 16], say: '<b>EWMA</b> が保持する数値は 2 つだけです。測定値が来るたびに、平均を差の 30% だけ動かします：m = ' + fix(EP.m[ESPK - 1], 2) + ', σ = ' + fix(EP.sd[ESPK - 1], 2) + '.', run: function (a) {
        a.draw(P('e-ma')); a.show(P('e-k2'));
        a.set(P('e-m'), fix(EP.m[ESPK - 1], 2)); a.set(P('e-s'), fix(EP.sd[ESPK - 1], 2));
        a.set(P('e-mem'), '2 つの数値（m, v）');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: '8 分目で <b>90 ms</b> に跳ね上がります。EWMA のベースラインに対して z = (90 − 50.01) / 1.03 = <b>' + fix(EP.z[ESPK], 1) + '</b> → アラート。', run: function (a) {
        a.hide(P('e-win')); a.show(P('e-p' + ESPK)); a.add(P('e-p' + ESPK), 'glow');
        a.later(400, function () {
          a.show(P('e-al'));
          a.set(P('e-t'), String(ESPK)); a.set(P('e-x'), EX[ESPK] + ' ms'); a.set(P('e-r'), '—'); a.set(P('e-z'), fix(EP.z[ESPK], 1));
          tone(a, P('e-panel'), 'red');
        });
      }, wait: 3000 },
      { line: [4, 5], say: '対策をしないと、スパイクは両方のベースラインに入り込みます。移動平均は <b>' + fix(eRoll[ESPK], 2) + '</b> に跳ね上がり、5 分間そのままで、13 分目に急落します。', run: function (a) {
        a.rm(P('e-p' + ESPK), 'glow'); a.hide(P('e-al')); tone(a, P('e-panel'), 'blue');
        a.show(ids(span(ESPK + 1, EX.length - 1), 'e-p'));
        a.move(P('e-win'), etx(ESPK) - 11, 98); a.show(P('e-win'));
        a.later(300, function () { a.draw(P('e-rb')); a.show(P('e-c1')); a.set(P('e-r'), fix(eRoll[ESPK], 2)); });
      }, wait: 3200 },
      { line: [15, 18, 19], say: 'EWMA は差の 30% だけ跳ね上がり（<b>' + fix(EP.m[ESPK], 2) + '</b> まで）、その後スパイクの重みは毎分 ×0.7 で小さくなります。半減期は <b>' + fix(EHALF, 2) + '</b> 分です。', run: function (a) {
        a.hide(P('e-win'));
        a.draw(P('e-mb')); a.show(P('e-c2'));
        a.set(P('e-m'), fix(EP.m[ESPK], 2));
      }, wait: 3200 },
      { line: 16, say: 'しかし分散もスパイクを学習してしまいました：σ = <b>' + fix(EP.sd[ESPK], 2) + '</b>。3σ の帯域は ' + Math.round(EBAND) + ' ms まで広がり、2 回目のスパイクは見逃されます。', run: function (a) {
        a.set(P('e-s'), fix(EP.sd[ESPK], 2)); tone(a, P('e-panel'), 'red');
        a.show(P('e-c3'));
      }, wait: 3200 },
      { line: [12, 14], say: '<b>更新をゲートする</b>：アラートが出た測定値は学習せずに飛ばします。m は ' + fix(EG.m[ESPK], 2) + ' で、σ は ' + fix(EG.sd[ESPK], 2) + '（ともに変化なし）なので、次のスパイクも捕捉できます。', run: function (a) {
        a.hide(P('e-c3')); a.add([P('e-mb'), P('e-rb')], 'dan-m-faint');
        a.draw(P('e-g')); a.show(P('e-k3'));
        eField(a, ESPK, 'gate'); a.set(P('e-z'), fix(EG.z[ESPK], 1));
        tone(a, P('e-panel'), 'green');
      }, wait: 3400 },
      { line: [8, 9], say: 'EWMA：メモリは一定、忘れ方はなめらか、調整するのは α の 1 つだけ。ゲートを付けて、アラートが新しい「普通」にならないようにします。', run: function (a) {
        a.show(P('e-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Alert thresholds ======================= */
  /* [score, 1 = confirmed incident] for 20 windows */
  var TD = [[0.93, 1], [0.81, 1], [0.72, 0], [0.64, 1], [0.58, 0], [0.52, 0], [0.47, 1], [0.44, 0], [0.41, 0], [0.36, 0],
    [0.33, 0], [0.30, 0], [0.27, 0], [0.24, 0], [0.21, 0], [0.18, 0], [0.15, 0], [0.12, 0], [0.09, 0], [0.05, 0]];
  var TTHR = [0.8, 0.6, 0.4], TMISS = 10, TFALSE = 1;
  var tConf = function (thr) {
    var c = { tp: 0, fp: 0, fn: 0, tn: 0 };
    TD.forEach(function (d) { var al = d[0] >= thr; c[al ? (d[1] ? 'tp' : 'fp') : (d[1] ? 'fn' : 'tn')]++; });
    c.p = c.tp / (c.tp + c.fp); c.r = c.tp / (c.tp + c.fn); c.f1 = 2 * c.p * c.r / (c.p + c.r);
    c.cost = TMISS * c.fn + TFALSE * c.fp;
    return c;
  };
  var TC = TTHR.map(tConf);
  /* the full PR curve: alert on the top k scores, k = 1..20 */
  var TPR = range(TD.length).map(function (k) { return tConf(TD[k][0]); });
  var TBEST_F1 = [0, 1, 2].reduce(function (b, k) { return TC[k].f1 > TC[b].f1 ? k : b; }, 0);
  var TBEST_COST = [0, 1, 2].reduce(function (b, k) { return TC[k].cost < TC[b].cost ? k : b; }, 0);
  if (TC.map(function (c) { return [c.tp, c.fp, c.fn, c.tn].join(); }).join('|') !== '2,0,2,16|3,1,1,15|4,5,0,11' ||
    TC.map(function (c) { return fix(c.f1, 2); }).join() !== '0.67,0.75,0.62' ||
    TC.map(function (c) { return c.cost; }).join() !== '20,11,5' || TBEST_F1 !== 1 || TBEST_COST !== 2) throw new Error('alert-thresholds: data');
  var tsx = function (s) { return 50 + s * 420; };
  var TSW = (function () { /* stack dots that would overlap */
    var placed = [];
    return TD.map(function (d) {
      var x = tsx(d[0]), L = 0;
      while (placed.some(function (p) { return p.L === L && Math.abs(p.x - x) < 13; })) L++;
      placed.push({ x: x, L: L });
      return { x: x, y: 142 - L * 13 };
    });
  })();
  var trx = function (r) { return 74 + r * 206; };
  var tpy = function (p) { return 364 - p * 124; };
  var tSet = function (a, k) {
    var thr = TTHR[k], c = TC[k], x = tsx(thr);
    a.move(P('t-line'), x - 1.5, 78); a.move(P('t-tl'), x - 34, 52);
    a.text(P('t-tl'), 'しきい値 ' + thr.toFixed(1));
    a.move(P('t-zone'), x, 84); a.css(P('t-zone'), 'width', (tsx(1) - x) + 'px');
    TD.forEach(function (d, i) { if (d[0] >= thr) a.add(P('t-p' + i), 'glow'); else a.rm(P('t-p' + i), 'glow'); });
    a.set(P('t-thr'), thr.toFixed(1));
    a.set(P('t-tp'), String(c.tp)); a.set(P('t-fp'), String(c.fp)); a.set(P('t-fn'), String(c.fn)); a.set(P('t-tn'), String(c.tn));
  };
  var tMetrics = function (a, k) {
    var c = TC[k];
    a.set(P('t-p'), c.tp + ' / ' + (c.tp + c.fp) + ' = ' + pct(c.p));
    a.set(P('t-r'), c.tp + ' / ' + (c.tp + c.fn) + ' = ' + pct(c.r));
    a.show(P('t-pt' + k)); a.show(P('t-row' + k));
  };
  var tRow = function (k) {
    var c = TC[k];
    return '<div class="dan-m-tr hidden" id="' + P('t-row' + k) + '"><b>' + TTHR[k].toFixed(1) + '</b><span>' + pct(c.p) + '</span><span>' + pct(c.r) +
      '</span><span id="' + P('t-f' + k) + '">·</span><span id="' + P('t-c' + k) + '">·</span></div>';
  };
  S.push({
    level: 'mid', id: 'alert-thresholds', title: 'アラートのしきい値と適合率/再現率', pillar: '評価順序', file: 'thresholds.py',
    tag: '検知器は<b>スコア</b>を出し、<b>しきい値</b>がそれをアラートに変えます。しきい値は、見逃すインシデントと誤報とのトレードオフを決めます。',
    code: [
      'import numpy as np',
      '',
      '# scores of 20 windows; 4 real incidents',
      's = np.array(scores)',
      'y = np.array(is_incident)  # 1 = confirmed',
      '',
      'def confusion(thr):',
      '    alert = s >= thr',
      '    tp = int((alert & (y == 1)).sum())',
      '    fp = int((alert & (y == 0)).sum())',
      '    fn = int((~alert & (y == 1)).sum())',
      '    return tp, fp, fn',
      '',
      'for thr in (0.8, 0.6, 0.4):',
      '    tp, fp, fn = confusion(thr)',
      '    p = tp / (tp + fp)       # precision',
      '    r = tp / (tp + fn)       # recall',
      '    f = 2 * p * r / (p + r)  # F1',
      '    cost = 10 * fn + fp      # miss = 10x',
      '    print(thr, tp, fp, fn, round(f,2), cost)',
      '# 0.8 2 0 2 0.67 20',
      '# 0.6 3 1 1 0.75 11',
      '# 0.4 4 5 0 0.62 5',
      '# every threshold at once (PR curve):',
      '# precision_recall_curve(y, s)  # sklearn'
    ].join('\n'),
    html: svg(
      '<path class="an-axis" d="M 46 150 L 474 150"/>' +
      '<path class="an-axis" d="M ' + trx(0) + ' ' + tpy(0) + ' L ' + trx(1) + ' ' + tpy(0) + ' M ' + trx(0) + ' ' + tpy(0) + ' L ' + trx(0) + ' ' + tpy(1) + '"/>' +
      '<path class="an-grid" d="M ' + trx(0) + ' ' + tpy(0.5) + ' L ' + trx(1) + ' ' + tpy(0.5) + ' M ' + trx(0.5) + ' ' + tpy(0) + ' L ' + trx(0.5) + ' ' + tpy(1) + '"/>' +
      line('t-curve', poly(TPR.map(function (c) { return [trx(c.r), tpy(c.p)]; })), 'dan-m-ln dan-m-thin blue')
    ) +
      I(P('t-lab'), 50, 22, '5 分ごとのウィンドウの異常スコア', { cls: 'label' }) +
      [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (v, k) { return I(P('t-x' + k), tsx(v) - 16, 156, v.toFixed(1), { w: 32, cls: 'an-tick' }); }).join('') +
      I(P('t-zone'), tsx(TTHR[0]), 84, '', { w: tsx(1) - tsx(TTHR[0]), h: 66, cls: 'dan-m-zone hidden' }) +
      I(P('t-line'), tsx(TTHR[0]) - 1.5, 78, '', { w: 3, h: 72, cls: 'dan-m-vline amber hidden' }) +
      I(P('t-tl'), tsx(TTHR[0]) - 34, 52, 'thr 0.8', { w: 68, cls: 'an-zchip amber hidden' }) +
      TD.map(function (d, i) { return dot('t-p' + i, TSW[i].x, TSW[i].y, 12, (d[1] ? 'red' : 'blue') + ' hidden'); }).join('') +
      I(P('t-leg'), 296, 178, '<span class="an-key"><i class="an-dot red"></i>インシデント</span><span class="an-key"><i class="an-dot blue"></i>正常</span>', { cls: 'hidden' }) +
      I(P('t-pl'), trx(0) - 4, tpy(1) - 30, '適合率', { cls: 'an-lab an-left hidden' }) +
      I(P('t-rl'), trx(1) - 60, tpy(0) + 6, '再現率', { w: 60, cls: 'an-lab an-rt hidden' }) +
      TTHR.map(function (thr, k) {
        return I(P('t-pt' + k), trx(TC[k].r) - 7, tpy(TC[k].p) - 7, '', { w: 14, h: 14, cls: 'an-dot amber dan-m-pt hidden' }) +
          I(P('t-ptl' + k), trx(TC[k].r) + (k === 2 ? -54 : 8), tpy(TC[k].p) + (k === 2 ? 9 : -22), thr.toFixed(1), { w: 36, cls: 'an-lab hidden' });
      }).join('') +
      I(P('t-tbl'), 290, 212, '<div class="dan-m-tr dan-m-th"><b>thr</b><span>P</span><span>R</span><span>F1</span><span>コスト</span></div>' +
        tRow(0) + tRow(1) + tRow(2), { w: 216, cls: 'card gray dan-m-tbl hidden' }) +
      I(P('t-cm'), 512, 46, '<div class="hd">混同行列</div>' + fld('しきい値', 't-thr', '—') +
        '<div class="dan-m-cm"><span></span><i>インシデント</i><i>正常</i>' +
        '<i>アラート</i><b class="green" id="' + P('t-tp') + '">·</b><b class="amber" id="' + P('t-fp') + '">·</b>' +
        '<i>アラートなし</i><b class="red" id="' + P('t-fn') + '">·</b><b class="gray" id="' + P('t-tn') + '">·</b></div>',
      { w: 266, cls: 'card blue hidden' }) +
      I(P('t-mt'), 512, 214, '<div class="hd">評価指標</div>' + fld('適合率', 't-p', '—') + fld('再現率', 't-r', '—') +
        fld('最良の F1', 't-bf', '—') + fld('最小コスト', 't-bc', '—'), { w: 266, cls: 'card purple hidden' }) +
      moral('t-moral', 'しきい値はビジネス上の判断：見逃しと誤報のコストから決める'),
    steps: [
      { line: [2, 3, 4], say: '検知器が 20 個のウィンドウにスコアを付けました。ポストモーテムで<b>本物のインシデントは 4 件</b>（赤）と確認され、残りの 16 件は正常でした。', run: function (a) {
        a.show(ids(range(TD.length), 't-p')); a.show(P('t-leg'));
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 13, 14], say: 'スコア ≥ <b>0.8</b> でアラートを出すと、アラートは 2 件でどちらも本物（TP = 2）、誤報はありません。しかし<b>インシデントを 2 件見逃します</b>（FN = 2）。', run: function (a) {
        a.show([P('t-zone'), P('t-line'), P('t-tl'), P('t-cm')]);
        tSet(a, 0);
      }, wait: 3200 },
      { line: [15, 16], say: '<b>適合率</b> = 本物のアラート ÷ すべてのアラート = 100%。<b>再現率</b> = 捕捉した数 ÷ すべてのインシデント = <b>50%</b>。', run: function (a) {
        a.show([P('t-mt'), P('t-tbl'), P('t-pl'), P('t-rl'), P('t-ptl0')]);
        tMetrics(a, 0);
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: '<b>0.6</b> に下げると、インシデントを 1 件多く捕捉し、誤報が 1 件出ます。適合率 75%、再現率 75%。', run: function (a) {
        tSet(a, 1); tMetrics(a, 1); a.show(P('t-ptl1'));
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: '<b>0.4</b> に下げると、すべてのインシデントを捕捉します（再現率 100%）が、誤報が 5 件出て適合率は <b>44%</b> に下がります。', run: function (a) {
        tSet(a, 2); tMetrics(a, 2); a.show(P('t-ptl2'));
      }, wait: 3000 },
      { line: [23, 24], say: 'すべてのしきい値を試すと<b>適合率–再現率曲線</b>が得られます。多く捕捉しようとすれば、必ず誤報も増えます。', run: function (a) {
        a.draw(P('t-curve'));
      }, wait: 2900 },
      { line: [17, 20, 21, 22], say: '<b>F1</b> は両者のバランスを取ります：0.67、<b>0.75</b>、0.62。F1 だけで見れば 0.6 が最良です。', run: function (a) {
        TC.forEach(function (c, k) { a.set(P('t-f' + k), fix(c.f1, 2)); });
        tone(a, P('t-row' + TBEST_F1), 'green'); a.add(P('t-row' + TBEST_F1), 'dan-m-best');
        a.set(P('t-bf'), TTHR[TBEST_F1].toFixed(1) + ' (F1 ' + fix(TC[TBEST_F1].f1, 2) + ')');
      }, wait: 3000 },
      { line: [18, 19], say: 'しかし F1 は 2 種類の誤りを同じに扱います。インシデントの見逃しが誤報の <b>10 倍</b>のコストなら、コストは 20、11、<b>5</b> となり → 0.4 を選びます。', run: function (a) {
        TC.forEach(function (c, k) { a.set(P('t-c' + k), String(c.cost)); });
        tone(a, P('t-row' + TBEST_F1), null); a.rm(P('t-row' + TBEST_F1), 'dan-m-best');
        tone(a, P('t-row' + TBEST_COST), 'green'); a.add(P('t-row' + TBEST_COST), 'dan-m-best');
        a.set(P('t-bc'), TTHR[TBEST_COST].toFixed(1) + ' (コスト ' + TC[TBEST_COST].cost + ')');
        a.add(P('t-pt' + TBEST_COST), 'glow');
      }, wait: 3400 },
      { line: 18, say: 'スコアが同じでも、しきい値は変わります。正しい選択は、見逃しと誤報にかかるコストで決まります。', run: function (a) {
        a.show(P('t-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. PCA reconstruction error ======================= */
  /* 14 normal minutes: [requests per second (×100), CPU (×10 %)] */
  var QX = [[2, 2.9], [3, 3], [3.5, 4], [4, 4], [4.5, 5.1], [5, 4.7], [5.5, 5.5], [6, 5.3], [6.5, 6.6], [7, 6.6], [7.5, 6.7],
    [8, 7.7], [8.5, 7.7], [9, 8.4]];
  var QQ = [4, 6.8], QR = [11, 9.9], QP = 4;
  var pca = (function () {
    var n = QX.length, mu = [0, 1].map(function (k) { return QX.reduce(function (s, p) { return s + p[k]; }, 0) / n; });
    var a = 0, b = 0, c = 0;
    QX.forEach(function (p) { var dx = p[0] - mu[0], dy = p[1] - mu[1]; a += dx * dx; b += dx * dy; c += dy * dy; });
    var tr = a + c, det = a * c - b * b, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr - l1;
    var v = [b, l1 - a], L = Math.hypot(v[0], v[1]); v = [v[0] / L, v[1] / L];
    var proj = function (p) { var dx = p[0] - mu[0], dy = p[1] - mu[1], s = dx * v[0] + dy * v[1]; return [mu[0] + s * v[0], mu[1] + s * v[1]]; };
    var err = function (p) { var q = proj(p); return (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); };
    var E = QX.map(err), s = E.slice().sort(function (x, y) { return x - y; });
    var h = (n - 1) * 0.99, l = Math.floor(h), thr = s[l] + (h - l) * (s[l + 1] - s[l]); /* np.percentile, linear */
    var sd = [0, 1].map(function (k) { return Math.sqrt(QX.reduce(function (t, p) { return t + (p[k] - mu[k]) * (p[k] - mu[k]); }, 0) / n); });
    var z = function (p) { return [(p[0] - mu[0]) / sd[0], (p[1] - mu[1]) / sd[1]]; };
    return { mu: mu, v: v, evr: l1 / (l1 + l2), proj: proj, err: err, E: E, thr: thr, z: z };
  })();
  var QEQ = pca.err(QQ), QER = pca.err(QR), QZQ = pca.z(QQ), QZR = pca.z(QR);
  if (fix(pca.mu[0], 2) !== '5.71' || fix(pca.mu[1], 2) !== '5.59' || fix(pca.v[0], 2) !== '0.78' || fix(pca.v[1], 2) !== '0.63' ||
    fix(pca.evr * 100, 1) !== '99.2' || fix(pca.thr, 3) !== '0.160' || fix(pca.E[QP], 3) !== '0.152' || fix(QEQ, 4) !== '4.0955' ||
    fix(QER, 4) !== '0.0001' || fix(QZQ[0], 2) !== '−0.83' || fix(QZQ[1], 2) !== '0.72' || fix(QZR[0], 2) !== '2.55' ||
    fix(QZR[1], 2) !== '2.55' || !(QEQ > pca.thr) || QER > pca.thr) throw new Error('pca-reconstruction: data');
  var QS = 30;
  var qx = function (x) { return 66 + x * QS; };
  var qy = function (y) { return 372 - y * QS; };
  var qPt = function (p) { return [qx(p[0]), qy(p[1])]; };
  var qSeg = function (p, q) { var A = qPt(p), B = qPt(q); return seg(A[0], A[1], B[0], B[1]); };
  var qAlong = function (t) { return [pca.mu[0] + t * pca.v[0], pca.mu[1] + t * pca.v[1]]; };
  var qPerp = function (t) { return [pca.mu[0] - t * pca.v[1], pca.mu[1] + t * pca.v[0]]; };
  var qMinX = Math.min.apply(null, QX.map(function (p) { return p[0]; })), qMaxX = Math.max.apply(null, QX.map(function (p) { return p[0]; }));
  var qMinY = Math.min.apply(null, QX.map(function (p) { return p[1]; })), qMaxY = Math.max.apply(null, QX.map(function (p) { return p[1]; }));
  S.push({
    level: 'mid', id: 'pca-reconstruction', title: 'PCA の再構成誤差', pillar: '線形モデル', file: 'pca_anomaly.py',
    tag: '正常データが主に動く方向を学習します。<b>パターンから外れた</b>点は、その方向から遠く離れます。',
    code: [
      'import numpy as np',
      '',
      'X = np.array(train)   # 14 x [req/s, cpu]',
      'mu = X.mean(axis=0)   # [5.71, 5.59]',
      'Xc = X - mu',
      '_, S, Vt = np.linalg.svd(Xc)',
      'pc1 = Vt[0]           # ±[0.78, 0.63]',
      'evr = S**2 / (S**2).sum()  # [.992, .008]',
      '',
      'def recon_error(x, k=1):',
      '    xc = x - mu',
      '    proj = xc @ Vt[:k].T @ Vt[:k]  # on line',
      '    return ((xc - proj) ** 2).sum(axis=-1)',
      '',
      'err = recon_error(X)',
      'thr = np.percentile(err, 99)   # 0.160',
      '',
      'for p in ([4, 6.8], [11, 9.9]):   # Q, R',
      '    e = recon_error(np.array(p))',
      '    print(round(e, 4), e > thr)',
      '# Q: 4.0955 True   -> anomaly',
      '# R: 0.0001 False  -> fits the pattern'
    ].join('\n'),
    html: svg(
      '<path class="an-axis" d="M ' + qx(0) + ' ' + qy(0) + ' L ' + qx(12.4) + ' ' + qy(0) + ' M ' + qx(0) + ' ' + qy(0) + ' L ' + qx(0) + ' ' + qy(10.6) + '"/>' +
      shape('q-rx', seg(qx(qMinX), qy(0) - 4, qx(qMaxX), qy(0) - 4), 'dan-m-range an-off') +
      shape('q-ry', seg(qx(0) + 4, qy(qMinY), qx(0) + 4, qy(qMaxY)), 'dan-m-range an-off') +
      line('q-pc1', qSeg(qAlong(-6.6), qAlong(7.5)), 'dan-m-ln purple') +
      line('q-pc2', qSeg(qPerp(-1.4), qPerp(1.4)), 'dan-m-ln dan-m-thin gray') +
      QX.map(function (p, i) { return line('q-e' + i, qSeg(p, pca.proj(p)), 'dan-m-ln dan-m-res red'); }).join('') +
      line('q-gx', qSeg(QQ, [QQ[0], 0]), 'dan-m-ln dan-m-res gray') +
      line('q-gy', qSeg(QQ, [0, QQ[1]]), 'dan-m-ln dan-m-res gray') +
      line('q-eq', qSeg(QQ, pca.proj(QQ)), 'dan-m-ln dan-m-res dan-m-thick red') +
      line('q-er', qSeg(QR, pca.proj(QR)), 'dan-m-ln dan-m-res red')
    ) +
      [0, 2, 4, 6].map(function (v) { return I(P('q-xt' + v), qx(v) - 16, qy(0) + 6, String(v), { w: 32, cls: 'an-tick' }); }).join('') +
      [4, 8].map(function (v) { return I(P('q-yt' + v), qx(0) - 40, qy(v) - 7, String(v), { w: 34, cls: 'an-tick an-right' }); }).join('') +
      I(P('q-xl'), 288, qy(0) + 6, 'リクエスト数 / 秒（×100）', { w: 150, cls: 'an-tick an-right' }) +
      I(P('q-yl'), qx(0) + 8, 44, 'CPU（×10 %）', { cls: 'label' }) +
      QX.map(function (p, i) { return dot('q-p' + i, qx(p[0]), qy(p[1]), 12, 'blue hidden'); }).join('') +
      dot('q-mu', qx(pca.mu[0]), qy(pca.mu[1]), 14, 'purple dan-m-mu hidden') +
      I(P('q-mul'), qx(pca.mu[0]) + 10, qy(pca.mu[1]) + 4, 'μ', { w: 20, cls: 'an-lab an-left hidden' }) +
      I(P('q-pcl'), qx(qAlong(-6.6)[0]) + 14, qy(qAlong(-6.6)[1]) + 2, 'PC1', { w: 44, cls: 'an-zchip purple hidden' }) +
      dot('q-qp', qx(pca.proj(QQ)[0]), qy(pca.proj(QQ)[1]), 10, 'red an-hollow hidden') +
      dot('q-q', qx(QQ[0]), qy(QQ[1]), 16, 'gray an-new hidden', 'Q') +
      dot('q-r', qx(QR[0]), qy(QR[1]), 16, 'gray an-new hidden', 'R') +
      I(P('q-ptag'), qx(QX[QP][0]) + 10, qy(QX[QP][1]) + 6, 'P', { w: 16, cls: 'an-lab an-tag hidden' }) +
      I(P('q-qv'), qx(QQ[0]) - 96, qy(QQ[1]) - 36, '誤差 ' + fix(QEQ, 2) + ' → 異常', { w: 150, cls: 'an-zchip red hidden' }) +
      I(P('q-rv'), qx(QR[0]) - 166, qy(QR[1]) - 36, '誤差 ' + fix(QER, 4) + ' → 正常', { w: 160, cls: 'an-zchip green hidden' }) +
      I(P('q-panel'), 492, 46, '<div class="hd">PCA、k = 1 成分</div>' +
        fld('PC1 の分散の割合', 'q-evr', '—') + fld('P の誤差', 'q-ep', '—') + fld('しきい値（p99）', 'q-thr', '—') +
        fld('Q: z（req, cpu）', 'q-zq', '—') + fld('Q: 誤差', 'q-eqv', '—') +
        fld('R: z（req, cpu）', 'q-zr', '—') + fld('R: 誤差', 'q-erv', '—'), { w: 286, cls: 'card blue hidden' }) +
      moral('q-moral', 'PCA は特徴量が一緒に動く様子を学習し、異常はそのパターンを崩す'),
    steps: [
      { line: 2, say: '学習データ：正常な 14 分間。トラフィックが増えると、CPU もそれに合わせて上がります。', run: function (a) {
        a.show(ids(range(QX.length), 'q-p'));
      }, wait: 2400 },
      { line: [3, 4], say: 'まず、データを中心化します。平均は <b>μ = (' + fix(pca.mu[0], 2) + ', ' + fix(pca.mu[1], 2) + ')</b>.', run: function (a) {
        a.show([P('q-mu'), P('q-mul'), P('q-panel')]);
      }, wait: 2400 },
      { line: [5, 6, 7], say: 'SVD が最もばらつきの大きい方向 <b>PC1</b> を見つけます。PC1 が分散の <b>' + fix(pca.evr * 100, 1) + '%</b> を占めるので、各点を 1 つの数値で表せばほぼ十分です。', run: function (a) {
        a.draw(P('q-pc1')); a.show(P('q-pcl'));
        a.later(500, function () { a.draw(P('q-pc2')); a.set(P('q-evr'), fix(pca.evr * 100, 1) + '%'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12], say: 'PC1 だけで点を再構成します：点を直線の上に落とします。そのずれの 2 乗が<b>再構成誤差</b>です。P ではわずか ' + fix(pca.E[QP], 3) + '.', run: function (a) {
        a.show(P('q-ptag')); a.add(P('q-p' + QP), 'glow');
        a.draw(P('q-e' + QP)); a.set(P('q-ep'), fix(pca.E[QP], 3));
      }, wait: 3000 },
      { line: [14, 15], say: '学習データの点はどれも直線の近くにあります。その誤差の 99 パーセンタイル <b>' + fix(pca.thr, 3) + '</b> がしきい値になります。', run: function (a) {
        a.rm(P('q-p' + QP), 'glow');
        a.draw(ids(range(QX.length), 'q-e')); a.set(P('q-thr'), fix(pca.thr, 3));
      }, wait: 2900 },
      { line: 17, say: '新しい分 <b>Q</b>：400 req/s で CPU 68%。どちらの値も正常範囲内（z ' + fix(QZQ[0], 2) + '、' + fix(QZQ[1], 2) + '）なので、特徴量ごとのチェックは通過します。', run: function (a) {
        a.show(P('q-q')); on(a, [P('q-rx'), P('q-ry')]); a.draw([P('q-gx'), P('q-gy')]);
        a.set(P('q-zq'), fix(QZQ[0], 2) + ', ' + fix(QZQ[1], 2));
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'しかし Q は直線から外れています：このトラフィックにしては CPU が高すぎます。誤差 = <b>' + fix(QEQ, 2) + '</b> で、しきい値 ' + fix(pca.thr, 3) + ' → <b>異常</b>。', run: function (a) {
        off(a, [P('q-rx'), P('q-ry')]); a.rm([P('q-gx'), P('q-gy')], 'drawn');
        a.draw(P('q-eq')); a.show(P('q-qp'));
        a.later(500, function () {
          tone(a, P('q-q'), 'red'); a.add(P('q-q'), 'glow'); a.show(P('q-qv'));
          a.set(P('q-eqv'), fix(QEQ, 4)); tone(a, P('q-panel'), 'red');
        });
      }, wait: 3200 },
      { line: [17, 18, 19, 21], say: '分 <b>R</b> は両方の特徴量で極端な値です（z = ' + fix(QZR[0], 2) + '）が、直線上にあります：誤差 ' + fix(QER, 4) + ' → 正常。PCA が見るのは大きさではなく、パターンです。', run: function (a) {
        a.rm(P('q-q'), 'glow'); tone(a, P('q-panel'), 'blue');
        a.show(P('q-r')); a.draw(P('q-er'));
        a.later(500, function () {
          tone(a, P('q-r'), 'green'); a.show(P('q-rv'));
          a.set(P('q-zr'), fix(QZR[0], 2) + ', ' + fix(QZR[1], 2)); a.set(P('q-erv'), fix(QER, 4));
        });
      }, wait: 3400 },
      { line: [9, 12], say: 'PCA は線形のオートエンコーダです：安価で説明しやすく、相関のあるメトリクスに対する最初のモデルとして適しています。', run: function (a) {
        a.show(P('q-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Change points (binary segmentation) ======================= */
  var CY = [20.8, 18.9, 20.4, 19.4, 21.2, 19.7, 20.5, 19.1, 26.3, 28, 26.6, 27.6, 25.8, 27.3, 27.9, 26.5,
    23.6, 22.2, 24.1, 22.8, 22, 23.4, 23.7, 22.2];
  var CN = CY.length, CMIN = 2, CPEN = 10;
  var cMean = function (a, b) { return CY.slice(a, b).reduce(function (s, v) { return s + v; }, 0) / (b - a); };
  var cCost = function (a, b) { var m = cMean(a, b); return CY.slice(a, b).reduce(function (s, v) { return s + (v - m) * (v - m); }, 0); };
  var cBest = function (a, b) {
    var best = null;
    for (var t = a + CMIN; t <= b - CMIN; t++) { var c = cCost(a, t) + cCost(t, b); if (!best || c < best.c - 1e-12) best = { t: t, c: c }; }
    return { t: best.t, c: best.c, gain: cCost(a, b) - best.c };
  };
  var cBinseg = function (a, b, pen) {
    if (b - a < 2 * CMIN) return [];
    var bs = cBest(a, b);
    if (bs.gain <= pen) return [];
    return cBinseg(a, bs.t, pen).concat([bs.t], cBinseg(bs.t, b, pen));
  };
  var CB0 = cBest(0, CN), CB1 = cBest(CB0.t, CN);
  var CREST = [[0, CB0.t], [CB0.t, CB1.t], [CB1.t, CN]].map(function (r) { return cBest(r[0], r[1]); });
  var CPS = cBinseg(0, CN, CPEN);
  var CSEGS = [0].concat(CPS, [CN]);
  var CMEANS = range(CSEGS.length - 1).map(function (k) { return cMean(CSEGS[k], CSEGS[k + 1]); });
  var CPENS = [0.2, CPEN, 70, 150], CPCOUNT = CPENS.map(function (p) { return cBinseg(0, CN, p).length; });
  /* cost curves: one split anywhere; then a second split with the first fixed at CB0.t */
  var CC1 = span(CMIN, CN - CMIN).map(function (t) { return [t, cCost(0, t) + cCost(t, CN)]; });
  var CC2 = span(CB0.t + CMIN, CN - CMIN).map(function (t) { return [t, cCost(0, CB0.t) + cCost(CB0.t, t) + cCost(t, CN)]; });
  if (CPS.join() !== '8,16' || CB0.t !== 8 || CB1.t !== 16 || fix(cCost(0, CN), 1) !== '211.4' || fix(CB0.c, 1) !== '78.1' ||
    fix(CB0.gain, 1) !== '133.3' || fix(CB1.gain, 1) !== '64.0' || CMEANS.map(function (m) { return fix(m, 1); }).join() !== '20.0,27.0,23.0' ||
    CREST.map(function (r) { return fix(r.gain, 2); }).join() !== '0.26,0.26,0.43' || fix(cMean(0, CN), 1) !== '23.3' ||
    CPCOUNT.join() !== '8,2,1,0') throw new Error('change-points: data');
  var cx = function (t) { return 66 + t * 17.6; };
  var cy = function (v) { return 216 - (v - 18) * 12; };
  var cc = function (c) { return 372 - c * 0.52; };
  var cMeanPath = function (cps) {
    var b = [0].concat(cps, [CN]);
    return range(b.length - 1).map(function (k) {
      var m = cMean(b[k], b[k + 1]);
      return 'M ' + f1(cx(b[k] - 0.4)) + ' ' + f1(cy(m)) + ' L ' + f1(cx(b[k + 1] - 0.6)) + ' ' + f1(cy(m));
    }).join(' ');
  };
  var cCursor = function (a, t) { a.move(P('c-cur'), cx(t - 0.5) - 1, 88); a.move(P('c-curl'), cx(t - 0.5) - 26, 64); a.text(P('c-curl'), 'τ = ' + t); };
  var cPanel = function (a, r, bs, ok) {
    a.set(P('c-seg'), '[' + r[0] + ', ' + r[1] + ')'); a.set(P('c-tau'), String(bs.t)); a.set(P('c-gain'), fix(bs.gain, 1));
    a.set(P('c-dec'), ok ? '分割' : '停止');
    tone(a, P('c-dec'), ok ? 'green' : 'red'); a.add(P('c-dec'), 'dan-m-tag');
  };
  S.push({
    level: 'mid', id: 'change-points', title: '変化点：二分割法（Binary Segmentation）', pillar: '時系列', file: 'change_points.py',
    tag: '完了した系列を振り返り、レベルが<b>どこで</b>、<b>何回</b>変化したかを見つけます。誤差が最も大きく下がる位置で分割します。',
    code: [
      'import numpy as np',
      'y = np.array(latency_ms)   # 24 days',
      '',
      'def cost(s):           # squared error',
      '    return ((s - s.mean()) ** 2).sum()',
      '',
      'def best_split(y, a, b, m=2):',
      '    taus = range(a + m, b - m + 1)',
      '    c = [cost(y[a:t]) + cost(y[t:b])',
      '         for t in taus]',
      '    i = int(np.argmin(c))',
      '    gain = cost(y[a:b]) - c[i]',
      '    return taus[i], gain',
      '',
      'def binseg(y, a, b, pen):',
      '    if b - a < 2 * 2:',
      '        return []',
      '    tau, gain = best_split(y, a, b)',
      '    if gain <= pen:',
      '        return []        # not worth it',
      '    return (binseg(y, a, tau, pen) + [tau]',
      '            + binseg(y, tau, b, pen))',
      '',
      'cps = binseg(y, 0, len(y), pen=10) # [8, 16]',
      'means = [s.mean() for s in np.split(y, cps)]',
      '# -> [20.0, 27.0, 23.0]'
    ].join('\n'),
    html: svg(
      '<path class="an-grid" d="M 56 ' + cy(20) + ' L 486 ' + cy(20) + ' M 56 ' + cy(25) + ' L 486 ' + cy(25) + '"/>' +
      '<path class="an-axis" d="M 56 ' + cc(0) + ' L 486 ' + cc(0) + '"/>' +
      line('c-line', poly(CY.map(function (v, t) { return [cx(t), cy(v)]; })), 'dan-m-ln dan-m-thin blue') +
      shape('c-m0', cMeanPath([]), 'dan-m-mean an-off') +
      shape('c-m1', cMeanPath([CB0.t]), 'dan-m-mean an-off') +
      shape('c-m2', cMeanPath(CPS), 'dan-m-mean an-off') +
      line('c-k1', poly(CC1.map(function (p) { return [cx(p[0] - 0.5), cc(p[1])]; })), 'dan-m-ln amber') +
      line('c-k2', poly(CC2.map(function (p) { return [cx(p[0] - 0.5), cc(p[1])]; })), 'dan-m-ln green')
    ) +
      I(P('c-yl'), 56, 46, 'API レイテンシ（ms）、1 日 1 回の値', { cls: 'label' }) +
      [20, 25].map(function (v) { return I(P('c-yt' + v), 14, cy(v) - 7, String(v), { w: 36, cls: 'an-tick an-right' }); }).join('') +
      [0, 8, 16, 23].map(function (t) { return I(P('c-xt' + t), cx(t) - 16, cy(18) + 4, String(t), { w: 32, cls: 'an-tick' }); }).join('') +
      CY.map(function (v, t) { return dot('c-p' + t, cx(t), cy(v), 9, 'blue hidden'); }).join('') +
      I(P('c-kl'), 56, 246, 'τ で分割した場合の二乗誤差の合計', { cls: 'label hidden' }) +
      I(P('c-cur'), cx(CB0.t - 0.5) - 1, 88, '', { w: 2, h: 284, cls: 'dan-m-vline amber dan-m-dash hidden' }) +
      I(P('c-curl'), cx(CB0.t - 0.5) - 26, 64, 'τ = ' + CB0.t, { w: 52, cls: 'an-zchip amber hidden' }) +
      I(P('c-min1'), cx(CB0.t - 0.5) + 8, cc(CB0.c) - 8, '最小 ' + fix(CB0.c, 1), { w: 78, cls: 'an-lab an-left hidden' }) +
      I(P('c-min2'), cx(CB1.t - 0.5) + 8, cc(CB0.c - CB1.gain) - 22, '最小 ' + fix(CB0.c - CB1.gain, 1), { w: 78, cls: 'an-lab an-left hidden' }) +
      [0, 1, 2].map(function (k) {
        return I(P('c-ml' + k), cx(CSEGS[k] + (CSEGS[k + 1] - CSEGS[k]) / 2) - 30, cy(CMEANS[k]) + (k === 1 ? -38 : k === 0 ? 22 : 20), fix(CMEANS[k], 1), { w: 60, cls: 'an-zchip purple hidden' });
      }).join('') +
      I(P('c-m0l'), cx(CN / 2) - 50, cy(cMean(0, CN)) + 12, '平均 1 つ: ' + fix(cMean(0, CN), 1), { w: 112, cls: 'an-zchip purple hidden' }) +
      I(P('c-panel'), 506, 46, '<div class="hd">二分割法</div>' +
        fld('セグメント', 'c-seg', '—') + fld('コスト（分割なし）', 'c-c0', '—') + fld('最良の分割点 τ', 'c-tau', '—') +
        fld('ゲイン', 'c-gain', '—') + fld('ペナルティ', 'c-pen', String(CPEN)) + fld('判断', 'c-dec', '—'), { w: 272, cls: 'card blue hidden' }) +
      I(P('c-pens'), 506, 298, '<div class="hd">ペナルティ → 変化点</div>' +
        '<div class="dan-m-pens">' + CPENS.map(function (p, k) {
          return '<span id="' + P('c-pn' + k) + '"><b>' + p + '</b><i>' + CPCOUNT[k] + '</i></span>';
        }).join('') + '</div>', { w: 272, cls: 'card purple hidden' }) +
      moral('c-moral', '誤差が最も下がる位置で分割し、いつ止めるかはペナルティで決める'),
    steps: [
      { line: 1, say: '24 日分の API レイテンシを<b>事後に</b>振り返ります。デプロイとその後の修正でレベルが動いたかもしれません。どこで？', run: function (a) {
        a.show(ids(range(CN), 'c-p')); a.draw(P('c-line'));
      }, wait: 2600 },
      { line: [3, 4], say: '変化がなければ、1 つの平均（<b>' + fix(cMean(0, CN), 1) + '</b>）ですべての日を説明しなければなりません。その二乗誤差、つまり<b>コスト</b>は <b>' + fix(cCost(0, CN), 1) + '</b>.', run: function (a) {
        on(a, P('c-m0')); a.show([P('c-m0l'), P('c-panel')]);
        a.set(P('c-seg'), '[0, ' + CN + ')'); a.set(P('c-c0'), fix(cCost(0, CN), 1));
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'すべての分割点 τ を試します：両側にそれぞれ 1 つの平均を当てはめ、2 つのコストを足します。曲線は各 τ の合計を示します。', run: function (a) {
        a.show([P('c-kl'), P('c-cur'), P('c-curl')]);
        a.draw(P('c-k1'));
        [3, 6, 12, 18, 21, CB0.t].forEach(function (t, j) { a.later(j * 300, function () { cCursor(a, t); }); });
      }, wait: 3200 },
      { line: [10, 11, 12, 17, 18], say: '最小は <b>τ = ' + CB0.t + '</b>：コスト ' + fix(CB0.c, 1) + '。ゲイン = ' + fix(cCost(0, CN), 1) + ' − ' + fix(CB0.c, 1) + ' = <b>' + fix(CB0.gain, 1) + '</b> > ペナルティ 10 → 分割。', run: function (a) {
        cCursor(a, CB0.t); a.show(P('c-min1'));
        off(a, P('c-m0')); a.hide(P('c-m0l')); on(a, P('c-m1'));
        cPanel(a, [0, CN], CB0, true);
      }, wait: 3200 },
      { line: [20, 21], say: 'それぞれの側で再帰します。[8, 24) での最良の分割は <b>τ = ' + CB1.t + '</b>、ゲインは <b>' + fix(CB1.gain, 1) + '</b> > 10 → さらに分割。', run: function (a) {
        a.add(P('c-k1'), 'dan-m-faint'); a.hide(P('c-min1'));
        a.draw(P('c-k2')); a.show(P('c-min2')); cCursor(a, CB1.t);
        off(a, P('c-m1')); on(a, P('c-m2'));
        a.set(P('c-c0'), fix(cCost(CB0.t, CN), 1)); cPanel(a, [CB0.t, CN], CB1, true);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19], say: '残った 3 つの区間のゲインはわずか ' + CREST.map(function (r) { return fix(r.gain, 2); }).join(', ') + ' で、ノイズにすぎずペナルティ未満 → <b>停止</b>。', run: function (a) {
        a.hide([P('c-cur'), P('c-curl'), P('c-min2')]);
        a.set(P('c-c0'), fix(cCost(CB1.t, CN), 1)); cPanel(a, [CB1.t, CN], CREST[2], false);
      }, wait: 3000 },
      { line: [23, 24, 25], say: '結果：変化点は <b>[8, 16]</b>。平均は ' + CMEANS.map(function (m) { return fix(m, 1); }).join(' → ') + ' ms。デプロイで ' + fix(CMEANS[1] - CMEANS[0], 1) + ' ms 増え、修正で取り戻したのは ' + fix(CMEANS[1] - CMEANS[2], 1) + '.', run: function (a) {
        a.show(ids([0, 1, 2], 'c-ml'));
        range(CN).forEach(function (t) { tone(a, P('c-p' + t), t < CPS[0] ? 'blue' : t < CPS[1] ? 'red' : 'green'); });
      }, wait: 3400 },
      { line: [18, 23], say: '<b>ペナルティ</b>が調整のつまみです：0.2 ではノイズが ' + CPCOUNT[0] + ' 個の「変化」に切り分けられ、10 では 2 個、70 では 1 個、150 では 0 個です。', run: function (a) {
        a.show(P('c-pens')); a.add(P('c-pn1'), 'dan-m-on');
      }, wait: 3200 },
      { line: [14, 23], say: 'CUSUM は<b>オンライン</b>でアラームを出し、二分割法は<b>オフライン</b>で動いてすべての変化をまとめて返します。', run: function (a) {
        a.show(P('c-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewma-rolling': {
      facts: [
        ['EWMA の更新', '<code>m ← m + α·(x − m)</code>。<code>α·x + (1 − α)·m</code> と同じ。分散も同じ重みを使う'],
        ['メモリ', '移動ウィンドウ：w 個の値 · EWMA：履歴の長さに関係なく 2 つの数値'],
        ['半減期', '<code>h = ln 0.5 / ln(1 − α)</code>：α = 0.3 → 1.94 ステップ · α = 0.05 → 13.5 ステップ'],
        ['おおよその対応', 'α ≈ 2 / (w + 1) の EWMA は、w 点のウィンドウとほぼ同じ重心を持つ']
      ],
      pitfalls: [
        '異常から学習してしまう：ゲートのないベースラインはスパイクを吸収し、次のスパイクを見逃します。アラートが出た測定値はスキップするか、クリップします。',
        'ウォームアップ：最初の数個の EWMA 値はごくわずかなデータに基づいています。ベースラインが十分な測定値を見るまではアラートを出さないようにします。',
        'ゲート付きのベースラインは、本当に続く変化まで締め出すことがあります。アラートが N 回連続したら再学習するルールを加えます。',
        '移動ウィンドウは古い値を一度にまとめて捨てるため、スパイクがウィンドウから出たときに帯域が跳ねることがあります。'
      ],
      uses: [
        'メモリが限られたデバイスやエッジサービスでのストリーミングメトリクス',
        '監視ツールの適応的しきい値（レイテンシ、エラー率、キューの深さ）',
        '製造業の品質管理における管理図（EWMA 管理図）'
      ],
      interview: [
        { q: 'α はどう選びますか？', a: '望む半減期から決めます。古い測定値の重みが半分になるまで何ステップかかるかです。α が小さいとなめらかで遅く、大きいと速いがノイズが多くなります。インシデントが分かっている過去データで調整します。' },
        { q: 'アラートで更新をゲートするのはなぜですか？', a: 'アラートを出した値が平均と分散に入ると、帯域が広がって異常の方へずれるため、次の異常が正常に見えてしまいます。スキップやクリップでベースラインをきれいに保てます。' },
        { q: '移動ウィンドウが EWMA より適しているのはどんなときですか？', a: '一定の期間にわたる正確な統計量（本当の 1 時間の中央値やパーセンタイル）が必要なときや、ウィンドウを簡単に説明しなければならないときです。メモリとなめらかさでは EWMA が勝ります。' }
      ]
    },
    'alert-thresholds': {
      facts: [
        ['適合率（Precision）', 'TP / (TP + FP)：出したアラートのうち、本物だったものの割合'],
        ['再現率（Recall）', 'TP / (TP + FN)：本物のインシデントのうち、捕捉できたものの割合'],
        ['F1', '2PR / (P + R)：1 つの数値にまとまるが、見逃しと誤報を同じ重みで扱う'],
        ['コストの視点', 'ラベル付きの履歴で <code>c_miss·FN + c_false·FP</code> が最小になるしきい値を選ぶ']
      ],
      pitfalls: [
        '正解率で判断すること：20 ウィンドウ中インシデントが 4 件なら、一度もアラートを出さなくても「正解率」は 80% になります。',
        '結果を報告するのと同じ少数のインシデントでしきい値を調整すること。確認用の期間を別に取っておきます。',
        '件数を無視すること：1 日 288 ウィンドウで誤報率 5% なら、メトリクス 1 つにつき 1 日 14 回の呼び出しになります。',
        'まれな事象では ROC 曲線は良く見えます。誤報の痛みは適合率–再現率曲線のほうがよく表します。'
      ],
      uses: [
        'オンコールアラートの呼び出ししきい値の決定',
        '不正審査におけるレビューキューのサイズ設定',
        '2 つの検知器の公平な比較：それぞれ 1 つのしきい値ではなく、PR 曲線で比べる'
      ],
      interview: [
        { q: '異常検知で ROC 曲線より PR 曲線を好むのはなぜですか？', a: '異常はまれだからです。ROC は偽陽性率を使いますが、正常データが非常に多いため、誤報が多くても偽陽性率は小さいままです。適合率は目に見えて下がるので、PR 曲線は本当のトレードオフを示します。' },
        { q: 'ラベルがまったくありません。しきい値をどう決めますか？', a: '正常と考えられるデータ上のスコアのパーセンタイルを使い（これで想定される誤報率が決まります）、アラート予算（例えば 1 日最大 3 回の呼び出し）を設けます。その後、フィードバックを集めてラベルを作ります。' },
        { q: 'アラート疲れとは何ですか？', a: 'アラートの大半が誤報だと、人はアラートを無視し始め、本物のインシデントが見逃されます。低い適合率には、数値上だけでなく人的なコストもあります。' }
      ]
    },
    'pca-reconstruction': {
      facts: [
        ['スコア', '点から k 次元の PCA 部分空間までの距離の 2 乗（SPE または Q 統計量とも呼ぶ）'],
        ['全体表示', '特徴量を中心化し（通常はスケーリングも行い）、SVD を実行。分散の大部分を説明する k 個の成分を残す'],
        ['コスト', '学習 O(n·d²) · スコア計算は 1 点あたり O(d·k)'],
        ['関係', 'PCA は最良の線形オートエンコーダ：オートエンコーダのレッスンと同じ考え方で、非線形層がないもの']
      ],
      pitfalls: [
        '特徴量をスケーリングしないこと：数千単位で測る特徴量が PC1 を支配し、ほかの特徴量は無視されます。',
        '成分が多すぎること：k = d ではすべての点が完全に再構成され、誤差は常にゼロになります。',
        '再構成誤差は、パターンに沿った極端な値（点 R）を見逃します。成分方向の距離（Hotelling の T²）と組み合わせます。',
        'すでに異常を含むデータで学習すると、成分がそちらへ引っ張られます。'
      ],
      uses: [
        '相関するサーバーメトリクス群の監視',
        '工場のプロセス監視（SPE 管理図と T² 管理図）',
        '周囲のセンサーと食い違う故障センサーの検出'
      ],
      interview: [
        { q: 'k はどう選びますか？', a: '分散の大部分（多くは 90〜99%）を説明できるだけの成分を残すか、累積寄与率の曲線が平らになる点の k を選びます。そのうえで正常データでの誤報率を確認します。' },
        { q: 'R は極端な値なのに、誤差が小さかったのはなぜですか？', a: 'R は PC1 の直線上にあるので、射影してもほとんど何も失われません。誤差が測るのは平均からの距離ではなく、パターンからの距離です。平均からの距離には T² や範囲チェックを使います。' },
        { q: '最初にデータを中心化するのはなぜですか？', a: 'PCA の方向は平均の周りのばらつきを表します。中心化しないと、PC1 は平均そのものの方向を向き、誤差は意味を持たなくなります。' }
      ]
    },
    'change-points': {
      facts: [
        ['コスト', '各区間の平均の周りの二乗誤差の合計（平均のシフトを検出）。ほかのコストを使えば分散や傾きの変化を検出できる'],
        ['二分割法（Binary Segmentation）', '最良の分割を 1 つ選び、両側で再帰。コスト評価は約 O(n log n) 回'],
        ['ペナルティ', 'ゲインがペナルティを上回るときだけ分割する。BIC 型の選び方では約 2·σ²·ln n'],
        ['厳密な手法', 'PELT や動的計画法は、貪欲な分割だけでなく最良の分割の組を見つける']
      ],
      pitfalls: [
        'ペナルティが小さすぎるとノイズが多数の「変化」になり、大きすぎると本物の変化を見逃します。',
        '貪欲な二分割法は、大きな区間の中で互いに打ち消し合う 2 つの近い変化を見逃すことがあります。',
        '外れ値はごく短い区間のように見えます。最小区間長（m）とロバストなコストが役立ちます。',
        '系列全体が必要なので、説明できるのは過去です。リアルタイムのアラートには CUSUM やゲート付き EWMA を使います。'
      ],
      uses: [
        'どのデプロイがレイテンシやエラー率を変えたかの特定',
        'モデリングの前に、センサーや売上の履歴を局面ごとに分割',
        '価格や UI の変更がメトリクスを動かしたか、いつ動かしたかの確認'
      ],
      interview: [
        { q: 'CUSUM とどう違いますか？', a: 'CUSUM はオンラインです。値を 1 つずつ読み、既知の管理状態の平均を前提に、シフトの直後にアラームを出します。二分割法はオフラインです。系列全体を見て、すべての変化点と各区間の平均を返します。' },
        { q: 'ペナルティは何を制御しますか？', a: '当てはまりの良さと区間の数のトレードオフです。各分割は合計コストをペナルティより大きく減らさなければならないので、ペナルティが大きいほど変化点は少なくなります。' },
        { q: '二分割法が貪欲（greedy）と呼ばれるのはなぜですか？', a: '最良の最初の分割を確定し、二度と見直さないからです。PELT のような手法はすべての分割の仕方を探索するので、変化同士が影響し合うときにより良い組を見つけられます。' }
      ]
    }
  });
})();
