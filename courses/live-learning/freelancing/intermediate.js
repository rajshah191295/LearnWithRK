/* Freelancing & Consulting track: Intermediate lessons (level 'mid'): the client pipeline, pricing models,
 * and a proposal that wins. Stage is 800 x 450 px; NOTES panel lines are found by key (notes().at).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items; jumping replays the steps. Classes and ids start with fz2-
 * (CSS: intermediate.css; shared fz- pieces in core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 4. Finding Clients: The Pipeline ======================= */
  var cp = notes([
    ['h', '# Finding Clients: The Pipeline'],
    ['h2', 'Every client passes four stages: lead, call, proposal, won'],
    ['', ''],
    ['q', '# One quarter, four channels (example)'],
    ['cold', '- Cold outreach: 40 → 4 → 2 → 0'],
    ['plat', '- Platforms: 20 → 5 → 3 → 1'],
    ['net', '- Network (past colleagues): 8 → 4 → 2 → 1'],
    ['ref', '- Referrals: 6 → 4 → 3 → 2'],
    ['', ''],
    ['tot', '# Totals'],
    ['tot1', '- 74 leads became 4 clients (5%)'],
    ['rate', '- Win rate per lead: referrals 33%, cold 0%'],
    ['', ''],
    ['hrs', '# Sales hours per win'],
    ['hrs1', '- Referrals 2.5 h · network 10 h · platforms 20 h'],
    ['', ''],
    ['plan', '# Build the referral engine'],
    ['plan1', '- Ask every happy client for one introduction'],
    ['plan2', '- Keep every lead in one simple list'],
    ['plan3', '- Follow up twice; most replies come late'],
    ['jp', '- In Japan, an introduction (紹介) opens many doors']
  ], 'client-pipeline');
  var CP_ST = ['Leads', 'Calls', 'Proposals', 'Won'];
  var CP = [
    ['Cold outreach', [40, 4, 2, 0], 25, 'red'],
    ['Platforms', [20, 5, 3, 1], 20, 'amber'],
    ['Network', [8, 4, 2, 1], 10, 'blue'],
    ['Referrals', [6, 4, 3, 2], 5, 'green']
  ];
  var CP_TOT = [0, 1, 2, 3].map(function (s) { return CP.reduce(function (t, c) { return t + c[1][s]; }, 0); });
  var CP_WIN = CP.map(function (c) { return Math.round(c[1][3] / c[1][0] * 100); });
  var CP_HPW = CP.map(function (c) { return c[1][3] ? c[2] / c[1][3] : null; });
  var CP_ALL = Math.round(CP_TOT[3] / CP_TOT[0] * 100);
  if (CP_TOT.join() !== '74,17,10,4' || CP_WIN.join() !== '0,5,13,33' || CP_ALL !== 5 || CP_HPW[3] !== 2.5 || CP_HPW[2] !== 10 || CP_HPW[1] !== 20 || CP_HPW[0] !== null) throw new Error('client-pipeline: data');
  var cpRow = function (c, r) {
    return '<div class="fz2-row hidden" id="fz2-cp-r' + r + '"><b>' + c[0] + '</b>' +
      c[1].map(function (v) {
        return '<div class="fz2-cell ' + c[3] + '"><i style="width:' + (v / 40 * 100).toFixed(1) + '%"></i><em>' + v + '</em></div>';
      }).join('') +
      '<div class="fz2-rate ' + c[3] + ' hidden" id="fz2-cp-p' + r + '">' + CP_WIN[r] + '%</div></div>';
  };
  var cpFun = CP_TOT.map(function (v, k) {
    var w = Math.round(30 + 70 * Math.sqrt(v / CP_TOT[0]));
    return '<div class="fz2-funr"><span class="fz2-funl">' + CP_ST[k] + '</span><div class="fz2-fun ' + ['gray', 'blue', 'purple', 'green'][k] + '" style="width:' + w + 'px">' + v + '</div></div>';
  }).join('');
  var CP_ROWS = 'fz2-cp-r0 fz2-cp-r1 fz2-cp-r2 fz2-cp-r3';
  var CP_RATES = 'fz2-cp-p0 fz2-cp-p1 fz2-cp-p2 fz2-cp-p3';
  var cpPaint = painter(CP_ROWS + ' ' + CP_RATES + ' fz2-cp-mx fz2-cp-ratehd fz2-cp-fun fz2-cp-hpw fz2-cp-plan fz2-cp-moral');
  S.push({
    level: 'mid', id: 'client-pipeline', title: 'Finding Clients: The Pipeline', pillar: 'Sales', file: 'client-pipeline.md',
    tag: 'Track leads through <b>four stages</b> and see which channels really bring clients.',
    code: cp.code,
    html:
      I('fz2-cp-mx', 20, 30, '<div class="hd">This quarter’s pipeline</div><div class="fz2-mx">' +
        '<span>Channel</span>' + CP_ST.map(function (s) { return '<span>' + s + '</span>'; }).join('') +
        '<span class="hidden" id="fz2-cp-ratehd">Win %</span>' +
        CP.map(cpRow).join('') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('fz2-cp-fun', 560, 30, '<div class="hd">Total funnel</div>' + cpFun +
        '<div class="fz-cap" style="text-align:center;margin-top:4px">' + F('{p}% of leads became clients', { p: CP_ALL }) + '</div>',
        { w: 220, cls: 'card purple hidden' }) +
      I('fz2-cp-hpw', 20, 252, '<div class="hd">Sales hours per new client</div>' +
        CP.map(function (c, r) {
          return '<div class="fz-line ' + c[3] + '"><span>' + c[0] + ' (' + c[2] + ' h)</span><b>' + (CP_HPW[r] === null ? 'no win yet' : CP_HPW[r] + ' h') + '</b></div>';
        }).join(''), { w: 330, cls: 'card blue hidden' }) +
      I('fz2-cp-plan', 370, 252, '<div class="hd">Next quarter’s plan</div>' +
        '<div class="fz-line green"><span>Ask each happy client for an introduction</span></div>' +
        '<div class="fz-line blue"><span>One lead list, updated every Friday</span></div>' +
        '<div class="fz-line amber"><span>Follow up twice before you give up</span></div>', { w: 410, cls: 'card green hidden' }) +
      moral('fz2-cp-moral', 'Warm leads win: build the referral engine'),
    steps: [
      { line: cp.at('h', 'h2'), say: 'Every client passes <b>four stages</b>: a lead, a first call, a proposal, and finally a win. The list of all of them is your pipeline.', run: function (a) {
        cpPaint(a, 'fz2-cp-mx');
      }, wait: 3400 },
      { line: cp.at('q', 'cold'), say: F('<b>Cold outreach</b>: {a} messages to strangers, {b} calls, {c} proposals and no client this quarter.', { a: CP[0][1][0], b: CP[0][1][1], c: CP[0][1][2] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0');
      }, wait: 3400 },
      { line: cp.at('plat'), say: F('<b>Platforms</b> bring many leads ({a}) but heavy competition on price: one client.', { a: CP[1][1][0] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0 fz2-cp-r1');
      }, wait: 3400 },
      { line: cp.at('net'), say: '<b>Your network</b>, such as past colleagues and old managers, gives fewer leads, but half of them want a call.', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0 fz2-cp-r1 fz2-cp-r2');
      }, wait: 3400 },
      { line: cp.at('ref'), say: F('<b>Referrals</b> from happy clients: only {a} leads, yet {b} of them became clients.', { a: CP[3][1][0], b: CP[3][1][3] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx ' + CP_ROWS); a.flash('fz2-cp-r3');
      }, wait: 3400 },
      { line: cp.at('tot', 'tot1'), say: F('In total <b>{l} leads</b> became {w} clients: {p}%. A pipeline needs many more leads than the clients you want.', { l: CP_TOT[0], w: CP_TOT[3], p: CP_ALL }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun ' + CP_ROWS);
      }, wait: 3800 },
      { line: cp.at('rate'), say: F('Per channel, the <b>win rate</b> is very different: {r}% for referrals, {c}% for cold outreach.', { r: CP_WIN[3], c: CP_WIN[0] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd ' + CP_ROWS + ' ' + CP_RATES);
        a.flash('fz2-cp-p3');
      }, wait: 3600 },
      { line: cp.at('hrs', 'hrs1'), say: F('Count your time too: a referral client cost <b>{r} hours</b> of sales work, a platform client {p} hours.', { r: CP_HPW[3], p: CP_HPW[1] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 3800 },
      { line: cp.at('plan', 'plan1', 'plan2', 'plan3', 'jp'), say: 'So invest where it works: <b>ask for introductions</b>, keep one lead list, and follow up. In Japan, an introduction (紹介) carries real weight.', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw fz2-cp-plan ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 4000 },
      { say: '<b>Warm leads</b> win more often: build the referral engine.', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw fz2-cp-plan fz2-cp-moral ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Hourly, Fixed or Value? ======================= */
  var pm = notes([
    ['h', '# Hourly, Fixed or Value?'],
    ['h2', 'One project, three ways to price it'],
    ['', ''],
    ['job', '# The job (example)'],
    ['job1', '- Sales dashboard for Hoshino Logistics'],
    ['job2', '- Estimate 60 h, your rate ¥8,500/h'],
    ['', ''],
    ['hr', '# Hourly: 60 h × ¥8,500 = ¥510,000'],
    ['hr1', '- Client pays for every extra hour'],
    ['fx', '# Fixed: (60 h + 25% buffer) × ¥8,500 = ¥637,500'],
    ['fx1', '- You keep the gain if you are fast'],
    ['vl', '# Value: 15% of ¥4.8M yearly saving = ¥720,000'],
    ['vl1', '- Price follows the result, not the hours'],
    ['', ''],
    ['eff', '# Effective rate = price ÷ actual hours'],
    ['eff1', '- At 60 h: ¥8,500 · ¥10,625 · ¥12,000'],
    ['eff2', '- At 90 h: ¥8,500 · ¥7,083 · ¥8,000'],
    ['', ''],
    ['risk', '# Who carries the overrun risk?'],
    ['risk1', '- Hourly: the client · fixed and value: you'],
    ['', ''],
    ['use', '# When to use which'],
    ['use1', '- Hourly: unclear scope, ongoing help'],
    ['use2', '- Fixed: clear scope and deliverables'],
    ['use3', '- Value: a measurable result you can move'],
    ['mix', '- Mix: paid discovery hourly, then fixed build']
  ], 'pricing-models');
  var PM_EST = 60, PM_RATE = 8500, PM_BUF = 0.25, PM_VALUE = 4800000, PM_VPCT = 0.15, PM_ACT = 90, PM_FLOOR = 8300;
  var PM_HOURLY = PM_EST * PM_RATE, PM_FIXED = PM_EST * (1 + PM_BUF) * PM_RATE, PM_VAL = PM_VALUE * PM_VPCT;
  var PM_HOURLY90 = PM_ACT * PM_RATE;
  var PM_E60 = [PM_RATE, PM_FIXED / PM_EST, PM_VAL / PM_EST];
  var PM_E90 = [PM_RATE, PM_FIXED / PM_ACT, PM_VAL / PM_ACT];
  if (PM_HOURLY !== 510000 || PM_FIXED !== 637500 || PM_VAL !== 720000 || PM_HOURLY90 !== 765000 ||
    PM_E60.map(Math.round).join() !== '8500,10625,12000' || PM_E90.map(Math.round).join() !== '8500,7083,8000') throw new Error('pricing-models: data');
  /* column chart: base y 384, 150 px for ¥13,000 */
  var PM_CH = 150, PM_MAX = 13000;
  var pmH = function (v) { return Math.round(v / PM_MAX * PM_CH); };
  var PM_NAMES = ['Hourly', 'Fixed', 'Value'], PM_TONE = ['blue', 'purple', 'green'];
  var pmCols = PM_NAMES.map(function (n, k) {
    return '<div class="fz-colw ' + PM_TONE[k] + '" id="fz2-pm-c' + k + '" style="left:' + (50 + k * 120) + 'px;width:70px;height:' + PM_CH + 'px">' +
      '<i id="fz2-pm-i' + k + '"></i><span class="fz2-colv" id="fz2-pm-v' + k + '" style="bottom:4px"></span></div>';
  }).join('');
  var pmSet = function (a, eff) {
    eff.forEach(function (v, k) {
      a.css('fz2-pm-i' + k, '--h', pmH(v) + 'px');
      a.css('fz2-pm-v' + k, 'bottom', (pmH(v) + 6) + 'px');
      a.text('fz2-pm-v' + k, yen(v));
      tone(a, 'fz2-pm-c' + k, Math.round(v) < PM_FLOOR ? 'red' : PM_TONE[k]);
    });
  };
  var pmCard = function (k, x, title, lines, price, best) {
    return I('fz2-pm-m' + k, x, 30, '<div class="hd">' + title + '</div>' + lines + '<div class="fz2-price">' + price + '</div>' +
      '<div class="fz2-best hidden" id="fz2-pm-b' + k + '">' + best + '</div>', { w: 164, cls: 'card ' + PM_TONE[k] + ' hidden' });
  };
  var pmPaint = painter('fz2-pm-job fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-b0 fz2-pm-b1 fz2-pm-b2 fz2-pm-chart fz2-pm-risk fz2-pm-mix fz2-pm-moral');
  var PM_CARDS = 'fz2-pm-job fz2-pm-m0 fz2-pm-m1 fz2-pm-m2';
  var PM_BEST = 'fz2-pm-b0 fz2-pm-b1 fz2-pm-b2';
  S.push({
    level: 'mid', id: 'pricing-models', title: 'Hourly, Fixed or Value?', pillar: 'Pricing', file: 'pricing-models.md',
    tag: 'Price the same project <b>three ways</b> and see who carries the risk when it runs over.',
    code: pm.code,
    html:
      I('fz2-pm-job', 20, 30, '<div class="hd">The job</div><div class="fz-note"><b>Sales dashboard</b><br>Hoshino Logistics</div>' +
        '<div class="field"><i>Estimate</i><b>' + PM_EST + ' h</b></div><div class="field"><i>Your rate</i><b>' + yen(PM_RATE) + '</b></div>',
        { w: 220, cls: 'card gray hidden' }) +
      pmCard(0, 258, 'Hourly', '<div class="fz2-sub">' + PM_EST + ' h × ' + yen(PM_RATE) + '</div>', yen(PM_HOURLY), 'Best: unclear scope') +
      pmCard(1, 432, 'Fixed', '<div class="fz2-sub">' + (PM_EST * (1 + PM_BUF)) + ' h × ' + yen(PM_RATE) + '</div>', yen(PM_FIXED), 'Best: clear scope') +
      pmCard(2, 606, 'Value', '<div class="fz2-sub">15% × ' + yen(PM_VALUE) + '</div>', yen(PM_VAL), 'Best: measurable result') +
      I('fz2-pm-chart', 258, 196, '<div class="hd" id="fz2-pm-ct">Effective rate per hour</div>' +
        '<div style="position:relative;height:' + (PM_CH + 10) + 'px">' + pmCols +
        '<div class="fz-dash red" style="position:absolute;left:30px;right:6px;bottom:' + pmH(PM_FLOOR) + 'px"><span>' + F('floor {f}', { f: yen(PM_FLOOR) }) + '</span></div>' +
        '<div class="fz-axis" style="position:absolute;left:30px;right:6px;bottom:0"></div></div>' +
        '<div style="position:relative;height:22px">' + PM_NAMES.map(function (n, k) {
          return '<span class="fz2-coll" style="left:' + (40 + k * 120) + 'px;width:90px">' + n + '</span>';
        }).join('') + '</div>', { w: 512, cls: 'card gray hidden' }) +
      I('fz2-pm-risk', 20, 196, '<div class="hd">Overrun risk</div>' +
        '<div class="fz-line blue"><span>Hourly</span><b>client</b></div>' +
        '<div class="fz-line purple"><span>Fixed</span><b>you</b></div>' +
        '<div class="fz-line green"><span>Value</span><b>you</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I('fz2-pm-mix', 20, 318, '<div class="hd">Mix them</div><div class="fz-cap">1. discovery: hourly<br>2. build: fixed</div>', { w: 220, cls: 'card green hidden' }) +
      moral('fz2-pm-moral', 'Fix the price only when you can fix the scope'),
    steps: [
      { line: pm.at('h', 'job', 'job1', 'job2'), say: F('Hoshino Logistics wants a sales dashboard. You estimate <b>{h} hours</b>, and your rate is {r} an hour.', { h: PM_EST, r: yen(PM_RATE) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job');
      }, wait: 3400 },
      { line: pm.at('hr', 'hr1'), say: F('<b>Hourly</b>: {h} h × {r} = {p}. Simple and fair, and if the work grows, the client pays for every extra hour.', { h: PM_EST, r: yen(PM_RATE), p: yen(PM_HOURLY) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job fz2-pm-m0');
      }, wait: 3600 },
      { line: pm.at('fx', 'fx1'), say: F('<b>Fixed</b>: one price for the result. Add a 25% buffer for surprises: {p}. If you finish faster, you keep the gain.', { p: yen(PM_FIXED) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job fz2-pm-m0 fz2-pm-m1');
      }, wait: 3600 },
      { line: pm.at('vl', 'vl1'), say: F('<b>Value</b>: the dashboard saves the client about {v} a year. Charging 15% of one year’s saving gives {p}.', { v: yen(PM_VALUE), p: yen(PM_VAL) }), run: function (a) {
        pmPaint(a, PM_CARDS);
      }, wait: 3800 },
      { line: pm.at('eff', 'eff1'), say: F('The real test is the <b>effective rate</b>: price ÷ actual hours. If the job takes {h} hours, fixed and value beat hourly.', { h: PM_EST }), run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart'); pmSet(a, PM_E60);
        a.text('fz2-pm-ct', F('Effective rate per hour at {h} h', { h: PM_EST }));
      }, wait: 3800 },
      { line: pm.at('eff2'), say: F('But the job takes <b>{h} hours</b>. Hourly still earns {r}; the client pays {p}. Fixed and value fall <b>below your floor</b>.', { h: PM_ACT, r: yen(PM_RATE), p: yen(PM_HOURLY90) }), run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart'); pmSet(a, PM_E90);
        a.text('fz2-pm-ct', F('Effective rate per hour at {h} h', { h: PM_ACT }));
      }, wait: 4200 },
      { line: pm.at('risk', 'risk1'), say: 'So the question is <b>who carries the risk</b>. Hourly puts the overrun on the client; fixed and value put it on you.', run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart fz2-pm-risk'); a.hide('fz2-pm-job');
      }, wait: 3800 },
      { line: pm.at('use', 'use1', 'use2', 'use3'), say: 'Use <b>hourly</b> when scope is unclear, <b>fixed</b> when deliverables are clear, and <b>value</b> when the result is measurable and you can move it.', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk ' + PM_BEST);
      }, wait: 4000 },
      { line: pm.at('mix'), say: 'Often the best answer is a <b>mix</b>: a short paid discovery by the hour, then a fixed price once the scope is clear.', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk fz2-pm-mix ' + PM_BEST);
      }, wait: 3600 },
      { say: 'Fix the <b>price</b> only when you can fix the <b>scope</b>.', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk fz2-pm-mix fz2-pm-moral ' + PM_BEST);
      }, wait: 3200 }
    ]
  });

  /* ======================= 6. A Proposal That Wins ======================= */
  var wp = notes([
    ['h', '# A Proposal That Wins'],
    ['h2', 'Write it about the client, not about you'],
    ['', ''],
    ['bad', '# The weak proposal'],
    ['bad1', '- Starts with a page about you'],
    ['bad2', '- One price, no options, no next step'],
    ['', ''],
    ['good', '# The strong proposal'],
    ['s1', '- 1. Their problem, in their words'],
    ['s2', '- 2. The outcome and how to measure it'],
    ['s3', '- 3. Scope: what is in and what is out'],
    ['s4', '- 4. Three options with prices'],
    ['s5', '- 5. Timeline and milestones'],
    ['s6', '- 6. Next step and a valid-until date'],
    ['', ''],
    ['opt', '# Why three options'],
    ['opt1', '- The question becomes “which one?”, not “yes or no?”'],
    ['opt2', '- Many clients choose the middle option'],
    ['', ''],
    ['fu', '# Follow up'],
    ['fu1', '- Send it within 2 days of the call'],
    ['fu2', '- Check in on day 5 and day 9']
  ], 'winning-proposal');
  var WP_TIERS = [
    ['Essential', 480000, ['Sales dashboard', '—', '—']],
    ['Standard', 720000, ['Sales dashboard', 'Daily auto-refresh', 'Training session']],
    ['Premium', 1080000, ['Standard, plus', '3 months support', 'Monthly review']]
  ];
  var WP_PICK = 1;
  var WP_HOURS_BEFORE = 6, WP_HOURS_AFTER = 0.5, WP_WEEKS = 52;
  var WP_SAVED = (WP_HOURS_BEFORE - WP_HOURS_AFTER) * WP_WEEKS;
  var WP_FU = [['Day 0', 'call'], ['Day 2', 'proposal sent'], ['Day 5', 'check-in'], ['Day 9', 'last nudge']];
  if (WP_SAVED !== 286 || WP_TIERS[WP_PICK][1] !== 720000 || WP_TIERS[2][1] !== WP_TIERS[0][1] * 2.25) throw new Error('winning-proposal: data');
  var WP_SEC = ['Their problem', 'Outcome + measure', 'Scope: in / out', 'Three options', 'Timeline', 'Next step + valid until'];
  var wpDoc = WP_SEC.map(function (s, k) {
    return '<div class="fz-line green hidden" id="fz2-wp-d' + k + '"><i>' + (k + 1) + '</i><span>' + s + '</span></div>';
  }).join('');
  var WP_DOC_IDS = WP_SEC.map(function (s, k) { return 'fz2-wp-d' + k; });
  var wpTier = function (t, k) {
    return I('fz2-wp-t' + k, 380 + k * 136, 30, '<div class="hd">' + t[0] + '</div><div class="fz2-price">' + yen(t[1]) + '</div><ul>' +
      t[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>', { w: 128, cls: 'card ' + (k === WP_PICK ? 'blue' : 'gray') + ' fz2-tier hidden' });
  };
  var wpPaint = painter('fz2-wp-bad fz2-wp-doc ' + WP_DOC_IDS.join(' ') + ' fz2-wp-q fz2-wp-o fz2-wp-s fz2-wp-t0 fz2-wp-t1 fz2-wp-t2 fz2-wp-pick fz2-wp-m fz2-wp-v fz2-wp-f fz2-wp-moral');
  var wpDocTo = function (n) { return 'fz2-wp-doc ' + WP_DOC_IDS.slice(0, n).join(' '); };
  var WP_TIER_IDS = 'fz2-wp-t0 fz2-wp-t1 fz2-wp-t2';
  S.push({
    level: 'mid', id: 'winning-proposal', title: 'A Proposal That Wins', pillar: 'Sales', file: 'winning-proposal.md',
    tag: 'A strong proposal is about the <b>client’s problem</b>, with clear scope, options and a next step.',
    code: wp.code,
    html:
      I('fz2-wp-bad', 20, 30, '<div class="hd">Proposal v1</div>' +
        '<div class="fz-line red"><span>About me (one full page)</span></div>' +
        '<div class="fz-line red"><span>Our process</span></div>' +
        '<div class="fz-line red"><span>Price: ¥720,000</span></div>' +
        '<div class="fz-line red"><span>Contact me any time</span></div>' +
        '<div class="fz-cap" style="margin-top:8px">The client asks: “What do we get?”</div>', { w: 330, cls: 'card red hidden' }) +
      I('fz2-wp-doc', 20, 30, '<div class="hd">Proposal v2 · Hoshino Logistics</div>' + wpDoc, { w: 330, cls: 'card green fz2-doc hidden' }) +
      I('fz2-wp-q', 380, 30, '<div class="hd">1 · Their words</div><div class="fz2-quote">' +
        F('“Our weekly sales report takes Mika {h} hours every Monday.”', { h: WP_HOURS_BEFORE }) + '</div>', { w: 400, cls: 'card blue hidden' }) +
      I('fz2-wp-o', 380, 150, '<div class="hd">2 · Outcome</div>' +
        '<div class="field"><i>Report time per week</i><b>' + WP_HOURS_BEFORE + ' h → ' + WP_HOURS_AFTER + ' h</b></div>' +
        '<div class="field"><i>Hours back per year</i><b>' + WP_SAVED + ' h</b></div>', { w: 400, cls: 'card green hidden' }) +
      I('fz2-wp-s', 380, 30, '<div class="hd">3 · Scope</div><div class="fz2-two">' +
        '<div><b>In</b><ul><li>Sales dashboard</li><li>Daily auto-refresh</li><li>One training session</li></ul></div>' +
        '<div><b>Out</b><ul><li>Mobile app</li><li>New data sources</li><li>Ongoing support</li></ul></div></div>', { w: 400, cls: 'card purple hidden' }) +
      WP_TIERS.map(wpTier).join('') +
      I('fz2-wp-pick', 502, 182, 'Most clients pick this one', { w: 156, cls: 'fz-tag blue hidden' }) +
      I('fz2-wp-m', 380, 270, '<div class="hd">5 · Timeline</div><div class="fz2-ms">' +
        '<div class="blue"><b>Week 2</b>data ready</div><div class="blue"><b>Week 4</b>demo</div><div class="green"><b>Week 6</b>handover</div></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('fz2-wp-v', 20, 300, '<span class="chip green">Valid until 31 May</span> <span class="chip blue">Reply to start on 2 June</span>', { w: 340, cls: 'hidden' }) +
      I('fz2-wp-f', 380, 270, '<div class="hd">Follow-up plan</div><div class="fz2-ms">' +
        WP_FU.map(function (f, k) { return '<div class="' + (k === 1 ? 'green' : 'gray') + '"><b>' + f[0] + '</b>' + f[1] + '</div>'; }).join('') + '</div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral('fz2-wp-moral', 'Make it about their problem, and make yes easy'),
    steps: [
      { line: wp.at('h', 'bad', 'bad1', 'bad2'), say: 'A weak proposal starts with <b>a page about you</b>, gives one price and no next step. The client still does not know what they get.', run: function (a) {
        wpPaint(a, 'fz2-wp-bad');
      }, wait: 3600 },
      { line: wp.at('good', 's1'), say: 'Start again with <b>their problem in their own words</b>, taken from your notes of the discovery call.', run: function (a) {
        wpPaint(a, wpDocTo(1) + ' fz2-wp-q');
      }, wait: 3400 },
      { line: wp.at('s2'), say: F('Then the <b>outcome</b> and how you will measure it: the report drops from {a} hours to {b}, about {s} hours back a year.', { a: WP_HOURS_BEFORE, b: WP_HOURS_AFTER, s: WP_SAVED }), run: function (a) {
        wpPaint(a, wpDocTo(2) + ' fz2-wp-q fz2-wp-o');
      }, wait: 3800 },
      { line: wp.at('s3'), say: 'Write the <b>scope</b>: what is in, and just as important, what is out. It makes later change requests easy to discuss.', run: function (a) {
        wpPaint(a, wpDocTo(3) + ' fz2-wp-s');
      }, wait: 3600 },
      { line: wp.at('s4', 'opt', 'opt1'), say: 'Offer <b>three options</b>. The question changes from “yes or no?” to “which one?”', run: function (a) {
        wpPaint(a, wpDocTo(4) + ' ' + WP_TIER_IDS);
      }, wait: 3600 },
      { line: wp.at('opt2'), say: F('Many clients choose the <b>middle option</b>. Hoshino picks Standard at {p}: the price you first had in mind.', { p: yen(WP_TIERS[WP_PICK][1]) }), run: function (a) {
        wpPaint(a, wpDocTo(4) + ' ' + WP_TIER_IDS + ' fz2-wp-pick'); a.add('fz2-wp-t1', 'glow');
      }, wait: 3800 },
      { line: wp.at('s5'), say: 'Add a <b>timeline</b> with milestones. Each milestone is a moment to show progress and, later, to invoice.', run: function (a) {
        wpPaint(a, wpDocTo(5) + ' ' + WP_TIER_IDS + ' fz2-wp-m'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { line: wp.at('s6'), say: 'End with the <b>next step</b> and a valid-until date, so the decision has a natural deadline.', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-m fz2-wp-v'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { line: wp.at('fu', 'fu1', 'fu2'), say: 'Send it <b>within two days</b> of the call, while interest is high, then check in on day 5 and day 9.', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-f fz2-wp-v'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { say: 'Make it about <b>their problem</b>, and make yes easy.', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-f fz2-wp-v fz2-wp-moral'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-pipeline': {
      facts: [
        ['Lead', 'Someone who might need your service and has shown some interest'],
        ['Win rate', 'Clients won ÷ leads (or ÷ proposals) in a period'],
        ['Warm lead', 'A lead who already knows or trusts you, often through an introduction'],
        ['Pipeline review', 'A short weekly look at every open lead and its next action'],
        ['紹介 (shōkai)', 'Introduction; in Japan many companies prefer to start work through someone they trust']
      ],
      pitfalls: [
        'Counting only leads and ignoring how much sales time each channel eats.',
        'Never asking for referrals because it feels awkward; most happy clients are glad to help.',
        'Keeping leads in your head: without a list, follow-ups get forgotten.'
      ],
      uses: [
        'Deciding where to spend your sales hours next quarter.',
        'Forecasting: with a 5% lead-to-client rate, four clients need about 80 leads.'
      ],
      interview: [
        { q: 'How would you get your first clients as a new independent?', a: 'Start with warm channels: tell past colleagues and managers what you now offer, ask for introductions, and show recent work. Track every lead and follow up; add platforms or outreach only as a supplement.' },
        { q: 'Why look at hours per win and not only at win rate?', a: 'A channel can bring wins but cost a lot of unpaid time. Hours per win shows which channel gives the best return on your sales time.' }
      ]
    },
    'pricing-models': {
      facts: [
        ['Hourly / daily', 'Pay for time; the client carries the risk of overruns'],
        ['Fixed price', 'One price for a defined result; you carry the risk and keep any gain'],
        ['Value-based', 'Price linked to the client’s gain (saving, revenue), often a share of the first year'],
        ['Effective rate', 'Price ÷ hours actually worked; compare it with your floor'],
        ['Retainer', 'A monthly fee for a set amount of availability or service']
      ],
      pitfalls: [
        'A fixed price on a vague scope: every unknown becomes your unpaid time.',
        'Value pricing without a number the client agrees with; the value must be credible to them.',
        'Forgetting to track hours on fixed jobs, so you never learn your real effective rate.'
      ],
      uses: [
        'Quoting a new project: choose the model that fits how clear the scope is.',
        'Moving from hourly to fixed or value as you repeat the same kind of work.'
      ],
      interview: [
        { q: 'When would you refuse a fixed price?', a: 'When the scope or the client’s inputs are unclear. I would propose a short paid discovery by the hour first, then quote a fixed price for a written scope.' }
      ]
    },
    'winning-proposal': {
      facts: [
        ['Discovery call', 'A first meeting to understand the problem, goals, budget and decision process'],
        ['Scope out', 'A list of things not included; it protects both sides later'],
        ['Good-better-best', 'Three tiers so the client chooses an option instead of saying yes or no'],
        ['Anchoring', 'The first or highest number shown shapes how other prices feel'],
        ['Valid-until date', 'Keeps prices from being used months later and creates a gentle deadline']
      ],
      pitfalls: [
        'Sending a proposal before you understand the problem and the decision maker.',
        'Hiding the price at the end of many pages; clients look for it first.',
        'No follow-up: silence often means “busy”, not “no”.'
      ],
      uses: [
        'Any new project or a large extension with an existing client.',
        'A reusable template: only the problem, outcome and options change each time.'
      ],
      interview: [
        { q: 'What goes first in a proposal, and why?', a: 'The client’s problem in their own words. It shows you listened, and everything after it, the outcome, scope and options, reads as the answer to that problem.' }
      ]
    }
  });
})();
