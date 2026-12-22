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
    { k: 'AU1', n: '眉の内側の引き上げ', v: 0.05 },
    { k: 'AU2', n: '眉の外側の引き上げ', v: 0.04 },
    { k: 'AU4', n: '眉の引き下げ', v: 0.02 },
    { k: 'AU6', n: '頬の引き上げ', v: 0.25 },
    { k: 'AU12', n: '口角の引き上げ', v: 0.85 },
    { k: 'AU15', n: '口角の引き下げ', v: 0.00 },
    { k: 'AU26', n: 'あごの下降', v: 0.10 }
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
    level: 'mid', id: 'facial-expressions', title: '表情とその限界', pillar: '顔', file: 'face.py',
    tag: '顔の特徴点は<b>アクションユニット</b>になり、アクションユニットは確信度付きの<b>表情ラベル</b>になります。それでも、ラベルは推測にすぎません。',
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
      I('em2-fx-fr', 30, 40, '<span class="region-l">カメラフレーム · 模式図</span>' + FX_FACE, { w: 230, h: 300, cls: 'region hidden' }) +
      I('em2-fx-lmc', 30, 350, 'ここでは <b>21</b> 個のランドマーク · 実際: <b>68+</b>', { w: 230, cls: 'label em2-wrap hidden' }) +
      I('em2-fx-ah', 274, 14, 'アクションユニット（FACS）· 強度 0–1', { cls: 'label hidden' }) +
      FX_AU.map(function (u, i) {
        return I('em2-fx-a' + i, 274, 40 + i * 33,
          '<b class="em2-au">' + u.k + '</b><span class="em2-an">' + u.n + '</span>' +
          '<span class="em2-bar"><i id="em2-fx-a' + i + '-b"></i></span><b class="em2-bv" id="em2-fx-a' + i + '-v">–</b>',
          { w: 262, h: 28, cls: 'em2-au-row blue hidden' });
      }).join('') +
      I('em2-fx-sc', 550, 40, '<div class="hd">ルール → スコア</div>' +
        FX_R.map(function (r, i) {
          return '<div class="em2-rule"><small>' + FX_AUN(r) + '</small>' + barRow('em2-fx-s' + i, r.n) + '</div>';
        }).join(''), { w: 220, cls: 'card purple hidden' }) +
      I('em2-fx-res', 550, 204, '<div class="hd">label(aus)</div>' +
        '<div class="em2-res"><b class="em2-big" id="em2-fx-rl">' + FX_R[FX_BEST].n + '</b><span>信頼度 <b class="em2-big">' + num(FX_CONF) + '</b></span></div>' +
        '<div class="em2-eq">' + num(FX_SC[FX_BEST]) + ' / ' + num(FX_TOT) + ' （全スコア）</div>', { w: 220, cls: 'card green hidden' }) +
      fxLim(0, 274, '笑顔 ≠ 幸福', 'AU6 を伴わない AU12 は、礼儀や社交、緊張による笑顔によく見られます。') +
      fxLim(1, 442, '文脈と文化', '同じ笑顔でも、パーティー、面接、葬儀では意味が異なります。') +
      fxLim(2, 610, '演技 ≠ 自然', '多くのデータセットは、演技による強い表情を使っています。実際の表情は微妙で、入り混じっています。') +
      moral('em2-fx-moral', 398, '顔が示すのは動きであって、心ではない'),
    steps: [
      { line: [0, 1], say: '入力は 1 枚のカメラフレームです。ここでは<b>模式的な顔</b>を使っており、実在の人物ではありません。', run: function (a) {
        a.show('em2-fx-fr');
      }, wait: 2400 },
      { line: [3, 4], say: '検出器が<b>ランドマーク</b>、つまり眉、目、鼻、口、あごの点を見つけます。ここでは 21 個を描いていますが、実際の検出器は 68 個以上を使います。', run: function (a) {
        a.rm('em2-fx-lm em2-fx-lmn', 'em2-off');
        a.show('em2-fx-lmc');
      }, wait: 2800 },
      { line: [6, 7, 8], say: '点の動きが<b>アクションユニット</b>（AU）になります。口角が引き上げられています: AU12 = <b>' + num(FX_AU[4].v) +
        '</b>。頬はほとんど上がっていません: AU6 = <b>' + num(FX_AU[3].v) + '</b>。', run: function (a) {
        a.show('em2-fx-ah'); a.show(fxAuRows);
        fxSmile(a);
        a.later(400, function () { FX_AU.forEach(function (u, i) { setBar(a, 'em2-fx-a' + i, u.v); }); });
        a.later(500, function () { a.add('em2-fx-a4', 'glow'); });
      }, wait: 3200 },
      { line: [10, 11, 12], say: '単純な<b>ルール</b>が AU の組み合わせをラベルに結びつけます。happy（喜び）= AU6 + AU12（頬の引き上げ + 口角の引き上げ）。', run: function (a) {
        a.rm('em2-fx-a4', 'glow');
        a.show('em2-fx-sc');
      }, wait: 2600 },
      { line: [14, 15, 16], say: '各ラベルのスコアは、その AU の<b>平均</b>です: happy <b>' + num(FX_SC[0]) + '</b>、surprise ' + num(FX_SC[1]) +
        '、sad ' + num(FX_SC[2]) + '.', run: function (a) {
        FX_R.forEach(function (r, i) { setBar(a, 'em2-fx-s' + i, FX_SC[i]); });
        a.add('em2-fx-s0', 'em2-top');
      }, wait: 2800 },
      { line: [17, 18, 19, 21, 22], say: '最も高いラベルと、全スコアに占めるその割合を選びます: <b>' + FX_R[FX_BEST].n + ', ' + num(FX_CONF) +
        '</b>。これは<b>表情</b>についての確信度であり、その人についての事実ではありません。', run: function (a) {
        a.show('em2-fx-res');
        a.add('em2-fx-res', 'glow');
      }, wait: 3200 },
      { line: 23, say: '限界 1: AU6 が弱いこと。頬の引き上げを<b>伴わない</b>笑顔は、礼儀や社交、緊張による笑顔によく見られます。', run: function (a) {
        a.rm('em2-fx-res', 'glow');
        tone(a, 'em2-fx-res', 'amber');
        a.text('em2-fx-rl', FX_R[FX_BEST].n + '?');
        tone(a, 'em2-fx-a3', 'amber'); a.add('em2-fx-a3', 'glow');
        a.show('em2-fx-l0');
      }, wait: 3200 },
      { line: 24, say: '限界 2: <b>文脈と文化</b>。人は礼儀として、痛みを隠すために、あるいは文化的な決まりで求められるから笑顔を見せます。', run: function (a) {
        a.rm('em2-fx-a3', 'glow');
        a.show('em2-fx-l1');
      }, wait: 3200 },
      { line: [10, 11, 12], say: '限界 3: ルールやモデルは、俳優による<b>演技</b>の写真から作られていることが多いです。自然な表情はより弱く、入り混じっていて、すばやく変化します。', run: function (a) {
        a.show('em2-fx-l2');
        a.add('em2-fx-sc', 'glow');
      }, wait: 3200 },
      { line: 24, say: '顔の動きを確信度とともに報告します。人が何を感じているかを読み取れると主張してはいけません。', run: function (a) {
        a.rm('em2-fx-sc', 'glow');
        a.show('em2-fx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Combining text, voice & face ======================= */
  var MM_E = ['neutral', 'happy', 'sad', 'stressed'];
  var MM_C = [
    { k: 'text', h: 'テキスト · “I’m fine”', p: [0.60, 0.20, 0.12, 0.08], w: 0.3 },
    { k: 'voice', h: '音声 · ピッチ、ペース、震え', p: [0.15, 0.05, 0.20, 0.60], w: 0.4 },
    { k: 'face', h: '顔 · アクションユニット', p: [0.20, 0.10, 0.45, 0.25], w: 0.3 }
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
    level: 'mid', id: 'multimodal-emotion', title: 'テキスト・音声・顔の統合', pillar: '融合（フュージョン）', file: 'fusion.py',
    tag: '各チャネルが感情ごとに確率を出し、<b>後期融合（late fusion）</b>で重み付き平均をとります。チャネル間の不一致は、決めつけずに尋ねるべきサインです。',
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
      I('em2-mm-off', 120, 290, 'カメラオフ · <b>None</b>', { cls: 'chip red hidden' }) +
      I('em2-mm-f', 470, 30, '<div class="hd" id="em2-mm-fh">fuse(probs) · 重み付き平均</div>' +
        MM_E.map(function (e, i) { return barRow('em2-mm-f' + i, e, 'em2-lg'); }).join(''), { w: 300, cls: 'card green hidden' }) +
      I('em2-mm-eq', 470, 180, '<div class="hd" id="em2-mm-eqh">stressed = Σ 重み × 確率</div>' +
        '<div class="em2-eq" id="em2-mm-eq1">' + MM_SX + '</div>' +
        '<div class="em2-eq" id="em2-mm-eq2">= ' + MM_SP + ' = <b>' + num(MM_ALL[3]) + '</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('em2-mm-flag', 470, 268, '<div class="hd">チャネルの不一致</div>' +
        '<div class="em2-tops">' + MM_C.map(function (c, k) {
          return '<span class="em2-tp ' + ['blue', 'purple', 'amber'][k] + '"><i>' + c.k + '</i> ' + MM_E[MM_TOPS[k]] + '</span>';
        }).join('') + '</div>' +
        '<div class="em2-small">穏やかに尋ねる。相手にレッテルを貼らない。</div>', { w: 300, cls: 'card red hidden' }) +
      moral('em2-mm-moral', 398, 'チャネルを統合し、不確かさを残し、決めつけずに尋ねる'),
    steps: [
      { line: [2, 3, 17], say: '言葉は<b>“I’m fine”</b>と言っています。テキストモデルは確率の大半を<b>neutral（中立）</b>に置きます (' + num(MM_C[0].p[0]) + ')。', run: function (a) {
        a.show('em2-mm-c0');
        a.later(300, function () { mmFill(a, 0); });
      }, wait: 2600 },
      { line: [4, 5, 18], say: '声は別のことを物語っています。ピッチが高く、ペースが速く、震えがあります。音声モデルの判定は<b>stressed（ストレス）</b>です (' + num(MM_C[1].p[3]) + ')。', run: function (a) {
        a.show('em2-mm-c1');
        a.later(300, function () { mmFill(a, 1); });
      }, wait: 2800 },
      { line: [6, 7, 18], say: '顔モデルは下がった口角としかめた眉を捉えます: <b>sad（悲しみ）</b> (' + num(MM_C[2].p[2]) + ')。どのチャネルも、すべての感情について確率を出します。', run: function (a) {
        a.show('em2-mm-c2');
        a.later(300, function () { mmFill(a, 2); });
      }, wait: 2800 },
      { line: 9, say: '<b>後期融合</b>では各チャネルに重みを与えます。重みは通常、ラベル付きのテストデータで調整します。ここでは音声の重みは ' + num(MM_C[1].w, 1) + '.', run: function (a) {
        a.show(ids('em2-mm-w', 3));
      }, wait: 2600 },
      { line: [11, 14, 15, 19], say: '融合後の各スコアは重み付き平均です。最上位は <b>stressed, ' + num(MM_ALL[3]) + '</b> で、次点の neutral をほんのわずかに上回るだけです。neutral は ' + num(MM_ALL[0]) + '.', run: function (a) {
        a.draw(ids('em2-mm-wr', 3));
        a.show('em2-mm-f');
        a.later(500, function () { mmFused(a, MM_ALL); });
      }, wait: 3000 },
      { line: 14, say: 'stressed の場合: ' + MM_SX.replace(/×/g, ' × ') + ' = <b>' + num(MM_ALL[3]) + '</b>。強い音声のシグナルが、結果を言葉から引き離しています。', run: function (a) {
        a.show('em2-mm-eq');
        a.add('em2-mm-f3', 'em2-hl');
      }, wait: 3000 },
      { line: [20, 21, 22], say: '3 つのチャネルは、それぞれ<b>異なる</b>感情を最上位に選んでいます。これは穏やかに<b>尋ねる</b>理由であって、相手にどう感じているかを告げる理由ではありません。', run: function (a) {
        a.rm('em2-mm-f3', 'em2-hl');
        a.show('em2-mm-flag');
        a.add('em2-mm-flag', 'glow');
      }, wait: 3200 },
      { line: [23, 12, 13], say: 'ここでカメラがオフになります。顔のチャネルを除き、重みを<b>再正規化</b>します: 0.3 / 0.7 = ' + num(MM_RW[0]) +
        ', 0.4 / 0.7 = ' + num(MM_RW[1]) + '.', run: function (a) {
        a.rm('em2-mm-flag', 'glow');
        a.add('em2-mm-c2 em2-mm-w2', 'dim'); a.rm('em2-mm-wr2', 'drawn');
        a.show('em2-mm-off');
        a.set('em2-mm-w0v', num(MM_RW[0])); a.set('em2-mm-w1v', num(MM_RW[1])); a.text('em2-mm-w2v', '0');
        a.text('em2-mm-eqh', '顔なし → 再正規化');
        a.text('em2-mm-eq1', '重みの合計 = 0.3 + 0.4 = 0.7');
        a.text('em2-mm-eq2', 'テキスト <b>' + num(MM_RW[0]) + '</b> · 音声 <b>' + num(MM_RW[1]) + '</b>');
      }, wait: 3200 },
      { line: 24, say: '2 つのチャネルでも融合は機能します: stressed <b>' + num(MM_TWO[3]) + '</b>、neutral ' + num(MM_TWO[0]) + '。根拠が少なければ、確信度も下がります。', run: function (a) {
        a.text('em2-mm-fh', 'fuse(probs) · テキスト + 音声のみ');
        mmFused(a, MM_TWO);
      }, wait: 3000 },
      { line: [19, 24], say: 'チャネルが増えれば全体像は充実しますが、人の内面について判定を下せるわけではありません。', run: function (a) {
        a.show('em2-mm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Empathetic chatbot replies ======================= */
  var ER_M = [
    { t: 'また二重請求されました。今月 3 回目です！', emo: 'frustrated', word: 'frustrating', need: 'refund', inten: 0.62, dist: 0.05 },
    { t: '仕事を失って、家賃が払えません。もうどうしていいかわかりません。', emo: 'overwhelmed', word: 'really hard', need: 'support', inten: 0.80, dist: 0.85 }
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
    level: 'mid', id: 'empathetic-replies', title: '共感的なチャットボットの返答', pillar: '応答', file: 'reply.py',
    tag: 'ユーザーの<b>感情とニーズ</b>を推定し、受け止める・認める・助ける・<b>エスカレーション</b>から戦略を選びます。感じているふりは決してしません。',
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
      I('em2-er-who', 30, 8, 'FinCo アプリのチャット · <b>顧客</b>', { cls: 'label hidden' }) +
      I('em2-er-msg', 30, 32, '<span id="em2-er-mt">' + ER_M[0].t + '</span>', { w: 380, cls: 'em2-msg blue hidden' }) +
      I('em2-er-d', 30, 98, '<div class="hd">detect(msg) · 推定値</div>' +
        '<div class="field"><i>感情</i><b id="em2-er-emo">–</b></div>' +
        '<div class="field"><i>ニーズ</i><b id="em2-er-need">–</b></div>' +
        barRow('em2-er-in', 'intensity', 'em2-lg amber') +
        barRow('em2-er-di', 'distress', 'em2-lg green'), { w: 380, cls: 'card purple hidden' }) +
      I('em2-er-sh', 440, 8, 'strategy(s)', { cls: 'label hidden' }) +
      ER_L.map(function (l, i) {
        return I('em2-er-k' + i, 440 + (i % 2) * 168, 32 + Math.floor(i / 2) * 44, l, { w: 160, h: 36, cls: 'em2-strat gray hidden' });
      }).join('') +
      I('em2-er-rule', 440, 124, '<span id="em2-er-rt"></span>', { w: 328, cls: 'em2-note gray hidden' }) +
      I('em2-er-hand', 440, 176, '→ <b>人間の担当者</b> · 文脈を添付', { w: 328, cls: 'em2-note red hidden' }) +
      I('em2-er-flat', 30, 262, '<div class="hd">flat_reply · 正しいが冷たい</div><div class="em2-bot">' + ER_FLAT + '</div>',
        { w: 360, h: 120, cls: 'card gray hidden' }) +
      I('em2-er-emp', 410, 262, '<div class="hd">reply · 受け止める → 認める → 助ける</div><div class="em2-bot">' +
        ER_P[0].map(function (k, i) { return erSent(k, ER_M[0], i); }).join('') + '</div>', { w: 360, h: 120, cls: 'card green hidden' }) +
      I('em2-er-esc', 30, 262, '<div class="hd">reply · 受け止める → エスカレーション</div><div class="em2-bot">' +
        ER_P[1].map(function (k) { return ER_SAY[k](ER_M[1]); }).join(' ') + '</div>' +
        '<div class="em2-small">訓練を受けた担当者が文脈ごと引き継ぐので、顧客は同じ話を繰り返さずに済みます。</div>',
        { w: 740, h: 120, cls: 'card red hidden' }) +
      I('em2-er-bad', 30, 262, '<div class="hd">✗ 感じているふりをする</div><div class="em2-bot">「お気持ちは本当によくわかります。私も動揺しています。」</div>' +
        '<div class="em2-small">ボットに感情はありません。感情があると主張するのは不誠実で、誤った信頼を生むおそれがあります。</div>', { w: 360, h: 120, cls: 'card red hidden' }) +
      I('em2-er-good', 410, 262, '<div class="hd">✓ 誠実な共感</div><div class="em2-bot">「それは本当に大変ですね。私たちのチームの担当者がお手伝いします。」</div>' +
        '<div class="em2-small">ユーザーが語ったことを言葉にし、実際の助けを提供します。偽りの感情はありません。</div>', { w: 360, h: 120, cls: 'card green hidden' }) +
      moral('em2-er-moral', 398, '受け止め、助け、引き継ぐ。感情は決して偽らない'),
    steps: [
      { line: [19, 20], say: 'FinCo の顧客からのメッセージ：<b>“' + ER_M[0].t + '”</b>', run: function (a) {
        a.show('em2-er-who em2-er-msg');
      }, wait: 2400 },
      { line: [0, 1, 2], say: '分類器が<b>感情</b>（' + ER_M[0].emo + '）、<b>ニーズ</b>（' + ER_M[0].need + '）、強度 ' + num(ER_M[0].inten) +
        ' と苦痛度 ' + num(ER_M[0].dist) + 'を推定します。これらは事実ではなく推定値です。', run: function (a) {
        a.show('em2-er-d');
        a.later(300, function () { erDetect(a, ER_M[0]); });
      }, wait: 3000 },
      { line: [7, 8, 10, 11], say: '苦痛度は低く、強度は高い（' + num(ER_M[0].inten) + ' ≥ 0.4）ため、方針は <b>acknowledge（受け止める）、validate（認める）、help（助ける）</b> です。', run: function (a) {
        a.show('em2-er-sh'); a.show(erChips); a.show('em2-er-rule');
        a.text('em2-er-rt', 'distress ' + num(ER_M[0].dist) + ' &lt; 0.5 · intensity ' + num(ER_M[0].inten) + ' ≥ 0.4');
        erPlanShow(a, ER_P[0]);
      }, wait: 2800 },
      { line: 18, say: '<b>素っ気ない（flat）</b>返答は、正しくても冷たい印象を与えます。チケットは解決しますが、相手の気持ちは無視しています。', run: function (a) {
        a.show('em2-er-flat');
      }, wait: 2600 },
      { line: [14, 15, 16, 23], say: '共感的な返答は 1 文ずつ組み立てます。気持ちを<b>受け止め（acknowledge）</b>、それを<b>認め（validate）</b>、そして実際に<b>助けます（help）</b>。', run: function (a) {
        a.show('em2-er-emp');
        ER_P[0].forEach(function (k, i) { a.later(300 + i * 600, function () { a.show('em2-er-s' + i); }); });
      }, wait: 3400 },
      { line: [3, 4, 20], say: '2 通目のメッセージ：<b>“' + ER_M[1].t + '”</b> 現在の苦痛度：<b>' + num(ER_M[1].dist) + '</b>。', run: function (a) {
        a.hide('em2-er-flat em2-er-emp');
        a.set('em2-er-mt', ER_M[1].t);
        a.add('em2-er-msg', 'glow');
        a.later(300, function () { erDetect(a, ER_M[1]); });
      }, wait: 3000 },
      { line: [8, 9, 22], say: '苦痛度 ≥ 0.5 なので、<b>安全が最優先</b>です。まず気持ちを受け止め、文脈を添えて訓練を受けた人間に<b>エスカレーション</b>します。', run: function (a) {
        a.rm('em2-er-msg', 'glow');
        a.text('em2-er-rt', 'distress ' + num(ER_M[1].dist) + ' ≥ 0.5 → escalate');
        erPlanShow(a, ER_P[1]);
        a.show('em2-er-hand');
        a.later(400, function () { a.show('em2-er-esc'); });
      }, wait: 3400 },
      { line: 24, say: '共感は、自称する感情ではなく<b>言葉と行動</b>に表れます。ボットが「悲しい」「動揺している」と自分の感情を語ることは決してありません。', run: function (a) {
        a.hide('em2-er-esc');
        a.show('em2-er-bad em2-er-good');
      }, wait: 3400 },
      { line: [21, 22, 23], say: '推定し、戦略を選び、助ける。そして大事な場面では人に引き継ぎます。', run: function (a) {
        a.show('em2-er-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'facial-expressions': {
      facts: [
        ['FACS', '顔面動作符号化システム（Facial Action Coding System、Ekman &amp; Friesen, 1978）は、目に見える顔の動きを番号付きの<b>アクションユニット</b>として符号化する。例：AU12 = 口角を引き上げる動き'],
        ['ランドマーク', '従来の検出器は 68 点を検出し、フェイスメッシュモデルは数百点を追跡する'],
        ['測定しているもの', '測定するのは筋肉の動きとその強さであり、感情ではない。感情ラベルはその上に重ねた推論にすぎない'],
        ['科学的な知見', '1,000 件以上の研究を調べた 2019 年のレビュー（Barrett ら）は、人・状況・文化を越えて、顔の動きが感情を確実かつ特異的に示すわけではないと結論づけた'],
        ['規制', 'EU AI 法は、2025 年 2 月から職場と学校での感情認識を禁止している（医療または安全上の理由を除く）']
      ],
      pitfalls: [
        '表情ラベルを、顔の動きについての推測ではなく<b>その人についての事実</b>（「候補者は緊張している」）として扱うこと。',
        '作られた表情や演技の顔で学習し、自然で微妙な表情に対して運用すること。',
        'バイアスを無視すること。学習データに少ない肌の色、年齢、文化、顔の形では、精度が下がることがよくあります。',
        '1 フレームだけを信じること。表情は一瞬で変わるため、文脈と時間の流れが重要です。'
      ],
      uses: [
        '研究やアニメーション：AU による顔の動きの記述（アバターやゲームなど）。',
        'ドライバーの眠気・疲労の検知。手がかり（目を閉じること）は感情ではなく身体的なもの。',
        'アクセシビリティ・支援ツール。同意を得たうえで、本人が主導権を持つ形で使う。'
      ],
      interview: [
        { q: 'アクションユニットと感情ラベルの違いは何ですか？', a: 'アクションユニットは、AU12（口角の引き上げ）のような目に見える筋肉の動きを表します。感情ラベル（happy）は AU のパターンから導いた推論であり、同じ AU がさまざまな感情や意図から生じることがあります。' },
        { q: '信頼度スコアが高くても、感情の証明にならないのはなぜですか？', a: 'スコアが示すのは、顔が学習したパターンにどれだけ一致するかだけです。愛想笑い、文化的な表示規則、作られた表情のデータ、文脈はどれも、パターンとその人が実際に感じていることとの結びつきを崩します。' },
        { q: '表情を使うプロダクトで、害を減らすにはどうしますか？', a: '同意を得る、何を測定するかを説明する、断定ではなく動きと不確かさを報告する、グループごとに精度をテストする、重大な判断（採用、成績評価、警察活動）には使わない、そして現地の法律を確認します。' }
      ]
    },

    'multimodal-emotion': {
      facts: [
        ['早期融合（early fusion）', 'すべてのチャネルの特徴量を結合し、それで 1 つのモデルを学習する'],
        ['後期融合（late fusion）', 'チャネルごとにモデルを動かし、その確率を加重平均などで統合する'],
        ['欠けたチャネル', '存在するチャネルだけで平均し、重みの合計が 1 になるように再正規化する'],
        ['音声の手がかり', 'ピッチ、声の大きさ、話す速さ、ポーズ、声質（震えなど）'],
        ['データセット', 'IEMOCAP や CMU-MOSEI などのマルチモーダルデータセットは、演技やオンライン動画によるものが多く、日常生活のデータではない']
      ],
      pitfalls: [
        '<b>キャリブレーション</b>されていないスコアを統合すること。常に過信気味のチャネルが結果を支配してしまいます。',
        'チャネル同士の結果が食い違っているのに、統合したラベルを真実とみなすこと。食い違いそのものが情報です。',
        '物静かな人、なまり、質の悪いマイクが、音声モデルには感情のように見えうることを忘れること。',
        '明確な同意と明確な目的なしに、音声や顔のデータを収集すること。'
      ],
      uses: [
        'コールセンター分析。担当者や顧客を評価するためではなく、人が確認すべき通話に印を付けるために使う。',
        '学習者が戸惑っているように見えるときにペースを調整する、ソーシャルロボットやバーチャルチューター。',
        '同意と倫理審査のもとで行う、気分やウェルビーイングの研究。'
      ],
      interview: [
        { q: '早期融合と後期融合、それぞれどんなときに選びますか？', a: '早期融合はチャネル間の相互作用を学習できますが、すべてのチャネルで揃ったデータが必要です。後期融合はよりシンプルで、チャネルが欠けていても動作し、各モデルを個別に調整・交換できます。' },
        { q: '推論時にモダリティが欠けている場合、どう扱いますか？', a: 'そのモダリティを除外して残りの重みを再正規化するか、チャネルをランダムに落として学習したモデルを使います。証拠が少なくなるので、報告する信頼度も下げます。' },
        { q: 'テキストは「大丈夫です」と言っているのに、音声と顔は違う結果を示しています。システムはどうすべきですか？', a: '本人の言葉を覆さないことです。不確かさを示し、何か行動するとしても、本人の気持ちを決めつけるのではなく、穏やかなオープンクエスチョンで応じるか、手助けを申し出ます。' }
      ]
    },

    'empathetic-replies': {
      facts: [
        ['応答の戦略', '受け止める（起きたことを言葉にする）、認める（そう感じるのはもっともだと伝える）、助ける（ニーズに対応する）、エスカレーション（人間に引き継ぐ）'],
        ['感情とニーズ', '<b>ニーズ</b>（返金、情報、サポート）の検出は、感情の検出と同じくらい重要'],
        ['エスカレーション', '強い苦痛、危害のおそれ、失敗の繰り返しがあれば、文脈を添えて訓練を受けた人に回すべき'],
        ['誠実さ', 'ユーザーが AI と話していることを明示する。EU AI 法などの法律はチャットボットにこれを義務づけている'],
        ['しきい値', 'ここでの 0.4 と 0.5 は説明用の値。実際のシステムではラベル付きの会話で調整し、迷ったらエスカレーション側に倒す']
      ],
      pitfalls: [
        '偽りの感情：「それを聞いてとても悲しいです。あなたの痛みがわかります。」ボットは何も感じません。これは誤解を招き、誤った信頼を生むおそれがあります。',
        '助けのない共感：温かい言葉が 3 文あっても、解決がなければ悪い返答のままです。',
        'コスト削減のために、苦しんでいるユーザーをエスカレーションせずボットとのやり取りに留めること。',
        '短いテキストから感情を読み取りすぎること。皮肉、冗談、書き方の違いに分類器はだまされます。'
      ],
      uses: [
        '不満を受け止め、緊急の案件を担当者に回すカスタマーサポートボット。',
        '健康・ウェルビーイングアプリ。臨床的な監督と、人間や地域の相談窓口につながる明確な危機対応の経路を備える。',
        '人間のサポート担当者に、より思いやりのある言い回しを提案するエージェント支援ツール。'
      ],
      interview: [
        { q: '不誠実にならずに、チャットボットの返答を共感的にするものは何ですか？', a: 'ユーザーの言葉を映し返し、その反応がもっともだと受け入れ、そのうえで助けることです。自分自身の感情や経験を主張することはしません。' },
        { q: 'ボットはどんなときに人間へ引き継ぐべきですか？', a: '苦痛やリスクが高いとき、ユーザーが人との対応を求めたとき、ボットが何度も失敗したとき、またはボットには提供できない判断や配慮が必要な話題のときです。ユーザーが同じ話を繰り返さずに済むよう、文脈を引き継ぎます。' },
        { q: '共感的な返答をどう評価しますか？', a: '人による評価（敬意があったか、正確か、役に立ったか）と、解決率やエスカレーション率などの成果指標を組み合わせ、サンプルを見て偽りの感情や見逃したエスカレーションがないか確認します。' }
      ]
    }
  });
})();
