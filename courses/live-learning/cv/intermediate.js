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
    { k: 'conv1', n: conv(3, 64, 7) + bn(64), f: 'edges' },
    { k: 'layer1', n: layer(64, 64), f: 'textures' },
    { k: 'layer2', n: layer(64, 128), f: 'patterns' },
    { k: 'layer3', n: layer(128, 256), f: 'parts' },
    { k: 'layer4', n: layer(256, 512), f: 'objects' },
    { k: 'fc', n: 512 * 1000 + 1000, f: 'classes' }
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
    { k: 'from scratch', v: 0.41, t: 'red' },
    { k: 'frozen + new head', v: 0.86, t: 'blue' },
    { k: '+ fine-tune layer4', v: 0.93, t: 'green' }
  ];
  var TL_X = function (k) { return 100 + k * 96; };
  var tlBlock = function (b, k) {
    return I('dcv-m-tl-b' + k, TL_X(k), 70,
      '<span class="dcv-m-tag hidden" id="dcv-m-tl-fz' + k + '">frozen</span>' +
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
    level: 'mid', id: 'transfer-learning', title: 'Transfer Learning', pillar: 'Training', file: 'finetune.py',
    tag: 'Start from a network that already learned to see, swap its head and <b>fine-tune</b> it on a few hundred photos.',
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
      I('dcv-m-tl-pre', 24, 16, 'ResNet-18 · ImageNet · <b>' + big(TL_TOTAL) + '</b> weights', { cls: 'chip blue hidden' }) +
      I('dcv-m-tl-task', 446, 16, 'new task: 300 photos, 3 classes', { cls: 'chip amber hidden' }) +
      I('dcv-m-tl-in', 24, 93, tlApple, { w: 64, h: 64, cls: 'cv-photo hidden' }) +
      TL_B.map(tlBlock).join('') +
      TL_B.map(function (b, k) {
        return I('dcv-m-tl-f' + k, TL_X(k), 188, b.f, { w: 84, cls: 'label cv-center hidden' });
      }).join('') +
      I('dcv-m-tl-out', 680, 108, '<span id="dcv-m-tl-ot">1000 classes</span>', { w: 100, cls: 'chip purple dcv-m-outc hidden' }) +
      I('dcv-m-tl-tr', 24, 236,
        '<div class="hd">trainable weights</div>' +
        '<span class="cv-track dcv-m-trk"><b id="dcv-m-tl-trb"></b></span>' +
        '<div class="dcv-m-trv" id="dcv-m-tl-trv">·</div>', { w: 360, cls: 'card gray hidden' }) +
      I('dcv-m-tl-acc', 404, 236,
        '<div class="hd">validation accuracy · 300 photos</div>' + TL_ACC.map(tlAccRow).join(''), { w: 372, cls: 'card gray hidden' }) +
      moral('dcv-m-tl-moral', 398, 'Reuse what a big model learned; train only what your task needs'),
    steps: [
      { line: [1, 3, 4], say: 'Start from <b>ResNet-18</b>, already trained on about 1.3 million ImageNet photos: <b>' + big(TL_TOTAL) + '</b> weights.', run: function (a) {
        a.show('dcv-m-tl-pre dcv-m-tl-in dcv-m-tl-out');
        a.show(tlBlocks); a.draw(tlWires); a.draw('dcv-m-tl-wo');
      }, wait: 2600 },
      { line: [3, 4], say: 'Each block learned richer features: early blocks find <b>edges and textures</b>, later ones <b>parts and objects</b>.', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 220, function () { a.show('dcv-m-tl-f' + k); }); });
      }, wait: 2800 },
      { line: 10, say: 'New task: sort apples into <b>ripe, unripe, bruised</b> with only <b>300</b> photos. Trained from scratch, the net reaches just <b>' +
        Math.round(TL_ACC[0].v * 100) + '%</b>.', run: function (a) {
        a.show('dcv-m-tl-task dcv-m-tl-acc');
        tlAcc(a, 0);
      }, wait: 3000 },
      { line: 9, say: 'Swap the last layer: <b>fc 512 → 1000</b> becomes <b>512 → 3</b>, from ' + big(TL_B[5].n) + ' weights to just <b>' + big(TL_HEAD) + '</b>.', run: function (a) {
        a.text('dcv-m-tl-bn5', 'fc<br>512→3'); a.set('dcv-m-tl-bp5', short(TL_HEAD));
        a.text('dcv-m-tl-ot', '3 classes'); a.text('dcv-m-tl-f5', 'ripe · unripe · bruised');
        tone(a, 'dcv-m-tl-b5 dcv-m-tl-out', 'green');
        a.show('dcv-m-tl-f5'); a.flash('dcv-m-tl-b5');
      }, wait: 2900 },
      { line: [6, 7], say: 'Freeze the backbone with <code>requires_grad = False</code>. Only <b>' + big(TL_HEAD) + '</b> of ' + big(TL_NEW) +
        ' weights will learn: <b>' + TL_P1.toFixed(2) + '%</b>.', run: function (a) {
        range(5).forEach(function (k) { a.add('dcv-m-tl-b' + k, 'dcv-m-frozen'); a.show('dcv-m-tl-fz' + k); });
        a.show('dcv-m-tl-tr');
        tlTrain(a, TL_HEAD, TL_P1.toFixed(2), 'blue');
      }, wait: 3000 },
      { line: [12, 13], say: 'Train only the head for 5 epochs. The frozen features are so useful that accuracy jumps to <b>' + Math.round(TL_ACC[1].v * 100) + '%</b>.', run: function (a) {
        a.add('dcv-m-tl-b5', 'glow');
        a.send('dcv-m-tl-b5', 'dcv-m-tl-acc', 'train head', '');
        a.later(600, function () { tlAcc(a, 1); });
      }, wait: 2900 },
      { line: [15, 16, 17], say: '<b>Unfreeze</b> the last block so its object-level features can adapt to apples: now <b>' + big(TL_FT) + '</b> weights learn (' +
        TL_P2.toFixed(1) + '%).', run: function (a) {
        a.rm('dcv-m-tl-b5', 'glow');
        a.rm('dcv-m-tl-b4', 'dcv-m-frozen'); a.hide('dcv-m-tl-fz4');
        tone(a, 'dcv-m-tl-b4', 'amber'); a.flash('dcv-m-tl-b4');
        tlTrain(a, TL_FT, TL_P2.toFixed(1), 'amber');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22, 23], say: 'Give the pretrained block a <b>10× smaller learning rate</b>, so it adjusts gently instead of forgetting. Accuracy: <b>' +
        Math.round(TL_ACC[2].v * 100) + '%</b>.', run: function (a) {
        a.show('dcv-m-tl-lr4 dcv-m-tl-lr5');
        a.later(500, function () { tlAcc(a, 2); a.add('dcv-m-tl-a2', 'dcv-m-best'); });
      }, wait: 3200 },
      { say: 'Little data is enough when the features come ready-made.', run: function (a) {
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
      ticks + '<text x="' + PX(0.5) + '" y="266" class="dcv-m-axl" text-anchor="middle">recall</text>' +
      '<text x="14" y="' + PY(0.5) + '" class="dcv-m-axl" text-anchor="middle" transform="rotate(-90 14 ' + PY(0.5) + ')">precision</text></svg>';
  })();

  S.push({
    level: 'mid', id: 'cv-metrics', title: 'Detection Metrics: Precision, Recall, mAP', pillar: 'Evaluation', file: 'evaluate.py',
    tag: 'Match each predicted box to a real one, count <b>hits and false alarms</b>, and sum them into one score: <b>mAP</b>.',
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
      I('dcv-m-mt-l1', MX, 30, '<span id="dcv-m-mt-l1t">test photo · <b>4 people</b> (ground truth)</span>', { w: 330, cls: 'label cv-center' }) +
      MT_GT.map(mtGt).join('') + MT_D.map(mtDet).join('') +
      I('dcv-m-mt-h', 372, 60,
        '<span class="dcv-m-c0">box</span><span class="dcv-m-c1">score</span><span class="dcv-m-c2">best IoU</span>' +
        '<span class="dcv-m-c3">match</span><span class="dcv-m-c4">P</span><span class="dcv-m-c5">R</span>', { w: 404, h: 26, cls: 'dcv-m-thead hidden' }) +
      MT_D.map(mtRow).join('') +
      I('dcv-m-mt-cut', 372, MT_RY(MT_K) - 3, '<span>score ≥ 0.65</span>', { w: 404, cls: 'dcv-m-cut hidden' }) +
      I('dcv-m-mt-op', 372, 300,
        '<div class="hd">confidence threshold 0.65 → keep top ' + MT_K + '</div>' +
        '<div class="dcv-m-eq">precision = 3 / 4 = <b>' + num(MT[MT_K - 1].p) + '</b> · recall = 3 / 4 = <b>' + num(MT[MT_K - 1].r) + '</b></div>',
        { w: 404, cls: 'card blue hidden' }) +
      I('dcv-m-mt-ap', 372, 300,
        '<div class="hd">average precision at IoU 0.5</div>' +
        '<div class="dcv-m-eq">AP person = <b>' + num(MT_A.ap, 3) + '</b> · AP car = <b>' + num(MT_AC, 3) + '</b></div>' +
        '<div class="dcv-m-eq dcv-m-map hidden" id="dcv-m-mt-map">mAP@0.5 = (' + num(MT_A.ap, 3) + ' + ' + num(MT_AC, 3) + ') / 2 = <b>' + num(MT_MAP, 3) + '</b></div>',
        { w: 404, cls: 'card purple hidden' }) +
      moral('dcv-m-mt-moral', 400, 'Precision: are my boxes right? Recall: did I find them all? AP: both, at every threshold'),
    steps: [
      { line: 12, say: 'A test photo with <b>4 people</b>. Their hand-drawn <b>ground-truth</b> boxes are the answer key.', run: function (a) {
        a.show(ids('dcv-m-mt-g', 4));
      }, wait: 2400 },
      { line: [2, 12], say: 'The detector returns <b>6 boxes</b> with scores. Evaluation walks through them from the highest score down.', run: function (a) {
        a.show(ids('dcv-m-mt-d', 6));
        a.show('dcv-m-mt-h'); a.show(ids('dcv-m-mt-r', 6));
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 9], say: 'Each box takes the real box it overlaps most. IoU ≥ 0.5 and not yet used → a <b>true positive</b> (TP): d0 and d1.', run: function (a) {
        mtMark(a, 0); mtMark(a, 1);
      }, wait: 3000 },
      { line: [6, 7], say: 'd2 overlaps gt2 by only <b>' + MT[2].iou.toFixed(2) + '</b>: badly placed, so it is a <b>false positive</b> (FP). d3 fits gt2 well: TP.', run: function (a) {
        mtMark(a, 2); mtMark(a, 3);
        a.flash('dcv-m-mt-d2', 'shake');
      }, wait: 3000 },
      { line: [7, 8], say: 'd4 overlaps gt0 by ' + MT[4].iou.toFixed(2) + ', but gt0 is <b>already taken</b> by d0: a duplicate counts as FP. d5 finds the last person.', run: function (a) {
        mtMark(a, 4); mtMark(a, 5);
        a.add('dcv-m-mt-g0', 'dcv-m-hit');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'Walk down the list keeping running totals. <b>Precision</b> = TP ÷ boxes so far; <b>recall</b> = TP ÷ 4 people.', run: function (a) {
        a.rm('dcv-m-mt-g0', 'dcv-m-hit');
        range(6).forEach(function (k) { a.later(k * 180, function () { mtShowPR(a, k); }); });
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'A deployed model needs one <b>score threshold</b>. At 0.65 it keeps 4 boxes: precision <b>' + num(MT[MT_K - 1].p) +
        '</b>, recall <b>' + num(MT[MT_K - 1].r) + '</b>.', run: function (a) {
        a.show('dcv-m-mt-cut dcv-m-mt-op');
        range(6).forEach(function (k) { if (k >= MT_K) { a.add('dcv-m-mt-r' + k, 'dim'); a.add('dcv-m-mt-d' + k, 'cv-gone'); } });
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 22], say: 'AP scores <b>every</b> threshold at once: plot precision against recall and take the area under the curve: <b>' + num(MT_A.ap, 3) + '</b>.', run: function (a) {
        a.hide('dcv-m-mt-cut dcv-m-mt-op');
        range(6).forEach(function (k) { a.rm('dcv-m-mt-r' + k, 'dim'); a.rm('dcv-m-mt-d' + k, 'cv-gone'); });
        a.hide(ids('dcv-m-mt-g', 4)); a.hide(ids('dcv-m-mt-d', 6)); a.hide('dcv-m-mt-ph');
        a.text('dcv-m-mt-l1t', 'precision–recall curve · <b>person</b>');
        a.show('dcv-m-mt-pl dcv-m-mt-ap');
      }, wait: 3400 },
      { line: 23, say: 'Repeat for every class and average: person ' + num(MT_A.ap, 3) + ', car ' + num(MT_AC, 3) + ' → <b>mAP@0.5 = ' + num(MT_MAP, 3) + '</b>.', run: function (a) {
        a.show('dcv-m-mt-map'); a.flash('dcv-m-mt-ap');
      }, wait: 3200 },
      { say: 'One number to compare detectors, built from simple counts.', run: function (a) {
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
      '<span class="dcv-m-osc">match <b>' + num(sc[0].s) + '</b><br>next: ' + sc[1].k + ' ' + num(sc[1].s) + '</span></div>';
  };
  var OC_FW = 56, OC_FX = function (i) { return 44 + i * (OC_FW + 4); };

  S.push({
    level: 'mid', id: 'ocr', title: 'OCR: Reading Text in Images', pillar: 'Text', file: 'ocr.py',
    tag: 'Turn a photo of text into characters: <b>binarise</b>, cut into glyphs, <b>classify</b> each one — or let CTC skip the cutting.',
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
      I('dcv-m-oc-l1', OX, 22, '<span id="dcv-m-oc-l1t">label.png · 9 × 25 gray pixels</span>', { w: OC_C * OC_CELL, cls: 'label cv-center' }) +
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
      I('dcv-m-oc-th', OX, 176, '<span class="chip blue">Otsu threshold t = <b>' + OC_T + '</b> → ink if pixel &lt; ' + OC_T + '</span>', { w: OC_C * OC_CELL, cls: 'cv-center hidden' }) +
      I('dcv-m-oc-pj', OX, OBY, '<div class="dcv-m-proj" style="grid-template-columns:repeat(' + OC_C + ',1fr)">' +
        OC_COLS.map(function (v, c) {
          return '<i class="' + (v ? '' : 'dcv-m-zero') + '"><b style="height:' + (v * OBH) + 'px"></b><em>' + v + '</em></i>';
        }).join('') + '</div>', { w: OC_C * OC_CELL, h: 7 * OBH + 16, cls: 'hidden' }) +
      I('dcv-m-oc-pl', OX, OBY + 7 * OBH + 22, 'ink pixels per column · <b>0 = gap</b>', { w: OC_C * OC_CELL, cls: 'label cv-center hidden' }) +
      I('dcv-m-oc-cls', 400, 22, '<div class="hd">each glyph vs 5 templates (B C D K O)</div><div class="dcv-m-ocols">' + OC_READ.map(ocRow).join('') + '</div>',
        { w: 376, cls: 'card purple hidden' }) +
      I('dcv-m-oc-res', 400, 204, '<span class="chip big green">text = “<b>' + OC_TEXT + '</b>”</span>', { w: 376, cls: 'cv-center hidden' }) +
      I('dcv-m-oc-fl', 24, 262, '<b>CNN + CTC</b> · one symbol per frame, <b>-</b> = blank', { w: 752, cls: 'label hidden' }) +
      OC_F.map(function (s, i) {
        return I('dcv-m-oc-f' + i, OC_FX(i), 286, '<b>' + s + '</b><small>f' + i + '</small>', { w: OC_FW, h: 42, cls: 'dcv-m-frame ' + (s === '-' ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      I('dcv-m-oc-ctc', 24, 342, '<span class="chip amber" id="dcv-m-oc-ctct">merge repeats → <b>' + OC_MERGED.join(' ') + '</b></span>', { w: 752, cls: 'cv-center hidden' }) +
      moral('dcv-m-oc-moral', 398, 'Clean the pixels, find the characters, then classify them'),
    steps: [
      { line: 2, say: 'A tiny photo of a printed word: <b>9 × 25</b> gray pixels. The light is uneven: the paper gets darker to the right.', run: function (a) {
        a.flash('dcv-m-oc-img');
      }, wait: 2600 },
      { line: [3, 4], say: '<b>Otsu</b> tries every threshold and picks the one that best splits dark from light: <b>t = ' + OC_T + '</b>. Each pixel becomes ink or paper.', run: function (a) {
        a.show('dcv-m-oc-th');
        a.text('dcv-m-oc-l1t', 'binary: ink = img &lt; ' + OC_T);
        ocAll.forEach(function (p) { a.add(ocPx(p[0], p[1]), OC_INK[p[0]][p[1]] ? 'dcv-m-pink' : 'dcv-m-ppaper'); });
      }, wait: 3000 },
      { line: [3, 4], say: 'Not perfect: one faded ink pixel turned white, and a speck of dirt turned black. Real OCR must survive this noise.', run: function (a) {
        a.show('dcv-m-oc-mk dcv-m-oc-mk2');
      }, wait: 2800 },
      { line: [6, 7], say: 'Count ink pixels in each <b>column</b>. Columns with 0 are the gaps between letters.', run: function (a) {
        a.hide('dcv-m-oc-mk dcv-m-oc-mk2 dcv-m-oc-th');
        a.show('dcv-m-oc-pj dcv-m-oc-pl');
      }, wait: 2800 },
      { line: [7, 8], say: 'Each run of non-zero columns is one character: <b>' + OC_RUNS.length + ' glyphs</b>, cut out as 7 × 5 grids.', run: function (a) {
        range(OC_RUNS.length).forEach(function (k) { a.later(k * 200, function () { a.show('dcv-m-oc-s' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12, 14], say: 'Compare each glyph with every template, pixel by pixel. The faded O still scores <b>' + num(OC_READ[1][0].s) +
        '</b> for O, ahead of D at ' + num(OC_READ[1][1].s) + '. Joined: “<b>' + OC_TEXT + '</b>”.', run: function (a) {
        a.show('dcv-m-oc-cls');
        range(4).forEach(function (k) { a.later(150 + k * 250, function () { a.show('dcv-m-oc-r' + k); }); });
        a.later(1300, function () { a.show('dcv-m-oc-res'); });
      }, wait: 3600 },
      { line: [16, 17], say: 'Cutting fails when letters touch, as in handwriting. Modern OCR lets a CNN read the whole line as <b>12 frames</b>, each giving a symbol or a blank.', run: function (a) {
        a.add('dcv-m-oc-img dcv-m-oc-pj dcv-m-oc-pl dcv-m-oc-cls', 'dim');
        range(4).forEach(function (k) { a.add('dcv-m-oc-s' + k, 'dim'); });
        a.show('dcv-m-oc-fl'); a.show(ids('dcv-m-oc-f', OC_F.length));
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22], say: '<b>CTC</b> decoding: merge repeated symbols, then drop the blanks. The blank between the two O’s keeps them as two letters.', run: function (a) {
        a.show('dcv-m-oc-ctc');
        OC_F.forEach(function (s, i) { if (!OC_KEEP[i]) a.add('dcv-m-oc-f' + i, 'dcv-m-drop'); else tone(a, 'dcv-m-oc-f' + i, 'green'); });
      }, wait: 3200 },
      { line: 23, say: 'Result: “<b>' + OC_CTC + '</b>” again, with no cutting. Two O’s survive because a blank separated them.', run: function (a) {
        a.set('dcv-m-oc-ctct', 'merge repeats, drop blanks → <b>' + OC_CTC + '</b>');
        tone(a, 'dcv-m-oc-ctc', 'green');
      }, wait: 3000 },
      { say: 'Every OCR system does these jobs, by hand-made rules or a trained network.', run: function (a) {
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
    level: 'mid', id: 'image-preprocessing', title: 'Image Preprocessing for Models', pillar: 'Pipeline', file: 'preprocess.py',
    tag: 'Before a model sees a photo: <b>letterbox</b> it to the input size, <b>normalise</b> the numbers and reorder to <b>N, C, H, W</b>.',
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
      I('dcv-m-pp-l1', PP_OX, 26, 'camera frame · <b>' + PP_W + ' × ' + PP_H + '</b>', { w: k4(PP_W), cls: 'label cv-center' }) +
      I('dcv-m-pp-orig', PP_OX, PP_OY, ppArt(), { w: k4(PP_W), h: k4(PP_H), cls: 'cv-photo' }) +
      I('dcv-m-pp-ob', PP_OX + k4(PP_BOX[0]), PP_OY + k4(PP_BOX[1]), '<span class="cv-btag cv-t-tl">car</span>',
        { w: k4(PP_BOX[2] - PP_BOX[0]), h: k4(PP_BOX[3] - PP_BOX[1]), cls: 'cv-box amber hidden' }) +
      I('dcv-m-pp-l2', PP_CX, 26, '<span id="dcv-m-pp-l2t">model input · <b>640 × 640</b></span>', { w: k4(PP_S), cls: 'label cv-center hidden' }) +
      I('dcv-m-pp-slot', PP_CX, PP_CY, '', { w: k4(PP_S), h: k4(PP_S), cls: 'dcv-m-slot hidden' }) +
      I('dcv-m-pp-st', PP_CX, PP_CY, ppArt() + '<span class="dcv-m-stamp">stretched</span>', { w: k4(PP_S), h: k4(PP_S), cls: 'cv-photo dcv-m-bad hidden' }) +
      I('dcv-m-pp-lb', PP_CX, PP_CY,
        '<span class="dcv-m-pad" style="height:' + k4(PP_TOP) + 'px">pad ' + PP_TOP + '</span>' +
        '<span class="dcv-m-lbi" id="dcv-m-pp-lbi" style="height:' + k4(PP_NH) + 'px">' + ppArt() + '</span>' +
        '<span class="dcv-m-pad" style="height:' + k4(PP_S - PP_NH - PP_TOP) + 'px">pad ' + (PP_S - PP_NH - PP_TOP) + '</span>',
        { w: k4(PP_S), h: k4(PP_S), cls: 'cv-photo dcv-m-lb hidden' }) +
      I('dcv-m-pp-mb', PP_CX + k4(PP_MB[0]), PP_CY + k4(PP_MB[1]), '<span class="cv-btag cv-t-bl">car</span>',
        { w: k4(PP_MB[2] - PP_MB[0]), h: k4(PP_MB[3] - PP_MB[1]), cls: 'cv-box green hidden' }) +
      I('dcv-m-pp-info', 576, 50,
        '<div class="hd">letterbox</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i0">s = min(' + num(PP_S / PP_W, 3) + ', ' + num(PP_S / PP_H, 3) + ')</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i1">s = <b>' + PP_SC + '</b> → ' + PP_NW + ' × ' + PP_NH + '</div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i2">top = (640−360)//2 = <b>' + PP_TOP + '</b></div>' +
        '<div class="dcv-m-il hidden" id="dcv-m-pp-i3">left = <b>' + PP_LEFT + '</b> · fill = 114</div>',
        { w: 200, cls: 'card blue dcv-m-small hidden' }) +
      I('dcv-m-pp-bx', PP_OX, 238, '<span class="chip green">box (' + PP_BOX.join(', ') + ') × ' + PP_SC + ' + (' + PP_LEFT + ', ' + PP_TOP + ') → (<b>' + PP_MB.join(', ') + '</b>)</span>',
        { w: 752, cls: 'cv-center hidden' }) +
      I('dcv-m-pp-flow', PP_OX, 238, ['BGR → RGB', 'letterbox 640', '÷ 255', '− mean, ÷ std', 'HWC → CHW'].map(function (t, k) {
        return '<span class="chip purple"><b>' + (k + 1) + '</b> ' + t + '</span>';
      }).join('<span class="cv-arrow">→</span>'), { w: 752, cls: 'cv-flow hidden' }) +
      I('dcv-m-pp-px', PP_OX, 276,
        '<div class="hd">one pixel · R G B</div>' +
        ppPixRow(0, 'uint8', PP_PIX.map(String)) +
        ppPixRow(1, '÷ 255', PP_01.map(function (v) { return num(v); })) +
        ppPixRow(2, '(x − mean) / std', PP_N.map(function (v) { return num(v); })),
        { w: 400, cls: 'card gray hidden' }) +
      I('dcv-m-pp-sh', 444, 276,
        '<div class="hd">array shape</div>' +
        ppShape(0, '(720, 1280, 3) uint8 · <b>' + PP_MB0 + ' MB</b>') +
        ppShape(1, '(640, 640, 3) uint8 · letterboxed') +
        ppShape(2, '(1, 3, 640, 640) float32 · <b>' + PP_MB1 + ' MB</b>'),
        { w: 332, cls: 'card gray hidden' }) +
      moral('dcv-m-pp-moral', 404, 'The model only works on inputs prepared exactly like its training data'),
    steps: [
      { line: [5, 6, 7], say: 'A camera frame arrives: <b>1280 × 720</b> pixels, 3 channels of uint8, ' + PP_MB0 + ' MB. OpenCV gives it as BGR, so first swap to RGB.', run: function (a) {
        a.show('dcv-m-pp-sh'); a.show('dcv-m-pp-sh0');
      }, wait: 2800 },
      { line: 5, say: 'The detector expects a fixed <b>640 × 640</b> square. Forcing the frame into it <b>stretches</b> it: round wheels become ovals.', run: function (a) {
        a.show('dcv-m-pp-l2 dcv-m-pp-slot dcv-m-pp-st'); a.draw('dcv-m-pp-w');
      }, wait: 3000 },
      { line: [8, 9, 10], say: '<b>Letterbox</b> instead: scale by s = min(640/1280, 640/720) = <b>' + PP_SC + '</b>, keeping the shape. The frame becomes 640 × 360.', run: function (a) {
        a.hide('dcv-m-pp-st'); a.show('dcv-m-pp-info dcv-m-pp-i0 dcv-m-pp-i1');
        a.show('dcv-m-pp-lb'); a.add('dcv-m-pp-lb', 'dcv-m-nopad');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'Pad the empty space with gray (114): <b>' + PP_TOP + '</b> rows on top and bottom. Now it is 640 × 640 and nothing is distorted.', run: function (a) {
        a.rm('dcv-m-pp-lb', 'dcv-m-nopad');
        a.show('dcv-m-pp-i2 dcv-m-pp-i3 dcv-m-pp-sh1');
        a.flash('dcv-m-pp-lb');
      }, wait: 3000 },
      { line: [19, 20, 21, 22], say: 'Boxes must follow the same change: multiply by s, then add the padding. The car box lands at <b>(' + PP_MB.join(', ') + ')</b>.', run: function (a) {
        a.show('dcv-m-pp-ob');
        a.later(500, function () { a.show('dcv-m-pp-mb dcv-m-pp-bx'); });
      }, wait: 3200 },
      { line: 14, say: 'Now the numbers. One pixel, <b>(' + PP_PIX.join(', ') + ')</b>, becomes floats from 0 to 1 by dividing by 255.', run: function (a) {
        a.show('dcv-m-pp-px dcv-m-pp-pr0');
        a.later(500, function () { a.show('dcv-m-pp-pr1'); });
      }, wait: 2900 },
      { line: [2, 3, 15], say: 'Subtract the ImageNet <b>mean</b> and divide by the <b>std</b> of each channel, so values sit around 0: <b>(' +
        PP_N.map(function (v) { return num(v); }).join(', ') + ')</b>.', run: function (a) {
        a.show('dcv-m-pp-pr2'); tone(a, 'dcv-m-pp-px', 'purple');
      }, wait: 3200 },
      { line: [16, 17], say: 'PyTorch wants channels first and a batch axis: <b>HWC → CHW</b>, then add N. Shape (1, 3, 640, 640), float32, ' + PP_MB1 + ' MB.', run: function (a) {
        tone(a, 'dcv-m-pp-px', 'gray');
        a.show('dcv-m-pp-sh2'); tone(a, 'dcv-m-pp-sh', 'purple');
      }, wait: 3000 },
      { line: [5, 17], say: 'Put every step in <b>one function</b> and call it in training and in serving, so the model always sees the same kind of input.', run: function (a) {
        tone(a, 'dcv-m-pp-sh', 'gray');
        a.hide('dcv-m-pp-bx'); a.show('dcv-m-pp-flow');
      }, wait: 3000 },
      { say: 'Most “the model got worse in production” bugs live here.', run: function (a) {
        a.show('dcv-m-pp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'transfer-learning': {
      facts: [
        ['Feature extraction', 'Freeze the backbone, train only a new head: fast, works with a few hundred images'],
        ['Fine-tuning', 'Unfreeze some or all blocks with a learning rate 10–100× smaller than for the head'],
        ['ResNet-18', '11.7 M weights; the 512 → 1000 head alone is 513,000 of them'],
        ['Rule of thumb', 'Little data and similar images → freeze more; lots of data or very different images → unfreeze more']
      ],
      pitfalls: [
        'Using a different resize or mean/std than the pretrained weights expect quietly costs accuracy.',
        'A high learning rate on pretrained layers wipes out what they learned (catastrophic forgetting).',
        'BatchNorm statistics drift when you fine-tune with tiny batches; keep frozen BatchNorm layers in <code>eval()</code> mode.',
        'Forgetting to give the optimizer only the trainable parameters wastes memory and can update the wrong layers.'
      ],
      uses: [
        'Factory defect inspection and medical imaging, where labelled photos are few and costly.',
        'Retail product recognition: a new catalogue item needs a new head, not a new network.',
        'Starting point for detectors and segmenters, whose backbones are almost always pretrained.'
      ],
      interview: [
        { q: 'Why does transfer learning work for images?', a: 'Early layers learn general features such as edges, colours and textures that are useful for almost any photo. Only the later, task-specific layers need much change.' },
        { q: 'When would you fine-tune the whole network instead of only the head?', a: 'When you have plenty of labelled data or your images differ a lot from the pretraining data (for example X-rays or satellite images). Use a small learning rate and often unfreeze from the top down.' },
        { q: 'How do you use different learning rates for different layers in PyTorch?', a: 'Pass parameter groups to the optimizer, each with its own <code>lr</code>, for example a small one for the backbone and a larger one for the new head.' }
      ]
    },

    'cv-metrics': {
      facts: [
        ['Precision', 'TP / (TP + FP): how many of my boxes are right'],
        ['Recall', 'TP / number of real objects: how many objects I found'],
        ['AP', 'Area under the precision–recall curve for one class (all-point interpolation)'],
        ['COCO mAP', 'AP averaged over IoU thresholds 0.50, 0.55 … 0.95 and over all classes; mAP@0.5 uses IoU 0.5 only']
      ],
      pitfalls: [
        'Comparing an mAP@0.5 number with a COCO mAP@[.5:.95] number: they are different metrics.',
        'Counting duplicate boxes on one object as hits; each real object can be matched only once.',
        'Choosing the deployment threshold from the test set, then reporting test results with it (data leak).',
        'One average hides weak classes: always look at per-class AP and at small vs large objects.'
      ],
      uses: [
        'Picking the best checkpoint or model during training.',
        'Choosing a score threshold for production from the precision–recall trade-off.',
        'Regression tests: block a release when mAP on a fixed test set drops.'
      ],
      interview: [
        { q: 'What counts as a true positive in detection?', a: 'A predicted box whose IoU with a ground-truth box of the same class is at least the threshold (often 0.5), and that ground truth has not already been matched by a higher-scoring box.' },
        { q: 'Why is AP better than precision at one threshold?', a: 'It summarises the whole precision–recall trade-off across all score thresholds, so it does not depend on one arbitrary cut-off.' },
        { q: 'Your model has high precision but low recall. What does that mean?', a: 'The boxes it draws are usually right, but it misses many objects. Lowering the score threshold, training on more hard examples or using higher resolution can raise recall.' }
      ]
    },

    'ocr': {
      facts: [
        ['Classic pipeline', 'binarise → find lines and characters → classify each glyph'],
        ['Modern pipeline', 'text detection (boxes) → recognition (CNN + sequence model + CTC or attention)'],
        ['Otsu', 'Picks the threshold that maximises the variance between the dark and light groups'],
        ['CTC', 'Lets a model output one symbol per frame without knowing where each character starts']
      ],
      pitfalls: [
        'One global threshold fails under shadows or uneven light; use adaptive thresholding or a learned model.',
        'Skewed or rotated text breaks column projections; deskew first.',
        'Look-alike characters (O/0, l/1, rn/m) need context, such as a dictionary or a language model.',
        'Japanese and Chinese have thousands of characters and vertical text, so they need a much bigger output vocabulary.'
      ],
      uses: [
        'Reading invoices, receipts and forms into structured data.',
        'Licence plate recognition and reading serial numbers on parts.',
        'Making scanned books and PDFs searchable.'
      ],
      interview: [
        { q: 'Why does CTC need a blank symbol?', a: 'To separate real repeated letters from one letter that spans several frames. Without a blank, “OO” would collapse into a single “O”.' },
        { q: 'What does Otsu’s method optimise?', a: 'It tries every threshold and picks the one that makes the two groups (ink and paper) as different as possible, that is, maximises the between-class variance.' },
        { q: 'How would you build OCR for photos of shop signs?', a: 'Use a text detector to find word boxes at any angle, crop and straighten each one, then run a recognition model (CNN + CTC or a transformer) trained on many fonts and real photos.' }
      ]
    },

    'image-preprocessing': {
      facts: [
        ['Letterbox', 'Scale by min(target / w, target / h), then pad to the target size; aspect ratio is kept'],
        ['ImageNet stats', 'mean (0.485, 0.456, 0.406), std (0.229, 0.224, 0.225), applied after dividing by 255'],
        ['Layouts', 'OpenCV / NumPy: H, W, C · PyTorch: N, C, H, W'],
        ['Memory', '(1, 3, 640, 640) float32 = 4.92 MB per image, almost 2× the raw 720p frame']
      ],
      pitfalls: [
        'Forgetting BGR → RGB when the model was trained on RGB.',
        'Training with one resize method and serving with another (for example stretch vs letterbox).',
        'Mapping predicted boxes back to the photo without removing the padding and dividing by the scale.',
        'Normalising twice, or not at all, when two teams each assume the other one did it.'
      ],
      uses: [
        'Every inference service: put the exact training preprocessing in one shared function.',
        'Export pipelines (ONNX, TensorRT) where preprocessing is often moved onto the GPU.',
        'Data loaders for training, where augmentations run before normalisation.'
      ],
      interview: [
        { q: 'Why letterbox instead of resizing straight to a square?', a: 'Stretching changes object shapes, so the model sees distorted objects it never saw in training. Letterboxing keeps the aspect ratio and only adds padding.' },
        { q: 'Why normalise with a mean and std?', a: 'It centres each channel near 0 with similar spread, which makes training stable, and pretrained weights expect inputs prepared that way.' },
        { q: 'How do you turn a box predicted on the 640 × 640 input back into photo coordinates?', a: 'Subtract the padding (left, top), then divide by the scale s: x = (x′ − left) / s, y = (y′ − top) / s.' }
      ]
    }
  });
})();
