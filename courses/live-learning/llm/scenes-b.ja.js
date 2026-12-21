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
    { ctx: '“…sat on the”', t: ['mat', 'floor', 'sofa', 'bed', '（その他）'], p: [0.41, 0.22, 0.15, 0.12, 0.10] },
    { ctx: '“…on the mat”', t: ['and', '.', ',', 'while', '（その他）'], p: [0.52, 0.30, 0.10, 0.03, 0.05] },
    { ctx: '“…the mat and”', t: ['purred', 'slept', 'looked', 'yawned', '（その他）'], p: [0.38, 0.27, 0.14, 0.09, 0.12] }
  ];
  NT_D.forEach(function (d) {
    if (Math.abs(sum(d.p) - 1) > 1e-9) throw new Error('次トークン：確率の合計は 1');
    d.best = d.p.indexOf(Math.max.apply(null, d.p));          /* greedy argmax → 0 each time */
  });
  var ntx = function (k) { return 24 + k * 94; };
  var ntRows = ids('nt-r', 5);
  var ntShowDist = function (a, s) {
    var d = NT_D[s];
    a.text('nt-ctx', 'P(次のトークン | ' + d.ctx + ')');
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
    id: 'next-token', title: '次トークン生成', pillar: '生成', file: 'generate.py',
    tag: 'LLM が予測するのは常に<b>次の 1 トークン</b>だけです。そのトークンを追加しては再び問い合わせることで文章を書きます。',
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
      I('nt-kvl', 24, 126, '▲ <b>KV キャッシュ</b>：トークンごとにキーと値を保存', { cls: 'label hidden' }) +
      I('nt-model', 24, 168, '<div class="hd">model(x, cache)</div>' +
        '<div class="field"><i>処理済みトークン</i><b id="nt-in">–</b></div>' +
        '<div class="field"><i>キャッシュ内の K,V</i><b id="nt-kc">0</b></div>' +
        '<div class="field"><i>ステップ</i><b id="nt-st">–</b></div>', { w: 240, cls: 'card purple' }) +
      I('nt-card', 300, 144, '<div class="hd" id="nt-ctx">P(次のトークン)</div>', { w: 476, h: 228, cls: 'card blue hidden' }) +
      range(5).map(function (k) { return probRow('nt-r' + k, 316, 184 + k * 37, 444, ''); }).join('') +
      I('nt-print', 300, 196, '<small>print(detokenize(ids))</small>The cat sat on the <b>mat and purred</b>', { w: 476, cls: 'card green llb-out hidden' }) +
      moral(398, 'LLM は 1 トークンずつ書き、選んだトークンを入力に戻す'),
    steps: [
      { line: 6, say: 'プロンプトは<b>トークン</b>に分割されます。モデルが目にするのはこれだけです。', run: function (a) {
        range(NT_P).forEach(function (k) { a.later(k * 120, function () { a.show('nt-t' + k); }); });
      }, wait: 2000 },
      { line: [8, 10], say: 'ステップ 1 では<b>プロンプト全体</b>を処理し、すべてのトークンのキーと値をキャッシュします。', run: function (a) {
        range(NT_P).forEach(function (k) { a.send('nt-t' + k, 'nt-model', NT_TOK[k]); });
        ntModel(a, NT_P, NT_P, 1);
        a.later(750, function () { a.show(ids('nt-kv', NT_P).concat('nt-kvl')); });
      }, wait: 2800 },
      { line: 11, say: '最後の位置で softmax を取ります：<b>mat 0.41</b>、floor 0.22、sofa 0.15 …', run: function (a) {
        a.show('nt-card'); a.draw('nt-w');
        ntShowDist(a, 0);
      }, wait: 2700 },
      { line: [12, 13], say: '<b>貪欲法（greedy）</b>デコーディングは最も確率の高いトークン <b>mat</b> を選び、追加します。', run: function (a) {
        ntPick(a, 0);
      }, wait: 2300 },
      { line: [14, 10], say: 'ステップ 2 では<b>「mat」だけ</b>を入力します。キャッシュ済みの 5 組の K,V は再計算せずに再利用されます。', run: function (a) {
        a.rm(ntRows, 'glow'); a.add(ntRows, 'llb-off');
        a.add(ids('nt-kv', NT_P), 'llb-reuse');
        a.send('nt-t5', 'nt-model', 'mat');
        ntModel(a, 1, NT_P + 1, 2);
        a.later(700, function () { a.show('nt-kv5'); a.flash('nt-kv5'); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: '次の位置の新しい確率：<b>and</b>（0.52）が選ばれて追加されます。', run: function (a) {
        a.rm(ids('nt-kv', 8), 'llb-reuse');
        ntShowDist(a, 1);
        a.later(1000, function () { ntPick(a, 1); });
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: 'ステップ 3：1 トークン入力し、<b>purred</b>（0.38）が出力されます。各出力が次の入力になります。', run: function (a) {
        ntStep(a, 2);
      }, wait: 3200 },
      { line: 15, say: '3 回のループでプロンプトが文になりました。生成は<b>自己回帰的</b>です。', run: function (a) {
        a.rm(ntRows, 'glow'); a.rm(ids('nt-kv', 8), 'llb-reuse');
        a.hide(ntRows.concat('nt-card')); a.rm('nt-w', 'drawn');
        a.show('nt-print');
        a.add(ids('nt-t', 8), 'glow');
      }, wait: 2600 },
      { say: 'チャットの回答も、コードも、エッセイも、すべてこのループを何千回も回したものです。', run: function (a) {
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
    id: 'sampling', title: 'サンプリング', pillar: '生成', file: 'sampling.py',
    tag: 'モデルは確率を出すだけです。<b>temperature</b>、<b>top-k</b>、<b>top-p</b> が選択の冒険度を決めます。',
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
        '<div class="field"><i>残す数</i><b id="sp-k">5</b></div>' +
        '<div class="field"><i>Σ p</i><b id="sp-s">–</b></div>', { w: 176, cls: 'card purple hidden' }) +
      I('sp-strip', 24, 296, '<div id="sp-sl">cumulative mass</div><div class="llb-stack">' +
        range(5).map(function (k) { return '<i id="sp-g' + k + '" class="' + SPTONE[k] + '"></i>'; }).join('') +
        '<span class="llb-mark red" id="sp-m" style="left:90%"><b id="sp-ml">0.9</b></span></div>', { w: 560, cls: 'llb-strip hidden' }) +
      I('sp-gr', 604, 250, '<b>貪欲法</b> → <b id="sp-gv">mat</b>', { w: 176, cls: 'chip big gray hidden' }) +
      I('sp-sa', 604, 306, '<b>サンプリング</b> → <b id="sp-sv">floor</b>', { w: 176, cls: 'chip big gray hidden' }) +
      moral(398, 'temperature、top-k、top-p で予測しやすさと多様性を調整する'),
    steps: [
      { line: [2, 3], say: 'モデルは次のトークン候補 5 つに、生の<b>ロジット</b> z でスコアを付けます。', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 110, function () { a.show('sp-r' + k); tone(a, 'sp-r' + k, SPTONE[k]); }); });
      }, wait: 2200 },
      { line: [5, 6, 7, 11], say: '<b>T = 1</b> の softmax でロジットを合計 1 の確率に変換します：mat は 0.42 です。', run: function (a) {
        a.show('sp-set'); a.text('sp-hd', 'p = softmax(z / T)');
        spDist(a, SP.p); spSet(a, '1.0', 'none', 5, SP.p);
      }, wait: 2600 },
      { line: 9, say: '低い temperature は分布を<b>鋭く</b>します：T = 0.2 では mat が <b>0.94</b> になり、多様性はほぼなくなります。', run: function (a) {
        spDist(a, SP.sharp); spSet(a, '0.2', 'none', 5, SP.sharp);
      }, wait: 2600 },
      { line: 10, say: '高い temperature は分布を<b>平らに</b>します：T = 1.5 では確率の低いトークンにも十分なチャンスが生まれます。', run: function (a) {
        spDist(a, SP.flat); spSet(a, '1.5', 'none', 5, SP.flat);
      }, wait: 2600 },
      { line: [13, 14, 15, 16, 17], say: '<b>top-k</b>（k = 3）は上位 3 つ以外を捨て、再正規化します：mat は 0.51 です。', run: function (a) {
        spDist(a, SP.qk, SP.keepK); spSet(a, '1.0', 'top-k 3', SP.keepK.length, SP.qk);
      }, wait: 2800 },
      { line: [19, 20, 21], say: '<b>top-p</b> は順位の高い順にトークンを加え、累積確率が 0.9 に達するまで続けます：.42、.65、.82、<b>.93</b> → 4 つを残します。', run: function (a) {
        spDist(a, SP.p, SP.keepP); spSet(a, '1.0', 'top-p .9', SP.n, SP.p);
        a.show('sp-strip'); a.css('sp-m', 'left', '90%'); a.text('sp-ml', '0.9'); tone(a, 'sp-m', 'red');
        a.text('sp-sl', '累積確率: ' + SP.cum.slice(0, SP.n).map(r2).join(' → ') + ' ≥ 0.9');
        spStack(a, SP.p);
      }, wait: 3000 },
      { line: [22, 23, 24], say: '残った 4 つのトークンを再正規化します。末尾の候補（<b>roof</b>）が選ばれることはありません。', run: function (a) {
        spDist(a, SP.qp, SP.keepP); spSet(a, '1.0', 'top-p .9', SP.n, SP.qp);
        a.text('sp-sl', '累積確率: ' + SP.qcum.slice(0, SP.n).map(function (v) { return v.toFixed(2); }).join(' → '));
        spStack(a, SP.qp);
      }, wait: 2700 },
      { line: [26, 27], say: '<b>貪欲法</b>は常に mat を選びます。<b>サンプリング</b>では u = 0.62 を引き、<b>floor</b> に当たります。', run: function (a) {
        a.css('sp-m', 'left', pct(SP.U)); a.text('sp-ml', 'u = ' + SP.U.toFixed(2)); tone(a, 'sp-m', 'amber');
        a.text('sp-gv', SP_T[SP.greedy]); a.text('sp-sv', SP_T[SP.pick]);
        a.show('sp-gr'); tone(a, 'sp-gr', 'purple');
        a.later(700, function () { a.show('sp-sa'); tone(a, 'sp-sa', 'blue'); a.add('sp-r' + SP.pick, 'glow'); });
      }, wait: 3000 },
      { say: '貪欲法は予測しやすく、サンプリングは制御された多様性を加えます。', run: function (a) {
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
    '<text class="llb-ax-t" x="' + (CH.w - 6) + '" y="' + (chY(0) + 16) + '" text-anchor="end">学習したデータ量 →</text>' +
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
    id: 'llm-training', title: 'LLM の学習の仕組み', pillar: '学習', file: 'train_llm.py',
    tag: '3 つの段階：<b>事前学習</b>で言語を学び、<b>ファインチューニング</b>で指示に従うことを学び、<b>RLHF</b> で人が好む応答を学びます。',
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
      trStageBox(0, 30, '事前学習', 'Web テキスト · 次トークン') +
      trStageBox(1, 286, 'ファインチューニング', '指示 → 応答') +
      trStageBox(2, 540, 'RLHF', 'human preferences') +
      /* stage 1 */
      I('tr-txt', 30, 124, '<div class="hd">Web テキスト（数兆トークン）</div>' +
        '<div class="llb-mono">the cat sat on the <span class="llb-mask" id="tr-mask">?</span></div>' +
        '<div class="field"><i>target</i><b>mat</b></div>' +
        '<div class="field"><i>モデルの p(mat)</i><b id="tr-p">–</b></div>' +
        '<div class="field"><i>損失 = −log p</i><b id="tr-ce">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('tr-loss', 386, 124, '<div class="hd">平均損失: <span id="tr-lv">' + TR.l0.toFixed(1) + '</span></div>' + lossChart +
        '<div class="llb-prog"><i id="tr-prog"></i></div>', { w: 384, cls: 'card purple hidden' }) +
      /* stage 2 */
      I('tr-d0', 30, 124, '<div class="hd">例 1</div><div class="llb-qa"><p><i>USER</i>「thank you」をフランス語に翻訳して。</p>' +
        '<p class="llb-answ"><i>ASSISTANT</i>Merci !</p></div>', { w: 360, cls: 'card blue hidden' }) +
      I('tr-d1', 410, 124, '<div class="hd">例 2</div><div class="llb-qa"><p><i>USER</i>要約して：会議は金曜日に変更になりました。</p>' +
        '<p class="llb-answ"><i>ASSISTANT</i>会議は金曜日になりました。</p></div>', { w: 360, cls: 'card blue hidden' }) +
      I('tr-sftl', 30, 240, '人が書いた約 1 万〜10 万件の例 · 損失は <b>assistant</b> のトークンだけで計算', { w: 740, cls: 'label llb-center hidden' }) +
      /* stage 3 */
      I('tr-a', 30, 120, '<div class="hd">回答 A</div><div class="llb-qa">9 分間ゆでてから、冷水で冷やします。</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tr-b', 30, 210, '<div class="hd">回答 B</div><div class="llb-qa">卵は優れたタンパク源です。ニワトリは…</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tr-pick', 340, 152, '✓ 人の評価：A', { cls: 'llb-pick green hidden' }) +
      I('tr-rm', 460, 120, '<div class="hd">報酬モデル rm()</div>' +
        '<div class="field"><i>r(A)</i><b id="tr-ra">–</b></div><div class="field"><i>r(B)</i><b id="tr-rb">–</b></div>', { w: 310, cls: 'card amber hidden' }) +
      I('tr-pol', 460, 240, '<div class="hd">方策：P(回答スタイル)</div>' +
        '<div class="llb-row green" style="position:static;height:28px;margin-top:4px"><span class="llb-tl">A</span><span class="llb-bar"><i id="tr-pa"></i></span><b class="llb-pv" id="tr-pav">–</b></div>' +
        '<div class="llb-row gray" style="position:static;height:28px;margin-top:6px"><span class="llb-tl">B</span><span class="llb-bar"><i id="tr-pb"></i></span><b class="llb-pv" id="tr-pbv">–</b></div>',
        { w: 310, cls: 'card green hidden' }) +
      /* before / after */
      I('tr-prompt', 200, 120, '<b>プロンプト：</b>卵はどうやってゆでますか？', { w: 400, cls: 'chip big amber llb-center hidden', style: 'justify-content:center' }) +
      I('tr-base', 30, 178, '<div class="hd">ベースモデル（事前学習のみ） ✗</div><div class="llb-qa llb-big">卵はどうやってゆでますか？ ポーチドエッグはどう作りますか？ 目玉焼きは何分焼けばいいですか？ どうやって…</div>', { w: 360, cls: 'card red hidden' }) +
      I('tr-chat', 410, 178, '<div class="hd">調整済みアシスタント（SFT + RLHF） ✓</div><div class="llb-qa llb-big">卵を沸騰したお湯に入れて約 9 分ゆで、冷水で冷やしてから殻をむきます。</div>', { w: 360, cls: 'card green hidden' }) +
      moral(398, '事前学習で知識を得て、ファインチューニングと RLHF で役に立つようにする'),
    steps: [
      { line: [0, 1], say: '段階 1、<b>事前学習</b>：モデルは数兆トークンの Web テキストを読みます。', run: function (a) {
        a.show(trStages); a.draw('tr-w0 tr-w1'); trStage(a, 0);
        a.later(500, function () { a.show('tr-txt'); });
      }, wait: 2400 },
      { line: [2, 3, 4], say: '次の各トークンを予測します。<b>交差エントロピー</b> = −log p(mat) = −log 0.41 = 0.89。', run: function (a) {
        a.show('tr-txt');
        a.set('tr-p', TR.pMat.toFixed(2));
        a.later(700, function () { a.set('tr-ce', TR.ce.toFixed(2)); a.text('tr-mask', 'mat'); });
      }, wait: 3000 },
      { line: 5, say: '何十億回もの勾配ステップで、平均損失は 10.8 → <b>' + TR.loss(1).toFixed(1) + '</b>.', run: function (a) {
        a.show('tr-loss'); a.draw('tr-curve'); a.css('tr-prog', 'width', '100%');
        [0.25, 0.5, 0.75, 1].forEach(function (t, k) {
          a.later(400 * (k + 1), function () { a.text('tr-lv', TR.loss(t).toFixed(1)); });
        });
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12], say: '段階 2、<b>SFT</b>：指示 → 応答のペアで学習し、答え方を身に付けます。', run: function (a) {
        a.hide(TR_P1); trStage(a, 1);
        a.later(300, function () { a.show('tr-d0'); });
        a.later(700, function () { a.show('tr-d1 tr-sftl'); });
      }, wait: 2900 },
      { line: [15, 16], say: '段階 3、<b>RLHF</b>：モデルが 2 つの回答を書き、人が A を選びます。', run: function (a) {
        a.hide(TR_P2); trStage(a, 2);
        a.show('tr-a tr-b');
        a.later(800, function () { a.show('tr-pick'); tone(a, 'tr-a', 'green'); a.add('tr-b', 'llb-off'); });
      }, wait: 2900 },
      { line: 17, say: '<b>報酬モデル</b>がこの順位付けを学習します：A に <b>+2.1</b>、B に <b>−0.8</b> のスコアを付けます。', run: function (a) {
        a.show('tr-rm');
        a.send('tr-a', 'tr-rm', 'A'); a.send('tr-b', 'tr-rm', 'B');
        a.later(700, function () { a.set('tr-ra', '+' + TR.rA.toFixed(1)); a.set('tr-rb', '−' + Math.abs(TR.rB).toFixed(1)); });
      }, wait: 2700 },
      { line: [18, 19], say: '方策は高い報酬の方向へ少しずつ調整されます：P(A スタイル) は 0.48 → <b>0.71</b> に上がります。', run: function (a) {
        a.show('tr-pol');
        a.css('tr-pa', 'width', pct(TR.pA0)); a.css('tr-pb', 'width', pct(1 - TR.pA0));
        a.text('tr-pav', f2(TR.pA0)); a.text('tr-pbv', f2(1 - TR.pA0));
        a.later(900, function () {
          a.css('tr-pa', 'width', pct(TR.pA1)); a.css('tr-pb', 'width', pct(1 - TR.pA1));
          a.set('tr-pav', f2(TR.pA1)); a.set('tr-pbv', f2(1 - TR.pA1));
        });
      }, wait: 3000 },
      { line: [21, 22], say: '同じプロンプトでも、<b>ベース</b>モデルはだらだらと続けるだけで、<b>調整済み</b>モデルは答えます。', run: function (a) {
        a.hide(TR_P3); trStage(a, 3);
        a.show('tr-prompt');
        a.later(500, function () { a.show('tr-base'); });
        a.later(1100, function () { a.show('tr-chat'); a.add('tr-chat', 'glow'); });
      }, wait: 3400 },
      { say: '3 つの段階はどれも重みを変えるだけです。次トークンのループはそのままです。', run: function (a) {
        a.rm('tr-chat', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. RAG ======================= */
  var RG_DOCS = [['handbook.pdf', '3 ページ'], ['faq.md', '2 ページ'], ['it-policy.md', '1 ページ']];
  var RG_C = [                                    /* text, source doc, 2-D embedding (illustrative) */
    { t: '新入社員：有給休暇 20 日', s: 'handbook.pdf §2', d: 0, v: [0.39, 0.87] },
    { t: '未使用分は繰り越し可（最大 5 日）', s: 'handbook.pdf §3', d: 0, v: [0.14, 0.64] },
    { t: 'オフィスは平日 9 時に開く', s: 'faq.md', d: 1, v: [0.90, 0.29] },
    { t: '$25 を超える場合は領収書が必要', s: 'faq.md', d: 1, v: [0.60, 0.04] },
    { t: 'ノート PC は 3 年ごとに更新', s: 'it-policy.md', d: 2, v: [0.58, 0.39] },
    { t: '育児休暇：16 週間', s: 'handbook.pdf §5', d: 0, v: [0.04, 1.00] }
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
    id: 'rag', title: 'RAG（検索拡張生成）', pillar: '応用', file: 'rag.py',
    tag: 'まず関連する事実を検索し、LLM に<b>それに基づいて</b>回答させ、出典も示させます。',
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
      I('rg-qt', 258, 14, '<b>Q:</b> 新入社員の有給休暇は何日ですか？', { cls: 'chip big amber hidden' }) +
      I('rg-prompt', 548, 60, '<div class="hd">prompt</div><div class="llb-prompt">' +
        '<p>次の情報だけを使って回答してください：</p>' +
        RG_TOP.map(function (i, n) { return '<p class="llb-ctx">[' + (n + 1) + '] ' + RG_C[i].t + '</p>'; }).join('') +
        '<p class="llb-qq">Q: 新入社員の有給休暇は何日ですか？</p></div>', { w: 236, cls: 'card purple hidden' }) +
      I('rg-ans', 548, 226, '<div class="hd">LLM + 検索 ✓</div><div class="llb-ans">新入社員には年間 <b>20 日の有給休暇</b>があります。 ' +
        '<span class="llb-cite">[1] ' + RG_C[RG_TOP[0]].s + '</span></div>', { w: 236, cls: 'card green hidden' }) +
      I('rg-bad', 548, 318, '<div class="hd">LLM のみ ✗</div><div class="llb-ans">「新入社員の PTO は 15 日です。」（でっち上げ）</div>', { w: 236, cls: 'card red hidden' }) +
      moral(398, 'RAG：まず正しい事実を検索し、それに基づいて回答する'),
    steps: [
      { line: 5, say: '社内文書を、それぞれ 1 つの事実を含む小さな<b>チャンク</b>に分割します。', run: function (a) {
        a.show(ids('rg-d', 3));
        a.later(900, function () {
          RG_C.forEach(function (c, k) { a.spawn('rg-c' + k, 'rg-d' + c.d); });
          a.hide(ids('rg-d', 3));
        });
      }, wait: 2600 },
      { line: [6, 7, 8], say: '各チャンクをベクトルとして<b>埋め込み</b>ます。意味が似ていれば、向きも似ます。', run: function (a) {
        a.show('rg-store'); a.css('rg-axes', 'opacity', '1');
        RG_C.forEach(function (c, k) {
          a.later(k * 150, function () { a.spawn('rg-p' + k, 'rg-c' + k); });
        });
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'ユーザーの質問も<b>同じ</b>モデルで埋め込み、クエリ点 <b>q</b> を得ます。', run: function (a) {
        a.show('rg-qt');
        a.later(500, function () { a.spawn('rg-q', 'rg-qt'); a.add('rg-qray', 'llb-on'); });
      }, wait: 2600 },
      { line: [2, 3, 13], say: '各チャンクを q との<b>コサイン類似度</b>（向きの一致度）でスコア付けします。', run: function (a) {
        a.add(rgRays, 'llb-on'); a.add('rg-qray', 'llb-on');
        RG_C.forEach(function (c, k) { a.later(k * 120, function () { a.show('rg-s' + k); }); });
      }, wait: 2800 },
      { line: 13, say: '上位 2 つのチャンクを取得します：<b>#1 (' + f2(RG_C[RG_TOP[0]].cos) + ')</b> と <b>#2 (' + f2(RG_C[RG_TOP[1]].cos) + ')</b>.', run: function (a) {
        a.add(rgRays, 'llb-on');
        range(6).forEach(function (k) {
          var top = RG_TOP.indexOf(k) >= 0;
          tone(a, ['rg-s' + k, 'rg-p' + k, 'rg-c' + k, 'rg-ray' + k], top ? 'green' : 'gray');
          if (top) { a.add('rg-ray' + k, 'llb-hot'); a.add('rg-c' + k, 'glow'); } else a.add(['rg-c' + k, 'rg-s' + k], 'llb-off');
        });
      }, wait: 2800 },
      { line: [15, 16, 17], say: '取得したテキストを、質問のすぐ上の<b>プロンプト</b>に貼り付けます。', run: function (a) {
        a.rm(rgChunks, 'glow');
        a.show('rg-prompt');
        RG_TOP.forEach(function (i) { a.send('rg-c' + i, 'rg-prompt', '[' + (RG_TOP.indexOf(i) + 1) + ']', 'ok'); });
        a.send('rg-qt', 'rg-prompt', 'Q');
      }, wait: 2600 },
      { line: 18, say: 'LLM はそのコンテキストから回答し、出典のチャンクを<b>引用</b>します。', run: function (a) {
        a.show('rg-ans'); a.add('rg-ans', 'glow');
      }, wait: 2600 },
      { line: 20, say: '検索なしでは、LLM はハンドブックを見たことがないため、回答を<b>でっち上げ</b>ます。', run: function (a) {
        a.rm('rg-ans', 'glow');
        a.show('rg-bad'); a.flash('rg-bad', 'shake');
      }, wait: 2800 },
      { say: 'RAG は自社の文書に基づいて回答させます。再学習は不要です。', run: function (a) {
        a.hide('rg-bad'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LLM_SCENES = (window.LLM_SCENES || []).concat(S);
})();
