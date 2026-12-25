/* Coding Interview Patterns track: Intermediate lessons (level 'mid').
 * BFS on a grid, DFS flood fill, a heap that keeps the top k.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through a per-lesson draw(), so jumping lands on the
 * same picture as playback. Every class and id starts with tcodinginte- (CSS: core.css + intermediate.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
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
  /* a grid of cells; cell (r, c) has id <id>-<r>-<c> */
  var grid = function (id, x, y, rows) {
    var C = rows[0].length, h = '';
    rows.forEach(function (line, r) {
      for (var c = 0; c < C; c++) h += '<span class="tcodinginte-gc" id="' + id + '-' + r + '-' + c + '"></span>';
    });
    return I(id, x, y, h, { cls: 'tcodinginte-grid hidden', style: 'grid-template-columns:repeat(' + C + ',46px)' });
  };
  var key = function (r, c) { return r + ',' + c; };
  var chips = function (list, tn) {
    return list.length ? list.map(function (p) { return '<span class="chip ' + (tn || 'blue') + '">(' + p[0] + ',' + p[1] + ')</span>'; }).join(' ') : '<span class="chip gray">[ ]</span>';
  };

  var S = [];

  /* ======================= 1. BFS on a grid ======================= */
  var BF = ['S..#..', '.#.#..', '.#...#', '..##..', '#....G'];
  var BF_R = BF.length, BF_C = BF[0].length;
  var BF_RES = (function () {
    var dist = {}, prev = {}, q = [[0, 0]], h = 0;
    dist[key(0, 0)] = 0;
    while (h < q.length) {
      var cur = q[h++], r = cur[0], c = cur[1];
      if (BF[r][c] === 'G') return { d: dist[key(r, c)], dist: dist, prev: prev, goal: [r, c] };
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < BF_R && nc >= 0 && nc < BF_C && BF[nr][nc] !== '#' && !(key(nr, nc) in dist)) {
          dist[key(nr, nc)] = dist[key(r, c)] + 1; prev[key(nr, nc)] = [r, c]; q.push([nr, nc]);
        }
      });
    }
    return null;
  })();
  var BF_PATH = (function () {
    var p = BF_RES.goal, out = [p];
    while (BF_RES.prev[key(p[0], p[1])]) { p = BF_RES.prev[key(p[0], p[1])]; out.unshift(p); }
    return out;
  })();
  var BF_OPEN = BF.join('').split('').filter(function (ch) { return ch !== '#'; }).length;
  if (BF_RES.d !== 9 || Object.keys(BF_RES.dist).length !== 22 || BF_OPEN !== 22 || BF_PATH.length !== 10 ||
    BF_PATH.map(function (p) { return p.join(''); }).join() !== '00,10,20,30,31,41,42,43,44,45') throw new Error('ci-bfs-grid: data drifted');
  var bfCells = [];
  BF.forEach(function (line, r) { for (var c = 0; c < BF_C; c++) bfCells.push('tcodinginte-bf-g-' + r + '-' + c); });
  var bfPaint = painter(['tcodinginte-bf-hd', 'tcodinginte-bf-g', 'tcodinginte-bf-q', 'tcodinginte-bf-n', 'tcodinginte-bf-st', 'tcodinginte-bf-moral']);
  /* upto = show distances <= upto (-1: none); path = highlight the shortest path */
  var bfDraw = function (a, upto, path, extra) {
    bfPaint(a, 'tcodinginte-bf-hd tcodinginte-bf-g tcodinginte-bf-n' + (upto >= 0 ? ' tcodinginte-bf-q tcodinginte-bf-st' : '') + (extra ? ' ' + extra : ''));
    var front = [], reached = 0;
    BF.forEach(function (line, r) {
      for (var c = 0; c < BF_C; c++) {
        var id = 'tcodinginte-bf-g-' + r + '-' + c, ch = line[c], d = BF_RES.dist[key(r, c)];
        a.rm(id, 'tcodinginte-wall tcodinginte-fill tcodinginte-ring');
        tone(a, id, 'gray');
        if (ch === '#') { a.add(id, 'tcodinginte-wall'); a.text(id, ''); continue; }
        var on = upto >= 0 && d <= upto;
        if (on) { reached++; a.add(id, 'tcodinginte-fill'); tone(a, id, d === upto ? 'amber' : 'blue'); }
        if (on && d === upto) front.push([r, c]);
        a.text(id, ch === 'S' || ch === 'G' ? (on && ch === 'G' ? String(d) : ch) : on ? String(d) : '');
      }
    });
    if (path) BF_PATH.forEach(function (p) { var id = 'tcodinginte-bf-g-' + p[0] + '-' + p[1]; tone(a, id, 'green'); a.add(id, 'tcodinginte-fill'); });
    a.add('tcodinginte-bf-g-0-0 tcodinginte-bf-g-4-5', 'tcodinginte-ring');
    a.text('tcodinginte-bf-qv', chips(front, 'amber'));
    a.text('tcodinginte-bf-reach', reached + ' / ' + BF_OPEN);
    a.text('tcodinginte-bf-dist', upto >= BF_RES.d ? String(BF_RES.d) : '?');
  };

  S.push({
    level: 'mid', id: 'ci-bfs-grid', title: 'BFS：グリッド上の最少手数', pillar: 'BFS', file: 'robot_bfs.py',
    tag: '幅優先探索は<b>輪</b>のように広がります：1 手先の全マス、次に 2 手先、次に 3 手先。ゴールに最初に到達したときが<b>最短</b>経路です。',
    code: [
      'from collections import deque',
      '# BFS: fewest moves for a warehouse robot (S to G)',
      'GRID = ["S..#..",',
      '        ".#.#..",',
      '        ".#...#",',
      '        "..##..",',
      '        "#....G"]',
      'def bfs(grid):',
      '    R, C = len(grid), len(grid[0])',
      '    dist, prev = {(0, 0): 0}, {}',
      '    q = deque([(0, 0)])',
      '    while q:',
      '        r, c = q.popleft()          # oldest first = nearest first',
      '        if grid[r][c] == "G":',
      '            return dist[(r, c)], prev',
      '        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):',
      '            nr, nc = r + dr, c + dc',
      '            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] != "#" \\',
      '                    and (nr, nc) not in dist:',
      '                dist[(nr, nc)] = dist[(r, c)] + 1   # mark on push',
      '                prev[(nr, nc)] = (r, c)             # to rebuild the path',
      '                q.append((nr, nc))',
      '    return -1, prev',
      'print(bfs(GRID)[0])   # 9'
    ].join('\n'),
    html:
      I('tcodinginte-bf-hd', 40, 22, '倉庫のフロア · <b>S</b> スタート · <b>G</b> ゴール · 斜線 = 棚', { cls: 'tcodinginte-title hidden' }) +
      grid('tcodinginte-bf-g', 40, 56, BF) +
      I('tcodinginte-bf-q', 400, 56, '<div class="hd">キュー：今の輪</div><div class="row" id="tcodinginte-bf-qv"></div>', { w: 370, h: 104, cls: 'tcodinginte-panel amber hidden' }) +
      note('tcodinginte-bf-n', 400, 176, 370) +
      I('tcodinginte-bf-st', 400, 300, stat('到達したマス', 'tcodinginte-bf-reach', '0', 'blue') + stat('G までの手数', 'tcodinginte-bf-dist', '?', 'green'),
        { w: 370, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-bf-moral', '重みなしの最短経路？ キューで BFS'),
    steps: [
      { line: [2, 6], say: '倉庫ロボットは棚をよけながら、1 マスずつ <b>S</b> から <b>G</b> へ進みます。どの一手もコストは同じなので、最短経路とは<b>手数が最も少ない</b>経路です。', run: function (a) {
        bfDraw(a, -1, false);
        setNote(a, 'tcodinginte-bf-n', 'gray', '手がかり：1 手のコストが等しい「最少手数」。これは <b>BFS</b> のサインです。');
      }, wait: 3800 },
      { line: [9, 10], say: 'S を距離 <b>0</b> でキューに入れて開始します。辞書 <b>dist</b> は訪問済み集合も兼ねます。', run: function (a) {
        bfDraw(a, 0, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', 'キューには次に広げるマスが、古い順に入っています。');
      }, wait: 3200 },
      { line: [12, 15, 19, 21], say: 'S を取り出し、通れる隣のマスを距離 <b>1</b> で入れます。各マスは入れた瞬間に印を付けます。', run: function (a) {
        bfDraw(a, 1, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', '輪 1：S から 1 手のマスすべて。');
      }, wait: 3200 },
      { line: [11, 12], say: 'キューは先入れ先出しなので、輪 1 がすべて広げられてから輪 2 に進みます。これが輪 2 と 3 です。', run: function (a) {
        bfDraw(a, 3, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', '探索は波紋のように、全方向へ均等に広がります。');
      }, wait: 3400 },
      { line: [15, 21], say: '輪 4〜6。2 つの前線が伸びます：左の壁沿いと、フロアの真ん中です。', run: function (a) {
        bfDraw(a, 6, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', '棚はそもそもキューに入りません。');
      }, wait: 3200 },
      { line: [13, 14], say: '輪 7〜9：G に距離 <b>9</b> で到達。近いマスはすべて先にキューから出たので、これより短い経路はありません。', run: function (a) {
        bfDraw(a, 9, false);
        setNote(a, 'tcodinginte-bf-n', 'green', '距離 9 でゴールを取り出した：ここで終了。');
        a.flash('tcodinginte-bf-g-4-5');
      }, wait: 3600 },
      { line: [20], say: '長さだけでなくルートも知るには、<b>prev</b> を G から S へたどります：左側を下り、下端に沿って進む 9 手です。', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'green', 'prev には、各マスに最初にどこから到達したかを記録します。');
      }, wait: 3600 },
      { line: [11, 15], say: '通れる各マスはキューに最大 1 回入り、4 つの隣を調べます：グリッドに対して時間・メモリとも <b>O(R × C)</b>。', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'blue', '通れる 22 マスすべてに 1 回ずつ到達しました。1,000 × 1,000 のフロアでも数百万ステップにすぎません。');
      }, wait: 3600 },
      { line: [10, 12, 19], say: '典型的なバグは 2 つ：<b>取り出した</b>ときに印を付ける（同じマスが何度もキューに入る）ことと、O(n) の <b>list.pop(0)</b> を使うことです。deque を使いましょう。', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'red', '入れるときに印を付け、popleft() で取り出す。一手のコストが異なるなら BFS では足りません：ダイクストラ法を使います。');
      }, wait: 4000 },
      { line: [0, 12], say: '同じコードで、電車の最少乗り換え、最短の単語はしご、SNS での隔たりの次数も求められます。', run: function (a) {
        bfDraw(a, 9, true, 'tcodinginte-bf-moral');
        setNote(a, 'tcodinginte-bf-n', 'green', 'ノード + 等コストの辺 + 「最少」= BFS。');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. DFS: count islands ======================= */
  var DF = ['1100101', '1001101', '0010001', '1011010', '1000011'];
  var DF_R = DF.length, DF_C = DF[0].length;
  var DF_LET = ['A', 'B', 'C', 'D', 'E', 'F'];
  var DF_TONE = ['blue', 'green', 'purple', 'red', 'amber', 'blue'];
  var DF_RES = (function () {
    var seen = {}, isl = [], firstStack = null;
    for (var r = 0; r < DF_R; r++) {
      for (var c = 0; c < DF_C; c++) {
        if (DF[r][c] === '1' && !(key(r, c) in seen)) {
          var cells = [], stack = [[r, c]], pops = 0;
          seen[key(r, c)] = isl.length;
          while (stack.length) {
            var p = stack.pop(); cells.push(p); pops++;
            [[p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]].forEach(function (n) {
              if (n[0] >= 0 && n[0] < DF_R && n[1] >= 0 && n[1] < DF_C && DF[n[0]][n[1]] === '1' && !(key(n[0], n[1]) in seen)) {
                seen[key(n[0], n[1])] = isl.length; stack.push(n);
              }
            });
            if (isl.length === 0 && pops === 1) firstStack = stack.slice();
          }
          isl.push({ start: [r, c], cells: cells });
        }
      }
    }
    return { isl: isl, seen: seen, first: firstStack };
  })();
  if (DF_RES.isl.length !== 6 || DF_RES.isl.map(function (x) { return x.cells.length; }).join() !== '3,3,3,3,2,3' ||
    DF_RES.first.map(function (p) { return p.join(''); }).join() !== '10,01' ||
    DF_RES.isl.map(function (x) { return x.start.join(''); }).join() !== '00,04,06,22,30,35') throw new Error('ci-dfs-islands: data drifted');
  var dfPaint = painter(['tcodinginte-df-hd', 'tcodinginte-df-g', 'tcodinginte-df-sk', 'tcodinginte-df-n', 'tcodinginte-df-st', 'tcodinginte-df-moral']);
  /* done = islands fully flooded; part = cells of island `done` shown as visited (first island only); ring = cell to ring */
  var dfDraw = function (a, done, part, ring, stack, extra) {
    dfPaint(a, 'tcodinginte-df-hd tcodinginte-df-g tcodinginte-df-n' + (done >= 0 ? ' tcodinginte-df-sk tcodinginte-df-st' : '') + (extra ? ' ' + extra : ''));
    DF.forEach(function (line, r) {
      for (var c = 0; c < DF_C; c++) {
        var id = 'tcodinginte-df-g-' + r + '-' + c, k = DF_RES.seen[key(r, c)];
        a.rm(id, 'tcodinginte-fill tcodinginte-ring');
        if (line[c] === '0') { tone(a, id, 'gray'); a.text(id, '0'); a.add(id, 'dim'); continue; }
        a.rm(id, 'dim');
        var vis = k < done || (part && part.some(function (p) { return p[0] === r && p[1] === c; }));
        if (vis) { tone(a, id, DF_TONE[k]); a.add(id, 'tcodinginte-fill'); a.text(id, DF_LET[k]); } else { tone(a, id, 'gray'); a.add(id, 'tcodinginte-fill'); a.text(id, '1'); }
      }
    });
    if (ring) a.add('tcodinginte-df-g-' + ring[0] + '-' + ring[1], 'tcodinginte-ring');
    a.text('tcodinginte-df-skv', chips(stack || [], 'purple'));
    a.text('tcodinginte-df-cnt', String(Math.max(0, done) + (part ? 1 : 0)));
  };

  S.push({
    level: 'mid', id: 'ci-dfs-islands', title: 'DFS：つながった領域を数える', pillar: 'DFS', file: 'islands.py',
    tag: 'グリッドを走査し、未訪問の陸に出会うたびに島を 1 つ数え、深さ優先探索で島全体を<b>塗りつぶして</b>二度と数えないようにします。',
    code: [
      '# DFS: count islands (1s joined up, down, left or right)',
      'MAP = ["1100101",',
      '       "1001101",',
      '       "0010001",',
      '       "1011010",',
      '       "1000011"]',
      'def count_islands(grid):',
      '    R, C = len(grid), len(grid[0])',
      '    seen, islands = set(), 0',
      '    for r in range(R):',
      '        for c in range(C):',
      '            if grid[r][c] == "1" and (r, c) not in seen:',
      '                islands += 1            # a new island starts here',
      '                stack = [(r, c)]',
      '                seen.add((r, c))',
      '                while stack:            # flood the whole island',
      '                    y, x = stack.pop()  # newest first = depth first',
      '                    for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):',
      '                        if 0 <= ny < R and 0 <= nx < C and \\',
      '                           grid[ny][nx] == "1" and (ny, nx) not in seen:',
      '                            seen.add((ny, nx))',
      '                            stack.append((ny, nx))',
      '    return islands',
      'print(count_islands(MAP))   # 6'
    ].join('\n'),
    html:
      I('tcodinginte-df-hd', 30, 22, '地図 · <b>1</b> 陸 · <b>0</b> 水 · 上下左右でつながる', { cls: 'tcodinginte-title hidden' }) +
      grid('tcodinginte-df-g', 30, 56, DF) +
      I('tcodinginte-df-sk', 420, 56, '<div class="hd">スタック（右端が一番上）</div><div class="row" id="tcodinginte-df-skv"></div>', { w: 350, h: 96, cls: 'tcodinginte-panel hidden' }) +
      note('tcodinginte-df-n', 420, 168, 350) +
      I('tcodinginte-df-st', 420, 300, stat('数えた島', 'tcodinginte-df-cnt', '0', 'green'), { w: 350, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-df-moral', '新しい陸に出会ったら数えて塗りつぶす：O(R × C)'),
    steps: [
      { line: [1, 5], say: '陸（<b>1</b>）と水（<b>0</b>）の地図です。上下左右で接する陸のマスが 1 つの島になります。島はいくつあるでしょうか？', run: function (a) {
        dfDraw(a, -1, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'gray', '手がかり：「つながったグループ」。これはグリッド上の DFS か BFS のサインです。');
      }, wait: 3600 },
      { line: [9, 13], say: '1 行ずつ走査します。最初のマスが未訪問の陸：島 <b>A</b> を数え、スタックに積みます。', run: function (a) {
        dfDraw(a, 0, [[0, 0]], [0, 0], [[0, 0]]);
        setNote(a, 'tcodinginte-df-n', 'purple', '数えるのはここだけ、走査が誰も訪れていない陸に出会ったときです。');
      }, wait: 3400 },
      { line: [15, 21], say: '(0,0) を取り出し、陸の隣 (1,0)、続いて (0,1) を積みます。次に取り出すのは<b>最も新しい</b>もの。だから探索は横に広がる前に深く潜ります。', run: function (a) {
        dfDraw(a, 0, [[0, 0], [1, 0], [0, 1]], [0, 1], DF_RES.first);
        setNote(a, 'tcodinginte-df-n', 'purple', 'スタック（後入れ先出し）なら深さ優先の順番になります。キューなら BFS になります。');
      }, wait: 3600 },
      { line: [15, 16], say: 'スタックが空に：島 A は 3 マスで、すべて訪問済みです。走査は続き、これらは飛ばされます。', run: function (a) {
        dfDraw(a, 1, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'green', '島 A は完了。そのマスはすべて <b>seen</b> に入っています。');
      }, wait: 3200 },
      { line: [11, 12], say: '0 行目をさらに進むと、(0,4) が新しい陸：島 <b>B</b>。塗りつぶすと (1,4) と (1,3) にも届きます。', run: function (a) {
        dfDraw(a, 2, null, [0, 4], []);
        setNote(a, 'tcodinginte-df-n', 'green', '島 B：3 マス。');
      }, wait: 3200 },
      { line: [11, 12], say: '(0,6) から島 <b>C</b> が始まり、右端を (2,6) まで下ります。', run: function (a) {
        dfDraw(a, 3, null, [0, 6], []);
        setNote(a, 'tcodinginte-df-n', 'green', '走査の後半で出会う B と C のマスは、訪問済みなので飛ばします。');
      }, wait: 3200 },
      { line: [9, 12], say: '2 行目の (2,2) で島 <b>D</b>、3 行目の (3,0) で島 <b>E</b> が始まります。D は塗りつぶし済みなので (3,2) と (3,3) は飛ばします。', run: function (a) {
        dfDraw(a, 5, null, [3, 0], []);
        setNote(a, 'tcodinginte-df-n', 'green', 'D：3 マス。E：2 マス。');
      }, wait: 3600 },
      { line: [12, 22], say: '最後に (3,5) から島 <b>F</b>。新しいものはもうありません：答えは <b>6</b> です。', run: function (a) {
        dfDraw(a, 6, null, [3, 5], []);
        setNote(a, 'tcodinginte-df-n', 'green', '陸 17 マスから島が 6 つ。');
        a.flash('tcodinginte-df-cnt');
      }, wait: 3200 },
      { line: [8, 17], say: '各マスを 1 回訪れて 4 つの隣を調べます：<b>O(R × C)</b>。明示的なスタックを使えば、大きな地図でも Python の再帰上限（既定で 1,000）を避けられます。', run: function (a) {
        dfDraw(a, 6, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'amber', '再帰の DFS は短く書けますが、1,000 × 1,000 の島ではコールスタックがあふれます。');
      }, wait: 3800 },
      { line: [16], say: '領域を数えるだけなら DFS も BFS も使えます。<b>最短</b>距離が必要なら BFS、塗りつぶし・閉路・トポロジカル順序なら DFS を選びます。', run: function (a) {
        dfDraw(a, 6, null, null, [], 'tcodinginte-df-moral');
        setNote(a, 'tcodinginte-df-n', 'green', '別の出題形：都道府県のグループ、友人の輪、つながったサーバー、ペイントツールの塗りつぶし。');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Heap: top k ======================= */
  var HP = [42, 17, 88, 63, 25, 91, 70, 55], HP_K = 3;
  /* heap list after each score, as Python's heapq leaves it (checked below to be a valid min-heap) */
  var HP_STATE = [[42], [17, 42], [17, 42, 88], [42, 63, 88], [42, 63, 88], [63, 91, 88], [70, 91, 88], [70, 91, 88]];
  (function () {
    HP_STATE.forEach(function (h, i) {
      var top = HP.slice(0, i + 1).sort(function (x, y) { return y - x; }).slice(0, HP_K).sort(function (x, y) { return x - y; });
      var ok = h.slice().sort(function (x, y) { return x - y; }).join() === top.join() && h.every(function (v, j) { return j === 0 || h[Math.floor((j - 1) / 2)] <= v; });
      if (!ok) throw new Error('ci-heap-topk: data drifted');
    });
  })();
  var HP_X = [200, 116, 284], HP_Y = [74, 178, 178];
  var hpStream = HP.map(function (v, i) { return 'tcodinginte-hp-s' + i; });
  var hpPaint = painter(['tcodinginte-hp-hd', 'tcodinginte-hp-n0', 'tcodinginte-hp-n1', 'tcodinginte-hp-n2', 'tcodinginte-hp-e1', 'tcodinginte-hp-e2',
    'tcodinginte-hp-arr', 'tcodinginte-hp-str', 'tcodinginte-hp-n', 'tcodinginte-hp-st', 'tcodinginte-hp-moral']);
  /* upto = index of the last score handled (-1 none); verdict: 'in' | 'out' | '' for the last one */
  var hpDraw = function (a, upto, verdict, extra) {
    var h = upto >= 0 ? HP_STATE[upto] : [];
    var show = 'tcodinginte-hp-hd tcodinginte-hp-str tcodinginte-hp-n tcodinginte-hp-arr';
    h.forEach(function (v, j) { show += ' tcodinginte-hp-n' + j; if (j) show += ' tcodinginte-hp-e' + j; });
    hpPaint(a, show + (extra ? ' ' + extra : ''));
    h.forEach(function (v, j) { a.text('tcodinginte-hp-n' + j, String(v)); tone(a, 'tcodinginte-hp-n' + j, j === 0 ? 'amber' : 'blue'); });
    [0, 1, 2].forEach(function (j) {
      a.text('tcodinginte-hp-a' + j, j < h.length ? String(h[j]) : '');
      tone(a, 'tcodinginte-hp-a' + j, j < h.length ? (j === 0 ? 'amber' : 'blue') : 'gray');
    });
    HP.forEach(function (v, i) {
      var id = hpStream[i];
      a.rm(id, 'dim tcodinginte-hot');
      var kept = HP_STATE[HP_STATE.length - 1];
      if (i > upto) tone(a, id, 'gray');
      else if (i === upto) { tone(a, id, verdict === 'out' ? 'red' : 'green'); a.add(id, 'tcodinginte-hot'); }
      else { tone(a, id, h.indexOf(v) >= 0 ? 'blue' : 'gray'); if (h.indexOf(v) < 0) a.add(id, 'dim'); }
      if (extra && extra.indexOf('tcodinginte-hp-st') >= 0) { tone(a, id, kept.indexOf(v) >= 0 ? 'green' : 'gray'); a.rm(id, 'tcodinginte-hot'); if (kept.indexOf(v) < 0) a.add(id, 'dim'); }
    });
  };

  S.push({
    level: 'mid', id: 'ci-heap-topk', title: 'ヒープ：上位 K 件を保つ', pillar: 'ヒープ', file: 'top_k.py',
    tag: 'ストリームから<b>大きい順に k 件</b>を保つには、サイズ k の<b>最小ヒープ</b>に入れます。その根が、新しい要素が超えるべきラインです。',
    code: [
      'import heapq',
      '# Heap: keep the top 3 scores from a stream',
      'def top_k(stream, k):',
      '    heap = []                  # min-heap: heap[0] is the bar to beat',
      '    for score in stream:',
      '        if len(heap) < k:',
      '            heapq.heappush(heap, score)',
      '        elif score > heap[0]:',
      '            heapq.heapreplace(heap, score)   # pop root, push new',
      '    return sorted(heap, reverse=True)',
      '',
      'scores = [42, 17, 88, 63, 25, 91, 70, 55]',
      'print(top_k(scores, 3))   # [91, 88, 70]',
      '# same answer: heapq.nlargest(3, scores)'
    ].join('\n'),
    html: svg(wire('tcodinginte-hp-e1', 'M 232 106 L 148 210', { marker: 'none', cls: 'drawn' }) + wire('tcodinginte-hp-e2', 'M 232 106 L 316 210', { marker: 'none', cls: 'drawn' })) +
      I('tcodinginte-hp-hd', 40, 22, 'クイズの点数が 1 つずつ届く · 上位 <b>3</b> 件を保つ', { cls: 'tcodinginte-title hidden' }) +
      [0, 1, 2].map(function (j) { return I('tcodinginte-hp-n' + j, HP_X[j], HP_Y[j], '', { w: 64, h: 64, cls: 'tcodinginte-node hidden' }); }).join('') +
      I('tcodinginte-hp-arr', 96, 276, '<span class="tcodinginte-hp-l">ヒープのリスト</span>' + [0, 1, 2].map(function (j) {
        return '<span class="tcodinginte-cell" id="tcodinginte-hp-a' + j + '"><i>' + j + '</i></span>';
      }).join(''), { cls: 'tcodinginte-arr hidden' }) +
      I('tcodinginte-hp-str', 420, 60, '<div class="hd">ストリーム</div><div class="tcodinginte-arr tcodinginte-hp-sw">' + HP.map(function (v, i) {
        return '<span class="tcodinginte-cell tcodinginte-hp-sc" id="' + hpStream[i] + '">' + v + '</span>';
      }).join('') + '</div>', { w: 360, cls: 'tcodinginte-panel gray hidden' }) +
      note('tcodinginte-hp-n', 420, 172, 360) +
      I('tcodinginte-hp-st', 420, 300, stat('計算量', 'tcodinginte-hp-w', 'O(n log k)', 'green') + stat('メモリ', 'tcodinginte-hp-m', 'O(k)', 'blue'),
        { w: 360, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-hp-moral', '大きい順に上位 k 件？ サイズ k の最小ヒープ'),
    steps: [
      { line: [11], say: '架空の学習アプリで、クイズの点数が 1 つずつ届きます。新しい点数のたびに全部を並べ直さずに、いつでも<b>上位 3 件</b>を知りたいのです。', run: function (a) {
        hpDraw(a, -1, '');
        setNote(a, 'tcodinginte-hp-n', 'gray', '手がかり：「上位 k 件」「大きい順に k 個」「近い順に k 個」。これは<b>ヒープ</b>のサインです。');
      }, wait: 3800 },
      { line: [3], say: '<b>最小ヒープ</b>は最小の要素を根（添字 0）に置きます。上位 3 件のリストなら、根は 3 つの中で最も弱いもの：<b>超えるべきライン</b>です。', run: function (a) {
        hpDraw(a, -1, '');
        setNote(a, 'tcodinginte-hp-n', 'amber', 'ヒープの規則：どの親も子以下。リストは木を段ごとに格納し、i の子は 2i + 1 と 2i + 2 にあります。');
      }, wait: 4000 },
      { line: [5, 6], say: '最初の 3 つの点数はそのまま入ります：42、17、88。ヒープが並び替わり、最小の <b>17</b> が根に来ます。', run: function (a) {
        hpDraw(a, 2, 'in');
        setNote(a, 'tcodinginte-hp-n', 'blue', '1 回の push は O(log k)：新しい要素は 1 ステップで最大 1 段ずつ上に浮かびます。');
      }, wait: 3600 },
      { line: [7, 8], say: '63 はライン（17）を超えます。<b>heapreplace</b> が 17 を取り除いて 63 を加え、根は <b>42</b> になります。', run: function (a) {
        hpDraw(a, 3, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '63 &gt; 17：根を置き換えてから下へふるい落とす。');
        a.flash('tcodinginte-hp-n0');
      }, wait: 3400 },
      { line: [7], say: '25 は 42 を超えないので、上位 3 件には決して入れません。1 回の比較で却下：<b>O(1)</b>。', run: function (a) {
        hpDraw(a, 4, 'out');
        setNote(a, 'tcodinginte-hp-n', 'red', '25 &lt; 42：無視する。');
      }, wait: 3200 },
      { line: [7, 8], say: '91 は 42 を超える：根を置き換えます。ふるい落とした後、<b>63</b> が新しいラインです。', run: function (a) {
        hpDraw(a, 5, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '91 &gt; 42：根を置き換える。');
        a.flash('tcodinginte-hp-n0');
      }, wait: 3200 },
      { line: [7, 8], say: '70 は 63 を超える：置き換え。ラインは <b>70</b> に上がります。ヒープは常に 3 件だけです。', run: function (a) {
        hpDraw(a, 6, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '70 &gt; 63：根を置き換える。');
      }, wait: 3200 },
      { line: [9, 12], say: '55 は 70 未満：却下。ストリーム終了。残った 3 件を並べれば答え：<b>[91, 88, 70]</b>。', run: function (a) {
        hpDraw(a, 7, 'out');
        setNote(a, 'tcodinginte-hp-n', 'red', '55 &lt; 70：無視する。最終ヒープ：70, 91, 88。');
      }, wait: 3400 },
      { line: [4, 8], say: '1 つの点数にかかるのは最大 O(log k) なので、合計は時間 <b>O(n log k)</b>、メモリ <b>O(k)</b>。全部ソートすると O(n log n) で、n 件すべてをメモリに置く必要があります。', run: function (a) {
        hpDraw(a, 7, 'out', 'tcodinginte-hp-st');
        setNote(a, 'tcodinginte-hp-n', 'blue', '点数が 1,000 万件で k = 10 でも、ヒープが持つのは最大 10 件です。');
      }, wait: 4000 },
      { line: [0, 13], say: 'Python の <b>heapq</b> は最小ヒープだけです。最大ヒープにするには符号を反転して入れます。<b>heapq.nlargest(k, items)</b> はこのパターンを丸ごとやってくれます。', run: function (a) {
        hpDraw(a, 7, 'out', 'tcodinginte-hp-st tcodinginte-hp-moral');
        setNote(a, 'tcodinginte-hp-n', 'green', '<b>小さい順</b>に k 件が欲しい？ 逆にします：サイズ k の最大ヒープ（値の符号を反転）。');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-bfs-grid': {
      facts: [['BFS', '幅優先探索：スタートからの距離の順にノードを訪れる'],
        ['キュー', '先入れ先出し。Python では collections.deque と popleft() を使う'],
        ['保証', 'どの辺もコストが同じなら、辺の数で最短の経路'],
        ['コスト', 'O(V + E)。R × C のグリッドでは O(R × C)']],
      pitfalls: ['入れるときではなく取り出すときに訪問済みにして、マスが何度もキューに入る。',
        'リスト全体をずらす list.pop(0) を使う：1 回につき O(n)。',
        '辺の重みが異なるのに BFS を使う：代わりにダイクストラ法を使います。'],
      uses: ['ネットワーク図でのサーバー間の最少ホップ数。',
        '2 つの駅の間の最少乗り換え回数。',
        '拡散の過程：全ノードに届くまで何分かかるか（多始点 BFS）。'],
      interview: [{ q: 'なぜ BFS は重みなしグラフで最短経路を見つけられるのですか？', a: '距離の順にノードを処理するからです：距離 d のノードはすべて、距離 d + 1 のどのノードより先にキューから出ます。だからゴールに最初に到達したとき、それより短い経路はありえません。' },
        { q: '多始点 BFS では何が変わりますか？', a: '開始前にすべての始点を距離 0 でキューに入れます。それ以外は同じで、各マスには最も近い始点までの距離が入ります。' }]
    },
    'ci-dfs-islands': {
      facts: [['DFS', '深さ優先探索：1 つの道を行けるところまで進み、それから戻る'],
        ['スタック', '後入れ先出し。再帰ならコールスタックが代わりに使われる'],
        ['再帰の上限', 'CPython は既定でおよそ 1,000 段の入れ子呼び出しで止まる（sys.getrecursionlimit()）'],
        ['コスト', 'O(V + E)。各ノードを 1 回訪れる']],
      pitfalls: ['走査が未訪問の陸に出会ったときだけでなく、陸のマスごとに島を数えてしまう。',
        'grid[ny][nx] を読む前の範囲チェックを忘れる。',
        '大きな入力での深い再帰：明示的なスタックに切り替えます。'],
      uses: ['塗りつぶし（ペイントのバケツツール）。',
        'つながったアカウントやサーバーのグループを見つける。',
        'タスク依存関係の閉路検出とトポロジカルソート。'],
      interview: [{ q: '島を数えるのは DFS と BFS のどちら？', a: 'どちらでも O(R × C) で解けます。再帰上限のない簡単なコードとして反復版 DFS を選びます。距離も必要な場合にだけ BFS が意味を持ちます。' },
        { q: '追加の seen 集合なしでできますか？', a: '入力を書き換えてよいなら可能です：訪れた陸を "0" で上書き（沈める）します。呼び出し元のデータを変更することを伝え、許されるか確認しましょう。' }]
    },
    'ci-heap-topk': {
      facts: [['二分ヒープ', 'リストに格納した木。どの親も子以下（最小ヒープ）'],
        ['heapq', 'Python モジュール：heappush、heappop、heapreplace、heappushpop、nlargest、nsmallest'],
        ['コスト', '先頭の参照 O(1)、push と pop は O(log n)、リストのヒープ化は O(n)'],
        ['上位 k 件', 'サイズ k の最小ヒープ：時間 O(n log k)、メモリ O(k)']],
      pitfalls: ['「上位 k 件」に n 件すべての最大ヒープを使う：メモリが多く O(n log n)。',
        'heapq は最小ヒープだけであることを忘れる：最大ヒープには値の符号を反転します。',
        '2 番目の要素が比較できないタプルを入れる：同点を分けるカウンターを加えます。'],
      uses: ['ライブダッシュボードでの売上上位 10 商品。',
        'k 個のソート済みログファイルをタイムスタンプ順にマージする。',
        'タスクスケジューラーやダイクストラ法（常に次に最小のものを取る）。'],
      interview: [{ q: '大きい順に k 件を得るのに、なぜ最大ヒープではなく最小ヒープなのですか？', a: 'サイズ k の最小ヒープは、現在の上位 k 件で最も弱いものを根に置くので、新しい要素は 1 回の比較で却下でき、メモリも O(k) のままです。' },
        { q: 'ストリームの中央値はどう求めますか？', a: 'ヒープを 2 つ使います：下半分の最大ヒープと上半分の最小ヒープを、サイズの差が 1 以内になるように保ちます。中央値は片方または両方の根にあります。' }]
    }
  });
})();
