/* Capital Markets & Trading track: Advanced lessons (level 'adv'): market risk and VaR, market abuse and surveillance, algorithms, controls and AI.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; this level's ids and classes start with cmta- (advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Market risk: VaR, expected shortfall and limits ======================= */
  /* Kitsune Securities' Japan equity desk (fictional): the last 40 daily market moves, in tenths of a percent */
  var VR_R = [4, -12, 8, -3, 15, -26, 2, 9, -7, 11, -36, 5, -18, 3, 19, -4, 6, -11, 22, -9,
    1, -31, 13, -2, 7, -15, 4, 10, -22, 8, -6, 16, -13, 3, -8, 12, -1, 9, -19, 5];
  var VR_POS0 = 2e9, VR_POS1 = 2.5e9, VR_LIM = 6e7, VR_STRESS = 80, VR_BT_DAYS = 250, VR_BT_EXC = 14;
  var vrPnl = function (pos, r) { return pos * r / 1000; };
  var VR_ORD = range(VR_R.length).sort(function (p, q) { return VR_R[p] - VR_R[q] || p - q; });
  var VR_SLOT = range(VR_R.length).map(function (k) { return VR_ORD.indexOf(k); });
  var vrVar = function (pos) { return -vrPnl(pos, VR_R[VR_ORD[2]]); };
  var vrEs = function (pos) { return -(vrPnl(pos, VR_R[VR_ORD[0]]) + vrPnl(pos, VR_R[VR_ORD[1]])) / 2; };
  var VR_VAR0 = vrVar(VR_POS0), VR_ES0 = vrEs(VR_POS0), VR_VAR1 = vrVar(VR_POS1);
  var VR_USE0 = Math.round(100 * VR_VAR0 / VR_LIM), VR_USE1 = Math.round(100 * VR_VAR1 / VR_LIM);
  var VR_ST = VR_POS0 * VR_STRESS / 1000, VR_BT_EXP = VR_BT_DAYS * 5 / 100, VR_TAIL = VR_R.length * 5 / 100;
  if (VR_R.length !== 40 || VR_TAIL !== 2 || VR_VAR0 !== 52e6 || VR_ES0 !== 67e6 || VR_VAR1 !== 65e6 || VR_USE0 !== 87 || VR_USE1 !== 108 ||
    VR_ST !== 16e7 || VR_BT_EXP !== 12.5) throw new Error('market-risk-var: data');
  var VR_Y0 = 200, VR_K = 1.4 / 1e6;
  var VR_C = ids('cmta-vr-c', 40), VR_KP = ids('cmta-vr-k', 3);
  var VR_ALL = VR_C.concat(VR_KP, ['cmta-vr-ax', 'cmta-vr-cap', 'cmta-vr-var', 'cmta-vr-lim', 'cmta-vr-t0', 'cmta-vr-t1', 'cmta-vr-t2', 'cmta-vr-alert', 'cmta-vr-side', 'cmta-vr-moral']);
  var vr = notes('market-risk-var', [
    ['h1', '# Market risk (Kitsune Securities, fictional)'],
    ['pos', f('Position: {0} of Japanese shares', yen(VR_POS0))],
    ['q', 'Question: how much could we lose tomorrow?'],
    ['b1', ''],
    ['h2', '# Historical simulation VaR'],
    ['m1', f('Replay the last {0} daily moves on today\'s position', VR_R.length)],
    ['m2', 'Sort the results from worst to best'],
    ['m3', f('5% of {0} days = {1} days may be worse than the VaR', VR_R.length, VR_TAIL)],
    ['var', f('95% 1-day VaR = {0} (the 3rd-worst day)', yen(VR_VAR0))],
    ['es', f('Expected shortfall = average of the 2 worst days = {0}', yen(VR_ES0))],
    ['b2', ''],
    ['h3', '# Limits'],
    ['lim', f('VaR limit {0} · used {1}%', yen(VR_LIM), VR_USE0)],
    ['grow', f('Position {0} → VaR {1} = {2}% of limit → breach', yen(VR_POS1), yen(VR_VAR1), VR_USE1)],
    ['b3', ''],
    ['h4', '# Beyond VaR'],
    ['st', f('Stress test: a −{0}% day would cost {1}', VR_STRESS / 10, yen(VR_ST))],
    ['bt', f('Backtest: {0} days worse than VaR in {1} (expected {2})', VR_BT_EXC, VR_BT_DAYS, VR_BT_EXP)]
  ]);
  var vrLine = function (v) { return VR_Y0 + 2 + Math.round(v * VR_K) - 1; };
  /* place all 40 columns for a position; sorted = worst on the left; hi = colour the tail */
  var vrLay = function (a, pos, sorted, hi) {
    VR_C.forEach(function (id, k) {
      var slot = sorted ? VR_SLOT[k] : k, p = vrPnl(pos, VR_R[k]);
      var h = Math.max(2, Math.round(Math.abs(p) * VR_K));
      a.move(id, 16 + slot * 12, p >= 0 ? VR_Y0 - h : VR_Y0 + 2);
      a.css(id, 'height', h + 'px');
      tone(a, id, hi && slot < 2 ? 'red' : hi && slot === 2 ? 'amber' : p >= 0 ? 'blue' : 'gray');
    });
  };
  var vrTiles = function (a, pos, v, use, t) {
    a.text('cmta-vr-k0', '<small>Position</small><b>' + yen(pos) + '</b><i>Japanese shares</i>');
    a.text('cmta-vr-k1', '<small>VaR 95% · 1 day</small><b>' + (v ? yen(v) : '?') + '</b><i>historical simulation</i>');
    a.text('cmta-vr-k2', '<small>VaR limit</small><b>' + yen(VR_LIM) + '</b><i>' + (use ? f('{0}% used', use) : 'set by risk') + '</i>');
    tone(a, 'cmta-vr-k2', t || 'gray');
  };
  var vrSide = function (a, html) { a.text('cmta-vr-side', html); };
  S.push({
    level: 'adv', id: 'market-risk-var', title: 'Market Risk: VaR, Stress Tests and Limits', pillar: 'Risk', file: 'market-risk.md',
    tag: '<b>Value at risk</b> replays past market moves on today\'s position to estimate a bad day, and <b>limits</b> turn that number into a rule.',
    code: vr.code,
    html: VR_C.map(function (id, k) {
      var p = vrPnl(VR_POS0, VR_R[k]), h = Math.max(2, Math.round(Math.abs(p) * VR_K));
      return I(id, 16 + k * 12, p >= 0 ? VR_Y0 - h : VR_Y0 + 2, '', { w: 10, h: h, cls: 'cmtk-col' + (p < 0 ? ' cmtk-neg' : '') + ' ' + (p >= 0 ? 'blue' : 'gray') + ' hidden' });
    }).join('') +
      I('cmta-vr-ax', 16, VR_Y0, '', { w: 480, h: 2, cls: 'cmtk-axis hidden' }) +
      I('cmta-vr-k0', 16, 22, '', { w: 150, cls: 'cmtk-kpi blue hidden' }) +
      I('cmta-vr-k1', 181, 22, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I('cmta-vr-k2', 346, 22, '', { w: 150, cls: 'cmtk-kpi gray hidden' }) +
      cap('cmta-vr-cap', 16, 102, 480, 'Daily P&L if today\'s position had been held on each past day') +
      I('cmta-vr-var', 16, vrLine(VR_VAR0), '', { w: 480, h: 0, cls: 'cmta-line amber hidden' }) +
      I('cmta-vr-lim', 16, vrLine(VR_LIM), '', { w: 480, h: 0, cls: 'cmta-line red hidden' }) +
      tag('cmta-vr-t0', 16, 340, 154, f('VaR <b>{0}</b>', yen(VR_VAR0)), 'amber') +
      tag('cmta-vr-t1', 179, 340, 154, f('ES <b>{0}</b>', yen(VR_ES0)), 'red') +
      tag('cmta-vr-t2', 342, 340, 154, f('Limit <b>{0}</b>', yen(VR_LIM)), 'purple') +
      I('cmta-vr-alert', 16, 140, f('Limit breach: VaR {0} > limit {1}', yen(VR_VAR1), yen(VR_LIM)), { w: 250, h: 44, cls: 'cmtk-alert hidden' }) +
      SIDE('cmta-vr-side') +
      moral('cmta-vr-moral', 'VaR is a rough ruler for normal bad days; stress tests cover the days it misses'),
    steps: [
      { line: vr.at('h1', 'pos', 'q'), say: f('Kitsune Securities\' equity desk holds <b>{0}</b> of Japanese shares. The risk team must answer one question every evening: how much could we lose tomorrow?', yen(VR_POS0)), run: function (a) {
        vrSide(a, hd('Market risk') + li('The risk of losing money because <b>prices move</b>: shares, rates, FX, commodities.') + li('Measured daily by the <b>middle office</b>, not by the traders.'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, false, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-side');
      }, wait: 3800 },
      { line: vr.at('h2', 'm1'), say: f('<b>Historical simulation</b>: take the last {0} daily market moves and ask what each would do to today\'s position. Blue days gain, grey days lose.', VR_R.length), run: function (a) {
        vrSide(a, hd('Replay the past') + li(f('Day with −3.6%: {0} × −3.6% = <b>{1}</b>.', yen(VR_POS0), yen(vrPnl(VR_POS0, -36)))) + li('Real systems use 250 days or more and thousands of risk factors; 40 keeps the picture readable.'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, false, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 4000 },
      { line: vr.at('m2'), say: 'Now sort the 40 results from the <b>worst</b> loss on the left to the best gain on the right.', run: function (a) {
        vrSide(a, hd('Sorted P&L') + li('The left end is the <b>tail</b>: the rare, painful days.') + li('VaR is read from that tail.'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, true, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3600 },
      { line: vr.at('m3'), say: f('For <b>95%</b> confidence we accept that 5% of days may be worse. 5% of {0} days is <b>{1} days</b>, shown in red.', VR_R.length, VR_TAIL), run: function (a) {
        vrSide(a, hd('Confidence level') + li('95%: worse than VaR on about <b>1 day in 20</b>.') + li('99%: about 1 day in 100. Banks use both, for different jobs.'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, true, true); tone(a, VR_C[VR_ORD[2]], 'gray');
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3800 },
      { line: vr.at('var'), say: f('The next day in line, the 3rd worst, sets the line: <b>95% 1-day VaR = {0}</b>. Only 2 of 40 days lost more.', yen(VR_VAR0)), run: function (a) {
        vrSide(a, hd('Value at risk') + li(f('"On 95% of days we should lose <b>less than {0}</b>."', yen(VR_VAR0))) + li('It is not the worst case. It says nothing about how far the bad days go.', 'cmtk-bad'));
        vrTiles(a, VR_POS0, VR_VAR0, 0); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-t0 cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-k1');
      }, wait: 4000 },
      { line: vr.at('es'), say: f('<b>Expected shortfall</b> looks past the line: the average of the 2 worst days is <b>{0}</b>. It shows how deep the tail goes.', yen(VR_ES0)), run: function (a) {
        vrSide(a, hd('Expected shortfall (ES)') + li(f('({0} + {1}) ÷ 2 = <b>{2}</b>', yen(-vrPnl(VR_POS0, VR_R[VR_ORD[0]])), yen(-vrPnl(VR_POS0, VR_R[VR_ORD[1]])), yen(VR_ES0))) + li('Bank capital rules for trading books moved from VaR towards ES for this reason.'));
        vrTiles(a, VR_POS0, VR_VAR0, 0); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-t0 cmta-vr-t1 cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-t1');
      }, wait: 4000 },
      { line: vr.at('h3', 'lim'), say: f('The board sets a <b>VaR limit</b> of {0} for the desk. Today it uses <b>{1}%</b>: inside the limit.', yen(VR_LIM), VR_USE0), run: function (a) {
        vrSide(a, hd('Limits') + li('Risk appetite from the board, split into limits per desk.') + li('Traders see their limit use <b>before</b> they trade.'));
        vrTiles(a, VR_POS0, VR_VAR0, VR_USE0, 'green'); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t1 cmta-vr-t2 cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3800 },
      { line: vr.at('grow'), say: f('The desk grows its position to {0}. Every bar stretches, VaR becomes <b>{1}</b> and passes the limit: a <b>breach</b>.', yen(VR_POS1), yen(VR_VAR1)), run: function (a) {
        vrSide(a, hd('A breach') + li('Cut the position, or get a <b>temporary limit increase</b> approved by risk, on the same day.') + li('Every breach is logged and reported to senior managers.'));
        vrTiles(a, VR_POS1, VR_VAR1, VR_USE1, 'red'); vrLay(a, VR_POS1, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR1));
        a.text('cmta-vr-t0', f('VaR <b>{0}</b>', yen(VR_VAR1)));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t2 cmta-vr-alert cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-alert');
      }, wait: 4200 },
      { line: vr.at('h4', 'st', 'bt'), say: f('VaR only knows the past it saw. A <b>stress test</b> asks about a −{0}% crash day ({1}), and a <b>backtest</b> checks the model against real days.', VR_STRESS / 10, yen(VR_ST)), run: function (a) {
        vrSide(a, hd('Beyond VaR') + li(f('Stress: {0} × −{1}% = <b>{2}</b>.', yen(VR_POS0), VR_STRESS / 10, yen(VR_ST)), 'cmtk-bad') +
          li(f('Backtest: {0} days worse than VaR in {1}; about {2} expected, so the model looks fair.', VR_BT_EXC, VR_BT_DAYS, VR_BT_EXP)) + li(jp('市場リスク', 'shijou risuku', 'market risk')));
        vrTiles(a, VR_POS0, VR_VAR0, VR_USE0, 'green'); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        a.text('cmta-vr-t0', f('VaR <b>{0}</b>', yen(VR_VAR0)));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t1 cmta-vr-t2 cmta-vr-side cmta-vr-moral ' + VR_C.join(' '));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Market abuse and surveillance ======================= */
  /* Sora Air shares (fictional). Price ladder from 1,506 down to 1,500; each state is [bid qty, ask qty] per row */
  var MS_PX = [1506, 1505, 1504, 1503, 1502, 1501, 1500];
  var MS_SPOOF = [40000, 50000], MS_Y = 6000, MS_SELL = 5000, MS_SECS = 1.3;
  var MS_B0 = [[0, 3000], [0, 2500], [0, 1800], [0, 0], [2000, 0], [2600, 0], [3100, 0]];
  var msState = function (n) {           /* 0 normal, 1 spoof bids in, 2 others bid 1,503, 3 X sold, 4 X cancelled */
    var b = MS_B0.map(function (r) { return r.slice(); });
    if (n >= 1 && n < 4) { b[5][0] += MS_SPOOF[0]; b[6][0] += MS_SPOOF[1]; }
    if (n >= 2) b[3][0] = MS_Y;
    if (n >= 3) b[3][0] = MS_Y - MS_SELL;
    return b;
  };
  var MS_PLACED = MS_SPOOF[0] + MS_SPOOF[1], MS_CANC = Math.round(100 * MS_PLACED / (MS_PLACED + MS_SELL)), MS_GAIN = MS_SELL * (MS_PX[3] - MS_PX[4]);
  var MS_F = [1500, 120, 9, 2], MS_FP = Math.round(100 * MS_F[1] / MS_F[0]);
  if (MS_PLACED !== 90000 || MS_CANC !== 95 || MS_GAIN !== 5000 || msState(1)[5][0] !== 42600 || msState(3)[3][0] !== 1000 || MS_FP !== 8) throw new Error('market-abuse-surveillance: data');
  var MS_ROW = ids('cmta-ms-r', 7), MS_MSG = ids('cmta-ms-m', 5), MS_FUN = ids('cmta-ms-f', 4);
  var MS_ALL = MS_ROW.concat(MS_MSG, MS_FUN, ['cmta-ms-bb', 'cmta-ms-hd', 'cmta-ms-cap', 'cmta-ms-alert', 'cmta-ms-fcap', 'cmta-ms-side', 'cmta-ms-moral']);
  var MS_BOOK = MS_ROW.concat(['cmta-ms-hd', 'cmta-ms-cap', 'cmta-ms-bb']).join(' ');
  var MS_MT = [f('09:30:00.10 · <b>X</b> buys {0} at {1}', num(MS_SPOOF[0]), num(MS_PX[5])), f('09:30:00.12 · <b>X</b> buys {0} at {1}', num(MS_SPOOF[1]), num(MS_PX[6])),
    f('09:30:00.80 · <b>Y</b> buys {0} at {1}', num(MS_Y), num(MS_PX[3])), f('09:30:00.95 · <b>X</b> sells {0} at {1}', num(MS_SELL), num(MS_PX[3])),
    f('09:30:01.40 · <b>X</b> cancels {0}', num(MS_PLACED))];
  var MS_MTONE = ['red', 'red', 'blue', 'amber', 'red'];
  var ms = notes('market-abuse-surveillance', [
    ['h1', '# Market abuse'],
    ['ins', 'Insider dealing: trading on secret, price-moving news'],
    ['man', 'Manipulation: false signals, such as spoofing or wash trades'],
    ['b1', ''],
    ['h2', '# A spoofing pattern (Sora Air, fictional)'],
    ['s1', f('X places {0} shares of bids it never means to fill', num(MS_PLACED))],
    ['s2', 'Others see demand and bid higher'],
    ['s3', f('X sells {0} at {1}, then cancels all the bids', num(MS_SELL), num(MS_PX[3]))],
    ['s4', f('Cancelled {0}% of the size it placed, within {1} s', MS_CANC, MS_SECS)],
    ['b2', ''],
    ['h3', '# Surveillance funnel (one month, fictional)'],
    ['f1', f('{0} alerts → {1} cases → {2} escalated → {3} reported', num(MS_F[0]), MS_F[1], MS_F[2], MS_F[3])],
    ['b3', ''],
    ['h4', '# Who watches in Japan'],
    ['jp', 'FSA and SESC · law: Financial Instruments and Exchange Act'],
    ['jpx', 'Japan Exchange Regulation watches trading on JPX markets']
  ]);
  var msRow = function (k, st) {
    var r = st[k];
    return '<span class="cmtk-bq">' + (r[0] ? num(r[0]) : '') + '</span><span class="cmtk-px">' + num(MS_PX[k]) + '</span><span class="cmtk-aq">' + (r[1] ? num(r[1]) : '') + '</span>';
  };
  /* paint the book for state n; hl = rows to highlight in a tone */
  var msBook = function (a, n, hl, t) {
    var st = msState(n);
    MS_ROW.forEach(function (id, k) { a.text(id, msRow(k, st)); });
    var on = (hl || []).map(function (k) { return MS_ROW[k]; });
    mark(a, MS_ROW, on.join(' '), 'cmtk-hl');
    MS_ROW.forEach(function (id) { tone(a, id, on.indexOf(id) >= 0 ? t : ''); });
    var bid = 0, ask = 0;
    st.forEach(function (r, k) { if (r[0] && !bid) bid = MS_PX[k]; if (r[1]) ask = MS_PX[k]; });
    var bids = sum(st.map(function (r) { return r[0]; }));
    a.text('cmta-ms-bb', f('Best bid <b>{0}</b> · best ask <b>{1}</b> · shares bid {2}', num(bid), num(ask), num(bids)));
  };
  var msMsgs = function (n) { return MS_MSG.slice(0, n).join(' '); };
  var msSide = function (a, html) { a.text('cmta-ms-side', html); };
  S.push({
    level: 'adv', id: 'market-abuse-surveillance', title: 'Market Abuse and Trade Surveillance', pillar: 'Regulation', file: 'market-abuse.md',
    tag: 'Spoofing, wash trades and insider dealing leave <b>patterns in the data</b>; surveillance teams turn those patterns into alerts and cases.',
    code: ms.code,
    html: I('cmta-ms-hd', 16, 40, '<span>Bid qty</span><span>Price</span><span>Ask qty</span>', { w: 280, cls: 'cmtk-head hidden' }) +
      MS_ROW.map(function (id, k) { return I(id, 16, 62 + k * 30, msRow(k, MS_B0), { w: 280, h: 26, cls: 'cmtk-row hidden' }); }).join('') +
      cap('cmta-ms-cap', 16, 14, 280, 'Sora Air order book') +
      MS_MSG.map(function (id, k) { return I(id, 312, 40 + k * 46, MS_MT[k], { w: 186, cls: 'cmtk-msg ' + MS_MTONE[k] + ' hidden' }); }).join('') +
      tag('cmta-ms-bb', 16, 284, 482, '', 'blue') +
      I('cmta-ms-alert', 16, 326, f('Spoofing alert · {0}% of size cancelled in {1} s · opposite-side fill', MS_CANC, MS_SECS), { w: 482, h: 46, cls: 'cmtk-alert hidden' }) +
      cap('cmta-ms-fcap', 16, 24, 482, 'One month of surveillance at Kitsune Securities (fictional)') +
      MS_FUN.map(function (id, k) {
        var w = [460, 360, 260, 170][k];
        return tag(id, 16 + (482 - w) / 2, 60 + k * 62, w, [f('<b>{0}</b> alerts from the rules', num(MS_F[0])), f('<b>{0}</b> cases reviewed', MS_F[1]),
          f('<b>{0}</b> escalated', MS_F[2]), f('<b>{0}</b> reported', MS_F[3])][k], ['gray', 'blue', 'amber', 'red'][k]);
      }).join('') +
      SIDE('cmta-ms-side') +
      moral('cmta-ms-moral', 'Abuse hides in normal-looking orders; surveillance finds the pattern, people decide'),
    steps: [
      { line: ms.at('h1', 'ins', 'man'), say: 'Two families of <b>market abuse</b>: trading on inside information, and manipulating prices with false signals.', run: function (a) {
        msSide(a, hd('Market abuse') + li('<b>Insider dealing</b>: buying before secret good news is public.') + li('<b>Manipulation</b>: spoofing, wash trades (trading with yourself), spreading false rumours.'));
        msBook(a, 0); paint(a, MS_ALL, MS_BOOK + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('h2'), say: f('A normal book for Sora Air: best bid <b>{0}</b>, best ask <b>{1}</b>. Watch trader X.', num(MS_PX[4]), num(MS_PX[2])), run: function (a) {
        msSide(a, hd('The book') + li('Bids (buyers) in blue, asks (sellers) in red.') + li(f('Nobody is bidding at {0} yet.', num(MS_PX[3]))));
        msBook(a, 0, [2, 4], 'green'); paint(a, MS_ALL, MS_BOOK + ' cmta-ms-side');
      }, wait: 3400 },
      { line: ms.at('s1'), say: f('X places huge bids, <b>{0}</b> shares in total, just below the best bid. They look like strong demand, but X never wants them filled.', num(MS_PLACED)), run: function (a) {
        msSide(a, hd('Spoofing') + li('Orders placed with the intent to <b>cancel</b> before they trade.') + li('Placed away from the best price, so they are unlikely to fill.'));
        msBook(a, 1, [5, 6], 'red'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(2) + ' cmta-ms-side');
      }, wait: 4000 },
      { line: ms.at('s2'), say: f('Other traders see a wall of buyers. Y decides the price will rise and bids <b>{0}</b> for {1} shares.', num(MS_PX[3]), num(MS_Y)), run: function (a) {
        msSide(a, hd('The false signal works') + li('Algorithms and people react to visible size in the book.') + li(f('Best bid moves up from {0} to <b>{1}</b>.', num(MS_PX[4]), num(MS_PX[3]))));
        msBook(a, 2, [3], 'blue'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(3) + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('s3'), say: f('X now <b>sells</b> {0} shares to Y at {1}, ¥1 better than before. On this trade that is {2}; repeated all day, it adds up.', num(MS_SELL), num(MS_PX[3]), yen(MS_GAIN)), run: function (a) {
        msSide(a, hd('The real aim') + li('X wanted to <b>sell</b> at a better price all along.') + li(f('{0} × ¥1 = <b>{1}</b> per round.', num(MS_SELL), yen(MS_GAIN))));
        msBook(a, 3, [3], 'amber'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(4) + ' cmta-ms-side');
      }, wait: 4000 },
      { line: ms.at('s3'), say: f('Then X <b>cancels</b> all {0} shares of bids. The wall is gone and Y holds shares bought at a price pushed up by a lie.', num(MS_PLACED)), run: function (a) {
        msSide(a, hd('After the cancel') + li('The book returns to normal; the price drifts back.') + li('Y and others paid for the false signal.', 'cmtk-bad'));
        msBook(a, 4, [5, 6], 'gray'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(5) + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('s4'), say: f('A surveillance rule spots the pattern: <b>{0}%</b> of the size placed was cancelled within {1} s, right after a fill on the other side.', MS_CANC, MS_SECS), run: function (a) {
        msSide(a, hd('Surveillance alert') + li(f('Cancelled {0} of {1} shares placed.', num(MS_PLACED), num(MS_PLACED + MS_SELL))) + li('Rules need the full order history: every new order, change and cancel, with timestamps.'));
        msBook(a, 4, [5, 6], 'gray'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(5) + ' cmta-ms-alert cmta-ms-side');
        a.flash('cmta-ms-alert');
      }, wait: 4000 },
      { line: ms.at('h3', 'f1'), say: f('Most alerts are innocent. Of {0} alerts in a month, analysts open {1} cases ({2}%), escalate {3} and report <b>{4}</b> to the regulator.', num(MS_F[0]), MS_F[1], MS_FP, MS_F[2], MS_F[3]), run: function (a) {
        msSide(a, hd('The funnel') + li('Too many false alerts bury the real ones; too few miss abuse.') + li('Teams tune thresholds and use <b>AI scoring</b> to rank alerts, but people make the final call.'));
        paint(a, MS_ALL, MS_FUN.join(' ') + ' cmta-ms-fcap cmta-ms-side');
      }, wait: 4200 },
      { line: ms.at('h4', 'jp', 'jpx'), say: 'In Japan the <b>FSA</b> and its <b>SESC</b> investigate abuse under the Financial Instruments and Exchange Act, and Japan Exchange Regulation watches trading on JPX markets.', run: function (a) {
        msSide(a, hd('In Japanese') + li(jp('金融庁', 'kin\'yuuchou', 'FSA')) + li(jp('証券取引等監視委員会', 'SESC', 'surveillance commission')) + li(jp('金融商品取引法', 'kinshouhou', 'FIEA')) + li(jp('インサイダー取引', 'insaidaa torihiki', 'insider dealing')));
        paint(a, MS_ALL, MS_FUN.join(' ') + ' cmta-ms-fcap cmta-ms-side cmta-ms-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Algorithmic trading, controls and AI ======================= */
  /* a fund's parent order sliced by a VWAP algorithm into six time slots (fictional volume profile) */
  var AL_PAR = 300000, AL_PROF = [25, 15, 10, 10, 15, 25], AL_TIME = ['9:00', '10:00', '11:00', '12:30', '13:30', '14:30'];
  var AL_SL = AL_PROF.map(function (p) { return AL_PAR * p / 100; });
  var AL_LAST = 2000, AL_CHQ = 6000, AL_CHPX = 2004, AL_MAXQ = 50000, AL_COLLAR = 3, AL_BADQ = 600000, AL_BADPX = 2150, AL_RATE = 900, AL_MAXRATE = 100;
  var AL_LO = AL_LAST * (100 - AL_COLLAR) / 100, AL_HI = AL_LAST * (100 + AL_COLLAR) / 100, AL_OFF = 100 * (AL_BADPX - AL_LAST) / AL_LAST;
  if (sum(AL_SL) !== AL_PAR || AL_SL[0] !== 75000 || AL_LO !== 1940 || AL_HI !== 2060 || AL_OFF !== 7.5 || AL_BADQ / AL_MAXQ !== 12) throw new Error('algo-controls-ai: data');
  var AL_COL = ids('cmta-al-c', 6), AL_VAL = ids('cmta-al-v', 6), AL_TL = ids('cmta-al-l', 6), AL_G = ids('cmta-al-g', 6), AL_W = ids('cmta-al-w', 5), AL_AI = ids('cmta-al-a', 4);
  var AL_GT = [['Algo', 'VWAP slicer', 'blue'], ['Size', f('≤ {0}', num(AL_MAXQ)), 'gray'], ['Price', f('±{0}% of last', AL_COLLAR), 'gray'],
    ['Limit', 'client credit', 'gray'], ['Rate', f('≤ {0} msg/s', AL_MAXRATE), 'gray'], ['Exchange', 'TSE', 'green']];
  var AL_AIT = [['Surveillance triage', 'ranks alerts by risk · analyst decides', 'purple'], ['News and text signals', 'reads news and filings · trader decides', 'blue'],
    ['Settlement-fail prediction', 'flags trades likely to fail · ops fixes early', 'amber'], ['Client service', 'drafts answers and trade summaries · staff checks', 'green']];
  var AL_ALL = AL_COL.concat(AL_VAL, AL_TL, AL_G, AL_AI, ['cmta-al-par', 'cmta-al-res', 'cmta-al-kill', 'cmta-al-side', 'cmta-al-moral']);
  var AL_PIPE = AL_G.join(' ');
  var AL_PROFILE = AL_COL.concat(AL_VAL, AL_TL, ['cmta-al-par']).join(' ');
  var al = notes('algo-controls-ai', [
    ['h1', '# Algorithmic trading'],
    ['par', f('Parent order: buy {0} shares at about the day\'s VWAP', num(AL_PAR))],
    ['sl', f('Slices follow the usual volume: {0}%', AL_PROF.join(' / '))],
    ['b1', ''],
    ['h2', '# Pre-trade controls on every child order'],
    ['g1', f('Size ≤ {0} · price within ±{1}% · credit limit · ≤ {2} msg/s', num(AL_MAXQ), AL_COLLAR, AL_MAXRATE)],
    ['g2', f('Fat finger: {0} shares → rejected', num(AL_BADQ))],
    ['g3', f('Price {0} vs last {1} = +{2}% → rejected', num(AL_BADPX), num(AL_LAST), AL_OFF)],
    ['g4', f('Runaway loop: {0} msg/s → kill switch', AL_RATE)],
    ['b2', ''],
    ['h3', '# Rules'],
    ['r1', 'Japan: high-speed traders must register (since 2018)'],
    ['r2', 'US market access rule · EU MiFID II: tested controls, kill switch'],
    ['b3', ''],
    ['h4', '# AI use cases'],
    ['ai', 'Surveillance triage · news signals · fail prediction · client service'],
    ['mr', 'Model risk: validate, explain, monitor drift, keep a human in the loop']
  ]);
  var alSide = function (a, html) { a.text('cmta-al-side', html); };
  /* gate tones: array of 6 tones or null for the defaults */
  var alGates = function (a, t) { AL_G.forEach(function (id, k) { tone(a, id, (t && t[k]) || AL_GT[k][2]); }); };
  S.push({
    level: 'adv', id: 'algo-controls-ai', title: 'Algorithms, Controls and AI on the Trading Floor', pillar: 'Digital', file: 'algo-controls.md',
    tag: 'Algorithms send thousands of orders a minute, so <b>automatic controls</b> must stop bad ones; AI helps people, but needs its own controls.',
    code: al.code,
    html: svg(range(5).map(function (k) { return wire(AL_W[k], 'M ' + (88 + k * 82) + ' 218 L ' + (98 + k * 82) + ' 218', {}); }).join('')) +
      tag('cmta-al-par', 16, 12, 482, f('Parent order: <b>buy {0}</b> Minato Foods shares at about VWAP', num(AL_PAR)), 'blue') +
      AL_SL.map(function (v, k) {
        var h = Math.round(v / 75000 * 80);
        return I(AL_COL[k], 40 + k * 76, 140 - h, '', { w: 50, h: h, cls: 'cmtk-col blue hidden' }) +
          cap(AL_VAL[k], 26 + k * 76, 140 - h - 20, 78, num(v)) + cap(AL_TL[k], 26 + k * 76, 146, 78, AL_TIME[k]);
      }).join('') +
      AL_GT.map(function (g, k) { return box(AL_G[k], 16 + k * 82, 186, 72, 64, g[0], g[1], g[2]); }).join('') +
      tag('cmta-al-res', 16, 266, 482, '', 'gray') +
      I('cmta-al-kill', 66, 312, f('Kill switch: {0} msg/s > {1} · all open orders cancelled', AL_RATE, AL_MAXRATE), { w: 382, h: 44, cls: 'cmtk-alert hidden' }) +
      AL_AIT.map(function (r, k) { return box(AL_AI[k], 16, 16 + k * 92, 482, 80, r[0], r[1], r[2]); }).join('') +
      SIDE('cmta-al-side') +
      moral('cmta-al-moral', 'Automate the trading, automate the brakes, and keep people in charge of both'),
    steps: [
      { line: al.at('h1', 'par'), say: f('A fund asks Kitsune Securities to buy <b>{0}</b> Minato Foods shares during the day at about the average price. Nobody types that by hand: an <b>algorithm</b> does it.', num(AL_PAR)), run: function (a) {
        alSide(a, hd('VWAP algorithm') + li('<b>VWAP</b>: volume-weighted average price of the day.') + li('Splits one big <b>parent</b> order into many small <b>child</b> orders, so the market barely notices.'));
        paint(a, AL_ALL, 'cmta-al-par cmta-al-side'); wires(a, AL_W, '');
      }, wait: 3800 },
      { line: al.at('sl'), say: 'It trades more when the market is busy: at the open and the close. Each slot gets its share of the parent order.', run: function (a) {
        alSide(a, hd('Volume profile') + li(f('Slots: {0}% of the order.', AL_PROF.join(' / '))) + li('TSE trades 9:00–11:30 and 12:30–15:30, with a lunch break.'));
        paint(a, AL_ALL, AL_PROFILE + ' cmta-al-side'); wires(a, AL_W, '');
      }, wait: 3800 },
      { line: al.at('h2', 'g1'), say: f('Every child order passes <b>pre-trade controls</b> before it leaves the firm. A normal slice, {0} at {1}, passes all four gates.', num(AL_CHQ), num(AL_CHPX)), run: function (a) {
        alSide(a, hd('Pre-trade controls') + li('Run in microseconds, inside the order path.') + li('Owned by risk, not by the algo\'s developers.'));
        alGates(a, ['blue', 'green', 'green', 'green', 'green', 'green']); a.text('cmta-al-res', f('<b>Pass</b> · buy {0} at {1}', num(AL_CHQ), num(AL_CHPX))); tone(a, 'cmta-al-res', 'green');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W.join(' '));
        if (!a.instant) a.send(AL_G[0], AL_G[5], num(AL_CHQ), 'ok');
      }, wait: 4000 },
      { line: al.at('g2'), say: f('A bug asks for <b>{0}</b> shares in one order, {1} times the size limit. The size gate rejects it.', num(AL_BADQ), AL_BADQ / AL_MAXQ), run: function (a) {
        alSide(a, hd('Fat finger') + li('A typing slip or a code bug that adds zeros.') + li('Limits are set per product and client, often from normal daily volume.'));
        alGates(a, ['blue', 'red', '', '', '', '']); a.text('cmta-al-res', f('<b>Rejected</b> at Size · {0} > {1}', num(AL_BADQ), num(AL_MAXQ))); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W[0]);
        a.flash(AL_G[1]);
      }, wait: 3800 },
      { line: al.at('g3'), say: f('A price of {0} is <b>+{1}%</b> above the last trade at {2}. The collar allows {3} to {4}, so it is rejected too.', num(AL_BADPX), AL_OFF, num(AL_LAST), num(AL_LO), num(AL_HI)), run: function (a) {
        alSide(a, hd('Price collar') + li(f('Band: {0} ± {1}% = <b>{2}–{3}</b>.', num(AL_LAST), AL_COLLAR, num(AL_LO), num(AL_HI))) + li('Stops an algo from chasing a price far away from the market.'));
        alGates(a, ['blue', 'green', 'red', '', '', '']); a.text('cmta-al-res', f('<b>Rejected</b> at Price · {0} outside {1}–{2}', num(AL_BADPX), num(AL_LO), num(AL_HI))); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W[0] + ' ' + AL_W[1]);
        a.flash(AL_G[2]);
      }, wait: 4000 },
      { line: al.at('g4'), say: f('Worst case: a loop fires <b>{0}</b> messages a second. The rate gate throttles it and the desk presses the <b>kill switch</b>: every open order is cancelled.', AL_RATE), run: function (a) {
        alSide(a, hd('Kill switch') + li('One button (or an automatic trigger) that stops an algo and pulls its orders.') + li('It must be tested regularly, like a fire drill.'));
        alGates(a, ['red', 'green', 'green', 'green', 'red', '']); a.text('cmta-al-res', f('<b>Throttled</b> at Rate · {0} > {1} msg/s', AL_RATE, AL_MAXRATE)); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-kill cmta-al-side'); wires(a, AL_W, AL_W.slice(0, 4).join(' '));
        a.flash('cmta-al-kill');
      }, wait: 4200 },
      { line: al.at('h3', 'r1', 'r2'), say: 'Regulators require these brakes. Japan has made <b>high-speed traders register</b> since 2018; the US and EU require tested pre-trade controls and a kill switch.', run: function (a) {
        alSide(a, hd('Rules') + li(jp('高速取引行為者', 'kousoku torihiki kouisha', 'registered high-speed trader')) + li('Firms must show their controls work: documents, tests, logs.') + li('An algo change goes through testing and sign-off like any release.'));
        alGates(a); a.text('cmta-al-res', 'Every gate is logged, tested and owned'); tone(a, 'cmta-al-res', 'purple');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W.join(' '));
      }, wait: 4200 },
      { line: al.at('h4', 'ai'), say: 'AI now helps in four common places. In each one, the model <b>suggests</b> and a person <b>decides</b>.', run: function (a) {
        alSide(a, hd('AI use cases') + li('Good fits: lots of data, a clear outcome, a person to check.') + li('Poor fit: letting a model trade or report abuse with nobody watching.', 'cmtk-bad'));
        mark(a, AL_AI, '', 'cmtk-on');
        paint(a, AL_ALL, AL_AI.join(' ') + ' cmta-al-side'); wires(a, AL_W, '');
      }, wait: 4000 },
      { line: al.at('mr'), say: 'AI models carry <b>model risk</b>: they can be wrong, biased or drift as markets change. Validate them, explain them and watch them.', run: function (a) {
        alSide(a, hd('Model risk') + li('<b>Validate</b> before use, by a team that did not build it.') + li('<b>Monitor</b> accuracy and drift; keep an audit trail of what the model said.') + li(jp('モデルリスク', 'moderu risuku', 'model risk')));
        mark(a, AL_AI, AL_AI.join(' '), 'cmtk-on');
        paint(a, AL_ALL, AL_AI.join(' ') + ' cmta-al-side cmta-al-moral'); wires(a, AL_W, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'market-risk-var': {
      facts: [['VaR', 'Value at risk: a loss that should be exceeded only on a set share of days, such as 5%'], ['Historical simulation', 'VaR from replaying past market moves on today\'s positions'],
        ['Expected shortfall (ES)', 'Average loss on the days worse than VaR; shows the depth of the tail'], ['Stress test', 'The loss in a chosen severe scenario, real or invented'],
        ['Backtesting', 'Counting real days worse than VaR to check the model'], ['Limit breach', 'Risk above the agreed limit; must be cut or approved, and is reported']],
      pitfalls: ['Reading VaR as the worst case: it says nothing about how bad the tail days are.', 'Using a calm history window: VaR then looks small just before a storm.',
        'Adding VaRs of desks together: diversification means the firm total is usually lower, so the sum misleads.'],
      uses: ['Daily risk reports to traders, heads of desk and the board.', 'Bank capital for trading books, and margin models at clearing houses, use similar ideas.'],
      interview: [{ q: 'Your 95% one-day VaR is ¥52 m. What does that mean?', a: 'On about 95% of days the loss should be below ¥52 m; on about 1 day in 20 it may be larger, and VaR does not say by how much. That is why we also look at expected shortfall and stress tests.' },
        { q: 'Why run stress tests if you already have VaR?', a: 'VaR only knows the history it was fed. Stress tests ask about severe moves that may not be in that window, like a crash or a sudden rate jump.' }]
    },
    'market-abuse-surveillance': {
      facts: [['Insider dealing', 'Trading on material, non-public information'], ['Spoofing / layering', 'Placing orders you intend to cancel, to move the price'],
        ['Wash trade', 'Buying and selling with yourself to fake activity'], ['Trade surveillance', 'Systems and analysts that scan orders and trades for abuse'],
        ['SESC', 'Japan\'s Securities and Exchange Surveillance Commission, part of the FSA'], ['FIEA', 'Financial Instruments and Exchange Act: Japan\'s main securities law']],
      pitfalls: ['Watching trades only: spoofing lives in orders and cancels, so surveillance needs the full order history.', 'Tuning alerts so loose that analysts drown, or so tight that real abuse slips through.',
        'Forgetting communications: chat and voice often show intent that the order data cannot.'],
      uses: ['Compliance teams at brokers review alerts and file reports to the regulator.', 'Exchanges run their own surveillance across all members\' orders.'],
      interview: [{ q: 'What data do you need to detect spoofing?', a: 'Every order event with precise timestamps (new, amend, cancel, fill), per trader and account, plus the market book at the time, so you can see large orders cancelled after a fill on the other side.' },
        { q: 'How would you reduce false positives without missing abuse?', a: 'Tune thresholds per product and liquidity, combine signals into a score, rank alerts by risk, and test changes against past confirmed cases before switching them on.' }]
    },
    'algo-controls-ai': {
      facts: [['Parent / child order', 'A large order split by an algorithm into many small ones'], ['VWAP', 'Volume-weighted average price; a common benchmark and algo'],
        ['Pre-trade controls', 'Automatic checks on size, price, credit and message rate before an order leaves'], ['Kill switch', 'Stops an algo and cancels its open orders at once'],
        ['High-speed trader registration', 'Japan requires firms doing high-speed trading to register (since 2018)'], ['Model risk', 'Loss from a model that is wrong or misused']],
      pitfalls: ['Letting the algo team own its own limits: controls need an independent owner.', 'Never testing the kill switch until the day it is needed.',
        'Using an AI model with no record of what it suggested, so nobody can explain a decision later.'],
      uses: ['Brokers run execution algos (VWAP, TWAP, implementation shortfall) for funds.', 'Surveillance and operations teams use machine learning to rank alerts and predict settlement fails.'],
      interview: [{ q: 'Name four pre-trade controls for an algo.', a: 'Maximum order size, a price collar around the last trade, a credit or position limit, and a message-rate throttle, plus a kill switch above them all.' },
        { q: 'Where would you use AI in a trading firm, and how would you control it?', a: 'For example to rank surveillance alerts or predict settlement fails. Validate it independently, monitor accuracy and drift, log its outputs and keep a person making the decision.' }]
    }
  });
})();
