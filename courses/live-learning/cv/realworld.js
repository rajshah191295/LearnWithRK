/* Computer Vision track — real-world lessons (level 'pro'): defect inspection, shelf counting,
 * privacy blurring, edge deployment. Stage is 800 x 450 px. Step `line` numbers are 0-indexed
 * lines of `code`. Every number on stage is computed from the fixed data below (with checks that
 * throw if it drifts), and every step sets its end state explicitly, so fast-forward (a.instant)
 * lands on the same picture as live playback. CSS lives in realworld.css (dcv-p-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var P = 'dcv-p-';
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var money = function (v) { return '$' + v.toLocaleString('en-US'); };
  var f2 = function (v) { return v.toFixed(2); };

  var S = [];

  /* ======================= 1. Defect inspection: choosing the threshold by cost ======================= */
  var DI = P + 'di-';
  var DI_GOOD = [610, 180, 80, 50, 30, 18, 8, 3, 1, 0];
  var DI_BAD = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3];
  var DI_MISS = 500, DI_ALARM = 5, DI_CAP = 150;
  var DI_T = [1, 2, 3, 5, 7];                       /* thresholds as bin index: t = k / 10 */
  var diAt = function (k) {
    var caught = sum(DI_BAD.slice(k)), missed = sum(DI_BAD.slice(0, k)), alarms = sum(DI_GOOD.slice(k));
    return { k: k, caught: caught, missed: missed, alarms: alarms, flagged: caught + alarms, cost: missed * DI_MISS + alarms * DI_ALARM };
  };
  var DI_ROWS = DI_T.map(diAt);
  var DI_BEST = DI_ROWS.reduce(function (b, r) { return r.cost < b.cost ? r : b; });
  var DI_FITS = DI_ROWS.filter(function (r) { return r.flagged <= DI_CAP; });
  var DI_PICK = DI_FITS.reduce(function (b, r) { return r.cost < b.cost ? r : b; });
  var DI_BASE = diAt(5);
  if (sum(DI_GOOD) !== 980 || sum(DI_BAD) !== 20 || DI_BASE.caught !== 14 || DI_BASE.missed !== 6 || DI_BASE.alarms !== 30 ||
      DI_BASE.cost !== 3150 || DI_BEST.k !== 2 || DI_BEST.cost !== 1450 || DI_BEST.flagged !== 209 ||
      DI_PICK.k !== 3 || DI_PICK.cost !== 1550 || DI_PICK.flagged !== 128) throw new Error('cv-defect-inspection: data');
  var DI_SAVE = DI_BASE.cost - DI_PICK.cost;        /* 1,600 */

  var DX = 40, DBW = 40, DGB = 196, DGH = 100, DBB = 330, DBH = 26;
  var diGH = function (n) { return Math.round(DGH * Math.sqrt(n) / Math.sqrt(DI_GOOD[0])); };
  var diBar = function (id, k, n, base, h, cls) {
    return I(id, DX + k * DBW + 5, base - h, '', { w: DBW - 10, h: Math.max(h, 2), cls: P + 'bar ' + cls + ' hidden' }) +
      I(id + 'n', DX + k * DBW, base - h - 17, String(n), { w: DBW, cls: P + 'bn hidden' });
  };
  var DI_G = ids(DI + 'g', 10), DI_B = ids(DI + 'b', 10);
  var DI_GN = DI_G.map(function (x) { return x + 'n'; }), DI_BN = DI_B.map(function (x) { return x + 'n'; });
  /* colour every bar for threshold bin k (k < 0: no threshold yet) */
  var diColour = function (a, k) {
    range(10).forEach(function (j) {
      tone(a, DI + 'g' + j, k < 0 || j < k ? 'gray' : 'amber');
      tone(a, DI + 'b' + j, k < 0 ? 'purple' : j < k ? 'red' : 'green');
    });
  };
  var diLine = function (a, k) {
    a.show(DI + 'ln');
    a.move(DI + 'ln', DX + k * DBW - 1, 50);
    a.text(DI + 'lt', 't = ' + (k / 10).toFixed(1));
    diColour(a, k);
  };
  var diCounts = function (a, k) {
    var r = diAt(k);
    a.text(DI + 'ch', 'at t = ' + (k / 10).toFixed(1));
    a.text(DI + 'c0', String(r.caught)); a.text(DI + 'c1', String(r.missed));
    a.text(DI + 'c2', String(r.alarms)); a.text(DI + 'c3', money(r.cost));
  };
  var DI_TR = ids(DI + 'r', DI_T.length);
  var diRow = function (r, i) {
    return '<div class="' + P + 'trow" id="' + DI + 'r' + i + '"><span>' + (r.k / 10).toFixed(1) + '</span><span>' + r.missed + '</span>' +
      '<span>' + r.alarms + '</span><span>' + r.flagged + '</span><b>' + money(r.cost) + '</b></div>';
  };

  S.push({
    level: 'pro', id: 'cv-defect-inspection', title: 'Defect Inspection: Pick the Threshold', pillar: 'Case study', file: 'inspect.py',
    tag: 'A factory camera flags scratched parts. Choose the score threshold by the <b>cost of each mistake</b> and the inspectors’ capacity, not by habit.',
    code: [
      'GOOD = [610, 180, 80, 50, 30,',
      '        18, 8, 3, 1, 0]    # 980 good',
      'DEFECT = [0, 1, 1, 2, 2,',
      '          2, 3, 3, 3, 3]   # 20 scratched',
      'MISS, ALARM = 500, 5   # $ per part',
      'CAPACITY = 150   # re-checks / 1,000',
      '',
      'def at(t):',
      '    k = round(t * 10)  # first flagged bin',
      '    caught = sum(DEFECT[k:])',
      '    missed = sum(DEFECT[:k])',
      '    alarms = sum(GOOD[k:])',
      '    cost = missed * MISS + alarms * ALARM',
      '    flagged = caught + alarms',
      '    return missed, alarms, flagged, cost',
      '',
      'print(at(0.5))   # (6, 30, 44, 3150)',
      'T = (0.1, 0.2, 0.3, 0.5, 0.7)',
      'rows = [(t, *at(t)) for t in T]',
      'by_cost = lambda r: r[4]',
      'best = min(rows, key=by_cost)   # 0.2',
      'fits = [r for r in rows',
      '        if r[3] <= CAPACITY]',
      'pick = min(fits, key=by_cost)   # 0.3',
      'print(pick)  # (0.3, 2, 110, 128, 1550)'
    ].join('\n'),
    html: svg() +
      I(DI + 'gl', DX, 26, 'good parts · 980 <small>(bar height ∝ √count)</small>', { w: 400, cls: 'label ' + P + 'rl hidden' }) +
      I(DI + 'bl', DX, 216, 'scratched parts · 20', { w: 400, cls: 'label ' + P + 'rl hidden' }) +
      DI_GOOD.map(function (n, k) { return diBar(DI + 'g' + k, k, n, DGB, diGH(n), 'gray'); }).join('') +
      DI_BAD.map(function (n, k) { return diBar(DI + 'b' + k, k, n, DBB, n * DBH, 'purple'); }).join('') +
      I(DI + 'ax1', DX, DGB, '', { w: 400, h: 0, cls: P + 'axis' }) +
      I(DI + 'ax2', DX, DBB, '', { w: 400, h: 0, cls: P + 'axis' }) +
      range(11).map(function (k) { return I(DI + 'tk' + k, DX + k * DBW - 15, DBB + 5, (k / 10).toFixed(1), { w: 30, cls: P + 'tick' }); }).join('') +
      I(DI + 'axl', DX, DBB + 22, 'model score: how likely the part is scratched', { w: 400, cls: 'label ' + P + 'center' }) +
      I(DI + 'ln', DX + 5 * DBW - 1, 50, '<span id="' + DI + 'lt">t = 0.5</span>', { w: 0, h: 285, cls: P + 'thr hidden' }) +
      I(DI + 'cnt', 476, 40, '<div class="hd" id="' + DI + 'ch">at t = 0.5</div>' +
        '<div class="field green"><i>scratches caught</i><b id="' + DI + 'c0">–</b></div>' +
        '<div class="field red"><i>scratches missed</i><b id="' + DI + 'c1">–</b></div>' +
        '<div class="field amber"><i>false alarms</i><b id="' + DI + 'c2">–</b></div>' +
        '<div class="field"><i>cost per 1,000 parts</i><b id="' + DI + 'c3">–</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I(DI + 'rule', 476, 232, '<div class="hd">cost of one mistake</div>' +
        '<div class="field"><i>missed scratch (customer return)</i><b>' + money(DI_MISS) + '</b></div>' +
        '<div class="field"><i>false alarm (1 min re-check)</i><b>' + money(DI_ALARM) + '</b></div>', { w: 300, cls: 'card amber hidden' }) +
      I(DI + 'tbl', 476, 40, '<div class="hd">sweep the threshold</div>' +
        '<div class="' + P + 'trow ' + P + 'thead"><span>t</span><span>missed</span><span>alarms</span><span>flagged</span><b>cost</b></div>' +
        DI_ROWS.map(diRow).join(''), { w: 300, cls: 'card gray hidden' }) +
      I(DI + 'cap', 476, 270, '<div class="hd">inspector capacity</div>' +
        '<div class="field"><i>re-checks per 1,000 parts</i><b>≤ ' + DI_CAP + '</b></div>', { w: 300, cls: 'card purple hidden' }) +
      I(DI + 'dec', 476, 270, '<div class="hd">decision: t = ' + (DI_PICK.k / 10).toFixed(1) + '</div>' +
        '<div class="field"><i>cost</i><b>' + money(DI_PICK.cost) + ' (was ' + money(DI_BASE.cost) + ')</b></div>' +
        '<div class="field"><i>saved per 1,000 parts</i><b>' + money(DI_SAVE) + '</b></div>', { w: 300, cls: 'card green hidden' }) +
      moral(DI + 'moral', 398, 'Set the threshold from the cost of each mistake, within your team’s capacity'),
    steps: [
      { line: [0, 1], say: 'Kestrel Metalworks photographs every bracket. A model scores each part from 0 to 1. On 1,000 checked parts, <b>980 are good</b> and most score low.', run: function (a) {
        a.show(DI + 'gl'); a.show(DI + 'ax1');
        range(10).forEach(function (k) { a.later(k * 90, function () { a.show([DI_G[k], DI_GN[k]]); }); });
        diColour(a, -1);
      }, wait: 2800 },
      { line: [2, 3], say: 'Only <b>20 parts are scratched</b> (2%). Most score high, but a few faint scratches score in the middle, among good parts.', run: function (a) {
        a.show(DI + 'bl');
        range(10).forEach(function (k) { a.later(k * 90, function () { a.show([DI_B[k], DI_BN[k]]); }); });
        diColour(a, -1);
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 11], say: 'The team shipped with the default <b>t = 0.5</b>: everything right of the line is flagged. It catches ' + DI_BASE.caught + ' scratches, misses ' + DI_BASE.missed + ', and raises ' + DI_BASE.alarms + ' false alarms.', run: function (a) {
        diLine(a, 5);
        a.show(DI + 'cnt'); diCounts(a, 5);
        a.flash(DI + 'ln');
      }, wait: 3200 },
      { line: [4, 12, 16], say: 'Mistakes do not cost the same. A missed scratch costs <b>$500</b>; a false alarm costs <b>$5</b> of inspector time. Total: 6 × $500 + 30 × $5 = <b>' + money(DI_BASE.cost) + '</b>.', run: function (a) {
        diLine(a, 5); diCounts(a, 5);
        a.show(DI + 'rule');
        a.flash(DI + 'c3', 'changed');
      }, wait: 3400 },
      { line: [17, 18], say: 'Now sweep the threshold. Lower t catches more scratches but flags more good parts; higher t does the opposite.', run: function (a) {
        a.hide([DI + 'cnt', DI + 'rule']);
        a.show(DI + 'tbl');
        a.rm(DI_TR, 'glow ' + P + 'cut'); tone(a, DI_TR, null);
        DI_T.forEach(function (k, i) { a.later(i * 380, function () { a.rm(DI_TR, 'glow'); diLine(a, k); a.add(DI_TR[i], 'glow'); }); });
        a.later(DI_T.length * 380, function () { a.rm(DI_TR, 'glow'); });
      }, wait: 3400 },
      { line: [19, 20], say: 'The cheapest setting is <b>t = 0.2</b>: only 1 miss, ' + money(DI_BEST.cost) + ' in total. But it flags <b>' + DI_BEST.flagged + '</b> parts per 1,000 for a re-check.', run: function (a) {
        a.hide([DI + 'cnt', DI + 'rule']); a.show(DI + 'tbl');
        a.rm(DI_TR, 'glow ' + P + 'cut');
        diLine(a, DI_BEST.k);
        tone(a, DI_TR, null); tone(a, DI_TR[DI_T.indexOf(DI_BEST.k)], 'amber');
        a.add(DI_TR[DI_T.indexOf(DI_BEST.k)], 'glow');
      }, wait: 3200 },
      { line: [5, 21, 22], say: 'The two inspectors can re-check at most <b>150 parts per 1,000</b>. Settings 0.1 and 0.2 would overload them, so they are out.', run: function (a) {
        a.rm(DI_TR, 'glow');
        a.show(DI + 'cap'); a.hide(DI + 'dec');
        DI_ROWS.forEach(function (r, i) { if (r.flagged > DI_CAP) { a.add(DI_TR[i], P + 'cut'); tone(a, DI_TR[i], 'red'); } });
        diLine(a, DI_BEST.k);
      }, wait: 3200 },
      { line: [23, 24], say: 'Best within capacity: <b>t = 0.3</b>. It costs ' + money(DI_PICK.cost) + ' instead of ' + money(DI_BASE.cost) + ', saving <b>' + money(DI_SAVE) + '</b> per 1,000 parts, with ' + DI_PICK.flagged + ' re-checks.', run: function (a) {
        a.hide(DI + 'cap'); a.show(DI + 'dec');
        var i = DI_T.indexOf(DI_PICK.k);
        a.rm(DI_TR, 'glow');
        DI_ROWS.forEach(function (r, j) { if (r.flagged > DI_CAP) { a.add(DI_TR[j], P + 'cut'); tone(a, DI_TR[j], 'red'); } else tone(a, DI_TR[j], null); });
        tone(a, DI_TR[i], 'green'); a.add(DI_TR[i], 'glow');
        diLine(a, DI_PICK.k);
      }, wait: 3600 },
      { line: [23, 24], say: 'The model did not change at all. Only the decision rule did, and it halved the cost.', run: function (a) {
        a.show(DI + 'moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Shelf counting: tuning NMS for packed objects ======================= */
  var SC = P + 'sc-';
  var SX = 24, SY = 58;
  var SC_N = 8, SC_DUP = [1, 4, 6];
  var SC_BOX = range(SC_N).map(function (k) { return [28 + 40 * k, 50, 88 + 40 * k, 170]; })
    .concat(SC_DUP.map(function (k) { return [34 + 40 * k, 56, 94 + 40 * k, 176]; }));
  var SC_SCORE = [0.91, 0.88, 0.93, 0.86, 0.90, 0.84, 0.89, 0.92, 0.62, 0.58, 0.55];
  var scArea = function (r) { return (r[2] - r[0]) * (r[3] - r[1]); };
  var scIoU = function (p, q) {
    var ix = Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])), iy = Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
    return ix * iy / (scArea(p) + scArea(q) - ix * iy);
  };
  var scNms = function (thr) {
    var order = range(SC_BOX.length).sort(function (x, y) { return SC_SCORE[y] - SC_SCORE[x]; }), kept = [];
    order.forEach(function (i) { if (!kept.some(function (j) { return scIoU(SC_BOX[i], SC_BOX[j]) > thr; })) kept.push(i); });
    return kept;
  };
  var SC_THR = [0.15, 0.5, 0.9];
  var SC_KEEP = SC_THR.map(scNms);
  var SC_IOU_NB = scIoU(SC_BOX[0], SC_BOX[1]), SC_IOU_DUP = scIoU(SC_BOX[1], SC_BOX[8]);
  var SC_RESTOCK = 5;
  /* offline check: true count and counts at each NMS IoU threshold; shelf A is the one on stage */
  var SC_SHELF = [
    { n: 'A', t: SC_N, c: SC_KEEP.map(function (k) { return k.length; }) },
    { n: 'B', t: 6, c: [3, 6, 7] },
    { n: 'C', t: 12, c: [6, 11, 14] },
    { n: 'D', t: 3, c: [2, 3, 5] },
    { n: 'E', t: 9, c: [5, 9, 10] }
  ];
  var SC_MAE = SC_THR.map(function (t, j) { return sum(SC_SHELF.map(function (s) { return Math.abs(s.c[j] - s.t); })) / SC_SHELF.length; });
  var scAlert = function (n) { return n < SC_RESTOCK; };
  var SC_WRONG = SC_THR.map(function (t, j) { return SC_SHELF.filter(function (s) { return scAlert(s.c[j]) !== scAlert(s.t); }).length; });
  if (f2(SC_IOU_NB) !== '0.20' || f2(SC_IOU_DUP) !== '0.75' || SC_KEEP[0].length !== 4 || SC_KEEP[1].length !== 8 || SC_KEEP[2].length !== 11 ||
      SC_MAE.map(function (v) { return v.toFixed(1); }).join() !== '3.6,0.2,1.8' || SC_WRONG.join() !== '2,0,1') throw new Error('cv-shelf-counting: data');

  var SC_ART = (function () {
    var s = '<rect width="400" height="240" fill="#e9e4da"/><rect y="0" width="400" height="20" fill="#cfc6b6"/>' +
      '<rect y="176" width="400" height="16" fill="#8a6a48"/><rect y="192" width="400" height="48" fill="#d8d1c4"/>' +
      '<rect x="146" y="196" width="108" height="26" rx="3" fill="#fff8d6" stroke="#b9a970"/>' +
      '<text x="200" y="213" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5a4a1a">FIZZ COLA</text>';
    range(SC_N).forEach(function (k) {
      var x = 40 + 40 * k;
      s += '<rect x="' + x + '" y="62" width="36" height="112" rx="6" fill="#c8323a"/>' +
        '<rect x="' + x + '" y="62" width="36" height="9" rx="3" fill="#b8bec7"/>' +
        '<rect x="' + x + '" y="100" width="36" height="26" fill="#f3f3f3"/>' +
        '<rect x="' + (x + 5) + '" y="66" width="5" height="104" fill="#ffffff" opacity=".22"/>';
    });
    return s;
  })();
  var SC_B = ids(SC + 'k', SC_BOX.length);
  var scBox = function (b, i) {
    return I(SC + 'k' + i, SX + b[0], SY + b[1], '', { w: b[2] - b[0], h: b[3] - b[1], cls: P + 'box ' + (i < SC_N ? 'blue' : 'amber ' + P + 'dup') + ' hidden' });
  };
  /* show the result of NMS at threshold index j (-1: raw boxes) */
  var scShow = function (a, j) {
    a.show(SC_B);
    a.rm(SC_B, P + 'gone');
    range(SC_BOX.length).forEach(function (i) { tone(a, SC_B[i], i < SC_N ? 'blue' : 'amber'); });
    if (j < 0) return;
    range(SC_BOX.length).forEach(function (i) {
      if (SC_KEEP[j].indexOf(i) < 0) a.add(SC_B[i], P + 'gone');
      else tone(a, SC_B[i], j === 1 ? 'green' : i < SC_N ? 'blue' : 'amber');
    });
  };
  var scCount = function (a, j) {
    var n = j < 0 ? SC_BOX.length : SC_KEEP[j].length;
    a.show(SC + 'cnt');
    a.text(SC + 'cn', j < 0 ? 'raw boxes: ' + n : 'IoU ' + SC_THR[j] + ' → count ' + n);
    a.text(SC + 'ca', j < 0 ? '' : scAlert(n) ? 'restock alert!' : n === SC_N ? '✓ correct' : 'too many');
    tone(a, SC + 'cnt', j < 0 ? 'gray' : n === SC_N ? 'green' : scAlert(n) ? 'red' : 'amber');
  };
  var SC_RES = ids(SC + 'res', 3);
  var scRes = function (a, j) {
    a.show(SC + 'nms');
    a.rm(SC_RES, 'glow');
    a.show(SC_RES[j]); a.add(SC_RES[j], 'glow');
  };
  var scTRow = function (s) {
    return '<div class="' + P + 'srow"><b>' + s.n + '</b><span>' + s.t + '</span>' + s.c.map(function (v, j) {
      return '<span class="' + (v === s.t ? 'green' : scAlert(v) !== scAlert(s.t) ? 'red' : 'amber') + '">' + v + '</span>';
    }).join('') + '</div>';
  };

  S.push({
    level: 'pro', id: 'cv-shelf-counting', title: 'Shelf Counting: Tuning NMS', pillar: 'Case study', file: 'shelf.py',
    tag: 'A store counts cans from shelf photos. Packed objects overlap, so the <b>NMS IoU threshold</b> decides whether the count is right.',
    code: [
      'from torchvision.ops import box_iou, nms',
      'RESTOCK_BELOW = 5',
      '',
      'def count(boxes, scores, thr):',
      '    keep = nms(boxes, scores, thr)',
      '    return len(keep)',
      '',
      'boxes, scores = detector(shelf_a)  # 11',
      'iou = box_iou(boxes, boxes)',
      'print(iou[0, 1], iou[1, 8])  # 0.20 0.75',
      '',
      'for thr in (0.15, 0.9, 0.5):',
      '    n = count(boxes, scores, thr)',
      '    print(thr, n, n < RESTOCK_BELOW)',
      '# 0.15 4 True | 0.9 11 | 0.5 8',
      '',
      'def mae(thr):   # 5 hand-counted shelves',
      '    err = 0',
      '    for img, n in LABELLED:',
      '        pred = count(*detector(img), thr)',
      '        err += abs(pred - n)',
      '    return err / len(LABELLED)',
      '',
      'print([mae(t) for t in (0.15, 0.5, 0.9)])',
      '# [3.6, 0.2, 1.8]'
    ].join('\n'),
    html: svg() +
      I(SC + 'img', SX, SY, '<svg viewBox="0 0 400 240" width="400" height="240">' + SC_ART + '</svg>', { w: 400, h: 240, cls: P + 'photo' }) +
      I(SC + 'cap', SX, SY - 26, 'Mapleway Grocers · aisle 4 · shelf A', { w: 400, cls: 'label ' + P + 'center' }) +
      SC_BOX.map(scBox).join('') +
      I(SC + 'cnt', SX + 60, SY + 252, '<b id="' + SC + 'cn">raw boxes: 11</b><span id="' + SC + 'ca"></span>', { w: 280, cls: P + 'pill gray hidden' }) +
      I(SC + 'ctx', 450, 52, '<div class="hd">the job</div>' +
        '<div class="field"><i>cans on shelf A</i><b>' + SC_N + '</b></div>' +
        '<div class="field"><i>restock alert when count</i><b>&lt; ' + SC_RESTOCK + '</b></div>' +
        '<div class="field"><i>detector output</i><b id="' + SC + 'raw">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I(SC + 'iou', 450, 52, '<div class="hd">how much do boxes overlap?</div>' +
        '<div class="field"><i>two neighbouring cans</i><b>IoU ' + f2(SC_IOU_NB) + '</b></div>' +
        '<div class="field amber"><i>one can, two boxes</i><b>IoU ' + f2(SC_IOU_DUP) + '</b></div>' +
        '<p class="' + P + 'note">NMS deletes a box if its IoU with a better box is above the threshold.</p>', { w: 330, cls: 'card purple hidden' }) +
      I(SC + 'nms', 450, 226, '<div class="hd">NMS IoU threshold → count</div>' +
        [0, 2, 1].map(function (j) {
          var n = SC_KEEP[j].length;
          return '<div class="field ' + (n === SC_N ? 'green' : scAlert(n) ? 'red' : 'amber') + ' hidden" id="' + SC + 'res' + j + '"><i>' + SC_THR[j] +
            (j === 0 ? ' · neighbours deleted' : j === 2 ? ' · duplicates kept' : ' · between 0.20 and 0.75') + '</i><b>' + n + '</b></div>';
        }).join(''), { w: 330, cls: 'card gray hidden' }) +
      I(SC + 'tbl', 450, 52, '<div class="hd">5 hand-counted shelves</div>' +
        '<div class="' + P + 'srow ' + P + 'thead"><b>shelf</b><span>true</span>' + SC_THR.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
        SC_SHELF.map(scTRow).join('') +
        '<div class="' + P + 'srow ' + P + 'tfoot"><b>MAE</b><span></span>' + SC_MAE.map(function (v) { return '<span>' + v.toFixed(1) + '</span>'; }).join('') + '</div>' +
        '<div class="' + P + 'srow ' + P + 'tfoot hidden" id="' + SC + 'wr"><b>wrong alerts</b><span></span>' + SC_WRONG.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral(SC + 'moral', 398, 'Tune NMS on your own scenes: packed objects overlap more than the defaults expect'),
    steps: [
      { line: [1], say: 'Mapleway Grocers counts cans from shelf photos and sends a <b>restock alert</b> when fewer than 5 are left. Shelf A holds 8 cans.', run: function (a) {
        a.show(SC + 'ctx'); a.text(SC + 'raw', '–');
        a.flash(SC + 'img');
      }, wait: 2800 },
      { line: [7], say: 'The detector returns <b>11 boxes</b>: one per can, plus 3 weaker duplicates (orange) that sit on cans already found.', run: function (a) {
        a.show(SC + 'ctx'); a.set(SC + 'raw', '11 boxes');
        a.hide(SC_B);
        SC_B.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
        scCount(a, -1);
      }, wait: 3000 },
      { line: [8, 9], say: 'Cans are packed tightly, so the boxes of <b>neighbours overlap: IoU 0.20</b>. A duplicate overlaps its twin far more: <b>IoU 0.75</b>.', run: function (a) {
        a.hide(SC + 'ctx'); a.show(SC + 'iou');
        scShow(a, -1); scCount(a, -1);
        a.add([SC_B[1], SC_B[8]], 'glow');
      }, wait: 3200 },
      { line: [3, 4, 5, 11, 12, 13], say: 'The team had set NMS IoU to <b>0.15</b> to “remove duplicates harder”. It also deletes real neighbours: count <b>4</b>, and a false restock alert.', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 0); scCount(a, 0); scRes(a, 0);
        a.flash(SC + 'cnt', 'shake');
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: 'Swing the other way to <b>0.9</b>: no neighbour is deleted, but duplicates survive too. Count <b>11</b>.', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 2); scCount(a, 2); scRes(a, 2);
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: 'A threshold <b>between 0.20 and 0.75</b> separates the two cases. At 0.5 every can is kept once: count <b>8</b>.', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 1); scCount(a, 1); scRes(a, 1);
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 21, 23, 24], say: 'One shelf proves little. On 5 hand-counted shelves the mean absolute error is <b>3.6</b>, <b>0.2</b> and <b>1.8</b> cans.', run: function (a) {
        a.hide([SC + 'iou', SC + 'nms', SC + 'wr']); a.show(SC + 'tbl');
        scShow(a, 1); scCount(a, 1);
      }, wait: 3400 },
      { line: [13, 23, 24], say: 'What the store cares about is the alert. 0.15 sends <b>2 wrong alerts</b>; 0.9 <b>misses</b> the restock on shelf D; 0.5 gets all 5 right.', run: function (a) {
        a.show(SC + 'tbl'); a.show(SC + 'wr');
        scShow(a, 1); scCount(a, 1);
        a.flash(SC + 'wr', 'changed');
      }, wait: 3400 },
      { line: [23, 24], say: 'Defaults are tuned on photos of spread-out objects. Measure on your own scenes before you trust a count.', run: function (a) {
        a.show(SC + 'moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Privacy: blur faces and plates before storing ======================= */
  var PB = P + 'pb-';
  var BX = 24, BY = 56;
  /* detections in the 420 x 250 scene: [x1, y1, x2, y2], score, kind (0 face, 1 plate, 2 poster = false positive) */
  var PB_DET = [
    { b: [52, 72, 88, 108], s: 0.97, k: 0 },
    { b: [152, 82, 188, 118], s: 0.95, k: 0 },
    { b: [242, 78, 276, 112], s: 0.93, k: 0 },
    { b: [342, 64, 356, 78], s: 0.31, k: 0 },
    { b: [300, 208, 348, 222], s: 0.88, k: 1 },
    { b: [383, 22, 409, 48], s: 0.24, k: 2 }
  ];
  var PB_LOW = 0.5, PB_THR = 0.2, PB_PAD = 0.2, PB_BLOCK = 4, PB_W = 420, PB_H = 250;
  var pbOn = function (thr) { return PB_DET.map(function (d, i) { return d.s >= thr ? i : -1; }).filter(function (i) { return i >= 0; }); };
  var pbPad = function (b) {
    var dx = PB_PAD * (b[2] - b[0]), dy = PB_PAD * (b[3] - b[1]);
    return [Math.max(0, Math.trunc(b[0] - dx)), Math.max(0, Math.trunc(b[1] - dy)), Math.trunc(b[2] + dx), Math.trunc(b[3] + dy)];
  };
  var PB_PADDED = PB_DET.map(function (d) { return pbPad(d.b); });
  /* audit on 500 labelled faces: faces found and false blurs per 100 images, per threshold */
  var PB_AUD = [{ t: 0.5, f: 480, fp: 2 }, { t: 0.3, f: 491, fp: 5 }, { t: 0.2, f: 497, fp: 9 }, { t: 0.1, f: 499, fp: 31 }];
  var PB_FACES = 500, PB_TARGET = 0.99;
  PB_AUD.forEach(function (r) { r.rec = r.f / PB_FACES; r.ok = r.rec >= PB_TARGET; });
  var PB_PICK = PB_AUD.filter(function (r) { return r.ok; }).reduce(function (b, r) { return r.t > b.t ? r : b; });
  var pct1 = function (v) { return (v * 100).toFixed(1) + '%'; };
  /* an 8 x 8 grey face patch, pixelated with 4 x 4 blocks -> 2 x 2 averages */
  var PB_PX = [
    [60, 60, 60, 60, 60, 60, 60, 60],
    [60, 200, 200, 200, 200, 200, 200, 60],
    [200, 40, 40, 200, 200, 40, 40, 200],
    [200, 200, 200, 200, 200, 200, 200, 200],
    [200, 200, 200, 150, 150, 200, 200, 200],
    [200, 200, 200, 200, 200, 200, 200, 200],
    [200, 200, 90, 90, 90, 90, 200, 200],
    [200, 200, 200, 200, 200, 200, 200, 200]
  ];
  var PB_AVG = [0, 1].map(function (by) {
    return [0, 1].map(function (bx) {
      var s = 0;
      range(PB_BLOCK).forEach(function (y) { range(PB_BLOCK).forEach(function (x) { s += PB_PX[by * PB_BLOCK + y][bx * PB_BLOCK + x]; }); });
      return Math.round(s / (PB_BLOCK * PB_BLOCK));
    });
  });
  var PB_MISSED = PB_FACES - PB_PICK.f;
  if (pbOn(PB_LOW).length !== 4 || pbOn(PB_THR).length !== 6 || PB_PICK.t !== 0.2 || pct1(PB_PICK.rec) !== '99.4%' || PB_MISSED !== 3 ||
      PB_PADDED[1].join() !== '144,74,195,125' || PB_AVG.map(function (r) { return r.join(); }).join('|') !== '136,136|183,183') throw new Error('cv-privacy-blur: data');

  var PB_ART =
    '<rect width="420" height="250" fill="#dfe6ee"/><rect y="150" width="420" height="100" fill="#b7bcc4"/>' +
    '<rect y="146" width="420" height="6" fill="#f2d14b"/>' +
    '<rect x="376" y="14" width="40" height="40" rx="3" fill="#fff3c9" stroke="#c9a640"/>' +
    '<circle cx="396" cy="35" r="11" fill="#f2c24b"/><circle cx="392" cy="32" r="1.8" fill="#333"/><circle cx="400" cy="32" r="1.8" fill="#333"/>' +
    '<path d="M 391 38 Q 396 42 401 38" stroke="#333" stroke-width="1.5" fill="none"/>' +
    /* people: body + head */
    '<rect x="48" y="108" width="44" height="80" rx="14" fill="#3f6fb0"/><circle cx="70" cy="90" r="17" fill="#e7b58c"/><path d="M 53 86 Q 70 66 87 86 Z" fill="#3a2a1e"/>' +
    '<rect x="148" y="118" width="44" height="80" rx="14" fill="#2f8a5f"/><circle cx="170" cy="100" r="17" fill="#c98c62"/><path d="M 153 96 Q 170 76 187 96 Z" fill="#111"/>' +
    '<rect x="238" y="112" width="42" height="80" rx="14" fill="#9a4a8a"/><circle cx="259" cy="95" r="16" fill="#f0c9a2"/><path d="M 243 92 Q 259 72 275 92 Z" fill="#8a5a2a"/>' +
    '<rect x="343" y="78" width="12" height="28" rx="4" fill="#6a6a7a"/><circle cx="349" cy="71" r="6" fill="#d9a77e"/>' +
    /* car + plate */
    '<rect x="250" y="176" width="150" height="44" rx="10" fill="#4a5568"/><circle cx="280" cy="222" r="11" fill="#1d2129"/><circle cx="372" cy="222" r="11" fill="#1d2129"/>' +
    '<rect x="300" y="208" width="48" height="14" rx="2" fill="#fafafa" stroke="#333"/>' +
    '<text x="324" y="219" text-anchor="middle" font-family="monospace" font-size="10" fill="#222">KX 4821</text>';
  var PB_K = ids(PB + 'd', PB_DET.length), PB_KP = ids(PB + 'p', PB_DET.length);
  var pbBox = function (pre, b, i, cls) {
    return I(pre + i, BX + b[0], BY + b[1], '', { w: b[2] - b[0], h: b[3] - b[1], cls: P + 'box ' + cls + ' hidden' });
  };
  /* show detections at threshold thr; mode 0 boxes, 1 padded boxes, 2 pixelated */
  var pbShow = function (a, thr, mode) {
    var onIds = pbOn(thr);
    a.hide(PB_K.concat(PB_KP)); a.rm(PB_KP, P + 'mosaic');
    onIds.forEach(function (i) {
      var t = PB_DET[i].k === 2 ? 'amber' : 'green';
      if (mode === 0) { a.show(PB_K[i]); tone(a, PB_K[i], t); }
      else { a.show(PB_KP[i]); tone(a, PB_KP[i], t); if (mode === 2) a.add(PB_KP[i], P + 'mosaic'); }
    });
    if (onIds.indexOf(3) < 0) a.show(PB + 'miss'); else a.hide(PB + 'miss');
  };
  var pxCell = function (v) { return 'background:rgb(' + v + ',' + v + ',' + v + ')'; };
  var PB_AUD_R = ids(PB + 'a', PB_AUD.length);

  S.push({
    level: 'pro', id: 'cv-privacy-blur', title: 'Privacy: Blur Faces Before Storing', pillar: 'Case study', file: 'anonymise.py',
    tag: 'Hide every face and licence plate <b>before</b> an image is saved. Here a missed face is a leak, so recall comes first.',
    code: [
      'THRESH = 0.2  # a missed face is a leak',
      'PAD = 0.2     # grow boxes 20% per side',
      'BLOCK = 4     # 4 x 4 px mosaic blocks',
      '',
      'def pad(box):',
      '    x1, y1, x2, y2 = box',
      '    dx = PAD * (x2 - x1)',
      '    dy = PAD * (y2 - y1)',
      '    return (max(0, int(x1 - dx)),',
      '            max(0, int(y1 - dy)),',
      '            int(x2 + dx), int(y2 + dy))',
      '',
      'def pixelate(img, x1, y1, x2, y2):',
      '    roi = img[y1:y2, x1:x2]   # a view',
      '    H, W = roi.shape[:2]',
      '    for y in range(0, H, BLOCK):',
      '        for x in range(0, W, BLOCK):',
      '            b = roi[y:y+BLOCK, x:x+BLOCK]',
      '            b[:] = b.mean(axis=(0, 1))',
      '',
      'def anonymise(img):   # on the camera box',
      '    for box, score in detect(img):',
      '        if score >= THRESH:',
      '            pixelate(img, *pad(box))',
      '    return img   # the only copy saved'
    ].join('\n'),
    html: svg() +
      I(PB + 'img', BX, BY, '<svg viewBox="0 0 420 250" width="420" height="250">' + PB_ART + '</svg>', { w: PB_W, h: PB_H, cls: P + 'photo' }) +
      I(PB + 'cap', BX, BY - 26, 'Lanternway Transit · platform 2 camera', { w: PB_W, cls: 'label ' + P + 'center' }) +
      PB_DET.map(function (d, i) { return pbBox(PB + 'd', d.b, i, 'green'); }).join('') +
      PB_PADDED.map(function (b, i) { return pbBox(PB + 'p', b, i, 'green'); }).join('') +
      I(PB + 'miss', BX + 332, BY + 54, '<span>' + f2(PB_DET[3].s) + '</span>', { w: 34, h: 34, cls: P + 'ring hidden' }) +
      I(PB + 'thr', BX, BY + PB_H + 10, '<span class="chip blue" id="' + PB + 'tv">score ≥ 0.5</span> <span class="chip gray" id="' + PB + 'tn">4 of 6 boxes</span>', { w: PB_W, cls: P + 'center hidden' }) +
      I(PB + 'ctx', 470, 52, '<div class="hd">the rule</div>' +
        '<p class="' + P + 'note">Platform photos are kept to measure crowding. No face or plate may ever be stored.</p>' +
        '<div class="field"><i>a missed face</i><b>privacy leak</b></div>' +
        '<div class="field"><i>a false blur</i><b>harmless</b></div>', { w: 310, cls: 'card blue hidden' }) +
      I(PB + 'aud', 470, 52, '<div class="hd">audit: 500 labelled faces</div>' +
        '<div class="' + P + 'arow ' + P + 'thead"><span>score ≥</span><span>found</span><span>recall</span><span>false / 100 img</span></div>' +
        PB_AUD.map(function (r, i) {
          return '<div class="' + P + 'arow" id="' + PB + 'a' + i + '"><span>' + r.t + '</span><span>' + r.f + '</span><b>' + pct1(r.rec) + '</b><span>' + r.fp + '</span></div>';
        }).join('') +
        '<p class="' + P + 'note">target: recall ≥ 99%</p>', { w: 310, cls: 'card gray hidden' }) +
      I(PB + 'padc', 470, 52, '<div class="hd">pad(box) · face 2</div>' +
        '<div class="field"><i>detector box</i><b>' + PB_DET[1].b.join(', ') + '</b></div>' +
        '<div class="field"><i>+ 20% each side</i><b>' + PB_PADDED[1].join(', ') + '</b></div>' +
        '<div class="field"><i>size</i><b>' + (PB_DET[1].b[2] - PB_DET[1].b[0]) + ' → ' + (PB_PADDED[1][2] - PB_PADDED[1][0]) + ' px</b></div>' +
        '<p class="' + P + 'note">Tight boxes leave hair, ears and chin edges visible.</p>', { w: 310, cls: 'card purple hidden' }) +
      I(PB + 'pix', 470, 52, '<div class="hd">pixelate: mean of each 4 × 4 block</div>' +
        '<div class="' + P + 'pxrow">' +
        '<div class="' + P + 'pxg ' + P + 'px8">' + PB_PX.map(function (r) { return r.map(function (v) { return '<i style="' + pxCell(v) + '"></i>'; }).join(''); }).join('') + '</div>' +
        '<span class="' + P + 'arrow">→</span>' +
        '<div class="' + P + 'pxg ' + P + 'px2" id="' + PB + 'px2">' + PB_AVG.map(function (r) { return r.map(function (v) { return '<i style="' + pxCell(v) + '"><b>' + v + '</b></i>'; }).join(''); }).join('') + '</div>' +
        '</div><p class="' + P + 'note">64 numbers become 4. The eyes and mouth are gone for good.</p>', { w: 310, cls: 'card green hidden' }) +
      I(PB + 'flow', 470, 52, '<div class="hd">order matters</div>' +
        '<div class="' + P + 'flow"><span class="chip">camera</span><span class="chip">detect</span><span class="chip">pad</span><span class="chip green">pixelate</span><span class="chip blue">store</span></div>' +
        '<div class="field red"><i>raw frame on disk</i><b>never</b></div>' +
        '<div class="field amber"><i>faces still missed</i><b>' + PB_MISSED + ' in ' + PB_FACES + '</b></div>' +
        '<p class="' + P + 'note">So a person reviews a weekly sample of stored photos.</p>', { w: 310, cls: 'card gray hidden' }) +
      moral(PB + 'moral', 398, 'Anonymise before you store, and tune for recall: a missed face cannot be taken back'),
    steps: [
      { line: [20, 24], say: 'Lanternway Transit keeps platform photos to measure crowding. The rule: <b>no face or plate may ever be stored</b>.', run: function (a) {
        a.show(PB + 'ctx'); a.flash(PB + 'img');
      }, wait: 2800 },
      { line: [21, 22], say: 'With the usual cut-off <b>score ≥ 0.5</b>, the detector finds 3 faces and the plate. The small face far away scores only <b>0.31</b>: missed.', run: function (a) {
        a.show(PB + 'ctx'); a.show(PB + 'thr');
        a.text(PB + 'tv', 'score ≥ ' + PB_LOW); a.text(PB + 'tn', pbOn(PB_LOW).length + ' of 6 boxes');
        pbShow(a, PB_LOW, 0);
        a.flash(PB + 'miss', 'shake');
      }, wait: 3200 },
      { line: [0], say: 'An audit on 500 labelled faces: recall at 0.5 is only 96%. The highest threshold that reaches <b>99%</b> is <b>0.2</b> (497 of 500).', run: function (a) {
        a.hide(PB + 'ctx'); a.show(PB + 'aud');
        pbShow(a, PB_LOW, 0);
        PB_AUD.forEach(function (r, i) { tone(a, PB_AUD_R[i], r.ok ? (r === PB_PICK ? 'green' : 'gray') : 'red'); });
        a.rm(PB_AUD_R, 'glow'); a.add(PB_AUD_R[PB_AUD.indexOf(PB_PICK)], 'glow');
      }, wait: 3400 },
      { line: [0, 22], say: 'At <b>0.2</b> the far face is caught. The smiley on a poster is blurred too: a <b>false blur</b> costs almost nothing here.', run: function (a) {
        a.show(PB + 'aud'); a.show(PB + 'thr');
        a.text(PB + 'tv', 'score ≥ ' + PB_THR); a.text(PB + 'tn', pbOn(PB_THR).length + ' of 6 boxes');
        pbShow(a, PB_THR, 0);
      }, wait: 3200 },
      { line: [1, 4, 5, 6, 7, 8, 9, 10], say: 'Detector boxes are tight. <b>Pad</b> each one by 20% per side so hair, ears and chin are covered too: 36 → 51 px.', run: function (a) {
        a.hide(PB + 'aud'); a.show(PB + 'padc');
        a.text(PB + 'tv', 'score ≥ ' + PB_THR); a.text(PB + 'tn', pbOn(PB_THR).length + ' of 6 boxes');
        pbShow(a, PB_THR, 1);
      }, wait: 3200 },
      { line: [2, 12, 13, 14, 15, 16, 17, 18], say: '<b>Pixelate</b>: replace every 4 × 4 block with its average. An 8 × 8 face becomes 4 values; the detail cannot be recovered.', run: function (a) {
        a.hide(PB + 'padc'); a.show(PB + 'pix');
        pbShow(a, PB_THR, 1);
        a.later(500, function () { a.flash(PB + 'px2'); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'Every padded box in the frame is pixelated: 4 faces, the plate, and the harmless poster.', run: function (a) {
        a.show(PB + 'pix');
        pbShow(a, PB_THR, 2);
      }, wait: 2800 },
      { line: [20, 24], say: 'This runs <b>on the camera box</b>, before anything is written. Still 3 in 500 faces slip through, so a person audits a sample every week.', run: function (a) {
        a.hide(PB + 'pix'); a.show(PB + 'flow');
        pbShow(a, PB_THR, 2);
      }, wait: 3400 },
      { line: [0, 24], say: 'Choose the threshold by which mistake you can live with. Here only recall really matters.', run: function (a) {
        a.show(PB + 'moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Edge deployment: fit the latency budget ======================= */
  var ED = P + 'ed-';
  var ED_PARAMS = 11.2e6, ED_FPS = 30, ED_BUDGET = 1000 / ED_FPS;
  var ED_V = [
    { n: 'fp32 · 640', b: 4, pre: 6, inf: 58, post: 3, acc: 95.1 },
    { n: 'fp16 · 640', b: 2, pre: 6, inf: 31, post: 3, acc: 95.0 },
    { n: 'int8 · 640', b: 1, pre: 6, inf: 17, post: 3, acc: 94.6 },
    { n: 'int8 · 320', b: 1, pre: 3, inf: 6, post: 3, acc: 91.2 }
  ];
  ED_V.forEach(function (v) { v.tot = v.pre + v.inf + v.post; v.fps = Math.round(1000 / v.tot); v.mb = ED_PARAMS * v.b / 1e6; v.fit = v.tot <= ED_BUDGET; });
  var ED_PICK = ED_V.filter(function (v) { return v.fit; }).reduce(function (b, v) { return v.acc > b.acc ? v : b; });
  var ED_HEAD = ED_BUDGET - ED_PICK.tot;
  if (ED_V.map(function (v) { return v.tot; }).join() !== '67,40,26,12' || ED_V.map(function (v) { return v.fps; }).join() !== '15,25,38,83' ||
      ED_V.map(function (v) { return v.mb.toFixed(1); }).join() !== '44.8,22.4,11.2,11.2' || ED_PICK !== ED_V[2] ||
      ED_HEAD.toFixed(1) !== '7.3' || Math.round(ED_HEAD / ED_BUDGET * 100) !== 22) throw new Error('cv-edge-deploy: data');

  var EX = 140, EPX = 4.2, EY = 74, EDY = 70, ECOL = 432;
  var edRow = function (v, i) {
    var y = EY + i * EDY;
    return I(ED + 'n' + i, 14, y + 5, v.n, { w: 116, cls: P + 'vn hidden' }) +
      I(ED + 'r' + i, EX, y, '<i class="' + P + 'seg ' + P + 'pre" style="width:' + (v.pre * EPX).toFixed(1) + 'px"></i>' +
        '<i class="' + P + 'seg ' + P + 'inf" style="width:' + (v.inf * EPX).toFixed(1) + 'px"></i>' +
        '<i class="' + P + 'seg ' + P + 'post" style="width:' + (v.post * EPX).toFixed(1) + 'px"></i>', { h: 26, cls: P + 'lat gray hidden' }) +
      I(ED + 't' + i, ECOL, y, '<b class="' + P + 'tot">' + v.tot + ' ms · ' + v.fps + ' fps</b>', { w: 160, cls: P + 'tc gray hidden' }) +
      I(ED + 'm' + i, ECOL, y + 30, v.mb.toFixed(1) + ' MB · ' + v.acc.toFixed(1) + '%', { w: 160, cls: P + 'vm hidden' });
  };
  var edReveal = function (a, upto) {
    range(4).forEach(function (i) {
      var row = [ED + 'n' + i, ED + 'r' + i, ED + 't' + i, ED + 'm' + i];
      if (i <= upto) { a.show(row); tone(a, [ED + 'r' + i, ED + 't' + i], ED_V[i].fit ? 'green' : 'red'); } else a.hide(row);
    });
  };

  S.push({
    level: 'pro', id: 'cv-edge-deploy', title: 'Edge Deployment: Fit the Budget', pillar: 'Case study', file: 'edge.py',
    tag: 'A sorting camera must decide on <b>every frame</b> without the cloud. Shrink the model until it fits the latency budget, and measure what accuracy you lose.',
    code: [
      'PARAMS = 11.2e6',
      'BUDGET_MS = 1000 / 30    # 33.3 ms',
      '# measured on the box: bytes per weight,',
      '# pre, inference, post (ms), accuracy %',
      'VARIANTS = {',
      '    "fp32-640": (4, 6, 58, 3, 95.1),',
      '    "fp16-640": (2, 6, 31, 3, 95.0),',
      '    "int8-640": (1, 6, 17, 3, 94.6),',
      '    "int8-320": (1, 3,  6, 3, 91.2),',
      '}',
      '',
      'def report(n):',
      '    b, pre, inf, post, acc = VARIANTS[n]',
      '    total = pre + inf + post',
      '    size_mb = PARAMS * b / 1e6',
      '    fps = round(1000 / total)',
      '    return total, fps, size_mb, acc',
      '',
      'for n in VARIANTS:',
      '    print(n, report(n))',
      'fits = [n for n in VARIANTS',
      '        if report(n)[0] <= BUDGET_MS]',
      'by_acc = lambda n: report(n)[3]',
      'pick = max(fits, key=by_acc)  # int8-640',
      'print(BUDGET_MS - report(pick)[0])  # 7.3'
    ].join('\n'),
    html: svg() +
      I(ED + 'hd', 20, 22, 'Tamarind Farms · mango sorter · time per frame on the edge box', { w: 560, cls: 'label hidden' }) +
      I(ED + 'ch', ECOL, 50, 'speed / size · accuracy', { w: 160, cls: P + 'vm hidden' }) +
      I(ED + 'leg', 20, 350, '<span><i class="' + P + 'pre"></i>pre-process</span><span><i class="' + P + 'inf"></i>inference</span><span><i class="' + P + 'post"></i>post-process</span>', { w: 420, cls: P + 'legend hidden' }) +
      ED_V.map(edRow).join('') +
      I(ED + 'bud', Math.round(EX + ED_BUDGET * EPX) - 1, 56, '<span>33.3 ms budget</span>', { w: 0, h: 290, cls: P + 'budget hidden' }) +
      I(ED + 'ctx', 604, 52, '<div class="hd">why on the box?</div>' +
        '<div class="field"><i>camera</i><b>30 fps</b></div>' +
        '<div class="field"><i>budget</i><b>' + ED_BUDGET.toFixed(1) + ' ms</b></div>' +
        '<p class="' + P + 'note">The packing shed has weak Wi-Fi. A cloud round trip would be too slow and too unreliable.</p>', { w: 180, cls: 'card blue hidden' }) +
      I(ED + 'size', 604, 52, '<div class="hd">model size</div>' +
        '<div class="field"><i>params</i><b>11.2 M</b></div>' +
        '<div class="field"><i>× 4 bytes</i><b>44.8 MB</b></div>' +
        '<div class="field"><i>× 2 bytes</i><b>22.4 MB</b></div>' +
        '<div class="field"><i>× 1 byte</i><b>11.2 MB</b></div>', { w: 180, cls: 'card purple hidden' }) +
      I(ED + 'q', 604, 52, '<div class="hd">int8 quantisation</div>' +
        '<p class="' + P + 'note">Weights and activations become 8-bit integers. A calibration set of 200 shed photos sets the value ranges.</p>' +
        '<div class="field"><i>accuracy</i><b>−0.5 pt</b></div>', { w: 180, cls: 'card green hidden' }) +
      I(ED + 'res', 604, 52, '<div class="hd">smaller input</div>' +
        '<p class="' + P + 'note">320 px has 4× fewer pixels. A small bruise shrinks to a few pixels and is missed.</p>' +
        '<div class="field red"><i>accuracy</i><b>−3.9 pt</b></div>', { w: 180, cls: 'card amber hidden' }) +
      I(ED + 'pick', 604, 52, '<div class="hd">rule</div>' +
        '<p class="' + P + 'note">Most accurate variant that fits the budget.</p>' +
        '<div class="field green"><i>pick</i><b>int8 · 640</b></div>' +
        '<div class="field"><i>headroom</i><b>' + ED_HEAD.toFixed(1) + ' ms (' + Math.round(ED_HEAD / ED_BUDGET * 100) + '%)</b></div>', { w: 180, cls: 'card green hidden' }) +
      moral(ED + 'moral', 398, 'Set the budget first, then pick the most accurate model that fits it on the real device'),
    steps: [
      { line: [1], say: 'Tamarind Farms sorts mangoes with a camera at <b>30 frames per second</b>. Each frame must be finished in <b>33.3 ms</b>, on the box itself.', run: function (a) {
        a.show([ED + 'hd', ED + 'ch', ED + 'ctx', ED + 'bud', ED + 'leg']);
        edReveal(a, -1);
      }, wait: 3000 },
      { line: [5, 12, 13, 15], say: 'The lab model in fp32 takes 6 + 58 + 3 = <b>67 ms</b>: only 15 fps. Every second mango goes unchecked.', run: function (a) {
        a.show([ED + 'hd', ED + 'ch', ED + 'ctx', ED + 'bud', ED + 'leg']);
        edReveal(a, 0);
        a.flash(ED + 'r0', 'shake');
      }, wait: 3200 },
      { line: [0, 14], say: 'Size matters too: 11.2 M weights × <b>4 bytes</b> = 44.8 MB. Fewer bytes per weight means less memory to move, which is often the real bottleneck.', run: function (a) {
        a.hide(ED + 'ctx'); a.show(ED + 'size');
        edReveal(a, 0);
      }, wait: 3200 },
      { line: [6], say: 'In <b>fp16</b> (2 bytes) the model is 22.4 MB and takes 40 ms. Better, but still over budget.', run: function (a) {
        a.hide(ED + 'ctx'); a.show(ED + 'size');
        edReveal(a, 1);
      }, wait: 3000 },
      { line: [7], say: '<b>int8</b> quantisation: 11.2 MB and <b>26 ms</b> (38 fps). It fits! Accuracy drops only from 95.1% to 94.6%.', run: function (a) {
        a.hide(ED + 'size'); a.show(ED + 'q');
        edReveal(a, 2);
      }, wait: 3200 },
      { line: [8], say: 'Halving the input to 320 px is even faster: <b>12 ms</b>. But accuracy falls to <b>91.2%</b>, because small bruises almost vanish.', run: function (a) {
        a.hide(ED + 'q'); a.show(ED + 'res');
        edReveal(a, 3);
      }, wait: 3200 },
      { line: [20, 21, 22, 23], say: 'The rule: keep the variants that fit, then take the <b>most accurate</b>. That is <b>int8 at 640 px</b>.', run: function (a) {
        a.hide(ED + 'res'); a.show(ED + 'pick');
        edReveal(a, 3);
        a.add([ED + 'r2', ED + 't2'], 'glow');
      }, wait: 3200 },
      { line: [24], say: 'It leaves <b>' + ED_HEAD.toFixed(1) + ' ms</b> of headroom (22%) for a hot afternoon, when the chip slows down. Always time it on the real box, not a laptop.', run: function (a) {
        a.show(ED + 'pick');
        edReveal(a, 3);
        a.add([ED + 'r2', ED + 't2'], 'glow');
        a.flash(ED + 'bud');
      }, wait: 3400 },
      { line: [20, 21, 22, 23, 24], say: 'Fix the budget first, then trade accuracy for speed one measured step at a time.', run: function (a) {
        a.show(ED + 'moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cv-defect-inspection': {
      facts: [
        ['Cost of a threshold', '<code>missed × cost_miss + false_alarms × cost_alarm</code>; pick the minimum, not 0.5 by habit'],
        ['Capacity', 'Flagged parts = caught + false alarms; it must fit what people can re-check'],
        ['Rare defects', 'With 2% defects, accuracy is useless: “all good” is already 98% accurate'],
        ['Validate on', 'Real production photos, with the same light and camera as the line']
      ],
      pitfalls: [
        'Tuning the threshold on the training set: the scores there are too confident. Use a separate validation set.',
        'Forgetting drift: a new supplier or a changed lamp shifts every score. Re-check the cost curve after changes on the line.',
        'Reporting one number (accuracy or F1) to the factory instead of the money and workload they actually feel.'
      ],
      uses: [
        'Visual inspection of welds, PCBs, bottles, fabric and food.',
        'Any yes/no model where the two errors cost different amounts: fraud, medical screening, spam.',
        'Routing: high scores rejected automatically, middle scores sent to a person, low scores passed.'
      ],
      interview: [
        { q: 'Your defect model has 99% accuracy but the factory is unhappy. Why might that be?', a: 'Defects are rare, so a model that misses many of them can still be 99% accurate. Look at recall on defects and at the cost of misses versus false alarms.' },
        { q: 'How do you pick a decision threshold for a classifier in production?', a: 'Sweep thresholds on a validation set, compute the business cost (and any capacity limit) for each, and choose the cheapest one that meets the constraints.' },
        { q: 'What can you do when even the best threshold still leaves too many misses?', a: 'Improve the data (better lighting, more defect photos, augmentation), add a second review stage for middle scores, or change the camera setup so defects are easier to see.' }
      ]
    },
    'cv-shelf-counting': {
      facts: [
        ['Count error', 'Mean absolute error (MAE) per image: <code>mean(|predicted − true|)</code>'],
        ['NMS IoU', 'Must sit between the IoU of real neighbours and the IoU of duplicates in your scenes'],
        ['Dense scenes', 'Packed products, crowds and cells overlap far more than objects in COCO photos'],
        ['Alternatives', 'Soft-NMS, density maps for very crowded scenes, or counting by tracking across frames']
      ],
      pitfalls: [
        'Copying NMS and score thresholds from a tutorial without checking them on your own photos.',
        'Judging a counter by mAP alone: a model with good boxes can still count wrong after NMS.',
        'Counting the same item twice when several photos of one shelf overlap; de-duplicate across images too.'
      ],
      uses: [
        'Retail shelf audits and out-of-stock alerts.',
        'Counting people, vehicles, livestock, cells or fruit on a tree.',
        'Inventory checks from drones in warehouses.'
      ],
      interview: [
        { q: 'Your counter under-counts on tightly packed shelves. What do you check first?', a: 'The NMS IoU threshold: neighbouring boxes may overlap more than the threshold, so NMS deletes real objects. Measure neighbour and duplicate IoUs on your data.' },
        { q: 'Which metric would you report for a counting system?', a: 'Mean absolute error (and maybe error as a percentage) on hand-counted images, plus the business outcome, such as wrong or missed restock alerts.' },
        { q: 'When is a detector the wrong tool for counting?', a: 'In very dense scenes (crowds, cells) where boxes overlap heavily. Density-map regression, which predicts a count per pixel, often works better there.' }
      ]
    },
    'cv-privacy-blur': {
      facts: [
        ['Goal', 'High recall on faces and plates; false blurs are cheap'],
        ['Padding', 'Grow detector boxes by 10–30% so hair, ears and chin edges are covered'],
        ['Irreversible', 'Pixelation with big blocks or a solid box; a weak Gaussian blur can sometimes be partly undone'],
        ['Where', 'On the device or at ingest, before any raw image reaches storage or logs']
      ],
      pitfalls: [
        'Storing raw frames “just for debugging”: that copy is the leak.',
        'Testing only on large frontal faces; small, side-on and partly hidden faces are the ones missed.',
        'Forgetting other identifiers: name badges, screens, tattoos and house numbers can also identify people.'
      ],
      uses: [
        'Street-level map imagery, dash cams and city cameras.',
        'Retail and transit analytics that only need counts, not identities.',
        'Sharing datasets for research under privacy laws such as GDPR.'
      ],
      interview: [
        { q: 'Why choose a low detection threshold for face blurring?', a: 'A missed face is a privacy breach that cannot be undone, while a false blur only hides a small harmless area. So you trade precision for recall.' },
        { q: 'Is a Gaussian blur enough to anonymise a face?', a: 'Not always: with small kernels some detail survives and models can sometimes match or partly restore it. Use strong pixelation with large blocks or a solid fill.' },
        { q: 'Where in the pipeline should anonymisation run?', a: 'As early as possible, ideally on the camera or at ingest, so raw images never reach disks, backups or logs.' }
      ]
    },
    'cv-edge-deploy': {
      facts: [
        ['Budget', '<code>1000 / fps</code> ms per frame: 30 fps → 33.3 ms for pre + inference + post'],
        ['Size', 'params × bytes: fp32 = 4, fp16 = 2, int8 = 1 byte per weight'],
        ['int8', 'Post-training quantisation with a calibration set; usually under 1 point of accuracy lost'],
        ['Resolution', 'Halving the input side gives 4× fewer pixels and roughly 4× less compute']
      ],
      pitfalls: [
        'Timing on a desktop GPU and assuming the edge box is similar.',
        'Measuring only inference and forgetting decode, resize and NMS time.',
        'Calibrating int8 with images that do not look like the real camera feed.'
      ],
      uses: [
        'Factory and farm sorting lines, drones, phones and smart cameras.',
        'Privacy-sensitive apps where images must not leave the device.',
        'Places with poor or expensive network connections.'
      ],
      interview: [
        { q: 'Your model runs at 15 fps but you need 30. What are your options?', a: 'Quantise (fp16 or int8), use a smaller backbone, lower the input resolution, prune, or use the device’s accelerator. Measure accuracy and latency after each change.' },
        { q: 'Why does int8 quantisation need calibration data?', a: 'To choose the scale and range for each tensor’s activations, so the 256 integer levels cover the values the model really sees.' },
        { q: 'Why keep headroom under the latency budget?', a: 'Real devices slow down when hot or busy, and new features add work. Running at 100% of the budget drops frames as soon as anything changes.' }
      ]
    }
  });
})();
