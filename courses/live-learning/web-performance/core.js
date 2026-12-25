/* Web Performance track: Foundations lessons (level 'core') + the small stage kit (window.WPF) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Code-like labels live under a `code` key, so they stay in English in Japanese.
 * Every class and id starts with wpf- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var K = window.WPF = {
    I: I, svg: svg, wire: wire, esc: esc, TONES: TONES,
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'wpf-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); },
    tick: function (id, x, y, html) { return I(id, x, y, html, { cls: 'wpf-tick hidden' }); },
    bar: function (id, x, y, w, tone, text) {
      return I(id, x, y, text ? '<span class="wpf-bt">' + text + '</span>' : '', { w: Math.max(3, w), cls: 'wpf-bar ' + (tone || 'gray') + ' hidden' });
    },
    dot: function (id, x, y, tone) { return I(id, x, y, '', { cls: 'wpf-dot ' + (tone || 'blue') + ' hidden' }); },
    axis: function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'wpf-axis hidden' }); },
    vline: function (id, x, y1, y2, cls) { return wire(id, 'M ' + x + ' ' + y1 + ' L ' + x + ' ' + y2, { marker: 'none', cls: 'wpf-v ' + (cls || '') }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id) { return '<div class="wpf-code"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i>' + l + '</i><b id="' + id + 'v">' + r + '</b></div>'; },
    pad: function (s, n) { while (s.length < n) s += ' '; return s; },
    /* show/hide boxes, or draw/undraw svg wires */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    w: function (a, id, px) { a.css(id, 'width', Math.max(3, px) + 'px'); },
    /* rows: [lines, say, wait, flashId] → steps that call R(a, k) */
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    },
    /* Core Web Vitals thresholds (p75): good ≤ good, poor > poor */
    LIMITS: { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] },
    rate: function (m, v) { var t = K.LIMITS[m]; return v <= t[0] ? 'good' : v <= t[1] ? 'ni' : 'poor'; },
    rateTone: function (m, v) { return { good: 'green', ni: 'amber', poor: 'red' }[K.rate(m, v)]; },
    /* nearest-rank percentile of a list */
    pct: function (list, p) { var s = list.slice().sort(function (x, y) { return x - y; }); return s[Math.ceil(p * s.length) - 1]; }
  };

  var S = [];

  /* ======================= 1. From click to pixels ======================= */
  var NAV = { domainLookupStart: 10, domainLookupEnd: 50, connectStart: 50, secureConnectionStart: 110, connectEnd: 180,
    requestStart: 182, responseStart: 480, responseEnd: 620, domContentLoadedEventEnd: 1350, loadEventEnd: 2400 };
  var FCP1 = 900, LCP1 = 1900;
  var V1 = {
    dns: NAV.domainLookupEnd - NAV.domainLookupStart, tcp: NAV.secureConnectionStart - NAV.connectStart,
    tls: NAV.connectEnd - NAV.secureConnectionStart, wait: NAV.responseStart - NAV.requestStart,
    ttfb: NAV.responseStart, dl: NAV.responseEnd - NAV.responseStart, dcl: NAV.domContentLoadedEventEnd, load: NAV.loadEventEnd
  };
  if (V1.dns !== 40 || V1.tcp !== 60 || V1.tls !== 70 || V1.wait !== 298 || V1.ttfb !== 480 || V1.dl !== 140) throw new Error('click-to-pixels: data');
  var P1 = [
    ['DNS', NAV.domainLookupStart, NAV.domainLookupEnd, 'purple'],
    ['TCP', NAV.connectStart, NAV.secureConnectionStart, 'blue'],
    ['TLS', NAV.secureConnectionStart, NAV.connectEnd, 'blue'],
    ['Server wait', NAV.requestStart, NAV.responseStart, 'amber'],
    ['Download HTML', NAV.responseStart, NAV.responseEnd, 'green'],
    ['Parse and fetch', NAV.responseEnd, NAV.domContentLoadedEventEnd, 'gray'],
    ['Images and the rest', NAV.domContentLoadedEventEnd, NAV.loadEventEnd, 'gray']
  ];
  var X1 = 190, SC1 = 0.23;
  var x1 = function (ms) { return Math.round(X1 + ms * SC1); };
  if (x1(V1.load) > 760) throw new Error('click-to-pixels: layout');
  var pad = K.pad;
  var R1 = function (a, k) {
    K.on(a, 'wpf-c1-ax wpf-c1-t0 wpf-c1-t1 wpf-c1-t2 wpf-c1-t3 wpf-c1-t4 wpf-c1-clk wpf-c1-lc', true);
    var rowAt = [1, 2, 2, 3, 4, 5, 7];
    P1.forEach(function (p, i) {
      K.on(a, 'wpf-c1-b' + i + ' wpf-c1-l' + i, k >= rowAt[i]);
      K.cls(a, 'wpf-c1-b' + i, 'wpf-hot', (k === 3 && i === 3) || (k >= 8 && i <= 4));
    });
    K.on(a, 'wpf-c1-mdcl wpf-c1-vdcl', k >= 5);
    K.on(a, 'wpf-c1-mfcp wpf-c1-vfcp', k >= 6);
    K.on(a, 'wpf-c1-mlcp wpf-c1-vlcp wpf-c1-mld wpf-c1-vld', k >= 7);
    K.on(a, 'wpf-c1-note wpf-c1-moral', k >= 8);
  };
  var C1 = { code: {
    fcp: 'FCP ' + FCP1 + ' ms', lcp: 'LCP ' + LCP1 + ' ms', dcl: 'DCL ' + V1.dcl + ' ms', load: 'load ' + V1.load + ' ms', click: 'click · t = 0',
    ticks: ['0', '600', '1200', '1800', '2400 ms']
  } };
  S.push({
    level: 'core', id: 'click-to-pixels', title: 'From Click to Pixels', pillar: 'Loading', file: 'nav-timing.js',
    tag: 'A page load is a <b>timeline</b> of network and browser work. The Navigation Timing API shows how long each phase took.',
    code: [
      '// Hoshi Books · fictional shop, one page load',
      "const [nav] = performance.getEntriesByType('navigation');",
      '// every time is in ms since the click (startTime = 0)',
      pad('const dns  = nav.domainLookupEnd - nav.domainLookupStart;', 59) + '// ' + V1.dns,
      pad('const tcp  = nav.secureConnectionStart - nav.connectStart;', 59) + '// ' + V1.tcp,
      pad('const tls  = nav.connectEnd - nav.secureConnectionStart;', 59) + '// ' + V1.tls,
      pad('const wait = nav.responseStart - nav.requestStart;', 59) + '// ' + V1.wait,
      pad('const ttfb = nav.responseStart;', 59) + '// ' + V1.ttfb,
      pad('const download = nav.responseEnd - nav.responseStart;', 59) + '// ' + V1.dl,
      pad('const dcl  = nav.domContentLoadedEventEnd;', 59) + '// ' + V1.dcl,
      "const [fcp] = performance.getEntriesByName('first-contentful-paint');",
      '//    fcp.startTime → ' + FCP1,
      '// LCP comes from a PerformanceObserver (later lesson) → ' + LCP1,
      pad('const load = nav.loadEventEnd;', 59) + '// ' + V1.load,
      'console.table({ dns, tcp, tls, wait, ttfb, download, dcl, load });'
    ].join('\n'),
    html: svg(
        K.vline('wpf-c1-lc', x1(0), 14, 250) +
        K.vline('wpf-c1-vfcp', x1(FCP1), 14, 280, 'wpf-green') + K.vline('wpf-c1-vlcp', x1(LCP1), 14, 280, 'wpf-green') +
        K.vline('wpf-c1-vdcl', x1(V1.dcl), 14, 314) + K.vline('wpf-c1-vld', x1(V1.load), 14, 314)) +
      P1.map(function (p, i) {
        var y = 20 + i * 32, ms = p[2] - p[1];
        return K.label('wpf-c1-l' + i, 20, y + 3, p[0] + ' <b>' + ms + ' ms</b>') +
          K.bar('wpf-c1-b' + i, x1(p[1]), y, Math.round(ms * SC1), p[3]);
      }).join('') +
      K.axis('wpf-c1-ax', X1, 250, Math.round(V1.load * SC1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-c1-t' + i, x1(i * 600), 258, t); }).join('') +
      K.chip('wpf-c1-clk', 60, 282, C1.code.click, 'purple') +
      K.chip('wpf-c1-mfcp', x1(FCP1) - 44, 282, C1.code.fcp, 'green') +
      K.chip('wpf-c1-mlcp', x1(LCP1) - 44, 282, C1.code.lcp, 'green') +
      K.chip('wpf-c1-mdcl', x1(V1.dcl) - 50, 316, C1.code.dcl, 'gray') +
      K.chip('wpf-c1-mld', x1(V1.load) - 104, 316, C1.code.load, 'gray') +
      K.note('wpf-c1-note', 20, 340, 400, 'The first ' + NAV.responseEnd + ' ms are network and server: no pixel can appear before them.', 'amber') +
      K.moral('wpf-c1-moral', 'Measure each phase, then fix the biggest one'),
    steps: K.steps(R1, [
      [[1, 2], 'A page load is a timeline. Every time is measured in milliseconds from the click, where <b>startTime = 0</b>.'],
      [[3], 'First the browser looks up the shop\'s IP address: <b>DNS</b> takes ' + V1.dns + ' ms.', 3200, 'wpf-c1-b0'],
      [[4, 5], 'Then it opens a connection: <b>TCP</b> (' + V1.tcp + ' ms) and the <b>TLS</b> handshake for HTTPS (' + V1.tls + ' ms). Each costs round trips.'],
      [[6, 7], 'The request goes out and the server works. The wait is ' + V1.wait + ' ms, so the first byte arrives ' + V1.ttfb + ' ms after the click: that is <b>TTFB</b>.', 3800, 'wpf-c1-b3'],
      [[8], 'The HTML downloads in ' + V1.dl + ' ms. The browser starts parsing as soon as the first bytes come in.'],
      [[9], 'Parsing finds CSS, scripts and images and fetches them. <b>DOMContentLoaded</b> fires at ' + V1.dcl + ' ms.', 3400, 'wpf-c1-mdcl'],
      [[10, 11], 'Before that, the first text paints at ' + FCP1 + ' ms: <b>First Contentful Paint</b>. The user sees that something is happening.', 3600, 'wpf-c1-mfcp'],
      [[12, 13], 'The big hero image paints at ' + LCP1 + ' ms (<b>LCP</b>), and the <b>load</b> event fires at ' + V1.load + ' ms when every image is done.', 3800, 'wpf-c1-mlcp'],
      [[14], 'Users feel the <b>paint</b> moments, not the load event. And the network phases decide how early those paints can start.', 3800]
    ])
  });

  /* ======================= 2. Core Web Vitals ======================= */
  var M2 = ['LCP', 'INP', 'CLS'];
  var FIELD2 = { LCP: 3100, INP: 160, CLS: 0.31 };
  var MAX2 = { LCP: 6000, INP: 750, CLS: 0.375 };
  var VISITS2 = [1300, 1700, 2000, 2400, 2800, 3100, 3600, 5200];
  var P75_2 = K.pct(VISITS2, 0.75);
  if (P75_2 !== FIELD2.LCP || K.rate('LCP', 3100) !== 'ni' || K.rate('INP', 160) !== 'good' || K.rate('CLS', 0.31) !== 'poor') throw new Error('core-web-vitals: data');
  var fmt2 = function (m, v) { return m === 'CLS' ? String(v) : m === 'LCP' ? (v / 1000) + ' s' : v + ' ms'; };
  var MEAN2 = ['Loading: when the main content shows', 'Responsiveness: reaction to taps and keys', 'Visual stability: how much content jumps'];
  var LIM2 = ['good ≤ 2.5 s · poor > 4 s', 'good ≤ 200 ms · poor > 500 ms', 'good ≤ 0.1 · poor > 0.25'];
  var VERD2 = { good: 'Good', ni: 'Needs improvement', poor: 'Poor' };
  var R2 = function (a, k) {
    M2.forEach(function (m, i) {
      K.on(a, 'wpf-c2-c' + i, true);
      var intro = k >= 1 + i, val = i === 0 ? k >= 4 : k >= 5;
      K.on(a, 'wpf-c2-s' + i, intro);
      K.on(a, 'wpf-c2-p' + i + ' wpf-c2-v' + i, val);
      a.css('wpf-c2-p' + i, 'left', (val ? Math.min(98, FIELD2[m] / MAX2[m] * 100) : 0).toFixed(1) + '%');
      K.tone(a, 'wpf-c2-c' + i, val ? K.rateTone(m, FIELD2[m]) : intro ? 'blue' : 'gray');
    });
    VISITS2.forEach(function (v, j) {
      K.on(a, 'wpf-c2-q' + j + ' wpf-c2-qt' + j, k >= 6);
      K.cls(a, 'wpf-c2-q' + j, 'wpf-hot', k >= 7 && v === P75_2);
    });
    K.on(a, 'wpf-c2-ql', k >= 6);
    K.on(a, 'wpf-c2-qp', k >= 7);
    K.on(a, 'wpf-c2-verd wpf-c2-moral', k >= 8);
  };
  var QX2 = 50, QB2 = 336, QH2 = 116 / 5200;
  S.push({
    level: 'core', id: 'core-web-vitals', title: 'Core Web Vitals', pillar: 'Metrics', file: 'vitals.js',
    tag: 'Three numbers describe how a page <b>feels</b>: LCP for loading, INP for responsiveness and CLS for stability, judged at the <b>75th percentile</b>.',
    code: [
      '// the three Core Web Vitals and their thresholds (p75)',
      'const LIMITS = {',
      '  LCP: { good: 2500, poor: 4000 },  // ms: main content painted',
      '  INP: { good: 200,  poor: 500  },  // ms: reaction to input',
      '  CLS: { good: 0.1,  poor: 0.25 },  // score: unexpected movement',
      '};',
      'function rate(metric, value) {',
      '  const { good, poor } = LIMITS[metric];',
      "  if (value <= good) return 'good';",
      "  if (value <= poor) return 'needs-improvement';",
      "  return 'poor';",
      '}',
      '// Komorebi Travel · fictional site, p75 of real visits',
      "rate('LCP', " + FIELD2.LCP + ");  // 'needs-improvement'",
      "rate('INP', " + FIELD2.INP + ");   // 'good'",
      "rate('CLS', " + FIELD2.CLS + ");  // 'poor'",
      '// p75: sort the visits, take the value 75% are at or below',
      'const visits = [' + VISITS2.join(', ') + '];',
      'p75(visits);  // ' + P75_2,
      '// the page passes only if all three are good'
    ].join('\n'),
    html: svg(K.vline('wpf-c2-qp', QX2 - 10, QB2 - Math.round(P75_2 * QH2), QB2 - Math.round(P75_2 * QH2), '') .replace('L ' + (QX2 - 10), 'L ' + (QX2 + 8 * 58 - 10))) +
      M2.map(function (m, i) {
        var g = K.LIMITS[m][0] / MAX2[m] * 100, p = (K.LIMITS[m][1] - K.LIMITS[m][0]) / MAX2[m] * 100;
        return K.box('wpf-c2-c' + i, 20 + i * 262, 16, 236,
          '<div class="hd">' + m + '</div><div class="wpf-sub">' + MEAN2[i] + '</div>' +
          '<div id="wpf-c2-s' + i + '" class="hidden"><div class="wpf-scale"><b class="g" style="width:' + g.toFixed(1) + '%"></b><b class="a" style="width:' + p.toFixed(1) + '%"></b><b class="r"></b>' +
          '<i class="wpf-pinx hidden" id="wpf-c2-p' + i + '"></i></div><div class="wpf-sub">' + LIM2[i] + '</div></div>' +
          '<div class="wpf-val hidden" id="wpf-c2-v' + i + '">' + fmt2(m, FIELD2[m]) + '<small>' + VERD2[K.rate(m, FIELD2[m])] + '</small></div>', 'gray');
      }).join('') +
      K.label('wpf-c2-ql', QX2, 196, '8 real visits, LCP, sorted') +
      VISITS2.map(function (v, j) {
        var h = Math.round(v * QH2);
        return K.bar('wpf-c2-q' + j, QX2 + j * 58, QB2 - h, 38, 'blue').replace('height', 'x') .replace('class="item', 'style="height:' + h + 'px" class="item') +
          K.tick('wpf-c2-qt' + j, QX2 + j * 58 + 19, QB2 + 8, (v / 1000).toFixed(1) + ' s');
      }).join('') +
      K.note('wpf-c2-verd', 540, 226, 240, 'Verdict: <b>not passing</b>. LCP needs improvement and CLS is poor, even though INP is good.', 'red') +
      K.moral('wpf-c2-moral', 'Good at p75 on all three, for real users'),
    steps: K.steps(R2, [
      [[0], 'The <b>Core Web Vitals</b> are three metrics about what users feel: loading, responsiveness and visual stability.'],
      [[2], '<b>LCP</b> (Largest Contentful Paint): when the biggest image or text block appears. Good is 2.5 s or less.', 3600, 'wpf-c2-c0'],
      [[3], '<b>INP</b> (Interaction to Next Paint): how fast the page reacts to taps, clicks and keys. Good is 200 ms or less. It replaced FID in March 2024.', 4000, 'wpf-c2-c1'],
      [[4], '<b>CLS</b> (Cumulative Layout Shift): how much content jumps around. It is a score without a unit; good is 0.1 or less.', 3800, 'wpf-c2-c2'],
      [[6, 7, 8, 9, 10, 11, 13], 'Komorebi Travel\'s real users: LCP is 3.1 s. That is between 2.5 and 4 s, so it <b>needs improvement</b>.', 3600, 'wpf-c2-v0'],
      [[14, 15], 'INP is 160 ms: <b>good</b>. But CLS is 0.31, over 0.25, so it is <b>poor</b>.', 3400],
      [[16, 17], 'Each number is the <b>75th percentile</b> of real visits: sort them and take the value that 75% of visits are at or below.'],
      [[18], 'Of 8 visits, the 6th is ' + P75_2 + ' ms. So 3 in 4 visitors saw the main content in 3.1 s or less.', 3600, 'wpf-c2-q5'],
      [[19], 'A page passes only when <b>all three</b> are good at p75. Here two of them need work.', 3600]
    ])
  });

  /* ======================= 3. The critical rendering path ======================= */
  var L3A = [[0, 50, 'green', 'Parse'], [50, 350, 'red', 'analytics.js: fetch + run'], [350, 500, 'green', 'Parse']];
  var L3B = [[0, 200, 'green', 'parse, never stops'], [200, 280, 'blue', 'app.js']];
  var DL3 = [30, 180];
  var DCL3A = L3A[2][1], DCL3B = L3B[1][1];
  if (DCL3A !== 500 || DCL3B !== 280 || (L3A[0][1] - L3A[0][0]) + (L3A[2][1] - L3A[2][0]) !== L3B[0][1] - L3B[0][0]) throw new Error('rendering-path: data');
  var X3 = 180, SC3 = 1.1;
  var x3 = function (ms) { return Math.round(X3 + ms * SC3); };
  var PIPE3 = [['wpf-c3-rt', 290, 'Render tree', 'visible nodes + styles', 112], ['wpf-c3-lay', 428, 'Layout', 'size and position', 104],
    ['wpf-c3-pnt', 548, 'Paint', 'Fill pixels', 96], ['wpf-c3-cmp', 660, 'Composite', 'Stack layers', 120]];
  var C3 = { code: { html: 'HTML', css: 'CSS', laneA: '<script>', laneB: '<script defer>',
    dclA: 'DOM ready ' + DCL3A + ' ms', dclB: 'DOM ready ' + DCL3B + ' ms', dl: 'app.js download' } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-c3-html wpf-c3-dom wpf-c3-w0', true);
    K.on(a, 'wpf-c3-css wpf-c3-cssom wpf-c3-w1', k >= 1);
    K.on(a, 'wpf-c3-blk', k === 1);
    K.on(a, 'wpf-c3-rt wpf-c3-w2 wpf-c3-w3', k >= 2);
    K.on(a, 'wpf-c3-lay wpf-c3-pnt wpf-c3-cmp wpf-c3-w4 wpf-c3-w5 wpf-c3-w6', k >= 3);
    K.tone(a, 'wpf-c3-cssom', k === 1 ? 'red' : 'blue');
    K.on(a, 'wpf-c3-la wpf-c3-a0 wpf-c3-a1 wpf-c3-a2', k >= 4);
    K.cls(a, 'wpf-c3-a1', 'wpf-hot', k === 4);
    K.on(a, 'wpf-c3-da wpf-c3-va', k >= 5);
    K.on(a, 'wpf-c3-lb wpf-c3-b0 wpf-c3-b1 wpf-c3-dl', k >= 6);
    K.on(a, 'wpf-c3-db wpf-c3-vb', k >= 7);
    K.on(a, 'wpf-c3-async', k >= 7);
    K.on(a, 'wpf-c3-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'rendering-path', title: 'The Critical Rendering Path', pillar: 'Rendering', file: 'index.html',
    tag: 'Before the first paint the browser must build the <b>DOM</b> and <b>CSSOM</b>. Blocking CSS and scripts make that path longer.',
    code: [
      '<!-- Hoshi Books · product page (fictional) -->',
      '<head>',
      '  <link rel="stylesheet" href="/app.css">   <!-- render-blocking -->',
      '  <script src="/analytics.js"></script>     <!-- parser-blocking -->',
      '  <script src="/app.js" defer></script>     <!-- runs after parsing -->',
      '  <script src="/chat.js" async></script>    <!-- runs when it arrives -->',
      '</head>',
      '<body>',
      "  <h1>Today's picks</h1>",
      '  <img src="/hero.avif" width="800" height="450" alt="">',
      '</body>',
      '<!-- HTML → DOM, CSS → CSSOM',
      '     DOM + CSSOM → render tree → layout → paint → composite -->'
    ].join('\n'),
    html: svg(
        wire('wpf-c3-w0', 'M 80 52 L 118 52') + wire('wpf-c3-w1', 'M 74 130 L 118 130') +
        wire('wpf-c3-w2', 'M 244 56 L 288 84') + wire('wpf-c3-w3', 'M 244 130 L 288 104') +
        wire('wpf-c3-w4', 'M 404 94 L 426 94') + wire('wpf-c3-w5', 'M 534 94 L 546 94') + wire('wpf-c3-w6', 'M 646 94 L 658 94') +
        K.vline('wpf-c3-va', x3(DCL3A), 206, 240, 'wpf-red') + K.vline('wpf-c3-vb', x3(DCL3B), 282, 344, 'wpf-green')) +
      K.chip('wpf-c3-html', 20, 38, C3.code.html, 'gray') +
      K.box('wpf-c3-dom', 120, 22, 124, '<div class="hd">DOM</div><div class="wpf-sub">tree of elements</div>', 'blue') +
      K.chip('wpf-c3-css', 20, 116, C3.code.css, 'gray') +
      K.box('wpf-c3-cssom', 120, 100, 124, '<div class="hd">CSSOM</div><div class="wpf-sub">every style rule</div>', 'blue') +
      K.note('wpf-c3-blk', 290, 128, 250, 'No paint until the CSSOM is ready: CSS is <b>render-blocking</b>.', 'red') +
      PIPE3.map(function (p) { return K.box(p[0], p[1], 62, p[4], '<div class="hd">' + p[2] + '</div><div class="wpf-sub">' + p[3] + '</div>', 'purple'); }).join('') +
      I('wpf-c3-la', 20, 214, K.code(C3.code.laneA), { cls: 'hidden' }) +
      L3A.map(function (s, i) { return K.bar('wpf-c3-a' + i, x3(s[0]), 212, Math.round((s[1] - s[0]) * SC3), s[2], s[3]); }).join('') +
      K.chip('wpf-c3-da', x3(DCL3A) - 150, 242, C3.code.dclA, 'red') +
      I('wpf-c3-lb', 20, 290, K.code(C3.code.laneB), { cls: 'hidden' }) +
      L3B.map(function (s, i) { return K.bar('wpf-c3-b' + i, x3(s[0]), 288, Math.round((s[1] - s[0]) * SC3), s[2], s[3]); }).join('') +
      I('wpf-c3-dl', x3(DL3[0]), 318, '<span class="wpf-bt">' + C3.code.dl + '</span>', { w: Math.round((DL3[1] - DL3[0]) * SC3), cls: 'wpf-bar blue wpf-ghost hidden' }) +
      K.chip('wpf-c3-db', x3(DCL3B) + 10, 318, C3.code.dclB, 'green') +
      K.note('wpf-c3-async', 20, 346, 400, '<b>async</b>: downloads in parallel, runs as soon as it arrives, in any order.', 'blue') +
      K.moral('wpf-c3-moral', 'Keep the path short: small CSS, deferred scripts'),
    steps: K.steps(R3, [
      [[7, 8, 9, 10], 'The browser reads the HTML bytes and builds the <b>DOM</b>: a tree with one node for every element.'],
      [[2], 'CSS becomes the <b>CSSOM</b>. The browser will not paint without it, so stylesheets in the head are <b>render-blocking</b>.', 3800, 'wpf-c3-cssom'],
      [[11, 12], 'DOM + CSSOM make the <b>render tree</b>: only the visible nodes, each with its final styles.', 3400, 'wpf-c3-rt'],
      [[12], '<b>Layout</b> works out sizes and positions, <b>paint</b> fills in pixels, and <b>composite</b> stacks the layers on screen.'],
      [[3], 'A plain <b>&lt;script&gt;</b> stops the parser: analytics.js must download and run (300 ms) before the browser reads on.', 3800, 'wpf-c3-a1'],
      [[3], 'With that blocking script, the DOM is ready only at ' + DCL3A + ' ms.', 3200, 'wpf-c3-da'],
      [[4], '<b>defer</b> downloads the script in parallel and runs it after parsing, in order. The parser never stops.', 3600],
      [[4, 5], 'Same page, DOM ready at ' + DCL3B + ' ms. <b>async</b> also downloads in parallel but runs as soon as it arrives: good for independent scripts like chat.', 4000, 'wpf-c3-db'],
      [[0], 'Every byte of render-blocking CSS and every parser-blocking script sits between the user and the first paint.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'click-to-pixels': {
      facts: [['TTFB', 'Time to First Byte: from the start of navigation until the first byte of the response arrives.'],
        ['Navigation Timing', 'performance.getEntriesByType("navigation") gives one entry with every phase timestamp of the page load.'],
        ['FCP', 'First Contentful Paint: the first time any text or image is painted.'],
        ['RTT', 'Round-trip time: one message there and back. DNS, TCP and TLS each need at least one.']],
      pitfalls: ['Watching only the load event. It can fire long after the page looks ready, or before late content appears.',
        'Testing only on office Wi-Fi close to the server, where DNS, TCP and TLS cost almost nothing.',
        'Adding extra origins (fonts, tags, APIs) without noticing each one needs its own DNS, TCP and TLS.'],
      uses: ['Reading a slow page\'s waterfall in DevTools to see whether the server, the network or the browser is the problem.',
        'Logging TTFB from real users to spot a slow back end or a missing CDN.'],
      interview: [{ q: 'What happens between typing a URL and the first paint?', a: 'DNS lookup, TCP and TLS connection, the request and server work (TTFB), downloading and parsing HTML, fetching CSS and blocking scripts, building DOM and CSSOM, then layout and paint.' },
        { q: 'How would you reduce connection set-up time to a third-party origin?', a: 'Remove it if possible, self-host the file, or add <link rel="preconnect"> so DNS, TCP and TLS happen early.' }]
    },
    'core-web-vitals': {
      facts: [['LCP', 'Largest Contentful Paint. Good ≤ 2.5 s, poor > 4 s.'],
        ['INP', 'Interaction to Next Paint. Good ≤ 200 ms, poor > 500 ms. A Core Web Vital since March 2024, replacing FID.'],
        ['CLS', 'Cumulative Layout Shift. Good ≤ 0.1, poor > 0.25.'],
        ['p75', 'The 75th percentile of real page loads, measured separately for mobile and desktop.']],
      pitfalls: ['Reporting an average. One very slow visit and many fast ones average out and hide real pain.',
        'Chasing a perfect lab score while real users on phones still see poor field numbers.',
        'Fixing one metric and breaking another, for example lazy-loading the hero image to save bytes and making LCP worse.'],
      uses: ['Setting team goals such as "LCP p75 under 2.5 s on mobile".',
        'Comparing pages in Search Console or CrUX to decide which template to fix first.'],
      interview: [{ q: 'Why p75 and not the median?', a: 'p75 covers most users, including many on slower devices and networks, but is not dominated by rare extreme outliers.' },
        { q: 'What does INP measure that FID did not?', a: 'FID only measured the input delay of the first interaction. INP covers the whole interaction to the next paint, for interactions across the whole visit.' }]
    },
    'rendering-path': {
      facts: [['Render-blocking', 'A resource the browser waits for before the first paint, such as a stylesheet in the head.'],
        ['Parser-blocking', 'A classic script without defer or async: HTML parsing stops until it is downloaded and run.'],
        ['defer', 'Download in parallel; run after parsing, in document order, before DOMContentLoaded.'],
        ['async', 'Download in parallel; run as soon as it arrives, in any order.']],
      pitfalls: ['Using async for scripts that depend on each other; they can run in the wrong order.',
        'Putting large CSS for every page in the head when the first screen needs only a small part.',
        'Animating width, height or top, which forces layout on every frame; transform and opacity can run on the compositor.'],
      uses: ['Moving analytics and widgets to defer or async to cut time to first paint.',
        'Inlining a small block of critical CSS and loading the rest without blocking.'],
      interview: [{ q: 'What is the difference between defer and async?', a: 'Both download without blocking the parser. defer runs after parsing in order; async runs as soon as it is ready, in any order.' },
        { q: 'Name the main steps from HTML to pixels.', a: 'Parse HTML to DOM, CSS to CSSOM, combine into the render tree, then layout, paint and composite.' }]
    }
  });
})();
