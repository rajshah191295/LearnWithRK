/* Coding Interview Patterns track: Foundations lessons (level 'core').
 * Two pointers, sliding window, hash map lookups.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through a per-lesson draw(), so jumping lands on the
 * same picture as playback. Every class and id starts with tcodinginte- (CSS: core.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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
  /* a row of array cells; cell k has id <id>-c<k>, its centre is x + k * 58 + 25 */
  var row = function (id, x, y, vals, idx) {
    return I(id, x, y, vals.map(function (v, k) {
      return '<span class="tcodinginte-cell" id="' + id + '-c' + k + '">' + (idx ? '<i>' + k + '</i>' : '') + '<b>' + v + '</b></span>';
    }).join(''), { cls: 'tcodinginte-arr hidden' });
  };
  var stat = function (label, vid, val, tn) {
    return '<span class="tcodinginte-stat ' + (tn || '') + '"><i>' + label + '</i><b id="' + vid + '">' + val + '</b></span>';
  };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  var S = [];

  /* ======================= 1. Two pointers ======================= */
  var TP = [2, 4, 7, 9, 11, 15, 18, 21], TP_T = 26, TP_X = 172, TP_Y = 84;
  var TP_TRACE = (function () {
    var lo = 0, hi = TP.length - 1, out = [];
    while (lo < hi) {
      var s = TP[lo] + TP[hi];
      out.push([lo, hi, s]);
      if (s === TP_T) break;
      if (s < TP_T) lo++; else hi--;
    }
    return out;
  })();
  var TP_PAIRS = TP.length * (TP.length - 1) / 2;
  if (TP_TRACE.length !== 7 || TP_PAIRS !== 28 || TP_TRACE[6].join() !== '4,5,26' ||
    TP_TRACE.map(function (t) { return t[2]; }).join() !== '23,25,28,25,27,24,26') throw new Error('ci-two-pointers: data drifted');
  var tpCells = ids('tcodinginte-tp-row-c', TP.length);
  var tpPaint = painter(['tcodinginte-tp-hd', 'tcodinginte-tp-row', 'tcodinginte-tp-lo', 'tcodinginte-tp-hi', 'tcodinginte-tp-ex',
    'tcodinginte-tp-n', 'tcodinginte-tp-st', 'tcodinginte-tp-moral']);
  var tpX = function (k) { return TP_X + k * 58 + 25 - 20; };
  /* k = index into TP_TRACE (or -1 for no pointers), out = indices ruled out, extra = more ids to show */
  var tpDraw = function (a, k, out, extra) {
    tpPaint(a, 'tcodinginte-tp-hd tcodinginte-tp-row tcodinginte-tp-st' + (k >= 0 ? ' tcodinginte-tp-lo tcodinginte-tp-hi tcodinginte-tp-ex tcodinginte-tp-n' : '') + (extra ? ' ' + extra : ''));
    a.rm(tpCells, 'dim tcodinginte-hot'); tone(a, tpCells, 'gray');
    out.forEach(function (i) { a.add('tcodinginte-tp-row-c' + i, 'dim'); });
    a.text('tcodinginte-tp-chk', String(k + 1));
    if (k < 0) return;
    var t = TP_TRACE[k], lo = t[0], hi = t[1], s = t[2];
    a.move('tcodinginte-tp-lo', tpX(lo), TP_Y + 64);
    a.move('tcodinginte-tp-hi', tpX(hi), TP_Y + 64);
    var tn = s === TP_T ? 'green' : 'amber';
    tone(a, ['tcodinginte-tp-row-c' + lo, 'tcodinginte-tp-row-c' + hi], s === TP_T ? 'green' : 'blue');
    a.add(['tcodinginte-tp-row-c' + lo, 'tcodinginte-tp-row-c' + hi], 'tcodinginte-hot');
    tone(a, 'tcodinginte-tp-ex', tn);
    a.text('tcodinginte-tp-ex', TP[lo] + ' + ' + TP[hi] + ' = <b>' + s + '</b> ' + (s < TP_T ? '&lt;' : s > TP_T ? '&gt;' : '=') + ' ' + TP_T);
  };

  S.push({
    level: 'core', id: 'ci-two-pointers', title: 'Two Pointers on a Sorted List', pillar: 'Two pointers', file: 'pair_sum.py',
    tag: 'On a <b>sorted</b> list, one pointer at each end finds a pair with a target sum in <b>one pass</b>: every comparison rules out one element for good.',
    code: [
      '# Two pointers: two prices that add up to a budget',
      'def pair_sum(prices, target):',
      '    """prices must be sorted ascending"""',
      '    lo, hi = 0, len(prices) - 1',
      '    checks = 0',
      '    while lo < hi:',
      '        s = prices[lo] + prices[hi]',
      '        checks += 1',
      '        if s == target:',
      '            return lo, hi, checks',
      '        if s < target:',
      '            lo += 1      # need a bigger sum',
      '        else:',
      '            hi -= 1      # need a smaller sum',
      '    return None',
      '',
      'prices = [2, 4, 7, 9, 11, 15, 18, 21]',
      'print(pair_sum(prices, 26))   # (4, 5, 7)',
      '# brute force: 8 * 7 // 2 = 28 pairs'
    ].join('\n'),
    html:
      I('tcodinginte-tp-hd', 172, 22, 'Gift shop prices, sorted · budget <b>26</b>', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-tp-row', TP_X, TP_Y, TP, true) +
      I('tcodinginte-tp-lo', tpX(0), TP_Y + 64, 'lo', { w: 40, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-tp-hi', tpX(TP.length - 1), TP_Y + 64, 'hi', { w: 40, cls: 'tcodinginte-ptr purple hidden' }) +
      I('tcodinginte-tp-ex', 230, 196, '–', { w: 340, cls: 'tcodinginte-ex hidden' }) +
      note('tcodinginte-tp-n', 150, 262, 500) +
      I('tcodinginte-tp-st', 150, 340, stat('Sums checked', 'tcodinginte-tp-chk', '0', 'blue') + stat('Pairs a brute force checks', 'tcodinginte-tp-bf', String(TP_PAIRS), 'gray'),
        { w: 500, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-tp-moral', 'Sorted input + two ends = one pass, O(n)'),
    steps: [
      { line: [16, 18], say: 'Eight gift prices, <b>sorted</b> from low to high. Find two that add up to exactly <b>26</b>. Trying every pair would mean <b>28</b> sums: O(n²).', run: function (a) {
        tpDraw(a, -1, []);
      }, wait: 3600 },
      { line: [3, 6], say: 'Put <b>lo</b> on the cheapest price and <b>hi</b> on the most expensive. 2 + 21 = 23, which is <b>too small</b>.', run: function (a) {
        tpDraw(a, 0, []);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Even with the largest price, 2 only reaches 23. So 2 can never be in the answer: move <b>lo</b> right.');
      }, wait: 3600 },
      { line: [10, 11], say: 'The 2 is ruled out for good. 4 + 21 = 25: still too small, so 4 is out as well.', run: function (a) {
        tpDraw(a, 1, [0]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Too small again. 4 is out: move <b>lo</b> right.');
      }, wait: 3400 },
      { line: [12, 13], say: '7 + 21 = 28 is <b>too big</b>. Even the smallest price left is too much with 21, so 21 is out: move <b>hi</b> left.', run: function (a) {
        tpDraw(a, 2, [0, 1]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Too big. 21 with the smallest price left is over 26: move <b>hi</b> left.');
      }, wait: 3600 },
      { line: [10, 11], say: '7 + 18 = 25 is too small, so 7 is out.', run: function (a) {
        tpDraw(a, 3, [0, 1, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Too small: 7 is out, move <b>lo</b> right.');
      }, wait: 3000 },
      { line: [12, 13], say: '9 + 18 = 27 is too big, so 18 is out.', run: function (a) {
        tpDraw(a, 4, [0, 1, 2, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Too big: 18 is out, move <b>hi</b> left.');
      }, wait: 3000 },
      { line: [10, 11], say: '9 + 15 = 24 is too small, so 9 is out. The search space shrinks by one every time.', run: function (a) {
        tpDraw(a, 5, [0, 1, 2, 6, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'Too small: 9 is out, move <b>lo</b> right.');
      }, wait: 3200 },
      { line: [8, 9], say: '11 + 15 = <b>26</b>. Found, after only <b>7</b> sums instead of 28.', run: function (a) {
        tpDraw(a, 6, [0, 1, 2, 3, 6, 7]);
        setNote(a, 'tcodinginte-tp-n', 'green', 'Found it: prices 11 and 15 (positions 4 and 5).');
        a.flash('tcodinginte-tp-ex');
      }, wait: 3400 },
      { line: [5, 14], say: 'Each check rules out one price, so the loop runs at most n − 1 times: <b>O(n)</b> time and O(1) extra memory. It only works because the list is <b>sorted</b>.', run: function (a) {
        tpDraw(a, 6, [0, 1, 2, 3, 6, 7], 'tcodinginte-tp-moral');
        setNote(a, 'tcodinginte-tp-n', 'green', 'Not sorted yet? Sorting first costs O(n log n). If you also need the original positions, use a hash map instead.');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Sliding window ======================= */
  var SW = [2, 1, 5, 2, 3, 2, 7, 1], SW_T = 9, SW_X = 172, SW_Y = 92;
  var SW_BEST = (function () {
    var best = Infinity, total = 0, left = 0;
    SW.forEach(function (x, right) {
      total += x;
      while (total >= SW_T) { best = Math.min(best, right - left + 1); total -= SW[left]; left++; }
    });
    return best;
  })();
  var SW_RUNS = SW.length * (SW.length + 1) / 2;
  if (SW_BEST !== 2 || SW_RUNS !== 36 || SW[5] + SW[6] !== SW_T) throw new Error('ci-sliding-window: data drifted');
  var swCells = ids('tcodinginte-sw-row-c', SW.length);
  var swPaint = painter(['tcodinginte-sw-hd', 'tcodinginte-sw-win', 'tcodinginte-sw-row', 'tcodinginte-sw-st', 'tcodinginte-sw-n', 'tcodinginte-sw-moral']);
  /* l..r is the window (r < l: no window); best = best length so far or 0 */
  var swDraw = function (a, l, r, best, extra) {
    var has = r >= l;
    swPaint(a, 'tcodinginte-sw-hd tcodinginte-sw-row tcodinginte-sw-st tcodinginte-sw-n' + (has ? ' tcodinginte-sw-win' : '') + (extra ? ' ' + extra : ''));
    a.rm(swCells, 'dim tcodinginte-hot'); tone(a, swCells, 'gray');
    var total = has ? sum(SW.slice(l, r + 1)) : 0;
    if (has) {
      a.move('tcodinginte-sw-win', SW_X + l * 58 - 7, SW_Y - 7);
      a.css('tcodinginte-sw-win', 'width', ((r - l + 1) * 58 + 6) + 'px');
      tone(a, 'tcodinginte-sw-win', total >= SW_T ? 'green' : 'blue');
      for (var k = l; k <= r; k++) tone(a, 'tcodinginte-sw-row-c' + k, total >= SW_T ? 'green' : 'blue');
    }
    for (var j = 0; j < SW.length; j++) if (has && j < l) a.add('tcodinginte-sw-row-c' + j, 'dim');
    a.text('tcodinginte-sw-tot', String(total));
    a.text('tcodinginte-sw-len', has ? String(r - l + 1) : '0');
    a.text('tcodinginte-sw-best', best ? String(best) : '–');
  };

  S.push({
    level: 'core', id: 'ci-sliding-window', title: 'Sliding Window: Grow and Shrink', pillar: 'Sliding window', file: 'shortest_run.py',
    tag: 'For questions about a <b>contiguous</b> run, keep a window: <b>grow</b> it on the right, <b>shrink</b> it from the left, and never restart from scratch.',
    code: [
      '# Sliding window: shortest run of hours with total >= target',
      'def shortest_run(nums, target):',
      '    best = float("inf")',
      '    total, left = 0, 0',
      '    for right, x in enumerate(nums):',
      '        total += x                      # grow on the right',
      '        while total >= target:',
      '            best = min(best, right - left + 1)',
      '            total -= nums[left]         # shrink from the left',
      '            left += 1',
      '    return 0 if best == float("inf") else best',
      '',
      'signups = [2, 1, 5, 2, 3, 2, 7, 1]',
      'print(shortest_run(signups, 9))   # 2  (hours 5-6: 2 + 7)',
      '# works only because every value is positive'
    ].join('\n'),
    html:
      I('tcodinginte-sw-hd', 172, 24, 'Sign-ups per hour · target total <b>9</b>', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-sw-win', SW_X - 7, SW_Y - 7, '', { w: 64, cls: 'tcodinginte-win hidden' }) +
      row('tcodinginte-sw-row', SW_X, SW_Y, SW, true) +
      I('tcodinginte-sw-st', 100, 186, stat('Window total', 'tcodinginte-sw-tot', '0', 'blue') + stat('Length', 'tcodinginte-sw-len', '0', 'gray') +
        stat('Shortest so far', 'tcodinginte-sw-best', '–', 'green'), { w: 600, cls: 'tcodinginte-stats hidden' }) +
      note('tcodinginte-sw-n', 150, 252, 500) +
      moral('tcodinginte-sw-moral', 'Each item enters once and leaves once: O(n)'),
    steps: [
      { line: [12, 13], say: 'Sign-ups per hour on a fictional launch day. Find the <b>shortest run of consecutive hours</b> with a total of at least <b>9</b>. Checking every run means 36 runs.', run: function (a) {
        swDraw(a, 0, -1, 0);
        setNote(a, 'tcodinginte-sw-n', 'gray', 'Clue: <b>consecutive</b> hours. That word points to a sliding window.');
      }, wait: 3600 },
      { line: [4, 5], say: '<b>Grow</b> the window on the right, adding each hour: 2 + 1 + 5 = 8. Still under 9, so keep growing.', run: function (a) {
        swDraw(a, 0, 2, 0);
        setNote(a, 'tcodinginte-sw-n', 'blue', 'Below the target: move the right edge.');
      }, wait: 3200 },
      { line: [6, 7], say: 'Add the next hour: total 10, at least 9. Record the length: <b>4</b> is the shortest so far.', run: function (a) {
        swDraw(a, 0, 3, 4);
        setNote(a, 'tcodinginte-sw-n', 'green', 'Target reached: record the length, then try to make the window shorter.');
      }, wait: 3200 },
      { line: [8, 9], say: '<b>Shrink</b> from the left: drop the 2. The total falls to 8, under 9, so stop shrinking.', run: function (a) {
        swDraw(a, 1, 3, 4);
        setNote(a, 'tcodinginte-sw-n', 'blue', 'Below the target again: go back to growing.');
      }, wait: 3200 },
      { line: [5, 7, 8], say: 'Add the 3: total 11 (length 4). Drop the 1: total 10 with length <b>3</b>, a new best.', run: function (a) {
        swDraw(a, 2, 4, 3);
        setNote(a, 'tcodinginte-sw-n', 'green', 'Still at least 9 after shrinking: length 3 is the new shortest.');
      }, wait: 3400 },
      { line: [8, 9], say: 'Drop the 5: total 5. Under 9, so stop. Notice the window <b>never moves backwards</b>.', run: function (a) {
        swDraw(a, 3, 4, 3);
        setNote(a, 'tcodinginte-sw-n', 'blue', 'The left edge only moves right, and so does the right edge.');
      }, wait: 3200 },
      { line: [4, 5], say: 'Grow: add 2 (total 7), then add 7 (total 14, length 4). Not shorter than 3 yet.', run: function (a) {
        swDraw(a, 3, 6, 3);
        setNote(a, 'tcodinginte-sw-n', 'green', 'At least 9 again: shrink as far as the target allows.');
      }, wait: 3200 },
      { line: [6, 7, 8, 9], say: 'Drop 2 (total 12, length 3), drop 3 (total 9, length <b>2</b>). 2 + 7 = 9: the new shortest run.', run: function (a) {
        swDraw(a, 5, 6, 2);
        setNote(a, 'tcodinginte-sw-n', 'green', 'Shortest run: hours 5 and 6, 2 + 7 = 9.');
        a.flash('tcodinginte-sw-best');
      }, wait: 3400 },
      { line: [10, 14], say: 'Drop the 2 and add the last hour: total 8, under 9. The loop ends: the answer is <b>2</b>.', run: function (a) {
        swDraw(a, 6, 7, 2);
        setNote(a, 'tcodinginte-sw-n', 'amber', 'This only works with <b>positive</b> values: growing must raise the total and shrinking must lower it. With negative numbers, use prefix sums instead.');
      }, wait: 3800 },
      { line: [4, 6], say: 'Each hour enters the window once and leaves it at most once, so the work is at most 2n moves: <b>O(n)</b>, not O(n²).', run: function (a) {
        swDraw(a, 6, 7, 2, 'tcodinginte-sw-moral');
        setNote(a, 'tcodinginte-sw-n', 'green', 'Fixed size window (for example "best 3 hours")? Add the new item and drop the oldest at each step.');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Hash map ======================= */
  var HM = [8, 3, 11, 6, 4, 9], HM_T = 15, HM_X = 60, HM_Y = 96;
  var HM_RES = (function () {
    var seen = {};
    for (var i = 0; i < HM.length; i++) {
      var need = HM_T - HM[i];
      if (Object.prototype.hasOwnProperty.call(seen, need)) return [seen[need], i];
      seen[HM[i]] = i;
    }
    return null;
  })();
  var HM_PAIRS = HM.length * (HM.length - 1) / 2;
  if (!HM_RES || HM_RES.join() !== '2,4' || HM_PAIRS !== 15) throw new Error('ci-hash-map: data drifted');
  var hmCells = ids('tcodinginte-hm-row-c', HM.length);
  var hmRows = ids('tcodinginte-hm-m', 4);
  var hmPaint = painter(['tcodinginte-hm-hd', 'tcodinginte-hm-row', 'tcodinginte-hm-i', 'tcodinginte-hm-ex', 'tcodinginte-hm-map',
    'tcodinginte-hm-n', 'tcodinginte-hm-st', 'tcodinginte-hm-moral']);
  /* i = current index (-1 none), stored = map rows shown, hit = true when the lookup succeeds */
  var hmDraw = function (a, i, stored, hit, extra) {
    hmPaint(a, 'tcodinginte-hm-hd tcodinginte-hm-row tcodinginte-hm-n' + (stored >= 0 ? ' tcodinginte-hm-map' : '') +
      (i >= 0 ? ' tcodinginte-hm-i tcodinginte-hm-ex' : '') + (extra ? ' ' + extra : ''));
    a.rm(hmCells, 'dim tcodinginte-hot'); tone(a, hmCells, 'gray');
    hmRows.forEach(function (id, k) { if (k < stored) a.show(id); else a.hide(id); });
    a.rm(hmRows, 'tcodinginte-hit');
    if (i < 0) return;
    for (var k = 0; k < i; k++) tone(a, 'tcodinginte-hm-row-c' + k, 'purple');
    tone(a, 'tcodinginte-hm-row-c' + i, hit ? 'green' : 'blue');
    a.add('tcodinginte-hm-row-c' + i, 'tcodinginte-hot');
    a.move('tcodinginte-hm-i', HM_X + i * 58 + 25 - 20, HM_Y + 64);
    var need = HM_T - HM[i];
    tone(a, 'tcodinginte-hm-ex', hit ? 'green' : 'blue');
    a.text('tcodinginte-hm-ex', 'need = ' + HM_T + ' − ' + HM[i] + ' = <b>' + need + '</b>');
    if (hit) { tone(a, 'tcodinginte-hm-row-c' + HM_RES[0], 'green'); a.add('tcodinginte-hm-m' + HM_RES[0], 'tcodinginte-hit'); }
  };
  var hmStep = function (i, html) {
    return function (a) {
      hmDraw(a, i, i + 1, false);
      setNote(a, 'tcodinginte-hm-n', 'blue', html);
      a.flash('tcodinginte-hm-m' + i);
    };
  };

  S.push({
    level: 'core', id: 'ci-hash-map', title: 'Hash Maps: Remember What You Have Seen', pillar: 'Hash map', file: 'two_sum.py',
    tag: 'A dictionary turns "search the list again" into an <b>O(1)</b> lookup. Trade a little <b>memory</b> for a lot of <b>time</b>.',
    code: [
      '# Hash map: positions of two orders that add up to a target',
      'def two_sum(nums, target):',
      '    seen = {}                    # value -> index',
      '    for i, x in enumerate(nums):',
      '        need = target - x',
      '        if need in seen:         # O(1) on average',
      '            return seen[need], i',
      '        seen[x] = i              # store AFTER the check',
      '    return None',
      '',
      'orders = [8, 3, 11, 6, 4, 9]',
      'print(two_sum(orders, 15))      # (2, 4): 11 + 4',
      '# brute force: 6 * 5 // 2 = 15 pairs'
    ].join('\n'),
    html:
      I('tcodinginte-hm-hd', 60, 26, 'Order amounts, not sorted · target <b>15</b>', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-hm-row', HM_X, HM_Y, HM, true) +
      I('tcodinginte-hm-i', HM_X + 5, HM_Y + 64, 'i', { w: 40, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-hm-ex', 70, 204, '–', { w: 320, cls: 'tcodinginte-ex hidden' }) +
      I('tcodinginte-hm-map', 520, 60, '<div class="hd">seen { value: index }</div>' +
        [8, 3, 11, 6].map(function (v, k) { return '<div class="tcodinginte-kv" id="tcodinginte-hm-m' + k + '"><span>' + v + '</span><i>→ ' + k + '</i></div>'; }).join(''),
        { w: 230, h: 222, cls: 'tcodinginte-panel hidden' }) +
      note('tcodinginte-hm-n', 60, 276, 400) +
      I('tcodinginte-hm-st', 470, 300, stat('Lookups', 'tcodinginte-hm-lk', '5', 'green') + stat('Brute-force pairs', 'tcodinginte-hm-bf', String(HM_PAIRS), 'gray'),
        { w: 310, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-hm-moral', 'Ask "have I seen what I need?" in O(1)'),
    steps: [
      { line: [10, 12], say: 'Six order amounts in <b>no particular order</b>. Return the <b>positions</b> of two that add up to 15. Sorting would scramble the positions; trying every pair costs O(n²).', run: function (a) {
        hmDraw(a, -1, -1, false);
        setNote(a, 'tcodinginte-hm-n', 'gray', 'We need the original positions, so two pointers on a sorted copy is awkward.');
      }, wait: 3800 },
      { line: [2, 4], say: 'Keep a dictionary of values already seen. For each amount x, ask one question: have I already seen <b>15 − x</b>?', run: function (a) {
        hmDraw(a, -1, 0, false);
        setNote(a, 'tcodinginte-hm-n', 'purple', 'The dictionary maps <b>value → position</b>. It starts empty.');
      }, wait: 3400 },
      { line: [4, 7], say: 'x = 8 needs 7. Not seen yet, so store <b>8 → 0</b> and move on.', run: hmStep(0, '7 is not in the dictionary. Store <b>8 → 0</b>.'), wait: 3000 },
      { line: [4, 7], say: 'x = 3 needs 12. Not seen: store <b>3 → 1</b>.', run: hmStep(1, '12 is not in the dictionary. Store <b>3 → 1</b>.'), wait: 2800 },
      { line: [4, 7], say: 'x = 11 needs 4. Not seen: store <b>11 → 2</b>.', run: hmStep(2, '4 is not in the dictionary. Store <b>11 → 2</b>.'), wait: 2800 },
      { line: [4, 7], say: 'x = 6 needs 9. The 9 comes later, but we have not seen it yet: store <b>6 → 3</b>.', run: hmStep(3, '9 is not in the dictionary yet. Store <b>6 → 3</b>.'), wait: 3000 },
      { line: [5, 6], say: 'x = 4 needs <b>11</b>, and 11 is in the dictionary at position 2. Answer: <b>(2, 4)</b>, because 11 + 4 = 15.', run: function (a) {
        hmDraw(a, 4, 4, true);
        setNote(a, 'tcodinginte-hm-n', 'green', 'Found in one lookup: 11 is at position 2.');
        a.flash('tcodinginte-hm-m2');
      }, wait: 3600 },
      { line: [3, 5], say: 'One pass, and each lookup is O(1) on average: <b>O(n)</b> time. The price is O(n) extra memory for the dictionary.', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st');
        setNote(a, 'tcodinginte-hm-n', 'green', '5 lookups instead of up to 15 pair checks. On 100,000 orders: 100,000 lookups instead of about 5 billion pairs.');
      }, wait: 3800 },
      { line: [7], say: 'Store each value <b>after</b> the check. With target 16 and a single 8, storing first would wrongly pair the 8 with itself.', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st');
        setNote(a, 'tcodinginte-hm-n', 'amber', 'Check, then store: an element is never paired with itself, and duplicates like [8, 8] still work.');
      }, wait: 3800 },
      { line: [2, 5], say: 'The same idea counts things (<b>Counter</b>), groups anagrams, and finds duplicates: whenever you would search again, remember instead.', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st tcodinginte-hm-moral');
        setNote(a, 'tcodinginte-hm-n', 'green', 'Hash map = remember what you have seen, then ask in O(1).');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-two-pointers': {
      facts: [['Two pointers', 'Two indexes that move towards each other (or in the same direction) through a list'],
        ['Precondition', 'The list is sorted, so moving a pointer changes the sum in a known direction'],
        ['Time / memory', 'O(n) time, O(1) extra memory'],
        ['Same-direction form', 'A slow and a fast pointer, for example to remove duplicates in place']],
      pitfalls: ['Using it on an unsorted list: the "too small, move lo" logic is then wrong.',
        'Writing while lo <= hi and pairing an element with itself.',
        'Forgetting that sorting first costs O(n log n) and loses the original positions.'],
      uses: ['Matching two price lists or time ranges that are already sorted.',
        'Merging two sorted streams (the merge step of merge sort).',
        'Three-sum style problems: fix one element, run two pointers on the rest.'],
      interview: [{ q: 'Why can two pointers skip so many pairs safely?', a: 'Because the list is sorted. If lo + hi is too small, lo plus any element below hi is smaller still, so lo cannot be in any answer and can be dropped. The same logic drops hi when the sum is too big.' },
        { q: 'The input is not sorted. Would you sort and use two pointers, or use a hash map?', a: 'Sort + two pointers costs O(n log n) time and O(1) extra memory, but loses positions. A hash map is O(n) time and O(n) memory and keeps positions. I would ask what the output needs and how large n is.' }]
    },
    'ci-sliding-window': {
      facts: [['Window', 'A contiguous range [left, right] that you update instead of recomputing'],
        ['Variable window', 'Grow on the right; shrink from the left while a condition holds'],
        ['Fixed window', 'Size k: add the new item, drop the item k places back'],
        ['Cost', 'O(n): each item enters once and leaves at most once']],
      pitfalls: ['Using it when values can be negative: shrinking no longer lowers the total. Use prefix sums there.',
        'Using if instead of while when shrinking, so the window does not shrink far enough.',
        'Off-by-one on the length: it is right − left + 1.'],
      uses: ['Longest substring with no repeated characters (window + set or dict).',
        'Moving averages and rolling error rates on monitoring dashboards.',
        'Rate limiters that count requests in the last N seconds.'],
      interview: [{ q: 'How do you recognise a sliding-window problem?', a: 'The question is about a contiguous run (substring, subarray, last N minutes) and asks for the longest, shortest, or a count under a condition that changes in one direction as the window grows.' },
        { q: 'Why is the nested while loop still O(n)?', a: 'Because left only moves forward. Across the whole run it moves at most n times in total, so all the inner iterations add up to n, not n for each right.' }]
    },
    'ci-hash-map': {
      facts: [['dict / set', 'Python hash tables: average O(1) insert and lookup'],
        ['Worst case', 'Many collisions can make one lookup O(n); rare with built-in types'],
        ['collections.Counter', 'A dict that counts how many times each item appears'],
        ['Trade-off', 'Extra O(n) memory in exchange for avoiding a second loop']],
      pitfalls: ['Storing before checking, so an element pairs with itself.',
        'Using a list and "x in list" (O(n)) instead of a set or dict (O(1)).',
        'Using a mutable list as a key: use a tuple instead.'],
      uses: ['De-duplicating events by ID in a data pipeline.',
        'Counting words, error codes or user actions.',
        'Caching results you have already computed (memoisation).'],
      interview: [{ q: 'What is the time and space complexity of the hash-map two-sum?', a: 'O(n) time on average, since each of the n lookups and inserts is O(1) on average, and O(n) extra space for the dictionary.' },
        { q: 'When would you not use a hash map here?', a: 'When memory is very tight and the data is already sorted: then two pointers give O(n) time with O(1) extra memory.' }]
    }
  });
})();
