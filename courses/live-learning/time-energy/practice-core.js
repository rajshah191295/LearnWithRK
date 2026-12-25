/* Time & Energy Management track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'te-time-audit': {
    quiz: [
      { q: 'Why should you log your time as you go, instead of filling in the week on Friday?', o: ['Friday is usually too busy for it', 'Memory is unreliable and tends to flatter how you spent the time', 'A log written later cannot be split into categories', 'Managers only accept logs written in real time'], a: 1,
        why: 'Memory smooths over the many small interruptions and switches. A log written as you go shows what really happened, and that is the whole point of an audit.' },
      { q: 'Mei planned 20 h of deep work and logged 9 h. Meetings grew from 8 h to 13 h. What does the audit tell her to work on first?', o: ['Learning, because it has the smallest number', 'Admin, because it is easy to change', 'Nothing yet: one week of data is never enough', 'The deep-work gap of 11 h, and the leaks that caused it'], a: 3,
        why: 'Start with the biggest gap between plan and actual. Deep work lost 11 h; the leaks (meetings and email) show where the time went.' },
      { q: 'Mei had 9 h of deep work, but only 1 block of 2 h or more. Why does that matter?', o: ['Scattered single hours rarely hold hard, focused work', 'It does not matter: total hours are all that count', 'Two-hour blocks are a legal requirement for designers', 'It means her log was filled in wrongly'], a: 0,
        why: 'Deep work needs time to get into. Many single hours between meetings add up on paper but rarely produce focused output, so the shape of the week matters as much as the totals.' },
      { q: 'After the audit, what is the best next move?', o: ['Change five habits at once to save time', 'Keep logging for a year before changing anything', 'Make one change, then audit again to see if it worked', 'Share the log with the whole company'], a: 2,
        why: 'One change at a time lets you see what works. Mei batched email and the next audit showed deep work rising from 9 h to 14 h.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a normal week. Choose 4 to 6 categories for your own work, and write down how many hours you <b>plan</b> for each. Then describe how you will log the actual hours during the week.',
      hint: 'Keep categories few and simple (for example deep work, meetings, messages, admin). Decide when you will log: every hour, or at each change of task.',
      solution: 'Categories and plan (40 h): deep work 16 h, meetings 10 h, email & chat 6 h, admin 4 h, learning 4 h.\nLogging: a small table on my desk; I write one line at every change of task and at least once an hour, in 30-minute blocks.\nOn Friday: add up the actual hours, compare with the plan, find the biggest gap and the leaks, and pick ONE fix for next week. Then audit again.',
      lang: 'notes'
    }
  },
  'te-energy-curve': {
    quiz: [
      { q: 'Ken rates his energy every hour for a week. What is the main use of the average curve?', o: ['To prove to his manager that he works hard', 'To match tasks to the times when he has the energy for them', 'To find the hours when he can skip work', 'To calculate his overtime pay'], a: 1,
        why: 'The curve shows when he is sharpest and when he dips, so he can put hard thinking in the peak and routine work in the dip.' },
      { q: 'Ken’s energy is 9 at 11:00 and 4 at 14:00. Where should his big proposal go?', o: ['14:00, because the afternoon is quieter', 'Whenever there is a free slot first', 'Split evenly across the day', '10:00–12:00, in his peak'], a: 3,
        why: 'Hard thinking work belongs in the peak. Moving the proposal to 10–12 raised the energy it gets from 4 to 8.5.' },
      { q: 'Which task fits best in an early-afternoon dip?', o: ['Expense reports and routine email', 'Designing a new system architecture', 'A difficult negotiation', 'Learning a hard new topic'], a: 0,
        why: 'Low-demand routine work suits the dip. Hard design, negotiation and learning need more energy.' },
      { q: 'A colleague says your peak should be 7:00 because a famous CEO’s is. What is the best answer?', o: ['Agree: successful people know best', 'Ignore energy and plan only by the clock', 'Chronotypes differ; measure your own curve for a week first', 'Peaks do not exist; all hours are the same'], a: 2,
        why: 'People differ: a night owl may peak hours later. Log your own energy before you redesign your day around someone else’s.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have three tasks tomorrow: write a project proposal (hard), answer 20 emails (easy) and run a team brainstorm (social). Your energy usually peaks at 10:00–12:00, dips at 14:00 and rises again at 16:00. Plan where each task goes, and add your breaks.',
      hint: 'Match the demand of each task to the energy level, and remember that breaks are part of the plan.',
      solution: '10:00–12:00 (peak): write the proposal, notifications off.\n12:00–13:00: lunch away from the desk.\n14:00–15:00 (dip): answer the 20 emails.\n15:00: a 10-minute walk.\n16:00–17:00 (second wind): team brainstorm.\nAfter a week, check whether this order felt better and adjust to my own curve.',
      lang: 'notes'
    }
  },
  'te-priorities': {
    quiz: [
      { q: 'In the urgent/important matrix, what makes a task “important”?', o: ['Someone senior asked for it', 'It has a deadline today', 'It moves your goals or the team’s goals forward', 'It takes a long time'], a: 2,
        why: 'Important means it moves goals forward. Urgency (a near deadline, someone waiting) is a separate question, and a senior sender alone does not make it either.' },
      { q: 'Mina sorted 12 hours of tasks: 3 h do now, 6 h schedule, 2 h delegate or batch, 1 h drop. Which box usually slips if she does nothing?', o: ['Schedule (important, not urgent)', 'Do now (urgent and important)', 'Delegate (urgent, not important)', 'Drop (neither)'], a: 0,
        why: 'Box 2 has nothing forcing it, so urgent work pushes it out. That is why it should be booked first.' },
      { q: 'The weekly status call is urgent but not important to your goals. What is the best way to handle it?', o: ['Do it first every morning', 'Drop it without telling anyone', 'Treat it as box 2 and plan it carefully', 'Delegate, batch or shorten it, for example with a written update'], a: 3,
        why: 'Urgent but not important work should take as little of your time as possible: hand it off, batch it, or make it shorter.' },
      { q: 'Why does time spent in box 2 (planning, learning, prevention) reduce box 1 over time?', o: ['Because box 2 tasks are faster', 'Because good planning and prevention stop many crises before they start', 'Because managers stop sending urgent work', 'It does not; the boxes are unrelated'], a: 1,
        why: 'Many fires come from missing planning or skills. Investing in box 2 now means fewer urgent problems later.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these Monday tasks into the four boxes and say what you do with each: fix a payment bug customers are reporting; prepare next month’s team training; reply to a survey from another department due today; clean up old chat channels; write the client report due at 17:00; book your 1:1 with a new team member.',
      hint: 'For each task ask: does it move my goals (important)? Is a deadline close or someone waiting (urgent)?',
      solution: 'Do now (urgent + important): payment bug; client report due 17:00.\nSchedule (important, not urgent): team training prep; 1:1 with the new team member. Book both in my calendar this week, first.\nDelegate / batch / shorten (urgent, not important): the survey. Ask if a teammate can answer, or do it quickly in my admin slot.\nDrop (neither): cleaning old chat channels, or leave it for a quiet Friday.',
      lang: 'notes'
    }
  }
});
