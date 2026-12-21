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
      say: hit ? '<code>arr[' + k + ']</code> は <b>4</b> です。見つかりました。<code>return ' + k + '</code>.'
        : 'i = ' + k + ': <b>' + LA[k] + '</b> ≠ 4 なので、次のセルへ進みます。',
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
    id: 'linear-search', title: '線形探索', pillar: '探索', file: 'LinearSearch.java',
    tag: '目的の値が見つかるまで、要素を 1 つずつ順番に調べます。',
    code: [
      'int linearSearch(int[] arr, int t) {',
      '    for (int i = 0; i < arr.length; i++) {',
      '        if (arr[i] == t) return i;',
      '    }',
      '    return -1;   // not found',
      '}'
    ].join('\n'),
    html: svg() +
      I('tgt', 40, 36, '目的の値 = <b>4</b>', { cls: 'chip big purple' }) +
      I('cnt', 196, 36, '比較回数：<b id="cnt-n">0</b>', { cls: 'chip big' }) +
      I('arr-l', 120, 200, 'arr', { cls: 'label' }) +
      LA.map(function (v, k) {
        return I('c' + k, lx(k), 180, String(v), { w: 60, h: 60, cls: 'cell gray hidden' }) +
          I('i' + k, lx(k), 248, String(k), { w: 60, cls: 'idx hidden' });
      }).join('') +
      I('ptr', lx(0), 124, 'i<br>▼', { w: 60, cls: 'ptr hidden' }) +
      I('cmp', 200, 296, '<span class="chip big" id="cmp-t">&nbsp;</span>', { w: 400, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, '線形探索：最大 n 回の比較 — O(n)'),
    steps: [
      { line: 0, say: '<b>ソートされていない</b>配列から <b>4</b> を探します — 近道はありません。', run: function (a) { a.show(ids(range(6), 'c') + ' ' + ids(range(6), 'i')); }, wait: 2200 }
    ].concat([0, 1, 2, 3].map(linVisit)).concat([
      { line: 4, say: '最悪の場合（存在しないか末尾）、<b>n</b> 個すべての要素を調べます。', run: function (a) { a.show('moral'); }, wait: 3400 }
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
      line: 3, say: 'mid = (' + lo + ' + ' + hi + ') / 2 = <b>' + m + '</b> — <code>a[' + m + '] = ' + BA[m] + '</code>.',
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
    id: 'binary-search', title: '二分探索', pillar: '探索', file: 'BinarySearch.java',
    tag: '<b>ソート済み</b>の配列で中央を見て、目的の値があり得ない半分を捨てます。',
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
      I('tgt', 40, 36, '目的の値 = <b>23</b>', { cls: 'chip big purple' }) +
      I('cnt', 206, 36, '比較回数：<b id="cnt-n">0</b>', { cls: 'chip big' }) +
      I('rng', bx(0) - 8, 152, '', { w: 636, h: 96, cls: 'range hidden' }) +
      BA.map(function (v, k) {
        return I('c' + k, bx(k), 166, String(v), { w: 60, h: 56, cls: 'cell gray hidden' }) +
          I('i' + k, bx(k), 228, String(k), { w: 60, cls: 'idx hidden' });
      }).join('') +
      I('t-lo', bx(0) - 8, 254, 'lo', { w: 34, cls: 'tag blue hidden' }) +
      I('t-hi', bx(8) + 34, 254, 'hi', { w: 34, cls: 'tag purple hidden' }) +
      I('ptr', bx(4), 106, 'mid<br>▼', { w: 60, cls: 'ptr hidden' }) +
      I('st', 150, 304, '<span class="chip big" id="st-t">lo = 0, hi = 8</span>', { w: 500, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, '二分探索：ステップごとに範囲を半分に — O(log n)'),
    steps: [
      { line: [0, 1], say: '配列は<b>ソート済み</b>です。探索範囲は配列全体から始まります。', run: function (a) {
        a.show('rng t-lo t-hi st ' + ids(range(9), 'c') + ' ' + ids(range(9), 'i'));
      }, wait: 2300 },
      bMid(0, 8, 1),
      bCut(4, 5, 8, 5, '16 &lt; 23 なので、23 は<b>右側</b>にあるはずです — 左半分を捨てます。', '16 < 23 → lo = mid + 1 = 5'),
      bMid(5, 8, 2),
      bCut(6, 5, 5, 6, '38 &gt; 23 なので、23 は<b>左側</b>にあるはずです — 右側を捨てます。', '38 > 23 → hi = mid - 1 = 5'),
      bMid(5, 5, 3),
      { line: 4, say: '<code>a[5] == 23</code> — わずか <b>3</b> 回の比較で見つかりました。', run: function (a) {
        tone(a, 'c5', 'green'); a.flash('c5');
        a.text('st-t', 'a[5] == 23 → return 5'); tone(a, 'st-t', 'green');
      }, wait: 2400 },
      { say: '比較のたびに残りが半分になります：100 万個の要素でも約 <b>20</b> 回の比較で済みます。', run: function (a) { a.show('moral'); }, wait: 3600 }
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
              a.text('st-t', 'compare ' + x + ' and ' + y + (swapped[i] ? ' → 交換' : ' → そのまま'));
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
  var p1a = bubble([5, 2, 4, 1, 3], [0], 'パス 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 2 なので、隣同士を<b>交換</b>します。', wait: 2100 });
  var p1b = bubble(p1a.end, [1], 'パス 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 4 — 再び交換。大きな値は右へ移動し続けます。', wait: 2100 });
  var p1c = bubble(p1b.end, [2], 'パス 1', [], [], { line: [4, 5, 6, 7], say: '5 &gt; 1 — 交換。', wait: 2000 });
  var p1d = bubble(p1c.end, [3], 'パス 1', [], [5], { line: [4, 5, 6, 7], say: '最大の値が末尾まで<b>浮かび上がり</b>ました — 位置が確定します。', wait: 2600, done: '5 は最終位置に確定' });
  var p2 = bubble(p1d.end, [0, 1, 2], 'パス 2', [5], [4], { line: [2, 3], say: 'パス 2 はソートされていない部分で同じことを行います — 次は <b>4</b> が浮かび上がります。', done: '4 は最終位置に確定' });
  var p3 = bubble(p2.end, [0, 1], 'パス 3 + 4', [5, 4], [3, 2, 1], { line: [2, 3], say: '以降のパスで残りが確定します — 配列全体が<b>ソート済み</b>になりました。', done: 'ソート済み ✓' });
  S.push({
    id: 'bubble-sort', title: 'バブルソート', pillar: 'ソート', file: 'BubbleSort.java',
    tag: '隣同士を比較し、順序が逆なら交換します。大きな値が末尾へ浮かび上がります。',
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
      I('hdr', 40, 36, '<span class="chip big purple" id="pass-t">パス 1</span><span class="chip big" id="st-t">隣同士を比較</span>', { cls: 'hidden', style: 'display:flex;gap:10px' }) +
      BV.map(function (v, k) { return I('b' + v, sx(k), BASE - bh(v), String(v), { w: 70, h: bh(v), cls: 'bar blue hidden' }); }).join('') +
      I('base', 145, BASE, '', { w: 510, h: 2, cls: 'baseline' }) +
      range(5).map(function (k) { return I('i' + k, sx(k), BASE + 10, String(k), { w: 70, cls: 'idx' }); }).join('') +
      moral(398, 'バブルソート：約 n 回のパス × 約 n 回の比較 — O(n²)'),
    steps: [
      { line: [0, 1], say: 'ソートされていない 5 本のバー。左から右へ<b>隣同士</b>を比較していきます。', run: function (a) { a.show('b1 b2 b3 b4 b5 hdr'); }, wait: 2200 },
      p1a.step, p1b.step, p1c.step, p1d.step, p2.step, p3.step,
      { say: '各パスは全体の走査で、最大 <b>n</b> 回のパスが必要です。', run: function (a) { a.show('moral'); }, wait: 3400 }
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
    id: 'merge-sort', title: 'マージソート', pillar: 'ソート', file: 'MergeSort.java',
    tag: '配列を半分に分割し続け、各部分が自明にソート済みになったら、順序どおりにマージして戻します。',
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
      moral(398, 'マージソート：log n 段 × 各段 n の処理 — O(n log n)'),
    steps: [
      { line: 0, say: 'ソートされていない <b>8</b> 個の数値の配列。', run: function (a) { a.show(ids(MV, 'm')); }, wait: 1900 },
      mSplit(4, [2, 3, 4], '左半分と右半分に<b>分割</b>します…'),
      mSplit(2, [2, 3, 4], '…各半分をさらに分割し…'),
      mSplit(1, 1, '…すべての部分が要素 <b>1</b> 個になるまで続けます — 要素 1 つならすでにソート済みです。'),
      mMerge(2, '隣同士を<b>マージ</b>して戻します：常に先頭の小さい方を先に取ります。'),
      mMerge(4, 'ソート済みのペアを、4 個ずつのソート済みグループにマージします。', 2800),
      mMerge(8, '最後のマージで完全に<b>ソート済み</b>の配列ができます。', 3200),
      { say: '8 個の要素では分割は 3 段だけで、各段ですべての <b>n</b> 個の要素をマージします。', run: function (a) { a.show('moral'); }, wait: 3400 }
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
      tone(a, 'ph', 'green'); a.text('ph', '戻る ↓');
      a.send('f' + n, 'f' + (n + 1), String(val), 'ok');
      a.hide('f' + n);
      a.rm('f' + (n + 1), 'waiting');
      a.later(750, function () { a.set('f' + (n + 1) + '-v', toVal); tone(a, 'f' + (n + 1), 'green'); a.set('ex-t', expr); });
    }, wait: 2300 };
  };
  S.push({
    id: 'recursion', title: '再帰', pillar: 'テクニック', file: 'Factorial.java',
    tag: '<b>基本ケース</b>に達するまで、より小さな問題で自分自身を呼び出す関数。',
    code: [
      'int factorial(int n) {',
      '    if (n == 1) return 1;   // base case',
      '    return n * factorial(n - 1);',
      '}',
      '',
      'int r = factorial(4);   // 24'
    ].join('\n'),
    html: svg() +
      I('ph', 40, 36, '呼び出し ↑', { cls: 'badge blue hidden' }) +
      I('stk', 40, 86, '<span class="region-l">call stack</span>', { w: 340, h: 296, cls: 'region' }) +
      frame(4) + frame(3) + frame(2) + frame(1) +
      I('ex', 420, 150, '<div class="hd">式</div><div class="expr" id="ex-t">factorial(4)</div>', { w: 340, cls: 'card purple hidden' }) +
      I('caller', 420, 322, 'r = factorial(4) → <b id="res">?</b>', { cls: 'chip big hidden' }) +
      moral(398, '再帰：n 段の入れ子呼び出し — 時間 O(n)、スタック O(n)'),
    steps: [
      { line: 5, say: '<code>factorial(4)</code> を呼び出すと、コールスタックに<b>フレーム</b>がプッシュされます。', run: function (a) {
        a.show('ph caller ex'); a.spawn('f4', 'caller');
      }, wait: 2100 },
      push(3, '4 × factorial(3)', '4 は基本ケースではないので、<code>factorial(3)</code> を呼び出して<b>待ちます</b>。', 2),
      push(2, '4 × 3 × factorial(2)', '<code>factorial(2)</code> の新しいフレーム — 呼び出しのたびに問題が小さくなります。', 2),
      push(1, '4 × 3 × 2 × factorial(1)', '<code>factorial(1)</code> が一番上にプッシュされます。', 2),
      { line: 1, say: '<b>基本ケース</b>：n == 1 は 1 を直接返します — これ以上の呼び出しはありません。', run: function (a) {
        tone(a, 'ph', 'amber'); a.text('ph', 'base case');
        a.set('f1-v', 'return 1'); tone(a, 'f1', 'amber'); a.add('f1', 'glow');
      }, wait: 2200 },
      ret(1, 1, '2 × 1 = 2', '4 × 3 × 2', '一番上のフレームが<b>ポップ</b>され、1 を下に返します：2 × 1 = 2。'),
      ret(2, 2, '3 × 2 = 6', '4 × 6', 'ポップ：3 × 2 = 6。'),
      ret(3, 6, '4 × 6 = 24', '24', 'ポップ：4 × 6 = 24。'),
      { line: 5, say: '最後のフレームが呼び出し元に <b>24</b> を返します。スタックは再び空になります。', run: function (a) {
        a.send('f4', 'caller', '24', 'ok'); a.hide('f4'); a.text('ph', '完了 ✓');
        a.later(750, function () { a.set('res', '24'); tone(a, 'caller', 'green'); });
      }, wait: 2400 },
      { say: 'factorial(n) は <b>n</b> 回呼び出され、それぞれが基本ケースに達するまでスタック上で待ちます。', run: function (a) { a.show('moral'); }, wait: 3400 }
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
    id: 'bfs', title: '幅優先探索', pillar: 'グラフ', file: 'BFS.java',
    tag: '<b>キュー</b>を使ってグラフをレベルごとに探索します：近いノードから。',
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
      ['レベル 0', 'レベル 1', 'レベル 2'].map(function (t, k) { return I('lv' + k, 40, [80, 170, 260][k] - 9, t, { cls: 'label' }); }).join('') +
      Object.keys(NP).map(function (n) { return I('n-' + n, NP[n][0] - 26, NP[n][1] - 26, n, { w: 52, h: 52, cls: 'node gray' }); }).join('') +
      I('ql', 40, 336, 'queue', { cls: 'label' }) +
      I('qf', qx(0), 302, '先頭 ↓', { cls: 'label' }) +
      I('qbox', 118, 318, '', { w: 320, h: 56, cls: 'region' }) +
      Object.keys(NP).map(function (n) { return I('q-' + n, qx(0), QY, n, { w: 40, h: 40, cls: 'qtok hidden' }); }).join('') +
      I('ord', 480, 326, '訪問順：<b id="ord-t">—</b>', { cls: 'chip big' }) +
      I('seen', 436, 262, 'already seen', { cls: 'badge amber hidden' }) +
      moral(398, 'BFS：各ノードと各辺を一度ずつ処理 — O(V + E)'),
    steps: [
      { line: [1, 2, 3], say: '<b>A</b> から開始：訪問済みにしてキューに入れます。', run: function (a) { enqueue(a, 'A', 0); }, wait: 2100 },
      bfsStep('A', [], [['B', 'eAB'], ['C', 'eAC']], 'A', '先頭から <b>A</b> を取り出し、未訪問の隣接ノード B と C をキューに入れます。'),
      bfsStep('B', ['C'], [['D', 'eBD'], ['E', 'eBE']], 'A B', '<b>B</b> を取り出し、D と E がキューの<b>末尾</b>に加わります。'),
      bfsStep('C', ['D', 'E'], [['F', 'eCF']], 'A B C', '<b>C</b> を取り出し、E はすでに訪問済みなので F だけを追加します。', function (a) {
        a.later(500, function () { a.show('seen'); a.flash('n-E', 'shake'); });
      }),
      { line: [5, 6, 7], say: 'レベル 2：D、E、F には新しい隣接ノードがありません — キューの順に訪問します。', run: function (a) {
        a.hide('seen');
        visit(a, 'D', ['E', 'F'], 'A B C D');
        a.later(800, function () { visit(a, 'E', ['F'], 'A B C D E'); });
        a.later(1600, function () { visit(a, 'F', [], 'A B C D E F'); });
      }, wait: 3000 },
      { line: 4, say: 'キューは空になりました。ノードは<b>レベルごと</b>に、近いものから訪問されました。', run: function (a) {
        a.rm('n-F', 'glow'); a.hide('qf'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.ALGO_SCENES = S;
})();
