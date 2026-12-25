/* Semiconductors & Electronics track — Advanced (level 'adv'): supply risk and the bullwhip effect, the rules a
 * chip company lives by (export controls, product content, automotive quality), and AI in the fab.
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, advanced.css for smc3-*).
 * People, companies, orders and figures are fictional examples. Rules are described as general education,
 * not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, num = SEMI.num;
  var S = [];

  /* ======================= 1. Supply Risk and the Bullwhip ======================= */
  (function () {
    var L = [
      '# Supply Risk and the Bullwhip',
      'Kitsune Logic sells a car-camera chip, the KL-7A (example)',
      '',
      '# The bullwhip effect',
      '- Car buyers order 10% more',
      '- Each tier adds safety stock and orders more than it sells',
      '- By the time orders reach the chip maker, they are up 60%',
      '',
      '# Why chips cannot react fast',
      '- Lead time: fab 12 wk + test and pack 4 wk + ship 2 wk = 18 weeks',
      '- New fab capacity takes years, not months',
      '',
      '# Risk register (likelihood × impact, 1–5)',
      '- Single foundry for the chip: 3 × 5 = 15',
      '- Package substrate shortage: 3 × 4 = 12',
      '- Earthquake near the fab: 2 × 5 = 10',
      '- End-of-life notice for an old part: 4 × 2 = 8',
      '',
      '# Mitigations',
      '- Qualify a second fab · keep buffer stock · sign long-term agreements',
      '- Single foundry, after a second source is qualified: 2 × 3 = 6'
    ];
    var at = SEMI.finder(L, 'semi-supply-risk');
    var TIERS = [['Car buyers', 'gray', 10], ['Car maker', 'blue', 20], ['Tier-1 supplier', 'purple', 35], ['Kitsune Logic', 'red', 60]];
    var LEAD = [['Fab', 12, 'smc-k4'], ['Test + pack', 4, 'smc-k3'], ['Ship', 2, 'smc-k2']];
    var LT = LEAD.reduce(function (s, x) { return s + x[1]; }, 0);
    var RISK = [['Single foundry', 3, 5], ['Substrate shortage', 3, 4], ['Earthquake near the fab', 2, 5], ['End-of-life notice', 4, 2]];
    var SC = RISK.map(function (r) { return r[1] * r[2]; });
    var AFTER = 2 * 3;
    if (LT !== 18 || SC.join(' ') !== '15 12 10 8' || AFTER !== 6 ||
        TIERS.some(function (t, k) { return k && t[2] <= TIERS[k - 1][2]; }) || TIERS[3][2] / TIERS[0][2] !== 6) throw new Error('semi-supply-risk: data drifted');
    var TX = function (k) { return 20 + k * 195; };
    var nid = function (k) { return 'smc3-sr-n' + k; };
    S.push({
      level: 'adv', id: 'semi-supply-risk', title: 'Supply Risk and the Bullwhip', pillar: 'Risk', file: 'supply-risk.md',
      tag: 'Small changes in demand grow into <b>big swings</b> up the chain, and chips take months to make. Plan for risk early.',
      code: L.join('\n'),
      html:
        svg([0, 1, 2].map(function (k) { return wire('smc3-sr-w' + k, 'M' + (TX(k) + 172) + ' 50 L' + (TX(k + 1) - 2) + ' 50', {}); }).join('')) +
        TIERS.map(function (t, k) {
          return I(nid(k), TX(k), 20, '<b>' + t[0] + '</b>', { w: 170, h: 60, cls: 'card smc-node ' + t[1] + ' hidden' }) +
            I('smc3-sr-t' + k, TX(k) + 35, 92, '+' + t[2] + '%', { w: 100, cls: 'smc-tag hidden', style: '--c:var(--' + t[1] + ')' }) +
            I('smc3-sr-bar' + k, TX(k) + 60, 128, '<i class="smc3-vbar" id="smc3-sr-v' + k + '"></i>', { w: 50, h: 86, cls: 'hidden' });
        }).join('') +
        I('smc3-sr-lead', 20, 222, hd('Lead time for a new order') +
          '<div class="smc-stack">' + LEAD.map(function (x, k) { return '<i class="' + x[2] + '" id="smc3-sr-s' + k + '"></i>'; }).join('') + '</div>' +
          LEAD.map(function (x, k) { return '<div class="field hidden" id="smc3-sr-l' + k + '"><i><span class="smc-key ' + x[2] + '"></span>' + x[0] + '</i><b>' + x[1] + ' weeks</b></div>'; }).join('') +
          '<div class="field hidden" id="smc3-sr-cap"><i>New fab capacity</i><b>Years</b></div>',
          { w: 370, cls: 'card blue hidden' }) +
        I('smc3-sr-risk', 410, 222, hd('Risk register · score = L × I') +
          RISK.map(function (r, k) { return '<div class="hidden" id="smc3-sr-r' + k + '">' + SEMI.bar('smc3-sr-rb' + k, r[0], ['red', 'amber', 'amber', 'green'][k], 150) + '</div>'; }).join(''),
          { w: 370, cls: 'card gray hidden' }) +
        moral('smc3-sr-moral', 'Expect swings, know your lead times, and fix the biggest risk first'),
      steps: [
        { line: at('# Supply Risk and the Bullwhip', 'Kitsune Logic sells a car-camera chip, the KL-7A (example)'),
          say: 'Kitsune’s <b>KL-7A</b> goes into car cameras. Orders pass through a chain: car buyers, the car maker, a tier-1 supplier, then Kitsune.',
          run: function (a) {
            TIERS.forEach(function (t, k) { a.later(150 * k, function () { a.show(nid(k)); }); });
            a.later(600, function () { a.draw('smc3-sr-w0 smc3-sr-w1 smc3-sr-w2'); });
          }, wait: 3800 },
        { line: at('# The bullwhip effect', '- Car buyers order 10% more'),
          say: 'Car buyers order <b>10%</b> more cars this quarter. A small, normal change in demand.',
          run: function (a) { a.show('smc3-sr-t0 smc3-sr-bar0'); a.css('smc3-sr-v0', 'height', (TIERS[0][2] * 1.4) + 'px'); }, wait: 3400 },
        { line: at('- Each tier adds safety stock and orders more than it sells'),
          say: 'Each tier fears running short, so it adds <b>safety stock</b> and orders more than it sells: +20%, then +35%.',
          run: function (a) {
            [1, 2].forEach(function (k, j) {
              a.later(700 * j, function () {
                a.send(nid(k - 1), nid(k), 'Order');
                a.show('smc3-sr-t' + k + ' smc3-sr-bar' + k); a.css('smc3-sr-v' + k, 'height', (TIERS[k][2] * 1.4) + 'px');
              });
            });
          }, wait: 4200 },
        { line: at('- By the time orders reach the chip maker, they are up 60%'),
          say: 'Kitsune sees orders up <b>60%</b>: six times the real change. When demand cools, the swing reverses into excess stock. This is the <b>bullwhip effect</b>.',
          run: function (a) {
            a.send(nid(2), nid(3), 'Order', 'bad');
            a.show('smc3-sr-t3 smc3-sr-bar3'); a.css('smc3-sr-v3', 'height', (TIERS[3][2] * 1.4) + 'px'); a.flash(nid(3));
          }, wait: 4600 },
        { line: at('# Why chips cannot react fast', '- Lead time: fab 12 wk + test and pack 4 wk + ship 2 wk = 18 weeks'),
          say: 'Kitsune cannot just make more. A new order takes about <b>18 weeks</b>: 12 in the fab, 4 for test and packaging, 2 to ship.',
          run: function (a) {
            a.show('smc3-sr-lead');
            LEAD.forEach(function (x, k) { a.later(250 * k, function () { a.show('smc3-sr-l' + k); a.css('smc3-sr-s' + k, 'width', (x[1] / LT * 100) + '%'); }); });
          }, wait: 4400 },
        { line: at('- New fab capacity takes years, not months'),
          say: 'And if the foundry is full, more capacity means new tools or a new fab: <b>years</b>, not months.',
          run: function (a) { a.show('smc3-sr-cap'); a.flash('smc3-sr-cap'); }, wait: 3600 },
        { line: at('# Risk register (likelihood × impact, 1–5)', '- Single foundry for the chip: 3 × 5 = 15', '- Package substrate shortage: 3 × 4 = 12', '- Earthquake near the fab: 2 × 5 = 10', '- End-of-life notice for an old part: 4 × 2 = 8'),
          say: 'A <b>risk register</b> scores each risk as likelihood × impact. The top one: KL-7A is made by <b>only one foundry</b> (3 × 5 = 15).',
          run: function (a) {
            a.show('smc3-sr-risk');
            RISK.forEach(function (r, k) {
              a.later(250 * k, function () { a.show('smc3-sr-r' + k); a.css('smc3-sr-rb' + k + '-f', 'width', (SC[k] / 25 * 100) + '%'); a.text('smc3-sr-rb' + k + '-v', String(SC[k])); });
            });
          }, wait: 4600 },
        { line: at('# Mitigations', '- Qualify a second fab · keep buffer stock · sign long-term agreements'),
          say: 'Mitigations cost money up front: qualify a <b>second fab</b>, keep <b>buffer stock</b>, and sign <b>long-term agreements</b> for capacity.',
          run: function (a) { a.flash('smc3-sr-r0'); }, wait: 3800 },
        { line: at('- Single foundry, after a second source is qualified: 2 × 3 = 6'),
          say: 'With a second source qualified, the top risk drops from 15 to <b>6</b>. Car makers often ask for exactly this.',
          run: function (a) {
            a.css('smc3-sr-rb0-f', 'width', (AFTER / 25 * 100) + '%'); a.text('smc3-sr-rb0-v', SC[0] + ' → ' + AFTER);
            a.rm('smc3-sr-rb0-f', SEMI.TONES); a.add('smc3-sr-rb0-f', 'green');
          }, wait: 4000 },
        { say: 'Expect <b>swings</b>, know your lead times, and fix the biggest risk first.',
          run: function (a) { a.show('smc3-sr-moral'); }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 2. Rules a Chip Company Lives By ======================= */
  (function () {
    var L = [
      '# Rules a Chip Company Lives By',
      'General education, not legal advice',
      '',
      '# Export controls: four questions per order',
      '- 1. What is the item? (its control classification)',
      '- 2. Where is it going? (destination)',
      '- 3. Who will receive it? (screen against denied-party lists)',
      '- 4. What will it be used for? (end use)',
      '- Japan: Foreign Exchange and Foreign Trade Act (外為法)',
      '- US rules (EAR) can reach some items made outside the US',
      '',
      '# Three orders for Kitsune',
      '- Order A: camera chip, screened customer → ship',
      '- Order B: same chip, customer on a denied list → stop',
      '- Order C: AI accelerator, controlled item → licence first',
      '',
      '# What goes into the product',
      '- RoHS (EU): limits lead and other hazardous substances',
      '- Conflict minerals: report where tin, tantalum, tungsten and gold came from',
      '',
      '# Selling into cars',
      '- AEC-Q100: stress tests that qualify a chip for cars',
      '- IATF 16949: quality system for the car supply chain',
      '- ISO 26262: functional safety',
      '- Any change to a qualified part → tell customers first (PCN)'
    ];
    var at = SEMI.finder(L, 'semi-rules');
    var GATES = [['1', 'Item?'], ['2', 'Where?'], ['3', 'Who?'], ['4', 'Use?']];
    var GX = function (k) { return 150 + k * 122; };
    /* orders: [label, row y, gate index where it stops (-1 = passes), result, tone] */
    var ORD = [['A · camera chip', 118, -1, 'Ship', 'green'], ['B · camera chip', 164, 2, 'Stop', 'red'], ['C · AI accelerator', 210, 0, 'Licence first', 'amber']];
    var RES_X = 650;
    if (ORD.filter(function (o) { return o[2] < 0; }).length !== 1 || GX(3) + 108 > RES_X) throw new Error('semi-rules: layout drifted');
    var gid = function (k) { return 'smc3-ru-g' + k; };
    S.push({
      level: 'adv', id: 'semi-rules', title: 'Rules a Chip Company Lives By', pillar: 'Regulation', file: 'rules.md',
      tag: 'Every order passes <b>export screening</b>; every product meets <b>content rules</b>; car chips need extra <b>qualification</b>.',
      code: L.join('\n'),
      html:
        GATES.map(function (g, k) {
          return I(gid(k), GX(k), 20, '<small>' + g[0] + '</small><b>' + g[1] + '</b>', { w: 108, h: 62, cls: 'card smc-stn gray hidden' });
        }).join('') +
        I('smc3-ru-lane', 140, 106, '', { w: 500, h: 136, cls: 'smc3-lane hidden' }) +
        ORD.map(function (o, k) {
          return I('smc3-ru-o' + k, 20, o[1], o[0], { w: 120, cls: 'smc3-tok hidden' }) +
            I('smc3-ru-r' + k, RES_X, o[1], o[3], { w: 130, cls: 'smc-tag hidden', style: '--c:var(--' + o[4] + ')' });
        }).join('') +
        I('smc3-ru-law', 20, 258, hd('Which laws?') + li('Japan: <b>Foreign Exchange and Foreign Trade Act</b> (外為法)') + li('US: <b>EAR</b>, which can reach some items made outside the US'),
          { w: 760, cls: 'card purple hidden' }) +
        I('smc3-ru-prod', 20, 258, hd('What goes into the product') + li('<b>RoHS</b> (EU): limits lead and other hazardous substances') + li('<b>Conflict minerals</b>: where tin, tantalum, tungsten, gold came from'),
          { w: 370, cls: 'card green hidden' }) +
        I('smc3-ru-car', 410, 258, hd('Selling into cars') + li('<b>AEC-Q100</b> stress tests · <b>IATF 16949</b> quality') + li('<b>ISO 26262</b> functional safety') +
          '<div class="hidden" id="smc3-ru-pcn">' + li('Change a qualified part → <b>PCN first</b>') + '</div>',
          { w: 370, cls: 'card blue hidden' }) +
        moral('smc3-ru-moral', 'Screen every order, know what is in the product, and never change a car part quietly'),
      steps: [
        { line: at('# Rules a Chip Company Lives By', 'General education, not legal advice'),
          say: 'Chips power phones, cars and weapons, so governments watch where they go. This lesson is <b>general education</b>, not legal advice.',
          run: function (a) { GATES.forEach(function (g, k) { a.show(gid(k)); }); a.show('smc3-ru-lane'); }, wait: 3800 },
        { line: at('# Export controls: four questions per order', '- 1. What is the item? (its control classification)', '- 2. Where is it going? (destination)'),
          say: '<b>Export controls</b> ask four questions of every order. First: what is the item, and is it on a control list? Second: where is it going?',
          run: function (a) { [0, 1].forEach(function (k) { tone(a, gid(k), 'blue'); }); }, wait: 4200 },
        { line: at('- 3. Who will receive it? (screen against denied-party lists)', '- 4. What will it be used for? (end use)'),
          say: 'Third: <b>who</b> receives it? Screen the buyer against denied-party lists. Fourth: what is the <b>end use</b>? Military use can need a licence even for simple parts.',
          run: function (a) { [2, 3].forEach(function (k) { tone(a, gid(k), 'blue'); }); }, wait: 4400 },
        { line: at('- Japan: Foreign Exchange and Foreign Trade Act (外為法)', '- US rules (EAR) can reach some items made outside the US'),
          say: 'In Japan the main law is the <b>Foreign Exchange and Foreign Trade Act</b>. US rules (the <b>EAR</b>) can also reach some items made outside the US.',
          run: function (a) { a.show('smc3-ru-law'); }, wait: 4200 },
        { line: at('# Three orders for Kitsune', '- Order A: camera chip, screened customer → ship'),
          say: 'Order A: a camera chip for a screened customer. It passes all four gates and <b>ships</b>.',
          run: function (a) {
            a.hide('smc3-ru-law'); a.show('smc3-ru-o0'); a.move('smc3-ru-o0', RES_X - 128, ORD[0][1]);
            a.later(1400, function () { a.show('smc3-ru-r0'); });
          }, wait: 4000 },
        { line: at('- Order B: same chip, customer on a denied list → stop'),
          say: 'Order B: the same chip, but the buyer is on a <b>denied-party list</b>. It stops at gate 3. Nothing ships.',
          run: function (a) {
            a.show('smc3-ru-o1'); a.move('smc3-ru-o1', GX(2) - 6, ORD[1][1]); tone(a, gid(2), 'red');
            a.later(1400, function () { a.show('smc3-ru-r1'); a.add('smc3-ru-o1', 'smc3-stop'); });
          }, wait: 4000 },
        { line: at('- Order C: AI accelerator, controlled item → licence first'),
          say: 'Order C: a high-end <b>AI accelerator</b>, a controlled item. It needs a government <b>licence</b> before it may ship.',
          run: function (a) {
            a.show('smc3-ru-o2'); a.move('smc3-ru-o2', GX(0) - 6, ORD[2][1]); tone(a, gid(0), 'amber');
            a.later(1400, function () { a.show('smc3-ru-r2'); a.add('smc3-ru-o2', 'smc3-wait'); });
          }, wait: 4000 },
        { line: at('# What goes into the product', '- RoHS (EU): limits lead and other hazardous substances', '- Conflict minerals: report where tin, tantalum, tungsten and gold came from'),
          say: 'Rules also cover what is <b>inside</b> the chip: <b>RoHS</b> limits lead and other substances, and buyers ask where tin, tantalum, tungsten and gold came from.',
          run: function (a) { a.show('smc3-ru-prod'); }, wait: 4400 },
        { line: at('# Selling into cars', '- AEC-Q100: stress tests that qualify a chip for cars', '- IATF 16949: quality system for the car supply chain', '- ISO 26262: functional safety'),
          say: 'Car chips need more: <b>AEC-Q100</b> stress tests, an <b>IATF 16949</b> quality system and <b>ISO 26262</b> functional safety work.',
          run: function (a) { a.show('smc3-ru-car'); }, wait: 4400 },
        { line: at('- Any change to a qualified part → tell customers first (PCN)'),
          say: 'Once qualified, a car chip is frozen: any change to process, site or material needs a <b>PCN</b> (product change notice) to customers first.',
          run: function (a) { a.show('smc3-ru-pcn'); a.flash('smc3-ru-car'); a.show('smc3-ru-moral'); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. AI in the Fab ======================= */
  (function () {
    var L = [
      '# AI in the Fab',
      'Hoshi Line 2: 1,000 defect images a day to review (example)',
      '',
      '# Defect classification',
      '- An inspection tool photographs every suspected defect',
      '- A model sorts each image: killer defect or nuisance',
      '- Test set: 1,000 labelled images, 100 real killer defects',
      '',
      '# Is it good enough?',
      '- The model flags 110: 90 real killers, 20 false alarms; it misses 10',
      '- Precision = 90 ÷ 110 = 81.8% · Recall = 90 ÷ 100 = 90.0%',
      '- Lower threshold: flags 180, catches 97 → recall 97.0%, precision 53.9%',
      '',
      '# Humans stay in the loop',
      '- Engineers review the flagged images, not all 1,000',
      '- A missed killer is costly: tune for recall, then check precision',
      '',
      '# Virtual metrology and maintenance',
      '- Predict film thickness from tool sensor data',
      '- Measure 1 wafer in 25 instead of every wafer',
      '- Sensor trends warn before a part fails (predictive maintenance)'
    ];
    var at = SEMI.finder(L, 'semi-ai-fab');
    var TOTAL = 1000, POS = 100;
    var cm = function (tp, flagged) { return { tp: tp, fp: flagged - tp, fn: POS - tp, tn: TOTAL - POS - (flagged - tp), flagged: flagged }; };
    var M1 = cm(90, 110), M2 = cm(97, 180);
    var prec = function (m) { return m.tp / m.flagged; }, rec = function (m) { return m.tp / POS; };
    var p1 = (prec(M1) * 100).toFixed(1), r1 = (rec(M1) * 100).toFixed(1), p2 = (prec(M2) * 100).toFixed(1), r2 = (rec(M2) * 100).toFixed(1);
    if (M1.fp !== 20 || M1.fn !== 10 || M1.tn !== 880 || M2.fp !== 83 || M2.fn !== 3 || M2.tn !== 817 ||
        M1.tp + M1.fp + M1.fn + M1.tn !== TOTAL || p1 !== '81.8' || r1 !== '90.0' || p2 !== '53.9' || r2 !== '97.0') throw new Error('semi-ai-fab: data drifted');
    var CM = 'smc3-ai-cm', MET = 'smc3-ai-met';
    var cell = function (k, label, t) { return '<div class="smc3-cell ' + t + '" id="smc3-ai-c' + k + '"><small>' + label + '</small><b id="smc3-ai-c' + k + 'v">–</b></div>'; };
    var setCm = function (a, m) {
      a.text('smc3-ai-c0v', String(m.tp)); a.text('smc3-ai-c1v', String(m.fp)); a.text('smc3-ai-c2v', String(m.fn)); a.text('smc3-ai-c3v', String(m.tn));
    };
    var setMet = function (a, m, p, r) {
      a.css('smc3-ai-pb-f', 'width', p + '%'); a.text('smc3-ai-pb-v', p + '%');
      a.css('smc3-ai-rb-f', 'width', r + '%'); a.text('smc3-ai-rb-v', r + '%');
      a.text('smc3-ai-flag', 'Flagged for review: <b>' + m.flagged + ' / ' + num(TOTAL) + '</b>');
    };
    var nodes = [['smc3-ai-tool', 20, 'Inspection tool', 'images', 'gray'], ['smc3-ai-model', 230, 'Model', 'killer or nuisance?', 'purple']];
    S.push({
      level: 'adv', id: 'semi-ai-fab', title: 'AI in the Fab', pillar: 'AI', file: 'ai-in-the-fab.md',
      tag: 'AI sorts defect images and predicts measurements, but you judge it by <b>precision and recall</b>, and people stay in the loop.',
      code: L.join('\n'),
      html:
        svg(wire('smc3-ai-w0', 'M192 56 L228 56', {}) + wire('smc3-ai-w1', 'M402 46 L448 34', {}) + wire('smc3-ai-w2', 'M402 66 L448 96', {}) +
          wire('smc3-ai-w3', 'M600 34 L638 56', {})) +
        nodes.map(function (n) { return I(n[0], n[1], 26, '<b>' + n[2] + '</b><small>' + n[3] + '</small>', { w: 172, h: 60, cls: 'card smc-node ' + n[4] + ' hidden' }); }).join('') +
        I('smc3-ai-kill', 450, 12, '<b>Killer</b>', { w: 150, h: 44, cls: 'card smc-node red hidden' }) +
        I('smc3-ai-nui', 450, 74, '<b>Nuisance</b>', { w: 150, h: 44, cls: 'card smc-node green hidden' }) +
        I('smc3-ai-rev', 640, 26, '<b>Engineer</b><small>reviews flagged</small>', { w: 140, h: 60, cls: 'card smc-node blue hidden' }) +
        I(CM, 20, 140, hd('Test set: 1,000 labelled images') +
          '<div class="smc3-cmh"><span></span><span>Real killer</span><span>Nuisance</span></div>' +
          '<div class="smc3-cmr"><span>Flagged</span>' + cell(0, 'caught', 'green') + cell(1, 'false alarm', 'amber') + '</div>' +
          '<div class="smc3-cmr"><span>Not flagged</span>' + cell(2, 'missed', 'red') + cell(3, 'correctly ignored', 'gray') + '</div>',
          { w: 380, cls: 'card gray hidden' }) +
        I(MET, 420, 140, hd('How good is it?') + SEMI.bar('smc3-ai-pb', 'Precision', 'purple', 90) + SEMI.bar('smc3-ai-rb', 'Recall', 'blue', 90) +
          '<div class="smc-txt" id="smc3-ai-flag" style="margin-top:10px"></div>', { w: 360, cls: 'card purple hidden' }) +
        I('smc3-ai-vm', 420, 140, hd('Virtual metrology') + field('Measured', '1 wafer in 25') + field('Predicted from', 'sensor data') +
          field('Prediction error', '± 0.4 nm') + field('Control limits', '± 3 nm'), { w: 360, cls: 'card green hidden' }) +
        moral('smc3-ai-moral', 'Measure a model by precision and recall; keep people on the hard cases'),
      steps: [
        { line: at('# AI in the Fab', 'Hoshi Line 2: 1,000 defect images a day to review (example)'),
          say: 'Hoshi’s Line 2 produces about <b>1,000</b> defect images a day. Engineers cannot look closely at all of them.',
          run: function (a) { a.show('smc3-ai-tool'); }, wait: 3400 },
        { line: at('# Defect classification', '- An inspection tool photographs every suspected defect'),
          say: 'An <b>inspection tool</b> scans wafers and photographs every spot that looks wrong. Most spots are harmless <b>nuisance</b>.',
          run: function (a) { a.show('smc3-ai-model'); a.draw('smc3-ai-w0'); a.send('smc3-ai-tool', 'smc3-ai-model', 'Image'); }, wait: 3800 },
        { line: at('- A model sorts each image: killer defect or nuisance'),
          say: 'An image model sorts each picture: a <b>killer</b> defect that can break a chip, or nuisance to ignore.',
          run: function (a) {
            a.show('smc3-ai-kill smc3-ai-nui'); a.draw('smc3-ai-w1 smc3-ai-w2');
            a.send('smc3-ai-model', 'smc3-ai-kill', 'Killer', 'bad');
            a.later(700, function () { a.send('smc3-ai-model', 'smc3-ai-nui', 'Nuisance', 'ok'); });
          }, wait: 4000 },
        { line: at('- Test set: 1,000 labelled images, 100 real killer defects'),
          say: 'Before trusting it, test it on <b>1,000 labelled images</b> the model has never seen. Experts marked <b>100</b> of them as real killers.',
          run: function (a) { a.show(CM); }, wait: 4000 },
        { line: at('# Is it good enough?', '- The model flags 110: 90 real killers, 20 false alarms; it misses 10'),
          say: 'The model flags <b>110</b> images: 90 real killers and 20 false alarms. It <b>misses 10</b> real killers.',
          run: function (a) { setCm(a, M1); a.flash('smc3-ai-c0 smc3-ai-c2'); }, wait: 4200 },
        { line: at('- Precision = 90 ÷ 110 = 81.8% · Recall = 90 ÷ 100 = 90.0%'),
          say: '<b>Precision</b>: of the flagged, how many were real? 90 ÷ 110 = 81.8%. <b>Recall</b>: of the real killers, how many were caught? 90%.',
          run: function (a) { a.show(MET); setMet(a, M1, p1, r1); }, wait: 4600 },
        { line: at('- Lower threshold: flags 180, catches 97 → recall 97.0%, precision 53.9%'),
          say: 'Lower the model’s threshold and it catches <b>97</b> killers (recall 97%), but flags 180 images, so precision falls to <b>53.9%</b>. A trade-off.',
          run: function (a) { setCm(a, M2); setMet(a, M2, p2, r2); a.flash('smc3-ai-c1'); }, wait: 4600 },
        { line: at('# Humans stay in the loop', '- Engineers review the flagged images, not all 1,000', '- A missed killer is costly: tune for recall, then check precision'),
          say: 'Engineers now review <b>180</b> flagged images instead of 1,000. A missed killer costs far more than a false alarm, so the fab tunes for <b>recall</b>.',
          run: function (a) { a.show('smc3-ai-rev'); a.draw('smc3-ai-w3'); a.send('smc3-ai-kill', 'smc3-ai-rev', '180'); }, wait: 4400 },
        { line: at('# Virtual metrology and maintenance', '- Predict film thickness from tool sensor data', '- Measure 1 wafer in 25 instead of every wafer', '- Sensor trends warn before a part fails (predictive maintenance)'),
          say: '<b>Virtual metrology</b> predicts each wafer’s film thickness from tool sensor data, so the fab measures 1 wafer in 25. Sensor trends also warn of failing parts.',
          run: function (a) { a.hide(MET); a.show('smc3-ai-vm'); }, wait: 4600 },
        { say: 'Measure a model by <b>precision and recall</b>; keep people on the hard cases.',
          run: function (a) { a.show('smc3-ai-moral'); }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-supply-risk': {
      facts: [
        ['Bullwhip effect', 'Order swings grow larger at each step up a supply chain'],
        ['Lead time', 'Time from order to delivery; for chips, often months'],
        ['Second source', 'Another qualified fab or supplier for the same part'],
        ['LTA', 'Long-term agreement: committed volumes and capacity over years'],
        ['EOL / last-time buy', 'A supplier ends a part; customers place a final order']
      ],
      pitfalls: [
        'Ordering on panic forecasts during a shortage, then holding excess stock when it ends.',
        'Counting a second source as ready before it is fully qualified by the customer.',
        'Scoring risks once a year and never updating them.'
      ],
      uses: [
        'Building a risk register for a car maker’s chip supply.',
        'Deciding how much buffer stock to hold for long-lead parts.',
        'Sharing real end demand with suppliers to damp the bullwhip.'
      ],
      interview: [
        { q: 'What causes the bullwhip effect?', a: 'Each tier forecasts from the orders it receives, adds safety stock, batches orders and may over-order in a shortage. Small changes in real demand grow into large swings upstream.' },
        { q: 'How can a buyer reduce single-source risk for a chip?', a: 'Qualify a second fab or a pin-compatible part, hold buffer stock, sign long-term agreements, and share forecasts early with the supplier.' }
      ]
    },
    'semi-rules': {
      facts: [
        ['Export control', 'Government control of where certain goods, software and technology may go'],
        ['Denied-party screening', 'Checking customers and partners against official restricted lists'],
        ['RoHS', 'EU rules restricting hazardous substances such as lead in electrical and electronic equipment'],
        ['AEC-Q100', 'Stress-test qualification for integrated circuits used in cars'],
        ['IATF 16949', 'Quality management standard for the automotive supply chain'],
        ['PCN', 'Product change notification sent to customers before a change']
      ],
      pitfalls: [
        'Screening a customer once at sign-up and never again.',
        'Assuming a part is uncontrolled because it is cheap or common.',
        'Changing a material, site or tool for a car chip without notifying customers.'
      ],
      uses: [
        'Adding automatic denied-party screening to the order system.',
        'Answering a customer’s substance and conflict-minerals declaration.',
        'Planning the qualification time for a chip that will go into cars.'
      ],
      interview: [
        { q: 'Name the four questions behind an export screening.', a: 'What is the item (its classification), where is it going, who will receive it, and what will it be used for.' },
        { q: 'Why do car makers insist on change notification?', a: 'A qualified part was proven under specific conditions. Any change to process, material or site could change its reliability, so the customer must be able to assess it first.' }
      ]
    },
    'semi-ai-fab': {
      facts: [
        ['Precision', 'Of the items flagged, the share that are truly positive'],
        ['Recall', 'Of the true positives, the share the model caught'],
        ['Threshold', 'The score above which the model flags an item; it trades precision for recall'],
        ['Virtual metrology', 'Predicting a measurement from tool sensor data instead of measuring every wafer'],
        ['Predictive maintenance', 'Using sensor trends to service a part before it fails']
      ],
      pitfalls: [
        'Reporting accuracy only: with 90% nuisance images, a model that flags nothing is 90% accurate.',
        'Testing on images the model was trained on.',
        'Letting a model run unchecked after a process change: retrain and re-test.'
      ],
      uses: [
        'Cutting manual image review while keeping killer defects caught.',
        'Sampling fewer wafers for measurement to save metrology time.',
        'Planning maintenance windows from sensor trends.'
      ],
      interview: [
        { q: 'Why is accuracy a poor measure for defect classification?', a: 'Classes are unbalanced: most images are nuisance. A model can look accurate by ignoring rare killer defects. Precision and recall show what matters.' },
        { q: 'When would you lower a classifier’s threshold?', a: 'When missing a positive is much more costly than a false alarm, as with killer defects. Recall rises, precision falls, and more items go to human review.' }
      ]
    }
  });
})();
