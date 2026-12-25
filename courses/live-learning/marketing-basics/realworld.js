/* Marketing Basics & Digital Marketing track: Real world lessons (level 'pro').
 * 10. Launching a brand in Japan  11. Rescuing an underperforming campaign  12. Working with creators in Japan.
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Every number comes from the data at the top of each lesson and is checked by a throw.
 * Ids start with mkb4- (realworld.css); shared mkb- classes live in core.css.
 * Laws are described for general education only (as of 2026); check the official source.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id, cls) { return '<div class="mkb-ln' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var mYen = function (v) { return '¥' + (v / 1e6).toFixed(1) + 'M'; };
  var S = [];

  /* ======================= 10. Launching a Brand in Japan ======================= */
  var WEEKS = 12, LAUNCH = 9;
  var PLAN = [
    { name: 'Research', s: 1, e: 2, t: 'gray' },
    { name: 'Localize', s: 2, e: 5, t: 'purple' },
    { name: 'Set up channels', s: 4, e: 7, t: 'blue' },
    { name: 'Tokyo pop-up', s: 8, e: 8, t: 'amber' },
    { name: 'Launch', s: LAUNCH, e: LAUNCH, t: 'red', ms: true },
    { name: 'Measure + improve', s: 9, e: 12, t: 'green' }
  ];
  var TOTAL = 6000000;
  var BUD = [
    { name: 'Localize + content', p: 20 },
    { name: 'Paid social, search', p: 35 },
    { name: 'Creators', p: 20 },
    { name: 'Pop-up samples', p: 15 },
    { name: 'Marketplace ads', p: 10 }
  ];
  var sumP = BUD.reduce(function (x, b) { return x + b.p; }, 0);
  var sumY = BUD.reduce(function (x, b) { return x + TOTAL * b.p / 100; }, 0);
  if (sumP !== 100 || sumY !== TOTAL || TOTAL * BUD[1].p / 100 !== 2100000) throw new Error('japan-launch: data drifted');
  PLAN.forEach(function (r) { if (r.s < 1 || r.e > WEEKS || r.e < r.s) throw new Error('japan-launch: plan drifted'); });
  if (LAUNCH !== 9 || PLAN[3].s !== 8 || WEEKS !== 12) throw new Error('japan-launch: caption weeks drifted');
  var gl = function (r) { return r.ms ? ((r.s - 0.5) / WEEKS * 100).toFixed(2) + '%' : ((r.s - 1) / WEEKS * 100).toFixed(2) + '%'; };
  var gw = function (r) { return ((r.e - r.s + 1) / WEEKS * 100).toFixed(2) + '%'; };
  var INS = ['reads ingredients', 'trusts reviews', 'wants trial sizes'];
  var CHS = ['LINE official account', 'Instagram + creators (labelled ads)', 'Rakuten store + own site', 'Tokyo pop-up sampling'];
  S.push({
    level: 'pro', id: 'japan-launch', title: 'Launching a Brand in Japan', pillar: 'Japan market', file: 'japan-launch.md',
    tag: 'A client case: <b>research, localize</b>, then launch on the channels Japanese buyers already use.',
    code: [
      '# Launching a Brand in Japan',
      'Client: Lumen Botanics (skincare), first market abroad',
      '',
      '# Research first',
      '- Talk to 15 target customers; read reviews of rivals',
      '- Buyers read product details and reviews closely',
      '',
      '# Localize, don\u2019t just translate',
      '- Japanese packaging and full product information',
      '- Cosmetics claims are limited by law: check the official source',
      '',
      '# Channel plan',
      '- LINE official account for owned messages',
      '- Instagram + creators, clearly labelled as ads',
      '- A marketplace store (e.g. Rakuten) + own site',
      '- Sampling at a Tokyo pop-up',
      '',
      '# Budget and timeline',
      '- \u00a56.0M for 12 weeks, launch in week 9',
      '',
      '# KPIs for the first 90 days',
      '- LINE friends, CPA, repeat purchase rate',
      '',
      '# Takeaway',
      '- Research, localize, then launch where buyers already are'
    ].join('\n'),
    html:
      card('mkb4-jl-cl', 20, 40, 240, 'Client: Lumen Botanics',
        ln('Skincare brand from Singapore') +
        INS.map(function (x, k) { return ln('Research: ' + x, 'mkb4-jl-i' + k, 'hidden mkb4-ins'); }).join(''),
        'gray', 'mkb4-cl') +
      card('mkb4-jl-loc', 280, 40, 240, 'Localize',
        ln('<span class="mkb-x">English pack + small sticker</span>', 'mkb4-jl-l0') + ln('<b>Japanese pack</b>, full ingredients, how to use', 'mkb4-jl-l1') +
        ln('<span class="mkb-x">“Erases wrinkles”</span> not allowed', 'mkb4-jl-l2', 'hidden mkb-bad') + ln('“Moisturizes the skin” ✓', 'mkb4-jl-l3', 'hidden mkb-good'),
        'purple', 'mkb4-loc') +
      card('mkb4-jl-kpi', 280, 40, 240, 'KPIs at day 90',
        ln('LINE friends: <b>5,000</b>') + ln('CPA: <b>≤ ¥5,000</b>') + ln('Repeat purchase: <b>≥ 25%</b>') +
        '<div class="mkb-sm">reviewed every 2 weeks</div>', 'green', 'mkb4-kpi') +
      card('mkb4-jl-ch', 540, 40, 240, 'Channel plan',
        CHS.map(function (x, k) { return ln(x, 'mkb4-jl-c' + k, 'hidden'); }).join(''),
        'blue', 'mkb4-ch') +
      card('mkb4-jl-g', 20, 200, 500, '12-week plan',
        PLAN.map(function (r, k) {
          return '<div class="mkb4-gr"><span>' + r.name + '</span><div class="mkb4-gw"><i class="mkb4-gb ' + r.t + (r.ms ? ' mkb4-ms' : '') + ' hidden" id="mkb4-jl-b' + k +
            '" style="left:' + gl(r) + ';width:' + gw(r) + '"></i></div></div>';
        }).join('') +
        '<div class="mkb4-gax"><span></span><div><span>wk 1</span><span>wk 6</span><span>wk 12</span></div></div>', 'gray', 'mkb4-gantt') +
      card('mkb4-jl-bud', 540, 210, 240, 'Budget: ' + mYen(TOTAL),
        BUD.map(function (b) {
          return '<div class="mkb-tr"><span>' + b.name + '</span><span>' + mYen(TOTAL * b.p / 100) + '</span><span>' + b.p + '%</span></div>';
        }).join(''), 'amber', 'mkb4-bud') +
      moral('mkb4-jl-moral', 'Research, localize, then launch where buyers already are'),
    steps: [
      { line: [0, 1], say: 'Your client, <b>Lumen Botanics</b>, a skincare brand, wants Japan to be its first market abroad. You lead the launch plan.', run: function (a) {
        a.show('mkb4-jl-cl');
      }, wait: 3400 },
      { line: [3, 4, 5], say: '<b>Research first</b>: 15 interviews and rival reviews show buyers read every ingredient, trust reviews and want a small trial size.', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.show('mkb4-jl-i' + k); }); });
      }, wait: 4000 },
      { line: [7, 8], say: '<b>Localize, don\u2019t just translate</b>: a Japanese pack with full ingredients and how to use it, not a sticker on the English box.', run: function (a) {
        a.show('mkb4-jl-loc'); a.flash('mkb4-jl-l1');
      }, wait: 3800 },
      { line: [9], say: 'Japan\u2019s rules limit what <b>cosmetics may claim</b>. “Moisturizes the skin” is fine; “erases wrinkles” is not. Check the official source and a local expert.', run: function (a) {
        a.show('mkb4-jl-l2 mkb4-jl-l3'); a.flash('mkb4-jl-l2');
      }, wait: 4200 },
      { line: [11, 12, 13, 14, 15], say: 'Channels where buyers already are: a <b>LINE official account</b>, Instagram with labelled creator posts, a Rakuten store and a Tokyo pop-up for samples.', run: function (a) {
        a.show('mkb4-jl-ch');
        [0, 1, 2, 3].forEach(function (k) { a.later(280 * k, function () { a.show('mkb4-jl-c' + k); }); });
      }, wait: 4200 },
      { line: [17, 18], say: 'A <b>12-week plan</b>: research and localize first, set up channels, a pop-up in week 8, and launch in <b>week 9</b>.', run: function (a) {
        a.show('mkb4-jl-g');
        PLAN.forEach(function (r, k) { a.later(220 * k, function () { a.show('mkb4-jl-b' + k); }); });
      }, wait: 4000 },
      { line: [18], say: 'The ' + mYen(TOTAL) + ' budget: the biggest share, <b>' + BUD[1].p + '%</b>, buys paid reach; creators and sampling build trust.', run: function (a) {
        a.show('mkb4-jl-bud');
      }, wait: 3600 },
      { line: [20, 21], say: 'Agree <b>KPIs</b> before launch: LINE friends, cost per order and repeat purchases, reviewed every two weeks.', run: function (a) {
        a.hide('mkb4-jl-loc'); a.show('mkb4-jl-kpi');
      }, wait: 3800 },
      { line: [23, 24], say: 'Research, localize, then launch <b>where buyers already are</b>.', run: function (a) {
        a.show('mkb4-jl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. Rescuing a Campaign ======================= */
  var TARGET = 6000;
  var WK13 = [
    { name: 'Search ads', spend: 300000, orders: 40 },
    { name: 'Social ads', spend: 600000, orders: 5 },
    { name: 'Email (untagged)', spend: 0, orders: 30 }
  ];
  var WK46 = [
    { name: 'Search ads', spend: 300000, orders: 40 },
    { name: 'Social ads', spend: 300000, orders: 25 },
    { name: 'Email', spend: 0, orders: 30 }
  ];
  var tot = function (rows) {
    var s = 0, o = 0; rows.forEach(function (r) { s += r.spend; o += r.orders; });
    return { spend: s, orders: o, cpa: Math.round(s / o) };
  };
  var T0 = tot(WK13), T1 = tot(WK46);
  var REPORTED = WK13[0].orders + WK13[1].orders;
  var CPA_REP = T0.spend / REPORTED;
  if (REPORTED !== 45 || CPA_REP !== 20000 || T0.orders !== 75 || T0.cpa !== 12000 || T1.orders !== 95 || T1.cpa !== 6316 ||
      WK13[1].spend / WK13[1].orders !== 120000 || WK46[1].spend / WK46[1].orders !== 12000) throw new Error('campaign-rescue: data drifted');
  var cpaTxt = function (r) { return r.spend ? yen(Math.round(r.spend / r.orders)) : '—'; };
  var row = function (k, r) {
    return '<div class="mkb-tr" id="mkb4-cr-r' + k + '"><span id="mkb4-cr-r' + k + 'n">' + r.name + '</span><span id="mkb4-cr-r' + k + 's">' + yen(r.spend) +
      '</span><span id="mkb4-cr-r' + k + 'o">' + r.orders + '</span><span id="mkb4-cr-r' + k + 'c">' + cpaTxt(r) + '</span></div>';
  };
  var setRows = function (a, rows, t) {
    rows.forEach(function (r, k) {
      a.text('mkb4-cr-r' + k + 'n', r.name); a.text('mkb4-cr-r' + k + 's', yen(r.spend)); a.text('mkb4-cr-r' + k + 'o', String(r.orders)); a.text('mkb4-cr-r' + k + 'c', cpaTxt(r));
    });
    a.text('mkb4-cr-ts', yen(t.spend)); a.text('mkb4-cr-to', String(t.orders)); a.text('mkb4-cr-tc', yen(t.cpa));
  };
  S.push({
    level: 'pro', id: 'campaign-rescue', title: 'Rescuing an Underperforming Campaign', pillar: 'Incident', file: 'campaign-rescue.md',
    tag: 'Week 3 and the numbers look awful: <b>check the tracking</b>, split by channel, fix the cause, and report.',
    code: [
      '# Rescuing a Campaign',
      'Week 3 of 6: CPA \u00a520,000, target \u00a56,000',
      '',
      '# 1. Check the data first',
      '- Is tracking right? Look for untagged links',
      '',
      '# 2. Split by channel',
      '- One average hides a winner and a loser',
      '',
      '# 3. Find the cause',
      '- Ad → landing page match? Right audience?',
      '',
      '# 4. Change a few things, with a date to review',
      '- Fix the page, narrow the audience, cut waste',
      '',
      '# 5. Report and learn',
      '- What happened, why, what we changed, what\u2019s next',
      '',
      '# Takeaway',
      '- Check tracking, split the numbers, then fix the cause'
    ].join('\n'),
    html:
      card('mkb4-cr-db', 20, 40, 360, 'Spring sale · week 3 of 6',
        '<div class="field"><i>spend so far</i><b>' + yen(T0.spend) + '</b></div>' +
        '<div class="field"><i>orders (reported)</i><b id="mkb4-cr-dbo">' + REPORTED + '</b></div>' +
        '<div class="field"><i>CPA · target ' + yen(TARGET) + '</i><b id="mkb4-cr-dbc">' + yen(CPA_REP) + '</b></div>', 'red', 'mkb4-db') +
      card('mkb4-cr-src', 400, 40, 380, 'Orders by source (analytics)',
        '<div class="mkb-tr"><span>search / cpc</span><span>' + WK13[0].orders + '</span></div>' +
        '<div class="mkb-tr"><span>social / paid</span><span>' + WK13[1].orders + '</span></div>' +
        '<div class="mkb-tr" id="mkb4-cr-dir"><span>(direct) / (none)</span><span>' + WK13[2].orders + '</span></div>' +
        '<div class="mkb-sm hidden" id="mkb4-cr-find">Sale emails had no UTM tags → these were email.</div>', 'gray', 'mkb4-src') +
      card('mkb4-cr-tab', 20, 182, 500, '<span id="mkb4-cr-th">Weeks 1–3 by channel</span>',
        '<div class="mkb-tr mkb-th"><span>channel</span><span>spend</span><span>orders</span><span>CPA</span></div>' +
        WK13.map(function (r, k) { return row(k, r); }).join('') +
        '<div class="mkb-tr mkb4-tot"><span>Total</span><span id="mkb4-cr-ts">' + yen(T0.spend) + '</span><span id="mkb4-cr-to">' + T0.orders + '</span><span id="mkb4-cr-tc">' + yen(T0.cpa) + '</span></div>',
        'gray', 'mkb4-tab') +
      card('mkb4-cr-why', 540, 182, 240, 'Why social fails',
        ln('Ads say “spring sale” but open the <b>home page</b>') + ln('Audience: everyone “interested in outdoors”'), 'red') +
      card('mkb4-cr-plan', 540, 182, 240, 'The plan',
        ln('Link ads to the sale page') + ln('Target past site visitors') +
        ln('Social ' + mYen(WK13[1].spend) + ' → ' + mYen(WK46[1].spend) + ', weeks 4–6') + ln('Review on Friday'), 'blue') +
      card('mkb4-cr-rep', 540, 182, 240, 'Report to the client',
        ln('<b>What:</b> CPA ' + yen(CPA_REP) + ' in week 3') + ln('<b>Why:</b> missing tags + weak social set-up') +
        ln('<b>Changed:</b> page, audience, budget') + ln('<b>Next:</b> a UTM checklist before every send'), 'green') +
      moral('mkb4-cr-moral', 'Check tracking, split the numbers, then fix the cause'),
    steps: [
      { line: [0, 1], say: 'Week 3 of a 6-week sale for Mori Outdoor. The dashboard shows a <b>CPA of ' + yen(CPA_REP) + '</b> against a target of ' + yen(TARGET) + '. The client is worried.', run: function (a) {
        a.show('mkb4-cr-db'); a.add('mkb4-cr-db', 'shake');
      }, wait: 3800 },
      { line: [3, 4], say: 'Before changing anything, <b>check the data</b>. ' + WK13[2].orders + ' orders show as “direct”: the sale emails were sent without UTM tags.', run: function (a) {
        a.show('mkb4-cr-src'); a.add('mkb4-cr-dir', 'mkb-bad'); a.later(600, function () { a.show('mkb4-cr-find'); });
      }, wait: 4000 },
      { line: [4], say: 'Counting the email orders, the campaign has <b>' + T0.orders + '</b> orders, not ' + REPORTED + ', and the real CPA is ' + yen(T0.cpa) + '. Better, but still double the target.', run: function (a) {
        a.text('mkb4-cr-dbo', String(T0.orders)); a.text('mkb4-cr-dbc', yen(T0.cpa)); tone(a, 'mkb4-cr-db', 'amber'); a.flash('mkb4-cr-dbo mkb4-cr-dbc');
      }, wait: 4000 },
      { line: [6, 7], say: '<b>Split by channel</b>: search is fine at ' + cpaTxt(WK13[0]) + ', but social cost ' + cpaTxt(WK13[1]) + ' per order. One average hid a winner and a loser.', run: function (a) {
        a.show('mkb4-cr-tab'); a.add('mkb4-cr-r0', 'mkb-good'); a.add('mkb4-cr-r1', 'mkb-bad');
      }, wait: 4000 },
      { line: [9, 10], say: '<b>Find the cause</b>: the social ads promise a sale but open the home page, and the audience is far too broad.', run: function (a) {
        a.show('mkb4-cr-why'); a.flash('mkb4-cr-why');
      }, wait: 3800 },
      { line: [12, 13], say: '<b>Change a few things</b> with a review date: link to the sale page, target past visitors, and halve the social budget.', run: function (a) {
        a.hide('mkb4-cr-why'); a.show('mkb4-cr-plan');
      }, wait: 3800 },
      { line: [12, 13], say: 'Weeks 4–6: social wins ' + WK46[1].orders + ' orders for ' + mYen(WK46[1].spend) + ' (' + cpaTxt(WK46[1]) + ' each). Overall CPA falls to <b>' + yen(T1.cpa) + '</b>, close to target.', run: function (a) {
        a.text('mkb4-cr-th', 'Weeks 4–6 by channel'); setRows(a, WK46, T1);
        a.rm('mkb4-cr-r1', 'mkb-bad'); a.add('mkb4-cr-r1', 'mkb-good'); tone(a, 'mkb4-cr-tab', 'green'); a.flash('mkb4-cr-tab');
      }, wait: 4200 },
      { line: [15, 16], say: '<b>Report and learn</b>: what happened, why, what changed and what comes next, such as a UTM checklist before every send.', run: function (a) {
        a.hide('mkb4-cr-plan'); a.show('mkb4-cr-rep');
      }, wait: 3800 },
      { line: [18, 19], say: 'Check <b>tracking</b>, split the numbers, then fix the <b>cause</b>.', run: function (a) {
        a.show('mkb4-cr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. Working With Creators in Japan ======================= */
  var MAC = { n: 1, fol: 500000, fee: 1000000, er: 1, codes: 50 };
  var MIC = { n: 5, fol: 20000, fee: 80000, er: 4, codes: 100 };
  var eng = function (c) { return c.n * c.fol * c.er / 100; };
  var cost = function (c) { return c.n * c.fee; };
  var E1 = eng(MAC), E2 = eng(MIC), C1 = cost(MAC), C2 = cost(MIC);
  var CPE1 = C1 / E1, CPE2 = C2 / E2, CPO1 = C1 / MAC.codes, CPO2 = C2 / MIC.codes;
  if (E1 !== 5000 || E2 !== 4000 || C2 !== 400000 || CPE1 !== 200 || CPE2 !== 100 || CPO1 !== 20000 || CPO2 !== 4000) throw new Error('creators-japan: data drifted');
  var CMP = [
    ['followers', num(MAC.fol), MIC.n + ' × ' + num(MIC.fol), ''],
    ['fee', yen(C1), MIC.n + ' × ' + yen(MIC.fee), ''],
    ['engagements', num(E1) + ' (' + MAC.er + '%)', num(E2) + ' (' + MIC.er + '%)', 'e'],
    ['cost per engagement', yen(CPE1), yen(CPE2), 'e'],
    ['orders from codes', String(MAC.codes), String(MIC.codes), 'o'],
    ['cost per order', yen(CPO1), yen(CPO2), 'o']
  ];
  var CK = ['Goal + key message', 'Dates + usage rights', 'Claims checked (cosmetics rules)', 'Ad label: 広告 or PR, at the top'];
  S.push({
    level: 'pro', id: 'creators-japan', title: 'Working With Creators in Japan', pillar: 'Japan market', file: 'creators.md',
    tag: 'Pick creators by <b>fit</b>, label every paid post clearly, and measure each creator separately.',
    code: [
      '# Working With Creators in Japan',
      'Reach people through voices they trust',
      '',
      '# Choose creators by fit',
      '- Audience match beats follower count',
      '- Compare cost per engagement and per order',
      '',
      '# Brief and contract',
      '- Goal, key message, dates, usage rights',
      '- Claims checked against cosmetics rules',
      '',
      '# Label every ad',
      '- Since Oct 2023, hidden ads (stealth marketing) break Japan\u2019s rules on misleading ads',
      '- Show “広告” or “PR” clearly; the brand is responsible',
      '',
      '# Track and decide',
      '- One discount code per creator',
      '',
      '# Takeaway',
      '- Pick by fit, label clearly, measure per creator'
    ].join('\n'),
    html:
      card('mkb4-cj-br', 20, 40, 240, 'Brief: Lumen serum',
        ln('Goal: first orders in winter') + ln('Audience: people with dry skin') + ln('Budget for creators: ' + mYen(C1)), 'gray') +
      card('mkb4-cj-cmp', 280, 40, 500, 'Same budget idea, two options',
        '<div class="mkb-tr mkb-th"><span></span><span id="mkb4-cj-h1">1 big creator</span><span id="mkb4-cj-h2">5 small creators</span></div>' +
        CMP.map(function (r, k) {
          return '<div class="mkb-tr' + (r[3] ? ' hidden mkb4-cj-' + r[3] : '') + '" id="mkb4-cj-r' + k + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span id="mkb4-cj-r' + k + 'b">' + r[2] + '</span></div>';
        }).join(''), 'gray', 'mkb4-cmp') +
      card('mkb4-cj-ck', 20, 170, 240, 'Contract checklist',
        CK.map(function (c, k) { return ln('✓ ' + c, 'mkb4-cj-k' + k, 'hidden'); }).join(''), 'green', 'mkb4-ck') +
      card('mkb4-cj-post', 280, 258, 240, '',
        '<div class="mkb4-ph"><i class="mkb4-av"></i>@mika_skin <span class="mkb4-lab hidden" id="mkb4-cj-lab">広告 · PR</span></div>' +
        '<div class="mkb4-ptx">My winter routine: this serum keeps my skin moist all day.</div>' +
        '<div class="mkb4-verdict mkb-bad" id="mkb4-cj-v">✗ No label: a hidden ad</div>', 'red', 'mkb4-post') +
      card('mkb4-cj-dec', 540, 258, 240, 'Decision',
        ln('Next: more small creators') + ln('Big creator: brand reach only'), 'green') +
      moral('mkb4-cj-moral', 'Pick by fit, label clearly, measure per creator'),
    steps: [
      { line: [0, 1], say: 'Lumen wants winter trial orders for a new serum. People trust <b>creators</b> they follow more than ads.', run: function (a) {
        a.show('mkb4-cj-br');
      }, wait: 3400 },
      { line: [3, 4], say: 'Two options for the same idea: <b>one big creator</b> with ' + num(MAC.fol) + ' followers, or <b>five small ones</b> whose followers match dry-skin buyers closely.', run: function (a) {
        a.show('mkb4-cj-cmp');
      }, wait: 4000 },
      { line: [5], say: 'Small creators often get more interaction. Here, cost per engagement is <b>' + yen(CPE2) + '</b> against ' + yen(CPE1) + ' for the big creator.', run: function (a) {
        a.show('mkb4-cj-r2 mkb4-cj-r3'); a.add('mkb4-cj-r3b', 'mkb-good'); a.flash('mkb4-cj-r3');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'A clear <b>brief and contract</b>: goal, message, dates, usage rights, and claims checked against the cosmetics rules.', run: function (a) {
        a.show('mkb4-cj-ck');
        [0, 1, 2].forEach(function (k) { a.later(260 * k, function () { a.show('mkb4-cj-k' + k); }); });
      }, wait: 4000 },
      { line: [11, 12], say: 'A paid post that looks like a personal opinion is <b>stealth marketing</b>. Since October 2023 Japan treats it as a misleading ad.', run: function (a) {
        a.show('mkb4-cj-post');
      }, wait: 4000 },
      { line: [13], say: 'Every paid post shows <b>広告 or PR</b> clearly, and the brand, not only the creator, is responsible. General education: check the Consumer Affairs Agency\u2019s guidance.', run: function (a) {
        a.show('mkb4-cj-k3 mkb4-cj-lab'); tone(a, 'mkb4-cj-post', 'green');
        a.rm('mkb4-cj-v', 'mkb-bad'); a.add('mkb4-cj-v', 'mkb-good'); a.text('mkb4-cj-v', '✓ Labelled clearly at the top');
      }, wait: 4400 },
      { line: [15, 16], say: 'Give each creator their <b>own discount code</b>. Big creator: ' + MAC.codes + ' orders, ' + yen(CPO1) + ' each. Small creators: ' + MIC.codes + ' orders, <b>' + yen(CPO2) + '</b> each.', run: function (a) {
        a.show('mkb4-cj-r4 mkb4-cj-r5'); a.add('mkb4-cj-r5b', 'mkb-good'); a.flash('mkb4-cj-r5');
      }, wait: 4200 },
      { line: [15, 16], say: 'The decision follows the numbers: more small creators with the best fit next round; the big creator only for brand reach.', run: function (a) {
        a.show('mkb4-cj-dec');
      }, wait: 3600 },
      { line: [18, 19], say: 'Pick by <b>fit</b>, label <b>clearly</b>, measure <b>per creator</b>.', run: function (a) {
        a.show('mkb4-cj-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-launch': {
      facts: [
        ['LINE official account', 'a business account on LINE, the messaging app most people in Japan use; used for coupons, news and chat'],
        ['Marketplaces', 'many shoppers buy on Rakuten Ichiba, Amazon.co.jp and Yahoo! Shopping as well as brand sites'],
        ['Localization', 'adapting the pack, product information, tone, sizes and service, not only translating words'],
        ['Cosmetics claims', 'Japan\u2019s Pharmaceutical and Medical Device Act limits what cosmetics may claim; check the official source'],
        ['Sampling', 'trial sizes and pop-ups let careful buyers try before they commit']
      ],
      pitfalls: [
        'Machine-translating the English site and calling it localization.',
        'Using claims that are allowed at home but not for cosmetics in Japan.',
        'Launching on every channel at once with no owned channel to keep buyers.',
        'Setting KPIs after launch, so nobody agrees what success means.'
      ],
      uses: [
        'A market-entry plan for a client: research, localization, channels, budget, timeline, KPIs.',
        'A checklist for any product page in Japanese: details, ingredients, size, use, reviews.',
        'Choosing between a marketplace store and your own site (most brands use both).'
      ],
      interview: [
        { q: 'A foreign brand wants to launch in Japan next month with translated ads. What do you say?', a: 'Slow down: research buyers first, localize the pack and product information, check claims with a local expert, pick channels people already use (LINE, Instagram, marketplaces), then launch with agreed KPIs.' },
        { q: 'Why include a LINE official account in the plan?', a: 'It is an owned channel on the app most people in Japan already use daily, so the brand can keep in touch with buyers after the first order without paying for every message reach.' }
      ]
    },
    'campaign-rescue': {
      facts: [
        ['(direct) / (none)', 'how analytics labels visits with no known source; untagged email links often land here'],
        ['Blended CPA', 'total spend ÷ total orders across channels; it can hide one very bad channel'],
        ['Message match', 'the landing page should continue exactly what the ad promised'],
        ['Retargeting', 'showing ads to people who already visited your site; usually converts better than a broad audience'],
        ['Postmortem', 'a short, blame-free write-up: what happened, why, what changed, what we do next time']
      ],
      pitfalls: [
        'Changing budgets and creatives in a panic before checking that tracking works.',
        'Changing everything at once, so nobody knows what fixed it.',
        'Judging the campaign by one blended number.',
        'Hiding bad news from the client instead of explaining the cause and the plan.'
      ],
      uses: [
        'A mid-campaign health check at the end of every week.',
        'A UTM checklist before any email or social post goes out.',
        'A one-page report template: what, why, changed, next.'
      ],
      interview: [
        { q: 'A campaign is far over target CPA. What are your first three steps?', a: 'Check tracking (tags, conversions, “direct” spikes), split results by channel, ad and audience to find where the cost comes from, then look at the cause (landing page, audience, offer) before changing budget.' },
        { q: 'How do you tell a client the campaign is going badly?', a: 'Early and plainly: the numbers, the cause you found, the changes you are making with a date to review, and what you expect. Clients forgive problems more easily than surprises.' }
      ]
    },
    'creators-japan': {
      facts: [
        ['Influencer / creator marketing', 'paying or gifting creators to show a product to their followers'],
        ['Engagement rate', 'likes, comments, saves and shares ÷ followers (or reach); smaller accounts often score higher'],
        ['Stealth marketing rule', 'since 1 October 2023 Japan treats ads that hide that they are ads as misleading under its rules on unfair representations'],
        ['Who is responsible', 'the advertiser (the brand) is the one regulated; clear labels such as 広告 or PR are expected'],
        ['Tracking codes', 'one code or link per creator shows which creator brought orders']
      ],
      pitfalls: [
        'Choosing by follower count only, without checking who the followers are.',
        'Letting a creator post a paid review with no clear ad label, or with the label hidden at the end.',
        'Creators making medical-style claims about cosmetics.',
        'One shared code for everyone, so you cannot tell who worked.'
      ],
      uses: [
        'A creator brief and contract template with label, claims and usage-rights rules.',
        'A results table per creator: cost, engagement, orders, cost per order.',
        'General education only: check the Consumer Affairs Agency\u2019s current guidance before a campaign.'
      ],
      interview: [
        { q: 'Big creator or several small ones?', a: 'Depends on the goal. For broad awareness, a big creator. For orders in a niche, several small creators whose audience matches often cost less per engagement and per order. Test both and track per creator.' },
        { q: 'What must a paid creator post in Japan show?', a: 'That it is an ad, clearly, for example 広告 or PR near the start, so viewers can tell. The brand is responsible for this. Check the official guidance for details.' }
      ]
    }
  });
})();
