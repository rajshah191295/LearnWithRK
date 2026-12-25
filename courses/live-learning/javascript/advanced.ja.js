/* JavaScript track: Advanced lessons (level 'adv'). Uses the stage kit window.TJS from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tjavascript- (CSS: core.css, advanced.css). Services and figures are fictional. */
(function () {
  'use strict';
  var K = window.TJS, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 7. The event loop ======================= */
  /* Simulate the loop to get the print order: script first, then all microtasks, then one task. */
  var sim7 = (function () {
    var out = [], micro = [], tasks = [];
    out.push('A'); tasks.push('B'); micro.push('C'); micro.push('D'); out.push('E');
    while (micro.length) out.push(micro.shift());
    while (tasks.length) out.push(tasks.shift());
    return out;
  })();
  if (sim7.join(' ') !== 'A E C D B') throw new Error('event-loop: order');
  var BUSY7 = 300;
  var C7 = { code: {
    frames: ['main script', 'console.log("A")', 'setTimeout(cb, 0)', 'Promise.then(cb)', 'queueMicrotask(cb)', 'console.log("E")', '', 'cb → console.log("B")', 'busy() · ' + BUSY7 + ' ms'],
    out: ['', 'A', 'A', 'A', 'A', 'A E', 'A E C D', sim7.join(' '), sim7.join(' ')],
    timer: 'timer 0 ms → done', B: 'B', C: 'C', D: 'D', click: 'click', loop: 'event loop'
  } };
  var R7 = function (a, k) {
    K.on(a, 'v7-stack v7-web v7-mq v7-tq v7-out v7-loop', true);
    K.on(a, 'v7-f0', k <= 5 || k === 8);
    K.on(a, 'v7-f1', k !== 0 && k !== 6);
    a.text(P + 'v7-f1', esc(C7.code.frames[k]));
    K.tone(a, 'v7-f1', k === 8 ? 'red' : k === 7 ? 'green' : 'amber');
    K.txt(a, 'v7-outb', '<div class="g">' + esc(C7.code.out[k]) + '</div>');
    K.on(a, 'v7-tm', k >= 2 && k <= 5);
    K.on(a, 'v7-B', k >= 2 && k <= 6);
    K.on(a, 'v7-C', k >= 3 && k <= 5);
    K.on(a, 'v7-D', k >= 4 && k <= 5);
    K.on(a, 'v7-k0 v7-k1', k === 8);
    K.cls(a, 'v7-loop', 'tjavascript-run', k === 6 || k === 7);
    K.tone(a, 'v7-loop', k === 6 ? 'purple' : k === 7 ? 'blue' : 'gray');
    K.tone(a, 'v7-mq', k === 6 ? 'purple' : 'gray');
    K.tone(a, 'v7-tq', k === 7 ? 'blue' : k === 8 ? 'red' : 'gray');
    K.on(a, 'v7-n0', k === 0);
    K.on(a, 'v7-n6', k === 6);
    K.on(a, 'v7-n8', k === 8);
    K.on(a, 'v7-moral', k === 8);
  };
  S.push({
    level: 'adv', id: 'event-loop', title: 'イベントループ', pillar: 'ランタイム', file: 'order.js',
    tag: 'JavaScript は <b>1 本のスレッド</b>で動きます。コールバックはキューで待ち、<b>イベントループ</b>はコールスタックが空になったときだけそれを実行します。先に実行されるのは Promise です。',
    code: [
      'console.log("A");',
      'setTimeout(() => console.log("B"), 0);',
      'Promise.resolve()',
      '  .then(() => console.log("C"));',
      'queueMicrotask(() => console.log("D"));',
      'console.log("E");',
      '// prints: A E C D B',
      '',
      '// the loop, simplified',
      '// 1. run the script until the stack is empty',
      '// 2. run ALL microtasks (promise callbacks)',
      '// 3. run ONE task (timer, click), then 2',
      '',
      'function busy() {     // blocks 300 ms',
      '  const end = Date.now() + 300;',
      '  while (Date.now() < end) {}',
      '}'
    ].join('\n'),
    html:
      K.region('v7-stack', 20, 20, 220, 210, '<div class="tjavascript-hd">コールスタック</div>', 'amber') +
      K.chip('v7-f0', 36, 186, C7.code.frames[0], 'gray') +
      K.chip('v7-f1', 36, 146, '', 'amber') +
      K.region('v7-web', 260, 20, 240, 100, '<div class="tjavascript-hd">ブラウザ API</div>', 'gray') +
      K.chip('v7-tm', 276, 60, esc(C7.code.timer), 'gray') +
      K.con('v7-out', 520, 20, 260, 100) +
      K.region('v7-mq', 260, 136, 520, 74, '<div class="tjavascript-hd">マイクロタスクキュー · Promise</div>', 'gray') +
      K.chip('v7-C', 276, 168, C7.code.C, 'purple') + K.chip('v7-D', 326, 168, C7.code.D, 'purple') +
      K.region('v7-tq', 260, 224, 520, 74, '<div class="tjavascript-hd">タスクキュー · タイマー、クリック</div>', 'gray') +
      K.chip('v7-B', 276, 256, C7.code.B, 'blue') +
      K.chip('v7-k0', 326, 256, C7.code.click, 'amber') + K.chip('v7-k1', 396, 256, C7.code.click, 'amber') +
      K.chip('v7-loop', 20, 246, '↻ ' + C7.code.loop, 'gray') +
      K.note('v7-n0', 20, 314, 760, 'コールスタックは 1 つ: JavaScript は一度に 1 つのことしかしません。待つ仕事はブラウザに渡され、<b>キュー</b>を通って戻ってきます。', 'blue') +
      K.note('v7-n6', 20, 314, 760, 'スクリプトが終わり、スタックは空です。ループはまず<b>マイクロタスクキューをすべて</b>空にします: C、次に D です。', 'purple') +
      K.note('v7-n8', 20, 314, 760, 'busy() がスタックを占有している間、クリックはキューで待つだけで、ページは再描画できません。重い処理は小分けにするか、<b>Web Worker</b> に移します。', 'red') +
      K.moral('v7-moral', 'スタックは短く: ページはあなたを待っています'),
    steps: K.steps(R7, [
      [[8, 9], 'エンジンには<b>コールスタックが 1 つ</b>あります。その周りに、ブラウザ API(タイマー、ネットワーク)と 2 つのキューがあります。', 3600],
      [[0], 'console.log("A") がスタックに積まれて実行され、すぐに <b>A</b> を表示します。', 3200, 'v7-f1'],
      [[1], 'setTimeout はコールバックをブラウザに渡します。0 ms でも、コールバックは<b>タスクキュー</b>に入り、割り込むことはできません。', 3800, 'v7-B'],
      [[2, 3], 'Promise のコールバックは別のキュー、<b>マイクロタスクキュー</b>に入ります。', 3400, 'v7-C'],
      [[4], 'queueMicrotask は D を同じマイクロタスクキューの C の後ろに追加します。', 3200, 'v7-D'],
      [[5], 'console.log("E") はすぐに実行されます。ここまでの出力は <b>A E</b> です。', 3200, 'v7-out'],
      [[10], 'スタックが空になったので、<b>イベントループ</b>がマイクロタスクをすべて実行します: C、次に D です。', 3600, 'v7-loop'],
      [[11, 6], 'そのあとで初めて<b>タスクを 1 つ</b>取り出し、タイマーのコールバックが B を表示します。最終的な順番は <b>A E C D B</b> です。', 3800, 'v7-out'],
      [[13, 14, 15, 16], '長い同期ループはすべてを止めます: 300 ms の間、クリックはたまり、何も再描画されません。', 4000, 'v7-f1']
    ])
  });

  /* ======================= 8. Promises and async/await ======================= */
  var CALLS8 = [['getUser()', 300], ['getOrders()', 500], ['getNews()', 200]];
  var SEQ8 = CALLS8.reduce(function (s, c) { return s + c[1]; }, 0);
  var PAR8 = Math.max.apply(null, CALLS8.map(function (c) { return c[1]; }));
  var FAIL8 = CALLS8[2][1];
  if (SEQ8 !== 1000 || PAR8 !== 500 || FAIL8 !== 200) throw new Error('async-await: timings');
  var X8 = 200, PX8 = 0.55, Y8 = [70, 106, 142];
  var start8 = function (i, par) { return par ? 0 : CALLS8.slice(0, i).reduce(function (s, c) { return s + c[1]; }, 0); };
  var C8 = { code: {
    st: ['pending', 'fulfilled → value', 'rejected → error'],
    then: 'getUser().then(user => show(user));', aw: 'const user = await getUser();\nshow(user);',
    rej: 'Promise.all rejected at ' + FAIL8 + ' ms: Error: news 503',
    set: ['user: fulfilled', 'orders: fulfilled', 'news: rejected'],
    ticks: ['0', '500 ms', '1000 ms'],
    con6: [['await getUser()  // throws', 'm'], ['caught: Error: user 401', 'e'], ['showError("Please log in again")', 'g']],
    con7: [['const u = getUser();', 'm'], ['u', 'm'], ['Promise { <pending> }', 'e'], ['u.name', 'm'], ['undefined', 'e']]
  } };
  var R8 = function (a, k) {
    var tl = (k >= 2 && k <= 5) || k === 8, par = k >= 3;
    K.on(a, 'v8-s0 v8-s1 v8-s2 v8-sw1 v8-sw2', k === 0);
    K.on(a, 'v8-th v8-aw v8-eq', k === 1);
    K.on(a, 'v8-ax v8-t0 v8-t1 v8-t2', tl);
    CALLS8.forEach(function (c, i) {
      K.on(a, 'v8-l' + i + ' v8-b' + i, tl);
      K.mv(a, 'v8-b' + i, X8 + start8(i, par) * PX8, Y8[i]);
      K.css(a, 'v8-b' + i, 'width', Math.round(c[1] * PX8) + 'px');
      var bad = i === 2 && (k === 4 || k === 5);
      K.tone(a, 'v8-b' + i, bad ? 'red' : k === 5 || k === 8 ? 'green' : 'blue');
      K.css(a, 'v8-b' + i, 'opacity', k === 4 && i !== 2 ? '0.35' : '1');
    });
    K.on(a, 'v8-tot', tl && k !== 4);
    a.text(P + 'v8-tot', '合計: ' + (par ? PAR8 : SEQ8) + ' ms');
    K.tone(a, 'v8-tot', par ? 'green' : 'red');
    K.on(a, 'v8-fx', k === 4);
    K.on(a, 'v8-rej', k === 4);
    K.on(a, 'v8-r0 v8-r1 v8-r2', k === 5);
    K.on(a, 'v8-n2', k === 2);
    K.on(a, 'v8-n3', k === 3 || k === 8);
    K.on(a, 'v8-n5', k === 5);
    K.on(a, 'v8-con', k === 6 || k === 7);
    K.txt(a, 'v8-conb', K.lines(k === 7 ? C8.code.con7 : C8.code.con6));
    K.on(a, 'v8-n6', k === 6);
    K.on(a, 'v8-n7', k === 7);
    K.on(a, 'v8-moral', k === 8);
  };
  S.push({
    level: 'adv', id: 'async-await', title: 'Promise と async/await', pillar: '非同期', file: 'dashboard.js',
    tag: '<b>Promise</b> は後から届く値です。<b>await</b> を使うと普通のコードのように読め、<b>Promise.all</b> で複数をまとめて待てます。',
    code: [
      '// Hoshi Dash · fictional dashboard',
      'async function loadSlow() {',
      '  const user = await getUser();     // 300',
      '  const orders = await getOrders(); // 500',
      '  const news = await getNews();     // 200',
      '  return { user, orders, news };  // 1000 ms',
      '}',
      '',
      'async function loadFast() {',
      '  const [user, orders, news] =',
      '    await Promise.all(',
      '      [getUser(), getOrders(), getNews()]);',
      '  return { user, orders, news };  // 500 ms',
      '}',
      '',
      'const results = await Promise.allSettled(',
      '  [getUser(), getOrders(), getNews()]);',
      '// [{ status: "fulfilled", value }, …,',
      '//  { status: "rejected", reason }]',
      '',
      'try {',
      '  const user = await getUser();',
      '} catch (err) {',
      '  showError(err.message);',
      '}',
      '',
      'const u = getUser();  // forgot await',
      'u.name;               // undefined'
    ].join('\n'),
    html: K.svg(K.wire('v8-sw1', 'M 230 66 L 330 40') + K.wire('v8-sw2', 'M 230 86 L 330 120') +
        K.wire('v8-fx', 'M ' + (X8 + FAIL8 * PX8) + ' 60 L ' + (X8 + FAIL8 * PX8) + ' 176', { cls: 'tjavascript-bad', marker: 'none' })) +
      K.chip('v8-s0', 80, 60, C8.code.st[0], 'amber') +
      K.chip('v8-s1', 340, 24, esc(C8.code.st[1]), 'green') +
      K.chip('v8-s2', 340, 104, esc(C8.code.st[2]), 'red') +
      K.box('v8-th', 20, 30, 360, '<div class="hd">.then()</div>' + K.code(C8.code.then), 'gray') +
      K.box('v8-aw', 420, 30, 360, '<div class="hd">async / await</div>' + K.code(C8.code.aw), 'blue') +
      K.note('v8-eq', 20, 150, 760, '同じ Promise の 2 つの書き方です。<b>await</b> が止めるのはこの async 関数だけで、ページの他の部分は動き続けます。', 'blue') +
      CALLS8.map(function (c, i) {
        return K.plain('v8-l' + i, 20, Y8[i] + 2, K.code(c[0]), { w: 170 }) +
          K.plain('v8-b' + i, X8 + start8(i, false) * PX8, Y8[i], c[1] + ' ms', { cls: 'tjavascript-bar blue', style: 'width:' + Math.round(c[1] * PX8) + 'px;' });
      }).join('') +
      K.plain('v8-ax', X8, 180, '', { w: Math.round(1000 * PX8), cls: 'tjavascript-axis' }) +
      C8.code.ticks.map(function (t, i) { return K.plain('v8-t' + i, X8 + i * 500 * PX8 - 4, 188, t, { cls: 'tjavascript-tick' }); }).join('') +
      K.chip('v8-tot', 20, 214, '', 'red') +
      K.chip('v8-rej', 200, 214, esc(C8.code.rej), 'red') +
      C8.code.set.map(function (t, i) { return K.chip('v8-r' + i, 200 + i * 175, 214, t, i === 2 ? 'red' : 'green'); }).join('') +
      K.note('v8-n2', 20, 262, 760, '各 <b>await</b> は次の呼び出しが始まる前に待ちます。3 つの呼び出しは互いに依存しないので、時間の無駄です。', 'red') +
      K.note('v8-n3', 20, 262, 760, '3 つすべてを開始してから 1 回だけ待ちます: <b>Promise.all</b> は一番遅いものが終わったときに完了します。', 'green') +
      K.note('v8-n5', 20, 262, 760, '<b>Promise.allSettled</b> はすべてを待ち、それぞれの結果を返します。ページはユーザーと注文を表示し、「ニュースは表示できません」の枠も出せます。', 'green') +
      K.con('v8-con', 20, 30, 420) +
      K.note('v8-n6', 460, 30, 320, 'Promise が reject されると <b>await</b> が例外を投げるので、普通の <b>try / catch</b> で非同期のエラーを扱えます。', 'blue') +
      K.note('v8-n7', 460, 30, 320, 'await がないと、手元にあるのはユーザーではなく <b>Promise</b> です。リンター(no-floating-promises)が見つけてくれます。', 'red') +
      K.moral('v8-moral', '一緒に始めて、一緒に待つ'),
    steps: K.steps(R8, [
      [[0], 'Promise は <b>pending</b> で始まり、一度だけ確定します: 値を持って <b>fulfilled</b> になるか、エラーを持って <b>rejected</b> になるかです。', 3600],
      [[1, 2], '.then() と await は同じ Promise を読みます。await を使うと非同期のコードを上から下へ読めます。', 3600, 'v8-aw'],
      [[1, 2, 3, 4, 5, 6], 'await を 3 つ続けると 1 つずつ順番に実行されます: 300 + 500 + 200 = <b>1000 ms</b>。', 3800, 'v8-tot'],
      [[8, 9, 10, 11, 12], 'Promise.all は 3 つを同時に開始します。合計は一番遅い呼び出しの時間、<b>500 ms</b> で、半分になります。', 3800, 'v8-tot'],
      [[10, 11], 'どれか 1 つが失敗すると、Promise.all は<b>すぐに reject</b> され(ここでは 200 ms)、ほかの結果は失われます。', 3800, 'v8-rej'],
      [[15, 16, 17, 18], '<b>allSettled</b> は決して reject されません。すべての呼び出しを待ち、どれが成功したかを教えてくれます。', 3800],
      [[20, 21, 22, 23, 24], 'エラー: reject されると await が<b>例外を投げる</b>ので、try / catch で囲みます。', 3400, 'v8-con'],
      [[26, 27], 'よくあるミス: await の付け忘れです。手元には pending の Promise があり、u.name は undefined になります。', 3600, 'v8-con'],
      [[8, 9, 10, 11, 12], '独立した呼び出しは、一緒に始めて一緒に待ち、失敗したときの扱いを決めておきます。', 3400]
    ])
  });

  /* ======================= 9. fetch, errors and timeouts ======================= */
  var TRY9 = [['503', false], ['タイムアウト', false], ['200 OK', true]];
  var WAIT9 = [0, 1].map(function (i) { return 500 * Math.pow(2, i); });
  if (WAIT9.join() !== '500,1000' || TRY9.length !== 3) throw new Error('fetch-errors: backoff');
  var C9 = { code: {
    rows: [['200 OK', 'resolves · res.ok true → data'], ['404 Not Found', 'resolves! res.ok false'],
      ['offline / DNS / CORS', 'rejects · TypeError'], ['no answer in 5 s', 'rejects · TimeoutError'], ['ctrl.abort()', 'rejects · AbortError']],
    pk: ['GET /api/rooms', '200 { rooms }', '404', '✕', '…', 'abort'],
    tries: TRY9.map(function (t, i) { return 'try ' + (i + 1) + ' · ' + t[0]; }), waits: WAIT9.map(function (w) { return 'wait ' + w + ' ms'; }),
    srv: 'api.hoshi.example', cli: 'browser'
  } };
  var RX9 = [20, 175, 320, 475, 630];
  var R9 = function (a, k) {
    var table = k >= 1 && k <= 6;
    K.on(a, 'v9-cli v9-srv v9-w0', k <= 5);
    K.wt(a, 'v9-w0', k === 1 ? 'tjavascript-ok' : k === 2 ? 'tjavascript-amber' : k >= 3 ? 'tjavascript-bad' : 'tjavascript-blue');
    K.on(a, 'v9-pk', k <= 5);
    a.text(P + 'v9-pk', esc(C9.code.pk[k]));
    K.tone(a, 'v9-pk', k === 1 ? 'green' : k === 2 ? 'amber' : k >= 3 ? 'red' : 'blue');
    K.on(a, 'v9-tbl', table);
    C9.code.rows.forEach(function (r, i) {
      K.on(a, 'v9-r' + i, k >= i + 1);
      K.cls(a, 'v9-r' + i, 'tjavascript-hot', k === i + 1);
    });
    K.on(a, 'v9-n0', k === 0);
    K.on(a, 'v9-n2', k === 2);
    K.on(a, 'v9-n6', k === 6);
    TRY9.forEach(function (t, i) { K.on(a, 'v9-t' + i, k === 7); });
    K.on(a, 'v9-wt0 v9-wt1 v9-n7', k === 7);
    K.on(a, 'v9-sum', k === 8);
    K.on(a, 'v9-moral', k === 8);
  };
  S.push({
    level: 'adv', id: 'fetch-errors', title: 'fetch、エラー、タイムアウト', pillar: 'ネットワーク', file: 'api.js',
    tag: '<b>fetch</b> が reject されるのは、リクエストに応答がまったくないときだけです。404 や 500 でも <b>resolve</b> されます: <b>res.ok</b> を確認し、必ずタイムアウトを設定します。',
    code: [
      'async function getJSON(url, ms = 5000) {',
      '  const res = await fetch(url, {',
      '    signal: AbortSignal.timeout(ms),',
      '  });',
      '  if (!res.ok) {',
      '    const e = new Error(`HTTP ${res.status}`);',
      '    e.status = res.status;',
      '    throw e;',
      '  }',
      '  return res.json();',
      '}',
      '',
      '// 404 or 500: fetch still RESOLVES',
      '// offline, DNS, CORS: REJECTS (TypeError)',
      '// too slow: rejects with TimeoutError',
      '',
      'const ctrl = new AbortController();',
      'fetch("/api/search?q=kyoto",',
      '  { signal: ctrl.signal });',
      'ctrl.abort();             // AbortError',
      '',
      'async function withRetry(fn, tries = 3) {',
      '  for (let i = 0; ; i++) {',
      '    try { return await fn(); }',
      '    catch (e) {',
      '      const last = i + 1 >= tries;',
      '      if (last || e.status < 500) throw e;',
      '      await sleep(500 * 2 ** i); // 500, 1000',
      '    }',
      '  }',
      '}'
    ].join('\n'),
    html: K.svg(K.wire('v9-w0', 'M 182 62 L 596 62', { marker: 'none' })) +
      K.box('v9-cli', 20, 30, 160, '<div class="hd">' + C9.code.cli + '</div><div class="tjavascript-sub">getJSON()</div>', 'blue') +
      K.box('v9-srv', 600, 30, 180, '<div class="hd">' + C9.code.srv + '</div><div class="tjavascript-sub">架空の API</div>', 'gray') +
      K.chip('v9-pk', 330, 48, '', 'blue') +
      K.note('v9-n0', 20, 130, 760, '<b>fetch(url)</b> は <b>Response</b> の Promise を返します。確定するのはレスポンスヘッダーが届いたときで、本文の読み込みが終わったときではありません。', 'blue') +
      K.box('v9-tbl', 20, 120, 520, '<div class="tjavascript-hd">ケースごとの fetch の動き</div>' +
        C9.code.rows.map(function (r, i) { return K.field('v9-r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      K.note('v9-n2', 560, 150, 220, '404 は<b>応答</b>なので、Promise は resolve されます。res.ok を確認しないと、エラーページをデータとして読んでしまいます。', 'amber') +
      K.note('v9-n6', 560, 150, 220, '<b>getJSON</b> はあらゆる失敗を例外に変えるので、1 つの try / catch ですべて扱えます。', 'green') +
      TRY9.map(function (t, i) { return K.chip('v9-t' + i, RX9[i * 2], 150, esc(C9.code.tries[i]), t[1] ? 'green' : 'red'); }).join('') +
      WAIT9.map(function (w, i) { return K.chip('v9-wt' + i, RX9[i * 2 + 1], 150, C9.code.waits[i], 'gray'); }).join('') +
      K.note('v9-n7', 20, 210, 760, '再試行するのは次は成功しそうなものだけ: 5xx エラーとタイムアウトです。404 は何度でも同じ答えなので再試行しません。待ち時間は倍になっていきます: <b>バックオフ</b>。', 'blue') +
      K.box('v9-sum', 20, 40, 760, '<div class="tjavascript-hd">安全なリクエスト</div>' +
        K.field('v9-s0', 'タイムアウト', 'AbortSignal.timeout(ms)') + K.field('v9-s1', 'HTTP エラー', 'if (!res.ok) throw') +
        K.field('v9-s2', 'キャンセル', 'AbortController') + K.field('v9-s3', '再試行', '5xx / タイムアウト、バックオフ付き'), 'green') +
      K.moral('v9-moral', 'fetch は 404 でも resolve: res.ok を確認しタイムアウトを設定'),
    steps: K.steps(R9, [
      [[0, 1], 'getJSON は <b>fetch</b> で架空の予約 API にリクエストを送ります。', 3400, 'v9-pk'],
      [[1, 9], '正常な場合: ステータス 200 で <b>res.ok</b> は true、<b>res.json()</b> で本文を読みます。', 3400, 'v9-r0'],
      [[4, 5, 6, 7, 12], '<b>404</b> の場合: fetch はそれでも resolve されます。res.ok を確認して、自分で例外を投げる必要があります。', 3800, 'v9-r1'],
      [[13], '応答がまったくない場合(オフライン、DNS、CORS によるブロック): ここで初めて fetch は TypeError で <b>reject</b> されます。', 3600, 'v9-r2'],
      [[2, 14], '応答しないサーバーを相手にすると永遠に待ち続けます。<b>AbortSignal.timeout</b> は TimeoutError で reject します。', 3800, 'v9-r3'],
      [[16, 17, 18, 19], '自分でキャンセルすることもできます: <b>AbortController</b> はリクエストを AbortError で終わらせます。', 3600, 'v9-r4'],
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'getJSON はこれらをすべて包むので、呼び出し側のルールは 1 つだけ: データを返すか、例外を投げるかです。', 3600, 'v9-tbl'],
      [[21, 22, 23, 24, 25, 26, 27], '<b>withRetry</b> は 500 ms 後、次に 1000 ms 後に再試行します。対象はサーバーエラーとタイムアウトだけです。', 4000],
      [[0, 2, 4], 'すべてのリクエストに 4 つの習慣: タイムアウト、res.ok の確認、キャンセルの手段、慎重な再試行。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-loop': {
      facts: [['コールスタック', 'いま実行中の関数。一度に 1 つ'],
        ['タスク(マクロタスク)', 'タイマー、クリック、ネットワークイベントなどのキューに入ったコールバック。ループ 1 周に 1 つ'],
        ['マイクロタスク', 'Promise のコールバックや queueMicrotask。次のタスクの前にすべて実行される'],
        ['長いタスク', 'メインスレッドを 50 ms 以上占有し、クリックや描画を遅らせる処理']],
      pitfalls: ['setTimeout(fn, 0) が「すぐ」実行されると思うこと。スタックとすべてのマイクロタスクを待ちます。',
        'メインスレッドでの重いループ(大きなファイルの解析、100 万行の並べ替え)でページが固まること。',
        'マイクロタスクが延々と続き、タイマーや描画が実行されなくなること。'],
      uses: ['バグ報告にある不思議なログの順番を説明する。',
        'UI の応答性を保つ: setTimeout で処理を小分けにするか、Web Worker に移す。'],
      interview: [{ q: 'A、B、C はどの順で表示されますか? log("A"); setTimeout(() => log("B")); Promise.resolve().then(() => log("C"));', a: 'A、C、B。まず同期コード、次にマイクロタスク(Promise)、最後にタスク(タイマー)です。' },
        { q: 'JavaScript はシングルスレッドですか?', a: 'あなたのコードは 1 本のメインスレッドと 1 つのコールスタックで動きます。ブラウザは I/O を並行して行い、Web Worker を使えば DOM を共有しない別のスレッドを使えます。' }]
    },
    'async-await': {
      facts: [['Promise', 'まだ準備できていない値を表すオブジェクト。pending のあと fulfilled か rejected になる'],
        ['async function', '常に Promise を返す。中では await を使える'],
        ['Promise.all', 'すべてを待つ。1 つでも reject されるとすぐに reject'],
        ['Promise.allSettled', 'すべてを待つ。決して reject されない。Promise ごとに状態を返す']],
      pitfalls: ['独立した呼び出しを 1 つずつ await すること(「ウォーターフォール」)。',
        'await を忘れて、値ではなく Promise を扱ってしまうこと。',
        'forEach の中で await を使うこと。forEach は待ちません。for...of か、map と Promise.all を使います。'],
      uses: ['複数の API からダッシュボードを並行して読み込む。',
        '1 つのサービスが落ちているときに、ページの一部だけを表示する(allSettled)。'],
      interview: [{ q: 'Promise.all と Promise.allSettled の違いは?', a: 'all は最初の失敗で reject され、すべて成功したときだけ値を返します。allSettled はすべての Promise を待ち、それぞれの状態を返します。' },
        { q: 'await はスレッドを止めますか?', a: 'いいえ。止まるのはその async 関数だけで、Promise が確定するまでイベントループはほかの仕事を続けます。' }]
    },
    'fetch-errors': {
      facts: [['res.ok', 'ステータス 200〜299 のとき true'],
        ['fetch の TypeError', 'ネットワークレベルの失敗: オフライン、DNS、CORS によるブロック'],
        ['AbortSignal.timeout(ms)', 'ms 後に中止するシグナル。TimeoutError で reject される'],
        ['バックオフ', '再試行のたびに待ち時間を延ばすこと(500 ms、1 秒、2 秒…)。苦しんでいるサーバーが回復できる']],
      pitfalls: ['res.ok を確認せずに res.json() を呼び、HTML のエラーページで失敗すること。',
        'タイムアウトがなく、応答しないサーバーのせいでスピナーが永遠に回り続けること。',
        '繰り返すと危険な POST リクエストを再試行すること(カードに二重請求するかもしれません)。'],
      uses: ['フロントエンド全体で使う共通の getJSON / apiClient ヘルパー。',
        'ユーザーが入力を続けたりページを離れたりしたときに、古いリクエストをキャンセルする。'],
      interview: [{ q: '500 のレスポンスで fetch は reject されますか?', a: 'いいえ。fetch はどんな HTTP レスポンスでも resolve され、reject されるのはネットワークの失敗か中止のときだけです。res.ok か res.status を確認します。' },
        { q: 'fetch にタイムアウトを付けるには?', a: 'signal: AbortSignal.timeout(ms) を渡すか、AbortController を使ってタイマーから abort() を呼びます。' }]
    }
  });
})();
