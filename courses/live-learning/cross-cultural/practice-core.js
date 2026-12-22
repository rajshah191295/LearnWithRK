/* Cross-Cultural Collaboration track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'culture-dimensions': {
    quiz: [
      {
        q: 'What does <b>power distance</b> describe in Hofstede’s model?',
        o: [
          'How far apart a team’s offices are',
          'How much people accept that power is shared unequally',
          'How long people stay in one company',
          'How strongly people want to win'
        ],
        a: 1,
        why: 'Power distance is about hierarchy: how people relate to bosses, titles and rank, and who speaks up.'
      },
      {
        q: 'Ravi finds Mia indirect; Aiko finds Mia direct. What does this show?',
        o: [
          'Mia changes her style for each person',
          'One of them misunderstood Mia',
          'Positions on a culture scale are relative to your own',
          'The Culture Map does not work for teams'
        ],
        a: 2,
        why: 'Erin Meyer calls this cultural relativity: what matters is the gap between your style and theirs.'
      },
      {
        q: 'A country scores high on a dimension. What can you safely say about one person from that country?',
        o: [
          'They will certainly behave that way',
          'Very little on its own: scores are group averages and people vary a lot',
          'They will score exactly the national average',
          'They will be the opposite, to stand out'
        ],
        a: 1,
        why: 'The curves overlap: many individuals sit far from their group’s average. Use the score as a first guess, then ask.'
      },
      {
        q: 'Which is <b>not</b> one of Erin Meyer’s 8 Culture Map scales?',
        o: ['Evaluating', 'Scheduling', 'Budgeting', 'Trusting'],
        a: 2,
        why: 'The 8 scales are communicating, evaluating, persuading, leading, deciding, trusting, disagreeing and scheduling.'
      }
    ],
    tryit: {
      task: '<b>Map yourself.</b> Pick three of Erin Meyer’s scales (for example communicating, evaluating, scheduling). Put yourself on each from 0 to 10, then put one colleague from another culture on the same scales. Where is the biggest gap, and what is one question you could ask them about it?',
      hint: 'Use real moments: how you wrote your last update, how you gave your last criticism, how you treat a meeting start time. Write a question that is open and curious, not a judgement.',
      solution: '# Model answer\nMe: communicating 3, evaluating 2, scheduling 2\nKenta (colleague): communicating 7, evaluating 7, scheduling 4\nBiggest gap: evaluating (2 vs 7)\n- I may sound harsh in code reviews; he may sound vague to me.\nQuestion for him:\n- “When something in my work needs fixing, how would you like me to tell you?”\nReminder: this is my guess about one person, not a rule about a country.',
      lang: 'notes'
    }
  },

  'high-low-context': {
    quiz: [
      {
        q: 'In a <b>low-context</b> style, where is most of the meaning?',
        o: ['In tone and silence', 'In the words themselves', 'In shared history', 'In body language only'],
        a: 1,
        why: 'Low-context communicators aim to be precise and explicit, and they often repeat key points and confirm them in writing.'
      },
      {
        q: 'A teammate says a deadline “may be a little difficult”. What is the best next step?',
        o: [
          'Treat it as a yes and move on',
          'Ask in front of the whole team whether they can do it or not',
          'Follow up one to one with an open question about what makes it hard',
          'Escalate to their manager right away'
        ],
        a: 2,
        why: 'In high-context speech this often means no. A private, open question makes it easy to share the real problem.'
      },
      {
        q: 'What does <b>空気を読む</b> (kuuki wo yomu) mean?',
        o: ['Write things down', 'Read the air: sense what is meant without being told', 'Speak first in meetings', 'Ask for a written agenda'],
        a: 1,
        why: 'It is the Japanese phrase for noticing unspoken feelings and meaning, a key high-context skill.'
      },
      {
        q: 'Which habit helps a <b>mixed</b> team most?',
        o: [
          'Everyone switches to high-context to be polite',
          'Default to low-context and send a short written recap of decisions',
          'Avoid discussing deadlines in meetings',
          'Only managers send summaries'
        ],
        a: 1,
        why: 'Mixed teams have little shared context, so plain words plus a written recap reduce misunderstandings for everyone.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a call, you ask a partner team: “Can you deliver the API by the 10th?” Their lead pauses, then says: “We will do our best… it may be a bit challenging.” Nobody else speaks. Write what you say next in the call, and the short recap you send afterwards.',
      hint: 'Do not push for a yes in front of the group. Make it safe to name the problem, and offer to talk one to one. Then confirm in writing and invite corrections.',
      solution: '# Model answer\nIn the call:\n- “Thanks — I hear it may be tight. No need to decide now.”\n- “Could we talk for 10 minutes after this call about what makes it hard?”\nOne to one: “What part is hardest? What date feels safe to you?”\nRecap email:\n- Decision: API due on the 17th (not the 10th)\n- Reason: test environment ready on the 12th\n- Owner: partner lead · check-in on the 13th\n- “Did I miss anything? Please correct me.”',
      lang: 'notes'
    }
  },

  'feedback-styles': {
    quiz: [
      {
        q: 'Which of these is a <b>downgrader</b>?',
        o: ['absolutely', 'totally', 'a little', 'strongly'],
        a: 2,
        why: 'Downgraders soften a message (“a little”, “perhaps”, “kind of”); upgraders strengthen it (“totally”, “absolutely”).'
      },
      {
        q: 'An indirect manager gives soft feedback to someone used to direct talk. What often happens?',
        o: [
          'The listener feels attacked',
          'The listener thinks the issue is minor or optional',
          'The message lands exactly as meant',
          'The listener asks for more praise'
        ],
        a: 1,
        why: 'A direct listener takes the soft words at face value, so the real strength of the message is lost.'
      },
      {
        q: 'Where should critical feedback usually be given across cultures?',
        o: ['In the team chat', 'In private, one to one', 'At the start of a big meeting', 'In a public review comment with everyone tagged'],
        a: 1,
        why: 'Public criticism risks loss of face in many cultures. Private, one-to-one feedback is the safe default.'
      },
      {
        q: 'After giving feedback, what is the best way to check it landed?',
        o: [
          'Ask “Is that OK?”',
          'Ask “What will you change first?”',
          'Assume silence means agreement',
          'Repeat the feedback louder'
        ],
        a: 1,
        why: '“Is that OK?” invites a polite yes. An open question shows what the person actually heard and plans to do.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate, Daichi, used to a more indirect style, sent a design document that misses two key requirements. It is due to the client on Thursday. Write the feedback you would give him one to one: clear about the problem, respectful in tone.',
      hint: 'Start with intent and the relationship, use one or two softeners, but keep the fact, the impact and the request clear. End with an open check question.',
      solution: '# Model answer\n- “Thanks for the draft, Daichi — the structure is easy to follow.”\n- “I want to make sure the client is happy on Thursday,\n   so I need to share one important point.”\n- Fact: “Requirements 4 and 7 (export and login) are not covered yet.”\n- Impact: “The client listed them as must-haves.”\n- Request: “Could you add them by Wednesday noon? I can review at 2 pm.”\n- Check: “What would you change first? Anything you need from me?”',
      lang: 'notes'
    }
  }
});
