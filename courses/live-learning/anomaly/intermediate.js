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
    level: 'mid', id: 'ewma-rolling', title: 'EWMA vs Rolling Window', pillar: 'Time series', file: 'ewma_baseline.py',
    tag: 'Two ways to keep a moving baseline: a <b>rolling window</b> forgets with a cliff, an <b>EWMA</b> forgets smoothly in O(1) memory.',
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
      I(P('e-yl'), 50, 52, 'API latency (ms), one reading per minute', { cls: 'label' }) +
      I(P('e-win'), etx(3) - 11, 98, '<span class="dan-m-winl">w = 5</span>', { w: 4 * 24 + 22, h: 246, cls: 'dan-m-win hidden' }) +
      EX.map(function (v, t) { return dot('e-p' + t, etx(t), ety(v), 10, (t === ESPK ? 'red' : 'blue') + ' hidden'); }).join('') +
      I(P('e-c1'), etx(9), 200, 'rolling: about ' + Math.round(EJUMP) + ' ms higher for 5 steps, then a cliff', { w: 200, cls: 'an-zchip purple dan-m-wrap hidden' }) +
      I(P('e-c2'), etx(9), 150, 'EWMA: +' + fix(EJUMPE, 1) + ', then ×0.7 per step', { w: 200, cls: 'an-zchip green dan-m-wrap hidden' }) +
      I(P('e-c3'), etx(9), 70, 'band top now ' + Math.round(EBAND) + ' ms: a 100 ms spike would pass', { w: 200, cls: 'an-zchip red dan-m-wrap hidden' }) +
      I(P('e-al'), etx(ESPK) - 70, ety(EX[ESPK]) - 12, 'z = ' + fix(EP.z[ESPK], 1), { w: 62, cls: 'an-zchip red hidden' }) +
      key('e-k0', 50, 366, 'blue', 'readings') +
      key('e-k1', 140, 366, 'purple', 'rolling mean') +
      key('e-k2', 262, 366, 'green', 'EWMA') +
      key('e-k3', 334, 366, 'amber', 'gated EWMA') +
      I(P('e-panel'), 510, 56, '<div class="hd">baseline at minute t</div>' +
        fld('minute t', 'e-t', '—') + fld('reading', 'e-x', '—') + fld('rolling mean, w = 5', 'e-r', '—') +
        fld('EWMA mean m', 'e-m', '—') + fld('EWMA σ = √v', 'e-s', '—') + fld('z vs EWMA', 'e-z', '—') +
        fld('memory', 'e-mem', '—'), { w: 266, cls: 'card blue hidden' }) +
      moral('e-moral', 'Rolling windows forget with a cliff; EWMA forgets smoothly — and never learn from an alert'),
    steps: [
      { line: 1, say: 'API latency, one reading per minute. The first 8 minutes are calm, around <b>50 ms</b>.', run: function (a) {
        a.show(ids(range(ESPK), 'e-p')); a.show(P('e-panel') + ' ' + P('e-k0'));
        eField(a, ESPK - 1);
        a.set(P('e-r'), '—'); a.set(P('e-m'), '—'); a.set(P('e-s'), '—');
      }, wait: 2300 },
      { line: [4, 5], say: 'A <b>rolling mean</b> keeps the last 5 values and averages them: <b>' + fix(eRoll[ESPK - 1], 2) + '</b> at minute 7.', run: function (a) {
        a.move(P('e-win'), etx(3) - 11, 98); a.show(P('e-win'));
        a.draw(P('e-ra')); a.show(P('e-k1'));
        a.set(P('e-r'), fix(eRoll[ESPK - 1], 2)); a.set(P('e-mem'), '5 values');
      }, wait: 2700 },
      { line: [7, 8, 15, 16], say: 'An <b>EWMA</b> keeps only two numbers. Each reading moves the mean 30% of the way: m = ' + fix(EP.m[ESPK - 1], 2) + ', σ = ' + fix(EP.sd[ESPK - 1], 2) + '.', run: function (a) {
        a.draw(P('e-ma')); a.show(P('e-k2'));
        a.set(P('e-m'), fix(EP.m[ESPK - 1], 2)); a.set(P('e-s'), fix(EP.sd[ESPK - 1], 2));
        a.set(P('e-mem'), '2 numbers (m, v)');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'Minute 8 jumps to <b>90 ms</b>. Against the EWMA baseline z = (90 − 50.01) / 1.03 = <b>' + fix(EP.z[ESPK], 1) + '</b> → alert.', run: function (a) {
        a.hide(P('e-win')); a.show(P('e-p' + ESPK)); a.add(P('e-p' + ESPK), 'glow');
        a.later(400, function () {
          a.show(P('e-al'));
          a.set(P('e-t'), String(ESPK)); a.set(P('e-x'), EX[ESPK] + ' ms'); a.set(P('e-r'), '—'); a.set(P('e-z'), fix(EP.z[ESPK], 1));
          tone(a, P('e-panel'), 'red');
        });
      }, wait: 3000 },
      { line: [4, 5], say: 'Without care, the spike enters both baselines. The rolling mean jumps to <b>' + fix(eRoll[ESPK], 2) + '</b>, holds for 5 minutes, then drops at minute 13.', run: function (a) {
        a.rm(P('e-p' + ESPK), 'glow'); a.hide(P('e-al')); tone(a, P('e-panel'), 'blue');
        a.show(ids(span(ESPK + 1, EX.length - 1), 'e-p'));
        a.move(P('e-win'), etx(ESPK) - 11, 98); a.show(P('e-win'));
        a.later(300, function () { a.draw(P('e-rb')); a.show(P('e-c1')); a.set(P('e-r'), fix(eRoll[ESPK], 2)); });
      }, wait: 3200 },
      { line: [15, 18, 19], say: 'The EWMA jumps only 30% of the gap (to <b>' + fix(EP.m[ESPK], 2) + '</b>), then the spike’s weight shrinks ×0.7 each minute: half-life <b>' + fix(EHALF, 2) + '</b> minutes.', run: function (a) {
        a.hide(P('e-win'));
        a.draw(P('e-mb')); a.show(P('e-c2'));
        a.set(P('e-m'), fix(EP.m[ESPK], 2));
      }, wait: 3200 },
      { line: 16, say: 'But the variance learned the spike too: σ = <b>' + fix(EP.sd[ESPK], 2) + '</b>. The 3σ band now reaches ' + Math.round(EBAND) + ' ms, so a second spike would be missed.', run: function (a) {
        a.set(P('e-s'), fix(EP.sd[ESPK], 2)); tone(a, P('e-panel'), 'red');
        a.show(P('e-c3'));
      }, wait: 3200 },
      { line: [12, 14], say: '<b>Gate the update</b>: when a reading alerts, skip it. m stays ' + fix(EG.m[ESPK], 2) + ' and σ stays ' + fix(EG.sd[ESPK], 2) + ', so the next spike is still caught.', run: function (a) {
        a.hide(P('e-c3')); a.add([P('e-mb'), P('e-rb')], 'dan-m-faint');
        a.draw(P('e-g')); a.show(P('e-k3'));
        eField(a, ESPK, 'gate'); a.set(P('e-z'), fix(EG.z[ESPK], 1));
        tone(a, P('e-panel'), 'green');
      }, wait: 3400 },
      { line: [8, 9], say: 'EWMA: constant memory, smooth forgetting, one knob (α). Gate it so alerts never become the new normal.', run: function (a) {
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
    a.text(P('t-tl'), 'thr ' + thr.toFixed(1));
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
    level: 'mid', id: 'alert-thresholds', title: 'Alert Thresholds & Precision/Recall', pillar: 'Evaluation', file: 'thresholds.py',
    tag: 'A detector gives <b>scores</b>; the <b>threshold</b> turns them into alerts and trades missed incidents for false alarms.',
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
      I(P('t-lab'), 50, 22, 'anomaly score of each 5-minute window', { cls: 'label' }) +
      [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (v, k) { return I(P('t-x' + k), tsx(v) - 16, 156, v.toFixed(1), { w: 32, cls: 'an-tick' }); }).join('') +
      I(P('t-zone'), tsx(TTHR[0]), 84, '', { w: tsx(1) - tsx(TTHR[0]), h: 66, cls: 'dan-m-zone hidden' }) +
      I(P('t-line'), tsx(TTHR[0]) - 1.5, 78, '', { w: 3, h: 72, cls: 'dan-m-vline amber hidden' }) +
      I(P('t-tl'), tsx(TTHR[0]) - 34, 52, 'thr 0.8', { w: 68, cls: 'an-zchip amber hidden' }) +
      TD.map(function (d, i) { return dot('t-p' + i, TSW[i].x, TSW[i].y, 12, (d[1] ? 'red' : 'blue') + ' hidden'); }).join('') +
      I(P('t-leg'), 296, 178, '<span class="an-key"><i class="an-dot red"></i>incident</span><span class="an-key"><i class="an-dot blue"></i>normal</span>', { cls: 'hidden' }) +
      I(P('t-pl'), trx(0) - 4, tpy(1) - 30, 'precision', { cls: 'an-lab an-left hidden' }) +
      I(P('t-rl'), trx(1) - 60, tpy(0) + 6, 'recall', { w: 60, cls: 'an-lab an-rt hidden' }) +
      TTHR.map(function (thr, k) {
        return I(P('t-pt' + k), trx(TC[k].r) - 7, tpy(TC[k].p) - 7, '', { w: 14, h: 14, cls: 'an-dot amber dan-m-pt hidden' }) +
          I(P('t-ptl' + k), trx(TC[k].r) + (k === 2 ? -54 : 8), tpy(TC[k].p) + (k === 2 ? 9 : -22), thr.toFixed(1), { w: 36, cls: 'an-lab hidden' });
      }).join('') +
      I(P('t-tbl'), 290, 212, '<div class="dan-m-tr dan-m-th"><b>thr</b><span>P</span><span>R</span><span>F1</span><span>cost</span></div>' +
        tRow(0) + tRow(1) + tRow(2), { w: 216, cls: 'card gray dan-m-tbl hidden' }) +
      I(P('t-cm'), 512, 46, '<div class="hd">confusion matrix</div>' + fld('threshold', 't-thr', '—') +
        '<div class="dan-m-cm"><span></span><i>incident</i><i>normal</i>' +
        '<i>alert</i><b class="green" id="' + P('t-tp') + '">·</b><b class="amber" id="' + P('t-fp') + '">·</b>' +
        '<i>no alert</i><b class="red" id="' + P('t-fn') + '">·</b><b class="gray" id="' + P('t-tn') + '">·</b></div>',
      { w: 266, cls: 'card blue hidden' }) +
      I(P('t-mt'), 512, 214, '<div class="hd">metrics</div>' + fld('precision', 't-p', '—') + fld('recall', 't-r', '—') +
        fld('best F1', 't-bf', '—') + fld('lowest cost', 't-bc', '—'), { w: 266, cls: 'card purple hidden' }) +
      moral('t-moral', 'A threshold is a business decision: set it from the cost of misses and false alarms'),
    steps: [
      { line: [2, 3, 4], say: 'A detector scored 20 windows. Post-mortems confirmed <b>4 real incidents</b> (red); the other 16 were normal.', run: function (a) {
        a.show(ids(range(TD.length), 't-p')); a.show(P('t-leg'));
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 13, 14], say: 'Alert when score ≥ <b>0.8</b>: 2 alerts, both real (TP = 2), no false alarms, but <b>2 incidents missed</b> (FN = 2).', run: function (a) {
        a.show([P('t-zone'), P('t-line'), P('t-tl'), P('t-cm')]);
        tSet(a, 0);
      }, wait: 3200 },
      { line: [15, 16], say: '<b>Precision</b> = real alerts ÷ all alerts = 100%. <b>Recall</b> = caught ÷ all incidents = <b>50%</b>.', run: function (a) {
        a.show([P('t-mt'), P('t-tbl'), P('t-pl'), P('t-rl'), P('t-ptl0')]);
        tMetrics(a, 0);
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'Lower it to <b>0.6</b>: one more incident caught, one false alarm. Precision 75%, recall 75%.', run: function (a) {
        tSet(a, 1); tMetrics(a, 1); a.show(P('t-ptl1'));
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'Lower it to <b>0.4</b>: every incident caught (recall 100%), but 5 false alarms drop precision to <b>44%</b>.', run: function (a) {
        tSet(a, 2); tMetrics(a, 2); a.show(P('t-ptl2'));
      }, wait: 3000 },
      { line: [23, 24], say: 'Try every threshold and you get the <b>precision–recall curve</b>: catching more always costs more false alarms.', run: function (a) {
        a.draw(P('t-curve'));
      }, wait: 2900 },
      { line: [17, 20, 21, 22], say: '<b>F1</b> balances the two: 0.67, <b>0.75</b>, 0.62. By F1 alone, 0.6 is best.', run: function (a) {
        TC.forEach(function (c, k) { a.set(P('t-f' + k), fix(c.f1, 2)); });
        tone(a, P('t-row' + TBEST_F1), 'green'); a.add(P('t-row' + TBEST_F1), 'dan-m-best');
        a.set(P('t-bf'), TTHR[TBEST_F1].toFixed(1) + ' (F1 ' + fix(TC[TBEST_F1].f1, 2) + ')');
      }, wait: 3000 },
      { line: [18, 19], say: 'But F1 treats both errors alike. If a missed incident costs <b>10×</b> a false alarm, the costs are 20, 11 and <b>5</b> → choose 0.4.', run: function (a) {
        TC.forEach(function (c, k) { a.set(P('t-c' + k), String(c.cost)); });
        tone(a, P('t-row' + TBEST_F1), null); a.rm(P('t-row' + TBEST_F1), 'dan-m-best');
        tone(a, P('t-row' + TBEST_COST), 'green'); a.add(P('t-row' + TBEST_COST), 'dan-m-best');
        a.set(P('t-bc'), TTHR[TBEST_COST].toFixed(1) + ' (cost ' + TC[TBEST_COST].cost + ')');
        a.add(P('t-pt' + TBEST_COST), 'glow');
      }, wait: 3400 },
      { line: 18, say: 'Same scores, different threshold: the right choice depends on what a miss and a false alarm cost.', run: function (a) {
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
    level: 'mid', id: 'pca-reconstruction', title: 'PCA Reconstruction Error', pillar: 'Linear models', file: 'pca_anomaly.py',
    tag: 'Learn the main direction normal data moves in; a point that <b>breaks the pattern</b> lands far from it.',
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
      I(P('q-xl'), 288, qy(0) + 6, 'requests / s (×100)', { w: 150, cls: 'an-tick an-right' }) +
      I(P('q-yl'), qx(0) + 8, 44, 'CPU (×10 %)', { cls: 'label' }) +
      QX.map(function (p, i) { return dot('q-p' + i, qx(p[0]), qy(p[1]), 12, 'blue hidden'); }).join('') +
      dot('q-mu', qx(pca.mu[0]), qy(pca.mu[1]), 14, 'purple dan-m-mu hidden') +
      I(P('q-mul'), qx(pca.mu[0]) + 10, qy(pca.mu[1]) + 4, 'μ', { w: 20, cls: 'an-lab an-left hidden' }) +
      I(P('q-pcl'), qx(qAlong(-6.6)[0]) + 14, qy(qAlong(-6.6)[1]) + 2, 'PC1', { w: 44, cls: 'an-zchip purple hidden' }) +
      dot('q-qp', qx(pca.proj(QQ)[0]), qy(pca.proj(QQ)[1]), 10, 'red an-hollow hidden') +
      dot('q-q', qx(QQ[0]), qy(QQ[1]), 16, 'gray an-new hidden', 'Q') +
      dot('q-r', qx(QR[0]), qy(QR[1]), 16, 'gray an-new hidden', 'R') +
      I(P('q-ptag'), qx(QX[QP][0]) + 10, qy(QX[QP][1]) + 6, 'P', { w: 16, cls: 'an-lab an-tag hidden' }) +
      I(P('q-qv'), qx(QQ[0]) - 96, qy(QQ[1]) - 36, 'error ' + fix(QEQ, 2) + ' → anomaly', { w: 150, cls: 'an-zchip red hidden' }) +
      I(P('q-rv'), qx(QR[0]) - 166, qy(QR[1]) - 36, 'error ' + fix(QER, 4) + ' → normal', { w: 160, cls: 'an-zchip green hidden' }) +
      I(P('q-panel'), 492, 46, '<div class="hd">PCA, k = 1 component</div>' +
        fld('variance on PC1', 'q-evr', '—') + fld('error of P', 'q-ep', '—') + fld('threshold (p99)', 'q-thr', '—') +
        fld('Q: z (req, cpu)', 'q-zq', '—') + fld('Q: error', 'q-eqv', '—') +
        fld('R: z (req, cpu)', 'q-zr', '—') + fld('R: error', 'q-erv', '—'), { w: 286, cls: 'card blue hidden' }) +
      moral('q-moral', 'PCA learns how features move together; anomalies break that pattern'),
    steps: [
      { line: 2, say: 'Training data: 14 normal minutes. When traffic goes up, CPU goes up with it.', run: function (a) {
        a.show(ids(range(QX.length), 'q-p'));
      }, wait: 2400 },
      { line: [3, 4], say: 'First centre the data on its mean <b>μ = (' + fix(pca.mu[0], 2) + ', ' + fix(pca.mu[1], 2) + ')</b>.', run: function (a) {
        a.show([P('q-mu'), P('q-mul'), P('q-panel')]);
      }, wait: 2400 },
      { line: [5, 6, 7], say: 'SVD finds the direction of largest spread, <b>PC1</b>. It holds <b>' + fix(pca.evr * 100, 1) + '%</b> of the variance, so one number per point is almost enough.', run: function (a) {
        a.draw(P('q-pc1')); a.show(P('q-pcl'));
        a.later(500, function () { a.draw(P('q-pc2')); a.set(P('q-evr'), fix(pca.evr * 100, 1) + '%'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12], say: 'Reconstruct a point from PC1 alone: drop it onto the line. The squared gap is the <b>reconstruction error</b> — for P only ' + fix(pca.E[QP], 3) + '.', run: function (a) {
        a.show(P('q-ptag')); a.add(P('q-p' + QP), 'glow');
        a.draw(P('q-e' + QP)); a.set(P('q-ep'), fix(pca.E[QP], 3));
      }, wait: 3000 },
      { line: [14, 15], say: 'Every training point sits close to the line. The 99th percentile of their errors, <b>' + fix(pca.thr, 3) + '</b>, becomes the threshold.', run: function (a) {
        a.rm(P('q-p' + QP), 'glow');
        a.draw(ids(range(QX.length), 'q-e')); a.set(P('q-thr'), fix(pca.thr, 3));
      }, wait: 2900 },
      { line: 17, say: 'New minute <b>Q</b>: 400 req/s at 68% CPU. Each value is inside its normal range (z ' + fix(QZQ[0], 2) + ' and ' + fix(QZQ[1], 2) + '), so per-feature checks pass.', run: function (a) {
        a.show(P('q-q')); on(a, [P('q-rx'), P('q-ry')]); a.draw([P('q-gx'), P('q-gy')]);
        a.set(P('q-zq'), fix(QZQ[0], 2) + ', ' + fix(QZQ[1], 2));
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'But Q is off the line: CPU is too high for that traffic. Error = <b>' + fix(QEQ, 2) + '</b>, far above ' + fix(pca.thr, 3) + ' → <b>anomaly</b>.', run: function (a) {
        off(a, [P('q-rx'), P('q-ry')]); a.rm([P('q-gx'), P('q-gy')], 'drawn');
        a.draw(P('q-eq')); a.show(P('q-qp'));
        a.later(500, function () {
          tone(a, P('q-q'), 'red'); a.add(P('q-q'), 'glow'); a.show(P('q-qv'));
          a.set(P('q-eqv'), fix(QEQ, 4)); tone(a, P('q-panel'), 'red');
        });
      }, wait: 3200 },
      { line: [17, 18, 19, 21], say: 'Minute <b>R</b> is extreme on both features (z = ' + fix(QZR[0], 2) + '), but it lies on the line: error ' + fix(QER, 4) + ' → normal. PCA checks the pattern, not the size.', run: function (a) {
        a.rm(P('q-q'), 'glow'); tone(a, P('q-panel'), 'blue');
        a.show(P('q-r')); a.draw(P('q-er'));
        a.later(500, function () {
          tone(a, P('q-r'), 'green'); a.show(P('q-rv'));
          a.set(P('q-zr'), fix(QZR[0], 2) + ', ' + fix(QZR[1], 2)); a.set(P('q-erv'), fix(QER, 4));
        });
      }, wait: 3400 },
      { line: [9, 12], say: 'PCA is a linear autoencoder: cheap, explainable, and a good first model for correlated metrics.', run: function (a) {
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
    a.set(P('c-dec'), ok ? 'split' : 'stop');
    tone(a, P('c-dec'), ok ? 'green' : 'red'); a.add(P('c-dec'), 'dan-m-tag');
  };
  S.push({
    level: 'mid', id: 'change-points', title: 'Change Points: Binary Segmentation', pillar: 'Time series', file: 'change_points.py',
    tag: 'Look back over a finished series and find <b>where</b> and <b>how many</b> times its level changed — split where the error drops most.',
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
      I(P('c-yl'), 56, 46, 'API latency (ms), one value per day', { cls: 'label' }) +
      [20, 25].map(function (v) { return I(P('c-yt' + v), 14, cy(v) - 7, String(v), { w: 36, cls: 'an-tick an-right' }); }).join('') +
      [0, 8, 16, 23].map(function (t) { return I(P('c-xt' + t), cx(t) - 16, cy(18) + 4, String(t), { w: 32, cls: 'an-tick' }); }).join('') +
      CY.map(function (v, t) { return dot('c-p' + t, cx(t), cy(v), 9, 'blue hidden'); }).join('') +
      I(P('c-kl'), 56, 246, 'total squared error if we split at τ', { cls: 'label hidden' }) +
      I(P('c-cur'), cx(CB0.t - 0.5) - 1, 88, '', { w: 2, h: 284, cls: 'dan-m-vline amber dan-m-dash hidden' }) +
      I(P('c-curl'), cx(CB0.t - 0.5) - 26, 64, 'τ = ' + CB0.t, { w: 52, cls: 'an-zchip amber hidden' }) +
      I(P('c-min1'), cx(CB0.t - 0.5) + 8, cc(CB0.c) - 8, 'min ' + fix(CB0.c, 1), { w: 78, cls: 'an-lab an-left hidden' }) +
      I(P('c-min2'), cx(CB1.t - 0.5) + 8, cc(CB0.c - CB1.gain) - 22, 'min ' + fix(CB0.c - CB1.gain, 1), { w: 78, cls: 'an-lab an-left hidden' }) +
      [0, 1, 2].map(function (k) {
        return I(P('c-ml' + k), cx(CSEGS[k] + (CSEGS[k + 1] - CSEGS[k]) / 2) - 30, cy(CMEANS[k]) + (k === 1 ? -38 : k === 0 ? 22 : 20), fix(CMEANS[k], 1), { w: 60, cls: 'an-zchip purple hidden' });
      }).join('') +
      I(P('c-m0l'), cx(CN / 2) - 50, cy(cMean(0, CN)) + 12, 'one mean: ' + fix(cMean(0, CN), 1), { w: 112, cls: 'an-zchip purple hidden' }) +
      I(P('c-panel'), 506, 46, '<div class="hd">binary segmentation</div>' +
        fld('segment', 'c-seg', '—') + fld('cost, no split', 'c-c0', '—') + fld('best split τ', 'c-tau', '—') +
        fld('gain', 'c-gain', '—') + fld('penalty', 'c-pen', String(CPEN)) + fld('decision', 'c-dec', '—'), { w: 272, cls: 'card blue hidden' }) +
      I(P('c-pens'), 506, 298, '<div class="hd">penalty → change points</div>' +
        '<div class="dan-m-pens">' + CPENS.map(function (p, k) {
          return '<span id="' + P('c-pn' + k) + '"><b>' + p + '</b><i>' + CPCOUNT[k] + '</i></span>';
        }).join('') + '</div>', { w: 272, cls: 'card purple hidden' }) +
      moral('c-moral', 'Split where the error drops most; a penalty decides when to stop'),
    steps: [
      { line: 1, say: '24 days of API latency, looked at <b>after the fact</b>. A deploy and a later fix may have moved the level. Where?', run: function (a) {
        a.show(ids(range(CN), 'c-p')); a.draw(P('c-line'));
      }, wait: 2600 },
      { line: [3, 4], say: 'With no change, one mean (<b>' + fix(cMean(0, CN), 1) + '</b>) must explain every day. Its squared error, the <b>cost</b>, is <b>' + fix(cCost(0, CN), 1) + '</b>.', run: function (a) {
        on(a, P('c-m0')); a.show([P('c-m0l'), P('c-panel')]);
        a.set(P('c-seg'), '[0, ' + CN + ')'); a.set(P('c-c0'), fix(cCost(0, CN), 1));
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'Try every split point τ: fit one mean on each side and add the two costs. The curve shows the total for each τ.', run: function (a) {
        a.show([P('c-kl'), P('c-cur'), P('c-curl')]);
        a.draw(P('c-k1'));
        [3, 6, 12, 18, 21, CB0.t].forEach(function (t, j) { a.later(j * 300, function () { cCursor(a, t); }); });
      }, wait: 3200 },
      { line: [10, 11, 12, 17, 18], say: 'Lowest at <b>τ = ' + CB0.t + '</b>: cost ' + fix(CB0.c, 1) + '. Gain = ' + fix(cCost(0, CN), 1) + ' − ' + fix(CB0.c, 1) + ' = <b>' + fix(CB0.gain, 1) + '</b> > penalty 10 → split.', run: function (a) {
        cCursor(a, CB0.t); a.show(P('c-min1'));
        off(a, P('c-m0')); a.hide(P('c-m0l')); on(a, P('c-m1'));
        cPanel(a, [0, CN], CB0, true);
      }, wait: 3200 },
      { line: [20, 21], say: 'Recurse into each side. On [8, 24) the best split is <b>τ = ' + CB1.t + '</b> with gain <b>' + fix(CB1.gain, 1) + '</b> > 10 → split again.', run: function (a) {
        a.add(P('c-k1'), 'dan-m-faint'); a.hide(P('c-min1'));
        a.draw(P('c-k2')); a.show(P('c-min2')); cCursor(a, CB1.t);
        off(a, P('c-m1')); on(a, P('c-m2'));
        a.set(P('c-c0'), fix(cCost(CB0.t, CN), 1)); cPanel(a, [CB0.t, CN], CB1, true);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19], say: 'The three pieces left give gains of only ' + CREST.map(function (r) { return fix(r.gain, 2); }).join(', ') + ' — noise, below the penalty → <b>stop</b>.', run: function (a) {
        a.hide([P('c-cur'), P('c-curl'), P('c-min2')]);
        a.set(P('c-c0'), fix(cCost(CB1.t, CN), 1)); cPanel(a, [CB1.t, CN], CREST[2], false);
      }, wait: 3000 },
      { line: [23, 24, 25], say: 'Result: change points <b>[8, 16]</b>. Means ' + CMEANS.map(function (m) { return fix(m, 1); }).join(' → ') + ' ms: the deploy added ' + fix(CMEANS[1] - CMEANS[0], 1) + ' ms; the fix won back ' + fix(CMEANS[1] - CMEANS[2], 1) + '.', run: function (a) {
        a.show(ids([0, 1, 2], 'c-ml'));
        range(CN).forEach(function (t) { tone(a, P('c-p' + t), t < CPS[0] ? 'blue' : t < CPS[1] ? 'red' : 'green'); });
      }, wait: 3400 },
      { line: [18, 23], say: 'The <b>penalty</b> is the knob: 0.2 cuts the noise into ' + CPCOUNT[0] + ' “changes”, 10 finds 2, 70 finds 1, 150 finds none.', run: function (a) {
        a.show(P('c-pens')); a.add(P('c-pn1'), 'dan-m-on');
      }, wait: 3200 },
      { line: [14, 23], say: 'CUSUM raises an alarm <b>online</b>; binary segmentation works <b>offline</b> and returns every change at once.', run: function (a) {
        a.show(P('c-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewma-rolling': {
      facts: [
        ['EWMA update', '<code>m ← m + α·(x − m)</code>, the same as <code>α·x + (1 − α)·m</code>; the variance uses the same weights'],
        ['Memory', 'Rolling window: w values · EWMA: 2 numbers, whatever the history length'],
        ['Half-life', '<code>h = ln 0.5 / ln(1 − α)</code>: α = 0.3 → 1.94 steps · α = 0.05 → 13.5 steps'],
        ['Rough match', 'An EWMA with α ≈ 2 / (w + 1) has about the same centre of mass as a w-point window']
      ],
      pitfalls: [
        'Learning from the anomaly: an ungated baseline absorbs a spike and then misses the next one. Skip or clip alerting readings.',
        'Warm-up: the first few EWMA values rest on very little data; do not alert until the baseline has seen enough readings.',
        'A gated baseline can lock out a real, lasting change — add a rule that re-learns after N alerts in a row.',
        'Rolling windows drop old values all at once, so the band can jump when a spike leaves it.'
      ],
      uses: [
        'Streaming metrics on devices or edge services where memory is tight',
        'Adaptive thresholds in monitoring tools (latency, error rate, queue depth)',
        'Control charts (EWMA charts) in manufacturing quality control'
      ],
      interview: [
        { q: 'How do you pick α?', a: 'From the half-life you want: how many steps until an old reading counts half as much. Small α = smooth and slow, large α = fast but noisy. Tune it on past data with known incidents.' },
        { q: 'Why gate the update on alerts?', a: 'If the alerting value enters the mean and variance, the band widens and shifts toward the anomaly, so the next anomaly looks normal. Skipping or clipping keeps the baseline clean.' },
        { q: 'When is a rolling window better than an EWMA?', a: 'When you need an exact statistic over a fixed span (a true 1-hour median or percentile), or must explain the window simply. EWMA wins on memory and smoothness.' }
      ]
    },
    'alert-thresholds': {
      facts: [
        ['Precision', 'TP / (TP + FP): of the alerts raised, how many were real'],
        ['Recall', 'TP / (TP + FN): of the real incidents, how many were caught'],
        ['F1', '2PR / (P + R): one number, but it weighs a miss and a false alarm the same'],
        ['Cost view', 'Pick the threshold with the lowest <code>c_miss·FN + c_false·FP</code> on labelled history']
      ],
      pitfalls: [
        'Judging by accuracy: with 4 incidents in 20 windows, never alerting is already 80% “accurate”.',
        'Tuning the threshold on the same few incidents you report results on — keep a separate check period.',
        'Ignoring volume: a 5% false-alarm rate over 288 windows a day is 14 pages a day per metric.',
        'ROC curves look good on rare events; precision–recall curves show the false-alarm pain better.'
      ],
      uses: [
        'Choosing the paging threshold for an on-call alert',
        'Setting the review queue size in fraud screening',
        'Comparing two detectors fairly: by their PR curves, not by one threshold each'
      ],
      interview: [
        { q: 'Why prefer a PR curve to a ROC curve for anomaly detection?', a: 'Anomalies are rare. ROC uses the false-positive rate, which stays tiny even with many false alarms because normals are so many. Precision drops visibly, so the PR curve shows the real trade-off.' },
        { q: 'You have no labels at all. How do you set a threshold?', a: 'Use a percentile of scores on data believed normal, which fixes the expected false-alarm rate, and an alert budget (for example at most 3 pages a day). Then collect feedback to build labels.' },
        { q: 'What is alert fatigue?', a: 'When most alerts are false, people start ignoring them, so real incidents get missed. Low precision has a human cost, not only a numeric one.' }
      ]
    },
    'pca-reconstruction': {
      facts: [
        ['Score', 'Squared distance from a point to the k-dimensional PCA subspace (also called SPE or Q-statistic)'],
        ['Fit', 'Centre (and usually scale) the features, then SVD; keep k components that explain most of the variance'],
        ['Cost', 'Fit O(n·d²) · score O(d·k) per point'],
        ['Relation', 'PCA is the best linear autoencoder: same idea as the autoencoder lesson, without the non-linear layers']
      ],
      pitfalls: [
        'Not scaling features: a feature measured in thousands dominates PC1 and the rest are ignored.',
        'Too many components: with k = d every point is rebuilt perfectly and the error is always zero.',
        'Reconstruction error misses extremes that follow the pattern (point R) — pair it with a distance along the components (Hotelling’s T²).',
        'Training on data that already contains anomalies pulls the components toward them.'
      ],
      uses: [
        'Monitoring groups of correlated server metrics',
        'Process monitoring in factories (SPE and T² charts)',
        'Detecting broken sensors that disagree with their neighbours'
      ],
      interview: [
        { q: 'How do you choose k?', a: 'Keep enough components to explain most of the variance (often 90–99%) or pick k where the explained-variance curve flattens, then check the false-alarm rate on normal data.' },
        { q: 'Why did R get a low error even though it is extreme?', a: 'R lies on the PC1 line, so projecting it loses almost nothing. The error measures distance from the pattern, not distance from the mean; use T² or range checks for that.' },
        { q: 'Why centre the data first?', a: 'PCA directions describe spread around the mean. Without centring, PC1 points toward the mean itself and the errors become meaningless.' }
      ]
    },
    'change-points': {
      facts: [
        ['Cost', 'Sum of squared errors around each segment’s mean (detects mean shifts); other costs detect variance or slope changes'],
        ['Binary segmentation', 'Best single split, then recurse on both sides; about O(n log n) cost evaluations'],
        ['Penalty', 'Split only if the gain beats the penalty; BIC-style choice is about 2·σ²·ln n'],
        ['Exact methods', 'PELT and dynamic programming find the best set of splits, not only a greedy one']
      ],
      pitfalls: [
        'A penalty that is too small turns noise into many “changes”; too big and real changes are missed.',
        'Greedy binary segmentation can miss two close changes that cancel out over a large segment.',
        'Outliers look like very short segments; a minimum segment length (m) and robust costs help.',
        'It needs the whole series, so it explains the past — use CUSUM or a gated EWMA to alert live.'
      ],
      uses: [
        'Finding which deploy changed latency or error rate',
        'Splitting sensor or sales history into regimes before modelling',
        'Checking whether a pricing or UI change moved a metric, and when'
      ],
      interview: [
        { q: 'How is this different from CUSUM?', a: 'CUSUM is online: it reads one value at a time and raises an alarm soon after a shift, assuming a known in-control mean. Binary segmentation is offline: it looks at the full series and returns every change point and segment mean.' },
        { q: 'What does the penalty control?', a: 'The trade-off between fit and number of segments. Each split must reduce the total cost by more than the penalty, so a bigger penalty means fewer change points.' },
        { q: 'Why is binary segmentation called greedy?', a: 'It fixes the best first split and never revisits it. Methods like PELT search all segmentations and can find a better set when changes interact.' }
      ]
    }
  });
})();
