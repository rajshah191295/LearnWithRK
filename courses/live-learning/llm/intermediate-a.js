/* LLM track — intermediate lessons A: embeddings & vector search, KV cache, context window & chunking.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below, and every step sets its end state
 * explicitly so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate-a.css (every class prefixed ia-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var idsFrom = function (p, from, to) { return range(to - from).map(function (k) { return p + (from + k); }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. Embeddings & vector search ======================= */
  /* toy 2-D embeddings (a real model gives 384–3072 dims) */
  var ES_C = [
    { t: 'Reset your password in Settings', v: [0.95, 0.20] },
    { t: 'Office opens at 9 am on weekdays', v: [0.25, 0.94] },
    { t: 'Forgot your login? Use the reset link', v: [0.74, 0.58] },
    { t: 'Pizza dough needs flour and yeast', v: [-0.55, 0.62] }
  ];
  var ES_Q = { t: 'How do I change my password?', v: [0.88, 0.40] };
  var esDot = function (a, b) { return a[0] * b[0] + a[1] * b[1]; };
  var esNorm = function (a) { return Math.sqrt(esDot(a, a)); };
  var ES = ES_C.map(function (c) {
    var d = esDot(ES_Q.v, c.v);
    return { dot: d, n: esNorm(c.v), cos: d / (esNorm(ES_Q.v) * esNorm(c.v)) };
  });
  var ES_ORD = range(ES_C.length).sort(function (i, j) { return ES[j].cos - ES[i].cos; });
  var ES_RANK = []; ES_ORD.forEach(function (i, r) { ES_RANK[i] = r; });
  var ES_K = 2;
  if (ES_ORD.join() !== '0,2,1,3' || num(ES[0].cos) !== '0.98' || num(ES[3].cos) !== '−0.29') throw new Error('embeddings: data');

  /* plot geometry */
  var ES_O = [150, 322], ES_SC = 185;
  var esPt = function (v) { return [Math.round(ES_O[0] + v[0] * ES_SC), Math.round(ES_O[1] - v[1] * ES_SC)]; };
  /* arrow from the origin that stops just before the point's circle */
  var esVec = function (id, v, r, cls) {
    var p = esPt(v), dx = p[0] - ES_O[0], dy = p[1] - ES_O[1], L = Math.sqrt(dx * dx + dy * dy), k = (L - r - 2) / L;
    return wire(id, ES_O[0], ES_O[1], Math.round(ES_O[0] + dx * k), Math.round(ES_O[1] + dy * k), 'ia-vec ' + cls, true);
  };
  var esPoint = function (id, v, label, r, cls) {
    var p = esPt(v);
    return I(id, p[0] - r, p[1] - r, label, { w: 2 * r, h: 2 * r, cls: 'ia-pt ' + cls + ' hidden' });
  };
  var ES_RY = function (r) { return 62 + r * 62; };
  var esRows = ids('es-r', 4), esVecs = ids('es-v', 4), esPts = ids('es-p', 4);
  var esRow = function (i) {
    return I('es-r' + i, 390, ES_RY(i),
      '<div class="ia-rt"><b class="ia-ix">c' + i + '</b><span class="ia-txt">' + ES_C[i].t + '</span><b class="ia-rk" id="es-r' + i + 'k"></b></div>' +
      '<div class="ia-rs"><code class="ia-vv" id="es-r' + i + 'v">[ ?, ? ]</code><span class="ia-bar"><i id="es-r' + i + 'b"></i></span>' +
      '<b class="ia-sv" id="es-r' + i + 's">–</b></div>', { w: 380, h: 52, cls: 'ia-row blue hidden' });
  };
  var esV = function (v) { return '[' + num(v[0]) + ', ' + num(v[1]) + ']'; };
  var esScore = function (a, i) {
    a.css('es-r' + i + 'b', 'width', pct(ES[i].cos));
    a.set('es-r' + i + 's', num(ES[i].cos));
    if (ES[i].cos < 0) tone(a, 'es-r' + i, 'red');
  };

  S.push({
    level: 'mid', id: 'embeddings-search', title: 'Embeddings & Vector Search', pillar: 'Retrieval', file: 'search.py',
    tag: 'Turn text into <b>vectors</b>, then find the stored chunks whose direction is closest to the query — <b>cosine similarity</b>.',
    code: [
      'import numpy as np',
      'from numpy.linalg import norm',
      '',
      'chunks = [',
      '    "Reset your password in Settings",',
      '    "Office opens at 9 am on weekdays",',
      '    "Forgot your login? Use the reset link",',
      '    "Pizza dough needs flour and yeast",',
      ']',
      'vecs = np.array([embed(c) for c in chunks])',
      '# one toy 2-D vector per chunk (see plot)',
      '',
      'def cosine(a, b):',
      '    return a @ b / (norm(a) * norm(b))',
      '',
      'query = "How do I change my password?"',
      'q = embed(query)                  # [.88 .40]',
      '',
      'scores = [cosine(q, v) for v in vecs]',
      '# -> [0.98, 0.63, 0.97, -0.29]',
      'order = np.argsort(scores)[::-1]  # 0,2,1,3',
      'top_k = order[:2]',
      'context = [chunks[i] for i in top_k]',
      '',
      '# at scale: normalise once, then search an',
      '# approximate nearest-neighbour (ANN) index',
      'vecs /= norm(vecs, axis=1, keepdims=True)',
      'hits = index.search(q / norm(q), k=2)'
    ].join('\n'),
    html: svg(
      wire('es-ax', 38, ES_O[1], 350, ES_O[1], 'ia-axis', false) +
      wire('es-ay', ES_O[0], 340, ES_O[0], 112, 'ia-axis', false) +
      ES_C.map(function (c, i) { return esVec('es-v' + i, c.v, 10, 'blue'); }).join('') +
      esVec('es-vq', ES_Q.v, 12, 'amber')
    ) +
      I('es-q', 30, 14, 'query: <b>“' + ES_Q.t + '”</b>', { cls: 'chip amber hidden' }) +
      I('es-plot', 30, 100, '<span class="region-l">2-D embedding space (toy)</span>', { w: 330, h: 244, cls: 'region hidden' }) +
      ES_C.map(function (c, i) { return esPoint('es-p' + i, c.v, String(i), 10, 'blue'); }).join('') +
      esPoint('es-pq', ES_Q.v, 'q', 12, 'amber') +
      I('es-kb', 390, 36, 'knowledge base · <b>4 chunks</b>', { cls: 'label hidden' }) +
      range(4).map(esRow).join('') +
      I('es-f', 390, 316, '<div class="hd">cosine(q, c0)</div>' +
        '<div class="ia-eq">q·c0 / (|q| × |c0|)</div>' +
        '<div class="ia-eq" id="es-fv">= ' + ES[0].dot.toFixed(3) + ' / (' + esNorm(ES_Q.v).toFixed(3) + ' × ' + ES[0].n.toFixed(3) +
        ') = <b>' + num(ES[0].cos) + '</b></div>', { w: 380, cls: 'card amber hidden' }) +
      I('es-ctx', 390, 316, '<div class="hd">top-2 → context for the LLM</div>' +
        ES_ORD.slice(0, ES_K).map(function (i, r) {
          return '<div class="ia-ctx"><b>' + (r + 1) + '.</b> ' + ES_C[i].t + ' <i>' + num(ES[i].cos) + '</i></div>';
        }).join(''), { w: 380, cls: 'card green hidden' }) +
      I('es-ann', 30, 350, '4 chunks need 4 dot products. For millions, use an <b>ANN index</b> such as HNSW.',
        { w: 330, cls: 'ia-note hidden' }) +
      moral('es-moral', 398, 'Similar meaning → similar direction → high cosine score'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8], say: 'A knowledge base holds short <b>chunks</b> of text. A search must find the ones that match a question’s <b>meaning</b>.', run: function (a) {
        a.show('es-kb');
        a.show(esRows);
      }, wait: 2400 },
      { line: [9, 10], say: 'An <b>embedding model</b> turns each chunk into a vector. Similar meanings point in similar directions.', run: function (a) {
        a.show('es-plot'); a.draw('es-ax es-ay');
        a.later(300, function () {
          a.draw(esVecs); a.show(esPts);
          ES_C.forEach(function (c, i) { a.set('es-r' + i + 'v', esV(c.v)); });
        });
      }, wait: 2800 },
      { line: [15, 16], say: 'The query goes through the <b>same</b> model: “change my password” lands at <b>' + esV(ES_Q.v) + '</b>.', run: function (a) {
        a.show('es-q');
        a.later(400, function () { a.draw('es-vq'); a.show('es-pq'); });
      }, wait: 2600 },
      { line: [12, 13], say: '<b>Cosine similarity</b> = dot product ÷ lengths. For c0: ' + ES[0].dot.toFixed(3) + ' / (' + esNorm(ES_Q.v).toFixed(2) + ' × ' +
        ES[0].n.toFixed(2) + ') = <b>' + num(ES[0].cos) + '</b>.', run: function (a) {
        a.show('es-f');
        a.add('es-r0', 'glow'); a.add('es-v0 es-vq', 'ia-hot');
        a.later(500, function () { esScore(a, 0); });
      }, wait: 3000 },
      { line: [18, 19], say: 'Score every chunk the same way. The pizza chunk points away from the query, so its score is <b>' + num(ES[3].cos) + '</b>.', run: function (a) {
        a.rm('es-r0', 'glow'); a.rm('es-v0 es-vq', 'ia-hot');
        range(4).forEach(function (i) { esScore(a, i); });
      }, wait: 2800 },
      { line: 20, say: 'Sort by score, highest first: <b>c' + ES_ORD.join(', c') + '</b>.', run: function (a) {
        range(4).forEach(function (i) { a.move('es-r' + i, 390, ES_RY(ES_RANK[i])); a.set('es-r' + i + 'k', '#' + (ES_RANK[i] + 1)); });
      }, wait: 2600 },
      { line: [21, 22], say: 'Keep the <b>top 2</b> — both are about passwords, even though c2 never says “password”.', run: function (a) {
        a.hide('es-f');
        ES_ORD.forEach(function (i, r) {
          if (r < ES_K) { tone(a, ['es-r' + i, 'es-v' + i, 'es-p' + i], 'green'); a.add('es-r' + i, 'glow'); }
          else a.add(['es-r' + i, 'es-p' + i], 'dim');
        });
        a.later(500, function () { a.show('es-ctx'); });
      }, wait: 3000 },
      { line: [24, 25, 26, 27], say: 'Real systems use hundreds of dimensions and millions of chunks, so they <b>normalise</b> once and use an <b>ANN index</b>.', run: function (a) {
        a.rm(esRows, 'glow');
        a.show('es-ann');
      }, wait: 3000 },
      { line: [20, 21], say: 'Search by meaning, not by matching words.', run: function (a) {
        a.show('es-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. KV cache ======================= */
  var KV_T = ['The', 'cat', 'sat', 'on', 'the', 'mat', '.'];
  var KV_P = 3;                                  /* prompt tokens */
  var KV_PASSES = KV_T.length - KV_P;            /* prefill + 3 decode passes */
  var tri = function (n) { return n * (n + 1) / 2; };
  /* cumulative work after pass p: K,V rows computed and q·k scores, with and without the cache */
  var KV = range(KV_PASSES).map(function (p) {
    var c = { kvC: 0, kvN: 0, sC: 0, sN: 0 };
    for (var j = 0; j <= p; j++) {
      var n = KV_P + j;                          /* sequence length in this pass */
      c.kvN += n; c.sN += tri(n);
      c.kvC += j === 0 ? n : 1; c.sC += j === 0 ? tri(n) : n;
    }
    return c;
  });
  var KV_END = KV[KV_PASSES - 1];
  if (KV_END.kvC !== 6 || KV_END.kvN !== 18 || KV_END.sC !== 21 || KV_END.sN !== 52) throw new Error('kv-cache: arithmetic');
  var KV_MB = 2 * 32 * 4096 * 2 / (1024 * 1024);  /* 7B-class model: 32 layers, d_model 4096, fp16 */
  var KV_GB = KV_MB * 4096 / 1024;
  var kvTok = ids('kv-t', KV_T.length), kvK = ids('kv-k', 6), kvV = ids('kv-v', 6);
  var KV_CX = function (i) { return 292 + i * 44; };
  var kvTokens = function (a, m) {               /* first m chips visible, newest one glowing */
    a.show(kvTok.slice(0, m)); a.hide(kvTok.slice(m));
    a.rm(kvTok, 'glow');
    if (m > KV_P) a.add('kv-t' + (m - 1), 'glow');
  };
  var kvCache = function (a, n) {
    a.show(kvK.slice(0, n).concat(kvV.slice(0, n)));
    a.hide(kvK.slice(n).concat(kvV.slice(n)));
    a.set('kv-cl', 'cache: <b>' + n + '</b> rows of K and V');
  };
  var kvCount = function (a, p, part) {          /* part: 'kv', 's' or both */
    if (part !== 's') { a.set('kv-n0', String(KV[p].kvC)); a.set('kv-n1', String(KV[p].kvN)); }
    if (part !== 'kv') { a.set('kv-n2', String(KV[p].sC)); a.set('kv-n3', String(KV[p].sN)); }
  };
  var kvProj = function (a, title, q, k, v) {
    a.set('kv-pjt', title); a.text('kv-q', q); a.text('kv-k', k); a.text('kv-v', v);
  };
  var kvAttend = function (a, n) {
    a.rm(kvK, 'ia-hit'); a.add(kvK.slice(0, n), 'ia-hit');
    if (!a.instant) kvK.slice(0, n).forEach(function (id) { a.send('kv-pj', id, 'q·k'); });
  };
  /* one whole decode pass p (≥ 1): feed token KV_P+p-1, cache it, attend, output the next token */
  var kvDecode = function (a, p) {
    var n = KV_P + p;                            /* cache rows after this pass */
    kvTokens(a, n); kvCache(a, n - 1);
    var w = KV_T[n - 1];
    kvProj(a, '“' + w + '”', 'q' + n, 'k' + n, 'v' + n);
    a.later(400, function () { kvCache(a, n); kvCount(a, p, 'kv'); });
    a.later(800, function () { kvAttend(a, n); });
    a.later(1500, function () { kvTokens(a, n + 1); kvCount(a, p, 's'); });
  };
  var kvBar = function (id, y, label, tn) {
    return I(id, 30, y, '<span class="ia-bl">' + label + '</span><span class="ia-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="ia-bv" id="' + id + 'v">–</b>', { w: 740, h: 28, cls: 'ia-prow ' + tn + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'kv-cache', title: 'KV Cache', pillar: 'Inference', file: 'kv_cache.py',
    tag: 'While generating, keep every past token’s <b>keys and values</b> so each new token only computes its own.',
    code: [
      'import numpy as np',
      '',
      'def attend(q, K, V):         # q vs all keys',
      '    s = K @ q / np.sqrt(q.size)',
      '    w = np.exp(s - s.max())',
      '    return (w / w.sum()) @ V',
      '',
      'def generate(prompt, n_new):',
      '    X = embed(prompt)        # The cat sat',
      '    K, V = X @ Wk, X @ Wv    # prefill: 3 rows',
      '    h = causal_attend(X @ Wq, K, V)[-1]',
      '    nxt = pick(h)            # "on"',
      '    ids = list(prompt)',
      '    for _ in range(n_new - 1):',
      '        ids.append(nxt)',
      '        x = embed([nxt])[0]  # NEW token only',
      '        q, k, v = x @ Wq, x @ Wk, x @ Wv',
      '        K = np.vstack([K, k])  # +1 row',
      '        V = np.vstack([V, v])',
      '        h = attend(q, K, V)',
      '        nxt = pick(h)        # the, mat, .',
      '    return ids + [nxt]',
      '',
      '# no cache: redo X_all @ Wk, Wv every step',
      '# K,V rows: 3+4+5+6 = 18 vs 3+1+1+1 = 6',
      '# bytes/token = 2 * layers * d_model * 2'
    ].join('\n'),
    html: svg() +
      I('kv-sl', 30, 12, 'sequence · <b>prompt</b> + generated', { cls: 'label hidden' }) +
      KV_T.map(function (t, i) {
        return I('kv-t' + i, 30 + i * 82, 36, t, { w: 72, h: 34, cls: 'ia-tok ' + (i < KV_P ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('kv-pj', 30, 96, '<div class="hd">input: <span id="kv-pjt">–</span></div>' +
        '<div class="field"><i>q = x·Wq</i><b id="kv-q">–</b></div>' +
        '<div class="field"><i>k = x·Wk</i><b id="kv-k">–</b></div>' +
        '<div class="field"><i>v = x·Wv</i><b id="kv-v">–</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('kv-c', 250, 96, '<span class="region-l">KV cache · one layer</span>', { w: 320, h: 156, cls: 'region hidden' }) +
      I('kv-kl', 262, 134, 'K', { w: 20, cls: 'ia-rl blue hidden' }) +
      I('kv-vl', 262, 182, 'V', { w: 20, cls: 'ia-rl green hidden' }) +
      range(6).map(function (i) {
        return I('kv-k' + i, KV_CX(i), 128, 'k' + (i + 1), { w: 38, h: 34, cls: 'ia-cell blue hidden' }) +
          I('kv-v' + i, KV_CX(i), 176, 'v' + (i + 1), { w: 38, h: 34, cls: 'ia-cell green hidden' });
      }).join('') +
      I('kv-cl', 262, 224, 'cache: <b>0</b> rows of K and V', { w: 296, cls: 'label hidden' }) +
      I('kv-cnt', 590, 92, '<div class="hd">work so far</div>' +
        '<div class="field"><i>K,V · cache</i><b id="kv-n0">0</b></div>' +
        '<div class="field"><i>K,V · no cache</i><b id="kv-n1">0</b></div>' +
        '<div class="field"><i>q·k · cache</i><b id="kv-n2">0</b></div>' +
        '<div class="field"><i>q·k · no cache</i><b id="kv-n3">0</b></div>', { w: 190, cls: 'card amber hidden' }) +
      I('kv-mem', 30, 276, 'The price is memory: 2 × 32 layers × 4096 × 2 bytes = <b>' + KV_MB.toFixed(1) + ' MB per token</b> for a 7B model, so 4,096 tokens ≈ <b>' +
        KV_GB.toFixed(0) + ' GB</b>.', { w: 740, cls: 'ia-note ia-center purple hidden' }) +
      kvBar('kv-b0', 316, 'with KV cache', 'green') +
      kvBar('kv-b1', 352, 'without cache', 'red') +
      moral('kv-moral', 398, 'Cache K and V once: each new token only computes its own'),
    steps: [
      { line: [7, 8], say: 'The prompt is <b>“The cat sat”</b>. The model will write the next tokens one at a time.', run: function (a) {
        a.show('kv-sl kv-c kv-kl kv-vl kv-cl kv-cnt');
        kvTokens(a, KV_P);
      }, wait: 2400 },
      { line: [9, 10, 11], say: '<b>Prefill</b>: one pass over all 3 prompt tokens computes their K and V and stores them in the cache. It outputs “on”.', run: function (a) {
        a.show('kv-pj');
        kvProj(a, 'The cat sat', 'q1–q3', 'k1–k3', 'v1–v3');
        a.later(400, function () { kvCache(a, KV_P); kvCount(a, 0); });
        a.later(1000, function () { kvTokens(a, KV_P + 1); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18], say: 'Next step: only the <b>new token</b> “on” goes through the layer. Its k4 and v4 are <b>appended</b> to the cache.', run: function (a) {
        kvTokens(a, KV_P + 1); kvCache(a, KV_P);
        kvProj(a, '“on”', 'q4', 'k4', 'v4');
        a.send('kv-t3', 'kv-pj', 'on');
        a.later(500, function () { kvCache(a, KV_P + 1); kvCount(a, 1, 'kv'); });
      }, wait: 2600 },
      { line: [2, 3, 4, 5, 19, 20], say: 'Its query q4 is scored against <b>all 4 cached keys</b> — the old K and V are reused, not recomputed. Output: “the”.', run: function (a) {
        kvAttend(a, KV_P + 1);
        a.later(800, function () { kvTokens(a, KV_P + 2); kvCount(a, 1, 's'); });
      }, wait: 2800 },
      { line: [15, 16, 17, 18, 19, 20], say: '“the” goes in: 1 new K,V row, 5 scores. Output: “mat”.', run: function (a) {
        kvDecode(a, 2);
      }, wait: 2800 },
      { line: [15, 16, 17, 18, 19, 20], say: '“mat” goes in: 1 new K,V row, 6 scores. Output: “.” — the cache now holds <b>6 rows</b>.', run: function (a) {
        kvDecode(a, 3);
      }, wait: 2800 },
      { line: [23, 24], say: 'Without a cache, every step re-runs the whole prefix: <b>' + KV_END.kvN + '</b> K,V rows instead of <b>' + KV_END.kvC +
        '</b>, and <b>' + KV_END.sN + '</b> scores instead of <b>' + KV_END.sC + '</b>.', run: function (a) {
        a.rm(kvK, 'ia-hit'); a.rm(kvTok, 'glow');
        a.show('kv-b0 kv-b1');
        a.css('kv-b0b', 'width', pct(KV_END.kvC / KV_END.kvN)); a.set('kv-b0v', KV_END.kvC + ' K,V rows · ' + KV_END.sC + ' scores');
        a.css('kv-b1b', 'width', '100%'); a.set('kv-b1v', KV_END.kvN + ' K,V rows · ' + KV_END.sN + ' scores');
      }, wait: 3200 },
      { line: 25, say: 'The trade-off: the cache costs <b>memory</b> that grows with every token, in every layer.', run: function (a) {
        a.show('kv-mem');
      }, wait: 3000 },
      { line: [17, 18], say: 'Compute once, reuse forever — that is why generation stays fast.', run: function (a) {
        a.show('kv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Context window & chunking ======================= */
  var CW_T = ['The', 'door', 'code', 'is', '4721', '.', 'Bikes', 'are', 'in', 'bay', 'B', '.',
    'Keys', 'hang', 'by', 'sink', '.', 'Ask', 'Ana', '.'];
  var CW_N = CW_T.length, CW_W = 12, CW_SIZE = 8, CW_OV = 2, CW_STEP = CW_SIZE - CW_OV;
  var CW_STARTS = []; for (var s0 = 0; s0 < CW_N - CW_OV; s0 += CW_STEP) CW_STARTS.push(s0);
  var CW_Q = 4;                                  /* "Where are the keys?" */
  var CW_HIT = 2;                                /* the chunk that answers it */
  var cwJoin = function (a, b) {
    return CW_T.slice(a, b).reduce(function (s, t) { return s + (t === '.' || !s ? '' : ' ') + t; }, '');
  };
  var CW_OVL = [];                               /* tokens that sit in two chunks */
  range(CW_N).forEach(function (t) {
    var c = CW_STARTS.filter(function (s) { return t >= s && t < s + CW_SIZE; }).length;
    if (c > 1) CW_OVL.push(t);
  });
  /* lost in the middle: illustrative accuracy by where the answer sits (shape after Liu et al., 2023) */
  var CW_ACC = [0.75, 0.61, 0.54, 0.57, 0.70];
  var CW_POS = ['1st', '2nd', 'middle', '4th', 'last'];
  var CW_RANKED = [1, 2, 3, 4, 5];
  var CW_REORD = CW_RANKED.filter(function (_, i) { return i % 2 === 0; })
    .concat(CW_RANKED.filter(function (_, i) { return i % 2 === 1; }).reverse());
  if (CW_STARTS.join() !== '0,6,12' || CW_OVL.join() !== '6,7,12,13' || CW_Q + CW_SIZE !== CW_W ||
    CW_REORD.join() !== '1,3,5,4,2' || cwJoin(12, 20) !== 'Keys hang by sink. Ask Ana.') throw new Error('context-window: data');
  var CW_X = function (i) { return 30 + i * 37; };
  var cwTok = ids('cw-t', CW_N), cwCh = ids('cw-c', CW_STARTS.length);
  var cwWin = function (a, s) {                  /* window covering tokens s .. s+CW_W-1 */
    a.show('cw-win');
    a.move('cw-win', CW_X(s) - 4, 72);
    a.rm(cwTok, 'ia-cut');
    a.add(idsFrom('cw-t', 0, s).concat(idsFrom('cw-t', s + CW_W, CW_N)), 'ia-cut');
  };

  S.push({
    level: 'mid', id: 'context-window', title: 'Context Window & Chunking', pillar: 'Context', file: 'context.py',
    tag: 'A model sees a fixed number of tokens. Long text must be <b>cut</b> or split into <b>overlapping chunks</b> that fit.',
    code: [
      'tokens = tokenize(doc)       # 20 tokens',
      'WINDOW = 12                  # token budget',
      '',
      'def truncate(toks, n=WINDOW):',
      '    return toks[:n]          # drops the end',
      '',
      'def keep_recent(toks, n=WINDOW):',
      '    return toks[-n:]         # drops the start',
      '',
      'def chunk(toks, size=8, overlap=2):',
      '    step = size - overlap    # 6',
      '    last = len(toks) - overlap',
      '    return [toks[i:i + size]',
      '            for i in range(0, last, step)]',
      '',
      'chunks = chunk(tokens)       # starts 0, 6, 12',
      'q = tokenize("Where are the keys?")  # 4',
      'best = retrieve(q, chunks)   # chunk c2',
      'prompt = best + q',
      'assert len(prompt) <= WINDOW # 8 + 4 = 12',
      '',
      '# long prompts: facts in the middle get',
      '# missed ("lost in the middle"), so put',
      '# the best documents at the ends',
      'ranked = rerank(q, docs)     # best first',
      'ordered = ranked[0::2] + ranked[1::2][::-1]'
    ].join('\n'),
    html: svg() +
      I('cw-dl', 30, 20, 'document · <b>' + CW_N + ' tokens</b>', { cls: 'label hidden' }) +
      I('cw-bud', 200, 20, 'context window = <b>' + CW_W + ' tokens</b>', { cls: 'label hidden' }) +
      CW_T.map(function (t, i) { return I('cw-t' + i, CW_X(i), 80, t, { w: 34, h: 34, cls: 'ia-tk blue hidden' }); }).join('') +
      I('cw-win', CW_X(0) - 4, 72, '<span class="ia-wl">window · ' + CW_W + '</span>', { w: CW_W * 37 + 5, h: 50, cls: 'ia-win amber hidden' }) +
      I('cw-st', 30, 136, '–', { w: 740, cls: 'label ia-center hidden' }) +
      I('cw-q', 30, 170, '<b id="cw-qt">Q: Where are the keys?</b>', { cls: 'chip blue hidden' }) +
      I('cw-ans', 300, 170, '<span id="cw-at">–</span>', { cls: 'chip red hidden' }) +
      I('cw-m', 500, 166, '<span class="ia-bl">prompt</span><span class="ia-bar ia-split"><i id="cw-mq"></i><i id="cw-mc"></i></span>' +
        '<b class="ia-bv" id="cw-mv">–</b>', { w: 270, h: 34, cls: 'ia-prow green hidden' }) +
      CW_STARTS.map(function (s, k) {
        return I('cw-c' + k, CW_X(s), 226 + k * 46, '<b>c' + k + '</b> ' + cwJoin(s, s + CW_SIZE),
          { w: CW_SIZE * 37 - 3, h: 34, cls: 'ia-chunk purple hidden' });
      }).join('') +
      I('cw-lim', 30, 214, '<div class="hd">answer accuracy vs. where the fact sits in a long prompt (illustrative)</div>' +
        '<div class="ia-chart">' + CW_ACC.map(function (v, k) {
          return '<div class="ia-col"><b id="cw-av' + k + '">' + Math.round(v * 100) + '%</b><span class="ia-cbar"><i id="cw-a' + k + '"></i></span>' +
            '<small>' + CW_POS[k] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="field"><i>reorder ranked docs ' + CW_RANKED.join(', ') + '</i><b id="cw-ro">–</b></div>', { w: 740, cls: 'card amber hidden' }) +
      moral('cw-moral', 398, 'Only what fits in the window exists for the model'),
    steps: [
      { line: [0, 1], say: 'A document of <b>' + CW_N + ' tokens</b>, but this toy model can only see <b>' + CW_W + '</b> at once.', run: function (a) {
        a.show('cw-dl cw-bud');
        a.show(cwTok);
      }, wait: 2400 },
      { line: [3, 4], say: '<b>Truncate</b>: keep the first ' + CW_W + ' tokens. The last ' + (CW_N - CW_W) + ' fall out — and the answer about the keys was there.', run: function (a) {
        cwWin(a, 0);
        a.show('cw-st cw-q cw-ans');
        a.set('cw-st', 'kept tokens 0–' + (CW_W - 1) + ' · dropped ' + (CW_N - CW_W) + ': “' + cwJoin(CW_W, CW_N) + '”');
        a.text('cw-qt', 'Q: Where are the keys?');
        a.later(500, function () { tone(a, 'cw-ans', 'red'); a.set('cw-at', '✗ that part was cut off'); });
      }, wait: 3000 },
      { line: [6, 7], say: '<b>Sliding window</b> (how chats drop old turns): keep the <b>latest</b> ' + CW_W + '. Now the start falls out instead.', run: function (a) {
        cwWin(a, CW_N - CW_W);
        a.show('cw-st cw-q cw-ans');
        a.set('cw-st', 'kept tokens ' + (CW_N - CW_W) + '–' + (CW_N - 1) + ' · dropped ' + (CW_N - CW_W) + ': “' + cwJoin(0, CW_N - CW_W) + '”');
        a.text('cw-qt', 'Q: What is the door code?');
        a.later(500, function () { tone(a, 'cw-ans', 'red'); a.set('cw-at', '✗ the code fell out'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 15], say: '<b>Chunking</b>: split into pieces of ' + CW_SIZE + ' with an overlap of ' + CW_OV + '. Step = ' + CW_STEP +
        ', so the chunks start at <b>' + CW_STARTS.join(', ') + '</b>.', run: function (a) {
        a.hide('cw-win cw-q cw-ans');
        a.rm(cwTok, 'ia-cut');
        a.set('cw-st', CW_STARTS.length + ' chunks of ' + CW_SIZE + ' tokens, each small enough to fit the window');
        CW_STARTS.forEach(function (s, k) { a.later(300 * k, function () { a.show('cw-c' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: 'Tokens <b>' + CW_OVL.join(', ') + '</b> sit in two chunks. Thanks to the overlap, every sentence is whole in at least one chunk.', run: function (a) {
        a.show(cwCh);
        tone(a, CW_OVL.map(function (t) { return 'cw-t' + t; }), 'amber');
        a.set('cw-st', 'overlap: tokens ' + CW_OVL.join(', ') + ' appear twice, so text at a boundary is not split');
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'Ask “Where are the keys?”: retrieve <b>c' + CW_HIT + '</b> only. Prompt = ' + CW_Q + ' + ' + CW_SIZE + ' = <b>' +
        (CW_Q + CW_SIZE) + '</b> tokens — it fits.', run: function (a) {
        a.show(cwCh);
        tone(a, cwTok, 'blue');
        a.rm(cwCh, 'glow dim');
        cwCh.forEach(function (id, k) { if (k === CW_HIT) { tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
        a.text('cw-qt', 'Q: Where are the keys?');
        a.show('cw-q cw-m'); a.hide('cw-ans');
        a.set('cw-st', 'retrieved chunk c' + CW_HIT + ': “' + cwJoin(CW_STARTS[CW_HIT], CW_STARTS[CW_HIT] + CW_SIZE) + '”');
        a.later(500, function () {
          a.css('cw-mq', 'width', pct(CW_Q / CW_W)); a.css('cw-mc', 'width', pct(CW_SIZE / CW_W));
          a.set('cw-mv', (CW_Q + CW_SIZE) + ' / ' + CW_W);
        });
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Even with a huge window, models recall facts at the <b>start</b> and <b>end</b> best: they get “<b>lost in the middle</b>”.', run: function (a) {
        a.hide(cwCh.concat(['cw-q', 'cw-m', 'cw-st']));
        a.show('cw-lim');
        a.later(300, function () { CW_ACC.forEach(function (v, k) { a.css('cw-a' + k, 'height', pct(v)); }); });
      }, wait: 3200 },
      { line: [24, 25], say: 'Fix: rerank, then put the best documents at <b>both ends</b>: ' + CW_RANKED.join(', ') + ' → <b>' + CW_REORD.join(', ') + '</b>.', run: function (a) {
        a.show('cw-lim');
        CW_ACC.forEach(function (v, k) { a.css('cw-a' + k, 'height', pct(v)); });
        a.set('cw-ro', CW_REORD.join(', '));
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'Send the model a little of the right text, not a lot of everything.', run: function (a) {
        a.show('cw-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embeddings-search': {
      facts: [
        ['Cosine similarity', '<code>cos(a, b) = a·b / (|a| |b|)</code>, from −1 (opposite) through 0 (unrelated) to 1 (same direction)'],
        ['Typical sizes', 'Sentence-embedding models output 384 – 3,072 numbers per text'],
        ['Normalised vectors', 'If every vector has length 1, cosine = dot product, so search is just one matrix multiply'],
        ['ANN indexes', 'HNSW, IVF and product quantisation trade a little recall for searches in milliseconds over millions of vectors']
      ],
      pitfalls: [
        'Embedding the query with a <b>different model</b> (or version) than the documents — the vectors live in different spaces.',
        'Chunks that are too big blur several topics into one vector; chunks that are too small lose context.',
        'High similarity is not the same as a correct answer: a near match can still be outdated or wrong, so keyword or hybrid search often helps for names, codes and numbers.'
      ],
      uses: [
        'Retrieval-augmented generation (RAG): fetch the most relevant chunks before the LLM answers.',
        'Semantic search, duplicate detection and “more like this” recommendations.',
        'Clustering and classifying support tickets, reviews or documents by meaning.'
      ],
      interview: [
        { q: 'Why use cosine similarity instead of Euclidean distance?', a: 'Cosine compares direction only, so the length of the vector (often linked to text length or word frequency) does not dominate. For unit-length vectors both give the same ranking.' },
        { q: 'What is an ANN index and why is it needed?', a: 'Exact search compares the query with every vector, which is slow for millions of items. An approximate nearest-neighbour index such as HNSW visits only a small part of the data and returns almost the best matches much faster.' },
        { q: 'How would you improve poor retrieval quality?', a: 'Tune chunk size and overlap, use a better or domain-tuned embedding model, add hybrid keyword search, rerank the top results with a cross-encoder, and evaluate with a labelled set of queries.' }
      ]
    },

    'kv-cache': {
      facts: [
        ['What is cached', 'The key and value vectors of every past token, in every layer and every attention head'],
        ['Work per new token', 'Without cache: re-run the whole prefix. With cache: 1 new K,V row plus <code>n</code> attention scores'],
        ['Memory per token', '<code>2 × layers × d_model × bytes</code>, e.g. 2 × 32 × 4096 × 2 B = 0.5 MB for a 7B model'],
        ['Prefill vs decode', 'Prefill handles the whole prompt in one parallel pass; decode adds one token per pass and is limited by memory bandwidth']
      ],
      pitfalls: [
        'Forgetting that the cache grows with batch size × sequence length — long contexts can run out of GPU memory.',
        'Giving the new token the wrong position (for example position 0) when using a cache with RoPE or learned positions.',
        'Reusing a cache after the prompt changes: any edit before a cached position invalidates everything after it.'
      ],
      uses: [
        'Every LLM serving stack (vLLM, TGI, llama.cpp) uses a KV cache for generation.',
        'Prompt caching: reuse the cache of a shared prefix, such as a long system prompt, across many requests.',
        'Multi-query and grouped-query attention (MQA, GQA) share K,V across heads to shrink the cache.'
      ],
      interview: [
        { q: 'Why can we cache K and V but not Q?', a: 'In causal attention a past token’s key and value never change once computed. The query is only needed for the token being generated now, so old queries are never used again.' },
        { q: 'How does a KV cache change the cost of generating n tokens?', a: 'K,V computation drops from about n²/2 rows to n rows. Each step still scores the new query against all cached keys, so attention per step stays linear in the context length.' },
        { q: 'What is PagedAttention?', a: 'A vLLM technique that stores the KV cache in fixed-size blocks, like virtual memory pages, so memory is not wasted on padding and many requests can share or pack their caches efficiently.' }
      ]
    },

    'context-window': {
      facts: [
        ['Context window', 'The maximum number of tokens (prompt + output) a model can process in one call'],
        ['Overlap', 'Chunks usually overlap by 10–20% so text at a boundary is whole in at least one chunk'],
        ['Chunk starts', '<code>range(0, n − overlap, size − overlap)</code>; here 0, 6, 12 for 20 tokens'],
        ['Lost in the middle', 'Liu et al. (2023) found accuracy is highest when the relevant fact is at the start or end of a long prompt']
      ],
      pitfalls: [
        'Forgetting to leave room for the model’s answer: the output tokens count against the same window.',
        'Splitting on a fixed token count in the middle of a table, code block or sentence — split on headings or paragraphs when possible.',
        'Assuming a bigger window means better answers: stuffing in everything adds noise, cost and latency.'
      ],
      uses: [
        'RAG pipelines: chunk documents, embed the chunks, and retrieve only the relevant ones.',
        'Chat apps: keep the latest turns in a sliding window and summarise older ones.',
        'Summarising long reports with map-reduce: summarise each chunk, then summarise the summaries.'
      ],
      interview: [
        { q: 'Why do chunks overlap?', a: 'Without overlap a sentence or idea that crosses a chunk boundary is split, and neither chunk contains it fully. Overlap repeats a few tokens so each idea is complete in at least one chunk.' },
        { q: 'What is the “lost in the middle” effect and how do you handle it?', a: 'Models use information at the beginning and end of a long context more reliably than information in the middle. Keep prompts short, rerank, and put the most relevant documents first or last.' },
        { q: 'Truncation versus a sliding window — when would you use each?', a: 'Truncating the end suits documents whose key facts come first, such as an abstract. A sliding window that keeps the latest tokens suits chats, where recent turns matter most, often combined with a summary of older turns.' }
      ]
    }
  });

  /* ======================= Practice ======================= */
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'embeddings-search': {
      quiz: [
        { q: 'Two vectors point in exactly opposite directions. What is their cosine similarity?', o: ['1', '0', '−1', 'It depends on their lengths'], a: 2,
          why: 'Opposite directions give cos(180°) = −1. Cosine ignores length, so the lengths do not matter.' },
        { q: 'Why must the query and the documents be embedded with the <b>same</b> model?', o: ['Different models place meaning in different vector spaces, so scores would be meaningless', 'It makes the vectors shorter', 'It is only needed for long documents', 'The ANN index requires a model name'], a: 0,
          why: 'Each model learns its own space. Comparing vectors from two models is like comparing coordinates from two different maps.' },
        { q: 'All vectors are normalised to length 1. What does cosine similarity become?', o: ['The Euclidean distance', 'The sum of the vectors', 'The angle in degrees', 'Just the dot product'], a: 3,
          why: 'With |a| = |b| = 1 the denominator is 1, so cos(a, b) = a·b. That is why indexes normalise once up front.' },
        { q: 'In the lesson, “Forgot your login? Use the reset link” scored 0.97 for a password question. Why?', o: ['It contains the word “password”', 'Its embedding points in almost the same direction as the query', 'It is the longest chunk', 'It was stored first'], a: 1,
          why: 'Embeddings capture meaning, not exact words, so a chunk about resetting a login lands near a question about changing a password.' }
      ],
      tryit: {
        task: 'Write <code>top_k(q, vecs, k)</code> that returns the indices of the <code>k</code> stored vectors with the highest cosine similarity to <code>q</code>. Test it with the lesson’s toy vectors: it should return <code>[0, 2]</code>.',
        hint: 'Normalise <code>vecs</code> row by row and normalise <code>q</code>; then one matrix–vector product gives every cosine score. <code>np.argsort(-scores)[:k]</code> picks the best.',
        solution: [
          'import numpy as np',
          '',
          'def top_k(q, vecs, k=2):',
          '    V = vecs / np.linalg.norm(vecs, axis=1, keepdims=True)',
          '    qn = q / np.linalg.norm(q)',
          '    scores = V @ qn                 # cosine for every row',
          '    return list(np.argsort(-scores)[:k])',
          '',
          'vecs = np.array([[0.95, 0.20], [0.25, 0.94],',
          '                 [0.74, 0.58], [-0.55, 0.62]])',
          'q = np.array([0.88, 0.40])',
          'print(top_k(q, vecs))              # [0, 2]'
        ].join('\n'),
        lang: 'python'
      }
    },

    'kv-cache': {
      quiz: [
        { q: 'What does the KV cache store?', o: ['The queries of all past tokens', 'The final output probabilities', 'The keys and values of all past tokens, per layer', 'The model weights Wk and Wv'], a: 2,
          why: 'Past keys and values never change in causal attention, so they are stored and reused. Queries are only needed for the current token.' },
        { q: 'With a cache, how many new K,V rows does each decode step compute (per layer)?', o: ['One, for the new token only', 'One per token in the sequence', 'None', 'Two per token in the prompt'], a: 0,
          why: 'Only the newly added token is projected; its k and v are appended to the cache.' },
        { q: 'A 7B model needs about 0.5 MB of cache per token. Roughly how much for a 4,096-token context?', o: ['2 MB', '20 MB', '200 MB', '2 GB'], a: 3,
          why: '0.5 MB × 4,096 = 2,048 MB ≈ 2 GB — for a single sequence. This is why long contexts and big batches are memory-bound.' },
        { q: 'The prompt is 3 tokens and we run 3 decode steps. How many K,V rows are computed <b>without</b> a cache?', o: ['6', '18', '9', '12'], a: 1,
          why: 'Each pass recomputes the whole sequence: 3 + 4 + 5 + 6 = 18. With a cache it is 3 + 1 + 1 + 1 = 6.' }
      ],
      tryit: {
        task: 'Write <code>work(prompt_len, steps)</code> that returns the number of K,V rows computed with and without a cache, for a prefill pass plus <code>steps</code> decode passes. Check that <code>work(3, 3)</code> gives <code>(6, 18)</code>, then try <code>work(1000, 500)</code>.',
        hint: 'Pass <code>j</code> (0 = prefill) sees <code>prompt_len + j</code> tokens. Without a cache it computes all of them; with a cache only the prefill computes many rows and each later pass computes 1.',
        solution: [
          'def work(prompt_len, steps):',
          '    with_cache = prompt_len + steps        # prefill + 1 per step',
          '    without = sum(prompt_len + j for j in range(steps + 1))',
          '    return with_cache, without',
          '',
          'print(work(3, 3))         # (6, 18)',
          'print(work(1000, 500))    # (1500, 625750)'
        ].join('\n'),
        lang: 'python'
      }
    },

    'context-window': {
      quiz: [
        { q: 'A model has a 12-token window. A 20-token document is truncated with <code>toks[:12]</code>. What happens?', o: ['The first 8 tokens are dropped', 'The model reads all 20 tokens slowly', 'The last 8 tokens are dropped', 'The document is split into chunks'], a: 2,
          why: '<code>toks[:12]</code> keeps tokens 0–11, so tokens 12–19 never reach the model.' },
        { q: 'With chunk size 8 and overlap 2, where do the chunks of a 20-token text start?', o: ['0, 8, 16', '0, 6, 12', '0, 2, 4, 6', '0, 10'], a: 1,
          why: 'Step = size − overlap = 6, and starts run over <code>range(0, 20 − 2, 6)</code> = 0, 6, 12.' },
        { q: 'Why do chunks overlap?', o: ['So text that crosses a boundary is whole in at least one chunk', 'To make the index smaller', 'Because embeddings need an even number of tokens', 'To hide duplicate tokens'], a: 0,
          why: 'Without overlap a sentence split at a boundary is incomplete in both chunks and may never be retrieved correctly.' },
        { q: 'What does “lost in the middle” describe?', o: ['Tokens deleted by truncation', 'A tokenizer bug with long words', 'Chunks with no overlap', 'Models using facts in the middle of a long prompt less reliably than facts at the ends'], a: 3,
          why: 'Accuracy is highest when the relevant fact is near the start or the end of the context, so put the best material there.' }
      ],
      tryit: {
        task: 'Write <code>chunk(toks, size, overlap)</code> that returns overlapping chunks. Then write <code>fit(chunks, q_len, window)</code> that returns the chunks which fit in the window together with a question of <code>q_len</code> tokens. Test with 20 tokens, size 8, overlap 2, a 4-token question and a 12-token window.',
        hint: 'The chunk starts are <code>range(0, len(toks) - overlap, size - overlap)</code>. A chunk fits when <code>len(c) + q_len &lt;= window</code>.',
        solution: [
          'def chunk(toks, size=8, overlap=2):',
          '    step = size - overlap',
          '    return [toks[i:i + size]',
          '            for i in range(0, len(toks) - overlap, step)]',
          '',
          'def fit(chunks, q_len, window):',
          '    return [c for c in chunks if len(c) + q_len <= window]',
          '',
          'toks = list(range(20))',
          'cs = chunk(toks)',
          'print([c[0] for c in cs])        # [0, 6, 12]',
          'print(len(fit(cs, 4, 12)))       # 3: every chunk fits'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
