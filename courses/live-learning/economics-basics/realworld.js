/* Economics Basics track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and realworld.css. Every class and id starts with ecb-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared helpers (the same block in every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="ecb-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  /* fmt('Surplus of {0} cups', 300): one whole sentence per string, so it translates as a whole */
  var fmt = function (s) { var v = [].slice.call(arguments, 1); return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k]; }); };
  var num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var pct = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d === undefined ? 1 : d) + '%'; };
  var close = function (x, y, e) { return Math.abs(x - y) <= (e || 1e-9); };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ecb-moral hidden' }); };
  var sideCard = function (id, x, y, w, t) { return I(id, x, y, '', { w: w, cls: 'card ' + (t || 'gray') + ' ecb-side hidden' }); };
  var side = function (a, id, title, rows) { a.text(id, hd(title) + rows.join('')); };
  /* notes panel: pairs of [key, line]; at('k1', 'k2') -> line index (or array), so translations never break it */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('economics-basics ' + name + ': no note line ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* stage(prefix, html) -> paint(a, 'short ids'): shows exactly those items, draws exactly those wires.
   * Items or wires with class ecb-fix are always on. Every step calls it, so a jump paints the full end state. */
  var stage = function (pfx, html) {
    var items = [], wires = [], re = /id="([^"]+)" class="([^"]*)"/g, m;
    while ((m = re.exec(html))) {
      if (/\becb-fix\b/.test(m[2])) continue;
      if (/^wire\b/.test(m[2])) wires.push(m[1]); else if (/^item\b/.test(m[2])) items.push(m[1]);
    }
    return function (a, on) {
      var keep = {};
      on.split(/\s+/).filter(Boolean).forEach(function (k) {
        if (items.indexOf(pfx + k) < 0 && wires.indexOf(pfx + k) < 0) throw new Error('economics-basics: unknown stage id ' + pfx + k);
        keep[pfx + k] = 1;
      });
      var off = items.filter(function (k) { return !keep[k]; }), shown = items.filter(function (k) { return keep[k]; });
      if (off.length) a.hide(off);
      if (shown.length) a.show(shown);
      wires.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    };
  };
  /* a chart: b = { x, y, w, h, xmax, ymax }; returns pixel maps, axis html/wires and the short ids of the axes */
  var chart = function (pfx, k, b, o) {
    var X = function (v) { return b.x + v / b.xmax * b.w; }, Y = function (v) { return b.y + b.h - v / b.ymax * b.h; };
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    var spans = (o.xt || []).map(function (v) { return '<span class="ecb-xt" style="left:' + r1(X(v)) + 'px;top:' + (b.y + b.h + 6) + 'px">' + (o.xf ? o.xf(v) : v) + '</span>'; })
      .concat((o.yt || []).map(function (v) { return '<span class="ecb-yt" style="left:' + (b.x - 6) + 'px;top:' + r1(Y(v)) + 'px">' + (o.yf ? o.yf(v) : v) + '</span>'; }))
      .concat(['<span class="ecb-ttl" style="left:' + (b.x + 8) + 'px;top:' + (b.y - 22) + 'px;width:' + (o.yw || 220) + 'px">' + o.yl + '</span>',
        '<span class="ecb-ttl ecb-r" style="left:' + (b.x + b.w - (o.xw || 200) + 10) + 'px;top:' + (b.y + b.h + 22) + 'px;width:' + (o.xw || 200) + 'px">' + o.xl + '</span>']);
    return {
      X: X, Y: Y, b: b,
      ax: k + 'axx ' + k + 'axy ' + k + 'axl',
      wires: wire(pfx + k + 'axx', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + (b.x + b.w + 12) + ' ' + (b.y + b.h), { cls: 'ecb-ax' }) +
        wire(pfx + k + 'axy', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + b.x + ' ' + (b.y - 12), { cls: 'ecb-ax' }),
      html: I(pfx + k + 'axl', 0, 0, spans.join(''), { w: 800, h: 450, cls: 'ecb-axl hidden' }),
      /* straight line through data points [[x, y], ...] */
      line: function (id, pts, cls) { return wire(pfx + id, pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r1(X(p[0])) + ' ' + r1(Y(p[1])); }).join(' '), { marker: 'none', cls: cls }); },
      /* smooth curve through data points (Catmull-Rom) */
      curve: function (id, pts, cls) {
        var q = pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), d = 'M ' + r1(q[0][0]) + ' ' + r1(q[0][1]);
        for (var i = 0; i < q.length - 1; i++) {
          var p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || q[i + 1];
          d += ' C ' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' +
            r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
        }
        return wire(pfx + id, d, { marker: 'none', cls: cls });
      },
      /* dashed guides from a point down to the x axis and across to the y axis */
      guide: function (id, x, y) {
        return wire(pfx + id, 'M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + r1(X(x)) + ' ' + (b.y + b.h) + ' M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + b.x + ' ' + r1(Y(y)), { marker: 'none', cls: 'ecb-guide' });
      },
      dot: function (id, x, y, t) { return I(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8), '', { w: 16, h: 16, cls: 'ecb-dot ' + (t || 'blue') + ' hidden' }); },
      moveDot: function (a, id, x, y) { a.move(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8)); }
    };
  };

  var S = [];

  /* ======================= 11. Raising prices when costs rise ======================= */
  (function () {
    var p = 'ecb-k-';
    var N = notes('cost-pass-through', [
      ['h1', '# Komorebi Coffee · one Tokyo store · per month'],
      ['c1', 'Cost per cup ¥180 → ¥220 (beans, milk, energy)'],
      ['c2', 'Price ¥480 · 10,000 cups · profit ¥3.0M → ¥2.6M'],
      ['b1', ''],
      ['h2', '# Options (elasticity estimate 1.2)'],
      ['o1', 'Hold ¥480: ¥2.60M'],
      ['o2', 'A · ¥520: −10% cups → ¥2.70M'],
      ['o3', 'B · ¥550: −17.5% cups → ¥2.72M, more regulars lost'],
      ['b2', ''],
      ['h3', '# If elasticity is really 2.0'],
      ['r1', 'A ¥2.50M · B ¥2.34M: both worse than holding'],
      ['r2', 'Break-even for A: cups may fall at most 13.3%'],
      ['b3', ''],
      ['h4', '# Plan'],
      ['p1', 'Test A in 2 stores for 4 weeks vs similar stores'],
      ['p2', 'Announce early, explain why, keep a small ¥480 size'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Price on evidence: estimate, test, then roll out']
    ]);
    var P0 = 480, C0 = 180, C1 = 220, Q0 = 10000;
    var vol = function (P, e) { return Q0 * (1 - e * (P - P0) / P0); };
    var profit = function (P, e, c) { return (P - (c === undefined ? C1 : c)) * vol(P, e); };
    var OPT = [['Before', P0, C0], ['Hold', P0, C1], ['A ¥520', 520, C1], ['B ¥550', 550, C1]];
    var E = [1.2, 2.0];
    var PR = OPT.map(function (o) { return E.map(function (e) { return profit(o[1], e, o[2]); }); });
    var BE = 100 * (1 - profit(P0, 0) / (520 - C1) / Q0);
    if (PR[0][0] !== 3000000 || PR[1][0] !== 2600000 || !close(PR[2][0], 2700000, 1e-6) || !close(PR[3][0], 2722500, 1e-6) ||
      !close(PR[2][1], 2500000, 1e-6) || !close(PR[3][1], 2337500, 1e-6) || !close(vol(520, 1.2), 9000, 1e-9) || !close(vol(550, 1.2), 8250, 1e-9) ||
      !close(BE, 13.33, 0.01)) throw new Error('cost-pass-through: data');
    var BASE = 330, SC = 1 / 15000, GX = function (k) { return 44 + k * 102; };
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 444 ' + BASE, { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'hold', 'M 24 ' + (BASE - PR[1][0] * SC) + ' L 444 ' + (BASE - PR[1][0] * SC), { marker: 'none', cls: 'ecb-guide' })) +
      /* cost stacks */
      [[0, C0, 'Before'], [1, C1, 'Now']].map(function (r) {
        var y = 90 + r[0] * 90, k = r[0];
        return I(p + 'sl' + k, 20, y, r[2], { w: 70, h: 44, cls: 'ecb-bl hidden' }) +
          I(p + 'sc' + k, 98, y, fmt('cost ¥{0}', r[1]), { w: Math.round(r[1] * 0.7), h: 44, cls: 'ecb-seg red hidden' }) +
          I(p + 'sm' + k, 98 + Math.round(r[1] * 0.7), y, fmt('margin ¥{0}', P0 - r[1]), { w: Math.round((P0 - r[1]) * 0.7), h: 44, cls: 'ecb-seg green hidden' });
      }).join('') +
      I(p + 'sh', 30, 50, fmt('One cup at ¥{0}', P0), { w: 400, cls: 'ecb-cap hidden' }) +
      /* profit bars */
      OPT.map(function (o, k) {
        return E.map(function (e, j) {
          var v = PR[k][j], h = Math.round(v * SC);
          return I(p + 'b' + k + j, GX(k) + j * 42, BASE - h, (v / 1e6).toFixed(2), { w: 38, h: h, cls: 'ecb-bar ecb-v ' + (k === 0 ? 'gray' : j ? 'red' : 'blue') + ' hidden' });
        }).join('') + I(p + 'l' + k, GX(k) - 10, BASE + 6, o[0], { w: 100, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'ph', 30, 30, 'Gross profit per month (¥ million)', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'key', 40, 366, '<span class="ecb-mini blue" style="width:14px"></span>elasticity 1.2 <span class="ecb-mini red" style="width:14px;margin-left:10px"></span>elasticity 2.0', { cls: 'ecb-cap hidden' }) +
      I(p + 'pilot', 30, 60, '', { w: 410, cls: 'card blue ecb-side hidden' }) +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', 'Know your break-even, test small, then decide');
    var paint = stage(p, html);
    var STACK = 'sh sl0 sc0 sm0 sl1 sc1 sm1', AX = 'base ph l0 l1 l2 l3';
    S.push({
      level: 'pro', id: 'cost-pass-through', title: 'Raising Prices When Costs Rise', pillar: 'Pricing', file: 'pricing.md',
      tag: 'Costs went up ¥40 a cup. Should the café raise its price, and by how much? Use <b>elasticity</b>, a <b>break-even</b> and a <b>test</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'c1'), say: 'Komorebi Coffee (fictional) sells a latte for ¥480. Beans, milk and energy pushed the cost per cup from <b>¥180 to ¥220</b>.', run: function (a) {
          side(a, p + 'side', 'The squeeze', [li('Imported beans got dearer, partly from the weak yen.'), li(fmt('Margin per cup: ¥{0} → <b>¥{1}</b>', P0 - C0, P0 - C1), 'ecb-no')]);
          paint(a, STACK + ' side');
        }, wait: 3800 },
        { line: N.at('c2', 'o1'), say: 'At 10,000 cups a month, gross profit falls from <b>¥3.0M to ¥2.6M</b> if nothing changes. Holding the price is also a decision.', run: function (a) {
          side(a, p + 'side', 'Do nothing', [li(fmt('Before: ¥{0} × {1} = <b>¥{2}</b>', P0 - C0, num(Q0), num(PR[0][0]))), li(fmt('Now: ¥{0} × {1} = <b>¥{2}</b>', P0 - C1, num(Q0), num(PR[1][0])), 'ecb-no')]);
          paint(a, AX + ' b00 b10 side');
        }, wait: 3800 },
        { line: N.at('h2', 'o2'), say: 'Last year’s small price change suggests an elasticity of about <b>1.2</b>. At ¥520 (+8.3%) cups fall ~10% to 9,000: profit <b>¥2.70M</b>.', run: function (a) {
          side(a, p + 'side', 'Option A · ¥520', [li(fmt('Price +{0}% × 1.2 = cups −{1}%', (100 * 40 / P0).toFixed(1), (1.2 * 100 * 40 / P0).toFixed(0))), li(fmt('(¥520 − ¥220) × {0} = <b>¥{1}</b>', num(vol(520, 1.2)), num(PR[2][0])), 'ecb-yes')]);
          paint(a, AX + ' hold b00 b10 b20 side');
        }, wait: 4000 },
        { line: N.at('o3'), say: 'At ¥550 profit is a little higher, <b>¥2.72M</b>, but 1,750 fewer cups a month: more regulars try the convenience store next door and may not return.', run: function (a) {
          side(a, p + 'side', 'Option B · ¥550', [li(fmt('Cups −{0}% → {1}', (1.2 * 100 * 70 / P0).toFixed(1), num(vol(550, 1.2)))), li(fmt('Profit <b>¥{0}</b>', num(PR[3][0])))]);
          paint(a, AX + ' hold b00 b10 b20 b30 side');
        }, wait: 4000 },
        { line: N.at('h3', 'r1'), say: 'The elasticity is only an <b>estimate</b>. If buyers react like 2.0, both rises earn <b>less</b> than holding: A ¥2.50M, B ¥2.34M.', run: function (a) {
          side(a, p + 'side', 'Sensitivity', ['<table class="ecb-tbl"><tr><th></th><th>e 1.2</th><th>e 2.0</th></tr>' +
            OPT.slice(1).map(function (o, k) { return '<tr><td>' + o[0] + '</td><td>' + (PR[k + 1][0] / 1e6).toFixed(2) + '</td><td>' + (PR[k + 1][1] / 1e6).toFixed(2) + '</td></tr>'; }).join('') + '</table>',
            li('B is the riskier bet.', 'ecb-no')]);
          paint(a, AX + ' hold key b00 b10 b11 b20 b21 b30 b31 side');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'A cleaner question: how many cups can A lose and still beat holding? ¥2.6M ÷ ¥300 = 8,667 cups, so a fall of up to <b>13.3%</b>.', run: function (a) {
          side(a, p + 'side', 'Break-even volume', [li(fmt('¥{0} ÷ ¥{1} ≈ {2} cups', num(PR[1][0]), 520 - C1, num(PR[1][0] / (520 - C1)))), li(fmt('A wins if cups fall less than <b>{0}%</b>.', BE.toFixed(1)), 'ecb-hi')]);
          paint(a, AX + ' hold key b10 b20 b21 side');
        }, wait: 4000 },
        { line: N.at('h4', 'p1'), say: 'So <b>test</b>: raise to ¥520 in 2 of the 12 stores for 4 weeks and compare cups with similar stores that kept ¥480.', run: function (a) {
          a.text(p + 'pilot', hd('Pilot plan') + li('<b>Test</b>: 2 stores at ¥520 · <b>control</b>: 2 similar stores at ¥480.') +
            li('<b>Measure</b>: cups per day, regulars’ visits, average spend.') + li(fmt('<b>Stop rule</b>: cups down more than {0}% → roll back.', Math.round(BE))));
          side(a, p + 'side', 'Why a control group?', [li('Weather, holidays and a new office nearby also change sales.'), li('Comparing with similar stores separates the price effect.')]);
          paint(a, 'pilot side');
        }, wait: 4200 },
        { line: N.at('p2'), say: 'How you raise matters too. In Japan, firms usually <b>announce</b> price revisions in advance with the reason; quietly shrinking the cup is often criticised.', run: function (a) {
          a.text(p + 'pilot', hd('Other levers') + li('Keep a small size at ¥480 for price-sensitive regulars.') + li('Add a premium size or a set with a pastry.') + li('Cut waste: milk, opening hours, energy.'));
          side(a, p + 'side', 'Communicating it', [li('Notice in store two weeks before.'), li('Say what changed (beans, milk, energy).'), li('Shrinking the cup quietly is called a <b>stealth price rise</b> and can hurt trust.', 'ecb-no')]);
          paint(a, 'pilot side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: 'Cost rises force a choice. Compare options on <b>profit</b>, not price, know the break-even, and let a small test decide.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Holding the price is a choice with a cost.'), li('Elasticity is an estimate: run a sensitivity.'), li('Break-even volume + pilot + clear message.')]);
          paint(a, AX + ' hold key b00 b10 b11 b20 b21 b30 b31 side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. A weak yen: winners and losers ======================= */
  (function () {
    var p = 'ecb-l-';
    var N = notes('weak-yen', [
      ['h1', '# The exchange rate'],
      ['x1', 'The price of one currency in another: ¥ per $1'],
      ['x2', '¥110 → ¥150 per dollar = a weaker yen'],
      ['b1', ''],
      ['h2', '# Winners and losers'],
      ['w1', 'Exporter: a $50,000 machine → ¥5.5M becomes ¥7.5M'],
      ['w2', 'Importer: $200,000 of beans a month → ¥22M becomes ¥30M'],
      ['w3', 'Inbound tourism up · households pay more for imports'],
      ['b2', ''],
      ['h3', '# What a company can do'],
      ['d1', 'Pass on the cost · absorb it · switch suppliers'],
      ['d2', 'Forward contract: lock ¥140 for 6 months → ¥28M'],
      ['d3', 'Natural hedge: match the currency of costs and sales'],
      ['b3', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Plan for a range of rates, not one forecast']
    ]);
    var R0 = 110, R1 = 150, FWD = 140, MACH = 50000, BEANS = 200000;
    var M = function (usd, r) { return usd * r / 1e6; };
    var SCN = [130, 150, 155];
    if (M(MACH, R0) !== 5.5 || M(MACH, R1) !== 7.5 || M(BEANS, R0) !== 22 || M(BEANS, R1) !== 30 || M(BEANS, FWD) !== 28 ||
      Math.round(100 * (R1 / R0 - 1)) !== 36 || M(BEANS, SCN[0]) !== 26 || M(BEANS, SCN[2]) !== 31) throw new Error('weak-yen: data');
    var GX0 = 40, GW = 400, gx = function (r) { return GX0 + (r - 100) / 60 * GW; };
    var XS = 40, IS = 10;
    var html = svg(wire(p + 'track', 'M ' + GX0 + ' 76 L ' + (GX0 + GW) + ' 76', { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'ticks', 0, 0, [100, 110, 120, 130, 140, 150, 160].map(function (r) { return '<span class="ecb-xt" style="left:' + gx(r) + 'px;top:86px">¥' + r + '</span>'; }).join(''), { w: 800, h: 450, cls: 'ecb-axl hidden' }) +
      I(p + 'gh', GX0, 30, 'Yen per US dollar', { w: 160, cls: 'ecb-cap hidden' }) +
      I(p + 'gs', GX0 + 170, 30, '← stronger yen · weaker yen →', { w: 230, cls: 'ecb-cap ecb-r hidden' }) +
      I(p + 'mk', gx(R0) - 9, 67, '', { w: 18, h: 18, cls: 'ecb-dot purple hidden' }) +
      I(p + 'mt', gx(R0) - 40, 104, '', { w: 80, cls: 'ecb-tag purple ecb-c hidden' }) +
      I(p + 'xl', 20, 150, '<div><b>Minato Robotics</b><br><small>exporter · one machine</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'xb', 152, 150, '', { w: 220, h: 44, cls: 'ecb-bar green hidden' }) +
      I(p + 'il', 20, 220, '<div><b>Sakura Foods</b><br><small>importer · beans per month</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'ib', 152, 220, '', { w: 220, h: 44, cls: 'ecb-bar red hidden' }) +
      I(p + 'hl', 20, 290, '<div><b>Hedged</b><br><small>forward at ¥140</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'hb', 152, 290, fmt('¥{0}M', M(BEANS, FWD)), { w: Math.round(M(BEANS, FWD) * IS), h: 44, cls: 'ecb-bar blue hidden' }) +
      I(p + 'ht', 152 + Math.round(M(BEANS, FWD) * IS) + 8, 300, 'fixed whatever happens', { w: 160, cls: 'ecb-cap hidden' }) +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', 'A currency move shifts money between winners and losers');
    var paint = stage(p, html);
    var G = 'track ticks gh gs mk mt';
    var rate = function (a, r) {
      a.move(p + 'mk', Math.round(gx(r) - 9), 67);
      a.move(p + 'mt', Math.round(gx(r) - 40), 104); a.text(p + 'mt', '¥' + r);
      a.css(p + 'xb', 'width', Math.round(M(MACH, r) * XS) + 'px'); a.text(p + 'xb', fmt('¥{0}M', M(MACH, r).toFixed(1)));
      a.css(p + 'ib', 'width', Math.round(M(BEANS, r) * IS) + 'px'); a.text(p + 'ib', fmt('¥{0}M', M(BEANS, r)));
    };
    S.push({
      level: 'pro', id: 'weak-yen', title: 'A Weak Yen: Winners and Losers', pillar: 'Trade', file: 'weak-yen.md',
      tag: 'When the yen weakens, exporters earn more yen and importers pay more: plan for a <b>range</b> of rates.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'x1'), say: 'An <b>exchange rate</b> is the price of one currency in another. At ¥110 per dollar, $1 costs ¥110.', run: function (a) {
          rate(a, R0);
          side(a, p + 'side', 'Reading the rate', [li('Quoted as <b>yen per US dollar</b>.'), li('More yen per dollar = a <b>weaker</b> yen.'), li('Rates move with interest rates, trade and risk.')]);
          paint(a, G + ' side');
        }, wait: 3600 },
        { line: N.at('x2'), say: 'The yen weakens to <b>¥150</b>: each dollar now costs 36% more yen. In 2022–2024 the actual yen went past ¥150 per dollar at times.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'A weaker yen', [li(fmt('¥{0} → ¥{1} per dollar', R0, R1)), li('A big gap in interest rates between Japan and the US was one reason.')]);
          paint(a, G + ' side');
        }, wait: 3800 },
        { line: N.at('h2', 'w1'), say: 'Minato Robotics sells a machine for <b>$50,000</b>. At ¥110 that was ¥5.5M; at ¥150 it is <b>¥7.5M</b>, for the same machine.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Exporter: a winner', [li('Same dollar price, more yen.', 'ecb-yes'), li('Or cut the dollar price to win more orders.'), li('But imported parts and energy also cost more.')]);
          paint(a, G + ' xl xb side');
        }, wait: 3800 },
        { line: N.at('w2'), say: 'Sakura Foods imports <b>$200,000</b> of coffee beans a month. The bill rises from ¥22M to <b>¥30M</b>.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Importer: a loser', [li(fmt('Cost +¥{0}M a month.', M(BEANS, R1) - M(BEANS, R0)), 'ecb-no'), li('Cafés that buy its beans will feel it next.')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('w3'), say: 'Visitors find Japan cheaper: inbound tourism reached record numbers in 2024. Households pay more for imported fuel and food.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Across the economy', [li('<b>Winners</b>: exporters, tourism, firms with overseas income.', 'ecb-yes'), li('<b>Losers</b>: importers, households buying imported energy and food.', 'ecb-no')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('h3', 'd1'), say: 'Sakura Foods can <b>pass on</b> the cost (risking sales), <b>absorb</b> it (losing profit), or <b>switch</b> to other suppliers.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Options', [li('<b>Pass on</b>: raise prices to cafés.'), li('<b>Absorb</b>: accept a lower margin for a while.'), li('<b>Switch</b>: other origins or blends.'), li('<b>Hedge</b>: fix the rate in advance.')]);
          paint(a, G + ' il ib side');
        }, wait: 3800 },
        { line: N.at('d2'), say: 'A <b>forward contract</b> fixes ¥140 per dollar for the next 6 months: the bill is <b>¥28M</b> whether the yen goes to 130 or 155.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Hedged vs not, per month', ['<table class="ecb-tbl"><tr><th>Rate</th><th>Unhedged</th><th>Hedged</th></tr>' +
            SCN.map(function (r) { return '<tr><td>¥' + r + '</td><td>¥' + M(BEANS, r) + 'M</td><td>¥' + M(BEANS, FWD) + 'M</td></tr>'; }).join('') + '</table>',
            li('Hedging buys <b>certainty</b>, not a better price: at ¥130 you would pay more.')]);
          paint(a, G + ' il ib hl hb ht side');
        }, wait: 4200 },
        { line: N.at('d3'), say: 'A <b>natural hedge</b> matches currencies: an exporter that also buys parts in dollars, or builds near its customers, is hit less by any move.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Natural hedge', [li('Dollar costs offset dollar sales.'), li('Many Japanese makers produce abroad for this reason, among others.'), li('Hedging products are complex: check with your bank and the official rules.')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Nobody can forecast exchange rates reliably. Know <b>who wins and who loses</b>, and plan for a range of rates. General education, not investment advice.', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'Remember', [li('Weak yen: exporters and tourism gain; importers pay more.'), li('Choose: pass on, absorb, switch or hedge.'), li('Plan with ranges, not one number.')]);
          paint(a, G + ' xl xb il ib hl hb side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 13. When interest rates rise ======================= */
  (function () {
    var p = 'ecb-m-';
    var N = notes('rate-rise', [
      ['h1', '# Rates rise after years near zero'],
      ['a1', 'Variable-rate borrowers feel it first; savers gain'],
      ['b1', ''],
      ['h2', '# Tanaka Metal · ¥100M variable loan'],
      ['f1', '1.0% → 1.5%: interest ¥1.0M → ¥1.5M a year'],
      ['f2', 'Interest cover: profit ¥6M ÷ interest = 6.0× → 4.0×'],
      ['f3', 'Stress test at 2.5%: ¥2.5M, cover 2.4×'],
      ['f4', 'New machine earns 4%: the margin over the loan rate shrinks'],
      ['b2', ''],
      ['h3', '# The Ito family · ¥30M variable mortgage, 35 years'],
      ['m1', '0.5% → 1.0%: ¥77,876 → ¥84,686 a month'],
      ['m2', 'Check your contract: payment-change rules differ'],
      ['b3', ''],
      ['h4', '# Savers'],
      ['s1', '¥5M deposit: 0.02% → 0.2% = ¥1,000 → ¥10,000 a year'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Stress-test at a higher rate before you need to']
    ]);
    var LOAN = 100e6, OP = 6e6, RT = [0.01, 0.015, 0.025];
    var INT = RT.map(function (r) { return LOAN * r; }), COV = INT.map(function (i) { return OP / i; });
    var RET = 0.04;
    var pay = function (P, y, n) { var r = y / 12; return P * r / (1 - Math.pow(1 + r, -n)); };
    var MR = [0.005, 0.01, 0.015], MP = MR.map(function (r) { return pay(30e6, r, 420); });
    var DEP = 5e6, DR = [0.0002, 0.002], DI = DR.map(function (r) { return DEP * r; });
    if (Math.round(INT[0]) !== 1e6 || Math.round(INT[1]) !== 1.5e6 || Math.round(INT[2]) !== 2.5e6 || !close(COV[0], 6) || !close(COV[1], 4) || !close(COV[2], 2.4) ||
      Math.round(MP[0]) !== 77876 || Math.round(MP[1]) !== 84686 || Math.round(MP[2]) !== 91855 || Math.round(DI[0]) !== 1000 || Math.round(DI[1]) !== 10000) throw new Error('rate-rise: data');
    var BASE = 320;
    var vbar = function (id, x, h, label, t) { return I(p + id, x, BASE - h, label, { w: 64, h: h, cls: 'ecb-bar ecb-v ' + t + ' hidden' }); };
    var cap = function (id, x, text) { return I(p + id, x - 18, BASE + 6, text, { w: 100, cls: 'ecb-cap ecb-c hidden' }); };
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 444 ' + BASE, { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'ret', 'M 24 ' + (BASE - RET * 100 * 55) + ' L 444 ' + (BASE - RET * 100 * 55), { marker: 'none', cls: 'ecb-green ecb-ghost' })) +
      [['Business', 'Tanaka Metal · loan', '↓ pays more', 'red'], ['Household', 'Ito family · mortgage', '↓ pays more', 'amber'], ['Saver', 'deposit account', '↑ earns more', 'green']].map(function (n, k) {
        return I(p + 'a' + k, 40, 50 + k * 96, '<b>' + n[0] + ' · ' + n[1] + '</b><small>' + n[2] + '</small>', { w: 380, h: 64, cls: 'ecb-node ' + n[3] + ' hidden' });
      }).join('') +
      I(p + 'fh', 30, 30, 'Tanaka Metal · interest per year (¥ million)', { w: 410, cls: 'ecb-cap hidden' }) +
      INT.map(function (v, k) { return vbar('i' + k, 70 + k * 130, Math.round(v / 1e6 * 80), (v / 1e6).toFixed(1), ['blue', 'amber', 'red'][k]) + cap('ic' + k, 70 + k * 130, (RT[k] * 100).toFixed(1) + '%'); }).join('') +
      COV.map(function (c, k) { return I(p + 'cv' + k, 70 + k * 130 - 22, BASE - Math.round(INT[k] / 1e6 * 80) - 32, fmt('cover {0}×', c.toFixed(1)), { w: 108, cls: 'ecb-tag ' + ['blue', 'amber', 'red'][k] + ' hidden' }); }).join('') +
      I(p + 'rh', 30, 30, 'Machine return vs loan rate (% a year)', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'rl', 300, BASE - RET * 100 * 55 - 26, fmt('machine earns {0}%', RET * 100), { cls: 'ecb-lbl green hidden' }) +
      RT.map(function (r, k) { return vbar('r' + k, 70 + k * 130, Math.round(r * 100 * 55), (r * 100).toFixed(1) + '%', ['blue', 'amber', 'red'][k]) + cap('rc' + k, 70 + k * 130, fmt('gap {0} pt', ((RET - r) * 100).toFixed(1))); }).join('') +
      I(p + 'mh', 30, 30, 'Ito family · monthly payment', { w: 410, cls: 'ecb-cap hidden' }) +
      MP.map(function (v, k) { return vbar('m' + k, 70 + k * 130, Math.round((v - 60000) / 150), yen(Math.round(v)), ['blue', 'amber', 'red'][k]) + cap('mc' + k, 70 + k * 130, (MR[k] * 100).toFixed(1) + '%'); }).join('') +
      I(p + 'mz', 30, BASE + 40, 'bars start at ¥60,000 to show the change', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'dh', 30, 30, '¥5M deposit · interest per year (before tax)', { w: 410, cls: 'ecb-cap hidden' }) +
      DI.map(function (v, k) { return vbar('d' + k, 120 + k * 160, Math.round(v / 50), yen(v), k ? 'green' : 'gray') + cap('dc' + k, 120 + k * 160, (DR[k] * 100).toFixed(2) + '%'); }).join('') +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', 'Know your exposure, test a higher rate, keep a buffer');
    var paint = stage(p, html);
    S.push({
      level: 'pro', id: 'rate-rise', title: 'When Interest Rates Rise', pillar: 'Money', file: 'rate-rise.md',
      tag: 'Rising rates hit a <b>variable-rate</b> business loan, a home loan and a savings account in different ways. Stress-test before it happens.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'a1'), say: 'After years of near-zero rates in Japan, rates started to rise. Who feels it? <b>Variable-rate borrowers</b> first; <b>savers</b> gain.', run: function (a) {
          side(a, p + 'side', 'Three fictional cases', [li('A metal parts maker with a bank loan.'), li('A family with a home loan.'), li('A saver with a bank deposit.')]);
          paint(a, 'a0 a1 a2 side');
        }, wait: 3600 },
        { line: N.at('h2', 'f1'), say: 'Tanaka Metal owes <b>¥100M</b> at a variable rate. A rise from 1.0% to 1.5% lifts interest from <b>¥1.0M to ¥1.5M</b> a year.', run: function (a) {
          side(a, p + 'side', 'Tanaka Metal', [li(fmt('¥100M × {0}% = ¥{1}M', (RT[0] * 100).toFixed(1), (INT[0] / 1e6).toFixed(1))), li(fmt('¥100M × {0}% = <b>¥{1}M</b>', (RT[1] * 100).toFixed(1), (INT[1] / 1e6).toFixed(1)), 'ecb-no')]);
          paint(a, 'base fh i0 i1 ic0 ic1 side');
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>Interest cover</b> = operating profit ÷ interest. With ¥6M profit it falls from <b>6.0×</b> to <b>4.0×</b>. Banks watch this number.', run: function (a) {
          side(a, p + 'side', 'Interest cover', [li('How many times profit pays the interest.'), li('Lower cover = less room for a bad year.')]);
          paint(a, 'base fh i0 i1 ic0 ic1 cv0 cv1 side');
        }, wait: 3800 },
        { line: N.at('f3'), say: 'A <b>stress test</b> asks: what if rates rise another point? At 2.5% interest is ¥2.5M and cover only <b>2.4×</b>.', run: function (a) {
          side(a, p + 'side', 'Plan before it happens', [li('Fix the rate on part of the loan.'), li('Repay early with spare cash.'), li('Keep a cash buffer of a few months’ costs.')]);
          paint(a, 'base fh i0 i1 i2 ic0 ic1 ic2 cv0 cv1 cv2 side');
        }, wait: 4000 },
        { line: N.at('f4'), say: 'A new machine would earn about <b>4%</b> a year. Borrowing at 1.0% left a 3-point margin; at 2.5% only <b>1.5 points</b> are left for risk.', run: function (a) {
          side(a, p + 'side', 'Hurdle rate', [li('Invest only if the return beats the cost of money <b>plus</b> a margin for risk.'), li('Higher rates kill the weakest projects first: that is how policy cools demand.')]);
          paint(a, 'base rh ret rl r0 r1 r2 rc0 rc1 rc2 side');
        }, wait: 4000 },
        { line: N.at('h3', 'm1'), say: 'The Ito family has a <b>¥30M</b> 35-year variable home loan. From 0.5% to 1.0%, the payment rises by about <b>¥6,800</b> a month.', run: function (a) {
          side(a, p + 'side', 'Monthly payment', MP.map(function (v, k) { return li(fmt('{0}%: <b>{1}</b>', (MR[k] * 100).toFixed(1), yen(Math.round(v))), k === 1 ? 'ecb-hi' : ''); }));
          paint(a, 'base mh m0 m1 m2 mc0 mc1 mc2 mz side');
        }, wait: 4000 },
        { line: N.at('m2'), say: 'Most new home loans in Japan in recent years have been variable. Many delay payment changes, but the extra interest is <b>still owed</b>: check your own contract.', run: function (a) {
          side(a, p + 'side', 'Read the contract', [li('Many variable loans review the payment only every few years and cap each rise.'), li('Delayed is not forgiven: more of each payment goes to interest.', 'ecb-no'), li('General education, not financial advice.')]);
          paint(a, 'base mh m0 m1 m2 mc0 mc1 mc2 mz side');
        }, wait: 4200 },
        { line: N.at('h4', 's1'), say: 'Savers gain: a <b>¥5M</b> deposit going from 0.02% to 0.2% earns <b>¥10,000</b> a year instead of ¥1,000 (before tax).', run: function (a) {
          side(a, p + 'side', 'Savers', [li('Ten times the interest, but still below inflation of about 2%.'), li('Real return = rate − inflation.')]);
          paint(a, 'base dh d0 d1 dc0 dc1 side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Rate rises move money from borrowers to savers. Know your <b>exposure</b>, test a higher rate, and decide fixed or variable on purpose.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Interest cover and payment at +1 point.'), li('Investments must beat the new cost of money.'), li('Check official sources and your contracts.')]);
          paint(a, 'a0 a1 a2 side moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cost-pass-through': {
      facts: [
        ['Cost pass-through', 'How much of a cost rise a firm moves into its prices'],
        ['Gross profit', '(Price − variable cost per unit) × units sold'],
        ['Break-even volume', 'Units needed at the new price to earn the old profit'],
        ['Sensitivity analysis', 'Re-running a decision with different assumptions (e.g. elasticity 1.2 vs 2.0)'],
        ['Control group', 'Similar stores or customers that keep the old price, to isolate the effect'],
        ['ステルス値上げ', '“Stealth price rise”: same price, smaller pack; often criticised in Japan']
      ],
      pitfalls: [
        'Comparing options on revenue or price instead of profit.',
        'Trusting one elasticity estimate without a range.',
        'Testing without a control group, so weather or holidays look like a price effect.'
      ],
      uses: [
        'Food and drink chains in Japan announcing price revisions after cost increases.',
        'Subscription services testing a price rise on a small share of new users first.',
        'Manufacturers negotiating price changes with retailers using cost data.'
      ],
      interview: [
        { q: 'Costs rose 10%. Should we raise prices 10%?', a: 'Not automatically. Estimate how volume reacts, compare profit for several prices, find the break-even volume, and test before a full roll-out.' },
        { q: 'How would you measure the effect of a price change in a few stores?', a: 'Compare the test stores with similar control stores over the same weeks (a difference-in-differences view), and track volume, visits and average spend.' }
      ]
    },
    'weak-yen': {
      facts: [
        ['Exchange rate', 'The price of one currency in another (Japan: yen per US dollar)'],
        ['Weak yen (円安)', 'More yen per dollar: exports earn more yen, imports cost more'],
        ['Strong yen (円高)', 'Fewer yen per dollar: imports cheaper, exporters earn less'],
        ['Forward contract', 'An agreement now to exchange currency later at a fixed rate'],
        ['Natural hedge', 'Costs and revenues in the same currency offset each other'],
        ['Pass-through', 'How much an exchange-rate move shows up in local prices']
      ],
      pitfalls: [
        'Calling a weak yen simply good or bad: it moves money between groups.',
        'Hedging to “win”: a hedge removes uncertainty and can cost you if the rate moves your way.',
        'Forgetting that exporters also import parts and energy.'
      ],
      uses: [
        'Japanese manufacturers publish the exchange rate their annual plan assumes.',
        'Importers of food and energy hedge part of their future dollar purchases.',
        'Hotels and retailers prepare for more overseas visitors when the yen is weak.'
      ],
      interview: [
        { q: 'The yen weakens 10%. Which of our clients are most at risk?', a: 'Those that buy in dollars and sell in yen with thin margins and little pricing power, such as food or energy importers.' },
        { q: 'Why might a company hedge only part of its exposure?', a: 'To reduce risk while keeping some benefit if the rate moves favourably, and because future volumes are uncertain.' }
      ]
    },
    'rate-rise': {
      facts: [
        ['Variable (floating) rate', 'Follows a market reference rate; changes over the loan'],
        ['Fixed rate', 'Stays the same for an agreed period'],
        ['Interest cover', 'Operating profit ÷ interest expense'],
        ['Stress test', 'Checking the effect of a worse scenario, such as +1 percentage point'],
        ['Hurdle rate', 'The minimum return a project must earn to be worth doing'],
        ['Percentage point', 'The difference between two rates: 1.0% → 1.5% is +0.5 point (+50%)']
      ],
      pitfalls: [
        'Confusing percentage points with percent changes.',
        'Assuming a delayed payment change means the extra interest disappears.',
        'Fixing all debt at the peak of rate fears without comparing the cost.'
      ],
      uses: [
        'Finance teams stress-testing loan covenants after a central bank decision.',
        'Families comparing fixed and variable home loans.',
        'Companies re-ranking investment projects when the cost of borrowing changes.'
      ],
      interview: [
        { q: 'Our loan rate went from 1.0% to 1.5%. Is that a 0.5% or a 50% rise?', a: 'Both, in different senses: +0.5 percentage point, which is a 50% increase in the rate and in the interest bill.' },
        { q: 'How would you advise a small firm worried about rising rates?', a: 'Measure exposure, stress-test cover at +1–2 points, consider fixing part of the debt, keep a cash buffer, and re-check investments against the new cost of money. Point them to their bank and official sources.' }
      ]
    }
  });
})();
