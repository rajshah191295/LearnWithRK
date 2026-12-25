/* Travel & Airlines track: Foundations lessons (level 'core'): the unit economics of one flight, who earns
 * what on a ticket, and how booking classes and fare rules turn one seat into many products.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css (prefix tvl-). */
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

  /* ======================= 1. Seats, kilometres and yield ======================= */
  var N1 = notes('ta-unit-math', [
    ['h', '# One flight, measured per seat-km'],
    ['ask', 'ASK = seats × km flown (what we produce)'],
    ['rpk', 'RPK = paying passengers × km (what we sell)'],
    ['lf', 'Load factor = RPK ÷ ASK'],
    ['b1', ''],
    ['h2', '# Money per kilometre'],
    ['yld', 'Yield = passenger revenue ÷ RPK'],
    ['rask', 'RASK = revenue ÷ ASK (every seat, sold or empty)'],
    ['cask', 'CASK = operating cost ÷ ASK'],
    ['b2', ''],
    ['h3', '# The break-even test'],
    ['pnl', 'Profit = (RASK − CASK) × ASK'],
    ['be', 'Break-even load factor = CASK ÷ yield'],
    ['cut', 'A fare cut raises the break-even load factor']
  ]);
  /* Hoshi Air flight ZZ 101, Haneda -> New Chitose (Sapporo), one departure */
  var U_SEATS = 180, U_KM = 820, U_PAX = 153, U_FARE = 16400, U_CASK = 15, U_CUT = 0.9;
  var U_ASK = U_SEATS * U_KM, U_RPK = U_PAX * U_KM, U_LF = (100 * U_RPK / U_ASK).toFixed(1);
  var U_REV = U_PAX * U_FARE, U_YLD = U_REV / U_RPK, U_RASK = U_REV / U_ASK, U_COST = U_ASK * U_CASK, U_PROFIT = U_REV - U_COST;
  var U_BE = 100 * U_CASK / U_YLD, U_BEPAX = U_SEATS * U_BE / 100;
  var U_YLD2 = U_YLD * U_CUT, U_BE2 = (100 * U_CASK / U_YLD2).toFixed(1), U_BEPAX2 = Math.round(U_SEATS * U_CASK / U_YLD2);
  var U_PROFIT2 = U_PAX * U_FARE * U_CUT - U_COST;
  if (U_ASK !== 147600 || U_RPK !== 125460 || U_LF !== '85.0' || U_REV !== 2509200 || U_YLD !== 20 || U_RASK !== 17 ||
      U_COST !== 2214000 || U_PROFIT !== 295200 || U_BE !== 75 || U_BEPAX !== 135 || (U_PAX - U_BEPAX) * U_FARE !== U_PROFIT ||
      U_BE2 !== '83.3' || U_BEPAX2 !== 150 || Math.round(U_PROFIT2) !== 44280) throw new Error('ta-unit-math: data drifted');
  var ku = kit('u');
  var seatGrid = '<div class="tvl-seats">' + new Array(U_SEATS + 1).join('<i></i>') + '</div>';
  var U_PX = 1 / 10500;   /* bar scale: px per yen */
  var met = function (k, y, label, val, tone) {
    return ku.box(k, 370, y, fld(label, val), { w: 410, cls: 'card ' + tone + ' tvl-met tvl-card' });
  };
  var U_M = 'm0 m1 m2 m3 m4 m5 m6';
  var uYield = function (cut) { return '¥' + (cut ? U_YLD2 : U_YLD).toFixed(1) + ' / RPK'; };
  var uBe = function (cut) { return cut ? f('{0}% = {1} pax', U_BE2, U_BEPAX2) : f('{0}% = {1} pax', U_BE, U_BEPAX); };
  var uState = function (a, cut, cls) {
    a.text(ku.id('m3'), fld('Yield = revenue ÷ RPK', uYield(cut)));
    a.text(ku.id('m6'), fld('Break-even LF = CASK ÷ yield', uBe(cut)));
    ku.mark(a, 'map', cls.indexOf('sold') >= 0 ? 'map' : '', 'tvl-sold');
    ku.mark(a, 'map', cls.indexOf('be1') >= 0 ? 'map' : '', 'tvl-be');
    ku.mark(a, 'map', cls.indexOf('be2') >= 0 ? 'map' : '', 'tvl-be2');
  };
  S.push({
    level: 'core', id: 'ta-unit-math', title: 'Seats, Kilometres and Yield', pillar: 'Economics', file: 'unit-math.md',
    tag: 'Airlines sell <b>seat-kilometres</b>: profit is the gap between what each one earns and what it costs.',
    code: N1.code,
    html:
      ku.box('plane', 20, 24, '<b>✈ Hoshi Air ZZ 101</b> · Haneda → Sapporo · ' + U_KM + ' km · ' + U_SEATS + ' seats', { w: 330, cls: 'tvl-tag blue' }) +
      ku.box('map', 20, 66, hd('Seat map (front → back)') + seatGrid +
        '<div class="tvl-legend">' + f('{0} seats in {1} rows', U_SEATS, U_SEATS / 6) + '</div>', { w: 330, cls: 'card gray tvl-card' }) +
      ku.box('rl', 20, 214, 'Revenue', { w: 80, cls: 'tvl-lab tvl-r' }) +
      ku.box('rb', 108, 208, yen(U_REV), { w: Math.round(U_REV * U_PX), h: 28, cls: 'tvl-bar blue' }) +
      ku.box('cl', 20, 254, 'Cost', { w: 80, cls: 'tvl-lab tvl-r' }) +
      ku.box('cb', 108, 248, yen(U_COST), { w: Math.round(U_COST * U_PX), h: 28, cls: 'tvl-bar red' }) +
      ku.box('pt', 20, 296, f('Profit = ({0} − {1}) × {2} = <b>{3}</b>', '¥' + U_RASK, '¥' + U_CASK, num(U_ASK), yen(U_PROFIT)), { w: 330, cls: 'tvl-tag green' }) +
      ku.box('bt', 20, 340, f('Seats {0}–{1} are the profit: {2} × {3} = <b>{4}</b>', U_BEPAX + 1, U_PAX, U_PAX - U_BEPAX, yen(U_FARE), yen(U_PROFIT)), { w: 330, cls: 'tvl-tag green' }) +
      ku.box('ct', 20, 296, f('Fares −10%: break-even <b>{0}%</b> ({1} pax), profit only <b>{2}</b>', U_BE2, U_BEPAX2, yen(U_PROFIT2)), { w: 330, cls: 'tvl-tag red' }) +
      met('m0', 24, 'ASK = seats × km', num(U_ASK), 'blue') +
      met('m1', 72, 'RPK = passengers × km', num(U_RPK), 'blue') +
      met('m2', 120, 'Load factor = RPK ÷ ASK', U_LF + '%', 'purple') +
      met('m3', 168, 'Yield = revenue ÷ RPK', uYield(false), 'green') +
      met('m4', 216, 'RASK = revenue ÷ ASK', '¥' + U_RASK.toFixed(1) + ' / ASK', 'green') +
      met('m5', 264, 'CASK = cost ÷ ASK', '¥' + U_CASK.toFixed(1) + ' / ASK', 'red') +
      met('m6', 312, 'Break-even LF = CASK ÷ yield', uBe(false), 'amber') +
      ku.moral('Airlines live on the gap between RASK and CASK'),
    steps: [
      { line: N1.at('h', 'ask'), say: f('Hoshi Air (fictional) flies <b>{0} seats</b> for <b>{1} km</b>. That produces <b>{2} ASK</b>: available seat-kilometres, the airline’s unit of output.', U_SEATS, U_KM, num(U_ASK)), run: function (a) {
        ku.paint(a, 'plane map m0'); uState(a, false, '');
      }, wait: 4000 },
      { line: N1.at('rpk'), say: f('<b>{0} passengers</b> paid to fly the {1} km: <b>{2} RPK</b>, revenue passenger-kilometres. An empty seat produces ASK but no RPK.', U_PAX, U_KM, num(U_RPK)), run: function (a) {
        ku.paint(a, 'plane map m0 m1'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('lf'), say: f('<b>Load factor</b> = RPK ÷ ASK = <b>{0}%</b>. It is the share of produced seat-km that was sold.', U_LF), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2'); uState(a, false, 'sold'); a.flash(ku.id('m2'));
      }, wait: 3400 },
      { line: N1.at('h2', 'yld'), say: f('Each passenger paid {0} on average, so revenue is <b>{1}</b>. <b>Yield</b> = revenue ÷ RPK = <b>¥{2}</b> per passenger-km.', yen(U_FARE), yen(U_REV), U_YLD.toFixed(1)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 rl rb'); uState(a, false, 'sold');
      }, wait: 4000 },
      { line: N1.at('rask'), say: f('<b>RASK</b> spreads the same revenue over every seat-km, sold or empty: <b>¥{0}</b>. It combines yield and load factor in one number.', U_RASK.toFixed(1)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 rl rb'); uState(a, false, 'sold'); a.flash(ku.id('m4'));
      }, wait: 3800 },
      { line: N1.at('cask'), say: f('Fuel, crew, aircraft, airport fees and overheads cost <b>¥{0} per ASK</b> (<b>CASK</b>), so the flight costs <b>{1}</b>.', U_CASK, yen(U_COST)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 rl rb cl cb'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('h3', 'pnl'), say: f('Profit = (RASK − CASK) × ASK = (¥{0} − ¥{1}) × {2} = <b>{3}</b>.', U_RASK, U_CASK, num(U_ASK), yen(U_PROFIT)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 rl rb cl cb pt'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('be'), say: f('<b>Break-even load factor</b> = CASK ÷ yield = <b>{0}%</b>, or {1} passengers. Only the last <b>{2} seats</b> sold make the profit.', U_BE, U_BEPAX, U_PAX - U_BEPAX), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 m6 rl rb cl cb bt'); uState(a, false, 'be1'); a.flash(ku.id('m6'));
      }, wait: 4200 },
      { line: N1.at('cut'), say: f('Cut fares by 10% to fill seats and yield falls to ¥{0}: break-even jumps to <b>{1}%</b> ({2} pax). The same {3} passengers now earn only <b>{4}</b>.', U_YLD2.toFixed(1), U_BE2, U_BEPAX2, U_PAX, yen(U_PROFIT2)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 m6 ct moral'); uState(a, true, 'be2'); a.flash(ku.id('m6'));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Who earns what on a ticket ======================= */
  var N2 = notes('ta-ticket-split', [
    ['h', '# One ticket, sold through an OTA'],
    ['chain', 'Traveller → OTA → GDS → airline → airports and governments'],
    ['pay', 'Price paid = base fare + carrier surcharge + taxes and charges'],
    ['b1', ''],
    ['h2', '# Who takes a cut'],
    ['tax', '- Taxes and airport charges: collected, then passed on'],
    ['gds', '- GDS: a booking fee paid by the airline'],
    ['ota', '- OTA: commission or incentive (deals vary)'],
    ['card', '- Card acquirer: a payment fee on the whole price'],
    ['net', '- Airline keeps the rest: net revenue'],
    ['b2', ''],
    ['h3', '# Why airlines push direct and NDC'],
    ['direct', 'A direct sale skips the GDS fee and the commission'],
    ['cost', 'Net revenue must still pay fuel, crew, aircraft and airports']
  ]);
  /* one round trip sold by an OTA: [key, label, amount] */
  var T_PAY = [['Base fare', 30000], ['Carrier surcharge', 4000], ['Taxes and airport charges', 6000]];
  var T_TOTAL = sum(T_PAY.map(function (r) { return r[1]; }));
  var T_CARD = 0.02;
  /* where the money goes: [label, amount, tone] */
  var T_CUT = [['Airports and governments', T_PAY[2][1], 'gray'], ['GDS booking fee', 800, 'purple'], ['OTA commission', 1200, 'amber'], ['Card fee (2%)', T_TOTAL * T_CARD, 'red']];
  var T_NET = T_TOTAL - sum(T_CUT.map(function (r) { return r[1]; }));
  var T_DIRECT = T_TOTAL - T_PAY[2][1] - T_TOTAL * T_CARD;
  var T_PCT = (100 * T_NET / T_TOTAL).toFixed(1), T_DPCT = (100 * T_DIRECT / T_TOTAL).toFixed(1);
  if (T_TOTAL !== 40000 || T_CUT[3][1] !== 800 || T_NET !== 31200 || T_DIRECT !== 33200 || T_PCT !== '78.0' || T_DPCT !== '83.0') throw new Error('ta-ticket-split: data drifted');
  var kt = kit('t');
  var T_NODES = [['🧳', 'Traveller', 'pays the price'], ['💻', 'OTA', 'online travel agency'], ['🔀', 'GDS', 'booking network'], ['✈', 'Hoshi Air', 'the airline'], ['🏛', 'Airports & govts', 'taxes, charges']];
  var T_NX = [20, 180, 340, 500, 660], T_NW = 120;
  var T_BX = 400, T_BW = 380, T_BPX = T_BW / T_TOTAL;
  var tSegs = (function () {
    var x = T_BX, out = '', parts = T_CUT.concat([['Hoshi Air net', T_NET, 'blue']]);
    parts.forEach(function (p, k) {
      var w = Math.round(p[1] * T_BPX);
      out += kt.box('s' + k, x, 152, k === 4 ? yen(p[1]) : '', { w: w, h: 26, cls: 'tvl-bar tvl-mid ' + p[2] });
      x += w;
    });
    return out;
  })();
  var tRows = T_CUT.concat([['Hoshi Air keeps (net)', T_NET, 'blue']]).map(function (p, k) {
    return kt.box('r' + k, T_BX, 192 + 40 * k, fld(p[0], (k < 4 ? '− ' : '') + yen(p[1])), { w: T_BW, cls: 'card ' + p[2] + ' tvl-met tvl-card' });
  }).join('');
  var T_ALLS = 's0 s1 s2 s3 s4', T_ALLR = 'r0 r1 r2 r3 r4';
  S.push({
    level: 'core', id: 'ta-ticket-split', title: 'Who Earns What on a Ticket', pillar: 'Value chain', file: 'ticket-split.md',
    tag: 'The price a traveller pays is <b>not</b> the airline’s revenue: taxes, distribution and payments take their share first.',
    code: N2.code,
    html: svg([0, 1, 2, 3].map(function (k) { return kt.wire('w' + k, 'M ' + (T_NX[k] + T_NW) + ' 75 L ' + T_NX[k + 1] + ' 75', { marker: 'fill' }); }).join('')) +
      T_NODES.map(function (n, k) {
        return kt.box('n' + k, T_NX[k], 40, '<span class="tvl-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: T_NW, h: 70, cls: 'tvl-node ' + ['green', 'amber', 'purple', 'blue', 'gray'][k] });
      }).join('') +
      kt.box('rcpt', 20, 140, hd('Receipt · round trip, booked on an OTA') + T_PAY.map(function (r) { return fld(r[0], yen(r[1])); }).join('') +
        fld('<b>Traveller pays</b>', yen(T_TOTAL)), { w: 360, cls: 'card green tvl-card' }) +
      tSegs + tRows +
      kt.box('dir', 20, 140, hd('Same ticket sold on hoshiair.example') + fld('No GDS fee, no commission', '+' + yen(T_DIRECT - T_NET)) + fld('Hoshi Air keeps', yen(T_DIRECT) + ' (' + T_DPCT + '%)'), { w: 360, cls: 'card blue tvl-card' }) +
      kt.box('nxt', 400, 116, 'Next: fuel · crew · aircraft · airport fees · maintenance', { w: 380, cls: 'tvl-tag red' }) +
      kt.moral('The traveller’s price is not the airline’s revenue'),
    steps: [
      { line: N2.at('h', 'chain'), say: 'A round trip sold by an <b>online travel agency (OTA)</b> passes through a <b>GDS</b> to the airline. Airports and governments are in the chain too.', run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
      }, wait: 3800 },
      { line: N2.at('pay'), say: f('The traveller pays <b>{0}</b>: base fare {1}, carrier surcharge {2} and {3} of taxes and airport charges.', yen(T_TOTAL), yen(T_PAY[0][1]), yen(T_PAY[1][1]), yen(T_PAY[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
        a.send(kt.id('n0'), kt.id('n1'), yen(T_TOTAL));
      }, wait: 3800 },
      { line: N2.at('h2', 'tax'), say: f('The <b>{0}</b> of taxes and charges is not airline money. The airline collects it and passes it on.', yen(T_PAY[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 r0'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
        a.send(kt.id('n3'), kt.id('n4'), yen(T_PAY[2][1]));
      }, wait: 3600 },
      { line: N2.at('gds'), say: f('The <b>GDS</b> charges the airline a booking fee, here <b>{0}</b>, for showing and selling its flights to thousands of agencies.', yen(T_CUT[1][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 r0 r1'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on'); a.flash(kt.id('n2'));
      }, wait: 3600 },
      { line: N2.at('ota'), say: f('The OTA earns a <b>commission or incentive</b>, here <b>{0}</b>. Real deals vary a lot, and some agencies also charge the traveller a service fee.', yen(T_CUT[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 s2 r0 r1 r2'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on'); a.flash(kt.id('n1'));
      }, wait: 3800 },
      { line: N2.at('card'), say: f('The card acquirer takes about 2% of the <b>whole</b> price, taxes included: <b>{0}</b>.', yen(T_CUT[3][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 s2 s3 r0 r1 r2 r3'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
      }, wait: 3400 },
      { line: N2.at('net'), say: f('Hoshi Air keeps <b>{0}</b>, only <b>{1}%</b> of what the traveller paid.', yen(T_NET), T_PCT), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on');
      }, wait: 3600 },
      { line: N2.at('h3', 'direct'), say: f('Sold on its own website, the same ticket leaves <b>{0}</b> ({1}%): <b>{2} more</b>. That is why airlines push direct sales and NDC.', yen(T_DIRECT), T_DPCT, yen(T_DIRECT - T_NET)), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 dir ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on'); a.flash(kt.id('dir'));
      }, wait: 4000 },
      { line: N2.at('cost'), say: 'And the net revenue is not profit: it must still pay for <b>fuel, crew, aircraft, airport fees and maintenance</b>.', run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 dir nxt moral ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Booking classes and fare rules ======================= */
  var N3 = notes('ta-fare-classes', [
    ['h', '# One cabin, many prices'],
    ['cabin', 'Cabin = the physical seats (economy: 150)'],
    ['rbd', 'Booking class (RBD) = a letter with a price: Y B M K Q'],
    ['rules', 'Fare basis = the fare’s name and rules: refund, change, advance purchase'],
    ['b1', ''],
    ['h2', '# Inventory control'],
    ['limit', 'Each class has a booking limit; limits are nested'],
    ['avail', 'Availability shown = limit − seats already sold (max 9)'],
    ['cheap', 'Shoppers see the cheapest open class'],
    ['b2', ''],
    ['h3', '# Same seat, different product'],
    ['trade', 'A cheap fare trades flexibility for price'],
    ['time', 'Low classes close as departure nears and seats sell']
  ]);
  /* economy cabin of flight ZZ 101: [class, fare, nested booking limit, rules] */
  var F_CAB = 150;
  var F_CLS = [
    ['Y', 38000, 150, 'Refundable · free changes'],
    ['B', 31000, 130, 'Refund fee ¥3,000 · free changes'],
    ['M', 24000, 100, 'No refund · change fee ¥2,000'],
    ['K', 17000, 70, 'No refund · change fee ¥5,000'],
    ['Q', 11000, 40, 'No refund · no changes · 28 days ahead']
  ];
  var fAvail = function (sold) { return F_CLS.map(function (c) { return Math.max(0, Math.min(9, c[2] - sold)); }); };
  var fLine = function (sold) { var v = fAvail(sold); return F_CLS.map(function (c, k) { return c[0] + v[k]; }).join(' '); };
  var F_SOLD = 66, F_TIME = [[60, 10], [21, F_SOLD], [3, 125]];
  var F_OPEN = (function () { var v = fAvail(F_SOLD), k = v.length - 1; while (k >= 0 && v[k] === 0) k--; return k; })();
  if (F_CLS[0][2] !== F_CAB || fLine(F_SOLD) !== 'Y9 B9 M9 K4 Q0' || fLine(10) !== 'Y9 B9 M9 K9 Q9' || fLine(125) !== 'Y9 B5 M0 K0 Q0' ||
      F_OPEN !== 3 || F_CLS[0][1] - F_CLS[4][1] !== 27000) throw new Error('ta-fare-classes: data drifted');
  var kf = kit('f');
  var F_PX = 2.3, F_X0 = 420;
  var fRows = F_CLS.map(function (c, k) {
    return kf.box('c' + k, 20, 60 + 54 * k, '<div class="field"><i><b class="tvl-mono">' + c[0] + '</b> ' + yen(c[1]) + '</i><b class="tvl-rule">' + c[3] + '</b></div>', { w: 360, cls: 'card ' + ['purple', 'blue', 'blue', 'green', 'amber'][k] + ' tvl-met tvl-card' });
  }).join('');
  var fBars = F_CLS.map(function (c, k) {
    return kf.box('l' + k, F_X0, 122 + 26 * k, c[0] + ' ≤ ' + c[2], { w: Math.round(c[2] * F_PX), h: 22, cls: 'tvl-bar ' + ['purple', 'blue', 'blue', 'green', 'amber'][k] });
  }).join('');
  var F_ALLC = 'c0 c1 c2 c3 c4', F_ALLL = 'l0 l1 l2 l3 l4';
  var fTime = hd('Availability over time') + F_TIME.map(function (t) { return fld(f('Day −{0} ({1} sold)', t[0], t[1]), fLine(t[1])); }).join('');
  /* the rule text column is hidden until the rules step */
  var fRules = function (a, on) { F_CLS.forEach(function (c, k) { a.css(kf.id('c' + k), '--tvl-rule', on ? '1' : '0'); }); };
  S.push({
    level: 'core', id: 'ta-fare-classes', title: 'Booking Classes and Fare Rules', pillar: 'Fares', file: 'fare-classes.md',
    tag: 'One economy seat is sold as <b>several products</b>: booking classes with different prices, rules and availability.',
    code: N3.code,
    html:
      kf.box('cab', 20, 18, f('Economy cabin · <b>{0} identical seats</b>', F_CAB), { w: 360, cls: 'tvl-tag gray' }) +
      fRows +
      kf.box('av', 400, 18, hd('Availability · ZZ 101 HND–CTS') + '<div class="tvl-ln">' + fLine(F_SOLD) + '</div>', { w: 380, cls: 'card gray tvl-card tvl-term' }) +
      kf.box('lh', 400, 100, 'Nested booking limits (seats)', { w: 380, cls: 'tvl-cap' }) +
      fBars +
      kf.box('sold', F_X0 + Math.round(F_SOLD * F_PX), 114, '', { w: 2, h: 140, cls: 'tvl-vline red' }) +
      kf.box('st', F_X0 + Math.round(F_SOLD * F_PX) + 6, 256, f('{0} sold', F_SOLD), { w: 90, cls: 'tvl-ax' }) +
      kf.box('cmp', 400, 100, hd('Q (booked early) vs Y (booked late)') + fld('Q · no refund, no changes', yen(F_CLS[4][1])) + fld('Y · refundable, free changes', yen(F_CLS[0][1])) + fld('Price of flexibility', yen(F_CLS[0][1] - F_CLS[4][1])), { w: 380, cls: 'card amber tvl-card' }) +
      kf.box('tm', 400, 100, fTime, { w: 380, cls: 'card blue tvl-card' }) +
      kf.box('shop', 20, 336, f('Shopper sees: from <b>{0}</b> (class {1})', yen(F_CLS[F_OPEN][1]), F_CLS[F_OPEN][0]), { w: 360, cls: 'tvl-tag green' }) +
      kf.moral('Same seat, different product: price lives in rules and availability'),
    steps: [
      { line: N3.at('h', 'cabin'), say: f('Flight ZZ 101 has <b>{0} economy seats</b>. Every seat is the same, yet passengers in the same row paid very different prices.', F_CAB), run: function (a) {
        kf.paint(a, 'cab'); fRules(a, false); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('rbd'), say: 'The airline sells the cabin through <b>booking classes</b> (RBDs): letters such as Y, B, M, K and Q, each tied to a price.', run: function (a) {
        kf.paint(a, 'cab ' + F_ALLC); fRules(a, false); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('rules'), say: 'Each fare has a <b>fare basis</b> with rules: refunds, change fees and how far ahead you must buy. Cheaper classes carry stricter rules.', run: function (a) {
        kf.paint(a, 'cab ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('h2', 'limit'), say: f('Revenue management gives each class a <b>booking limit</b>. Limits are <b>nested</b>: Q may sell up to {0} seats, and every higher class may use those seats too.', F_CLS[4][2]), run: function (a) {
        kf.paint(a, 'cab lh ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('avail'), say: f('{0} seats are sold. Availability = limit − sold, shown up to 9: <b>{1}</b>. Q is closed, K has 4 seats left.', F_SOLD, fLine(F_SOLD)), run: function (a) {
        kf.paint(a, 'cab av lh sold st ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('cheap'), say: f('A shopper sees the <b>cheapest open class</b>: K at <b>{0}</b>. When K’s 4 seats are gone, the price jumps to M.', yen(F_CLS[F_OPEN][1])), run: function (a) {
        kf.paint(a, 'cab av lh sold st shop ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, 'c3', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('h3', 'trade'), say: f('Q booked early cost {0} with no refund or change. Y costs {1}: the extra <b>{2}</b> buys flexibility, which business travellers value.', yen(F_CLS[4][1]), yen(F_CLS[0][1]), yen(F_CLS[0][1] - F_CLS[4][1])), run: function (a) {
        kf.paint(a, 'cab av shop cmp ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, 'c0 c4', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('time'), say: f('As seats sell, the low classes close one by one. Three days out only <b>{0}</b> is left: late buyers pay more.', fLine(F_TIME[2][1])), run: function (a) {
        kf.paint(a, 'cab av tm ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('trade', 'time'), say: 'So a fare is not just a price: it is a <b>product</b> made of a class, its rules and its availability at the moment you search.', run: function (a) {
        kf.paint(a, 'cab av tm moral ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-unit-math': {
      facts: [['ASK / RPK', 'Available and revenue passenger seat-kilometres: output and sales'], ['Load factor', 'RPK ÷ ASK; full-service and low-cost airlines often run around 80–90%'], ['Yield', 'Passenger revenue per RPK: the average price of one passenger-km'], ['RASK / CASK', 'Revenue and cost per ASK; the gap is the margin per unit of output'], ['Stage length', 'Average flight distance; longer flights usually have lower CASK and lower yield']],
      pitfalls: ['Chasing load factor alone: a full plane at low fares can lose money.', 'Comparing CASK across airlines without adjusting for stage length and fuel.', 'Forgetting ancillary and cargo revenue, which count in RASK but not in passenger yield.'],
      uses: ['Network planners rank routes by RASK − CASK before adding or cutting frequency.', 'Investors compare airlines by CASK excluding fuel to see cost discipline.', 'Revenue managers watch yield and load factor together every day.'],
      interview: [{ q: 'Load factor rose from 80% to 88% but profit fell. How can that happen?', a: 'Yield fell faster than load factor rose, for example through deep discounting, so RASK dropped. Or costs (fuel, wages) rose so CASK overtook RASK. Look at RASK and CASK, not load factor alone.' }]
    },
    'ta-ticket-split': {
      facts: [['Carrier surcharge', 'A charge set by the airline (often linked to fuel), kept by the airline'], ['Taxes and charges', 'Set by governments and airports; the airline only collects them'], ['GDS fee', 'Paid by the airline per booking or segment to the GDS'], ['BSP', 'IATA’s Billing and Settlement Plan: settles money between agencies and airlines'], ['Direct channel', 'The airline’s own website and app: lowest distribution cost']],
      pitfalls: ['Quoting the total ticket price as airline revenue.', 'Assuming every agency gets the same commission: deals vary by market and contract.', 'Ignoring payment fees, which are charged on taxes too.'],
      uses: ['Airlines compare channel cost per booking to decide where to invest.', 'Travel managers use the breakdown to negotiate corporate deals.', 'Finance teams reconcile taxes collected with what is paid to each authority.'],
      interview: [{ q: 'Why do airlines want more direct bookings if OTAs bring volume?', a: 'Direct sales save distribution costs (GDS fees, commissions), give the airline the customer data and let it sell ancillaries and bundles. OTAs still matter for reach, so most airlines balance both.' }]
    },
    'ta-fare-classes': {
      facts: [['RBD', 'Reservation booking designator: the one-letter booking class'], ['Fare basis', 'Code naming the fare and its rules'], ['Nesting', 'A higher class can always sell seats that a lower class could sell'], ['Booking limit', 'Maximum seats a class (and the classes below it) may sell'], ['Fare rules', 'Advance purchase, minimum stay, change, refund, combinability']],
      pitfalls: ['Thinking a booking class is a cabin: many classes share one cabin.', 'Reading “Q0” as “no seats”: there may be plenty of seats in higher classes.', 'Changing a fare without checking its rules, then facing fees.'],
      uses: ['Agents read availability lines in GDS screens every day.', 'Revenue managers open and close classes to steer the average fare.', 'Fare analysts file new fares and rules when a competitor moves.'],
      interview: [{ q: 'A customer says the website showed ¥17,000 an hour ago and now shows ¥24,000. What happened?', a: 'The cheaper booking class (K) sold out or was closed by revenue management, so the cheapest open class is now M. The seat did not change; the available product did.' }]
    }
  });
})();
