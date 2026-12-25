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
    level: 'adv', id: 'ci-dp-coins', title: 'Dynamic Programming: Fewest Coins', pillar: 'Dynamic programming', file: 'coins.py',
    tag: 'When greedy fails and choices overlap, solve every <b>smaller amount once</b>, store it in a table, and build the answer from those results.',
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
      I('tcodinginte-cn-hd', 60, 20, 'Token machine · coins <b>1, 4, 5</b> · make <b>8</b>', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-cn-coins', 520, 14, CN.map(function (c) { return '<span class="tcodinginte-coin">' + c + '</span>'; }).join(''), { cls: 'tcodinginte-arr hidden' }) +
      I('tcodinginte-cn-gr', 60, 66, '<span class="tcodinginte-lab">Greedy</span>' + CN_GREEDY.map(function (c) { return '<span class="tcodinginte-coin red">' + c + '</span>'; }).join('') + '<b class="tcodinginte-cnt">= 4</b>',
        { cls: 'tcodinginte-arr tcodinginte-cn-line hidden' }) +
      I('tcodinginte-cn-ok', 60, 124, '<span class="tcodinginte-lab">Best</span><span class="tcodinginte-coin green">4</span><span class="tcodinginte-coin green">4</span><b class="tcodinginte-cnt">= 2</b>',
        { cls: 'tcodinginte-arr tcodinginte-cn-line hidden' }) +
      I('tcodinginte-cn-lab', 60, 256, 'dp[a]', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-cn-row', CN_X, CN_Y, range(CN_A + 1).map(function () { return '∞'; }), true) +
      I('tcodinginte-cn-ex', 420, 70, '–', { w: 360, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-cn-n', 420, 128, 360) +
      moral('tcodinginte-cn-moral', 'State, rule, base case, order: then fill the table'),
    steps: [
      { line: [10], say: 'A token machine pays out coins worth <b>1, 4 and 5</b>. What is the fewest number of coins that make <b>8</b>?', run: function (a) {
        cnDraw(a, -1, -1, '');
        setNote(a, 'tcodinginte-cn-n', 'gray', 'Clue: "fewest", "number of ways", "maximum" over many overlapping choices. That points to dynamic programming.');
      }, wait: 3400 },
      { line: [11], say: 'Greedy takes the biggest coin first: 5, then 1 + 1 + 1. That is <b>4 coins</b>.', run: function (a) {
        cnDraw(a, -1, -1, 'tcodinginte-cn-gr');
        setNote(a, 'tcodinginte-cn-n', 'red', 'Greedy feels right, but it never reconsiders its first choice.');
      }, wait: 3200 },
      { line: [10], say: 'But 4 + 4 uses only <b>2 coins</b>. Greedy fails, so we must consider every choice, and trying all of them blindly repeats the same sub-questions again and again.', run: function (a) {
        cnDraw(a, -1, -1, 'tcodinginte-cn-gr tcodinginte-cn-ok');
        setNote(a, 'tcodinginte-cn-n', 'amber', '"Fewest coins for 4" is asked inside "for 8", "for 5", "for 9"... Solve it once and store it.');
      }, wait: 3800 },
      { line: [3], say: 'Define the <b>state</b>: dp[a] = fewest coins that make amount a. The <b>base case</b> is dp[0] = 0. Everything else starts as infinity.', run: function (a) {
        cnDraw(a, 0, 0, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[0] = 0');
        setNote(a, 'tcodinginte-cn-n', 'blue', 'A good state is a small question whose answer helps answer bigger ones.');
      }, wait: 3600 },
      { line: [4, 7], say: 'The <b>rule</b>: try each coin c as the last coin, so dp[a] = min over c of dp[a − c] + 1. For 1, 2 and 3 only the 1-coin fits: 1, 2, 3.', run: function (a) {
        cnDraw(a, 3, 3, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[3] = dp[2] + 1 = <b>3</b>');
        setNote(a, 'tcodinginte-cn-n', 'blue', 'Fill in increasing order, so every dp[a − c] is ready when we need it.');
      }, wait: 3800 },
      { line: [5, 7], say: 'At 4 the coin 4 fits: dp[0] + 1 = <b>1</b>. At 5 the coin 5 fits: dp[0] + 1 = <b>1</b>.', run: function (a) {
        cnDraw(a, 5, 5, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', 'dp[5] = min(2, 2, 1) = <b>1</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', 'dp[5]: last coin 1 → dp[4] + 1 = 2; last coin 4 → dp[1] + 1 = 2; last coin 5 → dp[0] + 1 = 1.');
      }, wait: 3800 },
      { line: [5, 7], say: 'dp[6] = 2 (5 + 1) and dp[7] = 3 (5 + 1 + 1, or 4 + 1 + 1 + 1 is worse). Each cell reads only cells to its left.', run: function (a) {
        cnDraw(a, 7, 7, 'tcodinginte-cn-ex');
        tone(a, 'tcodinginte-cn-ex', 'blue'); a.text('tcodinginte-cn-ex', 'dp[7] = min(3, 4, 3) = <b>3</b>');
        setNote(a, 'tcodinginte-cn-n', 'blue', 'dp[7]: dp[6] + 1 = 3, dp[3] + 1 = 4, dp[2] + 1 = 3.');
      }, wait: 3800 },
      { line: [6, 7], say: 'dp[8] looks back 1, 4 and 5 places: dp[7] + 1 = 4, <b>dp[4] + 1 = 2</b>, dp[3] + 1 = 4. The answer is <b>2</b>.', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ex tcodinginte-cn-a7 tcodinginte-cn-a4 tcodinginte-cn-a3');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', 'dp[8] = min(4, 2, 4) = <b>2</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', 'The green arrow wins: the last coin is a 4, and dp[4] says 4 itself is one coin.');
        a.flash('tcodinginte-cn-row-c8');
      }, wait: 4000 },
      { line: [4, 5], say: 'The work is amount × coins = 8 × 3 = <b>24</b> checks: <b>O(amount × coins)</b> time and O(amount) memory. Trying every combination grows exponentially.', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ex tcodinginte-cn-ok');
        tone(a, 'tcodinginte-cn-ex', 'green'); a.text('tcodinginte-cn-ex', '8 × 3 = <b>24</b>');
        setNote(a, 'tcodinginte-cn-n', 'green', 'To list the coins, also store which coin won at each amount, then walk back: 8 → 4 → 0.');
      }, wait: 4000 },
      { line: [1, 8], say: 'The DP recipe: <b>state</b>, <b>rule</b>, <b>base case</b>, <b>order</b>. The top-down version (recursion + @functools.cache) does the same work; say which you choose and why.', run: function (a) {
        cnDraw(a, 8, 8, 'tcodinginte-cn-ok', 'tcodinginte-cn-moral');
        setNote(a, 'tcodinginte-cn-n', 'green', 'If an amount cannot be made (say coins 4 and 5, amount 3), dp stays infinity: return −1.');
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
    level: 'adv', id: 'ci-dp-grid', title: '2D DP: Counting Paths on a Grid', pillar: 'Dynamic programming', file: 'grid_paths.py',
    tag: 'Each square’s answer is built from its <b>neighbours’ answers</b>: ways to reach a square = ways from above + ways from the left.',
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
      I('tcodinginte-gp-hd', 60, 22, 'Delivery robot · moves only <b>right</b> or <b>down</b> · striped = blocked', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-gp-g', 60, 64, range(GP_R).map(function (r) {
        return range(GP_C).map(function (c) { return '<span class="tcodinginte-gc" id="tcodinginte-gp-g-' + r + '-' + c + '"></span>'; }).join('');
      }).join(''), { cls: 'tcodinginte-grid tcodinginte-gp-grid hidden', style: 'grid-template-columns:repeat(' + GP_C + ',46px)' }) +
      I('tcodinginte-gp-ex', 380, 64, '–', { w: 390, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-gp-n', 380, 124, 390) +
      I('tcodinginte-gp-st', 380, 290, stat('Squares filled', 'tcodinginte-gp-sq', String(GP_R * GP_C), 'blue') + stat('Paths', 'tcodinginte-gp-ans', String(GP_W[GP_R - 1][GP_C - 1]), 'green'),
        { w: 390, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-gp-moral', 'Answer = combine the answers of smaller neighbours'),
    steps: [
      { line: [1, 4], say: 'A delivery robot starts top-left (▶) and must reach bottom-right (★), moving only <b>right</b> or <b>down</b>, never through a blocked square. How many different routes are there?', run: function (a) {
        gpDraw(a, 0, null, '');
        setNote(a, 'tcodinginte-gp-n', 'gray', 'Clue: "how many ways" on a grid. That points to 2D dynamic programming.');
      }, wait: 3800 },
      { line: [5], say: 'Listing every route explodes: an open 4 × 5 grid already has <b>35</b>, and an open 16 × 16 grid has <b>155,117,520</b>. Yet the routes share most of their squares.', run: function (a) {
        gpDraw(a, 0, null, 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'red'); a.text('tcodinginte-gp-ex', 'C(30, 15) = 155,117,520');
        setNote(a, 'tcodinginte-gp-n', 'red', 'A 16 × 16 route has 15 rights and 15 downs: choose which 15 of the 30 moves go right.');
      }, wait: 4000 },
      { line: [12, 13, 15, 16, 17], say: 'The last move into any square came from <b>above</b> or from the <b>left</b>. So ways(square) = ways(above) + ways(left). The top row has exactly 1 way per square.', run: function (a) {
        gpDraw(a, 1, null, 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'blue'); a.text('tcodinginte-gp-ex', 'ways = up + left');
        setNote(a, 'tcodinginte-gp-n', 'blue', 'Row 0: only moves to the right, so every square has 1 way.');
      }, wait: 4000 },
      { line: [10, 11, 17], say: 'Row 1: the blocked square holds <b>0</b>, so nothing flows through it. The square at (1,3) gets 1 from above + 1 from the left = <b>2</b>.', run: function (a) {
        gpDraw(a, 2, [1, 3], 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[1][3] = 1 + 1 = <b>2</b>');
        setNote(a, 'tcodinginte-gp-n', 'amber', 'Amber squares are the two answers this square is built from.');
      }, wait: 3800 },
      { line: [15, 16, 17], say: 'Row 2: (2,4) gets 3 from above and 0 from the blocked square on its left: <b>3</b>.', run: function (a) {
        gpDraw(a, 3, [2, 4], 'tcodinginte-gp-ex');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[2][4] = 3 + 0 = <b>3</b>');
        setNote(a, 'tcodinginte-gp-n', 'amber', 'A block cuts off every route that would pass through it.');
      }, wait: 3600 },
      { line: [17, 18], say: 'Row 3: the goal gets 3 from above + 3 from the left = <b>6</b> routes in total.', run: function (a) {
        gpDraw(a, 4, [3, 4], 'tcodinginte-gp-ex tcodinginte-gp-st');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', 'ways[3][4] = 3 + 3 = <b>6</b>');
        setNote(a, 'tcodinginte-gp-n', 'green', '20 squares, each filled once with one addition.');
        a.flash('tcodinginte-gp-g-3-4');
      }, wait: 3600 },
      { line: [8, 9], say: 'Cost: one pass over the grid, <b>O(R × C)</b> time. For the 16 × 16 open grid that is 256 additions instead of 155 million routes.', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-ex tcodinginte-gp-st');
        tone(a, 'tcodinginte-gp-ex', 'green'); a.text('tcodinginte-gp-ex', '16 × 16 = <b>256</b>');
        setNote(a, 'tcodinginte-gp-n', 'green', 'The order matters: fill top to bottom, left to right, so up and left are always ready.');
      }, wait: 3800 },
      { line: [15, 16], say: 'Top-down works too: a recursive ways(r, c) with <b>@functools.cache</b> computes each square once. Same O(R × C), but watch the recursion depth on big grids.', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-st');
        setNote(a, 'tcodinginte-gp-n', 'blue', 'Bottom-up (a table) and top-down (memoised recursion) are two ways to write the same DP.');
      }, wait: 3800 },
      { line: [7, 17], say: 'Each row only reads the row above, so one list of length C is enough: <b>O(C)</b> memory. Mention it as a follow-up improvement.', run: function (a) {
        gpDraw(a, 4, [3, 2], 'tcodinginte-gp-st');
        setNote(a, 'tcodinginte-gp-n', 'blue', 'Rolling row: ways[c] += ways[c − 1], with ways[c] = 0 on blocked squares.');
      }, wait: 3800 },
      { line: [0, 18], say: 'The same shape solves edit distance, longest common subsequence and minimum path cost: a table where each cell combines a few <b>smaller neighbours</b>.', run: function (a) {
        gpDraw(a, 4, null, 'tcodinginte-gp-st', 'tcodinginte-gp-moral');
        setNote(a, 'tcodinginte-gp-n', 'green', 'Min-cost path: replace up + left with grid cost + min(up, left).');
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
    level: 'adv', id: 'ci-binary-answer', title: 'Binary Search on the Answer', pillar: 'Binary search', file: 'capacity.py',
    tag: 'When "does value x work?" is <b>no, no, no, yes, yes</b> as x grows, binary search the <b>answer itself</b>: each check halves the range.',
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
      I('tcodinginte-bs-hd', 60, 22, 'Parcels in fixed order (kg) · ship in <b>3</b> days · colour = day', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-bs-row', BS_PX, BS_PY, BS, true) +
      I('tcodinginte-bs-band', bsLx(BS_LO) - 12, 216, '', { w: (BS_HI - BS_LO) * 25 + 24, cls: 'tcodinginte-band hidden' }) +
      I('tcodinginte-bs-line', bsLx(BS_LO), 230, '', { w: (BS_HI - BS_LO) * 25, cls: 'tcodinginte-axis hidden' }) +
      I('tcodinginte-bs-t0', bsLx(BS_LO) - 40, 223, String(BS_LO), { w: 30, cls: 'tcodinginte-tick hidden' }) +
      I('tcodinginte-bs-t1', bsLx(BS_HI) + 10, 223, String(BS_HI), { w: 30, cls: 'tcodinginte-tick hidden' }) +
      I('tcodinginte-bs-lo', bsLx(BS_LO) - 20, 252, 'lo', { w: 48, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-bs-hi', bsLx(BS_HI) - 20, 252, 'hi', { w: 48, cls: 'tcodinginte-ptr purple hidden' }) +
      I('tcodinginte-bs-mid', bsLx(21) - 24, 178, 'mid', { w: 56, cls: 'tcodinginte-ptr tcodinginte-down amber hidden' }) +
      I('tcodinginte-bs-ex', 560, 134, '<span class="tcodinginte-exl">Days needed</span><b id="tcodinginte-bs-exv">–</b>', { w: 200, cls: 'tcodinginte-ex tcodinginte-small hidden' }) +
      note('tcodinginte-bs-n', 60, 300, 680) +
      moral('tcodinginte-bs-moral', 'Monotonic yes/no? Binary search the answer'),
    steps: [
      { line: [19, 20], say: 'A fictional courier must ship 7 parcels <b>in this order</b> within <b>3 days</b>. One truck, one load per day. What is the <b>smallest daily capacity</b> that works?', run: function (a) {
        bsDraw(a, null, null, null, null);
        setNote(a, 'tcodinginte-bs-n', 'gray', 'Clue: "smallest value that still works" (or "largest value that is still safe"). That points to binary search on the answer.');
      }, wait: 3800 },
      { line: [10], say: 'The answer has bounds. It is at least the heaviest parcel, <b>8</b>, and at most the total, <b>35</b> (all in one day). That is 28 possible capacities.', run: function (a) {
        bsDraw(a, BS_LO, BS_HI, null, null);
        setNote(a, 'tcodinginte-bs-n', 'blue', 'Trying every capacity from 8 upward would work, but it can take up to 28 checks.');
      }, wait: 3600 },
      { line: [1, 7], say: 'The key fact: if a capacity works, every <b>bigger</b> one works too. So the checks read no, no, ..., yes, yes. We want the first yes, and <b>days_needed</b> answers one check in O(n).', run: function (a) {
        bsDraw(a, BS_LO, BS_HI, null, null);
        setNote(a, 'tcodinginte-bs-n', 'blue', 'days_needed fills each day greedily until the next parcel would not fit. With a fixed order, greedy filling is optimal.');
      }, wait: 4200 },
      { line: [12, 13, 14], say: 'Try the middle, <b>21</b>: it needs only 2 days, so 21 works. The answer is 21 or smaller: set hi = 21.', run: bsStep(0, 'Capacity 21: day 1 = 3 + 8 + 2 + 6 = 19, day 2 = 5 + 4 + 7 = 16. Works, so drop everything above 21.'), wait: 3800 },
      { line: [12, 13, 14], say: 'Try <b>14</b>: exactly 3 days, so it works too. hi = 14.', run: bsStep(1, 'Capacity 14: 3 + 8 + 2 = 13, then 6 + 5 = 11, then 4 + 7 = 11. Three days.'), wait: 3400 },
      { line: [15, 16], say: 'Try <b>11</b>: it needs 4 days, too many. 11 and everything below fail: lo = 12.', run: bsStep(2, 'Capacity 11: 3 + 8, then 2 + 6, then 5 + 4, then 7. Four days: too small.'), wait: 3400 },
      { line: [12, 13, 14], say: 'Try <b>13</b>: 3 days, it works. hi = 13.', run: bsStep(3, 'Capacity 13: 3 + 8 + 2 = 13, then 6 + 5 = 11, then 4 + 7 = 11. Three days.'), wait: 3200 },
      { line: [15, 16], say: 'Try <b>12</b>: 4 days, fails. lo = 13. Now lo = hi = 13, so the loop stops.', run: bsStep(4, 'Capacity 12: 3 + 8, then 2 + 6, then 5 + 4, then 7. Four days.'), wait: 3400 },
      { line: [17, 20], say: 'The answer is <b>13</b>, found with <b>5 checks</b> instead of up to 28. Each check costs O(n), so the total is <b>O(n log(sum))</b>.', run: function (a) {
        bsDraw(a, 13, 13, null, 13, 'tcodinginte-bs-ex');
        tone(a, 'tcodinginte-bs-ex', 'green'); a.text('tcodinginte-bs-exv', '3 ≤ 3 ✓');
        setNote(a, 'tcodinginte-bs-n', 'green', 'With a total of 1 billion kg, binary search still needs only about 30 checks.');
      }, wait: 3800 },
      { line: [11, 16], say: 'Watch the loop shape: <b>while lo &lt; hi</b>, hi = mid when mid works, lo = mid + 1 when it fails. Mixing up these three lines causes most binary-search bugs.', run: function (a) {
        bsDraw(a, 13, 13, null, 13, 'tcodinginte-bs-moral');
        setNote(a, 'tcodinginte-bs-n', 'amber', 'Same pattern: minimum eating speed, smallest server size that meets a deadline, largest safe batch size.');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-dp-coins': {
      facts: [['Dynamic programming', 'Solve overlapping sub-problems once each and reuse the stored answers'],
        ['Optimal substructure', 'The best answer is built from best answers to smaller problems'],
        ['Bottom-up', 'Fill a table from the base case upward'],
        ['Top-down', 'Recursion plus a cache (functools.cache or lru_cache)']],
      pitfalls: ['Trusting greedy without a proof: coins 1, 4, 5 and amount 8 break it.',
        'Initialising the table with 0 instead of infinity for "minimum" problems.',
        'Forgetting the "impossible" case and returning infinity instead of −1.'],
      uses: ['Pricing bundles: the cheapest mix of packs that covers a quantity.',
        'Text tools: edit distance for spell checkers and diff utilities.',
        'Planning: the best schedule or budget split under a limit (knapsack).'],
      interview: [{ q: 'How do you know a problem needs DP and not greedy?', a: 'Look for overlapping choices where an early choice can hurt later: try a small counterexample against greedy. If greedy fails and the answer can be built from answers to smaller versions, use DP.' },
        { q: 'What are the time and space costs of coin change?', a: 'O(amount × number of coins) time and O(amount) space for the 1D table.' }]
    },
    'ci-dp-grid': {
      facts: [['2D DP', 'A table indexed by two values, such as row and column, or positions in two strings'],
        ['Transition', 'ways[r][c] = ways[r − 1][c] + ways[r][c − 1]'],
        ['Rolling array', 'Keep only the previous row: O(C) memory'],
        ['Open grid', 'With no blocks, an R × C grid has C(R + C − 2, R − 1) paths']],
      pitfalls: ['Filling in the wrong order, so a cell reads a neighbour that is not ready yet.',
        'Forgetting that a block in the first row or column cuts off everything after it.',
        'Recursion without a cache: exponential time.'],
      uses: ['Edit distance between two strings (spell check, DNA, diff tools).',
        'Longest common subsequence for comparing file versions.',
        'Minimum-cost routes over a cost grid.'],
      interview: [{ q: 'Can you reduce the memory of the grid-paths DP?', a: 'Yes. Each row reads only the row above, so keep one list of length C and update it left to right: ways[c] += ways[c − 1], resetting blocked squares to 0.' },
        { q: 'What changes if the robot can also move diagonally?', a: 'The rule adds a third neighbour: ways[r][c] = up + left + up-left. The table and order stay the same.' }]
    },
    'ci-binary-answer': {
      facts: [['Monotonic predicate', 'A yes/no check that switches only once as the value grows'],
        ['Search space', 'The answer range itself, here [max weight, total weight]'],
        ['Cost', 'O(log(range)) checks × the cost of one check'],
        ['bisect', 'Python module for binary search in sorted lists (bisect_left, bisect_right)']],
      pitfalls: ['Choosing bounds that do not contain the answer (lo below the heaviest parcel).',
        'Using while lo <= hi with hi = mid: an endless loop.',
        'A check that is not monotonic: binary search then gives wrong answers silently.'],
      uses: ['The smallest instance size that finishes a nightly batch before 6:00.',
        'The largest batch size that still fits in GPU memory.',
        'Finding the first bad commit (git bisect uses the same idea).'],
      interview: [{ q: 'How do you spot binary search on the answer?', a: 'The question asks for the minimum or maximum value that satisfies a condition, and the condition is monotonic: if x works, every larger (or smaller) x also works.' },
        { q: 'Why is the greedy day count correct inside the check?', a: 'Parcels must stay in order, so putting each parcel on the current day while it fits can never use more days than any other split with the same capacity.' }]
    }
  });
})();
