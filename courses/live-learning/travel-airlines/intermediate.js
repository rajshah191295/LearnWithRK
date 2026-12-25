/* Travel & Airlines track: Intermediate lessons (level 'mid'): the life of a booking, the airline systems map and the KPIs an airline runs on.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + intermediate.css (prefix tvl-). */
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

  /* ======================= 1. Life of a booking ======================= */
  var N1 = notes('ta-pnr-life', [
    ['h', '# A booking is a PNR'],
    ['name', 'Name: who travels (record locator: 6 characters)'],
    ['seg', 'Itinerary: flight, date, class, status (HK = confirmed)'],
    ['ctc', 'Contact and ticketing time limit (TKTL)'],
    ['b1', ''],
    ['h2', '# Ticket and payment'],
    ['tkt', 'E-ticket: 13 digits; one coupon per flight'],
    ['emd', 'EMD: extras such as seats and bags'],
    ['b2', ''],
    ['h3', '# Day of travel'],
    ['ci', 'Check-in (DCS): seat, bags, boarding pass'],
    ['brd', 'Boarding scan: coupon status → boarded → flown'],
    ['acc', 'Revenue is earned only when the coupon is flown']
  ]);
  /* fictional booking: round trip in class K (fare from the core lesson), plus a paid seat */
  var P_FARE = 17000, P_COUPONS = 2, P_SEAT = 1000;
  var P_TKT = P_FARE * P_COUPONS, P_ALL = P_TKT + P_SEAT;
  var P_EARN = P_FARE + P_SEAT, P_LEFT = P_ALL - P_EARN;
  var P_TNO = '999-2400118735';
  if (P_TKT !== 34000 || P_ALL !== 35000 || P_EARN !== 18000 || P_LEFT !== 17000 || P_TNO.replace('-', '').length !== 13) throw new Error('ta-pnr-life: data drifted');
  var kp = kit('p');
  var P_LN = [
    '1.TANAKA/HANAMI MS',
    '2 ZZ 101 K 14MAR HNDCTS HK1 0900 1035',
    '3 ZZ 108 K 17MAR CTSHND HK1 1800 1935',
    'CTCE HANAMI.T//EXAMPLE.JP',
    'TKTL 10MAR',
    'SSR SEAT 12A · EMD 999-8800042216'
  ];
  var P_FA = 'FA ' + P_TNO + ' · ' + yen(P_TKT);
  var P_ST = ['Booked', 'Ticketed', 'Checked in', 'Boarded', 'Flown'];
  var P_CST = ['Not ticketed', 'Open for use', 'Checked in', 'Boarded', 'Flown'];
  var P_SX = function (k) { return 20 + 154 * k; };
  var pStrip = P_ST.map(function (s, k) {
    return kp.box('s' + k, P_SX(k), 300, '<b>' + s + '</b><small>' + ['PNR', 'Payment', 'DCS', 'Gate scan', 'Accounting'][k] + '</small>', { w: 142, h: 54, cls: 'tvl-node ' + ['gray', 'blue', 'purple', 'amber', 'green'][k] });
  }).join('');
  var P_ALLS = 's0 s1 s2 s3 s4';
  var pLines = P_LN.map(function (t, k) { return kp.box('l' + k, 32, 58 + 28 * k, t, { w: 386, cls: 'tvl-ln' }); }).join('');
  var pCoupon = function (k, flt) { return kp.box('c' + k, 450, 20 + 78 * k, hd(f('Coupon {0} · {1}', k + 1, flt)) + fld('Status', P_CST[0]), { w: 330, cls: 'card ' + (k ? 'gray' : 'blue') + ' tvl-card' }); };
  var pMoney = function (a, un, ea) { a.text(kp.id('m'), hd('Revenue accounting') + fld('Unearned (sold, not flown)', yen(un)) + fld('Earned revenue', yen(ea))); };
  var pState = function (a, o) {
    a.text(kp.id('l4'), o.tk ? P_FA : P_LN[4]);
    kp.mark(a, 'l4', o.tk ? 'l4' : '', 'tvl-on');
    a.text(kp.id('c0'), hd(f('Coupon {0} · {1}', 1, 'ZZ 101 HND–CTS')) + fld('Status', P_CST[o.c1]));
    a.text(kp.id('c1'), hd(f('Coupon {0} · {1}', 2, 'ZZ 108 CTS–HND')) + fld('Status', P_CST[o.tk ? 1 : 0]));
    pMoney(a, o.un, o.ea);
    kp.mark(a, P_ALLS, 's' + o.st, 'tvl-on');
  };
  S.push({
    level: 'mid', id: 'ta-pnr-life', title: 'Life of a Booking: PNR to Flown Coupon', pillar: 'Processes', file: 'pnr-life.md',
    tag: 'A booking moves from <b>promise</b> (PNR) to <b>payment</b> (ticket) to <b>revenue</b> (flown coupon).',
    code: N1.code,
    html:
      kp.box('term', 20, 16, hd('PNR Q7XK2M · Hoshi Air'), { w: 410, h: 236, cls: 'card gray tvl-card tvl-term' }) +
      pLines + pCoupon(0, 'ZZ 101 HND–CTS') + pCoupon(1, 'ZZ 108 CTS–HND') +
      kp.box('m', 450, 176, hd('Revenue accounting'), { w: 330, cls: 'card green tvl-card' }) +
      pStrip +
      kp.moral('PNR = promise · ticket = payment · flown coupon = revenue'),
    steps: [
      { line: N1.at('h', 'name'), say: 'A booking starts as a <b>PNR</b> (passenger name record) in the airline’s reservation system. It gets a 6-character <b>record locator</b>, here Q7XK2M.', run: function (a) {
        kp.paint(a, 'term l0 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 });
      }, wait: 3800 },
      { line: N1.at('seg'), say: 'The itinerary has one line per flight: flight, class <b>K</b>, date, airports and status <b>HK</b> (holding confirmed). The inventory system has taken one K seat on each flight.', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 });
      }, wait: 4000 },
      { line: N1.at('ctc'), say: 'A contact and a <b>ticketing time limit</b> complete the PNR. Until it is paid, the booking is only a promise: if the time limit passes, the seats go back on sale.', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 }); a.flash(kp.id('l4'));
      }, wait: 4000 },
      { line: N1.at('h2', 'tkt'), say: f('Payment issues an <b>e-ticket</b>: a 13-digit number whose first 3 digits name the airline. It holds <b>one coupon per flight</b>, both now “open for use”. The {0} is not revenue yet.', yen(P_TKT)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 1, un: P_TKT, ea: 0, st: 1 });
      }, wait: 4200 },
      { line: N1.at('emd'), say: f('Hanami adds seat 12A for {0}. Extras are sold on an <b>EMD</b> (electronic miscellaneous document), linked to the ticket. Unearned money: <b>{1}</b>.', yen(P_SEAT), yen(P_ALL)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 1, un: P_ALL, ea: 0, st: 1 }); a.flash(kp.id('l5'));
      }, wait: 4000 },
      { line: N1.at('h3', 'ci'), say: 'On the day, the <b>departure control system (DCS)</b> checks her in: seat confirmed, bag tagged, boarding pass issued. Coupon 1 becomes “checked in”.', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 2, un: P_ALL, ea: 0, st: 2 });
      }, wait: 4000 },
      { line: N1.at('brd'), say: 'At the gate the boarding pass is scanned: coupon 1 is <b>boarded</b>. The DCS now knows exactly who is on board for the load sheet and the door can close.', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 3, un: P_ALL, ea: 0, st: 3 }); a.flash(kp.id('c0'));
      }, wait: 4000 },
      { line: N1.at('acc'), say: f('After departure the coupon is <b>flown</b>, and revenue accounting moves <b>{0}</b> (fare + seat) to earned revenue. The return coupon, {1}, stays unearned until she flies home.', yen(P_EARN), yen(P_LEFT)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 4, un: P_LEFT, ea: P_EARN, st: 4 }); a.flash(kp.id('m'));
      }, wait: 4400 },
      { line: N1.at('h', 'tkt', 'acc'), say: 'Three records, three questions: the PNR says <b>who and which seat</b>, the ticket says <b>paid</b>, and the flown coupon says <b>earned</b>. Many airline IT bugs live in the gaps between them.', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m moral ' + P_ALLS); pState(a, { tk: 1, c1: 4, un: P_LEFT, ea: P_EARN, st: 4 });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Airline systems map ======================= */
  var N2 = notes('ta-systems-map', [
    ['h', '# Where bookings come from'],
    ['chan', 'Website and app · agencies via GDS · agencies via NDC API'],
    ['b1', ''],
    ['h2', '# The PSS: the heart'],
    ['pss', 'Reservations (PNR, tickets) · inventory · departure control'],
    ['shop', 'Shopping: fares + availability; revenue management sets limits'],
    ['book', 'Booking: PNR, payment, ticket'],
    ['ndc', 'GDS sells filed fares; NDC lets the airline send rich offers'],
    ['b2', ''],
    ['h3', '# After the booking'],
    ['dcs', 'DCS sends passenger and bag counts to operations'],
    ['acc', 'Flown coupons feed revenue accounting and loyalty'],
    ['data', 'A data platform feeds forecasts back to revenue management']
  ]);
  var Y_SEARCH = 2000000, Y_BOOK = 4000, Y_L2B = Y_SEARCH / Y_BOOK;
  if (Y_L2B !== 500) throw new Error('ta-systems-map: data drifted');
  var ks = kit('s');
  var sNode = function (k, x, y, w, h, ico, title, sub, tone) {
    return ks.box(k, x, y, (ico ? '<span class="tvl-ico">' + ico + '</span>' : '') + '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'tvl-node ' + tone });
  };
  var S_W = [
    ['w0', 'M 150 67 L 320 78'], ['w1', 'M 150 147 L 172 147'], ['w2', 'M 278 140 L 320 88'], ['w3', 'M 150 222 L 320 98'],
    ['w4', 'M 600 50 L 520 150'], ['w5', 'M 600 108 L 520 82'], ['w6', 'M 600 168 L 520 92'], ['w7', 'M 520 226 L 600 228'],
    ['w8', 'M 420 250 L 420 300'], ['w9', 'M 520 244 L 690 300'], ['w10', 'M 690 354 L 690 372 L 150 372 L 150 354']
  ];
  var S_CH = 'web ota gds api', S_PSS = 'zone zl res inv dcs';
  S.push({
    level: 'mid', id: 'ta-systems-map', title: 'The Airline Systems Map', pillar: 'Systems', file: 'systems-map.md',
    tag: 'Every airline system plugs into one heart, the <b>PSS</b>: most IT projects are about the joins between them.',
    code: N2.code,
    html: svg(S_W.map(function (w) { return ks.wire(w[0], w[1], { marker: 'fill' }); }).join('')) +
      sNode('web', 20, 40, 130, 54, '💻', 'Website & app', 'Direct', 'blue') +
      sNode('ota', 20, 120, 130, 54, '🧳', 'Agencies', 'via GDS', 'amber') +
      sNode('api', 20, 200, 130, 54, '🔌', 'Agencies', 'via NDC API', 'amber') +
      sNode('gds', 172, 120, 106, 54, '🔀', 'GDS', 'Network', 'purple') +
      ks.box('zone', 300, 20, '', { w: 240, h: 254, cls: 'tvl-zone' }) +
      ks.box('zl', 312, 28, 'PSS · passenger service system', { w: 220, cls: 'tvl-zl' }) +
      sNode('res', 320, 54, 200, 56, '', 'Reservations', 'PNRs · tickets · EMDs', 'blue') +
      sNode('inv', 320, 124, 200, 56, '', 'Inventory', 'Seats per flight and class', 'blue') +
      sNode('dcs', 320, 194, 200, 56, '', 'Departure control', 'Check-in · boarding · load', 'blue') +
      sNode('rm', 600, 24, 180, 50, '', 'Revenue management', 'Forecasts · limits', 'green') +
      sNode('far', 600, 84, 180, 50, '', 'Fares & pricing', 'Filed fares · rules', 'green') +
      sNode('pay', 600, 144, 180, 50, '', 'Payments', 'Cards · fraud checks', 'red') +
      sNode('loy', 600, 204, 180, 50, '', 'Loyalty', 'Miles · tiers', 'purple') +
      sNode('ops', 300, 300, 240, 54, '', 'Operations', 'Flights · crew · load sheet', 'gray') +
      sNode('acc', 600, 300, 180, 54, '', 'Revenue accounting', 'Flown coupons', 'green') +
      sNode('dat', 20, 300, 260, 54, '', 'Data platform', 'Bookings · flown · ops data', 'purple') +
      ks.box('l2b', 20, 262, f('{0} searches → {1} bookings ({2} : 1)', num(Y_SEARCH), num(Y_BOOK), Y_L2B), { w: 270, cls: 'tvl-tag green' }) +
      ks.box('fb', 20, 262, '↺ forecasts back to revenue management', { w: 270, cls: 'tvl-tag purple' }) +
      ks.moral('The PSS is the heart: projects live in the joins'),
    steps: [
      { line: N2.at('h', 'chan'), say: 'Bookings arrive through three kinds of channel: the airline’s own <b>website and app</b>, agencies through a <b>GDS</b>, and agencies connected directly by an <b>NDC API</b>.', run: function (a) {
        ks.paint(a, S_CH); ks.wires(a, 'w1'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('h2', 'pss'), say: 'They all reach the <b>PSS</b> (passenger service system): <b>reservations</b> keeps PNRs and tickets, <b>inventory</b> counts seats per class, and <b>departure control</b> runs the airport.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS); ks.wires(a, 'w0 w1 w2 w3'); ks.mark(a, 'res inv dcs', 'res inv dcs', 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('shop'), say: f('A search combines <b>fares</b> with <b>availability</b>, and <b>revenue management</b> sets how many seats each class may sell. Searches far outnumber bookings: here <b>{0} : 1</b>, so results often come from caches.', Y_L2B), run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far l2b'); ks.wires(a, 'w0 w1 w2 w3 w4 w5'); ks.mark(a, 'res inv dcs', 'inv', 'tvl-on');
        a.send(ks.id('web'), ks.id('res'), 'Search');
      }, wait: 4400 },
      { line: N2.at('book'), say: 'A booking creates the PNR, sends the card to <b>payments</b> (with fraud checks) and issues the ticket. One click touches four systems.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); ks.mark(a, 'res inv dcs', 'res', 'tvl-on');
        a.send(ks.id('pay'), ks.id('res'), 'Paid');
      }, wait: 4000 },
      { line: N2.at('ndc'), say: 'A GDS shows the airline’s <b>filed fares</b> and availability in a standard format. With <b>NDC</b> (an IATA messaging standard) the airline builds the offer itself: bundles, seat maps and pictures.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
        a.flash(ks.id('gds')); a.flash(ks.id('api'));
      }, wait: 4400 },
      { line: N2.at('h3', 'dcs'), say: 'On the day, <b>departure control</b> checks passengers in and boards them, and sends passenger and bag counts to <b>operations</b> for the load sheet (weight and balance).', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w8'); ks.mark(a, 'res inv dcs', 'dcs', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('acc'), say: 'After the flight, flown coupons go to <b>revenue accounting</b>, which earns the revenue and settles with agencies and partners, and to <b>loyalty</b>, which credits miles.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9'); ks.mark(a, 'res inv dcs', 'dcs', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('data'), say: 'A <b>data platform</b> collects bookings, flown data and operations data, and feeds demand forecasts back to revenue management. The loop closes.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy dat fb'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
        a.flash(ks.id('rm'));
      }, wait: 4000 },
      { line: N2.at('pss', 'data'), say: 'Most airline IT work is in the <b>joins</b>: a schedule change, a refund or a new channel must flow through every box without losing a passenger or a yen.', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy dat fb moral'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10'); ks.mark(a, 'res inv dcs', 'res inv dcs', 'tvl-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Airline KPIs ======================= */
  var N3 = notes('ta-airline-kpis', [
    ['h', '# One week of Hoshi Air domestic flights'],
    ['otp', 'On-time performance = on time (≤ 15 min) ÷ operated'],
    ['cf', 'Completion factor = operated ÷ scheduled'],
    ['bag', 'Mishandled bags per 1,000 passengers'],
    ['b1', ''],
    ['h2', '# Commercial'],
    ['lf', 'Load factor = RPK ÷ ASK · yield = passenger revenue ÷ RPK'],
    ['rask', 'RASK = all revenue ÷ ASK · ancillary per passenger'],
    ['b2', ''],
    ['h3', '# Cost and result'],
    ['cask', 'CASK, and CASK excluding fuel'],
    ['mgn', 'Margin = (RASK − CASK) ÷ RASK'],
    ['pair', 'Read KPIs in pairs: one alone can be gamed']
  ]);
  var K = { sch: 840, opr: 834, ontime: 717, pax: 168000, bags: 210, ask: 120e6, rpk: 99.6e6, prev: 1743e6, anc: 168e6, oth: 9e6, cost: 1800e6, fuel: 540e6, extra: 10 };
  var K_REV = K.prev + K.anc + K.oth;
  var K_OTP = (100 * K.ontime / K.opr).toFixed(1), K_CF = (100 * K.opr / K.sch).toFixed(1), K_BAG = (1000 * K.bags / K.pax).toFixed(2);
  var K_LF = (100 * K.rpk / K.ask).toFixed(1), K_YLD = (K.prev / K.rpk).toFixed(1), K_RASK = (K_REV / K.ask).toFixed(1), K_ANC = K.anc / K.pax;
  var K_CASK = (K.cost / K.ask).toFixed(1), K_CXF = ((K.cost - K.fuel) / K.ask).toFixed(1), K_FUEL = Math.round(100 * K.fuel / K.cost);
  var K_MGN = (100 * (K_REV - K.cost) / K_REV).toFixed(1);
  var K_OTP2 = (100 * K.ontime / (K.opr - K.extra)).toFixed(1), K_CF2 = (100 * (K.opr - K.extra) / K.sch).toFixed(1);
  if (K_REV !== 1920e6 || K_OTP !== '86.0' || K_CF !== '99.3' || K_BAG !== '1.25' || K_LF !== '83.0' || K_YLD !== '17.5' || K_RASK !== '16.0' ||
      K_ANC !== 1000 || K_CASK !== '15.0' || K_CXF !== '10.5' || K_FUEL !== 30 || K_MGN !== '6.3' || K_OTP2 !== '87.0' || K_CF2 !== '98.1') throw new Error('ta-airline-kpis: data drifted');
  var kk = kit('k');
  var M = function (n) { return '¥' + num(n / 1e6) + ' M'; };
  var KX = [20, 215, 410, 605], KY = [44, 142, 240];
  var tile = function (k, c, r, name, val, form, tone) {
    return kk.box(k, KX[c], KY[r], hd(name) + '<div class="tvl-kv">' + val + '</div><div class="tvl-kf">' + form + '</div>', { w: 175, style: 'min-height:88px', cls: 'card ' + tone + ' tvl-card tvl-tile' });
  };
  var K_T = 'otp cf bag lf yld rask anc cask cxf mgn';
  S.push({
    level: 'mid', id: 'ta-airline-kpis', title: 'Airline KPIs: One Week in Numbers', pillar: 'KPIs', file: 'airline-kpis.md',
    tag: 'Airlines run on a short list of <b>KPIs</b>: operations, customer, commercial and cost, always read in pairs.',
    code: N3.code,
    html:
      kk.box('head', 20, 6, f('Hoshi Air · one week · {0} flights scheduled · {1} passengers', K.sch, num(K.pax)), { w: 760, cls: 'tvl-tag gray' }) +
      tile('otp', 0, 0, 'On-time performance', K_OTP + '%', f('{0} ÷ {1} within 15 min', K.ontime, K.opr), 'blue') +
      tile('cf', 1, 0, 'Completion factor', K_CF + '%', f('{0} ÷ {1} flights', K.opr, K.sch), 'blue') +
      tile('bag', 2, 0, 'Mishandled bags', K_BAG, f('{0} per {1} pax × 1,000', K.bags, num(K.pax)), 'blue') +
      tile('lf', 3, 0, 'Load factor', K_LF + '%', 'RPK 99.6 M ÷ ASK 120 M', 'green') +
      tile('yld', 0, 1, 'Yield', '¥' + K_YLD, f('pax revenue {0} ÷ RPK', M(K.prev)), 'green') +
      tile('rask', 1, 1, 'RASK', '¥' + K_RASK, f('all revenue {0} ÷ ASK', M(K_REV)), 'green') +
      tile('anc', 2, 1, 'Ancillary per pax', yen(K_ANC), f('{0} ÷ {1} pax', M(K.anc), num(K.pax)), 'green') +
      tile('cask', 3, 1, 'CASK', '¥' + K_CASK, f('cost {0} ÷ ASK', M(K.cost)), 'red') +
      tile('cxf', 0, 2, 'CASK ex-fuel', '¥' + K_CXF, f('fuel is {0}% of cost', K_FUEL), 'red') +
      tile('mgn', 1, 2, 'Operating margin', K_MGN + '%', f('(¥{0} − ¥{1}) ÷ ¥{0}', K_RASK, K_CASK), 'purple') +
      kk.box('trap', 410, 240, hd('Trap: cancel 10 late flights') + fld('On-time', K_OTP + '% → ' + K_OTP2 + '%') + fld('Completion', K_CF + '% → ' + K_CF2 + '%'), { w: 370, cls: 'card red tvl-card' }) +
      kk.moral('Read KPIs in pairs: one number alone can be gamed'),
    steps: [
      { line: N3.at('h'), say: f('One week of Hoshi Air’s domestic network: <b>{0} flights</b> scheduled and <b>{1} passengers</b>. Every tile on this board is computed from that week.', K.sch, num(K.pax)), run: function (a) {
        kk.paint(a, 'head'); kk.mark(a, K_T, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('otp'), say: f('<b>On-time performance</b>: flights arriving within <b>15 minutes</b> of schedule, divided by flights operated. {0} of {1} = <b>{2}%</b>.', K.ontime, K.opr, K_OTP), run: function (a) {
        kk.paint(a, 'head otp'); kk.mark(a, K_T, 'otp', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('cf'), say: f('<b>Completion factor</b>: flights operated ÷ scheduled = <b>{0}%</b>. {1} flights were cancelled, and cancelled flights do not count in on-time performance at all.', K_CF, K.sch - K.opr), run: function (a) {
        kk.paint(a, 'head otp cf'); kk.mark(a, K_T, 'cf', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('bag'), say: f('<b>Mishandled bags</b> (late, lost or damaged) per 1,000 passengers: {0} bags for {1} passengers = <b>{2}</b>.', K.bags, num(K.pax), K_BAG), run: function (a) {
        kk.paint(a, 'head otp cf bag'); kk.mark(a, K_T, 'bag', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('h2', 'lf'), say: f('Commercial: <b>load factor {0}%</b> says how full the planes were; <b>yield ¥{1}</b> per passenger-km says at what price. One without the other tells you little.', K_LF, K_YLD), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld'); kk.mark(a, K_T, 'lf yld', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('rask'), say: f('<b>RASK ¥{0}</b> counts all revenue, including <b>ancillaries</b> (bags, seats, upgrades) at {1} per passenger and cargo, spread over every seat-km.', K_RASK, yen(K_ANC)), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld rask anc'); kk.mark(a, K_T, 'rask anc', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('h3', 'cask'), say: f('<b>CASK</b> is ¥{0}. Fuel is {1}% of cost and swings with oil prices and the yen, so analysts also watch <b>CASK ex-fuel</b> (¥{2}) to judge cost control.', K_CASK, K_FUEL, K_CXF), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld rask anc cask cxf'); kk.mark(a, K_T, 'cask cxf', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('mgn'), say: f('<b>Operating margin</b> = (RASK − CASK) ÷ RASK = <b>{0}%</b>. A one-yen gap per seat-km is the whole profit of the week.', K_MGN), run: function (a) {
        kk.paint(a, 'head ' + K_T); kk.mark(a, K_T, 'mgn', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('pair'), say: f('Why pairs? Cancel {0} late flights and on-time performance <b>rises</b> to {1}% while completion falls to {2}%. Read OTP with completion, load factor with yield.', K.extra, K_OTP2, K_CF2), run: function (a) {
        kk.paint(a, 'head ' + K_T + ' trap moral'); kk.mark(a, K_T, 'otp cf', 'tvl-on');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-pnr-life': {
      facts: [['PNR', 'Passenger name record: names, itinerary, contact, ticketing data'], ['Record locator', 'Short code (6 characters) that finds the PNR'], ['E-ticket', '13-digit document; the first 3 digits are the airline’s ticketing code'], ['Coupon', 'One per flight; status open → checked in → boarded → flown'], ['EMD', 'Electronic miscellaneous document for extras: seats, bags, fees']],
      pitfalls: ['Treating a PNR as paid: without a ticket it is only a reservation.', 'Booking revenue at sale: it is earned when the coupon is flown.', 'Changing the PNR but not reissuing the ticket, so the two disagree.'],
      uses: ['Agents and call centres read and edit PNRs all day.', 'Revenue accounting matches flown coupons to tickets to earn revenue.', 'Customer apps show trip status from PNR and coupon data.'],
      interview: [{ q: 'A customer has a confirmed seat but the gate says she has no valid ticket. What could be wrong?', a: 'The PNR shows HK, but the ticket was never issued, was voided, or its coupon does not match the flight after a change (no reissue). Check the ticket and coupon status, not only the PNR.' }]
    },
    'ta-systems-map': {
      facts: [['PSS', 'Passenger service system: reservations, inventory, departure control'], ['GDS', 'Global distribution system connecting airlines to agencies'], ['NDC', 'IATA New Distribution Capability: XML/API standard for airline offers and orders'], ['DCS', 'Departure control: check-in, boarding, load control'], ['Look-to-book', 'Searches per booking; high ratios drive caching']],
      pitfalls: ['Underestimating integration: a new channel touches inventory, payments, tickets and accounting.', 'Sending every search to the PSS instead of caching.', 'Forgetting schedule changes, which must flow to PNRs, tickets and partners.'],
      uses: ['Architects draw this map before any airline IT project.', 'PSS migrations (moving to a new host) are among the riskiest airline projects.', 'Data teams join bookings, flown and ops data for forecasts and reports.'],
      interview: [{ q: 'What is the hardest part of adding a new sales channel?', a: 'Not shopping but servicing: changes, refunds, schedule changes and accounting must work for orders from the new channel, and every system in the chain must agree.' }]
    },
    'ta-airline-kpis': {
      facts: [['OTP', 'On-time performance, usually arrival within 15 minutes of schedule'], ['Completion factor', 'Share of scheduled flights actually operated'], ['Mishandled bags', 'Late, lost, damaged or pilfered bags per 1,000 passengers'], ['CASK ex-fuel', 'Unit cost without fuel, to compare cost control'], ['Ancillary revenue', 'Bags, seats, upgrades, onboard sales and fees']],
      pitfalls: ['Reporting OTP without the completion factor.', 'Comparing CASK across airlines with very different stage lengths.', 'Mixing departure and arrival on-time definitions in one report.'],
      uses: ['The operations control centre watches OTP and completion live.', 'Boards and investors track RASK, CASK and margin each quarter.', 'Customer teams follow bag and complaint rates.'],
      interview: [{ q: 'OTP improved from 84% to 88% this month. What else would you check?', a: 'The completion factor (were late flights cancelled?), whether the schedule was padded with longer block times, and the weather or traffic baseline. A real improvement shows up with stable completion and block times.' }]
    }
  });
})();
