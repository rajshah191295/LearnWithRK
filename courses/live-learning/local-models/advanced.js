/* Small & Local Models track: Advanced lessons (level 'adv'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: advanced.css).
 * All people, companies, models and figures are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. Distillation ======================= */
  var DS = { n: 20000, price: 4, test: 1000, before: 71, after: 92, teacher: 95, vol: 50000, msT: 900, msS: 60 };
  var DS_SOFT = [['Billing', 0.70], ['Refund', 0.20], ['Technical', 0.10]];
  var DS_COST = DS.n / 1000 * DS.price, DS_MONTH = DS.vol / 1000 * DS.price;
  var DS_LOSS = -DS_SOFT.reduce(function (s, c) { return s + c[1] * Math.log(c[1]); }, 0);
  if (DS_COST !== 80 || DS_MONTH !== 200 || !TLM.near(TLM.sum(DS_SOFT.map(function (c) { return c[1]; })), 1) ||
    DS_LOSS.toFixed(2) !== '0.80' || DS.teacher - DS.after !== 3) throw new Error('distillation: data drifted');
  var ds = TLM.kit('tlocalmodel-ds-', 'teacher data student s0 s1 s2 hard a0 a1 a2 n warn moral', 'w1 w2');
  var dsSoft = function (a, on) {
    DS_SOFT.forEach(function (c, i) { ds.mset(a, 's' + i, on ? c[1] : 0, on ? c[1].toFixed(2) : '–'); });
  };
  var dsAcc = function (a, after) {
    ds.mset(a, 'a0', DS.before / 100, DS.before + '%');
    ds.mset(a, 'a1', after ? DS.after / 100 : 0, after ? DS.after + '%' : '–');
    ds.mset(a, 'a2', DS.teacher / 100, DS.teacher + '%');
  };
  var DS_TOP = 'teacher data student';

  S.push({
    level: 'adv', id: 'distillation', title: 'Distillation: Teacher to Student', pillar: 'Compression', file: 'distill.py',
    tag: 'A large <b>teacher</b> model labels your real data, and a small <b>student</b> learns to copy its answers, including how sure it was.',
    code: [
      'from math import log',
      'tickets = load_unlabelled()   # 20,000 real',
      'labels = {}',
      'for t in tickets:',
      '    p = teacher(t)   # billing .70 refund .20',
      '    labels[t.id] = p # soft label: keep all',
      '# one-off: 20,000 / 1000 * $4 = $80',
      '',
      'def loss(student_p, teacher_p):',
      '    # cross-entropy vs the soft label',
      '    return -sum(t * log(s) for t, s',
      '                in zip(teacher_p, student_p))',
      '',
      'student = train("tiny-1b", labels, loss)',
      'test = load_human_labelled(1000)  # unseen',
      'print(accuracy(student, test))',
      '# 0.71 -> 0.92  (teacher 0.95)'
    ].join('\n'),
    html: LL.svg(
      ds.W('w1', 'M 290 62 L 244 62', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      ds.W('w2', 'M 132 110 L 132 124 L 668 124 L 668 110', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' })) +
      ds.card('teacher', 20, 20, 224, 'Teacher · large model', 'Accurate · slow · $4 per 1k', 'purple', 90) +
      ds.card('data', 290, 20, 220, 'Your data', '20,000 real tickets, no labels', 'blue', 90) +
      ds.card('student', 556, 20, 224, 'Student · 1B model', 'Fast · runs on one box', 'green', 90) +
      DS_SOFT.map(function (c, i) {
        return ds.meter('s' + i, 20, 142 + i * 38, 400, c[0], { lw: 90, vw: 50, h: 32, tone: 'purple' });
      }).join('') +
      ds.I('hard', 440, 142, '<div class="hd">Hard label</div><div class="tlocalmodel-sub">Only “Billing”. The 0.20 for Refund is lost.</div>', { w: 340, h: 70, cls: 'card gray hidden' }) +
      ds.meter('a0', 20, 262, 460, 'Student before', { lw: 130, vw: 50, tone: 'amber' }) +
      ds.meter('a1', 20, 302, 460, 'Student after', { lw: 130, vw: 50, tone: 'green' }) +
      ds.meter('a2', 20, 342, 460, 'Teacher', { lw: 130, vw: 50, tone: 'purple' }) +
      ds.note('n', 500, 254, 280) +
      ds.note('warn', 440, 142, 340) +
      ds.moral('moral', 392, 'Let a big model teach a small one on your own data, then test on cases neither has seen'),
    steps: [
      { line: [13], say: 'A help desk has a <b>teacher</b>: a large model that routes tickets well but is slow and paid per call. And a <b>student</b>: a 1B model that is fast but only 71% right.', run: function (a) {
        ds.paint(a, 'teacher student a0 a1 a2'); dsAcc(a, false);
      }, wait: 3600 },
      { line: [1], say: 'It also has <b>20,000 real tickets</b> with no labels. Hiring people to label them all would take weeks.', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2'); dsAcc(a, false);
      }, wait: 3200 },
      { line: [3, 4, 6], say: 'So the teacher labels them. 20,000 calls at an example $4 per thousand is a <b>one-off $80</b>.', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1'); dsAcc(a, false);
        ds.say(a, 'n', 'blue', '20,000 ÷ 1,000 × $4 = <b>$' + DS_COST + '</b>, paid once. Running the teacher on 50,000 tickets every month would cost $' + DS_MONTH + ' a month.');
        a.send(ds.id('data'), ds.id('teacher'), 'ticket', 'ok');
      }, wait: 3600 },
      { line: [4, 5], say: 'Keep the teacher’s full <b>probabilities</b>, not just its top answer. “70% Billing, 20% Refund” tells the student which classes look alike.', run: function (a) {
        ds.paint(a, DS_TOP + ' s0 s1 s2 hard a0 a1 a2', 'w1'); dsSoft(a, true); dsAcc(a, false);
      }, wait: 3800 },
      { line: [8, 9, 10, 11, 13], say: 'Train the student to match those <b>soft labels</b>: the loss is the cross-entropy between the teacher’s and the student’s probabilities.', run: function (a) {
        ds.paint(a, DS_TOP + ' s0 s1 s2 a0 a1 a2 n', 'w1 w2'); dsSoft(a, true); dsAcc(a, false);
        ds.say(a, 'n', 'purple', 'Loss is lowest (here <b>' + DS_LOSS.toFixed(2) + '</b>) when the student copies 0.70 / 0.20 / 0.10 exactly.');
        a.send(ds.id('teacher'), ds.id('student'), 'soft labels', 'ok');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Test on <b>1,000 tickets labelled by people</b> that neither model trained on. The student jumps from 71% to <b>92%</b>, close to the teacher’s 95%.', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'n', 'green', 'Only 3 points behind the teacher, on a model small enough for one office box.');
      }, wait: 3800 },
      { line: [13], say: 'The student answers in about <b>60 ms</b> instead of 900 ms and costs no per-call fee. For high-volume, narrow tasks that is the whole point.', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'n', 'green', 'Latency <b>' + DS.msT + ' → ' + DS.msS + ' ms</b> · no per-call fee · data stays local. The student only knows this one task.');
      }, wait: 3600 },
      { line: [4, 14], say: 'Two warnings. The student copies the teacher’s <b>mistakes</b> too. And some model licences limit using outputs to train other models: check the terms first.', run: function (a) {
        ds.paint(a, DS_TOP + ' warn a0 a1 a2', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'warn', 'red', '<b>Check:</b> teacher errors, licence terms, and a human-labelled test set the teacher never touched.');
      }, wait: 3800 },
      { line: [13, 15], say: 'Distillation turns an expensive general model into a cheap specialist for one job.', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 moral', 'w1 w2'); dsAcc(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. LoRA adapters ======================= */
  var LO = { d: 4096, r: 16, mats: 64, params: 8e9, adam: 16 };
  var LO_FULL = LO.d * LO.d, LO_LORA = 2 * LO.d * LO.r, LO_PCT = LO_LORA / LO_FULL * 100;
  var LO_TRAIN = LO_LORA * LO.mats, LO_FILE = LO_TRAIN * 2 / 1e6;
  var LO_MFULL = LO.params * LO.adam / 1e9, LO_STATES = LO_TRAIN * LO.adam / 1e9;
  var LO_MLORA = LO.params * 2 / 1e9 + LO_STATES, LO_MQ = LO.params * 0.5 / 1e9 + LO_STATES;
  if (LO_FULL !== 16777216 || LO_LORA !== 131072 || LO_PCT !== 0.78125 || LO_TRAIN !== 8388608 || LO_FILE.toFixed(1) !== '16.8' ||
    LO_MFULL !== 128 || LO_MLORA.toFixed(1) !== '16.1' || LO_MQ.toFixed(1) !== '4.1') throw new Error('lora: data drifted');
  var lo = TLM.kit('tlocalmodel-lo-', 'w plus b am n ad m0 m1 m2 moral');
  var loMem = function (a, k) {
    lo.mset(a, 'm0', k >= 1 ? 1 : 0, k >= 1 ? LO_MFULL + ' GB' : '–');
    lo.mset(a, 'm1', k >= 2 ? LO_MLORA / LO_MFULL : 0, k >= 2 ? LO_MLORA.toFixed(1) + ' GB' : '–');
    lo.mset(a, 'm2', k >= 3 ? LO_MQ / LO_MFULL : 0, k >= 3 ? LO_MQ.toFixed(1) + ' GB' : '–');
  };
  var loFrozen = function (a, frozen) {
    lo.tone(a, 'w', frozen ? 'gray' : 'red');
    lo.text(a, 'ws', frozen ? '4096 × 4096 · <b>frozen</b>' : '4096 × 4096 · <b>all 16.8M updated</b>');
  };

  S.push({
    level: 'adv', id: 'lora', title: 'LoRA: Fine-tune a Sliver', pillar: 'Fine-tuning', file: 'lora.py',
    tag: 'LoRA freezes the model and trains two <b>thin matrices</b> beside each weight matrix: under 1% of the numbers, a small file, and a single GPU.',
    code: [
      'D, R = 4096, 16            # matrix size, rank',
      'full = D * D               # 16,777,216',
      'lora = D * R + R * D       # B and A: 131,072',
      'print(lora / full)         # 0.0078 = 0.78%',
      '',
      '# full fine-tune: ~16 bytes per parameter',
      '# (weights, grads, optimizer states)',
      'print(8e9 * 16 / 1e9)      # 128 GB',
      '',
      'trainable = lora * 64      # 64 adapted mats',
      'base_fp16 = 8e9 * 2 / 1e9  # 16 GB, frozen',
      'base_int4 = 8e9 * 0.5 / 1e9  # 4 GB (QLoRA)',
      'states = trainable * 16 / 1e9  # 0.13 GB',
      'print(base_fp16 + states)  # 16.1 GB',
      'print(base_int4 + states)  # 4.1 GB',
      'print(trainable * 2 / 1e6) # 16.8 MB file',
      '',
      '# forward: y = W @ x + B @ (A @ x)',
      '# serve: merge W + B @ A, or swap adapters'
    ].join('\n'),
    html:
      lo.I('w', 20, 24, '<div class="hd">W</div><div class="tlocalmodel-sub" id="tlocalmodel-lo-ws"></div>', { w: 210, h: 210, cls: 'card tlocalmodel-lomat gray hidden' }) +
      lo.I('plus', 240, 112, '+', { w: 24, cls: 'tlocalmodel-big hidden' }) +
      lo.I('b', 272, 24, '<div class="hd">B</div><div class="tlocalmodel-sub">4096 × 16</div>', { w: 70, h: 210, cls: 'card tlocalmodel-lomat green hidden' }) +
      lo.I('am', 352, 24, '<div class="hd">A</div><div class="tlocalmodel-sub">16 × 4096</div>', { w: 170, h: 70, cls: 'card tlocalmodel-lomat green hidden' }) +
      lo.note('n', 540, 24, 240) +
      lo.I('ad', 352, 108, '<div class="hd">Many adapters</div><div class="tlocalmodel-sub">legal.lora · support.lora · ja-style.lora · <b>~17 MB each</b></div>', { w: 170, h: 126, cls: 'card purple hidden' }) +
      lo.meter('m0', 20, 258, 760, 'Full fine-tune', { lw: 150, vw: 80, tone: 'red' }) +
      lo.meter('m1', 20, 298, 760, 'LoRA · fp16 base', { lw: 150, vw: 80, tone: 'blue' }) +
      lo.meter('m2', 20, 338, 760, 'QLoRA · 4-bit base', { lw: 150, vw: 80, tone: 'green' }) +
      lo.moral('moral', 392, 'Freeze the model, train a thin adapter: most of the gain for a sliver of the cost'),
    steps: [
      { line: [0, 1], say: 'One weight matrix in one layer: <b>4096 × 4096</b>, about 16.8 million numbers. An 8B model has hundreds of these.', run: function (a) {
        lo.paint(a, 'w n'); loFrozen(a, true); lo.tone(a, 'w', 'blue'); loMem(a, 0);
        lo.say(a, 'n', 'blue', '4096 × 4096 = <b>' + TLM.comma(LO_FULL) + '</b> numbers in this one matrix.');
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'A <b>full fine-tune</b> updates every number. With gradients and optimizer states that is about 16 bytes per parameter: <b>128 GB</b> for an 8B model.', run: function (a) {
        lo.paint(a, 'w n m0 m1 m2'); loFrozen(a, false); loMem(a, 1);
        lo.say(a, 'n', 'red', '8B × 16 bytes = <b>128 GB</b> of GPU memory, before activations. Several large GPUs.');
      }, wait: 3800 },
      { line: [2, 17], say: '<b>LoRA</b> freezes W and adds two thin matrices: B (4096 × 16) and A (16 × 4096). The layer now computes W·x + B·(A·x).', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 1);
        lo.say(a, 'n', 'green', 'Rank <b>r = 16</b>: the change to W is squeezed through 16 numbers. Only B and A learn.');
      }, wait: 3800 },
      { line: [2, 3], say: 'B and A together hold 2 × 4096 × 16 = <b>131,072</b> numbers: <b>0.78%</b> of the matrix they adapt.', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 1);
        lo.say(a, 'n', 'green', TLM.comma(LO_LORA) + ' ÷ ' + TLM.comma(LO_FULL) + ' = <b>' + LO_PCT + '%</b>. Adapt 64 matrices and you train ' + TLM.comma(LO_TRAIN) + ' numbers.');
      }, wait: 3600 },
      { line: [9, 10, 12, 13], say: 'Only those 8.4M numbers need gradients and optimizer states (0.13 GB). The frozen fp16 base is 16 GB: about <b>16.1 GB</b> in all.', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 2);
        lo.say(a, 'n', 'blue', '16 GB base + 0.13 GB of states = <b>' + LO_MLORA.toFixed(1) + ' GB</b>, plus activations. One large GPU instead of several.');
      }, wait: 3800 },
      { line: [11, 14], say: '<b>QLoRA</b> goes further: keep the frozen base in <b>4-bit</b> and train the adapters on top. About <b>4.1 GB</b>, within reach of a desktop GPU.', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'green', '4 GB base + 0.13 GB = <b>' + LO_MQ.toFixed(1) + ' GB</b> (+ activations). Quality is usually close to LoRA on a 16-bit base.');
      }, wait: 3800 },
      { line: [15], say: 'The result is an <b>adapter file</b> of about 17 MB, not a new 16 GB model. One base can carry many adapters: one per customer, task or writing style.', run: function (a) {
        lo.paint(a, 'w plus b am ad n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'purple', '8,388,608 × 2 bytes = <b>' + LO_FILE.toFixed(1) + ' MB</b>. Ship the base once; send small adapters later.');
      }, wait: 3800 },
      { line: [18], say: 'To serve, either <b>merge</b> B·A into W (no extra cost per token) or keep adapters separate and <b>swap</b> them per request. Train on a few hundred to a few thousand clean examples.', run: function (a) {
        lo.paint(a, 'w plus b am ad n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'amber', 'Data quality beats quantity. Keep a test set from real cases, and compare against the base model with a good prompt first.');
      }, wait: 4000 },
      { line: [2, 18], say: 'LoRA is how small teams fine-tune local models on ordinary hardware.', run: function (a) {
        lo.paint(a, 'w plus b am ad m0 m1 m2 moral'); loFrozen(a, true); loMem(a, 3);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. KV cache and serving many users ======================= */
  var KV = { layers: 32, heads: 8, dim: 128, bytes: 2, ctx: 8192, gpu: 24, weights: 8, runtime: 2, single: 40, batch: 16, each: 32 };
  var GIB = Math.pow(2, 30);
  var KV_TOK = 2 * KV.layers * KV.heads * KV.dim * KV.bytes;
  var kvUser = function (ctx, bytes) { return 2 * KV.layers * KV.heads * KV.dim * bytes * ctx / GIB; };
  var KV_FREE = KV.gpu - KV.weights - KV.runtime;
  var KV_U8K = Math.floor(KV_FREE / kvUser(8192, 2)), KV_U2K = Math.floor(KV_FREE / kvUser(2048, 2)), KV_UQ = Math.floor(KV_FREE / kvUser(8192, 1));
  if (KV_TOK !== 131072 || kvUser(8192, 2) !== 1 || KV_FREE !== 14 || KV_U8K !== 14 || KV_U2K !== 56 || KV_UQ !== 28 ||
    KV.batch * KV.each !== 512) throw new Error('kv-cache: data drifted');
  var KV_F = ['2 · K and V', '× 32 layers', '× 8 KV heads', '× 128 dims', '× 2 bytes'];
  var kv = TLM.kit('tlocalmodel-kv-', 'f0 f1 f2 f3 f4 fr gh gpu lg n cnt b0 b1 moral');
  var KVP = 'tlocalmodel-kv-', KV_W = 760;
  var kvGpu = function (a, kvGb, label) {
    TLM.stackSet(a, KVP, 'gpu', KV_W, KV.gpu, [[KV.weights, 'blue'], [KV.runtime, 'gray'], [kvGb, 'purple']]);
    kv.text(a, 'lgt', '<b class="tlocalmodel-kvb">■</b> weights ' + KV.weights + ' GiB · <b class="tlocalmodel-kvg">■</b> runtime ' + KV.runtime + ' GiB · <b class="tlocalmodel-kvp">■</b> KV cache ' + label);
  };
  var kvCount = function (a, n, sub) { kv.text(a, 'cntv', String(n)); kv.text(a, 'cnts', sub); };
  var KV_FORM = 'f0 f1 f2 f3 f4 fr';

  S.push({
    level: 'adv', id: 'kv-cache', title: 'KV Cache: Serving Many Users', pillar: 'Serving', file: 'kv_budget.py',
    tag: 'Every conversation keeps a <b>KV cache</b> that grows with its length. On a shared server, that cache, not the weights, decides how many users fit.',
    code: [
      'LAYERS, KV_HEADS, HEAD_DIM = 32, 8, 128',
      'BYTES = 2                    # fp16 cache',
      'per_tok = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES',
      'print(per_tok)               # 131072 = 128 KiB',
      'GiB = 2 ** 30',
      'user = per_tok * 8192 / GiB  # 1.0 GiB at 8k',
      'free = 24 - 8 - 2            # GPU-weights-runtime',
      'print(free // user)          # 14 users',
      'print(free // (per_tok * 2048 / GiB))   # 56',
      'print(free // (per_tok / 2 * 8192 / GiB))  # 28',
      '',
      '# batching: one weight read serves the batch',
      'single = 40                  # tok/s, one user',
      'batch, each = 16, 32         # tok/s per user',
      'print(batch * each)          # 512 tok/s total'
    ].join('\n'),
    html:
      KV_F.map(function (t, i) {
        return kv.I('f' + i, 20 + i * 120, 20, t, { w: 112, h: 40, cls: 'tlocalmodel-kvf hidden' });
      }).join('') +
      kv.I('fr', 624, 20, '<span>= <b>128 KiB</b> / token</span>', { w: 156, h: 40, cls: 'tlocalmodel-kvf tlocalmodel-kvr hidden' }) +
      kv.I('gh', 20, 84, 'GPU · 24 GiB', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(KVP, 'gpu', 20, 108, KV_W, 40, 3) +
      kv.I('lg', 20, 156, '<span id="tlocalmodel-kv-lgt"></span>', { w: KV_W, cls: 'tlocalmodel-sub hidden' }) +
      kv.note('n', 20, 190, 480) +
      kv.I('cnt', 520, 186, '<div class="hd">Users that fit</div><div class="tlocalmodel-big" id="tlocalmodel-kv-cntv">0</div><div class="tlocalmodel-sub" id="tlocalmodel-kv-cnts"></div>', { w: 260, h: 96, cls: 'card purple hidden' }) +
      kv.meter('b0', 20, 300, 760, 'One user', { lw: 150, vw: 130, tone: 'amber' }) +
      kv.meter('b1', 20, 340, 760, 'Batch of 16', { lw: 150, vw: 130, tone: 'green' }) +
      kv.moral('moral', 392, 'Budget the KV cache: context length × users decides what a server can carry'),
    steps: [
      { line: [0], say: 'To write each token, attention looks back at every earlier token. So the model keeps their <b>keys and values</b> in memory, in every layer: the <b>KV cache</b>.', run: function (a) {
        kv.paint(a, KV_FORM.replace(' fr', '') + ' n');
        kv.say(a, 'n', 'purple', 'Without the cache, every new token would re-read the whole conversation. With it, the cache grows by one entry per token.');
      }, wait: 3800 },
      { line: [0, 1, 2, 3], say: 'Its size per token: 2 (K and V) × 32 layers × 8 KV heads × 128 dims × 2 bytes = <b>131,072 bytes</b>, or 128 KiB.', run: function (a) {
        kv.paint(a, KV_FORM + ' n');
        kv.say(a, 'n', 'purple', '2 × 32 × 8 × 128 × 2 = <b>' + TLM.comma(KV_TOK) + ' B</b> = 128 KiB for every token of every conversation.');
      }, wait: 3800 },
      { line: [4, 5], say: 'One user with an <b>8,192-token</b> conversation: 128 KiB × 8,192 = exactly <b>1 GiB</b> of cache.', run: function (a) {
        kv.paint(a, KV_FORM + ' n');
        kv.say(a, 'n', 'blue', '131,072 × 8,192 = 2³⁰ bytes = <b>1 GiB</b> per full-length conversation.');
      }, wait: 3400 },
      { line: [6], say: 'A 24 GiB GPU holds the 8 GiB of weights and 2 GiB of runtime. That leaves <b>14 GiB</b> for everybody’s KV cache.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n'); kvGpu(a, 0, '0 GiB');
        kv.say(a, 'n', 'blue', '24 − 8 − 2 = <b>' + KV_FREE + ' GiB</b> free for caches.');
      }, wait: 3400 },
      { line: [7], say: 'At 1 GiB each, <b>14 users</b> at full 8k context fill it. User 15 has to wait, or the server runs out of memory.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '14 × 1 GiB'); kvCount(a, KV_U8K, 'at 8k context, fp16 cache');
        kv.say(a, 'n', 'red', 'The weights are shared by everyone; the cache is <b>per user</b>. It is the cache that runs out.');
      }, wait: 3600 },
      { line: [8], say: 'Cap the context at <b>2,048 tokens</b> and each user needs a quarter: <b>56 users</b>. Most chats are short; set the limit from real usage.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '56 × 0.25 GiB'); kvCount(a, KV_U2K, 'at 2k context, fp16 cache');
        kv.say(a, 'n', 'amber', '14 ÷ 0.25 = <b>' + KV_U2K + '</b>. Good servers allocate cache in small pages as a chat grows, not the maximum up front.');
      }, wait: 3800 },
      { line: [9], say: 'Or store the cache in <b>8-bit</b>: half the bytes, so <b>28 users</b> at full 8k context, usually with little quality loss. Test it on your own cases.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, 'at 8k context, 8-bit cache');
        kv.say(a, 'n', 'green', 'BYTES = 1 → 0.5 GiB per user → <b>' + KV_UQ + '</b> users.');
      }, wait: 3800 },
      { line: [11, 12, 13, 14], say: '<b>Batching:</b> decoding is limited by reading weights, and one read can serve many users at once. 16 users get 32 tokens per second <b>each</b>: 512 in total.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg cnt b0 b1'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, 'at 8k context, 8-bit cache');
        kv.mset(a, 'b0', KV.single / 512, KV.single + ' tok/s total');
        kv.mset(a, 'b1', 1, KV.batch * KV.each + ' tok/s total');
      }, wait: 4000 },
      { line: [7, 14], say: 'Size a server by its cache budget and its batch, not by the weights alone.', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg cnt b0 b1 moral'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, 'at 8k context, 8-bit cache');
        kv.mset(a, 'b0', KV.single / 512, KV.single + ' tok/s total');
        kv.mset(a, 'b1', 1, KV.batch * KV.each + ' tok/s total');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'distillation': {
      facts: [
        ['Teacher / student', 'A large, accurate model produces training targets for a smaller model.'],
        ['Soft labels', 'The teacher’s full probability for each class, which carries more information than the top answer alone.'],
        ['Synthetic data', 'Examples or answers generated by a model; useful, but they carry the generator’s errors and style.'],
        ['Held-out test set', 'Human-labelled cases used in neither the teacher’s prompts nor the student’s training.']
      ],
      pitfalls: [
        'Testing the student on teacher-labelled data: it measures copying, not correctness.',
        'Ignoring licence terms that restrict training on a model’s outputs.',
        'Distilling a broad skill into a tiny model: students do best on one narrow task.'
      ],
      uses: [
        'Ticket routing, intent detection and field extraction at high volume.',
        'On-device models for phones and kiosks trained from a cloud model’s answers.',
        'Cutting cost and latency once a prototype on a large model has proven the task.'
      ],
      interview: [
        { q: 'Why use soft labels instead of the teacher’s top answer?', a: 'Probabilities show how confident the teacher was and which classes are similar, so the student learns more per example and generalises better.' },
        { q: 'How do you know the student is good enough?', a: 'Measure it on a human-labelled test set that neither model saw, per category and language, against the bar the business set. Compare with the teacher on the same set.' }
      ]
    },
    'lora': {
      facts: [
        ['LoRA', 'Low-rank adaptation: train small matrices B and A whose product is added to a frozen weight matrix.'],
        ['Rank r', 'The inner size of B·A; common values are 8–64. Higher rank = more capacity and more parameters.'],
        ['QLoRA', 'LoRA trained on top of a base model stored in 4-bit, cutting memory further.'],
        ['Merging', 'Adding B·A into W after training, so serving costs the same as the base model.']
      ],
      pitfalls: [
        'Fine-tuning before trying a better prompt, examples or retrieval.',
        'Training on a few hundred messy examples and teaching the model the mess.',
        'Forgetting to evaluate the base model on the same test set, so no one knows the gain.'
      ],
      uses: [
        'Teaching a small model a company’s output format, tone or vocabulary.',
        'One shared base model with an adapter per customer or per task.',
        'Improving a near-miss task (for example 91% vs a 95% bar) on modest hardware.'
      ],
      interview: [
        { q: 'Why does LoRA need so much less memory than a full fine-tune?', a: 'Gradients and optimizer states are kept only for the small adapter matrices, under 1% of the parameters; the base weights are frozen and can even be stored in 4-bit.' },
        { q: 'When would you merge the adapter and when keep it separate?', a: 'Merge when one adapter is used for all traffic, so there is no extra cost per token. Keep separate when many adapters share one base and you pick one per request.' }
      ]
    },
    'kv-cache': {
      facts: [
        ['KV cache', 'Stored keys and values of past tokens per layer, so each new token does not recompute the whole context.'],
        ['Bytes per token', '2 × layers × KV heads × head dim × bytes per value.'],
        ['Grouped-query attention', 'Several query heads share one KV head, so fewer KV heads means a smaller cache.'],
        ['Continuous batching', 'A server adds and removes requests from the running batch at every step, keeping the GPU busy.']
      ],
      pitfalls: [
        'Sizing a server by the weights only and running out of memory under load.',
        'Allowing the maximum context for every request when most are short.',
        'Measuring speed with one user and promising it for fifty.'
      ],
      uses: [
        'Choosing the context limit and concurrency for an internal chat server.',
        'Deciding between more GPU memory, a shorter context or an 8-bit cache.',
        'Explaining why a server slows down when many long chats run at once.'
      ],
      interview: [
        { q: 'How much KV cache does a 32-layer model with 8 KV heads of size 128 need per token in fp16?', a: '2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes, 128 KiB. An 8k-token conversation needs 1 GiB.' },
        { q: 'Why does batching raise total throughput?', a: 'Decoding is limited by reading the weights. One read can be used for every request in the batch, so total tokens per second rises a lot, while each user’s speed drops a little.' }
      ]
    }
  });
})();
