/* RAG & Knowledge Systems track — intermediate lessons: hybrid search, reranking, query rewriting, grounded answers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (numeric data only, never display text),
 * with a throw if they drift. Every step sets its end state explicitly so fast-forward (a.instant)
 * lands on the same picture as live playback.
 * CSS: intermediate.css (every class and element id prefixed rg2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var near = function (v, want, tol) { return Math.abs(v - want) < (tol || 0.0005); };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire rg2-w ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'rg2-box ' + (t || 'gray') + ' hidden' }); };
  var note = function (id, x, y, w, html, t, extra) { return I(id, x, y, html, { w: w, cls: 'rg2-note ' + (t || 'gray') + ' ' + (extra || '') + ' hidden' }); };
  /* a ranked row: rank · doc id · title · bar · score (+ optional mark); inner ids are id + r/d/t/b/s/m */
  var row = function (id, x, y, w, t) {
    return I(id, x, y,
      '<b class="rg2-rk" id="' + id + 'r">–</b><b class="rg2-id" id="' + id + 'd">–</b><span class="rg2-t" id="' + id + 't">–</span>' +
      '<span class="rg2-bar"><i id="' + id + 'b"></i></span><b class="rg2-sc" id="' + id + 's">–</b><b class="rg2-mk" id="' + id + 'm"></b>',
      { w: w, h: 30, cls: 'rg2-row ' + (t || 'gray') + ' hidden' });
  };
  var fill = function (a, id, rank, did, title, frac, score, mark) {
    a.text(id + 'r', '#' + rank); a.text(id + 'd', did); a.text(id + 't', title);
    a.css(id + 'b', 'width', pct(frac)); a.text(id + 's', score); a.text(id + 'm', mark || '');
  };

  var S = [];

  /* ======================= 1. Hybrid search: BM25 + vectors + RRF ======================= */
  /* Six help articles. For BM25 we keep only numbers: doc length and the count of each query term,
   * in the order HS_TERMS = e42, sync, error (display only). Toy 3-D embeddings: [sync-trouble, error-code, account]. */
  var HS_TERMS = ['e42', 'sync', 'error'];
  var HS = [
    { d: 'D1', t: 'Error E42: sync token expired', s: 'E42 token expired', len: 8, tf: [1, 1, 1], v: [0.45, 0.85, 0.10] },
    { d: 'D2', t: 'Sync fails after a password change', s: 'Sync fails', len: 5, tf: [0, 1, 0], v: [0.85, 0.25, 0.45] },
    { d: 'D3', t: 'Reset your password', s: 'Reset password', len: 3, tf: [0, 0, 0], v: [0.10, 0.10, 0.95] },
    { d: 'D4', t: 'Error codes list: E10 to E99', s: 'Error codes', len: 6, tf: [0, 0, 1], v: [0.15, 0.95, 0.05] },
    { d: 'D5', t: 'Notes stop syncing between devices', s: 'Notes stop syncing', len: 5, tf: [0, 0, 0], v: [0.95, 0.20, 0.10] },
    { d: 'D6', t: 'Offline mode and sync settings', s: 'Offline settings', len: 7, tf: [0, 1, 0], v: [0.30, 0.05, 0.80] }
  ];
  var HS_QV = [0.90, 0.35, 0.10], HS_K1 = 1.2, HS_B = 0.75, HS_RRF = 60, HS_TOP = 4;
  var HS_N = HS.length, HS_AVG = HS.reduce(function (s, x) { return s + x.len; }, 0) / HS_N;
  var HS_DF = HS_TERMS.map(function (_, t) { return HS.filter(function (x) { return x.tf[t] > 0; }).length; });
  var HS_IDF = HS_DF.map(function (n) { return Math.log((HS_N - n + 0.5) / (n + 0.5) + 1); });
  var hsBm25 = function (x) {
    return HS_TERMS.reduce(function (s, _, t) {
      var tf = x.tf[t], norm = tf + HS_K1 * (1 - HS_B + HS_B * x.len / HS_AVG);
      return s + HS_IDF[t] * tf * (HS_K1 + 1) / norm;
    }, 0);
  };
  var hsCos = function (a, b) {
    var d = 0, na = 0, nb = 0;
    for (var k = 0; k < a.length; k++) { d += a[k] * b[k]; na += a[k] * a[k]; nb += b[k] * b[k]; }
    return d / Math.sqrt(na * nb);
  };
  var HS_KWS = HS.map(hsBm25), HS_VS = HS.map(function (x) { return hsCos(HS_QV, x.v); });
  var hsTop = function (sc) {
    return range(HS_N).filter(function (i) { return sc[i] > 0; }).sort(function (i, j) { return sc[j] - sc[i]; }).slice(0, HS_TOP);
  };
  var HS_KW = hsTop(HS_KWS), HS_VEC = hsTop(HS_VS);
  var HS_F = range(HS_N).map(function () { return 0; });
  [HS_KW, HS_VEC].forEach(function (rk) { rk.forEach(function (i, r) { HS_F[i] += 1 / (HS_RRF + r + 1); }); });
  var HS_FU = range(HS_N).filter(function (i) { return HS_F[i] > 0; }).sort(function (i, j) { return HS_F[j] - HS_F[i]; }).slice(0, HS_TOP);
  var hsRank = function (list, i) { return list.indexOf(i) + 1; };
  if (HS_KW.join() !== '0,3,1,5' || HS_VEC.join() !== '4,1,0,3' || HS_FU.join() !== '0,1,3,4' ||
    !near(HS_KWS[0], 2.793, 0.001) || !near(HS_VS[4], 0.987, 0.001) || !near(HS_IDF[0], 1.540, 0.001) ||
    HS_F[0].toFixed(4) !== '0.0323' || HS_F[4].toFixed(4) !== '0.0164' || HS_KWS[4] !== 0) throw new Error('hybrid-search: data');
  var HS_MAXKW = HS_KWS[HS_KW[0]], HS_MAXF = HS_F[HS_FU[0]];
  var HS_COLX = [20, 278, 536], HS_COLW = 244;
  var HS_RY = function (r) { return 124 + 36 * r; };
  var hsKw = ids('rg2-hs-k', HS_TOP), hsVec = ids('rg2-hs-v', HS_TOP), hsFu = ids('rg2-hs-f', HS_TOP), hsDocs = ids('rg2-hs-d', HS_N);
  var hsRrf = function (i) {
    var parts = [HS_KW, HS_VEC].map(function (l) { return hsRank(l, i); }).filter(function (r) { return r > 0; });
    return '<b>' + HS[i].d + '</b>: ' + parts.map(function (r) { return '1/(' + HS_RRF + '+' + r + ')'; }).join(' + ') +
      ' = <b>' + HS_F[i].toFixed(4) + '</b>';
  };
  var hsFillKw = function (a) {
    HS_KW.forEach(function (i, r) { fill(a, 'rg2-hs-k' + r, r + 1, HS[i].d, HS[i].s, HS_KWS[i] / HS_MAXKW, HS_KWS[i].toFixed(2)); });
  };
  var hsFillVec = function (a) {
    HS_VEC.forEach(function (i, r) { fill(a, 'rg2-hs-v' + r, r + 1, HS[i].d, HS[i].s, HS_VS[i], HS_VS[i].toFixed(2)); });
  };
  var hsFillFu = function (a) {
    HS_FU.forEach(function (i, r) { fill(a, 'rg2-hs-f' + r, r + 1, HS[i].d, HS[i].s, HS_F[i] / HS_MAXF, HS_F[i].toFixed(4)); });
  };
  /* highlight one doc everywhere it appears (or clear with i = -1) */
  var hsMark = function (a, i, t) {
    [['rg2-hs-k', HS_KW], ['rg2-hs-v', HS_VEC], ['rg2-hs-f', HS_FU]].forEach(function (p) {
      p[1].forEach(function (j, r) { a.rm(p[0] + r, 'glow'); if (j === i) a.add(p[0] + r, 'glow'); });
    });
    hsDocs.forEach(function (id, j) { a.rm(id, 'glow'); tone(a, id, 'gray'); if (j === i) { a.add(id, 'glow'); tone(a, id, t || 'amber'); } });
  };

  S.push({
    level: 'mid', id: 'hybrid-search', title: 'ハイブリッド検索：キーワード + ベクトル', pillar: '検索（リトリーバル）', file: 'hybrid.py',
    tag: '<b>キーワード</b>検索（BM25）は完全一致の語やコードに強く、<b>ベクトル</b>検索は意味を捉えます。両方を実行し、<b>RRF</b> で順位を融合します。',
    code: [
      'import math',
      'def bm25(q, doc, docs, k1=1.2, b=0.75):',
      '    N = len(docs)',
      '    avg = sum(map(len, docs)) / N',
      '    score = 0.0',
      '    for t in q:',
      '        n = sum(t in d for d in docs)',
      '        idf = math.log(1 + (N-n+.5)/(n+.5))',
      '        tf = doc.count(t)',
      '        L = len(doc) / avg   # length ratio',
      '        norm = tf + k1 * (1 - b + b * L)',
      '        score += idf * tf * (k1+1) / norm',
      '    return score',
      '',
      'def rrf(rankings, k=60):',
      '    fused = {}',
      '    for ranking in rankings:',
      '        for r, d in enumerate(ranking, 1):',
      '            fused.setdefault(d, 0)',
      '            fused[d] += 1 / (k + r)',
      '    return sorted(fused, key=fused.get,',
      '                  reverse=True)',
      'q = ["e42", "sync", "error"]',
      'kw = top4(lambda d: bm25(q, TOK[d], ALL))',
      'vec = top4(lambda d: cos(embed(q), VEC[d]))',
      'hits = rrf([kw, vec])[:4]'
    ].join('\n'),
    html: svg('') +
      I('rg2-hs-q', 20, 8, 'クエリ: <b>e42 sync error</b>', { cls: 'chip amber hidden' }) +
      I('rg2-hs-idf', 250, 14, 'idf · ' + HS_TERMS.map(function (w, t) {
        return '<b>' + w + '</b> ' + HS_IDF[t].toFixed(2) + ' <i>(' + HS_DF[t] + ' doc' + (HS_DF[t] > 1 ? 's' : '') + ')</i>';
      }).join(' · '), { cls: 'label rg2-idf hidden' }) +
      HS.map(function (x, i) {
        return I('rg2-hs-d' + i, 20 + 128 * i, 46, '<b>' + x.d + '</b> ' + x.t, { w: 122, h: 46, cls: 'rg2-doc gray hidden' });
      }).join('') +
      I('rg2-hs-h0', HS_COLX[0], 102, 'キーワード · <b>BM25</b>', { cls: 'label hidden' }) +
      I('rg2-hs-h1', HS_COLX[1], 102, 'ベクトル · <b>コサイン</b>', { cls: 'label hidden' }) +
      I('rg2-hs-h2', HS_COLX[2], 102, 'ハイブリッド · <b>RRF</b>', { cls: 'label hidden' }) +
      range(HS_TOP).map(function (r) {
        return row('rg2-hs-k' + r, HS_COLX[0], HS_RY(r), HS_COLW, 'blue rg2-nobar') + row('rg2-hs-v' + r, HS_COLX[1], HS_RY(r), HS_COLW, 'purple rg2-nobar') +
          row('rg2-hs-f' + r, HS_COLX[2], HS_RY(r), HS_COLW, 'green rg2-nobar');
      }).join('') +
      note('rg2-hs-n0', HS_COLX[0], 272, HS_COLW, '<b>✗</b> 見逃し: ' + HS[4].d + '（「syncing」表記のため）', 'red') +
      note('rg2-hs-n1', HS_COLX[1], 272, HS_COLW, '<b>✗</b> コードが完全一致する ' + HS[0].d + ' でも #' + hsRank(HS_VEC, 0), 'red') +
      note('rg2-hs-n2', HS_COLX[2], 272, HS_COLW, '<b>✓</b> 両方の根拠を活用', 'green') +
      note('rg2-hs-fm', 20, 314, 760, '<span class="rg2-eq">RRF スコア = Σ 1 / (' + HS_RRF + ' + 順位)</span> <span id="rg2-hs-fx">–</span>', 'purple') +
      note('rg2-hs-sc', 20, 354, 760, '調整は不要: ここでの BM25 スコアは 0–' + HS_MAXKW.toFixed(2) +
        '、コサインは 0–1。RRF は各文書の<b>順位</b>だけを使います。', 'blue') +
      moral('rg2-hs-moral', '完全一致はキーワード、意味はベクトルで。順位を融合する'),
    steps: [
      { line: [22], say: 'NoteCo のヘルプボットに、クエリ <b>e42 sync error</b> が届きます。ヘルプセンターには短い記事が ' + HS_N + ' 件あります。', run: function (a) {
        a.show('rg2-hs-q'); a.show(hsDocs); hsMark(a, -1);
      }, wait: 2600 },
      { line: [6, 7, 8], say: '<b>BM25</b> は古典的なキーワード検索です。出現する文書が少ない語（<b>idf</b> が高い語）ほど重く数えます。<b>e42</b> は珍しく、<b>sync</b> はありふれています。', run: function (a) {
        a.show('rg2-hs-idf rg2-hs-h0');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 23], say: 'キーワードの順位: ' + HS[0].d + ' は 3 語すべてを含み、1 位になります。スコアは ' + HS_KWS[0].toFixed(2) +
        '。長い文書ほどスコアが少し下がります (<b>b</b> = ' + HS_B + ').', run: function (a) {
        hsFillKw(a);
        hsKw.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        hsMark(a, 0, 'green');
      }, wait: 3000 },
      { line: [8, 23], say: 'しかし ' + HS[4].d + ' には「sync」ではなく「syncing」と書かれています。完全一致ではスコアが <b>0</b> になり、キーワード検索では見逃されます。', run: function (a) {
        a.show(hsKw); hsMark(a, 4, 'red');
        a.show('rg2-hs-n0');
      }, wait: 3000 },
      { line: [24], say: '<b>ベクトル</b>検索は意味を比べるので、 ' + HS[4].d + ' が今度は #1 です。しかし E42 のようなコードは埋め込みにとってほとんど意味を持たず、完全一致する ' +
        HS[0].d + ' の順位は #' + hsRank(HS_VEC, 0) + '.', run: function (a) {
        a.show('rg2-hs-h1'); hsFillVec(a);
        hsVec.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        a.later(800, function () { hsMark(a, 0, 'amber'); a.show('rg2-hs-n1'); });
      }, wait: 3600 },
      { line: [14, 15, 16, 17, 18, 19], say: '<b>Reciprocal Rank Fusion（RRF）</b>は、文書が現れるすべてのリストから 1 / (' + HS_RRF + ' + 順位) を加算します。 ' + HS[0].d +
        ' は #1 と #' + hsRank(HS_VEC, 0) + '、なので 2 つ分のスコアを得ます。', run: function (a) {
        a.show(hsVec); a.show('rg2-hs-n1 rg2-hs-fm'); hsMark(a, 0, 'amber');
        a.set('rg2-hs-fx', hsRrf(0));
        a.send('rg2-hs-k' + (hsRank(HS_KW, 0) - 1), 'rg2-hs-fm', '#' + hsRank(HS_KW, 0));
        a.send('rg2-hs-v' + (hsRank(HS_VEC, 0) - 1), 'rg2-hs-fm', '#' + hsRank(HS_VEC, 0));
      }, wait: 3400 },
      { line: [20, 21, 25], say: '融合スコアで並べ替えます。<b>両方</b>のリストで評価された文書が上位に来ます。 ' + HS[4].d + '、ベクトル検索だけで見つかりましたが、それでも上位 ' + HS_TOP + '.', run: function (a) {
        a.show('rg2-hs-h2'); hsFillFu(a);
        hsFu.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        a.later(900, function () { a.show('rg2-hs-n2'); hsMark(a, 4, 'green'); a.text('rg2-hs-fx', hsRrf(4)); });
      }, wait: 3600 },
      { line: [14, 19], say: 'なぜスコアではなく順位なのでしょうか？ BM25 とコサインは<b>尺度が異なります</b>。足し合わせるには慎重な重み付けが必要ですが、RRF には不要です。', run: function (a) {
        a.show(hsFu); a.show('rg2-hs-n2'); hsMark(a, 4, 'green'); a.text('rg2-hs-fx', hsRrf(4));
        a.show('rg2-hs-sc');
      }, wait: 3400 },
      { line: [25], say: 'ハイブリッド検索は、優れた RAG システムの多くで標準になっています。完全一致の語・製品コード・名前はキーワードで、言い換えはベクトルで捉えます。', run: function (a) {
        hsMark(a, -1); a.show('rg2-hs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reranking ======================= */
  var RR_INDEX = 50000, RR_K = 6, RR_KEEP = 3, RR_MS = 30;
  var RR_C = [
    { t: '金曜日のランチ予定', bi: 0.82, x: 0.08 },
    { t: '近くの犬連れ OK の公園', bi: 0.80, x: 0.21 },
    { t: '金曜日は犬の同伴出社 OK', bi: 0.78, x: 0.96 },
    { t: 'オフィスの入館証ルール', bi: 0.74, x: 0.35 },
    { t: 'ペット保険', bi: 0.71, x: 0.12 },
    { t: 'Dog Friday 申込フォーム', bi: 0.69, x: 0.88 }
  ];
  var RR_ORD = range(RR_K).sort(function (i, j) { return RR_C[j].x - RR_C[i].x; });   /* reranked order */
  var RR_NEW = []; RR_ORD.forEach(function (i, r) { RR_NEW[i] = r; });
  var RR_SMALL = RR_K * RR_MS, RR_ALL_MIN = RR_INDEX * RR_MS / 1000 / 60;
  if (RR_ORD.join() !== '2,5,3,1,4,0' || RR_SMALL !== 180 || RR_ALL_MIN !== 25 ||
    RR_C.some(function (c, i) { return i && c.bi > RR_C[i - 1].bi; })) throw new Error('reranking: data');
  var RR_Y = function (r) { return 72 + 38 * r; };
  var rrL = ids('rg2-rr-l', RR_K), rrR = ids('rg2-rr-r', RR_K);
  var rrMove = function (i) {
    var d = i - RR_NEW[i];
    return d > 0 ? '<span class="rg2-up">↑' + d + '</span>' : d < 0 ? '<span class="rg2-dn">↓' + (-d) + '</span>' : '<span class="rg2-eq0">=</span>';
  };
  var rrFillL = function (a) {
    RR_C.forEach(function (c, i) { fill(a, 'rg2-rr-l' + i, i + 1, 'c' + i, c.t, c.bi, c.bi.toFixed(2)); });
  };
  var rrFillR = function (a, moves) {
    RR_ORD.forEach(function (i, r) { fill(a, 'rg2-rr-r' + r, r + 1, 'c' + i, RR_C[i].t, RR_C[i].x, RR_C[i].x.toFixed(2), moves ? rrMove(i) : ''); });
  };
  var rrKeep = function (a, on) {
    rrR.forEach(function (id, r) {
      tone(a, id, on ? (r < RR_KEEP ? 'green' : 'gray') : 'purple');
      if (on && r >= RR_KEEP) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
  };

  S.push({
    level: 'mid', id: 'reranking', title: 'リランキング', pillar: '検索（リトリーバル）', file: 'rerank.py',
    tag: '多くの候補を高速に検索し、その後、遅いがより精度の高い<b>クロスエンコーダー</b>が質問と一緒に各候補を読んで<b>並べ替え</b>ます。',
    code: [
      'def embed(text): ...          # bi-encoder',
      'def cross_encoder(q, d): ...  # reads both',
      '',
      'def retrieve(q, index, k=6):',
      '    qv = embed(q)              # 1 model call',
      '    return index.nearest(qv, k)  # fast',
      '',
      'def rerank(q, docs, keep=3):',
      '    scored = []',
      '    for d in docs:             # k model calls',
      '        s = cross_encoder(q, d)',
      '        scored.append((s, d))',
      '    scored.sort(reverse=True)',
      '    return [d for s, d in scored[:keep]]',
      '',
      'q = "Can I bring my dog to work on Fridays?"',
      'cands = retrieve(q, index, k=6)  # of 50,000',
      'top = rerank(q, cands, keep=3)',
      'answer = llm(f"Answer {q} using {top}")'
    ].join('\n'),
    html: svg(
      wire('rg2-rr-w0', 342, 185, 362, 185, 'purple', true) +
      wire('rg2-rr-w1', 438, 185, 458, 185, 'purple', true)
    ) +
      I('rg2-rr-q', 20, 8, 'Q: <b>Can I bring my dog to work on Fridays?</b>', { cls: 'chip amber hidden' }) +
      I('rg2-rr-ix', 560, 14, 'インデックス: <b>' + RR_INDEX.toLocaleString('en-US') + '</b> チャンク', { cls: 'label hidden' }) +
      I('rg2-rr-h0', 20, 48, 'ステージ 1 · <b>バイエンコーダー</b> · 上位 ' + RR_K, { cls: 'label hidden' }) +
      I('rg2-rr-h1', 460, 48, 'ステージ 2 · <b>クロスエンコーダー</b> · 残す数 ' + RR_KEEP, { cls: 'label hidden' }) +
      range(RR_K).map(function (r) { return row('rg2-rr-l' + r, 20, RR_Y(r), 320, 'blue') + row('rg2-rr-r' + r, 460, RR_Y(r), 320, 'purple'); }).join('') +
      box('rg2-rr-x', 364, 72, 72, 224, '<span>クロス<br>エンコーダー<small>q と doc を<br>一緒に<br>読む</small></span>', 'purple') +
      note('rg2-rr-c0', 20, 310, 370, 'リランキング ' + RR_K + ' 件の候補: ' + RR_K + ' × ' + RR_MS + ' ms = <b>' + RR_SMALL + ' ms</b>', 'green') +
      note('rg2-rr-c1', 410, 310, 370, '全件リランキング ' + RR_INDEX.toLocaleString('en-US') + ': ' + RR_INDEX.toLocaleString('en-US') + ' × ' + RR_MS + ' ms = <b>' + RR_ALL_MIN + ' 分</b>', 'red') +
      note('rg2-rr-ans', 20, 350, 760, '<b>✓</b> はい、金曜日なら可能です。ただし事前の申し込みが必要です [c2, c5]。', 'green', 'rg2-big') +
      moral('rg2-rr-moral', '広く速く検索し、少数を丁寧にリランキングする'),
    steps: [
      { line: [15], say: 'Acme の人事ボットにこの質問が届きます。ハンドブックのインデックスには <b>' + RR_INDEX.toLocaleString('en-US') + '</b> 個になります。', run: function (a) {
        a.show('rg2-rr-q rg2-rr-ix');
      }, wait: 2600 },
      { line: [3, 4, 5, 16], say: '<b>ステージ 1</b>: 質問を 1 回だけ埋め込み、最も近いチャンクを ' + RR_K + ' 件取り出します。文書のベクトルは事前に計算済みなので、数ミリ秒で済みます。', run: function (a) {
        a.show('rg2-rr-h0'); rrFillL(a);
        rrL.forEach(function (id, r) { a.later(150 * r, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [0, 5], say: 'しかし順位は大まかです。質問と文書を<b>別々に</b>埋め込んだため、「金曜日」や「オフィス」に引っ張られてランチ予定が #1 になりました。本当のポリシーは #3 にすぎません。', run: function (a) {
        a.show(rrL); rrL.forEach(function (id) { tone(a, id, 'blue'); });
        tone(a, 'rg2-rr-l0', 'red'); tone(a, 'rg2-rr-l2', 'amber'); tone(a, 'rg2-rr-l5', 'amber');
      }, wait: 3400 },
      { line: [1, 7, 8, 9, 10], say: '<b>ステージ 2</b>: <b>クロスエンコーダー</b>が質問と 1 つの文書を<b>一緒に</b>読み、その文書が質問にどれだけ答えているかをスコア化します。候補 1 件につき 1 回の呼び出しです。', run: function (a) {
        rrL.forEach(function (id) { tone(a, id, 'blue'); });
        a.show('rg2-rr-x rg2-rr-h1'); a.draw('rg2-rr-w0');
        rrL.forEach(function (id, r) { a.later(140 * r, function () { a.send(id, 'rg2-rr-x', 'c' + r); }); });
      }, wait: 3200 },
      { line: [10, 11, 12], say: '新しいスコアで、新しい順位になります。Dog Friday の 2 文書が上位に躍り出て、ランチ予定は最下位に落ちます。', run: function (a) {
        a.show('rg2-rr-x rg2-rr-h1'); a.draw('rg2-rr-w0 rg2-rr-w1');
        rrFillR(a, true); rrKeep(a, false);
        rrR.forEach(function (id, r) { a.later(150 * r, function () { a.spawn(id, 'rg2-rr-x'); }); });
      }, wait: 3400 },
      { line: [13, 17], say: '上位 <b>' + RR_KEEP + '</b> 件だけを残します。短くよく整理されたコンテキストは LLM の助けになります。最良の根拠を先に読み、ノイズも減ります。', run: function (a) {
        a.show(rrR); rrFillR(a, true); rrKeep(a, true);
      }, wait: 3000 },
      { line: [9, 10], say: 'なぜ全文書をクロスエンコードしないのでしょうか？ <b>文書ごとに</b> 1 回のモデル呼び出しがかかるからです。 ' + RR_SMALL + ' ms（候補 ' + RR_K + ' 件）で済みますが、インデックス全体では ' + RR_ALL_MIN + ' 分かかります。', run: function (a) {
        a.show('rg2-rr-c0');
        a.later(500, function () { a.show('rg2-rr-c1'); });
      }, wait: 3400 },
      { line: [18], say: 'LLM は上位 ' + RR_KEEP + ' 件から回答し、それらを引用します。ルールと申し込み手順の両方が含まれます。', run: function (a) {
        a.show('rg2-rr-c0 rg2-rr-c1 rg2-rr-ans');
      }, wait: 3000 },
      { line: [16, 17], say: '実務では、ハイブリッド検索で 20–100 件の候補を検索し、リランキングして 3–8 件を残します。', run: function (a) {
        a.show('rg2-rr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Query rewriting & expansion ======================= */
  /* toy 2-D embedding map; distances are Euclidean in this map. Relevant docs: A, B, C (indexes 0..2). */
  var QR_D = [
    { k: 'A', t: 'セッションのタイムアウト', p: [8.0, 7.0] },
    { k: 'B', t: 'サインイン状態を保持', p: [7.2, 8.4] },
    { k: 'C', t: '自動サインアウト', p: [5.6, 6.4] },
    { k: 'D', t: 'ログレベル', p: [2.2, 2.6] },
    { k: 'E', t: 'ログファイル', p: [1.2, 4.2] },
    { k: 'F', t: '請求書', p: [8.8, 1.4] },
    { k: 'G', t: '2 段階認証コード', p: [3.6, 8.2] },
    { k: 'H', t: 'データのエクスポート', p: [4.6, 3.4] }
  ];
  var QR_REL = [0, 1, 2], QR_KN = 3;
  /* methods: each has one or more query points */
  var QR_M = [
    { q: ['it keeps logging me out lol'], p: [[2.8, 3.8]], calls: 0 },
    { q: ['how to stop being signed out'], p: [[5.4, 7.2]], calls: 1 },
    { q: ['session timeout length', 'stay signed in option', 'signed out after password change'], p: [[7.8, 6.4], [6.0, 7.4], [5.0, 6.0]], calls: 1 },
    { q: ['「操作がないまま 30 分経つとセッションは終了します。<i>サインイン状態を保持</i>にチェックすると…」'], p: [[7.4, 7.6]], calls: 1 }
  ];
  var QR_NAMES = ['1 · 元のクエリ', '2 · 書き換え', '3 · マルチクエリ', '4 · HyDE'];
  var qrDist = function (a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); };
  var qrSearch = function (pt) {
    return range(QR_D.length).sort(function (i, j) { return qrDist(pt, QR_D[i].p) - qrDist(pt, QR_D[j].p); }).slice(0, QR_KN);
  };
  QR_M.forEach(function (m) {
    m.each = m.p.map(qrSearch);
    if (m.p.length === 1) { m.hits = m.each[0]; m.score = m.hits.map(function (i) { return qrDist(m.p[0], QR_D[i].p); }); return; }
    var votes = {}, order = [];
    m.each.forEach(function (h) { h.forEach(function (i) { if (!votes[i]) { votes[i] = 0; order.push(i); } votes[i] += 1; }); });
    m.votes = votes;
    m.hits = order.slice().sort(function (i, j) { return votes[j] - votes[i]; }).slice(0, QR_KN);
    m.score = m.hits.map(function (i) { return votes[i]; });
  });
  QR_M.forEach(function (m) { m.rel = m.hits.filter(function (i) { return QR_REL.indexOf(i) !== -1; }).length; });
  if (QR_M.map(function (m) { return m.hits.join(''); }).join() !== '347,261,201,102' ||
    QR_M.map(function (m) { return m.rel; }).join() !== '0,2,3,3' || QR_M[3].score[0].toFixed(2) !== '0.82' ||
    QR_M[0].score[0].toFixed(2) !== '1.34' || QR_M[2].votes[2] !== 3) throw new Error('query-rewriting: data');
  var QR_PX = function (p) { return [Math.round(40 + 44 * p[0]), Math.round(386 - 36 * p[1])]; };
  /* every query point gets an id: rg2-qr-p{m}{j}; lines to its hits rg2-qr-l{m}{j}{h} */
  var qrPts = [], qrLines = [];
  QR_M.forEach(function (m, mi) {
    m.p.forEach(function (p, j) {
      qrPts.push('rg2-qr-p' + mi + j);
      m.each[j].forEach(function (_, h) { qrLines.push('rg2-qr-l' + mi + j + h); });
    });
  });
  var qrDots = ids('rg2-qr-d', QR_D.length), qrHits = ids('rg2-qr-h', QR_KN), qrTab = ids('rg2-qr-t', QR_M.length);
  var qrMethod = function (a, mi) {
    var m = QR_M[mi];
    /* points + lines: current method bright, earlier ones faint, later ones hidden */
    QR_M.forEach(function (mm, k) {
      mm.p.forEach(function (_, j) {
        var pid = 'rg2-qr-p' + k + j;
        if (k <= mi) a.show(pid); else a.hide(pid);
        if (k < mi) a.add(pid, 'dim'); else a.rm(pid, 'dim');
        mm.each[j].forEach(function (_, h) {
          var lid = 'rg2-qr-l' + k + j + h;
          if (k === mi) a.draw(lid); else a.rm(lid, 'drawn');
        });
      });
    });
    qrDots.forEach(function (id, i) {
      a.rm(id, 'glow');
      tone(a, id, QR_REL.indexOf(i) !== -1 ? 'green' : 'gray');
      if (m.hits.indexOf(i) !== -1) a.add(id, 'glow');
    });
    a.text('rg2-qr-mh', QR_NAMES[mi]);
    a.text('rg2-qr-mq', m.q.map(function (s) { return '<div>' + s + '</div>'; }).join(''));
    m.hits.forEach(function (i, r) {
      var good = QR_REL.indexOf(i) !== -1, multi = m.p.length > 1;
      fill(a, 'rg2-qr-h' + r, r + 1, QR_D[i].k, QR_D[i].t, multi ? m.score[r] / m.p.length : 1 - m.score[r] / 8,
        multi ? m.score[r] + ' 票' : 'd ' + m.score[r].toFixed(2), good ? '✓' : '✗');
      tone(a, 'rg2-qr-h' + r, good ? 'green' : 'red');
    });
    a.show(qrHits); a.show('rg2-qr-mc');
  };
  var qrTable = function (a, upto, calls) {
    QR_M.forEach(function (m, k) {
      if (k <= upto) a.show('rg2-qr-t' + k); else a.hide('rg2-qr-t' + k);
      tone(a, 'rg2-qr-t' + k, m.rel === QR_KN ? 'green' : m.rel ? 'amber' : 'red');
      if (calls) a.show('rg2-qr-t' + k + 'c'); else a.hide('rg2-qr-t' + k + 'c');
    });
  };

  S.push({
    level: 'mid', id: 'query-rewriting', title: 'クエリの書き換えと拡張', pillar: '検索（リトリーバル）', file: 'rewrite.py',
    tag: 'ユーザーはあいまいな質問を入力します。LLM に<b>書き換え</b>させたり、<b>複数</b>のバージョンを作らせたり、検索用の<b>偽の回答</b>（HyDE）を書かせたりします。',
    code: [
      'def llm(prompt): ...        # stand-in model',
      'def search(text, k=3): ...  # nearest k',
      '',
      'q = "it keeps logging me out lol"',
      'hits = search(q)            # 1. raw',
      '',
      'better = llm(f"Rewrite as a query: {q}")',
      'hits = search(better)       # 2. rewrite',
      '',
      'qs = llm(f"Write 3 different queries: {q}")',
      'votes = {}',
      'for v in qs:                # 3. multi-query',
      '    for d in search(v):',
      '        votes[d] = votes.get(d, 0) + 1',
      'hits = sorted(votes, key=votes.get,',
      '              reverse=True)[:3]',
      '',
      'fake = llm(f"Write a help article for: {q}")',
      'hits = search(fake)         # 4. HyDE',
      '# the fake text is only used to SEARCH',
      'answer = llm(f"Answer {q} using {hits}")'
    ].join('\n'),
    html: svg(
      QR_M.map(function (m, mi) {
        return m.p.map(function (p, j) {
          var a = QR_PX(p);
          return m.each[j].map(function (i, h) {
            var b = QR_PX(QR_D[i].p);
            return wire('rg2-qr-l' + mi + j + h, a[0], a[1], b[0], b[1], 'rg2-nl purple', false);
          }).join('');
        }).join('');
      }).join('')
    ) +
      I('rg2-qr-map', 20, 40, '<span class="region-l">埋め込みマップ（簡易 2 次元）</span>', { w: 420, h: 346, cls: 'region hidden' }) +
      QR_D.map(function (d, i) {
        var p = QR_PX(d.p);
        return I('rg2-qr-d' + i, p[0] - 9, p[1] - 9, '<b>' + d.k + '</b>', { w: 18, h: 18, cls: 'rg2-dot gray hidden' });
      }).join('') +
      QR_M.map(function (m, mi) {
        return m.p.map(function (p, j) {
          var a = QR_PX(p);
          return I('rg2-qr-p' + mi + j, a[0] - 8, a[1] - 8, '', { w: 16, h: 16, cls: 'rg2-qp purple hidden' });
        }).join('');
      }).join('') +
      I('rg2-qr-rel', 290, 172, QR_D.map(function (d, i) {
        return '<div><b class="' + (QR_REL.indexOf(i) !== -1 ? 'rg2-g' : '') + '">' + d.k + '</b> ' + d.t + '</div>';
      }).join('') + '<div class="rg2-lgn"><b class="rg2-g">●</b> 有用</div>', { w: 124, cls: 'rg2-legend hidden' }) +
      I('rg2-qr-mc', 460, 34, '<div class="hd" id="rg2-qr-mh">–</div><div class="rg2-qt" id="rg2-qr-mq">–</div>', { w: 320, h: 90, cls: 'card purple hidden' }) +
      range(QR_KN).map(function (r) { return row('rg2-qr-h' + r, 460, 130 + 34 * r, 320, 'gray'); }).join('') +
      I('rg2-qr-th', 460, 236, '有用な文書 · 上位 ' + QR_KN, { cls: 'label hidden' }) +
      QR_M.map(function (m, k) {
        return I('rg2-qr-t' + k, 460, 258 + 30 * k, '<span class="rg2-tn">' + QR_NAMES[k] + '</span><b>' + m.rel + ' / ' + QR_KN + '</b>' +
          '<small id="rg2-qr-t' + k + 'c" class="hidden">+' + m.calls + ' LLM call' + (m.calls === 1 ? '' : 's') +
          (m.p.length > 1 ? ', ' + m.p.length + ' searches' : '') + '</small>', { w: 320, h: 26, cls: 'rg2-trow gray hidden' });
      }).join('') +
      note('rg2-qr-warn', 20, 354, 420, '<b>注意:</b> 偽の回答は間違っているかもしれません。検索にだけ使い、決して表示しないでください。', 'amber') +
      moral('rg2-qr-moral', 'ユーザーが入力した言葉ではなく、回答らしい文章で検索する'),
    steps: [
      { line: [1], say: '各点はヘルプ記事で、埋め込みに基づいて配置されています。近い点ほど似た文章です。このユーザーにとって有用なのは <b>A</b>、<b>B</b>、<b>C</b> です。', run: function (a) {
        a.show('rg2-qr-map rg2-qr-rel'); a.show(qrDots);
        qrDots.forEach(function (id, i) { tone(a, id, QR_REL.indexOf(i) !== -1 ? 'green' : 'gray'); });
      }, wait: 3000 },
      { line: [3, 4], say: 'ユーザーは <b>it keeps logging me out lol</b>（何度もログアウトされる）と入力します。その埋め込みは <b>logging</b>（ログ出力）やログファイルに関する記事の近くに落ち、有用なヒットは <b>0</b> 件です。', run: function (a) {
        qrMethod(a, 0); qrTable(a, 0, false); a.show('rg2-qr-th');
      }, wait: 3400 },
      { line: [6, 7], say: '<b>書き換え</b>: 1 回の LLM 呼び出しで、雑談のような文を明確な検索クエリに変えます。今度はサインイン関連の記事の近くに落ちます。有用なのは ' + QR_M[1].rel + ' / ' + QR_KN + ' 件です。', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 1); qrTable(a, 1, false);
      }, wait: 3400 },
      { line: [9, 11, 12], say: '<b>マルチクエリ</b>: 異なる言い回しを ' + QR_M[2].p.length + ' 通り作らせ、それぞれで検索します。それぞれがトピックの異なる部分をカバーします。', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 2); qrTable(a, 1, false); a.hide(qrHits);
      }, wait: 3400 },
      { line: [10, 13, 14, 15], say: '結果リストを投票（または RRF）で統合します。 ' + QR_D[2].k + ' は全 ' + QR_M[2].p.length + ' 個のクエリで見つかりました。上位 ' + QR_KN + ' 件のヒットはすべて有用です。', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 2); qrTable(a, 2, false);
      }, wait: 3400 },
      { line: [17, 18], say: '<b>HyDE</b>（仮説的文書埋め込み）: LLM が短い<b>偽の回答</b>を書きます。回答は記事に似ているので、A と B のすぐ隣に落ちます。', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 3); qrTable(a, 3, false);
      }, wait: 3600 },
      { line: [6, 9, 17], say: 'どの手法も検索前に LLM 呼び出しが 1 回増え、マルチクエリでは検索回数も増えます。元のクエリでは不十分なときに使いましょう。', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 3); qrTable(a, 3, true);
      }, wait: 3400 },
      { line: [19, 20], say: '偽の回答には作り話の事実が含まれることがあります。使うのは実在の記事を見つけるためだけで、最終的な回答はその記事から作ります。', run: function (a) {
        a.show('rg2-qr-warn');
      }, wait: 3200 },
      { line: [20], say: '書き換えは、人の尋ね方と文書の書かれ方のギャップを埋めます。', run: function (a) {
        a.show('rg2-qr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Grounded answers & citations ======================= */
  var GA_SRC = [
    { t: '新入社員には入社初月から、毎年 <span id="rg2-ga-k0">20 日の有給休暇</span>が付与されます。', sc: 0.86 },
    { t: '未使用分は最大 <span id="rg2-ga-k1">5 日まで翌年に繰り越せます</span>。残りは 3 月 31 日に失効します。', sc: 0.79 },
    { t: '祝日はオフィスが休業です。', sc: 0.52 }
  ];
  /* the model's draft: each claim cites one source; ok = the cited source really says it (checked by hand, as data) */
  var GA_CL = [
    { t: '新入社員の有給休暇は年 20 日です。', cite: 1, ok: true },
    { t: '未使用分は最大 5 日まで繰り越せます。', cite: 2, ok: true },
    { t: '未使用分は現金で支払われます。', cite: 2, ok: false }
  ];
  var GA_MIN = 0.5;
  var GA_NO = [0.31, 0.27, 0.22];   /* top scores for the second question */
  var GA_NO_T = ['育児休業: 全額支給で 16 週間。', '無給休暇には上司の承認が必要です。', '各自に年間の研修予算があります。'];
  var GA_OK = GA_CL.filter(function (c) { return c.ok; }).length;
  if (GA_OK !== 2 || GA_CL.length !== 3 || !(GA_SRC[0].sc >= GA_MIN) || !(GA_NO[0] < GA_MIN) ||
    GA_CL.some(function (c) { return c.cite < 1 || c.cite > GA_SRC.length; })) throw new Error('grounded-answers: data');
  var gaSrc = ids('rg2-ga-s', GA_SRC.length), gaCl = ids('rg2-ga-c', GA_CL.length);
  var gaVerdict = function (a, n) {     /* show verdicts of the first n claims */
    GA_CL.forEach(function (c, i) {
      var done = i < n;
      tone(a, 'rg2-ga-c' + i, done ? (c.ok ? 'green' : 'red') : 'gray');
      a.text('rg2-ga-c' + i + 'm', done ? (c.ok ? '✓' : '✗') : '');
      if (done && !c.ok) a.add('rg2-ga-c' + i, 'rg2-strike'); else a.rm('rg2-ga-c' + i, 'rg2-strike');
    });
    a.text('rg2-ga-cnt', '裏付けあり: <b>' + GA_CL.slice(0, n).filter(function (c) { return c.ok; }).length + ' / ' + n + '</b> 件の主張を確認');
  };
  var gaFocus = function (a, src, key) {
    gaSrc.forEach(function (id, i) { a.rm(id, 'glow'); if (i === src) a.add(id, 'glow'); });
    ['rg2-ga-k0', 'rg2-ga-k1'].forEach(function (id, k) { if (k === key) a.add(id, 'rg2-hit'); else a.rm(id, 'rg2-hit'); });
  };
  var gaQ1 = function (a) {
    a.text('rg2-ga-q', 'Q: <b>新入社員の有給休暇は何日で、繰り越しはできますか？</b>');
  };

  S.push({
    level: 'mid', id: 'grounded-answers', title: '根拠に基づく回答と引用', pillar: '生成', file: 'grounded.py',
    tag: '情報源に番号を振り、モデルにそれを<b>引用</b>させ、各主張を情報源と<b>照合</b>し、検索で何も見つからなければ<b>「わかりません」</b>と答えます。',
    code: [
      'def build_prompt(q, sources):',
      '    ctx = ""',
      '    for n, text in sources.items():',
      '        ctx += f"[{n}] {text}\\n"',
      '    return ("Answer ONLY from the sources. "',
      '            "Cite each claim like [1]. If "',
      '            "it is not there, say so.\\n"',
      '            f"{ctx}Question: {q}")',
      '',
      'def supported(claim, sources):  # simple',
      '    return claim.fact in sources[claim.cite]',
      '',
      'def grounded_answer(q, k=3, min_score=.5):',
      '    hits = search(q, k)',
      '    if hits[0].score < min_score:',
      '        return "Not in the handbook."',
      '    sources = {n: h.text for n, h in',
      '               enumerate(hits, 1)}',
      '    draft = llm(build_prompt(q, sources))',
      '    kept = [c for c in draft.claims',
      '            if supported(c, sources)]',
      '    return kept       # each keeps its [n]'
    ].join('\n'),
    html: svg(wire('rg2-ga-w', 352, 160, 380, 160, '', true)) +
      I('rg2-ga-q', 20, 8, '–', { cls: 'chip amber hidden' }) +
      I('rg2-ga-sh', 20, 46, '検索された<b>情報源</b>', { cls: 'label hidden' }) +
      GA_SRC.map(function (s, i) {
        return I('rg2-ga-s' + i, 20, 68 + 64 * i, '<b class="rg2-n">[' + (i + 1) + ']</b><span class="rg2-st" id="rg2-ga-s' + i + 't">' + s.t +
          '</span><b class="rg2-ss" id="rg2-ga-s' + i + 's">' + s.sc.toFixed(2) + '</b>', { w: 330, h: 56, cls: 'rg2-src blue hidden' });
      }).join('') +
      I('rg2-ga-ah', 382, 46, 'モデルの<b>下書き</b>回答', { cls: 'label hidden' }) +
      GA_CL.map(function (c, i) {
        return I('rg2-ga-c' + i, 382, 68 + 64 * i, '<span class="rg2-ct">' + c.t + ' <b class="rg2-cite">[' + c.cite + ']</b></span><b class="rg2-mk" id="rg2-ga-c' + i + 'm"></b>',
          { w: 398, h: 56, cls: 'rg2-claim gray hidden' });
      }).join('') +
      note('rg2-ga-rules', 20, 266, 760, '<b>プロンプトのルール:</b> 情報源だけから回答する · 各主張を [n] で引用する · 情報源になければ、わからないと答える', 'purple') +
      I('rg2-ga-cnt', 382, 308, '–', { w: 398, cls: 'rg2-cnt hidden' }) +
      I('rg2-ga-fin', 20, 300, '<div class="hd">✓ ユーザーに表示する回答</div><div class="rg2-txt">新入社員の有給休暇は年 20 日です <b class="rg2-cite">[1]</b>。未使用分は最大 5 日まで繰り越せます <b class="rg2-cite">[2]</b>。</div>',
        { w: 760, cls: 'card green hidden' }) +
      I('rg2-ga-thr', 20, 300, '<span class="rg2-bl">最高スコア</span><span class="rg2-bar rg2-thb"><i id="rg2-ga-tb"></i><em style="left:' + pct(GA_MIN) + '"></em></span>' +
        '<b class="rg2-bv" id="rg2-ga-tv">–</b><span class="rg2-bl">しきい値 ' + GA_MIN.toFixed(2) + '</span>', { w: 760, h: 34, cls: 'rg2-prow red hidden' }) +
      I('rg2-ga-no', 382, 68, '<div class="hd">✓ 正直な回答</div><div class="rg2-txt"><b>“Not in the handbook.”</b>（ハンドブックに記載なし）<br>十分に近い情報源がないため、ボットは推測せずにそう伝えます。自信満々の誤答よりも優れています。</div>', { w: 398, cls: 'card green hidden' }) +
      moral('rg2-ga-moral', 'すべての主張には情報源が必要。情報源がなければ回答しない'),
    steps: [
      { line: [13, 16, 17], say: 'Acme の人事ボットは質問に対して 3 つのチャンクを検索し、それぞれに<b>番号</b>を振ります。', run: function (a) {
        gaQ1(a); a.show('rg2-ga-q rg2-ga-sh'); a.show(gaSrc);
      }, wait: 2800 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'プロンプトには厳格なルールがあります。これらの情報源<b>だけ</b>を使い、各主張を<b>引用</b>し、答えが見つからないときはそう認めることです。', run: function (a) {
        a.show('rg2-ga-rules');
      }, wait: 3000 },
      { line: [18], say: 'モデルは、各主張の後に引用を付けた下書きを書きます。自信ありげに見えますが、すべての主張が情報源どおりでしょうか？', run: function (a) {
        a.show('rg2-ga-ah'); a.draw('rg2-ga-w');
        gaCl.forEach(function (id, i) { a.later(250 * i, function () { a.show(id); }); });
        gaVerdict(a, 0); a.show('rg2-ga-cnt');
      }, wait: 3000 },
      { line: [9, 10, 19, 20], say: '主張 1 を情報源 [1] と照合します。「20 日の有給休暇」が書かれています。<b>裏付けあり。</b>', run: function (a) {
        a.show(gaCl); gaFocus(a, 0, 0); gaVerdict(a, 1);
      }, wait: 2800 },
      { line: [9, 10, 19, 20], say: '主張 2 を情報源 [2] と照合します。「5 日まで翌年に繰り越せます」。<b>裏付けあり。</b>', run: function (a) {
        gaFocus(a, 1, 1); gaVerdict(a, 2);
      }, wait: 2800 },
      { line: [9, 10, 19, 20], say: '主張 3 も [2] を引用していますが、[2] には<b>現金で支払われる</b>とはどこにも書かれていません。モデルが習慣で隙間を埋めたのです。<b>裏付けなし</b>: 削除します。', run: function (a) {
        gaFocus(a, 1, -1); gaVerdict(a, 3);
        a.flash('rg2-ga-c2', 'shake');
      }, wait: 3600 },
      { line: [21], say: 'ユーザーには、裏付けのある主張だけが情報源へのリンク付きで表示されます: ' + GA_OK + ' / ' + GA_CL.length + ' 件を採用。', run: function (a) {
        gaFocus(a, -1, -1); gaVerdict(a, 3);
        a.hide('rg2-ga-rules'); a.show('rg2-ga-fin');
      }, wait: 3200 },
      { line: [13, 14, 15], say: '新しい質問: <b>有給のサバティカル休暇はありますか？</b> 最も近い一致でもスコアはわずか ' + GA_NO[0].toFixed(2) + '、しきい値の ' + GA_MIN.toFixed(2) + 'を下回ります。ボットは推測せず、そう伝えます。', run: function (a) {
        a.text('rg2-ga-q', 'Q: <b>有給のサバティカル休暇はありますか？</b>');
        a.hide('rg2-ga-fin rg2-ga-cnt rg2-ga-ah rg2-ga-w rg2-ga-rules'); a.rm('rg2-ga-w', 'drawn'); a.hide(gaCl);
        gaFocus(a, -1, -1);
        gaSrc.forEach(function (id, i) { tone(a, id, 'gray'); a.text(id + 's', GA_NO[i].toFixed(2)); a.text(id + 't', GA_NO_T[i]); });
        a.show('rg2-ga-thr'); a.css('rg2-ga-tb', 'width', pct(GA_NO[0])); a.text('rg2-ga-tv', GA_NO[0].toFixed(2));
        a.later(600, function () { a.show('rg2-ga-no'); });
      }, wait: 3800 },
      { line: [14, 19], say: 'グラウンディング = 情報源を入れ、引用を出し、主張を照合し、正直に「わかりません」と言うこと。', run: function (a) {
        a.show('rg2-ga-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hybrid-search': {
      facts: [
        ['BM25', 'キーワードによるスコアリング: クエリの各語について、idf（珍しい語ほど重い）× 飽和する（k1）単語頻度の項を、文書の長さで正規化（b）したもの'],
        ['密ベクトル検索（Dense retrieval）', '埋め込みは意味を比べるので、言い換えや語形の違いも一致します。一方、完全一致のコード、名前、珍しい語は一致しないことが多いです'],
        ['RRF', 'd が現れるすべてのリストについて <code>score(d) = Σ 1 / (k + rank)</code> を計算します。k = 60 が一般的な既定値です'],
        ['重み付き融合', '代替手法: 各スコアを 0–1 に正規化し、重みを付けて足し合わせます（例: キーワード 0.3 + ベクトル 0.7）。データセットごとに調整が必要です']
      ],
      pitfalls: [
        'BM25 とコサインの生スコアをそのまま足すこと。尺度が異なるため、一方の手法が気づかないうちに支配的になります。',
        'インデックスと同じテキスト正規化（大文字小文字、アクセント記号、語形）をせずにキーワード検索すること。これでは完全一致でも失敗します。',
        '非常に短いリストを融合すること。各検索器が 3 件しか返さないと重なりが少なく、RRF が評価できる部分がほとんどありません。'
      ],
      uses: [
        'ユーザーがエラーコード、製品名、SKU を入力するヘルプセンターやサポートボット。',
        '意味と同じくらい正確な用語が重要な、法務・医療分野の検索。',
        '識別子と自然言語の質問が混在するコード検索やログ検索。'
      ],
      interview: [
        { q: 'なぜキーワード検索とベクトル検索を組み合わせるのですか？', a: '失敗の仕方が異なるからです。キーワード検索は同義語や語形の違いを見逃し、ベクトル検索はコードや名前のような完全一致のトークンをぼかしてしまいます。ハイブリッド検索なら両方の一致を得られます。' },
        { q: 'Reciprocal Rank Fusion（RRF）はどのように動作し、なぜ使うのですか？', a: '各リストは、含まれる文書ごとに 1 / (k + rank) を加算し、その合計で並べ替えます。順位だけを使うので、検索器ごとに異なるスコアの尺度を調整する必要がありません。' },
        { q: 'BM25 のパラメータ k1 と b は何をしますか？', a: 'k1 は、同じ語が繰り返されたときにどれだけ早くスコアが増えなくなるか（飽和）を制御します。b は、平均の長さに比べて長い文書をどれだけ減点するかを制御します。' }
      ]
    },

    'reranking': {
      facts: [
        ['バイエンコーダー', 'クエリと文書を別々に埋め込みます。文書のベクトルは事前計算されるので、数百万件の検索も数ミリ秒で済みます'],
        ['クロスエンコーダー', 'クエリと文書を 1 回のモデル処理で一緒に読み、関連度スコアを出力します。より正確ですが、ペアごとに 1 回の呼び出しが必要です'],
        ['2 段階', '（ハイブリッド検索で）20–100 件の候補を検索し、リランキングして、上位 3–8 件をプロンプトに残します'],
        ['リランカーとしての LLM', 'LLM でもルーブリックに沿って候補を採点・並べ替えできます。小さなクロスエンコーダーより遅く高価ですが、専用モデルは不要です']
      ],
      pitfalls: [
        '正しい文書が最初から含まれていない候補リストをリランキングすること。リランキングは並べ替えるだけで、見つけることはできません。まずステージ 1 の再現率を測りましょう。',
        '候補をリランキングしすぎて、レイテンシの予算を超えてしまうこと。',
        'リランキング後にチャンクを残しすぎること。長いコンテキストは最良の根拠を埋もれさせます。'
      ],
      uses: [
        '多くのチャンクが同じ語を含むものの、質問に答えるのは 1 つだけという人事・法務・規程のボット。',
        'EC サイトの検索: 幅広く検索してから、クエリへの適合度でリランキングします。',
        '答えが上位 20 件には入るものの、上位 3 件には入らないことが多い、あらゆる RAG システム。'
      ],
      interview: [
        { q: 'なぜ検索全体にクロスエンコーダーを使わないのですか？', a: 'クエリ時に (query, doc) のペアごとに 1 回実行する必要があり、何も事前計算できないからです。大きなコーパスでは数分かかります。そのため短い候補リストにだけ使います。' },
        { q: 'なぜクロスエンコーダーはバイエンコーダーより正確なのですか？', a: 'そのアテンションがクエリと文書のトークンを一緒に見るので、別々の 2 つの要約ベクトルを比べるのではなく、文書が実際に質問に答えているかを確かめられるからです。' },
        { q: 'リランキングする候補数はどう選びますか？', a: 'さまざまな k について第 1 ステージの recall@k と、文書 1 件あたりのリランカーのレイテンシを測り、レイテンシ予算内で関連文書の大半を捉えられる最小の k を選びます。' }
      ]
    },

    'query-rewriting': {
      facts: [
        ['書き換え', '1 回の LLM 呼び出しで、雑談的・あいまいな入力を明確な検索クエリに変えます。チャット履歴にある「それ」のような指示語も解決します'],
        ['マルチクエリ', '複数の言い回しを生成してそれぞれ検索し、結果を（投票や RRF で）融合してカバー範囲を広げます'],
        ['HyDE', 'Hypothetical Document Embeddings（仮説的文書埋め込み）: 偽の回答を埋め込みます。質問よりも回答のほうが文書に似ているからです'],
        ['分解', '複合的な質問をサブ質問に分け、それぞれについて検索します']
      ],
      pitfalls: [
        'HyDE の偽の回答を表示したり、その作り話の事実を最終回答に紛れ込ませたりすること。',
        '重要な語（エラーコード、製品名）を落としてしまう書き換え。元のクエリも併用しましょう。',
        '明確なクエリも含め、すべてのクエリで書き換えのコストを払うこと。多くのシステムは、最初の検索のスコアが低いときだけ書き換えます。'
      ],
      uses: [
        'フォローアップの質問が前のやり取りに依存するチャットアシスタント（「では、パートタイムの場合は？」）。',
        'スラング、タイプミス、非常に短いクエリが多い一般消費者向け検索。',
        '幅広い質問を部分に分解するリサーチツール。'
      ],
      interview: [
        { q: 'HyDE とは何で、なぜ効果があるのですか？', a: 'LLM が仮説的な回答を書き、質問の埋め込みの代わりにその埋め込みで検索します。回答は実際の文書と語彙や文体が共通するため、埋め込み空間で文書の近くに位置します。' },
        { q: 'クエリの書き換えにはどんなコストがありますか？', a: '検索前の追加の LLM 呼び出しがレイテンシとコストを増やし、マルチクエリでは検索回数も増えます。また書き換えがユーザーの意図からずれることもあるため、評価が必要です。' },
        { q: '書き換えた複数のクエリの結果はどう統合しますか？', a: 'ランク付きリストを Reciprocal Rank Fusion で、または各文書を見つけたクエリの数を数えて統合し、上位 k 件を取ります。' }
      ]
    },

    'grounded-answers': {
      facts: [
        ['グラウンディング（根拠付け）', '回答のすべての主張が、モデルの記憶ではなく検索した情報源から来ていること'],
        ['番号付きの情報源', 'プロンプトに [1]、[2] のような ID を入れ、モデルが引用でき、UI がリンクできるようにします'],
        ['引用チェック', '生成後に、各主張を引用元の情報源と照合し（文字列一致、LLM ジャッジ、または含意モデル）、裏付けのないものを削除するかフラグを付けます'],
        ['回答の棄権', '最高の検索スコアがしきい値を下回る場合は、推測せずに「わかりません」と答えます']
      ],
      pitfalls: [
        '引用があるというだけで信用すること。モデルは、実在する情報源を、その情報源が述べていない主張に引用することがあります。',
        'データなしで棄権のしきい値を決めること。高すぎると良い質問まで断り、低すぎると推測が通ってしまいます。',
        '関連の薄いチャンクだらけの長いコンテキスト。モデルが事実を混ぜてしまう原因になります。'
      ],
      uses: [
        '誤答が実害につながる人事・法務・コンプライアンスのアシスタント。',
        '根拠となったヘルプ記事へのリンクを付けたカスタマーサポートの回答。',
        'ユーザーが情報源を確認できなければならない社内検索ツール。'
      ],
      interview: [
        { q: 'RAG の回答でハルシネーションを減らすにはどうしますか？', a: '番号付きの情報源だけから回答して引用するようモデルに指示し、コンテキストを小さく関連性の高いものに保ち、生成後に各主張を引用元と照合し、検索で良いものが見つからなければ回答を控えます。' },
        { q: '引用を自動で検証するにはどうしますか？', a: '主張ごとに、引用された箇所がそれを裏付けているかをジャッジモデル（または含意モデル）に尋ねます。単純なケースでは、数値や重要なフレーズの完全一致も使えます。' },
        { q: 'RAG システムはいつ「わかりません」と答えるべきですか？', a: '調整した関連度のしきい値を超える結果が検索で得られないとき、またはチェッカーが裏付けのある主張を 1 つも見つけられないときです。正直に断るほうが、自信満々の推測よりも優れています。' }
      ]
    }
  });
})();
