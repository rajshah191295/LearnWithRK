/* C# & .NET track: Intermediate lessons (level 'mid'). Uses the stage kit window.CSD from core.js.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in the Japanese copy.
 * Every class and id starts with tcsharpdotn-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.CSD, I = K.I, P = K.P, esc = K.esc;
  var S = [];

  /* ======================= 4. LINQ pipeline ======================= */
  var O4 = [[1, 'Tokyo', 2500, true], [2, 'Osaka', 1200, false], [3, 'Tokyo', 4800, true], [4, 'Fukuoka', 3900, true], [5, 'Tokyo', 700, false]];
  var W4 = O4.map(function (o, i) { return i; }).filter(function (i) { return O4[i][3] && O4[i][1] === 'Tokyo'; });
  var S4 = W4.slice().sort(function (x, y) { return O4[y][2] - O4[x][2]; });
  var SUM4 = O4.filter(function (o) { return o[3]; }).reduce(function (s, o) { return s + o[2]; }, 0);
  if (W4.join() !== '0,2' || S4.join() !== '2,0' || SUM4 !== 11200) throw new Error('linq-pipeline: data');
  var C4 = { code: {
    row: O4.map(function (o) { return '#' + o[0] + ' ' + o[1] + ' ' + o[2] + (o[3] ? ' \u2713' : ' \u2717'); }),
    sel: O4.map(function (o) { return '#' + o[0] + ': ' + o[2] + ' yen'; }),
    h: ['orders', '.Where(...)', '.OrderByDescending(...)', '.Select(...)'],
    sum: '.Where(o => o.Paid).Sum(o => o.Total)  =  ' + SUM4,
    q: 'from o in orders\nwhere o.Paid && o.City == "Tokyo"\norderby o.Total descending\nselect $"#{o.Id}: {o.Total} yen";'
  } };
  var X4 = [20, 210, 400, 590], Y4 = function (j) { return 66 + j * 44; };
  var R4 = function (a, k) {
    [0, 1, 2, 3].forEach(function (c) { K.on(a, 'l4h' + c, k <= 5 && k >= c); });
    O4.forEach(function (o, i) {
      var id = 'l4r' + i, col = 0, slot = i, kept = W4.indexOf(i) >= 0, paid = o[3];
      if (k >= 1 && k <= 5 && kept) { col = k === 1 ? 1 : k === 2 ? 2 : 3; slot = k === 1 ? W4.indexOf(i) : S4.indexOf(i); }
      K.on(a, id, true);
      K.mv(a, id, X4[col], Y4(slot));
      K.ctxt(a, id, col === 3 ? C4.code.sel[i] : C4.code.row[i]);
      K.cls(a, id, 'off', (k >= 1 && k <= 5 && !kept) || (k >= 6 && !paid));
      K.tone(a, id, (k >= 3 && k <= 5 && kept) || (k >= 6 && paid) ? 'green' : 'blue');
    });
    K.on(a, 'l4list', k >= 4 && k <= 5);
    K.on(a, 'l4def', k === 4);
    K.on(a, 'l4lam', k === 5);
    K.on(a, 'l4sum', k >= 6);
    K.cls(a, 'l4sum', 'hot', k === 6);
    K.on(a, 'l4q', k === 7);
    K.on(a, 'l4moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'linq-pipeline', title: 'LINQ：絞り込み、並べ替え、整形', pillar: 'LINQ', file: 'Orders.cs',
    tag: '<b>LINQ</b> はどんなコレクションにも小さなステップ（Where、OrderBy、Select、Sum）をつなげ、結果を求めたときにだけ実行します。',
    code: [
      'record Order(int Id, string City, decimal Total, bool Paid);',
      'var orders = new List<Order> {',
      '    new(1, "Tokyo",   2500m, true),',
      '    new(2, "Osaka",   1200m, false),',
      '    new(3, "Tokyo",   4800m, true),',
      '    new(4, "Fukuoka", 3900m, true),',
      '    new(5, "Tokyo",    700m, false),',
      '};',
      'var paidTokyo = orders',
      '    .Where(o => o.Paid && o.City == "Tokyo")',
      '    .OrderByDescending(o => o.Total)',
      '    .Select(o => $"#{o.Id}: {o.Total} yen")',
      '    .ToList();          // runs the query now',
      '// ["#3: 4800 yen", "#1: 2500 yen"]',
      '',
      'decimal paidSum = orders.Where(o => o.Paid).Sum(o => o.Total);  // 11200'
    ].join('\n'),
    html:
      C4.code.h.map(function (h, c) { return K.label('l4h' + c, X4[c] + 4, 34, '<b>' + esc(h) + '</b>'); }).join('') +
      I(P + 'l4list', X4[3] - 10, Y4(0) - 10, '<div class="' + P + 'rl" style="position:absolute;bottom:6px;left:10px">ToList() &rarr; List&lt;string&gt;</div>', { w: 180, h: 120, cls: P + 'region hidden' }) +
      O4.map(function (o, i) { return I(P + 'l4r' + i, X4[0], Y4(i), '', { w: 160, cls: 'card blue hidden ' + P + 'row' }); }).join('') +
      K.note('l4def', 20, 300, 560, '<b>ToList()</b>（または foreach、Count、Sum）が動くまで、何も起きていません。チェーンは<b>レシピ</b>にすぎません。これが遅延実行です。', 'amber') +
      K.note('l4lam', 20, 300, 560, '<b>o =&gt; o.Paid</b> はラムダ、つまり小さな関数です。Where は注文ごとにそれを呼び、true を返したものを残します。', 'blue') +
      K.chip('l4sum', X4[1], 140, esc(C4.code.sum), 'green') +
      K.box('l4q', 400, 250, 380, K.hd('クエリ構文：同じクエリ') + K.code(C4.code.q), 'purple') +
      K.moral('l4moral', '小さなステップをつなぐ：早めに絞り、最後に整え、1 回だけ実行'),
    steps: K.steps(R4, [
      [[0, 1, 2, 3, 4, 5, 6, 7], '<b>List&lt;Order&gt;</b> に注文が 5 件。LINQ はループできるものなら何にでも使えます：リスト、配列、データベースのテーブルまで。'],
      [[9], '<b>Where</b> は条件を満たす注文だけを残します：支払済みで東京。5 件中 2 件が残ります。', 3600],
      [[10], '<b>OrderByDescending</b> は Total の大きい順に並べます：#3（4800）が #1（2500）より前に来ます。'],
      [[11], '<b>Select</b> は各項目を新しい形に整えます。ここでは表示用の文字列です。'],
      [[12, 13], '<b>ToList()</b> がチェーン全体を 1 回実行し、結果を保存します。それまで LINQ は作業を記述しているだけです。', 3800, 'l4list'],
      [[9], '各ステップは<b>ラムダ</b>を受け取ります。コンパイラーが型をチェックするので、o は Order であり、o.Totl はコンパイルできません。'],
      [[15], '<b>Sum</b> はすぐに実行され、1 つの数を返します：支払済みの注文 2500 + 4800 + 3900 = <b>11200</b>。', 3800, 'l4sum'],
      [[8, 9, 10, 11], '同じクエリは<b>クエリ構文</b>でも書けます。どちらも同じメソッド呼び出しにコンパイルされ、多くのチームはメソッド形式を使います。'],
      [[8], '先に絞り込めば後のステップが扱う項目が減ります。ToList() はループの中ではなく 1 回だけ呼びましょう。', 3400]
    ])
  });

  /* ======================= 5. Generics, List and Dictionary ======================= */
  var SK5 = ['TEA-01', 'TEA-02', 'CUP-07', 'POT-03'], ADD5 = 'CUP-09';
  var ST5 = { 'TEA-01': 40, 'TEA-02': 0, 'CUP-07': 12, 'POT-03': 5 };
  var CHK5 = SK5.indexOf('POT-03') + 1;
  if (CHK5 !== 4 || ST5['POT-03'] !== 5 || ('CUP-09' in ST5)) throw new Error('collections-generics: data');
  var C5 = { code: {
    keys: Object.keys(ST5), vals: Object.keys(ST5).map(function (k) { return String(ST5[k]); }),
    dict: 'Dictionary<string, int> stock', list: 'List<string> skus',
    cnt4: 'Count = 4', cnt5: 'Count = 5',
    l1: 'stock["POT-03"]', l2: 'hash("POT-03") -> bucket', l3: '= 5',
    t1: 'TryGetValue("CUP-09", out var n)', t3: '-> false',
    err: "skus.Add(42);\nerror CS1503: Argument 1: cannot convert from 'int' to 'string'",
    cmp: ['List<T>', 'Dictionary<K,V>', 'HashSet<T>']
  } };
  var CMP5 = ['順序あり、インデックス指定。Contains は走査', 'キーから値へ。高速な検索', '重複なし。Contains が高速'];
  var R5 = function (a, k) {
    K.on(a, 'l5lab', true);
    [0, 1, 2, 3].forEach(function (i) { K.on(a, 'l5c' + i, true); K.cls(a, 'l5c' + i, 'hot', k === 2); K.tone(a, 'l5c' + i, k === 2 && i === 3 ? 'green' : 'blue'); });
    K.on(a, 'l5c4', k >= 1); K.cls(a, 'l5c4', 'hot', k === 1);
    K.on(a, 'l5cnt', true); K.ctxt(a, 'l5cnt', k >= 1 ? C5.code.cnt5 : C5.code.cnt4);
    K.on(a, 'l5chk', k === 2);
    K.on(a, 'l5dict', k >= 3);
    [0, 1, 2, 3].forEach(function (i) { K.cls(a, 'l5d' + i, 'fok', k === 4 && i === 3); });
    var look = k === 4 || k === 5;
    K.on(a, 'l5k1 l5k2 l5k3', look);
    K.ctxt(a, 'l5k1', k === 5 ? C5.code.t1 : C5.code.l1);
    if (k === 5) K.txt(a, 'l5k2', 'そのキーはない'); else K.ctxt(a, 'l5k2', C5.code.l2);
    K.ctxt(a, 'l5k3', k === 5 ? C5.code.t3 : C5.code.l3);
    K.tone(a, 'l5k3', k === 5 ? 'amber' : 'green');
    K.on(a, 'l5thr', k === 5);
    K.on(a, 'l5err', k === 6);
    K.on(a, 'l5cmp', k >= 7);
    K.on(a, 'l5moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'collections-generics', title: 'ジェネリック：List と Dictionary', pillar: 'コレクション', file: 'Stock.cs',
    tag: '<b>ジェネリック</b>コレクションは 1 つの型だけを持ち、コンパイラーがチェックします。<b>List</b> は走査して探し、<b>Dictionary</b> はキーへ直接飛びます。',
    code: [
      'var skus = new List<string> { "TEA-01", "TEA-02", "CUP-07", "POT-03" };',
      'skus.Add("CUP-09");                  // Count = 5',
      'bool has = skus.Contains("POT-03");  // checks items one by one: 4',
      '',
      'var stock = new Dictionary<string, int> {',
      '    ["TEA-01"] = 40, ["TEA-02"] = 0, ["CUP-07"] = 12, ["POT-03"] = 5',
      '};',
      'int pots = stock["POT-03"];          // 5: hash lookup, no scan',
      '',
      'if (stock.TryGetValue("CUP-09", out var n)) { /* found */ }',
      '// stock["CUP-09"] would throw KeyNotFoundException',
      '',
      'skus.Add(42);',
      "// error CS1503: cannot convert from 'int' to 'string'"
    ].join('\n'),
    html:
      K.label('l5lab', 20, 22, '<b>' + esc(C5.code.list) + '</b>') +
      SK5.concat([ADD5]).map(function (s, i) { return K.cell('l5c' + i, 20 + i * 112, 48, 104, 48, esc(s) + '<small>[' + i + ']</small>', 'blue'); }).join('') +
      K.chip('l5cnt', 600, 50, '', 'gray') +
      K.chip('l5chk', 600, 92, 'チェック数： ' + CHK5, 'amber') +
      K.box('l5dict', 20, 150, 330, K.hd(esc(C5.code.dict)) + C5.code.keys.map(function (key, i) { return K.field('l5d' + i, esc(key), C5.code.vals[i]); }).join(''), 'purple') +
      K.chip('l5k1', 390, 160, '', 'gray') + K.chip('l5k2', 390, 206, '', 'gray') + K.chip('l5k3', 390, 252, '', 'green') +
      K.note('l5thr', 390, 300, 390, 'インデクサー <b>stock["CUP-09"]</b> は KeyNotFoundException を投げます。TryGetValue は false を返すだけです。', 'red') +
      K.note('l5err', 390, 160, 390, '<div class="' + P + 'code">' + esc(C5.code.err).replace('\n', '<br>') + '</div>', 'red') +
      K.box('l5cmp', 390, 150, 390, K.hd('どう探すかで選ぶ') + C5.code.cmp.map(function (r, i) { return K.field('l5m' + i, esc(r), CMP5[i]); }).join(''), 'blue', P + 'sm') +
      K.moral('l5moral', 'どう探すかでコレクションを選ぶ'),
    steps: K.steps(R5, [
      [[0], '<b>List&lt;string&gt;</b> はジェネリック型です。&lt;string&gt; はすべての項目が string であることを示します。項目は順序を保ち、インデックスを持ちます。'],
      [[1], '<b>Add</b> は末尾に項目を追加し、リストは自動で大きくなります。Count は 5 になりました。', 3200, 'l5cnt'],
      [[2], '<b>Contains</b> はリストを 1 つずつたどります。POT-03 を見つけるには <b>4</b> 回のチェックが必要で、10 万件のリストなら 10 万回かかることもあります。', 3800, 'l5chk'],
      [[4, 5, 6], '<b>Dictionary&lt;string, int&gt;</b> は各キー（SKU）を値（在庫数）に対応付けます。', 3400, 'l5dict'],
      [[7], 'キーの検索はキーをハッシュしてバケットに飛ぶので、キーが 4 個でも 400 万個でもほぼ同じ速さです。', 3800, 'l5k3'],
      [[9, 10], 'キーがない場合：インデクサーは例外を投げますが、<b>TryGetValue</b> は false を返して処理を続けさせます。', 3800, 'l5thr'],
      [[12, 13], 'ジェネリックはコンパイル時にチェックされます。List&lt;string&gt; に int を追加するとエラー <b>CS1503</b> になり、実行時に驚くことはありません。', 3800, 'l5err'],
      [[0, 4], '順序のある項目には List、キーで探すなら Dictionary、重複のない項目で「含まれる？」を調べるなら HashSet。'],
      [[7], '遅いプログラムの多くは、ループの中で List を検索しているだけです。1 回作った Dictionary で直ります。', 3400]
    ])
  });

  /* ======================= 6. Async and await ======================= */
  var D6 = [300, 200, 400], N6 = [18, 240, 7];
  var SEQ6 = D6[0] + D6[1] + D6[2], PAR6 = Math.max.apply(null, D6), PX6 = 0.6, X06 = 200;
  if (SEQ6 !== 900 || PAR6 !== 400 || SEQ6 - PAR6 !== 500) throw new Error('async-await: data');
  var C6 = { code: {
    m: ['GetOrdersAsync  ' + D6[0] + ' ms', 'GetStockAsync  ' + D6[1] + ' ms', 'GetReviewsAsync  ' + D6[2] + ' ms'],
    b: ['orders ' + D6[0], 'stock ' + D6[1], 'reviews ' + D6[2]],
    seq: SEQ6 + ' ms', par: PAR6 + ' ms', save: '-' + (SEQ6 - PAR6) + ' ms',
    out: N6[0] + ' orders, ' + N6[1] + ' in stock, ' + N6[2] + ' reviews',
    ticks: [0, 300, 600, 900]
  } };
  var start6 = [0, D6[0], D6[0] + D6[1]];
  var R6 = function (a, k) {
    [0, 1, 2].forEach(function (i) { K.on(a, 'l6m' + i, true); K.cls(a, 'l6m' + i, 'hot', k === 0); });
    K.on(a, 'l6la', k >= 1);
    K.on(a, 'l6s0', k >= 1); K.on(a, 'l6s1 l6s2', k >= 2);
    K.on(a, 'l6seq', k >= 2);
    [0, 1, 2, 3].forEach(function (i) { K.on(a, 'l6t' + i, k >= 2); });
    K.on(a, 'l6lane', k >= 3); K.cls(a, 'l6lane', 'hot', k === 3);
    K.on(a, 'l6lb l6p0 l6p1 l6p2', k >= 4);
    K.on(a, 'l6end l6par l6save', k >= 5);
    K.cls(a, 'l6save', 'hot', k === 5);
    K.on(a, 'l6out', k === 6);
    K.on(a, 'l6blk', k >= 7);
    K.on(a, 'l6moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'async-await', title: 'async と await', pillar: '非同期', file: 'Dashboard.cs',
    tag: '<b>await</b> はスレッドを占有せずに遅い I/O を待ち、<b>Task.WhenAll</b> は独立した呼び出しを同時に動かします。',
    code: [
      'async Task<int> GetOrdersAsync()  { await Task.Delay(300); return 18; }',
      'async Task<int> GetStockAsync()   { await Task.Delay(200); return 240; }',
      'async Task<int> GetReviewsAsync() { await Task.Delay(400); return 7; }',
      '',
      '// one after another: 300 + 200 + 400 = 900 ms',
      'int o = await GetOrdersAsync();',
      'int s = await GetStockAsync();',
      'int r = await GetReviewsAsync();',
      '',
      '// all at once: about max(300, 200, 400) = 400 ms',
      'Task<int> to = GetOrdersAsync(), ts = GetStockAsync(), tr = GetReviewsAsync();',
      'await Task.WhenAll(to, ts, tr);',
      'Console.WriteLine($"{await to} orders, {await ts} in stock, {await tr} reviews");',
      '',
      '// never block on a task: .Result or .Wait() holds the thread'
    ].join('\n'),
    html:
      C6.code.m.map(function (m, i) { return K.chip('l6m' + i, 20 + i * 255, 16, esc(m), 'purple'); }).join('') +
      K.label('l6la', 20, 70, '<b>await を 1 つずつ</b>') +
      C6.code.b.map(function (b, i) { return K.bar('l6s' + i, X06 + start6[i] * PX6, 64, D6[i] * PX6, 30, esc(b), 'red'); }).join('') +
      K.chip('l6seq', 20, 96, esc(C6.code.seq), 'red') +
      K.bar('l6lane', X06, 102, SEQ6 * PX6, 24, '待つ間スレッドは空き、ほかの仕事をする', 'green') +
      C6.code.ticks.map(function (t, i) { return I(P + 'l6t' + i, X06 + t * PX6, 138, t + ' ms', { h: 18, cls: P + 'tick hidden' }); }).join('') +
      K.label('l6lb', 20, 190, '<b>Task.WhenAll</b>') +
      C6.code.b.map(function (b, i) { return K.bar('l6p' + i, X06, 180 + i * 34, D6[i] * PX6, 28, esc(b), 'green'); }).join('') +
      I(P + 'l6end', X06 + PAR6 * PX6, 172, '', { w: 2, h: 112, cls: 'hidden', style: 'border-left:2px dashed var(--amber)' }) +
      K.chip('l6par', 20, 218, esc(C6.code.par), 'green') +
      K.chip('l6save', 20, 256, esc(C6.code.save), 'amber') +
      K.chip('l6out', X06, 310, esc(C6.code.out), 'blue') +
      K.note('l6blk', X06, 300, 560, '未完了のタスクに <b>.Result</b> や <b>.Wait()</b> を使うとスレッドがブロックされます。Web サーバーではスレッドプールが枯渇し、デスクトップアプリでは UI が固まったりデッドロックしたりします。', 'red') +
      K.moral('l6moral', 'await はスレッドを解放する。独立した処理は一緒に始める'),
    steps: K.steps(R6, [
      [[0, 1, 2], 'ダッシュボードのような 3 つの遅い呼び出し。<b>Task&lt;int&gt;</b> は後で届く int の約束で、async メソッドはこれを返します。'],
      [[5], '<b>await</b> は注文の呼び出しが終わるまで、このメソッドを止めます：300 ms。', 3200, 'l6s0'],
      [[6, 7], '1 つずつ await すると時間は足し算になります：300 + 200 + 400 = <b>900 ms</b>。', 3600, 'l6seq'],
      [[5, 6, 7], '待っている間、スレッドは止まっていません。<b>スレッドプール</b>に戻ってほかのリクエストを処理し、その後どれかのスレッドがメソッドを再開します。', 4000, 'l6lane'],
      [[10], '呼び出し同士は依存していないので、まず 3 つのタスクをすべて開始します。メソッドを呼ぶと処理が始まります。', 3600],
      [[11], '<b>Task.WhenAll</b> はすべての完了を待ちます。合計は最も遅いものの <b>400 ms</b> で、500 ms の短縮です。', 3800, 'l6save'],
      [[12], 'WhenAll の後は、各 await がすぐに値を返します。', 3200, 'l6out'],
      [[14], 'よくあるバグ：終わっていないタスクに <b>.Result</b> を呼ぶこと。スレッドをブロックし、async の利点を捨ててしまいます。', 4000, 'l6blk'],
      [[11], 'コントローラーからデータベース呼び出しまで、すべて async にして、ブロックせずに await しましょう。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'linq-pipeline': {
      facts: [['Where / Select', '項目を絞り込む / 各項目を新しい形に変える'], ['OrderBy / ThenBy', 'あるキーで並べ、次に別のキーで並べる'],
        ['遅延実行', 'クエリは書いたときではなく、列挙したとき（foreach、ToList、Count）に実行される'], ['First / FirstOrDefault', '最初に一致したもの。First は見つからないと例外を投げる']],
      pitfalls: ['同じクエリを 2 回列挙して、2 回実行してしまう（データベースにも 2 回アクセス）。ToList() は 1 回だけ呼びましょう。',
        '一致しない可能性があるのに First を使う。InvalidOperationException が発生します。FirstOrDefault を使い、null をチェックしましょう。',
        '項目があるかどうかを Count() &gt; 0 で調べる。Any() なら最初の一致で止まれます。'],
      uses: ['メモリ上のデータに対するレポートや合計。', 'EF Core を通したデータベースへのクエリ。同じ LINQ が SQL になります。'],
      interview: [{ q: 'LINQ の遅延実行とは？', a: 'ほとんどの LINQ 演算子はクエリを組み立てるだけで、列挙されるまで何もしません。ToList、foreach、Count、Sum で実行されます。' },
        { q: 'Select と SelectMany の違いは？', a: 'Select は各項目を 1 つの結果に変えます。SelectMany は各項目をシーケンスに変え、それらを 1 つのシーケンスに平らにします。' }]
    },
    'collections-generics': {
      facts: [['ジェネリック型', 'List&lt;T&gt; のように型パラメーターを持ち、T ごとにチェックされる型'], ['List&lt;T&gt;', '順序あり、インデックスあり、自動で拡張'],
        ['Dictionary&lt;K,V&gt;', 'ハッシュテーブル：キーでほぼ定数時間の検索'], ['HashSet&lt;T&gt;', '重複のない項目。Contains が高速'], ['TryGetValue', '例外なしでキーを検索する']],
      pitfalls: ['別の大きなリストのループの中で List.Contains を呼ぶ。n &times; m 回のチェックになります。', 'ないかもしれないキーにインデクサーを使う。KeyNotFoundException が発生します。',
        'foreach でループ中のリストを変更する。InvalidOperationException が発生します。'],
      uses: ['キャッシュや検索テーブル（SKU から在庫、ユーザー ID からプロフィール）。', 'API に送る前に HashSet で ID の重複を取り除く。'],
      interview: [{ q: 'object のリストではなくジェネリックを使う理由は？', a: 'コンパイル時の型安全性、キャスト不要、値型のボックス化なし。だから安全で速いのです。' },
        { q: 'Dictionary の検索はどのくらい速い？', a: '平均でおよそ O(1) です：キーはハッシュされてバケットに入ります。List の検索は O(n) です。' }]
    },
    'async-await': {
      facts: [['Task / Task&lt;T&gt;', '後で終わる処理。結果を持つこともある'], ['await', 'スレッドをブロックせずに、タスクが終わるまでメソッドを止める'],
        ['Task.WhenAll', '渡したすべてのタスクが終わると完了するタスク'], ['CancellationToken', '呼び出し元が長い処理に停止を頼める'], ['ConfigureAwait(false)', 'ライブラリで使う：取り込んだコンテキストで再開しない']],
      pitfalls: ['.Result や .Wait() でブロックする。サーバーではスレッドプール枯渇、UI アプリではデッドロックになります。', '<b>async void</b> メソッド：呼び出し元が例外を捕まえられません。async Task を使いましょう（イベントハンドラーは例外です）。',
        'ループでタスクを開始して await し忘れる。エラーが失われます。'],
      uses: ['データベースやほかのサービスを呼ぶ Web API。', 'ダウンロードやファイル読み込み中も応答し続けるデスクトップアプリ。'],
      interview: [{ q: 'async にするとコードは別のスレッドで動く？', a: '必ずしもそうではありません。I/O の待ち時間にはスレッドを使いません。await は今のスレッドを解放し、I/O が終わるとメソッドが続きます。' },
        { q: 'Task.WhenAll はいつ使う？', a: '独立した複数の処理を同時に動かせるときです。合計時間は足し算ではなく、最も遅いものになります。' }]
    }
  });
})();
