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
    a.set('em1-ar' + i + 'v', 'valence ' + sgn(AC_S[i].v[0]) + ' · arousal ' + sgn(AC_S[i].v[1]));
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
    level: 'core', id: 'affective-computing', title: 'What Is Affective Computing', pillar: 'Foundations', file: 'emotion_space.py',
    tag: 'Describe emotion as <b>categories</b> (joy, anger …) or as <b>dimensions</b> — valence and arousal — and keep in mind that AI sees signals, not feelings.',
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
      I('em1-acl', 420, 22, 'one common set: <b>6 basic categories</b>', { cls: 'label hidden' }) +
      AC_CAT.map(function (c, k) {
        var h = acHome(k);
        return I('em1-ac' + k, h[0], h[1], c, { w: AC_CW, h: AC_CH, cls: 'chip em1-cat ' + AC_TONE[k] + ' hidden' });
      }).join('') +
      I('em1-apl', 20, 40, '', { w: 380, h: 346, cls: 'region em1-plane hidden' }) +
      I('em1-axv', 300, AC_O[1] + 6, 'valence → pleasant', { w: 96, cls: 'em1-axl em1-r hidden' }) +
      I('em1-axn', 26, AC_O[1] + 6, 'unpleasant', { w: 90, cls: 'em1-axl hidden' }) +
      I('em1-axa', AC_O[0] + 8, 44, '↑ arousal: excited', { w: 140, cls: 'em1-axl hidden' }) +
      I('em1-axc', AC_O[0] + 8, 364, 'calm', { w: 60, cls: 'em1-axl hidden' }) +
      acQuad('em1-aq0', 244, 66, 'excited · elated', 'em1-r green') +
      acQuad('em1-aq1', 28, 66, 'tense · angry', 'red') +
      acQuad('em1-aq2', 28, 336, 'sad · tired', 'blue') +
      acQuad('em1-aq3', 244, 336, 'relaxed · content', 'em1-r green') +
      AC_S.map(function (s, i) { return acDot('em1-ap' + i, s.v, String(i + 1), 'blue'); }).join('') +
      acDot('em1-ape', AC_FINE, 'e', 'purple em1-ring') +
      AC_S.map(function (s, i) {
        return I('em1-ar' + i, 420, 114 + i * 48,
          '<div class="em1-rt"><b class="em1-ix">' + (i + 1) + '</b><span class="em1-txt">“' + s.t + '”</span></div>' +
          '<div class="em1-rs"><code id="em1-ar' + i + 'v">valence ? · arousal ?</code><b class="em1-rc" id="em1-ar' + i + 'c"></b></div>',
          { w: 360, h: 44, cls: 'em1-row blue hidden' });
      }).join('') +
      I('em1-afe', 420, 310, '<div class="hd">“I’m fine.” — expressed vs felt</div>' +
        '<div class="em1-kv"><i>expressed</i><b>valence ' + sgn(AC_FINE[0]) + ' · arousal ' + sgn(AC_FINE[1]) + '</b></div>' +
        '<div class="em1-kv"><i>felt</i><b>unknown — only the person knows</b></div>', { w: 360, cls: 'card purple hidden' }) +
      moral('em1-amoral', 398, 'Models label expressed signals — not what a person feels'),
    steps: [
      { line: [1, 2], say: 'One way to describe emotion: a short list of <b>categories</b>. A common list has six: joy, anger, sadness, fear, surprise and disgust.', run: function (a) {
        a.show('em1-acl');
        acHomeAll(a);
        acCats.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: [3, 4], say: 'Another way: two <b>dimensions</b>. <b>Valence</b> runs from unpleasant to pleasant; <b>arousal</b> runs from calm to excited.', run: function (a) {
        a.show('em1-apl');
        a.draw('em1-axx em1-axy');
        a.later(400, function () { a.show('em1-axv em1-axn em1-axa em1-axc'); });
      }, wait: 2800 },
      { line: [3, 4], say: 'Each corner has its own feel. A feeling can sit <b>anywhere</b> on the plane, not only in a named box.', run: function (a) {
        a.show('em1-aq0 em1-aq1 em1-aq2 em1-aq3');
      }, wait: 2600 },
      { line: [12, 13], say: '“We won the final!!” is very pleasant and very excited: <b>(' + sgn(AC_S[0].v[0]) + ', ' + sgn(AC_S[0].v[1]) + ')</b>, top right.', run: function (a) {
        a.show(acRows);
        acPlace(a, 0);
      }, wait: 2600 },
      { line: 14, say: '“Ugh, the bus is late.” is unpleasant and fairly tense: <b>(' + sgn(AC_S[1].v[0]) + ', ' + sgn(AC_S[1].v[1]) + ')</b>.', run: function (a) {
        a.show(acRows);
        acPlace(a, 1);
      }, wait: 2600 },
      { line: [15, 16], say: 'Tired and flat is unpleasant and calm. A quiet evening with tea is pleasant and calm.', run: function (a) {
        a.show(acRows);
        acPlace(a, 2);
        a.later(500, function () { acPlace(a, 3); });
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 17, 18, 19, 20, 21, 22], say: 'Put the six categories on the same plane and pick the <b>nearest</b>. Three fit well. The tea evening is <b>' +
        AC_NEAR[3].d.toFixed(2) + '</b> away from everything — the six have no word for “calm”.', run: function (a) {
        acOnPlane(a);
        a.later(600, function () { acNearest(a); });
      }, wait: 3400 },
      { line: [8, 9], say: 'Anger and fear sit only <b>' + AC_AF.toFixed(2) + '</b> apart: both unpleasant, both excited. Two numbers cannot always tell them apart.', run: function (a) {
        a.draw('em1-aaf');
        a.add('em1-ac1 em1-ac3', 'glow');
        a.add(['em1-ac0', 'em1-ac2', 'em1-ac4', 'em1-ac5'], 'dim');
      }, wait: 3000 },
      { line: [23, 24], say: 'A label describes what is <b>expressed</b>. “I’m fine.” reads as mildly pleasant, but the <b>felt</b> emotion could be anything — a smile can be politeness.', run: function (a) {
        a.rm('em1-ac1 em1-ac3', 'glow');
        a.rm(acCats, 'dim');
        a.rm('em1-aaf', 'drawn');
        a.show('em1-ape em1-afe');
      }, wait: 3400 },
      { line: [23, 24], say: 'Affective computing works with signals of emotion. It never reads a mind.', run: function (a) {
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
    level: 'core', id: 'text-emotion', title: 'Sentiment & Emotion in Text', pillar: 'Text', file: 'text_emotion.py',
    tag: 'From a word <b>lexicon</b> that adds up scores, to a <b>classifier</b> that gives a probability for each emotion — and why sarcasm fools both.',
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
      I('em1-tl', 30, 6, 'input text', { cls: 'label hidden' }) +
      I('em1-tctx', 120, 0, 'context: <b>“Third delay this week.”</b>', { cls: 'chip amber hidden' }) +
      range(TX_NT).map(function (i) {
        return I('em1-tt' + i, 30 + i * 100, 32, '<b class="em1-tw" id="em1-tt' + i + 'w"></b><span class="em1-ts" id="em1-tt' + i + 's">·</span>',
          { w: 92, h: 54, cls: 'em1-tok gray hidden' });
      }).join('') +
      I('em1-tlx', 30, 104, '<div class="hd">lexicon · word → score</div>' +
        '<div class="em1-lx">' + TX_LEXK.map(function (w, k) {
          return '<span class="em1-lxw ' + (TX_LEX[w] > 0 ? 'green' : 'red') + '" id="em1-tx' + k + '"><i>' + w + '</i><b>' + sgn(TX_LEX[w], 0) + '</b></span>';
        }).join('') + '</div>' +
        '<div class="em1-kv"><i>not/never/no</i><b id="em1-tng">ignored</b></div>' +
        '<div class="em1-kv"><i>total</i><b id="em1-tlt">–</b></div>', { w: 230, cls: 'card blue hidden' }) +
      I('em1-tsc', 290, 104, '<div class="hd">score = sum of word scores</div>' +
        '<div class="em1-eq" id="em1-teq">–</div>' +
        '<div class="em1-mt"><span class="em1-mz"></span><b class="em1-mk gray" id="em1-tmk"></b></div>' +
        '<div class="em1-mtl"><span>−6 negative</span><span>0</span><span>positive +6</span></div>' +
        '<div class="field"><i>verdict</i><b id="em1-tvd">–</b></div>', { w: 480, cls: 'card amber hidden' }) +
      I('em1-tcl', 290, 104, '<div class="hd">classifier · P(emotion | text)</div>' +
        TX_EMO.map(function (e, k) {
          return '<div class="em1-br" id="em1-tr' + k + '"><span class="em1-bl">' + e + '</span><span class="em1-bt"><i id="em1-tb' + k + '"></i></span>' +
            '<b class="em1-bv" id="em1-tv' + k + '">–</b></div>';
        }).join('') +
        '<div class="field"><i>top label</i><b id="em1-ttop">–</b></div>', { w: 480, cls: 'card purple hidden' }) +
      I('em1-tnote', 30, 346, 'Slang, emoji, dialects and new topics all shift the scores. A model trained on product reviews may fail on medical chats — <b>test it on each kind of text and each group of users</b>.',
        { w: 740, cls: 'em1-note hidden' }) +
      moral('em1-tmoral', 398, 'Text gives clues, not certainty: read probabilities and context'),
    steps: [
      { line: [1, 2, 13], say: 'A <b>lexicon</b> is a list of words with sentiment scores. Here is a short review: “The food was not good”.', run: function (a) {
        a.show('em1-tl em1-tlx');
        txShow(a, TX_A, null);
      }, wait: 2600 },
      { line: [4, 5, 6, 9, 10], say: 'Look up each word and add the scores. Only “good” is in the lexicon, so the total is <b>' + sgn(TX_NAIVE, 0) + '</b> — positive. That is wrong.', run: function (a) {
        var sc = txScores(TX_A, false);
        txShow(a, TX_A, sc);
        txLexHi(a, ['good']);
        a.show('em1-tsc');
        a.set('em1-teq', txEq(sc));
        a.set('em1-tng', 'ignored');
        a.set('em1-tlt', sgn(TX_NAIVE, 0));
        txMeter(a, TX_NAIVE);
        a.set('em1-tvd', 'positive ✗');
        tone(a, 'em1-tsc', 'red');
      }, wait: 3000 },
      { line: [3, 7, 8, 10, 11], say: 'Add a <b>negation rule</b>: “not” flips the next scored word. “good” becomes <b>' + sgn(TX_NEGS, 0) + '</b>, so the review is negative.', run: function (a) {
        var sc = txScores(TX_A, true);
        txShow(a, TX_A, sc);
        txLexHi(a, ['good']);
        a.show('em1-tsc');
        a.set('em1-teq', txEq(sc));
        a.set('em1-tng', 'flip next');
        a.set('em1-tlt', sgn(TX_NEGS, 0));
        txMeter(a, TX_NEGS);
        a.set('em1-tvd', 'negative ✓');
        tone(a, 'em1-tsc', 'green');
      }, wait: 3000 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'Sentiment is one number. <b>Emotion</b> asks <i>which</i> feeling. A trained classifier gives a raw score per emotion; softmax turns them into probabilities that add up to 1.', run: function (a) {
        txLexHi(a, []);
        a.hide('em1-tsc');
        a.add('em1-tlx', 'dim');
        a.set('em1-tlt', '–');
        txShow(a, TX_C, null);
        a.show('em1-tcl');
        a.later(400, function () { txBars(a, 'c'); });
      }, wait: 3400 },
      { line: 21, say: 'Top label: <b>anger ' + TX_P.c[1].toFixed(2) + '</b>, then surprise ' + TX_P.c[TX_2ND].toFixed(2) + '. These are the model’s <b>confidence</b>, not a fact about the writer.', run: function (a) {
        txShow(a, TX_C, null);
        a.show('em1-tcl');
        txBars(a, 'c');
        a.set('em1-ttop', 'anger ' + TX_P.c[1].toFixed(2));
        tone(a, 'em1-tcl', 'purple');
      }, wait: 3000 },
      { line: [1, 2, 22], say: '<b>Sarcasm</b>: “Great, my flight is late again.” The lexicon gives +3 − 1 = <b>' + sgn(TX_SARC, 0) + '</b>, positive. The classifier says joy, but only <b>' + TX_P.b[0].toFixed(2) + '</b>. Both miss the point.', run: function (a) {
        var sc = txScores(TX_B, true);
        a.rm('em1-tlx', 'dim');
        txShow(a, TX_B, sc);
        txLexHi(a, ['great', 'late']);
        a.set('em1-tng', 'flip next');
        a.set('em1-tlt', sgn(TX_SARC, 0) + ' positive ✗');
        a.show('em1-tcl');
        txBars(a, 'b');
        a.set('em1-ttop', 'joy ' + TX_P.b[0].toFixed(2) + ' ✗ (sarcasm)');
        tone(a, 'em1-tcl', 'red');
      }, wait: 3600 },
      { line: [23, 24], say: 'Give it the <b>context</b> — the previous message, “Third delay this week.” Now anger wins with <b>' + TX_P.bc[1].toFixed(2) + '</b>.', run: function (a) {
        a.show('em1-tctx');
        txBars(a, 'bc');
        a.set('em1-ttop', 'anger ' + TX_P.bc[1].toFixed(2) + ' ✓');
        tone(a, 'em1-tcl', 'green');
        a.send('em1-tctx', 'em1-tcl', 'context');
      }, wait: 3200 },
      { line: [16, 17], say: 'Scores depend on the training data. Test on your own kind of text, and check accuracy for <b>each group</b> of users, not just on average.', run: function (a) {
        a.show('em1-tnote');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: 'Treat a text label as a clue with a confidence score.', run: function (a) {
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
    h += I('em1-vh' + t, 28, top + 6, (t ? '<b>B</b> · said tensely' : '<b>A</b> · said calmly') + ' — “I’m fine, thanks.”', { cls: 'label hidden' });
    h += I('em1-vr' + t, 330, top + 6, '–', { w: 200, cls: 'label em1-r hidden' });
    h += I('em1-vle' + t, 22, top + 98, 'energy', { w: 48, cls: 'em1-rl hidden' });
    h += I('em1-vlp' + t, 22, top + 128, 'pitch', { w: 48, cls: 'em1-rl hidden' });
    range(n).forEach(function (k) {
      var x = VO_X0 + k * VO_FW;
      h += I('em1-vf' + t + '-' + k, x, top + 28, '', { w: VO_FW, h: 64, cls: 'em1-fr hidden' });
      h += I('em1-ve' + t + '-' + k, x + 2, top + 96, '<i style="height:' + pct(VO[t].e[k]) + '"></i>', { w: VO_FW - 4, h: 26, cls: 'em1-ec ' + (t ? 'red' : 'blue') + ' hidden' });
      h += I('em1-vp' + t + '-' + k, x + 1, top + 126, VO[t].p[k] > 0 ? String(VO[t].p[k]) : '—', { w: VO_FW - 2, h: 22, cls: 'em1-pc ' + (VO[t].p[k] > 0 ? 'purple' : 'gray') + ' hidden' });
    });
    return h;
  };
  var VO_ROWS = [
    ['mean pitch', function (f) { return f.pitch.toFixed(0) + ' Hz'; }],
    ['pitch range', function (f) { return f.range + ' Hz'; }],
    ['loudness', function (f) { return f.energy.toFixed(2); }],
    ['speech rate', function (f) { return f.rate.toFixed(2) + '/s'; }],
    ['pauses', function (f) { return Math.round(f.pauses * 100) + '%'; }]
  ];
  var voFeat = function (a) {
    VO_ROWS.forEach(function (r, k) { a.set('em1-vfa' + k, r[1](VO_F[0])); a.set('em1-vfb' + k, r[1](VO_F[1])); });
  };
  var voPauses = function (a) {
    [0, 1].forEach(function (t) {
      VO[t].e.forEach(function (e, k) { if (e < VO_PAUSE) a.add('em1-vf' + t + '-' + k, 'em1-pause'); });
      a.show('em1-vr' + t);
      a.set('em1-vr' + t, VO_F[t].secs.toFixed(1) + ' s · ' + VO_SYL + ' syllables · <b>' + VO_F[t].rate.toFixed(2) + '/s</b>');
    });
  };
  var voAro = function (a) {
    [0, 1].forEach(function (t) { a.css('em1-vm' + t, 'left', pct((VO_F[t].arousal + 1) / 2)); });
    a.set('em1-vaa', 'A ' + sgn(VO_F[0].arousal) + ' · B ' + sgn(VO_F[1].arousal));
  };
  var VO_GUESS = ['angry?', 'excited?', 'afraid?', 'rushed?'];

  S.push({
    level: 'core', id: 'voice-emotion', title: 'Emotion in Voice', pillar: 'Voice', file: 'prosody.py',
    tag: 'Cut speech into short <b>frames</b>, measure <b>pitch, loudness, rate and pauses</b>, and see that they point to arousal far more than to a specific emotion.',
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
      I('em1-vft', 556, 48, '<div class="hd">features</div>' +
        '<div class="em1-fth"><span></span><b class="blue">A</b><b class="red">B</b></div>' +
        VO_ROWS.map(function (r, k) {
          return '<div class="em1-ftr"><i>' + r[0] + '</i><b id="em1-vfa' + k + '">–</b><b id="em1-vfb' + k + '">–</b></div>';
        }).join(''), { w: 224, cls: 'card amber hidden' }) +
      I('em1-var', 556, 246, '<div class="hd">arousal (toy formula)</div>' +
        '<div class="em1-am"><span class="em1-mz"></span><b class="em1-amk blue" id="em1-vm0">A</b><b class="em1-amk red" id="em1-vm1">B</b></div>' +
        '<div class="em1-mtl"><span>−1 calm</span><span>+1 excited</span></div>' +
        '<div class="em1-kv"><i>score</i><b id="em1-vaa">–</b></div>' +
        '<div class="em1-kv"><i>valence</i><b id="em1-vav">not measured</b></div>', { w: 224, cls: 'card green hidden' }) +
      I('em1-vq', 16, 342, '<span class="em1-ql">B sounds activated — but is it</span>' +
        VO_GUESS.map(function (g) { return '<span class="chip red em1-qc">' + g + '</span>'; }).join(''), { w: 524, cls: 'em1-guess hidden' }) +
      I('em1-vbl', 16, 342, 'Pitch also depends on the <b>speaker</b>: a high voice is not an excited voice. Compare each person with their <b>own calm baseline</b>.',
        { w: 524, cls: 'em1-note hidden' }) +
      moral('em1-vmoral', 398, 'Voice shows how activated someone sounds — not which emotion'),
    steps: [
      { line: [21, 22], say: 'The same words, “I’m fine, thanks.”, recorded twice. Take A is calm; take B is tense.', run: function (a) {
        a.show('em1-vt0 em1-vt1 em1-vh0 em1-vh1');
        a.draw('em1-vw0');
        a.later(500, function () { a.draw('em1-vw1'); });
      }, wait: 2800 },
      { line: [2, 3, 4, 5, 7], say: 'Cut the audio into short <b>frames</b> (here 100 ms so you can see them; real systems use 20–25 ms). Each frame gets its own measurements.', run: function (a) {
        a.show(voFrameIds(0).concat(voFrameIds(1)));
      }, wait: 2800 },
      { line: 8, say: '<b>Energy</b> (RMS) measures loudness per frame. Take B is more than twice as loud: <b>' + VO_F[1].energy.toFixed(2) + '</b> vs ' + VO_F[0].energy.toFixed(2) + '.', run: function (a) {
        a.show('em1-vle0 em1-vle1');
        a.show(voCellIds(0, 'e').concat(voCellIds(1, 'e')));
      }, wait: 2800 },
      { line: [9, 10], say: '<b>Pitch</b> (F0) is how high the voice is. Silent frames have no pitch. B sits around <b>' + VO_F[1].pitch.toFixed(0) + ' Hz</b>, A around ' + VO_F[0].pitch.toFixed(0) + ' Hz.', run: function (a) {
        a.show('em1-vlp0 em1-vlp1');
        a.show(voCellIds(0, 'p').concat(voCellIds(1, 'p')));
      }, wait: 2800 },
      { line: [14, 15], say: 'Quiet frames are <b>pauses</b>. A pauses after “fine”; B rushes: <b>' + VO_F[1].rate.toFixed(2) + '</b> syllables per second vs ' + VO_F[0].rate.toFixed(2) + '.', run: function (a) {
        voPauses(a);
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: 'Summarise each take as a small <b>feature vector</b>: pitch, pitch range, loudness, rate and pauses.', run: function (a) {
        a.show('em1-vft');
        a.later(300, function () { voFeat(a); });
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20, 24], say: 'A simple weighted sum maps the features to <b>arousal</b>: A = <b>' + sgn(VO_F[0].arousal) + '</b> (calm side), B = <b>' + sgn(VO_F[1].arousal) + '</b> (activated).', run: function (a) {
        a.show('em1-var');
        a.later(300, function () { voAro(a); });
      }, wait: 3000 },
      { line: 16, say: 'But <b>which</b> emotion? High pitch and loudness fit anger, fear, excitement — or just being late. Voice says little about <b>valence</b>.', run: function (a) {
        a.show('em1-vq');
        a.set('em1-vav', '? unclear');
        tone(a, 'em1-var', 'amber');
      }, wait: 3400 },
      { line: 17, say: 'And “high” depends on the speaker. Measure against each person’s <b>own baseline</b>, not one global number like 200 Hz.', run: function (a) {
        a.hide('em1-vq');
        a.show('em1-vbl');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: 'Voice is a good clue to how activated someone is, and a weak clue to what they feel.', run: function (a) {
        a.show('em1-vmoral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'affective-computing': {
      facts: [
        ['Affective computing', 'Systems that detect, interpret or respond to signals of human emotion; the term comes from MIT research in the 1990s'],
        ['Categorical view', 'A small set of discrete emotions such as joy, anger, sadness, fear, surprise and disgust; how universal they are is still debated'],
        ['Dimensional view', 'Emotion as a point on continuous axes: <b>valence</b> (unpleasant ↔ pleasant) and <b>arousal</b> (calm ↔ excited); some models add dominance'],
        ['Signal vs state', 'A smile, a word or a tone is an <b>expressed signal</b>. The <b>felt</b> state is private and can differ from what is shown']
      ],
      pitfalls: [
        'Treating a predicted label as the person’s true feeling. A model only sees behaviour, and people mask, perform and exaggerate.',
        'Assuming one label set fits every culture and context: the same expression can mean different things in different places.',
        'Forcing every input into a fixed list — calm, bored or proud may have no category, so the nearest label is a poor fit.'
      ],
      uses: [
        'Customer-support tools that flag frustrated messages so a human can step in.',
        'Research on mood and wellbeing, with consent, where data is self-reported as well as measured.',
        'Games and learning apps that adapt pace when a user seems bored or stuck.'
      ],
      interview: [
        { q: 'When would you choose dimensions over categories?', a: 'When feelings are mixed or subtle, or when you need a smooth scale (for example tracking tension over a call). Categories are easier to explain but force a single label; dimensions keep the nuance but lose specific names.' },
        { q: 'Why can a model not tell what someone really feels?', a: 'It only sees signals — words, voice, faces — and the link between those signals and inner state is loose and depends on the person, culture and situation. Labels from annotators are also their own judgement of the signal, not the person’s report.' },
        { q: 'What does “arousal” mean in the dimensional model?', a: 'How activated or energetic the state is, from calm or sleepy to alert or excited. It is separate from valence: anger and joy are both high arousal, but one is unpleasant and the other pleasant.' }
      ]
    },

    'text-emotion': {
      facts: [
        ['Lexicon method', 'Sum per-word scores from a hand-built list; fast and explainable, but blind to context'],
        ['Negation', 'Simple rules flip the polarity of the next sentiment word (“not good”); real text needs wider scope (“not at all what I hoped”)'],
        ['Classifier output', 'One raw score (logit) per emotion; softmax turns them into probabilities that sum to 1'],
        ['Hard cases', 'Sarcasm, irony, mixed feelings, slang, emoji and domain words (“sick” can be praise)']
      ],
      pitfalls: [
        'Reading a probability of 0.31 as an answer. Low top scores mean the model is unsure — route those to a human or say “unknown”.',
        'Ignoring context: a single message without the conversation around it hides sarcasm and references.',
        'Reporting only overall accuracy. Models often do worse on dialects and non-standard English, so measure each group separately.'
      ],
      uses: [
        'Tracking sentiment in product reviews and survey answers over time.',
        'Prioritising support tickets that sound angry or urgent.',
        'Moderation tools that flag possibly hostile messages for human review.'
      ],
      interview: [
        { q: 'Why does a word lexicon fail on sarcasm?', a: 'It scores words one by one. In “Great, my flight is late again” the word “great” is positive, but the meaning is the opposite. Sarcasm depends on context and expectation, which a word list cannot see.' },
        { q: 'What is the difference between sentiment and emotion classification?', a: 'Sentiment usually gives one polarity score (negative to positive). Emotion classification chooses between several feelings, such as anger, sadness or joy, often with a probability for each.' },
        { q: 'How would you handle low-confidence predictions?', a: 'Set a threshold on the top probability and return “unsure” or send the item to a person below it. Calibrate the scores on held-out data so that 0.8 really means about 80% correct.' }
      ]
    },

    'voice-emotion': {
      facts: [
        ['Prosody', 'How something is said: pitch (F0), loudness (energy), speaking rate, pauses and rhythm'],
        ['Frames', 'Speech is analysed in short frames of about 20–25 ms with a 10 ms step, because the signal changes quickly'],
        ['Arousal vs valence', 'Prosody tracks arousal fairly well; telling pleasant from unpleasant from voice alone is much harder'],
        ['Speaker baseline', 'Pitch and loudness vary a lot between people, so features are usually normalised per speaker']
      ],
      pitfalls: [
        'Comparing raw pitch across people: a naturally high voice is not an excited voice.',
        'Training on acted emotions. Actors exaggerate, so models trained on them often fail on natural speech.',
        'Ignoring the recording: microphone, distance and background noise change energy and pitch estimates.'
      ],
      uses: [
        'Call-centre analytics that track how tense a call becomes over time (with consent and disclosure).',
        'Voice assistants that slow down or offer help when the user sounds stressed.',
        'Speech-therapy and health research that tracks changes in a person’s own voice over time.'
      ],
      interview: [
        { q: 'Why is speech split into short frames?', a: 'Speech changes quickly, but over about 20–25 ms it is roughly steady. Measuring pitch and energy per frame gives a time series that can be summarised (mean, range, rate) or fed to a model.' },
        { q: 'Why does voice reveal arousal better than valence?', a: 'Arousal changes the body: breathing, muscle tension and effort raise pitch, loudness and speed. Anger, fear and joy all do this, so the same features fit several emotions with opposite valence.' },
        { q: 'How would you make voice features fairer across speakers?', a: 'Normalise each feature against the speaker’s own neutral speech (z-scores), test across ages, genders, accents and microphones, and report accuracy per group.' }
      ]
    }
  });
})();
