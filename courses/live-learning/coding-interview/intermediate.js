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
    level: 'mid', id: 'ci-bfs-grid', title: 'BFS: Fewest Moves on a Grid', pillar: 'BFS', file: 'robot_bfs.py',
    tag: 'Breadth-first search explores in <b>rings</b>: everything 1 move away, then 2, then 3. The first time it reaches the goal is the <b>shortest</b> path.',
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
      I('tcodinginte-bf-hd', 40, 22, 'Warehouse floor · <b>S</b> start · <b>G</b> goal · striped = shelf', { cls: 'tcodinginte-title hidden' }) +
      grid('tcodinginte-bf-g', 40, 56, BF) +
      I('tcodinginte-bf-q', 400, 56, '<div class="hd">Queue: the current ring</div><div class="row" id="tcodinginte-bf-qv"></div>', { w: 370, h: 104, cls: 'tcodinginte-panel amber hidden' }) +
      note('tcodinginte-bf-n', 400, 176, 370) +
      I('tcodinginte-bf-st', 400, 300, stat('Cells reached', 'tcodinginte-bf-reach', '0', 'blue') + stat('Moves to G', 'tcodinginte-bf-dist', '?', 'green'),
        { w: 370, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-bf-moral', 'Unweighted shortest path? BFS with a queue'),
    steps: [
      { line: [2, 6], say: 'A warehouse robot must go from <b>S</b> to <b>G</b>, one square at a time, around shelves. Every move costs the same, so the shortest path is the one with the <b>fewest moves</b>.', run: function (a) {
        bfDraw(a, -1, false);
        setNote(a, 'tcodinginte-bf-n', 'gray', 'Clue: "fewest steps" with equal cost per step. That points to <b>BFS</b>.');
      }, wait: 3800 },
      { line: [9, 10], say: 'Start with S in the queue at distance <b>0</b>. The dictionary <b>dist</b> doubles as the visited set.', run: function (a) {
        bfDraw(a, 0, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', 'The queue holds the cells to expand next, oldest first.');
      }, wait: 3200 },
      { line: [12, 15, 19, 21], say: 'Pop S and push its open neighbours at distance <b>1</b>. Each one is marked the moment it is pushed.', run: function (a) {
        bfDraw(a, 1, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', 'Ring 1: every cell one move from S.');
      }, wait: 3200 },
      { line: [11, 12], say: 'Because the queue is first-in, first-out, all of ring 1 is expanded before ring 2. Here are rings 2 and 3.', run: function (a) {
        bfDraw(a, 3, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', 'The search spreads evenly in all directions, like a ripple.');
      }, wait: 3400 },
      { line: [15, 21], say: 'Rings 4 to 6. Two fronts grow: one along the left wall, one through the middle of the floor.', run: function (a) {
        bfDraw(a, 6, false);
        setNote(a, 'tcodinginte-bf-n', 'amber', 'Shelves simply never enter the queue.');
      }, wait: 3200 },
      { line: [13, 14], say: 'Rings 7 to 9: G is reached at distance <b>9</b>. Since every closer cell came out of the queue first, no shorter path exists.', run: function (a) {
        bfDraw(a, 9, false);
        setNote(a, 'tcodinginte-bf-n', 'green', 'Goal popped at distance 9: stop here.');
        a.flash('tcodinginte-bf-g-4-5');
      }, wait: 3600 },
      { line: [20], say: 'To get the route, not just its length, follow <b>prev</b> back from G to S: 9 moves down the left side and along the bottom.', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'green', 'prev stores where each cell was first reached from.');
      }, wait: 3600 },
      { line: [11, 15], say: 'Each open cell enters the queue at most once and checks 4 neighbours: <b>O(R × C)</b> time and memory for the grid.', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'blue', 'All 22 open cells were reached once. A 1,000 × 1,000 floor is still only a few million steps.');
      }, wait: 3600 },
      { line: [10, 12, 19], say: 'Two classic bugs: marking cells when they are <b>popped</b> (the same cell gets queued many times), and using <b>list.pop(0)</b>, which is O(n). Use a deque.', run: function (a) {
        bfDraw(a, 9, true);
        setNote(a, 'tcodinginte-bf-n', 'red', 'Mark on push, pop with popleft(). If moves have different costs, BFS is no longer enough: use Dijkstra.');
      }, wait: 4000 },
      { line: [0, 12], say: 'The same code finds the fewest train transfers, the shortest word ladder, or the degrees of separation in a social graph.', run: function (a) {
        bfDraw(a, 9, true, 'tcodinginte-bf-moral');
        setNote(a, 'tcodinginte-bf-n', 'green', 'Nodes + equal-cost edges + "fewest" = BFS.');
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
    level: 'mid', id: 'ci-dfs-islands', title: 'DFS: Counting Connected Regions', pillar: 'DFS', file: 'islands.py',
    tag: 'Scan the grid; each time you meet unvisited land, count one island and <b>flood</b> all of it with depth-first search so it is never counted again.',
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
      I('tcodinginte-df-hd', 30, 22, 'Map · <b>1</b> land · <b>0</b> water · joined up/down/left/right', { cls: 'tcodinginte-title hidden' }) +
      grid('tcodinginte-df-g', 30, 56, DF) +
      I('tcodinginte-df-sk', 420, 56, '<div class="hd">Stack (top on the right)</div><div class="row" id="tcodinginte-df-skv"></div>', { w: 350, h: 96, cls: 'tcodinginte-panel hidden' }) +
      note('tcodinginte-df-n', 420, 168, 350) +
      I('tcodinginte-df-st', 420, 300, stat('Islands counted', 'tcodinginte-df-cnt', '0', 'green'), { w: 350, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-df-moral', 'Meet new land, count it, flood it: O(R × C)'),
    steps: [
      { line: [1, 5], say: 'A map of land (<b>1</b>) and water (<b>0</b>). Land squares that touch up, down, left or right form one island. How many islands are there?', run: function (a) {
        dfDraw(a, -1, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'gray', 'Clue: "connected groups". That points to DFS or BFS on a grid.');
      }, wait: 3600 },
      { line: [9, 13], say: 'Scan row by row. The very first square is unvisited land: count island <b>A</b> and push it on a stack.', run: function (a) {
        dfDraw(a, 0, [[0, 0]], [0, 0], [[0, 0]]);
        setNote(a, 'tcodinginte-df-n', 'purple', 'Counting happens only here, when the scan meets land nobody has visited.');
      }, wait: 3400 },
      { line: [15, 21], say: 'Pop (0,0) and push its land neighbours: (1,0) and then (0,1). The <b>newest</b> one is popped next, so the search dives deep before it goes wide.', run: function (a) {
        dfDraw(a, 0, [[0, 0], [1, 0], [0, 1]], [0, 1], DF_RES.first);
        setNote(a, 'tcodinginte-df-n', 'purple', 'A stack (last in, first out) gives depth-first order. A queue would give BFS.');
      }, wait: 3600 },
      { line: [15, 16], say: 'The stack empties: island A has 3 squares, all marked as seen. The scan carries on and will skip them.', run: function (a) {
        dfDraw(a, 1, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'green', 'Island A is done. Every square of it is in <b>seen</b>.');
      }, wait: 3200 },
      { line: [11, 12], say: 'Further along row 0, (0,4) is new land: island <b>B</b>. Flooding it also reaches (1,4) and (1,3).', run: function (a) {
        dfDraw(a, 2, null, [0, 4], []);
        setNote(a, 'tcodinginte-df-n', 'green', 'Island B: 3 squares.');
      }, wait: 3200 },
      { line: [11, 12], say: '(0,6) starts island <b>C</b>, which runs down the right edge to (2,6).', run: function (a) {
        dfDraw(a, 3, null, [0, 6], []);
        setNote(a, 'tcodinginte-df-n', 'green', 'Squares of B and C met later in the scan are skipped: they are already seen.');
      }, wait: 3200 },
      { line: [9, 12], say: 'Row 2 starts island <b>D</b> at (2,2). Row 3 starts island <b>E</b> at (3,0); D was flooded already, so (3,2) and (3,3) are skipped.', run: function (a) {
        dfDraw(a, 5, null, [3, 0], []);
        setNote(a, 'tcodinginte-df-n', 'green', 'D: 3 squares. E: 2 squares.');
      }, wait: 3600 },
      { line: [12, 22], say: 'Finally (3,5) starts island <b>F</b>. Nothing new remains: the answer is <b>6</b>.', run: function (a) {
        dfDraw(a, 6, null, [3, 5], []);
        setNote(a, 'tcodinginte-df-n', 'green', '6 islands from 17 land squares.');
        a.flash('tcodinginte-df-cnt');
      }, wait: 3200 },
      { line: [8, 17], say: 'Each square is visited once and checks 4 neighbours: <b>O(R × C)</b>. The explicit stack avoids Python’s recursion limit (1,000 by default) on big maps.', run: function (a) {
        dfDraw(a, 6, null, null, []);
        setNote(a, 'tcodinginte-df-n', 'amber', 'A recursive DFS is shorter to write, but a 1,000 × 1,000 island would overflow the call stack.');
      }, wait: 3800 },
      { line: [16], say: 'For counting regions, DFS and BFS both work. Choose BFS when you need the <b>shortest</b> distance; choose DFS for flooding, cycles and topological order.', run: function (a) {
        dfDraw(a, 6, null, null, [], 'tcodinginte-df-moral');
        setNote(a, 'tcodinginte-df-n', 'green', 'Also asked as: provinces, friend circles, connected servers, flood fill in a paint tool.');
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
    level: 'mid', id: 'ci-heap-topk', title: 'Heaps: Keep the Top K', pillar: 'Heap', file: 'top_k.py',
    tag: 'To keep the <b>k largest</b> items from a stream, hold them in a <b>min-heap</b> of size k. Its root is the bar a new item must beat.',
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
      I('tcodinginte-hp-hd', 40, 22, 'Quiz scores arriving one by one · keep the top <b>3</b>', { cls: 'tcodinginte-title hidden' }) +
      [0, 1, 2].map(function (j) { return I('tcodinginte-hp-n' + j, HP_X[j], HP_Y[j], '', { w: 64, h: 64, cls: 'tcodinginte-node hidden' }); }).join('') +
      I('tcodinginte-hp-arr', 96, 276, '<span class="tcodinginte-hp-l">Heap list</span>' + [0, 1, 2].map(function (j) {
        return '<span class="tcodinginte-cell" id="tcodinginte-hp-a' + j + '"><i>' + j + '</i></span>';
      }).join(''), { cls: 'tcodinginte-arr hidden' }) +
      I('tcodinginte-hp-str', 420, 60, '<div class="hd">Stream</div><div class="tcodinginte-arr tcodinginte-hp-sw">' + HP.map(function (v, i) {
        return '<span class="tcodinginte-cell tcodinginte-hp-sc" id="' + hpStream[i] + '">' + v + '</span>';
      }).join('') + '</div>', { w: 360, cls: 'tcodinginte-panel gray hidden' }) +
      note('tcodinginte-hp-n', 420, 172, 360) +
      I('tcodinginte-hp-st', 420, 300, stat('Work', 'tcodinginte-hp-w', 'O(n log k)', 'green') + stat('Memory', 'tcodinginte-hp-m', 'O(k)', 'blue'),
        { w: 360, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-hp-moral', 'Top k largest? A min-heap of size k'),
    steps: [
      { line: [11], say: 'Quiz scores arrive one at a time on a fictional learning app. We want the <b>top 3</b> at any moment, without sorting everything again after each new score.', run: function (a) {
        hpDraw(a, -1, '');
        setNote(a, 'tcodinginte-hp-n', 'gray', 'Clue: "top k", "k largest", "k closest". That points to a <b>heap</b>.');
      }, wait: 3800 },
      { line: [3], say: 'A <b>min-heap</b> keeps its smallest item at the root, index 0. For a top-3 list, that root is the weakest of the three: the <b>bar to beat</b>.', run: function (a) {
        hpDraw(a, -1, '');
        setNote(a, 'tcodinginte-hp-n', 'amber', 'Heap rule: every parent ≤ its children. The list stores the tree level by level: children of i sit at 2i + 1 and 2i + 2.');
      }, wait: 4000 },
      { line: [5, 6], say: 'The first three scores go straight in: 42, 17, 88. The heap reorders itself so <b>17</b>, the smallest, sits at the root.', run: function (a) {
        hpDraw(a, 2, 'in');
        setNote(a, 'tcodinginte-hp-n', 'blue', 'Each push costs O(log k): the new item bubbles up at most one level per step.');
      }, wait: 3600 },
      { line: [7, 8], say: '63 beats the bar (17). <b>heapreplace</b> removes 17 and adds 63; the root becomes <b>42</b>.', run: function (a) {
        hpDraw(a, 3, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '63 &gt; 17: replace the root, then sift down.');
        a.flash('tcodinginte-hp-n0');
      }, wait: 3400 },
      { line: [7], say: '25 does not beat 42, so it can never be in the top 3. Rejected with one comparison: <b>O(1)</b>.', run: function (a) {
        hpDraw(a, 4, 'out');
        setNote(a, 'tcodinginte-hp-n', 'red', '25 &lt; 42: ignore it.');
      }, wait: 3200 },
      { line: [7, 8], say: '91 beats 42: replace the root. After sifting, <b>63</b> is the new bar.', run: function (a) {
        hpDraw(a, 5, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '91 &gt; 42: replace the root.');
        a.flash('tcodinginte-hp-n0');
      }, wait: 3200 },
      { line: [7, 8], say: '70 beats 63: replace. The bar rises to <b>70</b>. The heap only ever holds 3 items.', run: function (a) {
        hpDraw(a, 6, 'in');
        setNote(a, 'tcodinginte-hp-n', 'green', '70 &gt; 63: replace the root.');
      }, wait: 3200 },
      { line: [9, 12], say: '55 is below 70: rejected. The stream ends; sort the 3 survivors for the answer: <b>[91, 88, 70]</b>.', run: function (a) {
        hpDraw(a, 7, 'out');
        setNote(a, 'tcodinginte-hp-n', 'red', '55 &lt; 70: ignore it. Final heap: 70, 91, 88.');
      }, wait: 3400 },
      { line: [4, 8], say: 'Each score costs at most O(log k), so the total is <b>O(n log k)</b> time and <b>O(k)</b> memory. Sorting everything is O(n log n) and needs all n items in memory.', run: function (a) {
        hpDraw(a, 7, 'out', 'tcodinginte-hp-st');
        setNote(a, 'tcodinginte-hp-n', 'blue', 'For 10 million scores and k = 10, the heap never holds more than 10.');
      }, wait: 4000 },
      { line: [0, 13], say: 'Python’s <b>heapq</b> is a min-heap only. For a max-heap, push negated values. <b>heapq.nlargest(k, items)</b> does this whole pattern for you.', run: function (a) {
        hpDraw(a, 7, 'out', 'tcodinginte-hp-st tcodinginte-hp-moral');
        setNote(a, 'tcodinginte-hp-n', 'green', 'Want the k <b>smallest</b>? Flip it: a max-heap of size k (negate the values).');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-bfs-grid': {
      facts: [['BFS', 'Breadth-first search: visit nodes in order of distance from the start'],
        ['Queue', 'First in, first out; in Python use collections.deque with popleft()'],
        ['Guarantee', 'Shortest path in number of edges when every edge costs the same'],
        ['Cost', 'O(V + E); on an R × C grid, O(R × C)']],
      pitfalls: ['Marking visited on pop instead of on push, so cells are queued many times.',
        'Using list.pop(0), which shifts the whole list: O(n) per pop.',
        'Using BFS when edges have different weights: use Dijkstra instead.'],
      uses: ['Fewest hops between servers in a network map.',
        'Fewest train transfers between two stations.',
        'Spreading processes: how many minutes until every node is reached (multi-source BFS).'],
      interview: [{ q: 'Why does BFS find the shortest path in an unweighted graph?', a: 'It processes nodes in order of distance: all nodes at distance d come out of the queue before any at d + 1. So the first time the goal is reached, no shorter path can exist.' },
        { q: 'What changes for multi-source BFS?', a: 'Put all sources in the queue at distance 0 before starting. Everything else stays the same, and each cell gets its distance to the nearest source.' }]
    },
    'ci-dfs-islands': {
      facts: [['DFS', 'Depth-first search: follow one path as far as possible, then back up'],
        ['Stack', 'Last in, first out; recursion uses the call stack for you'],
        ['Recursion limit', 'CPython stops at about 1,000 nested calls by default (sys.getrecursionlimit())'],
        ['Cost', 'O(V + E); each node is visited once']],
      pitfalls: ['Counting an island at every land square instead of only when the scan meets unvisited land.',
        'Forgetting bounds checks before reading grid[ny][nx].',
        'Deep recursion on large inputs: switch to an explicit stack.'],
      uses: ['Flood fill (the paint-bucket tool).',
        'Finding groups of connected accounts or servers.',
        'Cycle detection and topological sort of task dependencies.'],
      interview: [{ q: 'DFS or BFS for counting islands?', a: 'Either works, both are O(R × C). I would pick an iterative DFS for simple code with no recursion limit; BFS only matters if I also needed distances.' },
        { q: 'Can you do it without an extra seen set?', a: 'Yes, if you may modify the input: overwrite visited land with "0" (sink it). Say that this mutates the caller’s data, and ask if that is allowed.' }]
    },
    'ci-heap-topk': {
      facts: [['Binary heap', 'A tree stored in a list; every parent ≤ its children (min-heap)'],
        ['heapq', 'Python module: heappush, heappop, heapreplace, heappushpop, nlargest, nsmallest'],
        ['Costs', 'Peek O(1); push and pop O(log n); heapify a list O(n)'],
        ['Top k', 'Min-heap of size k: O(n log k) time, O(k) memory']],
      pitfalls: ['Using a max-heap of all n items for "top k": more memory and O(n log n).',
        'Forgetting heapq is min-only: negate values for a max-heap.',
        'Pushing tuples whose second item is not comparable: add a counter as a tie-breaker.'],
      uses: ['Top 10 products by sales in a live dashboard.',
        'Merging k sorted log files by timestamp.',
        'Task schedulers and Dijkstra’s algorithm (always take the smallest next).'],
      interview: [{ q: 'Why a min-heap for the k largest, not a max-heap?', a: 'The min-heap of size k keeps the weakest of the current top k at the root, so each new item needs one comparison to be rejected, and memory stays O(k).' },
        { q: 'How would you find the median of a stream?', a: 'Two heaps: a max-heap for the lower half and a min-heap for the upper half, kept within one item in size. The median is at one or both roots.' }]
    }
  });
})();
