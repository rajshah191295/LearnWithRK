/* Reinforcement Learning track — REAL-WORLD lessons (level 'pro'): a homepage bandit vs an A/B test,
 * restocking a shop as an MDP, moving a robot policy from simulator to the real floor, and
 * debugging a training run honestly.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python would
 * give), with a check that throws if they drift. Every step sets its end state, so a fast-forward
 * (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `drl-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var commas = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var num = function (v, d) { var s = v.toFixed(d); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; };
  var money = function (v) { return (v < 0 ? '−' : '') + commas(Math.abs(v)); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };

  var S = [];

  /* ======================= 1. Bandit vs A/B test for a homepage banner ======================= */
  var BN = [
    { k: 'A', name: 'Summer sale', t: 'blue' },
    { k: 'B', name: 'New releases', t: 'amber' },
    { k: 'C', name: 'Staff picks', t: 'green' }
  ];
  var BN_CTR = [0.04, 0.05, 0.07], BN_DAY = 9000, BN_DAYS = 3, BN_FLOOR = 0.10;
  var bnAb = function () { return [1 / 3, 1 / 3, 1 / 3]; };
  var bnBandit = function (day, rate) {
    if (day === 0) return [1 / 3, 1 / 3, 1 / 3];
    var best = 0; rate.forEach(function (v, k) { if (v > rate[best]) best = k; });
    var share = [BN_FLOOR, BN_FLOOR, BN_FLOOR];
    share[best] = 1 - 2 * BN_FLOOR;
    return share;
  };
  var bnRun = function (policy) {
    var shows = [0, 0, 0], clicks = [0, 0, 0], days = [];
    for (var d = 0; d < BN_DAYS; d++) {
      var rate = clicks.map(function (c, k) { return c / Math.max(shows[k], 1); });
      var share = policy(d, rate), n = [], c = [];
      range(3).forEach(function (k) {
        n[k] = Math.round(BN_DAY * share[k]);
        c[k] = n[k] * BN_CTR[k];
        shows[k] += n[k]; clicks[k] += c[k];
      });
      days.push({ n: n, clicks: Math.round(c[0] + c[1] + c[2]), rate: shows.map(function (s, k) { return clicks[k] / s; }) });
    }
    return { shows: shows, days: days, total: Math.round(clicks[0] + clicks[1] + clicks[2]) };
  };
  var BN_AB = bnRun(bnAb), BN_BD = bnRun(bnBandit);
  var BN_BEST = Math.round(BN_DAY * BN_DAYS * Math.max.apply(null, BN_CTR));
  var BN_REG = [BN_BEST - BN_AB.total, BN_BEST - BN_BD.total];
  var bnMoe = function (p, n) { return 1.96 * Math.sqrt(p * (1 - p) / n) * 100; };   /* 95% margin, in points */
  var BN_MOE = [bnMoe(BN_CTR[0], BN_AB.shows[0]), bnMoe(BN_CTR[0], BN_BD.shows[0])];
  if (BN_AB.total !== 1440 || BN_BD.total !== 1650 || BN_BEST !== 1890 || BN_REG.join() !== '450,240' ||
      BN_BD.days[1].n.join() !== '900,900,7200' || BN_BD.shows[0] !== 4800 || BN_AB.shows[0] !== 9000 ||
      BN_MOE[0].toFixed(2) !== '0.40' || BN_MOE[1].toFixed(2) !== '0.55') throw new Error('rlx-bandit: data');

  var bnRow = function (id, y, d) {
    return I(id, 24, y, '<span class="drl-p-dl">Day ' + (d + 1) + '</span><span class="drl-p-stack">' +
      range(3).map(function (k) { return '<i class="' + BN[k].t + '" id="' + id + 's' + k + '"></i>'; }).join('') +
      '</span><b class="drl-p-sv" id="' + id + 'v">–</b>', { w: 470, h: 24, cls: 'drl-p-srow hidden' });
  };
  var bnFill = function (a, pre, d, R) {
    var n = R.days[d].n;
    range(3).forEach(function (k) {
      a.css(pre + d + 's' + k, 'width', (n[k] / BN_DAY * 100).toFixed(2) + '%');
      a.text(pre + d + 's' + k, commas(n[k]));
    });
    a.set(pre + d + 'v', R.days[d].clicks + ' clicks');
  };
  var bnEst = function (a, d) {
    var R = BN_BD.days[d].rate, best = 0;
    R.forEach(function (v, k) { if (v > R[best]) best = k; });
    range(3).forEach(function (k) {
      a.set('drl-p-bn-e' + k, (R[k] * 100).toFixed(1) + '%');
      a.rm('drl-p-bn-er' + k, 'drl-p-lead'); if (k === best) a.add('drl-p-bn-er' + k, 'drl-p-lead');
    });
  };

  S.push({
    level: 'pro', id: 'rlx-bandit-recommendations', title: 'Bandit or A/B Test? A Homepage Banner', pillar: 'Case study', file: 'banner_bandit.py',
    tag: 'Lumo Books must pick one of three homepage banners. An <b>A/B test</b> splits traffic evenly; a <b>bandit</b> shifts it to the winner while it learns. Count the clicks each one costs.',
    code: [
      'CTR = [0.04, 0.05, 0.07]  # hidden truth',
      'DAY, DAYS, FLOOR = 9000, 3, 0.10',
      '',
      'def ab_test(day, rate):',
      '    return [1/3, 1/3, 1/3]  # fixed split',
      '',
      'def bandit(day, rate):',
      '    if day == 0:              # explore',
      '        return [1/3, 1/3, 1/3]',
      '    best = rate.index(max(rate))',
      '    share = [FLOOR] * 3       # keep 10%',
      '    share[best] = 1 - 2 * FLOOR  # 80%',
      '    return share',
      '',
      'def run(policy):',
      '    shows, clicks = [0] * 3, [0] * 3',
      '    for day in range(DAYS):',
      '        rate = [c / max(n, 1) for c, n',
      '                in zip(clicks, shows)]',
      '        share = policy(day, rate)',
      '        for k in range(3):',
      '            n = round(DAY * share[k])',
      '            shows[k] += n',
      '            clicks[k] += n * CTR[k]  # avg',
      '    return shows, sum(clicks)'
    ].join('\n'),
    html: svg() +
      BN.map(function (b, k) {
        return I('drl-p-bn-b' + k, 24 + k * 160, 34, '<b>' + b.k + '</b><span>' + b.name + '</span><em id="drl-p-bn-c' + k + '">CTR ?</em>',
          { w: 150, h: 70, cls: 'drl-p-ban ' + b.t + ' hidden' });
      }).join('') +
      I('drl-p-bn-l0', 24, 114, '<b>A/B test</b> · one third each, every day', { cls: 'label hidden' }) +
      range(3).map(function (d) { return bnRow('drl-p-bn-a' + d, 138 + d * 30, d); }).join('') +
      I('drl-p-bn-l1', 24, 236, '<b>Bandit</b> · day 1 even, then the leader gets 80%', { cls: 'label hidden' }) +
      range(3).map(function (d) { return bnRow('drl-p-bn-t' + d, 260 + d * 30, d); }).join('') +
      I('drl-p-bn-est', 514, 34, '<div class="hd">bandit: click rate so far</div>' +
        range(3).map(function (k) {
          return '<div class="drl-p-er" id="drl-p-bn-er' + k + '"><i>' + BN[k].k + '</i><span>' + BN[k].name + '</span><b id="drl-p-bn-e' + k + '">–</b></div>';
        }).join(''), { w: 262, h: 150, cls: 'card purple hidden' }) +
      I('drl-p-bn-moe', 514, 34, '<div class="hd">how sure are we about A?</div>' +
        '<div class="drl-p-sub">CTR of banner A, 95% margin</div>' +
        '<div class="field"><i>A/B · ' + commas(BN_AB.shows[0]) + ' views</i><b>±' + BN_MOE[0].toFixed(2) + ' pts</b></div>' +
        '<div class="field"><i>bandit · ' + commas(BN_BD.shows[0]) + ' views</i><b class="drl-p-warn">±' + BN_MOE[1].toFixed(2) + ' pts</b></div>',
        { w: 262, h: 150, cls: 'card amber drl-p-fit hidden' }) +
      I('drl-p-bn-dec', 514, 34, '<div class="hd">which one to use?</div>' +
        '<p class="drl-p-li"><b>Bandit</b>: short-lived choices, such as banners and headlines</p>' +
        '<p class="drl-p-li"><b>A/B test</b>: when you need a precise effect, such as a price change</p>',
        { w: 262, h: 150, cls: 'card green hidden' }) +
      I('drl-p-bn-res', 514, 196, '<div class="hd">clicks in 3 days</div>' +
        '<div class="field"><i>best (all C)</i><b id="drl-p-bn-r0">–</b></div>' +
        '<div class="field"><i>A/B test</i><b id="drl-p-bn-r1">–</b></div>' +
        '<div class="field"><i>bandit</i><b id="drl-p-bn-r2">–</b></div>' +
        '<div class="drl-p-foot" id="drl-p-bn-rf">&nbsp;</div>', { w: 262, h: 172, cls: 'card gray drl-p-fit hidden' }) +
      moral('drl-p-bn-m', 398, 'A bandit earns while it learns; an A/B test learns more precisely'),
    steps: [
      { line: [0, 1], say: 'Lumo Books has three homepage banners and <b>9,000 visitors a day</b>. Nobody knows which banner gets the most clicks, so the team will test for 3 days.', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 200, function () { a.show('drl-p-bn-b' + k); }); });
      }, wait: 2600 },
      { line: [3, 4, 14, 16, 19, 20, 21, 22, 23], say: 'Option 1, an <b>A/B test</b>: every day each banner gets one third of the visitors, 3,000 views each. That gives ' + BN_AB.days[0].clicks + ' clicks a day.', run: function (a) {
        a.show('drl-p-bn-l0'); a.show(['drl-p-bn-a0', 'drl-p-bn-a1', 'drl-p-bn-a2']);
        range(3).forEach(function (d) { a.later(d * 300, function () { bnFill(a, 'drl-p-bn-a', d, BN_AB); }); });
      }, wait: 3000 },
      { line: [0, 23, 24], say: 'After 3 days the test shows the true rates: A <b>4%</b>, B <b>5%</b>, C <b>7%</b>. Total: <b>' + commas(BN_AB.total) + ' clicks</b>. Showing only C would have given ' + commas(BN_BEST) + '.', run: function (a) {
        range(3).forEach(function (k) { a.set('drl-p-bn-c' + k, 'CTR ' + (BN_CTR[k] * 100).toFixed(0) + '%'); });
        a.add('drl-p-bn-b2', 'glow');
        a.show('drl-p-bn-res');
        a.set('drl-p-bn-r0', commas(BN_BEST));
        a.set('drl-p-bn-r1', commas(BN_AB.total));
      }, wait: 3200 },
      { line: [6, 7, 8, 17, 18], say: 'Option 2, a <b>bandit</b>. Day 1 is the same even split. Afterwards it has click rates for each banner, and C leads.', run: function (a) {
        a.rm('drl-p-bn-b2', 'glow');
        a.show('drl-p-bn-l1'); a.show(['drl-p-bn-t0', 'drl-p-bn-t1', 'drl-p-bn-t2']);
        bnFill(a, 'drl-p-bn-t', 0, BN_BD);
        a.show('drl-p-bn-est');
        bnEst(a, 0);
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 19], say: 'Day 2: the leader C gets <b>80%</b> (7,200 views). A and B keep <b>10%</b> each (900 views), so the bandit can still notice if they improve.', run: function (a) {
        bnFill(a, 'drl-p-bn-t', 1, BN_BD);
        bnEst(a, 1);
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: 'Day 3 repeats the same split. The bandit gets <b>' + BN_BD.days[1].clicks + ' clicks a day</b> on days 2 and 3. Total: <b>' + commas(BN_BD.total) + '</b>.', run: function (a) {
        bnFill(a, 'drl-p-bn-t', 2, BN_BD);
        bnEst(a, 2);
        a.set('drl-p-bn-r2', commas(BN_BD.total));
      }, wait: 3000 },
      { line: [24], say: '<b>Regret</b> is the number of clicks lost compared with the best banner: A/B test <b>' + BN_REG[0] + '</b>, bandit <b>' + BN_REG[1] + '</b>. The bandit saves ' + (BN_REG[0] - BN_REG[1]) + ' clicks.', run: function (a) {
        a.set('drl-p-bn-r1', commas(BN_AB.total) + ' · −' + BN_REG[0]);
        a.set('drl-p-bn-r2', commas(BN_BD.total) + ' · −' + BN_REG[1]);
        tone(a, 'drl-p-bn-res', 'green');
        a.set('drl-p-bn-rf', 'regret: ' + BN_REG[0] + ' → ' + BN_REG[1] + ' lost clicks');
      }, wait: 3200 },
      { line: [10, 21, 22], say: 'The cost: the bandit showed A only <b>' + commas(BN_BD.shows[0]) + '</b> times, not ' + commas(BN_AB.shows[0]) + '. Its estimate for A is less precise: ±' + BN_MOE[1].toFixed(2) + ' points instead of ±' + BN_MOE[0].toFixed(2) + '.', run: function (a) {
        a.hide('drl-p-bn-est'); a.show('drl-p-bn-moe');
        a.add('drl-p-bn-b0', 'glow');
      }, wait: 3400 },
      { say: 'The decision: Lumo Books uses the bandit for banners, which change every week. It keeps A/B tests for prices, where it needs an exact answer.', run: function (a) {
        a.rm('drl-p-bn-b0', 'glow');
        a.hide('drl-p-bn-moe'); a.show('drl-p-bn-dec');
        a.show('drl-p-bn-m');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Restocking a shop as an MDP ======================= */
  var IV_CAP = 3, IV_PRICE = 100, IV_COST = 40, IV_HOLD = 10;
  var IV_LOG = [15, 20, 15];                                     /* weeks with demand 0, 1, 2 */
  var IV_P = IV_LOG.map(function (n) { return n / 50; });
  var ivActs = function (s) { return range(IV_CAP - s + 1); };
  var ivWeek = function (s, a) {
    var y = s + a;
    return IV_P.map(function (p, d) {
      var sold = Math.min(y, d);
      return { d: d, p: p, sold: sold, r: IV_PRICE * sold - IV_COST * a - IV_HOLD * (y - sold), s2: y - sold };
    });
  };
  var ivQ = function (s, a, V) { return ivWeek(s, a).reduce(function (t, o) { return t + o.p * (o.r + V[o.s2]); }, 0); };
  var ivPlan = function (rule, n) {
    var V = [0, 0, 0, 0];
    for (var w = 0; w < (n || 52); w++) {
      V = range(IV_CAP + 1).map(function (s) {
        if (rule) return ivQ(s, rule(s), V);
        return Math.max.apply(null, ivActs(s).map(function (a) { return ivQ(s, a, V); }));
      });
    }
    return V;
  };
  var IV_V = ivPlan();
  var IV_FULL = ivPlan(function (s) { return IV_CAP - s; });
  var IV_ONE = ivPlan(function (s) { return Math.min(1, IV_CAP - s); });
  var IV_UP2 = ivPlan(function (s) { return Math.max(0, 2 - s); });
  var IV_POL = range(IV_CAP + 1).map(function (s) {
    var best = 0; ivActs(s).forEach(function (a) { if (ivQ(s, a, IV_V) > ivQ(s, best, IV_V) + 1e-9) best = a; }); return best;
  });
  var IV_EX = ivWeek(1, 1);
  var IV_EXR = IV_EX.reduce(function (t, o) { return t + o.p * o.r; }, 0);
  var IV_GAIN = IV_V[0] - IV_FULL[0];
  if (IV_POL.join() !== '2,1,0,0' || Math.round(IV_V[0]) !== 2572 || Math.round(IV_FULL[0]) !== 2000 ||
      Math.round(IV_ONE[0]) !== 2186 || Math.round(IV_UP2[0]) !== 2560 || !near(IV_EXR, 50) ||
      IV_EX.map(function (o) { return o.r; }).join() !== '-60,50,160' || Math.round(IV_GAIN / IV_FULL[0] * 100) !== 29) throw new Error('rlx-inventory: data');

  var ivShelf = function (a, have, add) {
    range(IV_CAP).forEach(function (k) {
      a.rm('drl-p-iv-s' + k, 'drl-p-full drl-p-new');
      if (k < have) a.add('drl-p-iv-s' + k, 'drl-p-full');
      else if (k < have + add) a.add('drl-p-iv-s' + k, 'drl-p-new');
    });
  };
  var IV_PB = [
    { l: 'refill to 3', v: IV_FULL[0], t: 'red' },
    { l: 'order 1 a week', v: IV_ONE[0], t: 'amber' },
    { l: 'MDP plan', v: IV_V[0], t: 'green' }
  ];
  var ivBar = function (a, k) {
    a.show('drl-p-iv-p' + k);
    a.css('drl-p-iv-p' + k + 'f', 'width', (IV_PB[k].v / IV_V[0] * 100).toFixed(1) + '%');
    a.set('drl-p-iv-p' + k + 'v', commas(IV_PB[k].v));
  };

  S.push({
    level: 'pro', id: 'rlx-inventory', title: 'Restocking a Coffee Kiosk with an MDP', pillar: 'Case study', file: 'restock.py',
    tag: 'Kito Coffee orders bean cases every Monday. Write the shop as states, actions and rewards, plan a year ahead, and compare the plan with the staff’s rules of thumb.',
    code: [
      'CAP, PRICE, COST, HOLD = 3, 100, 40, 10',
      'P = {0: .3, 1: .4, 2: .3}  # sales log',
      'buy = lambda s: range(CAP - s + 1)',
      'def week(s, a):        # s left, order a',
      '    y = s + a          # cases on shelf',
      '    for d, p in P.items():',
      '        sold = min(y, d)',
      '        r = (PRICE * sold - COST * a',
      '             - HOLD * (y - sold))',
      '        yield p, r, y - sold',
      'def q(s, a, V):',
      '    return sum(p * (r + V[s2])',
      '               for p, r, s2 in week(s, a))',
      '',
      'def plan(rule=None, n=52):',
      '    V = [0.0] * (CAP + 1)  # after a year',
      '    for _ in range(n):',
      '        V = [q(s, rule(s), V) if rule else',
      '             max(q(s, a, V) for a in buy(s))',
      '             for s in range(CAP + 1)]',
      '    return V',
      'V, full = plan(), plan(lambda s: CAP - s)',
      'one = plan(lambda s: min(1, CAP - s))',
      'pol = [max(buy(s), key=lambda a:',
      '       q(s, a, V)) for s in range(CAP + 1)]'
    ].join('\n'),
    html: svg() +
      I('drl-p-iv-sh', 24, 34, '<div class="hd">shelf · Monday</div>' +
        '<div class="drl-p-slots">' + range(IV_CAP).map(function (k) { return '<span id="drl-p-iv-s' + k + '"><b>📦</b></span>'; }).join('') + '</div>' +
        '<div class="drl-p-sub" id="drl-p-iv-st">s = 1 case left · order a = 0–2</div>', { w: 236, h: 112, cls: 'card blue' }) +
      I('drl-p-iv-dm', 24, 158, '<div class="hd">demand · 50 weeks of sales</div>' +
        IV_LOG.map(function (n, d) {
          return '<div class="drl-p-qrow"><span>' + d + ' sold</span><span class="drl-p-track"><i id="drl-p-iv-d' + d + '"></i></span><b>' + n + ' wk · ' + IV_P[d].toFixed(1) + '</b></div>';
        }).join(''), { w: 236, h: 118, cls: 'card amber hidden' }) +
      I('drl-p-iv-f', 24, 288, '<div class="hd">plan backwards, 52 weeks</div>' +
        '<div class="drl-p-mono">Q(s, a) = Σ p · (r + V[s′])</div><div class="drl-p-mono">V[s] = max<sub>a</sub> Q(s, a)</div>',
        { w: 236, h: 84, cls: 'card purple hidden' }) +
      I('drl-p-iv-wk', 276, 34, '<div class="hd">week(s = 1, a = 1) · 2 cases on the shelf</div>' +
        '<div class="drl-p-tr drl-p-th"><span>demand</span><span>p</span><span>sold</span><span>reward</span><span>next s</span></div>' +
        IV_EX.map(function (o) {
          return '<div class="drl-p-tr hidden" id="drl-p-iv-w' + o.d + '"><span>' + o.d + '</span><span>' + o.p.toFixed(1) + '</span><span>' + o.sold + '</span>' +
            '<span class="' + (o.r < 0 ? 'drl-p-neg' : 'drl-p-pos') + '">' + money(o.r) + '</span><span>' + o.s2 + '</span></div>';
        }).join('') +
        '<div class="drl-p-foot" id="drl-p-iv-wf">&nbsp;</div>', { w: 500, h: 166, cls: 'card purple hidden' }) +
      I('drl-p-iv-pol', 276, 212, '<div class="hd">best order this Monday</div>' +
        range(IV_CAP + 1).map(function (s) {
          return '<div class="drl-p-pr" id="drl-p-iv-r' + s + '"><span>s = ' + s + '</span><i id="drl-p-iv-v' + s + '">V –</i><b id="drl-p-iv-o' + s + '">?</b></div>';
        }).join(''), { w: 236, h: 160, cls: 'card green hidden' }) +
      I('drl-p-iv-pr', 526, 212, '<div class="hd">expected profit / year</div>' +
        IV_PB.map(function (b, k) {
          return '<div class="drl-p-qrow drl-p-wide ' + b.t + ' hidden" id="drl-p-iv-p' + k + '"><span>' + b.l + '</span><span class="drl-p-track"><i id="drl-p-iv-p' + k + 'f"></i></span><b id="drl-p-iv-p' + k + 'v">–</b></div>';
        }).join('') +
        '<div class="drl-p-foot hidden" id="drl-p-iv-dec">+' + commas(IV_GAIN) + ' a year vs refill (+' + Math.round(IV_GAIN / IV_FULL[0] * 100) + '%)</div>' +
        '<div class="drl-p-sub hidden" id="drl-p-iv-up">rule “order up to 2”: ' + commas(IV_UP2[0]) + '</div>', { w: 250, h: 166, cls: 'card gray hidden' }) +
      moral('drl-p-iv-m', 398, 'Write the business as states, actions and rewards, then let planning find the rule'),
    steps: [
      { line: [0, 3, 4], say: 'Kito Coffee has shelf space for <b>3 cases</b>. Each Monday the state is <b>s</b> = cases left, and the action is <b>a</b> = cases to order. A case sells for 100, costs 40, and costs 10 a week if it is not sold.', run: function (a) {
        ivShelf(a, 1, 0);
        a.text('drl-p-iv-st', 's = 1 case left · order a = 0–2');
      }, wait: 3400 },
      { line: [1], say: 'The model comes from data. In 50 weeks of sales, the kiosk sold 0 cases in 15 weeks, 1 case in 20 weeks and 2 cases in 15 weeks. So P(demand) = <b>0.3 / 0.4 / 0.3</b>.', run: function (a) {
        a.show('drl-p-iv-dm');
        IV_P.forEach(function (p, d) { a.later(d * 200, function () { a.css('drl-p-iv-d' + d, 'width', (p / 0.4 * 100).toFixed(1) + '%'); }); });
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: '<code>week(1, 1)</code>: with 1 case left, order 1, so 2 are on the shelf. Each demand gives a reward and a next state. Selling nothing costs <b>−60</b>; selling both earns <b>160</b>.', run: function (a) {
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · order a = 1 · y = 2');
        a.show('drl-p-iv-wk');
        IV_EX.forEach(function (o, d) { a.later(d * 250, function () { a.show('drl-p-iv-w' + d); }); });
        a.later(800, function () { a.set('drl-p-iv-wf', 'expected reward = −18 + 20 + 48 = <b>' + commas(IV_EXR) + '</b>'); });
      }, wait: 3400 },
      { line: [10, 11, 12, 14, 15, 16, 17, 18, 19, 20], say: '<code>q()</code> adds the value of the next state. <code>plan()</code> starts after the last week and steps back <b>52 weeks</b>. V[s] is the profit expected over a year, starting with s cases.', run: function (a) {
        a.show('drl-p-iv-f'); a.show('drl-p-iv-pol');
        range(IV_CAP + 1).forEach(function (s) { a.later(s * 150, function () { a.set('drl-p-iv-v' + s, 'V ' + commas(IV_V[s])); }); });
      }, wait: 3400 },
      { line: [23, 24], say: 'The best order for each state: <b>2, 1, 0, 0</b>. In words: “fill the shelf up to 2 cases”. The third slot is not worth its storage cost.', run: function (a) {
        range(IV_CAP + 1).forEach(function (s) {
          a.set('drl-p-iv-o' + s, 'order ' + IV_POL[s]);
          tone(a, 'drl-p-iv-r' + s, IV_POL[s] ? 'green' : 'gray');
        });
        ivShelf(a, 1, IV_POL[1]);
        a.text('drl-p-iv-st', 's = 1 · best order a = 1');
      }, wait: 3200 },
      { line: [21], say: 'Today the staff refill to 3 cases every week. The same <code>plan()</code>, with that fixed rule, gives <b>' + commas(IV_FULL[0]) + '</b> a year.', run: function (a) {
        a.show('drl-p-iv-pr');
        ivBar(a, 0);
        ivShelf(a, 1, 2);
        a.text('drl-p-iv-st', 's = 1 · refill: order a = 2');
      }, wait: 3000 },
      { line: [22], say: 'Another idea from the team: order 1 case every week. That gives <b>' + commas(IV_ONE[0]) + '</b>. It is better, but the shelf is often empty when demand is 2.', run: function (a) {
        ivBar(a, 1);
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · rule: order a = 1');
      }, wait: 3000 },
      { line: [21, 23, 24], say: 'The MDP plan earns <b>' + commas(IV_V[0]) + '</b>, ' + commas(IV_GAIN) + ' more than refilling. The simple staff rule “order up to 2” earns ' + commas(IV_UP2[0]) + ', almost the same.', run: function (a) {
        ivBar(a, 2);
        a.show('drl-p-iv-dec'); a.show('drl-p-iv-up');
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · plan: order a = 1');
      }, wait: 3600 },
      { line: [1], say: 'One warning: the plan is only as good as the sales log. Weeks when the shelf was empty hide the real demand, so check the log before you trust the numbers.', run: function (a) {
        a.add('drl-p-iv-dm', 'glow');
        a.show('drl-p-iv-m');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. From simulator to the real floor ======================= */
  var SR_FL = [
    { k: 'dry', share: 0.40, mu: 0.70, fixed: 0.92, rand: 0.93 },
    { k: 'polished', share: 0.35, mu: 0.45, fixed: 0.40, rand: 0.88 },
    { k: 'dusty', share: 0.25, mu: 0.35, fixed: 0.28, rand: 0.84 }
  ];
  var SR_SIM = { mu: 0.80, fixed: 0.96, rand: 0.93 }, SR_LO = 0.30, SR_HI = 0.90;
  var srSite = function (key) { return SR_FL.reduce(function (t, f) { return t + f.share * f[key]; }, 0); };
  var SR_SITE = { fixed: srSite('fixed'), rand: srSite('rand') };
  var SR_FAIL = { fixed: Math.round((1 - SR_SITE.fixed) * 1000), rand: Math.round((1 - SR_SITE.rand) * 1000) };
  var SR_OUT = SR_FL.filter(function (f) { return f.mu < SR_SIM.mu - 0.2; }).map(function (f) { return f.k; });
  if (pct(SR_SITE.fixed) !== '58%' || pct(SR_SITE.rand) !== '89%' || SR_FAIL.fixed !== 422 || SR_FAIL.rand !== 110 ||
      SR_OUT.join() !== 'polished,dusty' || !near(SR_FL[0].share + SR_FL[1].share + SR_FL[2].share, 1) ||
      SR_FL.some(function (f) { return f.mu < SR_LO || f.mu > SR_HI; })) throw new Error('rlx-sim-to-real: data');

  /* friction axis inside the card's own svg (416 x 104): mu 0.2 .. 1.0 */
  var srx = function (mu) { return +(20 + (mu - 0.2) / 0.8 * 376).toFixed(1); };
  var SR_AY = 58;
  var srAxis = '<svg class="drl-p-ax" viewBox="0 0 416 104" width="416" height="104" aria-hidden="true">' +
    '<rect id="drl-p-sr-band" class="drl-p-band hidden" x="' + srx(SR_LO) + '" y="' + (SR_AY - 14) + '" width="' + (srx(SR_HI) - srx(SR_LO)).toFixed(1) + '" height="28" rx="6"/>' +
    '<path class="drl-p-axl" d="M 20 ' + SR_AY + ' L 396 ' + SR_AY + '"/>' +
    [0.2, 0.4, 0.6, 0.8, 1.0].map(function (m) {
      return '<path class="drl-p-axl" d="M ' + srx(m) + ' ' + (SR_AY - 4) + ' L ' + srx(m) + ' ' + (SR_AY + 4) + '"/>' +
        '<text class="drl-p-tx" x="' + srx(m) + '" y="100" text-anchor="middle">' + m.toFixed(1) + '</text>';
    }).join('') +
    '<g id="drl-p-sr-sim"><path class="drl-p-simk" d="M ' + srx(SR_SIM.mu) + ' ' + (SR_AY - 18) + ' L ' + srx(SR_SIM.mu) + ' ' + (SR_AY + 18) + '"/>' +
      '<text class="drl-p-tx drl-p-tsim" x="' + srx(SR_SIM.mu) + '" y="' + (SR_AY - 24) + '" text-anchor="middle">sim</text></g>' +
    SR_FL.map(function (f, k) {
      var below = k === 2;
      return '<g id="drl-p-sr-f' + k + '" class="hidden"><circle class="drl-p-dot" cx="' + srx(f.mu) + '" cy="' + SR_AY + '" r="6"/>' +
        '<text class="drl-p-tx drl-p-treal" x="' + srx(f.mu) + '" y="' + (below ? SR_AY + 26 : SR_AY - 24) + '" text-anchor="middle">' + f.k + '</text></g>';
    }).join('') +
    '</svg>';
  /* results table: row 0 = simulator, rows 1..3 = floors, row 4 = whole site; col f = fixed, r = randomized */
  var srCell = function (r, c) { return '<span id="drl-p-sr-' + r + c + '">·</span>'; };
  var srTable = '<div class="hd">pick success rate</div>' +
    '<div class="drl-p-tr drl-p-sr4 drl-p-th"><span>where</span><span>share</span><span>fixed</span><span>random</span></div>' +
    '<div class="drl-p-tr drl-p-sr4" id="drl-p-sr-r0"><span>simulator</span><span>–</span>' + srCell(0, 'f') + srCell(0, 'r') + '</div>' +
    SR_FL.map(function (f, k) {
      return '<div class="drl-p-tr drl-p-sr4" id="drl-p-sr-r' + (k + 1) + '"><span>' + f.k + '</span><span>' + pct(f.share) + '</span>' + srCell(k + 1, 'f') + srCell(k + 1, 'r') + '</div>';
    }).join('') +
    '<div class="drl-p-tr drl-p-sr4 drl-p-tot" id="drl-p-sr-r4"><span>whole site</span><span>100%</span>' + srCell(4, 'f') + srCell(4, 'r') + '</div>';
  var srSet = function (a, r, c, v) { a.set('drl-p-sr-' + r + c, pct(v)); tone(a, 'drl-p-sr-' + r + c, v >= 0.85 ? 'green' : v >= 0.6 ? 'amber' : 'red'); };
  var srRows = function (a, on) { range(5).forEach(function (r) { a.rm('drl-p-sr-r' + r, 'drl-p-hi'); }); on.forEach(function (r) { a.add('drl-p-sr-r' + r, 'drl-p-hi'); }); };
  var SR_STAGES = ['shadow mode', 'one aisle', 'whole site'];

  S.push({
    level: 'pro', id: 'rlx-sim-to-real', title: 'From Simulator to the Warehouse Floor', pillar: 'Debugging', file: 'sim_to_real.py',
    tag: 'Northbay Logistics trained a picking robot in a simulator. It scores 96% there and 58% on the real floor. Find the gap, close it with domain randomization, and roll out safely.',
    code: [
      'import random',
      'SITE = {"dry": .40, "polished": .35,',
      '        "dusty": .25}       # floor share',
      'MU = {"dry": .70, "polished": .45,',
      '      "dusty": .35}         # measured',
      '',
      'def train(lo, hi, steps=2_000_000):',
      '    env, agent = PickSim(), PPO()',
      '    for _ in range(steps // 500):',
      '        mu = random.uniform(lo, hi)',
      '        env.reset(friction=mu)',
      '        agent.learn_episode(env)',
      '    return agent',
      '',
      'def success(agent, env, n=200):',
      '    wins = sum(env.pick(agent)',
      '               for _ in range(n))',
      '    return wins / n',
      '',
      'def site_score(rate):  # rate per floor',
      '    return sum(SITE[f] * rate[f]',
      '               for f in SITE)',
      '',
      'fixed = train(0.80, 0.80)   # one setting',
      'robust = train(0.30, 0.90)  # randomized'
    ].join('\n'),
    html: svg() +
      I('drl-p-sr-ax', 24, 34, '<div class="hd" id="drl-p-sr-axh">floor friction μ · training uses 0.80</div>' + srAxis, { w: 440, h: 150, cls: 'card blue' }) +
      I('drl-p-sr-bot', 24, 198, '<span class="drl-p-robo">🤖</span><div><b>Pico</b> · PPO · 2M sim steps<div class="drl-p-sub" id="drl-p-sr-bs">trained on one friction value</div></div>',
        { w: 440, h: 70, cls: 'drl-p-botc blue' }) +
      I('drl-p-sr-tb', 480, 34, srTable, { w: 296, h: 222, cls: 'card gray' }) +
      I('drl-p-sr-fl', 480, 268, '<div class="hd">failed picks per 1,000</div>' +
        '<div class="field"><i>fixed policy</i><b class="drl-p-bad" id="drl-p-sr-x0">–</b></div>' +
        '<div class="field"><i>randomized policy</i><b class="drl-p-ok" id="drl-p-sr-x1">–</b></div>', { w: 296, h: 112, cls: 'card amber hidden' }) +
      I('drl-p-sr-ro', 24, 282, '<div class="hd">rollout plan · stop if success &lt; 85%</div><div class="drl-p-steps">' +
        SR_STAGES.map(function (t, k) { return '<span id="drl-p-sr-g' + k + '"><i>' + (k + 1) + '</i>' + t + '</span>'; }).join('') + '</div>',
        { w: 440, h: 92, cls: 'card green hidden' }) +
      moral('drl-p-sr-m', 398, 'Train on the range the real world has, then roll out in small, watched steps'),
    steps: [
      { line: [6, 7, 8, 9, 10, 11, 12, 23], say: 'The Pico robot learns to pick parcels in a simulator. PPO trains it for 2 million steps, always with floor friction <b>0.80</b>. In the simulator it succeeds <b>96%</b> of the time.', run: function (a) {
        a.flash('drl-p-sr-sim', 'pulse');
        srSet(a, 0, 'f', SR_SIM.fixed); srRows(a, [0]);
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'On the real warehouse floor, success drops to <b>' + pct(SR_SITE.fixed) + '</b>. Something in the real world is different from the simulator.', run: function (a) {
        srSet(a, 4, 'f', SR_SITE.fixed); srRows(a, [4]);
        a.set('drl-p-sr-bs', 'real floor: ' + pct(SR_SITE.fixed) + ' success');
        tone(a, 'drl-p-sr-bot', 'red');
        a.flash('drl-p-sr-bot', 'shake');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'Break the result down by floor type. Dry floors are fine (92%), but polished floors give <b>40%</b> and dusty floors <b>28%</b>. The robot slips.', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 220, function () { srSet(a, k + 1, 'f', f.fixed); }); });
        srRows(a, [2, 3]);
      }, wait: 3200 },
      { line: [3, 4], say: 'The team measures the real floors: friction is 0.70, <b>0.45</b> and <b>0.35</b>. The simulator only ever showed 0.80, so slippery floors were never in training. This is the <b>reality gap</b>.', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 220, function () { a.show('drl-p-sr-f' + k); }); });
        a.text('drl-p-sr-axh', 'real floors vs the one value in training');
        srRows(a, []);
      }, wait: 3600 },
      { line: [8, 9, 10, 24], say: 'The fix is <b>domain randomization</b>: each training episode picks a friction between 0.30 and 0.90. The real floors are now inside the training range.', run: function (a) {
        a.show('drl-p-sr-band');
        a.text('drl-p-sr-axh', 'training range 0.30–0.90 covers every floor');
        a.set('drl-p-sr-bs', 'retrained on friction 0.30–0.90');
        tone(a, 'drl-p-sr-bot', 'blue');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 24], say: 'In the simulator, the new policy scores <b>93%</b>, slightly lower. It moves more carefully because it cannot assume a grippy floor.', run: function (a) {
        srSet(a, 0, 'r', SR_SIM.rand); srRows(a, [0]);
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'On the real floors it scores 93%, 88% and 84%. For the whole site that is <b>' + pct(SR_SITE.rand) + '</b>, up from ' + pct(SR_SITE.fixed) + '.', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 200, function () { srSet(a, k + 1, 'r', f.rand); }); });
        a.later(700, function () { srSet(a, 4, 'r', SR_SITE.rand); });
        srRows(a, [4]);
        a.set('drl-p-sr-bs', 'real floor: ' + pct(SR_SITE.rand) + ' success');
        tone(a, 'drl-p-sr-bot', 'green');
      }, wait: 3200 },
      { say: 'In failed picks per 1,000, that is <b>' + SR_FAIL.fixed + ' → ' + SR_FAIL.rand + '</b>. The team still rolls out in stages: shadow mode first, then one aisle, then the whole site, with an automatic stop below 85%.', run: function (a) {
        a.show('drl-p-sr-fl');
        a.set('drl-p-sr-x0', String(SR_FAIL.fixed));
        a.set('drl-p-sr-x1', String(SR_FAIL.rand));
        a.show('drl-p-sr-ro');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.add('drl-p-sr-g' + k, 'drl-p-on'); }); });
        srRows(a, []);
      }, wait: 3800 },
      { say: 'A high score in the simulator proves little. Measure the real world, train across its range, and watch the first real runs closely.', run: function (a) {
        a.show('drl-p-sr-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Debugging a training run ======================= */
  var PF_RANDOM = [18, 22, 19, 21, 20];
  var PF_V1 = [20, 21, 23, 22, 24, 23, 25, 24, 24];             /* returns every 125k steps, buggy run */
  var PF_SEEDS = [
    [20, 45, 90, 130, 155, 168, 176, 180, 182],
    [20, 40, 82, 120, 148, 162, 170, 173, 175],
    [20, 48, 95, 132, 141, 120, 88, 70, 64],
    [20, 50, 100, 142, 165, 178, 185, 188, 190],
    [20, 42, 86, 126, 152, 166, 173, 177, 179]
  ];
  var PF_RULE = 150, PF_MARGIN = 1.5, PF_LIMIT = 10, PF_G = 0.99;
  var mean = function (v) { return v.reduce(function (t, x) { return t + x; }, 0) / v.length; };
  var median = function (v) { var s = v.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var stdev = function (v) { var m = mean(v); return Math.sqrt(v.reduce(function (t, x) { return t + (x - m) * (x - m); }, 0) / (v.length - 1)); };
  var PF_BASE = mean(PF_RANDOM), PF_NEED = PF_MARGIN * PF_BASE;
  var PF_FIN = PF_SEEDS.map(function (c) { return c[c.length - 1]; });
  var PF_REP = { mean: mean(PF_FIN), median: median(PF_FIN), sd: stdev(PF_FIN), min: Math.min.apply(null, PF_FIN), max: Math.max.apply(null, PF_FIN) };
  var PF_BETTER = PF_FIN.filter(function (f) { return f > PF_RULE; }).length;
  var PF_REW = [-1000, 1, -0.01], PF_REW2 = [-10, 1, -0.01];
  var pfMaxAbs = function (r) { return Math.max.apply(null, r.map(Math.abs)); };
  var PF_T = { r: 1, v: 150 };
  var PF_TBUG = PF_T.r + PF_G * PF_T.v * (1 - 1), PF_TFIX = PF_T.r + PF_G * PF_T.v * (1 - 0);
  if (PF_BASE !== 20 || PF_NEED !== 30 || PF_V1[8] >= PF_NEED || PF_SEEDS[0][8] <= PF_NEED || PF_REP.mean !== 158 || PF_REP.median !== 179 ||
      PF_REP.sd.toFixed(1) !== '52.8' || PF_REP.min !== 64 || PF_BETTER !== 4 || pfMaxAbs(PF_REW) !== 1000 || pfMaxAbs(PF_REW2) !== 10 ||
      PF_TBUG !== 1 || PF_TFIX.toFixed(1) !== '149.5') throw new Error('rlx-pitfalls: data');

  /* chart inside the card's own svg (416 x 252): x = checkpoints 0..8 (0..1M steps), y = return 0..200 */
  var pcx = function (t) { return +(44 + t * 45).toFixed(1); };
  var pcy = function (v) { return +(222 - v).toFixed(1); };
  var pcPath = function (c) { return c.map(function (v, t) { return (t ? 'L ' : 'M ') + pcx(t) + ' ' + pcy(v); }).join(' '); };
  var pfChart = '<svg class="drl-p-ch" viewBox="0 0 416 252" width="416" height="252" aria-hidden="true">' +
    '<path class="drl-p-axl" d="M 44 ' + pcy(0) + ' L ' + pcx(8) + ' ' + pcy(0) + ' M 44 ' + pcy(0) + ' L 44 ' + pcy(200) + '"/>' +
    [0, 100, 200].map(function (v) { return '<text class="drl-p-tx" x="38" y="' + (pcy(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') +
    '<text class="drl-p-tx" x="44" y="244" text-anchor="middle">0</text>' +
    '<text class="drl-p-tx" x="' + pcx(8) + '" y="244" text-anchor="end">1M steps</text>' +
    '<g id="drl-p-pf-rnd" class="hidden"><path class="drl-p-ref drl-p-rgray" d="M 44 ' + pcy(PF_BASE) + ' L ' + pcx(8) + ' ' + pcy(PF_BASE) + '"/>' +
      '<text class="drl-p-tx" x="' + (pcx(8) - 4) + '" y="' + (pcy(PF_BASE) - 6) + '" text-anchor="end">random ' + PF_BASE + '</text></g>' +
    '<g id="drl-p-pf-rule" class="hidden"><path class="drl-p-ref drl-p-ramber" d="M 44 ' + pcy(PF_RULE) + ' L ' + pcx(8) + ' ' + pcy(PF_RULE) + '"/>' +
      '<text class="drl-p-tx drl-p-tamber" x="50" y="' + (pcy(PF_RULE) - 6) + '">rule bot ' + PF_RULE + '</text></g>' +
    '<path id="drl-p-pf-c" class="wire drl-p-cv drl-p-cred" pathLength="1" d="' + pcPath(PF_V1) + '"/>' +
    PF_SEEDS.map(function (c, k) {
      return '<path id="drl-p-pf-s' + k + '" class="wire drl-p-cv ' + (k === 2 ? 'drl-p-cred' : 'drl-p-cgreen') + '" pathLength="1" d="' + pcPath(c) + '"/>';
    }).join('') +
    '<text id="drl-p-pf-s2l" class="drl-p-tx drl-p-tred hidden" x="' + (pcx(8) + 4) + '" y="' + (pcy(PF_FIN[2]) + 4) + '">' + PF_FIN[2] + '</text>' +
    '</svg>';
  var PF_CK = ['better than random?', 'reward scale ≤ 10?', 'time limit ≠ death?', '5 seeds, honest summary'];
  var pfCheck = function (a, k, ok, text) {
    a.set('drl-p-pf-k' + k, text);
    tone(a, 'drl-p-pf-ck' + k, ok === null ? 'gray' : ok ? 'green' : 'red');
  };
  var pfFocus = function (a, k) { range(4).forEach(function (j) { a.rm('drl-p-pf-ck' + j, 'drl-p-hi'); }); if (k >= 0) a.add('drl-p-pf-ck' + k, 'drl-p-hi'); };
  var pfDetail = function (a, head, l1, l2) { a.text('drl-p-pf-dh', head); a.set('drl-p-pf-d1', l1); a.set('drl-p-pf-d2', l2); };

  S.push({
    level: 'pro', id: 'rlx-pitfalls', title: 'Debugging an RL Training Run', pillar: 'Debugging', file: 'checks.py',
    tag: 'Orbit Games’ bot is not learning. Work through four checks: a random baseline, the reward scale, the time-limit bug, and an honest report over five seeds.',
    code: [
      'from statistics import mean, median, stdev',
      'RANDOM = [18, 22, 19, 21, 20]  # 5 runs',
      '',
      '# 1: is it better than random?',
      'def learning(curve, base, margin=1.5):',
      '    return curve[-1] > margin * mean(base)',
      '',
      '# 2: rewards on a sane scale?',
      'def scale_ok(rewards, limit=10):',
      '    return max(map(abs, rewards)) <= limit',
      '',
      '# 3: a time limit is not death',
      'def target(r, v2, term, trunc, g=0.99):',
      '    # bug was: done = term or trunc',
      '    done = term     # bootstrap on trunc',
      '    return r + g * v2 * (1 - done)',
      '',
      '# 4: many seeds, honest summary',
      'def report(finals):',
      '    return (mean(finals),',
      '            median(finals),',
      '            stdev(finals), min(finals))',
      '',
      'finals = [182, 175, 64, 190, 179]',
      'RULE_BOT = 150   # current scripted bot'
    ].join('\n'),
    html: svg() +
      I('drl-p-pf-chc', 24, 34, '<div class="hd" id="drl-p-pf-chh">episode return · run v1</div>' + pfChart, { w: 440, h: 300, cls: 'card blue' }) +
      I('drl-p-pf-lg', 24, 346, '<span class="drl-p-key drl-p-kred">buggy run / failed seed</span><span class="drl-p-key drl-p-kgreen">fixed seeds</span>', { w: 440, cls: 'drl-p-legend hidden' }) +
      I('drl-p-pf-ckc', 480, 34, '<div class="hd">debug checklist</div>' +
        PF_CK.map(function (t, k) {
          return '<div class="drl-p-ck gray" id="drl-p-pf-ck' + k + '"><i>' + (k + 1) + '</i><span>' + t + '</span><b id="drl-p-pf-k' + k + '">·</b></div>';
        }).join(''), { w: 296, h: 182, cls: 'card purple' }) +
      I('drl-p-pf-dt', 480, 224, '<div class="hd" id="drl-p-pf-dh">detail</div><div class="drl-p-mono" id="drl-p-pf-d1">&nbsp;</div><div class="drl-p-mono" id="drl-p-pf-d2">&nbsp;</div>',
        { w: 296, h: 80, cls: 'card amber drl-p-tight hidden' }) +
      I('drl-p-pf-dec', 480, 312, '<div class="hd">ship it?</div><div class="drl-p-mono" id="drl-p-pf-x1">&nbsp;</div><div class="drl-p-mono" id="drl-p-pf-x2">&nbsp;</div>',
        { w: 296, h: 80, cls: 'card gray drl-p-tight hidden' }) +
      moral('drl-p-pf-m', 398, 'Check the baseline, the rewards and the time limit, then report every seed'),
    steps: [
      { line: [23, 24], say: 'Orbit Games trains a bot called Rook to collect coins. After <b>1 million steps</b> the return is still about ' + PF_V1[8] + ', and the curve is flat.', run: function (a) {
        a.draw('drl-p-pf-c');
      }, wait: 3000 },
      { line: [1, 3, 4, 5], say: 'Check 1: a <b>random agent</b> scores ' + PF_BASE + ' on average. Rook should beat 1.5 × ' + PF_BASE + ' = ' + PF_NEED + ', but it gets ' + PF_V1[8] + '. It has barely learned anything.', run: function (a) {
        a.show('drl-p-pf-rnd'); a.show('drl-p-pf-dt');
        pfFocus(a, 0);
        pfCheck(a, 0, false, '✗ ' + PF_V1[8]);
        pfDetail(a, 'check 1 · random baseline', 'random mean = <b>' + PF_BASE + '</b>, need &gt; ' + PF_NEED, 'run v1 = <b>' + PF_V1[8] + '</b> → not learning');
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'Check 2: a crash costs <b>−1,000</b> while a coin is worth +1. Value targets swing by thousands and training is unstable. The team changes the crash penalty to <b>−10</b>.', run: function (a) {
        pfFocus(a, 1);
        pfCheck(a, 1, true, '✓ fixed');
        pfDetail(a, 'check 2 · reward scale', 'max |r| = <b>' + commas(pfMaxAbs(PF_REW)) + '</b> → ✗', 'crash −1,000 → −10: max |r| = <b>' + pfMaxAbs(PF_REW2) + '</b> ✓');
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 15], say: 'Check 3: episodes stop at a <b>500-step time limit</b>, and the code treated that like a crash. Rook learned that the future is worth 0 there. With <code>done = term</code>, the target is ' + PF_TFIX.toFixed(1) + ', not ' + PF_TBUG + '.', run: function (a) {
        pfFocus(a, 2);
        pfCheck(a, 2, true, '✓ fixed');
        pfDetail(a, 'check 3 · r = 1, V(s′) = 150', 'bug: 1 + 0.99·150·(1 − 1) = <b>' + PF_TBUG + '</b>', 'fix: 1 + 0.99·150·(1 − 0) = <b>' + PF_TFIX.toFixed(1) + '</b>');
      }, wait: 3800 },
      { line: [4, 5], say: 'After both fixes the run learns: <b>' + PF_FIN[0] + '</b> after 1M steps, far above ' + PF_NEED + '. Check 1 now passes.', run: function (a) {
        a.add('drl-p-pf-c', 'dim');
        a.draw('drl-p-pf-s0');
        a.text('drl-p-pf-chh', 'episode return · after fixes');
        pfFocus(a, 0);
        pfCheck(a, 0, true, '✓ ' + PF_FIN[0]);
        pfDetail(a, 'check 1 · again', 'seed 1 = <b>' + PF_FIN[0] + '</b> &gt; ' + PF_NEED, 'learning ✓');
      }, wait: 3200 },
      { line: [17, 23], say: 'Check 4: one run can be luck. The team runs <b>5 seeds</b>. Four finish between 175 and 190, but seed 3 collapses to <b>' + PF_FIN[2] + '</b>.', run: function (a) {
        a.rm('drl-p-pf-c', 'drawn');
        range(4).forEach(function (j) { a.later(j * 250, function () { a.draw('drl-p-pf-s' + (j + 1)); }); });
        a.later(1000, function () { a.show('drl-p-pf-s2l'); });
        a.show('drl-p-pf-lg');
        a.text('drl-p-pf-chh', 'episode return · 5 seeds');
        pfFocus(a, 3);
        pfCheck(a, 3, null, '5 runs');
      }, wait: 3400 },
      { line: [18, 19, 20, 21], say: 'An honest report: mean <b>' + PF_REP.mean + '</b>, median ' + PF_REP.median + ', standard deviation ' + PF_REP.sd.toFixed(0) + ', worst ' + PF_REP.min + '. Reporting only the best seed (' + PF_REP.max + ') would hide the collapse.', run: function (a) {
        pfCheck(a, 3, true, '✓ reported');
        pfDetail(a, 'check 4 · report(finals)', 'mean <b>' + PF_REP.mean + '</b> · median <b>' + PF_REP.median + '</b>', 'sd <b>' + PF_REP.sd.toFixed(1) + '</b> · min <b>' + PF_REP.min + '</b> · max ' + PF_REP.max);
      }, wait: 3600 },
      { line: [23, 24], say: 'Is Rook better than the scripted bot (' + PF_RULE + ')? The mean is higher and ' + PF_BETTER + ' of 5 seeds beat it, but one seed fails badly. Decision: <b>hold</b>, fix the collapse, then run 10 seeds.', run: function (a) {
        pfFocus(a, -1);
        a.show('drl-p-pf-rule');
        a.show('drl-p-pf-dec'); tone(a, 'drl-p-pf-dec', 'red');
        a.set('drl-p-pf-x1', 'mean ' + PF_REP.mean + ' &gt; ' + PF_RULE + ' ✓ · ' + PF_BETTER + ' of 5 beat it');
        a.set('drl-p-pf-x2', 'worst seed ' + PF_REP.min + ' → <b>hold</b>, fix first');
      }, wait: 3800 },
      { say: 'Most RL bugs make no error message. They only make a curve flat or lucky, so run these checks before you change the algorithm.', run: function (a) {
        a.show('drl-p-pf-m');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rlx-bandit-recommendations': {
      facts: [
        ['Regret', 'Clicks (or sales) lost compared with always showing the best option: <code>best × visitors − what you got</code>'],
        ['A/B test', 'Fixed, even split for a planned time; gives an unbiased, precise effect size for every option'],
        ['Bandit', 'Moves traffic to the leader while it learns; earns more during the test, measures losers less precisely'],
        ['Margin of error', '95% margin of a rate ≈ <code>1.96 · √(p(1 − p) / n)</code>; fewer views on an option → wider margin']
      ],
      pitfalls: [
        'Letting the bandit send 0% to an option: it can never notice if that option gets better. Keep a small floor.',
        'Reading a bandit’s numbers like an A/B test: the split changed over time, so a simple average can be biased by day-of-week effects.',
        'Optimising clicks when the business cares about purchases or returns: choose the reward the team really wants.'
      ],
      uses: [
        'Homepage banners, email subject lines and news headlines that only live for days.',
        'Choosing which help article or product to show first while traffic keeps arriving.',
        'Contextual bandits add user features (device, region) so different users can get different winners.'
      ],
      interview: [
        { q: 'When would you choose an A/B test over a bandit?', a: 'When you need a precise, unbiased estimate of the effect, for example for prices or a big product change, or when the outcome is slow to arrive (such as retention after 30 days). A bandit fits short-lived choices where lost clicks during the test matter more.' },
        { q: 'What is regret in a bandit?', a: 'The total reward you lost compared with always choosing the best option. A good bandit keeps regret growing slowly, because it spends less and less traffic on worse options.' },
        { q: 'Why keep a minimum share for losing options?', a: 'Rates can change over time, and early estimates can be wrong. A small floor keeps collecting data on every option, so the bandit can correct itself.' }
      ]
    },
    'rlx-inventory': {
      facts: [
        ['State', 'What you need to decide well: here, cases left on Monday (0–3)'],
        ['Action', 'Cases to order, limited by shelf space: <code>a ≤ CAP − s</code>'],
        ['Reward', '<code>price · sold − cost · ordered − holding · left over</code>'],
        ['Finite horizon', 'Start after the last week with V = 0 and step back 52 weeks; V[s] is the expected profit for the year']
      ],
      pitfalls: [
        'Censored demand: when the shelf is empty you only see sales, not demand, so the log underestimates demand.',
        'Forgetting a cost (spoilage, delivery fee, lost goodwill from empty shelves): the plan then optimises the wrong thing.',
        'Trusting a plan built on old data: re-estimate the demand table each season.'
      ],
      uses: [
        'Restocking shops, spare parts and hospital supplies.',
        'Staffing and capacity planning: how many people to schedule next week.',
        'Any repeated decision with a known (or estimable) model: plan with dynamic programming before reaching for learning.'
      ],
      interview: [
        { q: 'How would you frame inventory control as an MDP?', a: 'State = stock on hand (plus orders in transit if there is a delay), action = order quantity, reward = revenue minus ordering, holding and stock-out costs, and the transition comes from the demand distribution.' },
        { q: 'Why might an RL policy match a simple rule?', a: 'Many inventory problems have an optimal policy of the form “order up to S”. Planning finds the right S from the numbers, and staff can then follow an easy rule.' },
        { q: 'When would you use learning instead of planning here?', a: 'When the model is unknown or too large to write down, for example many products sharing space with demand that depends on price and season. Then you can learn from simulated or logged data.' }
      ]
    },
    'rlx-sim-to-real': {
      facts: [
        ['Reality gap', 'The difference between simulator physics or sensors and the real world'],
        ['Domain randomization', 'Sample simulator settings (friction, mass, light, sensor noise) from a range every episode'],
        ['System identification', 'Measure real parameters (here friction) so the training range covers them'],
        ['Staged rollout', 'Shadow mode → small area → everywhere, with a metric that stops the rollout automatically']
      ],
      pitfalls: [
        'Judging a policy by its simulator score only: always test on the real system before trusting it.',
        'Randomising too wide a range: training gets harder and the policy becomes overly careful everywhere.',
        'Reporting one site-wide number: break results down by condition to find where the policy fails.'
      ],
      uses: [
        'Robot picking, walking and grasping trained in physics simulators.',
        'Self-driving and drone policies trained in simulated worlds.',
        'Any setting where real trials are slow, costly or unsafe.'
      ],
      interview: [
        { q: 'How do you reduce the sim-to-real gap?', a: 'Measure the real system and make the simulator closer (system identification), randomise the settings you cannot pin down, add realistic sensor noise and delays, and fine-tune with a small amount of real data.' },
        { q: 'Why can a randomized policy score lower in the simulator?', a: 'It must work across many settings, so it cannot exploit one specific value. It trades a little peak score for robustness.' },
        { q: 'How would you roll out a learned controller safely?', a: 'Run it in shadow mode (it suggests, a safe controller acts), then on a small area with limits such as speed caps, then widen it, with automatic stop rules on key metrics.' }
      ]
    },
    'rlx-pitfalls': {
      facts: [
        ['Random baseline', 'Measure a random agent first; a trained agent must clearly beat it'],
        ['Reward scale', 'Keep rewards roughly within ±10 (or normalise them) so value targets stay stable'],
        ['terminated vs truncated', 'Terminal: no future, target = r. Time limit: future still exists, target = r + γ·V(s′)'],
        ['Seeds', 'Run 5–10 seeds; report mean, median, spread and the worst run, not the best']
      ],
      pitfalls: [
        'Changing the algorithm before checking the environment, rewards and done flags.',
        'Cherry-picking the best seed: RL results vary a lot between seeds.',
        'Evaluating with exploration switched on, or on the training levels only.'
      ],
      uses: [
        'A checklist before every new RL project or environment.',
        'Code review of RL training code: look for the done flag, reward scale and seed handling.',
        'Comparing a learned policy with a scripted one before shipping it.'
      ],
      interview: [
        { q: 'Your RL agent is not learning. What do you check first?', a: 'Compare with a random baseline, check rewards are the right sign and scale, check terminated vs truncated handling, test on a tiny easy environment, and look at the value loss and entropy before tuning the algorithm.' },
        { q: 'Why does the truncation bug matter?', a: 'Treating a time limit as a terminal state tells the agent the future is worth zero at that step, which is false. Value estimates near the limit become wrong and can push the agent to strange behaviour.' },
        { q: 'How should you report RL results?', a: 'Run several seeds and report the mean or median with a spread (standard deviation or confidence interval), include failed runs, and compare with simple baselines under the same budget.' }
      ]
    }
  });
})();
