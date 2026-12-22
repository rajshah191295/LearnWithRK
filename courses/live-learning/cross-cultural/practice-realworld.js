/* Cross-Cultural Collaboration track — "Check yourself" quizzes and "What would you do?" scenarios
 * for the Real world lessons (japan-india-teams, multicultural-leadership, collaboration-playbook). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-india-teams': {
    quiz: [
      {
        q: 'Tokyo works 9:00–18:00 JST and Pune works 9:30–18:30 IST (JST is 3½ hours ahead). When is the <b>shared window</b>, in JST?',
        o: [
          '9:00–18:00 JST — the same hours',
          '9:30–13:00 JST',
          '13:00–18:00 JST — about 5 hours',
          'There is no overlap'
        ],
        a: 2,
        why: '9:30 IST is 13:00 JST, so Pune is online from 13:00 to 22:00 JST. Both teams are working from 13:00 to 18:00 JST.'
      },
      {
        q: 'On day 2 of a 5-day task, a developer in Pune finds a problem that may delay delivery. What fits a Japanese client’s expectations best?',
        o: [
          'Try to fix it quietly; mention it only if the deadline slips',
          'Report it now, with the facts and two options, and ask which to choose',
          'Wait for the weekly meeting',
          'Ask the bridge SE to hide it until it is fixed'
        ],
        a: 1,
        why: 'Many Japanese managers expect bad news early (ho-ren-so). An early report with options gives them time to decide and builds trust.'
      },
      {
        q: 'A Japanese PM asks, “Can it be ready by Friday?” The developer is not sure. Which answer is best?',
        o: [
          '“Yes, no problem!”',
          '“Maybe.”',
          '“Let me check the effort. I will confirm by 15:00 JST today.”',
          'Say nothing and start working'
        ],
        a: 2,
        why: 'A quick “yes” is often heard as a firm promise in Japan. A checked answer with a time to confirm is honest and easy to trust.'
      },
      {
        q: 'What is a <b>Q&A sheet</b> (QA表) used for in many Japan–offshore projects?',
        o: [
          'A quiz for new team members',
          'A shared, numbered list of spec questions with dates, answers and status',
          'A list of complaints about the client',
          'The final test report'
        ],
        a: 1,
        why: 'It keeps every question visible to both sides, so unwritten assumptions are asked about instead of guessed — and nothing gets lost in chat.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead the Pune team for a Japanese client. The client PM says your weekly updates “arrive too late” and a bug report “surprised” them. Your team feels the client is “never satisfied” and their specs are vague. Write three actions for your side and two requests you would make to the client.',
      hint: 'Think about reporting rhythm, how “yes” is used, quality checks, and how questions about the spec are handled. Ask for something that helps you, too.',
      solution: [
        '# Model answer',
        'For my team:',
        '1. A short daily report (日報) at 17:00 JST: done, next,',
        '   issues, status — exact numbers, even when all is fine.',
        '2. Bad news within the same day, with facts and options.',
        '   No “yes” until we have checked: “I will confirm by …”.',
        '3. A Definition of Done + self-review checklist before',
        '   anything is sent (incl. labels, typos, layout).',
        '',
        'Requests to the client:',
        '1. A shared Q&A sheet; we log every unclear point,',
        '   and agree answers within 1 working day.',
        '2. Examples of “done” (screens, past deliverables) and',
        '   a short monthly call to tell us what is going well.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'multicultural-leadership': {
    quiz: [
      {
        q: 'You are building a <b>team map</b> on Erin Meyer’s Culture Map scales. Where should the data come from?',
        o: [
          'Each person’s nationality',
          'Each person’s own rating of their style, then a team discussion',
          'The manager’s guess about each person',
          'A list of national stereotypes'
        ],
        a: 1,
        why: 'Culture gives a starting hint at most. People differ a lot within a country, so map the actual people and talk about it together.'
      },
      {
        q: 'On which scale is friction most likely? Self-ratings (1–10): feedback 8, 6, 1, 5, 4 · deciding 3, 7, 4, 6, 7.',
        o: [
          'Deciding — the gap is 4',
          'Feedback — the gap is 7',
          'Both are the same',
          'Neither — the averages are similar'
        ],
        a: 1,
        why: 'The spread (highest minus lowest) shows where people’s defaults are furthest apart: feedback is 8 − 1 = 7, deciding is 7 − 3 = 4.'
      },
      {
        q: 'Lena prefers very direct feedback; Aiko prefers it softer and in private. Both made the same mistake. What do you do?',
        o: [
          'Give both the same blunt feedback in the team meeting',
          'Only tell Lena — Aiko might be upset',
          'Keep the same facts and deadline, but adjust the wrapping: direct for Lena, 1:1 and softer for Aiko',
          'Ask the team to vote on it'
        ],
        a: 2,
        why: 'Change the wrapping, not the message. Both must hear the same facts and the same expectation.'
      },
      {
        q: 'Half your team expects the leader to decide; half expects everyone to agree first. What helps most?',
        o: [
          'Say how the decision will be made before the discussion starts',
          'Decide alone, without discussion',
          'Never decide until everyone agrees',
          'Let the loudest person decide'
        ],
        a: 0,
        why: 'Naming the decision mode (“I decide on Thursday after hearing everyone”) sets expectations for both groups, so no one feels ignored or overruled.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You now lead a 6-person team in Tokyo, Bengaluru and Berlin. In meetings, two people do most of the talking; deadlines are missed “by a day or two”; one member says feedback from a colleague felt rude. Plan your first month: list five concrete actions.',
      hint: 'Map the team first. Then think about feedback, decisions, meetings, deadlines, trust and fairness.',
      solution: [
        '# Model answer · first month',
        '1. Week 1: 1:1 with each person — goals, how they like',
        '   feedback, what “a deadline” means to them.',
        '2. Week 2: team survey on 4 Culture Map scales;',
        '   discuss the biggest gap (here: feedback) together.',
        '3. Meetings: pre-read 24 h before, round-robin turns,',
        '   written input in chat counts; rotate the meeting slot.',
        '4. Deadlines: mark each one hard or soft, with time zone;',
        '   “tell me one day early if a soft deadline moves”.',
        '5. Feedback norm: criticism 1:1, specific, with an example;',
        '   coach the direct colleague to keep the facts, soften the wrap.',
        '→ Write these as team norms (next: the playbook).'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'collaboration-playbook': {
    quiz: [
      {
        q: 'Who should write a team’s working agreement (playbook)?',
        o: [
          'The client, who sends it to the vendor',
          'The manager alone',
          'Both sites together, in a workshop',
          'HR'
        ],
        a: 2,
        why: 'People follow rules they helped to make, and each side’s “normal” is only visible when both are in the room.'
      },
      {
        q: 'Which rule is written well?',
        o: [
          '“Reply quickly.”',
          '“Use chat for urgent issues; reply within 2 hours during the shared window.”',
          '“Be responsive.”',
          '“Always be online.”'
        ],
        a: 1,
        why: 'Good rules name the channel, the situation and a number. “Quickly” means very different things to different people.'
      },
      {
        q: 'The stand-up is at 13:30 JST. What time is it in India (IST is 3½ hours behind JST)?',
        o: ['9:00 IST', '10:00 IST', '10:30 IST', '17:00 IST'],
        a: 1,
        why: '13:30 − 3:30 = 10:00 IST. Writing both times in the playbook avoids mistakes.'
      },
      {
        q: 'Four weeks after the playbook started, the health check average went from 2.4 to 3.6, but “I feel heard” is still the lowest score. What next?',
        o: [
          'Nothing — the average went up',
          'Throw the playbook away',
          'Discuss the lowest score as a team and update the meetings section',
          'Stop doing health checks'
        ],
        a: 2,
        why: 'The playbook is a living document: measure, discuss the weakest area, change a rule, and check again.'
      }
    ],
    tryit: {
      task: '<b>Write it.</b> Draft a one-page playbook for a team with a client in Tokyo (JST) and developers in Pune (IST). Cover at least: channels with reply times, the shared meeting window with times in both zones, language, decisions and escalation, quality, holidays and a review date.',
      hint: 'Use numbers: hours, days, times with zones. Keep each section to one or two lines.',
      solution: [
        '# Team playbook v1 · Tokyo × Pune',
        '1 Purpose: ship the login module by June. Owners per part.',
        '2 Channels: chat = urgent, reply ≤ 2 h in the window;',
        '  email = decisions (≤ 1 working day); every task = ticket.',
        '3 Hours: shared window 13:00–18:00 JST (9:30–14:30 IST).',
        '  Stand-up 13:30 JST = 10:00 IST. Minutes the same day.',
        '4 Language: simple English, JP/EN glossary, write key points.',
        '5 Decisions: owner decides after input.',
        '  Blocked > 1 day → team lead; > 3 days → both managers.',
        '6 Quality: Definition of Done + checklist; feedback 1:1.',
        '7 Calendar: Golden Week, Obon, New Year · Diwali, Holi,',
        '  regional holidays; no release right before a break.',
        '8 Review: health check every 4 weeks; next: [date].'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
