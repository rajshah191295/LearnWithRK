/* User Research track: Real-world lessons (level 'pro'): research in Japan, planning a study on a deadline,
 * turning findings into decisions. Stage is 800 x 450 px. NOTES panel; steps find their note line by full text.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr4- (CSS: realworld.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr4-off'); else a.rm(ids, 'uxr4-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 10. Research in Japan ======================= */
  var jpCode = [
    '# Research in Japan',
    'Same methods, different signals',
    '',
    '# Recruiting',
    '- Screen by behaviour, not by job title',
    '- A thank-you payment (謝礼) is normal; state it in the invitation',
    '',
    '# Politeness can hide problems',
    '- “大丈夫です” (“It’s fine”) may cover a struggle',
    '- Watch what they do: count retries and pauses',
    '- Ask indirectly: “Where would a friend get stuck?”',
    '',
    '# Groups and status',
    '- In a group, people often follow the most senior voice',
    '- Prefer one-to-one sessions',
    '',
    '# Language and devices',
    '- Moderator script in polite Japanese (丁寧語)',
    '- Test on phones first; LINE is a common contact channel'
  ];
  var jpAt = finder(jpCode, 'japan-research');
  var JP_RETRY = 3, JP_PAUSE = 48, JP_GROUP = 1, JP_SOLO = 4, JP_SOLO_N = 4;
  if (JP_SOLO <= JP_GROUP || JP_SOLO_N !== 4 || JP_RETRY < 2) throw new Error('japan-research: data drifted');
  var jpAv = function (id, ch, cls) { return '<i class="uxr4-av ' + cls + '" id="' + id + '">' + ch + '</i>'; };
  var JP_ALL = 'uxr4-jp-scr uxr4-jp-ses uxr4-jp-ind uxr4-jp-grp uxr4-jp-solo uxr4-jp-dev uxr4-jp-moral';
  S.push({
    level: 'pro', id: 'japan-research', title: 'Research in Japan', pillar: 'Japan market', file: 'japan-research.md',
    tag: 'In Japan, polite answers can hide problems: <b>watch behaviour</b>, ask indirectly, and prefer one-to-one sessions.',
    code: jpCode.join('\n'),
    html:
      I('uxr4-jp-scr', 20, 26, '<div class="hd">screener · Kumo Kitchen Japan</div>' +
        '<div class="uxr4-li uxr4-bad" id="uxr4-jp-s0">“Are you a manager?”</div>' +
        '<div class="uxr4-li uxr4-good" id="uxr4-jp-s1">“Ordered groceries online in the last 30 days?”</div>' +
        '<div class="uxr4-li" id="uxr4-jp-s2">謝礼 (thank-you): ¥5,000 gift card, example amount</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-jp-ses', 20, 168, '<div class="hd">session · task “pause next week”</div>' +
        '<div class="uxr4-row">' + jpAv('uxr4-jp-p', 'P5', 'purple') + '<div class="uxr4-bub">“大丈夫です” <small>(“It’s fine”)</small></div></div>' +
        '<div class="uxr4-log" id="uxr4-jp-log"><span>retries <b>' + JP_RETRY + '</b></span><span>pause <b>' + JP_PAUSE + ' s</b></span><span>hint <b>needed</b></span></div>' +
        '<div class="uxr4-gap" id="uxr4-jp-gap">said: fine · did: struggled</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-jp-ind', 410, 26, '<div class="hd">ask indirectly</div><div class="uxr4-li">“Where would a friend get stuck here?”</div><div class="uxr4-li uxr4-ans">“My mother would never find this button.”</div>', { w: 370, cls: 'card blue hidden' }) +
      I('uxr4-jp-grp', 410, 156, '<div class="hd">group session</div><div class="uxr4-row">' + jpAv('uxr4-jp-g0', 'S', 'amber') + jpAv('uxr4-jp-g1', 'A', 'gray') + jpAv('uxr4-jp-g2', 'B', 'gray') + jpAv('uxr4-jp-g3', 'C', 'gray') +
        '<div class="uxr4-small">senior: “It’s good.”<br>others: “同じです” (“Same”)</div></div><div class="uxr4-res">issues found: <b>' + JP_GROUP + '</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('uxr4-jp-solo', 410, 284, '<div class="hd">one-to-one sessions</div><div class="uxr4-res">' + JP_SOLO_N + ' sessions → issues found: <b>' + JP_SOLO + '</b></div>', { w: 370, cls: 'card green hidden' }) +
      I('uxr4-jp-dev', 20, 358, '<span class="chip blue">phone first</span> <span class="chip green">LINE for contact</span> <span class="chip purple">polite script (丁寧語)</span>', { w: 760, cls: 'uxr4-chips hidden' }) +
      moral('uxr4-jp-moral', 'Trust what they do over what they politely say'),
    steps: steps([
      [jpAt('# Research in Japan', 'Same methods, different signals', '# Recruiting', '- Screen by behaviour, not by job title'), 'Kumo Kitchen is launching in Japan. The first screener asks about <b>job title</b>, which says nothing about grocery habits.', 3600],
      [jpAt('- A thank-you payment (謝礼) is normal; state it in the invitation'), 'Screen by <b>behaviour</b> instead, and state the thank-you payment (謝礼) clearly in the invitation.', 3600],
      [jpAt('# Politeness can hide problems', '- “大丈夫です” (“It’s fine”) may cover a struggle'), 'After the task, P5 says <b>“大丈夫です”</b>: “It’s fine.” Is it?'],
      [jpAt('- Watch what they do: count retries and pauses'), 'The log says otherwise: <b>3 retries</b>, a 48-second pause, and a hint was needed.', 3600],
      [jpAt('- Watch what they do: count retries and pauses'), 'Politeness and modesty can hide problems. <b>Behaviour</b> is the evidence; the comment is context.', 3600],
      [jpAt('- Ask indirectly: “Where would a friend get stuck?”'), 'Asking <b>indirectly</b> makes criticism easier: “Where would a friend get stuck?” Now the real problem comes out.', 3800],
      [jpAt('# Groups and status', '- In a group, people often follow the most senior voice'), 'In a group session the most <b>senior</b> person speaks first, and others agree: only 1 issue found.', 3800],
      [jpAt('- Prefer one-to-one sessions'), 'Four <b>one-to-one</b> sessions with similar people find 4 different issues. Each person speaks freely.', 3600],
      [jpAt('# Language and devices', '- Moderator script in polite Japanese (丁寧語)', '- Test on phones first; LINE is a common contact channel'), 'Use a polite script, test on <b>phones</b> first, and consider LINE for scheduling, if participants agree.', 3800],
      [jpAt('Same methods, different signals'), 'Trust what they <b>do</b> over what they politely say.']
    ], function (a, k) {
      var on = ['uxr4-jp-scr'];
      if (k >= 2) on.push('uxr4-jp-ses');
      if (k >= 5) on.push('uxr4-jp-ind');
      if (k >= 6) on.push('uxr4-jp-grp');
      if (k >= 7) on.push('uxr4-jp-solo');
      if (k >= 8) on.push('uxr4-jp-dev');
      if (k >= 9) on.push('uxr4-jp-moral');
      a.hide(JP_ALL); a.show(on.join(' '));
      a.rm('uxr4-jp-s0', 'uxr4-struck'); if (k >= 1) a.add('uxr4-jp-s0', 'uxr4-struck');
      off(a, 'uxr4-jp-s1 uxr4-jp-s2', k < 1);
      tone(a, 'uxr4-jp-scr', k >= 1 ? 'green' : 'red');
      off(a, 'uxr4-jp-log', k < 3);
      off(a, 'uxr4-jp-gap', k < 4);
      tone(a, 'uxr4-jp-ses', k >= 3 ? 'red' : 'gray');
      a.rm('uxr4-jp-g0', 'glow'); if (k === 6) a.add('uxr4-jp-g0', 'glow');
      if (k === 3) a.flash('uxr4-jp-log');
    })
  });

  /* ======================= 11. Planning a Study on a Deadline ======================= */
  var rpCode = [
    '# Planning a Study on a Deadline',
    'Client: Hoshino Insurance (fictional)',
    'Ask: “Why do people abandon claims in our app?”',
    'A decision is due in 10 working days',
    '',
    '# Start from the decision',
    '- Decision: fix the current flow, or rebuild it?',
    '- Research questions serve that decision',
    '',
    '# The smallest study that answers it',
    '- Analytics review: days 1–2',
    '- Recruiting: days 1–3 (send the screener on day 1)',
    '- 6 remote usability sessions: days 4–6',
    '- Synthesis: days 7–8 · readout: day 9 · buffer: day 10',
    '',
    '# Over-recruit',
    '- Book 8 people for 6 sessions: some cancel',
    '',
    '# One page, signed',
    '- Goal, questions, method, people, dates, risks',
    '- The client signs it before the first session'
  ];
  var rpAt = finder(rpCode, 'research-plan');
  var RP_DAYS = 10;
  var RP = [
    { t: 'Analytics', s: 1, e: 2, c: 'blue', at: 3 },
    { t: 'Recruiting', s: 1, e: 3, c: 'amber', at: 4 },
    { t: 'Sessions', s: 4, e: 6, c: 'purple', at: 4 },
    { t: 'Synthesis', s: 7, e: 8, c: 'green', at: 5 },
    { t: 'Readout', s: 9, e: 9, c: 'red', at: 5 },
    { t: 'Buffer', s: 10, e: 10, c: 'gray', at: 5 }
  ];
  var RP_BOOK = 8, RP_CANCEL = 2, RP_SEATS = 6;
  if (RP_BOOK - RP_CANCEL !== RP_SEATS || RP[2].s <= RP[1].e || RP[5].e !== RP_DAYS || RP[4].e >= RP_DAYS) throw new Error('research-plan: data drifted');
  var rpHead = '<div class="uxr4-gr uxr4-gday"><span></span><div>';
  for (var d = 1; d <= RP_DAYS; d++) rpHead += '<i>' + d + '</i>';
  rpHead += '</div></div>';
  var rpRows = RP.map(function (r, i) {
    return '<div class="uxr4-gr"><span>' + r.t + '</span><div class="uxr4-lane"><i class="uxr4-bar ' + r.c + '" id="uxr4-rp-b' + i + '" style="left:' + ((r.s - 1) / RP_DAYS * 100) + '%;width:' + ((r.e - r.s + 1) / RP_DAYS * 100) + '%"></i></div></div>';
  }).join('');
  var rpSq = '';
  for (var q = 0; q < RP_BOOK; q++) rpSq += '<i class="uxr4-sq" id="uxr4-rp-q' + q + '"></i>';
  var RP_ALL = 'uxr4-rp-ask uxr4-rp-dec uxr4-rp-gantt uxr4-rp-over uxr4-rp-one uxr4-rp-sign uxr4-rp-moral';
  S.push({
    level: 'pro', id: 'research-plan', title: 'Planning a Study on a Deadline', pillar: 'Client project', file: 'research-plan.md',
    tag: 'Start from the client’s <b>decision</b>, pick the smallest study that answers it, and plan the days.',
    code: rpCode.join('\n'),
    html:
      I('uxr4-rp-ask', 20, 26, '<div class="hd">client ask · Hoshino Insurance</div><div class="uxr4-q">“Why do people abandon claims in our app?”</div><div class="uxr4-small">decision due in 10 working days</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-rp-dec', 410, 26, '<div class="hd">the decision</div><div class="uxr4-q">Fix the current flow, or rebuild it?</div>' +
        '<div class="uxr4-chips" id="uxr4-rp-rq"><span class="chip blue">Where do people quit?</span><span class="chip purple">Why there?</span><span class="chip green">Fixable in the flow?</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('uxr4-rp-gantt', 20, 150, '<div class="hd">plan · 10 working days</div>' + rpHead + rpRows, { w: 520, cls: 'card gray hidden' }) +
      I('uxr4-rp-over', 560, 150, '<div class="hd">recruiting</div><div class="uxr4-sqs">' + rpSq + '</div><div class="uxr4-small">book 8 · 2 cancel · 6 sessions</div>', { w: 220, cls: 'card amber hidden' }) +
      I('uxr4-rp-one', 560, 268, '<div class="hd">one-page plan</div><div class="uxr4-small">goal · questions · method · people · dates · risks</div>', { w: 220, cls: 'card blue hidden' }) +
      I('uxr4-rp-sign', 20, 352, '<span class="chip green">✓ signed by the client’s product owner on day 1</span>', { w: 520, cls: 'uxr4-chips hidden' }) +
      moral('uxr4-rp-moral', 'Decision first, smallest study second, dates on one page'),
    steps: steps([
      [rpAt('# Planning a Study on a Deadline', 'Client: Hoshino Insurance (fictional)', 'Ask: “Why do people abandon claims in our app?”', 'A decision is due in 10 working days'), 'A client, Hoshino Insurance, asks: why do people <b>abandon claims</b> in our app? They must decide in 10 working days.', 3800],
      [rpAt('# Start from the decision', '- Decision: fix the current flow, or rebuild it?'), 'First find the <b>decision</b> behind the question: fix the current flow, or rebuild it?', 3600],
      [rpAt('- Research questions serve that decision'), 'Then write <b>research questions</b> that serve that decision: where, why, and is it fixable?', 3600],
      [rpAt('# The smallest study that answers it', '- Analytics review: days 1–2'), 'Pick the <b>smallest study</b> that answers them. Start with two days of analytics: where do claims stop?', 3600],
      [rpAt('- Recruiting: days 1–3 (send the screener on day 1)', '- 6 remote usability sessions: days 4–6'), 'Recruiting starts on <b>day 1</b>, because people need notice. Six remote sessions run on days 4–6.', 3800],
      [rpAt('- Synthesis: days 7–8 · readout: day 9 · buffer: day 10'), 'Two days of synthesis, the <b>readout</b> on day 9, and one day of buffer for surprises.', 3600],
      [rpAt('# Over-recruit', '- Book 8 people for 6 sessions: some cancel'), '<b>Over-recruit</b>: book 8 people for 6 seats. Two cancel, and the plan still holds.', 3600],
      [rpAt('# One page, signed', '- Goal, questions, method, people, dates, risks'), 'Put it all on <b>one page</b>: goal, questions, method, people, dates and risks.'],
      [rpAt('- The client signs it before the first session'), 'The client <b>signs the plan</b> on day 1, so nobody argues about scope at the readout.'],
      [rpAt('A decision is due in 10 working days'), 'Decision first, <b>smallest study</b> second, dates on one page.']
    ], function (a, k) {
      var on = ['uxr4-rp-ask'];
      if (k >= 1) on.push('uxr4-rp-dec');
      if (k >= 3) on.push('uxr4-rp-gantt');
      if (k >= 6) on.push('uxr4-rp-over');
      if (k >= 7) on.push('uxr4-rp-one');
      if (k >= 8) on.push('uxr4-rp-sign');
      if (k >= 9) on.push('uxr4-rp-moral');
      a.hide(RP_ALL); a.show(on.join(' '));
      off(a, 'uxr4-rp-rq', k < 2);
      RP.forEach(function (r, i) { a.rm('uxr4-rp-b' + i, 'uxr4-on'); if (k >= r.at) a.add('uxr4-rp-b' + i, 'uxr4-on'); });
      for (var i = 0; i < RP_BOOK; i++) { a.rm('uxr4-rp-q' + i, 'uxr4-x'); if (i >= RP_SEATS) a.add('uxr4-rp-q' + i, 'uxr4-x'); }
    })
  });

  /* ======================= 12. Turning Findings into Decisions ======================= */
  var fdCode = [
    '# Turning Findings into Decisions',
    'A finding nobody acts on is wasted',
    '',
    '# Score each finding',
    '- Severity: 1 minor, 2 major, 3 blocker',
    '- Reach: % of users affected',
    '- Score = severity × reach',
    '',
    '# Sort by score, then effort',
    '- Score 70+ and low effort: fix now',
    '- Score 70+ and high effort: plan it',
    '- Below 70: backlog',
    '',
    '# Read out in 20 minutes',
    '- Top findings, each with one clip or quote',
    '- One clear recommendation per finding',
    '',
    '# Close the loop',
    '- Log the decision, the owner and the date',
    '- Measure the metric after release'
  ];
  var fdAt = finder(fdCode, 'findings-decisions');
  var FD = [
    { id: 'F1', t: 'Photo upload fails on older phones', sev: 3, reach: 40, eff: 'high' },
    { id: 'F2', t: 'Claim status is unclear after sending', sev: 2, reach: 70, eff: 'low' },
    { id: 'F3', t: 'Policy number is hard to find', sev: 3, reach: 25, eff: 'low' },
    { id: 'F4', t: 'Text too small for older users', sev: 2, reach: 20, eff: 'low' },
    { id: 'F5', t: 'The word “excess” confuses people', sev: 1, reach: 50, eff: 'low' }
  ];
  var FD_CUT = 70;
  FD.forEach(function (f) { f.score = f.sev * f.reach; f.bucket = f.score >= FD_CUT ? (f.eff === 'low' ? 0 : 1) : 2; });
  var FD_ORDER = FD.map(function (f, i) { return i; }).sort(function (x, y) { return FD[y].score - FD[x].score; });
  var FD_B0 = 31, FD_B1 = 22; /* claim abandonment before / after the release, % */
  if (FD_ORDER.join() !== '1,0,2,4,3' || FD.map(function (f) { return f.bucket; }).join() !== '1,0,0,2,2' || FD[1].score !== 140) throw new Error('findings-decisions: data drifted');
  var FD_Y = function (pos) { return 62 + pos * 40; };
  var FD_BK = ['Fix now', 'Plan it', 'Backlog'], FD_BT = ['green', 'blue', 'gray'];
  var fdRows = FD.map(function (f, i) {
    return I('uxr4-fd-r' + i, 20, FD_Y(i), '<span class="uxr4-fid">' + f.id + '</span><span class="uxr4-ft">' + f.t + '</span>' +
      '<b id="uxr4-fd-s' + i + '">' + f.sev + '</b><b id="uxr4-fd-p' + i + '">' + f.reach + '%</b><b class="uxr4-sc" id="uxr4-fd-x' + i + '">' + f.score + '</b>', { w: 450, cls: 'uxr4-frow hidden' });
  }).join('');
  var fdBk = FD_BK.map(function (b, bi) {
    return '<div class="uxr4-bk ' + FD_BT[bi] + '"><b>' + b + '</b><div>' + FD_ORDER.filter(function (i) { return FD[i].bucket === bi; }).map(function (i) { return '<span class="chip ' + FD_BT[bi] + '">' + FD[i].id + '</span>'; }).join(' ') + '</div></div>';
  }).join('');
  var FD_RIDS = FD.map(function (f, i) { return 'uxr4-fd-r' + i; }).join(' ');
  var FD_ALL = FD_RIDS + ' uxr4-fd-head uxr4-fd-bk uxr4-fd-read uxr4-fd-log uxr4-fd-met uxr4-fd-moral';
  S.push({
    level: 'pro', id: 'findings-decisions', title: 'Turning Findings into Decisions', pillar: 'Impact', file: 'findings-decisions.md',
    tag: 'Score findings by <b>severity × reach</b>, sort by effort, recommend clearly, and check the result after release.',
    code: fdCode.join('\n'),
    html:
      I('uxr4-fd-head', 20, 30, '<span class="uxr4-fid"></span><span class="uxr4-ft">finding · Hoshino claims app</span><b>sev</b><b>reach</b><b>score</b>', { w: 450, cls: 'uxr4-frow uxr4-fhead hidden' }) +
      fdRows +
      I('uxr4-fd-bk', 490, 30, fdBk, { w: 290, cls: 'card gray hidden' }) +
      I('uxr4-fd-read', 20, 268, '<div class="hd">20-minute readout</div><div class="uxr4-small"><b>F2</b> · clip: “Did it send? I called the help desk.” → <b>add a status screen</b></div>' +
        '<div class="uxr4-small"><b>F3</b> · quote: “Where is my policy number?” → <b>show it on the home screen</b></div>', { w: 450, cls: 'card purple hidden' }) +
      I('uxr4-fd-log', 490, 236, '<div class="hd">decision log</div><div class="uxr4-small">F2 · fix now · owner: Sato · sprint 14</div>', { w: 290, cls: 'card blue hidden' }) +
      I('uxr4-fd-met', 490, 318, '<div class="uxr4-mrow"><span>abandoned claims</span><b id="uxr4-fd-m">' + FD_B0 + '% → ' + FD_B1 + '%</b></div>', { w: 290, cls: 'card green hidden' }) +
      moral('uxr4-fd-moral', 'Score, decide, assign an owner, then measure'),
    steps: steps([
      [fdAt('# Turning Findings into Decisions', 'A finding nobody acts on is wasted'), 'The Hoshino study found five problems. A finding nobody acts on is <b>wasted</b>, so the team ranks them.', 3600],
      [fdAt('# Score each finding', '- Severity: 1 minor, 2 major, 3 blocker'), 'Give each finding a <b>severity</b>: 3 if it blocks the claim, 2 if it slows people, 1 if it annoys them.', 3600],
      [fdAt('- Reach: % of users affected'), 'Then estimate the <b>reach</b>: what share of users meet it, from analytics or session counts.'],
      [fdAt('- Score = severity × reach'), 'Score = severity × reach. F2 is only “major”, but it hits 70% of users: <b>2 × 70 = 140</b>, the highest.', 3800],
      [fdAt('# Sort by score, then effort'), 'Sorted by score: <b>F2</b> (140), F1 (120), F3 (75), then F5 (50) and F4 (40).', 3600],
      [fdAt('- Score 70+ and low effort: fix now', '- Score 70+ and high effort: plan it', '- Below 70: backlog'), 'Add effort: F2 and F3 are quick, so <b>fix now</b>. F1 needs real work: plan it. F4 and F5 go to the backlog.', 4000],
      [fdAt('# Read out in 20 minutes', '- Top findings, each with one clip or quote', '- One clear recommendation per finding'), 'The <b>readout</b> takes 20 minutes: each top finding gets one clip or quote and one clear recommendation.', 3800],
      [fdAt('# Close the loop', '- Log the decision, the owner and the date'), 'Every decision goes in a <b>log</b> with an owner and a date, so it does not fade after the meeting.', 3600],
      [fdAt('- Measure the metric after release'), 'After the release, <b>measure</b>: abandoned claims fall from 31% to 22%. The research paid off.', 3600],
      [fdAt('A finding nobody acts on is wasted'), 'Score, decide, assign an <b>owner</b>, then measure.']
    ], function (a, k) {
      var on = [FD_RIDS, 'uxr4-fd-head'];
      if (k >= 5) on.push('uxr4-fd-bk');
      if (k >= 6) on.push('uxr4-fd-read');
      if (k >= 7) on.push('uxr4-fd-log');
      if (k >= 8) on.push('uxr4-fd-met');
      if (k >= 9) on.push('uxr4-fd-moral');
      a.hide(FD_ALL); a.show(on.join(' '));
      FD.forEach(function (f, i) {
        var pos = k >= 4 ? FD_ORDER.indexOf(i) : i;
        a.move('uxr4-fd-r' + i, 20, FD_Y(pos));
        off(a, 'uxr4-fd-s' + i, false); a.rm('uxr4-fd-s' + i + ' uxr4-fd-p' + i + ' uxr4-fd-x' + i, 'uxr4-blank');
        if (k < 1) a.add('uxr4-fd-s' + i, 'uxr4-blank');
        if (k < 2) a.add('uxr4-fd-p' + i, 'uxr4-blank');
        if (k < 3) a.add('uxr4-fd-x' + i, 'uxr4-blank');
        tone(a, 'uxr4-fd-r' + i, k >= 5 ? FD_BT[f.bucket] : 'gray');
        a.rm('uxr4-fd-r' + i, 'glow');
        if (k === 3 && i === 1) a.add('uxr4-fd-r' + i, 'glow');
      });
      if (k === 8) a.flash('uxr4-fd-m');
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-research': {
      facts: [
        ['謝礼 (sharei)', 'A thank-you payment for participants, often cash or a gift card; state it up front'],
        ['Screener', 'Short questions that check a person fits the study, ideally about recent behaviour'],
        ['本音 / 建前 (honne / tatemae)', 'Real feelings vs the polite public face; a reason to rely on observed behaviour'],
        ['丁寧語 (teineigo)', 'Polite Japanese with です/ます; a safe default for a moderator script'],
        ['Recruiting agency / panel', 'A common way to find participants; check how they screen and pay']
      ],
      pitfalls: [
        'Taking “大丈夫です” or “いいと思います” as approval without checking behaviour.',
        'Mixing seniors and juniors from one company in the same group session.',
        'Translating an English guide word for word; questions can sound blunt or odd.',
        'Testing only on desktop when most of your users are on phones.'
      ],
      uses: [
        'Localising a foreign app for the Japanese market.',
        'B2B research with Japanese enterprise clients, where hierarchy matters.',
        'Accessibility and usability research with older users in Japan.'
      ],
      interview: [
        { q: 'How would you adapt usability testing for Japanese participants?', a: 'Use a polite script, run one-to-one sessions, rely on behaviour such as retries and pauses, ask indirect questions, and test on phones first.' },
        { q: 'A participant says everything is fine, but the task log shows trouble. Which do you report?', a: 'Report the behaviour as the finding and the comment as context; politeness often softens criticism, so observed struggle is stronger evidence.' }
      ]
    },
    'research-plan': {
      facts: [
        ['Research plan', 'One page with goal, decision, research questions, method, participants, schedule and risks'],
        ['Research question', 'What the team needs to learn; not the same as the questions you ask participants'],
        ['Over-recruiting', 'Booking extra participants because some will cancel or not show up'],
        ['Readout', 'The session where findings and recommendations are presented to stakeholders'],
        ['Buffer', 'Spare time in the schedule for cancellations and surprises']
      ],
      pitfalls: [
        'Starting fieldwork before the client agrees on the decision and the questions.',
        'Recruiting too late; sessions slip and synthesis gets squeezed.',
        'Choosing a big method (a survey, a diary study) when a small one answers the question.',
        'No buffer: one cancellation breaks the timeline.'
      ],
      uses: [
        'Agency and consulting projects with a fixed deadline.',
        'A research sprint before a product decision.',
        'Planning a study inside a two-week development sprint.'
      ],
      interview: [
        { q: 'A client gives you two weeks to learn why users abandon a flow. How do you plan it?', a: 'Clarify the decision, write research questions, review analytics first, recruit on day one, run about six sessions, keep two days for synthesis, and get the one-page plan signed.' },
        { q: 'What is the difference between a research question and an interview question?', a: 'A research question is what the team needs to learn; interview questions are the neutral, open prompts you ask participants to answer it.' }
      ]
    },
    'findings-decisions': {
      facts: [
        ['Severity', 'How badly a problem hurts the user: blocker, major or minor'],
        ['Reach', 'The share of users who meet the problem'],
        ['Impact × effort', 'A simple way to sort work: high impact and low effort first'],
        ['Decision log', 'A record of what was decided, by whom, and when'],
        ['Research repository', 'A searchable store of findings so later teams can reuse them']
      ],
      pitfalls: [
        'A 60-page report that nobody reads.',
        'Findings with no recommendation, so nothing changes.',
        'Ranking by how loud a stakeholder is instead of by evidence.',
        'Never measuring after the release, so nobody knows if it worked.'
      ],
      uses: [
        'Feeding the product backlog after a research round.',
        'A readout to a client’s steering committee.',
        'Before/after metrics that show the value of research.'
      ],
      interview: [
        { q: 'How do you make sure research leads to action?', a: 'Score findings by severity and reach, give each a clear recommendation, agree owners and dates in the readout, log the decisions and measure the metric after release.' },
        { q: 'You have ten findings and time to fix two. How do you choose?', a: 'Rank by impact (severity × reach) against effort; pick high-impact, low-effort items first and plan the high-impact, high-effort ones.' }
      ]
    }
  });
})();
