/* Manufacturing track — Real world (level 'pro'): a client OEE / kaizen project on Line 3, working with
 * Japanese plants (monozukuri, genba, nemawashi, ringi), and an MES rollout with a go-live incident.
 * Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder, core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg4- (realworld.css). Prices are example prices.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. Client Case: Raising OEE on Line 3 ======================= */
  var okL = [
    '# Client Case: Raising OEE on Line 3',
    'Customer wants +15% next year; Line 3 is full',
    'Option: a second press, ¥80M (example price)',
    '',
    '# Measure',
    '- Baseline OEE 71% (115 of 400 min lost)',
    '- Loss Pareto: minor stops 45, changeovers 25',
    '- Breakdowns 15, slow cycles 15, defects 15',
    '',
    '# Go to the genba',
    '- Minor stops = feeder jams on a worn guide',
    '- Fix the guide, add it to the daily check: 45 → 20 min',
    '',
    '# Kaizen',
    '- SMED: changeover 25 → 10 min',
    '- PDCA on each change; defects 30 → 14 parts',
    '',
    '# Result after 8 weeks',
    '- OEE 71.25% → 83.25%',
    '- +96 good parts a shift (+16.8%): press can wait',
    '',
    '# Sustain',
    '- Standard work, daily KPI board, shift tier meeting'
  ];
  var okAt = MFG.finder(okL, 'mfg-oee-kaizen-case');
  var PLAN = 400, ICT = 0.5;
  /* minutes lost per shift: [minor stops, changeovers, breakdowns, slow cycles], defects in parts */
  var LOSS = { before: [45, 25, 15, 15], after: [20, 10, 15, 15] }, DEFECTS = { before: 30, after: 14 };
  var calc = function (k) {
    var l = LOSS[k], down = l[1] + l[2], run = PLAN - down, ideal = run - l[0] - l[3];
    var total = ideal / ICT, good = total - DEFECTS[k];
    return { down: down, run: run, ideal: ideal, total: total, good: good, A: run / PLAN, P: ideal / run, Q: good / total, OEE: good * ICT / PLAN };
  };
  var B = calc('before'), F = calc('after');
  var p1 = function (v) { return (Math.round(v * 1000) / 10) + '%'; }, p2 = function (v) { return (Math.round(v * 10000) / 100) + '%'; };
  var LOST = PLAN - B.good * ICT, GAIN = F.good - B.good, GAIN_PCT = Math.round(GAIN / B.good * 1000) / 10;
  if (B.total !== 600 || B.good !== 570 || p2(B.OEE) !== '71.25%' || LOST !== 115 || F.total !== 680 || F.good !== 666 ||
      p2(F.OEE) !== '83.25%' || p1(F.A) !== '93.8%' || p1(F.P) !== '90.7%' || p1(F.Q) !== '97.9%' || GAIN !== 96 || GAIN_PCT !== 16.8) {
    throw new Error('mfg-oee-kaizen-case: data drifted');
  }
  var LN = ['Minor stops', 'Changeovers', 'Breakdowns', 'Slow cycles', 'Defects'];
  var lossOf = function (k) { return LOSS[k].concat([DEFECTS[k] * ICT]); };
  var setLoss = function (a, k) {
    lossOf(k).forEach(function (v, j) { a.css('mfg4-ok-b' + j + '-f', 'width', MFG.pct(v, 45)); a.text('mfg4-ok-b' + j + '-v', v + ' min'); });
  };
  var RES = [['Availability', p1(B.A), p1(F.A)], ['Performance', p1(B.P), p1(F.P)], ['Quality', p1(B.Q), p1(F.Q)],
    ['OEE', p2(B.OEE), p2(F.OEE)], ['Good / shift', num(B.good), num(F.good)]];
  S.push({
    level: 'pro', id: 'mfg-oee-kaizen-case', title: 'Client Case: Raising OEE on Line 3', pillar: 'Kaizen', file: 'oee-kaizen-case.md',
    tag: 'Before buying a machine, find the <b>hidden capacity</b>: measure the losses, go to the genba and fix the biggest one.',
    code: okL.join('\n'),
    html:
      I('mfg4-ok-brief', 20, 30, '<div class="hd">Client brief · Line 3</div>' +
        '<div class="field"><i>Demand next year</i><b>+15%</b></div>' +
        '<div class="field"><i>Option A: second press</i><b>¥80M</b></div>' +
        '<div class="field hidden" id="mfg4-ok-base"><i>Baseline OEE</i><b>' + p2(B.OEE) + '</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('mfg4-ok-par', 400, 30, '<div class="hd">Losses in one shift (min)</div>' +
        LN.map(function (n, j) { return MFG.bar('mfg4-ok-b' + j, n, j < 2 ? 'red' : 'amber', 110); }).join(''),
        { w: 380, cls: 'card gray hidden' }) +
      I('mfg4-ok-gen', 20, 186, '<div class="hd">Genba · minor stops</div>' +
        '<div class="field"><i>What we saw</i><b>Feeder jams</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g1"><i>Why?</i><b>Worn guide</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g2"><i>Why worn?</i><b>Not in any check</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g3"><i>Fix</i><b>New guide + daily check</b></div>',
        { w: 360, cls: 'card amber hidden' }) +
      I('mfg4-ok-smed', 20, 186, '<div class="hd">SMED · changeover 25 → 10 min</div><div class="mfg-chips">' +
        '<span class="chip blue">Prepare the next die while running</span><span class="chip blue">Quick clamps</span><span class="chip blue">Die cart</span></div>' +
        '<div class="mfg4-pdca hidden" id="mfg4-ok-pdca"><span class="blue" id="mfg4-ok-c0">P</span><span class="green" id="mfg4-ok-c1">D</span>' +
        '<span class="amber" id="mfg4-ok-c2">C</span><span class="purple" id="mfg4-ok-c3">A</span></div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('mfg4-ok-res', 400, 186, '<div class="hd">Before → after 8 weeks</div><div class="mfg-tbl mfg4-res">' +
        '<div class="mfg-th"></div><div class="mfg-th">Before</div><div class="mfg-th">After</div>' +
        RES.map(function (r, k) {
          return '<div class="mfg-rh">' + r[0] + '</div><div>' + r[1] + '</div><div id="mfg4-ok-r' + k + '" class="' + (k === 3 ? 'mfg-good' : '') + '">' + r[2] + '</div>';
        }).join('') + '</div>', { w: 380, cls: 'card green hidden' }) +
      I('mfg4-ok-sus', 20, 186, '<div class="hd">Sustain the gains</div><div class="mfg-chips"><span class="chip green">Standard work</span><span class="chip green">Daily KPI board</span>' +
        '<span class="chip green">Shift tier meeting</span></div>', { w: 360, cls: 'card green hidden' }) +
      moral('mfg4-ok-moral', 'Measure, go to the genba, fix the biggest loss, then standardize'),
    steps: [
      { line: okAt('# Client Case: Raising OEE on Line 3', 'Customer wants +15% next year; Line 3 is full', 'Option: a second press, ¥80M (example price)'),
        say: 'Client case: Minato’s customer wants <b>15% more</b> brackets next year and Line 3 is full. The plant manager asks: should we buy a second press for ¥80M?',
        run: function (a) { a.show('mfg4-ok-brief'); }, wait: 4000 },
      { line: okAt('# Measure', '- Baseline OEE 71% (115 of 400 min lost)'),
        say: 'A small team (two consultants, the line leader and an engineer) measures first. Baseline OEE is <b>71.25%</b>: 115 of 400 minutes are lost each shift.',
        run: function (a) { a.show('mfg4-ok-base'); a.flash('mfg4-ok-base'); }, wait: 4000 },
      { line: okAt('- Loss Pareto: minor stops 45, changeovers 25', '- Breakdowns 15, slow cycles 15, defects 15'),
        say: 'The <b>loss Pareto</b>: minor stops 45 minutes, changeovers 25, then breakdowns, slow cycles and defects at 15 each. Start at the top.',
        run: function (a) { a.show('mfg4-ok-par'); setLoss(a, 'before'); }, wait: 4000 },
      { line: okAt('# Go to the genba', '- Minor stops = feeder jams on a worn guide'),
        say: 'Go to the <b>genba</b>. Watching two full shifts shows the minor stops: the coil <b>feeder jams</b> every few minutes and the operator clears it by hand.',
        run: function (a) { a.show('mfg4-ok-gen'); }, wait: 4000 },
      { line: okAt('- Fix the guide, add it to the daily check: 45 → 20 min'),
        say: 'Why? A worn guide. Why worn? It was not in any check list. Fix the guide and add it to the daily check: minor stops fall from 45 to <b>20 minutes</b>.',
        run: function (a) {
          a.show('mfg4-ok-g1'); a.later(400, function () { a.show('mfg4-ok-g2'); }); a.later(800, function () { a.show('mfg4-ok-g3'); });
          a.css('mfg4-ok-b0-f', 'width', MFG.pct(LOSS.after[0], 45)); a.set('mfg4-ok-b0-v', LOSS.after[0] + ' min'); tone(a, 'mfg4-ok-b0-f', 'green');
        }, wait: 4400 },
      { line: okAt('# Kaizen', '- SMED: changeover 25 → 10 min'),
        say: '<b>SMED</b> attacks changeovers: prepare the next die while the press still runs, then swap with quick clamps and a cart. 25 → <b>10 minutes</b>.',
        run: function (a) {
          a.hide('mfg4-ok-gen'); a.show('mfg4-ok-smed');
          a.css('mfg4-ok-b1-f', 'width', MFG.pct(LOSS.after[1], 45)); a.set('mfg4-ok-b1-v', LOSS.after[1] + ' min'); tone(a, 'mfg4-ok-b1-f', 'green');
        }, wait: 4200 },
      { line: okAt('- PDCA on each change; defects 30 → 14 parts'),
        say: 'Each change is a small <b>PDCA</b> cycle: plan, try it on one shift, check the data, then make it the standard. The same loop cuts defects from 30 to 14 parts.',
        run: function (a) {
          a.show('mfg4-ok-pdca');
          [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('mfg4-ok-c' + k, 'mfg4-on'); }); });
          var d = DEFECTS.after * ICT;
          a.css('mfg4-ok-b4-f', 'width', MFG.pct(d, 45)); a.set('mfg4-ok-b4-v', d + ' min'); tone(a, 'mfg4-ok-b4-f', 'green');
        }, wait: 4400 },
      { line: okAt('# Result after 8 weeks', '- OEE 71.25% → 83.25%'),
        say: 'After eight weeks, availability, performance and quality all rise. OEE goes from 71.25% to <b>83.25%</b>: 666 good brackets a shift instead of 570.',
        run: function (a) { a.show('mfg4-ok-res'); a.flash('mfg4-ok-r3'); }, wait: 4400 },
      { line: okAt('- +96 good parts a shift (+16.8%): press can wait', '# Sustain', '- Standard work, daily KPI board, shift tier meeting'),
        say: '<b>+16.8%</b> covers the +15% demand, so the ¥80M press can wait. To keep the gains: standard work, a daily KPI board and a short meeting at each shift start.',
        run: function (a) { a.hide('mfg4-ok-smed'); a.show('mfg4-ok-sus'); tone(a, 'mfg4-ok-brief', 'green'); }, wait: 4400 },
      { say: 'Measure, go to the <b>genba</b>, fix the biggest loss, then standardize.',
        run: function (a) { a.show('mfg4-ok-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Japan: Monozukuri and the Genba ======================= */
  var mzL = [
    '# Japan: Monozukuri and the Genba',
    'Ways of working you will meet in Japanese plants',
    '',
    '# Mindset',
    '- Monozukuri: pride in making things well',
    '- San-gen-shugi: real place, real thing, real facts',
    '- 5S: sort, set in order, shine, standardize, sustain',
    '',
    '# Communication and decisions',
    '- Hō-ren-sō: report, contact, consult, early',
    '- Nemawashi: agree one by one before the meeting',
    '- Ringi: approval stamps up the hierarchy',
    '',
    '# Industry structure',
    '- Long-term supplier ties in tiers (Tier 1, 2, 3)',
    '- Many small and mid-size suppliers',
    '',
    '# Skills transfer',
    '- Aging workforce: capture veteran know-how',
    '- Standard work, videos, digital instructions',
    '',
    '# Working with a Japanese plant',
    '- Genba first, data always, drafts early'
  ];
  var mzAt = MFG.finder(mzL, 'mfg-monozukuri-japan');
  var TERMS = [
    ['ものづくり', 'The craft of making things', 'purple'], ['現場', 'Genba: the real place', 'blue'], ['三現主義', 'Real place, thing and facts', 'blue'],
    ['5S', 'Sort · order · shine · standardize · sustain', 'green'], ['報連相', 'Report, contact, consult', 'amber'], ['根回し', 'Agree one by one first', 'amber'],
    ['稟議', 'Approval by stamps', 'red'], ['Tier 1 · 2 · 3', 'Long-term supplier ties', 'purple'], ['技能伝承', 'Passing on skills', 'green']
  ];
  var RINGI = ['Proposer', 'Section chief', 'Department manager', 'Plant manager'];
  if (TERMS.length !== 9 || RINGI.length !== 4) throw new Error('mfg-monozukuri-japan: data drifted');
  var tX = function (k) { return 20 + (k % 3) * 158; }, tY = function (k) { return 30 + Math.floor(k / 3) * 96; };
  var mzHtml = TERMS.map(function (t, k) {
    return I('mfg4-mz-t' + k, tX(k), tY(k), '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 148, h: 84, cls: 'card mfg4-term ' + t[2] + ' hidden' });
  }).join('') +
    RINGI.map(function (r, k) {
      return I('mfg4-mz-r' + k, 520, 40 + k * 44, r, { w: 200, cls: 'card gray mfg4-rg hidden' }) +
        I('mfg4-mz-s' + k, 736, 42 + k * 44, '印', { cls: 'mfg4-stamp hidden' });
    }).join('');
  var mzWires = svg([0, 1, 2].map(function (k) { return wire('mfg4-mz-w' + k, 'M620 ' + (74 + k * 44) + ' L620 ' + (82 + k * 44), {}); }).join(''));
  S.push({
    level: 'pro', id: 'mfg-monozukuri-japan', title: 'Japan: Monozukuri and the Genba', pillar: 'Japan', file: 'monozukuri.md',
    tag: 'In Japanese plants, decisions start at the <b>genba</b> and are built by <b>agreement</b> before the meeting.',
    code: mzL.join('\n'),
    html:
      mzWires + mzHtml +
      I('mfg4-mz-tips', 510, 230, '<div class="hd">Working with a Japanese plant</div><div class="mfg-chips">' +
        '<span class="chip blue">Genba first</span><span class="chip blue">Bring data</span><span class="chip blue">Share drafts early</span>' +
        '<span class="chip blue">Respect the approval path</span></div>', { w: 270, cls: 'card blue hidden' }) +
      moral('mfg4-mz-moral', 'Go to the genba, build agreement early, respect the craft'),
    steps: [
      { line: mzAt('# Japan: Monozukuri and the Genba', 'Ways of working you will meet in Japanese plants', '# Mindset', '- Monozukuri: pride in making things well'),
        say: '<b>Monozukuri</b> (ものづくり) means “making things”, with pride in craft and quality. In many Japanese plants it is part of who people are, not just a job.',
        run: function (a) { a.show('mfg4-mz-t0'); }, wait: 4000 },
      { line: mzAt('- San-gen-shugi: real place, real thing, real facts'),
        say: 'Decisions start at the <b>genba</b> (現場), the real place. <b>San-gen-shugi</b> (三現主義): go to the real place, see the real thing, check the real facts.',
        run: function (a) { a.show('mfg4-mz-t1'); a.later(400, function () { a.show('mfg4-mz-t2'); }); }, wait: 4200 },
      { line: mzAt('- 5S: sort, set in order, shine, standardize, sustain'),
        say: '<b>5S</b> keeps the genba ready to work: sort, set in order, shine, standardize, sustain (seiri, seiton, seisō, seiketsu, shitsuke).',
        run: function (a) { a.show('mfg4-mz-t3'); }, wait: 3800 },
      { line: mzAt('# Communication and decisions', '- Hō-ren-sō: report, contact, consult, early'),
        say: '<b>Hō-ren-sō</b> (報連相): report, contact, consult. Bad news travels early and upward, so problems are still small when the boss hears them.',
        run: function (a) { a.show('mfg4-mz-t4'); }, wait: 4000 },
      { line: mzAt('- Nemawashi: agree one by one before the meeting'),
        say: 'Big changes need <b>nemawashi</b> (根回し): talk to each stakeholder one by one before the meeting. The meeting then confirms what is already agreed.',
        run: function (a) { a.show('mfg4-mz-t5'); }, wait: 4000 },
      { line: mzAt('- Ringi: approval stamps up the hierarchy'),
        say: 'A <b>ringi</b> (稟議) proposal collects approval stamps up the hierarchy. It feels slow, but once approved, everyone is committed and execution is fast.',
        run: function (a) {
          a.show('mfg4-mz-t6'); RINGI.forEach(function (r, k) { a.show('mfg4-mz-r' + k); });
          a.draw('mfg4-mz-w0 mfg4-mz-w1 mfg4-mz-w2');
          RINGI.forEach(function (r, k) { a.later(450 * k + 300, function () { a.show('mfg4-mz-s' + k); tone(a, 'mfg4-mz-r' + k, 'green'); }); });
        }, wait: 4600 },
      { line: mzAt('# Industry structure', '- Long-term supplier ties in tiers (Tier 1, 2, 3)', '- Many small and mid-size suppliers'),
        say: 'Supplier ties are often <b>long-term</b> and organized in tiers. Many suppliers are small and mid-size firms; car makers expect them to improve cost and quality every year.',
        run: function (a) { a.show('mfg4-mz-t7'); }, wait: 4200 },
      { line: mzAt('# Skills transfer', '- Aging workforce: capture veteran know-how', '- Standard work, videos, digital instructions'),
        say: 'Many plants face an <b>aging workforce</b>. Veterans’ know-how is captured in standard work, videos and digital instructions before they retire.',
        run: function (a) { a.show('mfg4-mz-t8'); }, wait: 4000 },
      { line: mzAt('# Working with a Japanese plant', '- Genba first, data always, drafts early'),
        say: 'As a consultant or engineer: visit the genba first, bring data, share drafts early, respect the approval path, and write clear documents, in Japanese where you can.',
        run: function (a) { a.show('mfg4-mz-tips'); }, wait: 4400 },
      { say: 'Go to the <b>genba</b>, build agreement early, and respect the craft.',
        run: function (a) { a.show('mfg4-mz-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Client Case: An MES Rollout ======================= */
  var mrL = [
    '# Client Case: An MES Rollout',
    'Minato Seiki: paper travelers → MES',
    '',
    '# Before',
    '- 1,200 paper sheets a month, typed into ERP 2 days later',
    '',
    '# Decisions',
    '- Pilot on Line 3 first, not a big bang on 4 lines',
    '- Fit-to-standard; customize only real differences',
    '- Interfaces: ERP, machines (edge gateway), label printer',
    '',
    '# Master data',
    '- 350 items checked, 63 with errors (18%)',
    '',
    '# People',
    '- Training on a test line, Japanese work instructions',
    '- Line-leader champions; weekly report to the client',
    '',
    '# Go-live incident (day 2)',
    '- 07:10 label layout rejected by the customer scanner',
    '- 07:25 paper fallback; 07:55 fixed: 45 min stop',
    '- Same-day report: cause, fix, prevention',
    '',
    '# Results',
    '- Data latency 2 days → 5 min; trace 4 h → 2 min'
  ];
  var mrAt = MFG.finder(mrL, 'mfg-mes-rollout-case');
  var ITEMS = 350, ERRS = 63, ERR_PCT = Math.round(ERRS / ITEMS * 100);
  var T_STOP = 7 * 60 + 10, T_FIX = 7 * 60 + 55, STOP = T_FIX - T_STOP;
  if (ERR_PCT !== 18 || STOP !== 45) throw new Error('mfg-mes-rollout-case: data drifted');
  var PH = ['Assess', 'Design', 'Pilot Line 3', 'Go-live', 'Hypercare', 'Roll out'];
  var phase = function (a, k) {
    PH.forEach(function (p, j) { a[j === k ? 'add' : 'rm']('mfg4-mr-p' + j, 'mfg4-now'); tone(a, 'mfg4-mr-p' + j, j < k ? 'green' : j === k ? 'blue' : 'gray'); });
  };
  var swap = function (a, show, hide) { a.hide(hide); a.show(show); };
  S.push({
    level: 'pro', id: 'mfg-mes-rollout-case', title: 'Client Case: An MES Rollout', pillar: 'Delivery', file: 'mes-rollout.md',
    tag: 'Pilot small, clean the <b>master data</b>, plan the <b>fallback</b>, and report fast when go-live goes wrong.',
    code: mrL.join('\n'),
    html:
      PH.map(function (p, k) { return I('mfg4-mr-p' + k, 20 + k * 128, 30, p, { w: 118, cls: 'card gray mfg4-ph hidden' }); }).join('') +
      I('mfg4-mr-kpi', 20, 100, '<div class="hd" id="mfg4-mr-kh">Before</div>' +
        '<div class="field"><i>Paper sheets a month</i><b id="mfg4-mr-k0">1,200</b></div>' +
        '<div class="field"><i>Data reaches ERP after</i><b id="mfg4-mr-k1">2 days</b></div>' +
        '<div class="field"><i>Trace one lot</i><b id="mfg4-mr-k2">4 h</b></div>',
        { w: 370, cls: 'card red hidden' }) +
      I('mfg4-mr-scope', 410, 100, '<div class="hd">Scope</div>' +
        '<div class="field red"><i>Big bang: 4 lines at once</i><b>High risk</b></div>' +
        '<div class="field green"><i>Pilot: Line 3 first</i><b>Chosen ✓</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-fit', 410, 100, '<div class="hd">Fit-to-standard</div><div class="mfg-chips">' +
        '<span class="chip green">Standard screens and flows</span><span class="chip amber">Customize: customer label</span>' +
        '<span class="chip red">No copy of the paper forms</span></div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-int', 410, 100, '<div class="hd">Interfaces</div><div class="mfg-chips">' +
        '<span class="chip purple">ERP: orders ⇄ actuals</span><span class="chip blue">MES</span>' +
        '<span class="chip gray">Edge gateway ⇄ machines</span><span class="chip amber">Label printer</span></div>', { w: 370, cls: 'card blue hidden' }) +
      I('mfg4-mr-md', 20, 252, '<div class="hd">Master data · BOMs and routings</div>' +
        MFG.bar('mfg4-mr-e', 'With errors', 'red', 100) +
        '<div class="mfg-cap">' + ERRS + ' of ' + ITEMS + ' items fixed before go-live</div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-ppl', 20, 252, '<div class="hd">People</div><div class="mfg-chips">' +
        '<span class="chip green">Test-line training</span><span class="chip green">Japanese work instructions</span>' +
        '<span class="chip green">Line-leader champions</span><span class="chip purple">Weekly 報告</span></div>', { w: 370, cls: 'card green hidden' }) +
      I('mfg4-mr-inc', 410, 252, '<div class="hd">Day 2 incident</div>' +
        '<div class="mfg4-clk red"><b>07:10</b><span>Label rejected by the customer scanner; line stops</span></div>' +
        '<div class="mfg4-clk amber hidden" id="mfg4-mr-i1"><b>07:25</b><span>Paper fallback</span></div>' +
        '<div class="mfg4-clk green hidden" id="mfg4-mr-i2"><b>07:55</b><span>Template fixed: ' + STOP + ' min stop</span></div>' +
        '<div class="mfg4-clk blue hidden" id="mfg4-mr-i3"><b>12:00</b><span>Report: cause, fix, prevention</span></div>',
        { w: 370, cls: 'card red hidden' }) +
      moral('mfg4-mr-moral', 'Pilot small, clean the data, plan the fallback, report fast'),
    steps: [
      { line: mrAt('# Client Case: An MES Rollout', 'Minato Seiki: paper travelers → MES', '# Before', '- 1,200 paper sheets a month, typed into ERP 2 days later'),
        say: 'Minato tracks Line 3 on <b>paper travelers</b>: about 1,200 sheets a month, typed into ERP two days later. Nobody knows today’s real output.',
        run: function (a) { PH.forEach(function (p, k) { a.show('mfg4-mr-p' + k); }); phase(a, 0); a.show('mfg4-mr-kpi'); }, wait: 4000 },
      { line: mrAt('# Decisions', '- Pilot on Line 3 first, not a big bang on 4 lines'),
        say: 'All four lines at once, or a <b>pilot</b> on Line 3? The team picks the pilot: smaller risk and real lessons before the rollout.',
        run: function (a) { phase(a, 1); a.show('mfg4-mr-scope'); }, wait: 4000 },
      { line: mrAt('- Fit-to-standard; customize only real differences'),
        say: 'Workshops run <b>fit-to-standard</b>: use the MES as designed and customize only real differences, such as the car maker’s label format.',
        run: function (a) { swap(a, 'mfg4-mr-fit', 'mfg4-mr-scope'); }, wait: 4000 },
      { line: mrAt('- Interfaces: ERP, machines (edge gateway), label printer'),
        say: '<b>Interfaces</b>: work orders come from ERP and actuals go back; machine counts arrive through an edge gateway; a printer makes the customer labels.',
        run: function (a) { swap(a, 'mfg4-mr-int', 'mfg4-mr-fit'); }, wait: 4200 },
      { line: mrAt('# Master data', '- 350 items checked, 63 with errors (18%)'),
        say: 'Master data: 350 items with BOMs and routings. Checks find <b>63</b> with errors (18%): wrong quantities, missing operations. All are fixed before go-live.',
        run: function (a) { a.show('mfg4-mr-md'); a.css('mfg4-mr-e-f', 'width', ERR_PCT + '%'); a.text('mfg4-mr-e-v', ERR_PCT + '%'); }, wait: 4200 },
      { line: mrAt('# People', '- Training on a test line, Japanese work instructions', '- Line-leader champions; weekly report to the client'),
        say: 'Operators train on a test line with <b>Japanese work instructions</b>; two line leaders become champions. The client gets a weekly report (報告).',
        run: function (a) { phase(a, 2); swap(a, 'mfg4-mr-ppl', 'mfg4-mr-md'); }, wait: 4200 },
      { line: mrAt('# Go-live incident (day 2)', '- 07:10 label layout rejected by the customer scanner'),
        say: 'Go-live, day 2, 07:10: the car maker’s scanner rejects the new label layout. Line 3 <b>stops</b>.',
        run: function (a) { phase(a, 3); a.show('mfg4-mr-inc'); a.flash('mfg4-mr-inc'); }, wait: 3800 },
      { line: mrAt('- 07:25 paper fallback; 07:55 fixed: 45 min stop', '- Same-day report: cause, fix, prevention'),
        say: 'At 07:25 the team switches to the planned <b>paper fallback</b>; at 07:55 the template is fixed: a 45-minute stop. By noon the client has a short report.',
        run: function (a) {
          a.show('mfg4-mr-i1'); a.later(500, function () { a.show('mfg4-mr-i2'); }); a.later(1000, function () { a.show('mfg4-mr-i3'); tone(a, 'mfg4-mr-inc', 'green'); });
        }, wait: 4600 },
      { line: mrAt('# Results', '- Data latency 2 days → 5 min; trace 4 h → 2 min'),
        say: 'After hypercare: data reaches ERP in <b>5 minutes</b>, a lot is traced in 2 minutes, and no paper travelers remain. Then the rollout to Lines 1, 2 and 4.',
        run: function (a) {
          phase(a, 5); a.set('mfg4-mr-kh', 'After'); a.set('mfg4-mr-k0', '0'); a.set('mfg4-mr-k1', '5 min'); a.set('mfg4-mr-k2', '2 min');
          tone(a, 'mfg4-mr-kpi', 'green');
        }, wait: 4400 },
      { say: 'Pilot small, clean the data, plan the <b>fallback</b>, report fast.',
        run: function (a) { a.show('mfg4-mr-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-oee-kaizen-case': {
      facts: [
        ['Hidden capacity', 'Capacity lost to downtime, speed and quality losses that kaizen can recover'],
        ['Kaizen event', 'A short, focused improvement project on one area, often a few days to a few weeks'],
        ['SMED', 'Single-Minute Exchange of Die: move setup work outside machine stop time'],
        ['PDCA', 'Plan, Do, Check, Act: the improvement loop'],
        ['Tier meeting', 'Short daily meetings that pass problems up levels: line → area → plant']
      ],
      pitfalls: [
        'Buying capacity (a new machine) before measuring losses on the existing one.',
        'Improving in a workshop, not at the genba, without operators.',
        'No standard after the change: results slide back within weeks.'
      ],
      uses: [
        'Consulting or IT projects that must show a business case before capex.',
        'Preparing a plant for a new customer program.',
        'Choosing which data an MES or IoT project should collect first.'
      ],
      interview: [
        { q: 'A client wants a new ¥80M press. How would you start?', a: 'Measure OEE and the loss Pareto on the current line; if hidden capacity covers the demand (here +16.8% vs +15% needed), improve first and defer the capex.' },
        { q: 'How do you make kaizen results last?', a: 'Standard work, visual management (a KPI board), short daily meetings, and leaders who check the standard at the genba.' }
      ]
    },
    'mfg-monozukuri-japan': {
      facts: [
        ['Monozukuri (ものづくり)', 'The craft of making things, with pride in quality'],
        ['San-gen-shugi (三現主義)', 'Real place (現場), real thing (現物), real facts (現実)'],
        ['5S', 'Seiri, seiton, seisō, seiketsu, shitsuke'],
        ['Hō-ren-sō (報連相)', 'Report, contact, consult'],
        ['Nemawashi / ringi', 'Building agreement before a meeting / written approval up the hierarchy'],
        ['Gemba walk', 'Leaders visit the workplace to see, ask and learn']
      ],
      pitfalls: [
        'Presenting a surprise proposal in a big meeting without nemawashi.',
        'Judging the slow start of a ringi as “no interest”: commitment comes with approval.',
        'Proposing changes from slides without visiting the genba.'
      ],
      uses: [
        'Leading an IT or consulting project with a Japanese manufacturer.',
        'Onboarding foreign engineers to a Japanese plant.',
        'Designing digital work instructions to pass on veteran skills.'
      ],
      interview: [
        { q: 'What is san-gen-shugi and why does it matter for a consultant?', a: 'Go to the real place, see the real thing, check the real facts. Proposals based on genba observation and data earn trust; slides alone do not.' },
        { q: 'Why can decisions feel slow but execution fast in Japanese companies?', a: 'Nemawashi and ringi build agreement before the decision, so once approved, everyone already supports it and acts quickly.' }
      ]
    },
    'mfg-mes-rollout-case': {
      facts: [
        ['Pilot vs big bang', 'Pilot = lower risk, slower; big bang = faster, higher risk'],
        ['Fit-to-standard', 'Adapt the process to the package where possible; customize only real differences'],
        ['Master data', 'Items, BOMs, routings, work centers: errors become wrong orders and labels'],
        ['Fallback', 'A tested way to keep producing if the new system fails (for example paper)'],
        ['Hypercare', 'A period of extra support right after go-live']
      ],
      pitfalls: [
        'Rebuilding every paper form as a screen: the old process, now slower.',
        'Testing labels in-house but not with the customer’s scanner.',
        'Hiding a go-live problem from a Japanese client: trust drops faster than from the problem itself.'
      ],
      uses: [
        'MES, ERP or WMS rollouts in plants.',
        'Cut-over and go-live planning with a fallback.',
        'Incident reports (cause, fix, prevention) for Japanese clients.'
      ],
      interview: [
        { q: 'Why choose a pilot line before a full rollout?', a: 'It limits risk, gives real lessons (like the label problem) and builds champions who help the next lines.' },
        { q: 'What goes into a good incident report for a client?', a: 'What happened and when, impact (45 min stop), cause, immediate fix, and prevention, sent the same day.' }
      ]
    }
  });
})();
