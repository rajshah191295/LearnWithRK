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
    level: 'adv', id: 'event-loop', title: 'The Event Loop', pillar: 'Runtime', file: 'order.js',
    tag: 'JavaScript runs on <b>one thread</b>. Callbacks wait in queues, and the <b>event loop</b> runs them only when the call stack is empty: promises first.',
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
      K.region('v7-stack', 20, 20, 220, 210, '<div class="tjavascript-hd">Call stack</div>', 'amber') +
      K.chip('v7-f0', 36, 186, C7.code.frames[0], 'gray') +
      K.chip('v7-f1', 36, 146, '', 'amber') +
      K.region('v7-web', 260, 20, 240, 100, '<div class="tjavascript-hd">Browser APIs</div>', 'gray') +
      K.chip('v7-tm', 276, 60, esc(C7.code.timer), 'gray') +
      K.con('v7-out', 520, 20, 260, 100) +
      K.region('v7-mq', 260, 136, 520, 74, '<div class="tjavascript-hd">Microtask queue · promises</div>', 'gray') +
      K.chip('v7-C', 276, 168, C7.code.C, 'purple') + K.chip('v7-D', 326, 168, C7.code.D, 'purple') +
      K.region('v7-tq', 260, 224, 520, 74, '<div class="tjavascript-hd">Task queue · timers, clicks</div>', 'gray') +
      K.chip('v7-B', 276, 256, C7.code.B, 'blue') +
      K.chip('v7-k0', 326, 256, C7.code.click, 'amber') + K.chip('v7-k1', 396, 256, C7.code.click, 'amber') +
      K.chip('v7-loop', 20, 246, '↻ ' + C7.code.loop, 'gray') +
      K.note('v7-n0', 20, 314, 760, 'One call stack: JavaScript does one thing at a time. Waiting work is handed to the browser and comes back through the <b>queues</b>.', 'blue') +
      K.note('v7-n6', 20, 314, 760, 'The script is done and the stack is empty. The loop first empties the <b>whole microtask queue</b>: C, then D.', 'purple') +
      K.note('v7-n8', 20, 314, 760, 'While busy() holds the stack, clicks just wait in the queue and the page cannot repaint. Split long work into chunks or move it to a <b>Web Worker</b>.', 'red') +
      K.moral('v7-moral', 'Keep the stack short: the page waits for you'),
    steps: K.steps(R7, [
      [[8, 9], 'The engine has <b>one call stack</b>. Around it: browser APIs (timers, network) and two queues.', 3600],
      [[0], 'console.log("A") goes on the stack, runs, and prints <b>A</b> at once.', 3200, 'v7-f1'],
      [[1], 'setTimeout hands the callback to the browser. Even with 0 ms, the callback goes to the <b>task queue</b>; it cannot cut in.', 3800, 'v7-B'],
      [[2, 3], 'A promise callback goes to a different queue: the <b>microtask queue</b>.', 3400, 'v7-C'],
      [[4], 'queueMicrotask adds D to the same microtask queue, behind C.', 3200, 'v7-D'],
      [[5], 'console.log("E") runs right away. So far the output is <b>A E</b>.', 3200, 'v7-out'],
      [[10], 'The stack is empty, so the <b>event loop</b> runs every microtask: C, then D.', 3600, 'v7-loop'],
      [[11, 6], 'Only then does it take <b>one task</b>: the timer callback prints B. Final order: <b>A E C D B</b>.', 3800, 'v7-out'],
      [[13, 14, 15, 16], 'A long synchronous loop blocks everything: clicks queue up and nothing repaints for 300 ms.', 4000, 'v7-f1']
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
    a.text(P + 'v8-tot', 'total: ' + (par ? PAR8 : SEQ8) + ' ms');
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
    level: 'adv', id: 'async-await', title: 'Promises and async/await', pillar: 'Async', file: 'dashboard.js',
    tag: 'A <b>promise</b> is a value that arrives later. <b>await</b> reads it like normal code; <b>Promise.all</b> waits for many at once.',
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
      K.note('v8-eq', 20, 150, 760, 'Same promise, two spellings. <b>await</b> pauses only this async function; the rest of the page keeps running.', 'blue') +
      CALLS8.map(function (c, i) {
        return K.plain('v8-l' + i, 20, Y8[i] + 2, K.code(c[0]), { w: 170 }) +
          K.plain('v8-b' + i, X8 + start8(i, false) * PX8, Y8[i], c[1] + ' ms', { cls: 'tjavascript-bar blue', style: 'width:' + Math.round(c[1] * PX8) + 'px;' });
      }).join('') +
      K.plain('v8-ax', X8, 180, '', { w: Math.round(1000 * PX8), cls: 'tjavascript-axis' }) +
      C8.code.ticks.map(function (t, i) { return K.plain('v8-t' + i, X8 + i * 500 * PX8 - 4, 188, t, { cls: 'tjavascript-tick' }); }).join('') +
      K.chip('v8-tot', 20, 214, '', 'red') +
      K.chip('v8-rej', 200, 214, esc(C8.code.rej), 'red') +
      C8.code.set.map(function (t, i) { return K.chip('v8-r' + i, 200 + i * 175, 214, t, i === 2 ? 'red' : 'green'); }).join('') +
      K.note('v8-n2', 20, 262, 760, 'Each <b>await</b> waits before the next call even starts. The three calls do not depend on each other, so this wastes time.', 'red') +
      K.note('v8-n3', 20, 262, 760, 'Start all three, then wait once: <b>Promise.all</b> finishes when the slowest one does.', 'green') +
      K.note('v8-n5', 20, 262, 760, '<b>Promise.allSettled</b> waits for all and reports each result, so the page can show user and orders and a "news unavailable" box.', 'green') +
      K.con('v8-con', 20, 30, 420) +
      K.note('v8-n6', 460, 30, 320, 'A rejected promise makes <b>await</b> throw, so the normal <b>try / catch</b> handles async errors.', 'blue') +
      K.note('v8-n7', 460, 30, 320, 'Without await you hold the <b>promise</b>, not the user. Linters (no-floating-promises) catch this.', 'red') +
      K.moral('v8-moral', 'Start together, await together'),
    steps: K.steps(R8, [
      [[0], 'A promise starts <b>pending</b>, then settles once: <b>fulfilled</b> with a value or <b>rejected</b> with an error.', 3600],
      [[1, 2], '.then() and await read the same promise. await makes async code read top to bottom.', 3600, 'v8-aw'],
      [[1, 2, 3, 4, 5, 6], 'Three awaits in a row run one after another: 300 + 500 + 200 = <b>1000 ms</b>.', 3800, 'v8-tot'],
      [[8, 9, 10, 11, 12], 'Promise.all starts them together. The total is the slowest call: <b>500 ms</b>, half the time.', 3800, 'v8-tot'],
      [[10, 11], 'If any one fails, Promise.all <b>rejects at once</b> (here at 200 ms) and the other results are lost.', 3800, 'v8-rej'],
      [[15, 16, 17, 18], '<b>allSettled</b> never rejects. It waits for every call and tells you which ones worked.', 3800],
      [[20, 21, 22, 23, 24], 'Errors: a rejection makes await <b>throw</b>, so wrap it in try / catch.', 3400, 'v8-con'],
      [[26, 27], 'The classic slip: a missing await. You get a pending promise, and u.name is undefined.', 3600, 'v8-con'],
      [[8, 9, 10, 11, 12], 'Independent calls: start them together, await them together, and decide how to handle a failure.', 3400]
    ])
  });

  /* ======================= 9. fetch, errors and timeouts ======================= */
  var TRY9 = [['503', false], ['timeout', false], ['200 OK', true]];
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
    level: 'adv', id: 'fetch-errors', title: 'fetch, Errors and Timeouts', pillar: 'Network', file: 'api.js',
    tag: '<b>fetch</b> only rejects when the request never gets an answer. A 404 or 500 still <b>resolves</b>: check <b>res.ok</b>, and always set a timeout.',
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
      K.box('v9-srv', 600, 30, 180, '<div class="hd">' + C9.code.srv + '</div><div class="tjavascript-sub">fictional API</div>', 'gray') +
      K.chip('v9-pk', 330, 48, '', 'blue') +
      K.note('v9-n0', 20, 130, 760, '<b>fetch(url)</b> returns a promise of a <b>Response</b>. It settles when the response headers arrive, not when the body has loaded.', 'blue') +
      K.box('v9-tbl', 20, 120, 520, '<div class="tjavascript-hd">What fetch does in each case</div>' +
        C9.code.rows.map(function (r, i) { return K.field('v9-r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      K.note('v9-n2', 560, 150, 220, 'A 404 is an <b>answer</b>, so the promise resolves. Without the res.ok check, you parse an error page as data.', 'amber') +
      K.note('v9-n6', 560, 150, 220, '<b>getJSON</b> turns every failure into a thrown error, so one try / catch handles them all.', 'green') +
      TRY9.map(function (t, i) { return K.chip('v9-t' + i, RX9[i * 2], 150, esc(C9.code.tries[i]), t[1] ? 'green' : 'red'); }).join('') +
      WAIT9.map(function (w, i) { return K.chip('v9-wt' + i, RX9[i * 2 + 1], 150, C9.code.waits[i], 'gray'); }).join('') +
      K.note('v9-n7', 20, 210, 760, 'Retry only what may work next time: 5xx errors and timeouts. A 404 gives the same answer every time, so it is not retried. The wait doubles: <b>backoff</b>.', 'blue') +
      K.box('v9-sum', 20, 40, 760, '<div class="tjavascript-hd">A safe request</div>' +
        K.field('v9-s0', 'timeout', 'AbortSignal.timeout(ms)') + K.field('v9-s1', 'HTTP errors', 'if (!res.ok) throw') +
        K.field('v9-s2', 'cancel', 'AbortController') + K.field('v9-s3', 'retry', '5xx / timeout, with backoff'), 'green') +
      K.moral('v9-moral', 'fetch resolves on 404: check res.ok and set a timeout'),
    steps: K.steps(R9, [
      [[0, 1], 'getJSON sends a request to a fictional booking API with <b>fetch</b>.', 3400, 'v9-pk'],
      [[1, 9], 'The happy path: status 200, <b>res.ok</b> is true, and <b>res.json()</b> reads the body.', 3400, 'v9-r0'],
      [[4, 5, 6, 7, 12], 'A <b>404</b>: fetch still resolves. You must check res.ok and throw yourself.', 3800, 'v9-r1'],
      [[13], 'No answer at all (offline, DNS, blocked by CORS): now fetch <b>rejects</b> with a TypeError.', 3600, 'v9-r2'],
      [[2, 14], 'A server that never answers would hang forever. <b>AbortSignal.timeout</b> rejects with a TimeoutError.', 3800, 'v9-r3'],
      [[16, 17, 18, 19], 'You can cancel yourself too: an <b>AbortController</b> ends the request with an AbortError.', 3600, 'v9-r4'],
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'getJSON wraps all of it, so callers see one simple rule: it returns data or it throws.', 3600, 'v9-tbl'],
      [[21, 22, 23, 24, 25, 26, 27], '<b>withRetry</b> tries again after 500 ms, then 1000 ms, for server errors and timeouts only.', 4000],
      [[0, 2, 4], 'Four habits for every request: a timeout, a res.ok check, a way to cancel, and careful retries.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-loop': {
      facts: [['Call stack', 'The functions running right now; one at a time'],
        ['Task (macrotask)', 'A queued callback such as a timer, a click or a network event; one per loop turn'],
        ['Microtask', 'A promise callback or queueMicrotask; all of them run before the next task'],
        ['Long task', 'Work that holds the main thread for 50 ms or more and delays clicks and painting']],
      pitfalls: ['Expecting setTimeout(fn, 0) to run "now": it waits for the stack and all microtasks.',
        'Heavy loops on the main thread (parsing a big file, sorting 1 million rows) that freeze the page.',
        'An endless chain of microtasks, which starves timers and rendering.'],
      uses: ['Explaining strange log order in bug reports.',
        'Keeping the UI responsive: chunk work with setTimeout or move it to a Web Worker.'],
      interview: [{ q: 'In what order do A, B, C print? log("A"); setTimeout(() => log("B")); Promise.resolve().then(() => log("C"));', a: 'A, C, B. Synchronous code first, then microtasks (the promise), then tasks (the timer).' },
        { q: 'Is JavaScript single-threaded?', a: 'Your code runs on one main thread with one call stack. The browser does I/O in parallel, and Web Workers give extra threads with no shared DOM.' }]
    },
    'async-await': {
      facts: [['Promise', 'An object for a value that is not ready yet: pending, then fulfilled or rejected'],
        ['async function', 'Always returns a promise; inside it you may use await'],
        ['Promise.all', 'Waits for all; rejects as soon as one rejects'],
        ['Promise.allSettled', 'Waits for all; never rejects; reports status per promise']],
      pitfalls: ['Awaiting independent calls one by one (a "waterfall").',
        'Forgetting await, so you work with a promise instead of a value.',
        'Using await inside forEach: forEach does not wait. Use for...of or Promise.all with map.'],
      uses: ['Loading a dashboard from several APIs in parallel.',
        'Showing partial pages when one service is down (allSettled).'],
      interview: [{ q: 'Promise.all vs Promise.allSettled?', a: 'all rejects on the first failure and gives values only if all succeed; allSettled waits for every promise and returns a status for each.' },
        { q: 'Does await block the thread?', a: 'No. It pauses only the async function; the event loop keeps running other work until the promise settles.' }]
    },
    'fetch-errors': {
      facts: [['res.ok', 'true for status 200–299'],
        ['TypeError from fetch', 'Network-level failure: offline, DNS, CORS block'],
        ['AbortSignal.timeout(ms)', 'A signal that aborts after ms, rejecting with a TimeoutError'],
        ['Backoff', 'Waiting longer between each retry (500 ms, 1 s, 2 s…) so a struggling server can recover']],
      pitfalls: ['Calling res.json() without checking res.ok, then failing on an HTML error page.',
        'No timeout, so a hanging server leaves the spinner forever.',
        'Retrying POST requests that are not safe to repeat (you may charge a card twice).'],
      uses: ['A shared getJSON / apiClient helper used by the whole front end.',
        'Cancelling stale requests when the user types or leaves the page.'],
      interview: [{ q: 'Does fetch reject on a 500 response?', a: 'No. fetch resolves for any HTTP response; it rejects only on network failure or abort. Check res.ok or res.status.' },
        { q: 'How do you put a timeout on fetch?', a: 'Pass signal: AbortSignal.timeout(ms), or use an AbortController and call abort() from a timer.' }]
    }
  });
})();
