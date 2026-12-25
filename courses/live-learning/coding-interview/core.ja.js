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
    level: 'core', id: 'ci-two-pointers', title: 'ソート済みリストでの 2 ポインタ', pillar: '2 ポインタ', file: 'pair_sum.py',
    tag: '<b>ソート済み</b>のリストなら、両端に 1 つずつポインタを置くと、目標の和になるペアが<b>1 回の走査</b>で見つかります：比較のたびに要素が 1 つ確定で除外されます。',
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
      I('tcodinginte-tp-hd', 172, 22, '雑貨店の価格（ソート済み） · 予算 <b>26</b>', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-tp-row', TP_X, TP_Y, TP, true) +
      I('tcodinginte-tp-lo', tpX(0), TP_Y + 64, 'lo', { w: 40, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-tp-hi', tpX(TP.length - 1), TP_Y + 64, 'hi', { w: 40, cls: 'tcodinginte-ptr purple hidden' }) +
      I('tcodinginte-tp-ex', 230, 196, '–', { w: 340, cls: 'tcodinginte-ex hidden' }) +
      note('tcodinginte-tp-n', 150, 262, 500) +
      I('tcodinginte-tp-st', 150, 340, stat('調べた和', 'tcodinginte-tp-chk', '0', 'blue') + stat('総当たりで調べるペア数', 'tcodinginte-tp-bf', String(TP_PAIRS), 'gray'),
        { w: 500, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-tp-moral', 'ソート済み + 両端 = 1 回の走査、O(n)'),
    steps: [
      { line: [16, 18], say: '8 つの雑貨の価格が安い順に<b>ソート</b>されています。合計がちょうど <b>26</b> になる 2 つを探します。全ペアを試すと <b>28</b> 回の足し算：O(n²)。', run: function (a) {
        tpDraw(a, -1, []);
      }, wait: 3600 },
      { line: [3, 6], say: '<b>lo</b> を一番安い価格に、<b>hi</b> を一番高い価格に置きます。2 + 21 = 23 で、<b>小さすぎます</b>。', run: function (a) {
        tpDraw(a, 0, []);
        setNote(a, 'tcodinginte-tp-n', 'amber', '一番高い価格と組んでも 2 は 23 にしかなりません。だから 2 は答えに入りえない：<b>lo</b> を右へ。');
      }, wait: 3600 },
      { line: [10, 11], say: '2 は確定で除外。4 + 21 = 25：まだ小さいので 4 も除外です。', run: function (a) {
        tpDraw(a, 1, [0]);
        setNote(a, 'tcodinginte-tp-n', 'amber', 'また小さすぎ。4 は除外：<b>lo</b> を右へ。');
      }, wait: 3400 },
      { line: [12, 13], say: '7 + 21 = 28 は<b>大きすぎ</b>です。残りで一番安い価格と組んでも 21 では多すぎるので 21 は除外：<b>hi</b> を左へ。', run: function (a) {
        tpDraw(a, 2, [0, 1]);
        setNote(a, 'tcodinginte-tp-n', 'amber', '大きすぎ。21 は残りの最安値と組んでも 26 を超える：<b>hi</b> を左へ。');
      }, wait: 3600 },
      { line: [10, 11], say: '7 + 18 = 25 は小さすぎるので 7 は除外。', run: function (a) {
        tpDraw(a, 3, [0, 1, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', '小さすぎ：7 は除外、<b>lo</b> を右へ。');
      }, wait: 3000 },
      { line: [12, 13], say: '9 + 18 = 27 は大きすぎるので 18 は除外。', run: function (a) {
        tpDraw(a, 4, [0, 1, 2, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', '大きすぎ：18 は除外、<b>hi</b> を左へ。');
      }, wait: 3000 },
      { line: [10, 11], say: '9 + 15 = 24 は小さすぎるので 9 は除外。探索範囲は毎回 1 つずつ縮みます。', run: function (a) {
        tpDraw(a, 5, [0, 1, 2, 6, 7]);
        setNote(a, 'tcodinginte-tp-n', 'amber', '小さすぎ：9 は除外、<b>lo</b> を右へ。');
      }, wait: 3200 },
      { line: [8, 9], say: '11 + 15 = <b>26</b>。28 回ではなく、わずか <b>7</b> 回の足し算で見つかりました。', run: function (a) {
        tpDraw(a, 6, [0, 1, 2, 3, 6, 7]);
        setNote(a, 'tcodinginte-tp-n', 'green', '発見：価格 11 と 15（位置 4 と 5）。');
        a.flash('tcodinginte-tp-ex');
      }, wait: 3400 },
      { line: [5, 14], say: 'チェックのたびに価格が 1 つ除外されるので、ループは最大 n − 1 回：時間 <b>O(n)</b>、追加メモリ O(1)。リストが<b>ソート済み</b>だからこそ成り立ちます。', run: function (a) {
        tpDraw(a, 6, [0, 1, 2, 3, 6, 7], 'tcodinginte-tp-moral');
        setNote(a, 'tcodinginte-tp-n', 'green', 'まだソートされていない？ 先にソートすると O(n log n)。元の位置も必要なら、代わりにハッシュマップを使いましょう。');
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
    level: 'core', id: 'ci-sliding-window', title: 'スライディングウィンドウ：広げて縮める', pillar: 'スライディングウィンドウ', file: 'shortest_run.py',
    tag: '<b>連続した</b>区間についての問題では、ウィンドウを保ちます：右に<b>広げ</b>、左から<b>縮め</b>、最初からやり直すことはしません。',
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
      I('tcodinginte-sw-hd', 172, 24, '1 時間ごとの登録数 · 目標合計 <b>9</b>', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-sw-win', SW_X - 7, SW_Y - 7, '', { w: 64, cls: 'tcodinginte-win hidden' }) +
      row('tcodinginte-sw-row', SW_X, SW_Y, SW, true) +
      I('tcodinginte-sw-st', 100, 186, stat('ウィンドウ合計', 'tcodinginte-sw-tot', '0', 'blue') + stat('長さ', 'tcodinginte-sw-len', '0', 'gray') +
        stat('これまでの最短', 'tcodinginte-sw-best', '–', 'green'), { w: 600, cls: 'tcodinginte-stats hidden' }) +
      note('tcodinginte-sw-n', 150, 252, 500) +
      moral('tcodinginte-sw-moral', '各要素は 1 回入って 1 回出るだけ：O(n)'),
    steps: [
      { line: [12, 13], say: '架空のローンチ日の 1 時間ごとの登録数です。合計が <b>9</b> 以上になる<b>最短の連続した時間帯</b>を探します。全区間を調べると 36 区間です。', run: function (a) {
        swDraw(a, 0, -1, 0);
        setNote(a, 'tcodinginte-sw-n', 'gray', '手がかり：<b>連続した</b>時間。この言葉がスライディングウィンドウを示しています。');
      }, wait: 3600 },
      { line: [4, 5], say: 'ウィンドウを右へ<b>広げ</b>、1 時間ずつ足します：2 + 1 + 5 = 8。まだ 9 未満なので広げ続けます。', run: function (a) {
        swDraw(a, 0, 2, 0);
        setNote(a, 'tcodinginte-sw-n', 'blue', '目標未満：右端を動かします。');
      }, wait: 3200 },
      { line: [6, 7], say: '次の時間を足すと合計 10 で、9 以上。長さを記録：<b>4</b> がこれまでの最短です。', run: function (a) {
        swDraw(a, 0, 3, 4);
        setNote(a, 'tcodinginte-sw-n', 'green', '目標到達：長さを記録し、ウィンドウを短くできないか試します。');
      }, wait: 3200 },
      { line: [8, 9], say: '左から<b>縮め</b>ます：2 を外すと合計は 8 で 9 未満なので、縮めるのをやめます。', run: function (a) {
        swDraw(a, 1, 3, 4);
        setNote(a, 'tcodinginte-sw-n', 'blue', 'また目標未満：広げる動きに戻ります。');
      }, wait: 3200 },
      { line: [5, 7, 8], say: '3 を足すと合計 11（長さ 4）。1 を外すと合計 10 で長さ <b>3</b>、最短を更新。', run: function (a) {
        swDraw(a, 2, 4, 3);
        setNote(a, 'tcodinginte-sw-n', 'green', '縮めても 9 以上：長さ 3 が新しい最短です。');
      }, wait: 3400 },
      { line: [8, 9], say: '5 を外すと合計 5。9 未満なので停止。ウィンドウは<b>決して後戻りしない</b>ことに注目。', run: function (a) {
        swDraw(a, 3, 4, 3);
        setNote(a, 'tcodinginte-sw-n', 'blue', '左端は右にしか動かず、右端も同じです。');
      }, wait: 3200 },
      { line: [4, 5], say: '広げる：2 を足して合計 7、7 を足して合計 14（長さ 4）。まだ 3 より短くありません。', run: function (a) {
        swDraw(a, 3, 6, 3);
        setNote(a, 'tcodinginte-sw-n', 'green', 'また 9 以上：目標が許す限り縮めます。');
      }, wait: 3200 },
      { line: [6, 7, 8, 9], say: '2 を外す（合計 12、長さ 3）、3 を外す（合計 9、長さ <b>2</b>）。2 + 7 = 9：新しい最短区間です。', run: function (a) {
        swDraw(a, 5, 6, 2);
        setNote(a, 'tcodinginte-sw-n', 'green', '最短区間：5 時と 6 時、2 + 7 = 9。');
        a.flash('tcodinginte-sw-best');
      }, wait: 3400 },
      { line: [10, 14], say: '2 を外して最後の時間を足すと合計 8 で 9 未満。ループ終了：答えは <b>2</b> です。', run: function (a) {
        swDraw(a, 6, 7, 2);
        setNote(a, 'tcodinginte-sw-n', 'amber', 'これは値がすべて<b>正</b>のときだけ成り立ちます：広げれば合計が増え、縮めれば減る必要があるからです。負の数があるなら、代わりに累積和を使います。');
      }, wait: 3800 },
      { line: [4, 6], say: '各時間はウィンドウに 1 回入り、最大 1 回出るだけなので、仕事量は最大 2n 回の移動：O(n²) ではなく <b>O(n)</b> です。', run: function (a) {
        swDraw(a, 6, 7, 2, 'tcodinginte-sw-moral');
        setNote(a, 'tcodinginte-sw-n', 'green', '固定サイズのウィンドウ（例：「最良の 3 時間」）？ 各ステップで新しい要素を足し、一番古い要素を外します。');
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
    level: 'core', id: 'ci-hash-map', title: 'ハッシュマップ：見たものを覚えておく', pillar: 'ハッシュマップ', file: 'two_sum.py',
    tag: '辞書を使えば「もう一度リストを探す」が <b>O(1)</b> の検索に変わります。少しの<b>メモリ</b>で多くの<b>時間</b>を買う取引です。',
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
      I('tcodinginte-hm-hd', 60, 26, '注文金額（未ソート） · 目標 <b>15</b>', { cls: 'tcodinginte-title hidden' }) +
      row('tcodinginte-hm-row', HM_X, HM_Y, HM, true) +
      I('tcodinginte-hm-i', HM_X + 5, HM_Y + 64, 'i', { w: 40, cls: 'tcodinginte-ptr blue hidden' }) +
      I('tcodinginte-hm-ex', 70, 204, '–', { w: 320, cls: 'tcodinginte-ex hidden' }) +
      I('tcodinginte-hm-map', 520, 60, '<div class="hd">seen { 値: 位置 }</div>' +
        [8, 3, 11, 6].map(function (v, k) { return '<div class="tcodinginte-kv" id="tcodinginte-hm-m' + k + '"><span>' + v + '</span><i>→ ' + k + '</i></div>'; }).join(''),
        { w: 230, h: 222, cls: 'tcodinginte-panel hidden' }) +
      note('tcodinginte-hm-n', 60, 276, 400) +
      I('tcodinginte-hm-st', 470, 300, stat('検索回数', 'tcodinginte-hm-lk', '5', 'green') + stat('総当たりのペア数', 'tcodinginte-hm-bf', String(HM_PAIRS), 'gray'),
        { w: 310, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-hm-moral', '「必要なものはもう見た？」を O(1) で聞く'),
    steps: [
      { line: [10, 12], say: '6 つの注文金額が<b>順不同</b>で並んでいます。合計 15 になる 2 つの<b>位置</b>を返します。ソートすると位置がばらばらになり、全ペアを試すと O(n²) かかります。', run: function (a) {
        hmDraw(a, -1, -1, false);
        setNote(a, 'tcodinginte-hm-n', 'gray', '元の位置が必要なので、ソートしたコピーでの 2 ポインタは扱いにくいです。');
      }, wait: 3800 },
      { line: [2, 4], say: 'これまでに見た値の辞書を持ちます。各金額 x について、問いは 1 つだけ：<b>15 − x</b> はもう見たか？', run: function (a) {
        hmDraw(a, -1, 0, false);
        setNote(a, 'tcodinginte-hm-n', 'purple', '辞書は<b>値 → 位置</b>を対応付けます。最初は空です。');
      }, wait: 3400 },
      { line: [4, 7], say: 'x = 8 には 7 が必要。まだ見ていないので <b>8 → 0</b> を保存して次へ。', run: hmStep(0, '7 は辞書にありません。<b>8 → 0</b> を保存。'), wait: 3000 },
      { line: [4, 7], say: 'x = 3 には 12 が必要。未発見：<b>3 → 1</b> を保存。', run: hmStep(1, '12 は辞書にありません。<b>3 → 1</b> を保存。'), wait: 2800 },
      { line: [4, 7], say: 'x = 11 には 4 が必要。未発見：<b>11 → 2</b> を保存。', run: hmStep(2, '4 は辞書にありません。<b>11 → 2</b> を保存。'), wait: 2800 },
      { line: [4, 7], say: 'x = 6 には 9 が必要。9 は後で出てきますが、まだ見ていません：<b>6 → 3</b> を保存。', run: hmStep(3, '9 はまだ辞書にありません。<b>6 → 3</b> を保存。'), wait: 3000 },
      { line: [5, 6], say: 'x = 4 には <b>11</b> が必要で、11 は辞書の位置 2 にあります。答え：<b>(2, 4)</b>。11 + 4 = 15 だからです。', run: function (a) {
        hmDraw(a, 4, 4, true);
        setNote(a, 'tcodinginte-hm-n', 'green', '1 回の検索で発見：11 は位置 2 にあります。');
        a.flash('tcodinginte-hm-m2');
      }, wait: 3600 },
      { line: [3, 5], say: '1 回の走査で、各検索は平均 O(1)：時間 <b>O(n)</b>。代償は辞書のための O(n) の追加メモリです。', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st');
        setNote(a, 'tcodinginte-hm-n', 'green', '最大 15 回のペアチェックの代わりに 5 回の検索。注文が 100,000 件なら、約 50 億ペアの代わりに 100,000 回の検索です。');
      }, wait: 3800 },
      { line: [7], say: '各値はチェックの<b>後</b>に保存します。目標 16 で 8 が 1 つだけのとき、先に保存すると 8 を自分自身と誤ってペアにしてしまいます。', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st');
        setNote(a, 'tcodinginte-hm-n', 'amber', 'チェックしてから保存：要素が自分自身とペアになることはなく、[8, 8] のような重複も正しく扱えます。');
      }, wait: 3800 },
      { line: [2, 5], say: '同じ考え方で数を数え（<b>Counter</b>）、アナグラムをまとめ、重複を見つけられます：もう一度探しそうになったら、代わりに覚えておきましょう。', run: function (a) {
        hmDraw(a, 4, 4, true, 'tcodinginte-hm-st tcodinginte-hm-moral');
        setNote(a, 'tcodinginte-hm-n', 'green', 'ハッシュマップ = 見たものを覚え、O(1) で聞く。');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-two-pointers': {
      facts: [['2 ポインタ', 'リストの中を互いに近づく（または同じ方向に進む）2 つの添字'],
        ['前提条件', 'リストがソート済みなので、ポインタを動かすと和が決まった方向に変わる'],
        ['時間 / メモリ', '時間 O(n)、追加メモリ O(1)'],
        ['同じ方向に進む形', '遅いポインタと速いポインタ。例：その場で重複を取り除く']],
      pitfalls: ['未ソートのリストに使う：「小さすぎたら lo を動かす」理屈が成り立ちません。',
        'while lo <= hi と書き、要素を自分自身とペアにしてしまう。',
        '先にソートすると O(n log n) かかり、元の位置も失われることを忘れる。'],
      uses: ['すでにソートされた 2 つの価格表や時間帯を突き合わせる。',
        '2 つのソート済みストリームをマージする（マージソートのマージ手順）。',
        '3-sum 型の問題：要素を 1 つ固定し、残りで 2 ポインタを走らせる。'],
      interview: [{ q: 'なぜ 2 ポインタは多くのペアを安全に飛ばせるのですか？', a: 'リストがソート済みだからです。lo + hi が小さすぎるなら、lo と hi より小さい要素の和はさらに小さいので、lo はどの答えにも入らず捨てられます。和が大きすぎるときは同じ理屈で hi を捨てます。' },
        { q: '入力がソートされていません。ソートして 2 ポインタを使いますか、それともハッシュマップを使いますか？', a: 'ソート + 2 ポインタは時間 O(n log n)、追加メモリ O(1) ですが位置を失います。ハッシュマップは時間 O(n)、メモリ O(n) で位置を保てます。出力に何が必要か、n がどれくらい大きいかを確認します。' }]
    },
    'ci-sliding-window': {
      facts: [['ウィンドウ', '作り直す代わりに更新していく連続区間 [left, right]'],
        ['可変長ウィンドウ', '右に広げ、条件が成り立つ間は左から縮める'],
        ['固定長ウィンドウ', 'サイズ k：新しい要素を足し、k 個前の要素を外す'],
        ['コスト', 'O(n)：各要素は 1 回入り、最大 1 回出るだけ']],
      pitfalls: ['値が負になりうるのに使う：縮めても合計が減るとは限りません。その場合は累積和を使います。',
        '縮めるときに while ではなく if を使い、ウィンドウが十分に縮まらない。',
        '長さの 1 ずれ：正しくは right − left + 1。'],
      uses: ['同じ文字を含まない最長の部分文字列（ウィンドウ + set または dict）。',
        '監視ダッシュボードの移動平均やローリングエラー率。',
        '直近 N 秒のリクエスト数を数えるレートリミッター。'],
      interview: [{ q: 'スライディングウィンドウの問題はどう見抜きますか？', a: '連続した区間（部分文字列、部分配列、直近 N 分）について、ウィンドウを広げると一方向にだけ変わる条件のもとで、最長・最短・個数を問われているときです。' },
        { q: 'ネストした while ループがあるのに、なぜ O(n) のままなのですか？', a: 'left は前にしか進まないからです。全体を通して最大 n 回しか動かないので、内側の繰り返しは right ごとに n ではなく、合計で n になります。' }]
    },
    'ci-hash-map': {
      facts: [['dict / set', 'Python のハッシュテーブル：挿入と検索は平均 O(1)'],
        ['最悪の場合', '衝突が多いと 1 回の検索が O(n) になりえます。組み込み型ではまれです'],
        ['collections.Counter', '各要素が何回現れたかを数える dict'],
        ['トレードオフ', '2 重ループを避ける代わりに O(n) の追加メモリ']],
      pitfalls: ['チェックの前に保存し、要素が自分自身とペアになる。',
        'set や dict（O(1)）ではなくリストと「x in list」（O(n)）を使う。',
        '変更可能なリストをキーにする：代わりにタプルを使います。'],
      uses: ['データパイプラインでイベントを ID で重複排除する。',
        '単語、エラーコード、ユーザー操作を数える。',
        '計算済みの結果をキャッシュする（メモ化）。'],
      interview: [{ q: 'ハッシュマップ版 two-sum の時間・空間計算量は？', a: 'n 回の検索と挿入がそれぞれ平均 O(1) なので時間は平均 O(n)、辞書のための追加空間は O(n) です。' },
        { q: 'ここでハッシュマップを使わないのはどんなときですか？', a: 'メモリが非常に限られ、データがすでにソート済みのとき：2 ポインタなら時間 O(n)、追加メモリ O(1) です。' }]
    }
  });
})();
