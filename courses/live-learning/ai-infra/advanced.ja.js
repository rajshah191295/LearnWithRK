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
      var gb = 0, t = 'gray', txt = F('空き · {0} GB', PA_GPU);
      if (mode === 'dp') { gb = PA_GPU; t = 'red'; txt = F('全体のコピー: {0} GB は入りません', PA_GB); }
      if (mode === 'tp2') { gb = i < 2 ? PA_GB / 2 : 0; t = i < 2 ? 'blue' : 'gray'; txt = i < 2 ? F('各層の半分 · {0} GB', PA_GB / 2) : F('未使用'); }
      if (mode === 'tp4') { gb = PA_GB / 4; t = 'blue'; txt = F('各層の 4 分の 1 · {0} GB', PA_GB / 4); }
      if (mode === 'pp') { gb = PA_GB / 4; t = 'purple'; txt = F('層 {0}–{1} · {2} GB', i * 20 + 1, (i + 1) * 20, PA_GB / 4); }
      tone(a, 'taiinfra-pa-g' + i, t);
      a.text('taiinfra-pa-g' + i + 't', txt);
      a.css('taiinfra-pa-g' + i + 'f', 'width', pct(gb / PA_GPU));
    });
    a.rm('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2', 'drawn dashed');
    if (k === 4) a.add('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2', 'drawn dashed');
    if (k === 5) a.draw('taiinfra-pa-w0 taiinfra-pa-w1 taiinfra-pa-w2');
    var ex = k === 5 ? F('各 GPU は次の GPU に<b>活性値</b>だけを送ります。通信が少ないので、ステージを別々のサーバーに置けます。')
      : k >= 8 ? F('よくある組み合わせ: サーバー内は<b>テンソル</b>並列、サーバー間は<b>パイプライン</b>並列、コピーを増やすには<b>データ</b>並列。')
        : F('テンソル並列の GPU は<b>層ごと</b>に部分結果を交換します。GPU 間の高速リンクがある 1 台のサーバー内に収めましょう。');
    tone(a, 'taiinfra-pa-ex', k === 5 ? 'purple' : k >= 8 ? 'green' : 'amber');
    a.text('taiinfra-pa-ex', ex);
    a.text('taiinfra-pa-kbv', k >= 7 ? PA_B[1] + '%' : PA_B[0] + '%');
    a.text('taiinfra-pa-kbl', k >= 7 ? F('マイクロバッチ 12 個での遊び時間') : F('マイクロバッチ 4 個での遊び時間'));
    tone(a, 'taiinfra-pa-kb', k >= 7 ? 'green' : 'amber');
    var notes = [
      F('このモデルの重みには {0} GB が必要です。GPU 1 枚は {1} GB。入らないので、処理を分割する必要があります。', PA_GB, PA_GPU),
      F('<b>データ並列</b>は各 GPU にモデル全体のコピーを置きます。トラフィック対応の容量は増えますが、モデルが GPU 1 枚に入る場合だけです。今回は入りません。'),
      F('<b>テンソル並列</b>は各層の行列を切り分けます。GPU 2 枚なら各 GPU が半分の {0} GB を持ちます。入りますが、KV キャッシュの余地はほとんど残りません。', PA_GB / 2),
      F('GPU 4 枚なら各 GPU が 4 分の 1 の {0} GB を持ち、KV キャッシュ用に GPU ごとに <b>{1} GB</b> が残ります。', PA_GB / 4, PA_GPU - PA_GB / 4),
      F('代償: 層ごとに GPU が部分結果をまとめます（<b>all-reduce</b>）。1 トークンごとに何度も発生する大量の通信です。'),
      F('<b>パイプライン並列</b>は各 GPU に {0} 層ずつのまとまりを割り当てます。リクエストは GPU 1 → 2 → 3 → 4 と流れます。', PA_LAYERS / PA_N),
      F('ただし、各ステージは仕事が届くまで待ちます。マイクロバッチ 4 個では GPU は時間の <b>{0}%</b> を遊んでいます。これがパイプラインの<b>バブル</b>です。', PA_B[0]),
      F('マイクロバッチを増やすとバブルは縮みます: (ステージ数 − 1) ÷ (マイクロバッチ数 + ステージ数 − 1) = 3 ÷ 15 = <b>{0}%</b>。', PA_B[1]),
      F('リンクが運べる量で分け方を選び、遊んでいる時間を測りましょう。')
    ];
    note(a, 'taiinfra-pa-n', k >= 7 ? 'green' : k === 1 ? 'red' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'parallelism', title: 'モデルを複数の GPU に分割する', pillar: 'スケール', file: 'parallel.py',
    tag: 'モデルが GPU 1 枚に入らないときは分割します。<b>テンソル並列</b>は各層を切り分け、<b>パイプライン並列</b>は GPU ごとに層のまとまりを割り当て、<b>データ並列</b>はトラフィックに合わせて全体のコピーを増やします。',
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
      I('taiinfra-pa-m', 20, 10, '<div class="hd">Orca-70B · 80 層</div>fp16 の重み: <b>140 GB</b> · GPU 1 枚は <b>80 GB</b>', { w: 760, cls: 'taiinfra-box purple hidden' }) +
      PA_X.map(function (x, i) {
        return I('taiinfra-pa-g' + i, x, 72, '<div class="hd">GPU ' + (i + 1) + '</div><div id="taiinfra-pa-g' + i + 't" class="taiinfra-cap taiinfra-pa-gt"></div>' +
          '<div class="taiinfra-track" style="margin-top:6px"><i id="taiinfra-pa-g' + i + 'f"></i></div>', { w: 175, h: 96, cls: 'taiinfra-box gray hidden' });
      }).join('') +
      I('taiinfra-pa-ex', 20, 178, '', { w: 760, cls: 'taiinfra-note amber hidden' }) +
      I('taiinfra-pa-gl', 20, 224, 'パイプラインの時間経過 · 数字はマイクロバッチ', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-pa-g4', 20, 242, paGantt('a', PA_M[0], 58), { w: 520, cls: 'hidden' }) +
      I('taiinfra-pa-g12', 20, 242, paGantt('b', PA_M[1], 26), { w: 520, cls: 'hidden' }) +
      I('taiinfra-pa-kb', 580, 254, '<i id="taiinfra-pa-kbl"></i><b id="taiinfra-pa-kbv"></b>', { w: 200, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-pa-n', 20, 344, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-pa-moral', 404, 'リンクの帯域で分ける: テンソルは内側、パイプラインは外側'),
    steps: [
      { line: [0, 1, 2], say: '70B モデルは fp16 で <b>140 GB</b> 必要ですが、GPU は 80 GB です。複数の GPU に分散させる必要があります。', run: function (a) { paDraw(a, 0); }, wait: 3200 },
      { line: [4], say: '<b>データ並列</b>はモデル全体を各 GPU にコピーします。容量を増やす方法ですが、各コピーが入ることが前提です。今回は入りません。', run: function (a) { paDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7], say: '<b>テンソル並列</b>は各層を切り分けます。GPU 2 枚なら各 70 GB。入りますが、ユーザーの KV キャッシュの余地はほぼありません。', run: function (a) { paDraw(a, 2); }, wait: 3600 },
      { line: [7, 8], say: 'GPU 4 枚なら各スライスは 35 GB で、KV キャッシュ用に <b>GPU ごとに 45 GB</b> が残り、ずっと多くのユーザーを扱えます。', run: function (a) { paDraw(a, 3); }, wait: 3400 },
      { line: [9], say: '落とし穴: スライスは<b>層ごと</b>にまとめる必要があります。テンソル並列には非常に速いリンクが必要なので、1 台のサーバー内に収めます。', run: function (a) { paDraw(a, 4); }, wait: 3800 },
      { line: [11, 12, 13], say: '<b>パイプライン並列</b>は各 GPU に 20 層ずつ割り当てます。ステージ間で動くのは活性値だけなので、サーバーをまたいでも使えます。', run: function (a) { paDraw(a, 5); }, wait: 3800 },
      { line: [15, 16, 17], say: 'ステージは仕事が届くまで何もできず、最後は空になります。マイクロバッチ 4 個では GPU は時間の <b>43%</b> を遊んでいます。', run: function (a) { paDraw(a, 6); }, wait: 3800 },
      { line: [18], say: 'より小さなマイクロバッチを多く流すと<b>バブル</b>は縮みます。12 個なら遊ぶ時間は 20% に減ります。', run: function (a) { paDraw(a, 7); }, wait: 3600 },
      { line: [5, 11, 4], say: '大規模な構成では 3 つを組み合わせます: サーバー内は<b>テンソル</b>並列、サーバー間は<b>パイプライン</b>並列、コピーを増やすには<b>データ</b>並列。', run: function (a) { paDraw(a, 8); }, wait: 3800 }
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
      F('レンタルした GPU は、忙しくても暇でも同じ <b>1 時間 ${0}</b> がかかります。大事なのは、そのお金で何トークン得られるかです。', CT_PRICE.toFixed(2)),
      F('1 時間の料金を 1 時間に作れるトークン数で割り、100 万トークンあたりに換算します。'),
      F('1 人ずつ処理: 毎秒 {0} トークン → 1 時間に {1} トークン → 100 万あたり <b>${2}</b>。', CT_ROWS[0][1], comma(CT_ROWS[0][1] * 3600), CT_C[0].toFixed(2)),
      F('バッチ {0} は重みの読み込みを共有します: 毎秒 {1} トークン → 100 万あたり <b>${2}</b>。', CT_ROWS[1][0], CT_ROWS[1][1], CT_C[1].toFixed(2)),
      F('バッチ {0}: 毎秒 {1} トークン → <b>${2}</b>。1 人ずつより約 {3} 倍安くなります。', CT_ROWS[2][0], comma(CT_ROWS[2][1]), CT_C[2].toFixed(2), Math.round(CT_C[0] / CT_C[2])),
      F('ただし、バッチ内の全ユーザーが GPU を共有します。出力トークンあたりの時間 = バッチ ÷ 毎秒トークン数: {0}、{1}、<b>{2} ms</b>。', CT_TPOT[0].toFixed(1), CT_TPOT[1].toFixed(1), CT_TPOT[2].toFixed(1)),
      F('SLO はトークンあたり {0} ms まで。バッチ {1} はそれを破るので、実際の選択はバッチ {2} で ${3} です。', CT_SLO, CT_ROWS[2][0], CT_ROWS[1][0], CT_C[1].toFixed(2)),
      F('トラフィックは 1 日の中で変わり、GPU が忙しいのは平均で <b>{0}%</b> の時間だけです。空き時間も料金がかかるので、実際のコストは ${1} ÷ {2} = <b>${3}</b>。', CT_UTIL * 100, CT_C[1].toFixed(2), CT_UTIL, CT_REAL.toFixed(2)),
      F('トークン単価 = 料金 ÷ (スループット × 稼働率)。スループットはレイテンシ SLO で上限が決まります。')
    ];
    note(a, 'taiinfra-ct-n', k >= 7 ? 'purple' : k >= 5 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'cost-per-token', title: 'ユニットエコノミクス: 100 万トークンあたりのコスト', pillar: 'コスト', file: 'unit_cost.py',
    tag: 'GPU は忙しくても暇でも 1 時間あたりの料金は同じです。トークンのコストは<b>スループット</b>（バッチ処理）、バッチを制限する<b>レイテンシ目標</b>、そして GPU が実際に<b>使われている</b>時間で決まります。',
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
      I('taiinfra-ct-p', 20, 12, '<i>GPU レンタル</i><b>$3.00 / 時間</b>', { w: 180, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-f', 220, 12, '<div class="hd">100 万トークンあたりのコスト</div>1 時間の料金 ÷ (毎秒トークン数 × 3,600) × 1,000,000', { w: 560, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-ct-h', 20, 86, '<span style="width:76px">バッチ</span><span style="width:84px" class="r">トークン/秒</span><span style="width:236px;padding-left:14px">100 万トークンあたり $</span>' +
        '<span style="width:100px" class="r">ms / トークン</span><span style="width:110px" class="r">SLO 40 ms</span>', { w: 760, h: 22, cls: 'taiinfra-tbl head hidden' }) +
      CT_ROWS.map(function (r, i) {
        return I('taiinfra-ct-r' + i, 20, 112 + i * 36, '<span style="width:76px" class="b">' + r[0] + '</span><span style="width:84px" class="r">' + comma(r[1]) + '</span>' +
          '<span class="taiinfra-track" style="flex:none;width:170px"><i id="taiinfra-ct-r' + i + 'f"></i></span><span style="width:72px" class="r b">$' + CT_C[i].toFixed(2) + '</span>' +
          '<span id="taiinfra-ct-r' + i + 't" style="width:100px" class="r"></span><span id="taiinfra-ct-r' + i + 's" style="width:110px" class="r b"></span>', { w: 760, h: 32, cls: 'taiinfra-tbl gray hidden' });
      }).join('') +
      I('taiinfra-ct-k0', 20, 232, '<i>平均稼働率</i><b>50%</b>', { w: 150, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-k1', 185, 232, '<i>バッチ 16 の実コスト（100 万あたり）</i><b>$3.47</b>', { w: 200, cls: 'taiinfra-kpi purple hidden' }) +
      I('taiinfra-ct-dl', 420, 226, '時間帯別の GPU 稼働率（JST）', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-ct-day', 420, 244, ctDay.map(function (id) { return '<i id="' + id + '"></i>'; }).join(''), { w: 360, h: 50, cls: 'taiinfra-ct-day hidden' }) +
      I('taiinfra-ct-n', 20, 312, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-ct-moral', 396, '安いトークンには、満たされたバッチ、レイテンシ上限、忙しい時間が必要'),
    steps: [
      { line: [0, 1], say: 'まず料金から: 例として <b>GPU 1 時間 $3</b>。GPU が動いていてもいなくても支払います。', run: function (a) { ctDraw(a, 0); }, wait: 3000 },
      { line: [3, 4], say: '役に立つ数字は <b>100 万トークンあたりのコスト</b>です。1 時間の料金を、その 1 時間に作ったトークン数で割ります。', run: function (a) { ctDraw(a, 1); }, wait: 3200 },
      { line: [6, 7, 9, 10], say: '1 人ずつ処理すると毎秒 40 トークン: 100 万トークンあたり <b>$20.83</b>。とても高価です。', run: function (a) { ctDraw(a, 2); }, wait: 3200 },
      { line: [11], say: 'バッチ 16 は重みの読み込みを共有します: 毎秒 480 トークンで、100 万あたり <b>$1.74</b>。', run: function (a) { ctDraw(a, 3); }, wait: 3200 },
      { line: [12], say: 'バッチ 64 は毎秒 1,200 トークン: <b>$0.69</b>。バッチ 1 より約 30 倍安くなります。', run: function (a) { ctDraw(a, 4); }, wait: 3400 },
      { line: [8], say: 'ただしユーザーは GPU を共有します。各ユーザーのトークンあたりの待ち時間は伸び、バッチ 64 では <b>53 ms</b>（1 人なら 25 ms）。', run: function (a) { ctDraw(a, 5); }, wait: 3600 },
      { line: [14], say: 'SLO は<b>トークンあたり 40 ms</b>。バッチ 64 はそれを破るので、実際に使える最も安い設定はバッチ 16 です。', run: function (a) { ctDraw(a, 6); }, wait: 3600 },
      { line: [15, 16], say: 'トラフィックは昼に増え、夜に減ります。GPU が忙しいのは時間の<b>半分</b>だけ。実際のコストは 100 万あたり $3.47 です。', run: function (a) { ctDraw(a, 7); }, wait: 3800 },
      { line: [4, 14, 15], say: 'ユニットコストを決めるのは 3 つのレバー: <b>バッチサイズ</b>、<b>レイテンシ上限</b>、<b>稼働率</b>。3 つとも追跡しましょう。', run: function (a) { ctDraw(a, 8); }, wait: 3600 }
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
  var AS_COLD = [['ノード起動', 120], ['コンテナイメージ', 60], ['16 GB の重みを読み込み', 16 / 0.5], ['ウォームアップ', 20]];   /* seconds */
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
      F('1 日の毎秒リクエスト数（3 時間ごと）。18:00 のピークは最も静かな時間帯の {0} 倍です。', AS_RPS[6] / AS_RPS[1]),
      F('ピークに合わせた固定台数では {0} レプリカを終日動かします: <b>{1} GPU 時間</b>。夜の大半は遊んでいます。', AS_PEAK, AS_FIXED),
      F('1 レプリカはレイテンシ目標内で毎秒 {0} リクエストを処理するので、各時間帯にはトラフィック ÷ {0}（切り上げ）が必要です。', AS_CAP),
      F('1 台の故障でサービスが止まらないよう、{0} レプリカ未満にはしません。合計 <b>{1} GPU 時間</b>、{2}% 削減です。', AS_MIN, AS_AUTO, AS_SAVE),
      F('GPU サーバーを制限するものでスケールします: キューで待つリクエスト、処理中のリクエスト、KV キャッシュ使用率。CPU 使用率はほとんど何も教えてくれません。'),
      F('新しいレプリカはすぐには使えません: ノードに {0} 秒、イメージに {1} 秒、重みの読み込みに {2} 秒、ウォームアップに {3} 秒。合計 <b>{4} 秒</b>。', AS_COLD[0][1], AS_COLD[1][1], AS_COLD[2][1], AS_COLD[3][1], AS_COLD_S),
      F('12:00 にトラフィックが毎秒 {0} リクエストに跳ね上がりますが、{1} レプリカでは {2} しか処理できません。{3} 秒間、毎秒 {4} の超過分がたまり、約 <b>{5}</b> リクエストが待ちます。', AS_RPS[4], AS_REP[3], AS_REP[3] * AS_CAP, AS_COLD_S, AS_RPS[4] - AS_REP[3] * AS_CAP, comma(AS_Q)),
      F('対策: 分かっているピークの<b>前に</b>スケールアップし、予備を 1 台温めておき、重みをローカルディスクにキャッシュして起動を速くします。'),
      F('キューの指標でオートスケールし、新しい GPU の起動にかかる数分を計画に入れましょう。')
    ];
    note(a, 'taiinfra-as-n', k === 6 ? 'red' : k >= 7 ? 'green' : k >= 3 ? 'purple' : 'blue', notes[k]);
  };
  S.push({
    level: 'adv', id: 'autoscaling', title: 'GPU レプリカのオートスケールとコールドスタート', pillar: 'スケール', file: 'autoscale.py',
    tag: 'トラフィックは 1 日の中で変わるので、サービングのレプリカ数も変えるべきです。<b>キューの指標</b>でスケールし、安全のための<b>最小台数</b>を保ち、新しい GPU レプリカの起動にかかる<b>数分</b>を計画に入れます。',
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
      I('taiinfra-as-l', 40, 6, '毎秒リクエスト数 · トラフィックと容量', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-as-bars', 40, 26, AS_RPS.map(function (r, i) {
        return '<div class="taiinfra-as-b"><b id="taiinfra-as-c' + i + '"></b><i id="taiinfra-as-t' + i + '" class="blue"></i></div>';
      }).join(''), { w: 400, h: 164, cls: 'taiinfra-as-bars hidden' }) +
      I('taiinfra-as-hr', 40, 194, AS_HOURS.map(function (h) { return '<span>' + h + ':00</span>'; }).join(''), { w: 400, cls: 'taiinfra-as-axis hidden' }) +
      I('taiinfra-as-rep', 40, 212, AS_RPS.map(function (r, i) { return '<span id="taiinfra-as-r' + i + '"></span>'; }).join(''), { w: 400, cls: 'taiinfra-as-axis taiinfra-as-chips hidden' }) +
      I('taiinfra-as-k0', 470, 22, '<i>ピーク固定</i><b>96 GPU-h</b>', { w: 98, cls: 'taiinfra-kpi sm amber hidden' }) +
      I('taiinfra-as-k1', 576, 22, '<i>オートスケール</i><b>63 GPU-h</b>', { w: 98, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-as-k2', 682, 22, '<i>1 日の削減</i><b>34.4%</b>', { w: 98, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-as-sig', 470, 100, '<div class="hd">スケールの指標</div>キューの長さ · 処理中のリクエスト · KV キャッシュ使用率<small>CPU 使用率ではない</small>', { w: 310, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-as-q', 470, 178, '<i>コールドスタート 1 回で待つ数</i><b>≈ 1,392 件</b>', { w: 310, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-as-fix', 470, 100, '<div class="hd">対策</div>12:00 前に予定スケールアップ<br>温めた予備レプリカを 1 台<br>重みをローカルディスクにキャッシュ', { w: 310, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-as-cl', 40, 238, '新しいレプリカ 1 台のコールドスタート · 232 秒', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-as-cold', 40, 256, AS_COLD.map(function (c, i) { return '<i id="taiinfra-as-s' + i + '" class="taiinfra-seg ' + ['gray', 'blue', 'purple', 'amber'][i] + '" style="width:' + c[1] * AS_SPX + 'px">' + c[1] + ' s</i>'; }).join(''), { w: 720, cls: 'taiinfra-as-cold hidden' }) +
      I('taiinfra-as-cc', 40, 280, 'ノード起動 · コンテナイメージ · 重みの読み込み · ウォームアップ', { w: 720, cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-as-n', 20, 310, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-as-moral', 396, 'キューでスケールし、下限を保ち、必要になる前に GPU を起動する'),
    steps: [
      { line: [0, 1], say: '日本での AI 機能の 1 日のトラフィック: 夜は静かで、朝から夕方まで忙しく、<b>18:00</b> が最大です。', run: function (a) { asDraw(a, 0); }, wait: 3200 },
      { line: [2, 6, 7], say: 'ピークに合わせた固定台数だと<b>終日 4 レプリカ</b>: 96 GPU 時間で、夜はほとんど待っているだけです。', run: function (a) { asDraw(a, 1); }, wait: 3400 },
      { line: [2, 8], say: '1 レプリカはレイテンシ目標内で毎秒 5 リクエストを処理します。各時間帯にはトラフィック ÷ 5（切り上げ）が必要です。', run: function (a) { asDraw(a, 2); }, wait: 3400 },
      { line: [3, 8, 9, 10], say: '1 台の故障に耐えられるよう<b>最低 2 レプリカ</b>を保ちます。1 日は 63 GPU 時間になり、<b>34% 削減</b>です。', run: function (a) { asDraw(a, 3); }, wait: 3600 },
      { line: [12], say: '正しい指標を選びます。GPU サーバーを制限するのは<b>キュー</b>、処理中のリクエスト、KV キャッシュのメモリで、CPU 使用率ではありません。', run: function (a) { asDraw(a, 4); }, wait: 3600 },
      { line: [13, 14], say: '新しい GPU レプリカには時間がかかります: ノード起動、イメージ取得、重みの読み込み、ウォームアップ。ここでは約 <b>4 分</b>です。', run: function (a) { asDraw(a, 5); }, wait: 3600 },
      { line: [15, 16], say: '12:00 にトラフィックが跳ね上がると、その 4 分間リクエストがたまります。約 <b>1,400</b> 人が待ち、p95 は急上昇します。', run: function (a) { asDraw(a, 6); }, wait: 3800 },
      { line: [13], say: 'だから分かっているピークの<b>前に</b>スケールアップし、予備を温めておき、重みをローカルディスクにキャッシュして起動を短くします。', run: function (a) { asDraw(a, 7); }, wait: 3600 },
      { line: [8, 12, 14], say: '良い GPU オートスケール = <b>キューの指標</b> + 安全な<b>下限</b> + 正直な<b>起動時間</b>。', run: function (a) { asDraw(a, 8); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'parallelism': {
      facts: [['データ並列', 'GPU（またはグループ）ごとにモデル全体のコピーを置く。容量は増えるが、モデルが入ることが前提。'],
        ['テンソル並列', '各層の行列を GPU に分割し、層ごとに部分結果をまとめる。'],
        ['パイプライン並列', '各 GPU が連続する層のまとまりを担当し、活性値を次に渡す。'],
        ['パイプラインバブル', 'パイプラインが満ちるまでと空になるまでの待ち時間: (ステージ数 − 1) ÷ (マイクロバッチ数 + ステージ数 − 1)。']],
      pitfalls: ['遅いリンクのままサーバーをまたいでテンソル並列を使い、GPU が互いを待つだけになる。',
        '必要以上の GPU でテンソル並列を組む。1 枚増えるごとに、すべての層で通信が増える。',
        'バブルを忘れる: 4 ステージのパイプラインに少ないマイクロバッチしか流さないと、GPU は長い時間遊ぶ。'],
      uses: ['GPU 1 枚に入らないモデルを、テンソル並列で 4 枚または 8 枚の GPU を持つ 1 台のサーバーでサービングする。',
        'データ並列・テンソル並列・パイプライン並列を組み合わせて、非常に大きなモデルを学習する。'],
      interview: [{ q: 'テンソル並列ではなくパイプライン並列を選ぶのはどんなときですか？', a: 'GPU が別々のサーバーにあり、リンクが遅いときです。パイプラインのステージはまとまりの境界で活性値を渡すだけですが、テンソル並列は層ごとに all-reduce が必要です。' }]
    },
    'cost-per-token': {
      facts: [['100 万トークンあたりのコスト', 'GPU の時間料金 ÷ 1 時間のトークン数 × 1,000,000。'],
        ['スループット', 'GPU 全体の毎秒トークン数。バッチサイズとともに増える。'],
        ['TPOT', '各ユーザーから見た出力トークンあたりの時間。これもバッチサイズとともに増える。'],
        ['稼働率', '支払った時間のうち、GPU が有用な仕事をしている割合。']],
      pitfalls: ['レイテンシ目標を破る最大バッチでのコストを示してしまう。',
        'ピーク時のスループットを 1 か月全体に当てはめ、夜の空き時間を無視する。',
        '人件費や運用時間を足さずに、自前ホスティングのトークン単価を API 料金と比べる。'],
      uses: ['AI 機能の価格をユーザーあたり・リクエストあたりで決める。',
        '安い GPU、小さいモデル、より良いバッチ処理のどれが最も節約になるかを判断する。'],
      interview: [{ q: 'GPU の時間単価は安いのに、トークン単価が高いです。どこを見ますか？', a: 'GPU あたりのスループット（バッチ処理、エンジン、量子化）、レイテンシ目標が許すバッチサイズ、そして稼働率、つまり支払った時間のうち GPU が遊んでいる時間です。多くの場合、稼働率が最大の差です。' }]
    },
    'autoscaling': {
      facts: [['レプリカ', 'モデルサーバーの稼働中のコピー 1 つ。追加・削除する単位。'],
        ['最小レプリカ数', '1 台の故障や急なスパイクでサービスが止まらないようにする下限。'],
        ['コールドスタート', '新しいレプリカが使えるようになるまでの時間: ノード、イメージ、重み、ウォームアップ。'],
        ['予定スケーリング', '朝のピーク前など、分かっている時刻に容量を追加すること。']],
      pitfalls: ['CPU 使用率でスケールする。ユーザーが待っていても GPU サーバーの CPU 使用率は低いまま。',
        'ユーザー向け機能をゼロまでスケールダウンし、最初のユーザーを数分待たせる。',
        'ピーク後に早くスケールダウンしすぎて、数分後にまたコールドスタートの代償を払う。'],
      uses: ['業務時間に使う社内アシスタントの夜間の GPU 費用を削る。',
        'キャンペーン開始など分かっているイベントに、予定スケールアップで備える。'],
      interview: [{ q: 'LLM サービスはどの指標でオートスケールしますか？', a: 'レプリカあたりのキューの長さや処理中のリクエスト数で、多くは KV キャッシュ使用率も併用します。待っているユーザーを直接示すからです。最小レプリカ数を設け、スケールダウンはゆっくり行います。' }]
    }
  });
})();
