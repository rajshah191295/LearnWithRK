/* Non-profits & NGOs track: Real-world lessons (level 'pro'): a client CRM project at a food bank, the
 * non-profit sector in Japan (legal forms), and an incident: an emergency appeal that raises more than needed.
 * Uses the stage kit window.TNONPROFITS from core.js. Every step paints its full end state; every number
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * tnonprofits-. People, organisations, towns and figures are fictional examples; Japan facts are structural,
 * as of 2026. General education, not legal or tax advice. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Client project: spreadsheets to CRM ======================= */
  (function () {
    var st = K.stage('tnonprofits-r1-');
    var I = st.I;
    var nt = K.notes('crm-migration', [
      ['h1', '# Client Project: From Spreadsheets to a CRM'],
      ['client', 'Hikari Food Bank (fictional, Osaka): 6 spreadsheets, 14 staff'],
      ['', ''],
      ['h2', '# Weeks 1–2: Discovery'],
      ['pain', '- Thank-yous take 14 days; nobody trusts the totals'],
      ['', ''],
      ['h3', '# Weeks 3–4: Data audit'],
      ['dup', '- 12,000 rows → 2,400 duplicates → 9,600 people'],
      ['cons', '- 1,600 with no record of consent: do not email them'],
      ['', ''],
      ['h4', '# Weeks 5–8: Build and migrate'],
      ['map', '- Map fields, test with a sample, migrate, check totals'],
      ['', ''],
      ['h5', '# Week 9: Train and go live'],
      ['train', '- Train by role; old sheets become read-only'],
      ['', ''],
      ['h6', '# After 3 months'],
      ['res', '- Thank-yous 14 → 2 days · retention 38% → 45%'],
      ['', ''],
      ['take', '→ Clean data and trained people matter more than the tool']
    ]);
    var ROWS = 12000, DUP = 2400, PEOPLE = ROWS - DUP, NOC = 1600, MAIL = PEOPLE - NOC;
    var SHEET = 41800000, DGIFT = 600000, ACC = 41200000;
    var THX = [14, 2], RET = [0.38, 0.45];
    if (PEOPLE !== 9600 || MAIL !== 8000 || SHEET - DGIFT !== ACC || DUP / ROWS !== 0.2) throw new Error('crm-migration: data');
    var PH = [['Discovery', 'weeks 1–2'], ['Data audit', 'weeks 3–4'], ['Build and migrate', 'weeks 5–8'], ['Train, go live', 'week 9'], ['Results', 'month 3']];
    var SH = ['Donors', 'Gifts', 'Volunteers', 'Food partners', 'Event sign-ups', 'Newsletter list'];
    var RB = [['All rows', ROWS, 'gray'], ['Duplicates', DUP, 'red'], ['Unique people', PEOPLE, 'blue'], ['No consent record', NOC, 'amber'], ['Can be emailed', MAIL, 'green']];
    var BX = 400, BS = 370 / ROWS;
    var phases = range(5).map(function (k) { return 'ph' + k; }).join(' ');
    var sheets = range(6).map(function (k) { return 'sh' + k; }).join(' ');
    var rbars = function (k) { return range(k).map(function (j) { return 'rl' + j + ' rb' + j; }).join(' '); };
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var phase = function (a, k) { st.mark(a, phases, 'ph' + k, 'tnonprofits-on'); };
    S.push(K.lesson({
      level: 'pro', id: 'crm-migration', title: 'Client Project: From Spreadsheets to a CRM', pillar: 'Client project',
      tag: 'A CRM project is mostly <b>data cleaning, consent and training</b>; the software is the easy part.',
      nt: nt, st: st,
      html:
        PH.map(function (p, k) { return I('ph' + k, 20 + k * 154, 36, K.node(p[0], p[1]), { w: 142, h: 54, cls: 'tnonprofits-node gray' }); }).join('') +
        SH.map(function (s, k) { return I('sh' + k, 20, 110 + k * 42, '▦ ' + s, { w: 170, cls: 'tnonprofits-tag gray' }); }).join('') +
        I('side', 220, 110, '', { w: 560, cls: 'card gray tnonprofits-side' }) +
        RB.map(function (r, k) {
          return I('rl' + k, 220, 110 + k * 46, r[0], { w: 170, h: 38, cls: 'tnonprofits-blab' }) +
            I('rb' + k, BX, 110 + k * 46, '<span>' + n(r[1]) + '</span>', { w: Math.round(r[1] * BS), h: 38, cls: 'tnonprofits-bar ' + r[2] });
        }).join('') +
        I('t0', 600, 110, K.tile('Spreadsheet total', M(SHEET), 'gifts last year'), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('t1', 600, 190, K.tile('Counted twice', '−' + M(DGIFT), 'same gift in two sheets'), { w: 180, cls: 'tnonprofits-tile red' }) +
        I('t2', 600, 270, K.tile('Accounting total', M(ACC), '✓ now they match'), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('map', 220, 110, hd('Field map (sample)') + '<div class="tnonprofits-rec">' +
          [['氏名 / Name', 'Contact: name'], ['電話 / Phone', 'Contact: phone'], ['寄付額 / Amount', 'Gift: amount'], ['メール可 / OK to email', 'Consent: email']].map(function (r) {
            return '<div class="tnonprofits-fld"><i>' + r[0] + '</i><b>→ ' + r[1] + '</b></div>';
          }).join('') + '</div>', { w: 360, cls: 'card blue tnonprofits-card' }) +
        I('crm', 220, 110, K.node('New donor CRM', f('{0} people · one record each', n(PEOPLE))), { w: 260, h: 70, cls: 'tnonprofits-node green' }) +
        I('train', 500, 110, hd('Training by role') + li('Front desk: log a gift, print a receipt') + li('Fundraisers: segments, thank-you journeys') + li('Finance: monthly match with accounting'), { w: 280, cls: 'card purple tnonprofits-side' }) +
        I('k0', 220, 110, K.tile('Days to thank a donor', f('{0} → {1}', THX[0], THX[1])), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('k1', 410, 110, K.tile('Donor retention', f('{0} → {1}', pct(RET[0]), pct(RET[1]))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('k2', 600, 110, K.tile('Emails without consent', '0', 'was unknown'), { w: 180, cls: 'tnonprofits-tile blue' }) +
        I('note', 220, 330, '', { w: 560, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'Clean data and trained people matter more than the tool'),
      reset: function (a) { phase(a, -1); st.mark(a, sheets, '', 'tnonprofits-dim'); st.tone(a, 'note', 'gray'); },
      steps: [
        { l: ['h1', 'client'], on: phases + ' ' + sheets + ' side', say: 'Your client: <b>Hikari Food Bank</b> (fictional) in Osaka. 14 staff, hundreds of volunteers, and six spreadsheets that do not agree.', set: function (a) {
          side(a, 'The brief', ['“We want a CRM.”', 'Budget: a small grant for software and 9 weeks of your time.', 'Your first job: find out what they really need.']);
        } },
        { l: ['h2', 'pain'], on: phases + ' ' + sheets + ' side', say: 'In <b>discovery</b> you interview staff. Thank-you letters take 14 days, and the board gets three different totals for the same year.', set: function (a) {
          phase(a, 0); side(a, 'What hurts', ['Thank-yous take 14 days: donors feel ignored.', 'Gift totals differ between sheets and accounting.', 'Nobody knows who agreed to receive email.'], 'red');
        }, wait: 4200 },
        { l: ['h3', 'dup'], on: phases + ' ' + sheets + ' ' + rbars(2), say: f('The <b>data audit</b>: {0} rows across the sheets. {1} of them, {2}, are the same person typed again.', n(ROWS), n(DUP), pct(DUP / ROWS)), set: function (a) {
          phase(a, 1);
        }, wait: 4200 },
        { l: ['dup'], on: phases + ' ' + sheets + ' ' + rbars(3) + ' note', say: f('After matching on name, phone and address, <b>{0} unique people</b> remain. Each will have one record.', n(PEOPLE)), set: function (a) {
          phase(a, 1); st.text(a, 'note', 'Matching rules agreed with staff; doubtful pairs checked by hand.');
        } },
        { l: ['cons'], on: phases + ' ' + sheets + ' ' + rbars(5) + ' note', say: f('{0} people have <b>no record of consent</b> to email. They are kept, but flagged: no emails until they say yes. {1} can be emailed.', n(NOC), n(MAIL)), set: function (a) {
          phase(a, 1); st.text(a, 'note', 'Japan’s personal information law and anti-spam rules apply to charities too.'); st.tone(a, 'note', 'amber');
        }, wait: 4400 },
        { l: ['h4', 'map'], on: phases + ' map t0 t1 t2', say: f('You <b>map fields</b>, test with a sample, then migrate. The totals check finds {0} of gifts counted twice; after the fix, CRM and accounting match.', M(DGIFT)), set: function (a) {
          phase(a, 2);
        }, wait: 4600 },
        { l: ['h5', 'train'], on: phases + ' ' + sheets + ' crm train note', say: 'Before go-live, each team is <b>trained</b> on its own tasks. The old sheets become read-only, so nobody keeps a private copy.', set: function (a) {
          phase(a, 3); st.mark(a, sheets, sheets, 'tnonprofits-dim'); st.text(a, 'note', 'Read-only sheets: one source of truth from day one.'); st.tone(a, 'note', 'green');
        }, wait: 4200 },
        { l: ['h6', 'res'], on: phases + ' crm k0 k1 k2 note', say: f('Three months later: thank-yous go out in <b>{0} days</b>, not {1}, and donor retention rose from {2} to {3}.', THX[1], THX[0], pct(RET[0]), pct(RET[1])), set: function (a) {
          phase(a, 4); st.text(a, 'note', 'Measure the baseline in discovery, or you cannot show the gain.'); st.tone(a, 'note', 'green');
        }, wait: 4400 },
        { l: ['take'], on: phases + ' crm k0 k1 k2 note moral', say: 'The client asked for software. What they needed was <b>clean data, consent and trained people</b>. The CRM made it stick.', set: function (a) {
          phase(a, 4); st.text(a, 'note', 'Hand over: a data owner, a monthly check, a short user guide.'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'crm-migration': {
        facts: [['Discovery', 'Interviews and process mapping to learn the real problem before choosing a tool.'],
          ['De-duplication', 'Merging records that describe the same person, using agreed matching rules.'],
          ['Consent record', 'Proof of what a person agreed to (email, post, phone) and when.'],
          ['Reconciliation', 'Checking that totals in two systems agree, and explaining every difference.'],
          ['Cut-over', 'The moment the new system becomes the one source of truth and the old one is frozen.']],
        pitfalls: ['Choosing software in week one, before anyone knows the processes.',
          'Migrating dirty data “to clean it later”, which never happens.',
          'Going live without training, so staff go back to their own spreadsheets.'],
        uses: ['CRM and database projects for charities and NGOs.', 'Any migration where people data and consent are involved.',
          'Writing the case for a grant that funds digital capacity.'],
        interview: [{ q: 'A charity wants a CRM next month. What do you do first?',
          a: 'Discovery: talk to the people who will use it, map the main processes (gift to thank-you, volunteer sign-up), audit the data and its consent, and agree what success looks like with a baseline. Then pick the simplest tool that fits, migrate clean data and train by role.' }]
      }
    });
  })();

  /* ======================= 2. The non-profit sector in Japan ======================= */
  (function () {
    var st = K.stage('tnonprofits-r2-');
    var I = st.I;
    var nt = K.notes('japan-nonprofits', [
      ['h1', '# Non-profits in Japan'],
      ['many', 'Many legal forms: the form sets the rules and the tax benefits'],
      ['', ''],
      ['h2', '# Common forms'],
      ['npo', '- NPO法人: approved by the prefecture or designated city'],
      ['nin', '- 認定NPO法人: certified NPO; donors get a tax benefit'],
      ['ippan', '- 一般社団法人 / 一般財団法人: founded by registration alone'],
      ['koeki', '- 公益社団法人 / 公益財団法人: approved as public-interest'],
      ['shafuku', '- 社会福祉法人: runs welfare services such as care and nurseries'],
      ['', ''],
      ['h3', '# Working with Japanese non-profits'],
      ['w1', '- Yearly reports to the authority, open to the public'],
      ['w2', '- Many are small: a few staff and many volunteers'],
      ['w3', '- Companies help through staff volunteering and gifts'],
      ['', ''],
      ['h4', '# Case: a study club chooses a form'],
      ['case', 'Volunteer group → NPO法人 → 認定NPO法人 later'],
      ['', ''],
      ['take', '→ Choose the form for the work and the funders you need']
    ]);
    /* [form (JA · EN), how it is set up, donor tax benefit, benefit 0/1, tone] */
    var F = [
      ['NPO法人 · specified non-profit corporation', 'Approved (認証) by the prefecture or designated city under the 1998 NPO Act', 'Not as a rule', 0, 'blue'],
      ['認定NPO法人 · certified NPO', 'An NPO法人 that passes extra tests of public support and good management', 'Yes', 1, 'green'],
      ['一般社団法人 / 一般財団法人 · general association / foundation', 'Registration only; no approval needed', 'No', 0, 'gray'],
      ['公益社団法人 / 公益財団法人 · public-interest association / foundation', 'A general one approved as public-interest by the national or a prefectural government', 'Yes', 1, 'green'],
      ['社会福祉法人 · social welfare corporation', 'Approved to run welfare services such as care homes and nurseries', 'Yes', 1, 'purple']
    ];
    var YES = F.filter(function (r) { return r[3] === 1; }).length;
    if (F.length !== 5 || YES !== 3) throw new Error('japan-nonprofits: data');
    var tbl = function (rows, hi) {
      return '<div class="tnonprofits-grid tnonprofits-r2-t" style="grid-template-columns: 1.25fr 1.6fr .75fr">' +
        '<span class="tnonprofits-gh">Legal form</span><span class="tnonprofits-gh">How it is set up</span><span class="tnonprofits-gh">Tax benefit for donors</span>' +
        range(rows).map(function (k) {
          var on = k === hi ? ' tnonprofits-r2-hi' : '';
          return '<span class="tnonprofits-rl' + on + '">' + F[k][0] + '</span><span class="' + on + '">' + F[k][1] + '</span><span class="' +
            (F[k][3] ? 'tnonprofits-yes' : 'tnonprofits-no') + on + '">' + F[k][2] + '</span>';
        }).join('') + '</div>';
    };
    var W = [['Reporting', 'An NPO法人 files a yearly report and accounts with its authority; anyone can read them.', 'blue'],
      ['Size', 'Many are small: a few paid staff, a volunteer board, simple tools.', 'amber'],
      ['Companies', 'Partners give money, goods, skills and staff volunteering days.', 'green']];
    var G = [['Sakura Study Club', 'volunteer group · no legal form', 'gray'], ['NPO法人', 'can sign a lease and a city contract', 'blue'], ['認定NPO法人', 'donors get a tax benefit', 'green']];
    var GW = ['Needs: a lease, a city contract', 'Needs: a track record of public support'];
    var cards = 'w0 w1 w2', path = 'g0 g1 g2 gw0 gw1 x0 x1';
    S.push(K.lesson({
      level: 'pro', id: 'japan-nonprofits', title: 'The Non-profit Sector in Japan', pillar: 'Japan',
      tag: 'Japan has several <b>legal forms</b> for non-profits; the form decides who approves it and whether donors get a tax benefit.',
      nt: nt, st: st,
      html:
        I('tbl', 20, 34, '', { w: 760, cls: 'card gray tnonprofits-card' }) +
        W.map(function (w, k) { return I('w' + k, 20 + k * 258, 50, hd(w[0]) + '<div class="tnonprofits-sub">' + w[1] + '</div>', { w: 244, cls: 'card tnonprofits-card ' + w[2] }); }).join('') +
        LL.svg(st.W('x0', 'M 250 250 L 288 250') + st.W('x1', 'M 520 250 L 558 250')) +
        G.map(function (g, k) { return I('g' + k, 20 + k * 270, 216, K.node(g[0], g[1]), { w: 230, h: 68, cls: 'tnonprofits-node ' + g[2] }); }).join('') +
        GW.map(function (t, k) { return I('gw' + k, 150 + k * 270, 298, t, { w: 240, cls: 'tnonprofits-tag amber' }); }).join('') +
        I('note', 20, 340, '', { w: 760, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'Choose the form for the work and the funders you need'),
      reset: function (a) { st.mark(a, 'g0 g1 g2', '', 'tnonprofits-on'); st.tone(a, 'note', 'gray'); },
      steps: [
        { l: ['h1', 'many'], on: 'tbl', say: 'In Japan a non-profit can take several <b>legal forms</b>. Each has its own law, its own approval and its own tax rules.', set: function (a) {
          st.text(a, 'tbl', tbl(0));
        } },
        { l: ['h2', 'npo'], on: 'tbl', say: 'The <b>NPO法人</b> (specified non-profit corporation) was created by the 1998 NPO Act. The prefecture or designated city approves it and receives its yearly reports.', set: function (a) {
          st.text(a, 'tbl', tbl(1, 0));
        }, wait: 4400 },
        { l: ['nin'], on: 'tbl', say: 'An NPO法人 that shows wide <b>public support</b> and good management can become a <b>認定NPO法人</b>. Its donors can then claim a tax benefit.', set: function (a) {
          st.text(a, 'tbl', tbl(2, 1));
        }, wait: 4400 },
        { l: ['ippan'], on: 'tbl', say: 'A <b>general incorporated association or foundation</b> (一般社団・財団法人) is set up by registration alone: fast, but with no tax benefit for donors.', set: function (a) {
          st.text(a, 'tbl', tbl(3, 2));
        }, wait: 4200 },
        { l: ['koeki'], on: 'tbl', say: 'A general one can apply to become <b>public-interest</b> (公益社団・財団法人). After approval, stricter rules apply and donors get a tax benefit.', set: function (a) {
          st.text(a, 'tbl', tbl(4, 3));
        }, wait: 4200 },
        { l: ['shafuku'], on: 'tbl', say: '<b>Social welfare corporations</b> (社会福祉法人) run many care homes and nurseries, under close public oversight.', set: function (a) {
          st.text(a, 'tbl', tbl(5, 4));
        } },
        { l: ['h3', 'w1', 'w2', 'w3'], on: cards + ' note', say: 'Working with Japanese non-profits: reports are <b>public</b>, most teams are <b>small</b>, and companies are important partners.', set: function (a) {
          st.text(a, 'note', 'As a consultant: keep tools simple, budgets honest, and plan for volunteers.');
        }, wait: 4200 },
        { l: ['h4', 'case'], on: path + ' note', say: 'A fictional case: <b>Sakura Study Club</b> tutors children as a volunteer group. To sign a lease and a city contract it becomes an NPO法人.', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g1', 'tnonprofits-on');
          st.text(a, 'note', 'A legal form lets the group sign contracts in its own name, not a volunteer’s.');
        }, wait: 4400 },
        { l: ['case'], on: path + ' note', say: 'Later, with a track record of support, it aims for <b>認定NPO法人</b> status, so individual donors get a tax benefit.', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g2', 'tnonprofits-on');
          st.text(a, 'note', 'Check the current rules with the authority or an expert before you choose.'); st.tone(a, 'note', 'amber');
        } },
        { l: ['take'], on: path + ' note moral', say: 'Pick the form that fits the <b>work</b>, the <b>contracts</b> and the <b>funders</b> you need, and expect public reporting.', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g2', 'tnonprofits-on');
          st.text(a, 'note', 'Each form has its own law, approval and reporting.'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-nonprofits': {
        facts: [['NPO法人 (tokutei hieiri katsudou houjin)', 'Specified non-profit corporation under the 1998 NPO Act; approved by the prefecture or designated city.'],
          ['認定NPO法人 (nintei NPO houjin)', 'An NPO法人 certified for public support; donations to it carry a tax benefit.'],
          ['一般社団法人 / 一般財団法人', 'General incorporated association / foundation; set up by registration.'],
          ['公益社団法人 / 公益財団法人', 'Public-interest association / foundation; approved by the national or a prefectural government.'],
          ['所轄庁 (shokatsuchou)', 'The competent authority for an NPO法人: the prefecture or designated city.']],
        pitfalls: ['Assuming every NPO in Japan offers donors a tax benefit.',
          'Choosing the fastest form to set up without checking what funders and partners require.',
          'Forgetting that yearly reports are public: numbers must be right and explained.'],
        uses: ['Advising a group on which legal form to choose.', 'Due diligence before a company partners with a non-profit.',
          'Explaining to overseas donors how giving works in Japan.'],
        interview: [{ q: 'A Japanese company wants to partner with a local non-profit. What would you check?',
          a: 'Its legal form and status (for example NPO法人 or 認定NPO法人), its public yearly reports and accounts, its board and governance, what it has achieved, and how it protects personal data. Then agree the goals, budget and reporting of the partnership in writing.' }]
      }
    });
  })();

  /* ======================= 3. Incident: the emergency appeal ======================= */
  (function () {
    var st = K.stage('tnonprofits-r3-');
    var I = st.I;
    var nt = K.notes('emergency-appeal', [
      ['h1', '# Incident: A Flood Appeal'],
      ['d0', 'Day 0: floods in Minase (fictional); Komorebi runs a centre there'],
      ['', ''],
      ['h2', '# Day 1: Launch'],
      ['w1', '- Wording: “for flood relief in Minase”'],
      ['w2', '- Plus: “any surplus goes to our emergency fund”'],
      ['', ''],
      ['h3', '# Day 2: Surge'],
      ['s1', '- Traffic ×20; the donation form slows down'],
      ['s2', '- Switch to the payment provider’s hosted page'],
      ['', ''],
      ['h4', '# Day 5: Target passed'],
      ['t1', '- Need ¥30M; raised ¥45M'],
      ['t2', '- Change the page: “target reached, thank you”'],
      ['', ''],
      ['h5', '# Day 30: Report back'],
      ['r1', '- ¥30M spent on relief; ¥15M to the emergency fund'],
      ['r2', '- Welcome 7,200 first-time donors'],
      ['', ''],
      ['take', '→ Write the appeal so you can keep every promise']
    ]);
    var DAY = [4000000, 12000000, 14000000, 9000000, 6000000];
    var RAISED = sum(DAY), NEED = 30000000, SURPLUS = RAISED - NEED, AVG = 5000, GIFTS = RAISED / AVG, NEW = GIFTS * 0.8;
    var cum = []; DAY.reduce(function (s, v) { s += v; cum.push(s); return s; }, 0);
    var HIT = cum.findIndex(function (c) { return c >= NEED; });
    if (RAISED !== 45000000 || SURPLUS !== 15000000 || GIFTS !== 9000 || NEW !== 7200 || HIT !== 2 || cum[1] !== 16000000) throw new Error('emergency-appeal: data');
    var TL = [['Day 0', 'Flood'], ['Day 1', 'Launch'], ['Day 2', 'Surge'], ['Day 5', 'Target passed'], ['Day 30', 'Report back']];
    var BX = 480, BS = 280 / 14000000;
    var tl = range(5).map(function (k) { return 'd' + k; }).join(' ');
    var bars = function (k) { return range(k).map(function (j) { return 'bl' + j + ' b' + j; }).join(' '); };
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var day = function (a, k) { st.mark(a, tl, 'd' + k, 'tnonprofits-on'); };
    S.push(K.lesson({
      level: 'pro', id: 'emergency-appeal', title: 'Incident: The Emergency Appeal', pillar: 'Incident',
      tag: 'In a disaster appeal, the <b>wording</b> you publish on day one decides what you may do with the money on day thirty.',
      nt: nt, st: st,
      html:
        TL.map(function (t, k) { return I('d' + k, 20 + k * 154, 34, K.node(t[0], t[1]), { w: 142, h: 50, cls: 'tnonprofits-node gray' }); }).join('') +
        I('side', 20, 100, '', { w: 360, cls: 'card gray tnonprofits-side' }) +
        I('wa', 400, 100, hd('Wording A') + '<div class="tnonprofits-sub">“Give now for flood relief in Minase.”</div><div class="tnonprofits-flag">Every yen is restricted to Minase.</div>', { w: 380, cls: 'card red tnonprofits-card' }) +
        I('wb', 400, 210, hd('Wording B') + '<div class="tnonprofits-sub">“…for flood relief in Minase. If we raise more than needed, we will use it for other emergencies.”</div>', { w: 380, cls: 'card green tnonprofits-card' }) +
        DAY.map(function (v, k) {
          return I('bl' + k, 400, 100 + k * 40, f('Day {0}', k + 1), { w: 70, h: 32, cls: 'tnonprofits-blab' }) +
            I('b' + k, BX, 100 + k * 40, '<span>' + M(v) + '</span>', { w: Math.round(v * BS), h: 32, cls: 'tnonprofits-bar ' + (k <= HIT ? 'blue' : 'green') });
        }).join('') +
        I('status', 400, 310, '', { w: 380, cls: 'tnonprofits-tag gray' }) +
        I('c0', 400, 306, K.tile('Raised', M(RAISED), f('target {0} passed on day {1}', M(NEED), HIT + 1)), { w: 185, cls: 'tnonprofits-tile blue' }) +
        I('c1', 595, 306, K.tile('More than needed', M(SURPLUS), 'Wording B: emergency fund'), { w: 185, cls: 'tnonprofits-tile green' }) +
        I('g0', 400, 306, K.tile('Gifts', n(GIFTS), f('average {0}', yen(AVG))), { w: 185, cls: 'tnonprofits-tile blue' }) +
        I('g1', 595, 306, K.tile('First-time donors', n(NEW), pct(NEW / GIFTS)), { w: 185, cls: 'tnonprofits-tile purple' }) +
        K.moral(st, 'Write the appeal so you can keep every promise'),
      reset: function (a) { day(a, -1); st.tone(a, 'status', 'gray'); },
      steps: [
        { l: ['h1', 'd0'], on: tl + ' side', say: 'Heavy rain floods <b>Minase</b> (fictional), where Komorebi runs a children’s centre. Families need food, cleaning kits and safe places to study.', set: function (a) {
          day(a, 0); side(a, 'Day 0', ['Centre staff are safe; 60 families affected.', 'Need estimated by the local team: ¥30M.', 'The director calls an incident meeting.'], 'red');
        }, wait: 4200 },
        { l: ['h2', 'w1', 'w2'], on: tl + ' side wa wb', say: 'Launch the appeal. <b>Wording A</b> restricts every yen to Minase. <b>Wording B</b> says what happens if more comes in than needed.', set: function (a) {
          day(a, 1); side(a, 'Day 1: launch', ['A clear need and a target: ¥30M.', 'Wording is a promise to donors: legal and moral.', 'The team chooses Wording B.'], 'blue');
        }, wait: 4600 },
        { l: ['h3', 's1'], on: tl + ' side status ' + bars(2), say: f('TV news covers the flood. Day 2 brings <b>{0}</b> and twenty times the usual traffic. The donation form slows to a crawl.', M(DAY[1])), set: function (a) {
          day(a, 2); side(a, 'Day 2: surge', ['Page load: 12 seconds.', 'Some donors try twice and pay twice.', 'Phones ring with “did my gift go through?”'], 'red');
          st.text(a, 'status', '⚠ Donation form slow: gifts are being lost'); st.tone(a, 'status', 'red');
        }, wait: 4400 },
        { l: ['s2'], on: tl + ' side status ' + bars(2), say: 'The fix: point the button to the payment provider’s <b>hosted page</b>, built for peaks. Refund the double payments within a day.', set: function (a) {
          day(a, 2); side(a, 'Day 2: fixed', ['Hosted payment page: fast, secure, no card data on our server.', 'Double payments found in the CRM and refunded.', 'A short FAQ on the website for callers.'], 'green');
          st.text(a, 'status', '✓ Hosted page live: loads in 1 second'); st.tone(a, 'status', 'green');
        }, wait: 4400 },
        { l: ['h4', 't1'], on: tl + ' side c0 c1 ' + bars(5), say: f('Gifts keep coming. By day 5 the appeal has raised <b>{0}</b> against a need of {1}: {2} more than planned.', M(RAISED), M(NEED), M(SURPLUS)), set: function (a) {
          day(a, 3); side(a, 'Day 5: the good problem', [f('Need {0}, raised {1}.', M(NEED), M(RAISED)), f('Target passed on day {0}.', HIT + 1), 'What may we do with the extra?'], 'amber');
        }, wait: 4400 },
        { l: ['t2'], on: tl + ' side c0 c1 ' + bars(5), say: 'Because of Wording B, the extra may go to the <b>emergency fund</b>. With Wording A, Komorebi would have to spend it in Minase, ask donors, or offer refunds.', set: function (a) {
          day(a, 3); side(a, 'Day 5: act', ['Change the page: “Target reached, thank you.”', 'Keep the surplus rule visible.', 'Tell the board and update the risk register.'], 'green');
        }, wait: 4600 },
        { l: ['r2'], on: tl + ' side g0 g1 ' + bars(5), say: f('{0} gifts came in, and <b>{1}</b> were from first-time donors. Most disaster donors never give again unless someone welcomes them.', n(GIFTS), n(NEW)), set: function (a) {
          day(a, 3); side(a, 'Keep the new donors', ['Thank-you within 48 hours, by email.', 'A report with photos at day 30.', 'Invite them, gently, to give monthly.'], 'purple');
        }, wait: 4400 },
        { l: ['h5', 'r1'], on: tl + ' side c0 c1 ' + bars(5), say: f('Day 30: Komorebi reports back. {0} spent on relief, {1} placed in the emergency fund, exactly as promised.', M(NEED), M(SURPLUS)), set: function (a) {
          day(a, 4); side(a, 'Day 30: report back', ['Spending by category, with photos and stories.', 'The surplus and where it went.', 'What we learned: hosted page from day one.'], 'blue');
        }, wait: 4400 },
        { l: ['take'], on: tl + ' side c0 c1 ' + bars(5) + ' moral', say: 'Decide the <b>surplus rule</b> before the money comes, prepare systems for a peak, and report back to every donor.', set: function (a) {
          day(a, 4); side(a, 'Before the next disaster', ['Template appeal text with a surplus rule.', 'Hosted payment page ready.', 'Welcome journey for new donors.'], 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'emergency-appeal': {
        facts: [['Emergency appeal', 'A time-limited fundraising campaign for one disaster or crisis.'],
          ['Surplus clause', 'Appeal wording that says how money beyond the target will be used.'],
          ['Hosted payment page', 'A donation page run by the payment provider, built to handle peaks and card data.'],
          ['Restricted by the appeal', 'Money given in answer to a specific appeal is usually tied to that purpose.'],
          ['Report back', 'Telling donors how their gifts were spent; the basis for trust in the next appeal.']],
        pitfalls: ['Launching an appeal with no target and no surplus rule.',
          'Self-hosted donation forms that fall over under TV-driven traffic.',
          'Treating thousands of first-time disaster donors as one-offs, with no welcome.'],
        uses: ['Disaster response and humanitarian appeals.', 'Incident playbooks for fundraising teams.',
          'Board review after a campaign: what to keep, what to fix.'],
        interview: [{ q: 'Your appeal raised much more than needed and the wording said “for this flood only”. What now?',
          a: 'Stop or change the appeal at once, so no more money comes in under that wording. Spend the extra on longer-term recovery for the same flood if there is a genuine need; otherwise contact donors to ask for consent to use it elsewhere, and offer refunds. Get advice, tell the board, and fix the template for next time.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
