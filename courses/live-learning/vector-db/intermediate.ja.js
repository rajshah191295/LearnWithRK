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
      a.text('vdb-b-ai-t0v', String(np)); a.text('vdb-b-ai-t1v', fmt('16 件中 {0}', n)); a.text('vdb-b-ai-t2v', best);
      K.tone(a, tiles[2], tn);
    };
    var paint = K.paint;

    S.push({
      level: 'mid', id: 'ann-indexes', title: 'ANN インデックス：IVF と HNSW', pillar: 'インデックス', file: 'ann.py',
      tag: '近似最近傍（<b>ANN</b>）インデックスは大半のベクトルを飛ばします。<b>IVF</b> は近いクラスターだけを探し、<b>HNSW</b> は階層グラフをたどります。どちらも少しの recall と引き換えに大きな速度を得ます。',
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
        I('vdb-b-ai-plane', 20, 14, '<i class="vdb-ax x">次元 1 →</i><i class="vdb-ax y">↑ 次元 2</i>', { w: 380, h: 372, cls: 'vdb-plane' }) +
        P.map(function (p, i) { var q = px(p); return I(dots[i], q[0], q[1], '', { cls: 'vdb-dot vdb-sm', tone: 'gray' }); }).join('') +
        C.map(function (c, i) { var q = px(c); return I(cens[i], q[0], q[1], '<b>c' + i + '</b>', { cls: 'vdb-dot vdb-cen up', tone: CT[i] }); }).join('') +
        I('vdb-b-ai-q', qp[0], qp[1], '<b>q</b>', { cls: 'vdb-dot vdb-q lft' }) +
        I('vdb-b-ai-ch', 430, 18, 'クエリ → セントロイドの距離', { cls: 'vdb-lbl' }) +
        crow.map(function (id, j) {
          return I(id, 430, 38 + j * 32, '<b class="vdb-chip ' + CT[j] + '">c' + j + '</b><span class="vdb-c g">' + fmt('セル {0}', j) + '</span><span class="vdb-c m r">' + CD[j].toFixed(2) + '</span>',
            { w: 350, h: 28, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        [['nprobe', '–'], ['distances computed', '16 件中 16'], ['best match', '–']].map(function (t, i) {
          return I(tiles[i], [430, 526, 652][i], 176, '<i>' + t[0] + '</i><b>' + K.dyn(tiles[i] + 'v', t[1]) + '</b>', { w: [90, 120, 128][i], h: 64, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        [['レイヤー 2', '2 ノード · 長いジャンプ'], ['レイヤー 1', '5 ノード'], ['レイヤー 0', '全 16 ノード · 短いリンク']].map(function (t, i) {
          return I(lays[i], 430, 38 + i * 44, '<span class="vdb-c m" style="width:70px">' + t[0] + '</span><span class="vdb-c g">' + t[1] + '</span><span class="vdb-c m r">' + K.dyn(lays[i] + 'v', '') + '</span>',
            { w: 350, h: 36, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-ai-n', 430, 256, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-ai-moral', 'ANN インデックスは大半を飛ばす：ずっと速いが、見逃すこともある'),
      steps: [
        { line: [2, 3, 4, 5], say: '総当たりならクエリを<b>16 本すべて</b>と比べます。<b>ANN インデックス</b>はベクトルを整理して大半を飛ばせるようにし、少しの見逃しを受け入れます。', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q vdb-b-ai-n ' + dots.join(' '));
          K.tone(a, 'vdb-b-ai-n', 'blue');
          a.text('vdb-b-ai-n', '16 本なら走査はタダです。<b>1 億</b>本ではそうはいかないので、インデックスを作ります。');
        }, wait: 3600 },
        { line: [7, 8, 9, 10], say: '<b>IVF</b>（転置ファイル）：k-means で<b>4 つのセントロイド</b>を選び、各ベクトルを最も近いセントロイドのリストに登録します。平面が<b>セル</b>に分かれます。', run: function (a) {
          paint(a, ivf);
          cellTone(a);
        }, wait: 3600 },
        { line: [12, 13], say: 'クエリはまず<b>4 つのセントロイド</b>とだけ比べます。セル 0 が最も近い（2.47）ので、そこを探すのが最善です。', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch ' + crow.join(' '));
          cellTone(a);
          K.tone(a, crow[0], 'green');
        }, wait: 3400 },
        { line: [14, 15, 17], say: '<b>nprobe = 1</b> ではセル 0 だけを走査します。セントロイド 4 + ベクトル 4 = 16 回ではなく <b>8 回の距離計算</b>。見つかった最良は (4, 7)、距離 1.00。', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w1 ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0]);
          tileSet(a, 1, cnt([0]), '(4, 7) <small>1.00</small>', 'amber');
        }, wait: 3600 },
        { line: [17], say: 'しかし本当の最近傍 (5.4, 6)（距離 <b>0.82</b>）は、境界のすぐ向こうの<b>セル 1</b> にあります。IVF は見逃し、このクエリの recall は <b>0</b> です。', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w1 vdb-b-ai-n ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0]);
          a.rm(dots[TRUE], 'dim'); K.tone(a, dots[TRUE], 'red'); a.add(dots[TRUE], 'glow');
          tileSet(a, 1, cnt([0]), '(4, 7) <small>1.00</small>', 'red');
          K.tone(a, 'vdb-b-ai-n', 'red');
          a.text('vdb-b-ai-n', 'IVF が見逃すのは<b>セル境界</b>近くのクエリです。その近傍が隣のセルに登録されているからです。');
        }, wait: 3800 },
        { line: [14, 18], say: '<b>nprobe を 2</b> に上げます。セル 0 と 1 を走査し、距離計算は 12 回。今度は (5.4, 6) が見つかります。探すセルを増やすほど<b>recall が上がり</b>、作業も増えます。', run: function (a) {
          paint(a, ivf + ' vdb-b-ai-ch vdb-b-ai-w2 ' + crow.join(' ') + ' ' + tiles.join(' '));
          probe(a, [0, 1]);
          a.add(dots[TRUE], 'glow');
          tileSet(a, 2, cnt([0, 1]), '(5.4, 6) <small>0.82</small>', 'green');
        }, wait: 3600 },
        { line: [20], say: '<b>HNSW</b> の仕組みは違います。各ベクトルが近い隣とつながるグラフです。一部のベクトルは長いリンクを持つ<b>上位レイヤー</b>にもコピーされ、急行列車のように働きます。', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); a.add(dots[i], 'glow'); });
        }, wait: 3800 },
        { line: [21, 22, 23, 24, 25, 26, 27], say: '検索は<b>貪欲な移動</b>です。一番上から始め、q により近い隣へ飛び、近い隣がなければ 1 つ下のレイヤーへ。3 回のホップ：6.81 → 4.56 → 3.00 → <b>0.82</b>。', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' ') + ' ' + hops.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); });
          K.tone(a, dots[TRUE], 'green'); a.add(dots[TRUE], 'glow');
          a.text(lays[0] + 'v', PD[0].toFixed(2) + ' → ' + PD[1].toFixed(2));
          a.text(lays[1] + 'v', '→ ' + PD[2].toFixed(2));
          a.text(lays[2] + 'v', '→ ' + PD[3].toFixed(2));
          K.tone(a, lays, 'green');
        }, wait: 4200 },
        { line: [24], say: '実際の HNSW は 1 つだけでなく上位 <b>ef</b> 個の候補を保持するので、行き止まりから引き返せます。ef が大きいほど<b>recall が上がり</b>、クエリは遅くなります。', run: function (a) {
          paint(a, 'vdb-b-ai-plane vdb-b-ai-q vdb-b-ai-n vdb-b-ai-moral ' + dots.join(' ') + ' ' + e0.join(' ') + ' ' + lays.join(' ') + ' ' + hops.join(' '));
          L1N.forEach(function (i) { K.tone(a, dots[i], 'blue'); });
          L2N.forEach(function (i) { K.tone(a, dots[i], 'purple'); });
          K.tone(a, dots[TRUE], 'green');
          a.text(lays[0] + 'v', PD[0].toFixed(2) + ' → ' + PD[1].toFixed(2));
          a.text(lays[1] + 'v', '→ ' + PD[2].toFixed(2));
          a.text(lays[2] + 'v', '→ ' + PD[3].toFixed(2));
          K.tone(a, lays, 'green');
          K.tone(a, 'vdb-b-ai-n', 'purple');
          a.text('vdb-b-ai-n', '調整項目：IVF → <b>nlist</b>、<b>nprobe</b>。HNSW → <b>M</b>（ノードあたりのリンク数）、<b>ef_construction</b>、<b>ef_search</b>。');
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
      level: 'mid', id: 'recall-vs-speed', title: 'recall と速度', pillar: 'チューニング', file: 'tune.py',
      tag: '<b>Recall@k</b> = 本当の上位 k 件のうちインデックスが返した割合。ゴールデンクエリセットで総当たりと比べて測り、目標を満たす<b>最も安い設定</b>を選びます。',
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
        I('vdb-b-rs-chart', 20, 120, '<i class="vdb-ax x">p95 遅延（ms）→</i><i class="vdb-ax y">↑ recall@10</i>', { w: 390, h: 266, cls: 'vdb-plane' }) +
        EF.map(function (e, i) { return I(pts[i], CX(LAT[i]), CY(REC[i]), '<b>ef ' + e + '</b>', { cls: 'vdb-dot ' + SIDE[i], tone: 'blue' }); }).join('') +
        I('vdb-b-rs-tlb', CX(5.1), CY(TARGET) + 4, '目標 0.95', { cls: 'label' }) +
        I('vdb-b-rs-slb', CX(SLO) + 4, CY(0.8) - 20, 'SLO 5 ms', { cls: 'label' }) +
        I('vdb-b-rs-th', 430, 18, '<span class="vdb-c" style="width:64px">ef_search</span><span class="vdb-c r" style="width:66px">recall@10</span>' +
          '<span class="vdb-c r" style="width:56px">p95 ms</span><span class="vdb-c g">latency</span>', { w: 350, h: 18, cls: 'vdb-row vdb-head' }) +
        EF.map(function (e, i) {
          return I(rows[i], 430, 40 + i * 36, '<span class="vdb-c m" style="width:64px">' + e + '</span><span class="vdb-c m r" style="width:66px">' + REC[i].toFixed(3) + '</span>' +
            '<span class="vdb-c m r" style="width:56px">' + LAT[i].toFixed(1) + '</span><span class="vdb-c g">' + K.bar('vdb-b-rs-b' + i) + '</span>', { w: 350, h: 32, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-rs-bf', 430, 224, '<span class="vdb-c m" style="width:64px">完全一致</span><span class="vdb-c m r" style="width:66px">1.000</span>' +
          '<span class="vdb-c m r" style="width:56px">' + BRUTE + '</span><span class="vdb-c g">' + fmt('{0}× 遅い', Math.round(BRUTE / LAT[PICK])) + '</span>', { w: 350, h: 32, cls: 'vdb-row', tone: 'red' }) +
        I('vdb-b-rs-n', 430, 270, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-rs-moral', '完全一致検索と比べて recall を測り、必要なぶんだけ買う'),
      steps: [
        { line: [4], say: 'まず<b>正解</b>から。総当たりはクエリの正確な上位 10 件を出します。これが答え合わせの基準です。', run: function (a) {
          paint(a, head);
        }, wait: 3200 },
        { line: [1, 2, 5, 6], say: 'インデックスは独自の上位 10 件を返します。本当の近傍のうち<b>10 件中 9 件</b>が含まれます（順番は問いません）：<b>recall@10 = 0.90</b>。', run: function (a) {
          paint(a, head + ' ' + ap.join(' ') + ' vdb-b-rs-rec');
          APPROX.forEach(function (x, i) { K.tone(a, ap[i], EXACT.indexOf(x) >= 0 ? 'green' : 'red'); });
          EXACT.forEach(function (x, i) { K.tone(a, ex[i], APPROX.indexOf(x) >= 0 ? 'green' : 'red'); });
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: '1 クエリでは何も証明できません。<b>ef_search</b> の設定ごとに、実際の 500 クエリからなる<b>ゴールデンセット</b>で平均します。recall も p95 遅延も上がります。', run: function (a) {
          paint(a, head + ' ' + ap.join(' ') + ' vdb-b-rs-rec vdb-b-rs-th ' + rows.join(' '));
          APPROX.forEach(function (x, i) { K.tone(a, ap[i], EXACT.indexOf(x) >= 0 ? 'green' : 'red'); });
          EXACT.forEach(function (x, i) { K.tone(a, ex[i], APPROX.indexOf(x) >= 0 ? 'green' : 'red'); });
          a.later(200, function () { bars(a); });
        }, wait: 3600 },
        { line: [9, 10, 11, 12, 13, 14], say: 'recall と遅延をグラフにすると、おなじみの<b>トレードオフ曲線</b>です。右へ進むほど得られる recall は少しずつ減ります。', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart);
          bars(a);
        }, wait: 3400 },
        { line: [15], say: '次にプロダクトから基準を決めます：recall は <b>0.95</b> 以上、p95 は <b>5 ms</b> 未満。良い設定は緑の線より上、赤の線より左にあります。', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
        }, wait: 3600 },
        { line: [16, 17, 18, 19], say: 'ef 16 と 32 は recall 目標に届かず、ef 256 は遅延の SLO を破ります。ef 128 は合格ですが高くつきます。選ぶのは <b>ef_search = 64</b>：1.8 ms で 0.96 です。', run: function (a) {
          paint(a, 'vdb-b-rs-th ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
        }, wait: 4000 },
        { line: [21, 22], say: '完全一致検索と比べると、recall 1.000 ですが <b>210 ms</b>、ef 64 の約 <b>117×</b> 遅いです。インデックスは recall 4 ポイントでこの速度を買っています。', run: function (a) {
          paint(a, 'vdb-b-rs-th vdb-b-rs-bf ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
        }, wait: 3800 },
        { line: [12, 14], say: '上の方ほど効果は薄れます。ef 64 から ef 256 で recall は <b>3.5 ポイント</b>しか増えず、遅延は <b>3.6×</b> になります。', run: function (a) {
          paint(a, 'vdb-b-rs-th vdb-b-rs-bf vdb-b-rs-n ' + rows.join(' ') + ' ' + chart + ' ' + lines);
          bars(a);
          verdict(a);
          K.tone(a, 'vdb-b-rs-n', 'amber');
          a.text('vdb-b-rs-n', 'データが増えたりモデルが変わったりしたら再テストを。インデックスが大きくなると、同じ ef でも recall が下がることがあります。');
        }, wait: 3800 },
        { line: [0], say: 'recall は技術の問題であると同時に<b>プロダクトの判断</b>です。目標を決め、測り、必要なぶんだけ払いましょう。', run: function (a) {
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
      level: 'mid', id: 'metadata-filtering', title: 'メタデータによる絞り込み', pillar: '絞り込み', file: 'filters.py',
      tag: '実際のクエリには条件が付きます：言語、テナント、日付、商品。検索の<b>後</b>に絞り込むとほとんど残らないことがあります。検索の<b>最中</b>に絞り込み、条件の絞り込み度合いでプランを選びましょう。',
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
        I('vdb-b-mf-q', 20, 18, '<span class="vdb-b-q">「プランを解約するには？」 · 条件 <code>lang = "ja"</code></span>', { w: 400 }) +
        I('vdb-b-mf-rh', 20, 50, '<span class="vdb-c" style="width:30px">#</span><span class="vdb-c" style="width:90px">ID</span><span class="vdb-c" style="width:50px">言語</span><span class="vdb-c r g">スコア</span>',
          { w: 300, h: 16, cls: 'vdb-row vdb-head' }) +
        TOP.map(function (r, i) {
          return I(rows[i], 20, 70 + i * 31, '<span class="vdb-c m" style="width:30px">' + (i + 1) + '</span><span class="vdb-c m" style="width:90px">' + K.dyn(rows[i] + 'i', r[0]) + '</span>' +
            '<span class="vdb-c m" style="width:50px">' + K.dyn(rows[i] + 'l', r[1]) + '</span><span class="vdb-c m r g">' + K.dyn(rows[i] + 's', r[2].toFixed(2)) + '</span>',
            { w: 300, h: 27, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-mf-t0', 340, 70, '<i>残った結果</i><b>' + K.dyn('vdb-b-mf-t0v', '10 件中 10') + '</b>', { w: 140, h: 64, cls: 'vdb-tile', tone: 'gray' }) +
        I('vdb-b-mf-t1', 340, 144, '<i>日本語の文書</i><b>' + V.comma(N_JA) + '</b>', { w: 140, h: 64, cls: 'vdb-tile', tone: 'blue' }) +
        I('vdb-b-mf-p0', 500, 70, '<span class="vdb-b-pipe">ANN 上位 10<small>条件なし</small></span>', { w: 110, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-b-mf-p1', 640, 70, '<span class="vdb-b-pipe">ja だけ残す<small>後から</small></span>', { w: 140, cls: 'vdb-box', tone: 'red' }) +
        I('vdb-b-mf-p2', 500, 144, '<span class="vdb-b-pipe">lang = ja<small>' + V.comma(N_JA) + '</small></span>', { w: 110, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-b-mf-p3', 640, 144, '<span class="vdb-b-pipe">ANN 上位 10<small>部分集合の中で</small></span>', { w: 140, cls: 'vdb-box', tone: 'green' }) +
        LL.svg(K.wire('vdb-b-mf-w0', 'M 612 92 L 636 92', { cls: 'vdb-w' }) + K.wire('vdb-b-mf-w1', 'M 612 166 L 636 166', { cls: 'vdb-w green' })) +
        I('vdb-b-mf-s0', 340, 226, '<span class="vdb-c m" style="width:112px">lang = ja</span><span class="vdb-c g">' + K.bar('vdb-b-mf-s0b') + '</span><span class="vdb-c m r" style="width:186px">' +
          fmt('{0} · ANN + 条件', V.comma(N_JA)) + '</span>', { w: 440, h: 32, cls: 'vdb-row', tone: 'blue' }) +
        I('vdb-b-mf-s1', 340, 264, '<span class="vdb-c m" style="width:112px">product = K-200</span><span class="vdb-c g">' + K.bar('vdb-b-mf-s1b') + '</span><span class="vdb-c m r" style="width:186px">' +
          fmt('{0} · 完全走査', V.comma(N_K)) + '</span>', { w: 440, h: 32, cls: 'vdb-row', tone: 'amber' }) +
        I('vdb-b-mf-n', 340, 306, '–', { w: 440, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-mf-moral', '絞り込みは検索の後ではなく、検索の中で'),
      steps: [
        { line: [0, 1, 2], say: '<b>日本語</b>ヘルプポータルの利用者が質問します。1,000,000 件の記事のうち日本語は <b>20%</b> だけなので、検索には<b>絞り込み条件</b>が必要です。', run: function (a) {
          paint(a, 'vdb-b-mf-q vdb-b-mf-t1');
        }, wait: 3400 },
        { line: [4, 5, 6], say: '単純な方法：条件を無視して ANN 検索で上位 10 件を取ります。結果は良さそうに見えますが…', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0');
        }, wait: 3000 },
        { line: [7, 8], say: '…その後で<b>後絞り込み</b>：日本語以外を捨てます。残るのは<b>10 件中 2 件</b>だけ。日本語の記事は 200,000 件あるのに、利用者には回答が 2 つしか見えません。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0 vdb-b-mf-p1 vdb-b-mf-w0');
          post(a, true);
          a.set('vdb-b-mf-t0v', '10 件中 2'); K.tone(a, 'vdb-b-mf-t0', 'red');
        }, wait: 3800 },
        { line: [9], say: '50 件多めに取って絞ると<b>平均</b>で約 10 件（50 × 20%）ですが、少ないクエリもあり、まれな条件では<b>0 件</b>になります。作業も無駄です。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p0 vdb-b-mf-p1 vdb-b-mf-w0 vdb-b-mf-n');
          post(a, true);
          a.text('vdb-b-mf-t0v', '10 件中 2'); K.tone(a, 'vdb-b-mf-t0', 'red');
          K.tone(a, 'vdb-b-mf-n', 'amber');
          a.text('vdb-b-mf-n', '多めに取るのは当て推量です。条件が狭いほど外れます。');
        }, wait: 3800 },
        { line: [11], say: '<b>フィルター付き検索</b>は条件をインデックスの<b>中で</b>適用し、日本語のベクトルしか返しません。今度は<b>10 件中 10</b> 件すべてが使えます。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1');
          filtered(a);
          a.set('vdb-b-mf-t0v', '10 件中 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
        }, wait: 3600 },
        { line: [11], say: 'グラフインデックスでは、条件に合わないベクトルも踏み石として<b>たどる</b>ものの、結果としては返しません。IVF では各リストを走査しながら条件を確認します。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-n');
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 件中 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          K.tone(a, 'vdb-b-mf-n', 'blue');
          a.text('vdb-b-mf-n', '絞り込みが非常に厳しいと、グラフをたどっても該当ノードを見つけにくいので、エンジンはプランを切り替えます。');
        }, wait: 3800 },
        { line: [12, 13, 14, 15, 16, 17, 19, 20], say: '<b>選択率</b>がプランを決めます。lang = ja は 200,000 本残るので、条件付き ANN。product = K-200 は <b>1,000</b> 本だけなので、そのまま完全走査します。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 件中 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          a.later(200, function () { selBars(a); });
        }, wait: 4000 },
        { line: [2], say: '部分集合を速く見つけるには<b>条件のフィールドにインデックス</b>を張ります（ペイロードインデックスやメタデータインデックスと呼ばれます）。ないと、絞り込み自体が全件走査になります。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-n ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 件中 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          selBars(a);
          K.tone(a, 'vdb-b-mf-n', 'purple');
          a.text('vdb-b-mf-n', 'セキュリティ条件（テナント、権限）は<b>正確で常に有効</b>でなければなりません。条件の抜けはランキングのバグではなく、データ漏えいです。');
        }, wait: 3800 },
        { line: [0], say: '絞り込みは後片付けではなく、クエリプランの一部として扱いましょう。', run: function (a) {
          paint(a, base + ' vdb-b-mf-t0 vdb-b-mf-t1 vdb-b-mf-p2 vdb-b-mf-p3 vdb-b-mf-w1 vdb-b-mf-moral ' + sel.join(' '));
          filtered(a);
          a.text('vdb-b-mf-t0v', '10 件中 10'); K.tone(a, 'vdb-b-mf-t0', 'green');
          selBars(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Hybrid search with BM25 ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var DOCS = ['決済時のエラー E-4012 の対処法', '支払い失敗：カードが拒否された', '支払いが通らない理由',
      'エラーコード一覧：E-4000～E-4999', 'ギフトカードでの支払い'];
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
      level: 'mid', id: 'hybrid-search', title: 'BM25 とのハイブリッド検索', pillar: '検索', file: 'hybrid.py',
      tag: 'キーワード検索（<b>BM25</b>）は正確なコードや名前に強く、ベクトル検索は言い換えを捉えます。<b>ハイブリッド検索</b>は両方を実行して順位を統合します。よく使われるのは Reciprocal Rank Fusion（<b>RRF</b>）です。',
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
        I('vdb-b-hs-q', 20, 16, '<span class="vdb-b-q">クエリ：<code>error E-4012 when paying</code></span>', { w: 500 }) +
        I('vdb-b-hs-h', 20, 50, '<span class="vdb-c" style="width:290px">文書</span><span class="vdb-c" style="width:92px">ベクトル</span><span class="vdb-c" style="width:92px">BM25</span>' +
          '<span class="vdb-c r" style="width:70px">RRF ×1000</span><span class="vdb-c g"></span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        DOCS.map(function (t, i) {
          return I(rows[i], 20, Y(i), '<span class="vdb-c" style="width:290px"><b class="vdb-chip gray">d' + (i + 1) + '</b> ' + t + '</span>' +
            '<span class="vdb-c m" style="width:92px">' + K.dyn(rows[i] + 'v', '') + '</span><span class="vdb-c m" style="width:92px">' + K.dyn(rows[i] + 'b', '') + '</span>' +
            '<span class="vdb-c m r" style="width:70px">' + K.dyn(rows[i] + 'f', '') + '</span><span class="vdb-c g">' + K.bar(rows[i] + 'x') + '</span>',
            { w: 760, h: 38, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-b-hs-n', 20, 312, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-b-hs-moral', 'キーワードは正確なコードを、ベクトルは意味を捉える：順位で統合する'),
      steps: [
        { line: [0], say: 'お客さまが<b>エラーコード</b>といくつかの言葉を入力します。5 件のヘルプ記事が当てはまりそうです。', run: function (a) {
          paint(a, base);
        }, wait: 3000 },
        { line: [2], say: 'ベクトル検索は意味で順位を付けます。「支払いトラブル」の記事 d2 と d3 が先に来て、コードそのものの記事 d1 は <b>#3</b> にとどまります。埋め込みは <b>E-4012</b> のような珍しいトークンをぼかします。', run: function (a) {
          paint(a, base);
          vecFill(a);
          K.tone(a, rows[0], 'amber');
        }, wait: 3800 },
        { line: [1], say: '<b>BM25</b> は語の完全一致で採点し、珍しい語（E-4012 など）を重く扱います。d1 が <b>#1</b> です。しかし d3 はクエリと共通の語がないので、BM25 は<b>見逃します</b>。', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a);
          K.tone(a, rows[0], 'green'); K.tone(a, rows[2], 'red');
        }, wait: 3800 },
        { line: [1, 2], say: 'どう組み合わせるか？スコアの<b>尺度が違う</b>（BM25 12.4 とコサイン 0.86）ので、足し算しても意味がありません。', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a);
          K.tone(a, 'vdb-b-hs-n', 'amber');
          a.text('vdb-b-hs-n', 'BM25 のスコアには決まった上限がなく、コサインは −1 から 1 の範囲です。正規化もできますが、壊れやすい方法です。');
        }, wait: 3600 },
        { line: [4, 5, 6, 7, 8], say: '<b>Reciprocal Rank Fusion</b> は順位だけを使います。各リストが文書に <b>1 / (60 + rank)</b> を与え、その文書を含まないリストは 0。これを合計します。', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a);
          K.tone(a, 'vdb-b-hs-n', 'blue');
          a.text('vdb-b-hs-n', 'd1：BM25 から 1/(60+1) + ベクトルから 1/(60+3) = 0.01639 + 0.01587 = <b>0.03227</b>。');
        }, wait: 4000 },
        { line: [11, 12], say: 'すべての文書について計算します。<b>両方</b>のリストで上位の文書が最も高く、片方だけで見つかった d3 はその半分です。', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a);
          a.later(200, function () { rrfFill(a); });
        }, wait: 3600 },
        { line: [9, 13, 14], say: '統合スコアで並べ替えると、<b>d1</b>（コード一致）と <b>d2</b>（意味が最良）が上位 2 件です。それぞれの手法が相手の死角を補いました。', run: function (a) {
          paint(a, base);
          vecFill(a); bmFill(a); rrfFill(a);
          reorder(a);
        }, wait: 3800 },
        { line: [4], say: 'k = 60 は順位間の差をならす一般的な既定値です。片方のリストに<b>重み</b>を付けたり、統合した上位 50 件を<b>リランカー</b>に送ったりもできます。', run: function (a) {
          paint(a, base + ' vdb-b-hs-n');
          vecFill(a); bmFill(a); rrfFill(a);
          reorder(a);
          K.tone(a, 'vdb-b-hs-n', 'purple');
          a.text('vdb-b-hs-n', '統合結果はゴールデンセットで確認を。ハイブリッドはコード、名前、品番に特に効きます。');
        }, wait: 3800 },
        { line: [0], say: '両方の信号を使う：キーワードの正確さと意味の網羅性を、順位で統合する。', run: function (a) {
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
      facts: [['ANN', '近似最近傍検索：速いが、本当の近傍を一部見逃すことがある'],
        ['IVF', '転置ファイル：k-means のクラスター。クエリは近い nprobe 個のリストだけを走査する'],
        ['nlist / nprobe', '作るクラスター数 / クエリごとに探すクラスター数'],
        ['HNSW', 'Hierarchical Navigable Small World：貪欲に探索する階層型の近接グラフ'],
        ['M / ef_search', 'HNSW のノードあたりのリンク数 / 検索中に保持する候補リストの大きさ']],
      pitfalls: ['小さすぎる、または偏ったサンプルで IVF のセントロイドを作り、セルの偏りが大きくなる。',
        '自分のデータで recall を測らずに、nprobe や ef_search を既定値のままにする。',
        'HNSW がグラフをメモリに持つことを忘れる：リンクはベクトルごとに無視できないオーバーヘッドになる。'],
      uses: ['HNSW は低遅延検索のために、ベクトルデータベースや pgvector でよく使われる既定の選択肢。',
        'IVF（多くは圧縮と組み合わせる）は、メモリが重要な巨大コレクションに向く。',
        'どちらも FAISS などのオープンソースライブラリで使える。'],
      interview: [{ q: 'IVF が本当の最近傍を見逃すことがあるのはなぜですか？', a: '近傍が探索しなかったセルに登録されていることがあるからです。典型的にはクエリがセル境界の近くにあるときです。nprobe を上げると減ります。' },
        { q: 'HNSW の ef_search は何を制御しますか？', a: 'グラフをたどる間に保持する候補の数です。大きいほど recall も遅延も上がります。' }]
    },
    'recall-vs-speed': {
      facts: [['Recall@k', '|本当の上位 k ∩ 返された上位 k| / k'],
        ['正解データ', '同じクエリに対する正確な（総当たりの）結果'],
        ['ゴールデンセット', '毎回のテストで使う、代表的なクエリの固定セット'],
        ['p95 latency', 'クエリの 95% がこの時間内に終わる'],
        ['パレート曲線', '速度を落とさずには recall を上げられない設定の並び']],
      pitfalls: ['代表的なゴールデンセットではなく、手で選んだ少数のクエリで recall を測る。',
        '平均遅延だけを報告する：ユーザーが感じるのはテール（p95、p99）。',
        '一度だけ調整してそのまま：インデックスが育つと recall はずれていく。'],
      uses: ['プロダクトの recall 目標と遅延 SLO に合わせて ef_search や nprobe を選ぶ。',
        'recall を毎晩測り直し、下がったら通知するジョブ。',
        '移行前に、同じゴールデンセットで 2 種類のインデックスを比べる。'],
      interview: [{ q: 'ANN インデックスの recall はどう測りますか？', a: 'ゴールデンクエリセットを総当たりにかけて本当の上位 k 件を得て、インデックスにもかけ、重なりを k で割った値を平均します。' },
        { q: 'recall は 0.96 なのにユーザーが結果に不満です。なぜでしょう？', a: 'recall は完全一致検索との一致度しか測りません。埋め込みやチャンク分割が悪ければ完全一致検索も間違っています。関連度も評価しましょう。' }]
    },
    'metadata-filtering': {
      facts: [['後絞り込み', '先に検索し、条件に合わない結果を後で捨てる。件数が足りなくなることがある'],
        ['先絞り込み', '先に条件に合う項目に絞り、その中で検索する'],
        ['フィルター付き検索', 'インデックスが検索しながら条件を確認する'],
        ['選択率', '条件を通過する項目の割合。最適なプランを決める'],
        ['ペイロードインデックス', 'メタデータのフィールドに張るインデックス。該当する部分集合を速く見つける']],
      pitfalls: ['セキュリティ条件を後絞り込みにする：結果が 0 件や誤った内容になるまで問題に気づかない。',
        '決まった倍数（k × 5）だけ多めに取り、十分な件数が残ることを祈る。',
        'インデックスのないフィールドで絞り込み、毎回のクエリが全件走査になる。'],
      uses: ['ヘルプセンターでの言語・地域・商品による絞り込み。',
        '「過去 90 日の文書」のような日付範囲。',
        'SaaS 製品でのテナントと権限の絞り込み（常に有効）。'],
      interview: [{ q: '後絞り込みで k 件より少ない結果になることがあるのはなぜですか？', a: 'インデックスは条件なしで上位 k 件を選ぶので、条件に合うものが少なければ、絞り込み後に残るのも少なくなります。' },
        { q: '条件でベクトルの 0.1% しか残らない場合はどうしますか？', a: 'メタデータインデックスで小さな部分集合を見つけ、それを完全に検索します。該当がそこまで少ないとグラフの探索は苦戦します。' }]
    },
    'hybrid-search': {
      facts: [['BM25', '語の出現頻度、珍しさ（IDF）、文書の長さに基づくキーワードランキング'],
        ['ハイブリッド検索', 'キーワード検索とベクトル検索を実行し、結果を統合する'],
        ['RRF', 'Reciprocal Rank Fusion：score = Σ 1 / (k + rank)、k = 60 がよく使われる'],
        ['スパースとデンス', 'キーワードのベクトルはほとんどがゼロ（スパース）、埋め込みはデンス']],
      pitfalls: ['尺度の違う BM25 とコサインの生スコアを足し合わせる。',
        'キーワード検索を完全にやめ、品番・エラーコード・名前で失敗する。',
        '長さの大きく違うリストを、ゴールデンセットで効果を確かめずに統合する。'],
      uses: ['ユーザーがエラーコードを貼り付け、症状も説明するサポート検索。',
        '品番と説明的なクエリが混在する EC 検索。',
        '識別子だらけの技術マニュアルに対する RAG 検索。'],
      interview: [{ q: 'E-4012 のようなエラーコードがベクトル検索で苦手なのはなぜですか？', a: '埋め込みモデルは意味を多数の数に分散させるので、ほぼ同じ珍しいトークンを区別しにくいからです。キーワードの完全一致なら区別できます。' },
        { q: 'RRF がハイブリッド検索でよく使われるのはなぜですか？', a: '順位しか使わないので、2 つのシステムのスコアを互いに較正する必要がないからです。' }]
    }
  });
})();
