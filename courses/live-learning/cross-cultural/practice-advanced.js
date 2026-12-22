/* Cross-Cultural Collaboration track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'remote-time-zones': {
    quiz: [
      {
        q: 'Your team is in Tokyo (UTC+9), Bengaluru (UTC+5:30) and Berlin (UTC+1). Everyone works 09:00–18:00 local. How long is the daily <b>overlap</b> for all three?',
        o: ['About 1 hour', 'About 4 hours', 'About 5½ hours', 'There is no overlap'],
        a: 0,
        why: 'In UTC: Tokyo works 00:00–09:00, Bengaluru 03:30–12:30, Berlin 08:00–17:00. All three meet only from 08:00 to 09:00 UTC.'
      },
      {
        q: 'What is the best use of a short shared overlap?',
        o: [
          'Long status meetings where everyone reads out their updates',
          'Decisions and live discussion; status goes in writing',
          'Nothing — overlap time should be kept free',
          'Only one-to-one calls with the manager'
        ],
        a: 1,
        why: 'Status updates work well async. The rare live time is best spent on things that need a conversation: decisions, trade-offs and unblocking.'
      },
      {
        q: 'A weekly call can only happen outside someone’s working hours. What is fairest?',
        o: [
          'Always choose the time that suits head office',
          'Let the most junior person take the late slot',
          'Rotate the slot, and record the call with written notes',
          'Cancel the call and never meet live'
        ],
        a: 2,
        why: 'Rotating shares the inconvenience. A recording and notes help anyone who cannot attend.'
      },
      {
        q: 'Which end-of-day <b>handoff note</b> is most useful to the next time zone?',
        o: [
          '“Worked on payments today.”',
          '“Call me if anything is unclear.” (sent at 23:00 their time)',
          '“Done: form tests pass. Next: coupon field on mobile. Blocked: need API key from Lena. Question: keep the old tablet layout?”',
          'No note — they can read the code changes'
        ],
        a: 2,
        why: 'Done / next / blocked / question lets the next person carry on without waiting for you to wake up.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team in Osaka (UTC+9) and São Paulo (UTC−3). Everyone works 09:00–18:00 local, so there is <b>no overlap</b>. Design how the team will work together: meetings, handoffs and reply norms.',
      hint: 'Convert both working days to UTC. With no overlap, think async-first, a rotating slot for the rare live call, and written norms.',
      solution: [
        '# Model answer',
        'Hours in UTC: Osaka 00:00–09:00, São Paulo 12:00–21:00 → no overlap.',
        '',
        '1. Async by default',
        '   - Written decision log: decision, why, owner, next step',
        '   - End-of-day handoff: done / next / blocked / question',
        '2. One live call every two weeks',
        '   - Rotate it: one time early for Osaka (e.g. 07:30),',
        '     next time late for São Paulo (e.g. 19:30)',
        '   - Record it; share notes and questions in writing first',
        '3. Response norms',
        '   - Reply within 1 working day (your own day)',
        '   - Urgent (production down) = phone call to the on-call person',
        '   - Schedule messages to arrive in their morning',
        '4. Shared calendar with hours and public holidays for both countries'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'non-native-english': {
    quiz: [
      {
        q: 'Which sentence is clearest for a team that uses English as a second language?',
        o: [
          '“Let’s circle back and touch base on the ballpark numbers.”',
          '“We need to push back the go-live a tad.”',
          '“Please send your cost estimate by Monday 22 February.”',
          '“Shoot me the numbers whenever, no biggie.”'
        ],
        a: 2,
        why: 'Plain words, one idea, an exact date with the month spelled out. The others are full of idioms and slang.'
      },
      {
        q: 'Why is “03/04/2027” risky in an international team?',
        o: [
          'It uses too many numbers',
          'Some read it as 3 April, others as 4 March',
          'Years should never be written with four digits',
          'It is fine — everyone reads it the same way'
        ],
        a: 1,
        why: 'Day-first and month-first formats are both common. Write “Wed 3 March 2027” instead.'
      },
      {
        q: 'You explained a plan. What is the best way to check understanding?',
        o: [
          'Ask “Is that clear?”',
          'Ask “Any questions?” and move on after a second',
          'Ask an open question: “What will you do first?”',
          'Repeat the plan louder and faster'
        ],
        a: 2,
        why: 'Closed questions usually get “yes”. An open question shows what was actually understood, so mistakes are caught early.'
      },
      {
        q: 'Which statement fits a healthy <b>mindset</b> in a shared-language team?',
        o: [
          'A strong accent means weaker skills',
          'Only non-native speakers need to change how they speak',
          'Judge the idea, not the grammar; native speakers often need to adapt the most',
          'Translation tools should be banned at work'
        ],
        a: 2,
        why: 'Fluency is not competence. Clear English is a shared job, and translation tools are useful if key terms are checked.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this message for a team in Japan, India and Brazil: <i>“Hi all — quick heads-up, we’re gonna punt the demo to next week-ish since the build is a bit wonky. Let’s regroup Tuesday and hash out the game plan.”</i>',
      hint: 'Remove idioms and slang, use short sentences with one idea each, give exact dates with weekdays, and say clearly what you need from people.',
      solution: [
        '# Model answer',
        'Hello team,',
        '',
        'We will move the demo from Thu 4 March to Thu 11 March.',
        'Reason: the build has errors that we must fix first.',
        '',
        'We will plan the next steps in a call on Tue 9 March,',
        '09:00 Brazil time / 17:30 India time / 21:00 Japan time.',
        'If you cannot join, please send your questions by Mon 8 March.',
        'I will share a written summary after the call.',
        '',
        'Thank you,',
        'Tom',
        '',
        '# What changed',
        '- No idioms: heads-up, punt, -ish, wonky, regroup, hash out, game plan',
        '- Short sentences, exact dates with weekdays, times for each location',
        '- A clear ask and a written follow-up'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'cross-cultural-conflict': {
    quiz: [
      {
        q: 'On Erin Meyer’s <b>disagreeing scale</b>, why can the same person seem “blunt” to one colleague and “careful” to another?',
        o: [
          'Because they change their personality every day',
          'Because positions on the scale are relative to the viewer',
          'Because the scale only applies to managers',
          'Because written and spoken words are scored differently'
        ],
        a: 1,
        why: 'How direct someone seems depends on where the viewer sits on the scale. Same words, different reading.'
      },
      {
        q: 'Which is an early <b>signal</b> of hidden conflict?',
        o: [
          'A colleague’s replies get shorter and shorter, ending with “fine”',
          'A colleague asks many detailed questions',
          'A colleague suggests a different design in the review',
          'A colleague takes a planned day off'
        ],
        a: 0,
        why: 'Quiet conflict often shows as withdrawal: silence, shorter replies, camera off, “fine”. Asking questions or suggesting alternatives is healthy engagement.'
      },
      {
        q: 'A colleague raised a concern about you through their manager instead of telling you. What is the best reading?',
        o: [
          'They are being disloyal and should be reported',
          'For many people this is a safe, respectful route — reach out privately and listen',
          'Ignore it; managers will sort it out',
          'Reply in the team channel so everyone sees your side'
        ],
        a: 1,
        why: 'In many cultures going through a manager avoids open confrontation. Treat it as information, then repair 1:1.'
      },
      {
        q: 'Which opening describes <b>behaviour + impact</b> rather than character?',
        o: [
          '“You are too sensitive about reviews.”',
          '“You always take things personally.”',
          '“In Tuesday’s review my comment was public and blunt. It may have felt like criticism in front of everyone.”',
          '“People from your office never accept feedback.”'
        ],
        a: 2,
        why: 'A specific action and its possible effect invites a conversation. Labels and generalisations make people defend themselves.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a cross-site planning call, Carlos (very direct) says to Mei: “That estimate makes no sense.” Mei says nothing for the rest of the call, and the next day she sends only one-word replies. You are the team lead. What do you do this week?',
      hint: 'Use the 4-step path: private first, behaviour + impact, ask their view, agree a norm. Think about both people, not just one.',
      solution: [
        '# Model answer',
        '1. Private first',
        '   - Short 1:1 with Mei: “How did the planning call feel to you?”',
        '   - Listen; ask what would help. Don’t defend or explain yet.',
        '2. Behaviour + impact with Carlos (also 1:1)',
        '   - “In the call you said the estimate ‘makes no sense’ in front of',
        '     everyone. Mei went quiet after that and we lost her input.”',
        '   - Ask his view: he may have meant “let’s check the numbers”.',
        '3. Bring them together (if both agree)',
        '   - Carlos explains what he meant; Mei explains her estimate.',
        '4. Agree a team norm and write it down',
        '   - Challenge the number, not the person: “What is this based on?”',
        '   - Big concerns: a short call before the group meeting',
        '   - Anyone can ask: “Please be more direct” / “Please soften this”',
        '5. Watch the signals next week (replies, voice in calls)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
