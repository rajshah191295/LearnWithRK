/* Transformers & LLMs track, part B — next-token generation, sampling, LLM training, RAG.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same numbers the code would
 * produce), and every step's end state is set explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. CSS classes for these scenes live in track-b.css (llb-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var pct = function (v) { return (v * 100).toFixed(1) + '%'; };
  /* an SVG layer painted ABOVE the items that come before it in the markup */
  var topSvg = function (inner) {
    return '<svg class="wires llb-top" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' + inner + '</svg>';
  };
  /* a probability row: label | (logit) | bar | value */
  var probRow = function (id, x, y, w, label, z) {
    return I(id, x, y,
      '<span class="llb-tl" id="' + id + '-l">' + label + '</span>' +
      (z === undefined ? '' : '<span class="llb-z">z = <b>' + z.toFixed(1) + '</b></span>') +
      '<span class="llb-bar"><i id="' + id + '-b"></i></span><b class="llb-pv" id="' + id + '-v">–</b>',
      { w: w, h: 30, cls: 'llb-row gray hidden' });
  };
  var setRow = function (a, id, p, label) {
    if (label !== undefined) a.text(id + '-l', label);
    a.css(id + '-b', 'width', pct(p));
    a.set(id + '-v', f2(p));
  };

  var S = [];

  /* ======================= 1. Next-Token Generation ======================= */
  var NT_TOK = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'and', 'purred'];
  var NT_P = 5;                                    /* prompt length */
  /* model output for each of the 3 steps: 4 top tokens + the rest of the vocabulary (each sums to 1) */
  var NT_D = [
    { ctx: '“…sat on the”', t: ['mat', 'floor', 'sofa', 'bed', '(rest)'], p: [0.41, 0.22, 0.15, 0.12, 0.10] },
    { ctx: '“…on the mat”', t: ['and', '.', ',', 'while', '(rest)'], p: [0.52, 0.30, 0.10, 0.03, 0.05] },
    { ctx: '“…the mat and”', t: ['purred', 'slept', 'looked', 'yawned', '(rest)'], p: [0.38, 0.27, 0.14, 0.09, 0.12] }
  ];
  NT_D.forEach(function (d) {
    if (Math.abs(sum(d.p) - 1) > 1e-9) throw new Error('next-token: probabilities must sum to 1');
    d.best = d.p.indexOf(Math.max.apply(null, d.p));          /* greedy argmax → 0 each time */
  });
  var ntx = function (k) { return 24 + k * 94; };
  var ntRows = ids('nt-r', 5);
  var ntShowDist = function (a, s) {
    var d = NT_D[s];
    a.text('nt-ctx', 'P(next token | ' + d.ctx + ')');
    a.show(ntRows); a.rm(ntRows, 'glow llb-off'); tone(a, ntRows, 'blue'); tone(a, 'nt-r4', 'gray');
    range(5).forEach(function (k) { setRow(a, 'nt-r' + k, d.p[k], d.t[k]); });
  };
  var ntPick = function (a, s) {
    var d = NT_D[s], tk = 'nt-t' + (NT_P + s);
    tone(a, 'nt-r' + d.best, 'green'); a.add('nt-r' + d.best, 'glow');
    range(5).forEach(function (k) { if (k !== d.best) a.add('nt-r' + k, 'llb-off'); });
    a.spawn(tk, 'nt-r' + d.best); a.flash(tk);
  };
  var ntModel = function (a, nin, ncache, step) {
    a.set('nt-in', String(nin)); a.set('nt-kc', String(ncache)); a.text('nt-st', step + ' / 3');
  };
  /* one decoding step after the first: feed only the newest token, reuse the cache */
  var ntStep = function (a, s) {
    var newest = NT_P + s - 1;
    a.rm(ntRows, 'glow'); a.add(ntRows, 'llb-off');
    a.rm(ids('nt-t', 8), 'glow');
    a.add(ids('nt-kv', newest), 'llb-reuse');
    a.rm('nt-kv' + newest, 'llb-reuse');
    a.send('nt-t' + newest, 'nt-model', NT_TOK[newest]);
    ntModel(a, 1, newest + 1, s + 1);
    a.later(700, function () { a.show('nt-kv' + newest); a.flash('nt-kv' + newest); });
    a.later(900, function () { ntShowDist(a, s); });
    a.later(1900, function () { ntPick(a, s); });
  };

  S.push({
    id: 'next-token', title: 'Next-Token Generation', pillar: 'Generation', file: 'generate.py',
    tag: 'An LLM only ever predicts <b>one next token</b>; it writes text by appending that token and asking again.',
    code: [
      'import numpy as np',
      '',
      'def softmax(z):',
      '    e = np.exp(z - z.max())',
      '    return e / e.sum()',
      '',
      'ids = tokenize("The cat sat on the")',
      'cache = KVCache()       # starts empty',
      'x = ids                 # 1st: whole prompt',
      'for step in range(3):',
      '    logits = model(x, cache)  # adds K,V',
      '    p = softmax(logits[-1])   # last pos',
      '    nxt = int(p.argmax())     # greedy',
      '    ids.append(nxt)',
      '    x = [nxt]           # only the new token',
      'print(detokenize(ids))'
    ].join('\n'),
    html: svg(LL.wire('nt-w', 'M 266 236 L 298 236')) +
      range(8).map(function (k) {
        return I('nt-t' + k, ntx(k), 50, NT_TOK[k], { w: 86, h: 36, cls: 'llb-tok ' + (k < NT_P ? 'blue' : 'green') + ' hidden' }) +
          I('nt-kv' + k, ntx(k), 94, '<i>K</i><i>V</i>', { w: 86, cls: 'llb-kv amber hidden' });
      }).join('') +
      I('nt-kvl', 24, 126, '▲ <b>KV cache</b>: keys &amp; values saved per token', { cls: 'label hidden' }) +
      I('nt-model', 24, 168, '<div class="hd">model(x, cache)</div>' +
        '<div class="field"><i>tokens processed</i><b id="nt-in">–</b></div>' +
        '<div class="field"><i>K,V in cache</i><b id="nt-kc">0</b></div>' +
        '<div class="field"><i>step</i><b id="nt-st">–</b></div>', { w: 240, cls: 'card purple' }) +
      I('nt-card', 300, 144, '<div class="hd" id="nt-ctx">P(next token)</div>', { w: 476, h: 228, cls: 'card blue hidden' }) +
      range(5).map(function (k) { return probRow('nt-r' + k, 316, 184 + k * 37, 444, ''); }).join('') +
      I('nt-print', 300, 196, '<small>print(detokenize(ids))</small>The cat sat on the <b>mat and purred</b>', { w: 476, cls: 'card green llb-out hidden' }) +
      moral(398, 'An LLM writes one token at a time, feeding each pick back in'),
    steps: [
      { line: 6, say: 'The prompt is split into <b>tokens</b> — the only thing the model ever sees.', run: function (a) {
        range(NT_P).forEach(function (k) { a.later(k * 120, function () { a.show('nt-t' + k); }); });
      }, wait: 2000 },
      { line: [8, 10], say: 'Step 1 runs the <b>whole prompt</b> and caches every token’s keys &amp; values.', run: function (a) {
        range(NT_P).forEach(function (k) { a.send('nt-t' + k, 'nt-model', NT_TOK[k]); });
        ntModel(a, NT_P, NT_P, 1);
        a.later(750, function () { a.show(ids('nt-kv', NT_P).concat('nt-kvl')); });
      }, wait: 2800 },
      { line: 11, say: 'Softmax over the last position: <b>mat 0.41</b>, floor 0.22, sofa 0.15 …', run: function (a) {
        a.show('nt-card'); a.draw('nt-w');
        ntShowDist(a, 0);
      }, wait: 2700 },
      { line: [12, 13], say: '<b>Greedy</b> decoding takes the most likely token, <b>mat</b>, and appends it.', run: function (a) {
        ntPick(a, 0);
      }, wait: 2300 },
      { line: [14, 10], say: 'Step 2 feeds <b>only “mat”</b>: the 5 cached K,V pairs are reused, not recomputed.', run: function (a) {
        a.rm(ntRows, 'glow'); a.add(ntRows, 'llb-off');
        a.add(ids('nt-kv', NT_P), 'llb-reuse');
        a.send('nt-t5', 'nt-model', 'mat');
        ntModel(a, 1, NT_P + 1, 2);
        a.later(700, function () { a.show('nt-kv5'); a.flash('nt-kv5'); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'New probabilities for the next slot: <b>and</b> (0.52) wins and is appended.', run: function (a) {
        a.rm(ids('nt-kv', 8), 'llb-reuse');
        ntShowDist(a, 1);
        a.later(1000, function () { ntPick(a, 1); });
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: 'Step 3: one token in, <b>purred</b> (0.38) out — each output becomes the next input.', run: function (a) {
        ntStep(a, 2);
      }, wait: 3200 },
      { line: 15, say: 'Three loops grew the prompt into a sentence: generation is <b>autoregressive</b>.', run: function (a) {
        a.rm(ntRows, 'glow'); a.rm(ids('nt-kv', 8), 'llb-reuse');
        a.hide(ntRows.concat('nt-card')); a.rm('nt-w', 'drawn');
        a.show('nt-print');
        a.add(ids('nt-t', 8), 'glow');
      }, wait: 2600 },
      { say: 'Chat answers, code and essays are all this loop, run thousands of times.', run: function (a) {
        a.rm(ids('nt-t', 8), 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Sampling ======================= */
  var SP_T = ['mat', 'floor', 'sofa', 'bed', 'roof'];
  var SP_Z = [2.0, 1.4, 1.1, 0.7, 0.2];
  var softmax = function (z, T) {
    var m = Math.max.apply(null, z), e = z.map(function (v) { return Math.exp((v - m) / (T || 1)); }), s = sum(e);
    return e.map(function (v) { return v / s; });
  };
  var SP = (function () {
    var p = softmax(SP_Z, 1);                                   /* .42 .23 .17 .11 .07 */
    var order = range(5).sort(function (i, j) { return p[j] - p[i]; });
    var keepK = order.slice(0, 3);
    var renorm = function (keep) {
      var q = p.map(function (v, i) { return keep.indexOf(i) >= 0 ? v : 0; }), s = sum(q);
      return q.map(function (v) { return v / s; });
    };
    var cum = [], c = 0;
    order.forEach(function (i) { c += p[i]; cum.push(c); });   /* .42 .65 .82 .93 1.0 */
    var n = 0;
    while (cum[n] < 0.9) n++;
    n += 1;                                                     /* searchsorted(cum, .9) + 1 = 4 */
    var keepP = order.slice(0, n), qp = renorm(keepP);
    var qcum = [], c2 = 0;
    order.forEach(function (i) { c2 += qp[i]; qcum.push(c2); });
    var U = 0.62, pick = 0;
    while (qcum[pick] <= U) pick++;                             /* u = .62 falls in floor */
    return {
      p: p, sharp: softmax(SP_Z, 0.2), flat: softmax(SP_Z, 1.5), order: order,
      qk: renorm(keepK), keepK: keepK, cum: cum, n: n, qp: qp, keepP: keepP, qcum: qcum, U: U, pick: order[pick],
      greedy: order[0]
    };
  })();
  var spRows = ids('sp-r', 5);
  var spSegs = ids('sp-g', 5);
  var SPTONE = ['purple', 'blue', 'green', 'amber', 'red'];
  var spDist = function (a, q, keep) {
    range(5).forEach(function (k) {
      setRow(a, 'sp-r' + k, q[k]);
      if (keep && keep.indexOf(k) < 0) a.add('sp-r' + k, 'llb-off'); else a.rm('sp-r' + k, 'llb-off');
    });
  };
  var spSet = function (a, T, filt, kept, q) {
    a.set('sp-T', T); a.set('sp-f', filt); a.set('sp-k', String(kept));
    a.text('sp-s', sum(q.map(function (v) { return +v.toFixed(2); })).toFixed(2));
  };
  var spStack = function (a, q) { range(5).forEach(function (k) { a.css('sp-g' + k, 'width', pct(q[k])); }); };
  var r2 = function (v) { return '.' + v.toFixed(2).split('.')[1]; };

  S.push({
    id: 'sampling', title: 'Sampling', pillar: 'Generation', file: 'sampling.py',
    tag: 'The model gives probabilities; <b>temperature</b>, <b>top-k</b> and <b>top-p</b> decide how adventurous the pick is.',
    code: [
      'import numpy as np',
      '',
      'toks = ["mat","floor","sofa","bed","roof"]',
      'z = np.array([2.0, 1.4, 1.1, 0.7, 0.2])',
      '',
      'def softmax(z, T=1.0):',
      '    e = np.exp((z - z.max()) / T)',
      '    return e / e.sum()',
      '',
      'sharp = softmax(z, T=0.2)',
      'flat  = softmax(z, T=1.5)',
      'p     = softmax(z)           # T = 1',
      '',
      '# top-k: keep the 3 most likely',
      'order = np.argsort(p)[::-1]',
      'q = np.zeros_like(p)',
      'q[order[:3]] = p[order[:3]]',
      'q /= q.sum()                 # renormalise',
      '',
      '# top-p: smallest set with mass >= 0.9',
      'cum = np.cumsum(p[order])',
      'n = np.searchsorted(cum, 0.9) + 1',
      'q = np.zeros_like(p)',
      'q[order[:n]] = p[order[:n]]',
      'q /= q.sum()',
      '',
      'greedy = p.argmax()          # always mat',
      'pick = np.random.choice(5, p=q)'
    ].join('\n'),
    html: svg() +
      I('sp-card', 24, 24, '<div class="hd" id="sp-hd">logits z</div>', { w: 560, h: 258, cls: 'card blue' }) +
      range(5).map(function (k) { return probRow('sp-r' + k, 40, 64 + k * 42, 528, SP_T[k], SP_Z[k]); }).join('') +
      I('sp-set', 604, 60, '<div class="hd">settings</div>' +
        '<div class="field"><i>T</i><b id="sp-T">–</b></div>' +
        '<div class="field"><i>filter</i><b id="sp-f">none</b></div>' +
        '<div class="field"><i>kept</i><b id="sp-k">5</b></div>' +
        '<div class="field"><i>Σ p</i><b id="sp-s">–</b></div>', { w: 176, cls: 'card purple hidden' }) +
      I('sp-strip', 24, 296, '<div id="sp-sl">cumulative mass</div><div class="llb-stack">' +
        range(5).map(function (k) { return '<i id="sp-g' + k + '" class="' + SPTONE[k] + '"></i>'; }).join('') +
        '<span class="llb-mark red" id="sp-m" style="left:90%"><b id="sp-ml">0.9</b></span></div>', { w: 560, cls: 'llb-strip hidden' }) +
      I('sp-gr', 604, 250, '<b>greedy</b> → <b id="sp-gv">mat</b>', { w: 176, cls: 'chip big gray hidden' }) +
      I('sp-sa', 604, 306, '<b>sample</b> → <b id="sp-sv">floor</b>', { w: 176, cls: 'chip big gray hidden' }) +
      moral(398, 'Temperature, top-k and top-p trade predictability for variety'),
    steps: [
      { line: [2, 3], say: 'The model scores 5 candidate next tokens with raw <b>logits</b> z.', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 110, function () { a.show('sp-r' + k); tone(a, 'sp-r' + k, SPTONE[k]); }); });
      }, wait: 2200 },
      { line: [5, 6, 7, 11], say: 'Softmax at <b>T = 1</b> turns logits into probabilities that sum to 1: mat gets 0.42.', run: function (a) {
        a.show('sp-set'); a.text('sp-hd', 'p = softmax(z / T)');
        spDist(a, SP.p); spSet(a, '1.0', 'none', 5, SP.p);
      }, wait: 2600 },
      { line: 9, say: 'Low temperature <b>sharpens</b>: at T = 0.2 mat gets <b>0.94</b> — almost no variety.', run: function (a) {
        spDist(a, SP.sharp); spSet(a, '0.2', 'none', 5, SP.sharp);
      }, wait: 2600 },
      { line: 10, say: 'High temperature <b>flattens</b>: at T = 1.5 the unlikely tokens get a real chance.', run: function (a) {
        spDist(a, SP.flat); spSet(a, '1.5', 'none', 5, SP.flat);
      }, wait: 2600 },
      { line: [13, 14, 15, 16, 17], say: '<b>Top-k</b> (k = 3) drops all but the 3 likeliest, then renormalises: mat 0.51.', run: function (a) {
        spDist(a, SP.qk, SP.keepK); spSet(a, '1.0', 'top-k 3', SP.keepK.length, SP.qk);
      }, wait: 2800 },
      { line: [19, 20, 21], say: '<b>Top-p</b> adds tokens by rank until the mass reaches 0.9: .42, .65, .82, <b>.93</b> → keep 4.', run: function (a) {
        spDist(a, SP.p, SP.keepP); spSet(a, '1.0', 'top-p .9', SP.n, SP.p);
        a.show('sp-strip'); a.css('sp-m', 'left', '90%'); a.text('sp-ml', '0.9'); tone(a, 'sp-m', 'red');
        a.text('sp-sl', 'cumulative mass: ' + SP.cum.slice(0, SP.n).map(r2).join(' → ') + ' ≥ 0.9');
        spStack(a, SP.p);
      }, wait: 3000 },
      { line: [22, 23, 24], say: 'The 4 kept tokens are renormalised; the tail (<b>roof</b>) can never be picked.', run: function (a) {
        spDist(a, SP.qp, SP.keepP); spSet(a, '1.0', 'top-p .9', SP.n, SP.qp);
        a.text('sp-sl', 'cumulative mass: ' + SP.qcum.slice(0, SP.n).map(function (v) { return v.toFixed(2); }).join(' → '));
        spStack(a, SP.qp);
      }, wait: 2700 },
      { line: [26, 27], say: '<b>Greedy</b> always takes mat; <b>sampling</b> draws u = 0.62, which lands on <b>floor</b>.', run: function (a) {
        a.css('sp-m', 'left', pct(SP.U)); a.text('sp-ml', 'u = ' + SP.U.toFixed(2)); tone(a, 'sp-m', 'amber');
        a.text('sp-gv', SP_T[SP.greedy]); a.text('sp-sv', SP_T[SP.pick]);
        a.show('sp-gr'); tone(a, 'sp-gr', 'purple');
        a.later(700, function () { a.show('sp-sa'); tone(a, 'sp-sa', 'blue'); a.add('sp-r' + SP.pick, 'glow'); });
      }, wait: 3000 },
      { say: 'Greedy is predictable; sampling adds controlled variety.', run: function (a) {
        a.rm('sp-r' + SP.pick, 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. How an LLM is Trained ======================= */
  var TR = { l0: 10.8, l1: 2.1, k: 5 };          /* loss(t) = l1 + (l0 - l1)·e^(−k·t), t = share of data seen */
  TR.loss = function (t) { return TR.l1 + (TR.l0 - TR.l1) * Math.exp(-TR.k * t); };
  TR.pMat = 0.41;                                  /* same prediction as the Next-Token scene */
  TR.ce = -Math.log(TR.pMat);                      /* 0.89 */
  TR.rA = 2.1; TR.rB = -0.8;
  TR.pA0 = 0.48; TR.pA1 = 0.71;
  var CH = { w: 340, h: 160, x0: 34, y0: 10, yb: 136 };     /* loss chart inside the card */
  var chY = function (l) { return CH.y0 + (1 - l / 12) * (CH.yb - CH.y0); };
  var chX = function (t) { return CH.x0 + t * (CH.w - CH.x0 - 10); };
  var lossPath = 'M ' + range(41).map(function (k) { var t = k / 40; return chX(t).toFixed(1) + ' ' + chY(TR.loss(t)).toFixed(1); }).join(' L ');
  var lossChart = '<svg class="llb-chart" width="' + CH.w + '" height="' + CH.h + '" viewBox="0 0 ' + CH.w + ' ' + CH.h + '">' +
    '<path class="llb-axis" d="M ' + CH.x0 + ' ' + CH.y0 + ' L ' + CH.x0 + ' ' + chY(0) + ' L ' + (CH.w - 6) + ' ' + chY(0) + '"/>' +
    [0, 4, 8, 12].map(function (v) { return '<text class="llb-ax-t" x="' + (CH.x0 - 6) + '" y="' + (chY(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') +
    '<text class="llb-ax-t" x="' + (CH.w - 6) + '" y="' + (chY(0) + 16) + '" text-anchor="end">data seen →</text>' +
    '<path id="tr-curve" class="llb-curve" pathLength="1" d="' + lossPath + '"/></svg>';
  var trStages = ['tr-s0', 'tr-s1', 'tr-s2'];
  var trStage = function (a, n) {
    trStages.forEach(function (id, k) { a.rm(id, 'glow'); tone(a, id, k < n ? 'green' : k === n ? 'blue' : 'gray'); });
    if (n < 3) a.add(trStages[n], 'glow');
  };
  var TR_P1 = ['tr-txt', 'tr-loss'], TR_P2 = ['tr-d0', 'tr-d1', 'tr-sftl'], TR_P3 = ['tr-a', 'tr-b', 'tr-pick', 'tr-rm', 'tr-pol'];
  var TR_P4 = ['tr-prompt', 'tr-base', 'tr-chat'];
  var trStageBox = function (k, x, title, sub) {
    return I('tr-s' + k, x, 48, '<b>' + (k + 1) + '</b><span>' + title + '<small>' + sub + '</small></span>', { w: 226, h: 50, cls: 'llb-stage gray hidden' });
  };

  S.push({
    id: 'llm-training', title: 'How an LLM is Trained', pillar: 'Training', file: 'train_llm.py',
    tag: 'Three stages: <b>pretraining</b> learns language, <b>fine-tuning</b> learns to follow instructions, <b>RLHF</b> learns what people prefer.',
    code: [
      '# 1) pretraining: predict the next token',
      'for batch in web_text:      # ~10T tokens',
      '    logits = model(batch[:, :-1])',
      '    loss = cross_entropy(logits,',
      '                         batch[:, 1:])',
      '    loss.backward(); opt.step()',
      '',
      '# 2) supervised fine-tuning (SFT)',
      'for prompt, answer in demos:',
      '    logits = model(prompt + answer)',
      '    # score only the answer tokens',
      '    loss = cross_entropy(logits, answer)',
      '    loss.backward(); opt.step()',
      '',
      '# 3) preference tuning (RLHF)',
      'a, b = model.generate(prompt, n=2)',
      'good, bad = human_rank(a, b)',
      'rm.train(good, bad)       # reward model',
      'r = rm(prompt, model.generate(prompt))',
      'ppo_step(model, r)     # push toward good',
      '',
      'base("How do I boil an egg?")',
      'chat("How do I boil an egg?")'
    ].join('\n'),
    html: svg(LL.wire('tr-w0', 'M 258 73 L 284 73') + LL.wire('tr-w1', 'M 512 73 L 538 73')) +
      trStageBox(0, 30, 'Pretraining', 'web text · next token') +
      trStageBox(1, 286, 'Fine-tuning', 'instruction → response') +
      trStageBox(2, 540, 'RLHF', 'human preferences') +
      /* stage 1 */
      I('tr-txt', 30, 124, '<div class="hd">web text (trillions of tokens)</div>' +
        '<div class="llb-mono">the cat sat on the <span class="llb-mask" id="tr-mask">?</span></div>' +
        '<div class="field"><i>target</i><b>mat</b></div>' +
        '<div class="field"><i>model p(mat)</i><b id="tr-p">–</b></div>' +
        '<div class="field"><i>loss = −log p</i><b id="tr-ce">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('tr-loss', 386, 124, '<div class="hd">average loss: <span id="tr-lv">' + TR.l0.toFixed(1) + '</span></div>' + lossChart +
        '<div class="llb-prog"><i id="tr-prog"></i></div>', { w: 384, cls: 'card purple hidden' }) +
      /* stage 2 */
      I('tr-d0', 30, 124, '<div class="hd">demo 1</div><div class="llb-qa"><p><i>USER</i>Translate “thank you” to French.</p>' +
        '<p class="llb-answ"><i>ASSISTANT</i>Merci !</p></div>', { w: 360, cls: 'card blue hidden' }) +
      I('tr-d1', 410, 124, '<div class="hd">demo 2</div><div class="llb-qa"><p><i>USER</i>Summarise: the meeting moved to Friday.</p>' +
        '<p class="llb-answ"><i>ASSISTANT</i>The meeting is now on Friday.</p></div>', { w: 360, cls: 'card blue hidden' }) +
      I('tr-sftl', 30, 240, '~10k–100k human-written examples · loss counted on the <b>assistant</b> tokens only', { w: 740, cls: 'label llb-center hidden' }) +
      /* stage 3 */
      I('tr-a', 30, 120, '<div class="hd">answer A</div><div class="llb-qa">Boil it for 9 minutes, then cool it in cold water.</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tr-b', 30, 210, '<div class="hd">answer B</div><div class="llb-qa">Eggs are a great source of protein. Chickens lay…</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tr-pick', 340, 152, '✓ human: A', { cls: 'llb-pick green hidden' }) +
      I('tr-rm', 460, 120, '<div class="hd">reward model rm()</div>' +
        '<div class="field"><i>r(A)</i><b id="tr-ra">–</b></div><div class="field"><i>r(B)</i><b id="tr-rb">–</b></div>', { w: 310, cls: 'card amber hidden' }) +
      I('tr-pol', 460, 240, '<div class="hd">policy: P(answer style)</div>' +
        '<div class="llb-row green" style="position:static;height:28px;margin-top:4px"><span class="llb-tl">A</span><span class="llb-bar"><i id="tr-pa"></i></span><b class="llb-pv" id="tr-pav">–</b></div>' +
        '<div class="llb-row gray" style="position:static;height:28px;margin-top:6px"><span class="llb-tl">B</span><span class="llb-bar"><i id="tr-pb"></i></span><b class="llb-pv" id="tr-pbv">–</b></div>',
        { w: 310, cls: 'card green hidden' }) +
      /* before / after */
      I('tr-prompt', 200, 120, '<b>prompt:</b> How do I boil an egg?', { w: 400, cls: 'chip big amber llb-center hidden', style: 'justify-content:center' }) +
      I('tr-base', 30, 178, '<div class="hd">base model (pretrained only) ✗</div><div class="llb-qa llb-big">How do I boil an egg? How do I poach an egg? How long do I fry an egg for? How do I…</div>', { w: 360, cls: 'card red hidden' }) +
      I('tr-chat', 410, 178, '<div class="hd">tuned assistant (SFT + RLHF) ✓</div><div class="llb-qa llb-big">Put the egg in boiling water for about 9 minutes, then cool it in cold water and peel.</div>', { w: 360, cls: 'card green hidden' }) +
      moral(398, 'Pretraining gives knowledge; fine-tuning and RLHF make it helpful'),
    steps: [
      { line: [0, 1], say: 'Stage 1, <b>pretraining</b>: the model reads trillions of tokens of web text.', run: function (a) {
        a.show(trStages); a.draw('tr-w0 tr-w1'); trStage(a, 0);
        a.later(500, function () { a.show('tr-txt'); });
      }, wait: 2400 },
      { line: [2, 3, 4], say: 'It predicts each next token; <b>cross-entropy</b> = −log p(mat) = −log 0.41 = 0.89.', run: function (a) {
        a.show('tr-txt');
        a.set('tr-p', TR.pMat.toFixed(2));
        a.later(700, function () { a.set('tr-ce', TR.ce.toFixed(2)); a.text('tr-mask', 'mat'); });
      }, wait: 3000 },
      { line: 5, say: 'Billions of gradient steps drive the average loss from 10.8 down to <b>' + TR.loss(1).toFixed(1) + '</b>.', run: function (a) {
        a.show('tr-loss'); a.draw('tr-curve'); a.css('tr-prog', 'width', '100%');
        [0.25, 0.5, 0.75, 1].forEach(function (t, k) {
          a.later(400 * (k + 1), function () { a.text('tr-lv', TR.loss(t).toFixed(1)); });
        });
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12], say: 'Stage 2, <b>SFT</b>: train on instruction → response pairs so it learns to answer.', run: function (a) {
        a.hide(TR_P1); trStage(a, 1);
        a.later(300, function () { a.show('tr-d0'); });
        a.later(700, function () { a.show('tr-d1 tr-sftl'); });
      }, wait: 2900 },
      { line: [15, 16], say: 'Stage 3, <b>RLHF</b>: the model writes two answers; a human prefers A.', run: function (a) {
        a.hide(TR_P2); trStage(a, 2);
        a.show('tr-a tr-b');
        a.later(800, function () { a.show('tr-pick'); tone(a, 'tr-a', 'green'); a.add('tr-b', 'llb-off'); });
      }, wait: 2900 },
      { line: 17, say: 'A <b>reward model</b> learns those rankings: it scores A <b>+2.1</b> and B <b>−0.8</b>.', run: function (a) {
        a.show('tr-rm');
        a.send('tr-a', 'tr-rm', 'A'); a.send('tr-b', 'tr-rm', 'B');
        a.later(700, function () { a.set('tr-ra', '+' + TR.rA.toFixed(1)); a.set('tr-rb', '−' + Math.abs(TR.rB).toFixed(1)); });
      }, wait: 2700 },
      { line: [18, 19], say: 'The policy is nudged toward high reward: P(A-style) rises 0.48 → <b>0.71</b>.', run: function (a) {
        a.show('tr-pol');
        a.css('tr-pa', 'width', pct(TR.pA0)); a.css('tr-pb', 'width', pct(1 - TR.pA0));
        a.text('tr-pav', f2(TR.pA0)); a.text('tr-pbv', f2(1 - TR.pA0));
        a.later(900, function () {
          a.css('tr-pa', 'width', pct(TR.pA1)); a.css('tr-pb', 'width', pct(1 - TR.pA1));
          a.set('tr-pav', f2(TR.pA1)); a.set('tr-pbv', f2(1 - TR.pA1));
        });
      }, wait: 3000 },
      { line: [21, 22], say: 'Same prompt: the <b>base</b> model just rambles on; the <b>tuned</b> one answers.', run: function (a) {
        a.hide(TR_P3); trStage(a, 3);
        a.show('tr-prompt');
        a.later(500, function () { a.show('tr-base'); });
        a.later(1100, function () { a.show('tr-chat'); a.add('tr-chat', 'glow'); });
      }, wait: 3400 },
      { say: 'All three stages only change the weights — the next-token loop stays.', run: function (a) {
        a.rm('tr-chat', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. RAG ======================= */
  var RG_DOCS = [['handbook.pdf', '3 pages'], ['faq.md', '2 pages'], ['it-policy.md', '1 page']];
  var RG_C = [                                    /* text, source doc, 2-D embedding (illustrative) */
    { t: 'New hires: 20 vacation days', s: 'handbook.pdf §2', d: 0, v: [0.39, 0.87] },
    { t: 'Unused days roll over (max 5)', s: 'handbook.pdf §3', d: 0, v: [0.14, 0.64] },
    { t: 'Office opens 9am on weekdays', s: 'faq.md', d: 1, v: [0.90, 0.29] },
    { t: 'Receipts needed above $25', s: 'faq.md', d: 1, v: [0.60, 0.04] },
    { t: 'Laptops refreshed every 3 yrs', s: 'it-policy.md', d: 2, v: [0.58, 0.39] },
    { t: 'Parental leave: 16 weeks', s: 'handbook.pdf §5', d: 0, v: [0.04, 1.00] }
  ];
  var RG_Q = [0.32, 0.51];
  var norm = function (v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1]); };
  var cosine = function (u, v) { return (u[0] * v[0] + u[1] * v[1]) / (norm(u) * norm(v)); };
  RG_C.forEach(function (c) { c.cos = cosine(RG_Q, c.v); });
  var RG_TOP = range(RG_C.length).sort(function (i, j) { return RG_C[j].cos - RG_C[i].cos; }).slice(0, 2);  /* [0, 1] */
  var RO = [288, 330], RS = 215;                  /* plot origin + px per unit */
  var rpx = function (v) { return [RO[0] + v[0] * RS, RO[1] - v[1] * RS]; };
  var RG_LOFF = [[12, -9], [12, -9], [-8, 12], [12, -24], [12, -9], [12, -9]];  /* score label offsets */
  var rgPts = ids('rg-p', 6), rgChunks = ids('rg-c', 6), rgScores = ids('rg-s', 6), rgRays = ids('rg-ray', 6);
  var qpx = rpx(RG_Q);

  S.push({
    id: 'rag', title: 'RAG — Retrieval-Augmented Generation', pillar: 'Applications', file: 'rag.py',
    tag: 'Look up the relevant facts first, then let the LLM answer <b>from them</b> — and cite where they came from.',
    code: [
      'from numpy.linalg import norm',
      '',
      'def cosine(a, b):',
      '    return a @ b / (norm(a) * norm(b))',
      '',
      'chunks = split(docs, max_chars=200)',
      'store = VectorStore()',
      'for c in chunks:',
      '    store.add(embed(c), c)',
      '',
      'question = ("How many vacation days "',
      '            "do new hires get?")',
      'q = embed(question)',
      'hits = store.search(q, k=2)  # by cosine',
      '',
      'context = "\\n".join(h.text for h in hits)',
      'prompt = ("Answer using only:\\n"',
      '          f"{context}\\nQ: {question}")',
      'answer = llm(prompt)  # cites [1]',
      '',
      'llm(question)  # no context: may make up'
    ].join('\n'),
    html: svg() +
      I('rg-store', 258, 60, '<span class="region-l">vector store</span>', { w: 274, h: 290, cls: 'region hidden' }) +
      topSvg(
        '<path id="rg-axes" class="llb-axis" style="opacity:0" d="M ' + RO[0] + ' 84 L ' + RO[0] + ' ' + RO[1] + ' L 522 ' + RO[1] + '"/>' +
        RG_C.map(function (c, k) {
          var p = rpx(c.v);
          return '<path id="rg-ray' + k + '" class="llb-ray" d="M ' + RO[0] + ' ' + RO[1] + ' L ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + '"/>';
        }).join('') +
        '<path id="rg-qray" class="llb-ray llb-qray" d="M ' + RO[0] + ' ' + RO[1] + ' L ' + qpx[0].toFixed(1) + ' ' + qpx[1].toFixed(1) + '"/>') +
      RG_DOCS.map(function (d, k) {
        return I('rg-d' + k, 16, 70 + k * 96, '<span class="llb-ic">📄</span><span><b>' + d[0] + '</b><small>' + d[1] + '</small></span>', { w: 228, h: 78, cls: 'card gray llb-doc hidden' });
      }).join('') +
      RG_C.map(function (c, k) {
        var p = rpx(c.v), o = RG_LOFF[k];
        return I('rg-c' + k, 16, 62 + k * 46, '<b>' + (k + 1) + '</b>' + c.t + '<small>' + c.s + '</small>', { w: 228, h: 40, cls: 'llb-chunk blue hidden' }) +
          I('rg-p' + k, p[0] - 10, p[1] - 10, String(k + 1), { w: 20, h: 20, cls: 'llb-pt blue hidden' }) +
          I('rg-s' + k, p[0] + o[0], p[1] + o[1], f2(c.cos), { w: 40, h: 18, cls: 'llb-score gray hidden' });
      }).join('') +
      I('rg-q', qpx[0] - 12, qpx[1] - 12, 'q', { w: 24, h: 24, cls: 'llb-pt llb-q amber hidden' }) +
      I('rg-qt', 258, 14, '<b>Q:</b> How many vacation days do new hires get?', { cls: 'chip big amber hidden' }) +
      I('rg-prompt', 548, 60, '<div class="hd">prompt</div><div class="llb-prompt">' +
        '<p>Answer using only:</p>' +
        RG_TOP.map(function (i, n) { return '<p class="llb-ctx">[' + (n + 1) + '] ' + RG_C[i].t + '</p>'; }).join('') +
        '<p class="llb-qq">Q: How many vacation days do new hires get?</p></div>', { w: 236, cls: 'card purple hidden' }) +
      I('rg-ans', 548, 226, '<div class="hd">LLM + retrieval ✓</div><div class="llb-ans">New hires get <b>20 vacation days</b> a year. ' +
        '<span class="llb-cite">[1] ' + RG_C[RG_TOP[0]].s + '</span></div>', { w: 236, cls: 'card green hidden' }) +
      I('rg-bad', 548, 318, '<div class="hd">LLM alone ✗</div><div class="llb-ans">“New hires get 15 days of PTO.” (made up)</div>', { w: 236, cls: 'card red hidden' }) +
      moral(398, 'RAG: retrieve the right facts first, then answer from them'),
    steps: [
      { line: 5, say: 'Company documents are split into small <b>chunks</b> that each hold one fact.', run: function (a) {
        a.show(ids('rg-d', 3));
        a.later(900, function () {
          RG_C.forEach(function (c, k) { a.spawn('rg-c' + k, 'rg-d' + c.d); });
          a.hide(ids('rg-d', 3));
        });
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Each chunk is <b>embedded</b> as a vector — similar meaning, similar direction.', run: function (a) {
        a.show('rg-store'); a.css('rg-axes', 'opacity', '1');
        RG_C.forEach(function (c, k) {
          a.later(k * 150, function () { a.spawn('rg-p' + k, 'rg-c' + k); });
        });
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'The user’s question is embedded with the <b>same</b> model, giving the query point <b>q</b>.', run: function (a) {
        a.show('rg-qt');
        a.later(500, function () { a.spawn('rg-q', 'rg-qt'); a.add('rg-qray', 'llb-on'); });
      }, wait: 2600 },
      { line: [2, 3, 13], say: 'Each chunk is scored by <b>cosine similarity</b> with q: how well directions agree.', run: function (a) {
        a.add(rgRays, 'llb-on'); a.add('rg-qray', 'llb-on');
        RG_C.forEach(function (c, k) { a.later(k * 120, function () { a.show('rg-s' + k); }); });
      }, wait: 2800 },
      { line: 13, say: 'The top-2 chunks are retrieved: <b>#1 (' + f2(RG_C[RG_TOP[0]].cos) + ')</b> and <b>#2 (' + f2(RG_C[RG_TOP[1]].cos) + ')</b>.', run: function (a) {
        a.add(rgRays, 'llb-on');
        range(6).forEach(function (k) {
          var top = RG_TOP.indexOf(k) >= 0;
          tone(a, ['rg-s' + k, 'rg-p' + k, 'rg-c' + k, 'rg-ray' + k], top ? 'green' : 'gray');
          if (top) { a.add('rg-ray' + k, 'llb-hot'); a.add('rg-c' + k, 'glow'); } else a.add(['rg-c' + k, 'rg-s' + k], 'llb-off');
        });
      }, wait: 2800 },
      { line: [15, 16, 17], say: 'The retrieved text is pasted into the <b>prompt</b>, right above the question.', run: function (a) {
        a.rm(rgChunks, 'glow');
        a.show('rg-prompt');
        RG_TOP.forEach(function (i) { a.send('rg-c' + i, 'rg-prompt', '[' + (RG_TOP.indexOf(i) + 1) + ']', 'ok'); });
        a.send('rg-qt', 'rg-prompt', 'Q');
      }, wait: 2600 },
      { line: 18, say: 'The LLM answers from that context and <b>cites</b> its source chunk.', run: function (a) {
        a.show('rg-ans'); a.add('rg-ans', 'glow');
      }, wait: 2600 },
      { line: 20, say: 'Without retrieval the LLM never saw the handbook — it <b>makes up</b> an answer.', run: function (a) {
        a.rm('rg-ans', 'glow');
        a.show('rg-bad'); a.flash('rg-bad', 'shake');
      }, wait: 2800 },
      { say: 'RAG grounds answers in your own documents — no retraining needed.', run: function (a) {
        a.hide('rg-bad'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LLM_SCENES = (window.LLM_SCENES || []).concat(S);
})();
