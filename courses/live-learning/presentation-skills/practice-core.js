/* Presentation Skills track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'audience-goal': {
    quiz: [
      { q: 'Which is the best <b>goal</b> for a talk?', o: ['Inform the team about the new planner', 'Leads agree to a 2-week pilot on line B', 'Show all the work we did this quarter', 'Make a good impression on the managers'], a: 1,
        why: 'A goal written as an action (agree, approve, try) lets you check afterwards if the talk worked. “Inform” or “impress” cannot be checked.' },
      { q: 'Kenta’s planner cuts walking from 9.0 km to 7.2 km per shift. What is the cut?', o: ['1.8%', '25%', '20%', '72%'], a: 2,
        why: '9.0 − 7.2 = 1.8 km, and 1.8 / 9.0 = 0.2, so 20%. Dividing by the new value (7.2) would wrongly give 25%.' },
      { q: 'A point fails the <b>so-what test</b> for this audience, but someone may ask about it. What do you do?', o: ['Move it to the appendix', 'Keep it in the main talk to be safe', 'Delete it and hope nobody asks', 'Put it on the first slide'], a: 0,
        why: 'The appendix keeps backup material ready for questions without spending main-talk time on it.' },
      { q: 'Why plan audience, goal and message <b>before</b> opening the slide tool?', o: ['Slide tools are slow to start', 'Managers prefer talks with no slides', 'It is a company rule in most firms', 'Otherwise the deck grows around content, not around the message'], a: 3,
        why: 'Starting with slides tends to collect everything you know. The message decides what belongs; the slides come after.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 5 minutes at a team meeting to propose moving the weekly report from email to a shared dashboard. Write the audience (who, what they know, what they care about), the goal as an action, the one message, and three points that pass the so-what test.',
      hint: 'Your audience reads the report every week. What do they lose or gain? Write the goal with a verb they can do by a date.',
      solution: 'Audience: 9 team members and our manager; they know the report, not the dashboard tool; they care about time spent and not missing numbers.\nGoal: the team agrees to try the dashboard for 4 weeks, starting next Monday.\nMessage: “The dashboard gives the same numbers live, and saves each of us about 30 minutes a week.”\nPoints: (1) same numbers, updated daily; (2) no more copying figures into email; (3) easy to go back after 4 weeks if it does not work.\nAppendix: tool licence details, data source settings.',
      lang: 'notes'
    }
  },
  'talk-structure': {
    quiz: [
      { q: 'In a 600-second talk, the opening is 60 s and the close is 90 s. How long is the body?', o: ['450 s', '510 s', '390 s', '540 s'], a: 0,
        why: '600 − 60 − 90 = 450 s, which is 75% of the talk: three points of 150 s each.' },
      { q: 'Why put the <b>strongest point first</b>?', o: ['Audiences only remember the first minute', 'If time is cut, the best point has already landed', 'It makes the talk shorter', 'The last point is always skipped'], a: 1,
        why: 'Meetings run late and slots shrink. Leading with the strongest point protects it; it also earns attention for the rest.' },
      { q: 'Which is a <b>signpost</b>?', o: ['A chart with a highlighted bar', 'A slide number in the corner', '“So far we have seen the cost. Second: the risk.”', 'A handout given at the end'], a: 2,
        why: 'Signposts are spoken phrases that say where the talk is and what comes next, like chapter titles for listeners.' },
      { q: 'Where should Q&amp;A go in the close?', o: ['At the very end, after your final message', 'At the very start, before the hook', 'Only by email after the meeting', 'Before your last line, so you end on the message'], a: 3,
        why: 'Taking questions first and then closing with your message means the last words heard are yours, not a side issue.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a 6-minute (360 s) project update with an opening, three points and a close. Give each part a time budget in seconds (about 10% / 75% / 15%), one signpost phrase per point, and the ask in the close.',
      hint: 'Work out 10% and 15% of 360 first; the body is what is left. Split it into three equal points.',
      solution: 'Opening 36 s: hook “We are one week ahead and on budget”, why it matters, preview of three points.\nBody 270 s (3 × 90 s): “First, progress…”, “Second, the one risk…”, “Finally, what we need…”.\nClose 54 s: recap the three points, the ask “Please approve the test environment by Thursday (owner: Ana)”, take questions, last line = the status message.\nCheck: 36 + 270 + 54 = 360 s.',
      lang: 'notes'
    }
  },
  'voice-pace': {
    quiz: [
      { q: 'Kenta speaks at 140 words a minute in a 10-minute slot. Which script length fits with time to pause?', o: ['1,900 words', '1,400 words', '1,300 words', '1,600 words'], a: 2,
        why: '1,300 / 140 ≈ 9.3 minutes, leaving about 43 s spare. 1,400 words fills exactly 10 minutes with no room for pauses.' },
      { q: 'You notice you say “um” between every slide. What is the best fix?', o: ['Pause silently at those moments instead', 'Speak faster so there are no gaps', 'Memorise every word of the script', 'Add more text to each slide'], a: 0,
        why: 'Fillers fill silence. Practising a short, deliberate pause at the same points replaces them, and pauses help the audience think.' },
      { q: 'What does a <b>rising</b> pitch at the end of a statement often signal to listeners?', o: ['Confidence', 'Doubt, as if it were a question', 'The end of the talk', 'A joke'], a: 1,
        why: 'Statements usually fall at the end. A rise makes a fact sound unsure, which weakens a key claim.' },
      { q: 'Which body habit helps most?', o: ['Walking back and forth the whole time', 'Holding notes in front of your face', 'Looking at the slides on the wall', 'Looking at one person per sentence, then moving on'], a: 3,
        why: 'Eye contact with one person per sentence makes each listener feel spoken to. Pacing and reading the wall pull attention away.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have a 7-minute slot. You speak at about 150 words a minute when calm and 175 when nervous. Your draft is 1,250 words. Is it too long? Work out the speaking time at both paces, choose a target word count that leaves at least 45 s for pauses at the calm pace, and list two places to add a pause.',
      hint: 'Time = words ÷ pace. Seven minutes minus 45 s is your speaking budget; multiply by the calm pace.',
      solution: 'Calm: 1,250 / 150 ≈ 8.3 min; nervous: 1,250 / 175 ≈ 7.1 min. Too long either way.\nBudget: 7 min − 45 s = 6.25 min × 150 ≈ 937 words, so aim for about 900–930 words.\nPauses: before and after the key number in the main point, and after the ask in the close.',
      lang: 'notes'
    }
  }
});
