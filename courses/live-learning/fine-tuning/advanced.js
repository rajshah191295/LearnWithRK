/* Fine-Tuning track — advanced lessons (builder B): QLoRA & memory math, evaluating a fine-tune,
 * synthetic data. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: advanced.css (every class and id prefixed ftn-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f1 = function (v) { return v.toFixed(1); };
  var f2 = function (v) { return v.toFixed(2); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. QLoRA & memory math ======================= */
  /* A 7B model on one 24 GB GPU. Bytes per parameter while training; GB = 10^9 bytes. */
  var QM_GB = 1e9, QM_ACT = 4, QM_GPU = 24;        /* activations (GB, assumed) and GPU memory */
  var QM_BPP = [['weight (fp16)', 2], ['gradient (fp16)', 2], ['fp32 master copy', 4], ['Adam m + v (fp32)', 8]];
  var QM_FULL = sum(QM_BPP.map(function (b) { return b[1]; }));      /* 16 B per trained param */
  var qmAdapter = function (r, d, mats, L) { return r * (d + d) * mats * L; };
  var qmModel = function (params, d, L) {
    var A = qmAdapter(16, d, 4, L), ad = A * QM_FULL / QM_GB, P = params / QM_GB;
    return {
      A: A, ad: ad,
      full: { w: P * 2, g: P * 2, o: P * 12, d: 0, x: QM_ACT },
      lora: { w: P * 2, g: 0, o: 0, d: ad, x: QM_ACT },
      qlora: { w: P * 0.5, g: 0, o: 0, d: ad, x: QM_ACT }
    };
  };
  var QM = qmModel(7e9, 4096, 32), QM13 = qmModel(13e9, 5120, 40);
  var QM_KEYS = ['full', 'lora', 'qlora'], QM_SEGS = ['w', 'g', 'o', 'd', 'x'];
  var qmTot = function (m, k) { return sum(QM_SEGS.map(function (s) { return m[k][s]; })); };
  var QM_T = QM_KEYS.map(function (k) { return qmTot(QM, k); });
  var QM_T13 = [qmTot(QM13, 'lora'), qmTot(QM13, 'qlora')];
  if (QM_FULL !== 16 || QM.A !== 16777216 || f1(QM_T[0]) !== '116.0' || f1(QM_T[1]) !== '18.3' || f1(QM_T[2]) !== '7.8' ||
    f2(QM.ad) !== '0.27' || (100 * QM.A / 7e9).toFixed(2) !== '0.24' || f1(QM_T13[0]) !== '30.4' || f1(QM_T13[1]) !== '10.9' ||
    QM_T[0] <= QM_GPU || QM_T[1] > QM_GPU || QM_T13[0] <= QM_GPU || QM_T13[1] > QM_GPU) throw new Error('qlora-memory: data');

  /* bar geometry: label 120 px + gap 8, then a 540 px track for 0–120 GB */
  var QM_X = 20, QM_X0 = QM_X + 128, QM_PX = 540 / 120;
  var QM_Y = function (i) { return 52 + i * 48; };
  var QM_NAMES = ['full fine-tune', 'LoRA', 'QLoRA'];
  var qmSeg = function (a, i, keys) {
    var m = QM[QM_KEYS[i]];
    QM_SEGS.forEach(function (s) {
      var on = keys.indexOf(s) !== -1 && m[s] > 0;
      a.css('ftn-b-qm-' + i + s, 'width', on ? Math.max(3, Math.round(m[s] * QM_PX)) + 'px' : '0px');
    });
    var tot = sum(keys.map(function (s) { return m[s]; }));
    a.set('ftn-b-qm-' + i + 'v', f1(tot) + ' GB');
  };
  var qmFit = function (a, i) { tone(a, 'ftn-b-qm-r' + i, QM_T[i] <= QM_GPU ? 'green' : 'red'); };
  var QM_CARDS = ['ftn-b-qm-ad', 'ftn-b-qm-q4', 'ftn-b-qm-13', 'ftn-b-qm-tr'];
  var qmCard = function (a, k) { a.hide(QM_CARDS); if (k) a.show(k); };
  var qmBpp = ids('ftn-b-qm-b', QM_BPP.length);

  S.push({
    level: 'adv', id: 'qlora-memory', title: 'QLoRA & Memory Math', pillar: 'Memory', file: 'memory_math.py',
    tag: 'Count the <b>bytes per parameter</b> before you rent a GPU: full fine-tuning needs ~16, LoRA freezes the base at 2, QLoRA stores it in <b>4 bits</b>.',
    code: [
      'P = 7_000_000_000         # base params',
      'GB = 1e9',
      'ACT = 4 * GB              # activations',
      '',
      '# bytes per param: weight, grad,',
      '# fp32 master copy, Adam m + v',
      'FULL = 2 + 2 + 4 + 8      # = 16',
      'LORA_BASE = 2             # frozen fp16',
      'QLORA_BASE = 0.5          # frozen 4-bit',
      '',
      'def lora_params(r, d=4096, mats=4, L=32):',
      '    return r * (d + d) * mats * L',
      '',
      'A = lora_params(16)       # 16.8M trainable',
      'full = P * FULL + ACT',
      'lora = P * LORA_BASE + A * FULL + ACT',
      'qlora = P * QLORA_BASE + A * FULL + ACT',
      '',
      'for name, b in [("full", full),',
      '                ("lora", lora),',
      '                ("qlora", qlora)]:',
      '    fits = b <= 24 * GB',
      '    print(name, round(b / GB, 1), fits)',
      '# full 116.0 False · lora 18.3 True',
      '# qlora 7.8 True'
    ].join('\n'),
    html: svg() +
      I('ftn-b-qm-m', 420, 6, 'model: <b>7B parameters</b>', { cls: 'chip blue hidden' }) +
      I('ftn-b-qm-gc', 612, 6, 'GPU: <b>' + QM_GPU + ' GB</b>', { cls: 'chip red hidden' }) +
      I('ftn-b-qm-gpu', QM_X0 + Math.round(QM_GPU * QM_PX) - 1, 44, '<span>' + QM_GPU + ' GB GPU</span>', { w: 2, h: 146, cls: 'ftn-b-gpu hidden' }) +
      QM_NAMES.map(function (n, i) {
        return I('ftn-b-qm-r' + i, QM_X, QM_Y(i), '<span class="ftn-b-bl">' + n + '</span><span class="ftn-b-trk">' +
          QM_SEGS.map(function (s) { return '<i class="ftn-b-s' + s + '" id="ftn-b-qm-' + i + s + '"></i>'; }).join('') +
          '</span><b class="ftn-b-bv" id="ftn-b-qm-' + i + 'v"></b>', { w: 760, h: 38, cls: 'ftn-b-row gray hidden' });
      }).join('') +
      I('ftn-b-qm-key', 148, 196, [['w', 'base weights'], ['g', 'gradients'], ['o', 'fp32 copy + Adam'], ['d', 'adapters (trained)'], ['x', 'activations']].map(function (k) {
        return '<span class="ftn-b-key"><i class="ftn-b-s' + k[0] + '"></i>' + k[1] + '</span>';
      }).join(''), { w: 620, cls: 'hidden' }) +
      I('ftn-b-qm-bp', 20, 226, '<div class="hd">bytes per trained parameter</div>' +
        QM_BPP.map(function (b, j) {
          return '<div class="ftn-b-kv hidden" id="ftn-b-qm-b' + j + '"><i>' + b[0] + '</i><b>' + b[1] + ' B</b></div>';
        }).join('') +
        '<div class="ftn-b-kv ftn-b-tot hidden" id="ftn-b-qm-bt"><i>total × 7B params</i><b>' + QM_FULL + ' B → ' + fmt(7 * QM_FULL) + ' GB</b></div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('ftn-b-qm-ad', 410, 226, '<div class="hd">LoRA adapters · rank r = 16</div>' +
        '<div class="ftn-b-eq">per matrix: r × (d + d) = 16 × 8,192</div>' +
        '<div class="ftn-b-eq">× 4 matrices × 32 layers = <b>' + (QM.A / 1e6).toFixed(1) + 'M</b></div>' +
        '<div class="ftn-b-eq">= ' + (100 * QM.A / 7e9).toFixed(2) + '% of 7B · ×16 B = <b>' + f2(QM.ad) + ' GB</b></div>' +
        '<div class="ftn-b-p">Only these get gradients and Adam states. The 7B base is <b>frozen</b>: 2 B each, nothing else.</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('ftn-b-qm-q4', 410, 226, '<div class="hd">QLoRA: keep the frozen base in 4 bits</div>' +
        '<div class="ftn-b-eq">7B × 0.5 B = <b>' + f1(QM.qlora.w) + ' GB</b> (was ' + f1(QM.lora.w) + ' GB)</div>' +
        '<div class="ftn-b-p">Each layer is turned back into 16-bit numbers only while it is used. Gradients flow <b>through</b> the 4-bit base into the 16-bit adapters.</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('ftn-b-qm-13', 410, 226, '<div class="hd">same 24 GB GPU · a 13B model</div>' +
        '<div class="field ftn-b-bad"><i>LoRA · 26 + ' + f2(QM13.ad) + ' + 4</i><b>' + f1(QM_T13[0]) + ' GB ✗</b></div>' +
        '<div class="field ftn-b-good"><i>QLoRA · 6.5 + ' + f2(QM13.ad) + ' + 4</i><b>' + f1(QM_T13[1]) + ' GB ✓</b></div>' +
        '<div class="ftn-b-p">Activations kept at 4 GB to compare like for like.</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('ftn-b-qm-tr', 410, 226, '<div class="hd">before you press “train”</div>' +
        '<div class="ftn-b-li">Activations grow with <b>batch × sequence length</b>: use gradient checkpointing or a smaller batch.</div>' +
        '<div class="ftn-b-li">QLoRA steps are <b>slower</b>: the base is de-quantised again and again.</div>' +
        '<div class="ftn-b-li">A 4-bit base is close, not identical: check quality on <b>your eval</b>.</div>',
        { w: 370, cls: 'card gray hidden' }) +
      moral('ftn-b-qm-moral', 404, 'Count bytes per parameter before you rent a GPU'),
    steps: [
      { line: [0, 1, 2], say: 'A <b>7B</b>-parameter model and one <b>24 GB</b> GPU. Will fine-tuning fit? Count the bytes.', run: function (a) {
        a.show('ftn-b-qm-m ftn-b-qm-gc ftn-b-qm-gpu');
        a.show(ids('ftn-b-qm-r', 3));
        range(3).forEach(function (i) { qmSeg(a, i, []); a.text('ftn-b-qm-' + i + 'v', ''); });
      }, wait: 2600 },
      { line: [4, 6], say: 'The weights alone, in 16-bit: 2 bytes × 7B = <b>' + f1(QM.full.w) + ' GB</b>. That already fits — but training needs more.', run: function (a) {
        a.show('ftn-b-qm-key ftn-b-qm-bp'); a.show('ftn-b-qm-b0');
        qmSeg(a, 0, ['w']);
      }, wait: 2800 },
      { line: [4, 5, 6, 14], say: 'Full fine-tuning also keeps a gradient, an fp32 copy and two Adam numbers for <b>every</b> weight: 16 B per parameter = 112 GB, plus activations = <b>' + f1(QM_T[0]) + ' GB</b>.', run: function (a) {
        a.show('ftn-b-qm-bp'); a.show(qmBpp); a.show('ftn-b-qm-bt');
        qmSeg(a, 0, QM_SEGS); qmFit(a, 0);
      }, wait: 3600 },
      { line: [10, 11, 13], say: '<b>LoRA</b> freezes the base and trains small adapters on 4 attention matrices per layer: <b>' + (QM.A / 1e6).toFixed(1) + 'M</b> parameters, ' +
        (100 * QM.A / 7e9).toFixed(2) + '% of the model.', run: function (a) {
        qmCard(a, 'ftn-b-qm-ad');
      }, wait: 3200 },
      { line: [7, 15], say: 'Frozen base 14 GB + adapters ' + f2(QM.ad) + ' GB + activations 4 GB = <b>' + f1(QM_T[1]) + ' GB</b>. It fits on the 24 GB card.', run: function (a) {
        qmCard(a, 'ftn-b-qm-ad');
        qmSeg(a, 1, QM_SEGS); qmFit(a, 1);
      }, wait: 3000 },
      { line: [8, 16], say: '<b>QLoRA</b> stores the frozen base in 4 bits (0.5 B each): 3.5 GB. The adapters stay 16-bit. Total <b>' + f1(QM_T[2]) + ' GB</b>.', run: function (a) {
        qmCard(a, 'ftn-b-qm-q4');
        qmSeg(a, 2, QM_SEGS); qmFit(a, 2);
      }, wait: 3400 },
      { line: [18, 19, 20, 21, 22, 23, 24], say: 'Where it really matters: a <b>13B</b> model. LoRA needs ' + f1(QM_T13[0]) + ' GB and does not fit; QLoRA needs <b>' + f1(QM_T13[1]) + ' GB</b> and does.', run: function (a) {
        qmCard(a, 'ftn-b-qm-13');
      }, wait: 3400 },
      { line: [2], say: 'Activations were a guess. They grow with batch size and sequence length — and QLoRA trades memory for <b>speed</b>.', run: function (a) {
        qmCard(a, 'ftn-b-qm-tr');
      }, wait: 3400 },
      { line: [21, 22], say: 'Bytes per parameter × parameters + activations: a 30-second sum that decides the hardware.', run: function (a) {
        a.show('ftn-b-qm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Evaluating a fine-tune ======================= */
  var EF = { n: 200, leak: 30, baseAll: 142, ftAll: 176, baseLeak: 22, ftLeak: 30, wins: 32, losses: 6 };
  EF.clean = EF.n - EF.leak;
  EF.baseC = EF.baseAll - EF.baseLeak; EF.ftC = EF.ftAll - EF.ftLeak;
  EF.both = EF.baseC - EF.losses; EF.none = EF.clean - EF.both - EF.losses - EF.wins;
  var EF_ACC = { bA: EF.baseAll / EF.n, fA: EF.ftAll / EF.n, bC: EF.baseC / EF.clean, fC: EF.ftC / EF.clean };
  var efGain = function (b, f) { return '+' + (100 * (f - b)).toFixed(1) + ' pts'; };
  var EF_SK = ['summaries', 'JSON format', 'safe refusals', 'arithmetic'];
  var EF_RB = [44, 47, 48, 38], EF_RF = [43, 47, 41, 35], EF_RN = 50, EF_MAX = 0.03;
  var EF_DROP = EF_RB.map(function (b, i) { return (b - EF_RF[i]) / EF_RN; });
  var EF_FAIL = range(EF_SK.length).filter(function (i) { return EF_DROP[i] > EF_MAX; });
  var EF_PROMPT = ['Where is my  ORDER #1182?', 'where is my order #1182?'];
  var efNorm = function (t) { return t.toLowerCase().split(/\s+/).filter(Boolean).join(' '); };
  if (EF.clean !== 170 || EF.baseC !== 120 || EF.ftC !== 146 || EF.ftC !== EF.baseC + EF.wins - EF.losses || EF.none !== 18 ||
    pc1(EF_ACC.bA) !== '71.0%' || pc1(EF_ACC.fA) !== '88.0%' || pc1(EF_ACC.bC) !== '70.6%' || pc1(EF_ACC.fC) !== '85.9%' ||
    efGain(EF_ACC.bA, EF_ACC.fA) !== '+17.0 pts' || efGain(EF_ACC.bC, EF_ACC.fC) !== '+15.3 pts' ||
    EF_FAIL.join() !== '2,3' || efNorm(EF_PROMPT[0]) !== efNorm(EF_PROMPT[1])) throw new Error('eval-finetune: data');

  var efReg = function (a, judged) {
    a.show('ftn-b-ef-rg');
    EF_SK.forEach(function (s, i) {
      a.text('ftn-b-ef-g' + i + 'd', judged ? (EF_DROP[i] > 0 ? '−' : '') + Math.round(100 * EF_DROP[i]) + ' pts' : '');
      tone(a, 'ftn-b-ef-g' + i, judged ? (EF_DROP[i] > EF_MAX ? 'red' : 'green') : 'gray');
    });
  };
  var efClean = function (a) {
    a.text('ftn-b-ef-bc', pc1(EF_ACC.bC)); a.text('ftn-b-ef-fc', pc1(EF_ACC.fC)); a.text('ftn-b-ef-gc', efGain(EF_ACC.bC, EF_ACC.fC));
    a.add('ftn-b-ef-ba ftn-b-ef-fa ftn-b-ef-ga', 'ftn-b-strike');
  };

  S.push({
    level: 'adv', id: 'eval-finetune', title: 'Evaluating a Fine-Tune', pillar: 'Evaluation', file: 'eval_ft.py',
    tag: 'A fine-tune is only better if it wins on <b>clean held-out data</b> against a prompted baseline — and does not lose the skills it already had.',
    code: [
      'def acc(model, items):',
      '    ok = [model(x) == y for x, y in items]',
      '    return sum(ok) / len(ok)',
      '',
      'def norm(t):',
      '    return " ".join(t.lower().split())',
      '',
      'seen = {norm(x) for x, _ in train}',
      'clean = [(x, y) for x, y in task_eval',
      '         if norm(x) not in seen]   # 170',
      'print(acc(base, clean))            # 0.706',
      'print(acc(ft, clean))              # 0.859',
      '',
      'pairs = [(base(x) == y, ft(x) == y)',
      '         for x, y in clean]',
      'wins = pairs.count((False, True))  # 32',
      'losses = pairs.count((True, False)) # 6',
      '',
      'MAX_DROP = 0.03',
      'for skill, items in regression.items():',
      '    drop = acc(base, items) - acc(ft, items)',
      '    if drop > MAX_DROP:',
      '        print("FAIL", skill, round(drop, 2))'
    ].join('\n'),
    html: svg() +
      I('ftn-b-ef-s0', 20, 12, '<div class="hd">train</div><div class="ftn-b-p">1,200 support replies</div>', { w: 236, cls: 'card gray hidden' }) +
      I('ftn-b-ef-s1', 278, 12, '<div class="hd">task eval · held out</div><div class="ftn-b-p">' + EF.n + ' questions, never trained on</div>', { w: 236, cls: 'card blue hidden' }) +
      I('ftn-b-ef-s2', 536, 12, '<div class="hd">regression suite</div><div class="ftn-b-p">' + EF_SK.length + ' general skills × ' + EF_RN + '</div>', { w: 236, cls: 'card purple hidden' }) +
      I('ftn-b-ef-sc', 20, 96, '<div class="hd">task accuracy</div><div class="ftn-b-tb3"><em></em><em>all ' + EF.n + '</em><em>clean ' + EF.clean + '</em>' +
        '<i>base + prompt</i><b id="ftn-b-ef-ba">–</b><b id="ftn-b-ef-bc">–</b>' +
        '<i>fine-tuned</i><b id="ftn-b-ef-fa">–</b><b id="ftn-b-ef-fc">–</b>' +
        '<i>gain</i><b id="ftn-b-ef-ga">–</b><b class="ftn-b-gn" id="ftn-b-ef-gc">–</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('ftn-b-ef-pr', 20, 246, '<div class="hd">paired · same ' + EF.clean + ' clean items</div><div class="ftn-b-tb3 ftn-b-pair"><em></em><em>fine-tune ✓</em><em>fine-tune ✗</em>' +
        '<i>base ✓</i><b>' + EF.both + '</b><b class="ftn-b-bad" id="ftn-b-ef-pl">' + EF.losses + ' losses</b>' +
        '<i>base ✗</i><b class="ftn-b-good" id="ftn-b-ef-pw">' + EF.wins + ' wins</b><b>' + EF.none + '</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('ftn-b-ef-lk', 410, 96, '<div class="hd">leak check · ' + EF.leak + ' of ' + EF.n + ' seen in training</div>' +
        '<div class="ftn-b-li">train: <code>' + EF_PROMPT[0] + '</code></div><div class="ftn-b-li">eval: <code>' + EF_PROMPT[1] + '</code></div>' +
        '<div class="ftn-b-p">Same text after lower-case + spaces. The model may simply <b>remember</b> these answers.</div>', { w: 370, cls: 'card red hidden' }) +
      I('ftn-b-ef-rg', 410, 96, '<div class="hd">regression · base → fine-tuned (of ' + EF_RN + ')</div>' +
        EF_SK.map(function (s, i) {
          return '<div class="field ftn-b-rr gray" id="ftn-b-ef-g' + i + '"><i>' + s + '</i><span>' + EF_RB[i] + ' → ' + EF_RF[i] + '</span><b id="ftn-b-ef-g' + i + 'd"></b></div>';
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      I('ftn-b-ef-vd', 410, 284, '<div class="hd">verdict · not yet</div>' +
        '<div class="ftn-b-li">Mix 10–20% general examples back in, or lower the learning rate.</div>' +
        '<div class="ftn-b-li">Re-train, then run the <b>same</b> gate: clean task set + regression suite.</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('ftn-b-ef-moral', 404, 'Clean held-out wins, and nothing important lost'),
    steps: [
      { line: [7, 8], say: 'Three separate sets: <b>train</b>, a <b>held-out</b> task eval, and a <b>regression suite</b> of skills the model must keep.', run: function (a) {
        a.show('ftn-b-ef-s0 ftn-b-ef-s1 ftn-b-ef-s2');
      }, wait: 2800 },
      { line: [0, 1, 2], say: 'Compare against the honest baseline — the base model with a good prompt — not the raw base. ' + pc1(EF_ACC.bA) + ' → <b>' + pc1(EF_ACC.fA) + '</b>.', run: function (a) {
        a.show('ftn-b-ef-sc');
        a.set('ftn-b-ef-ba', pc1(EF_ACC.bA)); a.set('ftn-b-ef-fa', pc1(EF_ACC.fA)); a.set('ftn-b-ef-ga', efGain(EF_ACC.bA, EF_ACC.fA));
      }, wait: 3000 },
      { line: [4, 5, 7], say: 'Before you celebrate: a <b>leak check</b>. ' + EF.leak + ' eval questions are the same as training ones once you normalise case and spaces.', run: function (a) {
        a.show('ftn-b-ef-lk'); tone(a, 'ftn-b-ef-s0', 'red'); a.add('ftn-b-ef-s0', 'glow');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: 'Score only the ' + EF.clean + ' clean items: ' + pc1(EF_ACC.bC) + ' → <b>' + pc1(EF_ACC.fC) + '</b>. The real gain is ' + efGain(EF_ACC.bC, EF_ACC.fC) + ', not ' + efGain(EF_ACC.bA, EF_ACC.fA) + '.', run: function (a) {
        a.rm('ftn-b-ef-s0', 'glow'); tone(a, 'ftn-b-ef-s0', 'gray');
        efClean(a); a.flash('ftn-b-ef-bc ftn-b-ef-fc ftn-b-ef-gc', 'changed');
      }, wait: 3400 },
      { line: [13, 14, 15, 16], say: 'Pair the answers item by item: <b>' + EF.wins + ' wins</b>, <b>' + EF.losses + ' losses</b>. Read the ' + EF.losses + ' losses — they show what the fine-tune broke.', run: function (a) {
        a.show('ftn-b-ef-pr'); a.add('ftn-b-ef-pl', 'ftn-b-ring');
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'Now the skills it should keep. Run the base and the fine-tune on the regression suite.', run: function (a) {
        a.rm('ftn-b-ef-pl', 'ftn-b-ring');
        a.hide('ftn-b-ef-lk'); efReg(a, false);
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'Any drop over 3 points fails: <b>safe refusals −' + Math.round(100 * EF_DROP[2]) + '</b> and arithmetic −' + Math.round(100 * EF_DROP[3]) + '. The fine-tune <b>forgot</b> some general behaviour.', run: function (a) {
        a.hide('ftn-b-ef-lk'); efReg(a, true);
        if (!a.instant) a.flash(EF_FAIL.map(function (i) { return 'ftn-b-ef-g' + i; }), 'shake');
      }, wait: 3600 },
      { line: [18], say: 'Verdict: <b>not yet</b>. Mix general data back in, re-train, and run the very same gate again.', run: function (a) {
        a.show('ftn-b-ef-vd');
      }, wait: 3200 },
      { line: [9, 20], say: 'Clean held-out data, a prompted baseline, and a regression suite: the three parts of a fair test.', run: function (a) {
        a.show('ftn-b-ef-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Synthetic data, carefully ======================= */
  var SD_SEEDS = 12, SD_GEN = 400;
  var SD_F = [                                 /* filter steps: removed count */
    { k: 'gen', t: 'generated', drop: 0 },
    { k: 'valid', t: 'valid JSON + label', drop: 36 },
    { k: 'dup', t: 'not a near-duplicate', drop: 88 },
    { k: 'len', t: '4–60 words', drop: 20 },
    { k: 'agree', t: 'second labeller agrees', drop: 31 }
  ];
  var SD_LEFT = []; SD_F.reduce(function (n, f) { var m = n - f.drop; SD_LEFT.push(m); return m; }, SD_GEN);
  var SD_KEPT = SD_LEFT[SD_LEFT.length - 1];
  var SD_CL = [['billing', 99], ['shipping', 54], ['returns', 45], ['account', 27]], SD_CAP = 60;
  var SD_CAPPED = SD_CL.map(function (c) { return Math.min(c[1], SD_CAP); });
  var SD_FINAL = sum(SD_CAPPED);
  var SD_SPOT = 40, SD_BAD = [7, 22, 33], SD_GATE = 0.9, SD_REAL = 300;
  var SD_SPOK = (SD_SPOT - SD_BAD.length) / SD_SPOT;
  if (SD_LEFT.join() !== '400,364,276,256,225' || sum(SD_CL.map(function (c) { return c[1]; })) !== SD_KEPT || SD_FINAL !== 186 ||
    pc1(SD_SPOK) !== '92.5%' || SD_SPOK < SD_GATE || Math.round(100 * SD_CL[0][1] / SD_KEPT) !== 44 ||
    Math.round(100 * SD_FINAL / (SD_FINAL + SD_REAL)) !== 38) throw new Error('synthetic-data: data');

  var SD_Y = function (i) { return 58 + i * 44; };
  var SD_W = 180;                              /* bar width for 400 */
  var sdRow = function (a, i) {
    a.show('ftn-b-sd-f' + i);
    a.css('ftn-b-sd-f' + i + 'b', 'width', Math.round(SD_W * SD_LEFT[i] / SD_GEN) + 'px');
    a.text('ftn-b-sd-f' + i + 'v', String(SD_LEFT[i]));
    a.text('ftn-b-sd-f' + i + 'd', SD_F[i].drop ? '−' + SD_F[i].drop : '');
  };
  var sdRows = function (a, n) { range(n).forEach(function (i) { sdRow(a, i); }); };
  var sdBal = function (a, capped) {
    a.show('ftn-b-sd-bl');
    SD_CL.forEach(function (c, i) {
      var v = capped ? SD_CAPPED[i] : c[1];
      a.css('ftn-b-sd-c' + i + 'b', 'width', Math.round(150 * v / 100) + 'px');
      a.text('ftn-b-sd-c' + i + 'v', String(v));
      tone(a, 'ftn-b-sd-c' + i, !capped && c[1] > SD_CAP ? 'red' : 'blue');
    });
    a.text('ftn-b-sd-blt', capped ? 'total <b>' + SD_FINAL + '</b>' : 'total <b>' + SD_KEPT + '</b> · billing ' + Math.round(100 * SD_CL[0][1] / SD_KEPT) + '%');
    if (capped) a.add('ftn-b-sd-bl', 'ftn-b-capon'); else a.rm('ftn-b-sd-bl', 'ftn-b-capon');
  };
  var sdDots = ids('ftn-b-sd-d', SD_SPOT);

  S.push({
    level: 'adv', id: 'synthetic-data', title: 'Synthetic Data, Carefully', pillar: 'Data', file: 'synth.py',
    tag: 'A stronger model can write training examples for you — but most of what it writes must be <b>filtered</b>, balanced and spot-checked by a person.',
    code: [
      'LABELS = {"billing", "shipping",',
      '          "returns", "account"}',
      'cands = teacher(seeds, n=400)  # 12 seeds',
      '',
      'def valid(c):',
      '    return (isinstance(c, dict)',
      '            and c.get("label") in LABELS)',
      '',
      'def key(t):                    # near-dup',
      '    w = sorted(set(t.lower().split()))',
      '    return " ".join(w[:8])',
      '',
      'keep, seen = [], set()',
      'for c in filter(valid, cands):    # -36',
      '    k = key(c["text"])',
      '    if k in seen:                  # -88',
      '        continue',
      '    seen.add(k)',
      '    if 4 <= len(c["text"].split()) <= 60:',
      '        if relabel(c["text"]) == c["label"]:',
      '            keep.append(c)         # 225',
      'keep = cap_per_label(keep, 60)    # 186',
      'check = random.sample(keep, 40)   # human',
      'train = real_train + keep         # 486',
      '# eval set: real tickets only'
    ].join('\n'),
    html: svg() +
      I('ftn-b-sd-seed', 20, 12, '<b>' + SD_SEEDS + '</b> real seed tickets → teacher model → <b>' + SD_GEN + '</b> candidates', { cls: 'chip purple hidden' }) +
      SD_F.map(function (f, i) {
        return I('ftn-b-sd-f' + i, 20, SD_Y(i), '<span class="ftn-b-fl">' + f.t + '</span><span class="ftn-b-ftrk"><i id="ftn-b-sd-f' + i + 'b"></i></span>' +
          '<b class="ftn-b-fv" id="ftn-b-sd-f' + i + 'v"></b><b class="ftn-b-fd" id="ftn-b-sd-f' + i + 'd"></b>', { w: 430, h: 36, cls: 'ftn-b-row ' + (i ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I('ftn-b-sd-ex', 20, 284, '<div class="hd">why so many go</div>' +
        '<div class="ftn-b-li"><b>−36</b> broken JSON, or a label that does not exist</div>' +
        '<div class="ftn-b-li"><b>−88</b> the teacher repeats itself: same words, new order</div>' +
        '<div class="ftn-b-li"><b>−31</b> a second pass gives a different label: unclear text</div>', { w: 430, cls: 'card gray hidden' }) +
      I('ftn-b-sd-mx', 20, 284, '<div class="hd">mix · and keep the eval real</div>' +
        '<div class="field"><i>real + synthetic</i><b>' + SD_REAL + ' + ' + SD_FINAL + ' = ' + (SD_REAL + SD_FINAL) + ' (' + Math.round(100 * SD_FINAL / (SD_FINAL + SD_REAL)) + '% synthetic)</b></div>' +
        '<div class="ftn-b-li">Never put synthetic items in the eval set. Log the teacher model, prompt and date, and check its terms allow training on outputs.</div>',
        { w: 430, cls: 'card green hidden' }) +
      I('ftn-b-sd-bl', 470, 12, '<div class="hd">labels in the kept set</div>' +
        SD_CL.map(function (c, i) {
          return '<div class="ftn-b-cl blue" id="ftn-b-sd-c' + i + '"><span>' + c[0] + '</span><span class="ftn-b-ctrk"><i id="ftn-b-sd-c' + i + 'b"></i></span><b id="ftn-b-sd-c' + i + 'v"></b></div>';
        }).join('') +
        '<div class="ftn-b-capl">dashed line = cap of ' + SD_CAP + ' per label</div>' +
        '<div class="ftn-b-p" id="ftn-b-sd-blt"></div>', { w: 310, cls: 'card blue hidden' }) +
      I('ftn-b-sd-sp', 470, 214, '<div class="hd">human spot check · ' + SD_SPOT + ' random items</div><div class="ftn-b-dots">' +
        range(SD_SPOT).map(function (k) { return '<i class="ftn-b-dot" id="ftn-b-sd-d' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="field"><i>correct</i><b id="ftn-b-sd-spv">–</b></div>', { w: 310, cls: 'card amber hidden' }) +
      moral('ftn-b-sd-moral', 404, 'Generate many, keep few, and check by hand'),
    steps: [
      { line: [0, 1, 2], say: 'Only <b>' + SD_SEEDS + '</b> real labelled tickets. A stronger “teacher” model writes <b>' + SD_GEN + '</b> new ones in the same style.', run: function (a) {
        a.show('ftn-b-sd-seed'); sdRows(a, 1);
      }, wait: 2800 },
      { line: [4, 5, 6, 13], say: 'Filter 1: it must parse, and the label must be one of the four. <b>−' + SD_F[1].drop + '</b>.', run: function (a) {
        sdRows(a, 2); a.show('ftn-b-sd-ex');
      }, wait: 2800 },
      { line: [8, 9, 10, 14, 15, 16, 17], say: 'Filter 2: <b>near-duplicates</b>. Teachers repeat themselves; the same words in a new order count as one. <b>−' + SD_F[2].drop + '</b>.', run: function (a) {
        sdRows(a, 3); a.show('ftn-b-sd-ex');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'Filter 3: sensible length. Filter 4: ask again and drop items whose label <b>changes</b>. ' + SD_KEPT + ' of ' + SD_GEN + ' survive.', run: function (a) {
        sdRows(a, 5); a.show('ftn-b-sd-ex');
        tone(a, 'ftn-b-sd-f4', 'green');
      }, wait: 3200 },
      { line: [21], say: 'The teacher loves easy “billing” tickets: <b>' + Math.round(100 * SD_CL[0][1] / SD_KEPT) + '%</b> of what is left. A model trained on this learns the skew.', run: function (a) {
        sdBal(a, false);
      }, wait: 3000 },
      { line: [21], say: 'Cap each label at ' + SD_CAP + ': <b>' + SD_FINAL + '</b> items. (Better still: write more seeds for the rare “account” label.)', run: function (a) {
        sdBal(a, true);
      }, wait: 3000 },
      { line: [22], say: 'A person checks ' + SD_SPOT + ' random items: <b>' + (SD_SPOT - SD_BAD.length) + ' correct = ' + pc1(SD_SPOK) + '</b>, above the 90% gate. Below it, fix the prompt and regenerate.', run: function (a) {
        a.show('ftn-b-sd-sp');
        sdDots.forEach(function (d, k) { tone(a, d, SD_BAD.indexOf(k) !== -1 ? 'red' : 'green'); });
        a.set('ftn-b-sd-spv', (SD_SPOT - SD_BAD.length) + ' / ' + SD_SPOT + ' = ' + pc1(SD_SPOK));
      }, wait: 3400 },
      { line: [23, 24], say: 'Mix with the real data, and keep the <b>eval set real</b>. A model graded on synthetic data is graded by its own teacher.', run: function (a) {
        a.hide('ftn-b-sd-ex'); a.show('ftn-b-sd-mx');
      }, wait: 3400 },
      { line: [12, 21, 22], say: 'Synthetic data is cheap to make and expensive to trust. The filters are the real work.', run: function (a) {
        a.show('ftn-b-sd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'qlora-memory': {
      facts: [
        ['Full fine-tune memory', '≈ 16 bytes per parameter with Adam and mixed precision: weight, gradient, fp32 copy, two optimizer moments — plus activations'],
        ['LoRA memory', 'Frozen base at 2 bytes per parameter (16-bit) + 16 bytes for each adapter parameter + activations'],
        ['QLoRA', 'The frozen base is stored in a 4-bit format (often NF4) and de-quantised layer by layer; adapters and their gradients stay 16-bit'],
        ['Other levers', 'Gradient checkpointing (recompute activations), smaller batches with gradient accumulation, paged or 8-bit optimizers']
      ],
      pitfalls: [
        'Sizing the GPU from the weights alone — training needs several times more.',
        'Forgetting activations: a long sequence length can use more memory than the adapters and optimizer together.',
        'Assuming a 4-bit base gives identical quality: measure it on your own eval set.'
      ],
      uses: [
        'Choosing between one large GPU, several GPUs, or QLoRA on a single card.',
        'Fine-tuning 7B–13B models on a workstation or a cheap cloud instance.',
        'Estimating cloud cost before a training run (hours × hourly price of the card that fits).'
      ],
      interview: [
        { q: 'Why does full fine-tuning need so much more memory than inference?', a: 'Inference only needs the weights (plus a KV cache). Training also stores a gradient for every weight, an fp32 master copy and Adam’s two moment estimates — about 16 bytes per parameter in mixed precision — plus activations saved for the backward pass.' },
        { q: 'What exactly does QLoRA quantise?', a: 'Only the frozen base weights, to 4 bits. They are de-quantised to 16-bit on the fly for each layer’s computation. The LoRA adapters, their gradients and optimizer states stay in 16/32-bit, so training is stable.' },
        { q: 'Your QLoRA run runs out of memory on long documents. What do you try?', a: 'Activations are the likely cause: turn on gradient checkpointing, reduce the micro-batch and use gradient accumulation, or cut the maximum sequence length. A paged optimizer helps with short memory spikes.' }
      ]
    },

    'eval-finetune': {
      facts: [
        ['Baseline', 'Compare with the base model plus your best prompt (and RAG if you use it) — that is what the fine-tune must beat'],
        ['Leakage', 'Eval items that also appear (even lightly edited) in the training data inflate the score; de-duplicate by normalised text or n-gram overlap'],
        ['Paired comparison', 'Score both models on the same items and count wins and losses; read the losses'],
        ['Regression suite', 'A fixed set of general skills (format, safety, reasoning) that must not drop by more than an agreed margin']
      ],
      pitfalls: [
        'Comparing with the raw base model instead of a well-prompted one — it makes every fine-tune look good.',
        'Using a random split when the data has near-duplicates or the same customer thread in many rows.',
        'Only measuring the target task and missing that safety or formatting got worse.'
      ],
      uses: [
        'A release gate in CI for every new training run.',
        'Choosing between checkpoints from the same run.',
        'Deciding whether a fine-tune is worth its serving and maintenance cost at all.'
      ],
      interview: [
        { q: 'How do you know a fine-tune really helped?', a: 'Beat a prompted baseline on a clean, held-out set (checked for leakage), with enough items that the difference is not noise — paired wins and losses help — and pass a regression suite for general skills.' },
        { q: 'What is train–eval leakage and how do you find it?', a: 'Eval items that the model saw during training, so it can recall instead of generalise. Normalise text and look for exact or near matches (hashes, n-gram overlap, embedding similarity) between train and eval, then score only the clean part.' },
        { q: 'Your fine-tune gained 15 points but refuses unsafe requests less often. What now?', a: 'Do not ship. Add safety and general examples to the training mix, lower the learning rate or epochs, re-train and re-run the same gate. Safety regressions are blocking, not a trade-off to accept quietly.' }
      ]
    },

    'synthetic-data': {
      facts: [
        ['Synthetic data', 'Training examples written by a model (the “teacher”) from a few real seeds, instructions and variations'],
        ['Main filters', 'Format and label validity, near-duplicate removal, length limits, and agreement with a second labelling pass'],
        ['Balance', 'Teachers drift toward easy, common cases; cap or re-weight labels and write seeds for rare ones'],
        ['Provenance', 'Record the teacher, prompt, date and filters, and check the provider’s terms allow training on its outputs']
      ],
      pitfalls: [
        'Putting synthetic items in the eval set — the model is then graded by its own teacher.',
        'Training on many rounds of a model’s own outputs: diversity shrinks and errors repeat.',
        'Skipping the human spot check because the data “looks fine”.'
      ],
      uses: [
        'Bootstrapping a classifier or extractor when only a few labelled examples exist.',
        'Adding rare cases (edge cases, rare labels) that real data lacks.',
        'Making paraphrases so a model is robust to different wordings.'
      ],
      interview: [
        { q: 'How would you build a training set with synthetic data safely?', a: 'Start from real seeds, generate many candidates, filter (validity, near-duplicates, length, label agreement), balance the labels, have a person check a random sample against a quality gate, mix with real data, and keep the eval set real.' },
        { q: 'Why remove near-duplicates and not just exact ones?', a: 'Teacher models repeat the same idea with small changes. Near-duplicates make the model over-learn a few patterns and can leak into the eval set; normalising text or comparing word sets catches them.' },
        { q: 'What is the risk of training models mostly on model output?', a: 'Errors and blind spots of the teacher are copied, and diversity drops over generations (sometimes called model collapse). Keep real data in the mix and measure on real examples.' }
      ]
    }
  });
})();
