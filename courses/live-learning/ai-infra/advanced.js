/* AI Infrastructure track: Advanced lessons (level 'adv').
 * Splitting a model over GPUs, cost per million tokens, autoscaling and cold starts.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the whole picture of step k, so jumping lands on the
 * same picture as playback. Numbers come from fixed data; a check throws if they drift.
 * Every class and id starts with taiinfra- (shared pieces in core.css, this level in advanced.css).
 * People, companies and figures are fictional examples; hardware numbers and prices are example values. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var F = function (s) { var r = [].slice.call(arguments, 1); return s.replace(/\{(\d+)\}/g, function (m, k) { return r[+k]; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var only = function (a, all, on) {
    var off = all.filter(function (x) { return on.indexOf(x) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id, html); };
  var S = [];

  /* ======================= 1. Parallelism ======================= */
  var PA_GB = 140, PA_GPU = 80, PA_LAYERS = 80, PA_N = 4;    /* fictional "Orca-70B" in fp16, 80 GB example GPUs */
  var paBubble = function (p, m) { return (p - 1) / (m + p - 1); };
  var PA_M = [4, 12];
  var PA_B = PA_M.map(function (m) { return (100 * paBubble(PA_N, m)).toFixed(1); });
  if (PA_GB / 2 !== 70 || PA_GB / 4 !== 35 || PA_GPU - PA_GB / 4 !== 45 || PA_LAYERS / PA_N !== 20 || PA_B.join() !== '42.9,20.0' ||
    !(PA_GB > PA_GPU)) throw new Error('parallelism: data drifted');
  var paCell = function (g, s, t) { return 'taiinfra-pa-' + g + s + '-' + t; };
  var paGantt = function (g, m, cw) {
    var cols = m + PA_N - 1;
    return range(PA_N).map(function (s) {
      return '<div class="taiinfra-pa-row"><span class="taiinfra-pa-sl">GPU ' + (s + 1) + '</span>' + range(cols).map(function (t) {
        var busy = t >= s && t < s + m;
        return '<i id="' + paCell(g, s, t) + '" class="' + (busy ? 'busy' : 'gap') + '" style="width:' + cw + 'px">' + (busy ? (t - s + 1) : '') + '</i>';
      }).join('') + '</div>';
    }).join('');
  };
  var PA_X = [20, 215, 410, 605];
  var PA_ITEMS = ['taiinfra-pa-m', 'taiinfra-pa-ex', 'taiinfra-pa-gl', 'taiinfra-pa-g4', 'taiinfra-pa-g12', 'taiinfra-pa-kb', 'taiinfra-pa-n', 'taiinfra-pa-moral',
    'taiinfra-pa-w0', 'taiinfra-pa-w1', 'taiinfra-pa-w2'].concat(ids('taiinfra-pa-g', PA_N));
  var paDraw = function (a, k) {
    var on = ['taiinfra-pa-m', 'taiinfra-pa-n'].concat(ids('taiinfra-pa-g', PA_N));
    if (k === 4 || k === 5 || k === 8) on.push('taiinfra-pa-ex');
    if (k === 4 || k === 5) on.push('taiinfra-pa-w0', 'taiinfra-pa-w1', 'taiinfra-pa-w2');
    if (k >= 6) on.push('taiinfra-pa-gl', 'taiinfra-pa-kb');
    if (k === 6) on.push('taiinfra-pa-g4');
    if (k >= 7) on.push('taiinfra-pa-g12');
    if (k >= 8) on.push('taiinfra-pa-moral');
    only(a, PA_ITEMS, on);
    var mode = k === 1 ? 'dp' : k === 2 ? 'tp2' : (k === 3 || k === 4) ? 'tp4' : k >= 5 ? 'pp' : 'none';
    range(PA_N).forEach(function (i) {
      var gb = 0, t = 'gray', txt = F('Empty · {0} GB', PA_GPU);
      if (mode === 'dp') { gb = PA_GPU; t = 'red'; txt = F('Full copy: {0} GB does not fit', PA_GB); }
      if (mode === 'tp2') { gb = i < 2 ? PA_GB / 2 : 0; t = i < 2 ? 'blue' : 'gray'; txt = i < 2 ? F('Half of every layer · {0} GB', PA_GB / 2) : F('Not used'); }
      if (mode === 'tp4') { gb = PA_GB / 4; t = 'blue'; txt = F('Quarter of every layer · {0} GB', PA_GB / 4); }
      if (mode === 'pp') { gb = PA_GB / 4; t = 'purple'; txt = F('Layers {0}–{1} · {2} GB', i * 20 + 1, (i + 1) * 20, PA_GB / 4); }
      tone(a, 'taiinfra-pa-g' + i, t);
      a.text('taiinfra-pa-g' + i + 't', txt);
      a.css('taiinfra-pa-g' + i + 'f', 'width', pct(gb / PA_GPU));
    });
    a.rm('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2', 'drawn dashed');
    if (k === 4) a.add('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2', 'drawn dashed');
    if (k === 5) a.draw('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2');
    var ex = k === 5 ? F('Each GPU sends only its <b>activations</b> to the next one: little traffic, so stages can sit in different servers.')
      : k >= 8 ? F('Common recipe: <b>tensor</b> parallel inside a server, <b>pipeline</b> parallel across servers, <b>data</b> parallel for more copies.')
        : F('Tensor parallel GPUs swap partial results after <b>every layer</b>: keep them in one server with fast GPU-to-GPU links.');
    tone(a, 'taiinfra-pa-ex', k === 5 ? 'purple' : k >= 8 ? 'green' : 'amber');
    a.text('taiinfra-pa-ex', ex);
    a.text('taiinfra-pa-kbv', k >= 7 ? PA_B[1] + '%' : PA_B[0] + '%');
    a.text('taiinfra-pa-kbl', k >= 7 ? F('Idle with 12 micro-batches') : F('Idle with 4 micro-batches'));
    tone(a, 'taiinfra-pa-kb', k >= 7 ? 'green' : 'amber');
    var notes = [
      F('Our model needs {0} GB for its weights. One GPU has {1} GB. It does not fit, so the work must be split.', PA_GB, PA_GPU),
      F('<b>Data parallel</b> puts a full copy on every GPU. That adds capacity for traffic, but only when the model fits on one GPU. Here it does not.'),
      F('<b>Tensor parallel</b> cuts every layer’s matrices into slices. With 2 GPUs each holds half: {0} GB, which fits but leaves little room for the KV cache.', PA_GB / 2),
      F('With 4 GPUs each holds a quarter: {0} GB, leaving <b>{1} GB</b> per GPU for the KV cache.', PA_GB / 4, PA_GPU - PA_GB / 4),
      F('The price: after every layer the GPUs combine their partial results (an <b>all-reduce</b>). That is a lot of traffic, many times per token.'),
      F('<b>Pipeline parallel</b> gives each GPU a block of {0} layers. A request flows GPU 1 → 2 → 3 → 4.', PA_LAYERS / PA_N),
      F('But a stage waits until work reaches it. With 4 micro-batches, the GPUs are idle <b>{0}%</b> of the time: the pipeline <b>bubble</b>.', PA_B[0]),
      F('Feed more micro-batches and the bubble shrinks: (stages − 1) ÷ (micro-batches + stages − 1) = 3 ÷ 15 = <b>{0}%</b>.', PA_B[1]),
      F('Pick the split by what the links can carry, and measure the idle time.')
    ];
    note(a, 'taiinfra-pa-n', k >= 7 ? 'green' : k === 1 ? 'red' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'parallelism', title: 'Splitting a Model Across GPUs', pillar: 'Scale', file: 'parallel.py',
    tag: 'When a model does not fit on one GPU, split it: <b>tensor parallel</b> cuts each layer, <b>pipeline parallel</b> gives each GPU a block of layers, and <b>data parallel</b> adds full copies for more traffic.',
    code: [
      '# Splitting Orca-70B (fp16) over 80 GB GPUs',
      'MODEL_GB, GPU_GB, LAYERS = 140, 80, 80',
      'print(MODEL_GB > GPU_GB)          # True: one GPU is not enough',
      '',
      '# data parallel: a full copy per GPU (only if it fits)',
      '# tensor parallel: every layer cut into N slices',
      'for n in (2, 4):',
      '    per_gpu = MODEL_GB / n         # 70.0, 35.0',
      '    print(n, per_gpu, GPU_GB - per_gpu, "GB free")',
      '# slices are combined after EVERY layer (all-reduce)',
      '',
      '# pipeline parallel: each GPU runs a block of layers',
      'STAGES = 4',
      'print(LAYERS // STAGES, "layers per GPU")   # 20',
      '',
      'def bubble(stages, micro):',
      '    return (stages - 1) / (micro + stages - 1)',
      'print(round(bubble(4, 4), 3))     # 0.429 idle',
      'print(round(bubble(4, 12), 3))    # 0.2 idle'
    ].join('\n'),
    html:
      svg(wire('taiinfra-pa-w0', 'M 196 120 L 213 120') + wire('taiinfra-pa-w1', 'M 391 120 L 408 120') + wire('taiinfra-pa-w2', 'M 586 120 L 603 120')) +
      I('taiinfra-pa-m', 20, 10, '<div class="hd">Orca-70B · 80 layers</div>Weights in fp16: <b>140 GB</b> · each GPU holds <b>80 GB</b>', { w: 760, cls: 'taiinfra-box purple hidden' }) +
      PA_X.map(function (x, i) {
        return I('taiinfra-pa-g' + i, x, 72, '<div class="hd">GPU ' + (i + 1) + '</div><div id="taiinfra-pa-g' + i + 't" class="taiinfra-cap taiinfra-pa-gt"></div>' +
          '<div class="taiinfra-track" style="margin-top:6px"><i id="taiinfra-pa-g' + i + 'f"></i></div>', { w: 175, h: 96, cls: 'taiinfra-box gray hidden' });
      }).join('') +
      I('taiinfra-pa-ex', 20, 178, '', { w: 760, cls: 'taiinfra-note amber hidden' }) +
      I('taiinfra-pa-gl', 20, 224, 'Pipeline over time · numbers are micro-batches', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pa-g4', 20, 242, paGantt('a', PA_M[0], 58), { w: 520, cls: 'hidden' }) +
      I('taiinfra-pa-g12', 20, 242, paGantt('b', PA_M[1], 26), { w: 520, cls: 'hidden' }) +
      I('taiinfra-pa-kb', 580, 254, '<i id="taiinfra-pa-kbl"></i><b id="taiinfra-pa-kbv"></b>', { w: 200, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-pa-n', 20, 344, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-pa-moral', 404, 'Split by what the links can carry: tensor inside, pipeline across'),
    steps: [
      { line: [0, 1, 2], say: 'Our 70B model needs <b>140 GB</b> in fp16, but a GPU holds 80 GB. We must spread it over several GPUs.', run: function (a) { paDraw(a, 0); }, wait: 3200 },
      { line: [4], say: '<b>Data parallel</b> copies the whole model to each GPU. It is how you add capacity, but every copy must fit. Here it does not.', run: function (a) { paDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7], say: '<b>Tensor parallel</b> slices every layer. On 2 GPUs each holds 70 GB: it fits, with almost no room left for users’ KV cache.', run: function (a) { paDraw(a, 2); }, wait: 3600 },
      { line: [7, 8], say: 'On 4 GPUs each slice is 35 GB, leaving <b>45 GB per GPU</b> for the KV cache and many more users.', run: function (a) { paDraw(a, 3); }, wait: 3400 },
      { line: [9], say: 'The catch: the slices must be combined after <b>every layer</b>. Tensor parallel needs very fast links, so keep it inside one server.', run: function (a) { paDraw(a, 4); }, wait: 3800 },
      { line: [11, 12, 13], say: '<b>Pipeline parallel</b> gives each GPU 20 whole layers. Only activations move between stages, so it also works across servers.', run: function (a) { paDraw(a, 5); }, wait: 3800 },
      { line: [15, 16, 17], say: 'A stage has nothing to do until work reaches it, and empties at the end. With 4 micro-batches the GPUs sit idle <b>43%</b> of the time.', run: function (a) { paDraw(a, 6); }, wait: 3800 },
      { line: [18], say: 'Send more, smaller micro-batches through and the <b>bubble</b> shrinks: 12 micro-batches cut idle time to 20%.', run: function (a) { paDraw(a, 7); }, wait: 3600 },
      { line: [5, 11, 4], say: 'Big deployments mix all three: <b>tensor</b> parallel inside a server, <b>pipeline</b> across servers, <b>data</b> parallel for more copies.', run: function (a) { paDraw(a, 8); }, wait: 3800 }
    ]
  });

  /* ======================= 2. Cost per million tokens ======================= */
  var CT_PRICE = 3, CT_SLO = 40, CT_UTIL = 0.5;                 /* $ per GPU-hour, ms per output token, average share of hours busy */
  var CT_ROWS = [[1, 40], [16, 480], [64, 1200]];                /* batch size, output tokens/s for the whole GPU (example measurements) */
  var ctCost = function (tps) { return CT_PRICE / (tps * 3600) * 1e6; };
  var CT_C = CT_ROWS.map(function (r) { return ctCost(r[1]); });
  var CT_TPOT = CT_ROWS.map(function (r) { return r[0] / r[1] * 1000; });
  var CT_DAY = [20, 15, 10, 10, 10, 15, 30, 50, 70, 80, 75, 80, 75, 80, 85, 85, 80, 75, 65, 60, 50, 40, 30, 10];   /* % busy by hour, JST */
  var CT_REAL = CT_C[1] / CT_UTIL;
  if (CT_C.map(function (c) { return c.toFixed(2); }).join() !== '20.83,1.74,0.69' || CT_TPOT.map(function (t) { return t.toFixed(1); }).join() !== '25.0,33.3,53.3' ||
    Math.round(CT_C[0] / CT_C[2]) !== 30 || CT_DAY.length !== 24 || CT_DAY.reduce(function (s, x) { return s + x; }, 0) !== 1200 ||
    CT_REAL.toFixed(2) !== '3.47' || !(CT_TPOT[1] <= CT_SLO) || !(CT_TPOT[2] > CT_SLO)) throw new Error('cost-per-token: data drifted');
  var ctRows = ids('taiinfra-ct-r', 3), ctDay = ids('taiinfra-ct-d', 24);
  var CT_ITEMS = ['taiinfra-ct-p', 'taiinfra-ct-f', 'taiinfra-ct-h', 'taiinfra-ct-dl', 'taiinfra-ct-day', 'taiinfra-ct-k0', 'taiinfra-ct-k1', 'taiinfra-ct-n', 'taiinfra-ct-moral'].concat(ctRows);
  var ctDraw = function (a, k) {
    var on = ['taiinfra-ct-p', 'taiinfra-ct-n'];
    if (k >= 1) on.push('taiinfra-ct-f');
    if (k >= 2) on.push('taiinfra-ct-h');
    ctRows.forEach(function (id, i) { if (k >= 2 + i) on.push(id); });
    if (k >= 7) on.push('taiinfra-ct-dl', 'taiinfra-ct-day', 'taiinfra-ct-k0', 'taiinfra-ct-k1');
    if (k >= 8) on.push('taiinfra-ct-moral');
    only(a, CT_ITEMS, on);
    CT_ROWS.forEach(function (r, i) {
      a.css('taiinfra-ct-r' + i + 'f', 'width', k >= 2 + i ? pct(CT_C[i] / CT_C[0]) : '0%');
      a.text('taiinfra-ct-r' + i + 't', k >= 5 ? CT_TPOT[i].toFixed(1) + ' ms' : '');
      a.text('taiinfra-ct-r' + i + 's', k >= 6 ? (CT_TPOT[i] <= CT_SLO ? '✓' : '✗') : '');
      tone(a, 'taiinfra-ct-r' + i, k >= 6 ? (CT_TPOT[i] <= CT_SLO ? (i === 1 ? 'green' : 'gray') : 'red') : 'gray');
    });
    a.rm(ctRows, 'glow');
    if (k === 6) a.add('taiinfra-ct-r1', 'glow');
    ctDay.forEach(function (id, i) { a.css(id, 'height', k >= 7 ? Math.round(CT_DAY[i] * 0.5) + 'px' : '0px'); });
    var notes = [
      F('A rented GPU costs the same <b>${0} per hour</b> whether it is busy or idle. What matters is how many tokens you get for that money.', CT_PRICE.toFixed(2)),
      F('Divide the hourly price by the tokens made in an hour, and scale to one million tokens.'),
      F('One user at a time: {0} tokens/s → {1} tokens an hour → <b>${2}</b> per million.', CT_ROWS[0][1], comma(CT_ROWS[0][1] * 3600), CT_C[0].toFixed(2)),
      F('A batch of {0} shares each weight read: {1} tokens/s → <b>${2}</b> per million.', CT_ROWS[1][0], CT_ROWS[1][1], CT_C[1].toFixed(2)),
      F('A batch of {0}: {1} tokens/s → <b>${2}</b>, about {3}× cheaper than one user at a time.', CT_ROWS[2][0], comma(CT_ROWS[2][1]), CT_C[2].toFixed(2), Math.round(CT_C[0] / CT_C[2])),
      F('But every user in the batch shares the GPU. Time per output token = batch ÷ tokens/s: {0}, {1} and <b>{2} ms</b>.', CT_TPOT[0].toFixed(1), CT_TPOT[1].toFixed(1), CT_TPOT[2].toFixed(1)),
      F('The SLO allows {0} ms per token. Batch {1} breaks it, so the real choice is batch {2} at ${3}.', CT_SLO, CT_ROWS[2][0], CT_ROWS[1][0], CT_C[1].toFixed(2)),
      F('Traffic follows the day: the GPU is busy only <b>{0}%</b> of hours on average. Idle hours are still paid, so the real cost is ${1} ÷ {2} = <b>${3}</b>.', CT_UTIL * 100, CT_C[1].toFixed(2), CT_UTIL, CT_REAL.toFixed(2)),
      F('Cost per token = price ÷ (throughput × utilisation), with throughput capped by the latency SLO.')
    ];
    note(a, 'taiinfra-ct-n', k >= 7 ? 'purple' : k >= 5 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'cost-per-token', title: 'Unit Economics: Cost per Million Tokens', pillar: 'Cost', file: 'unit_cost.py',
    tag: 'A GPU costs the same per hour busy or idle. The cost of a token depends on <b>throughput</b> (batching), on the <b>latency target</b> that caps the batch, and on how many hours the GPU is really <b>used</b>.',
    code: [
      '# Cost per 1M output tokens · example price and speeds',
      'PRICE = 3.00                 # $ per GPU-hour',
      '',
      'def per_million(tok_s):',
      '    return PRICE / (tok_s * 3600) * 1_000_000',
      '',
      'RUNS = {1: 40, 16: 480, 64: 1200}   # batch -> tokens/s',
      'for batch, tps in RUNS.items():',
      '    tpot_ms = batch / tps * 1000     # each user\'s ms/token',
      '    print(batch, round(per_million(tps), 2), round(tpot_ms, 1))',
      '# 1 20.83 25.0',
      '# 16 1.74 33.3',
      '# 64 0.69 53.3',
      '',
      'SLO_TPOT_MS = 40             # batch 64 breaks it',
      'UTIL = 0.5                   # busy half the hours',
      'print(round(per_million(480) / UTIL, 2))   # 3.47'
    ].join('\n'),
    html:
      I('taiinfra-ct-p', 20, 12, '<i>GPU rental</i><b>$3.00 / hour</b>', { w: 180, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-f', 220, 12, '<div class="hd">Cost per 1M tokens</div>price per hour ÷ (tokens per second × 3,600) × 1,000,000', { w: 560, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-ct-h', 20, 86, '<span style="width:76px">batch</span><span style="width:84px" class="r">tokens/s</span><span style="width:236px;padding-left:14px">$ per 1M tokens</span>' +
        '<span style="width:100px" class="r">ms / token</span><span style="width:110px" class="r">SLO 40 ms</span>', { w: 760, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      CT_ROWS.map(function (r, i) {
        return I('taiinfra-ct-r' + i, 20, 112 + i * 36, '<span style="width:76px" class="b">' + r[0] + '</span><span style="width:84px" class="r">' + comma(r[1]) + '</span>' +
          '<span class="taiinfra-track" style="flex:none;width:170px"><i id="taiinfra-ct-r' + i + 'f"></i></span><span style="width:72px" class="r b">$' + CT_C[i].toFixed(2) + '</span>' +
          '<span id="taiinfra-ct-r' + i + 't" style="width:100px" class="r"></span><span id="taiinfra-ct-r' + i + 's" style="width:110px" class="r b"></span>', { w: 760, h: 32, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-ct-k0', 20, 232, '<i>Average busy</i><b>50%</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-k1', 185, 232, '<i>Batch 16, real cost per 1M</i><b>$3.47</b>', { w: 200, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-dl', 420, 226, 'GPU busy by hour (JST)', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-ct-day', 420, 244, ctDay.map(function (id) { return '<i id="' + id + '"></i>'; }).join(''), { w: 360, h: 50, cls: 'taiinfra-ct-day hidden' }) +
      I('taiinfra-ct-n', 20, 312, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-ct-moral', 396, 'Cheap tokens need full batches, a latency limit and busy hours'),
    steps: [
      { line: [0, 1], say: 'Start with the price: an example <b>$3 per GPU-hour</b>. You pay it whether the GPU is working or not.', run: function (a) { ctDraw(a, 0); }, wait: 3000 },
      { line: [3, 4], say: 'The useful number is <b>cost per million tokens</b>: hourly price divided by tokens made in that hour.', run: function (a) { ctDraw(a, 1); }, wait: 3200 },
      { line: [6, 7, 9, 10], say: 'Serving one user at a time gives 40 tokens/s: <b>$20.83</b> per million tokens. Very expensive.', run: function (a) { ctDraw(a, 2); }, wait: 3200 },
      { line: [11], say: 'A batch of 16 shares each weight read: 480 tokens/s and <b>$1.74</b> per million.', run: function (a) { ctDraw(a, 3); }, wait: 3200 },
      { line: [12], say: 'A batch of 64 reaches 1,200 tokens/s: <b>$0.69</b>, about 30 times cheaper than batch 1.', run: function (a) { ctDraw(a, 4); }, wait: 3400 },
      { line: [8], say: 'But users share the GPU. Each user now waits longer per token: <b>53 ms</b> at batch 64, against 25 ms alone.', run: function (a) { ctDraw(a, 5); }, wait: 3600 },
      { line: [14], say: 'The SLO allows <b>40 ms per token</b>. Batch 64 breaks it, so batch 16 is the cheapest setting you may actually use.', run: function (a) { ctDraw(a, 6); }, wait: 3600 },
      { line: [15, 16], say: 'Traffic rises by day and falls at night: the GPU is busy only <b>half</b> the hours. The real cost is $3.47 per million.', run: function (a) { ctDraw(a, 7); }, wait: 3800 },
      { line: [4, 14, 15], say: 'Three levers set your unit cost: <b>batch size</b>, the <b>latency limit</b> and <b>utilisation</b>. Track all three.', run: function (a) { ctDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Autoscaling and cold starts ======================= */
  var AS_RPS = [4, 2, 3, 10, 16, 14, 18, 8], AS_HOURS = ['00', '03', '06', '09', '12', '15', '18', '21'];   /* requests/s per 3-hour block, JST */
  var AS_CAP = 5, AS_MIN = 2, AS_BLOCK = 3;                     /* requests/s per replica at the latency target, floor for redundancy */
  var AS_NEED = AS_RPS.map(function (r) { return Math.ceil(r / AS_CAP); });
  var AS_REP = AS_NEED.map(function (n) { return Math.max(AS_MIN, n); });
  var AS_PEAK = Math.max.apply(null, AS_NEED);
  var AS_FIXED = AS_PEAK * 24, AS_AUTO = AS_REP.reduce(function (s, x) { return s + x; }, 0) * AS_BLOCK;
  var AS_SAVE = (100 * (AS_FIXED - AS_AUTO) / AS_FIXED).toFixed(1);
  var AS_COLD = [['Node start', 120], ['Container image', 60], ['Load 16 GB weights', 16 / 0.5], ['Warm-up', 20]];   /* seconds */
  var AS_COLD_S = AS_COLD.reduce(function (s, x) { return s + x[1]; }, 0);
  var AS_Q = (AS_RPS[4] - AS_REP[3] * AS_CAP) * AS_COLD_S;     /* 12:00 jump: 16 req/s against 2 replicas (10 req/s) */
  if (AS_NEED.join() !== '1,1,1,2,4,3,4,2' || AS_REP.join() !== '2,2,2,2,4,3,4,2' || AS_FIXED !== 96 || AS_AUTO !== 63 || AS_SAVE !== '34.4' ||
    AS_COLD_S !== 232 || AS_Q !== 1392) throw new Error('autoscaling: data drifted');
  var AS_PX = 8, AS_SPX = 3;   /* px per request/s, px per second of cold start */
  var AS_ITEMS = ['taiinfra-as-l', 'taiinfra-as-bars', 'taiinfra-as-hr', 'taiinfra-as-rep', 'taiinfra-as-k0', 'taiinfra-as-k1', 'taiinfra-as-k2', 'taiinfra-as-sig',
    'taiinfra-as-fix', 'taiinfra-as-q', 'taiinfra-as-cl', 'taiinfra-as-cold', 'taiinfra-as-cc', 'taiinfra-as-n', 'taiinfra-as-moral'];
  var asDraw = function (a, k) {
    var on = ['taiinfra-as-l', 'taiinfra-as-bars', 'taiinfra-as-hr', 'taiinfra-as-n'];
    if (k >= 1) on.push('taiinfra-as-k0');
    if (k >= 2) on.push('taiinfra-as-rep');
    if (k >= 3) on.push('taiinfra-as-k1', 'taiinfra-as-k2');
    if (k >= 4 && k <= 6) on.push('taiinfra-as-sig');
    if (k >= 5) on.push('taiinfra-as-cl', 'taiinfra-as-cold', 'taiinfra-as-cc');
    if (k === 6) on.push('taiinfra-as-q');
    if (k >= 7) on.push('taiinfra-as-fix');
    if (k >= 8) on.push('taiinfra-as-moral');
    only(a, AS_ITEMS, on);
    AS_RPS.forEach(function (r, i) {
      a.css('taiinfra-as-t' + i, 'height', r * AS_PX + 'px');
      var cap = k < 1 ? 0 : k === 1 ? AS_PEAK : k === 2 ? AS_NEED[i] : AS_REP[i];
      a.css('taiinfra-as-c' + i, 'height', cap * AS_CAP * AS_PX + 'px');
      a.text('taiinfra-as-r' + i, k === 2 ? String(AS_NEED[i]) : String(AS_REP[i]));
      tone(a, 'taiinfra-as-t' + i, k === 6 && i === 4 ? 'red' : 'blue');
    });
    var notes = [
      F('Requests per second over one day, in 3-hour blocks. The peak at 18:00 is {0}× the quietest block.', AS_RPS[6] / AS_RPS[1]),
      F('A fixed fleet sized for the peak runs {0} replicas all day: <b>{1} GPU-hours</b>, with most of the night spent idle.', AS_PEAK, AS_FIXED),
      F('Each replica handles {0} requests/s within the latency target, so each block needs traffic ÷ {0}, rounded up.', AS_CAP),
      F('Never go below {0} replicas, so one failure does not take the service down. Total: <b>{1} GPU-hours</b>, {2}% less.', AS_MIN, AS_AUTO, AS_SAVE),
      F('Scale on what limits a GPU server: requests waiting in the queue, requests in flight, or KV cache use. CPU use tells you almost nothing here.'),
      F('A new replica is not instant: {0} s for the node, {1} s for the image, {2} s to load weights, {3} s to warm up. <b>{4} s</b> in total.', AS_COLD[0][1], AS_COLD[1][1], AS_COLD[2][1], AS_COLD[3][1], AS_COLD_S),
      F('At 12:00 traffic jumps to {0} requests/s while {1} replicas handle {2}. For {3} s the extra {4} per second pile up: about <b>{5}</b> requests wait.', AS_RPS[4], AS_REP[3], AS_REP[3] * AS_CAP, AS_COLD_S, AS_RPS[4] - AS_REP[3] * AS_CAP, comma(AS_Q)),
      F('Fixes: scale up <b>before</b> known peaks, keep one warm spare, and cache weights on local disk so new replicas start faster.'),
      F('Autoscale on queue signals, and plan for the minutes a new GPU needs to start.')
    ];
    note(a, 'taiinfra-as-n', k === 6 ? 'red' : k >= 7 ? 'green' : k >= 3 ? 'purple' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'autoscaling', title: 'Autoscaling GPU Replicas and Cold Starts', pillar: 'Scale', file: 'autoscale.py',
    tag: 'Traffic changes during the day, so the number of serving replicas should too. Scale on <b>queue signals</b>, keep a <b>minimum</b> for safety, and plan for the <b>minutes</b> a new GPU replica needs to start.',
    code: [
      '# Requests/s per 3-hour block (JST) · example numbers',
      'RPS = [4, 2, 3, 10, 16, 14, 18, 8]',
      'PER_REPLICA = 5              # req/s within the latency target',
      'MIN_REPLICAS = 2             # survive one failure',
      '',
      'import math',
      'fixed = max(math.ceil(r / PER_REPLICA) for r in RPS) * 24',
      'print(fixed, "GPU-hours")    # 96',
      'need = [max(MIN_REPLICAS, math.ceil(r / PER_REPLICA)) for r in RPS]',
      'auto = sum(need) * 3',
      'print(need, auto)            # [2,2,2,2,4,3,4,2] 63',
      '',
      '# scale on queue depth / in-flight requests / KV use',
      'COLD = {"node": 120, "image": 60, "weights": 16 / 0.5, "warm": 20}',
      'start_s = sum(COLD.values())  # 232.0',
      'queued = (16 - 2 * PER_REPLICA) * start_s',
      'print(queued)                # 1392.0 requests wait'
    ].join('\n'),
    html:
      I('taiinfra-as-l', 40, 6, 'Requests per second · traffic and capacity', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-as-bars', 40, 26, AS_RPS.map(function (r, i) {
        return '<div class="taiinfra-as-b"><b id="taiinfra-as-c' + i + '"></b><i id="taiinfra-as-t' + i + '" class="blue"></i></div>';
      }).join(''), { w: 400, h: 164, cls: 'taiinfra-as-bars hidden' }) +
      I('taiinfra-as-hr', 40, 194, AS_HOURS.map(function (h) { return '<span>' + h + ':00</span>'; }).join(''), { w: 400, cls: 'taiinfra-as-axis hidden' }) +
      I('taiinfra-as-rep', 40, 212, AS_RPS.map(function (r, i) { return '<span id="taiinfra-as-r' + i + '"></span>'; }).join(''), { w: 400, cls: 'taiinfra-as-axis taiinfra-as-chips hidden' }) +
      I('taiinfra-as-k0', 470, 22, '<i>Fixed for the peak</i><b>96 GPU-h</b>', { w: 98, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-as-k1', 576, 22, '<i>Autoscaled</i><b>63 GPU-h</b>', { w: 98, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-as-k2', 682, 22, '<i>Saved per day</i><b>34.4%</b>', { w: 98, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-as-sig', 470, 100, '<div class="hd">Scale on</div>Queue depth · requests in flight · KV cache use<small>Not CPU use</small>', { w: 310, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-as-q', 470, 178, '<i>Waiting during one cold start</i><b>≈ 1,392 requests</b>', { w: 310, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-as-fix', 470, 100, '<div class="hd">Fixes</div>Scheduled scale-up before 12:00<br>One warm spare replica<br>Weights cached on local disk', { w: 310, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-as-cl', 40, 238, 'Cold start of one new replica · 232 s', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-as-cold', 40, 256, AS_COLD.map(function (c, i) { return '<i id="taiinfra-as-s' + i + '" class="taiinfra-seg ' + ['gray', 'blue', 'purple', 'amber'][i] + '" style="width:' + c[1] * AS_SPX + 'px">' + c[1] + ' s</i>'; }).join(''), { w: 720, cls: 'taiinfra-as-cold hidden' }) +
      I('taiinfra-as-cc', 40, 280, 'node start · container image · load weights · warm-up', { w: 720, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-as-n', 20, 310, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-as-moral', 396, 'Scale on the queue, keep a floor, and start GPUs before you need them'),
    steps: [
      { line: [0, 1], say: 'An AI feature’s traffic over one day in Japan: quiet at night, busy from morning to evening, highest at <b>18:00</b>.', run: function (a) { asDraw(a, 0); }, wait: 3200 },
      { line: [2, 6, 7], say: 'Sizing a fixed fleet for the peak means <b>4 replicas all day</b>: 96 GPU-hours, mostly waiting at night.', run: function (a) { asDraw(a, 1); }, wait: 3400 },
      { line: [2, 8], say: 'One replica handles 5 requests/s within the latency target. Each block needs traffic ÷ 5, rounded up.', run: function (a) { asDraw(a, 2); }, wait: 3400 },
      { line: [3, 8, 9, 10], say: 'Keep at least <b>2 replicas</b> so one failure is survivable. The day now costs 63 GPU-hours: <b>34% less</b>.', run: function (a) { asDraw(a, 3); }, wait: 3600 },
      { line: [12], say: 'Choose the right signal. GPU servers are limited by the <b>queue</b>, requests in flight and KV cache memory, not by CPU use.', run: function (a) { asDraw(a, 4); }, wait: 3600 },
      { line: [13, 14], say: 'A new GPU replica takes time: start the node, pull the image, load the weights, warm up. Here almost <b>4 minutes</b>.', run: function (a) { asDraw(a, 5); }, wait: 3600 },
      { line: [15, 16], say: 'If traffic jumps at 12:00, requests pile up for those 4 minutes: about <b>1,400</b> users wait, and the p95 explodes.', run: function (a) { asDraw(a, 6); }, wait: 3800 },
      { line: [13], say: 'So scale up <b>before</b> known peaks, keep a warm spare, and cache weights on local disk to shorten the start.', run: function (a) { asDraw(a, 7); }, wait: 3600 },
      { line: [8, 12, 14], say: 'Good GPU autoscaling = <b>queue signals</b> + a safe <b>floor</b> + an honest <b>start-up time</b>.', run: function (a) { asDraw(a, 8); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'parallelism': {
      facts: [['Data parallel', 'A full copy of the model on each GPU or group; adds capacity, needs the model to fit.'],
        ['Tensor parallel', 'Each layer’s matrices are split over GPUs; partial results are combined after every layer.'],
        ['Pipeline parallel', 'Each GPU runs a block of consecutive layers and passes activations to the next.'],
        ['Pipeline bubble', 'Idle time while a pipeline fills and empties: (stages − 1) ÷ (micro-batches + stages − 1).']],
      pitfalls: ['Running tensor parallel across servers with slow links, so GPUs spend their time waiting for each other.',
        'Using more tensor-parallel GPUs than needed: each one adds communication for every layer.',
        'Forgetting the bubble: a 4-stage pipeline fed with few micro-batches leaves GPUs idle much of the time.'],
      uses: ['Serving a model too big for one GPU on a single 4- or 8-GPU server with tensor parallel.',
        'Training very large models by combining data, tensor and pipeline parallel.'],
      interview: [{ q: 'When would you choose pipeline parallel over tensor parallel?', a: 'When the GPUs are in different servers with slower links. Pipeline stages only exchange activations at block boundaries, while tensor parallel needs an all-reduce after every layer.' }]
    },
    'cost-per-token': {
      facts: [['Cost per 1M tokens', 'Hourly GPU price ÷ tokens per hour × 1,000,000.'],
        ['Throughput', 'Tokens per second for the whole GPU; rises with batch size.'],
        ['TPOT', 'Time per output token seen by each user; also rises with batch size.'],
        ['Utilisation', 'Share of paid hours in which the GPU does useful work.']],
      pitfalls: ['Quoting the cost at the largest batch that breaks the latency target.',
        'Using peak-hour throughput for the whole month and ignoring idle night hours.',
        'Comparing self-hosted cost per token with an API price without adding people and operations time.'],
      uses: ['Pricing an AI feature per user or per request.',
        'Deciding whether a cheaper GPU, a smaller model or better batching gives the biggest saving.'],
      interview: [{ q: 'Our GPUs are cheap per hour, but cost per token is high. Where do you look?', a: 'Throughput per GPU (batching, engine, quantization), the batch size allowed by the latency target, and utilisation: how many paid hours the GPUs sit idle. Usually utilisation is the biggest gap.' }]
    },
    'autoscaling': {
      facts: [['Replica', 'One running copy of the model server; the unit you add or remove.'],
        ['Minimum replicas', 'A floor so one failure or a sudden spike does not take the service down.'],
        ['Cold start', 'Time for a new replica to become ready: node, image, weights and warm-up.'],
        ['Scheduled scaling', 'Adding capacity at known times, such as before the morning peak.']],
      pitfalls: ['Scaling on CPU use, which stays low on GPU servers even when users are queuing.',
        'Scaling to zero for a user-facing feature and making the first user wait minutes.',
        'Scaling down too fast after a peak and paying the cold start again minutes later.'],
      uses: ['Cutting the night-time GPU bill of an internal assistant used in office hours.',
        'Preparing for a known event, such as a campaign launch, with a scheduled scale-up.'],
      interview: [{ q: 'Which metric would you autoscale an LLM service on?', a: 'Queue depth or requests in flight per replica, often with KV cache use. They show waiting users directly. Add a minimum replica count and scale down slowly.' }]
    }
  });
})();
