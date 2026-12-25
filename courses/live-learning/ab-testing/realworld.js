/* Experimentation & A/B Testing track: Real world lessons (level 'pro').
 * Interference and switchback tests · the decision meeting (interval vs bar, ramp, Japan timing) · why wins do not add up.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state (vis() + state()), so jumping lands on the same picture as playback.
 * Every class and id starts with abx- (shared CSS: core.css, intermediate.css; this level: realworld.css).
 * People, companies and figures are fictional examples (Komorebi, Hayate Delivery, Tsubame Travel are invented). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* match(lines, text...) -> indexes of the code lines that contain each text (code is never translated) */
  var match = function (lines) {
    var out = [];
    for (var i = 1; i < arguments.length; i++) {
      var k = -1;
      for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[i]) >= 0) { k = j; break; }
      if (k < 0) throw new Error('abx: code line not found: ' + arguments[i]);
      out.push(k);
    }
    return out;
  };
  /* spec: [from, to, ids] with `to` exclusive -> ids visible at step k */
  var vis = function (k, spec) {
    var on = [];
    spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(Array.isArray(s[2]) ? s[2] : s[2].split(' ')); });
    return on;
  };
  var allOf = function (spec) {
    var all = [];
    spec.forEach(function (s) { (Array.isArray(s[2]) ? s[2] : s[2].split(' ')).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return all;
  };
  var steps = function (o) {
    var all = allOf(o.spec);
    return o.says.map(function (say, k) {
      return {
        line: o.lines[k], say: say, wait: (o.waits && o.waits[k]) || 3600,
        run: function (a) {
          var on = vis(k, o.spec);
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  /* vertical bars: items = [[caption, tone], ...]; bar k has ids pre+k+'f' (fill) and pre+k+'v' (value) */
  var vbars = function (pre, items, h) {
    return '<div class="abx-vbs" style="height:' + h + 'px">' + items.map(function (it, k) {
      return '<div class="abx-vb ' + it[1] + '"><b class="abx-vv" id="' + pre + k + 'v">–</b>' +
        '<span class="abx-vt"><i id="' + pre + k + 'f"></i></span><small class="abx-vc">' + it[0] + '</small></div>';
    }).join('') + '</div>';
  };
  var bar = function (a, id, frac, txt) {
    a.css(id + 'f', 'height', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var wire = LL.wire;
  var hrow = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="abx-hn">' + label + '</span><span class="abx-ht"><i id="' + id + 'f"></i></span><b class="abx-hv" id="' + id + 'v">–</b>',
      { w: w, h: 38, cls: 'abx-row ' + t + ' hidden' });
  };
  var hset = function (a, id, frac, txt) {
    a.css(id + 'f', 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };
  var row = function (id, x, y, w, key, label, val, t) {
    return I(id, x, y, '<span class="abx-hk">' + key + '</span><span class="abx-hl">' + label + '</span><b class="abx-hv"' + (val[0] === '#' ? ' id="' + val.slice(1) + '">–' : '>' + val) + '</b>', { w: w, cls: 'abx-row ' + t + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Interference in a marketplace ======================= */
  var I_BEFORE = 2000, I_T = 1090, I_C = 970, I_ON = 103, I_OFF = 100;
  var I_NAIVE = I_T / I_C - 1, I_TOTAL = (I_T + I_C) / I_BEFORE - 1, I_SW = I_ON / I_OFF - 1;
  var I_SLOTS = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0];   /* one example random schedule, 10:00-22:00 */
  if (pc(I_NAIVE) !== '12.4%' || pc(I_TOTAL) !== '3.0%' || pc(I_SW) !== '3.0%' ||
    I_SLOTS.filter(function (s) { return s; }).length !== 6) throw new Error('marketplace-interference: data');
  var iSlots = I_SLOTS.map(function (s, i) { return 'abx-i-s' + i; });
  var I_CODE = [
    '# Hayate Delivery · Osaka · one shared courier pool · example data',
    'BEFORE = 2_000                    # orders a day, whole city',
    'T, C = 1_090, 970                 # user-level test, 50/50, ¥300 coupon',
    'naive = T / C - 1                 # +12.4%',
    'total = (T + C) / BEFORE - 1      # +3.0%: the city grew only 3%',
    '# control lost orders: couriers were busy with treatment orders',
    'ETA_C_BEFORE, ETA_C_DURING = 32, 38   # minutes',
    '# switchback: the whole city flips coupon on/off by 1-hour slot',
    'SLOTS = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0]   # random schedule',
    'ON, OFF = 103, 100                # orders per hour, average',
    'switch = ON / OFF - 1             # +3.0%',
    '# drop the first 15 minutes of each slot: carry-over'
  ];
  S.push({
    level: 'pro', id: 'marketplace-interference', title: 'Interference in a Marketplace', pillar: 'Design', file: 'switchback.py',
    tag: 'When treated and control users share couriers, stock or drivers, the treatment steals from the control and a user-level test <b>overstates</b> the effect. Randomise <b>time slots</b> or <b>regions</b> instead.',
    code: I_CODE.join('\n'),
    html: svg(wire('abx-i-wt', 'M 162 52 L 210 110', { cls: 'drawn hidden' }) + wire('abx-i-wc', 'M 162 172 L 210 140', { cls: 'drawn hidden' })) +
      I('abx-i-t', 20, 22, '<div class="hd">Treatment</div><div class="abx-small">¥300 coupon</div>', { w: 140, cls: 'card green hidden' }) +
      I('abx-i-c', 20, 142, '<div class="hd">Control</div><div class="abx-small">No coupon</div>', { w: 140, cls: 'card gray hidden' }) +
      I('abx-i-pool', 212, 66, '<div class="hd">Couriers</div><div class="abx-small">One pool for the whole city</div><div class="field"><i>Control ETA</i><b id="abx-i-eta">32 min</b></div>', { w: 178, cls: 'card blue hidden' }) +
      hrow('abx-i-ht', 20, 236, 370, 'Treatment', 'green') +
      hrow('abx-i-hc', 20, 280, 370, 'Control', 'gray') +
      I('abx-i-hl', 20, 324, 'Orders a day during the user-level test', { cls: 'label hidden' }) +
      row('abx-i-naive', 410, 12, 352, 'User test', 'Treatment ÷ control − 1', '+12.4%', 'amber') +
      row('abx-i-tot', 410, 56, 370, 'City', 'All orders vs before', '+3.0%', 'blue') +
      I('abx-i-sutva', 410, 108, 'Treatment orders took couriers, so control waited longer and ordered less. One unit’s treatment changed another unit’s outcome: <b>interference</b>.', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-i-swl', 410, 108, 'Switchback · whole city, 1-hour slots', { cls: 'label hidden' }) +
      I('abx-i-sw', 410, 130, iSlots.map(function (id, i) { return '<i class="abx-cell" id="' + id + '">' + (10 + i) + '</i>'; }).join(''), { w: 370, h: 30, cls: 'abx-slots hidden' }) +
      row('abx-i-swr', 410, 172, 370, 'Switch', 'On-slots ÷ off-slots − 1', '+3.0%', 'green') +
      I('abx-i-cost', 410, 224, '<b>Costs:</b> only a few dozen slots, so more noise; orders placed just before a switch spill over, so drop the first 15 minutes of each slot.', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-i-geo', 410, 224, '<b>Other designs:</b> randomise by <b>region</b> (geo test) when areas do not share supply, or by friend group in social products.', { w: 370, cls: 'abx-note purple hidden' }) +
      moral('abx-i-moral', 398, 'Randomise at the level where users share resources'),
    steps: steps({
      spec: [
        [0, 10, 'abx-i-t abx-i-c abx-i-pool abx-i-wt abx-i-wc'], [1, 10, 'abx-i-ht abx-i-hc abx-i-hl abx-i-naive'], [2, 10, 'abx-i-tot'], [3, 5, 'abx-i-sutva'],
        [5, 10, ['abx-i-swl', 'abx-i-sw'].concat(iSlots)], [6, 10, 'abx-i-swr'], [7, 8, 'abx-i-cost'], [8, 9, 'abx-i-geo'], [9, 10, 'abx-i-moral']
      ],
      lines: [match(I_CODE, '# Hayate', 'BEFORE ='), match(I_CODE, 'T, C =', 'naive ='), match(I_CODE, 'total ='), match(I_CODE, '# control lost', 'ETA_C'), match(I_CODE, '# control lost'),
        match(I_CODE, '# switchback', 'SLOTS ='), match(I_CODE, 'ON, OFF', 'switch ='), match(I_CODE, '# drop the first'), match(I_CODE, '# switchback'), match(I_CODE, 'switch =')],
      says: [
        'Hayate Delivery, a fictional food-delivery app in Osaka, tests a <b>¥300 coupon</b>. Half the customers get it. Every order in the city uses <b>one courier pool</b>.',
        'User-level result: treatment <b>1,090</b> orders a day, control <b>970</b>. That is <b>+12.4%</b>. The team prepares a city-wide launch.',
        'But the whole city went from 2,000 to 2,060 orders a day: only <b>+3.0%</b>. If the coupon really added 12%, where did the rest go?',
        'Coupon orders kept couriers busy. Control customers saw delivery times rise from <b>32 to 38 minutes</b>, and some gave up. Control got <b>worse</b>, which inflates the gap.',
        'The test assumes one user’s arm does not change another user’s outcome. A shared pool breaks that. The control group is no longer a “world without coupons”.',
        'A <b>switchback</b> test randomises time instead of users: in each 1-hour slot the whole city has the coupon on or off, by a random schedule.',
        'On-slots average <b>103</b> orders an hour, off-slots <b>100</b>: <b>+3.0%</b>, the same as the city total. That is the number to plan with.',
        'The price: a few dozen slots are far fewer units than thousands of users, so results are noisier. Orders placed just before a switch spill over, so drop the first minutes of each slot.',
        'Other designs follow the same idea: randomise by <b>region</b> when areas do not share couriers, or by friend group in a social app.',
        'Randomise at the level where users share resources, or the control group pays for the treatment.'
      ],
      waits: [3800, 3600, 3800, 4200, 4000, 3800, 3600, 4200, 3600, 3400],
      state: function (a, k) {
        hset(a, 'abx-i-ht', I_T / 1200, comma(I_T));
        hset(a, 'abx-i-hc', I_C / 1200, comma(I_C));
        a.text('abx-i-eta', k >= 3 ? '38 min' : '32 min');
        tone(a, 'abx-i-pool', k >= 3 ? 'red' : 'blue');
        I_SLOTS.forEach(function (s, i) { tone(a, iSlots[i], s ? 'green' : 'gray'); a.rm(iSlots[i], 'abx-on'); if (s) a.add(iSlots[i], 'abx-on'); });
        a.rm('abx-i-hc abx-i-naive abx-i-tot', 'glow');
        if (k === 2) a.add('abx-i-tot', 'glow');
        if (k === 3) { a.add('abx-i-hc', 'glow'); if (!a.instant) a.send('abx-i-t', 'abx-i-pool', '¥300', 'ok'); }
      }
    })
  });

  /* ======================= 2. The decision meeting ======================= */
  var D_PT = 1.2, D_LO = 0.1, D_HI = 2.3, D_BAR = 0.5;   /* revenue per visitor, % lift, 95% CI; bar = lift that pays for the change */
  var D_ZONE = D_LO > D_BAR ? 'ship' : D_LO > 0 ? 'ship-small' : D_HI > 0 ? 'unclear' : 'kill';
  if (D_ZONE !== 'ship-small' || Math.abs((D_LO + D_HI) / 2 - D_PT) > 1e-9) throw new Error('ship-decision: data');
  var dx = function (v) { return 40 + (v + 1) * 82; };   /* -1% .. +3% across 328 px */
  var D_CODE = [
    '# Tsubame Travel · new checkout · 3 weeks · example data',
    'RPV = {"lift": 1.2, "ci": (0.1, 2.3)}         # % revenue per visitor',
    'CONV = {"lift": 0.9, "ci": (-0.2, 2.0)}       # % bookings',
    'PAY_ERR = {"lift": 0.02, "ci": (-0.01, 0.05)}  # points, guardrail',
    'BAR = 0.5            # % lift that pays for building and running it',
    'lo, hi = RPV["ci"]',
    'if lo > BAR:   zone = "ship"',
    'elif lo > 0:   zone = "ship small, watch"      # <- here',
    'elif hi > 0:   zone = "no evidence yet"',
    'else:          zone = "kill"',
    'RAMP = [10, 50, 100]  # % of traffic; roll back if PAY_ERR > +0.05',
    '# hold the ramp during Golden Week; compare with normal weeks'
  ];
  var dZones = [
    ['abx-d-z0', 'Ship', 'Whole interval above the bar', 'green'],
    ['abx-d-z1', 'Ship small', 'Above 0, but crosses the bar', 'blue'],
    ['abx-d-z2', 'Unclear', 'Interval crosses 0', 'amber'],
    ['abx-d-z3', 'Kill', 'Whole interval below 0', 'red']
  ];
  var dZoneIds = dZones.map(function (z) { return z[0]; });
  S.push({
    level: 'pro', id: 'ship-decision', title: 'The Decision Meeting: Ship, Iterate or Kill', pillar: 'Decision', file: 'decision.py',
    tag: 'Compare the <b>interval</b> with zero <b>and</b> with the lift that pays for the change, check the guardrails, then ship with a <b>staged ramp</b> and a written memo.',
    code: D_CODE.join('\n'),
    html: svg(wire('abx-d-ax', 'M 40 250 L 368 250', { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-d-zero', 'M ' + dx(0) + ' 196 L ' + dx(0) + ' 250', { marker: 'none', cls: 'drawn dashed hidden' }) +
        wire('abx-d-bar', 'M ' + dx(D_BAR) + ' 196 L ' + dx(D_BAR) + ' 250', { marker: 'none', cls: 'abx-barline drawn hidden' })) +
      row('abx-d-r0', 20, 12, 370, 'Primary', 'Revenue per visitor', '+1.2% [0.1, 2.3]', 'green') +
      row('abx-d-r1', 20, 56, 370, 'Second', 'Bookings', '+0.9% [−0.2, 2.0]', 'blue') +
      row('abx-d-r2', 20, 100, 370, 'Guard', 'Payment errors (pts)', '+0.02 [−0.01, 0.05]', 'amber') +
      row('abx-d-r3', 20, 144, 370, 'Guard', 'Page load p95', '+40 ms', 'gray') +
      I('abx-d-ci', dx(D_LO), 216, '', { w: dx(D_HI) - dx(D_LO), h: 12, cls: 'abx-cibar blue hidden' }) +
      I('abx-d-pt', dx(D_PT) - 8, 214, '', { w: 16, h: 16, cls: 'abx-cipt hidden' }) +
      I('abx-d-bl', dx(D_BAR) + 4, 194, 'bar +0.5%', { cls: 'label hidden' }) +
      [-1, 0, 1, 2, 3].map(function (v, i) { return I('abx-d-t' + i, dx(v) - 20, 258, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%', { w: 40, cls: 'abx-tick hidden' }); }).join('') +
      I('abx-d-gw', 20, 290, '<b>Japan timing:</b> Golden Week (late April to early May) changes travel booking. Hold the ramp through it and judge against normal weeks.', { w: 370, cls: 'abx-note purple hidden' }) +
      dZones.map(function (z, i) { return row(z[0], 410, 12 + i * 44, i ? 370 : 352, z[1], z[2], '', z[3]); }).join('') +
      I('abx-d-ramp', 410, 196, '<div class="hd">Ramp with a rollback rule</div><div class="abx-chips"><span class="chip blue">10% · 3 days</span><span class="abx-arw">→</span>' +
        '<span class="chip blue">50% · 1 week</span><span class="abx-arw">→</span><span class="chip green">100%</span></div>' +
        '<div class="abx-small">Roll back at once if payment errors rise more than <b>+0.05 pts</b>.</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-d-memo', 410, 12, '<div class="hd">Decision memo · one page</div>' +
        '<div class="abx-small"><b>Decision:</b> ship with a ramp</div><div class="abx-small"><b>Evidence:</b> RPV +1.2% (0.1 to 2.3)</div>' +
        '<div class="abx-small"><b>Risk:</b> payment errors, watched in the ramp</div><div class="abx-small"><b>Next:</b> test a shorter form for repeat guests</div>', { w: 352, cls: 'card purple hidden' }) +
      moral('abx-d-moral', 398, 'Decide on the interval, ramp with a rollback, write it down'),
    steps: steps({
      spec: [
        [0, 9, 'abx-d-r0 abx-d-r1 abx-d-r2 abx-d-r3'], [1, 9, ['abx-d-ax', 'abx-d-zero', 'abx-d-bar', 'abx-d-ci', 'abx-d-pt', 'abx-d-bl', 'abx-d-t0', 'abx-d-t1', 'abx-d-t2', 'abx-d-t3', 'abx-d-t4']],
        [2, 7, dZoneIds], [5, 7, 'abx-d-ramp'], [6, 9, 'abx-d-gw'], [7, 9, 'abx-d-memo'], [8, 9, 'abx-d-moral']
      ],
      lines: [match(D_CODE, 'RPV =', 'CONV =', 'PAY_ERR ='), match(D_CODE, 'BAR =', 'lo, hi'), match(D_CODE, 'if lo > BAR', 'elif lo > 0', 'elif hi > 0', 'else:'), match(D_CODE, 'elif lo > 0'),
        match(D_CODE, 'PAY_ERR ='), match(D_CODE, 'RAMP ='), match(D_CODE, '# hold the ramp'), match(D_CODE, 'elif lo > 0', 'RAMP ='), match(D_CODE, 'elif lo > 0')],
      says: [
        'Tsubame Travel, a fictional booking site, tested a new checkout for three weeks. The scorecard: revenue per visitor <b>+1.2%</b>, interval 0.1% to 2.3%.',
        'Put the primary interval on a line with two marks: <b>zero</b>, and the <b>bar</b>: the +0.5% lift that pays for building and running the new checkout.',
        'A simple decision table, agreed before the test: where the interval sits against zero and the bar decides between ship, ship small, unclear and kill.',
        'Here the whole interval is above zero, but it crosses the bar: <b>ship small and watch</b>. Probably worth it, not certain.',
        'Now the guardrails. Payment errors: +0.02 points, interval −0.01 to +0.05. No clear harm, but a real rise is still possible.',
        'So ship with a <b>ramp</b>: 10% of traffic for 3 days, 50% for a week, then 100%. A written rule rolls it back at once if payment errors rise more than 0.05 points.',
        'Timing in Japan: <b>Golden Week</b>, late April to early May, changes how people book travel. Hold the ramp through it and judge the numbers against normal weeks.',
        'Write a one-page memo: the decision, the evidence with intervals, the risks being watched, and the next test. Months later, nobody has to guess why.',
        'A good decision uses the interval against a business bar, respects the guardrails, ramps with a rollback rule, and is written down.'
      ],
      waits: [3800, 4000, 3800, 3600, 3800, 4200, 4200, 4000, 3600],
      state: function (a, k) {
        a.rm(dZoneIds.concat(['abx-d-r2', 'abx-d-ci']), 'glow');
        dZoneIds.forEach(function (id) { a.rm(id, 'dim'); });
        if (k >= 3) { a.add('abx-d-z1', 'glow'); ['abx-d-z0', 'abx-d-z2', 'abx-d-z3'].forEach(function (id) { a.add(id, 'dim'); }); }
        if (k === 1) a.add('abx-d-ci', 'glow');
        if (k === 4) a.add('abx-d-r2', 'glow');
      }
    })
  });

  /* ======================= 3. Why wins do not add up ======================= */
  var G_WINS = [2.1, 1.8, 1.5, 1.4, 1.3, 1.3, 1.2, 1.2, 1.1, 1.1];
  var G_SUM = G_WINS.reduce(function (s, v) { return s + v; }, 0);
  var G_HOLD = 4100, G_REST = 4350, G_REAL = G_REST / G_HOLD - 1;
  var G_RERUN = [[2.1, 1.2], [1.8, 0.9], [1.5, 0.8]];
  if (G_SUM.toFixed(1) !== '14.0' || pc(G_REAL) !== '6.1%') throw new Error('winners-curse: data');
  var GS = 17;   /* px per percentage point */
  var gSegs = G_WINS.map(function (v, i) { return 'abx-g-w' + i; });
  var gTop = []; G_WINS.reduce(function (y, v, i) { gTop[i] = y - v * GS; return y - v * GS; }, 330);
  var G_CODE = [
    '# Komorebi · 10 launches in six months, each a significant win',
    'WINS = [2.1, 1.8, 1.5, 1.4, 1.3, 1.3, 1.2, 1.2, 1.1, 1.1]   # % lift',
    'print(round(sum(WINS), 1))      # 14.0 -> the slide says +14%',
    '# 5% of users kept on January\'s site all along: a global holdout',
    'HOLDOUT, EVERYONE = 4_100, 4_350   # yen revenue per user',
    'print(f"{EVERYONE / HOLDOUT - 1:.1%}")   # 6.1%: the real total',
    'RERUN = [(2.1, 1.2), (1.8, 0.9), (1.5, 0.8)]   # first test, re-test',
    '# why: winner\'s curse, novelty, overlap, dilution',
    '# plan with the holdout number, re-test big surprises'
  ];
  var gWhy = [
    ['abx-g-y0', '1', 'Winner’s curse: shipped wins were lucky on average', 'red'],
    ['abx-g-y1', '2', 'Novelty: early lifts fade', 'amber'],
    ['abx-g-y2', '3', 'Overlap: two fixes for the same problem', 'purple'],
    ['abx-g-y3', '4', 'Dilution: a checkout lift is smaller site-wide', 'blue']
  ];
  S.push({
    level: 'pro', id: 'winners-curse', title: 'Why Wins Don’t Add Up', pillar: 'Impact', file: 'holdout.py',
    tag: 'Ten “+1.4%” wins rarely make +14%. Selected wins are inflated, effects fade and overlap, and lifts on a few users get <b>diluted</b>. A long-term <b>holdout</b> measures the real total.',
    code: G_CODE.join('\n'),
    html:
      I('abx-g-rl', 20, 10, '<span class="region-l">Total lift, six months</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      gSegs.map(function (id, i) { return I(id, 70, gTop[i], '', { w: 90, h: G_WINS[i] * GS - 2, cls: 'abx-seg ' + (i % 2 ? 'blue' : 'purple') + ' hidden' }); }).join('') +
      I('abx-g-sv', 60, gTop[9] - 26, '+14.0%', { w: 110, cls: 'abx-colv abx-big hidden' }) +
      I('abx-g-sl', 50, 338, 'Sum of 10 test results', { w: 130, cls: 'abx-tick hidden' }) +
      I('abx-g-hb', 230, 330 - 6.1 * GS, '', { w: 90, h: 6.1 * GS, cls: 'abx-seg green hidden' }) +
      I('abx-g-hv', 220, 330 - 6.1 * GS - 26, '+6.1%', { w: 110, cls: 'abx-colv abx-big hidden' }) +
      I('abx-g-hl', 210, 338, 'Holdout comparison', { w: 130, cls: 'abx-tick hidden' }) +
      gWhy.map(function (y, i) { return row(y[0], 410, 12 + i * 48, i ? 370 : 352, y[1], y[2], '', y[3]); }).join('') +
      I('abx-g-rr', 410, 210, '<div class="hd">Re-tests of the top three</div>' + G_RERUN.map(function (r) {
        return '<div class="field"><i>First test +' + r[0].toFixed(1) + '%</i><b>Re-test +' + r[1].toFixed(1) + '%</b></div>';
      }).join(''), { w: 370, cls: 'card red hidden' }) +
      I('abx-g-dil', 410, 210, 'A +2.0% lift for the 30% of users who reach checkout is about <b>+0.6%</b> for the whole site. Always convert to site-wide impact.', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-g-act', 410, 210, '<div class="hd">What to do</div><div class="abx-small">✓ Keep a small long-term holdout (here 5%)</div>' +
        '<div class="abx-small">✓ Re-test surprising wins before betting on them</div><div class="abx-small">✓ Report site-wide, diluted impact</div>' +
        '<div class="abx-small">✓ Plan with the holdout number</div>', { w: 370, cls: 'card green hidden' }) +
      moral('abx-g-moral', 398, 'Plan with the holdout, not the sum of the slides'),
    steps: steps({
      spec: [
        [0, 10, ['abx-g-rl', 'abx-g-sv', 'abx-g-sl'].concat(gSegs)], [1, 10, 'abx-g-hb abx-g-hv abx-g-hl'], [2, 10, 'abx-g-y0'], [2, 4, 'abx-g-rr'],
        [4, 10, 'abx-g-y1'], [5, 10, 'abx-g-y2'], [6, 10, 'abx-g-y3'], [6, 7, 'abx-g-dil'], [7, 10, 'abx-g-act'], [9, 10, 'abx-g-moral']
      ],
      lines: [match(G_CODE, 'WINS =', 'print(round'), match(G_CODE, '# 5% of users', 'HOLDOUT,', 'print(f"'), match(G_CODE, 'RERUN ='), match(G_CODE, 'RERUN ='),
        match(G_CODE, '# why:'), match(G_CODE, '# why:'), match(G_CODE, '# why:'), match(G_CODE, '# plan with'), match(G_CODE, 'HOLDOUT,'), match(G_CODE, '# plan with')],
      says: [
        'Komorebi shipped <b>10 winning tests</b> in six months. Each was significant; added up, the lifts make <b>+14.0%</b>. That is what the planning slide says.',
        'But 5% of users were kept on January’s site all along: a <b>global holdout</b>. Revenue per user: ¥4,350 for everyone else, ¥4,100 in the holdout. The real total: <b>+6.1%</b>.',
        'Reason 1, the <b>winner’s curse</b>. Every estimate has noise. Tests only ship when the estimate clears the bar, so shipped estimates are, on average, too high.',
        'Re-testing the top three shows it: +2.1% became +1.2%, +1.8% became +0.9%, +1.5% became +0.8%. Real wins, but smaller than they first looked.',
        'Reason 2, <b>novelty</b>: some lifts were measured in the first weeks and faded afterwards.',
        'Reason 3, <b>overlap</b>: two tests fixed the same checkout drop-off in different ways. The first fix took most of the gain; the second adds little on top.',
        'Reason 4, <b>dilution</b>: a +2.0% lift for the 30% of users who reach checkout is about +0.6% for the whole site. Adding raw lifts mixes different populations.',
        'So keep a small long-term holdout, re-test surprising wins, report site-wide impact, and use the holdout number for planning.',
        'A holdout has a cost: those 5% miss improvements for months. Keep it small and refresh it every half year or so; the honest total is worth it.',
        'Wins do not simply add up. The holdout tells you what all of them really did together.'
      ],
      waits: [3800, 4200, 4000, 4000, 3200, 3800, 4000, 3800, 3800, 3400],
      state: function (a, k) {
        a.rm(gSegs.slice(0, 3), 'glow');
        if (k === 3) a.add(gSegs.slice(0, 3), 'glow');
        if (k === 1) a.flash('abx-g-hb');
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'marketplace-interference': {
      facts: [['Interference', 'One unit’s treatment changes another unit’s outcome (shared supply, network effects)'],
        ['SUTVA', 'Stable unit treatment value assumption: no interference, one version of each treatment'],
        ['Switchback test', 'Randomise time slots for a whole market; on and off alternate on a random schedule'],
        ['Carry-over', 'Effects of one slot spilling into the next; handled with burn-in periods'],
        ['Geo / cluster test', 'Randomise regions or groups that do not share resources']],
      pitfalls: ['Trusting a user-level test in a two-sided marketplace with shared supply.',
        'Switchback slots so short that carry-over dominates, or so long that there are too few units.',
        'A fixed on/off pattern that lines up with time-of-day demand.',
        'Analysing switchback data as if every order were an independent unit.'],
      uses: ['Ride-hailing and delivery companies use switchbacks for pricing and dispatch changes.',
        'Retailers run geo tests for regional pricing or advertising.',
        'Social products randomise clusters of connected users.'],
      interview: [{ q: 'Why can a user-level test overstate a coupon’s effect in a delivery marketplace?', a: 'Treatment orders use the shared courier pool, so control customers face longer delivery times and order less. The control is depressed by the treatment, which widens the gap beyond the true market-level effect.' },
        { q: 'What are the trade-offs of a switchback design?', a: 'It removes interference between arms within a slot, but there are far fewer units, so variance is higher; carry-over between slots needs burn-in periods; and the schedule must be randomised and balanced across time of day and day of week.' }]
    },
    'ship-decision': {
      facts: [['Practical significance bar', 'The smallest lift that pays for building, running and maintaining the change'],
        ['Decision table', 'Agreed mapping from interval position (vs 0 and the bar) to ship / iterate / kill'],
        ['Staged ramp', 'Increase exposure in steps (e.g. 10% → 50% → 100%) while watching guardrails'],
        ['Rollback rule', 'A pre-written threshold that reverts the change automatically or at once'],
        ['Decision memo', 'Decision, evidence with intervals, risks, monitoring and next steps on one page']],
      pitfalls: ['Shipping on “significant” alone when the effect is too small to pay for itself.',
        'Killing a change because the point estimate is small, when the interval says “unclear”.',
        'Ramping to 100% in one go with no rollback rule.',
        'Judging results gathered in an unusual period, such as a national holiday, as if they were normal weeks.'],
      uses: ['Weekly experiment reviews with a standard decision table.',
        'Feature-flag tools that ramp traffic and roll back on alerts.',
        'An archive of decision memos that new team members can search.'],
      interview: [{ q: 'The interval for your lift is +0.1% to +2.3% and the change needs +0.5% to pay off. What do you recommend?', a: 'The effect is very likely positive but may be below the bar. If the change is cheap to run and easy to reverse, ship with a staged ramp and guardrails; if it is costly, run longer or iterate to tighten the interval.' },
        { q: 'Why ramp gradually after a successful test?', a: 'The test may miss rare failures, load effects or segments that behave differently at full scale. A ramp limits the blast radius, and a rollback rule turns monitoring into a fast decision.' }]
    },
    'winners-curse': {
      facts: [['Winner’s curse', 'Effects selected because they were significant are biased upward on average'],
        ['Global holdout', 'A small share of users kept on the old experience across many launches'],
        ['Dilution', 'Site-wide impact = lift among triggered users × share of users triggered (roughly)'],
        ['Replication', 'Re-running a test to confirm a surprising or very large effect'],
        ['Shrinkage', 'Pulling noisy estimates toward a typical effect size before forecasting']],
      pitfalls: ['Summing the lifts of shipped tests into a yearly impact figure.',
        'Forecasting revenue from underpowered tests’ point estimates.',
        'Letting a holdout grow stale for years so it no longer reflects the product.',
        'Mixing lifts measured on different populations without dilution.'],
      uses: ['Product organisations report yearly impact from a long-term holdout.',
        'Big surprising wins get a confirmation test before major investment.',
        'Planning teams apply a discount to test-based forecasts.'],
      interview: [{ q: 'Ten shipped tests each showed about +1.4%. Why might the total be well under +14%?', a: 'Selection inflates significant estimates (winner’s curse), early lifts can fade, changes can overlap or interact, and lifts measured on subsets must be diluted to site-wide terms. A long-term holdout measures the combined effect directly.' },
        { q: 'What does a global holdout cost?', a: 'Those users miss every improvement for the holdout period, which is a real cost in revenue and experience, so it is kept small (a few percent) and refreshed regularly.' }]
    }
  });
})();
