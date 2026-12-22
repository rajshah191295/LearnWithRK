/* Decision Making track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cognitive-biases': {
    quiz: [
      {
        q: 'Which statement about <b>System 1</b> thinking is most accurate?',
        o: [
          'It is always wrong and should be switched off',
          'It is fast and usually right, but errs in predictable ways',
          'It is slow and careful',
          'It is only used by experts'
        ],
        a: 1,
        why: 'System 1 runs most of the day and works well. Biases are the places where its shortcuts misfire in a consistent direction.'
      },
      {
        q: 'Before a planning meeting, a manager says “this should take about a week”. Everyone’s estimates then cluster near a week. Which bias is this?',
        o: ['Availability', 'Confirmation bias', 'Anchoring', 'Survivorship'],
        a: 2,
        why: 'The first number spoken became an anchor. Private estimates written before discussion reduce the pull.'
      },
      {
        q: 'You want to hire a candidate you liked in the first five minutes. What is the best guard against <b>confirmation bias</b>?',
        o: [
          'Re-read the parts of the interview you liked',
          'Ask: “what evidence would show this is the wrong hire?” and look for it',
          'Decide quickly before doubts appear',
          'Ask a friend who likes the same candidate'
        ],
        a: 1,
        why: 'Confirmation bias means seeking agreeing evidence. Deliberately looking for disconfirming evidence balances it.'
      },
      {
        q: 'After a news story about a plane crash, many people feel flying is riskier than driving. What corrects this <b>availability</b> effect?',
        o: [
          'Reading more crash stories',
          'Trusting your gut feeling',
          'Comparing the base rates: deaths per distance travelled',
          'Avoiding the topic'
        ],
        a: 2,
        why: 'Vivid events feel common. The base rate (how often it really happens) shows the real risk.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must choose between two analytics tools. The sales rep of Tool A gave a great demo yesterday and mentioned that “most teams finish setup in 2 days”. Last month a friend had a bad outage with Tool B. You must recommend one by Friday. Which biases could be at work, and what will you do about each?',
      hint: 'Look for a number someone gave you first, a favourite you already have, and a vivid story. One fix per bias.',
      solution: '# Model answer\n- Anchoring: “2 days setup” came from the seller\n  → estimate setup from our own past projects first\n- Confirmation: we already like Tool A after the demo\n  → list what would make Tool A the wrong choice; check it\n- Availability: one friend’s outage with Tool B\n  → ask for uptime data / references for both tools\n- It is a big choice → use a short checklist\n  and get a second opinion before Friday',
      lang: 'notes'
    }
  },

  'first-principles': {
    quiz: [
      {
        q: 'What is the core idea of <b>first-principles thinking</b>?',
        o: [
          'Copy what successful companies do',
          'Break a problem down to basic truths, then rebuild a solution from them',
          'Always pick the first idea',
          'Follow the most senior person’s view'
        ],
        a: 1,
        why: 'You strip away assumptions and habits, keep only what is true, and build up again from there.'
      },
      {
        q: 'Which is a <b>goal</b> rather than a solution?',
        o: [
          '“We need a new CRM system”',
          '“We need to hire two more people”',
          '“Customers should get a reply within one day”',
          '“We need a bigger office”'
        ],
        a: 2,
        why: 'A goal describes the outcome. The other three are solutions; each is only one way to reach some goal.'
      },
      {
        q: 'In the lesson, what showed the “bigger office” assumptions were wrong?',
        o: [
          'Ken’s opinion',
          'What other companies did',
          'The badge log: on average 19 of 40 people were in, and the busiest day fit the desks',
          'A survey of favourite office locations'
        ],
        a: 2,
        why: 'First principles relies on checkable facts. The data showed the real problem was meeting space on Tuesdays.'
      },
      {
        q: 'When is reasoning <b>by analogy</b> usually the better choice?',
        o: [
          'For big, stuck, expensive problems',
          'For small, routine or easily reversed choices where a proven pattern works',
          'Never',
          'Whenever data is available'
        ],
        a: 1,
        why: 'First principles takes time. For everyday choices, copying a proven pattern is fast and good enough.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager says: “Our support team is overloaded. We need to hire three more agents.” Apply first-principles thinking. Write the goal, three assumptions to check, the data you would look at, and two other options.',
      hint: 'Rewrite “hire three agents” as an outcome. Then ask what must be true for hiring to be the only answer.',
      solution: '# Model answer\n- Goal: customers get a good answer within 1 day\n- Assumptions to check:\n  - Ticket volume really grew\n  - Each ticket needs a person\n  - Agents spend their time on tickets\n- Data: tickets per week, top 10 reasons,\n  time per ticket, repeat tickets\n- Other options:\n  - Fix the top cause (e.g. a confusing bill)\n  - Help-centre article for the top questions\n- Then compare cost and effect with hiring',
      lang: 'notes'
    }
  },

  'checking-arguments': {
    quiz: [
      {
        q: '“Sales rose 12% after we switched tools, so the tool works.” What should you ask first?',
        o: [
          'Who chose the tool?',
          'How did similar teams that did not switch do in the same period?',
          'Is the tool popular?',
          'How much did it cost?'
        ],
        a: 1,
        why: 'Without a baseline you can’t tell the tool’s effect from the season or other changes. Correlation is not causation.'
      },
      {
        q: '“You can’t trust Sam’s budget numbers, he’s new here.” Which fallacy is this?',
        o: ['Straw man', 'Ad hominem', 'False dilemma', 'Hasty generalisation'],
        a: 1,
        why: 'It attacks the person, not the numbers. Check the numbers themselves.'
      },
      {
        q: '“Either we launch this month or we lose the market forever.” What is wrong with this?',
        o: [
          'It is an appeal to popularity',
          'It offers only two options when others exist (false dilemma)',
          'It uses too much data',
          'Nothing; it is a strong argument'
        ],
        a: 1,
        why: 'There are usually more options: a smaller launch, a pilot, a later date with a better product.'
      },
      {
        q: 'What does it mean to <b>steelman</b> an argument?',
        o: [
          'Make it sound stronger than it is to win',
          'Restate the other side’s best version before you respond',
          'Refuse to change your mind',
          'Attack the weakest point'
        ],
        a: 1,
        why: 'Steelmanning shows you understood, keeps the talk respectful, and tests your view against the strongest case.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a meeting, a colleague says: “We should cut the training budget. Last year we spent a lot on training and staff turnover still went up. Anyway, everyone else is cutting training, and the people who complain about this are always negative.” Break it down: claim, evidence, reasoning, any fallacies, and one fair question you would ask.',
      hint: 'Find the sentence that is the claim. Which parts are evidence, and which attack people or lean on “everyone”?',
      solution: '# Model answer\n- Claim: cut the training budget\n- Evidence: high training spend, turnover still rose\n- Reasoning: training does not reduce turnover\n  → weak: no baseline; turnover may have risen\n    even more without training\n- Fallacies:\n  - “everyone else is cutting” = appeal to popularity\n  - “complainers are always negative” = ad hominem\n- Fair question:\n  “How did turnover compare for people who did\n   and didn’t take training?”',
      lang: 'notes'
    }
  }
});
