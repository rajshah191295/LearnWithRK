/* Coaching & Mentoring track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coaching-resistance': {
    quiz: [
      {
        q: 'Your coachee answers every idea with “<b>yes, but…</b>”. What is the most helpful way to see this?',
        o: [
          'They are being difficult and should be told so',
          'It is information — maybe fear, lost autonomy, or not being ready yet',
          'Coaching has failed; switch to giving instructions',
          'You need stronger arguments'
        ],
        a: 1,
        why: 'Resistance often signals ambivalence, fear or a threat to autonomy. Get curious about it rather than fighting it.'
      },
      {
        q: 'What is the <b>righting reflex</b>?',
        o: [
          'Correcting a coachee’s grammar',
          'The urge to argue for change, which often makes the person defend the status quo',
          'Reflecting back what the person said',
          'Setting a SMART goal'
        ],
        a: 1,
        why: 'When the coach argues for change, the person tends to argue against it — and believes what they hear themselves say.'
      },
      {
        q: 'Sam rates readiness as 4 out of 10. Which follow-up question helps most?',
        o: [
          '“Why only a 4?”',
          '“Why a 4 and not a 2?”',
          '“Shouldn’t it be a 10?”',
          '“OK, let’s come back when it’s higher.”'
        ],
        a: 1,
        why: 'Asking why it is not lower invites the person to give their own reasons for change. “Why only a 4?” invites reasons against.'
      },
      {
        q: 'In coaching, a team member says they have felt unable to cope for weeks and are sleeping badly. What do you do?',
        o: [
          'Keep coaching on their productivity goal',
          'Tell them everyone feels like that',
          'Listen with care, and encourage them to seek professional help (e.g. a doctor or an employee assistance service)',
          'Set them a stretch goal to boost confidence'
        ],
        a: 2,
        why: 'Coaching is not therapy. Listen, show care, and signpost to professional support; follow your organisation’s wellbeing guidance.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Priya, a senior developer, was sent to you for coaching by her manager to “delegate more”. She opens with: “Honestly, I don’t see the point. If I delegate, it gets done badly and I fix it anyway.” Write your next three coach responses.',
      hint: 'Don’t argue for delegation. Reflect, try a two-sided reflection, use a readiness ruler, and hand back the choice.',
      solution: [
        '# Model answer',
        '1. Reflect (no fixing):',
        '   “So delegating has cost you more time, not less.”',
        '2. Two-sided reflection (once she has said more):',
        '   “Part of you is stretched thin, and part of you',
        '    worries quality will drop if you let go.”',
        '3. Readiness ruler:',
        '   “On 0–10, how much do you want to change this?”',
        '   If she says 3: “Why a 3 and not a 1?”',
        '   Then: “What would make it a 4?”',
        '4. Hand back the choice:',
        '   “It’s your call. What, if anything, would you try?”',
        '   e.g. delegate one small task with a clear check-in.',
        '',
        'Also: be open that her manager asked for this,',
        'and agree what you will (and won’t) share back.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'mentoring-programmes': {
    quiz: [
      {
        q: 'What should you decide <b>first</b> when starting a mentoring programme?',
        o: [
          'Which software to use',
          'Its purpose: who it is for and what should change',
          'The prize for the best pair',
          'How many meetings per week'
        ],
        a: 1,
        why: 'Purpose drives recruitment, matching and measurement. Without it, pairs tend to drift.'
      },
      {
        q: 'Why avoid pairing a mentee with someone in their <b>reporting line</b>?',
        o: [
          'They will never find a meeting time',
          'The mentee may not speak openly when the mentor influences their appraisal',
          'It is illegal',
          'Managers are not allowed to mentor'
        ],
        a: 1,
        why: 'Mentoring works best as a safe space. A mentor outside the line removes appraisal pressure.'
      },
      {
        q: 'Fit scores: the “perfect” pairing totals 15 but uses a blocked pair; the best allowed pairing totals 12. Which do you choose?',
        o: [
          'The 15 — the numbers are higher',
          'The 12 — the best total that respects the rules',
          'Random pairs',
          'Let each mentee pick, first come first served'
        ],
        a: 1,
        why: 'Rule out conflicts first, then pick the best total fit among the allowed pairings.'
      },
      {
        q: 'Which is a <b>no-fault exit</b>?',
        o: [
          'The mentor can fire the mentee',
          'Either person can end the pairing without giving a reason or blame',
          'The programme ends after one meeting',
          'HR decides who leaves'
        ],
        a: 1,
        why: 'Some pairs just don’t click. A no-fault exit lets people re-match without awkwardness.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are asked to launch a 6-month mentoring programme for 10 new joiners at a fictional company, TechNova. Write a one-page outline: purpose, recruitment, matching rule, kick-off agreement, support and how you’ll measure success.',
      hint: 'Follow the six steps: purpose, recruit, match, kick off, support, measure and close. Keep the time ask small and clear.',
      solution: [
        '# TechNova new-joiner mentoring · outline',
        'Purpose: new joiners feel productive and connected',
        '  within 3 months; fewer leave in year one.',
        'Recruit: 10 volunteer mentors with 1+ year here;',
        '  ask = 1 hour a month for 6 months.',
        'Match: score fit (mentee goal ↔ mentor strengths);',
        '  never the same team or reporting line;',
        '  pick the best total, then sanity-check by hand.',
        'Kick-off: 45-min session; each pair writes an',
        '  agreement: goal, cadence, confidentiality,',
        '  no-fault exit. Mentee books the meetings.',
        'Support: 1-hour mentor training; pulse at month 3;',
        '  quietly re-match pairs that stall.',
        'Measure: % pairs meeting 5+ times, goal progress,',
        '  satisfaction (1–5), year-one retention.',
        'Close: celebrate, collect lessons, run round 2.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'career-conversations': {
    quiz: [
      {
        q: 'How should a career conversation relate to the performance review?',
        o: [
          'Do both in the same meeting to save time',
          'Keep it separate: it looks ahead, has no rating, and the person leads',
          'Only have it if the review went well',
          'Let HR run it'
        ],
        a: 1,
        why: 'Mixing them makes people guarded. A separate conversation keeps the focus on their future.'
      },
      {
        q: 'What does “a <b>lattice</b>, not a ladder” mean?',
        o: [
          'Promotions happen every year',
          'Growth can go up, across, deeper in the role or into exploration',
          'Everyone must change teams',
          'Careers have no direction'
        ],
        a: 1,
        why: 'Moving up is one option. Lateral moves, deepening the current role and exploring are all real growth.'
      },
      {
        q: 'A 12-month plan following the <b>70-20-10</b> guide would mostly be…',
        o: [
          'Online courses',
          'Reading books',
          'Real work experience, such as stretch projects',
          'Conferences'
        ],
        a: 2,
        why: 'The rule of thumb: about 70% from experience, 20% from people (mentors, feedback), 10% from formal learning.'
      },
      {
        q: 'Tom asks: “Will I be a researcher next year?” You don’t control that decision. What do you say?',
        o: [
          '“Yes, definitely.”',
          '“That’s unrealistic.”',
          '“I can’t promise a role, but I can give you the beta project and introduce you to the research lead.”',
          '“Let’s not talk about that.”'
        ],
        a: 2,
        why: 'Be honest about what you can’t promise, and specific about what you can do.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mei, a strong data analyst on your team, says in a 1:1: “I feel a bit stuck lately.” Plan a 30-minute career conversation: write your key questions for each part and one example plan item.',
      hint: 'Use the structure: look back, look ahead, options (lattice), plan (gaps + 70-20-10), honesty, follow-up.',
      solution: [
        '# Career conversation with Mei · 30 min',
        'Open: “This is about you and your future —',
        '  not a review. You lead, I’ll ask.”',
        '1. Look back (8 min)',
        '   “When did work feel most energising this year?”',
        '   “What did you feel proud of?” → listen for values',
        '2. Look ahead (8 min)',
        '   “In 3–5 years, what would you love to be doing?”',
        '   “Where do your strengths, energy and our needs meet?”',
        '3. Options (5 min): up · across · deeper · explore',
        '4. Plan (7 min): 1–2 skill gaps; ~70/20/10, e.g.',
        '   70: lead the churn-analysis project',
        '   20: monthly chat with a data scientist',
        '   10: a short ML course',
        'Honesty: no promises I can’t keep; offer intros.',
        'Follow-up: book a review in 3 months.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
