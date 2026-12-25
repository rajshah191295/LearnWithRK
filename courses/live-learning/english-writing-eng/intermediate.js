/* English Writing for Engineers track: Intermediate lessons (level 'mid'): pull request descriptions,
 * bug reports, numbers / dates / time zones. Uses the scene engine window.EWR from core.js.
 * Example texts on stage are English on purpose and stay English in the Japanese page.
 * All people, companies and figures are fictional examples. CSS: intermediate.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];

  /* ======================= 4. Pull request descriptions ======================= */
  /* reviewer questions and the PR section that answers each one */
  var PRQ = [
    ['What does this change?', 0],
    ['Why is it needed?', 1],
    ['How was it tested?', 2],
    ['What can break? How do we undo it?', 3],
    ['Where should I start reading?', 4]
  ];
  var PRS = [
    ['Summary', 'Stop the payment webhook from retrying forever: max 5 tries, then park the event.'],
    ['Why', 'TCK-3150: one bad event was retried 18,000 times last week and slowed the queue.'],
    ['Testing', '6 new unit tests; replayed 200 staging events: 0 duplicates, 0 lost.'],
    ['Risk · rollback', 'Parked events need a manual replay. Rollback: revert this PR, no data change.'],
    ['Review guide', 'Start with webhook/retry.py (40 lines). The rest is tests.']
  ];
  var PR_T0 = 'Update', PR_T1 = 'Add retry limit to payment webhook (TCK-3150)';
  E.check(PRQ.length === 5 && PRS.length === 5 && PRQ.every(function (q) { return q[1] < PRS.length; }), 'pr-description');
  var prOpen = function (k) { return PRQ.filter(function (q) { return q[1] >= k; }).length; };   /* open questions after k sections */
  E.check(prOpen(0) === 5 && prOpen(5) === 0, 'pr-description');
  var prStep = function (k) {   /* state after k sections are written */
    var cls = {}, text = { 'ewr-m1-n': String(prOpen(k)) }, on = [];
    PRS.forEach(function (s, j) { if (j < k) on.push('ewr-m1-s' + j); cls['ewr-m1-s' + j] = j === k - 1 ? 'ewr-hl' : ''; });
    PRQ.forEach(function (q, j) { cls['ewr-m1-q' + j] = q[1] < k ? 'ewr-ok ewr-done' : ''; });
    return { on: on.join(' '), cls: cls, text: text, css: { 'ewr-m1-mq-f': { width: E.pct(prOpen(k), 5) } } };
  };
  var mix = function (base, st) { Object.keys(st).forEach(function (k) { base[k] = st[k]; }); return base; };
  S.push(E.scene({
    level: 'mid', id: 'ewr-pr-description', title: 'Pull Request Descriptions', pillar: 'Pull requests', file: 'pr-description.md',
    tag: 'A PR description answers the reviewer’s questions <b>before they ask</b>: what, why, how it was tested, what can break, where to start.',
    notes: [
      '# A reviewer opens your PR',
      'They have 10 minutes and no context',
      'Every missing answer = a comment and a wait',
      '',
      '# Title: verb + what + ticket',
      'Add retry limit to payment webhook (TCK-3150)',
      '',
      '# Sections that answer the questions',
      'Summary: what changes, in one or two lines',
      'Why: the problem, with a number and a link',
      'Testing: what you ran and the result',
      'Risk · rollback: what can break, how to undo',
      'Review guide: where to start reading',
      '',
      '# Make it a habit',
      'Save the sections as a PR template',
      '(GitHub: .github/pull_request_template.md)',
      'One purpose per PR keeps the text short'
    ],
    ids: 'ewr-m1-pr ewr-m1-rv ewr-m1-s0 ewr-m1-s1 ewr-m1-s2 ewr-m1-s3 ewr-m1-s4 ewr-m1-tpl ewr-m1-moral',
    html:
      E.win('ewr-m1-pr', 20, 16, 470, 370, 'Pull request #482',
        '<div class="ewr-prt" id="ewr-m1-tt">' + PR_T0 + '</div>' +
        PRS.map(function (s, j) { return '<div class="ewr-ln ewr-sec hidden" id="ewr-m1-s' + j + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join(''), 'blue') +
      E.card('ewr-m1-rv', 510, 16, 270, 'Reviewer’s questions',
        PRQ.map(function (q, j) { return '<div class="ewr-ln ewr-q" id="ewr-m1-q' + j + '">' + q[0] + '</div>'; }).join('') +
        E.meter('ewr-m1-mq', 'Open questions', '<span id="ewr-m1-n">5</span>', 'amber'), 'amber') +
      E.tag('ewr-m1-tpl', 510, 300, 'Save it as a <b>PR template</b>: every PR starts with these five headings', 'purple', 270) +
      E.moral('ewr-m1-moral', 'Answer the review questions before they are asked'),
    steps: [
      { line: [0, 1, 2], say: 'A PR titled <b>“Update”</b> with an empty description. The reviewer has <b>5 questions</b> before reading any code.',
        only: 'ewr-m1-pr ewr-m1-rv', css: { 'ewr-m1-mq-f': { width: '100%' } }, text: { 'ewr-m1-n': '5' } },
      { line: [4, 5], say: 'First, the title: <b>verb + what + ticket</b>. It is what people see in lists and notifications.',
        text: { 'ewr-m1-tt': PR_T1 }, cls: { 'ewr-m1-tt': 'ewr-ok' }, flash: 'ewr-m1-tt' },
      mix({ line: [8], say: '<b>Summary</b>: what the change does, in plain words. One question answered.' }, prStep(1)),
      mix({ line: [9], say: '<b>Why</b>: the problem with a number (18,000 retries) and the ticket link.' }, prStep(2)),
      mix({ line: [10], say: '<b>Testing</b>: what you ran and the result, not just “tested”.' }, prStep(3)),
      mix({ line: [11], say: '<b>Risk and rollback</b>: what can go wrong and how to undo it. Reviewers worry about this most.' }, prStep(4)),
      mix({ line: [12], say: 'A <b>review guide</b> saves the most time: where to start. Open questions: <b>0</b>.' }, prStep(5)),
      { line: [14, 15, 16], say: 'Save these headings as a <b>PR template</b>, so every PR starts with them.', on: 'ewr-m1-tpl', cls: { 'ewr-m1-s4': '' }, flash: 'ewr-m1-tpl' },
      { line: [17], say: 'One purpose per PR keeps each section short. <b>Answer the questions before they are asked.</b>', on: 'ewr-m1-moral' }
    ]
  }));

  /* ======================= 5. Bug reports anyone can reproduce ======================= */
  var BG_BAD = 'Login broken!!! please fix ASAP';
  var BG_ASK = ['Which page and which account?', 'What did you see? Any error?', 'Which build, which browser?'];
  var BG_DAYS_PER_TRIP = 1;   /* with a team in another time zone, one question often costs a day */
  var BG_LOST = BG_ASK.length * BG_DAYS_PER_TRIP;
  E.check(BG_LOST === 3, 'bug-report');
  var BG_F = [
    ['Title', 'Login: HTTP 500 when the email contains “+”'],
    ['Environment', 'staging · build 2027.01.12-3 · Chrome on macOS'],
    ['Steps', '1. Open /login  2. Enter ana+qa@example.test  3. Click Sign in'],
    ['Expected', 'The dashboard opens'],
    ['Actual', '“Something went wrong” page, HTTP 500'],
    ['Evidence', 'request id req-7f3a91 · screenshot attached · 5 of 5 tries'],
    ['Severity', 'S2: users with “+” emails cannot log in (about 0.8%)']
  ];
  var BG_ALL = BG_F.map(function (f, j) { return 'ewr-m2-f' + j; });
  S.push(E.scene({
    level: 'mid', id: 'ewr-bug-report', title: 'Bug Reports Anyone Can Reproduce', pillar: 'Tickets', file: 'bug-report.md',
    tag: 'A good bug report lets a stranger <b>reproduce the bug on the first try</b>: exact steps, expected vs actual, environment, evidence.',
    notes: [
      '# The cost of a vague ticket',
      '“Login broken!!! please fix ASAP”',
      'Each missing fact = a question and a wait',
      'Across time zones, one question can cost a day',
      '',
      '# Title formula',
      'Area: what fails when (condition)',
      '',
      '# The fields',
      'Environment: where, which build, which client',
      'Steps: numbered, one action each, exact values',
      'Expected vs Actual: one line each',
      'Evidence: request id, logs, screenshot, how often',
      '',
      '# Severity is not priority',
      'Severity = how bad the impact is',
      'Priority = how soon the team will fix it',
      '',
      '# Tone',
      'Facts, not feelings: no “!!!”, no blame'
    ],
    ids: 'ewr-m2-bad ewr-m2-th ewr-m2-a0 ewr-m2-a1 ewr-m2-a2 ewr-m2-lost ewr-m2-tk ' + BG_ALL.join(' ') + ' ewr-m2-sv ewr-m2-ok ewr-m2-moral',
    html:
      E.win('ewr-m2-bad', 20, 16, 330, 84, 'TCK-3188', '<div class="ewr-ln ewr-bad">' + BG_BAD + '</div>', 'red') +
      E.card('ewr-m2-th', 20, 112, 330, 'Comments', BG_ASK.map(function (q, j) {
        return '<div class="ewr-ln ewr-cm hidden" id="ewr-m2-a' + j + '"><b>Dev</b> ' + q + '<small>+' + BG_DAYS_PER_TRIP + ' day</small></div>';
      }).join(''), 'gray') +
      E.tag('ewr-m2-lost', 20, 262, BG_ASK.length + ' questions · about <b>' + BG_LOST + ' days</b> before work starts', 'red', 330) +
      E.win('ewr-m2-tk', 370, 16, 410, 330, 'TCK-3188 · rewritten',
        BG_F.map(function (f, j) { return '<div class="ewr-fld hidden" id="ewr-m2-f' + j + '"><i>' + f[0] + '</i><span>' + f[1] + '</span></div>'; }).join(''), 'green') +
      E.card('ewr-m2-sv', 20, 300, 330, '', '<div class="ewr-small"><b>Severity</b> = how bad · <b>Priority</b> = how soon</div>', 'purple') +
      E.tag('ewr-m2-ok', 520, 352, 'Reproduced on the first try', 'green', 260) +
      E.moral('ewr-m2-moral', 'Write it so a stranger can reproduce it'),
    steps: [
      { line: [0, 1], say: 'A ticket arrives: <b>“Login broken!!! please fix ASAP”</b>. Urgent, but nothing to act on.', only: 'ewr-m2-bad' },
      { line: [2, 3], say: 'The developer must ask. Each question is a <b>round trip</b>; across time zones, often a day.', on: 'ewr-m2-th ewr-m2-a0 ewr-m2-a1 ewr-m2-a2', flash: 'ewr-m2-th' },
      { line: [3], say: BG_ASK.length + ' questions = about <b>' + BG_LOST + ' days lost</b> before anyone starts on the fix.', on: 'ewr-m2-lost', flash: 'ewr-m2-lost' },
      { line: [5, 6], say: 'Rewrite. The title follows a formula: <b>area: what fails when</b> (condition).', on: 'ewr-m2-tk ewr-m2-f0', cls: { 'ewr-m2-f0': 'ewr-on' } },
      { line: [9], say: '<b>Environment</b>: where it happens, which build and which client.', on: 'ewr-m2-f1', cls: { 'ewr-m2-f0': '', 'ewr-m2-f1': 'ewr-on' } },
      { line: [10], say: '<b>Steps</b>: numbered, one action each, with the exact values (the “+” in the email matters).', on: 'ewr-m2-f2', cls: { 'ewr-m2-f1': '', 'ewr-m2-f2': 'ewr-on' } },
      { line: [11, 12], say: '<b>Expected vs actual</b>, then <b>evidence</b>: a request id, a screenshot, and how often (5 of 5).',
        on: 'ewr-m2-f3 ewr-m2-f4 ewr-m2-f5', cls: { 'ewr-m2-f2': '', 'ewr-m2-f4': 'ewr-on', 'ewr-m2-f5': 'ewr-on' } },
      { line: [14, 15, 16], say: '<b>Severity</b> is how bad the impact is; <b>priority</b> is how soon the team fixes it. They can differ.',
        on: 'ewr-m2-f6 ewr-m2-sv', off: 'ewr-m2-lost', cls: { 'ewr-m2-f4': '', 'ewr-m2-f5': '', 'ewr-m2-f6': 'ewr-on' } },
      { line: [18, 19], say: 'No “!!!”, no blame, every question already answered: <b>reproduced on the first try</b>.',
        on: 'ewr-m2-ok ewr-m2-moral', cls: { 'ewr-m2-f6': '', 'ewr-m2-th': 'ewr-gone' }, flash: 'ewr-m2-ok' }
    ]
  }));

  /* ======================= 6. Numbers, dates and time zones ======================= */
  var NP_P95 = [840, 210];               /* ms, before / after */
  var NP_RATIO = NP_P95[0] / NP_P95[1];
  var NP_USERS = 1240, NP_ACTIVE = 40000;
  var NP_PCT = (100 * NP_USERS / NP_ACTIVE).toFixed(1);
  var NP_T = ['09:12', '09:50'];         /* JST, start / end */
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var NP_MIN = mins(NP_T[1]) - mins(NP_T[0]);
  var NP_DATE = [2027, 3, 4];            /* the deploy date: 2027-03-04 */
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var NP_DOW = DOW[new Date(Date.UTC(NP_DATE[0], NP_DATE[1] - 1, NP_DATE[2])).getUTCDay()];
  var NP_JST = 10, NP_UTC = (NP_JST - 9 + 24) % 24;   /* JST = UTC+9, no daylight saving */
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  E.check(NP_RATIO === 4 && NP_PCT === '3.1' && NP_MIN === 38 && NP_DOW === 'Thu' && NP_UTC === 1, 'precise-numbers');
  var NP_ISO = NP_DATE[0] + '-' + two(NP_DATE[1]) + '-' + two(NP_DATE[2]);
  var NP_V = [
    ['much faster', 'p95 ' + NP_P95[0] + ' ms → ' + NP_P95[1] + ' ms (' + NP_RATIO + '× faster)'],
    ['many users', '1,240 users (' + NP_PCT + '% of 40,000 active)'],
    ['for a while', 'for ' + NP_MIN + ' minutes (' + NP_T[0] + '–' + NP_T[1] + ' JST)'],
    ['soon, on 03/04', 'on ' + NP_ISO + ' (' + NP_DOW + ') at ' + two(NP_JST) + ':00 JST (' + two(NP_UTC) + ':00 UTC)']
  ];
  /* the message with phrase k in state: 0 plain, 1 marked vague, 2 replaced */
  var npMsg = function (st) {
    var parts = ['The search API is now P0. Earlier, P1 saw errors P2. We will deploy the fix P3.'];
    return parts[0].replace(/P(\d)/g, function (m, d) {
      d = +d;
      if (st[d] === 2) return '<b class="ewr-new">' + NP_V[d][1] + '</b>';
      if (st[d] === 1) return '<span class="ewr-wordy">' + NP_V[d][0] + '</span>';
      return NP_V[d][0];
    });
  };
  S.push(E.scene({
    level: 'mid', id: 'ewr-precise-numbers', title: 'Numbers, Dates and Time Zones', pillar: 'Precision', file: 'numbers-dates.md',
    tag: 'Replace vague words with <b>measured numbers</b>, write dates as <b>YYYY-MM-DD</b>, and always add the <b>time zone</b>.',
    notes: [
      '# Vague words mean different things',
      '“fast”, “many”, “a while”, “soon”',
      'Each reader fills in their own number',
      '',
      '# Use the measurement',
      'p95 latency: 95% of requests are faster',
      'Count + share: 1,240 users (3.1%)',
      'Duration from timestamps: 09:12–09:50',
      '',
      '# Dates: 03/04 is ambiguous',
      'US and Japan read month/day: 4 March',
      'UK and much of Europe read day/month: 3 April',
      'ISO 8601: 2027-03-04, plus the weekday',
      '',
      '# Times: always add the zone',
      'JST = UTC+9 (no daylight saving)',
      '10:00 JST = 01:00 UTC',
      '',
      '# Takeaway',
      'Numbers over adjectives; ISO dates; a zone on every time'
    ],
    ids: 'ewr-m3-w ewr-m3-d0 ewr-m3-d1 ewr-m3-iso ewr-m3-tz ewr-m3-moral',
    html:
      E.win('ewr-m3-w', 20, 16, 760, 150, 'status-update.txt', '<div class="ewr-ln ewr-big" id="ewr-m3-s">' + npMsg([0, 0, 0, 0]) + '</div>', 'blue') +
      E.tag('ewr-m3-d0', 120, 190, '03/04 → <b>4 March</b> (US, Japan)', 'amber', 250) +
      E.tag('ewr-m3-d1', 430, 190, '03/04 → <b>3 April</b> (UK, much of Europe)', 'red', 270) +
      E.card('ewr-m3-iso', 20, 250, 370, 'ISO 8601 date',
        '<div class="ewr-num green">' + NP_ISO + '</div><div class="ewr-small">year-month-day · plus the weekday: <b>' + NP_DOW + '</b></div>', 'green') +
      E.card('ewr-m3-tz', 410, 250, 370, 'Add the zone',
        '<div class="ewr-tz"><span class="ewr-pc purple">' + two(NP_JST) + ':00 JST</span><em>= UTC+9 →</em><span class="ewr-pc blue">' + two(NP_UTC) + ':00 UTC</span></div>' +
        '<div class="ewr-small">Japan has no daylight saving time</div>', 'purple') +
      E.moral('ewr-m3-moral', 'Numbers over adjectives · ISO dates · a zone on every time'),
    steps: [
      { line: [0, 1], say: 'A status update that sounds fine. But <b>how fast, how many, how long, and when?</b>', only: 'ewr-m3-w' },
      { line: [1, 2], say: 'Mark the vague words. Each reader will fill in <b>their own number</b>.', text: { 'ewr-m3-s': npMsg([1, 1, 1, 1]) } },
      { line: [4, 5], say: '“Much faster” becomes a measurement: <b>p95 ' + NP_P95[0] + ' ms → ' + NP_P95[1] + ' ms</b>, that is ' + NP_RATIO + '× faster.', text: { 'ewr-m3-s': npMsg([2, 1, 1, 1]) } },
      { line: [6], say: '“Many users” becomes a count and a share: <b>1,240 of 40,000 = ' + NP_PCT + '%</b>.', text: { 'ewr-m3-s': npMsg([2, 2, 1, 1]) } },
      { line: [7], say: '“For a while” comes from the timestamps: ' + NP_T[0] + '–' + NP_T[1] + ' = <b>' + NP_MIN + ' minutes</b>.', text: { 'ewr-m3-s': npMsg([2, 2, 2, 1]) } },
      { line: [9, 10, 11], say: '“03/04” splits in two: <b>4 March</b> for a US or Japanese reader, <b>3 April</b> for a UK reader.', on: 'ewr-m3-d0 ewr-m3-d1', flash: 'ewr-m3-d0 ewr-m3-d1' },
      { line: [12], say: 'Write <b>' + NP_ISO + '</b> (ISO 8601, year first) and add the weekday, <b>' + NP_DOW + '</b>, as a second check.', on: 'ewr-m3-iso', cls: { 'ewr-m3-d0': 'ewr-dim', 'ewr-m3-d1': 'ewr-dim' } },
      { line: [14, 15, 16], say: 'A time without a zone is a guess. <b>10:00 JST = 01:00 UTC</b>, because JST is UTC+9.', on: 'ewr-m3-tz', text: { 'ewr-m3-s': npMsg([2, 2, 2, 2]) }, flash: 'ewr-m3-s' },
      { line: [18, 19], say: 'Every vague word is now a fact. <b>Numbers over adjectives, ISO dates, a zone on every time.</b>', on: 'ewr-m3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-pr-description': {
      facts: [
        ['PR / MR', 'Pull request (GitHub, Bitbucket) or merge request (GitLab): a proposed change for review'],
        ['PR template', 'A Markdown file the platform puts into every new PR description'],
        ['Draft PR', 'A PR marked “not ready”, used to share early work without asking for review'],
        ['Review guide', 'A line that tells the reviewer where to start and what to skip']
      ],
      pitfalls: [
        'A title like “Update” or “Fix bug”: useless in lists and release notes.',
        '“Tested locally” with no detail: the reviewer still has to ask what was tested.',
        'One PR that mixes a refactor, a feature and a fix: no description can stay short.'
      ],
      uses: [
        'Reviews across time zones, where each question costs half a day or more.',
        'Release notes and audits: the PR text explains why a change went live.',
        'Onboarding: new members read old PRs to learn how the system grew.'
      ],
      interview: [
        { q: 'What do you put in a PR description?', a: 'What changes, why (with the ticket), how I tested it and the result, the risk and how to roll back, and where the reviewer should start.' },
        { q: 'A reviewer keeps asking the same questions on your PRs. What do you change?', a: 'Turn those questions into headings in a PR template so every description answers them up front.' }
      ]
    },
    'ewr-bug-report': {
      facts: [
        ['Repro steps', 'Numbered actions with exact values that make the bug appear'],
        ['Expected / actual', 'What should happen and what did happen, one line each'],
        ['Severity', 'How bad the impact is (e.g. S1 outage … S4 cosmetic); scales differ by team'],
        ['Priority', 'How soon the team will fix it; set by the team or product owner']
      ],
      pitfalls: [
        '“It doesn’t work” with no steps or error text.',
        'Leaving out the exact input that triggers the bug (the “+” in the email).',
        'Several bugs in one ticket: they get fixed, tested and closed at different times.'
      ],
      uses: [
        'QA reports to developers in another country or company.',
        'Customer support escalations to engineering.',
        'Open-source issue trackers, where maintainers skip reports they cannot reproduce.'
      ],
      interview: [
        { q: 'What makes a bug report good?', a: 'A clear title, the environment, numbered steps with exact values, expected vs actual, evidence such as a request id or log, and how often it happens.' },
        { q: 'What is the difference between severity and priority?', a: 'Severity is the size of the impact; priority is when it will be fixed. A typo on the home page can be low severity but high priority.' }
      ]
    },
    'ewr-precise-numbers': {
      facts: [
        ['p95 latency', '95% of requests finish faster than this value'],
        ['ISO 8601', 'International date format: YYYY-MM-DD, e.g. 2027-03-04'],
        ['UTC', 'Coordinated Universal Time: the shared reference for logs and servers'],
        ['JST', 'Japan Standard Time = UTC+9, with no daylight saving time']
      ],
      pitfalls: [
        '“The page is faster” with no before/after numbers.',
        'Writing 03/04 to a global team: half will read the wrong month.',
        'A meeting time with no zone, or “EST” in summer when the US East Coast is on EDT.'
      ],
      uses: [
        'Incident updates and status pages.',
        'Release and maintenance announcements to customers in several countries.',
        'Performance results in PRs and design docs.'
      ],
      interview: [
        { q: 'Why report p95 rather than the average latency?', a: 'The average hides slow outliers. p95 shows what the slowest 5% of users feel, which is closer to the experience people complain about.' },
        { q: 'How do you write a date and time for a global team?', a: 'ISO date with the weekday, a 24-hour time, and the time zone, often with UTC next to it: 2027-03-04 (Thu) 10:00 JST / 01:00 UTC.' }
      ]
    }
  });
})();
