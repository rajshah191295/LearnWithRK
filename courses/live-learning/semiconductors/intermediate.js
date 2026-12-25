/* Semiconductors & Electronics track — Intermediate (level 'mid'): the fab systems map (sample architecture),
 * fab KPIs with Little's law, and SPC charts plus wafer maps that find the cause of a yield loss.
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder, which
 * throws if a line is missing, so notes and steps stay aligned in English and Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, intermediate.css for smc2-*).
 * People, companies and figures are fictional examples (Hoshi Foundry, Kitsune Logic are not real). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, num = SEMI.num;
  var S = [];

  /* ======================= 1. The Fab Systems Map (sample architecture) ======================= */
  (function () {
    var L = [
      '# The Fab Systems Map',
      'A lot of 25 wafers enters Hoshi Foundry’s Line 2',
      '',
      '# Run the floor',
      '- MES: tracks every lot, step and tool; says what runs next',
      '- Recipe management: the exact settings each tool must use',
      '- Equipment automation (SECS/GEM): tools talk to the MES',
      '- AMHS: overhead vehicles carry wafer pods between tools',
      '',
      '# Watch the quality',
      '- SPC: charts each measurement and stops drifting tools',
      '- YMS: yield management joins test results with fab history',
      '',
      '# Run the business',
      '- ERP: orders, costs, inventory and invoices',
      '- Planning: which lots start, and which run first',
      '',
      '# Sample architecture',
      '- ERP → planning → MES → tools; all data flows to the data lake',
      '- Lot ID and wafer ID are the keys that join everything'
    ];
    var at = SEMI.finder(L, 'semi-fab-systems');
    /* [key, name, sub, x, y, w, tone] */
    var N = [
      ['erp', 'ERP', 'orders · cost · stock', 20, 24, 200, 'gray'],
      ['pln', 'Planning', 'starts · priorities', 20, 118, 200, 'gray'],
      ['mes', 'MES', 'lots · steps · tools', 290, 70, 220, 'blue'],
      ['rcp', 'Recipe management', 'tool settings', 580, 16, 200, 'purple'],
      ['spc', 'SPC', 'control charts', 580, 104, 200, 'amber'],
      ['yms', 'YMS', 'yield analysis', 580, 192, 200, 'amber'],
      ['eqp', 'Tools (SECS/GEM)', 'deposit · etch · litho', 290, 196, 220, 'green'],
      ['amh', 'AMHS', 'overhead transport', 20, 212, 200, 'green'],
      ['lak', 'Data lake', 'all history, by lot', 580, 280, 200, 'purple']
    ];
    var NH = 62, B = {};
    N.forEach(function (n) { B[n[0]] = { x: n[3], y: n[4], w: n[5] }; });
    var pt = function (k, side) {
      var b = B[k];
      if (side === 'r') return [b.x + b.w, b.y + NH / 2];
      if (side === 'l') return [b.x, b.y + NH / 2];
      if (side === 'b') return [b.x + b.w / 2, b.y + NH];
      return [b.x + b.w / 2, b.y];
    };
    /* [wire id, from, side, to, side] */
    var WIRES = [
      ['erp-pln', 'erp', 'b', 'pln', 't'], ['pln-mes', 'pln', 'r', 'mes', 'l'], ['mes-rcp', 'mes', 'r', 'rcp', 'l'],
      ['mes-eqp', 'mes', 'b', 'eqp', 't'], ['amh-eqp', 'amh', 'r', 'eqp', 'l'], ['eqp-spc', 'eqp', 'r', 'spc', 'l'],
      ['spc-yms', 'spc', 'b', 'yms', 't'], ['yms-lak', 'yms', 'b', 'lak', 't'], ['eqp-lak', 'eqp', 'r', 'lak', 'l']
    ];
    var wid = function (k) { return 'smc2-fs-w-' + k; };
    var nid = function (k) { return 'smc2-fs-' + k; };
    var NOTE = 'smc2-fs-note';
    var note = function (a, t, html) { tone(a, NOTE, t); a.text(NOTE, html); };
    var LOT = 'HF2-4471';
    S.push({
      level: 'mid', id: 'semi-fab-systems', title: 'The Fab Systems Map', pillar: 'Systems', file: 'fab-systems.md',
      tag: 'A fab runs on software: the <b>MES</b> directs every lot, and <b>lot and wafer IDs</b> join all the data.',
      code: L.join('\n'),
      html:
        svg(WIRES.map(function (w) {
          var p = pt(w[1], w[2]), q = pt(w[3], w[4]);
          return wire(wid(w[0]), 'M' + p[0] + ' ' + p[1] + ' L' + q[0] + ' ' + q[1], { marker: 'none' });
        }).join('')) +
        N.map(function (n) {
          return I(nid(n[0]), n[3], n[4], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: n[5], h: NH, cls: 'card smc-node ' + n[6] + ' hidden' });
        }).join('') +
        I(NOTE, 20, 300, '', { w: 540, cls: 'card gray hidden' }) +
        moral('smc2-fs-moral', 'The MES runs the floor; lot and wafer IDs join all the data'),
      steps: [
        { line: at('# The Fab Systems Map', 'A lot of 25 wafers enters Hoshi Foundry’s Line 2'),
          say: 'Wafers travel in <b>lots</b> of 25, inside a sealed pod. Lot ' + LOT + ' is about to start at Hoshi Foundry’s Line 2.',
          run: function (a) {
            a.show(nid('mes') + ' ' + NOTE);
            note(a, 'gray', hd('Lot ' + LOT) + field('Wafers', 25) + field('Route', 'about 500 steps (example)'));
          }, wait: 3600 },
        { line: at('# Run the floor', '- MES: tracks every lot, step and tool; says what runs next'),
          say: 'The <b>MES</b> (manufacturing execution system) knows where every lot is, which step comes next and which tools may run it.',
          run: function (a) {
            a.add(nid('mes'), 'smc-on'); a.flash(nid('mes'));
            note(a, 'blue', hd('MES') + li('Tracks every <b>lot, step and tool</b>') + li('Blocks a lot from the wrong tool or the wrong step'));
          }, wait: 4000 },
        { line: at('- Recipe management: the exact settings each tool must use'),
          say: '<b>Recipe management</b> stores the exact settings for each step: gases, temperatures, times. The MES sends the right recipe with each lot.',
          run: function (a) {
            a.rm(nid('mes'), 'smc-on'); a.show(nid('rcp')); a.draw(wid('mes-rcp')); a.send(nid('rcp'), nid('mes'), 'Recipe');
            note(a, 'purple', hd('Recipe management') + li('One approved recipe per step and tool') + li('Changes need <b>review and approval</b>'));
          }, wait: 4000 },
        { line: at('- Equipment automation (SECS/GEM): tools talk to the MES'),
          say: 'Tools talk to the MES through <b>SECS/GEM</b>, the industry’s standard tool interface: start the lot, report status, send measurements.',
          run: function (a) {
            a.show(nid('eqp')); a.draw(wid('mes-eqp'));
            a.send(nid('mes'), nid('eqp'), 'Start');
            a.later(900, function () { a.send(nid('eqp'), nid('mes'), 'Done', 'ok'); });
            note(a, 'green', hd('Equipment automation') + li('Start, stop, alarms and data, with no typing') + li('Each tool reports its <b>sensor data</b> for every wafer'));
          }, wait: 4200 },
        { line: at('- AMHS: overhead vehicles carry wafer pods between tools'),
          say: 'An <b>AMHS</b> (automated material handling system) moves the pods on overhead tracks, so people rarely carry wafers.',
          run: function (a) {
            a.show(nid('amh')); a.draw(wid('amh-eqp')); a.send(nid('amh'), nid('eqp'), 'Pod');
            note(a, 'green', hd('AMHS') + li('Overhead vehicles deliver pods to the next tool') + li('Fewer handling mistakes and particles'));
          }, wait: 3800 },
        { line: at('# Watch the quality', '- SPC: charts each measurement and stops drifting tools'),
          say: 'Measurements go to <b>SPC</b> (statistical process control). It charts each one and can stop a tool that starts to drift.',
          run: function (a) {
            a.show(nid('spc')); a.draw(wid('eqp-spc')); a.send(nid('eqp'), nid('spc'), 'Thickness');
            note(a, 'amber', hd('SPC') + li('One chart per measurement and tool') + li('Out of control → <b>hold the tool</b>'));
          }, wait: 4000 },
        { line: at('- YMS: yield management joins test results with fab history'),
          say: 'Weeks later, wafer test results arrive. The <b>YMS</b> (yield management system) joins them with each wafer’s fab history to find causes.',
          run: function (a) {
            a.show(nid('yms')); a.draw(wid('spc-yms')); a.send(nid('spc'), nid('yms'), 'Data');
            note(a, 'amber', hd('YMS') + li('Test results + tools + recipes + SPC') + li('Answers: <b>what do the bad wafers share?</b>'));
          }, wait: 4200 },
        { line: at('# Run the business', '- ERP: orders, costs, inventory and invoices', '- Planning: which lots start, and which run first'),
          say: 'Above the floor sit <b>ERP</b> (orders, costs, invoices) and <b>planning</b>, which decides which lots start and which run first.',
          run: function (a) {
            a.show(nid('erp') + ' ' + nid('pln')); a.draw(wid('erp-pln') + ' ' + wid('pln-mes'));
            a.send(nid('erp'), nid('pln'), 'Order');
            a.later(800, function () { a.send(nid('pln'), nid('mes'), 'Starts'); });
            note(a, 'gray', hd('ERP and planning') + li('Customer order → wafer starts') + li('Hot lots jump the queue; the MES follows the plan'));
          }, wait: 4200 },
        { line: at('# Sample architecture', '- ERP → planning → MES → tools; all data flows to the data lake', '- Lot ID and wafer ID are the keys that join everything'),
          say: 'Every system copies its history into a <b>data lake</b>. The <b>lot ID</b> and <b>wafer ID</b> are the keys that join it all together.',
          run: function (a) {
            a.show(nid('lak')); a.draw(wid('yms-lak') + ' ' + wid('eqp-lak'));
            a.send(nid('eqp'), nid('lak'), LOT);
            note(a, 'purple', hd('Keys that join everything') + SEMI.chips([['Lot ID', 'blue'], ['Wafer ID', 'blue'], ['Tool + chamber', 'green'], ['Recipe', 'purple'], ['Time', 'gray']]));
          }, wait: 4200 },
        { say: 'The <b>MES</b> runs the floor; lot and wafer IDs join all the data.',
          run: function (a) { a.hide(NOTE); a.show('smc2-fs-moral'); }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 2. Fab KPIs: WIP, Cycle Time and Little's Law ======================= */
  (function () {
    var L = [
      '# Fab KPIs and Little’s Law',
      'Hoshi Foundry Line 2, one month of data (example)',
      '',
      '# Three numbers every fab watches',
      '- Throughput (TH): 1,000 wafers out per day',
      '- WIP: 60,000 wafers somewhere in the line',
      '- Cycle time (CT): days from start to finish',
      '',
      '# Little’s law',
      '- CT = WIP ÷ TH = 60,000 ÷ 1,000 = 60 days',
      '- Raw process time is 15 days → X-factor = 60 ÷ 15 = 4.0',
      '',
      '# Why wafers wait',
      '- Waiting grows like u ÷ (1 − u), where u = how busy a tool is',
      '- 70% busy → 2.3 · 85% → 5.7 · 95% → 19.0',
      '',
      '# Tool health: OEE',
      '- OEE = availability × performance × quality',
      '- Litho scanner: 90% × 95% × 99% = 84.6%',
      '',
      '# The lever',
      '- Cut WIP to 45,000 at the same TH → CT 45 days, X-factor 3.0'
    ];
    var at = SEMI.finder(L, 'semi-fab-kpis');
    var TH = 1000, WIP = 60000, RPT = 15, WIP2 = 45000, BLOCK = 5000;
    var CT = WIP / TH, XF = CT / RPT, CT2 = WIP2 / TH, XF2 = CT2 / RPT;
    var U = [0.7, 0.85, 0.95], QF = U.map(function (u) { return u / (1 - u); });
    var OEE = 0.9 * 0.95 * 0.99;
    var NB = WIP / BLOCK, NB2 = WIP2 / BLOCK;
    if (CT !== 60 || XF.toFixed(1) !== '4.0' || CT2 !== 45 || XF2.toFixed(1) !== '3.0' || NB !== 12 || NB2 !== 9 ||
        QF.map(function (q) { return q.toFixed(1); }).join(' ') !== '2.3 5.7 19.0' || (OEE * 100).toFixed(1) !== '84.6') throw new Error('semi-fab-kpis: data drifted');
    var blk = function (k) { return 'smc2-k-b' + k; };
    var blocks = '';
    for (var k = 0; k < NB; k++) blocks += '<i class="smc2-blk" id="' + blk(k) + '"></i>';
    var tile = function (id, x, label, t) {
      return I(id, x, 16, '<div class="smc-cap smc-center">' + label + '</div><div class="smc-big" id="' + id + '-v">–</div>', { w: 240, cls: 'card ' + t + ' hidden' });
    };
    var FORM = 'smc2-k-form';
    S.push({
      level: 'mid', id: 'semi-fab-kpis', title: 'Fab KPIs and Little’s Law', pillar: 'KPIs', file: 'fab-kpis.md',
      tag: '<b>Cycle time = WIP ÷ throughput.</b> Less waiting work means faster wafers, with the same tools.',
      code: L.join('\n'),
      html:
        tile('smc2-k-th', 20, 'Throughput (TH)', 'green') +
        tile('smc2-k-wip', 280, 'Work in progress (WIP)', 'amber') +
        tile('smc2-k-ct', 540, 'Cycle time (CT)', 'blue') +
        I('smc2-k-line', 20, 112, '<div class="smc2-line-h"><span>Wafer starts →</span><span class="smc-cap">one block = 5,000 wafers</span><span>→ Wafers out</span></div>' +
          '<div class="smc2-blocks">' + blocks + '</div>', { w: 760, cls: 'card gray hidden' }) +
        I(FORM, 20, 222, '', { w: 370, cls: 'card blue hidden' }) +
        I('smc2-k-q', 410, 222, hd('Waiting factor u ÷ (1 − u)') +
          U.map(function (u, k) { return '<div class="hidden" id="smc2-k-qr' + k + '">' + SEMI.bar('smc2-k-qb' + k, Math.round(u * 100) + '% busy', ['green', 'amber', 'red'][k], 90) + '</div>'; }).join(''),
          { w: 370, cls: 'card gray hidden' }) +
        moral('smc2-k-moral', 'Less WIP, shorter cycle time: protect the bottleneck tools'),
      steps: [
        { line: at('# Fab KPIs and Little’s Law', 'Hoshi Foundry Line 2, one month of data (example)'),
          say: 'Hoshi Foundry’s Line 2 is a long chain of tools. Picture all its wafers as one line, from wafer start to wafer out.',
          run: function (a) { a.show('smc2-k-line'); }, wait: 3400 },
        { line: at('# Three numbers every fab watches', '- Throughput (TH): 1,000 wafers out per day'),
          say: '<b>Throughput</b> is how many wafers leave the line: about <b>1,000</b> a day.',
          run: function (a) { a.show('smc2-k-th'); a.text('smc2-k-th-v', num(TH) + ' / day'); a.send('smc2-k-line', 'smc2-k-th', 'Out'); }, wait: 3400 },
        { line: at('- WIP: 60,000 wafers somewhere in the line'),
          say: '<b>WIP</b> (work in progress) is every wafer started but not finished: <b>60,000</b>, most of them waiting in a queue.',
          run: function (a) {
            a.show('smc2-k-wip'); a.text('smc2-k-wip-v', num(WIP));
            a.add('smc2-k-line', 'smc2-full');
          }, wait: 3800 },
        { line: at('- Cycle time (CT): days from start to finish'),
          say: '<b>Cycle time</b> is how long one wafer takes from start to finish. Customers feel it as <b>lead time</b>.',
          run: function (a) { a.show('smc2-k-ct'); a.text('smc2-k-ct-v', '? days'); }, wait: 3400 },
        { line: at('# Little’s law', '- CT = WIP ÷ TH = 60,000 ÷ 1,000 = 60 days'),
          say: '<b>Little’s law</b> links them: CT = WIP ÷ TH. 60,000 ÷ 1,000 = <b>60 days</b>, with no stopwatch needed.',
          run: function (a) {
            a.text('smc2-k-ct-v', CT + ' days'); a.flash('smc2-k-ct'); a.show(FORM); tone(a, FORM, 'blue');
            a.text(FORM, hd('Little’s law') + field('CT = WIP ÷ TH', num(WIP) + ' ÷ ' + num(TH) + ' = ' + CT + ' days'));
          }, wait: 4200 },
        { line: at('- Raw process time is 15 days → X-factor = 60 ÷ 15 = 4.0'),
          say: 'The tools work on a wafer for only about 15 days. <b>X-factor</b> = 60 ÷ 15 = <b>4.0</b>: a wafer spends three quarters of its life waiting.',
          run: function (a) {
            a.text(FORM, hd('Little’s law') + field('CT = WIP ÷ TH', num(WIP) + ' ÷ ' + num(TH) + ' = ' + CT + ' days') +
              field('Raw process time', RPT + ' days') + field('X-factor = CT ÷ RPT', XF.toFixed(1)));
          }, wait: 4200 },
        { line: at('# Why wafers wait', '- Waiting grows like u ÷ (1 − u), where u = how busy a tool is', '- 70% busy → 2.3 · 85% → 5.7 · 95% → 19.0'),
          say: 'Why so much waiting? Queues explode as a tool gets busy. Going from 85% to <b>95%</b> busy more than triples the waiting factor.',
          run: function (a) {
            a.show('smc2-k-q');
            U.forEach(function (u, k) {
              a.later(300 * k, function () {
                a.show('smc2-k-qr' + k); a.css('smc2-k-qb' + k + '-f', 'width', SEMI.pct(QF[k], QF[2])); a.text('smc2-k-qb' + k + '-v', QF[k].toFixed(1));
              });
            });
          }, wait: 4400 },
        { line: at('# Tool health: OEE', '- OEE = availability × performance × quality', '- Litho scanner: 90% × 95% × 99% = 84.6%'),
          say: '<b>OEE</b> (overall equipment effectiveness) tracks a key tool: up 90% of the time, at 95% speed, with 99% good output gives <b>84.6%</b>.',
          run: function (a) {
            tone(a, FORM, 'purple');
            a.text(FORM, hd('OEE · litho scanner') + field('Availability', '90%') + field('Performance', '95%') + field('Quality', '99%') + field('OEE', (OEE * 100).toFixed(1) + '%'));
          }, wait: 4200 },
        { line: at('# The lever', '- Cut WIP to 45,000 at the same TH → CT 45 days, X-factor 3.0'),
          say: 'The lever: start fewer wafers until WIP falls to <b>45,000</b>. Output stays at 1,000 a day, but cycle time drops to <b>45 days</b>.',
          run: function (a) {
            for (var k = NB2; k < NB; k++) a.add(blk(k), 'smc2-off');
            a.text('smc2-k-wip-v', num(WIP2)); a.text('smc2-k-ct-v', CT2 + ' days'); a.flash('smc2-k-wip smc2-k-ct');
            tone(a, FORM, 'green');
            a.text(FORM, hd('After: less WIP') + field('CT = WIP ÷ TH', num(WIP2) + ' ÷ ' + num(TH) + ' = ' + CT2 + ' days') + field('X-factor', XF2.toFixed(1)));
          }, wait: 4400 },
        { say: 'Less WIP means shorter cycle time. Protect the <b>bottleneck</b> tools, because waiting explodes when they run near full.',
          run: function (a) { a.show('smc2-k-moral'); }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. SPC and Wafer Maps ======================= */
  (function () {
    var L = [
      '# SPC and Wafer Maps',
      'Hoshi Line 2: film thickness on deposition tool CVD-07',
      '',
      '# A control chart',
      '- Target 100 nm · σ = 1.0 nm',
      '- Control limits: 100 ± 3σ = 97 to 103 nm',
      '- Points inside the limits = normal variation',
      '',
      '# Rules that catch a drift',
      '- Rule A: one point outside the limits',
      '- Rule B: 8 points in a row on one side of the centre',
      '- Rule B fires at point 18, before any point leaves the limits',
      '',
      '# Wafer maps show the cause',
      '- Edge ring → the edge of a chamber (etch, deposition, clean)',
      '- Centre spot → the centre of a chamber, or polishing',
      '- Scratch line → wafer handling or polishing',
      '',
      '# Commonality: what do the bad lots share?',
      '- 11 of 12 low-yield lots ran on CVD-07 chamber B',
      '- Only 4 of 30 normal lots did → hold chamber B'
    ];
    var at = SEMI.finder(L, 'semi-spc-maps');
    var TGT = 100, SIG = 1.0, UCL = TGT + 3 * SIG, LCL = TGT - 3 * SIG;
    var PTS = [100.2, 99.5, 100.8, 99.1, 100.4, 99.8, 100.6, 99.3, 100.1, 99.7, 100.5, 100.9, 101.2, 100.7, 101.5, 101.8, 102.1, 102.4, 103.4];
    /* rule B: first point that completes a run of 8 above (or below) the centre line */
    var run = 0, side = 0, ruleB = -1, ruleA = -1;
    PTS.forEach(function (v, k) {
      var s = v > TGT ? 1 : v < TGT ? -1 : 0;
      run = s && s === side ? run + 1 : 1; side = s;
      if (run >= 8 && ruleB < 0) ruleB = k;
      if ((v > UCL || v < LCL) && ruleA < 0) ruleA = k;
    });
    var BAD = [11, 12], NORM = [4, 30];
    if (UCL !== 103 || LCL !== 97 || PTS.length !== 19 || ruleB !== 17 || ruleA !== 18 ||
        PTS.slice(0, ruleB + 1).some(function (v) { return v > UCL || v < LCL; }) ||
        Math.round(BAD[0] / BAD[1] * 100) !== 92 || Math.round(NORM[0] / NORM[1] * 100) !== 13) throw new Error('semi-spc-maps: data drifted');
    /* chart geometry */
    var CW = 440, CHh = 176, X0 = 44, X1 = 428, Y0 = 8, Y1 = 166, VMIN = 96, VMAX = 104;
    var cx = function (k) { return X0 + k * (X1 - X0) / (PTS.length - 1); };
    var cy = function (v) { return Y1 - (v - VMIN) / (VMAX - VMIN) * (Y1 - Y0); };
    var hl = function (v, cls, lab, id) {
      return '<line class="' + cls + '"' + (id ? ' id="' + id + '"' : '') + ' x1="' + X0 + '" x2="' + X1 + '" y1="' + cy(v).toFixed(1) + '" y2="' + cy(v).toFixed(1) + '"/>' +
        '<text class="smc2-ax" x="' + (X0 - 6) + '" y="' + (cy(v) + 4).toFixed(1) + '" text-anchor="end">' + lab + '</text>';
    };
    var poly = PTS.map(function (v, k) { return cx(k).toFixed(1) + ',' + cy(v).toFixed(1); });
    var CHART = '<svg class="smc2-chart" viewBox="0 0 ' + CW + ' ' + CHh + '" width="' + CW + '" height="' + CHh + '" aria-hidden="true">' +
      '<rect class="smc2-band hidden" id="smc2-sp-band" x="' + (cx(10) - 8).toFixed(1) + '" y="' + Y0 + '" width="' + (cx(17) - cx(10) + 16).toFixed(1) + '" height="' + (cy(TGT) - Y0).toFixed(1) + '" rx="6"/>' +
      hl(TGT, 'smc2-cl', '100') + hl(UCL, 'smc2-lim hidden', '103', 'smc2-sp-ucl') + hl(LCL, 'smc2-lim hidden', '97', 'smc2-sp-lcl') +
      '<polyline class="smc2-pl" id="smc2-sp-pl0" points="' + poly.slice(0, 10).join(' ') + '"/>' +
      '<polyline class="smc2-pl hidden" id="smc2-sp-pl1" points="' + poly.slice(9).join(' ') + '"/>' +
      PTS.map(function (v, k) { return '<circle class="smc2-pt" id="smc2-sp-p' + k + '" cx="' + cx(k).toFixed(1) + '" cy="' + cy(v).toFixed(1) + '" r="4.5"/>'; }).join('') +
      '</svg>';
    var showPts = function (a, from, to) { for (var k = from; k < to; k++) a.add('smc2-sp-p' + k, 'smc-show'); };
    /* three wafer maps with typical patterns */
    var MAPS = [
      { t: 'Edge ring', c: 'Chamber edge', bad: function (nx, ny) { return nx * nx + ny * ny > 0.62; } },
      { t: 'Centre spot', c: 'Chamber centre', bad: function (nx, ny) { return nx * nx + ny * ny < 0.1; } },
      { t: 'Scratch line', c: 'Handling', bad: function (nx, ny) { return Math.abs(ny - 0.55 * nx + 0.1) < 0.12 && nx > -0.8 && nx < 0.7; } }
    ].map(function (m, k) { m.w = SEMI.wafer(150, 15, { seed: 3, bad: m.bad, clip: 'smc2-sp-clip' + k }); return m; });
    var RULE = 'smc2-sp-rule';
    S.push({
      level: 'mid', id: 'semi-spc-maps', title: 'SPC and Wafer Maps', pillar: 'Data', file: 'spc-wafer-maps.md',
      tag: 'A <b>control chart</b> catches a drifting tool early; <b>wafer maps</b> and commonality analysis point to the cause.',
      code: L.join('\n'),
      html:
        I('smc2-sp-chart', 20, 20, hd('CVD-07 · film thickness (nm)') + CHART, { w: 470, cls: 'card blue hidden' }) +
        I(RULE, 510, 20, '', { w: 270, cls: 'card gray smc-detail hidden' }) +
        MAPS.map(function (m, k) {
          return I('smc2-sp-m' + k, 40 + k * 250, 24, m.w.svg, { w: 150, h: 150, cls: 'smc-w-done smc-w-probe hidden' }) +
            I('smc2-sp-mc' + k, 15 + k * 250, 182, '<b>' + m.t + '</b><br>→ ' + m.c, { w: 200, cls: 'smc-txt smc-center hidden' });
        }).join('') +
        I('smc2-sp-com', 20, 250, hd('Commonality: lots that ran on CVD-07 chamber B') +
          '<div class="hidden" id="smc2-sp-cr0">' + SEMI.bar('smc2-sp-cb0', 'Low-yield lots', 'red', 130) + '</div>' +
          '<div class="hidden" id="smc2-sp-cr1">' + SEMI.bar('smc2-sp-cb1', 'Normal lots', 'green', 130) + '</div>',
          { w: 760, cls: 'card gray hidden' }) +
        moral('smc2-sp-moral', 'Charts catch the drift; wafer maps and commonality find the cause'),
      steps: [
        { line: at('# SPC and Wafer Maps', 'Hoshi Line 2: film thickness on deposition tool CVD-07'),
          say: 'Deposition tool CVD-07 lays down a thin film. After each lot, a sample wafer is measured and the result is <b>plotted</b>.',
          run: function (a) { a.show('smc2-sp-chart'); }, wait: 3400 },
        { line: at('# A control chart', '- Target 100 nm · σ = 1.0 nm'),
          say: 'The target is <b>100 nm</b>. Normal variation has a standard deviation σ of 1.0 nm, so points scatter around the centre line.',
          run: function (a) {
            showPts(a, 0, 10); a.show(RULE);
            a.text(RULE, hd('Normal variation') + field('Target', TGT + ' nm') + field('σ', SIG.toFixed(1) + ' nm'));
          }, wait: 3800 },
        { line: at('- Control limits: 100 ± 3σ = 97 to 103 nm', '- Points inside the limits = normal variation'),
          say: '<b>Control limits</b> sit at ±3σ: 97 and 103 nm. Points inside them are normal noise. Do not adjust the tool for noise.',
          run: function (a) {
            a.show('smc2-sp-ucl smc2-sp-lcl');
            a.text(RULE, hd('Normal variation') + field('Target', TGT + ' nm') + field('σ', SIG.toFixed(1) + ' nm') + field('Limits', LCL + ' – ' + UCL + ' nm'));
          }, wait: 4000 },
        { line: at('# Rules that catch a drift', '- Rule A: one point outside the limits'),
          say: 'New points arrive, all still inside the limits. <b>Rule A</b>, one point outside the limits, stays quiet.',
          run: function (a) {
            showPts(a, 10, ruleB + 1); a.show('smc2-sp-pl1');
            tone(a, RULE, 'gray');
            a.text(RULE, hd('Rules') + field('Rule A · outside limits', 'Quiet') + field('Rule B · run of 8', '…'));
          }, wait: 3800 },
        { line: at('- Rule B: 8 points in a row on one side of the centre', '- Rule B fires at point 18, before any point leaves the limits'),
          say: 'But look: <b>8 points in a row</b> above the centre. <b>Rule B</b> fires at point 18, a drift caught before any point leaves the limits.',
          run: function (a) {
            a.show('smc2-sp-band'); for (var k = 10; k <= ruleB; k++) a.add('smc2-sp-p' + k, 'smc2-run');
            tone(a, RULE, 'amber');
            a.text(RULE, hd('Rules') + field('Rule A · outside limits', 'Quiet') + field('Rule B · run of 8', 'Fires at point ' + (ruleB + 1)));
          }, wait: 4400 },
        { line: at('- Rule A: one point outside the limits'),
          say: 'Had nobody acted, point 19 lands at <b>103.4 nm</b>, outside the limit. Rule B gave a warning one lot earlier.',
          run: function (a) {
            a.add('smc2-sp-p' + ruleA, 'smc-show smc2-bad');
            tone(a, RULE, 'red');
            a.text(RULE, hd('Rules') + field('Rule A · outside limits', 'Fires at point ' + (ruleA + 1)) + field('Rule B · run of 8', 'Fired at point ' + (ruleB + 1)));
          }, wait: 4000 },
        { line: at('# Wafer maps show the cause', '- Edge ring → the edge of a chamber (etch, deposition, clean)', '- Centre spot → the centre of a chamber, or polishing', '- Scratch line → wafer handling or polishing'),
          say: 'Later, wafer test gives <b>wafer maps</b>: red dies failed. Patterns hint at causes: an <b>edge ring</b>, a centre spot, a scratch line.',
          run: function (a) {
            a.hide('smc2-sp-chart ' + RULE);
            MAPS.forEach(function (m, k) { a.later(250 * k, function () { a.show('smc2-sp-m' + k + ' smc2-sp-mc' + k); }); });
          }, wait: 4400 },
        { line: at('# Commonality: what do the bad lots share?', '- 11 of 12 low-yield lots ran on CVD-07 chamber B'),
          say: 'This week’s low-yield lots show an edge ring. The YMS asks: what do they share? <b>11 of 12</b> ran on CVD-07 chamber B.',
          run: function (a) {
            a.add('smc2-sp-m0', 'smc-on'); a.show('smc2-sp-com smc2-sp-cr0');
            a.css('smc2-sp-cb0-f', 'width', SEMI.pct(BAD[0], BAD[1])); a.text('smc2-sp-cb0-v', BAD[0] + ' / ' + BAD[1]);
          }, wait: 4200 },
        { line: at('- Only 4 of 30 normal lots did → hold chamber B'),
          say: 'Only <b>4 of 30</b> normal lots used that chamber. Chamber B goes on hold for checks, matching the SPC warning.',
          run: function (a) {
            a.show('smc2-sp-cr1'); a.css('smc2-sp-cb1-f', 'width', SEMI.pct(NORM[0], NORM[1])); a.text('smc2-sp-cb1-v', NORM[0] + ' / ' + NORM[1]);
          }, wait: 4000 },
        { say: 'Charts catch the <b>drift</b>; wafer maps and <b>commonality</b> find the cause.',
          run: function (a) { a.show('smc2-sp-moral'); }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-fab-systems': {
      facts: [
        ['MES', 'Manufacturing execution system: lot tracking, routes, tool states, holds'],
        ['SECS/GEM', 'SEMI standards for how tools exchange messages, alarms and data with host software'],
        ['Recipe management', 'Controls the approved settings per step and tool, with versions and approvals'],
        ['AMHS', 'Automated material handling: overhead hoist vehicles and stockers that move wafer pods'],
        ['SPC / FDC', 'Control charts on measurements; fault detection on tool sensor data'],
        ['YMS', 'Yield management: joins test results, wafer maps and fab history']
      ],
      pitfalls: [
        'Integrating systems by tool name or lot description instead of stable IDs.',
        'Letting engineers change recipes outside the recipe system: nobody can trace what ran.',
        'Building dashboards before the lot and wafer history is clean and complete.'
      ],
      uses: [
        'Scoping an MES upgrade or a new fab’s IT: which systems, which interfaces, which data.',
        'Designing a data lake for yield analysis, keyed by lot, wafer, tool, chamber and time.',
        'Explaining to a new IT hire why a fab cannot simply “restart the server” during production.'
      ],
      interview: [
        { q: 'What does an MES do that an ERP does not?', a: 'The ERP handles orders, costs and stock in money terms. The MES runs the shop floor: which lot is at which step, which tool may run it, holds, and the full history of each wafer.' },
        { q: 'Why are lot ID and wafer ID so important in fab data?', a: 'They are the keys that join tool data, measurements, test results and customer shipments, so a yield problem can be traced to a tool, chamber or time window.' }
      ]
    },
    'semi-fab-kpis': {
      facts: [
        ['Little’s law', 'WIP = throughput × cycle time, for a stable line over a long enough period'],
        ['X-factor', 'Cycle time ÷ raw process time; lower means less waiting'],
        ['OEE', 'Availability × performance × quality, for one tool'],
        ['Bottleneck', 'The tool group that limits the whole line’s output'],
        ['Wafer starts per month', 'How many wafers the fab begins; a basic capacity measure']
      ],
      pitfalls: [
        'Pushing every tool to 100% busy: queues explode and cycle time soars.',
        'Starting more wafers to raise output when the bottleneck is full: it only adds WIP.',
        'Reporting average cycle time only: customers feel the slow tail, so track the spread too.'
      ],
      uses: [
        'Quoting realistic lead times to customers.',
        'Deciding where a new tool brings the most output.',
        'Setting WIP limits so hot lots can still move fast.'
      ],
      interview: [
        { q: 'A line has 30,000 wafers of WIP and ships 600 wafers a day. What is the average cycle time?', a: 'Little’s law: 30,000 ÷ 600 = 50 days.' },
        { q: 'Why not run the bottleneck at 99% utilisation?', a: 'Waiting time grows roughly like u ÷ (1 − u), so near 100% a little variation creates huge queues and long cycle times. A small buffer of spare capacity keeps flow steady.' }
      ]
    },
    'semi-spc-maps': {
      facts: [
        ['Control limits', 'Usually the mean ± 3σ of the stable process; not the same as spec limits'],
        ['Run rules', 'Extra rules (such as 8 in a row on one side) catch drifts before a point goes out'],
        ['Wafer map', 'A picture of pass or fail (or bin codes) for every die on a wafer'],
        ['Commonality analysis', 'Comparing what bad and good lots share: tool, chamber, recipe, time'],
        ['Spec limits', 'What the customer or design needs; control limits are what the process normally does']
      ],
      pitfalls: [
        'Tuning a tool after every point inside the limits: it adds variation.',
        'Mixing up control limits with spec limits.',
        'Trusting a single pattern guess without checking the tool history.'
      ],
      uses: [
        'Holding a tool automatically when a rule fires, before more lots are hurt.',
        'Daily yield meetings that start from wafer maps and commonality tables.',
        'Training an image model to sort wafer-map patterns.'
      ],
      interview: [
        { q: 'Why add a rule like “8 points in a row on one side” to a control chart?', a: 'It catches a small, steady shift long before any single point crosses the 3σ limit, so fewer lots are affected.' },
        { q: 'What is commonality analysis?', a: 'Comparing the history of bad lots with good lots to find what the bad ones share, such as a tool, chamber, recipe version or time window.' }
      ]
    }
  });
})();
