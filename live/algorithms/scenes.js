/* Algorithms track — every algorithm is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Positions are always derived from static per-step state, so fast-forward (a.instant)
 * lands on exactly the same picture as live playback. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  /* swap an element's tone class (only one tone at a time) */
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };

  var S = [];

  /* ======================= 1. Linear Search ======================= */
  var LA = [7, 3, 9, 4, 8, 2], LT = 4;
  var lx = function (k) { return 190 + 70 * k; };
  var linVisit = function (k) {
    var hit = LA[k] === LT;
    return {
      line: hit ? 2 : [1, 2],
      say: hit ? '<code>arr[' + k + ']</code> is <b>4</b> — found it, <code>return ' + k + '</code>.'
        : 'i = ' + k + ': <b>' + LA[k] + '</b> ≠ 4, move to the next cell.',
      run: function (a) {
        a.show('ptr cmp'); a.move('ptr', lx(k), 124);
        var before = range(k);
        if (before.length) { tone(a, ids(before, 'c'), 'gray'); a.add(ids(before, 'c'), 'dim'); a.rm(ids(before, 'c'), 'glow'); }
        tone(a, 'c' + k, 'amber'); a.add('c' + k, 'glow');
        a.set('cnt-n', String(k + 1));
        a.text('cmp-t', 'arr[' + k + '] = ' + LA[k] + (hit ? ' == 4 ✓' : ' ≠ 4 ✗'));
        tone(a, 'cmp-t', hit ? 'green' : 'red');
        if (hit) a.later(350, function () { tone(a, 'c' + k, 'green'); a.flash('c' + k); });
      },
      wait: hit ? 2500 : 1700
    };
  };
  S.push({
    id: 'linear-search', title: 'Linear Search', pillar: 'Searching', file: 'LinearSearch.java',
    tag: 'Check every item, one by one, until you find the target.',
    code: [
      'int linearSearch(int[] arr, int t) {',
      '    for (int i = 0; i < arr.length; i++) {',
      '        if (arr[i] == t) return i;',
      '    }',
      '    return -1;   // not found',
      '}'
    ].join('\n'),
    html: svg() +
      I('tgt', 40, 36, 'target = <b>4</b>', { cls: 'chip big purple' }) +
      I('cnt', 196, 36, 'checks: <b id="cnt-n">0</b>', { cls: 'chip big' }) +
      I('arr-l', 120, 200, 'arr', { cls: 'label' }) +
      LA.map(function (v, k) {
        return I('c' + k, lx(k), 180, String(v), { w: 60, h: 60, cls: 'cell gray hidden' }) +
          I('i' + k, lx(k), 248, String(k), { w: 60, cls: 'idx hidden' });
      }).join('') +
      I('ptr', lx(0), 124, 'i<br>▼', { w: 60, cls: 'ptr hidden' }) +
      I('cmp', 200, 296, '<span class="chip big" id="cmp-t">&nbsp;</span>', { w: 400, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, 'Linear search: up to n checks — O(n)'),
    steps: [
      { line: 0, say: 'Find <b>4</b> in an <b>unsorted</b> array — we have no shortcut.', run: function (a) { a.show(ids(range(6), 'c') + ' ' + ids(range(6), 'i')); }, wait: 2200 }
    ].concat([0, 1, 2, 3].map(linVisit)).concat([
      { line: 4, say: 'Worst case (missing or last), every one of the <b>n</b> items is checked.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ])
  });

  /* ======================= 2. Binary Search ======================= */
  var BA = [2, 5, 8, 12, 16, 23, 38, 56, 72];
  var bx = function (k) { return 90 + 70 * k; };
  var bRange = function (a, lo, hi) {
    a.move('rng', bx(lo) - 8, 152); a.css('rng', 'width', ((hi - lo) * 70 + 76) + 'px');
    a.move('t-lo', bx(lo) - 8, 254); a.move('t-hi', bx(hi) + 34, 254);
    range(9).forEach(function (k) { if (k < lo || k > hi) a.add('c' + k, 'dim'); });
  };
  var bMid = function (lo, hi, n) {
    var m = (lo + hi) >> 1;
    return {
      line: 3, say: 'mid = (' + lo + ' + ' + hi + ') / 2 = <b>' + m + '</b> — look at <code>a[' + m + '] = ' + BA[m] + '</code>.',
      run: function (a) {
        a.show('ptr'); a.move('ptr', bx(m), 106);
        tone(a, 'c' + m, 'amber'); a.add('c' + m, 'glow');
        a.set('cnt-n', String(n));
        a.text('st-t', 'mid = (' + lo + ' + ' + hi + ') / 2 = ' + m + ' → a[' + m + '] = ' + BA[m]);
        tone(a, 'st-t', 'amber');
      },
      wait: 2000
    };
  };
  var bCut = function (m, lo, hi, line, say, txt) {
    return {
      line: line, say: say,
      run: function (a) {
        a.rm('c' + m, 'glow'); tone(a, 'c' + m, 'gray'); a.hide('ptr');
        bRange(a, lo, hi);
        a.text('st-t', txt); tone(a, 'st-t', 'blue');
      },
      wait: 2300
    };
  };
  S.push({
    id: 'binary-search', title: 'Binary Search', pillar: 'Searching', file: 'BinarySearch.java',
    tag: 'In a <b>sorted</b> array, look in the middle and throw away the half that can’t hold the target.',
    code: [
      'int binarySearch(int[] a, int t) {',
      '    int lo = 0, hi = a.length - 1;',
      '    while (lo <= hi) {',
      '        int mid = (lo + hi) / 2;',
      '        if (a[mid] == t) return mid;',
      '        if (a[mid] < t) lo = mid + 1;',
      '        else hi = mid - 1;',
      '    }',
      '    return -1;',
      '}'
    ].join('\n'),
    html: svg() +
      I('tgt', 40, 36, 'target = <b>23</b>', { cls: 'chip big purple' }) +
      I('cnt', 206, 36, 'checks: <b id="cnt-n">0</b>', { cls: 'chip big' }) +
      I('rng', bx(0) - 8, 152, '', { w: 636, h: 96, cls: 'range hidden' }) +
      BA.map(function (v, k) {
        return I('c' + k, bx(k), 166, String(v), { w: 60, h: 56, cls: 'cell gray hidden' }) +
          I('i' + k, bx(k), 228, String(k), { w: 60, cls: 'idx hidden' });
      }).join('') +
      I('t-lo', bx(0) - 8, 254, 'lo', { w: 34, cls: 'tag blue hidden' }) +
      I('t-hi', bx(8) + 34, 254, 'hi', { w: 34, cls: 'tag purple hidden' }) +
      I('ptr', bx(4), 106, 'mid<br>▼', { w: 60, cls: 'ptr hidden' }) +
      I('st', 150, 304, '<span class="chip big" id="st-t">lo = 0, hi = 8</span>', { w: 500, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, 'Binary search: halve the range every step — O(log n)'),
    steps: [
      { line: [0, 1], say: 'The array is <b>sorted</b>. The search range starts as the whole array.', run: function (a) {
        a.show('rng t-lo t-hi st ' + ids(range(9), 'c') + ' ' + ids(range(9), 'i'));
      }, wait: 2300 },
      bMid(0, 8, 1),
      bCut(4, 5, 8, 5, '16 &lt; 23, so 23 must be to the <b>right</b> — drop the left half.', '16 < 23 → lo = mid + 1 = 5'),
      bMid(5, 8, 2),
      bCut(6, 5, 5, 6, '38 &gt; 23, so 23 must be to the <b>left</b> — drop the right part.', '38 > 23 → hi = mid - 1 = 5'),
      bMid(5, 5, 3),
      { line: 4, say: '<code>a[5] == 23</code> — found in only <b>3</b> checks.', run: function (a) {
        tone(a, 'c5', 'green'); a.flash('c5');
        a.text('st-t', 'a[5] == 23 → return 5'); tone(a, 'st-t', 'green');
      }, wait: 2400 },
      { say: 'Each check halves what is left: a million items need only about <b>20</b> checks.', run: function (a) { a.show('moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Bubble Sort ======================= */
  var BV = [5, 2, 4, 1, 3];
  var sx = function (k) { return 165 + 100 * k; };
  var bh = function (v) { return 30 + v * 42; };
  var BASE = 330;
  var place = function (a, order) { order.forEach(function (v, k) { a.move('b' + v, sx(k), BASE - bh(v)); }); };
  /* one animated stretch of comparisons; positions/tones precomputed so instant mode lands identically */
  var bubble = function (start, js, passLbl, locksBefore, locksAfter, o) {
    var orders = [start.slice()], cur = start.slice(), swapped = [];
    js.forEach(function (j) {
      var sw = cur[j] > cur[j + 1];
      if (sw) { var t = cur[j]; cur[j] = cur[j + 1]; cur[j + 1] = t; }
      swapped.push(sw); orders.push(cur.slice());
    });
    return {
      end: cur,
      step: {
        line: o.line, say: o.say, wait: o.wait || (js.length * 900 + 1300),
        run: function (a) {
          place(a, start);
          a.set('pass-t', passLbl);
          js.forEach(function (j, i) {
            var t0 = i * 900, pre = orders[i], x = pre[j], y = pre[j + 1];
            a.later(t0, function () {
              tone(a, 'b' + x + ' b' + y, 'amber');
              a.text('st-t', 'compare ' + x + ' and ' + y + (swapped[i] ? ' → swap' : ' → keep'));
            });
            if (swapped[i]) a.later(t0 + 380, function () { place(a, orders[i + 1]); });
            a.later(t0 + 800, function () {
              tone(a, 'b' + x + ' b' + y, 'blue');
              locksBefore.forEach(function (v) { tone(a, 'b' + v, 'green'); });
            });
          });
          a.later(js.length * 900 - 80, function () {
            locksAfter.forEach(function (v) { tone(a, 'b' + v, 'green'); });
            if (o.done) a.text('st-t', o.done);
          });
        }
      }
    };
  };
  var p1a = bubble([5, 2, 4, 1, 3], [0], 'pass 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 2, so the neighbours <b>swap</b>.', wait: 2100 });
  var p1b = bubble(p1a.end, [1], 'pass 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 4 — swap again. The big value keeps moving right.', wait: 2100 });
  var p1c = bubble(p1b.end, [2], 'pass 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 1 — swap.', wait: 2000 });
  var p1d = bubble(p1c.end, [3], 'pass 1', [], [5], { line: [4, 5, 6, 7], say: 'The largest value has <b>bubbled</b> to the end — it is locked in place.', wait: 2600, done: '5 is in its final place' });
  var p2 = bubble(p1d.end, [0, 1, 2], 'pass 2', [5], [4], { line: [2, 3], say: 'Pass 2 does the same on the unsorted part — <b>4</b> bubbles up next.', done: '4 is in its final place' });
  var p3 = bubble(p2.end, [0, 1], 'pass 3 + 4', [5, 4], [3, 2, 1], { line: [2, 3], say: 'Later passes fix the rest — the whole array is <b>sorted</b>.', done: 'sorted ✓' });
  S.push({
    id: 'bubble-sort', title: 'Bubble Sort', pillar: 'Sorting', file: 'BubbleSort.java',
    tag: 'Compare neighbours and swap them if they are out of order. Big values bubble to the end.',
    code: [
      'void bubbleSort(int[] a) {',
      '    int n = a.length;',
      '    for (int i = 0; i < n - 1; i++) {',
      '        for (int j = 0; j < n-1-i; j++) {',
      '            if (a[j] > a[j + 1]) {',
      '                int tmp = a[j];',
      '                a[j] = a[j + 1];',
      '                a[j + 1] = tmp;',
      '            }',
      '        }',
      '    }',
      '}'
    ].join('\n'),
    html: svg() +
      I('hdr', 40, 36, '<span class="chip big purple" id="pass-t">pass 1</span><span class="chip big" id="st-t">compare neighbours</span>', { cls: 'hidden', style: 'display:flex;gap:10px' }) +
      BV.map(function (v, k) { return I('b' + v, sx(k), BASE - bh(v), String(v), { w: 70, h: bh(v), cls: 'bar blue hidden' }); }).join('') +
      I('base', 145, BASE, '', { w: 510, h: 2, cls: 'baseline' }) +
      range(5).map(function (k) { return I('i' + k, sx(k), BASE + 10, String(k), { w: 70, cls: 'idx' }); }).join('') +
      moral(398, 'Bubble sort: ~n passes × ~n compares — O(n²)'),
    steps: [
      { line: [0, 1], say: 'Five unsorted bars. We walk left to right comparing <b>neighbours</b>.', run: function (a) { a.show('b1 b2 b3 b4 b5 hdr'); }, wait: 2200 },
      p1a.step, p1b.step, p1c.step, p1d.step, p2.step, p3.step,
      { say: 'Each pass is a full scan, and we need up to <b>n</b> passes.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Merge Sort ======================= */
  var MV = [38, 27, 43, 3, 9, 82, 10, 15];
  var MY = { 8: 56, 4: 136, 2: 216, 1: 296 };
  var mx = function (s, i) {
    var total = 8 * 50 - 6 + (8 / s - 1) * 24;
    return (800 - total) / 2 + i * 50 + Math.floor(i / s) * 24;
  };
  var sortedGroups = function (s) {
    var out = [];
    for (var g = 0; g < 8; g += s) out = out.concat(MV.slice(g, g + s).sort(function (p, q) { return p - q; }));
    return out;
  };
  var mLayout = function (a, s, order, tn, stagger) {
    order.forEach(function (v, i) {
      var go = function () {
        a.move('m' + v, mx(s, i), MY[s]);
        tone(a, 'm' + v, tn === 'alt' ? (Math.floor(i / s) % 2 ? 'purple' : 'blue') : tn);
      };
      if (stagger) a.later((i % s) * 260, go); else go();
    });
  };
  var mSplit = function (s, line, say) {
    return { line: line, say: say, run: function (a) { mLayout(a, s, MV, 'alt'); a.show('l' + s + ' ' + ids(range(8), 'g' + s + '-')); }, wait: 2100 };
  };
  var mMerge = function (s, say, wait) {
    return { line: 5, say: say, run: function (a) {
      mLayout(a, s, sortedGroups(s), 'green', true);
    }, wait: wait || 2600 };
  };
  S.push({
    id: 'merge-sort', title: 'Merge Sort', pillar: 'Sorting', file: 'MergeSort.java',
    tag: 'Split the array in half until pieces are trivially sorted, then merge them back in order.',
    code: [
      'void mergeSort(int[] a, int lo, int hi) {',
      '    if (lo >= hi) return;   // 1 item',
      '    int mid = (lo + hi) / 2;',
      '    mergeSort(a, lo, mid);       // left',
      '    mergeSort(a, mid + 1, hi);   // right',
      '    merge(a, lo, mid, hi);   // combine',
      '}'
    ].join('\n'),
    html: svg() +
      [8, 4, 2, 1].map(function (s) {
        return I('l' + s, 40, MY[s] + 13, 'size ' + s, { cls: 'label' + (s === 8 ? '' : ' hidden') });
      }).join('') +
      [8, 4, 2, 1].map(function (s) {
        return range(8).map(function (i) { return I('g' + s + '-' + i, mx(s, i), MY[s], '', { w: 44, h: 44, cls: 'slot' + (s === 8 ? '' : ' hidden') }); }).join('');
      }).join('') +
      MV.map(function (v, i) { return I('m' + v, mx(8, i), MY[8], String(v), { w: 44, h: 44, cls: 'cell sm gray hidden' }); }).join('') +
      moral(398, 'Merge sort: log n levels × n work per level — O(n log n)'),
    steps: [
      { line: 0, say: 'An unsorted array of <b>8</b> numbers.', run: function (a) { a.show(ids(MV, 'm')); }, wait: 1900 },
      mSplit(4, [2, 3, 4], '<b>Split</b> it into a left half and a right half…'),
      mSplit(2, [2, 3, 4], '…and split each half again…'),
      mSplit(1, 1, '…until every piece holds <b>1</b> item — and one item is already sorted.'),
      mMerge(2, '<b>Merge</b> neighbours back: always take the smaller front item first.'),
      mMerge(4, 'Merge the sorted pairs into sorted groups of 4.', 2800),
      mMerge(8, 'The last merge produces the fully <b>sorted</b> array.', 3200),
      { say: 'Only 3 levels of splits for 8 items, and each level merges all <b>n</b> items.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Recursion ======================= */
  var fy = function (n) { return 318 - (4 - n) * 62; };
  var frame = function (n) {
    return I('f' + n, 60, fy(n), '<span class="hd">factorial(' + n + ')</span><b id="f' + n + '-v">' + (n === 1 ? 'n == 1' : n + ' × ?') + '</b>',
      { w: 300, h: 50, cls: 'card frame blue hidden' });
  };
  var push = function (n, expr, say, line) {
    return { line: line, say: say, run: function (a) {
      a.spawn('f' + n, 'f' + (n + 1)); a.add('f' + (n + 1), 'waiting');
      a.set('ex-t', expr);
    }, wait: 2000 };
  };
  var ret = function (n, val, toVal, expr, say) {
    return { line: 2, say: say, run: function (a) {
      tone(a, 'ph', 'green'); a.text('ph', 'returning ↓');
      a.send('f' + n, 'f' + (n + 1), String(val), 'ok');
      a.hide('f' + n);
      a.rm('f' + (n + 1), 'waiting');
      a.later(750, function () { a.set('f' + (n + 1) + '-v', toVal); tone(a, 'f' + (n + 1), 'green'); a.set('ex-t', expr); });
    }, wait: 2300 };
  };
  S.push({
    id: 'recursion', title: 'Recursion', pillar: 'Technique', file: 'Factorial.java',
    tag: 'A function that calls itself on a smaller problem until it hits a <b>base case</b>.',
    code: [
      'int factorial(int n) {',
      '    if (n == 1) return 1;   // base case',
      '    return n * factorial(n - 1);',
      '}',
      '',
      'int r = factorial(4);   // 24'
    ].join('\n'),
    html: svg() +
      I('ph', 40, 36, 'calling ↑', { cls: 'badge blue hidden' }) +
      I('stk', 40, 86, '<span class="region-l">call stack</span>', { w: 340, h: 296, cls: 'region' }) +
      frame(4) + frame(3) + frame(2) + frame(1) +
      I('ex', 420, 150, '<div class="hd">expression</div><div class="expr" id="ex-t">factorial(4)</div>', { w: 340, cls: 'card purple hidden' }) +
      I('caller', 420, 322, 'r = factorial(4) → <b id="res">?</b>', { cls: 'chip big hidden' }) +
      moral(398, 'Recursion: n nested calls — O(n) time and O(n) stack'),
    steps: [
      { line: 5, say: 'Calling <code>factorial(4)</code> pushes a <b>frame</b> onto the call stack.', run: function (a) {
        a.show('ph caller ex'); a.spawn('f4', 'caller');
      }, wait: 2100 },
      push(3, '4 × factorial(3)', '4 isn’t the base case, so it calls <code>factorial(3)</code> and <b>waits</b>.', 2),
      push(2, '4 × 3 × factorial(2)', 'A new frame for <code>factorial(2)</code> — each call is a smaller problem.', 2),
      push(1, '4 × 3 × 2 × factorial(1)', '<code>factorial(1)</code> is pushed on top.', 2),
      { line: 1, say: '<b>Base case</b>: n == 1 returns 1 directly — no more calls.', run: function (a) {
        tone(a, 'ph', 'amber'); a.text('ph', 'base case');
        a.set('f1-v', 'return 1'); tone(a, 'f1', 'amber'); a.add('f1', 'glow');
      }, wait: 2200 },
      ret(1, 1, '2 × 1 = 2', '4 × 3 × 2', 'The top frame <b>pops</b> and hands 1 back down: 2 × 1 = 2.'),
      ret(2, 2, '3 × 2 = 6', '4 × 6', 'Pop: 3 × 2 = 6.'),
      ret(3, 6, '4 × 6 = 24', '24', 'Pop: 4 × 6 = 24.'),
      { line: 5, say: 'The last frame returns <b>24</b> to the caller. The stack is empty again.', run: function (a) {
        a.send('f4', 'caller', '24', 'ok'); a.hide('f4'); a.text('ph', 'done ✓');
        a.later(750, function () { a.set('res', '24'); tone(a, 'caller', 'green'); });
      }, wait: 2400 },
      { say: 'factorial(n) makes <b>n</b> calls, each waiting on the stack until the base case.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Breadth-First Search ======================= */
  var NP = { A: [400, 80], B: [250, 170], C: [550, 170], D: [150, 260], E: [400, 260], F: [650, 260] };
  var EDGES = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'F']];
  var qx = function (k) { return 128 + 50 * k; }, QY = 326;
  var edge = function (p, q) { var s = NP[p], d = NP[q]; return wire('e' + p + q, 'M ' + s[0] + ' ' + s[1] + ' L ' + d[0] + ' ' + d[1], { cls: 'edge', marker: 'none' }); };
  var qLayout = function (a, q) { q.forEach(function (n, k) { a.move('q-' + n, qx(k), QY); }); };
  var enqueue = function (a, n, k, viaEdge) {
    var e = a.el('q-' + n);
    e.dataset.x = qx(k); e.dataset.y = QY;
    a.spawn('q-' + n, 'n-' + n); a.move('q-' + n, qx(k), QY);
    tone(a, 'n-' + n, 'amber');
    if (viaEdge) a.add(viaEdge, 'hot');
  };
  var visit = function (a, n, rest, order) {
    a.rm('n-A n-B n-C n-D n-E n-F', 'glow');
    a.hide('q-' + n);
    tone(a, 'n-' + n, 'green'); a.add('n-' + n, 'glow');
    a.set('ord-t', order);
    a.later(300, function () { qLayout(a, rest); });
  };
  /* poll `n`, then add each neighbour in `adds` ([node, edgeId]) behind `rest` */
  var bfsStep = function (n, rest, adds, order, say, extra) {
    return { line: [5, 6, 7], say: say, run: function (a) {
      visit(a, n, rest, order);
      adds.forEach(function (ad, i) {
        a.later(800 + i * 450, function () { enqueue(a, ad[0], rest.length + i, ad[1]); });
      });
      if (extra) extra(a);
    }, wait: 2900 };
  };
  S.push({
    id: 'bfs', title: 'Breadth-First Search', pillar: 'Graphs', file: 'BFS.java',
    tag: 'Explore a graph level by level using a <b>queue</b>: nearest nodes first.',
    code: [
      'void bfs(Node start) {',
      '    Queue<Node> q = new LinkedList<>();',
      '    Set<Node> seen = new HashSet<>();',
      '    q.add(start); seen.add(start);',
      '    while (!q.isEmpty()) {',
      '        Node n = q.poll();   // visit',
      '        for (Node nb : n.neighbors) {',
      '            if (seen.add(nb)) q.add(nb);',
      '        }',
      '    }',
      '}'
    ].join('\n'),
    html: svg(EDGES.map(function (e) { return edge(e[0], e[1]); }).join('')) +
      I('leg', 552, 50, '<span class="chip gray">unvisited</span> <span class="chip amber">queued</span> <span class="chip green">visited</span>', {}) +
      ['level 0', 'level 1', 'level 2'].map(function (t, k) { return I('lv' + k, 40, [80, 170, 260][k] - 9, t, { cls: 'label' }); }).join('') +
      Object.keys(NP).map(function (n) { return I('n-' + n, NP[n][0] - 26, NP[n][1] - 26, n, { w: 52, h: 52, cls: 'node gray' }); }).join('') +
      I('ql', 40, 336, 'queue', { cls: 'label' }) +
      I('qf', qx(0), 302, 'front ↓', { cls: 'label' }) +
      I('qbox', 118, 318, '', { w: 320, h: 56, cls: 'region' }) +
      Object.keys(NP).map(function (n) { return I('q-' + n, qx(0), QY, n, { w: 40, h: 40, cls: 'qtok hidden' }); }).join('') +
      I('ord', 480, 326, 'visited: <b id="ord-t">—</b>', { cls: 'chip big' }) +
      I('seen', 436, 262, 'already seen', { cls: 'badge amber hidden' }) +
      moral(398, 'BFS: every node and edge handled once — O(V + E)'),
    steps: [
      { line: [1, 2, 3], say: 'Start at <b>A</b>: mark it seen and put it in the queue.', run: function (a) { enqueue(a, 'A', 0); }, wait: 2100 },
      bfsStep('A', [], [['B', 'eAB'], ['C', 'eAC']], 'A', 'Take <b>A</b> from the front; queue its unseen neighbours B and C.'),
      bfsStep('B', ['C'], [['D', 'eBD'], ['E', 'eBE']], 'A B', 'Take <b>B</b>; D and E join the <b>back</b> of the queue.'),
      bfsStep('C', ['D', 'E'], [['F', 'eCF']], 'A B C', 'Take <b>C</b>; E is already seen, so only F is added.', function (a) {
        a.later(500, function () { a.show('seen'); a.flash('n-E', 'shake'); });
      }),
      { line: [5, 6, 7], say: 'Level 2: D, E, F have no new neighbours — visit them in queue order.', run: function (a) {
        a.hide('seen');
        visit(a, 'D', ['E', 'F'], 'A B C D');
        a.later(800, function () { visit(a, 'E', ['F'], 'A B C D E'); });
        a.later(1600, function () { visit(a, 'F', [], 'A B C D E F'); });
      }, wait: 3000 },
      { line: 4, say: 'The queue is empty. Nodes were visited <b>level by level</b>, nearest first.', run: function (a) {
        a.rm('n-F', 'glow'); a.hide('qf'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.ALGO_SCENES = S;
})();
