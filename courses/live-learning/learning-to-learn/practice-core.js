/* Learning How to Learn track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'forgetting-curve': {
    quiz: [
      {
        q: 'What is the typical shape of the forgetting curve?',
        o: ['A straight line down', 'A steep drop at first, then a slow fade', 'Flat for a week, then a sudden drop', 'It goes up after a night’s sleep'],
        a: 1,
        why: 'Most forgetting happens in the first hours and days. What survives after that fades much more slowly.'
      },
      {
        q: 'Ebbinghaus measured “savings”. What does that mean?',
        o: [
          'The money saved by learning on your own',
          'How much less time it took to relearn a list',
          'The number of syllables he could still write down',
          'How long he could study without a break'
        ],
        a: 1,
        why: 'Relearning was faster than learning the first time, which shows a faded memory is weaker, not gone.'
      },
      {
        q: 'Why did Ebbinghaus use nonsense syllables like “DAX”?',
        o: [
          'They are easier to remember than words',
          'So existing knowledge and meaning could not help him',
          'Because real words had not been studied before',
          'To make the lists shorter'
        ],
        a: 1,
        why: 'He wanted to measure memory itself. Meaningful material is linked to what you already know, and it fades more slowly.'
      },
      {
        q: 'Which plan works best with the forgetting curve?',
        o: [
          'Study once, very carefully, and never review',
          'Review everything the night before the test',
          'Review soon after learning, then at growing intervals',
          'Review every hour on the first day only'
        ],
        a: 2,
        why: 'An early review catches the steep drop; each later review makes the next decline gentler, so the gaps can grow.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> On Monday you attend a 2-hour training on a new internal tool. You need to use it confidently in three weeks. Using the forgetting curve, plan what you will do after the session (no more than 30 minutes in total).',
      hint: 'Catch the steep early drop, then space reviews out. Make the material meaningful and use recall, not rereading.',
      solution: '# Model answer\nMonday evening (10 min):\n- From memory, write the 5 key steps; then check notes\n- Link each step to a real task I do\n\nTuesday (5 min): recall the steps again, fix gaps\nFriday (5 min): try one real task in the tool\nNext week (5 min): explain it to a colleague\nWeek 3 (5 min): quick recall + one more real task\n\nWhy: the first review beats the steep drop;\nlater reviews can wait longer each time.',
      lang: 'notes'
    }
  },

  'active-recall': {
    quiz: [
      {
        q: 'Which of these is <b>active recall</b>?',
        o: ['Highlighting the key sentences', 'Rereading your notes twice', 'Closing the book and writing what you remember', 'Watching the lecture again at 1.5× speed'],
        a: 2,
        why: 'Active recall means pulling information out of memory. The others put it back in front of your eyes.'
      },
      {
        q: 'In Roediger & Karpicke (2006), what happened after one week?',
        o: [
          'Rereading and recall gave the same result',
          'The recall group remembered more (56% vs 42%)',
          'The rereading group remembered more',
          'Both groups had forgotten everything'
        ],
        a: 1,
        why: 'Rereading won slightly at 5 minutes, but practising recall gave much better results after 2 days and 1 week.'
      },
      {
        q: 'Why does rereading feel effective even when it is not?',
        o: [
          'Because it takes more time',
          'Familiar text feels easy, and we mistake that for knowing it',
          'Because the brain stores everything we read twice',
          'It is effective; tests show no difference'
        ],
        a: 1,
        why: 'This is the fluency illusion: recognising something is easier than recalling it on your own.'
      },
      {
        q: 'You get a flashcard wrong. What is the best next step?',
        o: [
          'Delete the card so it does not hurt your score',
          'Read the answer and move on for good',
          'Check the answer, then keep the card and test it again soon',
          'Stop studying for the day'
        ],
        a: 2,
        why: 'Quick feedback fixes the error, and retrying until correct turns a weak memory into a strong one.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague is preparing for a certification exam. Their method: read the study guide three times and highlight the important parts. They feel ready, but did badly on a practice test. What would you suggest they change?',
      hint: 'Explain the fluency illusion kindly, then give concrete recall methods they can use with the same guide.',
      solution: '# Model answer\nWhy it failed:\n- Rereading makes the text familiar; familiar ≠ able to recall\n\nNew routine with the same guide:\n- Turn each heading into a question\n- Read a section once, close it, write the key points\n- Check, then mark what was missing or wrong\n- Make flashcards for the misses\n- Do a practice test each week; review every error\n\nExpect it to feel harder: that effort is what makes it stick.',
      lang: 'notes'
    }
  },

  'spaced-repetition': {
    quiz: [
      {
        q: 'Two students both study for 3 hours. Who will probably remember more in a month?',
        o: [
          'The one who studies 3 hours the night before',
          'The one who studies in six 30-minute sessions over three weeks',
          'Both the same, because total time is equal',
          'It depends only on how clever they are'
        ],
        a: 1,
        why: 'The spacing effect: the same study time spread over days gives far longer-lasting memory than one block.'
      },
      {
        q: 'In expanding-interval review, what happens after a <b>successful</b> review?',
        o: ['The next gap gets shorter', 'The next gap gets longer', 'The card is deleted', 'You review it again immediately'],
        a: 1,
        why: 'Each good review makes the memory last longer, so the next review can wait longer.'
      },
      {
        q: 'In a Leitner box, you answer a card from box 4 wrongly. Where does it go?',
        o: ['Box 5', 'It stays in box 4', 'Back to box 1', 'Out of the system'],
        a: 2,
        why: 'Wrong answers go back to box 1, so hard cards are seen often until they are learned.'
      },
      {
        q: 'Your SRS app shows 400 cards due today and you feel overwhelmed. What is the best fix?',
        o: [
          'Rate every card “easy” to clear the pile',
          'Stop using the app for a month',
          'Pause new cards, clear the backlog a bit each day, then keep new cards per day low',
          'Delete all cards and start again'
        ],
        a: 2,
        why: 'A manageable daily load is the key to keeping the habit. Dishonest ratings just break the schedule.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to learn 300 JLPT N4 kanji in the next 3 months, and you have about 20 minutes a day. Design a simple spaced-repetition plan.',
      hint: 'How many new cards per day? How do reviews grow? What happens to cards you forget? How will you keep the daily load manageable?',
      solution: '# Model answer\nGoal: 300 kanji in ~90 days\n- New: 5 kanji a day (300 in 60 days, 30 days spare)\n- One card per kanji: kanji → reading + meaning\n- Recall first, then flip; rate honestly\n\nSchedule (app or Leitner box):\n- Reviews after 1, 3, 7, 14, 30 days\n- Wrong → back to a 1-day gap\n\nDaily: reviews first (~15 min), then new cards (~5 min)\nIf reviews pile up: no new cards until they are under control\nLast 30 days: no new kanji, reviews + practice tests',
      lang: 'notes'
    }
  }
});
