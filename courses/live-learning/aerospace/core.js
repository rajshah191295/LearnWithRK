/* Aerospace & Defence Basics track: Foundations lessons (level 'core').
 * How the industry makes money: who builds an aircraft, long programmes and the learning curve, the aftermarket.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not investment advice.
 * CSS: core.css (shared kit classes aes-, this level's ids and classes aec-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Who builds an aircraft ======================= */
  /* illustrative split of a fictional narrowbody's net price, $ million: [label, value, tone] */
  var VC_SPLIT = [['Engines', 15, 'red'], ['Systems', 18, 'blue'], ['Structures', 12, 'purple'], ['Airframer', 15, 'green']];
  var VC_NET = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  var VC_BOUGHT = VC_NET - VC_SPLIT[3][1];
  var VC_BPCT = Math.round(100 * VC_BOUGHT / VC_NET);
  var VC_PCT = VC_SPLIT.map(function (r) { return Math.round(100 * r[1] / VC_NET); });
  if (VC_NET !== 60 || VC_BOUGHT !== 45 || VC_BPCT !== 75 || VC_PCT.join() !== '25,30,20,25') throw new Error('aero-value-chain: data');
  var vc = notes('aero-value-chain', [
    ['h1', '# Who builds an aircraft'],
    ['oem', 'Airframer (OEM): designs, assembles, certifies and sells'],
    ['eng', 'Engine makers: a few firms, often in joint ventures'],
    ['t1', 'Tier 1: wings, landing gear, avionics, cabin systems'],
    ['t2', 'Tier 2 and 3: machined parts, castings, raw materials'],
    ['b1', ''],
    ['h2', '# Who buys'],
    ['cus', 'Airlines and leasing companies; governments for defence'],
    ['pdp', 'Order years ahead · deposits before delivery · balance at delivery'],
    ['b2', ''],
    ['h3', f('# Where a ${0}M net price goes (fictional)', VC_NET)],
    ['sp', f('Engines {0} · systems {1} · structures {2} · airframer {3}', VC_SPLIT[0][1], VC_SPLIT[1][1], VC_SPLIT[2][1], VC_SPLIT[3][1])],
    ['bp', f('Bought from others: {0} of {1} = {2}%', VC_BOUGHT, VC_NET, VC_BPCT)],
    ['b3', ''],
    ['h4', '# Words'],
    ['jp', '機体メーカー · エンジンメーカー · サプライヤー · 受注残']
  ]);
  var VC_T1 = [['Wings & fuselage', 'big structures'], ['Landing gear', 'and other systems'], ['Avionics & cabin', 'electronics, seats']];
  var VC_T1B = ids('aec-vc-k', 3), VC_BAR = ids('aec-vc-s', 4);
  var VC_W = ids('aec-vc-w', 6);
  var VC_ALL = VC_T1B.concat(VC_BAR, ['aec-vc-oem', 'aec-vc-eng', 'aec-vc-t2', 'aec-vc-t3', 'aec-vc-cus', 'aec-vc-cap', 'aec-vc-side', 'aec-vc-moral']);
  var VC_PX = 8, VC_X0 = 20;
  var vcBar = function () {
    var x = VC_X0;
    return VC_SPLIT.map(function (r, k) {
      var w = r[1] * VC_PX, html = I('aec-vc-s' + k, x, 354, '<span>' + r[0] + '</span><b>' + r[1] + '</b>', { w: w, h: 38, cls: 'aes-seg ' + r[2] + ' hidden' });
      x += w;
      return html;
    }).join('');
  };
  var VC_TREE = 'aec-vc-oem aec-vc-eng ' + VC_T1B.join(' ') + ' aec-vc-t2 aec-vc-t3';
  S.push({
    level: 'core', id: 'aero-value-chain', title: 'Who Builds an Aircraft', pillar: 'Business', file: 'value-chain.md',
    tag: 'The airframer is an <b>integrator</b>: most of an aircraft\'s value is bought from engine makers and tiers of suppliers.',
    code: vc.code,
    html: svg(
      wire('aec-vc-w0', 'M 138 284 L 138 254', {}) + wire('aec-vc-w1', 'M 389 284 L 389 254', {}) +
      wire('aec-vc-w2', 'M 98 192 L 120 166', {}) + wire('aec-vc-w3', 'M 264 192 L 236 166', {}) +
      wire('aec-vc-w4', 'M 290 136 L 266 136', {}) + wire('aec-vc-w5', 'M 150 102 L 190 72', {})) +
      box('aec-vc-cus', 150, 14, 230, 54, 'Airlines & lessors', 'order years ahead · pay · fly', 'amber') +
      box('aec-vc-oem', 40, 104, 224, 60, 'Airframer', 'design · assembly · certification', 'green') +
      box('aec-vc-eng', 292, 104, 216, 60, 'Engine maker', 'often a choice of two engines', 'red') +
      VC_T1.map(function (r, k) { return box('aec-vc-k' + k, 20 + k * 166, 194, 156, 58, r[0], r[1], 'blue'); }).join('') +
      box('aec-vc-t2', 20, 286, 236, 54, 'Tier 2', 'machined parts · castings · wiring', 'purple') +
      box('aec-vc-t3', 270, 286, 238, 54, 'Tier 3', 'aluminium · titanium · carbon fibre', 'gray') +
      vcBar() +
      I('aec-vc-cap', VC_X0, 332, f('Net price ${0}M · fictional split', VC_NET), { w: 480, cls: 'aes-cap hidden' }) +
      side('aec-vc-side', 524, 14, 260) +
      moral('aec-vc-moral', 0, 404, 800, 'The airframer integrates; most of the value comes from its suppliers'),
    steps: [
      { line: vc.at('h1', 'oem'), say: 'At the top sits the <b>airframer</b> (the OEM). It designs the aircraft, assembles it, gets it certified and sells it.', run: function (a) {
        a.text('aec-vc-side', hd('Airframer') + li('For large jets, two airframers deliver almost all aircraft: <b>Airbus</b> and <b>Boeing</b>.') +
          li('Regional jets, business jets, helicopters and defence aircraft have their own makers.'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-side');
        wires(a, VC_W, '');
      }, wait: 3600 },
      { line: vc.at('eng'), say: 'Engines come from separate <b>engine makers</b>. For many models the airline picks one of two engine options.', run: function (a) {
        a.text('aec-vc-side', hd('Engine maker') + li('Only a handful of companies build large jet engines, often through <b>joint ventures</b>.') +
          li('The engine is the most expensive single part of an aircraft.'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-eng aec-vc-side');
        wires(a, VC_W, 'aec-vc-w4');
      }, wait: 3600 },
      { line: vc.at('t1'), say: '<b>Tier 1</b> suppliers deliver whole structures and systems: wings, fuselage sections, landing gear, avionics, cabin.', run: function (a) {
        a.text('aec-vc-side', hd('Tier 1') + li('Large firms that often <b>share design work</b> and risk with the airframer.') +
          li('Each Tier 1 manages its own chain of smaller suppliers.'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-eng ' + VC_T1B.join(' ') + ' aec-vc-side');
        wires(a, VC_W, 'aec-vc-w2 aec-vc-w3 aec-vc-w4');
      }, wait: 3800 },
      { line: vc.at('t2'), say: '<b>Tier 2 and 3</b> make the parts and materials: machined fittings, castings, wiring, and metals or carbon fibre.', run: function (a) {
        a.text('aec-vc-side', hd('Tier 2 and 3') + li('Many are small and mid-sized firms with special skills and approvals.') +
          li('One late part from a small supplier can stop a final assembly line.'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-side');
        wires(a, VC_W, 'aec-vc-w0 aec-vc-w1 aec-vc-w2 aec-vc-w3 aec-vc-w4');
        a.flash('aec-vc-t2 aec-vc-t3');
      }, wait: 3800 },
      { line: vc.at('h2', 'cus', 'pdp'), say: 'Customers are <b>airlines and leasing companies</b>. They order years ahead, pay deposits, and pay the rest at delivery.', run: function (a) {
        a.text('aec-vc-side', hd('Orders and backlog') + li('Unfilled orders form the <b>backlog</b> (受注残), often many years of production.') +
          li('Big orders get large discounts, so the <b>net price</b> is well below the list price.'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        a.send('aec-vc-oem', 'aec-vc-cus', 'delivery');
      }, wait: 4000 },
      { line: vc.at('h3', 'sp'), say: f('Follow the money in one fictional aircraft sold for <b>${0}M</b>: where does each dollar end up?', VC_NET), run: function (a) {
        a.text('aec-vc-side', hd('A fictional split') + li(f('Engines <b>{0}</b> · systems <b>{1}</b>', VC_SPLIT[0][1], VC_SPLIT[1][1])) +
          li(f('Structures <b>{0}</b> · airframer\'s own work and margin <b>{1}</b>', VC_SPLIT[2][1], VC_SPLIT[3][1])) + li('All figures in $ million.'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 4000 },
      { line: vc.at('bp'), say: f('<b>{0}%</b> of the price is bought from others. The airframer adds design, assembly, certification and the brand.', VC_BPCT), run: function (a) {
        a.text('aec-vc-side', hd(f('{0}% bought in', VC_BPCT)) + li(f('{0} ÷ {1} = {2}%', VC_BOUGHT, VC_NET, VC_BPCT)) +
          li('So the airframer\'s profit depends on <b>managing suppliers</b>: price, quality and on-time delivery.'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, ['aec-vc-s3'], 'aes-dim');
        a.flash('aec-vc-s0 aec-vc-s1 aec-vc-s2');
      }, wait: 4000 },
      { line: vc.at('h4', 'jp'), say: 'In Japan you will hear these words in supplier meetings and in industry news.', run: function (a) {
        a.text('aec-vc-side', hd('In Japanese') + li(jp('機体メーカー', 'kitai mēkā', 'airframer')) + li(jp('サプライヤー', 'sapuraiyā', 'supplier')) +
          li(jp('部品', 'buhin', 'part')) + li(jp('受注残', 'juchūzan', 'backlog')));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 3800 },
      { line: vc.at('oem', 'bp'), say: 'The takeaway: an aircraft is a <b>chain of companies</b>. The airframer leads it, and most of the value flows to suppliers.', run: function (a) {
        a.text('aec-vc-side', hd('Remember') + li('Airframer and engine makers at the top, then Tier 1, 2 and 3.') +
          li('Customers order years ahead, so the <b>backlog</b> drives the whole chain.'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side aec-vc-moral');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Long programmes and the learning curve ======================= */
  /* fictional programme: yearly cash in $ bn, years 1..15 (1-5 development, 6+ production) */
  var PG_Y = [-1, -2, -3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 3, 3, 3];
  var PG_C = []; PG_Y.reduce(function (s, v) { s += v; PG_C.push(s); return s; }, 0);
  var PG_DEV = -sum(PG_Y.slice(0, 5));
  var PG_LOW = Math.min.apply(null, PG_C);
  var PG_BE = PG_C.indexOf(0, PG_C.indexOf(PG_LOW)) + 1;   /* first year the cumulative cash is back to zero */
  var PG_END = PG_C[PG_C.length - 1];
  /* learning curve: labour hours (thousand) of unit 1, and the rate per doubling of cumulative units */
  var LC_T1 = 100, LC_R = 0.85, LC_U = [1, 2, 4, 8, 16, 32, 64, 128];
  var LC_H = LC_U.map(function (u, k) { return Math.round(LC_T1 * Math.pow(LC_R, k)); });
  var LC_LAST = Math.round(100 * Math.pow(LC_R, 7));
  if (PG_C.length !== 15 || PG_DEV !== 11 || PG_LOW !== -12 || PG_BE !== 12 || PG_END !== 9 ||
    LC_H.join() !== '100,85,72,61,52,44,38,32' || LC_LAST !== 32) throw new Error('aero-programme-economics: data');
  var pg = notes('aero-programme-economics', [
    ['h1', '# A new aircraft programme (fictional)'],
    ['dev', f('Years 1–5: design, test, certify · −${0} bn, no sales', PG_DEV)],
    ['ear', 'First units cost more than their price'],
    ['low', f('Lowest point: −${0} bn in years 6–7', -PG_LOW)],
    ['be', f('Back to zero in year {0} · +${1} bn by year 15', PG_BE, PG_END)],
    ['b1', ''],
    ['h2', '# The learning curve'],
    ['lc', f('Each doubling of units: hours × {0}', LC_R)],
    ['lcv', f('Unit 1: {0}k h · unit 128: {1}k h ({2}%)', LC_H[0], LC_H[7], LC_LAST)],
    ['b2', ''],
    ['h3', '# Why it matters'],
    ['w1', 'Delays and slow ramp-ups cost billions'],
    ['w2', 'Programmes are judged over 20–40 years'],
    ['w3', 'Suppliers must ramp up at the same pace'],
    ['b3', ''],
    ['jp', '# 習熟曲線 shūjuku kyokusen · learning curve']
  ]);
  var PG_X0 = 30, PG_BW = 18, PG_GAP = 5, PG_ZERO = 170, PG_PX = 10;
  var PG_B = ids('aec-pg-b', 15), PG_L = ids('aec-pg-l', 15);
  var LC_X0 = 424, LC_BW = 34, LC_GAP = 10, LC_BASE = 284, LC_PX = 2;
  var LC_B = ids('aec-lc-b', 8), LC_V = ids('aec-lc-v', 8), LC_L = ids('aec-lc-l', 8);
  var PG_ALL = PG_B.concat(PG_L, LC_B, LC_V, LC_L, ['aec-pg-cap', 'aec-pg-axis', 'aec-pg-dev', 'aec-pg-prod', 'aec-pg-be', 'aec-lc-cap',
    'aec-lc-tag', 'aec-pg-note', 'aec-pg-moral']);
  var pgBars = function (n) { return PG_B.slice(0, n).concat(PG_L.slice(0, n)).join(' '); };
  var lcBars = function (n) { return LC_B.slice(0, n).concat(LC_V.slice(0, n), LC_L.slice(0, n)).join(' '); };
  var PG_FIX = 'aec-pg-cap aec-pg-axis aec-pg-note';
  S.push({
    level: 'core', id: 'aero-programme-economics', title: 'Long Programmes and the Learning Curve', pillar: 'Business', file: 'programme.md',
    tag: 'A new aircraft costs billions <b>years before the first sale</b>; the learning curve is how the money comes back.',
    code: pg.code,
    html:
      I('aec-pg-cap', PG_X0, 30, 'Cumulative cash, $ bn · fictional programme', { w: 360, cls: 'aes-cap hidden' }) +
      I('aec-pg-axis', PG_X0 - 6, PG_ZERO, '', { w: 15 * (PG_BW + PG_GAP) + 8, h: 2, cls: 'aes-axis hidden' }) +
      PG_C.map(function (c, k) {
        var x = PG_X0 + k * (PG_BW + PG_GAP), h = Math.max(3, Math.abs(c) * PG_PX), top = c >= 0 ? PG_ZERO - h : PG_ZERO + 2;
        return I('aec-pg-b' + k, x, top, '', { w: PG_BW, h: h, cls: 'aes-vbar ' + (k < 5 ? 'red' : c < 0 ? 'amber' : 'green') + ' hidden' }) +
          I('aec-pg-l' + k, x - 3, c < 0 ? PG_ZERO - 18 : PG_ZERO + 6, String(k + 1), { w: PG_BW + 6, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-pg-dev', PG_X0, 312, 'Development', { w: 5 * (PG_BW + PG_GAP) - PG_GAP, cls: 'aes-tag red hidden' }) +
      I('aec-pg-prod', PG_X0 + 5 * (PG_BW + PG_GAP), 312, 'Production and sales', { w: 10 * (PG_BW + PG_GAP) - PG_GAP, cls: 'aes-tag green hidden' }) +
      I('aec-pg-be', PG_X0 + 6 * (PG_BW + PG_GAP), 104, f('Break-even · year {0}', PG_BE), { w: 132, cls: 'aes-tag purple hidden' }) +
      I('aec-lc-cap', LC_X0, 30, 'Labour hours per aircraft (thousand)', { w: 352, cls: 'aes-cap hidden' }) +
      LC_H.map(function (v, k) {
        var x = LC_X0 + k * (LC_BW + LC_GAP), h = v * LC_PX;
        return I('aec-lc-b' + k, x, LC_BASE - h, '', { w: LC_BW, h: h, cls: 'aes-vbar blue hidden' }) +
          I('aec-lc-v' + k, x - 4, LC_BASE - h - 20, String(v), { w: LC_BW + 8, cls: 'aes-tick aes-tickv hidden' }) +
          I('aec-lc-l' + k, x - 4, LC_BASE + 6, '#' + LC_U[k], { w: LC_BW + 8, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-lc-tag', LC_X0, 312, f('× {0} each time the number of units doubles', LC_R), { w: 352, cls: 'aes-tag blue hidden' }) +
      I('aec-pg-note', 20, 350, '', { w: 760, cls: 'card gray aes-side hidden' }) +
      moral('aec-pg-moral', 0, 404, 800, 'Spend for years, then win it back unit by unit as costs fall'),
    steps: [
      { line: pg.at('h1', 'dev'), say: f('A new aircraft takes years of design, testing and certification. In this fictional programme <b>${0} bn</b> goes out before a single sale.', PG_DEV), run: function (a) {
        a.text('aec-pg-note', li('Each bar is the <b>cumulative</b> cash of the programme at the end of that year.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(5) + ' aec-pg-dev');
      }, wait: 4000 },
      { line: pg.at('ear', 'low'), say: f('Deliveries start in year 6, but the first aircraft cost more to build than their price. The low point is <b>−${0} bn</b>.', -PG_LOW), run: function (a) {
        a.text('aec-pg-note', li('Early units need many extra hours: new tools, new workers, fixes found during assembly.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod');
        a.flash('aec-pg-b6');
      }, wait: 4000 },
      { line: pg.at('h2', 'lc'), say: f('Why do costs fall? The <b>learning curve</b>: unit 1 takes {0} thousand hours, unit 2 only {1} thousand.', LC_H[0], LC_H[1]), run: function (a) {
        a.text('aec-pg-note', li('Workers, tools and processes improve with repetition. Aerospace has measured this effect since the 1930s.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(2));
      }, wait: 3800 },
      { line: pg.at('lc', 'lcv'), say: f('Each time the number of units <b>doubles</b>, hours fall to {0}. By unit 128 it takes only <b>{1}%</b> of unit 1.', LC_R, LC_LAST), run: function (a) {
        a.text('aec-pg-note', li(f('An "{0}% curve": {1} → {2} → {3} → … → {4} thousand hours.', Math.round(LC_R * 100), LC_H[0], LC_H[1], LC_H[2], LC_H[7])));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 4200 },
      { line: pg.at('be'), say: 'As unit costs fall below the price, each year adds cash. Even so, the cumulative line stays below zero for years.', run: function (a) {
        a.text('aec-pg-note', li('Profit per aircraft grows as costs fall, but the deep hole from development takes many deliveries to fill.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(11) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 3800 },
      { line: pg.at('be'), say: f('The programme only gets back to zero in <b>year {0}</b>, and has earned ${1} bn by year 15.', PG_BE, PG_END), run: function (a) {
        a.text('aec-pg-note', li('A successful programme then keeps producing, and earning from spare parts, for <b>decades</b>.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
        a.flash('aec-pg-b11');
      }, wait: 4000 },
      { line: pg.at('h3', 'w1'), say: 'This shape explains why <b>delays</b> are so costly: every late year pushes the break-even point further out.', run: function (a) {
        a.text('aec-pg-note', li('A slower <b>production ramp-up</b> means fewer units, less learning and less cash each year.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
        a.flash('aec-pg-dev');
      }, wait: 3800 },
      { line: pg.at('w2', 'w3'), say: 'Programmes are judged over <b>20 to 40 years</b>, and every supplier in the chain has to ramp up at the same pace.', run: function (a) {
        a.text('aec-pg-note', li('When the airframer raises its monthly <b>production rate</b>, thousands of suppliers must add people, machines and material.'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 3800 },
      { line: pg.at('jp'), say: 'The takeaway: aerospace is a <b>long game</b>. Years of spending first, then learning drives costs down and cash back in.', run: function (a) {
        paint(a, PG_ALL, 'aec-pg-cap aec-pg-axis ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag aec-pg-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The aftermarket ======================= */
  /* fictional engine programme: maker's profit per engine, $ tenths of a million, by period */
  var AM_P = [['Sale', -20], ['Yr 1–5', 5], ['Yr 6–10', 30], ['Yr 11–15', 35], ['Yr 16–20', 30], ['Yr 21–25', 15]];
  var AM_C = []; AM_P.reduce(function (s, r) { s += r[1]; AM_C.push(s); return s; }, 0);
  var AM_AFTER = sum(AM_P.slice(1).map(function (r) { return r[1]; }));
  var AM_BEI = AM_C.indexOf(AM_C.filter(function (c) { return c >= 0; })[0]);
  /* pay-per-flight-hour example: $ per engine flight hour × hours a year */
  var AM_RATE = 250, AM_FH = 3200, AM_YEAR = AM_RATE * AM_FH;
  var t1 = function (v) { return (v / 10).toFixed(1); };
  if (AM_C.join() !== '-20,-15,15,50,80,95' || AM_AFTER !== 115 || AM_BEI !== 2 || AM_YEAR !== 800000) throw new Error('aero-aftermarket: data');
  var am = notes('aero-aftermarket', [
    ['h1', '# One engine, 25 years (fictional, $M)'],
    ['sale', f('Sold below cost: {0}', t1(AM_P[0][1]))],
    ['after', f('Parts and services over 25 years: +{0}', t1(AM_AFTER))],
    ['life', f('Lifetime profit: +{0}', t1(AM_C[5]))],
    ['b1', ''],
    ['h2', '# MRO: maintenance, repair, overhaul'],
    ['line', 'Line: daily checks and small fixes at the airport'],
    ['base', 'Base: heavy checks in a hangar, weeks per aircraft'],
    ['engs', 'Engine shop visits: the biggest single cost'],
    ['comp', 'Components: wheels, brakes, avionics boxes'],
    ['b2', ''],
    ['h3', '# How airlines pay'],
    ['tm', 'Time and materials: pay for each job'],
    ['pfh', f('Per flight hour: ${0} × {1} h = ${2} a year', AM_RATE, num(AM_FH), num(AM_YEAR))],
    ['b3', ''],
    ['jp', '# 整備 seibi · maintenance · アフターマーケット']
  ]);
  var AM_X0 = 40, AM_BW = 50, AM_GAP = 16, AM_ZERO = 246, AM_PX = 2;
  var AM_B = ids('aec-am-b', 6), AM_V = ids('aec-am-v', 6), AM_L = ids('aec-am-l', 6);
  var AM_MRO = [['Line', 'at the gate', 'blue'], ['Base', 'hangar checks', 'purple'], ['Engine', 'shop visits', 'red'], ['Components', 'repair shops', 'amber']];
  var AM_M = ids('aec-am-m', 4);
  var AM_ALL = AM_B.concat(AM_V, AM_L, AM_M, ['aec-am-cap', 'aec-am-axis', 'aec-am-be', 'aec-am-side', 'aec-am-moral']);
  var amBars = function (n) { return AM_B.slice(0, n).concat(AM_V.slice(0, n), AM_L.slice(0, n)).join(' '); };
  var AM_FIX = 'aec-am-cap aec-am-axis aec-am-side';
  S.push({
    level: 'core', id: 'aero-aftermarket', title: 'The Aftermarket and MRO Economics', pillar: 'Business', file: 'aftermarket.md',
    tag: 'Engines are often sold <b>below cost</b>; the profit comes from decades of spare parts and maintenance.',
    code: am.code,
    html:
      I('aec-am-cap', 20, 22, 'Cumulative profit per engine, $M · fictional', { w: 440, cls: 'aes-cap hidden' }) +
      I('aec-am-axis', 26, AM_ZERO, '', { w: 6 * (AM_BW + AM_GAP) + 10, h: 2, cls: 'aes-axis hidden' }) +
      AM_C.map(function (c, k) {
        var x = AM_X0 + k * (AM_BW + AM_GAP), h = Math.max(3, Math.abs(c) * AM_PX), top = c >= 0 ? AM_ZERO - h : AM_ZERO + 2;
        return I('aec-am-b' + k, x, top, '', { w: AM_BW, h: h, cls: 'aes-vbar ' + (c < 0 ? 'red' : 'green') + ' hidden' }) +
          I('aec-am-v' + k, x - 6, c >= 0 ? top - 20 : top + h + 4, (c > 0 ? '+' : '') + t1(c), { w: AM_BW + 12, cls: 'aes-tick aes-tickv hidden' }) +
          I('aec-am-l' + k, x - 8, 316, AM_P[k][0], { w: AM_BW + 16, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-am-be', AM_X0 + 2 * (AM_BW + AM_GAP) - 20, 140, 'Profit turns positive', { w: 110, cls: 'aes-tag purple hidden' }) +
      AM_MRO.map(function (r, k) { return box('aec-am-m' + k, 20 + k * 112, 340, 104, 56, r[0], r[1], r[2]); }).join('') +
      side('aec-am-side', 480, 22, 300) +
      moral('aec-am-moral', 0, 404, 800, 'Sell the engine, earn over decades of flying'),
    steps: [
      { line: am.at('h1', 'sale'), say: f('An engine maker sells a new engine for <b>{0} million less</b> than it costs to build. Why would anyone do that?', t1(-AM_P[0][1])), run: function (a) {
        a.text('aec-am-side', hd('The sale') + li('Airframers and airlines push hard on price, and rival engine makers compete for each aircraft.') +
          li('Winning the sale means winning the <b>installed base</b>: engines that will fly for 25 years or more.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(1));
      }, wait: 4000 },
      { line: am.at('after'), say: 'In the first years the engine needs little work, and much of it is under warranty. Profit comes in slowly.', run: function (a) {
        a.text('aec-am-side', hd('Years 1–5') + li('New engines are reliable. Repairs are few, and warranty work earns nothing.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(2));
      }, wait: 3600 },
      { line: am.at('after', 'engs'), say: 'Then come <b>shop visits</b>: the engine is taken apart, worn parts are replaced, and parts with a fixed life are swapped.', run: function (a) {
        a.text('aec-am-side', hd('Shop visits') + li('Each visit can cost millions, mostly in <b>new parts</b> from the engine maker.') +
          li('Some parts have a hard <b>life limit</b> in flight cycles and must be replaced, whatever their condition.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(3) + ' aec-am-be');
        a.flash('aec-am-b2');
      }, wait: 4000 },
      { line: am.at('life'), say: f('Over 25 years the aftermarket earns <b>+{0}</b>, far more than the {1} lost at the sale.', t1(AM_AFTER), t1(AM_P[0][1])), run: function (a) {
        a.text('aec-am-side', hd(f('Lifetime +{0}', t1(AM_C[5]))) + li(f('{0} + {1} = {2} ($M)', t1(AM_P[0][1]), t1(AM_AFTER), t1(AM_C[5]))) +
          li('This "razor and blades" model is why engine makers care so much about the <b>fleet in service</b>.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' aec-am-be');
      }, wait: 4000 },
      { line: am.at('h2', 'line', 'base', 'engs', 'comp'), say: 'The whole business of keeping aircraft flying is called <b>MRO</b>: maintenance, repair and overhaul. It has four main kinds.', run: function (a) {
        a.text('aec-am-side', hd('Four kinds of MRO') + li('<b>Line</b>: walk-arounds and quick fixes between flights.') +
          li('<b>Base</b>: heavy checks in a hangar.') + li('<b>Engine</b> shop visits and <b>component</b> repair in specialist shops.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4200 },
      { line: am.at('engs'), say: 'Engines are usually the <b>largest slice</b> of an airline\'s maintenance spend, which makes them the prize of the aftermarket.', run: function (a) {
        a.text('aec-am-side', hd('Who does the work') + li('Engine and aircraft makers, airline-owned MRO companies, and <b>independent</b> MRO shops all compete.') +
          li('Approved alternative parts and used serviceable parts give airlines cheaper options.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, ['aec-am-m2'], 'aes-on');
      }, wait: 4000 },
      { line: am.at('h3', 'tm'), say: 'Airlines pay in two main ways. With <b>time and materials</b>, they pay for each job and carry the risk of bad surprises.', run: function (a) {
        a.text('aec-am-side', hd('Time and materials') + li('Each shop visit is quoted and billed on its own: labour hours plus parts.') +
          li('Cash costs are lumpy: years of little spend, then a very large bill.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 3800 },
      { line: am.at('pfh'), say: f('Or a fixed rate <b>per flight hour</b>: ${0} × {1} hours = <b>${2}</b> a year, and the maker takes the risk.', AM_RATE, num(AM_FH), num(AM_YEAR)), run: function (a) {
        a.text('aec-am-side', hd('Per flight hour') + li(f('${0} × {1} h = ${2} a year per engine', AM_RATE, num(AM_FH), num(AM_YEAR))) +
          li('Smooth cost for the airline. The maker wins if the engine is reliable, and loses if it is not.'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4000 },
      { line: am.at('jp'), say: 'The takeaway: in aerospace the sale is only the start. The <b>aftermarket</b> is where much of the profit is made.', run: function (a) {
        a.text('aec-am-side', hd('In Japanese') + li(jp('整備', 'seibi', 'maintenance')) + li(jp('部品交換', 'buhin kōkan', 'part replacement')) +
          li(jp('アフターマーケット', 'afutā māketto', 'aftermarket')));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' ') + ' aec-am-moral');
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-value-chain': {
      facts: [['Airframer (OEM)', 'The company that designs, assembles, certifies and sells the whole aircraft.'],
        ['Tier 1', 'A direct supplier of big structures or systems, often sharing design work and risk.'],
        ['Tier 2 / Tier 3', 'Suppliers of parts, processes and materials to the tier above.'],
        ['Backlog', 'Orders taken but not yet delivered; for large jets often many years of production.'],
        ['Net price', 'What the customer really pays after discounts; usually far below the list price.']],
      pitfalls: ['Thinking the airframer makes most of the aircraft itself: most of the value is bought in.',
        'Reading list prices as real prices: large orders carry big, confidential discounts.',
        'Forgetting that one small supplier can stop a whole final assembly line.'],
      uses: ['Supplier-risk dashboards that map Tier 2 and 3 suppliers behind each Tier 1.',
        'Sales and finance teams tracking backlog, deposits and delivery dates.'],
      interview: [{ q: 'Why is an airframer called an integrator?', a: 'Because it designs the whole aircraft and assembles and certifies it, but buys most of the value (engines, systems, structures) from suppliers. Its skill is in integration, supplier management and certification.' },
        { q: 'What is a backlog and why does it matter?', a: 'Unfilled orders. It shows years of future production, guides supplier capacity and investment, and is watched by investors.' }]
    },
    'aero-programme-economics': {
      facts: [['Programme', 'One aircraft or engine family, from launch to the end of production and support.'],
        ['Learning curve', 'Cost or hours per unit fall by a fixed rate each time cumulative output doubles.'],
        ['85% curve', 'Each doubling of units cuts hours to 85% of the earlier level.'],
        ['Production rate', 'Aircraft built per month; raising it is called a ramp-up.'],
        ['Break-even', 'The year the cumulative cash of the programme returns to zero.']],
      pitfalls: ['Judging a programme on one year of results instead of its whole life.',
        'Assuming the learning curve continues by itself: design changes and staff turnover reset it.',
        'Planning a ramp-up without checking that suppliers can follow.'],
      uses: ['Pricing early units and long contracts.', 'Planning production rates, staffing and supplier capacity.',
        'Explaining to investors why a programme loses money in its early years.'],
      interview: [{ q: 'Explain an 85% learning curve.', a: 'Each time the cumulative number of units doubles, the hours per unit fall to 85% of the earlier value. So if unit 1 takes 100 units of effort, unit 2 takes 85 and unit 4 about 72.' },
        { q: 'Why are aircraft programme delays so expensive?', a: 'Development money is already spent, revenue is pushed back, penalties to customers may apply, and every late year moves break-even further out.' }]
    },
    'aero-aftermarket': {
      facts: [['Aftermarket', 'Spare parts, repairs and services sold after the product is delivered.'],
        ['MRO', 'Maintenance, repair and overhaul.'],
        ['Shop visit', 'An engine is removed and taken to a shop to be taken apart and restored.'],
        ['Life-limited part', 'A part with a hard limit in flight cycles or hours; replaced when it is reached.'],
        ['Per-flight-hour contract', 'The airline pays a fixed rate per flight hour; the provider covers the maintenance.']],
      pitfalls: ['Judging an engine programme on its sale margin alone.',
        'Forgetting that a per-flight-hour contract moves the reliability risk to the provider.',
        'Ignoring the competition from independent shops and alternative parts.'],
      uses: ['Engine makers building service contracts and fleet-support teams.',
        'Airlines comparing time-and-materials quotes with per-flight-hour offers.', 'Lessors valuing aircraft by their maintenance condition.'],
      interview: [{ q: 'Why might an engine be sold at a loss?', a: 'To win a place on the aircraft and build an installed base. Spare parts and services over 25+ years bring back far more than the loss at the sale.' },
        { q: 'Name the four main kinds of MRO.', a: 'Line maintenance, base (heavy) maintenance, engine shop visits, and component repair.' }]
    }
  });
})();
