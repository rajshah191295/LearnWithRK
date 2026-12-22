/* Mindfulness & Wellbeing track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * General education, not medical advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mindfulness-practice': {
    quiz: [
      {
        q: 'In a mindfulness practice, what is the main skill you are training?',
        o: [
          'Keeping the mind completely empty',
          'Noticing when attention has wandered and bringing it back',
          'Breathing as slowly as possible',
          'Stopping all thoughts by force'
        ],
        a: 1,
        why: 'Minds wander. Noticing and returning, again and again, is the practice: each return is one rep.'
      },
      {
        q: 'During a 5-minute sit, your mind wanders 6 times and you come back each time. How did it go?',
        o: [
          'Badly: you should try again until it wanders less',
          'Well: that was 6 reps of noticing and returning',
          'It does not count unless you stay focused for 5 minutes',
          'You should switch to a longer session'
        ],
        a: 1,
        why: 'A busy session is good training. What matters is that you noticed and came back.'
      },
      {
        q: 'Mid-practice you think “I’m terrible at this.” What is the most helpful response?',
        o: [
          'Stop, because it clearly isn’t working',
          'Argue with the thought until it goes away',
          'Label it (“judging”) and gently return to the anchor',
          'Try harder to concentrate'
        ],
        a: 2,
        why: 'It is just another thought. Label it kindly and return, without scolding yourself.'
      },
      {
        q: 'A practice brings up strong distress or panic. What should you do?',
        o: [
          'Push through: discomfort means it is working',
          'Stop, ground yourself (open eyes, feel your feet), and seek support from a qualified professional if it continues',
          'Do a longer session tomorrow',
          'Hold your breath until it passes'
        ],
        a: 1,
        why: 'Mindfulness is not right for everyone at every time. Stop, ground yourself, and get support when needed. This lesson is general education, not medical advice.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> do one 5-minute practice today. Before you start, write your set-up (when, where, anchor). Afterwards, write how many times you noticed your mind wander, and one thing you will keep or change tomorrow.',
      hint: 'Pick a time linked to something you already do (e.g. after morning coffee). Count “returns”, not “failures”.',
      solution: '# Model answer\nSet-up\n- When: after morning coffee, 8:10\n- Where: kitchen chair, phone on silent\n- Anchor: breath at the belly\n\nAfter\n- Noticed wandering about 7 times = 7 reps\n- Mostly work thoughts, labelled “planning”\n- Once thought “I’m bad at this”: labelled “judging”\n\nTomorrow\n- Keep: same time and place\n- Change: put a timer on so I stop checking the clock',
      lang: 'notes'
    }
  },
  'reframing-thoughts': {
    quiz: [
      {
        q: 'In the ABC model, what sits between the event (A) and the feeling (C)?',
        o: ['Another event', 'The belief or thought about the event (B)', 'Your body’s reaction', 'Other people’s opinions'],
        a: 1,
        why: 'The thought about the event shapes much of how we feel and act, which is why it is worth checking.'
      },
      {
        q: 'A colleague doesn’t reply to your message for a day and you think “They’re annoyed with me.” Which thinking trap is this?',
        o: ['All-or-nothing thinking', 'Mind-reading', 'Labelling', 'Should statements'],
        a: 1,
        why: 'Mind-reading means assuming you know what someone else thinks, without evidence.'
      },
      {
        q: 'Which is the best example of a <b>balanced</b> thought?',
        o: [
          '“Everything will definitely be perfect.”',
          '“I always mess up presentations.”',
          '“I’m nervous, and I’ve prepared. Some parts may wobble; I can recover.”',
          '“It doesn’t matter at all.”'
        ],
        a: 2,
        why: 'A balanced thought fits the evidence, including the uncomfortable parts. Forced positivity rarely feels believable.'
      },
      {
        q: 'When is a self-help thought record <b>not</b> enough on its own?',
        o: [
          'When you feel a bit nervous before a meeting',
          'When low or anxious mood lasts most days for weeks, or there are thoughts of self-harm',
          'When the thought is about work',
          'When you feel better after re-rating'
        ],
        a: 1,
        why: 'Then talk to a doctor or mental health professional; for thoughts of self-harm, get help now (crisis line or emergency services).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You sent a proposal to your team lead two days ago and haven’t heard back. Your thought: “They hated it. I’m not good enough for this role.” Write a short thought record: feeling (0–100), thinking traps, evidence for and against, a balanced thought, a re-rating and one helpful action.',
      hint: 'Look for jumping to the worst case and guessing what others think. What else could explain the silence?',
      solution: '# Model answer\n- Feeling: anxious, 75/100\n- Traps: mind-reading, catastrophising, labelling (“not good enough”)\n- For: no reply for 2 days\n- Against: the lead is travelling this week; my last two proposals got good feedback; silence often means busy\n- Balanced: “They’re probably busy. If they have concerns, I’ll hear them and improve it.”\n- Re-rate: 40/100\n- Action: send a short, friendly nudge: “Any thoughts on the proposal? Happy to walk you through it.”',
      lang: 'notes'
    }
  },
  'movement-energy': {
    quiz: [
      {
        q: 'What does the WHO (2020) suggest for adults’ weekly aerobic activity?',
        o: [
          '30–60 minutes of moderate activity',
          '150–300 minutes of moderate activity (or 75–150 vigorous)',
          '1,000 minutes of vigorous activity',
          'Only activity done in 30-minute blocks counts'
        ],
        a: 1,
        why: 'The WHO suggests 150–300 minutes moderate (or 75–150 vigorous) per week, plus muscle strengthening on 2+ days, and says every bit counts.'
      },
      {
        q: 'Using the talk test, “moderate” intensity means:',
        o: ['You could sing', 'You can talk, but not sing', 'You can only say a few words', 'You cannot speak at all'],
        a: 1,
        why: 'Light: you could sing. Moderate: you can talk but not sing. Vigorous: only a few words between breaths.'
      },
      {
        q: 'You have long desk days. Which habit best fits the “movement snacks” idea?',
        o: [
          'One long gym session on Sunday only',
          'Move for 2–5 minutes roughly every 30–60 minutes',
          'Skip lunch to walk for an hour',
          'Stand still at your desk all day instead of sitting'
        ],
        a: 1,
        why: 'Short, frequent breaks reduce long sitting and often lift energy. They add up across the day.'
      },
      {
        q: 'A colleague who has been inactive for years and has a heart condition wants to start running. Best advice?',
        o: [
          'Start with a 10 km run to build discipline',
          'Check with a doctor first, then build up gradually, e.g. walking',
          'Only exercise through pain',
          'Wait until they feel fully fit'
        ],
        a: 1,
        why: 'With a health condition, ask a doctor first, then start small and build up. Stop if there is chest pain or faintness.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> plan one realistic week of movement. List minutes of moderate activity for each day (aim for at least 150 in total), mark 2 strength days, and add two movement snacks to your workday. Check the total.',
      hint: 'Start from what you already do (commute, lunch). Short walks count. Keep one or two rest days if you like.',
      solution: '# Model answer\nModerate minutes\n  Mon 20 · Tue 30 · Wed 20 · Thu 30\n  Fri 20 · Sat 45 · Sun 0 = 165 min ✓\n\nStrength (10–15 min, at home)\n- Tue: squats, wall push-ups\n- Sat: band rows, lunges\n\nMovement snacks at work\n- Stand and stretch at the top of each hour\n- 10-min walk after lunch\n\nCheck: 20+30+20+30+20+45+0 = 165 (within 150–300)',
      lang: 'notes'
    }
  }
});
