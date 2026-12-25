/* Coding Interview Patterns track: Advanced lessons (level 'adv').
 * 1D dynamic programming (fewest coins), 2D dynamic programming (grid paths), binary search on the answer.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through a per-lesson draw(), so jumping lands on the
 * same picture as playback. Every class and id starts with tcodinginte- (CSS: core.css + advanced.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(' ');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      a.show(on);
    };
  };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tcodinginte-note hidden' }); };
  var setNote = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var stat = function (label, vid, val, tn) {
    return '<span class="tcodinginte-stat ' + (tn || '') + '"><i>' + label + '</i><b id="' + vid + '">' + val + '</b></span>';
  };
  var row = function (id, x, y, vals, idx) {
    return I(id, x, y, vals.map(function (v, k) {
      return '<span class="tcodinginte-cell" id="' + id + '-c' + k + '">' + (idx ? '<i>' + k + '</i>' : '') + '<b id="' + id + '-v' + k + '">' + v + '</b></span>';
    }).join(''), { cls: 'tcodinginte-arr hidden' });
  };

  var S = [];

  /* ======================= 1. DP: fewest coins ======================= */
  var CN = [1, 4, 5], CN_A = 8, CN_X = 143, CN_Y = 240;
  var CN_DP = (function () {
    var dp = [0];
    for (var a = 1; a <= CN_A; a++) {
      dp[a] = Infinity;
      CN.forEach(function (c) { if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1; });
    }
    return dp;
  })();
  var CN_GREEDY = (function () { var left = CN_A, out = []; CN.slice().reverse().forEach(function (c) { while (left >= c) { out.push(c); left -= c; } }); return out; })();
  if (CN_DP.join() !== '0,1,2,3,1,1,2,3,2' || CN_GREEDY.join() !== '5,1,1,1' || CN_A * CN.length !== 24) throw new Error('ci-dp-coins: data drifted');
  var cnCells = range(CN_A + 1).map(function (k) { return 'tcodinginte-cn-row-c' + k; });
  var cnX = function (k) { return CN_X + k * 58 + 25; };
  var cnArc = function (from, to) { return 'M ' + cnX(from) + ' ' + (CN_Y + 54) + ' Q ' + ((cnX(from) + cnX(to)) / 2) + ' ' + (CN_Y + 54 + 22 + (to - from) * 7) + ' ' + cnX(to) + ' ' + (CN_Y + 56); };
  var cnPaint = painter(['tcodinginte-cn-hd', 'tcodinginte-cn-coins', 'tcodinginte-cn-gr', 'tcodinginte-cn-ok', 'tcodinginte-cn-lab', 'tcodinginte-cn-row',
    'tcodinginte-cn-a7', 'tcodinginte-cn-a4', 'tcodinginte-cn-a3', 'tcodinginte-cn-ex', 'tcodinginte-cn-n', 'tcodinginte-cn-moral']);
  /* upto = last amount filled (-1: table hidden); focus = amount being computed; arcs = wires to show */
  var cnDraw = function (a, upto, focus, show, extra) {
    cnPaint(a, 'tcodinginte-cn-hd tcodinginte-cn-coins tcodinginte-cn-n' + (upto >= 0 ? ' tcodinginte-cn-row tcodinginte-cn-lab' : '') + (show ? ' ' + show : '') + (extra ? ' ' + extra : ''));
    a.rm(cnCells, 'tcodinginte-hot');
    range(CN_A + 1).forEach(function (k) {
      a.text('tcodinginte-cn-row-v' + k, k <= upto ? String(CN_DP[k]) : '∞');
      tone(a, 'tcodinginte-cn-row-c' + k, k <= upto ? (k === focus ? 'green' : 'blue') : 'gray');
    });
    if (focus >= 0) a.add('tcodinginte-cn-row-c' + focus, 'tcodinginte-hot');
  };

  S.push({
    level: 'adv', id: 'ci-dp-coins', title: '動的計画法：最少のコイン枚数', pillar: '動的計画法', file: 'coins.py',
    tag: '貪欲法がうまくいかず選択肢が重なり合うときは、<b>小さい金額を一度ずつ</b>解いて表に保存し、その結果から答えを組み立てます。',
    code: [
      '# DP: fewest coins to make an amount (greedy can fail)',
      'def fewest_coins(coins, amount):',
      '    INF = float("inf")',
      '    dp = [0] + [INF] * amount          # dp[a] = fewest coins for a',
      '    for a in range(1, amount + 1):',
      '        for c in coins:',
      '            if c <= a and dp[a - c] + 1 < dp[a]:',
      '                dp[a] = dp[a - c] + 1  # use coin c last',
      '    return dp[amount] if dp[amount] != INF else -1',
      '',
      'print(fewest_coins([1, 4, 5], 8))   # 2  (4 + 4)',
      '# greedy (largest first): 5 + 1 + 1 + 1 = 4 coins'
    ].join('\n'),
    html: svg(wire('tcodinginte-cn-a7', cnArc(7, 8), { cls: 'drawn' }) + wire('tcodinginte-cn-a4', cnArc(4, 8), { cls: 'drawn tcodinginte-good' }) + wire('tcodinginte-cn-a3', cnArc(3, 8), { cls: 'drawn' })) +
      I('tcodinginte-cn-hd', 60, 20, 'トークン機 · コイン <b>1, 4, 5</b> · <b>8</b> を作る', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-cn-coins', 520, 14, CN.map(function (c) { return '<span class="tcodinginte-coin">' + c + '</span>'; }).join(''), { cls: 'tcodinginte-arr hidden' }) +
      I('tcodinginte-cn-gr', 60, 66, '<span class="tcodinginte-lab">貪欲法</span>' + CN_GREEDY.map(function (c) { return '<span class="tcodinginte-coin red">' + c + '</span>'; }).join('') + '<b class="tcodinginte-cnt">= 4</b>',
        { cls: 'tcodinginte-arr tcodinginte-cn-line hidden' }) +
      I('tcodinginte-cn-ok', 60, 124, '<span class="tcodinginte-lab">最適</span><span class="tcodinginte-coin green">4</span><span class="tcodinginte-coin green">4</span><b class="tcodinginte-cnt">= 2</b>',
        { cls: 'tcodinginte-arr tcodinginte-cn-line hidden' }) +
      I('tcodinginte-cn-lab', 60, 256, 'dp[a]', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-cn-row', CN_X, CN_Y, range(CN_A + 1).map(function () { return '∞'; }), true) +
      I('tcodinginte-cn-ex', 420, 70, '–', { w: 360, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-cn-n', 420, 128, 360) +
      moral('tcodinginte-cn-moral', '状態・漸化式・初期値・順番を決めてから表を埋める'),
    steps: [
      { line: [10], say: 'トークン機は <b>1, 4, 5</b> のコインを払い出します。<b>8</b> を作るのに必要な最少枚数は何枚でしょうか？', run: function (a) {
        cnDraw(a, -1, -1, '');
        setNote(a, 'tcodinginte-cn-n', 'gray', '手がかり：「最少」「何通り」「最大」で、選択肢が重なり合う。これは動的計画法のサインです。');
      }, wait: 3400 },
      { line: [11], say: '貪欲法は大きいコインから取ります：5、次に 1 + 1 + 1。合計 <b>4 枚</b>です。', run: function (a) {
        cnDraw(a, -1, -1, 'tcodinginte-cn-gr');
        setNote(a, 'tcodinginte-cn-n', 'red', '貪欲法は正しそうに見えますが、最初の選択を見直すことはありません。');
      }, wait: 3200 },
      { line: [10], say: 'でも 4 + 4 なら <b>2 枚</b>で済みます。貪欲法は失敗するので全ての選択肢を考える必要があり、闇雲に全部試すと同じ小問題を何度も繰り返し解くことになります。', run: function (a) {
        cnDraw(a, -1, -1, 'tcodinginte-cn-gr tcodinginte-cn-ok');
        setNote(a, 'tcodinginte-cn-n', 'amber', '「4 を作る最少枚数」は「8 の場合」「5 の場合」「9 の場合」の中でも聞かれます……一度解いて保存しましょう。');
      }, wait: 3800 },
      { line: [3], say: '<b>状態</b>を定義します：dp[a] = 金額 a を作る最少枚数。<b>初期値</b>は dp[0] = 0。それ以外は無限大から始めます。', run: function (a) {
        cnDraw(a, 0, 0, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[0] = 0');
        setNote(a, 'tcodinginte-cn-n', 'blue', '良い状態とは、その答えがより大きな問題の答えに役立つ小さな問いのことです。');
      }, wait: 3600 },
      { line: [4, 7], say: '<b>漸化式</b>：各コイン c を最後の 1 枚として試すので、dp[a] = c についての dp[a − c] + 1 の最小値。1、2、3 では 1 のコインしか使えないので 1, 2, 3 になります。', run: function (a) {
        cnDraw(a, 3, 3, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[3] = dp[2] + 1 = <b>3</b>');
        setNote(a, 'tcodinginte-cn-n', 'blue', '小さい順に埋めるので、必要なときには dp[a − c] がいつも準備できています。');
      }, wait: 3800 },
      { line: [5, 7], say: '4 では 4 のコインが使えます：dp[0] + 1 = <b>1</b>。5 では 5 のコインが使えます：dp[0] + 1 = <b>1</b>。', run: function (a) {
        cnDraw(a, 5, 5, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', 'dp[5] = min(2, 2, 1) = <b>1</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', 'dp[5]：最後が 1 → dp[4] + 1 = 2、最後が 4 → dp[1] + 1 = 2、最後が 5 → dp[0] + 1 = 1。');
      }, wait: 3800 },
      { line: [5, 7], say: 'dp[6] = 2（5 + 1）、dp[7] = 3（5 + 1 + 1。4 + 1 + 1 + 1 は多い）。各マスは左側のマスだけを読みます。', run: function (a) {
        cnDraw(a, 7, 7, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[7] = min(3, 4, 3) = <b>3</b>');
        setNote(a, 'tcodinginte-cn-n', 'blue', 'dp[7]：dp[6] + 1 = 3、dp[3] + 1 = 4、dp[2] + 1 = 3。');
      }, wait: 3800 },
      { line: [6, 7], say: 'dp[8] は 1、4、5 つ前を見ます：dp[7] + 1 = 4、<b>dp[4] + 1 = 2</b>、dp[3] + 1 = 4。答えは <b>2</b> です。', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ex tcodinginte-cn-a7 tcodinginte-cn-a4 tcodinginte-cn-a3');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', 'dp[8] = min(4, 2, 4) = <b>2</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', '緑の矢印が勝ち：最後のコインは 4 で、dp[4] によると 4 自体は 1 枚です。');
        a.flash('tcodinginte-cn-row-c8');
      }, wait: 4000 },
      { line: [4, 5], say: '計算量は 金額 × コイン数 = 8 × 3 = <b>24</b> 回のチェック：時間 <b>O(金額 × コイン数)</b>、メモリ O(金額)。全組み合わせを試すと指数的に増えます。', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ex tcodinginte-cn-ok');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', '8 × 3 = <b>24</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', '使ったコインを並べるには、各金額でどのコインが勝ったかも保存し、8 → 4 → 0 とたどって戻ります。');
      }, wait: 4000 },
      { line: [1, 8], say: 'DP のレシピ：<b>状態</b>、<b>漸化式</b>、<b>初期値</b>、<b>順番</b>。トップダウン版（再帰 + @functools.cache）も同じ仕事をします。どちらを選ぶか、その理由も話しましょう。', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ok', 'tcodinginte-cn-moral');
        setNote(a, 'tcodinginte-cn-n', 'green', '作れない金額（例：コイン 4 と 5 で金額 3）では dp は無限大のまま：−1 を返します。');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. 2D DP: grid paths ======================= */
  var GP = ['.....', '.#...', '...#.', '#....'];
  var GP_R = GP.length, GP_C = GP[0].length;
  var GP_W = (function () {
    var w = [];
    for (var r = 0; r < GP_R; r++) {
      w.push([]);
      for (var c = 0; c < GP_C; c++) {
        if (GP[r][c] === '#') w[r][c] = 0;
        else if (r === 0 && c === 0) w[r][c] = 1;
        else w[r][c] = (r > 0 ? w[r - 1][c] : 0) + (c > 0 ? w[r][c - 1] : 0);
      }
    }
    return w;
  })();
  var choose = function (n, k) { var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v); };
  if (GP_W.map(function (x) { return x.join(''); }).join('|') !== '11111|10123|11203|01336' || choose(7, 3) !== 35 || choose(30, 15) !== 155117520) throw new Error('ci-dp-grid: data drifted');
  var gpPaint = painter(['tcodinginte-gp-hd', 'tcodinginte-gp-g', 'tcodinginte-gp-ex', 'tcodinginte-gp-n', 'tcodinginte-gp-st', 'tcodinginte-gp-moral']);
  /* rows = number of rows filled; focus = [r, c] cell explained (rings above + left) */
  var gpDraw = function (a, rows, focus, show, extra) {
    gpPaint(a, 'tcodinginte-gp-hd tcodinginte-gp-g tcodinginte-gp-n' + (show ? ' ' + show : '') + (extra ? ' ' + extra : ''));
    for (var r = 0; r < GP_R; r++) {
      for (var c = 0; c < GP_C; c++) {
        var id = 'tcodinginte-gp-g-' + r + '-' + c;
        a.rm(id, 'tcodinginte-wall tcodinginte-fill tcodinginte-ring');
        tone(a, id, 'gray');
        if (GP[r][c] === '#') { a.add(id, 'tcodinginte-wall'); a.text(id, ''); continue; }
        if (r < rows) { a.add(id, 'tcodinginte-fill'); tone(a, id, r === GP_R - 1 && c === GP_C - 1 ? 'green' : 'blue'); a.text(id, String(GP_W[r][c])); }
        else a.text(id, r === 0 && c === 0 ? '▶' : r === GP_R - 1 && c === GP_C - 1 ? '★' : '');
      }
    }
    if (focus) {
      var f = 'tcodinginte-gp-g-' + focus[0] + '-' + focus[1];
      tone(a, f, 'green'); a.add(f, 'tcodinginte-ring');
      if (focus[0] > 0) { tone(a, 'tcodinginte-gp-g-' + (focus[0] - 1) + '-' + focus[1], 'amber'); }
      if (focus[1] > 0) { tone(a, 'tcodinginte-gp-g-' + focus[0] + '-' + (focus[1] - 1), 'amber'); }
    }
  };

  S.push({
    level: 'adv', id: 'ci-dp-grid', title: '2次元 DP：グリッド上の経路を数える', pillar: '動的計画法', file: 'grid_paths.py',
    tag: '各マスの答えは<b>隣のマスの答え</b>から作られます：あるマスへの行き方 = 上からの行き方 + 左からの行き方。',
    code: [
      '# 2D DP: count right/down paths that avoid blocked squares',
      'GRID = [".....",',
      '        ".#...",',
      '        "...#.",',
      '        "#...."]',
      'def count_paths(grid):',
      '    R, C = len(grid), len(grid[0])',
      '    ways = [[0] * C for _ in range(R)]',
      '    for r in range(R):',
      '        for c in range(C):',
      '            if grid[r][c] == "#":',
      '                ways[r][c] = 0                 # blocked: no way through',
      '            elif r == 0 and c == 0:',
      '                ways[r][c] = 1                 # the start',
      '            else:',
      '                up = ways[r - 1][c] if r > 0 else 0',
      '                left = ways[r][c - 1] if c > 0 else 0',
      '                ways[r][c] = up + left',
      '    return ways[R - 1][C - 1]',
      'print(count_paths(GRID))   # 6'
    ].join('\n'),
    html:
      I('tcodinginte-gp-hd', 60, 22, '配達ロボット · <b>右</b>か<b>下</b>にだけ進む · 斜線 = 通行止め', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-gp-g', 60, 64, range(GP_R).map(function (r) {
        return range(GP_C).map(function (c) { return '<span class="tcodinginte-gc" id="tcodinginte-gp-g-' + r + '-' + c + '"></span>'; }).join('');
      }).join(''), { cls: 'tcodinginte-grid tcodinginte-gp-grid hidden', style: 'grid-template-columns:repeat(' + GP_C + ',46px)' }) +
      I('tcodinginte-gp-ex', 380, 64, '–', { w: 390, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-gp-n', 380, 124, 390) +
      I('tcodinginte-gp-st', 380, 290, stat('埋めたマス', 'tcodinginte-gp-sq', String(GP_R * GP_C), 'blue') + stat('経路数', 'tcodinginte-gp-ans', String(GP_W[GP_R - 1][GP_C - 1]), 'green'),
        { w: 390, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-gp-moral', '答え = より小さい隣の答えを組み合わせる'),
    steps: [
      { line: [1, 4], say: '配達ロボットは左上（▶）から右下（★）へ、<b>右</b>か<b>下</b>にだけ進み、通行止めのマスは通れません。異なるルートは何通りあるでしょうか？', run: function (a) {
        gpDraw(a, 0, null, '');
        setNote(a, 'tcodinginte-gp-n', 'gray', '手がかり：グリッド上で「何通り」。これは2次元の動的計画法のサインです。');
      }, wait: 3800 },
      { line: [5], say: '全ルートを列挙すると爆発します：障害物のない 4 × 5 のグリッドでもすでに <b>35</b> 通り、16 × 16 なら <b>155,117,520</b> 通り。でもルート同士はほとんどのマスを共有しています。', run: function (a) {
        gpDraw(a, 0, null, 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'red'); a.text('tcodinginte-gp-ex', 'C(30, 15) = 155,117,520');
        setNote(a, 'tcodinginte-gp-n', 'red', '16 × 16 のルートは右 15 回・下 15 回：30 手のうちどの 15 手を右にするかを選びます。');
      }, wait: 4000 },
      { line: [12, 13, 15, 16, 17], say: 'どのマスへの最後の一手も、<b>上</b>からか<b>左</b>からです。だから 行き方(マス) = 行き方(上) + 行き方(左)。一番上の行は各マスちょうど 1 通りです。', run: function (a) {
        gpDraw(a, 1, null, 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'blue'); a.text('tcodinginte-gp-ex', 'ways = up + left');
        setNote(a, 'tcodinginte-gp-n', 'blue', '0 行目：右に進むしかないので、どのマスも 1 通りです。');
      }, wait: 4000 },
      { line: [10, 11, 17], say: '1 行目：通行止めのマスは <b>0</b> なので、そこを通って流れるものはありません。(1,3) のマスは上から 1 + 左から 1 = <b>2</b>。', run: function (a) {
        gpDraw(a, 2, [1, 3], 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[1][3] = 1 + 1 = <b>2</b>');
        setNote(a, 'tcodinginte-gp-n', 'amber', '黄色のマスは、このマスの元になる 2 つの答えです。');
      }, wait: 3800 },
      { line: [15, 16, 17], say: '2 行目：(2,4) は上から 3、左の通行止めから 0：<b>3</b>。', run: function (a) {
        gpDraw(a, 3, [2, 4], 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[2][4] = 3 + 0 = <b>3</b>');
        setNote(a, 'tcodinginte-gp-n', 'amber', '通行止めは、そこを通るはずだったルートをすべて断ち切ります。');
      }, wait: 3600 },
      { line: [17, 18], say: '3 行目：ゴールは上から 3 + 左から 3 = 合計 <b>6</b> 通りです。', run: function (a) {
        gpDraw(a, 4, [3, 4], 'tcodinginte-gp-ex tcodinginte-gp-st');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[3][4] = 3 + 3 = <b>6</b>');
        setNote(a, 'tcodinginte-gp-n', 'green', '20 マスを、それぞれ 1 回の足し算で 1 度ずつ埋めました。');
        a.flash('tcodinginte-gp-g-3-4');
      }, wait: 3600 },
      { line: [8, 9], say: 'コスト：グリッドを 1 回なぞるだけで時間 <b>O(R × C)</b>。障害物のない 16 × 16 なら、1 億 5 千万通りのルートの代わりに 256 回の足し算です。', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-ex tcodinginte-gp-st');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', '16 × 16 = <b>256</b>');
        setNote(a, 'tcodinginte-gp-n', 'green', '順番が大事：上から下、左から右へ埋めれば、上と左はいつも準備できています。');
      }, wait: 3800 },
      { line: [15, 16], say: 'トップダウンでも解けます：<b>@functools.cache</b> を付けた再帰関数 ways(r, c) は各マスを 1 回だけ計算します。同じ O(R × C) ですが、大きなグリッドでは再帰の深さに注意。', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-st');
        setNote(a, 'tcodinginte-gp-n', 'blue', 'ボトムアップ（表）とトップダウン（メモ化再帰）は、同じ DP の 2 通りの書き方です。');
      }, wait: 3800 },
      { line: [7, 17], say: '各行は 1 つ上の行しか読まないので、長さ C のリスト 1 本で足ります：メモリ <b>O(C)</b>。追加の改善として話しましょう。', run: function (a) {
        gpDraw(a, 4, [3, 2], 'tcodinginte-gp-st');
        setNote(a, 'tcodinginte-gp-n', 'blue', '1 行だけ使う方法：ways[c] += ways[c − 1]、通行止めのマスでは ways[c] = 0。');
      }, wait: 3800 },
      { line: [0, 18], say: '同じ形で編集距離、最長共通部分列、最小コスト経路も解けます：各マスがいくつかの<b>小さな隣</b>を組み合わせる表です。', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-st', 'tcodinginte-gp-moral');
        setNote(a, 'tcodinginte-gp-n', 'green', '最小コスト経路：上 + 左 を「マスのコスト + min(上, 左)」に置き換えます。');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Binary search on the answer ======================= */
  var BS = [3, 8, 2, 6, 5, 4, 7], BS_D = 3;
  var bsGroups = function (cap) { var d = 0, load = 0; return BS.map(function (w) { if (load + w > cap) { d++; load = 0; } load += w; return d; }); };
  var bsDays = function (cap) { var g = bsGroups(cap); return g[g.length - 1] + 1; };
  var BS_LO = Math.max.apply(null, BS), BS_HI = BS.reduce(function (s, v) { return s + v; }, 0);
  var BS_TRACE = (function () {
    var lo = BS_LO, hi = BS_HI, out = [];
    while (lo < hi) {
      var mid = Math.floor((lo + hi) / 2), d = bsDays(mid);
      out.push([lo, hi, mid, d]);
      if (d <= BS_D) hi = mid; else lo = mid + 1;
    }
    return { steps: out, ans: lo };
  })();
  if (BS_LO !== 8 || BS_HI !== 35 || BS_TRACE.ans !== 13 || BS_TRACE.steps.length !== 5 ||
    BS_TRACE.steps.map(function (t) { return t[2] + ':' + t[3]; }).join() !== '21:2,14:3,11:4,13:3,12:4') throw new Error('ci-binary-answer: data drifted');
  var BS_PX = 197, BS_PY = 76, BS_TONE = ['blue', 'green', 'purple', 'amber', 'red'];
  var bsLx = function (v) { return 60 + (v - BS_LO) * 25; };
  var bsCells = BS.map(function (v, k) { return 'tcodinginte-bs-row-c' + k; });
  var bsPaint = painter(['tcodinginte-bs-hd', 'tcodinginte-bs-row', 'tcodinginte-bs-line', 'tcodinginte-bs-band', 'tcodinginte-bs-t0', 'tcodinginte-bs-t1',
    'tcodinginte-bs-lo', 'tcodinginte-bs-hi', 'tcodinginte-bs-mid', 'tcodinginte-bs-ex', 'tcodinginte-bs-n', 'tcodinginte-bs-moral']);
  /* lo/hi = current range (null: no line), mid = capacity tried (null: none), cap = capacity whose day groups colour the parcels */
  var bsDraw = function (a, lo, hi, mid, cap, extra) {
    var show = 'tcodinginte-bs-hd tcodinginte-bs-row tcodinginte-bs-n';
    if (lo !== null) show += ' tcodinginte-bs-line tcodinginte-bs-band tcodinginte-bs-t0 tcodinginte-bs-t1 tcodinginte-bs-lo tcodinginte-bs-hi';
    if (mid !== null) show += ' tcodinginte-bs-mid tcodinginte-bs-ex';
    bsPaint(a, show + (extra ? ' ' + extra : ''));
    var g = cap ? bsGroups(cap) : null;
    BS.forEach(function (w, k) { tone(a, bsCells[k], g ? BS_TONE[g[k]] : 'gray'); });
    if (lo !== null) {
      a.move('tcodinginte-bs-band', bsLx(lo) - 12, 216);
      a.css('tcodinginte-bs-band', 'width', ((hi - lo) * 25 + 24) + 'px');
      a.move('tcodinginte-bs-lo', bsLx(lo) - 20, 252); a.text('tcodinginte-bs-lo', 'lo ' + lo);
      a.move('tcodinginte-bs-hi', bsLx(hi) - 20 + (hi === lo ? 52 : 0), 252); a.text('tcodinginte-bs-hi', 'hi ' + hi);
      if (hi === lo) a.move('tcodinginte-bs-lo', bsLx(lo) - 32, 252);
    }
    if (mid !== null) {
      var d = bsDays(mid), ok = d <= BS_D;
      a.move('tcodinginte-bs-mid', bsLx(mid) - 24, 178); a.text('tcodinginte-bs-mid', 'mid ' + mid);
      tone(a, 'tcodinginte-bs-mid', ok ? 'green' : 'red');
      tone(a, 'tcodinginte-bs-ex', ok ? 'green' : 'red');
      a.text('tcodinginte-bs-exv', d + (ok ? ' ≤ ' : ' &gt; ') + BS_D + (ok ? ' ✓' : ' ✗'));
    }
  };
  var bsStep = function (k, html) {
    return function (a) {
      var t = BS_TRACE.steps[k];
      bsDraw(a, t[0], t[1], t[2], t[2]);
      setNote(a, 'tcodinginte-bs-n', t[3] <= BS_D ? 'green' : 'red', html);
    };
  };

  S.push({
    level: 'adv', id: 'ci-binary-answer', title: '答えを二分探索する', pillar: '二分探索', file: 'capacity.py',
    tag: '「値 x でうまくいく？」が x の増加につれて<b>ダメ、ダメ、ダメ、OK、OK</b> と変わるなら、<b>答えそのもの</b>を二分探索します：チェックのたびに範囲が半分になります。',
    code: [
      '# Binary search on the answer: smallest truck capacity for D days',
      'def days_needed(weights, cap):',
      '    days, load = 1, 0',
      '    for w in weights:              # parcels must go in order',
      '        if load + w > cap:',
      '            days, load = days + 1, 0',
      '        load += w',
      '    return days',
      '',
      'def min_capacity(weights, D):',
      '    lo, hi = max(weights), sum(weights)    # answer is in [lo, hi]',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        if days_needed(weights, mid) <= D:',
      '            hi = mid                       # mid works: try smaller',
      '        else:',
      '            lo = mid + 1                   # too small: go bigger',
      '    return lo',
      '',
      'parcels = [3, 8, 2, 6, 5, 4, 7]',
      'print(min_capacity(parcels, 3))   # 13  (5 checks instead of 28)'
    ].join('\n'),
    html:
      I('tcodinginte-bs-hd', 60, 22, '順番固定の荷物（kg） · <b>3</b> 日で発送 · 色 = 日', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-bs-row', BS_PX, BS_PY, BS, true) +
      I('tcodinginte-bs-band', bsLx(BS_LO) - 12, 216, '', { w: (BS_HI - BS_LO) * 25 + 24, cls: 'tcodinginte-band hidden' }) +
      I('tcodinginte-bs-line', bsLx(BS_LO), 230, '', { w: (BS_HI - BS_LO) * 25, cls: 'tcodinginte-axis hidden' }) +
      I('tcodinginte-bs-t0', bsLx(BS_LO) - 40, 223, String(BS_LO), { w: 30, cls: 'tcodinginte-tick hidden' }) +
      I('tcodinginte-bs-t1', bsLx(BS_HI) + 10, 223, String(BS_HI), { w: 30, cls: 'tcodinginte-tick hidden' }) +
      I('tcodinginte-bs-lo', bsLx(BS_LO) - 20, 252, 'lo', { w: 48, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-bs-hi', bsLx(BS_HI) - 20, 252, 'hi', { w: 48, cls: 'tcodinginte-ptr purple hidden' }) +
      I('tcodinginte-bs-mid', bsLx(21) - 24, 178, 'mid', { w: 56, cls: 'tcodinginte-ptr tcodinginte-down amber hidden' }) +
      I('tcodinginte-bs-ex', 560, 134, '<span class="tcodinginte-exl">必要な日数</span><b id="tcodinginte-bs-exv">–</b>', { w: 200, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-bs-n', 60, 300, 680) +
      moral('tcodinginte-bs-moral', '単調な Yes/No？ 答えを二分探索'),
    steps: [
      { line: [19, 20], say: '架空の配送会社が、7 個の荷物を<b>この順番で</b> <b>3 日</b>以内に発送します。トラック 1 台、1 日 1 便。うまくいく<b>最小の 1 日あたり積載量</b>は？', run: function (a) {
        bsDraw(a, null, null, null, null);
        setNote(a, 'tcodinginte-bs-n', 'gray', '手がかり：「まだうまくいく最小の値」（または「まだ安全な最大の値」）。これは答えを二分探索するサインです。');
      }, wait: 3800 },
      { line: [10], say: '答えには範囲があります。最低でも一番重い荷物の <b>8</b>、最大でも合計の <b>35</b>（1 日で全部）。候補は 28 通りです。', run: function (a) {
        bsDraw(a, BS_LO, BS_HI, null, null);
        setNote(a, 'tcodinginte-bs-n', 'blue', '8 から順に全部試してもうまくいきますが、最大 28 回のチェックが必要です。');
      }, wait: 3600 },
      { line: [1, 7], say: '鍵となる事実：ある積載量でうまくいくなら、それより<b>大きい</b>値も必ずうまくいきます。チェック結果は ダメ、ダメ、…、OK、OK。最初の OK を探します。1 回のチェックは <b>days_needed</b> が O(n) で答えます。', run: function (a) {
        bsDraw(a, BS_LO, BS_HI, null, null);
        setNote(a, 'tcodinginte-bs-n', 'blue', 'days_needed は次の荷物が入らなくなるまで、各日を貪欲に詰めます。順番が固定なら、貪欲に詰めるのが最適です。');
      }, wait: 4200 },
      { line: [12, 13, 14], say: '真ん中の <b>21</b> を試す：2 日で足りるので 21 は OK。答えは 21 以下：hi = 21。', run: bsStep(0, '積載量 21：1 日目 = 3 + 8 + 2 + 6 = 19、2 日目 = 5 + 4 + 7 = 16。OK なので 21 より上は捨てます。'), wait: 3800 },
      { line: [12, 13, 14], say: '<b>14</b> を試す：ちょうど 3 日なので OK。hi = 14。', run: bsStep(1, '積載量 14：3 + 8 + 2 = 13、次に 6 + 5 = 11、次に 4 + 7 = 11。3 日です。'), wait: 3400 },
      { line: [15, 16], say: '<b>11</b> を試す：4 日必要で多すぎます。11 以下はすべてダメ：lo = 12。', run: bsStep(2, '積載量 11：3 + 8、次に 2 + 6、次に 5 + 4、次に 7。4 日：小さすぎます。'), wait: 3400 },
      { line: [12, 13, 14], say: '<b>13</b> を試す：3 日、OK。hi = 13。', run: bsStep(3, '積載量 13：3 + 8 + 2 = 13、次に 6 + 5 = 11、次に 4 + 7 = 11。3 日です。'), wait: 3200 },
      { line: [15, 16], say: '<b>12</b> を試す：4 日、ダメ。lo = 13。これで lo = hi = 13 となりループが終わります。', run: bsStep(4, '積載量 12：3 + 8、次に 2 + 6、次に 5 + 4、次に 7。4 日です。'), wait: 3400 },
      { line: [17, 20], say: '答えは <b>13</b>。最大 28 回ではなく <b>5 回のチェック</b>で見つかりました。1 回のチェックが O(n) なので合計 <b>O(n log(sum))</b> です。', run: function (a) {
        bsDraw(a, 13, 13, null, 13, 'tcodinginte-bs-ex');
        tone(a, 'tcodinginte-bs-ex', 'green'); a.text('tcodinginte-bs-exv', '3 ≤ 3 ✓');
        setNote(a, 'tcodinginte-bs-n', 'green', '合計が 10 億 kg でも、二分探索なら約 30 回のチェックで済みます。');
      }, wait: 3800 },
      { line: [11, 16], say: 'ループの形に注意：<b>while lo &lt; hi</b>、mid が OK なら hi = mid、ダメなら lo = mid + 1。この 3 行を取り違えるのが二分探索のバグの大半です。', run: function (a) {
        bsDraw(a, 13, 13, null, 13, 'tcodinginte-bs-moral');
        setNote(a, 'tcodinginte-bs-n', 'amber', '同じパターン：最小の食べる速さ、締め切りに間に合う最小のサーバーサイズ、安全な最大バッチサイズ。');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-dp-coins': {
      facts: [['動的計画法', '重なり合う小問題を一度ずつ解き、保存した答えを再利用する'],
        ['最適部分構造', '最良の答えが、より小さな問題の最良の答えから作られる'],
        ['ボトムアップ', '初期値から上へ向かって表を埋める'],
        ['トップダウン', '再帰 + キャッシュ（functools.cache または lru_cache）']],
      pitfalls: ['証明なしに貪欲法を信じる：コイン 1, 4, 5 と金額 8 で破綻します。',
        '「最小」問題で表を無限大ではなく 0 で初期化してしまう。',
        '「作れない」場合を忘れ、−1 ではなく無限大を返してしまう。'],
      uses: ['セット価格：数量を満たす最も安いパックの組み合わせ。',
        'テキストツール：スペルチェックや diff ツールの編集距離。',
        '計画：上限内で最良のスケジュールや予算配分（ナップサック）。'],
      interview: [{ q: '貪欲法ではなく DP が必要だと、どう見分けますか？', a: '早い選択が後で不利になりうる、重なり合う選択肢を探します。貪欲法に対して小さな反例を試し、貪欲法が失敗し、かつ答えを小さな版の答えから組み立てられるなら DP を使います。' },
        { q: 'コイン問題の時間・空間計算量は？', a: '時間 O(金額 × コインの種類数)、1次元の表なので空間 O(金額)。' }]
    },
    'ci-dp-grid': {
      facts: [['2次元 DP', '行と列、または 2 つの文字列の位置など、2 つの値で添字を付ける表'],
        ['遷移', 'ways[r][c] = ways[r − 1][c] + ways[r][c − 1]'],
        ['ローリング配列', '1 つ前の行だけを持つ：メモリ O(C)'],
        ['障害物なしのグリッド', '障害物がなければ、R × C のグリッドの経路数は C(R + C − 2, R − 1)']],
      pitfalls: ['間違った順番で埋め、まだ準備できていない隣のマスを読んでしまう。',
        '最初の行や列にある通行止めが、その先をすべて断ち切ることを忘れる。',
        'キャッシュなしの再帰：指数時間になります。'],
      uses: ['2 つの文字列の編集距離（スペルチェック、DNA、diff ツール）。',
        'ファイルの版を比べるための最長共通部分列。',
        'コスト付きグリッド上の最小コスト経路。'],
      interview: [{ q: 'グリッド経路の DP のメモリを減らせますか？', a: 'はい。各行は 1 つ上の行しか読まないので、長さ C のリストを 1 本持ち、左から右へ更新します：ways[c] += ways[c − 1]、通行止めのマスは 0 に戻します。' },
        { q: 'ロボットが斜めにも進めるとしたら、何が変わりますか？', a: '漸化式に 3 つ目の隣が加わります：ways[r][c] = 上 + 左 + 左上。表と順番は同じです。' }]
    },
    'ci-binary-answer': {
      facts: [['単調な述語', '値が増えるにつれて一度だけ切り替わる Yes/No のチェック'],
        ['探索空間', '答えの範囲そのもの。ここでは [最大の重さ, 合計の重さ]'],
        ['コスト', 'O(log(範囲)) 回のチェック × 1 回のチェックのコスト'],
        ['bisect', 'ソート済みリストを二分探索する Python モジュール（bisect_left、bisect_right）']],
      pitfalls: ['答えを含まない範囲を選ぶ（lo が一番重い荷物より小さい）。',
        'while lo <= hi と hi = mid を組み合わせる：無限ループになります。',
        '単調でないチェック：二分探索は黙って間違った答えを返します。'],
      uses: ['夜間バッチを 6:00 前に終わらせる最小のインスタンスサイズ。',
        'GPU メモリに収まる最大のバッチサイズ。',
        '最初の不具合コミットを探す（git bisect も同じ考え方です）。'],
      interview: [{ q: '答えの二分探索はどう見抜きますか？', a: '条件を満たす最小値または最大値を問われ、かつ条件が単調なとき：x でうまくいけば、それより大きい（または小さい）x もすべてうまくいく。' },
        { q: 'チェックの中の貪欲な日数計算はなぜ正しいのですか？', a: '荷物は順番を守る必要があるので、入る限り今日に積むやり方は、同じ積載量のどんな分け方よりも日数が多くなることはありません。' }]
    }
  });
})();
