/* Emotional Intelligence track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-eq': {
    quiz: [
      {
        q: 'Which list matches Goleman’s five parts of emotional intelligence?',
        o: [
          'IQ, memory, focus, empathy, charisma',
          'Self-awareness, self-regulation, motivation, empathy, social skills',
          'Listening, speaking, reading, writing, presenting',
          'Optimism, humour, patience, kindness, honesty'
        ],
        a: 1,
        why: 'Goleman’s model: self-awareness, self-regulation, motivation, empathy and social skills. The first three face inward, the last two outward.'
      },
      {
        q: 'A colleague criticises your work in a meeting and you feel your face get hot. Which part of EQ is “noticing I feel defensive”?',
        o: ['Social skills', 'Empathy', 'Self-awareness', 'Motivation'],
        a: 2,
        why: 'Noticing what you feel, and why, is self-awareness. Choosing how to respond next is self-regulation.'
      },
      {
        q: 'Which statement about emotional intelligence is TRUE?',
        o: [
          'It is a fixed trait you are born with',
          'It means always being nice and never disagreeing',
          'Its parts are skills that can grow with practice',
          'It only matters for managers'
        ],
        a: 2,
        why: 'EQ is a set of skills. Practice, feedback and reflection help them grow. It includes honest, calm disagreement — not just being pleasant.'
      },
      {
        q: 'Sensing that a teammate’s sharp words come from worry about a client is an example of…',
        o: ['Empathy', 'Self-regulation', 'Motivation', 'Self-awareness'],
        a: 0,
        why: 'Empathy is sensing what others feel and need — here, the worry behind the words.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a project review your manager says, in front of the team: “These numbers look wrong. Did you even test this?” You feel your stomach tighten. Walk through Goleman’s five parts: write one sentence for what you would notice, do or say at each part.',
      hint: 'Inward first (what do I feel? how do I pause? what is my goal?), then outward (what might the manager feel? how do I turn this into a joint next step?).',
      solution: '1 Self-awareness: “I feel embarrassed and defensive; my stomach is tight.”\n2 Self-regulation: one slow breath; no excuses yet.\n3 Motivation: my goal is correct numbers for the client, not winning.\n4 Empathy: the manager may be under pressure from the client deadline.\n5 Social skills: “Good catch — which numbers look off? I’ll recheck them today and send an update by 5.”',
      lang: 'notes'
    }
  },

  'self-awareness': {
    quiz: [
      {
        q: 'Which is the MOST precise name for a feeling?',
        o: ['Bad', 'Not great', 'Let down', 'Upset'],
        a: 2,
        why: '“Let down” is specific: it points to a missed expectation, which tells you what to look at. “Bad” or “not great” give you no clue.'
      },
      {
        q: 'In the chain “event → story → feeling → urge”, which link is often the easiest to change?',
        o: ['The event', 'The story you tell about it', 'Your heart rate', 'The other person'],
        a: 1,
        why: 'You often cannot change the event or other people, but you can check the story: “What else could this mean?”'
      },
      {
        q: 'Why notice body signals such as a tight jaw or a fast heart?',
        o: [
          'They prove you are ill',
          'They often appear before you can name the feeling, so they are early clues',
          'They tell you exactly which emotion you feel',
          'They should be ignored at work'
        ],
        a: 1,
        why: 'The body often reacts first. A body signal is a cue to pause and ask “What am I feeling?” (Persistent physical symptoms are a reason to see a doctor.)'
      },
      {
        q: 'Leo’s emotion log shows 3 of 5 strong feelings came after 16:00. What is a sensible next step?',
        o: [
          'Stop reading email forever',
          'Ignore it: patterns are random',
          'Check for tiredness or hunger late in the day and plan breaks or a snack',
          'Blame his manager'
        ],
        a: 2,
        why: 'A pattern points to a cause you can test: late-afternoon tiredness or hunger. Small changes, like a break or a snack, are easy experiments.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> Today, set three check-ins (for example 11:00, 15:00 and 18:00). At each one, write a log line: time · what happened · body signal · the most precise feeling word you can find · intensity 1–10. Then write one pattern you notice and one story you could check.',
      hint: 'Go past “fine”, “stressed” or “bad”: try words like impatient, proud, let down, anxious, relieved, irritated. For the story, ask “What am I telling myself about this?”',
      solution: '11:00 · code review comments · tight jaw · irritated · 5\n15:00 · demo went well · light chest · proud · 6\n18:00 · late request from client · tense stomach · overloaded · 7\nPattern: my strongest feelings come late in the day, when I am tired.\nStory to check: “The client doesn’t respect my time” → maybe they have a deadline too; ask what is truly urgent.',
      lang: 'notes'
    }
  },

  'self-regulation': {
    quiz: [
      {
        q: 'What is the main difference between reappraisal and suppression?',
        o: [
          'There is no difference',
          'Reappraisal changes how you see the event, so the feeling changes; suppression only hides it',
          'Suppression is healthier because nobody sees the emotion',
          'Reappraisal means pretending you are happy'
        ],
        a: 1,
        why: 'Reappraisal changes the interpretation and so the feeling itself. Suppression hides the outward sign, but the stress often stays inside.'
      },
      {
        q: 'You get an angry email late in the evening. What is the best first move?',
        o: [
          'Reply at once so they know you are right',
          'Forward it to the whole team',
          'Pause: draft a reply if you like, but send it after a break',
          'Delete it and never answer'
        ],
        a: 2,
        why: 'Widen the gap between trigger and response. Drafting is fine; sending later, with a calmer head, usually gives a better result.'
      },
      {
        q: 'What does HALT stand for?',
        o: [
          'Hurry, Act, Listen, Talk',
          'Hungry, Angry, Lonely, Tired',
          'Happy, Anxious, Loud, Tense',
          'Hold, Ask, Learn, Thank'
        ],
        a: 1,
        why: 'Hungry, angry, lonely, tired: states that make reactions sharper. If one applies, wait before big replies or decisions.'
      },
      {
        q: 'Which reply names the feeling calmly and makes a request?',
        o: [
          '“You always blame me. Typical.”',
          '“Fine. Whatever.”',
          '“When I read ‘again’, I felt blamed. Could you ask in the thread first?”',
          '“I’m not upset at all.”'
        ],
        a: 2,
        why: 'It names the trigger and the feeling without attacking, then makes a clear, specific request.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Five minutes before a client call, a colleague messages: “Your slides are a mess, I had to fix them again.” You feel a surge of anger (8/10). Write: your pause, two reappraisal questions with answers, the reply you send now, and what you say in a calm 1:1 later.',
      hint: 'Pause first (breath, don’t send). Ask “What else could this mean?” and “Will this matter in a week?”. Reply for the goal (a good client call), and save the feelings for later, using “When…, I felt…, could you…?”.',
      solution: 'Pause: one slow breath out; I draft nothing yet.\nReappraise 1: What else could this mean? → They are nervous about the client too.\nReappraise 2: Will this matter in a week? → Only the call going well will.\nReply now: “Thanks for fixing them. Anything I should know before we start?”\nLater 1:1: “When I read ‘a mess… again’, I felt embarrassed. Next time, could you tell me what to change before the call?”',
      lang: 'notes'
    }
  }
});
