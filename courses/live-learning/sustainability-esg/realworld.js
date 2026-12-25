/* Environment & ESG Reporting track: Real world (level 'pro'). A client readiness project for Japan's
 * SSBJ standards, a customer's request for Scope 3 supplier data, and an incident where the assurer finds
 * a gap in last year's numbers.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then each()/run() set every changing value). Every number on stage comes from the fixed data at
 * the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css, intermediate.css for the legend, realworld.css for this level).
 * Japan rules described at the level of structure as of 2026; check the FSA's current rules before relying
 * on dates. General education, not legal advice. People, companies and figures are fictional examples. */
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
  var pctOf = function (a, b) { return Math.round(a / b * 1000) / 10; };

  /* ======================= 1. Client project: SSBJ readiness ======================= */
  var N1 = notes('esg-ssbj-readiness', [
    ['h', '# Client Project: SSBJ Readiness'],
    ['ex', 'Client: Kumoi Seiki, precision parts, Prime Market'],
    ['', ''],
    ['hc', '# Where they start'],
    ['now', '- GRI report + a climate section in the yūhō'],
    ['rule', '- SSBJ standards (March 2025), phased in by size'],
    ['', ''],
    ['hg', '# Gap assessment'],
    ['gap', '- 40 requirements scored: met, partly, missing'],
    ['top', '- Biggest gaps: Scope 3, scenarios, money effects'],
    ['time', '- Timing: the yūhō is due 3 months after year end'],
    ['', ''],
    ['hp', '# Plan'],
    ['ph', '- Design, dry run, first filing, then assurance'],
    ['own', '- Owned by the CFO; run like the financial close'],
    ['', ''],
    ['hl', '# Lessons'],
    ['les', '- Start early; the data close is the hard part'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Treat sustainability disclosure as part of the close']
  ]);
  var GAP = { all: 40, met: 18, part: 14, miss: 8 };
  if (GAP.met + GAP.part + GAP.miss !== GAP.all || pctOf(GAP.met, GAP.all) !== 45) throw new Error('esg-ssbj-readiness: data drifted');
  var gw = function (n) { return Math.round(n / GAP.all * 756) + 'px'; };
  var PH = [['Year −2', 'Gap assessment, data and controls design'], ['Year −1', 'Dry run on last year’s data'], ['Year 0', 'First filing in the yūhō'], ['Year +1', 'Assurance begins']];
  S.push(lesson({
    level: 'pro', id: 'esg-ssbj-readiness', title: 'Client Project: SSBJ Readiness in Japan', pillar: 'Japan', file: 'ssbj-readiness.md',
    tag: 'A consulting case: a Prime Market maker gets ready to report under <b>Japan’s SSBJ standards</b> in its annual securities report.',
    code: N1.code,
    html:
      card('sesg-r1-cl', 10, 10, 380, 'amber', '<div class="hd">Client: Kumoi Seiki</div>' +
        row('sesg-r1-c0', 'Listing', 'Prime Market') + row('sesg-r1-c1', 'Year end', '31 March') + row('sesg-r1-c2', 'Today', 'GRI + TCFD-style')) +
      card('sesg-r1-ru', 410, 10, 380, 'blue', '<div class="hd">The rules</div>' +
        '<div class="sesg-xs">Since years ending March 2023: a sustainability section in the annual securities report (yūhō)</div>' +
        '<div class="sesg-xs">March 2025: SSBJ issues its standards, based on IFRS S1 and S2</div>' +
        '<div class="sesg-xs">FSA plan: required for Prime companies in phases, largest first; assurance follows</div>') +
      card('sesg-r1-gp', 10, 150, 780, 'gray', '<div class="hd">' + fill('Gap assessment: {n} disclosure requirements', { n: GAP.all }) + '</div>' +
        '<div class="sesg-stk2"><i id="sesg-r1-g0" class="green"></i><i id="sesg-r1-g1" class="amber"></i><i id="sesg-r1-g2" class="red"></i></div>' +
        '<div class="sesg-legend"><span class="green"><i></i>Met <b>' + GAP.met + '</b></span><span class="amber" id="sesg-r1-l1"><i></i>Partly <b>' + GAP.part + '</b></span>' +
        '<span class="red" id="sesg-r1-l2"><i></i>Missing <b>' + GAP.miss + '</b></span></div>') +
      card('sesg-r1-tp', 10, 256, 380, 'red', '<div class="hd">Biggest gaps</div>' +
        row('sesg-r1-t0', 'Scope 3: all 15 categories', 'missing') + row('sesg-r1-t1', 'Scenario analysis with numbers', 'missing') +
        row('sesg-r1-t2', 'Financial effects of climate risk', 'partly')) +
      card('sesg-r1-tm', 410, 256, 380, 'purple', '<div class="hd">The timing problem</div>' +
        row('sesg-r1-m0', 'Yūhō due', 'end of June') + row('sesg-r1-m1', 'ESG data ready today', 'September', 'sesg-bad') +
        row('sesg-r1-m2', 'ESG data needed by', 'mid-May', 'sesg-ok')) +
      card('sesg-r1-ph', 10, 256, 780, 'green', '<div class="hd">Plan</div><div class="sesg-phase">' +
        PH.map(function (p, j) { return '<div id="sesg-r1-p' + j + '"><b>' + p[0] + '</b>' + p[1] + '</div>'; }).join('') + '</div>') +
      box('sesg-r1-own', 10, 366, 780, chip('amber', 'Owner: CFO') + chip('blue', 'Sustainability team') + chip('gray', 'IT') + chip('purple', 'Internal audit') +
        '<span class="sesg-xs">monthly steering</span>', 'sesg-chips') +
      moral('sesg-r1-moral', 'Treat sustainability disclosure as part of the close'),
    vis: { 'sesg-r1-cl': 0, 'sesg-r1-ru': 1, 'sesg-r1-gp': 2, 'sesg-r1-l1': 3, 'sesg-r1-l2': 3, 'sesg-r1-tp': [4, 5], 'sesg-r1-tm': [5, 5],
      'sesg-r1-ph': 6, 'sesg-r1-own': [7, 8], 'sesg-r1-moral': 9 },
    each: function (a, k) {
      a.css('sesg-r1-g0', 'width', k >= 2 ? gw(GAP.met) : '0px');
      a.css('sesg-r1-g1', 'width', k >= 3 ? gw(GAP.part) : '0px');
      a.css('sesg-r1-g2', 'width', k >= 3 ? gw(GAP.miss) : '0px');
      PH.forEach(function (p, j) { a.rm('sesg-r1-p' + j, 'sesg-dimrow'); if (k === 6 && j > 0) a.add('sesg-r1-p' + j, 'sesg-dimrow'); });
      hl(a, 'sesg-r1-c2', k === 0);
    },
    steps: [
      { line: N1.at('h', 'ex', 'hc', 'now'), say: 'The client: <b>Kumoi Seiki</b>, a fictional precision-parts maker on the Prime Market. It already writes a GRI report and a TCFD-style climate section.', wait: 4200 },
      { line: N1.at('rule'), say: 'The rules: the <b>annual securities report</b> (yūhō) has had a sustainability section since 2023. The <b>SSBJ</b> issued its standards in March 2025, and the FSA plans to phase them in, largest companies first.', wait: 4800 },
      { line: N1.at('hg', 'gap'), say: fill('Week 1–8: a <b>gap assessment</b>. Each of the {n} disclosure requirements is scored. Only {m} are fully met today.', { n: GAP.all, m: GAP.met }) },
      { line: N1.at('gap'), say: fill('{p} are partly met and <b>{x} are missing</b>. The GRI report helps, but it was written for a different reader.', { p: GAP.part, x: GAP.miss }) },
      { line: N1.at('top'), say: 'The biggest gaps: <b>Scope 3</b> across all categories, <b>scenario analysis</b> with numbers, and the <b>financial effects</b> of climate risks on the business.', wait: 4200 },
      { line: N1.at('time'), say: 'The hardest gap is <b>timing</b>. The yūhō is due within 3 months of the year end, but today the ESG data is ready in September. It must be ready by mid-May.', wait: 4600 },
      { line: N1.at('hp', 'ph'), say: 'The plan: <b>Year −2</b> design the data and controls, Year −1 a dry run on last year’s data, Year 0 the first filing, then assurance.' },
      { line: N1.at('own'), say: 'Ownership matters: the <b>CFO</b> owns it, with the sustainability team, IT and internal audit, and a monthly steering meeting. It is run like the financial close.', wait: 4400 },
      { line: N1.at('hl', 'les'), say: 'Lesson from similar projects: the standards are the easy part. The <b>data close</b>, owners, deadlines and controls, takes the time. Start two years ahead.', wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'Treat sustainability disclosure as <b>part of the financial close</b>, not a report written after it.' }
    ]
  }));

  /* ======================= 2. Case: a customer asks for Scope 3 data ======================= */
  var N2 = notes('esg-supplier-scope3', [
    ['h', '# Case: A Customer Asks for Scope 3 Data'],
    ['ex', 'Aozora Mart, a big retailer, asks Hoshizora'],
    ['', ''],
    ['hs', '# Start from what you have'],
    ['sp', '- Spend-based estimate for purchased goods'],
    ['par', '- A few suppliers hold most of the tonnes'],
    ['', ''],
    ['ha', '# Ask the right suppliers'],
    ['tpl', '- Simple template, clear deadline, help for SMEs'],
    ['resp', '- Replace estimates with supplier data'],
    ['new', '- Recalculate the category'],
    ['', ''],
    ['hm', '# Label the change'],
    ['meth', '- Lower because of method, not real cuts'],
    ['', ''],
    ['hr', '# Reply'],
    ['rep', '- Number + method + share from supplier data'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Start where the tonnes are; label method changes']
  ]);
  var SUP = { all: 400, top: 20, resp: 14 };
  var C1 = { est: 110000, top: 77000, cov: 55000, real: 43000 };
  var C1_NEW = C1.est - C1.cov + C1.real, C1_DIFF = C1.est - C1_NEW, TOP_P = C1.top / C1.est * 100, COV_P = C1.cov / C1.est * 100, DIFF_P = Math.round(C1_DIFF / C1.est * 100);
  if (C1_NEW !== 98000 || C1_DIFF !== 12000 || TOP_P !== 70 || COV_P !== 50 || DIFF_P !== 11) throw new Error('esg-supplier-scope3: data drifted');
  var pw = function (v) { return Math.round(v / C1.est * 356) + 'px'; };
  S.push(lesson({
    level: 'pro', id: 'esg-supplier-scope3', title: 'Case: A Customer Asks for Scope 3 Data', pillar: 'Value chain', file: 'supplier-scope3.md',
    tag: 'A big customer wants real supplier data. Hoshizora <b>starts where the tonnes are</b> and is honest about what changed.',
    code: N2.code,
    html:
      card('sesg-r2-rq', 10, 10, 380, 'blue', '<div class="hd">Request from Aozora Mart</div>' +
        '<div class="sesg-q">“For our own Scope 3: send your emissions for purchased goods, based on supplier data where you can, and your target.”</div>' +
        '<div class="sesg-xs">deadline: 3 months</div>') +
      card('sesg-r2-pa', 410, 10, 380, 'purple', '<div class="hd">Where the tonnes are</div>' +
        '<div class="sesg-stk2"><i id="sesg-r2-b0" class="purple"></i><i id="sesg-r2-b1" class="gray"></i></div>' +
        row('sesg-r2-a0', fill('Top {t} of {a} suppliers', { t: SUP.top, a: SUP.all }), TOP_P + '%') + row('sesg-r2-a1', 'Other ' + (SUP.all - SUP.top), (100 - TOP_P) + '%')) +
      card('sesg-r2-c1', 10, 136, 380, 'green', '<div class="hd">Purchased goods, t CO2e</div>' +
        row('sesg-r2-n0', 'Spend-based estimate', tco2(C1.est)) +
        row('sesg-r2-n1', fill('{r} suppliers: estimate', { r: SUP.resp }), tco2(C1.cov)) +
        row('sesg-r2-n2', 'Same suppliers: own data', tco2(C1.real)) +
        row('sesg-r2-n3', '<b>New total</b>', tco2(C1_NEW))) +
      card('sesg-r2-tp', 410, 150, 380, 'amber', '<div class="hd">Supplier template</div>' +
        '<div class="sesg-xs">one page: energy, fuel, emissions, method · 6 weeks</div><div class="sesg-xs">short online session for small suppliers</div>' +
        row('sesg-r2-t0', 'Answered with data', fill('{r} of {t}', { r: SUP.resp, t: SUP.top }))) +
      card('sesg-r2-mt', 410, 150, 380, 'red', '<div class="hd">Label the change</div>' +
        row('sesg-r2-m0', 'Change', '−' + tco2(C1_DIFF) + ' (−' + DIFF_P + '%)') + row('sesg-r2-m1', 'Cause', 'method') +
        '<div class="sesg-xs">Recalculate the base year the same way, so the trend stays fair.</div>') +
      card('sesg-r2-re', 10, 302, 780, 'gray', '<div class="hd">Reply to Aozora Mart</div><div class="sesg-flex">' +
        '<div class="sesg-mini"><i>Purchased goods</i><b>' + tco2(C1_NEW) + '</b></div><div class="sesg-mini"><i>Supplier data</i><b>' + COV_P + '%</b></div>' +
        '<div class="sesg-mini"><i>Method</i><b>hybrid</b></div><div class="sesg-mini"><i>Next year</i><b>top 50</b></div></div>') +
      moral('sesg-r2-moral', 'Start where the tonnes are; label method changes'),
    vis: { 'sesg-r2-rq': 0, 'sesg-r2-c1': 1, 'sesg-r2-n0': 1, 'sesg-r2-pa': 2, 'sesg-r2-tp': [3, 4], 'sesg-r2-t0': 4, 'sesg-r2-n1': 4,
      'sesg-r2-n2': 5, 'sesg-r2-n3': 5, 'sesg-r2-mt': 6, 'sesg-r2-re': 7, 'sesg-r2-moral': 9 },
    each: function (a, k) {
      a.css('sesg-r2-b0', 'width', k >= 2 ? pw(C1.top) : '0px');
      a.css('sesg-r2-b1', 'width', k >= 2 ? pw(C1.est - C1.top) : '0px');
      hl(a, 'sesg-r2-a0', k === 2); hl(a, 'sesg-r2-n3', k >= 5, 'sesg-ok'); hl(a, 'sesg-r2-m1', k === 6, 'sesg-bad');
    },
    steps: [
      { line: N2.at('h', 'ex'), say: '<b>Aozora Mart</b>, a fictional retailer and Hoshizora’s biggest customer, needs supplier data for its own Scope 3. It wants numbers based on real supplier data, and a target.', wait: 4400 },
      { line: N2.at('hs', 'sp'), say: fill('Hoshizora starts from its <b>spend-based estimate</b>: money spent × average factors = {t} for purchased goods. Japan’s environment ministry publishes such factors.', { t: tco2(C1.est) }), wait: 4400 },
      { line: N2.at('par'), say: fill('A <b>Pareto</b> view: the top {n} of {a} suppliers hold <b>{p}%</b> of those tonnes. Asking all {a} would waste everyone’s time.', { n: SUP.top, a: SUP.all, p: TOP_P }) },
      { line: N2.at('ha', 'tpl'), say: 'They send a <b>one-page template</b> with a six-week deadline, and run a short online session for small suppliers who have never measured emissions.' },
      { line: N2.at('resp'), say: fill('{r} of the {n} answer with data. Their spend-based estimate was {c}: half of the category is now covered by supplier data.', { r: SUP.resp, n: SUP.top, c: tco2(C1.cov) }) },
      { line: N2.at('new'), say: fill('Their own data says <b>{x}</b>, not {c}. Swap it in: the category falls to <b>{t}</b>.', { x: tco2(C1.real), c: tco2(C1.cov), t: tco2(C1_NEW) }) },
      { line: N2.at('hm', 'meth'), say: fill('Careful: the {d} drop comes from a <b>better method</b>, not from real cuts. Label it, and recalculate the base year the same way, or the trend lies.', { d: tco2(C1_DIFF) }), wait: 4400 },
      { line: N2.at('hr', 'rep'), say: fill('The <b>reply</b> gives the number, the method and the share from supplier data ({p}%), plus the plan: the top 50 suppliers next year.', { p: COV_P }) },
      { line: N2.at('rep'), say: 'The customer can now use Hoshizora’s data in its own report, and Hoshizora has a better picture of where to cut. Both sides win from <b>honest, labelled data</b>.' },
      { line: N2.at('hk', 'k'), say: 'Start <b>where the tonnes are</b>, help suppliers answer, and always label a method change.' }
    ]
  }));

  /* ======================= 3. Incident: the assurer finds a gap ======================= */
  var N3 = notes('esg-restatement', [
    ['h', '# Incident: The Assurer Finds a Gap'],
    ['ex', 'Three weeks before Hoshizora’s report goes out'],
    ['', ''],
    ['hf', '# Find and contain'],
    ['find', '- Sample: Plant 4 gas, Jan–Mar of FY2024 missing'],
    ['scan', '- Check every site × month, both years'],
    ['', ''],
    ['hs', '# Size and decide'],
    ['size', '- 600 t missing: 6% of the corrected figure'],
    ['pol', '- Policy: restate if the effect is over 5%'],
    ['', ''],
    ['hr', '# Root cause and fix'],
    ['why', '- Owner left; no handover; no completeness check'],
    ['fix', '- Automatic site × month check; a deputy per owner'],
    ['', ''],
    ['hc', '# Say it plainly'],
    ['com', '- Audit committee, assurer, a note in the report'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Find it, size it, fix the control, say it plainly']
  ]);
  var R = { rep: 9400, miss: 600, thr: 5 }, R_NEW = R.rep + R.miss, R_P = R.miss / R_NEW * 100;
  var SITES = 6, GAPS = [[3, 9], [3, 10], [3, 11]]; /* [site index, month index] in FY2024, April = 0 */
  var S12 = { rep: 25500 }, S12_NEW = S12.rep + R.miss;
  if (R_NEW !== 10000 || R_P !== 6 || R_P <= R.thr || S12_NEW !== 26100 || GAPS.length !== 3) throw new Error('esg-restatement: data drifted');
  var MON = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  var grid = '<div class="sesg-g12"><span></span>' + MON.map(function (m) { return '<span>' + m + '</span>'; }).join('');
  for (var si = 0; si < SITES; si++) {
    grid += '<span>P' + (si + 1) + '</span>';
    for (var mi = 0; mi < 12; mi++) grid += '<i id="sesg-r3-g' + si + '-' + mi + '"></i>';
  }
  grid += '</div>';
  var gapIds = GAPS.map(function (g) { return 'sesg-r3-g' + g[0] + '-' + g[1]; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'esg-restatement', title: 'Incident: The Assurer Finds a Gap', pillar: 'Incident', file: 'restatement.md',
    tag: 'Three weeks before publication, a sample shows <b>missing data in last year’s numbers</b>. How a good team handles it.',
    code: N3.code,
    html:
      card('sesg-r3-fd', 10, 10, 380, 'red', '<div class="hd">Assurer’s finding</div>' +
        row('sesg-r3-f0', 'Site and source', 'Plant 4 · city gas') + row('sesg-r3-f1', 'Months missing', 'Jan–Mar FY2024') +
        row('sesg-r3-f2', 'Invoices exist?', 'yes, never entered')) +
      card('sesg-r3-gd', 410, 10, 380, 'gray', '<div class="hd">FY2024 gas data: site × month</div>' + grid +
        '<div class="sesg-xs" id="sesg-r3-gx">FY2025 checked too: complete</div>') +
      card('sesg-r3-sz', 10, 156, 380, 'amber', '<div class="hd">Size it: Scope 1, FY2024</div>' +
        row('sesg-r3-s0', 'As reported', tco2(R.rep)) + row('sesg-r3-s1', 'Missing gas', '+' + tco2(R.miss)) +
        row('sesg-r3-s2', 'Corrected', tco2(R_NEW)) + row('sesg-r3-s3', 'Effect vs policy (' + R.thr + '%)', R_P + '%')) +
      card('sesg-r3-rc', 410, 196, 380, 'purple', '<div class="hd">Root cause → fix</div>' +
        row('sesg-r3-w0', 'Data owner left', 'deputy per owner') + row('sesg-r3-w1', 'Email collection', 'upload in platform') +
        row('sesg-r3-w2', 'No completeness check', 'site × month rule')) +
      box('sesg-r3-cm', 10, 340, 780, chip('amber', 'CFO + audit committee') + chip('blue', 'Assurer agrees the fix') +
        chip('green', 'Note: FY2024 Scope 1 restated, +' + tco2(R.miss)) + chip('gray', 'Filed already? Ask legal'), 'sesg-chips') +
      moral('sesg-r3-moral', 'Find it, size it, fix the control, say it plainly'),
    vis: { 'sesg-r3-fd': 0, 'sesg-r3-f1': 1, 'sesg-r3-f2': 1, 'sesg-r3-gd': 2, 'sesg-r3-gx': 3, 'sesg-r3-sz': 4, 'sesg-r3-s3': 5,
      'sesg-r3-rc': 6, 'sesg-r3-w2': 7, 'sesg-r3-cm': 8, 'sesg-r3-moral': 9 },
    each: function (a, k) {
      a.rm(gapIds, 'sesg-gap'); if (k >= 2) a.add(gapIds, 'sesg-gap');
      hl(a, 'sesg-r3-s2', k >= 4, 'sesg-ok'); hl(a, 'sesg-r3-s3', k >= 5, 'sesg-bad'); hl(a, 'sesg-r3-w2', k === 7);
    },
    steps: [
      { line: N3.at('h', 'ex'), say: 'Three weeks before Hoshizora’s report goes out, the <b>assurance firm</b> traces a sample of records back to invoices. One does not match.' },
      { line: N3.at('hf', 'find'), say: 'The finding: <b>Plant 4’s gas invoices for January to March of FY2024</b> exist, but were never entered. Last year’s published number is too low.', wait: 4200 },
      { line: N3.at('scan'), say: fill('First <b>contain</b>: check every site × month for gaps. In FY2024 only these {g} cells are empty. Do not fix one cell and hope.', { g: GAPS.length }) },
      { line: N3.at('scan'), say: 'Then check <b>this year</b> the same way: FY2025 is complete. Now the team knows the size of the problem, and only then talks numbers.' },
      { line: N3.at('hs', 'size'), say: fill('<b>Size it</b>: the missing gas is {m}. FY2024 Scope 1 goes from {r} to <b>{n}</b>.', { m: tco2(R.miss), r: tco2(R.rep), n: tco2(R_NEW) }) },
      { line: N3.at('pol'), say: fill('That is <b>{p}%</b> of the corrected figure. The written policy says restate when the effect is over {t}%, so FY2024 is <b>restated</b>, with a note.', { p: R_P, t: R.thr }), wait: 4200 },
      { line: N3.at('hr', 'why'), say: '<b>Root cause</b>, not blame: the data owner left, there was no handover, and data came in by email with nobody checking for missing months.' },
      { line: N3.at('fix'), say: 'The <b>fix is a control</b>: every owner gets a deputy, data is uploaded in the platform, and an automatic rule flags any empty site × month.' },
      { line: N3.at('hc', 'com'), say: 'Then <b>say it plainly</b>: the CFO and audit committee hear it first, the assurer agrees the fix, and the report explains the restatement. If the number was in a filed report, ask legal about a correction.', wait: 4800 },
      { line: N3.at('hk', 'k'), say: '<b>Find it, size it, fix the control, say it plainly.</b> Errors happen; hiding them is what destroys trust.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-ssbj-readiness': {
      facts: [
        ['SSBJ', 'Sustainability Standards Board of Japan; issued Japan’s sustainability disclosure standards, based on IFRS S1 and S2, in March 2025'],
        ['Yūhō (有価証券報告書)', 'The annual securities report filed with the FSA; due within three months of the year end'],
        ['Sustainability section', 'Required in the yūhō for years ending on or after 31 March 2023'],
        ['Gap assessment', 'Scoring current disclosures and data against each requirement: met, partly met or missing'],
        ['Dry run', 'Preparing a full set of disclosures on last year’s data before the first required year']
      ],
      pitfalls: [
        'Starting one year before the first required filing; data and controls take longer.',
        'Leaving it to the sustainability team alone instead of finance owning the close.',
        'Quoting phase-in dates from memory: check the FSA’s current rules for each company size.'
      ],
      uses: [
        'Scoping and pricing a readiness project for a listed Japanese company.',
        'Building a roadmap that ends in assurance-ready data.',
        'Explaining to a board why ESG data must close in weeks, not months.'
      ],
      interview: [
        { q: 'What is the hardest part of SSBJ readiness for most companies?', a: 'Not the standards text but the data close: getting reliable Scope 3, scenario numbers and financial effects ready within the yūhō timetable, with owners and controls that can be assured.' },
        { q: 'How do SSBJ standards relate to ISSB?', a: 'They are based on IFRS S1 and S2, with some Japan-specific options, so a company preparing for SSBJ is largely preparing for ISSB-style disclosure.' }
      ]
    },
    'esg-supplier-scope3': {
      facts: [
        ['Spend-based method', 'Spend per category × an average emission factor per currency unit; fast but rough'],
        ['Supplier-specific method', 'Using the supplier’s own emissions data for the goods bought; more accurate'],
        ['Hybrid method', 'Supplier data where available, estimates for the rest'],
        ['Supplier engagement', 'Asking, helping and requiring suppliers to measure and cut emissions'],
        ['Method change', 'A change in how a number is calculated; explain it and recalculate the base year if significant']
      ],
      pitfalls: [
        'Sending a 100-question survey to every supplier and getting few answers.',
        'Presenting a drop caused by a new method as a real reduction.',
        'Accepting supplier numbers with no method or boundary stated.'
      ],
      uses: [
        'Answering customer and CDP-style requests with consistent numbers.',
        'Improving Scope 3 quality year by year, starting with the biggest suppliers.',
        'Choosing which suppliers to work with on reductions.'
      ],
      interview: [
        { q: 'You have 400 suppliers and three months. Where do you start?', a: 'Rank them by estimated emissions, not spend alone. Ask the top group with a short template and support, use estimates for the long tail, and report the share covered by supplier data.' },
        { q: 'Supplier data cut your Scope 3 by 11%. What do you report?', a: 'The new number, clearly labelled as a method change, with the base year recalculated on the same method so the trend shows only real change.' }
      ]
    },
    'esg-restatement': {
      facts: [
        ['Restatement', 'Correcting a previously published figure and explaining why'],
        ['Restatement policy', 'A written rule for when to restate, often a percentage threshold such as 5%'],
        ['Completeness check', 'A test that every site and month has data, before results are calculated'],
        ['Root cause analysis', 'Finding why an error happened, so a control can stop it happening again'],
        ['Audit committee', 'The board committee that oversees reporting and assurance']
      ],
      pitfalls: [
        'Fixing the one sampled error without checking for others like it.',
        'Quietly changing last year’s number with no note to readers.',
        'Blaming a person instead of fixing the missing control.'
      ],
      uses: [
        'Running an incident review when assurance finds an error.',
        'Writing a restatement note in a sustainability report.',
        'Designing completeness controls in an ESG data platform.'
      ],
      interview: [
        { q: 'The assurer finds an error three weeks before filing. What do you do first?', a: 'Contain: check whether the same kind of error exists elsewhere (all sites, all months, both years). Then size it, apply the restatement policy, fix the root cause and communicate early to management, the audit committee and the assurer.' },
        { q: 'Why have a restatement threshold?', a: 'So the decision is consistent and not made case by case under pressure. Small errors are corrected in the current year; errors above the threshold mean restating and explaining earlier figures.' }
      ]
    }
  });
})();
