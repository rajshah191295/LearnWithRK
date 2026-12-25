/* Public Speaking track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'voice-pace': {
    quiz: [
      {
        q: 'Kenji’s update has 630 words. How long does it take at <b>140 words a minute</b>?',
        o: ['210 seconds', '300 seconds', '270 seconds', '180 seconds'],
        a: 2,
        why: '630 ÷ 140 = 4.5 minutes = 270 seconds. At 180 wpm it would take only 210 s, and much of it would be lost.'
      },
      {
        q: 'Kenji adds 15 planned pauses of 2 seconds each. What is the new total?',
        o: ['300 seconds', '285 seconds', '330 seconds', '270 seconds'],
        a: 0,
        why: '270 s of speech + 15 × 2 s of pauses = 300 s, exactly his 5-minute slot.'
      },
      {
        q: 'Which is the best replacement for a filler like “um”?',
        o: ['“You know”', 'Speaking faster so there is no gap', '“Basically”', 'A short silent pause'],
        a: 3,
        why: 'A brief silence sounds calm and gives the room time to think. Other fillers just replace one habit with another.'
      },
      {
        q: 'What happens when your pitch <b>rises</b> at the end of a statement?',
        o: ['It sounds more confident', 'It can sound like a question, so you seem unsure', 'The room hears you better at the back', 'Nothing: pitch does not change meaning'],
        a: 1,
        why: 'Rising intonation signals a question in English. Let the pitch fall to sound certain.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your script for a 3-minute slot has 540 words, and you speak at about 150 words a minute when nervous. Work out the timing, then decide what to change. Mark one sentence with a pause (‖) and its stressed word.',
      hint: 'Divide words by words per minute. Then compare with 180 seconds, and remember pauses take time too.',
      solution: '540 ÷ 150 = 3.6 min = 216 s, already 36 s over the 180 s slot, before any pauses.\nAt a calmer 140 wpm, 180 s holds about 420 words, minus time for pauses, so aim for about 380–400 words.\nCut one example and the background section (about 140–160 words), don’t speed up.\nMarked line: “We cut the wait time ‖ by <u>half</u>. ‖”',
      lang: 'notes'
    }
  },
  'rehearse': {
    quiz: [
      {
        q: 'Which parts of a talk are worth learning <b>by heart</b>?',
        o: ['Every word, so nothing can go wrong', 'Only the numbers on the slides', 'The opening and the close', 'Nothing: you should always improvise'],
        a: 2,
        why: 'Nerves peak at the start and the ending must land, so learn those 30-second blocks. Use key words for the middle.'
      },
      {
        q: 'Mika’s second run is 6:45 for a 6:00 slot. What should she do?',
        o: ['Cut a section, here the history part', 'Speak faster', 'Ask for a longer slot on the day', 'Skip the rehearsal and hope it is shorter live'],
        a: 0,
        why: 'Cut content, don’t speed up. Faster speech loses the room and adds fillers.'
      },
      {
        q: 'Why is a timed run aloud better than rehearsing in your head?',
        o: ['It is not: both take the same time', 'It makes the slides look better', 'It helps you memorise every word', 'Silent rehearsal is always faster than speaking aloud, so you misjudge the length'],
        a: 3,
        why: 'Thinking runs faster than talking. Only a timed run aloud tells you the real length.'
      },
      {
        q: 'Mika’s final run is 5:52 for a 6-minute slot. Why is finishing a little under a good idea?',
        o: ['The organiser will pay more', 'It leaves room for a slow start, a laugh or a question', 'Shorter talks are always better', 'It means she can skip the close'],
        a: 1,
        why: 'Live talks run longer than rehearsals. An 8-second buffer absorbs small surprises.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present at a client meeting on Thursday in a 10-minute slot. It is Monday and you have slides but no plan to rehearse. Write a <b>rehearsal plan</b> for Monday to Thursday.',
      hint: 'Use the four rungs of the ladder, a timer, and decide what you will learn by heart.',
      solution: 'Mon: write key-word cards; learn the first and last 30 seconds by heart.\nTue: run 1 at my desk, talking it through; run 2 aloud, standing, with a timer. Cut content until it is under 10:00.\nWed: record run 3 on my phone, watch it once, fix fillers and repeated points.\nThu morning: run 4 for one honest colleague who plays the client; ask “What was unclear?” and “What will the client ask?”\nTarget: finish at about 9:30 to leave a buffer.',
      lang: 'notes'
    }
  },
  'handle-qa': {
    quiz: [
      {
        q: 'Why should you <b>rephrase</b> a question before answering it?',
        o: ['To show you are smarter than the person who asked', 'So the whole room hears it, you check you understood, and you gain a few seconds', 'To make the Q&A last longer', 'Because the rules of meetings require it'],
        a: 1,
        why: 'Rephrasing is for the room and for you: everyone hears the question, and you confirm what is really being asked.'
      },
      {
        q: 'You don’t know the answer to a technical question. What is best?',
        o: ['Give your best guess with confidence', 'Change the subject to something you know', 'Say you don’t know yet and give a date for the answer', 'Ask the audience to answer it'],
        a: 2,
        why: 'Guessing risks your credibility. “I don’t know yet; I’ll check and email you by Friday” keeps trust, if you keep the promise.'
      },
      {
        q: 'Daichi’s setup costs ¥0.48M and saves ¥0.4M a year. About how long is the payback?',
        o: ['14 months', '6 months', '10 months', '24 months'],
        a: 0,
        why: '0.48 ÷ 0.4 = 1.2 years = about 14 months.'
      },
      {
        q: 'How should you end a session after the Q&A?',
        o: ['“OK, no more questions? Thanks.”', 'Let the last question be the end', 'Apologise for running over', 'Repeat your key message or the decision you need'],
        a: 3,
        why: 'Plan a final word after Q&A, so the room leaves with your message, not with the last question.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will propose moving the team to a new project tool. List the <b>three questions you dread most</b> and write a two-sentence answer for each, using “I don’t know yet” where it is honest.',
      hint: 'Think about cost, effort for the team and risk. Short answers: the point, then one reason or number.',
      solution: '1. “What will it cost?” → “About ¥40,000 a month for our 20 people. That is less than the two tools it replaces.”\n2. “Who will move our old projects?” → “I will move the active ones in the first week. Closed projects stay readable in the old tool.”\n3. “What if it doesn’t work for the support team?” → “I don’t know yet: I’ve asked them to try it for two weeks. I’ll share their feedback by the end of the month.”',
      lang: 'notes'
    }
  }
});
