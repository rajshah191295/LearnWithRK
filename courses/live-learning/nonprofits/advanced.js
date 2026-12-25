/* Non-profits & NGOs track: Advanced lessons (level 'adv'): governance and the overhead myth, the risk
 * register (safeguarding, fraud, data, funding), and digital / AI use cases with guardrails.
 * Uses the stage kit window.TNONPROFITS from core.js. Every step paints its full end state; every number
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * tnonprofits-. People, organisations and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Governance and the overhead myth ======================= */
  (function () {
    var st = K.stage('tnonprofits-a1-');
    var I = st.I;
    var nt = K.notes('governance-overhead', [
      ['h1', '# Governance and Accountability'],
      ['intro', 'Komorebi’s board: 9 unpaid trustees and one director'],
      ['', ''],
      ['h2', '# Who does what'],
      ['bd', '- Board: mission, strategy, budget, hires the director'],
      ['sf', '- Staff: run the programmes day to day'],
      ['', ''],
      ['h3', '# Duties of a board member'],
      ['d1', '- Act for the mission, never for yourself'],
      ['d2', '- Declare a conflict of interest and leave the room'],
      ['', ''],
      ['h4', '# Accountability'],
      ['rep', '- Yearly report and accounts to the regulator and the public'],
      ['aud', '- An independent audit or review of the accounts'],
      ['', ''],
      ['h5', '# The overhead myth'],
      ['ratio', '- Programme ratio = programme spending ÷ total spending'],
      ['starve', '- Too little core spending starves the organisation'],
      ['', ''],
      ['take', '→ Judge by results and honesty, not the lowest overhead']
    ]);
    /* two fictional charities with the same budget and the same number of children */
    var BUDGET = 48000000, KIDS = 400;
    var CH = [['Charity A', 0.08, 0.30, 'red'], ['Charity B', 0.20, 0.60, 'green']];   /* [name, core share, share of children helped, tone] */
    var CORE = CH.map(function (c) { return BUDGET * c[1]; });
    var HELPED = CH.map(function (c) { return Math.round(KIDS * c[2]); });
    var PER = HELPED.map(function (h) { return BUDGET / h; });
    var BID = [['Abe Catering (trustee’s firm)', 2400000], ['Minato Foods', 2100000]];
    var VOTE_FOR = 8, TRUSTEES = 9;
    if (Math.round(CORE[0]) !== 3840000 || CORE[1] !== 9600000 || HELPED[0] !== 120 || HELPED[1] !== 240 ||
      PER[0] !== 400000 || PER[1] !== 200000 || VOTE_FOR !== TRUSTEES - 1 || BID[1][1] >= BID[0][1]) throw new Error('governance-overhead: data');
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var split = function (c) {
      return '<div class="tnonprofits-split"><span class="tnonprofits-sp-p" style="width:' + Math.round((1 - c[1]) * 100) + '%">' + f('Programmes {0}', pct(1 - c[1])) + '</span>' +
        '<span class="tnonprofits-sp-c" style="width:' + Math.round(c[1] * 100) + '%">' + pct(c[1]) + '</span></div>';
    };
    var org = 'board dir p0 p1 p2 wb w0 w1 w2';
    S.push(K.lesson({
      level: 'adv', id: 'governance-overhead', title: 'Governance and the Overhead Myth', pillar: 'Governance',
      tag: 'A board <b>steers and checks</b>; good governance judges a charity by results and honesty, not by the lowest overhead.',
      nt: nt, st: st,
      html:
        LL.svg(st.W('wb', 'M 140 116 L 140 139') + st.W('w0', 'M 140 206 L 80 233') + st.W('w1', 'M 140 206 L 210 233') + st.W('w2', 'M 140 206 L 340 233')) +
        I('board', 40, 50, K.node('Board of trustees', f('{0} unpaid volunteers', TRUSTEES)), { w: 200, h: 64, cls: 'tnonprofits-node purple' }) +
        I('dir', 40, 142, K.node('Executive director', 'hired by the board'), { w: 200, h: 62, cls: 'tnonprofits-node blue' }) +
        I('p0', 20, 236, K.node('Tutoring'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('p1', 150, 236, K.node('Meals'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('p2', 280, 236, K.node('Finance and admin'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('doc', 40, 310, K.node('Yearly report and accounts', 'checked by an auditor'), { w: 300, h: 58, cls: 'tnonprofits-node amber' }) +
        I('side', 430, 50, '', { w: 350, cls: 'card gray tnonprofits-side' }) +
        I('t0', 430, 262, '', { w: 170, cls: 'tnonprofits-tile amber' }) +
        I('t1', 610, 262, '', { w: 170, cls: 'tnonprofits-tile green' }) +
        I('r0', 430, 262, 'Regulator', { w: 110, cls: 'tnonprofits-tag gray' }) +
        I('r1', 550, 262, 'The public', { w: 110, cls: 'tnonprofits-tag gray' }) +
        I('r2', 670, 262, 'Donors', { w: 110, cls: 'tnonprofits-tag gray' }) +
        CH.map(function (c, k) {
          return I('c' + k, 20 + k * 390, 50, hd(f('{0} · budget {1}', c[0], M(BUDGET))) + split(c) +
            '<div class="tnonprofits-sub">' + f('Core costs: {0} · {1} children', M(CORE[k]), KIDS) + '</div>', { w: 370, cls: 'card tnonprofits-card ' + c[3] }) +
            I('h' + k, 20 + k * 390, 200, K.tile('Children helped', f('{0} of {1}', HELPED[k], KIDS), pct(c[2])), { w: 175, cls: 'tnonprofits-tile ' + c[3] }) +
            I('q' + k, 215 + k * 390, 200, K.tile('Cost per child helped', yen(PER[k])), { w: 175, cls: 'tnonprofits-tile ' + c[3] });
        }).join('') +
        I('verdict', 20, 310, '', { w: 760, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'Judge by results and honesty, not the lowest overhead'),
      reset: function (a) {
        st.mark(a, 'board dir p0 p1 p2', '', 'tnonprofits-on');
        st.text(a, 't0', K.tile('Lowest bid', M(BID[1][1]), BID[1][0]));
        st.text(a, 't1', K.tile('Board vote', f('{0}–0', VOTE_FOR), 'one trustee left the room'));
        st.text(a, 'verdict', 'Charity A looks thrifty on paper. Which one would you fund?');
        st.tone(a, 'verdict', 'gray');
      },
      steps: [
        { l: ['h1', 'intro'], on: 'board dir wb side', say: f('Komorebi is led by a <b>board</b> of {0} unpaid trustees. The board hires one paid executive director.', TRUSTEES), set: function (a) {
          side(a, 'Two layers', ['<b>Board</b>: unpaid, meets every two months.', '<b>Director</b>: paid, runs the organisation.']);
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        } },
        { l: ['h2', 'bd', 'sf'], on: org + ' side', say: 'The board decides <b>what</b> and checks <b>how well</b>: mission, strategy, budget. The staff decide <b>how</b>, day to day.', set: function (a) {
          side(a, 'Steer, do not row', ['Board: strategy, budget, risks, the director’s goals.', 'Staff: running tutoring, meals, finance.', 'A board that manages daily work leaves nobody to check it.']);
        }, wait: 4200 },
        { l: ['h3', 'd1'], on: org + ' side', say: 'Each trustee has duties: act <b>for the mission</b>, take care with the money, and follow the organisation’s own rules.', set: function (a) {
          side(a, 'Duties of a trustee', ['Loyalty: act for the mission, never for yourself.', 'Care: read the papers, ask questions.', 'Obedience: follow the rules and the law.'], 'purple');
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        } },
        { l: ['d2'], on: org + ' side', say: f('A meals supplier is needed. One bid comes from <b>{0}</b>, a trustee’s own company. That is a <b>conflict of interest</b>.', 'Abe Catering'), set: function (a) {
          side(a, 'Catering contract: two bids', BID.map(function (b) { return f('{0}: <b>{1}</b>', b[0], M(b[1])); }).concat(['Trustee Ken Abe (fictional) owns the first company.']), 'red');
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['d2'], on: org + ' side t0 t1', say: f('Abe <b>declares</b> it and leaves the room. The other trustees compare the bids and vote {0}–0 for the cheaper one. It is all minuted.', VOTE_FOR), set: function (a) {
          side(a, 'Handled well', ['Declared before the item started.', 'Left the room: no vote, no discussion.', 'Written in the minutes and the conflicts register.'], 'green');
        }, wait: 4400 },
        { l: ['h4', 'rep', 'aud'], on: org + ' doc r0 r1 r2 side', say: 'Every year the board signs a <b>report and accounts</b>, checked by an independent auditor, for the regulator, the public and donors.', set: function (a) {
          side(a, 'Accountability', ['What we did and what changed.', 'Where the money came from and went, by fund.', 'Who is on the board.']);
          a.send(st.id('doc'), st.id('r0'), '📄'); a.later(400, function () { a.send(st.id('doc'), st.id('r1'), '📄'); }); a.later(800, function () { a.send(st.id('doc'), st.id('r2'), '📄'); });
        }, wait: 4200 },
        { l: ['h5', 'ratio'], on: 'c0 c1 verdict', say: f('Donors often ask: “How much goes to the cause?” Charity A spends <b>{0}</b> on core costs, Charity B {1}. A looks better.', pct(CH[0][1]), pct(CH[1][1])), wait: 4200 },
        { l: ['starve'], on: 'c0 c1 h0 h1 q0 q1 verdict', say: f('But B pays for trained staff and data. It helps <b>{0}</b> children, A only {1}. B costs {2} per child helped, half of A’s {3}.', HELPED[1], HELPED[0], yen(PER[1]), yen(PER[0])), set: function (a) {
          st.text(a, 'verdict', f('Same {0}: the “thrifty” charity costs twice as much per child helped.', M(BUDGET))); st.tone(a, 'verdict', 'red');
        }, wait: 4600 },
        { l: ['take'], on: 'c0 c1 h0 h1 q0 q1 verdict moral', say: 'Starving core costs is the <b>overhead myth</b>. Ask boards and charities for results, honest reports and a sensible core.', set: function (a) {
          st.text(a, 'verdict', 'Better questions: What changed? At what cost per result? How do you know?'); st.tone(a, 'verdict', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'governance-overhead': {
        facts: [['Board of trustees (directors)', 'The group legally responsible for the organisation; sets strategy and holds the director to account.'],
          ['Conflict of interest', 'When a board member’s private interest could sway a decision; declare it and step out.'],
          ['Minutes', 'The written record of board decisions and who voted; the evidence that rules were followed.'],
          ['Programme ratio', 'Programme spending ÷ total spending; easy to compute, poor as a measure of quality.'],
          ['Overhead myth', 'The belief that the lowest overhead means the best charity; it leads to underpaid staff and weak systems.']],
        pitfalls: ['Board members who manage daily work instead of checking it.',
          'A trustee who votes on a contract with their own firm “because it is cheaper”.',
          'Cutting finance, IT and training to hit a low overhead figure for a ranking.'],
        uses: ['Board meetings and the conflicts register.', 'Preparing the yearly report and audit.',
          'Talking to donors and funders about full cost recovery.'],
        interview: [{ q: 'A donor says they only give to charities with overhead under 10%. How do you answer?',
          a: 'I would thank them, then show results: cost per outcome and what changed for people. Some core spending, like trained staff, data and finance, is what makes programmes work; a very low overhead can mean a weaker charity, not a better one.' }]
      }
    });
  })();

  /* ======================= 2. The risk register ======================= */
  (function () {
    var st = K.stage('tnonprofits-a2-');
    var I = st.I;
    var nt = K.notes('risk-register', [
      ['h1', '# The Risk Register'],
      ['rule', 'Name it, score it, own it, act on it'],
      ['', ''],
      ['h2', '# Score'],
      ['score', '- Likelihood 1–5 × impact 1–5 = score (25 at most)'],
      ['', ''],
      ['h3', '# Top risks at Komorebi'],
      ['sg', '- Safeguarding: harm to a child in our care'],
      ['fr', '- Fraud: fake invoices, cash taken at events'],
      ['db', '- Data breach: donor or case records leaked'],
      ['fu', '- Funding: the city contract ends'],
      ['', ''],
      ['h4', '# Controls'],
      ['c1', '- Two people approve every payment over ¥100,000'],
      ['c2', '- Screening, training and a clear way to report concerns'],
      ['c3', '- Access by role; encrypted laptops; a new funder pipeline'],
      ['', ''],
      ['h5', '# Residual risk'],
      ['res', '- The score after controls: still high? Act again'],
      ['', ''],
      ['take', '→ Every top risk has an owner, a control and a date']
    ]);
    /* [risk, likelihood, impact, likelihood after, impact after, owner, tone] */
    var R = [
      ['Safeguarding', 2, 5, 1, 5, 'Safeguarding lead'],
      ['Fraud', 3, 3, 1, 3, 'Finance manager'],
      ['Data breach', 3, 4, 2, 4, 'Operations director'],
      ['Funding loss', 3, 4, 3, 3, 'Director']
    ];
    var SC = R.map(function (r) { return r[1] * r[2]; }), AF = R.map(function (r) { return r[3] * r[4]; });
    var INV = 380000, LIMIT = 100000;
    if (SC.join() !== '10,9,12,12' || AF.join() !== '5,3,8,9' || sum(SC) !== 43 || sum(AF) !== 25 || INV <= LIMIT) throw new Error('risk-register: data');
    var GX = 80, GY = 56, CELL = 50;
    var band = function (s) { return s >= 10 ? 'red' : (s >= 5 ? 'amber' : 'green'); };
    var OFF = [[0, 0], [0, 0], [-9, -6], [9, 6]];
    var pos = function (k, l, i) { return [GX + (l - 1) * CELL + 12 + OFF[k][0], GY + (5 - i) * CELL + 12 + OFF[k][1]]; };
    var cells = '';
    for (var i = 5; i >= 1; i--) for (var l = 1; l <= 5; l++) cells += '<span class="tnonprofits-hm-' + band(l * i) + '">' + (l * i) + '</span>';
    var reg = function (rows, after) {
      return hd(after ? 'Risk register · after controls' : 'Risk register') + '<div class="tnonprofits-grid" style="grid-template-columns: 1.3fr .8fr 1.4fr">' +
        '<span class="tnonprofits-gh">Risk</span><span class="tnonprofits-gh">Score</span><span class="tnonprofits-gh">Owner</span>' +
        range(rows).map(function (k) {
          var s = after ? AF[k] : SC[k];
          return '<span class="tnonprofits-rl">' + (k + 1) + ' · ' + R[k][0] + '</span><span class="tnonprofits-' + ({ red: 'no', amber: 'mid', green: 'yes' })[band(s)] + '">' +
            (after ? SC[k] + ' → ' + s : String(s)) + '</span><span>' + R[k][5] + '</span>';
        }).join('') + '</div>';
    };
    var dots = function (k) { return range(k).map(function (j) { return 'd' + j; }).join(' '); };
    var base = 'grid ly lx reg note ';
    S.push(K.lesson({
      level: 'adv', id: 'risk-register', title: 'Risk: Safeguarding, Fraud and Data', pillar: 'Risk',
      tag: 'A <b>risk register</b> scores each risk by likelihood × impact, gives it an owner and tracks the controls.',
      nt: nt, st: st,
      html:
        I('grid', GX, GY, '<div class="tnonprofits-hm">' + cells + '</div>', { w: 250, h: 250 }) +
        I('ly', 6, 160, 'Impact ↑', { w: 70, cls: 'tnonprofits-cap' }) +
        I('lx', GX, 314, 'Likelihood →', { w: 250, cls: 'tnonprofits-cap', style: 'text-align:center' }) +
        R.map(function (r, k) { var p = pos(k, r[1], r[2]); return I('d' + k, p[0], p[1], String(k + 1), { w: 26, h: 26, cls: 'tnonprofits-dot' }); }).join('') +
        I('reg', 360, 50, '', { w: 420, cls: 'card gray tnonprofits-card' }) +
        I('note', 360, 290, '', { w: 420, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'Every top risk has an owner, a control and a date'),
      reset: function (a) {
        R.forEach(function (r, k) { var p = pos(k, r[1], r[2]); a.move(st.id('d' + k), p[0], p[1]); });
        st.tone(a, 'reg', 'gray'); st.tone(a, 'note', 'gray');
      },
      steps: [
        { l: ['h1', 'rule'], on: base, say: 'Every organisation faces risks. A <b>risk register</b> lists them so the board can see the biggest ones and check they are handled.', set: function (a) {
          st.text(a, 'reg', reg(0)); st.text(a, 'note', 'Reviewed by the board at least twice a year.');
        } },
        { l: ['h2', 'score'], on: base, say: 'Score each risk: <b>likelihood</b> from 1 to 5 times <b>impact</b> from 1 to 5. Red cells (10 and up) need action now.', set: function (a) {
          st.text(a, 'reg', reg(0)); st.text(a, 'note', 'Score 10–25: act now · 5–9: watch and reduce · 1–4: accept');
        }, wait: 4200 },
        { l: ['h3', 'sg'], on: base + dots(1), say: f('<b>Safeguarding</b>: harm to a child in Komorebi’s care. Not likely, but the impact is the worst possible: {0} × {1} = {2}.', R[0][1], R[0][2], SC[0]), set: function (a) {
          st.text(a, 'reg', reg(1)); st.text(a, 'note', 'Impact 5: harm to a child, and to trust in the whole organisation.'); st.tone(a, 'note', 'red');
        }, wait: 4200 },
        { l: ['fr'], on: base + dots(2), say: f('<b>Fraud</b>: an invoice for {0} from an unknown supplier, created and paid by the same person. Score {1}.', yen(INV), SC[1]), set: function (a) {
          st.text(a, 'reg', reg(2)); st.text(a, 'note', f('One person set up the supplier and approved {0}: no second check.', yen(INV))); st.tone(a, 'note', 'amber');
        }, wait: 4200 },
        { l: ['db'], on: base + dots(3), say: f('<b>Data breach</b>: a laptop with case records is lost, or the donor list leaks. Score {0}.', SC[2]), set: function (a) {
          st.text(a, 'reg', reg(3)); st.text(a, 'note', 'Case records hold sensitive data about children and families.'); st.tone(a, 'note', 'red');
        } },
        { l: ['fu'], on: base + dots(4), say: f('<b>Funding loss</b>: the city contract, a quarter of income, may not be renewed. Score {0}.', SC[3]), set: function (a) {
          st.text(a, 'reg', reg(4)); st.text(a, 'note', 'Remember the funding mix: one payer gives 25% of income.'); st.tone(a, 'note', 'red');
        } },
        { l: ['h4', 'c1', 'c2', 'c3'], on: base + dots(4), say: f('Each owner adds <b>controls</b>: two approvers for any payment over {0}, screening and training, role-based access, a pipeline of new funders.', yen(LIMIT)), set: function (a) {
          st.text(a, 'reg', reg(4)); st.text(a, 'note', 'A control is something that runs every time, not a hope.'); st.tone(a, 'note', 'blue');
        }, wait: 4600 },
        { l: ['h5', 'res'], on: base + dots(4), say: f('Controls move the dots. The total score falls from {0} to {1}, but safeguarding stays at impact 5: it never goes away.', sum(SC), sum(AF)), set: function (a) {
          R.forEach(function (r, k) { var p = pos(k, r[3], r[4]); a.move(st.id('d' + k), p[0], p[1]); });
          st.text(a, 'reg', reg(4, true)); st.tone(a, 'reg', 'green');
          st.text(a, 'note', 'Controls lower likelihood more easily than impact.'); st.tone(a, 'note', 'green');
        }, wait: 4600 },
        { l: ['take'], on: base + dots(4) + ' moral', say: 'A risk with no owner is nobody’s job. Give each top risk an <b>owner</b>, a control and a review date.', set: function (a) {
          R.forEach(function (r, k) { var p = pos(k, r[3], r[4]); a.move(st.id('d' + k), p[0], p[1]); });
          st.text(a, 'reg', reg(4, true)); st.tone(a, 'reg', 'green');
          st.text(a, 'note', 'Next review: before the next board meeting.'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'risk-register': {
        facts: [['Risk register', 'A list of risks with score, owner, controls and review date, kept up to date.'],
          ['Inherent vs residual risk', 'The score before controls vs the score after them.'],
          ['Segregation of duties', 'No single person can both set up and approve a payment.'],
          ['Safeguarding', 'Protecting children and vulnerable adults from harm by staff, volunteers or others.'],
          ['Incident report', 'A written record of something that went wrong, used to fix the cause and, if needed, inform the authorities.']],
        pitfalls: ['A register written once for a funder and never opened again.',
          'Small teams skipping the second approver “because we trust each other”.',
          'Treating safeguarding as paperwork instead of training and a culture of speaking up.'],
        uses: ['Board risk reviews.', 'Grant applications that ask how risks are managed.',
          'After an incident: updating controls and the score.'],
        interview: [{ q: 'A small charity has three staff. How can it separate duties for payments?',
          a: 'Use the people it has: one staff member enters the invoice, the director or a trustee approves it in the bank system, and the treasurer reviews the bank statement each month. Bank dual-approval settings and a supplier check help too.' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('tnonprofits-a3-');
    var I = st.I;
    var nt = K.notes('ai-use-cases', [
      ['h1', '# Digital and AI in a Non-profit'],
      ['why', 'Small teams, lots of text and data: AI can save hours'],
      ['', ''],
      ['h2', '# Use cases'],
      ['u1', '- Draft thank-you letters and grant reports; a person checks'],
      ['u2', '- Predict which monthly donors may stop'],
      ['u3', '- Translate leaflets for families'],
      ['u4', '- Sort and summarise the helpline inbox'],
      ['', ''],
      ['h3', '# Example: a donor churn model'],
      ['m1', '- 2,000 monthly donors; about 300 will stop this year'],
      ['m2', '- The model flags 200; 120 of them really were leaving'],
      ['m3', '- A thank-you call keeps half of the 120'],
      ['', ''],
      ['h4', '# Guardrails'],
      ['g1', '- No case notes in public AI tools'],
      ['g2', '- Tell supporters how their data is used'],
      ['g3', '- A person decides anything that affects a beneficiary'],
      ['', ''],
      ['take', '→ AI for the busywork; people for judgement and trust']
    ]);
    var DONORS = 2000, CHURN = 0.15, LEAVE = DONORS * CHURN, FLAG = 200, TRUE = 120, KEPT = TRUE / 2;
    var PREC = TRUE / FLAG, REC = TRUE / LEAVE, MISSED = LEAVE - TRUE;
    var YEAR = 24000, SAVED = KEPT * YEAR, CALL = 1000, COST = FLAG * CALL;
    if (LEAVE !== 300 || PREC !== 0.6 || REC !== 0.4 || KEPT !== 60 || MISSED !== 180 || SAVED !== 1440000 || COST !== 200000) throw new Error('ai-use-cases: data');
    var UC = [['Drafting', 'Thank-you letters, report first drafts', 'blue'], ['Prediction', 'Which donors may stop giving', 'purple'],
      ['Translation', 'Leaflets for families in their language', 'green'], ['Inbox triage', 'Sort and summarise helpline emails', 'amber']];
    var FB = [['Monthly donors', DONORS, 'gray', 380], ['Will stop this year', LEAVE, 'red', 290], ['Flagged by the model', FLAG, 'purple', 230],
      ['Really leaving', TRUE, 'amber', 180], ['Kept by a call', KEPT, 'green', 130]];
    var bars = function (k) { return range(k).map(function (j) { return 'bl' + j + ' b' + j; }).join(' '); };
    var ucs = 'u0 u1 u2 u3';
    var side = function (a, html, tone) { st.text(a, 'note', html); st.tone(a, 'note', tone || 'gray'); };
    S.push(K.lesson({
      level: 'adv', id: 'ai-use-cases', title: 'Digital and AI Use Cases, with Guardrails', pillar: 'AI',
      tag: 'AI can take on <b>busywork</b> and spot patterns, but people keep judgement, consent and trust.',
      nt: nt, st: st,
      html:
        UC.map(function (u, k) { return I('u' + k, 20 + k * 192, 40, hd(u[0]) + '<div class="tnonprofits-sub">' + u[1] + '</div>', { w: 180, cls: 'card tnonprofits-card ' + u[2] }); }).join('') +
        I('hum', 20, 140, '✓ a person reviews before sending', { w: 180, cls: 'tnonprofits-tag green' }) +
        I('cap', 20, 146, 'Donor churn model · bars not to scale', { w: 360, cls: 'tnonprofits-cap' }) +
        FB.map(function (b, k) {
          return I('bl' + k, 20, 172 + k * 42, b[0], { w: 160, h: 34, cls: 'tnonprofits-blab' }) +
            I('b' + k, 190, 172 + k * 42, '<span>' + n(b[1]) + '</span>', { w: b[3], h: 34, cls: 'tnonprofits-bar ' + b[2] });
        }).join('') +
        I('tp', 600, 168, K.tile('Precision', pct(PREC), f('{0} of {1} flags were right', TRUE, FLAG)), { w: 180, cls: 'tnonprofits-tile purple' }) +
        I('tr', 600, 238, K.tile('Recall', pct(REC), f('{0} leavers missed', MISSED)), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('tv', 600, 308, K.tile('Giving kept', M(SAVED), f('a year, for calls costing {0}', M(COST))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('guard', 20, 160, hd('Guardrails') +
          li('✗ Never paste case notes or names of the people served into a public AI tool.') +
          li('✓ Tell supporters in the privacy notice how their data is analysed.') +
          li('✓ A person decides anything that affects a beneficiary: no automatic refusals.') +
          li('✓ Check outputs for bias, e.g. the model flags older donors more often.'), { w: 560, cls: 'card red tnonprofits-side' }) +
        I('note', 600, 160, '', { w: 180, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'AI for the busywork; people for judgement and trust'),
      reset: function (a) { st.mark(a, ucs, '', 'tnonprofits-on'); },
      steps: [
        { l: ['h1', 'why'], on: 'u0', say: 'A small team writes hundreds of letters, reports and emails each month. <b>AI</b> tools can take some of that load.', set: function (a) {
          st.mark(a, ucs, 'u0', 'tnonprofits-on');
        } },
        { l: ['h2', 'u1', 'u2', 'u3', 'u4'], on: ucs, say: 'Four common uses: <b>drafting</b>, <b>prediction</b>, <b>translation</b> and <b>inbox triage</b>. Each saves time; each needs care.', wait: 4000 },
        { l: ['u1'], on: ucs + ' hum', say: 'Drafting is the easiest win: a first draft of a grant report in minutes. A person still checks every <b>fact and number</b> before it is sent.', set: function (a) {
          st.mark(a, ucs, 'u0', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['h3', 'm1'], on: ucs + ' cap ' + bars(2), say: f('Prediction: Komorebi has {0} monthly donors. About {1} stop each year, so roughly <b>{2}</b> will leave.', n(DONORS), pct(CHURN), LEAVE), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        } },
        { l: ['m2'], on: ucs + ' cap tp ' + bars(4), say: f('A churn model flags <b>{0}</b> donors as at risk. {1} of them really were leaving: a <b>precision</b> of {2}.', FLAG, TRUE, pct(PREC)), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['m2'], on: ucs + ' cap tp tr ' + bars(4), say: f('But it found only {0} of the {1} leavers: a <b>recall</b> of {2}. {3} leave without warning, so thanks for everyone still matters.', TRUE, LEAVE, pct(REC), MISSED), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4400 },
        { l: ['m3'], on: ucs + ' cap tp tr tv ' + bars(5), say: f('Staff call the {0} flagged donors. Half of the real leavers stay: {1} donors, about <b>{2}</b> a year, for {3} of staff time.', FLAG, KEPT, M(SAVED), M(COST)), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4400 },
        { l: ['h4', 'g1', 'g2', 'g3'], on: ucs + ' guard note', say: 'Now the <b>guardrails</b>. The people Komorebi serves are children: their data never goes into a public AI tool, and a person makes every decision about them.', set: function (a) {
          side(a, 'Write an AI policy: allowed tools, banned data, who approves.', 'red');
        }, wait: 4600 },
        { l: ['take'], on: ucs + ' guard note moral', say: 'Use AI for the <b>busywork</b> and to spot patterns. Keep people in charge of judgement, consent and trust.', set: function (a) {
          side(a, 'Start small: one use case, measured, with a named owner.', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-use-cases': {
        facts: [['Churn model', 'A model that scores how likely each supporter is to stop giving.'],
          ['Precision', 'Of the people flagged, the share that were really at risk.'],
          ['Recall', 'Of the people really at risk, the share the model flagged.'],
          ['Human in the loop', 'A person reviews or decides before an AI output affects someone.'],
          ['AI use policy', 'A short rule set: which tools are allowed, which data must never go in, who approves new uses.']],
        pitfalls: ['Pasting beneficiary case notes into a public chatbot to “summarise” them.',
          'Sending AI-drafted letters with wrong names, numbers or invented stories.',
          'Judging a model by precision alone while it misses most of the people at risk.'],
        uses: ['Fundraising: retention calls and personalised thank-yous.', 'Programmes: translating materials for families.',
          'Operations: sorting the helpline inbox so urgent cases are seen first, by a person.'],
        interview: [{ q: 'Your director wants to use AI to decide which families get emergency grants. What do you advise?',
          a: 'Use it, if at all, only to help staff: sort applications or check they are complete. The decision should stay with a person, with clear criteria, a way to appeal, and a check that the tool does not treat some groups unfairly. Families should be told how their data is used.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
