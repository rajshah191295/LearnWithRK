/* Computer Vision track — Intermediate lessons: transfer learning, detection metrics, OCR, preprocessing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with checks that throw if it drifts),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: intermediate.css (every class and id prefixed dcv-m-). Shared cv-* classes come from track.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var rgb = function (p) { return 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')'; };
  /* 1234567 -> "1,234,567" */
  var big = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* number -> text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  /* deterministic pseudo-random numbers (same picture every run) */
  var rng = function (seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  };

  var S = [];

  /* ======================= 1. Transfer learning ======================= */
  /* ResNet-18 parameter counts, computed from its architecture */
  var conv = function (ci, co, k) { return ci * co * k * k; };
  var bn = function (c) { return 2 * c; };
  var basic = function (ci, co) {
    return conv(ci, co, 3) + bn(co) + conv(co, co, 3) + bn(co) + (ci !== co ? conv(ci, co, 1) + bn(co) : 0);
  };
  var layer = function (ci, co) { return basic(ci, co) + basic(co, co); };
  var TL_B = [
    { k: 'conv1', n: conv(3, 64, 7) + bn(64), f: 'エッジ' },
    { k: 'layer1', n: layer(64, 64), f: 'テクスチャ' },
    { k: 'layer2', n: layer(64, 128), f: 'パターン' },
    { k: 'layer3', n: layer(128, 256), f: '部品' },
    { k: 'layer4', n: layer(256, 512), f: '物体' },
    { k: 'fc', n: 512 * 1000 + 1000, f: 'クラス' }
  ];
  var TL_TOTAL = TL_B.reduce(function (s, b) { return s + b.n; }, 0);
  var TL_HEAD = 512 * 3 + 3;
  var TL_NEW = TL_TOTAL - TL_B[5].n + TL_HEAD;
  var TL_FT = TL_B[4].n + TL_HEAD;
  var TL_P1 = 100 * TL_HEAD / TL_NEW, TL_P2 = 100 * TL_FT / TL_NEW;
  if (TL_TOTAL !== 11689512 || TL_HEAD !== 1539 || TL_NEW !== 11178051 || TL_FT !== 8395267 ||
    TL_P1.toFixed(2) !== '0.01' || TL_P2.toFixed(1) !== '75.1') throw new Error('transfer-learning: params');
  var short = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : (n / 1e3).toFixed(1) + 'K'; };
  /* validation accuracy on the 300-photo apple set (fixed results of the toy run) */
  var TL_ACC = [
    { k: 'ゼロから学習', v: 0.41, t: 'red' },
    { k: '凍結 + 新しいヘッド', v: 0.86, t: 'blue' },
    { k: '+ layer4 をファインチューニング', v: 0.93, t: 'green' }
  ];
  var TL_X = function (k) { return 100 + k * 96; };
  var tlBlock = function (b, k) {
    return I('dcv-m-tl-b' + k, TL_X(k), 70,
      '<span class="dcv-m-tag hidden" id="dcv-m-tl-fz' + k + '">凍結</span>' +
      '<span class="dcv-m-tag dcv-m-lr hidden" id="dcv-m-tl-lr' + k + '">' + (k === 5 ? 'lr 1e-3' : 'lr 1e-4') + '</span>' +
      '<b class="dcv-m-bn" id="dcv-m-tl-bn' + k + '">' + (k === 5 ? 'fc<br>512→1000' : b.k) + '</b>' +
      '<span class="dcv-m-bp" id="dcv-m-tl-bp' + k + '">' + short(b.n) + '</span>',
      { w: 84, h: 110, cls: 'dcv-m-blk ' + (k === 5 ? 'purple' : 'blue') + ' hidden' });
  };
  var tlBlocks = ids('dcv-m-tl-b', 6), tlFeat = ids('dcv-m-tl-f', 6), tlWires = ids('dcv-m-tl-w', 6);
  var tlApple = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect width="64" height="64" fill="#f3ead8"/>' +
    '<path d="M32 20 C20 12 8 22 12 38 C15 50 24 58 32 54 C40 58 49 50 52 38 C56 22 44 12 32 20 Z" fill="#c8402f"/>' +
    '<path d="M32 20 L34 9" stroke="#6b4426" stroke-width="3"/><path d="M34 13 C40 6 47 8 48 10 C42 14 38 14 34 13 Z" fill="#4f9a4a"/>' +
    '<ellipse cx="22" cy="32" rx="4" ry="7" fill="#e88a74" opacity=".7"/></svg>';
  var tlAccRow = function (r, k) {
    return '<div class="dcv-m-arow ' + r.t + ' hidden" id="dcv-m-tl-a' + k + '"><span class="dcv-m-ak">' + r.k + '</span>' +
      '<span class="cv-track"><b id="dcv-m-tl-ab' + k + '"></b></span><em>' + Math.round(r.v * 100) + '%</em></div>';
  };
  var tlAcc = function (a, k) { a.show('dcv-m-tl-a' + k); a.css('dcv-m-tl-ab' + k, 'width', Math.round(TL_ACC[k].v * 100) + '%'); };
  var tlTrain = function (a, n, p, t) {
    a.set('dcv-m-tl-trv', '<b>' + big(n) + '</b> / ' + big(TL_NEW) + ' (' + p + '%)');
    a.css('dcv-m-tl-trb', 'width', Math.max(1, parseFloat(p)) + '%');
    tone(a, 'dcv-m-tl-tr', t);
  };

  S.push({
    level: 'mid', id: 'transfer-learning', title: '転移学習', pillar: '学習', file: 'finetune.py',
    tag: 'すでに「見る」ことを学んだネットワークから始め、ヘッドを付け替えて、数百枚の写真で<b>ファインチューニング</b>します。',
    code: [
      'import torch.nn as nn',
      'from torchvision import models',
      'from torch.optim import Adam',
      "net = models.resnet18(weights='DEFAULT')",
      '# 11,689,512 weights; fc: 512 -> 1000',
      '',
      'for p in net.parameters():',
      '    p.requires_grad = False   # freeze',
      '',
      'net.fc = nn.Linear(512, 3)    # 1,539 new',
      '# ripe / unripe / bruised, 300 photos',
      '',
      'opt = Adam(net.fc.parameters(), lr=1e-3)',
      'train(net, opt, epochs=5)     # acc 0.86',
      '',
      '# stage 2: unfreeze the last block',
      'for p in net.layer4.parameters():',
      '    p.requires_grad = True',
      'opt = Adam([',
      "    {'params': net.layer4.parameters(),",
      "     'lr': 1e-4},              # 10x smaller",
      "    {'params': net.fc.parameters(),",
      "     'lr': 1e-3}])",
      'train(net, opt, epochs=5)     # acc 0.93'
    ].join('\n'),
    html: svg(
      range(6).map(function (k) {
        var x1 = k === 0 ? 90 : TL_X(k - 1) + 86, x2 = TL_X(k) - 2;
        return wire('dcv-m-tl-w' + k, 'M ' + x1 + ' 125 L ' + x2 + ' 125', { cls: 'dcv-m-flow' });
      }).join('') +
      wire('dcv-m-tl-wo', 'M ' + (TL_X(5) + 86) + ' 125 L 678 125', { cls: 'dcv-m-flow' })
    ) +
      I('dcv-m-tl-pre', 24, 16, 'ResNet-18 · ImageNet · <b>' + big(TL_TOTAL) + '</b> 個の重み', { cls: 'chip blue hidden' }) +
      I('dcv-m-tl-task', 446, 16, '新しいタスク：写真 300 枚、3 クラス', { cls: 'chip amber hidden' }) +
      I('dcv-m-tl-in', 24, 93, tlApple, { w: 64, h: 64, cls: 'cv-photo hidden' }) +
      TL_B.map(tlBlock).join('') +
      TL_B.map(function (b, k) {
        return I('dcv-m-tl-f' + k, TL_X(k), 188, b.f, { w: 84, cls: 'label cv-center hidden' });
      }).join('') +
      I('dcv-m-tl-out', 680, 108, '<span id="dcv-m-tl-ot">1000 クラス</span>', { w: 100, cls: 'chip purple dcv-m-outc hidden' }) +
      I('dcv-m-tl-tr', 24, 236,
        '<div class="hd">学習可能な重み</div>' +
        '<span class="cv-track dcv-m-trk"><b id="dcv-m-tl-trb"></b></span>' +
        '<div class="dcv-m-trv" id="dcv-m-tl-trv">·</div>', { w: 360, cls: 'card gray hidden' }) +
      I('dcv-m-tl-acc', 404, 236,
        '<div class="hd">検証の正解率 · 写真 300 枚</div>' + TL_ACC.map(tlAccRow).join(''), { w: 372, cls: 'card gray hidden' }) +
      moral('dcv-m-tl-moral', 398, '大きなモデルが学んだことを再利用し、タスクに必要な部分だけを学習する'),
    steps: [
      { line: [1, 3, 4], say: '約 130 万枚の ImageNet 写真で学習済みの <b>ResNet-18</b> から始めます。重みの数は <b>' + big(TL_TOTAL) + '</b> 個です。', run: function (a) {
        a.show('dcv-m-tl-pre dcv-m-tl-in dcv-m-tl-out');
        a.show(tlBlocks); a.draw(tlWires); a.draw('dcv-m-tl-wo');
      }, wait: 2600 },
      { line: [3, 4], say: '各ブロックは段階的に高度な特徴を学習済みです。前半のブロックは<b>エッジやテクスチャ</b>を、後半のブロックは<b>部位や物体</b>を捉えます。', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 220, function () { a.show('dcv-m-tl-f' + k); }); });
      }, wait: 2800 },
      { line: 10, say: '新しいタスク：わずか <b>300</b> 枚の写真で、リンゴを<b>熟した・未熟・傷あり</b>に分類します。ゼロから学習すると、正解率はわずか <b>' +
        Math.round(TL_ACC[0].v * 100) + '%</b>.', run: function (a) {
        a.show('dcv-m-tl-task dcv-m-tl-acc');
        tlAcc(a, 0);
      }, wait: 3000 },
      { line: 9, say: '最終層を付け替えます：<b>fc 512 → 1000</b> を <b>512 → 3</b> にすると、重みは ' + big(TL_B[5].n) + ' 個からわずか <b>' + big(TL_HEAD) + '</b>.', run: function (a) {
        a.text('dcv-m-tl-bn5', 'fc<br>512→3'); a.set('dcv-m-tl-bp5', short(TL_HEAD));
        a.text('dcv-m-tl-ot', '3 クラス'); a.text('dcv-m-tl-f5', '熟した · 未熟 · 傷あり');
        tone(a, 'dcv-m-tl-b5 dcv-m-tl-out', 'green');
        a.show('dcv-m-tl-f5'); a.flash('dcv-m-tl-b5');
      }, wait: 2900 },
      { line: [6, 7], say: '<code>requires_grad = False</code> でバックボーンを凍結します。学習する重みは <b>' + big(TL_HEAD) + '</b> / ' + big(TL_NEW) +
        ' 個のうちのわずか <b>' + TL_P1.toFixed(2) + '%</b>.', run: function (a) {
        range(5).forEach(function (k) { a.add('dcv-m-tl-b' + k, 'dcv-m-frozen'); a.show('dcv-m-tl-fz' + k); });
        a.show('dcv-m-tl-tr');
        tlTrain(a, TL_HEAD, TL_P1.toFixed(2), 'blue');
      }, wait: 3000 },
      { line: [12, 13], say: 'ヘッドだけを 5 エポック学習します。凍結した特徴が非常に役立つため、正解率は <b>' + Math.round(TL_ACC[1].v * 100) + '%</b>.', run: function (a) {
        a.add('dcv-m-tl-b5', 'glow');
        a.send('dcv-m-tl-b5', 'dcv-m-tl-acc', 'ヘッドを学習', '');
        a.later(600, function () { tlAcc(a, 1); });
      }, wait: 2900 },
      { line: [15, 16, 17], say: '最後のブロックを<b>凍結解除</b>し、物体レベルの特徴をリンゴに適応させます。学習する重みは <b>' + big(TL_FT) + '</b> 個になります (' +
        TL_P2.toFixed(1) + '%).', run: function (a) {
        a.rm('dcv-m-tl-b5', 'glow');
        a.rm('dcv-m-tl-b4', 'dcv-m-frozen'); a.hide('dcv-m-tl-fz4');
        tone(a, 'dcv-m-tl-b4', 'amber'); a.flash('dcv-m-tl-b4');
        tlTrain(a, TL_FT, TL_P2.toFixed(1), 'amber');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22, 23], say: '事前学習済みのブロックには<b>10 分の 1 の学習率</b>を与え、忘れずに少しずつ調整させます。正解率：<b>' +
        Math.round(TL_ACC[2].v * 100) + '%</b>.', run: function (a) {
        a.show('dcv-m-tl-lr4 dcv-m-tl-lr5');
        a.later(500, function () { tlAcc(a, 2); a.add('dcv-m-tl-a2', 'dcv-m-best'); });
      }, wait: 3200 },
      { say: '特徴が出来上がっていれば、少ないデータで十分です。', run: function (a) {
        a.show('dcv-m-tl-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Detection metrics: precision, recall, AP, mAP ======================= */
  var MT_TH = 0.5;
  var MT_GT = [[20, 40, 80, 170], [100, 60, 160, 190], [180, 30, 240, 160], [252, 90, 310, 220]];
  var MT_D = [
    { s: 0.95, b: [24, 46, 84, 172] },
    { s: 0.90, b: [106, 70, 166, 196] },
    { s: 0.80, b: [208, 76, 264, 198] },
    { s: 0.70, b: [184, 34, 244, 168] },
    { s: 0.60, b: [12, 52, 72, 182] },
    { s: 0.40, b: [256, 100, 316, 232] }
  ];
  var mArea = function (r) { return (r[2] - r[0]) * (r[3] - r[1]); };
  var mIoU = function (p, q) {
    var ix = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), iy = Math.min(p[3], q[3]) - Math.max(p[1], q[1]);
    var n = Math.max(ix, 0) * Math.max(iy, 0);
    return n / (mArea(p) + mArea(q) - n);
  };
  /* greedy matching in score order, exactly as match() in the code */
  var MT = (function () {
    var used = {}, tp = 0, fp = 0;
    return MT_D.map(function (d) {
      var ious = MT_GT.map(function (g) { return mIoU(d.b, g); });
      var j = 0; ious.forEach(function (v, k) { if (v > ious[j]) j = k; });
      var dup = !!used[j], ok = ious[j] >= MT_TH && !dup;
      if (ok) { used[j] = 1; tp++; } else fp++;
      return { g: j, iou: ious[j], ok: ok, dup: dup && ious[j] >= MT_TH, p: tp / (tp + fp), r: tp / MT_GT.length };
    });
  })();
  /* all-point interpolated AP: precision envelope from the right, times each recall step */
  var mtAP = function (rows) {
    var env = rows.map(function (x) { return x.p; });
    for (var i = env.length - 2; i >= 0; i--) env[i] = Math.max(env[i], env[i + 1]);
    var ap = 0, prev = 0;
    rows.forEach(function (x, i) { ap += (x.r - prev) * env[i]; prev = x.r; });
    return { ap: ap, env: env };
  };
  var MT_A = mtAP(MT);
  /* second class (car): 3 ground-truth cars, 4 detections already marked TP/FP */
  var MT_CAR = (function () {
    var tp = 0, fp = 0;
    return [true, false, true, false].map(function (ok) { if (ok) tp++; else fp++; return { p: tp / (tp + fp), r: tp / 3 }; });
  })();
  var MT_AC = mtAP(MT_CAR).ap, MT_MAP = (MT_A.ap + MT_AC) / 2;
  var MT_K = 4;   /* detections with score >= 0.65 */
  if (MT.map(function (x) { return x.ok ? 1 : 0; }).join('') !== '110101' || !MT[4].dup || MT[2].iou >= MT_TH ||
    num(MT_A.ap, 3) !== '0.854' || num(MT_AC, 3) !== '0.556' || num(MT_MAP, 3) !== '0.705' ||
    MT_D.filter(function (d) { return d.s >= 0.65; }).length !== MT_K || num(MT[MT_K - 1].p) !== '0.75' || num(MT[MT_K - 1].r) !== '0.75') {
    throw new Error('cv-metrics: data');
  }
  var MX = 24, MY = 60;
  var mtPerson = function (g) {
    var cx = (g[0] + g[2]) / 2, w = g[2] - g[0];
    return '<circle cx="' + cx + '" cy="' + (g[1] + 22) + '" r="' + (w * 0.2) + '" fill="#8a6a55"/>' +
      '<rect x="' + (g[0] + w * 0.18) + '" y="' + (g[1] + 40) + '" width="' + (w * 0.64) + '" height="' + (g[3] - g[1] - 46) + '" rx="12" fill="#4b6a9b"/>';
  };
  var mtPhoto = '<svg viewBox="0 0 330 270" width="330" height="270" aria-hidden="true">' +
    '<rect width="330" height="270" fill="#d6e6ee"/><rect y="200" width="330" height="70" fill="#b9cfa4"/>' +
    MT_GT.map(mtPerson).join('') + '</svg>';
  var mtGt = function (g, k) {
    return I('dcv-m-mt-g' + k, MX + g[0], MY + g[1], '<span class="dcv-m-gtag">gt' + k + '</span>',
      { w: g[2] - g[0], h: g[3] - g[1], cls: 'dcv-m-gt hidden' });
  };
  var mtDet = function (d, k) {
    return I('dcv-m-mt-d' + k, MX + d.b[0], MY + d.b[1], '<span class="cv-btag cv-t-' + ['tl', 'br', 'tl', 'br', 'bl', 'br'][k] + '">d' + k + ' ' + d.s.toFixed(2) + '</span>',
      { w: d.b[2] - d.b[0], h: d.b[3] - d.b[1], cls: 'cv-box amber hidden' });
  };
  var MT_RY = function (k) { return 92 + k * 32; };
  var mtRow = function (d, k) {
    return I('dcv-m-mt-r' + k, 372, MT_RY(k),
      '<span class="dcv-m-c0">d' + k + '</span><span class="dcv-m-c1">' + d.s.toFixed(2) + '</span>' +
      '<span class="dcv-m-c2" id="dcv-m-mt-ri' + k + '">·</span><span class="dcv-m-c3" id="dcv-m-mt-rm' + k + '">·</span>' +
      '<span class="dcv-m-c4" id="dcv-m-mt-rp' + k + '">·</span><span class="dcv-m-c5" id="dcv-m-mt-rr' + k + '">·</span>',
      { w: 404, h: 28, cls: 'dcv-m-trow gray hidden' });
  };
  var mtMark = function (a, k) {
    var x = MT[k];
    a.set('dcv-m-mt-ri' + k, x.iou.toFixed(2) + ' g' + x.g);
    a.text('dcv-m-mt-rm' + k, x.ok ? 'TP' : 'FP');
    tone(a, ['dcv-m-mt-r' + k, 'dcv-m-mt-d' + k], x.ok ? 'green' : 'red');
  };
  var mtShowPR = function (a, k) { a.text('dcv-m-mt-rp' + k, num(MT[k].p)); a.text('dcv-m-mt-rr' + k, num(MT[k].r)); };
  /* PR plot (inside one item) */
  var PX = function (r) { return 50 + r * 250; }, PY = function (p) { return 230 - p * 190; };
  var mtPlot = (function () {
    var area = 'M ' + PX(0) + ' ' + PY(0), prev = 0;
    MT.forEach(function (x, i) {
      if (x.r > prev) { area += ' L ' + PX(prev) + ' ' + PY(MT_A.env[i]) + ' L ' + PX(x.r) + ' ' + PY(MT_A.env[i]); prev = x.r; }
    });
    area += ' L ' + PX(prev) + ' ' + PY(0) + ' Z';
    var line = MT.map(function (x, i) { return (i ? 'L ' : 'M ') + PX(x.r) + ' ' + PY(x.p); }).join(' ');
    var ticks = [0, 0.5, 1].map(function (v) {
      return '<text x="' + PX(v) + '" y="248" class="dcv-m-tick" text-anchor="middle">' + v + '</text>' +
        '<text x="40" y="' + (PY(v) + 4) + '" class="dcv-m-tick" text-anchor="end">' + v + '</text>';
    }).join('');
    return '<svg viewBox="0 0 330 270" width="330" height="270" aria-hidden="true">' +
      '<path class="dcv-m-area" d="' + area + '"/>' +
      '<path class="dcv-m-axis" d="M ' + PX(0) + ' ' + PY(1.05) + ' L ' + PX(0) + ' ' + PY(0) + ' L ' + PX(1.05) + ' ' + PY(0) + '"/>' +
      '<path class="dcv-m-pr" d="' + line + '"/>' +
      MT.map(function (x) { return '<circle class="dcv-m-pt ' + (x.ok ? 'green' : 'red') + '" cx="' + PX(x.r) + '" cy="' + PY(x.p) + '" r="5"/>'; }).join('') +
      ticks + '<text x="' + PX(0.5) + '" y="266" class="dcv-m-axl" text-anchor="middle">再現率</text>' +
      '<text x="14" y="' + PY(0.5) + '" class="dcv-m-axl" text-anchor="middle" transform="rotate(-90 14 ' + PY(0.5) + ')">適合率</text></svg>';
  })();

  S.push({
    level: 'mid', id: 'cv-metrics', title: '検出の評価指標：適合率、再現率、mAP', pillar: '評価順序', file: 'evaluate.py',
    tag: '予測ボックスを正解ボックスと対応付け、<b>正しい検出と誤検出</b>を数え、それらを 1 つのスコア <b>mAP</b> にまとめます。',
    code: [
      'import numpy as np',
      '',
      'def match(dets, gts, t=0.5):    # by score',
      '    used, tp = set(), []',
      '    for d in dets:',
      '        ious = [iou(d.box, g) for g in gts]',
      '        j = int(np.argmax(ious))',
      '        ok = ious[j] >= t and j not in used',
      '        if ok: used.add(j)',
      '        tp.append(ok)',
      '    return np.array(tp)',
      '',
      'tp = match(dets, gts)   # 6 boxes, 4 people',
      'ctp, cfp = np.cumsum(tp), np.cumsum(~tp)',
      'precision = ctp / (ctp + cfp)',
      'recall = ctp / len(gts)',
      '',
      'def ap(p, r):           # area under PR',
      '    p = np.maximum.accumulate(p[::-1])[::-1]',
      '    r = np.concatenate([[0], r])',
      '    return np.sum((r[1:] - r[:-1]) * p)',
      '',
      'ap_person = ap(precision, recall)  # ' + num(MT_A.ap, 3),
      'mAP = np.mean([ap_person, ap_car]) # ' + num(MT_MAP, 3)
    ].join('\n'),
    html: svg() +
      I('dcv-m-mt-ph', MX, MY, mtPhoto, { w: 330, h: 270, cls: 'cv-photo' }) +
      I('dcv-m-mt-pl', MX, MY, mtPlot, { w: 330, h: 270, cls: 'dcv-m-plot hidden' }) +
      I('dcv-m-mt-l1', MX, 30, '<span id="dcv-m-mt-l1t">テスト写真 · <b>4 人</b>（正解）</span>', { w: 330, cls: 'label cv-center' }) +
      MT_GT.map(mtGt).join('') + MT_D.map(mtDet).join('') +
      I('dcv-m-mt-h', 372, 60,
        '<span class="dcv-m-c0">ボックス</span><span class="dcv-m-c1">スコア</span><span class="dcv-m-c2">最大 IoU</span>' +
        '<span class="dcv-m-c3">判定</span><span class="dcv-m-c4">P</span><span class="dcv-m-c5">R</span>', { w: 404, h: 26, cls: 'dcv-m-thead hidden' }) +
      MT_D.map(mtRow).join('') +
      I('dcv-m-mt-cut', 372, MT_RY(MT_K) - 3, '<span>スコア ≥ 0.65</span>', { w: 404, cls: 'dcv-m-cut hidden' }) +
      I('dcv-m-mt-op', 372, 300,
        '<div class="hd">信頼度しきい値 0.65 → 上位を残す： ' + MT_K + '</div>' +
        '<div class="dcv-m-eq">適合率 = 3 / 4 = <b>' + num(MT[MT_K - 1].p) + '</b> · 再現率 = 3 / 4 = <b>' + num(MT[MT_K - 1].r) + '</b></div>',
        { w: 404, cls: 'card blue hidden' }) +
      I('dcv-m-mt-ap', 372, 300,
        '<div class="hd">IoU 0.5 での平均適合率（AP）</div>' +
        '<div class="dcv-m-eq">AP person = <b>' + num(MT_A.ap, 3) + '</b> · AP car = <b>' + num(MT_AC, 3) + '</b></div>' +
        '<div class="dcv-m-eq dcv-m-map hidden" id="dcv-m-mt-map">mAP@0.5 = (' + num(MT_A.ap, 3) + ' + ' + num(MT_AC, 3) + ') / 2 = <b>' + num(MT_MAP, 3) + '</b></div>',
        { w: 404, cls: 'card purple hidden' }) +
      moral('dcv-m-mt-moral', 400, '適合率：ボックスは正しいか？ 再現率：すべて見つけたか？ AP：その両方を、すべてのしきい値で'),
    steps: [
      { line: 12, say: '<b>4 人</b>が写ったテスト写真です。人が手で描いた<b>正解（ground truth）</b>ボックスが答えになります。', run: function (a) {
        a.show(ids('dcv-m-mt-g', 4));
      }, wait: 2400 },
      { line: [2, 12], say: '検出器はスコア付きの<b>ボックスを 6 個</b>返します。評価はスコアの高い順に 1 つずつ見ていきます。', run: function (a) {
        a.show(ids('dcv-m-mt-d', 6));
        a.show('dcv-m-mt-h'); a.show(ids('dcv-m-mt-r', 6));
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 9], say: '各ボックスは、最も重なる正解ボックスを選びます。IoU ≥ 0.5 で、まだ使われていなければ<b>真陽性</b>（TP）です：d0 と d1。', run: function (a) {
        mtMark(a, 0); mtMark(a, 1);
      }, wait: 3000 },
      { line: [6, 7], say: 'd2 と gt2 の重なりはわずか <b>' + MT[2].iou.toFixed(2) + '</b> です。位置がずれているので<b>偽陽性</b>（FP）です。d3 は gt2 によく合うので TP です。', run: function (a) {
        mtMark(a, 2); mtMark(a, 3);
        a.flash('dcv-m-mt-d2', 'shake');
      }, wait: 3000 },
      { line: [7, 8], say: 'd4 と gt0 の重なりは ' + MT[4].iou.toFixed(2) + 'ですが、gt0 は d0 が<b>すでに使用済み</b>です。重複は FP として数えます。d5 は最後の 1 人を見つけます。', run: function (a) {
        mtMark(a, 4); mtMark(a, 5);
        a.add('dcv-m-mt-g0', 'dcv-m-hit');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'リストを順にたどりながら累計を取ります。<b>適合率</b> = TP ÷ ここまでのボックス数、<b>再現率</b> = TP ÷ 4 人。', run: function (a) {
        a.rm('dcv-m-mt-g0', 'dcv-m-hit');
        range(6).forEach(function (k) { a.later(k * 180, function () { mtShowPR(a, k); }); });
      }, wait: 3200 },
      { line: [13, 14, 15], say: '実運用のモデルには<b>スコアしきい値</b>が 1 つ必要です。0.65 ではボックスが 4 個残ります：適合率 <b>' + num(MT[MT_K - 1].p) +
        '</b>、再現率 <b>' + num(MT[MT_K - 1].r) + '</b>.', run: function (a) {
        a.show('dcv-m-mt-cut dcv-m-mt-op');
        range(6).forEach(function (k) { if (k >= MT_K) { a.add('dcv-m-mt-r' + k, 'dim'); a.add('dcv-m-mt-d' + k, 'cv-gone'); } });
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 22], say: 'AP は<b>すべての</b>しきい値をまとめて評価します。再現率に対する適合率をプロットし、曲線の下の面積を求めます：<b>' + num(MT_A.ap, 3) + '</b>.', run: function (a) {
        a.hide('dcv-m-mt-cut dcv-m-mt-op');
        range(6).forEach(function (k) { a.rm('dcv-m-mt-r' + k, 'dim'); a.rm('dcv-m-mt-d' + k, 'cv-gone'); });
        a.hide(ids('dcv-m-mt-g', 4)); a.hide(ids('dcv-m-mt-d', 6)); a.hide('dcv-m-mt-ph');
        a.text('dcv-m-mt-l1t', '適合率–再現率曲線 · <b>person</b>');
        a.show('dcv-m-mt-pl dcv-m-mt-ap');
      }, wait: 3400 },
      { line: 23, say: 'すべてのクラスで同じことを繰り返して平均します：person ' + num(MT_A.ap, 3) + '、car ' + num(MT_AC, 3) + ' → <b>mAP@0.5 = ' + num(MT_MAP, 3) + '</b>.', run: function (a) {
        a.show('dcv-m-mt-map'); a.flash('dcv-m-mt-ap');
      }, wait: 3200 },
      { say: '単純な数え上げから作る、検出器を比較するための 1 つの数値。', run: function (a) {
        a.show('dcv-m-mt-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. OCR ======================= */
  var OC_TPL = {
    B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
    C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
    D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
    K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
    O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']
  };
  var OC_KEYS = ['B', 'C', 'D', 'K', 'O'];
  var OC_WORD = ['B', 'O', 'O', 'K'];
  var OC_R = 9, OC_C = 25, OC_CELL = 14;
  var OC_FADE = [4, 7], OC_SPECK = [4, 22];   /* [row, col]: a faded ink pixel in the first O, a speck of dirt inside K */
  var OC_IMG = (function () {
    var rnd = rng(7), img = [];
    for (var r = 0; r < OC_R; r++) {
      var row = [];
      for (var c = 0; c < OC_C; c++) {
        var g = Math.floor((c - 1) / 6), gc = (c - 1) % 6, ink = false;
        if (r >= 1 && r <= 7 && c >= 1 && gc < 5 && g < 4) ink = OC_TPL[OC_WORD[g]][r - 1].charAt(gc) === '#';
        var n = Math.round((rnd() - 0.5) * 16);
        row.push(ink ? 46 + Math.round(c * 1.2) + n : 222 - 2 * c + n);
      }
      img.push(row);
    }
    img[OC_FADE[0]][OC_FADE[1]] = 158;
    img[OC_SPECK[0]][OC_SPECK[1]] = 72;
    return img;
  })();
  /* Otsu: the threshold that best separates the two groups of brightness values */
  var OC_T = (function () {
    var all = [].concat.apply([], OC_IMG), best = -1, bt = 0;
    for (var t = 1; t < 256; t++) {
      var lo = all.filter(function (v) { return v < t; }), hi = all.filter(function (v) { return v >= t; });
      if (!lo.length || !hi.length) continue;
      var m0 = lo.reduce(function (s, v) { return s + v; }, 0) / lo.length, m1 = hi.reduce(function (s, v) { return s + v; }, 0) / hi.length;
      var vb = lo.length * hi.length * (m0 - m1) * (m0 - m1);
      if (vb > best) { best = vb; bt = t; }
    }
    return bt;
  })();
  var OC_INK = OC_IMG.map(function (row) { return row.map(function (v) { return v < OC_T; }); });
  var OC_COLS = range(OC_C).map(function (c) { return OC_INK.reduce(function (s, row) { return s + (row[c] ? 1 : 0); }, 0); });
  var OC_RUNS = (function () {
    var runs = [], s = -1;
    OC_COLS.concat([0]).forEach(function (v, c) {
      if (v > 0 && s < 0) s = c;
      if (v === 0 && s >= 0) { runs.push([s, c]); s = -1; }
    });
    return runs;
  })();
  /* template matching on the 7 text rows of each run */
  var OC_READ = OC_RUNS.map(function (run) {
    var sc = OC_KEYS.map(function (key) {
      var same = 0;
      for (var r = 0; r < 7; r++) for (var c = 0; c < 5; c++) {
        if (OC_INK[r + 1][run[0] + c] === (OC_TPL[key][r].charAt(c) === '#')) same++;
      }
      return { k: key, s: same / 35 };
    }).sort(function (x, y) { return y.s - x.s; });
    return sc;
  });
  var OC_TEXT = OC_READ.map(function (sc) { return sc[0].k; }).join('');
  var OC_F = ['-', 'B', 'B', '-', 'O', 'O', '-', 'O', '-', 'K', 'K', '-'];
  var OC_KEEP = OC_F.map(function (s, i) { return s !== '-' && s !== OC_F[i - 1]; });
  var OC_MERGED = OC_F.filter(function (s, i) { return s !== OC_F[i - 1]; });
  var OC_CTC = OC_F.filter(function (s, i) { return OC_KEEP[i]; }).join('');
  if (OC_T !== 81 || OC_RUNS.length !== 4 || OC_TEXT !== 'BOOK' || OC_CTC !== 'BOOK' ||
    !OC_INK[OC_SPECK[0]][OC_SPECK[1]] || OC_INK[OC_FADE[0]][OC_FADE[1]] || OC_MERGED.join('') !== '-B-O-O-K-' ||
    num(OC_READ[1][0].s) !== '0.97' || OC_READ[1][1].k !== 'D' || num(OC_READ[3][0].s) !== '0.97') throw new Error('ocr: data');
  var OX = 24, OY = 40, OBY = 172, OBH = 6;
  var ocPx = function (r, c) { return 'dcv-m-oc-p' + r + '-' + c; };
  var ocAll = [];
  range(OC_R).forEach(function (r) { range(OC_C).forEach(function (c) { ocAll.push([r, c]); }); });
  var ocGlyph = function (k) {
    var run = OC_RUNS[k];
    return '<span class="dcv-m-gl">' + range(7).map(function (r) {
      return range(5).map(function (c) { return '<i class="' + (OC_INK[r + 1][run[0] + c] ? 'dcv-m-ink' : '') + '"></i>'; }).join('');
    }).join('') + '</span>';
  };
  var ocRow = function (sc, k) {
    return '<div class="dcv-m-orow hidden" id="dcv-m-oc-r' + k + '">' + ocGlyph(k) +
      '<b class="dcv-m-ochar">' + sc[0].k + '</b>' +
      '<span class="dcv-m-osc">一致 <b>' + num(sc[0].s) + '</b><br>次点： ' + sc[1].k + ' ' + num(sc[1].s) + '</span></div>';
  };
  var OC_FW = 56, OC_FX = function (i) { return 44 + i * (OC_FW + 4); };

  S.push({
    level: 'mid', id: 'ocr', title: 'OCR：画像の中の文字を読む', pillar: 'テキスト', file: 'ocr.py',
    tag: '文字の写真を文字データに変換します：<b>二値化</b>し、グリフに切り分け、1 つずつ<b>分類</b>します。または CTC で切り分けを省きます。',
    code: [
      'import numpy as np',
      '',
      "img = load_gray('label.png')  # 9 x 25",
      't = otsu(img)            # ' + OC_T + ': best split',
      'ink = img < t            # True = ink',
      '',
      'cols = ink.sum(axis=0)   # ink per column',
      'runs = find_runs(cols > 0)  # 1 per char',
      'glyphs = [ink[1:8, s:e] for s, e in runs]',
      '',
      'def read(g):             # template match',
      '    s = {c: (g == T[c]).mean() for c in T}',
      '    return max(s, key=s.get)',
      '',
      "text = ''.join(map(read, glyphs))  # BOOK",
      '',
      '# modern OCR: CNN reads frame by frame',
      "frames = '-BB-OO-O-KK-'  # argmax/frame",
      "def ctc_greedy(seq, blank='-'):",
      '    out, prev = [], None',
      '    for s in seq:',
      '        if s not in (prev, blank): out += s',
      '        prev = s',
      "    return ''.join(out)       # 'BOOK'"
    ].join('\n'),
    html: svg() +
      I('dcv-m-oc-l1', OX, 22, '<span id="dcv-m-oc-l1t">label.png · 9 × 25 グレーピクセル</span>', { w: OC_C * OC_CELL, cls: 'label cv-center' }) +
      I('dcv-m-oc-img', OX, OY, '<div class="cv-grid dcv-m-ogrid" style="grid-template-columns:repeat(' + OC_C + ',1fr);grid-template-rows:repeat(' + OC_R + ',1fr)">' +
        ocAll.map(function (p) {
          var v = OC_IMG[p[0]][p[1]];
          return '<i id="' + ocPx(p[0], p[1]) + '" style="background:' + rgb([v, v, v]) + '"></i>';
        }).join('') + '</div>', { w: OC_C * OC_CELL, h: OC_R * OC_CELL, cls: 'dcv-m-oimg' }) +
      OC_RUNS.map(function (run, k) {
        return I('dcv-m-oc-s' + k, OX + run[0] * OC_CELL - 2, OY + OC_CELL - 2, '', { w: (run[1] - run[0]) * OC_CELL + 4, h: 7 * OC_CELL + 4, cls: 'dcv-m-seg hidden' });
      }).join('') +
      I('dcv-m-oc-mk', OX + OC_FADE[1] * OC_CELL - 3, OY + OC_FADE[0] * OC_CELL - 3, '', { w: OC_CELL + 6, h: OC_CELL + 6, cls: 'dcv-m-ring amber hidden' }) +
      I('dcv-m-oc-mk2', OX + OC_SPECK[1] * OC_CELL - 3, OY + OC_SPECK[0] * OC_CELL - 3, '', { w: OC_CELL + 6, h: OC_CELL + 6, cls: 'dcv-m-ring amber hidden' }) +
      I('dcv-m-oc-th', OX, 176, '<span class="chip blue">大津のしきい値 t = <b>' + OC_T + '</b> → インク = ピクセル &lt; ' + OC_T + '</span>', { w: OC_C * OC_CELL, cls: 'cv-center hidden' }) +
      I('dcv-m-oc-pj', OX, OBY, '<div class="dcv-m-proj" style="grid-template-columns:repeat(' + OC_C + ',1fr)">' +
        OC_COLS.map(function (v, c) {
          return '<i class="' + (v ? '' : 'dcv-m-zero') + '"><b style="height:' + (v * OBH) + 'px"></b><em>' + v + '</em></i>';
        }).join('') + '</div>', { w: OC_C * OC_CELL, h: 7 * OBH + 16, cls: 'hidden' }) +
      I('dcv-m-oc-pl', OX, OBY + 7 * OBH + 22, '列ごとのインクピクセル数 · <b>0 = すき間</b>', { w: OC_C * OC_CELL, cls: 'label cv-center hidden' }) +
      I('dcv-m-oc-cls', 400, 22, '<div class="hd">各グリフ vs 5 つのテンプレート（B C D K O）</div><div class="dcv-m-ocols">' + OC_READ.map(ocRow).join('') + '</div>',
        { w: 376, cls: 'card purple hidden' }) +
      I('dcv-m-oc-res', 400, 204, '<span class="chip big green">テキスト = “<b>' + OC_TEXT + '</b>”</span>', { w: 376, cls: 'cv-center hidden' }) +
      I('dcv-m-oc-fl', 24, 262, '<b>CNN + CTC</b> · フレームごとに 1 記号、<b>-</b> = ブランク', { w: 752, cls: 'label hidden' }) +
      OC_F.map(function (s, i) {
        return I('dcv-m-oc-f' + i, OC_FX(i), 286, '<b>' + s + '</b><small>f' + i + '</small>', { w: OC_FW, h: 42, cls: 'dcv-m-frame ' + (s === '-' ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      I('dcv-m-oc-ctc', 24, 342, '<span class="chip amber" id="dcv-m-oc-ctct">繰り返しを統合 → <b>' + OC_MERGED.join(' ') + '</b></span>', { w: 752, cls: 'cv-center hidden' }) +
      moral('dcv-m-oc-moral', 398, 'ピクセルを整え、文字を見つけ、分類する'),
    steps: [
      { line: 2, say: '印刷された単語の小さな写真：<b>9 × 25</b> のグレーピクセルです。照明が不均一で、紙は右に行くほど暗くなります。', run: function (a) {
        a.flash('dcv-m-oc-img');
      }, wait: 2600 },
      { line: [3, 4], say: '<b>大津の方法（Otsu）</b>はすべてのしきい値を試し、暗い部分と明るい部分を最もよく分けるものを選びます：<b>t = ' + OC_T + '</b>。各ピクセルはインクか紙のどちらかになります。', run: function (a) {
        a.show('dcv-m-oc-th');
        a.text('dcv-m-oc-l1t', '二値化：インク = img &lt; ' + OC_T);
        ocAll.forEach(function (p) { a.add(ocPx(p[0], p[1]), OC_INK[p[0]][p[1]] ? 'dcv-m-pink' : 'dcv-m-ppaper'); });
      }, wait: 3000 },
      { line: [3, 4], say: '完璧ではありません。かすれたインクのピクセルが 1 つ白になり、汚れの点が 1 つ黒になりました。実際の OCR はこうしたノイズに耐える必要があります。', run: function (a) {
        a.show('dcv-m-oc-mk dcv-m-oc-mk2');
      }, wait: 2800 },
      { line: [6, 7], say: '各<b>列</b>のインクピクセルを数えます。0 の列は文字と文字のすき間です。', run: function (a) {
        a.hide('dcv-m-oc-mk dcv-m-oc-mk2 dcv-m-oc-th');
        a.show('dcv-m-oc-pj dcv-m-oc-pl');
      }, wait: 2800 },
      { line: [7, 8], say: '0 でない列の連続 1 つが 1 文字です：<b>' + OC_RUNS.length + ' 個のグリフ</b>を 7 × 5 のグリッドとして切り出します。', run: function (a) {
        range(OC_RUNS.length).forEach(function (k) { a.later(k * 200, function () { a.show('dcv-m-oc-s' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12, 14], say: '各グリフをすべてのテンプレートとピクセル単位で比較します。かすれた O でも O に対して <b>' + num(OC_READ[1][0].s) +
        '</b> のスコアになり、D の ' + num(OC_READ[1][1].s) + 'を上回ります。つなげると “<b>' + OC_TEXT + '</b>”.', run: function (a) {
        a.show('dcv-m-oc-cls');
        range(4).forEach(function (k) { a.later(150 + k * 250, function () { a.show('dcv-m-oc-r' + k); }); });
        a.later(1300, function () { a.show('dcv-m-oc-res'); });
      }, wait: 3600 },
      { line: [16, 17], say: '手書きのように文字が接していると、切り分けは失敗します。最新の OCR では CNN が行全体を<b>12 フレーム</b>として読み、各フレームが記号かブランクを出力します。', run: function (a) {
        a.add('dcv-m-oc-img dcv-m-oc-pj dcv-m-oc-pl dcv-m-oc-cls', 'dim');
        range(4).forEach(function (k) { a.add('dcv-m-oc-s' + k, 'dim'); });
        a.show('dcv-m-oc-fl'); a.show(ids('dcv-m-oc-f', OC_F.length));
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22], say: '<b>CTC</b> デコード：繰り返す記号を統合し、ブランクを取り除きます。2 つの O の間のブランクにより、2 文字として残ります。', run: function (a) {
        a.show('dcv-m-oc-ctc');
        OC_F.forEach(function (s, i) { if (!OC_KEEP[i]) a.add('dcv-m-oc-f' + i, 'dcv-m-drop'); else tone(a, 'dcv-m-oc-f' + i, 'green'); });
      }, wait: 3200 },
      { line: 23, say: '結果：切り分けなしで、再び “<b>' + OC_CTC + '</b>” になりました。ブランクで区切られていたので、2 つの O が残ります。', run: function (a) {
        a.set('dcv-m-oc-ctct', '繰り返しを統合し、ブランクを削除 → <b>' + OC_CTC + '</b>');
        tone(a, 'dcv-m-oc-ctc', 'green');
      }, wait: 3000 },
      { say: 'どの OCR システムも、手作りのルールか学習済みネットワークで、これらの処理を行います。', run: function (a) {
        a.hide('dcv-m-oc-ctc');
        a.show('dcv-m-oc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Image preprocessing ======================= */
  var PP_W = 1280, PP_H = 720, PP_S = 640, PP_K = 0.25;          /* PP_K: drawing scale, image px -> stage px */
  var PP_SC = Math.min(PP_S / PP_W, PP_S / PP_H);
  var PP_NW = Math.round(PP_W * PP_SC), PP_NH = Math.round(PP_H * PP_SC);
  var PP_TOP = Math.floor((PP_S - PP_NH) / 2), PP_LEFT = Math.floor((PP_S - PP_NW) / 2);
  var PP_BOX = [400, 200, 800, 520];
  var PP_MB = [PP_BOX[0] * PP_SC + PP_LEFT, PP_BOX[1] * PP_SC + PP_TOP, PP_BOX[2] * PP_SC + PP_LEFT, PP_BOX[3] * PP_SC + PP_TOP];
  var PP_PIX = [180, 120, 60];
  var PP_MEAN = [0.485, 0.456, 0.406], PP_STD = [0.229, 0.224, 0.225];
  var PP_01 = PP_PIX.map(function (v) { return v / 255; });
  var PP_N = PP_01.map(function (v, k) { return (v - PP_MEAN[k]) / PP_STD[k]; });
  var PP_MB0 = (PP_W * PP_H * 3 / 1e6).toFixed(2), PP_MB1 = (3 * PP_S * PP_S * 4 / 1e6).toFixed(2);
  if (PP_SC !== 0.5 || PP_NW !== 640 || PP_NH !== 360 || PP_TOP !== 140 || PP_LEFT !== 0 || PP_MB.join() !== '200,240,400,400' ||
    PP_01.map(function (v) { return num(v); }).join() !== '0.71,0.47,0.24' || PP_N.map(function (v) { return num(v); }).join() !== '0.96,0.07,−0.76' ||
    PP_MB0 !== '2.76' || PP_MB1 !== '4.92') throw new Error('image-preprocessing: data');
  var PP_OX = 24, PP_OY = 50, PP_CX = 400, PP_CY = 50;
  /* the scene in image pixels; preserveAspectRatio=none so a forced square stretches it */
  var ppArt = function () {
    return '<svg viewBox="0 0 ' + PP_W + ' ' + PP_H + '" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect width="1280" height="720" fill="#bfe0f2"/><rect y="470" width="1280" height="250" fill="#8d9aa6"/>' +
      '<rect y="580" width="1280" height="16" fill="#e8e8e8"/><circle cx="1080" cy="140" r="80" fill="#f5c84c"/>' +
      '<rect x="420" y="330" width="360" height="130" rx="28" fill="#d9453a"/>' +
      '<path d="M500 330 L560 230 L690 230 L740 330 Z" fill="#c13a31"/><path d="M528 322 L570 248 L615 248 L615 322 Z M630 322 L630 248 L680 248 L712 322 Z" fill="#cfe8f6"/>' +
      '<circle cx="520" cy="460" r="58" fill="#222"/><circle cx="520" cy="460" r="24" fill="#bbb"/>' +
      '<circle cx="690" cy="460" r="58" fill="#222"/><circle cx="690" cy="460" r="24" fill="#bbb"/></svg>';
  };
  var k4 = function (v) { return v * PP_K; };
  var ppShape = function (k, text) {
    return '<div class="dcv-m-shp hidden" id="dcv-m-pp-sh' + k + '">' + text + '</div>';
  };
  var ppPixRow = function (k, label, vals) {
    return '<div class="dcv-m-prow hidden" id="dcv-m-pp-pr' + k + '"><span class="dcv-m-pk">' + label + '</span>' +
      vals.map(function (v, c) { return '<b class="dcv-m-pv ' + ['red', 'green', 'blue'][c] + '">' + v + '</b>'; }).join('') + '</div>';
  };

  S.push({
    level: 'mid', id: 'image-preprocessing', title: 'モデルのための画像前処理', pillar: 'パイプライン', file: 'preprocess.py',
    tag: 'モデルが写真を見る前に：入力サイズに<b>レターボックス</b>し、数値を<b>正規化</b>し、<b>N, C, H, W</b> の順に並べ替えます。',
    code: [
      'import numpy as np, cv2',
      '',
      'MEAN = np.array([0.485, 0.456, 0.406])',
      'STD = np.array([0.229, 0.224, 0.225])',
      '',
      'def preprocess(bgr, size=640):',
      '    img = bgr[..., ::-1]        # BGR -> RGB',
      '    h, w = img.shape[:2]        # 720, 1280',
      '    s = min(size / w, size / h) # 0.5',
      '    nw, nh = round(w * s), round(h * s)',
      '    img = cv2.resize(img, (nw, nh))',
      '    top, left = (size-nh)//2, (size-nw)//2',
      '    c = np.full((size, size, 3), 114)',
      '    c[top:top + nh, left:left + nw] = img',
      '    x = c.astype(np.float32) / 255  # 0..1',
      '    x = (x - MEAN) / STD    # per channel',
      '    x = x.transpose(2, 0, 1)[None]  # NCHW',
      '    return np.float32(x), s, (left, top)',
      '',
      'def map_box(b, s, pad):  # photo -> model',
      '    (x1, y1, x2, y2), (l, t) = b, pad',
      '    return [x1 * s + l, y1 * s + t,',
      '            x2 * s + l, y2 * s + t]'
    ].join('\n'),
    html: svg(wire('dcv-m-pp-w', 'M 352 140 L 392 140', { cls: 'dcv-m-flow' })) +
      I('dcv-m-pp-l1', PP_OX, 26, 'カメラフレーム · <b>' + PP_W + ' × ' + PP_H + '</b>', { w: k4(PP_W), cls: 'label cv-center' }) +
      I('dcv-m-pp-orig', PP_OX, PP_OY, ppArt(), { w: k4(PP_W), h: k4(PP_H), cls: 'cv-photo' }) +
      I('dcv-m-pp-ob', PP_OX + k4(PP_BOX[0]), PP_OY + k4(PP_BOX[1]), '<span class="cv-btag cv-t-tl">car</span>',
        { w: k4(PP_BOX[2] - PP_BOX[0]), h: k4(PP_BOX[3] - PP_BOX[1]), cls: 'cv-box amber hidden' }) +
      I('dcv-m-pp-l2', PP_CX, 26, '<span id="dcv-m-pp-l2t">モデル入力 · <b>640 × 640</b></span>', { w: k4(PP_S), cls: 'label cv-center hidden' }) +
      I('dcv-m-pp-slot', PP_CX, PP_CY, '', { w: k4(PP_S), h: k4(PP_S), cls: 'dcv-m-slot hidden' }) +
      I('dcv-m-pp-st', PP_CX, PP_CY, ppArt() + '<span class="dcv-m-stamp">引き伸ばし</span>', { w: k4(PP_S), h: k4(PP_S), cls: 'cv-photo dcv-m-bad hidden' }) +
      I('dcv-m-pp-lb', PP_CX, PP_CY,
        '<span class="dcv-m-pad" style="height:' + k4(PP_TOP) + 'px">パディング ' + PP_TOP + '</span>' +
        '<span class="dcv-m-lbi" id="dcv-m-pp-lbi" style="height:' + k4(PP_NH) + 'px">' + ppArt() + '</span>' +
        '<span class="dcv-m-pad" style="height:' + k4(PP_S - PP_NH - PP_TOP) + 'px">パディング ' + (PP_S - PP_NH - PP_TOP) + '</span>',
        { w: k4(PP_S), h: k4(PP_S), cls: 'cv-photo dcv-m-lb hidden' }) +
      I('dcv-m-pp-mb', PP_CX + k4(PP_MB[0]), PP_CY + k4(PP_MB[1]), '<span class="cv-btag cv-t-bl">car</span>',
        { w: k4(PP_MB[2] - PP_MB[0]), h: k4(PP_MB[3] - PP_MB[1]), cls: 'cv-box green hidden' }) +
      I('dcv-m-pp-info', 576, 50,
        '<div class="hd">レターボックス</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i0">s = min(' + num(PP_S / PP_W, 3) + ', ' + num(PP_S / PP_H, 3) + ')</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i1">s = <b>' + PP_SC + '</b> → ' + PP_NW + ' × ' + PP_NH + '</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i2">top = (640−360)//2 = <b>' + PP_TOP + '</b></div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i3">left = <b>' + PP_LEFT + '</b> · 塗りつぶし = 114</div>',
        { w: 200, cls: 'card blue dcv-m-small hidden' }) +
      I('dcv-m-pp-bx', PP_OX, 238, '<span class="chip green">ボックス (' + PP_BOX.join(', ') + ') × ' + PP_SC + ' + (' + PP_LEFT + ', ' + PP_TOP + ') → (<b>' + PP_MB.join(', ') + '</b>)</span>',
        { w: 752, cls: 'cv-center hidden' }) +
      I('dcv-m-pp-flow', PP_OX, 238, ['BGR → RGB', 'レターボックス 640', '÷ 255', '− 平均、÷ 標準偏差', 'HWC → CHW'].map(function (t, k) {
        return '<span class="chip purple"><b>' + (k + 1) + '</b> ' + t + '</span>';
      }).join('<span class="cv-arrow">→</span>'), { w: 752, cls: 'cv-flow hidden' }) +
      I('dcv-m-pp-px', PP_OX, 276,
        '<div class="hd">1 ピクセル · R G B</div>' +
        ppPixRow(0, 'uint8', PP_PIX.map(String)) +
        ppPixRow(1, '÷ 255', PP_01.map(function (v) { return num(v); })) +
        ppPixRow(2, '(x − mean) / std', PP_N.map(function (v) { return num(v); })),
        { w: 400, cls: 'card gray hidden' }) +
      I('dcv-m-pp-sh', 444, 276,
        '<div class="hd">配列の形状</div>' +
        ppShape(0, '(720, 1280, 3) uint8 · <b>' + PP_MB0 + ' MB</b>') +
        ppShape(1, '(640, 640, 3) uint8 · レターボックス済み') +
        ppShape(2, '(1, 3, 640, 640) float32 · <b>' + PP_MB1 + ' MB</b>'),
        { w: 332, cls: 'card gray hidden' }) +
      moral('dcv-m-pp-moral', 404, 'モデルは、学習データと全く同じように準備された入力でしか正しく動かない'),
    steps: [
      { line: [5, 6, 7], say: 'カメラフレームが届きます：<b>1280 × 720</b> ピクセル、uint8 の 3 チャネルで ' + PP_MB0 + ' MB です。OpenCV は BGR で渡すので、まず RGB に入れ替えます。', run: function (a) {
        a.show('dcv-m-pp-sh'); a.show('dcv-m-pp-sh0');
      }, wait: 2800 },
      { line: 5, say: '検出器は固定の <b>640 × 640</b> の正方形を想定しています。フレームを無理やり押し込むと<b>引き伸ばされ</b>、丸い車輪が楕円になります。', run: function (a) {
        a.show('dcv-m-pp-l2 dcv-m-pp-slot dcv-m-pp-st'); a.draw('dcv-m-pp-w');
      }, wait: 3000 },
      { line: [8, 9, 10], say: '代わりに<b>レターボックス</b>を使います：s = min(640/1280, 640/720) = <b>' + PP_SC + '</b> で拡大縮小し、形を保ちます。フレームは 640 × 360 になります。', run: function (a) {
        a.hide('dcv-m-pp-st'); a.show('dcv-m-pp-info dcv-m-pp-i0 dcv-m-pp-i1');
        a.show('dcv-m-pp-lb'); a.add('dcv-m-pp-lb', 'dcv-m-nopad');
      }, wait: 3000 },
      { line: [11, 12, 13], say: '空いた部分をグレー（114）で埋めます：上下に <b>' + PP_TOP + '</b> 行ずつです。これで 640 × 640 になり、何も歪みません。', run: function (a) {
        a.rm('dcv-m-pp-lb', 'dcv-m-nopad');
        a.show('dcv-m-pp-i2 dcv-m-pp-i3 dcv-m-pp-sh1');
        a.flash('dcv-m-pp-lb');
      }, wait: 3000 },
      { line: [19, 20, 21, 22], say: 'ボックスも同じ変換に従う必要があります：s を掛けてからパディングを足します。車のボックスの位置：<b>(' + PP_MB.join(', ') + ')</b>.', run: function (a) {
        a.show('dcv-m-pp-ob');
        a.later(500, function () { a.show('dcv-m-pp-mb dcv-m-pp-bx'); });
      }, wait: 3200 },
      { line: 14, say: '次は数値です。1 つのピクセル <b>(' + PP_PIX.join(', ') + ')</b> を 255 で割り、0〜1 の浮動小数点数にします。', run: function (a) {
        a.show('dcv-m-pp-px dcv-m-pp-pr0');
        a.later(500, function () { a.show('dcv-m-pp-pr1'); });
      }, wait: 2900 },
      { line: [2, 3, 15], say: 'ImageNet の<b>平均</b>を引き、各チャネルの<b>標準偏差</b>で割って、値が 0 付近に来るようにします：<b>(' +
        PP_N.map(function (v) { return num(v); }).join(', ') + ')</b>.', run: function (a) {
        a.show('dcv-m-pp-pr2'); tone(a, 'dcv-m-pp-px', 'purple');
      }, wait: 3200 },
      { line: [16, 17], say: 'PyTorch はチャネルを先頭に置き、バッチ軸を必要とします：<b>HWC → CHW</b> にしてから N を加えます。形状は (1, 3, 640, 640)、float32、 ' + PP_MB1 + ' MB です。', run: function (a) {
        tone(a, 'dcv-m-pp-px', 'gray');
        a.show('dcv-m-pp-sh2'); tone(a, 'dcv-m-pp-sh', 'purple');
      }, wait: 3000 },
      { line: [5, 17], say: 'すべての手順を<b>1 つの関数</b>にまとめ、学習時にも提供時にも呼び出します。そうすればモデルは常に同じ種類の入力を受け取ります。', run: function (a) {
        tone(a, 'dcv-m-pp-sh', 'gray');
        a.hide('dcv-m-pp-bx'); a.show('dcv-m-pp-flow');
      }, wait: 3000 },
      { say: '「本番でモデルが悪くなった」というバグの多くはここにあります。', run: function (a) {
        a.show('dcv-m-pp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'transfer-learning': {
      facts: [
        ['特徴抽出', 'バックボーンを凍結し、新しいヘッドだけを学習する：速く、数百枚の画像でも機能する'],
        ['ファインチューニング', '一部またはすべてのブロックを凍結解除し、ヘッドより 10〜100 分の 1 の学習率で学習する'],
        ['ResNet-18', '重みは 1,170 万個。512 → 1000 のヘッドだけで、そのうち 513,000 個を占める'],
        ['経験則', 'データが少なく画像が似ている → 多く凍結する。データが多い、または画像が大きく異なる → 多く凍結解除する']
      ],
      pitfalls: [
        '事前学習済みの重みが想定するものと異なるリサイズや平均・標準偏差を使うと、気付かないうちに精度が落ちます。',
        '事前学習済みの層に大きな学習率を使うと、学んだ内容が消えてしまいます（破滅的忘却）。',
        '小さなバッチでファインチューニングすると BatchNorm の統計量がずれます。凍結した BatchNorm 層は <code>eval()</code> モードのままにします。',
        '学習可能なパラメーターだけをオプティマイザーに渡し忘れると、メモリを無駄にし、誤った層を更新することがあります。'
      ],
      uses: [
        'ラベル付き写真が少なく高価な、工場の欠陥検査や医用画像。',
        '小売の商品認識：カタログに新商品が加わっても、必要なのは新しいヘッドで、新しいネットワークではない。',
        '検出器やセグメンテーションモデルの出発点。そのバックボーンはほぼ必ず事前学習済み。'
      ],
      interview: [
        { q: '画像で転移学習がうまくいくのはなぜですか？', a: '前半の層は、エッジ、色、テクスチャのように、ほぼどんな写真にも役立つ汎用的な特徴を学習します。大きな変更が必要なのは、後半のタスク固有の層だけです。' },
        { q: 'ヘッドだけでなくネットワーク全体をファインチューニングするのはどんなときですか？', a: 'ラベル付きデータが十分にあるときや、画像が事前学習データと大きく異なるとき（例：X 線画像や衛星画像）です。小さな学習率を使い、多くの場合は上の層から順に凍結解除します。' },
        { q: 'PyTorch で層ごとに異なる学習率を使うにはどうしますか？', a: 'それぞれ独自の <code>lr</code> を持つパラメーターグループをオプティマイザーに渡します。たとえばバックボーンには小さな値、新しいヘッドにはより大きな値を使います。' }
      ]
    },

    'cv-metrics': {
      facts: [
        ['適合率（Precision）', 'TP / (TP + FP)：自分のボックスのうち正しいものの割合'],
        ['再現率（Recall）', 'TP / 実際の物体数：物体のうち見つけられたものの割合'],
        ['AP', '1 クラスの適合率–再現率曲線の下の面積（全点補間）'],
        ['COCO mAP', 'IoU しきい値 0.50、0.55 … 0.95 とすべてのクラスで平均した AP。mAP@0.5 は IoU 0.5 のみを使う']
      ],
      pitfalls: [
        'mAP@0.5 の数値と COCO mAP@[.5:.95] の数値を比較すること：別の指標です。',
        '1 つの物体に重なる重複ボックスを正解として数えること：実際の物体はそれぞれ 1 回しか対応付けられません。',
        'テストセットで運用時のしきい値を選び、そのままテスト結果を報告すること（データリーク）。',
        '1 つの平均値は弱いクラスを隠します：クラスごとの AP や、小さな物体と大きな物体の違いを必ず確認します。'
      ],
      uses: [
        '学習中に最良のチェックポイントやモデルを選ぶ。',
        '適合率と再現率のトレードオフから、本番用のスコアしきい値を選ぶ。',
        '回帰テスト：固定テストセットでの mAP が下がったらリリースを止める。'
      ],
      interview: [
        { q: '検出における真陽性とは何ですか？', a: '同じクラスの正解ボックスとの IoU がしきい値（多くは 0.5）以上で、かつその正解ボックスがよりスコアの高いボックスにまだ対応付けられていない予測ボックスです。' },
        { q: 'AP が 1 つのしきい値での適合率より優れているのはなぜですか？', a: 'すべてのスコアしきい値にわたる適合率と再現率のトレードオフ全体を要約するため、恣意的な 1 つの区切りに依存しません。' },
        { q: 'モデルの適合率は高いが再現率は低い。これは何を意味しますか？', a: '描いたボックスはたいてい正しいものの、多くの物体を見逃しています。スコアしきい値を下げる、難しい例を増やして学習する、解像度を上げる、といった方法で再現率を上げられます。' }
      ]
    },

    'ocr': {
      facts: [
        ['従来のパイプライン', '二値化 → 行と文字を見つける → 各グリフを分類'],
        ['現代のパイプライン', 'テキスト検出（ボックス）→ 認識（CNN + 系列モデル + CTC またはアテンション）'],
        ['大津の方法（Otsu）', '暗いグループと明るいグループの間の分散が最大になるしきい値を選ぶ'],
        ['CTC', '各文字がどこから始まるか知らなくても、モデルがフレームごとに 1 記号を出力できるようにする']
      ],
      pitfalls: [
        '影や不均一な照明の下では、1 つの全体しきい値はうまくいきません。適応的しきい値処理か学習済みモデルを使います。',
        '傾いた文字や回転した文字では列の投影が崩れます。先に傾きを補正します。',
        '似た文字（O/0、l/1、rn/m）には、辞書や言語モデルのような文脈が必要です。',
        '日本語や中国語は文字が数千種類あり、縦書きもあるため、はるかに大きな出力語彙が必要です。'
      ],
      uses: [
        '請求書、レシート、帳票を読み取り、構造化データにする。',
        'ナンバープレート認識や、部品のシリアル番号の読み取り。',
        'スキャンした書籍や PDF を検索可能にする。'
      ],
      interview: [
        { q: 'CTC にブランク記号が必要なのはなぜですか？', a: '本当に繰り返している文字と、複数のフレームにまたがる 1 文字を区別するためです。ブランクがないと「OO」は 1 つの「O」にまとめられてしまいます。' },
        { q: '大津の方法は何を最適化しますか？', a: 'すべてのしきい値を試し、2 つのグループ（インクと紙）ができるだけ異なるもの、つまりクラス間分散が最大になるものを選びます。' },
        { q: '店の看板の写真を読む OCR はどう作りますか？', a: 'テキスト検出器で任意の角度の単語ボックスを見つけ、それぞれを切り出してまっすぐに補正し、多くのフォントや実写真で学習した認識モデル（CNN + CTC または Transformer）にかけます。' }
      ]
    },

    'image-preprocessing': {
      facts: [
        ['レターボックス', 'min(target / w, target / h) で拡大縮小してから、目標サイズまでパディングする。縦横比は保たれる'],
        ['ImageNet の統計量', '平均 (0.485, 0.456, 0.406)、標準偏差 (0.229, 0.224, 0.225)。255 で割った後に適用する'],
        ['レイアウト', 'OpenCV / NumPy: H, W, C · PyTorch: N, C, H, W'],
        ['メモリ', '(1, 3, 640, 640) float32 = 1 枚あたり 4.92 MB。元の 720p フレームのほぼ 2 倍']
      ],
      pitfalls: [
        'モデルが RGB で学習されたのに、BGR → RGB の変換を忘れること。',
        '学習時と提供時で異なるリサイズ方法を使うこと（例：引き伸ばしとレターボックス）。',
        '予測ボックスを写真に戻すときに、パディングを除いてスケールで割るのを忘れること。',
        '2 つのチームがそれぞれ相手がやったと思い込み、正規化を 2 回行う、または 1 回も行わないこと。'
      ],
      uses: [
        'すべての推論サービス：学習時と全く同じ前処理を 1 つの共有関数にまとめる。',
        '前処理を GPU 上に移すことが多いエクスポートパイプライン（ONNX、TensorRT）。',
        '正規化の前にデータ拡張を行う、学習用のデータローダー。'
      ],
      interview: [
        { q: '正方形に直接リサイズせず、レターボックスするのはなぜですか？', a: '引き伸ばすと物体の形が変わり、モデルは学習時に見たことのない歪んだ物体を見ることになります。レターボックスは縦横比を保ち、パディングを加えるだけです。' },
        { q: '平均と標準偏差で正規化するのはなぜですか？', a: '各チャネルを 0 付近に、同程度の広がりでそろえるので学習が安定します。また、事前学習済みの重みはそのように準備された入力を想定しています。' },
        { q: '640 × 640 の入力上で予測されたボックスを、写真の座標に戻すにはどうしますか？', a: 'パディング（left、top）を引いてから、スケール s で割ります：x = (x′ − left) / s、y = (y′ − top) / s。' }
      ]
    }
  });
})();
