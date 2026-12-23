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
  var LO_NAMES = ['ベース', 'shopco', 'bankco', '統合'];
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
    a.text('ftn-a-lo-p1v', which === 2 ? 'W に統合済み' : ad < 0 ? 'オフ' : vec(delta));
    a.text('ftn-a-lo-p0v', which === 2 ? vec(LO_MERGED) : vec(LO_X));
    a.text('ftn-a-lo-p0l', which === 2 ? '統合後 W′·x' : 'ベース W·x');
    a.text('ftn-a-lo-p2v', vec(LO_Y[cell]));
    a.text('ftn-a-lo-ph', which === 2 ? '順伝播 · W′ = W + b·aᵀ' : '順伝播 · ' + LO_NAMES[cell]);
  };

  S.push({
    level: 'mid', id: 'lora', title: 'LoRA とアダプター', pillar: '効率的なファインチューニング', file: 'adapters.py',
    tag: 'LoRA は、凍結したベースモデルの横で小さな<b>アダプター</b>を学習します。サイズを数え、<b>1 つのベースに多数のアダプター</b>を載せて顧客ごとに切り替えるか、提供用に 1 つを<b>統合</b>します。',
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
      I('ftn-a-lo-c', 20, 12, '<div class="hd">アダプターのサイズ</div><div class="ftn-a-sm">d ' + LO_D + ' · ランク ' + LO_R + ' · ' + LO_LAYERS + ' 層</div>' +
        field('ftn-a-lo-f0', '行列ごと（A + B）') + field('ftn-a-lo-f1', '層ごと（q、v）') + field('ftn-a-lo-f2', 'アダプター全体') +
        field('ftn-a-lo-f3', '7B ベースに占める割合') + field('ftn-a-lo-f4', 'アダプターファイル（fp16）'), { w: 300, cls: 'card amber hidden' }) +
      I('ftn-a-lo-srv', 340, 12, '<span class="region-l">GPU サーバー 1 台</span>', { w: 440, h: 232, cls: 'region hidden' }) +
      I('ftn-a-lo-base', 356, 44, '<b>ベースモデル · 7B</b><span>🔒 凍結 · ' + LO_GB + ' GB</span><span>共有ベース</span>', { w: 178, h: 92, cls: 'ftn-a-base blue hidden' }) +
      LO_ADP.concat([['cityco']]).map(function (d, k) {
        return I('ftn-a-lo-a' + k, 566, 44 + k * 40, d[0] + '.lora <small>' + LO_MB + ' MB</small>', { w: 198, h: 34, cls: 'ftn-a-adp gray hidden' });
      }).join('') +
      I('ftn-a-lo-st', 356, 170, '<div class="ftn-a-fw"><i>' + LO_NC + ' 個のフルファインチューニング</i><b>' + LO_NC + ' × ' + LO_GB + ' GB = ' + (LO_NC * LO_GB) + ' GB</b></div>' +
        '<div class="ftn-a-fw green"><i>ベース 1 つ + ' + LO_NC + ' 個のアダプター</i><b>' + LO_GB + ' GB + ' + (LO_NC * LO_MB).toFixed(1) + ' MB</b></div>',
        { w: 408, cls: 'hidden' }) +
      I('ftn-a-lo-x', 20, 262, '<div class="hd">入力 x</div><div class="ftn-a-big">' + vec(LO_X) + '</div><div class="ftn-a-sm">W = 3×3 単位行列</div>',
        { w: 150, cls: 'card blue hidden' }) +
      I('ftn-a-lo-p', 186, 262, '<div class="hd" id="ftn-a-lo-ph">順伝播</div>' +
        '<div class="ftn-a-fw"><i id="ftn-a-lo-p0l">ベース W·x</i><b id="ftn-a-lo-p0v">–</b></div>' +
        '<div class="ftn-a-fw"><i>アダプター b·(a·x)</i><b id="ftn-a-lo-p1v">–</b></div>' +
        '<div class="ftn-a-fw purple"><i>y</i><b id="ftn-a-lo-p2v">–</b></div>', { w: 250, cls: 'card purple hidden' }) +
      I('ftn-a-lo-o', 452, 262, '<div class="hd">出力</div><div class="ftn-a-grid">' + LO_NAMES.map(function (n, k) {
        return '<div class="ftn-a-cell ' + (k ? 'purple' : 'blue') + ' ftn-a-off" id="ftn-a-lo-y' + k + '"><i>' + n + '</i><b id="ftn-a-lo-y' + k + 'v">–</b></div>';
      }).join('') + '</div>', { w: 328, cls: 'card gray hidden' }) +
      note('ftn-a-lo-note', 452, 262, 328) +
      moral('ftn-a-lo-moral', 402, 'ベースは 1 つだけ凍結し、小さなアダプターを配る'),
    steps: [
      { line: [1, 2], say: 'LoRA は大きな重み行列を凍結し、その横で 2 つの細い行列を学習します：<b>A</b>（r × d）と <b>B</b>（d × r）です。d = ' + LO_D + ' 、ランク 8 なら <b>' + comma(LO_PM) + '</b> 個の数値になります。', run: function (a) {
        loCount(a, 1);
      }, wait: 3400 },
      { line: [3, 4], say: '全 ' + LO_LAYERS + ' 層の query 行列と value 行列にアダプターを追加します。学習可能な数値は合計 <b>' + comma(LO_ALL) + '</b> 個です。', run: function (a) {
        loCount(a, 3);
      }, wait: 3200 },
      { line: [5, 6], say: '70 億個の重みを持つベースは凍結されたままです。学習で触れるのはモデルのわずか <b>' + LO_SHARE + '</b> なので、必要な GPU メモリは大幅に少なくなります。', run: function (a) {
        loCount(a, 4);
      }, wait: 3200 },
      { line: [7, 8], say: '数値 1 つを 2 バイトで保存すると、アダプターは <b>' + LO_MB + ' MB</b> のファイルです。差し込む先のベースは <b>' + LO_GB + ' GB</b> です。', run: function (a) {
        loCount(a, 5); loServer(a, false);
      }, wait: 3200 },
      { line: [9, 12, 13], say: 'これで提供の仕方が変わります。1 台のサーバーに<b>ベースを 1 つ</b>置き、顧客ごとにアダプターを用意します。 ' + LO_NC + ' 個のフルファインチューニングなら ' + (LO_NC * LO_GB) + ' GB が必要ですが、アダプターなら追加はわずか ' + (LO_NC * LO_MB).toFixed(1) + ' MB です。', run: function (a) {
        loCount(a, 5); loServer(a, true);
      }, wait: 3600 },
      { line: [10, 11, 14, 15, 19, 20, 21], say: '小さなデモです。アダプターなしでは、凍結したベースだけが動きます：W·x = <b>' + vec(LO_Y[0]) + '</b>.', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, -1, 1);
      }, wait: 3000 },
      { line: [16, 17, 18, 20, 21], say: '<b>shopco</b> を差し込みます。その経路が b·(a·x) = [0, 1, 0] を加え、出力は <b>' + vec(LO_Y[1]) + '</b> になります。ベースの重みは変わっていません。', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 0, 2);
        a.send('ftn-a-lo-a0', 'ftn-a-lo-base', 'shopco', 'ok');
      }, wait: 3400 },
      { line: [13, 17, 18, 20, 21], say: '<b>bankco</b> に切り替えます。別の小さなファイルに替えるだけです：<b>' + vec(LO_Y[2]) + '</b>。こうして 1 台の GPU で多くの顧客に対応できます。', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 1, 3);
        a.send('ftn-a-lo-a1', 'ftn-a-lo-base', 'bankco', 'ok');
      }, wait: 3400 },
      { line: [22, 23], say: '<b>統合</b>：b·aᵀ を一度だけ W に足し込みます。答えは同じ <b>' + vec(LO_Y[3]) + '</b> で、リクエストごとの追加処理もありません。ただし、このコピーは shopco 専用になります。', run: function (a) {
        loCount(a, 5); loServer(a, true);
        loDemo(a, 2, 4);
      }, wait: 3600 },
      { line: [16, 22], say: 'LLM トラックの LoRA のレッスンでは行列の計算を扱っています。実務では、サイズを数え、切り替えたいならアダプターを分けておき、モデルが 1 つで足りるなら統合します。', run: function (a) {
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
    level: 'mid', id: 'forgetting', title: '過学習と忘却', pillar: 'リスク', file: 'checkpoints.py',
    tag: '学習しすぎると、ファインチューニングしたモデルは例を<b>暗記</b>し、汎用的なスキルを<b>忘れ</b>ます。タスクとそれ以外の 2 つの評価を追跡し、汎用データを混ぜましょう。',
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
      I('ftn-a-fg-t0', 34, 22, '<span class="ftn-a-ttl">タスクの損失</span>', { cls: 'hidden' }) +
      I('ftn-a-fg-t1', 34, 206, '<span class="ftn-a-ttl">汎用スキル評価 %</span>', { cls: 'hidden' }) +
      I('ftn-a-fg-lg0', 190, 20, '<div class="ftn-a-leg"><span class="blue" id="ftn-a-fg-g0"><i></i>学習</span><span class="amber" id="ftn-a-fg-g1"><i></i>検証</span>' +
        '<span class="amber" id="ftn-a-fg-g2"><i class="ftn-a-dsh"></i>検証 + 混合</span></div>', { w: 290, cls: 'ftn-a-fg-tx hidden' }) +
      I('ftn-a-fg-lg1', 290, 204, '<div class="ftn-a-leg"><span class="red" id="ftn-a-fg-g3"><i></i>通常</span><span class="green" id="ftn-a-fg-g4"><i></i>混合あり</span></div>',
        { w: 190, cls: 'ftn-a-fg-tx hidden' }) +
      [['2.0', FYL(2)], ['1.0', FYL(1)], ['0', FYL(0)], ['80', FYG(80)], ['60', FYG(60)]].map(function (t, k) {
        return I('ftn-a-fg-y' + k, 36, t[1] - 6, t[0], { w: 28, cls: 'ftn-a-axl hidden', style: 'text-align:right' });
      }).join('') +
      range(6).map(function (e) { return I('ftn-a-fg-x' + e, FX(e) - 10, 366, String(e), { w: 20, cls: 'ftn-a-axl hidden', style: 'text-align:center' }); }).join('') +
      I('ftn-a-fg-xl', 254, 378, 'エポック', { cls: 'ftn-a-axl hidden' }) +
      I('ftn-a-fg-mk', FX(3), 46, '<b id="ftn-a-fg-mkt">–</b>', { w: 2, h: 318, cls: 'ftn-a-vmk gray hidden' }) +
      I('ftn-a-fg-gap', 510, 12, '<div class="hd">検証 − 学習のギャップ</div><div class="ftn-a-grid" style="grid-template-columns:1fr 1fr 1fr">' +
        FG_GAP.map(function (g, e) { return '<div class="ftn-a-cell ' + (g > 0.3 ? 'red' : 'green') + '"><i>e' + e + '</i><b>' + f2(g) + '</b></div>'; }).join('') + '</div>',
        { w: 270, cls: 'card amber hidden' }) +
      I('ftn-a-fg-pk', 510, 126, '<div class="hd">どのエポックを残す？</div>' +
        '<div class="ftn-a-pk red ftn-a-off" id="ftn-a-fg-p0"><b>検証損失のみ → エポック ' + FG_VBEST + '</b><span>検証 ' + f2(FG_VA[FG_VBEST]) + ' · 汎用 −' + (FG_GE[0] - FG_GE[FG_VBEST]) + ' ポイント ✗</span></div>' +
        '<div class="ftn-a-pk amber ftn-a-off" id="ftn-a-fg-p1"><b>検証 + 汎用の低下 ≤ ' + FG_DROP + ' → エポック ' + FG_B1 + '</b><span>検証 ' + f2(FG_VA[FG_B1]) + ' · 汎用 −' + (FG_GE[0] - FG_GE[FG_B1]) + ' · 学習不足</span></div>' +
        '<div class="ftn-a-pk green ftn-a-off" id="ftn-a-fg-p2"><b>20% 混合 → エポック ' + FG_B2 + '</b><span>検証 ' + f2(FG_VM[FG_B2]) + ' · 汎用 −' + (FG_GM[0] - FG_GM[FG_B2]) + ' ポイント ✓</span></div>',
        { w: 270, cls: 'card purple hidden' }) +
      I('ftn-a-fg-mix', 510, 316, '<div class="hd">学習データの混合</div><div class="ftn-a-sm">' + FG_TASK + ' タスク + ' + FG_NGEN + ' 汎用 = ' + (FG_TASK + FG_NGEN) + '</div>' +
        '<div class="ftn-a-mixbar"><i class="blue" style="width:' + (100 - FG_SHARE * 100) + '%"></i><i class="green" style="width:' + (FG_SHARE * 100) + '%"></i></div>',
        { w: 270, cls: 'card green hidden' }) +
      note('ftn-a-fg-note', 510, 316, 270) +
      moral('ftn-a-fg-moral', 404, '評価は 2 つ見る：タスクと、それ以外のすべて'),
    steps: [
      { line: [0, 1], say: 'ShopCo は 5 エポックのファインチューニングを行います。<b>学習損失</b>はエポックごとに下がります： ' + FG_TR[0].toFixed(2) + ' → ' + FG_TR[5].toFixed(2) + '。順調に進んでいるように見えます。', run: function (a) {
        fgBase(a); fgLines(a, [0]); fgMark(a, -1);
      }, wait: 3200 },
      { line: [2, 6], say: '<b>検証損失</b>（モデルが学習に使っていないチケットでの損失）はエポック <b>' + FG_VBEST + '</b> まで下がり、その後上がります。そこから先、モデルは学んでいるのではなく暗記しています。', run: function (a) {
        fgBase(a); fgLines(a, [0, 1]); fgMark(a, FG_VBEST, 'amber', '検証損失の最小');
      }, wait: 3400 },
      { line: [4, 5], say: '検証と学習の<b>ギャップ</b>は広がっていきます： ' + f2(FG_GAP[0]) + ' → <b>' + f2(FG_GAP[5]) + '</b>。ギャップが広がるのは<b>過学習</b>の典型的な兆候です。', run: function (a) {
        fgBase(a); fgLines(a, [0, 1]); fgMark(a, FG_VBEST, 'amber', '検証損失の最小');
        a.show('ftn-a-fg-gap');
      }, wait: 3200 },
      { line: [3], say: '2 つ目の評価では、チケットとは関係のない<b>汎用的な</b>質問をします。スコアは ' + FG_GE[0] + '% から <b>' + FG_GE[5] + '%</b> まで下がります。モデルは知っていたことを<b>忘れて</b>いるのです。', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_VBEST, 'amber', '検証損失の最小'); a.show('ftn-a-fg-gap');
      }, wait: 3400 },
      { line: [6], say: '検証損失だけで選ぶとエポック ' + FG_VBEST + ' を残すことになりますが、汎用スキルはすでに <b>' + (FG_GE[0] - FG_GE[FG_VBEST]) + ' ポイント</b>下がっています。ユーザーは気づくでしょう。', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_VBEST, 'red', 'エポック ' + FG_VBEST); a.show('ftn-a-fg-gap');
        fgPick(a, 1);
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11], say: 'ルールを追加します：汎用スコアの低下は最大 ' + FG_DROP + ' ポイントまで。合格するのはエポック 0〜1 だけなので、<b>エポック ' + FG_B1 + '</b> を残します。安全ですが、タスクは学習不足です（検証 ' + f2(FG_VA[FG_B1]) + ').', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, FG_B1, 'amber', 'エポック ' + FG_B1); a.show('ftn-a-fg-gap');
        fgPick(a, 2);
      }, wait: 3600 },
      { line: [12, 13, 14, 15, 16], say: '対策は<b>汎用データを混ぜる</b>こと（「リプレイ」）です。タスクの例 ' + FG_TASK + ' 件に対して汎用の例を ' + FG_NGEN + ' 件加えると、各エポックの 20% がモデルに元のスキルを思い出させます。', run: function (a) {
        fgBase(a); fgLines(a, [0, 1, 3]); fgMark(a, -1); a.show('ftn-a-fg-gap'); fgPick(a, 2);
        a.show('ftn-a-fg-mix');
      }, wait: 3600 },
      { line: [17, 18], say: '混合データで再学習します。汎用スキルは <b>' + FG_GM[3] + '%</b> 前後を保ち、検証損失も以前とほぼ同じくらい良好です。', run: function (a) {
        fgBase(a); fgLines(a, [1, 2, 3, 4]); fgMark(a, -1); a.show('ftn-a-fg-gap'); fgPick(a, 2); a.show('ftn-a-fg-mix');
      }, wait: 3400 },
      { line: [19], say: '<b>エポック ' + FG_B2 + '</b> で両方のルールに合格します：検証 ' + f2(FG_VM[FG_B2]) + '、汎用の低下はわずか ' + (FG_GM[0] - FG_GM[FG_B2]) + ' ポイントです。エポック数を減らす、学習率を下げる、LoRA を使うといった方法でも忘却を減らせます。', run: function (a) {
        fgBase(a); fgLines(a, [1, 2, 3, 4]); fgMark(a, FG_B2, 'green', '採用 ' + FG_B2); a.show('ftn-a-fg-gap'); fgPick(a, 3); a.show('ftn-a-fg-mix');
      }, wait: 3600 },
      { line: [7, 19], say: 'エポックごとにチェックポイントを保存し、2 つの評価で選びます。学習損失だけで選んではいけません。', run: function (a) {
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
  var HP_LRS = [[0.02, '低すぎる', 'amber'], [0.3, 'ちょうどよい', 'green'], [1.05, '高すぎる', 'red']];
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
    level: 'mid', id: 'ft-hyperparams', title: '学習率、エポック数、バッチサイズ', pillar: '学習', file: 'schedule.py',
    tag: 'どのファインチューニングも 3 つの設定で決まります。<b>バッチサイズ</b>と<b>エポック数</b>で更新ステップの回数が決まり、<b>学習率</b>で各ステップの大きさが決まります。学習がそもそもうまくいくかどうかも学習率次第です。',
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
      I('ftn-a-hp-rs', 20, 12, '<div class="hd">実行シート</div>' + field('ftn-a-hp-f0', '例の数 N') + field('ftn-a-hp-f1', 'バッチサイズ') +
        field('ftn-a-hp-f2', 'エポックあたりのステップ数') + field('ftn-a-hp-f3', 'エポック数') + field('ftn-a-hp-f4', '合計ステップ数') + field('ftn-a-hp-f5', 'ウォームアップのステップ数（10%）'),
        { w: 250, cls: 'card blue hidden' }) +
      I('ftn-a-hp-sc', 290, 12, '<div class="ftn-a-ttl">学習率スケジュール</div>', { w: 490, h: 232, cls: 'region hidden', style: 'padding:10px 12px;box-sizing:border-box' }) +
      I('ftn-a-hp-y0', 298, SY(HP_PEAK) - 7, '2e-4', { w: 36, cls: 'ftn-a-axl hidden', style: 'text-align:right' }) +
      I('ftn-a-hp-y1', 298, SY(0) - 12, '0', { w: 36, cls: 'ftn-a-axl hidden', style: 'text-align:right' }) +
      [[0, 'ステップ 0'], [HP_W, String(HP_W)], [HP_T, String(HP_T)]].map(function (t, k) {
        return I('ftn-a-hp-x' + k, SX(t[0]) - 25, 202, t[1], { w: 50, cls: 'ftn-a-axl hidden', style: 'text-align:center' });
      }).join('') +
            I('ftn-a-hp-pw', SX(HP_W) + 6, SY(HP_PEAK) - 10, 'ウォームアップ終了 · ピーク', { cls: 'ftn-a-ptl amber hidden' }) +
      I('ftn-a-hp-pe', SX(HP_T) - 118, SY(0) - 52, '0 まで線形に減衰', { cls: 'ftn-a-ptl purple hidden' }) +
      HP_LRS.map(function (l, k) {
        var all = [9].concat(HP_H[k]);
        return I('ftn-a-hp-r' + k, 20 + k * 260, 262, '<div class="hd">lr ' + l[0] + ' · ' + l[1] + '</div><div class="ftn-a-bars">' +
          all.map(function (v, j) { return '<i id="ftn-a-hp-r' + k + 'b' + j + '"' + (j ? '' : ' class="ftn-a-first"') + '></i>'; }).join('') + '</div>' +
          '<div class="ftn-a-foot"><span>損失 9 →</span><b>' + all[8] + '</b></div>', { w: 240, cls: 'card ' + l[2] + ' hidden' });
      }).join('') +
      moral('ftn-a-hp-moral', 404, 'ステップ数を数え、ウォームアップし、まず学習率を探索する'),
    steps: [
      { line: [0, 1], say: 'ShopCo には学習例が <b>' + HP_N + '</b> 件あります。バッチサイズが <b>' + HP_B + '</b> なら、1 エポックは <b>' + HP_PE + '</b> 回の更新ステップです。1 バッチにつき 1 ステップです。', run: function (a) {
        hpSheet(a, false); a.text('ftn-a-hp-f3', '–'); a.text('ftn-a-hp-f4', '–'); a.text('ftn-a-hp-f5', '–');
      }, wait: 3200 },
      { line: [2], say: '3 エポックでは、すべての例を 3 回ずつ見ます：合計 <b>' + HP_T + '</b> ステップです。スケジュールが数えるのは、エポックではなくステップです。', run: function (a) {
        hpSheet(a, false); a.text('ftn-a-hp-f5', '–');
      }, wait: 3000 },
      { line: [3], say: 'バッチサイズ <b>' + HP_B2 + '</b> では <b>' + HP_T2 + '</b> ステップしかありません。各ステップはより多くの例を平均するので滑らかになりますが、ステップ数は減ります。バッチを大きくするときは、学習率を少し上げることがよくあります。', run: function (a) {
        hpSheet(a, true); a.text('ftn-a-hp-f5', '–');
      }, wait: 3800 },
      { line: [4, 5, 6, 7], say: 'バッチサイズ 16 に戻ります。学習率は 0 から始まり、<b>ウォームアップ</b>として最初の <b>' + HP_W + '</b> ステップ（10%）で上がっていきます。そのため、初期のノイズの多い勾配が事前学習済みの重みを壊すことはありません。', run: function (a) {
        hpSheet(a, false); hpSched(a, 1);
      }, wait: 3600 },
      { line: [8, 9, 10], say: 'その後、学習率は線形に<b>減衰</b>し、ステップ ' + HP_T + 'で 0 になります。序盤は大きなステップ、終盤は小さく慎重なステップです。lr_at(45) = 2e-4、lr_at(450) = 0。', run: function (a) {
        hpSheet(a, false); hpSched(a, 2);
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 15, 16, 17], say: 'ピークはどれくらいにすべきでしょうか？おもちゃの損失 (w − 3)² は <b>9</b> から始まります。lr <b>0.02</b> では、8 ステップかけても <b>' + HP_H[0][7] + '</b> までしか下がりません。遅すぎます。', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 1);
      }, wait: 3600 },
      { line: [18, 19], say: 'lr <b>0.3</b> では、2 ステップ後に損失が <b>' + HP_H[1][1] + '</b> になり、ステップ 5 で 0 になります。速くて安定しています。', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 2);
      }, wait: 3200 },
      { line: [15, 18, 19], say: 'lr <b>1.05</b> では、毎回のステップが最小値を<b>行き過ぎ</b>ます。損失は <b>' + HP_H[2][7] + '</b> まで上昇します。実際の学習では、損失の上昇や NaN として現れます。学習率を下げてください。', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 3);
        a.flash('ftn-a-hp-r2', 'shake');
      }, wait: 3800 },
      { line: [5, 18], say: '実務では、エポック数とバッチサイズを固定し、小さな実行でピーク学習率を 3〜4 通り試して、<b>検証</b>スコアが最も良いものを残します。', run: function (a) {
        hpSheet(a, false); hpSched(a, 2); hpPanels(a, 3);
        a.show('ftn-a-hp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lora': {
      facts: [
        ['Adapter', '凍結したモデルの横に追加する、学習可能な小さな層。LoRA が最も一般的な種類'],
        ['ランク r', 'A 行列と B 行列の幅。4〜64 が一般的。r が大きいほど表現力が増え、ファイルも大きくなる'],
        ['対象モジュール', 'どの行列にアダプターを付けるか（アテンションの q/v だけ、またはすべての線形層）。対象が多いほどパラメータも増える'],
        ['マルチアダプター提供', 'GPU メモリにはベースを 1 つだけ置き、リクエストや顧客ごとに別のアダプターを使う'],
        ['統合', 'W′ = W + scale·B·A で、リクエストごとのアダプターのコストがない普通のモデルが 1 つできる'],
        ['ほかのトラック', 'LLM トラックの「LoRA ファインチューニング」のレッスンで、PyTorch の層と alpha/r のスケールを扱っている']
      ],
      pitfalls: [
        '学習時とは異なるバージョンのベースモデルにアダプターを読み込む。',
        '量子化したベースに統合し、その後の品質を確認しない。',
        '「念のため」にランクを非常に高くする。メモリを消費し、小さなデータセットでは過学習することがある。'
      ],
      uses: [
        '1 つの共有モデルで多数の顧客に対応し、顧客ごとに専用のアダプターを使う。',
        'タスク（タグ付け、要約）ごとにアダプターを分けて保持し、リクエストごとに切り替える。',
        '単一の GPU での大規模モデルのファインチューニング。'
      ],
      interview: [
        { q: 'LoRA アダプターがこれほど小さいのはなぜですか？', a: 'アダプターを付けた層ごとに、d × d の重み全体ではなく、2 つの細い行列（r × d と d × r）だけを学習するからです。r = 8、d = 4096 なら、約 1,680 万個ではなく 65,536 個の数値で済みます。' },
        { q: 'アダプターを統合するのはどんなときで、分けておくのはどんなときですか？', a: '1 つのモデルで 1 つのユースケースに対応し、リクエストごとのオーバーヘッドをなくしたいときは統合します。1 つのベースで多数のアダプターを提供し、リクエストごとに切り替えたいときは分けておきます。' },
        { q: 'LoRA は常にフルファインチューニングと同じ品質になりますか？', a: '狭いタスクでは近い品質になることが多いですが、保証はありません。振る舞いやドメインを大きく変える場合は、フルファインチューニングや高いランクのほうが良いこともあります。自分の評価セットで測定してください。' }
      ]
    },

    'forgetting': {
      facts: [
        ['過学習', '学習損失が下がり続ける一方で検証損失が上がる：モデルが例を暗記している'],
        ['破滅的忘却', '狭いタスクでファインチューニングすると、ベースモデルが持っていたスキルが劣化する'],
        ['2 つの評価', 'タスクの検証セットに加え、ファインチューニングで悪化させてはいけない汎用の「回帰」セット'],
        ['リプレイ / データ混合', '汎用データや以前のタスクのデータを、ファインチューニング用のセットに少し加える'],
        ['その他の手段', 'エポック数を減らす、学習率を下げる、LoRA（学習する重みが少ない）、早期終了'],
        ['ほかのトラック', 'ニューラルネットワークのトラックでは学習曲線を一般的に扱う。ここでは忘却とチェックポイントの選び方に焦点を当てる']
      ],
      pitfalls: [
        '学習損失が最も低いという理由で、最後のチェックポイントを選ぶ。',
        '新しいタスクだけをテストし、後でユーザーのほかのリクエストが悪化していたと気づく。',
        '学習データと重なる汎用評価セットを使う。'
      ],
      uses: [
        '保存したチェックポイントのうち、どれをデプロイするか選ぶ。',
        'リリースの基準を設定する：「汎用セットでの低下は N ポイントまで」。',
        'リプレイデータをどれだけ混ぜるか決める。'
      ],
      interview: [
        { q: '破滅的忘却とは何ですか？', a: '新しいデータでの学習が、モデルが以前に学んだことを上書きしてしまい、古いタスクや汎用タスクでの性能が大きく下がることです。狭いタスクのファインチューニングでは特に起こりやすくなります。' },
        { q: 'ファインチューニング後、チェックポイントはどう選びますか？', a: 'エポックごと（または N ステップごと）に保存し、それぞれをタスクの検証セットと汎用セットで評価します。そして、汎用セットでの低下が合意した範囲内に収まるもののうち、タスクのスコアが最も良いものを選びます。' },
        { q: '忘却を減らす方法を 3 つ挙げてください。', a: '汎用データを混ぜる（リプレイ）、エポック数を減らすか学習率を下げる、そして LoRA のように変更する重みが少ないパラメータ効率の良い手法を使うことです。' }
      ]
    },

    'ft-hyperparams': {
      facts: [
        ['ステップ関数', '1 つのバッチによる 1 回の重み更新。1 エポックあたりのステップ数 = 例の数 ÷ バッチサイズ'],
        ['エポック', '学習データを 1 周すること。ファインチューニングでは 1〜3 が多く、小さなデータセットではもっと多いこともある'],
        ['ウォームアップ', '学習初期の不安定さを避けるため、最初の数 % のステップで学習率を 0 から徐々に上げる'],
        ['減衰', '終盤に学習率を下げ（線形またはコサイン）、小さく慎重な更新にする'],
        ['よく使われるピーク値', 'あくまで大まかな出発点：LoRA は 1e-4〜2e-4 程度が多く、フルファインチューニングは通常それより低い（1e-5 程度）'],
        ['勾配累積', 'メモリが足りないとき、複数の小さなバッチで勾配を足し合わせ、大きなバッチのように振る舞わせる']
      ],
      pitfalls: [
        'バッチサイズを変えたのに、スケジュールのステップ数を同じままにする。',
        '学習率が高すぎるだけなのに、NaN や発散する損失をデータの問題と考える。',
        '全データで多くの設定を一度に探索する。まず小さな実行で学習率を探索する。'
      ],
      uses: [
        'N、バッチサイズ、エポック数から、学習の長さとコストを見積もる。',
        '損失が平坦（lr が低すぎる）または発散する（lr が高すぎる）学習を診断する。',
        '小さなバッチと勾配累積で、ファインチューニングをメモリに収める。'
      ],
      interview: [
        { q: 'バッチサイズを 2 倍にしました。ステップ数はどうなりますか？', a: '同じエポック数なら半分になります。各ステップでより多くの例を使うため滑らかになるので、学習率を少し上げるか、少し長く学習することがよくあります。' },
        { q: 'ファインチューニングでウォームアップを使うのはなぜですか？', a: '開始直後はオプティマイザーの統計が安定しておらず、勾配が大きくなることがあります。短いウォームアップで最初の更新を小さく保てば、事前学習済みの重みを傷つけずに済みます。' },
        { q: '数百ステップ後に損失が上がり、NaN になります。最初に何を試しますか？', a: 'ピーク学習率を下げます（ウォームアップも確認します）。損失の発散は、ステップが大きすぎることを示す典型的な兆候です。' }
      ]
    }
  });
})();
