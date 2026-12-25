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
    var REC = [['HNSW・float32 そのまま', 0.97, 'green'], ['PQ コードのみ', 0.78, 'red'], ['PQ + 上位 100 を再スコア', 0.95, 'green']];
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
      level: 'adv', id: 'product-quantization', title: '直積量子化（PQ）', pillar: '圧縮', file: 'pq.py',
      tag: 'PQ はベクトルを小片に分け、各小片について<b>最も近いセントロイドの ID</b> だけを保存します。多数の浮動小数点数の代わりに 1 バイトです。メモリは約 <b>32×</b> 減りますが、recall も下がるので、上位候補は再スコアします。',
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
        I('vdb-c-pq-lb', 20, 14, fmt('ベクトル 1 本 · float32 の数 {0} 個 = <b>{1} バイト</b>', VEC.length, VEC.length * 4), { cls: 'label' }) +
        VEC.map(function (x, i) { return I(cells[i], 20 + i * 62, 40, sgn(x), { w: 56, cls: 'vdb-box vdb-c-cell', tone: 'gray' }); }).join('') +
        range(M).map(function (g) {
          return I(cbs[g], 20 + g * 194, 98, '<div class="hd">' + fmt('コードブック {0}', g + 1) + '</div>セントロイド 256 個<small>k-means で学習</small>', { w: 180, cls: 'vdb-box vdb-c-cb', tone: GT[g] });
        }).join('') +
        range(M).map(function (g) {
          return I(cds[g], 20 + g * 194, 186, '<b>' + fmt('コード {0}', CODES[g]) + '</b><small>≈ (' + sgn(CENT[g][0]) + ', ' + sgn(CENT[g][1]) + ')</small>', { w: 180, cls: 'vdb-box vdb-c-code', tone: GT[g] });
        }).join('') +
        I('vdb-c-pq-sum', 20, 250, fmt('保存量：<b>{0} コード × 1 バイト = {0} バイト</b>（元は {1}、8× 小さい） · 誤差² = {2}', M, VEC.length * 4, ERR.toFixed(4)), { cls: 'label' }) +
        [['float32 · 数 768 個', '3,072 B'], ['PQ · コード 96 個', '96 B'], ['100 万ベクトル（float32）', '3.07 GB'], ['100 万ベクトル（PQ）', '96 MB']].map(function (t, i) {
          return I(tiles[i], 20 + i * 192, 284, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 182, h: 64, cls: 'vdb-tile', tone: i % 2 ? 'green' : 'gray' });
        }).join('') +
        REC.map(function (r, i) {
          return I(recs[i], 20, 270 + i * 38, '<span class="vdb-c" style="width:210px">' + r[0] + '</span><span class="vdb-c g">' + K.bar(recs[i] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:96px">' + fmt('recall {0}', r[1].toFixed(2)) + '</span>', { w: 470, h: 32, cls: 'vdb-row', tone: r[2] });
        }).join('') +
        I('vdb-c-pq-n', 510, 270, '–', { w: 270, cls: 'vdb-note' }) +
        moral(K, 'vdb-c-pq-moral', '圧縮してメモリに収め、絞った候補だけ正確に再スコアする'),
      steps: [
        { line: [1], say: '保存されたベクトルは <b>float32</b> の数の並びで、1 つ 4 バイトです。この例は 8 個で 32 バイト。実際は数百個あります。', run: function (a) {
          paint(a, top);
        }, wait: 3200 },
        { line: [2, 3], say: 'PQ はベクトルを 2 個ずつの<b>M = 4</b> 本のサブベクトルに分けます。各小片は別々に圧縮されます。', run: function (a) {
          paint(a, top);
          split(a);
        }, wait: 3200 },
        { line: [4, 5], say: '小片の位置ごとに<b>コードブック</b>があります。学習用ベクトルに k-means をかけて得た、典型的な小片（セントロイド）256 個です。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' '));
          split(a);
        }, wait: 3400 },
        { line: [6, 7, 8, 9, 10, 11, 12], say: '各小片を<b>最も近いセントロイドの ID</b> に置き換えます。256 通りは <b>1 バイト</b>に収まるので、ベクトルは 4 バイトになります。誤差は小さいですが、ゼロではありません。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum');
          split(a);
        }, wait: 4000 },
        { line: [14, 15, 16, 17], say: '実際の規模では、float32 の数 768 個 = <b>3,072 バイト</b>、96 片の PQ = <b>96 バイト</b>で 32× 小さくなります。100 万ベクトルなら 3.07 GB が 96 MB になります。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum ' + tiles.join(' '));
          split(a);
        }, wait: 4000 },
        { line: [19, 20, 21], say: '検索も速いままです。クエリごとに、各クエリ小片から 256 個のセントロイドへの距離表を 1 つ作ります。すると保存ベクトル 1 本あたり 768 回の掛け算ではなく、<b>96 回の表引き</b>で済みます。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-sum ' + tiles.join(' '));
          split(a);
          a.add(cbs.concat(cds), 'glow');
        }, wait: 4000 },
        { line: [10, 12], say: '欠点：距離は<b>近似</b>になります。この例のベンチマークでは、PQ コードだけだと recall@10 が 0.97 から <b>0.78</b> に落ちます。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' ' + recs.slice(0, 2).join(' '));
          split(a);
          a.later(200, function () { recBars(a); });
        }, wait: 3800 },
        { line: [1], say: '対策：PQ で上位 <b>100</b> 件の候補を選び、ディスクに置いた元のベクトルで<b>再スコア</b>します。わずかな追加作業で recall は <b>0.95</b> まで戻ります。', run: function (a) {
          paint(a, top + ' ' + cbs.join(' ') + ' ' + cds.join(' ') + ' vdb-c-pq-n ' + recs.join(' '));
          split(a); recBars(a);
          K.tone(a, 'vdb-c-pq-n', 'green');
          a.text('vdb-c-pq-n', 'RAM には小さなコード、SSD には最後の 100 件の再スコア用の元データを置きます。');
        }, wait: 4000 },
        { line: [0], say: 'PQ は巨大なコレクションをメモリに収める方法です。recall の低下を測り、再スコアの段階を残しましょう。', run: function (a) {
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
      level: 'adv', id: 'sharding-replication', title: 'シャーディングとレプリケーション', pillar: 'スケール', file: 'shards.py',
      tag: '<b>シャーディング</b>はベクトルを複数マシンに分けて収めます。クエリは全シャードに送られ、結果が統合されます。<b>レプリカ</b>は各シャードを複製し、処理量と障害時の切り替えを担います。遅延は最も遅いシャードで決まります。',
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
        I('vdb-c-sr-co', 290, 16, '<div class="hd center">coordinator</div><div class="vdb-c-stage">' + K.dyn('vdb-c-sr-cov', 'クエリ受信') + '</div>', { w: 220, cls: 'vdb-box', tone: 'purple' }) +
        NAMES.map(function (n, s) {
          return I(sh[s], SX[s], 98, '<div class="hd">' + fmt('シャード {0}', n) + '</div><small>' + fmt('{0} ベクトル', comma(N / NS)) + '</small><span class="vdb-c-top">' + K.dyn(sh[s] + 't', '') + '</span>',
            { w: 200, h: 92, cls: 'vdb-box vdb-c-shard', tone: 'blue' });
        }).join('') +
        reps.map(function (id, i) {
          var s = Math.floor(i / 2);
          return I(id, SX[s] + (i % 2) * 104, 200, fmt('{0} · コピー {1}', NAMES[s], i % 2 + 1), { w: 96, cls: 'vdb-box vdb-c-rep', tone: 'gray' });
        }).join('') +
        I('vdb-c-sr-g', 20, 252, '<span class="vdb-c">global top-3</span><span class="vdb-c m g r">' +
          GLOBAL.map(function (g) { return NAMES[g[1]] + ' ' + g[0].toFixed(2); }).join(' · ') + '</span>', { w: 380, h: 34, cls: 'vdb-row', tone: 'green' }) +
        I('vdb-c-sr-n', 20, 296, '–', { w: 380, cls: 'vdb-note' }) +
        NAMES.map(function (n, s) {
          return I(lats[s], 420, 252 + s * 34, '<span class="vdb-c m" style="width:70px">' + fmt('シャード {0}', n) + '</span><span class="vdb-c g">' + K.bar(lats[s] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:56px">' + K.dyn(lats[s] + 'v', '') + '</span>', { w: 360, h: 30, cls: 'vdb-row', tone: 'blue' });
        }).join('') +
        I('vdb-c-sr-tot', 420, 356, '<span class="vdb-c">' + fmt('クエリ時間 = 最も遅いシャード + 統合 {0} ms', MERGE) + '</span><span class="vdb-c m g r">' + K.dyn('vdb-c-sr-totv', '') + '</span>', { w: 360, h: 32, cls: 'vdb-row', tone: 'amber' }) +
        moral(K, 'vdb-c-sr-moral', '収めるためにシャード、捌くためにレプリカ。速さは最も遅いシャードで決まる'),
      steps: [
        { line: [2, 3], say: fmt('Lumen Docs には 768 次元のベクトルが <b>{0} 百万</b>本あり、インデックスのオーバーヘッドを除いても float32 で <b>36.9 GB</b> です。マシン 1 台では足りません。', N / 1e6), run: function (a) {
          paint(a, 'vdb-c-sr-co vdb-c-sr-n');
          K.tone(a, 'vdb-c-sr-n', 'amber');
          a.text('vdb-c-sr-n', '12,000,000 × 768 × 4 バイト ≈ 36.9 GB。さらにグラフインデックスとメタデータが加わります。');
        }, wait: 3600 },
        { line: [4, 5, 6, 7], say: '<b>シャード</b>に分けます。ベクトル ID のハッシュで 3 つのシャードの 1 つを選ぶので、各マシンは約 <b>400 万</b>本のベクトルと自分のインデックスを持ちます。', run: function (a) {
          paint(a, base);
        }, wait: 3400 },
        { line: [10], say: '<b>スキャッター</b>：コーディネーターがクエリを<b>すべての</b>シャードに送ります。ベクトルは意味ではなく ID で配置されたので、どのシャードにも最近傍がありえます。', run: function (a) {
          paint(a, base + ' ' + ups.join(' '));
          a.text('vdb-c-sr-cov', '3 シャードへ送信');
          NAMES.forEach(function (n, s) { a.send('vdb-c-sr-co', sh[s], 'q'); });
        }, wait: 3600 },
        { line: [5, 6, 7], say: '各シャードは自分のインデックスを検索し、<b>ローカル上位 3 件</b>を返します。全体の上位 3 件が 1 つのシャードに集まっていることもあるので、各シャードは k 件すべてを返す必要があります。', run: function (a) {
          paint(a, base + ' ' + ups.join(' '));
          a.text('vdb-c-sr-cov', '3 つの応答を待機中');
          tops(a);
        }, wait: 3800 },
        { line: [11, 12, 14, 16], say: '<b>ギャザー</b>：コーディネーターが 9 件のヒットを<b>全体の上位 3 件</b>に統合します：C 0.93、A 0.91、B 0.88。', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g');
          a.text('vdb-c-sr-cov', '統合 → 上位 3 件');
          tops(a);
          NAMES.forEach(function (n, s) { a.send(sh[s], 'vdb-c-sr-co', 'top-3', 'ok'); });
        }, wait: 3600 },
        { line: [13, 14, 16], say: '遅延：シャードの応答は 8、11、<b>35 ms</b>。クエリは最も遅いシャードを待つので <b>37 ms</b> かかります。シャードが増えるほど、遅いものに当たる確率も増えます。', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-tot ' + lats.join(' '));
          a.text('vdb-c-sr-cov', '統合 → 上位 3 件');
          tops(a);
          a.later(200, function () { latBars(a, false); });
        }, wait: 3800 },
        { line: [17, 18], say: '<b>レプリカ</b>：各シャードを 2 つ複製します。読み取りがコピーに分散して処理量が増え、C のもう一方のコピーへの<b>ヘッジ</b>リクエストは 12 ms で応答し、合計 <b>14 ms</b> になります。', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-tot ' + lats.join(' ') + ' ' + reps.join(' '));
          a.text('vdb-c-sr-cov', '統合 → 上位 3 件');
          tops(a);
          latBars(a, true);
          K.tone(a, reps, 'green');
        }, wait: 4000 },
        { line: [4], say: '<b>フェイルオーバー</b>：シャード A のコピー 1 が停止。コピー 2 が応答を続け、結果は欠けません。書き込みはすべてのコピーに届けないと、内容がずれていきます。', run: function (a) {
          paint(a, base + ' ' + ups.join(' ') + ' vdb-c-sr-g vdb-c-sr-n ' + reps.join(' '));
          a.text('vdb-c-sr-cov', '統合 → 上位 3 件');
          tops(a);
          K.tone(a, reps, 'green');
          K.tone(a, reps[0], 'red'); a.add(reps[0], 'dim');
          K.tone(a, 'vdb-c-sr-n', 'blue');
          a.text('vdb-c-sr-n', 'レプリカがなければ、シャード A を失うと全回答からデータの 3 分の 1 が黙って消えます。');
        }, wait: 4000 },
        { line: [0], say: 'データが収まらなくなったらシャード化し、トラフィックと安全のためにレプリカを足し、<b>最も遅い</b>シャードを監視しましょう。', run: function (a) {
          paint(a, base + ' vdb-c-sr-g vdb-c-sr-tot vdb-c-sr-moral ' + lats.join(' ') + ' ' + reps.join(' '));
          a.text('vdb-c-sr-cov', '統合 → 上位 3 件');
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
    var TL = [['1 週目', 0, 0.96, 2.0], ['4 週目', 0.10, 0.95, 2.2], ['9 週目', 0.30, 0.89, 3.1], ['compacted', 0, 0.96, 2.0]];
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
      level: 'adv', id: 'updates-deletes', title: '更新と削除', pillar: '運用', file: 'segments.py',
      tag: '多くのベクトルインデックスはその場で書き換えません。<b>更新</b>は新しい版を書き、<b>削除</b>は<b>トゥームストーン</b>（削除マーク）を残します。クエリは削除マークを飛ばし、速度や recall が落ちる前に<b>コンパクション</b>で掃除します。',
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
        I('vdb-c-ud-s1', 20, 22, '<span class="vdb-lbl">' + K.dyn('vdb-c-ud-s1v', 'セグメント 1 · 確定済み') + '</span>', { w: 400, h: 154, cls: 'vdb-box', tone: 'blue' }) +
        IDS.map(function (i, k) { return I(chips[k], cx(k), cy(k) + 12, fmt('id {0}', i), { cls: 'vdb-chip vdb-c-id', tone: 'blue' }); }).join('') +
        I('vdb-c-ud-s2', 440, 22, '<span class="vdb-lbl">セグメント 2 · 新しい書き込み</span>', { w: 340, h: 76, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-c-ud-n42', 456, 54, 'id 42 · v2', { cls: 'vdb-chip vdb-c-id', tone: 'purple', style: 'width:92px' }) +
        I('vdb-c-ud-qh', 20, 190, fmt('クエリ k = 5 · 候補 {0} 件を取得', CANDS.length), { cls: 'vdb-lbl' }) +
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
        moral(K, 'vdb-c-ud-moral', '削除は今は安く、後で高くつく：定期的にコンパクションを'),
      steps: [
        { line: [1], say: '多くのベクトルストアはデータを<b>セグメント</b>単位で書きます。セグメントは作成してインデックス化すると<b>確定</b>されます。変更のたびにグラフを作り直すのは遅すぎるからです。', run: function (a) {
          paint(a, seg);
          dead(a, []);
        }, wait: 3600 },
        { line: [5, 6, 7, 8, 13], say: '商品 42 の説明が変わり、<b>新しいベクトル</b>が必要になりました。<b>アップサート</b>は版 2 を新しいセグメントに書き、古いコピーを削除済みにします。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42');
          dead(a, [42]);
        }, wait: 3800 },
        { line: [10, 11, 13], say: '商品 7 が販売終了になりました。<b>削除</b>は<b>削除マーク</b>を付けるだけです。他のグラフのリンクが経由しているので、ベクトル自体は残ります。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42');
          dead(a, [42, 7]);
        }, wait: 3600 },
        { line: [14, 15, 16, 17, 18], say: '上位 5 件のクエリが候補の中で削除マークに 2 つ出会うので、<b>5</b> 件返すために <b>7</b> 件取得する必要があります。削除マークはすべて無駄な作業です。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42 vdb-c-ud-qh ' + cands.join(' '));
          dead(a, [42, 7]);
          candMark(a);
        }, wait: 3800 },
        { line: [3], say: '削除マークがたまっていきます。この例では<b>削除率 30%</b> で recall@10 が 0.89 に下がり、p95 は 2.0 から 3.1 ms に伸びました。グラフが死んだノードを経由するからです。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-s2 vdb-c-ud-n42 vdb-c-ud-th ' + tls.slice(0, 3).join(' '));
          dead(a, [42, 7]);
          a.later(200, function () { tlBars(a); });
        }, wait: 4000 },
        { line: [20, 21, 22, 23, 25, 26], say: '<b>コンパクション</b>はきれいなセグメントを作り直します。死んだコピーを捨て、新しい版を統合。生きたベクトル 9 本、削除マーク 0、recall と速度が戻ります。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-th ' + tls.join(' '));
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'セグメント 1 · コンパクション済み');
          a.hide(chips[1]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          tlBars(a);
        }, wait: 4000 },
        { line: [8], say: '<b>鮮度</b>：多くのエンジンでは、新しい書き込みは短いリフレッシュやインデックス処理の後で初めて検索できます。テストせずに「すぐ反映」と約束しないこと。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-n');
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'セグメント 1 · コンパクション済み');
          a.hide([chips[1]]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          K.tone(a, 'vdb-c-ud-n', 'blue');
          a.text('vdb-c-ud-n', '書き込みの流れ：アップサート → バッファ → リフレッシュ後に検索可能 → コンパクションで統合。');
        }, wait: 3800 },
        { line: [3, 20], say: 'ほかの定期メンテナンスと同じように運用します。削除率が約 <b>20%</b>（例）を超えたら通知し、<b>オフピーク</b>にコンパクションし、その後 recall を再確認します。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-th vdb-c-ud-n ' + tls.join(' '));
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'セグメント 1 · コンパクション済み');
          a.hide([chips[1]]);
          K.tone(a, chips[6], 'purple');
          K.tone(a, 'vdb-c-ud-s1', 'green');
          tlBars(a);
          K.tone(a, 'vdb-c-ud-n', 'amber');
          a.text('vdb-c-ud-n', 'コンパクション中は新旧のセグメントが両方存在するので、メモリと CPU の余裕が必要です。');
        }, wait: 3800 },
        { line: [0], say: '更新と削除は初日から計画を。日常的な作業で、コストは後からやってきます。', run: function (a) {
          paint(a, seg + ' vdb-c-ud-moral');
          dead(a, []);
          a.text('vdb-c-ud-s1v', 'セグメント 1 · コンパクション済み');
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
    var C = [['地域別の配送日数', 0.83, 0.42], ['発送前に住所を変更する', 0.82, 0.91],
      ['日本の住所の書き方', 0.80, 0.30], ['配送料について', 0.79, 0.15],
      ['支払い後に注文を変更する', 0.78, 0.88], ['注文のキャンセル・変更', 0.77, 0.60]];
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
      level: 'adv', id: 're-ranking', title: 'リランキング', pillar: '品質', file: 'rerank.py',
      tag: '2 段階です。速いベクトル検索で<b>広め</b>のリストを取り、遅くて賢い<b>リランカー</b>がクエリと文書を一緒に読んで上位を並べ替えます。品質は上がり、コストはリストの長さに比例します。',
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
        [['クエリ', '「配送先を変えられる？」'], ['段階 1 · ANN', '上位 50 · 8 ms'], ['段階 2 · リランカー', '50 → 上位 3 · 60 ms'], ['回答', '上位 3 件をユーザーへ']].map(function (t, i) {
          return I(st[i], [20, 200, 410, 640][i], 14, '<div class="vdb-c-stage">' + t[0] + '<small>' + t[1] + '</small></div>', { w: [150, 180, 200, 140][i], cls: 'vdb-box', tone: ['purple', 'blue', 'amber', 'green'][i] });
        }).join('') +
        I('vdb-c-rr-h', 20, 76, '<span class="vdb-c" style="width:36px">#</span><span class="vdb-c g">候補</span><span class="vdb-c r" style="width:66px">段階 1</span>' +
          '<span class="vdb-c r" style="width:66px">再ランク</span><span class="vdb-c" style="width:80px"></span>', { w: 500, h: 16, cls: 'vdb-row vdb-head' }) +
        C.map(function (c, i) {
          return I(rows[i], 20, Y(i), '<span class="vdb-c m" style="width:36px">' + (i + 1) + '</span><span class="vdb-c g"><b class="vdb-chip gray">c' + (i + 1) + '</b> ' + c[0] + '</span>' +
            '<span class="vdb-c m r" style="width:66px">' + c[1].toFixed(2) + '</span><span class="vdb-c m r" style="width:66px">' + K.dyn(rows[i] + 'v', '') + '</span>' +
            '<span class="vdb-c" style="width:80px">' + K.bar(rows[i] + 'b') + '</span>', { w: 500, h: 34, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        [['段階 1', ANN + ' ms'], ['段階 2', STAGE2 + ' ms'], ['合計 / 予算', TOT + ' / ' + BUDGET + ' ms']].map(function (t, i) {
          return I(tiles[i], 540, 76 + i * 74, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 240, h: 64, cls: 'vdb-tile', tone: ['blue', 'amber', 'green'][i] });
        }).join('') +
        NS.map(function (n, i) {
          return I(ns[i], 540, 76 + i * 40, '<span class="vdb-c m" style="width:80px">' + fmt('上位 {0}', n) + '</span><span class="vdb-c m g r">' + NT[i] + ' ms</span>', { w: 240, h: 34, cls: 'vdb-row', tone: NT[i] > BUDGET ? 'red' : n === N1 ? 'green' : 'gray' });
        }).join('') +
        I('vdb-c-rr-n', 540, 244, '–', { w: 240, cls: 'vdb-note' }) +
        moral(K, 'vdb-c-rr-moral', '広く安く取ってきて、狭く賢く並べ替える'),
      steps: [
        { line: [0], say: 'お客さまの質問：「注文した後で配送先住所を変えられますか？」回答の処理は<b>2 段階</b>です。', run: function (a) {
          paint(a, st.join(' ') + ' vdb-c-rr-w0 vdb-c-rr-w1 vdb-c-rr-w2');
        }, wait: 3200 },
        { line: [4], say: '段階 1：速いベクトル検索が約 8 ms で上位 <b>50</b> 件の候補を取ります。ここでは段階 1 の順で最初の 6 件を示します。', run: function (a) {
          paint(a, base);
        }, wait: 3400 },
        { line: [4], say: '段階 1 はクエリと文書を<b>別々に</b>埋め込み、それぞれ 1 本のベクトルにします。話題（「配送」）は捉えるので、質問に答えていない「地域別の配送日数」が 1 位になります。', run: function (a) {
          paint(a, base);
          K.tone(a, rows[0], 'amber');
        }, wait: 4000 },
        { line: [1, 2], say: '段階 2：<b>リランカー</b>（クロスエンコーダーモデル）がクエリと各文書を<b>一緒に</b>読み、文書がどれだけ質問に答えているかを採点します。', run: function (a) {
          paint(a, base);
          a.later(200, function () { fillRR(a); });
        }, wait: 3800 },
        { line: [8], say: 'リランカーのスコアで並べ替えます。行が入れ替わり、住所変更や注文変更の記事が上がり、一般的な配送ページが下がります。', run: function (a) {
          paint(a, base);
          fillRR(a); reorder(a);
        }, wait: 3600 },
        { line: [8, 9], say: '上位 3 件 c2、c5、c6 を返します。「支払い後に注文を変更する」は<b>#5 から #2</b> に上がり、段階 1 の 1 位は #4 に下がりました。', run: function (a) {
          paint(a, base);
          fillRR(a); reorder(a); top3(a);
        }, wait: 3800 },
        { line: [11, 13], say: 'コスト：リランカーは 1 文書あたりが遅い処理です。この例では 50 × 1.2 ms = <b>60 ms</b> で、回答全体は 150 ms の予算のうち <b>68 ms</b> です。', run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          fillRR(a); reorder(a); top3(a);
        }, wait: 3800 },
        { line: [12, 13, 14, 15], say: 'リランキングのコストはリストの長さに<b>比例</b>します。上位 200 件なら 248 ms で予算超過です。しかも、段階 1 が見つけたものしか並べ替えられません。', run: function (a) {
          paint(a, base + ' vdb-c-rr-n ' + ns.join(' '));
          fillRR(a); reorder(a); top3(a);
          K.tone(a, 'vdb-c-rr-n', 'amber');
          a.text('vdb-c-rr-n', '正しい文書が上位 50 件に入っていなければ、どんなリランカーでも救えません。段階 1 の recall は依然として重要です。');
        }, wait: 4000 },
        { line: [0], say: '2 段階で速さ<b>と</b>品質を両立します。広く安い網を張り、大事な少数だけを丁寧に審査します。', run: function (a) {
          paint(a, base + ' vdb-c-rr-moral ' + tiles.join(' '));
          fillRR(a); reorder(a); top3(a);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-quantization': {
      facts: [['PQ', '直積量子化：ベクトルを M 個の小片に分け、それぞれをセントロイド ID として保存'],
        ['コードブック', '1 つの小片位置に対する 256 個のセントロイド（k-means で学習）。256 個の ID は 1 バイトに収まる'],
        ['圧縮', '768 個の float32（3,072 バイト）→ 1 バイトのコード 96 個 = 32× 小さい'],
        ['ADC', '非対称距離：正確なクエリと圧縮ベクトルを、クエリごとの表引きで比較'],
        ['再スコア', '絞った候補について、元のベクトルで正確な距離を計算し直す']],
      pitfalls: ['少なすぎる、または偏ったベクトルでコードブックを学習し、セントロイドが合わない。',
        'recall を測らずに PQ を導入し、なぜ回答が悪くなったのか悩む。',
        '元のベクトルを捨ててしまい、再スコアも再学習もできなくなる。'],
      uses: ['数億本のベクトルを数台のマシンの RAM に収める。',
        '巨大なコレクション向けの IVF + PQ インデックス（例：FAISS）。',
        'ほかの選択肢：スカラー量子化（float32 → 8 ビット）、半精度（float16）、バイナリコード。'],
      interview: [{ q: '768 次元ベクトルで PQ はどうやって 32× の圧縮を実現しますか？', a: '各ベクトルを 8 個ずつの 96 片に分け、1 片につき 1 バイト（256 個から選ぶセントロイド ID）を保存します。3,072 バイトの代わりに 96 バイトです。' },
        { q: 'PQ の後で recall を取り戻すには？', a: '圧縮インデックスで長めの候補リストを取り、それを全精度のベクトルで再スコアします。' }]
    },
    'sharding-replication': {
      facts: [['シャード', 'データの一部。独自のインデックスを持ち、独自のマシンに置かれる'],
        ['スキャッター・ギャザー', 'クエリを全シャードに送り、各シャードの上位 k を統合する'],
        ['レプリカ', 'シャードの完全なコピー。処理量と障害時の切り替えのため'],
        ['テール遅延', 'クエリは最も遅いシャードを待つので、p99 はシャード数とともに伸びる'],
        ['ヘッジリクエスト', '遅れているクエリを 2 つ目のレプリカにも送り、先に返った方を使う']],
      pitfalls: ['各シャードに k ÷（シャード数）件だけ求める：本当の上位 k が全部 1 つのシャードにあるかもしれない。',
        'バランスのために意味（クラスター）でシャード分けし、人気の話題が 1 つのシャードに集中する。',
        '書き込み経路を無視する：更新を取りこぼしたレプリカは違う答えを返す。'],
      uses: ['1 台のマシンのメモリに収まらないコレクション。',
        'ロードバランサーの後ろで多数のレプリカが高いクエリ量を捌く。',
        '複数ゾーンのレプリカで、データセンター 1 か所の障害でも検索を止めない。'],
      interview: [{ q: 'シャード化したベクトル検索は、なぜ普通は全シャードに問い合わせるのですか？', a: 'ベクトルは意味ではなく ID で配置されるので、どのシャードにも最近傍がありえるからです。' },
        { q: 'レプリカはテール遅延をどう減らしますか？', a: '負荷がコピーに分散し、遅いリクエストは別のコピーにヘッジできます。先に返った答えを使います。' }]
    },
    'updates-deletes': {
      facts: [['アップサート', 'ID で挿入または置換：新しい版を書き、古い版を退役させる'],
        ['トゥームストーン（削除マーク）', 'クエリ時に確認する「削除済み」の印。データはコンパクションまで残る'],
        ['セグメント', '独自のインデックスを持つ不変のデータの塊。作成後に確定される'],
        ['コンパクション', '削除済みのエントリを除いてセグメントを書き直し、小さなセグメントを統合する'],
        ['リフレッシュ', '新しい書き込みを検索に反映する処理。タイミングはエンジンによって異なる']],
      pitfalls: ['コンパクションしない：削除率がじわじわ上がり、クエリが遅くなり recall が落ちる。',
        'ピーク時にカタログ全体をアップサートで再埋め込みし、クエリの CPU を奪う。',
        'エンジンのリフレッシュ動作を確かめずに「編集はすぐ検索に出ます」と約束する。'],
      uses: ['価格や説明が毎日変わる商品カタログ。',
        '削除要求（忘れられる権利）：削除マークだけでなく、コンパクションで物理的に消えたことを確認する。',
        '削除率の通知つきの夜間コンパクションジョブ。'],
      interview: [{ q: 'HNSW グラフからベクトルをすぐに削除しないのはなぜですか？', a: '他のノードがそれを経由してつながっているので、削除するとグラフの修復が必要になります。削除済みの印を付けるのは安く、後でコンパクションが作り直します。' },
        { q: '削除率が高いと検索はどうなりますか？', a: 'クエリが死んだエントリをたどって採点するので、候補を多く取る必要があり、遅くなり、recall も落ちることがあります。' }]
    },
    're-ranking': {
      facts: [['バイエンコーダー', 'クエリと文書を別々に符号化する。ベクトルは事前計算してインデックス化できる'],
        ['クロスエンコーダー', 'クエリと文書を一緒に読む。より正確だが、コーパス全体には遅すぎる'],
        ['2 段階検索', '安く広く取得し、絞ったリストに高価なリランカーをかける'],
        ['コスト', 'リランキングする候補数に比例して増える']],
      pitfalls: ['リランキングする候補が少なすぎる：段階 1 が取りこぼしたものはリランカーでも戻せない。',
        'リランキングする候補が多すぎて、遅延の予算を超える。',
        'ラベル付きのゴールデンセットではなく、印象でリランカーを評価する。'],
      uses: ['RAG パイプライン：50～100 チャンクを取得してリランキングし、最良の数件を LLM に渡す。',
        '最良の回答が、最も「話題が近い」ページとは限らないサポート検索。',
        'EC：関連度に在庫などのビジネス指標を加えてリランキング。'],
      interview: [{ q: '検索全体にクロスエンコーダーを使わないのはなぜですか？', a: 'クエリと文書の組ごとにモデルを 1 回実行する必要があり、数百万件の文書には遅すぎます。絞ったリストにしか使えません。' },
        { q: 'リランキングする候補数はどう決めますか？', a: 'ゴールデンセットで複数のリスト長の品質と遅延を測り、予算内で品質目標を満たす最小の長さを選びます。' }]
    }
  });
})();
