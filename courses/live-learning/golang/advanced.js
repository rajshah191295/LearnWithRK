/* Go track: Advanced lessons (level 'adv'): goroutines, channels and select, races, mutexes and context.
 * Uses the stage kit window.GOL from core.js. Each lesson's R(a, k) paints the full picture of step k.
 * Every class and id starts with tgolang- (CSS: advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.GOL, I = K.I, svg = K.svg, wire = K.wire, esc = K.esc;
  var S = [];

  /* ======================= 8. Goroutines and WaitGroup ======================= */
  var D8 = { NAMES: ['prices', 'stock', 'reviews'], MS: [120, 80, 200] };
  var D8_SEQ = D8.MS.reduce(function (s, v) { return s + v; }, 0), D8_CONC = Math.max.apply(null, D8.MS);
  if (D8_SEQ !== 400 || D8_CONC !== 200 || D8_SEQ / D8_CONC !== 2) throw new Error('go-goroutines: data drifted');
  var X8 = function (ms) { return 150 + ms * 1.5; };
  var SEQ_START = [0, D8.MS[0], D8.MS[0] + D8.MS[1]];
  var C8 = { code: {
    fetch: 'fetch(name, ms) string', seqT: D8_SEQ + ' ms', concT: D8_CONC + ' ms',
    slots: D8.NAMES.map(function (n, i) { return 'results[' + i + '] = "' + n + ' ok"'; }),
    gs: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', '…'], th: ['T1', 'T2', 'T3', 'T4']
  } };
  var R8 = function (a, k) {
    K.on(a, 'tgolang-c8-ax tgolang-c8-l0 tgolang-c8-l1', true);
    [0, 100, 200, 300, 400].forEach(function (t, i) { K.on(a, 'tgolang-c8-t' + i, true); });
    D8.MS.forEach(function (ms, i) {
      K.on(a, 'tgolang-c8-s' + i, k >= 1);
      a.css('tgolang-c8-s' + i, 'width', (k >= 1 ? ms * 1.5 : 0) + 'px');
      K.on(a, 'tgolang-c8-c' + i, k >= 3);
      a.css('tgolang-c8-c' + i, 'width', (k >= 3 ? ms * 1.5 : 0) + 'px');
    });
    K.on(a, 'tgolang-c8-st', k >= 1);
    K.on(a, 'tgolang-c8-g0 tgolang-c8-g1 tgolang-c8-g2', k >= 3);
    K.on(a, 'tgolang-c8-vl tgolang-c8-ct', k >= 4);
    K.on(a, 'tgolang-c8-fn', k === 0);
    K.on(a, 'tgolang-c8-go', k === 2);
    K.on(a, 'tgolang-c8-wg', k >= 5);
    if (k === 5 && !a.instant) {
      a.text('tgolang-c8-wgn', '3');
      a.later(700, function () { a.text('tgolang-c8-wgn', '2'); });
      a.later(1300, function () { a.text('tgolang-c8-wgn', '1'); });
      a.later(1900, function () { a.text('tgolang-c8-wgn', '0'); });
    } else a.text('tgolang-c8-wgn', '0');
    K.on(a, 'tgolang-c8-sc', k === 6);
    K.on(a, 'tgolang-c8-rs', k === 7);
    K.on(a, 'tgolang-c8-nw', k === 8);
    K.on(a, 'tgolang-c8-moral', k >= 9);
  };
  var TONE8 = ['blue', 'purple', 'green'];
  S.push({
    level: 'adv', id: 'go-goroutines', title: 'Goroutines and WaitGroup', pillar: 'Concurrency', file: 'fetch.go',
    tag: 'The <b>go</b> keyword runs a function <b>concurrently</b>. Three slow calls started together take as long as the slowest one, and a <b>WaitGroup</b> waits for all of them.',
    code: [
      '// fetch.go · Tsubame Travel (fictional)',
      'func fetch(name string, ms int) string {',
      '    // stands in for an HTTP call',
      '    time.Sleep(time.Duration(ms) *',
      '        time.Millisecond)',
      '    return name + " ok"',
      '}',
      '',
      '// one by one: 120 + 80 + 200 = 400 ms',
      'a := fetch("prices", 120)',
      'b := fetch("stock", 80)',
      'c := fetch("reviews", 200)',
      '',
      '// at the same time: about 200 ms',
      'names := []string{"prices", "stock",',
      '    "reviews"}',
      'ms := []int{120, 80, 200}',
      'results := make([]string, len(ms))',
      'var wg sync.WaitGroup',
      'for i := range ms {',
      '    wg.Add(1)',
      '    go func() {',
      '        defer wg.Done()',
      '        results[i] = fetch(names[i],',
      '            ms[i]) // own slot: no race',
      '    }()',
      '}',
      'wg.Wait() // blocks until counter is 0'
    ].join('\n'),
    html: I('tgolang-c8-ax', 150, 236, '', { w: 600, cls: 'tgolang-axis hidden' }) +
      [0, 100, 200, 300, 400].map(function (t, i) { return I('tgolang-c8-t' + i, X8(t) - 12, 242, t + ' ms', { cls: 'tgolang-tick hidden' }); }).join('') +
      K.label('tgolang-c8-l0', 20, 16, '<b>One by one</b>') +
      K.label('tgolang-c8-l1', 20, 104, '<b>At the same time</b>') +
      D8.MS.map(function (ms, i) {
        return I('tgolang-c8-s' + i, X8(SEQ_START[i]), 44, D8.NAMES[i], { w: 0, cls: 'tgolang-bar ' + TONE8[i] + ' hidden' }) +
          I('tgolang-c8-c' + i, 150, 130 + i * 32, D8.NAMES[i], { w: 0, cls: 'tgolang-bar ' + TONE8[i] + ' hidden' });
      }).join('') +
      D8.NAMES.map(function (n, i) { return I('tgolang-c8-g' + i, 20, 133 + i * 32, 'goroutine ' + (i + 1), { cls: 'tgolang-tick hidden' }); }).join('') +
      K.chip('tgolang-c8-st', X8(D8_SEQ) - 60, 74, C8.code.seqT, 'red') +
      I('tgolang-c8-vl', X8(D8_CONC), 122, '', { w: 2, h: 106, cls: 'tgolang-vline hidden' }) +
      K.chip('tgolang-c8-ct', X8(D8_CONC) + 14, 166, 'wg.Wait() returns: ' + C8.code.concT + ' · 2× faster', 'green') +
      K.box('tgolang-c8-fn', 20, 274, 330, '<div class="tgolang-hd">' + esc(C8.code.fetch) + '</div><div class="tgolang-sub">Sleeps ms milliseconds, like a slow API call</div>', 'gray') +
      K.note('tgolang-c8-go', 270, 274, 510, '<b>go f()</b> starts f in a new goroutine and moves on at once. A goroutine starts with a small stack of a few KB, so thousands are normal.', 'blue') +
      K.box('tgolang-c8-wg', 20, 274, 230, '<div class="tgolang-hd">WaitGroup counter</div><div class="tgolang-big" id="tgolang-c8-wgn">0</div>' +
        '<div class="tgolang-sub">Add(1) ×3 · Done() ×3 · Wait at 0</div>', 'amber') +
      K.box('tgolang-c8-sc', 270, 274, 510, '<div class="tgolang-hd">Go scheduler</div><div class="tgolang-gs">' +
        C8.code.gs.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div><div class="tgolang-gs tgolang-thr">' +
        C8.code.th.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div><div class="tgolang-sub">Many goroutines (G) share a few OS threads (T)</div>', 'purple') +
      K.box('tgolang-c8-rs', 270, 274, 510, '<div class="tgolang-hd">results: one slot per goroutine</div>' +
        C8.code.slots.map(function (s) { return K.code(s); }).join(''), 'green') +
      K.note('tgolang-c8-nw', 270, 274, 510, 'Without <b>wg.Wait()</b>, main returns at once and the program exits. Unfinished goroutines are simply stopped.', 'red') +
      K.moral('tgolang-c8-moral', 'go starts the work; a WaitGroup waits for all of it'),
    steps: K.steps(R8, [
      [[1, 2, 3, 4, 5, 6], 'fetch pretends to be a slow API call: it just sleeps for the given number of milliseconds.', 3200],
      [[8, 9, 10, 11], 'Called one by one, the page waits for each in turn: 120 + 80 + 200 = <b>400 ms</b>.', 3600, 'tgolang-c8-st'],
      [[21], 'The <b>go</b> keyword starts a function in a new <b>goroutine</b> and returns at once. Goroutines are cheap: a few KB each.', 3800],
      [[19, 20, 21, 22, 23, 24, 25, 26], 'Started in a loop, the three calls run <b>at the same time</b>. Since Go 1.22 each loop turn has its own i, so the closure is safe.', 4200],
      [[27], '<b>wg.Wait()</b> blocks until all three are done. The total is the slowest call, <b>200 ms</b>: twice as fast.', 3800, 'tgolang-c8-ct'],
      [[18, 20, 22], 'A <b>WaitGroup</b> is a counter: Add(1) before each go, Done() when each one ends (defer makes sure), Wait until zero.', 4200, 'tgolang-c8-wg'],
      [[21], 'The Go <b>scheduler</b> runs many goroutines on a few OS threads, about one per CPU core, and switches when one waits.', 3800, 'tgolang-c8-sc'],
      [[23, 24], 'Each goroutine writes only its <b>own slot</b> of results, so no two touch the same memory: no data race.', 3600, 'tgolang-c8-rs'],
      [[27], 'Forget Wait and main returns at once. When main ends the program exits, and unfinished goroutines just stop.', 3600, 'tgolang-c8-nw'],
      [[21, 27], '<b>go</b> starts the work; a <b>WaitGroup</b> waits for all of it.', 3200]
    ])
  });

  /* ======================= 9. Channels and select ======================= */
  var D9 = { FIRST: 101, LAST: 105, CAP: 3 };
  var D9_IDS = []; for (var n9 = D9.FIRST; n9 <= D9.LAST; n9++) D9_IDS.push(n9);
  if (D9_IDS.length !== 5 || D9.CAP !== 3) throw new Error('go-channels: data drifted');
  var C9 = { code: {
    jobs: 'jobs · chan int · cap 3', done: 'done · chan string', sel: ['case msg := <-done', 'case <-timeout'],
    timer: 'time.After(2 * time.Second)', lab: function (id) { return 'label ' + id; }
  } };
  /* per step: buffer contents, producer status, printer status */
  var BUF9 = [[], [101, 102, 103], [101, 102, 103], [102, 103, 104], [102, 103, 104], [103, 104, 105], [], [103, 104, 105], [], []];
  var R9 = function (a, k) {
    K.on(a, 'tgolang-c9-pl tgolang-c9-pipe tgolang-c9-pr tgolang-c9-pt', true);
    var buf = BUF9[k];
    for (var i = 0; i < D9.CAP; i++) {
      K.on(a, 'tgolang-c9-b' + i, true);
      a.text('tgolang-c9-b' + i, buf[i] ? String(buf[i]) : '');
      K.cls(a, 'tgolang-c9-b' + i, 'tgolang-full', !!buf[i]);
    }
    K.cls(a, 'tgolang-c9-pipe', 'tgolang-closed', k === 6);
    var nextId = k === 0 ? 101 : k <= 2 ? 104 : 105;
    a.text('tgolang-c9-pnv', k >= 6 && k !== 7 ? 'close(jobs)' : String(nextId));
    K.tone(a, 'tgolang-c9-pr', k === 2 ? 'amber' : k >= 6 && k !== 7 ? 'gray' : 'blue');
    a.text('tgolang-c9-psv', k === 2 ? 'blocked' : k >= 6 && k !== 7 ? 'done' : 'sending');
    var now = k < 3 ? '—' : k <= 5 ? C9.code.lab(101) : k === 7 ? 'jammed' : 'range ended';
    a.text('tgolang-c9-pwv', esc(now));
    K.tone(a, 'tgolang-c9-pt', k === 4 ? 'amber' : k === 7 ? 'red' : 'green');
    K.on(a, 'tgolang-c9-dn', k >= 4);
    K.on(a, 'tgolang-c9-hand', k === 4);
    K.on(a, 'tgolang-c9-sel', k >= 5 && k <= 7);
    K.cls(a, 'tgolang-c9-s0', 'tgolang-hot', k === 5 || k === 6);
    K.cls(a, 'tgolang-c9-s1', 'tgolang-hot', k === 7);
    K.on(a, 'tgolang-c9-tm', k === 7);
    K.on(a, 'tgolang-c9-term', k >= 5 && k <= 7);
    K.tset(a, 'tgolang-c9-term', k === 6 ? D9_IDS.map(C9.code.lab).join('\n') : k === 7 ? C9.code.lab(101) + '\n' + 'printer too slow' : C9.code.lab(101));
    K.on(a, 'tgolang-c9-rules', k === 8);
    K.on(a, 'tgolang-c9-moral', k >= 9);
    if (k === 3) a.send('tgolang-c9-b0', 'tgolang-c9-pt', '101');
    if (k === 4) a.send('tgolang-c9-pt', 'tgolang-c9-sel', C9.code.lab(101));
  };
  S.push({
    level: 'adv', id: 'go-channels', title: 'Channels and Select', pillar: 'Concurrency', file: 'labels.go',
    tag: 'A <b>channel</b> passes values between goroutines and makes them wait for each other. <b>select</b> waits on several channels at once, including a timeout.',
    code: [
      '// labels.go · Kaze Logistics (fictional)',
      'jobs := make(chan int, 3) // buffer: 3',
      'done := make(chan string) // no buffer',
      '',
      'go func() {               // producer',
      '    for id := 101; id <= 105; id++ {',
      '        jobs <- id   // waits if full',
      '    }',
      '    close(jobs)      // no more jobs',
      '}()',
      '',
      'go func() {               // printer',
      '    for id := range jobs { // to close',
      '        done <- fmt.Sprint("label ", id)',
      '    }',
      '    close(done)',
      '}()',
      '',
      'timeout := time.After(2 * time.Second)',
      'for {',
      '    select {',
      '    case msg, ok := <-done:',
      '        if !ok { return } // all done',
      '        fmt.Println(msg)',
      '    case <-timeout:',
      '        fmt.Println("printer too slow")',
      '        return',
      '    }',
      '}'
    ].join('\n'),
    html: K.label('tgolang-c9-pl', 200, 16, esc(C9.code.jobs)) +
      I('tgolang-c9-pipe', 200, 40, '', { w: 262, h: 62, cls: 'tgolang-pipe hidden' }) +
      [0, 1, 2].map(function (i) { return K.cell('tgolang-c9-b' + i, 212 + i * 82, 50, 74, 42); }).join('') +
      K.box('tgolang-c9-pr', 20, 30, 160, '<div class="tgolang-hd">producer</div>' + K.field('tgolang-c9-pn', 'next', '') + K.field('tgolang-c9-ps', 'state', ''), 'blue') +
      K.box('tgolang-c9-pt', 490, 30, 210, '<div class="tgolang-hd">printer</div>' + K.field('tgolang-c9-pw', 'now', ''), 'green') +
      K.label('tgolang-c9-dn', 490, 132, esc(C9.code.done)) +
      K.chip('tgolang-c9-hand', 520, 160, 'hand-off: ' + esc(C9.code.lab(101)), 'amber') +
      K.box('tgolang-c9-sel', 490, 206, 290, '<div class="tgolang-hd">main: select</div>' +
        C9.code.sel.map(function (s, i) { return '<div class="tgolang-ln" id="tgolang-c9-s' + i + '">' + esc(s) + '</div>'; }).join(''), 'purple') +
      K.chip('tgolang-c9-tm', 490, 330, esc(C9.code.timer) + ' fired', 'red') +
      K.term('tgolang-c9-term', 20, 206, 440) +
      K.note('tgolang-c9-rules', 20, 164, 440, 'Only the <b>sender</b> closes a channel. Sending on a closed channel panics. Receiving from a closed, empty channel gives the zero value and ok = false.', 'amber') +
      K.moral('tgolang-c9-moral', 'Channels pass data and sync goroutines in one step'),
    steps: K.steps(R9, [
      [[1], 'A <b>channel</b> is a typed pipe between goroutines. make(chan int, 3) has a <b>buffer</b> of 3 slots.', 3400],
      [[4, 5, 6], 'The producer sends job ids with <b>jobs &lt;- id</b>. 101, 102 and 103 fill the buffer without waiting.', 3600],
      [[6], 'The buffer is full, so sending 104 <b>blocks</b>: the producer waits. Back-pressure comes for free.', 3600, 'tgolang-c9-pr'],
      [[11, 12], 'The printer receives 101 with <b>range jobs</b>. A slot frees up, and 104 goes in at once.', 3600],
      [[2, 13], '<b>done</b> has no buffer: a send waits until someone receives. It is a hand-off where both sides meet.', 3800, 'tgolang-c9-hand'],
      [[20, 21, 23], '<b>select</b> waits on several channels and runs whichever case is ready. A label arrives and is printed.', 3800, 'tgolang-c9-sel'],
      [[8, 12, 15, 22], 'After 105 the producer calls <b>close(jobs)</b>. range ends once the channel is empty; done closes and ok becomes false.', 4200, 'tgolang-c9-term'],
      [[18, 24, 25], 'Another day the printer jams. <b>time.After</b> fires after 2 s, so select takes the timeout case instead of waiting forever.', 4200, 'tgolang-c9-tm'],
      [[8, 15], 'Rules: only the <b>sender</b> closes. Sending on a closed channel panics. A closed channel gives zero values and ok = false.', 4000, 'tgolang-c9-rules'],
      [[1, 20], 'Channels <b>pass data</b> and <b>sync goroutines</b> in one step.', 3200]
    ])
  });

  /* ======================= 10. Races, mutexes and context ======================= */
  var D10 = { START: 41, RUNS: 1000, SEEN: 947, LIMIT: 300 };
  if (D10.SEEN >= D10.RUNS || D10.START + 2 !== 43) throw new Error('go-sync-context: data drifted');
  var C10 = { code: {
    race: 'WARNING: DATA RACE\nRead at 0x00c000014090 by goroutine 8\nPrevious write at 0x00c000014090 by goroutine 7',
    mu: 'mu', req: 'r.Context()', to: 'context.WithTimeout(…, 300ms)', db: 'db.QueryContext(ctx, q)', api: 'pricing.Get(ctx, id)',
    err: 'err: context deadline exceeded', sel: ['case <-ctx.Done(): return ctx.Err()', 'case res := <-work: return use(res)']
  } };
  var G10 = [ // per step: [G1 read, G1 write, G2 read, G2 write, counter]
    [41, '', 41, '', 41], [41, 42, 41, 42, 42], [41, 42, '', '', 42], [41, 42, 42, 43, 43]
  ];
  var R10 = function (a, k) {
    var g = G10[Math.min(k, 3)];
    K.on(a, 'tgolang-c10-cnt tgolang-c10-g1 tgolang-c10-g2', true);
    a.text('tgolang-c10-cntv', String(g[4]));
    a.text('tgolang-c10-g1rv', String(g[0])); a.text('tgolang-c10-g1wv', String(g[1]));
    a.text('tgolang-c10-g2rv', String(g[2])); a.text('tgolang-c10-g2wv', String(g[3]));
    K.tone(a, 'tgolang-c10-g2', k === 2 ? 'amber' : 'blue');
    K.on(a, 'tgolang-c10-lk', k === 2 || k === 3);
    a.text('tgolang-c10-lk', esc(C10.code.mu) + (k === 2 ? ': held by G1' : ': held by G2'));
    K.on(a, 'tgolang-c10-res', k >= 1 && k <= 3);
    a.text('tgolang-c10-res', k === 1 ? 'two increments, counter 42: one lost' : 'counter 43: nothing lost');
    K.tone(a, 'tgolang-c10-res', k === 1 ? 'red' : 'green');
    K.on(a, 'tgolang-c10-wn', k === 1);
    K.on(a, 'tgolang-c10-rd', k === 4);
    K.tset(a, 'tgolang-c10-rd', C10.code.race);
    K.cls(a, 'tgolang-c10-cnt tgolang-c10-g1 tgolang-c10-g2', 'tgolang-dimmed', k >= 5);
    K.on(a, 'tgolang-c10-rq tgolang-c10-to tgolang-c10-db tgolang-c10-ap tgolang-c10-w0 tgolang-c10-w1 tgolang-c10-w2', k >= 5);
    a.css('tgolang-c10-bar', 'width', k >= 6 ? '100%' : '0%');
    a.text('tgolang-c10-tov', k >= 7 ? D10.LIMIT + ' ms: Done' : k === 6 ? 'running…' : '0 ms');
    var st = k >= 7 ? 'canceled' : k === 6 ? 'working' : 'started';
    a.text('tgolang-c10-dbs', st); a.text('tgolang-c10-aps', st);
    K.tone(a, 'tgolang-c10-db tgolang-c10-ap', k >= 7 ? 'red' : k === 6 ? 'amber' : 'gray');
    K.wtone(a, 'tgolang-c10-w1 tgolang-c10-w2', k >= 7 ? 'tgolang-bad' : '');
    K.on(a, 'tgolang-c10-er', k === 7);
    K.on(a, 'tgolang-c10-sel', k === 8);
    K.on(a, 'tgolang-c10-moral', k >= 9);
  };
  var gBox = function (n, x) {
    return K.box('tgolang-c10-g' + n, x, 112, 170, '<div class="tgolang-hd">G' + n + '</div>' +
      K.field('tgolang-c10-g' + n + 'r', 'read', '') + K.field('tgolang-c10-g' + n + 'w', 'write', ''), 'blue');
  };
  S.push({
    level: 'adv', id: 'go-sync-context', title: 'Races, Mutexes and Context', pillar: 'Concurrency', file: 'views.go',
    tag: 'Two goroutines writing the same variable is a <b>data race</b>. A <b>mutex</b> guards shared data; a <b>context</b> tells work to stop when nobody needs it any more.',
    code: [
      '// views.go · Hana Blog (fictional)',
      'var views int',
      'for i := 0; i < 1000; i++ {',
      '    go func() { views++ }() // RACE',
      '}',
      '// (wait omitted) prints e.g. 947',
      '',
      'var mu sync.Mutex',
      'go func() {',
      '    mu.Lock()',
      '    views++',
      '    mu.Unlock()',
      '}()   // now always 1000',
      '// $ go test -race ./...',
      '',
      'ctx, cancel := context.WithTimeout(',
      '    r.Context(), 300*time.Millisecond)',
      'defer cancel()',
      'rows, err := db.QueryContext(ctx, q)',
      '// at 300 ms ctx.Done() closes and',
      '// the query stops with an error',
      '',
      'select {',
      'case <-ctx.Done():',
      '    return ctx.Err()',
      'case res := <-work:',
      '    return use(res)',
      '}'
    ].join('\n'),
    html: svg(wire('tgolang-c10-w0', 'M 600 66 L 600 94') + wire('tgolang-c10-w1', 'M 520 176 L 510 206') + wire('tgolang-c10-w2', 'M 680 176 L 690 206')) +
      K.box('tgolang-c10-cnt', 120, 16, 160, '<div class="tgolang-hd">views</div><div class="tgolang-big" id="tgolang-c10-cntv"></div>', 'purple') +
      gBox(1, 20) + gBox(2, 210) +
      K.chip('tgolang-c10-lk', 120, 228, '', 'amber') +
      K.chip('tgolang-c10-res', 20, 270, '', 'red') +
      K.note('tgolang-c10-wn', 20, 312, 360, 'With 1000 goroutines the total is different on every run, e.g. 947.', 'red') +
      K.term('tgolang-c10-rd', 20, 262, 370) +
      K.box('tgolang-c10-rq', 420, 16, 360, '<div class="tgolang-hd">HTTP request</div>' + K.code(C10.code.req, '', true), 'gray') +
      K.box('tgolang-c10-to', 420, 98, 360, '<div class="tgolang-hd">' + esc(C10.code.to) + ' <span class="tgolang-type" id="tgolang-c10-tov"></span></div>' +
        '<div class="tgolang-prog"><i id="tgolang-c10-bar"></i></div>', 'amber') +
      K.box('tgolang-c10-db', 420, 208, 175, K.code(C10.code.db) + '<div class="tgolang-sub" id="tgolang-c10-dbs"></div>', 'gray') +
      K.box('tgolang-c10-ap', 605, 208, 175, K.code(C10.code.api) + '<div class="tgolang-sub" id="tgolang-c10-aps"></div>', 'gray') +
      K.chip('tgolang-c10-er', 420, 320, esc(C10.code.err), 'red') +
      K.box('tgolang-c10-sel', 420, 300, 360, '<div class="tgolang-hd">Your own goroutine</div>' + C10.code.sel.map(function (s) { return K.code(s); }).join(''), 'purple') +
      K.moral('tgolang-c10-moral', 'A mutex guards shared data; a context stops unwanted work'),
    steps: K.steps(R10, [
      [[1, 2, 3], 'views++ looks like one step but is three: <b>read</b>, add, <b>write</b>. Two goroutines both read 41.', 3800],
      [[3, 5], 'Both write 42, so one increment is <b>lost</b>. With 1000 goroutines the total changes every run: a <b>data race</b>.', 4000, 'tgolang-c10-res'],
      [[7, 8, 9], 'A <b>sync.Mutex</b> lets one goroutine in at a time. G1 holds the lock; G2 waits at mu.Lock().', 3800, 'tgolang-c10-lk'],
      [[10, 11, 12], 'G1 unlocks, then G2 reads 42 and writes <b>43</b>. No update is lost, so the total is always 1000.', 3800, 'tgolang-c10-cntv'],
      [[13], 'The <b>race detector</b> (-race) watches memory while tests run and reports unsynchronised access. Turn it on in CI.', 3800, 'tgolang-c10-rd'],
      [[15, 16, 17], 'A <b>context</b> carries a deadline and a cancel signal down the call tree. This request may take at most 300 ms.', 4000, 'tgolang-c10-to'],
      [[18], 'The database query and the API call both receive ctx. The clock runs while they work.', 3600],
      [[19, 20], 'At 300 ms ctx.Done() closes. Everything that watches ctx stops, and the error says <b>context deadline exceeded</b>.', 4000, 'tgolang-c10-er'],
      [[22, 23, 24, 25, 26, 27], 'Your own goroutines watch ctx.Done() in a <b>select</b> next to their real work and return ctx.Err() when it fires.', 4000, 'tgolang-c10-sel'],
      [[7, 15], 'A <b>mutex</b> guards shared data; a <b>context</b> stops work nobody needs any more.', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-goroutines': {
      facts: [['go f()', 'Run f concurrently; the caller does not wait'], ['sync.WaitGroup', 'Add(n) · Done() · Wait(); Go 1.25 added wg.Go(f)'],
        ['GOMAXPROCS', 'How many threads run Go code at once; defaults to the CPUs available'],
        ['errgroup', 'golang.org/x/sync/errgroup: wait for goroutines and return the first error'],
        ['Loop variables', 'Since Go 1.22 each iteration gets a fresh variable']],
      pitfalls: ['Calling wg.Add inside the goroutine: Wait may run before Add and return too early. Add before go.',
        'Starting one goroutine per item for a million items can overload a database. Limit concurrency (worker pool or semaphore).',
        'A panic in any goroutine crashes the whole program unless that goroutine recovers.'],
      uses: ['A page that calls three back-end services at once and answers in the time of the slowest.',
        'Batch jobs that process files in parallel with a fixed number of workers.'],
      interview: [{ q: 'Concurrency vs parallelism in Go?', a: 'Concurrency is structuring work as independent goroutines; parallelism is actually running them at the same moment on several cores. Go gives you concurrency, and the scheduler runs it in parallel when cores are available.' },
        { q: 'Why are goroutines cheaper than OS threads?', a: 'They start with a small stack that grows as needed, and the Go runtime schedules them in user space onto a few OS threads, so creating and switching them costs much less.' }]
    },
    'go-channels': {
      facts: [['make(chan T)', 'Unbuffered: send and receive meet (hand-off)'], ['make(chan T, n)', 'Buffered: sends block only when n values wait'],
        ['close(ch)', 'No more values; receivers get zero value, ok = false'], ['select', 'Wait on several channel operations; default makes it non-blocking'],
        ['chan<- T / <-chan T', 'Send-only / receive-only channel types in function signatures']],
      pitfalls: ['A send nobody will ever receive blocks forever: a goroutine leak.',
        'Closing a channel twice, or sending after close, panics. Let exactly one sender own the close.',
        'A nil channel blocks forever on send and receive; useful in select to switch a case off, confusing by accident.'],
      uses: ['Pipelines: read → transform → write stages joined by channels.',
        'Worker pools: a jobs channel feeding N workers and a results channel collecting answers.'],
      interview: [{ q: 'When do you choose a mutex over a channel?', a: 'A mutex fits guarding shared state such as a cache or counter. Channels fit passing ownership of data or signalling between goroutines, such as pipelines and worker pools.' },
        { q: 'What happens when you receive from a closed channel?', a: 'You get any values still in the buffer first, then the zero value immediately, with ok = false in the two-value form. range over the channel ends.' }]
    },
    'go-sync-context': {
      facts: [['sync.Mutex', 'Lock / Unlock; one holder at a time'], ['sync.RWMutex', 'Many readers or one writer'],
        ['sync/atomic', 'Lock-free counters, e.g. atomic.Int64'], ['context.WithTimeout / WithCancel', 'Derive a context that ends at a deadline / on cancel()'],
        ['go test -race', 'Detects data races in the code paths the tests run']],
      pitfalls: ['Forgetting defer cancel() keeps the context\'s timer and resources until the parent ends; go vet warns about it.',
        'Storing a context in a struct field. Pass ctx as the first parameter of each call instead.',
        'Holding a lock while calling slow code (network, disk) makes every other goroutine wait.'],
      uses: ['Stop database queries and outgoing calls when the user closes the browser tab.',
        'Shared in-memory caches guarded by a RWMutex.'],
      interview: [{ q: 'What does context cancellation actually stop?', a: 'Nothing by force. It closes ctx.Done(); code that watches it (database drivers, HTTP clients, your own select) notices and returns early. Code that ignores ctx keeps running.' },
        { q: 'Does the race detector prove a program is race-free?', a: 'No. It only reports races on code paths that actually ran, so it is as good as your tests and load. It has no false positives, though: a reported race is real.' }]
    }
  });
})();
