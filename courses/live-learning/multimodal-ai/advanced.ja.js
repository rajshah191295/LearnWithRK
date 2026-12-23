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
    { cap: '赤いランニングシューズ', ph: 'red' },
    { cap: '青いランニングシューズ', ph: 'blue' },
    { cap: '青いランニングシューズ', ph: 'red' },
    { cap: '赤いランニングシューズ', ph: 'blue' }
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
  var FU_COLS = ['画像モデル', 'テキストモデル', 'late: average', 'early: joint'];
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
    level: 'adv', id: 'fusion', title: '早期融合と後期融合', pillar: '融合（フュージョン）', file: 'fusion.py',
    tag: 'モダリティを<b>後期</b>に（別々のモデルのスコアをあとで組み合わせる）結合するか、<b>早期</b>に（1 つのモデルが両方を見る）結合するか。そして、ペアにしか存在しない手がかりがあるのはなぜか。',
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
      I(FU + 'lh', 20, 18, '出品 · 写真 + キャプション', { cls: 'label hidden' }) +
      I(FU + 'th', 704, 18, '正解', { cls: 'label hidden' }) +
      FU_COLS.map(function (t, k) {
        return I(FU + 'h' + k, FU_CX[k] - 6, 18, t, { w: k > 1 ? 100 : 82, cls: 'label mma-b-ch hidden' });
      }).join('') +
      FU_L.map(function (l, i) {
        return I(FU + 'r' + i, 20, FU_Y(i),
          '<span class="mma-b-sw mma-b-' + (l.ph === 'red' ? 'pr' : 'pb') + '"><i></i></span>' +
          '<span class="mma-b-cap"><small>L' + i + ' · 写真: ' + l.ph + '</small><b>“' + l.cap + '”</b></span>',
          { w: 312, h: 44, cls: 'mma-b-row gray hidden' }) +
          range(4).map(function (k) {
            return I(fuCell(i, k), FU_CX[k], FU_Y(i) + 7, '–', { w: k > 1 ? 74 : 62, h: 30, cls: 'mma-b-cell gray hidden' });
          }).join('') +
          I(FU + 't' + i, 704, FU_Y(i) + 9, FU_BAD[i] ? '不一致' : '一致',
            { cls: 'chip ' + (FU_BAD[i] ? 'red' : 'green') + ' hidden' });
      }).join('') +
      I(FU + 's0', FU_CX[2] - 20, 258, '見抜けた数 <b>' + caught(FU_LATE) + ' / ' + FU_NBAD + '</b>', { w: 110, cls: 'mma-b-sum red hidden' }) +
      I(FU + 's1', FU_CX[3] - 18, 258, '見抜けた数 <b>' + caught(FU_EARLY) + ' / ' + FU_NBAD + '</b>', { w: 110, cls: 'mma-b-sum green hidden' }) +
      I(FU + 'k0', 20, 292,
        '<div class="hd">後期融合</div>' +
        '<div class="mma-b-flow"><i>写真</i><s>→</s><b>画像モデル</b><s>→</s><em>' + d2(FU_PI[2]) + '</em><s>┐</s></div>' +
        '<div class="mma-b-flow"><i>キャプション</i><s>→</s><b>テキストモデル</b><s>→</s><em>' + d2(FU_PT[2]) + '</em><s>┘ 平均</s><em>' + d2(FU_LATE[2]) + '</em></div>',
        { w: 370, h: 96, cls: 'card blue hidden' }) +
      I(FU + 'k1', 410, 292,
        '<div class="hd">早期融合</div>' +
        '<div class="mma-b-flow"><i>写真</i><s>+</s><i>キャプション</i><s>→</s><code>' + vec(FU_IMG[2]) + ' | ' + vec(FU_TXT[2]) + '</code></div>' +
        '<div class="mma-b-flow"><s>→</s><b>結合モデル</b><s>→ 1 − img·txt =</s><em>' + d2(FU_EARLY[2]) + '</em></div>',
        { w: 370, h: 96, cls: 'card purple hidden' }) +
      I(FU + 'tr', 20, 288,
        '<div class="mma-b-tt"><b class="blue">後期</b><span>モジュール式 · 入力が 1 つ欠けても動く · モダリティの追加が安価</span><em>ペアにしかない手がかりを見逃す</em></div>' +
        '<div class="mma-b-tt"><b class="purple">早期</b><span>「写真は赤、テキストは青」のようなモダリティ間のパターンを学習する</span><em>ペアの学習データと両方の入力が必要</em></div>' +
        '<div class="mma-b-tt"><b class="amber">中間</b><span>1 つの Transformer の中で、テキストトークンが画像トークンにアテンションする。今日のほとんどの VLM</span><em>計算量が最も多い</em></div>',
        { w: 760, h: 100, cls: 'card gray hidden' }) +
      moral(FU + 'moral', 398, '手がかりがペアにあるなら、1 つのモデルがペアを見る必要がある'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'ShopCo は出品をチェックします：<b>写真</b>は<b>キャプション</b>と一致している？ 4 件のうち 2 件はうそです。赤い靴を青として売っているものと、その逆です。', run: function (a) {
        a.show([FU + 'lh', FU + 'th'].concat(ids(FU + 'r', 4), ids(FU + 't', 4)));
      }, wait: 3000 },
      { line: 10, say: 'まずは<b>後期融合</b>：画像のみのモデルが「この出品は間違っている？」をスコア付けします。見えるのはきれいな赤い靴だけなので、約 <b>0.5</b>。判断できません。', run: function (a) {
        fuFill(a, 0, FU_PI, false);
      }, wait: 2800 },
      { line: 11, say: 'テキストのみのモデルは「青いランニングシューズ」を読みます。まったく問題のないキャプションなので、やはり約 <b>0.5</b> です。', run: function (a) {
        fuFill(a, 1, FU_PT, false);
      }, wait: 2600 },
      { line: [12, 13], say: '2 つのスコアを平均します。どの出品も <b>' + d2(FU_LATE[0]) + '</b> 前後で、0.5 の線を下回ります。後期融合で見抜けたうそは <b>' + caught(FU_LATE) + ' / ' + FU_NBAD + '</b> です。', run: function (a) {
        fuFill(a, 2, FU_LATE, true);
        a.show([FU + 's0', FU + 'k0']);
      }, wait: 3200 },
      { line: [9, 12], say: 'なぜでしょうか？ 各モデルは証拠の<b>半分</b>しか見ていません。「赤い写真」も「青いキャプション」も単独では問題なく、<b>一緒に</b>見て初めて食い違います。', run: function (a) {
        a.add([FU + 'r2', FU + 'r3'], 'glow'); tone(a, [FU + 'r2', FU + 'r3'], 'amber');
      }, wait: 3000 },
      { line: [15, 16], say: '<b>早期融合</b>：特徴量を 1 つのベクトル <code>[img | txt]</code> に結合し、1 つのモデルに渡します。', run: function (a) {
        a.rm([FU + 'r2', FU + 'r3'], 'glow'); tone(a, [FU + 'r2', FU + 'r3'], 'gray');
        a.show(FU + 'k1');
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21], say: 'これでモデルはモダリティをまたいで<b>比較</b>できます：1 − img·txt。出品 L2 のスコアは <b>' + d2(FU_EARLY[2]) + '</b>。早期融合で見抜けたのは <b>' + caught(FU_EARLY) + ' / ' + FU_NBAD + '</b>.', run: function (a) {
        fuFill(a, 3, FU_EARLY, true);
        a.show(FU + 's1');
        a.add([fuCell(2, 3), fuCell(3, 3)], 'glow');
      }, wait: 3200 },
      { line: [23, 24], say: 'どの選択にもコストがあります。ほとんどの視覚言語モデルは<b>中間</b>に位置します：画像トークンが言語モデルに入り、アテンションがそれらを混ぜ合わせます。', run: function (a) {
        a.rm([fuCell(2, 3), fuCell(3, 3)], 'glow');
        a.hide([FU + 'k0', FU + 'k1']);
        a.show(FU + 'tr');
      }, wait: 3600 },
      { line: [16, 18], say: '頑健さが必要なら後期に融合し、意味が入力同士の関係にあるなら、より早い段階で融合します。', run: function (a) {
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
  var GR_QT = ['赤いマグ', '猫'];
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
    level: 'adv', id: 'grounding', title: 'グラウンディング：言葉からボックスへ', pillar: 'グラウンディング（根拠付け）', file: 'ground.py',
    tag: 'フレーズを<b>ボックス</b>に変えます：画像の領域を言葉に対してスコア付けし、最良のものを残します。でっち上げのボックスを描く代わりに、<b>「見つかりません」</b>と答えることもあります。',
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
      grBox(GR + 'gold', GR_GOLD, '<span>ラベル</span>', 'mma-b-box mma-b-gold green hidden') +
      I(GR + 'nf', GR_OX + 60, GR_OY + 250, 'None · 「この写真にはない」', { w: 200, cls: 'chip amber hidden' }) +
      I(GR + 'q', 380, 22, '<span>フレーズ</span><b id="' + GR + 'qt">' + GR_QT[0] + '</b><code id="' + GR + 'qv"></code>',
        { w: 380, h: 40, cls: 'mma-b-q amber hidden' }) +
      range(4).map(function (i) {
        return I(GR + 'r' + i, 380, GR_RY(i),
          '<b class="mma-b-ix">r' + i + '</b><code>' + vec(GR_V[i]) + '</code>' +
          '<span class="mma-b-bar"><i id="' + GR + 'r' + i + 'b"></i></span><b class="mma-b-sv" id="' + GR + 'r' + i + 's">–</b>',
          { w: 400, h: 38, cls: 'mma-b-vrow blue hidden' });
      }).join('') +
      I(GR + 'iou', 380, 292,
        '<div class="hd">ラベル付きボックスとの照合</div>' +
        '<div class="mma-b-eq">重なり ' + GR_IW + ' × ' + GR_IH + ' = ' + GR_INT + ' px</div>' +
        '<div class="mma-b-eq">和集合 ' + area(GR_B[1]) + ' + ' + area(GR_GOLD) + ' − ' + GR_INT + ' = ' + GR_UNI + '</div>' +
        '<div class="mma-b-eq">IoU = <b>' + f2(GR_IOU) + '</b> ≥ 0.5 → ヒット</div>',
        { w: 400, cls: 'card green hidden' }) +
      I(GR + 'th', 380, 292,
        '<div class="hd">最高スコア ' + f2(GR_S[1][GR_BEST[1]]) + ' &lt; ' + f2(GR_MIN) + '</div>' +
        '<div class="mma-b-eq">r' + GR_BEST[1] + ' (植物) が最も近いが、</div>' +
        '<div class="mma-b-eq">十分に近くはない → <b>None</b></div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral(GR + 'moral', 398, '言葉 → 領域スコア → 1 つのボックス、または正直な「見つかりません」'),
    steps: [
      { line: 22, say: 'ユーザーが尋ねます：「<b>red mug</b>（赤いマグ）はどこ？」<b>グラウンディング</b>とは、言葉だけでなく、写真上の<b>ボックス</b>で答えることです。', run: function (a) {
        a.show([GR + 'ph', GR + 'pl', GR + 'o0', GR + 'o1', GR + 'o2', GR + 'o3', GR + 'q']);
        a.text(GR + 'qv', ''); grQuery(a, 0); a.text(GR + 'qv', '');
      }, wait: 2800 },
      { line: [5, 6], say: 'まず<b>候補領域</b>を提案します。物体らしく見えるものなら何でもです。ここでは r0〜r3 の 4 つのボックスです。', run: function (a) {
        a.show(grBoxes);
      }, wait: 2600 },
      { line: [7, 8], say: '各領域を切り抜いて<b>画像エンコーダー</b>にかけます。各切り抜きがベクトルになります（ここでは 5 次元のおもちゃの例）。', run: function (a) {
        a.show(grRows);
      }, wait: 2600 },
      { line: 9, say: 'フレーズは<b>テキストエンコーダー</b>を通って<b>同じ</b>空間に入ります。画像とテキストの照合と同じですが、領域ごとに行います。', run: function (a) {
        grQuery(a, 0);
      }, wait: 2600 },
      { line: 10, say: '領域ごとのコサインスコア。青いマグは近い値です（<b>' + f2(GR_S[0][2]) + '</b>）。マグではあるからです。それでも勝つのは赤いマグで、スコアは <b>' + f2(GR_S[0][1]) + '</b>.', run: function (a) {
        grScore(a, 0);
      }, wait: 3000 },
      { line: [11, 14], say: '最良の領域を残します：<b>r' + GR_BEST[0] + '</b>。答えはボックス [' + GR_B[1].join(', ') + '] で、アプリはこれを描画したり切り抜いたりできます。', run: function (a) {
        tone(a, GR + 'b1', 'amber'); a.add(GR + 'b1', 'mma-b-win');
        a.text(GR + 'b1', '<span>赤いマグ ' + f2(GR_S[0][1]) + '</span>');
        tone(a, GR + 'r1', 'amber'); a.add(GR + 'r1', 'glow');
        a.add([GR + 'r0', GR + 'r2', GR + 'r3', GR + 'b0', GR + 'b2', GR + 'b3'], 'dim');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 23], say: 'テストするには、人がラベル付けしたボックスと比較します：<b>IoU</b> = 重なり ÷ 和集合 = <b>' + f2(GR_IOU) + '</b>。0.5 を超えればヒットとみなします。', run: function (a) {
        a.rm(GR + 'r1', 'glow');
        a.show([GR + 'gold', GR + 'iou']);
      }, wait: 3400 },
      { line: [24, 12, 13], say: '次に「<b>猫</b>」（a cat）を尋ねます。最良の領域のスコアはわずか <b>' + f2(GR_S[1][GR_BEST[1]]) + '</b> で、下限の ' + f2(GR_MIN) + ' を下回るため、<code>ground</code> は <b>None</b> を返します。', run: function (a) {
        a.hide([GR + 'gold', GR + 'iou']);
        a.rm([GR + 'r0', GR + 'r2', GR + 'r3', GR + 'b0', GR + 'b2', GR + 'b3'], 'dim');
        a.rm(GR + 'b1', 'mma-b-win'); a.text(GR + 'b1', '<span>r1</span>');
        tone(a, [GR + 'b1', GR + 'r1'], null); tone(a, GR + 'b1', 'gray'); tone(a, grRows, 'blue');
        grQuery(a, 1); grScore(a, 1);
        tone(a, GR + 'r3', 'amber');
        a.show([GR + 'th', GR + 'nf']);
      }, wait: 3600 },
      { line: [12, 13], say: 'この下限がなければ、モデルは平気で植物の周りにボックスを描き、それを猫と呼ぶでしょう。', run: function (a) {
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
      a.text(HA + 'r' + i + 'v', HA_OK[i] ? '写っている' : '写真にない');
    });
  };
  var haScores = function (a) {
    range(HA_M.length).forEach(function (i) {
      a.css(HA + 'r' + i + 'b', 'width', pct(HA_M[i].s));
      a.set(HA + 'r' + i + 's', f2(HA_M[i].s));
    });
  };

  S.push({
    level: 'adv', id: 'mm-hallucination', title: 'マルチモーダルのハルシネーション', pillar: '信頼性', file: 'check_caption.py',
    tag: '視覚言語モデルは、<b>画像にないもの</b>を描写することがあります。言及された物体をすべて画像と照合し、その割合を測り、キャプションを修正します。',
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
      I(HA + 'kn', 214, 196, 'knife · 言及なし', { cls: 'chip gray mma-b-xs hidden' }) +
      I(HA + 'cap', 20, 256, '<div class="hd">モデルのキャプション</div><div class="mma-b-ct" id="' + HA + 'ct">' + haCap(HA_CAP, 'n') + '</div>',
        { w: 300, h: 100, cls: 'card blue hidden' }) +
      I(HA + 'hd', 350, 10, '言及された物体 · 検出器のスコア', { cls: 'label hidden' }) +
      HA_M.map(function (m, i) {
        return I(HA + 'r' + i, 350, HA_RY(i),
          '<b class="mma-b-nm">' + m.k + '</b><span class="mma-b-bar"><i id="' + HA + 'r' + i + 'b"></i></span>' +
          '<b class="mma-b-sv" id="' + HA + 'r' + i + 's">–</b><em class="mma-b-vd" id="' + HA + 'r' + i + 'v"></em>',
          { w: 430, h: 32, cls: 'mma-b-vrow gray hidden' });
      }).join('') +
      I(HA + 'rate', 350, 284,
        '<div class="hd">ハルシネーション率</div>' +
        '<div class="mma-b-big"><b>' + HA_BAD.length + ' / ' + HA_M.length + '</b> = ' + pct(HA_RATE) + '</div>' +
        '<div class="mma-b-sm">言及されたが見つからない物体</div>', { w: 200, h: 100, cls: 'card red hidden' }) +
      I(HA + 'why', 566, 284,
        '<div class="hd">なぜ起きるのか</div>' +
        '<div class="mma-b-sm">学習用キャプションでは、<b>フォーク</b>が<b>皿</b>の隣によく登場します。言語モデルは、見えているものではなく、<i>普段</i>登場するものを書くのです。</div>',
        { w: 214, h: 100, cls: 'card amber hidden' }) +
      I(HA + 'ty', 566, 284,
        '<div class="hd">テストすべき種類</div>' +
        '<div class="mma-b-sm"><b>物体</b> · <b>属性</b> · <b>数</b> · <b>関係</b> · 画像内の<b>文字</b></div>',
        { w: 214, h: 100, cls: 'card purple hidden' }) +
      I(HA + 'fx', 350, 284,
        '<div class="hd">修正後のキャプション · 0 / ' + HA_KEEP.length + '</div>' +
        '<div class="mma-b-ct">' + haCap(HA_FIX, 'f') + '</div>',
        { w: 430, h: 100, cls: 'card green hidden' }) +
      moral(HA + 'moral', 398, '流暢でも忠実とは限らない：主張を 1 つずつピクセルと照合する'),
    steps: [
      { line: [3, 4, 5], say: '視覚言語モデルがキッチンの写真にキャプションを付けます。読みやすい文ですが、すべての語が<b>画像の中に</b>ありますか？', run: function (a) {
        a.show([HA + 'ph', HA + 'pl', HA + 'cup', HA + 'plate', HA + 'knife', HA + 'cap']);
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'ステップ 1：<b>キャプションが言及する物体</b>を列挙します。物体の数は ' + HA_M.length + '.', run: function (a) {
        a.show([HA + 'hd'].concat(haRows));
        a.add(haNouns, 'mma-b-on'); tone(a, haNouns, 'blue');
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'ステップ 2：各物体を<b>グラウンディング</b>します。検出器に、その物体が画像内でどれだけ強く見つかるかを尋ねます。', run: function (a) {
        haScores(a);
      }, wait: 2800 },
      { line: 13, say: 'しきい値 ' + f2(HA_MIN) + ' では、<b>fork</b>（' + f2(HA_M[3].s) + '）と <b>cat</b>（' + f2(HA_M[4].s) + '）は存在しません。モデルがでっち上げたのです。', run: function (a) {
        a.add(haRows, 'mma-b-tk');
        haVerdict(a);
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: '<b>物体ハルシネーション率</b>： ' + HA_BAD.length + ' / ' + HA_M.length + ' 個が存在しません = <b>' + pct(HA_RATE) + '</b>。他の指標と同じように、テストセットで追跡します。', run: function (a) {
        a.show(HA + 'rate');
      }, wait: 3000 },
      { line: [4, 5], say: 'なぜでしょうか？ 皿とフォークは何百万ものキャプションで一緒に登場します。弱い視覚的証拠に、<b>言語の事前知識（language prior）</b>が勝ってしまうのです。', run: function (a) {
        a.hide(HA + 'ty'); a.show(HA + 'why');
      }, wait: 3200 },
      { line: [1, 2], say: '物体は 1 つの種類にすぎません。<b>属性</b>、<b>数</b>、<b>関係</b>、<b>画像内の文字</b>もテストします。ナイフは写っていますが言及されていません。何かを書き漏らすことは、ハルシネーションではありません。', run: function (a) {
        a.hide(HA + 'why'); a.show(HA + 'ty');
        a.show(HA + 'kn');
      }, wait: 3600 },
      { line: [21, 22, 23, 24], say: '修正：グラウンディングできた物体だけを残して、もう一度尋ねます。新しいキャプションが言及する物体は <b>' + HA_KEEP.length + '</b> 個で、すべて確認済み：率は <b>0%</b> です。', run: function (a) {
        a.hide(HA + 'kn');
        a.hide([HA + 'rate', HA + 'ty', HA + 'why']);
        a.show(HA + 'fx');
        var fx = HA_KEEP.map(function (i) { return HA + 'f' + i; });
        tone(a, fx, 'green'); a.add(fx, 'mma-b-on');
      }, wait: 3400 },
      { line: [17, 18], say: '流暢なキャプションを信用しないこと。それが主張する内容を、画像に写っているものと照合します。', run: function (a) {
        a.show(HA + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fusion': {
      facts: [
        ['後期融合（late fusion）', '各モダリティに専用のモデルがあり、その出力を組み合わせる（平均、投票、小さなメタモデル）'],
        ['早期融合（early fusion）', 'まず特徴量やトークンを結合し、1 つのモデルが両方から一緒に学習する'],
        ['中間融合（middle fusion）', '別々のエンコーダーのあと、クロスアテンションや共有 Transformer で混ぜ合わせる。VLM の一般的な設計'],
        ['プロジェクター', '画像エンコーダーの出力を、言語モデルのトークン空間に写す小さな層'],
        ['関連項目', '感情 AI コースでは、重み付きの後期融合による平均を紹介しています。このレッスンでは、平均がうまくいかない場面を示します']
      ],
      pitfalls: [
        '信号がモダリティ間の食い違いにあるのに、モダリティごとのスコアを平均すること。後期融合にはそれが見えません。',
        '入力が欠けた場合（カメラがオフ、音声なし）の対策がないまま早期融合を使うこと。モデルはその入力なしで学習したことがありません。',
        '1 つのモダリティ（たいていはテキスト）が学習を支配し、モデルがもう一方を黙って無視するようになること。',
        '融合を全体の正解率だけで評価すること。モダリティ同士が食い違うケースをテストしましょう。'
      ],
      uses: [
        '出品や広告のチェック：写真はタイトルや価格と一致している？',
        '動画理解：フレーム、音声、画面上の文字をまとめて扱う。',
        'ロボットや自動車：カメラ、LiDAR、地図。センサーが 1 つ故障したときのために、後期融合のフォールバックを持つことが多い。'
      ],
      interview: [
        { q: 'あえて後期融合を選ぶのはどんなときですか？', a: '入力がよく欠けるとき、各モダリティにすでに強力なモデルがあるとき、またはすべてを再学習せずにモダリティを追加・交換したいときです。デバッグもしやすくなります。' },
        { q: 'なぜ後期融合は、写真とキャプションの食い違いを見逃すことがあるのですか？', a: '各モデルは自分の入力だけをスコア付けするので、どちらも両者の関係を見られません。手がかりはペアにあり、それを比較できるのは両方の入力を見るモデルだけです。' },
        { q: 'ほとんどの視覚言語モデルは、どう融合していますか？', a: '画像エンコーダーがパッチをベクトルに変え、プロジェクターがそれを言語モデルの埋め込み空間に写し、Transformer のアテンションが画像トークンとテキストトークンを混ぜ合わせます。' }
      ]
    },

    'grounding': {
      facts: [
        ['グラウンディング（根拠付け）', '言葉を画像内の場所に結びつけること：ボックス、マスク、または点'],
        ['オープンボキャブラリー', 'クラスは固定リストではなく、自由なテキストから決まる。従来の検出器とは異なる'],
        ['領域のスコアリング', '提案された領域とフレーズを 1 つの空間にエンコードし、コサインが最も高いものを選ぶ'],
        ['IoU', '2 つのボックスの重なり ÷ 和集合。0.5 以上が一般的な「ヒット」の基準'],
        ['テキストとしてのボックス', 'ボックスの座標をトークンとして書き出す視覚言語モデルもある。例：正規化した x1 y1 x2 y2'],
        ['関連項目', '固定クラスの検出と mAP は Computer Vision コースで扱う。ここではクラスがフレーズから決まる']
      ],
      pitfalls: [
        '一致するものがないときでも、常に最良のボックスを返すこと。スコアの下限を設け、「見つかりません」を許しましょう。',
        '領域を物体の種類だけでスコア付けしたときの、属性の取り違え（「red mug」に対して青いマグ）。',
        '座標系の混同：ピクセルか 0–1 か 0–1000 か、(x, y, w, h) か (x1, y1, x2, y2) か。',
        'ラベル付きデータセットでの IoU ではなく、数枚の写真を目で見てグラウンディングを評価すること。'
      ],
      uses: [
        'ビジュアルアシスタントやショッピングアプリでの、「どこにあるか見せて」への回答。',
        'サムネイル用に、商品や顔を自動で切り抜く。',
        'キャプションのチェック：言及されたすべての物体にボックスがあるべき（次のレッスン）。'
      ],
      interview: [
        { q: 'グラウンディングは物体検出とどう違いますか？', a: '検出器は、固定されたクラスのリストについてボックスを見つけます。グラウンディングは、属性や関係も含む自由なテキストのフレーズに合う領域を見つけるので、処理の中にテキストエンコーダーや言語モデルが必要です。' },
        { q: '物体が存在しないとき、グラウンディング API は何を返すべきですか？', a: '明示的な「見つかりません」（None）です。ラベル付きデータで調整したスコアのしきい値で判断します。デフォルトで最良のボックスを返してはいけません。' },
        { q: 'グラウンディングはどう評価しますか？', a: '画像・フレーズ・ボックスの 3 つ組からなるラベル付きデータで、IoU ≥ 0.5 となる予測の割合（accuracy@0.5）と、存在しない物体を正しく「見つかりません」と報告できた頻度を測ります。' }
      ]
    },

    'mm-hallucination': {
      facts: [
        ['物体ハルシネーション', '出力が、画像にない物体に言及する'],
        ['率（言及単位）', '言及されたが存在しない物体 ÷ 言及されたすべての物体。テストセット全体で平均する'],
        ['プローブ質問', '存在しないとわかっている物体について yes/no で尋ねる。多くのモデルは「yes」に傾く'],
        ['言語の事前知識', 'よく一緒に登場する単語（皿 → フォーク）が、キャプションを画像から引き離す'],
        ['緩和策', '先にグラウンディングしてから描写する、検出器によるチェック、「確信がなければ不明と答えて」というプロンプト、高解像度の入力'],
        ['関連項目', 'テキストのみのハルシネーションは LLM コースで扱う。ここでの証拠はピクセル']
      ],
      pitfalls: [
        '書き漏らしをハルシネーションとして数えること。それは別の（網羅性の）問題です。',
        '物体だけをテストすること。属性、数、関係、画像内の文字でも失敗します。',
        '検出器をうのみにすること。検出器にも誤りがあるので、人による抜き取り確認をしましょう。',
        'きれいな写真だけのテストセット。ぼやけた画像、暗い画像、ごちゃごちゃした画像では、ハルシネーションが増えます。'
      ],
      uses: [
        '特徴をでっち上げてはならない代替テキストや商品説明。',
        '保険や点検の写真。でっち上げの「ひび」はお金に直結します。',
        '新しいビジョンモデルのバージョンのリリースゲート。'
      ],
      interview: [
        { q: '物体ハルシネーションはどう測りますか？', a: '各出力が言及する物体を抽出し、それぞれをラベルや信頼できる検出器と照合し、難しい写真も含むテストセットで「言及されたが存在しない ÷ 言及された」を報告します。' },
        { q: '原因を 2 つ挙げてください。', a: '強い言語の事前知識（よく一緒に登場する物体）と、弱い視覚的証拠（低解像度、小さな物体、暗い写真やごちゃごちゃした写真）です。' },
        { q: '物体を書き漏らすことはハルシネーションですか？', a: 'いいえ。それは書き漏らし（網羅性の問題）です。対策が異なるので、別に追跡します。' }
      ]
    }
  });
})();
