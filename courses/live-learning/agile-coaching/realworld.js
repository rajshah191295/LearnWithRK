/* Agile Coaching & Scrum Master track: Real world lessons (level 'pro'): removing an impediment across departments,
 * coaching agile in a Japanese SI project, and handling management pressure on velocity. Uses the stage kit from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * Companies, people and dates are fictional. Contract and labour points are education only: check the official source.
 * Every class and id starts with tagilecoach- (CSS: realworld.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 10. Removing an impediment across departments ======================= */
  (function () {
    var L = K.lesson('r1');
    var N = K.notes('impediment-escalation', [
      ['t', '# An impediment crosses a department line'],
      ['t1', 'Test environments come from Infra by ticket: about 5 days'],
      ['', ''],
      ['own', '# 1. Can the team solve it?'],
      ['own1', '- Impediment = beyond what the team can fix itself'],
      ['', ''],
      ['vis', '# 2. Make it visible, with numbers'],
      ['vis1', '- Impediment log: what, since when, impact'],
      ['vis2', '- Days lost waiting, per Sprint'],
      ['', ''],
      ['emp', '# 3. Understand the other side'],
      ['emp1', '- Their load, their rules, their goals'],
      ['', ''],
      ['exp', '# 4. Propose an experiment, together'],
      ['exp1', '- Small, time-boxed, easy to undo'],
      ['', ''],
      ['esc', '# 5. Escalate only if needed'],
      ['esc1', '- Bring data and a proposal, not blame'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Data plus an experiment beats a complaint']
    ]);
    var WAIT = [5, 4, 6, 3, 5, 2, 4], AFTER = [1, 1, 2, 1, 0, 1, 1];
    var W_SUM = K.sum(WAIT), A_SUM = K.sum(AFTER);
    var INFRA = [3, 40];
    if (W_SUM !== 29 || A_SUM !== 7 || WAIT.length !== AFTER.length) throw new Error('impediment-escalation: data');
    var LAD = [['Team', 'try to solve it ourselves'], ['Scrum Master', 'make it visible, ask around'], ['Infra lead', 'talk directly, propose a test'], ['Management', 'only with data and a proposal']];
    var LK = 'l0 l1 l2 l3';
    var ladder = function (a, k, skipLast) {
      L.mark(a, LK, k < 0 ? '' : 'l' + k, 'tagilecoach-on');
      L.mark(a, LK, LAD.map(function (x, j) { return j < k ? 'l' + j : ''; }).join(' '), 'tagilecoach-r1-done');
      L.mark(a, LK, skipLast ? 'l3' : '', 'tagilecoach-r1-skip');
    };
    var BX = 40, BY = 100, BPX = 30, BG = 34;
    var bars = function (key, arr, tone) {
      return arr.map(function (d, k) {
        return L.I(key + k, BX + 70, BY + k * BG, d + ' d', { w: Math.max(d * BPX, 46), cls: 'tagilecoach-bar ' + tone });
      }).join('');
    };
    var BK = WAIT.map(function (d, k) { return 'w' + k; }).join(' ');
    var AK = AFTER.map(function (d, k) { return 'a' + k; }).join(' ');
    var LABK = WAIT.map(function (d, k) { return 'n' + k; }).join(' ');
    S.push({
      level: 'pro', id: 'impediment-escalation', title: 'Removing an Impediment Across Departments', pillar: 'Impediments', file: 'impediment.md',
      tag: 'When the block belongs to another department, bring <b>data and an experiment</b>, not a complaint.',
      code: N.code,
      html:
        LL.svg(L.W('f0', 'M 172 120 L 248 120') + L.W('f1', 'M 412 120 L 478 120')) +
        L.I('team', 30, 92, hd('Team Kestrel') + li('needs a test environment'), { w: 140, cls: 'card blue tagilecoach-box' }) +
        L.I('tick', 250, 92, hd('Ticket queue') + li('Infra Dept · about <b>5 days</b>'), { w: 160, cls: 'card red tagilecoach-box' }) +
        L.I('env', 480, 92, hd('Environment') + li('finally ready'), { w: 120, cls: 'card green tagilecoach-box' }) +
        L.I('co', 30, 40, 'Kaede Insurance · policy app', { w: 570, cls: 'tagilecoach-cap' }) +
        L.I('tried', 30, 200, hd('What the team tried first') + li('Share one environment: tests clash') + li('Mock the services: misses real bugs', 'tagilecoach-no'),
          { w: 570, cls: 'card gray tagilecoach-box' }) +
        L.I('log', 30, 40, hd('Impediment log') +
          '<div class="tagilecoach-r1-log"><span>Test env wait</span><span>open since Sprint 9</span><b>high</b></div>' +
          '<div class="tagilecoach-r1-log"><span>Flaky login test</span><span>team owns it</span><b>mid</b></div>', { w: 570, cls: 'card amber tagilecoach-box' }) +
        L.I('cap', BX, 64, 'Days each story waited for an environment · Sprint 10', { w: 520, cls: 'tagilecoach-cap' }) +
        WAIT.map(function (d, k) { return L.I('n' + k, BX, BY + k * BG + 4, 'Story ' + (k + 1), { w: 64, cls: 'tagilecoach-cap' }); }).join('') +
        bars('w', WAIT, 'red') + bars('a', AFTER, 'green') +
        L.I('wt', BX, BY + WAIT.length * BG + 6, 'Total: <b>' + W_SUM + ' days</b> of waiting', { w: 260, cls: 'tagilecoach-tag red' }) +
        L.I('at', BX + 270, BY + WAIT.length * BG + 6, 'After: <b>' + A_SUM + ' days</b>', { w: 200, cls: 'tagilecoach-tag green' }) +
        L.I('infra', 30, 40, hd('Infra’s side of the story') + li('<b>' + INFRA[0] + ' people</b>, about <b>' + INFRA[1] + ' requests</b> a week') + li('Every setup is manual') + li('Security rules: no open access to production data'),
          { w: 570, cls: 'card purple tagilecoach-box' }) +
        L.I('expc', 30, 40, hd('Experiment · 2 Sprints') + li('Infra makes one approved environment <b>template</b>') + li('The team creates and deletes its own copies') + li('Review together after 2 Sprints; easy to stop'),
          { w: 570, cls: 'card green tagilecoach-box' }) +
        LAD.map(function (s, k) { return L.I('l' + k, 620, 40 + k * 82, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 160, h: 70, cls: 'tagilecoach-row tagilecoach-r1-step gray' }); }).join('') +
        L.moral('Data plus an experiment beats a complaint'),
      steps: [
        { line: N.at('t', 't1'), say: 'Team Kestrel needs test environments from the Infra department. Each one takes a ticket and about <b>5 days</b>.', run: function (a) {
          ladder(a, -1);
          L.show(a, 'co team tick env', 'f0 f1');
        }, wait: 3600 },
        { line: N.at('own', 'own1'), say: 'First question: is it really an <b>impediment</b>? The team tried sharing and mocking. Neither works, so it is beyond them.', run: function (a) {
          ladder(a, 0);
          L.show(a, 'co team tick env tried ' + LK, 'f0 f1');
        }, wait: 3800 },
        { line: N.at('vis', 'vis1'), say: 'Kai puts it on the <b>impediment log</b>, visible to everyone, with the date it started and its impact.', run: function (a) {
          ladder(a, 1);
          L.show(a, 'log ' + LK);
        }, wait: 3600 },
        { line: N.at('vis2'), say: 'Then numbers: in one Sprint, seven stories waited <b>29 days</b> in total. Now it is a fact, not a feeling.', run: function (a) {
          ladder(a, 1);
          L.show(a, 'cap wt ' + BK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('emp', 'emp1'), say: 'Before proposing anything, Kai listens to <b>Infra</b>: 3 people, about 40 requests a week, all manual, with strict security rules. They are not the enemy.', run: function (a) {
          ladder(a, 2);
          L.show(a, 'infra ' + LK);
        }, wait: 4000 },
        { line: N.at('exp', 'exp1'), say: 'Together they design an <b>experiment</b>: Infra builds one approved template, the team makes its own copies. Two Sprints, easy to stop.', run: function (a) {
          ladder(a, 2);
          L.show(a, 'expc ' + LK);
        }, wait: 4000 },
        { line: N.at('vis2', 'exp1'), say: 'Result: waiting drops from 29 days to <b>7</b>. Infra also gets fewer tickets, so both sides win.', run: function (a) {
          ladder(a, 2);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('esc', 'esc1'), say: 'Management was <b>not needed</b> this time. If it had been, Kai would bring the same data and a proposal, never blame.', run: function (a) {
          ladder(a, 3, true);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'Remove the impediment at the <b>lowest level</b> that works, and leave the other team better off too.', run: function (a) {
          ladder(a, 3, true);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK + ' moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 11. Coaching agile in a Japanese SI project ======================= */
  (function () {
    var L = K.lesson('r2');
    var N = K.notes('agile-japan-si', [
      ['t', '# Agile in a Japanese SI project'],
      ['t1', 'User company (client) + SIer (vendor), used to waterfall'],
      ['', ''],
      ['con', '# Contract type (education only)'],
      ['c1', '- 請負 ukeoi: the vendor promises a finished result'],
      ['c2', '- 準委任 jun-inin: the vendor promises skilled work, done with care'],
      ['c3', '- IPA published an agile model contract (2020) on a 準委任 basis'],
      ['c4', '- Who instructs vendor staff matters (偽装請負 risk)'],
      ['c5', '- Check the official IPA and MHLW sources, and a lawyer'],
      ['', ''],
      ['po', '# Decision rights'],
      ['po1', '- 稟議 ringi approval can take longer than a Sprint'],
      ['po2', '- Agree up front what the Product Owner decides alone'],
      ['', ''],
      ['fit', '# Use the culture'],
      ['f1', '- 報連相 hou-ren-sou → Review, Daily Scrum, refinement'],
      ['f2', '- 根回し nemawashi before big Review decisions'],
      ['f3', '- Scrum’s name comes from Takeuchi and Nonaka (1986)'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Fix the contract and decision rights first']
    ]);
    var RINGI = [['担当', 'staff', 1], ['課長', 'section mgr', 3], ['部長', 'dept head', 3], ['本部長', 'division head', 3]];
    var R_DAYS = K.sum(RINGI.map(function (r) { return r[2]; }));
    var SPRINT = 10;
    if (R_DAYS !== 10 || !(R_DAYS >= SPRINT)) throw new Error('agile-japan-si: data');
    var RK = RINGI.map(function (r, k) { return 'g' + k; }).join(' ');
    S.push({
      level: 'pro', id: 'agile-japan-si', title: 'Coaching Agile in a Japanese SI Project', pillar: 'Japan', file: 'japan-si.md',
      tag: 'Contract type, decision rights and <b>報連相</b>: what a Scrum Master fixes first on a Japanese client project.',
      code: N.code,
      html:
        LL.svg(L.W('cv', 'M 272 66 L 528 66', { marker: 'none', cls: 'dashed' }) +
          RINGI.slice(1).map(function (r, k) { return L.W('ga' + k, 'M ' + (182 + k * 180) + ' 222 L ' + (208 + k * 180) + ' 222'); }).join('')) +
        L.I('cli', 30, 30, hd('Client') + '<b>Kawasemi Logistics</b><br><small>user company · Product Owner</small>', { w: 240, cls: 'card purple tagilecoach-box' }) +
        L.I('ven', 530, 30, hd('Vendor (SIer)') + '<b>Hoshizora Systems</b><br><small>Developers · Scrum Master</small>', { w: 240, cls: 'card blue tagilecoach-box' }) +
        L.I('old', 300, 46, 'used to: fixed price + waterfall', { w: 200, cls: 'tagilecoach-tag gray' }) +
        L.I('uk', 30, 150, hd('請負 · ukeoi') + li('Promise: a <b>finished result</b>') + li('Scope fixed up front') + li('Change = change request + new price'), { w: 360, cls: 'card amber tagilecoach-box' }) +
        L.I('jn', 410, 150, hd('準委任 · jun-inin') + li('Promise: <b>skilled work</b>, done with care') + li('Scope can change Sprint by Sprint') + li('The client must take part actively'), { w: 360, cls: 'card green tagilecoach-box' }) +
        L.I('ipa', 30, 330, 'IPA’s agile model contract (2020) uses 準委任 · education only: check IPA, MHLW and a lawyer', { w: 740, cls: 'tagilecoach-tag green' }) +
        RINGI.map(function (r, k) { return L.I('g' + k, 30 + k * 180, 196, '<b>' + r[0] + '</b><small>' + r[1] + ' · ' + r[2] + ' d</small>', { w: 150, h: 52, cls: 'tagilecoach-row tagilecoach-r2-rg amber' }); }).join('') +
        L.I('rt', 30, 270, '稟議 ringi: <b>' + R_DAYS + ' working days</b> ≥ one Sprint of ' + SPRINT + ' days → the answer arrives after the Sprint', { w: 740, cls: 'tagilecoach-tag red' }) +
        L.I('dr', 30, 150, hd('Decision rights, agreed at kickoff') + li('<b>PO alone</b>: backlog order, scope inside the budget, accept items · same day', 'tagilecoach-yes') +
          li('<b>Monthly steering</b>: budget, release dates, contract changes') + li('Written down and signed by the 部長'), { w: 740, cls: 'card green tagilecoach-box' }) +
        L.I('hrs', 30, 150, hd('報連相 mapped to Scrum') +
          '<div class="tagilecoach-r2-map"><span><b>報告</b> report</span><i>→</i><span>Sprint Review: show working software</span></div>' +
          '<div class="tagilecoach-r2-map"><span><b>連絡</b> inform</span><i>→</i><span>Daily Scrum + a visible board</span></div>' +
          '<div class="tagilecoach-r2-map"><span><b>相談</b> consult</span><i>→</i><span>refinement, and any time</span></div>', { w: 740, cls: 'card blue tagilecoach-box' }) +
        L.I('nm', 30, 150, hd('根回し nemawashi, used well') + li('Before a big Review decision, Kai and the PO brief the 部長 one to one') + li('No surprises in the meeting, so people can say yes there') +
          li('The decision itself is still made in the open, at the Review'), { w: 740, cls: 'card purple tagilecoach-box' }) +
        L.I('root', 30, 150, hd('A story that helps') + li('Hirotaka Takeuchi and Ikujiro Nonaka, “The New New Product Development Game”, Harvard Business Review, 1986') +
          li('They used the rugby <b>scrum</b> as a picture of a team moving together') + li('Scrum’s creators took the name from it: agile has Japanese roots'), { w: 740, cls: 'card amber tagilecoach-box' }) +
        L.moral('Fix the contract and decision rights first, then use the culture’s strengths'),
      steps: [
        { line: N.at('t', 't1'), say: 'A user company and its SIer start their first agile project. Both are used to <b>fixed-price waterfall</b>.', run: function (a) {
          L.show(a, 'cli ven old', 'cv');
        }, wait: 3600 },
        { line: N.at('con', 'c1'), say: 'Under <b>請負</b> (ukeoi) the vendor promises a finished result. Scope is fixed, and every change needs a change request.', run: function (a) {
          L.show(a, 'cli ven old uk', 'cv');
        }, wait: 3800 },
        { line: N.at('c2', 'c3', 'c5'), say: 'Under <b>準委任</b> (jun-inin) the vendor promises skilled work. IPA’s agile model contract (2020) uses this type. Education only: check the official source.', run: function (a) {
          L.show(a, 'cli ven old uk jn ipa', 'cv');
        }, wait: 4200 },
        { line: N.at('c4', 'c5'), say: 'Who gives instructions to vendor staff also matters in Japan (<b>偽装請負</b>, disguised contracting). The team should work as one self-managing unit; check MHLW guidance.', run: function (a) {
          L.show(a, 'cli ven uk jn ipa', 'cv');
        }, wait: 4200 },
        { line: N.at('po', 'po1'), say: 'Next trap: the client’s Product Owner cannot decide. Each decision climbs the <b>稟議</b> chain: 10 working days, longer than the Sprint.', run: function (a) {
          L.show(a, 'cli ven rt ' + RK, 'ga0 ga1 ga2');
        }, wait: 4000 },
        { line: N.at('po2'), say: 'Kai’s first coaching move: agree <b>decision rights</b> at kickoff. The PO decides backlog and scope alone; budget and dates go to a monthly steering meeting.', run: function (a) {
          L.show(a, 'cli ven dr', 'cv');
        }, wait: 4200 },
        { line: N.at('fit', 'f1'), say: 'Then connect Scrum to habits people already have. <b>報連相</b> maps neatly onto the events, and the weekly status meeting becomes a live demo.', run: function (a) {
          L.show(a, 'cli ven hrs', 'cv');
        }, wait: 4000 },
        { line: N.at('f2'), say: '<b>根回し</b> is not the enemy of transparency. Briefing key people before a big Review avoids surprises, as long as the decision is made in the open.', run: function (a) {
          L.show(a, 'cli ven nm', 'cv');
        }, wait: 4000 },
        { line: N.at('f3', 'take', 'take1'), say: 'And a story that helps: the name <b>Scrum</b> comes from a 1986 article by two Japanese professors. Fix the structure first, then use the culture.', run: function (a) {
          L.show(a, 'cli ven root moral', 'cv');
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 12. When management compares velocity ======================= */
  (function () {
    var L = K.lesson('r3');
    var N = K.notes('velocity-pressure', [
      ['t', '# “Team B must catch up with Team A”'],
      ['t1', 'A director compares velocity across teams'],
      ['', ''],
      ['rel', '# Story points are relative'],
      ['r1', '- Each team has its own scale'],
      ['r2', '- Same work, different numbers'],
      ['', ''],
      ['gh', '# Goodhart’s law'],
      ['g1', '- When a measure becomes a target, it stops measuring'],
      ['g2', '- Pressure inflates points, not results'],
      ['', ''],
      ['need', '# Find the real need'],
      ['n1', '- “What decision is this number for?”'],
      ['n2', '- Usually: can we trust the launch date?'],
      ['', ''],
      ['better', '# Offer better measures'],
      ['b1', '- Items Done and forecast ranges'],
      ['b2', '- Sprint Goals met, cycle time, quality'],
      ['b3', '- Come to the Sprint Review'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- A number that becomes a target stops telling the truth']
    ]);
    var A = [40, 10], B = [18, 9], B2 = [36, 9];
    var TP = A[1] + B[1], LEFT = 45, LEFT_SPR = Math.ceil(LEFT / TP), TO_LAUNCH = 4;
    var GOALS = [[4, 5], [5, 5]];
    if (TP !== 19 || LEFT_SPR !== 3 || TO_LAUNCH - LEFT_SPR !== 1 || B2[1] !== B[1]) throw new Error('velocity-pressure: data');
    var PX = 8;
    var row = function (k, label, pts, items, tone, y) {
      return L.I('lb' + k, 30, y, label, { w: 90, cls: 'tagilecoach-lab' }) +
        L.I('pt' + k, 130, y, pts + ' pts', { w: pts * PX, cls: 'tagilecoach-bar ' + tone }) +
        L.I('it' + k, 130, y + 32, items + ' items Done', { w: 200, cls: 'tagilecoach-cap' });
    };
    S.push({
      level: 'pro', id: 'velocity-pressure', title: 'When Management Compares Velocity', pillar: 'Stakeholders', file: 'velocity.md',
      tag: 'Points are a team’s own scale. Find the <b>real need</b> behind the dashboard and offer measures that help.',
      code: N.code,
      html:
        L.I('dash', 20, 20, '<span class="tagilecoach-rl">Velocity dashboard · Sprint 14</span>', { w: 480, h: 250, cls: 'tagilecoach-region gray' }) +
        row(0, 'Team A', A[0], A[1], 'blue', 64) + row(1, 'Team B', B[0], B[1], 'amber', 140) + row(2, 'Team B · S15', B2[0], B2[1], 'red', 206) +
        L.fig('dir', 560, 20, 'Ms Mori', 'director', 'amber') +
        L.fig('sm', 690, 20, 'Kai', 'Scrum Master', 'green') +
        L.I('bub', 520, 120, '', { w: 260, cls: 'tagilecoach-bub amber' }) +
        L.I('rel', 20, 290, hd('Same work, two scales') + li('Team A calls a small story <b>3</b>; Team B calls the same size <b>1</b>') + li('10 vs 9 items Done: almost the same output'), { w: 480, cls: 'card blue tagilecoach-box' }) +
        L.I('gh', 20, 290, hd('Goodhart’s law') + li('Sprint 15: Team B reports <b>36</b> points for the same <b>9</b> items') + li('The number went up; the results did not'), { w: 480, cls: 'card red tagilecoach-box' }) +
        L.I('fc', 520, 210, hd('Launch forecast') + li(LEFT + ' items left · both teams ≈ <b>' + TP + '</b> a Sprint') + li('≈ <b>' + LEFT_SPR + ' Sprints</b>; ' + TO_LAUNCH + ' before launch') + li('1 Sprint of buffer'),
          { w: 260, cls: 'card green tagilecoach-box' }) +
        L.I('better', 20, 20, hd('A better dashboard') +
          li('Items Done per Sprint and a <b>forecast range</b>') + li('Sprint Goals met: A ' + GOALS[0][0] + ' of ' + GOALS[0][1] + ', B ' + GOALS[1][0] + ' of ' + GOALS[1][1]) +
          li('Cycle time (85th percentile) and bugs found after release') + li('Velocity stays <b>inside</b> each team'), { w: 480, cls: 'card green tagilecoach-box' }) +
        L.I('rev', 20, 290, 'Invitation: Sprint Review, Thursday 15:00, see the software working', { w: 480, cls: 'tagilecoach-tag purple' }) +
        L.moral('A number that becomes a target stops telling the truth'),
      steps: [
        { line: N.at('t', 't1'), say: 'Director Mori sees the dashboard: Team A <b>40</b> points, Team B <b>18</b>. She wants Team B to catch up.', run: function (a) {
          L.text(a, 'bub', '“Team B, please get to 40 next Sprint.”'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 lb1 pt1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('rel', 'r1', 'r2'), say: 'But story points are <b>relative</b>: each team has its own scale. Counting items Done, the teams are almost equal: 10 and 9.', run: function (a) {
          L.text(a, 'bub', '“Team B, please get to 40 next Sprint.”'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub rel');
        }, wait: 4000 },
        { line: N.at('gh', 'g1', 'g2'), say: 'If the pressure stays, Team B will simply estimate bigger: <b>36</b> points for the same 9 items. That is <b>Goodhart’s law</b>.', run: function (a) {
          L.text(a, 'bub', '“Great, Team B doubled!”'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 lb2 pt2 it2 dir sm bub gh');
        }, wait: 4000 },
        { line: N.at('need', 'n1'), say: 'Kai does not argue in the meeting. Later, one to one, he asks: <b>what decision</b> do you need this number for?', run: function (a) {
          L.text(a, 'bub', 'Kai: “What decision is this number helping you make?”'); L.tone(a, 'bub', 'green');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('n2'), say: 'The real need appears: she must tell the board whether the <b>launch date</b> is safe. Velocity was the only number she had.', run: function (a) {
          L.text(a, 'bub', 'Mori: “I must tell the board if the launch is safe.”'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('b1'), say: 'Kai answers that need directly: 45 items left, about 19 a Sprint, so <b>about 3 Sprints</b>. There are 4 before launch: one Sprint of buffer.', run: function (a) {
          L.text(a, 'bub', 'Mori: “I must tell the board if the launch is safe.”'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub fc');
        }, wait: 4200 },
        { line: N.at('better', 'b1', 'b2'), say: 'Together they redesign the dashboard: items Done, forecast ranges, <b>Sprint Goals met</b>, cycle time and quality. Velocity stays inside each team.', run: function (a) {
          L.text(a, 'bub', 'Mori: “This tells me what I actually need.”'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc');
        }, wait: 4200 },
        { line: N.at('b3'), say: 'Best of all, Kai invites her to the <b>Sprint Review</b>: working software says more than any chart.', run: function (a) {
          L.text(a, 'bub', 'Mori: “This tells me what I actually need.”'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc rev');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'Protect the team’s numbers from becoming targets, and serve the manager’s <b>real question</b> instead.', run: function (a) {
          L.text(a, 'bub', 'Mori: “This tells me what I actually need.”'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'impediment-escalation': {
      facts: [
        ['Impediment', 'Something that blocks the team and is beyond its own power to fix'],
        ['Impediment log', 'A visible list: what, since when, impact, owner, next step'],
        ['Cost of delay', 'What waiting costs: here, 29 story-days lost in one Sprint'],
        ['Escalation', 'Moving a problem up only when the lower level cannot solve it']
      ],
      pitfalls: ['Removing problems the team could solve itself, so it never learns.', 'Escalating to management first, which damages trust with the other team.', 'Complaining without numbers or a proposal.'],
      uses: ['Shared environments, approvals, security reviews, other teams’ backlogs.', 'Monthly review of the impediment log with managers.'],
      interview: [{ q: 'Another department is slowing your team down. What do you do?', a: 'Check it is beyond the team, make it visible with data, understand the other side’s constraints, propose a small joint experiment, and escalate only with data and a proposal if that fails.' }]
    },
    'agile-japan-si': {
      facts: [
        ['請負 ukeoi', 'A contract for a finished result; the vendor is responsible for completing it'],
        ['準委任 jun-inin', 'A quasi-mandate: the vendor provides skilled work with due care; common for agile'],
        ['IPA model contract', 'IPA published an agile version of its model contract in 2020, based on 準委任'],
        ['Takeuchi and Nonaka', '“The New New Product Development Game”, Harvard Business Review, 1986: the source of the name Scrum']
      ],
      pitfalls: ['Running Scrum on a fixed-scope 請負 contract with no change mechanism.', 'A client Product Owner who must get 稟議 approval for every decision.', 'Treating vendor developers as people the client directs one by one.'],
      uses: ['Kickoff agreements on decision rights and the steering meeting.', 'Replacing weekly status reports with Sprint Reviews.'],
      interview: [{ q: 'A Japanese client wants Scrum but also a fixed price and fixed scope. How do you respond?', a: 'Explain the trade-off, suggest a 準委任-style contract with clear decision rights, or fix time and budget and let scope flex. Recommend checking the IPA model contract and getting legal advice.' }]
    },
    'velocity-pressure': {
      facts: [
        ['Story points', 'A relative size within one team; not comparable across teams'],
        ['Goodhart’s law', 'When a measure becomes a target, it ceases to be a good measure'],
        ['Throughput forecast', 'Remaining items ÷ items per Sprint, given as a range'],
        ['Sprint Goal hit rate', 'How often the team met its Sprint Goal: a sign of focus and predictability']
      ],
      pitfalls: ['Normalising points across teams, which only moves the inflation around.', 'Arguing with a senior manager in front of others.', 'Refusing to give any number, so managers make up their own.'],
      uses: ['Release forecasts for steering meetings.', 'Designing a management dashboard with leaders.'],
      interview: [{ q: 'A manager wants to rank teams by velocity. What do you say?', a: 'Ask what decision they need to make, explain that points are a team’s own scale and that targets inflate them, and offer measures that answer the real need, such as forecasts, Sprint Goals met and cycle time.' }]
    }
  });
})();
