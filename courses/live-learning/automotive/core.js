/* Automotive track — Foundations (level 'core'): how a car maker makes money, the supplier pyramid,
 * dealers and after-sales, vehicle programmes and platforms.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * AUTV.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Every step paints its full end state: render(a, k) sets every value for step k and returns the ids that
 * are visible; AUTV hides the rest. So a deep link or a jump lands on the same picture as playback.
 * window.AUTV holds small helpers shared by every level file of this track (classes aut-*, CSS in core.css).
 * People, companies and figures are fictional examples (Hoshizora Motors is not a real company);
 * prices are example prices. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var JA = document.documentElement.lang === 'ja';

  var AUTV = window.AUTV = {
    TONES: TONES,
    ja: JA,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    num: function (n) { return n.toLocaleString('en-US'); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    /* large yen amounts: ¥144bn / ¥400M in English, 1,440億円 / 4億円 / 4,500万円 in Japanese */
    big: function (n) {
      var f = function (v) { return v.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
      if (JA) return n >= 1e8 ? f(n / 1e8) + '億円' : f(n / 1e4) + '万円';
      return n >= 1e9 ? '¥' + f(n / 1e9) + 'bn' : '¥' + f(n / 1e6) + 'M';
    },
    pct: function (v, max, d) { var p = Math.pow(10, d || 0); return (Math.round(v / max * 100 * p) / p) + '%'; },
    sq: function (t) { return '<span class="aut-sq" style="--c:var(--' + t + ')"></span>'; },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw, vw) {
      return '<div class="aut-brow" id="' + id + '" style="' + (lw ? '--lw:' + lw + 'px;' : '') + (vw ? '--vw:' + vw + 'px' : '') + '"><span>' + label + '</span>' +
        '<div class="aut-btr"><i class="aut-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    /* a registry of the items one lesson shows and hides; every item starts hidden */
    reg: function () {
      var ids = [], wires = [];
      var R = {
        I: function (id, x, y, html, o) {
          o = o || {}; ids.push(id);
          return I(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        /* a row inside a card: label left, value (#vid) right */
        row: function (id, label, vid, cls) {
          ids.push(id);
          return '<div class="aut-row ' + (cls || '') + ' hidden" id="' + id + '"><i>' + label + '</i><b id="' + vid + '"></b></div>';
        },
        part: function (id, html, cls) { ids.push(id); return '<div class="' + (cls || '') + ' hidden" id="' + id + '">' + html + '</div>'; },
        w: function (id, d, o) { wires.push(id); return wire(id, d, o); },
        node: function (id, x, y, w, title, sub, t, h) {
          return R.I(id, x, y, title + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'card aut-c aut-node ' + (t || 'gray') });
        },
        card: function (id, x, y, w, hd, body, t, h) {
          return R.I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, h: h, cls: 'card aut-c ' + (t || 'gray') });
        },
        moral: function (id, text) { return R.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
        paint: function (a, vis) {
          var on = {};
          [].concat(vis).join(' ').split(/\s+/).forEach(function (v) { if (v) on[v] = 1; });
          Object.keys(on).forEach(function (id) {
            if (ids.indexOf(id) < 0 && wires.indexOf(id) < 0) throw new Error('AUTV: unknown id ' + id);
          });
          var sh = [], hd = [], dr = [], ud = [];
          ids.forEach(function (id) { (on[id] ? sh : hd).push(id); });
          wires.forEach(function (id) { (on[id] ? dr : ud).push(id); });
          if (hd.length) a.hide(hd);
          if (sh.length) a.show(sh);
          if (ud.length) a.rm(ud, 'drawn');
          if (dr.length) a.add(dr, 'drawn');
        }
      };
      return R;
    },
    /* build a scene: d = { level, id, title, pillar, file, tag, lines, html, R, steps: [{ at, say, wait }],
       render(a, k) -> visible ids, after(a, k) optional (runs after painting, for staggered reveals) } */
    lesson: function (d) {
      if (d.steps.length < 8 || d.steps.length > 10) throw new Error(d.id + ': needs 8-10 steps');
      return {
        level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, tag: d.tag,
        code: d.lines.join('\n'), html: d.html,
        steps: d.steps.map(function (s, k) {
          return { line: s.at, say: s.say, wait: s.wait || 3600,
            run: function (a) { var v = d.render(a, k); d.R.paint(a, v); if (d.after) d.after(a, k); } };
        })
      };
    },
    svg: svg
  };
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, sq = AUTV.sq, bar = AUTV.bar;

  var S = [];

  /* ======================= 1. How a Car Maker Makes Money ======================= */
  (function () {
    var L = [
      '# How a Car Maker Makes Money',
      'Hoshizora Motors sells the Breeze, a mid-size car',
      '',
      '# The value chain',
      '- Tier 3 → Tier 2 → Tier 1 → OEM → dealer → customer',
      '',
      '# Where the ¥4,000,000 price goes',
      '- Dealer margin and costs: ¥400,000 (10%)',
      '- OEM revenue: ¥3,600,000 per car',
      '',
      '# OEM cost per car',
      '- Parts bought from suppliers: ¥2,520,000 (70%)',
      '- Own assembly (labor, energy, plant): ¥360,000',
      '- R&D and tooling: ¥144bn ÷ 500,000 cars = ¥288,000',
      '- Sales, marketing, warranty, overhead: ¥252,000',
      '- Operating profit: ¥180,000 (5% of OEM revenue)',
      '',
      '# Volume decides',
      '- Only 400,000 cars: R&D ¥360,000 each, profit ¥108,000 (3%)',
      '',
      '# Profit beyond the new car',
      '- Financing, parts and service, used cars, connected services',
      '',
      '# Takeaway',
      '- Thin margins on big volumes; suppliers make most of the value'
    ];
    var at = AUTV.finder(L, 'aut-value-chain');
    var PRICE = 4000000, DEALER = 400000, REV = PRICE - DEALER, PARTS = 2520000, PROD = 360000, SGA = 252000;
    var PROG = 144e9, CARS = 500000, CARS2 = 400000;
    var RD = PROG / CARS, RD2 = PROG / CARS2, PROFIT = REV - PARTS - PROD - RD - SGA, PROFIT2 = REV - PARTS - PROD - RD2 - SGA;
    if (REV !== 3600000 || PARTS / REV !== 0.7 || RD !== 288000 || RD2 !== 360000 || PROFIT !== 180000 || PROFIT2 !== 108000 ||
      PROFIT / REV !== 0.05 || PROFIT2 / REV !== 0.03) throw new Error('aut-value-chain: data drifted');
    var R = AUTV.reg();
    var NODES = [['Tier 3', 'Steel, resin'], ['Tier 2', 'Motors, chips'], ['Tier 1', 'Seats, brakes'], ['OEM', 'Hoshizora'], ['Dealer', 'Sells, services'], ['Customer', 'Pays ¥4.0M']];
    var NT = ['blue', 'blue', 'blue', 'purple', 'green', 'gray'];
    var SEG = ['gray', 'amber', 'blue', 'purple', 'red', 'green'];
    var html = svg([0, 1, 2, 3, 4].map(function (k) {
      var x = 8 + k * 132 + 116;
      return R.w('aut1-w' + k, 'M' + (x + 1) + ' 40 L' + (x + 15) + ' 40', { cls: 'aut-blue' });
    }).join('')) + NODES.map(function (n, k) { return R.node('aut1-n' + k, 8 + k * 132, 14, 116, n[0], n[1], NT[k]); }).join('');
    html += R.card('aut1-price', 16, 92, 470, 'Where the ¥4,000,000 goes',
      '<div class="aut-stack">' + SEG.map(function (t, k) { return '<i class="' + t + '" id="aut1-s' + k + '"></i>'; }).join('') + '</div>' +
      R.row('aut1-r0', sq('gray') + 'Dealer margin and costs', 'aut1-v0') +
      R.row('aut1-r1', 'OEM revenue per car', 'aut1-v1', 'aut-key') +
      R.row('aut1-r2', sq('amber') + 'Parts bought from suppliers', 'aut1-v2') +
      R.row('aut1-r3', sq('blue') + 'Own assembly', 'aut1-v3') +
      R.row('aut1-r4', sq('purple') + 'R&amp;D and tooling', 'aut1-v4') +
      R.row('aut1-r5', sq('red') + 'Sales, warranty, overhead', 'aut1-v5') +
      R.row('aut1-r6', sq('green') + 'Operating profit', 'aut1-v6'), 'gray');
    html += R.card('aut1-vol', 506, 92, 278, 'R&amp;D and tooling per car',
      '<div class="aut-row"><i>Programme cost</i><b>' + big(PROG) + '</b></div>' +
      '<div class="aut-row"><i>Cars over its life</i><b id="aut1-vc"></b></div>' +
      '<div class="aut-row aut-key"><i>Per car</i><b id="aut1-vp"></b></div>', 'purple');
    html += R.card('aut1-pool', 506, 250, 278, 'Profit beyond the new car',
      '<div class="aut-chips"><span class="chip green">Financing &amp; leasing</span><span class="chip green">Parts &amp; service</span>' +
      '<span class="chip green">Used cars</span><span class="chip green">Connected services</span></div>', 'green');
    html += R.moral('aut1-moral', 'Thin margins on big volumes; suppliers make most of the value');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-value-chain', title: 'How a Car Maker Makes Money', pillar: 'Business', file: 'value-chain.md',
      tag: 'A car maker keeps only a <b>thin margin</b> of the price, so <b>volume</b> and suppliers decide its profit.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# How a Car Maker Makes Money', 'Hoshizora Motors sells the Breeze, a mid-size car'),
          say: 'Hoshizora Motors, a fictional car maker, sells the Breeze for <b>¥4,000,000</b>. Where does that money go?' },
        { at: at('# The value chain', '- Tier 3 → Tier 2 → Tier 1 → OEM → dealer → customer'),
          say: 'Behind the car is a chain: materials (<b>Tier 3</b>) → components (<b>Tier 2</b>) → systems (<b>Tier 1</b>) → the <b>OEM</b> that assembles and brands the car → the <b>dealer</b>.' },
        { at: at('# Where the ¥4,000,000 price goes', '- Dealer margin and costs: ¥400,000 (10%)'),
          say: 'The dealer keeps about <b>¥400,000</b> (10%) for showrooms, staff and its own margin.' },
        { at: at('- OEM revenue: ¥3,600,000 per car'),
          say: 'So the OEM receives <b>¥3,600,000</b> per car. All its costs and its profit must fit inside that.' },
        { at: at('# OEM cost per car', '- Parts bought from suppliers: ¥2,520,000 (70%)'),
          say: 'The biggest cost by far: <b>¥2,520,000</b> (70%) for parts bought from suppliers. Most of a car is made outside the OEM.' },
        { at: at('- Own assembly (labor, energy, plant): ¥360,000', '- R&D and tooling: ¥144bn ÷ 500,000 cars = ¥288,000'),
          say: 'Own assembly adds <b>¥360,000</b>. R&amp;D and tooling cost ¥144bn for the whole programme: over 500,000 cars, <b>¥288,000</b> each.', wait: 4200 },
        { at: at('- Sales, marketing, warranty, overhead: ¥252,000', '- Operating profit: ¥180,000 (5% of OEM revenue)'),
          say: 'Sales, warranty and overhead take <b>¥252,000</b>. What is left is <b>¥180,000</b>: a 5% operating margin.' },
        { at: at('# Volume decides', '- Only 400,000 cars: R&D ¥360,000 each, profit ¥108,000 (3%)'),
          say: 'If only <b>400,000</b> cars sell, each carries ¥360,000 of R&amp;D and profit falls to <b>¥108,000</b> (3%). Volume decides.', wait: 4200 },
        { at: at('# Profit beyond the new car', '- Financing, parts and service, used cars, connected services'),
          say: 'Back to plan. Thin new-car margins push makers toward income that lasts for years: <b>financing</b>, <b>parts and service</b>, used cars, connected services.' },
        { at: at('# Takeaway', '- Thin margins on big volumes; suppliers make most of the value'),
          say: 'Takeaway: a car maker earns <b>thin margins on big volumes</b>, and suppliers make most of the value in every car.' }
      ],
      render: function (a, k) {
        var v = ['aut1-price'];
        v.push(k === 0 ? 'aut1-n3 aut1-n5' : 'aut1-n0 aut1-n1 aut1-n2 aut1-n3 aut1-n4 aut1-n5 aut1-w0 aut1-w1 aut1-w2 aut1-w3 aut1-w4');
        var rows = [2, 3, 4, 5, 5, 6, 6];
        rows.forEach(function (from, i) { if (k >= from) v.push('aut1-r' + i); });
        if (k >= 5) v.push('aut1-vol');
        if (k >= 8) v.push('aut1-pool');
        if (k === 9) v.push('aut1-moral');
        var cars = k === 7 ? CARS2 : CARS, rd = PROG / cars, profit = REV - PARTS - PROD - rd - SGA;
        var vals = [yen(DEALER) + ' · 10%', yen(REV), yen(PARTS) + ' · 70%', yen(PROD), yen(rd), yen(SGA), yen(profit) + ' · ' + pct(profit, REV)];
        vals.forEach(function (t, i) { a.text('aut1-v' + i, t); });
        a.text('aut1-vc', num(cars)); a.text('aut1-vp', yen(rd));
        var segs = [DEALER, PARTS, PROD, rd, SGA, profit], segFrom = [2, 4, 5, 5, 6, 6];
        segs.forEach(function (s, i) { a.css('aut1-s' + i, 'width', k >= segFrom[i] ? pct(s, PRICE, 2) : '0%'); });
        if (k === 7) a.add('aut1-r6 aut1-r4', 'aut-bad'); else a.rm('aut1-r6 aut1-r4', 'aut-bad');
        tone(a, 'aut1-n0 aut1-n1 aut1-n2', k === 4 ? 'amber' : 'blue');
        if (k === 2) a.send('aut1-n5', 'aut1-n4', '¥4.0M');
        if (k === 3) a.send('aut1-n4', 'aut1-n3', '¥3.6M');
        if (k === 4) a.send('aut1-n3', 'aut1-n2', '¥2.52M');
        return v;
      }
    }));
  })();

  /* ======================= 2. OEMs and the Supplier Pyramid ======================= */
  (function () {
    var L = [
      '# OEMs and the Supplier Pyramid',
      '- OEM: designs the car, assembles it, owns the brand',
      '- Tier 1: whole systems sold to the OEM (seats, brakes, ECUs)',
      '- Tier 2: components for Tier 1 (motors, foam, chips)',
      '- Tier 3: materials and basic parts (steel, resin, wire)',
      '',
      '# One seat set, several tiers',
      '- Kumo Seats (Tier 1) sells a seat set for ¥120,000',
      '- Inside: 4 motors from Minami Denshi (Tier 2), ¥6,000 each',
      '',
      '# Just in time, in sequence',
      '- Line: 60 cars an hour; seats arrive every 2 hours',
      '- 120 seat sets per truck, already in build order',
      '',
      '# A break deep in the chain',
      '- Resin stops at Tier 3; stock: Tier 2 has 3 days, Tier 1 has 1 day',
      '- Seats at the plant last 2 hours, then the line stops',
      '',
      '# Counting the pyramid',
      '- 1 OEM ← ~250 Tier 1 ← ~2,000 Tier 2 ← many Tier 3',
      '',
      '# Takeaway',
      '- The OEM sees Tier 1; the risk often hides deeper'
    ];
    var at = AUTV.finder(L, 'aut-supplier-pyramid');
    var SEAT = 120000, MOTOR = 6000, NMOT = 4, RATE = 60, EVERY = 2, RESIN_D = 3, MOTOR_D = 1, SEAT_H = 2;
    var MOTORS = MOTOR * NMOT, SETS = RATE * EVERY, STOP_H = (RESIN_D + MOTOR_D) * 24 + SEAT_H;
    if (MOTORS !== 24000 || MOTORS / SEAT !== 0.2 || SETS !== 120 || STOP_H !== 98) throw new Error('aut-supplier-pyramid: data drifted');
    var R = AUTV.reg();
    var LAY = [['OEM', 'designs, assembles, brands', 'purple', 150], ['Tier 1', 'seats · brakes · ECUs', 'blue', 250],
      ['Tier 2', 'motors · foam · chips', 'green', 350], ['Tier 3', 'steel · resin · wire', 'amber', 440]];
    var CNT = ['1', '~250 firms', '~2,000 firms', 'many firms'];
    var html = LAY.map(function (l, k) {
      return R.I('aut2-l' + k, 232 - l[3] / 2, 16 + k * 72, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: l[3], h: 62, cls: 'card aut-c aut-node aut2-layer ' + l[2] });
    }).join('') + CNT.map(function (c, k) { return R.I('aut2-t' + k, 462, 36 + k * 72, c, { cls: 'aut-tag gray' }); }).join('');
    html += R.card('aut2-seat', 540, 16, 244, 'One seat set (per car)',
      '<div class="aut-row"><i>Kumo Seats · Tier 1</i><b>' + yen(SEAT) + '</b></div>' +
      '<div class="aut-row"><i>' + NMOT + ' motors × ' + yen(MOTOR) + '</i><b>' + yen(MOTORS) + '</b></div>' +
      '<div class="aut-row aut-key"><i>Share from Tier 2</i><b>' + pct(MOTORS, SEAT) + '</b></div>', 'blue');
    html += R.card('aut2-jit', 540, 164, 244, 'Just in time, in sequence',
      '<div class="aut-row"><i>Line rate</i><b>' + RATE + ' cars/h</b></div>' +
      '<div class="aut-row"><i>A truck every</i><b>' + EVERY + ' h</b></div>' +
      '<div class="aut-row aut-key"><i>Seat sets per truck</i><b>' + SETS + '</b></div>' +
      '<div class="aut-cap">in build order, no big stock</div>', 'green');
    html += R.card('aut2-rip', 540, 164, 244, 'Resin stops at Tier 3',
      R.row('aut2-q0', 'Tier 2 stock', 'aut2-qv0') + R.row('aut2-q1', 'Tier 1 stock', 'aut2-qv1') +
      R.row('aut2-q2', 'Seats at plant', 'aut2-qv2') + R.row('aut2-q3', 'Line stops after', 'aut2-qv3', 'aut-bad'), 'red');
    html += R.card('aut2-vis', 10, 312, 440, 'What Hoshizora sees',
      '<div class="aut-chips"><span class="chip green">Tier 1: contracts, data</span><span class="chip red">Tier 2–3: mostly blind</span></div>', 'gray');
    html += R.moral('aut2-moral', 'The OEM sees Tier 1; the risk often hides deeper');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-supplier-pyramid', title: 'OEMs and the Supplier Pyramid', pillar: 'Supply chain', file: 'supplier-pyramid.md',
      tag: 'Cars are built by a <b>pyramid of suppliers</b>; a break at the bottom can stop the line at the top.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# OEMs and the Supplier Pyramid', '- OEM: designs the car, assembles it, owns the brand'),
          say: 'At the top sits the <b>OEM</b> (original equipment manufacturer). Hoshizora designs the car, assembles it and owns the brand.' },
        { at: at('- Tier 1: whole systems sold to the OEM (seats, brakes, ECUs)'),
          say: '<b>Tier 1</b> suppliers sell whole systems straight to the OEM: seats, brakes, electronic control units (<b>ECUs</b>).' },
        { at: at('- Tier 2: components for Tier 1 (motors, foam, chips)'),
          say: '<b>Tier 2</b> suppliers make components for Tier 1: electric motors, seat foam, chips.' },
        { at: at('- Tier 3: materials and basic parts (steel, resin, wire)'),
          say: '<b>Tier 3</b> supplies materials and basic parts: steel, plastic resin, copper wire. The pyramid widens at each level.' },
        { at: at('# One seat set, several tiers', '- Kumo Seats (Tier 1) sells a seat set for ¥120,000', '- Inside: 4 motors from Minami Denshi (Tier 2), ¥6,000 each'),
          say: 'Kumo Seats (Tier 1) sells a seat set for <b>¥120,000</b>. Inside are 4 motors from a Tier 2 at ¥6,000 each: <b>20%</b> of the value.', wait: 4000 },
        { at: at('# Just in time, in sequence', '- Line: 60 cars an hour; seats arrive every 2 hours', '- 120 seat sets per truck, already in build order'),
          say: 'Seats arrive <b>just in time, in sequence</b>: a truck every 2 hours with 120 seat sets, already in the order the cars are built.', wait: 4000 },
        { at: at('# A break deep in the chain', '- Resin stops at Tier 3; stock: Tier 2 has 3 days, Tier 1 has 1 day', '- Seats at the plant last 2 hours, then the line stops'),
          say: 'Now resin stops at Tier 3. Tier 2 runs out after 3 days, Tier 1 a day later, and the plant <b>stops after about 4 days</b>.', wait: 4400 },
        { at: at('# Counting the pyramid', '- 1 OEM ← ~250 Tier 1 ← ~2,000 Tier 2 ← many Tier 3'),
          say: 'One OEM buys from about <b>250</b> Tier 1s, who buy from thousands of Tier 2s. Hoshizora has contracts only with Tier 1, so it sees little below.', wait: 4000 },
        { at: at('# Takeaway', '- The OEM sees Tier 1; the risk often hides deeper'),
          say: 'Takeaway: the OEM manages Tier 1, but <b>the risk often hides deeper</b> in the pyramid.' }
      ],
      render: function (a, k) {
        var v = [];
        for (var i = 0; i < 4; i++) if (k >= i) v.push('aut2-l' + i);
        if (k >= 4) v.push('aut2-seat');
        if (k === 5) v.push('aut2-jit');
        if (k === 6) v.push('aut2-rip aut2-q0 aut2-q1 aut2-q2 aut2-q3');
        if (k >= 7) v.push('aut2-t0 aut2-t1 aut2-t2 aut2-t3 aut2-vis');
        if (k === 8) v.push('aut2-moral');
        a.text('aut2-qv0', RESIN_D + ' days'); a.text('aut2-qv1', MOTOR_D + ' day'); a.text('aut2-qv2', SEAT_H + ' h');
        a.text('aut2-qv3', '≈ ' + Math.floor(STOP_H / 24) + ' days');
        LAY.forEach(function (l, i) { tone(a, 'aut2-l' + i, l[2]); });
        if (k === 4) a.send('aut2-l2', 'aut2-l1', '4 motors');
        return v;
      },
      after: function (a, k) {
        if (k !== 6) return;
        [3, 2, 1, 0].forEach(function (i, n) { a.later(150 + n * 450, function () { tone(a, 'aut2-l' + i, 'red'); }); });
        if (!a.instant) {
          a.hide('aut2-q1 aut2-q2 aut2-q3');
          [1, 2, 3].forEach(function (i) { a.later(i * 450, function () { a.show('aut2-q' + i); }); });
        }
      }
    }));
  })();

  /* ======================= 3. Dealers and After-Sales ======================= */
  (function () {
    var L = [
      '# Dealers and After-Sales',
      'Hoshizora Minato, a dealer in Yokohama, in one year',
      '',
      '# Revenue (¥M)',
      '- New cars 4,000 · used cars 1,200',
      '- Service and parts 800 · finance and insurance 100',
      '',
      '# Gross profit (¥M)',
      '- New cars 200 (5%) · used cars 120 (10%)',
      '- Service and parts 360 (45%) · finance and insurance 90 (90%)',
      '',
      '# Where the profit really is',
      '- Service: 13% of revenue, 47% of gross profit',
      '- Absorption: service profit ÷ fixed costs = 360 ÷ 450 = 80%',
      '',
      '# The customer loop',
      '- Sale → warranty service → inspections → trade-in → next sale',
      '',
      '# The OEM side of after-sales',
      '- Genuine parts and accessories earn high margins',
      '- After the warranty, independent garages compete',
      '',
      '# Takeaway',
      '- New cars bring the customer; service keeps the dealer alive'
    ];
    var at = AUTV.finder(L, 'aut-dealers-aftersales');
    var LINES = [['New cars', 4000, 200], ['Used cars', 1200, 120], ['Service &amp; parts', 800, 360], ['Finance &amp; insurance', 100, 90]];
    var REV = 0, GP = 0, FIXED = 450;
    LINES.forEach(function (l) { REV += l[1]; GP += l[2]; });
    var SVC_REV = Math.round(800 / REV * 100), SVC_GP = Math.round(360 / GP * 100), ABS = Math.round(360 / FIXED * 100);
    var MAXR = 4000, MAXG = 360;
    if (REV !== 6100 || GP !== 770 || SVC_REV !== 13 || SVC_GP !== 47 || ABS !== 80) throw new Error('aut-dealers-aftersales: data drifted');
    var R = AUTV.reg();
    var html = R.card('aut3-main', 16, 14, 500, 'Hoshizora Minato dealer, one year (¥M)',
      '<div class="aut1-legend"><span>' + sq('blue') + 'Revenue</span><span>' + sq('green') + 'Gross profit</span><span>each bar to its own scale</span></div>' +
      LINES.map(function (l, k) {
        return '<div class="aut3-grp"><span>' + l[0] + '</span><div class="aut3-bars">' +
          '<div class="aut-btr"><i class="aut-bf blue" id="aut3-g' + k + '-rf"></i></div><b id="aut3-g' + k + '-rv"></b>' +
          '<div class="aut-btr"><i class="aut-bf green" id="aut3-g' + k + '-pf"></i></div><b id="aut3-g' + k + '-pv"></b></div></div>';
      }).join(''), 'gray');
    html += R.card('aut3-share', 532, 14, 252, 'Service and parts',
      '<div class="aut-row"><i>Share of revenue</i><b>' + SVC_REV + '%</b></div>' +
      '<div class="aut-row aut-good"><i>Share of gross profit</i><b>' + SVC_GP + '%</b></div>', 'green');
    html += R.card('aut3-abs', 532, 132, 252, 'Service absorption',
      '<div class="aut-row"><i>Service gross profit</i><b>' + big(360e6) + '</b></div>' +
      '<div class="aut-row"><i>Fixed costs</i><b>' + big(FIXED * 1e6) + '</b></div>' +
      '<div class="aut-row aut-key"><i>Absorption</i><b>' + ABS + '%</b></div>', 'amber');
    var LOOP = ['Sale', 'Warranty service', 'Inspections', 'Trade-in', 'Next sale'];
    html += svg([0, 1, 2, 3].map(function (k) {
      var x = 16 + k * 102 + 88;
      return R.w('aut3-pw' + k, 'M' + (x + 1) + ' 292 L' + (x + 13) + ' 292', { cls: 'aut-green' });
    }).join('') + R.w('aut3-pw4', 'M468 322 Q 264 372 60 322', { cls: 'aut-green dashed' })) +
      LOOP.map(function (t, k) { return R.I('aut3-p' + k, 16 + k * 102, 270, t, { w: 88, cls: 'card aut-c aut3-loop ' + (k === 0 || k === 4 ? 'blue' : 'green') }); }).join('');
    html += R.card('aut3-oem', 532, 262, 252, 'The OEM side',
      '<div class="aut-chips"><span class="chip green">Genuine parts</span><span class="chip green">Accessories</span>' +
      '<span class="chip red">Independent garages</span><span class="chip blue">Remote diagnostics</span></div>', 'purple');
    html += R.moral('aut3-moral', 'New cars bring the customer; service keeps the dealer alive');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-dealers-aftersales', title: 'Dealers and After-Sales', pillar: 'Business', file: 'dealers.md',
      tag: 'A dealer sells cars on thin margins and earns its living from <b>service, parts and finance</b>.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Dealers and After-Sales', 'Hoshizora Minato, a dealer in Yokohama, in one year'),
          say: 'Hoshizora Minato is a fictional dealer in Yokohama. It has four businesses: <b>new cars</b>, <b>used cars</b>, <b>service and parts</b>, <b>finance and insurance</b>.' },
        { at: at('# Revenue (¥M)', '- New cars 4,000 · used cars 1,200', '- Service and parts 800 · finance and insurance 100'),
          say: 'By revenue, new cars dominate: <b>¥4,000M</b> of ¥6,100M. Service and parts look small at ¥800M.' },
        { at: at('# Gross profit (¥M)', '- New cars 200 (5%) · used cars 120 (10%)', '- Service and parts 360 (45%) · finance and insurance 90 (90%)'),
          say: 'Gross profit tells another story. Service and parts earn <b>¥360M</b>, more than new cars (¥200M).' },
        { at: at('- New cars 200 (5%) · used cars 120 (10%)', '- Service and parts 360 (45%) · finance and insurance 90 (90%)'),
          say: 'The margins explain it: new cars <b>5%</b>, used cars 10%, service and parts <b>45%</b>, finance commissions 90%.' },
        { at: at('# Where the profit really is', '- Service: 13% of revenue, 47% of gross profit'),
          say: 'Service and parts are only <b>13%</b> of revenue but <b>47%</b> of gross profit.' },
        { at: at('- Absorption: service profit ÷ fixed costs = 360 ÷ 450 = 80%'),
          say: 'Dealers track <b>absorption</b>: service gross profit ÷ fixed costs. At 80%, the workshop pays most of the rent and salaries before a single car is sold.', wait: 4400 },
        { at: at('# The customer loop', '- Sale → warranty service → inspections → trade-in → next sale'),
          say: 'The goal is a <b>loop</b>: sell a car, service it under warranty, do the inspections, take it in trade, sell the next car.' },
        { at: at('# The OEM side of after-sales', '- Genuine parts and accessories earn high margins', '- After the warranty, independent garages compete'),
          say: 'The OEM earns from <b>genuine parts</b> and accessories. After the warranty ends, independent garages compete; connected cars and remote diagnostics help keep customers.', wait: 4400 },
        { at: at('# Takeaway', '- New cars bring the customer; service keeps the dealer alive'),
          say: 'Takeaway: <b>new cars bring the customer</b>; service, parts and finance keep the dealer alive.' }
      ],
      render: function (a, k) {
        var v = ['aut3-main'];
        if (k >= 4) v.push('aut3-share');
        if (k >= 5) v.push('aut3-abs');
        if (k >= 6) v.push('aut3-p0 aut3-p1 aut3-p2 aut3-p3 aut3-p4 aut3-pw0 aut3-pw1 aut3-pw2 aut3-pw3 aut3-pw4');
        if (k >= 7) v.push('aut3-oem');
        if (k === 8) v.push('aut3-moral');
        LINES.forEach(function (l, i) {
          var g = 'aut3-g' + i;
          a.css(g + '-rf', 'width', k >= 1 ? pct(l[1], MAXR, 1) : '0%');
          a.text(g + '-rv', k >= 1 ? num(l[1]) : '');
          a.css(g + '-pf', 'width', k >= 2 ? pct(l[2], MAXG, 1) : '0%');
          a.text(g + '-pv', k >= 2 ? num(l[2]) + (k >= 3 ? ' · ' + pct(l[2], l[1]) : '') : '');
        });
        return v;
      }
    }));
  })();

  /* ======================= 4. Vehicle Programmes, SOP and Platforms ======================= */
  (function () {
    var L = [
      '# Vehicle Programmes, SOP and Platforms',
      '- A programme: about 3–4 years to build, ~7 years in production',
      '',
      '# Milestones of the Breeze programme',
      '- Concept and business case: months 0–18',
      '- Design freeze at month 18: big changes stop',
      '- Design, prototypes and tests: months 18–36',
      '- Supplier tooling and part approval (PPAP): months 30–40',
      '- Pre-series builds on the real line: months 36–42',
      '- SOP, start of production: month 42',
      '- Facelift at mid-cycle, EOP after about 7 years',
      '',
      '# Cost of a late change (rule of thumb)',
      '- Each gate passed makes a change about 10× dearer',
      '',
      '# Platform sharing',
      '- One platform under a sedan, an SUV and a wagon',
      '- Alone: 3 × ¥100bn = ¥300bn',
      '- Shared: ¥120bn platform + 3 × ¥40bn = ¥240bn',
      '- Over 3,000,000 cars: ¥100,000 → ¥80,000 per car',
      '- Risk: one flaw means a recall on all three',
      '',
      '# Takeaway',
      '- Decide early, freeze on time, share what customers do not see'
    ];
    var at = AUTV.finder(L, 'aut-programmes-sop');
    var ALONE = 100e9, PLAT = 120e9, HAT = 40e9, CARS = 3e6;
    var A3 = 3 * ALONE, SH = PLAT + 3 * HAT, SAVE = A3 - SH, PC1 = A3 / CARS, PC2 = SH / CARS;
    if (A3 !== 300e9 || SH !== 240e9 || SAVE / A3 !== 0.2 || PC1 !== 100000 || PC2 !== 80000) throw new Error('aut-programmes-sop: data drifted');
    var R = AUTV.reg();
    var BLK = [['Concept &amp; business case', 'Months 0–18'], ['Design &amp; prototypes', 'Months 18–36'], ['Tooling &amp; PPAP', 'Months 30–40'],
      ['Pre-series builds', 'Months 36–42'], ['SOP', 'Month 42'], ['Production, facelift, EOP', 'Months 42–126']];
    var html = BLK.map(function (b, k) { return R.I('aut4-b' + k, 8 + k * 132, 16, b[0] + '<small>' + b[1] + '</small>', { w: 120, cls: 'card aut-c aut4-blk blue' }); }).join('');
    html += R.I('aut4-fz', 70, 94, 'Design freeze · month 18', { cls: 'aut-tag red' });
    var COST = [['At concept', '×1'], ['After design freeze', '×10'], ['After tooling is cut', '×100'], ['After SOP', '×1,000']];
    html += R.card('aut4-cost', 16, 130, 360, 'Cost of a late change (log scale)',
      COST.map(function (c, k) { return R.part('aut4-c' + k, bar('aut4-cb' + k, c[0], k < 2 ? 'amber' : 'red', 150, 56)); }).join('') +
      '<div class="aut-cap">rule of thumb: about 10× per gate</div>', 'amber');
    html += R.card('aut4-plat', 392, 130, 392, 'Platform sharing: one base, three cars',
      '<div class="aut4-hat"><span>Sedan</span><span>SUV</span><span>Wagon</span></div>' +
      '<div class="aut4-base">HP-1 platform: floor, axles, electronics</div>' +
      R.row('aut4-p0', 'Each car alone', 'aut4-pv0') + R.row('aut4-p1', 'Shared platform', 'aut4-pv1', 'aut-good') +
      R.row('aut4-p2', 'Per car (3M cars)', 'aut4-pv2', 'aut-key') + R.row('aut4-p3', 'One flaw → recall on all three', 'aut4-pv3', 'aut-bad'), 'purple');
    html += R.moral('aut4-moral', 'Decide early, freeze on time, share what customers do not see');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-programmes-sop', title: 'Vehicle Programmes, SOP and Platforms', pillar: 'Programmes', file: 'programme.md',
      tag: 'A car is a multi-year <b>programme</b> that runs to <b>SOP</b>; shared <b>platforms</b> spread its cost.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Vehicle Programmes, SOP and Platforms', '- A programme: about 3–4 years to build, ~7 years in production', '- Concept and business case: months 0–18'),
          say: 'A new car is a <b>programme</b>: roughly 3–4 years of development, then about 7 years in production. The Breeze starts with a concept and a business case.', wait: 4200 },
        { at: at('- Design freeze at month 18: big changes stop'),
          say: 'At month 18 comes the <b>design freeze</b>. After it, every change costs far more, so arguments must happen early.' },
        { at: at('- Design, prototypes and tests: months 18–36'),
          say: 'Engineers build <b>prototypes</b> and test them: crash, durability, cold and heat, software.' },
        { at: at('- Supplier tooling and part approval (PPAP): months 30–40'),
          say: 'Suppliers cut <b>tooling</b> and prove each part and process with a <b>PPAP</b> (production part approval process) before the OEM accepts it.', wait: 4200 },
        { at: at('- Pre-series builds on the real line: months 36–42'),
          say: '<b>Pre-series</b> cars are built on the real line, with real tools, to find problems before customers do.' },
        { at: at('- SOP, start of production: month 42'),
          say: '<b>SOP</b> (start of production) at month 42. The plant ramps up to full rate over the following weeks.' },
        { at: at('- Facelift at mid-cycle, EOP after about 7 years'),
          say: 'A <b>facelift</b> refreshes the car at mid-cycle; production ends (<b>EOP</b>) after about 7 years. Spare parts keep flowing long after.' },
        { at: at('# Platform sharing', '- One platform under a sedan, an SUV and a wagon', '- Alone: 3 × ¥100bn = ¥300bn', '- Shared: ¥120bn platform + 3 × ¥40bn = ¥240bn'),
          say: 'A <b>platform</b> is the shared base. Three cars alone would cost ¥300bn; on one platform, <b>¥240bn</b>: 20% less.', wait: 4200 },
        { at: at('- Over 3,000,000 cars: ¥100,000 → ¥80,000 per car', '- Risk: one flaw means a recall on all three'),
          say: 'Over 3 million cars that is <b>¥80,000</b> per car instead of ¥100,000. The risk: one flaw in the platform means a recall on all three.', wait: 4200 },
        { at: at('# Takeaway', '- Decide early, freeze on time, share what customers do not see'),
          say: 'Takeaway: decide early, <b>freeze on time</b>, and share the parts customers never see.' }
      ],
      render: function (a, k) {
        var v = [], cur = Math.min(k <= 1 ? 0 : k - 1, 5);
        for (var i = 0; i <= cur; i++) v.push('aut4-b' + i);
        for (i = 0; i < 6; i++) tone(a, 'aut4-b' + i, i === 4 && k >= 5 ? 'green' : i === cur && k < 7 ? 'amber' : 'blue');
        if (k >= 1) v.push('aut4-fz aut4-cost aut4-c0 aut4-c1');
        var costFrom = [1, 1, 3, 5];
        COST.forEach(function (c, i) {
          if (k >= costFrom[i]) v.push('aut4-c' + i);
          a.css('aut4-cb' + i + '-f', 'width', k >= costFrom[i] ? (25 * (i + 1)) + '%' : '0%');
          a.text('aut4-cb' + i + '-v', c[1]);
        });
        if (k >= 7) v.push('aut4-plat aut4-p0 aut4-p1');
        if (k >= 8) v.push('aut4-p2 aut4-p3');
        if (k === 9) v.push('aut4-moral');
        a.text('aut4-pv0', '3 × ' + big(ALONE) + ' = ' + big(A3));
        a.text('aut4-pv1', big(SH) + ' · −20%');
        a.text('aut4-pv2', yen(PC1) + ' → ' + yen(PC2));
        a.text('aut4-pv3', '3 models');
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-value-chain': {
      facts: [
        ['OEM', 'Original equipment manufacturer: the car maker that designs, assembles and brands the vehicle'],
        ['Purchased parts', 'Often well over half of the cost of a car; most value is made by suppliers'],
        ['Operating margin', 'Operating profit ÷ revenue; mass-market car makers often earn mid single digits'],
        ['Programme cost', 'R&D and tooling for one model, spread over every car built in its life'],
        ['Profit pools', 'Financing, parts and service, used cars and connected services often earn more per yen than new cars']
      ],
      pitfalls: [
        'Reading the sticker price as OEM revenue: the dealer margin comes off first.',
        'Treating R&D per car as fixed: it depends on how many cars the programme sells.',
        'Ignoring after-sales: over a car’s life, parts and service can earn more than the original sale.'
      ],
      uses: [
        'Sizing an IT or consulting deal: a cost lever worth 1% of purchased parts is huge for an OEM.',
        'Explaining why OEMs push suppliers hard on price every year.',
        'Building a business case for a new model or a connected service.'
      ],
      interview: [
        { q: 'Why do car makers care so much about volume?', a: 'R&D and tooling are fixed for a programme. Spread over fewer cars, each car carries more of it; in the lesson, 400,000 instead of 500,000 cars cut profit per car from ¥180,000 to ¥108,000.' },
        { q: 'Where does most of the value in a car come from?', a: 'From suppliers: purchased parts are about 70% of OEM revenue in the example. The OEM adds design, assembly, the brand and the sales network.' }
      ]
    },
    'aut-supplier-pyramid': {
      facts: [
        ['Tier 1', 'Sells complete systems or modules directly to the OEM (seats, brakes, ECUs, lighting)'],
        ['Tier 2', 'Sells components to Tier 1s (motors, castings, chips, foam)'],
        ['Tier 3', 'Supplies materials and basic parts (steel, resin, wire, fasteners)'],
        ['JIT / JIS', 'Just in time / just in sequence: parts arrive close to use, in build order'],
        ['Visibility', 'OEMs usually have contracts with Tier 1 only; deeper tiers are hard to see']
      ],
      pitfalls: [
        'Thinking a big Tier 1 means low risk: a tiny Tier 2 or 3 part can still stop the line.',
        'Cutting buffer stock everywhere without knowing which parts have a single source.',
        'Assuming suppliers serve only one OEM: most large Tier 1s sell to many car makers.'
      ],
      uses: [
        'Supplier risk mapping: listing sub-tier suppliers for critical parts.',
        'Deciding where to hold safety stock (chips, special resins) and where JIT is safe.',
        'Supply chain software: sequencing calls, advance shipping notices, EDI with Tier 1s.'
      ],
      interview: [
        { q: 'A Tier 3 material stops. Tier 2 holds 3 days, Tier 1 holds 1 day, the plant 2 hours. When does the line stop?', a: 'After about 4 days (98 hours). Buffers add up along the chain, and the OEM often learns of the problem late.' },
        { q: 'Why deliver seats in sequence instead of in bulk?', a: 'Every car has its own seat variant. In-sequence delivery puts the right seat at the line at the right time with almost no stock, saving space and money, but it leaves little buffer.' }
      ]
    },
    'aut-dealers-aftersales': {
      facts: [
        ['Dealer', 'Usually an independent business with a franchise from the OEM, selling and servicing its cars'],
        ['Gross profit', 'Revenue − cost of goods; new cars have low gross margins'],
        ['Absorption rate', 'Service and parts gross profit ÷ dealer fixed costs; higher means a safer dealer'],
        ['F&I', 'Finance and insurance: commissions on loans, leases and policies'],
        ['After-sales', 'Everything after the sale: service, parts, accessories, inspections, warranty work']
      ],
      pitfalls: [
        'Judging a dealer by car sales volume only.',
        'Forgetting that independent garages compete hard once the warranty ends.',
        'Treating service as a cost centre instead of the core of the customer relationship.'
      ],
      uses: [
        'Dealer management systems (DMS): sales, workshop, parts, accounting in one tool.',
        'Service reminder and booking apps, linked to connected-car data.',
        'OEM programmes that pay dealers for customer satisfaction and retention.'
      ],
      interview: [
        { q: 'Why can a dealer survive a bad year for new car sales?', a: 'Service, parts and finance earn most of its gross profit. With 80% absorption, the workshop covers most fixed costs on its own.' },
        { q: 'How do connected cars change after-sales?', a: 'Remote diagnostics and service alerts let the OEM and dealer contact the owner first, so the car is more likely to come back to the dealer instead of an independent garage.' }
      ]
    },
    'aut-programmes-sop': {
      facts: [
        ['Programme', 'A model’s full life: concept, development, production and end of production'],
        ['Design freeze', 'The point after which design changes need formal approval and cost much more'],
        ['PPAP', 'Production part approval process: a supplier proves a part and its process before supply starts'],
        ['SOP / EOP', 'Start / end of production; SOP dates drive the whole supply chain'],
        ['Platform', 'A shared base (floor, axles, electronics) used by several models; the visible “top hat” differs']
      ],
      pitfalls: [
        'Letting changes continue after design freeze: tooling and approvals must restart.',
        'Moving SOP without telling suppliers early: their tools and capacity are planned around it.',
        'Sharing too much: cars on one platform can feel the same, and one flaw hits every model.'
      ],
      uses: [
        'Programme management tools (gates, milestones, open issues) at OEMs and Tier 1s.',
        'Product lifecycle management (PLM) to control BOM and change requests.',
        'Supplier nomination: choosing Tier 1s years before SOP.'
      ],
      interview: [
        { q: 'Why does a late change cost so much more?', a: 'After design freeze, a change ripples into drawings, tooling, supplier approvals, tests and software. A common rule of thumb is about 10× more cost for each gate passed.' },
        { q: 'Three models share one platform: ¥120bn plus ¥40bn per top hat. What is the saving against ¥100bn each?', a: '¥300bn − ¥240bn = ¥60bn, or 20%. Over 3 million cars, ¥80,000 instead of ¥100,000 per car.' }
      ]
    }
  });
})();
