/* Time & Energy Management track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'te-weekly-plan': {
    quiz: [
      { q: 'Which is a well-written weekly outcome?', o: ['Work on the pricing page', 'Pricing page live', 'Spend time on pricing', 'Pricing stuff'], a: 1,
        why: 'An outcome is a result you can check on Friday. “Work on” describes activity, so you can never tell whether it is done.' },
      { q: 'Sora has 40 h, of which 12 h are meetings. She books 12 h for her rocks and 8 h of small tasks. Why does she leave the last 8 h empty?', o: ['It is a buffer for the unplanned work that always comes', 'She is required by law to keep 20% free', 'So she can leave early every day', 'Because small tasks cannot be planned'], a: 0,
        why: 'Surprises always come. A buffer of about a fifth of the week lets them land without pushing the rocks out.' },
      { q: 'Why are the big rocks blocked before the small tasks?', o: ['Small tasks are not worth doing', 'Rocks are always shorter', 'Calendars only allow two-hour blocks', 'If small things fill the week first, there is no room left for the big ones'], a: 3,
        why: 'The rocks-first order guarantees space for what matters. Small tasks flow into the gaps; the reverse order leaves the rocks out.' },
      { q: 'On Tuesday a 2-hour urgent client fix arrives. What does a good weekly plan do?', o: ['Cancel one of the three outcomes at once', 'Work late every day to fit it in', 'Use the buffer, and move a rock on purpose only if needed', 'Ignore it until next week’s review'], a: 2,
        why: 'The fix went into the buffer (8 h → 6 h) and the rocks stayed. If a rock must move, do it as a decision, not by accident.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan your next week. Write three outcomes, say when you will block time for each, and how much buffer you keep. Your calendar already has 14 hours of meetings out of 40.',
      hint: 'Start from the free hours (40 − 14). Give each outcome its blocks first, in your best hours, then small tasks, then about 20% buffer.',
      solution: 'Free time: 40 − 14 = 26 h.\nOutcomes: (1) “Release notes published” (2) “Interview plan agreed” (3) “Test report sent to client”.\nRocks: 3 × 4 h = 12 h, as 2-hour blocks on Mon/Tue/Wed/Thu mornings.\nSmall tasks: 6 h in the afternoon gaps.\nBuffer: 8 h (about 20%), spread over the week.\nFriday 16:30: 30-minute review, then plan the next week.',
      lang: 'notes'
    }
  },
  'te-time-blocks': {
    quiz: [
      { q: 'Ren booked 420 of 420 minutes. His first task took 150 min instead of 120. What happened to the rest of the day?', o: ['Nothing; he caught up during lunch', 'Only the first task was late', 'He skipped the last task automatically', 'Every later block slid, and the day ended at 18:06'], a: 3,
        why: 'With zero slack, one overrun pushes every later block. All his tasks together took 546 minutes, so the day ran 126 minutes late.' },
      { q: 'What is the planning fallacy?', o: ['Planning too far ahead', 'Our habit of underestimating how long our own tasks will take', 'Making plans that nobody reads', 'Using the wrong calendar app'], a: 1,
        why: 'We plan for the best case and forget the usual delays. Kahneman and Tversky named it.' },
      { q: 'Over four weeks, Ren’s tasks took on average 1.3 times his estimate. How should he use this?', o: ['Multiply new estimates by 1.3 and plan fewer tasks', 'Ignore it; next week will be better', 'Work 1.3 times faster', 'Add 1.3 minutes to each task'], a: 0,
        why: 'His own ratio is the best predictor. With it, only three tasks fit the day, and he moves two to Tuesday on purpose.' },
      { q: 'At the end of the day, a 30-minute buffer was not used. What is the right view?', o: ['It was wasted time; remove buffers', 'It means the estimates were wrong; double them', 'It was a gift: use it for small tasks or rest, and keep buffering', 'Buffers should be used for meetings'], a: 2,
        why: 'Some buffers are not needed, and that is fine. They exist for the days when tasks run long.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 360 minutes of focus time tomorrow and five tasks estimated at 120, 90, 60, 60 and 30 minutes. Your past ratio is 1.25. Make a plan with buffers.',
      hint: 'Multiply each estimate by 1.25, keep about 30 minutes after big blocks, and see how many tasks really fit in 360 minutes.',
      solution: 'Real estimates (× 1.25, rounded): 150, 113, 75, 75, 38 minutes. Together 451, so not all fit in 360.\nPlan: task 1 (150) + buffer (30) + task 2 (113) + task 5 (38) = 331 minutes.\nThe last 29 minutes stay free as a second buffer.\nTasks 3 and 4 (75 each) are booked for the next day, on purpose.\nTrack the actual times to update the 1.25 ratio.',
      lang: 'notes'
    }
  },
  'te-focus': {
    quiz: [
      { q: 'Hana had 6 pings in a 120-minute block. Each cost 2 min to reply and about 10 min to refocus. How much real focus time was left?', o: ['108 min', '72 min', '48 min', '120 min'], a: 2,
        why: '6 × (2 + 10) = 72 minutes lost, so 120 − 72 = 48 minutes of real focus. The refocus time is the big part, not the reply.' },
      { q: 'What is attention residue?', o: ['Thoughts about the last task that stay after you switch', 'Messages left unread at the end of the day', 'A tiredness that only appears after lunch', 'Notes left on a whiteboard'], a: 0,
        why: 'Sophie Leroy described it: after a switch, part of your attention stays on the previous task, so even your focus minutes are thinner.' },
      { q: 'Which change protects a focus block best?', o: ['Keep chat open but reply faster', 'Work through lunch to make up the time', 'Tell no one, so they do not feel ignored', 'Notifications off, a visible status, and set times to answer messages'], a: 3,
        why: 'Guard the block and batch the shallow work. A visible status tells people when you will answer.' },
      { q: 'A colleague worries: “What if something is really urgent while you focus?” What is the best answer?', o: ['Agree an urgent path, such as a phone call, for real emergencies', 'Promise to check chat every 5 minutes', 'Say nothing is ever urgent', 'Give up on focus blocks'], a: 0,
        why: 'An agreed urgent channel covers real emergencies; almost everything else can wait for the next batch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team uses chat all day and you need two hours of focus every morning to write code. Write a short proposal to your team: what you will do, when you will answer messages, and how they can reach you in an emergency.',
      hint: 'Cover three things: the block itself (time and signals), the batch times for messages, and the urgent path.',
      solution: 'Proposal to the team:\n- Focus block: 9:30–11:30 every day. Chat notifications off, status “Focus until 11:30”.\n- Messages: I answer at 11:30, 14:00 and 16:30, so nobody waits more than about 2–3 hours.\n- Emergency: call my phone (production down, customer blocked).\n- Trial for two weeks, then we review together. Anyone else who wants a focus block can use the same rules.',
      lang: 'notes'
    }
  }
});
