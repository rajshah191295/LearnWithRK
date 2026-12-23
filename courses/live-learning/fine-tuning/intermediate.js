/* Fine-Tuning track — Intermediate: LoRA & adapters, overfitting & forgetting, learning rate / epochs / batch size.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed ftn-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'ftn-a-note2 amber hidden' }); };
  var setNote = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var field = function (id, label) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">–</b></div>'; };
  var vec = function (v) { return '[' + v.join(', ') + ']'; };
  var path = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };

  var S = [];

  /* ======================= 1. LoRA & adapters ======================= */
  var LO_D = 4096, LO_R = 8, LO_LAYERS = 32, LO_BASE = 7e9;
  var LO_PM = LO_R * LO_D + LO_D * LO_R;                  /* A and B for one matrix */
  var LO_PL = 2 * LO_PM;                                  /* q and v */
  var LO_ALL = LO_LAYERS * LO_PL;
  var LO_SHARE = (LO_ALL / LO_BASE * 100).toFixed(2) + '%';
  var LO_MB = Math.round(LO_ALL * 2 / 1e6 * 10) / 10;     /* fp16: 2 bytes */
  var LO_GB = LO_BASE * 2 / 1e9;
  var LO_NC = 3;
  /* tiny demo: W = identity(3), rank-1 adapters (b, a); y = W x + b (a · x) */
  var LO_X = [1, 2, 0];
  var LO_ADP = [['shopco', [0, 1, 0], [1, 0, 0]], ['bankco', [0, 0, 1], [0, 0.5, 0]]];
  var dotv = function (u, v) { return u.reduce(function (s, x, i) { return s + x * v[i]; }, 0); };
  var loFwd = function (k) {
    if (k < 0) return LO_X.slice();
    var b = LO_ADP[k][1], s = dotv(LO_ADP[k][2], LO_X);
    return LO_X.map(function (x, i) { return x + b[i] * s; });
  };
  var LO_WM = [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { return (i === j ? 1 : 0) + LO_ADP[0][1][i] * LO_ADP[0][2][j]; }); });
  var LO_MERGED = LO_WM.map(function (row) { return dotv(row, LO_X); });
  var LO_Y = [loFwd(-1), loFwd(0), loFwd(1), LO_MERGED];
  if (LO_PM !== 65536 || LO_PL !== 131072 || LO_ALL !== 4194304 || LO_SHARE !== '0.06%' || LO_MB !== 8.4 || LO_GB !== 14 ||
    LO_Y.map(vec).join(' ') !== '[1, 2, 0] [1, 3, 0] [1, 2, 1] [1, 3, 0]') throw new Error('lora: data');
  var LO_NAMES = ['base', 'shopco', 'bankco', 'merged'];
  var loChips = ids('ftn-a-lo-a', LO_NC), loCells = ids('ftn-a-lo-y', 4), loWires = ids('ftn-a-lo-w', LO_NC);
  var LO_CF = ['ftn-a-lo-f0', 'ftn-a-lo-f1', 'ftn-a-lo-f2', 'ftn-a-lo-f3', 'ftn-a-lo-f4'];
  var LO_CV = [comma(LO_PM), comma(LO_PL), comma(LO_ALL), LO_SHARE, LO_MB + ' MB'];
  var loCount = function (a, n) {
    a.show('ftn-a-lo-c');
    LO_CF.forEach(function (id, k) { a.text(id, k < n ? LO_CV[k] : '–'); });
  };
  var loServer = function (a, many) {
    a.show('ftn-a-lo-srv ftn-a-lo-base');
    a.show(loChips[0]); a.draw(loWires[0]);
    loChips.slice(1).concat(loWires.slice(1)).forEach(function (id) { if (many) a.show(id); else a.hide(id); });
    if (many) a.draw(loWires.slice(1)); else a.rm(loWires.slice(1), 'drawn');
    if (many) a.show('ftn-a-lo-st'); else a.hide('ftn-a-lo-st');
  };
  /* which: -1 base only, 0 shopco, 1 bankco, 2 merged; upto: how many output cells are filled */
  var loDemo = function (a, which, upto) {
    a.show('ftn-a-lo-x ftn-a-lo-p ftn-a-lo-o');
    loCells.forEach(function (id, k) {
      a.text(id + 'v', k < upto ? vec(LO_Y[k]) : '–');
      a.rm(id, 'glow ftn-a-off'); if (k >= upto) a.add(id, 'ftn-a-off');
    });
    var cell = which === 2 ? 3 : which + 1;
    a.add(loCells[cell], 'glow');
    loChips.forEach(function (id, k) { a.rm(id, 'glow'); tone(a, id, k === which ? 'purple' : 'gray'); });
    loWires.forEach(function (id, k) { tone(a, id, k === which ? 'purple' : null); });
    if (which === 2) { tone(a, loChips[0], 'purple'); tone(a, 'ftn-a-lo-base', 'purple'); } else tone(a, 'ftn-a-lo-base', 'blue');
    var ad = which === 0 || which === 2 ? 0 : which === 1 ? 1 : -1;
    var delta = ad < 0 ? [0, 0, 0] : LO_ADP[ad][1].map(function (b) { return b * dotv(LO_ADP[ad][2], LO_X); });
    a.text('ftn-a-lo-p1v', which === 2 ? 'merged into W' : ad < 0 ? 'off' : vec(delta));
    a.text('ftn-a-lo-p0v', which === 2 ? vec(LO_MERGED) : vec(LO_X));
    a.text('ftn-a-lo-p0l', which === 2 ? 'merged W′·x' : 'base W·x');
    a.text('ftn-a-lo-p2v', vec(LO_Y[cell]));
    a.text('ftn-a-lo-ph', which === 2 ? 'forward · W′ = W + b·aᵀ' : 'forward · ' + LO_NAMES[cell]);
  };

  S.push({
    level: 'mid', id: 'lora', title: 'LoRA & Adapters', pillar: 'Efficient FT', file: 'adapters.py',
    tag: 'LoRA trains a tiny <b>adapter</b> beside a frozen base model. Count its size, keep <b>one base with many adapters</b>, swap them per customer — or <b>merge</b> one in for serving.',
    code: [
      'import numpy as np',
      'd, r, layers = 4096, 8, 32',
      'per_matrix = r * d + d * r    # A and B',
      'per_layer = 2 * per_matrix    # q and v',
      'lora = layers * per_layer     # 4,194,304',
      'base = 7_000_000_000          # frozen',
      'print(f"{lora / base:.2%}")   # 0.06%',
      'mb = lora * 2 / 1e6           # fp16 bytes',
      'print(round(mb, 1), "MB")     # 8.4 MB',
      '# tiny demo: one base, many adapters',
      'W = np.eye(3)                 # frozen base',
      'x = np.array([1., 2., 0.])',
      'ADP = {"shopco": ([0, 1, 0], [1, 0, 0]),',
      '       "bankco": ([0, 0, 1], [0, .5, 0])}',
      'def forward(x, name=None):',
      '    y = W @ x                 # base path',
      '    if name:                  # adapter',
      '        b, a = map(np.array, ADP[name])',
      '        y = y + b * (a @ x)   # rank 1',
      '    return y',
      'for n in (None, "shopco", "bankco"):',
      '    print(n, forward(x, n))',
      'Wm = W + np.outer(*ADP["shopco"])  # merge',
      'print(Wm @ x)       # same as shopco'
    ].join('\n'),
    html: svg(
      loWires.map(function (id, k) { return wire(id, 'M566,' + (61 + k * 40) + ' L534,' + (76 + k * 14), { cls: 'ftn-a-ln', marker: 'none' }); }).join('')
    ) +
      I('ftn-a-lo-c', 20, 12, '<div class="hd">adapter size</div><div class="ftn-a-sm">d ' + LO_D + ' · rank ' + LO_R + ' · ' + LO_LAYERS + ' layers</div>' +
        field('ftn-a-lo-f0', 'per matrix (A + B)') + field('ftn-a-lo-f1', 'per layer (q, v)') + field('ftn-a-lo-f2', 'whole adapter') +
        field('ftn-a-lo-f3', 'share of 7B base') + field('ftn-a-lo-f4', 'adapter file (fp16)'), { w: 300, cls: 'card amber hidden' }) +
      I('ftn-a-lo-srv', 340, 12, '<span class="region-l">one GPU server</span>', { w: 440, h: 232, cls: 'region hidden' }) +
      I('ftn-a-lo-base', 356, 44, '<b>base model · 7B</b><span>🔒 frozen · ' + LO_GB + ' GB</span><span>shared base</span>', { w: 178, h: 92, cls: 'ftn-a-base blue hidden' }) +
      LO_ADP.concat([['cityco']]).map(function (d, k) {
        return I('ftn-a-lo-a' + k, 566, 44 + k * 40, d[0] + '.lora <small>' + LO_MB + ' MB</small>', { w: 198, h: 34, cls: 'ftn-a-adp gray hidden' });
      }).join('') +
      I('ftn-a-lo-st', 356, 170, '<div class="ftn-a-fw"><i>' + LO_NC + ' full fine-tunes</i><b>' + LO_NC + ' × ' + LO_GB + ' GB = ' + (LO_NC * LO_GB) + ' GB</b></div>' +
        '<div class="ftn-a-fw green"><i>1 base + ' + LO_NC + ' adapters</i><b>' + LO_GB + ' GB + ' + (LO_NC * LO_MB).toFixed(1) + ' MB</b></div>',
        { w: 408, cls: 'hidden' }) +
      I('ftn-a-lo-x', 20, 262, '<div class="hd">input x</div><div class="ftn-a-big">' + vec(LO_X) + '</div><div class="ftn-a-sm">W = 3×3 identity</div>',
        { w: 150, cls: 'card blue hidden' }) +
      I('ftn-a-lo-p', 186, 262, '<div class="hd" id="ftn-a-lo-ph">forward</div>' +
        '<div class="ftn-a-fw"><i id="ftn-a-lo-p0l">base W·x</i><b id="ftn-a-lo-p0v">–</b></div>' +
        '<div class="ftn-a-fw"><i>adapter b·(a·x)</i><b id="ftn-a-lo-p1v">–</b></div>' +
        '<div class="ftn-a-fw purple"><i>y</i><b id="ftn-a-lo-p2v">–</b></div>', { w: 250, cls: 'card purple hidden' }) +
      I('ftn-a-lo-o', 452, 262, '<div class="hd">outputs</div><div class="ftn-a-grid">' + LO_NAMES.map(function (n, k) {
        return '<div class="ftn-a-cell ' + (k ? 'purple' : 'blue') + ' ftn-a-off" id="ftn-a-lo-y' + k + '"><i>' + n + '</i><b id="ftn-a-lo-y' + k + 'v">–</b></div>';
      }).join('') + '</div>', { w: 328, cls: 'card gray hidden' }) +
      note('ftn-a-lo-note', 452, 262, 328) +
      moral('ftn-a-lo-moral', 402, 'Freeze one base, ship small adapters'),
    steps: [
      { line: [1, 2], say: 'LoRA freezes a big weight matrix and trains two thin ones beside it: <b>A</b> (r × d) and <b>B</b> (d × r). With d = ' + LO_D + ' and rank 8 that is <b>' + comma(LO_PM) + '</b> numbers.', run: function (a) {
        loCount(a, 1);
      }, wait: 3400 },
      { line: [3, 4], say: 'Add adapters to the query and value matrices in all ' + LO_LAYERS + ' layers: <b>' + comma(LO_ALL) + '</b> trainable numbers in total.', run: function (a) {
        loCount(a, 3);
      }, wait: 3200 },
      { line: [5, 6], say: 'The 7-billion-weight base stays frozen. Training touches only <b>' + LO_SHARE + '</b> of the model, so it needs far less GPU memory.', run: function (a) {
        loCount(a, 4);
      }, wait: 3200 },
      { line: [7, 8], say: 'Saved at 2 bytes per number, the adapter is a <b>' + LO_MB + ' MB</b> file. The base it plugs into is <b>' + LO_GB + ' GB</b>.', run: function (a) {
        loCount(a, 5); loServer(a, false);
      }, wait: 3200 },
      { line: [9, 12, 13], say: 'That changes how you ship. One server keeps <b>one base</b> and an adapter per customer. ' + LO_NC + ' full fine-tunes would need ' + (LO_NC * LO_GB) + ' GB; adapters add only ' + (LO_NC * LO_MB).toFixed(1) + ' MB.', run: function (a) {
        loCount(a, 5); loServer(a, true);
      }, wait: 3600 },
      { line: [10, 11, 14, 15, 19, 20, 21], say: 'A tiny demo. With no adapter the frozen base runs alone: W·x = <b>' + vec(LO_Y[0]) + '</b>.', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, -1, 1);
      }, wait: 3000 },
      { line: [16, 17, 18, 20, 21], say: 'Plug in <b>shopco</b>: its path adds b·(a·x) = [0, 1, 0]. Output <b>' + vec(LO_Y[1]) + '</b>. The base weights did not change.', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 0, 2);
        a.send('ftn-a-lo-a0', 'ftn-a-lo-base', 'shopco', 'ok');
      }, wait: 3400 },
      { line: [13, 17, 18, 20, 21], say: 'Swap to <b>bankco</b> — just a different small file: <b>' + vec(LO_Y[2]) + '</b>. One GPU can serve many customers this way.', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 1, 3);
        a.send('ftn-a-lo-a1', 'ftn-a-lo-base', 'bankco', 'ok');
      }, wait: 3400 },
      { line: [22, 23], say: '<b>Merge</b>: add b·aᵀ into W once. Same answer, <b>' + vec(LO_Y[3]) + '</b>, with no extra work per request — but that copy now serves only shopco.', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 2, 4);
      }, wait: 3600 },
      { line: [16, 22], say: 'The LLM track’s LoRA lesson shows the matrix maths. In practice: count the size, keep adapters separate to swap, merge when one model is enough.', run: function (a) {
        a.show('ftn-a-lo-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Overfitting & forgetting ======================= */
  var FG_TR = [2.10, 1.20, 0.70, 0.40, 0.22, 0.12];
  var FG_VA = [2.12, 1.30, 0.92, 0.88, 0.97, 1.10];
  var FG_GE = [80, 78, 74, 69, 63, 57];
  var FG_VM = [2.12, 1.33, 0.95, 0.90, 0.95, 1.05];
  var FG_GM = [80, 80, 79, 78, 78, 77];
  var FG_DROP = 5;
  var FG_GAP = FG_TR.map(function (t, e) { return Math.round((FG_VA[e] - t) * 100) / 100; });
  var argmin = function (v, ok) { var b = -1; v.forEach(function (x, i) { if ((!ok || ok(i)) && (b < 0 || x < v[b])) b = i; }); return b; };
  var fgBest = function (va, ge) { return argmin(va, function (e) { return ge[0] - ge[e] <= FG_DROP; }); };
  var FG_VBEST = argmin(FG_VA), FG_B1 = fgBest(FG_VA, FG_GE), FG_B2 = fgBest(FG_VM, FG_GM);
  var FG_TASK = 800, FG_SHARE = 0.2, FG_NGEN = Math.floor(FG_TASK * FG_SHARE / (1 - FG_SHARE) + 1e-9);
  if (FG_GAP.map(f2).join() !== '0.02,0.10,0.22,0.48,0.75,0.98' || FG_VBEST !== 3 || FG_B1 !== 1 || FG_B2 !== 3 ||
    FG_NGEN !== 200 || FG_GE[0] - FG_GE[3] !== 11 || FG_GM[0] - FG_GM[3] !== 2) throw new Error('forgetting: data');
  var FX = function (e) { return 84 + e * 76; };
  var FYL = function (v) { return 176 - v / 2.2 * 124; };
  var FYG = function (g) { return 360 - (g - 50) / 35 * 124; };
  var fgPts = function (vals, fy) { return vals.map(function (v, e) { return [FX(e), fy(v)]; }); };
  var FG_LINES = [['ftn-a-fg-l0', FG_TR, FYL, 'blue', ''], ['ftn-a-fg-l1', FG_VA, FYL, 'amber', ''], ['ftn-a-fg-l2', FG_VM, FYL, 'amber', ' dashed'],
    ['ftn-a-fg-l3', FG_GE, FYG, 'red', ''], ['ftn-a-fg-l4', FG_GM, FYG, 'green', '']];
  var fgLines = function (a, n) {
    FG_LINES.forEach(function (L, k) { if (n.indexOf(k) >= 0) { a.show(L[0]); a.draw(L[0]); } else { a.rm(L[0], 'drawn'); a.hide(L[0]); } });
    range(5).forEach(function (k) { if (n.indexOf(k) >= 0) a.rm('ftn-a-fg-g' + k, 'ftn-a-off'); else a.add('ftn-a-fg-g' + k, 'ftn-a-off'); });
  };
  var fgMark = function (a, e, tn, label) {
    if (e < 0) { a.hide('ftn-a-fg-mk'); return; }
    a.show('ftn-a-fg-mk'); a.move('ftn-a-fg-mk', FX(e), 46); tone(a, 'ftn-a-fg-mk', tn); a.text('ftn-a-fg-mkt', label);
  };
  var fgPick = function (a, n) {
    a.show('ftn-a-fg-pk');
    range(3).forEach(function (k) { if (k < n) a.rm('ftn-a-fg-p' + k, 'ftn-a-off'); else a.add('ftn-a-fg-p' + k, 'ftn-a-off'); });
  };
  var FG_TX = ['ftn-a-fg-ch', 'ftn-a-fg-t0', 'ftn-a-fg-t1', 'ftn-a-fg-lg0', 'ftn-a-fg-lg1', 'ftn-a-fg-xl'].concat(ids('ftn-a-fg-y', 5), ids('ftn-a-fg-x', 6));
  var fgBase = function (a) { a.show(FG_TX); a.show('ftn-a-fg-ax'); a.draw('ftn-a-fg-ax'); };

  S.push({
    level: 'mid', id: 'forgetting', title: 'Overfitting & Forgetting', pillar: 'Risks', file: 'checkpoints.py',
    tag: 'Train too long and a fine-tune <b>memorises</b> its examples and <b>forgets</b> general skills. Track two evals — the task and everything else — and mix in general data.',
    code: [
      '# loss per epoch (0 = before training)',
      'train = [2.10, 1.20, .70, .40, .22, .12]',
      'val   = [2.12, 1.30, .92, .88, .97, 1.10]',
      'gen   = [80, 78, 74, 69, 63, 57]  # general',
      'gap = [v - t for t, v in zip(train, val)]',
      'print([round(g, 2) for g in gap])',
      'print(val.index(min(val)))        # 3',
      'def best(val, gen, max_drop=5):',
      '    ok = [e for e in range(len(val))',
      '          if gen[0] - gen[e] <= max_drop]',
      '    return min(ok, key=lambda e: val[e])',
      'print(best(val, gen))             # 1',
      'def mix(task, general, share=0.2):',
      '    n = int(len(task) * share / (1 - share))',
      '    return task + general[:n]     # replay',
      'data = mix(["task"] * 800, ["gen"] * 900)',
      'print(len(data))                  # 1000',
      'val_mix = [2.12, 1.33, .95, .90, .95, 1.05]',
      'gen_mix = [80, 80, 79, 78, 78, 77]',
      'print(best(val_mix, gen_mix))     # 3'
    ].join('\n'),
    html: svg(
      wire('ftn-a-fg-ax', 'M70,176 L478,176 M70,360 L478,360 M70,48 L70,176 M70,232 L70,360', { cls: 'ftn-a-thin', marker: 'none' }) +
      FG_LINES.map(function (L) { return wire(L[0], path(fgPts(L[1], L[2])), { cls: 'ftn-a-ln ' + L[3] + L[4] + ' hidden', marker: 'none' }); }).join('')
    ) +
      I('ftn-a-fg-ch', 20, 12, '', { w: 470, h: 380, cls: 'region hidden' }) +
      I('ftn-a-fg-t0', 34, 22, '<span class="ftn-a-ttl">task loss</span>', { cls: 'hidden' }) +
      I('ftn-a-fg-t1', 34, 206, '<span class="ftn-a-ttl">general skills eval %</span>', { cls: 'hidden' }) +
      I('ftn-a-fg-lg0', 190, 20, '<div class="ftn-a-leg"><span class="blue" id="ftn-a-fg-g0"><i></i>train</span><span class="amber" id="ftn-a-fg-g1"><i></i>val</span>' +
        '<span class="amber" id="ftn-a-fg-g2"><i class="ftn-a-dsh"></i>val + mix</span></div>', { w: 290, cls: 'ftn-a-fg-tx hidden' }) +
      I('ftn-a-fg-lg1', 290, 204, '<div class="ftn-a-leg"><span class="red" id="ftn-a-fg-g3"><i></i>plain</span><span class="green" id="ftn-a-fg-g4"><i></i>with mix</span></div>',
        { w: 190, cls: 'ftn-a-fg-tx hidden' }) +
      [['2.0', FYL(2)], ['1.0', FYL(1)], ['0', FYL(0)], ['80', FYG(80)], ['60', FYG(60)]].map(function (t, k) {
        return I('ftn-a-fg-y' + k, 36, t[1] - 6, t[0], { w: 28, cls: 'ftn-a-axl hidden', style: 'text-align:right' });
      }).join('') +
      range(6).map(function (e) { return I('ftn-a-fg-x' + e, FX(e) - 10, 366, String(e), { w: 20, cls: 'ftn-a-axl hidden', style: 'text-align:center' }); }).join('') +
      I('ftn-a-fg-xl', 254, 378, 'epoch', { cls: 'ftn-a-axl hidden' }) +
      I('ftn-a-fg-mk', FX(3), 46, '<b id="ftn-a-fg-mkt">–</b>', { w: 2, h: 318, cls: 'ftn-a-vmk gray hidden' }) +
      I('ftn-a-fg-gap', 510, 12, '<div class="hd">val − train gap</div><div class="ftn-a-grid" style="grid-template-columns:1fr 1fr 1fr">' +
        FG_GAP.map(function (g, e) { return '<div class="ftn-a-cell ' + (g > 0.3 ? 'red' : 'green') + '"><i>e' + e + '</i><b>' + f2(g) + '</b></div>'; }).join('') + '</div>',
        { w: 270, cls: 'card amber hidden' }) +
      I('ftn-a-fg-pk', 510, 126, '<div class="hd">which epoch to keep?</div>' +
        '<div class="ftn-a-pk red ftn-a-off" id="ftn-a-fg-p0"><b>val loss only → epoch ' + FG_VBEST + '</b><span>val ' + f2(FG_VA[FG_VBEST]) + ' · general −' + (FG_GE[0] - FG_GE[FG_VBEST]) + ' pts ✗</span></div>' +
        '<div class="ftn-a-pk amber ftn-a-off" id="ftn-a-fg-p1"><b>val + general drop ≤ ' + FG_DROP + ' → epoch ' + FG_B1 + '</b><span>val ' + f2(FG_VA[FG_B1]) + ' · general −' + (FG_GE[0] - FG_GE[FG_B1]) + ' · under-trained</span></div>' +
        '<div class="ftn-a-pk green ftn-a-off" id="ftn-a-fg-p2"><b>with 20% mix → epoch ' + FG_B2 + '</b><span>val ' + f2(FG_VM[FG_B2]) + ' · general −' + (FG_GM[0] - FG_GM[FG_B2]) + ' pts ✓</span></div>',
        { w: 270, cls: 'card purple hidden' }) +
      I('ftn-a-fg-mix', 510, 316, '<div class="hd">training mix</div><div class="ftn-a-sm">' + FG_TASK + ' task + ' + FG_NGEN + ' general = ' + (FG_TASK + FG_NGEN) + '</div>' +
        '<div class="ftn-a-mixbar"><i class="blue" style="width:' + (100 - FG_SHARE * 100) + '%"></i><i class="green" style="width:' + (FG_SHARE * 100) + '%"></i></div>',
        { w: 270, cls: 'card green hidden' }) +
      note('ftn-a-fg-note', 510, 316, 270) +
      moral('ftn-a-fg-moral', 404, 'Watch two evals: the task, and everything else'),
    steps: [
      { line: [0, 1], say: 'ShopCo fine-tunes for 5 epochs. <b>Training loss</b> falls every epoch: ' + FG_TR[0].toFixed(2) + ' → ' + FG_TR[5].toFixed(2) + '. It looks like steady progress.', run: function (a) {
        fgBase(a); fgLines(a, [0]); fgMark(a, -1);
      }, wait: 3200 },
      { line: [2, 6], say: '<b>Validation loss</b> — tickets the model never trained on — falls until epoch <b>' + FG_VBEST + '</b>, then rises. After that the model is memorising, not learning.', run: function (a) {
        fgBase(a); fgLines(a, [0, 1]); fgMark(a, FG_VBEST, 'amber', 'min val');
      }, wait: 3400 },
      { line: [4, 5], say: 'The <b>gap</b> between val and train grows from ' + f2(FG_GAP[0]) + ' to <b>' + f2(FG_GAP[5]) + '</b>. A growing gap is the classic sign of <b>overfitting</b>.', run: function (a) {
        fgBase(a); fgLines(a, [0, 1]); fgMark(a, FG_VBEST, 'amber', 'min val');
        a.show('ftn-a-fg-gap');
      }, wait: 3200 },
      { line: [3], say: 'A second eval asks <b>general</b> questions unrelated to tickets. It drops from ' + FG_GE[0] + '% to <b>' + FG_GE[5] + '%</b>: the model is <b>forgetting</b> what it knew.', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_VBEST, 'amber', 'min val'); a.show('ftn-a-fg-gap');
      }, wait: 3400 },
      { line: [6], say: 'Picking by val loss alone keeps epoch ' + FG_VBEST + ' — but general skills are already down <b>' + (FG_GE[0] - FG_GE[FG_VBEST]) + ' points</b>. Users would notice.', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_VBEST, 'red', 'epoch ' + FG_VBEST); a.show('ftn-a-fg-gap');
        fgPick(a, 1);
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11], say: 'Add a rule: general may drop at most ' + FG_DROP + ' points. Only epochs 0–1 pass, so we keep <b>epoch ' + FG_B1 + '</b>: safe, but the task is under-trained (val ' + f2(FG_VA[FG_B1]) + ').', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_B1, 'amber', 'epoch ' + FG_B1); a.show('ftn-a-fg-gap');
        fgPick(a, 2);
      }, wait: 3600 },
      { line: [12, 13, 14, 15, 16], say: 'The fix: <b>mix in general data</b> (“replay”). For ' + FG_TASK + ' task examples, add ' + FG_NGEN + ' general ones, so 20% of each epoch reminds the model of its old skills.', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, -1); a.show('ftn-a-fg-gap'); fgPick(a, 2);
        a.show('ftn-a-fg-mix');
      }, wait: 3600 },
      { line: [17, 18], say: 'Retrain with the mix. General skills now stay near <b>' + FG_GM[3] + '%</b>, and val loss is almost as good as before.', run: function (a) {
        fgBase(a); fgLines(a, [1, 2, 3, 4]); fgMark(a, -1); a.show('ftn-a-fg-gap'); fgPick(a, 2); a.show('ftn-a-fg-mix');
      }, wait: 3400 },
      { line: [19], say: 'Both rules pass at <b>epoch ' + FG_B2 + '</b>: val ' + f2(FG_VM[FG_B2]) + ', general down only ' + (FG_GM[0] - FG_GM[FG_B2]) + ' points. Fewer epochs, a lower learning rate or LoRA also reduce forgetting.', run: function (a) {
        fgBase(a); fgLines(a, [1, 2, 3, 4]); fgMark(a, FG_B2, 'green', 'keep ' + FG_B2); a.show('ftn-a-fg-gap'); fgPick(a, 3); a.show('ftn-a-fg-mix');
      }, wait: 3600 },
      { line: [7, 19], say: 'Save a checkpoint every epoch and choose with both evals — never with training loss alone.', run: function (a) {
        a.show('ftn-a-fg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Learning rate, epochs & batch size ======================= */
  var HP_N = 2400, HP_B = 16, HP_E = 3, HP_B2 = 64, HP_PEAK = 2e-4;
  var HP_PE = Math.floor(HP_N / HP_B), HP_T = HP_PE * HP_E, HP_T2 = Math.floor(HP_N / HP_B2) * HP_E;
  var HP_W = Math.floor(0.1 * HP_T);
  var lrAt = function (s) { return s < HP_W ? HP_PEAK * s / HP_W : HP_PEAK * (HP_T - s) / (HP_T - HP_W); };
  var hpRun = function (lr) {
    var w = 0, h = [];
    for (var k = 0; k < 8; k++) { w -= lr * 2 * (w - 3); h.push(Math.round((w - 3) * (w - 3) * 100) / 100); }
    return h;
  };
  var HP_LRS = [[0.02, 'too low', 'amber'], [0.3, 'about right', 'green'], [1.05, 'too high', 'red']];
  var HP_H = HP_LRS.map(function (l) { return hpRun(l[0]); });
  if (HP_PE !== 150 || HP_T !== 450 || HP_T2 !== 111 || HP_W !== 45 || lrAt(0) !== 0 || lrAt(45) !== HP_PEAK || lrAt(450) !== 0 ||
    HP_H[0].join() !== '8.29,7.64,7.04,6.49,5.98,5.51,5.08,4.68' || HP_H[1].join() !== '1.44,0.23,0.04,0.01,0,0,0,0' ||
    HP_H[2].join() !== '10.89,13.18,15.94,19.29,23.34,28.25,34.18,41.35') throw new Error('ft-hyperparams: data');
  var SX = function (s) { return 340 + s / HP_T * 410; };
  var SY = function (lr) { return 196 - lr / HP_PEAK * 132; };
  var hpSheet = function (a, big) {
    a.show('ftn-a-hp-rs');
    var b = big ? HP_B2 : HP_B, pe = Math.floor(HP_N / b);
    a.text('ftn-a-hp-f0', String(HP_N)); a.text('ftn-a-hp-f1', String(b)); a.text('ftn-a-hp-f2', String(pe));
    a.text('ftn-a-hp-f3', String(HP_E)); a.text('ftn-a-hp-f4', String(pe * HP_E));
    tone(a, 'ftn-a-hp-rs', big ? 'purple' : 'blue');
  };
  var hpSched = function (a, n) {                       /* n: 0 none, 1 warmup, 2 warmup + decay */
    a.show('ftn-a-hp-sc ftn-a-hp-sax ftn-a-hp-y0 ftn-a-hp-y1 ftn-a-hp-x0 ftn-a-hp-x1 ftn-a-hp-x2'); a.draw('ftn-a-hp-sax');
    a.text('ftn-a-hp-f5', n >= 1 ? String(HP_W) : '–');
    ['ftn-a-hp-s0', 'ftn-a-hp-s1'].forEach(function (id, k) { if (k < n) { a.show(id); a.draw(id); } else { a.rm(id, 'drawn'); a.hide(id); } });
    ['ftn-a-hp-pw', 'ftn-a-hp-pe'].forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); });
  };
  var hpPanels = function (a, n) {
    HP_LRS.forEach(function (l, k) {
      var id = 'ftn-a-hp-r' + k;
      if (k >= n) { a.hide(id); return; }
      a.show(id);
      var all = [9].concat(HP_H[k]), mx = Math.max.apply(null, all);
      all.forEach(function (v, j) { a.css(id + 'b' + j, 'height', Math.max(1, Math.round(v / mx * 100)) + '%'); });
    });
  };

  S.push({
    level: 'mid', id: 'ft-hyperparams', title: 'Learning Rate, Epochs & Batch Size', pillar: 'Training', file: 'schedule.py',
    tag: 'Three settings shape every fine-tune. <b>Batch size</b> and <b>epochs</b> decide how many update steps you get; the <b>learning rate</b> decides how big each step is — and whether training works at all.',
    code: [
      'N, batch, epochs = 2400, 16, 3',
      'per_epoch = N // batch         # 150 steps',
      'total = per_epoch * epochs     # 450 steps',
      'print(N // 64 * epochs)  # batch 64: 111',
      'warmup = int(0.1 * total)      # 45',
      'def lr_at(step, peak=2e-4):',
      '    if step < warmup:          # ramp up',
      '        return peak * step / warmup',
      '    left = (total - step) / (total - warmup)',
      '    return peak * left         # decay to 0',
      'print(lr_at(0), lr_at(45), lr_at(450))',
      '# toy loss (w - 3)^2, start at w = 0',
      'def run(lr, steps=8, w=0.0):',
      '    hist = []',
      '    for _ in range(steps):',
      '        w -= lr * 2 * (w - 3)  # gradient',
      '        hist.append(round((w - 3) ** 2, 2))',
      '    return hist',
      'for lr in (0.02, 0.3, 1.05):',
      '    print(lr, run(lr))'
    ].join('\n'),
    html: svg(
      wire('ftn-a-hp-sax', 'M340,196 L758,196 M340,56 L340,196', { cls: 'ftn-a-thin', marker: 'none' }) +
      wire('ftn-a-hp-s0', path([[SX(0), SY(0)], [SX(HP_W), SY(HP_PEAK)]]), { cls: 'ftn-a-ln amber hidden', marker: 'none' }) +
      wire('ftn-a-hp-s1', path([[SX(HP_W), SY(HP_PEAK)], [SX(HP_T), SY(0)]]), { cls: 'ftn-a-ln purple hidden', marker: 'none' })
    ) +
      I('ftn-a-hp-rs', 20, 12, '<div class="hd">run sheet</div>' + field('ftn-a-hp-f0', 'examples N') + field('ftn-a-hp-f1', 'batch size') +
        field('ftn-a-hp-f2', 'steps per epoch') + field('ftn-a-hp-f3', 'epochs') + field('ftn-a-hp-f4', 'total steps') + field('ftn-a-hp-f5', 'warmup steps (10%)'),
        { w: 250, cls: 'card blue hidden' }) +
      I('ftn-a-hp-sc', 290, 12, '<div class="ftn-a-ttl">learning-rate schedule</div>', { w: 490, h: 232, cls: 'region hidden', style: 'padding:10px 12px;box-sizing:border-box' }) +
      I('ftn-a-hp-y0', 298, SY(HP_PEAK) - 7, '2e-4', { w: 36, cls: 'ftn-a-axl hidden', style: 'text-align:right' }) +
      I('ftn-a-hp-y1', 298, SY(0) - 12, '0', { w: 36, cls: 'ftn-a-axl hidden', style: 'text-align:right' }) +
      [[0, 'step 0'], [HP_W, String(HP_W)], [HP_T, String(HP_T)]].map(function (t, k) {
        return I('ftn-a-hp-x' + k, SX(t[0]) - 25, 202, t[1], { w: 50, cls: 'ftn-a-axl hidden', style: 'text-align:center' });
      }).join('') +
            I('ftn-a-hp-pw', SX(HP_W) + 6, SY(HP_PEAK) - 10, 'warmup ends · peak', { cls: 'ftn-a-ptl amber hidden' }) +
      I('ftn-a-hp-pe', SX(HP_T) - 118, SY(0) - 52, 'linear decay to 0', { cls: 'ftn-a-ptl purple hidden' }) +
      HP_LRS.map(function (l, k) {
        var all = [9].concat(HP_H[k]);
        return I('ftn-a-hp-r' + k, 20 + k * 260, 262, '<div class="hd">lr ' + l[0] + ' · ' + l[1] + '</div><div class="ftn-a-bars">' +
          all.map(function (v, j) { return '<i id="ftn-a-hp-r' + k + 'b' + j + '"' + (j ? '' : ' class="ftn-a-first"') + '></i>'; }).join('') + '</div>' +
          '<div class="ftn-a-foot"><span>loss 9 →</span><b>' + all[8] + '</b></div>', { w: 240, cls: 'card ' + l[2] + ' hidden' });
      }).join('') +
      moral('ftn-a-hp-moral', 404, 'Count steps, warm up, and sweep the learning rate first'),
    steps: [
      { line: [0, 1], say: 'ShopCo has <b>' + HP_N + '</b> training examples. With a batch of <b>' + HP_B + '</b>, one epoch is <b>' + HP_PE + '</b> update steps — one step per batch.', run: function (a) {
        hpSheet(a, false); a.text('ftn-a-hp-f3', '–'); a.text('ftn-a-hp-f4', '–'); a.text('ftn-a-hp-f5', '–');
      }, wait: 3200 },
      { line: [2], say: 'Three epochs means every example is seen 3 times: <b>' + HP_T + '</b> steps in total. Steps, not epochs, are what the schedule counts.', run: function (a) {
        hpSheet(a, false); a.text('ftn-a-hp-f5', '–');
      }, wait: 3000 },
      { line: [3], say: 'A batch of <b>' + HP_B2 + '</b> gives only <b>' + HP_T2 + '</b> steps. Each step averages more examples, so it is smoother — but there are fewer of them. People often raise the learning rate a little with bigger batches.', run: function (a) {
        hpSheet(a, true); a.text('ftn-a-hp-f5', '–');
      }, wait: 3800 },
      { line: [4, 5, 6, 7], say: 'Back to batch 16. The learning rate starts at 0 and <b>warms up</b> over the first <b>' + HP_W + '</b> steps (10%), so early, noisy gradients cannot wreck the pretrained weights.', run: function (a) {
        hpSheet(a, false); hpSched(a, 1);
      }, wait: 3600 },
      { line: [8, 9, 10], say: 'Then it <b>decays</b> linearly to 0 at step ' + HP_T + '. Big steps early, small careful steps at the end. lr_at(45) = 2e-4, lr_at(450) = 0.', run: function (a) {
        hpSheet(a, false); hpSched(a, 2);
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 15, 16, 17], say: 'How big should the peak be? A toy loss (w − 3)² starts at <b>9</b>. With lr <b>0.02</b>, 8 steps only get it to <b>' + HP_H[0][7] + '</b> — too slow.', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 1);
      }, wait: 3600 },
      { line: [18, 19], say: 'With lr <b>0.3</b> the loss is <b>' + HP_H[1][1] + '</b> after 2 steps and 0 by step 5. Fast and stable.', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 2);
      }, wait: 3200 },
      { line: [15, 18, 19], say: 'With lr <b>1.05</b> every step <b>overshoots</b> the minimum: loss climbs to <b>' + HP_H[2][7] + '</b>. In a real run this shows as rising loss or NaN — lower the learning rate.', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 3);
        a.flash('ftn-a-hp-r2', 'shake');
      }, wait: 3800 },
      { line: [5, 18], say: 'In practice: fix epochs and batch, sweep 3–4 peak learning rates on a small run, and keep the one with the best <b>validation</b> score.', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 3);
        a.show('ftn-a-hp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lora': {
      facts: [
        ['Adapter', 'Small trainable layers added beside a frozen model; LoRA is the most common kind'],
        ['Rank r', 'Width of the A and B matrices; 4–64 is common. Higher r = more capacity and a bigger file'],
        ['Target modules', 'Which matrices get adapters (attention q/v only, or all linear layers). More targets = more parameters'],
        ['Multi-adapter serving', 'One base in GPU memory, a different adapter per request or customer'],
        ['Merging', 'W′ = W + scale·B·A gives one ordinary model with no adapter cost per request'],
        ['Other track', 'The LLM track’s “LoRA Fine-tuning” lesson shows the PyTorch layer and the alpha/r scale']
      ],
      pitfalls: [
        'Loading an adapter onto a different base model version than it was trained on.',
        'Merging into a quantised base without checking quality afterwards.',
        'Choosing a very high rank “to be safe” — it costs memory and can overfit small data sets.'
      ],
      uses: [
        'One shared model serving many customers, each with its own adapter.',
        'Keeping separate adapters per task (tagging, summarising) and switching per request.',
        'Fine-tuning large models on a single GPU.'
      ],
      interview: [
        { q: 'Why are LoRA adapters so small?', a: 'They train only two thin matrices per adapted layer (r × d and d × r) instead of the full d × d weight. With r = 8 and d = 4096 that is 65,536 numbers instead of about 16.8 million.' },
        { q: 'When would you merge an adapter, and when keep it separate?', a: 'Merge when one model serves one use case and you want no per-request overhead. Keep it separate when you serve many adapters on one base and want to swap them per request.' },
        { q: 'Does LoRA always match full fine-tuning quality?', a: 'Often close for narrow tasks, but not guaranteed. For large shifts in behaviour or domain, full fine-tuning or higher rank may do better — measure on your eval set.' }
      ]
    },

    'forgetting': {
      facts: [
        ['Overfitting', 'Training loss keeps falling while validation loss rises: the model memorises examples'],
        ['Catastrophic forgetting', 'Fine-tuning on a narrow task degrades skills the base model had'],
        ['Two evals', 'Task validation set plus a general “regression” set the fine-tune should not hurt'],
        ['Replay / data mixing', 'Add some general or earlier-task data to the fine-tuning set'],
        ['Other levers', 'Fewer epochs, lower learning rate, LoRA (fewer trainable weights), early stopping'],
        ['Other track', 'The neural track covers learning curves in general; here the focus is forgetting and checkpoint choice']
      ],
      pitfalls: [
        'Choosing the last checkpoint because its training loss is lowest.',
        'Testing only the new task, then finding users’ other requests got worse.',
        'Using a general eval set that overlaps the training data.'
      ],
      uses: [
        'Picking which saved checkpoint to deploy.',
        'Setting release gates: “no more than N points drop on the general set”.',
        'Deciding how much replay data to mix in.'
      ],
      interview: [
        { q: 'What is catastrophic forgetting?', a: 'When training on new data overwrites what the model learned before, so performance on older or general tasks drops sharply. Narrow fine-tunes are especially prone to it.' },
        { q: 'How do you choose a checkpoint after fine-tuning?', a: 'Save one per epoch (or every N steps), evaluate each on the task validation set and a general set, and pick the best task score that stays within an agreed drop on the general set.' },
        { q: 'Name three ways to reduce forgetting.', a: 'Mix in general data (replay), train for fewer epochs or with a lower learning rate, and use parameter-efficient methods like LoRA that change fewer weights.' }
      ]
    },

    'ft-hyperparams': {
      facts: [
        ['Step', 'One weight update from one batch. Steps per epoch = examples ÷ batch size'],
        ['Epoch', 'One pass over the training data; fine-tunes often use 1–3, small data sets sometimes more'],
        ['Warmup', 'Ramp the learning rate from 0 over the first few % of steps to avoid early instability'],
        ['Decay', 'Lower the learning rate towards the end (linear or cosine) for small, careful updates'],
        ['Typical peaks', 'Rough starting points only: LoRA often around 1e-4 to 2e-4; full fine-tuning usually lower (around 1e-5)'],
        ['Gradient accumulation', 'Add up gradients over several small batches to act like a bigger batch when memory is short']
      ],
      pitfalls: [
        'Changing batch size but keeping the same number of steps in the schedule.',
        'Reading a NaN or exploding loss as a data problem when the learning rate is simply too high.',
        'Sweeping many settings at once on the full data — sweep the learning rate first on a small run.'
      ],
      uses: [
        'Planning a training run’s length and cost from N, batch size and epochs.',
        'Diagnosing a run whose loss is flat (lr too low) or exploding (lr too high).',
        'Fitting a fine-tune into memory with a small batch and gradient accumulation.'
      ],
      interview: [
        { q: 'You double the batch size. What happens to the number of steps?', a: 'It halves for the same number of epochs. Each step uses more examples and is smoother, so teams often raise the learning rate somewhat or train a bit longer.' },
        { q: 'Why use warmup when fine-tuning?', a: 'At the start, optimiser statistics are not settled and gradients can be large. A short ramp keeps the first updates small so they do not damage the pretrained weights.' },
        { q: 'Loss goes up and then becomes NaN after a few hundred steps. First thing to try?', a: 'Lower the peak learning rate (and check warmup). Exploding loss is the classic sign of steps that are too big.' }
      ]
    }
  });
})();
