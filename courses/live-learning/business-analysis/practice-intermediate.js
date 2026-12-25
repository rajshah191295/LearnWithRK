/* Business Analysis & Requirements track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'elicitation': {
    quiz: [
      { q: 'Managers said a claim takes 5 minutes; observation showed 12. What does this show?',
        o: ['The managers lied', 'Observation reveals work people forget or do not see', 'Surveys are better than interviews', 'The timing was wrong'], a: 1,
        why: 'People describe the official or remembered process. Watching real work finds retyping, workarounds and waits that nobody mentions.' },
      { q: 'A survey went to 240 staff and 96 replied. What is the response rate?',
        o: ['24%', '36%', '40%', '96%'], a: 2,
        why: '96 ÷ 240 = 0.4, so 40%. Report the rate with the results, so readers know how many voices are behind them.' },
      { q: 'Which interview question is best for discovering needs?',
        o: ['“Tell me about the last claim you made, step by step.”', '“The system is slow, isn’t it?”', '“Do you like the current form?”', '“Would you use an app?”'], a: 0,
        why: 'An open question about a real event gets concrete detail. The others are leading or closed, and invite short, guessed answers.' },
      { q: 'Why send interview notes back within 24 hours?',
        o: ['It is a legal requirement', 'To get the notes approved by the CEO', 'To end the analyst’s work on that topic', 'Misunderstandings are cheap to fix while memories are fresh'], a: 3,
        why: 'Playback lets people correct mistakes before they turn into wrong requirements, designs and code.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hotel chain (12 hotels) wants to improve check-in. You have three weeks. Choose three or four elicitation techniques, say who you would use each with and what you expect to learn.',
      hint: 'Mix depth and reach: someone to interview, something to watch, a way to reach many guests or staff, and documents or data to read.',
      solution: [
        '# Elicitation plan · hotel check-in (3 weeks)',
        'Interview: 4 front-desk leads, 1 h each',
        '  → steps, exceptions, what slows them down',
        'Observation: 2 busy evenings at 2 hotels',
        '  → real queue times, workarounds, system screens',
        'Survey: guests after check-in (QR code), 2 weeks',
        '  → wait time felt, satisfaction, wishes',
        'Document analysis: complaint logs, booking data',
        '  → peak hours, top complaint types',
        'Then: workshop to merge findings into needs,',
        'and play the notes back within 24 hours'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'process-modeling': {
    quiz: [
      { q: 'In the as-is process, waits are 3, 4 and 2 days. What is the lead time?',
        o: ['4 days', '9 days', '35 minutes', '24 days'], a: 1,
        why: '3 + 4 + 2 = 9 days from receipt to payment. The 35 minutes is hands-on work, a tiny part of the elapsed time.' },
      { q: 'In BPMN, what does a diamond show?',
        o: ['A task done by a person', 'The start of the process', 'A gateway: a decision or split in the flow', 'A data store'], a: 2,
        why: 'Gateways show where the flow branches, for example “within policy?” with yes and no paths. Events are circles, tasks are rounded boxes.' },
      { q: 'Why model the as-is process before designing the to-be?',
        o: ['To measure a baseline and find hidden rules and waste', 'Because BPMN requires it', 'To copy it exactly into the new system', 'It is only needed for audits'], a: 0,
        why: 'Without a baseline you cannot show improvement, and you may automate steps that should be removed.' },
      { q: 'Lead time falls from 9 days to 3, work from 35 to 7 minutes. Where did most of the gain come from?',
        o: ['Faster typing in finance', 'More staff in finance', 'Removing the manager’s approval', 'Cutting waiting time between hand-overs'], a: 3,
        why: 'Most of the 9 days was waiting in in-trays. Automatic checks, phone approval and a weekly run cut the waits far more than the work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model the as-is process for a new employee getting a laptop: HR requests it, IT orders it, the supplier delivers, IT sets it up, the employee collects it. Name the lanes, add wait times, find two pain points and propose one to-be change.',
      hint: 'One lane per role (HR, IT, supplier, employee). Write tasks as verb + noun. Put waits between hand-overs and add them up.',
      solution: [
        '# Lanes: HR · IT · Supplier · Employee',
        'HR: send request form (wait 2 days in IT inbox)',
        'IT: order laptop (wait 5 days delivery)',
        'Supplier: deliver laptop (wait 2 days in IT queue)',
        'IT: install and set up (1 day)',
        'Employee: collect laptop on day 1? Often late',
        'Lead time ≈ 10 days; work ≈ 3 hours',
        '',
        '# Pain points',
        'Request arrives only after the contract is signed',
        'Set-up waits in a queue with no due date',
        '',
        '# To-be',
        'HR triggers the order on offer acceptance,',
        'with the start date as the due date'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'use-cases-stories': {
    quiz: [
      { q: 'In a use case, what is an <b>alternate flow</b>?',
        o: ['A second system that does the same job', 'A different actor', 'A path for exceptions or variations, such as an unreadable photo', 'A list of screens'], a: 2,
        why: 'The main flow is the normal path. Alternate flows cover what can go wrong or vary, and often hold the hardest requirements.' },
      { q: 'Which part of a user story is most often missing, and why does it matter?',
        o: ['“As a…”, because the role is unclear', '“So that…”, because without the reason the team cannot judge options', '“I want…”, because the feature is unclear', 'The story number'], a: 1,
        why: 'The “so that” gives the value. Knowing why lets the team suggest a simpler way to reach the same goal.' },
      { q: 'Which acceptance criterion is written well?',
        o: ['Given an amount over ¥50,000, when I submit, then the director must approve too', 'The approval should work properly', 'Approval is fast and easy', 'Directors approve things'], a: 0,
        why: 'Given / When / Then states the starting condition, the action and the observable result, so it can be tested.' },
      { q: 'What does the “T” in INVEST stand for?',
        o: ['Timeboxed', 'Technical', 'Tracked', 'Testable'], a: 3,
        why: 'Independent, Negotiable, Valuable, Estimable, Small, Testable. If you cannot test a story, you cannot tell when it is done.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For a library app, write one user story for renewing a borrowed book, plus three acceptance criteria in Given / When / Then form. Include at least one unhappy path.',
      hint: 'Who renews, what they want and why. Then think: the normal renewal, a book someone else has reserved, and a renewal limit.',
      solution: [
        '# User story',
        'As a library member, I want to renew a book online,',
        'so that I can keep reading without visiting the library',
        '',
        '# Acceptance criteria',
        'Given a book due in 3 days and no reservation,',
        '  when I tap Renew, then the due date moves 14 days',
        'Given a book another member has reserved,',
        '  when I tap Renew, then I see “reserved, cannot renew”',
        'Given a book already renewed twice,',
        '  when I tap Renew, then I see the renewal limit message'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
