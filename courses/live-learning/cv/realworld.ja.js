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
    a.text(DI + 'ch', 'しきい値 t = ' + (k / 10).toFixed(1));
    a.text(DI + 'c0', String(r.caught)); a.text(DI + 'c1', String(r.missed));
    a.text(DI + 'c2', String(r.alarms)); a.text(DI + 'c3', money(r.cost));
  };
  var DI_TR = ids(DI + 'r', DI_T.length);
  var diRow = function (r, i) {
    return '<div class="' + P + 'trow" id="' + DI + 'r' + i + '"><span>' + (r.k / 10).toFixed(1) + '</span><span>' + r.missed + '</span>' +
      '<span>' + r.alarms + '</span><span>' + r.flagged + '</span><b>' + money(r.cost) + '</b></div>';
  };

  S.push({
    level: 'pro', id: 'cv-defect-inspection', title: '欠陥検査：しきい値を選ぶ', pillar: 'ケーススタディ', file: 'inspect.py',
    tag: '工場のカメラが傷のある部品にフラグを立てます。スコアしきい値は習慣ではなく、<b>ミス 1 件ごとのコスト</b>と検査員の処理能力で決めます。',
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
      I(DI + 'gl', DX, 26, '良品 · 980 個 <small>（棒の高さ ∝ √個数）</small>', { w: 400, cls: 'label ' + P + 'rl hidden' }) +
      I(DI + 'bl', DX, 216, '傷のある部品 · 20 個', { w: 400, cls: 'label ' + P + 'rl hidden' }) +
      DI_GOOD.map(function (n, k) { return diBar(DI + 'g' + k, k, n, DGB, diGH(n), 'gray'); }).join('') +
      DI_BAD.map(function (n, k) { return diBar(DI + 'b' + k, k, n, DBB, n * DBH, 'purple'); }).join('') +
      I(DI + 'ax1', DX, DGB, '', { w: 400, h: 0, cls: P + 'axis' }) +
      I(DI + 'ax2', DX, DBB, '', { w: 400, h: 0, cls: P + 'axis' }) +
      range(11).map(function (k) { return I(DI + 'tk' + k, DX + k * DBW - 15, DBB + 5, (k / 10).toFixed(1), { w: 30, cls: P + 'tick' }); }).join('') +
      I(DI + 'axl', DX, DBB + 22, 'モデルのスコア：部品に傷がある可能性', { w: 400, cls: 'label ' + P + 'center' }) +
      I(DI + 'ln', DX + 5 * DBW - 1, 50, '<span id="' + DI + 'lt">t = 0.5</span>', { w: 0, h: 285, cls: P + 'thr hidden' }) +
      I(DI + 'cnt', 476, 40, '<div class="hd" id="' + DI + 'ch">しきい値 t = 0.5</div>' +
        '<div class="field green"><i>検出した傷</i><b id="' + DI + 'c0">–</b></div>' +
        '<div class="field red"><i>見逃した傷</i><b id="' + DI + 'c1">–</b></div>' +
        '<div class="field amber"><i>誤報</i><b id="' + DI + 'c2">–</b></div>' +
        '<div class="field"><i>部品 1,000 個あたりのコスト</i><b id="' + DI + 'c3">–</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I(DI + 'rule', 476, 232, '<div class="hd">ミス 1 件のコスト</div>' +
        '<div class="field"><i>傷の見逃し（顧客からの返品）</i><b>' + money(DI_MISS) + '</b></div>' +
        '<div class="field"><i>誤報（1 分の再検査）</i><b>' + money(DI_ALARM) + '</b></div>', { w: 300, cls: 'card amber hidden' }) +
      I(DI + 'tbl', 476, 40, '<div class="hd">しきい値を掃引する</div>' +
        '<div class="' + P + 'trow ' + P + 'thead"><span>t</span><span>見逃し</span><span>誤報</span><span>フラグ</span><b>コスト</b></div>' +
        DI_ROWS.map(diRow).join(''), { w: 300, cls: 'card gray hidden' }) +
      I(DI + 'cap', 476, 270, '<div class="hd">検査員の処理能力</div>' +
        '<div class="field"><i>部品 1,000 個あたりの再検査数</i><b>≤ ' + DI_CAP + '</b></div>', { w: 300, cls: 'card purple hidden' }) +
      I(DI + 'dec', 476, 270, '<div class="hd">決定：t = ' + (DI_PICK.k / 10).toFixed(1) + '</div>' +
        '<div class="field"><i>コスト</i><b>' + money(DI_PICK.cost) + ' (以前は ' + money(DI_BASE.cost) + ')</b></div>' +
        '<div class="field"><i>部品 1,000 個あたりの節約額</i><b>' + money(DI_SAVE) + '</b></div>', { w: 300, cls: 'card green hidden' }) +
      moral(DI + 'moral', 398, 'しきい値は、ミスごとのコストから、チームの処理能力の範囲内で決める'),
    steps: [
      { line: [0, 1], say: 'Kestrel Metalworks はすべてのブラケットを撮影します。モデルは各部品を 0〜1 でスコア付けします。検査済みの部品 1,000 個のうち <b>980 個は良品</b>で、ほとんどがスコアが低くなります。', run: function (a) {
        a.show(DI + 'gl'); a.show(DI + 'ax1');
        range(10).forEach(function (k) { a.later(k * 90, function () { a.show([DI_G[k], DI_GN[k]]); }); });
        diColour(a, -1);
      }, wait: 2800 },
      { line: [2, 3], say: '<b>傷のある部品は 20 個</b>（2%）だけです。ほとんどはスコアが高いものの、かすかな傷のいくつかは中間のスコアになり、良品に紛れます。', run: function (a) {
        a.show(DI + 'bl');
        range(10).forEach(function (k) { a.later(k * 90, function () { a.show([DI_B[k], DI_BN[k]]); }); });
        diColour(a, -1);
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 11], say: 'チームはデフォルトの <b>t = 0.5</b> で出荷しました：線より右はすべてフラグが立ちます。検出した傷は ' + DI_BASE.caught + ' 個、見逃しは ' + DI_BASE.missed + '個、誤報は ' + DI_BASE.alarms + ' 件です。', run: function (a) {
        diLine(a, 5);
        a.show(DI + 'cnt'); diCounts(a, 5);
        a.flash(DI + 'ln');
      }, wait: 3200 },
      { line: [4, 12, 16], say: 'ミスのコストは同じではありません。傷の見逃しは <b>$500</b>、誤報は検査員の時間として <b>$5</b> かかります。合計：6 × $500 + 30 × $5 = <b>' + money(DI_BASE.cost) + '</b>.', run: function (a) {
        diLine(a, 5); diCounts(a, 5);
        a.show(DI + 'rule');
        a.flash(DI + 'c3', 'changed');
      }, wait: 3400 },
      { line: [17, 18], say: 'しきい値を掃引します。t を下げると傷を多く検出しますが、良品へのフラグも増えます。t を上げるとその逆です。', run: function (a) {
        a.hide([DI + 'cnt', DI + 'rule']);
        a.show(DI + 'tbl');
        a.rm(DI_TR, 'glow ' + P + 'cut'); tone(a, DI_TR, null);
        DI_T.forEach(function (k, i) { a.later(i * 380, function () { a.rm(DI_TR, 'glow'); diLine(a, k); a.add(DI_TR[i], 'glow'); }); });
        a.later(DI_T.length * 380, function () { a.rm(DI_TR, 'glow'); });
      }, wait: 3400 },
      { line: [19, 20], say: '最も安いのは <b>t = 0.2</b> です：見逃しはわずか 1 個で、合計 ' + money(DI_BEST.cost) + ' です。しかし再検査のフラグが部品 1,000 個あたり <b>' + DI_BEST.flagged + '</b> 個も立ちます。', run: function (a) {
        a.hide([DI + 'cnt', DI + 'rule']); a.show(DI + 'tbl');
        a.rm(DI_TR, 'glow ' + P + 'cut');
        diLine(a, DI_BEST.k);
        tone(a, DI_TR, null); tone(a, DI_TR[DI_T.indexOf(DI_BEST.k)], 'amber');
        a.add(DI_TR[DI_T.indexOf(DI_BEST.k)], 'glow');
      }, wait: 3200 },
      { line: [5, 21, 22], say: '2 人の検査員が再検査できるのは、<b>部品 1,000 個あたり最大 150 個</b>です。0.1 と 0.2 では処理しきれないので除外します。', run: function (a) {
        a.rm(DI_TR, 'glow');
        a.show(DI + 'cap'); a.hide(DI + 'dec');
        DI_ROWS.forEach(function (r, i) { if (r.flagged > DI_CAP) { a.add(DI_TR[i], P + 'cut'); tone(a, DI_TR[i], 'red'); } });
        diLine(a, DI_BEST.k);
      }, wait: 3200 },
      { line: [23, 24], say: '処理能力の範囲内で最適なのは <b>t = 0.3</b> です。コストは ' + money(DI_PICK.cost) + ' （全体なら ' + money(DI_BASE.cost) + '）、節約額は <b>' + money(DI_SAVE) + '</b>（部品 1,000 個あたり）、再検査は ' + DI_PICK.flagged + ' 個です。', run: function (a) {
        a.hide(DI + 'cap'); a.show(DI + 'dec');
        var i = DI_T.indexOf(DI_PICK.k);
        a.rm(DI_TR, 'glow');
        DI_ROWS.forEach(function (r, j) { if (r.flagged > DI_CAP) { a.add(DI_TR[j], P + 'cut'); tone(a, DI_TR[j], 'red'); } else tone(a, DI_TR[j], null); });
        tone(a, DI_TR[i], 'green'); a.add(DI_TR[i], 'glow');
        diLine(a, DI_PICK.k);
      }, wait: 3600 },
      { line: [23, 24], say: 'モデルは何も変わっていません。変えたのは判定ルールだけで、それでコストが半分になりました。', run: function (a) {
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
    a.text(SC + 'cn', j < 0 ? '検出ボックス数： ' + n : 'IoU ' + SC_THR[j] + ' → 個数 ' + n);
    a.text(SC + 'ca', j < 0 ? '' : scAlert(n) ? '補充アラート！' : n === SC_N ? '✓ 正しい' : '多すぎる');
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
    level: 'pro', id: 'cv-shelf-counting', title: '棚のカウント：NMS の調整', pillar: 'ケーススタディ', file: 'shelf.py',
    tag: '店舗が棚の写真から缶を数えます。密集した物体は重なるので、<b>NMS の IoU しきい値</b>でカウントが正しくなるかどうかが決まります。',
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
      I(SC + 'cap', SX, SY - 26, 'Mapleway Grocers · 通路 4 · 棚 A', { w: 400, cls: 'label ' + P + 'center' }) +
      SC_BOX.map(scBox).join('') +
      I(SC + 'cnt', SX + 60, SY + 252, '<b id="' + SC + 'cn">検出ボックス数：11</b><span id="' + SC + 'ca"></span>', { w: 280, cls: P + 'pill gray hidden' }) +
      I(SC + 'ctx', 450, 52, '<div class="hd">タスク</div>' +
        '<div class="field"><i>棚 A の缶</i><b>' + SC_N + '</b></div>' +
        '<div class="field"><i>補充アラートの条件: 個数</i><b>&lt; ' + SC_RESTOCK + '</b></div>' +
        '<div class="field"><i>検出器の出力</i><b id="' + SC + 'raw">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I(SC + 'iou', 450, 52, '<div class="hd">ボックスはどのくらい重なる？</div>' +
        '<div class="field"><i>隣り合う 2 つの缶</i><b>IoU ' + f2(SC_IOU_NB) + '</b></div>' +
        '<div class="field amber"><i>1 つの缶に 2 つのボックス</i><b>IoU ' + f2(SC_IOU_DUP) + '</b></div>' +
        '<p class="' + P + 'note">NMS は、より良いボックスとの IoU がしきい値を超えるボックスを削除します。</p>', { w: 330, cls: 'card purple hidden' }) +
      I(SC + 'nms', 450, 226, '<div class="hd">NMS の IoU しきい値 → 個数</div>' +
        [0, 2, 1].map(function (j) {
          var n = SC_KEEP[j].length;
          return '<div class="field ' + (n === SC_N ? 'green' : scAlert(n) ? 'red' : 'amber') + ' hidden" id="' + SC + 'res' + j + '"><i>' + SC_THR[j] +
            (j === 0 ? ' · 隣の缶まで削除' : j === 2 ? ' · 重複が残る' : ' · 0.20 と 0.75 の間') + '</i><b>' + n + '</b></div>';
        }).join(''), { w: 330, cls: 'card gray hidden' }) +
      I(SC + 'tbl', 450, 52, '<div class="hd">手で数えた 5 つの棚</div>' +
        '<div class="' + P + 'srow ' + P + 'thead"><b>棚</b><span>正解</span>' + SC_THR.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
        SC_SHELF.map(scTRow).join('') +
        '<div class="' + P + 'srow ' + P + 'tfoot"><b>MAE</b><span></span>' + SC_MAE.map(function (v) { return '<span>' + v.toFixed(1) + '</span>'; }).join('') + '</div>' +
        '<div class="' + P + 'srow ' + P + 'tfoot hidden" id="' + SC + 'wr"><b>誤ったアラート</b><span></span>' + SC_WRONG.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral(SC + 'moral', 398, 'NMS は自分のシーンで調整する：密集した物体は、デフォルトの想定よりも大きく重なる'),
    steps: [
      { line: [1], say: 'Mapleway Grocers は棚の写真から缶を数え、残りが 5 個未満になると<b>補充アラート</b>を送ります。棚 A には缶が 8 個あります。', run: function (a) {
        a.show(SC + 'ctx'); a.text(SC + 'raw', '–');
        a.flash(SC + 'img');
      }, wait: 2800 },
      { line: [7], say: '検出器は<b>ボックスを 11 個</b>返します：缶ごとに 1 個と、すでに見つかった缶に重なる弱い重複（オレンジ）が 3 個です。', run: function (a) {
        a.show(SC + 'ctx'); a.set(SC + 'raw', 'ボックス 11 個');
        a.hide(SC_B);
        SC_B.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
        scCount(a, -1);
      }, wait: 3000 },
      { line: [8, 9], say: '缶はぎっしり並んでいるので、<b>隣り合う缶のボックスも重なります：IoU 0.20</b>。重複ボックスはその相方とはるかに大きく重なります：<b>IoU 0.75</b>。', run: function (a) {
        a.hide(SC + 'ctx'); a.show(SC + 'iou');
        scShow(a, -1); scCount(a, -1);
        a.add([SC_B[1], SC_B[8]], 'glow');
      }, wait: 3200 },
      { line: [3, 4, 5, 11, 12, 13], say: 'チームは「重複をもっと強く消す」ために NMS の IoU を <b>0.15</b> にしていました。これでは本物の隣の缶まで消えてしまいます：個数は <b>4</b> で、誤った補充アラートが出ます。', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 0); scCount(a, 0); scRes(a, 0);
        a.flash(SC + 'cnt', 'shake');
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: '逆に <b>0.9</b> にすると、隣の缶は消えませんが、重複も残ります。個数は <b>11</b>。', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 2); scCount(a, 2); scRes(a, 2);
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: '<b>0.20 と 0.75 の間</b>のしきい値なら 2 つのケースを分けられます。0.5 ではどの缶も 1 回ずつ残ります：個数は <b>8</b>。', run: function (a) {
        a.rm(SC_B, 'glow'); a.show(SC + 'iou');
        scShow(a, 1); scCount(a, 1); scRes(a, 1);
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 21, 23, 24], say: '棚 1 つでは何も証明できません。手で数えた 5 つの棚での平均絶対誤差は、それぞれ <b>3.6</b>、<b>0.2</b>、<b>1.8</b> 缶です。', run: function (a) {
        a.hide([SC + 'iou', SC + 'nms', SC + 'wr']); a.show(SC + 'tbl');
        scShow(a, 1); scCount(a, 1);
      }, wait: 3400 },
      { line: [13, 23, 24], say: '店舗が気にするのはアラートです。0.15 は<b>誤ったアラートを 2 件</b>送り、0.9 は棚 D の補充を<b>見逃し</b>、0.5 は 5 つすべてで正しく判定します。', run: function (a) {
        a.show(SC + 'tbl'); a.show(SC + 'wr');
        scShow(a, 1); scCount(a, 1);
        a.flash(SC + 'wr', 'changed');
      }, wait: 3400 },
      { line: [23, 24], say: 'デフォルト値は、物体がまばらに写った写真で調整されています。カウントを信頼する前に、自分のシーンで測定しましょう。', run: function (a) {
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
    level: 'pro', id: 'cv-privacy-blur', title: 'プライバシー：保存前に顔をぼかす', pillar: 'ケーススタディ', file: 'anonymise.py',
    tag: '画像を保存する<b>前に</b>、すべての顔とナンバープレートを隠します。ここでは顔の見逃しは情報漏えいなので、再現率が最優先です。',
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
      I(PB + 'cap', BX, BY - 26, 'Lanternway Transit · 2 番線ホームのカメラ', { w: PB_W, cls: 'label ' + P + 'center' }) +
      PB_DET.map(function (d, i) { return pbBox(PB + 'd', d.b, i, 'green'); }).join('') +
      PB_PADDED.map(function (b, i) { return pbBox(PB + 'p', b, i, 'green'); }).join('') +
      I(PB + 'miss', BX + 332, BY + 54, '<span>' + f2(PB_DET[3].s) + '</span>', { w: 34, h: 34, cls: P + 'ring hidden' }) +
      I(PB + 'thr', BX, BY + PB_H + 10, '<span class="chip blue" id="' + PB + 'tv">スコア ≥ 0.5</span> <span class="chip gray" id="' + PB + 'tn">ボックス 6 個中 4 個</span>', { w: PB_W, cls: P + 'center hidden' }) +
      I(PB + 'ctx', 470, 52, '<div class="hd">ルール</div>' +
        '<p class="' + P + 'note">ホームの写真は混雑の測定のために保存されます。顔やナンバープレートは決して保存してはいけません。</p>' +
        '<div class="field"><i>顔の見逃し</i><b>プライバシー漏えい</b></div>' +
        '<div class="field"><i>誤ったぼかし</i><b>無害</b></div>', { w: 310, cls: 'card blue hidden' }) +
      I(PB + 'aud', 470, 52, '<div class="hd">監査：ラベル付きの顔 500 個</div>' +
        '<div class="' + P + 'arow ' + P + 'thead"><span>スコア ≥</span><span>検出数</span><span>再現率</span><span>誤検出 / 100 枚</span></div>' +
        PB_AUD.map(function (r, i) {
          return '<div class="' + P + 'arow" id="' + PB + 'a' + i + '"><span>' + r.t + '</span><span>' + r.f + '</span><b>' + pct1(r.rec) + '</b><span>' + r.fp + '</span></div>';
        }).join('') +
        '<p class="' + P + 'note">目標：再現率 ≥ 99%</p>', { w: 310, cls: 'card gray hidden' }) +
      I(PB + 'padc', 470, 52, '<div class="hd">pad(box) · 顔 2</div>' +
        '<div class="field"><i>検出ボックス</i><b>' + PB_DET[1].b.join(', ') + '</b></div>' +
        '<div class="field"><i>各辺 + 20%</i><b>' + PB_PADDED[1].join(', ') + '</b></div>' +
        '<div class="field"><i>サイズ</i><b>' + (PB_DET[1].b[2] - PB_DET[1].b[0]) + ' → ' + (PB_PADDED[1][2] - PB_PADDED[1][0]) + ' px</b></div>' +
        '<p class="' + P + 'note">ボックスがぴったりだと、髪、耳、あごの端が見えたままになります。</p>', { w: 310, cls: 'card purple hidden' }) +
      I(PB + 'pix', 470, 52, '<div class="hd">モザイク化：4 × 4 ブロックごとの平均</div>' +
        '<div class="' + P + 'pxrow">' +
        '<div class="' + P + 'pxg ' + P + 'px8">' + PB_PX.map(function (r) { return r.map(function (v) { return '<i style="' + pxCell(v) + '"></i>'; }).join(''); }).join('') + '</div>' +
        '<span class="' + P + 'arrow">→</span>' +
        '<div class="' + P + 'pxg ' + P + 'px2" id="' + PB + 'px2">' + PB_AVG.map(function (r) { return r.map(function (v) { return '<i style="' + pxCell(v) + '"><b>' + v + '</b></i>'; }).join(''); }).join('') + '</div>' +
        '</div><p class="' + P + 'note">64 個の数値が 4 個になります。目と口は完全に消えます。</p>', { w: 310, cls: 'card green hidden' }) +
      I(PB + 'flow', 470, 52, '<div class="hd">順序が重要</div>' +
        '<div class="' + P + 'flow"><span class="chip">カメラ</span><span class="chip">検出</span><span class="chip">パディング</span><span class="chip green">モザイク化</span><span class="chip blue">保存</span></div>' +
        '<div class="field red"><i>生フレームのディスク保存</i><b>しない</b></div>' +
        '<div class="field amber"><i>まだ見逃している顔</i><b>' + PB_MISSED + ' / ' + PB_FACES + '</b></div>' +
        '<p class="' + P + 'note">そのため、保存した写真のサンプルを毎週人が確認します。</p>', { w: 310, cls: 'card gray hidden' }) +
      moral(PB + 'moral', 398, '保存する前に匿名化し、再現率を重視して調整する：見逃した顔は取り返しがつかない'),
    steps: [
      { line: [20, 24], say: 'Lanternway Transit は混雑を測定するためにホームの写真を保存しています。ルールは<b>顔やナンバープレートを決して保存しないこと</b>です。', run: function (a) {
        a.show(PB + 'ctx'); a.flash(PB + 'img');
      }, wait: 2800 },
      { line: [21, 22], say: '通常の区切り <b>スコア ≥ 0.5</b> では、検出器は顔 3 つとナンバープレートを見つけます。遠くの小さな顔はスコアが <b>0.31</b> しかなく、見逃されます。', run: function (a) {
        a.show(PB + 'ctx'); a.show(PB + 'thr');
        a.text(PB + 'tv', 'スコア ≥ ' + PB_LOW); a.text(PB + 'tn', pbOn(PB_LOW).length + ' / 6 ボックス');
        pbShow(a, PB_LOW, 0);
        a.flash(PB + 'miss', 'shake');
      }, wait: 3200 },
      { line: [0], say: 'ラベル付きの顔 500 個で監査すると、0.5 での再現率は 96% しかありません。<b>99%</b> に届く最も高いしきい値は <b>0.2</b> です（500 個中 497 個）。', run: function (a) {
        a.hide(PB + 'ctx'); a.show(PB + 'aud');
        pbShow(a, PB_LOW, 0);
        PB_AUD.forEach(function (r, i) { tone(a, PB_AUD_R[i], r.ok ? (r === PB_PICK ? 'green' : 'gray') : 'red'); });
        a.rm(PB_AUD_R, 'glow'); a.add(PB_AUD_R[PB_AUD.indexOf(PB_PICK)], 'glow');
      }, wait: 3400 },
      { line: [0, 22], say: '<b>0.2</b> では遠くの顔も検出されます。ポスターのスマイルマークもぼかされますが、ここでは<b>誤ったぼかし</b>のコストはほとんどありません。', run: function (a) {
        a.show(PB + 'aud'); a.show(PB + 'thr');
        a.text(PB + 'tv', 'スコア ≥ ' + PB_THR); a.text(PB + 'tn', pbOn(PB_THR).length + ' / 6 ボックス');
        pbShow(a, PB_THR, 0);
      }, wait: 3200 },
      { line: [1, 4, 5, 6, 7, 8, 9, 10], say: '検出器のボックスはぴったりです。髪、耳、あごも隠れるように、各辺を 20% ずつ<b>パディング</b>します：36 → 51 px。', run: function (a) {
        a.hide(PB + 'aud'); a.show(PB + 'padc');
        a.text(PB + 'tv', 'スコア ≥ ' + PB_THR); a.text(PB + 'tn', pbOn(PB_THR).length + ' / 6 ボックス');
        pbShow(a, PB_THR, 1);
      }, wait: 3200 },
      { line: [2, 12, 13, 14, 15, 16, 17, 18], say: '<b>モザイク化</b>：4 × 4 ブロックをそれぞれの平均値で置き換えます。8 × 8 の顔は 4 つの値になり、細部は復元できません。', run: function (a) {
        a.hide(PB + 'padc'); a.show(PB + 'pix');
        pbShow(a, PB_THR, 1);
        a.later(500, function () { a.flash(PB + 'px2'); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'フレーム内のパディング済みボックスはすべてモザイク化されます：顔 4 つ、ナンバープレート、そして無害なポスター。', run: function (a) {
        a.show(PB + 'pix');
        pbShow(a, PB_THR, 2);
      }, wait: 2800 },
      { line: [20, 24], say: 'これは何かを書き込む前に、<b>カメラ側の機器上</b>で実行されます。それでも 500 個中 3 個の顔はすり抜けるので、毎週人がサンプルを監査します。', run: function (a) {
        a.hide(PB + 'pix'); a.show(PB + 'flow');
        pbShow(a, PB_THR, 2);
      }, wait: 3400 },
      { line: [0, 24], say: 'しきい値は、許容できるミスはどれかで選びます。ここで本当に重要なのは再現率だけです。', run: function (a) {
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
    level: 'pro', id: 'cv-edge-deploy', title: 'エッジへのデプロイ：予算に収める', pillar: 'ケーススタディ', file: 'edge.py',
    tag: '選別カメラは、クラウドを使わずに<b>すべてのフレーム</b>で判定しなければなりません。レイテンシ予算に収まるまでモデルを縮小し、失う精度を測定します。',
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
      I(ED + 'hd', 20, 22, 'Tamarind Farms · マンゴー選別機 · エッジ機器での 1 フレームあたりの時間', { w: 560, cls: 'label hidden' }) +
      I(ED + 'ch', ECOL, 50, '速度 / サイズ · 正解率', { w: 160, cls: P + 'vm hidden' }) +
      I(ED + 'leg', 20, 350, '<span><i class="' + P + 'pre"></i>前処理</span><span><i class="' + P + 'inf"></i>推論</span><span><i class="' + P + 'post"></i>後処理</span>', { w: 420, cls: P + 'legend hidden' }) +
      ED_V.map(edRow).join('') +
      I(ED + 'bud', Math.round(EX + ED_BUDGET * EPX) - 1, 56, '<span>予算 33.3 ms</span>', { w: 0, h: 290, cls: P + 'budget hidden' }) +
      I(ED + 'ctx', 604, 52, '<div class="hd">なぜ機器上で？</div>' +
        '<div class="field"><i>カメラ</i><b>30 fps</b></div>' +
        '<div class="field"><i>時間予算</i><b>' + ED_BUDGET.toFixed(1) + ' ms</b></div>' +
        '<p class="' + P + 'note">梱包小屋の Wi-Fi は弱いです。クラウドとの往復は遅すぎ、信頼性も低すぎます。</p>', { w: 180, cls: 'card blue hidden' }) +
      I(ED + 'size', 604, 52, '<div class="hd">モデルサイズ</div>' +
        '<div class="field"><i>パラメーター数</i><b>11.2 M</b></div>' +
        '<div class="field"><i>× 4 バイト</i><b>44.8 MB</b></div>' +
        '<div class="field"><i>× 2 バイト</i><b>22.4 MB</b></div>' +
        '<div class="field"><i>× 1 バイト</i><b>11.2 MB</b></div>', { w: 180, cls: 'card purple hidden' }) +
      I(ED + 'q', 604, 52, '<div class="hd">int8 量子化</div>' +
        '<p class="' + P + 'note">重みと活性化が 8 ビット整数になります。小屋で撮った写真 200 枚のキャリブレーションセットで値の範囲を決めます。</p>' +
        '<div class="field"><i>正解率</i><b>−0.5 pt</b></div>', { w: 180, cls: 'card green hidden' }) +
      I(ED + 'res', 604, 52, '<div class="hd">入力を小さく</div>' +
        '<p class="' + P + 'note">320 px ではピクセル数が 4 分の 1 になります。小さな傷みは数ピクセルに縮み、見逃されます。</p>' +
        '<div class="field red"><i>正解率</i><b>−3.9 pt</b></div>', { w: 180, cls: 'card amber hidden' }) +
      I(ED + 'pick', 604, 52, '<div class="hd">ルール</div>' +
        '<p class="' + P + 'note">予算に収まる中で最も正確なバリアント。</p>' +
        '<div class="field green"><i>選択</i><b>int8 · 640</b></div>' +
        '<div class="field"><i>余裕</i><b>' + ED_HEAD.toFixed(1) + ' ms (' + Math.round(ED_HEAD / ED_BUDGET * 100) + '%)</b></div>', { w: 180, cls: 'card green hidden' }) +
      moral(ED + 'moral', 398, 'まず予算を決め、実機上でそれに収まる最も正確なモデルを選ぶ'),
    steps: [
      { line: [1], say: 'Tamarind Farms は<b>毎秒 30 フレーム</b>のカメラでマンゴーを選別します。各フレームは機器自体の上で <b>33.3 ms</b> 以内に処理しなければなりません。', run: function (a) {
        a.show([ED + 'hd', ED + 'ch', ED + 'ctx', ED + 'bud', ED + 'leg']);
        edReveal(a, -1);
      }, wait: 3000 },
      { line: [5, 12, 13, 15], say: 'fp32 のラボ用モデルは 6 + 58 + 3 = <b>67 ms</b> かかり、15 fps しか出ません。マンゴーの 2 個に 1 個が検査されずに通過します。', run: function (a) {
        a.show([ED + 'hd', ED + 'ch', ED + 'ctx', ED + 'bud', ED + 'leg']);
        edReveal(a, 0);
        a.flash(ED + 'r0', 'shake');
      }, wait: 3200 },
      { line: [0, 14], say: 'サイズも重要です：重み 11.2 M × <b>4 バイト</b> = 44.8 MB。重み 1 個あたりのバイト数が少ないほど移動するメモリが減り、多くの場合それが本当のボトルネックです。', run: function (a) {
        a.hide(ED + 'ctx'); a.show(ED + 'size');
        edReveal(a, 0);
      }, wait: 3200 },
      { line: [6], say: '<b>fp16</b>（2 バイト）ではモデルは 22.4 MB で、40 ms かかります。改善しましたが、まだ予算オーバーです。', run: function (a) {
        a.hide(ED + 'ctx'); a.show(ED + 'size');
        edReveal(a, 1);
      }, wait: 3000 },
      { line: [7], say: '<b>int8</b> 量子化：11.2 MB で <b>26 ms</b>（38 fps）。収まりました！ 正解率は 95.1% から 94.6% にわずかに下がるだけです。', run: function (a) {
        a.hide(ED + 'size'); a.show(ED + 'q');
        edReveal(a, 2);
      }, wait: 3200 },
      { line: [8], say: '入力を 320 px に半分にすると、さらに速く <b>12 ms</b> です。しかし小さな傷みがほとんど消えるため、正解率は <b>91.2%</b> まで落ちます。', run: function (a) {
        a.hide(ED + 'q'); a.show(ED + 'res');
        edReveal(a, 3);
      }, wait: 3200 },
      { line: [20, 21, 22, 23], say: 'ルール：予算に収まるバリアントを残し、その中から<b>最も正確なもの</b>を選びます。それは <b>int8・640 px</b> です。', run: function (a) {
        a.hide(ED + 'res'); a.show(ED + 'pick');
        edReveal(a, 3);
        a.add([ED + 'r2', ED + 't2'], 'glow');
      }, wait: 3200 },
      { line: [24], say: '残る余裕は <b>' + ED_HEAD.toFixed(1) + ' ms</b>（22%）で、チップが遅くなる暑い午後に備えられます。必ずノート PC ではなく実機で時間を測りましょう。', run: function (a) {
        a.show(ED + 'pick');
        edReveal(a, 3);
        a.add([ED + 'r2', ED + 't2'], 'glow');
        a.flash(ED + 'bud');
      }, wait: 3400 },
      { line: [20, 21, 22, 23, 24], say: 'まず予算を決め、1 ステップずつ測定しながら精度と速度を交換する。', run: function (a) {
        a.show(ED + 'moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cv-defect-inspection': {
      facts: [
        ['しきい値のコスト', '<code>missed × cost_miss + false_alarms × cost_alarm</code>。習慣で 0.5 にせず、最小値を選ぶ'],
        ['容量', 'フラグ数 = 検出数 + 誤報数。人が再検査できる範囲に収める必要がある'],
        ['まれな欠陥', '欠陥が 2% なら正解率は役に立たない：「すべて良品」でもすでに 98% 正解'],
        ['検証に使うデータ', 'ラインと同じ照明とカメラで撮った、実際の生産時の写真']
      ],
      pitfalls: [
        '学習セットでしきい値を調整すること：そこでのスコアは自信過剰です。別の検証セットを使います。',
        'ドリフトを忘れること：新しい仕入れ先や照明の交換で、すべてのスコアがずれます。ラインで変更があったら、コスト曲線を確認し直します。',
        '工場が実際に感じる金額や作業量ではなく、1 つの数値（正解率や F1）を報告すること。'
      ],
      uses: [
        '溶接、基板（PCB）、ボトル、布地、食品の外観検査。',
        '2 種類の誤りのコストが異なる、あらゆる二値判定モデル：不正検知、医療スクリーニング、スパム。',
        '振り分け：高スコアは自動で不合格、中間スコアは人に回し、低スコアは合格にする。'
      ],
      interview: [
        { q: '欠陥検出モデルの正解率は 99% なのに、工場は不満です。なぜでしょうか？', a: '欠陥はまれなので、多くを見逃すモデルでも正解率は 99% になり得ます。欠陥に対する再現率と、見逃しと誤報のコストを確認しましょう。' },
        { q: '本番の分類器で判定しきい値をどう選びますか？', a: '検証セットでしきい値を掃引し、それぞれのビジネスコスト（と処理能力の上限）を計算して、制約を満たす中で最も安いものを選びます。' },
        { q: '最適なしきい値でも見逃しが多すぎる場合は、どうしますか？', a: 'データを改善する（照明の改善、欠陥写真の追加、データ拡張）、中間スコアに 2 段階目の確認を加える、欠陥が見えやすくなるようカメラの設置を変える、などです。' }
      ]
    },
    'cv-shelf-counting': {
      facts: [
        ['カウント誤差', '画像ごとの平均絶対誤差（MAE）：<code>mean(|predicted − true|)</code>'],
        ['NMS の IoU', '自分のシーンにおける、本物の隣接物体の IoU と重複ボックスの IoU の間に設定する'],
        ['密集したシーン', '密集した商品、人混み、細胞は、COCO の写真の物体よりはるかに大きく重なる'],
        ['代替手法', 'Soft-NMS、非常に混雑したシーン向けの密度マップ、フレーム間の追跡によるカウント']
      ],
      pitfalls: [
        'NMS やスコアのしきい値を、自分の写真で確認せずにチュートリアルからコピーすること。',
        'カウンターを mAP だけで評価すること：ボックスが良いモデルでも、NMS の後で数え間違うことがあります。',
        '1 つの棚を写した複数の写真が重なるとき、同じ商品を 2 回数えること。画像間でも重複を除きます。'
      ],
      uses: [
        '小売店の棚監査と欠品アラート。',
        '人、車両、家畜、細胞、木になる果実のカウント。',
        '倉庫でのドローンによる在庫確認。'
      ],
      interview: [
        { q: '密集した棚でカウンターが少なく数えます。最初に何を確認しますか？', a: 'NMS の IoU しきい値です。隣り合うボックスの重なりがしきい値を超えると、NMS が本物の物体を削除します。自分のデータで隣接ボックスと重複ボックスの IoU を測定しましょう。' },
        { q: 'カウントシステムではどの指標を報告しますか？', a: '手で数えた画像での平均絶対誤差（場合によっては誤差の割合も）と、誤った補充アラートや見逃した補充アラートのようなビジネス上の結果です。' },
        { q: '検出器がカウントに向かないのはどんなときですか？', a: 'ボックスが大きく重なる、非常に密集したシーン（人混み、細胞）です。そこでは、ピクセルごとの個数を予測する密度マップ回帰のほうがうまくいくことが多いです。' }
      ]
    },
    'cv-privacy-blur': {
      facts: [
        ['目標', '顔とナンバープレートは高い再現率で。誤ったぼかしのコストは小さい'],
        ['パディング', '髪、耳、あごの端も隠れるように、検出ボックスを 10〜30% 広げる'],
        ['不可逆', '大きなブロックでのモザイク化か塗りつぶしのボックス。弱いガウシアンぼかしは部分的に元に戻せることがある'],
        ['どこで', '生画像がストレージやログに届く前に、デバイス上か取り込み時に']
      ],
      pitfalls: [
        '「デバッグ用だけ」に生フレームを保存すること：そのコピーこそが漏えいです。',
        '大きな正面の顔だけでテストすること：見逃されるのは、小さな顔、横向きの顔、一部が隠れた顔です。',
        'ほかの識別情報を忘れること：名札、画面、タトゥー、家の番地からも人を特定できます。'
      ],
      uses: [
        'ストリートレベルの地図画像、ドライブレコーダー、街頭カメラ。',
        '身元ではなく人数だけが必要な、小売や交通の分析。',
        'GDPR などのプライバシー法の下で研究用データセットを共有すること。'
      ],
      interview: [
        { q: '顔のぼかしで低い検出しきい値を選ぶのはなぜですか？', a: '顔の見逃しは取り消せないプライバシー侵害ですが、誤ったぼかしは無害な小さな領域を隠すだけです。そのため適合率と引き換えに再現率を取ります。' },
        { q: 'ガウシアンぼかしで顔の匿名化は十分ですか？', a: '必ずしも十分ではありません。カーネルが小さいと細部が残り、モデルが照合したり部分的に復元したりできることがあります。大きなブロックの強いモザイク化か塗りつぶしを使います。' },
        { q: '匿名化はパイプラインのどこで実行すべきですか？', a: 'できるだけ早く、理想的にはカメラ上か取り込み時です。そうすれば生画像がディスク、バックアップ、ログに届くことはありません。' }
      ]
    },
    'cv-edge-deploy': {
      facts: [
        ['予算', '1 フレームあたり <code>1000 / fps</code> ms：30 fps → 前処理 + 推論 + 後処理で 33.3 ms'],
        ['サイズ', 'パラメーター数 × バイト数：重み 1 個あたり fp32 = 4、fp16 = 2、int8 = 1 バイト'],
        ['int8', 'キャリブレーションセットを使う学習後量子化。失う正解率は通常 1 ポイント未満'],
        ['解決', '入力の 1 辺を半分にするとピクセル数は 4 分の 1、計算量もおよそ 4 分の 1']
      ],
      pitfalls: [
        'デスクトップ GPU で時間を測り、エッジ機器でも同じくらいだと思い込むこと。',
        '推論だけを測り、デコード、リサイズ、NMS の時間を忘れること。',
        '実際のカメラ映像とは似ていない画像で int8 をキャリブレーションすること。'
      ],
      uses: [
        '工場や農場の選別ライン、ドローン、スマートフォン、スマートカメラ。',
        '画像をデバイスの外に出してはいけない、プライバシーに配慮が必要なアプリ。',
        'ネットワーク接続が不安定または高価な場所。'
      ],
      interview: [
        { q: 'モデルが 15 fps で動いていますが、30 fps が必要です。どんな選択肢がありますか？', a: '量子化（fp16 か int8）、より小さなバックボーン、入力解像度を下げる、枝刈り、デバイスのアクセラレーターの利用です。変更のたびに正解率とレイテンシを測定します。' },
        { q: 'int8 量子化にキャリブレーションデータが必要なのはなぜですか？', a: '各テンソルの活性化のスケールと範囲を決め、256 段階の整数がモデルが実際に見る値をカバーするようにするためです。' },
        { q: 'レイテンシ予算に余裕を残すのはなぜですか？', a: '実際のデバイスは高温時や高負荷時に遅くなり、新機能で処理も増えます。予算の 100% で動かしていると、何かが変わった途端にフレームを取りこぼします。' }
      ]
    }
  });
})();
