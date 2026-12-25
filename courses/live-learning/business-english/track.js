/* English for Japanese Speakers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. All example sentences are original; companies and people are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Words and sounds',
      rows: [
        ['マンション', 'apartment (US) / flat (UK); condo if you own it; a mansion is a huge house'],
        ['クレーム', 'complaint (a claim = saying something is true, or asking for money)'],
        ['アポ · ノートパソコン', 'appointment · laptop (short forms are Japan-only)'],
        ['スキルアップ · リフォーム', 'improve my skills · renovation (reform = change a law or system)'],
        ['Extra vowels', 'desk is one beat, not de-su-ku: close words on the consonant'],
        ['Stress', 'One strong syllable per word: de-VEL-op, MEET-ing, pre-sen-TA-tion'],
        ['Spell it', 'R as in Romeo, L as in Lima; paste IDs and names in the chat']
      ]
    },
    {
      h: 'Polite requests',
      rows: [
        ['Order', 'Send me … / Please send me … (still an instruction)'],
        ['Friendly', 'Can you …? (teammates, small tasks)'],
        ['Polite default', 'Could you … by Friday? (managers, clients)'],
        ['Very polite', 'Would you mind …ing? (a big ask) · “Not at all” = yes'],
        ['よろしくお願いします', 'Thanks in advance · I look forward to working with you · Best regards,'],
        ['お疲れ様です', 'Hi! · Thanks for today, see you tomorrow · Great job on the release!']
      ]
    },
    {
      h: 'Email, meetings and stand-ups',
      rows: [
        ['Email order', 'Subject (action + date) → greeting → request in line one → details → offer help → sign-off'],
        ['Drop', 'いつもお世話になっております, お忙しいところ恐縮ですが: no job in English'],
        ['Get the floor', 'Sorry to jump in. Could I add something?'],
        ['Check the meaning', 'Just to check: do you mean A or B?'],
        ['View + reason', 'I see a risk with …, because … (add a number)'],
        ['Close the loop', 'So, to confirm: … and I’ll … by Wednesday.'],
        ['Stand-up tenses', 'I finished (yesterday) · I’m writing (now) · I’m going to (plan) · I still haven’t (blocked)']
      ]
    },
    {
      h: 'Reviews and saying no',
      rows: [
        ['Review comment', 'label + what and why + suggestion as a question'],
        ['Labels', 'issue (blocking) · suggestion · nit (optional) · question · praise'],
        ['Avoid', '“Why did you do this?” → “What was the reason for …?”'],
        ['Short forms', 'LGTM looks good to me · PTAL please take a look · WIP · IMO'],
        ['Clear, kind no', 'I’m afraid we can’t … · reason with facts · two options · Which do you prefer?'],
        ['Soft no traps', 'ちょっと難しい → heard as “possible” · 検討します → heard as “probably yes”']
      ]
    },
    {
      h: 'Dates, times and numbers',
      rows: [
        ['03/04/2027', 'US: March 4 · UK, Europe: 3 April → write 4 March 2027 or 2027-03-04'],
        ['Time zones', 'JST = UTC+9, no daylight saving · always write the zone: 10:00 JST (01:00 UTC)'],
        ['万', '1万 = 10 thousand · 10万 = 100 thousand · 100万 = 1 million'],
        ['億', '1億 = 100 million · 3,500万円 = 35 million yen'],
        ['Check back', 'Just to confirm: 35 million yen, by 4 March. Is that right?']
      ]
    },
    {
      h: 'Real work',
      rows: [
        ['Incident update', 'Status · impact in numbers · what we are doing · next update (in UTC)'],
        ['Statuses', 'Investigating → Identified → Monitoring → Resolved'],
        ['Requirements', 'MUST required · SHOULD expected unless a good reason · MAY optional (RFC 2119)'],
        ['Acceptance test', 'Given … when … then …'],
        ['Plain English', 'No idioms: touch base → talk briefly · ASAP → a date and a time'],
        ['Presenting', 'Open with the message · signposts · message titles · clear ask with a date'],
        ['Q&A', 'Good question. Just to check … · I’ll check and email you by Friday · Could we take that offline?']
      ]
    }
  ],
  project: {
    title: 'Your English Work Kit',
    intro: 'Build a personal kit of English messages for one real (or realistic) project at work. You end with ready-to-use templates for email, meetings, reviews and incidents, written in clear, polite English.',
    steps: [
      '<b>Pick a project.</b> Write two lines: what the project is, who the overseas people are (client, offshore team, managers) and their time zones.',
      '<b>Katakana check.</b> List 10 katakana words you use for this project. Mark each as real English or wasei-eigo, and write the English you will use.',
      '<b>Request email.</b> Write one purpose-first email asking for something with a date: subject, request in line one, one detail, offer help, sign-off.',
      '<b>Meeting lines.</b> Write one line for each phrase type (get the floor, check the meaning, view + reason, close the loop) for your next meeting.',
      '<b>Stand-up.</b> Write a 45-second update with yesterday, today, a plan with a time, and a blocker.',
      '<b>Review and no.</b> Rewrite two of your past review comments with labels, and write one clear, kind no with options for a request you could not accept.',
      '<b>Incident template.</b> Write a four-status incident template (Investigating to Resolved) with times in UTC and in your client’s zone.'
    ],
    starter: [
      '# My English Work Kit',
      'Project: …',
      'People and time zones: …',
      '',
      '## Katakana check (10 words)',
      '| katakana | real English? | what I will say |',
      '',
      '## Request email',
      'Subject: … by …',
      '',
      '## Meeting lines',
      '1. get the floor: …',
      '2. check the meaning: …',
      '3. view + reason: …',
      '4. close the loop: …',
      '',
      '## Stand-up · Review comments · Saying no',
      '',
      '## Incident template (UTC + client zone)'
    ].join('\n'),
    done: [
      'Every date names the month (or uses YYYY-MM-DD), and every time has a zone',
      'The email puts the request in the first line and the subject has an action and a date',
      'No wasei-eigo is left in your messages',
      'Each review comment has a label, and blocking issues are marked',
      'Your “no” has a reason with a fact, two options and a question',
      'The incident template has status, impact, action and next update time'
    ],
    stretch: [
      'Read your stand-up aloud and record it: check one stressed syllable per key word.',
      'Ask a colleague abroad to review one message and note what they changed.',
      'Add a 5-minute presentation outline with signposts and message titles.'
    ]
  }
};
