/* Communication & Influence track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'executive-briefing': {
    quiz: [
      {
        q: 'You have two minutes with a senior leader. What should come <b>first</b>?',
        o: [
          'The project history, so they understand the context',
          'The bottom line: the news and what you need, in one sentence',
          'A list of everything the team did this month',
          'The detailed risk register'
        ],
        a: 1,
        why: 'Bottom line first. If the leader is called away after 20 seconds, they still have the point. Context and detail can follow, or go in a back-up note.'
      },
      {
        q: 'Which is the clearest <b>ask</b>?',
        o: [
          '“We could maybe use some more support at some point.”',
          '“Let me know your thoughts.”',
          '“Please approve 2 testers from Platform for 2 weeks — by Friday.”',
          '“There are several things we might need going forward.”'
        ],
        a: 2,
        why: 'A good ask is specific (what, how much, how long) and has a date. Leaders can say yes or no to it straight away.'
      },
      {
        q: 'The leader asks a question you can’t answer. What is the best reply?',
        o: [
          'Give your best guess so you sound confident',
          'Change the subject to something you do know',
          '“I don’t know yet — I’ll confirm and tell you by 3 pm.”',
          '“That’s not really my area.”'
        ],
        a: 2,
        why: 'An honest “I don’t know yet” with a specific follow-up time keeps trust. A wrong guess may drive a wrong decision.'
      },
      {
        q: 'Why send a short written follow-up after the briefing?',
        o: [
          'To prove you worked hard',
          'So both sides remember the same decision, owners and dates',
          'Because leaders never listen in meetings',
          'To add the details you forgot to say'
        ],
        a: 1,
        why: 'Spoken decisions fade and get remembered differently. A short note (“As agreed: …, next: …”) makes the decision clear and easy to forward.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your data migration is two weeks behind. The cause: the old system’s data was messier than expected (about 8% of records need manual fixing). The team can catch up one week if Finance lends one analyst for three weeks. Budget is fine. You meet your director, Ravi, in the lift — about two minutes. Write what you would say, in order.',
      hint: 'Bottom line → so what → status → risk + action → one ask with a date → next. Leave the history out.',
      solution: [
        '# Model answer (about 1 min 40 s)',
        'Bottom line: the migration is 2 weeks late. With one',
        '  analyst from Finance, I can cut that to 1 week.',
        'So what: go-live moves from 3 Jun to 10 Jun at the',
        '  earliest. No customer impact before then.',
        'Status: scope green · time red · budget green ·',
        '  quality amber (8% of records need manual fixing).',
        'Risk: more messy data in the last batch →',
        '  we are test-loading it this week to find out early.',
        'Ask: can you approve one Finance analyst for 3 weeks,',
        '  starting Monday? I need a yes by Thursday.',
        'Next: I’ll send you a one-paragraph note today and',
        '  update you on Friday.',
        '',
        '# Left out on purpose',
        '- How we found the problem (back-up note)',
        '- The full list of data issues (appendix)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'one-page-proposal': {
    quiz: [
      {
        q: 'Which is the best <b>title</b> for a one-page proposal?',
        o: [
          'Support improvements',
          'Some thoughts on customer service',
          'Approve a 4-week self-service pilot ($24,000)',
          'Proposal v3 FINAL'
        ],
        a: 2,
        why: 'The title should state the decision you want. The reader knows the ask before reading a single section.'
      },
      {
        q: 'Why include “<b>do nothing</b>” as an option?',
        o: [
          'To fill space on the page',
          'It shows the cost of not acting and that you compared real alternatives',
          'Because leaders usually choose it',
          'It is required by law'
        ],
        a: 1,
        why: '“Do nothing” is always an option. Showing what it costs (here: a 26-hour wait stays) makes the case for change clear and honest.'
      },
      {
        q: 'A tool costs $24,000 in year 1 and saves $4,800 a month. What is the payback time?',
        o: ['2 months', '5 months', '12 months', '24 months'],
        a: 1,
        why: 'Payback = cost ÷ monthly benefit = 24,000 ÷ 4,800 = 5 months.'
      },
      {
        q: 'What is the “30-second skim test”?',
        o: [
          'Counting the words on the page',
          'Asking a friend to read the whole page in 30 seconds',
          'Checking that someone who reads only the title, summary and ask could decide',
          'Timing how long it takes you to write it'
        ],
        a: 2,
        why: 'Busy readers often read only the top and the ask. If those parts alone are enough to say yes, the proposal works.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team loses about 5 hours a week each (6 people) to manual weekly reports. A reporting tool costs $3,000 setup + $6,000 a year. An hour of team time costs about $50. Write a one-page proposal outline for your manager: title, 3-line summary and the six sections (one or two lines each). Work out the yearly saving and the payback (assume 46 working weeks).',
      hint: 'Saving = people × hours × weeks × rate. Payback = year-1 cost ÷ (yearly saving ÷ 12). Make the title the decision you want.',
      solution: [
        '# Title',
        'Approve a reporting tool pilot ($9,000 in year 1)',
        '',
        '# Summary',
        'Our 6-person team spends 30 h a week on manual reports.',
        'A reporting tool can automate most of it. I ask for',
        '$9,000 and a 4-week pilot starting next month.',
        '',
        '1 Problem: 5 h/person/week on copy-paste reports;',
        '  2 errors reached clients last quarter.',
        '2 Proposal: tool for the 3 weekly reports. Owner: me.',
        '  Pilot 4 weeks, then decide on full use.',
        '3 Benefits & costs: 6 × 5 h × 46 wk × $50 = $69,000/yr.',
        '  Cost $3,000 + $6,000 = $9,000 in year 1.',
        '  Payback: 9,000 ÷ (69,000 ÷ 12) = 9,000 ÷ 5,750 ≈ 1.6 months.',
        '4 Options: A do nothing (30 h/wk stays) ·',
        '  B spreadsheet macros (cheap, fragile) · C tool ✓',
        '5 Risks: setup takes longer → start with 1 report;',
        '  data access → IT review in week 1.',
        '6 Ask: approve $9,000 by the 15th; pilot starts on the 1st,',
        '  results in 4 weeks.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'crisis-communication': {
    quiz: [
      {
        q: 'Your service is down and you don’t know why yet. When should the first message go out?',
        o: [
          'Only once you know the cause',
          'As soon as possible — within minutes, even without all the answers',
          'After the fix, so you only have to send one message',
          'Only if customers start complaining'
        ],
        a: 1,
        why: 'Silence lets rumours fill the gap. A fast first message with what you know, what you are doing and when you will update is better than a perfect late one.'
      },
      {
        q: 'Which is NOT one of the four parts of a good first message?',
        o: [
          'What happened (what we know)',
          'Who is affected',
          'Who is to blame',
          'When the next update comes'
        ],
        a: 2,
        why: 'The four parts are: what happened, who is affected, what we are doing, and when the next update comes. Blame does not help people now and is often wrong early on.'
      },
      {
        q: 'Why keep a fixed update rhythm (e.g. every 30 minutes), even with no news?',
        o: [
          'To fill the status page',
          'Because a promised update that arrives on time builds trust, and silence makes people assume the worst',
          'So the team is too busy to fix the problem',
          'It is not needed; update only when something changes'
        ],
        a: 1,
        why: 'People can wait calmly if they know when they will hear more. Keeping your promised rhythm shows the situation is under control.'
      },
      {
        q: 'Which apology is best?',
        o: [
          '“We apologise for any inconvenience.”',
          '“Our supplier caused this, not us.”',
          '“We’re sorry. For 1 h 36 min many of you could not pay by card. That’s on us, and here is what we are changing.”',
          '“Mistakes happen to everyone.”'
        ],
        a: 2,
        why: 'A sincere apology is specific about the impact, takes ownership and says what will change. Vague or blame-shifting apologies often make people angrier.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 14:05 you learn that an email went to 3,000 customers with the wrong price (20% too low). Customers are already replying and posting about it. You don’t yet know whether you will honour the price. Write (1) the first message to customers, (2) a short note to your support team, and (3) a 3-line update for your director.',
      hint: 'Same facts for everyone; four parts in the customer message; say what you don’t know yet; give a time for the next update.',
      solution: [
        '# 1. Customers (sent 14:15)',
        'Today at 13:40 we sent an email with a wrong price',
        '  for the Pro plan. (what happened)',
        'If you received it, you don’t need to do anything now.',
        '  (who is affected)',
        'We are deciding how to make this fair for you.',
        '  (what we are doing)',
        'We will email you again by 17:00 today. (next update)',
        '',
        '# 2. Support team',
        'One source: use the text on the status page only.',
        'Don’t promise or refuse the price yet — decision by 16:30.',
        'Questions → #pricing-incident. Next update 15:00.',
        '',
        '# 3. Director',
        'Wrong price (−20%) emailed to 3,000 customers at 13:40.',
        'Holding message sent 14:15; decision needed by 16:30:',
        'honour the price or offer a discount? I recommend …'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
