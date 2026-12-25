/* Sports & Fitness Business track: Advanced lessons (level 'adv'): club licensing and financial rules,
 * a risk register for clubs and events, and digital / AI use cases with one worked example.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, leagues, companies and figures are fictional examples; the league rules are an example set. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Club licensing and financial rules ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a1-');
    var I = st.I;
    var nt = K.notes('club-licence', [
      ['h1', '# Club Licensing and Financial Rules'],
      ['why', 'Each season the league checks every club before it may play'],
      ['', ''],
      ['h2', '# Four groups of criteria (Hoshi League, fictional)'],
      ['crit', 'Sporting (youth academy) · Stadium · Governance · Finance'],
      ['fin', 'Finance: no negative net assets; not 3 losses in a row'],
      ['', ''],
      ['h3', '# Kawasemi FC, ¥M'],
      ['y1', 'Year 1: profit +160 → net assets 660'],
      ['y2', 'Year 2: wages +460 to chase promotion → −300 → 360'],
      ['y3', 'Year 3 forecast: −250 → 110 (second loss in a row)'],
      ['', ''],
      ['h4', '# Options'],
      ['opt', 'New shares ¥300M · wage cut ¥200M · player sale ¥150M'],
      ['note', 'New shares repair net assets, not profit'],
      ['y4', 'Year 4 plan: +50 → net assets 460'],
      ['', ''],
      ['take', '→ Licensing turns overspending into a deadline']
    ]);
    var at = nt.at;
    /* [year, revenue, wages, other costs, new shares] ¥M */
    var YR = [['Year 1', 4000, 2400, 1440, 0], ['Year 2', 4100, 2860, 1540, 0], ['Year 3', 4150, 2860, 1540, 0], ['Year 4', 4300, 2660, 1590, 300]];
    var START = 500;
    var P = YR.map(function (y) { return y[1] - y[2] - y[3]; });
    var NA = [], acc = START;
    YR.forEach(function (y, k) { acc += P[k] + y[4]; NA.push(acc); });
    var SHARES = 300, CUT = 200, SALE = 150;
    if (P.join() !== '160,-300,-250,50' || NA.join() !== '660,360,110,460' || YR[1][2] - YR[0][2] !== 460 ||
      YR[2][2] - YR[3][2] !== CUT || YR[3][1] - YR[2][1] !== SALE || YR[3][4] !== SHARES || NA[2] - 400 >= 0) throw new Error('club-licence: data');
    var CRIT = [['Sporting', 'youth teams, coaches', 'green'], ['Stadium', 'capacity, lights, safety', 'blue'],
      ['Governance', 'audited accounts, board', 'purple'], ['Finance', 'net assets, losses', 'red']];
    var ZERO = 180, SC = 0.25, CX0 = 70, CDX = 124, CW = 64;
    var cx = function (k) { return CX0 + k * CDX; };
    var colTop = function (v) { return v >= 0 ? ZERO - Math.round(v * SC) : ZERO; };
    var colH = function (v) { return Math.round(Math.abs(v) * SC); };
    var cards = keys('k', 4);
    var colsUpto = function (n) {
      var r = ['zl', 'zero'];
      for (var k = 0; k <= n; k++) r.push('p' + k, 'pv' + k, 'x' + k, 'na' + k);
      return r.join(' ') + ' nal';
    };
    S.push({
      level: 'adv', id: 'club-licence', title: 'Club Licensing and Financial Rules', pillar: 'Regulation', file: 'club-licence.md',
      tag: 'A league <b>licenses</b> each club every season; financial rules stop a club from spending its way into collapse.',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Hoshi League licence · Kawasemi FC, ¥M (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        CRIT.map(function (c, k) {
          return I('k' + k, 24 + k * 142, 70, K.hd(c[0]) + K.li(c[1]), { w: 132, cls: 'card ' + c[2] + ' tsportsbusi-card' });
        }).join('') +
        I('r0', 24, 200, K.li('<b>Rule 1</b>: net assets must not be negative at year-end.'), { w: 270, cls: 'tsportsbusi-card' }) +
        I('r1', 306, 200, K.li('<b>Rule 2</b>: no net loss in three years in a row.'), { w: 270, cls: 'tsportsbusi-card' }) +
        I('zl', 4, ZERO - 9, '0', { w: 50, cls: 'tsportsbusi-ln' }) +
        LL.svg(st.W('zero', 'M 60 ' + ZERO + ' L 570 ' + ZERO, { cls: 'tsportsbusi-axis-w', marker: 'none' })) +
        YR.map(function (y, k) {
          var v = P[k];
          return I('p' + k, cx(k), colTop(v), '', { w: CW, h: colH(v), cls: 'tsportsbusi-col ' + (k === 3 ? 'purple tsportsbusi-plan' : v >= 0 ? 'green' : 'red') }) +
            I('pv' + k, cx(k) - 20, v >= 0 ? colTop(v) - 19 : ZERO + colH(v) + 3, (v > 0 ? '+' : '') + K.n(v), { w: CW + 40, cls: 'tsportsbusi-val' }) +
            I('x' + k, cx(k) - 20, 52, y[0] + (k === 3 ? ' (plan)' : ''), { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('na' + k, cx(k) - 22, 300, m(NA[k]), { w: CW + 44, cls: 'tsportsbusi-tag ' + (k === 2 ? 'red' : 'blue') });
        }).join('') +
        I('nal', 24, 280, 'Net assets at year-end', { w: 300, cls: 'tsportsbusi-cap' }) +
        I('warn', cx(2) - 40, 120, '2 losses in a row', { w: 150, cls: 'tsportsbusi-tag red' }) +
        I('o0', 24, 340, K.f('<b>New shares</b> +{0}', m(SHARES)), { w: 176, cls: 'tsportsbusi-tag purple' }) +
        I('o1', 212, 340, K.f('<b>Wage cut</b> −{0}', m(CUT)), { w: 176, cls: 'tsportsbusi-tag green' }) +
        I('o2', 400, 340, K.f('<b>Player sale</b> +{0}', m(SALE)), { w: 176, cls: 'tsportsbusi-tag amber' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Licensing turns overspending into a deadline</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'why'), say: 'Before each season the league checks every club. Without a <b>licence</b> a club may not play, so fixtures never collapse mid-season.', run: function (a) {
          st.mark(a, cards, '', 'tsportsbusi-on');
          st.side(a, 'Why licensing', ['A club that goes bust mid-season breaks the fixture list.', 'Fans, sponsors and broadcasters all lose.']);
          st.paint(a, 'cap side');
        }, wait: 3800 },
        { line: at('h2', 'crit'), say: 'This example league checks <b>four groups</b>: sporting (youth teams), stadium, governance and finance.', run: function (a) {
          st.side(a, 'Criteria', ['Many leagues use similar groups.', 'Each club files documents every year.']);
          st.paint(a, 'cap side ' + cards);
        }, wait: 3800 },
        { line: at('fin'), say: 'Two <b>financial rules</b>: net assets must not go below zero, and a club may not make a loss three years in a row.', run: function (a) {
          st.side(a, 'Financial rules', ['Net assets = what the club owns − what it owes.', 'Negative net assets: 債務超過 (saimu chōka).']);
          st.paint(a, 'cap side ' + cards + ' r0 r1');
          a.flash(st.ids('k3 r0 r1'));
        }, wait: 4200 },
        { line: at('h3', 'y1'), say: K.f('Kawasemi FC starts with {0} net assets. Year 1 earns <b>+{1}</b>, so net assets rise to {2}.', m(START), m(P[0]), m(NA[0])), run: function (a) {
          st.side(a, 'Year 1', [K.f('Revenue {0}, wages {1}.', m(YR[0][1]), m(YR[0][2])), 'Profit is added to net assets.']);
          st.paint(a, 'cap side ' + colsUpto(0));
        }, wait: 3800 },
        { line: at('y2'), say: K.f('Year 2: the club adds {0} in wages to chase promotion. Revenue barely moves: <b>{1}</b>.', m(YR[1][2] - YR[0][2]), m(P[1])), run: function (a) {
          st.side(a, 'Year 2', [K.f('Wage ratio {0}.', pct(YR[1][2] / YR[1][1])), K.f('Net assets fall to {0}.', m(NA[1]))]);
          st.paint(a, 'cap side ' + colsUpto(1));
        }, wait: 4000 },
        { line: at('y3'), say: K.f('Year 3 forecast: <b>{0}</b>. Net assets {1}, and a second loss in a row. One more loss and the licence fails.', m(P[2]), m(NA[2])), run: function (a) {
          st.side(a, 'Warning', ['Rule 2: one more loss year breaks it.', K.f('Rule 1: a loss over {0} next year breaks it too.', m(NA[2]))]);
          st.paint(a, 'cap side ' + colsUpto(2) + ' warn');
          a.flash(st.ids('warn na2'));
        }, wait: 4400 },
        { line: at('h4', 'opt', 'note'), say: K.f('Three options: <b>new shares</b> from the owner (+{0}), a <b>wage cut</b> ({1}), a <b>player sale</b> (+{2}).', m(SHARES), m(CUT), m(SALE)), run: function (a) {
          st.side(a, 'Equity vs profit', ['New shares add to net assets, not to profit.', 'Rule 2 still needs a profit year.']);
          st.paint(a, 'cap side ' + colsUpto(2) + ' warn o0 o1 o2');
        }, wait: 4400 },
        { line: at('y4'), say: K.f('The year 4 plan uses all three: profit <b>+{0}</b> and net assets back to {1}. Both rules pass.', m(P[3]), m(NA[3])), run: function (a) {
          st.side(a, 'Year 4 plan', [K.f('Wages {0}: ratio {1}.', m(YR[3][2]), pct(YR[3][2] / YR[3][1])), 'The loss streak ends.']);
          st.paint(a, 'cap side ' + colsUpto(3) + ' o0 o1 o2');
          a.flash(st.ids('p3 na3'));
        }, wait: 4200 },
        { line: at('take'), say: 'Licensing sets a <b>deadline</b>: a club must fix overspending within a season or two, before it threatens the league.', run: function (a) {
          st.side(a, 'Takeaway', ['Watch the trend, not one year.', 'Plan the fix before the licence review.']);
          st.paint(a, 'cap side ' + colsUpto(3) + ' o0 o1 o2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'club-licence': {
        facts: [['Club licence (クラブライセンス)', 'A yearly permit from the league; criteria cover sporting, stadium, governance and finance.'],
          ['Net assets (純資産)', 'Assets minus liabilities; negative net assets (債務超過) is a common licence red line.'],
          ['New shares (増資)', 'Owners or investors put in capital; this repairs net assets but is not profit.'],
          ['Wage ratio', 'Wages ÷ revenue; the usual early sign of overspending.']],
        pitfalls: ['Treating a capital injection as a fix for losses: the loss streak continues until a profit year.',
          'Counting on promotion money before promotion: the extra wages stay if the club stays down.',
          'Checking the rules only at year-end; the forecast should be tested every quarter.'],
        uses: ['Club finance teams forecasting the licence position each quarter.', 'Owners deciding how much capital to commit.',
          'Advisers building a recovery plan for a club under review.'],
        interview: [{ q: 'An owner offers ¥300M of new shares to a club with two loss years. Is the licence problem solved?',
          a: 'Only partly. The shares lift net assets, so the negative-equity rule is safe, but a rule on consecutive losses needs an actual profit. The club also has to cut costs or raise revenue in the next year.' }]
      }
    });
  })();

  /* ======================= 2. Risk register: from rain to data leaks ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a2-');
    var I = st.I;
    var nt = K.notes('event-risk', [
      ['h1', '# Risks: From Rain to Data Leaks'],
      ['score', 'Risk score = likelihood (1–5) × impact (1–5)'],
      ['', ''],
      ['h2', '# Kawasemi FC risk register (fictional)'],
      ['rain', 'Typhoon or heavy rain cancels a match: 4 × 3 = 12'],
      ['leak', 'Fan data leak: 2 × 5 = 10'],
      ['tout', 'Tickets resold far above face value: 5 × 2 = 10'],
      ['inj', 'Star player injured: 3 × 3 = 9'],
      ['spon', 'Main sponsor leaves: 2 × 4 = 8 · crowd safety: 1 × 5 = 5'],
      ['', ''],
      ['h3', '# Treat the top three'],
      ['m1', 'Rain: cancellation insurance + replay clause → impact 2'],
      ['m2', 'Leak: less data, access control, vendor checks → likelihood 1'],
      ['m3', 'Resale: official resale platform → likelihood 2'],
      ['tot', 'Total score 54 → 39'],
      ['', ''],
      ['take', '→ Review the register every season; some risk always remains']
    ]);
    var at = nt.at;
    /* [label, L, I, L after, I after, tone] */
    var RK = [['Rain', 4, 3, 4, 2], ['Data leak', 2, 5, 1, 5], ['Resale', 5, 2, 2, 2], ['Injury', 3, 3, 3, 3], ['Sponsor', 2, 4, 2, 4], ['Crowd', 1, 5, 1, 5]];
    /* y offset in the cell before / after (two chips share the cell 1 × 5 after treatment) */
    var DY = [[13, 13], [13, 24], [13, 13], [13, 13], [13, 13], [1, 1]];
    var before = RK.map(function (r) { return r[1] * r[2]; }), after = RK.map(function (r) { return r[3] * r[4]; });
    var TB = sum(before), TA = sum(after);
    if (before.join() !== '12,10,10,9,8,5' || TB !== 54 || TA !== 39) throw new Error('event-risk: data');
    var GX = 70, GY = 48, CW = 84, CH = 48;
    var zone = function (s) { return s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green'; };
    var cells = [];
    range(5).forEach(function (li) { range(5).forEach(function (ii) { cells.push([li + 1, ii + 1]); }); });
    var pos = function (L, Im, dy) { return [GX + (L - 1) * CW + 4, GY + (5 - Im) * CH + dy]; };
    var chips = keys('r', 6);
    var grid = cells.map(function (c) { return 'g' + c[0] + c[1]; }).join(' ') + ' ' + keys('lx', 5) + ' ' + keys('ly', 5) + ' axl axi';
    var place = function (a, state) {
      RK.forEach(function (r, k) {
        var p = state[k] ? pos(r[3], r[4], DY[k][1]) : pos(r[1], r[2], DY[k][0]);
        a.move(st.id('r' + k), p[0], p[1]);
      });
    };
    var NONE = [0, 0, 0, 0, 0, 0];
    S.push({
      level: 'adv', id: 'event-risk', title: 'Risks: From Rain to Data Leaks', pillar: 'Risk', file: 'event-risk.md',
      tag: 'A <b>risk register</b> scores each risk by likelihood and impact, so the club spends its effort on the few that matter most.',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kawasemi FC · risk register (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        cells.map(function (c) {
          return I('g' + c[0] + c[1], GX + (c[0] - 1) * CW, GY + (5 - c[1]) * CH, '', { w: CW - 2, h: CH - 2, cls: 'tsportsbusi-cell ' + zone(c[0] * c[1]) });
        }).join('') +
        range(5).map(function (k) {
          return I('lx' + k, GX + k * CW, GY + 5 * CH + 2, String(k + 1), { w: CW, cls: 'tsportsbusi-xl' }) +
            I('ly' + k, GX - 26, GY + (4 - k) * CH + 15, String(k + 1), { w: 20, cls: 'tsportsbusi-ln' });
        }).join('') +
        I('axl', GX, GY + 5 * CH + 20, 'Likelihood →', { w: 5 * CW, cls: 'tsportsbusi-xl' }) +
        I('axi', 4, GY + 5 * CH + 20, 'Impact ↑', { w: 62, cls: 'tsportsbusi-xl' }) +
        RK.map(function (r, k) { var p = pos(r[1], r[2], DY[k][0]); return I('r' + k, p[0], p[1], r[0], { w: CW - 10, cls: 'tsportsbusi-rk' }); }).join('') +
        I('tot', 24, 330, '', { w: 260, cls: 'tsportsbusi-tile purple' }) +
        I('law', 300, 330, '', { w: 276, cls: 'tsportsbusi-tile gray' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Score the risks, treat the top ones, review every season</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'score'), say: 'Each risk gets a <b>likelihood</b> and an <b>impact</b> from 1 to 5. Their product is the score; red cells need action first.', run: function (a) {
          place(a, NONE);
          st.side(a, 'Risk score', ['Likelihood × impact.', 'Green ≤ 5, amber 6–11, red 12+.']);
          st.paint(a, 'cap side ' + grid);
        }, wait: 3800 },
        { line: at('h2', 'rain'), say: K.f('<b>Rain or a typhoon</b> cancels a match: likely in the rainy and typhoon seasons, and costly. Score {0}.', before[0]), run: function (a) {
          place(a, NONE);
          st.side(a, 'Weather', ['Lost ticket and food revenue.', 'Replay costs: staff, security, travel.']);
          st.paint(a, 'cap side ' + grid + ' r0');
          a.flash(st.id('r0'));
        }, wait: 3800 },
        { line: at('leak'), say: K.f('A <b>fan data leak</b> is rare but serious. Under Japan’s APPI, serious leaks must be reported to the regulator and the people affected. Score {0}.', before[1]), run: function (a) {
          place(a, NONE);
          st.side(a, 'Data leak', ['Regulator: the Personal Information Protection Commission (PPC).', 'Trust is hard to win back.']);
          st.paint(a, 'cap side ' + grid + ' r0 r1');
          a.flash(st.id('r1'));
        }, wait: 4400 },
        { line: at('tout'), say: K.f('<b>Resale above face value</b> happens at almost every big match. Since 2019 a Japanese law bans reselling designated event tickets above face value without the organiser’s consent. Score {0}.', before[2]), run: function (a) {
          place(a, NONE);
          st.side(a, 'Ticket resale', ['Fans pay too much; the club gets nothing.', 'Real fans miss out.']);
          st.paint(a, 'cap side ' + grid + ' r0 r1 r2');
          a.flash(st.id('r2'));
        }, wait: 4600 },
        { line: at('inj', 'spon'), say: K.f('Three more: a <b>star injury</b> ({0}), the <b>main sponsor leaving</b> ({1}) and <b>crowd safety</b>, rare but severe ({2}).', before[3], before[4], before[5]), run: function (a) {
          place(a, NONE);
          st.text(a, 'tot', K.tile('Total risk score', String(TB), 'six risks'));
          st.side(a, 'The register', ['One line per risk: owner, score, action.', 'Crowd safety: rare, but always planned for.']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot');
        }, wait: 4200 },
        { line: at('h3', 'm1'), say: 'Treat the top three. <b>Rain</b>: cancellation insurance and a replay clause in contracts cut the impact from 3 to 2.', run: function (a) {
          place(a, [1, 0, 0, 0, 0, 0]);
          st.text(a, 'tot', K.tile('Total risk score', String(TB - before[0] + after[0]), K.f('was {0}', TB)));
          st.text(a, 'law', K.tile('Insurance', 'impact 3 → 2', 'the loss is shared'));
          st.side(a, 'Reduce impact', ['The match can still be cancelled.', 'But the club loses far less money.']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.id('r0'));
        }, wait: 4200 },
        { line: at('m2'), say: '<b>Data leak</b>: keep less data, restrict who can see it and check vendors. Likelihood drops from 2 to 1; the impact stays high.', run: function (a) {
          place(a, [1, 1, 0, 0, 0, 0]);
          st.text(a, 'tot', K.tile('Total risk score', String(TB - before[0] - before[1] + after[0] + after[1]), K.f('was {0}', TB)));
          st.text(a, 'law', K.tile('Controls', 'likelihood 2 → 1', 'impact stays 5'));
          st.side(a, 'Reduce likelihood', ['Data you never collect cannot leak.', 'Plan the response anyway.']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.id('r1'));
        }, wait: 4200 },
        { line: at('m3', 'tot'), say: K.f('<b>Resale</b>: an official resale platform at face value gives fans a fair way to pass on tickets. Total score falls from {0} to <b>{1}</b>.', TB, TA), run: function (a) {
          place(a, [1, 1, 1, 0, 0, 0]);
          st.text(a, 'tot', K.tile('Total risk score', String(TA), K.f('was {0}', TB)));
          st.text(a, 'law', K.tile('Official resale', 'likelihood 5 → 2', 'fans pass on tickets fairly'));
          st.side(a, 'Residual risk', ['What is left after treatment.', 'Injury and sponsor risk stay: owners watch them.']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.ids('r2 tot'));
        }, wait: 4400 },
        { line: at('take'), say: 'A risk register is a <b>living list</b>: owners, scores and actions, reviewed every season and after every incident.', run: function (a) {
          place(a, [1, 1, 1, 0, 0, 0]);
          st.text(a, 'tot', K.tile('Total risk score', String(TA), K.f('was {0}', TB)));
          st.side(a, 'Takeaway', ['Score, treat, review.', 'Every risk has a named owner.']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'event-risk': {
        facts: [['Risk register (リスク登録簿)', 'A list of risks with owner, likelihood, impact, score and actions.'],
          ['Residual risk', 'The risk that remains after controls; it is accepted, watched or insured.'],
          ['APPI and the PPC', 'Japan’s personal data law; serious leaks must be reported to the Personal Information Protection Commission and the people affected.'],
          ['Ticket resale law (チケット不正転売禁止法)', 'In force since 2019: bans reselling designated event tickets above face value as a business without the organiser’s consent.']],
        pitfalls: ['Scoring every risk 3 × 3: a register that does not rank anything is useless.',
          'Writing actions without owners or dates.',
          'Forgetting low-likelihood, high-impact risks such as crowd safety: they need a plan even if the score is low.'],
        uses: ['Season planning with the stadium operator and the city.', 'Insurance renewals: proof of controls can lower the premium.',
          'Board reports on the top five risks each quarter.'],
        interview: [{ q: 'Crowd safety scores only 5 in the register. Can the club ignore it?',
          a: 'No. Its impact is the maximum, so it needs a safety plan, trained stewards and drills even though the likelihood is low. Scores rank where to spend effort; they do not remove duties.' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a3-');
    var I = st.I, W = st.W;
    var nt = K.notes('ai-use-cases', [
      ['h1', '# Digital and AI in Sport'],
      ['grid', 'Rank use cases by value and by feasibility'],
      ['', ''],
      ['h2', '# Six candidates'],
      ['top', 'Start: attendance forecast, automatic highlight clips'],
      ['next', 'Next: personal fan offers, AI coach in the gym app'],
      ['hard', 'Hard: injury risk from training data (health data)'],
      ['easy', 'Easy but small: ticket chatbot'],
      ['', ''],
      ['h3', '# Worked example: attendance forecast'],
      ['feat', 'Inputs: tickets sold so far, opponent, day, kick-off, weather'],
      ['err', 'Back-test on 5 matches: average error 3.2%'],
      ['', ''],
      ['h4', '# Use: kiosk staff'],
      ['old', 'Old rule: 60 staff every match (1 per 250 fans, full house)'],
      ['new', 'New: forecast + 10% buffer → 260 shifts instead of 300'],
      ['save', '40 shifts × ¥12,000 = ¥480,000 over 5 matches'],
      ['guard', 'A manager approves the plan; no personal data used'],
      ['', ''],
      ['take', '→ Start where data exists and value is clear']
    ]);
    var at = nt.at;
    /* use cases: [label, value 1-5, feasibility 1-5, tone] */
    var UC = [['Attendance forecast', 5, 5, 'green'], ['Highlight clips', 3.4, 4.6, 'green'], ['Fan offers', 4.6, 3, 'blue'],
      ['AI gym coach', 3.2, 2.9, 'blue'], ['Injury risk', 4.7, 1.4, 'red'], ['Ticket chatbot', 1.8, 4.6, 'gray']];
    var FC = [9000, 12000, 15000, 10500, 13500], AC = [9400, 11600, 15000, 10100, 14100];
    var ERR = FC.map(function (f, k) { return Math.abs(f - AC[k]) / AC[k]; });
    var MAPE = sum(ERR) / ERR.length;
    var PER = 250, BUF = 1.1, FULL = 15000 / PER, SHIFT = 12000;
    var STAFF = FC.map(function (f) { return Math.min(FULL, Math.ceil(Math.round(f * BUF) / PER)); });
    var OLD = FULL * FC.length, NEW = sum(STAFF), SAVED = OLD - NEW, SAVE_Y = SAVED * SHIFT;
    if ((MAPE * 100).toFixed(1) !== '3.2' || FULL !== 60 || STAFF.join() !== '40,53,60,47,60' || NEW !== 260 || SAVED !== 40 || SAVE_Y !== 480000) throw new Error('ai-use-cases: data');
    /* matrix: x = feasibility, y = value */
    var MX = 60, MY = 50, MW = 520, MH = 250;
    var ux = function (f) { return MX + (f - 1) / 4 * (MW - 130); }, uy = function (v) { return MY + (5 - v) / 4 * (MH - 34); };
    var uc = keys('u', 6);
    var matrix = 'q0 q1 q2 q3 ax ay ' + uc;
    /* forecast chart */
    var BASE = 280, SC = 0.012, CX0 = 70, CDX = 104, CW = 34;
    var cx = function (k) { return CX0 + k * CDX; };
    var col = function (p, k, x, v, cls) { return I(p + k, x, BASE - Math.round(v * SC), '', { w: CW, h: Math.round(v * SC), cls: 'tsportsbusi-col ' + cls }); };
    var FCK = keys('f', 5), ACK = keys('c', 5), XK = keys('x', 5), SK = keys('s', 5);
    var chart = FCK + ' ' + ACK + ' ' + XK + ' lg0 lg1';
    S.push({
      level: 'adv', id: 'ai-use-cases', title: 'Digital and AI Use Cases', pillar: 'Digital & AI', file: 'ai-use-cases.md',
      tag: 'Rank AI ideas by <b>value and feasibility</b>, start where the data already exists, and keep a person in charge of the decision.',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kawasemi FC · AI use cases (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('q0', MX, MY, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell amber' }) +
        I('q1', MX + MW / 2, MY, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell green' }) +
        I('q2', MX, MY + MH / 2, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell gray' }) +
        I('q3', MX + MW / 2, MY + MH / 2, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell blue' }) +
        I('ay', 2, MY + MH + 4, 'Value ↑', { w: 56, cls: 'tsportsbusi-xl' }) +
        I('ax', MX, MY + MH + 4, 'Feasibility (data, skills, cost) →', { w: MW, cls: 'tsportsbusi-xl' }) +
        UC.map(function (u, k) { return I('u' + k, Math.round(ux(u[2])), Math.round(uy(u[1])), u[0], { w: 124, cls: 'tsportsbusi-rk ' + u[3] }); }).join('') +
        FC.map(function (f, k) {
          return col('f', k, cx(k), f, 'blue tsportsbusi-ghost') + col('c', k, cx(k) + CW + 4, AC[k], 'green') +
            I('x' + k, cx(k) - 12, BASE + 5, K.f('Match {0}', k + 1), { w: 2 * CW + 28, cls: 'tsportsbusi-xl' }) +
            I('s' + k, cx(k) - 12, BASE - Math.round(Math.max(f, AC[k]) * SC) - 22, K.f('{0} staff', STAFF[k]), { w: 2 * CW + 28, cls: 'tsportsbusi-tag ' + (STAFF[k] < FULL ? 'green' : 'gray') });
        }).join('') +
        I('lg0', 70, 306, '<i class="blue"></i>forecast', { w: 160, cls: 'tsportsbusi-lg' }) +
        I('lg1', 240, 306, '<i class="green"></i>actual fans', { w: 200, cls: 'tsportsbusi-lg' }) +
        I('t0', 24, 330, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t1', 212, 330, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('t2', 400, 330, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Start where the data exists and the value is clear</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'grid'), say: 'Every vendor offers AI. A simple <b>value × feasibility</b> grid shows where to start.', run: function (a) {
          st.side(a, 'Two questions', ['Value: money saved or earned, fans served.', 'Feasibility: data, skills, cost, rules.']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay');
        }, wait: 3600 },
        { line: at('h2', 'top'), say: 'Top right: <b>attendance forecast</b> (the club already has years of ticket data) and <b>automatic highlight clips</b> from a video vendor.', run: function (a) {
          st.side(a, 'Start here', ['High value, data already exists.', 'Results are easy to measure.']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay u0 u1');
          a.flash(st.id('q1'));
        }, wait: 4000 },
        { line: at('next', 'easy'), say: 'Next: <b>personal fan offers</b> (needs the consented fan profiles) and an <b>AI coach</b> in the gym app. A ticket chatbot is easy but small.', run: function (a) {
          st.side(a, 'Next steps', ['Fan offers build on the CDP.', 'A chatbot saves a little call-centre time.']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay u0 u1 u2 u3 u5');
        }, wait: 4200 },
        { line: at('hard'), say: '<b>Injury risk</b> is valuable but hard: little data per player, and health data is special-care personal information under the APPI.', run: function (a) {
          st.side(a, 'Handle with care', ['Health data: 要配慮個人情報.', 'Consent, strict access, medical staff decide.']);
          st.paint(a, 'cap side ' + matrix);
          a.flash(st.id('u4'));
        }, wait: 4400 },
        { line: at('h3', 'feat'), say: 'Worked example: a model forecasts <b>attendance</b> from tickets sold so far, opponent, day, kick-off time and weather.', run: function (a) {
          st.text(a, 't0', K.tile('Average error', pct(MAPE, 1), 'back-test, 5 matches'));
          st.side(a, 'Inputs', ['Tickets sold so far is the strongest signal.', 'Weather matters for walk-up fans.']);
          st.paint(a, 'cap side ' + FCK + ' ' + XK + ' lg0');
        }, wait: 4000 },
        { line: at('err'), say: K.f('Tested on five past matches, the forecast is within a few hundred fans: average error <b>{0}</b>.', pct(MAPE, 1)), run: function (a) {
          st.text(a, 't0', K.tile('Average error', pct(MAPE, 1), 'back-test, 5 matches'));
          st.side(a, 'Back-test', ['Forecast past matches with only the data known then.', 'Compare with what really happened.']);
          st.paint(a, 'cap side ' + chart + ' t0');
          a.flash(st.id('t0'));
        }, wait: 4000 },
        { line: at('h4', 'old', 'new'), say: K.f('Old rule: <b>{0} kiosk staff</b> every match, sized for a full house. New: forecast + 10%, one staff per {1} fans.', FULL, PER), run: function (a) {
          st.text(a, 't0', K.tile('Average error', pct(MAPE, 1), 'back-test, 5 matches'));
          st.text(a, 't1', K.tile('Shifts: old rule', K.n(OLD), K.f('{0} × {1} matches', FULL, FC.length)));
          st.text(a, 't2', K.tile('Shifts: forecast', K.n(NEW), K.f('big matches keep {0}', FULL)));
          st.side(a, 'Staffing', ['Quiet matches need fewer staff.', 'Big matches keep the full team.']);
          st.paint(a, 'cap side ' + chart + ' ' + SK + ' t0 t1 t2');
        }, wait: 4400 },
        { line: at('save', 'guard'), say: K.f('<b>{0} shifts</b> saved × {1} = {2} over five matches. A manager still approves each plan.', SAVED, yen(SHIFT), yen(SAVE_Y)), run: function (a) {
          st.text(a, 't0', K.tile('Saved', yen(SAVE_Y), K.f('{0} shifts × {1}', SAVED, yen(SHIFT))));
          st.text(a, 't1', K.tile('Shifts: old rule', K.n(OLD), K.f('{0} × {1} matches', FULL, FC.length)));
          st.text(a, 't2', K.tile('Shifts: forecast', K.n(NEW), K.f('big matches keep {0}', FULL)));
          st.side(a, 'Guardrails', ['A person approves the plan.', 'No personal data needed.', 'Re-check the error every month.']);
          st.paint(a, 'cap side ' + chart + ' ' + SK + ' t0 t1 t2');
          a.flash(st.id('t0'));
        }, wait: 4400 },
        { line: at('take'), say: 'Good AI projects in sport start <b>small and measurable</b>, use data the club already has, and keep people in charge.', run: function (a) {
          st.side(a, 'Takeaway', ['Rank by value and feasibility.', 'Prove it with a back-test, then scale.']);
          st.paint(a, 'cap side ' + matrix + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-use-cases': {
        facts: [['Value × feasibility', 'A 2×2 grid to rank ideas: business value against data, skills, cost and rules.'],
          ['Back-test', 'Running a model on past cases using only the data known at the time, then comparing with what happened.'],
          ['MAPE', 'Mean absolute percentage error: the average size of forecast errors as a share of the actual value.'],
          ['Special-care personal information (要配慮個人情報)', 'Under the APPI, sensitive data such as medical history; it normally needs the person’s prior consent to collect.']],
        pitfalls: ['Starting with the most exciting idea instead of the one with data and a clear owner.',
          'Letting a model set prices or staffing with no human check.',
          'Measuring a model only once: demand patterns change, so error must be tracked.'],
        uses: ['Food stock and staff plans from attendance forecasts.', 'Automatic highlight clips for social media within minutes.',
          'Personal offers for consenting fans from the fan data platform.'],
        interview: [{ q: 'A club wants an AI project. Where would you start?',
          a: 'With an attendance forecast: the club already has ticket history, the value (staff, food, pricing) is easy to measure, and no personal data is needed. I would back-test it, run it beside the old rule for a few matches, then let managers use it.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
