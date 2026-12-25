/* Semiconductors & Electronics track — Real world (level 'pro'): an excursion incident in a fab, the Japan
 * market, and a client case on moving a chip to a newer process node (break-even volume, checked below).
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, realworld.css for smc4-*).
 * People, companies and figures are fictional examples (Hoshi Foundry, Kitsune Logic are not real). Japan
 * market facts are kept general and to well-known public points. */
(function () {
  'use strict';
  var I = LL.item;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, usd = SEMI.usd, num = SEMI.num;
  var S = [];

  /* ======================= 1. Incident: A Drifting Chamber ======================= */
  (function () {
    var L = [
      '# Incident: A Drifting Chamber',
      'Saturday 02:10, Hoshi Foundry Line 2 (fictional)',
      '',
      '# Detect',
      '- 02:10 SPC rule B fires on CVD-07 chamber B',
      '- 02:25 The MES puts the chamber on hold: no new lots',
      '',
      '# Contain: which wafers are at risk?',
      '- The drift began 9 lots ago: 9 × 25 = 225 wafers',
      '- 7 lots are still in the fab → hold them',
      '- 2 lots already went on to the customer’s probe test → tell the customer',
      '',
      '# Disposition',
      '- Measure all 225: 150 fine, 50 reworked, 25 scrapped',
      '- Scrap cost: 25 × $4,000 spent so far = $100,000',
      '',
      '# Fix and prevent (8D)',
      '- Root cause: a worn chamber part; maintenance 3 weeks overdue',
      '- Fix: replace the part, requalify the chamber',
      '- Prevent: SPC holds tools automatically; maintenance tracked in the MES',
      '- Customer: a quick first report, then the full 8D report'
    ];
    var at = SEMI.finder(L, 'semi-excursion');
    var LOTS = 9, WPL = 25, IN_FAB = 7, SHIPPED = LOTS - IN_FAB;
    var AT_RISK = LOTS * WPL;
    var DISP = [['Fine', 150, 'smc-k1'], ['Reworked', 50, 'smc-k2'], ['Scrapped', 25, 'smc-k5']];
    var SPENT = 4000, SCRAP = DISP[2][1] * SPENT;
    if (AT_RISK !== 225 || SHIPPED !== 2 || DISP.reduce(function (s, d) { return s + d[1]; }, 0) !== AT_RISK || SCRAP !== 100000) throw new Error('semi-excursion: data drifted');
    var PH = [['Detect', 'amber'], ['Contain', 'red'], ['Disposition', 'purple'], ['Prevent', 'green']];
    var phid = function (k) { return 'smc4-ex-ph' + k; };
    var lot = function (k) { return 'smc4-ex-l' + k; };
    var lots = '';
    for (var k = 0; k < LOTS; k++) lots += '<div class="smc4-lot" id="' + lot(k) + '"><b>' + (k + 1) + '</b><small>25</small></div>';
    var CLK = 'smc4-ex-clock';
    var phase = function (a, n) { PH.forEach(function (p, k) { if (k === n) a.add(phid(k), 'smc-on'); else a.rm(phid(k), 'smc-on'); }); };
    S.push({
      level: 'pro', id: 'semi-excursion', title: 'Incident: A Drifting Chamber', pillar: 'Incident', file: 'excursion.md',
      tag: 'When a tool drifts, act in order: <b>detect, contain, decide, fix</b>, and keep the customer informed.',
      code: L.join('\n'),
      html:
        PH.map(function (p, k) { return I(phid(k), 20 + k * 195, 16, p[0], { w: 175, cls: 'smc-tag hidden', style: '--c:var(--' + p[1] + ')' }); }).join('') +
        I(CLK, 20, 66, '', { w: 230, cls: 'card amber smc4-clock hidden' }) +
        I('smc4-ex-lots', 270, 66, hd('Lots through chamber B since the drift began') + '<div class="smc4-lots">' + lots + '</div>' +
          '<div class="smc-txt" id="smc4-ex-lt"></div>', { w: 510, cls: 'card gray hidden' }) +
        I('smc4-ex-disp', 20, 206, hd('Disposition of 225 wafers') +
          '<div class="smc-stack">' + DISP.map(function (d, k) { return '<i class="' + d[2] + '" id="smc4-ex-s' + k + '"></i>'; }).join('') + '</div>' +
          '<div class="smc4-leg">' + DISP.map(function (d, k) { return '<span class="hidden" id="smc4-ex-d' + k + '"><span class="smc-key ' + d[2] + '"></span>' + d[0] + ' <b>' + d[1] + '</b></span>'; }).join('') + '</div>' +
          '<div class="field hidden" id="smc4-ex-cost"><i>Scrap cost</i><b>' + usd(SCRAP) + '</b></div>',
          { w: 370, cls: 'card purple hidden' }) +
        I('smc4-ex-8d', 410, 206, hd('8D: fix and prevent') +
          '<div class="hidden" id="smc4-ex-e0">' + li('<b>Root cause</b>: worn part, maintenance 3 weeks overdue') + '</div>' +
          '<div class="hidden" id="smc4-ex-e1">' + li('<b>Fix</b>: replace the part, requalify') + '</div>' +
          '<div class="hidden" id="smc4-ex-e2">' + li('<b>Prevent</b>: SPC holds tools automatically') + '</div>' +
          '<div class="hidden" id="smc4-ex-e3">' + li('<b>Customer</b>: quick first report, then the 8D') + '</div>',
          { w: 370, cls: 'card green hidden' }) +
        moral('smc4-ex-moral', 'Detect, contain, decide, fix, and tell the customer early'),
      steps: [
        { line: at('# Incident: A Drifting Chamber', 'Saturday 02:10, Hoshi Foundry Line 2 (fictional)'),
          say: 'Saturday, 02:10. You are the yield engineer on call for Hoshi Foundry’s Line 2. Your phone rings.',
          run: function (a) {
            PH.forEach(function (p, k) { a.show(phid(k)); }); a.show(CLK);
            a.text(CLK, '<div class="smc-big">02:10</div><div class="smc-cap smc-center">Saturday · on call</div>');
          }, wait: 3600 },
        { line: at('# Detect', '- 02:10 SPC rule B fires on CVD-07 chamber B'),
          say: '<b>Detect</b>: SPC rule B has fired on CVD-07 chamber B, the same drift pattern as in the SPC lesson.',
          run: function (a) {
            phase(a, 0);
            a.text(CLK, '<div class="smc-big">02:10</div><div class="smc-cap smc-center">SPC rule B · CVD-07 B</div>');
          }, wait: 3800 },
        { line: at('- 02:25 The MES puts the chamber on hold: no new lots'),
          say: 'At 02:25 the chamber goes on <b>hold</b> in the MES. First stop the damage: no new lots may enter it.',
          run: function (a) {
            a.text(CLK, '<div class="smc-big">02:25</div><div class="smc-cap smc-center">Chamber B on hold</div>'); a.flash(CLK);
          }, wait: 3800 },
        { line: at('# Contain: which wafers are at risk?', '- The drift began 9 lots ago: 9 × 25 = 225 wafers'),
          say: '<b>Contain</b>: which wafers are at risk? The chart shows the drift began 9 lots ago: 9 × 25 = <b>225 wafers</b>.',
          run: function (a) {
            phase(a, 1); a.show('smc4-ex-lots');
            a.text('smc4-ex-lt', 'At risk: <b>' + LOTS + ' lots × ' + WPL + ' = ' + AT_RISK + ' wafers</b>');
          }, wait: 4200 },
        { line: at('- 7 lots are still in the fab → hold them'),
          say: 'Seven lots are still in the fab. The MES puts them on <b>hold</b> wherever they are, so they cannot move on.',
          run: function (a) {
            for (var k = 0; k < IN_FAB; k++) a.add(lot(k), 'smc4-hold');
            a.text('smc4-ex-lt', 'At risk: <b>' + AT_RISK + ' wafers</b> · ' + IN_FAB + ' lots on hold in the fab');
          }, wait: 4000 },
        { line: at('- 2 lots already went on to the customer’s probe test → tell the customer'),
          say: 'Two lots already left for Kitsune’s probe test. Call the customer <b>now</b>, before they package suspect wafers.',
          run: function (a) {
            for (var k = IN_FAB; k < LOTS; k++) a.add(lot(k), 'smc4-out');
            a.text('smc4-ex-lt', IN_FAB + ' lots on hold · <b>' + SHIPPED + ' lots at the customer</b>: call Kitsune');
          }, wait: 4200 },
        { line: at('# Disposition', '- Measure all 225: 150 fine, 50 reworked, 25 scrapped'),
          say: '<b>Disposition</b>: measure all 225 wafers. 150 are fine, 50 can be reworked, and 25 must be scrapped.',
          run: function (a) {
            phase(a, 2); a.show('smc4-ex-disp');
            DISP.forEach(function (d, k) { a.later(250 * k, function () { a.show('smc4-ex-d' + k); a.css('smc4-ex-s' + k, 'width', (d[1] / AT_RISK * 100) + '%'); }); });
          }, wait: 4400 },
        { line: at('- Scrap cost: 25 × $4,000 spent so far = $100,000'),
          say: 'Each scrapped wafer had already used about $4,000 of processing: 25 × $4,000 = <b>$100,000</b> lost.',
          run: function (a) { a.show('smc4-ex-cost'); a.flash('smc4-ex-cost'); }, wait: 3800 },
        { line: at('# Fix and prevent (8D)', '- Root cause: a worn chamber part; maintenance 3 weeks overdue', '- Fix: replace the part, requalify the chamber'),
          say: 'The team finds the <b>root cause</b>: a worn chamber part, with maintenance 3 weeks overdue. They replace it and requalify the chamber.',
          run: function (a) { phase(a, 3); a.show('smc4-ex-8d smc4-ex-e0'); a.later(400, function () { a.show('smc4-ex-e1'); }); }, wait: 4400 },
        { line: at('- Prevent: SPC holds tools automatically; maintenance tracked in the MES', '- Customer: a quick first report, then the full 8D report'),
          say: 'To <b>prevent</b> a repeat, SPC now holds tools automatically. Kitsune gets a quick first report within a day, then the full <b>8D</b> report.',
          run: function (a) { a.show('smc4-ex-e2'); a.later(400, function () { a.show('smc4-ex-e3'); }); a.show('smc4-ex-moral'); }, wait: 4600 }
      ]
    });
  })();

  /* ======================= 2. The Japan Market ======================= */
  (function () {
    var L = [
      '# The Japan Market',
      'How chips are made and bought in Japan',
      '',
      '# Where Japan is strong',
      '- Materials: silicon wafers, photoresists, high-purity chemicals',
      '- Fab equipment: several tool types with large global shares',
      '- Devices: image sensors, power chips, car microcontrollers, NAND flash',
      '',
      '# New fabs with government support',
      '- Kyushu: a large foundry fab in Kumamoto began production in 2024',
      '- Hokkaido: Rapidus aims to make 2 nm chips from around 2027',
      '- Mie and Iwate: large NAND flash memory fabs',
      '',
      '# How Japanese customers buy',
      '- Long qualification, then long relationships',
      '- 4M change: tell the customer before changing Man, Machine, Material or Method',
      '- Quality data and reports in Japanese; decisions by group approval (稟議)',
      '',
      '# Words you will hear',
      '- 半導体 handōtai = semiconductor',
      '- 前工程 / 後工程 mae-kōtei / ato-kōtei = front-end / back-end',
      '- 歩留まり budomari = yield',
      '- 品質保証 hinshitsu hoshō = quality assurance'
    ];
    var at = SEMI.finder(L, 'semi-japan');
    /* schematic map (not to scale): islands as rotated ellipses; pins [id, x, y, label, tone] */
    var MAP = '<svg class="smc4-map" viewBox="0 0 300 340" width="300" height="340" aria-hidden="true">' +
      '<ellipse cx="228" cy="58" rx="46" ry="34" transform="rotate(-15 228 58)"/>' +
      '<ellipse cx="170" cy="190" rx="34" ry="112" transform="rotate(38 170 190)"/>' +
      '<ellipse cx="112" cy="282" rx="26" ry="11" transform="rotate(-10 112 282)"/>' +
      '<ellipse cx="54" cy="290" rx="24" ry="34" transform="rotate(15 54 290)"/></svg>';
    var PINS = [['hk', 222, 70, 'Hokkaido', 'blue'], ['iw', 222, 136, 'Iwate', 'purple'], ['mi', 128, 238, 'Mie', 'purple'], ['ku', 50, 298, 'Kumamoto', 'green']];
    if (PINS.length !== 4) throw new Error('semi-japan: data drifted');
    var pin = function (k) { return 'smc4-jp-p' + k; };
    var CARD = 'smc4-jp-card';
    var card = function (a, t, html) { tone(a, CARD, t); a.text(CARD, html); };
    var STR = [['Materials', 'Silicon wafers · photoresists · chemicals', 'green'], ['Equipment', 'Several tool types with large global shares', 'blue'],
      ['Devices', 'Image sensors · power chips · car MCUs · NAND flash', 'purple']];
    var strRows = function (n) {
      return hd('Where Japan is strong') + STR.slice(0, n).map(function (s) { return '<div class="smc4-str"><span class="chip ' + s[2] + '">' + s[0] + '</span><span>' + s[1] + '</span></div>'; }).join('');
    };
    var FABS = [['Kyushu · Kumamoto', 'Large foundry fab, production from 2024', 'green'], ['Hokkaido', 'Rapidus aims at 2 nm chips from around 2027', 'blue'],
      ['Mie · Iwate', 'Large NAND flash memory fabs', 'purple']];
    var fabRows = function (n) {
      return hd('New fabs with government support') + FABS.slice(0, n).map(function (f) { return '<div class="smc4-str"><span class="chip ' + f[2] + '">' + f[0] + '</span><span>' + f[1] + '</span></div>'; }).join('');
    };
    S.push({
      level: 'pro', id: 'semi-japan', title: 'The Japan Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'Japan is strong in <b>materials, equipment</b> and key chips, is adding new fabs, and buys with <b>long qualification and strict change control</b>.',
      code: L.join('\n'),
      html:
        I('smc4-jp-map', 20, 20, MAP + '<span class="smc-cap smc4-map-n">Schematic, not to scale</span>', { w: 300, h: 360, cls: 'hidden' }) +
        PINS.map(function (p, k) {
          return I(pin(k), 20 + p[1] - 7, 20 + p[2] - 7, '<i></i><span>' + p[3] + '</span>', { w: 14, h: 14, cls: 'smc4-pin hidden', style: '--c:var(--' + p[4] + ')' });
        }).join('') +
        I(CARD, 350, 20, '', { w: 430, cls: 'card gray hidden' }) +
        moral('smc4-jp-moral', 'Respect the qualification, announce every change, and bring data in Japanese'),
      steps: [
        { line: at('# The Japan Market', 'How chips are made and bought in Japan'),
          say: 'Japan is a big maker and a big buyer of chips, with car, camera, appliance and machine makers as customers.',
          run: function (a) { a.show('smc4-jp-map'); }, wait: 3400 },
        { line: at('# Where Japan is strong', '- Materials: silicon wafers, photoresists, high-purity chemicals'),
          say: 'Japanese firms are strong in <b>materials</b>: silicon wafers, photoresists for printing patterns, and high-purity chemicals.',
          run: function (a) { a.show(CARD); card(a, 'gray', strRows(1)); }, wait: 4000 },
        { line: at('- Fab equipment: several tool types with large global shares'),
          say: 'They are also strong in <b>fab equipment</b>: several kinds of tools come mostly from Japanese makers.',
          run: function (a) { card(a, 'gray', strRows(2)); }, wait: 3800 },
        { line: at('- Devices: image sensors, power chips, car microcontrollers, NAND flash'),
          say: 'And in some <b>devices</b>: image sensors, power chips, microcontrollers for cars, and NAND flash memory.',
          run: function (a) { card(a, 'gray', strRows(3)); }, wait: 3800 },
        { line: at('# New fabs with government support', '- Kyushu: a large foundry fab in Kumamoto began production in 2024'),
          say: 'Since the early 2020s the government has supported <b>new fabs</b>. In Kumamoto, Kyushu, a large foundry fab began production in 2024.',
          run: function (a) { a.show(pin(3)); a.flash(pin(3)); card(a, 'green', fabRows(1)); }, wait: 4200 },
        { line: at('- Hokkaido: Rapidus aims to make 2 nm chips from around 2027'),
          say: 'In Hokkaido, a new company called <b>Rapidus</b> aims to make leading-edge 2 nm chips from around 2027.',
          run: function (a) { a.show(pin(0)); a.flash(pin(0)); card(a, 'green', fabRows(2)); }, wait: 4000 },
        { line: at('- Mie and Iwate: large NAND flash memory fabs'),
          say: 'Mie and Iwate host large <b>NAND flash</b> memory fabs, one of Japan’s biggest chip businesses.',
          run: function (a) { a.show(pin(1) + ' ' + pin(2)); card(a, 'green', fabRows(3)); }, wait: 3800 },
        { line: at('# How Japanese customers buy', '- Long qualification, then long relationships', '- 4M change: tell the customer before changing Man, Machine, Material or Method'),
          say: 'Japanese customers qualify a part slowly, then buy for years. Under <b>4M change</b> rules, you tell them before changing Man, Machine, Material or Method.',
          run: function (a) {
            card(a, 'blue', hd('How Japanese customers buy') + li('Long qualification → long relationships') +
              '<div class="smc4-4m"><span>Man<small>人</small></span><span>Machine<small>機械</small></span><span>Material<small>材料</small></span><span>Method<small>方法</small></span></div>');
          }, wait: 4600 },
        { line: at('- Quality data and reports in Japanese; decisions by group approval (稟議)'),
          say: 'Bring quality data and reports in <b>Japanese</b>. Big decisions go through group approval (<b>稟議</b> ringi), so allow time.',
          run: function (a) {
            card(a, 'blue', hd('How Japanese customers buy') + li('Long qualification → long relationships') +
              '<div class="smc4-4m"><span>Man<small>人</small></span><span>Machine<small>機械</small></span><span>Material<small>材料</small></span><span>Method<small>方法</small></span></div>' +
              li('Reports in Japanese · group approval (稟議)'));
          }, wait: 4200 },
        { line: at('# Words you will hear', '- 半導体 handōtai = semiconductor', '- 前工程 / 後工程 mae-kōtei / ato-kōtei = front-end / back-end', '- 歩留まり budomari = yield', '- 品質保証 hinshitsu hoshō = quality assurance'),
          say: 'Words you will hear: <b>半導体</b> (semiconductor), <b>前工程 / 後工程</b> (front-end / back-end), <b>歩留まり</b> (yield), <b>品質保証</b> (quality assurance).',
          run: function (a) {
            card(a, 'purple', hd('Words you will hear') + field('半導体', 'semiconductor') + field('前工程 / 後工程', 'front-end / back-end') +
              field('歩留まり', 'yield') + field('品質保証', 'quality assurance'));
            a.show('smc4-jp-moral');
          }, wait: 4600 }
      ]
    });
  })();

  /* ======================= 3. Client Case: Move to a Newer Node? ======================= */
  (function () {
    var L = [
      '# Client Case: Move to a Newer Node?',
      'Kitsune asks: should the next chip, KL-8, use Node B?',
      '',
      '# The two options (example figures)',
      '- Node A (mature): wafer $4,000 · die 80 mm² · design and masks $5M',
      '- Node B (advanced): wafer $7,500 · die 40 mm² · design and masks $30M',
      '',
      '# Cost per good die (D0 = 0.1 per cm²)',
      '- Node A: 809 gross × 92.3% → 746 good → $5.36',
      '- Node B: 1,661 gross × 96.1% → 1,595 good → $4.70',
      '- Saving: $0.66 per chip',
      '',
      '# Break-even volume',
      '- Extra up-front cost: $30M − $5M = $25M',
      '- Cost alone: $25M ÷ $0.66 = 37.9M chips',
      '- Plan: 20M chips → not worth it on cost alone',
      '',
      '# Add the customer value',
      '- 40% less power → customers pay $1.00 more per chip',
      '- Gain $1.66 per chip → break-even at 15.1M chips',
      '- At 20M chips: +$8.2M over the product’s life, but 6 months later to market',
      '',
      '# Recommendation',
      '- Go to Node B if two lead customers commit to the higher price'
    ];
    var at = SEMI.finder(L, 'semi-node-case');
    /* same model as the Yield lesson: 300 mm wafer, Poisson yield */
    var DIAM = 300;
    var dpw = function (s) { return Math.floor(Math.PI * Math.pow(DIAM / 2, 2) / s - Math.PI * DIAM / Math.sqrt(2 * s)); };
    var yld = function (s) { return Math.exp(-0.1 * s / 100); };
    var opt = function (wafer, s, nre) {
      var g = dpw(s), y = yld(s), good = Math.floor(g * y);
      return { wafer: wafer, s: s, nre: nre, gross: g, y: y, good: good, cost: Math.round(wafer / good * 100) / 100 };
    };
    var A = opt(4000, 80, 5e6), B = opt(7500, 40, 30e6);
    var SAVE = Math.round((A.cost - B.cost) * 100) / 100, EXTRA = B.nre - A.nre, PREM = 1.0, GAIN = SAVE + PREM, PLAN = 20e6;
    var BE1 = EXTRA / SAVE, BE2 = EXTRA / GAIN, NET = GAIN * PLAN - EXTRA;
    if (A.gross !== 809 || (A.y * 100).toFixed(1) !== '92.3' || A.good !== 746 || A.cost !== 5.36 ||
        B.gross !== 1661 || (B.y * 100).toFixed(1) !== '96.1' || B.good !== 1595 || B.cost !== 4.7 ||
        SAVE !== 0.66 || EXTRA !== 25e6 || (BE1 / 1e6).toFixed(1) !== '37.9' || (BE2 / 1e6).toFixed(1) !== '15.1' ||
        (NET / 1e6).toFixed(1) !== '8.2') throw new Error('semi-node-case: data drifted');
    /* break-even chart: x = volume 0..40M chips, y = profit difference −25..+45 $M */
    var GX0 = 50, GX1 = 470, GY0 = 10, GY1 = 128, VMAX = 40, PMIN = -25, PMAX = 45;
    var gx = function (v) { return GX0 + v / VMAX * (GX1 - GX0); };
    var gy = function (p) { return GY1 - (p - PMIN) / (PMAX - PMIN) * (GY1 - GY0); };
    var line = function (gain) { return 'M' + gx(0).toFixed(1) + ' ' + gy(-25).toFixed(1) + ' L' + gx(VMAX).toFixed(1) + ' ' + gy(gain * VMAX - 25).toFixed(1); };
    var chartBg = '<svg class="smc4-chart" viewBox="0 0 500 146" width="500" height="146" aria-hidden="true">' +
      '<line class="smc4-zero" x1="' + GX0 + '" x2="' + GX1 + '" y1="' + gy(0).toFixed(1) + '" y2="' + gy(0).toFixed(1) + '"/>' +
      '<line class="smc4-axis" x1="' + GX0 + '" x2="' + GX0 + '" y1="' + GY0 + '" y2="' + GY1 + '"/>' +
      [0, 10, 20, 30, 40].map(function (v) { return '<text class="smc4-ax" x="' + gx(v).toFixed(1) + '" y="144" text-anchor="middle">' + v + 'M</text>'; }).join('') +
      [-25, 0, 25].map(function (p) { return '<text class="smc4-ax" x="' + (GX0 - 6) + '" y="' + (gy(p) + 4).toFixed(1) + '" text-anchor="end">' + (p > 0 ? '+' : '') + p + '</text>'; }).join('') +
      '<line class="smc4-plan hidden" id="smc4-nc-plan" x1="' + gx(20).toFixed(1) + '" x2="' + gx(20).toFixed(1) + '" y1="' + GY0 + '" y2="' + GY1 + '"/>' +
      '<path class="smc4-ln smc4-l1" id="smc4-nc-l1" d="' + line(SAVE) + '" pathLength="1"/>' +
      '<path class="smc4-ln smc4-l2" id="smc4-nc-l2" d="' + line(GAIN) + '" pathLength="1"/>' +
      '<circle class="smc4-be hidden" id="smc4-nc-b1" cx="' + gx(BE1 / 1e6).toFixed(1) + '" cy="' + gy(0).toFixed(1) + '" r="6"/>' +
      '<circle class="smc4-be hidden" id="smc4-nc-b2" cx="' + gx(BE2 / 1e6).toFixed(1) + '" cy="' + gy(0).toFixed(1) + '" r="6"/>' +
      '</svg>';
    var M = function (v) { return '$' + (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M'; };
    var optCard = function (id, x, o, name, t) {
      return I(id, x, 16, hd(name) +
        field('Wafer · die', usd(o.wafer) + ' · ' + o.s + ' mm²', id + '-f0') + field('Design and masks', M(o.nre), id + '-f2') +
        field('Good dies per wafer', num(o.good), id + '-f3') + field('Cost per good die', usd(o.cost, 2), id + '-f4'),
        { w: 370, cls: 'card ' + t + ' hidden' });
    };
    var RES = 'smc4-nc-res';
    var res = function (a, t, html) { tone(a, RES, t); a.text(RES, html); };
    S.push({
      level: 'pro', id: 'semi-node-case', title: 'Client Case: Move to a Newer Node?', pillar: 'Strategy', file: 'node-decision.md',
      tag: 'A newer node makes each chip cheaper but costs far more up front. The <b>break-even volume</b> decides, with the customer value.',
      code: L.join('\n'),
      html:
        optCard('smc4-nc-a', 20, A, 'Node A · mature', 'gray') +
        optCard('smc4-nc-b', 410, B, 'Node B · advanced', 'blue') +
        I('smc4-nc-chart', 20, 198, hd('Extra profit from Node B ($M) vs lifetime volume (chips)') + chartBg, { w: 520, cls: 'card gray hidden' }) +
        I(RES, 560, 198, '', { w: 220, cls: 'card gray hidden' }) +
        moral('smc4-nc-moral', 'Go to Node B only if lead customers commit to the higher price'),
      steps: [
        { line: at('# Client Case: Move to a Newer Node?', 'Kitsune asks: should the next chip, KL-8, use Node B?'),
          say: 'Kitsune hires you to answer one question: should its next chip, <b>KL-8</b>, move to a newer, more advanced process node?',
          run: function (a) {
            a.show('smc4-nc-a smc4-nc-b');
            ['a', 'b'].forEach(function (o) { a.hide('smc4-nc-' + o + '-f0 smc4-nc-' + o + '-f2 smc4-nc-' + o + '-f3 smc4-nc-' + o + '-f4'); });
          }, wait: 3600 },
        { line: at('# The two options (example figures)', '- Node A (mature): wafer $4,000 · die 80 mm² · design and masks $5M', '- Node B (advanced): wafer $7,500 · die 40 mm² · design and masks $30M'),
          say: 'Node B wafers cost almost twice as much, but the die shrinks to <b>half</b> the area. Design and masks jump from $5M to <b>$30M</b>.',
          run: function (a) {
            ['a', 'b'].forEach(function (o) { a.show('smc4-nc-' + o + '-f0 smc4-nc-' + o + '-f2'); });
          }, wait: 4400 },
        { line: at('# Cost per good die (D0 = 0.1 per cm²)', '- Node A: 809 gross × 92.3% → 746 good → $5.36', '- Node B: 1,661 gross × 96.1% → 1,595 good → $4.70'),
          say: 'Use the yield model from Foundations. Node A gives 746 good dies at <b>$5.36</b>; Node B gives 1,595 at <b>$4.70</b>.',
          run: function (a) {
            ['a', 'b'].forEach(function (o) { a.show('smc4-nc-' + o + '-f3 smc4-nc-' + o + '-f4'); });
            a.flash('smc4-nc-a-f4 smc4-nc-b-f4');
          }, wait: 4400 },
        { line: at('- Saving: $0.66 per chip'),
          say: 'So each chip on Node B costs <b>$0.66</b> less to make.',
          run: function (a) { a.show(RES); res(a, 'green', hd('Per chip') + field('Saving', usd(SAVE, 2))); }, wait: 3400 },
        { line: at('# Break-even volume', '- Extra up-front cost: $30M − $5M = $25M'),
          say: 'But Node B costs <b>$25M</b> more up front. Plot extra profit against lifetime volume: it starts at −$25M.',
          run: function (a) {
            a.show('smc4-nc-chart');
            res(a, 'gray', hd('Up front') + field('Extra cost', M(EXTRA)) + field('Saving / chip', usd(SAVE, 2)));
          }, wait: 4000 },
        { line: at('- Cost alone: $25M ÷ $0.66 = 37.9M chips'),
          say: 'On cost alone, the line climbs slowly and crosses zero at $25M ÷ $0.66 = <b>37.9M chips</b>.',
          run: function (a) {
            a.draw('smc4-nc-l1'); a.later(700, function () { a.show('smc4-nc-b1'); });
            res(a, 'gray', hd('Cost alone') + field('Break-even', (BE1 / 1e6).toFixed(1) + 'M'));
          }, wait: 4200 },
        { line: at('- Plan: 20M chips → not worth it on cost alone'),
          say: 'Kitsune plans to sell about <b>20M</b> chips. On cost alone, Node B never pays back.',
          run: function (a) {
            a.show('smc4-nc-plan');
            res(a, 'red', hd('Cost alone') + field('Break-even', (BE1 / 1e6).toFixed(1) + 'M') + field('Plan', '20M') + field('Verdict', 'No'));
          }, wait: 4000 },
        { line: at('# Add the customer value', '- 40% less power → customers pay $1.00 more per chip', '- Gain $1.66 per chip → break-even at 15.1M chips'),
          say: 'But Node B uses <b>40% less power</b>, and two camera makers say they would pay $1.00 more. Now each chip gains $1.66: break-even at <b>15.1M</b>.',
          run: function (a) {
            a.draw('smc4-nc-l2'); a.later(700, function () { a.show('smc4-nc-b2'); });
            res(a, 'green', hd('With the price premium') + field('Gain / chip', usd(GAIN, 2)) + field('Break-even', (BE2 / 1e6).toFixed(1) + 'M'));
          }, wait: 4600 },
        { line: at('- At 20M chips: +$8.2M over the product’s life, but 6 months later to market'),
          say: 'At 20M chips that is <b>+$8.2M</b> over the product’s life, but the design takes 6 months longer. Risk and reward are both real.',
          run: function (a) {
            res(a, 'green', hd('With the price premium') + field('Break-even', (BE2 / 1e6).toFixed(1) + 'M') + field('At 20M', '+' + M(NET)) + field('Time to market', '+6 months'));
          }, wait: 4400 },
        { line: at('# Recommendation', '- Go to Node B if two lead customers commit to the higher price'),
          say: 'Your advice: move to Node B <b>only if</b> two lead customers commit to the higher price. Otherwise stay on Node A.',
          run: function (a) { a.show('smc4-nc-moral'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-excursion': {
      facts: [
        ['Excursion', 'A process going out of its normal range, putting wafers at risk'],
        ['Hold', 'An MES status that stops a lot or tool from moving on or running'],
        ['Disposition', 'The decision for suspect material: release, rework or scrap'],
        ['8D', 'A problem-solving report in eight disciplines, from team and containment to root cause and prevention'],
        ['Requalification', 'Proving a tool runs correctly again before it returns to production']
      ],
      pitfalls: [
        'Fixing the tool first and forgetting to find every wafer that already ran on it.',
        'Waiting for the full root cause before telling the customer.',
        'Closing the incident without a prevention step, so it happens again.'
      ],
      uses: [
        'Writing an on-call runbook for yield engineers.',
        'Linking SPC to the MES so tools hold automatically.',
        'Answering a customer’s 8D request with data, not opinions.'
      ],
      interview: [
        { q: 'What is the first thing to do when a fab tool drifts?', a: 'Stop the damage: hold the tool so no new lots run on it. Then find every lot that ran since the drift began and hold or trace it.' },
        { q: 'Why tell a customer before the root cause is known?', a: 'They may already be testing or packaging suspect material. An early notice lets them hold it too, which costs far less than a field failure.' }
      ]
    },
    'semi-japan': {
      facts: [
        ['前工程 / 後工程', 'Front-end (wafer fab) / back-end (assembly and test)'],
        ['歩留まり budomari', 'Yield'],
        ['4M変更', '4M change: Man, Machine, Material, Method; customers expect notice first'],
        ['稟議 ringi', 'A written proposal passed around for approval by several managers'],
        ['Kyushu', 'Often called “Silicon Island” for its many chip plants']
      ],
      pitfalls: [
        'Expecting a quick decision after one good meeting: approvals take time.',
        'Sending quality data in English only to a Japanese factory team.',
        'Treating a small process change as too minor to report.'
      ],
      uses: [
        'Preparing a supplier qualification pack for a Japanese car-parts maker.',
        'Planning an IT or data project for a fab in Kyushu or Hokkaido.',
        'Explaining 4M change control to an overseas engineering team.'
      ],
      interview: [
        { q: 'What is 4M change management?', a: 'Telling the customer before changing Man, Machine, Material or Method in making a part, so they can check the impact on quality.' },
        { q: 'Name two areas where Japanese firms are strong in the chip supply chain.', a: 'Materials such as silicon wafers and photoresists, and several kinds of fab equipment. Also devices such as image sensors and power chips.' }
      ]
    },
    'semi-node-case': {
      facts: [
        ['Process node', 'A generation of manufacturing technology; newer nodes pack transistors more densely'],
        ['NRE', 'Non-recurring engineering: one-time design, mask and qualification costs'],
        ['Break-even volume', 'Extra up-front cost ÷ gain per unit'],
        ['Mask set', 'The photomasks for one design; far more expensive on advanced nodes'],
        ['Time to market', 'A later launch can lose design wins to competitors']
      ],
      pitfalls: [
        'Comparing wafer prices instead of cost per good die.',
        'Ignoring the one-time cost of design and masks.',
        'Counting on a price premium no customer has committed to.'
      ],
      uses: [
        'Choosing a node for a new chip.',
        'Deciding whether to shrink an existing product.',
        'Building a simple business case for a board or client.'
      ],
      interview: [
        { q: 'Node B saves $0.50 per chip and costs $20M more up front. What is the break-even volume?', a: '$20M ÷ $0.50 = 40M chips.' },
        { q: 'Why can a smaller die on a newer node still be the wrong choice?', a: 'The one-time design and mask costs may not be recovered at the planned volume, and the longer design time can mean losing customers.' }
      ]
    }
  });
})();
