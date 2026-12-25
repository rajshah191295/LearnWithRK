/* Agile Coaching & Scrum Master track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Contract and labour points are education only: check the official source. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'impediment-escalation': {
    quiz: [
      { q: 'What makes something an <b>impediment</b> for the Scrum Master to remove?', o: ['Anything the team finds annoying', 'Only technical bugs', 'A block beyond what the team can fix itself', 'Any request from a stakeholder'], a: 2,
        why: 'If the team can solve it, coach them to. The Scrum Master removes what is beyond their self-management.' },
      { q: 'Seven stories waited 5, 4, 6, 3, 5, 2 and 4 days. How many days of waiting in total?', o: ['29', '24', '35', '7'], a: 0,
        why: '5 + 4 + 6 + 3 + 5 + 2 + 4 = 29. A number like this turns a complaint into a fact.' },
      { q: 'Before proposing a fix to the Infra department, what should the Scrum Master do?', o: ['Escalate to the CTO', 'Tell the team to work around Infra', 'Write a formal complaint', 'Understand Infra’s load, rules and goals'], a: 3,
        why: 'A proposal that ignores their constraints will fail. Understanding them builds trust and a better experiment.' },
      { q: 'When should a Scrum Master escalate to management?', o: ['First, to save time', 'When talking directly has failed, with data and a proposal', 'Never', 'Only at the end of the year'], a: 1,
        why: 'Escalate at the lowest level that works. When you do, bring facts and an option, not blame.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team waits about a week for every security review, run by a central team of two people. Write a short plan: what you check, what you measure, and what you propose.',
      hint: 'Is it really beyond the team? What numbers would convince? What experiment helps both sides?',
      solution: 'Check: could the team avoid some reviews (for example, changes that do not touch security)? Measure: number of items waiting and total days waited per Sprint, and the impact on the Sprint Goal. Listen: the security team’s load and rules. Propose a 2-Sprint experiment: a checklist the team completes first so small changes get a fast-track review, and a fixed weekly review slot. Review the numbers together after 2 Sprints.',
      lang: 'notes'
    }
  },
  'agile-japan-si': {
    quiz: [
      { q: 'In Japan, which contract type is usually suggested for agile development?', o: ['請負 (ukeoi), for a finished result', '準委任 (jun-inin), for skilled work done with care', 'Fixed price with fixed scope', 'No contract at all'], a: 1,
        why: 'IPA’s agile model contract (2020) is based on 準委任. This is education only: check IPA and get legal advice.' },
      { q: 'The client’s Product Owner needs 稟議 approval taking 10 working days for each decision, and Sprints are 2 weeks. What is the first coaching move?', o: ['Make Sprints 6 weeks long', 'Let the vendor decide instead', 'Agree decision rights at kickoff: what the PO decides alone', 'Skip the Sprint Review'], a: 2,
        why: 'Agree up front what the PO can decide alone and what goes to a steering meeting, so decisions fit inside a Sprint.' },
      { q: 'Where does the name <b>Scrum</b> come from?', o: ['A 1986 Harvard Business Review article by Takeuchi and Nonaka', 'The Agile Manifesto of 2001', 'A Japanese government report', 'A software tool'], a: 0,
        why: '“The New New Product Development Game” used the rugby scrum as a picture of a team moving together.' },
      { q: 'How can 根回し (nemawashi) fit with Scrum?', o: ['It cannot; ban it', 'Replace the Sprint Review with it', 'Use it to make decisions in private', 'Brief key people before a big Review so there are no surprises, while still deciding in the open'], a: 3,
        why: 'Used well, it reduces surprise and helps people agree in the meeting. The decision itself stays transparent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the vendor-side Scrum Master. The client’s 部長 wants a weekly Excel status report as before. Write how you respond and what you propose.',
      hint: 'Find the need behind the report, then map it onto Scrum events.',
      solution: 'Ask what decisions the report helps with (usually: are we on track, and are there risks). Propose: invite the 部長 to the Sprint Review every two weeks to see working software; share the board and a one-page forecast with risks weekly; agree a monthly steering meeting for budget and dates. Offer to keep a short report for a few Sprints while the new habit builds, then review together.',
      lang: 'notes'
    }
  },
  'velocity-pressure': {
    quiz: [
      { q: 'Team A has 40 points and Team B 18. What can you conclude?', o: ['Team A is twice as productive', 'Team B should work overtime', 'Team B estimates wrongly', 'Nothing much: points are each team’s own scale'], a: 3,
        why: 'Points are relative within a team. In the lesson the teams finished 10 and 9 items: almost the same.' },
      { q: 'What is <b>Goodhart’s law</b>?', o: ['When a measure becomes a target, it stops being a good measure', 'Work expands to fill the time available', 'Adding people to a late project makes it later', 'Teams copy the structure of their organisation'], a: 0,
        why: 'Pressure on points makes teams inflate estimates, not deliver more. (The others are Parkinson’s, Brooks’s and Conway’s laws.)' },
      { q: '45 items are left and both teams together finish about 19 per Sprint. How many Sprints is that, rounded up?', o: ['2', '3', '4', '5'], a: 1,
        why: '45 ÷ 19 ≈ 2.4, so about 3 Sprints. With 4 Sprints before launch there is one Sprint of buffer.' },
      { q: 'What is the Scrum Master’s best first move with the director?', o: ['Argue in the meeting that velocity is useless', 'Refuse to share any numbers', 'Ask, one to one, what decision the number is for', 'Normalise points across teams'], a: 2,
        why: 'Finding the real need (here: is the launch safe?) lets you offer measures that actually help.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vice president plans to give a bonus to the team with the highest velocity each quarter. Write the message you would send to her (four or five sentences).',
      hint: 'Respect her goal, explain the risk briefly, offer an alternative.',
      solution: 'Thank you for wanting to reward the teams; I support recognising great work. One risk: points are each team’s own scale, so a bonus on velocity will mostly make estimates bigger, not results better. Could we reward outcomes instead, such as Sprint Goals met, customer results or a shorter cycle time, ideally across teams rather than between them? I would be glad to show you the current numbers at our next Sprint Review and draft options with you.',
      lang: 'notes'
    }
  }
});
