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
      F('One layer of a model is a <b>matrix × vector</b>: {0} rows of {0} numbers = <b>{1}</b> multiply-adds, for every token.', comma(GW_ROWS), comma(GW_MULTS)),
      F('Each row is its own dot product. A CPU has a few wide lanes: {0} lanes need <b>{1}</b> rounds.', GW_LANES[0], comma(GW_ROUNDS[0])),
      F('A GPU has thousands of simple lanes: {0} lanes need only <b>{1}</b> rounds, {2}× fewer.', comma(GW_LANES[1]), comma(GW_ROUNDS[1]), GW_ROUNDS[0] / GW_ROUNDS[1]),
      F('But to make <b>one</b> new token, the chip must read all {0} GB of weights from memory. Speed of reading = <b>memory bandwidth</b>.', GW_GB),
      F('CPU memory at {0} GB/s: {1} GB ÷ {0} GB/s = <b>{2} ms per token</b>, about {3} tokens/s.', GW_BW[0], GW_GB, GW_MS[0], GW_TPS[0]),
      F('GPU memory at {0} GB/s: <b>{1} ms per token</b>, about {2} tokens/s for one user.', comma(GW_BW[1]), GW_MS[1], GW_TPS[1]),
      F('One read of the weights can serve a whole <b>batch</b>: {0} users share it, so the GPU makes about <b>{1}</b> tokens/s in total.', GW_BATCH, comma(GW_ALL)),
      F('Parallel lanes for the math, fast memory for the weights: that is why AI runs on GPUs.')
    ];
    note(a, 'taiinfra-gw-n', k >= 7 ? 'green' : k >= 4 ? 'amber' : 'blue', notes[k] || '');
  };
  S.push({
    level: 'core', id: 'gpu-why', title: 'Why GPUs: Parallel Math and Memory Bandwidth', pillar: 'Hardware', file: 'why_gpu.py',
    tag: 'A model is mostly <b>matrix math</b> that splits into thousands of independent pieces, and every new token reads <b>all the weights</b>. GPUs win on both: many lanes and fast memory.',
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
      I('taiinfra-gw-w', 20, 14, '<div class="hd">Model weights</div>7B parameters × 2 bytes = <b>' + GW_GB + ' GB</b>', { w: 250, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-gw-m', 20, 98, '<div class="taiinfra-lbl">One layer · 4,096 rows</div>' +
        gwRows.map(function (id) { return '<div id="' + id + '" class="taiinfra-gw-row blue" style="margin-top:5px"></div>'; }).join(''),
        { w: 170, cls: 'hidden' }) +
      I('taiinfra-gw-cpu', 200, 104, '<div class="hd">CPU</div>A few wide lanes<small>64 lanes · 262,144 rounds</small>', { w: 250, cls: 'taiinfra-box amber hidden' }) +
      I('taiinfra-gw-gpu', 200, 186, '<div class="hd">GPU</div>Thousands of simple lanes<small>16,384 lanes · 1,024 rounds</small>', { w: 250, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-gw-bl', 480, 14, '<div class="taiinfra-lbl">Time to read 14 GB per token</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-b0', 480, 44, '<div class="taiinfra-cap"><b>CPU</b> · 100 GB/s</div><div class="taiinfra-gw-pipe amber"><i id="taiinfra-gw-b0p"></i></div>' +
        '<div class="taiinfra-cap"><b>140 ms</b> per token · 7 tokens/s</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-b1', 480, 124, '<div class="taiinfra-cap"><b>GPU</b> · 2,000 GB/s</div><div class="taiinfra-gw-pipe blue"><i id="taiinfra-gw-b1p"></i></div>' +
        '<div class="taiinfra-cap"><b>7 ms</b> per token · 143 tokens/s</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-bt', 480, 204, '<div class="taiinfra-cap">Same model, same math: the GPU is <b>20×</b> faster here because it reads memory 20× faster.</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-gw-n', 200, 296, '', { w: 580, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-gw-moral', 392, 'GPUs: many lanes for the math, fast memory for the weights'),
    steps: [
      { line: [1, 2, 3], say: 'A 7-billion-parameter model stored in 16-bit numbers is <b>14 GB of weights</b>. Everything the model does is math on these numbers.', run: function (a) { gwDraw(a, 0); }, wait: 3200 },
      { line: [5, 6, 7], say: 'Most of that math is <b>matrix × vector</b>. One layer here is 16.8 million multiply-adds, and a model has dozens of layers.', run: function (a) { gwDraw(a, 1); }, wait: 3400 },
      { line: [8, 9, 10], say: 'Every row is an <b>independent</b> dot product, so the work can be split. A CPU has a few powerful lanes and works through it in many rounds.', run: function (a) { gwDraw(a, 2); }, wait: 3400 },
      { line: [9, 10, 11], say: 'A GPU has <b>thousands of simpler lanes</b> and does the same work in far fewer rounds. Parallel math is the first reason.', run: function (a) { gwDraw(a, 3); }, wait: 3400 },
      { line: [13], say: 'The second reason: to produce <b>each new token</b>, the chip reads every weight from memory once. Reading speed is <b>memory bandwidth</b>.', run: function (a) { gwDraw(a, 4); }, wait: 3600 },
      { line: [14, 15, 16, 17], say: 'At an example 100 GB/s, reading 14 GB takes <b>140 ms</b>: only about 7 tokens per second, slower than people read.', run: function (a) { gwDraw(a, 5); }, wait: 3400 },
      { line: [14, 15, 16, 18], say: 'GPU memory (HBM) is much faster, here 2,000 GB/s: <b>7 ms per token</b>, about 143 tokens per second for one user.', run: function (a) { gwDraw(a, 6); }, wait: 3400 },
      { line: [20, 21], say: 'One weight read can serve <b>many users at once</b>. With a batch of 8 the GPU makes about 1,143 tokens/s in total. Batching is how serving gets cheap.', run: function (a) { gwDraw(a, 7); }, wait: 3800 },
      { line: [3, 15], say: 'For LLM serving, <b>memory bandwidth</b> often matters as much as raw compute. Remember it when you compare chips.', run: function (a) { gwDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Training vs inference ======================= */
  /* bytes per parameter: training (mixed precision + Adam) vs inference (fp16 weights) */
  var TV_TRAIN = [['Weights fp16', 2], ['Gradients', 2], ['Master copy fp32', 4], ['Optimizer state', 8]];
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
    ['Shape of work', 'One long job, huge batches. Goal: <b>throughput</b>.', 'Many small requests. Goal: <b>latency</b> per request.'],
    ['When it runs', 'Runs for days, then <b>stops</b>.', 'Runs <b>24/7</b> and follows daily traffic.'],
    ['When a GPU fails', 'Restart from the last <b>checkpoint</b>.', 'Other <b>replicas</b> keep serving users.'],
    ['Network', 'All GPUs <b>sync every step</b>: fast links needed.', 'Replicas are <b>independent</b> of each other.']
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
    level: 'core', id: 'train-vs-serve', title: 'Training vs Inference Infrastructure', pillar: 'Workloads', file: 'train_vs_serve.py',
    tag: 'Training is a <b>big project that ends</b>: memory-hungry, tightly linked GPUs. Inference is a <b>service that never stops</b>: small requests, latency targets, a monthly bill.',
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
      I('taiinfra-tv-h0', 20, 10, '<div class="hd">Training</div>Teach the model once', { w: 370, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-tv-h1', 410, 10, '<div class="hd">Inference</div>Answer users all day', { w: 370, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-tv-c0', 30, 70, tvCol(0, TV_TRAIN), { w: 46, h: 104, cls: 'taiinfra-col hidden' }) +
      I('taiinfra-tv-l0', 86, 70, '<div class="taiinfra-lbl">Bytes per parameter: 16</div>' +
        TV_TRAIN.map(function (x, i) { return '<div class="taiinfra-cap"><b class="' + TV_TONE[i] + '" style="color:var(--c)">■</b> ' + x[0] + ' · ' + x[1] + '</div>'; }).join(''),
        { w: 300, cls: 'hidden' }) +
      I('taiinfra-tv-c1', 420, 70, tvCol(1, [1]), { w: 46, h: 104, cls: 'taiinfra-col hidden' }) +
      I('taiinfra-tv-l1', 476, 70, '<div class="taiinfra-lbl">Bytes per parameter: 2</div><div class="taiinfra-cap"><b class="purple" style="color:var(--c)">■</b> Weights fp16 · 2</div>' +
        '<div class="taiinfra-cap">Plus the KV cache for the users being served.</div>', { w: 300, cls: 'hidden' }) +
      I('taiinfra-tv-x0', 86, 154, '7B model → <b>112 GB</b>: more than one 80 GB GPU, so split over 8', { w: 310, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-tv-x1', 476, 154, '7B model → <b>14 GB</b>: fits one GPU, with room for users', { w: 300, cls: 'taiinfra-cap hidden' }) +
      TV_ROWS.map(function (r, i) {
        return I('taiinfra-tv-r' + i, 20, 192 + i * 38, '<span style="width:130px;white-space:normal" class="b">' + r[0] + '</span><span class="t" style="width:290px">' + r[1] +
          '</span><span class="t" style="width:310px">' + r[2] + '</span>', { w: 760, h: 34, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-tv-cost', 20, 346, '<i>Training · 576 GPU-hours</i><b>$1,728 once</b>', { w: 370, cls: 'taiinfra-kpi sm purple hidden' }) +
      I('taiinfra-tv-cost2', 410, 346, '<i>Serving · 2,920 GPU-hours</i><b>$8,760 / month</b>', { w: 370, cls: 'taiinfra-kpi sm blue hidden' }) +
      moral('taiinfra-tv-moral', 404, 'Training is a project that ends; inference is a bill that never stops'),
    steps: [
      { line: [0], say: 'The same model needs two very different setups: one to <b>train</b> it, one to <b>serve</b> it to users (inference).', run: function (a) { tvDraw(a, 0); }, wait: 3000 },
      { line: [2, 3, 4, 5], say: 'Training keeps much more per parameter: weights, gradients, an fp32 master copy and optimizer state, about <b>16 bytes</b>. Serving keeps only the weights: <b>2 bytes</b>.', run: function (a) { tvDraw(a, 1); }, wait: 3800 },
      { line: [6, 7], say: 'For a 7B model that is <b>112 GB vs 14 GB</b>. Training must split the work over several GPUs; serving fits on one.', run: function (a) { tvDraw(a, 2); }, wait: 3400 },
      { line: [9, 11], say: 'Training is one long job with huge batches, measured by <b>throughput</b>. Inference is many small requests, each waiting for an answer: <b>latency</b> matters.', run: function (a) { tvDraw(a, 3); }, wait: 3600 },
      { line: [10, 12], say: 'A training run ends. A service runs <b>every hour</b> and must follow traffic up and down during the day.', run: function (a) { tvDraw(a, 4); }, wait: 3200 },
      { line: [9], say: 'When a GPU fails, training restarts from its last <b>checkpoint</b>. A service keeps several <b>replicas</b> so users never notice.', run: function (a) { tvDraw(a, 5); }, wait: 3400 },
      { line: [9], say: 'Training GPUs exchange gradients every step, so they need <b>very fast links</b>. Serving replicas mostly work alone.', run: function (a) { tvDraw(a, 6); }, wait: 3200 },
      { line: [13, 14, 15], say: 'With an example $3 per GPU-hour: the training run costs <b>$1,728 once</b>; four serving GPUs cost <b>$8,760 every month</b>.', run: function (a) { tvDraw(a, 7); }, wait: 3800 },
      { line: [14, 15], say: 'Plan them separately. Over a model’s life, <b>serving</b> is usually the bigger bill.', run: function (a) { tvDraw(a, 8); }, wait: 3400 }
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
      F('<b>Prefill</b>: all {0} prompt tokens go through the model in <b>one parallel pass</b>. It fills the KV cache and produces the first output token.', comma(PD_IN)),
      F('{0} tokens at about {1} tokens/s = <b>{2} s</b>. This is the <b>time to first token</b> (TTFT), before any queue wait.', comma(PD_IN), comma(PD_PREFILL_TPS), PD_TTFT),
      F('<b>Decode</b>: each new token needs the one before it, so output comes <b>one token per pass</b>.'),
      F('{0} output tokens × {1} ms = <b>{2} s</b>.', PD_OUT, PD_TPOT * 1000, PD_DEC),
      F('The prompt was {0}× longer than the answer, yet decode took <b>{1}%</b> of the {2} s.', PD_IN / PD_OUT, PD_SHARE, PD_TOTAL),
      F('Prefill does lots of math per weight read (<b>compute-bound</b>). Decode does little math per weight read (<b>memory-bound</b>).'),
      F('Long prompts raise TTFT; long answers raise total time and hold GPU memory longer. That is why output tokens are usually priced higher than input tokens.'),
      F('Two phases, two limits: measure and tune them separately.')];
    note(a, 'taiinfra-pd-n', k >= 6 ? 'purple' : k >= 3 ? 'green' : 'blue', notes[k] || '');
  };
  S.push({
    level: 'core', id: 'prefill-decode', title: 'LLM Inference: Prefill and Decode', pillar: 'Inference', file: 'prefill_decode.py',
    tag: 'An LLM answers in two phases: <b>prefill</b> reads the whole prompt in one parallel pass (sets the time to first token); <b>decode</b> writes the answer one token at a time (sets the total time).',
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
      I('taiinfra-pd-pl', 20, 14, 'Prompt · 1,200 input tokens', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-p', 20, 34, PD_PROMPT.map(function (t, i) { return '<span id="' + pdIn[i] + '" class="taiinfra-tok gray" style="margin:0 4px 4px 0">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      I('taiinfra-pd-ol', 20, 74, 'Answer · 300 output tokens', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-o', 20, 94, PD_ANS.map(function (t, i) { return '<span id="' + pdOut[i] + '" class="taiinfra-tok green hidden" style="margin:0 4px 4px 0;display:inline-block">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      I('taiinfra-pd-tl', 20, 140, 'Timeline of one request · 7.7 s', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pd-t0', 50, 162, '', { w: 4, cls: 'taiinfra-seg blue hidden' }) +
      I('taiinfra-pd-t1', 50 + Math.max(4, Math.round(PD_TTFT * PD_PXS)), 162, 'decode · 7.5 s', { w: 10, cls: 'taiinfra-seg green hidden' }) +
      I('taiinfra-pd-k0', 20, 196, '<i>TTFT (prefill)</i><b>0.2 s</b>', { w: 170, cls: 'taiinfra-kpi blue hidden' }) +
      I('taiinfra-pd-k1', 205, 196, '<i>Decode · 25 ms/token</i><b>7.5 s</b>', { w: 190, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-pd-k2', 410, 196, '<i>Share of time in decode</i><b>97.4%</b>', { w: 190, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-pd-m0', 20, 268, '<div class="hd">Prefill · compute-bound</div>Many tokens share each weight read.<small>Scales with prompt length</small>', { w: 370, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-pd-m1', 410, 268, '<div class="hd">Decode · memory-bound</div>One token per user per weight read.<small>Scales with answer length</small>', { w: 370, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-pd-n', 20, 346, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-pd-moral', 404, 'Prefill sets the first-token wait; decode sets the total time'),
    steps: [
      { line: [1, 2], say: 'A request has a <b>prompt</b> (input tokens) and asks for an <b>answer</b> (output tokens). Here: 1,200 tokens in, 300 out.', run: function (a) { pdDraw(a, 0); }, wait: 3000 },
      { line: [4, 5], say: '<b>Prefill</b>: the whole prompt runs through the model at once, in parallel. Out comes the <b>first token</b> of the answer.', run: function (a) { pdDraw(a, 1); }, wait: 3400 },
      { line: [5, 6, 7], say: 'Prefill is fast per token: 1,200 tokens in about <b>0.2 s</b>. The user waits this long for the first word: the <b>TTFT</b>.', run: function (a) { pdDraw(a, 2); }, wait: 3400 },
      { line: [9], say: '<b>Decode</b>: every new token depends on the previous one, so the answer is written <b>one token per pass</b>.', run: function (a) { pdDraw(a, 3); }, wait: 3800 },
      { line: [10, 11, 12], say: 'At 25 ms per output token (<b>TPOT</b>), 300 tokens take <b>7.5 s</b>.', run: function (a) { pdDraw(a, 4); }, wait: 3200 },
      { line: [14, 15], say: 'The prompt was four times longer, yet decode is <b>97%</b> of the time. Output tokens are the expensive ones.', run: function (a) { pdDraw(a, 5); }, wait: 3400 },
      { line: [4, 9], say: 'The phases hit different limits: prefill is <b>compute-bound</b>, decode is <b>memory-bound</b>. Serving engines schedule them differently.', run: function (a) { pdDraw(a, 6); }, wait: 3600 },
      { line: [6, 11], say: 'So a long prompt hurts the <b>first-token wait</b>, and a long answer hurts the <b>total time</b> and keeps the GPU busy longer.', run: function (a) { pdDraw(a, 7); }, wait: 3600 },
      { line: [7, 12], say: 'Always report both numbers: <b>TTFT</b> and <b>time per output token</b>.', run: function (a) { pdDraw(a, 8); }, wait: 3400 }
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
    a.text('taiinfra-kv-k2l', k >= 7 ? F('Users at 2K') : F('Users at 8K'));
    var notes = [
      F('To make token 8, attention looks at the <b>keys (K) and values (V)</b> of tokens 1–7.'),
      F('Without a cache, every step recomputes K and V for all earlier tokens: 1 + 2 + … + 8 = <b>{0}</b> units of work for 8 tokens, growing with the square of the length.', KV_SUM_NO),
      F('With a <b>KV cache</b>, each token’s K and V are computed once and kept in GPU memory: <b>{0}</b> units of work, one per token.', KV_N),
      F('The price is memory. Per token: 2 (K and V) × layers × KV heads × head size × bytes.'),
      F('For our example model: 2 × {0} × {1} × {2} × {3} = {4} bytes = <b>{5} KiB per token</b>.', KV_M.layers, KV_M.kvHeads, KV_M.headDim, KV_M.bytes, comma(KV_TOKEN), KV_KIB),
      F('A full {0}-token conversation: {0} × {1} KiB = <b>{2} GiB</b> for one user.', comma(KV_CTX), KV_KIB, KV_SEQ_GIB),
      F('An {0} GiB GPU − {1} GiB weights − {2} GiB runtime = <b>{3} GiB</b> for the cache → <b>{4}</b> full-length users at once.', KV_GPU, KV_WEIGHTS, KV_RUNTIME, KV_FREE, KV_SEQS),
      F('Shorter chats fit more: at {0} tokens a user needs {1} MiB → <b>{2}</b> users. A model without grouped KV heads (32 instead of 8) needs 4× more: only <b>{3}</b> at 8K.', comma(KV_SHORT), KV_SHORT_MIB, KV_SEQS_SHORT, KV_SEQS_NOGQA),
      F('Serving engines store the cache in small <b>pages</b> (for example 16 tokens) and add pages as a chat grows, so no memory is held for length that is never used. When pages run out, new requests wait.'),
      F('More context per user = fewer users per GPU.')
    ];
    note(a, 'taiinfra-kv-n', k >= 6 ? 'purple' : k >= 3 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'core', id: 'kv-cache', title: 'The KV Cache and Its Memory Bill', pillar: 'Inference', file: 'kv_cache.py',
    tag: 'The <b>KV cache</b> keeps the keys and values of earlier tokens so decode does not redo them. It saves compute but costs <b>GPU memory per token per user</b>, and that memory often limits how many users one GPU can serve.',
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
      I('taiinfra-kv-w0', 20, 14, '<div class="taiinfra-lbl">Without cache · work per step</div><div class="taiinfra-kv-w amber">' +
        kvA.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="taiinfra-cap">tokens 1 → 8 · total 36</div>', { w: 220, cls: 'hidden' }) +
      I('taiinfra-kv-w1', 262, 14, '<div class="taiinfra-lbl">With KV cache</div><div class="taiinfra-kv-w green">' +
        kvB.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="taiinfra-cap">tokens 1 → 8 · total 8</div>', { w: 200, cls: 'hidden' }) +
      I('taiinfra-kv-f', 470, 14, '<div class="hd">Bytes per token</div>2 × layers × KV heads × head size × bytes<small>2 × 32 × 8 × 128 × 2 = 131,072</small>', { w: 310, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-kv-k0', 470, 108, '<i>Per token</i><b>128 KiB</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-kv-k1', 630, 108, '<i>Per user · 8K tokens</i><b>1 GiB</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-kv-g', 20, 172, '<div class="taiinfra-lbl">GPU memory · 80 GiB</div><div class="taiinfra-track" style="height:26px;margin-top:6px">' +
        '<i id="taiinfra-kv-g0" style="background:var(--purple)"></i><i id="taiinfra-kv-g1" style="background:var(--gray);opacity:1"></i>' +
        '<i id="taiinfra-kv-g2" style="background:var(--green);opacity:1"></i></div>' +
        '<div class="taiinfra-cap" style="margin-top:4px"><b style="color:var(--purple)">■</b> weights 15 · <b style="color:var(--gray)">■</b> runtime 5 · <b style="color:var(--green)">■</b> KV cache 60</div>',
        { w: 590, cls: 'hidden' }) +
      I('taiinfra-kv-k2', 630, 180, '<i id="taiinfra-kv-k2l">Users at 8K</i><b id="taiinfra-kv-k2v">60</b>', { w: 150, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-kv-n', 20, 276, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-kv-moral', 392, 'The KV cache trades GPU memory for speed: plan it per user'),
    steps: [
      { line: [0], say: 'To write each new token, attention needs the <b>keys and values</b> (K, V) of every earlier token in the conversation.', run: function (a) { kvDraw(a, 0); }, wait: 3200 },
      { line: [3, 4], say: 'Recomputing them at every step means work that <b>grows with the square</b> of the length: 36 units for just 8 tokens.', run: function (a) { kvDraw(a, 1); }, wait: 3400 },
      { line: [4], say: 'The <b>KV cache</b> stores each token’s K and V once. Each step now computes only the new token: 8 units.', run: function (a) { kvDraw(a, 2); }, wait: 3200 },
      { line: [1, 6], say: 'The cost is <b>memory</b>, and you can calculate it from the model’s shape.', run: function (a) { kvDraw(a, 3); }, wait: 3000 },
      { line: [6, 7], say: 'Our example model keeps <b>128 KiB per token</b> of cache.', run: function (a) { kvDraw(a, 4); }, wait: 3000 },
      { line: [9, 10, 11], say: 'One user with an 8,192-token conversation holds <b>1 GiB</b> of GPU memory.', run: function (a) { kvDraw(a, 5); }, wait: 3200 },
      { line: [13, 14, 15], say: 'After weights and runtime, 60 GiB is left: room for <b>60 full-length users</b> at once, no matter how fast the GPU computes.', run: function (a) { kvDraw(a, 6); }, wait: 3800 },
      { line: [17, 18], say: 'Shorter chats fit <b>240 users</b>. Model design matters too: fewer KV heads (grouped-query attention) means a smaller cache.', run: function (a) { kvDraw(a, 7); }, wait: 3800 },
      { line: [10], say: 'Engines hand out the cache in small <b>pages</b> as chats grow. When pages run out, new requests have to wait.', run: function (a) { kvDraw(a, 8); }, wait: 3600 },
      { line: [19], say: 'Capacity is often set by <b>KV cache memory</b>, not compute. Do this sum before you size a fleet.', run: function (a) { kvDraw(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gpu-why': {
      facts: [['Memory bandwidth', 'How many GB per second the chip can read from its memory; caps decode speed.'],
        ['HBM', 'High-bandwidth memory stacked next to the GPU chip; much faster than normal server memory.'],
        ['Parallel lanes', 'Many simple arithmetic units working on independent pieces of the same matrix.'],
        ['Upper bound', 'Single-user tokens/s ≤ bandwidth ÷ bytes of weights read per token.']],
      pitfalls: ['Comparing chips only by peak compute (FLOPS) when your workload is decode, which is limited by memory bandwidth.',
        'Forgetting that the whole model must fit in GPU memory, with room left for the KV cache.',
        'Assuming one user’s speed is the GPU’s capacity; batching many users raises total tokens/s.'],
      uses: ['Estimating the best possible tokens/s of a model on a given GPU before buying or renting it.',
        'Explaining to a manager why a smaller or quantized model answers faster.'],
      interview: [{ q: 'Why is LLM decoding often memory-bound?', a: 'Each new token needs every weight read once, but does little math per weight for one user. The time is set by how fast memory delivers the weights, not by compute.' },
        { q: 'How does batching help a memory-bound workload?', a: 'One read of the weights is shared by every sequence in the batch, so total tokens per second rises almost in proportion until compute or memory for the KV cache becomes the limit.' }]
    },
    'train-vs-serve': {
      facts: [['Mixed-precision training', 'Weights and gradients in 16-bit, a 32-bit master copy and optimizer state: about 16 bytes per parameter.'],
        ['Checkpoint', 'A saved copy of the training state, so a run can resume after a failure.'],
        ['Replica', 'One full copy of the serving model; add replicas to serve more users.'],
        ['GPU-hour', 'One GPU rented for one hour; the basic unit of AI infrastructure cost.']],
      pitfalls: ['Buying serving hardware sized for training, or the other way round.',
        'Planning budget only for the training run and forgetting the monthly serving bill.',
        'Running one serving replica: a single failure takes the feature down.'],
      uses: ['Splitting an AI budget into a one-off training/fine-tuning line and a recurring serving line.',
        'Choosing tightly connected GPU servers for training and cheaper independent nodes for serving.'],
      interview: [{ q: 'Why does training need much more memory than inference for the same model?', a: 'Training also keeps gradients, a full-precision master copy and optimizer state for every parameter, plus activations for the backward pass. Inference only needs the weights and the KV cache.' }]
    },
    'prefill-decode': {
      facts: [['Prefill', 'Processing the whole prompt in one parallel pass; fills the KV cache.'],
        ['Decode', 'Generating output tokens one at a time, each depending on the last.'],
        ['TTFT', 'Time to first token: queue wait + prefill.'],
        ['TPOT', 'Time per output token during decode (also called inter-token latency).']],
      pitfalls: ['Reporting one “latency” number that hides whether the prompt or the answer is slow.',
        'Stuffing huge prompts into every request and then wondering why the first word is slow.',
        'Not capping the answer length, so a few very long answers hold the GPU.'],
      uses: ['Explaining why a chat feels fast (low TTFT, streamed tokens) even when the full answer takes seconds.',
        'Setting separate targets for TTFT and TPOT in a service-level objective.'],
      interview: [{ q: 'Why is prefill compute-bound but decode memory-bound?', a: 'Prefill pushes many tokens through each weight in one pass, so there is plenty of math per byte read. Decode makes one token per user per pass, so the chip mostly waits for weights to arrive.' }]
    },
    'kv-cache': {
      facts: [['KV cache', 'Stored keys and values of earlier tokens, kept in GPU memory during a request.'],
        ['Size per token', '2 × layers × KV heads × head size × bytes per number.'],
        ['Grouped-query attention', 'Several query heads share one KV head, shrinking the cache.'],
        ['Paged cache', 'The cache is split into fixed-size pages handed out as a sequence grows.']],
      pitfalls: ['Sizing a GPU only by model weights and forgetting the cache for every active user.',
        'Allowing the maximum context for everyone when most requests are short.',
        'Using bytes and GiB loosely: 2^30 bytes is a GiB, 10^9 bytes is a GB.'],
      uses: ['Working out how many concurrent users one GPU can hold at a given context length.',
        'Comparing models: fewer KV heads or a smaller cache type means more users per GPU.'],
      interview: [{ q: 'How do you estimate the KV cache for 50 users with 4,000-token chats?', a: 'Bytes per token = 2 × layers × KV heads × head size × bytes; multiply by 4,000 tokens and 50 users, then check it fits next to the weights.' },
        { q: 'What happens when the KV cache is full?', a: 'New requests wait in the queue, or the engine pauses (preempts) running ones and recomputes them later. Latency rises sharply.' }]
    }
  });
})();
