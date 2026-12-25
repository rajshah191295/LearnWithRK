/* Psychology Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People and companies are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'two-systems': {
    quiz: [
      { q: 'A notebook and a pen cost ¥1,100 together, and the notebook costs ¥1,000 more than the pen. What does the pen cost?',
        o: ['¥100', '¥50', '¥550', '¥1,000'], a: 1,
        why: 'Pen = x, notebook = x + 1,000, so 2x + 1,000 = 1,100 and x = 50. The fast answer ¥100 would make the total ¥1,200.' },
      { q: 'Which task is mainly handled by <b>System 1</b>?',
        o: ['Working out 17 × 24 in your head', 'Filling in a tax form for the first time', 'Noticing that a colleague looks upset', 'Comparing three insurance plans line by line'], a: 2,
        why: 'Reading a facial expression is fast, automatic and effortless. The others need slow, deliberate effort (System 2).' },
      { q: 'Why do many people give the wrong answer to the notebook puzzle?',
        o: ['They cannot do subtraction', 'The puzzle has no correct answer', 'They lack information', 'System 2 accepts the quick System 1 answer without checking'], a: 3,
        why: 'The fast answer feels right, and System 2 is “lazy”: it only checks when something prompts it. A quick check shows ¥100 + ¥1,100 ≠ ¥1,100.' },
      { q: 'When is it most important to slow down and use System 2?',
        o: ['A high-stakes decision with unfamiliar numbers, late in a long day', 'Choosing lunch from your usual menu', 'Typing your own password', 'Walking a familiar route home'], a: 0,
        why: 'High stakes, novelty and numbers call for a deliberate check, and fatigue makes slips more likely, so build in a pause or a second reviewer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A sales lead quotes a client in a hurry: “10 licences at ¥4,800 plus a ¥12,000 setup fee: about ¥50,000.” Check it with System 2 and suggest one habit that would catch such slips.',
      hint: 'Do the multiplication and addition slowly, then think about when in the process a check could happen.',
      solution: '10 × ¥4,800 = ¥48,000; plus ¥12,000 = ¥60,000, not ¥50,000 (the quick answer dropped the setup fee). Habit: never send a price from memory; recompute in a quote template or have a second person check every quote over a set amount before it goes out.',
      lang: 'notes'
    }
  },
  'biases': {
    quiz: [
      { q: 'In the lesson, groups who first heard ¥80,000 or ¥20,000 guessed ¥52,000 and ¥31,000 for the same bike. Which bias is this?',
        o: ['Availability', 'Framing', 'Anchoring', 'Loss aversion'], a: 2,
        why: 'The first number, even when it is only a question, pulls estimates toward it. The gap was ¥21,000 for the same bike.' },
      { q: 'A coin flip loses ¥1,000 or wins ¥1,500. Why do many people refuse, even though the average result is +¥250?',
        o: ['Loss aversion: the possible loss feels bigger than the equal-sized gain', 'They miscalculate the average', 'Anchoring on ¥1,500', 'Availability of coin images'], a: 0,
        why: 'Losses weigh more than gains in how we feel, often about twice as much in studies, so a fair or even favourable bet feels bad.' },
      { q: 'Ken quotes 3 tickets that support his view and ignores 9 others. What is the best countermeasure?',
        o: ['Collect more tickets of the same kind', 'Ask only people who agree', 'Decide quickly to save time', 'Look for evidence that would prove the idea wrong and count all tickets'], a: 3,
        why: 'Confirmation bias is countered by actively seeking disconfirming evidence and looking at the full base of data, not a selected part.' },
      { q: '“90% survive” and “10% die” lead to different choices. Which effect is this?',
        o: ['Anchoring', 'Framing', 'Confirmation bias', 'Social proof'], a: 1,
        why: 'Framing: the same facts, described as gains or as losses, change people’s choices. Presenting both frames helps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team is estimating a project. The manager opens with “this should take about 2 weeks, right?” and everyone agrees. Name the bias at work and redesign the estimating meeting in three steps.',
      hint: 'Which number came first, and how can people think before they hear it?',
      solution: 'Bias: anchoring (plus some conformity). Redesign: (1) share the scope beforehand and have each person write an estimate privately; (2) reveal all estimates at once, as in planning poker; (3) discuss the highest and lowest to surface risks, and only then let the manager give a view. Agree criteria for “done” before estimating.',
      lang: 'notes'
    }
  },
  'social-influence': {
    quiz: [
      { q: 'In the classic line studies, what happened when one other person gave the correct answer?',
        o: ['Conformity stayed the same', 'Participants became even more likely to follow the group', 'Conformity dropped sharply', 'Participants refused to answer'], a: 2,
        why: 'A single ally broke the group’s unanimity, which made it much easier for participants to trust their own eyes.' },
      { q: 'Someone faints on a busy platform and nobody acts. What is the most effective thing to do?',
        o: ['Shout “Someone call for help!”', 'Point at one person: “You, call 119”, and give others clear tasks', 'Wait for staff to notice', 'Film it for evidence'], a: 1,
        why: 'The bystander effect spreads responsibility across the crowd. Naming one person and one task removes that diffusion. (119 is Japan’s fire and ambulance number.)' },
      { q: 'A colleague misses a deadline and you think “she’s disorganised”. When you miss one, you blame the workload. What is this?',
        o: ['Fundamental attribution error', 'Social proof', 'Anchoring', 'Loss aversion'], a: 0,
        why: 'We explain others’ behaviour by character and our own by situation. Ask about the situation before judging.' },
      { q: 'Which meeting practice best reduces conformity?',
        o: ['The most senior person states a view first', 'Vote by show of hands right away', 'Skip discussion to save time', 'Collect written views before discussion and let the senior person speak last'], a: 3,
        why: 'Independent written views and a senior-last rule stop the first or most powerful opinion from anchoring everyone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Sakura Systems, design reviews always end with “no objections”. Later, junior engineers admit they saw problems. Using the lesson, propose three changes to the review.',
      hint: 'Think about who speaks first, whether there is an ally for dissent, and how views are collected.',
      solution: '(1) Before the meeting, everyone writes their top risk in a shared doc, so views are independent. (2) Juniors speak first and the most senior person last. (3) Rotate a “challenger” role whose job is to raise the strongest objection, giving others an ally. Close by asking “What would make this fail?”, not “Any objections?”.',
      lang: 'notes'
    }
  }
});
