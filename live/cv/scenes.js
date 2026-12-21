/* Computer Vision track — pixels, edges, augmentation, detection, segmentation, ViT.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage (pixel values, products, gradients, IoU, shapes) is computed from the
 * same fixed data the code describes, and every step's end state comes from static data, so
 * fast-forward (a.instant) lands on exactly the same picture as live playback.
 * Images are drawn with CSS grids / inline SVG. CSS classes live in track.css (cv-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var rgb = function (p) { return 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')'; };
  var on = function (a, ids) { a.rm(ids, 'cv-off'); };
  var off = function (a, ids) { a.add(ids, 'cv-off'); };
  /* an SVG layer painted ABOVE the items that come before it in the markup */
  var topSvg = function (inner, cls) {
    return '<svg class="wires cv-top ' + (cls || '') + '" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' +
      '<defs><marker id="cv-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="m-fill" d="M0,0 L10,5 L0,10 z"/></marker></defs>' +
      inner + '</svg>';
  };
  /* a CSS grid of cells: cell(r, c) returns [id, style, innerHtml, extraClass] */
  var grid = function (rows, cols, cell, cls) {
    var h = '<div class="cv-grid ' + (cls || '') + '" style="grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr)">';
    range(rows).forEach(function (r) {
      range(cols).forEach(function (c) {
        var d = cell(r, c);
        h += '<i' + (d[0] ? ' id="' + d[0] + '"' : '') + ' class="' + (d[3] || '') + '" style="' + (d[1] || '') + '">' + (d[2] || '') + '</i>';
      });
    });
    return h + '</div>';
  };
  /* deterministic pseudo-random numbers (same picture every run) */
  var rng = function (seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  };

  var S = [];

  /* ======================= 1. Pixels & Color Channels ======================= */
  var AP_PAL = {
    S: [135, 206, 235], R: [200, 50, 40], H: [240, 120, 100], D: [140, 30, 30], G: [60, 160, 70], B: [110, 70, 40]
  };
  var AP_MAP = ['SSSSBGGS', 'SSSSBGSS', 'SRRRRRRS', 'RRRRRRRD', 'RHRRRRRD', 'RRRRRRDD', 'SRRRRRDS', 'SSRRDDSS'];
  var apC = function (r, c) { return AP_PAL[AP_MAP[r].charAt(c)]; };
  var apGray = function (p) { return Math.round(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]); };
  var AP_R = 3, AP_K = 2, AP_P = apC(AP_R, AP_K);               /* [200, 50, 40] */
  var AP_W = [0.299, 0.587, 0.114];
  var AP_T = AP_P.map(function (v, k) { return AP_W[k] * v; });  /* 59.80, 29.35, 4.56 */
  var AP_SUM = AP_T[0] + AP_T[1] + AP_T[2];                       /* 93.71 */
  var AP_G = Math.round(AP_SUM);                                  /* 94 */
  var CH = ['R', 'G', 'B'], CHT = ['red', 'green', 'blue'];
  var chRgb = function (k, v) { var p = [0, 0, 0]; p[k] = v; return rgb(p); };
  var apCell = function (r, c) { return 'p1-c-' + r + '-' + c; };
  var apCells = [];
  range(8).forEach(function (r) { range(8).forEach(function (c) { apCells.push(apCell(r, c)); }); });
  var AP_CX = 40 + AP_K * 36 + 17, AP_CY = 60 + AP_R * 36 + 17;

  S.push({
    id: 'pixels-channels', title: 'Pixels & Color Channels', pillar: 'Basics', file: 'pixels.py',
    tag: 'A picture is a grid of <b>pixels</b>, and each pixel is three numbers: <b>red, green, blue</b>.',
    code: [
      'import numpy as np',
      'from PIL import Image',
      '',
      "pil = Image.open('apple.png')",
      "img = np.array(pil.convert('RGB'))",
      'print(img.shape)  # (8, 8, 3) = H, W, C',
      '',
      'r, g, b = img[3, 2]   # row 3, col 2',
      'print(r, g, b)        # 200 50 40',
      'print(img.dtype)      # uint8: 0..255',
      '',
      '# weighted sum: eyes see green best',
      'gray = (0.299 * img[..., 0]',
      '        + 0.587 * img[..., 1]',
      '        + 0.114 * img[..., 2])',
      'gray = gray.round().astype(np.uint8)',
      'print(gray.shape, gray[3, 2])  # (8, 8) 94'
    ].join('\n'),
    html: svg() +
      I('p1-cols', 40, 42, range(8).map(function (c) { return '<span>' + c + '</span>'; }).join(''), { w: 286, cls: 'cv-idx cv-idx-c hidden' }) +
      I('p1-rows', 18, 60, range(8).map(function (r) { return '<span>' + r + '</span>'; }).join(''), { w: 16, h: 286, cls: 'cv-idx cv-idx-r hidden' }) +
      I('p1-img', 148, 168, grid(8, 8, function (r, c) { return [apCell(r, c), 'background:' + rgb(apC(r, c))]; }), { w: 72, h: 72, cls: 'cv-pximg hidden' }) +
      topSvg(wire('p1-w', 'M ' + (AP_CX + 19) + ' ' + AP_CY + ' L 378 118', { cls: 'cv-lead' })) +
      I('p1-file', 108, 250, '<code>apple.png</code> · 8 × 8 px', { w: 152, cls: 'label cv-center hidden' }) +
      I('p1-pix', 380, 56,
        '<div class="hd">img[3, 2] → row 3, col 2</div>' +
        '<div class="cv-pixrow"><span class="cv-sw" style="background:' + rgb(AP_P) + '"></span><div class="cv-bars">' +
        range(3).map(function (k) {
          return '<div class="cv-ch ' + CHT[k] + '"><i>' + CH[k] + '</i><span class="cv-track"><b id="p1-b' + k + '"></b></span><em id="p1-v' + k + '">·</em></div>';
        }).join('') +
        '</div></div><div class="cv-note">uint8: 0 = none of that colour, 255 = full</div>', { w: 390, cls: 'card purple hidden' }) +
      range(3).map(function (k) {
        return I('p1-pl' + k, 380 + k * 128, 222,
          '<div class="cv-plh ' + CHT[k] + '">' + CH[k] + ' channel · <b>' + AP_P[k] + '</b></div>' +
          grid(8, 8, function (r, c) { return ['', 'background:' + chRgb(k, apC(r, c)[k]), '', r === AP_R && c === AP_K ? 'cv-sel' : '']; }, 'cv-plgrid'),
          { w: 112, cls: 'cv-plane hidden' });
      }).join('') +
      I('p1-shape', 380, 360, '<span class="chip big purple">img.shape = (8, 8, 3) → H × W × C</span>', { w: 390, cls: 'hidden' }) +
      I('p1-gc', 380, 192,
        '<div class="hd">gray = 0.299·R + 0.587·G + 0.114·B</div>' +
        range(3).map(function (k) {
          return '<div class="cv-gl hidden" id="p1-g' + k + '"><span class="cv-dotc ' + CHT[k] + '"></span><span>' + AP_W[k].toFixed(3) + ' × ' + AP_P[k] + ' = <b>' + AP_T[k].toFixed(2) + '</b></span></div>';
        }).join('') +
        '<div class="cv-gl cv-gsum hidden" id="p1-g3"><span class="cv-sw cv-sw-s" style="background:' + rgb([AP_G, AP_G, AP_G]) + '"></span><span>sum = ' +
        AP_SUM.toFixed(2) + ' → round → <b>' + AP_G + '</b></span></div>', { w: 390, cls: 'card gray hidden' }) +
      I('p1-gs', 380, 354, '<span class="chip big gray">gray.shape = (8, 8) → one channel</span>', { w: 390, cls: 'hidden' }) +
      moral(398, 'An image is just an H × W × 3 grid of numbers from 0 to 255'),
    steps: [
      { line: [3, 4], say: 'To you it is an apple. To the computer, <code>apple.png</code> is just a block of numbers.', run: function (a) {
        a.show('p1-img p1-file');
      }, wait: 2200 },
      { line: 5, say: 'Zoom in: the image is a grid of <b>8 × 8 = 64 pixels</b>, each a single flat colour.', run: function (a) {
        a.hide('p1-file');
        a.move('p1-img', 40, 60); a.css('p1-img', 'width', '286px'); a.css('p1-img', 'height', '286px'); a.add('p1-img', 'cv-zoom');
        a.later(500, function () { a.show('p1-cols p1-rows'); });
      }, wait: 2500 },
      { line: [7, 8, 9], say: 'Pixel <code>img[3, 2]</code> stores three numbers, each 0–255: <b>R = 200, G = 50, B = 40</b>.', run: function (a) {
        a.add(apCell(AP_R, AP_K), 'cv-sel');
        a.draw('p1-w'); a.show('p1-pix');
        a.later(400, function () {
          range(3).forEach(function (k) { a.css('p1-b' + k, 'width', (AP_P[k] / 255 * 100).toFixed(1) + '%'); a.set('p1-v' + k, String(AP_P[k])); });
        });
      }, wait: 2900 },
      { line: [4, 5], say: 'Every pixel has its own R, G, B, so the image is an array of shape <b>(8, 8, 3)</b>: height × width × channels.', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 250, function () { a.spawn('p1-pl' + k, 'p1-img'); }); });
        a.later(900, function () { a.show('p1-shape'); });
      }, wait: 3000 },
      { line: [11, 12, 13, 14], say: 'Grayscale weights each channel by how bright it looks to us; green counts most.', run: function (a) {
        a.hide('p1-pl0 p1-pl1 p1-pl2 p1-shape'); a.show('p1-gc');
        range(3).forEach(function (k) { a.later(300 + k * 450, function () { a.show('p1-g' + k); a.flash('p1-g' + k); }); });
      }, wait: 3000 },
      { line: 15, say: '59.80 + 29.35 + 4.56 = 93.71, rounded to <b>94</b>: one brightness number for this pixel.', run: function (a) {
        a.show('p1-g3'); a.flash('p1-g3'); tone(a, 'p1-gc', 'purple');
      }, wait: 2600 },
      { line: [15, 16], say: 'Do it for every pixel: three channels collapse into one, shape <b>(8, 8)</b>.', run: function (a) {
        tone(a, 'p1-gc', 'gray');
        range(8).forEach(function (r) {
          a.later(r * 110, function () {
            range(8).forEach(function (c) { var g = apGray(apC(r, c)); a.css(apCell(r, c), 'background', rgb([g, g, g])); });
          });
        });
        a.later(900, function () { a.show('p1-gs'); });
      }, wait: 2800 },
      { say: 'Everything in computer vision starts from these arrays of numbers.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Edge Detection ======================= */
  var E_LO = 20, E_MID = 120, E_HI = 220;
  var E_IM = [
    [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 2, 2, 2], [0, 0, 0, 1, 2, 2, 2, 2],
    [0, 0, 0, 2, 2, 2, 2, 2], [0, 0, 0, 2, 2, 2, 2, 2], [0, 0, 0, 2, 2, 2, 2, 2], [0, 0, 0, 2, 2, 2, 2, 2]
  ].map(function (row) { return row.map(function (v) { return [E_LO, E_MID, E_HI][v]; }); });
  var E_KX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], E_KY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
  var E_TH = 400, E_R = 3, E_C = 3;
  /* cv2.Sobel default border = BORDER_REFLECT_101 */
  var eRef = function (i) { return i < 0 ? -i : i > 7 ? 14 - i : i; };
  var eConv = function (K, r, c) {
    var s = 0;
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) s += K[i + 1][j + 1] * E_IM[eRef(r + i)][eRef(c + j)];
    return s;
  };
  var E_MAG = range(8).map(function (r) { return range(8).map(function (c) { var x = eConv(E_KX, r, c), y = eConv(E_KY, r, c); return Math.sqrt(x * x + y * y); }); });
  var E_GX = eConv(E_KX, E_R, E_C), E_GY = eConv(E_KY, E_R, E_C);   /* 700, 500 */
  var E_M = E_MAG[E_R][E_C];                                           /* 860.23 */
  var E_MAX = Math.max.apply(null, E_MAG.map(function (r) { return Math.max.apply(null, r); }));
  var eIn = function (r, c) { return 'e-c-' + r + '-' + c; };
  var eOut = function (r, c) { return 'e-o-' + r + '-' + c; };
  var eWin = function (r, c) { return [24 + (c - 1) * 30 - 3, 70 + (r - 1) * 30 - 3]; };
  var eKern = function (id, x, y, name, K) {
    return I(id, x, y, '<div class="cv-kh">' + name + '</div>' + grid(3, 3, function (r, c) {
      var v = K[r][c];
      return ['', '', v < 0 ? '−' + (-v) : String(v), v < 0 ? 'cv-kn' : v > 0 ? 'cv-kp' : 'cv-kz'];
    }, 'cv-kgrid'), { w: 94, cls: 'cv-kern hidden' });
  };
  var eHeat = function (a, r, c) {
    var m = E_MAG[r][c];
    a.css(eOut(r, c), 'background', 'color-mix(in srgb, var(--amber) ' + Math.round(m / E_MAX * 90) + '%, var(--card))');
    a.text(eOut(r, c), String(Math.round(m)));
    if (m / E_MAX > 0.55) a.add(eOut(r, c), 'cv-hot');
  };
  var eCalc = function (a, html, t) { a.set('e-calc-t', html); tone(a, 'e-calc-t', t); };

  S.push({
    id: 'edge-detection', title: 'Edge Detection', pillar: 'Classic CV', file: 'edges.py',
    tag: 'An edge is where brightness <b>changes fast</b>; Sobel kernels measure that change in x and y.',
    code: [
      'import cv2',
      'import numpy as np',
      '',
      "img = cv2.imread('blob.png',",
      '                 cv2.IMREAD_GRAYSCALE)',
      '',
      '# Sobel: change along x and along y',
      'gx = cv2.Sobel(img, cv2.CV_64F, 1, 0)',
      'gy = cv2.Sobel(img, cv2.CV_64F, 0, 1)',
      '',
      'mag = np.sqrt(gx**2 + gy**2)',
      'print(gx[3, 3], gy[3, 3], mag[3, 3])',
      '# 700.0 500.0 860.23...',
      'edges = (mag > 400).astype(np.uint8) * 255',
      '',
      '# Canny: blur, gradient, thin, threshold',
      'blur = cv2.GaussianBlur(img, (5, 5), 1.4)',
      'canny = cv2.Canny(blur, 50, 150)'
    ].join('\n'),
    html: svg() +
      I('e-l1', 24, 46, 'image · <b>gray</b>', { w: 238, cls: 'label cv-center' }) +
      I('e-l2', 290, 46, 'Sobel kernels', { w: 230, cls: 'label cv-center hidden' }) +
      I('e-l3', 540, 46, '<span id="e-l3-t">gradient magnitude</span>', { w: 238, cls: 'label cv-center hidden' }) +
      I('e-img', 24, 70, grid(8, 8, function (r, c) {
        var v = E_IM[r][c];
        return [eIn(r, c), 'background:' + rgb([v, v, v]), String(v), v > 128 ? 'cv-ink-d' : 'cv-ink-l'];
      }, 'cv-numgrid'), { w: 238, h: 238, cls: 'cv-gimg' }) +
      I('e-win', eWin(1, 1)[0], eWin(1, 1)[1], '', { w: 94, h: 94, cls: 'cv-win hidden' }) +
      eKern('e-kx', 300, 70, 'Gx · right − left', E_KX) +
      eKern('e-ky', 300, 196, 'Gy · bottom − top', E_KY) +
      I('e-gx', 408, 124, '<span class="chip blue">Gx = <b>' + E_GX + '</b></span>', { cls: 'hidden' }) +
      I('e-gy', 408, 250, '<span class="chip blue">Gy = <b>' + E_GY + '</b></span>', { cls: 'hidden' }) +
      I('e-out', 540, 70, grid(8, 8, function (r, c) { return [eOut(r, c), '', '']; }, 'cv-numgrid cv-outgrid'), { w: 238, h: 238, cls: 'cv-gimg hidden' }) +
      I('e-calc', 24, 326, '<span class="chip big gray" id="e-calc-t">·</span>', { w: 754, cls: 'cv-center hidden' }) +
      I('e-pipe', 24, 330, ['GaussianBlur 5×5', 'Sobel gx, gy', 'thin to 1 px', 'threshold 50 / 150'].map(function (t, k) {
        return '<span class="chip amber" id="e-p' + k + '"><b>' + (k + 1) + '</b> ' + t + '</span>';
      }).join('<span class="cv-arrow">→</span>'), { w: 754, cls: 'cv-flow hidden' }) +
      moral(398, 'Edges = where brightness changes fast: gradient → magnitude → threshold'),
    steps: [
      { line: [3, 4], say: 'A tiny grayscale image: one number per pixel, <b>20</b> = dark, <b>220</b> = bright.', run: function (a) {
        a.flash('e-img');
      }, wait: 2300 },
      { line: 7, say: 'Sobel <b>Gx</b> slides a 3×3 kernel over the image: right column minus left column, middle row × 2.', run: function (a) {
        a.show('e-l2 e-kx e-win');
        a.later(500, function () { var p = eWin(E_R, E_C); a.move('e-win', p[0], p[1]); });
        a.later(1200, function () { a.show('e-gx e-calc'); });
        eCalc(a, 'Gx = (120−20) + 2·(220−20) + (220−20) = <b>' + E_GX + '</b>', 'blue');
      }, wait: 3200 },
      { line: 8, say: 'Sobel <b>Gy</b> measures the vertical change: bottom row minus top row gives Gy = 500.', run: function (a) {
        a.show('e-ky');
        a.later(600, function () { a.show('e-gy'); });
        eCalc(a, 'Gy = (20 + 2·220 + 220) − (20 + 2·20 + 120) = 680 − 180 = <b>' + E_GY + '</b>', 'blue');
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Combine both directions: √(700² + 500²) = √740000 ≈ <b>860</b>, a strong edge.', run: function (a) {
        a.show('e-out e-l3');
        a.send('e-win', eOut(E_R, E_C), '860', '');
        a.later(700, function () { eHeat(a, E_R, E_C); a.add(eOut(E_R, E_C), 'cv-sel'); });
        eCalc(a, 'mag = √(' + E_GX + '² + ' + E_GY + '²) = √' + (E_GX * E_GX + E_GY * E_GY) + ' ≈ <b>' + E_M.toFixed(2) + '</b>', 'amber');
      }, wait: 3000 },
      { line: 10, say: 'Repeat at every pixel: large values where brightness changes, <b>0</b> on flat areas.', run: function (a) {
        a.rm(eOut(E_R, E_C), 'cv-sel'); a.hide('e-win');
        range(8).forEach(function (r) { a.later(r * 140, function () { range(8).forEach(function (c) { eHeat(a, r, c); }); }); });
        eCalc(a, 'flat area: neighbours equal → Gx = Gy = <b>0</b>', 'gray');
      }, wait: 2800 },
      { line: 13, say: 'Threshold: pixels with magnitude &gt; 400 become 255 (edge), the rest 0 → a binary <b>edge map</b>.', run: function (a) {
        a.text('e-l3-t', 'edges = mag &gt; 400');
        range(8).forEach(function (r) { range(8).forEach(function (c) {
          var e = E_MAG[r][c] > E_TH, id = eOut(r, c);
          a.rm(id, 'cv-hot'); a.css(id, 'background', e ? '#ffffff' : '#111318'); a.add(id, e ? 'cv-edge' : 'cv-noedge'); a.text(id, e ? '255' : '0');
        }); });
        eCalc(a, 'e.g. 860 &gt; 400 → 255 · 141 ≤ 400 → 0', 'green');
      }, wait: 2800 },
      { line: [15, 16, 17], say: 'These edges are 2 px thick; <code>cv2.Canny</code> blurs first, then thins them to 1 px and uses two thresholds.', run: function (a) {
        a.hide('e-calc'); a.show('e-pipe');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.flash('e-p' + k); }); });
      }, wait: 3200 },
      { say: 'Classic CV in one line of thought: find where intensity jumps.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Data Augmentation ======================= */
  var art = (function () {
    var R = rng(7), noise = '';
    for (var k = 0; k < 170; k++) {
      noise += '<rect x="' + (R() * 98).toFixed(1) + '" y="' + (R() * 98).toFixed(1) + '" width="2" height="2" fill="' + (R() < 0.5 ? '#000' : '#fff') + '"/>';
    }
    var body =
      '<rect width="100" height="100" fill="#9ed4f2"/><rect y="72" width="100" height="28" fill="#7cc36b"/>' +
      '<circle cx="17" cy="17" r="9" fill="#ffd23f"/>' +
      '<path d="M 72 68 Q 92 62 86 40" stroke="#d9792c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="57" cy="66" rx="21" ry="13" fill="#f0a04b"/>' +
      '<polygon points="29,39 31,24 40,33" fill="#f0a04b"/><polygon points="42,33 50,24 52,39" fill="#f0a04b"/>' +
      '<circle cx="40" cy="45" r="13" fill="#f0a04b"/>' +
      '<circle cx="35" cy="43" r="1.9" fill="#222"/><circle cx="45" cy="43" r="1.9" fill="#222"/>' +
      '<polygon points="38.5,48 41.5,48 40,50" fill="#e06a7a"/>' +
      '<rect x="44" y="74" width="5" height="8" rx="2" fill="#f0a04b"/><rect x="64" y="74" width="5" height="8" rx="2" fill="#f0a04b"/>';
    return function (withNoise) {
      return '<svg class="cv-art" viewBox="0 0 100 100" preserveAspectRatio="none">' + body +
        (withNoise ? '<g class="cv-noise">' + noise + '</g>' : '') + '</svg>';
    };
  })();
  var gTile = function (id, x, y, s, name, v, noise) {
    return I(id, x, y,
      '<div class="cv-pic" style="width:' + s + 'px;height:' + s + 'px">' + art(noise) + '</div>' +
      '<div class="cv-tl"><span>' + name + '</span><span class="chip green cv-lab">cat</span></div>',
      { w: s, cls: 'cv-tile ' + v + (id === 'g-orig' ? '' : ' hidden') });
  };
  var GV = [
    ['g-flip', 290, 52, 'mirror flip', 'cv-v-flip', 'Random <b>horizontal flip</b>: a mirrored cat is still a cat.', 5],
    ['g-rot', 450, 52, 'rotate 15°', 'cv-v-rot', 'Random <b>rotation</b> up to ±15°; the empty corners are filled with black.', 6],
    ['g-crop', 610, 52, 'crop + resize', 'cv-v-crop', 'Random <b>crop</b> keeping 60–100% of the area, resized back to 224 × 224.', [7, 8]],
    ['g-bri', 290, 228, 'brightness ×0.6', 'cv-v-bri', '<b>Brightness</b> jitter: the same scene in dimmer or brighter light (×0.6 to ×1.4).', 9],
    ['g-noise', 450, 228, '+ noise', 'cv-v-noise', 'Add a little random <b>noise</b> to every pixel, like a grainy camera.', [10, 11, 12]],
    ['g-mix', 610, 228, 'random mix', 'cv-v-mix', '<code>Compose</code> chains them with random settings: a new variant every epoch.', [4, 5, 6, 7, 8, 9, 10, 11, 12, 13]]
  ];
  var gStep = function (v) {
    return { line: v[6], say: v[5], run: function (a) {
      a.rm('g-orig', 'glow');
      a.spawn(v[0], 'g-orig');
      a.later(650, function () { a.add(v[0], 'cv-on'); });
    }, wait: 2600 };
  };

  S.push({
    id: 'data-augmentation', title: 'Data Augmentation', pillar: 'Training', file: 'augment.py',
    tag: 'Turn one labelled photo into many by <b>flipping, rotating, cropping, re-lighting</b> and adding noise.',
    code: [
      'import torch',
      'import torchvision.transforms as T',
      'from torchvision.datasets import ImageFolder',
      '',
      'aug = T.Compose([',
      '    T.RandomHorizontalFlip(p=0.5),',
      '    T.RandomRotation(degrees=15),',
      '    T.RandomResizedCrop(224,',
      '                        scale=(0.6, 1.0)),',
      '    T.ColorJitter(brightness=0.4),',
      '    T.ToTensor(),',
      '    T.Lambda(lambda x: x + 0.05 *',
      '             torch.randn_like(x)),',
      '])',
      '',
      '# every access = a new random variant,',
      '# but the label never changes',
      "data = ImageFolder('pets/', transform=aug)",
      "img, label = data[0]   # label 0 = 'cat'"
    ].join('\n'),
    html: svg() +
      gTile('g-orig', 40, 112, 170, 'original', '', false) +
      GV.map(function (v) { return gTile(v[0], v[1], v[2], 120, v[3], v[4], v[0] === 'g-noise' || v[0] === 'g-mix'); }).join('') +
      I('g-sum', 40, 334, '<span class="chip green">6 inputs · 1 label: <b>cat</b></span>', { w: 230, cls: 'hidden' }) +
      moral(398, 'Augmentation teaches the object, not the exact pixels'),
    steps: [
      { line: [17, 18], say: 'One labelled training photo: its label is <b>cat</b>.', run: function (a) {
        a.add('g-orig', 'glow'); a.flash('g-orig');
      }, wait: 2200 }
    ].concat(GV.map(gStep)).concat([
      { line: [15, 16, 17, 18], say: 'Every variant has different pixels but the <b>same label</b>, so the model must learn what a cat looks like, not one photo.', run: function (a) {
        a.add('g-orig', 'glow');
        a.add(GV.map(function (v) { return v[0]; }), 'cv-agree');
        a.show('g-sum');
      }, wait: 3200 },
      { say: 'More variety for free: less overfitting, better on new photos.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ])
  });

  /* ======================= 4. Object Detection ======================= */
  var DX = 24, DY = 64;
  /* candidates in image pixels (x1, y1, x2, y2), exactly as in the code */
  var DB = [
    { c: 'dog', s: 0.92, b: [40, 100, 190, 250], tag: 'tl' },
    { c: 'dog', s: 0.81, b: [60, 120, 210, 270], tag: 'br' },
    { c: 'dog', s: 0.55, b: [30, 90, 170, 230], tag: 'bl' },
    { c: 'cat', s: 0.88, b: [240, 130, 350, 240], tag: 'tl' },
    { c: 'cat', s: 0.62, b: [255, 140, 365, 250], tag: 'br' }
  ];
  var dArea = function (r) { return (r[2] - r[0]) * (r[3] - r[1]); };
  var dInter = function (p, q) {
    var ix = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), iy = Math.min(p[3], q[3]) - Math.max(p[1], q[1]);
    return Math.max(ix, 0) * Math.max(iy, 0);
  };
  var dIoU = function (i, j) { var n = dInter(DB[i].b, DB[j].b); return n / (dArea(DB[i].b) + dArea(DB[j].b) - n); };
  var D_ORDER = range(DB.length).sort(function (i, j) { return DB[j].s - DB[i].s; });  /* [0, 3, 1, 4, 2] */
  var D_INT = dInter(DB[0].b, DB[1].b), D_UNI = dArea(DB[0].b) + dArea(DB[1].b) - D_INT;  /* 16900, 28100 */
  var dBox = function (k) {
    var d = DB[k], b = d.b;
    return I('d-b' + k, DX + b[0], DY + b[1],
      '<span class="cv-btag cv-t-' + d.tag + '">' + d.c + ' ' + d.s.toFixed(2) + '</span>',
      { w: b[2] - b[0], h: b[3] - b[1], cls: 'cv-box ' + (d.c === 'dog' ? 'amber' : 'blue') + ' hidden' });
  };
  var dRow = function (k) {
    var d = DB[k];
    return '<div class="cv-drow" id="d-r' + k + '"><span class="cv-dotc ' + (d.c === 'dog' ? 'amber' : 'blue') + '"></span>' +
      '<span class="cv-dc">box ' + k + ' · ' + d.c + '</span><b>' + d.s.toFixed(2) + '</b><em id="d-s' + k + '"></em></div>';
  };
  var dMark = function (a, k, kind, note) {
    a.rm('d-r' + k, 'cv-keep cv-drop'); a.add('d-r' + k, kind === 'keep' ? 'cv-keep' : 'cv-drop');
    a.text('d-s' + k, note);
    if (kind === 'drop') a.add('d-b' + k, 'cv-gone'); else a.add('d-b' + k, 'cv-kept');
  };
  var dI = [Math.max(DB[0].b[0], DB[1].b[0]), Math.max(DB[0].b[1], DB[1].b[1]), Math.min(DB[0].b[2], DB[1].b[2]), Math.min(DB[0].b[3], DB[1].b[3])];
  var r2 = function (v) { return v.toFixed(2); };

  S.push({
    id: 'object-detection', title: 'Object Detection', pillar: 'Detection', file: 'detect.py',
    tag: 'Find <b>what</b> is in the image and <b>where</b>: boxes, classes and confidence scores, cleaned up with NMS.',
    code: [
      'import torch',
      'from torchvision.ops import nms',
      '',
      '# detector output: (x1, y1, x2, y2)',
      'boxes = torch.tensor([',
      '    [40., 100., 190., 250.],   # dog',
      '    [60., 120., 210., 270.],   # dog',
      '    [30.,  90., 170., 230.],   # dog',
      '    [240., 130., 350., 240.],  # cat',
      '    [255., 140., 365., 250.],  # cat',
      '])',
      'scores = torch.tensor(',
      '    [0.92, 0.81, 0.55, 0.88, 0.62])',
      '',
      'def iou(a, b):',
      '    ix = min(a[2], b[2]) - max(a[0], b[0])',
      '    iy = min(a[3], b[3]) - max(a[1], b[1])',
      '    inter = max(ix, 0) * max(iy, 0)',
      '    area = lambda r: (r[2]-r[0])*(r[3]-r[1])',
      '    return inter / (area(a)+area(b)-inter)',
      '',
      'iou(boxes[0], boxes[1])   # 0.6014',
      '',
      'keep = nms(boxes, scores, iou_threshold=0.5)',
      'print(keep)               # tensor([0, 3])'
    ].join('\n'),
    html: svg() +
      I('d-img', DX, DY,
        '<svg viewBox="0 0 400 290" width="400" height="290">' +
        '<rect width="400" height="170" fill="#bfe3f7"/><rect y="170" width="400" height="120" fill="#8fcf7a"/>' +
        '<circle cx="360" cy="40" r="20" fill="#ffd23f"/>' +
        '<ellipse cx="80" cy="40" rx="34" ry="10" fill="#fff" opacity=".8"/><ellipse cx="200" cy="58" rx="26" ry="8" fill="#fff" opacity=".7"/>' +
        /* dog (inside box 0) */
        '<path d="M 168 190 Q 186 168 182 150" stroke="#8a5530" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<rect x="82" y="200" width="12" height="44" rx="4" fill="#8a5530"/><rect x="146" y="200" width="12" height="44" rx="4" fill="#8a5530"/>' +
        '<ellipse cx="122" cy="192" rx="52" ry="28" fill="#a0673a"/>' +
        '<circle cx="76" cy="146" r="25" fill="#a0673a"/><ellipse cx="60" cy="150" rx="9" ry="18" fill="#7a4a28"/>' +
        '<ellipse cx="96" cy="154" rx="14" ry="10" fill="#a0673a"/><circle cx="108" cy="152" r="5" fill="#222"/><circle cx="80" cy="138" r="3.5" fill="#222"/>' +
        /* cat (inside box 3) */
        '<path d="M 332 214 Q 352 196 340 170" stroke="#7d828c" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<rect x="282" y="214" width="9" height="22" rx="3" fill="#8a8f99"/><rect x="318" y="214" width="9" height="22" rx="3" fill="#8a8f99"/>' +
        '<ellipse cx="304" cy="208" rx="34" ry="20" fill="#8a8f99"/>' +
        '<polygon points="256,160 258,138 270,150" fill="#8a8f99"/><polygon points="274,150 286,138 288,160" fill="#8a8f99"/>' +
        '<circle cx="272" cy="166" r="18" fill="#8a8f99"/>' +
        '<circle cx="266" cy="163" r="2.4" fill="#222"/><circle cx="279" cy="163" r="2.4" fill="#222"/>' +
        '</svg>', { w: 400, h: 290, cls: 'cv-photo' }) +
      I('d-inter', DX + dI[0], DY + dI[1], '<span>∩ ' + (dI[2] - dI[0]) + '×' + (dI[3] - dI[1]) + '</span>', { w: dI[2] - dI[0], h: dI[3] - dI[1], cls: 'cv-inter hidden' }) +
      range(DB.length).map(dBox).join('') +
      I('d-list', 446, 56, '<div class="hd">candidates · sorted by score</div>' + D_ORDER.map(dRow).join(''), { w: 334, cls: 'card gray hidden' }) +
      I('d-iou', 446, 262, '<div class="hd" id="d-iou-h">IoU(box 0, box 1)</div><div class="cv-mono" id="d-iou-b"></div>', { w: 334, cls: 'card purple hidden' }) +
      moral(398, 'Detection = boxes + classes + scores; NMS removes duplicates by IoU'),
    steps: [
      { line: 3, say: 'A photo with a dog and a cat: detection must say <b>what</b> each object is and <b>where</b>.', run: function (a) {
        a.flash('d-img');
      }, wait: 2200 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'The detector proposes many candidate boxes, each with a class and a confidence score.', run: function (a) {
        range(DB.length).forEach(function (k) { a.later(k * 280, function () { a.show('d-b' + k); }); });
      }, wait: 2800 },
      { line: [11, 12, 23], say: 'NMS sorts the boxes by score and keeps the most confident one: <b>dog 0.92</b>.', run: function (a) {
        a.show('d-list');
        dMark(a, 0, 'keep', '✓ keep'); a.add('d-b0', 'glow');
      }, wait: 2600 },
      { line: [14, 15, 16, 17, 18, 19, 21], say: 'IoU = overlap area ÷ combined area: 16900 ÷ 28100 = <b>0.60</b>.', run: function (a) {
        a.show('d-inter d-iou'); a.add('d-b1', 'glow');
        a.text('d-iou-h', 'IoU(box 0, box 1)');
        a.set('d-iou-b',
          'inter = 130 × 130 = ' + D_INT + '<br>' +
          'union = ' + dArea(DB[0].b) + ' + ' + dArea(DB[1].b) + ' − ' + D_INT + '<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; = ' + D_UNI + '<br>' +
          'IoU&nbsp;&nbsp; = ' + D_INT + ' / ' + D_UNI + ' = <b>' + r2(dIoU(0, 1)) + '</b>');
      }, wait: 3400 },
      { line: 23, say: '0.60 &gt; 0.5, so box 1 is a duplicate and is removed; box 2 overlaps 0.67 and goes too.', run: function (a) {
        a.hide('d-inter'); a.rm('d-b1', 'glow');
        dMark(a, 1, 'drop', '✗ ' + r2(dIoU(0, 1))); dMark(a, 2, 'drop', '✗ ' + r2(dIoU(0, 2)));
        a.text('d-iou-h', 'vs box 0 (dog 0.92)');
        a.set('d-iou-b', 'box 1: IoU ' + r2(dIoU(0, 1)) + ' &gt; 0.5 → remove<br>box 2: 16900 / 25200<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <b>' + r2(dIoU(0, 2)) + '</b> &gt; 0.5 → remove<br>box 3: IoU 0.00 → stays');
      }, wait: 3200 },
      { line: 23, say: 'Next best survivor: <b>cat 0.88</b> is kept; box 4 overlaps it with IoU 0.65 and is removed.', run: function (a) {
        dMark(a, 3, 'keep', '✓ keep'); a.add('d-b3', 'glow');
        dMark(a, 4, 'drop', '✗ ' + r2(dIoU(3, 4)));
        a.text('d-iou-h', 'vs box 3 (cat 0.88)');
        a.set('d-iou-b', 'inter = 95 × 100 = ' + dInter(DB[3].b, DB[4].b) + '<br>union = 12100 + 12100 − 9500<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; = ' +
          (dArea(DB[3].b) * 2 - dInter(DB[3].b, DB[4].b)) + '<br>box 4: IoU = <b>' + r2(dIoU(3, 4)) + '</b> → remove');
      }, wait: 3200 },
      { line: 24, say: 'Result: one box per object, <code>keep = [0, 3]</code>: <b>dog 0.92</b> and <b>cat 0.88</b>.', run: function (a) {
        a.hide('d-iou'); tone(a, 'd-list', 'green');
        a.add('d-b0 d-b3', 'cv-final'); a.flash('d-b0'); a.flash('d-b3');
      }, wait: 2800 },
      { say: 'Modern detectors (YOLO, Faster R-CNN, DETR) all end with boxes, classes and scores.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Image Segmentation ======================= */
  var SG_MAP = [
    '0000000000000000', '0000000000000000', '0000000000000000', '0002002000000000',
    '0002222000000020', '0002222000000020', '0002222222222220', '0000222222222200',
    '1111122222222111', '1111122222222111', '1111121111211111', '1111111111111111'
  ];
  var SG_R = 12, SG_C = 16;
  var SG_NAME = ['sky', 'grass', 'cat'], SG_TONE = ['blue', 'green', 'amber'];
  var sgCls = function (r, c) { return +SG_MAP[r].charAt(c); };
  var SG_COUNT = [0, 0, 0];
  range(SG_R).forEach(function (r) { range(SG_C).forEach(function (c) { SG_COUNT[sgCls(r, c)]++; }); });
  /* photo colours with a little deterministic texture */
  var sgPhoto = (function () {
    var R = rng(11), out = [];
    range(SG_R).forEach(function (r) {
      out.push(range(SG_C).map(function (c) {
        var k = sgCls(r, c), j = Math.round(R() * 18 - 9);
        if (k === 0) return [150 + r * 4 + j, 205 + r * 2 + j, 242];
        if (k === 1) return [80 + j, 165 + j * 2, 70 + j];
        return [236 + Math.min(j, 0), 150 + j * 2, 64 + j];
      }));
    });
    out[4][4] = [40, 30, 20]; out[4][5] = [40, 30, 20];   /* cat eyes */
    return out;
  })();
  var sgGrid = function (pfx, cell, gap) {
    return grid(SG_R, SG_C, function (r, c) {
      return [pfx ? pfx + r + '-' + c : '', 'background:' + rgb(sgPhoto[r][c]), cell ? cell(r, c) : ''];
    }, 'cv-sg' + (gap ? ' cv-sg-gap' : ''));
  };
  var sgMask = function (pfx, filled) {
    return grid(SG_R, SG_C, function (r, c) {
      var k = sgCls(r, c);
      return [pfx ? pfx + r + '-' + c : '', '', filled ? '' : '', 'cv-mk ' + (filled ? 'cv-mk-on ' + SG_TONE[k] : '')];
    }, 'cv-sg' + (filled ? '' : ' cv-sg-gap'));
  };
  var SGP = [24, 284, 544];
  var sgPanel = function (k, title, out) {
    return I('sg-p' + k, SGP[k], 50, '<div class="region-l">' + title + '</div>', { w: 232, h: 282, cls: 'region hidden' }) +
      I('sg-o' + k, SGP[k], 246, out, { w: 232, cls: 'cv-center hidden' });
  };
  /* U-Net geometry */
  var UB = {
    e1: [160, 70, 34, 150, '16×12×16'], e2: [250, 196, 46, 76, '32×6×8'], mid: [362, 290, 70, 40, '64×3×4'],
    d2: [498, 196, 46, 76, '32×6×8'], d1: [600, 70, 34, 150, '16×12×16']
  };
  var uBlk = function (id, tn) {
    var b = UB[id];
    return I('u-' + id, b[0], b[1], '', { w: b[2], h: b[3], cls: 'cv-blk ' + tn + ' hidden' }) +
      I('u-' + id + '-l', b[0] + b[2] / 2 - 50, b[1] - 20, b[4], { w: 100, cls: 'cv-blabel hidden' });
  };
  var sgMaskSmall = function () {
    return grid(SG_R, SG_C, function (r, c) { return ['', '', '', 'cv-mk cv-mk-on ' + SG_TONE[sgCls(r, c)]]; }, 'cv-sg');
  };

  S.push({
    id: 'segmentation', title: 'Image Segmentation', pillar: 'Segmentation', file: 'segment.py',
    tag: 'Instead of one label per image, give <b>every pixel</b> a class.',
    code: [
      'import torch',
      '',
      'x = torch.rand(1, 3, 12, 16)  # N,C,H,W',
      '',
      '# classification: one label per image',
      'probs = classifier(x).softmax(1)',
      '# detection: a box + label per object',
      'det = detector([x[0]])[0]  # boxes, labels',
      '',
      '# segmentation: one label PER PIXEL',
      'def unet(x):    # encoder -> decoder',
      '    e1 = enc1(x)                # 16x12x16',
      '    e2 = enc2(pool(e1))         # 32x6x8',
      '    m = mid(pool(e2))           # 64x3x4',
      '    d2 = dec2(cat(up(m), e2))   # 32x6x8',
      '    d1 = dec1(cat(up(d2), e1))  # 16x12x16',
      '    return head(d1)             # 3x12x16',
      '',
      'logits = unet(x)              # (1,3,12,16)',
      'mask = logits.argmax(dim=1)   # (1,12,16)',
      '# 0 = sky, 1 = grass, 2 = cat'
    ].join('\n'),
    html: svg(
      wire('sg-w', 'M 334 178 L 466 178', { cls: 'cv-flowline' }) +
      wire('u-a0', 'M 122 146 L 156 146', { cls: 'cv-flowline' }) +
      wire('u-a1', 'M 177 222 L 177 234 L 246 234', { cls: 'cv-flowline' }) +
      wire('u-a2', 'M 273 274 L 273 310 L 358 310', { cls: 'cv-flowline' }) +
      wire('u-a3', 'M 434 310 L 521 310 L 521 276', { cls: 'cv-flowline' }) +
      wire('u-a4', 'M 546 234 L 617 234 L 617 224', { cls: 'cv-flowline' }) +
      wire('u-a5', 'M 636 146 L 676 146', { cls: 'cv-flowline' }) +
      wire('u-s1', 'M 196 100 L 596 100', { cls: 'cv-skip' }) +
      wire('u-s2', 'M 298 214 L 494 214', { cls: 'cv-skip' })) +
      sgPanel(0, 'classification', '<span class="chip big amber">“cat”</span><div class="label">1 label per image</div>') +
      sgPanel(1, 'detection', '<span class="chip big amber">box + “cat”</span><div class="label">1 box + label per object</div>') +
      sgPanel(2, 'segmentation', '<span class="chip big amber">12 × 16 = 192 labels</span><div class="label">1 label per pixel</div>') +
      SGP.map(function (x, k) {
        return I('sg-ph' + k, x + 20, 86, sgGrid('', null, false), { w: 192, h: 144, cls: 'cv-photo hidden' });
      }).join('') +
      I('sg-tag', SGP[0] + 26, 92, 'cat 0.97', { cls: 'cv-ctag hidden' }) +
      I('sg-box', SGP[1] + 20 + 3 * 12, 86 + 3 * 12, '<span class="cv-btag cv-t-tl">cat</span>', { w: 12 * 12, h: 8 * 12, cls: 'cv-box amber hidden' }) +
      I('sg-ov', SGP[2] + 20, 86, sgMaskSmall(), { w: 192, h: 144, cls: 'cv-overlay hidden' }) +
      /* big view: photo → mask */
      I('sg-big', 40, 70, sgGrid('', null, true), { w: 287, h: 215, cls: 'cv-photo hidden' }) +
      I('sg-bigl', 40, 292, 'x · (1, 3, 12, 16)', { w: 287, cls: 'label cv-center cv-mono-l hidden' }) +
      I('sg-fn', 340, 154, '<code>unet(x)<br>.argmax(1)</code>', { w: 120, cls: 'cv-fn hidden' }) +
      I('sg-mk', 473, 70, sgMask('sg-m-', false), { w: 287, h: 215, cls: 'hidden' }) +
      I('sg-mkl', 473, 292, 'mask · (1, 12, 16)', { w: 287, cls: 'label cv-center cv-mono-l hidden' }) +
      I('sg-leg', 40, 326, range(3).map(function (k) {
        return '<span class="chip ' + SG_TONE[k] + '"><b>' + k + '</b> ' + SG_NAME[k] + ' · ' + SG_COUNT[k] + ' px</span>';
      }).join('') + '<span class="chip gray">total ' + (SG_R * SG_C) + ' = 12 × 16</span>', { w: 720, cls: 'cv-flow hidden' }) +
      /* U-Net */
      I('u-in', 24, 110, sgGrid('', null, false), { w: 96, h: 72, cls: 'cv-photo hidden' }) +
      I('u-in-l', 12, 188, 'x · 3×12×16', { w: 120, cls: 'cv-blabel hidden' }) +
      uBlk('e1', 'blue') + uBlk('e2', 'blue') + uBlk('mid', 'purple') + uBlk('d2', 'green') + uBlk('d1', 'green') +
      I('u-out', 680, 110, sgMaskSmall(), { w: 96, h: 72, cls: 'cv-photo hidden' }) +
      I('u-out-l', 668, 188, 'mask · 12×16', { w: 120, cls: 'cv-blabel hidden' }) +
      I('u-pl1', 182, 240, 'pool ↓', { cls: 'cv-op hidden' }) +
      I('u-pl2', 278, 316, 'pool ↓', { cls: 'cv-op hidden' }) +
      I('u-up2', 464, 316, 'up ↑', { cls: 'cv-op hidden' }) +
      I('u-up1', 560, 240, 'up ↑', { cls: 'cv-op hidden' }) +
      I('u-sk1', 340, 80, 'skip: copy e1', { w: 120, cls: 'cv-op cv-center hidden' }) +
      I('u-sk2', 340, 194, 'skip: copy e2', { w: 120, cls: 'cv-op cv-center hidden' }) +
      I('u-enc', 140, 352, 'encoder: shrink → learn <b>what</b>', { w: 250, cls: 'label cv-center hidden' }) +
      I('u-dec', 420, 352, 'decoder: grow → recover <b>where</b>', { w: 250, cls: 'label cv-center hidden' }) +
      moral(398, 'Segmentation = classification for every single pixel'),
    steps: [
      { line: [4, 5], say: '<b>Classification</b> looks at the whole image and outputs one label: “cat”.', run: function (a) {
        a.show('sg-p0 sg-ph0'); a.later(500, function () { a.show('sg-o0 sg-tag'); });
      }, wait: 2400 },
      { line: [6, 7], say: '<b>Detection</b> adds <b>where</b>: a bounding box around each object.', run: function (a) {
        a.show('sg-p1 sg-ph1'); a.later(500, function () { a.show('sg-o1 sg-box'); });
      }, wait: 2400 },
      { line: [9, 18, 19], say: '<b>Segmentation</b> labels every pixel, so it traces the exact shape — not just a box.', run: function (a) {
        a.show('sg-p2 sg-ph2'); a.later(500, function () { a.show('sg-o2 sg-ov'); });
      }, wait: 2600 },
      { line: [18, 19], say: 'Zoom in: for each of the 12 × 16 pixels, the network picks the most likely class.', run: function (a) {
        a.hide('sg-p0 sg-p1 sg-p2 sg-ph0 sg-ph1 sg-ph2 sg-o0 sg-o1 sg-o2 sg-tag sg-box sg-ov');
        a.show('sg-big sg-bigl sg-fn sg-mk sg-mkl'); a.draw('sg-w');
        range(SG_R).forEach(function (r) {
          a.later(500 + r * 120, function () {
            range(SG_C).forEach(function (c) { var id = 'sg-m-' + r + '-' + c; a.add(id, 'cv-mk-on ' + SG_TONE[sgCls(r, c)]); });
          });
        });
      }, wait: 3200 },
      { line: [19, 20], say: 'The mask is a 12 × 16 array of class ids: <b>0 sky, 1 grass, 2 cat</b>.', run: function (a) {
        range(SG_R).forEach(function (r) { range(SG_C).forEach(function (c) { a.text('sg-m-' + r + '-' + c, String(sgCls(r, c))); }); });
        a.add('sg-mk', 'cv-ids');
        a.show('sg-leg');
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: 'A <b>U-Net</b> encoder shrinks the image (12×16 → 6×8 → 3×4) while learning <b>what</b> is there.', run: function (a) {
        a.hide('sg-big sg-bigl sg-fn sg-mk sg-mkl sg-leg'); off(a, 'sg-w'); a.rm('sg-w', 'drawn');
        a.show('u-in u-in-l u-enc');
        var seq = [['u-a0', 'u-e1'], ['u-a1', 'u-e2'], ['u-a2', 'u-mid']];
        seq.forEach(function (s, k) {
          a.later(300 + k * 500, function () { a.draw(s[0]); a.show(s[1] + ' ' + s[1] + '-l'); });
        });
        a.later(800, function () { a.show('u-pl1 u-pl2'); });
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'The decoder grows it back to 12×16; <b>skip connections</b> copy sharp encoder details across.', run: function (a) {
        a.show('u-dec');
        var seq = [['u-a3', 'u-d2'], ['u-a4', 'u-d1'], ['u-a5', 'u-out']];
        a.draw('u-s2'); a.show('u-sk2');
        a.later(500, function () { a.draw('u-s1'); a.show('u-sk1'); });
        seq.forEach(function (s, k) {
          a.later(300 + k * 500, function () { a.draw(s[0]); a.show(s[1] + ' ' + s[1] + '-l'); });
        });
        a.later(600, function () { a.show('u-up2 u-up1'); });
      }, wait: 3400 },
      { say: 'Same idea powers medical scans, self-driving road maps and photo background removal.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Vision Transformer ======================= */
  var VX = 24, VY = 54, VS = 196 / 224;   /* image drawn at 196 px for 224 px → 1 patch = 14 px */
  var VP = 16, VN = 224 / VP;             /* 14 patches per side → 196 */
  var V_BODY =
    '<defs><linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc1ee"/><stop offset="1" stop-color="#d9f0fb"/></linearGradient></defs>' +
    '<rect width="224" height="224" fill="url(#cv-sky)"/>' +
    '<circle cx="30" cy="30" r="20" fill="#ffd23f"/>' +
    '<path d="M -4 186 Q 110 160 228 170" stroke="#7a5230" stroke-width="12" fill="none"/>' +
    '<path d="M 150 172 Q 170 150 196 152" stroke="#7a5230" stroke-width="6" fill="none"/>' +
    '<ellipse cx="190" cy="150" rx="12" ry="6" fill="#4caf50"/>' +
    '<polygon points="80,118 44,100 50,140" fill="#b8321f"/>' +
    '<line x1="110" y1="145" x2="106" y2="172" stroke="#444" stroke-width="3"/><line x1="124" y1="145" x2="124" y2="170" stroke="#444" stroke-width="3"/>' +
    '<ellipse cx="114" cy="122" rx="40" ry="28" fill="#e94f37"/>' +
    '<ellipse cx="104" cy="120" rx="22" ry="13" fill="#b8321f"/>' +
    '<circle cx="146" cy="94" r="19" fill="#e94f37"/>' +
    '<polygon points="162,88 182,95 162,102" fill="#f5a623"/>' +
    '<circle cx="152" cy="89" r="3.5" fill="#1b1b1b"/>';
  var vSvg = function (vb, w, extra) {
    return '<svg viewBox="' + vb + '" width="' + w + '" height="' + w + '" preserveAspectRatio="none">' + V_BODY + (extra || '') + '</svg>';
  };
  var vGrid = (function () {
    var d = '';
    for (var k = 1; k < VN; k++) d += 'M ' + k * VP + ' 0 V 224 M 0 ' + k * VP + ' H 224 ';
    return '<path id="v-grid" class="cv-pgrid cv-off" d="' + d + '"/>';
  })();
  var V_DEMO = 80;   /* p80 = row 5, col 9 (0-based) — the bird's eye */
  var vRC = function (p) { return [Math.floor((p - 1) / VN), (p - 1) % VN]; };
  var vCenter = function (p) { var rc = vRC(p); return [VX + (rc[1] * VP + VP / 2) * VS, VY + (rc[0] * VP + VP / 2) * VS]; };
  var vPatchSvg = function (p, w) { var rc = vRC(p); return vSvg((rc[1] * VP) + ' ' + (rc[0] * VP) + ' ' + VP + ' ' + VP, w); };
  var V_TOK = ['CLS', 1, 2, 3, '…', 80, '…', 196];
  var vTokX = function (k) { return 34 + k * 66; };
  var vTok = function (t, k) {
    var id = 'v-t' + k;
    if (t === '…') return I(id, vTokX(k), 310, '…', { w: 54, h: 56, cls: 'cv-ell hidden' });
    var thumb = t === 'CLS' ? '<span class="cv-clsb">CLS</span>' : '<span class="cv-thumb">' + vPatchSvg(t, 28) + '</span>';
    return I(id, vTokX(k), 310, thumb + '<span class="cv-tn">' + (t === 'CLS' ? '[CLS]' : 'p' + t) + '</span>' +
      '<span class="cv-pos hidden" id="' + id + '-pos">+pos ' + (t === 'CLS' ? 0 : t) + '</span>',
      { w: 54, h: 56, cls: 'cv-tok ' + (t === 'CLS' ? 'purple' : 'blue') + ' hidden' });
  };
  var vReal = V_TOK.map(function (t, k) { return t === '…' ? null : k; }).filter(function (k) { return k !== null; });
  var vPatchToks = vReal.filter(function (k) { return k > 0; });
  /* attention arcs above the token row */
  var vArc = function (id, i, j, cls) {
    var x1 = vTokX(i) + 27, x2 = vTokX(j) + 27, h = 8 + Math.abs(j - i) * 2.7;
    return '<path id="' + id + '" class="cv-att ' + (cls || '') + ' cv-off" d="M ' + x1 + ' 308 Q ' + ((x1 + x2) / 2) + ' ' + (308 - h * 2) + ' ' + x2 + ' 308"/>';
  };
  var V_ARCS = [[0, 1], [0, 2], [0, 3], [0, 5], [0, 7], [1, 2], [2, 3], [3, 5], [5, 7], [1, 5]];
  var V_ARC_IDS = V_ARCS.map(function (p, k) { return 'v-arc' + k; });
  var V_PRED = [['bird', 0.91], ['plane', 0.03], ['cat', 0.02]];
  var vc = vCenter(V_DEMO), vrc = vRC(V_DEMO);

  S.push({
    id: 'vision-transformer', title: 'Vision Transformer', pillar: 'Modern CV', file: 'vit.py',
    tag: 'Cut the image into <b>16×16 patches</b> and treat them like words in a sentence for a Transformer.',
    code: [
      'import torch',
      'import torch.nn as nn',
      '',
      'img = torch.rand(1, 3, 224, 224)',
      'P, D = 16, 768     # patch size, width',
      '',
      '# 16x16 patches -> flatten -> Linear',
      'embed = nn.Conv2d(3, D, P, stride=P)',
      'x = embed(img)             # (1,768,14,14)',
      'x = x.flatten(2).transpose(1, 2)',
      '# x: (1, 196, 768): 196 patch tokens',
      'cls = nn.Parameter(torch.zeros(1, 1, D))',
      'pos = nn.Parameter(torch.zeros(1, 197, D))',
      'x = torch.cat([cls, x], dim=1)  # 197',
      'x = x + pos          # where is each patch?',
      '',
      'layer = nn.TransformerEncoderLayer(',
      '    D, nhead=12, batch_first=True)',
      'x = nn.TransformerEncoder(layer, 12)(x)',
      'logits = nn.Linear(D, 1000)(x[:, 0])',
      '# x[:, 0] is the [CLS] token output'
    ].join('\n'),
    html: svg(
      wire('v-w1', 'M 312 110 L 352 110', { cls: 'cv-flowline' }) +
      wire('v-w2', 'M 432 132 L 432 154', { cls: 'cv-flowline' }) +
      wire('v-w3', 'M 432 190 L 432 210', { cls: 'cv-flowline' })) +
      I('v-enc', 20, 254, '<div class="region-l" id="v-enc-l">sequence of tokens</div>', { w: 560, h: 138, cls: 'region hidden' }) +
      topSvg(V_ARCS.map(function (p, k) { return vArc('v-arc' + k, p[0], p[1], p[0] === 0 ? 'cv-att-cls' : ''); }).join('')) +
      I('v-img', VX, VY, vSvg('0 0 224 224', 196, vGrid +
        '<rect id="v-hl" class="cv-phl cv-off" x="' + vrc[1] * VP + '" y="' + vrc[0] * VP + '" width="16" height="16"/>'), { w: 196, h: 196, cls: 'cv-photo' }) +
      I('v-imgl', VX, VY + 200, '224 × 224 px', { w: 196, cls: 'label cv-center' }) +
      I('v-patch', 244, 74, '<span class="cv-pbig">' + vPatchSvg(V_DEMO, 64) + '</span><span class="cv-tn">p80 · 16×16×3</span>', { w: 68, cls: 'cv-pdemo hidden' }) +
      I('v-flat', 356, 96, '<span class="cv-strip"></span><span class="cv-tn">flatten: 768 numbers</span>', { w: 152, cls: 'hidden' }) +
      I('v-lin', 356, 156, 'Linear 768 → 768', { w: 152, h: 32, cls: 'cv-linb hidden' }) +
      I('v-emb', 356, 212, '<span class="cv-vec"></span><span class="cv-tn">embedding · D = 768</span>', { w: 152, cls: 'hidden' }) +
      I('v-math', 548, 64,
        '<div class="hd">shapes</div>' +
        '<div class="field" id="v-f0"><i>image</i><b>224 × 224 × 3</b></div>' +
        '<div class="field hidden" id="v-f1"><i>224 / 16</i><b>14 × 14 = 196</b></div>' +
        '<div class="field hidden" id="v-f2"><i>patch</i><b>16·16·3 = 768</b></div>' +
        '<div class="field hidden" id="v-f3"><i>tokens</i><b id="v-f3v">196 × 768</b></div>', { w: 232, cls: 'card blue hidden' }) +
      V_TOK.map(vTok).join('') +
      I('v-head', 600, 262,
        '<div class="hd">[CLS] → Linear head</div>' +
        V_PRED.map(function (p, k) {
          return '<div class="cv-pred"><span>' + p[0] + '</span><span class="cv-track"><b id="v-pb' + k + '"></b></span><em>' + p[1].toFixed(2) + '</em></div>';
        }).join('') + '<div class="cv-note">top-3 of 1000 classes</div>', { w: 180, cls: 'card green hidden' }) +
      moral(398, 'ViT: an image is a sequence of 16×16 patch tokens'),
    steps: [
      { line: 3, say: 'Start from a <b>224 × 224</b> RGB image.', run: function (a) {
        a.show('v-math'); a.flash('v-img');
      }, wait: 2100 },
      { line: [4, 6, 7], say: 'Cut it into 16×16-pixel patches: 224 ÷ 16 = 14, so <b>14 × 14 = 196</b> patches.', run: function (a) {
        on(a, 'v-grid'); a.show('v-f1'); a.flash('v-f1');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Each patch is flattened (16·16·3 = 768 numbers) and a <b>Linear</b> layer maps it to a 768-d embedding.', run: function (a) {
        on(a, 'v-hl');
        a.spawn('v-patch', vc);
        a.later(500, function () { a.draw('v-w1'); a.show('v-flat'); a.show('v-f2'); });
        a.later(1000, function () { a.draw('v-w2'); a.show('v-lin'); });
        a.later(1500, function () { a.draw('v-w3'); a.show('v-emb'); });
      }, wait: 3400 },
      { line: [9, 10], say: 'Lined up in reading order, the patches become a sequence of <b>196 tokens</b>, like words in a sentence.', run: function (a) {
        a.show('v-enc v-f3'); a.hide('v-imgl');
        vPatchToks.forEach(function (k, i) { a.later(i * 160, function () { a.spawn('v-t' + k, vCenter(V_TOK[k])); }); });
        a.later(700, function () { a.show('v-t4 v-t6'); });
      }, wait: 2800 },
      { line: [11, 13], say: 'A learnable <b>[CLS]</b> token is prepended: 1 + 196 = <b>197</b> tokens.', run: function (a) {
        a.show('v-t0'); a.flash('v-t0');
        a.set('v-f3v', '197 × 768');
      }, wait: 2400 },
      { line: [12, 14], say: 'A learned <b>position embedding</b> is added to each token, so the model knows where its patch came from.', run: function (a) {
        vReal.forEach(function (k, i) { a.later(i * 120, function () { a.show('v-t' + k + '-pos'); }); });
      }, wait: 2600 },
      { line: [16, 17, 18], say: '12 Transformer encoder layers: <b>self-attention</b> lets every patch look at every other patch.', run: function (a) {
        a.text('v-enc-l', 'Transformer encoder × 12'); tone(a, 'v-enc', 'purple'); a.add('v-enc', 'cv-encon');
        off(a, 'v-hl');
        V_ARC_IDS.forEach(function (id, k) { a.later(k * 120, function () { on(a, id); }); });
      }, wait: 3200 },
      { line: [19, 20], say: 'The <b>[CLS]</b> output summarises the whole image; a linear head turns it into class scores: <b>bird</b>.', run: function (a) {
        a.add('v-t0', 'glow');
        a.add(V_ARC_IDS.filter(function (id, k) { return V_ARCS[k][0] !== 0; }), 'cv-faint');
        a.send('v-t0', 'v-head', '[CLS]', '');
        a.later(700, function () {
          a.show('v-head');
          V_PRED.forEach(function (p, k) { a.css('v-pb' + k, 'width', Math.round(p[1] * 100) + '%'); });
        });
      }, wait: 3000 },
      { say: 'Same Transformer as in language models — only the tokens are image patches.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.CV_SCENES = S;
})();
