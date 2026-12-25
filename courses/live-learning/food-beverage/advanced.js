/* Food & Beverage track: Advanced lessons (level 'adv'): HACCP and food safety, allergen control, and AI
 * demand forecasting. Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px.
 * Notes panel: steps find their lines by key with at(). Every step paints its full end state with st.paint().
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with tfoodbevera- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. HACCP ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a1-');
    var I = st.I;
    var nt = K.notes('haccp-food-safety', [
      ['h1', '# HACCP: control the steps where food can become unsafe'],
      ['haz', '1. List the hazards: bacteria, viruses, allergens, foreign objects'],
      ['ccp', '2. Find the critical control points (CCPs)'],
      ['lim', '3. Set a limit: core 75 °C for at least 1 minute'],
      ['mon', '4. Monitor: probe and log every batch'],
      ['cor', '5. Corrective action when a check fails'],
      ['ver', '6. Verify the plan works · 7. Keep records'],
      ['', ''],
      ['h2', '# Japan'],
      ['jp1', 'Food Sanitation Act: HACCP-based hygiene control for food businesses, fully in force since June 2021'],
      ['jp2', 'Small restaurants may follow simpler guides made by industry groups'],
      ['', ''],
      ['take', '→ No record, no proof: the log is part of the cooking']
    ]);
    var at = nt.at;
    /* karaage process: [key, step, hazard, tone] */
    var P = [['p0', 'Receive', 'arrives warm', 'blue'], ['p1', 'Store', 'fridge too warm', 'blue'],
      ['p2', 'Prep', 'raw meat drips', 'amber'], ['p3', 'Fry', 'undercooked', 'red'], ['p4', 'Serve', 'dirty hands', 'green']];
    var NX = function (k) { return 20 + k * 154; }, NW = 140, NY = 48, NH = 58;
    var nodes = P.map(function (p) { return p[0]; });
    var LIM = 75;
    /* frying log: [batch, time, core °C] ; batch 3 fails, then is re-checked */
    var LOG = [['1', '17:05', 82], ['2', '17:20', 78], ['3', '17:40', 71], ['3 again', '17:42', 79]];
    var FAIL = LOG.filter(function (r) { return r[2] < LIM; }).length;
    if (FAIL !== 1 || LOG[2][2] >= LIM || LOG[3][2] < LIM) throw new Error('haccp-food-safety: data');
    var logTable = function (n, hiFail) {
      var rows = LOG.slice(0, n).map(function (r) {
        var ok = r[2] >= LIM;
        return [r[0], r[1], r[2] + ' °C', ok ? '<span class="tfoodbevera-ok">OK</span>' : '<span class="tfoodbevera-ng">Below limit</span>', ok ? 'KS' : 'KS → fry on'];
      });
      return hd('Fryer log · core temperature') + K.table(['Batch', 'Time', 'Core', 'Check', 'Sign'], rows, hiFail ? 2 : -1);
    };
    var wires = range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' ' + (NY + NH / 2) + ' L ' + (NX(k + 1) - 2) + ' ' + (NY + NH / 2), {}); }).join('');
    var FLOW = nodes.concat(['w0', 'w1', 'w2', 'w3']).join(' ');
    var HZ = 'z0 z1 z2 z3 z4';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var log = function (a, n, f) { st.text(a, 'log', logTable(n, f)); };
    var ccp = function (a, on) { st.tone(a, 'p3', 'red'); st.mark(a, nodes, on ? 'p3' : '', 'tfoodbevera-on'); st.mark(a, 'p0 p1 p2 p4', on ? 'p0 p1 p2 p4' : '', 'tfoodbevera-dim'); };
    S.push({
      level: 'adv', id: 'haccp-food-safety', title: 'HACCP and Food Safety', pillar: 'Regulation', file: 'haccp-food-safety.md',
      tag: 'HACCP finds the <b>few steps</b> where food can turn unsafe, sets a limit for each, and proves it with a log.',
      code: nt.code,
      html:
        LL.svg(wires) +
        P.map(function (p, k) { return I(p[0], NX(k), NY, K.node(p[1]), { w: NW, h: NH, cls: 'tfoodbevera-node ' + p[3] }); }).join('') +
        P.map(function (p, k) { return I('z' + k, NX(k), NY + NH + 8, p[2], { w: NW, cls: 'tfoodbevera-tag ' + p[3] }); }).join('') +
        I('cb', NX(3) + NW - 46, NY - 12, 'CCP', { w: 52, cls: 'tfoodbevera-badge' }) +
        I('lim', NX(2) + 30, 148, 'Limit: core ≥ <b>' + LIM + ' °C</b> for ≥ 1 min', { w: 270, cls: 'tfoodbevera-tag red' }) +
        I('log', 20, 184, '', { w: 430, cls: 'card gray tfoodbevera-card' }) +
        I('ver', 466, 184, hd('Verify') + li('Manager checks the log daily') + li('Probe tested in ice water (0 °C) weekly') + li('Plan reviewed when the menu changes'), { w: 314, cls: 'card purple tfoodbevera-card' }) +
        I('jp', 466, 184, hd('Japan · Food Sanitation Act') + li('Since June 2021, food businesses run <b>HACCP-based</b> hygiene control.') +
          li('Small shops can use simpler guides written by industry groups.'), { w: 314, cls: 'card blue tfoodbevera-card' }) +
        I('note', 20, 340, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>No record, no proof: the log is part of the cooking</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: 'Karaage at Izakaya Tsubame passes five steps from delivery to table. <b>HACCP</b> asks: where can it become unsafe?', run: function (a) {
          ccp(a, false);
          note(a, 'HACCP = Hazard Analysis and Critical Control Point. It started in food for space flights and is now used worldwide.');
          st.paint(a, FLOW + ' note');
        }, wait: 3800 },
        { line: at('haz'), say: 'Step 1: list the <b>hazards</b> at each step: warm deliveries, a warm fridge, raw chicken on boards, under-cooking, dirty hands.', run: function (a) {
          ccp(a, false);
          note(a, 'Hazards are biological (bacteria, viruses), chemical (cleaners, allergens) or physical (glass, metal).');
          st.paint(a, FLOW + ' ' + HZ + ' note');
        }, wait: 4000 },
        { line: at('ccp'), say: 'Step 2: find the <b>critical control point</b>: the step where control removes the hazard. For karaage, that is <b>frying</b>.', run: function (a) {
          ccp(a, true);
          note(a, 'Other steps are handled by everyday hygiene rules (cleaning, hand-washing, fridge checks) rather than a CCP.');
          st.paint(a, FLOW + ' ' + HZ + ' cb note');
        }, wait: 4000 },
        { line: at('lim'), say: 'Step 3: a <b>critical limit</b> you can measure. Tsubame’s plan uses a core temperature of ' + LIM + ' °C for at least one minute.', run: function (a) {
          ccp(a, true);
          note(a, '75 °C for 1 minute at the centre is a widely used Japanese guideline for heating food.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim note');
        }, wait: 4000 },
        { line: at('mon'), say: 'Step 4: <b>monitor</b>. The cook probes the thickest piece of each batch and writes it in the log: ' + LOG[0][2] + ' °C, ' + LOG[1][2] + ' °C.', run: function (a) {
          ccp(a, true); log(a, 2, false);
          note(a, 'A probe in the thickest piece, not a guess by colour.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log note');
        }, wait: 4000 },
        { line: at('cor'), say: 'Batch 3 reads <b>' + LOG[2][2] + ' °C</b>, below the limit. Step 5, the <b>corrective action</b>: keep frying and probe again, ' + LOG[3][2] + ' °C.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, 'The plan says what to do before it happens: fry on, re-probe, and if in doubt throw the batch away. And write it down.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log note');
        }, wait: 4200 },
        { line: at('ver'), say: 'Steps 6 and 7: <b>verify</b> that the plan works, and <b>keep records</b>. The manager signs the log; the probe is tested weekly.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, 'A probe that reads 3 °C too high makes every check in the log worthless.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log ver note');
        }, wait: 4000 },
        { line: at('h2', 'jp1'), say: 'In Japan the revised <b>Food Sanitation Act</b> requires HACCP-based hygiene control in food businesses, fully in force since June 2021.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, 'Local public health centres (保健所) license restaurants and inspect them.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note');
        }, wait: 4000 },
        { line: at('jp2'), say: 'Small restaurants do not need a full HACCP team: they can follow <b>simpler guides</b> written by industry groups, with set checks and logs.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, 'The idea is the same at every size: know the risky steps, check them, write it down.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note');
        }, wait: 4000 },
        { line: at('take'), say: 'If a guest falls ill, the log is your <b>proof</b> of what was done. No record means no proof.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, 'Next lesson: allergens, a hazard that cooking does not remove.');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'haccp-food-safety': {
        facts: [['HACCP', 'Hazard Analysis and Critical Control Point: a system with 7 principles to control food safety hazards.'],
          ['CCP (重要管理点)', 'A step where control is essential to remove or reduce a hazard, such as cooking.'],
          ['Critical limit', 'A measurable value that separates safe from unsafe, such as a core temperature.'],
          ['Corrective action', 'What staff do when a check fails, decided in advance and recorded.'],
          ['保健所 (public health centre)', 'The local office that licenses and inspects food businesses in Japan.']],
        pitfalls: ['Filling in the log at the end of the day from memory.',
          'Making every step a CCP: too many checks and nobody does them well.',
          'Never testing the thermometer, so every logged number may be wrong.'],
        uses: ['Writing a HACCP plan for a new menu item or a central kitchen.', 'Digital temperature logs with sensors and alerts.',
          'Preparing for a health centre inspection or a client audit.'],
        interview: [{ q: 'A cook probes a batch of chicken at 71 °C and the limit is 75 °C for 1 minute. What should happen?',
          a: 'Corrective action from the plan: keep cooking, probe again until the limit is met, and log both readings. If the batch cannot be confirmed safe, throw it away.' }]
      }
    });
  })();

  /* ======================= 2. Allergen control ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a2-');
    var I = st.I;
    var nt = K.notes('allergen-control', [
      ['h1', '# Allergens: one wrong ingredient can hurt a guest'],
      ['jp', '- Japan: 8 ingredients must be labelled on packaged food'],
      ['list', '  shrimp, crab, walnut, wheat, buckwheat, egg, milk, peanut'],
      ['rec', '- A longer list is recommended (soybean, sesame, salmon …)'],
      ['rest', '- Food made and served in a restaurant: no legal label, but guests ask'],
      ['', ''],
      ['h2', '# Keeping the allergen chart right'],
      ['mat', '1. Recipe × ingredient specs → allergen chart'],
      ['chg', '2. A supplier changes a sauce → check the spec → update the chart'],
      ['cross', '3. Shared fryers and boards: cross-contact warning'],
      ['staff', '4. Staff never guess: they show the chart'],
      ['', ''],
      ['take', '→ The chart is only as good as the last spec change']
    ]);
    var at = nt.at;
    var COLS = ['Wheat', 'Egg', 'Milk', 'Shrimp', 'Crab', 'Buckwheat', 'Peanut', 'Walnut'];
    /* dishes: [name, contains (column indexes)] */
    var D = [['Karaage', [0, 1]], ['Tempura soba', [0, 1, 3, 5]], ['Cream croquette', [0, 1, 2]], ['Potato salad', [1]], ['Tofu salad', []]];
    var NEWDRESS = 0;        /* the new dressing adds wheat (soy sauce) to the tofu salad */
    var CROSS = [0, 2];      /* karaage and croquette share the fryer with shrimp tempura */
    var DOTS = sum(D.map(function (d) { return d[1].length; }));
    if (COLS.length !== 8 || DOTS !== 10 || D[4][1].length !== 0) throw new Error('allergen-control: data');
    /* stage: 0 = names only, 1 = filled, 2 = + spec change, 3 = + cross-contact */
    var chart = function (lvl, hiCols) {
      var head = ['Dish'].concat(COLS.map(function (c, k) { return hiCols ? '<span class="tfoodbevera-must">' + c + '</span>' : c; }));
      var rows = D.map(function (d, r) {
        return [d[0]].concat(COLS.map(function (c, k) {
          if (lvl < 1) return '';
          var has = d[1].indexOf(k) >= 0 || (lvl >= 2 && r === 4 && k === NEWDRESS);
          if (has) return '<span class="tfoodbevera-has' + (lvl >= 2 && r === 4 ? ' tfoodbevera-new' : '') + '">●</span>';
          if (lvl >= 3 && k === 3 && CROSS.indexOf(r) >= 0) return '<span class="tfoodbevera-may">△</span>';
          return '';
        }));
      });
      return hd('Tsubame allergen chart · 8 required items') + K.table(head, rows, lvl === 2 ? 4 : -1);
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var ch = function (a, lvl, hi) { st.text(a, 'chart', chart(lvl, hi)); };
    S.push({
      level: 'adv', id: 'allergen-control', title: 'Allergen Control', pillar: 'Risk', file: 'allergen-control.md',
      tag: 'Cooking does not remove an allergen, so the only control is <b>knowing every ingredient</b>, every time a recipe changes.',
      code: nt.code,
      html:
        I('chart', 20, 46, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('s0', 20, 244, hd('Sesame dressing · spec v1') + li('soybean oil, vinegar, sesame, sugar'), { w: 300, cls: 'card gray tfoodbevera-card' }) +
        I('ar', 330, 266, '→', { w: 30, cls: 'tfoodbevera-op' }) +
        I('s1', 370, 244, hd('Spec v2 · new supplier') + li('adds <b>soy sauce</b> (contains wheat)'), { w: 300, cls: 'card red tfoodbevera-card' }) +
        I('fr', 20, 244, hd('Fryer 2 · shared with shrimp tempura') + li('Karaage, cream croquette: △ = may contain shrimp'), { w: 420, cls: 'card amber tfoodbevera-card' }) +
        I('sf', 460, 244, hd('Guest: “Is there wheat in this?”') + li('Staff show the chart, never guess'), { w: 320, cls: 'card green tfoodbevera-card' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>The allergen chart is only as good as the last spec change</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: 'For a guest with a food allergy, a trace of the wrong ingredient can cause a severe reaction. <b>Heat does not remove</b> an allergen.', run: function (a) {
          ch(a, 0, false);
          note(a, 'Food allergies are one of the most serious risks a restaurant manages: the harm is fast and can be life-threatening.');
          st.paint(a, 'chart note');
        }, wait: 3800 },
        { line: at('jp', 'list'), say: 'In Japan, <b>8 ingredients</b> must be labelled on packaged food: shrimp, crab, walnut, wheat, buckwheat, egg, milk and peanut.', run: function (a) {
          ch(a, 0, true);
          note(a, 'Walnut became a required item in 2023, so older lists show only 7.');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('rec'), say: 'A longer list, including soybean, sesame and salmon, is <b>recommended</b> rather than required.', run: function (a) {
          ch(a, 0, true);
          note(a, 'Many chains show the recommended items too, because guests with those allergies ask just as often.');
          st.paint(a, 'chart note');
        }, wait: 3800 },
        { line: at('rest'), say: 'The labelling rules cover <b>packaged food</b>. Food cooked and served in a restaurant has no legal label, yet guests still ask, so chains publish a chart.', run: function (a) {
          ch(a, 0, true);
          note(a, 'Takeout bento packed in advance can fall under packaged-food rules: check before launching one.');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('h2', 'mat'), say: 'The chart comes from <b>recipe × ingredient specs</b>: every sauce, batter and topping, as the supplier declares it.', run: function (a) {
          ch(a, 1, false);
          note(a, 'Karaage contains wheat and egg (marinade and batter). Tempura soba has four of the eight.');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('chg'), say: 'A new supplier changes the sesame dressing: it now contains <b>soy sauce</b>, which contains wheat. The tofu salad was “free of all 8” yesterday.', run: function (a) {
          ch(a, 1, false);
          note(a, 'Nobody in the kitchen sees this change: it is a line on a spec sheet.');
          st.paint(a, 'chart s0 ar s1 note');
          a.flash(st.id('s1'));
        }, wait: 4200 },
        { line: at('chg'), say: 'So the spec check is part of <b>buying</b>: no new product goes into the kitchen until the chart is updated.', run: function (a) {
          ch(a, 2, false);
          note(a, 'Supplier changes, product swaps when stock runs out, and new recipes are the three usual ways a chart goes wrong.');
          st.paint(a, 'chart s0 ar s1 note');
        }, wait: 4000 },
        { line: at('cross'), say: 'Karaage and croquette share <b>Fryer 2</b> with shrimp tempura. The oil can carry shrimp protein, so the chart warns: may contain.', run: function (a) {
          ch(a, 3, false);
          note(a, '<b>Cross-contact</b>: an allergen reaches food through shared oil, boards, tongs or hands.');
          st.paint(a, 'chart fr note');
        }, wait: 4200 },
        { line: at('staff'), say: 'When a guest asks, staff <b>never guess</b>: they show the chart and, if unsure, ask the kitchen lead.', run: function (a) {
          ch(a, 3, false);
          note(a, 'A guest’s allergy goes on the order (self-order screens can ask), and the kitchen confirms it.');
          st.paint(a, 'chart fr sf note');
        }, wait: 4000 },
        { line: at('take'), say: 'An allergen chart is a living document. It is only as good as the <b>last spec change</b> someone checked.', run: function (a) {
          ch(a, 3, false);
          note(a, 'Give the chart an owner, a version date, and a rule: no spec check, no new product.');
          st.paint(a, 'chart fr sf note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'allergen-control': {
        facts: [['特定原材料 (required items)', 'The 8 ingredients that must be labelled on packaged food in Japan: shrimp, crab, walnut, wheat, buckwheat, egg, milk, peanut.'],
          ['Recommended items', 'A longer list (for example soybean, sesame, salmon) that should be labelled where possible.'],
          ['Ingredient spec (規格書)', 'The supplier’s sheet listing a product’s ingredients and allergens.'],
          ['Cross-contact', 'An allergen reaching food through shared oil, tools, surfaces or hands.'],
          ['Allergen chart (アレルゲン表)', 'A table of dishes × allergens that staff and guests can read.']],
        pitfalls: ['Swapping in a “same” product from another supplier when stock runs out, without checking its spec.',
          'Saying “allergen-free” when the kitchen shares fryers and boards.',
          'A chart in a binder nobody updates, with no version date.'],
        uses: ['Building an allergen chart from a recipe database.', 'Adding allergy questions to self-order screens.',
          'Spec checks as a step in purchasing before any new product is used.'],
        interview: [{ q: 'A guest with a shrimp allergy orders karaage fried in the same oil as shrimp tempura. What do you tell them?',
          a: 'That the karaage may contain shrimp through the shared oil (cross-contact). Offer a dish that does not use the shared fryer, or one cooked separately if the kitchen can do it safely.' }]
      }
    });
  })();

  /* ======================= 3. AI demand forecasting ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a3-');
    var I = st.I;
    var nt = K.notes('demand-forecast-ai', [
      ['h1', '# AI demand forecasting: prep and staff for tomorrow'],
      ['base', 'Baseline: average of the last 4 same weekdays'],
      ['err', 'Error: MAPE = average of |actual − forecast| ÷ actual'],
      ['feat', 'The model adds weather, holidays, local events and bookings'],
      ['prep', 'Staff plan = forecast covers ÷ covers per staff hour'],
      ['loss', 'Better forecasts: less over-prep, fewer sold-out dishes'],
      ['', ''],
      ['h2', '# Keep people in the loop'],
      ['human', '- The manager can override, and the reason is logged'],
      ['drift', '- Watch the error weekly: a new menu or competitor = drift'],
      ['', ''],
      ['take', '→ A good forecast is one people trust and use']
    ]);
    var at = nt.at;
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var ACT = [180, 175, 190, 210, 320, 360, 250];
    var BASE = [190, 185, 185, 200, 280, 300, 260];
    var MODEL = [182, 178, 188, 206, 310, 345, 255];
    var mape = function (f) { return sum(ACT.map(function (y, k) { return Math.abs(y - f[k]) / y; })) / ACT.length; };
    var MB = mape(BASE), MM = mape(MODEL);
    var CPH = 15; /* covers per staff hour at the dinner peak */
    var SAT = 5, HB = BASE[SAT] / CPH, HM = MODEL[SAT] / CPH, HN = ACT[SAT] / CPH;
    var LOSS0 = 120000, LOSS1 = 78000;
    if (Math.round(MB * 1000) !== 74 || Math.round(MM * 1000) !== 22 || HB !== 20 || HM !== 23 || HN !== 24 || LOSS1 / LOSS0 !== 0.65) throw new Error('demand-forecast-ai: data');
    var X0 = 40, DX = 80, BW = 44, BASEY = 268, SC = 0.5;
    var h = function (v) { return Math.round(v * SC); };
    var html = range(7).map(function (k) {
      var x = X0 + k * DX;
      return I('b' + k, x, BASEY - h(ACT[k]), '', { w: BW, h: h(ACT[k]), cls: 'tfoodbevera-col gray' }) +
        I('v' + k, x - 10, BASEY - h(ACT[k]) - 20, String(ACT[k]), { w: BW + 20, cls: 'tfoodbevera-val' }) +
        I('x' + k, x - 10, BASEY + 6, DAYS[k], { w: BW + 20, cls: 'tfoodbevera-xl' }) +
        I('fb' + k, x - 6, BASEY - h(BASE[k]) - 2, '', { w: BW + 12, h: 4, cls: 'tfoodbevera-mk amber' }) +
        I('fm' + k, x + BW / 2 - 6, BASEY - h(MODEL[k]) - 6, '', { w: 12, h: 12, cls: 'tfoodbevera-pt blue' });
    }).join('');
    var keys = function (p) { return range(7).map(function (k) { return p + k; }).join(' '); };
    var BARS = keys('b') + ' ' + keys('v') + ' ' + keys('x') + ' ax';
    var FB = keys('fb') + ' lgb', FM = keys('fm') + ' lgm';
    var note = function (a, html2) { st.text(a, 'note', li(html2)); };
    var miss = function (a, on) { st.mark(a, keys('b'), on ? 'b4 b5' : '', 'tfoodbevera-miss'); };
    S.push({
      level: 'adv', id: 'demand-forecast-ai', title: 'AI Demand Forecasting', pillar: 'AI', file: 'demand-forecast-ai.md',
      tag: 'A forecast that knows about <b>weather, holidays and events</b> cuts both food loss and short-staffed nights.',
      code: nt.code,
      html:
        I('ax', X0 - 10, BASEY, '', { w: 7 * DX - 16, h: 2, cls: 'tfoodbevera-axis' }) + html +
        I('lgb', X0 - 10, 40, '<i class="tfoodbevera-key amber"></i> 4-week average', { w: 160, cls: 'tfoodbevera-cap' }) +
        I('lgm', X0 + 152, 40, '<i class="tfoodbevera-key blue"></i> AI model', { w: 110, cls: 'tfoodbevera-cap' }) +
        I('ft', X0 + 266, 36, '<span class="chip">weather</span> <span class="chip">holiday</span> <span class="chip">festival</span> <span class="chip">bookings</span>', { w: 300, cls: 'tfoodbevera-chips tfoodbevera-row' }) +
        I('m0', 600, 60, K.tile('Error · average', pct(MB, 1), 'MAPE'), { w: 182, cls: 'tfoodbevera-tile amber' }) +
        I('m1', 600, 136, K.tile('Error · AI model', pct(MM, 1), 'MAPE'), { w: 182, cls: 'tfoodbevera-tile blue' }) +
        I('sp', 600, 212, hd('Saturday staff hours') + li('Average: ' + HB + ' h') + li('Model: ' + HM + ' h') + li('Needed: <b>' + HN + ' h</b>'), { w: 182, cls: 'card purple tfoodbevera-card' }) +
        I('ls', 600, 212, K.tile('Food loss a month', '−' + pct(1 - LOSS1 / LOSS0), yen(LOSS0) + ' → ' + yen(LOSS1)), { w: 182, cls: 'tfoodbevera-tile green' }) +
        I('note', 20, 318, '', { w: 762, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>A good forecast is one people trust and use</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: 'Last week at a Tsubame store: dinner covers each day. Every afternoon the kitchen decided how much to prep, and the manager how many staff to call.', run: function (a) {
          miss(a, false);
          note(a, 'Prep too much and food is thrown away; too little and dishes sell out and staff are run off their feet.');
          st.paint(a, BARS + ' note');
        }, wait: 3800 },
        { line: at('base'), say: 'The old way: the <b>average of the last 4 same weekdays</b>. Simple, and close on quiet days.', run: function (a) {
          miss(a, false);
          note(a, 'An average looks back. It cannot know about tomorrow’s rain or a festival.');
          st.paint(a, BARS + ' ' + FB + ' note');
        }, wait: 3800 },
        { line: at('err'), say: 'But Friday and Saturday were far off: a <b>street festival</b> nearby. The average was ' + (ACT[5] - BASE[5]) + ' covers short on Saturday. Its error (MAPE) is ' + pct(MB, 1) + '.', run: function (a) {
          miss(a, true);
          note(a, '<b>MAPE</b>: for each day, |actual − forecast| ÷ actual, then the average. Here: one number for the whole week.');
          st.paint(a, BARS + ' ' + FB + ' m0 note');
        }, wait: 4200 },
        { line: at('feat'), say: 'A machine-learning model also uses <b>weather, holidays, local events and bookings</b>. It knew about the festival.', run: function (a) {
          miss(a, true);
          note(a, 'The model learns from two years of POS sales plus these outside signals, store by store.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 note');
        }, wait: 4000 },
        { line: at('err'), say: 'Its error is <b>' + pct(MM, 1) + '</b>, a big improvement over ' + pct(MB, 1) + '. Saturday was forecast at ' + MODEL[SAT] + ' against ' + ACT[SAT] + ' actual.', run: function (a) {
          miss(a, false);
          note(a, 'No forecast is perfect. The question is whether it is good enough to plan prep and shifts with.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 note');
        }, wait: 4000 },
        { line: at('prep'), say: 'Forecasts turn into <b>staff hours</b>: at ' + CPH + ' covers per staff hour, the average called for ' + HB + ' h on Saturday, the model ' + HM + ' h; the night needed ' + HN + ' h.', run: function (a) {
          miss(a, false);
          note(a, 'The same forecast × recipes gives the prep list: how many kg of chicken to marinate, how much rice to cook.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 sp note');
        }, wait: 4200 },
        { line: at('loss'), say: 'After three months of prepping to the model, <b>food loss</b> fell from ' + yen(LOSS0) + ' to ' + yen(LOSS1) + ' a month at this store, with fewer sold-out dishes.', run: function (a) {
          miss(a, false);
          note(a, 'Less food loss is good for cost and for the 食品ロス (food loss) goals many chains publish.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('h2', 'human'), say: 'The manager knows things the model does not: a school sports day, a road closure. They can <b>override</b>, and the reason is logged.', run: function (a) {
          miss(a, false);
          note(a, 'Logged overrides become new data: if “school event” keeps coming up, it becomes a feature.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('drift'), say: 'Models <b>drift</b>: a new menu, a new competitor next door, a price rise. Watch the error every week and retrain when it grows.', run: function (a) {
          miss(a, false);
          note(a, 'Set an alert, for example when a store’s weekly MAPE goes above 8%.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('take'), say: 'The best model is useless if the kitchen ignores it. A good forecast is one people <b>trust and use</b>.', run: function (a) {
          miss(a, false);
          note(a, 'Show the forecast where the work happens: on the prep list and the shift plan, not in a separate report.');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'demand-forecast-ai': {
        facts: [['Demand forecast (需要予測)', 'An estimate of covers or plates per day or hour, used for prep, ordering and shifts.'],
          ['MAPE', 'Mean absolute percentage error: the average of |actual − forecast| ÷ actual.'],
          ['Feature', 'An input the model learns from: weekday, weather, holidays, events, bookings.'],
          ['Override', 'A manager’s change to the forecast, with a logged reason.'],
          ['Drift', 'When the world changes and a model’s error slowly grows.']],
        pitfalls: ['Judging the model on the average week only, when the costly misses are the unusual days.',
          'Hiding the forecast in a report instead of putting it on the prep list and the shift plan.',
          'Never retraining after a menu change.'],
        uses: ['Daily prep lists and ingredient orders per store.', 'Shift planning in 15-minute steps.',
          'Food loss targets and reporting.'],
        interview: [{ q: 'Actual covers were 200 and 300 on two days; the forecasts were 180 and 330. What is the MAPE?',
          a: 'Day 1: 20 ÷ 200 = 10%. Day 2: 30 ÷ 300 = 10%. MAPE = 10%.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
