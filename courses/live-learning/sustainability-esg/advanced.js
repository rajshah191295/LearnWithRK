/* Environment & ESG Reporting track: Advanced (level 'adv'). Climate risk and scenario analysis,
 * greenwashing and assurance, and digital and AI use cases in ESG reporting.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then each()/run() set every changing value). Every number on stage comes from the fixed data at
 * the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css for shared classes, advanced.css for this level).
 * Rules described at the level of structure as of 2026; general education, not legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {}, E = o.each;
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var hl = function (a, id, on, cls) { a.rm(id, 'sesg-hl sesg-ok sesg-bad'); if (on) a.add(id, cls || 'sesg-hl'); };
  var tco2 = function (n) { return fmt(n) + ' t'; };
  var S = [];
  var JA = !!(window.RK && RK.lang === 'ja');
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var perT = function (p) { return JA ? fmt(p) + '円/t' : '¥' + fmt(p) + '/t'; };
  var tr = function (id, label, v1, v2, cls) { return '<div class="sesg-tr ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b>' + v1 + '</b><b>' + v2 + '</b></div>'; };
  var mini = function (id, label, val) { return '<div class="sesg-mini" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };

  /* ======================= 1. Climate risk and scenario analysis ======================= */
  var N1 = notes('esg-climate-risk', [
    ['h', '# Climate Risk and Scenario Analysis'],
    ['ex', 'Example: Hoshizora Foods, 6 plants, FY2030 view'],
    ['', ''],
    ['hr', '# Two kinds of risk'],
    ['ac', '- Physical, acute: typhoons, floods'],
    ['ch', '- Physical, chronic: heat, water, crop yields'],
    ['tr', '- Transition: carbon prices, rules, demand'],
    ['', ''],
    ['hs', '# Scenarios, not forecasts'],
    ['sc', '- Orderly transition vs high warming'],
    ['cc', '- Carbon cost = tonnes × carbon price'],
    ['fl', '- Flood: expected loss = damage × yearly chance'],
    ['tot', '- Compare totals with operating profit'],
    ['', ''],
    ['hi', '# Use it in decisions'],
    ['icp', '- Internal carbon price in investment cases'],
    ['go', '- Here it turns a no into a yes'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Test the strategy against several futures']
  ]);
  var E12 = 24000, PROFIT = 1200, FLOOD = 3000; /* t CO2e Scope 1+2, operating profit ¥M, flood damage ¥M at Plant 2 */
  var SC = [{ price: 20000, chance: 1.2 }, { price: 3000, chance: 2 }]; /* orderly, high warming: ¥/t, % a year */
  var cost = SC.map(function (s) { return E12 * s.price / 1e6; });
  var loss = SC.map(function (s) { return Math.round(FLOOD * s.chance) / 100; });
  var tot = [cost[0] + loss[0], cost[1] + loss[1]];
  var pct = tot.map(function (t) { return Math.round(t / PROFIT * 100); });
  var HP = { capex: 400, save: 50, tonnes: 3000, icp: 10000, hurdle: 6 };
  var PB0 = HP.capex / HP.save, ICPV = HP.tonnes * HP.icp / 1e6, PB1 = HP.capex / (HP.save + ICPV);
  if (cost.join() !== '480,72' || loss.join() !== '36,60' || tot.join() !== '516,132' || pct.join() !== '43,11' || PB0 !== 8 || ICPV !== 30 || PB1 !== 5)
    throw new Error('esg-climate-risk: data drifted');
  var yrs = function (n) { return JA ? n + '年' : n + ' years'; };
  S.push(lesson({
    level: 'adv', id: 'esg-climate-risk', title: 'Climate Risk and Scenario Analysis', pillar: 'Risk', file: 'climate-risk.md',
    tag: 'Physical and transition risks, <b>priced under two scenarios</b>, and an internal carbon price that changes a real decision.',
    code: N1.code,
    html:
      card('sesg-a1-ph', 10, 10, 370, 'red', '<div class="hd">Physical risk</div>' +
        row('sesg-a1-p0', 'Acute: flood at riverside Plant 2', yen(FLOOD)) + row('sesg-a1-p1', 'Chronic: heat, water, crop yields', 'slow')) +
      card('sesg-a1-tr', 10, 130, 370, 'blue', '<div class="hd">Transition risk</div>' +
        row('sesg-a1-t0', 'Carbon price on Scope 1 + 2', fmt(E12) + ' t') + row('sesg-a1-t1', 'Packaging rules', 'levy') +
        row('sesg-a1-t2', 'Buyers want low-carbon goods', 'demand')) +
      card('sesg-a1-sc', 400, 10, 390, 'purple', '<div class="hd">FY2030 scenarios</div>' +
        tr('sesg-a1-s0', '', 'Orderly transition', 'High warming', 'sesg-th') +
        tr('sesg-a1-s1', 'Carbon price', perT(SC[0].price), perT(SC[1].price)) +
        tr('sesg-a1-s2', 'Carbon cost a year', yen(cost[0]), yen(cost[1])) +
        tr('sesg-a1-s3', 'Flood chance a year', SC[0].chance + '%', SC[1].chance + '%') +
        tr('sesg-a1-s4', 'Expected flood loss', yen(loss[0]), yen(loss[1])) +
        tr('sesg-a1-s5', 'Total a year', yen(tot[0]), yen(tot[1])) +
        tr('sesg-a1-s6', 'Share of operating profit', pct[0] + '%', pct[1] + '%')) +
      card('sesg-a1-icp', 10, 282, 780, 'green', '<div class="hd">Heat-pump project at Plant 3 · hurdle: payback ≤ ' + yrs(HP.hurdle) + '</div><div class="sesg-flex">' +
        mini('sesg-a1-i0', 'Investment', yen(HP.capex)) + mini('sesg-a1-i1', 'Energy saved a year', yen(HP.save)) +
        mini('sesg-a1-i2', 'Carbon value a year', '—') + mini('sesg-a1-i3', 'Payback', yrs(PB0)) + '</div>') +
      moral('sesg-a1-moral', 'Test the strategy against several futures'),
    vis: { 'sesg-a1-ph': 0, 'sesg-a1-p1': 1, 'sesg-a1-tr': 2, 'sesg-a1-sc': 3, 'sesg-a1-s0': 3, 'sesg-a1-s1': 3, 'sesg-a1-s2': 4,
      'sesg-a1-s3': 5, 'sesg-a1-s4': 5, 'sesg-a1-s5': 6, 'sesg-a1-s6': 6, 'sesg-a1-icp': 7, 'sesg-a1-moral': 9 },
    each: function (a, k) {
      hl(a, 'sesg-a1-p0', k === 0 || k === 5); hl(a, 'sesg-a1-t0', k === 4);
      hl(a, 'sesg-a1-s2', k === 4); hl(a, 'sesg-a1-s4', k === 5); hl(a, 'sesg-a1-s5', k === 6);
      a.text('sesg-a1-i2v', k >= 8 ? yen(ICPV) : '—');
      a.text('sesg-a1-i3v', yrs(k >= 8 ? PB1 : PB0));
      a.rm('sesg-a1-icp', TONES); a.add('sesg-a1-icp', k >= 8 ? 'green' : 'amber');
    },
    steps: [
      { line: N1.at('h', 'ex', 'hr', 'ac'), say: fill('<b>Physical risk, acute</b>: Plant 2 sits by a river. A big flood would cost about <b>{d}</b> in damage and lost sales.', { d: yen(FLOOD) }) },
      { line: N1.at('ch'), say: '<b>Chronic</b> physical risk is slow: hotter summers raise cooling costs, water gets scarce, and potato and wheat yields swing.' },
      { line: N1.at('tr'), say: '<b>Transition risk</b> comes from the move to a low-carbon economy: carbon prices, packaging rules, and buyers who want low-carbon goods.' },
      { line: N1.at('hs', 'sc'), say: '<b>Scenarios are not forecasts.</b> They are “what if” worlds. Hoshizora tests two: an <b>orderly transition</b> and <b>high warming</b>.', wait: 4000 },
      { line: N1.at('cc'), say: fill('Carbon cost = tonnes × price. {t} t at {p} is <b>{c}</b> a year in the orderly world, only {c2} under high warming.', { t: fmt(E12), p: perT(SC[0].price), c: yen(cost[0]), c2: yen(cost[1]) }), wait: 4400 },
      { line: N1.at('fl'), say: fill('Physical risk works the other way: the yearly flood chance rises to {h}% under high warming. Expected loss = damage × chance: <b>{l}</b> a year.', { h: SC[1].chance, l: yen(loss[1]) }), wait: 4400 },
      { line: N1.at('tot'), say: fill('Orderly: <b>{a}</b>, {pa}% of operating profit. High warming: {b} now, but physical losses keep growing towards 2050. Neither world is free.', { a: yen(tot[0]), pa: pct[0], b: yen(tot[1]) }), wait: 4600 },
      { line: N1.at('hi', 'icp'), say: fill('Now a decision: a heat pump at Plant 3 costs {c} and saves {s} of gas a year. Payback is {p}, over the {h} hurdle: rejected.', { c: yen(HP.capex), s: yen(HP.save), p: yrs(PB0), h: yrs(HP.hurdle) }), wait: 4400 },
      { line: N1.at('go'), say: fill('With an <b>internal carbon price</b> of {i}, the {t} t saved are worth {v} a year. Payback drops to <b>{p}</b>: approved.', { i: perT(HP.icp), t: fmt(HP.tonnes), v: yen(ICPV), p: yrs(PB1) }), wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'Name the risks, <b>price them under several scenarios</b>, and let the result change real decisions. That is what IFRS S2 asks companies to disclose.' }
    ]
  }));

  /* ======================= 2. Greenwashing, claims and assurance ======================= */
  var N2 = notes('esg-greenwashing', [
    ['h', '# Greenwashing, Claims and Assurance'],
    ['ex', 'Example: the bag of Hoshizora’s new snack'],
    ['', ''],
    ['hc', '# Claims that cause trouble'],
    ['vag', '- Vague: “eco-friendly”, “green”'],
    ['hid', '- Hidden trade-off: true, but misleading'],
    ['off', '- “Carbon neutral” that rests on bought credits'],
    ['law', '- Consumer and securities laws apply'],
    ['', ''],
    ['hg', '# A claim you can prove'],
    ['good', '- Specific, measured, current, evidenced'],
    ['', ''],
    ['ha', '# Assurance'],
    ['lim', '- Limited: “nothing has come to our attention”'],
    ['rea', '- Reasonable: a positive opinion, more testing'],
    ['smp', '- Sampling: pick records, trace to evidence'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Claim only what your evidence can carry']
  ]);
  var BAG = { g: 20, rec: 6 }, REC = BAG.rec / BAG.g * 100;
  var SMP = { n: 25, err: 2 }, ERR = SMP.err / SMP.n * 100;
  if (REC !== 30 || ERR !== 8) throw new Error('esg-greenwashing: data drifted');
  var CHECK = ['Specific', 'Measured', 'Current', 'Evidenced'];
  S.push(lesson({
    level: 'adv', id: 'esg-greenwashing', title: 'Greenwashing, Claims and Assurance', pillar: 'Regulation', file: 'greenwashing.md',
    tag: 'Why vague green claims get companies in trouble, how to <b>write one you can prove</b>, and what assurance really checks.',
    code: N2.code,
    html:
      card('sesg-a2-bag', 10, 10, 440, 'red', '<div class="hd">Draft claim from marketing</div><div class="sesg-claim" id="sesg-a2-cl">“Eco-friendly bag!”</div>' +
        '<div class="sesg-chips" id="sesg-a2-tags"></div>') +
      card('sesg-a2-law', 470, 10, 320, 'gray', '<div class="hd">Who can act</div>' +
        '<div class="sesg-xs">Japan: the Consumer Affairs Agency, under the law against misleading representations</div>' +
        '<div class="sesg-xs">EU: 2024 rules ban generic claims without proof</div><div class="sesg-xs">Reports: securities law, investors</div>') +
      card('sesg-a2-chk', 470, 10, 320, 'green', '<div class="hd">Claim checklist</div><div class="sesg-ticks">' +
        CHECK.map(function (c, j) { return row('sesg-a2-c' + j, c, ''); }).join('') + '</div>') +
      card('sesg-a2-lim', 10, 214, 250, 'blue', '<div class="hd">Limited assurance</div><div class="sesg-q">“Nothing has come to our attention that …”</div>' +
        '<div class="sesg-xs">fewer tests · common first step</div>') +
      card('sesg-a2-rea', 275, 214, 250, 'purple', '<div class="hd">Reasonable assurance</div><div class="sesg-q">“In our opinion, the data is fairly stated.”</div>' +
        '<div class="sesg-xs">more tests · like a financial audit</div>') +
      card('sesg-a2-smp', 540, 214, 250, 'amber', '<div class="hd">Sample test</div>' +
        row('sesg-a2-m0', 'Records traced', SMP.n) + row('sesg-a2-m1', 'Errors found', SMP.err + ' (' + ERR + '%)', 'sesg-bad')) +
      moral('sesg-a2-moral', 'Claim only what your evidence can carry'),
    vis: { 'sesg-a2-bag': 0, 'sesg-a2-law': [4, 4], 'sesg-a2-chk': 5, 'sesg-a2-lim': 6, 'sesg-a2-rea': 7, 'sesg-a2-smp': 8, 'sesg-a2-moral': 9 },
    each: function (a, k) {
      var CL = ['“Eco-friendly bag!”', '“Eco-friendly bag!”', '“100% recyclable bag!”', '“Carbon neutral snack!”', '“Carbon neutral snack!”'];
      var fixed = fill('Bag made with {r}% recycled plastic by weight ({a} g of {b} g), FY2025 data, checked by an assurance firm.', { r: REC, a: BAG.rec, b: BAG.g });
      a.text('sesg-a2-cl', k >= 5 ? fixed : CL[Math.min(k, 4)]);
      a.rm('sesg-a2-cl', 'sesg-fix'); if (k >= 5) a.add('sesg-a2-cl', 'sesg-fix');
      var tags = [];
      if (k >= 1 && k < 5) tags.push(chip('red', 'Vague'));
      if (k >= 2 && k < 5) tags.push(chip('red', 'Hidden trade-off'));
      if (k >= 3 && k < 5) tags.push(chip('red', 'Offsets not said'));
      if (k >= 5) tags.push(chip('green', 'Provable'));
      a.text('sesg-a2-tags', tags.join(''));
      a.rm('sesg-a2-bag', TONES); a.add('sesg-a2-bag', k >= 5 ? 'green' : 'red');
      CHECK.forEach(function (c, j) { hl(a, 'sesg-a2-c' + j, k >= 5, 'sesg-ok'); });
      hl(a, 'sesg-a2-m1', k >= 8, 'sesg-bad');
    },
    steps: [
      { line: N2.at('h', 'ex'), say: 'Marketing drafts a claim for Hoshizora’s new snack bag. It sounds harmless. <b>Greenwashing</b> means claims that make something look greener than it is.' },
      { line: N2.at('hc', 'vag'), say: '“Eco-friendly” is <b>vague</b>: friendly in what way, compared with what? Nobody can check it, so regulators treat it as a warning sign.' },
      { line: N2.at('hid'), say: '“100% recyclable” is a <b>hidden trade-off</b>: the film is technically recyclable, but most towns do not collect it. True, and still misleading.' },
      { line: N2.at('off'), say: '“Carbon neutral” that rests on <b>bought carbon credits</b>, without saying so, is under growing attack from regulators and courts.' },
      { line: N2.at('law'), say: 'Who can act? In Japan, the <b>Consumer Affairs Agency</b> polices misleading claims. EU rules adopted in 2024 ban generic claims without proof. Reports fall under securities law.', wait: 4600 },
      { line: N2.at('hg', 'good'), say: fill('Rewrite it: <b>specific, measured, current, evidenced</b>. {r}% recycled plastic by weight, {a} g of {b} g, with the year and a check.', { r: REC, a: BAG.rec, b: BAG.g }), wait: 4400 },
      { line: N2.at('ha', 'lim'), say: '<b>Limited assurance</b> is a negative statement: the firm found nothing wrong after fewer tests. Most sustainability assurance starts here.' },
      { line: N2.at('rea'), say: '<b>Reasonable assurance</b> is a positive opinion after more testing, close to a financial audit. It costs more and needs stronger controls.' },
      { line: N2.at('smp'), say: fill('Either way, the assurer <b>samples</b>: {n} records traced back to invoices and meters, {e} errors ({p}%). Errors mean fixes, then a bigger sample.', { n: SMP.n, e: SMP.err, p: ERR }), wait: 4400 },
      { line: N2.at('hk', 'k'), say: 'Claim only what your <b>evidence can carry</b>. If you cannot show the number, do not print the word.' }
    ]
  }));

  /* ======================= 3. Digital and AI in ESG reporting ======================= */
  var N3 = notes('esg-ai-use-cases', [
    ['h', '# Digital and AI in ESG Reporting'],
    ['ex', 'Example: Hoshizora’s reporting team of 4'],
    ['', ''],
    ['hu', '# Where AI helps'],
    ['an', '- Anomaly detection on meter data'],
    ['doc', '- Reading supplier documents into fields'],
    ['conf', '- Confidence decides: accept or review'],
    ['spd', '- Classifying spend lines for Scope 3'],
    ['drf', '- Drafting text from approved data only'],
    ['', ''],
    ['hc', '# Keep control'],
    ['ctl', '- Review threshold, source link per value'],
    ['tst', '- Test accuracy on a sample every cycle'],
    ['', ''],
    ['hr', '# Risks'],
    ['risk', '- Invented numbers, leaked data, energy use'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- AI speeds the work; people stay accountable']
  ]);
  var MWH = [310, 300, 295, 305, 320, 350, 360, 355, 330, 312, 930, 300]; /* Plant 5, April to March */
  var MON = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  var outIdx = MWH.map(function (v, i) {
    var o = MWH.filter(function (x, j) { return j !== i; });
    return v > 2 * o.reduce(function (t, x) { return t + x; }, 0) / o.length ? i : -1;
  }).filter(function (i) { return i >= 0; });
  var DOC = { all: 4000, high: 3400, spot: 200, err: 4 }, DOC_LOW = DOC.all - DOC.high, DOC_HP = DOC.high / DOC.all * 100, SPOT_P = DOC.err / DOC.spot * 100;
  var SPEND = { lines: 12000, auto: 11040 }, SPEND_P = SPEND.auto / SPEND.lines * 100;
  if (outIdx.join() !== '10' || DOC_LOW !== 600 || DOC_HP !== 85 || SPOT_P !== 2 || SPEND_P !== 92) throw new Error('esg-ai-use-cases: data drifted');
  var MAXB = 930;
  S.push(lesson({
    level: 'adv', id: 'esg-ai-use-cases', title: 'Digital and AI in ESG Reporting', pillar: 'AI', file: 'ai-use-cases.md',
    tag: 'Four places where AI saves the reporting team real time, and the <b>controls that keep the numbers trustworthy</b>.',
    code: N3.code,
    html:
      card('sesg-a3-mt', 10, 10, 380, 'blue', '<div class="hd">Plant 5 electricity, MWh a month</div><div class="sesg-bars">' +
        MWH.map(function (v, j) { return '<i id="sesg-a3-b' + j + '" style="height:' + Math.round(v / MAXB * 100) + '%"></i>'; }).join('') + '</div>' +
        '<div class="sesg-months">' + MON.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' +
        '<div class="sesg-xs" id="sesg-a3-flag">12 months, April to March</div>') +
      card('sesg-a3-dc', 410, 10, 380, 'purple', '<div class="hd">Supplier documents read by AI</div>' +
        row('sesg-a3-d0', 'PDFs and questionnaires', fmt(DOC.all)) + row('sesg-a3-d1', 'High confidence (≥ 0.9)', fmt(DOC.high) + ' (' + DOC_HP + '%)') +
        row('sesg-a3-d2', 'Sent to a person', fmt(DOC_LOW)) + row('sesg-a3-d3', 'Spot check: errors', fill('{e} of {s} ({p}%)', { e: DOC.err, s: DOC.spot, p: SPOT_P }))) +
      card('sesg-a3-sp', 10, 196, 380, 'amber', '<div class="hd">Spend lines for Scope 3</div>' +
        row('sesg-a3-s0', 'Purchase lines', fmt(SPEND.lines)) + row('sesg-a3-s1', 'Classified by the model', fmt(SPEND.auto) + ' (' + SPEND_P + '%)') +
        row('sesg-a3-s2', 'Checked by buyers', fmt(SPEND.lines - SPEND.auto))) +
      card('sesg-a3-ct', 410, 196, 380, 'green', '<div class="hd">Controls</div>' +
        row('sesg-a3-c0', 'Below 0.9 confidence', 'a person decides') + row('sesg-a3-c1', 'Every extracted value', 'links to its page') +
        row('sesg-a3-c2', 'Each cycle', 'sample test')) +
      box('sesg-a3-drf', 10, 330, 780, chip('blue', 'Draft text') + '<span class="sesg-xs">from approved, locked data only; a person edits and signs off</span>', 'sesg-chips') +
      box('sesg-a3-rk', 10, 330, 780, chip('red', 'Invented numbers') + chip('red', 'Confidential data in prompts') + chip('red', 'Energy use of AI'), 'sesg-chips') +
      moral('sesg-a3-moral', 'AI speeds the work; people stay accountable'),
    vis: { 'sesg-a3-mt': 0, 'sesg-a3-dc': 2, 'sesg-a3-d0': 2, 'sesg-a3-d1': 3, 'sesg-a3-d2': 3, 'sesg-a3-d3': 7, 'sesg-a3-sp': 4,
      'sesg-a3-drf': [5, 7], 'sesg-a3-ct': 6, 'sesg-a3-rk': 8, 'sesg-a3-moral': 9 },
    each: function (a, k) {
      a.rm('sesg-a3-b' + outIdx[0], 'sesg-out'); if (k >= 1) a.add('sesg-a3-b' + outIdx[0], 'sesg-out');
      a.text('sesg-a3-flag', k >= 1 ? fill('Month {m}: {v} MWh, about 3× normal. Sent back to the data owner.', { m: MON[outIdx[0]], v: MWH[outIdx[0]] }) : '12 months, April to March');
      hl(a, 'sesg-a3-d1', k === 3, 'sesg-ok'); hl(a, 'sesg-a3-d2', k === 3); hl(a, 'sesg-a3-d3', k === 7);
      hl(a, 'sesg-a3-s1', k === 4, 'sesg-ok'); hl(a, 'sesg-a3-c0', k === 6); hl(a, 'sesg-a3-c1', k === 6);
    },
    steps: [
      { line: N3.at('h', 'ex'), say: 'Hoshizora’s reporting team is <b>four people</b>. Data piles up every month. Here are four places where AI saves them real time.' },
      { line: N3.at('hu', 'an'), say: fill('<b>Anomaly detection</b>: a model flags month {m} at Plant 5, {v} MWh, about three times normal. Probably a unit or meter error, so it goes back to the owner.', { m: MON[outIdx[0]], v: MWH[outIdx[0]] }), wait: 4400 },
      { line: N3.at('doc'), say: fill('<b>Document reading</b>: suppliers send {n} PDFs and questionnaires. A language model pulls out the fields: energy, emissions, certificates.', { n: fmt(DOC.all) }) },
      { line: N3.at('conf'), say: fill('Each value gets a <b>confidence score</b>. {h} are high and go straight to the store; {l} go to a person.', { h: fmt(DOC.high), l: fmt(DOC_LOW) }) },
      { line: N3.at('spd'), say: fill('<b>Spend classification</b>: a model sorts {n} purchase lines into categories for spend-based Scope 3. {p}% are classified; buyers check the rest.', { n: fmt(SPEND.lines), p: SPEND_P }), wait: 4200 },
      { line: N3.at('drf'), say: '<b>Drafting</b>: AI writes a first draft of report text, but only from approved, locked numbers. A person edits and signs it off.' },
      { line: N3.at('hc', 'ctl'), say: '<b>Controls</b>: below the threshold a person decides, and every extracted value links to the page it came from, so an assurer can trace it.' },
      { line: N3.at('tst'), say: fill('<b>Test every cycle</b>: {s} high-confidence values checked by hand, {e} wrong ({p}%). If the rate rises, raise the threshold.', { s: DOC.spot, e: DOC.err, p: SPOT_P }) },
      { line: N3.at('hr', 'risk'), say: 'Know the <b>risks</b>: models can invent numbers, confidential data can leak into prompts, and AI itself uses energy.' },
      { line: N3.at('hk', 'k'), say: 'AI speeds up collection and checking. <b>People stay accountable</b> for every number that is published.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-climate-risk': {
      facts: [
        ['Physical risk', 'Damage and disruption from climate itself: acute events (floods, storms) and chronic shifts (heat, water, sea level)'],
        ['Transition risk', 'Costs and changes from the move to a low-carbon economy: policy, carbon prices, technology, markets, reputation'],
        ['Scenario analysis', 'Testing strategy against several plausible futures; IFRS S2 asks for climate resilience assessed this way'],
        ['Expected loss', 'Damage × yearly probability; a simple way to compare physical risks'],
        ['Internal carbon price', 'A price per tonne a company uses in its own decisions, e.g. investment cases']
      ],
      pitfalls: [
        'Treating one scenario as a forecast and planning only for it.',
        'Listing risks with no numbers, so management cannot compare them with other risks.',
        'Looking only at own sites and ignoring suppliers’ physical risk, e.g. crop regions.'
      ],
      uses: [
        'Writing the strategy and resilience parts of an IFRS S2 or SSBJ disclosure.',
        'Adding a carbon price to capital expenditure decisions.',
        'Choosing plant locations, insurance and supplier diversification.'
      ],
      interview: [
        { q: 'Physical vs transition risk: give an example of each for a food company.', a: 'Physical: a flood stops a riverside plant, or drought cuts crop yields and raises prices. Transition: a carbon price raises energy costs, or packaging rules add a levy.' },
        { q: 'Why use an internal carbon price if there is no carbon tax yet?', a: 'It prepares decisions for likely future costs, so long-lived assets bought today do not become expensive later. It also makes low-carbon projects comparable on a financial basis.' }
      ]
    },
    'esg-greenwashing': {
      facts: [
        ['Greenwashing', 'Claims that make a product, company or fund look more sustainable than the evidence supports'],
        ['Generic claim', 'A broad word like “eco-friendly” or “green” with no specific, provable meaning'],
        ['Carbon credit / offset', 'A certificate for emissions reduced or removed elsewhere; claims based on them must say so'],
        ['Limited assurance', 'A negative-form conclusion after limited procedures: nothing came to the assurer’s attention'],
        ['Reasonable assurance', 'A positive opinion after extensive procedures, similar to a financial audit']
      ],
      pitfalls: [
        'Letting marketing publish claims the sustainability team has not checked.',
        'Saying “carbon neutral” when most of the effect comes from credits, without explaining it.',
        'Expecting limited assurance to prove the numbers are right; it is a lighter check.'
      ],
      uses: [
        'Setting up a claim review step between marketing, legal and sustainability.',
        'Preparing for an assurance engagement with evidence packs and controls.',
        'Training product teams on what wording is allowed.'
      ],
      interview: [
        { q: 'How would you make “eco-friendly packaging” acceptable?', a: 'Replace it with a specific, measured claim: what changed, by how much, compared with what, for which period, and keep the evidence. For example, recycled content by weight with the year.' },
        { q: 'Limited vs reasonable assurance in one sentence each?', a: 'Limited: fewer procedures and a negative conclusion that nothing suggests the data is wrong. Reasonable: more procedures and a positive opinion that the data is fairly stated.' }
      ]
    },
    'esg-ai-use-cases': {
      facts: [
        ['Anomaly detection', 'Flagging values that differ sharply from the usual pattern, e.g. a month at three times normal'],
        ['Document extraction', 'Using a model to turn PDFs and questionnaires into structured fields'],
        ['Confidence threshold', 'A cut-off below which a person must review the model’s output'],
        ['Spend-based estimate', 'Purchase amounts × emission factors per currency unit, sorted by category'],
        ['Human in the loop', 'A person reviews and approves before AI output is used or published']
      ],
      pitfalls: [
        'Letting a model write report numbers that are not in the locked data set.',
        'Never measuring the model’s error rate after go-live.',
        'Putting confidential supplier or staff data into tools that are not approved.'
      ],
      uses: [
        'Cutting the time spent collecting supplier data each year.',
        'Catching unit and meter errors before assurance does.',
        'Drafting questionnaire answers from approved numbers.'
      ],
      interview: [
        { q: 'How do you make AI-extracted ESG data auditable?', a: 'Store the source document and page for every value, keep the model and prompt version, route low-confidence values to people, and test a sample of accepted values every cycle.' },
        { q: 'Where would you not use generative AI in ESG reporting?', a: 'To produce the reported numbers themselves or to make claims. It can draft and extract, but the numbers must come from controlled data and a person must sign off.' }
      ]
    }
  });
})();
