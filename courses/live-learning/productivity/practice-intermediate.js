/* Productivity & Habits track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'deep-work': {
    quiz: [
      {
        q: 'Which of these is <b>deep work</b>?',
        o: [
          'Clearing your inbox',
          'Booking meeting rooms',
          'Designing the fix for a hard bug with notifications off',
          'Replying to chat messages within a minute'
        ],
        a: 2,
        why: 'Deep work is hard, focused thinking with no distractions. The others are shallow work: needed, but easy and easy to interrupt.'
      },
      {
        q: 'Why can a 2-minute interruption cost much more than 2 minutes?',
        o: [
          'Because messages are always long',
          'Because it takes extra time to get your focus back (attention residue)',
          'Because the computer slows down',
          'It doesn’t: 2 minutes is 2 minutes'
        ],
        a: 1,
        why: 'After a switch, part of your attention stays on the interruption. Getting back to full focus takes time, so many small pings can eat a morning.'
      },
      {
        q: 'What makes a good focus block?',
        o: [
          'Several tasks, so you never get bored',
          'Four hours on the first day, to build the habit fast',
          'Whatever time is left after meetings',
          'One task with a clear finish line, 60–90 minutes, booked at a high-energy time'
        ],
        a: 3,
        why: 'One clear task and finish line stop you drifting; 60–90 minutes is a realistic length; booking it at your best hours protects it.'
      },
      {
        q: 'During a focus block you suddenly remember you must book a dentist. What do you do?',
        o: [
          'Book it now so you don’t forget',
          'Write it on paper and carry on',
          'End the block early',
          'Ignore it and hope you remember'
        ],
        a: 1,
        why: 'Capturing the thought on paper frees your mind without switching tasks. Handle it in your next shallow-work slot.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are a team lead. Your team says they can’t finish hard work because chat pings all day and meetings are spread across every morning. Design one change for the team and one for yourself.',
      hint: 'Think of shared focus time, agreed response times for chat, and batching. For yourself: one block, a finish line, distractions removed.',
      solution: '# Model answer\n## For the team\n- Focus hours: no meetings 9:00–11:00, Mon–Thu\n- Agree: chat replies within 2 hours, not 2 minutes\n- Real emergencies: phone call, not chat\n- Try it for 2 weeks, then review together\n## For me\n- One 90-min block at my peak, booked in the calendar\n- One task + a finish line (“draft sent to Ravi”)\n- Phone in a drawer, status “Focusing until 11:00”\n- Email and chat in two batches: 11:15 and 16:00',
      lang: 'notes'
    }
  },

  'energy-management': {
    quiz: [
      {
        q: 'What is the main idea of “manage energy, not just time”?',
        o: [
          'Work longer hours when you feel good',
          'Every hour is equal, so plan by the clock',
          'Your energy rises and falls, so when you do a task matters as much as how long',
          'Drink more coffee in the afternoon'
        ],
        a: 2,
        why: 'Time is fixed, but a fresh hour gets far more done than a tired one. Plan tasks around your energy, and renew it on purpose.'
      },
      {
        q: 'Ken’s energy peaks at 10:00–12:00 and dips at 13:00–15:00. Where should his hardest task go?',
        o: ['8:00', '10:00', '13:00', '14:00'],
        a: 1,
        why: '10:00 is in his peak. 13:00 and 14:00 are in his dip, which suits email and admin.'
      },
      {
        q: 'Which of these is a <b>real</b> break between focus blocks?',
        o: [
          'Scrolling social media at your desk',
          'Checking email “quickly”',
          'A short walk outside with some water',
          'Starting another hard task'
        ],
        a: 2,
        why: 'Real breaks refill energy: movement, water, daylight, a chat. Scrolling and email keep your mind busy and often drain it more.'
      },
      {
        q: 'You have felt exhausted every day for over a month, even after rest. What is the best step?',
        o: [
          'Just push through; it will pass',
          'Talk to a doctor or health professional',
          'Add a third coffee',
          'Plan more deep work to catch up'
        ],
        a: 1,
        why: 'Energy tips are general advice. Tiredness that lasts for weeks can have many causes, so it is worth talking to a doctor.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> Score your energy 1–5 at the start of each working hour for 3 days. Then find your peak and your dip, and re-plan tomorrow: where do your hardest task, your meetings and your email go?',
      hint: 'Average the 3 days for each hour. High score = hard work; middle = meetings and collaboration; low = email and admin. Add one real break every 60–90 minutes.',
      solution: '# Model answer (example)\n## My average scores\n- 9:00 3 · 10:00 4 · 11:00 5 · 12:00 4\n- 13:00 2 · 14:00 2 · 15:00 3 · 16:00 3\n- Peak: 11:00–12:00 · Dip: 13:00–15:00\n## Tomorrow\n- 10:30–12:00 write the proposal (hardest)\n- 15:00 team meeting (medium)\n- 13:30 email and expense claims (low)\n- Breaks: 12:00 walk + lunch, 15:45 water + stretch\n## One boost to try\n- 10-minute walk after lunch',
      lang: 'notes'
    }
  },

  'saying-no': {
    quiz: [
      {
        q: 'A colleague asks for a big favour in the corridor. What is a good <b>first</b> step?',
        o: [
          'Say yes right away to be helpful',
          'Say no right away to protect your time',
          'Pause: “Let me check my week and reply by 3 pm”',
          'Say “maybe” and decide later without telling them'
        ],
        a: 2,
        why: 'A short pause lets you check your priorities and time, and a clear reply time means they are not left waiting.'
      },
      {
        q: 'Which is the best example of a kind no?',
        o: [
          '“Sorry, I’m swamped, my cat is sick, and also the server…”',
          '“Thanks for asking! I can’t this week because of the launch, but I could review it on Thursday.”',
          '“Maybe, let’s see.”',
          '“No.”'
        ],
        a: 1,
        why: 'It has all three parts: thanks, a clear no with a short honest reason, and an alternative.'
      },
      {
        q: 'Your manager adds an 8-hour task to a full week. What is the most useful reply?',
        o: [
          '“I can’t, I’m full.”',
          'Say yes and work the weekend without telling anyone',
          '“Happy to. Which should I drop or delay to fit this in?”',
          'Say yes and quietly deliver late'
        ],
        a: 2,
        why: 'Showing the trade-off lets the manager choose with full information. It is not a refusal, and it protects quality.'
      },
      {
        q: '“I can’t build it, but I can review it” is which kind of alternative?',
        o: ['Not now', 'Not all', 'Not me', 'Not ever'],
        a: 1,
        why: '“Not all” means doing a smaller part. “Not now” offers a later date; “not me” suggests someone better placed.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is Wednesday. Your week is full with a client demo on Friday. A colleague asks you to join a 2-hour planning workshop tomorrow “just to listen”. Write your reply.',
      hint: 'Three parts: thanks, a clear no with a short honest reason, an alternative (not now / not all / not me). Answer soon.',
      solution: '# Model answer\n“Thanks for including me! I can’t join tomorrow:\nI’m preparing the client demo for Friday.\nCould you send me the notes afterwards?\nI’m happy to give feedback on Monday.”\n\n- Thanks ✓  · clear no + reason ✓\n- Alternatives: not all (read the notes)\n  and not now (feedback on Monday) ✓\n- Sent the same day, so they can plan ✓',
      lang: 'notes'
    }
  }
});
