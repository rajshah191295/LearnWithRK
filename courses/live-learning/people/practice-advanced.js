/* Managing People track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (advanced.js: goals & OKRs, difficult conversations, coaching with GROW). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'goals-okrs': {
    quiz: [
      { q: 'Which goal passes the <b>SMART</b> check?', o: ['“Improve support”', '“Cut first reply time from 8h to 2h by 30 June”', '“Be the best support team in the world”', '“Answer tickets faster, as soon as we can”'], a: 1,
        why: 'It is specific (first reply time), measurable (8h → 2h), achievable as a stretch, relevant to customers and time-bound (30 June). The others have no number or no date.' },
      { q: 'A key result goes from 80% to a target of 90%, and ends the quarter at 86%. What is its score?', o: ['0.6', '0.86', '0.4', '1.0'], a: 0,
        why: 'Score = share of the gap closed: (86 − 80) / (90 − 80) = 6 / 10 = 0.6. It is not the raw value 86%.' },
      { q: 'A team scores 1.0 on every key result, every quarter. What does that most likely mean?', o: ['The team is the best in the company', 'OKRs are working perfectly', 'The key results measure the wrong things', 'The goals were too safe; stretch OKRs should land around 0.7'], a: 3,
        why: 'On ambitious OKRs, about 0.7 is a good result. Always hitting 1.0 suggests the team set targets it knew it could reach.' },
      { q: 'In week 6 of 12, one key result is <b>at risk</b>. What should the weekly check-in do?', o: ['Drop the objective and pick an easier one', 'Lower the target so it is on track', 'Change tactics and keep the objective', 'Wait for the quarter-end score'], a: 2,
        why: 'Check-ins exist to react early: keep where the team is heading and change how it gets there.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead the onboarding team at Brightloop (fictional), and the company objective is “Customers love coming back”. Today 55% of new customers finish setup in their first week, 30% contact support during setup, and there are 12 help videos. Write one team <b>objective</b> and three <b>key results</b> with a start and a target. Then score them if the quarter ends at 64%, 24% and 30 videos.',
      hint: 'The objective is short and inspiring, with no number. Each key result is a number from → to. Score = (end − start) / (target − start), from 0.0 to 1.0.',
      solution: [
        '# Objective (ladders up to “Customers love coming back”)',
        '“Make the first week effortless for every new customer”',
        '',
        '# Key results (start → target)',
        'KR1: finish setup in week 1: 55% → 70%',
        'KR2: contact support during setup: 30% → 20%',
        'KR3: help videos live: 12 → 36',
        '',
        '# Quarter-end score',
        'KR1: (64 − 55) / (70 − 55) = 9 / 15 = 0.6',
        'KR2: (24 − 30) / (20 − 30) = −6 / −10 = 0.6',
        'KR3: (30 − 12) / (36 − 12) = 18 / 24 = 0.75',
        'Average: (0.6 + 0.6 + 0.75) / 3 = 0.65 → a fair result on a stretch',
        '',
        '# Check-ins',
        'Weekly: confidence per KR; change tactics, keep the objective'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'difficult-conversations': {
    quiz: [
      { q: 'Under every difficult conversation sit three conversations. Which list is right?', o: ['Facts, numbers and deadlines', 'Opening, middle and close', 'What happened, feelings and identity', 'Praise, criticism and praise'], a: 2,
        why: 'What happened (facts, intentions, blame), the feelings on both sides, and what it means for each person’s identity, such as “Am I good at my job?”.' },
      { q: 'Which opening is best?', o: ['“You’re unreliable.”', '“Why do you always miss deadlines?”', '“We need to talk about your attitude.”', '“The last three deadlines slipped by about a week. Can we talk about it?”'], a: 3,
        why: 'Neutral and specific: facts, no labels, and an invitation. Labels like “unreliable” and words like “always” make people defend themselves.' },
      { q: 'The employee says “I’ve been covering two projects since March.” The manager replies “That sounds like a lot.” What is the manager doing?', o: ['Acknowledging the feeling, which is not the same as agreeing', 'Agreeing that the deadlines do not matter', 'Changing the subject', 'Giving advice'], a: 0,
        why: 'Acknowledging shows you heard. It lowers stress so the person can think, without giving up on the facts.' },
      { q: 'What does moving from <b>blame</b> to <b>contribution</b> mean?', o: ['Deciding whose fault it is, fairly', 'Asking what each person did that led here, the manager included', 'Never talking about the problem again', 'Letting the employee carry all the blame quietly'], a: 1,
        why: '“I added project B without checking your load” and “I didn’t flag it early”: both sides own their part, which makes a shared plan possible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Harbor Freight Labs (fictional), Mina, a senior analyst, has sent the weekly report late four Mondays in a row (by about a day each time), and two directors have complained to you. Plan the conversation: your prepared facts and intent, a neutral opening sentence, two listening questions, one thing you may have contributed, and next steps with owners and a review date.',
      hint: 'Prepare: facts plus your intent (help, not win). Open with facts and an invitation. Ask, then acknowledge. Look for your own part. End with owners and a date.',
      solution: [
        '# Prepare',
        'Facts: report late 4 Mondays in a row, about 1 day each',
        'Impact: two directors asked where it was',
        'Intent: understand and fix it together, not win',
        '',
        '# Open (neutral, specific)',
        '“The Monday report has come in about a day late',
        ' for the last four weeks. Can we talk about it?”',
        '',
        '# Listen, then acknowledge',
        '“What’s happening on your side on Mondays?”',
        '“What would make Monday easier?”',
        'Acknowledge: “That sounds frustrating.”',
        '',
        '# My contribution',
        'I moved the data refresh to Monday morning without asking',
        '',
        '# Next steps',
        '1. Data refresh back to Friday night: me, this week',
        '2. Mina sends a draft by Monday 12:00 and flags risks early',
        '3. Review together in two weeks'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'coaching-grow': {
    quiz: [
      { q: 'What is the order of the GROW model?', o: ['Goal → Reality → Options → Will', 'Reality → Goal → Will → Options', 'Options → Goal → Reality → Will', 'Goal → Options → Reality → Will'], a: 0,
        why: 'Start with what they want, look at what is happening now, collect ideas, then commit to a step with a date.' },
      { q: 'During <b>Options</b> the person has given two ideas. What should the coach do next?', o: ['Pick the better idea for them', 'Ask “What else?” and then stay quiet', 'Move straight on to the deadline', 'Share the idea they would use themselves'], a: 1,
        why: 'The first ideas are rarely the best. “What else?” plus silence gives the person room to think, and the ideas stay theirs.' },
      { q: 'When is <b>telling</b> better than asking?', o: ['Always: it is faster', 'Whenever the person is experienced', 'When it is urgent, a safety issue, or the person is brand new to the task', 'Never: coaches must only ask'], a: 2,
        why: 'Tell ↔ ask is a spectrum. Default to asking for growth and ownership, and tell when time, safety or a total lack of experience calls for it.' },
      { q: 'In <b>Will</b>, the person rates their confidence 5 out of 10. What is a good next question?', o: ['“Great, see you next week.”', '“Why so low? Just do it.”', '“Then let me do it for you.”', '“What would make it an 8?”'], a: 3,
        why: 'A low score shows a hidden obstacle. Asking what would raise it lets them shape a step they will really take.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tomas, a developer at Kite Systems (fictional), tells you: “I keep getting pulled into other teams’ bugs and never finish my own work.” Write a short GROW conversation: one or two open questions for each stage, a likely answer from Tomas, and the commitment you hope to hear in Will (step, date and a 1–10 confidence).',
      hint: 'Ask, don’t tell. Goal: what does Tomas want? Reality: how often, who asks, what has Tomas tried? Options: “What could you do? What else?” Will: which step, by when, how sure?',
      solution: [
        '# G · Goal',
        'Ask: “What would a good week look like for you?”',
        'Tomas: “Finish my sprint work without overtime.”',
        '',
        '# R · Reality',
        'Ask: “How often are you pulled in, and by whom?”',
        'Ask: “What have you tried so far?”',
        'Tomas: “About 6 times a week, mostly Team B. I just say yes.”',
        '',
        '# O · Options',
        'Ask: “What could you do?” … “What else?” (then wait)',
        'Tomas: “Office hours twice a week · write a FAQ ·',
        '        ask Team B’s lead to triage first”',
        '',
        '# W · Will',
        'Ask: “Which will you do, by when? How sure, 1–10?”',
        'Tomas: “Office hours Tue and Thu from next week,',
        '        and I’ll tell Team B’s lead on Friday. 8/10.”'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
