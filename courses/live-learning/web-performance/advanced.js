/* Web Performance track: Advanced lessons (level 'adv'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg, pad = K.pad;
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var S = [];

  /* ======================= 1. Layout shifts and CLS ======================= */
  var VW = 400, VH = 600, PS = 0.55, PX = 50, PY = 34;
  var py = function (v) { return Math.round(PY + v * PS); };
  /* viewport rows (px): header 0-60, banner 60-180, title 60-120 → 180-240, logos 240-300, details 120-360 → 240-480 → 300-540 */
  var SH = [
    { t: 1200, top: 60, h: 300, d: 120 },   // banner pushes title + details down
    { t: 2000, top: 240, h: 240, d: 60 },   // payment logos (no size) push the details down
    { t: 4600, top: 420, h: 150, d: 60 }    // a web font swap wraps a heading
  ];
  SH.forEach(function (s) {
    var lo = s.top, hi = Math.min(VH, s.top + s.h + s.d);
    s.impact = r2((hi - lo) / VH); s.dist = r2(s.d / Math.max(VW, VH)); s.score = r2(s.impact * s.dist); s.union = hi - lo;
  });
  var cls1 = function (shifts) {
    var win = 0, worst = 0, last = 0, first = 0, wins = [];
    shifts.forEach(function (s) {
      if (s.t - last > 1000 || s.t - first > 5000) { win = 0; first = s.t; wins.push(0); }
      win = r2(win + s.score); last = s.t; wins[wins.length - 1] = win; worst = Math.max(worst, win);
    });
    return { worst: worst, wins: wins };
  };
  var CLS_B = cls1(SH), CLS_A = cls1([SH[2]]);
  if (SH[0].score !== 0.14 || SH[1].score !== 0.05 || SH[2].score !== 0.03 || SH[0].union !== 420 || SH[1].union !== 300 ||
    CLS_B.worst !== 0.19 || CLS_B.wins.join() !== '0.19,0.03' || CLS_A.worst !== 0.03 || K.rate('CLS', 0.19) !== 'ni' || K.rate('CLS', 0.03) !== 'good') throw new Error('cls-shifts: data');
  var TX1 = 330, TS1 = 0.07, TB1 = 318, TH1 = 500;
  var tx1 = function (ms) { return Math.round(TX1 + ms * TS1); };
  if (tx1(6000) > 780) throw new Error('cls-shifts: layout');
  var C1 = { code: {
    f: function (s) { return s.union + ' / ' + VH + ' = ' + s.impact; },
    d: function (s) { return s.d + ' / ' + VH + ' = ' + s.dist; },
    sc: function (s) { return s.impact + ' × ' + s.dist + ' = ' + s.score; },
    clsB: 'CLS = ' + CLS_B.worst, clsA: 'CLS = ' + CLS_A.worst, w: ['window 1 · ' + CLS_B.wins[0], 'window 2 · ' + CLS_B.wins[1]],
    ticks: ['0 s', '2 s', '4 s', '6 s'], st: SH.map(function (s) { return String(s.score); })
  } };
  var R1 = function (a, k) {
    var fixed = k >= 7;
    K.on(a, 'wpf-a1-ph wpf-a1-hdr wpf-a1-ttl wpf-a1-det', true);
    K.on(a, 'wpf-a1-ban', k >= 1);
    K.on(a, 'wpf-a1-slot', fixed);
    K.on(a, 'wpf-a1-logo', k >= 4);
    var shift1 = k >= 1, shift2 = k >= 4;
    a.move('wpf-a1-ttl', PX + 8, py(shift1 || fixed ? 180 : 60) + 4);
    a.move('wpf-a1-det', PX + 8, py((shift2 || fixed ? 300 : shift1 ? 240 : 120)) + 4);
    K.on(a, 'wpf-a1-u0', k === 1 || k === 2);
    K.on(a, 'wpf-a1-u1', k === 4);
    var cur = k === 1 || k === 2 ? 0 : k === 4 ? 1 : -1;
    K.on(a, 'wpf-a1-calc', k >= 1 && k <= 4 && k !== 3);
    if (cur >= 0) {
      a.text('wpf-a1-fiv', C1.code.f(SH[cur]));
      a.text('wpf-a1-fdv', k === 1 ? '…' : C1.code.d(SH[cur]));
      a.text('wpf-a1-fsv', k === 1 ? '…' : C1.code.sc(SH[cur]));
    }
    K.cls(a, 'wpf-a1-fi', 'wpf-hot', k === 1 || k === 4);
    K.cls(a, 'wpf-a1-fd wpf-a1-fs', 'wpf-hot', k === 2 || k === 4);
    K.on(a, 'wpf-a1-ax wpf-a1-t0 wpf-a1-t1 wpf-a1-t2 wpf-a1-t3', k >= 3);
    SH.forEach(function (s, i) {
      K.on(a, 'wpf-a1-s' + i + ' wpf-a1-sl' + i, i === 0 ? k >= 3 : i === 1 ? k >= 4 : k >= 5);
      K.cls(a, 'wpf-a1-s' + i, 'wpf-ghost', fixed && i < 2);
    });
    K.on(a, 'wpf-a1-w0 wpf-a1-w1', k >= 5 && !fixed);
    K.on(a, 'wpf-a1-clsb', k === 6);
    K.on(a, 'wpf-a1-clsa wpf-a1-fix', fixed);
    K.on(a, 'wpf-a1-moral', k >= 8);
  };
  var BLK = function (id, top, h, text, tone, extra) {
    return I(id, PX + 8, py(top) + 4, text, { w: Math.round(VW * PS) - 16, h: Math.round(h * PS) - 8, cls: 'wpf-blk ' + (extra || '') + ' hidden', style: '--c:var(--' + tone + ')' });
  };
  S.push({
    level: 'adv', id: 'cls-shifts', title: 'Layout Shifts and CLS', pillar: 'Stability', file: 'cls.js',
    tag: 'CLS adds up how far content <b>jumps</b> without the user asking, in bursts called <b>session windows</b>, and keeps the worst burst.',
    code: [
      '// Hoshi Books · product page on a phone (fictional)',
      'let win = 0, worst = 0, last = 0, first = 0;',
      'new PerformanceObserver((list) => {',
      '  for (const s of list.getEntries()) {',
      '    if (s.hadRecentInput) continue;          // right after input: expected',
      '    const gap = s.startTime - last > 1000;   // over 1 s since the last shift',
      '    const long = s.startTime - first > 5000; // a window lasts at most 5 s',
      '    if (gap || long) { win = 0; first = s.startTime; }',
      '    win += s.value; last = s.startTime;',
      '    worst = Math.max(worst, win);            // CLS = the worst window',
      '  }',
      "}).observe({ type: 'layout-shift', buffered: true });",
      '// score = impact fraction × distance fraction',
      '// banner: ' + SH[0].union + '/' + VH + ' × ' + SH[0].d + '/' + VH + ' = ' + SH[0].impact + ' × ' + SH[0].dist + ' = ' + SH[0].score,
      '// logos:  ' + SH[1].union + '/' + VH + ' × ' + SH[1].d + '/' + VH + '  = ' + SH[1].impact + ' × ' + SH[1].dist + ' = ' + SH[1].score,
      '// fix: .ad-slot { min-height: 120px; }',
      '//      <img src="pay.svg" width="360" height="60" alt="">'
    ].join('\n'),
    html: svg('') +
      I('wpf-a1-ph', PX - 8, PY - 8, '', { w: Math.round(VW * PS) + 16, h: Math.round(VH * PS) + 16, cls: 'wpf-frame hidden' }) +
      BLK('wpf-a1-hdr', 0, 60, 'Hoshi Books', 'gray') +
      BLK('wpf-a1-slot', 60, 120, 'reserved: 120 px', 'green', 'wpf-a-dash') +
      BLK('wpf-a1-ban', 60, 120, 'Ad banner, loads late', 'amber') +
      BLK('wpf-a1-ttl', 60, 60, 'Book title', 'blue') +
      BLK('wpf-a1-logo', 240, 60, 'Payment logos', 'purple') +
      BLK('wpf-a1-det', 120, 240, 'Price, details and the Buy button', 'blue') +
      I('wpf-a1-u0', PX - 4, py(SH[0].top), '', { w: Math.round(VW * PS) + 8, h: Math.round(SH[0].union * PS), cls: 'wpf-shade hidden' }) +
      I('wpf-a1-u1', PX - 4, py(SH[1].top), '', { w: Math.round(VW * PS) + 8, h: Math.round(SH[1].union * PS), cls: 'wpf-shade hidden' }) +
      K.box('wpf-a1-calc', 330, 20, 440, '<div class="hd">Layout shift score</div>' +
        '<div class="wpf-sm">' + K.field('wpf-a1-fi', 'impact: share of the screen that moved', '') +
        K.field('wpf-a1-fd', 'distance: how far, ÷ screen height', '') +
        K.field('wpf-a1-fs', 'Score', '') + '</div>', 'amber') +
      K.axis('wpf-a1-ax', TX1, TB1, Math.round(6000 * TS1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-a1-t' + i, tx1(i * 2000), TB1 + 8, t); }).join('') +
      SH.map(function (s, i) {
        var h = Math.round(s.score * TH1);
        return I('wpf-a1-s' + i, tx1(s.t) - 9, TB1 - h, '', { w: 18, h: h, cls: 'wpf-bar ' + (i < 2 ? 'red' : 'amber') + ' hidden', style: 'height:' + h + 'px' }) +
          I('wpf-a1-sl' + i, tx1(s.t), TB1 - h - 18, C1.code.st[i], { cls: 'wpf-tick hidden' });
      }).join('') +
      I('wpf-a1-w0', tx1(SH[0].t) - 16, TB1 + 28, C1.code.w[0], { w: tx1(SH[1].t) - tx1(SH[0].t) + 32, cls: 'wpf-a-win hidden' }) +
      I('wpf-a1-w1', tx1(SH[2].t) - 16, TB1 + 28, C1.code.w[1], { w: 104, cls: 'wpf-a-win hidden' }) +
      I('wpf-a1-clsb', 600, 168, C1.code.clsB, { cls: 'chip big amber hidden' }) +
      I('wpf-a1-clsa', 600, 168, C1.code.clsA, { cls: 'chip big green hidden' }) +
      K.note('wpf-a1-fix', 330, 30, 440, 'Space for the banner is reserved, and the logos have width and height. Only the small font shift is left.', 'green') +
      K.moral('wpf-a1-moral', 'Reserve space for anything that arrives late'),
    steps: K.steps(R1, [
      [[0], 'A product page on a phone. <b>CLS</b> measures how much visible content moves when the user did not ask for it.', 3600],
      [[12, 13], 'At 1.2 s an ad banner loads above the title and pushes everything down. The red area is everything that moved: ' + SH[0].impact * 100 + '% of the screen.', 4200, 'wpf-a1-ban'],
      [[12, 13], 'It moved ' + SH[0].d + ' px of a ' + VH + ' px screen: a <b>distance fraction</b> of ' + SH[0].dist + '. The shift scores ' + SH[0].score + '.', 3800, 'wpf-a1-fs'],
      [[3, 8], 'Each shift becomes one bar on a timeline. The page has no shifts before the banner.', 3200, 'wpf-a1-s0'],
      [[14], 'At 2.0 s the payment logos load with no size set, so the details jump ' + SH[1].d + ' px: another ' + SH[1].score + '.', 3800, 'wpf-a1-logo'],
      [[5, 6, 7, 8], 'Shifts less than 1 s apart join one <b>session window</b> (at most 5 s). A font swap at 4.6 s starts a new window.', 4000, 'wpf-a1-w0'],
      [[9], 'CLS is the <b>worst window</b>, not the total: ' + CLS_B.worst + '. That needs improvement.', 3600, 'wpf-a1-clsb'],
      [[15, 16], 'Fix: reserve the banner\'s space with <b>min-height</b>, and give images <b>width</b> and <b>height</b>. CLS drops to ' + CLS_A.worst + '.', 4000, 'wpf-a1-clsa'],
      [[4], 'Shifts within 500 ms after a tap or key are not counted: the user expected them. Unexpected movement is what hurts.', 3800]
    ])
  });

  /* ======================= 2. JavaScript cost and code splitting ======================= */
  var M2 = [
    ['framework', 45, 'blue', 'keep'], ['app core', 60, 'blue', 'keep'], ['chart-lib', 140, 'purple', 'lazy'],
    ['date-lib', 70, 'amber', 'drop'], ['admin panel', 85, 'purple', 'lazy'], ['polyfills', 40, 'gray', 'slim']
  ];
  var SLIM2 = 5, BUDGET2 = 200, MSKB2 = 4;
  var AT2 = { 3: 2, 5: 3, 4: 4, 2: 5 };      // module index → step it is fixed
  var init2 = function (k) {
    return sum(M2.map(function (m, i) {
      if (AT2[i] === undefined || k < AT2[i]) return m[1];
      return m[3] === 'slim' ? SLIM2 : 0;
    }));
  };
  var TOT2 = init2(0), FIN2 = init2(8);
  if (TOT2 !== 440 || init2(2) !== 370 || init2(3) !== 335 || init2(4) !== 250 || FIN2 !== 110 || TOT2 * MSKB2 !== 1760 || FIN2 * MSKB2 !== 440) throw new Error('js-budget: data');
  var X2 = 150, SC2 = 1.6, SCT2 = 0.9;
  if (X2 + 140 * SC2 > 390 || X2 + TOT2 * SCT2 > 560) throw new Error('js-budget: layout');
  var ST2 = { keep: 'kept', drop: 'removed: Intl', slim: 'Modern build', lazy: 'import() later' };
  var C2 = {
    tot: function (kb) { return 'Initial JS ' + kb + ' KB'; }, ms: function (kb) { return '≈ ' + (kb * MSKB2) + ' ms on the main thread'; },
    budget: 'Budget ' + BUDGET2 + ' KB', code: { names: M2.map(function (m) { return m[0]; }) }
  };
  var R2 = function (a, k) {
    M2.forEach(function (m, i) {
      K.on(a, 'wpf-a2-n' + i + ' wpf-a2-b' + i, true);
      var done = AT2[i] !== undefined && k >= AT2[i];
      var kb = done ? (m[3] === 'slim' ? SLIM2 : m[3] === 'drop' ? 0 : m[1]) : m[1];
      K.w(a, 'wpf-a2-b' + i, Math.round(kb * SC2));
      a.text('wpf-a2-b' + i + 't', done && m[3] === 'drop' ? '' : kb + ' KB');
      K.cls(a, 'wpf-a2-b' + i, 'wpf-ghost', done && m[3] === 'lazy');
      K.cls(a, 'wpf-a2-b' + i, 'wpf-hot', AT2[i] === k);
      K.on(a, 'wpf-a2-st' + i, done);
      if (m[3] === 'lazy') K.on(a, 'wpf-a2-lz' + i, done);
    });
    var kb = init2(k);
    K.on(a, 'wpf-a2-tot wpf-a2-bud wpf-a2-vb wpf-a2-tl', true);
    K.w(a, 'wpf-a2-tot', Math.round(kb * SCT2));
    a.text('wpf-a2-tl', C2.tot(kb));
    K.tone(a, 'wpf-a2-tot', kb <= BUDGET2 ? 'green' : 'red');
    K.on(a, 'wpf-a2-ms', k >= 1);
    a.text('wpf-a2-ms', C2.ms(kb));
    K.tone(a, 'wpf-a2-ms', kb <= BUDGET2 ? 'green' : 'red');
    K.on(a, 'wpf-a2-lzc', k >= 4);
    K.on(a, 'wpf-a2-pre', k >= 7);
    K.on(a, 'wpf-a2-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'js-budget', title: 'JavaScript Cost and Code Splitting', pillar: 'JavaScript', file: 'dashboard.js',
    tag: 'Every kilobyte of JavaScript costs twice: once to <b>download</b> and again to <b>parse and run</b> on the main thread.',
    code: [
      '// Sakura Mart dashboard (fictional) · initial JS, gzip KB',
      "import { format } from 'date-lib';        // 70 KB for one function",
      "import 'legacy-polyfills';                 // 40 KB, few users need it",
      "import { Chart } from 'chart-lib';         // 140 KB, used below the fold",
      "import { AdminPanel } from './admin.js';   // 85 KB, staff only",
      '// after',
      "const fmt = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium' });",
      'if (user.isStaff) {',
      "  const { AdminPanel } = await import('./admin.js');",
      '}',
      'onVisible(chartBox, async () => {',
      "  const { Chart } = await import('chart-lib');",
      '});',
      '// warm the cache when the browser is idle',
      "// <link rel=\"modulepreload\" href=\"/chunks/chart.js\">"
    ].join('\n'),
    html: svg(K.vline('wpf-a2-vb', X2 + Math.round(BUDGET2 * SCT2), 268, 318, 'wpf-green')) +
      M2.map(function (m, i) {
        var y = 22 + i * 36;
        return I('wpf-a2-n' + i, 20, y + 3, K.code(C2.code.names[i]), { cls: 'hidden' }) +
          I('wpf-a2-b' + i, X2, y, '<span class="wpf-bt" id="wpf-a2-b' + i + 't">' + m[1] + ' KB</span>', { w: Math.round(m[1] * SC2), cls: 'wpf-bar ' + m[2] + ' hidden' }) +
          I('wpf-a2-st' + i, 400, y + 1, ST2[m[3]], { cls: 'chip ' + (m[3] === 'lazy' ? 'purple' : 'green') + ' hidden' });
      }).join('') +
      K.box('wpf-a2-lzc', 560, 22, 220, '<div class="hd">Lazy chunks</div><div class="wpf-sub">Loaded only when needed</div>' +
        '<div class="wpf-m-slot">' + M2.map(function (m, i) { return m[3] === 'lazy' ? '<span class="chip purple hidden" id="wpf-a2-lz' + i + '">' + K.esc(m[0]) + ' · ' + m[1] + ' KB</span>' : ''; }).join(' ') + '</div>', 'purple') +
      I('wpf-a2-tot', X2, 278, '', { w: Math.round(TOT2 * SCT2), cls: 'wpf-bar red hidden', style: 'height:30px' }) +
      I('wpf-a2-tl', 20, 284, C2.tot(TOT2), { cls: 'wpf-code hidden', style: 'width:128px;font-weight:700' }) +
      I('wpf-a2-bud', X2 + Math.round(BUDGET2 * SCT2) - 50, 246, C2.budget, { cls: 'chip green hidden' }) +
      I('wpf-a2-ms', X2, 326, C2.ms(TOT2), { cls: 'chip red hidden' }) +
      K.note('wpf-a2-pre', 560, 210, 220, 'Lazy chunks cost time when used. Prefetch them in idle time.', 'blue') +
      K.moral('wpf-a2-moral', 'Ship less JavaScript up front, load the rest when needed'),
    steps: K.steps(R2, [
      [[0], 'Sakura Mart\'s dashboard ships ' + TOT2 + ' KB of JavaScript (gzip) before anything works. The team budget is ' + BUDGET2 + ' KB.', 3800],
      [[0], 'Download is only part of the cost. The phone must <b>parse, compile and run</b> it. On their test phone that took about ' + (TOT2 * MSKB2) + ' ms.', 4200, 'wpf-a2-ms'],
      [[1, 6], 'date-lib is ' + M2[3][1] + ' KB for one format call. The built-in <b>Intl.DateTimeFormat</b> does the same job for 0 KB.', 3800, 'wpf-a2-b3'],
      [[2], 'Polyfills for old browsers that few users still have: a <b>modern build</b> keeps only ' + SLIM2 + ' KB.', 3600, 'wpf-a2-b5'],
      [[4, 7, 8, 9], 'Only staff open the admin panel. A dynamic <b>import()</b> moves it to its own chunk, loaded when needed.', 3800, 'wpf-a2-b4'],
      [[3, 10, 11, 12], 'The chart sits below the fold. It loads when its box scrolls into view: <b>code splitting</b> by visibility.', 3800, 'wpf-a2-b2'],
      [[5], 'Initial JS is now ' + FIN2 + ' KB, under the budget, and main-thread time drops to about ' + (FIN2 * MSKB2) + ' ms.', 3800, 'wpf-a2-tot'],
      [[13, 14], 'The trade-off: a lazy chunk makes its first use slower. <b>Prefetch</b> it in idle time or on hover to hide that cost.', 4000, 'wpf-a2-pre'],
      [[0], 'Measure your bundle, set a <b>budget</b>, and keep only what the first screen needs.', 3400]
    ])
  });

  /* ======================= 3. Images and web fonts ======================= */
  var CSSW3 = 400, DPR3 = 2, SRC3 = [480, 800, 1200, 1600];
  var pick3 = SRC3.filter(function (w) { return w >= CSSW3 * DPR3; })[0];
  var HERO3 = [820, 190, 68], IMG_KB3 = 60, IMG_N3 = 12, IMG_VIS3 = 3, FONT3 = [4800, 380];
  var BEF3 = HERO3[0] + IMG_KB3 * IMG_N3 + FONT3[0], AFT3 = HERO3[2] + IMG_KB3 * IMG_VIS3 + FONT3[1];
  if (pick3 !== 800 || BEF3 !== 6340 || AFT3 !== 628 || IMG_KB3 * IMG_N3 !== 720 || IMG_KB3 * IMG_VIS3 !== 180) throw new Error('images-fonts: data');
  var PX3 = 30, PY3 = 26, PW3 = 210, PH3 = 240;
  var C3 = { code: {
    hero: ['2400w JPEG · ' + HERO3[0] + ' KB', pick3 + 'w JPEG · ' + HERO3[1] + ' KB', pick3 + 'w AVIF · ' + HERO3[2] + ' KB'],
    imgs: [IMG_N3 + ' × ' + IMG_KB3 + ' KB = ' + IMG_KB3 * IMG_N3 + ' KB', IMG_VIS3 + ' × ' + IMG_KB3 + ' KB = ' + IMG_KB3 * IMG_VIS3 + ' KB'],
    font: [FONT3[0] + ' KB', FONT3[1] + ' KB'],
    tot: BEF3 + ' KB → ' + AFT3 + ' KB', dpr: CSSW3 + ' CSS px × DPR ' + DPR3 + ' = ' + pick3 + ' px'
  } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-a3-ph wpf-a3-hero wpf-a3-c0', true);
    var hs = k >= 2 ? 2 : k >= 1 ? 1 : 0;
    a.text('wpf-a3-c0v', C3.code.hero[hs]);
    K.tone(a, 'wpf-a3-c0', k >= 2 ? 'green' : 'red');
    K.on(a, 'wpf-a3-dpr', k >= 1);
    K.on(a, 'wpf-a3-k0', k >= 1); K.on(a, 'wpf-a3-k1', k >= 2);
    K.cls(a, 'wpf-a3-hero', 'wpf-a-big', k === 0);
    var lazy = k >= 4;
    for (var i = 0; i < IMG_N3; i++) {
      K.on(a, 'wpf-a3-g' + i, k >= 3);
      K.cls(a, 'wpf-a3-g' + i, 'wpf-a-off', lazy && i >= IMG_VIS3);
    }
    K.on(a, 'wpf-a3-fold', k >= 3);
    K.on(a, 'wpf-a3-c1', k >= 3);
    a.text('wpf-a3-c1v', C3.code.imgs[lazy ? 1 : 0]);
    K.tone(a, 'wpf-a3-c1', lazy ? 'green' : 'red');
    K.on(a, 'wpf-a3-k2', lazy);
    K.on(a, 'wpf-a3-c2', k >= 5);
    a.text('wpf-a3-c2v', C3.code.font[k >= 6 ? 1 : 0]);
    K.tone(a, 'wpf-a3-c2', k >= 6 ? 'green' : 'red');
    K.on(a, 'wpf-a3-k3', k >= 6); K.on(a, 'wpf-a3-k4', k >= 7);
    K.on(a, 'wpf-a3-jp', k >= 5);
    K.on(a, 'wpf-a3-swap', k === 7);
    K.on(a, 'wpf-a3-tot wpf-a3-moral', k >= 8);
  };
  var G3 = [];
  for (var g = 0; g < IMG_N3; g++) {
    if (g < IMG_VIS3) G3.push(I('wpf-a3-g' + g, PX3 + 10 + g * 66, PY3 + 160, '', { w: 58, h: 58, cls: 'wpf-blk wpf-a-img hidden', style: '--c:var(--blue)' }));
    else G3.push(I('wpf-a3-g' + g, PX3 + 10 + (g - IMG_VIS3) * 23, PY3 + PH3 + 22, '', { w: 19, h: 19, cls: 'wpf-blk wpf-a-img hidden', style: '--c:var(--blue)' }));
  }
  var card3 = function (n, y, title, val) {
    return K.box('wpf-a3-c' + n, 330, y, 450, '<div class="hd">' + title + '</div>' + K.field('wpf-a3-c' + n, 'Sent', val), 'red');
  };
  S.push({
    level: 'adv', id: 'images-fonts', title: 'Images and Web Fonts', pillar: 'Bytes', file: 'product.html',
    tag: 'Images and fonts are usually the heaviest bytes. Send the <b>right size</b>, the <b>right format</b>, at the <b>right time</b>.',
    code: [
      '<!-- Sakura Mart product page (fictional) -->',
      '<img src="hero-800.avif"',
      '     srcset="hero-480.avif 480w, hero-800.avif 800w,',
      '             hero-1200.avif 1200w, hero-1600.avif 1600w"',
      '     sizes="100vw" width="1600" height="900"',
      '     fetchpriority="high" alt="New Year sale">',
      '<img src="item-07.avif" loading="lazy"',
      '     width="300" height="300" alt="Tea set">',
      '<style>',
      '@font-face {',
      "  font-family: 'Hoshi Sans JP';",
      "  src: url(/fonts/hoshi-jp.s12.woff2) format('woff2');",
      '  unicode-range: U+4E00-4E9F;   /* one slice of kanji */',
      '  font-display: swap;',
      '}',
      '</style>'
    ].join('\n'),
    html: svg('') +
      I('wpf-a3-ph', PX3, PY3, '', { w: PW3, h: PH3, cls: 'wpf-frame hidden' }) +
      I('wpf-a3-hero', PX3 + 10, PY3 + 14, 'Hero', { w: PW3 - 20, h: 136, cls: 'wpf-blk wpf-a-hero hidden', style: '--c:var(--amber)' }) +
      G3.join('') +
      I('wpf-a3-fold', PX3 - 14, PY3 + PH3 - 2, 'end of first screen', { w: PW3 + 28, cls: 'wpf-a-fold hidden' }) +
      I('wpf-a3-dpr', PX3, PY3 + PH3 + 56, C3.code.dpr, { cls: 'chip amber hidden' }) +
      I('wpf-a3-jp', PX3 + PW3 - 70, PY3 + 112, '日本語', { cls: 'chip purple hidden' }) +
      card3(0, 16, 'Hero image', C3.code.hero[0]) +
      I('wpf-a3-k0', 350, 92, 'srcset + sizes', { cls: 'chip blue hidden' }) +
      I('wpf-a3-k1', 480, 92, 'AVIF', { cls: 'chip blue hidden' }) +
      card3(1, 134, 'Product images', C3.code.imgs[0]) +
      I('wpf-a3-k2', 350, 210, 'loading="lazy" + width/height', { cls: 'chip blue hidden' }) +
      card3(2, 252, 'Japanese web font', C3.code.font[0]) +
      I('wpf-a3-k3', 350, 328, 'Slices by unicode-range', { cls: 'chip blue hidden' }) +
      I('wpf-a3-k4', 530, 328, 'font-display: swap', { cls: 'chip blue hidden' }) +
      K.note('wpf-a3-swap', 330, 356, 450, 'Swap can shift text. Match the fallback font\'s size with <b>size-adjust</b>.', 'amber') +
      I('wpf-a3-tot', 600, 356, C3.code.tot, { cls: 'chip big green hidden' }) +
      K.moral('wpf-a3-moral', 'Right size, right format, right time'),
    steps: K.steps(R3, [
      [[0], 'A phone screen 400 CSS px wide gets a 2400 px JPEG hero: ' + HERO3[0] + ' KB, mostly pixels nobody sees.', 3600, 'wpf-a3-c0'],
      [[1, 2, 3, 4], 'With <b>srcset</b> and <b>sizes</b>, the browser picks the file it needs: 400 px × device pixel ratio 2 = the ' + pick3 + 'w file.', 4000, 'wpf-a3-dpr'],
      [[1, 5], 'The same image as <b>AVIF</b>: ' + HERO3[2] + ' KB instead of ' + HERO3[1] + ' KB. The hero stays eager, with fetchpriority high.', 3800, 'wpf-a3-k1'],
      [[6], 'Below the hero, ' + IMG_N3 + ' product photos all download at once, but only ' + IMG_VIS3 + ' are on the first screen.', 3600, 'wpf-a3-fold'],
      [[6, 7], '<b>loading="lazy"</b> fetches the rest when the user scrolls near them. <b>width</b> and <b>height</b> keep their space, so nothing jumps.', 4000, 'wpf-a3-k2'],
      [[9, 10], 'Japanese text needs thousands of glyphs. One full weight of a Japanese font can be several megabytes: here ' + FONT3[0] + ' KB.', 4000, 'wpf-a3-c2'],
      [[11, 12], '<b>unicode-range</b> splits the font into slices. The browser downloads only the slices for characters on the page: ' + FONT3[1] + ' KB.', 4000, 'wpf-a3-k3'],
      [[13], '<b>font-display: swap</b> shows text in a fallback font at once, then swaps. Tune the fallback so the swap does not move the layout.', 4000, 'wpf-a3-swap'],
      [[0], 'The first screen now costs ' + AFT3 + ' KB instead of ' + BEF3 + ' KB, for the same page.', 3600, 'wpf-a3-tot']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cls-shifts': {
      facts: [['Impact fraction', 'The share of the viewport covered by the moved elements, before and after the move together.'],
        ['Distance fraction', 'The largest distance an element moved, divided by the viewport\'s largest side.'],
        ['Session window', 'Shifts less than 1 s apart, lasting at most 5 s. CLS is the window with the highest total.'],
        ['hadRecentInput', 'True for shifts within 500 ms of a tap, click or key press. These are not counted.']],
      pitfalls: ['Images and iframes without width and height, or without CSS aspect-ratio.',
        'Ads, embeds and cookie bars inserted above existing content with no reserved space.',
        'Animating top, left or height instead of transform, which moves other content.'],
      uses: ['Reserving a fixed-height slot for ad units on a news site.',
        'Using size-adjust and other font metric overrides so the fallback font takes the same space as the web font.'],
      interview: [{ q: 'How is a layout shift score calculated?', a: 'Impact fraction times distance fraction. CLS takes the largest sum of scores inside one session window.' },
        { q: 'Name three common causes of CLS and their fixes.', a: 'Images without size (add width/height), late ads or embeds (reserve space), web font swaps (match fallback metrics or preload the font).' }]
    },
    'js-budget': {
      facts: [['Code splitting', 'Breaking the bundle into chunks that load on demand, usually with dynamic import().'],
        ['Tree shaking', 'The bundler drops ES module exports that are never imported.'],
        ['Performance budget', 'An agreed limit, e.g. initial JS ≤ 200 KB gzip, checked on every change.'],
        ['modulepreload', 'Fetches and prepares an ES module chunk early, before it is needed.']],
      pitfalls: ['Comparing only compressed size. The phone still has to parse and run the uncompressed code.',
        'Splitting so finely that the first interaction needs many small requests in a row.',
        'Importing a whole utility library for one function.'],
      uses: ['Route-based splitting in a single-page app, so each page loads only its own code.',
        'Replacing date and number formatting libraries with the built-in Intl APIs.'],
      interview: [{ q: 'Why is 100 KB of JavaScript more expensive than a 100 KB image?', a: 'An image is decoded off the main thread mostly; JavaScript must be parsed, compiled and executed on the main thread, which blocks interaction.' },
        { q: 'How would you cut a large initial bundle?', a: 'Analyse it with a bundle map, remove or replace heavy libraries, ship a modern build, and move rarely used or below-the-fold features into lazy chunks.' }]
    },
    'images-fonts': {
      facts: [['srcset / sizes', 'srcset lists files and their widths; sizes says how wide the image is shown. The browser picks a file.'],
        ['AVIF / WebP', 'Modern image formats that are usually much smaller than JPEG at similar quality.'],
        ['loading="lazy"', 'Native lazy loading: the image is fetched only when it comes near the viewport.'],
        ['unicode-range', 'An @font-face descriptor: the font file is downloaded only if the page uses characters in that range.']],
      pitfalls: ['Lazy-loading the LCP image.',
        'Serving one huge image to every device and scaling it down with CSS.',
        'Loading many font weights of a large Japanese font when the design uses two.'],
      uses: ['An image CDN that resizes and converts images on the fly per device.',
        'Japanese sites using sliced web fonts, or the system font stack, to keep pages light.'],
      interview: [{ q: 'How do you serve the right image size to each device?', a: 'Provide several widths in srcset with a correct sizes attribute, use a modern format, and set width and height to reserve space.' },
        { q: 'What does font-display: swap do, and what is its risk?', a: 'It shows fallback text immediately and swaps in the web font when it arrives. The swap can cause a layout shift if the fonts have different metrics.' }]
    }
  });
})();
