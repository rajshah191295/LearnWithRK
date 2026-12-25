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
      F('GPU には同時に <b>{0} シーケンス</b>分の場所（スロット）があります。6 つのリクエストが待っていて、それぞれ必要な出力トークン数が違います。', CB_SLOTS),
      F('<b>静的バッチ処理</b>: 4 つのリクエストを取り、<b>最も長い</b>もの（{0} トークン）が終わるまで一緒に実行します。', 8),
      F('R2 は 2 ステップ、R4 は 3 ステップで終わりますが、そのスロットはバッチが終わるまで<b>空き</b>のままです: {1} スロットステップのうち {0} が遊んでいます。', CB_IDLE1, 8 * CB_SLOTS),
      F('次に R5 と R6 が 2 つ目のバッチとして実行されます。合計 <b>{0} ステップ</b>、スロットが忙しかったのは時間の <b>{1}%</b> だけです。', CB_A.steps, CB_UA),
      F('<b>連続バッチ処理</b>: スケジューラは<b>毎ステップ</b>バッチを見直します。シーケンスが終わると、待っているリクエストがすぐにそのスロットに入ります。'),
      F('R5 はステップ 3、R6 はステップ 4 で参加します。すべてが <b>{0} ステップ</b>で終わり、スロットは時間の <b>{1}%</b> 忙しく働きます。', CB_B.steps, CB_UB),
      F('同じ GPU、同じ {0} トークン: ステップあたり {2} ではなく {1} トークン。スループットは <b>{3}×</b> です。', CB_TOK, (CB_TOK / CB_B.steps).toFixed(2), (CB_TOK / CB_A.steps).toFixed(2), (CB_A.steps / CB_B.steps).toFixed(2)),
      F('レイテンシも良くなります: 他人の長い答えを待つ人はいません。R6 は {1} ステップではなく <b>{0}</b> ステップで終わります。', CB_B.done[5], CB_A.done[5]),
      F('最近のサービングエンジンは標準でこの方式でバッチ処理します。LLM サービングで最大級の改善の 1 つです。')
    ];
    note(a, 'taiinfra-cb-n', k >= 5 ? 'green' : k >= 2 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'continuous-batching', title: '静的バッチ処理と連続バッチ処理', pillar: 'サービング', file: 'batching.py',
    tag: '答えの長さはばらばらです。<b>静的バッチ処理</b>は最も長い答えを待ちます。<b>連続バッチ処理</b>はシーケンスが終わった瞬間にスロットを補充するので、GPU は忙しく働き続け、短い答えは早く返ります。',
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
      I('taiinfra-cb-ql', 20, 10, '待っているリクエスト · それぞれの出力トークン数', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-q', 20, 30, CB_LEN.map(function (n, i) { return '<span class="taiinfra-tok taiinfra-cbx-t q' + i + '">R' + (i + 1) + ' · ' + n + '</span>'; }).join(''), { w: 460, cls: 'hidden' }) +
      I('taiinfra-cb-al', 20, 74, '静的バッチ処理', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-a', 20, 92, cbGrid('a'), { w: 452, cls: 'hidden' }) +
      I('taiinfra-cb-bl', 20, 188, '連続バッチ処理', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-cb-b', 20, 206, cbGrid('b'), { w: 452, cls: 'hidden' }) +
      I('taiinfra-cb-ka0', 495, 80, '<i>静的: ステップ</i><b>14</b>', { w: 140, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-cb-ka1', 645, 80, '<i>スロット稼働率</i><b>46.4%</b>', { w: 135, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-cb-kb0', 495, 212, '<i>連続: ステップ</i><b>8</b>', { w: 140, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cb-kb1', 645, 212, '<i>スロット稼働率</i><b>81.3%</b>', { w: 135, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cb-late', 495, 146, '<div class="taiinfra-cap"><b>R6 完了</b>: ステップ 14 → <b>5</b></div><div class="taiinfra-cap"><b>R2 完了</b>: ステップ 8 → <b>2</b></div>',
        { w: 285, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-cb-n', 20, 306, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-cb-moral', 396, '空いたスロットを毎ステップ補充: スループットが上がり、待ち時間は短く'),
    steps: [
      { line: [0, 1, 2], say: 'GPU 1 枚は同時に <b>4 シーケンス</b>を処理できます。6 つのリクエストが待っていて、答えの長さはばらばらです。', run: function (a) { cbDraw(a, 0); }, wait: 3200 },
      { line: [4, 5, 6, 7], say: '<b>静的バッチ処理</b>は 4 つのリクエストをまとめ、その中で<b>最も長い</b>答えが終わるまで実行します。', run: function (a) { cbDraw(a, 1); }, wait: 3200 },
      { line: [7], say: '短い答えは早く終わりますが、そのスロットはグループ全体が終わるまで<b>遊んで</b>います。GPU は無駄に待っているだけです。', run: function (a) { cbDraw(a, 2); }, wait: 3400 },
      { line: [8], say: '残りの 2 つは 2 つ目のグループとして実行されます。合計 <b>14 ステップ</b>で、スロットが忙しかったのは半分以下の時間です。', run: function (a) { cbDraw(a, 3); }, wait: 3400 },
      { line: [10, 11, 14, 15, 16], say: '<b>連続バッチ処理</b>は毎ステップ確認します。スロットが空くとすぐに、次の待っているリクエストが入ります。', run: function (a) { cbDraw(a, 4); }, wait: 3600 },
      { line: [17, 18, 20], say: '6 つのリクエストすべてが <b>8 ステップ</b>で終わり、スロットは時間の 81% 忙しく働きます。', run: function (a) { cbDraw(a, 5); }, wait: 3200 },
      { line: [22, 23], say: '同じ 26 トークンをより少ないステップで: 同じ GPU から約 <b>1.75×</b> のスループット。', run: function (a) { cbDraw(a, 6); }, wait: 3200 },
      { line: [15, 16], say: 'ユーザーにも得です。短いリクエストが他人の長い答えの後ろで待つことはもうありません: R6 は 14 ではなく <b>5 ステップ</b>で終わります。', run: function (a) { cbDraw(a, 7); }, wait: 3600 },
      { line: [11], say: 'サービングエンジンを選ぶときは、<b>連続バッチ処理</b>に対応しているか確認しましょう。サービングで最も安上がりで大きな改善の 1 つです。', run: function (a) { cbDraw(a, 8); }, wait: 3600 }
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
      F('例のモデルには {0}B 個（B は 10 億）の重みがあります。fp16（各 2 バイト）で保存すると <b>{1} GB</b>。', QZ_P / 1e9, QZ_GB[0]),
      F('<b>量子化</b>は各重みをより少ないビットで保存します: int8 は 1 バイト（{0} GB）、int4 は半バイト（<b>{1} GB</b>）。', QZ_GB[1], QZ_GB[2]),
      F('方法: 重みの小さなグループを取り、最大の重みが最上位のレベルになるよう<b>スケール</b>を選びます。int4 なら: {0} ÷ 7 = {1}。', 0.97, QZ_SCALE.toFixed(3)),
      F('各重みは −7 から 7 の整数になります。スケールを掛けて戻すと近い値になりますが、正確ではありません: ここでの最大誤差は {0} です。', QZ_ERR.toFixed(3)),
      F('重みには {1} GB の GPU の約 {0}% を使い、残りは KV キャッシュ用: 1 枚あたり {2} GB。つまり GPU は <b>{3}、{4}、{5}</b> 枚。', QZ_USE * 100, QZ_GPU, QZ_BUDGET, QZ_GPUS[0], QZ_GPUS[1], QZ_GPUS[2]),
      F('GPU 1 時間 ${0} で 1 か月: fp16 は <b>${1}</b>、int4 は <b>${2}</b>。', QZ_PRICE, comma(QZ_COST[0]), comma(QZ_COST[2])),
      F('デコードはトークンごとにすべての重みを読むので、int4 はトークンあたり<b>{0} 分の 1 のデータ</b>しか動かしません。メモリ律速のデコードでは、トークンも速くなります。', QZ_GB[0] / QZ_GB[2]),
      F('品質は少し落ちることがあります。チーム独自のテストセットでは: {0} → {1} → {2}。切り替える前に<b>自分の</b>タスクで測りましょう。', QZ_FMT[0][2].toFixed(1), QZ_FMT[1][2].toFixed(1), QZ_FMT[2][2].toFixed(1)),
      F('少ないビット: 小さく、安く、多くの場合速い。代わりに、測定済みのわずかな品質低下。')
    ];
    note(a, 'taiinfra-qz-n', k >= 7 ? 'amber' : k >= 4 ? 'green' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'quantization', title: '量子化: 重みあたりのビットを減らす', pillar: '効率', file: 'quantize.py',
    tag: '<b>量子化</b>は重みを 16 ビットではなく 8 ビットや 4 ビットで保存します。必要な GPU は減り、トークンごとに読むメモリも減ります。代わりに精度がわずかに下がるので、必ず<b>測定</b>します。',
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
      I('taiinfra-qz-cl', 20, 12, '重み（GB）', { cls: 'taiinfra-lbl hidden' }) +
      QZ_FMT.map(function (f, i) {
        return I('taiinfra-qz-c' + i, 24 + i * 70, 36, '<i id="taiinfra-qz-c' + i + 'f" class="' + QZ_TONE[i] + '"></i>', { w: 52, h: 150, cls: 'taiinfra-col hidden' }) +
          I('taiinfra-qz-x' + i, 14 + i * 70, 192, '<b>' + f[0] + '</b><br>' + QZ_GB[i] + ' GB', { w: 72, cls: 'taiinfra-cap taiinfra-qz-xl hidden' });
      }).join('') +
      I('taiinfra-qz-wl', 250, 12, 'int4 · 重みの 1 グループ', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-qz-wh', 250, 32, '<span style="width:70px">weight</span><span style="width:60px" class="r">level</span><span style="width:70px" class="r">restored</span>', { w: 220, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      QZ_W.map(function (w, i) {
        return I('taiinfra-qz-w' + i, 250, 56 + i * 30, '<span style="width:70px">' + w.toFixed(2) + '</span><span id="taiinfra-qz-w' + i + 'q" style="width:60px" class="r b"></span>' +
          '<span id="taiinfra-qz-w' + i + 'r" style="width:70px" class="r"></span>', { w: 220, h: 26, cls: 'taiinfra-tbl blue hidden' });
      }).join('') +
      I('taiinfra-qz-sc', 250, 178, 'スケール = 0.97 ÷ 7 = <b>0.139</b>', { w: 220, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-qz-tl', 500, 12, 'Orca-70B のサービング', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-qz-th', 500, 32, '<span style="width:44px">形式</span><span style="width:44px" class="r">GPU</span><span style="width:84px" class="r">$ / 月</span><span style="width:60px" class="r">スコア</span>', { w: 280, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      QZ_FMT.map(function (f, i) {
        return I('taiinfra-qz-t' + i, 500, 56 + i * 34, '<span style="width:44px" class="b">' + f[0] + '</span><span id="taiinfra-qz-t' + i + 'g" style="width:44px" class="r b"></span>' +
          '<span id="taiinfra-qz-t' + i + 'c" style="width:84px" class="r"></span><span id="taiinfra-qz-t' + i + 's" style="width:60px" class="r"></span>', { w: 280, h: 30, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-qz-n', 20, 252, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-qz-moral', 380, '量子化でメモリとお金を節約。ただし品質は自分のタスクで測る'),
    steps: [
      { line: [0, 1], say: '700 億パラメータのモデルを 16 ビットの数値で持つと、重みだけで <b>140 GB</b>: 80 GB の GPU 1 枚を超えます。', run: function (a) { qzDraw(a, 0); }, wait: 3200 },
      { line: [2, 3], say: '<b>量子化</b>は各重みをより少ないビットで保存します。8 ビットならモデルは 70 GB、4 ビットならわずか <b>35 GB</b>。', run: function (a) { qzDraw(a, 1); }, wait: 3200 },
      { line: [5, 6, 7], say: 'こつは重みの小さなグループごとの<b>スケール</b>です。グループ内の最大の重みが、int4 の最上位レベル 7 になります。', run: function (a) { qzDraw(a, 2); }, wait: 3400 },
      { line: [8, 9], say: '各重みは整数のレベルに丸められます。掛け戻すと<b>近いが正確ではない</b>値になります。この丸めが品質の代償です。', run: function (a) { qzDraw(a, 3); }, wait: 3600 },
      { line: [11, 12, 13, 14], say: '各 GPU の約 30% を KV キャッシュ用に残します。すると fp16 は <b>GPU 3 枚</b>、int8 は 2 枚、int4 は <b>1 枚</b>に入ります。', run: function (a) { qzDraw(a, 4); }, wait: 3600 },
      { line: [15], say: 'GPU が減れば請求も減ります: 例の料金で、fp16 は月約 <b>$6,570</b>、int4 は <b>$2,190</b>。', run: function (a) { qzDraw(a, 5); }, wait: 3400 },
      { line: [3], say: 'デコードはメモリ律速で、int4 はトークンあたり<b>4 分の 1 のデータ</b>しか読まないので、トークンも速く出ることが多いです。', run: function (a) { qzDraw(a, 6); }, wait: 3400 },
      { line: [17], say: '品質はわずかに下がるかもしれません。<b>自分のテストセット</b>を実行しましょう: ここでは 86.0 → 85.8 → 84.1。その低下がタスクにとって許容できるか判断します。', run: function (a) { qzDraw(a, 7); }, wait: 3800 },
      { line: [7, 14], say: '量子化は多くの場合、サービングを安くする<b>最初のレバー</b>です。評価をいつもセットにしましょう。', run: function (a) { qzDraw(a, 8); }, wait: 3400 }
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
    a.text('taiinfra-sl-ax', k >= 2 ? F('20 件のリクエスト、速い順に並べ替え') : F('20 件のリクエスト、到着順'));
    a.text('taiinfra-sl-k0v', comma(slMean(data)) + ' ms');
    a.text('taiinfra-sl-k1v', comma(p50) + ' ms');
    a.text('taiinfra-sl-k2v', comma(p95) + ' ms');
    a.text('taiinfra-sl-k3v', slOk(data) + '%');
    tone(a, 'taiinfra-sl-k2 taiinfra-sl-k3', k >= 6 ? 'green' : k >= 4 ? 'red' : 'amber');
    SL_LOAD.forEach(function (r, i) { a.css('taiinfra-sl-l' + i + 'f', 'width', k >= 7 ? pct(r[1] / SL_LOAD[2][1]) : '0%'); });
    var notes = [
      F('1 分間のトラフィックにおける 20 件のリクエストの最初のトークンまでの時間。ほとんどは速いですが、いくつかは違います。'),
      F('<b>平均</b>は {0} ms。問題なさそうですが、速い 18 件と遅い 2 件を混ぜた値で、誰の体験も表していません。', comma(slMean(SL_ARR))),
      F('並べ替えます。<b>p50</b>（中央値）は 10 番目の値: <b>{0} ms</b>。ユーザーの半分はこれより短い時間しか待っていません。', slP(SL_ARR, 50)),
      F('<b>p95</b> は 20 件中 19 番目: <b>{0} ms</b>。20 人に 1 人はこれ以上待ち、不満を言うのはその人たちです。', slP(SL_ARR, 95)),
      F('<b>SLO</b> の内容: リクエストの {0}% が {1} ms 以内に最初のトークンを受け取る。達成したのは <b>{2}%</b> だけなので、目標は未達です。', SL_TARGET, SL_SLO, slOk(SL_ARR)),
      F('<b>エラーバジェット</b>は遅くてもよい 5%、つまり 20 件に 1 件です。この 1 分間は 2 件使いました。こういう時間が続くと、直るまで新しいリリースは止まります。'),
      F('遅い 2 件はどちらも巨大なプロンプトでした。長いプロンプトを専用のキューに送ると、p95 は <b>{0} ms</b> に下がり、{1}% が SLO を満たします。', slP(SL_FIXED, 95), slOk(SL_FIXED)),
      F('最も効くのは負荷です。稼働率 {0}% では p95 は {1} ms、{2}% ではリクエストがキューに並び始めて <b>{3} ms</b> に跳ね上がります。', SL_LOAD[0][0], SL_LOAD[0][1], SL_LOAD[2][0], comma(SL_LOAD[2][1])),
      F('パーセンタイルを SLO に照らして追跡し、テールが短く保てるだけの予備容量を持ちましょう。')
    ];
    note(a, 'taiinfra-sl-n', k >= 6 ? 'green' : k >= 4 ? 'red' : 'blue', notes[k]);
  };
  S.push({
    level: 'mid', id: 'latency-slo', title: 'レイテンシのパーセンタイルと SLO', pillar: '信頼性', file: 'slo.py',
    tag: '平均は遅いリクエストを隠します。サービングのチームは<b>パーセンタイル</b>（p50、p95、p99）を見て、「最初のトークンの 95% を 800 ms 以内に」のような<b>サービスレベル目標</b>を約束します。',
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
      I('taiinfra-sl-k0', 550, 20, '<i>平均</i><b id="taiinfra-sl-k0v"></b>', { w: 110, cls: 'taiinfra-kpi sm gray hidden' }) +
      I('taiinfra-sl-k1', 670, 20, '<i>p50</i><b id="taiinfra-sl-k1v"></b>', { w: 110, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-sl-k2', 550, 82, '<i>p95</i><b id="taiinfra-sl-k2v"></b>', { w: 110, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-sl-k3', 670, 82, '<i>SLO 以内</i><b id="taiinfra-sl-k3v"></b>', { w: 110, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-sl-lt', 550, 150, 'GPU 負荷別の p95', { cls: 'taiinfra-lbl hidden' }) +
      SL_LOAD.map(function (r, i) {
        return I('taiinfra-sl-l' + i, 550, 170 + i * 22, '<span class="taiinfra-hn" style="width:72px">' + r[0] + '% 稼働</span><span class="taiinfra-track ' + (i === 2 ? 'red' : 'blue') + '"><i id="taiinfra-sl-l' + i + 'f"></i></span>' +
          '<span class="taiinfra-hv" style="width:62px">' + comma(r[1]) + ' ms</span>', { w: 230, cls: 'taiinfra-hrow hidden' });
      }).join('') +
      I('taiinfra-sl-n', 20, 290, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-sl-moral', 392, '平均ではなくパーセンタイルを約束し、テールのための余裕を残す'),
    steps: [
      { line: [0, 1, 2], say: '1 分間の 20 件のリクエストの<b>最初のトークンまでの時間</b>です。ほとんどの棒は短く、2 本が目立ちます。', run: function (a) { slDraw(a, 0); }, wait: 3200 },
      { line: [3], say: '<b>平均</b>は 434 ms。実際に 434 ms 待った人はいません: ほとんどはずっと短く、2 人はずっと長く待ちました。', run: function (a) { slDraw(a, 1); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: '値を並べ替えます。真ん中の値、<b>p50</b>（中央値）は 270 ms: 典型的なユーザーの体験です。', run: function (a) { slDraw(a, 2); }, wait: 3400 },
      { line: [9], say: '<b>p95</b> は 900 ms: 20 人に 1 人は少なくともこれだけ待ちます。ユーザーが何千人もいれば、大勢です。', run: function (a) { slDraw(a, 3); }, wait: 3400 },
      { line: [11, 12, 13], say: 'チームの <b>SLO</b> は 95% を 800 ms 以内。達成したのは 90% だけなので、この 1 分間は目標を<b>未達</b>です。', run: function (a) { slDraw(a, 4); }, wait: 3600 },
      { line: [11], say: '許される 5% の遅いリクエストが<b>エラーバジェット</b>です。使い切ったら、新機能より信頼性の作業を優先します。', run: function (a) { slDraw(a, 5); }, wait: 3600 },
      { line: [15, 16, 17], say: '遅い 2 件はどちらも巨大なプロンプトでした。長いプロンプトに専用のキューを与えると、p95 は <b>600 ms</b> に下がります。', run: function (a) { slDraw(a, 6); }, wait: 3600 },
      { line: [19], say: 'テールは満杯に近いほど急に伸びます: 稼働率 50% で p95 は 400 ms ですが、90% ではリクエストがキューに並び始め <b>1,500 ms</b>。', run: function (a) { slDraw(a, 7); }, wait: 3800 },
      { line: [11, 19], say: 'SLO は<b>パーセンタイル</b>で決め、エラーバジェットの消費が速いときにアラートを出し、GPU を 100% で動かさないようにしましょう。', run: function (a) { slDraw(a, 8); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'continuous-batching': {
      facts: [['静的バッチ処理', '決まったリクエストのグループを、最も長いものが終わるまで一緒に実行する。'],
        ['連続バッチ処理', 'スケジューラがデコードの毎ステップでシーケンスを追加・削除する（インフライトバッチ処理とも呼ぶ）。'],
        ['スロット', '実行中のバッチに 1 シーケンス分の場所。KV キャッシュのメモリで制限される。'],
        ['スループット', 'GPU の全ユーザー合計で 1 秒に生成されるトークン数。']],
      pitfalls: ['同じ長さのテスト用プロンプトでスループットを測り、実際のトラフィックで静的バッチ処理が生む空きスロットを見逃す。',
        'バッチを大きくしすぎて、各ユーザーのトークンあたりの時間がレイテンシ目標を破る。',
        'スロットに KV キャッシュのメモリが必要なことを忘れる: メモリが許す以上のスロットは、待ちやプリエンプションを起こす。'],
      uses: ['サービングエンジンを選ぶ: チャットのトラフィックには連続バッチ処理が必須。',
        'エンジンを更新した後、同じ GPU でずっと多くのユーザーに応えられる理由を説明する。'],
      interview: [{ q: '答えの長さのばらつきが大きいとき、連続バッチ処理が最も効くのはなぜですか？', a: '静的バッチ処理では各スロットが最も長い答えを待つので、短い答えはスロットを遊ばせます。連続バッチ処理はシーケンスが終わるとすぐにスロットを補充するので、遊ぶ時間も待ち時間も縮みます。' }]
    },
    'quantization': {
      facts: [['量子化', '重み（場合によっては活性値や KV キャッシュも）を 8 ビットや 4 ビットなど、より少ないビットで保存すること。'],
        ['スケール', '重みのグループごとの乗数。整数のレベルを実際の値に戻す。'],
        ['グループサイズ', '1 つのスケールを共有する重みの数。グループが小さいほど正確だが、保存するスケールが増える。'],
        ['評価セット', 'モデルのバージョンを比べるための、タスクと期待する答えの自分専用の固定リスト。']],
      pitfalls: ['公開ベンチマークがほとんど変わらなかったからと、自分のタスクを試さずに 4 ビットに切り替える。',
        'どのサービングエンジンと GPU でもあらゆる形式が速く動くと思い込む。計画する前に対応状況を確認する。',
        '重みのメモリだけを数え、KV キャッシュにも場所が必要なことを忘れる。'],
      uses: ['大きなモデルを少ない GPU に収めて、毎月の請求を減らす。',
        '小さい・古い GPU や、開発用のノート PC でモデルを動かす。'],
      interview: [{ q: '本番のモデルを量子化する前に何を確認しますか？', a: '節約できるメモリと必要な GPU 数、実際のエンジンとハードウェアでの速度、そして自分たちの評価セットでの品質、特に最も難しいケースです。その後、段階的に展開し、本番の指標を比べます。' }]
    },
    'latency-slo': {
      facts: [['p50 / p95 / p99', 'リクエストの 50%、95%、99% がその値以下になる値。'],
        ['SLO', 'サービスレベル目標: 例えばリクエストの 95% を 800 ms 以内、のような社内の目標。'],
        ['SLA', '契約上の約束。通常 SLO より緩く、守れないとペナルティがある。'],
        ['エラーバジェット', 'SLO を外れてもよいリクエストの割合。例えば 5%。']],
      pitfalls: ['平均レイテンシを報告し、ユーザーが実際に感じる遅いテールを隠す。',
        'ほんの数件のリクエストから p99 を計算する: 安定したテールの数字には多くのサンプルが必要。',
        '複数サーバーのパーセンタイルを平均する。代わりに生データやヒストグラムを結合する。'],
      uses: ['AI 機能の SLO を書く: TTFT と出力トークンあたりの時間に別々の目標を設ける。',
        'p95 を目標内に保つために、どれだけ GPU の予備容量を持つかを決める。'],
      interview: [{ q: '満杯に近づくと、テールレイテンシが急に伸びるのはなぜですか？', a: 'GPU がほぼ常に忙しいと、新しいリクエストは他の処理中に届くことが多く、キューに並びます。稼働率が 100% に近づくにつれ、キューの時間は負荷よりずっと速く伸びます。' }]
    }
  });
})();
