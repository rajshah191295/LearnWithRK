/* Product Management track — Advanced lessons (level 'adv'), builder B:
 * 1. product metrics (north star, input metrics, funnels, retention), 2. experiments for PMs
 * (hypothesis, primary metric, guardrails, decision table), 3. pricing & packaging.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as playback. Every number is computed from the fixed data
 * next to its lesson, with a check that throws if it drifts. Product (PlanPal), people and all figures
 * and prices are fictional. CSS: advanced.css (every class and id prefixed prm-b-). */
(function () {
  'use strict';
  var P = 'prm-b-';
  var TONES = 'gray blue green red amber purple';
  var pid = function (s) {
    return [].concat(s).join(' ').trim().split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' ');
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var txt = function (a, id, h) { a.text(pid(id), h); };
  var tone = function (a, id, t) { a.rm(pid(id), TONES); if (t) a.add(pid(id), t); };
  var cls = function (a, id, c, yes) { if (yes) a.add(pid(id), c); else a.rm(pid(id), c); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the keys in `on` among the toggleable keys `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(pid(off));
    if (on.trim()) a.show(pid(on));
  };
  /* a person: head, body, eyes, three mouths (ok / happy / sad) */
  var FIG = '<svg class="prm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-b-mo prm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-b-mo prm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-b-mo prm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'prm-b-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(pid(id), 'prm-b-hap prm-b-sad'); if (m) a.add(pid(id), 'prm-b-' + m); };
  var bub = function (id, x, y, w, tail, c) { return I(id, x, y, '', { w: w, cls: 'prm-b-bub prm-b-' + tail + ' ' + (c || 'gray') + ' hidden' }); };
  /* small sparkline svg from a list of values */
  var spark = function (vals, w, h) {
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), n = vals.length;
    var pts = vals.map(function (v, k) {
      return [Math.round(6 + k * (w - 12) / (n - 1)), Math.round(h - 6 - (v - lo) / (hi - lo || 1) * (h - 12))];
    });
    var last = pts[n - 1];
    return '<svg class="prm-b-spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4.5"/></svg>';
  };

  var S = [];

  /* ======================= 1. Product metrics ======================= */
  var pmCode = [
    '# North star metric',
    'One number for the value users get',
    'PlanPal: weekly active planning teams',
    '- Moves within weeks; leads to revenue',
    '',
    '# Vanity vs actionable',
    '✗ Total sign-ups: it only ever goes up',
    '✓ Rates and active use can fall — useful',
    '',
    '# Input metrics (what teams can move)',
    '- New teams activated per week',
    '- % of new teams that invite a teammate',
    '- Plans finished per active team',
    '',
    '# Funnel: find the leak',
    'Step rate = this step ÷ the step before',
    '- Compare each step with its own benchmark',
    '- Fix the biggest leak you can affect',
    '',
    '# Retention: does the curve flatten?',
    '- Cohort = teams that started the same month',
    '- Flat tail → a core keeps getting value',
    '- Curve to zero → a leaky bucket',
    '',
    '# Pair with counter-metrics',
    '- Support tickets, unsubscribes, quality'
  ];
  var pmAt = finder('product-metrics', pmCode);
  /* five weeks of data (fictional) */
  var PM_SIGN = [40100, 41900, 43800, 46000, 48200];   /* total sign-ups, cumulative */
  var PM_WAT = [3310, 3290, 3250, 3200, 3120];         /* weekly active planning teams */
  var PM_WAT_CH = Math.round(1000 * (PM_WAT[4] - PM_WAT[3]) / PM_WAT[3]) / 10;
  var PM_SIGN_CH = Math.round(1000 * (PM_SIGN[4] - PM_SIGN[3]) / PM_SIGN[3]) / 10;
  if (PM_WAT_CH !== -2.5 || PM_SIGN_CH !== 4.8) throw new Error('product-metrics: kpi data');
  /* input metrics */
  var PM_IN = [['New teams activated / week', '410', 'blue'], ['New teams that invite a teammate', '38%', 'green'], ['Plans finished per active team', '4.2', 'amber']];
  /* funnel: [label, count, low end of benchmark step rate % (fictional)] */
  var PM_FUN = [['Visit the website', 10000, 0], ['Sign up', 2400, 20], ['Create a first plan', 1320, 50], ['Invite a teammate', 528, 55], ['Active in week 2', 370, 65]];
  var PM_RATE = PM_FUN.map(function (f, k) { return k ? Math.round(100 * f[1] / PM_FUN[k - 1][1]) : 100; });
  var PM_LEAK = PM_RATE.map(function (r, k) { return k ? r - PM_FUN[k][2] : 99; });
  var PM_LEAK_K = PM_LEAK.indexOf(Math.min.apply(null, PM_LEAK));
  if (PM_RATE.join() !== '100,24,55,40,70' || PM_LEAK_K !== 3 || PM_LEAK.filter(function (d) { return d < 0; }).length !== 1) throw new Error('product-metrics: funnel data');
  /* retention: % of a cohort's teams still active, month 0..8 */
  var PM_RET = [
    { n: 'March cohort · old onboarding', v: [100, 45, 28, 18, 12, 8, 5, 3, 2], c: 'red' },
    { n: 'June cohort · new onboarding', v: [100, 58, 44, 38, 35, 33, 32, 32, 31], c: 'green' }
  ];
  if (PM_RET[0].v[8] > 3 || Math.abs(PM_RET[1].v[8] - PM_RET[1].v[5]) > 2) throw new Error('product-metrics: retention data');
  var CH = { x0: 54, x1: 470, y0: 24, y1: 266 };
  var cx = function (k) { return Math.round(CH.x0 + k * (CH.x1 - CH.x0) / 8); };
  var cy = function (v) { return Math.round(CH.y1 - v / 100 * (CH.y1 - CH.y0)); };
  var retSvg = function () {
    var g = '';
    [0, 25, 50, 75, 100].forEach(function (v) {
      g += '<path class="prm-b-gr" d="M' + CH.x0 + ' ' + cy(v) + ' H' + CH.x1 + '"/><text x="' + (CH.x0 - 8) + '" y="' + (cy(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    range(9).forEach(function (k) { g += '<text x="' + cx(k) + '" y="' + (CH.y1 + 18) + '" text-anchor="middle">' + k + '</text>'; });
    g += '<text x="' + ((CH.x0 + CH.x1) / 2) + '" y="' + (CH.y1 + 36) + '" text-anchor="middle">months since the team started</text>';
    g += '<path class="prm-b-ax" d="M' + CH.x0 + ' ' + CH.y0 + ' V' + CH.y1 + ' H' + CH.x1 + '"/>';
    PM_RET.forEach(function (r, i) {
      g += '<path id="' + P + 'm1-cv' + i + '" class="prm-b-cv prm-b-sv-' + r.c + '" pathLength="1" d="M' +
        r.v.map(function (v, k) { return cx(k) + ' ' + cy(v); }).join(' L') + '"/>' +
        '<text id="' + P + 'm1-cl' + i + '" class="prm-b-fade prm-b-lb prm-b-sv-' + r.c + '" x="' + (cx(8) + 9) + '" y="' + (cy(r.v[8]) + 4) + '">' + r.v[8] + '%</text>';
    });
    return '<svg class="prm-b-chart" width="500" height="310" viewBox="0 0 500 310" aria-hidden="true">' + g + '</svg>';
  };
  var funHtml = function () {
    return '<div class="hd">Signup funnel · last 30 days <span class="prm-b-fict">(fictional)</span></div>' +
      '<div class="prm-b-hb prm-b-hd2"><span>step</span><span></span><span>count</span><span>step rate</span><span>benchmark</span></div>' +
      PM_FUN.map(function (f, k) {
        return '<div id="' + P + 'm1-f' + k + '" class="prm-b-hb ' + (k === PM_LEAK_K ? 'red' : 'blue') + '"><span>' + f[0] + '</span>' +
          '<span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (100 * f[1] / PM_FUN[0][1]) + '%"></span></span>' +
          '<span class="prm-b-v">' + fmt(f[1]) + '</span>' +
          '<span class="prm-b-pill ' + (k ? (PM_LEAK[k] < 0 ? 'red' : 'green') : 'gray') + '">' + (k ? PM_RATE[k] + '%' : '—') + '</span>' +
          '<span class="prm-b-bm">' + (k ? '≥ ' + f[2] + '%' : '') + '</span></div>';
      }).join('');
  };
  var PM_ALL = ['m1-hd', 'm1-va', 'm1-ac', 'm1-vt', 'm1-at', 'm1-ns', 'm1-crit', 'm1-fun', 'm1-leak', 'm1-ret', 'm1-rs', 'm1-cm', 'm1-sum', 'm1-moral']
    .concat(keys('m1-in', 3));
  var pmRet = function (a, n) {
    range(2).forEach(function (i) { cls(a, 'm1-cv' + i + ' m1-cl' + i, 'prm-b-on', i < n); });
  };
  var pmTree = function (a, on) { range(3).forEach(function (k) { if (on) a.draw(pid('m1-w' + k)); else a.rm(pid('m1-w' + k), 'drawn'); }); };
  S.push({
    level: 'adv', id: 'product-metrics', title: 'Product Metrics (north star, funnels, retention)', pillar: 'Metrics', file: 'metrics.md',
    tag: 'Pick one <b>north star</b>, the inputs that move it, find the <b>leak</b> in the funnel and check that retention <b>flattens</b>.',
    code: pmCode.join('\n'),
    html: LL.svg(range(3).map(function (k) {
      return LL.wire(P + 'm1-w' + k, 'M 400 196 L ' + (140 + k * 260) + ' 252', {});
    }).join('')) +
      I('m1-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip blue hidden' }) +
      I('m1-va', 60, 78, '<div class="prm-b-k">Total sign-ups</div><div class="prm-b-big">' + fmt(PM_SIGN[4]) + '</div>' +
        '<div class="prm-b-sub"><span class="prm-b-up">▲ ' + PM_SIGN_CH + '%</span> this week — every week</div>' + spark(PM_SIGN, 296, 110), { w: 320, h: 230, cls: 'card gray prm-b-kpi hidden' }) +
      I('m1-ac', 420, 78, '<div class="prm-b-k">Weekly active planning teams</div><div class="prm-b-big">' + fmt(PM_WAT[4]) + '</div>' +
        '<div class="prm-b-sub"><span class="prm-b-dn">▼ ' + Math.abs(PM_WAT_CH) + '%</span> this week — falling for 4 weeks</div>' + spark(PM_WAT, 296, 110), { w: 320, h: 230, cls: 'card blue prm-b-kpi hidden' }) +
      I('m1-vt', 60, 324, '✗ vanity: looks great, decides nothing', { w: 320, cls: 'prm-b-tag red hidden' }) +
      I('m1-at', 420, 324, '✓ actionable: it can fall, so it warns', { w: 320, cls: 'prm-b-tag green hidden' }) +
      I('m1-ns', 220, 72, '<div class="prm-b-k">★ North star</div><div class="prm-b-big">' + fmt(PM_WAT[4]) + '</div>' +
        '<div class="prm-b-sub">weekly active planning teams · a team with ≥ 3 plan updates in the week</div>', { w: 360, h: 124, cls: 'card blue prm-b-ns hidden' }) +
      I('m1-crit', 40, 232, '<span class="chip green">✓ reflects value users get</span><span class="chip green">✓ leads to revenue</span>' +
        '<span class="chip green">✓ moves within weeks</span><span class="chip green">✓ teams can affect it</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      PM_IN.map(function (m, k) {
        return I('m1-in' + k, 30 + k * 260, 252, '<div class="prm-b-k">input ' + (k + 1) + '</div><div class="prm-b-big">' + m[1] + '</div><div class="prm-b-sub">' + m[0] + '</div>',
          { w: 220, h: 112, cls: 'card ' + m[2] + ' prm-b-in hidden' });
      }).join('') +
      I('m1-fun', 30, 62, funHtml(), { w: 740, cls: 'card gray prm-b-fun hidden' }) +
      I('m1-leak', 70, 340, 'Leak: 40% invite a teammate vs ≥ 55% benchmark → idea: invite inside the first plan', { w: 660, cls: 'prm-b-tag red hidden' }) +
      I('m1-ret', 24, 62, retSvg(), { w: 500, h: 310, cls: 'hidden' }) +
      I('m1-rs', 548, 70, '', { w: 222, cls: 'card gray hidden' }) +
      I('m1-cm', 90, 70, '', { w: 620, cls: 'card amber hidden' }) +
      I('m1-sum', 40, 300, '<span class="chip blue">★ one north star</span><span class="chip green">3 inputs teams own</span>' +
        '<span class="chip red">funnel → biggest leak</span><span class="chip purple">retention flattens?</span><span class="chip amber">+ counter-metrics</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('m1-moral', 'Measure the value users get — then find where it leaks'),
    steps: [
      { line: pmAt('# Vanity vs actionable', '✗ Total sign-ups', '✓ Rates'), say: 'PlanPal’s dashboard says sign-ups are up again. But a total that <b>only goes up</b> cannot warn you. Weekly active teams are falling.', run: function (a) {
        txt(a, 'm1-hd', 'Which number tells you something <b>new</b>?');
        paint(a, PM_ALL, 'm1-hd m1-va m1-ac m1-vt m1-at');
      }, wait: 3800 },
      { line: pmAt('# North star metric', 'One number', 'PlanPal:', '- Moves within'), say: 'A <b>north star</b> is one number for the value users get. For PlanPal: teams that actually plan together each week.', run: function (a) {
        txt(a, 'm1-hd', 'North star = the <b>value</b> users get, counted');
        pmTree(a, false);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-crit');
      }, wait: 3800 },
      { line: pmAt('# Input metrics', '- New teams', '- % of new', '- Plans finished'), say: 'Nobody can move the north star directly. Break it into <b>input metrics</b> that one team can own and change this quarter.', run: function (a) {
        txt(a, 'm1-hd', 'Input metrics: the levers under the north star');
        pmTree(a, true);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-in0 m1-in1 m1-in2');
      }, wait: 3800 },
      { line: pmAt('# Funnel', 'Step rate'), say: 'Follow new teams through the <b>funnel</b>. The step rate is each step divided by the step before it.', run: function (a) {
        pmTree(a, false);
        a.rm(pid(keys('m1-f', 5)), 'prm-b-leak');
        paint(a, PM_ALL, 'm1-fun');
      }, wait: 3800 },
      { line: pmAt('- Compare each step', '- Fix the biggest'), say: 'The website step looks lowest, but 24% is normal there. Against its benchmark, the <b>invite</b> step is the real leak.', run: function (a) {
        a.rm(pid(keys('m1-f', 5)), 'prm-b-leak'); a.add(pid('m1-f' + PM_LEAK_K), 'prm-b-leak');
        paint(a, PM_ALL, 'm1-fun m1-leak');
      }, wait: 4200 },
      { line: pmAt('# Retention', '- Cohort =', '- Curve to zero'), say: 'Now <b>retention</b>: of the teams that started in March, how many are still active each month? This curve slides towards zero.', run: function (a) {
        pmRet(a, 1);
        txt(a, 'm1-rs', '<div class="hd">Cohort view</div><div class="prm-b-li red">March: <b>' + PM_RET[0].v[8] + '%</b> left after 8 months</div>' +
          '<div class="prm-b-li">A leaky bucket: growth must refill it forever.</div>');
        paint(a, PM_ALL, 'm1-ret m1-rs');
      }, wait: 3800 },
      { line: pmAt('- Flat tail'), say: 'After the new onboarding, the June cohort <b>flattens</b> at about a third. A flat tail means a core of teams keeps getting value.', run: function (a) {
        pmRet(a, 2);
        txt(a, 'm1-rs', '<div class="hd">Cohort view</div><div class="prm-b-li red">March: <b>' + PM_RET[0].v[8] + '%</b> after 8 months</div>' +
          '<div class="prm-b-li green">June: <b>' + PM_RET[1].v[8] + '%</b> — and flat since month 5</div>' +
          '<div class="prm-b-li">Compare cohorts, not one blended average.</div>');
        paint(a, PM_ALL, 'm1-ret m1-rs');
      }, wait: 4000 },
      { line: pmAt('# Pair with counter', '- Support tickets'), say: 'Any number can be pushed the wrong way. Pair the north star with <b>counter-metrics</b> that catch the damage.', run: function (a) {
        txt(a, 'm1-cm', '<div class="hd">Push invites up… and watch what it costs</div>' +
          '<div class="prm-b-li blue">★ Invite rate <b>38% → 47%</b> after daily reminder emails</div>' +
          '<div class="prm-b-li prm-b-no">Counter: email unsubscribes <b>1.1% → 3.9%</b></div>' +
          '<div class="prm-b-li prm-b-warn">Counter: support tickets per 100 teams <b>2.0 → 2.1</b></div>' +
          '<div class="prm-b-li">Decision: keep the in-plan invite, drop the daily emails.</div>' +
          '<div class="prm-b-fict" style="margin-top:6px">all figures fictional</div>');
        paint(a, PM_ALL, 'm1-cm');
      }, wait: 4200 },
      { line: pmAt('# North star metric', '# Pair with counter'), say: 'One north star, inputs a team can own, a funnel to find the leak, cohorts to check it lasts — and counter-metrics to stay honest.', run: function (a) {
        txt(a, 'm1-hd', 'A small, honest <b>metric system</b>');
        pmTree(a, true);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-sum m1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Experiments for PMs ======================= */
  var exCode = [
    '# Start with a decision, not a test',
    'Question: ship the onboarding checklist?',
    '',
    '# Write the hypothesis first',
    'If we …, then … will rise, because …',
    '',
    '# One primary metric, chosen up front',
    '- New teams with a first plan in 7 days',
    '',
    '# Guardrails: must not get worse',
    '- Page load time · support tickets',
    '',
    '# Plan the run before you start',
    '- Size it from the smallest lift worth it',
    '- Whole weeks; no stopping early on a peek',
    '',
    '# Read the result',
    '- The lift and its range, not just “won”',
    '- Then check every guardrail',
    '',
    '# Decide with a table agreed in advance',
    'Ship · Iterate · Stop',
    '',
    '# Traps',
    '✗ Fishing through segments for a win',
    '✗ Novelty: week-one lifts often fade'
  ];
  var exAt = finder('experiments-pm', exCode);
  /* plan: base rate, smallest lift worth it, 95% confidence and 80% power (z values) */
  var EX_P = 0.33, EX_MDE = 0.03, EX_ZA = 1.96, EX_ZB = 0.84;
  var EX_N = Math.ceil(Math.pow(EX_ZA + EX_ZB, 2) * (EX_P * (1 - EX_P) + (EX_P + EX_MDE) * (1 - EX_P - EX_MDE)) / (EX_MDE * EX_MDE));
  if (EX_N < 3800 || EX_N > 4000) throw new Error('experiments-pm: sample size ' + EX_N);
  var EX_PER = 4000;   /* teams per group actually used (rounded up) */
  /* results (fictional) */
  var EX_C = 1320, EX_V = 1440;
  var ex_pc = EX_C / EX_PER, ex_pv = EX_V / EX_PER;
  var EX_LIFT = Math.round(1000 * (ex_pv - ex_pc)) / 10;
  var ex_se = Math.sqrt(ex_pc * (1 - ex_pc) / EX_PER + ex_pv * (1 - ex_pv) / EX_PER);
  var EX_LO = Math.round(1000 * (ex_pv - ex_pc - EX_ZA * ex_se)) / 10, EX_HI = Math.round(1000 * (ex_pv - ex_pc + EX_ZA * ex_se)) / 10;
  if (EX_LIFT !== 3 || EX_LO !== 0.9 || EX_HI !== 5.1) throw new Error('experiments-pm: result data');
  /* guardrails: [name, control, variant, unit, allowed worsening, kind 'abs' | 'rel'] */
  var EX_GR = [['Page load time (p75)', 1.8, 2.6, ' s', 0.3, 'abs'], ['Support tickets / 1k teams', 12.0, 12.4, '', 0.10, 'rel']];
  var EX_GR_OK = EX_GR.map(function (g) { return g[5] === 'abs' ? g[2] - g[1] <= g[4] + 1e-9 : (g[2] - g[1]) / g[1] <= g[4] + 1e-9; });
  if (EX_GR_OK.join() !== 'false,true') throw new Error('experiments-pm: guardrail data');
  /* decision table row: 0 ship, 1 iterate, 2 stop */
  var EX_ROW = EX_LO > 0 ? (EX_GR_OK.every(Boolean) ? 0 : 1) : 2;
  if (EX_ROW !== 1) throw new Error('experiments-pm: decision');
  /* traps: 20 segments at a 5% false-positive rate */
  var EX_SEG = 20, EX_FP = Math.round(100 * (1 - Math.pow(0.95, EX_SEG)));
  if (EX_FP !== 64) throw new Error('experiments-pm: segments');
  var EX_NOV = [6.1, 2.4];   /* lift in week 1 and week 2 of a different, older test (pts) */

  var exBrief = function (n) {
    var rows = [
      ['Primary', 'new teams with a first plan in 7 days · now ' + Math.round(EX_P * 100) + '%', 'blue'],
      ['Guardrails', 'page load ≤ +0.3 s · support tickets ≤ +10%', 'amber'],
      ['Worth it', 'smallest lift we care about: +' + EX_MDE * 100 + ' points', 'purple'],
      ['Sample', '≈ ' + fmt(EX_N) + ' → ' + fmt(EX_PER) + ' new teams per group', 'purple'],
      ['Run', '14 days = 2 whole weeks, decided before the start', 'purple']
    ];
    return '<div class="hd">Experiment brief · onboarding checklist</div>' + rows.slice(0, n).map(function (r) {
      return '<div class="prm-b-li ' + r[2] + '"><b>' + r[0] + ':</b> ' + r[1] + '</div>';
    }).join('');
  };
  var dots = function (c) { return '<div class="prm-b-dots ' + c + '">' + range(30).map(function () { return '<i></i>'; }).join('') + '</div>'; };
  var lineSvg = function () {
    /* number line −2 … +7 points */
    var x = function (v) { return Math.round(30 + (v + 2) * 48); };
    var g = '<path class="prm-b-ax" d="M30 40 H462"/>';
    [-2, 0, 2, 4, 6].forEach(function (v) { g += '<path class="prm-b-ax" d="M' + x(v) + ' 35 V45"/><text x="' + x(v) + '" y="62" text-anchor="middle">' + (v > 0 ? '+' : '') + v + '</text>'; });
    g += '<path class="prm-b-gr" d="M' + x(0) + ' 8 V48" style="stroke-dasharray:4 3"/>';
    g += '<path class="prm-b-sv-green" d="M' + x(EX_LO) + ' 24 H' + x(EX_HI) + '" style="stroke-width:8;stroke-linecap:round;opacity:.55"/>';
    g += '<circle class="prm-b-sv-green" cx="' + x(EX_LIFT) + '" cy="24" r="7"/>';
    g += '<text class="prm-b-lb prm-b-sv-green" x="' + x(EX_LIFT) + '" y="12" text-anchor="middle">+' + EX_LIFT.toFixed(1) + ' pts (' + '+' + EX_LO + ' to +' + EX_HI + ')</text>';
    return '<svg class="prm-b-chart" width="480" height="70" viewBox="0 0 480 70" aria-hidden="true">' + g + '</svg>';
  };
  var EX_ALL = ['m2-hd', 'm2-mina', 'm2-leo', 'm2-bm', 'm2-mock', 'm2-hyp', 'm2-bad', 'm2-brief', 'm2-split', 'm2-cal',
    'm2-res', 'm2-gr', 'm2-dec', 'm2-bd', 'm2-t1', 'm2-t2', 'm2-moral'];
  var exDec = function (hi) {
    var rows = [['Primary wins, all guardrails OK', 'Ship', 'green'], ['Primary wins, a guardrail breaks', 'Iterate: fix, re-test', 'amber'], ['No clear win', 'Stop, keep the learning', 'gray']];
    return '<div class="hd">Decision table · agreed before the test</div><table class="prm-b-tbl"><tr><th>if…</th><th>then…</th></tr>' +
      rows.map(function (r, k) { return '<tr class="' + (k === hi ? 'prm-b-hi ' + r[2] : '') + '"><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td></tr>'; }).join('') + '</table>';
  };
  S.push({
    level: 'adv', id: 'experiments-pm', title: 'Experiments for PMs', pillar: 'Experiments', file: 'experiment-brief.md',
    tag: 'A test is for a <b>decision</b>: hypothesis, one primary metric, guardrails, a fixed plan — and a decision table written <b>before</b> the data.',
    code: exCode.join('\n'),
    html: I('m2-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip purple hidden' }) +
      fig('m2-mina', 70, 262, 'Mina', 'product manager', 'blue') +
      fig('m2-leo', 210, 262, 'Leo', 'designer', 'purple') +
      bub('m2-bm', 40, 150, 340, 'bl', 'blue') +
      I('m2-mock', 480, 70, '<div class="hd">Welcome to PlanPal 👋</div>' +
        '<div class="prm-b-li green">✓ ① Create your first plan</div><div class="prm-b-li">② Invite a teammate</div><div class="prm-b-li">③ Set a weekly review</div>' +
        '<div class="prm-b-sub" style="margin-top:10px">new: a 3-step checklist for new teams</div>', { w: 270, h: 250, cls: 'prm-b-mock hidden' }) +
      I('m2-hyp', 40, 66, '<div class="hd">Hypothesis</div>' +
        '<div class="prm-b-hr"><b>If</b><span>we show new teams a 3-step checklist,</span></div>' +
        '<div class="prm-b-hr"><b>then</b><span>more of them create a first plan within 7 days,</span></div>' +
        '<div class="prm-b-hr"><b>because</b><span>interviews showed new teams don’t know what to do first.</span></div>', { w: 720, cls: 'card purple prm-b-hyp hidden' }) +
      I('m2-bad', 140, 270, '✗ “Let’s try it and see what happens” — that is not a hypothesis', { w: 520, cls: 'prm-b-tag red hidden' }) +
      I('m2-brief', 30, 62, '', { w: 460, cls: 'card gray hidden' }) +
      I('m2-split', 512, 62, '<div class="hd">Random 50 / 50 split</div><div class="prm-b-k">A · control</div>' + dots('gray') +
        '<div class="prm-b-k">B · checklist</div>' + dots('blue'), { w: 258, cls: 'card gray hidden' }) +
      I('m2-cal', 512, 62, '<div class="hd">14 days, then decide</div><div class="prm-b-cal">' + range(14).map(function (k) {
        return '<i class="' + (k === 3 ? 'prm-b-pk' : '') + '">' + (k + 1) + '</i>';
      }).join('') + '</div><div class="prm-b-li prm-b-no" style="margin-top:10px">✗ day 4 “looks great!” — keep going</div>' +
        '<div class="prm-b-li">Weekdays and weekends behave differently: run whole weeks.</div>', { w: 258, cls: 'card gray hidden' }) +
      I('m2-res', 40, 54, '<div class="hd">Primary metric · first plan within 7 days</div>' +
        '<div class="prm-b-hb gray"><span>A · control</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (ex_pc * 200) + '%"></span></span><span class="prm-b-v">' + (ex_pc * 100).toFixed(1) + '%</span></div>' +
        '<div class="prm-b-hb blue"><span>B · checklist</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (ex_pv * 200) + '%"></span></span><span class="prm-b-v">' + (ex_pv * 100).toFixed(1) + '%</span></div>' +
        '<div style="display:flex;align-items:center;gap:14px;margin-top:6px"><span class="prm-b-sub" style="width:200px">lift and its 95% range (points); the range is above 0</span>' + lineSvg() + '</div>', { w: 720, cls: 'card blue hidden' }) +
      I('m2-gr', 40, 262, '<div class="hd">Guardrails</div><table class="prm-b-tbl"><tr><th>metric</th><th class="prm-b-n">A</th><th class="prm-b-n">B</th><th>limit</th><th></th></tr>' +
        EX_GR.map(function (g, k) {
          return '<tr class="' + (EX_GR_OK[k] ? '' : 'prm-b-bad') + '"><td>' + g[0] + '</td><td class="prm-b-n">' + g[1].toFixed(1) + g[3] + '</td><td class="prm-b-n">' + g[2].toFixed(1) + g[3] +
            '</td><td>' + (g[5] === 'abs' ? '≤ +' + g[4] + g[3] : '≤ +' + g[4] * 100 + '%') + '</td><td class="' + (EX_GR_OK[k] ? 'prm-b-ok">✓ OK' : 'prm-b-x">✗ broken') + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card amber hidden' }) +
      I('m2-dec', 30, 70, exDec(EX_ROW), { w: 480, cls: 'card gray hidden' }) +
      bub('m2-bd', 540, 150, 236, 'br', 'blue') +
      I('m2-t1', 40, 70, '<div class="hd">Fishing through segments</div><div class="prm-b-seg">' + range(EX_SEG).map(function (k) {
        return '<i class="' + (k === 13 ? 'prm-b-lucky' : '') + '"></i>';
      }).join('') + '</div><div class="prm-b-li">Slice the result ' + EX_SEG + ' ways and the chance of at least one false “win” is about <b>' + EX_FP + '%</b>.</div>' +
        '<div class="prm-b-li">Name the one or two segments you care about <b>before</b> the test.</div>', { w: 350, cls: 'card amber hidden' }) +
      I('m2-t2', 410, 70, '<div class="hd">Novelty fades</div>' +
        '<div class="prm-b-hb amber"><span>week 1 lift</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + EX_NOV[0] * 14 + '%"></span></span><span class="prm-b-v">+' + EX_NOV[0] + ' pts</span></div>' +
        '<div class="prm-b-hb amber"><span>week 2 lift</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + EX_NOV[1] * 14 + '%"></span></span><span class="prm-b-v">+' + EX_NOV[1] + ' pts</span></div>' +
        '<div class="prm-b-li">New things get clicked because they are new. Judge on the whole run.</div><div class="prm-b-fict">another test · fictional</div>', { w: 350, cls: 'card amber hidden' }) +
      moral('m2-moral', 'Decide what would change your mind — before you look'),
    steps: [
      { line: exAt('# Start with a decision', 'Question:'), say: 'Leo designed an onboarding checklist. Mina’s real question is a <b>decision</b>: should PlanPal ship it to every new team?', run: function (a) {
        txt(a, 'm2-bm', 'Should we ship this to every new team? <small>What result would change our mind?</small>');
        mood(a, 'm2-mina m2-leo', 'hap');
        a.move(pid('m2-mina'), 70, 262);
        paint(a, EX_ALL, 'm2-mina m2-leo m2-bm m2-mock');
      }, wait: 3800 },
      { line: exAt('# Write the hypothesis', 'If we'), say: 'Write the <b>hypothesis</b> first: the change, the metric you expect to move, and why — ideally from discovery evidence.', run: function (a) {
        paint(a, EX_ALL, 'm2-hyp m2-bad');
      }, wait: 4000 },
      { line: exAt('# One primary metric', '- New teams with'), say: 'Pick <b>one primary metric</b> before the start. Teams are split at random, so the only planned difference is the checklist.', run: function (a) {
        txt(a, 'm2-brief', exBrief(1));
        paint(a, EX_ALL, 'm2-brief m2-split');
      }, wait: 3800 },
      { line: exAt('# Guardrails', '- Page load'), say: '<b>Guardrails</b> are metrics that must not get worse, even if the primary one wins: speed, support load, unsubscribes.', run: function (a) {
        txt(a, 'm2-brief', exBrief(2));
        paint(a, EX_ALL, 'm2-brief m2-split');
      }, wait: 3800 },
      { line: exAt('# Plan the run', '- Size it', '- Whole weeks'), say: 'Size the test from the <b>smallest lift worth shipping</b> (+3 points): about 4,000 teams per group, two whole weeks. Then no peeking.', run: function (a) {
        txt(a, 'm2-brief', exBrief(5));
        paint(a, EX_ALL, 'm2-brief m2-cal');
      }, wait: 4400 },
      { line: exAt('# Read the result', '- The lift'), say: 'Result: 33.0% → 36.0%, a lift of <b>+3.0 points</b>. The 95% range, +0.9 to +5.1, stays above zero — so it is probably real.', run: function (a) {
        paint(a, EX_ALL, 'm2-res');
      }, wait: 4200 },
      { line: exAt('- Then check every guardrail'), say: 'But a guardrail broke: the checklist made the first screen <b>0.8 s slower</b>, far over the +0.3 s limit. Tickets are fine.', run: function (a) {
        paint(a, EX_ALL, 'm2-res m2-gr');
      }, wait: 4200 },
      { line: exAt('# Decide with a table', 'Ship · Iterate'), say: 'The table was agreed in advance, so nobody argues now: a win with a broken guardrail means <b>iterate</b> — fix the speed, re-test.', run: function (a) {
        txt(a, 'm2-bd', 'Load the checklist after the page, then a one-week re-test on speed. <small>No debate about what “good” means.</small>');
        mood(a, 'm2-mina', 'hap');
        paint(a, EX_ALL, 'm2-dec m2-mina m2-bd');
        a.move(pid('m2-mina'), 640, 262);
      }, wait: 4200 },
      { line: exAt('# Traps', '✗ Fishing', '✗ Novelty'), say: 'Two traps: slicing results until some segment “wins” (20 slices → about a 64% chance of a fluke), and <b>novelty</b> lifts that fade.', run: function (a) {
        a.move(pid('m2-mina'), 70, 262);
        paint(a, EX_ALL, 'm2-t1 m2-t2 m2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Pricing & packaging ======================= */
  var prCode = [
    '# Price sits between three anchors',
    'Cost to serve < price < value to customer',
    '- Alternatives set what feels fair',
    '',
    '# Pick a value metric',
    'Charge for the unit that grows with value',
    '- PlanPal: active members per month',
    '',
    '# Package: good · better · best',
    '- Free: try it with a small team',
    '- Team: the core product',
    '- Business: control, admin, scale',
    '',
    '# Fences: why someone moves up',
    '- Limits and features one segment needs',
    '',
    '# Do the revenue maths',
    'MRR = accounts × members × price',
    '- Break-even churn for a price rise',
    '',
    '# Change prices with care',
    '- New customers first; old prices stay a bit',
    '- Tell people early and explain why'
  ];
  var prAt = finder('pricing-packaging', prCode);
  /* anchors, $ per active member per month (fictional) */
  var PR_A = [['cost to serve', 1.5, 'gray'], ['alternatives', 6, 'amber'], ['value to customer', 30, 'green']];
  var PR_ZONE = [6, 15];   /* a fair price zone: from the alternative to half the value */
  if (!(PR_A[0][1] < PR_ZONE[0] && PR_ZONE[1] <= PR_A[2][1] / 2)) throw new Error('pricing-packaging: anchors');
  /* value metric options: [name, grows with value, easy to predict, fair to small teams] */
  var PR_VM = [['Flat fee per company', 0, 1, 0], ['Per seat (every invited user)', 1, 1, 0], ['Per active member', 1, 1, 1], ['Per plan created', 1, 0, 0]];
  var PR_VS = PR_VM.map(function (r) { return r[1] + r[2] + r[3]; });
  var PR_BEST = PR_VS.indexOf(Math.max.apply(null, PR_VS));
  if (PR_BEST !== 2 || PR_VS.filter(function (s) { return s === 3; }).length !== 1) throw new Error('pricing-packaging: value metric');
  /* tiers: [name, price, unit, features[], fence index list, persona, tone] */
  var PR_T = [
    ['Free', 0, 'up to 5 members', ['Up to 5 members', '3 projects', '30 days of history'], [0, 1], 'Kai · 4-person design studio', 'gray'],
    ['Team', 8, 'per active member / month', ['Unlimited projects', 'Full history', 'Calendar & chat integrations'], [], 'Noor · 25-person agency', 'blue'],
    ['Business', 15, 'per active member / month', ['Everything in Team', 'Single sign-on, admin roles', 'Audit log, priority support'], [1, 2], 'Ines · ops at a 300-person firm', 'purple']
  ];
  /* customer mix: [tier index, paying accounts, avg active members] */
  var PR_MIX = [[1, 800, 5], [2, 60, 20]];
  var PR_MRR = PR_MIX.map(function (m) { return m[1] * m[2] * PR_T[m[0]][1]; });
  var PR_TOT = sum(PR_MRR), PR_ACC = sum(PR_MIX.map(function (m) { return m[1]; }));
  var PR_ARPA = Math.round(PR_TOT / PR_ACC);
  if (PR_MRR.join() !== '32000,18000' || PR_TOT !== 50000 || PR_ARPA !== 58) throw new Error('pricing-packaging: revenue');
  /* price rise on Team: $8 → $10 */
  var PR_NEW = 10, PR_LOSS = 0.10;
  var PR_ALL_STAY = PR_MIX[0][1] * PR_MIX[0][2] * PR_NEW;
  var PR_SOME_LEAVE = Math.round(PR_MIX[0][1] * (1 - PR_LOSS)) * PR_MIX[0][2] * PR_NEW;
  var PR_BE = Math.round(100 * (1 - PR_T[1][1] / PR_NEW));
  if (PR_ALL_STAY !== 40000 || PR_SOME_LEAVE !== 36000 || PR_BE !== 20) throw new Error('pricing-packaging: price rise');

  var lineHtml = function () {
    var x = function (v) { return Math.round(40 + v * 20); };   /* $0 … $32 → 40 … 680 */
    var g = '<rect class="prm-b-zone" x="' + x(PR_ZONE[0]) + '" y="40" width="' + (x(PR_ZONE[1]) - x(PR_ZONE[0])) + '" height="44" rx="6"/>';
    g += '<text class="prm-b-lb prm-b-sv-green" x="' + ((x(PR_ZONE[0]) + x(PR_ZONE[1])) / 2) + '" y="32" text-anchor="middle">price zone $' + PR_ZONE[0] + '–$' + PR_ZONE[1] + '</text>';
    g += '<path class="prm-b-ax" d="M40 62 H680"/>';
    [0, 5, 10, 15, 20, 25, 30].forEach(function (v) { g += '<path class="prm-b-ax" d="M' + x(v) + ' 57 V67"/><text x="' + x(v) + '" y="104" text-anchor="middle">$' + v + '</text>'; });
    PR_A.forEach(function (p, k) {
      g += '<circle class="prm-b-sv-' + p[2] + '" cx="' + x(p[1]) + '" cy="62" r="9"/>' +
        '<text class="prm-b-lb prm-b-sv-' + p[2] + '" x="' + x(p[1]) + '" y="' + (k === 1 ? 134 : 134) + '" text-anchor="middle">' + p[0] + '</text>' +
        '<text x="' + x(p[1]) + '" y="150" text-anchor="middle">$' + p[1] + '</text>';
    });
    return '<svg class="prm-b-chart" width="720" height="160" viewBox="0 0 720 160" aria-hidden="true">' + g + '</svg>';
  };
  var tierHtml = function (t, fences) {
    return '<div class="prm-b-k">' + t[0] + '</div><div class="prm-b-big">$' + t[1] + '</div><div class="prm-b-sub">' + t[2] + '</div>' +
      t[3].map(function (f, k) { return '<div class="prm-b-li' + (fences && t[4].indexOf(k) >= 0 ? ' prm-b-fence' : '') + '">' + f + '</div>'; }).join('');
  };
  var PR_ALL = ['m3-hd', 'm3-line', 'm3-ln', 'm3-vm', 'm3-rev', 'm3-arpa', 'm3-rise', 'm3-tl', 'm3-watch', 'm3-moral']
    .concat(keys('m3-t', 3), keys('m3-p', 3));
  var prTiers = function (a, fences) { PR_T.forEach(function (t, k) { txt(a, 'm3-t' + k, tierHtml(t, fences)); }); };
  S.push({
    level: 'adv', id: 'pricing-packaging', title: 'Pricing & Packaging', pillar: 'Pricing', file: 'pricing.md',
    tag: 'Price between <b>cost</b> and <b>value</b>, charge for a value metric, package good–better–best with clear <b>fences</b>, and do the maths before you change it.',
    code: prCode.join('\n'),
    html: I('m3-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip green hidden' }) +
      I('m3-line', 40, 92, lineHtml(), { w: 720, h: 160, cls: 'hidden' }) +
      I('m3-ln', 50, 282, 'Fictional figures · $ per active member per month · value = time saved × hourly cost', { w: 700, cls: 'prm-b-tag gray hidden' }) +
      I('m3-vm', 40, 66, '<div class="hd">Which unit should the price follow?</div><table class="prm-b-tbl"><tr><th>value metric</th><th>grows with value</th><th>easy to predict</th><th>fair to small teams</th><th class="prm-b-n">score</th></tr>' +
        PR_VM.map(function (r, k) {
          var m = function (v) { return v ? '<span class="prm-b-ok">✓</span>' : '<span class="prm-b-x">✗</span>'; };
          return '<tr class="' + (k === PR_BEST ? 'prm-b-hi green' : '') + '"><td>' + r[0] + '</td><td>' + m(r[1]) + '</td><td>' + m(r[2]) + '</td><td>' + m(r[3]) + '</td><td class="prm-b-n">' + PR_VS[k] + ' / 3</td></tr>';
        }).join('') + '</table><div class="prm-b-sub" style="margin-top:8px">Active members: a team that grows and uses PlanPal more pays more; quiet seats cost nothing.</div>', { w: 720, cls: 'card gray hidden' }) +
      PR_T.map(function (t, k) {
        return I('m3-t' + k, 40 + k * 250, 58, tierHtml(t, false), { w: 220, h: 200, cls: 'card ' + t[6] + ' prm-b-tier hidden' }) +
          I('m3-p' + k, 40 + k * 250, 272, t[5], { w: 220, cls: 'prm-b-tag ' + t[6] + ' hidden' });
      }).join('') +
      I('m3-rev', 40, 66, '<div class="hd">Monthly recurring revenue (MRR)</div><table class="prm-b-tbl"><tr><th>tier</th><th class="prm-b-n">accounts</th><th class="prm-b-n">members</th><th class="prm-b-n">price</th><th class="prm-b-n">MRR</th></tr>' +
        '<tr><td>Free</td><td class="prm-b-n">3,000</td><td class="prm-b-n">≤ 5</td><td class="prm-b-n">$0</td><td class="prm-b-n">$0</td></tr>' +
        PR_MIX.map(function (m, k) {
          return '<tr><td>' + PR_T[m[0]][0] + '</td><td class="prm-b-n">' + fmt(m[1]) + '</td><td class="prm-b-n">' + m[2] + '</td><td class="prm-b-n">$' + PR_T[m[0]][1] + '</td><td class="prm-b-n">$' + fmt(PR_MRR[k]) + '</td></tr>';
        }).join('') + '<tr class="prm-b-tot"><td>Total</td><td class="prm-b-n">' + fmt(PR_ACC) + ' paying</td><td></td><td></td><td class="prm-b-n">$' + fmt(PR_TOT) + '</td></tr></table>', { w: 470, cls: 'card blue hidden' }) +
      I('m3-arpa', 534, 66, '<div class="prm-b-k">ARPA</div><div class="prm-b-big">$' + PR_ARPA + '</div><div class="prm-b-sub">average revenue per paying account = $' + fmt(PR_TOT) + ' ÷ ' + PR_ACC + '</div>' +
        '<div class="prm-b-li" style="margin-top:8px">Business is ' + Math.round(100 * PR_MIX[1][1] / PR_ACC) + '% of paying accounts but ' + Math.round(100 * PR_MRR[1] / PR_TOT) + '% of MRR.</div>', { w: 226, cls: 'card purple hidden' }) +
      I('m3-rise', 40, 66, '<div class="hd">Raise Team from $' + PR_T[1][1] + ' to $' + PR_NEW + '? (800 accounts × 5 members)</div>' +
        [['today · $' + PR_T[1][1], PR_MRR[0], 'gray'], ['$' + PR_NEW + ', nobody leaves', PR_ALL_STAY, 'green'], ['$' + PR_NEW + ', 10% leave', PR_SOME_LEAVE, 'blue']].map(function (r) {
          return '<div class="prm-b-hb ' + r[2] + '"><span>' + r[0] + '</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (r[1] / 420) + '%"></span></span><span class="prm-b-v">$' + fmt(r[1]) + '</span></div>';
        }).join('') +
        '<div class="prm-b-li amber" style="margin-top:10px"><b>Break-even:</b> revenue only falls if more than 1 − ' + PR_T[1][1] + '/' + PR_NEW + ' = <b>' + PR_BE + '%</b> of Team accounts leave.</div>' +
        '<div class="prm-b-li">Leaving is not the only risk: fewer new sign-ups and angry long-time customers count too.</div>', { w: 720, cls: 'card gray hidden' }) +
      I('m3-tl', 40, 70, '<div class="hd">Rolling out a new price</div><div class="prm-b-tl">' +
        '<div class="blue"><b>Day 0</b>new customers see the new price</div>' +
        '<div class="purple"><b>Day 0</b>email existing customers: what changes, when, and why</div>' +
        '<div class="amber"><b>Day 60</b>existing customers move — or keep the old price for 6 months</div>' +
        '<div class="green"><b>Day 90</b>review: conversion, downgrades, churn, win rate</div></div>', { w: 720, cls: 'card gray hidden' }) +
      I('m3-watch', 140, 262, 'Decoy tiers and anchoring are covered in the Behaviour track', { w: 520, cls: 'prm-b-tag gray hidden' }) +
      moral('m3-moral', 'Price follows value — package so each customer finds their tier'),
    steps: [
      { line: prAt('# Price sits', 'Cost to serve', '- Alternatives'), say: 'A price lives between three anchors: <b>cost</b> to serve (the floor), <b>alternatives</b> (what feels fair) and <b>value</b> to the customer (the ceiling).', run: function (a) {
        txt(a, 'm3-hd', 'Floor, fairness, ceiling');
        paint(a, PR_ALL, 'm3-hd m3-line m3-ln');
      }, wait: 4200 },
      { line: prAt('# Pick a value metric', 'Charge for the unit', '- PlanPal:'), say: 'Next, the <b>value metric</b>: the unit the price follows. It should grow with value, be easy to predict and be fair to small teams.', run: function (a) {
        paint(a, PR_ALL, 'm3-vm');
      }, wait: 4200 },
      { line: prAt('# Package', '- Free:', '- Team:', '- Business:'), say: '<b>Packaging</b> groups features into tiers. Good–better–best: Free to try, Team for the core product, Business for control and scale.', run: function (a) {
        prTiers(a, false);
        paint(a, PR_ALL, 'm3-t0 m3-t1 m3-t2');
      }, wait: 4000 },
      { line: prAt('# Fences', '- Limits and features'), say: '<b>Fences</b> make people move up: Free stops at 5 members; Business holds what only larger companies need, like single sign-on and audit logs.', run: function (a) {
        prTiers(a, true);
        paint(a, PR_ALL, 'm3-t0 m3-t1 m3-t2 m3-p0 m3-p1 m3-p2');
      }, wait: 4400 },
      { line: prAt('# Do the revenue maths', 'MRR ='), say: 'Do the maths: 800 Team accounts and 60 Business accounts give <b>$50,000</b> a month. Business is small in count but big in revenue.', run: function (a) {
        paint(a, PR_ALL, 'm3-rev m3-arpa');
      }, wait: 4200 },
      { line: prAt('- Break-even churn'), say: 'Raise Team to $10? Even if 10% leave, revenue rises to $36,000. It only falls if more than <b>20%</b> leave — the break-even churn.', run: function (a) {
        paint(a, PR_ALL, 'm3-rise');
      }, wait: 4400 },
      { line: prAt('# Change prices with care', '- New customers first', '- Tell people early'), say: 'Change prices with care: new customers first, early and honest notice, and often a grace period for existing customers.', run: function (a) {
        paint(a, PR_ALL, 'm3-tl m3-watch');
      }, wait: 4200 },
      { line: prAt('# Pick a value metric', '# Package', '# Fences'), say: 'Pricing is a product decision, not a number picked at the end. Value metric, tiers and fences shape who buys and how they grow.', run: function (a) {
        txt(a, 'm3-hd', 'Value metric · tiers · fences · maths');
        prTiers(a, true);
        paint(a, PR_ALL, 'm3-hd m3-t0 m3-t1 m3-t2 m3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-metrics': {
      facts: [
        ['North star metric', 'one number that counts the value customers get and that tends to lead revenue; the team pairs it with a few input metrics'],
        ['Input metrics', 'the levers under the north star (activation, engagement depth, frequency) that one team can move in a quarter'],
        ['Activation', 'the first moment a new user gets real value (here: a first plan with a teammate); often the best place to invest early'],
        ['Cohort', 'users who started in the same period; compare cohorts to see whether product changes improved retention'],
        ['Flattening curve', 'a retention curve that levels off above zero is a common sign that a core group gets lasting value']
      ],
      pitfalls: [
        'Celebrating cumulative totals (sign-ups, downloads) that can never go down.',
        'Choosing a north star nobody on the team can influence, or one that is really revenue in disguise.',
        'Blending all users into one retention average and hiding that new cohorts are worse.',
        'Pushing one metric without counter-metrics (spam to lift invites).'
      ],
      uses: [
        'A one-page metric tree for your product: north star, 3–4 inputs, owners and counter-metrics.',
        'A monthly funnel review that compares step rates with your own history and benchmarks.',
        'A cohort table in every quarterly review, newest cohorts at the bottom.'
      ],
      interview: [
        { q: 'How would you choose a north star for a team calendar app?', a: 'Pick a count of real value delivered that moves within weeks — e.g. weekly teams with shared events attended — check that it leads revenue, break it into inputs, and pair it with counter-metrics.' },
        { q: 'Sign-ups are up 20% but revenue is flat. What do you look at?', a: 'The funnel after sign-up (activation and step rates), cohort retention for new users, and the mix of who is signing up.' }
      ]
    },
    'experiments-pm': {
      facts: [
        ['Hypothesis', '“If we change X, then metric Y will rise, because Z” — Z should come from discovery evidence'],
        ['Primary metric', 'the single metric that decides the test, chosen before it starts'],
        ['Guardrail metrics', 'metrics that must not get worse (speed, errors, support load, unsubscribes, revenue)'],
        ['Minimum detectable effect', 'the smallest lift worth shipping; it sets the sample size and run length'],
        ['Statistics', 'how intervals and sample sizes are calculated is covered in the Data Science A/B Test Analysis lesson; this lesson is the PM side']
      ],
      pitfalls: [
        'Stopping the test the first day it looks good (peeking).',
        'Changing the primary metric after seeing the data.',
        'Searching many segments until one “wins”.',
        'Testing changes too small to matter, or running tests where a simple decision would do.'
      ],
      uses: [
        'Onboarding, pricing-page layout, notification timing, recommendation changes.',
        'Not every decision needs a test: low-traffic products, one-way doors and obvious fixes often do better with qualitative evidence and a staged rollout.'
      ],
      interview: [
        { q: 'Your test wins on the primary metric but support tickets rise 15%. What now?', a: 'Follow the pre-agreed decision table: a broken guardrail means do not ship as is. Find why tickets rose, fix it, and re-test or roll out carefully.' },
        { q: 'A stakeholder wants to stop a test on day 3 because it looks great. What do you say?', a: 'Early results swing a lot; we sized the test for two full weeks. Stopping early raises the chance of a false win. We will decide on day 14 as agreed.' }
      ]
    },
    'pricing-packaging': {
      facts: [
        ['Value-based pricing', 'set price from the value customers get and their alternatives; cost is only the floor'],
        ['Value metric', 'the unit you charge for (seats, active users, usage, projects); it should grow as customers get more value'],
        ['Good–better–best', 'three tiers aimed at clearly different segments; the middle one is often the default choice'],
        ['Fences', 'limits or features that separate tiers so each segment chooses the right one'],
        ['Grandfathering', 'letting existing customers keep an old price for a time after a change']
      ],
      pitfalls: [
        'Pricing from cost plus a margin and leaving value on the table.',
        'Too many tiers or features people cannot tell apart.',
        'A value metric that punishes the behaviour you want (charging per plan discourages planning).',
        'Surprise price rises with no notice or explanation.'
      ],
      uses: [
        'Talk to customers about willingness to pay before launch (e.g. ask what would feel too cheap, a bargain, expensive, too expensive).',
        'Test new prices on new customers first; watch conversion, downgrades and churn for a full billing cycle.'
      ],
      interview: [
        { q: 'How would you decide what goes in a Business tier?', a: 'Find features that only larger customers need and value highly (admin, security, compliance, support), check with interviews and usage data, and keep core value in the lower tiers.' },
        { q: 'What is break-even churn for raising a price from $8 to $10?', a: '1 − 8/10 = 20%: revenue only falls if more than 20% of affected customers leave.' }
      ]
    }
  });
})();
