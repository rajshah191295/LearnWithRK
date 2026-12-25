/* Vector Databases track: Intermediate lessons (level 'mid'): ANN indexes (IVF, HNSW), recall vs speed,
 * metadata filtering, hybrid search with BM25. Uses the stage kit window.VDB from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state; numbers on stage come from fixed data and a check throws if they drift.
 * Benchmark figures are example numbers for a fictional 1M-vector index. Every class and id starts with vdb-b-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var V = window.VDB, fmt = V.fmt, range = V.range;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* ======================= 1. ANN indexes: IVF and HNSW ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 40, Y0 = 368, U = 34;
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    var P = [[1, 9], [2, 6], [3, 8], [4, 7], [5.4, 6], [8, 9], [9, 6], [7, 8], [1, 1], [2, 4], [4, 3], [3, 1], [6, 2], [8, 4], [9, 1], [7, 3]];
    var C = [[2.5, 7.5], [7.5, 7.5], [2.5, 2.5], [7.5, 2.5]];
    var Q = [4.6, 6.2];
    var CT = ['green', 'blue', 'amber', 'purple'];
    var d = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    var CELL = P.map(function (p) { var best = 0; C.forEach(function (c, j) { if (d(p, c) < d(p, C[best])) best = j; }); return best; });
    var CD = C.map(function (c) { return d(Q, c); });
    var bestIn = function (cells) {
      var b = -1;
      P.forEach(function (p, i) { if (cells.indexOf(CELL[i]) >= 0 && (b < 0 || d(Q, p) < d(Q, P[b]))) b = i; });
      return b;
    };
    var B1 = bestIn([0]), B2 = bestIn([0, 1]), TRUE = bestIn([0, 1, 2, 3]);
    var cnt = function (cells) { return C.length + CELL.filter(function (c) { return cells.indexOf(c) >= 0; }).length; };
    /* HNSW: layer 2 / layer 1 node sets, edges per layer, greedy path */
    var L2N = [14, 0], L1N = [14, 0, 7, 9, 15];
    var E0 = [[0, 2], [2, 3], [1, 2], [1, 3], [3, 4], [4, 7], [7, 5], [5, 6], [6, 7], [6, 13], [13, 15], [15, 12], [12, 14], [14, 13], [12, 10], [10, 11], [11, 8], [8, 9], [9, 1], [9, 10], [10, 4]];
    var PATH = [14, 0, 7, 4];
    var PD = PATH.map(function (i) { return d(Q, P[i]); });
    if (CELL.join('') !== '0000111122223333' || CD.map(function (v) { return v.toFixed(2); }).join() !== '2.47,3.18,4.25,4.70' ||
      B1 !== 3 || B2 !== 4 || TRUE !== 4 || d(Q, P[3]).toFixed(2) !== '1.00' || d(Q, P[4]).toFixed(2) !== '0.82' ||
      cnt([0]) !== 8 || cnt([0, 1]) !== 12 || PD.map(function (v) { return v.toFixed(2); }).join() !== '6.81,4.56,3.00,0.82' ||
      E0.filter(function (e) { return e.indexOf(4) >= 0; }).some(function (e) { return d(Q, P[e[0] === 4 ? e[1] : e[0]]) < PD[3]; }))
      throw new Error('ann-indexes: data');
    var dots = P.map(function (p, i) { return 'vdb-b-ai-p' + i; });
    var cens = C.map(function (c, i) { return 'vdb-b-ai-c' + i; });
    var crow = C.map(function (c, i) { return 'vdb-b-ai-r' + i; });
    var tiles = ['vdb-b-ai-t0', 'vdb-b-ai-t1', 'vdb-b-ai-t2'];
    var lays = ['vdb-b-ai-l2', 'vdb-b-ai-l1', 'vdb-b-ai-l0'];
    var e0 = E0.map(function (e, i) { return 'vdb-b-ai-e' + i; });
    var hops = ['vdb-b-ai-h0', 'vdb-b-ai-h1', 'vdb-b-ai-h2'];
    var qp = px(Q);
    var seg = function (id, i, j, cls) { var a = px(P[i]), b = px(P[j]); return K.wire(id, 'M ' + a[0] + ' ' + a[1] + ' L ' + b[0] + ' ' + b[1], { cls: cls, marker: cls.indexOf('thin') >= 0 ? 'none' : undefined }); };
    var cellTone = function (a) { P.forEach(function (p, i) { K.tone(a, dots[i], CT[CELL[i]]); }); };
    var ivf = 'vdb-b-ai-plane vdb-b-ai-q vdb-b-ai-bx vdb-b-ai-by ' + dots.join(' ') + ' ' + cens.join(' ');
    var probe = function (a, cells) {
      cellTone(a);
      P.forEach(function (p, i) { if (cells.indexOf(CELL[i]) < 0) a.add(dots[i], 'dim'); });
      C.forEach(function (c, j) { if (cells.indexOf(j) < 0) a.add(cens[j], 'dim'); });
      crow.forEach(function (id, j) { K.tone(a, id, cells.indexOf(j) >= 0 ? 'green' : 'gray'); });
    };
    var tileSet = function (a, np, n, best, tn) {
      a.text('vdb-b-ai-t0v', String(np)); a.text('vdb-b-ai-t1v', fmt('{0} of 16', n)); a.text('vdb-b-ai-t2v', best);
      K.tone(a, tiles[2], tn);
    };
    var paint = K.paint;

    S.push({
      level: 'mid', id: 'ann-indexes', title: 'ANN Indexes: IVF and HNSW', pillar: 'Indexing', file: 'ann.py',
      tag: 'Approximate nearest neighbour (<b>ANN</b>) indexes skip most vectors. <b>IVF</b> searches only the nearest clusters; <b>HNSW</b> walks a layered graph. Both trade a little recall for a lot of speed.',
      code: [
        '# Two ANN ideas on 16 toy vectors',
        'import math',
        'P = [(1, 9), (2, 6), (3, 8), (4, 7), (5.4, 6), (8, 9),',
        '     (9, 6), (7, 8), (1, 1), (2, 4), (4, 3), (3, 1),',
        '     (6, 2), (8, 4), (9, 1), (7, 3)]',
        'q = (4.6, 6.2)',
        '',
        '# IVF: file each vector under its nearest centroid',
        'C = [(2.5, 7.5), (7.5, 7.5), (2.5, 2.5), (7.5, 2.5)]',
        'near = lambda p: min(range(4), key=lambda j: math.dist(p, C[j]))',
        'lists = {j: [p for p in P if near(p) == j] for j in range(4)}',
        '',
        'def ivf_search(q, nprobe):',
        '    cells = sorted(range(4), key=lambda j: math.dist(q, C[j]))',
        '    cand = [p for j in cells[:nprobe] for p in lists[j]]',
        '    return min(cand, key=lambda p: math.dist(q, p))',
        '',
        'print(ivf_search(q, 1))  # (4, 7)   dist 1.00: missed',
        'print(ivf_search(q, 2))  # (5.4, 6) dist 0.82: found',
        '',
        '# HNSW: greedy walk, top layer down',
        'def greedy(start, graph, q):',
        '    cur = start',
        '    while True:',
        '        nxt = min(graph[cur] + [cur], key=lambda p: math.dist(q, p))',
        '        if nxt == cur:',
        '            return cur      # no closer neighbour: go down',
        '        cur = nxt'
      ].join('\n'),
      html: LL.svg(
        K.wire('vdb-b-ai-bx', 'M ' + px([5, 0])[0] + ' 22 L ' + px([5, 0])[0] + ' 380', { cls: 'vdb-w thin vdb-dash', marker: 'none' }) +
        K.wire('vdb-b-ai-by', 'M 28 ' + px([0, 5])[1] + ' L 392 ' + px([0, 5])[1], { cls: 'vdb-w thin vdb-dash', marker: 'none' }) +
        E0.map(function (e, i) { return seg(e0[i], e[0], e[1], 'vdb-w thin gray'); }).join('') +
        hops.map(function (id, h) { return seg(id, PATH[h], PATH[h + 1], 'vdb-w fat ' + ['purple', 'blue', 'green'][h]); }).join('') +
        K.wire('vdb-b-ai-w1', 'M ' + qp[0] + ' ' + qp[1] + ' L ' + px(P[3])[0] + ' ' + px(P[3])[1], { cls: 'vdb-w amber', marker: 'none' }) +
        K.wire('vdb-b-ai-w2', 'M ' + qp[0] + ' ' + qp[1] + ' L ' + px(P[4])[0] + ' ' + px(P[4])[1], { cls: 'vdb-w green', marker: 'none' })) +
        I('vdb-b-ai-plane', 20, 14, '<i class="vdb-ax x">dim 1 →</i><i class="vdb-ax y">↑ dim 2</i>', { w: 380, h: 372, cls: 'vdb-plane' }) +
        P.map(function (p, i) { var q = px(p); return I(dots[i], q[0], q[1], '', { cls: 'vdb-dot vdb-sm', tone: 'gray' }); }).join('') +
        C.map(function (c, i) { var q = px(c); return I(cens[i], q[0], q[1], '<b>c' + i + '</b>', { cls: 'vdb-dot vdb-cen up', tone: CT[i] }); }).join('') +
        I('vdb-b-ai-q', qp[0], qp[1], '<b>q</b>', { cls: 'vdb-dot vdb-q lft' }) +
        I('vdb-b-ai-ch', 430, 18, 'query → centroid distance', { cls: 'vdb-lbl' }) +
        crow.map(function (id, j) {
          return I(id, 430, 38 + j * 32, '<b class="vdb-chip ' + CT[j] + '">c' + j + '</b><span class="vdb-c g">' + fmt('cell {0}', j) + '</span><span class="vdb-c m r">' + CD[j].toFixed(2) + '</span>',
            { w: 350, h: 28, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        [['nprobe', '–'], ['distances computed', '16 of 16'], ['best match', '–']].map(function (t, i) {
          return I(tiles[i], [430, 526, 652][i], 176, '<i>' + t[0] + '</i><b>' + K.dyn(tiles[i] + 'v', t[1]) + '</b>', { w: [90, 120, 128][i], h: 64, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        [['layer 2', '2 nodes · long jumps'], ['layer 1', '5 nodes'], ['layer 0', 'all 16 nodes · short links']].map(function (t, i) {
          return I(lays[i], 430, 38 + i * 44, '<span class="vdb-c m" style="width:70px">' + t[0] + '</span><span class="vdb-c g">' + t[1] + '</span><span class="vdb-c m r">' + K.dyn(lays[i] + 'v', '') + '</span>',
            { w: 350, h: 36, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-ai-n', 430, 256, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-ai-moral', 'ANN indexes skip most vectors: much faster, but they can miss'),
      steps: [
        { line: [2, 3, 4, 5], say: 'Brute force would measure the query against <b>all 16</b> vectors. An <b>ANN index</b> organises them so a query can skip most, accepting a small chance of a miss.', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q vdb-b-ai-n ' + dots.join(' '));
          K.tone(a, 'vdb-b-ai-n', 'blue');
          a.text('vdb-b-ai-n', 'At 16 vectors scanning is free. At <b>100 million</b> it is not, so we index.');
        }, wait: 3600 },
        { line: [7, 8, 9, 10], say: '<b>IVF</b> (inverted file): k-means picks <b>4 centroids</b>, and every vector is filed in the list of its nearest centroid. The plane splits into <b>cells</b>.', run: function (a) {
          paint(a, ivf);
          cellTone(a);
        }, wait: 3600 },
        { line: [12, 13], say: 'A query first compares itself with the <b>4 centroids</b> only. Cell 0 is nearest (2.47), so it is the best place to look.', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch ' + crow.join(' '));
          cellTone(a);
          K.tone(a, crow[0], 'green');
        }, wait: 3400 },
        { line: [14, 15, 17], say: 'With <b>nprobe = 1</b> we scan just cell 0: 4 centroids + 4 vectors = <b>8 distances</b> instead of 16. Best found: (4, 7) at 1.00.', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w1 ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0]);
          tileSet(a, 1, cnt([0]), '(4, 7) <small>1.00</small>', 'amber');
        }, wait: 3600 },
        { line: [17], say: 'But the true nearest, (5.4, 6) at <b>0.82</b>, sits just across the border in <b>cell 1</b>. IVF missed it: recall for this query is <b>0</b>.', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w1 vdb-b-ai-n ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0]);
          a.rm(dots[TRUE], 'dim'); K.tone(a, dots[TRUE], 'red'); a.add(dots[TRUE], 'glow');
          tileSet(a, 1, cnt([0]), '(4, 7) <small>1.00</small>', 'red');
          K.tone(a, 'vdb-b-ai-n', 'red');
          a.text('vdb-b-ai-n', 'Queries near a <b>cell border</b> are where IVF misses. Its neighbours are filed in the next cell.');
        }, wait: 3800 },
        { line: [14, 18], say: 'Raise <b>nprobe to 2</b>: scan cells 0 and 1, 12 distances. Now (5.4, 6) is found. More probes = <b>higher recall</b>, more work.', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w2 ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0, 1]);
          a.add(dots[TRUE], 'glow');
          tileSet(a, 2, cnt([0, 1]), '(5.4, 6) <small>0.82</small>', 'green');
        }, wait: 3600 },
        { line: [20], say: '<b>HNSW</b> works differently: a graph where each vector links to near neighbours. A few vectors are also copied to <b>upper layers</b> with long links, like express trains.', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); a.add(dots[i], 'glow'); });
        }, wait: 3800 },
        { line: [21, 22, 23, 24, 25, 26, 27], say: 'Search is a <b>greedy walk</b>: start at the top, hop to whichever neighbour is closer to q, drop a layer when none is. Three hops: 6.81 → 4.56 → 3.00 → <b>0.82</b>.', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' ') + ' ' + hops.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); });
          K.tone(a, dots[TRUE], 'green'); a.add(dots[TRUE], 'glow');
          a.text(lays[0] + 'v', PD[0].toFixed(2) + ' → ' + PD[1].toFixed(2));
          a.text(lays[1] + 'v', '→ ' + PD[2].toFixed(2));
          a.text(lays[2] + 'v', '→ ' + PD[3].toFixed(2));
          K.tone(a, lays, 'green');
        }, wait: 4200 },
        { line: [24], say: 'Real HNSW keeps a list of the best <b>ef</b> candidates, not just one, so it can back out of dead ends. Bigger ef = <b>higher recall</b>, slower queries.', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q vdb-b-ai-n vdb-b-ai-moral ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' ') + ' ' + hops.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); });
          K.tone(a, dots[TRUE], 'green');
          a.text(lays[0] + 'v', PD[0].toFixed(2) + ' → ' + PD[1].toFixed(2));
          a.text(lays[1] + 'v', '→ ' + PD[2].toFixed(2));
          a.text(lays[2] + 'v', '→ ' + PD[3].toFixed(2));
          K.tone(a, lays, 'green');
          K.tone(a, 'vdb-b-ai-n', 'purple');
          a.text('vdb-b-ai-n', 'Knobs: IVF → <b>nlist</b>, <b>nprobe</b>. HNSW → <b>M</b> (links per node), <b>ef_construction</b>, <b>ef_search</b>.');
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 2. Recall vs speed ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var EXACT = [12, 7, 33, 5, 91, 40, 18, 64, 2, 77];
    var APPROX = [12, 7, 33, 91, 5, 40, 18, 64, 77, 58];
    var EF = [16, 32, 64, 128, 256], REC = [0.82, 0.91, 0.96, 0.985, 0.995], LAT = [0.6, 1.0, 1.8, 3.4, 6.5];
    var TARGET = 0.95, SLO = 5, BRUTE = 210;
    var HIT = APPROX.filter(function (x) { return EXACT.indexOf(x) >= 0; }).length;
    var OK = range(EF.length).filter(function (i) { return REC[i] >= TARGET && LAT[i] <= SLO; });
    var PICK = OK.sort(function (i, j) { return LAT[i] - LAT[j]; })[0];
    if (HIT !== 9 || EF[PICK] !== 64 || Math.round(BRUTE / LAT[PICK]) !== 117 || Math.round((REC[4] - REC[2]) * 1000) !== 35 ||
      (LAT[4] / LAT[2]).toFixed(1) !== '3.6') throw new Error('recall-vs-speed: data');
    var CX = function (ms) { return 64 + ms * 46; }, CY = function (r) { return 358 - (r - 0.8) / 0.2 * 196; };
    var ex = EXACT.map(function (x, i) { return 'vdb-b-rs-e' + i; });
    var ap = APPROX.map(function (x, i) { return 'vdb-b-rs-a' + i; });
    var rows = EF.map(function (e, i) { return 'vdb-b-rs-r' + i; });
    var pts = EF.map(function (e, i) { return 'vdb-b-rs-p' + i; });
    var SIDE = ['lft', 'lft', 'up', 'dn', 'lft'];
    var head = 'vdb-b-rs-l0 vdb-b-rs-l1 ' + ex.join(' ');
    var chart = 'vdb-b-rs-chart ' + pts.join(' ');
    var lines = 'vdb-b-rs-tl vdb-b-rs-sl vdb-b-rs-tlb vdb-b-rs-slb';
    var verdict = function (a) {
      EF.forEach(function (e, i) {
        var t = i === PICK ? 'green' : REC[i] < TARGET || LAT[i] > SLO ? 'red' : 'amber';
        K.tone(a, [rows[i], pts[i]], t);
      });
      a.add([rows[PICK], pts[PICK]], 'glow');
    };
    var bars = function (a) { EF.forEach(function (e, i) { a.css('vdb-b-rs-b' + i, 'width', (100 * LAT[i] / 7).toFixed(1) + '%'); }); };
    var paint = K.paint;

    S.push({
      level: 'mid', id: 'recall-vs-speed', title: 'Recall vs Speed', pillar: 'Tuning', file: 'tune.py',
      tag: '<b>Recall@k</b> = the share of the true top-k that the index returns. Measure it against brute force on a golden query set, then pick the <b>cheapest setting</b> that meets your target.',
      code: [
        '# Tuning an HNSW index · example benchmark, 1M vectors',
        'def recall_at_k(exact, approx, k=10):',
        '    return len(set(exact[:k]) & set(approx[:k])) / k',
        '',
        'exact = [12, 7, 33, 5, 91, 40, 18, 64, 2, 77]  # brute force',
        'approx = [12, 7, 33, 91, 5, 40, 18, 64, 77, 58]  # index',
        'print(recall_at_k(exact, approx))   # 0.9',
        '',
        '# averaged over a golden set of 500 queries',
        'RUNS = {  # ef_search: (recall@10, p95 ms)',
        '    16: (0.82, 0.6),',
        '    32: (0.91, 1.0),',
        '    64: (0.96, 1.8),',
        '    128: (0.985, 3.4),',
        '    256: (0.995, 6.5)}',
        'TARGET, SLO_MS = 0.95, 5.0',
        'ok = [ef for ef, (r, ms) in RUNS.items()',
        '      if r >= TARGET and ms <= SLO_MS]',
        'best = min(ok, key=lambda ef: RUNS[ef][1])',
        'print(best, RUNS[best])          # 64 (0.96, 1.8)',
        '',
        'BRUTE_MS = 210                   # exact, recall 1.0',
        'print(round(BRUTE_MS / RUNS[best][1]))  # 117'
      ].join('\n'),
      html: LL.svg(
        K.wire('vdb-b-rs-tl', 'M ' + CX(0) + ' ' + CY(TARGET) + ' L ' + CX(7) + ' ' + CY(TARGET), { cls: 'vdb-w green thin vdb-dash', marker: 'none' }) +
        K.wire('vdb-b-rs-sl', 'M ' + CX(SLO) + ' ' + CY(0.8) + ' L ' + CX(SLO) + ' ' + CY(1.0), { cls: 'vdb-w red thin vdb-dash', marker: 'none' })) +
        I('vdb-b-rs-l0', 20, 24, 'exact', { cls: 'vdb-lbl', w: 50 }) +
        I('vdb-b-rs-l1', 20, 58, 'index', { cls: 'vdb-lbl', w: 50 }) +
        EXACT.map(function (x, i) { return I(ex[i], 74 + i * 34, 18, String(x), { cls: 'vdb-chip vdb-b-id', tone: 'gray' }); }).join('') +
        APPROX.map(function (x, i) { return I(ap[i], 74 + i * 34, 52, String(x), { cls: 'vdb-chip vdb-b-id', tone: 'gray' }); }).join('') +
        I('vdb-b-rs-rec', 20, 88, fmt('recall@10 = <b>{0} / 10 = {1}</b>', HIT, (HIT / 10).toFixed(2)), { cls: 'label' }) +
        I('vdb-b-rs-chart', 20, 120, '<i class="vdb-ax x">p95 latency (ms) →</i><i class="vdb-ax y">↑ recall@10</i>', { w: 390, h: 266, cls: 'vdb-plane' }) +
        EF.map(function (e, i) { return I(pts[i], CX(LAT[i]), CY(REC[i]), '<b>ef ' + e + '</b>', { cls: 'vdb-dot ' + SIDE[i], tone: 'blue' }); }).join('') +
        I('vdb-b-rs-tlb', CX(5.1), CY(TARGET) + 4, 'target 0.95', { cls: 'label' }) +
        I('vdb-b-rs-slb', CX(SLO) + 4, CY(0.8) - 20, 'SLO 5 ms', { cls: 'label' }) +
        I('vdb-b-rs-th', 430, 18, '<span class="vdb-c" style="width:64px">ef_search</span><span class="vdb-c r" style="width:66px">recall@10</span>' +
          '<span class="vdb-c r" style="width:56px">p95 ms</span><span class="vdb-c g">latency</span>', { w: 350, h: 18, cls: 'vdb-row vdb-head' }) +
        EF.map(function (e, i) {
          return I(rows[i], 430, 40 + i * 36, '<span class="vdb-c m" style="width:64px">' + e + '</span><span class="vdb-c m r" style="width:66px">' + REC[i].toFixed(3) + '</span>' +
            '<span class="vdb-c m r" style="width:56px">' + LAT[i].toFixed(1) + '</span><span class="vdb-c g">' + K.bar('vdb-b-rs-b' + i) + '</span>', { w: 350, h: 32, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-rs-bf', 430, 224, '<span class="vdb-c m" style="width:64px">exact</span><span class="vdb-c m r" style="width:66px">1.000</span>' +
          '<span class="vdb-c m r" style="width:56px">' + BRUTE + '</span><span class="vdb-c g">' + fmt('{0}× slower', Math.round(BRUTE / LAT[PICK])) + '</span>', { w: 350, h: 32, cls: 'vdb-row', tone: 'red' }) +
        I('vdb-b-rs-n', 430, 270, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-rs-moral', 'Measure recall against exact search, then buy just enough of it'),
      steps: [
        { line: [4], say: 'Start with the <b>truth</b>: brute force gives the exact top-10 for a query. That is the answer key.', run: function (a) {
          paint(a, head);
        }, wait: 3200 },
        { line: [1, 2, 5, 6], say: 'The index returns its own top-10. <b>9 of the 10</b> true neighbours are there (order does not matter): <b>recall@10 = 0.90</b>.', run: function (a) {
          paint(a, head + ' ' + ap.join(' ') + ' vdb-b-rs-rec');
          APPROX.forEach(function (x, i) { K.tone(a, ap[i], EXACT.indexOf(x) >= 0 ? 'green' : 'red'); });
          EXACT.forEach(function (x, i) { K.tone(a, ex[i], APPROX.indexOf(x) >= 0 ? 'green' : 'red'); });
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: 'One query proves little. Average over a <b>golden set</b> of 500 real queries, for each setting of <b>ef_search</b>. Recall and p95 latency both rise.', run: function (a) {
          paint(a, head + ' ' + ap.join(' ') + ' vdb-b-rs-rec vdb-b-rs-th ' + rows.join(' '));
          APPROX.forEach(function (x, i) { K.tone(a, ap[i], EXACT.indexOf(x) >= 0 ? 'green' : 'red'); });
          EXACT.forEach(function (x, i) { K.tone(a, ex[i], APPROX.indexOf(x) >= 0 ? 'green' : 'red'); });
          a.later(200, function () { bars(a); });
        }, wait: 3600 },
        { line: [9, 10, 11, 12, 13, 14], say: 'Plot recall against latency: the classic <b>trade-off curve</b>. Each step right buys a little less recall.', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart);
          bars(a);
        }, wait: 3400 },
        { line: [15], say: 'Now set the bar from the product: recall at least <b>0.95</b> and p95 under <b>5 ms</b>. Good settings sit above the green line and left of the red one.', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
        }, wait: 3600 },
        { line: [16, 17, 18, 19], say: 'ef 16 and 32 miss the recall target; ef 256 breaks the latency SLO. ef 128 passes but costs more. The pick is <b>ef_search = 64</b>: 0.96 at 1.8 ms.', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
        }, wait: 4000 },
        { line: [21, 22], say: 'Compare with exact search: recall 1.000, but <b>210 ms</b>, about <b>117×</b> slower than ef 64. The index buys that speed with 4 points of recall.', run: function (a) {
          paint(a, 'vdb-b-rs-th vdb-b-rs-bf ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
        }, wait: 3800 },
        { line: [12, 14], say: 'Returns shrink at the top: from ef 64 to ef 256, recall gains only <b>3.5 points</b> while latency grows <b>3.6×</b>.', run: function (a) {
          paint(a, 'vdb-b-rs-th vdb-b-rs-bf vdb-b-rs-n ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
          K.tone(a, 'vdb-b-rs-n', 'amber');
          a.text('vdb-b-rs-n', 'Re-run this test when data grows or the model changes: the same ef can give lower recall on a bigger index.');
        }, wait: 3800 },
        { line: [0], say: 'Recall is a <b>product decision</b> as much as a technical one: decide the target, measure, and pay only for what you need.', run: function (a) {
          paint(a, 'vdb-b-rs-th vdb-b-rs-bf vdb-b-rs-moral ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Metadata filtering ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var N = 1000000, SH_JA = 0.2, SH_K = 0.001, KK = 10, OVER = 5, BRUTE_MAX = 10000;
    var TOP = [['doc-118', 'en', 0.91], ['doc-502', 'en', 0.90], ['doc-733', 'ja', 0.89], ['doc-090', 'en', 0.88], ['doc-641', 'en', 0.87],
      ['doc-215', 'en', 0.86], ['doc-377', 'en', 0.85], ['doc-804', 'ja', 0.84], ['doc-456', 'en', 0.84], ['doc-129', 'en', 0.83]];
    var FIL = [['doc-733', 0.89], ['doc-804', 0.84], ['doc-612', 0.82], ['doc-958', 0.81], ['doc-347', 0.80], ['doc-281', 0.79],
      ['doc-870', 0.79], ['doc-193', 0.78], ['doc-525', 0.77], ['doc-664', 0.76]];
    var POST = TOP.filter(function (r) { return r[1] === 'ja'; });
    var N_JA = Math.round(N * SH_JA), N_K = Math.round(N * SH_K);
    if (POST.length !== 2 || POST[0][0] !== FIL[0][0] || POST[1][0] !== FIL[1][0] || POST[0][2] !== FIL[0][1] || POST[1][2] !== FIL[1][1] ||
      OVER * KK * SH_JA !== 10 || N_JA !== 200000 || N_K !== 1000 || !(N_K <= BRUTE_MAX && N_JA > BRUTE_MAX) || FIL.length !== KK)
      throw new Error('metadata-filtering: data');
    var rows = TOP.map(function (r, i) { return 'vdb-b-mf-r' + i; });
    var tiles = ['vdb-b-mf-t0', 'vdb-b-mf-t1'];
    var post = function (a, mark) {
      TOP.forEach(function (r, i) {
        if (!mark) return;
        if (r[1] === 'ja') { K.tone(a, rows[i], 'green'); a.add(rows[i], 'glow'); } else { K.tone(a, rows[i], 'red'); a.add(rows[i], 'dim'); }
      });
    };
    var filtered = function (a) {
      FIL.forEach(function (r, i) {
        a.text(rows[i] + 'i', r[0]); a.text(rows[i] + 'l', 'ja'); a.text(rows[i] + 's', r[1].toFixed(2));
        K.tone(a, rows[i], 'green');
      });
    };
    var sel = ['vdb-b-mf-s0', 'vdb-b-mf-s1'];
    var selBars = function (a) { a.css('vdb-b-mf-s0b', 'width', '20%'); a.css('vdb-b-mf-s1b', 'width', '1.5%'); };
    var base = 'vdb-b-mf-q vdb-b-mf-rh ' + rows.join(' ');
    var paint = K.paint;

    S.push({
      level: 'mid', id: 'metadata-filtering', title: 'Metadata Filtering', pillar: 'Filtering', file: 'filters.py',
      tag: 'Real queries come with conditions: language, tenant, date, product. Filtering <b>after</b> the search can leave almost nothing; filter <b>during</b> the search, and pick the plan by how selective the filter is.',
      code: [
        '# PaperKite: Japanese help portal, 1,000,000 vectors',
        'N, K = 1_000_000, 10',
        'SHARE = {"lang=ja": 0.20, "product=K-200": 0.001}',
        '',
        '# post-filter: search first, filter after',
        'top10 = ["en", "en", "ja", "en", "en",',
        '         "en", "en", "ja", "en", "en"]',
        'post = [l for l in top10 if l == "ja"]',
        'print(len(post), "of", K)        # 2 of 10',
        'print(5 * K * SHARE["lang=ja"])  # over-fetch 50: ~10',
        '',
        '# filtered search: the filter runs inside the index',
        'BRUTE_MAX = 10_000               # example threshold',
        'def plan(f):',
        '    n = round(N * SHARE[f])',
        '    if n <= BRUTE_MAX:',
        '        return "scan the subset exactly", n',
        '    return "ANN with the filter applied", n',
        '',
        'print(plan("lang=ja"))        # ANN ..., 200000',
        'print(plan("product=K-200"))  # scan ..., 1000'
      ].join('\n'),
      html:
        I('vdb-b-mf-q', 20, 18, '<span class="vdb-b-q">“how do I cancel my plan?” · filter <code>lang = "ja"</code></span>', { w: 400 }) +
        I('vdb-b-mf-rh', 20, 50, '<span class="vdb-c" style="width:30px">#</span><span class="vdb-c" style="width:90px">id</span><span class="vdb-c" style="width:50px">lang</span><span class="vdb-c r g">score</span>',
          { w: 300, h: 16, cls: 'vdb-row vdb-head' }) +
        TOP.map(function (r, i) {
          return I(rows[i], 20, 70 + i * 31, '<span class="vdb-c m" style="width:30px">' + (i + 1) + '</span><span class="vdb-c m" style="width:90px">' + K.dyn(rows[i] + 'i', r[0]) + '</span>' +
            '<span class="vdb-c m" style="width:50px">' + K.dyn(rows[i] + 'l', r[1]) + '</span><span class="vdb-c m r g">' + K.dyn(rows[i] + 's', r[2].toFixed(2)) + '</span>',
            { w: 300, h: 27, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-mf-t0', 340, 70, '<i>results kept</i><b>' + K.dyn('vdb-b-mf-t0v', '10 of 10') + '</b>', { w: 140, h: 64, cls: 'vdb-tile', tone: 'gray' }) +
        I('vdb-b-mf-t1', 340, 144, '<i>Japanese docs</i><b>' + V.comma(N_JA) + '</b>', { w: 140, h: 64, cls: 'vdb-tile', tone: 'blue' }) +
        I('vdb-b-mf-p0', 500, 70, '<span class="vdb-b-pipe">ANN top-10<small>no filter</small></span>', { w: 110, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-b-mf-p1', 640, 70, '<span class="vdb-b-pipe">keep ja<small>afterwards</small></span>', { w: 140, cls: 'vdb-box', tone: 'red' }) +
        I('vdb-b-mf-p2', 500, 144, '<span class="vdb-b-pipe">lang = ja<small>' + V.comma(N_JA) + '</small></span>', { w: 110, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-b-mf-p3', 640, 144, '<span class="vdb-b-pipe">ANN top-10<small>inside the subset</small></span>', { w: 140, cls: 'vdb-box', tone: 'green' }) +
        LL.svg(K.wire('vdb-b-mf-w0', 'M 612 92 L 636 92', { cls: 'vdb-w' }) + K.wire('vdb-b-mf-w1', 'M 612 166 L 636 166', { cls: 'vdb-w green' })) +
        I('vdb-b-mf-s0', 340, 226, '<span class="vdb-c m" style="width:112px">lang = ja</span><span class="vdb-c g">' + K.bar('vdb-b-mf-s0b') + '</span><span class="vdb-c m r" style="width:186px">' +
          fmt('{0} · ANN + filter', V.comma(N_JA)) + '</span>', { w: 440, h: 32, cls: 'vdb-row', tone: 'blue' }) +
        I('vdb-b-mf-s1', 340, 264, '<span class="vdb-c m" style="width:112px">product = K-200</span><span class="vdb-c g">' + K.bar('vdb-b-mf-s1b') + '</span><span class="vdb-c m r" style="width:186px">' +
          fmt('{0} · exact scan', V.comma(N_K)) + '</span>', { w: 440, h: 32, cls: 'vdb-row', tone: 'amber' }) +
        I('vdb-b-mf-n', 340, 306, '–', { w: 440, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-mf-moral', 'Filter inside the search, not after it'),
      steps: [
        { line: [0, 1, 2], say: 'A user of the <b>Japanese</b> help portal asks a question. Only <b>20%</b> of the 1,000,000 articles are in Japanese, so the search needs a <b>filter</b>.', run: function (a) {
          paint(a, 'vdb-b-mf-q vdb-b-mf-t1');
        }, wait: 3400 },
        { line: [4, 5, 6], say: 'The simple way: run the ANN search for the top 10, ignoring the filter. The results look strong…', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0');
        }, wait: 3000 },
        { line: [7, 8], say: '…then <b>post-filter</b>: drop everything not in Japanese. Only <b>2 of 10</b> survive. The user sees two answers, though 200,000 Japanese articles exist.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0 vdb-b-mf-p1 vdb-b-mf-w0');
          post(a, true);
          a.set('vdb-b-mf-t0v', '2 of 10'); K.tone(a, 'vdb-b-mf-t0', 'red');
        }, wait: 3800 },
        { line: [9], say: 'Over-fetching 50 and filtering gives about 10 <b>on average</b> (50 × 20%), but some queries get fewer, and a rare filter gets <b>none</b>. It also wastes work.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0 vdb-b-mf-p1 vdb-b-mf-w0 vdb-b-mf-n');
          post(a, true);
          a.text('vdb-b-mf-t0v', '2 of 10'); K.tone(a, 'vdb-b-mf-t0', 'red');
          K.tone(a, 'vdb-b-mf-n', 'amber');
          a.text('vdb-b-mf-n', 'Over-fetching is a guess. The narrower the filter, the worse the guess.');
        }, wait: 3800 },
        { line: [11], say: '<b>Filtered search</b> applies the condition <b>inside</b> the index: only Japanese vectors can be returned. Now all <b>10 of 10</b> results are usable.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1');
          filtered(a);
          a.set('vdb-b-mf-t0v', '10 of 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
        }, wait: 3600 },
        { line: [11], say: 'Inside a graph index, non-matching vectors are still <b>walked through</b> as stepping stones but never returned. Inside IVF, the filter is checked while each list is scanned.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-n');
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 of 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          K.tone(a, 'vdb-b-mf-n', 'blue');
          a.text('vdb-b-mf-n', 'With very selective filters, a graph walk can struggle to find matching nodes, so engines switch plans.');
        }, wait: 3800 },
        { line: [12, 13, 14, 15, 16, 17, 19, 20], say: '<b>Selectivity</b> decides the plan. lang = ja keeps 200,000 vectors: use ANN with the filter. product = K-200 keeps only <b>1,000</b>: just scan them exactly.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 of 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          a.later(200, function () { selBars(a); });
        }, wait: 4000 },
        { line: [2], say: 'To find the subset fast, <b>index the filter fields</b> (often called a payload or metadata index). Without one, the filter itself becomes a full scan.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-n ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 of 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          selBars(a);
          K.tone(a, 'vdb-b-mf-n', 'purple');
          a.text('vdb-b-mf-n', 'Security filters (tenant, permissions) must be <b>exact and always on</b>. A missing filter is a data leak, not a ranking bug.');
        }, wait: 3800 },
        { line: [0], say: 'Treat filters as part of the query plan, not as a clean-up step after it.', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-moral ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 of 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          selBars(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Hybrid search with BM25 ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var DOCS = ['Fix for error E-4012 at checkout', 'Payment failed: card declined', 'Why my payment does not go through',
      'Error code list: E-4000 to E-4999', 'Paying with a gift card'];
    var BM = [0, 3, 4, 1];             /* keyword ranking (doc indexes); doc 2 has no matching term */
    var BMS = [12.4, 9.1, 3.2, 2.7];   /* example BM25 scores, same order */
    var VE = [1, 2, 0, 4, 3];          /* vector ranking */
    var VES = [0.86, 0.84, 0.81, 0.62, 0.58];
    var KR = 60;
    var RRF = DOCS.map(function (t, i) {
      var s = 0, b = BM.indexOf(i), v = VE.indexOf(i);
      if (b >= 0) s += 1 / (KR + b + 1);
      if (v >= 0) s += 1 / (KR + v + 1);
      return s;
    });
    var ORD = range(DOCS.length).sort(function (i, j) { return RRF[j] - RRF[i]; });
    if (ORD.join() !== '0,1,3,4,2' || RRF.map(function (s) { return (s * 1000).toFixed(2); }).join() !== '32.27,32.02,16.13,31.51,31.50')
      throw new Error('hybrid-search: data');
    var rows = DOCS.map(function (t, i) { return 'vdb-b-hs-r' + i; });
    var Y = function (r) { return 74 + r * 46; };
    var MAXR = RRF[ORD[0]];
    var vecFill = function (a) { VE.forEach(function (i, r) { a.text(rows[i] + 'v', '#' + (r + 1) + ' <small>' + VES[r].toFixed(2) + '</small>'); }); };
    var bmFill = function (a) {
      DOCS.forEach(function (t, i) { a.text(rows[i] + 'b', '–'); });
      BM.forEach(function (i, r) { a.text(rows[i] + 'b', '#' + (r + 1) + ' <small>' + BMS[r].toFixed(1) + '</small>'); });
    };
    var rrfFill = function (a) {
      DOCS.forEach(function (t, i) { a.text(rows[i] + 'f', (RRF[i] * 1000).toFixed(2)); a.css(rows[i] + 'x', 'width', (100 * RRF[i] / MAXR).toFixed(1) + '%'); });
    };
    var reorder = function (a) {
      ORD.forEach(function (i, r) { a.move(rows[i], 20, Y(r)); });
      ORD.slice(0, 2).forEach(function (i) { K.tone(a, rows[i], 'green'); });
    };
    var base = 'vdb-b-hs-q vdb-b-hs-h ' + rows.join(' ');
    var paint = K.paint;

    S.push({
      level: 'mid', id: 'hybrid-search', title: 'Hybrid Search with BM25', pillar: 'Retrieval', file: 'hybrid.py',
      tag: 'Keyword search (<b>BM25</b>) nails exact codes and names; vector search catches paraphrases. <b>Hybrid search</b> runs both and fuses the rankings, often with Reciprocal Rank Fusion (<b>RRF</b>).',
      code: [
        '# Hybrid search: fuse two rankings with RRF',
        'BM25 = ["d1", "d4", "d5", "d2"]        # keywords',
        'VEC = ["d2", "d3", "d1", "d5", "d4"]   # meaning',
        '',
        'def rrf(*rankings, k=60):',
        '    score = {}',
        '    for ranking in rankings:',
        '        for rank, doc in enumerate(ranking, start=1):',
        '            score[doc] = score.get(doc, 0) + 1 / (k + rank)',
        '    return sorted(score.items(), key=lambda kv: -kv[1])',
        '',
        'for doc, s in rrf(BM25, VEC):',
        '    print(doc, round(s * 1000, 2))',
        '# d1 32.27 · d2 32.02 · d4 31.51',
        '# d5 31.5 · d3 16.13'
      ].join('\n'),
      html:
        I('vdb-b-hs-q', 20, 16, '<span class="vdb-b-q">query: <code>error E-4012 when paying</code></span>', { w: 500 }) +
        I('vdb-b-hs-h', 20, 50, '<span class="vdb-c" style="width:290px">document</span><span class="vdb-c" style="width:92px">vector</span><span class="vdb-c" style="width:92px">BM25</span>' +
          '<span class="vdb-c r" style="width:70px">RRF ×1000</span><span class="vdb-c g"></span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        DOCS.map(function (t, i) {
          return I(rows[i], 20, Y(i), '<span class="vdb-c" style="width:290px"><b class="vdb-chip gray">d' + (i + 1) + '</b> ' + t + '</span>' +
            '<span class="vdb-c m" style="width:92px">' + K.dyn(rows[i] + 'v', '') + '</span><span class="vdb-c m" style="width:92px">' + K.dyn(rows[i] + 'b', '') + '</span>' +
            '<span class="vdb-c m r" style="width:70px">' + K.dyn(rows[i] + 'f', '') + '</span><span class="vdb-c g">' + K.bar(rows[i] + 'x') + '</span>',
            { w: 760, h: 38, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-hs-n', 20, 312, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-hs-moral', 'Keywords catch exact codes, vectors catch meaning: fuse them by rank'),
      steps: [
        { line: [0], say: 'A customer types an <b>error code</b> and a few words. Five help articles might match.', run: function (a) {
          paint(a, base);
        }, wait: 3000 },
        { line: [2], say: 'Vector search ranks by meaning: the “payment trouble” articles d2 and d3 come first. The exact code article d1 is only <b>#3</b>: embeddings blur rare tokens like <b>E-4012</b>.', run: function (a) {
          paint(a, base);
          vecFill(a);
          K.tone(a, rows[0], 'amber');
        }, wait: 3800 },
        { line: [1], say: '<b>BM25</b> scores exact terms, weighting rare ones (like E-4012) highly. d1 is <b>#1</b>. But d3 shares no word with the query, so BM25 <b>misses it</b>.', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a);
          K.tone(a, rows[0], 'green'); K.tone(a, rows[2], 'red');
        }, wait: 3800 },
        { line: [1, 2], say: 'How to combine them? The scores are on <b>different scales</b> (BM25 12.4 vs cosine 0.86), so adding them would be meaningless.', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a);
          K.tone(a, 'vdb-b-hs-n', 'amber');
          a.text('vdb-b-hs-n', 'BM25 scores have no fixed maximum; cosine stays within −1 to 1. Normalising them is possible but fragile.');
        }, wait: 3600 },
        { line: [4, 5, 6, 7, 8], say: '<b>Reciprocal Rank Fusion</b> uses only ranks: each list gives a document <b>1 / (60 + rank)</b>, and a list that misses it gives 0. Add them up.', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a);
          K.tone(a, 'vdb-b-hs-n', 'blue');
          a.text('vdb-b-hs-n', 'd1: 1/(60+1) from BM25 + 1/(60+3) from vectors = 0.01639 + 0.01587 = <b>0.03227</b>.');
        }, wait: 4000 },
        { line: [11, 12], say: 'Compute it for every document. Docs that rank well in <b>both</b> lists get the most; d3, found by one list only, gets half as much.', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a);
          a.later(200, function () { rrfFill(a); });
        }, wait: 3600 },
        { line: [9, 13, 14], say: 'Sort by the fused score: <b>d1</b> (exact code) and <b>d2</b> (best meaning) take the top two. Each method covered the other’s blind spot.', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a); rrfFill(a);
          reorder(a);
        }, wait: 3800 },
        { line: [4], say: 'k = 60 is a common default that flattens the gap between ranks. You can also <b>weight</b> one list, or send the fused top-50 to a <b>re-ranker</b>.', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a); rrfFill(a);
          reorder(a);
          K.tone(a, 'vdb-b-hs-n', 'purple');
          a.text('vdb-b-hs-n', 'Check the fused results on your golden set: hybrid usually helps with codes, names and product numbers.');
        }, wait: 3800 },
        { line: [0], say: 'Use both signals: keyword precision and semantic recall, fused by rank.', run: function (a) {
          paint(a, base + ' vdb-b-hs-moral');
          vecFill(a); bmFill(a); rrfFill(a);
          reorder(a);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ann-indexes': {
      facts: [['ANN', 'Approximate nearest neighbour search: fast, may miss some true neighbours'],
        ['IVF', 'Inverted file: k-means clusters; a query scans only the nprobe nearest lists'],
        ['nlist / nprobe', 'Number of clusters built / number of clusters searched per query'],
        ['HNSW', 'Hierarchical Navigable Small World: a layered proximity graph searched greedily'],
        ['M / ef_search', 'Links per node in HNSW / size of the candidate list kept during a search']],
      pitfalls: ['Building IVF centroids from a tiny or unrepresentative sample, so the cells are badly balanced.',
        'Leaving nprobe or ef_search at a default without measuring recall on your own data.',
        'Forgetting that HNSW keeps the graph in memory: links add real overhead per vector.'],
      uses: ['HNSW is a common default in vector databases and in pgvector for low-latency search.',
        'IVF (often with compression) suits very large collections where memory matters.',
        'Both are available in open-source libraries such as FAISS.'],
      interview: [{ q: 'Why can IVF miss the true nearest neighbour?', a: 'The neighbour may be filed in a cell that was not probed, typically when the query sits near a cell border. Raising nprobe reduces this.' },
        { q: 'What does ef_search control in HNSW?', a: 'How many candidates the search keeps while walking the graph; larger values raise recall and latency.' }]
    },
    'recall-vs-speed': {
      facts: [['Recall@k', '|true top-k ∩ returned top-k| / k'],
        ['Ground truth', 'Exact (brute-force) results for the same queries'],
        ['Golden set', 'A fixed set of representative queries used for every test'],
        ['p95 latency', '95% of queries finish within this time'],
        ['Pareto curve', 'The settings where you cannot gain recall without losing speed']],
      pitfalls: ['Measuring recall on a few hand-picked queries instead of a representative golden set.',
        'Reporting average latency only: users feel the tail (p95, p99).',
        'Tuning once and never again, though recall drifts as the index grows.'],
      uses: ['Choosing ef_search or nprobe for a product’s recall target and latency SLO.',
        'A nightly job that re-measures recall and alerts when it drops.',
        'Comparing two index types with the same golden set before a migration.'],
      interview: [{ q: 'How do you measure the recall of an ANN index?', a: 'Run a golden query set through brute force for the true top-k, run it through the index, and average the overlap divided by k.' },
        { q: 'Recall is 0.96 but users complain about results. Why might that be?', a: 'Recall only measures agreement with exact search. If the embeddings or chunking are poor, exact search is also wrong; evaluate relevance too.' }]
    },
    'metadata-filtering': {
      facts: [['Post-filtering', 'Search first, drop non-matching results after; can return too few'],
        ['Pre-filtering', 'Restrict to matching items first, then search among them'],
        ['Filtered search', 'The index checks the condition while it searches'],
        ['Selectivity', 'Share of items that pass the filter; decides the best plan'],
        ['Payload index', 'An index on metadata fields so the matching subset is found fast']],
      pitfalls: ['Post-filtering security conditions: results look fine until a query returns nothing, or the wrong thing.',
        'Over-fetching a fixed multiple (k × 5) and hoping enough results survive.',
        'Filtering on a field with no index, turning every query into a scan.'],
      uses: ['Language, region or product filters in a help centre.',
        'Date ranges such as “documents from the last 90 days”.',
        'Tenant and permission filters in a SaaS product (always on).'],
      interview: [{ q: 'Why can post-filtering return fewer than k results?', a: 'The index picks the top k without the condition; if few of them match, few survive the filter.' },
        { q: 'What do you do when a filter keeps only 0.1% of the vectors?', a: 'Find the small subset with a metadata index and search it exactly; graph walks struggle when matches are that rare.' }]
    },
    'hybrid-search': {
      facts: [['BM25', 'A keyword ranking based on term frequency, rarity (IDF) and document length'],
        ['Hybrid search', 'Run keyword and vector search, then merge the results'],
        ['RRF', 'Reciprocal Rank Fusion: score = Σ 1 / (k + rank), often with k = 60'],
        ['Sparse vs dense', 'Keyword vectors are mostly zeros (sparse); embeddings are dense']],
      pitfalls: ['Adding raw BM25 and cosine scores, which live on different scales.',
        'Dropping keyword search entirely, then failing on part numbers, error codes and names.',
        'Fusing lists of very different lengths without checking the effect on a golden set.'],
      uses: ['Support search where users paste error codes and also describe symptoms.',
        'E-commerce search mixing product codes with descriptive queries.',
        'RAG retrieval for technical manuals full of identifiers.'],
      interview: [{ q: 'Why does vector search struggle with error codes like E-4012?', a: 'Embedding models spread meaning over many numbers and rarely separate near-identical rare tokens; exact keyword matching does.' },
        { q: 'Why is RRF popular for hybrid search?', a: 'It needs only ranks, so the two systems’ scores never have to be calibrated against each other.' }]
    }
  });
})();
