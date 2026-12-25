/* Sports & Fitness Business track: Intermediate lessons (level 'mid'): ticketing and dynamic pricing,
 * the fan data platform (sample architecture) and gym churn / member lifetime value.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Ticketing and dynamic pricing ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m1-');
    var I = st.I, W = st.W;
    var nt = K.notes('ticket-pricing', [
      ['h1', '# Ticketing and Dynamic Pricing'],
      ['cap', 'Kawasemi FC: 15,000 seats, 5 home matches (fictional)'],
      ['', ''],
      ['h2', '# Demand is not flat'],
      ['dem', 'Derby and league leader: more fans than seats'],
      ['low', 'Weekday nights in June: many empty seats'],
      ['', ''],
      ['h3', '# One price for all: ¥2,800'],
      ['flat', 'Sold 61,000 · revenue ¥170.8M · 81% sell-through'],
      ['', ''],
      ['h4', '# Dynamic pricing: price follows demand'],
      ['up', 'Big matches ¥3,300–¥3,600: still sold out'],
      ['down', 'Weekdays ¥2,300: 4,000 more fans come'],
      ['dyn', 'Sold 65,000 · revenue ¥190.0M · 87% sell-through'],
      ['', ''],
      ['h5', '# KPIs'],
      ['k1', 'Sell-through = tickets sold ÷ seats available'],
      ['k2', 'Revenue per seat = ticket revenue ÷ seats available'],
      ['guard', 'Guardrails: price caps, season tickets, fair resale'],
      ['', ''],
      ['take', '→ Fill the empty seats, price the scarce ones']
    ]);
    var at = nt.at;
    var CAP = 15000, BASE_P = 2800, FOOD = 900;
    /* [label, demand at ¥2,800, dynamic price, sold at dynamic price] */
    var MT = [['Derby', 18000, 3600, 15000], ['Wed night', 9000, 2300, 11000], ['Mid-table', 12000, 2800, 12000],
      ['Leader', 16000, 3300, 15000], ['June Wed', 10000, 2300, 12000]];
    var N = MT.length, SEATS = CAP * N;
    var FS = MT.map(function (r) { return Math.min(r[1], CAP); });
    var FLAT_SOLD = sum(FS), FLAT_REV = FLAT_SOLD * BASE_P / 1e6;
    var DYN_SOLD = sum(MT.map(function (r) { return r[3]; }));
    var DYN_REV = sum(MT.map(function (r) { return r[2] * r[3]; })) / 1e6;
    var LOST = MT[0][1] - CAP, EMPTY1 = CAP - FS[1];
    var EXTRA_FANS = DYN_SOLD - FLAT_SOLD, FOOD_M = EXTRA_FANS * FOOD / 1e6;
    var Y_FLAT = Math.round(FLAT_REV * 1e6 / SEATS), Y_DYN = Math.round(DYN_REV * 1e6 / SEATS);
    if (FLAT_SOLD !== 61000 || Math.round(FLAT_REV * 10) !== 1708 || DYN_SOLD !== 65000 || Math.round(DYN_REV * 10) !== 1900 ||
      LOST !== 3000 || EMPTY1 !== 6000 || EXTRA_FANS !== 4000 || Math.round(FOOD_M * 10) !== 36 || Y_FLAT !== 2277 || Y_DYN !== 2533 ||
      Math.round(FLAT_SOLD / SEATS * 100) !== 81 || Math.round(DYN_SOLD / SEATS * 100) !== 87) throw new Error('ticket-pricing: data');
    var BASE = 270, SC = 0.01, CX0 = 84, CDX = 100, CW = 60;
    var cx = function (k) { return CX0 + k * CDX; };
    var top = function (v) { return BASE - Math.round(v * SC); };
    var col = function (p, k, v, cls) { return I(p + k, cx(k), top(v), '', { w: CW, h: BASE - top(v), cls: 'tsportsbusi-col ' + cls }); };
    var lab = function (p, k, v, txt) { return I(p + k, cx(k) - 16, top(v) - 19, txt, { w: CW + 32, cls: 'tsportsbusi-val' }); };
    var grp = function (p) { return keys(p, N); };
    var D = grp('d'), DV = grp('dv'), F = grp('f'), FV = grp('fv'), Y = grp('y'), YV = grp('yv'), X = grp('x'), PF = grp('pf'), PD = grp('pd');
    var axis = 'cl capl ' + X;
    var tiles = 't0 t1 t2';
    var setTiles = function (a, rev, sold, yld, note) {
      st.text(a, 't0', K.tile('Ticket revenue', m(rev, 1), note));
      st.text(a, 't1', K.tile('Sell-through', pct(sold / SEATS), K.n(sold) + ' / ' + K.n(SEATS)));
      st.text(a, 't2', K.tile('Revenue per seat', yen(yld), 'per seat available'));
    };
    S.push({
      level: 'mid', id: 'ticket-pricing', title: 'Ticketing and Dynamic Pricing', pillar: 'Ticketing', file: 'ticket-pricing.md',
      tag: 'Demand changes from match to match, so a <b>price that follows demand</b> fills empty seats and earns more from the scarce ones.',
      code: nt.code,
      html:
        LL.svg(W('cl', 'M 20 ' + top(CAP) + ' L 566 ' + top(CAP), { cls: 'tsportsbusi-w-amber dashed', marker: 'none' })) +
        I('cap', 24, 22, 'Kawasemi FC · 5 home matches · seats and fans (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('capl', 4, top(CAP) - 20, K.n(CAP), { w: 72, cls: 'tsportsbusi-ln amber' }) +
        MT.map(function (r, k) {
          return col('d', k, r[1], 'gray tsportsbusi-ghost') + col('f', k, FS[k], 'green') + col('y', k, r[3], 'blue') +
            lab('dv', k, r[1], K.n(r[1])) + lab('fv', k, FS[k], K.n(FS[k])) + lab('yv', k, r[3], K.n(r[3])) +
            I('x' + k, cx(k) - 20, BASE + 5, r[0], { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('pf' + k, cx(k) - 20, BASE + 23, yen(BASE_P), { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('pd' + k, cx(k) - 20, BASE + 23, yen(r[2]), { w: CW + 40, cls: 'tsportsbusi-xl tsportsbusi-price' + (r[2] > BASE_P ? ' tsportsbusi-up' : r[2] < BASE_P ? ' tsportsbusi-down' : '') });
        }).join('') +
        I('lost', cx(0) + CW + 6, 48, K.f('{0} turned away', K.n(LOST)), { w: 150, cls: 'tsportsbusi-tag red' }) +
        I('empty', cx(1) + CW + 6, top(CAP) + 12, K.f('{0} empty seats', K.n(EMPTY1)), { w: 150, cls: 'tsportsbusi-tag amber' }) +
        I('t0', 24, 318, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('t1', 212, 318, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t2', 400, 318, '', { w: 176, cls: 'tsportsbusi-tile purple' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Price the scarce seats, fill the empty ones</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'cap'), say: K.f('Kawasemi FC has <b>{0} seats</b> and plays {1} home matches in this example: {2} seats to sell.', K.n(CAP), N, K.n(SEATS)), run: function (a) {
          st.side(a, 'Seats to sell', [K.f('{0} matches × {1} seats.', N, K.n(CAP)), 'An empty seat can never be sold later.']);
          st.paint(a, 'cap side ' + axis);
        }, wait: 3600 },
        { line: at('h2', 'dem', 'low'), say: K.f('Demand at {0} is <b>not flat</b>: the derby and the league leader bring more fans than seats, weekday nights far fewer.', yen(BASE_P)), run: function (a) {
          st.side(a, 'Demand', ['Opponent, weekday, kick-off time and weather all matter.', K.f('Dashed bars: fans who would buy at {0}.', yen(BASE_P))]);
          st.paint(a, 'cap side ' + axis + ' ' + D + ' ' + DV);
        }, wait: 4000 },
        { line: at('h3', 'flat'), say: K.f('With <b>one price</b> for all, the derby turns away {0} fans while {1} seats stay empty on Wednesday night.', K.n(LOST), K.n(EMPTY1)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, 'one price ' + yen(BASE_P));
          st.side(a, 'One price', ['Too cheap for the big matches.', 'Too dear for the quiet ones.']);
          st.paint(a, 'cap side ' + axis + ' ' + D + ' ' + F + ' ' + FV + ' ' + PF + ' lost empty');
        }, wait: 4200 },
        { line: at('flat', 'k1'), say: K.f('Result: {0} tickets, <b>{1}</b>. <b>Sell-through</b> (sold ÷ available) is {2}.', K.n(FLAT_SOLD), m(FLAT_REV, 1), pct(FLAT_SOLD / SEATS)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, 'one price ' + yen(BASE_P));
          st.side(a, 'Sell-through', ['Tickets sold ÷ seats available.', K.n(FLAT_SOLD) + ' ÷ ' + K.n(SEATS) + ' = ' + pct(FLAT_SOLD / SEATS) + '.']);
          st.paint(a, 'cap side ' + axis + ' ' + F + ' ' + FV + ' ' + PF + ' ' + tiles);
          a.flash(st.ids('t0 t1'));
        }, wait: 4000 },
        { line: at('h4', 'up'), say: K.f('<b>Dynamic pricing</b>: the big matches go up to {0} and {1}, and they still sell out.', yen(MT[3][2]), yen(MT[0][2])), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, 'one price ' + yen(BASE_P));
          st.side(a, 'Price up', ['Scarce seats are worth more.', 'Fewer seats go to resellers at high prices.']);
          st.paint(a, 'cap side ' + axis + ' y0 y3 yv0 yv3 f1 f2 f4 fv1 fv2 fv4 pd0 pd3 pf1 pf2 pf4 ' + tiles);
          a.flash(st.ids('pd0 pd3'));
        }, wait: 4000 },
        { line: at('down'), say: K.f('Weekday nights go down to {0}: <b>{1} more fans</b> come who would not pay {2}.', yen(MT[1][2]), K.n(EXTRA_FANS), yen(BASE_P)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, 'one price ' + yen(BASE_P));
          st.side(a, 'Price down', ['A cheaper seat beats an empty one.', 'New fans may come back at full price.']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.ids('pd1 pd4'));
        }, wait: 4000 },
        { line: at('dyn'), say: K.f('Result: {0} tickets and <b>{1}</b>, {2} more, and sell-through {3}.', K.n(DYN_SOLD), m(DYN_REV, 1), m(DYN_REV - FLAT_REV, 1), pct(DYN_SOLD / SEATS)), run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('+{0} vs one price', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, 'Dynamic result', ['More revenue and more fans.', K.f('Food adds about {0}: {1} × {2}.', m(FOOD_M, 1), K.n(EXTRA_FANS), yen(FOOD))]);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.ids('t0 t1'));
        }, wait: 4200 },
        { line: at('h5', 'k2', 'guard'), say: K.f('<b>Revenue per seat</b> rises from {0} to {1}. Guardrails keep it fair: price caps, protected season tickets, official resale.', yen(Y_FLAT), yen(Y_DYN)), run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('+{0} vs one price', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, 'Guardrails', ['Season-ticket holders keep their price.', 'Publish the price bands.', 'Sell resale only on the official platform.']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.id('t2'));
        }, wait: 4400 },
        { line: at('take'), say: 'Ticketing is <b>yield management</b>: a fixed number of seats, a demand that changes, and a price that follows it.', run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('+{0} vs one price', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, 'Takeaway', ['Forecast demand per match.', 'Set price bands before sales open.']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ticket-pricing': {
        facts: [['Dynamic pricing (変動価格制)', 'Ticket prices that change with expected demand: opponent, day, time, weather and sales so far.'],
          ['Sell-through', 'Tickets sold ÷ seats available; shows how full the stadium is.'],
          ['Revenue per seat', 'Ticket revenue ÷ seats available; one number that combines price and fill rate.'],
          ['Secondary market', 'Resale of tickets between fans; an official resale platform keeps prices fair and the club informed.']],
        pitfalls: ['Raising prices for loyal fans without warning: publish price bands and protect season tickets.',
          'Cutting prices so late that fans learn to wait for the discount.',
          'Counting only ticket revenue: extra fans also buy food, drinks and goods.'],
        uses: ['Setting price bands for next season by opponent and day.', 'Weekly sales reviews before each match.',
          'Deciding when to open extra seats or close stands on quiet days.'],
        interview: [{ q: 'Why might a club lower prices for some matches?',
          a: 'An empty seat earns nothing, and the club’s costs are mostly fixed. A lower price on a quiet weekday brings extra fans who also spend on food and may come back, so revenue per available seat can rise even at a lower price.' }]
      }
    });
  })();

  /* ======================= 2. The fan data platform ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m2-');
    var I = st.I, W = st.W;
    var nt = K.notes('fan-data', [
      ['h1', '# The Fan Data Platform'],
      ['silo', 'Five systems, each with its own fan list'],
      ['', ''],
      ['h2', '# Sources'],
      ['src', 'Ticketing · online shop · club app · fan club · stadium POS'],
      ['dup', 'Same fan, three records: email in one, phone in another'],
      ['', ''],
      ['h3', '# Customer data platform (CDP)'],
      ['match', 'ID matching: email, phone, member number → one profile'],
      ['res', '240,000 records → 150,000 unique fans'],
      ['consent', 'Consent: 96,000 fans agreed to marketing'],
      ['', ''],
      ['h4', '# Uses'],
      ['bi', 'Warehouse + BI: attendance, repeat rate, spend per fan'],
      ['crm', 'CRM: win back 8,000 lapsed fans → 960 return'],
      ['spons', 'Sponsor reports: totals only, no personal data'],
      ['', ''],
      ['take', '→ One fan, one profile, used with consent']
    ]);
    var at = nt.at;
    var SRC = [['Ticketing', 90000, 'green'], ['Online shop', 40000, 'amber'], ['Club app', 70000, 'blue'], ['Fan club', 25000, 'purple'], ['Stadium POS', 15000, 'gray']];
    var RECORDS = sum(SRC.map(function (s) { return s[1]; }));
    var FANS = 150000, CONSENT = 96000, LAPSED = 8000, BACK_RATE = 0.12, BACK = LAPSED * BACK_RATE;
    if (RECORDS !== 240000 || RECORDS / FANS !== 1.6 || CONSENT / FANS !== 0.64 || BACK !== 960) throw new Error('fan-data: data');
    var SX = 24, SY = 50, SDY = 52, SW = 150, SH = 42;
    var CX = 236, CY = 120, CWD = 150, CH = 80, CMY = CY + CH / 2;
    var OUT = [['CRM', 'email, app push', 'green'], ['Warehouse + BI', 'dashboards, KPIs', 'blue'], ['Sponsor reports', 'totals only', 'purple']];
    var OX = 424, OY = [56, 146, 236], OH = 62, OW = 170;
    var srcs = keys('s', 5), ins = keys('wi', 5), outs = keys('o', 3), owires = keys('wo', 3);
    var html =
      LL.svg(SRC.map(function (s, k) {
        var y = SY + k * SDY + SH / 2;
        return W('wi' + k, 'M ' + (SX + SW) + ' ' + y + ' C ' + (SX + SW + 30) + ' ' + y + ' ' + (CX - 30) + ' ' + CMY + ' ' + (CX - 4) + ' ' + CMY, { marker: 'm-arrow' });
      }).join('') + OUT.map(function (o, k) {
        var y = OY[k] + OH / 2;
        return W('wo' + k, 'M ' + (CX + CWD) + ' ' + CMY + ' C ' + (CX + CWD + 20) + ' ' + CMY + ' ' + (OX - 20) + ' ' + y + ' ' + (OX - 4) + ' ' + y, { marker: 'm-arrow' });
      }).join('')) +
      I('cap', 24, 20, 'Kawasemi FC · fan data (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
      SRC.map(function (s, k) { return I('s' + k, SX, SY + k * SDY, K.node(s[0], K.f('{0} records', K.n(s[1]))), { w: SW, h: SH, cls: 'tsportsbusi-node ' + s[2] }); }).join('') +
      I('cdp', CX, CY, K.node('CDP', 'ID matching + consent'), { w: CWD, h: CH, cls: 'tsportsbusi-node blue' }) +
      I('gate', CX, CY + CH + 10, 'consent check', { w: CWD, cls: 'tsportsbusi-tag amber' }) +
      OUT.map(function (o, k) { return I('o' + k, OX, OY[k], K.node(o[0], o[1]), { w: OW, h: OH, cls: 'tsportsbusi-node ' + o[2] }); }).join('') +
      I('t0', 24, 322, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
      I('t1', 212, 322, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
      I('t2', 400, 322, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
      I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
      I('moral', 0, 392, '<span>One fan, one profile, used with consent</span>', { w: 800, cls: 'moral tsportsbusi-moral' });
    var tilesA = function (a) {
      st.text(a, 't0', K.tile('Records', K.n(RECORDS)));
      st.text(a, 't1', K.tile('Unique fans', K.n(FANS)));
      st.text(a, 't2', K.tile('Marketing consent', K.n(CONSENT)));
    };
    var tilesB = function (a) {
      st.text(a, 't0', K.tile('Lapsed fans', K.n(LAPSED)));
      st.text(a, 't1', K.tile('Came back', K.n(BACK)));
      st.text(a, 't2', K.tile('Return rate', pct(BACK_RATE)));
    };
    var DUP = 's0 s1 s2';
    var all = 'cap side ' + srcs + ' cdp ' + ins;
    S.push({
      level: 'mid', id: 'fan-data', title: 'The Fan Data Platform', pillar: 'Systems', file: 'fan-data.md',
      tag: 'Tickets, shop, app and fan club each know a piece of the fan; a <b>customer data platform</b> joins them into one profile, used only with consent.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'silo', 'h2', 'src'), say: K.f('A club runs <b>five systems</b> that each keep their own list of fans: {0} records in total.', K.n(RECORDS)), run: function (a) {
          st.mark(a, srcs, '', 'tsportsbusi-on');
          st.side(a, 'Data silos', ['Each system was bought for one job.', 'None of them sees the whole fan.']);
          st.paint(a, 'cap side ' + srcs);
        }, wait: 3800 },
        { line: at('dup'), say: 'Aoi, a fictional fan, appears <b>three times</b>: by email in ticketing and the app, by phone number in the shop.', run: function (a) {
          st.mark(a, srcs, DUP, 'tsportsbusi-on');
          st.side(a, 'One fan, three records', ['Ticketing: 6 matches, by email.', 'App: same email.', 'Shop: ¥18,000 spent, by phone.']);
          st.paint(a, 'cap side ' + srcs);
        }, wait: 4000 },
        { line: at('h3', 'match'), say: 'A <b>customer data platform (CDP)</b> collects the records and matches them on email, phone and member number.', run: function (a) {
          st.mark(a, srcs, DUP, 'tsportsbusi-on');
          st.side(a, 'ID matching', ['Exact keys first: email, phone, member number.', 'Unsure matches go to review, not auto-merge.']);
          st.paint(a, all);
          a.flash(st.id('cdp'));
        }, wait: 4000 },
        { line: at('res'), say: K.f('After matching, {0} records become <b>{1} unique fans</b>: about {2} records per fan.', K.n(RECORDS), K.n(FANS), (RECORDS / FANS).toFixed(1)), run: function (a) {
          st.mark(a, srcs, '', 'tsportsbusi-on');
          tilesA(a);
          st.side(a, 'Aoi’s profile', ['6 matches attended, app user.', '¥18,000 spent in the shop.', 'Now one profile, not three.']);
          st.paint(a, all + ' t0 t1');
        }, wait: 4000 },
        { line: at('consent'), say: K.f('Only fans who agreed can get marketing: <b>{0}</b>, or {1}. Japan’s personal data law (APPI) requires a clear purpose of use.', K.n(CONSENT), pct(CONSENT / FANS)), run: function (a) {
          tilesA(a);
          st.side(a, 'Consent', ['Tell fans what the data is used for.', 'Record each consent and let fans withdraw it.']);
          st.paint(a, all + ' gate t0 t1 t2');
          a.flash(st.id('gate'));
        }, wait: 4400 },
        { line: at('h4', 'bi'), say: 'A <b>data warehouse</b> with BI dashboards shows attendance, repeat rate and spend per fan for every match.', run: function (a) {
          tilesA(a);
          st.side(a, 'Warehouse + BI', ['History of every match and sale.', 'The KPIs the board sees each month.']);
          st.paint(a, all + ' gate t0 t1 t2 o1 wo1');
        }, wait: 3800 },
        { line: at('crm'), say: K.f('<b>CRM</b> finds {0} consenting fans who came often last season but not this year. A personal offer brings back <b>{1}</b>.', K.n(LAPSED), K.n(BACK)), run: function (a) {
          tilesB(a);
          st.side(a, 'Win-back campaign', ['Segment: 3+ matches last season, 0 this season.', 'Offer: a seat near their usual stand.']);
          st.paint(a, all + ' gate t0 t1 t2 o0 o1 wo0 wo1');
          a.flash(st.id('o0'));
        }, wait: 4400 },
        { line: at('spons'), say: '<b>Sponsor reports</b> use totals only, such as fans reached and campaign results. Personal data is not shared.', run: function (a) {
          tilesB(a);
          st.side(a, 'Sponsor reports', ['Totals and trends, no names.', 'Sharing personal data with a third party needs its own consent.']);
          st.paint(a, all + ' gate t0 t1 t2 ' + outs + ' ' + owires);
        }, wait: 4000 },
        { line: at('take'), say: 'The platform turns scattered records into <b>one profile per fan</b>, and consent decides what it may be used for.', run: function (a) {
          tilesA(a);
          st.side(a, 'Takeaway', ['Join the data first, then use it.', 'Consent is part of the design.']);
          st.paint(a, all + ' gate t0 t1 t2 ' + outs + ' ' + owires + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fan-data': {
        facts: [['CDP (customer data platform)', 'A system that collects customer records from many sources and joins them into one profile per person.'],
          ['ID matching (名寄せ nayose)', 'Finding records that belong to the same person, by email, phone or member number.'],
          ['APPI (個人情報保護法)', 'Japan’s Act on the Protection of Personal Information: purpose of use, safe handling, rules for sharing with third parties.'],
          ['Known-fan rate', 'Share of attendees the club can identify by name; it grows with digital tickets and the app.']],
        pitfalls: ['Merging records on a name alone: two fans can share a name, one fan can spell it two ways.',
          'Collecting data without a clear purpose: the law and the fans both expect one.',
          'Building dashboards before the IDs are matched: every count is then too high.'],
        uses: ['Win-back campaigns for lapsed season-ticket holders.', 'Measuring how many fans a sponsor campaign reached.',
          'Planning which stands to open from repeat-visit data.'],
        interview: [{ q: 'A club has 240,000 fan records. How many fans does it have?',
          a: 'We do not know until we match them. After ID matching on email, phone and member number this club has 150,000. I would also report how many have marketing consent, because that is how many we can actually contact.' }]
      }
    });
  })();

  /* ======================= 3. Churn and member lifetime value ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m3-');
    var I = st.I;
    var nt = K.notes('member-churn', [
      ['h1', '# Churn and Member Lifetime Value'],
      ['gym', 'Kumo Fit (fictional): 1,500 members, ¥8,500 each a month'],
      ['', ''],
      ['h2', '# Churn'],
      ['churn', 'Monthly churn = members who left ÷ members at start'],
      ['ch2', '60 ÷ 1,500 = 4%: 60 new members a month just to stand still'],
      ['', ''],
      ['h3', '# Lifetime value (LTV)'],
      ['life', 'Average lifetime = 1 ÷ churn = 25 months'],
      ['ltv', 'LTV = ¥8,500 × 25 = ¥212,500'],
      ['cac', 'Cost to win a member (CAC) ¥30,000 → LTV ÷ CAC ≈ 7'],
      ['', ''],
      ['h4', '# Cohorts: 100 who joined in April'],
      ['coh', 'Month 6: 66 still members; most leave early'],
      ['habit', '4+ visits in month 1: 90% stay · fewer: 30% stay'],
      ['onb', 'Onboarding (2 free coaching sessions, a call in week 2) → 72 stay'],
      ['', ''],
      ['h5', '# Churn 4% → 3.2%'],
      ['ltv2', 'LTV ¥212,500 → ¥265,625 (+25%)'],
      ['', ''],
      ['take', '→ Keeping members is cheaper than finding new ones']
    ]);
    var at = nt.at;
    var MEMBERS = 1500, CONTRIB = 8500, LEFT = 60, CHURN = LEFT / MEMBERS, CAC = 30000;
    var LIFE = 1 / CHURN, LTV = CONTRIB * LIFE, RATIO = LTV / CAC;
    var CHURN2 = 0.032, LIFE2 = 1 / CHURN2, LTV2 = CONTRIB * LIFE2;
    var A = [60, 59, 58, 57, 56, 55, 54], B = [40, 29, 22, 18, 15, 13, 12];
    var A2 = [70, 69, 68, 66, 65, 64, 63], B2 = [30, 22, 16, 13, 11, 10, 9];
    var T = A.map(function (v, k) { return v + B[k]; }), T2 = A2.map(function (v, k) { return v + B2[k]; });
    if (CHURN !== 0.04 || Math.round(LIFE) !== 25 || Math.round(LTV) !== 212500 || RATIO.toFixed(1) !== '7.1' ||
      Math.round(LIFE2 * 100) !== 3125 || Math.round(LTV2) !== 265625 || Math.round((LTV2 / LTV - 1) * 100) !== 25 ||
      T.join() !== '100,88,80,75,71,68,66' || T2[6] !== 72 || A[6] / A[0] !== 0.9 || B[6] / B[0] !== 0.3 ||
      A2[6] / A2[0] !== 0.9 || B2[6] / B2[0] !== 0.3) throw new Error('member-churn: data');
    var BASE = 320, SC = 2, CX0 = 50, CDX = 78, CW = 48;
    var cx = function (k) { return CX0 + k * CDX; };
    var bar = function (p, k, y0, v, cls) { return I(p + k, cx(k), BASE - SC * (y0 + v), '', { w: CW, h: SC * v, cls: 'tsportsbusi-col ' + cls }); };
    var lab = function (p, k, v) { return I(p + k, cx(k) - 16, BASE - SC * v - 19, String(v), { w: CW + 32, cls: 'tsportsbusi-val' }); };
    var M = range(7);
    var C = keys('c', 7), V = keys('v', 7), CA = keys('a', 7), CB = keys('b', 7), CA2 = keys('e', 7), CB2 = keys('g', 7), V2 = keys('u', 7), X = keys('x', 7);
    var tilePos = [[24, 64], [212, 64], [400, 64], [24, 176], [212, 176], [400, 176], [212, 288]];
    var tileTone = ['gray', 'red', 'amber', 'blue', 'green', 'purple', 'green'];
    var setTiles = function (a, two) {
      st.text(a, 't0', K.tile('Members', K.n(MEMBERS)));
      st.text(a, 't1', K.tile('Monthly churn', pct(CHURN), K.f('{0} left this month', LEFT)));
      st.text(a, 't2', K.tile('Joins needed', K.n(LEFT), K.f('just to stay at {0}', K.n(MEMBERS))));
      st.text(a, 't3', K.tile('Average lifetime', K.f('{0} months', two ? LIFE2.toFixed(1) : String(LIFE)), '1 ÷ ' + pct(two ? CHURN2 : CHURN, 1)));
      st.text(a, 't4', K.tile('Lifetime value', yen(two ? LTV2 : LTV), K.f('{0} × lifetime', yen(CONTRIB))));
      st.text(a, 't5', K.tile('Cost to win (CAC)', yen(CAC), 'ads, trial, joining offer'));
      st.text(a, 't6', K.tile('LTV ÷ CAC', (two ? LTV2 / CAC : RATIO).toFixed(1) + '×', two ? 'was ' + RATIO.toFixed(1) + '×' : 'above 3× is healthy'));
    };
    S.push({
      level: 'mid', id: 'member-churn', title: 'Churn and Member Lifetime Value', pillar: 'Fitness KPIs', file: 'member-churn.md',
      tag: 'Every month some members leave. <b>Churn</b> sets how long a member stays, and so how much each member is worth.',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kumo Fit · members and churn (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        tilePos.map(function (p, k) { return I('t' + k, p[0], p[1], '', { w: 176, cls: 'tsportsbusi-tile ' + tileTone[k] }); }).join('') +
        M.map(function (k) {
          return bar('c', k, 0, T[k], 'blue') + lab('v', k, T[k]) +
            bar('a', k, 0, A[k], 'green') + bar('b', k, A[k], B[k], 'amber') +
            bar('e', k, 0, A2[k], 'green') + bar('g', k, A2[k], B2[k], 'amber') + lab('u', k, T2[k]) +
            I('x' + k, cx(k) - 10, BASE + 5, 'M' + k, { w: CW + 20, cls: 'tsportsbusi-xl' });
        }).join('') +
        I('lg0', 50, 350, '<i class="green"></i>4+ visits in month 1', { w: 250, cls: 'tsportsbusi-lg' }) +
        I('lg1', 310, 350, '<i class="amber"></i>fewer visits', { w: 250, cls: 'tsportsbusi-lg' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Keeping a member is cheaper than finding a new one</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'gym', 'h2', 'churn'), say: K.f('Kumo Fit has {0} members. This month <b>{1} left</b>: monthly churn is {2} ÷ {3} = {4}.', K.n(MEMBERS), LEFT, LEFT, K.n(MEMBERS), pct(CHURN)), run: function (a) {
          setTiles(a, false);
          st.side(a, 'Churn', ['Members who left ÷ members at the start of the month.', 'Also called the leave rate.']);
          st.paint(a, 'cap side t0 t1');
        }, wait: 3800 },
        { line: at('ch2'), say: K.f('So the gym must win <b>{0} new members every month</b> only to stay the same size: a treadmill.', LEFT), run: function (a) {
          setTiles(a, false);
          st.side(a, 'The treadmill', ['Joins − leavers = growth.', 'High churn eats the marketing budget.']);
          st.paint(a, 'cap side t0 t1 t2');
          a.flash(st.id('t2'));
        }, wait: 3800 },
        { line: at('h3', 'life', 'ltv'), say: K.f('At {0} a month a member stays about <b>{1} months</b>, so a member is worth {2} × {3} = <b>{4}</b>.', pct(CHURN), LIFE, yen(CONTRIB), LIFE, yen(LTV)), run: function (a) {
          setTiles(a, false);
          st.side(a, 'Lifetime value', ['Average lifetime = 1 ÷ churn.', 'LTV = contribution per month × lifetime.']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4');
        }, wait: 4200 },
        { line: at('cac'), say: K.f('Winning a member costs about {0} (<b>CAC</b>). LTV ÷ CAC is {1}×: each new member pays back well.', yen(CAC), RATIO.toFixed(1)), run: function (a) {
          setTiles(a, false);
          st.side(a, 'LTV ÷ CAC', ['Below 1×: each new member loses money.', 'Above about 3×: room to invest in growth.']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4 t5 t6');
          a.flash(st.id('t6'));
        }, wait: 4000 },
        { line: at('h4', 'coh'), say: K.f('A <b>cohort</b> view follows the 100 people who joined in April. By month 6 only <b>{0}</b> are left, and most leave early.', T[6]), run: function (a) {
          st.side(a, 'Cohorts', ['Group members by join month.', 'Month 1 to 3 is where most leave.']);
          st.paint(a, 'cap side ' + C + ' ' + V + ' ' + X);
        }, wait: 4000 },
        { line: at('habit'), say: K.f('Split by visits in the first month: <b>4+ visits</b> keeps {0} of members to month 6; fewer visits keeps only {1}.', pct(A[6] / A[0]), pct(B[6] / B[0])), run: function (a) {
          st.side(a, 'Early warning', ['First-month visits predict who stays.', 'The entry gate data shows it every day.']);
          st.paint(a, 'cap side ' + CA + ' ' + CB + ' ' + V + ' ' + X + ' lg0 lg1');
        }, wait: 4200 },
        { line: at('onb'), say: K.f('<b>Onboarding</b> (two free coaching sessions and a call in week 2) builds the habit for 10 more people: <b>{0}</b> stay instead of {1}.', T2[6], T[6]), run: function (a) {
          st.side(a, 'Onboarding', ['Help new members build a routine.', 'Call members who stop coming in week 2.']);
          st.paint(a, 'cap side ' + CA2 + ' ' + CB2 + ' ' + V2 + ' ' + X + ' lg0 lg1');
          a.flash(st.id('u6'));
        }, wait: 4200 },
        { line: at('h5', 'ltv2'), say: K.f('If monthly churn falls from {0} to {1}, lifetime grows to {2} months and LTV to <b>{3}</b>: +{4}%.', pct(CHURN), pct(CHURN2, 1), LIFE2.toFixed(1), yen(LTV2), Math.round((LTV2 / LTV - 1) * 100)), run: function (a) {
          setTiles(a, true);
          st.side(a, 'Small churn, big value', ['A 0.8-point drop in churn.', 'Each member is worth 25% more.']);
          st.paint(a, 'cap side t3 t4 t5 t6');
          a.flash(st.ids('t4 t6'));
        }, wait: 4400 },
        { line: at('take'), say: 'In a membership business, <b>retention</b> drives value: measure churn by cohort and act in the first weeks.', run: function (a) {
          setTiles(a, true);
          st.side(a, 'Takeaway', ['Track churn monthly, by cohort.', 'Act early: the first month decides.']);
          st.paint(a, 'cap side t3 t4 t5 t6 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'member-churn': {
        facts: [['Churn rate (退会率)', 'Members who left in a period ÷ members at its start.'],
          ['Lifetime value (LTV)', 'What a member brings over the whole membership: monthly contribution × average lifetime.'],
          ['CAC', 'Customer acquisition cost: marketing and joining offers ÷ new members won.'],
          ['Cohort', 'A group of members who joined in the same month, followed over time.']],
        pitfalls: ['Reporting only total members: growth can hide high churn when many people join.',
          'Using 1 ÷ churn when churn changes a lot by month; cohorts give the real picture.',
          'Spending on new-member ads while existing members quietly stop coming.'],
        uses: ['Monthly gym KPI reviews: joins, leavers, churn, net growth.', 'Deciding how much to spend on a joining campaign.',
          'Triggering a staff call when a new member stops visiting.'],
        interview: [{ q: 'Monthly churn is 4% and each member brings ¥8,500 a month. What is a member worth?',
          a: 'Average lifetime is 1 ÷ 0.04 = 25 months, so LTV is about ¥212,500. With a ¥30,000 acquisition cost that is about 7×, healthy. The best lever is usually churn in the first three months.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
