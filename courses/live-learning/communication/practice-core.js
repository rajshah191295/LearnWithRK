/* Communication & Influence track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'clear-message': {
    quiz: [
      {
        q: 'What does <b>bottom line first</b> mean for an email?',
        o: [
          'Put your signature and contact details at the top',
          'Start with the main point or request, then give the reasons',
          'Tell what happened in time order so the reader can follow',
          'Keep the conclusion for the last line, as a surprise'
        ],
        a: 1,
        why: 'The reader gets the point and the ask in the first line. Reasons follow; details only if needed.'
      },
      {
        q: 'In the <b>pyramid principle</b>, what sits at the top?',
        o: ['All the details', 'A timeline of the work', 'One main idea', 'A list of open questions'],
        a: 2,
        why: 'One governing idea on top; grouped supporting points below, each answering “why?” or “how?”.'
      },
      {
        q: 'Which subject line is clearest?',
        o: [
          'Update',
          'Some thoughts after this week',
          'Tool B: your OK needed by Friday',
          'RE: RE: FW: tools'
        ],
        a: 2,
        why: 'It names the topic, the ask and the deadline. Many people decide from the subject alone.'
      },
      {
        q: 'Which group of reasons is weakest for “Let’s choose Tool B”?',
        o: [
          'Cheaper · tested · ready in 2 weeks',
          'Lower cost · less expensive · saves money',
          'Saves ¥1.2M · passed both tests · vendor support in our time zone',
          'Faster setup · fewer errors · lower cost'
        ],
        a: 1,
        why: 'All three say the same thing. Good supporting points are different from each other and together cover the case.'
      }
    ],
    tryit: {
      task: '<b>Rewrite it.</b> Your message to your manager: “Hi! This week I talked to the design team, then we looked at the survey results, and some users said the sign-up form is confusing. We tried a shorter version on Thursday and more people finished it. Maybe we could use it? Not sure about the timing.” Rewrite it bottom line first, in 4 lines or fewer.',
      hint: 'What do you want? Put that first, with a deadline. Then two or three reasons. Leave the week’s story out.',
      solution: '# Model answer\nSubject: Shorter sign-up form: OK to ship next week?\n- Let’s switch to the shorter sign-up form next Monday.\n- In Thursday’s test, more people finished it.\n- Survey users called the old form confusing.\n- Could you reply by Friday? Test notes attached.',
      lang: 'notes'
    }
  },

  'active-listening': {
    quiz: [
      {
        q: 'What are the three moves of active listening in this lesson?',
        o: [
          'Listen, paraphrase, ask',
          'Nod, agree, advise',
          'Interrupt, correct, summarise',
          'Listen, judge, decide'
        ],
        a: 0,
        why: 'Full attention, say it back in your own words (with the feeling), then ask an open question.'
      },
      {
        q: 'Which is a good <b>paraphrase</b>?',
        o: [
          '“I know exactly how you feel. Last year I…”',
          '“So the client changed the scope twice and you’re worried about the deadline. Is that right?”',
          '“You should have pushed back.”',
          '“Why didn’t you tell me earlier?”'
        ],
        a: 1,
        why: 'Short, in your own words, names the feeling, and checks. The others take the floor, judge or blame.'
      },
      {
        q: 'Which is an <b>open</b> question?',
        o: ['“Is it the tests?”', '“Did you ask Ana?”', '“What’s the hardest part right now?”', '“You’re fine, right?”'],
        a: 2,
        why: 'Open questions start with “what” or “how” and invite more than yes or no.'
      },
      {
        q: 'Why avoid “Why didn’t you…?” questions?',
        o: [
          'They are too short',
          'They often sound like blame and make people defensive',
          'They are not polite in English',
          'They always get a yes'
        ],
        a: 1,
        why: '“Why didn’t you…” points at a past mistake. “What got in the way?” asks the same thing without blame.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a one-to-one, your teammate says: “I keep getting pulled into other projects and I can’t finish my own work. I don’t know what to say to people.” Write your next three lines: one paraphrase, one check, and one open question.',
      hint: 'Say back the facts and the feeling in your own words. Then check. Then a “what” or “how” question. No advice yet.',
      solution: '# Model answer\n- Paraphrase: “So other teams keep asking for help,\n  your own work slips, and it’s hard to say no?\n  Sounds frustrating.”\n- Check: “Did I get that right?”\n- Ask: “What would help most: a way to say no,\n  or me talking to the other leads?”',
      lang: 'notes'
    }
  },

  'storytelling': {
    quiz: [
      {
        q: 'What does SCR stand for?',
        o: [
          'Summary, context, result',
          'Situation, complication, resolution',
          'Story, conflict, reward',
          'Start, continue, repeat'
        ],
        a: 1,
        why: 'Situation (shared starting point), complication (what changed), resolution (your answer and the ask).'
      },
      {
        q: 'Which sentence is a <b>complication</b>?',
        o: [
          '“We answer 200 tickets a day.”',
          '“Since March, the wait has doubled to 2 days.”',
          '“A FAQ bot can answer 40% of tickets.”',
          '“Can I have your OK for a pilot?”'
        ],
        a: 1,
        why: 'The complication is the change or problem that creates tension. The first is the situation; the last two are resolution and ask.'
      },
      {
        q: 'Which line is most concrete?',
        o: [
          '“Customers are very unhappy.”',
          '“Things are really slow lately.”',
          '“Kenji waited 3 days for a refund, and left.”',
          '“There are some issues with support.”'
        ],
        a: 2,
        why: 'One person and a real number are easy to picture and remember. Vague adjectives are not.'
      },
      {
        q: 'How should a short business story usually end?',
        o: ['With a joke', 'With a clear ask or next step', 'With more background', 'With a list of all the data'],
        a: 1,
        why: 'Without an ask, people may agree and then nothing happens.'
      }
    ],
    tryit: {
      task: '<b>Your turn.</b> Your team wants budget for automated tests. Facts: releases go out every 2 weeks; last month 3 bugs reached customers; manual testing takes 2 days per release; automated tests would cut it to half a day. Write a 4-line SCR story with one human detail and an ask.',
      hint: 'Situation everyone agrees with, then what changed, then your idea and what it changes. Add one customer or teammate moment. End with the ask.',
      solution: '# Model answer\n- S: We ship every 2 weeks, and customers like the pace.\n- C: But last month 3 bugs reached customers.\n  One shop lost a day of orders.\n- R: Automated tests cut testing from 2 days to half a day\n  and catch these bugs before release.\n- Ask: Can we fund a 6-week start this quarter?',
      lang: 'notes'
    }
  }
});
