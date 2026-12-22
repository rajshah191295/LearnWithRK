/* Productivity & Habits track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'habit-loop': {
    quiz: [
      {
        q: 'What are the three parts of the habit loop, in order?',
        o: ['Goal, plan, action', 'Cue, routine, reward', 'Reward, cue, routine', 'Motivation, willpower, result'],
        a: 1,
        why: 'A cue triggers the routine, and the reward teaches the brain to repeat the loop next time the cue appears.'
      },
      {
        q: 'You snack every afternoon at 15:00 when you feel tired. Which change follows the “keep the cue and reward, swap the routine” rule?',
        o: [
          'Promise yourself never to snack again',
          'At 15:00, take a 5-minute walk and get some fresh air',
          'Move your snack time to 16:00',
          'Buy more snacks so you are never hungry'
        ],
        a: 1,
        why: 'The cue (15:00, tiredness) stays, and so does the reward (a break, more energy). Only the routine changes.'
      },
      {
        q: 'In Lally et al. (2010), how long did it take for new habits to feel automatic?',
        o: ['Exactly 21 days for everyone', 'About 7 days', 'Between 18 and 254 days, median about 66', 'At least one year'],
        a: 2,
        why: 'The time varied widely by person and habit. The popular “21 days” is a myth; simpler habits formed faster.'
      },
      {
        q: 'Which is the best example of an <b>anchored</b>, tiny habit?',
        o: [
          '“I will exercise more this year.”',
          '“After I pour my morning coffee, I will do 5 push-ups.”',
          '“I will read for an hour every day.”',
          '“I will try to be more organised.”'
        ],
        a: 1,
        why: 'It names an existing routine as the cue and a behaviour small enough to do even on a bad day.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Every evening you plan to study for 30 minutes after dinner, but you end up on the sofa watching videos instead. Using the habit loop, design a change that is likely to stick.',
      hint: 'Name the cue and the reward of the current loop. Then: anchor sentence, start tiny, make it easy, add friction to the old routine, reward it at once.',
      solution: '# Model answer\nCurrent loop:\n- Cue: finishing dinner, sitting on the sofa\n- Routine: watch videos\n- Reward: relax, switch off\n\nNew plan:\n- Anchor: “After I clear the table, I will open my study app for 5 minutes”\n- Start tiny: 5 min; more is a bonus\n- Make it easy: book and app open on the desk\n- Add friction: TV remote in a drawer, log out of video apps\n- Reward: tick a tracker, then relax guilt-free\n- Missed a day? Start again tomorrow',
      lang: 'notes'
    }
  },

  'prioritising': {
    quiz: [
      {
        q: 'In the Eisenhower matrix, where does “prepare next quarter’s plan (due in six weeks)” belong?',
        o: ['Do now: urgent and important', 'Schedule: important, not urgent', 'Delegate: urgent, not important', 'Drop: neither'],
        a: 1,
        why: 'It matters for your goals, but nothing forces it today. Book a time for it, or it will become a last-minute crisis.'
      },
      {
        q: 'What is the “mere urgency effect”?',
        o: [
          'Urgent tasks always have the biggest payoff',
          'People tend to pick urgent tasks even when less urgent ones are more important',
          'Deadlines make people work more slowly',
          'Important tasks become urgent after one day'
        ],
        a: 1,
        why: 'Zhu, Yang & Hsee (2018) found people often choose tasks with short deadlines over ones with larger rewards.'
      },
      {
        q: 'A colleague pings: “Can you quickly format these slides for my meeting?” It is urgent for them but does not help your goals. What is a good response?',
        o: [
          'Drop everything and do it now',
          'Ignore the message',
          'Point them to the slide template or someone better placed, or offer a later time',
          'Do it during your focus block'
        ],
        a: 2,
        why: 'Urgent-not-important work is best delegated, batched or redirected, kindly and with an alternative.'
      },
      {
        q: 'You have no one to delegate to. What can you do with quadrant 3 tasks?',
        o: [
          'Treat them as quadrant 1',
          'Batch them, shrink them, or ask whether they are needed at all',
          'Do them first thing every morning',
          'Never do them'
        ],
        a: 1,
        why: 'Batching (e.g. all small requests at 16:00), doing a lighter version, or questioning the need all reduce their cost.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is Monday morning. Your list: (1) a customer escalation that must be answered today, (2) a team member asked for career advice “sometime”, (3) 40 unread newsletter emails, (4) your annual review self-assessment, due Friday, (5) reorganising your desktop icons, (6) booking travel for a trip next week (an assistant could help). Sort them into the four quadrants and pick your top 3 for today.',
      hint: 'For each task ask: does it move my goals (important)? Does it need action soon (urgent)? Make sure one of your top 3 is from quadrant 2.',
      solution: '# Model answer\n1. Do: customer escalation (1)\n2. Schedule: career talk (2), self-assessment (4)\n3. Delegate or batch: travel booking (6)\n   → ask the assistant; newsletters (3) → batch or unsubscribe\n4. Drop: desktop icons (5)\n\nTop 3 today:\n- Answer the escalation\n- Book a 30-min career chat this week\n- 60-min block for the self-assessment draft',
      lang: 'notes'
    }
  },

  'time-blocking': {
    quiz: [
      {
        q: 'When time-blocking a day, what should you place on the calendar <b>first</b>?',
        o: ['Email', 'Fixed events like meetings and lunch', 'The easiest tasks', 'The buffer'],
        a: 1,
        why: 'Fixed events cannot move. Placing them first shows how much time is really free for your own work.'
      },
      {
        q: 'You estimate a report will take 2 hours. Given the planning fallacy, how long should you block?',
        o: ['1.5 hours', 'Exactly 2 hours', 'About 2.5–3 hours', 'A whole day'],
        a: 2,
        why: 'People often underestimate their own tasks. Padding by about 25–50% makes the plan realistic.'
      },
      {
        q: 'An urgent 30-minute request arrives mid-afternoon. You have a 1-hour buffer later. What is the best move?',
        o: [
          'Abandon the plan for the rest of the day',
          'Use the buffer for it and keep the other blocks',
          'Cancel your focus block tomorrow',
          'Refuse all urgent requests'
        ],
        a: 1,
        why: 'That is what the buffer is for. If the work were bigger than the buffer, you would re-plan the rest of the day.'
      },
      {
        q: 'Why batch email and chat into set slots?',
        o: [
          'Because email is not important',
          'So that shallow work does not break up focus all day',
          'Because replies should always be slow',
          'To avoid all messages'
        ],
        a: 1,
        why: 'Each switch costs attention. Two or three set slots keep you responsive while protecting focus blocks.'
      }
    ],
    tryit: {
      task: '<b>Reflection exercise.</b> Plan tomorrow from 9:00 to 17:00. You have: a 10:30–11:00 meeting, lunch 12:30–13:30, a proposal to write (your estimate: 2 hours), code review (estimate: 1 hour) and email. Make a time-blocked plan, and say what you will do if an urgent 1-hour problem appears at 14:00.',
      hint: 'Fixed events first. Put the proposal in your best focus hours. Pad estimates by 25–50%. Two email slots. Leave a buffer.',
      solution: '# Model answer\n09:00–09:30 Email & plan the day\n09:30–10:30 Focus: proposal (part 1)\n10:30–11:00 Meeting (fixed)\n11:00–12:30 Focus: proposal (part 2)\n  (2 h estimate → 2.5 h blocked)\n12:30–13:30 Lunch (fixed)\n13:30–14:45 Code review (1 h → 1.25 h)\n14:45–15:45 Buffer\n15:45–16:30 Small tasks, follow-ups\n16:30–17:00 Email & shutdown, plan next day\n\nIf a 1-hour problem appears at 14:00:\n- Pause code review, fix the problem\n- Move the rest of the review into the buffer\n- Nothing else changes',
      lang: 'notes'
    }
  }
});
