/* Coding Interview Patterns track: Real world lessons (level 'pro').
 * Spotting the pattern from a prompt, running a 45-minute interview, a sliding-window rate limiter in production.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through a per-lesson draw(), so jumping lands on the
 * same picture as playback. Every class and id starts with tcodinginte- (CSS: core.css + realworld.css).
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

  var S = [];

  /* ======================= 1. Which pattern? ======================= */
  var SP_P = [
    'Hotel prices are <b>sorted</b>. Find two that fit the budget exactly.',
    'Longest <b>streak</b> of days with fewer than 3 support tickets.',
    '<b>Fewest</b> transfers between two stations on a rail map.',
    '<b>Top</b> 10 most played songs from a live play log.',
    '<b>Number of ways</b> to pay 500 yen with 10, 50 and 100 yen coins.',
    '<b>Smallest</b> number of servers that clears the queue by 6:00.'
  ];
  var SP_B = ['Dynamic programming', 'Two pointers', 'Heap', 'Sliding window', 'Binary search on the answer', 'BFS'];
  var SP_MATCH = [1, 3, 5, 2, 0, 4];           /* prompt i → bin SP_MATCH[i] */
  var SP_TONE = ['blue', 'green', 'purple', 'amber', 'red', 'blue'];
  if (SP_MATCH.slice().sort().join() !== '0,1,2,3,4,5' || SP_P.length !== SP_B.length) throw new Error('ci-spot-pattern: data drifted');
  var spY = function (i) { return 44 + i * 47; };
  var spCards = range(6).map(function (i) { return 'tcodinginte-sp-p' + i; });
  var spBins = range(6).map(function (i) { return 'tcodinginte-sp-b' + i; });
  var spWires = range(6).map(function (i) { return 'tcodinginte-sp-w' + i; });
  var spPaint = painter(['tcodinginte-sp-hd'].concat(spCards, spBins, spWires, ['tcodinginte-sp-lim', 'tcodinginte-sp-n', 'tcodinginte-sp-moral']));
  /* n = prompts matched so far; mode: 'match' | 'limits' */
  var spDraw = function (a, n, mode, extra) {
    if (mode === 'limits') { spPaint(a, 'tcodinginte-sp-hd tcodinginte-sp-lim tcodinginte-sp-n' + (extra ? ' ' + extra : '')); return; }
    var show = ['tcodinginte-sp-hd', 'tcodinginte-sp-n'].concat(spCards, spBins);
    for (var i = 0; i < n; i++) show.push(spWires[i]);
    spPaint(a, show.join(' ') + (extra ? ' ' + extra : ''));
    range(6).forEach(function (i) {
      var on = i < n, t = SP_TONE[i];
      tone(a, spCards[i], on ? t : 'gray');
      a.rm(spCards[i], 'tcodinginte-hot'); a.rm(spBins[SP_MATCH[i]], 'tcodinginte-hot');
      tone(a, spBins[SP_MATCH[i]], on ? t : 'gray');
      if (on) tone(a, spWires[i], t);
    });
    if (n > 0) { a.add(spCards[n - 1], 'tcodinginte-hot'); a.add(spBins[SP_MATCH[n - 1]], 'tcodinginte-hot'); }
  };

  S.push({
    level: 'pro', id: 'ci-spot-pattern', title: 'Reading the Prompt: Which Pattern?', pillar: 'Pattern spotting', file: 'suggest.py',
    tag: 'Interview prompts rarely name the pattern. Learn the <b>clue words</b> and read the <b>input limits</b>: together they tell you what to try first.',
    code: [
      '# Clue words -> first pattern to try (a starting point, not a rule)',
      'CLUES = [',
      '    ("sorted", "two pointers / binary search"),',
      '    ("contiguous", "sliding window"),',
      '    ("streak", "sliding window"),',
      '    ("fewest", "BFS"),',
      '    ("top", "heap"),',
      '    ("number of ways", "dynamic programming"),',
      '    ("smallest", "binary search on the answer"),',
      ']',
      'def suggest(prompt):',
      '    p = prompt.lower()',
      '    hits = [pat for clue, pat in CLUES if clue in p]',
      '    return hits or ["brute force first, then look for repeated work"]',
      '',
      'print(suggest("Hotel prices are sorted: two that fit the budget"))',
      '# [\'two pointers / binary search\']',
      '# limits: n <= 20 -> 2^n ok | n <= 3,000 -> n^2 ok | n <= 10^6 -> n log n'
    ].join('\n'),
    html: svg(range(6).map(function (i) {
      var y1 = spY(i) + 20, y2 = spY(SP_MATCH[i]) + 20;
      return wire(spWires[i], 'M 392 ' + y1 + ' C 430 ' + y1 + ', 440 ' + y2 + ', 478 ' + y2, { cls: 'drawn tcodinginte-sp-wire' });
    }).join('')) +
      I('tcodinginte-sp-hd', 30, 14, 'Six prompts from fictional interviews · match each to a pattern', { cls: 'tcodinginte-title hidden' }) +
      SP_P.map(function (p, i) { return I(spCards[i], 30, spY(i), '<span>' + p + '</span>', { w: 360, h: 40, cls: 'tcodinginte-prompt hidden' }); }).join('') +
      SP_B.map(function (b, i) { return I(spBins[i], 480, spY(i), '<span>' + b + '</span>', { w: 290, h: 40, cls: 'tcodinginte-bin hidden' }); }).join('') +
      I('tcodinginte-sp-lim', 30, 50, '<div class="hd">Read the limits: about how much work fits in time</div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 20</span><i>2ⁿ: try every subset</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 3,000</span><i>n²: nested loops are fine</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 1,000,000</span><i>n log n or n: sort, hash map, window</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 10¹⁸</span><i>log n: binary search or a formula</i></div>', { w: 740, cls: 'tcodinginte-panel blue hidden' }) +
      note('tcodinginte-sp-n', 30, 334, 740) +
      moral('tcodinginte-sp-moral', 'Clue words + input limits = the pattern to try first'),
    steps: [
      { line: [0], say: 'Six prompts, six patterns. The prompt never says "use a heap"; it describes a situation. Your job is to hear the <b>clue</b>.', run: function (a) {
        spDraw(a, 0, 'match');
        setNote(a, 'tcodinginte-sp-n', 'gray', 'Read each prompt and ask: what is the input shape, and what exactly is asked?');
      }, wait: 3600 },
      { line: [2], say: '<b>Sorted</b> + a pair with a target: two pointers from both ends (or binary search for the partner).', run: function (a) {
        spDraw(a, 1, 'match');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'Sorted input is a gift: it lets you discard half or one end at every step.');
      }, wait: 3200 },
      { line: [3, 4], say: 'A <b>streak</b> of days is a contiguous run: sliding window, grow and shrink.', run: function (a) {
        spDraw(a, 2, 'match');
        setNote(a, 'tcodinginte-sp-n', 'green', 'Contiguous, substring, subarray, "in the last N minutes": think window.');
      }, wait: 3000 },
      { line: [5], say: '<b>Fewest</b> transfers where every hop counts the same: BFS on a graph of stations.', run: function (a) {
        spDraw(a, 3, 'match');
        setNote(a, 'tcodinginte-sp-n', 'purple', 'If the hops had different costs (minutes, yen), it would be Dijkstra instead.');
      }, wait: 3200 },
      { line: [6], say: '<b>Top 10</b> from a stream that never ends: a min-heap of size 10.', run: function (a) {
        spDraw(a, 4, 'match');
        setNote(a, 'tcodinginte-sp-n', 'amber', 'Top k, k largest, k closest, k most frequent: heap.');
      }, wait: 3000 },
      { line: [7], say: '<b>Number of ways</b> to make an amount: dynamic programming over the amounts.', run: function (a) {
        spDraw(a, 5, 'match');
        setNote(a, 'tcodinginte-sp-n', 'red', 'Counting ways, minimum cost, maximum value with overlapping choices: DP.');
      }, wait: 3000 },
      { line: [8], say: '<b>Smallest</b> number of servers that still meets the deadline: binary search on the answer with a yes/no check.', run: function (a) {
        spDraw(a, 6, 'match');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'More servers never makes the deadline harder, so the check is monotonic.');
      }, wait: 3400 },
      { line: [17], say: 'Then read the <b>limits</b>. In Python, plan for roughly 10 million simple steps per second. The size of n tells you which complexity you need.', run: function (a) {
        spDraw(a, 0, 'limits');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'n = 100,000 means O(n²) is 10 billion steps: far too slow. Aim for O(n log n) or better.');
      }, wait: 4200 },
      { line: [13], say: 'No clue fits? Say the <b>brute force</b> out loud, then look for repeated work: a lookup you redo (hash map), a sub-answer you recompute (DP), or an order you could exploit (sort).', run: function (a) {
        spDraw(a, 6, 'match');
        setNote(a, 'tcodinginte-sp-n', 'amber', 'Clue words are a starting point, not a rule. "Sorted" can also mean binary search; check that the idea really fits.');
      }, wait: 4200 },
      { line: [10, 13], say: 'A small set of patterns covers a large share of common interview questions. Practise recognising them, not memorising answers to single problems.', run: function (a) {
        spDraw(a, 6, 'match', 'tcodinginte-sp-moral');
        setNote(a, 'tcodinginte-sp-n', 'green', 'After each practice problem, write one line: "the clue was ..., the pattern was ...".');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The 45-minute interview ======================= */
  var IF_PH = [['Clarify', 5], ['Examples', 5], ['Brute force', 5], ['Optimise', 10], ['Code', 15], ['Test', 5]];
  var IF_PX = 16;                               /* px per minute */
  var IF_TOT = IF_PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var IF_IN = [[60, 90], [0, 30], [90, 100], [20, 50]];
  var IF_OUT = (function () {
    var out = [];
    IF_IN.slice().sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).forEach(function (s) {
      if (out.length && s[0] <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], s[1]);
      else out.push([s[0], s[1]]);
    });
    return out;
  })();
  if (IF_TOT !== 45 || IF_TOT * IF_PX !== 720 || IF_OUT.map(function (s) { return s.join('-'); }).join() !== '0-50,60-100') throw new Error('ci-interview-flow: data drifted');
  var ifX = function (m) { return 100 + m * 5; };   /* minutes after 9:00 → px */
  var ifSeg = range(6).map(function (i) { return 'tcodinginte-if-s' + i; });
  var ifIn = range(4).map(function (i) { return 'tcodinginte-if-i' + i; });
  var ifOut = range(2).map(function (i) { return 'tcodinginte-if-o' + i; });
  var ifPaint = painter(['tcodinginte-if-hd'].concat(ifSeg, ifIn, ifOut, ['tcodinginte-if-ax', 'tcodinginte-if-l1', 'tcodinginte-if-l2', 'tcodinginte-if-q', 'tcodinginte-if-a', 'tcodinginte-if-moral']));
  /* ph = phases done (0..6), out: 0 none, 1 dashed expectation, 2 merged result; sorted = input shown in sorted order */
  var ifDraw = function (a, ph, out, sorted, extra) {
    var show = ['tcodinginte-if-hd', 'tcodinginte-if-ax', 'tcodinginte-if-l1', 'tcodinginte-if-q', 'tcodinginte-if-a'].concat(ifIn);
    for (var i = 0; i < ph; i++) show.push(ifSeg[i]);
    if (out) show = show.concat(ifOut, ['tcodinginte-if-l2']);
    ifPaint(a, show.join(' ') + (extra ? ' ' + extra : ''));
    ifSeg.forEach(function (id, i) { tone(a, id, i === ph - 1 ? 'amber' : 'blue'); });
    var order = IF_IN.map(function (s, i) { return i; });
    if (sorted) order.sort(function (x, y) { return IF_IN[x][0] - IF_IN[y][0]; });
    order.forEach(function (k, row) { a.move(ifIn[k], ifX(IF_IN[k][0]), 132 + row * 22); });
    ifOut.forEach(function (id) { a.rm(id, 'tcodinginte-ghost'); if (out === 1) a.add(id, 'tcodinginte-ghost'); });
  };

  S.push({
    level: 'pro', id: 'ci-interview-flow', title: 'Running a 45-Minute Coding Interview', pillar: 'Interview', file: 'merge_slots.py',
    tag: 'A strong interview has a shape: <b>clarify</b>, <b>examples</b>, <b>brute force</b>, <b>optimise</b>, <b>code</b>, <b>test</b>. Spend the minutes on purpose and think out loud.',
    code: [
      '# Problem: merge overlapping meeting slots (minutes after 9:00)',
      '# 1 Clarify: sorted? do touching slots (30,60)+(60,90) merge? empty list?',
      '# 2 Example: [(60,90),(0,30),(90,100),(20,50)] -> [(0,50),(60,100)]',
      '# 3 Brute force: merge any overlapping pair, repeat until none: O(n^2)+',
      '# 4 Better: sort by start; overlaps become neighbours: O(n log n)',
      'def merge(slots):',
      '    out = []',
      '    for start, end in sorted(slots):',
      '        if out and start <= out[-1][1]:       # overlaps or touches',
      '            out[-1][1] = max(out[-1][1], end)',
      '        else:',
      '            out.append([start, end])',
      '    return [tuple(s) for s in out]',
      '# 6 Test: empty, one slot, nested (0,100)+(10,20), touching',
      'print(merge([(60, 90), (0, 30), (90, 100), (20, 50)]))  # [(0, 50), (60, 100)]',
      'print(merge([]), merge([(0, 100), (10, 20)]))           # [] [(0, 100)]'
    ].join('\n'),
    html:
      I('tcodinginte-if-hd', 40, 10, 'Aoi’s interview at Hoshizora Pay (fictional) · 45 minutes', { cls: 'tcodinginte-title hidden' }) +
      (function () {
        var x = 40, h = '';
        IF_PH.forEach(function (p, i) { h += I(ifSeg[i], x, 38, '<b>' + p[0] + '</b><i>' + p[1] + ' min</i>', { w: p[1] * IF_PX - 4, h: 52, cls: 'tcodinginte-seg hidden' }); x += p[1] * IF_PX; });
        return h;
      })() +
      I('tcodinginte-if-l1', 20, 136, 'Input', { w: 70, cls: 'tcodinginte-lab2 hidden' }) +
      IF_IN.map(function (s, i) { return I(ifIn[i], ifX(s[0]), 132 + i * 22, s[0] + '–' + s[1], { w: (s[1] - s[0]) * 5, h: 18, cls: 'tcodinginte-bar blue hidden' }); }).join('') +
      I('tcodinginte-if-l2', 20, 228, 'Output', { w: 70, cls: 'tcodinginte-lab2 hidden' }) +
      IF_OUT.map(function (s, i) { return I(ifOut[i], ifX(s[0]), 226, s[0] + '–' + s[1], { w: (s[1] - s[0]) * 5, h: 22, cls: 'tcodinginte-bar green hidden' }); }).join('') +
      I('tcodinginte-if-ax', ifX(0), 254, ['9:00', '9:30', '10:00', '10:30', '11:00'].map(function (t, k) { return '<span style="left:' + (k * 150) + 'px">' + t + '</span>'; }).join(''), { w: 600, cls: 'tcodinginte-axis3 hidden' }) +
      I('tcodinginte-if-q', 40, 284, '<span id="tcodinginte-if-qt"></span>', { w: 350, cls: 'tcodinginte-bubble purple hidden' }) +
      I('tcodinginte-if-a', 410, 284, '<span id="tcodinginte-if-at"></span>', { w: 350, cls: 'tcodinginte-bubble green tcodinginte-me hidden' }) +
      moral('tcodinginte-if-moral', 'Clarify, example, brute force, optimise, code, test'),
    steps: [
      { line: [0], say: 'Aoi interviews for a backend role at a fictional Tokyo payments company. The prompt: merge overlapping <b>meeting slots</b>. 45 minutes on the clock.', run: function (a) {
        ifDraw(a, 0, 0, false);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Given meeting slots in minutes after 9:00, merge the ones that overlap.');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> Before I start, may I ask a few questions?');
      }, wait: 3800 },
      { line: [1], say: '<b>Clarify (5 min).</b> Is the input sorted? Do touching slots merge? What about an empty list? Each answer removes a hidden trap.', run: function (a) {
        ifDraw(a, 1, 0, false);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Not sorted. Touching slots like 30–60 and 60–90 should merge.');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> And an empty list returns an empty list. Got it.');
      }, wait: 3800 },
      { line: [2], say: '<b>Examples (5 min).</b> Work one example by hand and agree on the expected output before writing any code.', run: function (a) {
        ifDraw(a, 2, 1, false);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Yes, that output is what I expect.');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> 0–30 and 20–50 overlap, so 0–50. 60–90 and 90–100 touch, so 60–100.');
      }, wait: 3800 },
      { line: [3], say: '<b>Brute force (5 min).</b> State the simple idea and its cost, but do not code it: merge any overlapping pair and repeat, O(n²) or worse.', run: function (a) {
        ifDraw(a, 3, 1, false);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> That works. Can you do better?');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> Comparing every pair is slow because overlapping slots can be far apart in the list.');
      }, wait: 3800 },
      { line: [4, 7], say: '<b>Optimise (10 min).</b> Sort by start time. Now any slot that overlaps the current group must come right after it, so one pass is enough: <b>O(n log n)</b>.', run: function (a) {
        ifDraw(a, 4, 1, true);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Why does sorting help?');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> After sorting, a slot can only overlap the group just before it.');
      }, wait: 4000 },
      { line: [5, 12], say: '<b>Code (15 min).</b> One loop: if the slot starts before the last group ends, stretch the group; otherwise start a new one. The two groups appear.', run: function (a) {
        ifDraw(a, 5, 2, true);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Talk me through line 8.');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> start ≤ last end means overlap or touching, so I extend the end with max().');
      }, wait: 4000 },
      { line: [13, 15], say: '<b>Test (5 min).</b> Run the example, then edge cases: an empty list, one slot, a slot <b>inside</b> another (0–100 and 10–20), and touching slots.', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> What happens with 0–100 and 10–20?');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> max(100, 20) keeps 100, so the result is just 0–100. That is why I used max().');
      }, wait: 4000 },
      { line: [4, 12], say: 'Close with the cost: <b>O(n log n)</b> time for the sort, O(n) for the output. Mention a follow-up you would handle, such as slots arriving one at a time.', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Complexity?');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> O(n log n) time because of the sort, O(n) space for the result.');
      }, wait: 3800 },
      { line: [1, 3], say: 'In Japan, many tech companies send an <b>online coding test</b> first, and interviews may run in Japanese or English. Either way, explaining your reasoning clearly counts as much as the final code.', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> 日本語でも説明できますか？ (Can you explain it in Japanese too?)');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> Practise saying each pattern in both languages: ソート, 二分探索, 動的計画法.');
      }, wait: 4200 },
      { line: [0, 15], say: 'Stuck? Say what you are trying and ask for a hint: interviewers score <b>communication</b>, not only the answer. Silence is the real mistake.', run: function (a) {
        ifDraw(a, 6, 2, true, 'tcodinginte-if-moral');
        a.text('tcodinginte-if-qt', '<b>Interviewer:</b> Thanks, that was clear from start to finish.');
        a.text('tcodinginte-if-at', '<b>Aoi:</b> Thank you. One question for you: how does your team review code?');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Rate limiter in production ======================= */
  var RL_T = [1, 2, 4, 9, 11, 12, 13, 21], RL_LIMIT = 3, RL_WIN = 10;
  var RL_RES = (function () {
    var log = [], out = [];
    RL_T.forEach(function (t) {
      while (log.length && log[0] <= t - RL_WIN) log.shift();
      var ok = log.length < RL_LIMIT;
      if (ok) log.push(t);
      out.push({ ok: ok, log: log.slice() });
    });
    return out;
  })();
  if (RL_RES.map(function (r) { return r.ok ? 1 : 0; }).join('') !== '11101101' || RL_RES[7].log.join() !== '12,21' ||
    RL_RES[4].log.join() !== '2,4,11') throw new Error('ci-rate-limiter: data drifted');
  var rlX = function (t) { return 70 + t * 30; };
  var rlDots = RL_T.map(function (t, i) { return 'tcodinginte-rl-r' + i; });
  var rlPaint = painter(['tcodinginte-rl-hd', 'tcodinginte-rl-inc', 'tcodinginte-rl-ax', 'tcodinginte-rl-win', 'tcodinginte-rl-log'].concat(rlDots, ['tcodinginte-rl-n', 'tcodinginte-rl-st', 'tcodinginte-rl-moral']));
  /* upto = last request handled (-1: none) */
  var rlDraw = function (a, upto, extra) {
    var show = ['tcodinginte-rl-hd', 'tcodinginte-rl-ax', 'tcodinginte-rl-n'];
    if (upto >= 0) show.push('tcodinginte-rl-win', 'tcodinginte-rl-log');
    rlPaint(a, show.concat(rlDots).join(' ') + (extra ? ' ' + extra : ''));
    RL_T.forEach(function (t, i) {
      a.rm(rlDots[i], 'dim tcodinginte-hot');
      tone(a, rlDots[i], i > upto ? 'gray' : RL_RES[i].ok ? 'green' : 'red');
      if (i > upto) a.add(rlDots[i], 'dim');
      if (i === upto) a.add(rlDots[i], 'tcodinginte-hot');
    });
    if (upto < 0) { a.text('tcodinginte-rl-logv', ''); return; }
    var t = RL_T[upto], left = rlX(t - RL_WIN) + 17;
    a.move('tcodinginte-rl-win', left, 96);
    a.css('tcodinginte-rl-win', 'width', (rlX(t) + 20 - left) + 'px');
    tone(a, 'tcodinginte-rl-win', RL_RES[upto].ok ? 'green' : 'red');
    a.text('tcodinginte-rl-logv', RL_RES[upto].log.map(function (v) { return '<span class="chip green">' + v + '</span>'; }).join(' '));
  };

  S.push({
    level: 'pro', id: 'ci-rate-limiter', title: 'Sliding Window in Production: A Rate Limiter', pillar: 'At work', file: 'rate_limit.py',
    tag: 'Interview patterns show up in real systems. A <b>sliding window</b> over time with a <b>deque</b> limits requests per user in O(1) per call, and fixed a real-looking incident.',
    code: [
      'from collections import deque',
      '# Sliding-window rate limiter: at most LIMIT requests per WINDOW seconds',
      'LIMIT, WINDOW = 3, 10',
      'log = deque()                      # accepted timestamps, oldest first',
      '',
      'def allow(t):',
      '    while log and log[0] <= t - WINDOW:',
      '        log.popleft()              # slid out of the window',
      '    if len(log) < LIMIT:',
      '        log.append(t)',
      '        return True',
      '    return False                   # HTTP 429 Too Many Requests',
      '',
      'for t in [1, 2, 4, 9, 11, 12, 13, 21]:',
      '    print(t, "ok" if allow(t) else "429")',
      '# accepted: 1 2 4 11 12 21   rejected: 9 13',
      '# old version: scanned every past request on each call -> O(history)'
    ].join('\n'),
    html:
      I('tcodinginte-rl-hd', 40, 14, 'Naniwa Tix (fictional) · ticket API · one user · limit <b>3</b> per <b>10 s</b>', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-rl-inc', 470, 170, '<div class="hd">Incident at the 10:00 on-sale</div><div class="tcodinginte-kv"><span>p99 latency</span><i>40 ms → 900 ms</i></div>' +
        '<div class="tcodinginte-kv"><span>Cause</span><i>limiter scans full history</i></div>', { w: 300, cls: 'tcodinginte-panel red hidden' }) +
      I('tcodinginte-rl-win', rlX(-9) + 17, 96, '', { w: 60, cls: 'tcodinginte-win hidden' }) +
      I('tcodinginte-rl-ax', rlX(0), 152, range(5).map(function (k) { return '<span style="left:' + (k * 150) + 'px">' + (k * 5) + ' s</span>'; }).join(''), { w: 660, cls: 'tcodinginte-axis3 hidden' }) +
      RL_T.map(function (t, i) { return I(rlDots[i], rlX(t) - 16, 106, String(t), { w: 32, h: 32, cls: 'tcodinginte-dot hidden' }); }).join('') +
      I('tcodinginte-rl-log', 40, 190, '<div class="hd">log (deque), oldest on the left</div><div class="row" id="tcodinginte-rl-logv"></div>', { w: 400, h: 84, cls: 'tcodinginte-panel green hidden' }) +
      note('tcodinginte-rl-n', 40, 290, 720) +
      I('tcodinginte-rl-st', 470, 196, stat('Accepted', 'tcodinginte-rl-ok', '6', 'green') + stat('Rejected (429)', 'tcodinginte-rl-ng', '2', 'red'), { w: 300, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-rl-moral', 'Each timestamp in once, out once: O(1) amortised'),
    steps: [
      { line: [16], say: 'A fictional Osaka ticketing start-up opens sales for a popular concert at 10:00. Within a minute, API latency jumps from 40 ms to <b>900 ms</b>. The profiler points at the <b>rate limiter</b>.', run: function (a) {
        rlDraw(a, -1, 'tcodinginte-rl-inc');
        setNote(a, 'tcodinginte-rl-n', 'red', 'The old code kept every request ever made and counted the recent ones on each call. The busier the user, the slower every call.');
      }, wait: 4200 },
      { line: [1, 2], say: 'The rule: at most <b>3 requests in any 10 seconds</b> per user. That is a window over time that slides forward with each request.', run: function (a) {
        rlDraw(a, -1);
        setNote(a, 'tcodinginte-rl-n', 'gray', 'Clue: "in the last N seconds". That is a sliding window, with time as the axis.');
      }, wait: 3600 },
      { line: [8, 10], say: 'Requests at 1, 2 and 4 seconds: the window holds fewer than 3, so each is accepted and appended to the deque.', run: function (a) {
        rlDraw(a, 2);
        setNote(a, 'tcodinginte-rl-n', 'green', 'The deque now holds 1, 2, 4: exactly the limit.');
      }, wait: 3400 },
      { line: [6, 11], say: 'At 9 s, nothing has slid out yet (the window is 0 to 9), and 3 requests are already inside: <b>reject with 429</b>.', run: function (a) {
        rlDraw(a, 3);
        setNote(a, 'tcodinginte-rl-n', 'red', 'A rejected request is not added to the log, so it does not use up future capacity.');
      }, wait: 3600 },
      { line: [6, 7, 9], say: 'At 11 s the window is (1, 11]. The request from 1 s <b>slides out</b> of the front of the deque, leaving room: accept 11.', run: function (a) {
        rlDraw(a, 4);
        setNote(a, 'tcodinginte-rl-n', 'green', 'popleft() drops expired timestamps from the front in O(1).');
      }, wait: 3600 },
      { line: [6, 11], say: 'At 12 s, the 2 slides out: accept. At 13 s nothing expires (4 is still inside), the window is full: <b>reject</b>.', run: function (a) {
        rlDraw(a, 6);
        setNote(a, 'tcodinginte-rl-n', 'red', 'Window (3, 13] holds 4, 11 and 12: the limit is reached.');
      }, wait: 3600 },
      { line: [6, 7, 9], say: 'At 21 s, both 4 and 11 slide out. Accept. In total <b>6 accepted</b>, <b>2 rejected</b>.', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'green', 'The deque never holds more than 3 timestamps per user.');
      }, wait: 3600 },
      { line: [6, 9], say: 'Each timestamp is appended once and popped at most once: <b>O(1) amortised</b> per call and at most 3 stored per user. After the fix, latency returned to normal.', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'green', 'The interview pattern (window + deque) is exactly the production fix. The old version was O(history) per call.');
      }, wait: 4000 },
      { line: [2, 3], say: 'Trade-offs to discuss: a <b>fixed-window counter</b> is cheaper but lets a burst of up to 2× through at a window boundary; a <b>token bucket</b> allows controlled bursts. With many servers, the state must live in a shared store.', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'amber', 'Fixed window: 3 requests at 9.9 s and 3 more at 10.1 s all pass, 6 within 0.2 s.');
      }, wait: 4400 },
      { line: [0, 11], say: 'At work, patterns rarely arrive with a label. Recognise the window in "per 10 seconds", the heap in "top sellers", the BFS in "how many hops".', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st tcodinginte-rl-moral');
        setNote(a, 'tcodinginte-rl-n', 'green', 'Post-incident note: add a load test with one very busy user before the next big on-sale.');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-spot-pattern': {
      facts: [['Clue word', 'A phrase in the prompt that hints at a pattern: sorted, contiguous, fewest, top k'],
        ['Constraints', 'The input limits tell you the complexity you need'],
        ['Rule of thumb', 'Python: plan for roughly 10⁷ simple steps per second; compiled languages manage more'],
        ['Fallback', 'Brute force first, then remove repeated work']],
      pitfalls: ['Jumping to a pattern from one word without checking that it fits the problem.',
        'Ignoring the limits and coding an O(n²) solution for n = 100,000.',
        'Memorising answers to single problems instead of the patterns behind them.'],
      uses: ['Reading a ticket at work and recognising "this is a top-k problem".',
        'Estimating whether a batch job will finish before choosing an algorithm.',
        'Explaining a design choice to teammates in one sentence.'],
      interview: [{ q: 'How do you start when you do not recognise the problem?', a: 'Restate it, work a small example by hand, describe a brute force and its cost, then look for repeated work: a lookup to cache, a sub-problem to store, or an order to sort by.' },
        { q: 'n is up to 200,000. What complexity do you aim for?', a: 'O(n log n) or better. O(n²) would be about 40 billion steps, far too slow in any language.' }]
    },
    'ci-interview-flow': {
      facts: [['Clarify', 'Ask about input order, size, duplicates, edge cases and the exact output'],
        ['Think aloud', 'Say what you are trying and why, so the interviewer can follow and help'],
        ['Brute force first', 'A correct slow idea, stated with its cost, is the baseline you improve'],
        ['Test', 'Run your example, then empty, single, duplicate and extreme inputs']],
      pitfalls: ['Coding straight away and solving the wrong problem.',
        'Long silences: the interviewer cannot score what they cannot hear.',
        'Skipping testing and leaving an off-by-one bug for the interviewer to find.'],
      uses: ['The same steps work for design discussions and pair programming at work.',
        'Clarifying questions prevent rework on real tickets too.',
        'Bilingual teams in Japan often switch between Japanese and English mid-discussion.'],
      interview: [{ q: 'What should you do in the first five minutes?', a: 'Restate the problem, ask about input size, order, duplicates and edge cases, and agree on one example with its expected output.' },
        { q: 'What if you cannot find the optimal solution?', a: 'Code a correct brute force cleanly, state its cost, and explain where the repeated work is and how you would remove it. A working, well-explained answer beats an unfinished clever one.' }]
    },
    'ci-rate-limiter': {
      facts: [['Sliding-window log', 'Store recent timestamps; drop the expired ones from the front'],
        ['deque', 'collections.deque: O(1) append and popleft'],
        ['HTTP 429', 'Status code "Too Many Requests", often with a Retry-After header'],
        ['Token bucket', 'Tokens refill at a steady rate; each request spends one; allows short bursts']],
      pitfalls: ['Keeping the whole request history and scanning it on every call.',
        'Adding rejected requests to the log, which locks the user out for longer.',
        'Keeping limiter state in one server’s memory when traffic is spread over many servers.'],
      uses: ['Protecting a login endpoint from password-guessing.',
        'Fair use limits on public APIs.',
        'Smoothing traffic spikes during ticket or product launches.'],
      interview: [{ q: 'Sliding window log or fixed window counter?', a: 'The log is exact but stores up to LIMIT timestamps per user. A fixed-window counter needs one number per user but can let up to twice the limit through around a window boundary. A sliding-window counter blends two fixed windows as a compromise.' },
        { q: 'How would you run this across 20 servers?', a: 'Keep the state in a shared fast store, such as an in-memory key-value database, update it atomically per user, and give the keys an expiry so idle users cost nothing.' }]
    }
  });
})();
