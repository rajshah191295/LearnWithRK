/* English Writing for Engineers track: Advanced lessons (level 'adv'): design docs and ADRs, the four kinds
 * of documentation and the README, tone (hedging, blame, requests). Uses the scene engine window.EWR (core.js).
 * Example texts on stage are English on purpose and stay English in the Japanese page.
 * All people, companies and figures are fictional examples. CSS: advanced.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];

  /* ======================= 7. Design docs and ADRs ======================= */
  var AD_W = [4, 3, 3];                                   /* weights: ops effort, cost, team skill (sum 10) */
  var AD_C = ['Ops effort', 'Cost', 'Team skill'];
  var AD_O = [                                            /* option, scores 1-5 per criterion (5 = best) */
    ['A · Self-hosted broker', [2, 4, 3]],
    ['B · Managed cloud queue', [5, 3, 4]],
    ['C · Poll a DB table', [2, 5, 4]]
  ];
  var adScore = function (o) { return o[1].reduce(function (s, v, k) { return s + v * AD_W[k]; }, 0); };
  var AD_T = AD_O.map(adScore);
  var AD_MAX = 5 * AD_W.reduce(function (s, v) { return s + v; }, 0);
  var AD_WIN = AD_T.indexOf(Math.max.apply(null, AD_T));
  E.check(AD_T.join() === '29,41,35' && AD_MAX === 50 && AD_WIN === 1, 'design-doc');
  var AD_SEC = [
    ['Context', 'Webhook events peak at 900/s. Our in-process queue drops events on deploys (3 incidents in Q4).'],
    ['Decision', 'We will use a managed cloud queue (option B) for all webhook events.'],
    ['Consequences', '+ No broker to run; + survives deploys; − about ¥40,000/month more; − harder to test locally.']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-design-doc', title: 'Design Docs and ADRs', pillar: 'Decisions', file: 'adr-014.md',
    tag: 'An <b>Architecture Decision Record</b> keeps the context, the options, the decision and its consequences, so the “why” survives.',
    notes: [
      '# A year later: “Why did we pick this?”',
      'The chat thread is gone; the people moved on',
      '',
      '# ADR: a short decision record',
      'Title: ADR-014 Use a managed queue for webhooks',
      'Status: Proposed → Accepted → Superseded',
      'Context: the problem and the forces, with numbers',
      'Options: each one with honest pros and cons',
      'Decision: “We will …” in plain, definite words',
      'Consequences: the good AND the bad',
      '',
      '# Show the trade-off',
      'Criteria with weights, scores per option',
      'The table supports the decision; it does not replace it',
      '',
      '# Never rewrite history',
      'A changed decision = a new ADR that supersedes it'
    ],
    ids: 'ewr-a1-q ewr-a1-doc ewr-a1-st ewr-a1-x0 ewr-a1-x1 ewr-a1-x2 ewr-a1-tb ewr-a1-sup ewr-a1-moral',
    html:
      E.tag('ewr-a1-q', 470, 30, '“Why did we pick this queue?” · a year later', 'amber', 300) +
      E.win('ewr-a1-doc', 20, 16, 430, 370, 'docs/adr/014-managed-queue.md',
        '<div class="ewr-adt">ADR-014 · Use a managed queue for webhook events</div>' +
        '<div class="ewr-ln ewr-stl hidden" id="ewr-a1-st">Status: <span class="ewr-pill amber" id="ewr-a1-sv">Proposed</span></div>' +
        AD_SEC.map(function (s, k) { return '<div class="ewr-ln ewr-sec hidden" id="ewr-a1-x' + k + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join(''), 'blue') +
      E.card('ewr-a1-tb', 466, 80, 314, 'Options · weighted score',
        '<div class="ewr-grid"><span></span>' + AD_C.map(function (c, k) { return '<i>' + c + ' ×' + AD_W[k] + '</i>'; }).join('') + '<i>Total</i>' +
        AD_O.map(function (o, j) {
          return '<b id="ewr-a1-o' + j + '">' + o[0] + '</b>' + o[1].map(function (v) { return '<span>' + v + '</span>'; }).join('') +
            '<span class="ewr-tot" id="ewr-a1-t' + j + '">—</span>';
        }).join('') + '</div>', 'purple') +
      E.tag('ewr-a1-sup', 466, 300, 'Later: <b>Superseded by ADR-021</b> · ADR-014 stays as written', 'gray', 314) +
      E.moral('ewr-a1-moral', 'Record the why, the options and the cost of the choice'),
    steps: [
      { line: [0, 1], say: 'A year later someone asks <b>why</b> the team chose this queue. The chat thread is gone.', only: 'ewr-a1-q', flash: 'ewr-a1-q' },
      { line: [3, 4, 5], say: 'An <b>ADR</b> is a short record of one decision. It starts with a title and a <b>status</b>.', on: 'ewr-a1-doc ewr-a1-st' },
      { line: [6], say: '<b>Context</b>: the problem and the forces, with numbers: 900 events per second, 3 incidents.', on: 'ewr-a1-x0', off: 'ewr-a1-q', cls: { 'ewr-a1-x0': 'ewr-hl' } },
      { line: [7, 12], say: '<b>Options</b>: three real choices, scored on criteria with <b>weights</b> the team agreed on.', on: 'ewr-a1-tb', cls: { 'ewr-a1-x0': '' } },
      { line: [12, 13], say: 'Score × weight, added up: A <b>' + AD_T[0] + '</b>, B <b>' + AD_T[1] + '</b>, C <b>' + AD_T[2] + '</b> out of ' + AD_MAX + '. B leads.',
        text: { 'ewr-a1-t0': String(AD_T[0]), 'ewr-a1-t1': String(AD_T[1]), 'ewr-a1-t2': String(AD_T[2]) }, cls: { 'ewr-a1-o1': 'ewr-win1', 'ewr-a1-t1': 'ewr-win1' }, flash: 'ewr-a1-t1' },
      { line: [8], say: '<b>Decision</b> in definite words: “We will use…”. Not “we might consider”.', on: 'ewr-a1-x1', cls: { 'ewr-a1-x1': 'ewr-ok' } },
      { line: [9], say: '<b>Consequences</b>: the good and the bad. Writing down the cost (¥40,000/month) builds trust.', on: 'ewr-a1-x2', cls: { 'ewr-a1-x1': '', 'ewr-a1-x2': 'ewr-hl' } },
      { line: [5], say: 'After review, the status becomes <b>Accepted</b>. Now the decision has a home.', text: { 'ewr-a1-sv': 'Accepted' }, tone: { 'ewr-a1-sv': 'green' }, cls: { 'ewr-a1-x2': '' }, flash: 'ewr-a1-sv' },
      { line: [15, 16], say: 'If the decision changes, <b>do not edit it</b>: write ADR-021 and mark this one Superseded.', on: 'ewr-a1-sup ewr-a1-moral', text: { 'ewr-a1-sv': 'Superseded' }, tone: { 'ewr-a1-sv': 'gray' } }
    ]
  }));

  /* ======================= 8. The four kinds of docs and the README ======================= */
  var DK = [   /* kind, what the reader wants, tone */
    ['Tutorial', 'Learn by doing', 'green'],
    ['How-to guide', 'Finish a task', 'blue'],
    ['Reference', 'Look up a fact', 'purple'],
    ['Explanation', 'Understand why', 'amber']
  ];
  var DS = [   /* snippet, kind index */
    ['Your first deploy in 15 minutes', 0],
    ['How to rotate the API key', 1],
    ['Config options: PORT, LOG_LEVEL, DB_URL', 2],
    ['Why we use event sourcing', 3]
  ];
  E.check(DS.every(function (s, k) { return s[1] === k; }), 'docs-types');
  var DK_POS = [[300, 60], [550, 60], [300, 196], [550, 196]];   /* quadrant boxes (x, y) */
  var RM = [
    ['# kite-sync', 'h'],
    ['Sync PaperKite orders to the warehouse API, every 5 minutes.', 'p'],
    ['## Quick start', 'h'],
    ['1. git clone … && cd kite-sync', 'c'],
    ['2. cp .env.example .env', 'c'],
    ['3. make run  →  “Listening on :8080”', 'c'],
    ['## Docs: How-to · Reference · Why', 'h']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-docs-types', title: 'READMEs and the Four Kinds of Docs', pillar: 'Docs', file: 'docs-map.md',
    tag: 'Every doc page has <b>one job</b>: teach, guide a task, list facts or explain why. The README is the <b>front door</b>.',
    notes: [
      '# One page that does everything',
      'History + install + every flag + design ideas',
      'Nobody finds what they came for',
      '',
      '# Four kinds of docs (the Diátaxis idea)',
      'Tutorial: learn by doing, a safe first win',
      'How-to guide: steps for one real task',
      'Reference: facts to look up, complete and dry',
      'Explanation: background and the why',
      '',
      '# The README: the front door',
      'Name + one line: what it does, for whom',
      'Quick start: copy-paste steps + expected output',
      'Links to the other kinds of docs',
      '',
      '# Writing steps',
      'One action per step, in order, numbered',
      'Show what success looks like'
    ],
    ids: 'ewr-a2-mess ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3 ewr-a2-s0 ewr-a2-s1 ewr-a2-s2 ewr-a2-s3 ewr-a2-rm ewr-a2-r6 ewr-a2-moral',
    html:
      E.win('ewr-a2-mess', 20, 16, 250, 250, 'wiki/kite-sync (everything)',
        '<div class="ewr-ln ewr-dim2">History of the project (2019…)</div><div class="ewr-ln ewr-dim2">Why event sourcing?</div>' +
        '<div class="ewr-ln ewr-dim2">All 40 config flags</div><div class="ewr-ln ewr-dim2">Install (step 4 of 11 …)</div><div class="ewr-ln ewr-dim2">Rotating keys, maybe?</div>', 'red') +
      DK.map(function (d, k) {
        return E.card('ewr-a2-q' + k, DK_POS[k][0], DK_POS[k][1], 230, d[0], '<div class="ewr-small">' + d[1] + '</div>', d[2], 120);
      }).join('') +
      DS.map(function (s, k) { return E.tag('ewr-a2-s' + k, 30, 300, s[0], DK[s[1]][2], 210); }).join('') +
      E.win('ewr-a2-rm', 300, 16, 480, 300, 'README.md',
        RM.map(function (r, k) {
          return '<div class="ewr-ln ewr-rm-' + r[1] + (k === 6 ? ' hidden' : '') + '" id="ewr-a2-r' + k + '">' + r[0] + '</div>';
        }).join(''), 'green') +
      E.moral('ewr-a2-moral', 'One page, one job · the README is the front door'),
    steps: [
      { line: [0, 1, 2], say: 'One wiki page holds history, design ideas, 40 flags and an 11-step install. <b>Nobody finds what they came for.</b>', only: 'ewr-a2-mess' },
      { line: [4], say: 'Readers come with <b>four different needs</b>. Each need gets its own kind of page.', on: 'ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3', flash: 'ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3' },
      { line: [5], say: '“Your first deploy in 15 minutes” is a <b>tutorial</b>: a guided, safe first success.', on: 'ewr-a2-s0', pos: { 'ewr-a2-s0': [DK_POS[0][0] + 10, DK_POS[0][1] + 70] } },
      { line: [6], say: '“How to rotate the API key” is a <b>how-to guide</b>: steps for one real task, for someone who already knows the basics.', on: 'ewr-a2-s1', pos: { 'ewr-a2-s1': [DK_POS[1][0] + 10, DK_POS[1][1] + 70] } },
      { line: [7], say: 'A list of every config option is <b>reference</b>: complete, accurate, easy to scan.', on: 'ewr-a2-s2', pos: { 'ewr-a2-s2': [DK_POS[2][0] + 10, DK_POS[2][1] + 70] } },
      { line: [8], say: '“Why we use event sourcing” is <b>explanation</b>: background and reasons, no steps.', on: 'ewr-a2-s3', pos: { 'ewr-a2-s3': [DK_POS[3][0] + 10, DK_POS[3][1] + 70] }, cls: { 'ewr-a2-mess': 'ewr-gone' } },
      { line: [10, 11], say: 'The <b>README</b> is the front door: the name and one line that says what it does.',
        only: 'ewr-a2-rm', cls: { 'ewr-a2-r0': 'ewr-hl', 'ewr-a2-r1': 'ewr-hl', 'ewr-a2-r2': 'ewr-dim', 'ewr-a2-r3': 'ewr-dim', 'ewr-a2-r4': 'ewr-dim', 'ewr-a2-r5': 'ewr-dim' } },
      { line: [12, 15, 16, 17], say: '<b>Quick start</b>: numbered steps, one action each, ending with what success looks like: “Listening on :8080”.',
        cls: { 'ewr-a2-r0': '', 'ewr-a2-r1': '', 'ewr-a2-r2': '', 'ewr-a2-r3': 'ewr-ok', 'ewr-a2-r4': 'ewr-ok', 'ewr-a2-r5': 'ewr-ok' } },
      { line: [13], say: 'Then link out to the how-to guides, the reference and the explanations. <b>One page, one job.</b>',
        on: 'ewr-a2-r6 ewr-a2-moral', cls: { 'ewr-a2-r3': '', 'ewr-a2-r4': '', 'ewr-a2-r5': '', 'ewr-a2-r6': 'ewr-hl' } }
    ]
  }));

  /* ======================= 9. Tone: clear, polite, not vague ======================= */
  var TN_H = ['I think', 'maybe', 'possibly', 'consider', 'perhaps'];
  var TN_TPL = 'H0 H1 we could H2 H3 H4 rolling back the release?';
  var tnSent = function (cut) {   /* hedges with index < cut are struck */
    return TN_TPL.replace(/H(\d)/g, function (m, d) { return '<span class="' + (+d < cut ? 'ewr-x' : 'ewr-wordy') + '">' + TN_H[+d] + '</span>'; });
  };
  var TN_ERR = [30, 180];           /* errors per minute: before / after the release */
  var TN_X = TN_ERR[1] / TN_ERR[0];
  E.check(TN_H.length === 5 && TN_X === 6, 'tone');
  var TN_REC = 'I recommend rolling back the release now: errors are up ' + TN_X + '× since 14:20 JST.';
  var TN_LAD = [   /* modal, meaning, how sure */
    ['will', 'certain, committed', 100],
    ['should', 'expected, likely', 75],
    ['may', 'possible', 50],
    ['might', 'possible, less likely', 30]
  ];
  var TN_FIX = [
    ['You broke the build again.', 'The build fails since commit 4e1c0b2: test_cart times out. Could you take a look?'],
    ['Review this ASAP.', 'Could you review this by 15:00 JST? It blocks today’s release.']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-tone', title: 'Tone: Clear, Polite, Not Vague', pillar: 'Tone', file: 'tone.md',
    tag: 'Be <b>direct about facts</b> and <b>polite to people</b>: cut stacked hedges, pick the right certainty word, describe the code, not the person.',
    notes: [
      '# Stacked hedges sound unsure',
      'I think maybe we could possibly consider…',
      'The reader cannot tell what you recommend',
      '',
      '# Say it once, with a reason',
      'I recommend X because Y (a number)',
      '',
      '# Certainty words mean something',
      'will = certain · should = expected',
      'may / might = possible',
      'Promise “will” only when you are sure',
      '',
      '# Describe the code, not the person',
      '“You broke…” → “The build fails since…”',
      '',
      '# Requests: polite + specific',
      'Could you … by (time + zone)? + the reason',
      'ASAP gives no time and no reason',
      '',
      '# Takeaway',
      'Direct about facts, polite to people'
    ],
    ids: 'ewr-a3-w ewr-a3-cnt ewr-a3-rec ewr-a3-lad ewr-a3-f0 ewr-a3-f1 ewr-a3-g0 ewr-a3-g1 ewr-a3-moral',
    html:
      E.win('ewr-a3-w', 20, 16, 560, 92, '#release · chat', '<div class="ewr-ln ewr-big" id="ewr-a3-s">' + tnSent(0) + '</div>', 'blue') +
      E.card('ewr-a3-cnt', 600, 16, 180, 'Hedges', '<div class="ewr-num amber" id="ewr-a3-n">' + TN_H.length + '</div>', 'amber') +
      E.tag('ewr-a3-rec', 20, 122, TN_REC, 'green', 760) +
      E.card('ewr-a3-lad', 20, 170, 330, 'How sure is it?',
        TN_LAD.map(function (l, k) {
          return '<div class="ewr-lad" id="ewr-a3-l' + k + '"><b>' + l[0] + '</b><div class="ewr-track"><div class="ewr-fill" style="width:' + l[2] + '%"></div></div><small>' + l[1] + '</small></div>';
        }).join(''), 'purple') +
      TN_FIX.map(function (f, k) {
        return E.card('ewr-a3-f' + k, 370, 170 + k * 108, 410, '',
          '<div class="ewr-ln ewr-bad" id="ewr-a3-b' + k + '">✗ ' + f[0] + '</div><div class="ewr-ln ewr-ok hidden" id="ewr-a3-g' + k + '">✓ ' + f[1] + '</div>', k ? 'blue' : 'red');
      }).join('') +
      E.moral('ewr-a3-moral', 'Direct about facts, polite to people'),
    steps: [
      { line: [0, 1, 2], say: 'An engineer wants a rollback, but writes <b>five hedges</b> in one sentence. Is it a suggestion or a question?', only: 'ewr-a3-w ewr-a3-cnt' },
      { line: [1], say: 'Cut the hedges one by one. Each one makes the writer sound less sure, not more polite.', text: { 'ewr-a3-s': tnSent(3), 'ewr-a3-n': String(TN_H.length - 3) } },
      { line: [4, 5], say: 'Say it once, with a reason and a number: <b>errors are up ' + TN_X + '×</b> (' + TN_ERR[0] + ' → ' + TN_ERR[1] + ' per minute).',
        on: 'ewr-a3-rec', text: { 'ewr-a3-s': tnSent(TN_H.length), 'ewr-a3-n': String(0) }, cls: { 'ewr-a3-w': 'ewr-gone' }, flash: 'ewr-a3-rec' },
      { line: [7, 8, 9], say: 'Certainty words carry meaning. <b>Will</b> is a promise; <b>should</b> is expected; <b>may / might</b> are possible.', on: 'ewr-a3-lad' },
      { line: [10], say: 'Write “the fix <b>will</b> ship Thursday” only if you are sure. If not, “<b>should</b>” is honest.', cls: { 'ewr-a3-l0': 'ewr-on', 'ewr-a3-l1': 'ewr-on' } },
      { line: [12], say: '<b>“You broke the build again.”</b> Blame makes people defend, not fix.', on: 'ewr-a3-f0', cls: { 'ewr-a3-l0': '', 'ewr-a3-l1': '' }, flash: 'ewr-a3-f0' },
      { line: [12, 13], say: 'Describe the code: <b>what fails, since which commit</b>, and a polite request.', on: 'ewr-a3-g0', cls: { 'ewr-a3-b0': 'ewr-dim' } },
      { line: [15, 16, 17], say: '“ASAP” gives no time and no reason. Ask <b>politely, with a deadline and a time zone</b>, and say why.', on: 'ewr-a3-f1 ewr-a3-g1', cls: { 'ewr-a3-b1': 'ewr-dim' } },
      { line: [19, 20], say: 'Clear and kind can be the same sentence: <b>direct about facts, polite to people.</b>', on: 'ewr-a3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-design-doc': {
      facts: [
        ['ADR', 'Architecture Decision Record: one short file per significant decision, kept in the repo'],
        ['Status', 'Proposed, Accepted, Deprecated or Superseded (by a newer ADR)'],
        ['Design doc', 'A longer proposal reviewed before building: goals, non-goals, design, alternatives, risks'],
        ['Non-goals', 'What the design deliberately does not try to solve']
      ],
      pitfalls: [
        'Listing only the chosen option, so readers think nothing else was considered.',
        'Hiding the costs and risks: reviewers find them anyway and trust the doc less.',
        'Editing an old ADR when the decision changes, which erases the history.'
      ],
      uses: [
        'Choosing a database, queue, framework or cloud service.',
        'Explaining a past decision to auditors, new members or a client.',
        'Review meetings: comments on the doc before the meeting, decisions in it.'
      ],
      interview: [
        { q: 'What goes into an ADR?', a: 'A title, a status, the context with the forces and numbers, the options considered, the decision in definite words, and the consequences, good and bad.' },
        { q: 'A decision recorded last year is now wrong. What do you do with its ADR?', a: 'Leave it as written, write a new ADR with the new decision, and mark the old one as superseded by the new one.' }
      ]
    },
    'ewr-docs-types': {
      facts: [
        ['Diátaxis', 'A documentation framework that separates tutorials, how-to guides, reference and explanation'],
        ['Tutorial', 'Learning-oriented: a guided lesson with a safe, certain result'],
        ['How-to guide', 'Task-oriented: steps for a real goal, for someone who knows the basics'],
        ['Reference / Explanation', 'Facts to look up / background that builds understanding']
      ],
      pitfalls: [
        'A tutorial that stops every few lines to explain theory.',
        'A README with no quick start, or a quick start that never shows the expected output.',
        'Steps that hide two actions in one (“install and configure the agent”).'
      ],
      uses: [
        'README files of internal services and libraries.',
        'Onboarding guides for new team members.',
        'Product docs and API references for customers.'
      ],
      interview: [
        { q: 'What makes a good README?', a: 'A one-line description, a quick start that works by copy and paste and shows what success looks like, and links to deeper docs.' },
        { q: 'How is a tutorial different from a how-to guide?', a: 'A tutorial teaches a beginner through a safe, chosen example; a how-to guide helps someone who already knows the basics finish a real task.' }
      ]
    },
    'ewr-tone': {
      facts: [
        ['Hedge', 'A word that softens certainty: maybe, perhaps, I think, possibly'],
        ['Modal verb', 'will, should, may, might, could: each signals a level of certainty or obligation'],
        ['Blameless language', 'Describe events and systems, not people’s faults'],
        ['Softener', 'A polite frame for a request: “Could you…?”, “Would it be possible to…?”']
      ],
      pitfalls: [
        'Stacking hedges until the reader cannot tell what you want.',
        'Promising “will” to sound confident when the date is not certain.',
        '“ASAP” or “urgent!!” without a time, a time zone or a reason.'
      ],
      uses: [
        'Code review comments and chat in global teams.',
        'Escalations to managers and clients.',
        'Incident channels, where blame slows down the fix.'
      ],
      interview: [
        { q: 'How do you disagree with a senior engineer in writing?', a: 'State the concern as a fact about the code or the risk, give the evidence, suggest an option, and ask a real question, without hedging the facts or blaming the person.' },
        { q: 'When would you write “should” instead of “will”?', a: 'When something is expected but not guaranteed, for example a release date that depends on a test still running.' }
      ]
    }
  });
})();
