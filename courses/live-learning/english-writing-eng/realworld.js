/* English Writing for Engineers track: Real world lessons (level 'pro'): incident updates and postmortems,
 * Japanese work habits turned into clear English, async handoffs between Tokyo and Bengaluru.
 * Uses the scene engine window.EWR (core.js). Example texts on stage are English on purpose and stay English
 * in the Japanese page; Japanese phrases are shown with a romaji reading and a literal English meaning.
 * All Japanese and English sentences are original. People, companies and figures are fictional examples.
 * CSS: realworld.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var hm = function (m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), n = m % 60; return (h < 10 ? '0' : '') + h + ':' + (n < 10 ? '0' : '') + n; };

  /* ======================= 10. Incident updates and postmortems ======================= */
  var IU = [   /* time JST, status, tone, update text */
    ['10:05', 'Investigating', 'red', 'Checkout fails for some card payments. Other pages work. Next update by 10:20 JST.'],
    ['10:20', 'Identified', 'amber', 'Cause: a config push at 09:58 JST. Rolling it back now. Next update by 10:50 JST.'],
    ['10:50', 'Monitoring', 'blue', 'Rollback done at 10:41 JST. Error rate back to 0.2%. Watching for 30 minutes.'],
    ['11:30', 'Resolved', 'green', 'Fixed. No errors since 10:41 JST. A postmortem follows within 5 business days.']
  ];
  var IU_START = '10:05', IU_END = '11:30';
  var IU_MIN = mins(IU_END) - mins(IU_START);
  var IU_FAIL = 312, IU_ALL = 5200;
  var IU_PCT = (100 * IU_FAIL / IU_ALL).toFixed(1);
  E.check(IU_MIN === 85 && IU_PCT === '6.0' && IU[0][0] === IU_START && IU[3][0] === IU_END, 'incident-update');
  var IU_X = [40, 230, 420, 610];   /* timeline x of each update card */
  var IU_PM = [
    ['Impact', IU_FAIL + ' of ' + IU_ALL.toLocaleString('en-US') + ' checkouts failed (' + IU_PCT + '%) over ' + IU_MIN + ' minutes'],
    ['Root cause', 'The config tool accepted a production push without a second review.'],
    ['Actions', 'Require 2 approvals for prod config · Ana Ruiz · 2027-02-12']
  ];
  S.push(E.scene({
    level: 'pro', id: 'ewr-incident-update', title: 'Incident Updates and Postmortems', pillar: 'Incidents', file: 'incident-1187.md',
    tag: 'During an incident, write updates with <b>impact, what you know and the next update time</b>. After it, a <b>blameless postmortem</b>.',
    notes: [
      '# During the incident: people are waiting',
      '“Some issues, looking into it” helps nobody',
      '',
      '# Each update answers three things',
      'Impact: who and what is affected',
      'What we know / what we are doing',
      'Next update by HH:MM + time zone',
      '',
      '# Common status words',
      'Investigating → Identified → Monitoring → Resolved',
      'Keep a fixed rhythm, e.g. every 30 minutes',
      '',
      '# After: a blameless postmortem',
      'Impact with numbers and duration',
      'Root cause in the system, not a person',
      'Action items: an owner and a date each'
    ],
    ids: 'ewr-p1-bad ewr-p1-ax ewr-p1-u0 ewr-p1-u1 ewr-p1-u2 ewr-p1-u3 ewr-p1-dur ewr-p1-pm ewr-p1-k0 ewr-p1-k1 ewr-p1-k2 ewr-p1-bl ewr-p1-moral',
    html:
      E.win('ewr-p1-bad', 230, 60, 340, 80, '#status · 10:05', '<div class="ewr-ln ewr-bad">We have some issues. Looking into it.</div>', 'red') +
      LL.item('ewr-p1-ax', 30, 22, IU.map(function (u, k) { return '<span style="left:' + (IU_X[k] - 30 + 6) + 'px">' + u[0] + ' JST</span>'; }).join(''), { w: 740, cls: 'ewr-axis hidden' }) +
      IU.map(function (u, k) {
        return E.card('ewr-p1-u' + k, IU_X[k], 52, 170, '<span class="ewr-pill ' + u[2] + '">' + u[1] + '</span>', '<div class="ewr-small ewr-ut">' + u[3] + '</div>', u[2], 150);
      }).join('') +
      E.tag('ewr-p1-dur', 230, 216, 'Start ' + IU_START + ' → resolved ' + IU_END + ' JST = <b>' + IU_MIN + ' minutes</b>', 'green', 340) +
      E.win('ewr-p1-pm', 20, 226, 520, 132, 'Postmortem · INC-1187',
        IU_PM.map(function (r, k) { return '<div class="ewr-fld ewr-pmf" id="ewr-p1-k' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>'; }).join(''), 'purple') +
      E.card('ewr-p1-bl', 556, 226, 224, 'Blameless',
        '<div class="ewr-ln ewr-bad ewr-sm">✗ Ana pushed the wrong config.</div><div class="ewr-ln ewr-ok ewr-sm">✓ The tool allowed a push with no review.</div>', 'gray') +
      E.moral('ewr-p1-moral', 'Impact · status · next update time; then fix the system, not the person'),
    steps: [
      { line: [0, 1], say: '10:05 JST, checkout errors. The first post says <b>“some issues”</b>. Support, sales and customers still know nothing.', only: 'ewr-p1-bad' },
      { line: [3, 4, 5, 6], say: 'A useful update: <b>impact</b>, what you know, and <b>when the next update comes</b>, with the time zone.', only: 'ewr-p1-ax ewr-p1-u0', flash: 'ewr-p1-u0' },
      { line: [8, 9], say: '10:20: status <b>Identified</b>. The cause and the action, and again a next update time.', on: 'ewr-p1-u1', flash: 'ewr-p1-u1' },
      { line: [9, 10], say: '10:50: <b>Monitoring</b>. The fix is in; the numbers show it (error rate back to 0.2%).', on: 'ewr-p1-u2', flash: 'ewr-p1-u2' },
      { line: [9], say: '11:30: <b>Resolved</b>. From first update to resolved: <b>' + IU_MIN + ' minutes</b>, computed from the timestamps.', on: 'ewr-p1-u3 ewr-p1-dur', flash: 'ewr-p1-u3' },
      { line: [12, 13], say: 'Afterwards, a <b>postmortem</b>. First the impact in numbers: <b>' + IU_FAIL + ' / ' + IU_ALL.toLocaleString('en-US') + ' checkouts failed, ' + IU_PCT + '%</b>.',
        on: 'ewr-p1-pm ewr-p1-k0', off: 'ewr-p1-dur', cls: { 'ewr-p1-k0': 'ewr-on' } },
      { line: [14], say: 'The root cause is written about <b>the system</b>: what allowed the mistake, not who made it.',
        on: 'ewr-p1-bl ewr-p1-k1', cls: { 'ewr-p1-k0': '', 'ewr-p1-k1': 'ewr-on' }, flash: 'ewr-p1-bl' },
      { line: [15], say: 'Every action item has <b>an owner and a date</b>. “We should be more careful” is not an action.',
        on: 'ewr-p1-k2', cls: { 'ewr-p1-k1': '', 'ewr-p1-k2': 'ewr-on' } },
      { line: [3, 12], say: 'During: <b>impact, status, next update time</b>. After: <b>fix the system, not the person</b>.', on: 'ewr-p1-moral', cls: { 'ewr-p1-k2': '' } }
    ]
  }));

  /* ======================= 11. From Japanese habits to clear English ======================= */
  var JA = [   /* Japanese, romaji, literal English, clear English, why */
    ['対応しました', 'taiō shimashita', 'I handled it.', 'I fixed the login timeout in PR #512.', 'Say what you did: the verb, the object, the link.'],
    ['ご確認お願いします', 'go-kakunin onegaishimasu', 'Please confirm.', 'Could you review PR #512 by Fri 17:00 JST? Mainly the retry logic.', 'Name the action, the deadline and the focus.'],
    ['検討します', 'kentō shimasu', 'We will consider it.', 'We will decide by Wed 13 Jan and reply in this thread.', 'Readers take it literally: give a decision date.'],
    ['〜の件', '… no ken', 'About the matter of…', 'Subject: Login API timeout: decision needed on retry limit', 'A subject line says the topic AND the ask.'],
    ['念のため', 'nen no tame', 'Just in case…', 'Please back up the DB first: the migration cannot be undone.', 'Give the real reason instead of “just in case”.'],
    ['遅くなってすみません', 'osoku natte sumimasen', 'Sorry for being late.', 'Thanks for waiting. Here is the test report.', 'Thank the reader and move on; save “sorry” for real problems.']
  ];
  E.check(JA.length === 6 && new Date(Date.UTC(2027, 0, 13)).getUTCDay() === 3, 'ja-to-en');   /* 13 Jan 2027 is a Wednesday */
  var jaStep = function (k) {
    var cls = {};
    JA.forEach(function (r, j) { cls['ewr-p2-c' + j] = j < k ? 'ewr-done' : j === k ? 'ewr-on' : ''; });
    return {
      text: { 'ewr-p2-jp': JA[k][0], 'ewr-p2-ro': JA[k][1], 'ewr-p2-lit': JA[k][2], 'ewr-p2-clr': JA[k][3], 'ewr-p2-why': JA[k][4] },
      cls: cls
    };
  };
  var mix = function (base, st) { Object.keys(st).forEach(function (k) { base[k] = st[k]; }); return base; };
  S.push(E.scene({
    level: 'pro', id: 'ewr-ja-to-en', title: 'From Japanese Habits to Clear English', pillar: 'Japan', file: 'ja-to-en.md',
    tag: 'Polite Japanese work phrases often become <b>vague English</b> when translated word by word. Write the <b>action, owner and date</b> instead.',
    notes: [
      '# Word-by-word translation goes vague',
      'Japanese work phrases lean on shared context',
      'English readers abroad do not have it',
      '',
      '# Six common phrases',
      '対応しました taiō shimashita → say what you did',
      'ご確認お願いします go-kakunin onegaishimasu → what, by when',
      '検討します kentō shimasu → a decision date',
      '〜の件 … no ken → topic + ask in the subject',
      '念のため nen no tame → the real reason',
      '遅くなってすみません → “Thanks for waiting”',
      '',
      '# The test for every sentence',
      'Who does what, by when?',
      '',
      '# Takeaway',
      'Keep the politeness; add the facts'
    ],
    ids: 'ewr-p2-list ewr-p2-card ewr-p2-l ewr-p2-c ewr-p2-w ewr-p2-test ewr-p2-moral',
    html:
      E.card('ewr-p2-list', 20, 16, 230, 'Phrases',
        JA.map(function (r, j) { return '<div class="ewr-jc" id="ewr-p2-c' + j + '"><span class="ewr-jp">' + r[0] + '</span><span class="ewr-ro">' + r[1] + '</span></div>'; }).join(''), 'purple') +
      E.card('ewr-p2-card', 270, 16, 510, '',
        '<div class="ewr-jbig" id="ewr-p2-jp">' + JA[0][0] + '</div><div class="ewr-ro ewr-rob" id="ewr-p2-ro">' + JA[0][1] + '</div>' +
        '<div class="ewr-ln ewr-bad hidden" id="ewr-p2-l"><span class="ewr-lbl">literal</span> <span id="ewr-p2-lit">' + JA[0][2] + '</span></div>' +
        '<div class="ewr-ln ewr-ok hidden" id="ewr-p2-c"><span class="ewr-lbl">clear</span> <span id="ewr-p2-clr">' + JA[0][3] + '</span></div>' +
        '<div class="ewr-small hidden" id="ewr-p2-w">→ <span id="ewr-p2-why">' + JA[0][4] + '</span></div>', 'blue') +
      E.tag('ewr-p2-test', 270, 270, 'The test for every sentence: <b>who does what, by when?</b>', 'amber', 510) +
      E.moral('ewr-p2-moral', 'Keep the politeness; add the facts'),
    steps: [
      mix({ line: [0, 1, 2], say: 'Japanese work phrases lean on shared context. Translated word by word, they become <b>vague English</b>.', only: 'ewr-p2-list ewr-p2-card' }, jaStep(0)),
      mix({ line: [5], say: '<b>対応しました</b> becomes “I handled it”. Handled how? Say the verb, the object and the link.', on: 'ewr-p2-l ewr-p2-c ewr-p2-w' }, jaStep(0)),
      mix({ line: [6], say: '<b>ご確認お願いします</b> is not just “please confirm”. Say <b>what to check, by when</b>, and where to focus.' }, jaStep(1)),
      mix({ line: [7], say: '<b>検討します</b> in Japanese can be a polite way to delay. English readers take it literally, so <b>give a decision date</b>.' }, jaStep(2)),
      mix({ line: [8], say: 'A <b>〜の件</b> subject names only the topic. An English subject line carries the topic <b>and the ask</b>.' }, jaStep(3)),
      mix({ line: [9], say: '<b>念のため</b> → “just in case” sounds optional. Write the <b>real reason</b>, so the reader knows it matters.' }, jaStep(4)),
      mix({ line: [10], say: 'Opening with an apology every time is a habit. <b>“Thanks for waiting”</b> is warm and moves on.' }, jaStep(5)),
      mix({ line: [12, 13], say: 'One test for every sentence: <b>who does what, by when?</b>', on: 'ewr-p2-test', flash: 'ewr-p2-test' }, jaStep(5)),
      mix({ line: [15, 16], say: 'You do not lose politeness. <b>Keep the politeness; add the facts.</b>', on: 'ewr-p2-moral' }, jaStep(5))
    ]
  }));

  /* ======================= 12. Async handoffs across time zones ======================= */
  var TZ = [   /* city, zone, UTC offset in minutes, work start, work end (local) */
    ['Tokyo', 'JST', 9 * 60, '09:00', '18:00'],
    ['Bengaluru', 'IST', 5 * 60 + 30, '09:30', '18:30']
  ];
  var utcOf = function (k, t) { return mins(t) - TZ[k][2]; };            /* local time -> minutes UTC (same day) */
  var TZ_U = TZ.map(function (z, k) { return [utcOf(k, z[3]), utcOf(k, z[4])]; });
  var OV = [Math.max(TZ_U[0][0], TZ_U[1][0]), Math.min(TZ_U[0][1], TZ_U[1][1])];
  var OV_H = (OV[1] - OV[0]) / 60;
  E.check(TZ_U[0].join() === '0,540' && TZ_U[1].join() === '240,780' && OV_H === 5, 'async-handoff');
  var OV_JST = hm(OV[0] + TZ[0][2]) + '–' + hm(OV[1] + TZ[0][2]);
  var OV_IST = hm(OV[0] + TZ[1][2]) + '–' + hm(OV[1] + TZ[1][2]);
  E.check(OV_JST === '13:00–18:00' && OV_IST === '09:30–14:30', 'async-handoff');
  /* a question sent from Bengaluru at 18:00 IST waits for Tokyo to open (09:00 JST next day) */
  var Q_SENT = utcOf(1, '18:00'), Q_OPEN = TZ_U[0][0] + 1440;
  var Q_WAIT = (Q_OPEN - Q_SENT) / 60;
  E.check(Q_SENT === 750 && Q_WAIT === 11.5, 'async-handoff');
  var AX_X = 110, AX_W = 660;                                              /* 24 h axis on stage */
  var axX = function (m) { return AX_X + Math.round(AX_W * m / 1440); };
  var HO = [
    ['Done', 'Retry limit merged (PR #512). Deployed to staging 17:40 IST.'],
    ['Next', 'Load test on staging; script in /perf/retry.js.'],
    ['Blocked', 'Prod deploy needs the payments team sign-off (asked Mei, TCK-3150).'],
    ['Decision', 'Limit 5 or 8 retries? I suggest 5. No reply by 10:00 JST → I go with 5.']
  ];
  var HO_ASK = ['What exactly is done?', 'What is left, and who does it?', 'Is anything blocked?'];
  S.push(E.scene({
    level: 'pro', id: 'ewr-async-handoff', title: 'Async Handoffs Across Time Zones', pillar: 'Global teams', file: 'handoff.md',
    tag: 'With only a few shared hours, every unanswered question costs a day. Write a <b>handoff note</b> that needs <b>no reply</b> to act on.',
    notes: [
      '# Tokyo (JST, UTC+9) and Bengaluru (IST, UTC+5:30)',
      'Neither city uses daylight saving time',
      'Work hours overlap for 5 hours a day',
      '',
      '# A question outside the overlap waits',
      'Sent 18:00 IST → Tokyo opens 09:00 JST',
      'That is 11.5 hours for one answer',
      '',
      '# The handoff note',
      'Done: what is finished, with links',
      'Next: what the other side can pick up',
      'Blocked: on what, on whom, ticket',
      'Decision: options, your pick, a default and a time',
      '',
      '# Use the overlap well',
      'Live talk for decisions; writing for status',
      '',
      '# Takeaway',
      'Write so the reader can act without asking'
    ],
    ids: 'ewr-p3-ax ewr-p3-z0 ewr-p3-z1 ewr-p3-ov ewr-p3-q ewr-p3-vg ewr-p3-qs ewr-p3-ho ewr-p3-h0 ewr-p3-h1 ewr-p3-h2 ewr-p3-h3 ewr-p3-use ewr-p3-moral',
    html:
      LL.item('ewr-p3-ax', 0, 16, [0, 6, 12, 18, 24].map(function (h) { return '<span style="left:' + (axX(h * 60) - (h === 24 ? 44 : 20)) + 'px">' + (h < 10 ? '0' : '') + h + ':00</span>'; }).join('') +
        '<b style="left:4px">UTC</b>', { w: 800, cls: 'ewr-axis hidden' }) +
      TZ.map(function (z, k) {
        return LL.item('ewr-p3-z' + k, 0, 44 + k * 46,
          '<b class="ewr-city">' + z[0] + '<small>' + z[1] + '</small></b>' +
          '<span class="ewr-span" style="left:' + axX(TZ_U[k][0]) + 'px;width:' + (axX(TZ_U[k][1]) - axX(TZ_U[k][0])) + 'px">' + z[3] + '–' + z[4] + ' ' + z[1] + '</span>',
          { w: 800, h: 36, cls: 'ewr-row ' + (k ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      LL.item('ewr-p3-ov', axX(OV[0]), 38, '<span>Overlap ' + OV_H + ' h</span>', { w: axX(OV[1]) - axX(OV[0]), h: 112, cls: 'ewr-ov hidden' }) +
      E.tag('ewr-p3-q', 420, 156, 'Question sent 18:00 IST → answered after 09:00 JST: <b>' + Q_WAIT + ' h</b> later', 'red', 360) +
      E.win('ewr-p3-vg', 20, 190, 370, 80, 'handoff · vague', '<div class="ewr-ln ewr-bad">Worked on the payment bug, almost done. Ping me if questions.</div>', 'red') +
      E.card('ewr-p3-qs', 20, 282, 370, 'It creates questions',
        HO_ASK.map(function (q) { return '<div class="ewr-ln ewr-sm ewr-q2">? ' + q + '</div>'; }).join(''), 'red') +
      E.win('ewr-p3-ho', 410, 190, 370, 200, 'handoff · Priya → Kenji',
        HO.map(function (h, k) { return '<div class="ewr-fld hidden" id="ewr-p3-h' + k + '"><i>' + h[0] + '</i><span>' + h[1] + '</span></div>'; }).join(''), 'green') +
      E.tag('ewr-p3-use', 20, 156, 'Overlap ' + OV_JST + ' JST = ' + OV_IST + ' IST: talk decisions live', 'purple', 380) +
      E.moral('ewr-p3-moral', 'Write so the reader can act without asking'),
    steps: [
      { line: [0, 1], say: 'Kenji works in <b>Tokyo (UTC+9)</b>, Priya in <b>Bengaluru (UTC+5:30)</b>. Both on one UTC axis.', only: 'ewr-p3-ax ewr-p3-z0 ewr-p3-z1' },
      { line: [2], say: 'Their work hours overlap for only <b>' + OV_H + ' hours</b>: ' + OV_JST + ' JST, which is ' + OV_IST + ' IST.', on: 'ewr-p3-ov', flash: 'ewr-p3-ov' },
      { line: [4, 5, 6], say: 'Priya asks a question at 18:00 IST. Tokyo is closed; the answer comes after 09:00 JST, <b>' + Q_WAIT + ' hours later</b>.', on: 'ewr-p3-q', flash: 'ewr-p3-q' },
      { line: [8], say: 'Her end-of-day note: <b>“almost done, ping me if questions”</b>. It sounds friendly.', on: 'ewr-p3-vg', off: 'ewr-p3-q' },
      { line: [8], say: 'But it creates <b>' + HO_ASK.length + ' questions</b>, and each one can cost a day across the zones.', on: 'ewr-p3-qs', flash: 'ewr-p3-qs' },
      { line: [9, 10], say: 'A handoff note answers them first: <b>Done</b> with links, and <b>Next</b>: what Kenji can pick up.', on: 'ewr-p3-ho ewr-p3-h0 ewr-p3-h1', cls: { 'ewr-p3-vg': 'ewr-gone', 'ewr-p3-qs': 'ewr-gone' } },
      { line: [11], say: '<b>Blocked</b>: on what, on whom, and the ticket, so Kenji can chase it in his morning.', on: 'ewr-p3-h2', cls: { 'ewr-p3-h2': 'ewr-on' } },
      { line: [12], say: '<b>Decision</b>: the options, her pick and a <b>default with a time</b>. Silence no longer blocks the work.', on: 'ewr-p3-h3', cls: { 'ewr-p3-h2': '', 'ewr-p3-h3': 'ewr-on' } },
      { line: [14, 15, 17, 18], say: 'Use the shared hours to talk through decisions. <b>Write so the reader can act without asking.</b>', on: 'ewr-p3-use ewr-p3-moral', cls: { 'ewr-p3-h3': '' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-incident-update': {
      facts: [
        ['Status page', 'A public or internal page with incident updates: Investigating, Identified, Monitoring, Resolved'],
        ['Postmortem', 'A written review after an incident: impact, timeline, causes, actions'],
        ['Blameless', 'Looks for the conditions that allowed the failure, not someone to punish'],
        ['Action item', 'A concrete change with one owner and a due date']
      ],
      pitfalls: [
        'Going silent for an hour because there is “nothing new”: say so and give the next update time.',
        'Guessing the cause in public before it is confirmed.',
        'Action items like “be more careful”, with no owner or date.'
      ],
      uses: [
        'Customer-facing status pages and support macros.',
        'Internal incident channels where sales, support and leaders follow along.',
        'Postmortem reviews shared across engineering teams.'
      ],
      interview: [
        { q: 'What do you put in an incident update?', a: 'Who and what is affected, what we know and are doing, and the time of the next update with the time zone, even if nothing has changed.' },
        { q: 'Why write postmortems in a blameless way?', a: 'People share the full facts only when they are not afraid. Fixing the condition that allowed the mistake also stops the next person from making it.' }
      ]
    },
    'ewr-ja-to-en': {
      facts: [
        ['対応する taiō suru', 'To deal with / handle; in English, name the real action (fixed, replied, deployed)'],
        ['確認 kakunin', 'Check / confirm; say what to check and by when'],
        ['検討 kentō', 'Consideration; in English, give a decision date or a clear “no”'],
        ['件名 kenmei', 'Email subject; an English subject carries the topic and the ask']
      ],
      pitfalls: [
        'Translating every polite phrase word by word, so the English is polite but empty.',
        'Writing “I will consider it” when you mean “no”: the reader waits for an answer.',
        'Starting every message with an apology, which can sound like something went wrong.'
      ],
      uses: [
        'Japanese teams working with offshore partners in India, Vietnam or the Philippines.',
        'Email to overseas customers and vendors.',
        'Bilingual tickets and PRs in global Japanese companies.'
      ],
      interview: [
        { q: 'How would you write “ご確認お願いします” in an English PR comment?', a: 'Name the action, the deadline and the focus: “Could you review this by Friday 17:00 JST? I mainly need eyes on the retry logic.”' },
        { q: 'How do you stay polite while being more direct?', a: 'Keep the polite frame (Could you…, Thanks for…), and make the content specific: the action, the owner, the date and the reason.' }
      ]
    },
    'ewr-async-handoff': {
      facts: [
        ['JST', 'Japan Standard Time, UTC+9, no daylight saving'],
        ['IST', 'India Standard Time, UTC+5:30, no daylight saving'],
        ['Overlap', 'The hours when both teams are working; best for live decisions'],
        ['Default action', '“If no reply by 10:00 JST, I will do X”: a way to avoid waiting a day']
      ],
      pitfalls: [
        '“Ping me if questions” at the end of the day, when nobody can ping you.',
        'Status only in a call that half the team cannot join.',
        'Decisions buried in chat threads instead of the ticket or the handoff note.'
      ],
      uses: [
        'Offshore development between Japan and India, Vietnam or Europe.',
        'Follow-the-sun support and on-call handovers.',
        'Remote teams spread across many time zones.'
      ],
      interview: [
        { q: 'What goes into a good handoff note?', a: 'What is done with links, what the other side can pick up next, what is blocked and on whom, and any decision needed with options, a recommendation and a default.' },
        { q: 'How do you use a short time-zone overlap well?', a: 'Keep it for discussions and decisions that need live talk; move status updates and handoffs to writing.' }
      ]
    }
  });
})();
