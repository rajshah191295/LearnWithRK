/* Computer Vision track — advanced lessons: YOLO, feature matching + homography, CLIP.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (boxes, keypoints, the homography,
 * cosine similarities), and every step sets its end state explicitly, so fast-forward (a.instant)
 * lands on the same picture as live playback. No runtime randomness.
 * CSS for these scenes lives in advanced.css (xc-*). */
(function () {
  'use strict';
  var I = LL.item, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var on = function (a, x) { a.rm(x, 'xc-off'); };
  var off = function (a, x) { a.add(x, 'xc-off'); };
  /* an SVG layer painted above the items that come before it in the markup */
  var layer = function (inner) {
    return '<svg class="wires xc-top" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' + inner + '</svg>';
  };

  var S = [];

  /* ======================= 1. YOLO single-shot detection ======================= */
  var YX = 24, YY = 60, YW = 294, YG = 7, YC = YW / YG;          /* 7 x 7 grid, 42 px cells */
  var YSB = 2, YNC = 20, YDEP = YSB * 5 + YNC;                     /* 2*5 + 20 = 30 */
  var YNUM = YG * YG * YDEP, YBOX = YG * YG * YSB;                 /* 1470 numbers, 98 boxes */
  /* the 5 boxes that survive the score filter, sorted by score (image px, x1 y1 x2 y2) */
  var YK = [
    { c: 'dog', b: [42, 137, 168, 241], o: 0.90, p: 0.94, t: 'amber' },
    { c: 'car', b: [179, 116, 283, 178], o: 0.85, p: 0.93, t: 'blue' },
    { c: 'dog', b: [34, 143, 160, 247], o: 0.55, p: 0.88, t: 'amber' },
    { c: 'car', b: [186, 120, 292, 184], o: 0.45, p: 0.80, t: 'blue' },
    { c: 'dog', b: [50, 128, 172, 236], o: 0.40, p: 0.85, t: 'amber' }
  ];
  YK.forEach(function (k) { k.s = k.o * k.p; });
  var yArea = function (r) { return (r[2] - r[0]) * (r[3] - r[1]); };
  var yIoU = function (p, q) {
    var ix = Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])), iy = Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
    return ix * iy / (yArea(p) + yArea(q) - ix * iy);
  };
  /* greedy NMS over the sorted list */
  var YNMS = (function () {
    var res = [], kept = [];
    YK.forEach(function (k, i) {
      var hit = -1;
      kept.forEach(function (j) { if (hit < 0 && YK[j].c === k.c && yIoU(YK[j].b, k.b) > 0.45) hit = j; });
      if (hit < 0) { kept.push(i); res.push({ keep: true }); } else res.push({ keep: false, by: hit, iou: yIoU(YK[hit].b, k.b) });
    });
    return res;
  })();
  if (YNMS.filter(function (r) { return r.keep; }).length !== 2) throw new Error('yolo: nms');
  /* the dog box comes from cell (row 4, col 2): its centre and size, as the cell predicts them */
  var YA = YK[0].b, YAC = [(YA[0] + YA[2]) / 2, (YA[1] + YA[3]) / 2];        /* (105, 189) */
  var Y_CELL = [Math.floor(YAC[1] / YC), Math.floor(YAC[0] / YC)];            /* [4, 2] */
  var Y_REL = [(YAC[0] - Y_CELL[1] * YC) / YC, (YAC[1] - Y_CELL[0] * YC) / YC, (YA[2] - YA[0]) / YW, (YA[3] - YA[1]) / YW];
  var YD = YK[1].b, YDC = [(YD[0] + YD[2]) / 2, (YD[1] + YD[3]) / 2];
  var Y_CELL2 = [Math.floor(YDC[1] / YC), Math.floor(YDC[0] / YC)];           /* [3, 5] */
  if (Y_CELL[0] !== 4 || Y_CELL[1] !== 2 || YDEP !== 30 || YNUM !== 1470 || YBOX !== 98) throw new Error('yolo: arithmetic');
  /* other (low-score) candidates, drawn faintly as a sample of the 98 */
  var YF = [[10, 20, 90, 80], [120, 30, 200, 110], [200, 10, 280, 70], [20, 200, 110, 280], [150, 190, 260, 270], [90, 90, 170, 150],
    [230, 200, 290, 280], [6, 118, 70, 180], [170, 60, 250, 120], [62, 230, 150, 290], [240, 62, 290, 112], [112, 150, 200, 222]];
  var Y_ART =
    '<rect width="294" height="150" fill="#bfe3f7"/><rect y="150" width="294" height="144" fill="#8fcf7a"/>' +
    '<rect y="150" width="294" height="36" fill="#9aa1a8"/><path d="M 0 168 H 294" stroke="#f4f4f4" stroke-width="2" stroke-dasharray="12 10"/>' +
    '<circle cx="258" cy="40" r="18" fill="#ffd23f"/><ellipse cx="70" cy="44" rx="30" ry="9" fill="#fff" opacity=".85"/>' +
    /* car (box 179..283 x 116..178) */
    '<path d="M 200 138 L 214 120 L 250 120 L 264 138 Z" fill="#c9302c"/>' +
    '<path d="M 206 136 L 216 124 L 230 124 L 230 136 Z M 234 136 L 234 124 L 248 124 L 258 136 Z" fill="#cfe8f7"/>' +
    '<rect x="182" y="136" width="98" height="30" rx="8" fill="#e04a3f"/>' +
    '<circle cx="206" cy="168" r="10" fill="#22252c"/><circle cx="258" cy="168" r="10" fill="#22252c"/>' +
    '<circle cx="206" cy="168" r="4" fill="#c4c9d2"/><circle cx="258" cy="168" r="4" fill="#c4c9d2"/>' +
    /* dog (box 42..168 x 137..241) */
    '<path d="M 150 198 Q 166 184 164 164" stroke="#8a5530" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<rect x="78" y="208" width="11" height="32" rx="4" fill="#8a5530"/><rect x="134" y="208" width="11" height="32" rx="4" fill="#8a5530"/>' +
    '<ellipse cx="112" cy="200" rx="44" ry="22" fill="#a0673a"/>' +
    '<circle cx="66" cy="166" r="22" fill="#a0673a"/><ellipse cx="52" cy="168" rx="8" ry="17" fill="#7a4a28"/>' +
    '<ellipse cx="84" cy="174" rx="12" ry="9" fill="#a0673a"/><circle cx="94" cy="172" r="4.5" fill="#222"/><circle cx="70" cy="158" r="3.2" fill="#222"/>';
  var yGrid = (function () {
    var d = '';
    for (var k = 1; k < YG; k++) d += 'M ' + k * YC + ' 0 V ' + YW + ' M 0 ' + k * YC + ' H ' + YW + ' ';
    return '<path id="yo-grid" class="xc-gridl xc-off" d="' + d + '"/>';
  })();
  var yCellRect = function (id, rc, tn) {
    return '<rect id="' + id + '" class="xc-cellhl ' + tn + ' xc-off" x="' + rc[1] * YC + '" y="' + rc[0] * YC + '" width="' + YC + '" height="' + YC + '"/>';
  };
  var yDot = function (id, p, tn) { return '<circle id="' + id + '" class="xc-ctr ' + tn + ' xc-off" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>'; };
  var yBox = function (id, b, tn, cls, tag) {
    return I(id, YX + b[0], YY + b[1], tag ? '<span class="xc-btag" id="' + id + 't">' + tag + '</span>' : '',
      { w: b[2] - b[0], h: b[3] - b[1], cls: 'xc-box ' + tn + ' ' + (cls || '') + ' hidden' });
  };
  var yRow = function (k, i) {
    return '<div class="xc-row" id="yo-r' + i + '"><span class="xc-dot ' + k.t + '"></span><span class="xc-rn">' + k.c + '</span>' +
      '<span class="xc-rc">' + f2(k.o) + ' × ' + f2(k.p) + ' = <b>' + f2(k.s) + '</b></span><em id="yo-e' + i + '"></em></div>';
  };
  var yMark = function (a, i) {
    var r = YNMS[i];
    a.rm('yo-r' + i, 'xc-keep xc-drop');
    if (r.keep) { a.add('yo-r' + i, 'xc-keep'); a.text('yo-e' + i, '✓ keep'); a.rm('yo-k' + i, 'xc-gone'); }
    else { a.add('yo-r' + i, 'xc-drop'); a.text('yo-e' + i, '✗ IoU ' + f2(r.iou)); a.add('yo-k' + i, 'xc-gone'); }
  };
  var Y_ALLK = ids('yo-k', YK.length), Y_FAINT = ids('yo-f', YF.length);

  S.push({
    id: 'yolo', title: 'YOLO Single-Shot Detection', pillar: 'Detection', file: 'yolo.py',
    tag: '<b>You Only Look Once</b>: a grid of cells predicts every box and class in a single forward pass.',
    code: [
      'import torch',
      'from torchvision.ops import nms',
      '',
      'S, B, C = 7, 2, 20   # grid, boxes, classes',
      'img = torch.rand(1, 3, 448, 448)',
      'out = model(img)     # ONE forward pass',
      'out = out.view(S, S, B * 5 + C)',
      'print(out.shape)     # (7, 7, 30)',
      '',
      'cell = out[4, 2]     # row 4, col 2',
      'x, y, w, h, obj = cell[0:5]   # box 1',
      'x2, y2, w2, h2, obj2 = cell[5:10]',
      'probs = cell[10:]    # 20 class probs',
      '# x, y: centre offset inside the cell',
      '# w, h: fraction of the whole image',
      '',
      'boxes, scores = decode(out)  # 98 boxes',
      '# score = obj * P(class | object)',
      'keep = scores > 0.25         # filter',
      'boxes, scores = boxes[keep], scores[keep]',
      'final = nms(boxes, scores, 0.45)',
      'print(len(final))    # 2: dog, car'
    ].join('\n'),
    html: LL.svg() +
      I('yo-img', YX, YY, '<svg viewBox="0 0 294 294" width="294" height="294">' + Y_ART + yGrid +
        yCellRect('yo-hc0', Y_CELL, 'amber') + yCellRect('yo-hc1', Y_CELL2, 'blue') +
        yDot('yo-dc0', YAC, 'amber') + yDot('yo-dc1', YDC, 'blue') + '</svg>', { w: YW, h: YW, cls: 'xc-photo' }) +
      YF.map(function (b, k) { return yBox('yo-f' + k, b, 'gray', 'xc-cand'); }).join('') +
      YK.map(function (k, i) { return yBox('yo-k' + i, k.b, k.t, '', i < 2 ? k.c + ' ' + f2(k.s) : ''); }).join('') +
      I('yo-cap', YX, YY + YW + 8, '448 × 448 input, one look', { w: YW, cls: 'label xc-center' }) +
      I('yo-pipe', 344, 56, '<span class="chip">448×448×3</span><span class="xc-arr">→</span>' +
        '<span class="chip purple">CNN · 1 pass</span><span class="xc-arr">→</span><span class="chip amber" id="yo-pout">7×7×30</span>',
        { w: 436, cls: 'xc-flow hidden' }) +
      I('yo-vec', 344, 104,
        '<div class="hd">out[4, 2] · one cell = ' + YDEP + ' numbers</div>' +
        '<div class="xc-strip">' + range(YDEP).map(function (k) { return '<i class="' + (k < 5 ? 'blue' : k < 10 ? 'purple' : 'amber') + '"></i>'; }).join('') + '</div>' +
        '<div class="xc-leg"><span class="blue">box 1</span><span class="purple">box 2</span><span class="amber">20 class probs</span></div>' +
        '<div class="field"><i>box 1</i><b>x ' + f2(Y_REL[0]) + ' y ' + f2(Y_REL[1]) + ' w ' + f2(Y_REL[2]) + ' h ' + f2(Y_REL[3]) + ' obj ' + f2(YK[0].o) + '</b></div>' +
        '<div class="field"><i>box 2</i><b>obj 0.15 (low)</b></div>' +
        '<div class="field"><i>classes</i><b>dog ' + f2(YK[0].p) + ' · cat 0.03 · … (20)</b></div>', { w: 436, cls: 'card blue hidden' }) +
      I('yo-shape', 344, 306,
        '<div class="hd">output tensor</div>' +
        '<div class="xc-mono">S × S × (B·5 + C)<br>= 7 × 7 × (2·5 + 20) = 7 × 7 × 30 = <b>' + YNUM.toLocaleString('en-US') + '</b> numbers</div>',
        { w: 436, cls: 'card amber hidden' }) +
      I('yo-score', 344, 104,
        '<div class="hd">score = obj × P(class) · keep &gt; 0.25</div>' + YK.map(yRow).join('') +
        '<div class="xc-note">the other ' + (YBOX - YK.length) + ' boxes score &lt; 0.25 → dropped</div>', { w: 436, cls: 'card gray hidden' }) +
      I('yo-cmp', 344, 104,
        '<div class="hd">one-stage vs two-stage</div><div class="xc-cmp">' +
        '<div class="gray"><i><b>Two-stage</b> · Faster R-CNN</i><span>1. propose ~300 regions</span><span>2. classify + refine each</span><span>accurate, slower (~7 fps)</span></div>' +
        '<div class="green"><i><b>One-stage</b> · YOLO</i><span>1 pass over a dense grid</span><span>boxes + classes together</span><span>real-time (YOLOv1 45 fps)</span></div>' +
        '</div>', { w: 436, cls: 'card purple hidden' }) +
      moral(398, 'YOLO: one pass, an S×S grid of box + class predictions, then filter and NMS'),
    steps: [
      { line: [4, 5], say: 'YOLO looks at the whole image <b>once</b>: a single CNN forward pass predicts everything.', run: function (a) {
        a.show('yo-pipe'); a.flash('yo-img');
      }, wait: 2400 },
      { line: 3, say: 'The image is split into a <b>7 × 7 grid</b>; the cell holding an object\'s <b>centre</b> is responsible for it.', run: function (a) {
        on(a, 'yo-grid');
        a.later(600, function () { on(a, 'yo-hc0 yo-hc1 yo-dc0 yo-dc1'); });
        a.text('yo-cap', 'S = 7 → 49 cells of 64 × 64 px');
      }, wait: 2900 },
      { line: [9, 10, 11, 12, 13, 14], say: 'Each cell predicts <b>B = 2</b> boxes (x, y, w, h, objectness) plus <b>20</b> class probabilities.', run: function (a) {
        a.show('yo-vec');
        a.later(600, function () { a.show('yo-k0'); a.text('yo-k0t', 'box 1'); });
      }, wait: 3200 },
      { line: [3, 6, 7], say: 'So the output tensor is S × S × (B·5 + C) = 7 × 7 × 30 = <b>1,470</b> numbers.', run: function (a) {
        a.show('yo-shape'); a.flash('yo-pout');
      }, wait: 2900 },
      { line: 16, say: 'All 49 cells predict at the same time: 7 × 7 × 2 = <b>98</b> candidate boxes.', run: function (a) {
        off(a, 'yo-hc0 yo-hc1 yo-dc0 yo-dc1');
        a.add(Y_ALLK, 'xc-cand');
        Y_FAINT.concat(Y_ALLK.slice(1)).forEach(function (id, k) { a.later(k * 70, function () { a.show(id); }); });
        a.text('yo-cap', '98 candidate boxes (17 drawn)');
      }, wait: 2900 },
      { line: [17, 18, 19], say: 'Score = objectness × class probability; keeping scores &gt; 0.25 leaves <b>5</b> of 98 boxes.', run: function (a) {
        a.hide(Y_FAINT.concat(['yo-vec', 'yo-shape']));
        a.rm(Y_ALLK, 'xc-cand');
        a.text('yo-k0t', 'dog ' + f2(YK[0].s));
        a.show('yo-score');
        a.text('yo-cap', '5 boxes with score &gt; 0.25');
      }, wait: 3100 },
      { line: 20, say: 'NMS keeps the best box per object and drops overlaps (IoU &gt; 0.45): <b>dog 0.85</b>, <b>car 0.79</b>.', run: function (a) {
        range(YK.length).forEach(function (i) { a.later(i * 300, function () { yMark(a, i); }); });
        a.text('yo-cap', '2 final detections');
        tone(a, 'yo-score', 'green');
      }, wait: 3300 },
      { line: [5, 21], say: 'Two-stage detectors propose regions first, then classify each; YOLO does both in <b>one shot</b>.', run: function (a) {
        a.hide('yo-score'); a.show('yo-cmp');
      }, wait: 3200 },
      { say: 'One look, one tensor: fast enough for real-time video.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Feature matching & homography ======================= */
  var FQX = 30, FQY = 90, FQW = 150, FQH = 200;        /* query image (book.png, 150 x 200) */
  var FSX = 240, FSY = 60, FSW = 320, FSH = 260;       /* scene image (desk.png, 320 x 260) */
  var F_DST = [[95, 40], [225, 62], [218, 226], [84, 214]];   /* where the book's corners land in the scene */
  var F_SRC = [[0, 0], [FQW, 0], [FQW, FQH], [0, FQH]];
  /* solve the 8 homography unknowns (h33 = 1) from the 4 corner correspondences */
  var FH = (function () {
    var A = [], b = [];
    F_SRC.forEach(function (s, k) {
      var x = s[0], y = s[1], u = F_DST[k][0], v = F_DST[k][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    });
    var n = 8, i, r, c;
    for (i = 0; i < n; i++) {
      var p = i;
      for (r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t;
      for (r = i + 1; r < n; r++) {
        var f = A[r][i] / A[i][i];
        for (c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    var h = [];
    for (i = n - 1; i >= 0; i--) { var s = b[i]; for (c = i + 1; c < n; c++) s -= A[i][c] * h[c]; h[i] = s / A[i][i]; }
    return h;
  })();
  var fH = function (p) {
    var w = FH[6] * p[0] + FH[7] * p[1] + 1;
    return [(FH[0] * p[0] + FH[1] * p[1] + FH[2]) / w, (FH[3] * p[0] + FH[4] * p[1] + FH[5]) / w];
  };
  /* 12 keypoints on the book cover: 0-8 match correctly, 9-11 get wrong matches on clutter */
  var FK = [[12, 12], [24, 24], [126, 40], [75, 54], [99, 80], [55, 128], [96, 132], [124, 160], [138, 188], [51, 80], [30, 170], [80, 170]];
  var FC = [[250, 182], [290, 232], [18, 190], [58, 234]];   /* clutter keypoints: mug, plant pot */
  var FM_TO = FK.map(function (p, k) { return k === 9 ? FC[0] : k === 10 ? FC[2] : k === 11 ? FC[3] : fH(p); });
  var F_RATIO_DROP = [10, 11], F_OUT = 9;
  var F_GOOD = range(12).filter(function (k) { return F_RATIO_DROP.indexOf(k) < 0; });          /* 10 */
  var F_IN = F_GOOD.filter(function (k) { return k !== F_OUT; });                               /* 9 */
  var F_ERR = (function () { var q = fH(FK[F_OUT]), t = FM_TO[F_OUT]; return Math.round(Math.hypot(q[0] - t[0], q[1] - t[1])); })();
  if (F_GOOD.length !== 10 || F_IN.length !== 9 || !(F_ERR > 5)) throw new Error('feature-matching: data');
  var fq = function (p) { return [FQX + p[0], FQY + p[1]]; };
  var fs = function (p) { return [FSX + p[0], FSY + p[1]]; };
  var F_ART =
    '<rect width="150" height="200" fill="#f3e6c4"/>' +
    '<rect x="12" y="12" width="126" height="176" fill="none" stroke="#2b2f3a" stroke-width="3"/>' +
    '<rect x="24" y="24" width="102" height="16" fill="#2b2f3a"/>' +
    '<polygon points="75,54 99,80 75,106 51,80" fill="#d64545"/>' +
    '<polygon points="55,128 80,170 30,170" fill="#2f6fd6"/>' +
    '<rect x="96" y="132" width="28" height="28" fill="#2f9e57"/>' +
    '<rect x="96" y="168" width="28" height="5" fill="#2b2f3a"/>';
  var F_SCENE =
    '<rect width="320" height="260" fill="#e7e1d3"/><rect y="226" width="320" height="34" fill="#b98b5a"/>' +
    '<rect x="250" y="182" width="40" height="50" rx="4" fill="#5b7fa6"/><path d="M 290 192 q 18 4 0 26" stroke="#5b7fa6" stroke-width="6" fill="none"/>' +
    '<path d="M 38 190 q -24 -30 -10 -60 M 38 190 q 2 -40 22 -54 M 38 190 q -10 -20 -30 -24" stroke="#3f8f4a" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<rect x="18" y="190" width="40" height="44" rx="3" fill="#b5553c"/>';
  var fMat = 'matrix3d(' + [FH[0], FH[3], 0, FH[6], FH[1], FH[4], 0, FH[7], 0, 0, 1, 0, FH[2], FH[5], 0, 1].join(',') + ')';
  var fLine = function (k) { var p = fq(FK[k]), q = fs(FM_TO[k]); return wire('fm-l' + k, 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1), { marker: 'none', cls: 'xc-mline' }); };
  var fKp = function (id, p) { return '<circle id="' + id + '" class="xc-kp xc-off" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.5"/>'; };
  var F_KQ = ids('fm-q', 12), F_KS = ids('fm-s', 12).concat(ids('fm-c', 4)), F_L = ids('fm-l', 12);
  var F_OUTLINE = F_DST.map(function (p) { var q = fs(p); return q[0] + ',' + q[1]; }).join(' ');
  var fNum = function (v) { return Math.abs(v) < 0.01 ? v.toExponential(1).replace('-', '−') : (Math.abs(v) >= 10 ? v.toFixed(1) : f2(v)).replace('-', '−'); };
  var F_SAMP1 = [9, 1, 5, 7], F_SAMP2 = [0, 3, 6, 8];
  var fSamp = function (a, list) { a.rm(F_L, 'xc-samp'); a.add(list.map(function (k) { return 'fm-l' + k; }), 'xc-samp'); };

  S.push({
    id: 'feature-matching', title: 'Feature Matching & Homography', pillar: 'Geometry', file: 'match.py',
    tag: 'Find the same points in two photos, throw away bad matches, and solve the <b>homography</b> that maps one view onto the other.',
    code: [
      'import cv2',
      'import numpy as np',
      '',
      "img1 = cv2.imread('book.png', 0)   # query",
      "img2 = cv2.imread('desk.png', 0)   # scene",
      'orb = cv2.ORB_create(nfeatures=500)',
      'kp1, des1 = orb.detectAndCompute(img1, None)',
      'kp2, des2 = orb.detectAndCompute(img2, None)',
      '',
      'bf = cv2.BFMatcher(cv2.NORM_HAMMING)',
      'pairs = bf.knnMatch(des1, des2, k=2)',
      'good = [m for m, n in pairs',
      '        if m.distance < 0.75 * n.distance]',
      '',
      'src = np.float32(',
      '    [kp1[m.queryIdx].pt for m in good])',
      'dst = np.float32(',
      '    [kp2[m.trainIdx].pt for m in good])',
      'H, mask = cv2.findHomography(',
      '    src, dst, cv2.RANSAC, 5.0)',
      'print(int(mask.sum()), len(good))  # 9 10',
      '',
      'h, w = img1.shape',
      'box = np.float32([[0, 0], [w, 0],',
      '                  [w, h], [0, h]])',
      'outline = cv2.perspectiveTransform(',
      '    box.reshape(-1, 1, 2), H)',
      'cv2.polylines(img2, [np.int32(outline)],',
      '              True, 255, 3)   # draw it'
    ].join('\n'),
    html: LL.svg() +
      I('fm-qi', FQX, FQY, '<svg viewBox="0 0 150 200" width="150" height="200">' + F_ART + '</svg>', { w: FQW, h: FQH, cls: 'xc-photo' }) +
      I('fm-si', FSX, FSY, '<svg viewBox="0 0 320 260" width="320" height="260">' + F_SCENE + '</svg>' +
        '<div class="xc-warp" style="transform:' + fMat + '"><svg viewBox="0 0 150 200" width="150" height="200">' + F_ART + '</svg></div>',
        { w: FSW, h: FSH, cls: 'xc-photo' }) +
      I('fm-ql', FQX, FQY + FQH + 6, 'query · book.png', { w: FQW, cls: 'label xc-center' }) +
      I('fm-sl', FSX, FSY + FSH + 6, 'scene · desk.png (new angle)', { w: FSW, cls: 'label xc-center' }) +
      layer(
        '<polygon id="fm-out" class="xc-outline xc-off" points="' + F_OUTLINE + '"/>' +
        range(12).map(fLine).join('') +
        FK.map(function (p, k) { return fKp('fm-q' + k, fq(p)); }).join('') +
        FK.map(function (p, k) { return fKp('fm-s' + k, fs(fH(p))); }).join('') +
        FC.map(function (p, k) { return fKp('fm-c' + k, fs(p)); }).join('')) +
      I('fm-orb', 578, 60,
        '<div class="hd">ORB features</div>' +
        '<div class="field"><i>keypoints</i><b>12 · 16</b></div>' +
        '<div class="xc-mono xc-sm">FAST corners +<br>rotated BRIEF<br>32 bytes = <b>256 bits</b><br>compare: Hamming</div>',
        { w: 204, cls: 'card amber hidden' }) +
      I('fm-rat', 578, 60,
        '<div class="hd">ratio test</div>' +
        '<div class="xc-mono xc-sm">keep if d1 &lt; 0.75 · d2</div>' +
        '<div class="xc-row xc-keep"><span class="xc-mono xc-sm">diamond top<br>18 &lt; 0.75·52 = 39</span><em>✓</em></div>' +
        '<div class="xc-row xc-drop"><span class="xc-mono xc-sm">triangle corner<br>44 &gt; 0.75·49 = 36.75</span><em>✗</em></div>' +
        '<div class="xc-note">similar corners → unsure</div>',
        { w: 204, cls: 'card blue hidden' }) +
      I('fm-ran', 578, 60,
        '<div class="hd">RANSAC</div>' +
        '<div class="xc-mono xc-sm">repeat: pick 4 matches<br>→ fit H → count matches<br>with error &lt; 5 px</div>' +
        '<div class="xc-row" id="fm-it1"><span class="xc-mono xc-sm">has 1 bad match</span><em>4</em></div>' +
        '<div class="xc-row hidden" id="fm-it2"><span class="xc-mono xc-sm">4 clean matches</span><em>9 ★</em></div>',
        { w: 204, cls: 'card purple hidden' }) +
      I('fm-h', 578, 60,
        '<div class="hd">H · 3×3, 8 DOF</div>' +
        '<div class="xc-mat">' + FH.concat([1]).map(function (v) { return '<span>' + fNum(v) + '</span>'; }).join('') + '</div>' +
        '<div class="xc-row xc-keep"><span class="xc-mono xc-sm">inliers</span><em>' + F_IN.length + ' / ' + F_GOOD.length + '</em></div>' +
        '<div class="xc-row xc-drop"><span class="xc-mono xc-sm">outlier error ' + F_ERR + ' px</span><em>✗</em></div>',
        { w: 204, cls: 'card green hidden' }) +
      I('fm-cor', 578, 60,
        '<div class="hd">corners · warped by H</div>' +
        F_SRC.map(function (p, k) { var q = fH(p); return '<div class="field"><i>(' + p[0] + ', ' + p[1] + ')</i><b>→ (' + Math.round(q[0]) + ', ' + Math.round(q[1]) + ')</b></div>'; }).join(''),
        { w: 204, cls: 'card green hidden' }) +
      I('fm-stats', FQX, 356,
        '<span class="chip amber hidden" id="fm-st0">keypoints 12 | 16</span>' +
        '<span class="chip blue hidden" id="fm-st1">matches 12</span>' +
        '<span class="chip purple hidden" id="fm-st2">ratio test → 10</span>' +
        '<span class="chip green hidden" id="fm-st3">RANSAC inliers 9</span>', { w: 750, cls: 'xc-flow xc-left' }) +
      moral(398, 'Keypoints → descriptors → ratio test → RANSAC homography'),
    steps: [
      { line: [3, 4], say: 'The same book in two photos: straight-on (query) and at an angle on a cluttered desk.', run: function (a) {
        a.flash('fm-qi'); a.flash('fm-si');
      }, wait: 2400 },
      { line: [5, 6, 7], say: 'ORB finds corner-like <b>keypoints</b> and gives each one a 256-bit binary <b>descriptor</b>.', run: function (a) {
        a.show('fm-orb fm-st0');
        F_KQ.forEach(function (id, k) { a.later(k * 60, function () { on(a, id); }); });
        F_KS.forEach(function (id, k) { a.later(300 + k * 60, function () { on(a, id); }); });
      }, wait: 3000 },
      { line: [9, 10], say: 'The brute-force matcher pairs each query descriptor with its nearest ones by <b>Hamming distance</b>.', run: function (a) {
        a.hide('fm-orb'); a.show('fm-st1');
        F_L.forEach(function (id, k) { a.later(k * 120, function () { a.draw(id); }); });
      }, wait: 3000 },
      { line: [11, 12], say: '<b>Ratio test</b>: keep a match only if it clearly beats the runner-up (d1 &lt; 0.75·d2): 12 → 10.', run: function (a) {
        a.show('fm-rat fm-st2');
        F_RATIO_DROP.forEach(function (k) { a.add('fm-l' + k, 'xc-cut'); });
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18, 19], say: '<b>RANSAC</b> fits H to 4 random matches and counts how many land within <b>5 px</b>; the best guess wins.', run: function (a) {
        a.hide('fm-rat fm-it2'); a.show('fm-ran');
        fSamp(a, F_SAMP1);
        a.later(1300, function () { fSamp(a, F_SAMP2); a.show('fm-it2'); a.add('fm-it2', 'xc-keep'); });
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'The best H agrees with <b>9 of 10</b> matches; the one wrong match is ' + F_ERR + ' px off, so it is dropped.', run: function (a) {
        a.hide('fm-ran'); a.show('fm-h fm-st3');
        a.rm(F_L, 'xc-samp');
        F_IN.forEach(function (k) { a.add('fm-l' + k, 'xc-in'); });
        a.add('fm-l' + F_OUT, 'xc-bad');
        a.later(900, function () { a.add('fm-l' + F_OUT, 'xc-cut'); });
      }, wait: 3200 },
      { line: [22, 23, 24, 25, 26, 27, 28], say: 'Warp the query\'s 4 corners with H: the outline lands exactly on the book in the new view.', run: function (a) {
        a.hide('fm-h'); a.show('fm-cor');
        off(a, F_KS.concat(F_KQ)); a.add(F_L, 'xc-faint');
        on(a, 'fm-out');
      }, wait: 3200 },
      { say: 'This is how panoramas stitch and AR pins content to a page.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. CLIP: image–text embeddings ======================= */
  var thumb = function (kind, w) {
    var b = '<svg viewBox="0 0 60 60" width="' + w + '" height="' + w + '">';
    if (kind === 'cat') b += '<rect width="60" height="60" fill="#f5d9a8"/><polygon points="14,22 18,6 28,18" fill="#e08a3c"/><polygon points="46,22 42,6 32,18" fill="#e08a3c"/>' +
      '<circle cx="30" cy="32" r="18" fill="#e08a3c"/><circle cx="23" cy="29" r="2.6" fill="#222"/><circle cx="37" cy="29" r="2.6" fill="#222"/>' +
      '<polygon points="27,36 33,36 30,39" fill="#7a3b1c"/><path d="M 12 38 L 24 37 M 12 43 L 24 40 M 48 38 L 36 37 M 48 43 L 36 40" stroke="#5a3320" stroke-width="1"/>';
    else if (kind === 'dog') b += '<rect width="60" height="60" fill="#cfe6c4"/><circle cx="30" cy="32" r="17" fill="#b07a48"/>' +
      '<ellipse cx="13" cy="32" rx="6" ry="13" fill="#6e4526"/><ellipse cx="47" cy="32" rx="6" ry="13" fill="#6e4526"/>' +
      '<ellipse cx="30" cy="40" rx="9" ry="7" fill="#d9b48a"/><circle cx="30" cy="37" r="3" fill="#222"/>' +
      '<circle cx="24" cy="28" r="2.4" fill="#222"/><circle cx="36" cy="28" r="2.4" fill="#222"/>';
    else if (kind === 'car') b += '<rect width="60" height="60" fill="#cfe3f5"/><rect y="44" width="60" height="16" fill="#9aa1a8"/>' +
      '<path d="M 16 32 L 22 22 L 40 22 L 46 32 Z" fill="#c9302c"/><rect x="8" y="30" width="44" height="13" rx="4" fill="#e04a3f"/>' +
      '<circle cx="18" cy="44" r="5" fill="#22252c"/><circle cx="42" cy="44" r="5" fill="#22252c"/>';
    else b += '<rect width="60" height="60" fill="#d8ecf7"/><rect y="48" width="60" height="12" fill="#8fcf7a"/>' +
      '<rect x="27" y="34" width="6" height="16" fill="#7a5230"/><circle cx="30" cy="24" r="14" fill="#3f9a4a"/><circle cx="21" cy="30" r="9" fill="#4caf50"/><circle cx="39" cy="30" r="9" fill="#4caf50"/>';
    return b + '</svg>';
  };
  var CB = ['cat', 'dog', 'car', 'tree'];
  var C_TXT = ['a cat', 'a dog', 'a red car', 'a tree'];
  var CM = [[0.31, 0.21, 0.08, 0.10], [0.20, 0.33, 0.09, 0.12], [0.07, 0.10, 0.29, 0.11], [0.11, 0.13, 0.12, 0.30]];
  var C_SCALE = 100;
  var cSoft = function (row) {
    var m = Math.max.apply(null, row), e = row.map(function (v) { return Math.exp(C_SCALE * (v - m)); });
    var t = e.reduce(function (s, v) { return s + v; }, 0);
    return e.map(function (v) { return v / t; });
  };
  var C_P0 = cSoft(CM[0]);                                   /* row 0 → p(diag) ≈ 1.00 */
  var CZ = ['cat', 'dog', 'car'], CZS = [0.291, 0.265, 0.182];
  var CZP = cSoft(CZS);                                      /* [0.9308, 0.0691, 0.0000] */
  if (f2(CZP[0]) !== '0.93' || f2(CZP[1]) !== '0.07' || f2(CZP[2]) !== '0.00') throw new Error('clip: softmax');
  CM.forEach(function (r, i) { r.forEach(function (v, j) { if (i !== j && v >= r[i]) throw new Error('clip: diagonal'); }); });
  /* 2-D sketch of the shared space: unit circle, each pair (image ■, text ●) at nearby angles */
  var CO = [625, 200], CR = 104;
  var CANG = [[22, 32], [80, 92], [196, 208], [288, 300]];
  var cPt = function (deg, r) { var t = deg * Math.PI / 180; return [CO[0] + (r || CR) * Math.cos(t), CO[1] - (r || CR) * Math.sin(t)]; };
  var cMark = function (k) {
    var pi = cPt(CANG[k][0]), pt = cPt(CANG[k][1]), pl = cPt((CANG[k][0] + CANG[k][1]) / 2, CR + 24);
    return '<g id="cp-pt' + k + '" class="xc-off xc-g">' +
      '<rect class="xc-pi" x="' + (pi[0] - 6).toFixed(1) + '" y="' + (pi[1] - 6).toFixed(1) + '" width="12" height="12" rx="2"/>' +
      '<circle class="xc-pt" cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="6.5"/>' +
      '<text class="xc-svt" x="' + pl[0].toFixed(1) + '" y="' + (pl[1] + 4).toFixed(1) + '" text-anchor="middle">' + CB[k] + '</text></g>';
  };
  var MX = 170, MY = 104, MCW = 92, MRH = 56;
  var cCell = function (r, c) {
    return I('cp-m' + r + c, MX + c * MCW, MY + r * MRH, '<b>' + f2(CM[r][c]) + '</b>', { w: MCW - 6, h: MRH - 6, cls: 'xc-cell' + (r === c ? ' xc-diag' : '') + ' hidden' });
  };
  var C_CELLS = []; range(4).forEach(function (r) { range(4).forEach(function (c) { C_CELLS.push('cp-m' + r + c); }); });
  var C_DIAG = range(4).map(function (k) { return 'cp-m' + k + k; });
  var C_OFF = C_CELLS.filter(function (id) { return C_DIAG.indexOf(id) < 0; });
  var C_A = 'cp-img cp-imgl cp-txt cp-ienc cp-tenc cp-iv cp-tv cp-sp';
  var C_AW = ['cp-w1', 'cp-w2', 'cp-w3', 'cp-w4', 'cp-w5', 'cp-w6'];
  var C_B = ['cp-tl', 'cp-il', 'cp-loss'].concat(ids('cp-h', 4), ids('cp-r', 4), C_CELLS);
  var pc = cPt(CANG[0][0]), ptc = cPt(CANG[0][1]);

  S.push({
    id: 'clip', title: 'CLIP: Image–Text Embeddings', pillar: 'Multimodal', file: 'clip.py',
    tag: 'Train an image encoder and a text encoder so matching pictures and captions land on the <b>same point</b> in one space.',
    code: [
      'import torch',
      'import torch.nn.functional as F',
      '',
      '# a batch of N = 4 (image, caption) pairs',
      'I = F.normalize(img_enc(images), dim=-1)',
      'T = F.normalize(txt_enc(texts), dim=-1)',
      '# I, T: (4, 512) in ONE shared space',
      '',
      'scale = 100.0             # learned 1/temp',
      'logits = scale * I @ T.T  # (4, 4) cosines',
      'labels = torch.arange(4)  # pairs on diag',
      'l_img = F.cross_entropy(logits, labels)',
      'l_txt = F.cross_entropy(logits.T, labels)',
      'loss = (l_img + l_txt) / 2',
      '',
      '# zero-shot: class names -> prompts',
      "names = ['cat', 'dog', 'car']",
      "prompts = [f'a photo of a {c}'",
      '           for c in names]',
      't = F.normalize(txt_enc(prompts), dim=-1)',
      'x = F.normalize(img_enc(photo), dim=-1)',
      'probs = (100 * x @ t.T).softmax(dim=-1)',
      'print(probs)   # ≈ [[0.93, 0.07, 0.00]]'
    ].join('\n'),
    html: LL.svg(
      wire('cp-w1', 'M 138 124 L 176 124', { cls: 'xc-flowl' }) +
      wire('cp-w2', 'M 172 284 L 176 284', { cls: 'xc-flowl', marker: 'none' }) +
      wire('cp-w3', 'M 300 124 L 324 124', { cls: 'xc-flowl' }) +
      wire('cp-w4', 'M 300 284 L 324 284', { cls: 'xc-flowl' })) +
      /* part A: two encoders -> shared space */
      I('cp-sp', 470, 56, '<div class="region-l">shared space</div>', { w: 310, h: 302, cls: 'region hidden' }) +
      I('cp-img', 40, 76, thumb('cat', 96), { w: 96, h: 96, cls: 'xc-photo' }) +
      I('cp-imgl', 24, 178, 'image', { w: 128, cls: 'label xc-center' }) +
      I('cp-txt', 20, 270, '<span class="chip">a photo of a cat</span>', { w: 152 }) +
      I('cp-ienc', 180, 96, '<b>image encoder</b><small>ViT / ResNet</small>', { w: 120, h: 56, cls: 'xc-enc blue hidden' }) +
      I('cp-tenc', 180, 256, '<b>text encoder</b><small>Transformer</small>', { w: 120, h: 56, cls: 'xc-enc purple hidden' }) +
      I('cp-iv', 328, 108, '<span class="xc-vec blue"></span><span class="xc-vl">image vec · 512</span>', { w: 124, cls: 'hidden' }) +
      I('cp-tv', 328, 268, '<span class="xc-vec purple"></span><span class="xc-vl">text vec · 512</span>', { w: 124, cls: 'hidden' }) +
      layer(
        '<circle id="cp-circ" class="xc-circ xc-off" cx="' + CO[0] + '" cy="' + CO[1] + '" r="' + CR + '"/>' +
        wire('cp-w5', 'M 454 124 L ' + (pc[0] - 9).toFixed(1) + ' ' + pc[1].toFixed(1), { cls: 'xc-lead' }) +
        wire('cp-w6', 'M 454 284 L ' + (ptc[0] - 8).toFixed(1) + ' ' + (ptc[1] + 4).toFixed(1), { cls: 'xc-lead' }) +
        '<path id="cp-arc" class="xc-arc xc-off" d="M ' + pc[0].toFixed(1) + ' ' + pc[1].toFixed(1) + ' L ' + ptc[0].toFixed(1) + ' ' + ptc[1].toFixed(1) + '"/>' +
        range(4).map(cMark).join('')) +
      I('cp-leg', 486, 332, '<span class="xc-sq"></span> image <span class="xc-ci"></span> text · |v| = 1', { w: 280, cls: 'label hidden' }) +
      /* part B: N x N similarity matrix */
      I('cp-tl', MX, 38, 'T = txt_enc(texts) · (4, 512)', { w: 4 * MCW - 6, cls: 'label xc-center hidden' }) +
      I('cp-il', 20, 200, 'I = img_enc<br>(images)<br>(4, 512)', { w: 86, cls: 'label xc-center xc-wrap hidden' }) +
      C_TXT.map(function (t, c) { return I('cp-h' + c, MX + c * MCW, 64, '<span class="chip purple">' + t + '</span>', { w: MCW - 6, cls: 'xc-center hidden' }); }).join('') +
      CB.map(function (k, r) { return I('cp-r' + r, 112, MY + r * MRH, thumb(k, 50), { w: 50, h: 50, cls: 'xc-photo hidden' }); }).join('') +
      range(4).map(function (r) { return range(4).map(function (c) { return cCell(r, c); }).join(''); }).join('') +
      I('cp-loss', 556, 104,
        '<div class="hd">contrastive loss</div>' +
        '<div class="xc-mono xc-sm">logits = 100 · I·Tᵀ<br>rows: softmax → diag<br>cols: softmax → diag<br>loss = (CE_r + CE_c) / 2</div>' +
        '<div class="field"><i>row 0: p(“a cat”)</i><b>' + f2(C_P0[0]) + '</b></div>' +
        '<div class="xc-note">real CLIP batch: N = 32,768</div>', { w: 226, cls: 'card green hidden' }) +
      /* part C: zero-shot */
      I('cp-z', 40, 84, thumb('cat', 130), { w: 130, h: 130, cls: 'xc-photo hidden' }) +
      I('cp-zl', 24, 222, 'new photo, no label', { w: 162, cls: 'label xc-center hidden' }) +
      I('cp-names', 214, 64, '<span class="chip gray">names = cat · dog · car</span>', { w: 200, cls: 'hidden' }) +
      CZ.map(function (n, k) { return I('cp-p' + k, 214, 112 + k * 44, '<span class="chip purple">a photo of a ' + n + '</span>', { w: 200, cls: 'hidden' }); }).join('') +
      I('cp-zs', 436, 64,
        '<div class="hd">cosine → ×100 → softmax</div>' +
        CZ.map(function (n, k) {
          return '<div class="xc-zr" id="cp-zr' + k + '"><span class="xc-zn">' + n + '</span><span class="xc-zc">' + CZS[k].toFixed(3) + '</span>' +
            '<span class="xc-zc">' + (CZS[k] * C_SCALE).toFixed(1) + '</span><span class="xc-bar"><b id="cp-zb' + k + '"></b></span><em id="cp-zp' + k + '">·</em></div>';
        }).join(''), { w: 344, cls: 'card purple hidden' }) +
      I('cp-res', 436, 236, '<span class="chip big green">prediction: <b>cat</b> · ' + f2(CZP[0]) + '</span>', { w: 344, cls: 'hidden' }) +
      I('cp-note', 214, 256, 'new class? just add a name', { w: 200, cls: 'label hidden' }) +
      moral(398, 'CLIP: images and text share one space, so labels can be plain words'),
    steps: [
      { line: [3, 4, 5], say: 'Two encoders: the image goes through an <b>image encoder</b>, the caption through a <b>text encoder</b>.', run: function (a) {
        a.show('cp-ienc cp-tenc'); a.draw('cp-w1 cp-w2');
        a.later(600, function () { a.draw('cp-w3 cp-w4'); a.show('cp-iv cp-tv'); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'Both 512-d vectors are normalised to length 1 and land in <b>one shared space</b>; this caption sits right next to its image.', run: function (a) {
        a.show('cp-sp cp-leg'); on(a, 'cp-circ');
        a.draw('cp-w5 cp-w6');
        a.later(600, function () { on(a, 'cp-pt0 cp-arc'); });
      }, wait: 3000 },
      { line: [3, 6], say: 'Training on 400M web (image, caption) pairs puts every image next to its own caption.', run: function (a) {
        a.rm('cp-w5 cp-w6', 'drawn'); off(a, 'cp-arc');
        range(3).forEach(function (k) { a.later(k * 350, function () { on(a, 'cp-pt' + (k + 1)); }); });
      }, wait: 2800 },
      { line: [8, 9], say: 'For a batch of N = 4 pairs, every image is scored against every caption: a <b>4 × 4</b> cosine matrix.', run: function (a) {
        a.hide(C_A); a.rm(C_AW, 'drawn'); off(a, 'cp-circ cp-pt0 cp-pt1 cp-pt2 cp-pt3'); a.hide('cp-leg');
        a.show('cp-tl cp-il cp-h0 cp-h1 cp-h2 cp-h3 cp-r0 cp-r1 cp-r2 cp-r3');
        range(4).forEach(function (r) { a.later(300 + r * 220, function () { a.show(range(4).map(function (c) { return 'cp-m' + r + c; })); }); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: '<b>Contrastive loss</b>: the true pairs on the diagonal are pushed up, the other 12 pushed down.', run: function (a) {
        a.add(C_DIAG, 'xc-hi'); a.add(C_OFF, 'xc-lo');
        a.later(500, function () { a.show('cp-loss'); });
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19], say: 'Zero-shot: turn class names into prompts like “a photo of a cat” and encode them as text.', run: function (a) {
        a.hide(C_B);
        a.show('cp-z cp-zl cp-names');
        CZ.forEach(function (n, k) { a.later(400 + k * 250, function () { a.spawn('cp-p' + k, 'cp-names'); }); });
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'Score the photo against each prompt: cosines ×100 → softmax gives <b>cat 0.93</b>, dog 0.07, car 0.00.', run: function (a) {
        a.show('cp-zs cp-note');
        a.later(300, function () {
          CZ.forEach(function (n, k) { a.css('cp-zb' + k, 'width', (CZP[k] * 100).toFixed(1) + '%'); a.set('cp-zp' + k, f2(CZP[k])); });
        });
        a.later(900, function () { a.show('cp-res'); a.add('cp-zr0', 'xc-win'); });
      }, wait: 3300 },
      { say: 'No cat-specific training needed: the labels are just words.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
