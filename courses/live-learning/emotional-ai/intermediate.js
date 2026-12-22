/* Emotional AI track — intermediate lessons: facial expressions & their limits, multimodal fusion,
 * empathetic chatbot replies.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: intermediate.css (every class and element id is prefixed em2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { return v.toFixed(d === undefined ? 2 : d); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var argmax = function (arr) { var b = 0; arr.forEach(function (v, i) { if (v > arr[b]) b = i; }); return b; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var wire = function (id, d, cls) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="' + d + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  /* a labelled bar row: <id>-b is the bar fill, <id>-v the value */
  var barRow = function (id, label, cls) {
    return '<div class="em2-br ' + (cls || '') + '" id="' + id + '"><span class="em2-bl">' + label + '</span>' +
      '<span class="em2-bar"><i id="' + id + '-b"></i></span><b class="em2-bv" id="' + id + '-v">–</b></div>';
  };
  var setBar = function (a, id, v) { a.css(id + '-b', 'width', pct(v)); a.set(id + '-v', num(v)); };
  var clearBar = function (a, id) { a.css(id + '-b', 'width', '0%'); a.text(id + '-v', '–'); };

  var S = [];

  /* ======================= 1. Facial expressions & their limits ======================= */
  /* action units (FACS) with toy intensities 0..1 for one schematic frame */
  var FX_AU = [
    { k: 'AU1', n: 'inner brow raise', v: 0.05 },
    { k: 'AU2', n: 'outer brow raise', v: 0.04 },
    { k: 'AU4', n: 'brow lower', v: 0.02 },
    { k: 'AU6', n: 'cheek raise', v: 0.25 },
    { k: 'AU12', n: 'lip corner pull', v: 0.85 },
    { k: 'AU15', n: 'lip corner down', v: 0.00 },
    { k: 'AU26', n: 'jaw drop', v: 0.10 }
  ];
  /* rules: expression → indexes into FX_AU (happy = AU6+AU12, surprise = AU1+AU2+AU26, sad = AU1+AU4+AU15) */
  var FX_R = [
    { n: 'happy', au: [3, 4] },
    { n: 'surprise', au: [0, 1, 6] },
    { n: 'sad', au: [0, 2, 5] }
  ];
  var FX_SC = FX_R.map(function (r) { return sum(r.au.map(function (i) { return FX_AU[i].v; })) / r.au.length; });
  var FX_BEST = argmax(FX_SC);
  var FX_TOT = sum(FX_SC);
  var FX_CONF = FX_SC[FX_BEST] / FX_TOT;
  if (FX_BEST !== 0 || num(FX_SC[0]) !== '0.55' || num(FX_SC[1]) !== '0.06' || num(FX_SC[2]) !== '0.02' ||
      num(FX_TOT) !== '0.64' || num(FX_CONF) !== '0.86') throw new Error('facial-expressions: data');
  var FX_AUN = function (r) { return r.au.map(function (i) { return FX_AU[i].k; }).join(' + '); };

  /* schematic face in a 220 x 260 box (never a real person) */
  var FX_PTS = [[50, 94], [71, 87], [92, 92], [128, 92], [149, 87], [170, 94],       /* brows */
    [58, 112], [84, 112], [136, 112], [162, 112],                                      /* eye corners */
    [110, 116], [101, 158], [119, 158],                                                /* nose */
    [34, 150], [186, 150], [60, 215], [160, 215], [110, 240]];                         /* jaw */
  var FX_MN = [[82, 196], [110, 198], [138, 196]];                                     /* mouth, neutral */
  var FX_MS = [[78, 188], [110, 205], [142, 188]];                                     /* mouth, smiling */
  if (FX_PTS.length + FX_MN.length !== 21) throw new Error('facial-expressions: landmarks');
  var dots = function (pts) {
    return pts.map(function (p) { return '<circle class="em2-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="3.6"/>'; }).join('');
  };
  var FX_FACE =
    '<svg class="em2-face" viewBox="0 0 220 260" width="220" height="260" aria-hidden="true">' +
      '<ellipse class="em2-head" cx="110" cy="136" rx="84" ry="104"/>' +
      '<path class="em2-ln" d="M50,94 Q70,84 92,92"/><path class="em2-ln" d="M128,92 Q150,84 170,94"/>' +
      '<ellipse class="em2-eye" cx="71" cy="112" rx="13" ry="7"/><ellipse class="em2-eye" cx="149" cy="112" rx="13" ry="7"/>' +
      '<circle class="em2-pup" cx="71" cy="112" r="3.5"/><circle class="em2-pup" cx="149" cy="112" r="3.5"/>' +
      '<path class="em2-ln em2-thin" d="M110,116 L101,158 Q110,164 119,158"/>' +
      '<g id="em2-fx-chk" class="em2-g em2-off"><path class="em2-ln em2-amb" d="M52,136 Q68,145 84,139"/>' +
        '<path class="em2-ln em2-amb" d="M136,139 Q152,145 168,136"/></g>' +
      '<g id="em2-fx-mn" class="em2-g"><path class="em2-ln" d="M82,196 Q110,200 138,196"/></g>' +
      '<g id="em2-fx-ms" class="em2-g em2-off"><path class="em2-ln em2-amb" d="M78,188 Q110,222 142,188"/></g>' +
      '<g id="em2-fx-lm" class="em2-g em2-off">' + dots(FX_PTS) + '</g>' +
      '<g id="em2-fx-lmn" class="em2-g em2-off">' + dots(FX_MN) + '</g>' +
      '<g id="em2-fx-lms" class="em2-g em2-off">' + dots(FX_MS) + '</g>' +
    '</svg>';
  var fxAuRows = ids('em2-fx-a', FX_AU.length);
  var fxScRows = ids('em2-fx-s', FX_R.length);
  var fxLims = ids('em2-fx-l', 3);
  var fxLim = function (k, x, title, text) {
    return I('em2-fx-l' + k, x, 298, '<b>' + title + '</b><span>' + text + '</span>', { w: 160, h: 94, cls: 'em2-lim amber hidden' });
  };
  /* the smiling end state of step 3 (re-applied by later steps so jumps land on the same picture) */
  var fxSmile = function (a) {
    a.add('em2-fx-mn em2-fx-lmn', 'em2-off');
    a.rm('em2-fx-ms em2-fx-chk', 'em2-off');
    a.rm('em2-fx-lms', 'em2-off');
  };

  S.push({
    level: 'mid', id: 'facial-expressions', title: 'Facial Expressions & Their Limits', pillar: 'Faces', file: 'face.py',
    tag: 'Face points become <b>action units</b>, action units become an <b>expression label</b> with a confidence — and a label is still only a guess.',
    code: [
      '# toy pipeline: frame -> points -> action units -> label',
      'frame = "schematic_face.png"      # no real person',
      '',
      'def landmarks(frame):             # stand-in detector',
      '    return [(50, 94), (71, 87)]   # ...21 (x, y) points',
      '',
      'def action_units(pts):            # stand-in, 0..1 each',
      '    return {"AU1": .05, "AU2": .04, "AU4": .02, "AU6": .25,',
      '            "AU12": .85, "AU15": .00, "AU26": .10}',
      '',
      'RULES = {"happy":    ["AU6", "AU12"],',
      '         "surprise": ["AU1", "AU2", "AU26"],',
      '         "sad":      ["AU1", "AU4", "AU15"]}',
      '',
      'def label(aus):',
      '    score = {e: sum(aus[u] for u in us) / len(us)',
      '             for e, us in RULES.items()}',
      '    best = max(score, key=score.get)',
      '    conf = score[best] / sum(score.values())',
      '    return best, round(conf, 2)',
      '',
      'aus = action_units(landmarks(frame))',
      'print(label(aus))     # (\'happy\', 0.86)',
      '# AU12 high but AU6 low: maybe a polite smile',
      '# a label describes the face, not the feeling'
    ].join('\n'),
    html: svg() +
      I('em2-fx-fr', 30, 40, '<span class="region-l">camera frame · schematic</span>' + FX_FACE, { w: 230, h: 300, cls: 'region hidden' }) +
      I('em2-fx-lmc', 30, 350, '<b>21</b> landmarks here · real: <b>68+</b>', { w: 230, cls: 'label em2-wrap hidden' }) +
      I('em2-fx-ah', 274, 14, 'action units (FACS) · intensity 0–1', { cls: 'label hidden' }) +
      FX_AU.map(function (u, i) {
        return I('em2-fx-a' + i, 274, 40 + i * 33,
          '<b class="em2-au">' + u.k + '</b><span class="em2-an">' + u.n + '</span>' +
          '<span class="em2-bar"><i id="em2-fx-a' + i + '-b"></i></span><b class="em2-bv" id="em2-fx-a' + i + '-v">–</b>',
          { w: 262, h: 28, cls: 'em2-au-row blue hidden' });
      }).join('') +
      I('em2-fx-sc', 550, 40, '<div class="hd">rules → score</div>' +
        FX_R.map(function (r, i) {
          return '<div class="em2-rule"><small>' + FX_AUN(r) + '</small>' + barRow('em2-fx-s' + i, r.n) + '</div>';
        }).join(''), { w: 220, cls: 'card purple hidden' }) +
      I('em2-fx-res', 550, 204, '<div class="hd">label(aus)</div>' +
        '<div class="em2-res"><b class="em2-big" id="em2-fx-rl">' + FX_R[FX_BEST].n + '</b><span>confidence <b class="em2-big">' + num(FX_CONF) + '</b></span></div>' +
        '<div class="em2-eq">' + num(FX_SC[FX_BEST]) + ' / ' + num(FX_TOT) + ' (all scores)</div>', { w: 220, cls: 'card green hidden' }) +
      fxLim(0, 274, 'A smile ≠ happiness', 'AU12 without AU6 is common in polite, social or nervous smiles.') +
      fxLim(1, 442, 'Context & culture', 'The same smile means different things at a party, an interview or a funeral.') +
      fxLim(2, 610, 'Posed ≠ natural', 'Many datasets use acted, strong faces. Real ones are subtle and mixed.') +
      moral('em2-fx-moral', 398, 'Faces show movements, not minds'),
    steps: [
      { line: [0, 1], say: 'The input is one camera frame. Here it is a <b>schematic face</b> — never a real person.', run: function (a) {
        a.show('em2-fx-fr');
      }, wait: 2400 },
      { line: [3, 4], say: 'A detector finds <b>landmarks</b>: points on the brows, eyes, nose, mouth and jaw. We draw 21; real detectors use 68 or more.', run: function (a) {
        a.rm('em2-fx-lm em2-fx-lmn', 'em2-off');
        a.show('em2-fx-lmc');
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'How the points move becomes <b>action units</b> (AUs). The mouth corners pull up: AU12 = <b>' + num(FX_AU[4].v) +
        '</b>. The cheeks barely lift: AU6 = <b>' + num(FX_AU[3].v) + '</b>.', run: function (a) {
        a.show('em2-fx-ah'); a.show(fxAuRows);
        fxSmile(a);
        a.later(400, function () { FX_AU.forEach(function (u, i) { setBar(a, 'em2-fx-a' + i, u.v); }); });
        a.later(500, function () { a.add('em2-fx-a4', 'glow'); });
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Simple <b>rules</b> link groups of AUs to labels. Happy = AU6 + AU12 (cheek raise + lip corner pull).', run: function (a) {
        a.rm('em2-fx-a4', 'glow');
        a.show('em2-fx-sc');
      }, wait: 2600 },
      { line: [14, 15, 16], say: 'Each label scores the <b>mean</b> of its AUs: happy <b>' + num(FX_SC[0]) + '</b>, surprise ' + num(FX_SC[1]) +
        ', sad ' + num(FX_SC[2]) + '.', run: function (a) {
        FX_R.forEach(function (r, i) { setBar(a, 'em2-fx-s' + i, FX_SC[i]); });
        a.add('em2-fx-s0', 'em2-top');
      }, wait: 2800 },
      { line: [17, 18, 19, 21, 22], say: 'Pick the best label and its share of all scores: <b>' + FX_R[FX_BEST].n + ', ' + num(FX_CONF) +
        '</b>. That is confidence about the <b>expression</b>, not a fact about the person.', run: function (a) {
        a.show('em2-fx-res');
        a.add('em2-fx-res', 'glow');
      }, wait: 3200 },
      { line: 23, say: 'Limit 1: AU6 is weak. A smile <b>without</b> the cheek raise often appears in polite, social or nervous smiles.', run: function (a) {
        a.rm('em2-fx-res', 'glow');
        tone(a, 'em2-fx-res', 'amber');
        a.text('em2-fx-rl', FX_R[FX_BEST].n + '?');
        tone(a, 'em2-fx-a3', 'amber'); a.add('em2-fx-a3', 'glow');
        a.show('em2-fx-l0');
      }, wait: 3200 },
      { line: 24, say: 'Limit 2: <b>context and culture</b>. People smile to be polite, to hide pain, or because the rules of a culture expect it.', run: function (a) {
        a.rm('em2-fx-a3', 'glow');
        a.show('em2-fx-l1');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Limit 3: rules and models are often built from <b>posed</b> photos of actors. Natural faces are weaker, mixed and change fast.', run: function (a) {
        a.show('em2-fx-l2');
        a.add('em2-fx-sc', 'glow');
      }, wait: 3200 },
      { line: 24, say: 'Report what the face does, with its confidence. Never claim to read what someone feels.', run: function (a) {
        a.rm('em2-fx-sc', 'glow');
        a.show('em2-fx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Combining text, voice & face ======================= */
  var MM_E = ['neutral', 'happy', 'sad', 'stressed'];
  var MM_C = [
    { k: 'text', h: 'text · “I’m fine”', p: [0.60, 0.20, 0.12, 0.08], w: 0.3 },
    { k: 'voice', h: 'voice · pitch, pace, tremor', p: [0.15, 0.05, 0.20, 0.60], w: 0.4 },
    { k: 'face', h: 'face · action units', p: [0.20, 0.10, 0.45, 0.25], w: 0.3 }
  ];
  /* late fusion over the channels that are present, weights re-normalised */
  var mmFuse = function (live) {
    var tw = sum(live.map(function (c) { return MM_C[c].w; }));
    return MM_E.map(function (_, i) { return sum(live.map(function (c) { return MM_C[c].w * MM_C[c].p[i]; })) / tw; });
  };
  var MM_ALL = mmFuse([0, 1, 2]), MM_TWO = mmFuse([0, 1]);
  var MM_TOPS = MM_C.map(function (c) { return argmax(c.p); });
  var MM_RW = [MM_C[0].w / (MM_C[0].w + MM_C[1].w), MM_C[1].w / (MM_C[0].w + MM_C[1].w)];
  MM_C.forEach(function (c) { if (Math.abs(sum(c.p) - 1) > 1e-9) throw new Error('multimodal-emotion: probs'); });
  if (MM_ALL.map(function (v) { return num(v); }).join() !== '0.30,0.11,0.25,0.34' ||
      MM_TWO.map(function (v) { return num(v); }).join() !== '0.34,0.11,0.17,0.38' ||
      argmax(MM_ALL) !== 3 || argmax(MM_TWO) !== 3 || MM_TOPS.join() !== '0,3,2' ||
      num(MM_RW[0]) !== '0.43' || num(MM_RW[1]) !== '0.57') throw new Error('multimodal-emotion: data');
  var MM_Y = [30, 142, 254];
  var mmCard = function (c, k) {
    return I('em2-mm-c' + k, 30, MM_Y[k], '<div class="hd">' + c.h + '</div>' +
      MM_E.map(function (e, i) { return barRow('em2-mm-c' + k + 'r' + i, e, 'em2-sm'); }).join(''),
      { w: 290, h: 106, cls: 'card ' + ['blue', 'purple', 'amber'][k] + ' em2-ch hidden' });
  };
  var mmFill = function (a, k) {
    MM_C[k].p.forEach(function (v, i) { setBar(a, 'em2-mm-c' + k + 'r' + i, v); });
    a.add('em2-mm-c' + k + 'r' + MM_TOPS[k], 'em2-top');
  };
  var mmFused = function (a, vals) {
    var b = argmax(vals);
    vals.forEach(function (v, i) { setBar(a, 'em2-mm-f' + i, v); });
    a.rm(ids('em2-mm-f', 4), 'em2-top');
    a.add('em2-mm-f' + b, 'em2-top');
  };
  var MM_SX = MM_C.map(function (c) { return num(c.w, 1) + '×' + num(c.p[3]); }).join(' + ');
  var MM_SP = MM_C.map(function (c) { return num(c.w * c.p[3], 3); }).join(' + ');

  S.push({
    level: 'mid', id: 'multimodal-emotion', title: 'Combining Text, Voice & Face', pillar: 'Fusion', file: 'fusion.py',
    tag: 'Each channel gives a probability per emotion; <b>late fusion</b> takes a weighted average — and disagreement is a signal to ask, not assume.',
    code: [
      'EMOS = ["neutral", "happy", "sad", "stressed"]',
      'audio, frame = "clip.wav", "face.png"   # stand-in inputs',
      'def text_model(words):      # stand-in: "I\'m fine"',
      '    return [0.60, 0.20, 0.12, 0.08]',
      'def voice_model(audio):     # stand-in: pitch, pace, tremor',
      '    return [0.15, 0.05, 0.20, 0.60]',
      'def face_model(frame):      # stand-in: action units',
      '    return [0.20, 0.10, 0.45, 0.25]',
      '',
      'W = {"text": 0.3, "voice": 0.4, "face": 0.3}',
      '',
      'def fuse(probs):            # late fusion',
      '    live = {c: p for c, p in probs.items() if p is not None}',
      '    total = sum(W[c] for c in live)      # re-normalise',
      '    return [sum(W[c] * p[i] for c, p in live.items()) / total',
      '            for i in range(len(EMOS))]',
      '',
      'probs = {"text": text_model("I\'m fine"),',
      '         "voice": voice_model(audio), "face": face_model(frame)}',
      'out = fuse(probs)           # [.30 .11 .25 .34] -> stressed',
      'top = lambda p: EMOS[p.index(max(p))]',
      'if len({top(p) for p in probs.values()}) > 1:',
      '    print("channels disagree: ask, don\'t assume")',
      'probs["face"] = None        # camera off',
      'out = fuse(probs)           # [.34 .11 .17 .38]'
    ].join('\n'),
    html: svg(
      MM_Y.map(function (y, k) { return wire('em2-mm-wr' + k, 'M392,' + (y + 53) + ' C430,' + (y + 53) + ' 430,112 466,112', 'em2-wire'); }).join('')
    ) +
      MM_C.map(mmCard).join('') +
      MM_C.map(function (c, k) {
        return I('em2-mm-w' + k, 330, MM_Y[k] + 39, '× <b id="em2-mm-w' + k + 'v">' + num(c.w, 1) + '</b>', { w: 62, h: 28, cls: 'em2-wt hidden' });
      }).join('') +
      I('em2-mm-off', 120, 290, 'camera off · <b>None</b>', { cls: 'chip red hidden' }) +
      I('em2-mm-f', 470, 30, '<div class="hd" id="em2-mm-fh">fuse(probs) · weighted average</div>' +
        MM_E.map(function (e, i) { return barRow('em2-mm-f' + i, e, 'em2-lg'); }).join(''), { w: 300, cls: 'card green hidden' }) +
      I('em2-mm-eq', 470, 180, '<div class="hd" id="em2-mm-eqh">stressed = Σ weight × prob</div>' +
        '<div class="em2-eq" id="em2-mm-eq1">' + MM_SX + '</div>' +
        '<div class="em2-eq" id="em2-mm-eq2">= ' + MM_SP + ' = <b>' + num(MM_ALL[3]) + '</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('em2-mm-flag', 470, 268, '<div class="hd">channels disagree</div>' +
        '<div class="em2-tops">' + MM_C.map(function (c, k) {
          return '<span class="em2-tp ' + ['blue', 'purple', 'amber'][k] + '"><i>' + c.k + '</i> ' + MM_E[MM_TOPS[k]] + '</span>';
        }).join('') + '</div>' +
        '<div class="em2-small">Ask gently; don’t label the person.</div>', { w: 300, cls: 'card red hidden' }) +
      moral('em2-mm-moral', 398, 'Combine channels, keep the doubt, ask rather than assume'),
    steps: [
      { line: [2, 3, 17], say: 'The words say <b>“I’m fine”</b>. A text model puts most of its probability on <b>neutral</b> (' + num(MM_C[0].p[0]) + ').', run: function (a) {
        a.show('em2-mm-c0');
        a.later(300, function () { mmFill(a, 0); });
      }, wait: 2600 },
      { line: [4, 5, 18], say: 'The voice tells another story: higher pitch, fast pace, a tremor. The voice model says <b>stressed</b> (' + num(MM_C[1].p[3]) + ').', run: function (a) {
        a.show('em2-mm-c1');
        a.later(300, function () { mmFill(a, 1); });
      }, wait: 2800 },
      { line: [6, 7, 18], say: 'The face model sees lowered lip corners and a frown: <b>sad</b> (' + num(MM_C[2].p[2]) + '). Every channel gives a probability for every emotion.', run: function (a) {
        a.show('em2-mm-c2');
        a.later(300, function () { mmFill(a, 2); });
      }, wait: 2800 },
      { line: 9, say: '<b>Late fusion</b> gives each channel a weight, usually tuned on labelled test data. Here voice gets ' + num(MM_C[1].w, 1) + '.', run: function (a) {
        a.show(ids('em2-mm-w', 3));
      }, wait: 2600 },
      { line: [11, 14, 15, 19], say: 'Each fused score is a weighted average. The top is <b>stressed, ' + num(MM_ALL[3]) + '</b> — only just above neutral at ' + num(MM_ALL[0]) + '.', run: function (a) {
        a.draw(ids('em2-mm-wr', 3));
        a.show('em2-mm-f');
        a.later(500, function () { mmFused(a, MM_ALL); });
      }, wait: 3000 },
      { line: 14, say: 'For stressed: ' + MM_SX.replace(/×/g, ' × ') + ' = <b>' + num(MM_ALL[3]) + '</b>. The loud voice signal pulls the result away from the words.', run: function (a) {
        a.show('em2-mm-eq');
        a.add('em2-mm-f3', 'em2-hl');
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'The three channels each pick a <b>different</b> top emotion. That is a reason to <b>ask</b> gently — not to tell the person how they feel.', run: function (a) {
        a.rm('em2-mm-f3', 'em2-hl');
        a.show('em2-mm-flag');
        a.add('em2-mm-flag', 'glow');
      }, wait: 3200 },
      { line: [23, 12, 13], say: 'Now the camera turns off. Drop the face channel and <b>re-normalise</b> the weights: 0.3 / 0.7 = ' + num(MM_RW[0]) +
        ', 0.4 / 0.7 = ' + num(MM_RW[1]) + '.', run: function (a) {
        a.rm('em2-mm-flag', 'glow');
        a.add('em2-mm-c2 em2-mm-w2', 'dim'); a.rm('em2-mm-wr2', 'drawn');
        a.show('em2-mm-off');
        a.set('em2-mm-w0v', num(MM_RW[0])); a.set('em2-mm-w1v', num(MM_RW[1])); a.text('em2-mm-w2v', '0');
        a.text('em2-mm-eqh', 'face missing → re-normalise');
        a.text('em2-mm-eq1', 'total weight = 0.3 + 0.4 = 0.7');
        a.text('em2-mm-eq2', 'text <b>' + num(MM_RW[0]) + '</b> · voice <b>' + num(MM_RW[1]) + '</b>');
      }, wait: 3200 },
      { line: 24, say: 'Fusion still works with two channels: stressed <b>' + num(MM_TWO[3]) + '</b>, neutral ' + num(MM_TWO[0]) + '. Less evidence means less certainty.', run: function (a) {
        a.text('em2-mm-fh', 'fuse(probs) · text + voice only');
        mmFused(a, MM_TWO);
      }, wait: 3000 },
      { line: [19, 24], say: 'More channels give a fuller picture, but never a verdict about someone’s inner state.', run: function (a) {
        a.show('em2-mm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Empathetic chatbot replies ======================= */
  var ER_M = [
    { t: 'Charged twice AGAIN. Third time this month!', emo: 'frustrated', word: 'frustrating', need: 'refund', inten: 0.62, dist: 0.05 },
    { t: 'I lost my job and can’t pay rent. I can’t cope anymore.', emo: 'overwhelmed', word: 'really hard', need: 'support', inten: 0.80, dist: 0.85 }
  ];
  var ER_K = ['ack', 'val', 'help', 'esc'];
  var ER_L = ['acknowledge', 'validate', 'help', 'escalate'];
  var ER_SAY = { ack: function (m) { return 'That sounds ' + m.word + '.'; },
    val: function () { return 'Being charged twice is not okay.'; },
    help: function () { return 'I have reversed the extra charge.'; },
    esc: function () { return 'I am connecting you to a person now.'; } };
  var erPlan = function (m) {
    if (m.dist >= 0.5) return ['ack', 'esc'];
    if (m.inten >= 0.4) return ['ack', 'val', 'help'];
    return ['help'];
  };
  var ER_P = ER_M.map(erPlan);
  if (ER_P[0].join() !== 'ack,val,help' || ER_P[1].join() !== 'ack,esc') throw new Error('empathetic-replies: data');
  var ER_FLAT = 'Refund request #4471 created.';
  var erChips = ids('em2-er-k', 4);
  var erPlanShow = function (a, plan) {
    ER_K.forEach(function (k, i) {
      var on = plan.indexOf(k) >= 0;
      tone(a, 'em2-er-k' + i, on ? (k === 'esc' ? 'red' : 'green') : 'gray');
      if (on) a.rm('em2-er-k' + i, 'dim'); else a.add('em2-er-k' + i, 'dim');
    });
  };
  var erDetect = function (a, m) {
    a.set('em2-er-emo', m.emo); a.set('em2-er-need', m.need);
    setBar(a, 'em2-er-in', m.inten); setBar(a, 'em2-er-di', m.dist);
    tone(a, 'em2-er-di', m.dist >= 0.5 ? 'red' : 'green');
  };
  var erSent = function (k, m, i) { return '<span class="em2-sent hidden" id="em2-er-s' + i + '">' + ER_SAY[k](m) + '</span> '; };

  S.push({
    level: 'mid', id: 'empathetic-replies', title: 'Empathetic Chatbot Replies', pillar: 'Responses', file: 'reply.py',
    tag: 'Estimate the user’s <b>emotion and need</b>, pick a strategy — acknowledge, validate, help or <b>escalate</b> — and never pretend to feel.',
    code: [
      'CLASSIFIER = {   # stand-in detector: message -> state',
      '    "msg1": {"emotion": "frustrated", "word": "frustrating",',
      '             "need": "refund", "intensity": .62, "distress": .05},',
      '    "msg2": {"emotion": "overwhelmed", "word": "really hard",',
      '             "need": "support", "intensity": .80, "distress": .85}}',
      'HUMANS = []                           # stand-in handoff queue',
      '',
      'def strategy(s):',
      '    if s["distress"] >= 0.5:          # safety first',
      '        return ["acknowledge", "escalate"]',
      '    if s["intensity"] >= 0.4:',
      '        return ["acknowledge", "validate", "help"]',
      '    return ["help"]',
      '',
      'SAY = {"acknowledge": "That sounds {word}.",',
      '       "validate": "Being charged twice is not okay.",',
      '       "help": "I have reversed the extra charge.",',
      '       "escalate": "I am connecting you to a person now."}',
      'def flat_reply(msg): return "Refund request #4471 created."',
      'def reply(msg):',
      '    s = CLASSIFIER[msg]',
      '    plan = strategy(s)',
      '    if "escalate" in plan: HUMANS.append((msg, s))',
      '    return " ".join(SAY[k].format(**s) for k in plan)',
      '# never "I know how you feel": the bot feels nothing'
    ].join('\n'),
    html: svg() +
      I('em2-er-who', 30, 8, 'FinCo app chat · <b>customer</b>', { cls: 'label hidden' }) +
      I('em2-er-msg', 30, 32, '<span id="em2-er-mt">' + ER_M[0].t + '</span>', { w: 380, cls: 'em2-msg blue hidden' }) +
      I('em2-er-d', 30, 98, '<div class="hd">detect(msg) · estimates</div>' +
        '<div class="field"><i>emotion</i><b id="em2-er-emo">–</b></div>' +
        '<div class="field"><i>need</i><b id="em2-er-need">–</b></div>' +
        barRow('em2-er-in', 'intensity', 'em2-lg amber') +
        barRow('em2-er-di', 'distress', 'em2-lg green'), { w: 380, cls: 'card purple hidden' }) +
      I('em2-er-sh', 440, 8, 'strategy(s)', { cls: 'label hidden' }) +
      ER_L.map(function (l, i) {
        return I('em2-er-k' + i, 440 + (i % 2) * 168, 32 + Math.floor(i / 2) * 44, l, { w: 160, h: 36, cls: 'em2-strat gray hidden' });
      }).join('') +
      I('em2-er-rule', 440, 124, '<span id="em2-er-rt"></span>', { w: 328, cls: 'em2-note gray hidden' }) +
      I('em2-er-hand', 440, 176, '→ <b>human advisor</b> · context attached', { w: 328, cls: 'em2-note red hidden' }) +
      I('em2-er-flat', 30, 262, '<div class="hd">flat_reply · correct but cold</div><div class="em2-bot">' + ER_FLAT + '</div>',
        { w: 360, h: 120, cls: 'card gray hidden' }) +
      I('em2-er-emp', 410, 262, '<div class="hd">reply · acknowledge → validate → help</div><div class="em2-bot">' +
        ER_P[0].map(function (k, i) { return erSent(k, ER_M[0], i); }).join('') + '</div>', { w: 360, h: 120, cls: 'card green hidden' }) +
      I('em2-er-esc', 30, 262, '<div class="hd">reply · acknowledge → escalate</div><div class="em2-bot">' +
        ER_P[1].map(function (k) { return ER_SAY[k](ER_M[1]); }).join(' ') + '</div>' +
        '<div class="em2-small">A trained person takes over, with the context, so the customer does not have to repeat it.</div>',
        { w: 740, h: 120, cls: 'card red hidden' }) +
      I('em2-er-bad', 30, 262, '<div class="hd">✗ pretends to feel</div><div class="em2-bot">“I know exactly how you feel. I’m upset too.”</div>' +
        '<div class="em2-small">A bot has no feelings. Claiming them is dishonest and can build false trust.</div>', { w: 360, h: 120, cls: 'card red hidden' }) +
      I('em2-er-good', 410, 262, '<div class="hd">✓ honest empathy</div><div class="em2-bot">“That sounds really hard. A person from our team can help.”</div>' +
        '<div class="em2-small">Names what the user said and offers real help. No fake feelings.</div>', { w: 360, h: 120, cls: 'card green hidden' }) +
      moral('em2-er-moral', 398, 'Acknowledge, help, hand off — never fake feelings'),
    steps: [
      { line: [19, 20], say: 'A FinCo customer writes: <b>“' + ER_M[0].t + '”</b>', run: function (a) {
        a.show('em2-er-who em2-er-msg');
      }, wait: 2400 },
      { line: [0, 1, 2], say: 'A classifier estimates the <b>emotion</b> (' + ER_M[0].emo + '), the <b>need</b> (' + ER_M[0].need + '), intensity ' + num(ER_M[0].inten) +
        ' and distress ' + num(ER_M[0].dist) + '. These are estimates, not facts.', run: function (a) {
        a.show('em2-er-d');
        a.later(300, function () { erDetect(a, ER_M[0]); });
      }, wait: 3000 },
      { line: [7, 8, 10, 11], say: 'Distress is low, intensity is high (' + num(ER_M[0].inten) + ' ≥ 0.4), so the plan is: <b>acknowledge, validate, help</b>.', run: function (a) {
        a.show('em2-er-sh'); a.show(erChips); a.show('em2-er-rule');
        a.text('em2-er-rt', 'distress ' + num(ER_M[0].dist) + ' &lt; 0.5 · intensity ' + num(ER_M[0].inten) + ' ≥ 0.4');
        erPlanShow(a, ER_P[0]);
      }, wait: 2800 },
      { line: 18, say: 'A <b>flat</b> reply is correct but cold. It solves the ticket and ignores the person.', run: function (a) {
        a.show('em2-er-flat');
      }, wait: 2600 },
      { line: [14, 15, 16, 23], say: 'The empathetic reply builds sentence by sentence: <b>acknowledge</b> the feeling, <b>validate</b> it, then actually <b>help</b>.', run: function (a) {
        a.show('em2-er-emp');
        ER_P[0].forEach(function (k, i) { a.later(300 + i * 600, function () { a.show('em2-er-s' + i); }); });
      }, wait: 3400 },
      { line: [3, 4, 20], say: 'A second message: <b>“' + ER_M[1].t + '”</b> Distress is now <b>' + num(ER_M[1].dist) + '</b>.', run: function (a) {
        a.hide('em2-er-flat em2-er-emp');
        a.set('em2-er-mt', ER_M[1].t);
        a.add('em2-er-msg', 'glow');
        a.later(300, function () { erDetect(a, ER_M[1]); });
      }, wait: 3000 },
      { line: [8, 9, 22], say: 'Distress ≥ 0.5, so <b>safety comes first</b>: acknowledge, then <b>escalate</b> to a trained human with the context attached.', run: function (a) {
        a.rm('em2-er-msg', 'glow');
        a.text('em2-er-rt', 'distress ' + num(ER_M[1].dist) + ' ≥ 0.5 → escalate');
        erPlanShow(a, ER_P[1]);
        a.show('em2-er-hand');
        a.later(400, function () { a.show('em2-er-esc'); });
      }, wait: 3400 },
      { line: 24, say: 'Empathy is in the <b>words and actions</b>, not in claimed feelings. The bot never says it feels sad or upset.', run: function (a) {
        a.hide('em2-er-esc');
        a.show('em2-er-bad em2-er-good');
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'Detect, choose a strategy, help — and hand off to a person when it matters.', run: function (a) {
        a.show('em2-er-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'facial-expressions': {
      facts: [
        ['FACS', 'The Facial Action Coding System (Ekman &amp; Friesen, 1978) codes visible face movements as numbered <b>action units</b>, e.g. AU12 = lip corner puller'],
        ['Landmarks', 'Classic detectors find 68 points; face-mesh models track several hundred'],
        ['What is measured', 'Muscle movements and their intensity — not emotions. The emotion label is an inference on top'],
        ['The science', 'A 2019 review of over 1,000 studies (Barrett et al.) found that facial movements do not reliably and specifically reveal emotion across people, situations and cultures'],
        ['Regulation', 'The EU AI Act bans emotion recognition in workplaces and schools (except for medical or safety reasons) from February 2025']
      ],
      pitfalls: [
        'Treating an expression label as a <b>fact about the person</b> (“the candidate is nervous”) instead of a guess about a facial movement.',
        'Training on posed or acted faces, then deploying on natural, subtle expressions.',
        'Ignoring bias: accuracy often drops for skin tones, ages, cultures and face shapes that are rare in the training data.',
        'Trusting a single frame. Expressions change in fractions of a second; context and time matter.'
      ],
      uses: [
        'Research and animation: describing facial movement with AUs (e.g. for avatars and games).',
        'Driver-drowsiness and fatigue checks, where the signal (eyes closing) is physical, not emotional.',
        'Accessibility and assistive tools — with consent, and with the person in control.'
      ],
      interview: [
        { q: 'What is the difference between an action unit and an emotion label?', a: 'An action unit describes a visible muscle movement, such as AU12 lip corner pull. An emotion label (happy) is an inference from a pattern of AUs, and the same AUs can come from many different feelings or intentions.' },
        { q: 'Why is a high confidence score not proof of an emotion?', a: 'The score only says how well the face matches a learned pattern. Polite smiles, cultural display rules, posed data and context all break the link between the pattern and what the person feels.' },
        { q: 'How would you reduce harm in a product that uses facial expressions?', a: 'Ask for consent, explain what is measured, report movements and uncertainty instead of verdicts, test accuracy across groups, avoid high-stakes decisions (hiring, grading, policing), and check local law.' }
      ]
    },

    'multimodal-emotion': {
      facts: [
        ['Early fusion', 'Join the features of all channels, then train one model on them'],
        ['Late fusion', 'Run one model per channel, then combine their probabilities, e.g. with a weighted average'],
        ['Missing channels', 'Average only over the channels present and re-normalise the weights so they still sum to 1'],
        ['Voice cues', 'Pitch, loudness, speaking rate, pauses and voice quality (e.g. tremor)'],
        ['Datasets', 'Multimodal datasets such as IEMOCAP or CMU-MOSEI are often acted or from online videos — not everyday life']
      ],
      pitfalls: [
        'Combining scores that are not <b>calibrated</b>: a channel that is always over-confident will dominate.',
        'Taking a fused label as the truth when the channels disagree. Disagreement is information.',
        'Forgetting that a quiet person, an accent or a bad microphone can look like an emotion to a voice model.',
        'Collecting voice and face data without clear consent and a clear purpose.'
      ],
      uses: [
        'Call-centre analytics that flag calls for a human to review, not to judge agents or customers.',
        'Social robots and virtual tutors that adapt their pace when a learner seems confused.',
        'Research on mood and wellbeing, with consent and ethical review.'
      ],
      interview: [
        { q: 'Early fusion or late fusion: when would you pick each?', a: 'Early fusion can learn interactions between channels but needs aligned data for every channel. Late fusion is simpler, works when a channel is missing, and lets you tune or swap each model separately.' },
        { q: 'How do you handle a missing modality at inference time?', a: 'Drop it and re-normalise the remaining weights, or use a model trained with random channel dropout. Also lower the confidence you report, because there is less evidence.' },
        { q: 'The text says “I’m fine” but voice and face disagree. What should the system do?', a: 'Not override the person. Show the uncertainty, and if it acts at all, respond with a gentle, open question or offer help, rather than telling the person what they feel.' }
      ]
    },

    'empathetic-replies': {
      facts: [
        ['Response strategies', 'Acknowledge (name what happened), validate (it makes sense to feel that way), help (act on the need), escalate (hand off to a human)'],
        ['Emotion and need', 'Detecting the <b>need</b> (refund, information, support) matters as much as detecting the emotion'],
        ['Escalation', 'High distress, risk of harm or repeated failure should route to a trained person, with the context attached'],
        ['Honesty', 'Say clearly that the user is talking to an AI; laws such as the EU AI Act require this for chatbots'],
        ['Thresholds', 'The 0.4 and 0.5 cut-offs here are toy values; real systems tune them on labelled conversations and err towards escalation']
      ],
      pitfalls: [
        'Fake feelings: “I’m so sad to hear that, I feel your pain.” A bot does not feel; this can mislead and build false trust.',
        'Empathy without help: three warm sentences and no fix is still a bad reply.',
        'Keeping a distressed user in the bot loop to save cost instead of escalating.',
        'Over-reading emotion from short texts: sarcasm, jokes and different writing styles fool classifiers.'
      ],
      uses: [
        'Customer support bots that acknowledge frustration and route urgent cases to agents.',
        'Health and wellbeing apps, with clinical oversight and a clear crisis path to humans and local helplines.',
        'Agent-assist tools that suggest kinder wording to human support staff.'
      ],
      interview: [
        { q: 'What makes a chatbot reply empathetic without being dishonest?', a: 'It reflects what the user said, accepts that their reaction makes sense, and then helps. It does not claim its own emotions or experiences.' },
        { q: 'When should a bot hand off to a human?', a: 'When distress or risk is high, when the user asks for a person, when the bot has failed repeatedly, or when the topic needs judgement or care the bot cannot provide. Pass the context so the user does not repeat themselves.' },
        { q: 'How would you evaluate empathetic replies?', a: 'Combine human ratings (was it respectful, accurate, helpful?) with outcome metrics such as resolution and escalation rates, and review samples for fake feelings and missed escalations.' }
      ]
    }
  });
})();
