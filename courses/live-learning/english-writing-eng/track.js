/* English Writing for Engineers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Example texts are original; people, companies and figures are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Every message',
      rows: [
        ['Bottom line up front', 'Ask or conclusion first → why (with a number) → details and links'],
        ['Plain words', 'in order to → to · at this point in time → now · due to the fact that → because · is able to → can'],
        ['One idea per sentence', 'About 15–20 words; split long sentences at “and”'],
        ['Active voice', '“Ana changed the file in PR #482”, not “The file was changed”'],
        ['Final check', 'Can the reader act after one sentence? Who does what, by when?']
      ]
    },
    {
      h: 'Commits and pull requests',
      rows: [
        ['Commit subject', 'Imperative, about 50 characters, no period: “Add retry limit to payment webhook”'],
        ['Imperative test', '“If applied, this commit will …” + your subject'],
        ['Commit body', 'Blank line, wrap at about 72; what broke, why, what the fix does; Fixes: TCK-…'],
        ['PR title', 'Verb + what + ticket: “Add retry limit to payment webhook (TCK-3150)”'],
        ['PR sections', 'Summary · Why · Testing (what ran + result) · Risk · rollback · Review guide'],
        ['PR template', 'Save the sections in .github/pull_request_template.md (GitHub)']
      ]
    },
    {
      h: 'Tickets, numbers and dates',
      rows: [
        ['Bug title', 'Area: what fails when (condition): “Login: HTTP 500 when the email contains +”'],
        ['Bug fields', 'Environment · numbered steps with exact values · expected vs actual · evidence · severity'],
        ['Severity vs priority', 'Severity = how bad the impact is · Priority = how soon the team fixes it'],
        ['Numbers', '“Faster” → p95 840 ms → 210 ms (4×) · “many” → 1,240 users (3.1%)'],
        ['Dates', 'ISO 8601 + weekday: 2027-03-04 (Thu); 03/04 is 4 March (US, Japan) or 3 April (UK)'],
        ['Times', 'Always a zone: 10:00 JST (UTC+9) = 01:00 UTC; IST = UTC+5:30']
      ]
    },
    {
      h: 'Docs and decisions',
      rows: [
        ['ADR', 'Title · Status · Context · Options · Decision (“We will…”) · Consequences (+ and −)'],
        ['Changed decision', 'Never edit the old ADR: write a new one and mark the old one Superseded'],
        ['Four kinds of docs', 'Tutorial (learn) · How-to (task) · Reference (facts) · Explanation (why)'],
        ['README', 'Name + one line · quick start with expected output · links to deeper docs'],
        ['Steps', 'Numbered, one action each, show what success looks like']
      ]
    },
    {
      h: 'Tone, incidents and handoffs',
      rows: [
        ['Hedges', 'Cut stacks of “maybe / perhaps / I think”; say “I recommend X because Y”'],
        ['Certainty', 'will = certain · should = expected · may / might = possible'],
        ['No blame', 'Describe the code or the system, not the person'],
        ['Requests', '“Could you … by 15:00 JST? It blocks today’s release.” instead of “ASAP”'],
        ['Incident update', 'Status · impact · what we know · next update by HH:MM + zone'],
        ['Handoff note', 'Done · Next · Blocked (on whom) · Decision (options, pick, default + time)']
      ]
    },
    {
      h: 'Japanese habit → clear English',
      rows: [
        ['対応しました taiō shimashita', '“I handled it” → say the action: “I fixed the login timeout in PR #512.”'],
        ['ご確認お願いします go-kakunin onegaishimasu', '“Please confirm” → what, by when: “Could you review PR #512 by Fri 17:00 JST?”'],
        ['検討します kentō shimasu', '“We will consider it” → a decision date: “We will decide by Wed and reply here.”'],
        ['〜の件 … no ken', '“About the matter of…” → topic + ask in the subject line'],
        ['念のため nen no tame', '“Just in case” → the real reason: “the migration cannot be undone”'],
        ['遅くなってすみません', '“Sorry for being late” → “Thanks for waiting.”']
      ]
    }
  ],
  project: {
    title: 'Rewrite One Bad Week',
    intro: 'You get the writing from one messy week at the fictional company PaperKite: a commit, a PR, a bug ticket, an incident post and an end-of-day handoff. Rewrite all five so a reader in another time zone could act on each one without asking a single question.',
    steps: [
      '<b>Read the starter.</b> For each of the five texts, list the questions a reader would have to ask (who, what, why, by when, how to check).',
      '<b>Commit.</b> Rewrite it as an imperative subject of about 50 characters, a blank line, a body that says why, and the ticket link.',
      '<b>Pull request.</b> Write a title (verb + what + ticket) and the five sections: Summary, Why, Testing, Risk · rollback, Review guide.',
      '<b>Bug ticket.</b> Use the title formula and the fields: environment, numbered steps with exact values, expected, actual, evidence, severity.',
      '<b>Incident post.</b> Write two updates (Investigating, Identified) with impact and a next update time, then three postmortem lines: impact with numbers, a blameless root cause, one action item with owner and date.',
      '<b>Handoff.</b> Write Done, Next, Blocked and Decision, with a default and a time for the decision.',
      '<b>Check.</b> Run the cheat sheet checks on every text: bottom line first, plain words, numbers, ISO dates, time zones, no blame.'
    ],
    starter: [
      '# Starter: one bad week at PaperKite (all fictional)',
      '',
      'COMMIT:   "fixed stuff with the coupons, it was broken for some people"',
      '          (facts: coupon codes in lower case were rejected; code now compares',
      '           case-insensitively; TCK-5120)',
      '',
      'PR #702:  title "coupon fix", empty description',
      '          (facts: same change; 3 new unit tests; tested 50 real codes on staging,',
      '           all accepted; risk: codes that differ only by case now match; revert to undo)',
      '',
      'TICKET:   "Coupons dont work!!! customers angry"',
      '          (facts: production, build 2027.03.01-2; code "spring10" rejected,',
      '           "SPRING10" accepted; 64 support emails since 09:00 JST)',
      '',
      'INCIDENT: "some problems with checkout, looking"',
      '          (facts: 11:02 JST coupon step returns errors for all users; cause found',
      '           11:20 JST: a rules file failed to load after deploy; fixed 11:41 JST;',
      '           420 of 7,000 checkouts failed)',
      '',
      'HANDOFF:  "coupon thing mostly ok now, ping me"',
      '          (facts: fix merged and deployed 11:41 JST; next: add a test for the rules',
      '           file load; blocked: marketing must confirm if old codes stay valid',
      '           (asked Mika, TCK-5131); decision: expire old codes on 2027-03-31 or keep',
      '           them? you suggest 2027-03-31)'
    ].join('\n'),
    done: [
      'The commit subject is imperative, 50 characters or less, with a blank line and a body that says why',
      'The PR has a verb + what + ticket title and all five sections, with test results in numbers',
      'The bug ticket has a formula title, numbered steps with exact values, expected vs actual and evidence',
      'The incident updates each have impact and a next update time with JST; the postmortem has a blameless root cause and an action item with owner and date',
      'The incident numbers are right: 39 minutes (11:02–11:41 JST) and 6.0% of checkouts (420 of 7,000)',
      'The handoff has Done, Next, Blocked and a Decision with a default and a time',
      'Every date is ISO (YYYY-MM-DD) and every time has a zone'
    ],
    stretch: [
      'Turn your PR sections into a real .github/pull_request_template.md for a repo you use.',
      'Write a short ADR for the coupon decision (expire old codes or keep them) with options and consequences.',
      'Write the customer-facing status page post for the incident in three sentences, without internal jargon.',
      'Translate one of your rewrites into natural Japanese for the Tokyo team, then compare which facts each version needs.'
    ]
  }
};
