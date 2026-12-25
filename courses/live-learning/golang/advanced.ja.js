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
    level: 'adv', id: 'go-goroutines', title: 'ゴルーチンと WaitGroup', pillar: '並行処理', file: 'fetch.go',
    tag: '<b>go</b> キーワードは関数を<b>並行に</b>実行します。遅い呼び出し 3 つを同時に始めると、かかる時間は一番遅いものと同じになり、<b>WaitGroup</b> が全部の完了を待ちます。',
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
      K.label('tgolang-c8-l0', 20, 16, '<b>1 つずつ</b>') +
      K.label('tgolang-c8-l1', 20, 104, '<b>同時に</b>') +
      D8.MS.map(function (ms, i) {
        return I('tgolang-c8-s' + i, X8(SEQ_START[i]), 44, D8.NAMES[i], { w: 0, cls: 'tgolang-bar ' + TONE8[i] + ' hidden' }) +
          I('tgolang-c8-c' + i, 150, 130 + i * 32, D8.NAMES[i], { w: 0, cls: 'tgolang-bar ' + TONE8[i] + ' hidden' });
      }).join('') +
      D8.NAMES.map(function (n, i) { return I('tgolang-c8-g' + i, 20, 133 + i * 32, 'ゴルーチン ' + (i + 1), { cls: 'tgolang-tick hidden' }); }).join('') +
      K.chip('tgolang-c8-st', X8(D8_SEQ) - 60, 74, C8.code.seqT, 'red') +
      I('tgolang-c8-vl', X8(D8_CONC), 122, '', { w: 2, h: 106, cls: 'tgolang-vline hidden' }) +
      K.chip('tgolang-c8-ct', X8(D8_CONC) + 14, 166, 'wg.Wait() が戻る: ' + C8.code.concT + ' · 2 倍の速さ', 'green') +
      K.box('tgolang-c8-fn', 20, 274, 330, '<div class="tgolang-hd">' + esc(C8.code.fetch) + '</div><div class="tgolang-sub">ms ミリ秒眠るだけ。遅い API 呼び出しの代わり</div>', 'gray') +
      K.note('tgolang-c8-go', 270, 274, 510, '<b>go f()</b> は f を新しいゴルーチンで始め、すぐ次へ進みます。ゴルーチンは数 KB の小さなスタックで始まるので、数千個あっても普通です。', 'blue') +
      K.box('tgolang-c8-wg', 20, 274, 230, '<div class="tgolang-hd">WaitGroup カウンター</div><div class="tgolang-big" id="tgolang-c8-wgn">0</div>' +
        '<div class="tgolang-sub">Add(1) ×3 · Done() ×3 · 0 で Wait 終了</div>', 'amber') +
      K.box('tgolang-c8-sc', 270, 274, 510, '<div class="tgolang-hd">Go スケジューラー</div><div class="tgolang-gs">' +
        C8.code.gs.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div><div class="tgolang-gs tgolang-thr">' +
        C8.code.th.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div><div class="tgolang-sub">多数のゴルーチン (G) が少数の OS スレッド (T) を共有</div>', 'purple') +
      K.box('tgolang-c8-rs', 270, 274, 510, '<div class="tgolang-hd">results: ゴルーチンごとに 1 枠</div>' +
        C8.code.slots.map(function (s) { return K.code(s); }).join(''), 'green') +
      K.note('tgolang-c8-nw', 270, 274, 510, '<b>wg.Wait()</b> がないと main はすぐ戻り、プログラムは終了します。終わっていないゴルーチンはそのまま止まります。', 'red') +
      K.moral('tgolang-c8-moral', 'go で仕事を始め、WaitGroup で全部を待つ'),
    steps: K.steps(R8, [
      [[1, 2, 3, 4, 5, 6], 'fetch は遅い API 呼び出しのふりをします。指定されたミリ秒だけ眠るだけです。', 3200],
      [[8, 9, 10, 11], '1 つずつ呼ぶと、ページは順番に待ちます: 120 + 80 + 200 = <b>400 ms</b>。', 3600, 'tgolang-c8-st'],
      [[21], '<b>go</b> キーワードは関数を新しい<b>ゴルーチン</b>で始め、すぐに戻ります。ゴルーチンは軽量で、1 つ数 KB です。', 3800],
      [[19, 20, 21, 22, 23, 24, 25, 26], 'ループで始めた 3 つの呼び出しは<b>同時に</b>動きます。Go 1.22 以降はループの各回が自分の i を持つので、クロージャーも安全です。', 4200],
      [[27], '<b>wg.Wait()</b> は 3 つすべてが終わるまで待ちます。合計は一番遅い呼び出しの <b>200 ms</b>、つまり 2 倍の速さです。', 3800, 'tgolang-c8-ct'],
      [[18, 20, 22], '<b>WaitGroup</b> はカウンターです。go の前に Add(1)、終わったら Done() (defer で確実に)、ゼロになるまで Wait。', 4200, 'tgolang-c8-wg'],
      [[21], 'Go の<b>スケジューラー</b>は多数のゴルーチンを少数の OS スレッド (CPU コアごとにほぼ 1 つ) で動かし、待ちが出たら切り替えます。', 3800, 'tgolang-c8-sc'],
      [[23, 24], '各ゴルーチンは results の<b>自分の枠</b>だけに書くので、同じメモリに触れる組はありません。データ競合なしです。', 3600, 'tgolang-c8-rs'],
      [[27], 'Wait を忘れると main はすぐ戻ります。main が終わるとプログラムは終了し、途中のゴルーチンはそのまま止まります。', 3600, 'tgolang-c8-nw'],
      [[21, 27], '<b>go</b> で仕事を始め、<b>WaitGroup</b> で全部を待ちます。', 3200]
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
    a.text('tgolang-c9-psv', k === 2 ? 'ブロック中' : k >= 6 && k !== 7 ? '完了' : '送信中');
    var now = k < 3 ? '—' : k <= 5 ? C9.code.lab(101) : k === 7 ? '詰まった' : 'range 終了';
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
    level: 'adv', id: 'go-channels', title: 'チャネルと select', pillar: '並行処理', file: 'labels.go',
    tag: '<b>チャネル</b>はゴルーチン間で値を渡し、互いを待たせます。<b>select</b> はタイムアウトも含めて、複数のチャネルを同時に待ちます。',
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
      K.box('tgolang-c9-pr', 20, 30, 160, '<div class="tgolang-hd">producer</div>' + K.field('tgolang-c9-pn', '次', '') + K.field('tgolang-c9-ps', '状態', ''), 'blue') +
      K.box('tgolang-c9-pt', 490, 30, 210, '<div class="tgolang-hd">printer</div>' + K.field('tgolang-c9-pw', '処理中', ''), 'green') +
      K.label('tgolang-c9-dn', 490, 132, esc(C9.code.done)) +
      K.chip('tgolang-c9-hand', 520, 160, '受け渡し: ' + esc(C9.code.lab(101)), 'amber') +
      K.box('tgolang-c9-sel', 490, 206, 290, '<div class="tgolang-hd">main: select</div>' +
        C9.code.sel.map(function (s, i) { return '<div class="tgolang-ln" id="tgolang-c9-s' + i + '">' + esc(s) + '</div>'; }).join(''), 'purple') +
      K.chip('tgolang-c9-tm', 490, 330, esc(C9.code.timer) + ' fired', 'red') +
      K.term('tgolang-c9-term', 20, 206, 440) +
      K.note('tgolang-c9-rules', 20, 164, 440, 'チャネルを閉じるのは<b>送信側</b>だけです。閉じたチャネルへの送信は panic になります。閉じて空のチャネルから受信すると、ゼロ値と ok = false が返ります。', 'amber') +
      K.moral('tgolang-c9-moral', 'チャネルはデータを渡し、ゴルーチンを同期させる'),
    steps: K.steps(R9, [
      [[1], '<b>チャネル</b>はゴルーチン間の型付きパイプです。make(chan int, 3) は 3 枠の<b>バッファ</b>を持ちます。', 3400],
      [[4, 5, 6], '生産者は <b>jobs &lt;- id</b> でジョブ ID を送ります。101、102、103 は待たずにバッファに入ります。', 3600],
      [[6], 'バッファが満杯なので、104 の送信は<b>ブロック</b>し、生産者は待ちます。背圧 (バックプレッシャー) が自然にかかります。', 3600, 'tgolang-c9-pr'],
      [[11, 12], 'プリンターは <b>range jobs</b> で 101 を受け取ります。枠が 1 つ空き、104 がすぐ入ります。', 3600],
      [[2, 13], '<b>done</b> にはバッファがありません。送信は誰かが受け取るまで待ちます。両者が出会う受け渡しです。', 3800, 'tgolang-c9-hand'],
      [[20, 21, 23], '<b>select</b> は複数のチャネルを待ち、準備ができた case を実行します。ラベルが届き、表示されます。', 3800, 'tgolang-c9-sel'],
      [[8, 12, 15, 22], '105 の後、生産者は <b>close(jobs)</b> を呼びます。チャネルが空になると range が終わり、done も閉じて ok が false になります。', 4200, 'tgolang-c9-term'],
      [[18, 24, 25], '別の日、プリンターが詰まります。<b>time.After</b> が 2 秒後に発火し、select は永遠に待たずにタイムアウトの case を選びます。', 4200, 'tgolang-c9-tm'],
      [[8, 15], 'ルール: 閉じるのは<b>送信側</b>だけ。閉じたチャネルへの送信は panic。閉じたチャネルからはゼロ値と ok = false が返ります。', 4000, 'tgolang-c9-rules'],
      [[1, 20], 'チャネルは<b>データを渡し</b>、<b>ゴルーチンを同期</b>させる。これを一度に行います。', 3200]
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
    a.text('tgolang-c10-lk', esc(C10.code.mu) + (k === 2 ? ': G1 が保持' : ': G2 が保持'));
    K.on(a, 'tgolang-c10-res', k >= 1 && k <= 3);
    a.text('tgolang-c10-res', k === 1 ? '2 回加算してカウンター 42: 1 回分が消えた' : 'カウンター 43: 失われた更新なし');
    K.tone(a, 'tgolang-c10-res', k === 1 ? 'red' : 'green');
    K.on(a, 'tgolang-c10-wn', k === 1);
    K.on(a, 'tgolang-c10-rd', k === 4);
    K.tset(a, 'tgolang-c10-rd', C10.code.race);
    K.cls(a, 'tgolang-c10-cnt tgolang-c10-g1 tgolang-c10-g2', 'tgolang-dimmed', k >= 5);
    K.on(a, 'tgolang-c10-rq tgolang-c10-to tgolang-c10-db tgolang-c10-ap tgolang-c10-w0 tgolang-c10-w1 tgolang-c10-w2', k >= 5);
    a.css('tgolang-c10-bar', 'width', k >= 6 ? '100%' : '0%');
    a.text('tgolang-c10-tov', k >= 7 ? D10.LIMIT + ' ms: Done' : k === 6 ? '実行中…' : '0 ms');
    var st = k >= 7 ? 'キャンセル' : k === 6 ? '処理中' : '開始';
    a.text('tgolang-c10-dbs', st); a.text('tgolang-c10-aps', st);
    K.tone(a, 'tgolang-c10-db tgolang-c10-ap', k >= 7 ? 'red' : k === 6 ? 'amber' : 'gray');
    K.wtone(a, 'tgolang-c10-w1 tgolang-c10-w2', k >= 7 ? 'tgolang-bad' : '');
    K.on(a, 'tgolang-c10-er', k === 7);
    K.on(a, 'tgolang-c10-sel', k === 8);
    K.on(a, 'tgolang-c10-moral', k >= 9);
  };
  var gBox = function (n, x) {
    return K.box('tgolang-c10-g' + n, x, 112, 170, '<div class="tgolang-hd">G' + n + '</div>' +
      K.field('tgolang-c10-g' + n + 'r', '読む', '') + K.field('tgolang-c10-g' + n + 'w', '書く', ''), 'blue');
  };
  S.push({
    level: 'adv', id: 'go-sync-context', title: '競合、ミューテックス、コンテキスト', pillar: '並行処理', file: 'views.go',
    tag: '2 つのゴルーチンが同じ変数に書くと<b>データ競合</b>になります。<b>ミューテックス</b>は共有データを守り、<b>コンテキスト</b>は不要になった仕事に止まるよう伝えます。',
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
      K.note('tgolang-c10-wn', 20, 312, 360, '1000 個のゴルーチンでは、合計が実行のたびに変わります (例: 947)。', 'red') +
      K.term('tgolang-c10-rd', 20, 262, 370) +
      K.box('tgolang-c10-rq', 420, 16, 360, '<div class="tgolang-hd">HTTP リクエスト</div>' + K.code(C10.code.req, '', true), 'gray') +
      K.box('tgolang-c10-to', 420, 98, 360, '<div class="tgolang-hd">' + esc(C10.code.to) + ' <span class="tgolang-type" id="tgolang-c10-tov"></span></div>' +
        '<div class="tgolang-prog"><i id="tgolang-c10-bar"></i></div>', 'amber') +
      K.box('tgolang-c10-db', 420, 208, 175, K.code(C10.code.db) + '<div class="tgolang-sub" id="tgolang-c10-dbs"></div>', 'gray') +
      K.box('tgolang-c10-ap', 605, 208, 175, K.code(C10.code.api) + '<div class="tgolang-sub" id="tgolang-c10-aps"></div>', 'gray') +
      K.chip('tgolang-c10-er', 420, 320, esc(C10.code.err), 'red') +
      K.box('tgolang-c10-sel', 420, 300, 360, '<div class="tgolang-hd">自分のゴルーチン</div>' + C10.code.sel.map(function (s) { return K.code(s); }).join(''), 'purple') +
      K.moral('tgolang-c10-moral', 'ミューテックスは共有データを守り、コンテキストは不要な仕事を止める'),
    steps: K.steps(R10, [
      [[1, 2, 3], 'views++ は 1 ステップに見えますが、<b>読む</b>・足す・<b>書く</b>の 3 つです。2 つのゴルーチンが両方とも 41 を読みます。', 3800],
      [[3, 5], '両方が 42 を書くので、1 回分の加算が<b>消えます</b>。1000 個なら合計が毎回変わります。これが<b>データ競合</b>です。', 4000, 'tgolang-c10-res'],
      [[7, 8, 9], '<b>sync.Mutex</b> は一度に 1 つのゴルーチンだけを通します。G1 がロックを持ち、G2 は mu.Lock() で待ちます。', 3800, 'tgolang-c10-lk'],
      [[10, 11, 12], 'G1 がアンロックし、G2 が 42 を読んで <b>43</b> を書きます。更新は失われず、合計は必ず 1000 です。', 3800, 'tgolang-c10-cntv'],
      [[13], '<b>レース検出器</b> (-race) はテスト中のメモリアクセスを見張り、同期されていないアクセスを報告します。CI で有効にしましょう。', 3800, 'tgolang-c10-rd'],
      [[15, 16, 17], '<b>コンテキスト</b>は期限とキャンセル信号を呼び出しの木の下へ運びます。このリクエストは最大 300 ms です。', 4000, 'tgolang-c10-to'],
      [[18], 'データベースのクエリも API 呼び出しも ctx を受け取ります。作業中も時計は進みます。', 3600],
      [[19, 20], '300 ms で ctx.Done() が閉じます。ctx を見ている処理はすべて止まり、エラーは <b>context deadline exceeded</b> です。', 4000, 'tgolang-c10-er'],
      [[22, 23, 24, 25, 26, 27], '自分のゴルーチンでは、本来の仕事と並べて <b>select</b> で ctx.Done() を見張り、発火したら ctx.Err() を返します。', 4000, 'tgolang-c10-sel'],
      [[7, 15], '<b>ミューテックス</b>は共有データを守り、<b>コンテキスト</b>は誰も必要としない仕事を止めます。', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-goroutines': {
      facts: [['go f()', 'f を並行に実行。呼び出し側は待たない'], ['sync.WaitGroup', 'Add(n) · Done() · Wait()。Go 1.25 で wg.Go(f) が追加'],
        ['GOMAXPROCS', 'Go のコードを同時に実行するスレッド数。既定は使える CPU 数'],
        ['errgroup', 'golang.org/x/sync/errgroup: ゴルーチンを待ち、最初のエラーを返す'],
        ['ループ変数', 'Go 1.22 以降、各回の反復で新しい変数になる']],
      pitfalls: ['ゴルーチンの中で wg.Add を呼ぶ: Add より先に Wait が動き、早く戻ってしまうことがあります。go の前に Add します。',
        '100 万件に 1 件ずつゴルーチンを起動すると、データベースが過負荷になり得ます。並行数を制限します (ワーカープールやセマフォ)。',
        'どのゴルーチンでも panic が起きると、そのゴルーチンで recover しない限りプログラム全体が落ちます。'],
      uses: ['3 つのバックエンドを同時に呼び、一番遅いものの時間で応答するページ。',
        '決まった数のワーカーでファイルを並列処理するバッチジョブ。'],
      interview: [{ q: 'Go における並行性と並列性の違いは?', a: '並行性は仕事を独立したゴルーチンに分けて組み立てること、並列性は実際に複数コアで同じ瞬間に動かすことです。Go は並行性を提供し、コアがあればスケジューラーが並列に実行します。' },
        { q: 'ゴルーチンが OS スレッドより軽いのはなぜ?', a: '必要に応じて伸びる小さなスタックで始まり、Go ランタイムがユーザー空間で少数の OS スレッドに割り当てるため、生成も切り替えもずっと安く済みます。' }]
    },
    'go-channels': {
      facts: [['make(chan T)', 'バッファなし: 送信と受信が出会う (受け渡し)'], ['make(chan T, n)', 'バッファあり: n 個たまったときだけ送信がブロック'],
        ['close(ch)', 'これ以上値はない。受信側はゼロ値と ok = false を得る'], ['select', '複数のチャネル操作を待つ。default でノンブロッキングに'],
        ['chan<- T / <-chan T', '関数シグネチャで使う送信専用 / 受信専用のチャネル型']],
      pitfalls: ['誰も受け取らない送信は永遠にブロックします。ゴルーチンリークです。',
        'チャネルを 2 回閉じる、または閉じた後に送ると panic です。close はただ 1 つの送信側に任せます。',
        'nil チャネルは送信も受信も永遠にブロックします。select で case を無効にするのに便利ですが、うっかりだと混乱のもとです。'],
      uses: ['パイプライン: 読む → 変換 → 書く、の各段をチャネルでつなぐ。',
        'ワーカープール: jobs チャネルから N 個のワーカーへ渡し、results チャネルで答えを集める。'],
      interview: [{ q: 'チャネルではなくミューテックスを選ぶのはどんなとき?', a: 'キャッシュやカウンターのような共有状態を守るならミューテックス。データの所有権を渡したり、ゴルーチン間で合図したりするなら (パイプラインやワーカープール) チャネルが向いています。' },
        { q: '閉じたチャネルから受信すると何が起きる?', a: 'まずバッファに残った値を受け取り、その後はすぐにゼロ値が返ります。2 値形式なら ok = false です。チャネルに対する range は終了します。' }]
    },
    'go-sync-context': {
      facts: [['sync.Mutex', 'Lock / Unlock。同時に持てるのは 1 つだけ'], ['sync.RWMutex', '複数の読み手か、1 つの書き手'],
        ['sync/atomic', 'ロックなしのカウンター (例: atomic.Int64)'], ['context.WithTimeout / WithCancel', '期限で / cancel() で終わるコンテキストを派生させる'],
        ['go test -race', 'テストが通ったコード経路のデータ競合を検出']],
      pitfalls: ['defer cancel() を忘れると、コンテキストのタイマーと資源が親の終了まで残ります。go vet が警告します。',
        'コンテキストを構造体のフィールドに保存すること。代わりに各呼び出しの最初の引数として ctx を渡します。',
        '遅い処理 (ネットワーク、ディスク) を呼ぶ間ロックを持つと、他のゴルーチンが全部待たされます。'],
      uses: ['ユーザーがブラウザのタブを閉じたら、データベースのクエリや外部呼び出しを止める。',
        'RWMutex で守られた、共有のメモリ内キャッシュ。'],
      interview: [{ q: 'コンテキストのキャンセルは実際に何を止める?', a: '強制的には何も止めません。ctx.Done() が閉じるだけで、それを見ているコード (データベースドライバー、HTTP クライアント、自分の select) が気づいて早めに戻ります。ctx を無視するコードは動き続けます。' },
        { q: 'レース検出器はプログラムに競合がないことを証明する?', a: 'いいえ。実際に通ったコード経路の競合しか報告しないので、テストと負荷の質次第です。ただし誤検出はありません。報告された競合は本物です。' }]
    }
  });
})();
