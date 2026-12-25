/* Electricity Markets & Retail track: Real-world lessons (level 'pro'):
 * an incident (a winter price spike), a client project (replacing a billing system) and the Japan market map.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are structural.
 * Every class and id starts with telectricit- (kit in core.css, this level in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Incident: a winter price spike ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    var PX = [15, 13, 12, 40, 90, 120, 60, 22];       /* daily average spot ¥/kWh over eight days (fictional replay) */
    var PLAN = 14, DAYMWH = 200, HR = 0.75, MARGIN_M = 10;
    var OPEN = DAYMWH * (1 - HR);
    var EXC = PX.map(function (x) { return x - PLAN; });
    var SUMX = sum(EXC);
    var HEDGED = OPEN * 1000 * SUMX / 1e6, UNHEDGED = DAYMWH * 1000 * SUMX / 1e6;
    var PEAK = Math.max.apply(null, PX);
    if (OPEN !== 50 || SUMX !== 260 || HEDGED !== 13 || UNHEDGED !== 52 || PEAK !== 120 || MARGIN_M !== 10) throw new Error('em-spike-case: data');

    var BASE = 340, K = 1.6, GX = function (d) { return 34 + 54 * d; };
    var B = PX.map(function (x, d) { return p + 'b' + d; }), V = PX.map(function (x, d) { return p + 'v' + d; });
    var OPT = ['A · Raise prices now', 'B · Buy more forward for next month', 'C · Pause new sign-ups', 'D · Ask customers to save; tell them early'];
    var OR = OPT.map(function (o, k) { return p + 'o' + k; });
    var ALL = ids('ctx axl pl tot pos cost opt les moral').concat(B, V);
    var html = svg(tf('<path id="{0}axis" class="{1}axis" d="M 24 340 L 466 340"></path>', p, P) +
      tf('<path id="{0}pl" class="{1}grid" d="M 24 {2} L 466 {2}"></path>', p, P, BASE - K * PLAN));
    html += chip(p + 'ctx', 14, 14, 772, 'January · cold spell · tight fuel supply · a fictional replay', 'gray');
    html += chip(p + 'tot', 24, 58, 440, '8 days: +¥13.0M with 75% hedged · +¥52M with none', 'red');
    PX.forEach(function (x, d) {
      var h = Math.round(K * x);
      html += I(B[d], GX(d), BASE - h, '', { w: 38, h: h, cls: P + 'blk ' + (x > 30 ? 'red' : 'blue') + ' hidden' });
      html += I(V[d], GX(d) - 8, BASE - h - 18, '¥' + x, { w: 54, cls: P + 'lbl ' + P + 'c ' + p + 'v hidden' });
    });
    html += I(p + 'axl', GX(0) - 8, 346, PX.map(function (x, d) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px;width:54px;text-align:center">D{2}</span>', P, 54 * d, d + 1);
    }).join(''), { w: 440, cls: 'hidden' });
    html += box(p + 'pos', 486, 58, 300, hd('Hoshizora\'s position') + field('Winter demand', '200 MWh a day') + field('Hedged at ¥14', '75%') +
      field('Open to spot', '50 MWh a day'), 'blue');
    html += box(p + 'cost', 486, 200, 300, hd('Extra cost vs ¥14') + field('Open 50 MWh × (spot − 14)', '+¥13.0M') + field('If nothing was hedged', '+¥52M') +
      '<small>Normal monthly margin: ¥10M</small>', 'red');
    html += I(p + 'opt', 486, 58, hd('Options on day 5') + OPT.map(function (o, k) {
      return tf('<div id="{0}" class="{1}row gray"><i class="{1}sw"></i><b>', OR[k], P) + o + '</b></div>';
    }).join(''), { w: 300, cls: 'card amber ' + P + 'box hidden' });
    html += box(p + 'les', 486, 236, 300, hd('After the storm') + '<small>Stress-test at ¥100+ · limit the open share · keep a cash buffer and credit line · explain market-linked menus clearly</small>', 'green');
    html += moral(p + 'moral', 'Survive the worst week first; grow second.');

    var N = notes('em-spike-case', [
      ['h1', '# Incident: winter price spike (fictional replay)'],
      ['cx', 'January, a cold spell and tight fuel supply'],
      ['ps', 'Winter demand 200 MWh a day; 75% hedged at ¥14'],
      ['op', 'Open to spot: 50 MWh a day'],
      ['b1', ''],
      ['h2', '# Spot price, daily average (¥/kWh)'],
      ['px', 'D1–D8: 15 13 12 40 90 120 60 22'],
      ['ex', 'Extra cost = 50 MWh × (spot − 14) = +¥13.0M'],
      ['un', 'With no hedge: 200 MWh × (spot − 14) = +¥52M'],
      ['cs', 'Market bills are due in days; customers pay next month'],
      ['b2', ''],
      ['h3', '# Options on day 5'],
      ['oa', 'A: raise prices now → contracts need notice; trust drops'],
      ['ob', 'B: buy more forward for next month → caps the risk'],
      ['oc', 'C: pause new sign-ups → no new open volume'],
      ['od', 'D: ask customers to save, explain early'],
      ['b3', ''],
      ['h4', '# Afterwards'],
      ['l1', 'Stress-test at ¥100+; limit the open share'],
      ['l2', 'Cash buffer and credit line; clear menu terms'],
      ['tk', 'Takeaway: survive the worst week first']
    ]);
    var st = function (a, nd, on, hl, bad) {
      paint(a, ALL, ids('ctx axl pl ' + on).concat(B.slice(0, nd), V.slice(0, nd)));
      a.show(p + 'axis');
      mark(a, OR, ids(hl || ''), P + 'hl');
      OR.forEach(function (id) { tone(a, id, 'gray'); });
      ids(hl || '').forEach(function (id) { tone(a, id, 'green'); });
      ids(bad || '').forEach(function (id) { tone(a, id, 'red'); });
    };

    S.push({
      level: 'pro', id: 'em-spike-case', title: 'Incident: A Winter Price Spike', pillar: 'Incident', file: 'price-spike.md',
      tag: 'In a cold week the wholesale price can jump many times over. A real-world replay: how much it costs a retailer, why cash runs short, and what to decide on day 5.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'cx', 'ps', 'op'), say: 'January. Hoshizora\'s customers need <b>200 MWh a day</b>. It hedged 75% at ¥14, so <b>50 MWh a day</b> is bought at the spot price.',
          run: function (a) { st(a, 3, 'pos'); }, wait: 4400 },
        { line: N.at('h2', 'px'), say: 'A cold spell arrives and fuel stocks run low. On day 4 the daily average jumps to <b>¥40</b>.',
          run: function (a) { st(a, 4, 'pos'); a.flash(B[3]); }, wait: 4000 },
        { line: N.at('px'), say: 'Days 5 and 6 reach <b>¥90 and ¥120</b>. This is not far-fetched: in January 2021 JEPX prices in some slots went above ¥200 per kWh.',
          run: function (a) { st(a, 6, 'pos'); a.flash(B[5]); }, wait: 4800 },
        { line: N.at('ex', 'un'), say: 'Each open MWh costs (spot − 14) extra. Over eight days that is <b>+¥13.0M</b>, more than a normal month\'s margin. With no hedge it would be <b>+¥52M</b>.',
          run: function (a) { st(a, 8, 'pos cost'); a.flash(p + 'cost'); }, wait: 4800 },
        { line: N.at('cs'), say: 'Worse, it is a <b>cash</b> problem: market and imbalance bills come due within days, while customers pay for January in February.',
          run: function (a) { st(a, 8, 'pos cost tot'); a.flash(p + 'tot'); }, wait: 4400 },
        { line: N.at('h3', 'oa', 'ob', 'oc', 'od'), say: 'On day 5 the crisis team lists the options. Each has a cost: in money, in customers or in trust.',
          run: function (a) { st(a, 8, 'tot opt'); }, wait: 4200 },
        { line: N.at('ob', 'oc', 'od'), say: 'They choose <b>B, C and D</b>: cap next month\'s risk, stop adding open volume, and ask customers to save. <b>A</b> is out: fixed contracts need notice, and a surprise rise breaks trust.',
          run: function (a) { st(a, 8, 'tot opt', 'o1 o2 o3', 'o0'); }, wait: 5000 },
        { line: N.at('h4', 'l1', 'l2'), say: 'Afterwards the board sets new rules: stress-test at <b>¥100+</b>, cap the open share, keep a cash buffer and a credit line, and explain any market-linked menu plainly.',
          run: function (a) { st(a, 8, 'tot opt les', 'o1 o2 o3', 'o0'); a.flash(p + 'les'); }, wait: 4800 },
        { line: N.at('tk'), say: 'Retailers rarely fail in a normal month. They fail in the worst week, so plan for it first.',
          run: function (a) { st(a, 8, 'tot opt les moral', 'o1 o2 o3', 'o0'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Client project: replacing a billing system ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    var BILLS = 120000;
    var ROUNDS = [1800, 240, 12];
    var CAUSE = [['Rounding: per line vs on the total', 1100], ['Tier limits in part months', 500], ['Fuel adjustment: wrong month\'s rate', 200]];
    var PCT = ROUNDS.map(function (n) { return Math.round(10000 * n / BILLS) / 100; });
    if (sum(CAUSE.map(function (c) { return c[1]; })) !== ROUNDS[0] || PCT.join() !== '1.5,0.2,0.01') throw new Error('em-billing-case: data');

    var PH = ['Discover', 'Design', 'Migrate', 'Parallel run', 'Cut over'];
    var PI = PH.map(function (x, k) { return p + 'p' + k; });
    var RB = ROUNDS.map(function (n, k) { return p + 'r' + k; });
    var CB = CAUSE.map(function (c, k) { return p + 'c' + k; });
    var ALL = ids('ctx mig cz gl moral').concat(PI, RB);
    var html = box(p + 'ctx', 14, 14, 772, hd('Client: Kumoi Denki (fictional) · 120,000 customers') + '<small>Old billing package reaches end of support; new menus take months to add</small>', 'gray');
    PH.forEach(function (x, k) {
      html += I(PI[k], 14 + 156 * k, 88, x, { w: 148, cls: P + 'chip gray hidden' });
    });
    html += box(p + 'mig', 14, 136, 360, hd('Migration rehearsal') + field('Contracts', '120,000 = 120,000') + field('Supply point IDs', 'all matched'), 'blue');
    ROUNDS.forEach(function (n, k) {
      html += I(RB[k], 14, 136 + 72 * k, tf('<div class="{0}row" style="margin:0"><b>', P) + 'Parallel run ' + (k + 1) + tf('</b><span>{0} · {1}%</span></div>', fmt(n), PCT[k]) +
        tf('<span class="{0}hbar" style="--c:var(--{1})"><i style="--v:{2}"></i></span>', P, k === 2 ? 'green' : 'red', Math.max(1, Math.round(100 * n / ROUNDS[0]))), { w: 360, cls: 'card ' + (k === 2 ? 'green' : 'red') + ' ' + P + 'box hidden' });
    });
    html += I(p + 'cz', 394, 136, hd('Round 1: why 1,800 bills differ') + CAUSE.map(function (c, k) {
      return tf('<div id="{0}" class="{1}row amber"><i class="{1}sw"></i><b>', CB[k], P) + c[0] + tf('</b><span>{0}</span></div>', fmt(c[1]));
    }).join(''), { w: 392, cls: 'card amber ' + P + 'box hidden' });
    html += box(p + 'gl', 394, 270, 392, hd('Go-live gate') + '<small>0 unexplained differences · 3 clean cycles · rollback rehearsed · call centre briefed</small>', 'green');
    html += moral(p + 'moral', 'Prove the new system bill by bill before customers see it.');

    var N = notes('em-billing-case', [
      ['h1', '# Client project: new billing at Kumoi Denki'],
      ['cx', '120,000 customers; old package out of support'],
      ['ph', 'Discover → design → migrate → parallel run → cut over'],
      ['mg', 'Migration rehearsal: counts and supply point IDs match'],
      ['b1', ''],
      ['h2', '# Parallel run: same meter data, both systems'],
      ['r1', 'Round 1: 1,800 bills differ (1.5%)'],
      ['c1', '  1,100 rounding: per line vs on the total'],
      ['c2', '  500 tier limits in part months (move-in, switch)'],
      ['c3', '  200 fuel adjustment taken from the wrong month'],
      ['r2', 'Round 2: 240 (0.2%) · round 3: 12, all explained'],
      ['b2', ''],
      ['h3', '# Go-live gate'],
      ['gl', '0 unexplained differences, 3 clean cycles'],
      ['rb', 'Rollback rehearsed; call centre briefed'],
      ['b3', ''],
      ['tk', 'Takeaway: prove it bill by bill before customers see it']
    ]);
    var st = function (a, nph, on, hl) {
      paint(a, ALL, ids('ctx ' + on).concat(PI.slice(0, nph)));
      mark(a, PI.concat(CB), ids(hl || ''), P + 'hl');
    };

    S.push({
      level: 'pro', id: 'em-billing-case', title: 'Client Project: Replacing a Billing System', pillar: 'Client project', file: 'billing-project.md',
      tag: 'A retailer\'s billing system touches every customer every month. A replacement project succeeds when a <b>parallel run</b> proves the new bills match the old ones, or the difference is explained.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'cx'), say: 'The client, <b>Kumoi Denki</b>, bills 120,000 customers on a package that is going out of support. Adding a new menu takes months.',
          run: function (a) { st(a, 0, ''); }, wait: 4000 },
        { line: N.at('ph'), say: 'The plan has five phases. The riskiest is not building the system but proving it: the <b>parallel run</b>.',
          run: function (a) { st(a, 5, '', 'p3'); }, wait: 4000 },
        { line: N.at('mg'), say: 'First, rehearse the <b>data migration</b> until every contract and every 22-digit supply point ID lands in the new system, and the counts match.',
          run: function (a) { st(a, 5, 'mig', 'p2'); }, wait: 4400 },
        { line: N.at('h2', 'r1'), say: 'Then run one month\'s meter data through <b>both systems</b> and compare every bill. Round 1: <b>1,800 bills</b> differ, 1.5%.',
          run: function (a) { st(a, 5, 'r0', 'p3'); a.flash(RB[0]); }, wait: 4400 },
        { line: N.at('c1'), say: 'The biggest cause: the old system rounded each line to the yen, the new one rounded only the total. 1,100 bills differ by ¥1 or ¥2, and the spec must say which rule is right.',
          run: function (a) { st(a, 5, 'r0 cz', 'c0'); }, wait: 4800 },
        { line: N.at('c2', 'c3'), say: 'Then 500 bills for <b>part months</b> (move-ins and switches) where the tier limits were not scaled, and 200 that took the <b>fuel adjustment</b> rate from the wrong month.',
          run: function (a) { st(a, 5, 'r0 cz', 'c1 c2'); }, wait: 4800 },
        { line: N.at('r2'), say: 'After the fixes, round 2 has <b>240</b> differences and round 3 just <b>12</b>, each explained, several by bugs in the old system.',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz', ''); a.flash(RB[2]); }, wait: 4400 },
        { line: N.at('h3', 'gl', 'rb'), say: 'The <b>go-live gate</b>: zero unexplained differences, three clean cycles, a rehearsed rollback and a briefed call centre. Japanese customers expect a bill that is right to the yen.',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz gl', 'p4'); a.flash(p + 'gl'); }, wait: 4800 },
        { line: N.at('tk'), say: 'In billing projects the test is simple and strict: same input, same bill, or a written reason why not.',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz gl moral', 'p4'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. The Japan market map ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    /* [key, name, x, y, hz, example area price ¥/kWh in one midday slot] (0 = not in JEPX) */
    var AR = [
      ['hk', 'Hokkaido', 340, 22, 50, 15], ['th', 'Tohoku', 340, 84, 50, 15], ['tk', 'Tokyo', 340, 146, 50, 15],
      ['hr', 'Hokuriku', 226, 104, 60, 11], ['cb', 'Chubu', 226, 166, 60, 11], ['ks', 'Kansai', 112, 166, 60, 11],
      ['cg', 'Chugoku', 112, 104, 60, 11], ['sk', 'Shikoku', 112, 228, 60, 11], ['ky', 'Kyushu', 8, 228, 60, 8],
      ['ok', 'Okinawa', 14, 312, 60, 0]
    ];
    var SYS = 12;
    var JEPX = AR.filter(function (r) { return r[5] > 0; }).length;
    var EAST = AR.filter(function (r) { return r[4] === 50; }).length;
    if (AR.length !== 10 || JEPX !== 9 || EAST !== 3) throw new Error('em-japan-market: data');
    var AI = AR.map(function (r) { return p + r[0]; });
    var CHK = ['Register as a retailer with METI', 'Join JEPX; form a balancing group', 'Wheeling contract with each grid company', 'OCCTO links: plans and switching', 'CIS, billing and meter data ready', 'Japanese contract papers and support'];
    var CR = CHK.map(function (c, k) { return p + 'k' + k; });
    var W = ids('w0');
    var ALL = ids('hz50 hz60 iso jx sp mk chk moral').concat(AI);
    var html = svg(wire(W[0], 'M 334 70 L 334 220', { cls: P + 'wa', marker: 'none' }));
    AR.forEach(function (r, k) {
      html += I(AI[k], r[2], r[3], tf('<b>{0}</b><span id="{1}v"></span>', r[1], AI[k]), { w: 100, cls: P + 'chip ' + p + 'area ' + (r[4] === 50 ? 'blue' : 'amber') + ' hidden' });
    });
    html += I(p + 'hz50', 346, 214, '50 Hz east', { w: 100, cls: P + 'lbl ' + P + 'c hidden' });
    html += I(p + 'hz60', 222, 214, '60 Hz west', { w: 100, cls: P + 'lbl ' + P + 'c hidden' });
    html += I(p + 'iso', 126, 314, 'Not linked to the main grid', { w: 200, cls: P + 'lbl hidden' });
    html += box(p + 'jx', 470, 18, 316, hd('JEPX') + field('Day-ahead', 'bids close 10:00') + field('Intraday', 'to 1 h before'), 'purple');
    html += box(p + 'sp', 470, 148, 316, hd('One midday slot') + field('System price', '¥' + SYS) + '<small>Lines between areas full: east ¥15, west ¥11, Kyushu ¥8</small>', 'purple');
    html += box(p + 'mk', 470, 270, 316, hd('Other markets') + '<small>Capacity market · non-fossil value · baseload · futures</small>', 'gray');
    html += I(p + 'chk', 470, 18, hd('Entry checklist') + CHK.map(function (c, k) {
      return tf('<div id="{0}" class="{1}row green"><i class="{1}sw"></i><b>', CR[k], P) + c + '</b></div>';
    }).join(''), { w: 316, cls: 'card green ' + P + 'box hidden' });
    html += moral(p + 'moral', 'Ten areas, two frequencies, one exchange: know the map before you sell.');

    var N = notes('em-japan-market', [
      ['h1', '# The Japan market map'],
      ['ar', '10 areas, each with its own grid company'],
      ['hz', 'East 50 Hz, west 60 Hz; linked by converters'],
      ['ok', 'Okinawa is not linked to the main grid'],
      ['b1', ''],
      ['h2', '# JEPX'],
      ['da', 'Day-ahead: 48 slots, bids close 10:00 the day before'],
      ['id', 'Intraday: trade until 1 h before the slot'],
      ['sp', 'One system price; area prices when links are full'],
      ['ex', 'Example slot: system ¥12 · east ¥15 · west ¥11 · Kyushu ¥8'],
      ['mk', 'Also: capacity, non-fossil value, baseload, futures'],
      ['b2', ''],
      ['h3', '# Entering as a new retailer'],
      ['c1', 'Register with METI; join JEPX; form a balancing group'],
      ['c2', 'Wheeling contracts; OCCTO links for plans and switching'],
      ['c3', 'CIS, billing, meter data; Japanese papers and support'],
      ['b3', ''],
      ['tk', 'Takeaway: know the map before you sell']
    ]);
    var st = function (a, on, prices, nChk) {
      paint(a, ALL, AI.concat(ids(on)));
      wires(a, W, lst(on).indexOf('hz50') >= 0 ? W : []);
      AR.forEach(function (r, k) { a.text(AI[k] + 'v', prices && r[5] ? ' ¥' + r[5] : ''); });
      mark(a, AI, prices ? AI.filter(function (id, k) { return AR[k][5] === 8 || AR[k][5] === 15; }) : [], P + 'hl');
      CR.forEach(function (id, k) { if (k < (nChk || 0)) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
    };
    var map = 'hz50 hz60 iso';

    S.push({
      level: 'pro', id: 'em-japan-market', title: 'The Japan Market: Areas, Frequencies and JEPX', pillar: 'Japan market', file: 'japan-market.md',
      tag: 'Japan\'s power system has <b>ten areas</b>, two frequencies and one exchange, <b>JEPX</b>, whose prices split by area when the links between areas are full.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'ar'), say: 'Japan is divided into <b>ten areas</b>, each with its own grid company that runs the wires, the meters and the balance in real time.',
          run: function (a) { st(a, ''); }, wait: 4000 },
        { line: N.at('hz'), say: 'The east runs at <b>50 Hz</b> and the west at <b>60 Hz</b>. Only frequency converters link them, so power cannot flow freely between the halves.',
          run: function (a) { st(a, 'hz50 hz60'); }, wait: 4400 },
        { line: N.at('ok'), say: '<b>Okinawa</b> is not linked to the main grid at all, so it sits outside the exchange. Nine areas trade on JEPX.',
          run: function (a) { st(a, map); a.flash(AI[9]); }, wait: 4000 },
        { line: N.at('h2', 'da', 'id'), say: 'On <b>JEPX</b> the day-ahead auction prices all 48 slots, with bids closing at 10:00 the day before. The intraday market runs until one hour before each slot.',
          run: function (a) { st(a, map + ' jx'); a.flash(p + 'jx'); }, wait: 4600 },
        { line: N.at('sp', 'ex'), say: 'Each slot first gets one <b>system price</b>. When the lines between areas are full, prices split: here the east pays ¥15 while sunny Kyushu clears at ¥8.',
          run: function (a) { st(a, map + ' jx sp', true); a.flash(p + 'sp'); }, wait: 4800 },
        { line: N.at('mk'), say: 'Around the spot market sit other markets: the <b>capacity market</b> that secures future plants, trading in <b>non-fossil value</b>, baseload products and futures.',
          run: function (a) { st(a, map + ' jx sp mk', true); }, wait: 4400 },
        { line: N.at('h3', 'c1'), say: 'For a newcomer, say a foreign energy firm entering Japan, the checklist starts with <b>registration</b>, JEPX membership and a <b>balancing group</b>.',
          run: function (a) { st(a, map + ' chk', true, 2); }, wait: 4400 },
        { line: N.at('c2', 'c3'), say: 'Then wheeling contracts, OCCTO links, the CIS, billing and meter data, and contract papers and support in <b>Japanese</b>.',
          run: function (a) { st(a, map + ' chk', true, 6); }, wait: 4400 },
        { line: N.at('tk'), say: 'Prices, plans and products all follow this map. Learn it before you design a menu.',
          run: function (a) { st(a, map + ' chk moral', true, 6); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-spike-case': {
      facts: [['Open position', 'Volume bought at the spot price, not fixed in advance'],
        ['Stress test', 'Running the business plan through an extreme price path'],
        ['Market-linked menu (市場連動型)', 'A retail price that follows the JEPX price, moving the risk to the customer'],
        ['Collateral', 'Cash or guarantees a market or counterparty asks for when exposure grows'],
        ['January 2021', 'A cold spell and tight LNG supply pushed some JEPX slot prices above ¥200 per kWh']],
      pitfalls: ['Planning cash on monthly averages when market bills are settled much faster than customer payments.',
        'Selling a market-linked menu without making the worst case clear to customers.',
        'Keeping sales running at full speed while every new customer adds open volume.'],
      uses: ['Risk teams run a spike scenario every quarter and report the cash need to the board.',
        'Treasury keeps a committed credit line sized to the stress test.',
        'Crisis playbooks list who decides on hedges, sales and customer messages.'],
      interview: [{ q: 'Why can a price spike bankrupt a profitable retailer?', a: 'The open volume must be bought at the spike price immediately, market and imbalance bills fall due within days, and customers only pay later at the old price. Cash runs out before the profit and loss catches up.' }]
    },
    'em-billing-case': {
      facts: [['Parallel run', 'Running old and new systems on the same input and comparing every output'],
        ['Reconciliation', 'Proving counts and totals match between source and target'],
        ['Proration (日割り)', 'Scaling charges and tier limits for a part month'],
        ['Cut-over', 'The planned switch from the old system to the new one'],
        ['Rollback', 'Returning to the old system if the switch fails']],
      pitfalls: ['Treating ¥1 differences as noise; customers and auditors notice.',
        'Testing only full months and missing move-ins, move-outs and switches.',
        'Leaving the call centre unbriefed, so the first wrong bill becomes a complaint wave.'],
      uses: ['System integrators run three or more parallel cycles before billing cut-over.',
        'Business owners sign off each explained difference in writing.',
        'Project managers set a go-live gate the steering committee can check.'],
      interview: [{ q: 'How would you decide that a new billing system is ready?', a: 'Run several billing cycles in parallel on the same meter data, require every difference to be fixed or explained and signed off, rehearse cut-over and rollback, and brief customer service before go-live.' }]
    },
    'em-japan-market': {
      facts: [['Ten areas (10エリア)', 'Hokkaido, Tohoku, Tokyo, Chubu, Hokuriku, Kansai, Chugoku, Shikoku, Kyushu, Okinawa'],
        ['50 / 60 Hz', 'Eastern Japan uses 50 Hz, western Japan 60 Hz; frequency converters link them'],
        ['Market splitting (市場分断)', 'Area prices differ from the system price when interconnection lines are full'],
        ['Day-ahead market (スポット市場)', 'JEPX auction for the next day\'s 48 slots; bids close at 10:00'],
        ['Capacity market (容量市場)', 'Secures enough generation capacity for future years']],
      pitfalls: ['Assuming one national price: area prices can split for hours.',
        'Planning a launch in one area with the systems and contracts of another.',
        'Underestimating Japanese-language documents and service in a market entry plan.'],
      uses: ['Pricing teams use area prices, not the system price, for menus in each area.',
        'Market-entry consultants build the registration and systems checklist.',
        'Traders watch interconnection limits when they bid.'],
      interview: [{ q: 'Why might a retailer in Tokyo pay more than one in Kyushu in the same slot?', a: 'When the lines between areas are full, JEPX splits into area prices. Kyushu may have surplus midday solar while the east is short, so the east\'s area price is higher.' }]
    }
  });
})();
