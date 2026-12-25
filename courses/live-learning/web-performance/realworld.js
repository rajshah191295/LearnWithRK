/* Web Performance track: Real world lessons (level 'pro'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg;
  var vbar = function (id, x, base, w, h, tone) {
    return I(id, x, base - h, '', { w: w, h: h, cls: 'wpf-bar ' + tone + ' hidden', style: 'height:' + h + 'px' });
  };
  var S = [];

  /* ======================= 1. Measuring real users ======================= */
  var LAB1 = { lcp: 1400, score: 96 };
  var MOB1 = [1500, 1900, 2200, 2500, 2700, 2900, 3100, 3300, 3400, 3600, 4200, 5800];
  var P75M1 = K.pct(MOB1, 0.75), DESK1 = 1800;
  var TPL1 = [['top', 2100], ['search', 2600], ['product', 3900]];
  var worst1 = TPL1.reduce(function (w, t) { return t[1] > w[1] ? t : w; });
  if (P75M1 !== 3400 || worst1[0] !== 'product' || K.rate('LCP', LAB1.lcp) !== 'good' || K.rate('LCP', P75M1) !== 'ni' || K.rate('LCP', DESK1) !== 'good' || K.rate('LCP', 3900) !== 'ni') throw new Error('rum-pipeline: data');
  var DX1 = 350, DS1 = 0.068;
  var dx1 = function (ms) { return Math.round(DX1 + ms * DS1); };
  if (dx1(6000) > 770) throw new Error('rum-pipeline: layout');
  var USERS1 = ['Android · 4G on a train', 'iPhone · home Wi-Fi', 'older Android · 4G', 'desktop · office'];
  var s1 = function (v) { return (v / 1000).toFixed(1) + ' s'; };
  var C1 = { code: { rum: 'POST /rum', p75: 'p75 = ' + s1(P75M1), ticks: ['0 s', '2 s', '4 s', '6 s'], tpl: TPL1.map(function (t) { return t[0]; }) } };
  var R1 = function (a, k) {
    K.on(a, 'wpf-p1-lab', true);
    USERS1.forEach(function (u, i) { K.on(a, 'wpf-p1-u' + i, k >= 1); });
    K.on(a, 'wpf-p1-col', k >= 2);
    K.on(a, 'wpf-p1-dist', k >= 3);
    MOB1.forEach(function (v, i) { K.cls(a, 'wpf-p1-d' + i, 'wpf-hot', k === 3 && v === P75M1); });
    K.on(a, 'wpf-p1-dev', k >= 4);
    K.on(a, 'wpf-p1-tpl', k >= 5);
    TPL1.forEach(function (t, i) { K.cls(a, 'wpf-p1-t' + i, 'wpf-hot', k >= 5 && t === worst1); });
    K.on(a, 'wpf-p1-attr', k >= 6);
    K.on(a, 'wpf-p1-crux', k >= 7);
    K.on(a, 'wpf-p1-moral', k >= 8);
    if (!a.instant && k === 2) USERS1.forEach(function (u, i) { a.later(i * 180, function () { a.send('wpf-p1-u' + i, 'wpf-p1-col', 'LCP'); }); });
  };
  S.push({
    level: 'pro', id: 'rum-pipeline', title: 'Measuring Real Users', pillar: 'Monitoring', file: 'rum.js',
    tag: 'A lab test runs on one machine. <b>Real-user monitoring</b> (RUM) collects the metrics from every visit, so you see what customers feel.',
    code: [
      '// Sakura Mart · real-user monitoring (fictional)',
      "import { onLCP, onINP, onCLS } from 'web-vitals';",
      'function send(metric) {',
      '  const body = JSON.stringify({',
      '    name: metric.name, value: metric.value, rating: metric.rating,',
      '    page: pageTemplate(location.pathname),   // top | search | product',
      "    device: matchMedia('(max-width: 600px)').matches ? 'mobile' : 'desktop',",
      '  });',
      "  navigator.sendBeacon('/rum', body);   // still sent when the tab closes",
      '}',
      'onLCP(send); onINP(send); onCLS(send);',
      '// report: p75 per device and per page template',
      "// the 'web-vitals/attribution' build also tells you which element was slow"
    ].join('\n'),
    html: svg('') +
      K.box('wpf-p1-lab', 20, 16, 280, '<div class="hd">Lab test</div><div class="wpf-sub">one fast laptop, office Wi-Fi</div>' +
        K.field('wpf-p1-l1', 'LCP', s1(LAB1.lcp)) + K.field('wpf-p1-l2', 'Lighthouse score', String(LAB1.score)), 'green') +
      USERS1.map(function (u, i) { return I('wpf-p1-u' + i, 20, 160 + i * 38, u, { cls: 'chip ' + (i === 3 ? 'gray' : 'blue') + ' hidden' }); }).join('') +
      I('wpf-p1-col', 228, 206, C1.code.rum, { cls: 'chip big purple hidden' }) +
      K.box('wpf-p1-dist', 330, 16, 450,
        '<div class="hd">Mobile LCP, ' + MOB1.length + ' visits, sorted</div><div class="wpf-p-track">' +
        MOB1.map(function (v, i) { return '<i class="wpf-dot ' + K.rateTone('LCP', v) + '" id="wpf-p1-d' + i + '" style="left:' + (dx1(v) - 342) + 'px;top:' + (i % 2 ? 26 : 12) + 'px"></i>'; }).join('') +
        '<b class="wpf-p-pin" style="left:' + (dx1(P75M1) - 342) + 'px"></b><span class="wpf-p-pinl" style="left:' + (dx1(P75M1) - 342 + 6) + 'px">' + C1.code.p75 + '</span>' +
        C1.code.ticks.map(function (t, i) { return '<span class="wpf-p-tk" style="left:' + (dx1(i * 2000) - 342) + 'px">' + t + '</span>'; }).join('') + '</div>', 'amber') +
      K.box('wpf-p1-dev', 330, 146, 450, '<div class="hd">p75 by device</div><div class="wpf-p-two">' +
        K.field('wpf-p1-dm', 'Mobile', s1(P75M1)) + K.field('wpf-p1-dd', 'Desktop', s1(DESK1)) + '</div>', 'amber') +
      K.box('wpf-p1-tpl', 330, 238, 450, '<div class="hd">Mobile p75 by page template</div><div class="wpf-p-three">' +
        TPL1.map(function (t, i) { return '<div class="field" id="wpf-p1-t' + i + '"><i>' + K.esc(C1.code.tpl[i]) + '</i><b>' + s1(t[1]) + '</b></div>'; }).join('') + '</div>', 'gray') +
      K.note('wpf-p1-attr', 330, 330, 450, 'Product page LCP element: a carousel image added by JavaScript, so it is found late.', 'red') +
      K.note('wpf-p1-crux', 20, 330, 290, 'Public CrUX data uses a <b>28-day</b> window. Your own RUM shows a fix the next day.', 'blue') +
      K.moral('wpf-p1-moral', 'The lab finds causes; real users show what to fix'),
    steps: K.steps(R1, [
      [[0], 'In the lab, Sakura Mart\'s new product page looks great: LCP ' + s1(LAB1.lcp) + ' and a Lighthouse score of ' + LAB1.score + '.', 3600],
      [[0], 'Real customers use mid-range phones, often on a train with a weak signal. One fast laptop cannot show that.', 3600],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'The <b>web-vitals</b> library reports LCP, INP and CLS from every visit. <b>sendBeacon</b> delivers them even when the tab closes.', 4200],
      [[11], 'Twelve mobile visits, sorted by LCP. The 75th percentile is ' + s1(P75M1) + ': needs improvement, despite the lab result.', 4000, 'wpf-p1-dist'],
      [[6, 11], 'Split by device: desktop is ' + s1(DESK1) + ', good. The problem is on <b>mobile</b>.', 3400, 'wpf-p1-dev'],
      [[5, 11], 'Split by page template: the <b>product</b> page is the slowest at ' + s1(worst1[1]) + '. Fix that template first.', 3800, 'wpf-p1-tpl'],
      [[12], 'Attribution names the LCP element: a carousel image inserted by JavaScript. The browser finds it late.', 3800, 'wpf-p1-attr'],
      [[11], 'Public CrUX data, shown in PageSpeed Insights, is a 28-day window. A fix shows up there slowly, but in your own RUM the next day.', 4200, 'wpf-p1-crux'],
      [[0], 'Use the lab to find causes and test fixes. Use <b>field data</b> to decide what matters.', 3400]
    ])
  });

  /* ======================= 2. Performance budgets in CI ======================= */
  var TREND2 = [118, 126, 135, 141, 150, 156, 162, 168];
  var BASE2 = TREND2[TREND2.length - 1], PICK2 = 94, BUD2 = 200;
  var ROWS2 = [
    ['LCP', 2500, 2100, 2100, ' ms'], ['TBT', 200, 310, 160, ' ms'], ['CLS', 0.1, 0.02, 0.02, ''], ['script', BUD2, BASE2 + PICK2, BASE2, ' KB']
  ];
  if (BASE2 + PICK2 !== 262 || BUD2 * 1024 !== 204800 || TREND2[7] - TREND2[0] !== 50) throw new Error('perf-budget-ci: data');
  var TX2 = 40, TW2 = 36, TB2 = 170, TS2 = 0.5;
  var C2 = { code: { pipe: ['PR #412', 'build', 'Lighthouse CI × 3', 'check'], bud: 'budget ' + BUD2 + ' KB', rel: 'release 1 … 8', names: ROWS2.map(function (r) { return r[0]; }) } };
  var fmt2 = function (r, v) { return v + r[4]; };
  var R2 = function (a, k) {
    TREND2.forEach(function (v, i) { K.on(a, 'wpf-p2-r' + i + ' wpf-p2-rl' + i, true); });
    K.on(a, 'wpf-p2-ttl wpf-p2-rel', true);
    K.on(a, 'wpf-p2-bl wpf-p2-bud', k >= 1);
    K.on(a, 'wpf-p2-tab', k >= 1);
    var col = k >= 6 ? 3 : k >= 3 ? 2 : -1;
    ROWS2.forEach(function (r, i) {
      var show = col > 0 && (i !== 1 || k >= 4 || col === 3);
      var v = col > 0 ? r[col] : null;
      a.text('wpf-p2-t' + i + 'v', show ? fmt2(r, v) : '—');
      var bad = show && v > r[1];
      K.cls(a, 'wpf-p2-t' + i, 'wpf-bad', bad);
      K.cls(a, 'wpf-p2-t' + i, 'wpf-good', show && !bad);
    });
    C2.code.pipe.forEach(function (p, i) { K.on(a, 'wpf-p2-p' + i, k >= 2); });
    K.tone(a, 'wpf-p2-p3', k >= 6 ? 'green' : k >= 4 ? 'red' : 'gray');
    a.text('wpf-p2-p3', k >= 6 ? '✓ Check' : k >= 4 ? '✗ Check' : 'Check');
    K.on(a, 'wpf-p2-map', k === 5);
    K.on(a, 'wpf-p2-fix', k >= 6);
    K.on(a, 'wpf-p2-tbt', k === 7);
    K.on(a, 'wpf-p2-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'perf-budget-ci', title: 'Performance Budgets in CI', pillar: 'Process', file: 'lighthouserc.js',
    tag: 'Pages get slower a little at a time. A <b>performance budget</b> checked on every pull request stops the slide.',
    code: [
      '// lighthouserc.js · Komorebi Travel (fictional)',
      'module.exports = {',
      '  ci: {',
      "    collect: { url: ['http://localhost:8080/search'], numberOfRuns: 3 },",
      '    assert: {',
      '      assertions: {',
      "        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],",
      "        'total-blocking-time': ['error', { maxNumericValue: 200 }],",
      "        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],",
      "        'resource-summary:script:size': ['error', { maxNumericValue: 204800 }],",
      '      },',
      '    },',
      '  },',
      '};',
      '// fix in PR #412: load the date picker on first focus',
      "dateField.addEventListener('focus', () => import('./date-picker.js'), { once: true });"
    ].join('\n'),
    html: svg(K.vline('wpf-p2-bl', TX2 - 10, TB2 - Math.round(BUD2 * TS2), TB2 - Math.round(BUD2 * TS2), 'wpf-green').replace('L ' + (TX2 - 10), 'L ' + (TX2 + TREND2.length * (TW2 + 8)))) +
      I('wpf-p2-ttl', 20, 14, 'Script size per release (KB)', { cls: 'label hidden' }) +
      TREND2.map(function (v, i) {
        var h = Math.round(v * TS2);
        return vbar('wpf-p2-r' + i, TX2 + i * (TW2 + 8), TB2, TW2, h, 'blue') + K.tick('wpf-p2-rl' + i, TX2 + i * (TW2 + 8) + TW2 / 2, TB2 - h - 16, String(v));
      }).join('') +
      I('wpf-p2-rel', TX2, TB2 + 8, 'Releases 1 to ' + TREND2.length, { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      I('wpf-p2-bud', TX2 + 220, TB2 - Math.round(BUD2 * TS2) - 30, 'Budget ' + BUD2 + ' KB', { cls: 'chip green hidden' }) +
      C2.code.pipe.map(function (p, i) {
        var xs = [400, 476, 544, 700];
        return I('wpf-p2-p' + i, xs[i], 16, [C2.code.pipe[0], 'Build', C2.code.pipe[2], 'Check'][i], { cls: 'chip ' + (i === 0 ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      K.box('wpf-p2-tab', 400, 60, 380, '<div class="hd">Budget for PR #412</div><div class="wpf-sm">' +
        ROWS2.map(function (r, i) { return '<div class="field" id="wpf-p2-t' + i + '"><i>' + K.esc(C2.code.names[i]) + ' ≤ ' + fmt2(r, r[1]) + '</i><b id="wpf-p2-t' + i + 'v">—</b></div>'; }).join('') + '</div>', 'gray') +
      K.note('wpf-p2-map', 20, 214, 360, 'Bundle map: the date picker is ' + PICK2 + ' KB, mostly locale data for 40 languages.', 'amber') +
      K.note('wpf-p2-fix', 20, 214, 360, 'Fix: load the picker on first focus. Initial script is back to ' + BASE2 + ' KB.', 'green') +
      K.note('wpf-p2-tbt', 400, 260, 380, 'A lab page load has no taps, so CI checks <b>TBT</b>. INP is watched in RUM.', 'blue') +
      K.moral('wpf-p2-moral', 'A budget turns speed into a check, not a debate'),
    steps: K.steps(R2, [
      [[0], 'Komorebi Travel\'s search page grew from ' + TREND2[0] + ' KB to ' + BASE2 + ' KB of script in eight releases. Nobody decided that; it just happened.', 4000],
      [[5, 6, 7, 8, 9], 'The team agrees a <b>budget</b> with the product owner: LCP, TBT, CLS and script size, each with a limit.', 3800, 'wpf-p2-tab'],
      [[3], 'Every pull request runs <b>Lighthouse CI</b>. Lab results vary from run to run, so it runs 3 times and uses the median.', 4000],
      [[9], 'PR #412 adds a date picker. Script size jumps to ' + (BASE2 + PICK2) + ' KB, over the ' + BUD2 + ' KB limit.', 3600, 'wpf-p2-t3'],
      [[7], 'Total Blocking Time is 310 ms, over 200. The check fails, so the PR cannot be merged yet.', 3600, 'wpf-p2-p3'],
      [[9], 'The developer opens the bundle map. The picker brings ' + PICK2 + ' KB, mostly locale data the search page never uses.', 3800, 'wpf-p2-map'],
      [[14, 15], 'Fix: import the picker the first time the date field gets focus. All four checks pass.', 3800, 'wpf-p2-p3'],
      [[7], 'Why TBT and not INP? A lab page load has no real taps. TBT is the lab signal; INP is checked with real users.', 4000, 'wpf-p2-tbt'],
      [[0], 'With a budget in CI, a slowdown is a failing check on the PR, found before customers feel it.', 3600]
    ])
  });

  /* ======================= 3. Incident: the New Year sale ======================= */
  var T3 = ['23:40', '23:50', '00:00', '00:10', '00:20', '00:30', '00:40', '00:50'];
  var TTFB3 = [220, 230, 2400, 2600, 2500, 260, 250, 240];
  var HIT3 = [93, 93, 38, 36, 40, 91, 92, 92];
  var RPS3 = 5000, MISS3 = 100 - HIT3[2], ORIG3 = RPS3 * MISS3 / 100, MEMBERS3 = 400000;
  if (ORIG3 !== 3100 || MISS3 !== 62 || TTFB3.length !== 8 || HIT3.length !== 8) throw new Error('sale-day-incident: data');
  var CX3 = 80, CW3 = 30, CG3 = 52, B1_3 = 132, B2_3 = 280, SY3 = 100 / 2600;
  if (CX3 + 7 * CG3 + CW3 > 500) throw new Error('sale-day-incident: layout');
  var URLS3 = [{ code: '/sale?utm_campaign=hatsuuri&uid=8812' }, { code: '/sale?utm_campaign=hatsuuri&uid=8813' }, { code: '/sale?utm_campaign=hatsuuri&uid=8814' }];
  var C3 = { code: { t: T3, ttfb: TTFB3.map(String), hit: HIT3.map(function (h) { return h + '%'; }),
    calc: RPS3 + ' req/s × ' + MISS3 + '% miss = ' + ORIG3 + ' req/s to origin', key: '/sale', mailN: MEMBERS3.toLocaleString('en-US') } };
  var R3 = function (a, k) {
    var upto = k >= 5 ? 7 : k >= 2 ? 3 : 1;
    K.on(a, 'wpf-p3-h1 wpf-p3-h2', true);
    T3.forEach(function (t, i) {
      K.on(a, 'wpf-p3-a' + i + ' wpf-p3-al' + i + ' wpf-p3-x' + i, i <= upto);
      K.on(a, 'wpf-p3-b' + i + ' wpf-p3-bl' + i, i <= upto && (k >= 3 || i < 2));
      K.cls(a, 'wpf-p3-a' + i, 'wpf-hot', k === 2 && (i === 2 || i === 3));
      K.cls(a, 'wpf-p3-b' + i, 'wpf-hot', k === 3 && (i === 2 || i === 3));
    });
    K.on(a, 'wpf-p3-mail', k >= 1 && k <= 2);
    K.on(a, 'wpf-p3-calc', k === 3 || k === 4);
    K.on(a, 'wpf-p3-key', k >= 4);
    URLS3.forEach(function (u, i) {
      K.on(a, 'wpf-p3-m' + i, k === 4);
      K.on(a, 'wpf-p3-h' + i + 'k', k >= 5);
    });
    K.tone(a, 'wpf-p3-key', k >= 5 ? 'green' : 'red');
    K.on(a, 'wpf-p3-fixv', k >= 5);
    K.on(a, 'wpf-p3-swr', k === 6);
    K.on(a, 'wpf-p3-pm', k >= 7);
    K.on(a, 'wpf-p3-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'sale-day-incident', title: 'Incident: The New Year Sale', pillar: 'Incident', file: 'edge.js',
    tag: 'At midnight the sale opens and the site slows to a crawl. The cause is one URL parameter that made every request <b>miss the CDN cache</b>.',
    code: [
      '// Sakura Mart · CDN edge function after the incident (fictional)',
      "const IGNORE = ['utm_source', 'utm_medium', 'utm_campaign', 'uid'];",
      'export default {',
      '  async fetch(request) {',
      '    const url = new URL(request.url);',
      '    for (const p of IGNORE) url.searchParams.delete(p);  // one key per page',
      '    return cacheLookup(url, request);  // stand-in for the CDN cache API',
      '  },',
      '};',
      '// before: /sale?utm_campaign=hatsuuri&uid=8812 → its own key → MISS',
      '// after:  /sale                                 → shared key → HIT',
      '// sale page HTML (same for everyone; the cart loads separately):',
      '// Cache-Control: public, s-maxage=60, stale-while-revalidate=300',
      '// alert: edge hit ratio < 80% for 5 min → page the on-call engineer'
    ].join('\n'),
    html: svg('') +
      I('wpf-p3-h1', 20, 8, 'TTFB p75 (ms)', { cls: 'label hidden' }) +
      I('wpf-p3-h2', 20, 146, 'CDN hit ratio', { cls: 'label hidden' }) +
      T3.map(function (t, i) {
        var x = CX3 + i * CG3, ha = Math.round(TTFB3[i] * SY3), hb = HIT3[i];
        return vbar('wpf-p3-a' + i, x, B1_3, CW3, ha, TTFB3[i] < 800 ? 'green' : 'red') +
          K.tick('wpf-p3-al' + i, x + CW3 / 2, B1_3 - ha - 15, C3.code.ttfb[i]) +
          vbar('wpf-p3-b' + i, x, B2_3, CW3, hb, hb >= 80 ? 'green' : 'red') +
          K.tick('wpf-p3-bl' + i, x + CW3 / 2, B2_3 - hb - 15, C3.code.hit[i]) +
          K.tick('wpf-p3-x' + i, x + CW3 / 2, B2_3 + 8, C3.code.t[i]);
      }).join('') +
      I('wpf-p3-mail', 290, 40, C3.code.mailN + ' emails to members', { cls: 'chip purple hidden' }) +
      I('wpf-p3-calc', 20, 316, C3.code.calc, { cls: 'chip big red hidden' }) +
      K.box('wpf-p3-key', 490, 12, 290, '<div class="hd">CDN cache key</div>' +
        URLS3.map(function (u, i) {
          return '<div class="wpf-p-url"><span class="wpf-code">' + K.esc(u.code) + '</span><span class="chip red hidden" id="wpf-p3-m' + i + '">MISS</span><span class="chip green hidden" id="wpf-p3-h' + i + 'k">HIT</span></div>';
        }).join('') +
        '<div class="wpf-p-key hidden" id="wpf-p3-fixv">→ ' + K.code(C3.code.key) + '</div>', 'red') +
      K.note('wpf-p3-swr', 490, 210, 290, '<b>stale-while-revalidate</b>: users get the old copy while one request refreshes it.', 'blue') +
      K.box('wpf-p3-pm', 20, 314, 760, '<div class="hd">Postmortem (blameless)</div><div class="wpf-p-pm">' +
        '<span>1. Load-test with real campaign URLs</span><span>2. Alert when hit ratio &lt; 80%</span><span>3. Campaign link checklist</span></div>', 'purple') +
      K.moral('wpf-p3-moral', 'Watch the hit ratio: one URL parameter can bypass the CDN'),
    steps: K.steps(R3, [
      [[0], '23:40 on 31 December. Sakura Mart\'s New Year sale (hatsuuri) opens at midnight. TTFB is ' + TTFB3[0] + ' ms and the CDN answers ' + HIT3[0] + '% of requests.', 4200],
      [[9], 'At 00:00 the sale email goes out to ' + C3.code.mailN + ' members. Every link carries campaign tags and a personal <b>uid</b>.', 3800, 'wpf-p3-mail'],
      [[9], 'TTFB p75 jumps to ' + TTFB3[2] + ' ms, then ' + TTFB3[3] + ' ms. Pages time out, and complaints start on social media.', 3800, 'wpf-p3-a3'],
      [[9], 'The CDN hit ratio fell from ' + HIT3[0] + '% to ' + HIT3[2] + '%. So ' + MISS3 + '% of a ' + RPS3 + ' req/s peak goes to the origin: ' + ORIG3 + ' req/s.', 4200, 'wpf-p3-calc'],
      [[9], 'The cache key is the <b>full URL</b>. Each uid makes a new key, so almost every visitor is a cache miss.', 3800, 'wpf-p3-key'],
      [[1, 2, 3, 4, 5, 6, 10], 'At 00:25 the team strips tracking parameters from the cache key at the edge. Hit ratio is back to ' + HIT3[5] + '%, TTFB ' + TTFB3[5] + ' ms.', 4200, 'wpf-p3-fixv'],
      [[11, 12], 'They add <b>stale-while-revalidate</b>, so an expired page never sends a rush of users to the origin at once.', 3800, 'wpf-p3-swr'],
      [[13], 'The <b>blameless postmortem</b> lists the timeline, the cause and three actions, each with an owner.', 3800, 'wpf-p3-pm'],
      [[13], 'Watch the cache <b>hit ratio</b> on big days. One URL parameter can send all traffic past the CDN.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rum-pipeline': {
      facts: [['RUM', 'Real-user monitoring: metrics collected from real visits in real browsers.'],
        ['CrUX', 'Chrome UX Report: public field data from opted-in Chrome users, as a rolling 28-day window.'],
        ['Lab data', 'A test in a controlled setting (Lighthouse, WebPageTest). Repeatable, good for debugging.'],
        ['sendBeacon', 'Queues a small POST that the browser sends even while the page is being closed.']],
      pitfalls: ['Treating a Lighthouse score as the goal instead of field Core Web Vitals.',
        'Mixing mobile and desktop into one number, which hides the slow group.',
        'Sending metrics on the load event, which misses INP and late CLS that happen later in the visit.'],
      uses: ['A dashboard with p75 LCP, INP and CLS per page template and device, reviewed weekly.',
        'Comparing field data before and after a release to confirm a fix worked.'],
      interview: [{ q: 'Why can lab and field results differ so much?', a: 'The lab uses one device, network and cache state. Real users have slower phones, worse networks, different content and interactions, so field results spread much wider.' },
        { q: 'How would you set up RUM for Core Web Vitals?', a: 'Use the web-vitals library, send each metric with page template and device using sendBeacon, store it, and report p75 per segment.' }]
    },
    'perf-budget-ci': {
      facts: [['Performance budget', 'Agreed limits on metrics or sizes that a change must not exceed.'],
        ['Lighthouse CI', 'Runs Lighthouse in a CI pipeline and fails the build when assertions are not met.'],
        ['Median of runs', 'Lab results vary between runs, so several runs and their median give a stabler number.'],
        ['TBT', 'Total Blocking Time: a lab metric for main-thread blocking during load; a stand-in for INP.']],
      pitfalls: ['Setting budgets so tight that the check fails all the time and people learn to ignore it.',
        'Testing only the home page while the slow pages are elsewhere.',
        'Turning the check off "just for this release" and never turning it back on.'],
      uses: ['Failing a pull request that pushes the JavaScript bundle over its size limit.',
        'Showing the budget trend at sprint reviews so the product owner sees the cost of new features.'],
      interview: [{ q: 'How do you stop a site from getting slower over time?', a: 'Agree budgets, check them automatically on every PR, watch field data after release, and make exceptions explicit decisions.' },
        { q: 'Why not use INP as a CI budget?', a: 'INP needs real interactions; a scripted page load has none. TBT measures main-thread blocking in the lab and correlates with INP problems.' }]
    },
    'sale-day-incident': {
      facts: [['Cache key', 'What the CDN uses to decide if two requests are the same. By default it often includes the full query string.'],
        ['Hit ratio', 'The share of requests answered from cache. A sudden drop is an early warning.'],
        ['stale-while-revalidate', 'A cache may serve a stale copy for this many seconds while it fetches a fresh one in the background.'],
        ['Blameless postmortem', 'An incident review that looks for causes in systems and processes, not people to blame.']],
      pitfalls: ['Adding personal or tracking parameters to links without checking the cache key.',
        'Caching HTML that contains personal data (name, cart) in a shared cache.',
        'Load-testing with one clean URL instead of the real mix of links that users will click.'],
      uses: ['Normalising query strings at the edge for big campaigns and TV mentions.',
        'Alerting on cache hit ratio and origin requests per second, not only on errors.'],
      interview: [{ q: 'The site slowed down right after a marketing email. What do you check?', a: 'Origin load, CDN hit ratio and the cache key. Campaign parameters often make each URL unique, so requests miss the cache and hit the origin.' },
        { q: 'What goes into a good postmortem?', a: 'A timeline, impact, root cause, what went well, and concrete actions with owners and dates, written without blame.' }]
    }
  });
})();
