/* AI Infrastructure track: Foundations lessons (level 'core').
 * Why GPUs, training vs inference, prefill vs decode, the KV cache.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the whole picture of step k (shows, hides and sets
 * every value), so jumping lands on the same picture as playback. Numbers come from fixed data; a check
 * throws if they drift. Every class and id starts with taiinfra- (CSS: core.css holds the shared pieces).
 * People, companies and figures are fictional examples; hardware numbers and prices are example values. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  /* F('text {0} more {1}', x, y): whole sentences stay whole for translation */
  var F = function (s) { var r = [].slice.call(arguments, 1); return s.replace(/\{(\d+)\}/g, function (m, k) { return r[+k]; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* show exactly the ids in `on` (array) out of `all` (array) */
  var only = function (a, all, on) {
    var off = all.filter(function (x) { return on.indexOf(x) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id, html); };
  var S = [];

  /* ======================= 1. Why GPUs ======================= */
  var GW_PARAMS = 7e9, GW_BYTES = 2, GW_ROWS = 4096;
  var GW_GB = GW_PARAMS * GW_BYTES / 1e9;
  var GW_MULTS = GW_ROWS * GW_ROWS;
  var GW_LANES = [64, 16384], GW_BW = [100, 2000], GW_BATCH = 8;
  var GW_ROUNDS = GW_LANES.map(function (l) { return GW_MULTS / l; });
  var GW_MS = GW_BW.map(function (b) { return GW_GB * 1000 / b; });
  var GW_TPS = GW_MS.map(function (m) { return Math.round(1000 / m); });
  var GW_ALL = Math.round(1000 / GW_MS[1] * GW_BATCH);
  if (GW_GB !== 14 || GW_MULTS !== 16777216 || GW_ROUNDS.join() !== '262144,1024' || GW_MS.join() !== '140,7' ||
    GW_TPS.join() !== '7,143' || GW_ALL !== 1143) throw new Error('gpu-why: data drifted');
  var GW_N = 12;   /* rows drawn on stage */
  var gwRows = ids('taiinfra-gw-r', GW_N);
  var GW_ITEMS = ['taiinfra-gw-w', 'taiinfra-gw-m', 'taiinfra-gw-cpu', 'taiinfra-gw-gpu', 'taiinfra-gw-bl', 'taiinfra-gw-b0',
    'taiinfra-gw-b1', 'taiinfra-gw-bt', 'taiinfra-gw-n', 'taiinfra-gw-moral'];
  var gwDraw = function (a, k) {
    var on = ['taiinfra-gw-w'];
    if (k >= 1) on.push('taiinfra-gw-m');
    if (k >= 2) on.push('taiinfra-gw-cpu');
    if (k >= 3) on.push('taiinfra-gw-gpu');
    if (k >= 4) on.push('taiinfra-gw-bl');
    if (k >= 5) on.push('taiinfra-gw-b0');
    if (k >= 6) on.push('taiinfra-gw-b1', 'taiinfra-gw-bt');
    if (k >= 1) on.push('taiinfra-gw-n');
    if (k >= 8) on.push('taiinfra-gw-moral');
    only(a, GW_ITEMS, on);
    /* rows: none, all grey, CPU does a few, GPU does all */
    var lit = k < 2 ? 0 : k === 2 ? 2 : GW_N;
    gwRows.forEach(function (id, r) { if (r < lit) a.add(id, 'on'); else a.rm(id, 'on'); });
    tone(a, gwRows, k === 2 ? 'amber' : 'blue');
    a.css('taiinfra-gw-b0p', 'width', k >= 5 ? pct(GW_MS[0] / GW_MS[0]) : '0%');
    a.css('taiinfra-gw-b1p', 'width', k >= 6 ? pct(GW_MS[1] / GW_MS[0]) : '0%');
    a.rm('taiinfra-gw-cpu taiinfra-gw-gpu taiinfra-gw-w', 'glow');
    if (k === 2) a.add('taiinfra-gw-cpu', 'glow');
    if (k === 3) a.add('taiinfra-gw-gpu', 'glow');
    if (k === 4) a.add('taiinfra-gw-w', 'glow');
    var notes = [
      '',
      F('モデルの 1 層は<b>行列 × ベクトル</b>です: {0} 個の数が {0} 行 = <b>{1}</b> 回の積和を、トークンごとに行います。', comma(GW_ROWS), comma(GW_MULTS)),
      F('各行はそれぞれ独立した内積です。CPU には幅の広いレーンが少しだけあります: {0} レーンでは <b>{1}</b> 回の繰り返しが必要です。', GW_LANES[0], comma(GW_ROUNDS[0])),
      F('GPU には単純なレーンが何千もあります: {0} レーンなら <b>{1}</b> 回で済み、{2} 分の 1 です。', comma(GW_LANES[1]), comma(GW_ROUNDS[1]), GW_ROUNDS[0] / GW_ROUNDS[1]),
      F('しかし<b>1 つ</b>の新しいトークンを作るたびに、チップは {0} GB の重みをすべてメモリから読む必要があります。読む速さ = <b>メモリ帯域幅</b>。', GW_GB),
      F('CPU のメモリが毎秒 {0} GB なら: {1} GB ÷ {0} GB/s = <b>トークンあたり {2} ms</b>、毎秒約 {3} トークン。', GW_BW[0], GW_GB, GW_MS[0], GW_TPS[0]),
      F('GPU のメモリが毎秒 {0} GB なら: <b>トークンあたり {1} ms</b>、1 ユーザーで毎秒約 {2} トークン。', comma(GW_BW[1]), GW_MS[1], GW_TPS[1]),
      F('重みを 1 回読めば<b>バッチ</b>全体に使えます: {0} ユーザーで共有すると、GPU は合計で毎秒約 <b>{1}</b> トークンを作ります。', GW_BATCH, comma(GW_ALL)),
      F('計算には並列レーン、重みには速いメモリ。だから AI は GPU で動きます。')
    ];
    note(a, 'taiinfra-gw-n', k >= 7 ? 'green' : k >= 4 ? 'amber' : 'blue', notes[k] || '');
  };
  S.push({
    level: 'core', id: 'gpu-why', title: 'なぜ GPU か: 並列計算とメモリ帯域幅', pillar: 'ハードウェア', file: 'why_gpu.py',
    tag: 'モデルの中身の大半は、何千もの独立した部分に分けられる<b>行列計算</b>です。そして新しいトークンを作るたびに<b>すべての重み</b>を読みます。GPU はその両方に強い: 多くのレーンと速いメモリ。',
    code: [
      '# Why a GPU? · example hardware numbers',
      'PARAMS = 7e9                # a 7B-parameter model',
      'BYTES = 2                   # fp16: 2 bytes per weight',
      'weights_gb = PARAMS * BYTES / 1e9   # 14.0',
      '',
      '# one layer = matrix x vector',
      'ROWS, COLS = 4096, 4096',
      'mults = ROWS * COLS         # 16,777,216',
      '# every row is independent: run them in parallel',
      'for name, lanes in [("cpu", 64), ("gpu", 16384)]:',
      '    print(name, mults // lanes, "rounds")',
      '# cpu 262144 rounds · gpu 1024 rounds',
      '',
      '# decoding reads EVERY weight for each new token',
      'for name, bw in [("cpu", 100), ("gpu", 2000)]:  # GB/s',
      '    ms = weights_gb * 1000 / bw',
      '    print(name, ms, "ms/token", round(1000 / ms), "tok/s")',
      '# cpu 140.0 ms/token 7 tok/s',
      '# gpu 7.0 ms/token 143 tok/s',
      '',
      'BATCH = 8   # one read of the weights serves 8 users',
      'print(round(1000 / 7.0 * BATCH), "tok/s in total")  # 1143'
    ].join('\n'),
    html:
      I('taiinfra-gw-w', 20, 14, '<div class="hd">モデルの重み</div>7B パラメータ × 2 バイト = <b>' + GW_GB + ' GB</b>', { w: 250, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-gw-m', 20, 98, '<div class="taiinfra-lbl">1 層 · 4,096 行</div>' +
        gwRows.map(function (id) { return '<div id="' + id + '" class="taiinfra-gw-row blue" style="margin-top:5px"></div>'; }).join(''),
        { w: 170, cls: 'hidden' }) +
      I('taiinfra-gw-cpu', 200, 104, '<div class="hd">CPU</div>幅の広いレーンが少し<small>64 レーン · 262,144 回</small>', { w: 250, cls: 'taiinfra-box amber hidden' }) +
      I('taiinfra-gw-gpu', 200, 186, '<div class="hd">GPU</div>単純なレーンが何千も<small>16,384 レーン · 1,024 回</small>', { w: 250, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-gw-bl', 480, 14, '<div class="taiinfra-lbl">トークンごとに 14 GB を読む時間</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-b0', 480, 44, '<div class="taiinfra-cap"><b>CPU</b> · 100 GB/s</div><div class="taiinfra-gw-pipe amber"><i id="taiinfra-gw-b0p"></i></div>' +
        '<div class="taiinfra-cap">トークンあたり <b>140 ms</b> · 毎秒 7 トークン</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-b1', 480, 124, '<div class="taiinfra-cap"><b>GPU</b> · 2,000 GB/s</div><div class="taiinfra-gw-pipe blue"><i id="taiinfra-gw-b1p"></i></div>' +
        '<div class="taiinfra-cap">トークンあたり <b>7 ms</b> · 毎秒 143 トークン</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-bt', 480, 204, '<div class="taiinfra-cap">同じモデル、同じ計算: メモリを 20 倍速く読めるので、ここでは GPU が <b>20×</b> 速くなります。</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-n', 200, 296, '', { w: 580, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-gw-moral', 392, 'GPU: 計算には多くのレーン、重みには速いメモリ'),
    steps: [
      { line: [1, 2, 3], say: '70 億パラメータのモデルを 16 ビットの数値で保存すると <b>14 GB の重み</b>になります。モデルの処理はすべてこの数値の計算です。', run: function (a) { gwDraw(a, 0); }, wait: 3200 },
      { line: [5, 6, 7], say: '計算の大半は<b>行列 × ベクトル</b>です。ここでの 1 層は 1,680 万回の積和で、モデルには数十の層があります。', run: function (a) { gwDraw(a, 1); }, wait: 3400 },
      { line: [8, 9, 10], say: '各行は<b>独立した</b>内積なので、処理を分けられます。CPU には強力なレーンが少しだけあり、何度も繰り返して処理します。', run: function (a) { gwDraw(a, 2); }, wait: 3400 },
      { line: [9, 10, 11], say: 'GPU には<b>単純なレーンが何千も</b>あり、同じ処理をずっと少ない回数で終えます。並列計算が 1 つ目の理由です。', run: function (a) { gwDraw(a, 3); }, wait: 3400 },
      { line: [13], say: '2 つ目の理由: <b>新しいトークンを 1 つ</b>作るたびに、チップはすべての重みをメモリから 1 回読みます。読む速さが<b>メモリ帯域幅</b>です。', run: function (a) { gwDraw(a, 4); }, wait: 3600 },
      { line: [14, 15, 16, 17], say: '例として毎秒 100 GB なら、14 GB を読むのに <b>140 ms</b>: 毎秒約 7 トークンで、人が読むより遅いです。', run: function (a) { gwDraw(a, 5); }, wait: 3400 },
      { line: [14, 15, 16, 18], say: 'GPU のメモリ（HBM）はずっと速く、ここでは毎秒 2,000 GB: <b>トークンあたり 7 ms</b>、1 ユーザーで毎秒約 143 トークン。', run: function (a) { gwDraw(a, 6); }, wait: 3400 },
      { line: [20, 21], say: '重みを 1 回読めば<b>多くのユーザーに同時に</b>使えます。バッチ 8 なら GPU は合計で毎秒約 1,143 トークン。バッチ処理こそサービングを安くする方法です。', run: function (a) { gwDraw(a, 7); }, wait: 3800 },
      { line: [3, 15], say: 'LLM のサービングでは、<b>メモリ帯域幅</b>が純粋な計算性能と同じくらい重要なことが多いです。チップを比べるときに思い出しましょう。', run: function (a) { gwDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Training vs inference ======================= */
  /* bytes per parameter: training (mixed precision + Adam) vs inference (fp16 weights) */
  var TV_TRAIN = [['重み fp16', 2], ['勾配', 2], ['マスターコピー fp32', 4], ['オプティマイザの状態', 8]];
  var TV_B_TRAIN = TV_TRAIN.reduce(function (s, x) { return s + x[1]; }, 0), TV_B_INF = 2;
  var TV_P = 7, TV_GPU = 80;     /* 7B model, 80 GB example GPU */
  var TV_GB_TRAIN = TV_P * TV_B_TRAIN, TV_GB_INF = TV_P * TV_B_INF;
  var TV_JOB = [8, 72], TV_FLEET = [4, 730], TV_PRICE = 3;     /* GPUs x hours, example $ per GPU-hour */
  var TV_COST_T = TV_JOB[0] * TV_JOB[1] * TV_PRICE, TV_COST_I = TV_FLEET[0] * TV_FLEET[1] * TV_PRICE;
  if (TV_B_TRAIN !== 16 || TV_GB_TRAIN !== 112 || TV_GB_INF !== 14 || TV_COST_T !== 1728 || TV_COST_I !== 8760 ||
    !(TV_GB_TRAIN > TV_GPU) || !(TV_GB_INF < TV_GPU)) throw new Error('train-vs-serve: data drifted');
  var TV_TONE = ['purple', 'amber', 'blue', 'red'];
  var TV_PX = 6;   /* px per byte in the memory columns */
  var TV_ROWS = [
    ['仕事の形', '長い 1 つのジョブ、巨大なバッチ。目標: <b>スループット</b>。', '小さなリクエストが多数。目標: リクエストごとの<b>レイテンシ</b>。'],
    ['動く期間', '数日動いて、<b>終わる</b>。', '<b>24 時間 365 日</b>動き、日々のトラフィックに合わせる。'],
    ['GPU が故障したら', '最後の<b>チェックポイント</b>から再開。', '他の<b>レプリカ</b>がサービスを続ける。'],
    ['ネットワーク', '全 GPU が<b>毎ステップ同期</b>: 高速リンクが必要。', 'レプリカは互いに<b>独立</b>。']
  ];
  var TV_ITEMS = ['taiinfra-tv-h0', 'taiinfra-tv-h1', 'taiinfra-tv-c0', 'taiinfra-tv-c1', 'taiinfra-tv-l0', 'taiinfra-tv-l1', 'taiinfra-tv-x0', 'taiinfra-tv-x1',
    'taiinfra-tv-cost', 'taiinfra-tv-cost2', 'taiinfra-tv-moral'].concat(ids('taiinfra-tv-r', TV_ROWS.length));
  var tvDraw = function (a, k) {
    var on = ['taiinfra-tv-h0', 'taiinfra-tv-h1'];
    if (k >= 1) on.push('taiinfra-tv-c0', 'taiinfra-tv-c1', 'taiinfra-tv-l0', 'taiinfra-tv-l1');
    if (k >= 2) on.push('taiinfra-tv-x0', 'taiinfra-tv-x1');
    TV_ROWS.forEach(function (r, i) { if (k >= 3 + i) on.push('taiinfra-tv-r' + i); });
    if (k >= 7) on.push('taiinfra-tv-cost', 'taiinfra-tv-cost2');
    if (k >= 8) on.push('taiinfra-tv-moral');
    only(a, TV_ITEMS, on);
    TV_TRAIN.forEach(function (x, i) { a.css('taiinfra-tv-c0s' + i, 'height', k >= 1 ? x[1] * TV_PX + 'px' : '0px'); });
    a.css('taiinfra-tv-c1s0', 'height', k >= 1 ? TV_B_INF * TV_PX + 'px' : '0px');
    ids('taiinfra-tv-r', TV_ROWS.length).forEach(function (id, i) { if (k === 3 + i) a.add(id, 'glow'); else a.rm(id, 'glow'); });
  };
  var tvCol = function (side, parts) {
    return parts.map(function (p, i) { return '<i id="taiinfra-tv-c' + side + 's' + i + '" class="' + TV_TONE[i] + '"></i>'; }).join('');
  };
  S.push({
    level: 'core', id: 'train-vs-serve', title: '学習と推論のインフラ', pillar: 'ワークロード', file: 'train_vs_serve.py',
    tag: '学習は<b>終わりのある大きなプロジェクト</b>: メモリを大量に使い、GPU を密に結びます。推論は<b>止まらないサービス</b>: 小さなリクエスト、レイテンシ目標、毎月の請求。',
    code: [
      '# Training vs inference · 7B model · example prices',
      'P = 7e9',
      'TRAIN = {"weights_fp16": 2, "gradients": 2,',
      '         "master_fp32": 4, "optimizer": 8}',
      'train_gb = P * sum(TRAIN.values()) / 1e9   # 112.0',
      'serve_gb = P * 2 / 1e9                     # 14.0',
      'GPU_GB = 80',
      'print(train_gb > GPU_GB, serve_gb < GPU_GB)  # True True',
      '',
      '# training: one job, then it ends',
      'job_gpu_h = 8 * 72          # 8 GPUs for 72 hours',
      '# serving: replicas, every hour of the month',
      'serve_gpu_h = 4 * 730       # 4 GPUs x 730 h',
      'PRICE = 3.00                # example $ per GPU-hour',
      'print(job_gpu_h * PRICE)    # 1728.0 once',
      'print(serve_gpu_h * PRICE)  # 8760.0 every month'
    ].join('\n'),
    html:
      I('taiinfra-tv-h0', 20, 10, '<div class="hd">学習</div>モデルを一度教える', { w: 370, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-tv-h1', 410, 10, '<div class="hd">推論</div>一日中ユーザーに答える', { w: 370, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-tv-c0', 30, 70, tvCol(0, TV_TRAIN), { w: 46, h: 104, cls: 'taiinfra-col hidden' }) +
      I('taiinfra-tv-l0', 86, 70, '<div class="taiinfra-lbl">パラメータあたりのバイト: 16</div>' +
        TV_TRAIN.map(function (x, i) { return '<div class="taiinfra-cap"><b class="' + TV_TONE[i] + '" style="color:var(--c)">■</b> ' + x[0] + ' · ' + x[1] + '</div>'; }).join(''),
        { w: 300, cls: 'hidden' }) +
      I('taiinfra-tv-c1', 420, 70, tvCol(1, [1]), { w: 46, h: 104, cls: 'taiinfra-col hidden' }) +
      I('taiinfra-tv-l1', 476, 70, '<div class="taiinfra-lbl">パラメータあたりのバイト: 2</div><div class="taiinfra-cap"><b class="purple" style="color:var(--c)">■</b> 重み fp16 · 2</div>' +
        '<div class="taiinfra-cap">加えて、処理中のユーザーの KV キャッシュ。</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-tv-x0', 86, 154, '7B モデル → <b>112 GB</b>: 80 GB の GPU 1 枚を超えるので 8 枚に分割', { w: 310, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-tv-x1', 476, 154, '7B モデル → <b>14 GB</b>: GPU 1 枚に入り、ユーザー用の余地もある', { w: 300, cls: 'taiinfra-cap hidden' }) +
      TV_ROWS.map(function (r, i) {
        return I('taiinfra-tv-r' + i, 20, 192 + i * 38, '<span style="width:130px;white-space:normal" class="b">' + r[0] + '</span><span class="t" style="width:290px">' + r[1] +
          '</span><span class="t" style="width:310px">' + r[2] + '</span>', { w: 760, h: 34, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-tv-cost', 20, 346, '<i>学習 · 576 GPU 時間</i><b>$1,728（1 回）</b>', { w: 370, cls: 'taiinfra-kpi sm purple hidden' }) +
      I('taiinfra-tv-cost2', 410, 346, '<i>サービング · 2,920 GPU 時間</i><b>$8,760 / 月</b>', { w: 370, cls: 'taiinfra-kpi sm blue hidden' }) +
      moral('taiinfra-tv-moral', 404, '学習は終わるプロジェクト、推論は止まらない請求'),
    steps: [
      { line: [0], say: '同じモデルでも、まったく違う 2 つの構成が必要です。<b>学習</b>用と、ユーザーに<b>提供</b>する（推論）用です。', run: function (a) { tvDraw(a, 0); }, wait: 3000 },
      { line: [2, 3, 4, 5], say: '学習はパラメータごとにずっと多くを持ちます: 重み、勾配、fp32 のマスターコピー、オプティマイザの状態で約 <b>16 バイト</b>。サービングは重みだけ: <b>2 バイト</b>。', run: function (a) { tvDraw(a, 1); }, wait: 3800 },
      { line: [6, 7], say: '7B モデルなら <b>112 GB 対 14 GB</b>。学習は複数の GPU に分ける必要があり、サービングは 1 枚に入ります。', run: function (a) { tvDraw(a, 2); }, wait: 3400 },
      { line: [9, 11], say: '学習は巨大なバッチの長い 1 つのジョブで、<b>スループット</b>で測ります。推論はそれぞれが答えを待つ多数の小さなリクエストで、<b>レイテンシ</b>が重要です。', run: function (a) { tvDraw(a, 3); }, wait: 3600 },
      { line: [10, 12], say: '学習は終わります。サービスは<b>毎時間</b>動き、1 日のトラフィックの増減に合わせる必要があります。', run: function (a) { tvDraw(a, 4); }, wait: 3200 },
      { line: [9], say: 'GPU が故障すると、学習は最後の<b>チェックポイント</b>から再開します。サービスは複数の<b>レプリカ</b>を持ち、ユーザーは気づきません。', run: function (a) { tvDraw(a, 5); }, wait: 3400 },
      { line: [9], say: '学習の GPU は毎ステップ勾配を交換するので、<b>非常に速いリンク</b>が必要です。サービングのレプリカはほぼ単独で動きます。', run: function (a) { tvDraw(a, 6); }, wait: 3200 },
      { line: [13, 14, 15], say: '例として GPU 1 時間 $3 なら: 学習は <b>1 回 $1,728</b>、サービング用 GPU 4 枚は<b>毎月 $8,760</b>。', run: function (a) { tvDraw(a, 7); }, wait: 3800 },
      { line: [14, 15], say: '別々に計画しましょう。モデルの一生で見ると、たいてい<b>サービング</b>の方が大きな請求です。', run: function (a) { tvDraw(a, 8); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Prefill vs decode ======================= */
  var PD_IN = 1200, PD_OUT = 300, PD_PREFILL_TPS = 6000, PD_TPOT = 0.025;   /* tokens, tokens/s, s per output token */
  var PD_TTFT = PD_IN / PD_PREFILL_TPS, PD_DEC = PD_OUT * PD_TPOT, PD_TOTAL = PD_TTFT + PD_DEC;
  var PD_SHARE = Math.round(1000 * PD_DEC / PD_TOTAL) / 10;
  if (PD_TTFT !== 0.2 || PD_DEC !== 7.5 || Math.abs(PD_TOTAL - 7.7) > 1e-9 || PD_SHARE !== 97.4 || PD_IN / PD_OUT !== 4) throw new Error('prefill-decode: data drifted');
  var PD_PROMPT = ['Summarize', 'this', 'refund', 'ticket', 'for', 'the', 'team', ':', '…'];
  var PD_ANS = ['The', 'customer', 'was', 'charged', 'twice', '…'];
  var PD_W = 700, PD_PXS = PD_W / PD_TOTAL;   /* timeline px per second */
  var pdIn = ids('taiinfra-pd-i', PD_PROMPT.length), pdOut = ids('taiinfra-pd-o', PD_ANS.length);
  var PD_ITEMS = ['taiinfra-pd-pl', 'taiinfra-pd-p', 'taiinfra-pd-ol', 'taiinfra-pd-o', 'taiinfra-pd-tl', 'taiinfra-pd-t0', 'taiinfra-pd-t1',
    'taiinfra-pd-k0', 'taiinfra-pd-k1', 'taiinfra-pd-k2', 'taiinfra-pd-m0', 'taiinfra-pd-m1', 'taiinfra-pd-n', 'taiinfra-pd-moral'];
  var pdDraw = function (a, k) {
    var on = ['taiinfra-pd-pl', 'taiinfra-pd-p', 'taiinfra-pd-ol', 'taiinfra-pd-o'];
    if (k >= 2) on.push('taiinfra-pd-tl', 'taiinfra-pd-t0', 'taiinfra-pd-k0');
    if (k >= 4) on.push('taiinfra-pd-t1', 'taiinfra-pd-k1');
    if (k >= 5) on.push('taiinfra-pd-k2');
    if (k >= 6) on.push('taiinfra-pd-m0', 'taiinfra-pd-m1');
    if (k >= 1) on.push('taiinfra-pd-n');
    if (k >= 8) on.push('taiinfra-pd-moral');
    only(a, PD_ITEMS, on);
    tone(a, pdIn, k >= 1 ? 'blue' : 'gray');
    /* output tokens: first appears at prefill, the rest one by one in decode */
    var nOut = k < 1 ? 0 : k < 3 ? 1 : PD_ANS.length;
    pdOut.forEach(function (id, i) { if (i < nOut) a.show(id); else a.hide(id); });
    if (k === 3 && !a.instant) {
      pdOut.forEach(function (id, i) { if (i >= 1) { a.hide(id); a.later(450 * i, function () { a.show(id); }); } });
    }
    a.css('taiinfra-pd-t0', 'width', Math.max(4, Math.round(PD_TTFT * PD_PXS)) + 'px');
    a.css('taiinfra-pd-t1', 'width', Math.round(PD_DEC * PD_PXS) + 'px');
    var notes = ['',
      F('<b>プレフィル</b>: プロンプトの {0} トークンすべてが<b>1 回の並列処理</b>でモデルを通ります。KV キャッシュを埋め、最初の出力トークンを作ります。', comma(PD_IN)),
      F('{0} トークンを毎秒約 {1} トークンで = <b>{2} 秒</b>。これが<b>最初のトークンまでの時間</b>（TTFT）で、キュー待ちは含みません。', comma(PD_IN), comma(PD_PREFILL_TPS), PD_TTFT),
      F('<b>デコード</b>: 新しいトークンは直前のトークンを必要とするので、出力は<b>1 回に 1 トークン</b>ずつです。'),
      F('出力 {0} トークン × {1} ms = <b>{2} 秒</b>。', PD_OUT, PD_TPOT * 1000, PD_DEC),
      F('プロンプトは答えの {0} 倍長いのに、{2} 秒のうち <b>{1}%</b> がデコードでした。', PD_IN / PD_OUT, PD_SHARE, PD_TOTAL),
      F('プレフィルは重みを 1 回読むごとに多くの計算をします（<b>計算律速</b>）。デコードは重みを 1 回読むごとの計算が少ない（<b>メモリ律速</b>）。'),
      F('長いプロンプトは TTFT を伸ばし、長い答えは全体の時間を伸ばして GPU メモリを長く占有します。だから出力トークンは入力トークンより高く価格設定されることが多いのです。'),
      F('2 つのフェーズ、2 つの限界: 別々に測って調整しましょう。')];
    note(a, 'taiinfra-pd-n', k >= 6 ? 'purple' : k >= 3 ? 'green' : 'blue', notes[k] || '');
  };
  S.push({
    level: 'core', id: 'prefill-decode', title: 'LLM 推論: プレフィルとデコード', pillar: '推論', file: 'prefill_decode.py',
    tag: 'LLM は 2 つのフェーズで答えます: <b>プレフィル</b>はプロンプト全体を 1 回の並列処理で読み（最初のトークンまでの時間を決める）、<b>デコード</b>は答えを 1 トークンずつ書きます（全体の時間を決める）。',
    code: [
      '# One request · example speeds for one GPU',
      'PROMPT_TOKENS = 1200',
      'OUTPUT_TOKENS = 300',
      '',
      '# prefill: all prompt tokens in one parallel pass',
      'PREFILL_TPS = 6000             # tokens per second',
      'ttft = PROMPT_TOKENS / PREFILL_TPS',
      'print("TTFT", ttft, "s")       # 0.2',
      '',
      '# decode: one token per pass, each needs the last',
      'TPOT = 0.025                   # 25 ms per output token',
      'decode = OUTPUT_TOKENS * TPOT',
      'print("decode", decode, "s")   # 7.5',
      '',
      'total = ttft + decode',
      'print(round(decode / total * 100, 1), "% decode")  # 97.4'
    ].join('\n'),
    html:
      I('taiinfra-pd-pl', 20, 14, 'プロンプト · 入力 1,200 トークン', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-p', 20, 34, PD_PROMPT.map(function (t, i) { return '<span id="' + pdIn[i] + '" class="taiinfra-tok gray" style="margin:0 4px 4px 0">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      I('taiinfra-pd-ol', 20, 74, '答え · 出力 300 トークン', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-o', 20, 94, PD_ANS.map(function (t, i) { return '<span id="' + pdOut[i] + '" class="taiinfra-tok green hidden" style="margin:0 4px 4px 0;display:inline-block">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      I('taiinfra-pd-tl', 20, 140, '1 リクエストのタイムライン · 7.7 秒', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-t0', 50, 162, '', { w: 4, cls: 'taiinfra-seg blue hidden' }) +
      I('taiinfra-pd-t1', 50 + Math.max(4, Math.round(PD_TTFT * PD_PXS)), 162, 'デコード · 7.5 秒', { w: 10, cls: 'taiinfra-seg green hidden' }) +
      I('taiinfra-pd-k0', 20, 196, '<i>TTFT（プレフィル）</i><b>0.2 秒</b>', { w: 170, cls: 'taiinfra-kpi blue hidden' }) +
      I('taiinfra-pd-k1', 205, 196, '<i>デコード · 25 ms/トークン</i><b>7.5 秒</b>', { w: 190, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-pd-k2', 410, 196, '<i>デコードの時間の割合</i><b>97.4%</b>', { w: 190, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-pd-m0', 20, 268, '<div class="hd">プレフィル · 計算律速</div>多くのトークンが重みの読み込みを共有。<small>プロンプト長に比例</small>', { w: 370, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-pd-m1', 410, 268, '<div class="hd">デコード · メモリ律速</div>重みを 1 回読むごとに、ユーザーあたり 1 トークン。<small>答えの長さに比例</small>', { w: 370, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-pd-n', 20, 346, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-pd-moral', 404, 'プレフィルが最初のトークンの待ち時間を、デコードが全体の時間を決める'),
    steps: [
      { line: [1, 2], say: 'リクエストには<b>プロンプト</b>（入力トークン）があり、<b>答え</b>（出力トークン）を求めます。ここでは入力 1,200 トークン、出力 300。', run: function (a) { pdDraw(a, 0); }, wait: 3000 },
      { line: [4, 5], say: '<b>プレフィル</b>: プロンプト全体を一度に並列でモデルに通します。答えの<b>最初のトークン</b>が出てきます。', run: function (a) { pdDraw(a, 1); }, wait: 3400 },
      { line: [5, 6, 7], say: 'プレフィルはトークンあたりが速く、1,200 トークンで約 <b>0.2 秒</b>。ユーザーが最初の言葉を待つこの時間が <b>TTFT</b> です。', run: function (a) { pdDraw(a, 2); }, wait: 3400 },
      { line: [9], say: '<b>デコード</b>: 新しいトークンはそれぞれ直前のトークンに依存するので、答えは<b>1 回に 1 トークン</b>ずつ書かれます。', run: function (a) { pdDraw(a, 3); }, wait: 3800 },
      { line: [10, 11, 12], say: '出力トークンあたり 25 ms（<b>TPOT</b>）なら、300 トークンで <b>7.5 秒</b>。', run: function (a) { pdDraw(a, 4); }, wait: 3200 },
      { line: [14, 15], say: 'プロンプトは 4 倍長いのに、時間の <b>97%</b> はデコードです。高くつくのは出力トークンです。', run: function (a) { pdDraw(a, 5); }, wait: 3400 },
      { line: [4, 9], say: '2 つのフェーズは違う限界にぶつかります: プレフィルは<b>計算律速</b>、デコードは<b>メモリ律速</b>。サービングエンジンはそれぞれを別々にスケジュールします。', run: function (a) { pdDraw(a, 6); }, wait: 3600 },
      { line: [6, 11], say: 'だから長いプロンプトは<b>最初のトークンの待ち時間</b>を悪くし、長い答えは<b>全体の時間</b>を悪くして GPU を長く占有します。', run: function (a) { pdDraw(a, 7); }, wait: 3600 },
      { line: [7, 12], say: '必ず両方の数字を報告しましょう: <b>TTFT</b> と<b>出力トークンあたりの時間</b>。', run: function (a) { pdDraw(a, 8); }, wait: 3400 }
    ]
  });

  /* ======================= 4. The KV cache ======================= */
  var KV_M = { layers: 32, kvHeads: 8, headDim: 128, bytes: 2 };            /* fictional "Kite-8B", fp16 */
  var KV_TOKEN = 2 * KV_M.layers * KV_M.kvHeads * KV_M.headDim * KV_M.bytes;  /* bytes per token (K and V) */
  var KV_KIB = KV_TOKEN / 1024;
  var KV_CTX = 8192, KV_SHORT = 2048;
  var KV_SEQ_GIB = KV_TOKEN * KV_CTX / Math.pow(2, 30);
  var KV_GPU = 80, KV_WEIGHTS = 15, KV_RUNTIME = 5;                          /* GiB: example GPU, ~8B x 2 bytes, runtime */
  var KV_FREE = KV_GPU - KV_WEIGHTS - KV_RUNTIME;
  var KV_SEQS = Math.floor(KV_FREE / KV_SEQ_GIB);
  var KV_SHORT_MIB = KV_TOKEN * KV_SHORT / Math.pow(2, 20);
  var KV_SEQS_SHORT = Math.floor(KV_FREE * 1024 / KV_SHORT_MIB);
  var KV_NOGQA = KV_TOKEN * 32 / KV_M.kvHeads, KV_SEQS_NOGQA = Math.floor(KV_FREE / (KV_NOGQA * KV_CTX / Math.pow(2, 30)));
  var KV_N = 8, KV_NO = range(KV_N).map(function (i) { return i + 1; });
  var KV_SUM_NO = KV_NO.reduce(function (s, x) { return s + x; }, 0);
  if (KV_TOKEN !== 131072 || KV_KIB !== 128 || KV_SEQ_GIB !== 1 || KV_FREE !== 60 || KV_SEQS !== 60 || KV_SHORT_MIB !== 256 ||
    KV_SEQS_SHORT !== 240 || KV_NOGQA / 1024 !== 512 || KV_SEQS_NOGQA !== 15 || KV_SUM_NO !== 36) throw new Error('kv-cache: data drifted');
  var kvA = ids('taiinfra-kv-a', KV_N), kvB = ids('taiinfra-kv-b', KV_N);
  var KV_ITEMS = ['taiinfra-kv-w0', 'taiinfra-kv-w1', 'taiinfra-kv-f', 'taiinfra-kv-k0', 'taiinfra-kv-k1', 'taiinfra-kv-k2', 'taiinfra-kv-g',
    'taiinfra-kv-n', 'taiinfra-kv-moral'];
  var KV_SCALE = 10;   /* px per unit of work */
  var kvDraw = function (a, k) {
    var on = ['taiinfra-kv-w0'];
    if (k >= 2) on.push('taiinfra-kv-w1');
    if (k >= 3) on.push('taiinfra-kv-f');
    if (k >= 4) on.push('taiinfra-kv-k0');
    if (k >= 5) on.push('taiinfra-kv-k1');
    if (k >= 6) on.push('taiinfra-kv-g', 'taiinfra-kv-k2');
    on.push('taiinfra-kv-n');
    if (k >= 9) on.push('taiinfra-kv-moral');
    only(a, KV_ITEMS, on);
    kvA.forEach(function (id, i) { a.css(id, 'height', k >= 1 ? KV_NO[i] * KV_SCALE + 'px' : (i === KV_N - 1 ? KV_SCALE + 'px' : '0px')); });
    kvB.forEach(function (id) { a.css(id, 'height', k >= 2 ? KV_SCALE + 'px' : '0px'); });
    /* GPU memory bar: weights, runtime, KV budget (in GiB of 80) */
    a.css('taiinfra-kv-g0', 'width', pct(KV_WEIGHTS / KV_GPU));
    a.css('taiinfra-kv-g1', 'width', pct(KV_RUNTIME / KV_GPU));
    a.css('taiinfra-kv-g2', 'width', k >= 6 ? pct(KV_FREE / KV_GPU) : '0%');
    var n = k >= 7 ? KV_SEQS_SHORT : KV_SEQS;
    a.text('taiinfra-kv-k2v', comma(n));
    a.text('taiinfra-kv-k2l', k >= 7 ? F('2K でのユーザー数') : F('8K でのユーザー数'));
    var notes = [
      F('トークン 8 を作るために、アテンションはトークン 1–7 の<b>キー（K）とバリュー（V）</b>を見ます。'),
      F('キャッシュがないと、毎ステップで以前のすべてのトークンの K と V を計算し直します: 1 + 2 + … + 8 = 8 トークンで <b>{0}</b> 単位の仕事。長さの 2 乗で増えます。', KV_SUM_NO),
      F('<b>KV キャッシュ</b>があれば、各トークンの K と V は 1 回だけ計算され、GPU メモリに保存されます: <b>{0}</b> 単位、トークンごとに 1 つ。', KV_N),
      F('代償はメモリです。トークンあたり: 2（K と V）× 層数 × KV ヘッド数 × ヘッドサイズ × バイト数。'),
      F('例のモデルでは: 2 × {0} × {1} × {2} × {3} = {4} バイト = <b>トークンあたり {5} KiB</b>。', KV_M.layers, KV_M.kvHeads, KV_M.headDim, KV_M.bytes, comma(KV_TOKEN), KV_KIB),
      F('{0} トークンの会話を最後まで: {0} × {1} KiB = 1 ユーザーで <b>{2} GiB</b>。', comma(KV_CTX), KV_KIB, KV_SEQ_GIB),
      F('{0} GiB の GPU − 重み {1} GiB − ランタイム {2} GiB = キャッシュ用に <b>{3} GiB</b> → 最大長のユーザーを同時に <b>{4}</b> 人。', KV_GPU, KV_WEIGHTS, KV_RUNTIME, KV_FREE, KV_SEQS),
      F('短い会話ならもっと入ります: {0} トークンなら 1 ユーザー {1} MiB → <b>{2}</b> 人。KV ヘッドをグループ化しないモデル（8 ではなく 32）は 4 倍必要で、8K では <b>{3}</b> 人だけです。', comma(KV_SHORT), KV_SHORT_MIB, KV_SEQS_SHORT, KV_SEQS_NOGQA),
      F('サービングエンジンはキャッシュを小さな<b>ページ</b>（例えば 16 トークン）で保存し、会話が伸びるたびにページを追加します。使われない長さのためにメモリを確保しません。ページが尽きると、新しいリクエストは待ちます。'),
      F('ユーザーあたりのコンテキストが増える = GPU あたりのユーザーが減る。')
    ];
    note(a, 'taiinfra-kv-n', k >= 6 ? 'purple' : k >= 3 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'core', id: 'kv-cache', title: 'KV キャッシュとそのメモリ代', pillar: '推論', file: 'kv_cache.py',
    tag: '<b>KV キャッシュ</b>は以前のトークンのキーとバリューを保存し、デコードで計算し直さずに済むようにします。計算は節約できますが、<b>ユーザーごと・トークンごとに GPU メモリ</b>を使い、そのメモリが GPU 1 枚で扱えるユーザー数の上限になることがよくあります。',
    code: [
      '# KV cache size · fictional "Kite-8B" model, fp16',
      'LAYERS, KV_HEADS, HEAD_DIM, BYTES = 32, 8, 128, 2',
      '',
      '# without a cache, step n recomputes n tokens',
      'print(sum(range(1, 9)), "vs", 8)   # 36 vs 8',
      '',
      'per_token = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES',
      'print(per_token, per_token // 1024, "KiB")  # 131072 128 KiB',
      '',
      'CONTEXT = 8192',
      'per_user_gib = per_token * CONTEXT / 2**30',
      'print(per_user_gib, "GiB per user")  # 1.0',
      '',
      'GPU, WEIGHTS, RUNTIME = 80, 15, 5   # GiB',
      'free = GPU - WEIGHTS - RUNTIME      # 60',
      'print(int(free // per_user_gib), "users at 8K")   # 60',
      '',
      'short = per_token * 2048 / 2**20    # 256.0 MiB',
      'print(int(free * 1024 // short), "users at 2K")  # 240',
      'assert per_token == 131072 and free == 60'
    ].join('\n'),
    html:
      I('taiinfra-kv-w0', 20, 14, '<div class="taiinfra-lbl">キャッシュなし · ステップごとの仕事</div><div class="taiinfra-kv-w amber">' +
        kvA.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="taiinfra-cap">トークン 1 → 8 · 合計 36</div>', { w: 220, cls: 'hidden' }) +
      I('taiinfra-kv-w1', 262, 14, '<div class="taiinfra-lbl">KV キャッシュあり</div><div class="taiinfra-kv-w green">' +
        kvB.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="taiinfra-cap">トークン 1 → 8 · 合計 8</div>', { w: 200, cls: 'hidden' }) +
      I('taiinfra-kv-f', 470, 14, '<div class="hd">トークンあたりのバイト</div>2 × 層数 × KV ヘッド数 × ヘッドサイズ × バイト数<small>2 × 32 × 8 × 128 × 2 = 131,072</small>', { w: 310, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-kv-k0', 470, 108, '<i>トークンあたり</i><b>128 KiB</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-kv-k1', 630, 108, '<i>ユーザーあたり · 8K トークン</i><b>1 GiB</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-kv-g', 20, 172, '<div class="taiinfra-lbl">GPU メモリ · 80 GiB</div><div class="taiinfra-track" style="height:26px;margin-top:6px">' +
        '<i id="taiinfra-kv-g0" style="background:var(--purple)"></i><i id="taiinfra-kv-g1" style="background:var(--gray);opacity:1"></i>' +
        '<i id="taiinfra-kv-g2" style="background:var(--green);opacity:1"></i></div>' +
        '<div class="taiinfra-cap" style="margin-top:4px"><b style="color:var(--purple)">■</b> 重み 15 · <b style="color:var(--gray)">■</b> ランタイム 5 · <b style="color:var(--green)">■</b> KV キャッシュ 60</div>',
        { w: 590, cls: 'hidden' }) +
      I('taiinfra-kv-k2', 630, 180, '<i id="taiinfra-kv-k2l">8K でのユーザー数</i><b id="taiinfra-kv-k2v">60</b>', { w: 150, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-kv-n', 20, 276, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-kv-moral', 392, 'KV キャッシュは GPU メモリと速さの交換: ユーザー単位で計画する'),
    steps: [
      { line: [0], say: '新しいトークンを書くたびに、アテンションは会話中のすべての以前のトークンの<b>キーとバリュー</b>（K、V）を必要とします。', run: function (a) { kvDraw(a, 0); }, wait: 3200 },
      { line: [3, 4], say: '毎ステップそれを計算し直すと、仕事は長さの<b>2 乗で増えます</b>: わずか 8 トークンで 36 単位。', run: function (a) { kvDraw(a, 1); }, wait: 3400 },
      { line: [4], say: '<b>KV キャッシュ</b>は各トークンの K と V を 1 回だけ保存します。各ステップは新しいトークンだけを計算: 8 単位。', run: function (a) { kvDraw(a, 2); }, wait: 3200 },
      { line: [1, 6], say: '代償は<b>メモリ</b>で、モデルの形から計算できます。', run: function (a) { kvDraw(a, 3); }, wait: 3000 },
      { line: [6, 7], say: '例のモデルは<b>トークンあたり 128 KiB</b> のキャッシュを持ちます。', run: function (a) { kvDraw(a, 4); }, wait: 3000 },
      { line: [9, 10, 11], say: '8,192 トークンの会話をする 1 ユーザーは、GPU メモリを <b>1 GiB</b> 使います。', run: function (a) { kvDraw(a, 5); }, wait: 3200 },
      { line: [13, 14, 15], say: '重みとランタイムを引くと 60 GiB が残ります: GPU の計算がどれだけ速くても、最大長のユーザーは同時に <b>60 人</b>まで。', run: function (a) { kvDraw(a, 6); }, wait: 3800 },
      { line: [17, 18], say: '短い会話なら <b>240 人</b>入ります。モデルの設計も重要です: KV ヘッドが少ない（グループ化クエリアテンション）ほど、キャッシュは小さくなります。', run: function (a) { kvDraw(a, 7); }, wait: 3800 },
      { line: [10], say: 'エンジンは会話が伸びるたびに小さな<b>ページ</b>でキャッシュを割り当てます。ページが尽きると、新しいリクエストは待たされます。', run: function (a) { kvDraw(a, 8); }, wait: 3600 },
      { line: [19], say: '容量を決めるのは計算ではなく <b>KV キャッシュのメモリ</b>であることが多いです。台数を決める前にこの計算をしましょう。', run: function (a) { kvDraw(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gpu-why': {
      facts: [['メモリ帯域幅', 'チップが自分のメモリから毎秒何 GB 読めるか。デコード速度の上限を決める。'],
        ['HBM', 'GPU チップの隣に積層された広帯域メモリ。通常のサーバーメモリよりずっと速い。'],
        ['並列レーン', '同じ行列の独立した部分を処理する、多数の単純な演算ユニット。'],
        ['上限', '1 ユーザーの毎秒トークン数 ≤ 帯域幅 ÷ トークンごとに読む重みのバイト数。']],
      pitfalls: ['処理がメモリ帯域幅に制限されるデコードなのに、ピーク計算性能（FLOPS）だけでチップを比べる。',
        'モデル全体が GPU メモリに入り、さらに KV キャッシュの余地が必要なことを忘れる。',
        '1 ユーザーの速さを GPU の容量だと思い込む。多くのユーザーをバッチ処理すれば合計の毎秒トークン数は増える。'],
      uses: ['GPU を購入・レンタルする前に、そのモデルで出せる最大の毎秒トークン数を見積もる。',
        '小さいモデルや量子化したモデルが速く答える理由をマネージャーに説明する。'],
      interview: [{ q: 'LLM のデコードがメモリ律速になりやすいのはなぜですか？', a: '新しいトークンごとにすべての重みを 1 回読む必要がありますが、1 ユーザー分では重みあたりの計算はわずかです。時間を決めるのは計算ではなく、メモリが重みを届ける速さです。' },
        { q: 'メモリ律速の処理に、バッチ処理はどう役立ちますか？', a: '重みを 1 回読めば、バッチ内のすべてのシーケンスで共有できます。そのため、計算か KV キャッシュのメモリが限界になるまで、合計の毎秒トークン数はほぼ比例して増えます。' }]
    },
    'train-vs-serve': {
      facts: [['混合精度学習', '重みと勾配は 16 ビット、32 ビットのマスターコピーとオプティマイザの状態を持つ: パラメータあたり約 16 バイト。'],
        ['チェックポイント', '学習状態を保存したコピー。故障後に学習を再開できる。'],
        ['レプリカ', 'サービング用モデルの完全なコピー 1 つ。より多くのユーザーに応えるにはレプリカを増やす。'],
        ['GPU 時間', 'GPU 1 枚を 1 時間借りること。AI インフラのコストの基本単位。']],
      pitfalls: ['学習向けの規模でサービング用ハードウェアを買う、またはその逆。',
        '学習の予算だけを立て、毎月のサービング費用を忘れる。',
        'サービングのレプリカを 1 つだけ動かす: 1 回の故障で機能が止まる。'],
      uses: ['AI 予算を、1 回限りの学習・ファインチューニングの項目と、継続するサービングの項目に分ける。',
        '学習には密に接続された GPU サーバーを、サービングには安い独立したノードを選ぶ。'],
      interview: [{ q: '同じモデルでも、学習が推論よりずっと多くのメモリを必要とするのはなぜですか？', a: '学習ではパラメータごとに勾配、高精度のマスターコピー、オプティマイザの状態も持ち、さらに逆伝播のための活性値も必要です。推論に必要なのは重みと KV キャッシュだけです。' }]
    },
    'prefill-decode': {
      facts: [['プレフィル', 'プロンプト全体を 1 回の並列処理で処理すること。KV キャッシュを埋める。'],
        ['デコード', '出力トークンを 1 つずつ生成すること。それぞれが直前のトークンに依存する。'],
        ['TTFT', '最初のトークンまでの時間: キュー待ち + プレフィル。'],
        ['TPOT', 'デコード中の出力トークンあたりの時間（トークン間レイテンシとも呼ぶ）。']],
      pitfalls: ['プロンプトと答えのどちらが遅いのかを隠してしまう、1 つの「レイテンシ」の数字だけを報告する。',
        'すべてのリクエストに巨大なプロンプトを詰め込み、なぜ最初の言葉が遅いのかと不思議に思う。',
        '答えの長さに上限を設けず、少数のとても長い答えが GPU を占有する。'],
      uses: ['答え全体に数秒かかっても、チャットが速く感じる理由（低い TTFT、ストリーミングされるトークン）を説明する。',
        'サービスレベル目標で、TTFT と TPOT に別々の目標を設定する。'],
      interview: [{ q: 'プレフィルは計算律速なのに、デコードがメモリ律速なのはなぜですか？', a: 'プレフィルは 1 回の処理で多くのトークンを各重みに通すので、読んだバイトあたりの計算が多くあります。デコードは 1 回の処理でユーザーあたり 1 トークンしか作らないので、チップはほとんど重みの到着を待っています。' }]
    },
    'kv-cache': {
      facts: [['KV キャッシュ', '以前のトークンのキーとバリューを保存したもの。リクエストの間、GPU メモリに置かれる。'],
        ['トークンあたりのサイズ', '2 × 層数 × KV ヘッド数 × ヘッドサイズ × 1 つの数のバイト数。'],
        ['グループ化クエリアテンション', '複数のクエリヘッドが 1 つの KV ヘッドを共有し、キャッシュを小さくする。'],
        ['ページ化キャッシュ', 'キャッシュを固定サイズのページに分け、シーケンスが伸びるたびに割り当てる。']],
      pitfalls: ['モデルの重みだけで GPU の規模を決め、処理中の各ユーザーのキャッシュを忘れる。',
        'ほとんどのリクエストが短いのに、全員に最大コンテキストを許す。',
        'バイトと GiB をあいまいに使う: 2^30 バイトが GiB、10^9 バイトが GB。'],
      uses: ['あるコンテキスト長で、GPU 1 枚が同時に何ユーザーを扱えるかを計算する。',
        'モデルを比べる: KV ヘッドが少ない、またはキャッシュの型が小さいほど、GPU あたりのユーザー数は増える。'],
      interview: [{ q: '4,000 トークンの会話をする 50 ユーザー分の KV キャッシュをどう見積もりますか？', a: 'トークンあたりのバイト = 2 × 層数 × KV ヘッド数 × ヘッドサイズ × バイト数。それに 4,000 トークンと 50 ユーザーを掛け、重みと並べて入るか確認します。' },
        { q: 'KV キャッシュが満杯になると何が起きますか？', a: '新しいリクエストはキューで待つか、エンジンが実行中のリクエストを一時停止（プリエンプト）して後で計算し直します。レイテンシは急上昇します。' }]
    }
  });
})();
