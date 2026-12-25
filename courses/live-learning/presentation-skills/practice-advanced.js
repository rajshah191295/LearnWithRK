/* Presentation Skills track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'exec-briefing': {
    quiz: [
      { q: 'What belongs on slide 1 when you present to executives?', o: ['The project history', 'The team and its roles', 'The decision you need, why, and the cost', 'An agenda of all 14 slides'], a: 2,
        why: 'Answer first: leaders can decide from slide 1 alone if time runs out, and ask for the detail they want.' },
      { q: 'Aiko’s 14 slides take about 86 s each. Her slot shrinks to 5 minutes. Which slide does she reach?', o: ['Slide 4', 'Slide 3', 'Slide 7', 'Slide 14'], a: 0,
        why: '300 s ÷ 86 s ≈ 3.5, so she is partway through slide 4 when time runs out. The ask, on slide 14, is never heard.' },
      { q: 'A project costs ¥18.0M and saves ¥9.0M a year. What is the simple payback?', o: ['0.5 years', '2 years', '9 years', '27 years'], a: 1,
        why: 'Payback = cost ÷ yearly saving = 18.0 ÷ 9.0 = 2 years. Simple payback ignores timing and interest; say so if asked.' },
      { q: 'The CFO interrupts on slide 2 with a question about your numbers. What is the best response?', o: ['Ask him to wait until the end', 'Skip the question and speed up', 'Read the whole appendix aloud', 'Jump to the backup slide, answer briefly, then return'], a: 3,
        why: 'Early questions show engagement. Go where the question goes, keep it short, then come back to your flow.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You asked for 30 minutes to propose hiring two more support engineers. At the door, your director says: “You have 3 minutes.” Write the one slide (or three sentences) you would use, and list three appendix slides you would keep ready.',
      hint: 'Decision, reason, cost, risk. Which numbers would a director ask about first?',
      solution: 'One slide: “Decision: approve 2 support engineers from July (¥16M a year). Why: reply times doubled since the launch, and 2 large clients have complained. Risk if we wait: renewal of the ¥40M Kita account in October.”\nAsk: “Can I have your approval today, or what would you need to decide?”\nAppendix: ticket volume and reply times by month; cost breakdown and hiring timeline; options compared (contractors, automation, do nothing).',
      lang: 'notes'
    }
  },
  'story-arc': {
    quiz: [
      { q: 'What creates tension in a persuasive talk?', o: ['A long list of facts', 'The contrast between what is and what could be', 'Many charts', 'Speaking louder near the end'], a: 1,
        why: 'Moving between today’s pain and a better future creates a gap the audience wants closed; that is what makes them care.' },
      { q: 'Why name the main objection yourself?', o: ['So you can frame and answer it before people dwell on it', 'To make the talk longer', 'Because objections are always wrong', 'To show the audience they are wrong'], a: 0,
        why: 'An unspoken objection keeps people from listening. Raising it shows you have thought it through and lets you answer with evidence.' },
      { q: 'Which is the strongest <b>call to action</b>?', o: ['“Please think about it.”', '“Let’s transform onboarding company-wide.”', '“Any questions?”', '“Approve a 3-month pilot in one branch from May.”'], a: 3,
        why: 'A good ask is specific and small enough to agree to now: what, where, when.' },
      { q: 'Onboarding drops from 9 days to 1. How would you say it on a human scale?', o: ['“An 88.9% reduction in cycle time.”', '“A significant improvement.”', '“More than a week back for every new customer.”', '“Days decreased by eight units.”'], a: 2,
        why: 'Eight days saved per customer is easy to picture. Exact percentages can go on a backup slide.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Outline a 5-minute talk asking your team to move from monthly to weekly releases. Write two “what is” points and two “what could be” points, one concrete case, the main objection with your answer, the call to action and your final line.',
      hint: 'Start from the pain your team feels today, in their words. What would the most sceptical person say?',
      solution: 'What is: (1) a release is a 2-day event with weekend work; (2) a bug fix waits up to 4 weeks.\nCould be: (1) a release takes 30 minutes on a Tuesday; (2) fixes reach users within a week.\nCase: last month, the login bug was fixed in a day but waited 19 days to ship.\nObjection: “More releases means more risk.” Answer: smaller changes are easier to test and roll back; we add an automated smoke test first.\nAsk: try weekly releases for 6 weeks on the web app, review on 30 June.\nLast line: “Imagine fixing a bug on Monday and seeing it live by Friday.”',
      lang: 'notes'
    }
  },
  'remote-presenting': {
    quiz: [
      { q: 'On a video call, what reads as eye contact?', o: ['Looking at the face of whoever is speaking', 'Looking into the camera lens', 'Looking at your slides', 'Looking at your notes on the desk'], a: 1,
        why: 'Viewers see you looking at them only when you look into the lens. Notes placed right under the camera help.' },
      { q: 'Where should the main light be?', o: ['In front of you, facing you', 'Behind you, like a window', 'Directly above you only', 'It does not matter on video'], a: 0,
        why: 'A light behind you turns your face into a silhouette. Light in front gives a clear, even face.' },
      { q: 'In a 30-minute remote talk, Ren plans an interaction every 5 minutes, not at the very end. How many does he plan?', o: ['6', '3', '30', '5'], a: 3,
        why: 'At minutes 5, 10, 15, 20 and 25: five interactions. The close at 30 has its own Q&amp;A.' },
      { q: 'In a hybrid meeting, who should usually get the first question slot?', o: ['The most senior person in the room', 'Whoever speaks first', 'Remote participants', 'Nobody: skip Q&amp;A in hybrid meetings'], a: 2,
        why: 'Remote people find it hardest to break in. Inviting them first balances the conversation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tomorrow you give a 40-minute training session on a video call to 25 people, 6 of them together in one meeting room. Write your checklist for the day before, the hour before, and a plan for engagement during the session.',
      hint: 'Think about set-up, sharing, backup, and how you will hear from both the room and remote people.',
      solution: 'Day before: send the PDF and the agenda; test the meeting-room mic and camera; ask a co-host to run polls and watch the chat.\nHour before: camera at eye level, light in front, headset test, notifications off, close other windows, share only the slide window.\nDuring: an interaction about every 5 minutes (poll, chat question, named question, quick exercise); remote people answer first, then the room; repeat room questions into the mic; co-host can share the deck if my connection drops.',
      lang: 'notes'
    }
  }
});
