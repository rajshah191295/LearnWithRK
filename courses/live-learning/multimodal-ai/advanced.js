/* Multimodal AI track — advanced lessons: early vs late fusion, grounding (boxes from words),
 * multimodal hallucinations.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry indexes or short keys.
 * CSS: advanced.css (every class and id prefixed mma-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var d2 = function (v) { return v.toFixed(2).replace(/^0\./, '.'); };   /* 0.48 → .48 */
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(0) + '%'; };
  var dot = function (a, b) { return sum(a.map(function (v, i) { return v * b[i]; })); };
  var cos = function (a, b) { return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b)); };
  var vec = function (v) { return '[' + v.map(function (x) { return x % 1 ? d2(x) : String(x); }).join(' ') + ']'; };

  var S = [];

  /* ======================= 1. Early vs late fusion ======================= */
  /* four shop listings: photo colour and caption colour as [red, blue] features */
  var FU = 'mma-b-fu-';
  var FU_L = [
    { cap: 'Red running shoe', ph: 'red' },
    { cap: 'Blue running shoe', ph: 'blue' },
    { cap: 'Blue running shoe', ph: 'red' },
    { cap: 'Red running shoe', ph: 'blue' }
  ];
  var FU_IMG = [[0.90, 0.10], [0.20, 0.80], [0.85, 0.15], [0.10, 0.90]];
  var FU_TXT = [[1, 0], [0, 1], [0, 1], [1, 0]];
  var FU_BAD = [0, 0, 1, 1];
  var FU_PI = [0.46, 0.52, 0.48, 0.47];           /* image-only model: P(listing is wrong) */
  var FU_PT = [0.50, 0.44, 0.46, 0.49];           /* text-only model */
  var FU_LATE = FU_PI.map(function (p, i) { return (p + FU_PT[i]) / 2; });
  var FU_EARLY = FU_IMG.map(function (v, i) { return 1 - dot(v, FU_TXT[i]); });
  var flagged = function (arr) { return arr.map(function (v) { return v > 0.5 ? 1 : 0; }); };
  var caught = function (arr) { return sum(flagged(arr).map(function (f, i) { return f && FU_BAD[i] ? 1 : 0; })); };
  var FU_NBAD = sum(FU_BAD);
  if (FU_LATE.map(d2).join() !== '.48,.48,.47,.48' || FU_EARLY.map(d2).join() !== '.10,.20,.85,.90' ||
    caught(FU_LATE) !== 0 || caught(FU_EARLY) !== 2 || FU_NBAD !== 2 ||
    sum(flagged(FU_LATE)) !== 0 || sum(flagged(FU_EARLY)) !== 2) throw new Error('fusion: data');

  var FU_Y = function (i) { return 48 + i * 52; };
  var FU_CX = [348, 432, 528, 636];               /* image · text · late · early */
  var FU_COLS = ['image model', 'text model', 'late: average', 'early: joint'];
  var fuCell = function (i, k) { return FU + 'c' + i + '-' + k; };
  var fuCol = function (k) { return range(4).map(function (i) { return fuCell(i, k); }); };
  var fuFill = function (a, k, vals, judge) {
    a.show(FU + 'h' + k);
    range(4).forEach(function (i) {
      a.show(fuCell(i, k)); a.set(fuCell(i, k), d2(vals[i]));
      if (!judge) { tone(a, fuCell(i, k), 'gray'); return; }
      var f = vals[i] > 0.5 ? 1 : 0;
      tone(a, fuCell(i, k), f === FU_BAD[i] ? (f ? 'green' : 'gray') : 'red');
    });
  };

  S.push({
    level: 'adv', id: 'fusion', title: 'Early vs Late Fusion', pillar: 'Fusion', file: 'fusion.py',
    tag: 'Join modalities <b>late</b> (separate models, then combine scores) or <b>early</b> (one model sees both) — and why some clues exist only in the pair.',
    code: [
      'import numpy as np',
      '# [red, blue] colour of each photo (image',
      '# encoder) and of its caption (text one)',
      'IMG = np.array([[.90, .10], [.20, .80],',
      '                [.85, .15], [.10, .90]])',
      'TXT = np.array([[1, 0], [0, 1],',
      '                [0, 1], [1, 0]])',
      'BAD = [0, 0, 1, 1]   # photo != caption',
      '',
      '# LATE: separate models, then average',
      'p_img = img_model(IMG)  # .46 .52 .48 .47',
      'p_txt = txt_model(TXT)  # .50 .44 .46 .49',
      'late = (p_img + p_txt) / 2',
      'print(late > .5)   # all False: 0 of 2',
      '',
      '# EARLY: one model sees both at once',
      'X = np.hstack([IMG, TXT])     # 4 x 4',
      'def joint(x):',
      '    match = x[:2] @ x[2:]     # img . txt',
      '    return 1 - match',
      'early = np.array([joint(x) for x in X])',
      'print(early > .5)   # caught 2 of 2',
      '',
      '# MIDDLE: text tokens attend to image',
      '# tokens inside one transformer (VLMs)'
    ].join('\n'),
    html: svg() +
      I(FU + 'lh', 20, 18, 'listing · photo + caption', { cls: 'label hidden' }) +
      I(FU + 'th', 704, 18, 'truth', { cls: 'label hidden' }) +
      FU_COLS.map(function (t, k) {
        return I(FU + 'h' + k, FU_CX[k] - 6, 18, t, { w: k > 1 ? 100 : 82, cls: 'label mma-b-ch hidden' });
      }).join('') +
      FU_L.map(function (l, i) {
        return I(FU + 'r' + i, 20, FU_Y(i),
          '<span class="mma-b-sw mma-b-' + (l.ph === 'red' ? 'pr' : 'pb') + '"><i></i></span>' +
          '<span class="mma-b-cap"><small>L' + i + ' · photo: ' + l.ph + '</small><b>“' + l.cap + '”</b></span>',
          { w: 312, h: 44, cls: 'mma-b-row gray hidden' }) +
          range(4).map(function (k) {
            return I(fuCell(i, k), FU_CX[k], FU_Y(i) + 7, '–', { w: k > 1 ? 74 : 62, h: 30, cls: 'mma-b-cell gray hidden' });
          }).join('') +
          I(FU + 't' + i, 704, FU_Y(i) + 9, FU_BAD[i] ? 'mismatch' : 'match',
            { cls: 'chip ' + (FU_BAD[i] ? 'red' : 'green') + ' hidden' });
      }).join('') +
      I(FU + 's0', FU_CX[2] - 20, 258, 'caught <b>' + caught(FU_LATE) + ' / ' + FU_NBAD + '</b>', { w: 110, cls: 'mma-b-sum red hidden' }) +
      I(FU + 's1', FU_CX[3] - 18, 258, 'caught <b>' + caught(FU_EARLY) + ' / ' + FU_NBAD + '</b>', { w: 110, cls: 'mma-b-sum green hidden' }) +
      I(FU + 'k0', 20, 292,
        '<div class="hd">late fusion</div>' +
        '<div class="mma-b-flow"><i>photo</i><s>→</s><b>image model</b><s>→</s><em>' + d2(FU_PI[2]) + '</em><s>┐</s></div>' +
        '<div class="mma-b-flow"><i>caption</i><s>→</s><b>text model</b><s>→</s><em>' + d2(FU_PT[2]) + '</em><s>┘ avg</s><em>' + d2(FU_LATE[2]) + '</em></div>',
        { w: 370, h: 96, cls: 'card blue hidden' }) +
      I(FU + 'k1', 410, 292,
        '<div class="hd">early fusion</div>' +
        '<div class="mma-b-flow"><i>photo</i><s>+</s><i>caption</i><s>→</s><code>' + vec(FU_IMG[2]) + ' | ' + vec(FU_TXT[2]) + '</code></div>' +
        '<div class="mma-b-flow"><s>→</s><b>joint model</b><s>→ 1 − img·txt =</s><em>' + d2(FU_EARLY[2]) + '</em></div>',
        { w: 370, h: 96, cls: 'card purple hidden' }) +
      I(FU + 'tr', 20, 288,
        '<div class="mma-b-tt"><b class="blue">Late</b><span>modular · copes when one input is missing · cheap to add a modality</span><em>misses clues that live in the pair</em></div>' +
        '<div class="mma-b-tt"><b class="purple">Early</b><span>learns cross-modal patterns such as “photo says red, text says blue”</span><em>needs paired training data and both inputs</em></div>' +
        '<div class="mma-b-tt"><b class="amber">Middle</b><span>text tokens attend to image tokens inside one transformer — most VLMs today</span><em>the most compute</em></div>',
        { w: 760, h: 100, cls: 'card gray hidden' }) +
      moral(FU + 'moral', 398, 'If the clue lives in the pair, one model must see the pair'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'ShopCo checks listings: does the <b>photo</b> match the <b>caption</b>? Two of these four listings lie — a red shoe sold as blue, and the reverse.', run: function (a) {
        a.show([FU + 'lh', FU + 'th'].concat(ids(FU + 'r', 4), ids(FU + 't', 4)));
      }, wait: 3000 },
      { line: 10, say: '<b>Late fusion</b> first: an image-only model scores “is this listing wrong?”. It sees a nice red shoe — about <b>0.5</b>, it cannot know.', run: function (a) {
        fuFill(a, 0, FU_PI, false);
      }, wait: 2800 },
      { line: 11, say: 'A text-only model reads “Blue running shoe”. A perfectly good caption — again about <b>0.5</b>.', run: function (a) {
        fuFill(a, 1, FU_PT, false);
      }, wait: 2600 },
      { line: [12, 13], say: 'Average the two scores. Every listing lands at <b>' + d2(FU_LATE[0]) + '</b> or so, under the 0.5 line: late fusion catches <b>' + caught(FU_LATE) + ' of ' + FU_NBAD + '</b> lies.', run: function (a) {
        fuFill(a, 2, FU_LATE, true);
        a.show([FU + 's0', FU + 'k0']);
      }, wait: 3200 },
      { line: [9, 12], say: 'Why? Each model sees <b>half</b> of the evidence. “Red photo” is fine and “blue caption” is fine — only <b>together</b> do they disagree.', run: function (a) {
        a.add([FU + 'r2', FU + 'r3'], 'glow'); tone(a, [FU + 'r2', FU + 'r3'], 'amber');
      }, wait: 3000 },
      { line: [15, 16], say: '<b>Early fusion</b>: join the features into one vector, <code>[img | txt]</code>, and give it to a single model.', run: function (a) {
        a.rm([FU + 'r2', FU + 'r3'], 'glow'); tone(a, [FU + 'r2', FU + 'r3'], 'gray');
        a.show(FU + 'k1');
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21], say: 'Now the model can <b>compare</b> across modalities: 1 − img·txt. Listing L2 scores <b>' + d2(FU_EARLY[2]) + '</b>. Early fusion catches <b>' + caught(FU_EARLY) + ' of ' + FU_NBAD + '</b>.', run: function (a) {
        fuFill(a, 3, FU_EARLY, true);
        a.show(FU + 's1');
        a.add([fuCell(2, 3), fuCell(3, 3)], 'glow');
      }, wait: 3200 },
      { line: [23, 24], say: 'Each choice has a cost. Most vision-language models sit in the <b>middle</b>: image tokens go into the language model, and attention mixes them.', run: function (a) {
        a.rm([fuCell(2, 3), fuCell(3, 3)], 'glow');
        a.hide([FU + 'k0', FU + 'k1']);
        a.show(FU + 'tr');
      }, wait: 3600 },
      { line: [16, 18], say: 'Fuse late for robustness; fuse earlier when the meaning lives in how the inputs relate.', run: function (a) {
        a.show(FU + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Grounding: boxes from words ======================= */
  var GR = 'mma-b-gr-';
  var GR_OX = 30, GR_OY = 58;                      /* photo origin on stage; boxes are in photo pixels */
  var GR_B = [[150, 60, 300, 170], [40, 110, 100, 170], [190, 182, 240, 232], [20, 18, 80, 96]];
  var GR_V = [[0.1, 0.9, 0.2, 0.1, 0], [0.9, 0.2, 0.3, 0.1, 0], [0.6, 0.1, 0.7, 0.1, 0], [0.1, 0.3, 0.1, 0.9, 0]];
  var GR_Q = [[0.8, 0.1, 0.2, 0, 0], [0.1, 0.1, 0.1, 0.2, 0.95]];   /* "red mug", "a cat" */
  var GR_QT = ['red mug', 'a cat'];
  var GR_MIN = 0.30;
  var GR_GOLD = [44, 106, 98, 172];
  var GR_S = GR_Q.map(function (q) { return GR_V.map(function (v) { return cos(v, q); }); });
  var argmax = function (arr) { var b = 0; arr.forEach(function (v, i) { if (v > arr[b]) b = i; }); return b; };
  var GR_BEST = GR_S.map(argmax);
  var area = function (r) { return (r[2] - r[0]) * (r[3] - r[1]); };
  var GR_IW = Math.min(GR_B[1][2], GR_GOLD[2]) - Math.max(GR_B[1][0], GR_GOLD[0]);
  var GR_IH = Math.min(GR_B[1][3], GR_GOLD[3]) - Math.max(GR_B[1][1], GR_GOLD[1]);
  var GR_INT = Math.max(GR_IW, 0) * Math.max(GR_IH, 0);
  var GR_UNI = area(GR_B[1]) + area(GR_GOLD) - GR_INT;
  var GR_IOU = GR_INT / GR_UNI;
  if (GR_S[0].map(f2).join() !== '0.27,0.99,0.81,0.16' || GR_S[1].map(f2).join() !== '0.15,0.17,0.17,0.24' ||
    GR_BEST.join() !== '1,3' || GR_S[1][3] >= GR_MIN || GR_INT !== 3240 || GR_UNI !== 3924 || f2(GR_IOU) !== '0.83') throw new Error('grounding: data');

  var grBox = function (id, r, html, cls) {
    return I(id, GR_OX + r[0], GR_OY + r[1], html, { w: r[2] - r[0], h: r[3] - r[1], cls: cls });
  };
  var GR_RY = function (i) { return 92 + i * 48; };
  var grRows = ids(GR + 'r', 4), grBoxes = ids(GR + 'b', 4);
  var grScore = function (a, qi) {
    range(4).forEach(function (i) {
      a.css(GR + 'r' + i + 'b', 'width', pct(GR_S[qi][i]));
      a.set(GR + 'r' + i + 's', f2(GR_S[qi][i]));
    });
  };
  var grQuery = function (a, qi) {
    a.text(GR + 'qt', GR_QT[qi]);
    a.text(GR + 'qv', vec(GR_Q[qi]));
  };

  S.push({
    level: 'adv', id: 'grounding', title: 'Grounding: Boxes from Words', pillar: 'Grounding', file: 'ground.py',
    tag: 'Turn a phrase into a <b>box</b>: score image regions against the words, keep the best one — or say <b>“not found”</b> instead of drawing a made-up box.',
    code: [
      'import numpy as np',
      'def cos(a, b):',
      '    n = np.linalg.norm',
      '    return a @ b / (n(a) * n(b))',
      '',
      'def ground(img, phrase, min_s=0.30):',
      '    boxes = propose(img)  # 4 regions',
      '    vecs = [img_enc(crop(img, b))',
      '            for b in boxes]',
      '    q = txt_enc(phrase)   # same space',
      '    s = [cos(v, q) for v in vecs]',
      '    i = int(np.argmax(s))',
      '    if s[i] < min_s:',
      '        return None       # not found',
      '    return boxes[i], s[i]',
      '',
      'def iou(a, b):            # x1 y1 x2 y2',
      '    w = min(a[2], b[2]) - max(a[0], b[0])',
      '    h = min(a[3], b[3]) - max(a[1], b[1])',
      '    i = max(w, 0) * max(h, 0)',
      '    A = lambda r: (r[2]-r[0]) * (r[3]-r[1])',
      '    return i / (A(a) + A(b) - i)',
      'box, s = ground(img, "red mug")',
      'print(iou(box, GOLD))     # 0.83 -> hit',
      'print(ground(img, "a cat"))   # None'
    ].join('\n'),
    html: svg() +
      I(GR + 'ph', GR_OX, GR_OY, '<span class="mma-b-tbl"></span>', { w: 320, h: 240, cls: 'mma-b-photo hidden' }) +
      I(GR + 'pl', GR_OX, 30, 'desk.jpg · 320 × 240', { cls: 'label hidden' }) +
      /* the objects, drawn inside the photo */
      I(GR + 'o0', GR_OX + 156, GR_OY + 66, '<i></i>', { w: 138, h: 98, cls: 'mma-b-o mma-b-lap hidden' }) +
      I(GR + 'o1', GR_OX + 48, GR_OY + 118, '<i></i>', { w: 44, h: 48, cls: 'mma-b-o mma-b-mug mma-b-mr hidden' }) +
      I(GR + 'o2', GR_OX + 196, GR_OY + 188, '<i></i>', { w: 38, h: 40, cls: 'mma-b-o mma-b-mug mma-b-mb hidden' }) +
      I(GR + 'o3', GR_OX + 26, GR_OY + 22, '<i></i><i></i><i></i>', { w: 48, h: 70, cls: 'mma-b-o mma-b-plant hidden' }) +
      GR_B.map(function (r, i) { return grBox(GR + 'b' + i, r, '<span>r' + i + '</span>', 'mma-b-box gray hidden'); }).join('') +
      grBox(GR + 'gold', GR_GOLD, '<span>label</span>', 'mma-b-box mma-b-gold green hidden') +
      I(GR + 'nf', GR_OX + 60, GR_OY + 250, 'None · “not in this photo”', { w: 200, cls: 'chip amber hidden' }) +
      I(GR + 'q', 380, 22, '<span>phrase</span><b id="' + GR + 'qt">' + GR_QT[0] + '</b><code id="' + GR + 'qv"></code>',
        { w: 380, h: 40, cls: 'mma-b-q amber hidden' }) +
      range(4).map(function (i) {
        return I(GR + 'r' + i, 380, GR_RY(i),
          '<b class="mma-b-ix">r' + i + '</b><code>' + vec(GR_V[i]) + '</code>' +
          '<span class="mma-b-bar"><i id="' + GR + 'r' + i + 'b"></i></span><b class="mma-b-sv" id="' + GR + 'r' + i + 's">–</b>',
          { w: 400, h: 38, cls: 'mma-b-vrow blue hidden' });
      }).join('') +
      I(GR + 'iou', 380, 292,
        '<div class="hd">check against a labelled box</div>' +
        '<div class="mma-b-eq">overlap ' + GR_IW + ' × ' + GR_IH + ' = ' + GR_INT + ' px</div>' +
        '<div class="mma-b-eq">union ' + area(GR_B[1]) + ' + ' + area(GR_GOLD) + ' − ' + GR_INT + ' = ' + GR_UNI + '</div>' +
        '<div class="mma-b-eq">IoU = <b>' + f2(GR_IOU) + '</b> ≥ 0.5 → a hit</div>',
        { w: 400, cls: 'card green hidden' }) +
      I(GR + 'th', 380, 292,
        '<div class="hd">best score ' + f2(GR_S[1][GR_BEST[1]]) + ' &lt; ' + f2(GR_MIN) + '</div>' +
        '<div class="mma-b-eq">r' + GR_BEST[1] + ' (the plant) is the closest,</div>' +
        '<div class="mma-b-eq">but not close enough → <b>None</b></div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral(GR + 'moral', 398, 'Words → region scores → one box, or an honest “not found”'),
    steps: [
      { line: 22, say: 'A user asks: “where is the <b>red mug</b>?” <b>Grounding</b> means answering with a <b>box</b> on the photo, not just words.', run: function (a) {
        a.show([GR + 'ph', GR + 'pl', GR + 'o0', GR + 'o1', GR + 'o2', GR + 'o3', GR + 'q']);
        a.text(GR + 'qv', ''); grQuery(a, 0); a.text(GR + 'qv', '');
      }, wait: 2800 },
      { line: [5, 6], say: 'First, propose <b>candidate regions</b> — anything that looks like an object. Here: four boxes, r0 to r3.', run: function (a) {
        a.show(grBoxes);
      }, wait: 2600 },
      { line: [7, 8], say: 'Crop each region and run the <b>image encoder</b>. Each crop becomes a vector (5-D toys here).', run: function (a) {
        a.show(grRows);
      }, wait: 2600 },
      { line: 9, say: 'The phrase goes through the <b>text encoder</b> into the <b>same</b> space — as in image–text matching, but per region.', run: function (a) {
        grQuery(a, 0);
      }, wait: 2600 },
      { line: 10, say: 'Cosine score per region. The blue mug is close (<b>' + f2(GR_S[0][2]) + '</b>) — it is a mug — but the red mug wins at <b>' + f2(GR_S[0][1]) + '</b>.', run: function (a) {
        grScore(a, 0);
      }, wait: 3000 },
      { line: [11, 14], say: 'Keep the best region: <b>r' + GR_BEST[0] + '</b>. The answer is a box, [' + GR_B[1].join(', ') + '], that an app can draw or crop.', run: function (a) {
        tone(a, GR + 'b1', 'amber'); a.add(GR + 'b1', 'mma-b-win');
        a.text(GR + 'b1', '<span>red mug ' + f2(GR_S[0][1]) + '</span>');
        tone(a, GR + 'r1', 'amber'); a.add(GR + 'r1', 'glow');
        a.add([GR + 'r0', GR + 'r2', GR + 'r3', GR + 'b0', GR + 'b2', GR + 'b3'], 'dim');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 23], say: 'To test it, compare with a box a person labelled: <b>IoU</b> = overlap ÷ union = <b>' + f2(GR_IOU) + '</b>. Above 0.5 counts as a hit.', run: function (a) {
        a.rm(GR + 'r1', 'glow');
        a.show([GR + 'gold', GR + 'iou']);
      }, wait: 3400 },
      { line: [24, 12, 13], say: 'Now ask for “<b>a cat</b>”. The best region scores only <b>' + f2(GR_S[1][GR_BEST[1]]) + '</b>, under the ' + f2(GR_MIN) + ' floor, so <code>ground</code> returns <b>None</b>.', run: function (a) {
        a.hide([GR + 'gold', GR + 'iou']);
        a.rm([GR + 'r0', GR + 'r2', GR + 'r3', GR + 'b0', GR + 'b2', GR + 'b3'], 'dim');
        a.rm(GR + 'b1', 'mma-b-win'); a.text(GR + 'b1', '<span>r1</span>');
        tone(a, [GR + 'b1', GR + 'r1'], null); tone(a, GR + 'b1', 'gray'); tone(a, grRows, 'blue');
        grQuery(a, 1); grScore(a, 1);
        tone(a, GR + 'r3', 'amber');
        a.show([GR + 'th', GR + 'nf']);
      }, wait: 3600 },
      { line: [12, 13], say: 'Without that floor, the model would happily draw a box around the plant and call it a cat.', run: function (a) {
        a.show(GR + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Multimodal hallucinations ======================= */
  var HA = 'mma-b-ha-';
  /* objects named in the caption (fixed keys) with the detector score for each */
  var HA_M = [
    { k: 'cup', s: 0.94 }, { k: 'plate', s: 0.91 }, { k: 'table', s: 0.88 },
    { k: 'fork', s: 0.12 }, { k: 'cat', s: 0.04 }, { k: 'window', s: 0.83 }
  ];
  var HA_MIN = 0.5;
  var HA_OK = HA_M.map(function (m) { return m.s >= HA_MIN; });
  var HA_BAD = range(HA_M.length).filter(function (i) { return !HA_OK[i]; });
  var HA_RATE = HA_BAD.length / HA_M.length;
  var HA_KEEP = range(HA_M.length).filter(function (i) { return HA_OK[i]; });
  if (HA_BAD.join() !== '3,4' || pct(HA_RATE) !== '33%' || HA_KEEP.length !== 4) throw new Error('mm-hallucination: data');
  /* caption pieces: [text, mention index or -1] */
  var HA_CAP = [['A ', -1], ['cup', 0], [' and a ', -1], ['plate', 1], [' on a ', -1], ['table', 2], [', next to a ', -1],
    ['fork', 3], [' and a ', -1], ['cat', 4], [' by the ', -1], ['window', 5], ['.', -1]];
  var HA_FIX = [['A ', -1], ['cup', 0], [' and a ', -1], ['plate', 1], [' on a ', -1], ['table', 2], [' by the ', -1], ['window', 5], ['.', -1]];
  var haCap = function (parts, p) {
    return parts.map(function (x) {
      return x[1] < 0 ? x[0] : '<span class="mma-b-nn" id="' + HA + p + x[1] + '">' + x[0] + '</span>';
    }).join('');
  };
  var HA_RY = function (i) { return 34 + i * 40; };
  var haRows = ids(HA + 'r', HA_M.length);
  var haNouns = ids(HA + 'n', HA_M.length);
  var haVerdict = function (a) {
    range(HA_M.length).forEach(function (i) {
      tone(a, [HA + 'r' + i, HA + 'n' + i], HA_OK[i] ? 'green' : 'red');
      a.text(HA + 'r' + i + 'v', HA_OK[i] ? 'seen' : 'not in photo');
    });
  };
  var haScores = function (a) {
    range(HA_M.length).forEach(function (i) {
      a.css(HA + 'r' + i + 'b', 'width', pct(HA_M[i].s));
      a.set(HA + 'r' + i + 's', f2(HA_M[i].s));
    });
  };

  S.push({
    level: 'adv', id: 'mm-hallucination', title: 'Multimodal Hallucinations', pillar: 'Reliability', file: 'check_caption.py',
    tag: 'Vision-language models sometimes describe things that are <b>not in the picture</b>. Check every mentioned object against the image, measure the rate, and fix the caption.',
    code: [
      'import re',
      'OBJ = ["cup", "plate", "table", "fork",',
      '       "cat", "window", "knife"]',
      'cap = vlm(img, "Describe the photo.")',
      '# "A cup and a plate on a table, next',
      '#  to a fork and a cat by the window."',
      'def mentioned(text):',
      '    w = re.findall(r"[a-z]+", text.lower())',
      '    return [o for o in OBJ if o in w]',
      'def check(img, text, min_s=0.5):',
      '    seen = {}',
      '    for o in mentioned(text):',
      '        s = detect(img, o)    # 0..1',
      '        seen[o] = s >= min_s',
      '    return seen',
      '',
      'seen = check(img, cap)',
      'bad = [o for o in seen if not seen[o]]',
      'rate = len(bad) / len(seen)    # 2 / 6',
      'print(bad, f"{rate:.0%}")  # fork cat 33%',
      '',
      '# fix: describe only what was found',
      'keep = [o for o in seen if seen[o]]',
      'cap = vlm(img, "Mention only: "',
      '          + ", ".join(keep))'
    ].join('\n'),
    html: svg() +
      I(HA + 'ph', 20, 34, '<span class="mma-b-tbl"></span><span class="mma-b-win2"></span>', { w: 300, h: 210, cls: 'mma-b-photo hidden' }) +
      I(HA + 'pl', 20, 10, 'kitchen.jpg', { cls: 'label hidden' }) +
      I(HA + 'cup', 70, 150, '<i></i>', { w: 36, h: 40, cls: 'mma-b-o mma-b-mug mma-b-mr hidden' }) +
      I(HA + 'plate', 130, 166, '', { w: 90, h: 30, cls: 'mma-b-o mma-b-plate hidden' }) +
      I(HA + 'knife', 236, 176, '', { w: 60, h: 8, cls: 'mma-b-o mma-b-knife hidden' }) +
      I(HA + 'kn', 214, 196, 'knife · not named', { cls: 'chip gray mma-b-xs hidden' }) +
      I(HA + 'cap', 20, 256, '<div class="hd">model caption</div><div class="mma-b-ct" id="' + HA + 'ct">' + haCap(HA_CAP, 'n') + '</div>',
        { w: 300, h: 100, cls: 'card blue hidden' }) +
      I(HA + 'hd', 350, 10, 'object named · detector score', { cls: 'label hidden' }) +
      HA_M.map(function (m, i) {
        return I(HA + 'r' + i, 350, HA_RY(i),
          '<b class="mma-b-nm">' + m.k + '</b><span class="mma-b-bar"><i id="' + HA + 'r' + i + 'b"></i></span>' +
          '<b class="mma-b-sv" id="' + HA + 'r' + i + 's">–</b><em class="mma-b-vd" id="' + HA + 'r' + i + 'v"></em>',
          { w: 430, h: 32, cls: 'mma-b-vrow gray hidden' });
      }).join('') +
      I(HA + 'rate', 350, 284,
        '<div class="hd">hallucination rate</div>' +
        '<div class="mma-b-big"><b>' + HA_BAD.length + ' / ' + HA_M.length + '</b> = ' + pct(HA_RATE) + '</div>' +
        '<div class="mma-b-sm">objects named but not found</div>', { w: 200, h: 100, cls: 'card red hidden' }) +
      I(HA + 'why', 566, 284,
        '<div class="hd">why it happens</div>' +
        '<div class="mma-b-sm">Training captions often put a <b>fork</b> next to a <b>plate</b>. The language model writes what <i>usually</i> appears, not what it sees.</div>',
        { w: 214, h: 100, cls: 'card amber hidden' }) +
      I(HA + 'ty', 566, 284,
        '<div class="hd">kinds to test</div>' +
        '<div class="mma-b-sm"><b>object</b> · <b>attribute</b> · <b>count</b> · <b>relation</b> · <b>text</b> in the image</div>',
        { w: 214, h: 100, cls: 'card purple hidden' }) +
      I(HA + 'fx', 350, 284,
        '<div class="hd">fixed caption · 0 / ' + HA_KEEP.length + '</div>' +
        '<div class="mma-b-ct">' + haCap(HA_FIX, 'f') + '</div>',
        { w: 430, h: 100, cls: 'card green hidden' }) +
      moral(HA + 'moral', 398, 'Fluent is not faithful: check each claim against the pixels'),
    steps: [
      { line: [3, 4, 5], say: 'A vision-language model captions a kitchen photo. It reads well — but is every word <b>in the picture</b>?', run: function (a) {
        a.show([HA + 'ph', HA + 'pl', HA + 'cup', HA + 'plate', HA + 'knife', HA + 'cap']);
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'Step 1: list the <b>objects the caption names</b>. There are ' + HA_M.length + '.', run: function (a) {
        a.show([HA + 'hd'].concat(haRows));
        a.add(haNouns, 'mma-b-on'); tone(a, haNouns, 'blue');
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'Step 2: <b>ground</b> each object — ask a detector how strongly it finds that object in the image.', run: function (a) {
        haScores(a);
      }, wait: 2800 },
      { line: 13, say: 'With a ' + f2(HA_MIN) + ' threshold, <b>fork</b> (' + f2(HA_M[3].s) + ') and <b>cat</b> (' + f2(HA_M[4].s) + ') are not there. The model made them up.', run: function (a) {
        a.add(haRows, 'mma-b-tk');
        haVerdict(a);
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'The <b>object hallucination rate</b>: ' + HA_BAD.length + ' of ' + HA_M.length + ' named objects are missing = <b>' + pct(HA_RATE) + '</b>. Track it on a test set like any metric.', run: function (a) {
        a.show(HA + 'rate');
      }, wait: 3000 },
      { line: [4, 5], say: 'Why? Plates and forks appear together in millions of captions. The <b>language prior</b> wins over weak visual evidence.', run: function (a) {
        a.hide(HA + 'ty'); a.show(HA + 'why');
      }, wait: 3200 },
      { line: [1, 2], say: 'Objects are only one kind. Test <b>attributes</b>, <b>counts</b>, <b>relations</b> and <b>text in the image</b> too. The knife is there but unnamed — leaving things out is not a hallucination.', run: function (a) {
        a.hide(HA + 'why'); a.show(HA + 'ty');
        a.show(HA + 'kn');
      }, wait: 3600 },
      { line: [21, 22, 23, 24], say: 'Fix: keep only the grounded objects and ask again. The new caption names <b>' + HA_KEEP.length + '</b> objects, all seen: rate <b>0%</b>.', run: function (a) {
        a.hide(HA + 'kn');
        a.hide([HA + 'rate', HA + 'ty', HA + 'why']);
        a.show(HA + 'fx');
        var fx = HA_KEEP.map(function (i) { return HA + 'f' + i; });
        tone(a, fx, 'green'); a.add(fx, 'mma-b-on');
      }, wait: 3400 },
      { line: [17, 18], say: 'Do not trust a fluent caption. Check what it claims against what the image shows.', run: function (a) {
        a.show(HA + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fusion': {
      facts: [
        ['Late fusion', 'Each modality has its own model; combine the outputs (average, vote, small meta-model)'],
        ['Early fusion', 'Join features or tokens first, then one model learns from both together'],
        ['Middle fusion', 'Separate encoders, then cross-attention or a shared transformer mixes them — the common VLM design'],
        ['Projector', 'A small layer that maps image-encoder outputs into the language model’s token space'],
        ['See also', 'The Emotional AI track shows a weighted late-fusion average; this lesson shows where averaging fails']
      ],
      pitfalls: [
        'Averaging per-modality scores when the signal is a mismatch between them — late fusion cannot see it.',
        'Early fusion with no plan for a missing input (camera off, no audio): the model was never trained without it.',
        'One modality dominating training (usually text), so the model quietly ignores the other.',
        'Judging fusion on overall accuracy only; test the cases where the modalities disagree.'
      ],
      uses: [
        'Listing and ad checks: does the photo match the title and price?',
        'Video understanding: frames, speech and on-screen text together.',
        'Robots and cars: camera, lidar and maps, often with a late-fusion fallback when one sensor fails.'
      ],
      interview: [
        { q: 'When would you choose late fusion on purpose?', a: 'When inputs are often missing, when each modality already has a strong model, or when you need to add or swap a modality without retraining everything. It is also easier to debug.' },
        { q: 'Why can late fusion miss a photo–caption mismatch?', a: 'Each model scores its own input alone, so neither can see the relation between them. The clue lives in the pair, which only a model that sees both inputs can compare.' },
        { q: 'How do most vision-language models fuse?', a: 'An image encoder turns patches into vectors, a projector maps them into the language model’s embedding space, and the transformer’s attention mixes image and text tokens.' }
      ]
    },

    'grounding': {
      facts: [
        ['Grounding', 'Linking words to a place in the image: a box, a mask or a point'],
        ['Open vocabulary', 'The class comes from free text, not a fixed list — unlike a classic detector'],
        ['Region scoring', 'Encode proposed regions and the phrase into one space; the best cosine wins'],
        ['IoU', 'Overlap ÷ union of two boxes; ≥ 0.5 is a common “hit” line'],
        ['Box as text', 'Some vision-language models write box coordinates as tokens, e.g. normalised x1 y1 x2 y2'],
        ['See also', 'Fixed-class detection and mAP are in the Computer Vision track; here the class comes from a phrase']
      ],
      pitfalls: [
        'Always returning the best box, even when nothing matches — add a score floor and allow “not found”.',
        'Attribute mix-ups (blue mug for “red mug”) when regions are scored on object type only.',
        'Mixing coordinate systems: pixels vs 0–1 vs 0–1000, or (x, y, w, h) vs (x1, y1, x2, y2).',
        'Judging grounding by eye on a few photos instead of IoU on a labelled set.'
      ],
      uses: [
        '“Show me where” answers in visual assistants and shopping apps.',
        'Auto-cropping a product or a face for thumbnails.',
        'Checking a caption: every named object should have a box (next lesson).'
      ],
      interview: [
        { q: 'How is grounding different from object detection?', a: 'A detector finds boxes for a fixed list of classes. Grounding finds the region that matches a free-text phrase, including attributes and relations, so it needs a text encoder or a language model in the loop.' },
        { q: 'What should a grounding API return when the object is absent?', a: 'An explicit “not found” (None), decided by a score threshold tuned on labelled data — never the best box by default.' },
        { q: 'How do you evaluate grounding?', a: 'On a labelled set of image–phrase–box triples: the share of predictions with IoU ≥ 0.5 (accuracy@0.5), plus how often absent objects are correctly reported as not found.' }
      ]
    },

    'mm-hallucination': {
      facts: [
        ['Object hallucination', 'The output names an object that is not in the image'],
        ['Rate (per mention)', 'Named-but-missing objects ÷ all named objects, averaged over a test set'],
        ['Probe questions', 'Ask yes/no questions about objects you know are absent; many models lean towards “yes”'],
        ['Language prior', 'Words that usually go together (plate → fork) pull the caption away from the image'],
        ['Mitigations', 'Ground-then-describe, a detector check, “say unclear if unsure” prompts, higher-resolution input'],
        ['See also', 'The LLM track covers text-only hallucination; here the evidence is pixels']
      ],
      pitfalls: [
        'Counting omissions as hallucinations — they are a separate (coverage) problem.',
        'Testing only objects; attributes, counts, relations and text in the image fail too.',
        'Trusting the detector blindly: it has its own errors, so spot-check with people.',
        'A test set of clean photos only; hallucinations rise on blurry, dark and cluttered images.'
      ],
      uses: [
        'Alt text and product descriptions that must not invent features.',
        'Insurance or inspection photos, where an invented “crack” costs money.',
        'Release gates for a new vision model version.'
      ],
      interview: [
        { q: 'How would you measure object hallucination?', a: 'Extract the objects each output names, check each against labels or a reliable detector, and report named-but-missing ÷ named, over a test set that includes hard photos.' },
        { q: 'Name two causes.', a: 'Strong language priors (objects that usually appear together) and weak visual evidence: low resolution, small objects, dark or cluttered photos.' },
        { q: 'Is leaving an object out a hallucination?', a: 'No. That is an omission (a coverage problem). Track it separately, because the fixes differ.' }
      ]
    }
  });
})();
