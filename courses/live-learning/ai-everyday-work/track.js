/* AI for Everyday Work track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 15 lessons: strengths and limits, asking, iterating, checking; research, writing (EN/JP),
 * summaries, spreadsheets; templates, delegation, verifying numbers and citations, privacy;
 * a client proposal, a caught mistake, team guidelines. Provider-neutral. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Good at, careful with',
      rows: [
        ['How it works', 'Predicts likely words from patterns; likely is not always true'],
        ['Good at', 'First drafts, working on text you give it, rewording, ideas, plain explanations'],
        ['Careful with', 'Recent facts, exact figures and sources, anything about your client or team'],
        ['Hallucination', 'A fluent but false answer: a made-up number, quote, name or link'],
        ['Rule of thumb', 'It drafts, you decide; the cost of a mistake sets how much you check']
      ]
    },
    {
      h: 'Asking and iterating',
      rows: [
        ['Five parts', 'Goal · context · audience · format · tone and limits'],
        ['New-colleague test', 'Could a new colleague do the task from your words alone?'],
        ['Let it ask', '“Before you write, ask me up to 3 questions”'],
        ['Specific feedback', 'Say what to cut, add and change, with a target (e.g. under 200 words)'],
        ['Checklist', 'Write 3–5 testable points for “good”; ask it to check its draft against them'],
        ['Fresh start', 'Thread drifting? New chat with the best version and the checklist']
      ]
    },
    {
      h: 'Everyday tasks',
      rows: [
        ['Research', 'A source for every claim; open each link; prefer primary sources; note the date'],
        ['Writing EN/JP', 'Set the register (casual, polite, keigo); check names, dates and numbers survive translation'],
        ['External Japanese', 'A fluent speaker reviews anything that goes to a client'],
        ['Meeting summary', 'Decisions · actions with owner and date · open questions; check against the notes'],
        ['Spreadsheets', 'Describe the columns, ask for the formula, test it on a few rows by hand, reconcile the total']
      ]
    },
    {
      h: 'Checking and verifying',
      rows: [
        ['Four quick checks', 'Numbers (redo the sum) · dates (calendar) · facts (real source) · fit (answers the ask)'],
        ['Ask for the basis', '“What is this based on?” separates facts from guesses'],
        ['Trace every figure', 'Each number points to one source; units and dates match'],
        ['Citations', 'Does the source exist, and does it say what the draft claims?'],
        ['Mark the result', 'Every claim: verified, corrected or removed'],
        ['Risk tiers', 'Low: skim · Medium: check numbers · High (client, money, law): check all + second reader']
      ]
    },
    {
      h: 'Workflows and delegation',
      rows: [
        ['Template', 'Slots for role, context, task, format and checks; fill the slots, keep the frame'],
        ['Version it', 'Change one thing at a time; keep a version only if time and fixes both go down'],
        ['Delegate in steps', 'Inputs + goal + definition of done; a review gate after each step'],
        ['Catch early', 'A wrong number in step 1 spreads to every later step'],
        ['Humans decide', 'Sending, signing, paying, final judgement and tone stay with a person']
      ]
    },
    {
      h: 'Privacy and team rules',
      rows: [
        ['Data classes', 'Public · internal · confidential · personal: check before you paste'],
        ['Approved tools only', 'Use the tool your company approved and know its data settings'],
        ['Redact', 'Names become roles (Customer A); remove phone numbers, emails and ID numbers'],
        ['Contracts and law', 'NDAs and privacy laws (such as Japan’s APPI) apply; unsure? ask first'],
        ['Team guideline', 'Allowed · ask first · never; disclosure; human review; who owns the output; review each quarter']
      ]
    }
  ],
  project: {
    title: 'Your AI Work Kit',
    intro: 'Build a small, reusable kit for one real task you do every week, such as a status report, a meeting summary or a client email. You finish with a tested template, a checklist and a one-page set of rules, ready to share with your team.',
    steps: [
      '<b>Pick the task.</b> Choose one weekly task and time how long it takes by hand today.',
      '<b>Write the template.</b> Fill the five parts (goal, context, audience, format, tone and limits) and mark the slots that change each week, like <code>[PROJECT]</code> and <code>[NOTES]</code>.',
      '<b>Write the checklist.</b> 3–5 testable points for a good result, including the four quick checks: numbers, dates, facts, fit.',
      '<b>Check the data.</b> Mark which inputs are public, internal, confidential or personal, and redact what your approved tool must not see.',
      '<b>Run it three times.</b> Use it on three real (or realistic, made-up) weeks. Each time, note the minutes spent and every fix you made by hand.',
      '<b>Improve one thing.</b> Change one part of the template (v2), run it again, and keep v2 only if minutes and fixes both go down.',
      '<b>Write the rules.</b> One page: allowed, ask first, never; who reviews; what you disclose to readers.'
    ],
    starter: '# My AI Work Kit\n## Task\n- What: weekly status report for [MANAGER]\n- Minutes by hand today: [ ]\n## Template v1\n- Goal: [ ]\n- Context: [PROJECT], [NOTES]\n- Audience: [ ]\n- Format: [ ]\n- Tone and limits: [ ]\n## Checklist\n- [ ] Numbers redone\n- [ ] Dates checked\n- [ ] Facts match my notes\n- [ ] Answers what was asked\n## Data check\n- Inputs and their class: [ ]\n## Runs\n| Run | Version | Minutes | Fixes |\n## Rules (one page)\n- Allowed: [ ]\n- Ask first: [ ]\n- Never: [ ]',
    done: [
      'The template has all five parts and clearly marked slots.',
      'The checklist has 3–5 points that someone else could test.',
      'Every input has a data class, and nothing confidential or personal goes to an unapproved tool.',
      'Three runs are logged with minutes and fixes, plus one v2 run.',
      'You can say, with numbers, whether the kit saves time.',
      'The one-page rules name allowed, ask-first and never uses, and who reviews.'
    ],
    stretch: [
      'Make a Japanese version of the template and have a fluent speaker review the first output.',
      'Turn the task into a delegated multi-step flow with a review gate after each step.',
      'Ask a teammate to use your kit without help, and fix whatever they found unclear.'
    ]
  }
};
