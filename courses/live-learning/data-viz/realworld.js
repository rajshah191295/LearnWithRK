/* Data Visualization track: Real-world lessons (level 'pro'): a one-screen leadership dashboard, a post-mortem
 * of a chart that misled a decision, and report charts in code for a Japanese client.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: realworld.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* ======================= 1. A one-screen dashboard for leaders ======================= */
  (function () {
    var P = 'tdataviz-r1-';
    var WEEK = [462, 466, 471, 459, 463, 461, 458, 458];          /* sales, ¥ million per week */
    var TGT = 475;                                                 /* weekly target */
    var MONTH = T.sum(WEEK.slice(4)), MTGT = 4 * TGT;
    var REG = ['Kyushu', 'Kansai', 'Kanto', 'Chubu', 'Tohoku'];
    var OUT = [4.6, 2.5, 2.0, 2.0, 1.5], STORES = [8, 10, 12, 6, 4]; /* stock-out %, stores per region */
    var CHAIN = OUT.reduce(function (t, v, i) { return t + v * STORES[i]; }, 0) / T.sum(STORES);
    T.must(MONTH === 1840 && MTGT === 1900 && (100 * (MONTH / MTGT - 1)).toFixed(1) === '-3.2' && T.sum(STORES) === 40 &&
      CHAIN.toFixed(1) === '2.6' && (100 * (2310 / 2269 - 1)).toFixed(1) === '1.8', 'exec-dashboard');

    var spark = function (vals, lo, hi, tone) {
      var f = T.lin(lo, hi, 24, 2);
      return T.svg(150, 26, T.path('', T.pts(vals.map(function (v, k) { return [4 + k * (142 / (vals.length - 1)), f(v)]; })), 'tdataviz-ln tdataviz-thin ' + tone));
    };
    var KPI = [
      ['Sales (month)', '¥1,840<small>M</small>', '▼ −3.2% vs target', spark(WEEK, 455, 475, 'tdataviz-ok')],
      ['Gross margin', '27.4<small>%</small>', '▲ +0.3 pt vs last month', spark([26.9, 27.0, 27.2, 27.1, 27.3, 27.2, 27.4, 27.4], 26.8, 27.5, 'tdataviz-ok')],
      ['Average basket', '¥2,310', '▲ +1.8% vs last month', spark([2240, 2255, 2262, 2269, 2280, 2291, 2302, 2310], 2230, 2320, 'tdataviz-ok')],
      ['Stock-outs', '2.6<small>%</small>', '▲ +0.9 pt vs last month', spark([1.6, 1.7, 1.7, 1.8, 2.0, 2.2, 2.4, 2.6], 1.5, 2.7, 'tdataviz-ok')]
    ];
    var kid = KPI.map(function (k, i) { return P + 'k' + i; });
    var GOOD = ['red', 'green', 'green', 'red'];
    var regSvg = T.txt('', 0, 14, 'Stock-outs by region (%) · chain 2.6%', 'tdataviz-tl') +
      REG.map(function (r, i) {
        var y = 28 + i * 30;
        return T.txt('', 74, y + 15, r, 'tdataviz-tl', 'end') +
          T.rect(P + 'rb' + i, 82, y, OUT[i] * 50, 22, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-mute' : 'tdataviz-ver'), 3) +
          T.txt('', 88 + OUT[i] * 50, y + 15, OUT[i].toFixed(1), 'tdataviz-tv');
      }).join('') + T.ln('', 82 + CHAIN * 50, 24, 82 + CHAIN * 50, 172, 'tdataviz-dash');
    var tx = function (k) { return 50 + k * 44; }, ty = T.lin(450, 480, 156, 30);
    var trendSvg = T.txt('', 0, 14, 'Weekly sales vs target (¥ million)', 'tdataviz-tl') +
      [450, 460, 470, 480].map(function (v) { return T.ln('', 40, ty(v), 370, ty(v), 'tdataviz-gr') + T.txt('', 34, ty(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.ln('', 40, ty(TGT), 370, ty(TGT), 'tdataviz-dash tdataviz-red') + T.txt('', 370, ty(TGT) - 6, 'target 475', 'tdataviz-tc tdataviz-red', 'end') +
      T.path('', T.pts(WEEK.map(function (v, k) { return [tx(k), ty(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ok') +
      WEEK.map(function (v, k) { return T.txt('', tx(k), 172, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('');
    var MESS = ['Gauge: sales', 'Gauge: margin', 'Gauge: visitors', '3D pie: categories', 'Map: 40 stores', 'Table: 40 × 12',
      'Hourly visitors', 'Weather', 'Donut: payments', 'Stacked area: 18 lines', 'Social mentions', 'Staff hours'];
    var mess = '<div class="tdataviz-mess">' + MESS.map(function (m, i) { return '<div class="tdataviz-mt t' + (i % 4) + '">' + m + '</div>'; }).join('') + '</div>';

    var ALL = [P + 'mess', P + 'qs', P + 'reg', P + 'trend', P + 'b1', P + 'b2', P + 'b3', P + 'n', P + 'moral'].concat(kid);
    var paint = T.paint(ALL);
    var draw = function (a, o) {
      var on = [];
      if (o.mess) on.push(P + 'mess');
      if (o.qs) on.push(P + 'qs');
      if (o.kpi) on = on.concat(kid);
      if (o.reg) on.push(P + 'reg');
      if (o.trend) on.push(P + 'trend');
      if (o.badges) on.push(P + 'b1', P + 'b2', P + 'b3');
      if (o.note) on.push(P + 'n');
      if (o.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      kid.forEach(function (id, i) { T.tone(a, id, o.tone ? GOOD[i] : 'gray'); });
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'pro', id: 'exec-dashboard', title: 'A One-Screen Dashboard for Leaders', pillar: 'Dashboards', file: 'dashboard.py',
      tag: 'A leadership dashboard answers <b>three questions</b> on one screen: are we on target, where is the problem, what is changing. Everything else goes.',
      code: [
        '# Hikari Mart · weekly leadership dashboard (40 stores)',
        'QUESTIONS = ["Are we on target?", "Where is the problem?", "What is changing?"]',
        'week_sales = [462, 466, 471, 459, 463, 461, 458, 458]   # ¥ million',
        'month, target = sum(week_sales[-4:]), 4 * 475          # 1840 vs 1900',
        'def delta(now, ref, points=False):',
        '    return f"{now - ref:+.1f} pt" if points else f"{now / ref - 1:+.1%}"',
        'print(delta(month, target), delta(27.4, 27.1, True))   # -3.2% +0.3 pt',
        'print(delta(2310, 2269), delta(2.6, 1.7, True))        # +1.8% +0.9 pt',
        'BAD = "#D55E00"   # one colour, only for "off target", always with ▲▼',
        'stockout = {"Kyushu": 4.6, "Kansai": 2.5, "Kanto": 2.0, "Chubu": 2.0, "Tohoku": 1.5}',
        'stores   = {"Kyushu": 8, "Kansai": 10, "Kanto": 12, "Chubu": 6, "Tohoku": 4}',
        'chain = sum(stockout[r] * stores[r] for r in stores) / 40   # 2.6',
        'ax.axhline(475, ls="--", color=BAD)   # target line on the trend',
        '# layout: KPIs top-left, "where" below, "trend" beside it'
      ].join('\n'),
      html:
        I(P + 'mess', 16, 16, mess, { w: 768, cls: 'hidden' }) +
        I(P + 'qs', 200, 90, '<div class="hd">What must leaders decide each week?</div><ol><li>Are we on target?</li><li>Where is the problem?</li><li>What is changing?</li></ol>',
          { w: 400, cls: 'card blue tdataviz-list hidden' }) +
        KPI.map(function (k, i) {
          return I(kid[i], 16 + i * 194, 16, '<div class="k">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="d">' + k[2] + '</div>' + k[3],
            { w: 182, cls: 'tdataviz-kpi hidden' });
        }).join('') +
        I(P + 'reg', 16, 140, T.svg(372, 190, regSvg), { w: 372, h: 190, cls: 'tdataviz-panel tdataviz-r-pad hidden' }) +
        I(P + 'trend', 404, 140, T.svg(380, 190, trendSvg), { w: 380, h: 190, cls: 'tdataviz-panel tdataviz-r-pad hidden' }) +
        I(P + 'b1', 6, 6, '1', { cls: 'tdataviz-badge hidden' }) +
        I(P + 'b2', 6, 130, '2', { cls: 'tdataviz-badge hidden' }) +
        I(P + 'b3', 394, 130, '3', { cls: 'tdataviz-badge hidden' }) +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, 'Three questions, one screen, one meaning for red'),
      steps: [
        { line: [0], say: 'Hikari Mart’s old weekly dashboard: <b>12 tiles</b>, three gauges and a 3D pie. The COO says: “I look at it every Monday and still don’t know what to do.”', run: function (a) {
          draw(a, { mess: true });
        }, wait: 4000 },
        { line: [1], say: 'Start from <b>decisions</b>, not data. Interviews with the leadership team boil it down to three questions.', run: function (a) {
          draw(a, { qs: true });
        }, wait: 3400 },
        { line: [2, 3, 4, 5, 6, 7], say: 'Question 1, <b>are we on target?</b> Four KPI tiles. Each shows the number, a comparison (vs target or last month) and a small trend line.', run: function (a) {
          draw(a, { kpi: true });
        }, wait: 3800 },
        { line: [8], say: 'Colour has <b>one meaning</b>: red is off target, green is on track. The ▲▼ arrows carry it too, for colour-blind readers and grey printouts.', run: function (a) {
          draw(a, { kpi: true, tone: true, note: ['amber', 'Stock-outs went ▲ up, which is bad, so the arrow points up but the tile is red. Colour shows good or bad; the arrow shows direction.'] });
        }, wait: 4200 },
        { line: [9, 10, 11], say: 'Question 2, <b>where is the problem?</b> Stock-outs by region, sorted, with the chain average as a dashed line. Kyushu (4.6%) stands out.', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true });
        }, wait: 3800 },
        { line: [12], say: 'Question 3, <b>what is changing?</b> Weekly sales against the target line. Sales have run below 475 every week, and the gap is widening.', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true });
        }, wait: 3800 },
        { line: [13], say: 'The layout follows the <b>reading order</b>: headline numbers top-left, then the breakdown, then the trend. The most important thing sits where eyes land first.', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, badges: true });
        }, wait: 3800 },
        { line: [1], say: 'Run a <b>five-second test</b>: show the screen briefly and ask “what needs attention?” If people cannot answer, the design is not done.', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, note: ['green', 'In the test, all three store managers answered “stock-outs, mainly in Kyushu” within five seconds. The old dashboard got three different answers.'] });
        }, wait: 4200 },
        { line: [1, 13], say: 'A good dashboard is a set of answers, not a set of charts: three questions, one screen, one meaning for red.', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Post-mortem: a chart that misled ======================= */
  (function () {
    var P = 'tdataviz-r2-';
    var WK = [800, 950, 1100, 1250, 1300, 1280, 1200, 1100, 1000, 900, 820, 760];   /* new signups per week */
    var CUM = WK.reduce(function (acc, v) { acc.push((acc.length ? acc[acc.length - 1] : 0) + v); return acc; }, []);
    var WOW = WK.map(function (v, k) { return k ? 100 * (v / WK[k - 1] - 1) : 0; });
    var PEAK = WK.indexOf(Math.max.apply(null, WK));
    var DROP = 100 * (WK[11] / WK[PEAK] - 1);
    T.must(CUM[11] === 12460 && PEAK === 4 && DROP.toFixed(1) === '-41.5' && WOW.slice(5).every(function (v) { return v < 0; }) &&
      WOW[1].toFixed(1) === '18.8', 'chart-postmortem');

    var x = function (k) { return 60 + k * 36; };
    var yc = T.lin(0, 14000, 280, 50), yw = T.lin(0, 1400, 280, 50), yz = 170;
    var weeks = WK.map(function (v, k) { return T.txt('', x(k), 298, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('');
    var cum = T.path('', T.pts(CUM.map(function (v, k) { return [x(k), yc(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-teal') +
      T.path('', T.pts(CUM.map(function (v, k) { return [x(k), yc(v)]; }).concat([[x(11), 280], [x(0), 280]])) + ' Z', 'tdataviz-r-area') +
      T.txt('', x(11), yc(CUM[11]) - 10, '12,460', 'tdataviz-tc tdataviz-teal', 'end') + weeks;
    var wk = [0, 500, 1000].map(function (v) { return T.ln('', 50, yw(v), 470, yw(v), 'tdataviz-gr') + T.txt('', 44, yw(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('') +
      WK.map(function (v, k) {
        return T.rect('', x(k) - 13, yw(v).toFixed(1), 26, (280 - yw(v)).toFixed(1), 'tdataviz-bar tdataviz-gy ' + (k > PEAK ? 'tdataviz-ver' : 'tdataviz-ok'), 2);
      }).join('') + weeks;
    var wow = T.ln('', 50, yz, 470, yz, 'tdataviz-ax') + T.txt('', 44, yz + 4, '0%', 'tdataviz-tx', 'end') +
      T.txt('', 44, yz - 76, '+20%', 'tdataviz-tx', 'end') + T.txt('', 44, yz + 44, '−10%', 'tdataviz-tx', 'end') +
      WOW.map(function (v, k) {
        if (!k) return '';
        var h = Math.abs(v) * 4;
        return T.rect('', x(k) - 12, (v >= 0 ? yz - h : yz).toFixed(1), 24, h.toFixed(1), 'tdataviz-bar ' + (v >= 0 ? 'tdataviz-ok' : 'tdataviz-ver'), 2) +
          T.txt('', x(k), v >= 0 ? yz - h - 5 : yz + h + 13, (v > 0 ? '+' : '−') + Math.abs(v).toFixed(0), 'tdataviz-tx', 'middle');
      }).join('') + weeks;
    var fixed = [0, 500, 1000].map(function (v) { return T.ln('', 50, yw(v), 470, yw(v), 'tdataviz-gr') + T.txt('', 44, yw(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('') +
      T.path('', T.pts(WK.map(function (v, k) { return [x(k), yw(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ver') +
      T.dot('', x(PEAK), yw(WK[PEAK]), 5, 'tdataviz-dot tdataviz-ver') + T.dot('', x(11), yw(WK[11]), 5, 'tdataviz-dot tdataviz-ver') +
      T.txt('', x(PEAK), yw(WK[PEAK]) - 12, 'W5 peak: 1,300', 'tdataviz-ts', 'middle') +
      T.txt('', x(11), yw(WK[11]) - 12, '760', 'tdataviz-tc tdataviz-ver', 'middle') +
      T.txt('', 470, 312, 'Source: signup events table · data to W12', 'tdataviz-tx', 'end') + weeks;

    var G = ['cum', 'wk', 'wow', 'fixed'].map(function (k) { return P + k; });
    var TITLE = {
      cum: 'Total signups keep climbing!', wk: 'New signups per week', wow: 'Change vs the week before (%)',
      fixed: 'Weekly signups down 42% from the week-5 peak'
    };
    var CARDS = [P + 'what', P + 'cause', P + 'check'];
    var ALL = G.concat(CARDS, [P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, g, card, note, moral) {
      paint(a, P + g + (card ? ' ' + P + card : '') + (note ? ' ' + P + 'n' : '') + (moral ? ' ' + P + 'moral' : ''));
      a.text(P + 'title', TITLE[g]);
      T.tone(a, P + 'title', g === 'cum' ? 'tdataviz-teal' : g === 'fixed' ? 'tdataviz-ver' : '');
      if (note) T.say(a, P + 'n', note[0], note[1]);
    };
    var list = function (id, head, items, tone) {
      return I(P + id, 532, 16, '<div class="hd">' + head + '</div><ol>' + items.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>',
        { w: 252, cls: 'card ' + tone + ' tdataviz-list hidden' });
    };

    S.push({
      level: 'pro', id: 'chart-postmortem', title: 'Post-Mortem: The Chart That Misled', pillar: 'Integrity', file: 'postmortem.py',
      tag: 'A running total on a slide hid a falling trend, and a hiring decision followed. Rebuild the chart, find the <b>process</b> gaps, and add a review step.',
      code: [
        '# Tsubame Apps · post-mortem of the Q3 growth slide',
        'weekly = [800, 950, 1100, 1250, 1300, 1280,',
        '          1200, 1100, 1000, 900, 820, 760]   # new signups',
        'import itertools',
        'cumulative = list(itertools.accumulate(weekly))  # what the slide showed',
        'print(cumulative[-1])                            # 12460: always rising',
        'peak = max(range(12), key=lambda k: weekly[k])   # week index 4 = W5',
        'wow = [weekly[k] / weekly[k - 1] - 1 for k in range(1, 12)]',
        'print([f"{v:+.0%}" for v in wow][4:])            # all negative from W6',
        'drop = weekly[-1] / weekly[peak] - 1             # -0.415',
        'title = f"Weekly signups down {-drop:.0%} from the week-5 peak"',
        'CHECKLIST = ["question -> chart", "rate or running total?",',
        '             "window and baseline", "units, source, data date",',
        '             "second reviewer for decision slides"]'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 316, T.txt(P + 'title', 0, 16, 'Total signups keep climbing!', 'tdataviz-tc') +
          T.g(G[0], 'hidden', cum) + T.g(G[1], 'hidden', wk) + T.g(G[2], 'hidden', wow) + T.g(G[3], 'hidden', fixed)), { w: 500, h: 316 }) +
        I(P + 'what', 532, 16, '<div class="hd">What happened</div><div class="field"><i>Slide</i><b>Q3 growth review</b></div>' +
          '<div class="field"><i>Decision</i><b>+4 growth hires</b></div><div class="field"><i>Found</i><b>6 weeks later</b></div>' +
          '<div class="tdataviz-sml3">Nobody lied: every number on the slide was correct.</div>', { w: 252, cls: 'card red hidden' }) +
        list('cause', 'Root causes', ['A running total answered the wrong question', 'The title claimed growth the data did not show',
          'No units, source or data date', 'No review before a decision meeting'], 'amber') +
        list('check', 'Chart review checklist', ['Which question? Which chart?', 'Rate or running total?', 'Window and baseline fair?',
          'Units, source, data date', 'Second reviewer for decision slides'], 'green') +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, 'Review the chart before the decision, not after'),
      steps: [
        { line: [0, 4, 5], say: 'The Q3 review slide: total signups climbing to 12,460. The room agreed growth was strong and approved <b>four more hires</b> for the growth team.', run: function (a) {
          draw(a, 'cum', 'what');
        }, wait: 4000 },
        { line: [1, 2], say: 'Six weeks later an analyst rebuilds the chart from the same data as <b>new signups per week</b>. They peaked in week 5 and have fallen ever since.', run: function (a) {
          draw(a, 'wk', 'what');
        }, wait: 4000 },
        { line: [4, 5], say: 'Why the slide hid it: a <b>running total</b> can never go down. A slow-down only shows as a slightly flatter slope, which nobody reads in a meeting.', run: function (a) {
          draw(a, 'cum', 'what', ['amber', 'Running totals suit “how far are we toward the yearly goal?”. For “are we growing?”, plot the weekly number or its change.']);
        }, wait: 4200 },
        { line: [6, 7, 8], say: 'The <b>change vs the week before</b> makes it explicit: positive until week 5, negative every week since.', run: function (a) {
          draw(a, 'wow', 'what');
        }, wait: 3600 },
        { line: [0], say: 'A <b>blameless</b> post-mortem asks how the process let this through, not who to blame. Four root causes come out.', run: function (a) {
          draw(a, 'wow', 'cause');
        }, wait: 3800 },
        { line: [9, 10], say: 'The fixed chart: weekly numbers, the <b>finding</b> in the title, the peak marked, and the source and data date in the corner.', run: function (a) {
          draw(a, 'fixed', 'cause');
        }, wait: 3800 },
        { line: [11, 12, 13], say: 'The lasting fix is a short <b>review checklist</b>, required for any chart that goes into a decision meeting.', run: function (a) {
          draw(a, 'fixed', 'check');
        }, wait: 3600 },
        { line: [11, 12, 13], say: 'Outcome: the hires were paused, the growth team studied why signups fell, and the checklist became part of the slide template.', run: function (a) {
          draw(a, 'fixed', 'check', ['green', 'Every number on the original slide was correct. The chart type and the title did the misleading, so the review checks those first.']);
        }, wait: 4000 },
        { line: [10, 11], say: 'Correct numbers can still mislead. Pick the chart for the question, and review it before the decision, not after.', run: function (a) {
          draw(a, 'fixed', 'check', null, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Report charts in code for a Japanese client ======================= */
  (function () {
    var P = 'tdataviz-r3-';
    var SALES = { 1: 132, 2: 129, 3: 160, 4: 118, 5: 122, 6: 125, 7: 130, 8: 128, 9: 135, 10: 140, 11: 138, 12: 150 };  /* ¥ million */
    var FY = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
    var CAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    var YEN = FY.map(function (m) { return SALES[m] * 1e6; });
    var oku = function (v) { return (v / 1e8).toFixed(2); };
    T.must(T.sum(FY.map(function (m) { return SALES[m]; })) === 1607 && oku(YEN[0]) === '1.18' && oku(YEN[11]) === '1.60' &&
      FY.reduce(function (b, m) { return SALES[m] > SALES[b] ? m : b; }, 4) === 3, 'report-charts-japan');

    var x = function (slot) { return 64 + slot * 34; }, y = function (mil) { return 260 - mil * 1.25; };
    var bars = CAL.map(function (m) {
      return '<g id="' + P + 'm' + m + '" style="transform:translate(' + x(m - 1) + 'px,0px)">' +
        T.rect(P + 'b' + m, -12, y(SALES[m]).toFixed(1), 24, (260 - y(SALES[m])).toFixed(1), 'tdataviz-bar tdataviz-gy tdataviz-ok', 1) +
        T.txt(P + 'l' + m, 0, 278, m + '月', 'tdataviz-tx', 'middle') + '</g>';
    }).join('');
    var TICKS = [0, 50, 100, 150];
    var axis = TICKS.map(function (v, k) { return T.ln('', 44, y(v), 470, y(v), 'tdataviz-gr') + T.txt(P + 'y' + k, 40, y(v) + 4, '', 'tdataviz-tx', 'end'); }).join('');
    var svg = T.rect(P + 'frame', 44, 40, 426, 220, 'tdataviz-frame') + axis + bars +
      T.txt(P + 'title', 44, 22, '', 'tdataviz-tt') +
      T.g(P + 'warn', 'hidden', T.txt('', 470, 22, 'missing glyphs → □', 'tdataviz-bad', 'end'));

    var CARDS = ['brief', 'out', 'alt'].map(function (k) { return P + k; });
    var ALL = CARDS.concat([P + 'warn', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    /* o: { card, tofu, fy, oku, style, note, moral } */
    var draw = function (a, o) {
      paint(a, P + o.card + (o.tofu ? ' ' + P + 'warn' : '') + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      a.text(P + 'title', o.tofu ? '□□□□□（2025□□）' : '月別売上高（2025年度）');
      CAL.forEach(function (m) {
        a.css(P + 'm' + m, 'transform', 'translate(' + x(o.fy ? FY.indexOf(m) : m - 1) + 'px,0px)');
        a.text(P + 'l' + m, o.tofu ? m + '□' : m + '月');
        T.tone(a, P + 'b' + m, o.style ? (m === 3 ? 'tdataviz-ok' : 'tdataviz-mute') : 'tdataviz-ok');
      });
      TICKS.forEach(function (v, k) { a.text(P + 'y' + k, o.oku ? (v / 100).toFixed(1) + '億' : String(v * 1e6)); });
      if (o.style) a.hide(P + 'frame'); else a.show(P + 'frame');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'pro', id: 'report-charts-japan', title: 'Report Charts in Code for a Japanese Client', pillar: 'Production', file: 'report.py',
      tag: 'A monthly client chart built in code: <b>Japanese fonts</b>, the April–March fiscal year, 億円 units, one house style, and alt text, regenerated in one command.',
      code: [
        '# Minato Foods · monthly sales, FY2025 (Apr 2025 – Mar 2026)',
        'import matplotlib.pyplot as plt',
        'from matplotlib.ticker import FuncFormatter',
        'sales = load_monthly_sales()      # {1: 132, ..., 12: 150} ¥ million',
        'plt.rcParams["font.family"] = "Noto Sans JP"  # must be installed',
        'FY = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]   # April to March',
        'yen = [sales[m] * 1_000_000 for m in FY]',
        'oku = FuncFormatter(lambda v, _: f"{v / 1e8:.1f}億")  # 1億 = 100,000,000',
        'def apply_style(ax):                 # one house style for every chart',
        '    ax.spines[["top", "right"]].set_visible(False)',
        'colors = ["#BBBBBB"] * 11 + ["#0072B2"]   # latest month in the accent',
        'ax.bar([f"{m}月" for m in FY], yen, color=colors)',
        'ax.yaxis.set_major_formatter(oku); apply_style(ax)',
        'fig.savefig("minato_sales_2026-03.png", dpi=200)',
        'fig.savefig("minato_sales_2026-03.svg")',
        'alt = f"売上は4月の{yen[0]/1e8:.2f}億円から3月の{yen[-1]/1e8:.2f}億円に増加"'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(480, 300, svg), { w: 480, h: 300 }) +
        I(P + 'brief', 524, 16, '<div class="hd">Client brief</div><div class="field"><i>Client</i><b>Minato Foods</b></div>' +
          '<div class="field"><i>Chart</i><b>Monthly sales</b></div><div class="field"><i>Labels</i><b>Japanese</b></div>' +
          '<div class="field"><i>Year</i><b>April–March</b></div><div class="field"><i>Units</i><b>億円</b></div>', { w: 260, cls: 'card blue hidden' }) +
        I(P + 'out', 524, 16, '<div class="hd">One command, every month</div><div class="tdataviz-r-file">minato_sales_2026-03.png</div>' +
          '<div class="tdataviz-r-file">minato_sales_2026-03.svg</div><div class="tdataviz-sml3">Same script, same style. Next month only the data changes.</div>',
          { w: 260, cls: 'card green hidden' }) +
        I(P + 'alt', 524, 16, '<div class="hd">Alt text</div><div class="tdataviz-r-alt">売上は4月の1.18億円から3月の1.60億円に増加</div>' +
          '<div class="tdataviz-sml3">Written from the data, so it is always correct. Screen readers read it aloud.</div>', { w: 260, cls: 'card purple hidden' }) +
        T.note(P + 'n', 16, 336, 768) +
        T.moral(P + 'moral', 398, 'Fix it once in code; every month comes out right'),
      steps: [
        { line: [0, 3], say: 'Minato Foods wants a monthly sales chart for its board pack: <b>Japanese labels</b>, its fiscal year, and amounts in 億円.', run: function (a) {
          draw(a, { card: 'brief', tofu: false });
        }, wait: 3600 },
        { line: [1, 3], say: 'First render: the title and months show as <b>empty boxes</b>. The default matplotlib font (DejaVu Sans) has no Japanese characters.', run: function (a) {
          draw(a, { card: 'brief', tofu: true, note: ['red', 'matplotlib prints a warning that the glyphs are missing, but the PNG is still saved. Always look at the output before sending it.'] });
        }, wait: 4000 },
        { line: [4], say: 'Fix: set a font that has Japanese glyphs, such as <b>Noto Sans JP</b>, and make sure it is installed on every machine that runs the report.', run: function (a) {
          draw(a, { card: 'brief' });
        }, wait: 3600 },
        { line: [5, 6], say: 'The months run January to December, but many Japanese companies, Minato Foods included, use an <b>April–March</b> fiscal year. Reorder the bars.', run: function (a) {
          draw(a, { card: 'brief', fy: true });
        }, wait: 3800 },
        { line: [7], say: 'The axis shows raw yen like 150000000. A formatter turns it into <b>億</b> (1億 = 100 million yen), the unit the board reads every day.', run: function (a) {
          draw(a, { card: 'brief', fy: true, oku: true });
        }, wait: 3800 },
        { line: [8, 9, 10, 11, 12], say: 'One <b>house style</b> function for every chart: no box, grey bars, the accent on the latest month (March, 1.60億).', run: function (a) {
          draw(a, { card: 'brief', fy: true, oku: true, style: true });
        }, wait: 3600 },
        { line: [13, 14], say: 'Export <b>PNG</b> at 200 dpi for documents and <b>SVG</b> for slides, with the month in the file name. One command makes the whole pack.', run: function (a) {
          draw(a, { card: 'out', fy: true, oku: true, style: true });
        }, wait: 3600 },
        { line: [15], say: 'Add <b>alt text</b> built from the same data, in the client’s language, so the chart also works for screen readers and in plain-text email.', run: function (a) {
          draw(a, { card: 'alt', fy: true, oku: true, style: true });
        }, wait: 3800 },
        { line: [4, 5, 7, 8], say: 'Every fix lives in the script, not in someone’s memory. Next month the chart comes out right in minutes.', run: function (a) {
          draw(a, { card: 'out', fy: true, oku: true, style: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'exec-dashboard': {
      facts: [
        ['KPI tile', 'One number + a comparison (target, last period) + a small trend; nothing else'],
        ['Sparkline', 'A tiny line chart without axes that shows direction at a glance'],
        ['Reading order', 'Most important content top-left, details below and to the right'],
        ['Colour meaning', 'Red only for “off target”, used the same way on every page, always with a second cue'],
        ['Five-second test', 'Show the screen briefly and ask what needs attention; the answer should match your intent']
      ],
      pitfalls: [
        'Gauges and dials: they use a lot of space to show one number without context.',
        'Every chart someone ever asked for, on one page.',
        'Numbers with no comparison: “¥1,840M” means nothing without a target or a last period.',
        'Red used both for “bad” and for a brand colour.'
      ],
      uses: [
        'A weekly leadership page that opens every operations meeting.',
        'Store manager dashboards that show only their store against the chain.',
        'Replacing a 12-tab report with one page and links to the detail.'
      ],
      interview: [
        { q: 'How do you decide what goes on an executive dashboard?', a: 'Ask which decisions it supports, turn them into a few questions, and keep only the numbers and charts that answer those questions, each with a comparison.' },
        { q: 'Why add arrows when tiles are already coloured?', a: 'Colour shows good or bad, the arrow shows direction, and the arrow still works for colour-blind readers and grey printouts.' }
      ]
    },
    'chart-postmortem': {
      facts: [
        ['Cumulative chart', 'A running total; it only rises, so it hides slow-downs'],
        ['Period-over-period', 'Change vs the previous period; makes turning points obvious'],
        ['Blameless post-mortem', 'A review that looks for process causes, not a person to blame'],
        ['Data date', 'The date the data runs to; stale data is a frequent cause of bad decisions'],
        ['Review checklist', 'A short list checked by a second person before a chart goes into a decision meeting']
      ],
      pitfalls: [
        'Titles that state a conclusion the chart does not support.',
        'Growth shown as a running total when the question is “are we still growing?”.',
        'Charts without units, source or data date that cannot be checked later.',
        'Treating a misleading chart as one person’s mistake instead of fixing the template and review step.'
      ],
      uses: [
        'Quarterly business reviews where funding or hiring decisions depend on one slide.',
        'A slide template with fields for source and data date.',
        'Analytics team peer review, like code review, for decision charts.'
      ],
      interview: [
        { q: 'When is a cumulative chart the right choice?', a: 'When the question is progress toward a total, such as year-to-date sales against an annual goal. For growth or trend questions, show the per-period values.' },
        { q: 'A chart led to a bad decision. What do you do?', a: 'Rebuild it correctly, run a blameless review to find the process gaps, and add a lasting fix such as a review checklist or a template change.' }
      ]
    },
    'report-charts-japan': {
      facts: [
        ['Missing glyphs', 'If the font lacks Japanese characters, text renders as boxes (often called tofu)'],
        ['Japanese font', 'Set <code>rcParams["font.family"]</code> to an installed font with Japanese glyphs, e.g. Noto Sans JP'],
        ['Fiscal year', 'Many Japanese companies use April–March; order months the way the client reports'],
        ['万 / 億', '1万 = 10,000 and 1億 = 100,000,000; Japanese reports often show amounts in 万円 or 億円'],
        ['Alt text', 'A one-sentence description of what the chart shows, for screen readers and plain-text contexts']
      ],
      pitfalls: [
        'Sending a chart without looking at it: missing-glyph warnings are easy to miss in logs.',
        'A font that exists on your laptop but not on the server that runs the monthly job.',
        'Converting 億 by hand in each chart instead of one shared formatter.',
        'Calendar-year month order for a client who reports April–March.'
      ],
      uses: [
        'Monthly board packs generated by a scheduled script.',
        'Bilingual reports where the same script renders English and Japanese labels.',
        'A shared style module so every analyst’s charts look the same.'
      ],
      interview: [
        { q: 'Japanese labels show as boxes in your chart. Why, and how do you fix it?', a: 'The font has no Japanese glyphs. Install a Japanese font and set it in matplotlib’s rcParams, then check the output on the machine that runs the job.' },
        { q: 'Why build report charts in code instead of by hand?', a: 'The chart can be regenerated for each period in one step, with the same style and checks, so fixes are made once and errors are not repeated.' }
      ]
    }
  });
})();
