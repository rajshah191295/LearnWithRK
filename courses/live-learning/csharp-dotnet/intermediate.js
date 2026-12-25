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
    level: 'mid', id: 'linq-pipeline', title: 'LINQ: Filter, Sort, Shape', pillar: 'LINQ', file: 'Orders.cs',
    tag: '<b>LINQ</b> chains small steps (Where, OrderBy, Select, Sum) over any collection, and runs only when you ask for the result.',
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
      K.note('l4def', 20, 300, 560, 'Until <b>ToList()</b> (or foreach, Count, Sum) runs, nothing has happened. The chain is only a <b>recipe</b>: this is deferred execution.', 'amber') +
      K.note('l4lam', 20, 300, 560, '<b>o =&gt; o.Paid</b> is a lambda: a tiny function. Where calls it for each order and keeps the ones that return true.', 'blue') +
      K.chip('l4sum', X4[1], 140, esc(C4.code.sum), 'green') +
      K.box('l4q', 400, 250, 380, K.hd('Query syntax: same query') + K.code(C4.code.q), 'purple') +
      K.moral('l4moral', 'Small steps, chained: filter early, shape late, run once'),
    steps: K.steps(R4, [
      [[0, 1, 2, 3, 4, 5, 6, 7], 'Five orders in a <b>List&lt;Order&gt;</b>. LINQ works on anything you can loop over: lists, arrays, even database tables.'],
      [[9], '<b>Where</b> keeps only the orders that pass the test: paid and in Tokyo. Two of five remain.', 3600],
      [[10], '<b>OrderByDescending</b> sorts by Total, biggest first: #3 (4800) now comes before #1 (2500).'],
      [[11], '<b>Select</b> shapes each item into something new, here a display string.'],
      [[12, 13], '<b>ToList()</b> runs the whole chain once and stores the result. Before that, LINQ only describes the work.', 3800, 'l4list'],
      [[9], 'Each step takes a <b>lambda</b>. The compiler checks its types: o is an Order, so o.Totl would not compile.'],
      [[15], '<b>Sum</b> runs at once and returns one number: paid orders 2500 + 4800 + 3900 = <b>11200</b>.', 3800, 'l4sum'],
      [[8, 9, 10, 11], 'The same query can be written in <b>query syntax</b>. Both compile to the same method calls; most teams use the method style.'],
      [[8], 'Filter first so later steps handle fewer items, and call ToList() once, not inside a loop.', 3400]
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
  var CMP5 = ['Ordered, by index; Contains scans', 'Key to value; fast lookup', 'Unique items; fast Contains'];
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
    if (k === 5) K.txt(a, 'l5k2', 'No such key'); else K.ctxt(a, 'l5k2', C5.code.l2);
    K.ctxt(a, 'l5k3', k === 5 ? C5.code.t3 : C5.code.l3);
    K.tone(a, 'l5k3', k === 5 ? 'amber' : 'green');
    K.on(a, 'l5thr', k === 5);
    K.on(a, 'l5err', k === 6);
    K.on(a, 'l5cmp', k >= 7);
    K.on(a, 'l5moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'collections-generics', title: 'Generics: List and Dictionary', pillar: 'Collections', file: 'Stock.cs',
    tag: '<b>Generic</b> collections hold one type, checked by the compiler. A <b>List</b> scans to find; a <b>Dictionary</b> jumps straight to a key.',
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
      K.chip('l5chk', 600, 92, 'Checks: ' + CHK5, 'amber') +
      K.box('l5dict', 20, 150, 330, K.hd(esc(C5.code.dict)) + C5.code.keys.map(function (key, i) { return K.field('l5d' + i, esc(key), C5.code.vals[i]); }).join(''), 'purple') +
      K.chip('l5k1', 390, 160, '', 'gray') + K.chip('l5k2', 390, 206, '', 'gray') + K.chip('l5k3', 390, 252, '', 'green') +
      K.note('l5thr', 390, 300, 390, 'The indexer <b>stock["CUP-09"]</b> would throw KeyNotFoundException. TryGetValue just returns false.', 'red') +
      K.note('l5err', 390, 160, 390, '<div class="' + P + 'code">' + esc(C5.code.err).replace('\n', '<br>') + '</div>', 'red') +
      K.box('l5cmp', 390, 150, 390, K.hd('Pick by how you look things up') + C5.code.cmp.map(function (r, i) { return K.field('l5m' + i, esc(r), CMP5[i]); }).join(''), 'blue', P + 'sm') +
      K.moral('l5moral', 'Choose the collection by how you will look things up'),
    steps: K.steps(R5, [
      [[0], '<b>List&lt;string&gt;</b> is a generic type: the &lt;string&gt; says every item is a string. Items keep their order and have an index.'],
      [[1], '<b>Add</b> puts an item at the end and the list grows by itself. Count is now 5.', 3200, 'l5cnt'],
      [[2], '<b>Contains</b> walks the list item by item. Finding POT-03 takes <b>4</b> checks; a list of 100,000 may take 100,000.', 3800, 'l5chk'],
      [[4, 5, 6], 'A <b>Dictionary&lt;string, int&gt;</b> maps each key (an SKU) to a value (units in stock).', 3400, 'l5dict'],
      [[7], 'Looking up a key hashes it and jumps to its bucket: about the same speed for 4 keys or 4 million.', 3800, 'l5k3'],
      [[9, 10], 'A missing key: the indexer throws, but <b>TryGetValue</b> returns false and lets you carry on.', 3800, 'l5thr'],
      [[12, 13], 'Generics are checked at compile time: adding an int to a List&lt;string&gt; is error <b>CS1503</b>, not a run-time surprise.', 3800, 'l5err'],
      [[0, 4], 'List for ordered items, Dictionary for lookup by key, HashSet for "is it in there?" checks on unique items.'],
      [[7], 'Many slow programs are just a List searched inside a loop. A Dictionary built once fixes them.', 3400]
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
    level: 'mid', id: 'async-await', title: 'Async and Await', pillar: 'Async', file: 'Dashboard.cs',
    tag: '<b>await</b> waits for slow I/O without holding a thread, and <b>Task.WhenAll</b> runs independent calls at the same time.',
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
      K.label('l6la', 20, 70, '<b>await, one by one</b>') +
      C6.code.b.map(function (b, i) { return K.bar('l6s' + i, X06 + start6[i] * PX6, 64, D6[i] * PX6, 30, esc(b), 'red'); }).join('') +
      K.chip('l6seq', 20, 96, esc(C6.code.seq), 'red') +
      K.bar('l6lane', X06, 102, SEQ6 * PX6, 24, 'Thread is free while waiting: it serves other work', 'green') +
      C6.code.ticks.map(function (t, i) { return I(P + 'l6t' + i, X06 + t * PX6, 138, t + ' ms', { h: 18, cls: P + 'tick hidden' }); }).join('') +
      K.label('l6lb', 20, 190, '<b>Task.WhenAll</b>') +
      C6.code.b.map(function (b, i) { return K.bar('l6p' + i, X06, 180 + i * 34, D6[i] * PX6, 28, esc(b), 'green'); }).join('') +
      I(P + 'l6end', X06 + PAR6 * PX6, 172, '', { w: 2, h: 112, cls: 'hidden', style: 'border-left:2px dashed var(--amber)' }) +
      K.chip('l6par', 20, 218, esc(C6.code.par), 'green') +
      K.chip('l6save', 20, 256, esc(C6.code.save), 'amber') +
      K.chip('l6out', X06, 310, esc(C6.code.out), 'blue') +
      K.note('l6blk', X06, 300, 560, '<b>.Result</b> or <b>.Wait()</b> on an unfinished task blocks the thread. In a web server that starves the thread pool; in a desktop app it can freeze or deadlock the UI.', 'red') +
      K.moral('l6moral', 'await frees the thread; start independent work together'),
    steps: K.steps(R6, [
      [[0, 1, 2], 'Three slow calls, as in a dashboard. <b>Task&lt;int&gt;</b> is a promise of an int that arrives later; async methods return one.'],
      [[5], '<b>await</b> pauses this method until the orders call finishes: 300 ms.', 3200, 'l6s0'],
      [[6, 7], 'Awaiting each in turn adds the times up: 300 + 200 + 400 = <b>900 ms</b>.', 3600, 'l6seq'],
      [[5, 6, 7], 'While it waits, the thread is not stuck. It goes back to the <b>thread pool</b> and serves other requests, then a thread continues the method.', 4000, 'l6lane'],
      [[10], 'The calls do not depend on each other, so start all three tasks first. Calling the methods starts the work.', 3600],
      [[11], '<b>Task.WhenAll</b> waits for all of them. The total is the slowest one, <b>400 ms</b>: 500 ms saved.', 3800, 'l6save'],
      [[12], 'After WhenAll, each await returns at once with its value.', 3200, 'l6out'],
      [[14], 'The classic bug: calling <b>.Result</b> on a task that is not done. It blocks a thread and throws away the benefit of async.', 4000, 'l6blk'],
      [[11], 'Make code async all the way from the controller to the database call, and await, never block.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'linq-pipeline': {
      facts: [['Where / Select', 'Filter items / turn each item into something new'], ['OrderBy / ThenBy', 'Sort by one key, then by another'],
        ['Deferred execution', 'A query runs when it is enumerated (foreach, ToList, Count), not when it is written'], ['First / FirstOrDefault', 'The first match; First throws if there is none']],
      pitfalls: ['Enumerating the same query twice, which runs it twice (and hits a database twice). Call ToList() once.',
        'Using First when no match is possible; it throws InvalidOperationException. Use FirstOrDefault and check for null.',
        'Calling Count() &gt; 0 to test for any item; Any() can stop at the first match.'],
      uses: ['Reports and totals over in-memory data.', 'Queries to a database through EF Core, which turns the same LINQ into SQL.'],
      interview: [{ q: 'What is deferred execution in LINQ?', a: 'Most LINQ operators build a query and do nothing until it is enumerated. ToList, foreach, Count or Sum make it run.' },
        { q: 'What is the difference between Select and SelectMany?', a: 'Select maps each item to one result. SelectMany maps each item to a sequence and flattens them into one sequence.' }]
    },
    'collections-generics': {
      facts: [['Generic type', 'A type with a type parameter, like List&lt;T&gt;, checked for each T'], ['List&lt;T&gt;', 'Ordered, indexed, grows automatically'],
        ['Dictionary&lt;K,V&gt;', 'Hash table: about constant-time lookup by key'], ['HashSet&lt;T&gt;', 'Unique items with fast Contains'], ['TryGetValue', 'Look up a key without an exception']],
      pitfalls: ['Calling List.Contains inside a loop over another big list: that is n &times; m checks.', 'Using the indexer on a key that may be missing; it throws KeyNotFoundException.',
        'Changing a list while a foreach is looping over it; it throws InvalidOperationException.'],
      uses: ['Caches and lookup tables (SKU to stock, user id to profile).', 'De-duplicating ids with a HashSet before sending them to an API.'],
      interview: [{ q: 'Why use generics instead of a list of object?', a: 'Type safety at compile time, no casts, and no boxing for value types, so it is safer and faster.' },
        { q: 'How fast is Dictionary lookup?', a: 'About O(1) on average: the key is hashed to a bucket. A List search is O(n).' }]
    },
    'async-await': {
      facts: [['Task / Task&lt;T&gt;', 'An operation that finishes later, optionally with a result'], ['await', 'Pause the method until the task finishes, without blocking the thread'],
        ['Task.WhenAll', 'A task that finishes when all given tasks finish'], ['CancellationToken', 'Lets a caller ask long work to stop'], ['ConfigureAwait(false)', 'Used in libraries: do not resume on the captured context']],
      pitfalls: ['Blocking with .Result or .Wait(): thread pool starvation on servers, deadlocks in UI apps.', '<b>async void</b> methods: exceptions cannot be caught by the caller. Use async Task (event handlers are the exception).',
        'Starting tasks in a loop and forgetting to await them; errors are lost.'],
      uses: ['Web APIs that call databases and other services.', 'Desktop apps that stay responsive while downloading or reading files.'],
      interview: [{ q: 'Does async make code run on another thread?', a: 'Not necessarily. For I/O, no thread is used while waiting; await frees the current thread, and the method continues when the I/O completes.' },
        { q: 'When would you use Task.WhenAll?', a: 'When several independent operations can run at the same time; the total time becomes the slowest one instead of the sum.' }]
    }
  });
})();
