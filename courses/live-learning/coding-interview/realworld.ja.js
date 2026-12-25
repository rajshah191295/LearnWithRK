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
    'ホテルの価格が<b>ソート済み</b>。予算にぴったり合う 2 つを探す。',
    'サポートチケットが 3 件未満の日が続いた最長の<b>連続</b>期間。',
    '路線図上の 2 つの駅の間の<b>最少</b>乗り換え回数。',
    'ライブ再生ログから再生回数<b>上位</b> 10 曲。',
    '10 円・50 円・100 円玉で 500 円を払う<b>方法の数</b>。',
    '締め切りの 6:00 までにキューを片付ける<b>最小</b>のサーバー台数。'
  ];
  var SP_B = ['動的計画法', '2 ポインタ', 'ヒープ', 'スライディングウィンドウ', '答えの二分探索', 'BFS'];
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
    level: 'pro', id: 'ci-spot-pattern', title: '問題文を読む：どのパターン？', pillar: 'パターンの見抜き方', file: 'suggest.py',
    tag: '面接の問題文がパターン名を言うことはめったにありません。<b>手がかりの言葉</b>を覚え、<b>入力の制約</b>を読みましょう。その 2 つで、まず何を試すべきかが分かります。',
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
      I('tcodinginte-sp-hd', 30, 14, '架空の面接の問題 6 つ · それぞれをパターンに対応付ける', { cls: 'tcodinginte-title hidden' }) +
      SP_P.map(function (p, i) { return I(spCards[i], 30, spY(i), '<span>' + p + '</span>', { w: 360, h: 40, cls: 'tcodinginte-prompt hidden' }); }).join('') +
      SP_B.map(function (b, i) { return I(spBins[i], 480, spY(i), '<span>' + b + '</span>', { w: 290, h: 40, cls: 'tcodinginte-bin hidden' }); }).join('') +
      I('tcodinginte-sp-lim', 30, 50, '<div class="hd">制約を読む：時間内にどれくらいの仕事が収まるか</div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 20</span><i>2ⁿ：全部分集合を試せる</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 3,000</span><i>n²：2 重ループで大丈夫</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 1,000,000</span><i>n log n か n：ソート、ハッシュマップ、ウィンドウ</i></div>' +
        '<div class="tcodinginte-kv"><span>n ≤ 10¹⁸</span><i>log n：二分探索か公式</i></div>', { w: 740, cls: 'tcodinginte-panel blue hidden' }) +
      note('tcodinginte-sp-n', 30, 334, 740) +
      moral('tcodinginte-sp-moral', '手がかりの言葉 + 入力の制約 = まず試すパターン'),
    steps: [
      { line: [0], say: '問題 6 つ、パターン 6 つ。問題文は「ヒープを使え」とは決して言わず、状況を説明します。<b>手がかり</b>を聞き取るのがあなたの仕事です。', run: function (a) {
        spDraw(a, 0, 'match');
        setNote(a, 'tcodinginte-sp-n', 'gray', '各問題を読んで考えましょう：入力はどんな形で、正確には何を問われているか？');
      }, wait: 3600 },
      { line: [2], say: '<b>ソート済み</b> + 目標の和になるペア：両端からの 2 ポインタ（または相手を二分探索）。', run: function (a) {
        spDraw(a, 1, 'match');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'ソート済みの入力は贈り物です：各ステップで半分や片端を捨てられます。');
      }, wait: 3200 },
      { line: [3, 4], say: '日々の<b>連続</b>期間は連続区間：スライディングウィンドウで広げて縮める。', run: function (a) {
        spDraw(a, 2, 'match');
        setNote(a, 'tcodinginte-sp-n', 'green', '連続、部分文字列、部分配列、「直近 N 分間」：ウィンドウを考えましょう。');
      }, wait: 3000 },
      { line: [5], say: 'どの乗り換えも同じ重みの<b>最少</b>乗り換え：駅のグラフで BFS。', run: function (a) {
        spDraw(a, 3, 'match');
        setNote(a, 'tcodinginte-sp-n', 'purple', '乗り換えごとにコスト（分、円）が違うなら、代わりにダイクストラ法です。');
      }, wait: 3200 },
      { line: [6], say: '終わりのないストリームから<b>上位 10 件</b>：サイズ 10 の最小ヒープ。', run: function (a) {
        spDraw(a, 4, 'match');
        setNote(a, 'tcodinginte-sp-n', 'amber', '上位 k 件、大きい順に k 個、近い順に k 個、頻度上位 k 個：ヒープ。');
      }, wait: 3000 },
      { line: [7], say: '金額を作る<b>方法の数</b>：金額ごとの動的計画法。', run: function (a) {
        spDraw(a, 5, 'match');
        setNote(a, 'tcodinginte-sp-n', 'red', '方法の数、最小コスト、最大値で選択肢が重なり合う：DP。');
      }, wait: 3000 },
      { line: [8], say: '締め切りに間に合う<b>最小</b>のサーバー台数：Yes/No のチェックで答えを二分探索。', run: function (a) {
        spDraw(a, 6, 'match');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'サーバーを増やして締め切りが厳しくなることはないので、チェックは単調です。');
      }, wait: 3400 },
      { line: [17], say: '次に<b>制約</b>を読みます。Python ではおおよそ 1 秒に 1,000 万回の単純な処理と見積もりましょう。n の大きさで必要な計算量が分かります。', run: function (a) {
        spDraw(a, 0, 'limits');
        setNote(a, 'tcodinginte-sp-n', 'blue', 'n = 100,000 なら O(n²) は 100 億ステップ：遅すぎます。O(n log n) 以下を目指しましょう。');
      }, wait: 4200 },
      { line: [13], say: 'どの手がかりも合わない？ <b>総当たり</b>を声に出して説明し、繰り返し作業を探しましょう：やり直している検索（ハッシュマップ）、再計算している部分解（DP）、利用できる順番（ソート）。', run: function (a) {
        spDraw(a, 6, 'match');
        setNote(a, 'tcodinginte-sp-n', 'amber', '手がかりの言葉は出発点であって、規則ではありません。「ソート済み」は二分探索を意味することもあります。その考えが本当に合うか確かめましょう。');
      }, wait: 4200 },
      { line: [10, 13], say: '少数のパターンで、よくある面接問題の大部分をカバーできます。個々の問題の答えを暗記するのではなく、パターンを見抜く練習をしましょう。', run: function (a) {
        spDraw(a, 6, 'match', 'tcodinginte-sp-moral');
        setNote(a, 'tcodinginte-sp-n', 'green', '練習問題を 1 つ解くたびに 1 行書きましょう：「手がかりは…、パターンは…」。');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The 45-minute interview ======================= */
  var IF_PH = [['確認', 5], ['例', 5], ['総当たり', 5], ['改善', 10], ['実装', 15], ['テスト', 5]];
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
    level: 'pro', id: 'ci-interview-flow', title: '45 分のコーディング面接の進め方', pillar: '面接', file: 'merge_slots.py',
    tag: '良い面接には型があります：<b>確認</b>、<b>例</b>、<b>総当たり</b>、<b>改善</b>、<b>実装</b>、<b>テスト</b>。時間を意図的に配分し、考えを声に出しましょう。',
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
      I('tcodinginte-if-hd', 40, 10, 'Hoshizora Pay（架空）での Aoi の面接 · 45 分', { cls: 'tcodinginte-title hidden' }) +
      (function () {
        var x = 40, h = '';
        IF_PH.forEach(function (p, i) { h += I(ifSeg[i], x, 38, '<b>' + p[0] + '</b><i>' + p[1] + ' min</i>', { w: p[1] * IF_PX - 4, h: 52, cls: 'tcodinginte-seg hidden' }); x += p[1] * IF_PX; });
        return h;
      })() +
      I('tcodinginte-if-l1', 20, 136, '入力', { w: 70, cls: 'tcodinginte-lab2 hidden' }) +
      IF_IN.map(function (s, i) { return I(ifIn[i], ifX(s[0]), 132 + i * 22, s[0] + '–' + s[1], { w: (s[1] - s[0]) * 5, h: 18, cls: 'tcodinginte-bar blue hidden' }); }).join('') +
      I('tcodinginte-if-l2', 20, 228, '出力', { w: 70, cls: 'tcodinginte-lab2 hidden' }) +
      IF_OUT.map(function (s, i) { return I(ifOut[i], ifX(s[0]), 226, s[0] + '–' + s[1], { w: (s[1] - s[0]) * 5, h: 22, cls: 'tcodinginte-bar green hidden' }); }).join('') +
      I('tcodinginte-if-ax', ifX(0), 254, ['9:00', '9:30', '10:00', '10:30', '11:00'].map(function (t, k) { return '<span style="left:' + (k * 150) + 'px">' + t + '</span>'; }).join(''), { w: 600, cls: 'tcodinginte-axis3 hidden' }) +
      I('tcodinginte-if-q', 40, 284, '<span id="tcodinginte-if-qt"></span>', { w: 350, cls: 'tcodinginte-bubble purple hidden' }) +
      I('tcodinginte-if-a', 410, 284, '<span id="tcodinginte-if-at"></span>', { w: 350, cls: 'tcodinginte-bubble green tcodinginte-me hidden' }) +
      moral('tcodinginte-if-moral', '確認、例、総当たり、改善、実装、テスト'),
    steps: [
      { line: [0], say: 'Aoi は架空の東京の決済会社で、バックエンド職の面接を受けます。問題は、重なり合う<b>会議の枠</b>をマージすること。持ち時間は 45 分です。', run: function (a) {
        ifDraw(a, 0, 0, false);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>9:00 からの分数で表した会議の枠が与えられます。重なっているものをマージしてください。');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>始める前に、いくつか質問してもよいですか？');
      }, wait: 3800 },
      { line: [1], say: '<b>確認（5 分）。</b>入力はソート済み？ 接している枠はマージする？ 空のリストは？ 答えの 1 つ 1 つが隠れた罠を取り除きます。', run: function (a) {
        ifDraw(a, 1, 0, false);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>ソートはされていません。30–60 と 60–90 のように接している枠はマージしてください。');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>空のリストなら空のリストを返すのですね。分かりました。');
      }, wait: 3800 },
      { line: [2], say: '<b>例（5 分）。</b>コードを書く前に、例を 1 つ手で解き、期待する出力について合意します。', run: function (a) {
        ifDraw(a, 2, 1, false);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>はい、その出力で合っています。');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>0–30 と 20–50 は重なるので 0–50。60–90 と 90–100 は接しているので 60–100 です。');
      }, wait: 3800 },
      { line: [3], say: '<b>総当たり（5 分）。</b>単純な考えとそのコストを述べますが、コードにはしません：重なるペアをマージして繰り返す、O(n²) 以上。', run: function (a) {
        ifDraw(a, 3, 1, false);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>それで動きますね。もっと良くできますか？');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>重なる枠がリスト内で離れていることがあるので、全ペアの比較は遅いです。');
      }, wait: 3800 },
      { line: [4, 7], say: '<b>改善（10 分）。</b>開始時刻でソートします。すると今のグループと重なる枠は必ずその直後に来るので、1 回の走査で済みます：<b>O(n log n)</b>。', run: function (a) {
        ifDraw(a, 4, 1, true);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>なぜソートが役に立つのですか？');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>ソートした後は、枠が重なりうるのは直前のグループだけになるからです。');
      }, wait: 4000 },
      { line: [5, 12], say: '<b>実装（15 分）。</b>ループは 1 つ：枠が最後のグループの終わりより前に始まるならグループを伸ばし、そうでなければ新しいグループを始めます。2 つのグループが現れます。', run: function (a) {
        ifDraw(a, 5, 2, true);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>8 行目を説明してください。');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>start ≤ 最後の終わり は重なりか接しているという意味なので、max() で終わりを伸ばします。');
      }, wait: 4000 },
      { line: [13, 15], say: '<b>テスト（5 分）。</b>例を実行し、次に境界ケース：空のリスト、枠が 1 つ、別の枠の<b>中にある</b>枠（0–100 と 10–20）、接している枠。', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>0–100 と 10–20 だとどうなりますか？');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>max(100, 20) で 100 が残るので、結果は 0–100 だけです。だから max() を使いました。');
      }, wait: 4000 },
      { line: [4, 12], say: '最後にコストを述べます：ソートで時間 <b>O(n log n)</b>、出力に O(n)。枠が 1 つずつ届く場合など、対応できる発展問題にも触れましょう。', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>計算量は？');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>ソートがあるので時間は O(n log n)、結果のために空間は O(n) です。');
      }, wait: 3800 },
      { line: [1, 3], say: '日本では多くのテック企業がまず<b>オンラインのコーディングテスト</b>を課し、面接は日本語でも英語でも行われることがあります。どちらにせよ、考え方を分かりやすく説明することは最終的なコードと同じくらい重視されます。', run: function (a) {
        ifDraw(a, 6, 2, true);
        a.text('tcodinginte-if-qt', '<b>面接官：</b>日本語でも説明できますか？');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>各パターンを両方の言語で言えるように練習しましょう：ソート、二分探索、動的計画法。');
      }, wait: 4200 },
      { line: [0, 15], say: '行き詰まった？ 何を試しているかを話し、ヒントを求めましょう。面接官が評価するのは答えだけでなく<b>コミュニケーション</b>です。本当のミスは沈黙です。', run: function (a) {
        ifDraw(a, 6, 2, true, 'tcodinginte-if-moral');
        a.text('tcodinginte-if-qt', '<b>面接官：</b>ありがとうございます。最初から最後まで分かりやすかったです。');
        a.text('tcodinginte-if-at', '<b>Aoi：</b>ありがとうございます。1 つ質問させてください。チームではどのようにコードレビューをしていますか？');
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
    level: 'pro', id: 'ci-rate-limiter', title: '本番でのスライディングウィンドウ：レートリミッター', pillar: '仕事の現場', file: 'rate_limit.py',
    tag: '面接のパターンは実際のシステムにも現れます。時間軸上の<b>スライディングウィンドウ</b>と <b>deque</b> で、ユーザーごとのリクエストを 1 回あたり O(1) で制限し、現実にありそうな障害を解決しました。',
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
      I('tcodinginte-rl-hd', 40, 14, 'Naniwa Tix（架空） · チケット API · ユーザー 1 人 · <b>10 秒</b>あたり <b>3</b> 回まで', { cls: 'tcodinginte-title hidden' }) +
      I('tcodinginte-rl-inc', 470, 170, '<div class="hd">10:00 の販売開始時の障害</div><div class="tcodinginte-kv"><span>p99 レイテンシ</span><i>40 ms → 900 ms</i></div>' +
        '<div class="tcodinginte-kv"><span>原因</span><i>リミッターが全履歴を走査</i></div>', { w: 300, cls: 'tcodinginte-panel red hidden' }) +
      I('tcodinginte-rl-win', rlX(-9) + 17, 96, '', { w: 60, cls: 'tcodinginte-win hidden' }) +
      I('tcodinginte-rl-ax', rlX(0), 152, range(5).map(function (k) { return '<span style="left:' + (k * 150) + 'px">' + (k * 5) + ' s</span>'; }).join(''), { w: 660, cls: 'tcodinginte-axis3 hidden' }) +
      RL_T.map(function (t, i) { return I(rlDots[i], rlX(t) - 16, 106, String(t), { w: 32, h: 32, cls: 'tcodinginte-dot hidden' }); }).join('') +
      I('tcodinginte-rl-log', 40, 190, '<div class="hd">ログ（deque）、左が最も古い</div><div class="row" id="tcodinginte-rl-logv"></div>', { w: 400, h: 84, cls: 'tcodinginte-panel green hidden' }) +
      note('tcodinginte-rl-n', 40, 290, 720) +
      I('tcodinginte-rl-st', 470, 196, stat('受付', 'tcodinginte-rl-ok', '6', 'green') + stat('拒否（429）', 'tcodinginte-rl-ng', '2', 'red'), { w: 300, cls: 'tcodinginte-stats hidden' }) +
      moral('tcodinginte-rl-moral', '各タイムスタンプは 1 回入って 1 回出る：償却 O(1)'),
    steps: [
      { line: [16], say: '架空の大阪のチケット販売スタートアップが、人気コンサートのチケットを 10:00 に発売します。1 分もしないうちに API のレイテンシが 40 ms から <b>900 ms</b> に跳ね上がりました。プロファイラーが指したのは<b>レートリミッター</b>です。', run: function (a) {
        rlDraw(a, -1, 'tcodinginte-rl-inc');
        setNote(a, 'tcodinginte-rl-n', 'red', '古いコードはこれまでの全リクエストを保持し、呼び出しのたびに直近のものを数えていました。忙しいユーザーほど、すべての呼び出しが遅くなります。');
      }, wait: 4200 },
      { line: [1, 2], say: '規則：ユーザーごとに<b>どの 10 秒間でも 3 回まで</b>。これはリクエストのたびに前へ進む、時間軸上のウィンドウです。', run: function (a) {
        rlDraw(a, -1);
        setNote(a, 'tcodinginte-rl-n', 'gray', '手がかり：「直近 N 秒間」。時間を軸にしたスライディングウィンドウです。');
      }, wait: 3600 },
      { line: [8, 10], say: '1、2、4 秒のリクエスト：ウィンドウ内は 3 件未満なので、それぞれ受け付けて deque に追加します。', run: function (a) {
        rlDraw(a, 2);
        setNote(a, 'tcodinginte-rl-n', 'green', 'deque には 1, 2, 4：ちょうど上限です。');
      }, wait: 3400 },
      { line: [6, 11], say: '9 秒では、まだ何もウィンドウから出ておらず（ウィンドウは 0〜9）、中にすでに 3 件あります：<b>429 で拒否</b>。', run: function (a) {
        rlDraw(a, 3);
        setNote(a, 'tcodinginte-rl-n', 'red', '拒否したリクエストはログに加えないので、今後の枠を消費しません。');
      }, wait: 3600 },
      { line: [6, 7, 9], say: '11 秒ではウィンドウは (1, 11]。1 秒のリクエストが deque の先頭から<b>出ていき</b>、空きができます：11 を受け付け。', run: function (a) {
        rlDraw(a, 4);
        setNote(a, 'tcodinginte-rl-n', 'green', 'popleft() は期限切れのタイムスタンプを先頭から O(1) で取り除きます。');
      }, wait: 3600 },
      { line: [6, 11], say: '12 秒では 2 が出ていく：受け付け。13 秒では何も期限切れにならず（4 はまだ中）、ウィンドウは満杯：<b>拒否</b>。', run: function (a) {
        rlDraw(a, 6);
        setNote(a, 'tcodinginte-rl-n', 'red', 'ウィンドウ (3, 13] には 4、11、12：上限に達しています。');
      }, wait: 3600 },
      { line: [6, 7, 9], say: '21 秒では 4 と 11 が両方出ていきます。受け付け。合計 <b>6 件受付</b>、<b>2 件拒否</b>。', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'green', 'deque がユーザーごとに持つタイムスタンプは 3 件以下です。');
      }, wait: 3600 },
      { line: [6, 9], say: '各タイムスタンプは 1 回追加され、最大 1 回取り出されるだけ：1 回の呼び出しあたり<b>償却 O(1)</b>、ユーザーごとに保存するのは最大 3 件。修正後、レイテンシは正常に戻りました。', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'green', '面接のパターン（ウィンドウ + deque）が、そのまま本番の修正になりました。古い版は 1 回あたり O(履歴) でした。');
      }, wait: 4000 },
      { line: [2, 3], say: '議論すべきトレードオフ：<b>固定ウィンドウカウンター</b>は安価ですが、ウィンドウの境目で最大 2 倍のバーストを通してしまいます。<b>トークンバケット</b>は制御されたバーストを許します。サーバーが多数あるなら、状態は共有ストアに置く必要があります。', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st');
        setNote(a, 'tcodinginte-rl-n', 'amber', '固定ウィンドウ：9.9 秒に 3 件、10.1 秒にさらに 3 件がすべて通り、0.2 秒で 6 件になります。');
      }, wait: 4400 },
      { line: [0, 11], say: '仕事では、パターンがラベル付きでやって来ることはめったにありません。「10 秒あたり」にウィンドウを、「売れ筋上位」にヒープを、「何ホップ」に BFS を見抜きましょう。', run: function (a) {
        rlDraw(a, 7, 'tcodinginte-rl-st tcodinginte-rl-moral');
        setNote(a, 'tcodinginte-rl-n', 'green', '障害後のメモ：次の大型販売の前に、非常に忙しいユーザー 1 人での負荷テストを追加する。');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ci-spot-pattern': {
      facts: [['手がかりの言葉', 'パターンを示唆する問題文中の言葉：ソート済み、連続、最少、上位 k 件'],
        ['制約', '入力の制約から、必要な計算量が分かる'],
        ['目安', 'Python：おおよそ 1 秒に 10⁷ 回の単純な処理と見積もる。コンパイル言語ならもっと多い'],
        ['代替策', 'まず総当たり、それから繰り返し作業を取り除く']],
      pitfalls: ['1 つの言葉だけでパターンに飛びつき、問題に合うか確かめない。',
        '制約を無視して、n = 100,000 に O(n²) の解法を書く。',
        '背後にあるパターンではなく、個々の問題の答えを暗記する。'],
      uses: ['仕事でチケットを読み、「これは上位 k 件の問題だ」と見抜く。',
        'アルゴリズムを選ぶ前に、バッチ処理が終わるかどうかを見積もる。',
        '設計上の選択をチームメイトに一文で説明する。'],
      interview: [{ q: '知らない問題のとき、どう始めますか？', a: '問題を言い直し、小さな例を手で解き、総当たりとそのコストを説明してから、繰り返し作業を探します：キャッシュできる検索、保存できる小問題、ソートに使える順番。' },
        { q: 'n は最大 200,000 です。どの計算量を目指しますか？', a: 'O(n log n) 以下です。O(n²) は約 400 億ステップで、どの言語でも遅すぎます。' }]
    },
    'ci-interview-flow': {
      facts: [['確認', '入力の順番、サイズ、重複、境界ケース、正確な出力を質問する'],
        ['考えを声に出す', '何を試していて、なぜそうするのかを話し、面接官がついて来て助けられるようにする'],
        ['まず総当たり', 'コストとともに述べた、遅くても正しい考えが、改善の基準になる'],
        ['テスト', '例を実行し、次に空・1 件・重複・極端な入力を試す']],
      pitfalls: ['すぐにコードを書き始め、間違った問題を解く。',
        '長い沈黙：面接官は聞こえないものを評価できません。',
        'テストを飛ばし、1 ずれのバグを面接官に見つけさせる。'],
      uses: ['同じ手順は、仕事での設計の議論やペアプログラミングにも使えます。',
        '確認の質問は、実際のチケットでも手戻りを防ぎます。',
        '日本のバイリンガルなチームでは、議論の途中で日本語と英語を切り替えることがよくあります。'],
      interview: [{ q: '最初の 5 分で何をすべきですか？', a: '問題を言い直し、入力のサイズ・順番・重複・境界ケースを質問し、期待する出力付きの例を 1 つ合意します。' },
        { q: '最適解が見つからなかったら？', a: '正しい総当たりをきれいに書き、そのコストを述べ、繰り返し作業がどこにあり、どう取り除くかを説明します。未完成の巧妙な解より、動いてよく説明された答えの方が勝ります。' }]
    },
    'ci-rate-limiter': {
      facts: [['スライディングウィンドウ・ログ', '最近のタイムスタンプを保存し、期限切れのものを先頭から捨てる'],
        ['deque', 'collections.deque：append と popleft が O(1)'],
        ['HTTP 429', 'ステータスコード「Too Many Requests」。Retry-After ヘッダーが付くことが多い'],
        ['トークンバケット', 'トークンが一定の速さで補充され、リクエストごとに 1 つ消費する。短いバーストを許す']],
      pitfalls: ['リクエスト履歴をすべて保持し、呼び出しのたびに走査する。',
        '拒否したリクエストをログに加え、ユーザーを長く締め出してしまう。',
        'トラフィックが多数のサーバーに分散しているのに、リミッターの状態を 1 台のサーバーのメモリに置く。'],
      uses: ['ログイン用エンドポイントをパスワードの総当たりから守る。',
        '公開 API の公平な利用制限。',
        'チケットや製品の発売時のトラフィック急増をならす。'],
      interview: [{ q: 'スライディングウィンドウ・ログと固定ウィンドウカウンター、どちらにしますか？', a: 'ログは正確ですが、ユーザーごとに最大 LIMIT 個のタイムスタンプを保存します。固定ウィンドウカウンターはユーザーごとに数値 1 つで済みますが、ウィンドウの境目付近で上限の最大 2 倍まで通してしまうことがあります。スライディングウィンドウ・カウンターは、2 つの固定ウィンドウを組み合わせた折衷案です。' },
        { q: 'これを 20 台のサーバーで動かすにはどうしますか？', a: '状態をインメモリのキーバリューデータベースなどの高速な共有ストアに置き、ユーザーごとにアトミックに更新し、キーに有効期限を付けて、使われていないユーザーにはコストがかからないようにします。' }]
    }
  });
})();
