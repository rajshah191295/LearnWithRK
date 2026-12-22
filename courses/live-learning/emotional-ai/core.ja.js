/* Emotional AI track — Foundations (level 'core'): affective computing, emotion in text, emotion in voice.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed em1-). Practice: practice-core.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → text with a real minus sign and an explicit plus sign */
  var sgn = function (v, d) {
    var s = Math.abs(v).toFixed(d === undefined ? 2 : d);
    if (/^0\.?0*$/.test(s)) return s;
    return (v < 0 ? '−' : '+') + s;
  };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="wire ' + cls + '" d="' + d + '" pathLength="1"/>'; };
  var line = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. What is affective computing ======================= */
  /* category anchors on the valence–arousal plane (illustrative placements, after Russell's circumplex) */
  var AC_CAT = ['joy', 'anger', 'sadness', 'fear', 'surprise', 'disgust'];
  var AC_ANC = [[0.8, 0.5], [-0.6, 0.75], [-0.7, -0.4], [-0.75, 0.45], [0.1, 0.85], [-0.6, 0.25]];
  var AC_TONE = ['green', 'red', 'blue', 'purple', 'amber', 'gray'];
  /* example statements with (valence, arousal) as a human rater might score them */
  var AC_S = [
    { t: 'We won the final!!', v: [0.8, 0.7] },
    { t: 'Ugh, the bus is late.', v: [-0.35, 0.55] },
    { t: 'I just feel tired and flat.', v: [-0.6, -0.6] },
    { t: 'A quiet evening with tea.', v: [0.6, -0.5] }
  ];
  var AC_FINE = [0.2, -0.2];                     /* "I'm fine." — expressed only */
  var acDist = function (p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); };
  var AC_NEAR = AC_S.map(function (s) {
    var best = 0;
    AC_ANC.forEach(function (c, k) { if (acDist(s.v, c) < acDist(s.v, AC_ANC[best])) best = k; });
    return { k: best, d: acDist(s.v, AC_ANC[best]) };
  });
  var AC_GOOD = 0.5;                             /* nearer than this = a good fit */
  var AC_AF = acDist(AC_ANC[1], AC_ANC[3]);      /* anger ↔ fear */
  if (AC_NEAR.map(function (n) { return n.k; }).join() !== '0,1,2,0' || AC_NEAR[3].d.toFixed(2) !== '1.02' ||
    AC_NEAR[1].d.toFixed(2) !== '0.32' || AC_AF.toFixed(2) !== '0.34' || AC_NEAR[3].d < AC_GOOD || AC_NEAR[2].d > AC_GOOD) throw new Error('affective-computing: data');

  /* plane geometry: centre and scale */
  var AC_O = [210, 215], AC_SX = 160, AC_SY = 150;
  var acPt = function (v) { return [Math.round(AC_O[0] + v[0] * AC_SX), Math.round(AC_O[1] - v[1] * AC_SY)]; };
  var AC_CW = 78, AC_CH = 26;                    /* category chip size */
  var acHome = function (k) { return [420 + (k % 3) * 100, 46 + Math.floor(k / 3) * 32]; };
  var acCats = ids('em1-ac', 6), acRows = ids('em1-ar', 4), acPts = ids('em1-ap', 4);
  var acDot = function (id, v, label, cls) {
    var p = acPt(v);
    return I(id, p[0] - 11, p[1] - 11, label, { w: 22, h: 22, cls: 'em1-pt ' + cls + ' hidden' });
  };
  var acPlace = function (a, i) {
    a.show(['em1-ap' + i]);
    a.set('em1-ar' + i + 'v', '感情価 ' + sgn(AC_S[i].v[0]) + ' · 覚醒度 ' + sgn(AC_S[i].v[1]));
  };
  var acHomeAll = function (a) { range(6).forEach(function (k) { var h = acHome(k); a.move('em1-ac' + k, h[0], h[1]); }); };
  var acOnPlane = function (a) {
    range(6).forEach(function (k) { var p = acPt(AC_ANC[k]); a.move('em1-ac' + k, p[0] - AC_CW / 2, p[1] - AC_CH / 2); });
  };
  var acNearest = function (a) {
    range(4).forEach(function (i) {
      var n = AC_NEAR[i], ok = n.d < AC_GOOD;
      a.set('em1-ar' + i + 'c', '→ ' + AC_CAT[n.k] + ' <i>' + n.d.toFixed(2) + '</i>');
      tone(a, 'em1-ar' + i, ok ? 'green' : 'amber');
      tone(a, 'em1-ap' + i, ok ? 'green' : 'amber');
    });
  };
  var acQuad = function (id, x, y, html, align) {
    return I(id, x, y, html, { w: 150, cls: 'em1-quad ' + align + ' hidden' });
  };

  S.push({
    level: 'core', id: 'affective-computing', title: 'アフェクティブ・コンピューティングとは', pillar: '基礎', file: 'emotion_space.py',
    tag: '感情を<b>カテゴリー</b>（喜び、怒り …）または<b>次元</b>（感情価と覚醒度）で表します。そして、AI が見ているのは感情そのものではなくシグナルだということを忘れないでください。',
    code: [
      'import math',
      'CATEGORIES = ["joy", "anger", "sadness",',
      '              "fear", "surprise", "disgust"]',
      '# valence: -1 unpleasant .. +1 pleasant',
      '# arousal: -1 calm       .. +1 excited',
      'ANCHOR = {             # (valence, arousal)',
      '    "joy":      (.8, .5),',
      '    "surprise": (.1, .85),',
      '    "anger":    (-.6, .75),',
      '    "fear":     (-.75, .45),',
      '    "disgust":  (-.6, .25),',
      '    "sadness":  (-.7, -.4)}',
      'RATED = {',
      ' "We won the final!!": (.8, .7),',
      ' "Ugh, the bus is late.": (-.35, .55),',
      ' "I just feel tired and flat.": (-.6, -.6),',
      ' "A quiet evening with tea.": (.6, -.5)}',
      'def nearest(p):',
      '    d = lambda c: math.dist(p, ANCHOR[c])',
      '    return min(ANCHOR, key=d)',
      'for text, p in RATED.items():',
      '    print(text, nearest(p))',
      '# -> joy, anger, sadness, joy (poor fit)',
      '# a rating is the EXPRESSED signal only',
      'expressed = (.2, -.2)  # "I\'m fine." felt ?'
    ].join('\n'),
    html: svg(
      line('em1-axx', 40, AC_O[1], 384, AC_O[1], 'em1-ax', true) +
      line('em1-axy', AC_O[0], 382, AC_O[0], 50, 'em1-ax', true) +
      line('em1-aaf', acPt(AC_ANC[1])[0], acPt(AC_ANC[1])[1] + 12, acPt(AC_ANC[3])[0] + 10, acPt(AC_ANC[3])[1] - 12, 'em1-link', false)
    ) +
      I('em1-acl', 420, 22, 'よく使われる一例: <b>6 つの基本カテゴリー</b>', { cls: 'label hidden' }) +
      AC_CAT.map(function (c, k) {
        var h = acHome(k);
        return I('em1-ac' + k, h[0], h[1], c, { w: AC_CW, h: AC_CH, cls: 'chip em1-cat ' + AC_TONE[k] + ' hidden' });
      }).join('') +
      I('em1-apl', 20, 40, '', { w: 380, h: 346, cls: 'region em1-plane hidden' }) +
      I('em1-axv', 300, AC_O[1] + 6, '感情価 → 快', { w: 96, cls: 'em1-axl em1-r hidden' }) +
      I('em1-axn', 26, AC_O[1] + 6, 'unpleasant', { w: 90, cls: 'em1-axl hidden' }) +
      I('em1-axa', AC_O[0] + 8, 44, '↑ 覚醒度: 興奮', { w: 140, cls: 'em1-axl hidden' }) +
      I('em1-axc', AC_O[0] + 8, 364, 'calm', { w: 60, cls: 'em1-axl hidden' }) +
      acQuad('em1-aq0', 244, 66, '興奮 · 高揚', 'em1-r green') +
      acQuad('em1-aq1', 28, 66, '緊張 · 怒り', 'red') +
      acQuad('em1-aq2', 28, 336, '悲しみ · 疲れ', 'blue') +
      acQuad('em1-aq3', 244, 336, 'リラックス · 満足', 'em1-r green') +
      AC_S.map(function (s, i) { return acDot('em1-ap' + i, s.v, String(i + 1), 'blue'); }).join('') +
      acDot('em1-ape', AC_FINE, 'e', 'purple em1-ring') +
      AC_S.map(function (s, i) {
        return I('em1-ar' + i, 420, 114 + i * 48,
          '<div class="em1-rt"><b class="em1-ix">' + (i + 1) + '</b><span class="em1-txt">“' + s.t + '”</span></div>' +
          '<div class="em1-rs"><code id="em1-ar' + i + 'v">valence ? · arousal ?</code><b class="em1-rc" id="em1-ar' + i + 'c"></b></div>',
          { w: 360, h: 44, cls: 'em1-row blue hidden' });
      }).join('') +
      I('em1-afe', 420, 310, '<div class="hd">“I’m fine.” — 表に出た感情 vs 感じている感情</div>' +
        '<div class="em1-kv"><i>表に出た感情</i><b>感情価 ' + sgn(AC_FINE[0]) + ' · 覚醒度 ' + sgn(AC_FINE[1]) + '</b></div>' +
        '<div class="em1-kv"><i>感じている感情</i><b>不明 — 本人にしかわからない</b></div>', { w: 360, cls: 'card purple hidden' }) +
      moral('em1-amoral', 398, 'モデルがラベル付けするのは表に出たシグナルであり、本人の感情ではない'),
    steps: [
      { line: [1, 2], say: '感情を表す方法の 1 つは、短い<b>カテゴリー</b>のリストです。よく使われるリストには、喜び、怒り、悲しみ、恐れ、驚き、嫌悪の 6 つがあります。', run: function (a) {
        a.show('em1-acl');
        acHomeAll(a);
        acCats.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: [3, 4], say: 'もう 1 つの方法は 2 つの<b>次元</b>です。<b>感情価</b>は不快から快へ、<b>覚醒度</b>は穏やかから興奮へと変化します。', run: function (a) {
        a.show('em1-apl');
        a.draw('em1-axx em1-axy');
        a.later(400, function () { a.show('em1-axv em1-axn em1-axa em1-axc'); });
      }, wait: 2800 },
      { line: [3, 4], say: 'それぞれの隅には固有の感じがあります。感情は名前の付いた枠の中だけでなく、平面上の<b>どこにでも</b>位置できます。', run: function (a) {
        a.show('em1-aq0 em1-aq1 em1-aq2 em1-aq3');
      }, wait: 2600 },
      { line: [12, 13], say: '“We won the final!!” は、とても快で興奮度も高い状態です: <b>(' + sgn(AC_S[0].v[0]) + ', ' + sgn(AC_S[0].v[1]) + ')</b>、右上です。', run: function (a) {
        a.show(acRows);
        acPlace(a, 0);
      }, wait: 2600 },
      { line: 14, say: '“Ugh, the bus is late.” は不快で、かなり緊張しています: <b>(' + sgn(AC_S[1].v[0]) + ', ' + sgn(AC_S[1].v[1]) + ')</b>。', run: function (a) {
        a.show(acRows);
        acPlace(a, 1);
      }, wait: 2600 },
      { line: [15, 16], say: '「疲れて気分が沈んでいる」は不快で穏やか。「お茶を飲む静かな夜」は快で穏やかです。', run: function (a) {
        a.show(acRows);
        acPlace(a, 2);
        a.later(500, function () { acPlace(a, 3); });
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 17, 18, 19, 20, 21, 22], say: '6 つのカテゴリーを同じ平面に置き、<b>最も近い</b>ものを選びます。3 つはよく当てはまります。お茶の夜は、どのカテゴリーからも <b>' +
        AC_NEAR[3].d.toFixed(2) + '</b> 離れています。6 つのカテゴリーには「穏やか」を表す言葉がないのです。', run: function (a) {
        acOnPlane(a);
        a.later(600, function () { acNearest(a); });
      }, wait: 3400 },
      { line: [8, 9], say: '怒りと恐れの距離はわずか <b>' + AC_AF.toFixed(2) + '</b> です。どちらも不快で、どちらも興奮しています。2 つの数値だけでは、必ずしも区別できません。', run: function (a) {
        a.draw('em1-aaf');
        a.add('em1-ac1 em1-ac3', 'glow');
        a.add(['em1-ac0', 'em1-ac2', 'em1-ac4', 'em1-ac5'], 'dim');
      }, wait: 3000 },
      { line: [23, 24], say: 'ラベルが表すのは<b>表に出た</b>ものです。“I’m fine.” はやや快に読めますが、<b>感じている</b>感情は何であってもおかしくありません。笑顔は礼儀かもしれません。', run: function (a) {
        a.rm('em1-ac1 em1-ac3', 'glow');
        a.rm(acCats, 'dim');
        a.rm('em1-aaf', 'drawn');
        a.show('em1-ape em1-afe');
      }, wait: 3400 },
      { line: [23, 24], say: 'アフェクティブ・コンピューティングが扱うのは感情のシグナルです。心を読むことは決してできません。', run: function (a) {
        a.show('em1-amoral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Sentiment & emotion in text ======================= */
  var TX_LEX = { good: 2, great: 3, love: 3, bad: -2, late: -1, awful: -3 };
  var TX_LEXK = ['good', 'great', 'love', 'bad', 'late', 'awful'];
  var TX_NEG = { not: 1, never: 1, no: 1 };
  /* sentences: display tokens + lower-case words used for scoring */
  var TX_A = ['The', 'food', 'was', 'not', 'good'];
  var TX_C = ['They', 'cancelled', 'my', 'order', 'again!'];
  var TX_B = ['Great,', 'my', 'flight', 'is', 'late', 'again.'];
  var txWord = function (t) { return t.toLowerCase().replace(/[^a-z']/g, ''); };
  /* per-token scores; useNeg = apply the negation rule */
  var txScores = function (toks, useNeg) {
    var flip = 1;
    return toks.map(function (t) {
      var w = txWord(t);
      if (TX_NEG[w]) { if (useNeg) flip = -1; return null; }
      if (TX_LEX[w] !== undefined) { var s = flip * TX_LEX[w]; flip = 1; return s; }
      return 0;
    });
  };
  var txSum = function (sc) { return sc.reduce(function (s, v) { return s + (v || 0); }, 0); };
  var TX_EMO = ['joy', 'anger', 'sadness', 'fear', 'surprise', 'neutral'];
  var TX_LOG = {                                 /* toy logits from a stand-in classifier */
    c: [-1.0, 2.0, 0.8, -0.6, 1.0, 0.2],
    b: [1.2, 0.9, 0.1, -0.9, 0.5, 0.6],
    bc: [-0.3, 2.2, 0.9, -0.7, 0.2, 0.0]
  };
  var softmax = function (z) {
    var e = z.map(Math.exp), s = e.reduce(function (x, y) { return x + y; }, 0);
    return e.map(function (x) { return x / s; });
  };
  var TX_P = { c: softmax(TX_LOG.c), b: softmax(TX_LOG.b), bc: softmax(TX_LOG.bc) };
  var argmax = function (p) { var b = 0; p.forEach(function (v, k) { if (v > p[b]) b = k; }); return b; };
  var TX_TOP = { c: argmax(TX_P.c), b: argmax(TX_P.b), bc: argmax(TX_P.bc) };
  var TX_2ND = 4;                                /* surprise, runner-up for sentence c */
  var TX_NAIVE = txSum(txScores(TX_A, false)), TX_NEGS = txSum(txScores(TX_A, true)), TX_SARC = txSum(txScores(TX_B, true));
  if (TX_NAIVE !== 2 || TX_NEGS !== -2 || TX_SARC !== 2 || TX_TOP.c !== 1 || TX_TOP.b !== 0 || TX_TOP.bc !== 1 ||
    TX_P.c[1].toFixed(2) !== '0.51' || TX_P.c[TX_2ND].toFixed(2) !== '0.19' || TX_P.b[0].toFixed(2) !== '0.31' ||
    TX_P.b[1].toFixed(2) !== '0.23' || TX_P.bc[1].toFixed(2) !== '0.60' ||
    argmax(TX_P.c.map(function (v, k) { return k === 1 ? -1 : v; })) !== TX_2ND) throw new Error('text-emotion: data');

  var TX_NT = 6;
  var txTok = ids('em1-tt', TX_NT);
  var txBadge = function (v) { return v === null ? 'flip' : v === 0 ? '·' : sgn(v, 0); };
  /* show a sentence; scores = per-token scores or null (no badges) */
  var txShow = function (a, toks, scores) {
    range(TX_NT).forEach(function (i) {
      var id = 'em1-tt' + i;
      if (i >= toks.length) { a.hide(id); return; }
      a.show(id);
      a.text(id + 'w', toks[i]);
      a.rm(id, 'glow');
      if (!scores) { a.add(id, 'em1-nob'); tone(a, id, 'blue'); return; }
      a.rm(id, 'em1-nob');
      a.text(id + 's', txBadge(scores[i]));
      tone(a, id, scores[i] === null ? 'purple' : scores[i] > 0 ? 'green' : scores[i] < 0 ? 'red' : 'gray');
    });
  };
  var txMeter = function (a, score) {
    a.css('em1-tmk', 'left', pct((score + 6) / 12));
    tone(a, 'em1-tmk', score > 0 ? 'green' : score < 0 ? 'red' : 'gray');
  };
  var txEq = function (sc) {
    return sc.map(function (v) { return v === null ? '' : v < 0 ? '(' + sgn(v, 0) + ')' : String(v); })
      .filter(function (s) { return s; }).join(' + ') + ' = <b>' + sgn(txSum(sc), 0) + '</b>';
  };
  var txBars = function (a, key) {
    var p = TX_P[key], top = TX_TOP[key];
    TX_EMO.forEach(function (_, k) {
      a.css('em1-tb' + k, 'width', pct(p[k]));
      a.set('em1-tv' + k, p[k].toFixed(2));
      a.rm('em1-tr' + k, 'em1-top');
    });
    a.add('em1-tr' + top, 'em1-top');
  };
  var txLexHi = function (a, words) {
    TX_LEXK.forEach(function (w, k) { if (words.indexOf(w) !== -1) a.add('em1-tx' + k, 'em1-hit'); else a.rm('em1-tx' + k, 'em1-hit'); });
  };

  S.push({
    level: 'core', id: 'text-emotion', title: 'テキストのセンチメントと感情', pillar: 'テキスト', file: 'text_emotion.py',
    tag: '単語<b>辞書（レキシコン）</b>でスコアを合計する方法から、感情ごとに確率を出す<b>分類器</b>まで。そして、なぜ皮肉がその両方を欺くのかを見ます。',
    code: [
      'import math, re',
      'LEX = {"good": 2, "great": 3, "love": 3,',
      '       "bad": -2, "late": -1, "awful": -3}',
      'NEGATORS = {"not", "never", "no"}',
      'def lexicon_score(t):',
      '    score, flip = 0, 1',
      '    for w in re.findall(r"\\w+", t.lower()):',
      '        if w in NEGATORS:',
      '            flip = -1   # flips next word',
      '        elif w in LEX:',
      '            score += flip * LEX[w]',
      '            flip = 1',
      '    return score',
      'lexicon_score("The food was not good") # -2',
      'EMOTIONS = ["joy", "anger", "sadness",',
      '            "fear", "surprise", "neutral"]',
      'def classify(text, ctx=""):',
      '    z = model(ctx + text)  # stand-in model',
      '    e = [math.exp(v) for v in z]  # softmax',
      '    p = [x / sum(e) for x in e]',
      '    return dict(zip(EMOTIONS, p))',
      'classify("They cancelled my order again!")',
      'classify("Great, my flight is late again.")',
      'classify("Great, my flight is late again.",',
      '         ctx="Third delay this week. ")'
    ].join('\n'),
    html: svg() +
      I('em1-tl', 30, 6, '入力テキスト', { cls: 'label hidden' }) +
      I('em1-tctx', 120, 0, '文脈: <b>“Third delay this week.”</b>', { cls: 'chip amber hidden' }) +
      range(TX_NT).map(function (i) {
        return I('em1-tt' + i, 30 + i * 100, 32, '<b class="em1-tw" id="em1-tt' + i + 'w"></b><span class="em1-ts" id="em1-tt' + i + 's">·</span>',
          { w: 92, h: 54, cls: 'em1-tok gray hidden' });
      }).join('') +
      I('em1-tlx', 30, 104, '<div class="hd">辞書 · 単語 → スコア</div>' +
        '<div class="em1-lx">' + TX_LEXK.map(function (w, k) {
          return '<span class="em1-lxw ' + (TX_LEX[w] > 0 ? 'green' : 'red') + '" id="em1-tx' + k + '"><i>' + w + '</i><b>' + sgn(TX_LEX[w], 0) + '</b></span>';
        }).join('') + '</div>' +
        '<div class="em1-kv"><i>not/never/no</i><b id="em1-tng">無視</b></div>' +
        '<div class="em1-kv"><i>合計</i><b id="em1-tlt">–</b></div>', { w: 230, cls: 'card blue hidden' }) +
      I('em1-tsc', 290, 104, '<div class="hd">スコア = 単語スコアの合計</div>' +
        '<div class="em1-eq" id="em1-teq">–</div>' +
        '<div class="em1-mt"><span class="em1-mz"></span><b class="em1-mk gray" id="em1-tmk"></b></div>' +
        '<div class="em1-mtl"><span>−6 ネガティブ</span><span>0</span><span>ポジティブ +6</span></div>' +
        '<div class="field"><i>判定</i><b id="em1-tvd">–</b></div>', { w: 480, cls: 'card amber hidden' }) +
      I('em1-tcl', 290, 104, '<div class="hd">分類器 · P(emotion | text)</div>' +
        TX_EMO.map(function (e, k) {
          return '<div class="em1-br" id="em1-tr' + k + '"><span class="em1-bl">' + e + '</span><span class="em1-bt"><i id="em1-tb' + k + '"></i></span>' +
            '<b class="em1-bv" id="em1-tv' + k + '">–</b></div>';
        }).join('') +
        '<div class="field"><i>最上位ラベル</i><b id="em1-ttop">–</b></div>', { w: 480, cls: 'card purple hidden' }) +
      I('em1-tnote', 30, 346, 'スラング、絵文字、方言、新しい話題は、どれもスコアを変化させます。製品レビューで学習したモデルが、医療チャットではうまくいかないこともあります。<b>テキストの種類ごと、ユーザーグループごとにテストしましょう</b>。',
        { w: 740, cls: 'em1-note hidden' }) +
      moral('em1-tmoral', 398, 'テキストは確実な答えではなく手がかり: 確率と文脈を読む'),
    steps: [
      { line: [1, 2, 13], say: '<b>辞書（レキシコン）</b>は、単語とセンチメントスコアの一覧です。短いレビューを例にします: “The food was not good”。', run: function (a) {
        a.show('em1-tl em1-tlx');
        txShow(a, TX_A, null);
      }, wait: 2600 },
      { line: [4, 5, 6, 9, 10], say: '各単語を引いてスコアを合計します。辞書にあるのは “good” だけなので、合計は <b>' + sgn(TX_NAIVE, 0) + '</b>、つまりポジティブです。これは間違いです。', run: function (a) {
        var sc = txScores(TX_A, false);
        txShow(a, TX_A, sc);
        txLexHi(a, ['good']);
        a.show('em1-tsc');
        a.set('em1-teq', txEq(sc));
        a.set('em1-tng', 'ignored');
        a.set('em1-tlt', sgn(TX_NAIVE, 0));
        txMeter(a, TX_NAIVE);
        a.set('em1-tvd', 'ポジティブ ✗');
        tone(a, 'em1-tsc', 'red');
      }, wait: 3000 },
      { line: [3, 7, 8, 10, 11], say: '<b>否定ルール</b>を追加します: “not” は次のスコア付き単語の符号を反転させます。“good” は <b>' + sgn(TX_NEGS, 0) + '</b> になり、レビューはネガティブと判定されます。', run: function (a) {
        var sc = txScores(TX_A, true);
        txShow(a, TX_A, sc);
        txLexHi(a, ['good']);
        a.show('em1-tsc');
        a.set('em1-teq', txEq(sc));
        a.set('em1-tng', '次の語を反転');
        a.set('em1-tlt', sgn(TX_NEGS, 0));
        txMeter(a, TX_NEGS);
        a.set('em1-tvd', 'ネガティブ ✓');
        tone(a, 'em1-tsc', 'green');
      }, wait: 3000 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'センチメントは 1 つの数値です。<b>感情</b>は<i>どの</i>感情かを問います。学習済みの分類器は感情ごとに生のスコアを出し、softmax がそれを合計 1 の確率に変換します。', run: function (a) {
        txLexHi(a, []);
        a.hide('em1-tsc');
        a.add('em1-tlx', 'dim');
        a.set('em1-tlt', '–');
        txShow(a, TX_C, null);
        a.show('em1-tcl');
        a.later(400, function () { txBars(a, 'c'); });
      }, wait: 3400 },
      { line: 21, say: '最上位のラベル: <b>anger（怒り） ' + TX_P.c[1].toFixed(2) + '</b>、次が surprise（驚き） ' + TX_P.c[TX_2ND].toFixed(2) + '。これはモデルの<b>確信度</b>であり、書き手についての事実ではありません。', run: function (a) {
        txShow(a, TX_C, null);
        a.show('em1-tcl');
        txBars(a, 'c');
        a.set('em1-ttop', 'anger ' + TX_P.c[1].toFixed(2));
        tone(a, 'em1-tcl', 'purple');
      }, wait: 3000 },
      { line: [1, 2, 22], say: '<b>皮肉</b>: “Great, my flight is late again.” 辞書では +3 − 1 = <b>' + sgn(TX_SARC, 0) + '</b> でポジティブです。分類器は joy（喜び）としますが、確率はわずか <b>' + TX_P.b[0].toFixed(2) + '</b> です。どちらも本当の意味を捉えていません。', run: function (a) {
        var sc = txScores(TX_B, true);
        a.rm('em1-tlx', 'dim');
        txShow(a, TX_B, sc);
        txLexHi(a, ['great', 'late']);
        a.set('em1-tng', '次の語を反転');
        a.set('em1-tlt', sgn(TX_SARC, 0) + ' ポジティブ ✗');
        a.show('em1-tcl');
        txBars(a, 'b');
        a.set('em1-ttop', 'joy ' + TX_P.b[0].toFixed(2) + ' ✗（皮肉）');
        tone(a, 'em1-tcl', 'red');
      }, wait: 3600 },
      { line: [23, 24], say: '<b>文脈</b>として直前のメッセージ “Third delay this week.” を与えます。すると最上位は anger（怒り）になり、確率は <b>' + TX_P.bc[1].toFixed(2) + '</b>。', run: function (a) {
        a.show('em1-tctx');
        txBars(a, 'bc');
        a.set('em1-ttop', 'anger ' + TX_P.bc[1].toFixed(2) + ' ✓');
        tone(a, 'em1-tcl', 'green');
        a.send('em1-tctx', 'em1-tcl', 'context');
      }, wait: 3200 },
      { line: [16, 17], say: 'スコアは学習データに左右されます。自分たちが扱う種類のテキストでテストし、平均だけでなく<b>ユーザーグループごと</b>に正解率を確認しましょう。', run: function (a) {
        a.show('em1-tnote');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: 'テキストのラベルは、確信度付きの手がかりとして扱いましょう。', run: function (a) {
        a.show('em1-tmoral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Emotion in voice ======================= */
  /* the same words, "I'm fine, thanks." (3 syllables), recorded twice; toy 100 ms frames.
     pitch in Hz (0 = unvoiced / pause), energy = RMS loudness on a 0..1 scale */
  var VO_MS = 100, VO_SYL = 3, VO_BASE = 200, VO_PAUSE = 0.1;
  var VO = [
    { p: [0, 190, 185, 180, 0, 0, 175, 170, 168, 165, 160, 0], e: [0.04, 0.38, 0.40, 0.36, 0.05, 0.04, 0.34, 0.33, 0.31, 0.30, 0.28, 0.04] },
    { p: [0, 280, 305, 320, 310, 300, 290, 0], e: [0.05, 0.84, 0.90, 0.93, 0.88, 0.86, 0.80, 0.05] }
  ];
  var mean = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0) / xs.length; };
  var VO_F = VO.map(function (t) {
    var f0 = t.p.filter(function (p) { return p > 0; });
    var ev = t.e.filter(function (_, k) { return t.p[k] > 0; });
    var secs = t.p.length * VO_MS / 1000;
    var f = {
      pitch: mean(f0), range: Math.max.apply(null, f0) - Math.min.apply(null, f0), energy: mean(ev),
      secs: secs, rate: VO_SYL / secs, pauses: t.e.filter(function (e) { return e < VO_PAUSE; }).length / t.e.length
    };
    var aro = 0.003 * (f.pitch - VO_BASE) + (f.energy - 0.5) + 0.2 * (f.rate - 3);
    f.arousal = Math.max(-1, Math.min(1, aro));
    return f;
  });
  /* unvoiced frames must be exactly the quiet ones */
  VO.forEach(function (t) { t.p.forEach(function (p, k) { if ((p === 0) !== (t.e[k] < VO_PAUSE)) throw new Error('voice-emotion: frames'); }); });
  if (VO_F[0].pitch.toFixed(0) !== '174' || VO_F[1].pitch.toFixed(0) !== '301' || VO_F[0].range !== 30 || VO_F[1].range !== 40 ||
    VO_F[0].rate.toFixed(2) !== '2.50' || VO_F[1].rate.toFixed(2) !== '3.75' || sgn(VO_F[0].arousal) !== '−0.34' ||
    sgn(VO_F[1].arousal) !== '+0.82' || Math.round(VO_F[0].pauses * 100) !== 33 || Math.round(VO_F[1].pauses * 100) !== 25) throw new Error('voice-emotion: data');

  var VO_X0 = 72, VO_FW = 38;
  var VO_Y = [14, 178];                          /* top of each track region */
  var VO_WC = 30 + 32;                           /* wave centre offset inside a track */
  var voWave = function (t, top) {
    var n = VO[t].p.length * VO_FW, cy = top + VO_WC, ph = 0, d = 'M' + VO_X0 + ',' + cy;
    for (var x = 0; x <= n; x++) {
      var fk = Math.min(VO[t].p.length - 1, Math.floor(x / VO_FW));
      /* amplitude eases between frame centres */
      var c = (x - VO_FW / 2) / VO_FW, k0 = Math.max(0, Math.min(VO[t].p.length - 1, Math.floor(c))), k1 = Math.min(VO[t].p.length - 1, k0 + 1);
      var u = Math.max(0, Math.min(1, c - k0));
      var amp = 28 * (VO[t].e[k0] * (1 - u) + VO[t].e[k1] * u);
      var p = VO[t].p[fk];
      ph += (p > 0 ? p / 45 : 7) / VO_FW;
      d += ' L' + (VO_X0 + x) + ',' + (cy - amp * Math.sin(2 * Math.PI * ph)).toFixed(1);
    }
    return path('em1-vw' + t, d, 'em1-wave ' + (t ? 'red' : 'blue'));
  };
  var voFrameIds = function (t) { return ids('em1-vf' + t + '-', VO[t].p.length); };
  var voCellIds = function (t, kind) { return ids('em1-v' + kind + t + '-', VO[t].p.length); };
  var voTrack = function (t) {
    var top = VO_Y[t], n = VO[t].p.length, h = '';
    h += I('em1-vt' + t, 16, top, '', { w: 524, h: 156, cls: 'region em1-vreg hidden' });
    h += I('em1-vh' + t, 28, top + 6, (t ? '<b>B</b> · 緊張して発話' : '<b>A</b> · 落ち着いて発話') + ' — “I’m fine, thanks.”', { cls: 'label hidden' });
    h += I('em1-vr' + t, 330, top + 6, '–', { w: 200, cls: 'label em1-r hidden' });
    h += I('em1-vle' + t, 22, top + 98, 'エネルギー', { w: 48, cls: 'em1-rl hidden' });
    h += I('em1-vlp' + t, 22, top + 128, 'ピッチ', { w: 48, cls: 'em1-rl hidden' });
    range(n).forEach(function (k) {
      var x = VO_X0 + k * VO_FW;
      h += I('em1-vf' + t + '-' + k, x, top + 28, '', { w: VO_FW, h: 64, cls: 'em1-fr hidden' });
      h += I('em1-ve' + t + '-' + k, x + 2, top + 96, '<i style="height:' + pct(VO[t].e[k]) + '"></i>', { w: VO_FW - 4, h: 26, cls: 'em1-ec ' + (t ? 'red' : 'blue') + ' hidden' });
      h += I('em1-vp' + t + '-' + k, x + 1, top + 126, VO[t].p[k] > 0 ? String(VO[t].p[k]) : '—', { w: VO_FW - 2, h: 22, cls: 'em1-pc ' + (VO[t].p[k] > 0 ? 'purple' : 'gray') + ' hidden' });
    });
    return h;
  };
  var VO_ROWS = [
    ['平均ピッチ', function (f) { return f.pitch.toFixed(0) + ' Hz'; }],
    ['ピッチ幅', function (f) { return f.range + ' Hz'; }],
    ['音量', function (f) { return f.energy.toFixed(2); }],
    ['話速', function (f) { return f.rate.toFixed(2) + '/s'; }],
    ['ポーズ', function (f) { return Math.round(f.pauses * 100) + '%'; }]
  ];
  var voFeat = function (a) {
    VO_ROWS.forEach(function (r, k) { a.set('em1-vfa' + k, r[1](VO_F[0])); a.set('em1-vfb' + k, r[1](VO_F[1])); });
  };
  var voPauses = function (a) {
    [0, 1].forEach(function (t) {
      VO[t].e.forEach(function (e, k) { if (e < VO_PAUSE) a.add('em1-vf' + t + '-' + k, 'em1-pause'); });
      a.show('em1-vr' + t);
      a.set('em1-vr' + t, VO_F[t].secs.toFixed(1) + ' s · ' + VO_SYL + ' 音節 · <b>' + VO_F[t].rate.toFixed(2) + '/s</b>');
    });
  };
  var voAro = function (a) {
    [0, 1].forEach(function (t) { a.css('em1-vm' + t, 'left', pct((VO_F[t].arousal + 1) / 2)); });
    a.set('em1-vaa', 'A ' + sgn(VO_F[0].arousal) + ' · B ' + sgn(VO_F[1].arousal));
  };
  var VO_GUESS = ['怒り？', '興奮？', '恐れ？', '急いでいる？'];

  S.push({
    level: 'core', id: 'voice-emotion', title: '音声の感情', pillar: '音声', file: 'prosody.py',
    tag: '音声を短い<b>フレーム</b>に区切り、<b>ピッチ、音量、話速、ポーズ</b>を測ります。これらが示すのは、特定の感情よりもはるかに覚醒度であることを確かめます。',
    code: [
      'import numpy as np',
      '# stand-ins: load(wav), f0(frame) -> Hz',
      'def frames(x, sr, ms=100):  # real: ~25 ms',
      '    n = sr * ms // 1000',
      '    return [x[i:i + n] for i in',
      '            range(0, len(x) - n + 1, n)]',
      'def features(x, sr, syl):',
      '    fs = frames(x, sr)',
      '    e = np.sqrt([np.mean(f*f) for f in fs])',
      '    pitch = np.array([f0(f) for f in fs])',
      '    on = pitch > 0          # voiced frames',
      '    return {"pitch": pitch[on].mean(),',
      '            "range": np.ptp(pitch[on]),',
      '            "energy": e[on].mean(),',
      '            "rate": syl / (len(fs) * 0.1),',
      '            "pauses": 1 - on.mean()}',
      'def arousal(ft):         # toy weights only',
      '    a = (0.003 * (ft["pitch"] - 200)',
      '         + (ft["energy"] - 0.5)',
      '         + 0.2 * (ft["rate"] - 3))',
      '    return float(np.clip(a, -1, 1))',
      'for take in ["calm.wav", "tense.wav"]:',
      '    x, sr = load(take)     # same words',
      '    print(arousal(features(x, sr, 3)))',
      '# -> ' + VO_F[0].arousal.toFixed(2) + ' (calm take)   ' + VO_F[1].arousal.toFixed(2) + ' (tense take)'
    ].join('\n'),
    html: svg(voWave(0, VO_Y[0]) + voWave(1, VO_Y[1])) +
      voTrack(0) + voTrack(1) +
      I('em1-vft', 556, 48, '<div class="hd">特徴量</div>' +
        '<div class="em1-fth"><span></span><b class="blue">A</b><b class="red">B</b></div>' +
        VO_ROWS.map(function (r, k) {
          return '<div class="em1-ftr"><i>' + r[0] + '</i><b id="em1-vfa' + k + '">–</b><b id="em1-vfb' + k + '">–</b></div>';
        }).join(''), { w: 224, cls: 'card amber hidden' }) +
      I('em1-var', 556, 246, '<div class="hd">覚醒度（簡易式）</div>' +
        '<div class="em1-am"><span class="em1-mz"></span><b class="em1-amk blue" id="em1-vm0">A</b><b class="em1-amk red" id="em1-vm1">B</b></div>' +
        '<div class="em1-mtl"><span>−1 穏やか</span><span>+1 興奮</span></div>' +
        '<div class="em1-kv"><i>スコア</i><b id="em1-vaa">–</b></div>' +
        '<div class="em1-kv"><i>感情価</i><b id="em1-vav">測定しない</b></div>', { w: 224, cls: 'card green hidden' }) +
      I('em1-vq', 16, 342, '<span class="em1-ql">B は高ぶって聞こえる — でも、それは</span>' +
        VO_GUESS.map(function (g) { return '<span class="chip red em1-qc">' + g + '</span>'; }).join(''), { w: 524, cls: 'em1-guess hidden' }) +
      I('em1-vbl', 16, 342, 'ピッチは<b>話者</b>にも左右されます。高い声が興奮した声とは限りません。各人を<b>その人自身の落ち着いたときの基準</b>と比べましょう。',
        { w: 524, cls: 'em1-note hidden' }) +
      moral('em1-vmoral', 398, '音声からわかるのは、どの感情かではなく、どれだけ高ぶって聞こえるか'),
    steps: [
      { line: [21, 22], say: '同じ言葉 “I’m fine, thanks.” を 2 回録音しました。テイク A は落ち着いていて、テイク B は緊張しています。', run: function (a) {
        a.show('em1-vt0 em1-vt1 em1-vh0 em1-vh1');
        a.draw('em1-vw0');
        a.later(500, function () { a.draw('em1-vw1'); });
      }, wait: 2800 },
      { line: [2, 3, 4, 5, 7], say: '音声を短い<b>フレーム</b>に区切ります（ここでは見やすいように 100 ms。実際のシステムでは 20–25 ms）。各フレームごとに測定値を求めます。', run: function (a) {
        a.show(voFrameIds(0).concat(voFrameIds(1)));
      }, wait: 2800 },
      { line: 8, say: '<b>エネルギー</b>（RMS）はフレームごとの音量を表します。テイク B は 2 倍以上の大きさです: <b>' + VO_F[1].energy.toFixed(2) + '</b>、A は ' + VO_F[0].energy.toFixed(2) + '。', run: function (a) {
        a.show('em1-vle0 em1-vle1');
        a.show(voCellIds(0, 'e').concat(voCellIds(1, 'e')));
      }, wait: 2800 },
      { line: [9, 10], say: '<b>ピッチ</b>（F0）は声の高さです。無音のフレームにはピッチがありません。B はおよそ <b>' + VO_F[1].pitch.toFixed(0) + ' Hz</b>、A はおよそ ' + VO_F[0].pitch.toFixed(0) + ' Hz です。', run: function (a) {
        a.show('em1-vlp0 em1-vlp1');
        a.show(voCellIds(0, 'p').concat(voCellIds(1, 'p')));
      }, wait: 2800 },
      { line: [14, 15], say: '静かなフレームは<b>ポーズ</b>です。A は “fine” の後に間を置き、B は急いで話します: <b>' + VO_F[1].rate.toFixed(2) + '</b> 音節/秒、A は ' + VO_F[0].rate.toFixed(2) + '。', run: function (a) {
        voPauses(a);
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: 'それぞれのテイクを、ピッチ、ピッチの幅、音量、話速、ポーズからなる小さな<b>特徴量ベクトル</b>にまとめます。', run: function (a) {
        a.show('em1-vft');
        a.later(300, function () { voFeat(a); });
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20, 24], say: '単純な重み付き和で、特徴量を<b>覚醒度</b>に変換します: A = <b>' + sgn(VO_F[0].arousal) + '</b>（穏やか側）、B = <b>' + sgn(VO_F[1].arousal) + '</b>（高ぶっている）。', run: function (a) {
        a.show('em1-var');
        a.later(300, function () { voAro(a); });
      }, wait: 3000 },
      { line: 16, say: 'では、<b>どの</b>感情でしょうか？ 高いピッチと大きな音量は、怒り、恐れ、興奮、あるいは単に遅刻しそうなだけでも当てはまります。音声から<b>感情価</b>についてわかることはほとんどありません。', run: function (a) {
        a.show('em1-vq');
        a.set('em1-vav', '? 不明');
        tone(a, 'em1-var', 'amber');
      }, wait: 3400 },
      { line: 17, say: 'さらに、「高い」かどうかは話者によります。200 Hz のような全員共通の数値ではなく、各人の<b>その人自身の基準</b>と比べて測りましょう。', run: function (a) {
        a.hide('em1-vq');
        a.show('em1-vbl');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: '音声は、どれだけ高ぶっているかについては良い手がかりですが、何を感じているかについては弱い手がかりにすぎません。', run: function (a) {
        a.show('em1-vmoral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'affective-computing': {
      facts: [
        ['アフェクティブ・コンピューティング', '人間の感情のシグナルを検出・解釈し、それに応答するシステム。この用語は 1990 年代の MIT の研究に由来します'],
        ['カテゴリー的な見方', '喜び、怒り、悲しみ、恐れ、驚き、嫌悪のような少数の離散的な感情。それらがどれほど普遍的かは今も議論されています'],
        ['次元的な見方', '感情を連続した軸上の点として表します: <b>感情価</b>（不快 ↔ 快）と<b>覚醒度</b>（穏やか ↔ 興奮）。支配性（dominance）を加えるモデルもあります'],
        ['シグナルと状態', '笑顔、言葉、口調は<b>表に出たシグナル</b>です。<b>感じている</b>状態は本人だけのもので、表に出ているものとは異なる場合があります']
      ],
      pitfalls: [
        '予測されたラベルを本人の本当の感情として扱うこと。モデルが見ているのは振る舞いだけで、人は感情を隠したり、演じたり、誇張したりします。',
        '1 つのラベルセットがあらゆる文化や状況に当てはまると考えること。同じ表情でも、場所によって意味が異なることがあります。',
        'すべての入力を固定のリストに押し込むこと。穏やか、退屈、誇らしいといった感情にはカテゴリーがないことがあり、最も近いラベルでは当てはまりが悪くなります。'
      ],
      uses: [
        'いら立ったメッセージにフラグを立て、担当者が対応できるようにするカスタマーサポートツール。',
        '同意を得たうえで、測定に加えて自己申告のデータも用いる、気分やウェルビーイングの研究。',
        'ユーザーが退屈していそう、または行き詰まっていそうなときにペースを調整するゲームや学習アプリ。'
      ],
      interview: [
        { q: 'カテゴリーではなく次元を選ぶのはどんなときですか？', a: '感情が入り混じっていたり微妙だったりするとき、またはなめらかな尺度が必要なとき（たとえば通話中の緊張の変化を追跡する場合）です。カテゴリーは説明しやすい反面、ラベルを 1 つに決めてしまいます。次元はニュアンスを保てますが、具体的な名前は失われます。' },
        { q: 'なぜモデルには、人が本当に何を感じているかがわからないのですか？', a: 'モデルが見るのはシグナル（言葉、声、表情）だけで、それらと内面の状態との結びつきは緩く、人、文化、状況によって変わるからです。アノテーターが付けるラベルも、本人の報告ではなく、そのシグナルに対するアノテーター自身の判断です。' },
        { q: '次元モデルにおける「覚醒度（arousal）」とは何ですか？', a: '状態がどれだけ活性化しているか、エネルギッシュかを表すもので、穏やかで眠い状態から、覚醒した状態や興奮した状態までの幅があります。感情価とは別の軸です。怒りも喜びも覚醒度は高いですが、一方は不快で、もう一方は快です。' }
      ]
    },

    'text-emotion': {
      facts: [
        ['辞書ベースの手法', '手作業で作った一覧から単語ごとのスコアを合計します。高速で説明しやすい反面、文脈を考慮できません'],
        ['否定', '単純なルールは次のセンチメント語の極性を反転させます（“not good”）。実際のテキストでは、より広い範囲を扱う必要があります（“not at all what I hoped”）'],
        ['分類器の出力', '感情ごとに生のスコア（ロジット）が 1 つずつ出力され、softmax がそれを合計 1 の確率に変換します'],
        ['難しいケース', '皮肉、アイロニー、入り混じった感情、スラング、絵文字、分野特有の言葉（“sick” が称賛になることもある）']
      ],
      pitfalls: [
        '確率 0.31 を答えとして読むこと。最上位のスコアが低いのは、モデルが確信を持てていないということです。そうしたケースは人に回すか、「不明」と答えましょう。',
        '文脈を無視すること。周囲の会話がない単発のメッセージでは、皮肉や何を指しているかが見えません。',
        '全体の正解率だけを報告すること。モデルは方言や標準的でない英語で性能が落ちることが多いため、グループごとに個別に測定しましょう。'
      ],
      uses: [
        '製品レビューやアンケート回答のセンチメントを継続的に追跡する。',
        '怒っている、または緊急に聞こえるサポートチケットを優先する。',
        '敵対的な可能性のあるメッセージにフラグを立て、人がレビューできるようにするモデレーションツール。'
      ],
      interview: [
        { q: '単語辞書はなぜ皮肉に弱いのですか？', a: '単語を 1 つずつ採点するからです。“Great, my flight is late again” では “great” はポジティブですが、意味は逆です。皮肉は文脈と期待に依存しており、単語リストではそれが見えません。' },
        { q: 'センチメント分類と感情分類の違いは何ですか？', a: 'センチメントは通常、1 つの極性スコア（ネガティブからポジティブ）を出します。感情分類は怒り、悲しみ、喜びなど複数の感情から選び、多くの場合それぞれに確率を付けます。' },
        { q: '確信度の低い予測はどのように扱いますか？', a: '最上位の確率にしきい値を設定し、それを下回る場合は「不明」を返すか、人に回します。0.8 が本当に約 80% の正解を意味するよう、ホールドアウトデータでスコアを較正（キャリブレーション）します。' }
      ]
    },

    'voice-emotion': {
      facts: [
        ['韻律（プロソディ）', '話し方: ピッチ（F0）、音量（エネルギー）、話速、ポーズ、リズム'],
        ['フレーム', '音声は短時間で変化するため、約 20–25 ms の短いフレームに区切り、10 ms ずつずらして分析します'],
        ['覚醒度と感情価', '韻律は覚醒度をかなりよく捉えますが、音声だけで快と不快を見分けるのははるかに困難です'],
        ['話者ごとの基準', 'ピッチや音量は人によって大きく異なるため、特徴量は通常、話者ごとに正規化します']
      ],
      pitfalls: [
        '生のピッチを人の間で比較すること。もともと高い声が興奮した声とは限りません。',
        '演技された感情で学習すること。俳優は誇張するため、それで学習したモデルは自然な発話でうまくいかないことがよくあります。',
        '録音条件を無視すること。マイク、距離、背景ノイズによって、エネルギーやピッチの推定値は変わります。'
      ],
      uses: [
        '通話がどれだけ緊張していくかを追跡するコールセンター分析（同意と開示が前提）。',
        'ユーザーがストレスを感じているように聞こえるとき、話すペースを落としたり手助けを提案したりする音声アシスタント。',
        '本人自身の声の経時的な変化を追跡する、言語療法や健康の研究。'
      ],
      interview: [
        { q: 'なぜ音声を短いフレームに区切るのですか？', a: '音声はすばやく変化しますが、約 20–25 ms の間ならほぼ一定です。フレームごとにピッチとエネルギーを測ると時系列が得られ、それを要約（平均、幅、速度）したり、モデルに入力したりできます。' },
        { q: 'なぜ音声からは感情価よりも覚醒度がわかりやすいのですか？', a: '覚醒度は身体を変化させます。呼吸、筋肉の緊張、力みによって、ピッチ、音量、速さが上がります。怒り、恐れ、喜びはいずれもこうした変化を起こすため、同じ特徴量が、感情価が正反対の複数の感情に当てはまってしまいます。' },
        { q: '話者間で音声特徴量をより公平にするにはどうしますか？', a: '各特徴量を話者自身の中立的な発話を基準に正規化し（z スコア）、年齢、性別、アクセント、マイクの違いをまたいでテストし、グループごとに正解率を報告します。' }
      ]
    }
  });
})();
