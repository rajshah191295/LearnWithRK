/* Travel & Airlines track: Real world lessons (level 'pro'): Japan's air travel market, a client case (an agency goes NDC) and a typhoon-day incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + realworld.css (prefix tvl-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tvl-li' + (c ? ' tvl-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is tvl-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tvl-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tvl-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 1. Japan's air travel market ======================= */
  var N1 = notes('ta-japan-market', [
    ['h', '# Japan’s airline market'],
    ['fsc', 'Two full-service groups: JAL and ANA'],
    ['lcc', 'Low-cost carriers and regional airlines fill the gaps'],
    ['hub', 'Tokyo: Haneda (near the city, slots are scarce) and Narita'],
    ['b1', ''],
    ['h2', '# Air vs Shinkansen'],
    ['wall', 'Rule of thumb: rail wins when the train takes under about 4 hours'],
    ['b2', ''],
    ['h3', '# Inbound travel'],
    ['inb', 'Visitors to Japan: 31.9 M in 2019, a record 36.9 M in 2024'],
    ['goal', 'Government target: 60 M visitors a year by 2030'],
    ['peak', 'Peaks: New Year, Golden Week (spring), Obon (August)'],
    ['it', 'For IT projects: languages, peak load, rail and air together']
  ]);
  /* approximate fastest Shinkansen times from Tokyo, minutes (rounded) */
  var J_RT = [['Tokyo–Nagoya', 100], ['Tokyo–Osaka', 150], ['Tokyo–Hiroshima', 230], ['Tokyo–Fukuoka', 300]];
  var J_WALL = 240;
  var J_IN = [['2019', 31.9, 'blue'], ['2024', 36.9, 'green'], ['2030 target', 60, 'purple']];
  if (J_RT.filter(function (r) { return r[1] < J_WALL; }).length !== 3 || J_IN[1][1] <= J_IN[0][1] || J_IN[2][1] !== 60) throw new Error('ta-japan-market: data drifted');
  var kj = kit('j');
  var jh = function (m) { return '≈ ' + Math.floor(m / 60) + ' h ' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var jNode = function (k, x, y, title, sub, tone) { return kj.box(k, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: 170, h: 52, cls: 'tvl-node ' + tone }); };
  var J_PX = 0.8, J_BX = 540;
  var jHtml = '';
  J_RT.forEach(function (r, k) {
    jHtml += kj.box('rl' + k, 400, 58 + 40 * k, r[0], { w: 134, cls: 'tvl-lab tvl-r' });
    jHtml += kj.box('rb' + k, J_BX, 52 + 40 * k, jh(r[1]), { w: Math.round(r[1] * J_PX), h: 26, cls: 'tvl-bar ' + (r[1] < J_WALL ? 'green' : 'blue') });
  });
  var J_IPX = 4;
  J_IN.forEach(function (r, k) {
    jHtml += kj.box('il' + k, 20, 296 + 30 * k, r[0], { w: 90, cls: 'tvl-lab tvl-r' });
    jHtml += kj.box('ib' + k, 118, 292 + 30 * k, r[1] + ' M', { w: Math.round(r[1] * J_IPX), h: 24, cls: 'tvl-bar ' + r[2] + (k === 2 ? ' tvl-hollow' : '') });
  });
  var J_MAP = 'mz jal ana lcc reg', J_AP = 'hnd nrt', J_CH = 'ch rl0 rl1 rl2 rl3 rb0 rb1 rb2 rb3', J_INB = 'ih il0 il1 il2 ib0 ib1';
  S.push({
    level: 'pro', id: 'ta-japan-market', title: 'Japan’s Air Travel Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japan has two big airline groups, a fast train that wins short trips, and a <b>record inbound boom</b>: each shapes airline IT work.',
    code: N1.code,
    html:
      kj.box('mz', 20, 18, 'Airlines and Tokyo airports', { w: 360, cls: 'tvl-zl' }) +
      jNode('jal', 20, 40, 'JAL group', 'Full service · oneworld', 'red') +
      jNode('ana', 205, 40, 'ANA group', 'Full service · Star Alliance', 'blue') +
      jNode('lcc', 20, 104, 'Low-cost carriers', 'e.g. Peach, Zipair', 'amber') +
      jNode('reg', 205, 104, 'Regional airlines', 'Smaller cities, islands', 'gray') +
      jNode('hnd', 20, 172, 'Haneda (HND)', 'Near the city · scarce slots', 'purple') +
      jNode('nrt', 205, 172, 'Narita (NRT)', 'International · LCC base', 'purple') +
      kj.box('ch', 400, 18, 'Fastest Shinkansen from Tokyo (approx.)', { w: 380, cls: 'tvl-zl' }) +
      kj.box('wl', J_BX + Math.round(J_WALL * J_PX), 44, '', { w: 2, h: 170, cls: 'tvl-vline red' }) +
      kj.box('wt', 560, 216, '4-hour line: rail strong on the left, air on the right', { w: 220, cls: 'tvl-cap' }) +
      kj.box('ih', 20, 266, 'Visitors to Japan per year (millions)', { w: 360, cls: 'tvl-zl' }) +
      jHtml +
      kj.box('pk', 400, 270, hd('Peak seasons') + li('New Year · Golden Week · Obon') + li('Cherry blossom and autumn leaves for visitors'), { w: 380, cls: 'card amber tvl-card' }) +
      kj.box('itx', 400, 270, hd('What this means for IT') + li('Japanese, English, Chinese, Korean and more') + li('Peak-day load tests; rail + air + hotel in one trip'), { w: 380, cls: 'card blue tvl-card' }) +
      kj.moral('Know the market before you design the system', 404),
    steps: [
      { line: N1.at('h', 'fsc'), say: 'Japan’s market is led by two <b>full-service groups</b>, JAL and ANA, each in a global alliance and each with its own subsidiaries.', run: function (a) {
        kj.paint(a, 'mz jal ana');
      }, wait: 3800 },
      { line: N1.at('lcc'), say: '<b>Low-cost carriers</b> (several owned by the big groups) and <b>regional airlines</b> serve price-sensitive travellers, smaller cities and the many islands.', run: function (a) {
        kj.paint(a, J_MAP);
      }, wait: 3800 },
      { line: N1.at('hub'), say: 'Tokyo has two airports. <b>Haneda</b> is close to the city and is the domestic hub; its slots are scarce and valuable. <b>Narita</b> carries much international traffic and many LCCs.', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP); a.flash(kj.id('hnd'));
      }, wait: 4200 },
      { line: N1.at('h2', 'wall'), say: 'Airlines also compete with the <b>Shinkansen</b>. Tokyo–Osaka takes about 2.5 hours by train, city centre to city centre, which is hard for a plane to beat.', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH);
      }, wait: 4200 },
      { line: N1.at('wall'), say: 'A common rule of thumb in Japan is the <b>“4-hour wall”</b>: under about 4 hours by train, rail takes most travellers; beyond it, such as Tokyo–Fukuoka or Sapporo, air leads.', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt');
      }, wait: 4400 },
      { line: N1.at('h3', 'inb'), say: f('Inbound travel boomed: visitors reached a record <b>{0} million</b> in 2024, above the {1} million of 2019. A weak yen helped.', J_IN[1][1], J_IN[0][1]), run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB);
      }, wait: 4200 },
      { line: N1.at('goal'), say: f('The government targets <b>{0} million</b> visitors a year by 2030. More visitors means more multilingual sales, more connections to regional airports, and more demand to forecast.', J_IN[2][1]), run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2');
      }, wait: 4200 },
      { line: N1.at('peak'), say: 'Demand is very seasonal: domestic peaks at <b>New Year</b>, <b>Golden Week</b> and <b>Obon</b>, plus visitor peaks for cherry blossoms and autumn leaves. Systems must survive those days.', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2 pk');
      }, wait: 4200 },
      { line: N1.at('it'), say: 'For an IT project this means: many languages, <b>peak-day load tests</b>, trips that mix rail, air and hotel, and clients who expect careful specs and testing.', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2 itx moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Client case: an agency goes NDC ======================= */
  var N2 = notes('ta-ndc-case', [
    ['h', '# Client: Kumo Travel, an online agency in Osaka'],
    ['goal', 'Goal: sell Hoshi Air’s NDC bundles, not only GDS fares'],
    ['base', 'Today: 100,000 air bookings a year, all through a GDS'],
    ['b1', ''],
    ['h2', '# Build and pilot'],
    ['arch', 'Add an NDC connection beside the GDS; mid-office must read orders'],
    ['mvp', 'MVP: shop, price, order, pay'],
    ['pilot', 'Year 1: 24,000 NDC bookings, +¥450 margin each'],
    ['gap', 'Gap: 8% need changes or refunds, done by hand'],
    ['b2', ''],
    ['h3', '# Fix the day after the booking'],
    ['case', 'Business case: payback 3.0 years → too slow'],
    ['fix', 'Automate servicing: manual work 8% → 2%, payback 2.2 years']
  ]);
  var C = { all: 100000, ndc: 24000, mgn: 450, man: 0.08, man2: 0.02, mcost: 2500, build: 18e6, build2: 3e6 };
  var C_BEN = C.ndc * C.mgn;
  var C_MAN = Math.round(C.ndc * C.man), C_MAN2 = Math.round(C.ndc * C.man2);
  var C_MC = C_MAN * C.mcost, C_MC2 = C_MAN2 * C.mcost;
  var C_NET = C_BEN - C_MC, C_NET2 = C_BEN - C_MC2;
  var C_PB = (C.build / C_NET).toFixed(1), C_PB2 = ((C.build + C.build2) / C_NET2).toFixed(1);
  if (C_BEN !== 10.8e6 || C_MAN !== 1920 || C_MC !== 4.8e6 || C_NET !== 6e6 || C_PB !== '3.0' || C_MAN2 !== 480 || C_MC2 !== 1.2e6 || C_NET2 !== 9.6e6 || C_PB2 !== '2.2') throw new Error('ta-ndc-case: data drifted');
  var kc = kit('c');
  var CM = function (n) { return '¥' + (n / 1e6).toFixed(1) + ' M'; };
  var C_PH = ['Discovery', 'Build MVP', 'Pilot', 'Servicing fix', 'Roll out'];
  var cHtml = C_PH.map(function (p, k) { return kc.box('ph' + k, 20 + 154 * k, 18, '<b>' + p + '</b>', { w: 142, h: 40, cls: 'tvl-node ' + ['gray', 'blue', 'amber', 'red', 'green'][k] }); }).join('');
  var cNode = function (k, x, y, w, title, sub, tone) { return kc.box(k, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: 50, cls: 'tvl-node ' + tone }); };
  cHtml += cNode('web', 20, 90, 120, 'Kumo website', 'Search and book', 'blue') +
    cNode('gds', 175, 78, 110, 'GDS', 'Most airlines', 'purple') +
    cNode('ndc', 175, 150, 110, 'NDC link', 'Hoshi Air API', 'amber') +
    cNode('air', 305, 112, 80, 'Airlines', 'Offers', 'gray') +
    cNode('mid', 20, 206, 265, 'Mid-office', 'Accounting · changes · refunds', 'green');
  var C_W = [['w0', 'M 140 110 L 175 102'], ['w1', 'M 140 120 L 175 172'], ['w2', 'M 285 102 L 305 132'], ['w3', 'M 285 175 L 305 145'], ['w4', 'M 80 140 L 80 206']];
  var cCase = function (a, s) {
    var rows = [['NDC bookings / year', num(C.ndc)], ['Extra margin (¥450 each)', s > 0 ? CM(C_BEN) : '–']];
    if (s > 1) rows.push(['Manual servicing (¥2,500 each)', '− ' + CM(s > 2 ? C_MC2 : C_MC)]);
    if (s > 1) rows.push(['<b>Net benefit / year</b>', CM(s > 2 ? C_NET2 : C_NET)]);
    if (s > 1) rows.push(['Build cost', CM(s > 2 ? C.build + C.build2 : C.build)]);
    if (s > 1) rows.push(['<b>Payback</b>', (s > 2 ? C_PB2 : C_PB) + ' years']);
    a.text(kc.id('bc'), hd('Business case · Hoshi Air via NDC') + rows.map(function (r) { return fld(r[0], r[1]); }).join(''));
    kc.tone(a, 'bc', s === 2 ? 'red' : (s === 3 ? 'green' : 'blue'));
  };
  var C_ARCH = 'web gds air', C_PHS = 'ph0 ph1 ph2 ph3 ph4';
  S.push({
    level: 'pro', id: 'ta-ndc-case', title: 'Case: Taking a Travel Agency to NDC', pillar: 'Client project', file: 'ndc-case.md',
    tag: 'An agency adds an airline’s NDC content: selling is the easy part, <b>servicing</b> the booking decides the business case.',
    code: N2.code,
    html: svg(C_W.map(function (w) { return kc.wire(w[0], w[1], { marker: 'fill' }); }).join('')) + cHtml +
      kc.box('bc', 410, 78, hd('Business case · Hoshi Air via NDC'), { w: 370, cls: 'card blue tvl-card' }) +
      kc.box('base', 20, 272, f('Today: {0} air bookings a year, all through a GDS', num(C.all)), { w: 370, cls: 'tvl-tag gray' }) +
      kc.box('gap', 20, 272, hd('Servicing gap') + li(f('{0} of {1} bookings changed or refunded', num(C_MAN), num(C.ndc)), 'bad') + li('Agents redo them by hand in the airline’s portal'), { w: 370, cls: 'card red tvl-card' }) +
      kc.box('fix', 20, 272, hd('Fix: automate servicing (+¥3.0 M)') + li('Order change and refund through the API', 'ok') + li('Schedule-change messages update orders', 'ok'), { w: 370, cls: 'card green tvl-card' }) +
      kc.moral('In distribution, plan for the day after the booking', 408),
    steps: [
      { line: N2.at('h', 'goal'), say: 'Client: <b>Kumo Travel</b> (fictional), an online agency in Osaka. Hoshi Air now sells bundles and its best fares only through <b>NDC</b>, so Kumo wants to connect.', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH); kc.wires(a, 'w0 w2'); kc.mark(a, C_PHS, 'ph0', 'tvl-on'); cCase(a, 0);
      }, wait: 4200 },
      { line: N2.at('base'), say: f('Discovery: today Kumo makes <b>{0}</b> air bookings a year, all through one GDS. Hoshi Air is about 30% of them.', num(C.all)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' base'); kc.wires(a, 'w0 w2'); kc.mark(a, C_PHS, 'ph0', 'tvl-on'); cCase(a, 0);
      }, wait: 4000 },
      { line: N2.at('h2', 'arch'), say: 'Design: keep the GDS for other airlines and add an <b>NDC link</b> beside it. The <b>mid-office</b> (accounting, changes, refunds) must read NDC orders too, not only tickets.', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid base'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph1', 'tvl-on'); cCase(a, 0);
      }, wait: 4400 },
      { line: N2.at('mvp'), say: 'The MVP covers the selling flow: <b>shop, price, order, pay</b>. It goes live for a pilot after four months of build.', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid base'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph1', 'tvl-on'); cCase(a, 0);
        a.send(kc.id('web'), kc.id('ndc'), 'Order');
      }, wait: 3800 },
      { line: N2.at('pilot'), say: f('Pilot year: <b>{0}</b> NDC bookings, each earning about <b>¥{1}</b> more (bundles, extras, better prices). That is <b>{2}</b> a year.', num(C.ndc), C.mgn, CM(C_BEN)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 1);
      }, wait: 4200 },
      { line: N2.at('gap'), say: f('Then the surprise: <b>{0}</b> bookings ({1}%) need a change or refund, and the MVP cannot service them. Agents redo each one by hand at about ¥{2}.', num(C_MAN), Math.round(100 * C.man), num(C.mcost)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc gap'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 1); a.flash(kc.id('mid'));
      }, wait: 4400 },
      { line: N2.at('h3', 'case'), say: f('The real business case: {0} minus {1} of manual work leaves <b>{2}</b> a year. Against an {3} build, payback is <b>{4} years</b>: too slow for the client.', CM(C_BEN), CM(C_MC), CM(C_NET), CM(C.build), C_PB), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc gap'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 2);
      }, wait: 4400 },
      { line: N2.at('fix'), say: f('Phase 2 automates servicing through the order API and schedule-change messages. Manual work falls to {0}%, net benefit rises to <b>{1}</b> and payback to <b>{2} years</b>.', Math.round(100 * C.man2), CM(C_NET2), C_PB2), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc fix'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph3', 'tvl-on'); cCase(a, 3);
      }, wait: 4400 },
      { line: N2.at('fix'), say: 'With servicing in place, Kumo rolls NDC out to more airlines. The lesson for the next project: scope <b>changes, refunds and schedule changes</b> from day one, not after the pilot.', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc fix moral'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph4', 'tvl-on'); cCase(a, 3);
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Incident: typhoon day ======================= */
  var N3 = notes('ta-typhoon-day', [
    ['h', '# Typhoon forecast for Tokyo · Hoshi Air'],
    ['fc', 'T−36 h: strong winds at Haneda tomorrow afternoon'],
    ['dec', 'T−24 h: cancel 42 of 120 Haneda flights in advance'],
    ['why', 'Early: aircraft and crew stay where the recovery needs them'],
    ['b1', ''],
    ['h2', '# Re-accommodate 6,300 passengers'],
    ['seat', 'Free seats on later flights: 3,888'],
    ['xtra', 'Add 6 extra flights: +1,080 seats'],
    ['rest', 'The rest: refund, or a later date with the fee waived'],
    ['b2', ''],
    ['h3', '# Run the day, then learn'],
    ['msg', 'Tell passengers by app and e-mail first, then staff the phones'],
    ['rev', 'Blameless review: what to automate before the next typhoon']
  ]);
  var Y = { sch: 120, cxl: 42, pax: 150, seats: 180, lf: 0.82, xtra: 6, refund: 900, msg: 0.9 };
  var Y_PAX = Y.cxl * Y.pax, Y_FREE = Math.round(Y.sch * Y.seats * (1 - Y.lf)), Y_X = Y.xtra * Y.seats, Y_RB = Y_FREE + Y_X;
  var Y_LATE = Y_PAX - Y_RB - Y.refund, Y_MSG = Math.round(Y_PAX * Y.msg);
  if (Y_PAX !== 6300 || Y_FREE !== 3888 || Y_X !== 1080 || Y_RB !== 4968 || Y_LATE !== 432 || Y_MSG !== 5670) throw new Error('ta-typhoon-day: data drifted');
  var ky = kit('y');
  var Y_TL = ['T−36 h', 'T−24 h', 'Day', 'After'];
  var yHtml = Y_TL.map(function (t, k) { return ky.box('tl' + k, 20 + 96 * k, 16, '<b>' + t + '</b>', { w: 88, h: 34, cls: 'tvl-node ' + ['gray', 'amber', 'red', 'green'][k] }); }).join('');
  /* flight board: [flight, route, time, status index] — statuses: 0 scheduled, 1 cancelled, 2 extra */
  var Y_ST = ['Scheduled', 'Flight cancelled', 'Extra flight'];
  var Y_FL = [['ZZ 101', 'HND→CTS', '09:00', 0], ['ZZ 103', 'HND→CTS', '13:00', 1], ['ZZ 211', 'HND→FUK', '14:30', 1], ['ZZ 305', 'HND→OKA', '16:00', 1], ['ZZ 107', 'HND→CTS', '19:00', 1], ['ZZ 9103', 'HND→CTS', '07:30 +1', 2]];
  Y_FL.forEach(function (r, k) {
    yHtml += ky.box('f' + k, 20, 66 + 36 * k, '<span>' + r[0] + '</span><small>' + r[1] + ' · ' + r[2] + '</small><span class="tvl-st">' + Y_ST[0] + '</span>', { w: 380, h: 30, cls: 'tvl-row gray' });
  });
  var yBoard = function (a, on) {
    Y_FL.forEach(function (r, k) {
      var st = on ? r[3] : 0;
      a.text(ky.id('f' + k), '<span>' + r[0] + '</span><small>' + r[1] + ' · ' + r[2] + '</small><span class="tvl-st">' + Y_ST[st] + '</span>');
      ky.tone(a, 'f' + k, ['gray', 'red', 'green'][st]);
    });
  };
  var Y_SEG = [['Later flights (free seats)', Y_FREE, 'blue'], ['Extra flights', Y_X, 'green'], ['Refund', Y.refund, 'gray'], ['Later date, fee waived', Y_LATE, 'amber']];
  var Y_BW = 360, Y_BPX = Y_BW / Y_PAX, yx = 420;
  Y_SEG.forEach(function (s, k) {
    var w = Math.round(s[1] * Y_BPX);
    yHtml += ky.box('s' + k, yx, 96, '', { w: w, h: 26, cls: 'tvl-bar ' + s[2] });
    yHtml += ky.box('g' + k, 420, 132 + 36 * k, fld(s[0], num(s[1])), { w: 360, cls: 'card ' + s[2] + ' tvl-met tvl-card' });
    yx += w;
  });
  var Y_F = 'f0 f1 f2 f3 f4 f5', Y_TLS = 'tl0 tl1 tl2 tl3';
  S.push({
    level: 'pro', id: 'ta-typhoon-day', title: 'Incident: A Typhoon Day at Haneda', pillar: 'Operations', file: 'typhoon-day.md',
    tag: 'A typhoon is coming: <b>cancel early</b>, re-accommodate thousands of passengers, tell them first, then learn from the day.',
    code: N3.code,
    html: yHtml +
      ky.box('fc', 420, 16, 'Typhoon forecast: strong winds at Haneda tomorrow 12:00–20:00', { w: 360, cls: 'tvl-tag amber' }) +
      ky.box('tot', 420, 60, f('<b>{0}</b> cancelled × {1} passengers = <b>{2}</b> to move', Y.cxl, Y.pax, num(Y_PAX)), { w: 360, cls: 'tvl-tag red' }) +
      ky.box('why', 20, 290, hd('Why cancel the day before?') + li('Aircraft and crew stay where the recovery needs them') + li('Passengers stay home instead of crowding the terminal'), { w: 380, cls: 'card amber tvl-card' }) +
      ky.box('msg', 20, 290, hd('Tell passengers first') + li(f('{0} of {1} reached by app or e-mail within 1 hour', num(Y_MSG), num(Y_PAX)), 'ok') + li('Rebooking offers in the app; phones for the rest'), { w: 380, cls: 'card blue tvl-card' }) +
      ky.box('rev', 420, 290, hd('Blameless review') + li('Auto-rebooking accepted in the app') + li('Next time: offer rail tickets for short routes'), { w: 360, cls: 'card green tvl-card' }) +
      ky.moral('Decide early, tell passengers first, learn without blame', 408),
    steps: [
      { line: N3.at('h', 'fc'), say: 'Thirty-six hours ahead, forecasts agree: a typhoon will bring <b>strong winds to Haneda</b> tomorrow afternoon. Hoshi Air’s operations control centre starts planning.', run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc'); ky.mark(a, Y_TLS, 'tl0', 'tvl-on'); yBoard(a, false);
      }, wait: 4000 },
      { line: N3.at('dec'), say: f('At T−24 h it decides a <b>planned cancellation</b>: {0} of {1} Haneda flights in the storm window. The flight board changes the evening before.', Y.cxl, Y.sch), run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc tot'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('why'), say: 'Why not wait and see? Cancelling early keeps <b>aircraft and crew</b> where tomorrow’s recovery needs them, and keeps passengers away from a crowded terminal.', run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc tot why'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('h2', 'seat'), say: f('<b>{0} passengers</b> must move. Later flights have <b>{1}</b> free seats (18% of {2} flights × {3} seats). That is not enough.', num(Y_PAX), num(Y_FREE), Y.sch, Y.seats), run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 tot s0 g0'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('xtra'), say: f('Aircraft and crew freed by the cancellations fly <b>{0} extra flights</b> the next morning: +{1} seats.', Y.xtra, num(Y_X)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 g0 g1'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true); a.flash(ky.id('f5'));
      }, wait: 4000 },
      { line: N3.at('rest'), say: f('The rest choose a <b>refund</b> ({0}) or a <b>later date</b> with the change fee waived ({1}). Every passenger has a plan: {2} in total.', num(Y.refund), num(Y_LATE), num(Y_PAX)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('h3', 'msg'), say: f('Messages go out <b>before</b> the phones ring: {0} passengers are reached by app or e-mail within an hour, with rebooking offers they accept in the app.', num(Y_MSG)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('rev'), say: 'Afterwards, a <b>blameless review</b> asks what worked and what to automate, for example offering rail tickets on short routes when flights are cancelled.', run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg rev'); ky.mark(a, Y_TLS, 'tl3', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('dec', 'msg', 'rev'), say: 'Typhoons come every year in Japan, mostly from late summer into autumn. Airlines that <b>decide early, tell passengers first and learn</b> turn a bad day into trust.', run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg rev moral'); ky.mark(a, Y_TLS, 'tl3', 'tvl-on'); yBoard(a, true);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-japan-market': {
      facts: [['Haneda (HND)', 'Tokyo’s close-in airport and main domestic hub; slots are scarce'], ['Narita (NRT)', 'Tokyo’s large international airport and an LCC base'], ['4-hour wall', 'Rule of thumb: rail leads below about 4 hours of train time'], ['Inbound', 'Visitors to Japan: a record in 2024; target 60 million by 2030'], ['Peak seasons', 'New Year, Golden Week, Obon']],
      pitfalls: ['Designing for average days, not Golden Week or Obon peaks.', 'Ignoring the Shinkansen when forecasting domestic demand.', 'Offering only Japanese and English to a mostly Asian visitor market.'],
      uses: ['Airlines plan capacity around peak seasons and inbound demand.', 'Travel agencies sell rail + air + hotel packages.', 'IT vendors load-test booking sites before holiday sales open.'],
      interview: [{ q: 'Why might an airline cut flights on Tokyo–Osaka but add Tokyo–Sapporo?', a: 'On Tokyo–Osaka the Shinkansen takes about 2.5 hours centre to centre, so rail wins most travellers. Tokyo–Sapporo has no fast rail alternative, so air keeps strong demand.' }]
    },
    'ta-ndc-case': {
      facts: [['NDC', 'IATA standard for airline offers and orders through APIs'], ['Aggregator', 'A provider that connects an agency to many airlines’ NDC APIs'], ['Mid-office', 'Agency systems for accounting, changes, refunds and reports'], ['Servicing', 'Everything after the sale: changes, refunds, schedule changes'], ['Payback', 'Build cost ÷ yearly net benefit']],
      pitfalls: ['Scoping only the selling flow (shop, order, pay).', 'Counting gross margin without manual servicing costs.', 'Forgetting schedule-change messages, which must update every order.'],
      uses: ['Agencies add NDC to get airlines’ bundles and best fares.', 'Consultants build business cases with servicing costs included.', 'Airlines run NDC programmes with agency partners.'],
      interview: [{ q: 'Your NDC pilot sells well but agents are unhappy. Where would you look first?', a: 'At servicing: changes, refunds and schedule changes that the new flow cannot handle, so agents redo them by hand. Measure the manual rate and cost, then automate the biggest cases.' }]
    },
    'ta-typhoon-day': {
      facts: [['Planned cancellation', 'Cancelling flights in advance when severe weather is forecast'], ['Re-accommodation', 'Moving passengers of cancelled flights to new flights'], ['Fee waiver', 'Free changes or refunds during disruption'], ['Recovery', 'Getting aircraft, crew and passengers back on plan'], ['Blameless review', 'Post-incident review focused on systems, not people']],
      pitfalls: ['Waiting too long, so aircraft and crew end up in the wrong places.', 'Relying on phone lines instead of proactive messages.', 'Forgetting that free seats on later flights are limited.'],
      uses: ['Operations control centres plan cancellations before storms.', 'Customer teams prepare messages and rebooking rules.', 'IT teams build auto-rebooking and app notifications.'],
      interview: [{ q: 'Why cancel flights the day before when the storm might change course?', a: 'Early decisions keep aircraft and crew positioned for recovery and let passengers change plans calmly. A late cancellation strands aircraft, crew and passengers. The cost of a wrong early call is usually smaller.' }]
    }
  });
})();
