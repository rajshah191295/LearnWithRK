/* Sales & Pre-sales for Engineers track: Intermediate lessons (level 'mid').
 * Story demos, proofs of concept, effort estimates and proposals.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, SP = window.SPX;
  var S = [];

  /* ======================= 5. A Demo That Tells a Story ======================= */
  var TOUR = 12, TOUR_MIN = 2.5;
  var STORY = [['Tell', 3, 'gray'], ['Moment 1', 6, 'blue'], ['Moment 2', 6, 'blue'], ['Moment 3', 6, 'blue'], ['Tell + Q&A', 9, 'green']];
  var STORY_MIN = SP.sum(STORY.map(function (s) { return s[1]; }));
  if (TOUR * TOUR_MIN !== 30 || STORY_MIN !== 30) throw new Error('demo-story: data drifted');
  var tourRow = '<div class="spx-tl" id="spx-dm-tour">' + Array.apply(null, Array(TOUR)).map(function (x, i) {
    return '<i class="gray" style="width:' + (100 / TOUR) + '%">' + (i + 1) + '</i>';
  }).join('') + '</div>';
  var storyRow = '<div class="spx-tl" id="spx-dm-story">' + STORY.map(function (s, i) {
    return '<i class="' + s[2] + '" id="spx-dm-s' + i + '" style="width:' + (s[1] / STORY_MIN * 100) + '%">' + s[0] + '</i>';
  }).join('') + '</div>';
  S.push(SP.lesson({
    level: 'mid', id: 'demo-story', title: 'A Demo That Tells a Story', pillar: 'Demo', file: 'demo-story.md',
    tag: 'Show the <b>2–3 moments</b> that fix their pain, not every button: tell, show, tell.',
    code: [
      '# A Demo That Tells a Story',
      'Show their day getting better, not every button',
      '',
      '# The feature tour',
      '- 12 features in 30 minutes',
      '- Attention drops; little is remembered',
      '',
      '# Tell, show, tell',
      '- Tell: the pain you heard in discovery',
      '- Show: the 2–3 moments that fix it',
      '- Tell: what that is worth to them',
      '',
      '# Start with the end',
      '- Open on the finished result',
      '- Then show how they get there',
      '',
      '# Keep control',
      '- Use their data and their words',
      '- Rehearse; keep a backup recording',
      '- Pause for questions after each moment'
    ],
    html:
      I('spx-dm-tl', 30, 24, '<div class="hd">30-minute demo</div>' + tourRow + storyRow, { w: 740, cls: 'card gray spx-c hidden' }) +
      I('spx-dm-pn', 30, 112, '<span class="chip red">pain: typing 2,400 invoices</span><span class="chip red">pain: 96 reworks</span><span class="chip red">pain: month-end rush</span>', { w: 740, cls: 'row spx-chips hidden' }) +
      I('spx-dm-ch', 30, 154, '<div class="hd">Attention during the demo</div>' +
        '<svg class="spx-chart" viewBox="0 0 450 150" aria-hidden="true"><path class="spx-axis" d="M 8 6 L 8 142 L 446 142"/>' +
        '<path id="spx-dm-p0" class="spx-line spx-red" pathLength="1" d="M 10 18 C 120 34, 200 112, 440 132"/>' +
        '<path id="spx-dm-p1" class="spx-line spx-green" pathLength="1" d="M 10 18 L 50 26 C 80 52, 100 12, 130 22 C 180 50, 200 14, 240 26 C 290 56, 310 18, 350 30 L 440 26"/></svg>' +
        '<div class="spx-lr"><span>start</span><span>30 min</span></div>', { w: 470, cls: 'card gray spx-c hidden' }) +
      I('spx-dm-rc', 520, 154, '<div class="hd">What the buyer recalls</div>' +
        '<div class="field" id="spx-dm-r0"><i>feature tour</i><b>2 of 12</b></div>' +
        '<div class="field" id="spx-dm-r1"><i>story demo</i><b>3 of 3</b></div>', { w: 250, cls: 'card purple spx-c hidden' }) +
      I('spx-dm-end', 520, 262, '<div class="hd">Open on the result</div>All 2,400 invoices posted today ✓', { w: 250, cls: 'card green spx-c hidden' }) +
      I('spx-dm-kc', 30, 352, '<span class="chip blue">their data</span><span class="chip blue">backup recording</span><span class="chip blue">pause for questions</span>', { w: 740, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-dm-moral', 'Show the moments that matter to them'),
    steps: [
      { line: [0, 1], say: 'Rie’s team at Kitora gives the SE <b>30 minutes</b>. How should the demo use them?' },
      { line: [3, 4], say: 'The classic mistake: a <b>feature tour</b>. Twelve features, two and a half minutes each.' },
      { line: [5], say: 'Attention drops after the first few minutes. In this example the buyer remembers <b>2 of 12</b> features the next day.', wait: 3800 },
      { line: [7, 8], say: 'Instead: <b>tell, show, tell</b>. Open by telling back the pain heard in discovery: 3 minutes.' },
      { line: [9], say: 'Then <b>show</b> only three moments, each one fixing a pain Rie named: typing, rework, the month-end rush.', wait: 3800 },
      { line: [10], say: 'Close by telling what it is <b>worth</b>, and leave 5 minutes for questions. Still 30 minutes in total.' },
      { line: [12, 13, 14], say: '<b>Start with the end</b>: open on the finished result, all invoices posted, then show how they get there.' },
      { line: [16, 17, 18, 19], say: 'Keep control: use <b>their data</b>, rehearse, keep a backup recording, and pause after each moment.', wait: 3800 },
      { line: [9], say: 'Attention comes back at each moment, and the buyer remembers <b>all three</b>, because each one was theirs.' },
      { say: 'Show the <b>moments</b> that matter to them.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-dm-tl': [0], 'spx-dm-ch': [0], 'spx-dm-pn': [4], 'spx-dm-rc': [2], 'spx-dm-end': [6], 'spx-dm-kc': [7], 'spx-dm-moral': [9]
      }, k);
      if (k >= 1 && k < 3) a.rm('spx-dm-tour', 'spx-off'); else a.add('spx-dm-tour', 'spx-off');
      if (k >= 3) a.rm('spx-dm-story', 'spx-off'); else a.add('spx-dm-story', 'spx-off');
      var lit = [k >= 3, k >= 4, k >= 4, k >= 4, k >= 5];
      lit.forEach(function (on, i) { if (on) a.rm('spx-dm-s' + i, 'spx-dim'); else a.add('spx-dm-s' + i, 'spx-dim'); });
      if (k >= 2) a.add('spx-dm-p0', 'spx-drawn'); else a.rm('spx-dm-p0', 'spx-drawn');
      if (k >= 8) a.add('spx-dm-p1', 'spx-drawn'); else a.rm('spx-dm-p1', 'spx-drawn');
      if (k >= 3) a.add('spx-dm-p0', 'spx-faint'); else a.rm('spx-dm-p0', 'spx-faint');
      if (k >= 8) a.rm('spx-dm-r1', 'spx-dim'); else a.add('spx-dm-r1', 'spx-dim');
    }
  }));

  /* ======================= 6. Running a Proof of Concept ======================= */
  var DRIFT_W = 8, DRIFT_H = 15, DAYS = 10;
  var CRIT = [['Fields read correctly', 'target ≥ 95%', '97% ✓'], ['500 invoices posted', 'target < 60 min', '41 min ✓'], ['Works with their ERP test system', 'target: posts end to end', '']];
  var ACC_T = 95, ACC_R = 97, MIN_T = 60, MIN_R = 41;
  if (DRIFT_W * DRIFT_H !== 120 || !(ACC_R >= ACC_T) || !(MIN_R < MIN_T)) throw new Error('poc: data drifted');
  S.push(SP.lesson({
    level: 'mid', id: 'poc', title: 'Running a Proof of Concept', pillar: 'Proof', file: 'poc.md',
    tag: 'A PoC is a <b>small, timed test</b> with written success criteria, agreed before it starts.',
    code: [
      '# Proof of Concept (PoC)',
      'A small, timed test that answers one question',
      '',
      '# Without rules',
      '- No end date, no clear goal',
      '- The PoC drifts into free consulting',
      '',
      '# Agree before you start',
      '- Success criteria, written and measurable',
      '- A timebox: for example 2 weeks',
      '- Who joins, what data, which environment',
      '- What happens if it passes',
      '',
      '# Measure and report',
      '- Test each criterion, show the evidence',
      '- Report gaps honestly, with a plan',
      '',
      '# Close it',
      '- Passed → move to the proposal',
      '- Agreed in advance, so the decision is easy'
    ],
    html:
      I('spx-pc-card', 30, 24, '<div class="hd">PoC · invoice reading at Kitora</div>' +
        CRIT.map(function (c, i) {
          return '<div class="spx-cr" id="spx-pc-c' + i + '"><span>' + c[0] + '</span><em>' + c[1] + '</em><b id="spx-pc-r' + i + '"></b></div>';
        }).join(''), { w: 410, cls: 'card blue spx-c hidden' }) +
      I('spx-pc-dr', 460, 24, '<div class="hd">Without rules</div><div class="spx-bar spx-tall"><i class="red" id="spx-pc-df"></i></div>' +
        '<div class="spx-lr"><span>week 1</span><span>week 8 …</span></div><div class="spx-body">8 weeks × 15 h = <b>120 h</b> of SE time, and no decision</div>', { w: 310, cls: 'card red spx-c hidden' }) +
      I('spx-pc-tb', 30, 214, '<div class="hd">Timebox: 10 working days</div><div class="spx-days">' +
        Array.apply(null, Array(DAYS)).map(function (x, i) { return '<i id="spx-pc-d' + i + '">' + (i + 1) + '</i>'; }).join('') + '</div>', { w: 410, cls: 'card gray spx-c hidden' }) +
      I('spx-pc-who', 30, 300, '<span class="chip">Rie + 2 clerks</span><span class="chip">300 real invoices</span><span class="chip">ERP test system</span>', { w: 410, cls: 'row spx-chips hidden' }) +
      I('spx-pc-gate', 460, 196, '<div class="hd">Agreed in advance</div>If all three pass → proposal within a week', { w: 310, cls: 'card gray spx-c hidden' }) +
      I('spx-pc-fix', 460, 290, '<b>Gap:</b> one ERP field mapping missing. Fix in 2 days, then retest.', { w: 310, cls: 'spx-tip amber hidden' }) +
      I('spx-pc-go', 460, 344, '→ Proposal', { w: 310, cls: 'spx-verdict green hidden' }) +
      SP.moral('spx-pc-moral', 'Agree the finish line before you start'),
    steps: [
      { line: [0, 1], say: 'Kitora wants proof that the tool can read <b>their</b> invoices. A proof of concept answers that one question.' },
      { line: [3, 4, 5], say: 'Without rules a PoC drifts: no end date, no goal. 8 weeks × 15 hours = <b>120 hours</b> of free work, and still no decision.', wait: 4000 },
      { line: [7, 8], say: 'So agree first, in writing: three <b>measurable</b> success criteria, each with a target.' },
      { line: [9], say: 'A <b>timebox</b>: 10 working days. When it ends, the PoC ends.' },
      { line: [10, 11], say: 'Who joins, which data and which system, and <b>what happens if it passes</b>: a proposal within a week.', wait: 3800 },
      { line: [13, 14], say: 'Measure each criterion and show the evidence: <b>97%</b> of fields read (target 95%), 500 invoices in 41 minutes.', wait: 4000 },
      { line: [15], say: 'The ERP test finds a <b>gap</b>: one field mapping is missing. Report it honestly, with a fix plan.' },
      { line: [17, 18, 19], say: 'Fixed and retested on day 10. All three pass, and because the next step was <b>agreed in advance</b>, it moves to the proposal.', wait: 4000 },
      { say: 'Agree the <b>finish line</b> before you start.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pc-card': [0], 'spx-pc-dr': [1], 'spx-pc-tb': [3], 'spx-pc-who': [4], 'spx-pc-gate': [4], 'spx-pc-fix': [6], 'spx-pc-go': [7], 'spx-pc-moral': [8]
      }, k);
      a.css('spx-pc-df', 'width', k >= 1 ? '100%' : '0%');
      if (k >= 2) a.add('spx-pc-dr', 'spx-dim'); else a.rm('spx-pc-dr', 'spx-dim');
      [0, 1, 2].forEach(function (i) { if (k >= 2) a.rm('spx-pc-c' + i, 'spx-off'); else a.add('spx-pc-c' + i, 'spx-off'); });
      a.text('spx-pc-r0', k >= 5 ? CRIT[0][2] : '');
      a.text('spx-pc-r1', k >= 5 ? CRIT[1][2] : '');
      a.text('spx-pc-r2', k >= 7 ? 'retested ✓' : k >= 6 ? 'gap ⚠' : '');
      SP.tone(a, 'spx-pc-c0 spx-pc-c1', k >= 5 ? 'green' : null);
      SP.tone(a, 'spx-pc-c2', k >= 7 ? 'green' : k >= 6 ? 'amber' : null);
      var used = k >= 7 ? 10 : k >= 5 ? 8 : 0;
      for (var d = 0; d < DAYS; d++) { if (d < used) a.add('spx-pc-d' + d, 'spx-used'); else a.rm('spx-pc-d' + d, 'spx-used'); }
      SP.tone(a, 'spx-pc-gate', k >= 7 ? 'green' : 'gray');
      if (k >= 7) a.add('spx-pc-fix', 'spx-dim'); else a.rm('spx-pc-fix', 'spx-dim');
    }
  }));

  /* ======================= 7. Estimating Effort ======================= */
  var TASKS = [['Upload screen', 3, 5, 7], ['Field extraction', 4, 6, 14], ['ERP connector', 4, 7, 16], ['Approval flow', 2, 4, 6]];
  var PERT = TASKS.map(function (t) { return (t[1] + 4 * t[2] + t[3]) / 6; });
  var SUM_M = SP.sum(TASKS.map(function (t) { return t[2]; })), SUM_PERT = SP.sum(PERT);
  var EXTRA = [['Testing', 4], ['Project meetings', 2]], EXTRA_D = SP.sum(EXTRA.map(function (e) { return e[1]; }));
  var BASE = SUM_PERT + EXTRA_D, CONT = BASE * 0.1, TOTAL = BASE + CONT;
  var LOW = SP.sum(TASKS.map(function (t) { return t[1]; })) + EXTRA_D, HIGH = SP.sum(TASKS.map(function (t) { return t[3]; })) + EXTRA_D;
  var DAY_RATE = 80000, PRICE = TOTAL * DAY_RATE;
  if (PERT.join() !== '5,7,8,4' || SUM_M !== 22 || SUM_PERT !== 24 || BASE !== 30 || CONT !== 3 || TOTAL !== 33 ||
      LOW !== 19 || HIGH !== 49 || PRICE !== 2640000) throw new Error('estimate: data drifted');
  var esRow = function (id, cells, cls) {
    return '<div class="spx-er ' + (cls || '') + '" id="' + id + '">' + cells.map(function (c, j) {
      return '<span class="spx-e' + j + '">' + c + '</span>';
    }).join('') + '</div>';
  };
  S.push(SP.lesson({
    level: 'mid', id: 'estimate', title: 'Estimating Effort', pillar: 'Estimate', file: 'estimate.md',
    tag: 'Break the work down, use <b>three-point estimates</b>, add what people forget and give a range.',
    code: [
      '# Estimating Effort',
      'An estimate is a range with assumptions',
      '',
      '# Break it down',
      '- Split the work into tasks you can picture',
      '- Small tasks are easier to judge',
      '',
      '# Three-point estimate',
      '- O = optimistic, M = most likely, P = pessimistic',
      '- PERT expected = (O + 4M + P) ÷ 6',
      '',
      '# Add what people forget',
      '- Testing, reviews, meetings, deployment',
      '- Contingency for known risks',
      '',
      '# Write the assumptions',
      '- “Customer provides test data by week 2”',
      '- Each assumption is a risk if it is wrong',
      '',
      '# Present a range',
      '- Low and high, and what moves it'
    ],
    html:
      I('spx-es-tab', 30, 20, '<div class="hd">Estimate · person-days</div>' +
        esRow('spx-es-h', ['Task', 'O', 'M', 'P', 'PERT'], 'spx-eh') +
        TASKS.map(function (t, i) { return esRow('spx-es-t' + i, [t[0], t[1], t[2], t[3], PERT[i]]); }).join('') +
        esRow('spx-es-sub', ['Subtotal', '', SUM_M, '', SUM_PERT], 'spx-es') +
        EXTRA.map(function (e, i) { return esRow('spx-es-x' + i, [e[0], '', '', '', e[1]], 'spx-ex'); }).join('') +
        esRow('spx-es-ct', ['Contingency 10%', '', '', '', CONT], 'spx-ex') +
        esRow('spx-es-tot', ['Total', '', '', '', TOTAL], 'spx-es'), { w: 470, cls: 'card gray spx-c spx-es-tab hidden' }) +
      SP.av('spx-es-ae', 590, 24, 'AE', 'Ken', 'account exec', 'amber') +
      SP.bub('spx-es-bb', 530, 138, 240, 'amber', '“Can you just say a number? About a month?”') +
      I('spx-es-fm', 520, 216, '<div class="hd">PERT, one row</div>ERP: (4 + 4 × 7 + 16) ÷ 6 = <b>8</b>', { w: 250, cls: 'card blue spx-c hidden' }) +
      I('spx-es-as', 520, 20, '<div class="hd">Assumptions</div><div class="spx-body">• test data from Kitora by week 2<br>• ERP test system ready on day 1<br>• one approval level only</div>', { w: 250, cls: 'card amber spx-c hidden' }) +
      I('spx-es-rg', 30, 312, '<div class="spx-range"><i class="spx-rlo">19</i><div class="spx-bar"><i class="blue" style="left:0;width:100%"></i><em style="left:46.7%"></em></div><i class="spx-rhi">49</i></div>' +
        '<div class="spx-lr"><span>Expected <b>33</b> person-days · biggest driver: ERP connector</span><span>33 × ¥80,000 = <b>¥2,640,000</b></span></div>', { w: 740, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-es-moral', 'Give a range, with the assumptions behind it'),
    steps: [
      { line: [0, 1], say: 'Ken, the account exec, asks: “<b>About a month?</b>” A guess like that becomes a promise the moment it is said.' },
      { line: [3, 4, 5], say: 'First <b>break it down</b> into tasks you can picture: upload screen, field extraction, ERP connector, approvals.', wait: 3600 },
      { line: [7, 8], say: 'For each task give three numbers: <b>optimistic</b>, most likely and pessimistic, in person-days.' },
      { line: [9], say: '<b>PERT</b> weights the most likely four times: ERP = (4 + 28 + 16) ÷ 6 = 8 days.' },
      { line: [9], say: 'Most-likely values add up to 22, but PERT gives <b>24</b>: the long pessimistic tails pull it up.' },
      { line: [11, 12], say: 'Add what people forget: <b>testing</b> and meetings. 24 + 4 + 2 = 30 days.' },
      { line: [13], say: 'Add a <b>contingency</b> for known risks: 10% of 30 = 3. Expected total: 33 person-days.' },
      { line: [15, 16, 17], say: 'Write the <b>assumptions</b> down. If test data arrives late, the estimate is no longer true.' },
      { line: [19, 20], say: 'Present a <b>range</b>: 19 if all goes right, 49 if all goes wrong, expected 33. At ¥80,000 a day: ¥2,640,000.', wait: 4200 },
      { say: 'Give a <b>range</b>, with the assumptions behind it.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-es-tab': [1], 'spx-es-ae': [0, 7], 'spx-es-bb': [0, 3], 'spx-es-fm': [3, 7], 'spx-es-as': [7], 'spx-es-rg': [8], 'spx-es-moral': [9]
      }, k);
      var cols = ['spx-es-s1', 'spx-es-s2', 'spx-es-s3'];
      a.rm('spx-es-tab', cols.join(' '));
      if (k >= 2) a.add('spx-es-tab', 'spx-es-s1');
      if (k >= 3) a.add('spx-es-tab', 'spx-es-s2');
      ['spx-es-sub'].forEach(function (id) { if (k >= 4) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      ['spx-es-x0', 'spx-es-x1'].forEach(function (id) { if (k >= 5) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      ['spx-es-ct', 'spx-es-tot'].forEach(function (id) { if (k >= 6) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      SP.tone(a, 'spx-es-t2', k === 3 || k >= 8 ? 'blue' : null);
    }
  }));

  /* ======================= 8. Writing a Proposal ======================= */
  var SECS = ['Executive summary', 'Our understanding', 'Solution', 'Scope and assumptions', 'Plan and team', 'Price and terms', 'Next steps'];
  var READS = { cfo: [0, 5], it: [2, 3], usr: [1, 4] };
  if (SECS.length !== 7 || PRICE !== 2640000) throw new Error('proposal: data drifted');
  S.push(SP.lesson({
    level: 'mid', id: 'proposal', title: 'Writing a Proposal', pillar: 'Proposal', file: 'proposal.md',
    tag: 'Page one sells it; a clear <b>scope</b> protects both sides; every number must match.',
    code: [
      '# Writing a Proposal',
      'Many readers, little time: make page one count',
      '',
      '# The parts',
      '- 1. Executive summary: problem, solution, value, price',
      '- 2. Our understanding of your needs',
      '- 3. Solution and how it works',
      '- 4. Scope: in, out, assumptions',
      '- 5. Plan, team and milestones',
      '- 6. Price and terms',
      '- 7. Next steps',
      '',
      '# Who reads what',
      '- Budget holder: summary and price',
      '- IT: solution, security, scope',
      '- Users: understanding and plan',
      '',
      '# Scope protects both sides',
      '- “Out of scope” stops later surprises',
      '- Broken assumptions become change requests',
      '',
      '# Before sending',
      '- Use their words; check every number matches'
    ],
    html:
      I('spx-pp-doc', 30, 20, '<div class="hd">Proposal · Kitora Logistics</div>' +
        SECS.map(function (s, i) { return '<div class="spx-sec" id="spx-pp-s' + i + '"><b>' + (i + 1) + '</b>' + s + '</div>'; }).join(''), { w: 290, cls: 'card gray spx-c hidden' }) +
      SP.av('spx-pp-cfo', 650, 14, 'TO', 'Mr. Ono', 'CFO', 'amber') +
      SP.av('spx-pp-it', 650, 140, 'YE', 'Ms. Endo', 'IT lead', 'blue') +
      SP.av('spx-pp-usr', 650, 266, 'RT', 'Rie', 'finance lead', 'purple') +
      I('spx-pp-n0', 650, 112, 'reads 1 + 6', { w: 104, cls: 'spx-note amber hidden' }) +
      I('spx-pp-n1', 650, 238, 'reads 3 + 4', { w: 104, cls: 'spx-note blue hidden' }) +
      I('spx-pp-n2', 650, 364, 'reads 2 + 5', { w: 104, cls: 'spx-note purple hidden' }) +
      I('spx-pp-sc', 340, 20, '<div class="hd">Scope</div><div class="spx-body"><b>In:</b> upload, extraction, ERP connector, approvals<br><b>Out:</b> mobile app, moving old archives</div>' +
        '<div class="spx-body spx-as" id="spx-pp-as"><b>Assumes:</b> test data by week 2 → if late, a change request</div>', { w: 290, cls: 'card blue spx-c hidden' }) +
      I('spx-pp-mm', 340, 214, '<div class="hd">Number check</div><div class="field" id="spx-pp-m0"><i>summary, page 1</i><b id="spx-pp-mv">¥2,460,000</b></div>' +
        '<div class="field"><i>price, page 9</i><b>¥2,640,000</b></div>', { w: 290, cls: 'card red spx-c hidden' }) +
      SP.moral('spx-pp-moral', 'Write page one for the busiest reader'),
    steps: [
      { line: [0, 1], say: 'After the PoC, Kitora asks for a proposal. Three people will read it, and none of them has much <b>time</b>.' },
      { line: [3, 4], say: 'Page one is the <b>executive summary</b>: the problem, the solution, the value and the price, in half a page.' },
      { line: [5, 6, 7, 8, 9, 10], say: 'Then the rest, in a fixed order: understanding, solution, scope, plan, price and <b>next steps</b>.', wait: 3800 },
      { line: [12, 13], say: 'Mr. Ono, the CFO, holds the <b>budget</b>. He reads the summary and the price, and maybe nothing else.' },
      { line: [14], say: 'Ms. Endo in <b>IT</b> reads the solution and the scope: security, systems, who maintains it.' },
      { line: [15], say: 'Rie and her <b>users</b> read whether you understood them, and the plan: when does their work change?' },
      { line: [17, 18], say: 'The scope says what is <b>in</b> and what is <b>out</b>. “Out” stops surprises later, for both sides.' },
      { line: [19], say: 'Every <b>assumption</b> is written down. If one turns out wrong, it becomes a change request, not a fight.' },
      { line: [21, 22], say: 'Before sending, check every number. Page 1 says ¥2,460,000, page 9 says ¥2,640,000: a typo that costs <b>trust</b>. Fixed.', wait: 4200 },
      { say: 'Write page one for the <b>busiest reader</b>.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pp-doc': [0], 'spx-pp-cfo': [0], 'spx-pp-it': [0], 'spx-pp-usr': [0],
        'spx-pp-n0': [3], 'spx-pp-n1': [4], 'spx-pp-n2': [5], 'spx-pp-sc': [6], 'spx-pp-mm': [8], 'spx-pp-moral': [9]
      }, k);
      SECS.forEach(function (s, i) {
        var vis = k >= 2 || (k >= 1 && i === 0);
        if (vis) a.rm('spx-pp-s' + i, 'spx-off'); else a.add('spx-pp-s' + i, 'spx-off');
        SP.tone(a, 'spx-pp-s' + i, null);
      });
      var who = k === 3 ? ['cfo', 'amber'] : k === 4 ? ['it', 'blue'] : k === 5 ? ['usr', 'purple'] : null;
      a.rm('spx-pp-cfo spx-pp-it spx-pp-usr', 'glow');
      if (who) {
        READS[who[0]].forEach(function (i) { SP.tone(a, 'spx-pp-s' + i, who[1]); });
        a.add('spx-pp-' + who[0], 'glow');
      }
      if (k >= 7) a.rm('spx-pp-as', 'spx-off'); else a.add('spx-pp-as', 'spx-off');
      a.text('spx-pp-mv', '¥2,460,000'); SP.tone(a, 'spx-pp-mm', 'red');
      if (k >= 8) a.later(1600, function () { a.set('spx-pp-mv', '¥2,640,000'); SP.tone(a, 'spx-pp-mm', 'green'); });
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demo-story': {
      facts: [
        ['Tell-show-tell', 'Say what you will show and why, show it, then say what it means for them'],
        ['Discovery-led demo', 'A demo built from the pains found in discovery, not from the product menu'],
        ['“Wow” moment', 'The one screen that makes the value obvious; open or close with it'],
        ['Backup recording', 'A short screen recording to play if the live system or network fails'],
        ['Demo environment', 'A stable, reset-able system with realistic data, kept separate from production']
      ],
      pitfalls: [
        'Logging in, setting up and clicking through menus for the first ten minutes.',
        'Using “foo/bar” test data; realistic data in the customer’s terms helps them picture it.',
        'Answering a deep technical question for 15 minutes while the budget holder waits.'
      ],
      uses: [
        'First meetings: a short, outcome-first demo after a few discovery questions.',
        'Technical deep dives: separate sessions for IT and security with their own agenda.',
        'Recorded demos sent to stakeholders who missed the meeting.'
      ],
      interview: [
        { q: 'How do you prepare a demo for a new customer?', a: 'Pick the two or three pains from discovery, build a short story around them with realistic data, open with the result, rehearse, and prepare a backup recording.' },
        { q: 'The demo breaks live. What do you do?', a: 'Stay calm, say so plainly, switch to the backup recording or screenshots, and offer to show it live again later. How you handle it also shows how you will support them.' }
      ]
    },
    'poc': {
      facts: [
        ['Proof of concept (PoC)', 'A short, limited test that proves one or a few key technical points'],
        ['Pilot', 'A wider trial with real users in real work, usually after a PoC or instead of one'],
        ['Success criteria', 'Measurable targets agreed in writing before the PoC starts'],
        ['Timebox', 'A fixed end date; the work ends then, finished or not'],
        ['Paid PoC', 'A PoC the customer pays for, which also shows they are serious']
      ],
      pitfalls: [
        'Starting without written success criteria, so the result can always be argued.',
        'Letting the PoC grow into a free project with new requests every week.',
        'Hiding a failed test; customers trust vendors who report gaps with a plan.'
      ],
      uses: [
        'Proving accuracy, speed or integration with the customer’s own data and systems.',
        'Letting the customer’s engineers try the product hands-on before they agree.',
        'Giving the champion evidence to put in the approval request.'
      ],
      interview: [
        { q: 'What do you agree before a PoC starts?', a: 'The question it answers, measurable success criteria, a timebox, who takes part, which data and environment, and what happens next if it passes.' },
        { q: 'A PoC criterion fails. What now?', a: 'Report it with the evidence, find the cause, propose a fix and a retest date, and check with the customer whether the criterion or the plan should change.' }
      ]
    },
    'estimate': {
      facts: [
        ['Person-day', 'One person working one day; the usual unit for services estimates'],
        ['Three-point estimate', 'Optimistic, most likely and pessimistic values for each task'],
        ['PERT', 'Expected = (O + 4M + P) ÷ 6; from a 1950s project planning method'],
        ['Contingency', 'Extra effort set aside for known risks; not a hidden profit margin'],
        ['Work breakdown structure (WBS)', 'The tree of deliverables and tasks the estimate is built from']
      ],
      pitfalls: [
        'Giving a single number in a meeting before breaking the work down.',
        'Forgetting testing, reviews, meetings, deployment and handover.',
        'Estimating for the best engineer on the team, while someone else does the work.'
      ],
      uses: [
        'Fixed-price quotes and time-and-materials budgets both start from the estimate.',
        'The assumptions list goes into the proposal and the contract.',
        'After the project, actuals are compared with the estimate to improve the next one.'
      ],
      interview: [
        { q: 'How do you estimate a project you have not done before?', a: 'Break it into tasks, use three-point estimates, compare with similar past work, add testing and project overhead, add contingency for known risks, write assumptions, and give a range.' },
        { q: 'Sales asks you to cut your estimate to win the deal. What do you do?', a: 'Offer to cut scope or change assumptions, not just the number. Show what drives the effort, so the decision is made openly.' }
      ]
    },
    'proposal': {
      facts: [
        ['Executive summary', 'Half a page: the problem, the solution, the value, the price and the next step'],
        ['Statement of work (SOW)', 'The contract document that describes the work, deliverables and acceptance'],
        ['Out of scope', 'A clear list of what is not included, to prevent misunderstandings'],
        ['Change request', 'A formal way to add or change scope, with its own estimate and approval'],
        ['Validity period', 'How long the quoted price and terms stay valid']
      ],
      pitfalls: [
        'Pages about the vendor’s history before any word about the customer’s problem.',
        'Numbers that differ between the summary, the plan and the price table.',
        'Copying a past proposal and leaving another customer’s name inside.'
      ],
      uses: [
        'The customer’s champion forwards the summary to decision makers.',
        'The scope section later becomes the statement of work.',
        'The assumptions list is used to judge change requests during delivery.'
      ],
      interview: [
        { q: 'What goes into an executive summary?', a: 'The customer’s problem in their words, the proposed solution, the value with numbers, the price and the next step, in about half a page.' },
        { q: 'Why list what is out of scope?', a: 'Because people fill gaps with their own hopes. Writing what is out prevents disputes and makes later change requests fair.' }
      ]
    }
  });
})();
