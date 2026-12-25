/* AI Infrastructure track: Intermediate lessons (level 'mid').
 * Continuous batching, quantization, latency percentiles and SLOs.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the whole picture of step k, so jumping lands on the
 * same picture as playback. Numbers come from fixed data; a check throws if they drift.
 * Every class and id starts with taiinfra- (shared pieces in core.css, this level in intermediate.css).
 * People, companies and figures are fictional examples; hardware numbers and prices are example values. */
(function () {
  'use strict';
  var I = LL.item;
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

  /* ======================= 1. Continuous batching ======================= */
  var CB_LEN = [8, 2, 5, 3, 6, 2], CB_SLOTS = 4, CB_COLS = 14;
  var cbEmpty = function () { return range(CB_SLOTS).map(function () { return []; }); };
  var cbStatic = function () {
    var grid = cbEmpty(), t0 = 0, done = {};
    for (var b = 0; b < CB_LEN.length; b += CB_SLOTS) {
      var batch = CB_LEN.slice(b, b + CB_SLOTS), span = Math.max.apply(null, batch);
      for (var s = 0; s < CB_SLOTS; s++) {
        for (var t = 0; t < span; t++) grid[s][t0 + t] = s < batch.length && t < batch[s] ? b + s : -2;
        if (s < batch.length) done[b + s] = t0 + span;   /* a static batch returns together */
      }
      t0 += span;
    }
    return { grid: grid, steps: t0, done: done };
  };
  var cbCont = function () {
    var grid = cbEmpty(), q = range(CB_LEN.length), cur = [], left = [], t = 0, done = {}, s;
    for (s = 0; s < CB_SLOTS; s++) { cur[s] = -1; left[s] = 0; }
    var busy = function () { return cur.some(function (r) { return r >= 0; }); };
    while (q.length || busy()) {
      for (s = 0; s < CB_SLOTS; s++) if (cur[s] < 0 && q.length) { cur[s] = q.shift(); left[s] = CB_LEN[cur[s]]; }
      for (s = 0; s < CB_SLOTS; s++) {
        grid[s][t] = cur[s] >= 0 ? cur[s] : -2;
        if (cur[s] >= 0 && --left[s] === 0) { done[cur[s]] = t + 1; cur[s] = -1; }
      }
      t++;
    }
    return { grid: grid, steps: t, done: done };
  };
  var CB_A = cbStatic(), CB_B = cbCont();
  var CB_TOK = CB_LEN.reduce(function (s, x) { return s + x; }, 0);
  var CB_UA = (100 * CB_TOK / (CB_A.steps * CB_SLOTS)).toFixed(1), CB_UB = (100 * CB_TOK / (CB_B.steps * CB_SLOTS)).toFixed(1);
  var CB_IDLE1 = 8 * CB_SLOTS - (8 + 2 + 5 + 3);
  if (CB_TOK !== 26 || CB_A.steps !== 14 || CB_B.steps !== 8 || CB_UA !== '46.4' || CB_UB !== '81.3' || CB_IDLE1 !== 14 ||
    CB_A.done[4] !== 14 || CB_B.done[4] !== 8 || CB_A.done[5] !== 14 || CB_B.done[5] !== 5 || CB_A.done[1] !== 8 || CB_B.done[1] !== 2 ||
    (CB_TOK / CB_B.steps).toFixed(2) !== '3.25' || (CB_TOK / CB_A.steps).toFixed(2) !== '1.86') throw new Error('continuous-batching: data drifted');
  var CB_Q = 'q0 q1 q2 q3 q4 q5 idle warn';
  var cbCell = function (g, s, t) { return 'taiinfra-cb-' + g + s + '-' + t; };
  var cbGrid = function (g) {
    return range(CB_SLOTS).map(function (s) {
      return '<div class="taiinfra-cb-row"><span class="taiinfra-cb-sl">S' + (s + 1) + '</span>' +
        range(CB_COLS).map(function (t) { return '<i id="' + cbCell(g, s, t) + '" class="taiinfra-cbx"></i>'; }).join('') + '</div>';
    }).join('');
  };
  var cbPaint = function (a, g, plan, lim, warn) {
    for (var s = 0; s < CB_SLOTS; s++) for (var t = 0; t < CB_COLS; t++) {
      var id = cbCell(g, s, t), v = t < lim ? plan.grid[s][t] : undefined;
      a.rm(id, CB_Q);
      if (v >= 0) a.add(id, 'q' + v);
      else if (v === -2) a.add(id, warn ? 'idle warn' : 'idle');
    }
  };
  var CB_ITEMS = ['taiinfra-cb-ql', 'taiinfra-cb-q', 'taiinfra-cb-al', 'taiinfra-cb-a', 'taiinfra-cb-bl', 'taiinfra-cb-b',
    'taiinfra-cb-ka0', 'taiinfra-cb-ka1', 'taiinfra-cb-kb0', 'taiinfra-cb-kb1', 'taiinfra-cb-late', 'taiinfra-cb-n', 'taiinfra-cb-moral'];
  var cbDraw = function (a, k) {
    var on = ['taiinfra-cb-ql', 'taiinfra-cb-q', 'taiinfra-cb-n'];
    if (k >= 1) on.push('taiinfra-cb-al', 'taiinfra-cb-a');
    if (k >= 3) on.push('taiinfra-cb-ka0', 'taiinfra-cb-ka1');
    if (k >= 4) on.push('taiinfra-cb-bl', 'taiinfra-cb-b');
    if (k >= 5) on.push('taiinfra-cb-kb0', 'taiinfra-cb-kb1');
    if (k >= 7) on.push('taiinfra-cb-late');
    if (k >= 8) on.push('taiinfra-cb-moral');
    only(a, CB_ITEMS, on);
    cbPaint(a, 'a', CB_A, k < 1 ? 0 : k < 3 ? 8 : CB_COLS, k === 2);
    cbPaint(a, 'b', CB_B, k < 4 ? 0 : k === 4 ? 4 : CB_COLS, false);
    a.rm('taiinfra-cb-ka1 taiinfra-cb-kb1 taiinfra-cb-late', 'glow');
    if (k === 3) a.add('taiinfra-cb-ka1', 'glow');
    if (k === 5) a.add('taiinfra-cb-kb1', 'glow');
    if (k === 7) a.add('taiinfra-cb-late', 'glow');
    var notes = [
      F('The GPU has room for <b>{0} sequences</b> at once (slots). Six requests wait, each needing a different number of output tokens.', CB_SLOTS),
      F('<b>Static batching</b>: take 4 requests and run them together until the <b>longest</b> ({0} tokens) is done.', 8),
      F('R2 finishes after 2 steps, R4 after 3, but their slots stay <b>empty</b> until the batch ends: {0} idle slot-steps out of {1}.', CB_IDLE1, 8 * CB_SLOTS),
      F('Then R5 and R6 run as a second batch. Total: <b>{0} steps</b>, and the slots were busy only <b>{1}%</b> of the time.', CB_A.steps, CB_UA),
      F('<b>Continuous batching</b>: the scheduler looks at the batch after <b>every step</b>. When a sequence ends, a waiting request takes its slot at once.'),
      F('R5 joins at step 3 and R6 at step 4. Everything is done in <b>{0} steps</b>, with the slots busy <b>{1}%</b> of the time.', CB_B.steps, CB_UB),
      F('Same GPU, same {0} tokens: {1} tokens per step instead of {2}, <b>{3}×</b> the throughput.', CB_TOK, (CB_TOK / CB_B.steps).toFixed(2), (CB_TOK / CB_A.steps).toFixed(2), (CB_A.steps / CB_B.steps).toFixed(2)),
      F('Latency improves too: no one waits for a stranger’s long answer. R6 is done after <b>{0}</b> steps instead of {1}.', CB_B.done[5], CB_A.done[5]),
      F('Modern serving engines batch this way by default; it is one of the biggest wins in LLM serving.')
    ];
    note(a, 'taiinfra-cb-n', k >= 5 ? 'green' : k >= 2 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'continuous-batching', title: 'Static vs Continuous Batching', pillar: 'Serving', file: 'batching.py',
    tag: 'Answers have different lengths. <b>Static batching</b> waits for the longest one; <b>continuous batching</b> refills a slot the moment a sequence ends, so the GPU stays busy and short answers return early.',
    code: [
      '# 4 slots on the GPU · 6 requests (output tokens)',
      'LENS = [8, 2, 5, 3, 6, 2]',
      'SLOTS = 4',
      '',
      '# static: a batch runs until its longest member is done',
      'static = 0',
      'for i in range(0, len(LENS), SLOTS):',
      '    static += max(LENS[i:i + SLOTS])',
      'print(static, "steps")                 # 14',
      '',
      '# continuous: refill a slot as soon as it frees up',
      'def continuous(lens, slots):',
      '    queue, left, steps = list(lens), [0] * slots, 0',
      '    while queue or any(left):',
      '        for s in range(slots):',
      '            if left[s] == 0 and queue:',
      '                left[s] = queue.pop(0)',
      '        left = [max(0, x - 1) for x in left]',
      '        steps += 1',
      '    return steps',
      'print(continuous(LENS, SLOTS), "steps")  # 8',
      '',
      'tokens = sum(LENS)                      # 26',
      'print(tokens / (14 * 4), tokens / (8 * 4))  # 0.464 0.8125'
    ].join('\n'),
    html:
      I('taiinfra-cb-ql', 20, 10, 'Waiting requests · output tokens each', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-q', 20, 30, CB_LEN.map(function (n, i) { return '<span class="taiinfra-tok taiinfra-cbx-t q' + i + '">R' + (i + 1) + ' · ' + n + '</span>'; }).join(''), { w: 460, cls: 'hidden' }) +
      I('taiinfra-cb-al', 20, 74, 'Static batching', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-a', 20, 92, cbGrid('a'), { w: 452, cls: 'hidden' }) +
      I('taiinfra-cb-bl', 20, 188, 'Continuous batching', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-b', 20, 206, cbGrid('b'), { w: 452, cls: 'hidden' }) +
      I('taiinfra-cb-ka0', 495, 80, '<i>Static: steps</i><b>14</b>', { w: 140, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-cb-ka1', 645, 80, '<i>Slots busy</i><b>46.4%</b>', { w: 135, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-cb-kb0', 495, 212, '<i>Continuous: steps</i><b>8</b>', { w: 140, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cb-kb1', 645, 212, '<i>Slots busy</i><b>81.3%</b>', { w: 135, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cb-late', 495, 146, '<div class="taiinfra-cap"><b>R6 done</b>: step 14 → <b>5</b></div><div class="taiinfra-cap"><b>R2 done</b>: step 8 → <b>2</b></div>',
        { w: 285, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-cb-n', 20, 306, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-cb-moral', 396, 'Refill free slots every step: more throughput and shorter waits'),
    steps: [
      { line: [0, 1, 2], say: 'One GPU can work on <b>4 sequences</b> at a time. Six requests are waiting, and their answers have very different lengths.', run: function (a) { cbDraw(a, 0); }, wait: 3200 },
      { line: [4, 5, 6, 7], say: '<b>Static batching</b> groups 4 requests and runs the group until its <b>longest</b> answer is finished.', run: function (a) { cbDraw(a, 1); }, wait: 3200 },
      { line: [7], say: 'Short answers finish early, but their slots sit <b>idle</b> until the whole group is done. The GPU does useless waiting.', run: function (a) { cbDraw(a, 2); }, wait: 3400 },
      { line: [8], say: 'The last two requests run as a second group. <b>14 steps</b> in total, and the slots were busy less than half the time.', run: function (a) { cbDraw(a, 3); }, wait: 3400 },
      { line: [10, 11, 14, 15, 16], say: '<b>Continuous batching</b> checks after every step. As soon as a slot frees up, the next waiting request takes it.', run: function (a) { cbDraw(a, 4); }, wait: 3600 },
      { line: [17, 18, 20], say: 'All six requests now finish in <b>8 steps</b>, with the slots busy 81% of the time.', run: function (a) { cbDraw(a, 5); }, wait: 3200 },
      { line: [22, 23], say: 'The same 26 tokens in fewer steps: about <b>1.75×</b> the throughput from the same GPU.', run: function (a) { cbDraw(a, 6); }, wait: 3200 },
      { line: [15, 16], say: 'Users win too. A short request no longer waits behind someone else’s long answer: R6 is done after <b>5 steps</b>, not 14.', run: function (a) { cbDraw(a, 7); }, wait: 3600 },
      { line: [11], say: 'When you pick a serving engine, check that it does <b>continuous batching</b>. It is one of the cheapest big wins in serving.', run: function (a) { cbDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Quantization ======================= */
  var QZ_P = 70e9, QZ_GPU = 80, QZ_USE = 0.7, QZ_PRICE = 3, QZ_H = 730;      /* fictional "Orca-70B"; 70% of memory for weights */
  var QZ_FMT = [['fp16', 2, 86.0], ['int8', 1, 85.8], ['int4', 0.5, 84.1]];  /* name, bytes per weight, score on the team's own eval set */
  var QZ_GB = QZ_FMT.map(function (f) { return QZ_P * f[1] / 1e9; });
  var QZ_BUDGET = QZ_GPU * QZ_USE;
  var QZ_GPUS = QZ_GB.map(function (g) { return Math.ceil(g / QZ_BUDGET); });
  var QZ_COST = QZ_GPUS.map(function (n) { return n * QZ_PRICE * QZ_H; });
  var QZ_W = [0.82, -0.41, 0.13, -0.97];
  var QZ_SCALE = Math.max.apply(null, QZ_W.map(Math.abs)) / 7;               /* int4: levels -7 … 7 */
  var QZ_Q = QZ_W.map(function (w) { return Math.round(w / QZ_SCALE); });
  var QZ_R = QZ_Q.map(function (q) { return q * QZ_SCALE; });
  var QZ_ERR = Math.max.apply(null, QZ_W.map(function (w, i) { return Math.abs(w - QZ_R[i]); }));
  if (QZ_GB.join() !== '140,70,35' || QZ_BUDGET !== 56 || QZ_GPUS.join() !== '3,2,1' || QZ_COST.join() !== '6570,4380,2190' ||
    QZ_Q.join() !== '6,-3,1,-7' || QZ_R.map(function (r) { return r.toFixed(2); }).join() !== '0.83,-0.42,0.14,-0.97' || !(QZ_ERR < 0.02) ||
    QZ_SCALE.toFixed(3) !== '0.139' || QZ_GB[0] / QZ_GB[2] !== 4) throw new Error('quantization: data drifted');
  var QZ_TONE = ['purple', 'blue', 'green'];
  var QZ_ITEMS = ['taiinfra-qz-cl', 'taiinfra-qz-c0', 'taiinfra-qz-c1', 'taiinfra-qz-c2', 'taiinfra-qz-x0', 'taiinfra-qz-x1', 'taiinfra-qz-x2',
    'taiinfra-qz-wl', 'taiinfra-qz-wh', 'taiinfra-qz-sc', 'taiinfra-qz-tl', 'taiinfra-qz-th', 'taiinfra-qz-n', 'taiinfra-qz-moral']
    .concat(ids('taiinfra-qz-w', 4), ids('taiinfra-qz-t', 3));
  var qzDraw = function (a, k) {
    var on = ['taiinfra-qz-cl', 'taiinfra-qz-c0', 'taiinfra-qz-x0', 'taiinfra-qz-n'];
    if (k >= 1) on.push('taiinfra-qz-c1', 'taiinfra-qz-c2', 'taiinfra-qz-x1', 'taiinfra-qz-x2');
    if (k >= 2) on.push('taiinfra-qz-wl', 'taiinfra-qz-wh', 'taiinfra-qz-sc');
    if (k >= 2) QZ_W.forEach(function (w, i) { on.push('taiinfra-qz-w' + i); });
    if (k >= 4) on.push('taiinfra-qz-tl', 'taiinfra-qz-th', 'taiinfra-qz-t0', 'taiinfra-qz-t1', 'taiinfra-qz-t2');
    if (k >= 8) on.push('taiinfra-qz-moral');
    only(a, QZ_ITEMS, on);
    QZ_GB.forEach(function (g, i) { a.css('taiinfra-qz-c' + i + 'f', 'height', (k >= (i ? 1 : 0) ? g : 0) + 'px'); });
    QZ_W.forEach(function (w, i) {
      a.text('taiinfra-qz-w' + i + 'q', k >= 3 ? String(QZ_Q[i]) : '');
      a.text('taiinfra-qz-w' + i + 'r', k >= 3 ? QZ_R[i].toFixed(2) : '');
    });
    QZ_FMT.forEach(function (f, i) {
      a.text('taiinfra-qz-t' + i + 'g', k >= 4 ? String(QZ_GPUS[i]) : '');
      a.text('taiinfra-qz-t' + i + 'c', k >= 5 ? '$' + comma(QZ_COST[i]) : '');
      a.text('taiinfra-qz-t' + i + 's', k >= 7 ? f[2].toFixed(1) : '');
    });
    tone(a, ids('taiinfra-qz-t', 3), k === 7 ? 'amber' : 'gray');
    var notes = [
      F('Our example model has {0} billion weights. Stored in fp16 (2 bytes each) that is <b>{1} GB</b>.', QZ_P / 1e9, QZ_GB[0]),
      F('<b>Quantization</b> stores each weight in fewer bits: int8 uses 1 byte ({0} GB), int4 half a byte (<b>{1} GB</b>).', QZ_GB[1], QZ_GB[2]),
      F('How: take a small group of weights and pick a <b>scale</b> so the largest one maps to the top level. For int4: {0} ÷ 7 = {1}.', 0.97, QZ_SCALE.toFixed(3)),
      F('Each weight becomes a whole number from −7 to 7. Multiplied back by the scale it is close, not exact: the largest error here is {0}.', QZ_ERR.toFixed(3)),
      F('Weights may use about {0}% of an {1} GB GPU, leaving the rest for the KV cache: {2} GB each. That means <b>{3}, {4} or {5}</b> GPUs.', QZ_USE * 100, QZ_GPU, QZ_BUDGET, QZ_GPUS[0], QZ_GPUS[1], QZ_GPUS[2]),
      F('At ${0} per GPU-hour, all month: <b>${1}</b> for fp16 vs <b>${2}</b> for int4.', QZ_PRICE, comma(QZ_COST[0]), comma(QZ_COST[2])),
      F('Decode reads every weight for each token, so int4 moves <b>{0}× less data</b> per token. On memory-bound decode that also means faster tokens.', QZ_GB[0] / QZ_GB[2]),
      F('Quality can drop a little. On the team’s own test set: {0} → {1} → {2}. Measure it on <b>your</b> tasks before you switch.', QZ_FMT[0][2].toFixed(1), QZ_FMT[1][2].toFixed(1), QZ_FMT[2][2].toFixed(1)),
      F('Fewer bits: smaller, cheaper and often faster, for a small, measured loss of quality.')
    ];
    note(a, 'taiinfra-qz-n', k >= 7 ? 'amber' : k >= 4 ? 'green' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'quantization', title: 'Quantization: Fewer Bits per Weight', pillar: 'Efficiency', file: 'quantize.py',
    tag: '<b>Quantization</b> stores weights in 8 or 4 bits instead of 16. The model needs fewer GPUs and reads less memory per token; the price is a small loss of accuracy that you must <b>measure</b>.',
    code: [
      '# Quantization · fictional "Orca-70B" · example prices',
      'P = 70e9',
      'for fmt, b in [("fp16", 2), ("int8", 1), ("int4", 0.5)]:',
      '    print(fmt, P * b / 1e9, "GB")   # 140.0 70.0 35.0',
      '',
      '# int4: scale a group so the largest weight hits level 7',
      'w = [0.82, -0.41, 0.13, -0.97]',
      'scale = max(abs(x) for x in w) / 7      # 0.139',
      'q = [round(x / scale) for x in w]       # [6, -3, 1, -7]',
      'back = [v * scale for v in q]           # [0.83, -0.42, 0.14, -0.97]',
      '',
      'import math',
      'BUDGET = 80 * 0.7                       # GB of weights per GPU',
      'for gb in (140, 70, 35):',
      '    gpus = math.ceil(gb / BUDGET)       # 3, 2, 1',
      '    print(gpus, gpus * 3.00 * 730)      # $ per month',
      '',
      'SCORES = {"fp16": 86.0, "int8": 85.8, "int4": 84.1}  # own eval set'
    ].join('\n'),
    html:
      I('taiinfra-qz-cl', 20, 12, 'Weights in GB', { cls: 'taiinfra-lbl hidden' }) +
      QZ_FMT.map(function (f, i) {
        return I('taiinfra-qz-c' + i, 24 + i * 70, 36, '<i id="taiinfra-qz-c' + i + 'f" class="' + QZ_TONE[i] + '"></i>', { w: 52, h: 150, cls: 'taiinfra-col hidden' }) +
          I('taiinfra-qz-x' + i, 14 + i * 70, 192, '<b>' + f[0] + '</b><br>' + QZ_GB[i] + ' GB', { w: 72, cls: 'taiinfra-cap taiinfra-qz-xl hidden' });
      }).join('') +
      I('taiinfra-qz-wl', 250, 12, 'int4 · one group of weights', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-qz-wh', 250, 32, '<span style="width:70px">weight</span><span style="width:60px" class="r">level</span><span style="width:70px" class="r">restored</span>', { w: 220, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      QZ_W.map(function (w, i) {
        return I('taiinfra-qz-w' + i, 250, 56 + i * 30, '<span style="width:70px">' + w.toFixed(2) + '</span><span id="taiinfra-qz-w' + i + 'q" style="width:60px" class="r b"></span>' +
          '<span id="taiinfra-qz-w' + i + 'r" style="width:70px" class="r"></span>', { w: 220, h: 26, cls: 'taiinfra-tbl blue hidden' });
      }).join('') +
      I('taiinfra-qz-sc', 250, 178, 'scale = 0.97 ÷ 7 = <b>0.139</b>', { w: 220, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-qz-tl', 500, 12, 'Serving Orca-70B', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-qz-th', 500, 32, '<span style="width:44px">fmt</span><span style="width:44px" class="r">GPUs</span><span style="width:84px" class="r">$ / month</span><span style="width:60px" class="r">score</span>', { w: 280, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      QZ_FMT.map(function (f, i) {
        return I('taiinfra-qz-t' + i, 500, 56 + i * 34, '<span style="width:44px" class="b">' + f[0] + '</span><span id="taiinfra-qz-t' + i + 'g" style="width:44px" class="r b"></span>' +
          '<span id="taiinfra-qz-t' + i + 'c" style="width:84px" class="r"></span><span id="taiinfra-qz-t' + i + 's" style="width:60px" class="r"></span>', { w: 280, h: 30, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-qz-n', 20, 252, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-qz-moral', 380, 'Quantize to save memory and money, but measure the quality on your own tasks'),
    steps: [
      { line: [0, 1], say: 'A 70-billion-parameter model in 16-bit numbers needs <b>140 GB</b> just for its weights: more than one 80 GB GPU.', run: function (a) { qzDraw(a, 0); }, wait: 3200 },
      { line: [2, 3], say: '<b>Quantization</b> stores each weight in fewer bits. In 8 bits the model is 70 GB; in 4 bits only <b>35 GB</b>.', run: function (a) { qzDraw(a, 1); }, wait: 3200 },
      { line: [5, 6, 7], say: 'The trick is a <b>scale</b> per small group of weights. The largest weight in the group maps to the top int4 level, 7.', run: function (a) { qzDraw(a, 2); }, wait: 3400 },
      { line: [8, 9], say: 'Each weight is rounded to a whole level. Multiplying back gives values that are <b>close but not exact</b>: that rounding is the quality cost.', run: function (a) { qzDraw(a, 3); }, wait: 3600 },
      { line: [11, 12, 13, 14], say: 'Leave about 30% of each GPU for the KV cache. Then fp16 needs <b>3 GPUs</b>, int8 needs 2, and int4 fits on <b>one</b>.', run: function (a) { qzDraw(a, 4); }, wait: 3600 },
      { line: [15], say: 'Fewer GPUs is a smaller bill: about <b>$6,570</b> a month for fp16 against <b>$2,190</b> for int4, at our example price.', run: function (a) { qzDraw(a, 5); }, wait: 3400 },
      { line: [3], say: 'Decode is memory-bound, and int4 reads <b>4× less data</b> per token, so tokens often come faster as well.', run: function (a) { qzDraw(a, 6); }, wait: 3400 },
      { line: [17], say: 'Quality may fall slightly. Run <b>your own test set</b>: 86.0 → 85.8 → 84.1 here. Decide if that drop is acceptable for the task.', run: function (a) { qzDraw(a, 7); }, wait: 3800 },
      { line: [7, 14], say: 'Quantization is usually the <b>first lever</b> for cheaper serving. Keep the evaluation next to it.', run: function (a) { qzDraw(a, 8); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Latency percentiles and SLOs ======================= */
  var SL_ARR = [240, 190, 2400, 270, 220, 300, 180, 350, 900, 260, 200, 420, 230, 280, 600, 210, 320, 250, 480, 380];  /* TTFT ms, in arrival order */
  var SL_FIXED = SL_ARR.map(function (v) { return v === 2400 ? 700 : v === 900 ? 520 : v; });   /* after splitting off long prompts */
  var SL_SLO = 800, SL_TARGET = 95;
  var slSort = function (v) { return v.slice().sort(function (x, y) { return x - y; }); };
  var slP = function (v, p) { var s = slSort(v); return s[Math.ceil(p / 100 * s.length) - 1]; };       /* nearest-rank percentile */
  var slMean = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
  var slOk = function (v) { return 100 * v.filter(function (x) { return x <= SL_SLO; }).length / v.length; };
  var SL_LOAD = [[50, 400], [70, 520], [90, 1500]];                                             /* % busy, measured p95 ms (example) */
  if (SL_ARR.length !== 20 || slMean(SL_ARR) !== 434 || slP(SL_ARR, 50) !== 270 || slP(SL_ARR, 95) !== 900 || slOk(SL_ARR) !== 90 ||
    slMean(SL_FIXED) !== 330 || slP(SL_FIXED, 95) !== 600 || slOk(SL_FIXED) !== 100 || slP(SL_FIXED, 50) !== 270) throw new Error('latency-slo: data drifted');
  var SL_PX = 0.07;   /* px per ms */
  var slBars = ids('taiinfra-sl-b', SL_ARR.length);
  var SL_ITEMS = ['taiinfra-sl-bars', 'taiinfra-sl-ax', 'taiinfra-sl-line', 'taiinfra-sl-ll', 'taiinfra-sl-k0', 'taiinfra-sl-k1', 'taiinfra-sl-k2', 'taiinfra-sl-k3',
    'taiinfra-sl-lt', 'taiinfra-sl-n', 'taiinfra-sl-moral'].concat(ids('taiinfra-sl-l', SL_LOAD.length));
  var slDraw = function (a, k) {
    var on = ['taiinfra-sl-bars', 'taiinfra-sl-ax', 'taiinfra-sl-n'];
    if (k >= 1) on.push('taiinfra-sl-k0');
    if (k >= 2) on.push('taiinfra-sl-k1');
    if (k >= 3) on.push('taiinfra-sl-k2');
    if (k >= 4) on.push('taiinfra-sl-line', 'taiinfra-sl-ll', 'taiinfra-sl-k3');
    if (k >= 7) on = on.concat(['taiinfra-sl-lt'], ids('taiinfra-sl-l', SL_LOAD.length));
    if (k >= 8) on.push('taiinfra-sl-moral');
    only(a, SL_ITEMS, on);
    var data = k >= 6 ? SL_FIXED : SL_ARR, shown = k >= 2 ? slSort(data) : data;
    var p50 = slP(data, 50), p95 = slP(data, 95);
    slBars.forEach(function (id, i) {
      var v = shown[i];
      a.css(id, 'height', Math.round(v * SL_PX) + 'px');
      var t = 'blue';
      if (k >= 4 && v > SL_SLO) t = 'red';
      else if (k >= 3 && i === 18) t = 'amber';
      else if (k >= 2 && i === 9) t = 'green';
      tone(a, id, t);
    });
    a.text('taiinfra-sl-ax', k >= 2 ? F('20 requests, sorted from fastest to slowest') : F('20 requests in the order they arrived'));
    a.text('taiinfra-sl-k0v', comma(slMean(data)) + ' ms');
    a.text('taiinfra-sl-k1v', comma(p50) + ' ms');
    a.text('taiinfra-sl-k2v', comma(p95) + ' ms');
    a.text('taiinfra-sl-k3v', slOk(data) + '%');
    tone(a, 'taiinfra-sl-k2 taiinfra-sl-k3', k >= 6 ? 'green' : k >= 4 ? 'red' : 'amber');
    SL_LOAD.forEach(function (r, i) { a.css('taiinfra-sl-l' + i + 'f', 'width', k >= 7 ? pct(r[1] / SL_LOAD[2][1]) : '0%'); });
    var notes = [
      F('Time to first token for 20 requests in one minute of traffic. Most are quick; a few are not.'),
      F('The <b>mean</b> is {0} ms. It looks fine, but it mixes 18 quick requests with 2 slow ones and describes nobody.', comma(slMean(SL_ARR))),
      F('Sort them. The <b>p50</b> (median) is the 10th value: <b>{0} ms</b>. Half of the users waited less than this.', slP(SL_ARR, 50)),
      F('The <b>p95</b> is the 19th of 20: <b>{0} ms</b>. One user in 20 waits this long or longer, and they are the ones who complain.', slP(SL_ARR, 95)),
      F('The <b>SLO</b> says: {0}% of requests get their first token within {1} ms. Only <b>{2}%</b> did, so the objective is missed.', SL_TARGET, SL_SLO, slOk(SL_ARR)),
      F('The <b>error budget</b> is the 5% that may be slow: 1 request in 20. This minute used 2. Too many minutes like this and new launches pause until it is fixed.'),
      F('Both slow requests had huge prompts. With long prompts sent to their own queue, the p95 falls to <b>{0} ms</b> and {1}% meet the SLO.', slP(SL_FIXED, 95), slOk(SL_FIXED)),
      F('Load matters most. At {0}% busy the p95 is {1} ms; at {2}% it jumps to <b>{3} ms</b> because requests start to queue.', SL_LOAD[0][0], SL_LOAD[0][1], SL_LOAD[2][0], comma(SL_LOAD[2][1])),
      F('Track percentiles against an SLO, and keep enough spare capacity that the tail stays short.')
    ];
    note(a, 'taiinfra-sl-n', k >= 6 ? 'green' : k >= 4 ? 'red' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'latency-slo', title: 'Latency Percentiles and SLOs', pillar: 'Reliability', file: 'slo.py',
    tag: 'An average hides the slow requests. Serving teams watch <b>percentiles</b> (p50, p95, p99) and promise a <b>service-level objective</b>, such as “95% of first tokens within 800 ms”.',
    code: [
      '# TTFT of 20 requests (ms) · one minute of traffic',
      'ttft = [240, 190, 2400, 270, 220, 300, 180, 350, 900, 260,',
      '        200, 420, 230, 280, 600, 210, 320, 250, 480, 380]',
      'print(sum(ttft) / len(ttft))          # mean 434.0',
      '',
      'import math',
      'def pctl(xs, p):                      # nearest rank',
      '    s = sorted(xs)',
      '    return s[math.ceil(p / 100 * len(s)) - 1]',
      'print(pctl(ttft, 50), pctl(ttft, 95))  # 270 900',
      '',
      'SLO_MS, TARGET = 800, 95              # 95% within 800 ms',
      'ok = sum(t <= SLO_MS for t in ttft) / len(ttft) * 100',
      'print(ok, ok >= TARGET)               # 90.0 False',
      '',
      '# long prompts get their own queue',
      'fixed = [700 if t == 2400 else 520 if t == 900 else t for t in ttft]',
      'print(pctl(fixed, 95))                # 600',
      '',
      'P95_BY_LOAD = {50: 400, 70: 520, 90: 1500}   # % busy -> ms'
    ].join('\n'),
    html:
      I('taiinfra-sl-bars', 34, 24, slBars.map(function (id) { return '<i id="' + id + '" class="blue"></i>'; }).join(''), { w: 486, h: 176, cls: 'taiinfra-sl-bars hidden' }) +
      I('taiinfra-sl-line', 30, 200 - Math.round(SL_SLO * SL_PX), '', { w: 494, h: 2, cls: 'taiinfra-sl-line hidden' }) +
      I('taiinfra-sl-ll', 36, 200 - Math.round(SL_SLO * SL_PX) - 20, 'SLO · 800 ms', { cls: 'taiinfra-lbl taiinfra-sl-red hidden' }) +
      I('taiinfra-sl-ax', 34, 206, '', { w: 486, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-sl-k0', 550, 20, '<i>Mean</i><b id="taiinfra-sl-k0v"></b>', { w: 110, cls: 'taiinfra-kpi sm gray hidden' }) +
      I('taiinfra-sl-k1', 670, 20, '<i>p50</i><b id="taiinfra-sl-k1v"></b>', { w: 110, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-sl-k2', 550, 82, '<i>p95</i><b id="taiinfra-sl-k2v"></b>', { w: 110, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-sl-k3', 670, 82, '<i>Within SLO</i><b id="taiinfra-sl-k3v"></b>', { w: 110, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-sl-lt', 550, 150, 'p95 by GPU load', { cls: 'taiinfra-lbl hidden' }) +
      SL_LOAD.map(function (r, i) {
        return I('taiinfra-sl-l' + i, 550, 170 + i * 22, '<span class="taiinfra-hn" style="width:72px">' + r[0] + '% busy</span><span class="taiinfra-track ' + (i === 2 ? 'red' : 'blue') + '"><i id="taiinfra-sl-l' + i + 'f"></i></span>' +
          '<span class="taiinfra-hv" style="width:62px">' + comma(r[1]) + ' ms</span>', { w: 230, cls: 'taiinfra-hrow hidden' });
      }).join('') +
      I('taiinfra-sl-n', 20, 290, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-sl-moral', 392, 'Promise percentiles, not averages, and leave headroom for the tail'),
    steps: [
      { line: [0, 1, 2], say: 'Here is the <b>time to first token</b> of 20 requests from one minute. Most bars are short; two stand out.', run: function (a) { slDraw(a, 0); }, wait: 3200 },
      { line: [3], say: 'The <b>mean</b> is 434 ms. Nobody actually waited 434 ms: most waited much less, two waited far more.', run: function (a) { slDraw(a, 1); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: 'Sort the values. The middle one, the <b>p50</b> or median, is 270 ms: a typical user’s experience.', run: function (a) { slDraw(a, 2); }, wait: 3400 },
      { line: [9], say: 'The <b>p95</b> is 900 ms: 1 in 20 users waits at least this long. With thousands of users, that is a lot of people.', run: function (a) { slDraw(a, 3); }, wait: 3400 },
      { line: [11, 12, 13], say: 'The team’s <b>SLO</b> is 95% within 800 ms. Only 90% made it, so this minute <b>misses</b> the objective.', run: function (a) { slDraw(a, 4); }, wait: 3600 },
      { line: [11], say: 'The allowed 5% of slow requests is the <b>error budget</b>. When it is used up, reliability work comes before new features.', run: function (a) { slDraw(a, 5); }, wait: 3600 },
      { line: [15, 16, 17], say: 'Both slow requests carried huge prompts. Giving long prompts their own queue brings the p95 down to <b>600 ms</b>.', run: function (a) { slDraw(a, 6); }, wait: 3600 },
      { line: [19], say: 'The tail grows fastest near full load: p95 is 400 ms at 50% busy but <b>1,500 ms</b> at 90%, as requests start to queue.', run: function (a) { slDraw(a, 7); }, wait: 3800 },
      { line: [11, 19], say: 'Set SLOs on <b>percentiles</b>, alert when the error budget burns fast, and do not run GPUs at 100%.', run: function (a) { slDraw(a, 8); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'continuous-batching': {
      facts: [['Static batching', 'A fixed group of requests runs together until the longest one is done.'],
        ['Continuous batching', 'The scheduler adds and removes sequences after every decode step (also called in-flight batching).'],
        ['Slot', 'Room for one sequence in the running batch; limited by KV cache memory.'],
        ['Throughput', 'Tokens produced per second across all users of a GPU.']],
      pitfalls: ['Measuring throughput with equal-length test prompts, which hides the idle slots static batching causes in real traffic.',
        'Making the batch so large that each user’s time per token breaks the latency target.',
        'Forgetting that a slot needs KV cache memory: more slots than memory allows causes waiting or preemption.'],
      uses: ['Choosing a serving engine: continuous batching is a must-have for chat traffic.',
        'Explaining why the same GPU serves far more users after an engine upgrade.'],
      interview: [{ q: 'Why does continuous batching help most when answer lengths vary a lot?', a: 'With static batching every slot waits for the longest answer, so short answers leave slots idle. Continuous batching refills a slot as soon as its sequence ends, so idle time and waiting both shrink.' }]
    },
    'quantization': {
      facts: [['Quantization', 'Storing weights (and sometimes activations or the KV cache) in fewer bits, such as 8 or 4.'],
        ['Scale', 'A multiplier per group of weights that maps whole-number levels back to real values.'],
        ['Group size', 'How many weights share one scale; smaller groups are more accurate but store more scales.'],
        ['Evaluation set', 'Your own fixed list of tasks and expected answers, used to compare model versions.']],
      pitfalls: ['Switching to 4-bit because a public benchmark barely moved, without testing your own tasks.',
        'Assuming every serving engine and GPU runs every format fast; check support before you plan on it.',
        'Counting only weight memory and forgetting the KV cache still needs room.'],
      uses: ['Fitting a large model on fewer GPUs to cut the monthly bill.',
        'Running a model on a smaller or older GPU, or on a laptop for development.'],
      interview: [{ q: 'What do you check before quantizing a production model?', a: 'Memory saved and GPUs needed, speed on the real engine and hardware, and quality on our own evaluation set, especially the hardest cases. Then roll out gradually and compare live metrics.' }]
    },
    'latency-slo': {
      facts: [['p50 / p95 / p99', 'The value that 50%, 95% or 99% of requests are at or below.'],
        ['SLO', 'Service-level objective: an internal target such as 95% of requests within 800 ms.'],
        ['SLA', 'A promise in a contract, usually looser than the SLO, with a penalty if it is missed.'],
        ['Error budget', 'The share of requests allowed to miss the SLO, such as 5%.']],
      pitfalls: ['Reporting the mean latency, which hides the slow tail users actually feel.',
        'Computing a p99 from a handful of requests: you need many samples for a stable tail number.',
        'Averaging percentiles from several servers; combine the raw data or histograms instead.'],
      uses: ['Writing an SLO for an AI feature: separate targets for TTFT and time per output token.',
        'Deciding how much spare GPU capacity to keep so the p95 stays inside the target.'],
      interview: [{ q: 'Why does tail latency grow quickly near full load?', a: 'When the GPU is almost always busy, new requests often arrive while others are still running, so they queue. Queue time grows much faster than load as utilisation approaches 100%.' }]
    }
  });
})();
