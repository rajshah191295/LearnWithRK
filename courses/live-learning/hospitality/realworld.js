/* Hospitality & Hotels track: Real world lessons (level 'pro'): a client project moving a ryokan group to a
 * cloud PMS, the Japan hotel market, and an incident when the channel manager stopped on a sold-out night.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so translations
 * never break the lookup. Every step paints its full end state; every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with thospitalit-
 * (CSS: realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Client project: a ryokan group moves to a cloud PMS ======================= */
  (function () {
    var st = K.stage('thospitalit-r1-');
    var I = st.I;
    var nt = K.notes('ryokan-pms-project', [
      ['h1', '# Client Project: Kawasemi Onsen Group'],
      ['client', '3 ryokan, 86 rooms; paper ledger, phone bookings, OTA extranets by hand'],
      ['pain', 'Pain: 3 double bookings a month, 40 hours a month updating OTAs'],
      ['', ''],
      ['h2', '# Plan: 22 weeks'],
      ['disc', 'Discover: watch the front desk and kitchen for a week'],
      ['ryo', 'Ryokan needs: per-person plans with 2 meals, dinner times, private baths'],
      ['fit', 'Fit-gap: 14 needs → 11 fit, 2 by setup, 1 gap (private bath booking)'],
      ['mig', 'Migrate: 1,240 future bookings; 9,800 profiles → 8,150 after removing duplicates'],
      ['train', 'Train by role, short sessions, on the real screens'],
      ['', ''],
      ['h3', '# Go-live in a quiet week'],
      ['cut', 'Stop OTA sales 23:00–01:00, load bookings, compare counts night by night'],
      ['inc', 'Found: 2 OTA bookings missing (room-type mapping) → fixed before arrival'],
      ['', ''],
      ['h4', '# After 3 months'],
      ['res', 'Double bookings 3 → 0 · OTA work 40 h → 2 h · direct share 18% → 27%'],
      ['', ''],
      ['take', '→ Learn the guest and staff flow first; migrate and cut over with checks']
    ]);
    var at = nt.at;
    var INNS = [['Kawasemi-tei', 32], ['Kawasemi Bekkan', 30], ['Hotaru-no-yado', 24]];
    var ROOMS = sum(INNS.map(function (x) { return x[1]; }));
    /* phases: [name, start week, length in weeks, tone] */
    var PH = [['Discover', 0, 4, 'purple'], ['Design', 4, 4, 'blue'], ['Build & migrate', 8, 6, 'amber'],
      ['Train', 14, 3, 'green'], ['Go-live', 17, 1, 'red'], ['Hypercare', 18, 4, 'gray']];
    var WEEKS = PH[PH.length - 1][1] + PH[PH.length - 1][2];
    var REQ = [11, 2, 1];
    var BOOK = 1240, PROF = 9800, DUP = 1650, CLEAN = PROF - DUP, CONSENT = 3100, MISSING = 2;
    /* results: [label, before, after] */
    var RES = [['Double bookings a month', '3', '0'], ['Hours a month on OTA extranets', '40', '2'], ['Direct booking share', '18%', '27%'], ['Check-in time', '9 min', '4 min']];
    if (ROOMS !== 86 || WEEKS !== 22 || sum(REQ) !== 14 || CLEAN !== 8150 || pct(CONSENT / CLEAN) !== '38%' || RES.length !== 4) throw new Error('ryokan-pms-project: data');
    var GX = 170, GW = 27;
    var gantt = range(PH.length).map(function (k) { return 'g' + k + ' n' + k; }).join(' ') + ' wkcap';
    var bars = range(PH.length).map(function (k) { return 'g' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var cur = function (a, k) { st.mark(a, bars, k == null ? '' : 'g' + k, 'thospitalit-on'); st.mark(a, bars, k == null ? '' : bars.filter(function (b) { return b !== 'g' + k; }), 'thospitalit-dim'); };
    var det = function (a, which) {
      var T = {
        client: [hd('Kawasemi Onsen Group · ' + INNS.length + ' ryokan · ' + ROOMS + ' rooms'), INNS.map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join(' · '),
          'Paper ledger and phone; each OTA extranet updated by hand', '3 double bookings a month; staff spend 40 hours a month on extranets'],
        disc: [hd('What a ryokan needs from a PMS'), 'Plans priced per person, with dinner and breakfast', 'Dinner time and menu per room, sent to the kitchen',
          'Private bath bookings; one nakai (room attendant) per room'],
        fit: [hd('Fit-gap: ' + sum(REQ) + ' needs'), REQ[0] + ' fit the cloud PMS as it is', REQ[1] + ' fit with setup (meal plans, room attendant field)',
          REQ[2] + ' gap: private bath booking → a small linked tool'],
        mig: [hd('Data migration'), K.n(BOOK) + ' future bookings moved and checked by night', K.n(PROF) + ' guest profiles → ' + K.n(CLEAN) + ' after removing ' + K.n(DUP) + ' duplicates',
          'Marketing only to the ' + K.n(CONSENT) + ' guests who agreed (' + pct(CONSENT / CLEAN) + ')'],
        train: [hd('Training'), 'By role: front desk, nakai, kitchen, managers', 'Short sessions on the real screens with test bookings',
          'One “super user” per inn answers questions first'],
        cut: [hd('Cutover night'), '23:00 stop OTA sales · 23:15 final load of bookings', '00:30 compare bookings per night: ledger against PMS, next 90 nights',
          MISSING + ' OTA bookings missing: wrong room-type mapping → fixed, 01:00 sales open']
      }[which];
      st.text(a, 'det', T[0] + T.slice(1).map(function (t) { return li(t); }).join(''));
    };
    S.push({
      level: 'pro', id: 'ryokan-pms-project', title: 'Client Project: A Ryokan Group Moves to a Cloud PMS', pillar: 'Project', file: 'ryokan-pms-project.md',
      tag: 'A real-world project: learn how the inn works, fit the system to it, then <b>migrate and cut over with checks</b>.',
      code: nt.code,
      html:
        PH.map(function (p, k) {
          var y = 38 + k * 24;
          return I('n' + k, 24, y, p[0], { w: 140, cls: 'thospitalit-gl' }) +
            I('g' + k, GX + p[1] * GW, y, p[2] + (p[2] === 1 ? ' wk' : ' wks'), { w: p[2] * GW - 3, h: 20, cls: 'thospitalit-gbar ' + p[3] });
        }).join('') +
        I('wkcap', GX, 182, 'Week 0 → week ' + WEEKS, { w: WEEKS * GW, cls: 'thospitalit-xl' }) +
        I('det', 16, 204, '', { w: 768, cls: 'card blue thospitalit-card thospitalit-det' }) +
        RES.map(function (r, k) { return I('k' + k, 16 + k * 194, 204, '', { w: 182, cls: 'thospitalit-tile green' }); }).join('') +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Learn the guest and staff flow first; migrate and cut over with checks</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'client', 'pain'), say: 'The client: the fictional <b>Kawasemi Onsen Group</b>, ' + INNS.length + ' ryokan with ' + ROOMS + ' rooms, run on a paper ledger and the phone.', run: function (a) {
          note(a, 'Every OTA booking is copied into the ledger by hand. On busy weekends the same room is sold twice.', 'thospitalit-bad');
          det(a, 'client'); cur(a, null); st.paint(a, 'det note');
        }, wait: 3800 },
        { line: at('h2'), say: 'The plan: <b>' + WEEKS + ' weeks</b> in six phases, with go-live in a quiet week and a month of close support after it.', run: function (a) {
          note(a, 'Go-live never lands on a holiday or a peak weekend: the team needs room to fix things.');
          det(a, 'client'); cur(a, null); st.paint(a, gantt + ' det note');
        }, wait: 3600 },
        { line: at('disc', 'ryo'), say: '<b>Discover</b>: a week watching the front desk and kitchen. A ryokan is not a business hotel: plans are <b>per person with meals</b>.', run: function (a) {
          note(a, 'The kitchen needs dinner times and allergies for every room each afternoon; the PMS must produce that list.');
          det(a, 'disc'); cur(a, 0); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('fit'), say: '<b>Design</b>: of ' + sum(REQ) + ' needs, ' + REQ[0] + ' fit the cloud PMS as it is, ' + REQ[1] + ' fit with setup, and ' + REQ[2] + ' is a gap.', run: function (a) {
          note(a, 'Prefer setup over custom code: custom code must be kept working at every PMS upgrade.');
          det(a, 'fit'); cur(a, 1); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('mig'), say: '<b>Migrate</b>: ' + K.n(BOOK) + ' future bookings, and ' + K.n(PROF) + ' guest profiles cleaned to ' + K.n(CLEAN) + '. Only guests who agreed get marketing.', run: function (a) {
          note(a, 'Each night’s booking count in the new PMS must equal the ledger, or the migration is not done.');
          det(a, 'mig'); cur(a, 2); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('train'), say: '<b>Train</b> by role on the real screens: front desk, nakai (room attendants), kitchen and managers.', run: function (a) {
          note(a, 'Older staff learned fastest with test bookings of their own regular guests, not with a manual.', 'thospitalit-good');
          det(a, 'train'); cur(a, 3); st.paint(a, gantt + ' det note');
        }, wait: 3800 },
        { line: at('h3', 'cut', 'inc'), say: '<b>Go-live</b>: OTA sales stop for two hours, the last bookings load, and counts are compared night by night. The check finds ' + MISSING + ' missing bookings.', run: function (a) {
          note(a, 'A room-type mapping was wrong for one OTA. Fixed before sales opened again: no guest was affected.', 'thospitalit-bad');
          det(a, 'cut'); cur(a, 4); st.paint(a, gantt + ' det note');
        }, wait: 4400 },
        { line: at('h4', 'res'), say: 'After <b>3 months</b>: no more double bookings, OTA work almost gone, and more guests booking direct.', run: function (a) {
          note(a, 'The hypercare month mattered: daily check-ins with each inn caught small problems early.', 'thospitalit-good');
          RES.forEach(function (r, k) { st.text(a, 'k' + k, K.tile(r[0], r[1] + ' → ' + r[2])); });
          cur(a, 5); st.paint(a, gantt + ' k0 k1 k2 k3 note');
        }, wait: 4000 },
        { line: at('take'), say: 'Learn how guests and staff really work, <b>fit the system to the inn</b>, and cut over with checks that catch mistakes before guests do.', run: function (a) {
          RES.forEach(function (r, k) { st.text(a, 'k' + k, K.tile(r[0], r[1] + ' → ' + r[2])); });
          cur(a, null); st.paint(a, gantt + ' k0 k1 k2 k3 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ryokan-pms-project': {
        facts: [['1泊2食 (one night, two meals)', 'The usual ryokan plan: price per person, with dinner and breakfast included.'],
          ['Fit-gap', 'Checking each business need against the product: fits, fits with setup, or a gap that needs a workaround.'],
          ['Cutover', 'The planned switch from the old way to the new system, with a freeze, a final load and checks.'],
          ['Hypercare', 'A period of extra support right after go-live.']],
        pitfalls: ['Choosing a PMS built for business hotels that cannot price per person or send meal lists to the kitchen.',
          'Migrating guest profiles with duplicates and no record of marketing consent.',
          'Going live on a busy weekend with no reconciliation step.'],
        uses: ['PMS replacement projects for ryokan and small hotel groups.', 'Channel manager onboarding and room-type mapping.',
          'Data cleaning and consent tracking before a CRM launch.'],
        interview: [{ q: 'How do you reduce risk on the night a hotel switches PMS?',
          a: 'Go live in a quiet period, freeze sales on channels for a short window, load the final bookings, then reconcile booking counts per night and room type against the old source before reopening sales. Have a rollback plan and people on site the next morning.' }]
      }
    });
  })();

  /* ======================= 2. The Japan hotel market ======================= */
  (function () {
    var st = K.stage('thospitalit-r2-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# The Japan Hotel Market'],
      ['types', 'Business hotel · city hotel · ryokan · resort · capsule and hostel · minpaku'],
      ['who', 'Most guest-nights are by residents of Japan; about 1 in 4 by foreign guests (2024)'],
      ['inb', 'Foreign visitors: about 36.9 million in 2024, a record'],
      ['', ''],
      ['h2', '# Seasons (fictional Hotel Kamo Kyoto)'],
      ['peak', 'Peaks: cherry blossom (late Mar–early Apr), autumn leaves (Nov)'],
      ['hol', 'Holidays: New Year, Golden Week (late Apr–early May), Obon (mid-Aug)'],
      ['rate', 'Rate follows demand: RevPAR in November is about 4× January'],
      ['', ''],
      ['h3', '# Ryokan pricing'],
      ['pp', 'Per person with meals: 2 × ¥28,000 = ¥56,000 a night'],
      ['bath', 'Plus bath tax at hot springs (usually ¥150 per person per night)'],
      ['split', 'For ADR, take out the meals: ¥56,000 − 2 × ¥10,000 = ¥36,000'],
      ['', ''],
      ['h4', '# Staff'],
      ['labour', 'Staff shortage: self check-in, multilingual messaging, fewer manual tasks'],
      ['', ''],
      ['take', '→ Know the type, the season and the pricing unit before comparing numbers']
    ]);
    var at = nt.at;
    /* lodging types: [key, name, note, tone] */
    var TY = [['y0', 'Business hotel', 'rooms only, near stations', 'blue'], ['y1', 'City hotel', 'restaurants, banquets', 'purple'],
      ['y2', 'Ryokan', 'per person, with meals', 'green'], ['y3', 'Resort', 'leisure, longer stays', 'amber'],
      ['y4', 'Capsule / hostel', 'low price, shared space', 'gray'], ['y5', 'Minpaku', 'homes, max 180 nights', 'red']];
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    /* fictional Hotel Kamo Kyoto: occupancy % and ADR (yen) by month */
    var OCC = [58, 62, 86, 90, 80, 70, 78, 84, 74, 82, 92, 72];
    var ADR = [13000, 13000, 22000, 30000, 20000, 16000, 17000, 19000, 16000, 21000, 32000, 18000];
    var REVPAR = OCC.map(function (o, k) { return o * ADR[k] / 100; });
    var PP = 28000, GUESTS = 2, MEAL = 10000, BATH = 150, INBOUND = 36.9;
    var TOTAL = PP * GUESTS, ROOMREV = TOTAL - MEAL * GUESTS;
    var PEAK = [2, 3, 10], LOW = [0, 1, 5];
    if (OCC.length !== 12 || ADR.length !== 12 || REVPAR[0] !== 7540 || REVPAR[10] !== 29440 || Math.round(REVPAR[10] / REVPAR[0]) !== 4 ||
      TOTAL !== 56000 || ROOMREV !== 36000 || BATH * GUESTS !== 300) throw new Error('japan-market: data');
    var BASE = 292, SC = 1.5;
    var types = TY.map(function (t) { return t[0]; }).join(' ');
    var chart = range(12).map(function (k) { return 'b' + k + ' v' + k + ' m' + k; }).join(' ') + ' axis ccap';
    var barKeys = range(12).map(function (k) { return 'b' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var season = function (a, on) {
      barKeys.forEach(function (b, k) {
        st.tone(a, b, !on ? 'blue' : PEAK.indexOf(k) >= 0 ? 'green' : LOW.indexOf(k) >= 0 ? 'red' : 'blue');
      });
    };
    var side = function (a, which) {
      var T = {
        peak: [hd('High and low seasons'), li('Peaks: cherry blossom, autumn leaves', 'thospitalit-good'), li('Busy: New Year, Golden Week, Obon'), li('Low: January–February, rainy June', 'thospitalit-bad')],
        rate: [hd('Rate follows demand'), row('January', pct(OCC[0] / 100) + ' × ' + yen(ADR[0])), row('RevPAR', yen(REVPAR[0]), 'thospitalit-sum'),
          row('November', pct(OCC[10] / 100) + ' × ' + yen(ADR[10])), row('RevPAR', yen(REVPAR[10]), 'thospitalit-sum')],
        labour: [hd('Fewer hands'), li('Self check-in kiosks and tablets'), li('Multilingual guest messaging'), li('PMS room status instead of phone calls'), li('Cleaning schedules from data')]
      }[which];
      st.text(a, 'side', T.join(''));
    };
    var ryo = function (a, n) {
      var rows = [row('2 guests × ' + yen(PP) + ' (dinner and breakfast)', yen(TOTAL)), row('Bath tax: 2 × ' + yen(BATH), yen(BATH * GUESTS)),
        row('Meals: 2 × ' + yen(MEAL), '−' + yen(MEAL * GUESTS)), row('Room revenue for ADR', yen(ROOMREV), 'thospitalit-sum')];
      st.text(a, 'ryo', hd('One room, one night at a ryokan') + rows.slice(0, n).join(''));
    };
    S.push({
      level: 'pro', id: 'japan-market', title: 'The Japan Hotel Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'Japan has its own lodging types, strong <b>seasons</b> and ryokan prices <b>per person with meals</b>: know them before comparing numbers.',
      code: nt.code,
      html:
        TY.map(function (t, k) { return I(t[0], 16 + k * 130, 32, K.node(t[1], t[2]), { w: 122, h: 54, cls: 'thospitalit-node ' + t[3] }); }).join('') +
        I('mix', 40, 108, '', { w: 520, cls: 'card blue thospitalit-card' }) +
        I('axis', 30, BASE, '', { w: 536, h: 2, cls: 'thospitalit-axis' }) +
        OCC.map(function (o, k) {
          var h = Math.round(o * SC), x = 40 + k * 44;
          return I('b' + k, x, BASE - h, '', { w: 30, h: h, cls: 'thospitalit-col blue' }) +
            I('v' + k, x - 10, BASE - h - 17, o + '%', { w: 50, cls: 'thospitalit-val' }) +
            I('m' + k, x - 7, BASE + 4, MON[k], { w: 44, cls: 'thospitalit-xl' });
        }).join('') +
        I('ccap', 30, 96, 'Hotel Kamo Kyoto (fictional) · occupancy by month', { w: 536, cls: 'thospitalit-xl' }) +
        I('ryo', 40, 108, '', { w: 520, cls: 'card green thospitalit-card' }) +
        I('side', 586, 108, '', { w: 198, cls: 'card purple thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Know the type, the season and the pricing unit before comparing numbers</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'types'), say: 'Japan has many <b>types of lodging</b>, from station-front business hotels to ryokan with dinner served in the room.', run: function (a) {
          note(a, 'Each type earns money differently: a business hotel lives on rooms, a city hotel also on banquets and weddings.');
          season(a, false); st.paint(a, types + ' note');
        }, wait: 3800 },
        { line: at('who', 'inb'), say: 'Most guest-nights are still by <b>residents of Japan</b>. Foreign visitors grew fast: about ' + INBOUND + ' million in 2024, a record.', run: function (a) {
          st.text(a, 'mix', hd('Who stays (guest-nights, 2024)') + '<div class="thospitalit-split thospitalit-big"><i class="thospitalit-dom" style="width:75%"></i><i class="thospitalit-for" style="width:25%"></i></div>' +
            row('Residents of Japan', 'about 3 in 4') + row('Foreign guests', 'about 1 in 4') + row('Foreign visitors to Japan in 2024', 'about ' + INBOUND + ' million'));
          note(a, 'Foreign guests cluster in big cities and famous sights; many rural inns still rely on domestic guests.');
          season(a, false); st.paint(a, types + ' mix note');
        }, wait: 4200 },
        { line: at('h2'), say: 'Now one fictional hotel in Kyoto: <b>occupancy swings</b> from ' + Math.min.apply(null, OCC) + '% to ' + Math.max.apply(null, OCC) + '% across the year.', run: function (a) {
          note(a, 'A yearly average hides this: budgets, staffing and prices are planned month by month.');
          season(a, false); st.paint(a, types + ' ' + chart + ' note');
        }, wait: 3800 },
        { line: at('peak', 'hol'), say: 'Peaks come with <b>cherry blossom</b> and <b>autumn leaves</b>; national holidays fill rooms too. January, February and rainy June are quiet.', run: function (a) {
          note(a, 'Golden Week, Obon and New Year are when people in Japan travel most, so domestic demand jumps.');
          season(a, true); side(a, 'peak'); st.paint(a, types + ' ' + chart + ' side note');
        }, wait: 4200 },
        { line: at('rate'), say: 'The <b>rate follows demand</b>: RevPAR in November is ' + yen(REVPAR[10]) + ', about ' + Math.round(REVPAR[10] / REVPAR[0]) + '× January’s ' + yen(REVPAR[0]) + '.', run: function (a) {
          note(a, 'In low months, the work is filling rooms: local events, plans with meals, longer stays.');
          season(a, true); side(a, 'rate'); st.paint(a, types + ' ' + chart + ' side note');
        }, wait: 4200 },
        { line: at('h3', 'pp'), say: 'A <b>ryokan</b> prices per person, usually with dinner and breakfast: 2 guests × ' + yen(PP) + ' = ' + yen(TOTAL) + ' for one room.', run: function (a) {
          note(a, 'A third guest in the same room adds another per-person price: the room’s revenue depends on how many sleep there.');
          ryo(a, 1); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('bath'), say: 'At hot springs, the guest also pays a <b>bath tax</b> (入湯税), usually ' + yen(BATH) + ' per person per night, collected by the inn for the city.', run: function (a) {
          note(a, 'Some cities also have an accommodation tax. Taxes are collected for the city, not hotel revenue.');
          ryo(a, 2); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('split'), say: 'To compare <b>ADR</b> with hotels, take out the meals: ' + yen(TOTAL) + ' − ' + yen(MEAL * GUESTS) + ' = ' + yen(ROOMREV) + ' of room revenue.', run: function (a) {
          note(a, 'Without this split, a ryokan’s ADR looks far higher than a hotel’s and the comparison is wrong.', 'thospitalit-good');
          ryo(a, 4); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('h4', 'labour'), say: 'Hotels in Japan are <b>short of staff</b>, so systems take over routine work: self check-in, messaging, room status in the PMS.', run: function (a) {
          note(a, 'Systems that save staff time are often an easier sale than systems that promise more revenue.');
          ryo(a, 4); side(a, 'labour'); st.paint(a, types + ' ryo side note');
        }, wait: 4000 },
        { line: at('take'), say: 'Before comparing hotels in Japan, know the <b>type</b>, the <b>season</b> and the <b>pricing unit</b>.', run: function (a) {
          season(a, true); side(a, 'rate'); st.paint(a, types + ' ' + chart + ' side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['ビジネスホテル', 'Business hotel: small rooms, few or no restaurants, often near stations; lives on rooms revenue.'],
          ['シティホテル', 'City hotel: full service with restaurants, banquets and weddings.'],
          ['旅館 (ryokan)', 'Japanese inn: tatami rooms, baths, plans per person with dinner and breakfast.'],
          ['入湯税 (bath tax)', 'A city tax on hot spring bathers, usually ¥150 per person per night, collected by the inn.'],
          ['Golden Week · Obon · New Year', 'The main holiday periods when people in Japan travel most.']],
        pitfalls: ['Comparing a ryokan’s ADR with a hotel’s without taking out meals.',
          'Planning a whole year from the annual average when demand swings by season.',
          'Assuming foreign guests are the main market everywhere; many areas rely on domestic travellers.'],
        uses: ['Market sizing and the target segment in a hotel IT proposal.', 'Building monthly budgets and staffing plans.',
          'Explaining ryokan pricing to an overseas team.'],
        interview: [{ q: 'A ryokan reports an ADR of ¥56,000 and a nearby hotel ¥20,000. Is the ryokan doing nearly three times better?',
          a: 'Not necessarily. The ryokan price is per person and includes dinner and breakfast. Take out the meals (and taxes such as the bath tax) to get room revenue, and compare RevPAR with occupancy too.' }]
      }
    });
  })();

  /* ======================= 3. Incident: the channel manager stopped ======================= */
  (function () {
    var st = K.stage('thospitalit-r3-');
    var I = st.I;
    var nt = K.notes('channel-outage', [
      ['h1', '# Incident: The Channel Manager Stopped'],
      ['set', 'Saturday in cherry blossom season: Hotel Sora Kanda, 120 of 120 rooms sold'],
      ['', ''],
      ['h2', '# Timeline'],
      ['t0', '14:10 link to the PMS fails (expired access key); no alert'],
      ['t1', '14:10–15:45 OTAs keep selling from old availability: 9 extra bookings'],
      ['t2', '15:45 front desk sees an OTA booking missing from the PMS → incident'],
      ['t3', '15:50 stop sales on every OTA by hand'],
      ['t4', '16:05 new key, sync back, list the 9 extra bookings'],
      ['t5', '16:40 3 rooms found (2 likely no-shows, 1 room repaired) → walk 6'],
      ['', ''],
      ['h3', '# Postmortem (no blame)'],
      ['pm', 'Alert after 5 minutes with no sync · key expiry on a calendar'],
      ['pm2', 'Stop-sell runbook · hourly booking check · 2-room buffer on peak nights'],
      ['', ''],
      ['take', '→ Detect fast, stop the bleeding, care for guests, fix the system']
    ]);
    var at = nt.at;
    var ROOMS = 120, EXTRA = 9, NOSHOW = 2, REPAIRED = 1, WALK_COST = 32000;
    var WALKS = EXTRA - NOSHOW - REPAIRED, COST = WALKS * WALK_COST;
    var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
    /* timeline points: [time, short label] */
    var TL = [['14:10', 'Sync stops'], ['15:45', 'Detected'], ['15:50', 'Stop sales'], ['16:05', 'Sync back'], ['16:40', 'Guests'], ['Next week', 'Postmortem']];
    var GAP = mins(TL[1][0]) - mins(TL[0][0]);
    if (WALKS !== 6 || COST !== 192000 || GAP !== 95 || TL.length !== 6) throw new Error('channel-outage: data');
    var TX = function (k) { return 80 + k * 128; };
    var pts = range(6).map(function (k) { return 'p' + k; });
    var labs = range(6).map(function (k) { return 'q' + k; });
    var upto = function (n) { return 'line ' + pts.slice(0, n).join(' ') + ' ' + labs.slice(0, n).join(' '); };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var cur = function (a, k) { st.mark(a, pts, k == null ? '' : 'p' + k, 'thospitalit-on'); };
    var tiles = function (a, booked, walks) {
      st.text(a, 'k0', K.tile('Rooms in the hotel', String(ROOMS)));
      st.text(a, 'k1', K.tile('Bookings for tonight', String(ROOMS + booked), booked ? booked + ' more than rooms' : 'Sold out'));
      st.tone(a, 'k1', booked ? 'red' : 'blue');
      st.text(a, 'k2', walks ? K.tile('Guests to walk', String(WALKS), WALKS + ' × ' + yen(WALK_COST) + ' = ' + yen(COST)) : K.tile('Guests to walk', '?', 'Not known yet'));
    };
    var det = function (a, lines, cls) { st.text(a, 'det', lines.map(function (t) { return li(t, cls); }).join('')); };
    S.push({
      level: 'pro', id: 'channel-outage', title: 'Incident: The Channel Manager Stopped', pillar: 'Incident', file: 'channel-outage.md',
      tag: 'On a sold-out night the sync to the OTAs fails for 95 minutes. <b>Detect, stop, care for guests, fix</b>: in that order.',
      code: nt.code,
      html:
        I('line', 40, 59, '', { w: 720, h: 2, cls: 'thospitalit-axis' }) +
        TL.map(function (t, k) {
          return I('p' + k, TX(k) - 8, 52, '', { w: 16, h: 16, cls: 'thospitalit-dot' }) +
            I('q' + k, TX(k) - 60, 76, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 120, cls: 'thospitalit-tl' });
        }).join('') +
        I('k0', 24, 140, '', { w: 240, cls: 'thospitalit-tile blue' }) +
        I('k1', 280, 140, '', { w: 240, cls: 'thospitalit-tile blue' }) +
        I('k2', 536, 140, '', { w: 240, cls: 'thospitalit-tile amber' }) +
        I('det', 16, 226, '', { w: 768, cls: 'card blue thospitalit-card thospitalit-det' }) +
        I('pm', 16, 136, '', { w: 768, cls: 'card green thospitalit-card thospitalit-det' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Detect fast, stop the bleeding, care for guests, fix the system</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'set'), say: 'Saturday in cherry blossom season. Hotel Sora Kanda is <b>sold out</b>: ' + ROOMS + ' bookings for ' + ROOMS + ' rooms.', run: function (a) {
          note(a, 'You are the systems lead for the hotel group, on call this weekend.');
          tiles(a, 0, false); cur(a, null); st.paint(a, upto(0) + ' k0 k1 note');
        }, wait: 3600 },
        { line: at('h2', 't0'), say: '<b>14:10</b>: the channel manager’s access key to the PMS expires. The link stops, and <b>no alert</b> goes off.', run: function (a) {
          det(a, ['The OTAs still show the last availability they received: rooms that are no longer free.', 'Nobody is watching the sync, so nobody knows.'], 'thospitalit-bad');
          note(a, 'Silent failures are the worst kind: the system looks fine until a guest arrives.');
          tiles(a, 0, false); cur(a, 0); st.paint(a, upto(1) + ' k0 k1 det note');
        }, wait: 4000 },
        { line: at('t1'), say: 'For <b>' + GAP + ' minutes</b>, OTAs keep selling rooms the hotel no longer has: ' + EXTRA + ' extra bookings for tonight.', run: function (a) {
          det(a, ['Cherry blossom weekends sell fast, so a short gap is enough to oversell.', 'Each booking looks normal to the guest and to the OTA.'], 'thospitalit-bad');
          note(a, 'The hotel still believes it has exactly ' + ROOMS + ' bookings.');
          tiles(a, EXTRA, false); cur(a, 0); st.paint(a, upto(1) + ' k0 k1 det note');
        }, wait: 4000 },
        { line: at('t2'), say: '<b>15:45</b>: the front desk sees an OTA confirmation that is not in the PMS. The duty manager declares an <b>incident</b>.', run: function (a) {
          det(a, ['Roles: duty manager leads, systems lead fixes, revenue manager handles channels.', 'One chat channel and a written timeline from the first minute.']);
          note(a, 'Declaring early is cheap; declaring late is expensive.');
          tiles(a, EXTRA, false); cur(a, 1); st.paint(a, upto(2) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t3'), say: '<b>15:50</b>: first <b>stop the bleeding</b>. The revenue manager closes sales on every OTA by hand in their extranets.', run: function (a) {
          det(a, ['Stop new damage before finding the cause.', 'Hand-closing is slow, so the runbook lists every extranet and login in one place.']);
          note(a, 'Five minutes from detection to stop-sell, because it was the first step, not the last.', 'thospitalit-good');
          tiles(a, EXTRA, false); cur(a, 2); st.paint(a, upto(3) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t4'), say: '<b>16:05</b>: a new access key is set up, the sync comes back, and a report lists the <b>' + EXTRA + ' extra bookings</b>.', run: function (a) {
          det(a, ['Compare PMS and channel manager bookings for tonight, one by one.', 'Then reopen sales for future nights, which were not oversold.']);
          note(a, 'Check the other hotels in the group too: the same key setup may expire there.');
          tiles(a, EXTRA, false); cur(a, 3); st.paint(a, upto(4) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t5'), say: '<b>16:40</b>: ' + NOSHOW + ' likely no-shows and ' + REPAIRED + ' repaired room give 3 rooms. <b>' + WALKS + ' guests</b> must be walked: ' + yen(COST) + '.', run: function (a) {
          det(a, ['Call the ' + WALKS + ' guests before they travel: apology, a nearby hotel paid for, taxi, and a credit for a future stay.', 'Choose one-night stays; protect loyal members and guests arriving late.']);
          note(a, 'Guests remember how they were treated more than the mistake itself.', 'thospitalit-good');
          tiles(a, EXTRA, true); cur(a, 4); st.paint(a, upto(5) + ' k0 k1 k2 det note');
        }, wait: 4400 },
        { line: at('h3', 'pm', 'pm2'), say: '<b>Next week</b>: a blameless postmortem asks why the system allowed it, not who to blame, and agrees fixes with owners and dates.', run: function (a) {
          st.text(a, 'pm', hd('Postmortem actions') + li('Alert when no sync for 5 minutes (systems lead)') + li('Key expiry dates on a shared calendar, renewed a month early') +
            li('Stop-sell runbook with every extranet in one place') + li('Hourly check: PMS and channel bookings must match') + li('2-room buffer on peak nights (revenue manager)'));
          note(a, 'Root cause: an access key with an expiry date nobody tracked, and no monitoring of the sync.');
          cur(a, 5); st.paint(a, upto(6) + ' pm note');
        }, wait: 4400 },
        { line: at('take'), say: 'In any incident: <b>detect fast</b>, stop the bleeding, take care of guests, then fix the system so it cannot happen silently again.', run: function (a) {
          cur(a, null); st.paint(a, upto(6) + ' pm moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'channel-outage': {
        facts: [['Stop-sell', 'Closing sales for a date on one or all channels so no new bookings arrive.'],
          ['Heartbeat alert', 'An alarm when a system has not reported a successful sync for a set time.'],
          ['Runbook', 'Step-by-step instructions for a known problem, ready before it happens.'],
          ['Blameless postmortem', 'A review that looks for causes in systems and processes, and ends with owned, dated actions.']],
        pitfalls: ['Hunting for the root cause while bookings keep pouring in, instead of stopping sales first.',
          'Fixing the key and forgetting the guests already oversold for tonight.',
          'A postmortem that names a person and changes nothing in the system.'],
        uses: ['On-call procedures for hotel systems teams.', 'Monitoring design for channel managers and PMS links.',
          'Training front desk and revenue staff for system failures.'],
        interview: [{ q: 'You get a call: the hotel is oversold because the channel manager stopped syncing. What do you do, in order?',
          a: 'Declare an incident and assign roles; stop sales on all channels; restore the sync and list the extra bookings; find rooms (no-shows, repaired rooms, upgrades) and walk the rest with care before they arrive; then hold a blameless postmortem with alerts, runbooks and owners.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
