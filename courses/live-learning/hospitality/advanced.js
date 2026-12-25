/* Hospitality & Hotels track: Advanced lessons (level 'adv'): overbooking as a data-driven risk, the rules a
 * hotel follows in Japan, and digital / AI use cases with a pilot and guardrails.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so translations
 * never break the lookup. Every step paints its full end state; every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with thospitalit-
 * (CSS: advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Overbooking ======================= */
  (function () {
    var st = K.stage('thospitalit-a1-');
    var I = st.I;
    var nt = K.notes('overbooking', [
      ['h1', '# Overbooking: Selling More Rooms Than You Have'],
      ['full', 'Friday at Hotel Sora Kanda: 120 of 120 rooms sold'],
      ['ns', 'Yet about 8 guests a night never arrive (no-shows, late cancels)'],
      ['', ''],
      ['h2', '# Read the history'],
      ['hist', 'No-shows on the last 10 Fridays: 5 to 11, average 8'],
      ['sim', 'Overbook by N: extra rooms filled against guests walked'],
      ['money', 'Each filled room +¥12,000 · each walked guest −¥30,000'],
      ['best', 'Best on this history: overbook by 7'],
      ['', ''],
      ['h3', '# Walking a guest'],
      ['walk', 'Book a similar hotel nearby, pay the room and taxi, apologise'],
      ['who', 'Protect loyal members and long stays; contact walked guests early'],
      ['', ''],
      ['h4', '# Controls'],
      ['ctl', 'Deposits and cancellation fees cut no-shows; big event nights: no overbooking'],
      ['', ''],
      ['take', '→ Overbook from data, cap the risk, and plan the walk before it happens']
    ]);
    var at = nt.at;
    /* no-shows + late cancellations on the last 10 Fridays (fictional) */
    var NS = [7, 9, 5, 8, 11, 6, 8, 10, 7, 9];
    var ROOMS = 120, ADR = 15000, VAR_COST = 3000, MARGIN = ADR - VAR_COST, WALK = 30000;
    var AVG = sum(NS) / NS.length;
    var res = function (ob) {
      var fill = sum(NS.map(function (n) { return Math.min(ob, n); }));
      var walk = ob * NS.length - fill;
      return { fill: fill, walk: walk, net: fill * MARGIN - walk * WALK };
    };
    var R = range(13).map(res);
    var BEST = 0;
    R.forEach(function (r, k) { if (r.net > R[BEST].net) BEST = k; });
    if (AVG !== 8 || Math.min.apply(null, NS) !== 5 || Math.max.apply(null, NS) !== 11 || MARGIN !== 12000 || BEST !== 7 ||
      R[4].net !== 480000 || R[4].walk !== 0 || R[7].fill !== 67 || R[7].walk !== 3 || R[7].net !== 714000 ||
      R[12].walk !== 40 || R[12].net !== -240000 || R[5].net !== 600000) throw new Error('overbooking: data');
    var BASE_H = 262, HS = 11, AX = 236, SC = 70 / 714000;
    var hist = range(10).map(function (k) { return 'c' + k + ' v' + k; }).join(' ') + ' avg hcap';
    var bars = range(13).map(function (k) { return 'b' + k + ' l' + k; }).join(' ') + ' axis bcap';
    var barKeys = range(13).map(function (k) { return 'b' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var sim = function (a, ob) {
      var r = R[ob];
      st.text(a, 'sim', hd('Overbook by ' + ob + ' rooms') +
        row('Accept up to', (ROOMS + ob) + ' bookings') +
        row('Extra rooms filled (10 Fridays)', K.n(r.fill)) +
        row('Guests walked (10 Fridays)', K.n(r.walk)) +
        row('Net gain (10 Fridays)', yen(r.net), 'thospitalit-sum'));
      st.tone(a, 'sim', r.net < 0 ? 'red' : (ob === BEST ? 'green' : 'blue'));
    };
    var plan = function (a, ctl) {
      st.text(a, 'plan', ctl
        ? hd('Controls that cut the risk') + li('Deposit or card guarantee on non-refundable rates') + li('Cancellation fee from the day before arrival') +
          li('No overbooking on nights with a big event or a large group') + li('The RMS recalculates the limit every day')
        : hd('Walk plan, ready before 18:00') + li('Two partner hotels nearby, rates agreed in advance') + li('Hotel pays the first night and the taxi') +
          li('Call the guest before arrival, with an apology and a credit') + li('Protect loyal members and long stays'));
    };
    S.push({
      level: 'adv', id: 'overbooking', title: 'Overbooking: Selling More Rooms Than You Have', pillar: 'Revenue', file: 'overbooking.md',
      tag: 'Some guests never arrive. <b>Overbooking</b> from data fills those rooms, as long as the cost of walking a guest is counted.',
      code: nt.code,
      html:
        I('t0', 24, 36, K.tile('Friday: rooms sold', ROOMS + ' / ' + ROOMS, 'Sold out on paper'), { w: 170, cls: 'thospitalit-tile blue' }) +
        I('t1', 204, 36, K.tile('Guests who arrive', String(ROOMS - AVG), AVG + ' rooms stay empty'), { w: 170, cls: 'thospitalit-tile red' }) +
        I('plan', 24, 36, '', { w: 350, cls: 'card purple thospitalit-card' }) +
        NS.map(function (n, k) {
          var h = n * HS, x = 34 + k * 33;
          return I('c' + k, x, BASE_H - h, '', { w: 22, h: h, cls: 'thospitalit-col amber' }) +
            I('v' + k, x - 9, BASE_H - h - 17, String(n), { w: 40, cls: 'thospitalit-val' });
        }).join('') +
        I('avg', 24, BASE_H - AVG * HS, '', { w: 340, h: 0, cls: 'thospitalit-cap-line' }) +
        I('hcap', 24, 270, 'No-shows on the last 10 Fridays · dashed line: average ' + AVG, { w: 350, cls: 'thospitalit-xl' }) +
        I('sim', 400, 36, '', { w: 384, cls: 'card blue thospitalit-card' }) +
        I('axis', 400, AX, '', { w: 384, h: 2, cls: 'thospitalit-axis' }) +
        R.map(function (r, k) {
          var h = Math.max(2, Math.round(Math.abs(r.net) * SC)), x = 404 + k * 29;
          return I('b' + k, x, r.net >= 0 ? AX - h : AX + 2, '', { w: 22, h: h, cls: 'thospitalit-col ' + (r.net >= 0 ? 'green' : 'red') }) +
            I('l' + k, x - 4, 266, String(k), { w: 30, cls: 'thospitalit-val' });
        }).join('') +
        I('bcap', 400, 286, 'Net gain by rooms overbooked (10 Fridays)', { w: 384, cls: 'thospitalit-xl' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Overbook from data, cap the risk, and plan the walk before it happens</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'full'), say: 'Friday at Hotel Sora Kanda is <b>sold out</b>: all ' + ROOMS + ' rooms are booked, and the hotel turns new guests away.', run: function (a) {
          note(a, 'Sold out on paper does not mean full in the building.');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 note');
        }, wait: 3400 },
        { line: at('ns'), say: 'But on a typical Friday about <b>' + AVG + ' guests never arrive</b>. Those rooms stay empty: ' + yen(AVG * MARGIN) + ' of margin lost each Friday.', run: function (a) {
          note(a, 'No-shows plus late cancellations. Each empty room could have earned ' + yen(MARGIN) + ' (' + yen(ADR) + ' rate − ' + yen(VAR_COST) + ' cost).', 'thospitalit-bad');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 note');
        }, wait: 3800 },
        { line: at('h2', 'hist'), say: 'Start from <b>history</b>: no-shows on the last 10 Fridays ran from ' + Math.min.apply(null, NS) + ' to ' + Math.max.apply(null, NS) + ', average ' + AVG + '.', run: function (a) {
          note(a, 'An RMS uses the same idea with more data: day of week, season, channel, rate type and lead time.');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' note');
        }, wait: 3800 },
        { line: at('sim'), say: 'Overbook by <b>4</b>: every Friday had at least ' + Math.min.apply(null, NS) + ' no-shows, so all 4 extra guests always found a room. No one is walked.', run: function (a) {
          note(a, '“Walked” = a guest with a booking who arrives to a full hotel and is sent to another one.');
          sim(a, 4); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim note');
        }, wait: 3800 },
        { line: at('money'), say: 'Overbook by <b>12</b>: every room fills, but ' + R[12].walk + ' guests are walked at ' + yen(WALK) + ' each. The result turns negative: ' + yen(R[12].net) + '.', run: function (a) {
          note(a, 'A walk costs the other hotel’s room, a taxi and goodwill, and some guests never come back.', 'thospitalit-bad');
          sim(a, 12); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim note');
        }, wait: 4000 },
        { line: at('sim', 'money'), say: 'Try every level from 0 to 12 on the same history: the gain <b>rises, peaks, then falls fast</b> as walks pile up.', run: function (a) {
          note(a, 'Up to ' + Math.min.apply(null, NS) + ' rooms the extra guests always fit, so each step adds ' + yen(NS.length * MARGIN) + ' over 10 Fridays.');
          sim(a, 5); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('best'), say: 'The best level here is <b>' + BEST + '</b>: ' + R[BEST].walk + ' walks in 10 Fridays, but ' + yen(R[BEST].net) + ' gained. One guest more and the gain starts to fall.', run: function (a) {
          note(a, 'A few walks are the price of the extra profit. The limit is a business choice: some hotels accept fewer walks for a little less money.');
          sim(a, BEST); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim ' + bars + ' note');
          a.flash(st.id('b' + BEST));
        }, wait: 4200 },
        { line: at('h3', 'walk', 'who'), say: 'If a guest must be walked, the plan is ready <b>before</b> the evening: partner hotels, who pays, and who gets a call first.', run: function (a) {
          note(a, 'Walking a guest well can keep their trust; walking them badly costs far more than one night.');
          sim(a, BEST); plan(a, false); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('h4', 'ctl'), say: '<b>Controls</b> make the risk smaller: deposits and cancellation fees cut no-shows, and on big event nights the hotel does not overbook at all.', run: function (a) {
          note(a, 'Every booking policy must be shown clearly when the guest books.');
          sim(a, BEST); plan(a, true); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('take'), say: 'Overbooking is a <b>risk decision</b>: use data to set the limit, count the cost of each walk, and prepare the walk plan.', run: function (a) {
          sim(a, BEST); plan(a, true); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'overbooking': {
        facts: [['No-show', 'A guest with a booking who neither arrives nor cancels.'],
          ['Walk', 'Moving a guest with a confirmed booking to another hotel because no room is left; the first hotel pays.'],
          ['Overbooking limit', 'How many bookings above physical rooms the hotel accepts for one night, often set per room type.'],
          ['Wash / cancellation rate', 'The share of bookings that cancel or do not arrive; the input for the limit.']],
        pitfalls: ['Using one average for every night: Fridays, holidays and event nights behave differently.',
          'Forgetting the long-term cost of a walk: a loyal guest who leaves for good is worth much more than one night.',
          'Overbooking room types that have no upgrade path, such as the only suite or accessible rooms.'],
        uses: ['Daily inventory controls in the RMS.', 'Group and event nights, where no-show rates are very different.',
          'Front office procedures for walking a guest.'],
        interview: [{ q: 'Why not always overbook by the average number of no-shows?',
          a: 'Because no-shows vary. On nights with fewer no-shows than the average you walk guests, and each walk costs much more than the margin of one room. The best limit comes from the spread of the data and the cost ratio, not from the average alone.' }]
      }
    });
  })();

  /* ======================= 2. Rules a hotel follows in Japan ======================= */
  (function () {
    var st = K.stage('thospitalit-a2-');
    var I = st.I;
    var nt = K.notes('hotel-rules', [
      ['h1', '# Rules a Hotel Follows in Japan'],
      ['lic', 'Open: licence under the Hotel Business Act (旅館業法) from the local public health centre'],
      ['minpaku', 'Homes rented to travellers: Private Lodging Business Act (民泊), max 180 nights a year'],
      ['book', 'Book: show prices with tax included; state how personal data is used (APPI)'],
      ['reg', 'Check-in: guest register (宿泊者名簿): name, address, contact'],
      ['pass', 'Foreign visitors with no address in Japan: nationality, passport number, passport copy'],
      ['stay', 'Stay: fire safety (alarms, exits, drills) and food hygiene (HACCP)'],
      ['refuse', 'Since 2023: a hotel may refuse guests who keep making unreasonable demands of staff'],
      ['pay', 'Check-out: card data under PCI DSS; accommodation tax in some cities'],
      ['', ''],
      ['h2', '# Internal audit at Hotel Minato Bay'],
      ['gap', '412 of 420 guest records complete · card numbers kept on paper'],
      ['fix', 'Fix: passport scan at check-in, payment links instead of paper'],
      ['', ''],
      ['take', '→ Build the rules into the check-in flow, not into a binder']
    ]);
    var at = nt.at;
    /* guest journey: [key, title, sub, tone] */
    var J = [['j0', 'Open', 'licence', 'purple'], ['j1', 'Book', 'price · data', 'blue'], ['j2', 'Check-in', 'register', 'green'],
      ['j3', 'Stay', 'safety', 'amber'], ['j4', 'Check-out', 'pay · tax', 'red']];
    /* rule card per stage: [heading, lines] */
    var RULE = [
      ['Licence', ['Hotel Business Act licence before the first guest', 'Private homes: register, max 180 nights a year']],
      ['Fair booking', ['Prices shown with tax included', 'Clear cancellation policy', 'Purpose of use for personal data']],
      ['Guest register', ['Name, address, contact', 'Foreign visitors: nationality and passport number', 'Copy of the passport']],
      ['Safety', ['Fire alarms, exits, drills', 'Food hygiene (HACCP)', 'May refuse unreasonable demands']],
      ['Payment', ['Card data: PCI DSS', 'Never store the card security code', 'Accommodation tax in some cities']]];
    var JX = function (k) { return 16 + k * 156; };
    /* audit of a fictional hotel: one month */
    var GUESTS = 420, MISSING = 8;
    var COMPLETE = GUESTS - MISSING;
    /* audit items: [text, pass] */
    var AUD = [['Licence and fire safety certificate on file', true], ['Guest register complete', false], ['Prices on website include tax', true],
      ['Privacy notice on booking page', true], ['Card data handled without storing numbers', false], ['Evacuation drill this year', true]];
    var FAILS = AUD.filter(function (x) { return !x[1]; }).length;
    if (COMPLETE !== 412 || pct(COMPLETE / GUESTS, 1) !== '98.1%' || FAILS !== 2 || AUD.length !== 6 || J.length !== RULE.length) throw new Error('hotel-rules: data');
    var nodes = J.map(function (j) { return j[0]; });
    var rules = range(5).map(function (k) { return 'r' + k; });
    var upto = function (n) { return nodes.join(' ') + ' ' + rules.slice(0, n).join(' ') + ' line'; };
    var audit = function (a, fixed) {
      st.text(a, 'aud', hd('Hotel Minato Bay · internal audit') + AUD.map(function (x, k) {
        var ok = x[1] || fixed;
        var val = x[1] ? '✓ Pass' : (fixed ? '✓ Fixed' : '✗ Gap');
        var extra = k === 1 && !fixed ? ' (' + COMPLETE + ' / ' + GUESTS + ' · ' + pct(COMPLETE / GUESTS, 1) + ')' : '';
        return row(x[0] + extra, val, ok ? 'thospitalit-pass' : 'thospitalit-fail');
      }).join(''));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var on = function (a, k) { st.mark(a, nodes, k == null ? '' : 'j' + k, 'thospitalit-on'); };
    S.push({
      level: 'adv', id: 'hotel-rules', title: 'Rules a Hotel Follows in Japan', pillar: 'Regulation', file: 'hotel-rules.md',
      tag: 'From licence to check-out, each step of the guest journey has <b>rules</b>; good hotels build them into the process.',
      code: nt.code,
      html:
        I('line', 16, 63, '', { w: 768, h: 2, cls: 'thospitalit-axis' }) +
        J.map(function (j, k) { return I(j[0], JX(k), 38, K.node(j[1], j[2]), { w: 140, h: 52, cls: 'thospitalit-node ' + j[3] }); }).join('') +
        RULE.map(function (r, k) {
          return I('r' + k, JX(k), 104, hd(r[0]) + r[1].map(function (t) { return '<small>' + t + '</small>'; }).join(''), { w: 140, h: 196, cls: 'card ' + J[k][3] + ' thospitalit-mcard thospitalit-rule' });
        }).join('') +
        I('aud', 16, 104, '', { w: 768, cls: 'card gray thospitalit-card thospitalit-audit' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Build the rules into the check-in flow, not into a binder</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1'), say: 'Follow one guest journey: <b>open</b>, book, check in, stay, check out. Each step brings its own rules.', run: function (a) {
          note(a, 'This is an overview for project work, not legal advice: always check the current rules with the local authority.');
          on(a, null); st.paint(a, upto(0) + ' note');
        }, wait: 3600 },
        { line: at('lic', 'minpaku'), say: 'Before the first guest, a hotel needs a <b>licence</b> under the Hotel Business Act. Private homes rented to travellers follow a separate law, with a cap of 180 nights a year.', run: function (a) {
          note(a, 'The licence comes from the prefecture or city, through the local public health centre (保健所).');
          on(a, 0); st.paint(a, upto(1) + ' note');
        }, wait: 4200 },
        { line: at('book'), say: 'When guests <b>book</b>: prices must be shown with consumption tax included, the cancellation policy must be clear, and the privacy notice says how data is used.', run: function (a) {
          note(a, 'Japan’s personal data law (APPI, 個人情報保護法) asks for a stated purpose of use and safe handling.');
          on(a, 1); st.paint(a, upto(2) + ' note');
        }, wait: 4200 },
        { line: at('reg', 'pass'), say: 'At <b>check-in</b> the hotel keeps a guest register. For foreign visitors with no address in Japan it also records nationality and passport number and keeps a <b>passport copy</b>.', run: function (a) {
          note(a, 'Residents of Japan, Japanese or not, give their address like any other guest.');
          on(a, 2); st.paint(a, upto(3) + ' note');
        }, wait: 4400 },
        { line: at('stay', 'refuse'), say: 'During the <b>stay</b>: fire safety and food hygiene rules apply. A 2023 change to the Hotel Business Act lets hotels refuse guests who keep making unreasonable demands of staff.', run: function (a) {
          note(a, 'The same change does not allow refusing guests for reasons such as nationality: refusal must have a lawful reason.');
          on(a, 3); st.paint(a, upto(4) + ' note');
        }, wait: 4400 },
        { line: at('pay'), say: 'At <b>check-out</b>: card data follows the PCI DSS standard, and in some cities the hotel also collects an <b>accommodation tax</b> per guest per night.', run: function (a) {
          note(a, 'Rates and thresholds of accommodation tax differ by city and change over time: read the city’s current rule.');
          on(a, 4); st.paint(a, upto(5) + ' note');
        }, wait: 4200 },
        { line: at('h2', 'gap'), say: 'An internal audit at the fictional <b>Hotel Minato Bay</b> finds ' + FAILS + ' gaps: ' + MISSING + ' foreign guests without a passport copy, and card numbers written on paper.', run: function (a) {
          note(a, 'Both gaps come from the process: a busy desk skips the copy, and phone bookings were taken on paper.', 'thospitalit-bad');
          on(a, null); audit(a, false); st.paint(a, nodes.join(' ') + ' line aud note');
        }, wait: 4400 },
        { line: at('fix'), say: 'The fix is in the <b>process</b>: the check-in tablet scans the passport before a key is made, and phone guests pay through a secure link, so no card number is written down.', run: function (a) {
          note(a, 'The PMS blocks check-in until the register is complete. Staff never see the full card number.', 'thospitalit-good');
          on(a, 2); audit(a, true); st.paint(a, nodes.join(' ') + ' line aud note');
        }, wait: 4400 },
        { line: at('take'), say: 'Rules work when they are <b>built into the flow</b>: the system asks for what the law needs at the moment the guest is there.', run: function (a) {
          on(a, null); audit(a, true); st.paint(a, nodes.join(' ') + ' line aud moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-rules': {
        facts: [['旅館業法 (Hotel Business Act)', 'The main law for paid lodging as a business: licences, hygiene, the guest register.'],
          ['住宅宿泊事業法', 'The Private Lodging Business Act (2018) for homes rented to travellers, with a cap of 180 nights a year.'],
          ['宿泊者名簿', 'The guest register the hotel must keep; for foreign visitors without an address in Japan it includes passport details.'],
          ['APPI (個人情報保護法)', 'Japan’s personal data law: purpose of use, safe handling, rules for sharing with third parties.'],
          ['PCI DSS', 'The card industry’s security standard for anyone who stores, processes or sends card data.']],
        pitfalls: ['Treating compliance as a binder on a shelf instead of steps in the PMS and check-in flow.',
          'Keeping passport copies or card numbers in shared folders or email.',
          'Assuming one city’s accommodation tax rule applies everywhere.'],
        uses: ['Designing a self check-in kiosk or tablet flow.', 'Choosing a payment provider that gives tokens instead of card numbers.',
          'Preparing for an inspection by the public health centre or fire department.'],
        interview: [{ q: 'You are designing self check-in for a Japanese hotel. Which rules shape the flow?',
          a: 'The guest register under the Hotel Business Act (name, address, contact; for foreign visitors without an address in Japan, nationality, passport number and a passport copy), the personal data law for storing those records safely, card security (tokens, no stored security code) and any local accommodation tax at payment.' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('thospitalit-a3-');
    var I = st.I;
    var nt = K.notes('hotel-ai', [
      ['h1', '# Digital and AI Use Cases in a Hotel'],
      ['pain', 'Start from problems: few staff, repeat questions, prices set by hand'],
      ['map', 'Place each idea by value and by effort and risk'],
      ['quick', 'Quick wins: guest messaging assistant, review analysis'],
      ['', ''],
      ['h2', '# Pilot: messaging assistant'],
      ['vol', '3,000 guest messages a month; the assistant answers 45%'],
      ['save', '1,350 answers × 4 minutes = 90 staff hours a month'],
      ['qa', 'Check 200 answers by hand: 6 wrong (3%) → fix the knowledge base'],
      ['hand', 'Hand over to a person: complaints, allergies, refunds, anything unclear'],
      ['', ''],
      ['h3', '# Bigger bets'],
      ['rms', 'Demand forecast and pricing: the system suggests, the revenue manager decides'],
      ['face', 'Face recognition check-in: high privacy risk, optional only, with consent'],
      ['', ''],
      ['take', '→ Pick use cases by value and risk; pilot, measure, keep people in the loop']
    ]);
    var at = nt.at;
    /* use cases: [key, label, x, y (on stage), tone] — placed by value (up) and effort/risk (right) */
    var UC = [['u0', 'Messaging assistant', 44, 66, 'green'], ['u1', 'Review analysis', 44, 120, 'green'],
      ['u2', 'Demand forecast & pricing', 228, 72, 'blue'], ['u3', 'Energy saving by room status', 228, 126, 'blue'],
      ['u4', 'Housekeeping schedule', 44, 206, 'gray'], ['u5', 'Face recognition check-in', 228, 216, 'red']];
    var MSG = 3000, SHARE = 0.45, MIN = 4, SAMPLE = 200, WRONG = 6;
    var ANS = Math.round(MSG * SHARE), HOURS = ANS * MIN / 60;
    if (ANS !== 1350 || HOURS !== 90 || pct(WRONG / SAMPLE) !== '3%' || UC.length !== 6) throw new Error('hotel-ai: data');
    var ucs = UC.map(function (u) { return u[0]; });
    var grid = 'box qx qy q0 q1 q2 q3';
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var pilot = function (a, n) {
      var rows = [row('Guest messages a month', K.n(MSG)), row('Answered by the assistant', K.n(ANS) + ' (' + pct(SHARE) + ')'),
        row('Staff time saved', HOURS + ' hours a month', 'thospitalit-sum'), row('Wrong in a hand check', WRONG + ' of ' + SAMPLE + ' (' + pct(WRONG / SAMPLE) + ')')];
      st.text(a, 'pilot', hd('Pilot · Hotel Sora Kanda · 3 months') + rows.slice(0, n).join(''));
    };
    var side = function (a, which) {
      var T = {
        pain: ['Problems first', ['Front desk short of 2 people on most shifts', 'The same 20 questions every day: Wi-Fi, parking, luggage', 'Rates changed by hand twice a day']],
        hand: ['Always a person', ['Complaints and upset guests', 'Allergies and health', 'Refunds, prices outside the policy', 'Anything the assistant is unsure about']],
        rms: ['Forecast and pricing', ['Data: booking pace, history, local events', 'The system suggests a rate', 'The revenue manager approves or changes it', 'Compare forecast with what really happened']],
        face: ['High risk: handle with care', ['Face data is sensitive personal data', 'Clear purpose and the guest’s consent', 'Always offer a normal check-in', 'Delete data when it is no longer needed']]
      }[which];
      st.text(a, 'side', hd(T[0]) + T[1].map(function (t) { return li(t); }).join(''));
    };
    S.push({
      level: 'adv', id: 'hotel-ai', title: 'Digital and AI Use Cases', pillar: 'AI', file: 'hotel-ai.md',
      tag: 'Start from the hotel’s problems, place each idea by <b>value and risk</b>, then pilot it with numbers and guardrails.',
      code: nt.code,
      html:
        I('box', 24, 36, '', { w: 384, h: 264, cls: 'thospitalit-matrix' }) +
        I('q0', 30, 40, 'Quick wins', { w: 180, cls: 'thospitalit-ql green' }) +
        I('q1', 222, 40, 'Big bets', { w: 180, cls: 'thospitalit-ql blue' }) +
        I('q2', 30, 180, 'Nice to have', { w: 180, cls: 'thospitalit-ql gray' }) +
        I('q3', 222, 180, 'Think twice', { w: 180, cls: 'thospitalit-ql red' }) +
        I('qx', 24, 302, 'Effort and risk →', { w: 384, cls: 'thospitalit-xl' }) +
        I('qy', -96, 160, 'Value →', { w: 220, cls: 'thospitalit-xl thospitalit-vert' }) +
        UC.map(function (u) { return I(u[0], u[2], u[3], u[1], { w: 168, cls: 'thospitalit-chip ' + u[4] }); }).join('') +
        I('pilot', 428, 36, '', { w: 356, cls: 'card green thospitalit-card' }) +
        I('side', 428, 36, '', { w: 356, cls: 'card purple thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card thospitalit-low' }) +
        I('moral', 0, 392, '<span>Pick use cases by value and risk; pilot, measure, keep people in the loop</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'pain'), say: 'Start from the hotel’s <b>problems</b>, not from a tool: too few staff, the same questions every day, and prices set by hand.', run: function (a) {
          note(a, 'A use case is worth trying when it solves a problem someone feels every day.');
          side(a, 'pain'); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, 'side note');
        }, wait: 3800 },
        { line: at('map'), say: 'Place each idea on a map: <b>value</b> going up, <b>effort and risk</b> going right.', run: function (a) {
          note(a, 'Effort includes data work and training; risk includes privacy, wrong answers and guest trust.');
          side(a, 'pain'); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 3800 },
        { line: at('quick'), say: 'Top left are the <b>quick wins</b>: a guest messaging assistant and review analysis. High value, low effort, low risk.', run: function (a) {
          note(a, 'Review analysis groups thousands of reviews by topic (breakfast, noise, cleanliness) and shows what changed this month.');
          side(a, 'pain'); st.mark(a, ucs, 'u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 3800 },
        { line: at('h2', 'vol'), say: 'Pilot the assistant for 3 months. Of ' + K.n(MSG) + ' guest messages a month, it answers <b>' + pct(SHARE) + '</b>: ' + K.n(ANS) + ' messages.', run: function (a) {
          note(a, 'It answers from the hotel’s own facts: check-in times, Wi-Fi, parking, breakfast, nearby stations.');
          pilot(a, 2); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 3800 },
        { line: at('save'), say: 'At about ' + MIN + ' minutes per answer, that is <b>' + HOURS + ' staff hours a month</b> back for guests at the desk.', run: function (a) {
          note(a, 'Measure against a baseline: messages, answer time and guest ratings before the pilot.', 'thospitalit-good');
          pilot(a, 3); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 3800 },
        { line: at('qa'), say: 'Check quality by hand: ' + WRONG + ' of ' + SAMPLE + ' sampled answers were <b>wrong</b> (' + pct(WRONG / SAMPLE) + '). One promised a free late check-out the hotel does not offer.', run: function (a) {
          note(a, 'Fix the source, not just the answer: add the late check-out policy to the knowledge base, then test again.', 'thospitalit-bad');
          pilot(a, 4); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 4200 },
        { line: at('hand'), say: 'Some messages always go to a <b>person</b>: complaints, allergies, refunds, and anything the assistant is not sure about.', run: function (a) {
          note(a, 'The guest is told when they are talking to an assistant, and can ask for a person at any time.');
          side(a, 'hand'); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4000 },
        { line: at('h3', 'rms'), say: '<b>Demand forecasting and pricing</b> is a big bet: high value, but it needs clean data, and the revenue manager keeps the final say.', run: function (a) {
          note(a, 'Energy saving is another one: the PMS knows which rooms are empty, so air conditioning can be turned down there.');
          side(a, 'rms'); st.mark(a, ucs, 'u0 u1 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4000 },
        { line: at('face'), say: '<b>Face recognition check-in</b> sits in “think twice”: face data is sensitive, so it needs a clear purpose, consent and a normal check-in for anyone who says no.', run: function (a) {
          note(a, 'Ask early: what data, why, for how long, and who can see it?', 'thospitalit-bad');
          side(a, 'face'); st.mark(a, ucs, 'u0 u1 u2 u3 u4', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4200 },
        { line: at('take'), say: 'Choose by <b>value and risk</b>, pilot with a baseline, check quality by hand, and keep people in charge of what matters to guests.', run: function (a) {
          pilot(a, 4); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-ai': {
        facts: [['Knowledge base', 'The hotel’s own approved facts that an assistant answers from; keeping it current matters more than the model.'],
          ['Human handover', 'A rule that sends a conversation to staff, by topic (complaints, allergies) or when the assistant is unsure.'],
          ['Baseline', 'The numbers before the pilot (volume, answer time, ratings), so the result can be measured.'],
          ['Sentiment by topic', 'Review analysis that scores what guests say about each topic, such as breakfast or noise.']],
        pitfalls: ['Starting with a tool and looking for a problem afterwards.',
          'Letting an assistant promise prices, refunds or services that are not in the policy.',
          'Collecting face or health data without a clear purpose, consent and a deletion rule.'],
        uses: ['Multilingual guest messaging before and during the stay.', 'Monthly review reports for the general manager.',
          'Rate suggestions in the RMS, approved by the revenue manager.'],
        interview: [{ q: 'A hotel wants an AI chatbot. How would you run the first project?',
          a: 'Start with the problem and a baseline (message volume, answer time). Pilot on a narrow scope with the hotel’s own facts, define handover rules (complaints, allergies, refunds), check a sample of answers by hand, fix the knowledge base, and decide to scale only on measured results.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
