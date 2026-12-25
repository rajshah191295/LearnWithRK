/* Telecommunications track: Real world lessons (level 'pro'):
 * the Japan mobile market (brands, price pressure, working with Japanese clients), a client case moving
 * an MVNO to a new BSS, and a client case choosing private 5G for a factory.
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples (market facts are kept general).
 * CSS: kit classes in core.css, this level's classes in realworld.css (prefix tcm-). */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. The Japan mobile market ======================= */
  var N1 = K.notes('tcm-japan-market', [
    ['h', '# Market shape'],
    ['mno', 'Four MNOs: three long-established, one newer (full launch 2020)'],
    ['sb', 'Each big MNO runs a main brand, a sub-brand and online plans'],
    ['mv', 'MVNOs rent capacity and sell budget SIMs'],
    ['', ''],
    ['h2', '# Price ladder'],
    ['lad', 'Main brand → sub-brand → online plan → MVNO'],
    ['can', 'Cheaper brands win switchers but can pull down ARPU'],
    ['', ''],
    ['h3', '# Price pressure'],
    ['law', '2019: plan and handset prices separated by law'],
    ['gov', 'From 2020: government push for lower prices'],
    ['', ''],
    ['h4', '# What keeps customers'],
    ['bun', 'Bundles with home internet, power and points'],
    ['', ''],
    ['h5', '# Working with Japanese clients'],
    ['wk', 'Consensus first (根回し), formal approval (稟議), detailed specs'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '大手キャリア ōte kyaria · major carriers'],
    ['j2', 'サブブランド sabu burando · sub-brand']
  ]);
  /* Aozora Telecom (fictional) price ladder, ¥ per month incl. tax: [brand · plan, price, tone] */
  var R1 = [['Main brand · unlimited', 7200, 'blue'], ['Sub-brand · 20 GB', 3300, 'purple'], ['Online plan · 20 GB', 2900, 'green'], ['MVNO · 5 GB', 1100, 'amber']];
  var R1_MOVE = 100000, R1_DROP = R1_MOVE * (R1[0][1] - R1[2][1]);
  var R1_CH = [['Mobile only', 1.4, 'red'], ['Mobile + home fibre', 0.6, 'green']];
  var R1_LIFE = R1_CH.map(function (r) { return Math.round(100 / r[1]); });
  K.check(R1_DROP === 430000000 && R1_LIFE.join() === '71,167', 'tcm-japan-market');
  var R1_PX = 280 / 8000, R1_CPX = 280 / 1.4;
  var p1 = 'tcm-r1-';
  S.push(K.scene({
    level: 'pro', id: 'tcm-japan-market', title: 'The Japan Mobile Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japan has <b>four MNOs</b>, each with several brands, plus many MVNOs. Prices fell after <b>2019–2021</b>, so operators now compete on <b>bundles</b> and loyalty.',
    p: p1, notes: N1,
    html: svg(wire(p1 + 'w0', 'M 127 274 L 127 300', {}) + wire(p1 + 'w1', 'M 352 274 L 352 300', {})) +
      node(p1 + 'm0', 20, 60, 215, 60, 'Established MNO 1', 'since the 1990s or earlier', 'blue') +
      node(p1 + 'm1', 245, 60, 215, 60, 'Established MNO 2', 'mobile + fixed', 'blue') +
      node(p1 + 'm2', 20, 132, 215, 60, 'Established MNO 3', 'mobile + fixed', 'blue') +
      node(p1 + 'm3', 245, 132, 215, 60, 'Newer MNO', 'full launch in 2020', 'green') +
      tag(p1 + 'sb', 20, 212, 440, 'each big MNO: <b>main brand</b> + <b>sub-brand</b> + <b>online plan</b>', 'purple') +
      node(p1 + 'mv', 20, 300, 440, 56, 'Many MVNOs', 'budget SIMs on rented capacity', 'amber') +
      I(p1 + 'lcap', 20, 52, 'Aozora Telecom (fictional) · price per month', { w: 450, cls: 'tcm-cap hidden' }) +
      R1.map(function (r, k) {
        return I(p1 + 'll' + k, 20, 86 + k * 60, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p1 + 'lb' + k, 170, 86 + k * 60, '<span>' + yen(r[1]) + '</span>', { w: Math.round(r[1] * R1_PX), h: 40, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'tl', 20, 60, K.hd('How prices came down') +
        K.li('<b>2019</b> · A law change separated plan prices from handset prices and limited handset discounts.') +
        K.li('<b>2020</b> · The government pushed openly for lower mobile prices; a fourth MNO launched in full.') +
        K.li('<b>2021</b> · The big MNOs launched cheaper online-only plans and expanded their sub-brands.'), { w: 450, cls: 'card gray tcm-card hidden' }) +
      I(p1 + 'ccap', 20, 52, 'Monthly churn by customer type (fictional)', { w: 450, cls: 'tcm-cap hidden' }) +
      R1_CH.map(function (r, k) {
        return I(p1 + 'cl' + k, 20, 100 + k * 70, r[0], { w: 140, h: 44, cls: 'tcm-blab hidden' }) +
          I(p1 + 'cb' + k, 170, 100 + k * 70, '<span>' + fm('{0}%', num(r[1], 1)) + '</span>', { w: Math.round(r[1] * R1_CPX), h: 44, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'wk', 20, 52, K.hd('Working with a Japanese client') +
        K.li('<b>根回し nemawashi</b>: talk to each stakeholder before the meeting; meetings confirm.') +
        K.li('<b>稟議 ringi</b>: a formal approval document passed up the line; plan time for it.') +
        K.li('<b>Detail</b>: expect precise specs, test evidence and written answers.') +
        K.li('<b>Layers</b>: a prime system integrator often manages several subcontractors.'), { w: 450, cls: 'card blue tcm-card hidden' }) +
      K.side(p1 + 'side', 490, 40, 290) +
      K.moral(p1 + 'moral', 'Know the brands, the price story and the way decisions are made'),
    steps: [
      { at: ['h', 'mno'], say: 'Japan has <b>four mobile network operators</b>: three long-established groups and a newer one that launched in full in 2020.',
        on: 'm0 m1 m2 m3', side: ['Four MNOs', 'The three established groups also own big fixed-line and enterprise businesses.', 'The newest MNO entered with low, simple prices.'] },
      { at: ['sb'], say: 'Each big MNO sells under <b>several brands</b>: a premium main brand, a cheaper <b>sub-brand</b> and an <b>online-only</b> plan.',
        on: 'm0 m1 m2 m3 sb', side: ['Multi-brand', 'Sub-brands have shops and simple plans.', 'Online plans cut costs by having no shop support.'] },
      { at: ['mv'], say: '<b>MVNOs</b> rent capacity from the MNOs and sell budget SIMs (格安SIM), often bundled with internet or shopping services.',
        on: 'm0 m1 m2 m3 sb mv', w: 'w0 w1', side: ['MVNOs', 'Low prices, online sales, fewer shops.', 'Speed at busy times depends on how much capacity the MVNO buys.'] },
      { at: ['h2', 'lad'], say: fm('Take (fictional) Aozora Telecom. Its main brand’s unlimited plan costs <b>{0}</b> a month.', yen(R1[0][1])),
        on: 'lcap ll0 lb0', side: ['Main brand', 'Unlimited data, shop support, family discounts.', 'Highest ARPU, highest service cost.'] },
      { at: ['can'], say: fm('Its sub-brand, online plan and partner MVNO cover every price point. But if {0} customers move from {1} to {2}, revenue falls by <b>{3}</b> a month.', num(R1_MOVE), yen(R1[0][1]), yen(R1[2][1]), yen(R1_DROP)),
        on: 'lcap ll0 lb0 ll1 lb1 ll2 lb2 ll3 lb3', side: ['The price ladder', 'Fighting brands stop customers from leaving the group.', fm('{0} × ({1} − {2}) = <b>{3}</b> a month', num(R1_MOVE), yen(R1[0][1]), yen(R1[2][1]), yen(R1_DROP))], wait: 4600 },
      { at: ['h3', 'law', 'gov'], say: 'Prices came down in steps: a <b>2019</b> law change, a public <b>government push</b> from 2020, and cheaper <b>online plans</b> in 2021.',
        on: 'tl', side: ['What it means for IT', 'New brands and plans needed fast catalogue and billing changes.', 'Many BSS projects in Japan were driven by these launches.'], wait: 4400 },
      { at: ['h4', 'bun'], say: fm('Operators now compete on <b>bundles</b>: home fibre, electricity, payment apps and points. Here bundled customers churn <b>{0}%</b> a month, not {1}%.', num(R1_CH[1][1], 1), num(R1_CH[0][1], 1)),
        on: 'ccap cl0 cb0 cl1 cb1', side: ['Why bundles', fm('Average lifetime: {0} vs <b>{1} months</b>', R1_LIFE[0], R1_LIFE[1]), 'Points and payment services build a whole “economic zone” (経済圏) around the customer.'] },
      { at: ['h5', 'wk'], say: 'On a project, expect <b>consensus before meetings</b>, formal <b>approval documents</b> and a high bar for detail and evidence.',
        on: 'wk', side: ['Tips', 'Share drafts early and ask for comments.', 'Write minutes and decisions down; agree them by email.', 'Quality and stability beat speed.'], wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: 'Four MNOs, many brands, prices pushed down by policy, and loyalty built on bundles: that is the market your client lives in.',
        on: 'lcap ll0 lb0 ll1 lb1 ll2 lb2 ll3 lb3 moral', side: ['Remember', 'Price ladder: main → sub-brand → online → MVNO.', 'Bundles and points lower churn.', 'Decisions are made by consensus.'] }
    ]
  }));

  /* ======================= 2. Client case: moving an MVNO to a new BSS ======================= */
  var N2 = K.notes('tcm-bss-migration', [
    ['h', '# The client'],
    ['cl', 'Tsubame SIM (fictional MVNO): 2,000,000 lines'],
    ['old', 'A 15-year-old billing system with 180 plans'],
    ['why', 'A new plan takes 4 months to launch'],
    ['', ''],
    ['h2', '# The plan'],
    ['p1', '1. Simplify the catalogue first'],
    ['p2', '2. Parallel run: bill on both systems and compare'],
    ['p3', '3. Migrate in waves: 2% → 18% → 80%'],
    ['p4', '4. Keep rollback ready until each wave signs off'],
    ['', ''],
    ['h3', '# Go / no-go'],
    ['gng', 'Zero unexplained bill differences, low fallout, care trained'],
    ['', ''],
    ['h4', '# Japanese terms'],
    ['j1', '並行稼働 heikō kadō · parallel run'],
    ['j2', '移行 ikō · migration']
  ]);
  var B2 = { lines: 2000000, plans: 180, base: 40, opts: 25, sample: 200000 };
  var B2_DIFF = [2400, 310, 0];
  var B2_CAUSE = [['Tax rounding per line vs per bill', 1500], ['Discounts applied in a different order', 600], ['Wrong data in the old system', 300]];
  var B2_WAVE = [[0.02, 'blue'], [0.18, 'purple'], [0.80, 'green']];
  var B2_WN = B2_WAVE.map(function (w) { return Math.round(B2.lines * w[0]); });
  var B2_RATE = B2_DIFF.map(function (d) { return Math.round(10000 * d / B2.sample) / 100; });
  K.check(B2.base + B2.opts === 65 && K.sum(B2_CAUSE.map(function (c) { return c[1]; })) === B2_DIFF[0] &&
    B2_WN.join() === '40000,360000,1600000' && K.sum(B2_WN) === B2.lines && B2_RATE.join() === '1.2,0.16,0', 'tcm-bss-migration');
  var p2 = 'tcm-r2-';
  var B2_CY = 330, B2_CPX = 190 / B2_DIFF[0];
  var B2_WX = [20, 86, 188], B2_WW = [60, 96, 278];
  S.push(K.scene({
    level: 'pro', id: 'tcm-bss-migration', title: 'Client Case: Moving 2 Million Lines to a New BSS', pillar: 'Client project', file: 'bss-migration.md',
    tag: 'A billing migration succeeds through <b>simplification</b>, a <b>parallel run</b> that compares every bill, and <b>waves</b> with rollback ready.',
    p: p2, notes: N2,
    html: svg(wire(p2 + 'w0', 'M 214 92 L 270 92', { cls: 'tcm-wg tcm-thick' })) +
      node(p2 + 'old', 20, 60, 194, 64, 'Old billing', '15 years · on-premises', 'gray') +
      node(p2 + 'new', 272, 60, 194, 64, 'New BSS', 'cloud · catalogue-driven', 'green') +
      tag(p2 + 'fact', 20, 140, 446, fm('<b>{0}</b> lines · <b>{1}</b> plans · new plan takes <b>4 months</b>', num(B2.lines), B2.plans), 'gray') +
      I(p2 + 'pcap', 20, 196, 'Catalogue: before and after', { w: 446, cls: 'tcm-cap hidden' }) +
      I(p2 + 'pl0', 20, 226, 'Old plans', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb0', 160, 226, '<span>' + B2.plans + '</span>', { w: 280, h: 34, cls: 'tcm-bar red hidden' }) +
      I(p2 + 'pl1', 20, 270, 'Base plans', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb1', 160, 270, '<span>' + B2.base + '</span>', { w: Math.round(280 * B2.base / B2.plans), h: 34, cls: 'tcm-bar green hidden' }) +
      I(p2 + 'pl2', 20, 314, 'Options', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb2', 160, 314, '<span>' + B2.opts + '</span>', { w: Math.round(280 * B2.opts / B2.plans), h: 34, cls: 'tcm-bar blue hidden' }) +
      I(p2 + 'dcap', 20, 52, fm('Bill differences per parallel-run cycle ({0} bills compared)', num(B2.sample)), { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'dax', 40, B2_CY, '', { w: 400, h: 2, cls: 'tcm-axis hidden' }) +
      B2_DIFF.map(function (d, k) {
        var h = Math.max(4, Math.round(d * B2_CPX));
        return I(p2 + 'dc' + k, 80 + k * 130, B2_CY - h, '<span>' + num(d) + '</span>', { w: 70, h: h, cls: 'tcm-col ' + (d ? 'red' : 'green') + ' hidden' }) +
          I(p2 + 'dx' + k, 60 + k * 130, B2_CY + 8, fm('Cycle {0}', k + 1), { w: 110, cls: 'tcm-clab hidden' });
      }).join('') +
      I(p2 + 'wcap', 20, 196, 'Migration waves (lines)', { w: 446, cls: 'tcm-cap hidden' }) +
      B2_WAVE.map(function (w, k) {
        return I(p2 + 'wv' + k, B2_WX[k], 226, '<b>' + Math.round(w[0] * 100) + '%</b><small>' + num(B2_WN[k]) + '</small>', { w: B2_WW[k], h: 70, cls: 'tcm-node ' + w[1] + ' tcm-wave hidden' });
      }).join('') +
      I(p2 + 'gng', 20, 52, K.hd('Go / no-go checklist · wave 3') +
        K.li('✓ Zero unexplained bill differences in the last cycle', 'tcm-good') +
        K.li('✓ Order fallout under 1% in waves 1 and 2', 'tcm-good') +
        K.li('✓ Care staff trained; scripts for “my bill looks different”', 'tcm-good') +
        K.li('✓ Rollback rehearsed: old system back within 2 hours', 'tcm-good'), { w: 446, cls: 'card green tcm-card hidden' }) +
      tag(p2 + 'res', 20, 290, 446, 'New plan launch: <b>4 months → 3 weeks</b>', 'green') +
      K.side(p2 + 'side', 490, 40, 290) +
      K.moral(p2 + 'moral', 'Simplify first, compare every bill, move in waves, keep a way back'),
    steps: [
      { at: ['h', 'cl', 'old'], say: fm('Tsubame SIM (fictional MVNO) bills <b>{0} lines</b> on a 15-year-old system with <b>{1} plans</b>. It hires your team to move to a new BSS.', num(B2.lines), B2.plans),
        on: 'old new fact', w: 'w0', side: ['The client', 'Old system: stable, but each change needs scarce specialists.', 'Goal: a modern, catalogue-driven BSS in the cloud.'] },
      { at: ['why'], say: 'The business reason is speed: a new plan takes <b>4 months</b>, while rivals launch in weeks. That sets the project’s success measure.',
        on: 'old new fact', w: 'w0', side: ['Why change', 'Rivals launched cheaper plans while Tsubame waited for IT.', 'Success measure agreed with the client: <b>new plan in 3 weeks</b>.'], run: function (a) { a.flash(p2 + 'fact'); } },
      { at: ['h2', 'p1'], say: fm('Step one is not code: <b>simplify the catalogue</b>. {0} old plans become {1} base plans plus {2} options.', B2.plans, B2.base, B2.opts),
        on: 'old new fact pcap pl0 pb0 pl1 pb1 pl2 pb2', w: 'w0', side: ['Catalogue first', 'Many old plans have no new customers; move them to the closest new plan.', 'Fewer plans = less to migrate, test and explain.'], wait: 4400 },
      { at: ['p2'], say: fm('During the <b>parallel run</b> both systems bill the same customers and every bill is compared. Cycle 1: <b>{0}</b> differences ({1}%).', num(B2_DIFF[0]), num(B2_RATE[0], 1)),
        on: 'dcap dax dc0 dx0', side: ['Parallel run', 'Real usage, both systems, bills compared line by line.', 'Customers only receive the old system’s bill.'] },
      { at: ['p2'], say: 'Each difference gets a cause. Most came from <b>tax rounding</b> and the <b>order of discounts</b>; some showed the old system was wrong.',
        on: 'dcap dax dc0 dx0', side: ['Cycle 1 causes'].concat(B2_CAUSE.map(function (c) { return fm('{0}: <b>{1}</b>', c[0], num(c[1])); })), wait: 4400 },
      { at: ['p2'], say: fm('After fixes: cycle 2 has {0} differences, cycle 3 has <b>0 unexplained</b>. Only then is migration allowed to start.', num(B2_DIFF[1])),
        on: 'dcap dax dc0 dx0 dc1 dx1 dc2 dx2', side: ['Getting to zero', 'Old-system errors are agreed with the client and documented.', 'Zero unexplained differences is the entry rule for wave 1.'] },
      { at: ['p3', 'p4'], say: fm('Lines move in <b>waves</b>: {0}, then {1}, then {2}. After each wave the team checks bills and orders, with rollback ready.', num(B2_WN[0]), num(B2_WN[1]), num(B2_WN[2])),
        on: 'old new fact wcap wv0 wv1 wv2', w: 'w0', side: ['Waves', 'Wave 1: staff and friendly customers first.', 'Each wave starts only after the last one is signed off.'] },
      { at: ['h3', 'gng'], say: 'Before the last, biggest wave, the client signs a <b>go / no-go</b> checklist: bills, orders, care readiness and a rehearsed rollback.',
        on: 'gng res', side: ['Outcome', 'All lines moved without a billing incident.', 'The next plan launched in three weeks: the success measure was met.'], wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: 'Simplify, compare, move in waves, and keep a way back: a billing migration is won by evidence, not by a big-bang weekend.',
        on: 'old new fact wcap wv0 wv1 wv2 moral', w: 'w0' }
    ]
  }));

  /* ======================= 3. Client case: private 5G for a factory ======================= */
  var N3 = K.notes('tcm-local5g-case', [
    ['h', '# The client'],
    ['cl', 'Hoshino Seiki (fictional): an auto-parts factory'],
    ['need', '30 robot carts (AGVs) and 120 HD cameras'],
    ['pain', 'Wi-Fi dropouts stop the carts several times a day'],
    ['', ''],
    ['h2', '# Three options'],
    ['o1', 'A. Upgrade the Wi-Fi'],
    ['o2', 'B. Local 5G: the factory’s own licensed 5G network'],
    ['o3', 'C. A carrier’s private 5G service'],
    ['', ''],
    ['h3', '# Business case over 5 years'],
    ['bc', 'Savings from fewer stoppages − cost of the option'],
    ['pb', 'Payback = cost ÷ monthly saving'],
    ['', ''],
    ['h4', '# Recommendation'],
    ['rec', 'Pilot one line, measure, then scale'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', 'ローカル5G rōkaru 5G · local 5G'],
    ['j2', '工場 kōjō · factory']
  ]);
  /* fictional figures, ¥M: [option, 5-year cost, share of stoppages removed, tone] */
  var F3 = { stops: 600, mins: 20, lineCost: 300000 };
  var F3_H = F3.stops * F3.mins / 60, F3_PAIN = F3_H * F3.lineCost / 1e6;
  var OP = [['A · Wi-Fi upgrade', 40, 0.50, 'gray'], ['B · Local 5G', 150, 0.90, 'blue'], ['C · Carrier 5G', 110, 0.85, 'purple']];
  var OP_SY = OP.map(function (o) { return Math.round(F3_PAIN * o[2]); });
  var OP_S5 = OP_SY.map(function (s) { return s * 5; });
  var OP_NET = OP.map(function (o, k) { return OP_S5[k] - o[1]; });
  var OP_PB = OP.map(function (o, k) { return Math.round(o[1] / (OP_SY[k] / 12)); });
  K.check(F3_H === 200 && F3_PAIN === 60 && OP_SY.join() === '30,54,51' && OP_S5.join() === '150,270,255' && OP_NET.join() === '110,120,145' && OP_PB.join() === '16,33,26', 'tcm-local5g-case');
  var p3 = 'tcm-r3-';
  var F3_PX = 280 / 270;
  var mY = function (v) { return fm('¥{0}M', v); };
  S.push(K.scene({
    level: 'pro', id: 'tcm-local5g-case', title: 'Client Case: Private 5G for a Factory', pillar: 'Client project', file: 'local5g-case.md',
    tag: 'An enterprise 5G deal is won on the <b>business case</b>: what downtime costs today, what each option costs, and how fast it pays back.',
    p: p3, notes: N3,
    html: node(p3 + 'cl', 20, 50, 446, 70, 'Hoshino Seiki · auto-parts factory', '30 robot carts (AGVs) · 120 HD cameras', 'blue') +
      I(p3 + 'pain', 20, 140, K.hd('What dropouts cost today') +
        '<div class="field"><i>' + fm('{0} stoppages a year × {1} min', F3.stops, F3.mins) + '</i><b>' + fm('{0} h', F3_H) + '</b></div>' +
        '<div class="field"><i>' + fm('Line cost per hour: {0}', yen(F3.lineCost)) + '</i><b>' + fm('× {0}', yen(F3.lineCost)) + '</b></div>' +
        '<div class="field tcm-total"><i>Lost each year</i><b>' + mY(F3_PAIN) + '</b></div>', { w: 446, cls: 'card red tcm-card tcm-bill hidden' }) +
      OP.map(function (o, k) {
        return node(p3 + 'o' + k, 20 + k * 152, 50, 142, 80, o[0], ['better access points', 'own licence, on site', 'run by a carrier'][k], o[3]);
      }).join('') +
      I(p3 + 'bcap', 20, 140, '', { w: 450, cls: 'tcm-cap hidden' }) +
      OP.map(function (o, k) {
        return I(p3 + 'bl' + k, 20, 170 + k * 56, o[0], { w: 120, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'bb' + k, 150, 170 + k * 56, '<span></span>', { w: 40, h: 40, cls: 'tcm-bar ' + o[3] + ' hidden' });
      }).join('') +
      I(p3 + 'tbl', 20, 140, K.hd('Five-year view (¥M)') + '<table class="tcm-tbl"><tr><th>Option</th><th class="tcm-n">Cost</th><th class="tcm-n">Savings</th><th class="tcm-n">Net</th><th class="tcm-n">Payback</th></tr>' +
        OP.map(function (o, k) {
          return '<tr id="' + p3 + 'tr' + k + '"><td>' + o[0] + '</td><td class="tcm-n">' + o[1] + '</td><td class="tcm-n">' + OP_S5[k] + '</td><td class="tcm-n">' + OP_NET[k] + '</td><td class="tcm-n">' + fm('{0} mo', OP_PB[k]) + '</td></tr>';
        }).join('') + '</table>', { w: 446, cls: 'card gray tcm-card hidden' }) +
      I(p3 + 'rec', 20, 290, K.hd('Recommendation') + K.li('Pilot option C on one line for 3 months; measure stoppages; then decide on the other lines.') +
        K.li('Revisit B if many more lines or strict on-site data rules are added.'), { w: 446, cls: 'card green tcm-card hidden' }) +
      K.side(p3 + 'side', 490, 40, 290) +
      K.moral(p3 + 'moral', 'Sell the business case, not the technology; prove it with a pilot'),
    draw: function (a, o) {
      var cost = o.bars === 1;
      a.text(p3 + 'bcap', cost ? 'Cost over 5 years (¥M)' : 'Savings over 5 years (¥M)');
      OP.forEach(function (op, k) {
        var v = cost ? op[1] : OP_S5[k];
        K.width(a, p3 + 'bb' + k, Math.max(v * F3_PX, 40));
        a.text(p3 + 'bb' + k, '<span>' + v + '</span>');
        K.mark(a, [p3 + 'tr' + k], o.hl === k + 1 ? [p3 + 'tr' + k] : [], 'tcm-hl');
        K.mark(a, [p3 + 'o' + k], o.pick === k + 1 ? [p3 + 'o' + k] : [], 'tcm-hot');
        K.mark(a, [p3 + 'o' + k], o.pick && o.pick !== k + 1 ? [p3 + 'o' + k] : [], 'tcm-dim');
      });
    },
    steps: [
      { at: ['h', 'cl', 'need'], say: 'Hoshino Seiki (fictional) runs <b>30 robot carts</b> and <b>120 HD cameras</b> on factory Wi-Fi. A carrier’s enterprise team is asked to help.',
        on: 'cl', side: ['The client', 'Carts (AGVs) move parts between machines.', 'Cameras check quality on every line.', 'Metal machines and moving carts make radio hard.'] },
      { at: ['pain'], say: fm('Wi-Fi dropouts stop the carts. {0} stoppages a year of {1} minutes is {2} hours, at {3} an hour: <b>{4}</b> lost a year.', F3.stops, F3.mins, F3_H, yen(F3.lineCost), mY(F3_PAIN)),
        on: 'cl pain', side: ['Start from the pain', 'The client’s own numbers: maintenance logs and line cost.', 'This figure is the ceiling for any business case.'], wait: 4400 },
      { at: ['h2', 'o1', 'o2', 'o3'], say: 'There are three realistic options: <b>A</b> better Wi-Fi, <b>B</b> the factory’s own Local 5G network, or <b>C</b> a carrier’s private 5G service.',
        on: 'o0 o1 o2', side: ['Three options', 'A: cheapest, but still shared, unlicensed radio.', 'B: full control, but the factory must run a network.', 'C: a carrier builds and runs it for a monthly fee.'] },
      { at: ['o2'], say: 'In Japan, <b>Local 5G</b> (ローカル5G) lets a company get its own licence to run 5G on its premises; it has been possible since 2019.',
        on: 'o0 o1 o2', pick: 2, side: ['Local 5G', 'Licensed spectrum: no interference from neighbours’ Wi-Fi.', 'The company holds the licence and needs skills to operate it, or a partner.'] },
      { at: ['h3', 'bc'], say: 'Costs over five years, including equipment, licence work, operation and support: A is cheapest, B the most expensive.',
        on: 'o0 o1 o2 bcap bl0 bb0 bl1 bb1 bl2 bb2', bars: 1, side: ['5-year cost'].concat(OP.map(function (o) { return fm('{0}: <b>{1}</b>', o[0], mY(o[1])); })) },
      { at: ['bc'], say: fm('Savings depend on how many stoppages each option removes: half for Wi-Fi, about 90% for Local 5G, 85% for the carrier service.'),
        on: 'o0 o1 o2 bcap bl0 bb0 bl1 bb1 bl2 bb2', bars: 2, side: ['5-year savings'].concat(OP.map(function (o, k) { return fm('{0}: {1} × {2}% × 5 = <b>{3}</b>', o[0], mY(F3_PAIN), Math.round(o[2] * 100), mY(OP_S5[k])); })), wait: 4400 },
      { at: ['pb'], say: fm('Net value: A {0}, B {1}, C <b>{2}</b>. C has the best net value; A pays back fastest but leaves half the stoppages.', mY(OP_NET[0]), mY(OP_NET[1]), mY(OP_NET[2])),
        on: 'o0 o1 o2 tbl', hl: 3, side: ['Reading the table', fm('Payback = cost ÷ (yearly saving ÷ 12): C = {0} ÷ ({1} ÷ 12) ≈ <b>{2} months</b>', OP[2][1], OP_SY[2], OP_PB[2]), 'Net value and risk matter more than the fastest payback.'], wait: 4600 },
      { at: ['h4', 'rec'], say: 'The team recommends a <b>3-month pilot</b> of option C on one line, with clear success measures, before rolling out to the whole factory.',
        on: 'o0 o1 o2 tbl rec', pick: 3, hl: 3, side: ['Pilot plan', 'Measure: stoppages per week, camera upload success, cart speed.', 'Decision meeting with the plant manager after 3 months.'] },
      { at: ['h', 'h2', 'h3'], say: 'Start from the client’s pain in yen, compare honest options, and let a pilot prove the case: that is how enterprise 5G is sold.',
        on: 'o0 o1 o2 tbl rec moral', pick: 3, hl: 3 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-japan-market': {
      facts: [['Four MNOs', 'NTT Docomo, KDDI (au), SoftBank and Rakuten Mobile; Rakuten launched in full in April 2020'], ['Sub-brand', 'A cheaper brand of the same operator, such as a budget line with simple plans'], ['Online-only plans', 'Low-cost plans with no shop support, launched by the big MNOs in 2021'], ['MNP', 'Mobile number portability: switching carrier while keeping the number'], ['経済圏 (economic zone)', 'An ecosystem of points, payments, shopping and services that keeps customers loyal']],
      pitfalls: ['Treating Japan as one-brand-per-operator: the brand portfolio matters.', 'Expecting quick decisions in the first meeting; decisions follow 根回し and 稟議.', 'Underestimating the documentation and test evidence a Japanese client expects.'],
      uses: ['Preparing a market overview for a new team member or a proposal.', 'Explaining why a client launches several brands and plans.', 'Planning project timelines that include approval steps.'],
      interview: [{ q: 'Why do Japanese MNOs run sub-brands and online plans next to their main brand?', a: 'To keep price-sensitive customers inside the group instead of losing them to rivals or MVNOs, while keeping the premium main brand for customers who value shops and service.' }, { q: 'What is 稟議 and how does it affect a project plan?', a: 'A formal approval document circulated up the management line. Big decisions need it, so the plan must leave time for preparation and approval.' }]
    },
    'tcm-bss-migration': {
      facts: [['Parallel run', 'Running the old and new systems on the same data and comparing results'], ['Wave migration', 'Moving customers in groups, checking each group before the next'], ['Go / no-go', 'A formal decision point based on agreed criteria'], ['Rollback', 'A tested way to return to the old system if checks fail'], ['Catalogue rationalisation', 'Reducing and simplifying plans before migrating them']],
      pitfalls: ['Migrating all 180 old plans one-to-one into the new system.', 'Accepting “small” bill differences: each is a real customer’s money.', 'A big-bang cut-over with no rehearsed rollback.'],
      uses: ['Planning a BSS or billing replacement.', 'Writing the test strategy for a migration.', 'Explaining to a client why parallel runs take several bill cycles.'],
      interview: [{ q: 'Why simplify the catalogue before migrating?', a: 'Every plan must be built, migrated, tested and supported. Fewer plans mean less work, fewer bill differences and a faster product launch process afterwards.' }, { q: 'Parallel run cycle 2 still shows 310 differences. What do you do?', a: 'Find the cause of each one, fix the new system or document old-system errors with the client, and run another cycle until there are zero unexplained differences.' }]
    },
    'tcm-local5g-case': {
      facts: [['Local 5G (ローカル5G)', 'A 5G network that a company or local body runs on its own premises under its own licence, possible in Japan since 2019'], ['Private 5G service', 'A dedicated 5G network built and run by a carrier for one customer'], ['AGV', 'Automated guided vehicle: a robot cart that moves parts in a factory'], ['Payback period', 'Months until savings repay the investment'], ['Pilot', 'A small, time-boxed trial with agreed success measures']],
      pitfalls: ['Leading with technology (“5G is faster”) instead of the client’s cost of downtime.', 'Comparing only purchase prices, not five-year running costs and staff skills.', 'Skipping the pilot and rolling out to the whole plant at once.'],
      uses: ['Writing an enterprise connectivity proposal.', 'Building a business case template for factory or warehouse networks.', 'Choosing between Wi-Fi, Local 5G and carrier private networks.'],
      interview: [{ q: 'Option C has the best net value but a slower payback than option A. Which do you recommend?', a: 'Usually C: it removes far more stoppages and creates more value over five years. Payback speed matters, but A leaves half the problem in place. Confirm with a pilot.' }, { q: 'How is Local 5G different from a carrier’s private 5G service?', a: 'With Local 5G the company holds its own licence and runs (or contracts out) its own network on site; with a carrier service, the carrier builds and runs a dedicated network for a fee.' }]
    }
  });
})();
