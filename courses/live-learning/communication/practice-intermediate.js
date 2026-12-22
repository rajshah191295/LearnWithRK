/* Communication & Influence track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'persuasion': {
    quiz: [
      {
        q: 'In Aristotle’s three appeals, what is <b>ethos</b>?',
        o: ['The logic and evidence', 'The speaker’s credibility', 'The audience’s feelings', 'The length of the argument'],
        a: 1,
        why: 'Ethos is why people should trust you: experience, track record, honesty. Logos is evidence; pathos is feelings and values.'
      },
      {
        q: 'Which use of a Cialdini principle is <b>honest</b>?',
        o: [
          '“Only 2 seats left!” when there are plenty',
          '“Everyone is switching” with no data behind it',
          'Offering a small, time-boxed pilot before a big commitment',
          'Name-dropping an expert who never endorsed you'
        ],
        a: 2,
        why: 'A small pilot uses commitment honestly: a real, low-risk first step. The others are fake scarcity, fake social proof and borrowed authority.'
      },
      {
        q: 'Which question is part of the <b>integrity test</b>?',
        o: [
          'Will this get a yes as fast as possible?',
          'Would I be happy if they saw exactly how I made my case?',
          'Can I avoid mentioning the costs?',
          'Is my argument longer than theirs?'
        ],
        a: 1,
        why: 'If you would not want them to see your method, it is likely manipulation. Also ask: is every claim true, and is it good for them too?'
      },
      {
        q: 'A pitch is full of numbers but the listener stays unmoved. What is most likely missing?',
        o: ['More data', 'Pathos: why it matters to them', 'A longer slide deck', 'A stronger tone of voice'],
        a: 1,
        why: 'Evidence alone often doesn’t move people. Connect it to what they care about, such as fewer outages or happier customers.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want your team to adopt a weekly 30-minute demo meeting. Your manager is busy and sceptical about “more meetings”. Write the three or four sentences you would say, using ethos, logos and pathos honestly, and suggest a low-risk first step.',
      hint: 'Why should they trust you on this? What evidence do you have? What does your manager care about? What small commitment could you ask for instead of a permanent change?',
      solution: '# Model answer\nEthos: “I’ve run demos in my last two teams.”\nLogos: “Last month 3 features came back for rework\n  because stakeholders saw them too late.”\nPathos: “A demo lets the team show its work\n  and catch problems before release week.”\nAsk: “Can we try it for 4 weeks?\n  I’ll organise it and we drop it if it doesn’t help.”\n- Every claim is true and checkable\n- No fake urgency',
      lang: 'notes'
    }
  },

  'presenting': {
    quiz: [
      {
        q: 'Why do slides full of text often hurt a talk?',
        o: [
          'Projectors can’t show small fonts',
          'People read the slide instead of listening, so attention splits',
          'Text makes the talk too short',
          'Audiences prefer no slides at all'
        ],
        a: 1,
        why: 'Most people can’t read dense text and listen at the same time. One idea per slide keeps attention on you and your message.'
      },
      {
        q: 'Which slide title is best?',
        o: ['Q3 update', 'Checkout metrics', 'Checkout errors fell 40%', 'Slide 4'],
        a: 2,
        why: 'A title that states the message as a sentence tells the audience the point even if they only glance at it.'
      },
      {
        q: 'Your 10-minute talk runs 13 minutes in rehearsal. What should you do?',
        o: [
          'Speak faster on the day',
          'Cut content: remove the weakest point or move details to backup',
          'Skip the opening',
          'Ask for more time at the start of the talk'
        ],
        a: 1,
        why: 'Cut content, not speed. Rushing makes the talk harder to follow; a tighter talk is usually better anyway.'
      },
      {
        q: 'What makes a strong close?',
        o: [
          '“That’s all, any questions?”',
          'A new, interesting point you didn’t have time for',
          'A short recap plus one clear ask with a date',
          'Thanking everyone for a long time'
        ],
        a: 2,
        why: 'People remember the end. A recap and one clear ask tell them exactly what you need.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 5 minutes at the monthly all-hands to share that your team cut page load time from 4 seconds to 2 seconds, and you want two more engineers next quarter to do the same for search. Sketch your talk: opening line, three points, close, and the slide titles.',
      hint: 'Open with why it matters to the audience. Make each slide title a sentence. Plan minutes per part so they add up to 5. End with one clear ask.',
      solution: '# Model answer (5 min)\nOpening (0.5 min): “Our pages now load in half the time.”\nPoint 1 (1.5 min): “Load time fell from 4 s to 2 s”\nPoint 2 (1.5 min): “Faster pages kept more shoppers”\nPoint 3 (1 min): “Search is next, with the same fix”\nClose (0.5 min): “Can we add 2 engineers in Q2 for search?”\n- One number or picture per slide\n- Rehearse out loud twice with a timer',
      lang: 'notes'
    }
  },

  'writing-clearly': {
    quiz: [
      {
        q: 'Which subject line is clearest?',
        o: ['Update', 'Quick question', 'Decision by Thu: logging vendor A or B?', 'Hi Ken'],
        a: 2,
        why: 'It says the topic, what you need (a decision) and the deadline, before the email is even opened.'
      },
      {
        q: 'Where should the request go in an email asking for a decision?',
        o: ['At the end, after all the background', 'In the first line or two', 'In the subject only', 'In an attachment'],
        a: 1,
        why: 'Lead with the ask (“bottom line up front”). Busy readers often only read the first lines.'
      },
      {
        q: 'Ninety-two words at about 200 words a minute take roughly how long to read?',
        o: ['About 5 seconds', 'About 28 seconds', 'About 2 minutes', 'About 5 minutes'],
        a: 1,
        why: '92 ÷ 200 × 60 ≈ 28 seconds. Cutting to 52 words brings it to about 16 seconds.'
      },
      {
        q: 'You need two unrelated decisions from the same person. What is usually best?',
        o: [
          'One long email covering both',
          'Two short emails, one topic each, with clear subjects',
          'A phone call with no written follow-up',
          'Wait until you have five topics, then send one email'
        ],
        a: 1,
        why: 'One topic per email keeps each request easy to answer, search and forward.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this email so a busy reader can act in 30 seconds:<br>“Subject: Meeting<br>Hi all, so we had a chat about the release and there are a few things. QA found some issues, which we are looking at, and also marketing wanted to know about the date. We think it might need to move, maybe to the 14th, but we are not sure. Let me know your thoughts, and also can someone from QA confirm by tomorrow whether the blocker is fixed. Thanks.”',
      hint: 'What is the real ask, and who must do it by when? Put that in the subject and first line. Then the reason in one or two short sentences, and the next step.',
      solution: '# Model answer\nSubject: QA please confirm by Wed noon: is the release blocker fixed?\n\nHi QA team,\nCould you confirm by Wednesday 12:00 whether the\nlogin blocker is fixed?\n\nIf it is not, we will move the release to the 14th.\n\nNext step: I’ll confirm the date to marketing on\nWednesday afternoon.\n- One ask, one owner, one deadline\n- From about 75 words to about 45',
      lang: 'notes'
    }
  }
});
