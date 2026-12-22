/* Coaching & Mentoring track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (core, mid, adv, real world). Names in examples are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Three hats: manage, mentor, coach',
      rows: [
        ['Managing · tell', 'Sets goals, gives direction, owns results — “Cut it to 10 slides by Friday.”'],
        ['Mentoring · share', 'Shares own experience, advice and contacts; often a longer relationship'],
        ['Coaching · ask', 'Asks questions so the answer is theirs; builds awareness and responsibility (John Whitmore)'],
        ['Push–pull spectrum', 'From instruct and advise (push) to ask, reflect and listen (pull) — Myles Downey'],
        ['Pick the hat', 'Urgent or new to the task → tell · wants your path or contacts → mentor · capable but stuck → coach'],
        ['Say it out loud', '“Do you want my advice, or shall I help you think it through?”']
      ]
    },
    {
      h: 'GROW & the coaching session',
      rows: [
        ['GROW', 'Goal · Reality · Options · Will (way forward) — Alexander, Fine and Whitmore, UK, 1980s'],
        ['Contract first', 'Time, confidentiality, roles, and the goal for today (some call it T-GROW: Topic first)'],
        ['Scales', '“0–10 / 1–10, where are you now?” · “What would make it one point higher?”'],
        ['Options', '“What could you do? What else?” — collect first, judge later'],
        ['Will', 'What, by when, first step · commitment below 7–8 → make the step smaller'],
        ['Close', 'Confidence check + “What was useful?” · next session opens with “What happened?”']
      ]
    },
    {
      h: 'Questions & listening',
      rows: [
        ['Open questions', 'Start with “what” or “how” · one at a time · short'],
        ['Swap', 'Closed → “What have you tried?” · leading → “What options do you see?” · “Why…?” → “What got in the way?”'],
        ['“And what else?”', 'The first problem is often not the real one (The Coaching Habit, Michael Bungay Stanier)'],
        ['Level 1 · internal', 'Attention on your own thoughts and next reply — the level to notice and leave'],
        ['Level 2 · focused / Level 3 · global', 'Their words and meaning / tone, energy, pauses, what is not said (Co-Active model)'],
        ['Talk time & silence', 'Coach talks a third or less · count to five before filling a pause']
      ]
    },
    {
      h: 'Feedforward & goals that stick',
      rows: [
        ['Feedforward', 'Ask “two ideas for next time?” about one behaviour; only say “thank you” (Marshall Goldsmith)'],
        ['Then', 'Pick the ideas you will try, tell people, check back in a few weeks'],
        ['A good goal', 'Owned · positive (toward, not away) · specific · in their control'],
        ['Three kinds', 'End goal (outcome) · performance goal (a level) · process goal (weekly actions)'],
        ['If–then plans', '“If [moment], then I will [action]” — implementation intentions (Peter Gollwitzer)'],
        ['Commitment', '“On 1–10, how committed are you?” Below 8 → raise it or shrink the goal']
      ]
    },
    {
      h: 'Resistance & career conversations',
      rows: [
        ['Resistance is information', '“Yes, but…”, silence, “just tell me” — often fear, lost autonomy or not their goal'],
        ['Righting reflex', '✗ Arguing for change makes people argue against it'],
        ['Motivational Interviewing', 'Reflect, two-sided reflections, readiness ruler: “Why a 4 and not a 2?” (Miller & Rollnick)'],
        ['Limits', 'Performance problem → a clear manager talk · distress → listen and signpost professional help'],
        ['Career conversation', 'Separate from the review · look back (energy, values) → look ahead → lattice options (up, across, deeper, explore)'],
        ['Development mix', '~70% experience, 20% people, 10% courses · never promise a promotion you don’t control']
      ]
    },
    {
      h: 'Mentoring programmes & peer circles',
      rows: [
        ['Programme steps', 'Purpose → recruit → match → kick off with an agreement → support the pairs → measure and close'],
        ['Matching', 'Goal-to-strength fit + preferences · never inside the same reporting line'],
        ['Agreement', 'Goals, cadence, confidentiality, a no-fault exit; the mentee drives the agenda'],
        ['Peer coaching circle', '4–6 peers, no reporting lines · rules: confidential; questions, not advice'],
        ['One round · 25 min', 'Share 5 → clarifying questions 5 → coaching questions 10 → reflect + one action 5'],
        ['Meeting · 60 min', 'Check-in 10 + two rounds · roles rotate (presenter, coaches, timekeeper)']
      ]
    },
    {
      h: 'Measuring growth',
      rows: [
        ['Baseline', 'Self-rating 1–10 per goal area + a mini 360 (3–5 people) before coaching starts'],
        ['Gap', 'Self vs others is something to explore, not a verdict'],
        ['Leading signals', 'Habits and actions kept each week (e.g. 10 of 12 weeks = 83%)'],
        ['Lagging signals', 'What others notice and results · Kirkpatrick: reaction → learning → behaviour → results'],
        ['Review', 'Every ~6 weeks, same questions, same raters · read the trend · ask “What did you see change?”'],
        ['Read it wisely', 'Self-scores can dip as awareness grows · celebrate progress, reset goals that are met']
      ]
    },
    {
      h: 'Good practice & boundaries',
      rows: [
        ['Confidentiality', 'Agree it up front, including its limits (e.g. safety or legal concerns)'],
        ['Their agenda', 'The coachee or mentee chooses the topic and owns the action'],
        ['Notes', 'Record agreements and actions, not diagnoses or judgements'],
        ['Know when to refer', 'Distress, health or legal issues → listen, then signpost professional help'],
        ['Manager as coach', 'Say which hat you are wearing; some decisions stay yours'],
        ['Grow as a coach', 'Ask coachees for feedforward · practise in a peer circle · review your talk time']
      ]
    }
  ],
  project: {
    title: 'Run three GROW coaching conversations and reflect',
    intro: 'Put the track into practice: find a willing partner (a colleague, friend or peer-circle member) and hold <b>three</b> short coaching conversations about one real goal, one to two weeks apart. Use GROW, keep to questions, and measure what changes. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Pick the hat.</b> Check that coaching fits: your partner is capable, has a real goal they own, and wants to think it through (not just get your advice). Agree the contract: time, confidentiality, roles.',
      '<b>Prepare your questions.</b> Write one or two open questions for each GROW stage, plus “And what else?” and a 1–10 scale. Remove any closed, leading or “why” questions.',
      '<b>Conversation 1 — set the baseline.</b> Help them shape a goal that is owned, positive, specific and in their control. Ask for a 1–10 rating today and an if–then plan for their first step. Close with a commitment check.',
      '<b>Listen on purpose.</b> In each conversation, notice when you drop to Level 1 listening. Count to five before filling a silence. Offer an idea only with permission.',
      '<b>Conversation 2 — review and adjust.</b> Open with “What happened?”. Look at their weekly habit (leading signal) and re-rate 1–10. If they push back, roll with it: reflect, and ask what would help.',
      '<b>Conversation 3 — measure and close.</b> Re-rate, ask “What did you see change?” and, if possible, one other person who sees their work. Celebrate progress and decide what comes next.',
      '<b>Reflect.</b> After each conversation, rate yourself: rough talk-time share, questions vs advice, and one thing to do better. Ask your partner for feedforward: “Two ideas for how I could coach you better next time?”'
    ],
    starter: [
      '# Contract',
      'Partner: [name] · Time: [30–45 min] · Confidential: yes',
      'Their goal (in their words): [ ]',
      '',
      '# My GROW questions',
      'Goal: [ ]',
      'Reality: [ ] · “On 1–10, where are you now?”',
      'Options: [ ] · “What else?”',
      'Will: “What will you do, by when?” · commitment 1–10',
      '',
      '# Tracker',
      'Session 1 · [date] · rating [ ]/10 · action: [ ]',
      '  If–then plan: “If [moment], then I will [action].”',
      'Session 2 · [date] · rating [ ]/10 · habit kept [ ] of [ ] weeks',
      'Session 3 · [date] · rating [ ]/10 · others noticed: [ ]',
      '',
      '# My reflection (after each session)',
      '- Talk time: me about [ ]%',
      '- Questions vs advice: [ ] / [ ]',
      '- Did I slip to Level 1? When: [ ]',
      '- Feedforward I got: [ ]',
      '- One thing to do better next time: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Start a peer circle:</b> invite 4–6 peers and run one 60-minute meeting with two 25-minute rounds and rotating roles.',
      '<b>Mini 360:</b> with your partner’s permission, ask 3 people for a short 1–10 rating at the start and end, and compare it with their self-rating.',
      '<b>Career conversation:</b> use one of the three sessions for a career conversation — energising moments, a 5-year picture and lattice options.',
      '<b>Mentor match:</b> sketch a small mentoring programme for your team: purpose, who would match with whom, and the agreement each pair would sign.'
    ]
  }
};
