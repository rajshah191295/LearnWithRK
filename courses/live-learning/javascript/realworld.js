/* JavaScript track: Real-world lessons (level 'pro'). Uses the stage kit window.TJS from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tjavascript- (CSS: core.css, realworld.css).
 * Companies, tickets and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJS, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 10. Incident: the search box race ======================= */
  var Q10 = ['k', 'ky', 'kyo', 'kyot', 'kyoto'];
  var SEND10 = [0, 120, 240, 360, 480], DUR10 = [400, 350, 900, 300, 250];
  var ARR10 = SEND10.map(function (s, i) { return s + DUR10[i]; });
  var LAST10 = ARR10.indexOf(Math.max.apply(null, ARR10));
  var WAIT10 = 300, FIRE10 = SEND10[4] + WAIT10, DONE10 = FIRE10 + DUR10[4];
  var PSEND10 = SEND10[2] + WAIT10, PDUR10 = 600;
  if (ARR10.join() !== '400,470,1140,660,730' || LAST10 !== 2 || FIRE10 !== 780 || DONE10 !== 1030 ||
      PSEND10 !== 540 || PSEND10 + PDUR10 <= DONE10) throw new Error('search-race: timings');
  var X10 = 170, PX10 = 0.45, Y10 = [40, 74, 108, 142, 176];
  var px10 = function (ms) { return Math.round(ms * PX10); };
  var C10 = { code: {
    q: Q10.map(function (q) { return 'q = "' + q + '"'; }),
    scrBad: 'screen: results for "kyo"', scrOk: 'screen: results for "kyoto"',
    ticks: ['0', '600 ms', '1200 ms'], ab: 'aborted'
  } };
  var R10 = function (a, k) {
    var tl = k >= 1 && k <= 6;
    K.on(a, 'v10-tk', k === 0);
    K.on(a, 'v10-ax v10-t0 v10-t1 v10-t2', tl);
    Q10.forEach(function (q, i) {
      K.on(a, 'v10-l' + i, tl);
      var showB = k === 1 || k === 2 || (i === 4 && k >= 4 && k <= 6);
      K.on(a, 'v10-b' + i, showB);
      var start = (i === 4 && k >= 4) ? FIRE10 : SEND10[i];
      var w = k === 1 ? 10 : DUR10[i];
      K.mv(a, 'v10-b' + i, X10 + px10(start), Y10[i]);
      K.css(a, 'v10-b' + i, 'width', px10(w) + 'px');
      a.text(P + 'v10-b' + i, k === 1 ? '' : DUR10[i] + ' ms');
      K.tone(a, 'v10-b' + i, k === 2 ? (i === LAST10 ? 'red' : 'gray') : k >= 4 ? 'green' : 'blue');
      K.on(a, 'v10-d' + i, k === 3 || k === 4);
    });
    K.on(a, 'v10-p', k === 5 || k === 6);
    K.css(a, 'v10-p', 'width', px10(k === 6 ? FIRE10 - PSEND10 : PDUR10) + 'px');
    a.text(P + 'v10-p', k === 6 ? C10.code.ab : PDUR10 + ' ms');
    K.tone(a, 'v10-p', k === 6 ? 'gray' : 'red');
    var bad = k === 2 || k === 5;
    K.on(a, 'v10-scr', k === 2 || k >= 4 && k <= 6);
    a.text(P + 'v10-scr', esc(bad ? C10.code.scrBad : C10.code.scrOk));
    K.tone(a, 'v10-scr', bad ? 'red' : 'green');
    K.on(a, 'v10-n1', k === 1);
    K.on(a, 'v10-n2', k === 2);
    K.on(a, 'v10-n3', k === 3);
    K.on(a, 'v10-n4', k === 4);
    K.on(a, 'v10-n5', k === 5);
    K.on(a, 'v10-n6', k === 6);
    K.on(a, 'v10-res', k >= 7);
    K.on(a, 'v10-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'search-race', title: 'Incident: The Search Box Race', pillar: 'Incident', file: 'search.js',
    tag: 'A live search sends a request <b>per key</b>, and a slow old answer lands last. Fix it with a <b>debounce</b> and by <b>aborting</b> stale requests.',
    code: [
      '// Hoshi Travel · fictional · search box',
      'input.addEventListener("input", (e) => {',
      '  search(e.target.value);   // every key!',
      '});',
      '',
      'async function search(q) {',
      '  const url = "/api/places?q=" +',
      '    encodeURIComponent(q);',
      '  const res = await fetch(url);',
      '  render(await res.json()); // last wins',
      '}',
      '',
      '// fix 1: wait for a pause in typing',
      'function debounce(fn, ms) {',
      '  let t;',
      '  return (...args) => {',
      '    clearTimeout(t);',
      '    t = setTimeout(() => fn(...args), ms);',
      '  };',
      '}',
      'input.addEventListener("input",',
      '  debounce((e) => search(e.target.value), 300));',
      '',
      '// fix 2: cancel the stale request',
      'let ctrl;',
      'async function search(q) {',
      '  ctrl?.abort();           // stop the old one',
      '  ctrl = new AbortController();',
      '  const res = await fetch(urlFor(q),',
      '    { signal: ctrl.signal });',
      '  render(await res.json());',
      '}   // (catch and ignore AbortError)'
    ].join('\n'),
    html:
      K.box('v10-tk', 20, 30, 760, '<div class="hd">Ticket HT-482 · "Search shows the wrong city"</div>' +
        K.field('v10-k0', 'reports this week', '37') + K.field('v10-k1', 'requests per search', '5') +
        K.field('v10-k2', 'API rate-limit errors (429)', 'daily') +
        '<div class="tjavascript-sub">A user types "kyoto" and sees hotels for "kyo".</div>', 'red') +
      Q10.map(function (q, i) {
        return K.plain('v10-l' + i, 20, Y10[i] + 2, K.code(C10.code.q[i]), { w: 140 }) +
          K.plain('v10-b' + i, X10 + px10(SEND10[i]), Y10[i], '', { cls: 'tjavascript-bar blue', style: 'width:' + px10(DUR10[i]) + 'px;' }) +
          K.plain('v10-d' + i, X10 + px10(SEND10[i]), Y10[i], i === 4 ? WAIT10 + ' ms' : 'reset', { cls: 'tjavascript-bar amber', style: 'width:' + px10(i === 4 ? WAIT10 : SEND10[i + 1] - SEND10[i]) + 'px;' });
      }).join('') +
      K.plain('v10-p', X10 + px10(PSEND10), Y10[2], '', { cls: 'tjavascript-bar red', style: 'width:' + px10(PDUR10) + 'px;' }) +
      K.plain('v10-ax', X10, 210, '', { w: px10(1200), cls: 'tjavascript-axis' }) +
      C10.code.ticks.map(function (t, i) { return K.plain('v10-t' + i, X10 + px10(i * 600) - 4, 218, t, { cls: 'tjavascript-tick' }); }).join('') +
      K.chip('v10-scr', 20, 244, '', 'red') +
      K.note('v10-n1', 20, 290, 760, 'Every key press fires a request: five requests for one word. The server does five times the work.', 'blue') +
      K.note('v10-n2', 20, 290, 760, 'Answers come back in any order. The slow request for "kyo" arrives <b>last</b>, so its results replace the right ones.', 'red') +
      K.note('v10-n3', 20, 290, 760, '<b>Debounce</b>: each key restarts a 300 ms timer. Only when the user pauses does the timer finish.', 'amber') +
      K.note('v10-n4', 20, 290, 760, 'One request instead of five, sent at 780 ms, with the full word. The screen is right.', 'green') +
      K.note('v10-n5', 20, 290, 760, 'But debounce alone is not a fix: if the user pauses after "kyo", that request can still arrive after "kyoto".', 'red') +
      K.note('v10-n6', 20, 290, 760, 'Each new search <b>aborts</b> the previous one. A cancelled request can never render, so the last <b>typed</b> query wins.', 'green') +
      K.box('v10-res', 20, 30, 760, '<div class="hd">After the fix (two weeks, fictional)</div>' +
        K.field('v10-r0', 'requests per search', '5 → 1.2') + K.field('v10-r1', 'wrong-city reports', '37 → 0') +
        K.field('v10-r2', 'API rate-limit errors', 'daily → none') +
        '<div class="tjavascript-sub">Post-mortem action: a shared useSearch helper with debounce and abort built in.</div>', 'green') +
      K.moral('v10-moral', 'Wait for a pause, cancel what is stale'),
    steps: K.steps(R10, [
      [[0], 'A support ticket at a fictional travel site: people type "kyoto" and get results for "kyo".', 3600],
      [[1, 2, 3], 'The input handler calls search on <b>every key</b>: five requests while typing one word.', 3600],
      [[5, 6, 7, 8, 9, 10], 'Each request takes a different time. The "kyo" request is slowest and <b>arrives last</b>: the screen shows the wrong city.', 4000, 'v10-scr'],
      [[12, 13, 14, 15, 16, 17, 18, 19], '<b>debounce</b> clears and restarts a timer on every key. Typing faster than 300 ms keeps resetting it.', 3800],
      [[20, 21], 'After a 300 ms pause, one request goes out with the full word "kyoto".', 3400, 'v10-b4'],
      [[20, 21], 'A slow typer still causes a race: a pause after "kyo" sends a slow request that lands last.', 3800, 'v10-scr'],
      [[23, 24, 25, 26, 27, 28, 29, 30, 31], 'Fix 2: keep an <b>AbortController</b>. Starting a new search aborts the old request, so it can never render.', 4000, 'v10-p'],
      [[21, 26], 'Both fixes together: fewer requests and always the right answer.', 3400, 'v10-res'],
      [[13, 26], 'For any "as you type" feature: debounce to save work, abort to stay correct.', 3400]
    ])
  });

  /* ======================= 11. Incident: the memory leak ======================= */
  var V11 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  var BEFORE11 = V11.map(function (v) { return 60 + 105 * v; });
  var AFTER11 = [60, 72, 64, 70, 66, 71, 65, 70, 66];
  var CNT11 = { before: [V11.length, V11.length, V11.length - 1], after: [1, 1, 0] };
  if (BEFORE11[8] !== 900 || Math.max.apply(null, AFTER11) > 80 || CNT11.before.join() !== '9,9,8') throw new Error('leak-incident: data');
  var CX11 = function (i) { return 52 + i * 44; }, BASE11 = 280, KY11 = 0.24;
  var C11 = { code: {
    ch: ['window', 'resize listener', 'old map DOM'], ticks: ['900 MB', '0']
  } };
  var DEV11 = ['1. Memory panel → take a heap snapshot', '2. Open and leave the map page 5 times', '3. Take a second snapshot → Comparison view', '4. Filter "Detached": 5 detached map trees', '5. Retainers: kept alive by onResize → window'];
  var CNT11L = ['resize listeners', 'intervals', 'detached map trees'];
  var R11 = function (a, k) {
    var chart = k <= 3 || k === 6 || k === 8, fixed = k >= 6;
    K.on(a, 'v11-ax v11-t0 v11-t1 v11-xl', chart);
    V11.forEach(function (v, i) {
      K.on(a, 'v11-c' + i, chart);
      var h = Math.round((fixed ? AFTER11[i] : BEFORE11[i]) * KY11);
      K.mv(a, 'v11-c' + i, CX11(i), BASE11 - h);
      K.css(a, 'v11-c' + i, 'height', h + 'px');
      K.tone(a, 'v11-c' + i, fixed ? 'green' : 'red');
    });
    K.on(a, 'v11-cnt', k === 2 || k === 3 || k === 6 || k === 8);
    CNT11L.forEach(function (c, i) {
      a.text(P + 'v11-f' + i + 'v', String(fixed ? CNT11.after[i] : CNT11.before[i]));
      K.cls(a, 'v11-f' + i, 'tjavascript-badf', !fixed && (k === 2 && i < 2 || k === 3 && i === 2));
      K.cls(a, 'v11-f' + i, 'tjavascript-goodf', fixed);
    });
    a.text(P + 'v11-cnth', fixed ? 'after 9 visits · fixed' : 'after 9 visits');
    var chain = k === 1 || k === 3 || k === 5;
    K.on(a, 'v11-h0 v11-h1 v11-h2 v11-hw0 v11-hw1', chain);
    K.tone(a, 'v11-h2', k === 3 ? 'red' : 'gray');
    K.wt(a, 'v11-hw0', k === 5 ? 'tjavascript-ok' : k === 3 ? 'tjavascript-bad' : '');
    K.on(a, 'v11-cut', k === 5);
    K.on(a, 'v11-n0', k === 0);
    K.on(a, 'v11-n1', k === 1);
    K.on(a, 'v11-n3', k === 3);
    K.on(a, 'v11-dev', k === 4);
    K.on(a, 'v11-n5', k === 5);
    K.on(a, 'v11-n7', k === 7);
    K.on(a, 'v11-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'leak-incident', title: 'Incident: The Memory Leak', pillar: 'Incident', file: 'map-widget.js',
    tag: 'A dashboard tab gets slower all day. Each visit adds a listener and a timer that are <b>never removed</b>, and they keep old DOM alive.',
    code: [
      '// Sakura Logistics · fictional · live map',
      'function mountMap(el) {',
      '  const onResize = () => redraw(el);',
      '  window.addEventListener("resize", onResize);',
      '  setInterval(() => poll(el), 5000);',
      '  // unmount only removes the DOM:',
      '  return () => el.remove();',
      '}',
      '',
      '// fixed: every add has a remove',
      'function mountMap(el) {',
      '  const ctrl = new AbortController();',
      '  window.addEventListener("resize",',
      '    () => redraw(el), { signal: ctrl.signal });',
      '  const id = setInterval(() => poll(el), 5000);',
      '  return () => {',
      '    ctrl.abort();      // removes the listener',
      '    clearInterval(id);',
      '    el.remove();',
      '  };',
      '}',
      '',
      '// test: mount + unmount 100 times;',
      '// the listener count must not grow'
    ].join('\n'),
    html: K.svg(K.wire('v11-hw0', 'M 534 222 L 584 222') + K.wire('v11-hw1', 'M 650 232 L 650 248')) +
      V11.map(function (v, i) {
        var h = Math.round(BEFORE11[i] * KY11);
        return K.plain('v11-c' + i, CX11(i), BASE11 - h, '', { w: 30, h: h, cls: 'tjavascript-col red' });
      }).join('') +
      K.plain('v11-ax', 40, BASE11, '', { w: 400, cls: 'tjavascript-axis' }) +
      K.plain('v11-t0', 40, BASE11 - Math.round(900 * KY11) - 18, C11.code.ticks[0], { cls: 'tjavascript-tick' }) +
      K.plain('v11-t1', 26, BASE11 - 6, C11.code.ticks[1], { cls: 'tjavascript-tick' }) +
      K.plain('v11-xl', 40, BASE11 + 10, 'JS heap after each page visit (1 to 9)', { cls: 'tjavascript-tick' }) +
      K.box('v11-cnt', 470, 20, 310, '<div class="hd" id="' + P + 'v11-cnth"></div>' +
        CNT11L.map(function (c, i) { return K.field('v11-f' + i, c, '0'); }).join(''), 'gray') +
      K.chip('v11-h0', 470, 206, C11.code.ch[0], 'blue') +
      K.chip('v11-h1', 588, 206, C11.code.ch[1], 'amber') +
      K.chip('v11-h2', 600, 250, C11.code.ch[2], 'gray') +
      K.chip('v11-cut', 470, 166, 'ctrl.abort() cuts this link', 'green') +
      K.note('v11-n0', 470, 30, 310, 'Users leave the tab open all day. By evening it uses <b>900 MB</b> and the map stutters (fictional numbers).', 'red') +
      K.note('v11-n1', 470, 30, 310, 'window lives as long as the tab. Its listener holds the arrow function, and the arrow holds <b>el</b>.', 'amber') +
      K.note('v11-n3', 470, 300, 310, 'The map is gone from the page but still <b>reachable</b>, so the garbage collector cannot free it: a detached DOM tree.', 'red') +
      K.box('v11-dev', 20, 20, 760, '<div class="hd">Finding it in Chrome DevTools</div>' +
        DEV11.map(function (d, i) { return '<div class="field" id="' + P + 'v11-d' + i + '"><i>' + esc(d) + '</i></div>'; }).join(''), 'purple') +
      K.note('v11-n5', 470, 300, 310, 'One <b>AbortController</b> removes every listener that used its signal. clearInterval stops the timer.', 'green') +
      K.note('v11-n7', 20, 30, 760, 'Prevention: a test that mounts and unmounts the widget 100 times and checks the listener count, and a review rule: <b>every addEventListener, setInterval or subscribe needs a matching cleanup</b>.', 'blue') +
      K.moral('v11-moral', 'Every add needs a remove'),
    steps: K.steps(R11, [
      [[0], 'The report: the operations dashboard gets slower all day. The heap grows with <b>every visit</b> to the map page.', 3800],
      [[1, 2, 3, 4], 'mountMap adds a resize listener on <b>window</b> and starts a 5-second poll.', 3600],
      [[5, 6], 'Unmount only removes the DOM. After 9 visits, <b>9 listeners</b> and <b>9 timers</b> are still running.', 3800, 'v11-cnt'],
      [[2, 6], 'Each forgotten listener still points at its old map element: 8 <b>detached</b> trees that can never be freed.', 3800, 'v11-h2'],
      [[0], 'How to prove it: compare two <b>heap snapshots</b> and filter for "Detached". The retainer path shows who holds it.', 4000, 'v11-dev'],
      [[10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 'The fix: pass an AbortController <b>signal</b> to addEventListener, keep the interval id, and clean both up.', 4000, 'v11-cut'],
      [[15, 16, 17, 18, 19], 'After the fix, memory goes up and down but stays <b>flat</b> over the day: 1 listener, 1 timer, 0 detached trees.', 3800, 'v11-cnt'],
      [[22, 23], 'Make it stay fixed: a mount/unmount test and a code review rule.', 3600],
      [[9], 'Long-lived pages (dashboards, chat, admin tools) turn tiny leaks into real incidents.', 3400]
    ])
  });

  /* ======================= 12. Japanese forms: yen, dates, full-width input ======================= */
  var ZIP12 = '\uFF11\uFF12\uFF13\uFF0D\uFF14\uFF15\uFF16\uFF17';
  var RE12 = /^\d{3}-\d{4}$/;
  var CLEAN12 = ZIP12.normalize('NFKC');
  var KANA12 = '\uFF76\uFF80\uFF76\uFF85'.normalize('NFKC');
  var PRICE12 = 1980, TAX12 = Math.floor(PRICE12 * 10 / 100), TOTAL12 = PRICE12 + TAX12;
  if (RE12.test(ZIP12) || CLEAN12 !== '123-4567' || !RE12.test(CLEAN12) || KANA12 !== '\u30AB\u30BF\u30AB\u30CA' ||
      TAX12 !== 198 || TOTAL12 !== 2178) throw new Error('japan-forms: data');
  var fmt12 = function (n) {
    try { return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(n); } catch (e) { return '\uFFE5' + n; }
  };
  var D12 = new Date(2026, 11, 25);
  var date12 = function (loc, o) { try { return new Intl.DateTimeFormat(loc, o).format(D12); } catch (e) { return '2026/12/25'; } };
  var ERA12 = { x0: 30, y0: 1985, py: 740 / 45, heisei: [1989, 2019 + 4 / 12], reiwa: [2019 + 4 / 12, 2030] };
  var ex12 = function (y) { return Math.round(ERA12.x0 + (y - ERA12.y0) * ERA12.py); };
  if (2026 - 2019 + 1 !== 8) throw new Error('japan-forms: era');
  var C12 = { code: {
    zip: ZIP12, clean: CLEAN12, kanaIn: '\uFF76\uFF80\uFF76\uFF85', kana: KANA12,
    cp: [['1  →  U+0031', '\uFF11  →  U+FF11'], ['-  →  U+002D', '\uFF0D  →  U+FF0D']],
    nf: 'normalize("NFKC")', re: '/^\\d{3}-\\d{4}$/',
    yenIn: '1234567', yen: fmt12(1234567), price: [['price', fmt12(PRICE12)], ['tax 10%', fmt12(TAX12)], ['total', fmt12(TOTAL12)]],
    full: date12('ja-JP', { dateStyle: 'full' }),
    era: date12('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    zipLbl: '〒 '
  } };
  var R12 = function (a, k) {
    K.on(a, 'v12-tk', k === 0);
    K.on(a, 'v12-in', k <= 3);
    a.text(P + 'v12-inv', esc(k >= 3 ? C12.code.clean : C12.code.zip));
    K.tone(a, 'v12-in', k >= 3 ? 'green' : 'red');
    K.on(a, 'v12-ine', k <= 2);
    K.on(a, 'v12-ino', k === 3);
    K.on(a, 'v12-cp v12-n1', k === 1);
    K.on(a, 'v12-z0 v12-z1 v12-z2 v12-zw0 v12-zw1', k === 2 || k === 3);
    K.on(a, 'v12-k0 v12-k1 v12-k2 v12-kw0 v12-kw1', k === 2);
    K.on(a, 'v12-n3', k === 3);
    K.on(a, 'v12-y0 v12-y1 v12-yw v12-n4', k === 4);
    K.on(a, 'v12-px v12-n5', k === 5);
    K.on(a, 'v12-dt v12-n6 v12-e0 v12-e1 v12-em', k === 6);
    K.on(a, 'v12-res', k >= 7);
    K.on(a, 'v12-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'japan-forms', title: 'Forms for Japanese Users', pillar: 'Japan', file: 'checkout.js',
    tag: 'Japanese users often type <b>full-width</b> characters, prices are whole <b>yen</b>, and dates may use the <b>era</b> calendar. normalize() and Intl handle all three.',
    code: [
      '// Komorebi Mart · fictional · checkout',
      'const zip = "１２３－４５６７"; // from an IME',
      '/^\\d{3}-\\d{4}$/.test(zip);    // false',
      '',
      'const clean = zip.normalize("NFKC");',
      'clean;                        // "123-4567"',
      '/^\\d{3}-\\d{4}$/.test(clean);  // true',
      '"ｶﾀｶﾅ".normalize("NFKC");     // "カタカナ"',
      '',
      'const yen = new Intl.NumberFormat("ja-JP",',
      '  { style: "currency", currency: "JPY" });',
      'yen.format(1234567);          // "￥1,234,567"',
      '',
      'const price = 1980;           // before tax',
      'const tax = Math.floor(price * 10 / 100);',
      'yen.format(price + tax);      // "￥2,178"',
      '',
      'const d = new Date(2026, 11, 25);',
      'new Intl.DateTimeFormat("ja-JP",',
      '  { dateStyle: "full" }).format(d);',
      '// "2026年12月25日金曜日"',
      'new Intl.DateTimeFormat("ja-JP-u-ca-japanese",',
      '  { era: "long", year: "numeric",',
      '    month: "long", day: "numeric" }).format(d);',
      '// "令和8年12月25日"'
    ].join('\n'),
    html: K.svg(K.wire('v12-zw0', 'M 152 150 L 196 150') + K.wire('v12-zw1', 'M 356 150 L 416 150') +
        K.wire('v12-kw0', 'M 76 210 L 196 210') + K.wire('v12-kw1', 'M 356 210 L 416 210') + K.wire('v12-yw', 'M 212 120 L 330 120')) +
      K.box('v12-tk', 20, 120, 760, '<div class="hd">Ticket KM-77 · "My postal code is rejected"</div>' +
        K.field('v12-t0', 'Japanese orders failing at the address step', '18%') +
        K.field('v12-t1', 'pattern in the failures', 'typed with a Japanese IME') +
        '<div class="tjavascript-sub">Komorebi Mart is a fictional shop launching in Japan.</div>', 'red') +
      K.plain('v12-in', 20, 20, esc(C12.code.zipLbl) + '<span id="' + P + 'v12-inv"></span>' +
        '<small id="' + P + 'v12-ine">Invalid postal code</small><small id="' + P + 'v12-ino">OK · saved as 123-4567</small>', { w: 300, cls: 'tjavascript-input red' }) +
      K.box('v12-cp', 20, 120, 420, '<div class="tjavascript-hd">Look the same, different characters</div>' +
        C12.code.cp.map(function (r, i) { return K.field('v12-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v12-n1', 460, 120, 320, '<b>\\d</b> matches only the ASCII digits 0–9. Full-width digits from an IME are other characters, so the pattern fails.', 'red') +
      K.chip('v12-z0', 20, 134, esc(C12.code.zip), 'red') + K.chip('v12-z1', 200, 134, esc(C12.code.nf), 'purple') + K.chip('v12-z2', 420, 134, esc(C12.code.clean), 'green') +
      K.chip('v12-k0', 20, 194, esc(C12.code.kanaIn), 'amber') + K.chip('v12-k1', 200, 194, esc(C12.code.nf), 'purple') + K.chip('v12-k2', 420, 194, esc(C12.code.kana), 'green') +
      K.note('v12-n3', 20, 250, 760, 'Normalize when the field loses focus and again on the server, then validate and store the <b>clean</b> value. Never reject what the user meant.', 'green') +
      K.chip('v12-y0', 120, 104, esc(C12.code.yenIn), 'gray') + K.chip('v12-y1', 336, 104, esc(C12.code.yen), 'green') +
      K.note('v12-n4', 20, 170, 760, 'The yen has <b>no decimal places</b>, and Intl knows it. In ja-JP the sign is the full-width <b>￥</b>; in en-US it is ¥.', 'blue') +
      K.box('v12-px', 20, 30, 380, '<div class="tjavascript-hd">Integer yen, no floats</div>' +
        C12.code.price.map(function (r, i) { return K.field('v12-p' + i, esc(r[0]), esc(r[1])); }).join(''), 'blue') +
      K.note('v12-n5', 420, 30, 360, 'Japan\'s standard consumption tax is 10% (a reduced 8% applies to some items, such as food). How to round a fraction of a yen is a business rule: education only here, so <b>check the official source</b>.', 'amber') +
      K.box('v12-dt', 20, 30, 460, '<div class="tjavascript-hd">One date, two Japanese formats</div>' +
        K.field('v12-d0', 'dateStyle: full', esc(C12.code.full)) + K.field('v12-d1', 'Japanese era', esc(C12.code.era)), 'purple') +
      K.plain('v12-e0', ex12(ERA12.heisei[0]), 190, 'Heisei · 1989–2019', { cls: 'tjavascript-bar gray', style: 'width:' + (ex12(ERA12.heisei[1]) - ex12(ERA12.heisei[0])) + 'px;' }) +
      K.plain('v12-e1', ex12(ERA12.reiwa[0]), 190, 'Reiwa · 2019–', { cls: 'tjavascript-bar purple', style: 'width:' + (ex12(ERA12.reiwa[1]) - ex12(ERA12.reiwa[0])) + 'px;' }) +
      K.chip('v12-em', ex12(2026) - 120, 230, '▲ 2026 = Reiwa 8', 'purple') +
      K.note('v12-n6', 500, 30, 280, 'Many Japanese forms and documents show the <b>era year</b> (Reiwa 8 = 2026). Intl converts for you; never hard-code era math.', 'purple') +
      K.box('v12-res', 20, 30, 760, '<div class="hd">After the release (fictional)</div>' +
        K.field('v12-r0', 'orders failing at the address step', '18% → 0.3%') +
        K.field('v12-r1', 'checklist', 'normalize · integer yen · Intl dates') +
        '<div class="tjavascript-sub">The same helpers now run on the product search box too, so "ｶﾒﾗ" finds "カメラ".</div>', 'green') +
      K.moral('v12-moral', 'Normalize what comes in, format what goes out'),
    steps: K.steps(R12, [
      [[0, 1], 'A fictional shop launches in Japan, and almost one in five orders fails at the postal code.', 3600, 'v12-tk'],
      [[1, 2], 'The user typed <b>full-width</b> digits and a full-width dash. They look right but are different characters.', 3800, 'v12-cp'],
      [[4, 5, 7], '<b>normalize("NFKC")</b> folds full-width letters and digits to ASCII, and half-width katakana to normal katakana.', 4000, 'v12-z2'],
      [[6], 'Validate the normalized value: the same pattern now passes, and the order goes through.', 3400, 'v12-in'],
      [[9, 10, 11], '<b>Intl.NumberFormat</b> with ja-JP and JPY adds the yen sign and commas, with no decimals.', 3600, 'v12-y1'],
      [[13, 14, 15], 'Keep money as whole yen and use integer math: 1980 + 198 = <b>2178</b>.', 3800, 'v12-px'],
      [[17, 18, 19, 20, 21, 22, 23, 24], '<b>Intl.DateTimeFormat</b> writes the full Japanese date, or the <b>era</b> year with the Japanese calendar.', 4000, 'v12-dt'],
      [[4, 9, 21], 'With three small helpers, failed orders drop from 18% to 0.3%.', 3400, 'v12-res'],
      [[4, 11], 'Build for Japan from the start: normalize input, keep integer yen, and let Intl format output.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'search-race': {
      facts: [['Race condition', 'The result depends on which async operation finishes first'],
        ['Debounce', 'Run only after the calls stop for a set time (good for search as you type)'],
        ['Throttle', 'Run at most once per time window (good for scroll and resize)'],
        ['AbortController', 'Cancels a fetch; the promise rejects with an AbortError']],
      pitfalls: ['Debouncing and thinking the race is gone: a slow request can still land last.',
        'Showing an error toast for AbortError, which is an expected, deliberate cancel.',
        'Building the URL with plain string joins: encode the query with encodeURIComponent.'],
      uses: ['Search boxes, autocomplete and filters that call an API while typing.',
        'Any screen where a newer request should replace an older one (tabs, pagination).'],
      interview: [{ q: 'Debounce vs throttle?', a: 'Debounce waits until calls stop for N ms, then runs once. Throttle runs at most once every N ms while calls continue.' },
        { q: 'How do you stop stale responses from overwriting new ones?', a: 'Abort the previous request with an AbortController, or tag each request and ignore responses that are not the latest.' }]
    },
    'leak-incident': {
      facts: [['Garbage collection', 'Memory is freed when nothing reachable points at it any more'],
        ['Detached DOM tree', 'Elements removed from the page but still referenced from JavaScript'],
        ['Retainer path', 'In a heap snapshot, the chain of references that keeps an object alive'],
        ['signal option', 'addEventListener(type, fn, { signal }) removes the listener when the signal aborts']],
      pitfalls: ['Listeners on window or document added on every mount and never removed.',
        'setInterval or WebSocket subscriptions without a matching cleanup.',
        'Caches in a Map that grow forever; use a size limit, or a WeakMap keyed by objects.'],
      uses: ['Single-page apps and dashboards that stay open for hours.',
        'The cleanup functions of UI frameworks (for example a React effect cleanup) follow the same rule.'],
      interview: [{ q: 'How do you find a memory leak in a web app?', a: 'Reproduce it, take heap snapshots before and after repeating the action, compare them, look for growing objects or detached DOM, and follow the retainer path.' },
        { q: 'Name two common causes of leaks in front-end code.', a: 'Event listeners or timers that are never removed, and long-lived references (closures, caches, globals) to objects that should be gone.' }]
    },
    'japan-forms': {
      facts: [['Full-width (zenkaku)', 'Wide forms of ASCII letters and digits, common from Japanese IMEs'],
        ['NFKC', 'Unicode normalization that folds compatibility forms: full-width → ASCII, half-width katakana → katakana'],
        ['Intl.NumberFormat', 'Locale-aware numbers and money; JPY has no minor unit'],
        ['ja-JP-u-ca-japanese', 'A locale tag that asks Intl for the Japanese era calendar']],
      pitfalls: ['Rejecting full-width input instead of normalizing it.',
        'Storing yen as floats and multiplying by 1.1: use integers and an explicit rounding rule.',
        'Hard-coding the era change year in your own code; let Intl do it.'],
      uses: ['Checkout and sign-up forms for Japanese customers (postal code, phone, furigana).',
        'Invoices and receipts that need yen formatting and, for some customers, era dates.'],
      interview: [{ q: 'A Japanese user types a postal code in full-width digits. What do you do?', a: 'Normalize with NFKC (on the client and again on the server), then validate and store the normalized value.' },
        { q: 'How do you format ¥1,234,567 for Japan?', a: 'new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234567), which gives "￥1,234,567" with no decimals.' }]
    }
  });
})();
