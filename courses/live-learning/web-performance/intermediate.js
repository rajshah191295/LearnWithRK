/* Web Performance track: Intermediate lessons (level 'mid'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg, wire = K.wire, pad = K.pad;
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];

  /* ======================= 1. Fixing a slow LCP ======================= */
  var P1 = [['TTFB', 'purple', 'Waiting for the first byte of HTML'], ['Load delay', 'red', 'From TTFB until the image request starts'],
    ['Load time', 'blue', 'Downloading the image file'], ['Render delay', 'amber', 'From download done until it is painted']];
  var B1 = [600, 1400, 900, 300], A1 = [600, 100, 450, 150];
  var TB1 = sum(B1), TA1 = sum(A1);
  if (TB1 !== 3200 || TA1 !== 1300 || K.rate('LCP', TB1) !== 'ni' || K.rate('LCP', TA1) !== 'good') throw new Error('lcp-breakdown: data');
  var X1 = 120, SC1 = 0.19, BY1 = 66, GY1 = 118;
  var x1 = function (ms) { return Math.round(X1 + ms * SC1); };
  if (x1(TB1) > 760) throw new Error('lcp-breakdown: layout');
  var FIX1 = { code: ['', 'no lazy + fetchpriority', '800w AVIF', '<script defer>'] };
  var C1 = { code: { lcp: function (v) { return 'LCP ' + v + ' ms'; }, good: 'good ≤ 2500 ms', ticks: ['0', '1000', '2000', '3000 ms'] } };
  var R1 = function (a, k) {
    var fixed = [false, k >= 4, k >= 5, k >= 6];
    var cur = B1.map(function (v, i) { return fixed[i] ? A1[i] : v; });
    var tot = sum(cur), acc = 0;
    K.on(a, 'wpf-m1-ax wpf-m1-t0 wpf-m1-t1 wpf-m1-t2 wpf-m1-t3 wpf-m1-tot wpf-m1-gl wpf-m1-good wpf-m1-ln', true);
    a.text('wpf-m1-tot', C1.code.lcp(tot));
    K.tone(a, 'wpf-m1-tot', K.rateTone('LCP', tot));
    P1.forEach(function (p, i) {
      K.on(a, 'wpf-m1-s' + i, true);
      a.css('wpf-m1-s' + i, 'left', x1(acc) + 'px');
      K.w(a, 'wpf-m1-s' + i, Math.round(cur[i] * SC1));
      acc += cur[i];
      K.tone(a, 'wpf-m1-s' + i, k === 0 ? 'gray' : p[1]);
      K.cls(a, 'wpf-m1-s' + i, 'wpf-hot', (k === 2 && i === 0) || (k === 3 && i === 1));
      K.on(a, 'wpf-m1-c' + i, k >= 1);
      a.text('wpf-m1-c' + i + 'v', cur[i] + ' ms');
      K.tone(a, 'wpf-m1-c' + i, fixed[i] ? 'green' : (k === 2 && i === 0) || (k === 3 && i === 1) ? p[1] : 'gray');
      K.on(a, 'wpf-m1-f' + i, i > 0 && fixed[i]);
      K.on(a, 'wpf-m1-g' + i, k >= 7);
    });
    K.on(a, 'wpf-m1-gl2', k >= 7);
    K.on(a, 'wpf-m1-moral', k >= 8);
  };
  var acc1 = 0;
  S.push({
    level: 'mid', id: 'lcp-breakdown', title: 'Fixing a Slow LCP', pillar: 'Loading', file: 'lcp.js',
    tag: 'Every LCP splits into <b>four parts</b>. Measure them, then fix the biggest part first.',
    code: [
      '// Komorebi Travel · top page, mobile p75 (fictional)',
      'new PerformanceObserver((list) => {',
      '  const lcp = list.getEntries().at(-1);  // latest candidate',
      '  console.log(lcp.element, lcp.startTime);',
      "}).observe({ type: 'largest-contentful-paint', buffered: true });",
      '// LCP = TTFB + load delay + load time + render delay',
      '// before: ' + B1.join(' + ') + ' = ' + TB1 + ' ms',
      '// fix 1: the hero was lazy-loaded, so it was found late',
      '//   <img src="hero.jpg" loading="lazy">             ✗',
      '//   <img src="hero.avif" fetchpriority="high">      ✓',
      '// fix 2: a smaller file: 1600w JPEG → 800w AVIF',
      '// fix 3: app.js blocked rendering → <script defer>',
      '// after:  ' + A1.join(' + ') + ' = ' + TA1 + ' ms'
    ].join('\n'),
    html: svg(K.vline('wpf-m1-good', x1(2500), 54, 160, 'wpf-green')) +
      I('wpf-m1-tot', X1, 18, C1.code.lcp(TB1), { cls: 'chip big amber hidden' }) +
      I('wpf-m1-gl', x1(2500) - 70, 22, 'Good ≤ 2500 ms', { cls: 'chip green hidden' }) +
      K.label('wpf-m1-ln', 20, BY1 + 3, 'Now') +
      P1.map(function (p, i) { return K.bar('wpf-m1-s' + i, x1(0), BY1, Math.round(B1[i] * SC1), p[1]); }).join('') +
      K.label('wpf-m1-gl2', 20, GY1 + 3, 'Before') +
      P1.map(function (p, i) {
        var h = K.bar('wpf-m1-g' + i, x1(acc1), GY1, Math.round(B1[i] * SC1), p[1]).replace('wpf-bar ', 'wpf-bar wpf-ghost ');
        acc1 += B1[i]; return h;
      }).join('') +
      K.axis('wpf-m1-ax', X1, 160, Math.round(TB1 * SC1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-m1-t' + i, x1(i * 1000), 168, t); }).join('') +
      P1.map(function (p, i) {
        return K.box('wpf-m1-c' + i, 20 + i * 192, 200, 178,
          '<div class="hd">' + p[0] + '</div><div class="wpf-sub wpf-m-sub2">' + p[2] + '</div>' +
          K.field('wpf-m1-c' + i, 'p75', B1[i] + ' ms') +
          '<div class="wpf-m-fix hidden" id="wpf-m1-f' + i + '">' + K.esc(FIX1.code[i]) + '</div>', 'gray');
      }).join('') +
      K.moral('wpf-m1-moral', 'Measure the four parts, fix the biggest first'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4], 'The browser reports LCP through a <b>PerformanceObserver</b>. On Komorebi Travel\'s top page it is ' + TB1 + ' ms at p75 on mobile.'],
      [[5, 6], 'Every LCP splits into <b>four parts</b>. The biggest part tells you what to fix.', 3400],
      [[6], '<b>TTFB</b> (' + B1[0] + ' ms) is server and network time. Caching, in the next lesson, works on that part.', 3400, 'wpf-m1-s0'],
      [[7, 8], 'The biggest part is <b>load delay</b>: ' + B1[1] + ' ms before the image request even starts. The hero had <b>loading="lazy"</b>, so the browser waited for layout.', 4200, 'wpf-m1-c1'],
      [[9], 'Remove lazy loading from the hero and add <b>fetchpriority="high"</b>. The request starts early, and load delay drops to ' + A1[1] + ' ms.', 4000, 'wpf-m1-s1'],
      [[10], 'The file was a 1600 px JPEG for a phone screen. An 800 px <b>AVIF</b> downloads in ' + A1[2] + ' ms instead of ' + B1[2] + ' ms.', 3800, 'wpf-m1-s2'],
      [[11], 'The image was ready, but a blocking script held back the paint. With <b>defer</b>, render delay drops to ' + A1[3] + ' ms.', 3800, 'wpf-m1-s3'],
      [[12], 'LCP is now ' + TA1 + ' ms, well under the <b>2.5 s</b> line. The dashed row shows where it started.', 3600, 'wpf-m1-tot'],
      [[5], 'Guessing wastes time. <b>Measure the four parts</b>, then fix the biggest one.', 3400]
    ])
  });

  /* ======================= 2. HTTP caching and CDNs ======================= */
  var RTT_E = 10, RTT_O = 120, MISS2 = RTT_E + RTT_O, REQ2 = 100, HITS2 = 92;
  if (MISS2 !== 130 || REQ2 - HITS2 !== 8 || 31536000 / 86400 !== 365) throw new Error('http-caching: data');
  var LOG2 = [
    ['Aoi · first visit', { code: 'app.3f9a1c.js' }, 'MISS → origin · ' + MISS2 + ' ms', 'red'],
    ['Ken · same city', { code: 'app.3f9a1c.js' }, 'EDGE HIT · ' + RTT_E + ' ms', 'green'],
    ['Aoi · next day', { code: 'app.3f9a1c.js' }, 'BROWSER CACHE · 0 ms', 'green'],
    ['Aoi · after a release', { code: 'app.8b20d4.js' }, 'new URL → fetched once', 'blue'],
    ['Aoi · the page', { code: 'GET /' }, '304 Not Modified · no body', 'purple']
  ];
  var LOGAT2 = [1, 3, 4, 5, 7];
  var R2 = function (a, k) {
    K.on(a, 'wpf-m2-br wpf-m2-cdn wpf-m2-or wpf-m2-w0 wpf-m2-w1 wpf-m2-r0 wpf-m2-r1', true);
    K.on(a, 'wpf-m2-bc0 wpf-m2-ec0', k >= 2);
    K.on(a, 'wpf-m2-bc1', k >= 5);
    K.on(a, 'wpf-m2-bc2', k >= 6);
    K.cls(a, 'wpf-m2-bc0', 'wpf-dim', k >= 5);
    LOG2.forEach(function (r, i) {
      K.on(a, 'wpf-m2-l' + i, k >= LOGAT2[i]);
      K.cls(a, 'wpf-m2-l' + i, 'wpf-hot', k === LOGAT2[i]);
    });
    K.on(a, 'wpf-m2-hit', k >= 8);
    a.css('wpf-m2-hitm', 'width', (k >= 8 ? HITS2 / REQ2 * 100 : 0) + '%');
    K.on(a, 'wpf-m2-moral', k >= 8);
    K.tone(a, 'wpf-m2-br', k === 4 || k === 7 ? 'green' : 'blue');
    K.tone(a, 'wpf-m2-cdn', k === 3 || k === 8 ? 'green' : 'amber');
    K.tone(a, 'wpf-m2-or', k === 1 || k === 5 ? 'red' : 'gray');
    if (!a.instant) {
      if (k === 1) { a.send('wpf-m2-br', 'wpf-m2-cdn', 'GET', 'red'); a.later(500, function () { a.send('wpf-m2-cdn', 'wpf-m2-or', 'GET', 'red'); }); }
      if (k === 3) a.send('wpf-m2-cdn', 'wpf-m2-br', '200', 'green');
      if (k === 7) { a.send('wpf-m2-br', 'wpf-m2-or', 'If-None-Match'); a.later(700, function () { a.send('wpf-m2-or', 'wpf-m2-br', '304'); }); }
    }
  };
  S.push({
    level: 'mid', id: 'http-caching', title: 'HTTP Caching and CDNs', pillar: 'Caching', file: 'headers.http',
    tag: 'The fastest request is the one you never send. <b>Cache-Control</b> decides who may keep a copy, and for how long.',
    code: [
      '// Hoshi Books · response headers (fictional)',
      '// 1. a hashed file: its name changes when its content does',
      'GET /assets/app.3f9a1c.js',
      'Cache-Control: public, max-age=31536000, immutable',
      '// 2. the HTML page: check every time, cheap if unchanged',
      'GET /',
      'Cache-Control: no-cache',
      'ETag: "v42"',
      '// next visit, the browser asks: still v42?',
      'If-None-Match: "v42"',
      '// → 304 Not Modified: headers only, no body',
      '// 31536000 s = 365 days; immutable = never revalidate'
    ].join('\n'),
    html: svg(wire('wpf-m2-w0', 'M 220 78 L 300 78', { marker: 'none' }) + wire('wpf-m2-w1', 'M 500 78 L 580 78', { marker: 'none' })) +
      K.box('wpf-m2-br', 20, 20, 200, '<div class="hd">Browser</div><div class="wpf-sub">Aoi\'s phone, own cache</div>' +
        '<div class="wpf-m-slot"><span class="chip green hidden" id="wpf-m2-bc0">app.3f9a1c.js</span> <span class="chip green hidden" id="wpf-m2-bc1">app.8b20d4.js</span> <span class="chip purple hidden" id="wpf-m2-bc2">/ · "v42"</span></div>', 'blue') +
      K.box('wpf-m2-cdn', 300, 20, 200, '<div class="hd">CDN edge</div><div class="wpf-sub">Tokyo, shared by many users</div>' +
        '<div class="wpf-m-slot"><span class="chip green hidden" id="wpf-m2-ec0">app.3f9a1c.js</span></div>', 'amber') +
      K.box('wpf-m2-or', 580, 20, 200, '<div class="hd">Origin</div><div class="wpf-sub">the shop\'s own server, far away</div>', 'gray') +
      I('wpf-m2-r0', 236, 56, RTT_E + ' ms', { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      I('wpf-m2-r1', 512, 56, RTT_O + ' ms', { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      LOG2.map(function (r, i) {
        return I('wpf-m2-l' + i, 20, 178 + i * 40, '<span class="wpf-m-who">' + r[0] + '</span><span class="wpf-code wpf-m-file">' + K.esc(r[1].code) + '</span>' +
          '<span class="chip ' + r[3] + '">' + r[2] + '</span>', { w: 540, cls: 'wpf-m-row hidden' });
      }).join('') +
      K.box('wpf-m2-hit', 580, 178, 200, '<div class="hd">Edge hit ratio</div><div class="wpf-big">' + HITS2 + '%</div>' +
        '<div class="wpf-meter green" style="--c:var(--green)"><i id="wpf-m2-hitm"></i></div><div class="wpf-sub">' + HITS2 + ' out of ' + REQ2 + ' requests never reached the origin</div>', 'green') +
      K.moral('wpf-m2-moral', 'Cache hashed files for a year, revalidate the HTML'),
    steps: K.steps(R2, [
      [[0], 'Three places can answer a request: the <b>browser cache</b>, a <b>CDN edge</b> near the user, and the <b>origin</b> server far away.', 3800],
      [[2], 'First visit: nothing is cached yet. The request travels all the way to the origin, ' + MISS2 + ' ms of round trips before the download starts.', 3800, 'wpf-m2-l0'],
      [[3], '<b>public</b> lets shared caches keep a copy. The Tokyo edge stores app.js, and so does the browser.', 3600],
      [[3], 'Ken, also in Tokyo, asks for the same file. The edge answers in ' + RTT_E + ' ms: an <b>edge hit</b>.', 3400, 'wpf-m2-l1'],
      [[3, 11], 'Next day Aoi comes back. With <b>max-age</b> of one year and <b>immutable</b>, the browser uses its copy and sends no request at all.', 4000, 'wpf-m2-l2'],
      [[1, 2], 'A release changes the file, so the build gives it a new name. A new URL is a cache miss, so nobody gets old code.', 3800, 'wpf-m2-l3'],
      [[5, 6, 7], 'The HTML keeps the same URL, so it uses <b>no-cache</b>: keep a copy, but check before each use. The <b>ETag</b> names the version.', 4000],
      [[8, 9, 10], 'The browser sends <b>If-None-Match</b>. Nothing changed, so the answer is <b>304 Not Modified</b>: headers only, no body.', 4000, 'wpf-m2-l4'],
      [[11], 'Today ' + HITS2 + ' out of ' + REQ2 + ' requests were answered by the edge. Long caching for hashed files, a quick check for the HTML.', 4000, 'wpf-m2-hit']
    ])
  });

  /* ======================= 3. Long tasks and INP ======================= */
  var CLICK3 = 100;
  var LA3 = [[0, 280, 'red', 'third-party tag 280 ms'], [280, 500, 'blue', 'click handler 220 ms'], [500, 540, 'green', 'paint']];
  var LB3 = [[0, 45, 'gray', ''], [85, 130, 'gray', ''], [130, 170, 'blue', ''], [170, 200, 'green', ''], [205, 325, 'blue', 'filter 120'], [330, 390, 'blue', 'render 60'],
    [395, 440, 'gray', ''], [470, 510, 'gray', '']];
  var IA3 = [LA3[0][1] - CLICK3, LA3[1][1] - LA3[1][0], LA3[2][1] - LA3[2][0]];
  var IB3 = [LB3[1][1] - CLICK3, LB3[2][1] - LB3[2][0], LB3[3][1] - LB3[3][0]];
  var INPA3 = sum(IA3), INPB3 = sum(IB3);
  if (INPA3 !== 440 || INPB3 !== 100 || IA3[1] !== 120 + 60 + 40 || K.rate('INP', INPA3) !== 'ni' || K.rate('INP', INPB3) !== 'good') throw new Error('inp-long-tasks: data');
  LB3.forEach(function (b, i) { if (b[2] === 'gray' && b[1] - b[0] > 50) throw new Error('inp-long-tasks: chunk over 50 ms'); });
  var X3 = 110, SC3 = 1.15, YA3 = 70, YB3 = 232;
  var x3 = function (ms) { return Math.round(X3 + ms * SC3); };
  if (x3(560) > 760) throw new Error('inp-long-tasks: layout');
  var BR3 = ['amber', 'blue', 'green'];
  var brk = function (pre, y, start, parts) {
    var t = start;
    return parts.map(function (v, i) {
      var h = K.bar(pre + i, x3(t), y, Math.round(v * SC3), BR3[i], String(v)); t += v; return h;
    }).join('');
  };
  var C3 = { code: { click: 'tap · 100 ms', inpA: 'INP ' + IA3.join(' + ') + ' = ' + INPA3 + ' ms', inpB: 'INP ' + IB3.join(' + ') + ' = ' + INPB3 + ' ms', yld: 'yield' } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-m3-la wpf-m3-a0', true);
    K.on(a, 'wpf-m3-sh wpf-m3-shl', k >= 1);
    K.on(a, 'wpf-m3-clk wpf-m3-vclk', k >= 2);
    K.on(a, 'wpf-m3-i0', k >= 2);
    K.on(a, 'wpf-m3-a1 wpf-m3-i1', k >= 3);
    K.on(a, 'wpf-m3-a2 wpf-m3-i2 wpf-m3-ia', k >= 4);
    K.on(a, 'wpf-m3-leg0 wpf-m3-leg1 wpf-m3-leg2', k >= 2);
    K.on(a, 'wpf-m3-lb wpf-m3-b0 wpf-m3-b1 wpf-m3-b6 wpf-m3-b7 wpf-m3-j0', k >= 5);
    K.on(a, 'wpf-m3-b2 wpf-m3-b3 wpf-m3-j1 wpf-m3-j2 wpf-m3-y', k >= 6);
    K.on(a, 'wpf-m3-b4 wpf-m3-b5 wpf-m3-ib wpf-m3-note', k >= 7);
    K.cls(a, 'wpf-m3-a0', 'wpf-hot', k === 1);
    K.on(a, 'wpf-m3-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'inp-long-tasks', title: 'Long Tasks and INP', pillar: 'Responsiveness', file: 'search.js',
    tag: 'A tap waits while the <b>main thread</b> is busy. Break long work into pieces and let the browser paint first.',
    code: [
      '// Komorebi Travel · Search button (fictional)',
      '// before: one long task',
      "button.addEventListener('click', () => {",
      '  const results = filterHotels(all);   // 120 ms',
      '  render(results);                     // 60 ms',
      '  sendAnalytics(results);              // 40 ms',
      '});',
      '// after: feedback first, then yield',
      "button.addEventListener('click', async () => {",
      '  showSpinner(button);                 // 40 ms',
      '  await scheduler.yield();             // the browser paints here',
      '  const results = filterHotels(all);   // 120 ms',
      '  await scheduler.yield();',
      '  render(results);                     // 60 ms',
      '  requestIdleCallback(() => sendAnalytics(results));',
      '});'
    ].join('\n'),
    html: svg(K.vline('wpf-m3-vclk', x3(CLICK3), 36, 290, 'wpf-purple')) +
      I('wpf-m3-clk', x3(CLICK3) - 50, 8, 'Tap · ' + CLICK3 + ' ms', { cls: 'chip purple hidden' }) +
      K.label('wpf-m3-la', 20, YA3 + 3, 'Before') +
      LA3.map(function (b, i) { return K.bar('wpf-m3-a' + i, x3(b[0]), YA3, Math.round((b[1] - b[0]) * SC3), b[2], b[3] === 'paint' ? '' : b[3]); }).join('') +
      I('wpf-m3-sh', x3(50), YA3 - 4, '', { w: Math.round(230 * SC3), h: 30, cls: 'wpf-shade hidden' }) +
      I('wpf-m3-shl', x3(50) + 4, YA3 - 24, 'over 50 ms: blocking', { cls: 'label hidden' }) +
      brk('wpf-m3-i', YA3 + 34, CLICK3, IA3) +
      I('wpf-m3-ia', x3(CLICK3), YA3 + 66, C3.code.inpA, { cls: 'chip amber hidden' }) +
      I('wpf-m3-leg0', 110, 180, 'Input delay', { cls: 'chip amber hidden' }) +
      I('wpf-m3-leg1', 250, 180, 'Processing', { cls: 'chip blue hidden' }) +
      I('wpf-m3-leg2', 380, 180, 'Presentation delay', { cls: 'chip green hidden' }) +
      K.label('wpf-m3-lb', 20, YB3 + 3, 'After') +
      LB3.map(function (b, i) { return K.bar('wpf-m3-b' + i, x3(b[0]), YB3, Math.round((b[1] - b[0]) * SC3), b[2], b[3]); }).join('') +
      I('wpf-m3-y', x3(170) - 14, YB3 - 22, C3.code.yld, { cls: 'label hidden' }) +
      brk('wpf-m3-j', YB3 + 34, CLICK3, IB3) +
      I('wpf-m3-ib', x3(CLICK3), YB3 + 66, C3.code.inpB, { cls: 'chip green hidden' }) +
      K.note('wpf-m3-note', 110, 338, 600, 'The work still happens, after the first paint. Analytics waits for idle time.', 'blue') +
      K.moral('wpf-m3-moral', 'Paint first, finish the work later'),
    steps: K.steps(R3, [
      [[0], 'The <b>main thread</b> runs JavaScript, style, layout and paint, one task at a time. Here a third-party tag runs for 280 ms.', 3800],
      [[0], 'A task over <b>50 ms</b> is a <b>long task</b>. While it runs, a tap has to wait.', 3400, 'wpf-m3-sh'],
      [[2], 'The user taps Search at 100 ms. The tag is still running, so the tap waits ' + IA3[0] + ' ms: the <b>input delay</b>.', 3800, 'wpf-m3-i0'],
      [[3, 4, 5], 'Then the handler filters, renders and sends analytics in one go: ' + IA3[1] + ' ms of <b>processing</b>.', 3600, 'wpf-m3-a1'],
      [[6], 'Style, layout and paint add ' + IA3[2] + ' ms of <b>presentation delay</b>. The tap took ' + INPA3 + ' ms to show anything: needs improvement.', 4200, 'wpf-m3-ia'],
      [[7], 'Fix 1: long work is split into chunks under 50 ms. A tap now waits for one chunk at most: ' + IB3[0] + ' ms.', 3800, 'wpf-m3-j0'],
      [[8, 9, 10], 'Fix 2: the handler only shows a spinner, then calls <b>scheduler.yield()</b>. The browser can paint right away.', 4000, 'wpf-m3-b3'],
      [[11, 12, 13, 14], 'This tap now takes ' + INPB3 + ' ms: <b>good</b>. Filtering and rendering still run, just after the user sees a reaction.', 4000, 'wpf-m3-ib'],
      [[15], '<b>INP</b> reports about the slowest interaction of the visit, so one slow handler is enough to fail it.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lcp-breakdown': {
      facts: [['Load delay', 'Time from TTFB until the browser starts fetching the LCP resource. Late discovery makes it large.'],
        ['fetchpriority="high"', 'A hint that this image matters more than others, so it is fetched early with high priority.'],
        ['Preload', '<link rel="preload" as="image"> tells the browser about a file it would find late, e.g. a CSS background.'],
        ['Render delay', 'Time from the resource being loaded until the element is painted, often caused by blocking CSS or scripts.']],
      pitfalls: ['Putting loading="lazy" on the hero image. Lazy loading is for images below the first screen.',
        'Inserting the hero with JavaScript or as a CSS background, so the preload scanner cannot find it in the HTML.',
        'Optimising only the file size when most of the time is spent before the request even starts.'],
      uses: ['Using the LCP breakdown in DevTools Performance panel to pick the right fix for a slow landing page.',
        'Adding fetchpriority to product images on listing pages after RUM shows a large load delay.'],
      interview: [{ q: 'How would you speed up a slow LCP image?', a: 'Measure the four parts first. Make it discoverable in the HTML, not lazy, with fetchpriority high; serve a right-sized modern format; remove render-blocking work; improve TTFB with caching.' },
        { q: 'Why can lazy loading make LCP worse?', a: 'A lazy image is only requested after layout shows it is near the viewport, so its request starts late and load delay grows.' }]
    },
    'http-caching': {
      facts: [['max-age', 'How many seconds a cached response stays fresh and can be used without asking.'],
        ['no-cache', 'The response may be stored, but must be checked with the server before each use. It does not mean "do not store".'],
        ['no-store', 'Never store the response anywhere. Use it for private, sensitive data.'],
        ['ETag / 304', 'A version tag. The browser sends If-None-Match; if unchanged, the server replies 304 with no body.']],
      pitfalls: ['Giving a long max-age to a file whose URL never changes, so users keep an old version.',
        'Using no-cache when you meant no-store for private data.',
        'Letting a CDN cache personalised pages, so one user sees another user\'s content.'],
      uses: ['Content hashes in build output (app.3f9a1c.js) with a one-year max-age and immutable.',
        'A CDN in front of a shop so most static files are served from an edge near each user.'],
      interview: [{ q: 'How do you cache static assets for a long time and still ship updates?', a: 'Put a content hash in the file name and give it a long max-age with immutable. A new release produces new URLs, so caches miss and fetch the new files.' },
        { q: 'What is the difference between no-cache and no-store?', a: 'no-cache stores but revalidates before every use; no-store forbids storing at all.' }]
    },
    'inp-long-tasks': {
      facts: [['Long task', 'A main-thread task that runs longer than 50 ms.'],
        ['INP parts', 'Input delay + processing time + presentation delay, from the input until the next frame is painted.'],
        ['scheduler.yield()', 'Gives control back to the browser and continues the task soon after. Supported in Chromium-based browsers; fall back to a setTimeout-based yield elsewhere.'],
        ['TBT', 'Total Blocking Time: the sum of the parts of long tasks over 50 ms during load. A lab metric that tracks INP problems.']],
      pitfalls: ['Doing all the work of a click before giving any visual feedback.',
        'Testing on a fast laptop where every task looks short; real phones are several times slower.',
        'Ignoring third-party tags, which often cause the long tasks that delay input.'],
      uses: ['Splitting a big list filter into chunks and yielding between them.',
        'Moving analytics and logging to requestIdleCallback so they never delay a tap.'],
      interview: [{ q: 'What are the three parts of an interaction\'s latency?', a: 'Input delay (waiting for the main thread), processing time (event handlers) and presentation delay (style, layout and paint of the next frame).' },
        { q: 'How do you fix a long click handler?', a: 'Do the visual update first, then yield to the browser, and continue the rest in smaller tasks or in a worker; defer non-urgent work.' }]
    }
  });
})();
