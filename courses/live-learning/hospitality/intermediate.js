/* Hospitality & Hotels track: Intermediate lessons (level 'mid'): front desk, housekeeping and guest
 * data; the systems map around the PMS (sample architecture); OTAs vs direct booking.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so
 * translations never break the lookup. Every step paints its full end state; every number on stage
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * thospitalit- (CSS: intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, m = K.m, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Front desk, housekeeping and guest data ======================= */
  (function () {
    var st = K.stage('thospitalit-m1-');
    var I = st.I;
    var nt = K.notes('front-desk-ops', [
      ['h1', '# The Room Status Board'],
      ['status', 'Every room has a status, shared live in the PMS'],
      ['codes', 'OC occupied · DO due out · VD vacant dirty · VC vacant clean · VI inspected · OOO out of order'],
      ['', ''],
      ['h2', '# One day'],
      ['out', '11:00 check-out: rooms turn VD'],
      ['clean', 'Housekeeping cleans (VC), a supervisor inspects (VI)'],
      ['stay', 'Stayover rooms get a lighter service'],
      ['in', '15:00 check-in: sell only inspected rooms'],
      ['', ''],
      ['h3', '# Housekeeping workload'],
      ['work', '60 departures × 30 min + 40 stayovers × 15 min = 40 hours'],
      ['ooo', 'Broken room → maintenance ticket → out of order (not sellable)'],
      ['', ''],
      ['h4', '# Guest data'],
      ['data', 'Profile: stays, preferences, allergies, consent'],
      ['care', 'Collect for a purpose, show staff only what they need'],
      ['', ''],
      ['take', '→ Fast, accurate room status = happy guests and full rooms']
    ]);
    var at = nt.at;
    /* status: key -> [code, name, tone] */
    var STS = { oc: ['OC', 'Occupied', 'blue'], due: ['DO', 'Due out', 'purple'], vd: ['VD', 'Vacant dirty', 'red'],
      vc: ['VC', 'Vacant clean', 'amber'], vi: ['VI', 'Inspected', 'green'], ooo: ['OOO', 'Out of order', 'gray'] };
    var LEG = ['oc', 'due', 'vd', 'vc', 'vi', 'ooo'];
    var ROOMS = range(12).map(function (k) { return 301 + k; });
    /* the board at five moments of the day */
    var PH = [
      ['oc', 'oc', 'oc', 'oc', 'due', 'due', 'due', 'due', 'due', 'due', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'vd', 'vd', 'vd', 'vd', 'vd', 'vd', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'vi', 'vc', 'vc', 'vd', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'vc', 'oc', 'oc'],
      ['oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'ooo', 'oc', 'oc']
    ];
    var CLOCK = ['07:00', '11:00', '13:00', '15:00', '16:30'];
    var count = function (p, s) { return PH[p].filter(function (x) { return x === s; }).length; };
    var ARRIVALS = count(3, 'oc') - count(2, 'oc');
    /* a 200-room day: departures, stayovers, minutes per clean, productive minutes per shift */
    var DEP = 60, STAY = 40, DEP_MIN = 30, STAY_MIN = 15, SHIFT = 420;
    var MINUTES = DEP * DEP_MIN + STAY * STAY_MIN, STAFF = Math.ceil(MINUTES / SHIFT);
    if (count(1, 'vd') !== 6 || ARRIVALS !== 5 || count(4, 'ooo') !== 1 || MINUTES !== 2400 || STAFF !== 6 || PH.some(function (p) { return p.length !== 12; })) throw new Error('front-desk-ops: data');
    var rooms = range(12).map(function (k) { return 'r' + k; });
    var board = rooms.join(' ') + ' ' + LEG.map(function (s, k) { return 'g' + k; }).join(' ');
    var paintBoard = function (a, p, hot) {
      PH[p].forEach(function (s, k) {
        st.text(a, 'r' + k, '<b>' + ROOMS[k] + '</b><small>' + STS[s][0] + '</small>');
        st.tone(a, 'r' + k, STS[s][2]);
      });
      st.mark(a, rooms, (hot || []).map(function (k) { return 'r' + k; }), 'thospitalit-hot');
      st.text(a, 'clock', K.tile('Time', CLOCK[p]));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var RX = function (k) { return 16 + (k % 6) * 128; }, RY = function (k) { return k < 6 ? 82 : 146; };
    S.push({
      level: 'mid', id: 'front-desk-ops', title: 'Front Desk, Housekeeping and Guest Data', pillar: 'Operations', file: 'front-desk-ops.md',
      tag: 'The room status board links the <b>front desk</b> and <b>housekeeping</b>: a room is sold only when it is really ready.',
      code: nt.code,
      html:
        LEG.map(function (s, k) { return I('g' + k, 16 + k * 128, 40, '<b>' + STS[s][0] + '</b> · ' + STS[s][1], { w: 120, cls: 'thospitalit-leg ' + STS[s][2] }); }).join('') +
        rooms.map(function (r, k) { return I(r, RX(k), RY(k), '', { w: 120, h: 54, cls: 'thospitalit-room gray' }); }).join('') +
        I('clock', 16, 216, '', { w: 120, cls: 'thospitalit-tile gray thospitalit-clock' }) +
        I('w0', 152, 216, K.tile('Departures', DEP + ' × ' + DEP_MIN + ' min', K.n(DEP * DEP_MIN) + ' min'), { w: 150, cls: 'thospitalit-tile purple' }) +
        I('w1', 312, 216, K.tile('Stayovers', STAY + ' × ' + STAY_MIN + ' min', K.n(STAY * STAY_MIN) + ' min'), { w: 150, cls: 'thospitalit-tile blue' }) +
        I('w2', 472, 216, K.tile('Cleaning time', (MINUTES / 60) + ' hours', K.n(MINUTES) + ' min in total'), { w: 150, cls: 'thospitalit-tile amber' }) +
        I('w3', 632, 216, K.tile('Housekeepers', String(STAFF), (SHIFT / 60) + ' h of cleaning each'), { w: 152, cls: 'thospitalit-tile green' }) +
        I('prof', 152, 70, hd('Guest profile · Yui Tanaka (fictional)') +
          row('Stays', '4 · last in March') + row('Prefers', 'High floor · soft pillow') + row('Allergy', 'Buckwheat') + row('Marketing e-mails', 'No consent'),
          { w: 632, cls: 'card blue thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Fast, accurate room status turns into happy guests and full rooms</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'status', 'codes'), say: 'Every room has a <b>status</b>. At 07:00, rooms 301–304 have guests staying on and 305–310 are <b>due out</b> today.', run: function (a) {
          note(a, 'The front desk, housekeeping and maintenance all read and update the same board in the PMS, often on phones.');
          paintBoard(a, 0); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h2', 'out'), say: 'Guests check out by 11:00. Each room they leave turns <b>VD</b>, vacant dirty: empty, but not sellable yet.', run: function (a) {
          note(a, 'Check-out also closes the guest’s folio (the bill): room, minibar, restaurant charges, tax.');
          paintBoard(a, 1, [4, 5, 6, 7, 8, 9]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('clean'), say: 'Housekeepers clean each room (<b>VC</b>), then a supervisor checks it and marks it <b>inspected</b> (VI).', run: function (a) {
          note(a, 'By 13:00 three rooms are inspected, two wait for inspection and one is still dirty.');
          paintBoard(a, 2, [4, 5, 6, 7, 8]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('stay'), say: 'Rooms 301–304 stay <b>occupied</b>: they get a lighter stayover service, or none if the guest opts out.', run: function (a) {
          note(a, 'Many hotels now offer a skip-cleaning option (often for points or a drink voucher): less work, less water and laundry.');
          paintBoard(a, 2, [0, 1, 2, 3]); st.paint(a, board + ' clock note');
        }, wait: 3600 },
        { line: at('in'), say: 'At 15:00 the front desk checks in ' + ARRIVALS + ' arrivals, putting them <b>only into inspected rooms</b>.', run: function (a) {
          note(a, 'A guest who arrived at noon left their bags and got a message the moment a room turned VI.');
          paintBoard(a, 3, [4, 5, 6, 10, 11]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h3', 'work'), say: 'Workload drives staffing. A 200-room hotel with ' + DEP + ' departures and ' + STAY + ' stayovers needs <b>' + (MINUTES / 60) + ' hours</b> of cleaning: ' + STAFF + ' housekeepers.', run: function (a) {
          note(a, 'Departures take longer than stayovers, so tomorrow’s departures list sets tomorrow’s rota.');
          st.paint(a, 'clock w0 w1 w2 w3 note');
          st.text(a, 'clock', K.tile('Plan for', 'Tomorrow'));
        }, wait: 4000 },
        { line: at('ooo'), say: 'Room 310’s air conditioner fails. Maintenance gets a ticket and the room is set <b>out of order</b>, so no channel can sell it.', run: function (a) {
          note(a, 'Out-of-order rooms leave the inventory; the revenue team must know at once.');
          paintBoard(a, 4, [9]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h4', 'data', 'care'), say: 'The PMS also keeps <b>guest profiles</b>: past stays, preferences, allergies. They make service personal, and they are personal data.', run: function (a) {
          note(a, 'Collect for a clear purpose, ask consent for marketing, show each role only what it needs, delete what you no longer need.');
          st.paint(a, 'prof note');
        }, wait: 4000 },
        { line: at('take'), say: 'A shared, <b>live room status</b> and clean guest data let a hotel sell every ready room and serve each guest well.', run: function (a) {
          paintBoard(a, 4); st.paint(a, board + ' clock moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'front-desk-ops': {
        facts: [['Front office (フロント)', 'Reservations, check-in and check-out, the guest folio, concierge and the night audit.'],
          ['Room status codes', 'OC, VD, VC, VI, OOO and others; names differ a little by PMS, the idea is the same.'],
          ['Out of order vs out of service', 'Out of order removes the room from inventory; out of service is a short block that usually still counts as available.'],
          ['Night audit', 'The end-of-day close: post room charges, check balances, roll the business date.']],
        pitfalls: ['Front desk assigning a room that is clean but not yet inspected, so the guest finds a problem.',
          'Room status updated on paper and typed in later: rooms sit ready but unsold.',
          'Free-text notes in profiles holding health or other sensitive details nobody asked consent for.'],
        uses: ['Housekeeping apps that update status from the corridor.', 'Rota planning from the departures forecast.',
          'Personal touches for returning guests (pillow, floor, allergy-aware breakfast).'],
        interview: [{ q: 'Tomorrow has 80 departures and 30 stayovers. Departures take 30 minutes, stayovers 15, and each housekeeper has 7 hours of cleaning time. How many do you schedule?',
          a: '80 × 30 + 30 × 15 = 2,850 minutes = 47.5 hours; 47.5 ÷ 7 = 6.8, so 7 housekeepers, plus cover for absences and inspections.' }]
      }
    });
  })();

  /* ======================= 2. The systems map (sample architecture) ======================= */
  (function () {
    var st = K.stage('thospitalit-m2-');
    var I = st.I;
    var nt = K.notes('hotel-systems', [
      ['h1', '# Hotel Systems Map (sample architecture)'],
      ['pms', 'PMS: rooms, reservations, folios, room status'],
      ['around', 'Around it: POS, door locks, CRM, accounting'],
      ['', ''],
      ['h2', '# Selling rooms'],
      ['be', 'Booking engine on the hotel’s own website (direct)'],
      ['ota', 'OTAs and GDS: many channels, each with its own extranet'],
      ['cm', 'Channel manager: one link, pushes ARI to every channel'],
      ['ari', 'ARI = availability, rates, inventory'],
      ['rms', 'RMS: recommends the rate; the channel manager distributes it'],
      ['', ''],
      ['h3', '# When sync is slow'],
      ['race', 'Last room, two bookings in one minute → overbooked'],
      ['', ''],
      ['take', '→ One source of truth (PMS), one fast pipe out (channel manager)']
    ]);
    var at = nt.at;
    /* nodes: [key, title, sub, x, y, w, h, tone] */
    var N = [
      ['be', 'Booking engine', 'hotel website', 16, 42, 150, 50, 'green'],
      ['ota', 'OTAs', 'TripNest · StayGo', 16, 108, 150, 50, 'amber'],
      ['gds', 'GDS', 'travel agents', 16, 174, 150, 50, 'amber'],
      ['cm', 'Channel manager', 'pushes ARI', 226, 108, 160, 50, 'purple'],
      ['pms', 'PMS', 'reservations · rooms · folios', 446, 100, 160, 66, 'blue'],
      ['rms', 'RMS', 'pricing', 466, 28, 120, 44, 'red'],
      ['desk', 'Front desk', 'phone · walk-in', 466, 210, 120, 50, 'gray'],
      ['pos', 'POS', 'restaurant · bar', 646, 42, 138, 46, 'gray'],
      ['lock', 'Door locks', 'key cards', 646, 104, 138, 46, 'gray'],
      ['crm', 'CRM', 'guest profiles', 646, 166, 138, 46, 'gray'],
      ['erp', 'Accounting', 'revenue · tax', 646, 228, 138, 46, 'gray']
    ];
    var P = {}; N.forEach(function (n) { P[n[0]] = n; });
    var cy = function (k) { return P[k][4] + P[k][6] / 2; };
    /* wires: [key, path] */
    var W = [
      ['wbe', 'M 168 ' + cy('be') + ' L 224 ' + (cy('cm') - 10)],
      ['wota', 'M 168 ' + cy('ota') + ' L 224 ' + cy('cm')],
      ['wgds', 'M 168 ' + cy('gds') + ' L 224 ' + (cy('cm') + 10)],
      ['wcm', 'M 388 ' + cy('cm') + ' L 444 ' + cy('cm')],
      ['wrms', 'M 526 74 L 526 98'],
      ['wdesk', 'M 526 208 L 526 168'],
      ['wpos', 'M 608 ' + (cy('pms') - 14) + ' L 644 ' + cy('pos')],
      ['wlock', 'M 608 ' + (cy('pms') - 4) + ' L 644 ' + cy('lock')],
      ['wcrm', 'M 608 ' + (cy('pms') + 6) + ' L 644 ' + cy('crm')],
      ['werp', 'M 608 ' + (cy('pms') + 16) + ' L 644 ' + cy('erp')]
    ];
    /* the deluxe double for Saturday: rooms left and rate, before / after */
    var LEFT = 5, RATE = 18000, RATE2 = 19500;
    var CHANNELS = ['Hotel website', 'TripNest', 'StayGo', 'GDS'];
    if (CHANNELS.length !== 4 || RATE2 - RATE !== 1500 || LEFT - 1 !== 4) throw new Error('hotel-systems: data');
    var nodes = N.map(function (n) { return n[0]; });
    var ids = function (keys) { return keys.split(' '); };
    var core = 'pms desk pos lock crm erp wdesk wpos wlock wcrm werp';
    var sell = core + ' be ota gds cm wbe wota wgds wcm';
    var all = sell + ' rms wrms';
    /* ARI table: rows per channel; `bad` marks a channel still showing stale availability */
    var ari = function (a, left, rate, stale) {
      st.text(a, 'ari', hd('Saturday · deluxe double') + CHANNELS.map(function (c, k) {
        var l = stale && k === 2 ? stale : left;
        return '<div class="thospitalit-row"><small>' + c + '</small><b' + (stale && k === 2 ? ' class="thospitalit-x"' : '') + '>' + l + ' left · ' + yen(rate) + '</b></div>';
      }).join(''));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var on = function (a, keys) { st.mark(a, nodes, keys, 'thospitalit-on'); };
    S.push({
      level: 'mid', id: 'hotel-systems', title: 'PMS, Channel Manager and Booking Engine', pillar: 'Systems', file: 'hotel-systems.md',
      tag: 'The <b>PMS</b> holds the truth about rooms; the <b>channel manager</b> keeps every sales channel in step with it.',
      code: nt.code,
      html:
        LL.svg(W.map(function (w) { return st.W(w[0], w[1], {}); }).join('')) +
        N.map(function (n) { return I(n[0], n[3], n[4], K.node(n[1], n[2]), { w: n[5], h: n[6], cls: 'thospitalit-node ' + n[7] }); }).join('') +
        I('ari', 196, 192, '', { w: 220, cls: 'card purple thospitalit-card thospitalit-ari' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>One source of truth (the PMS), one fast pipe out (the channel manager)</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'pms'), say: 'At the centre is the <b>PMS</b> (property management system): every room, reservation, guest bill and room status.', run: function (a) {
          note(a, 'If the PMS says a room is free, it is free. Every other system copies from it or writes to it.');
          st.paint(a, 'pms'); on(a, 'pms');
        }, wait: 3600 },
        { line: at('around'), say: 'Around it: the <b>front desk</b>, restaurant <b>POS</b> (charges go to the room bill), <b>door locks</b>, <b>CRM</b> and <b>accounting</b>.', run: function (a) {
          note(a, 'A dinner charged to room 512 travels POS → PMS folio; at check-out the folio goes to accounting.');
          st.paint(a, core); on(a, '');
        }, wait: 3800 },
        { line: at('h2', 'be'), say: 'The <b>booking engine</b> on the hotel’s own website sells rooms <b>direct</b>, with no commission to a middleman.', run: function (a) {
          note(a, 'It shows live rooms and rates from the PMS and takes the payment or card guarantee.');
          st.paint(a, core + ' be'); on(a, 'be');
        }, wait: 3600 },
        { line: at('ota'), say: '<b>OTAs</b> (online travel agencies) and the <b>GDS</b> used by travel agents sell the same rooms. Updating each extranet by hand does not scale.', run: function (a) {
          note(a, 'TripNest and StayGo are fictional OTAs. Real hotels connect to 5–20 channels or more.');
          st.paint(a, core + ' be ota gds'); on(a, 'ota gds');
        }, wait: 3800 },
        { line: at('cm', 'ari'), say: 'A <b>channel manager</b> links the PMS to every channel and pushes <b>ARI</b>: availability, rates and inventory.', run: function (a) {
          note(a, 'One change in the PMS reaches every channel in seconds.');
          ari(a, LEFT, RATE); st.paint(a, sell + ' ari'); on(a, 'cm');
        }, wait: 3800 },
        { line: at('cm'), say: 'A TripNest guest books one room. The booking flows to the PMS, and the new count, <b>' + (LEFT - 1) + ' left</b>, goes out to every channel.', run: function (a) {
          note(a, 'The reservation also lands in CRM (profile) and, on arrival, in the door-lock system (key card).');
          ari(a, LEFT - 1, RATE); st.paint(a, sell + ' ari'); on(a, 'ota cm pms');
          a.send(st.id('ota'), st.id('cm'), '1 booking', 'thospitalit-pk');
          a.later(700, function () { a.send(st.id('cm'), st.id('pms'), '1 booking', 'thospitalit-pk'); });
        }, wait: 4000 },
        { line: at('rms'), say: 'The <b>RMS</b> (revenue management system) sees Saturday filling fast and recommends ' + yen(RATE2) + '. The channel manager sends the new rate everywhere.', run: function (a) {
          note(a, 'Same price on every channel at the same moment: guests and OTAs both check.');
          ari(a, LEFT - 1, RATE2); st.paint(a, all + ' ari'); on(a, 'rms cm');
          a.send(st.id('rms'), st.id('pms'), yen(RATE2), 'thospitalit-pk2');
        }, wait: 4000 },
        { line: at('h3', 'race'), say: 'When sync is slow, two OTAs can sell <b>the last room</b> in the same minute. One guest arrives to find no room.', run: function (a) {
          note(a, 'Fixes: real-time two-way sync, alerts when channels and PMS disagree, a small buffer on peak nights.', 'thospitalit-bad');
          ari(a, 0, RATE2, '1'); st.paint(a, all + ' ari'); on(a, 'ota cm');
        }, wait: 4000 },
        { line: at('take'), say: 'Keep <b>one source of truth</b> (the PMS) and <b>one fast pipe out</b> (the channel manager), and connect the rest around them.', run: function (a) {
          ari(a, LEFT - 1, RATE2); st.paint(a, all + ' moral'); on(a, 'pms cm');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-systems': {
        facts: [['PMS', 'Property management system: inventory, reservations, check-in/out, folios, housekeeping, night audit.'],
          ['Channel manager', 'Middleware that pushes ARI to OTAs, GDS and the booking engine, and pulls their bookings back.'],
          ['CRS', 'Central reservation system: a chain’s shared inventory and rates across many hotels.'],
          ['GDS', 'Global distribution system: the network travel agents and corporate booking tools use.'],
          ['RMS', 'Revenue management system: forecasts demand and recommends rates and stay controls.']],
        pitfalls: ['Room-type and rate-code mapping errors in the channel manager: the wrong room sold at the wrong price.',
          'Two systems both acting as the source of truth for availability.',
          'Copying guest card data between systems instead of using tokens from the payment provider.'],
        uses: ['Cloud PMS projects replacing old on-premises systems.', 'Connecting a new OTA or a new booking engine.',
          'Building a data warehouse from PMS, POS and CRM for reporting.'],
        interview: [{ q: 'A hotel keeps getting double bookings on busy nights. Where do you look first?',
          a: 'The channel manager: sync logs and delay, room and rate mappings, channels updated by hand, and whether inventory is pooled or split. Then add alerts for mismatches and a small buffer on peak nights.' }]
      }
    });
  })();

  /* ======================= 3. OTAs vs direct booking ======================= */
  (function () {
    var st = K.stage('thospitalit-m3-');
    var I = st.I;
    var nt = K.notes('ota-vs-direct', [
      ['h1', '# One ¥20,000 Room, Three Ways to Sell It'],
      ['ota', 'OTA: 15% commission → hotel keeps ¥17,000'],
      ['dir', 'Direct: card fees + ads ≈ 8% → hotel keeps ¥18,400'],
      ['agt', 'Wholesale / travel agent: net rate 25% off → ¥15,000'],
      ['', ''],
      ['h2', '# A month: 1,000 bookings'],
      ['mix', 'OTA 60% · direct 25% · agent 15%'],
      ['cost', 'Distribution cost ¥2.95M (14.8% of room revenue)'],
      ['shift', 'Move 10 points from OTA to direct: +¥140,000 a month'],
      ['', ''],
      ['h3', '# Rules of the game'],
      ['parity', 'Rate parity: same public price on every channel'],
      ['member', 'Member rates behind a login: a fair reason to book direct'],
      ['bb', 'OTAs still bring reach (and guests who then book direct)'],
      ['', ''],
      ['take', '→ Manage the channel mix by net revenue, not by gross']
    ]);
    var at = nt.at;
    var PRICE = 20000, BOOKINGS = 1000;
    /* channels: [name, cost share, share of bookings before, after, tone] */
    var CH = [['OTA', 0.15, 0.60, 0.50, 'amber'], ['Direct', 0.08, 0.25, 0.35, 'green'], ['Travel agent', 0.25, 0.15, 0.15, 'purple']];
    var NET = CH.map(function (c) { return PRICE * (1 - c[1]); });
    var cost = function (i) { return sum(CH.map(function (c) { return Math.round(BOOKINGS * c[i]) * PRICE * c[1]; })); };
    var COST0 = cost(2), COST1 = cost(3), SAVE = COST0 - COST1, GROSS = PRICE * BOOKINGS;
    if (NET.join() !== '17000,18400,15000' || COST0 !== 2950000 || COST1 !== 2810000 || SAVE !== 140000 || GROSS !== 20e6 ||
      Math.abs(sum(CH.map(function (c) { return c[2]; })) - 1) > 1e-9 || Math.abs(sum(CH.map(function (c) { return c[3]; })) - 1) > 1e-9) throw new Error('ota-vs-direct: data');
    var SUB = ['Reach in many countries', 'Own guests, own data', 'Group and package tours'];
    var ch = function (k) {
      var c = CH[k], fee = PRICE * c[1];
      return hd(c[0]) + row('Guest pays', yen(PRICE)) + row('Cost ' + pct(c[1]), '−' + yen(fee)) + row('Hotel keeps', yen(NET[k]), 'thospitalit-sum') +
        '<div class="thospitalit-split"><i class="thospitalit-net" style="width:' + (100 - c[1] * 100) + '%"></i><i class="thospitalit-fee" style="width:' + (c[1] * 100) + '%"></i></div>' +
        '<small class="thospitalit-chsub">' + SUB[k] + '</small>';
    };
    var MX = 16, MW = 560;
    /* mix bar: segment k at the shares of column i */
    var mix = function (a, i) {
      var x = MX;
      CH.forEach(function (c, k) {
        var w = Math.round(MW * c[i]);
        st.text(a, 'x' + k, '<b>' + Math.round(BOOKINGS * c[i]) + '</b><small>' + c[0] + '</small>');
        a.css(st.id('x' + k), 'left', x + 'px'); a.css(st.id('x' + k), 'width', (w - 3) + 'px');
        x += w;
      });
    };
    var costTile = function (a, after) {
      var c = after ? COST1 : COST0;
      st.text(a, 'tc', K.tile('Distribution cost · month', m(c), pct(c / GROSS, 1) + ' of ' + m(GROSS)));
    };
    var segs = 'mcap x0 x1 x2 tc';
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'mid', id: 'ota-vs-direct', title: 'OTAs vs Direct Booking', pillar: 'Distribution', file: 'ota-vs-direct.md',
      tag: 'The same room earns a different amount on every channel: manage the mix by <b>net</b> revenue.',
      code: nt.code,
      html:
        range(3).map(function (k) { return I('c' + k, 16 + k * 260, 40, '', { w: 248, cls: 'card ' + CH[k][4] + ' thospitalit-card' }); }).join('') +
        I('mcap', MX, 212, 'Bookings this month by channel (' + K.n(BOOKINGS) + ')', { w: MW, cls: 'thospitalit-cap' }) +
        range(3).map(function (k) { return I('x' + k, MX, 236, '', { w: 100, h: 50, cls: 'thospitalit-mix ' + CH[k][4] }); }).join('') +
        I('tc', 592, 212, '', { w: 192, cls: 'thospitalit-tile red' }) +
        I('ts', 592, 212, K.tile('Saving · month', '+' + yen(SAVE), '10 points OTA → direct'), { w: 192, cls: 'thospitalit-tile green' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Manage the channel mix by net revenue, not by gross</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1'), say: 'One room, one night, <b>' + yen(PRICE) + '</b> to the guest. How much reaches the hotel depends on <b>where</b> it was booked.', run: function (a) {
          note(a, 'Each channel has a cost: commission, fees, advertising or a discounted net rate.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'note');
        }, wait: 3400 },
        { line: at('ota'), say: 'An <b>OTA</b> takes a commission, here ' + pct(CH[0][1]) + ': the hotel keeps ' + yen(NET[0]) + '. In return the OTA brings guests from all over the world.', run: function (a) {
          note(a, 'Commission levels vary by OTA, market and contract; paying more can buy better ranking.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 note');
        }, wait: 3800 },
        { line: at('dir'), say: 'A <b>direct</b> booking is not free: card fees, booking-engine fees and ads add up to about ' + pct(CH[1][1]) + '. The hotel keeps ' + yen(NET[1]) + ' and the guest relationship.', run: function (a) {
          note(a, 'Direct guests’ e-mail and preferences belong to the hotel, so it can welcome them back.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 c1 note');
        }, wait: 3800 },
        { line: at('agt'), say: '<b>Wholesalers and travel agents</b> buy at a net rate, here ' + pct(CH[2][1]) + ' below the public price, often for tours and groups.', run: function (a) {
          note(a, 'Lowest per room, but they can fill quiet periods months in advance.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 c1 c2 note');
        }, wait: 3800 },
        { line: at('h2', 'mix', 'cost'), say: 'A month of ' + K.n(BOOKINGS) + ' bookings: ' + pct(CH[0][2]) + ' OTA. The <b>distribution cost</b> is ' + m(COST0) + ', ' + pct(COST0 / GROSS, 1) + ' of room revenue.', run: function (a) {
          note(a, 'Distribution cost is often a hotel’s second-biggest cost after labour.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 2); costTile(a, false); st.paint(a, 'c0 c1 c2 ' + segs + ' note');
        }, wait: 4000 },
        { line: at('shift'), say: 'Move just <b>10 points</b> of bookings from OTA to direct and the hotel keeps <b>' + yen(SAVE) + ' more</b> every month, with no extra guests.', run: function (a) {
          note(a, 'Each booking moved saves ' + yen(NET[1] - NET[0]) + ': ' + Math.round(BOOKINGS * 0.1) + ' bookings × ' + yen(NET[1] - NET[0]) + ' = ' + yen(SAVE) + '.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); costTile(a, true); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
        }, wait: 4000 },
        { line: at('h3', 'parity', 'member'), say: 'Many OTA contracts ask for <b>rate parity</b>: the same public price everywhere. Hotels win direct guests with <b>member rates</b> and perks behind a login.', run: function (a) {
          note(a, 'Competition authorities in several countries have limited strict parity clauses; check the current contract and local rules.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
          st.mark(a, 'c0 c1 c2', 'c1', 'thospitalit-on');
        }, wait: 4200 },
        { line: at('bb'), say: 'OTAs are not the enemy. They reach guests the hotel never could, and many guests <b>find a hotel on an OTA</b>, then book on its own site.', run: function (a) {
          note(a, 'Good practice: use OTAs to fill hard nights and new markets, and earn the repeat stay directly.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
          st.mark(a, 'c0 c1 c2', 'c0', 'thospitalit-on');
        }, wait: 4000 },
        { line: at('take'), say: 'Judge every channel by what the hotel <b>keeps</b> (net revenue) and by the guests it brings back, not by the headline price.', run: function (a) {
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts moral');
          st.mark(a, 'c0 c1 c2', '', 'thospitalit-on');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ota-vs-direct': {
        facts: [['OTA', 'Online travel agency: a website or app that sells rooms from many hotels, usually for a commission.'],
          ['Merchant vs agency model', 'Merchant: the OTA takes the guest’s money and pays the hotel later. Agency: the guest pays the hotel, which pays the OTA a commission.'],
          ['Net rate', 'A discounted price sold to a wholesaler or tour operator, who adds its own margin.'],
          ['Metasearch', 'Price comparison sites that list hotel and OTA prices side by side; hotels pay per click or per booking.'],
          ['Net RevPAR', 'RevPAR after distribution costs: a fairer measure when channel mix changes.']],
        pitfalls: ['Comparing channels by gross revenue and ignoring commission and fees.',
          'Pushing direct bookings with a public discount that breaks contracts and teaches guests to wait.',
          'Cutting OTA presence so hard that low nights stay empty.'],
        uses: ['Monthly channel mix review by net revenue.', 'Building a direct-booking plan: booking engine speed, member rates, metasearch.',
          'Negotiating commission and visibility with OTAs.'],
        interview: [{ q: 'An OTA booking nets ¥17,000 and a direct one ¥18,400. Is direct always better?',
          a: 'Per booking, yes, by ¥1,400. But only if the guest would have booked anyway: OTAs bring guests the hotel cannot reach, and fill low nights. Judge by net revenue, total volume and repeat value together.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
