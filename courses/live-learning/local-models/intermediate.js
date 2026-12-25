/* Small & Local Models track: Intermediate lessons (level 'mid'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: intermediate.css).
 * All people, companies, devices and figures are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. How quantization works ======================= */
  var QZ_W = [0.42, -1.05, 0.13, 0.88, -0.27, 1.40, -0.61, 0.05];
  var QZ_W2 = QZ_W.slice(); QZ_W2[5] = 6.0;              /* one outlier */
  var QZ_L = 7;                                          /* int4 symmetric: -7 .. +7 */
  /* rows of [w, q, restored, err, scale] for `blocks` equal blocks */
  var qzRun = function (ws, blocks) {
    var out = [], B = ws.length / blocks;
    for (var b = 0; b < blocks; b++) {
      var part = ws.slice(b * B, b * B + B);
      var s = Math.max.apply(null, part.map(Math.abs)) / QZ_L;
      part.forEach(function (w) {
        var q = Math.round(w / s), r = q * s;
        out.push([w, q, r, Math.abs(w - r), s]);
      });
    }
    return out;
  };
  var qzMae = function (rows) { return TLM.sum(rows.map(function (r) { return r[3]; })) / rows.length; };
  var QZ_A = qzRun(QZ_W, 1), QZ_B = qzRun(QZ_W2, 1), QZ_C = qzRun(QZ_W2, 2);
  var QZ_MAX = Math.max.apply(null, QZ_A.map(function (r) { return r[3]; }));
  if (QZ_A.map(function (r) { return r[1]; }).join() !== '2,-5,1,4,-1,7,-3,0' || !TLM.near(QZ_A[0][4], 0.2) ||
    !TLM.near(QZ_MAX, 0.08, 1e-6) || qzMae(QZ_A).toFixed(3) !== '0.044' || qzMae(QZ_B).toFixed(3) !== '0.167' ||
    qzMae(QZ_C).toFixed(3) !== '0.080' || QZ_B.filter(function (r) { return r[1] === 0; }).length !== 4 ||
    (32 * 4 + 16) / 32 !== 4.5) throw new Error('quantization: data drifted');
  var qzNames = ['lab0', 'lab1', 'lab2', 'lab3', 'n', 'div', 'bs0', 'bs1', 'moral'];
  for (var qr = 0; qr < 4; qr++) for (var qc = 0; qc < 8; qc++) qzNames.push('c' + qr + qc);
  var qz = TLM.kit('tlocalmodel-qz-', qzNames.join(' '));
  var QZ_ROWLAB = ['fp16 weights', 'int4 value q', 'restored q × s', 'error'];
  var qzCells = function (upto) {
    var s = [];
    for (var r = 0; r < upto; r++) { s.push('lab' + r); for (var c = 0; c < 8; c++) s.push('c' + r + c); }
    return s.join(' ');
  };
  var qzFill = function (a, rows, upto, hot) {
    rows.forEach(function (row, c) {
      var vals = [row[0].toFixed(2), String(row[1]), row[2].toFixed(2), row[3].toFixed(2)];
      for (var r = 0; r < 4; r++) {
        var n = 'c' + r + c;
        qz.text(a, n + 'v', r < upto ? vals[r] : '');
        var m = r === 0 ? Math.min(1, Math.abs(row[0]) / 1.5) : r === 1 ? Math.abs(row[1]) / QZ_L : r === 2 ? Math.min(1, Math.abs(row[2]) / 1.5) : Math.min(1, row[3] / 0.3);
        a.css(qz.id(n), '--m', m.toFixed(2));
        qz.tone(a, n, r === 0 ? 'blue' : r === 1 ? 'purple' : r === 2 ? 'green' : (row[3] > 0.1 ? 'red' : 'amber'));
        if (r === 1 && row[1] === 0) a.add(qz.id(n), 'zero'); else a.rm(qz.id(n), 'zero');
      }
      if (hot && hot.indexOf(c) >= 0) a.add(qz.id('c0' + c), 'tlocalmodel-hot'); else a.rm(qz.id('c0' + c), 'tlocalmodel-hot');
    });
  };
  var QZ_X = function (c) { return 128 + c * 82; };

  S.push({
    level: 'mid', id: 'quantization', title: 'How Quantization Works', pillar: 'Compression', file: 'quantize.py',
    tag: 'Quantization stores each weight as a <b>small integer</b> plus one shared <b>scale</b>. You lose a little precision and save most of the memory.',
    code: [
      'w = [0.42, -1.05, 0.13, 0.88,',
      '     -0.27, 1.40, -0.61, 0.05]',
      'LEVELS = 7                 # int4: -7 .. +7',
      'scale = max(abs(x) for x in w) / LEVELS',
      '# 1.40 / 7 = 0.2',
      'q = [round(x / scale) for x in w]',
      '# 2 -5 1 4 -1 7 -3 0  (4 bits each)',
      '# 8 x 4 bits + one 16-bit scale = 6 bytes',
      'back = [v * scale for v in q]',
      'err = [abs(a - b) for a, b in zip(w, back)]',
      'print(max(err))            # 0.08 <= scale / 2',
      '',
      'w[5] = 6.0                 # one outlier',
      '# scale 0.857: small weights round to 0',
      'def quant(block):',
      '    s = max(abs(x) for x in block) / LEVELS',
      '    return [round(x / s) * s for x in block]',
      'blocks = [w[0:4], w[4:8]]  # own scale each',
      '# mean error: 0.167 -> 0.080'
    ].join('\n'),
    html:
      QZ_ROWLAB.map(function (t, r) {
        return qz.I('lab' + r, 14, 46 + r * 58, t, { w: 104, h: 44, cls: 'tlocalmodel-qzlab hidden' });
      }).join('') +
      (function () {
        var h = '';
        for (var r = 0; r < 4; r++) for (var c = 0; c < 8; c++) {
          h += qz.I('c' + r + c, QZ_X(c), 46 + r * 58, '<span id="tlocalmodel-qz-c' + r + c + 'v"></span>', { w: 74, h: 44, cls: 'tlocalmodel-cell blue hidden' });
        }
        return h;
      })() +
      qz.I('div', QZ_X(4) - 6, 34, '', { w: 2, h: 232, cls: 'tlocalmodel-qzdiv hidden' }) +
      qz.I('bs0', QZ_X(0), 10, '<span class="tlocalmodel-tag">Block 1 · s = ' + QZ_C[0][4].toFixed(2) + '</span>', { cls: 'green hidden' }) +
      qz.I('bs1', QZ_X(4), 10, '<span class="tlocalmodel-tag">Block 2 · s = ' + QZ_C[4][4].toFixed(3) + '</span>', { cls: 'amber hidden' }) +
      qz.note('n', 14, 288, 772) +
      qz.moral('moral', 392, 'Small integers + a scale per block: most of the memory saved, a little precision lost'),
    steps: [
      { line: [0, 1], say: 'Eight weights from one layer, stored as 16-bit floats: <b>2 bytes</b> each, 16 bytes in all. A real model has billions of these.', run: function (a) {
        qz.paint(a, qzCells(1)); qzFill(a, QZ_A, 1);
      }, wait: 3200 },
      { line: [2, 3, 4], say: 'A 4-bit integer has room for the whole numbers <b>−7 to +7</b>. Map the largest weight, 1.40, to 7: the <b>scale</b> is 1.40 ÷ 7 = <b>0.2</b>.', run: function (a) {
        qz.paint(a, qzCells(1) + ' n'); qzFill(a, QZ_A, 1, [5]);
        qz.say(a, 'n', 'blue', '<b>scale = max |w| ÷ 7 = 1.40 ÷ 7 = 0.2</b>. One step of the integer grid is now worth 0.2.');
      }, wait: 3600 },
      { line: [5, 6], say: 'Divide every weight by the scale and <b>round</b>: 0.42 ÷ 0.2 = 2.1 → <b>2</b>, −1.05 ÷ 0.2 = −5.25 → <b>−5</b>. Each fits in 4 bits.', run: function (a) {
        qz.paint(a, qzCells(2) + ' n'); qzFill(a, QZ_A, 2);
        qz.say(a, 'n', 'purple', '<b>q = round(w ÷ scale)</b> → 2, −5, 1, 4, −1, 7, −3, 0. These small integers are what the file stores.');
      }, wait: 3600 },
      { line: [7], say: 'Storage: 8 × 4 bits = 4 bytes, plus 2 bytes for the scale: <b>6 bytes instead of 16</b>. Across billions of weights that is the difference between fitting and not.', run: function (a) {
        qz.paint(a, qzCells(2) + ' n'); qzFill(a, QZ_A, 2);
        qz.say(a, 'n', 'green', 'fp16: 8 × 2 bytes = <b>16 bytes</b> · int4: 8 × 0.5 + 2 (scale) = <b>6 bytes</b>. Real formats share one scale per block of 32 weights: (32 × 4 + 16) ÷ 32 = <b>4.5 bits</b> per weight.');
      }, wait: 3800 },
      { line: [8], say: 'When the model runs, each integer is turned back into a number: <b>q × scale</b>. 2 × 0.2 = 0.4, close to the original 0.42.', run: function (a) {
        qz.paint(a, qzCells(3) + ' n'); qzFill(a, QZ_A, 3);
        qz.say(a, 'n', 'green', '<b>restored = q × scale</b> → 0.40, −1.00, 0.20, 0.80, −0.20, 1.40, −0.60, 0.00. Not exact, but close.');
      }, wait: 3400 },
      { line: [9, 10], say: 'The <b>error</b> per weight is at most half a step: here the worst is <b>0.08</b>, under 0.2 ÷ 2. Spread over a layer, such small errors barely change the output.', run: function (a) {
        qz.paint(a, qzCells(4) + ' n'); qzFill(a, QZ_A, 4);
        qz.say(a, 'n', 'amber', 'Max error <b>' + QZ_MAX.toFixed(2) + '</b> ≤ scale ÷ 2 = 0.1 · mean error <b>' + qzMae(QZ_A).toFixed(3) + '</b>.');
      }, wait: 3600 },
      { line: [12, 13], say: 'Now one weight is an <b>outlier</b>: 6.0. The scale jumps to 0.857, and four small weights all round to <b>zero</b>. Mean error quadruples.', run: function (a) {
        qz.paint(a, qzCells(4) + ' n'); qzFill(a, QZ_B, 4, [5]);
        qz.say(a, 'n', 'red', 'scale = 6.0 ÷ 7 = <b>0.857</b>. 0.42, 0.13, −0.27 and 0.05 all become 0. Mean error <b>' + qzMae(QZ_A).toFixed(3) + ' → ' + qzMae(QZ_B).toFixed(3) + '</b>.');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18], say: 'Fix: give each <b>block</b> its own scale. Block 1 has no outlier, so its scale is 0.15 and its weights come back almost exactly. The damage stays in block 2.', run: function (a) {
        qz.paint(a, qzCells(4) + ' n div bs0 bs1'); qzFill(a, QZ_C, 4, [5]);
        qz.say(a, 'n', 'green', 'Two blocks, two scales: mean error <b>' + qzMae(QZ_B).toFixed(3) + ' → ' + qzMae(QZ_C).toFixed(3) + '</b>. Better formats also keep sensitive weights at higher precision.');
      }, wait: 4000 },
      { line: [14, 15, 16], say: 'That is the whole idea behind the int8 and 4-bit files you download: small integers, a scale per block, and a quality check afterwards.', run: function (a) {
        qz.paint(a, qzCells(4) + ' div bs0 bs1 moral'); qzFill(a, QZ_C, 4, [5]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Tokens per second ======================= */
  var TP = { gb: 4, gb16: 16, eff: 0.7, prompt: 2000, prefill: 400, out: 300 };
  var TP_DEV = [['Phone', 50], ['Laptop', 120], ['Desktop GPU', 900]];
  var tpCeil = function (bw, gb) { return bw / gb; };
  var tpReal = function (bw, gb) { return bw / gb * TP.eff; };
  var TP_LAP = tpReal(120, TP.gb), TP_LAP16 = tpReal(120, TP.gb16);
  var TP_TTFT = TP.prompt / TP.prefill, TP_GEN = TP.out / TP_LAP, TP_TOTAL = TP_TTFT + TP_GEN;
  if (tpCeil(120, 4) !== 30 || !TLM.near(TP_LAP, 21) || tpReal(50, 4).toFixed(1) !== '8.8' || !TLM.near(tpReal(900, 4), 157.5) ||
    TP_LAP16.toFixed(1) !== '5.3' || TP_TTFT !== 5 || TP_GEN.toFixed(1) !== '14.3' || TP_TOTAL.toFixed(1) !== '19.3') throw new Error('tokens-per-second: data drifted');
  var tp = TLM.kit('tlocalmodel-tp-', 'mem chip out bw pk n m0 m1 m2 m3 moral', 'w');
  var TP_WORDS = ['The', 'lease', 'ends', 'in', 'May'];
  var tpOut = function (a, k) {
    tp.text(a, 'outs', TP_WORDS.slice(0, k).map(function (w) { return '<span class="tlocalmodel-word">' + w + '</span>'; }).join(' '));
  };
  var TP_MAX = 160;
  var tpMeters = function (a, list) {
    /* list: [[meter, label, tok/s, tone]] */
    list.forEach(function (m) {
      tp.text(a, m[0] + 'l', m[1]);
      tp.mset(a, m[0], m[2] / TP_MAX, m[2].toFixed(1) + ' tok/s', m[3]);
    });
  };
  var TP_BASE = 'mem chip out bw';

  S.push({
    level: 'mid', id: 'tokens-per-second', title: 'Tokens per Second', pillar: 'Speed', file: 'speed.py',
    tag: 'To write each new token the chip must read <b>every weight</b> once, so output speed is limited by <b>memory bandwidth ÷ model size</b>.',
    code: [
      'WEIGHTS_GB = 4.0     # 8B model at int4',
      'EFF = 0.7            # real runs reach ~70%',
      '',
      'def decode_tps(bandwidth_gbs, gb):',
      '    # each token reads all weights once',
      '    return bandwidth_gbs / gb * EFF',
      '',
      'print(120 / WEIGHTS_GB)           # ceiling 30',
      'print(decode_tps(120, 4.0))       # laptop 21',
      'print(decode_tps(50, 4.0))        # phone 8.75',
      'print(decode_tps(900, 4.0))       # GPU 157.5',
      'print(decode_tps(120, 16.0))      # fp16 5.25',
      '',
      'prompt, prefill_tps = 2000, 400   # parallel',
      'ttft = prompt / prefill_tps       # 5.0 s',
      'gen = 300 / decode_tps(120, 4.0)  # 14.3 s',
      'print(ttft + gen)                 # 19.3 s'
    ].join('\n'),
    html: LL.svg(tp.W('w', 'M 236 82 L 324 82', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' })) +
      tp.card('mem', 20, 30, 216, 'Memory', '8B at int4 · <b>4 GB</b> of weights', 'blue', 96) +
      tp.card('chip', 326, 30, 170, 'Chip', 'Runs the maths', 'purple', 96) +
      tp.I('out', 530, 30, '<div class="hd">Output</div><div class="tlocalmodel-sub" id="tlocalmodel-tp-outs"></div>', { w: 250, h: 96, cls: 'card green hidden' }) +
      tp.I('bw', 238, 92, '<span class="tlocalmodel-tag">120 GB/s</span>', { cls: 'blue hidden' }) +
      tp.I('pk', 244, 52, '<span class="tlocalmodel-tag">4 GB / token</span>', { cls: 'amber hidden' }) +
      tp.note('n', 20, 142, 760) +
      ['m0', 'm1', 'm2', 'm3'].map(function (m, i) {
        return tp.meter(m, 20, 214 + i * 42, 760, '', { lw: 150, vw: 110, tone: 'gray' });
      }).join('') +
      tp.moral('moral', 392, 'Output speed ≈ bandwidth ÷ model size: a smaller file is a faster model'),
    steps: [
      { line: [0], say: 'A language model writes <b>one token at a time</b>. Each new token is one full pass through the model, and the next pass waits for it.', run: function (a) {
        tp.paint(a, 'mem chip out'); tpOut(a, 1);
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'One pass means <b>reading every weight</b> from memory into the chip. For an 8B model at int4, that is about <b>4 GB moved per token</b>.', run: function (a) {
        tp.paint(a, 'mem chip out pk', 'w'); tpOut(a, 2);
        a.send(tp.id('mem'), tp.id('chip'), '4 GB', 'ok');
      }, wait: 3600 },
      { line: [7], say: 'The laptop’s memory moves <b>120 GB per second</b>. 120 ÷ 4 = a ceiling of <b>30 tokens per second</b>, however fast the chip computes.', run: function (a) {
        tp.paint(a, TP_BASE + ' pk n m1', 'w'); tpOut(a, 3);
        tpMeters(a, [['m1', 'Laptop · ceiling', 30, 'blue']]);
        tp.say(a, 'n', 'blue', '<b>tokens/s ≤ bandwidth ÷ bytes per token = 120 ÷ 4 = 30</b>. Decoding is limited by memory, not by maths.');
      }, wait: 3800 },
      { line: [1, 8], say: 'Real runs reach about <b>70%</b> of the ceiling: <b>21 tokens per second</b>. Faster than most people read.', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 4);
        tpMeters(a, [['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'blue', '120 ÷ 4 × 0.7 = <b>21 tok/s</b>. Measure your own device: the 70% is a rough example.');
      }, wait: 3400 },
      { line: [9, 10], say: 'Same model, other devices. A phone with 50 GB/s gets <b>8.8</b> tokens per second; a desktop GPU with 900 GB/s gets <b>157.5</b>.', run: function (a) {
        tp.paint(a, TP_BASE + ' n m0 m1 m2', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'Phone · 50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU · 900 GB/s', tpReal(900, 4), 'green']]);
        tp.say(a, 'n', 'green', 'Bandwidth decides: compare devices by <b>GB/s</b>, not by core count.');
      }, wait: 3600 },
      { line: [11], say: 'Run the <b>fp16</b> file (16 GB) on the laptop and it falls to <b>5.3</b> tokens per second. Quantizing saves memory <b>and</b> makes the model faster.', run: function (a) {
        tp.paint(a, TP_BASE + ' n m0 m1 m2 m3', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'Phone · 50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU · 900 GB/s', tpReal(900, 4), 'green'], ['m3', 'Laptop · fp16 file', TP_LAP16, 'red']]);
        tp.say(a, 'n', 'red', '120 ÷ 16 × 0.7 = <b>5.3 tok/s</b>: four times the bytes, a quarter of the speed.');
      }, wait: 3800 },
      { line: [13, 14], say: 'Reading the <b>prompt</b> is different: its 2,000 tokens are processed in parallel, so it is limited by compute. At 400 tokens per second that takes <b>5 s</b> before the first word.', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 0);
        tpMeters(a, [['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'purple', '<b>Prefill</b> (the prompt) is compute-bound; <b>decode</b> (the answer) is bandwidth-bound. Time to first token = 2,000 ÷ 400 = <b>' + TP_TTFT + ' s</b>.');
      }, wait: 4000 },
      { line: [15, 16], say: 'The whole answer: 5 s of prefill plus 300 tokens at 21 per second, about <b>19.3 s</b>. Shorter prompts and shorter answers are the cheapest speed-up.', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 5);
        tpMeters(a, [['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'amber', TP_TTFT + ' s + 300 ÷ 21 = ' + TP_TTFT + ' + ' + TP_GEN.toFixed(1) + ' = <b>' + TP_TOTAL.toFixed(1) + ' s</b>. Trim the prompt, cap the answer length, or pick a smaller file.');
      }, wait: 3800 },
      { line: [3, 4, 5], say: 'Before you buy hardware or pick a file, divide bandwidth by model size. It predicts speed surprisingly well.', run: function (a) {
        tp.paint(a, TP_BASE + ' m0 m1 m2 m3 moral', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'Phone · 50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'Laptop · 120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU · 900 GB/s', tpReal(900, 4), 'green'], ['m3', 'Laptop · fp16 file', TP_LAP16, 'red']]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Running a model with a local runtime ======================= */
  var LR = { layers: 40, mbLayer: 200, gpuFreeMb: 5000, gpuBw: 400, cpuBw: 60 };
  var LR_GPU = Math.floor(LR.gpuFreeMb / LR.mbLayer), LR_CPU = LR.layers - LR_GPU;
  var lrTime = function (g) { return (g * LR.mbLayer / 1000) / LR.gpuBw + ((LR.layers - g) * LR.mbLayer / 1000) / LR.cpuBw; };
  var LR_T = lrTime(LR_GPU), LR_TPS = 1 / LR_T, LR_CPUONLY = 1 / lrTime(0), LR_GPUALL = 1 / lrTime(LR.layers);
  if (LR_GPU !== 25 || LR_CPU !== 15 || LR.layers * LR.mbLayer !== 8000 || !TLM.near(LR_T, 0.0625) || !TLM.near(LR_TPS, 16) ||
    !TLM.near(LR_CPUONLY, 7.5) || !TLM.near(LR_GPUALL, 50)) throw new Error('local-runtime: data drifted');
  var lrNames = 'file rt srv app strip gpu cpu n m0 m1 m2 moral';
  var lr = TLM.kit('tlocalmodel-lr-', lrNames, 'w1 w2 w3');
  var lrStrip = function (a, g, all) {
    for (var i = 0; i < LR.layers; i++) {
      var n = 'tlocalmodel-lr-l' + i;
      a.rm(n, TLM.TONES);
      a.add(n, all ? 'gray' : (i < g ? 'green' : 'amber'));
    }
  };
  var lrMeters = function (a) {
    lr.text(a, 'm0l', 'All on CPU'); lr.mset(a, 'm0', LR_CPUONLY / 55, LR_CPUONLY.toFixed(1) + ' tok/s', 'amber');
    lr.text(a, 'm1l', '25 GPU + 15 CPU'); lr.mset(a, 'm1', LR_TPS / 55, LR_TPS.toFixed(1) + ' tok/s', 'blue');
    lr.text(a, 'm2l', 'All on a bigger GPU'); lr.mset(a, 'm2', LR_GPUALL / 55, LR_GPUALL.toFixed(1) + ' tok/s', 'green');
  };

  S.push({
    level: 'mid', id: 'local-runtime', title: 'Running a Model Locally', pillar: 'Runtimes', file: 'run_local.py',
    tag: 'A local <b>runtime</b> loads one model file, splits its layers between <b>GPU and CPU</b>, and serves it to your app through a local API.',
    code: [
      '# one file: weights + tokenizer + settings',
      'MODEL = "notes-8b.Q4_K_M.gguf"  # fictional',
      'LAYERS, MB_PER_LAYER = 40, 200   # 8 GB',
      'GPU_FREE_MB = 5000',
      'GPU_BW, CPU_BW = 400, 60         # GB/s',
      '',
      'gpu = GPU_FREE_MB // MB_PER_LAYER  # 25',
      'cpu = LAYERS - gpu                 # 15',
      't = gpu * 0.2 / GPU_BW + cpu * 0.2 / CPU_BW',
      'print(1 / t)                     # 16 tok/s',
      '',
      'import json, urllib.request',
      'URL = "http://localhost:8080/v1/chat/completions"',
      'body = {"messages": [{"role": "user",',
      '        "content": "Summarise this memo"}],',
      '        "max_tokens": 200, "temperature": 0.2}',
      'req = urllib.request.Request(URL,',
      '    data=json.dumps(body).encode(),',
      '    headers={"Content-Type": "application/json"})',
      'print(json.load(urllib.request.urlopen(req)))'
    ].join('\n'),
    html: LL.svg(
      lr.W('w1', 'M 186 56 L 216 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      lr.W('w2', 'M 386 56 L 416 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      lr.W('w3', 'M 616 56 L 640 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' })) +
      lr.card('file', 16, 16, 170, 'Model file', 'notes-8b.Q4_K_M.gguf', 'blue', 84) +
      lr.card('rt', 216, 16, 170, 'Runtime', 'Loads, splits, runs', 'purple', 84) +
      lr.card('srv', 416, 16, 200, 'Local server', 'localhost:8080 · /v1/chat', 'green', 84) +
      lr.card('app', 640, 16, 144, 'Your app', 'Same code as cloud', 'gray', 84) +
      (function () {
        var h = '';
        for (var i = 0; i < LR.layers; i++) h += '<i id="tlocalmodel-lr-l' + i + '"></i>';
        return lr.I('strip', 16, 122, h, { w: 768, h: 30, cls: 'tlocalmodel-strip hidden' });
      })() +
      lr.card('gpu', 16, 164, 374, 'GPU memory · 5 GB free', '400 GB/s · fast', 'green', 64) +
      lr.card('cpu', 410, 164, 374, 'CPU memory (RAM)', '60 GB/s · slower', 'amber', 64) +
      lr.note('n', 16, 244, 768) +
      lr.meter('m0', 16, 244, 768, '', { lw: 170, vw: 90 }) +
      lr.meter('m1', 16, 286, 768, '', { lw: 170, vw: 90 }) +
      lr.meter('m2', 16, 328, 768, '', { lw: 170, vw: 90 }) +
      lr.moral('moral', 392, 'One file, a runtime, a local API: fit as many layers on the GPU as you can'),
    steps: [
      { line: [0, 1], say: 'Local runtimes such as <b>llama.cpp</b>, Ollama and LM Studio load a single model file. The <b>GGUF</b> format packs the weights, the tokenizer and the settings together.', run: function (a) {
        lr.paint(a, 'file n');
        lr.say(a, 'n', 'blue', 'One download, one file. The name tells you the model, its size and its <b>quantization</b> (here <b>Q4_K_M</b>).');
      }, wait: 3600 },
      { line: [1], say: 'The same model comes in many files. <b>Q8_0</b> is about 8 bits per weight and close to the original; <b>Q4_K_M</b> is a popular 4-bit middle; 2-bit files are tiny but noticeably worse.', run: function (a) {
        lr.paint(a, 'file n');
        lr.say(a, 'n', 'amber', 'Start with a 4-bit file, test it on your own cases, and move up to 8-bit only if quality is short and memory allows.');
      }, wait: 3800 },
      { line: [2], say: 'The runtime opens the file: <b>40 layers</b> of about 200 MB each, 8 GB in all. Too big for a GPU with 5 GB free.', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, 0, true);
        lr.say(a, 'n', 'purple', '40 × 200 MB = <b>8 GB</b> &gt; 5 GB of GPU memory. Most runtimes can split the model.');
      }, wait: 3400 },
      { line: [3, 6, 7], say: 'So it <b>offloads</b> as many layers as fit: 5,000 ÷ 200 = <b>25 layers</b> on the GPU, the other <b>15</b> in ordinary RAM. One setting (“GPU layers”) controls this.', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'green', '<b>' + LR_GPU + '</b> layers on the GPU (green) · <b>' + LR_CPU + '</b> layers on the CPU (amber). Every token still passes through all 40.');
      }, wait: 3800 },
      { line: [4, 8, 9], say: 'Each token reads 5 GB at 400 GB/s (12.5 ms) and 3 GB at 60 GB/s (<b>50 ms</b>). The slow part dominates: about <b>16 tokens per second</b>.', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'amber', '5 ÷ 400 + 3 ÷ 60 = 0.0125 + 0.05 = <b>' + LR_T + ' s</b> per token → <b>' + LR_TPS + ' tok/s</b>. Even 15 CPU layers cost four times the GPU part.');
      }, wait: 3800 },
      { line: [9], say: 'Compare: all on the CPU gives <b>7.5</b>; the split gives <b>16</b>; a GPU big enough for all 40 layers gives <b>50</b>. Every layer you fit on the GPU helps.', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu m0 m1 m2', 'w1'); lrStrip(a, LR_GPU); lrMeters(a);
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: 'The runtime then serves the model on <b>localhost</b> with an OpenAI-style chat API. Your app changes only the <b>base URL</b>; the prompt never leaves the machine.', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu n', 'w1 w2 w3'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'green', 'Same request shape as a cloud API, so you can switch between local and cloud by configuration.');
        a.send(lr.id('app'), lr.id('srv'), 'POST /v1/chat', 'ok');
      }, wait: 3800 },
      { line: [15], say: 'Three settings matter most: <b>context length</b> (bigger = more KV-cache memory), <b>max tokens</b> (caps answer time) and <b>temperature</b> (low for facts, higher for ideas).', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu n', 'w1 w2 w3'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'purple', 'Context 8k instead of 32k can free gigabytes · max_tokens 200 keeps answers fast · temperature 0.2 for summaries.');
      }, wait: 3800 },
      { line: [6, 12], say: 'File, runtime, layer split, local API: that is the whole stack on one machine.', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu moral', 'w1 w2 w3'); lrStrip(a, LR_GPU);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'quantization': {
      facts: [
        ['Scale', 'The number one integer step is worth; stored once per block, usually as a 16-bit float.'],
        ['Symmetric int4', 'Whole numbers −7 to +7 (or −8 to +7) around zero; weights are divided by the scale and rounded.'],
        ['Block-wise', 'Each block of, say, 32 weights has its own scale, so one outlier only hurts its own block.'],
        ['Bits per weight', 'Integer bits plus the scale’s share: 32 × 4 + 16 bits over 32 weights = 4.5 bits.']
      ],
      pitfalls: [
        'Judging a quantized model by a general benchmark only: test your own tasks and languages, where losses can be larger.',
        'Pushing to 2–3 bits on a small model: small models lose quality faster than large ones at very low bits.',
        'Comparing file sizes without noting the format: “4-bit” files from different methods are not the same quality.'
      ],
      uses: [
        'Fitting an 8B model on a 16 GB laptop or a 3B model on a phone.',
        'Halving the memory, and so the cost, of a GPU server.',
        'Speeding up output, since fewer bytes are read per token.'
      ],
      interview: [
        { q: 'Why does an outlier weight hurt quantization?', a: 'The scale is set by the largest value in the block, so one big weight makes the integer steps coarse and small weights round to zero. Smaller blocks, outlier handling or mixed precision limit the damage.' },
        { q: 'What is the difference between quantizing weights after training and training with quantization?', a: 'Post-training quantization converts a finished model with a little calibration data; it is quick and common. Quantization-aware training simulates the rounding during training, so the model learns to cope; it costs training time but keeps more quality at low bits.' }
      ]
    },
    'tokens-per-second': {
      facts: [
        ['Decode', 'Writing the answer one token at a time; each token reads all the weights, so it is bandwidth-bound.'],
        ['Prefill', 'Reading the prompt; all tokens at once in parallel, so it is compute-bound.'],
        ['Time to first token', 'Mostly prefill time on a local device: grows with prompt length.'],
        ['Bandwidth ceiling', 'Tokens per second ≤ memory bandwidth ÷ bytes read per token.']
      ],
      pitfalls: [
        'Comparing devices by core count or TOPS for chat: output speed follows memory bandwidth.',
        'Forgetting the prompt: long retrieved context can take seconds before the first word appears.',
        'Measuring once with a short prompt and promising that speed for long documents.'
      ],
      uses: [
        'Predicting whether a phone, laptop or GPU will feel fast enough before buying it.',
        'Choosing a smaller quantized file to hit a speed target.',
        'Explaining why a long-context feature feels slow to start.'
      ],
      interview: [
        { q: 'Why does quantizing a model make it faster, not only smaller?', a: 'Decoding is limited by how many bytes must be read per token. A 4-bit file is a quarter of the bytes of fp16, so each token needs a quarter of the memory traffic.' },
        { q: 'A user says the first word takes 6 seconds but then text flows quickly. What is happening?', a: 'Prefill of a long prompt is the bottleneck. Shorten the prompt or retrieved context, cache a fixed system prompt if the runtime supports it, or use a device with more compute.' }
      ]
    },
    'local-runtime': {
      facts: [
        ['GGUF', 'A single-file model format used by llama.cpp and tools built on it; holds weights, tokenizer and metadata.'],
        ['Layer offloading', 'Putting some layers in GPU memory and the rest in system RAM when the model does not fit the GPU.'],
        ['Local API', 'Many runtimes serve an OpenAI-style HTTP endpoint on localhost, so apps can switch by changing the base URL.'],
        ['Quant names', 'Labels such as Q8_0 or Q4_K_M name the quantization method and bit width of the file.']
      ],
      pitfalls: [
        'Leaving the local server open on the network without authentication.',
        'Setting a huge context length “just in case” and running out of memory on the KV cache.',
        'Assuming two runtimes give identical output: sampling defaults and chat templates differ.'
      ],
      uses: [
        'Developers testing prompts offline on a laptop before using a cloud model.',
        'Small offices running a private assistant on one workstation.',
        'Apps that switch between a local and a cloud model by configuration.'
      ],
      interview: [
        { q: 'A model is 8 GB but your GPU has 6 GB free. What are your options?', a: 'Offload most layers to the GPU and the rest to the CPU (slower), choose a smaller quantization, choose a smaller model, or reduce context length to free memory for layers.' },
        { q: 'Why is an OpenAI-compatible local endpoint useful?', a: 'Existing client code and tools work unchanged; you can compare or switch between local and cloud models by configuration, and keep data local when needed.' }
      ]
    }
  });
})();
