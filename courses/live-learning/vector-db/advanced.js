/* Vector Databases track: Advanced lessons (level 'adv'): product quantisation, sharding and replication,
 * updates and deletes, re-ranking. Uses the stage kit window.VDB from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state; numbers on stage come from fixed data and a check throws if they drift.
 * Latency, recall and cost figures are example numbers for fictional systems. Every class and id starts with vdb-c-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var V = window.VDB, fmt = V.fmt, range = V.range, comma = V.comma;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* ======================= 1. Product quantisation ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var VEC = [0.21, -0.40, 0.88, 0.10, -0.33, 0.57, 0.05, -0.72];
    var M = 4, CODES = [17, 203, 64, 9];
    var CENT = [[0.20, -0.38], [0.90, 0.12], [-0.30, 0.55], [0.07, -0.70]];
    var D = 768, MR = 96, N = 1000000;
    var REC = [['HNSW, full float32', 0.97, 'green'], ['PQ codes only', 0.78, 'red'], ['PQ + re-score top 100', 0.95, 'green']];
    var ERR = VEC.reduce(function (s, x, i) { return s + Math.pow(x - CENT[Math.floor(i / 2)][i % 2], 2); }, 0);
    if (VEC.length * 4 !== 32 || CODES.length !== 4 || ERR.toFixed(4) !== '0.0034' || D * 4 !== 3072 || D * 4 / MR !== 32 ||
      N * D * 4 / 1e9 !== 3.072 || N * MR / 1e6 !== 96 || MR * 256 !== 24576 || D / MR !== 8) throw new Error('product-quantization: data');
    var cells = VEC.map(function (x, i) { return 'vdb-c-pq-v' + i; });
    var cbs = range(M).map(function (g) { return 'vdb-c-pq-cb' + g; });
    var cds = range(M).map(function (g) { return 'vdb-c-pq-k' + g; });
    var tiles = range(4).map(function (i) { return 'vdb-c-pq-t' + i; });
    var recs = REC.map(function (r, i) { return 'vdb-c-pq-r' + i; });
    var GT = ['blue', 'purple', 'amber', 'green'];
    var sgn = function (x) { return (x < 0 ? '−' : '') + Math.abs(x).toFixed(2); };
    var splitX = function (i) { return 20 + Math.floor(i / 2) * 194 + (i % 2) * 62; };
    var split = function (a) { cells.forEach(function (id, i) { a.move(id, splitX(i), 40); K.tone(a, id, GT[Math.floor(i / 2)]); }); };
    var recBars = function (a) { REC.forEach(function (r, i) { a.css('vdb-c-pq-r' + i + 'b', 'width', (100 * r[1]).toFixed(0) + '%'); }); };
    var top = cells.join(' ') + ' vdb-c-pq-lb';
    var paint = K.paint;

    S.push({
      level: 'adv', id: 'product-quantization', title: 'Product Quantisation (PQ)', pillar: 'Compression', file: 'pq.py',
      tag: 'PQ cuts a vector into pieces and stores, for each piece, only the <b>id of its nearest centroid</b>: 1 byte instead of many floats. Memory drops about <b>32×</b>; recall drops too, so re-score the best candidates.',
      code: [
        '# Product quantisation, toy: 8 numbers -> 4 codes',
        'v = [0.21, -0.40, 0.88, 0.10, -0.33, 0.57, 0.05, -0.72]',
        'M = 4                               # sub-vectors',
        'sub = [v[i * 2:(i + 1) * 2] for i in range(M)]',
        '# each sub-space has its own codebook of 256',
        '# centroids (k-means on training vectors)',
        'WINNER = {17: (0.20, -0.38), 203: (0.90, 0.12),',
        '          64: (-0.30, 0.55), 9: (0.07, -0.70)}',
        'codes = [17, 203, 64, 9]            # 1 byte each',
        'approx = [x for c in codes for x in WINNER[c]]',
        'err = sum((a - b) ** 2 for a, b in zip(v, approx))',
        'print(len(v) * 4, "->", len(codes), "bytes")  # 32 -> 4',
        'print(round(err, 4))                # 0.0034, small',
        '',
        'D, M_REAL = 768, 96                 # 8 numbers per piece',
        'print(D * 4, "->", M_REAL, "bytes")   # 3072 -> 96',
        'print(1_000_000 * D * 4 / 1e9, "GB ->",',
        '      1_000_000 * M_REAL / 1e6, "MB")   # 3.072 GB -> 96 MB',
        '',
        '# search: per query, a table of 96 x 256 distances,',
        '# then each vector costs 96 lookups, not 768 multiplies',
        'print(M_REAL * 256, "table entries")   # 24576'
      ].join('\n'),
      html:
        I('vdb-c-pq-lb', 20, 14, fmt('one vector · {0} float32 numbers = <b>{1} bytes</b>', VEC.length, VEC.length * 4), { cls: 'label' }) +
        VEC.map(function (x, i) { return I(cells[i], 20 + i * 62, 40, sgn(x), { w: 56, cls: 'vdb-box vdb-c-cell', tone: 'gray' }); }).join('') +
        range(M).map(function (g) {
          return I(cbs[g], 20 + g * 194, 98, '<div class="hd">' + fmt('codebook {0}', g + 1) + '</div>256 centroids<small>learnt by k-means</small>', { w: 180, cls: 'vdb-box vdb-c-cb', tone: GT[g] });
        }).join('') +
        range(M).map(function (g) {
          return I(cds[g], 20 + g * 194, 186, '<b>' + fmt('code {0}', CODES[g]) + '</b><small>≈ (' + sgn(CENT[g][0]) + ', ' + sgn(CENT[g][1]) + ')</small>', { w: 180, cls: 'vdb-box vdb-c-code', tone: GT[g] });
        }).join('') +
        I('vdb-c-pq-sum', 20, 250, fmt('stored: <b>{0} codes × 1 byte = {0} bytes</b> instead of {1} (8× smaller) · error² = {2}', M, VEC.length * 4, ERR.toFixed(4)), { cls: 'label' }) +
        [['float32 · 768 numbers', '3,072 B'], ['PQ · 96 codes', '96 B'], ['1M vectors, float32', '3.07 GB'], ['1M vectors, PQ', '96 MB']].map(function (t, i) {
          return I(tiles[i], 20 + i * 192, 284, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 182, h: 64, cls: 'vdb-tile', tone: i % 2 ? 'green' : 'gray' });
        }).join('') +
        REC.map(function (r, i) {
          return I(recs[i], 20, 270 + i * 38, '<span class="vdb-c" style="width:210px">' + r[0] + '</span><span class="vdb-c g">' + K.bar(recs[i] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:96px">' + fmt('recall {0}', r[1].toFixed(2)) + '</span>', { w: 470, h: 32, cls: 'vdb-row', tone: r[2] });
        }).join('') +
        I('vdb-c-pq-n', 510, 270, '–', { w: 270, cls: 'vdb-note' }) +
        moral(K, 'vdb-c-pq-moral', 'Compress to fit in memory, then re-score the short list exactly'),
      steps: [
        { line: [1], say: 'A stored vector is a row of <b>float32</b> numbers, 4 bytes each. Our toy has 8 numbers: 32 bytes. Real ones have hundreds.', run: function (a) {
          paint(a, top);
        }, wait: 3200 },
        { line: [2, 3], say: 'PQ cuts the vector into <b>M = 4</b> sub-vectors of 2 numbers each. Each piece will be compressed on its own.', run: function (a) {
          paint(a, top);
          split(a);
        }, wait: 3200 },
        { line: [4, 5], say: 'For each piece position there is a <b>codebook</b>: 256 typical pieces (centroids) learnt by k-means on training vectors.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' '));
          split(a);
        }, wait: 3400 },
        { line: [6, 7, 8, 9, 10, 11, 12], say: 'Replace each piece with the <b>id of its nearest centroid</b>. 256 choices fit in <b>1 byte</b>, so the vector becomes 4 bytes. The error is small, not zero.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum');
          split(a);
        }, wait: 4000 },
        { line: [14, 15, 16, 17], say: 'At real scale: 768 float32 numbers = <b>3,072 bytes</b>; PQ with 96 pieces = <b>96 bytes</b>, 32× smaller. A million vectors shrink from 3.07 GB to 96 MB.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum ' + tiles.join(' '));
          split(a);
        }, wait: 4000 },
        { line: [19, 20, 21], say: 'Search stays fast: per query, build one table of distances from each query piece to all 256 centroids. Then each stored vector costs <b>96 lookups</b>, not 768 multiplies.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum ' + tiles.join(' '));
          split(a);
          a.add(cbs.concat(cds), 'glow');
        }, wait: 4000 },
        { line: [10, 12], say: 'The catch: distances are now <b>approximate</b>. In this example benchmark, recall@10 falls from 0.97 to <b>0.78</b> with PQ codes alone.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' ' + recs.slice(0, 2).join(' '));
          split(a);
          a.later(200, function () { recBars(a); });
        }, wait: 3800 },
        { line: [1], say: 'Fix: use PQ to pick the top <b>100</b> candidates, then <b>re-score</b> them with the full vectors kept on disk. Recall climbs back to <b>0.95</b> for little extra work.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-n ' + recs.join(' '));
          split(a); recBars(a);
          K.tone(a, 'vdb-c-pq-n', 'green');
          a.text('vdb-c-pq-n', 'RAM holds the small codes; SSD holds the originals for the final 100 re-scores.');
        }, wait: 4000 },
        { line: [0], say: 'PQ is how very large collections fit in memory. Measure the recall loss and keep a re-scoring step.', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-moral ' + recs.join(' '));
          split(a); recBars(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Sharding and replication ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var N = 12000000, D = 768, NS = 3;
    var NAMES = ['A', 'B', 'C'];
    var TOPS = [[0.91, 0.84, 0.70], [0.88, 0.86, 0.61], [0.93, 0.79, 0.75]];
    var LAT = [8, 11, 35], MERGE = 2, HEDGE = 12, KK = 3;
    var ALL = [];
    TOPS.forEach(function (t, s) { t.forEach(function (x) { ALL.push([x, s]); }); });
    var GLOBAL = ALL.sort(function (p, q) { return q[0] - p[0]; }).slice(0, KK);
    var TOTAL = Math.max.apply(null, LAT) + MERGE, TOTAL_H = Math.max(LAT[0], LAT[1], HEDGE) + MERGE;
    if ((N * D * 4 / 1e9).toFixed(1) !== '36.9' || N / NS !== 4000000 || GLOBAL.map(function (g) { return NAMES[g[1]] + g[0]; }).join() !== 'C0.93,A0.91,B0.88' ||
      TOTAL !== 37 || TOTAL_H !== 14) throw new Error('sharding-replication: data');
    var sh = NAMES.map(function (n) { return 'vdb-c-sr-s' + n; });
    var reps = [];
    NAMES.forEach(function (n) { reps.push('vdb-c-sr-p' + n + '1', 'vdb-c-sr-p' + n + '2'); });
    var lats = NAMES.map(function (n) { return 'vdb-c-sr-l' + n; });
    var SX = [30, 300, 570];
    var ups = NAMES.map(function (n) { return 'vdb-c-sr-w' + n; });
    var tops = function (a) { TOPS.forEach(function (t, s) { a.text(sh[s] + 't', t.map(function (x) { return x.toFixed(2); }).join(' · ')); }); };
    var latBars = function (a, hedge) {
      LAT.forEach(function (l, s) {
        var v = hedge && s === 2 ? HEDGE : l;
        a.css(lats[s] + 'b', 'width', (100 * v / 40).toFixed(0) + '%'); a.text(lats[s] + 'v', v + ' ms');
        K.tone(a, lats[s], v === Math.max(LAT[0], LAT[1], hedge ? HEDGE : LAT[2]) ? 'red' : 'blue');
      });
      a.text('vdb-c-sr-totv', (hedge ? TOTAL_H : TOTAL) + ' ms');
    };
    var base = 'vdb-c-sr-co ' + sh.join(' ');
    var paint = K.paint;

    S.push({
      level: 'adv', id: 'sharding-replication', title: 'Sharding and Replication', pillar: 'Scale', file: 'shards.py',
      tag: '<b>Sharding</b> splits vectors across machines so they fit; every query is sent to all shards and the results merged. <b>Replicas</b> copy each shard for throughput and failover. The slowest shard sets the latency.',
      code: [
        '# Scatter-gather over 3 shards (example numbers)',
        'import heapq',
        'N, D = 12_000_000, 768',
        'print(N * D * 4 / 1e9, "GB raw")     # 36.864',
        'SHARDS = {                            # local top-3, ms',
        '    "A": ([0.91, 0.84, 0.70], 8),',
        '    "B": ([0.88, 0.86, 0.61], 11),',
        '    "C": ([0.93, 0.79, 0.75], 35)}',
        'K, MERGE_MS = 3, 2',
        '',
        'def search(shards):',
        '    hits = [(s, name) for name, (top, _) in shards.items()',
        '            for s in top]               # gather',
        '    ms = max(lat for _, lat in shards.values())',
        '    return heapq.nlargest(K, hits), ms + MERGE_MS',
        '',
        'print(search(SHARDS))  # C .93, A .91, B .88 · 37 ms',
        'SHARDS["C"] = (SHARDS["C"][0], 12)  # hedged replica',
        'print(search(SHARDS)[1])            # 14 ms'
      ].join('\n'),
      html: LL.svg(NAMES.map(function (n, s) { return K.wire(ups[s], 'M 400 64 L ' + (SX[s] + 100) + ' 94', { cls: 'vdb-w' }); }).join('')) +
        I('vdb-c-sr-co', 290, 16, '<div class="hd center">coordinator</div><div class="vdb-c-stage">' + K.dyn('vdb-c-sr-cov', 'query in') + '</div>', { w: 220, cls: 'vdb-box', tone: 'purple' }) +
        NAMES.map(function (n, s) {
          return I(sh[s], SX[s], 98, '<div class="hd">' + fmt('shard {0}', n) + '</div><small>' + fmt('{0} vectors', comma(N / NS)) + '</small><span class="vdb-c-top">' + K.dyn(sh[s] + 't', '') + '</span>',
            { w: 200, h: 92, cls: 'vdb-box vdb-c-shard', tone: 'blue' });
        }).join('') +
        reps.map(function (id, i) {
          var s = Math.floor(i / 2);
          return I(id, SX[s] + (i % 2) * 104, 200, fmt('{0} · copy {1}', NAMES[s], i % 2 + 1), { w: 96, cls: 'vdb-box vdb-c-rep', tone: 'gray' });
        }).join('') +
        I('vdb-c-sr-g', 20, 252, '<span class="vdb-c">global top-3</span><span class="vdb-c m g r">' +
          GLOBAL.map(function (g) { return NAMES[g[1]] + ' ' + g[0].toFixed(2); }).join(' · ') + '</span>', { w: 380, h: 34, cls: 'vdb-row', tone: 'green' }) +
        I('vdb-c-sr-n', 20, 296, '–', { w: 380, cls: 'vdb-note' }) +
        NAMES.map(function (n, s) {
          return I(lats[s], 420, 252 + s * 34, '<span class="vdb-c m" style="width:70px">' + fmt('shard {0}', n) + '</span><span class="vdb-c g">' + K.bar(lats[s] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:56px">' + K.dyn(lats[s] + 'v', '') + '</span>', { w: 360, h: 30, cls: 'vdb-row', tone: 'blue' });
        }).join('') +
        I('vdb-c-sr-tot', 420, 356, '<span class="vdb-c">' + fmt('query time = slowest shard + {0} ms merge', MERGE) + '</span><span class="vdb-c m g r">' + K.dyn('vdb-c-sr-totv', '') + '</span>', { w: 360, h: 32, cls: 'vdb-row', tone: 'amber' }) +
        moral(K, 'vdb-c-sr-moral', 'Shard to fit, replicate to serve; the slowest shard sets the pace'),
      steps: [
        { line: [2, 3], say: fmt('Lumen Docs has <b>{0} million</b> vectors of 768 numbers: <b>36.9 GB</b> of raw float32, before any index overhead. One machine is not enough.', N / 1e6), run: function (a) {
          paint(a, 'vdb-c-sr-co vdb-c-sr-n');
          K.tone(a, 'vdb-c-sr-n', 'amber');
          a.text('vdb-c-sr-n', '12,000,000 × 768 × 4 bytes ≈ 36.9 GB. The graph index and metadata add more on top.');
        }, wait: 3600 },
        { line: [4, 5, 6, 7], say: '<b>Shard</b> it: a hash of each vector id picks one of 3 shards, so each machine holds about <b>4 million</b> vectors and its own index.', run: function (a) {
          paint(a, base);
        }, wait: 3400 },
        { line: [10], say: '<b>Scatter</b>: the coordinator sends the query to <b>every</b> shard. Vectors were placed by id, not by meaning, so any shard may hold the nearest ones.', run: function (a) {
          paint(a, base + ' ' + ups.join(' '));
          a.text('vdb-c-sr-cov', 'scatter to 3 shards');
          NAMES.forEach(function (n, s) { a.send('vdb-c-sr-co', sh[s], 'q'); });
        }, wait: 3600 },
        { line: [5, 6, 7], say: 'Each shard searches its own index and returns its <b>local top-3</b>. Each must return a full k: the best 3 overall could all sit on one shard.', run: function (a) {
          paint(a, base + ' ' + ups.join(' '));
          a.text('vdb-c-sr-cov', 'waiting for 3 answers');
          tops(a);
        }, wait: 3800 },
        { line: [11, 12, 14, 16], say: '<b>Gather</b>: the coordinator merges 9 hits into the <b>global top-3</b>: C 0.93, A 0.91, B 0.88.', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g');
          a.text('vdb-c-sr-cov', 'merge → top-3');
          tops(a);
          NAMES.forEach(function (n, s) { a.send(sh[s], 'vdb-c-sr-co', 'top-3', 'ok'); });
        }, wait: 3600 },
        { line: [13, 14, 16], say: 'Latency: shards answer in 8, 11 and <b>35 ms</b>. The query must wait for the slowest, so it takes <b>37 ms</b>. More shards = more chances of one slow one.', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-tot ' + lats.join(' '));
          a.text('vdb-c-sr-cov', 'merge → top-3');
          tops(a);
          a.later(200, function () { latBars(a, false); });
        }, wait: 3800 },
        { line: [17, 18], say: '<b>Replicas</b>: each shard is copied twice. Reads spread over the copies for more throughput, and a <b>hedged</b> request to C’s other copy answers in 12 ms: total <b>14 ms</b>.', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-tot ' + lats.join(' ') + ' ' + reps.join(' '));
          a.text('vdb-c-sr-cov', 'merge → top-3');
          tops(a);
          latBars(a, true);
          K.tone(a, reps, 'green');
        }, wait: 4000 },
        { line: [4], say: '<b>Failover</b>: copy 1 of shard A dies. Copy 2 keeps serving, and results stay complete. Writes must reach every copy, or they drift apart.', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-n ' + reps.join(' '));
          a.text('vdb-c-sr-cov', 'merge → top-3');
          tops(a);
          K.tone(a, reps, 'green');
          K.tone(a, reps[0], 'red'); a.add(reps[0], 'dim');
          K.tone(a, 'vdb-c-sr-n', 'blue');
          a.text('vdb-c-sr-n', 'Without a replica, losing shard A would silently drop a third of the data from every answer.');
        }, wait: 4000 },
        { line: [0], say: 'Shard when the data no longer fits; add replicas for traffic and safety; watch the <b>slowest</b> shard.', run: function (a) {
          paint(a, base + ' vdb-c-sr-g vdb-c-sr-tot vdb-c-sr-moral ' + lats.join(' ') + ' ' + reps.join(' '));
          a.text('vdb-c-sr-cov', 'merge → top-3');
          tops(a);
          latBars(a, true);
          K.tone(a, reps, 'green');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Updates and deletes ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var IDS = [3, 7, 12, 19, 25, 31, 42, 56, 63, 77];
    var CANDS = [[42, 1], [19, 1], [7, 1], [56, 1], [25, 1], [63, 1], [42, 2]];    /* (id, segment) in score order */
    var DEAD = ['1:42', '1:7'];
    var LIVE = CANDS.filter(function (c) { return DEAD.indexOf(c[1] + ':' + c[0]) < 0; });
    var TL = [['week 1', 0, 0.96, 2.0], ['week 4', 0.10, 0.95, 2.2], ['week 9', 0.30, 0.89, 3.1], ['compacted', 0, 0.96, 2.0]];
    var AFTER = IDS.filter(function (i) { return i !== 7; });
    if (LIVE.length !== 5 || CANDS.length - LIVE.length !== 2 || AFTER.length !== 9 || TL[2][1] <= 0.2) throw new Error('updates-deletes: data');
    var chips = IDS.map(function (i) { return 'vdb-c-ud-i' + i; });
    var cx = function (k) { return 36 + (k % 5) * 76; }, cy = function (k) { return 64 + Math.floor(k / 5) * 42; };
    var cands = CANDS.map(function (c, k) { return 'vdb-c-ud-c' + k; });
    var tls = TL.map(function (t, k) { return 'vdb-c-ud-t' + k; });
    var dead = function (a, list) {
      a.rm(chips.concat(cands), 'vdb-c-dead');
      list.forEach(function (i) { a.add('vdb-c-ud-i' + i, 'vdb-c-dead'); K.tone(a, 'vdb-c-ud-i' + i, 'red'); });
    };
    var candMark = function (a) {
      CANDS.forEach(function (c, k) {
        var isDead = DEAD.indexOf(c[1] + ':' + c[0]) >= 0;
        K.tone(a, cands[k], isDead ? 'red' : 'green');
        if (isDead) { a.add(cands[k], 'vdb-c-dead'); a.add(cands[k], 'dim'); }
      });
    };
    var tlBars = function (a) { TL.forEach(function (t, k) { a.css(tls[k] + 'b', 'width', (100 * t[1] / 0.4).toFixed(0) + '%'); }); };
    var seg = 'vdb-c-ud-s1 ' + chips.join(' ');
    var paint = K.paint;

    S.push({
      level: 'adv', id: 'updates-deletes', title: 'Updates and Deletes', pillar: 'Operations', file: 'segments.py',
      tag: 'Most vector indexes do not edit in place. An <b>update</b> writes a new version; a <b>delete</b> leaves a <b>tombstone</b>. Queries skip tombstones, and <b>compaction</b> cleans them up before they hurt speed and recall.',
      code: [
        '# Upserts and deletes in a segment-based index (toy)',
        'seg1 = {3, 7, 12, 19, 25, 31, 42, 56, 63, 77}',
        'seg2 = set()          # fresh segment for new writes',
        'dead = set()          # tombstones: (segment, id)',
        '',
        'def upsert(i):',
        '    if i in seg1:',
        '        dead.add(("seg1", i))   # old copy stays, marked',
        '    seg2.add(i)',
        '',
        'def delete(i):',
        '    dead.add(("seg1", i))',
        '',
        'upsert(42); delete(7)',
        'cands = [("seg1", 42), ("seg1", 19), ("seg1", 7),',
        '         ("seg1", 56), ("seg1", 25), ("seg1", 63),',
        '         ("seg2", 42)]          # best first',
        'live = [c for c in cands if c not in dead][:5]',
        'print(len(cands), "fetched,", len(live), "returned")',
        '',
        'def compact():',
        '    global seg1, seg2',
        '    seg1 = {i for i in seg1 if ("seg1", i) not in dead} | seg2',
        '    seg2 = set(); dead.clear()',
        '',
        'compact()',
        'print(len(seg1), "live vectors, 0 tombstones")  # 9'
      ].join('\n'),
      html:
        I('vdb-c-ud-s1', 20, 22, '<span class="vdb-lbl">' + K.dyn('vdb-c-ud-s1v', 'segment 1 · sealed') + '</span>', { w: 400, h: 154, cls: 'vdb-box', tone: 'blue' }) +
        IDS.map(function (i, k) { return I(chips[k], cx(k), cy(k) + 12, fmt('id {0}', i), { cls: 'vdb-chip vdb-c-id', tone: 'blue' }); }).join('') +
        I('vdb-c-ud-s2', 440, 22, '<span class="vdb-lbl">segment 2 · new writes</span>', { w: 340, h: 76, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-c-ud-n42', 456, 54, 'id 42 · v2', { cls: 'vdb-chip vdb-c-id', tone: 'purple', style: 'width:92px' }) +
        I('vdb-c-ud-qh', 20, 190, fmt('query, k = 5 · {0} candidates fetched', CANDS.length), { cls: 'vdb-lbl' }) +
        CANDS.map(function (c, k) {
          return I(cands[k], 20 + k * 82, 212, fmt('id {0}', c[0]) + (c[1] === 2 ? ' v2' : ''), { cls: 'vdb-chip vdb-c-id', tone: 'gray', style: 'width:74px' });
        }).join('') +
        I('vdb-c-ud-th', 20, 254, '<span class="vdb-c" style="width:70px">when</span><span class="vdb-c" style="width:110px">deleted share</span><span class="vdb-c g"></span>' +
          '<span class="vdb-c r" style="width:90px">recall@10</span><span class="vdb-c r" style="width:70px">p95</span>', { w: 470, h: 16, cls: 'vdb-row vdb-head' }) +
        TL.map(function (t, k) {
          return I(tls[k], 20, 274 + k * 29, '<span class="vdb-c m" style="width:70px">' + t[0] + '</span><span class="vdb-c m" style="width:110px">' + K.dyn(tls[k] + 'p', Math.round(t[1] * 100) + '%') + '</span>' +
            '<span class="vdb-c g">' + K.bar(tls[k] + 'b') + '</span><span class="vdb-c m r" style="width:90px">' + K.dyn(tls[k] + 'r', t[2].toFixed(2)) + '</span>' +
            '<span class="vdb-c m r" style="width:70px">' + K.dyn(tls[k] + 'l', t[3].toFixed(1) + ' ms') + '</span>', { w: 470, h: 26, cls: 'vdb-row', tone: k === 2 ? 'red' : k === 1 ? 'amber' : 'green' });
        }).join('') +
        I('vdb-c-ud-n', 510, 256, '–', { w: 270, cls: 'vdb-note' }) +
        moral(K, 'vdb-c-ud-moral', 'Deletes are cheap now and costly later: compact on a schedule'),
      steps: [
        { line: [1], say: 'Many vector stores write data in <b>segments</b>. Once a segment is built and indexed, it is <b>sealed</b>: rebuilding its graph for every change would be far too slow.', run: function (a) {
          paint(a, seg);
          dead(a, []);
        }, wait: 3600 },
        { line: [5, 6, 7, 8, 13], say: 'Product 42’s description changes, so it gets a <b>new vector</b>. An <b>upsert</b> writes version 2 into a fresh segment and marks the old copy deleted.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42');
          dead(a, [42]);
        }, wait: 3800 },
        { line: [10, 11, 13], say: 'Product 7 is withdrawn. A <b>delete</b> only sets a <b>tombstone</b>: the vector stays, because other graph links pass through it.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42');
          dead(a, [42, 7]);
        }, wait: 3600 },
        { line: [14, 15, 16, 17, 18], say: 'A query for the top 5 meets two tombstones among its candidates, so it must fetch <b>7</b> to return <b>5</b>. Every tombstone is wasted work.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42 vdb-c-ud-qh ' + cands.join(' '));
          dead(a, [42, 7]);
          candMark(a);
        }, wait: 3800 },
        { line: [3], say: 'Tombstones pile up. In this example, at <b>30% deleted</b> recall@10 has slipped to 0.89 and p95 grew from 2.0 to 3.1 ms: the graph routes through dead nodes.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42 vdb-c-ud-th ' + tls.slice(0, 3).join(' '));
          dead(a, [42, 7]);
          a.later(200, function () { tlBars(a); });
        }, wait: 4000 },
        { line: [20, 21, 22, 23, 25, 26], say: '<b>Compaction</b> rebuilds a clean segment: dead copies dropped, new versions merged in. 9 live vectors, 0 tombstones, recall and speed restored.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-th ' + tls.join(' '));
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'segment 1 · compacted');
          a.hide(chips[1]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          tlBars(a);
        }, wait: 4000 },
        { line: [8], say: '<b>Freshness</b>: in many engines a new write becomes searchable only after a short refresh or index step. Do not promise “instantly visible” without testing it.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-n');
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'segment 1 · compacted');
          a.hide([chips[1]]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          K.tone(a, 'vdb-c-ud-n', 'blue');
          a.text('vdb-c-ud-n', 'Write path: upsert → buffer → searchable after refresh → merged at compaction.');
        }, wait: 3800 },
        { line: [3, 20], say: 'Run it like any housekeeping job: alert when the deleted share passes about <b>20%</b> (example), compact <b>off-peak</b>, and re-check recall afterwards.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-th vdb-c-ud-n ' + tls.join(' '));
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'segment 1 · compacted');
          a.hide([chips[1]]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          tlBars(a);
          K.tone(a, 'vdb-c-ud-n', 'amber');
          a.text('vdb-c-ud-n', 'Compaction needs spare memory and CPU while the old and new segments both exist.');
        }, wait: 3800 },
        { line: [0], say: 'Plan for updates and deletes from day one: they are routine, and their cost arrives later.', run: function (a) {
          paint(a, seg + ' vdb-c-ud-moral');
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'segment 1 · compacted');
          a.hide([chips[1]]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Re-ranking ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var C = [['Delivery times by region', 0.83, 0.42], ['Edit your address before dispatch', 0.82, 0.91],
      ['Address formats for Japan', 0.80, 0.30], ['Delivery fees explained', 0.79, 0.15],
      ['Changing an order after you pay', 0.78, 0.88], ['Cancel or change an order', 0.77, 0.60]];
    var ANN = 8, PER = 1.2, N1 = 50, BUDGET = 150;
    var NS = [20, 50, 100, 200];
    var ORD = range(C.length).sort(function (i, j) { return C[j][2] - C[i][2]; });
    var STAGE2 = Math.round(N1 * PER), TOT = ANN + STAGE2;
    var NT = NS.map(function (n) { return Math.round(ANN + n * PER); });
    if (ORD.join() !== '1,4,5,0,2,3' || STAGE2 !== 60 || TOT !== 68 || NT.join() !== '32,68,128,248' || NT.filter(function (t) { return t > BUDGET; }).length !== 1)
      throw new Error('re-ranking: data');
    var rows = C.map(function (c, i) { return 'vdb-c-rr-r' + i; });
    var Y = function (r) { return 96 + r * 40; };
    var st = ['vdb-c-rr-p0', 'vdb-c-rr-p1', 'vdb-c-rr-p2', 'vdb-c-rr-p3'];
    var tiles = ['vdb-c-rr-t0', 'vdb-c-rr-t1', 'vdb-c-rr-t2'];
    var ns = NS.map(function (n, i) { return 'vdb-c-rr-n' + i; });
    var fillRR = function (a) { C.forEach(function (c, i) { a.text(rows[i] + 'v', c[2].toFixed(2)); a.css(rows[i] + 'b', 'width', (100 * c[2]).toFixed(0) + '%'); }); };
    var reorder = function (a) { ORD.forEach(function (i, r) { a.move(rows[i], 20, Y(r)); }); };
    var top3 = function (a) { ORD.forEach(function (i, r) { if (r < 3) { K.tone(a, rows[i], 'green'); } else a.add(rows[i], 'dim'); }); };
    var base = st.join(' ') + ' vdb-c-rr-w0 vdb-c-rr-w1 vdb-c-rr-w2 vdb-c-rr-h ' + rows.join(' ');
    var paint = K.paint;

    S.push({
      level: 'adv', id: 're-ranking', title: 'Re-ranking', pillar: 'Quality', file: 'rerank.py',
      tag: 'Two stages: a fast vector search fetches a <b>wide</b> list, then a slower, smarter <b>re-ranker</b> reads query and document together and reorders the top. Quality goes up; cost grows with the list size.',
      code: [
        '# Two-stage retrieval: cheap ANN, then a re-ranker',
        'def rerank(query, doc):     # stand-in for a cross-encoder',
        '    return RERANK[doc]',
        '',
        'STAGE1 = ["c1", "c2", "c3", "c4", "c5", "c6"]  # of 50',
        'RERANK = {"c1": 0.42, "c2": 0.91, "c3": 0.30,',
        '          "c4": 0.15, "c5": 0.88, "c6": 0.60}',
        'q = "can I change the delivery address after ordering?"',
        'final = sorted(STAGE1, key=lambda d: -rerank(q, d))[:3]',
        'print(final)                # [\'c2\', \'c5\', \'c6\']',
        '',
        'ANN_MS, PER_DOC_MS, BUDGET = 8, 1.2, 150   # example',
        'for n in (20, 50, 100, 200):',
        '    total = ANN_MS + n * PER_DOC_MS',
        '    print(n, round(total), "ok" if total <= BUDGET else "over")',
        '# 20 32 ok · 50 68 ok · 100 128 ok · 200 248 over'
      ].join('\n'),
      html: LL.svg(['M 172 40 L 196 40', 'M 382 40 L 406 40', 'M 612 40 L 636 40'].map(function (d, i) { return K.wire('vdb-c-rr-w' + i, d, { cls: 'vdb-w' }); }).join('')) +
        [['query', '“change delivery address?”'], ['stage 1 · ANN', 'top 50 · 8 ms'], ['stage 2 · re-ranker', '50 → top 3 · 60 ms'], ['answer', 'top 3 to the user']].map(function (t, i) {
          return I(st[i], [20, 200, 410, 640][i], 14, '<div class="vdb-c-stage">' + t[0] + '<small>' + t[1] + '</small></div>', { w: [150, 180, 200, 140][i], cls: 'vdb-box', tone: ['purple', 'blue', 'amber', 'green'][i] });
        }).join('') +
        I('vdb-c-rr-h', 20, 76, '<span class="vdb-c" style="width:36px">#</span><span class="vdb-c g">candidate</span><span class="vdb-c r" style="width:66px">stage 1</span>' +
          '<span class="vdb-c r" style="width:66px">re-rank</span><span class="vdb-c" style="width:80px"></span>', { w: 500, h: 16, cls: 'vdb-row vdb-head' }) +
        C.map(function (c, i) {
          return I(rows[i], 20, Y(i), '<span class="vdb-c m" style="width:36px">' + (i + 1) + '</span><span class="vdb-c g"><b class="vdb-chip gray">c' + (i + 1) + '</b> ' + c[0] + '</span>' +
            '<span class="vdb-c m r" style="width:66px">' + c[1].toFixed(2) + '</span><span class="vdb-c m r" style="width:66px">' + K.dyn(rows[i] + 'v', '') + '</span>' +
            '<span class="vdb-c" style="width:80px">' + K.bar(rows[i] + 'b') + '</span>', { w: 500, h: 34, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        [['stage 1', ANN + ' ms'], ['stage 2', STAGE2 + ' ms'], ['total / budget', TOT + ' / ' + BUDGET + ' ms']].map(function (t, i) {
          return I(tiles[i], 540, 76 + i * 74, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 240, h: 64, cls: 'vdb-tile', tone: ['blue', 'amber', 'green'][i] });
        }).join('') +
        NS.map(function (n, i) {
          return I(ns[i], 540, 76 + i * 40, '<span class="vdb-c m" style="width:80px">' + fmt('top {0}', n) + '</span><span class="vdb-c m g r">' + NT[i] + ' ms</span>', { w: 240, h: 34, cls: 'vdb-row', tone: NT[i] > BUDGET ? 'red' : n === N1 ? 'green' : 'gray' });
        }).join('') +
        I('vdb-c-rr-n', 540, 244, '–', { w: 240, cls: 'vdb-note' }) +
        moral(K, 'vdb-c-rr-moral', 'Retrieve wide and cheap, then re-rank narrow and smart'),
      steps: [
        { line: [0], say: 'A customer asks: “Can I change the delivery address after ordering?” The answer pipeline has <b>two stages</b>.', run: function (a) {
          paint(a, st.join(' ') + ' vdb-c-rr-w0 vdb-c-rr-w1 vdb-c-rr-w2');
        }, wait: 3200 },
        { line: [4], say: 'Stage 1: a fast vector search fetches the top <b>50</b> candidates in about 8 ms. Here are the first six, in stage-1 order.', run: function (a) {
          paint(a, base);
        }, wait: 3400 },
        { line: [4], say: 'Stage 1 embeds query and document <b>separately</b>, one vector each. It sees the topic (“delivery”), so “Delivery times by region” comes first, though it does not answer the question.', run: function (a) {
          paint(a, base);
          K.tone(a, rows[0], 'amber');
        }, wait: 4000 },
        { line: [1, 2], say: 'Stage 2: a <b>re-ranker</b> (a cross-encoder model) reads the query and each document <b>together</b> and scores how well the document answers it.', run: function (a) {
          paint(a, base);
          a.later(200, function () { fillRR(a); });
        }, wait: 3800 },
        { line: [8], say: 'Sort by the re-ranker’s score. The rows reorder: the address and order-change articles rise, the general delivery pages sink.', run: function (a) {
          paint(a, base);
          fillRR(a); reorder(a);
        }, wait: 3600 },
        { line: [8, 9], say: 'Return the top 3: c2, c5, c6. “Changing an order after you pay” jumped from <b>#5 to #2</b>; the stage-1 winner dropped to #4.', run: function (a) {
          paint(a, base);
          fillRR(a); reorder(a); top3(a);
        }, wait: 3800 },
        { line: [11, 13], say: 'Cost: the re-ranker is slow per document. In this example 50 × 1.2 ms = <b>60 ms</b>, so the whole answer takes <b>68 ms</b> of a 150 ms budget.', run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          fillRR(a); reorder(a); top3(a);
        }, wait: 3800 },
        { line: [12, 13, 14, 15], say: 'Re-ranking cost grows <b>linearly</b> with the list: top 200 would take 248 ms and break the budget. And it can only reorder what stage 1 found.', run: function (a) {
          paint(a, base + ' vdb-c-rr-n ' + ns.join(' '));
          fillRR(a); reorder(a); top3(a);
          K.tone(a, 'vdb-c-rr-n', 'amber');
          a.text('vdb-c-rr-n', 'If the right document is not in the top 50, no re-ranker can save it: stage-1 recall still matters.');
        }, wait: 4000 },
        { line: [0], say: 'Two stages give speed <b>and</b> quality: a wide, cheap net, then a careful judge for the few that matter.', run: function (a) {
          paint(a, base + ' vdb-c-rr-moral ' + tiles.join(' '));
          fillRR(a); reorder(a); top3(a);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-quantization': {
      facts: [['PQ', 'Product quantisation: split a vector into M pieces, store each as a centroid id'],
        ['Codebook', 'The 256 centroids for one piece position, learnt by k-means; 256 ids fit in 1 byte'],
        ['Compression', '768 float32 (3,072 bytes) → 96 one-byte codes = 32× smaller'],
        ['ADC', 'Asymmetric distance: exact query vs compressed vectors, via per-query lookup tables'],
        ['Re-scoring', 'Recompute exact distances for the short list with the original vectors']],
      pitfalls: ['Training codebooks on too few or unrepresentative vectors, so the centroids fit badly.',
        'Shipping PQ without measuring recall, then wondering why answers got worse.',
        'Throwing away the original vectors, leaving no way to re-score or re-train.'],
      uses: ['Fitting hundreds of millions of vectors in RAM on a few machines.',
        'IVF + PQ indexes (for example in FAISS) for very large collections.',
        'Other options: scalar quantisation (float32 → 8-bit), half precision (float16) or binary codes.'],
      interview: [{ q: 'How does PQ reach 32× compression for 768-dimensional vectors?', a: 'It splits each vector into 96 pieces of 8 numbers and stores one byte (a centroid id from 256) per piece: 96 bytes instead of 3,072.' },
        { q: 'How do you get recall back after PQ?', a: 'Use the compressed index to fetch a longer short list, then re-score it with full-precision vectors.' }]
    },
    'sharding-replication': {
      facts: [['Shard', 'One part of the data, with its own index, on its own machine'],
        ['Scatter-gather', 'Send the query to all shards, then merge their top-k lists'],
        ['Replica', 'A full copy of a shard, for throughput and failover'],
        ['Tail latency', 'The query waits for the slowest shard, so p99 grows with shard count'],
        ['Hedged request', 'Send a late query to a second replica and take whichever answers first']],
      pitfalls: ['Asking each shard for k / (number of shards) results: the true top-k may all be on one shard.',
        'Sharding by meaning (cluster) for balance, then finding that hot topics overload one shard.',
        'Ignoring the write path: replicas that miss updates return different answers.'],
      uses: ['Collections too big for one machine’s memory.',
        'High query rates served by many replicas behind a load balancer.',
        'Multi-zone replicas so one data-centre failure does not stop search.'],
      interview: [{ q: 'Why does a sharded vector search usually query every shard?', a: 'Vectors are placed by id, not by meaning, so any shard may hold the nearest neighbours.' },
        { q: 'How do replicas reduce tail latency?', a: 'Load spreads over copies, and a slow request can be hedged to another copy; the first answer wins.' }]
    },
    'updates-deletes': {
      facts: [['Upsert', 'Insert or replace by id: writes a new version, retires the old'],
        ['Tombstone', 'A “deleted” mark checked at query time; the data stays until compaction'],
        ['Segment', 'An immutable chunk of data with its own index, sealed once built'],
        ['Compaction', 'Rewriting segments without deleted entries and merging small segments'],
        ['Refresh', 'The step that makes new writes visible to search; timing differs by engine']],
      pitfalls: ['Never compacting: deleted share creeps up, queries slow down and recall slips.',
        'Re-embedding a whole catalogue as upserts at peak time, starving queries of CPU.',
        'Promising users that an edit is searchable “immediately” without checking the engine’s refresh behaviour.'],
      uses: ['Product catalogues where prices and descriptions change daily.',
        'Right-to-erasure requests: make sure deleted data is physically removed by compaction, not only tombstoned.',
        'Nightly compaction jobs with alerts on deleted share.'],
      interview: [{ q: 'Why not delete a vector from an HNSW graph immediately?', a: 'Other nodes link through it; removing it means repairing the graph. Marking it deleted is cheap, and compaction rebuilds later.' },
        { q: 'What does a high deleted share do to search?', a: 'Queries walk and score dead entries, so they fetch more candidates, run slower and can lose recall.' }]
    },
    're-ranking': {
      facts: [['Bi-encoder', 'Encodes query and document separately; vectors can be pre-computed and indexed'],
        ['Cross-encoder', 'Reads query and document together; more accurate, too slow for the whole corpus'],
        ['Two-stage retrieval', 'Cheap, wide retrieval, then an expensive re-ranker on the short list'],
        ['Cost', 'Grows linearly with the number of candidates re-ranked']],
      pitfalls: ['Re-ranking too few candidates: the re-ranker cannot recover what stage 1 missed.',
        'Re-ranking too many and blowing the latency budget.',
        'Judging the re-ranker on vibes instead of a labelled golden set.'],
      uses: ['RAG pipelines: retrieve 50–100 chunks, re-rank, send the best few to the LLM.',
        'Support search where the best answer is often not the most “on-topic” page.',
        'E-commerce: re-rank by relevance plus business signals such as stock.'],
      interview: [{ q: 'Why not use a cross-encoder for the whole search?', a: 'It must run the model once per query–document pair, which is far too slow for millions of documents; it only fits a short list.' },
        { q: 'How do you choose how many candidates to re-rank?', a: 'Measure quality and latency for several list sizes on a golden set and pick the smallest size that meets the quality target within budget.' }]
    }
  });
})();
