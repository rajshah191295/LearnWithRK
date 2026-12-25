/* Banking track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-banking-landscape': {
    quiz: [
      { q: 'Which body licenses and supervises banks in Japan?',
        o: ['The Bank of Japan', 'The Japanese Bankers Association', 'The Financial Services Agency (FSA)', 'The Ministry of Internal Affairs'], a: 2,
        why: 'The FSA (金融庁) licenses and supervises banks. The BOJ runs monetary policy and the settlement accounts, and also examines banks that hold BOJ accounts.' },
      { q: 'What happened in March 2024?',
        o: ['The Bank of Japan ended its negative interest rate policy', 'Deposit insurance was abolished', 'The Zengin system started 24/7 transfers', 'Regional banks were merged into one bank'], a: 0,
        why: 'The BOJ ended negative rates in March 2024 and raised its policy rate later in 2024 and in January 2025. More Time (24/7 Zengin transfers) started in 2018.' },
      { q: 'In the lesson\'s illustration, five banks share a core costing ¥15 bn a year instead of ¥10 bn each alone. How much does each save?',
        o: ['33%', '50%', '85%', '70%'], a: 3,
        why: 'Each pays 15 ÷ 5 = 3 instead of 10: a 70% saving. That is why shared (joint-use) cores are common among regional banks.' },
      { q: 'Why do regional banks face shrinking loan demand?',
        o: ['Shrinking, ageing local populations and fewer local firms', 'The FSA caps how much they can lend', 'Megabanks are not allowed to lend in the regions', 'Deposit insurance limits lending'], a: 0,
        why: 'Demographics are the main structural driver; there is no such cap or regional ban.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas colleague will join a project at a Japanese regional bank next week. Write five bullet points that brief them on the bank\'s situation and how to work with the client.',
      hint: 'Cover the business pressures (rates, demographics, costs) and the working style (stability, documents, approvals, vocabulary).',
      solution: '• Regional banks serve one prefecture; demand falls as the region shrinks and ages. • After years of near-zero rates, margins are thin; since 2024 rates are rising, so pricing and deposits matter again. • IT cost is a big worry: many banks share a core system and consider mergers or holding companies. • Stability comes first: expect detailed design documents, long testing, formal approvals (稟議) and careful cut-overs. • Learn the words 勘定系, 情報系, 対外系 and bring evidence (test results, rehearsals, rollback plans) to every meeting.',
      lang: 'notes'
    }
  },
  'core-modernisation-case': {
    quiz: [
      { q: 'With weights risk 30, cost 25, time 15, flexibility 30, "Hollow out" scores 4, 3, 3, 4. What is its score out of 100?',
        o: ['72', '70', '68', '14'], a: 0,
        why: '(4×30 + 3×25 + 3×15 + 4×30) ÷ 5 = (120 + 75 + 45 + 120) ÷ 5 = 72. 14 is just the sum of the raw scores.' },
      { q: 'What is the main weakness of simply rehosting the COBOL core on new hardware?',
        o: ['It is the riskiest option', 'It always costs the most', 'Nothing becomes easier to change, so product speed stays slow', 'It cannot run COBOL'], a: 2,
        why: 'Rehosting lowers hardware risk and cost but leaves the same hard-to-change code, so flexibility scores 1.' },
      { q: 'Migration rehearsal 2 still shows 85 unexplained differences. What should the team do?',
        o: ['Go live and fix differences afterwards', 'Ignore them because 85 is small', 'Delete the 85 accounts from the migration', 'Explain and fix each one, then rehearse again'], a: 3,
        why: 'The go criterion is zero unexplained differences. Each one is a real customer\'s balance or history.' },
      { q: 'Why is the old core kept ready until the go / no-go decision?',
        o: ['Because the FSA requires two cores forever', 'To allow a rollback if checks fail', 'To keep running the nightly batch twice', 'So staff can choose which system to use'], a: 1,
        why: 'Before go / no-go the bank can still return to the old core; after it, rollback becomes much harder.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora Bank\'s CIO says: "Cost matters most to us: make cost 40% and risk 15%" (time 15, flexibility 30). Recalculate the scores for Rehost and Hollow out, and say whether the recommendation changes.',
      hint: 'Score = (risk×w1 + cost×w2 + time×w3 + flexibility×w4) ÷ 5, with the new weights.',
      solution: 'Rehost: (4×15 + 4×40 + 4×15 + 1×30) ÷ 5 = (60 + 160 + 60 + 30) ÷ 5 = 62. Hollow out: (4×15 + 3×40 + 3×15 + 4×30) ÷ 5 = (60 + 120 + 45 + 120) ÷ 5 = 69. Hollow out still wins, but the gap shrinks from 10 to 7 points. Show the CIO this sensitivity check: the choice holds even with cost weighted most.',
      lang: 'notes'
    }
  },
  'payday-incident': {
    quiz: [
      { q: '18,400 salary transfers average ¥300,000 each. How much money is delayed?',
        o: ['¥552 million', '¥55.2 billion', '¥5.52 billion', '¥18.4 billion'], a: 2,
        why: '18,400 × 300,000 = 5,520,000,000 yen = ¥5.52 billion.' },
      { q: 'What should come first when the batch is late on payday?',
        o: ['Find out who made the change', 'Size the impact, declare severity and restore service with a known workaround', 'Wait until the root cause is proven before acting', 'Rewrite the batch job'], a: 1,
        why: 'Restore service first with a safe, rehearsed step; root cause and lessons come after. Blame never comes.' },
      { q: 'When should customers first hear about the problem?',
        o: ['Only after it is fixed', 'Never, if it is fixed the same day', 'Only if the FSA asks', 'Early, before the fix is known, with a time for the next update'], a: 3,
        why: 'Early, honest notices cut call volume and protect trust. Silence makes the story worse.' },
      { q: 'Which is the best postmortem action?',
        o: ['Tell the batch team to be more careful', 'Test batch changes with payday volume before release · owner: batch team', 'Find the engineer who made the change', 'Buy a faster mainframe'], a: 1,
        why: 'A good action fixes a system weakness, is testable and has an owner. "Be careful" and blame do not prevent a repeat.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft the first customer notice for Hoshizora Bank\'s website at 08:30 on payday, in 4–5 sentences.',
      hint: 'What happened (in plain words), who is affected, what the bank is doing, what customers should do, when the next update comes. No technical blame.',
      solution: 'Some salary transfers from Hoshizora Bank to other banks are delayed this morning (the 25th) because of a system problem. Salaries paid by companies using our transfer service may arrive later than usual; money already in accounts is safe and other services are working. We are processing the transfers now and expect them to arrive by late morning. You do not need to do anything; we will waive any fees caused by the delay. We will update this notice by 10:00.',
      lang: 'notes'
    }
  }
});
