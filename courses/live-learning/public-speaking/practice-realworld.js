/* Public Speaking track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'all-hands-news': {
    quiz: [
      {
        q: 'Where should the bad news go in an all-hands talk?',
        o: ['At the start, as one plain sentence', 'After the good news, around slide 9', 'In a follow-up email only', 'At the end, just before Q&A'],
        a: 0,
        why: 'Burying it makes people wait for the catch and feel managed. Headline first.'
      },
      {
        q: 'The launch moves from 14 April to 9 June. How many weeks is that?',
        o: ['6 weeks', '7 weeks', '9 weeks', '8 weeks'],
        a: 3,
        why: '14 April to 9 June is 56 days = 8 weeks: 6 weeks to fix the flaw plus 2 weeks of testing.'
      },
      {
        q: 'Who should hear the news <b>before</b> the all-hands?',
        o: ['Nobody: everyone should hear it at the same time', 'Only the CEO', 'Team leads and the teams most affected, such as sales and support', 'Customers'],
        a: 2,
        why: 'A short cascade lets leaders and affected teams prepare answers, without letting a rumour run for days.'
      },
      {
        q: 'Which line breaks the rule “promise only what you can keep”?',
        o: ['“I’ll confirm the bonus targets in writing by Friday.”', '“Nobody’s job will ever be affected by this.”', '“We will know about Osaka by 30 April.”', '“We’ll send a short update every Monday.”'],
        a: 1,
        why: '“Ever” is a promise no one controls. The other lines name a specific, keepable action and date.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s system migration slips from 1 March to 29 March because a vendor delivered late. Write the <b>five blocks</b> of your 3-minute all-hands update: headline, why, what it means for you, next steps with dates, and what is not known yet.',
      hint: 'One plain sentence per block. No spin words and no blame; give dates people can plan with.',
      solution: '1. Headline: “The migration moves from 1 March to 29 March.”\n2. Why: “A vendor component arrived three weeks late, and we need one week to test it properly.”\n3. For you: “Keep using the old system until 28 March. Finance: the February close runs on the old system as planned.”\n4. Next: “Testing 8–22 March, go/no-go meeting 24 March, switch-over on 28–29 March. Updates every Monday.”\n5. Not known yet: “Whether the reporting module joins on day one. We’ll decide by 15 March.”',
      lang: 'notes'
    }
  },
  'speaking-japan': {
    quiz: [
      {
        q: 'What is a <b>chōrei</b> (朝礼)?',
        o: ['A year-end party speech', 'A formal job interview', 'A written weekly report', 'A morning meeting, where members may take turns giving a short talk'],
        a: 3,
        why: 'Many Japanese workplaces hold a morning meeting. In some, members take turns giving a talk of about 1–3 minutes.'
      },
      {
        q: 'Alex says “Any questions?” to a room of 40 and gets silence. What helped next time?',
        o: ['Agreeing a first question with the host, plus chat and time after the session', 'Asking louder and waiting longer', 'Ending the session at once', 'Picking someone at random and asking them to speak'],
        a: 0,
        why: 'Once someone goes first, others follow. Chat and informal time afterwards give quieter people a way to ask.'
      },
      {
        q: 'With consecutive interpreting, about how much content fits in a 20-minute slot?',
        o: ['20 minutes', '15 minutes', '10 minutes', '5 minutes'],
        a: 2,
        why: 'Each chunk is said twice, so plan about half: roughly 10 minutes of your own content.'
      },
      {
        q: 'Which is a common way to close a short report or talk at work in Japan?',
        o: ['“いただきます”', '“以上です”', '“お疲れさまでした” at the start', '“すみません” three times'],
        a: 1,
        why: '“以上です” (“that is all”) signals the end of a report or a chōrei talk.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join a team in Osaka next month. Plan a <b>60-second chōrei talk</b> (with seconds for each part) and a <b>four-line self-introduction</b>.',
      hint: 'Use the shape greeting → topic → short story → lesson → closing. Keep the introduction to name, team, role and a closing phrase.',
      solution: 'Chōrei (60 s):\n- 5 s: “おはようございます。[name]です。”\n- 10 s: Topic: my first week on the Osaka line\n- 25 s: Story: I took the wrong train twice; a colleague showed me the platform app\n- 15 s: Lesson: ask early, it saves everyone time\n- 5 s: “以上です。”\n\nSelf-introduction:\n- “[Name]です。”\n- Data team, building sales reports\n- “Ask me about dashboards.”\n- “よろしくお願いします。” + a small bow',
      lang: 'notes'
    }
  },
  'panel-moderate': {
    quiz: [
      {
        q: 'Rina’s 45-minute panel keeps 15 minutes for audience Q&amp;A. What share is that?',
        o: ['About a quarter', 'About a third', 'About a half', 'About a tenth'],
        a: 1,
        why: '15 ÷ 45 = one third. Audience questions are often the most valuable part of a panel.'
      },
      {
        q: 'Ten minutes in, Ken has spoken for 6 of the 10 minutes. What should the moderator do first?',
        o: ['Ask Ken to leave the stage', 'Say nothing; it will balance itself out', 'Ask the next question to another panelist by name', 'Skip the audience Q&A to make up time'],
        a: 2,
        why: 'Directing questions by name is the gentlest fix. Interrupt kindly only if it keeps happening.'
      },
      {
        q: 'How long should a typical panelist answer be?',
        o: ['About 60–90 seconds, one point', '10 seconds or less', '5 minutes, to cover everything', 'As long as the moderator allows'],
        a: 0,
        why: 'Short answers with one point keep the conversation moving and leave room for others.'
      },
      {
        q: 'Which is the best way to disagree on a panel?',
        o: ['“Ken is wrong, as usual.”', '“No.”', '“I’d rather not comment.”', '“I see it differently: start with the easy tickets.”'],
        a: 3,
        why: 'Disagree with the idea, not the person, and offer your alternative.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You moderate a 30-minute online panel with three guests. Write the <b>time plan</b>, the <b>briefing email</b> topics, and the exact words you will use to interrupt a guest who talks too long.',
      hint: 'Keep about a third for audience questions. The briefing covers theme, questions and timing. The interruption should credit the guest and pass the floor by name.',
      solution: 'Time plan (30 min): intros 3 · discussion 15 · audience Q&A 10 · closing round 2.\n\nBriefing email: theme and audience; the 4 questions and who answers first; answers of about a minute; the closing question (“one takeaway”); tech check 15 minutes before.\n\nInterruption: “That’s a great example, Aki. Let me bring Ben in on that: Ben, how did your team handle it?”',
      lang: 'notes'
    }
  }
});
