/* Decision Making & Critical Thinking track — Advanced lessons (level 'adv'):
 * pre-mortems & red teams, groupthink & healthy dissent, one-way vs two-way doors.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * People are simple schematic SVG figures (the team lead wears a tie); moods change the mouth.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: advanced.css (every class dm3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm3-mo dm3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm3-mo dm3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm3-mo dm3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'dm3-fig ' + (cls || 'gray') });
  };
  var mood = function (a, list, m) { a.rm(list, 'dm3-hap dm3-sad'); if (m) a.add(list, 'dm3-' + m); };
  /* thought bubble + two dots leading down to a head */
  var think = function (id, x, y, w, dx, dy) {
    return I(id, x, y, '', { w: w, cls: 'dm3-bub dm3-th blue hidden' }) +
      I(id + 'd1', dx, dy, '', { w: 12, h: 12, cls: 'dm3-dot blue hidden' }) +
      I(id + 'd2', dx - 4, dy + 20, '', { w: 8, h: 8, cls: 'dm3-dot blue hidden' });
  };

  var S = [];

  /* ======================= 1. Pre-mortems & Red Teams ======================= */
  var pmCode = [
    '# Pre-mortems & Red Teams',
    'Find the failure before it finds you',
    '',
    '# Why plans fail quietly',
    '- Optimism: we picture success',
    '- People keep doubts about a plan to themselves',
    '',
    '# The pre-mortem (Gary Klein)',
    '1. “It is 6 months later. It failed.”',
    '2. Each person writes reasons, alone',
    '3. Share one reason each, round the table',
    '4. Score: likelihood × impact (1–5 each)',
    '5. Fix the top risks: an action and an owner',
    '',
    '# Why it works',
    '- Imagining failure as certain finds more reasons',
    '- It makes doubts safe, even expected',
    '',
    '# Red team',
    '- A separate group attacks the plan',
    '- Attack the plan, never the people',
    '- The owner answers or changes the plan',
    '',
    '# Keep it light',
    '- 30–45 minutes, before you commit',
    '- Not a veto: a list of fixes'
  ];
  var pmAt = finder(pmCode, 'pre-mortem');
  /* the team (x positions on stage) and what each person wrote */
  var PM_TEAM = [
    { n: 'Kai', r: 'team lead', x: 24, t: 'amber dm3-mgr' },
    { n: 'Ana', r: 'design', x: 98, t: 'purple' },
    { n: 'Ravi', r: 'engineer', x: 172, t: 'green' },
    { n: 'Mei', r: 'support', x: 246, t: 'blue' }
  ];
  /* risks: text, written by (team index), likelihood, impact, fix, fix owner (team index) */
  var PM_RISK = [
    { t: 'Payment provider down', by: 0, L: 3, I: 5, fix: 'Second payment provider on standby', own: 0 },
    { t: 'Site slow at sale peak', by: 2, L: 4, I: 4, fix: 'Load test at 3× last sale’s peak', own: 2 },
    { t: 'New checkout confuses users', by: 1, L: 3, I: 3, fix: '', own: -1 },
    { t: 'Support not trained in time', by: 3, L: 4, I: 2, fix: '', own: -1 },
    { t: 'Data-rules review missed', by: 2, L: 2, I: 5, fix: 'Data-rules review in week 2', own: 1 }
  ];
  PM_RISK.forEach(function (r) { r.s = r.L * r.I; });
  var PM_TOP = range(PM_RISK.length).sort(function (p, q) { return PM_RISK[q].s - PM_RISK[p].s; }).slice(0, 3);
  var PM_REST = range(PM_RISK.length).filter(function (k) { return PM_TOP.indexOf(k) < 0; });
  var PM_COUNT = PM_TEAM.map(function (p, k) { return PM_RISK.filter(function (r) { return r.by === k; }).length; });
  if (PM_RISK.map(function (r) { return r.s; }).join() !== '15,16,9,8,10' || PM_TOP.join() !== '1,0,4' ||
      PM_COUNT.join() !== '1,1,2,1' || PM_TOP.some(function (k) { return !PM_RISK[k].fix || PM_RISK[k].own < 0; })) {
    throw new Error('pre-mortem: data');
  }
  var pmFigIds = ids('dm3-pm-p', range(PM_TEAM.length));
  S.push({
    level: 'adv', id: 'pre-mortem', title: 'Pre-mortems & Red Teams', pillar: 'Risk', file: 'pre-mortem.md',
    tag: 'Imagine the plan has <b>already failed</b>, list why, and fix the top reasons before you start. Then let a red team attack it.',
    code: pmCode.join('\n'),
    html:
      I('dm3-pm-plan', 24, 16, '<div class="hd">the plan · ShopCo</div><div class="dm3-planrow"><b>Launch FastPay checkout in 6 weeks</b>' +
        '<span class="chip amber" id="dm3-pm-conf">felt sure: 90%</span></div>', { w: 462, cls: 'card blue hidden' }) +
      think('dm3-pm-th', 150, 162, 270, 282, 226) +
      I('dm3-pm-head', 24, 104, '<div class="hd">imagine · it is 6 months later</div><div class="dm3-news">“The FastPay launch failed.”</div>' +
        '<small class="dm3-sub">Why did it fail? Each person writes every reason, alone.</small>', { w: 462, cls: 'card red dm3-dash hidden' }) +
      I('dm3-pm-fix', 24, 104, '<div class="hd">top 3 risks → action · owner</div>' + PM_TOP.map(function (k, j) {
        return '<div class="dm3-fixrow"><i>' + (j + 1) + '</i><span>' + PM_RISK[k].fix + '</span><b>' + PM_TEAM[PM_RISK[k].own].n + '</b></div>';
      }).join(''), { w: 462, cls: 'card green hidden' }) +
      PM_TEAM.map(function (p, k) {
        return fig('dm3-pm-p' + k, p.x, 280, p.n, p.r, p.t + ' hidden') +
          I('dm3-pm-n' + k, p.x + 42, 260, '✎ ' + PM_COUNT[k], { cls: 'dm3-tag gray hidden' });
      }).join('') +
      I('dm3-pm-rt', 322, 258, '<span class="dm3-regl">red team</span>', { w: 166, h: 122, cls: 'dm3-region red hidden' }) +
      fig('dm3-pm-r0', 334, 280, 'Zoe', 'finance', 'red hidden') +
      fig('dm3-pm-r1', 410, 280, 'Lin', 'ops', 'red hidden') +
      I('dm3-pm-board', 500, 54, '<div class="hd">risk board</div>' +
        '<div class="dm3-rrow dm3-rhead"><span>reason it failed</span><i>L</i><i>I</i><b>L×I</b></div>' +
        PM_RISK.map(function (r, k) {
          return '<div class="dm3-rrow hidden" id="dm3-pm-row' + k + '"><span>' + r.t + '</span>' +
            '<i id="dm3-pm-l' + k + '">–</i><i id="dm3-pm-i' + k + '">–</i><b id="dm3-pm-s' + k + '">–</b>' +
            '<em class="dm3-rank hidden" id="dm3-pm-k' + k + '">' + (PM_TOP.indexOf(k) + 1) + '</em></div>';
        }).join(''), { w: 284, cls: 'card amber hidden' }) +
      I('dm3-pm-why', 500, 290, '<span class="chip purple">“it failed” → more reasons than “could it fail?”</span>' +
        '<small class="dm3-cite">prospective hindsight · Mitchell, Russo &amp; Pennington, 1989</small>', { w: 284, cls: 'hidden' }) +
      I('dm3-pm-ask', 500, 272, '<div class="hd">red team asks</div><div class="dm3-q">If the payment provider is down at peak, can people still pay?</div>' +
        '<div class="dm3-ans hidden" id="dm3-pm-ans"><b>owner:</b> yes, standby provider; add a 10-min switch drill</div>', { w: 284, cls: 'card red hidden' }) +
      moral('dm3-pm-moral', 'Assume it failed, find out why, and fix that first'),
    steps: [
      { line: pmAt('Find the failure'), say: 'ShopCo’s team plans a new checkout in <b>6 weeks</b>. Everyone feels sure it will go well.', run: function (a) {
        a.show('dm3-pm-plan ' + pmFigIds); mood(a, pmFigIds, 'hap');
      }, wait: 3000 },
      { line: pmAt('- Optimism', '- People keep doubts'), say: 'Plans look safer than they are. <b>Mei</b> has a worry, but in a happy room the worry stays unsaid.', run: function (a) {
        mood(a, 'dm3-pm-p3', null);
        a.show('dm3-pm-th dm3-pm-thd1 dm3-pm-thd2'); a.text('dm3-pm-th', 'Last sale, the payment page was slow… should I say it?'); a.flash('dm3-pm-th');
      }, wait: 3400 },
      { line: pmAt('# The pre-mortem', '1. “It is 6 months'), say: 'Kai runs a <b>pre-mortem</b>: “Imagine it is 6 months later and the launch <b>failed</b>. Why?”', run: function (a) {
        a.hide('dm3-pm-th dm3-pm-thd1 dm3-pm-thd2'); a.show('dm3-pm-head'); a.flash('dm3-pm-head');
        mood(a, pmFigIds, null);
      }, wait: 3200 },
      { line: pmAt('2. Each person writes'), say: 'Everyone writes reasons <b>alone</b> first, so nobody copies the loudest voice. Ravi finds two.', run: function (a) {
        a.show(ids('dm3-pm-n', range(PM_TEAM.length))); a.flash(ids('dm3-pm-n', range(PM_TEAM.length)));
      }, wait: 3000 },
      { line: pmAt('3. Share one reason'), say: 'They share <b>one reason each</b>, round the table, until the list is done. Mei’s worry is now on the board.', run: function (a) {
        a.hide(ids('dm3-pm-n', range(PM_TEAM.length))); a.show('dm3-pm-board');
        PM_RISK.forEach(function (r, k) { a.later(250 * k, function () { a.show('dm3-pm-row' + k); }); });
        mood(a, 'dm3-pm-p3', 'hap');
      }, wait: 3400 },
      { line: pmAt('4. Score'), say: 'Each reason gets <b>likelihood</b> × <b>impact</b>, 1 to 5. “Site slow at sale peak” scores 4 × 4 = <b>16</b>.', run: function (a) {
        PM_RISK.forEach(function (r, k) {
          a.text('dm3-pm-l' + k, r.L); a.text('dm3-pm-i' + k, r.I); a.text('dm3-pm-s' + k, r.s);
          tone(a, 'dm3-pm-row' + k, r.s >= 15 ? 'red' : r.s >= 10 ? 'amber' : 'gray');
        });
        a.flash(ids('dm3-pm-s', range(PM_RISK.length)));
      }, wait: 3400 },
      { line: pmAt('5. Fix the top risks'), say: 'The <b>top 3</b> each get an action and an <b>owner</b>. The rest are noted and watched.', run: function (a) {
        a.hide('dm3-pm-head'); a.show('dm3-pm-fix ' + ids('dm3-pm-k', PM_TOP)); a.add(ids('dm3-pm-row', PM_REST), 'dm3-dim');
        a.set('dm3-pm-conf', 'top 3 risks owned'); tone(a, 'dm3-pm-conf', 'green');
      }, wait: 3600 },
      { line: pmAt('- Imagining failure', '- It makes doubts safe'), say: 'Why it works: treating failure as <b>certain</b> helps people find more reasons, and makes doubts a normal part of the job.', run: function (a) {
        a.show('dm3-pm-why'); a.flash('dm3-pm-why');
      }, wait: 3600 },
      { line: pmAt('# Red team', '- A separate group', '- Attack the plan', '- The owner answers'), say: 'A <b>red team</b> from outside attacks the plan, not the people. The owner answers, or changes the plan.', run: function (a) {
        a.hide('dm3-pm-why'); a.show('dm3-pm-rt dm3-pm-r0 dm3-pm-r1 dm3-pm-ask'); a.flash('dm3-pm-ask');
        a.later(1300, function () { a.show('dm3-pm-ans'); a.flash('dm3-pm-ans'); });
      }, wait: 4000 },
      { line: pmAt('- 30–45 minutes', '- Not a veto'), say: 'Keep it short, before you commit. The goal is not to stop the plan, but a <b>list of fixes</b>.', run: function (a) {
        mood(a, pmFigIds + ' dm3-pm-r0 dm3-pm-r1', 'hap'); a.show('dm3-pm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Groupthink & Healthy Dissent ======================= */
  var gtCode = [
    '# Groupthink & Healthy Dissent',
    'Groupthink: wanting agreement more than',
    '  the best answer (Irving Janis, 1972)',
    '',
    '# How it shows up',
    '- The leader gives a view first',
    '- Silence is read as agreement',
    '- Doubts stay private (self-censorship)',
    '- Dissenters feel pressure to fit in',
    '- It looks like 100% agreement',
    '',
    '# Healthy dissent: what helps',
    '- Leader speaks last',
    '- Everyone writes a view first, alone',
    '- A rotating devil’s advocate',
    '- Invite an outside view',
    '- Thank the person who disagrees',
    '',
    '# After the decision',
    '- Disagree and commit: argue, then all in',
    '- Write down the concerns; review them later'
  ];
  var gtAt = finder(gtCode, 'groupthink');
  /* says: what they said out loud; thinks: their private view; vote: written vote alone ('A' = for Plan A, 'N' = not yet) */
  var GT = [
    { n: 'Ana', r: 'design', x: 24, t: 'purple', says: '“Sure!”', thinks: 'Older users phone us', vote: 'N' },
    { n: 'Ravi', r: 'engineer', x: 104, t: 'green', says: '(nods)', thinks: 'Chat team too small', vote: 'N' },
    { n: 'Kai', r: 'team lead', x: 184, t: 'amber dm3-mgr', says: '“Plan A!”', thinks: 'For Plan A', vote: 'A' },
    { n: 'Mei', r: 'support', x: 264, t: 'blue', says: '(silent)', thinks: 'No data yet', vote: 'N' },
    { n: 'Jo', r: 'sales', x: 344, t: 'red', says: '“Agreed”', thinks: 'For Plan A', vote: 'A' }
  ];
  var GT_LEAD = 2;
  var gtFor = GT.filter(function (p) { return p.vote === 'A'; }).length;
  var gtNot = GT.length - gtFor;
  var GT_DOUBT = range(GT.length).filter(function (k) { return GT[k].vote !== 'A'; });
  if (GT.length !== 5 || gtFor !== 2 || gtNot !== 3 || GT_DOUBT.join() !== '0,1,3' || GT[GT_LEAD].vote !== 'A') throw new Error('groupthink: data');
  var gtFigIds = ids('dm3-gt-p', range(GT.length));
  var chat = function (a, lines) {
    a.text('dm3-gt-log', lines.map(function (l) {
      return '<div class="dm3-line"><b class="' + GT[l[0]].t.split(' ')[0] + '">' + GT[l[0]].n + '</b><span>' + l[1] + '</span></div>';
    }).join(''));
  };
  var speak = function (a, k) { a.rm(gtFigIds, 'glow'); if (k >= 0) a.add('dm3-gt-p' + k, 'glow'); };
  S.push({
    level: 'adv', id: 'groupthink', title: 'Groupthink & Healthy Dissent', pillar: 'Group decisions', file: 'groupthink.md',
    tag: 'When a group wants <b>agreement</b> more than the best answer, doubts go quiet. A few simple habits bring them back.',
    code: gtCode.join('\n'),
    html:
      I('dm3-gt-plan', 24, 16, '<div class="hd">on the table</div><div class="dm3-planrow"><b id="dm3-gt-pt">Plan A: move all customer support to chat only</b></div>',
        { w: 440, cls: 'card blue hidden' }) +
      I('dm3-gt-chat', 24, 98, '<div class="hd">in the meeting</div><div id="dm3-gt-log"></div>', { w: 440, h: 128, cls: 'card gray hidden' }) +
      GT.map(function (p, k) {
        return fig('dm3-gt-p' + k, p.x, 266, p.n, p.r, p.t + ' hidden') +
          (p.vote === 'A' ? '' : I('dm3-gt-q' + k, p.x + 44, 246, '?', { w: 22, cls: 'dm3-tag blue dm3-qm hidden' }));
      }).join('') +
      I('dm3-gt-da', 84, 240, 'devil’s advocate', { cls: 'dm3-tag red hidden' }) +
      I('dm3-gt-tbl', 480, 54, '<div class="hd">out loud vs inside</div>' +
        '<div class="dm3-grow dm3-rhead"><span>who</span><i>says</i><b>thinks</b></div>' +
        GT.map(function (p, k) {
          return '<div class="dm3-grow" id="dm3-gt-row' + k + '"><span>' + p.n + '</span><i>' + p.says + '</i>' +
            '<b class="hidden" id="dm3-gt-th' + k + '">' + p.thinks + '</b></div>';
        }).join(''), { w: 304, cls: 'card amber hidden' }) +
      I('dm3-gt-t1', 480, 276, '<span class="chip amber">out loud: ' + GT.length + ' of ' + GT.length + ' for Plan A</span>', { w: 304, cls: 'hidden' }) +
      I('dm3-gt-t2', 480, 314, '<span class="chip green">written alone: ' + gtFor + ' for · ' + gtNot + ' not yet</span>', { w: 304, cls: 'hidden' }) +
      I('dm3-gt-out', 480, 352, '<span class="chip purple">outside view: hear 10 real calls</span>', { w: 304, cls: 'hidden' }) +
      moral('dm3-gt-moral', 'Make disagreement easy to say, then commit together'),
    steps: [
      { line: gtAt('Groupthink:', '  the best answer', '- The leader gives a view first'), say: 'Kai, the team lead, opens with their own view: “I love <b>Plan A</b>. We’re agreed, right?”', run: function (a) {
        a.show('dm3-gt-plan dm3-gt-chat ' + gtFigIds); mood(a, 'dm3-gt-p' + GT_LEAD, 'hap'); speak(a, GT_LEAD);
        chat(a, [[GT_LEAD, 'I love Plan A. We’re all agreed, right?']]);
      }, wait: 3200 },
      { line: gtAt('- Silence is read', '- It looks like 100%'), say: 'People nod or stay quiet. The room <b>looks</b> united: 5 of 5 for Plan A.', run: function (a) {
        speak(a, -1); a.show('dm3-gt-tbl dm3-gt-t1'); a.flash('dm3-gt-t1');
        mood(a, gtFigIds, 'hap');
        chat(a, [[GT_LEAD, 'I love Plan A. We’re all agreed, right?'], [0, 'Sure!'], [4, 'Agreed.']]);
      }, wait: 3400 },
      { line: gtAt('- Doubts stay private'), say: 'Inside, <b>three of five</b> have doubts. Nobody wants to be the one who slows things down.', run: function (a) {
        a.show(ids('dm3-gt-th', range(GT.length)) + ' ' + ids('dm3-gt-q', GT_DOUBT)); a.flash(ids('dm3-gt-q', GT_DOUBT));
        mood(a, ids('dm3-gt-p', GT_DOUBT), null);
        GT_DOUBT.forEach(function (k) { tone(a, 'dm3-gt-row' + k, 'red'); });
      }, wait: 3400 },
      { line: gtAt('- Dissenters feel pressure'), say: 'Ana tries. The answer, “let’s stay positive”, tells everyone that <b>doubts are not welcome</b>.', run: function (a) {
        speak(a, 0); mood(a, 'dm3-gt-p0', 'sad');
        chat(a, [[0, 'I’m worried: many older customers phone us.'], [4, 'Let’s stay positive, we need to move fast.'], [GT_LEAD, 'Right. Next topic.']]);
      }, wait: 3600 },
      { line: gtAt('- Leader speaks last', '- Everyone writes a view first'), say: 'Next week Kai <b>speaks last</b>, and everyone first writes a view <b>alone</b>: 2 for, 3 not yet.', run: function (a) {
        speak(a, -1); mood(a, gtFigIds, null); a.hide(ids('dm3-gt-q', GT_DOUBT));
        a.show('dm3-gt-t2'); a.add('dm3-gt-t1', 'dm3-dim'); a.flash('dm3-gt-t2');
        chat(a, [[GT_LEAD, 'Before I say anything: write your view, alone.'], [GT_LEAD, '2 for, 3 not yet. Let’s hear the doubts.']]);
      }, wait: 3800 },
      { line: gtAt('- A rotating devil’s advocate', '- Invite an outside view'), say: 'Ravi is this week’s <b>devil’s advocate</b>: arguing against is Ravi’s job, so it is safe. They also get an <b>outside view</b>.', run: function (a) {
        a.show('dm3-gt-da dm3-gt-out'); a.flash('dm3-gt-da'); speak(a, 1);
        chat(a, [[1, 'Devil’s advocate: what if chat waits hit 20 minutes?'], [3, 'We could listen to 10 real support calls first.']]);
      }, wait: 3800 },
      { line: gtAt('- Thank the person'), say: 'Kai <b>thanks</b> the people who disagreed. Next time, doubts come out sooner.', run: function (a) {
        speak(a, GT_LEAD); mood(a, 'dm3-gt-p0 dm3-gt-p' + GT_LEAD, 'hap');
        chat(a, [[GT_LEAD, 'Thank you, Ana and Ravi. This is what I need to hear.'], [0, 'Could we keep phone support for older customers?']]);
      }, wait: 3400 },
      { line: gtAt('- Disagree and commit', '- Write down the concerns'), say: 'They choose <b>Plan A+</b>. Not everyone loved it, but all <b>commit</b>, and the concerns are written down to review.', run: function (a) {
        speak(a, -1); mood(a, gtFigIds, 'hap');
        a.set('dm3-gt-pt', 'Plan A+: chat first, keep phone for 3 months, then review');
        GT.forEach(function (p, k) { tone(a, 'dm3-gt-row' + k, 'green'); });
        chat(a, [[GT_LEAD, 'Decided: Plan A+. We review wait times in 3 months.'], [1, 'Not my first choice, but I’m in.']]);
      }, wait: 3800 },
      { say: 'Agreement is only worth something if <b>disagreement was possible</b>.', run: function (a) {
        a.show('dm3-gt-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. One-Way vs Two-Way Doors ======================= */
  var rdCode = [
    '# One-Way vs Two-Way Doors',
    'Ask: if we are wrong, how hard is it to undo?',
    '',
    '# Two-way door (easy to reverse)',
    '- Undo in days, at low cost',
    '- Decide fast, with a small team',
    '- Act on about 70% of the info you want',
    '- Watch what happens, adjust',
    '',
    '# One-way door (hard to reverse)',
    '- Undo takes months, or is impossible',
    '- Slow down: more options, more voices',
    '- Run a pre-mortem, sleep on it',
    '',
    '# Common mistakes',
    '- Treating every choice as one-way: slow',
    '- Rushing a real one-way door',
    '',
    '# Turn one-way into two-way',
    '- Pilot, trial period, staged rollout',
    '- Shorter contracts, options to exit',
    '- Archive before you delete'
  ];
  var rdAt = finder(rdCode, 'reversible-decisions');
  /* decisions: text, days to undo (Infinity = never), expected door key; two-way if undo <= RD_LIMIT days */
  var RD_LIMIT = 7, RD_SLOW = 14, RD_FAST = 1;
  var RD = [
    { t: 'New colour for the Buy button', undo: 0.5, u: 'undo: hours', door: 'two' },
    { t: 'Sign a 5-year office lease', undo: 1825, u: 'undo: years', door: 'one' },
    { t: 'Price test with 5% of users', undo: 1, u: 'undo: 1 day', door: 'two' },
    { t: 'Delete old customer records', undo: Infinity, u: 'undo: never', door: 'one' },
    { t: 'Trial a new chat tool, 30 days', undo: 2, u: 'undo: 2 days', door: 'two' },
    { t: 'Move the app to a new database', undo: 180, u: 'undo: ~6 months', door: 'one' }
  ];
  var RD_TWO = range(RD.length).filter(function (k) { return RD[k].undo <= RD_LIMIT; });
  var RD_ONE = range(RD.length).filter(function (k) { return RD[k].undo > RD_LIMIT; });
  RD_TWO.concat(RD_ONE).forEach(function (k) { if ((RD[k].undo <= RD_LIMIT ? 'two' : 'one') !== RD[k].door) throw new Error('reversible-decisions: door'); });
  var rdAllSlow = RD.length * RD_SLOW;
  var rdMatched = RD_ONE.length * RD_SLOW + RD_TWO.length * RD_FAST;
  if (RD_TWO.join() !== '0,2,4' || RD_ONE.join() !== '1,3,5' || rdAllSlow !== 84 || rdMatched !== 45) throw new Error('reversible-decisions: data');
  var RD_BAR = 180; /* px for the longest bar */
  var rdSlot = function (k) {
    var two = RD_TWO.indexOf(k) >= 0, j = two ? RD_TWO.indexOf(k) : RD_ONE.indexOf(k);
    return [two ? 298 : 556, 130 + j * 52];
  };
  var DOOR = function (two) {
    return '<svg class="dm3-door" viewBox="0 0 44 48" aria-hidden="true"><rect class="dm3-fr" x="6" y="4" width="22" height="40" rx="2"/>' +
      '<path class="dm3-lf" d="M6 4 L20 9 L20 48 L6 44 Z"/>' +
      (two ? '<path class="dm3-ar" d="M30 18 H42 M38 14 L42 18 L38 22 M42 30 H30 M34 26 L30 30 L34 34"/>'
        : '<path class="dm3-ar" d="M30 24 H42 M38 20 L42 24 L38 28"/>') + '</svg>';
  };
  var rdIds = ids('dm3-rd-d', range(RD.length));
  S.push({
    level: 'adv', id: 'reversible-decisions', title: 'One-Way vs Two-Way Doors', pillar: 'Speed', file: 'reversible-decisions.md',
    tag: 'Most decisions are <b>easy to undo</b>: make them fast. Save slow, careful thinking for the few you <b>cannot take back</b>.',
    code: rdCode.join('\n'),
    html:
      I('dm3-rd-inl', 24, 38, 'decisions this week', { cls: 'dm3-lbl hidden' }) +
      I('dm3-rd-two', 290, 64, '<div class="dm3-dh">' + DOOR(true) + '<div><b>two-way door</b><small>easy to undo</small></div></div>',
        { w: 236, h: 234, cls: 'dm3-panel green hidden' }) +
      I('dm3-rd-one', 548, 64, '<div class="dm3-dh">' + DOOR(false) + '<div><b>one-way door</b><small>hard to undo</small></div></div>',
        { w: 236, h: 234, cls: 'dm3-panel red hidden' }) +
      RD.map(function (d, k) {
        return I('dm3-rd-d' + k, 24, 64 + k * 46, '<b>' + d.t + '</b><small id="dm3-rd-u' + k + '">' + d.u + '</small>',
          { w: 220, h: 40, cls: 'dm3-dec gray hidden' });
      }).join('') +
      I('dm3-rd-r2', 290, 312, '<span class="chip green">decide in a day</span><span class="chip green">small team</span><span class="chip green">~70% of the info</span>',
        { w: 236, cls: 'dm3-chips hidden' }) +
      I('dm3-rd-r1', 548, 312, '<span class="chip red">slow down</span><span class="chip red">more voices</span><span class="chip red">pre-mortem</span>',
        { w: 236, cls: 'dm3-chips hidden' }) +
      I('dm3-rd-q', 24, 348, '<span class="chip big amber">If we are wrong, how hard is it to undo?</span>', { w: 500, cls: 'hidden' }) +
      I('dm3-rd-bars', 24, 64, '<div class="hd">waiting time · 6 decisions</div>' +
        '<div class="dm3-bl">everything treated as one-way</div><div class="dm3-bar red" style="width:' + RD_BAR + 'px"><b>' + rdAllSlow + ' days</b></div>' +
        '<div class="dm3-bl">speed matched to the door</div><div class="dm3-bar green" style="width:' + Math.round(RD_BAR * rdMatched / rdAllSlow) + 'px"><b>' + rdMatched + ' days</b></div>' +
        '<small class="dm3-sub">slow = ' + RD_SLOW + ' days, fast = ' + RD_FAST + ' day</small>' +
        '<div class="dm3-warn">✗ and never rush the lease or the delete</div>', { w: 244, cls: 'card amber hidden' }) +
      I('dm3-rd-conv', 24, 64, '<div class="hd">make it more two-way</div>' +
        '<div class="dm3-cv"><span>5-year lease</span><b>1 year + option to extend</b></div>' +
        '<div class="dm3-cv"><span>delete records</span><b>archive 90 days, then delete</b></div>' +
        '<div class="dm3-cv"><span>new database</span><b>run both side by side first</b></div>', { w: 244, cls: 'card green hidden' }) +
      moral('dm3-rd-moral', 'Fast through two-way doors, careful through one-way doors'),
    steps: [
      { line: rdAt('Ask: if we are wrong'), say: 'ShopCo has <b>six decisions</b> this week. The key question for each: if we are wrong, how hard is it to <b>undo</b>?', run: function (a) {
        a.show('dm3-rd-inl dm3-rd-q ' + rdIds); a.flash('dm3-rd-q');
      }, wait: 3200 },
      { line: rdAt('# Two-way door', '# One-way door'), say: 'Some choices are <b>two-way doors</b>: walk back out if you don’t like the room. Others are <b>one-way</b>.', run: function (a) {
        a.show('dm3-rd-two dm3-rd-one'); a.flash('dm3-rd-two dm3-rd-one');
      }, wait: 3200 },
      { line: rdAt('- Undo in days'), say: 'A button colour, a 5% price test, a 30-day trial: all undone in <b>days</b>. Two-way doors.', run: function (a) {
        a.hide('dm3-rd-inl');
        RD_TWO.forEach(function (k, j) { a.later(300 * j, function () { var p = rdSlot(k); a.move('dm3-rd-d' + k, p[0], p[1]); tone(a, 'dm3-rd-d' + k, 'green'); }); });
      }, wait: 3400 },
      { line: rdAt('- Undo takes months'), say: 'A 5-year lease, deleted records, a database move: months to undo, or <b>never</b>. One-way doors.', run: function (a) {
        a.hide('dm3-rd-inl');
        RD_ONE.forEach(function (k, j) { a.later(300 * j, function () { var p = rdSlot(k); a.move('dm3-rd-d' + k, p[0], p[1]); tone(a, 'dm3-rd-d' + k, 'red'); }); });
      }, wait: 3400 },
      { line: rdAt('- Decide fast', '- Act on about 70%', '- Watch what happens'), say: 'Two-way doors: decide <b>fast</b>, with a small team, on about 70% of the info. Watch and adjust.', run: function (a) {
        a.hide('dm3-rd-q'); a.show('dm3-rd-r2'); a.flash('dm3-rd-r2');
      }, wait: 3400 },
      { line: rdAt('- Slow down', '- Run a pre-mortem'), say: 'One-way doors: <b>slow down</b>. Look at more options, hear more voices, run a pre-mortem.', run: function (a) {
        a.show('dm3-rd-r1'); a.flash('dm3-rd-r1');
      }, wait: 3400 },
      { line: rdAt('- Treating every choice', '- Rushing a real'), say: 'Treat all six as one-way and you wait <b>' + rdAllSlow + ' days</b>. Match speed to the door: <b>' + rdMatched + ' days</b>.', run: function (a) {
        a.show('dm3-rd-bars'); a.flash('dm3-rd-bars');
      }, wait: 3800 },
      { line: rdAt('- Pilot, trial', '- Shorter contracts', '- Archive before'), say: 'Better still, turn one-way doors into <b>two-way</b>: a shorter lease, archive before delete, run both systems first.', run: function (a) {
        a.hide('dm3-rd-bars'); a.show('dm3-rd-conv'); a.flash('dm3-rd-conv');
        RD_ONE.forEach(function (k) { a.add('dm3-rd-d' + k, 'dm3-soft'); });
      }, wait: 3800 },
      { say: 'Most doors open both ways. Move <b>fast</b> through those, and take your time with the rest.', run: function (a) {
        a.show('dm3-rd-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pre-mortem': {
      facts: [
        ['Pre-mortem', 'Gary Klein’s method (Harvard Business Review, 2007): assume the project has failed, then explain why'],
        ['Prospective hindsight', 'Mitchell, Russo & Pennington (1989): imagining an event has already happened raised the number of reasons people found by about 30%'],
        ['Planning fallacy', 'Kahneman & Tversky: we tend to underestimate time, cost and risk for our own plans'],
        ['Risk score', 'likelihood × impact on 1–5 scales; a simple way to rank, not a precise measure'],
        ['Red team', 'an independent group that tries to defeat the plan; common in security, the military and strategy reviews']
      ],
      pitfalls: [
        'Discussing out loud before writing alone: the first or most senior voice shapes the list.',
        'Making it a blame session. Talk about the plan, not about people.',
        'Listing risks but giving them no owner or action.',
        'Running it after the decision is final, when nobody can change anything.',
        'Letting a red team “win” by veto: it informs the owner, who still decides.'
      ],
      uses: [
        'Product launches, migrations and big releases.',
        'Hiring for a key role, or starting a new team.',
        'Personal plans: a job change or a move abroad.',
        'Security reviews (a red team tries to break in).'
      ],
      interview: [
        { q: 'How would you run a pre-mortem for a project starting next month?', a: '30–45 minutes. Say “it is 6 months later and it failed”. Everyone writes reasons alone (5 min), share one each round the table, score likelihood × impact, and give the top 3 an action and an owner. Review the list at the next milestone.' },
        { q: 'How is a red team different from a pre-mortem?', a: 'A pre-mortem uses the team’s own imagination. A red team is a separate group, often with fresh eyes, whose job is to attack the plan. Both produce fixes; the owner decides.' }
      ]
    },
    'groupthink': {
      facts: [
        ['Groupthink', 'Irving Janis (1972): a group’s wish for harmony overrides a realistic look at options'],
        ['Janis’s symptoms', 'e.g. illusion of invulnerability, self-censorship, illusion of unanimity, pressure on dissenters, “mindguards”'],
        ['Asch experiments', 'in the 1950s many people sometimes gave an obviously wrong answer to match the group; one ally made this much rarer'],
        ['Devil’s advocate', 'a role that argues against the plan; rotate it so it never sticks to one person'],
        ['Disagree and commit', 'argue openly before the decision, then support it fully once made']
      ],
      pitfalls: [
        'The leader “just sharing a first thought” at the start: it becomes the anchor.',
        'Taking silence or nods as agreement, especially in online calls.',
        'A token devil’s advocate nobody really listens to.',
        'Punishing the messenger, even with a look or a joke.',
        'Confusing harmony with agreement: in some cultures people rarely disagree in a big meeting, so ask in writing or one-to-one.'
      ],
      uses: [
        'Leadership and planning meetings.',
        'Hiring panels: each interviewer scores alone before the debrief.',
        'Incident reviews and design reviews.',
        'Teams across cultures, where open disagreement can feel risky.'
      ],
      interview: [
        { q: 'You lead a meeting and everyone agrees with you at once. What do you do?', a: 'Treat it as a warning sign. Ask for written views first, name a devil’s advocate, ask “what would make this fail?”, and thank whoever raises a concern.' },
        { q: 'What does “disagree and commit” mean, and what makes it fair?', a: 'People argue openly, then support the final decision fully. It is fair when they were truly heard, the reasons are explained, and concerns are written down to review later.' }
      ]
    },
    'reversible-decisions': {
      facts: [
        ['Type 1 / Type 2', 'popularised by Amazon’s 2015 shareholder letter: one-way (Type 1) decisions need care; two-way (Type 2) ones should be fast'],
        ['~70% rule', 'the 2016 letter suggests most decisions should be made with about 70% of the information you wish you had'],
        ['Reversibility', 'think in cost and time to undo: money, trust, data, people’s careers'],
        ['Options', 'a trial period, pilot or exit clause makes a one-way door partly two-way, often for a small price'],
        ['Cost of delay', 'slow decisions have a cost too: lost learning, lost time and lost energy']
      ],
      pitfalls: [
        'Using one heavy process for every decision.',
        'Calling a decision “two-way” when undoing it would hurt customers, data or trust.',
        'Forgetting hidden one-way parts: a public announcement, a layoff, a data deletion.',
        'Never actually reversing a two-way decision that is not working.'
      ],
      uses: [
        'Product experiments and A/B tests (two-way).',
        'Contracts, hiring, architecture and data deletion (often one-way).',
        'Team process changes: “let’s try it for 4 weeks”.',
        'Personal choices: try a course before a degree.'
      ],
      interview: [
        { q: 'How do you decide how much time to spend on a decision?', a: 'Ask how costly it is to undo and how big the impact is. Easy to undo: decide quickly with a small group and watch the results. Hard to undo: slow down, widen options, run a pre-mortem.' },
        { q: 'Give an example of turning a one-way door into a two-way door.', a: 'Instead of migrating all users at once, roll out to 5% behind a feature flag and keep the old system running, so you can switch back if problems appear.' }
      ]
    }
  });
})();
