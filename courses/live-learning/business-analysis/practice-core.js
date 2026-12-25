/* Business Analysis & Requirements track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ba-role': {
    quiz: [
      { q: 'The owner of Kobo Bakery says “We need an app!”. What should the analyst do first?',
        o: ['Ask for a budget and start comparing app agencies', 'Ask why, until the problem behind the request is clear and measured', 'Write the app’s screens as requirements', 'Tell the owner apps are too expensive'], a: 1,
        why: 'A request often names a solution. Finding and measuring the real problem (18 lost orders a week) opens up cheaper and better options.' },
      { q: '18 orders a week are lost, at ¥2,400 each. About how long does a ¥400,000 web form take to pay back?',
        o: ['About 2 weeks', 'About 5 weeks', 'About 10 weeks', 'About 70 weeks'], a: 2,
        why: '18 × ¥2,400 = ¥43,200 a week; ¥400,000 ÷ ¥43,200 ≈ 9.3, so about 10 weeks. 70 weeks is the ¥3,000,000 app.' },
      { q: '“Import the 40 regular customers before launch” is which kind of requirement?',
        o: ['Transition', 'Business', 'Non-functional', 'Stakeholder'], a: 0,
        why: 'Transition requirements describe what is needed to move from the old way to the new one: data migration, training, cut-over. They are not needed once the switch is done.' },
      { q: 'Which statement is a good <b>need</b> statement?',
        o: ['Build an iPhone app with a cart', 'Buy the same system as the shop next door', 'Use a cloud database', 'Take preorders reliably at peak times'], a: 3,
        why: 'A need names the problem to solve without fixing the solution, so every option stays open.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A clinic manager tells you: “We need a chatbot on our website.” Write the first five questions you would ask, and one need statement you might end up with.',
      hint: 'Ask about the problem behind the chatbot: who suffers, how often, how much it costs, what they tried, and how success would be measured.',
      solution: [
        '# Questions',
        '1. What happens today that the chatbot should fix?',
        '2. Who is affected: patients, reception, doctors?',
        '3. How often? (e.g. calls per day at peak)',
        '4. What does it cost? (missed calls, staff time)',
        '5. How will we know it worked?',
        '',
        '# Possible need (after the answers)',
        'Patients can book or change appointments without',
        'calling, so reception misses fewer calls at 9–10 a.m.',
        '(Options: online booking, callback, chatbot, more staff)'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'stakeholders': {
    quiz: [
      { q: 'The city health office scores power 8, interest 2. Which group is it in?',
        o: ['Manage closely', 'Keep satisfied', 'Keep informed', 'Monitor'], a: 1,
        why: 'High power, low interest: keep them satisfied with short, regular contact and check their rules early, before they can block the launch.' },
      { q: 'Why should the counter staff (power 3, interest 9) be involved early?',
        o: ['They approve the budget', 'They are legally required to sign', 'They use the system all day and know the real work', 'They have the highest power'], a: 2,
        why: 'Daily users have little formal power, but if the system does not fit their work it fails in practice. They also know steps managers forget.' },
      { q: 'In a RACI line for “approve the requirements”, how many people should be <b>A</b>?',
        o: ['Exactly one', 'One per department', 'Everyone in the R column', 'As many as want to'], a: 0,
        why: 'Accountable means the one person who signs off. Two owners lead to waiting or overruling.' },
      { q: 'Which is the best moment to build the stakeholder map?',
        o: ['After the requirements are signed', 'During user acceptance testing', 'Only if conflicts appear', 'At the start, then update it as the project moves'], a: 3,
        why: 'A missed stakeholder means missed requirements. Map them first and revisit the map, because people and interests change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company will replace its staff time-sheet system. List six stakeholders, give each a power and interest score (1–10), place them in the four groups and write one engagement action per group.',
      hint: 'Think of who enters time, who approves it, who pays salaries from it, who runs the system, and who audits it.',
      solution: [
        '# Stakeholders (power, interest) → group',
        'HR director (9, 8) → manage closely',
        'Payroll team (6, 9) → manage closely',
        'Internal audit (8, 3) → keep satisfied',
        'Employees (3, 8) → keep informed',
        'Team leads (4, 7) → keep informed',
        'Facilities (2, 2) → monitor',
        '',
        '# Actions',
        'Manage closely: weekly meeting, review every draft',
        'Keep satisfied: check audit rules before design',
        'Keep informed: demo each month, short survey',
        'Monitor: copy of the monthly update'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'good-requirements': {
    quiz: [
      { q: 'Which of these is a <b>non-functional</b> requirement?',
        o: ['Customer picks a pickup time slot', 'Staff mark an order as ready', 'Order page loads in under 2 s on 4G', 'System emails an order confirmation'], a: 2,
        why: 'Load time describes how well the system works (performance). The others describe what it does.' },
      { q: 'What is wrong with “The system should be fast and easy to use”?',
        o: ['It is vague, cannot be tested, and mixes two needs', 'It is too long', 'It uses the word “system”', 'Nothing, it is a good requirement'], a: 0,
        why: '“Fast” and “easy” have no measure, so no test can pass or fail them, and speed and ease are two separate needs.' },
      { q: 'In a test, 193 of 200 page loads were under 2 s. The target is 95%. Result?',
        o: ['Fail: 7 loads were slow', 'Pass: 96.5% is above 95%', 'Fail: it must be 100%', 'Cannot tell without more data'], a: 1,
        why: '193 ÷ 200 = 96.5%, which meets the 95% target. A measurable requirement makes this a simple check.' },
      { q: 'Why agree what <b>must</b>, <b>should</b> and <b>may</b> mean in the glossary?',
        o: ['To make the document look formal', 'Because laws require these words', 'So testers can skip “may” items', 'So everyone reads the priority words the same way'], a: 3,
        why: 'If one reader takes “should” as optional and another as mandatory, scope arguments follow. Agreed words remove that doubt.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these three weak requirements so they are clear and testable: (1) “Search must be quick.” (2) “The system must be secure.” (3) “Reports should be user-friendly and flexible.”',
      hint: 'Add a measure, a condition and who it is for. Split lines that hold more than one need. Mark anything you must confirm with users.',
      solution: [
        '# 1 Search',
        '95% of product searches return results in under',
        '1 second with 10,000 products (confirm with users)',
        '',
        '# 2 Security (split into testable parts)',
        'Staff log in with company ID and a second factor',
        'Card numbers are never stored on our servers',
        'Accounts lock after 5 failed logins in 10 minutes',
        '',
        '# 3 Reports (split)',
        'A manager can filter the monthly report by shop',
        'and by date range, and export it to CSV',
        'A new manager creates the report in under 2 min',
        'without help (test with 5 people)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
