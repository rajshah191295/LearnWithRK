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
    level: 'mid', id: 'hybrid-search', title: 'Hybrid Search: Keywords + Vectors', pillar: 'Retrieval', file: 'hybrid.py',
    tag: '<b>Keyword</b> search (BM25) nails exact words and codes; <b>vector</b> search catches meaning. Run both and fuse the ranks with <b>RRF</b>.',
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
      I('rg2-hs-q', 20, 8, 'query: <b>e42 sync error</b>', { cls: 'chip amber hidden' }) +
      I('rg2-hs-idf', 250, 14, 'idf · ' + HS_TERMS.map(function (w, t) {
        return '<b>' + w + '</b> ' + HS_IDF[t].toFixed(2) + ' <i>(' + HS_DF[t] + ' doc' + (HS_DF[t] > 1 ? 's' : '') + ')</i>';
      }).join(' · '), { cls: 'label rg2-idf hidden' }) +
      HS.map(function (x, i) {
        return I('rg2-hs-d' + i, 20 + 128 * i, 46, '<b>' + x.d + '</b> ' + x.t, { w: 122, h: 46, cls: 'rg2-doc gray hidden' });
      }).join('') +
      I('rg2-hs-h0', HS_COLX[0], 102, 'keyword · <b>BM25</b>', { cls: 'label hidden' }) +
      I('rg2-hs-h1', HS_COLX[1], 102, 'vector · <b>cosine</b>', { cls: 'label hidden' }) +
      I('rg2-hs-h2', HS_COLX[2], 102, 'hybrid · <b>RRF</b>', { cls: 'label hidden' }) +
      range(HS_TOP).map(function (r) {
        return row('rg2-hs-k' + r, HS_COLX[0], HS_RY(r), HS_COLW, 'blue rg2-nobar') + row('rg2-hs-v' + r, HS_COLX[1], HS_RY(r), HS_COLW, 'purple rg2-nobar') +
          row('rg2-hs-f' + r, HS_COLX[2], HS_RY(r), HS_COLW, 'green rg2-nobar');
      }).join('') +
      note('rg2-hs-n0', HS_COLX[0], 272, HS_COLW, '<b>✗</b> misses ' + HS[4].d + ': it says “syncing”', 'red') +
      note('rg2-hs-n1', HS_COLX[1], 272, HS_COLW, '<b>✗</b> exact code ' + HS[0].d + ' only #' + hsRank(HS_VEC, 0), 'red') +
      note('rg2-hs-n2', HS_COLX[2], 272, HS_COLW, '<b>✓</b> both kinds of evidence', 'green') +
      note('rg2-hs-fm', 20, 314, 760, '<span class="rg2-eq">RRF score = Σ 1 / (' + HS_RRF + ' + rank)</span> <span id="rg2-hs-fx">–</span>', 'purple') +
      note('rg2-hs-sc', 20, 354, 760, 'No tuning needed: BM25 scores here run 0–' + HS_MAXKW.toFixed(2) +
        ', cosine 0–1. RRF only uses each doc’s <b>rank</b>.', 'blue') +
      moral('rg2-hs-moral', 'Keywords for exact terms, vectors for meaning: fuse the ranks'),
    steps: [
      { line: [22], say: 'NoteCo’s help bot gets the query <b>e42 sync error</b>. The help centre has ' + HS_N + ' short articles.', run: function (a) {
        a.show('rg2-hs-q'); a.show(hsDocs); hsMark(a, -1);
      }, wait: 2600 },
      { line: [6, 7, 8], say: '<b>BM25</b> is classic keyword search. A word found in few docs (high <b>idf</b>) counts more: <b>e42</b> is rare, <b>sync</b> is common.', run: function (a) {
        a.show('rg2-hs-idf rg2-hs-h0');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 23], say: 'Keyword ranking: ' + HS[0].d + ' has all three words and wins with ' + HS_KWS[0].toFixed(2) +
        '. Longer docs are scored down a little (<b>b</b> = ' + HS_B + ').', run: function (a) {
        hsFillKw(a);
        hsKw.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        hsMark(a, 0, 'green');
      }, wait: 3000 },
      { line: [8, 23], say: 'But ' + HS[4].d + ' says “syncing”, not “sync”. Exact matching gives it a score of <b>0</b>, so keyword search misses it.', run: function (a) {
        a.show(hsKw); hsMark(a, 4, 'red');
        a.show('rg2-hs-n0');
      }, wait: 3000 },
      { line: [24], say: '<b>Vector</b> search compares meaning, so ' + HS[4].d + ' is now #1. But a code like E42 means little to an embedding: the exact match ' +
        HS[0].d + ' drops to #' + hsRank(HS_VEC, 0) + '.', run: function (a) {
        a.show('rg2-hs-h1'); hsFillVec(a);
        hsVec.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        a.later(800, function () { hsMark(a, 0, 'amber'); a.show('rg2-hs-n1'); });
      }, wait: 3600 },
      { line: [14, 15, 16, 17, 18, 19], say: '<b>Reciprocal rank fusion</b> adds 1 / (' + HS_RRF + ' + rank) from every list a doc appears in. ' + HS[0].d +
        ' is #1 and #' + hsRank(HS_VEC, 0) + ', so it gets two shares.', run: function (a) {
        a.show(hsVec); a.show('rg2-hs-n1 rg2-hs-fm'); hsMark(a, 0, 'amber');
        a.set('rg2-hs-fx', hsRrf(0));
        a.send('rg2-hs-k' + (hsRank(HS_KW, 0) - 1), 'rg2-hs-fm', '#' + hsRank(HS_KW, 0));
        a.send('rg2-hs-v' + (hsRank(HS_VEC, 0) - 1), 'rg2-hs-fm', '#' + hsRank(HS_VEC, 0));
      }, wait: 3400 },
      { line: [20, 21, 25], say: 'Sort by the fused score. Docs that <b>both</b> lists like rise to the top; ' + HS[4].d + ', found only by vectors, still makes the top ' + HS_TOP + '.', run: function (a) {
        a.show('rg2-hs-h2'); hsFillFu(a);
        hsFu.forEach(function (id, r) { a.later(200 * r, function () { a.show(id); }); });
        a.later(900, function () { a.show('rg2-hs-n2'); hsMark(a, 4, 'green'); a.text('rg2-hs-fx', hsRrf(4)); });
      }, wait: 3600 },
      { line: [14, 19], say: 'Why ranks and not scores? BM25 and cosine use <b>different scales</b>. Adding them would need careful weights; RRF needs none.', run: function (a) {
        a.show(hsFu); a.show('rg2-hs-n2'); hsMark(a, 4, 'green'); a.text('rg2-hs-fx', hsRrf(4));
        a.show('rg2-hs-sc');
      }, wait: 3400 },
      { line: [25], say: 'Hybrid search is the default in most good RAG systems: exact terms, product codes and names from keywords, paraphrases from vectors.', run: function (a) {
        hsMark(a, -1); a.show('rg2-hs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reranking ======================= */
  var RR_INDEX = 50000, RR_K = 6, RR_KEEP = 3, RR_MS = 30;
  var RR_C = [
    { t: 'Friday lunch schedule', bi: 0.82, x: 0.08 },
    { t: 'Dog-friendly parks nearby', bi: 0.80, x: 0.21 },
    { t: 'Dogs at work on Fridays', bi: 0.78, x: 0.96 },
    { t: 'Office badge rules', bi: 0.74, x: 0.35 },
    { t: 'Pet insurance', bi: 0.71, x: 0.12 },
    { t: 'Dog Friday sign-up form', bi: 0.69, x: 0.88 }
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
    level: 'mid', id: 'reranking', title: 'Reranking', pillar: 'Retrieval', file: 'rerank.py',
    tag: 'Retrieve many candidates fast, then let a slower, sharper <b>cross-encoder</b> read each one with the question and <b>re-sort</b> them.',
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
      I('rg2-rr-ix', 560, 14, 'index: <b>' + RR_INDEX.toLocaleString('en-US') + '</b> chunks', { cls: 'label hidden' }) +
      I('rg2-rr-h0', 20, 48, 'stage 1 · <b>bi-encoder</b> · top ' + RR_K, { cls: 'label hidden' }) +
      I('rg2-rr-h1', 460, 48, 'stage 2 · <b>cross-encoder</b> · keep ' + RR_KEEP, { cls: 'label hidden' }) +
      range(RR_K).map(function (r) { return row('rg2-rr-l' + r, 20, RR_Y(r), 320, 'blue') + row('rg2-rr-r' + r, 460, RR_Y(r), 320, 'purple'); }).join('') +
      box('rg2-rr-x', 364, 72, 72, 224, '<span>cross<br>encoder<small>q + doc<br>read<br>together</small></span>', 'purple') +
      note('rg2-rr-c0', 20, 310, 370, 'rerank ' + RR_K + ' candidates: ' + RR_K + ' × ' + RR_MS + ' ms = <b>' + RR_SMALL + ' ms</b>', 'green') +
      note('rg2-rr-c1', 410, 310, 370, 'rerank all ' + RR_INDEX.toLocaleString('en-US') + ': ' + RR_INDEX.toLocaleString('en-US') + ' × ' + RR_MS + ' ms = <b>' + RR_ALL_MIN + ' min</b>', 'red') +
      note('rg2-rr-ans', 20, 350, 760, '<b>✓</b> Yes, on Fridays, if you sign up first [c2, c5].', 'green', 'rg2-big') +
      moral('rg2-rr-moral', 'Retrieve wide and fast, then rerank a few carefully'),
    steps: [
      { line: [15], say: 'An HR bot at Acme gets this question. The handbook index holds <b>' + RR_INDEX.toLocaleString('en-US') + '</b> chunks.', run: function (a) {
        a.show('rg2-rr-q rg2-rr-ix');
      }, wait: 2600 },
      { line: [3, 4, 5, 16], say: '<b>Stage 1</b>: embed the question once and take the ' + RR_K + ' nearest chunks. Doc vectors were computed in advance, so this takes milliseconds.', run: function (a) {
        a.show('rg2-rr-h0'); rrFillL(a);
        rrL.forEach(function (id, r) { a.later(150 * r, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [0, 5], say: 'But the order is rough. Question and doc were embedded <b>separately</b>, so “Friday” and “office” pulled a lunch schedule to #1. The real policy is only #3.', run: function (a) {
        a.show(rrL); rrL.forEach(function (id) { tone(a, id, 'blue'); });
        tone(a, 'rg2-rr-l0', 'red'); tone(a, 'rg2-rr-l2', 'amber'); tone(a, 'rg2-rr-l5', 'amber');
      }, wait: 3400 },
      { line: [1, 7, 8, 9, 10], say: '<b>Stage 2</b>: a <b>cross-encoder</b> reads the question and one doc <b>together</b> and scores how well the doc answers it. One call per candidate.', run: function (a) {
        rrL.forEach(function (id) { tone(a, id, 'blue'); });
        a.show('rg2-rr-x rg2-rr-h1'); a.draw('rg2-rr-w0');
        rrL.forEach(function (id, r) { a.later(140 * r, function () { a.send(id, 'rg2-rr-x', 'c' + r); }); });
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'New scores, new order. The two Dog Friday docs jump to the top; the lunch schedule falls to the bottom.', run: function (a) {
        a.show('rg2-rr-x rg2-rr-h1'); a.draw('rg2-rr-w0 rg2-rr-w1');
        rrFillR(a, true); rrKeep(a, false);
        rrR.forEach(function (id, r) { a.later(150 * r, function () { a.spawn(id, 'rg2-rr-x'); }); });
      }, wait: 3400 },
      { line: [13, 17], say: 'Keep only the top <b>' + RR_KEEP + '</b>. A short, well-ordered context helps the LLM: it reads the best evidence first and less noise.', run: function (a) {
        a.show(rrR); rrFillR(a, true); rrKeep(a, true);
      }, wait: 3000 },
      { line: [9, 10], say: 'Why not cross-encode everything? It costs one model call <b>per doc</b>: ' + RR_SMALL + ' ms for ' + RR_K + ' candidates, but ' + RR_ALL_MIN + ' minutes for the whole index.', run: function (a) {
        a.show('rg2-rr-c0');
        a.later(500, function () { a.show('rg2-rr-c1'); });
      }, wait: 3400 },
      { line: [18], say: 'The LLM answers from the top ' + RR_KEEP + ' and cites them. Both the rule and the sign-up step make it in.', run: function (a) {
        a.show('rg2-rr-c0 rg2-rr-c1 rg2-rr-ans');
      }, wait: 3000 },
      { line: [16, 17], say: 'In practice: retrieve 20–100 candidates with hybrid search, rerank, keep 3–8.', run: function (a) {
        a.show('rg2-rr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Query rewriting & expansion ======================= */
  /* toy 2-D embedding map; distances are Euclidean in this map. Relevant docs: A, B, C (indexes 0..2). */
  var QR_D = [
    { k: 'A', t: 'Session timeout', p: [8.0, 7.0] },
    { k: 'B', t: 'Stay signed in', p: [7.2, 8.4] },
    { k: 'C', t: 'Auto sign-out', p: [5.6, 6.4] },
    { k: 'D', t: 'Logging levels', p: [2.2, 2.6] },
    { k: 'E', t: 'Log files', p: [1.2, 4.2] },
    { k: 'F', t: 'Invoices', p: [8.8, 1.4] },
    { k: 'G', t: '2-step codes', p: [3.6, 8.2] },
    { k: 'H', t: 'Export data', p: [4.6, 3.4] }
  ];
  var QR_REL = [0, 1, 2], QR_KN = 3;
  /* methods: each has one or more query points */
  var QR_M = [
    { q: ['it keeps logging me out lol'], p: [[2.8, 3.8]], calls: 0 },
    { q: ['how to stop being signed out'], p: [[5.4, 7.2]], calls: 1 },
    { q: ['session timeout length', 'stay signed in option', 'signed out after password change'], p: [[7.8, 6.4], [6.0, 7.4], [5.0, 6.0]], calls: 1 },
    { q: ['“Your session ends after 30 idle minutes. Tick <i>Stay signed in</i> to…”'], p: [[7.4, 7.6]], calls: 1 }
  ];
  var QR_NAMES = ['1 · raw query', '2 · rewrite', '3 · multi-query', '4 · HyDE'];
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
        multi ? m.score[r] + ' votes' : 'd ' + m.score[r].toFixed(2), good ? '✓' : '✗');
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
    level: 'mid', id: 'query-rewriting', title: 'Query Rewriting & Expansion', pillar: 'Retrieval', file: 'rewrite.py',
    tag: 'Users type vague questions. Let the LLM <b>rewrite</b> them, ask <b>several</b> versions, or write a <b>fake answer</b> (HyDE) to search with.',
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
      I('rg2-qr-map', 20, 40, '<span class="region-l">embedding map (toy 2-D)</span>', { w: 420, h: 346, cls: 'region hidden' }) +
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
      }).join('') + '<div class="rg2-lgn"><b class="rg2-g">●</b> useful</div>', { w: 124, cls: 'rg2-legend hidden' }) +
      I('rg2-qr-mc', 460, 34, '<div class="hd" id="rg2-qr-mh">–</div><div class="rg2-qt" id="rg2-qr-mq">–</div>', { w: 320, h: 90, cls: 'card purple hidden' }) +
      range(QR_KN).map(function (r) { return row('rg2-qr-h' + r, 460, 130 + 34 * r, 320, 'gray'); }).join('') +
      I('rg2-qr-th', 460, 236, 'useful docs in top ' + QR_KN, { cls: 'label hidden' }) +
      QR_M.map(function (m, k) {
        return I('rg2-qr-t' + k, 460, 258 + 30 * k, '<span class="rg2-tn">' + QR_NAMES[k] + '</span><b>' + m.rel + ' / ' + QR_KN + '</b>' +
          '<small id="rg2-qr-t' + k + 'c" class="hidden">+' + m.calls + ' LLM call' + (m.calls === 1 ? '' : 's') +
          (m.p.length > 1 ? ', ' + m.p.length + ' searches' : '') + '</small>', { w: 320, h: 26, cls: 'rg2-trow gray hidden' });
      }).join('') +
      note('rg2-qr-warn', 20, 354, 420, '<b>Note:</b> the fake answer may be wrong. Use it to search, never show it.', 'amber') +
      moral('rg2-qr-moral', 'Search with what the answer looks like, not what the user typed'),
    steps: [
      { line: [1], say: 'Each dot is a help article, placed by its embedding. Close dots mean similar text. The useful ones for our user are <b>A</b>, <b>B</b> and <b>C</b>.', run: function (a) {
        a.show('rg2-qr-map rg2-qr-rel'); a.show(qrDots);
        qrDots.forEach(function (id, i) { tone(a, id, QR_REL.indexOf(i) !== -1 ? 'green' : 'gray'); });
      }, wait: 3000 },
      { line: [3, 4], say: 'The user types <b>it keeps logging me out lol</b>. Its embedding lands near articles about <b>logging</b> and log files: <b>0</b> useful hits.', run: function (a) {
        qrMethod(a, 0); qrTable(a, 0, false); a.show('rg2-qr-th');
      }, wait: 3400 },
      { line: [6, 7], say: '<b>Rewrite</b>: one LLM call turns chat into a clear search query. Now it lands near sign-in topics: ' + QR_M[1].rel + ' of ' + QR_KN + ' useful.', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 1); qrTable(a, 1, false);
      }, wait: 3400 },
      { line: [9, 11, 12], say: '<b>Multi-query</b>: ask for ' + QR_M[2].p.length + ' different phrasings and search each one. Each covers a different part of the topic.', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 2); qrTable(a, 1, false); a.hide(qrHits);
      }, wait: 3400 },
      { line: [10, 13, 14, 15], say: 'Merge the result lists by votes (or with RRF). ' + QR_D[2].k + ' was found by all ' + QR_M[2].p.length + ' queries. All ' + QR_KN + ' top hits are useful.', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 2); qrTable(a, 2, false);
      }, wait: 3400 },
      { line: [17, 18], say: '<b>HyDE</b> (hypothetical document embeddings): the LLM writes a short <b>fake answer</b>. An answer looks like the article, so it lands right next to A and B.', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 3); qrTable(a, 3, false);
      }, wait: 3600 },
      { line: [6, 9, 17], say: 'Each trick costs an extra LLM call before search starts, and multi-query also runs more searches. Use them when the raw query is not good enough.', run: function (a) {
        a.show('rg2-qr-th'); qrMethod(a, 3); qrTable(a, 3, true);
      }, wait: 3400 },
      { line: [19, 20], say: 'The fake answer may contain made-up facts. It is used only to find real articles; the final answer comes from those articles.', run: function (a) {
        a.show('rg2-qr-warn');
      }, wait: 3200 },
      { line: [20], say: 'Rewriting fixes the gap between how people ask and how documents are written.', run: function (a) {
        a.show('rg2-qr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Grounded answers & citations ======================= */
  var GA_SRC = [
    { t: 'New staff get <span id="rg2-ga-k0">20 vacation days</span> per year, from their first month.', sc: 0.86 },
    { t: 'Up to <span id="rg2-ga-k1">5 unused days carry over</span> to next year. The rest expire on 31 March.', sc: 0.79 },
    { t: 'The office is closed on public holidays.', sc: 0.52 }
  ];
  /* the model's draft: each claim cites one source; ok = the cited source really says it (checked by hand, as data) */
  var GA_CL = [
    { t: 'New staff get 20 vacation days a year.', cite: 1, ok: true },
    { t: 'Up to 5 unused days carry over.', cite: 2, ok: true },
    { t: 'Unused days are paid out in cash.', cite: 2, ok: false }
  ];
  var GA_MIN = 0.5;
  var GA_NO = [0.31, 0.27, 0.22];   /* top scores for the second question */
  var GA_NO_T = ['Parental leave: 16 weeks on full pay.', 'Unpaid leave needs your manager’s approval.', 'Each person has a yearly training budget.'];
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
    a.text('rg2-ga-cnt', 'supported: <b>' + GA_CL.slice(0, n).filter(function (c) { return c.ok; }).length + ' / ' + n + '</b> claims checked');
  };
  var gaFocus = function (a, src, key) {
    gaSrc.forEach(function (id, i) { a.rm(id, 'glow'); if (i === src) a.add(id, 'glow'); });
    ['rg2-ga-k0', 'rg2-ga-k1'].forEach(function (id, k) { if (k === key) a.add(id, 'rg2-hit'); else a.rm(id, 'rg2-hit'); });
  };
  var gaQ1 = function (a) {
    a.text('rg2-ga-q', 'Q: <b>How many vacation days do new staff get, and do they carry over?</b>');
  };

  S.push({
    level: 'mid', id: 'grounded-answers', title: 'Grounded Answers & Citations', pillar: 'Generation', file: 'grounded.py',
    tag: 'Number the sources, make the model <b>cite</b> them, <b>check</b> each claim against its source, and say <b>“I don’t know”</b> when retrieval finds nothing.',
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
      I('rg2-ga-sh', 20, 46, 'retrieved <b>sources</b>', { cls: 'label hidden' }) +
      GA_SRC.map(function (s, i) {
        return I('rg2-ga-s' + i, 20, 68 + 64 * i, '<b class="rg2-n">[' + (i + 1) + ']</b><span class="rg2-st" id="rg2-ga-s' + i + 't">' + s.t +
          '</span><b class="rg2-ss" id="rg2-ga-s' + i + 's">' + s.sc.toFixed(2) + '</b>', { w: 330, h: 56, cls: 'rg2-src blue hidden' });
      }).join('') +
      I('rg2-ga-ah', 382, 46, 'model’s <b>draft</b> answer', { cls: 'label hidden' }) +
      GA_CL.map(function (c, i) {
        return I('rg2-ga-c' + i, 382, 68 + 64 * i, '<span class="rg2-ct">' + c.t + ' <b class="rg2-cite">[' + c.cite + ']</b></span><b class="rg2-mk" id="rg2-ga-c' + i + 'm"></b>',
          { w: 398, h: 56, cls: 'rg2-claim gray hidden' });
      }).join('') +
      note('rg2-ga-rules', 20, 266, 760, '<b>prompt rules:</b> answer only from the sources · cite each claim as [n] · if it is not there, say you don’t know', 'purple') +
      I('rg2-ga-cnt', 382, 308, '–', { w: 398, cls: 'rg2-cnt hidden' }) +
      I('rg2-ga-fin', 20, 300, '<div class="hd">✓ answer shown to the user</div><div class="rg2-txt">New staff get 20 vacation days a year <b class="rg2-cite">[1]</b>. Up to 5 unused days carry over <b class="rg2-cite">[2]</b>.</div>',
        { w: 760, cls: 'card green hidden' }) +
      I('rg2-ga-thr', 20, 300, '<span class="rg2-bl">top score</span><span class="rg2-bar rg2-thb"><i id="rg2-ga-tb"></i><em style="left:' + pct(GA_MIN) + '"></em></span>' +
        '<b class="rg2-bv" id="rg2-ga-tv">–</b><span class="rg2-bl">min ' + GA_MIN.toFixed(2) + '</span>', { w: 760, h: 34, cls: 'rg2-prow red hidden' }) +
      I('rg2-ga-no', 382, 68, '<div class="hd">✓ honest answer</div><div class="rg2-txt"><b>“Not in the handbook.”</b><br>None of the sources is close enough, so the bot says so instead of guessing. Better than a confident wrong answer.</div>', { w: 398, cls: 'card green hidden' }) +
      moral('rg2-ga-moral', 'Every claim needs a source, and no source means no answer'),
    steps: [
      { line: [13, 16, 17], say: 'Acme’s HR bot retrieves three chunks for the question and gives each a <b>number</b>.', run: function (a) {
        gaQ1(a); a.show('rg2-ga-q rg2-ga-sh'); a.show(gaSrc);
      }, wait: 2800 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'The prompt has strict rules: use <b>only</b> these sources, <b>cite</b> each claim, and admit when the answer is missing.', run: function (a) {
        a.show('rg2-ga-rules');
      }, wait: 3000 },
      { line: [18], say: 'The model writes a draft with a citation after each claim. It looks confident. Is every claim true to its source?', run: function (a) {
        a.show('rg2-ga-ah'); a.draw('rg2-ga-w');
        gaCl.forEach(function (id, i) { a.later(250 * i, function () { a.show(id); }); });
        gaVerdict(a, 0); a.show('rg2-ga-cnt');
      }, wait: 3000 },
      { line: [9, 10, 19, 20], say: 'Check claim 1 against source [1]: “20 vacation days” is there. <b>Supported.</b>', run: function (a) {
        a.show(gaCl); gaFocus(a, 0, 0); gaVerdict(a, 1);
      }, wait: 2800 },
      { line: [9, 10, 19, 20], say: 'Claim 2 against source [2]: “5 unused days carry over”. <b>Supported.</b>', run: function (a) {
        gaFocus(a, 1, 1); gaVerdict(a, 2);
      }, wait: 2800 },
      { line: [9, 10, 19, 20], say: 'Claim 3 also cites [2], but [2] never says days are <b>paid out</b>. The model filled a gap from habit. <b>Not supported</b>: drop it.', run: function (a) {
        gaFocus(a, 1, -1); gaVerdict(a, 3);
        a.flash('rg2-ga-c2', 'shake');
      }, wait: 3600 },
      { line: [21], say: 'The user sees only supported claims, each with a link to its source: ' + GA_OK + ' of ' + GA_CL.length + ' kept.', run: function (a) {
        gaFocus(a, -1, -1); gaVerdict(a, 3);
        a.hide('rg2-ga-rules'); a.show('rg2-ga-fin');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'A new question: <b>Do we get paid sabbaticals?</b> The best match scores only ' + GA_NO[0].toFixed(2) + ', below ' + GA_MIN.toFixed(2) + '. The bot says so instead of guessing.', run: function (a) {
        a.text('rg2-ga-q', 'Q: <b>Do we get paid sabbaticals?</b>');
        a.hide('rg2-ga-fin rg2-ga-cnt rg2-ga-ah rg2-ga-w rg2-ga-rules'); a.rm('rg2-ga-w', 'drawn'); a.hide(gaCl);
        gaFocus(a, -1, -1);
        gaSrc.forEach(function (id, i) { tone(a, id, 'gray'); a.text(id + 's', GA_NO[i].toFixed(2)); a.text(id + 't', GA_NO_T[i]); });
        a.show('rg2-ga-thr'); a.css('rg2-ga-tb', 'width', pct(GA_NO[0])); a.text('rg2-ga-tv', GA_NO[0].toFixed(2));
        a.later(600, function () { a.show('rg2-ga-no'); });
      }, wait: 3800 },
      { line: [14, 19], say: 'Grounding = sources in, citations out, claims checked, and an honest “I don’t know”.', run: function (a) {
        a.show('rg2-ga-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hybrid-search': {
      facts: [
        ['BM25', 'Keyword scoring: for each query word, idf (rarer = more weight) × a term-frequency part that saturates (k1) and is normalised by doc length (b)'],
        ['Dense retrieval', 'Embeddings compare meaning, so paraphrases and other word forms match; exact codes, names and rare terms often do not'],
        ['RRF', '<code>score(d) = Σ 1 / (k + rank)</code> over every list d appears in; k = 60 is the usual default'],
        ['Weighted fusion', 'The alternative: normalise each score to 0–1 and add them with weights (e.g. 0.3 keyword + 0.7 vector). Needs tuning per dataset']
      ],
      pitfalls: [
        'Adding raw BM25 and cosine scores: they use different scales, so one method silently dominates.',
        'Running keyword search without the same text cleaning as the index (case, accents, word forms), so exact matches still fail.',
        'Fusing very short lists: if each retriever returns only 3 docs, there is little overlap for RRF to reward.'
      ],
      uses: [
        'Help centres and support bots where users type error codes, product names and SKUs.',
        'Legal and medical search, where exact terms matter as much as meaning.',
        'Code and log search, mixing identifiers with natural-language questions.'
      ],
      interview: [
        { q: 'Why combine keyword and vector search?', a: 'They fail in different ways. Keyword search misses synonyms and other word forms; vector search blurs exact tokens such as codes and names. Hybrid search gets both kinds of match.' },
        { q: 'How does reciprocal rank fusion work, and why use it?', a: 'Each list contributes 1 / (k + rank) for every doc it contains, and the sums are sorted. It only needs ranks, so you do not have to calibrate the different score scales of the retrievers.' },
        { q: 'What do the k1 and b parameters in BM25 do?', a: 'k1 controls how quickly repeated words stop adding score (saturation). b controls how much long documents are penalised relative to the average length.' }
      ]
    },

    'reranking': {
      facts: [
        ['Bi-encoder', 'Embeds query and document separately; doc vectors are precomputed, so search over millions takes milliseconds'],
        ['Cross-encoder', 'Reads query and document together in one model pass and outputs a relevance score. More accurate, but one call per pair'],
        ['Two stages', 'Retrieve 20–100 candidates (hybrid search), rerank them, keep the top 3–8 for the prompt'],
        ['LLM as reranker', 'An LLM can also score or sort candidates with a rubric. Slower and pricier than a small cross-encoder, but needs no special model']
      ],
      pitfalls: [
        'Reranking a candidate list that never contained the right doc: reranking can only re-order, not find. Measure recall of stage 1 first.',
        'Reranking too many candidates and blowing the latency budget.',
        'Keeping too many chunks after reranking; long contexts bury the best evidence.'
      ],
      uses: [
        'HR, legal and policy bots where many chunks share the same words but only one answers the question.',
        'E-commerce search: retrieve broadly, then rerank by fit to the query.',
        'Any RAG system where the answer is often in the top 20 but not the top 3.'
      ],
      interview: [
        { q: 'Why not use a cross-encoder for the whole search?', a: 'It must run once per (query, doc) pair at query time, and nothing can be precomputed. Over a large corpus that takes minutes. So we use it only on a short candidate list.' },
        { q: 'Why is a cross-encoder more accurate than a bi-encoder?', a: 'Its attention sees query and document tokens together, so it can check whether the doc actually answers the question, instead of comparing two separate summary vectors.' },
        { q: 'How would you choose how many candidates to rerank?', a: 'Measure recall@k of the first stage for different k and the reranker latency per doc, then pick the smallest k that captures most relevant docs within the latency budget.' }
      ]
    },

    'query-rewriting': {
      facts: [
        ['Rewrite', 'One LLM call turns chatty or vague input into a clear search query; also resolves references like “it” from chat history'],
        ['Multi-query', 'Generate several phrasings, search each, and fuse the results (votes or RRF) for better coverage'],
        ['HyDE', 'Hypothetical Document Embeddings: embed a fake answer, because answers look more like documents than questions do'],
        ['Decomposition', 'Split a compound question into sub-questions and retrieve for each one']
      ],
      pitfalls: [
        'Showing the HyDE fake answer, or letting its made-up facts leak into the final answer.',
        'Rewrites that drop key terms (error codes, product names). Keep the original query in the mix too.',
        'Paying for rewrites on every query, even clear ones. Many systems rewrite only when the first search scores poorly.'
      ],
      uses: [
        'Chat assistants where follow-up questions depend on earlier turns (“and for part-time staff?”).',
        'Consumer search with slang, typos and very short queries.',
        'Research tools that break a broad question into parts.'
      ],
      interview: [
        { q: 'What is HyDE and why does it help?', a: 'The LLM writes a hypothetical answer, and you search with its embedding instead of the question’s. Answers share vocabulary and style with real documents, so they land closer to them in embedding space.' },
        { q: 'What are the costs of query rewriting?', a: 'Extra LLM calls before retrieval add latency and cost, and multi-query adds searches. Rewrites can also drift from the user’s intent, so evaluate them.' },
        { q: 'How do you combine results from several rewritten queries?', a: 'Merge the ranked lists with reciprocal rank fusion or by counting how many queries found each document, then take the top k.' }
      ]
    },

    'grounded-answers': {
      facts: [
        ['Grounding', 'Every claim in the answer comes from a retrieved source, not from the model’s memory'],
        ['Numbered sources', 'Put ids like [1], [2] in the prompt so the model can cite them and the UI can link to them'],
        ['Citation check', 'After generation, verify each claim against its cited source (string match, an LLM judge, or an entailment model) and drop or flag unsupported ones'],
        ['Abstain', 'If the best retrieval score is below a threshold, answer “I don’t know” instead of guessing']
      ],
      pitfalls: [
        'Trusting a citation just because it is there: models cite a real source for a claim that source does not make.',
        'Setting the abstain threshold without data; too high refuses good questions, too low lets guesses through.',
        'Long contexts full of loosely related chunks, which invite the model to mix facts.'
      ],
      uses: [
        'HR, legal and compliance assistants where a wrong answer has real cost.',
        'Customer support answers that link to the help article they came from.',
        'Internal search tools where users must be able to check the source.'
      ],
      interview: [
        { q: 'How do you reduce hallucinations in a RAG answer?', a: 'Instruct the model to answer only from numbered sources and cite them, keep the context small and relevant, check each claim against its cited source after generation, and abstain when retrieval finds nothing good.' },
        { q: 'How can you verify a citation automatically?', a: 'For each claim, ask a judge model (or an entailment model) whether the cited passage supports it. Simple cases can use exact matching of numbers and key phrases.' },
        { q: 'When should a RAG system say “I don’t know”?', a: 'When retrieval returns nothing above a tuned relevance threshold, or the checker finds no supported claims. An honest refusal is better than a confident guess.' }
      ]
    }
  });
})();
