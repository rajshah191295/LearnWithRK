/* Non-profits & NGOs track: Intermediate lessons (level 'mid'): measuring impact (outputs vs outcomes,
 * a worked example), the fundraising funnel and donor CRM, volunteer management, and a sample
 * architecture of a non-profit's systems. Uses the stage kit window.TNONPROFITS from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, with checks.
 * Every class and id starts with tnonprofits-. People, organisations and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Outputs vs outcomes: measuring impact ======================= */
  (function () {
    var st = K.stage('tnonprofits-m1-');
    var I = st.I;
    var nt = K.notes('impact-measurement', [
      ['h1', '# Outputs vs Outcomes: Measuring Impact'],
      ['case', 'Komorebi Next Step (fictional): job training, ages 18–24'],
      ['', ''],
      ['h2', '# Outputs: what we did'],
      ['o1', '- 160 of 200 finished the course · 9,600 training hours'],
      ['', ''],
      ['h3', '# Outcomes: what changed'],
      ['o2', '- 96 of 160 in a job 6 months later (60%)'],
      ['', ''],
      ['h4', '# What would have happened anyway?'],
      ['cmp', '- Similar group on the waiting list: 35% found work'],
      ['att', '- 160 × 35% = 56 anyway → 40 extra jobs'],
      ['', ''],
      ['h5', '# Cost per result'],
      ['cpr', 'Per finisher ¥150,000 · per job ¥250,000 · per extra job ¥600,000'],
      ['', ''],
      ['h6', '# Report honestly'],
      ['hon', 'Show the comparison and its limits, not just the best number'],
      ['', ''],
      ['take', '→ Count outcomes, and subtract what would have happened anyway']
    ]);
    var BUDGET = 24000000, ENROL = 200, DONE = 160, HOURS_EACH = 60, HOURS = DONE * HOURS_EACH;
    var JOBS = 96, BASE_RATE = 0.35, ANYWAY = Math.round(DONE * BASE_RATE), EXTRA = JOBS - ANYWAY;
    var PER_DONE = BUDGET / DONE, PER_JOB = BUDGET / JOBS, PER_EXTRA = BUDGET / EXTRA;
    if (DONE / ENROL !== 0.8 || HOURS !== 9600 || JOBS / DONE !== 0.6 || ANYWAY !== 56 || EXTRA !== 40 ||
      PER_DONE !== 150000 || PER_JOB !== 250000 || PER_EXTRA !== 600000) throw new Error('impact-measurement: data');
    var X0 = 190, SC = 2, RY = function (k) { return 66 + k * 54; };
    var ROW = [['Enrolled', ENROL, 'gray'], ['Finished (output)', DONE, 'blue'], ['In a job (outcome)', JOBS, 'amber']];
    var note = function (a, title, lines, tone) { st.text(a, 'note', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'note', tone || 'gray'); };
    var rows = function (k) { return range(k).map(function (j) { return 'l' + j + ' r' + j; }).join(' '); };
    S.push(K.lesson({
      level: 'mid', id: 'impact-measurement', title: 'Outputs vs Outcomes: Measuring Impact', pillar: 'Impact',
      tag: 'Outputs count what you did; <b>outcomes</b> show what changed, after you subtract what would have happened anyway.',
      nt: nt, st: st,
      html:
        I('cap', 20, 28, f('Komorebi Next Step (fictional) · job training for ages 18–24 · budget {0}', M(BUDGET)), { w: 560, cls: 'tnonprofits-cap' }) +
        ROW.map(function (r, k) {
          return I('l' + k, 20, RY(k), r[0], { w: X0 - 30, h: 40, cls: 'tnonprofits-blab' }) +
            I('r' + k, X0, RY(k), '<span>' + r[1] + '</span>', { w: r[1] * SC, h: 40, cls: 'tnonprofits-bar ' + r[2] });
        }).join('') +
        I('ghost', X0, RY(2), '<span>' + f('{0} anyway', ANYWAY) + '</span>', { w: ANYWAY * SC, h: 40, cls: 'tnonprofits-bar tnonprofits-ghost' }) +
        I('extra', X0 + ANYWAY * SC, RY(2), '<span>' + f('+{0}', EXTRA) + '</span>', { w: EXTRA * SC, h: 40, cls: 'tnonprofits-bar green' }) +
        I('xlab', X0 + JOBS * SC + 10, RY(2) + 2, f('<b>{0} extra jobs</b> because of the programme', EXTRA), { w: 180, cls: 'tnonprofits-sub' }) +
        I('q', X0 + JOBS * SC + 10, RY(2) + 2, '96 jobs thanks to us?', { w: 180, cls: 'tnonprofits-tag red' }) +
        I('note', 20, 238, '', { w: 560, cls: 'card gray tnonprofits-side' }) +
        I('t0', 600, 60, K.tile('Cost per finisher', yen(PER_DONE), 'Output'), { w: 180, cls: 'tnonprofits-tile blue' }) +
        I('t1', 600, 146, K.tile('Cost per job', yen(PER_JOB), 'Outcome'), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('t2', 600, 232, K.tile('Cost per extra job', yen(PER_EXTRA), 'Impact you caused'), { w: 180, cls: 'tnonprofits-tile green' }) +
        K.moral(st, 'Count outcomes, and subtract what would have happened anyway'),
      steps: [
        { l: ['h1', 'case'], on: 'cap note ' + rows(1), say: f('Komorebi’s job programme has a budget of {0} and <b>{1} young people</b> enrolled. Did it work?', M(BUDGET), ENROL), set: function (a) {
          note(a, 'The funder asks', ['“What did our money achieve?”', 'Two kinds of answer: outputs and outcomes.']);
        } },
        { l: ['h2', 'o1'], on: 'cap note ' + rows(2), say: f('<b>Outputs</b> count what was delivered: {0} of {1} finished ({2}) and {3} training hours were given.', DONE, ENROL, pct(DONE / ENROL), n(HOURS)), set: function (a) {
          note(a, 'Outputs: what we did', [f('{0} finishers × {1} hours = <b>{2} hours</b>', DONE, HOURS_EACH, n(HOURS)), 'Easy to count, fully in our control.'], 'blue');
        }, wait: 4000 },
        { l: ['h3', 'o2'], on: 'cap note ' + rows(3), say: f('<b>Outcomes</b> show what changed: {0} of the {1} finishers had a job six months later, {2}.', JOBS, DONE, pct(JOBS / DONE)), set: function (a) {
          note(a, 'Outcomes: what changed', ['Measured by a follow-up call at 6 months.', 'Harder to count, and only partly in our control.'], 'amber');
        } },
        { l: ['h4'], on: 'cap note q ' + rows(3), say: 'Tempting headline: “96 jobs thanks to us!” But some of them would have found work <b>anyway</b>.', set: function (a) {
          note(a, 'The trap', ['The job market was good this year.', 'Motivated people sign up, and motivated people find jobs.'], 'red');
        } },
        { l: ['cmp'], on: 'cap note ghost xlab ' + rows(3), say: f('A similar group on the <b>waiting list</b> found work at {0}. For {1} people that is {2} jobs anyway.', pct(BASE_RATE), DONE, ANYWAY), set: function (a) {
          st.text(a, 'xlab', f('{0} would have found work anyway', ANYWAY));
          note(a, 'Comparison group', [f('Waiting list: {0} found work in 6 months.', pct(BASE_RATE)), f('{0} × {1} = <b>{2}</b>', DONE, pct(BASE_RATE), ANYWAY)]);
        }, wait: 4200 },
        { l: ['att'], on: 'cap note ghost extra xlab ' + rows(3), say: f('So the programme caused about <b>{0} extra jobs</b>: {1} − {2}. That is its real <b>impact</b>.', EXTRA, JOBS, ANYWAY), set: function (a) {
          note(a, 'Attribution', [f('{0} jobs − {1} anyway = <b>{2} extra</b>', JOBS, ANYWAY, EXTRA), 'This is the change the programme caused.'], 'green');
        }, wait: 4200 },
        { l: ['h5', 'cpr'], on: 'cap note ghost extra xlab t0 t1 t2 ' + rows(3), say: f('Divide the budget by each result: {0} per finisher, {1} per job, <b>{2} per extra job</b>.', yen(PER_DONE), yen(PER_JOB), yen(PER_EXTRA)), set: function (a) {
          note(a, 'Same money, three prices', [f('{0} ÷ {1} · ÷ {2} · ÷ {3}', M(BUDGET), DONE, JOBS, EXTRA), 'Compare programmes on the same measure.'], 'green');
        }, wait: 4400 },
        { l: ['h6', 'hon'], on: 'cap note ghost extra xlab t0 t1 t2 ' + rows(3), say: 'A good report shows all three numbers and says what is <b>uncertain</b>: the waiting list may not be a perfect match.', set: function (a) {
          note(a, 'Report honestly', ['Outputs, outcomes and the comparison.', 'Limits: small group, follow-up by phone, one year only.'], 'purple');
        }, wait: 4000 },
        { l: ['take'], on: 'cap note ghost extra xlab t0 t1 t2 moral ' + rows(3), say: 'Outputs prove you were busy. <b>Outcomes</b>, minus what would have happened anyway, prove you made a difference.', set: function (a) {
          note(a, 'Plan it from day one', ['Record a baseline at enrolment.', 'Book the follow-up before the course ends.'], 'purple');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'impact-measurement': {
        facts: [['Output', 'What the programme delivers: people trained, hours, sessions.'],
          ['Outcome', 'The change for participants: a job, a skill, better health.'],
          ['Counterfactual', 'What would have happened without the programme; estimated with a comparison group.'],
          ['Attribution', 'The part of the outcome the programme caused: outcome minus the counterfactual.'],
          ['Cost per outcome', 'Programme cost ÷ outcomes; a fair way to compare programmes of different sizes.']],
        pitfalls: ['Reporting outputs as if they were outcomes (“160 trained” is not “160 helped”).',
          'Claiming every outcome as your own, with no comparison.',
          'Only following up the people who are easy to reach, which makes results look better.'],
        uses: ['Grant and contract reports.', 'Choosing which programme to grow or close.',
          'Outcome-based contracts, where payment depends on results.'],
        interview: [{ q: 'A programme says 60% of its trainees found jobs. What do you ask next?',
          a: 'Compared to what? I would ask what share of similar people found jobs without the programme, how the follow-up was done, how many people were not reached, and the cost per extra job.' }]
      }
    });
  })();

  /* ======================= 2. The fundraising funnel and donor CRM ======================= */
  (function () {
    var st = K.stage('tnonprofits-m2-');
    var I = st.I;
    var nt = K.notes('fundraising-funnel', [
      ['h1', '# The Fundraising Funnel'],
      ['camp', 'Year-end appeal: letters, email, social media'],
      ['', ''],
      ['h2', '# Stages'],
      ['s1', '- Reached → visited the page → first gift'],
      ['s2', '- First gift → second gift → monthly donor'],
      ['', ''],
      ['h3', '# Thank and keep'],
      ['thx', '- Thank within 48 hours; send the receipt'],
      ['ret', '- Retention: who gives again within 12 months'],
      ['', ''],
      ['h4', '# Lifetime value'],
      ['ltv', 'Yearly giving ÷ (1 − retention rate)'],
      ['', ''],
      ['h5', '# The donor record (CRM)'],
      ['crm', 'Gifts, consent, interests, contact history'],
      ['', ''],
      ['take', '→ Keeping a donor costs less than finding one']
    ]);
    /* [stage, people, tone] */
    var F = [['Reached', 50000, 'gray'], ['Visited the page', 2500, 'blue'], ['First gift', 500, 'green'], ['Second gift', 200, 'amber'], ['Monthly donor', 50, 'purple']];
    var RATE = F.slice(1).map(function (s, k) { return s[1] / F[k][1]; });
    var GIFT = 5000, RAISED = F[2][1] * GIFT, COST = 1500000, PER_DONOR = COST / F[2][1];
    var MONTHLY = 2000, YEAR_M = MONTHLY * 12, RET_ONE = 0.4, RET_M = 0.85;
    var LTV_ONE = Math.round(GIFT / (1 - RET_ONE)), LTV_M = Math.round(YEAR_M / (1 - RET_M));
    if (RATE.join() !== '0.05,0.2,0.4,0.25' || RAISED !== 2500000 || PER_DONOR !== 3000 || RATE[2] !== RET_ONE ||
      LTV_ONE !== 8333 || LTV_M !== 160000) throw new Error('fundraising-funnel: data');
    var FW = [420, 350, 280, 210, 150], FY = function (k) { return 58 + k * 58; };
    var bars = function (k) { return range(k).map(function (j) { return 'f' + j + (j ? ' rt' + j : ''); }).join(' '); };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var REC = [['Name', 'Hana Mori (fictional)'], ['First gift', '20 Dec · ¥5,000'], ['Gifts', '3 · ¥13,000 total'], ['Interest', 'Tutoring'],
      ['Email', 'Yes, opted in'], ['Phone', 'No calls'], ['Receipt', 'Sent 21 Dec']];
    S.push(K.lesson({
      level: 'mid', id: 'fundraising-funnel', title: 'The Fundraising Funnel and Donor CRM', pillar: 'Fundraising',
      tag: 'Most of the money comes from donors who <b>give again</b>: the funnel does not end at the first gift.',
      nt: nt, st: st,
      html:
        I('cap', 20, 28, 'Komorebi year-end appeal (fictional) · bars not to scale', { w: 520, cls: 'tnonprofits-cap' }) +
        F.map(function (s, k) {
          return I('f' + k, 120, FY(k), '<span>' + s[0] + ' · ' + n(s[1]) + '</span>', { w: FW[k], h: 44, cls: 'tnonprofits-bar ' + s[2] }) +
            (k ? I('rt' + k, 20, FY(k) - 14, '↓ ' + pct(RATE[k - 1]), { w: 86, cls: 'tnonprofits-tag ' + s[2] }) : '');
        }).join('') +
        I('side', 570, 56, '', { w: 210, cls: 'card gray tnonprofits-side' }) +
        I('t0', 360, 168, K.tile('Cost to win a donor', yen(PER_DONOR), f('first gift {0}', yen(GIFT))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('l0', 570, 60, K.tile('One-off donor', yen(LTV_ONE), f('{0} ÷ (1 − {1})', yen(GIFT), pct(RET_ONE))), { w: 210, cls: 'tnonprofits-tile amber' }) +
        I('l1', 570, 160, K.tile('Monthly donor', yen(LTV_M), f('{0} ÷ (1 − {1})', yen(YEAR_M), pct(RET_M))), { w: 210, cls: 'tnonprofits-tile purple' }) +
        I('ltvcap', 570, 262, 'Lifetime value: what a donor gives over all the years they stay', { w: 210, cls: 'tnonprofits-sub' }) +
        I('rec', 570, 50, hd('Donor record') + '<div class="tnonprofits-rec">' + REC.map(function (r) {
          return '<div class="tnonprofits-fld"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
        }).join('') + '</div>', { w: 210, cls: 'card blue tnonprofits-card' }) +
        K.moral(st, 'Keeping a donor costs less than finding one'),
      steps: [
        { l: ['h1', 'camp'], on: 'cap side ' + bars(1), say: f('The year-end appeal <b>reaches</b> {0} people by letter, email and social media.', n(F[0][1])), set: function (a) {
          side(a, 'Year-end appeal', ['December is the peak month for giving.', 'One clear story: a child, a need, a gift.']);
        } },
        { l: ['h2', 's1'], on: 'cap side ' + bars(2), say: f('{0} of them visit the donation page: <b>{1}</b> of the people reached.', n(F[1][1]), pct(RATE[0])), set: function (a) {
          side(a, 'The donation page', ['Short form, few clicks.', 'Suggested amounts linked to results.']);
        } },
        { l: ['s1'], on: 'cap side t0 ' + bars(3), say: f('{0} make a <b>first gift</b> of {1} on average: {2}. The appeal cost {3}, so each new donor cost {4}.', n(F[2][1]), yen(GIFT), M(RAISED), M(COST), yen(PER_DONOR)), set: function (a) {
          side(a, 'First gift', [f('{0} × {1} = <b>{2}</b>', n(F[2][1]), yen(GIFT), M(RAISED)), 'The first gift barely pays for finding the donor.']);
        }, wait: 4400 },
        { l: ['h3', 'thx'], on: 'cap side t0 ' + bars(3), say: 'The CRM sends a <b>thank-you within 48 hours</b> and the tax receipt. Fast, personal thanks is the cheapest way to get a second gift.', set: function (a) {
          side(a, 'Thank and report back', ['Thank-you within 48 hours.', 'Receipt for the donor’s tax return.', 'Three months later: what the gift did.']);
          a.send(st.id('side'), st.id('f2'), '✉ thank you', 'tnonprofits-pk');
        }, wait: 4000 },
        { l: ['s2', 'ret'], on: 'cap side ' + bars(4), say: f('Only {0} give a <b>second gift</b> within a year: {1} retention. This is the step most organisations lose.', F[3][1], pct(RATE[2])), set: function (a) {
          side(a, 'Retention', [f('{0} of {1} gave again = <b>{2}</b>', F[3][1], F[2][1], pct(RATE[2])), 'Watch it every month, by campaign.']);
        }, wait: 4000 },
        { l: ['s2'], on: 'cap side ' + bars(5), say: f('{0} become <b>monthly donors</b> at {1} a month. Small gifts, but steady and unrestricted.', F[4][1], yen(MONTHLY)), set: function (a) {
          side(a, 'Monthly giving', [f('{0} × 12 = <b>{1}</b> a year each', yen(MONTHLY), yen(YEAR_M)), 'Paid automatically until they stop.']);
        } },
        { l: ['h4', 'ltv'], on: 'cap l0 l1 ltvcap ' + bars(5), say: f('<b>Lifetime value</b> = yearly giving ÷ (1 − retention). A monthly donor is worth {0}, about {1} times a one-off donor.', yen(LTV_M), Math.round(LTV_M / LTV_ONE)), wait: 4400 },
        { l: ['h5', 'crm'], on: 'cap rec ' + bars(5), say: 'The <b>donor record</b> in the CRM holds gifts, consent and interests, so every message fits the person and respects their choices.', set: function (a) {
          a.flash(st.id('rec'));
        }, wait: 4000 },
        { l: ['take'], on: 'cap l0 l1 ltvcap moral ' + bars(5), say: 'Spend on <b>keeping</b> donors, not only on finding new ones: thanks, reports and an easy way to give monthly.' }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fundraising-funnel': {
        facts: [['Donor retention rate', 'Share of last year’s donors who give again this year.'],
          ['Cost per donor acquired', 'Campaign cost ÷ new donors.'],
          ['Lifetime value (LTV)', 'Expected total giving from one donor; roughly yearly giving ÷ (1 − retention).'],
          ['Regular (monthly) giving', 'An automatic gift each month; predictable, usually unrestricted income.'],
          ['Donor CRM', 'The system of record for donors: gifts, consent, preferences, receipts, contact history.']],
        pitfalls: ['Judging a campaign only by money raised on the first gift.',
          'Slow or generic thank-yous, so first-time donors never hear what their gift did.',
          'Mailing or calling people who did not consent, or ignoring a “no calls” flag.'],
        uses: ['Planning the year-end appeal and its follow-up.', 'Moving one-off donors to monthly giving.',
          'Board KPIs: retention, cost per ¥ raised, number of monthly donors.'],
        interview: [{ q: 'Why can a campaign that loses money on first gifts still be a good investment?',
          a: 'Because value comes from later gifts. If a new donor costs ¥3,000 and gives ¥5,000 once, the margin is thin, but if 40% give again and some become monthly donors, lifetime value is far higher than the cost of finding them.' }]
      }
    });
  })();

  /* ======================= 3. Managing volunteers ======================= */
  (function () {
    var st = K.stage('tnonprofits-m3-');
    var I = st.I;
    var nt = K.notes('volunteer-management', [
      ['h1', '# Managing Volunteers'],
      ['life', 'Recruit → screen → train → first shift → keep'],
      ['', ''],
      ['h2', '# The pipeline'],
      ['p1', '- 200 sign-ups, 140 come to the orientation'],
      ['p2', '- Screening and training for work with children'],
      ['p3', '- First shift within two weeks, or they drift away'],
      ['', ''],
      ['h3', '# Scheduling'],
      ['sch', '- A weekly roster: spot gaps early, fill from a standby list'],
      ['', ''],
      ['h4', '# Value and cost'],
      ['val', '- 70 active × 8 hours = 560 hours a month'],
      ['cost', '- A paid coordinator makes it work'],
      ['', ''],
      ['take', '→ Volunteers give time; you give support, thanks and a clear role']
    ]);
    var P = [['Sign-ups', 200, 'gray'], ['Orientation', 140, 'blue'], ['Screened and trained', 120, 'purple'], ['First shift', 90, 'amber'], ['Active at 3 months', 70, 'green']];
    var ACTIVE = P[4][1], HRS = 8, MONTH_H = ACTIVE * HRS, RATE = 1200, VAL_M = MONTH_H * RATE, VAL_Y = VAL_M * 12, COORD = 4800000;
    var NEED = 6, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var FILLED = [6, 5, 6, 6, 4, 6, 6, 6, 3, 5];
    var GAPS = sum(FILLED.map(function (v) { return NEED - v; }));
    if (MONTH_H !== 560 || VAL_M !== 672000 || VAL_Y !== 8064000 || GAPS !== 7 || FILLED.length !== DAYS.length * 2) throw new Error('volunteer-management: data');
    var NX = function (k) { return 16 + k * 156; };
    var nodes = function (k) { return range(k).map(function (j) { return 'n' + j + (j ? ' w' + (j - 1) : ''); }).join(' '); };
    var grid = function (fill) {
      var h = '<div class="tnonprofits-grid" style="grid-template-columns: 70px repeat(5, 1fr)"><span class="tnonprofits-gh"></span>' +
        DAYS.map(function (d) { return '<span class="tnonprofits-gh">' + d + '</span>'; }).join('');
      ['15:00', '17:00'].forEach(function (t, r) {
        h += '<span class="tnonprofits-gh">' + t + '</span>';
        DAYS.forEach(function (d, k) {
          var v = fill[k * 2 + r];
          h += '<span class="' + (v >= NEED ? 'tnonprofits-yes' : 'tnonprofits-no') + '">' + v + '/' + NEED + '</span>';
        });
      });
      return h + '</div>';
    };
    var FULL = FILLED.map(function () { return NEED; });
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push(K.lesson({
      level: 'mid', id: 'volunteer-management', title: 'Managing Volunteers', pillar: 'People',
      tag: 'Volunteers are not free: a clear <b>pipeline</b>, a roster and a coordinator turn sign-ups into steady help.',
      nt: nt, st: st,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + 138) + ' 92 L ' + (NX(k + 1) - 3) + ' 92', {}); }).join('')) +
        P.map(function (p, k) { return I('n' + k, NX(k), 56, K.node(p[0], n(p[1])), { w: 136, h: 72, cls: 'tnonprofits-node ' + p[2] }); }).join('') +
        I('note', 16, 146, '', { w: 768, cls: 'tnonprofits-tag gray' }) +
        I('ros', 16, 196, hd('Tutor roster · need 6 per session') + '<div id="tnonprofits-m3-g"></div>', { w: 470, cls: 'card gray tnonprofits-card' }) +
        I('t0', 510, 196, K.tile('Volunteer hours', f('{0} h', MONTH_H), f('{0} active × {1} h a month', ACTIVE, HRS)), { w: 130, cls: 'tnonprofits-tile green' }) +
        I('t1', 650, 196, K.tile('Value of time', M(VAL_Y), f('a year at {0}/h (example rate)', yen(RATE))), { w: 134, cls: 'tnonprofits-tile blue' }) +
        I('t2', 510, 300, K.tile('Coordinator', M(COORD), 'a year: the cost that makes it work'), { w: 274, cls: 'tnonprofits-tile amber' }) +
        K.moral(st, 'Volunteers give time; you give support, thanks and a clear role'),
      reset: function (a) {
        st.mark(a, range(5).map(function (k) { return 'n' + k; }).join(' '), '', 'tnonprofits-on');
        a.text(st.id('g'), grid(FILLED)); st.tone(a, 'ros', 'gray');
      },
      steps: [
        { l: ['h1', 'life'], on: 'note ' + nodes(1), say: f('After a TV feature, <b>{0} people</b> sign up to tutor at Komorebi. That is the easy part.', P[0][1]), set: function (a) {
          note(a, 'A sign-up is a promise, not yet a volunteer.'); st.mark(a, 'n0', 'n0', 'tnonprofits-on');
        } },
        { l: ['h2', 'p1'], on: 'note ' + nodes(2), say: f('{0} come to the <b>orientation</b>, where they learn the mission, the rules and what a session looks like.', P[1][1]), set: function (a) {
          note(a, 'Explain the role honestly: time, tasks, what support they get.'); st.mark(a, 'n0 n1', 'n1', 'tnonprofits-on');
        } },
        { l: ['p2'], on: 'note ' + nodes(3), say: f('Working with children needs <b>screening</b>: an interview, references and a signed code of conduct. Then training. {0} remain.', P[2][1]), set: function (a) {
          note(a, 'Safeguarding first: screen and train before anyone meets a child.'); st.mark(a, 'n0 n2', 'n2', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['p3'], on: 'note ' + nodes(4), say: f('Give a <b>first shift</b> fast. {0} start within two weeks; people who wait longer often never come.', P[3][1]), set: function (a) {
          note(a, 'Speed matters: the longer the wait, the bigger the drop.'); st.mark(a, 'n0 n3', 'n3', 'tnonprofits-on');
        } },
        { l: ['p3'], on: 'note ' + nodes(5), say: f('After three months, <b>{0} are active</b>: {1} of the sign-ups. Watch where people drop, like a sales funnel.', ACTIVE, pct(ACTIVE / P[0][1])), set: function (a) {
          note(a, 'Biggest drops: before orientation and before the first shift.'); st.mark(a, 'n0 n4', 'n4', 'tnonprofits-on');
        } },
        { l: ['h3', 'sch'], on: 'note ros ' + nodes(5), say: f('The weekly <b>roster</b> shows each session needs {0} tutors. This week there are {1} gaps.', NEED, GAPS), set: function (a) {
          note(a, 'Red cells: sessions that will be short of tutors.'); st.tone(a, 'ros', 'red');
        } },
        { l: ['sch'], on: 'note ros ' + nodes(5), say: 'The coordinator asks a <b>standby list</b>, matched by availability and subject. Every session is now covered.', set: function (a) {
          note(a, 'Keep availability and skills in the volunteer record.'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        } },
        { l: ['h4', 'val', 'cost'], on: 'note ros t0 t1 t2 ' + nodes(5), say: f('{0} hours a month is worth about <b>{1}</b> a year at an example rate. It needs a coordinator costing {2}.', MONTH_H, M(VAL_Y), M(COORD)), set: function (a) {
          note(a, 'Report volunteer hours: funders and the board want to see them.'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        }, wait: 4400 },
        { l: ['take'], on: 'note ros t0 t1 t2 moral ' + nodes(5), say: 'Volunteers stay when the role is clear, the first shift comes fast and someone <b>thanks</b> them.', set: function (a) {
          note(a, 'Recognition: a thank-you, a certificate, a story about their impact.'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'volunteer-management': {
        facts: [['Volunteer lifecycle', 'Recruit, screen, onboard, schedule, support and recognise, then thank them when they leave.'],
          ['Safeguarding', 'Policies and checks that protect children and vulnerable adults from harm.'],
          ['Volunteer retention', 'Share of volunteers still active after a set time, e.g. 3 or 12 months.'],
          ['Standby list', 'Trained volunteers willing to fill gaps at short notice.'],
          ['Value of volunteer time', 'Hours × an hourly rate; an estimate for reports, not cash.']],
        pitfalls: ['Treating volunteers as free labour, with no coordinator, training or thanks.',
          'Letting new sign-ups wait weeks for a first shift.',
          'Skipping screening because the person is a friend of a staff member.'],
        uses: ['Weekly rosters for tutoring, food banks and events.', 'Reporting volunteer hours to funders and the board.',
          'Corporate volunteering days arranged with companies.'],
        interview: [{ q: 'Half of the people who sign up never volunteer. What would you change?',
          a: 'Look at where they drop out. Usually it is the wait: I would run orientations more often, shorten the time to the first shift, give each new person a buddy, and send a reminder and a thank-you after the first session.' }]
      }
    });
  })();

  /* ======================= 4. The non-profit tech stack ======================= */
  (function () {
    var st = K.stage('tnonprofits-m4-');
    var I = st.I;
    var nt = K.notes('nonprofit-stack', [
      ['h1', '# Systems and Data in a Non-profit'],
      ['few', 'A few systems, clear flows, one owner each'],
      ['', ''],
      ['h2', '# Money in'],
      ['web', '- Website and donation form → payment provider'],
      ['crm', '- Donor CRM: gifts, receipts, thank-yous'],
      ['acc', '- Accounting: every gift gets a fund code'],
      ['', ''],
      ['h3', '# People and programmes'],
      ['vol', '- Volunteer app: availability, hours, checks'],
      ['case', '- Case management: the people you serve'],
      ['wall', '- Never copy beneficiary data into the donor CRM'],
      ['', ''],
      ['h4', '# Reporting'],
      ['rep', '- Dashboard: totals and outcomes, no names'],
      ['kpi', '- Retention 40% · reserves 4 months · 60% in work · 560 h'],
      ['', ''],
      ['take', '→ Few systems, clear flows, a wall around beneficiary data']
    ]);
    /* [key, x, y, title, sub, tone] */
    var N = [['web', 20, 50, 'Website + donation form', 'The front door', 'blue'], ['pay', 20, 150, 'Payment provider', 'Cards, bank transfer', 'gray'],
      ['email', 315, 50, 'Email tool', 'Thanks, newsletters', 'blue'], ['crm', 315, 150, 'Donor CRM', 'Gifts, consent, receipts', 'green'],
      ['acct', 610, 50, 'Accounting', 'Fund codes', 'amber'], ['rep', 610, 160, 'Reporting dashboard', 'Totals only, no names', 'purple'],
      ['vol', 20, 270, 'Volunteer app', 'Availability, hours', 'amber'], ['case', 315, 282, 'Case management', 'Beneficiary records', 'red']];
    var NW = 170, NH = 58;
    var C = {};
    N.forEach(function (x) { C[x[0]] = x; });
    var KPI = [['Donor retention', '40%'], ['Reserves', '4 months'], ['In work after 6 months', '60%'], ['Volunteer hours', '560 h a month']];
    if (KPI.length !== 4) throw new Error('nonprofit-stack: data');
    var all = N.map(function (x) { return x[0]; }).join(' ');
    var side = function (a, html) { st.text(a, 'note', html); };
    S.push(K.lesson({
      level: 'mid', id: 'nonprofit-stack', title: 'Systems and Data in a Non-profit', pillar: 'Systems',
      tag: 'A sample architecture: <b>money</b>, <b>people</b> and <b>programme</b> data in a few systems, with a wall around beneficiary data.',
      nt: nt, st: st,
      html:
        I('zone', 300, 262, '<span class="region-l">Restricted access</span>', { w: 200, h: 100, cls: 'region' }) +
        LL.svg(
          st.W('wp', 'M 105 108 L 105 147') + st.W('pc', 'M 190 179 L 312 179') + st.W('ce', 'M 400 148 L 400 111') +
          st.W('ca', 'M 485 168 L 607 86') + st.W('vc', 'M 190 290 L 312 200') + st.W('cr', 'M 485 190 L 607 190') +
          st.W('ar', 'M 695 108 L 695 157') + st.W('xr', 'M 485 312 L 607 214', { cls: 'dashed' })) +
        N.map(function (x) { return I(x[0], x[1], x[2], K.node(x[3], x[4]), { w: NW, h: NH, cls: 'tnonprofits-node ' + x[5] }); }).join('') +
        I('block', 352, 226, '✗ no copy', { w: 96, cls: 'tnonprofits-tag red' }) +
        I('kpi', 560, 236, hd('KPIs on the dashboard') + '<div class="tnonprofits-grid" style="grid-template-columns: 1fr 1fr">' + KPI.map(function (k) { return '<span>' + k[0] + '<br><b>' + k[1] + '</b></span>'; }).join('') + '</div>', { w: 224, cls: 'card purple tnonprofits-card' }) +
        I('note', 520, 300, '', { w: 264, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'Few systems, clear flows, a wall around beneficiary data'),
      reset: function (a) { st.mark(a, all, '', 'tnonprofits-on'); },
      steps: [
        { l: ['h1', 'few'], on: 'note ' + all + ' zone', say: 'Even a small non-profit runs several systems. The skill is to keep them <b>few</b>, connected, and owned by someone.', set: function (a) {
          side(a, 'Eight boxes, one sample design. Yours may have fewer.');
        } },
        { l: ['h2', 'web'], on: 'note web pay wp', say: 'A donor gives on the <b>website</b>. A payment provider takes the card or bank transfer, so the charity never stores card numbers.', set: function (a) {
          side(a, 'Let the payment provider hold card data.'); st.mark(a, all, 'web pay', 'tnonprofits-on');
          a.send(st.id('web'), st.id('pay'), '¥5,000', 'tnonprofits-pk');
        } },
        { l: ['crm'], on: 'note web pay crm email wp pc ce', say: 'The gift lands in the <b>donor CRM</b>, which triggers the thank-you email and the receipt.', set: function (a) {
          side(a, 'The CRM is the single record of each donor.'); st.mark(a, all, 'crm', 'tnonprofits-on');
          a.send(st.id('pay'), st.id('crm'), 'gift'); a.later(600, function () { a.send(st.id('crm'), st.id('email'), '✉'); });
        } },
        { l: ['acc'], on: 'note web pay crm email acct wp pc ce ca', say: 'Gifts flow to <b>accounting</b> with a fund code, so restricted money stays restricted in the books.', set: function (a) {
          side(a, 'CRM total = accounting total, checked each month.'); st.mark(a, all, 'acct', 'tnonprofits-on');
          a.send(st.id('crm'), st.id('acct'), 'F-TUT');
        } },
        { l: ['h3', 'vol'], on: 'note web pay crm email acct vol wp pc ce ca vc', say: 'The <b>volunteer app</b> holds availability, hours and screening dates. Many volunteers are also donors, so it links to the CRM.', set: function (a) {
          side(a, 'Screening dates expire: the app should warn.'); st.mark(a, all, 'vol', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['case'], on: 'note ' + all + ' zone wp pc ce ca vc', say: '<b>Case management</b> holds records about the children and families served. Only caseworkers can open it.', set: function (a) {
          side(a, 'The most sensitive data in the whole organisation.'); st.mark(a, all, 'case', 'tnonprofits-on');
        } },
        { l: ['wall'], on: 'note ' + all + ' zone block wp pc ce ca vc', say: 'There is <b>no link</b> from case records to the donor CRM. Beneficiary data must never be used for fundraising.', set: function (a) {
          side(a, 'Different purpose, different people, different system.'); st.mark(a, all, 'case crm', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['h4', 'rep'], on: 'note ' + all + ' zone block wp pc ce ca vc cr ar xr', say: 'The <b>dashboard</b> takes totals from each system. From case management it gets counts only, never names.', set: function (a) {
          side(a, 'Dashed line: aggregated numbers only.'); st.mark(a, all, 'rep', 'tnonprofits-on');
        } },
        { l: ['kpi'], on: all + ' zone block kpi wp pc ce ca vc cr ar xr', say: 'The board sees a few <b>KPIs</b>: donor retention, months of reserves, the outcome rate and volunteer hours.', set: function (a) {
          st.mark(a, all, 'rep', 'tnonprofits-on');
        } },
        { l: ['take'], on: all + ' zone block kpi wp pc ce ca vc cr ar xr moral', say: 'Keep systems <b>few</b>, flows clear, and a wall around the people you serve.' }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'nonprofit-stack': {
        facts: [['Donor CRM', 'System of record for supporters: gifts, consent, receipts, communications.'],
          ['Case management system', 'Records about the people served: needs, plans, visits, outcomes.'],
          ['Fund code', 'A tag on each transaction saying which fund (restricted or not) it belongs to.'],
          ['Payment provider', 'A service that takes card and bank payments, so the charity never stores card numbers.'],
          ['Aggregated data', 'Counts and totals with no names; safer for reports and dashboards.']],
        pitfalls: ['Running donors, volunteers and beneficiaries in one shared spreadsheet.',
          'CRM and accounting totals that never match because nobody reconciles them.',
          'A different tool for every team, each with its own copy of the contact list.'],
        uses: ['Planning a CRM project or a move off spreadsheets.', 'Data protection reviews: where each kind of personal data lives.',
          'Board dashboards built from a few trusted numbers.'],
        interview: [{ q: 'Why keep beneficiary data out of the donor CRM?',
          a: 'It was collected for a different purpose, it is often sensitive, and the people who use the CRM (fundraisers) have no need to see it. Keeping it in a separate, access-controlled system protects the people served and the organisation’s trust.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
