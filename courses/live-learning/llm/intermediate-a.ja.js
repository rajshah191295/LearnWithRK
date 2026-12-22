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
    level: 'mid', id: 'embeddings-search', title: '埋め込みとベクトル検索', pillar: '検索（リトリーバル）', file: 'search.py',
    tag: 'テキストを<b>ベクトル</b>に変換し、保存されたチャンクの中から向きがクエリに最も近いものを探します。これが<b>コサイン類似度</b>です。',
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
      I('es-q', 30, 14, 'クエリ：<b>“' + ES_Q.t + '”</b>', { cls: 'chip amber hidden' }) +
      I('es-plot', 30, 100, '<span class="region-l">2 次元の埋め込み空間（簡易版）</span>', { w: 330, h: 244, cls: 'region hidden' }) +
      ES_C.map(function (c, i) { return esPoint('es-p' + i, c.v, String(i), 10, 'blue'); }).join('') +
      esPoint('es-pq', ES_Q.v, 'q', 12, 'amber') +
      I('es-kb', 390, 36, 'ナレッジベース · <b>4 チャンク</b>', { cls: 'label hidden' }) +
      range(4).map(esRow).join('') +
      I('es-f', 390, 316, '<div class="hd">cosine(q, c0)</div>' +
        '<div class="ia-eq">q·c0 / (|q| × |c0|)</div>' +
        '<div class="ia-eq" id="es-fv">= ' + ES[0].dot.toFixed(3) + ' / (' + esNorm(ES_Q.v).toFixed(3) + ' × ' + ES[0].n.toFixed(3) +
        ') = <b>' + num(ES[0].cos) + '</b></div>', { w: 380, cls: 'card amber hidden' }) +
      I('es-ctx', 390, 316, '<div class="hd">上位 2 件 → LLM へのコンテキスト</div>' +
        ES_ORD.slice(0, ES_K).map(function (i, r) {
          return '<div class="ia-ctx"><b>' + (r + 1) + '.</b> ' + ES_C[i].t + ' <i>' + num(ES[i].cos) + '</i></div>';
        }).join(''), { w: 380, cls: 'card green hidden' }) +
      I('es-ann', 30, 350, '4 チャンクなら内積は 4 回です。数百万件なら HNSW などの <b>ANN インデックス</b>を使います。',
        { w: 330, cls: 'ia-note hidden' }) +
      moral('es-moral', 398, '意味が近い → 向きが近い → コサインスコアが高い'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8], say: 'ナレッジベースには短いテキストの<b>チャンク</b>が入っています。検索では、質問の<b>意味</b>に合うものを見つける必要があります。', run: function (a) {
        a.show('es-kb');
        a.show(esRows);
      }, wait: 2400 },
      { line: [9, 10], say: '<b>埋め込みモデル</b>が各チャンクをベクトルに変換します。意味が近いものは近い方向を向きます。', run: function (a) {
        a.show('es-plot'); a.draw('es-ax es-ay');
        a.later(300, function () {
          a.draw(esVecs); a.show(esPts);
          ES_C.forEach(function (c, i) { a.set('es-r' + i + 'v', esV(c.v)); });
        });
      }, wait: 2800 },
      { line: [15, 16], say: 'クエリも<b>同じ</b>モデルを通ります。“change my password” の位置 = <b>' + esV(ES_Q.v) + '</b>.', run: function (a) {
        a.show('es-q');
        a.later(400, function () { a.draw('es-vq'); a.show('es-pq'); });
      }, wait: 2600 },
      { line: [12, 13], say: '<b>コサイン類似度</b> = 内積 ÷ 長さ。c0 の場合： ' + ES[0].dot.toFixed(3) + ' / (' + esNorm(ES_Q.v).toFixed(2) + ' × ' +
        ES[0].n.toFixed(2) + ') = <b>' + num(ES[0].cos) + '</b>.', run: function (a) {
        a.show('es-f');
        a.add('es-r0', 'glow'); a.add('es-v0 es-vq', 'ia-hot');
        a.later(500, function () { esScore(a, 0); });
      }, wait: 3000 },
      { line: [18, 19], say: 'すべてのチャンクを同じ方法で採点します。ピザのチャンクはクエリと別の方向を向いているので、スコア = <b>' + num(ES[3].cos) + '</b>.', run: function (a) {
        a.rm('es-r0', 'glow'); a.rm('es-v0 es-vq', 'ia-hot');
        range(4).forEach(function (i) { esScore(a, i); });
      }, wait: 2800 },
      { line: 20, say: 'スコアの高い順に並べます：<b>c' + ES_ORD.join(', c') + '</b>.', run: function (a) {
        range(4).forEach(function (i) { a.move('es-r' + i, 390, ES_RY(ES_RANK[i])); a.set('es-r' + i + 'k', '#' + (ES_RANK[i] + 1)); });
      }, wait: 2600 },
      { line: [21, 22], say: '<b>上位 2 件</b>を残します。c2 には “password” という語がないのに、どちらもパスワードに関する内容です。', run: function (a) {
        a.hide('es-f');
        ES_ORD.forEach(function (i, r) {
          if (r < ES_K) { tone(a, ['es-r' + i, 'es-v' + i, 'es-p' + i], 'green'); a.add('es-r' + i, 'glow'); }
          else a.add(['es-r' + i, 'es-p' + i], 'dim');
        });
        a.later(500, function () { a.show('es-ctx'); });
      }, wait: 3000 },
      { line: [24, 25, 26, 27], say: '実際のシステムでは数百次元・数百万チャンクを扱うため、一度<b>正規化</b>しておき、<b>ANN インデックス</b>を使います。', run: function (a) {
        a.rm(esRows, 'glow');
        a.show('es-ann');
      }, wait: 3000 },
      { line: [20, 21], say: '単語の一致ではなく、意味で検索します。', run: function (a) {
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
    a.set('kv-cl', 'キャッシュ：K と V が <b>' + n + '</b> 行');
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
    level: 'mid', id: 'kv-cache', title: 'KV キャッシュ', pillar: '推論', file: 'kv_cache.py',
    tag: '生成中は過去のすべてのトークンの<b>キーとバリュー</b>を保持しておき、新しいトークンは自分の分だけを計算します。',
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
      I('kv-sl', 30, 12, 'シーケンス · <b>プロンプト</b> + 生成分', { cls: 'label hidden' }) +
      KV_T.map(function (t, i) {
        return I('kv-t' + i, 30 + i * 82, 36, t, { w: 72, h: 34, cls: 'ia-tok ' + (i < KV_P ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('kv-pj', 30, 96, '<div class="hd">入力：<span id="kv-pjt">–</span></div>' +
        '<div class="field"><i>q = x·Wq</i><b id="kv-q">–</b></div>' +
        '<div class="field"><i>k = x·Wk</i><b id="kv-k">–</b></div>' +
        '<div class="field"><i>v = x·Wv</i><b id="kv-v">–</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('kv-c', 250, 96, '<span class="region-l">KV キャッシュ · 1 層分</span>', { w: 320, h: 156, cls: 'region hidden' }) +
      I('kv-kl', 262, 134, 'K', { w: 20, cls: 'ia-rl blue hidden' }) +
      I('kv-vl', 262, 182, 'V', { w: 20, cls: 'ia-rl green hidden' }) +
      range(6).map(function (i) {
        return I('kv-k' + i, KV_CX(i), 128, 'k' + (i + 1), { w: 38, h: 34, cls: 'ia-cell blue hidden' }) +
          I('kv-v' + i, KV_CX(i), 176, 'v' + (i + 1), { w: 38, h: 34, cls: 'ia-cell green hidden' });
      }).join('') +
      I('kv-cl', 262, 224, 'キャッシュ：K と V が <b>0</b> 行', { w: 296, cls: 'label hidden' }) +
      I('kv-cnt', 590, 92, '<div class="hd">work so far</div>' +
        '<div class="field"><i>K,V · キャッシュあり</i><b id="kv-n0">0</b></div>' +
        '<div class="field"><i>K,V · キャッシュなし</i><b id="kv-n1">0</b></div>' +
        '<div class="field"><i>q·k · キャッシュあり</i><b id="kv-n2">0</b></div>' +
        '<div class="field"><i>q·k · キャッシュなし</i><b id="kv-n3">0</b></div>', { w: 190, cls: 'card amber hidden' }) +
      I('kv-mem', 30, 276, '代償はメモリです：2 × 32 層 × 4096 × 2 バイト = <b>' + KV_MB.toFixed(1) + ' MB / トークン</b>（7B モデル）なので、4,096 トークンでは ≈ <b>' +
        KV_GB.toFixed(0) + ' GB</b> です。', { w: 740, cls: 'ia-note ia-center purple hidden' }) +
      kvBar('kv-b0', 316, 'KV キャッシュあり', 'green') +
      kvBar('kv-b1', 352, 'without cache', 'red') +
      moral('kv-moral', 398, 'K と V を一度だけキャッシュし、新しいトークンは自分の分だけを計算する'),
    steps: [
      { line: [7, 8], say: 'プロンプトは <b>“The cat sat”</b> です。モデルは次のトークンを 1 つずつ書いていきます。', run: function (a) {
        a.show('kv-sl kv-c kv-kl kv-vl kv-cl kv-cnt');
        kvTokens(a, KV_P);
      }, wait: 2400 },
      { line: [9, 10, 11], say: '<b>プレフィル</b>：プロンプトの 3 トークンすべてを 1 回のパスで処理し、K と V を計算してキャッシュに保存します。出力は “on” です。', run: function (a) {
        a.show('kv-pj');
        kvProj(a, 'The cat sat', 'q1–q3', 'k1–k3', 'v1–v3');
        a.later(400, function () { kvCache(a, KV_P); kvCount(a, 0); });
        a.later(1000, function () { kvTokens(a, KV_P + 1); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18], say: '次のステップでは、<b>新しいトークン</b> “on” だけが層を通ります。その k4 と v4 がキャッシュに<b>追加</b>されます。', run: function (a) {
        kvTokens(a, KV_P + 1); kvCache(a, KV_P);
        kvProj(a, '“on”', 'q4', 'k4', 'v4');
        a.send('kv-t3', 'kv-pj', 'on');
        a.later(500, function () { kvCache(a, KV_P + 1); kvCount(a, 1, 'kv'); });
      }, wait: 2600 },
      { line: [2, 3, 4, 5, 19, 20], say: 'そのクエリ q4 は<b>キャッシュされた 4 つのキーすべて</b>と照合されます。古い K と V は再計算せずに再利用します。出力は “the” です。', run: function (a) {
        kvAttend(a, KV_P + 1);
        a.later(800, function () { kvTokens(a, KV_P + 2); kvCount(a, 1, 's'); });
      }, wait: 2800 },
      { line: [15, 16, 17, 18, 19, 20], say: '“the” が入力されます：新しい K,V 行 1 つ、スコア 5 個。出力は “mat” です。', run: function (a) {
        kvDecode(a, 2);
      }, wait: 2800 },
      { line: [15, 16, 17, 18, 19, 20], say: '“mat” が入力されます：新しい K,V 行 1 つ、スコア 6 個。出力は “.” で、キャッシュには <b>6 行</b>がたまりました。', run: function (a) {
        kvDecode(a, 3);
      }, wait: 2800 },
      { line: [23, 24], say: 'キャッシュがないと、毎ステップでプレフィックス全体を再実行します。キャッシュなし vs ありで、K,V 行は <b>' + KV_END.kvN + '</b> vs <b>' + KV_END.kvC +
        '</b>、スコアは <b>' + KV_END.sN + '</b> vs <b>' + KV_END.sC + '</b>.', run: function (a) {
        a.rm(kvK, 'ia-hit'); a.rm(kvTok, 'glow');
        a.show('kv-b0 kv-b1');
        a.css('kv-b0b', 'width', pct(KV_END.kvC / KV_END.kvN)); a.set('kv-b0v', KV_END.kvC + ' K,V 行 · ' + KV_END.sC + ' スコア');
        a.css('kv-b1b', 'width', '100%'); a.set('kv-b1v', KV_END.kvN + ' K,V 行 · ' + KV_END.sN + ' スコア');
      }, wait: 3200 },
      { line: 25, say: 'トレードオフ：キャッシュは<b>メモリ</b>を消費し、その量はすべての層でトークンごとに増えていきます。', run: function (a) {
        a.show('kv-mem');
      }, wait: 3000 },
      { line: [17, 18], say: '一度計算すれば、あとは再利用するだけ。だから生成は速いままです。', run: function (a) {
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
  var CW_POS = ['1 番目', '2 番目', '中間', '4 番目', '最後'];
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
    level: 'mid', id: 'context-window', title: 'コンテキストウィンドウとチャンク分割', pillar: '文脈', file: 'context.py',
    tag: 'モデルが見られるトークン数は決まっています。長いテキストは<b>切り詰める</b>か、収まるサイズの<b>重なり合うチャンク</b>に分割する必要があります。',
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
      I('cw-dl', 30, 20, '文書 · <b>' + CW_N + ' トークン</b>', { cls: 'label hidden' }) +
      I('cw-bud', 200, 20, 'コンテキストウィンドウ = <b>' + CW_W + ' トークン</b>', { cls: 'label hidden' }) +
      CW_T.map(function (t, i) { return I('cw-t' + i, CW_X(i), 80, t, { w: 34, h: 34, cls: 'ia-tk blue hidden' }); }).join('') +
      I('cw-win', CW_X(0) - 4, 72, '<span class="ia-wl">ウィンドウ · ' + CW_W + '</span>', { w: CW_W * 37 + 5, h: 50, cls: 'ia-win amber hidden' }) +
      I('cw-st', 30, 136, '–', { w: 740, cls: 'label ia-center hidden' }) +
      I('cw-q', 30, 170, '<b id="cw-qt">Q：鍵はどこ？</b>', { cls: 'chip blue hidden' }) +
      I('cw-ans', 300, 170, '<span id="cw-at">–</span>', { cls: 'chip red hidden' }) +
      I('cw-m', 500, 166, '<span class="ia-bl">prompt</span><span class="ia-bar ia-split"><i id="cw-mq"></i><i id="cw-mc"></i></span>' +
        '<b class="ia-bv" id="cw-mv">–</b>', { w: 270, h: 34, cls: 'ia-prow green hidden' }) +
      CW_STARTS.map(function (s, k) {
        return I('cw-c' + k, CW_X(s), 226 + k * 46, '<b>c' + k + '</b> ' + cwJoin(s, s + CW_SIZE),
          { w: CW_SIZE * 37 - 3, h: 34, cls: 'ia-chunk purple hidden' });
      }).join('') +
      I('cw-lim', 30, 214, '<div class="hd">長いプロンプト内の事実の位置と回答の正確さ（イメージ）</div>' +
        '<div class="ia-chart">' + CW_ACC.map(function (v, k) {
          return '<div class="ia-col"><b id="cw-av' + k + '">' + Math.round(v * 100) + '%</b><span class="ia-cbar"><i id="cw-a' + k + '"></i></span>' +
            '<small>' + CW_POS[k] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="field"><i>reorder ranked docs ' + CW_RANKED.join(', ') + '</i><b id="cw-ro">–</b></div>', { w: 740, cls: 'card amber hidden' }) +
      moral('cw-moral', 398, 'モデルにとって存在するのは、ウィンドウに収まるものだけ'),
    steps: [
      { line: [0, 1], say: '文書は <b>' + CW_N + ' トークン</b>ありますが、この簡易モデルが一度に見られるのは <b>' + CW_W + '</b> トークンだけです。', run: function (a) {
        a.show('cw-dl cw-bud');
        a.show(cwTok);
      }, wait: 2400 },
      { line: [3, 4], say: '<b>切り詰め</b>：先頭の ' + CW_W + ' トークンを残します。末尾の ' + (CW_N - CW_W) + ' トークンは外れますが、鍵についての答えはそこにありました。', run: function (a) {
        cwWin(a, 0);
        a.show('cw-st cw-q cw-ans');
        a.set('cw-st', '残したトークン 0–' + (CW_W - 1) + ' · 除外 ' + (CW_N - CW_W) + ': “' + cwJoin(CW_W, CW_N) + '”');
        a.text('cw-qt', 'Q：鍵はどこ？');
        a.later(500, function () { tone(a, 'cw-ans', 'red'); a.set('cw-at', '✗ その部分は切り捨てられた'); });
      }, wait: 3000 },
      { line: [6, 7], say: '<b>スライディングウィンドウ</b>（チャットが古いターンを捨てる方法）：<b>最新の</b> ' + CW_W + 'トークンを残します。今度は先頭が外れます。', run: function (a) {
        cwWin(a, CW_N - CW_W);
        a.show('cw-st cw-q cw-ans');
        a.set('cw-st', '保持したトークン ' + (CW_N - CW_W) + '–' + (CW_N - 1) + ' · 除外 ' + (CW_N - CW_W) + ': “' + cwJoin(0, CW_N - CW_W) + '”');
        a.text('cw-qt', 'Q：ドアの暗証番号は？');
        a.later(500, function () { tone(a, 'cw-ans', 'red'); a.set('cw-at', '✗ 暗証番号が外れた'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 15], say: '<b>チャンク分割</b>：サイズ ' + CW_SIZE + ' のピースに分割し、オーバーラップを ' + CW_OV + 'とします。ステップ = ' + CW_STEP +
        'なので、チャンクの開始位置は <b>' + CW_STARTS.join(', ') + '</b>.', run: function (a) {
        a.hide('cw-win cw-q cw-ans');
        a.rm(cwTok, 'ia-cut');
        a.set('cw-st', CW_STARTS.length + ' 個のチャンク（各 ' + CW_SIZE + ' トークン）。どれもウィンドウに収まるサイズ');
        CW_STARTS.forEach(function (s, k) { a.later(300 * k, function () { a.show('cw-c' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: 'トークン <b>' + CW_OVL.join(', ') + '</b> は 2 つのチャンクに含まれます。オーバーラップのおかげで、どの文も少なくとも 1 つのチャンクに丸ごと入ります。', run: function (a) {
        a.show(cwCh);
        tone(a, CW_OVL.map(function (t) { return 'cw-t' + t; }), 'amber');
        a.set('cw-st', 'オーバーラップ：トークン ' + CW_OVL.join(', ') + ' が 2 回現れるので、境界のテキストが分断されない');
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: '「鍵はどこ？」と質問します：<b>c' + CW_HIT + '</b> だけを取得します。プロンプト = ' + CW_Q + ' + ' + CW_SIZE + ' = <b>' +
        (CW_Q + CW_SIZE) + '</b> トークンで、ウィンドウに収まります。', run: function (a) {
        a.show(cwCh);
        tone(a, cwTok, 'blue');
        a.rm(cwCh, 'glow dim');
        cwCh.forEach(function (id, k) { if (k === CW_HIT) { tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
        a.text('cw-qt', 'Q：鍵はどこ？');
        a.show('cw-q cw-m'); a.hide('cw-ans');
        a.set('cw-st', '取得したチャンク c' + CW_HIT + ': “' + cwJoin(CW_STARTS[CW_HIT], CW_STARTS[CW_HIT] + CW_SIZE) + '”');
        a.later(500, function () {
          a.css('cw-mq', 'width', pct(CW_Q / CW_W)); a.css('cw-mc', 'width', pct(CW_SIZE / CW_W));
          a.set('cw-mv', (CW_Q + CW_SIZE) + ' / ' + CW_W);
        });
      }, wait: 3200 },
      { line: [21, 22, 23], say: '巨大なウィンドウでも、モデルが最もよく思い出せるのは<b>先頭</b>と<b>末尾</b>の事実です。いわゆる「<b>lost in the middle</b>（中間で見失う）」現象です。', run: function (a) {
        a.hide(cwCh.concat(['cw-q', 'cw-m', 'cw-st']));
        a.show('cw-lim');
        a.later(300, function () { CW_ACC.forEach(function (v, k) { a.css('cw-a' + k, 'height', pct(v)); }); });
      }, wait: 3200 },
      { line: [24, 25], say: '対策：リランクしてから、最も良い文書を<b>両端</b>に置きます： ' + CW_RANKED.join(', ') + ' → <b>' + CW_REORD.join(', ') + '</b>.', run: function (a) {
        a.show('cw-lim');
        CW_ACC.forEach(function (v, k) { a.css('cw-a' + k, 'height', pct(v)); });
        a.set('cw-ro', CW_REORD.join(', '));
      }, wait: 3000 },
      { line: [17, 18, 19], say: '何でも大量に渡すのではなく、適切なテキストを少しだけモデルに渡しましょう。', run: function (a) {
        a.show('cw-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embeddings-search': {
      facts: [
        ['コサイン類似度', '<code>cos(a, b) = a·b / (|a| |b|)</code>。−1（逆向き）から 0（無関係）を経て 1（同じ向き）まで'],
        ['一般的なサイズ', '文埋め込みモデルは、1 テキストあたり 384 – 3,072 個の数値を出力'],
        ['正規化ベクトル', 'すべてのベクトルの長さが 1 なら、コサイン = 内積なので、検索は行列積 1 回で済む'],
        ['ANN インデックス', 'HNSW、IVF、直積量子化は、わずかな再現率と引き換えに、数百万ベクトルをミリ秒単位で検索できる']
      ],
      pitfalls: [
        '文書とは<b>別のモデル</b>（またはバージョン）でクエリを埋め込むこと。ベクトルが別々の空間に存在してしまいます。',
        'チャンクが大きすぎると複数のトピックが 1 つのベクトルに混ざり、小さすぎると文脈が失われます。',
        '類似度が高いことは、正しい答えであることと同じではありません。近い一致でも古かったり誤っていたりするため、名前・コード・数値にはキーワード検索やハイブリッド検索が役立つことがよくあります。'
      ],
      uses: [
        '検索拡張生成（RAG）：LLM が答える前に、最も関連性の高いチャンクを取得する。',
        'セマンティック検索、重複検出、「類似アイテム」のレコメンド。',
        'サポートチケット、レビュー、文書を意味に基づいてクラスタリング・分類する。'
      ],
      interview: [
        { q: 'ユークリッド距離ではなくコサイン類似度を使うのはなぜですか？', a: 'コサインは向きだけを比較するため、ベクトルの長さ（テキストの長さや単語の頻度に関係することが多い）に結果が左右されません。長さ 1 のベクトルなら、どちらも同じ順位になります。' },
        { q: 'ANN インデックスとは何で、なぜ必要なのですか？', a: '厳密な検索ではクエリをすべてのベクトルと比較するため、数百万件になると遅くなります。HNSW などの近似最近傍（ANN）インデックスはデータのごく一部だけを調べ、ほぼ最良の一致をはるかに高速に返します。' },
        { q: '検索の品質が低い場合、どのように改善しますか？', a: 'チャンクサイズとオーバーラップを調整し、より良い、またはドメインに合わせて調整した埋め込みモデルを使い、キーワード検索を組み合わせたハイブリッド検索を加え、上位の結果をクロスエンコーダーでリランクし、ラベル付きのクエリセットで評価します。' }
      ]
    },

    'kv-cache': {
      facts: [
        ['キャッシュされるもの', '過去のすべてのトークンのキーとバリューのベクトル（すべての層、すべてのアテンションヘッド）'],
        ['新しいトークン 1 つあたりの計算量', 'キャッシュなし：プレフィックス全体を再実行。キャッシュあり：新しい K,V 行 1 つと <code>n</code> 個のアテンションスコア'],
        ['トークン 1 つあたりのメモリ', '<code>2 × layers × d_model × bytes</code>。例：7B モデルなら 2 × 32 × 4096 × 2 B = 0.5 MB'],
        ['プレフィルとデコード', 'プレフィルはプロンプト全体を 1 回の並列パスで処理。デコードはパスごとに 1 トークンを追加し、メモリ帯域幅に制限される']
      ],
      pitfalls: [
        'キャッシュがバッチサイズ × シーケンス長に比例して増えることを忘れる。長いコンテキストでは GPU メモリが不足することがあります。',
        'RoPE や学習済み位置埋め込みとキャッシュを併用するときに、新しいトークンに誤った位置（たとえば位置 0）を与えてしまう。',
        'プロンプトが変わった後にキャッシュを再利用する。キャッシュ済みの位置より前を少しでも編集すると、それ以降はすべて無効になります。'
      ],
      uses: [
        'すべての LLM サービング基盤（vLLM、TGI、llama.cpp）が生成に KV キャッシュを使っている。',
        'プロンプトキャッシュ：長いシステムプロンプトなどの共通の接頭部分のキャッシュを、多くのリクエストで再利用する。',
        'マルチクエリアテンションとグループ化クエリアテンション（MQA、GQA）は、ヘッド間で K,V を共有してキャッシュを小さくする。'
      ],
      interview: [
        { q: 'K と V はキャッシュできるのに、Q はキャッシュしないのはなぜですか？', a: '因果的アテンションでは、過去のトークンのキーとバリューは一度計算すれば変わりません。クエリは今生成しているトークンにしか必要ないため、古いクエリが再び使われることはありません。' },
        { q: 'KV キャッシュは n トークンを生成するコストをどう変えますか？', a: 'K,V の計算は約 n²/2 行から n 行に減ります。ただし各ステップでは新しいクエリをキャッシュ済みのすべてのキーと照合するため、ステップごとのアテンションはコンテキスト長に対して線形のままです。' },
        { q: 'PagedAttention とは何ですか？', a: 'KV キャッシュを仮想メモリのページのような固定サイズのブロックに格納する vLLM の技術です。パディングでメモリを無駄にせず、多くのリクエストがキャッシュを効率よく共有・詰め込みできます。' }
      ]
    },

    'context-window': {
      facts: [
        ['コンテキストウィンドウ', 'モデルが 1 回の呼び出しで処理できるトークン（プロンプト + 出力）の最大数'],
        ['重なる時間', 'チャンクは通常 10–20% 重ねて、境界のテキストが少なくとも 1 つのチャンクに丸ごと入るようにする'],
        ['チャンクの開始位置', '<code>range(0, n − overlap, size − overlap)</code>。この例では 20 トークンに対して 0, 6, 12'],
        ['Lost in the middle（中間の情報の見落とし）', 'Liu et al.（2023）によると、関連する事実が長いプロンプトの先頭か末尾にあるときに正確さが最も高い']
      ],
      pitfalls: [
        'モデルの回答のための余地を残し忘れる。出力トークンも同じウィンドウを消費します。',
        '表、コードブロック、文の途中で、固定のトークン数で分割してしまう。可能なら見出しや段落で分割してください。',
        'ウィンドウが大きいほど回答が良くなると思い込む。何でも詰め込むと、ノイズ、コスト、レイテンシが増えます。'
      ],
      uses: [
        'RAG パイプライン：文書をチャンクに分け、チャンクを埋め込み、関連するものだけを取得する。',
        'チャットアプリ：最新のターンをスライディングウィンドウで保持し、古いターンは要約する。',
        'map-reduce による長いレポートの要約：各チャンクを要約し、さらにその要約を要約する。'
      ],
      interview: [
        { q: 'チャンクを重ねるのはなぜですか？', a: '重なりがないと、チャンクの境界をまたぐ文や考えが分断され、どちらのチャンクにも完全な形で含まれません。オーバーラップで数トークンを繰り返すことで、各内容が少なくとも 1 つのチャンクに完全に収まります。' },
        { q: '「lost in the middle」効果とは何で、どのように対処しますか？', a: 'モデルは長いコンテキストの中間にある情報より、先頭と末尾にある情報をより確実に利用します。プロンプトを短く保ち、リランクして、最も関連性の高い文書を先頭か末尾に置きます。' },
        { q: '切り詰めとスライディングウィンドウは、それぞれどんなときに使いますか？', a: '末尾を切り詰める方法は、要旨のように重要な事実が最初に来る文書に向いています。最新のトークンを残すスライディングウィンドウは、直近のターンが最も重要なチャットに向いており、古いターンの要約と組み合わせることがよくあります。' }
      ]
    }
  });

  /* ======================= Practice ======================= */
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'embeddings-search': {
      quiz: [
        { q: '2 つのベクトルがちょうど逆の方向を向いています。コサイン類似度はいくつですか？', o: ['1', '0', '−1', '長さによって変わる'], a: 2,
          why: '逆向きのベクトルは cos(180°) = −1 になります。コサインは長さを無視するので、長さは関係ありません。' },
        { q: 'クエリとドキュメントを<b>同じ</b>モデルで埋め込む必要があるのはなぜですか？', o: ['モデルが違うと意味が異なるベクトル空間に配置されるため、スコアが無意味になる', 'ベクトルが短くなるから', '長いドキュメントにだけ必要だから', 'ANN インデックスにモデル名が必要だから'], a: 0,
          why: '各モデルはそれぞれ独自の空間を学習します。2 つのモデルのベクトルを比べるのは、2 枚の異なる地図の座標を比べるようなものです。' },
        { q: 'すべてのベクトルが長さ 1 に正規化されています。コサイン類似度は何になりますか？', o: ['ユークリッド距離', 'ベクトルの和', '角度（度）', '単なる内積'], a: 3,
          why: '|a| = |b| = 1 なら分母は 1 なので、cos(a, b) = a·b となります。だからインデックスは最初に一度だけ正規化しておくのです。' },
        { q: 'レッスンでは、パスワードに関する質問に対して「Forgot your login? Use the reset link」のスコアが 0.97 でした。なぜですか？', o: ['「password」という単語を含んでいるから', 'その埋め込みがクエリとほぼ同じ方向を向いているから', '最も長いチャンクだから', '最初に保存されたから'], a: 1,
          why: '埋め込みは単語そのものではなく意味を捉えるため、ログインのリセットに関するチャンクは、パスワード変更の質問の近くに配置されます。' }
      ],
      tryit: {
        task: '<code>q</code> とのコサイン類似度が最も高い、保存済みベクトル <code>k</code> 個のインデックスを返す <code>top_k(q, vecs, k)</code> を書いてください。レッスンのサンプルベクトルで試すと、<code>[0, 2]</code> が返るはずです。',
        hint: '<code>vecs</code> を行ごとに正規化し、<code>q</code> も正規化します。すると 1 回の行列とベクトルの積ですべてのコサインスコアが得られます。<code>np.argsort(-scores)[:k]</code> で上位を選びます。',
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
        { q: 'KV キャッシュには何が保存されますか？', o: ['過去のすべてのトークンのクエリ', '最終的な出力確率', '過去のすべてのトークンのキーとバリュー（層ごと）', 'モデルの重み Wk と Wv'], a: 2,
          why: '因果的アテンションでは過去のキーとバリューは変わらないので、保存して再利用します。クエリは現在のトークンの分しか必要ありません。' },
        { q: 'キャッシュがある場合、各デコードステップで新しく計算する K,V の行は（層ごとに）いくつですか？', o: ['1 行。新しいトークンの分だけ', '系列のトークンごとに 1 行', '0 行', 'プロンプトのトークンごとに 2 行'], a: 0,
          why: '射影するのは新しく追加されたトークンだけで、その k と v がキャッシュに追加されます。' },
        { q: '7B モデルではトークンあたり約 0.5 MB のキャッシュが必要です。4,096 トークンのコンテキストではおよそどれくらいですか？', o: ['2 MB', '20 MB', '200 MB', '2 GB'], a: 3,
          why: '0.5 MB × 4,096 = 2,048 MB ≈ 2 GB。しかも 1 系列だけでこの量です。長いコンテキストや大きなバッチがメモリ律速になるのはこのためです。' },
        { q: 'プロンプトが 3 トークンで、デコードステップを 3 回実行します。キャッシュ<b>なし</b>では K,V の行をいくつ計算しますか？', o: ['6', '18', '9', '12'], a: 1,
          why: '各パスで系列全体を再計算するので 3 + 4 + 5 + 6 = 18 です。キャッシュがあれば 3 + 1 + 1 + 1 = 6 です。' }
      ],
      tryit: {
        task: 'プリフィルのパス 1 回と <code>steps</code> 回のデコードパスについて、キャッシュありとなしで計算される K,V の行数を返す <code>work(prompt_len, steps)</code> を書いてください。<code>work(3, 3)</code> が <code>(6, 18)</code> になることを確認し、次に <code>work(1000, 500)</code> を試してください。',
        hint: 'パス <code>j</code>（0 = プリフィル）は <code>prompt_len + j</code> 個のトークンを扱います。キャッシュなしではそのすべてを計算し、キャッシュありではプリフィルだけが多くの行を計算して、以降のパスはそれぞれ 1 行だけ計算します。',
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
        { q: 'モデルのウィンドウは 12 トークンです。20 トークンのドキュメントを <code>toks[:12]</code> で切り詰めると、どうなりますか？', o: ['最初の 8 トークンが失われる', 'モデルが 20 トークンすべてをゆっくり読む', '最後の 8 トークンが失われる', 'ドキュメントがチャンクに分割される'], a: 2,
          why: '<code>toks[:12]</code> はトークン 0〜11 を残すので、トークン 12〜19 はモデルに届きません。' },
        { q: 'チャンクサイズ 8、オーバーラップ 2 の場合、20 トークンのテキストのチャンクはどこから始まりますか？', o: ['0, 8, 16', '0, 6, 12', '0, 2, 4, 6', '0, 10'], a: 1,
          why: 'ステップ = サイズ − オーバーラップ = 6 で、開始位置は <code>range(0, 20 − 2, 6)</code> = 0, 6, 12 です。' },
        { q: 'チャンクを重ねるのはなぜですか？', o: ['境界をまたぐテキストが、少なくとも 1 つのチャンクでは完全な形で含まれるように', 'インデックスを小さくするため', '埋め込みには偶数個のトークンが必要だから', '重複したトークンを隠すため'], a: 0,
          why: 'オーバーラップがないと、境界で分割された文はどちらのチャンクでも不完全になり、正しく検索されない可能性があります。' },
        { q: '「lost in the middle」は何を表していますか？', o: ['切り詰めで削除されたトークン', '長い単語に関するトークナイザーのバグ', 'オーバーラップのないチャンク', 'モデルが、長いプロンプトの中ほどにある事実を、両端にある事実よりもうまく使えないこと'], a: 3,
          why: '関連する事実がコンテキストの先頭か末尾の近くにあるときに精度が最も高くなるので、最も重要な情報はそこに置きます。' }
      ],
      tryit: {
        task: 'オーバーラップのあるチャンクを返す <code>chunk(toks, size, overlap)</code> を書いてください。次に、<code>q_len</code> トークンの質問と合わせてウィンドウに収まるチャンクを返す <code>fit(chunks, q_len, window)</code> を書いてください。20 トークン、サイズ 8、オーバーラップ 2、4 トークンの質問、12 トークンのウィンドウで試してください。',
        hint: 'チャンクの開始位置は <code>range(0, len(toks) - overlap, size - overlap)</code> です。<code>len(c) + q_len &lt;= window</code> のとき、チャンクは収まります。',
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
