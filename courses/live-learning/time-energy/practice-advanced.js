/* Time & Energy Management track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People and figures are fictional examples; costs are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'te-wip-limits': {
    quiz: [
      { q: 'Daichi finishes 2 items a day and has 8 in progress. By Little’s Law, what is his average lead time?', o: ['2 days', '16 days', '4 days', '8 days'], a: 2,
        why: 'Lead time = WIP ÷ throughput = 8 ÷ 2 = 4 days.' },
      { q: 'He sets a WIP limit of 3 and his throughput stays at 2 a day. What happens to the lead time of each started item?', o: ['It falls to 1.5 days', 'It stays at 4 days', 'It rises, because he has fewer items open', 'It falls to 0.5 days'], a: 0,
        why: '3 ÷ 2 = 1.5 days. Same output, but each item spends less time open.' },
      { q: 'Which statement about a WIP limit is honest?', o: ['It makes the whole backlog disappear faster, even at the same throughput', 'It only works for software teams', 'It removes the need to prioritise', 'Each item finishes sooner, and the waiting queue can still be re-ordered'], a: 3,
        why: 'At the same throughput the total queue does not shrink by magic. The gains are earlier finished work, less switching and a queue you can re-prioritise.' },
      { q: 'With a limit of 3, one item finishes. What is the pull rule?', o: ['Start two new items to stay busy', 'Pull the next item from Ready into the free slot', 'Wait until all three are done before starting anything', 'Ask the manager which item to drop'], a: 1,
        why: 'Pull new work only when a slot is free: stop starting, start finishing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 10 open tasks and finish about 2.5 a day. A colleague asks how long a new request will take. Answer them, then propose a WIP limit and say what changes.',
      hint: 'Use lead time = WIP ÷ throughput, before and after the limit. Be honest about what the limit does and does not do.',
      solution: 'Now: 10 ÷ 2.5 = 4 days on average, so a new request waits about 4 days.\nProposal: limit work in progress to 4. Then 4 ÷ 2.5 = 1.6 days from start to finish.\nThe other 6 tasks wait in a Ready list in priority order; I pull the next one when a slot frees up.\nWhat changes: each task finishes sooner, I can re-order the Ready list as priorities change, and I switch less. The total queue still needs the same work.',
      lang: 'notes'
    }
  },
  'te-work-cycles': {
    quiz: [
      { q: 'What is the classic Pomodoro cycle?', o: ['50 minutes of focus and a 10-minute break', '25 minutes of focus and a 5-minute break, with a longer break after four rounds', '90 minutes of focus and no break', '15 minutes of focus and a 15-minute break'], a: 1,
        why: 'Francesco Cirillo’s technique uses 25 + 5, and a longer break (15–30 minutes) after four rounds. 50/10 and 90/20 are variants for deeper work.' },
      { q: 'On the cycle day Asha had 175 focus minutes instead of 240, but 3 mistakes instead of 12. What is the lesson?', o: ['Fewer minutes at the desk can still give better results', 'Breaks always double output', 'Mistakes do not matter in the morning', 'She should go back to working without breaks'], a: 0,
        why: 'It is a trade-off: fewer minutes, but better ones. Counting only minutes hides the cost of tired work.' },
      { q: 'Which break helps your mind recover best?', o: ['Scrolling a news feed at your desk', 'Answering a few quick emails', 'Standing up, moving, drinking water, looking away from screens', 'Starting the next task early'], a: 2,
        why: 'Real recovery means a change: movement and rest for the eyes. Feeds and email keep the mind busy.' },
      { q: 'You are deep in a hard design problem when the 25-minute timer rings. What is a sensible approach?', o: ['Always stop at once, whatever happens', 'Turn off timers for good', 'Skip breaks for the rest of the day', 'Use longer cycles like 50/10 or 90/20 for deep tasks, and finish the thought'], a: 3,
        why: 'Fit the cycle to the task. Deep work often needs longer rounds; the rule is to rest regularly, not to obey a timer blindly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a 4-hour morning for exam study with cycles. Say how long each round and break is, when the long break comes, how many focus minutes you get, and what you do in the breaks.',
      hint: 'Pick a round length that fits the material, count the rounds that fit in 240 minutes, and plan what a real break looks like.',
      solution: 'Rounds of 50 min focus + 10 min break.\n9:00–11:00: two rounds (100 min focus).\n11:00–11:30: long break, walk outside and eat something.\n11:30–13:00: one round (50) + one short round of 25 min + a last 5-minute review, then stop.\nFocus: 100 + 50 + 25 = 175 minutes.\nBreaks: stand up, water, look out of the window; no phone feeds.\nCheck: number of practice questions right before and after a week of this.',
      lang: 'notes'
    }
  },
  'te-capacity': {
    quiz: [
      { q: 'Yuto has 40 h. Meetings take 18 h, focus work needs 20 h and reactive work 6 h. What is the problem?', o: ['Nothing; 18 + 20 + 6 fits in 40', 'His reactive work is too low', 'He needs 44 h of work in a 40 h week: 4 h of overtime every week', 'Meetings should be zero'], a: 2,
        why: '18 + 20 + 6 = 44 h, so the week does not fit. Something has to give, and usually it is focus work or personal time.' },
      { q: 'The status meeting has 10 people for 2 h a week. At an example cost of ¥6,000 per person-hour, what does it cost?', o: ['¥12,000 a week', '¥60,000 a week', '¥120,000 a week', '¥1,200,000 a week'], a: 2,
        why: '10 people × 2 h × ¥6,000 = ¥120,000 a week. Information-only meetings are often cheaper as a written update.' },
      { q: 'A vendor sends a recurring invite with no agenda. Which rule applies?', o: ['Delegate it to the newest team member', 'Accept it, to be polite', 'Join only the last 10 minutes', 'No agenda, no meeting: ask for an agenda before accepting'], a: 3,
        why: 'Without an agenda you cannot tell whether you are needed. Asking for one is polite and often removes the meeting.' },
      { q: 'Which is the best way to decline?', o: ['Not replying, so it looks like you missed it', '“No, but I will send my comments by Wednesday”', '“No, I am too busy”', 'Accepting and then not turning up'], a: 1,
        why: '“No, but…” keeps the relationship and still delivers something useful. Silence and no-shows damage trust.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your week has 16 h of recurring meetings: a 1 h daily standup (5 h), a 3 h weekly planning, a 2 h status meeting, a 2 h vendor call with no agenda, 2 h of 1:1s and a 2 h cross-team sync where you speak for 10 minutes. Apply the four rules and give your new total.',
      hint: 'Go through each meeting with: agenda? information only? needed for one part? can someone else go?',
      solution: 'Keep: planning 3 h, 1:1s 2 h.\nStandup: keep, but propose 15 minutes instead of 60 → 1.25 h a week.\nStatus meeting: information only → written update → 0 h.\nVendor call: no agenda → ask for one first → 0 h for now.\nCross-team sync: I speak for 10 minutes → join only my part, or send notes with a delegate → about 0.5 h.\nNew total: 3 + 2 + 1.25 + 0.5 = 6.75 h, down from 16 h. Tell people what changes and why, and offer written updates instead.',
      lang: 'notes'
    }
  }
});
