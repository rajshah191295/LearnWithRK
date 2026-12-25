/* Environment & ESG Reporting track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'esg-ssbj-readiness': {
    quiz: [
      { q: 'In which document do Japanese listed companies disclose sustainability information under the FSA rules?', o: ['A press release', 'The annual securities report (yūhō)', 'The tax return', 'A rating firm’s survey'], a: 1,
        why: 'Since years ending March 2023, the yūhō has had a sustainability section; SSBJ-based disclosure will go there too.' },
      { q: 'Kumoi Seiki meets 18 of 40 requirements fully. What share is that?', o: ['18%', '40%', '45%', '55%'], a: 2,
        why: '18 ÷ 40 = 45%. Another 14 are partly met and 8 are missing.' },
      { q: 'Why is timing the hardest gap?', o: ['The yūhō is due within 3 months of the year end, but ESG data was ready only in September', 'SSBJ forbids March year ends', 'Assurance must come before the year ends', 'The standards are only in English'], a: 0,
        why: 'Disclosure in the yūhō means the ESG data must close in weeks, on the financial timetable.' },
      { q: 'Who should own the SSBJ readiness programme?', o: ['Only the marketing team', 'An outside rater', 'The IT help desk', 'The CFO, with sustainability, IT and internal audit'], a: 3,
        why: 'It is part of a regulated filing, so finance leadership owns it and runs it like the financial close.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the consultant. Write the agenda for the first steering meeting of an SSBJ readiness project: five items, each with the decision you need.',
      hint: 'Think of scope, ownership, timeline, data close and budget.',
      solution: '1. Scope and boundary: same as the consolidated accounts? Decision: yes / exceptions.\n2. Ownership: CFO as sponsor, named leads. Decision: RACI approved.\n3. Gap assessment results (18 / 14 / 8). Decision: priorities.\n4. Data close target: ESG data by mid-May. Decision: deadlines per owner.\n5. Plan and budget: design, dry run, first filing, assurance. Decision: approve phase 1.',
      lang: 'notes'
    }
  },
  'esg-supplier-scope3': {
    quiz: [
      { q: 'The top 20 suppliers hold 77,000 t of the 110,000 t estimate. What share is that?', o: ['20%', '70%', '77%', '30%'], a: 1,
        why: '77,000 ÷ 110,000 = 70%. Asking these 20 first covers most of the tonnes.' },
      { q: '14 suppliers estimated at 55,000 t report 43,000 t of their own. What is the new category total?', o: ['98,000 t', '122,000 t', '43,000 t', '153,000 t'], a: 0,
        why: '110,000 − 55,000 + 43,000 = 98,000 t.' },
      { q: 'The category fell by 12,000 t because of supplier data. How should Hoshizora present it?', o: ['As a real cut thanks to its efforts', 'Hide the change', 'As a method change, with the base year recalculated the same way', 'Keep the old number'], a: 2,
        why: 'A better method is not a real reduction. Labelling it and recalculating the base year keeps the trend honest.' },
      { q: 'Which approach gets the most useful supplier answers?', o: ['A 100-question survey to all 400 suppliers', 'Asking only the smallest suppliers', 'Waiting for suppliers to publish reports', 'A one-page template to the top suppliers, with a deadline and help for small firms'], a: 3,
        why: 'Short, focused requests to the suppliers that matter, with support, get better response rates and better data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft the one-page reply to Aozora Mart: the number, the method, the coverage, the limits and next year’s plan.',
      hint: 'Use the lesson’s numbers. A reader should understand what is measured and what is estimated.',
      solution: 'Purchased goods (Scope 3, cat. 1), FY2025: 98,000 t CO2e.\nMethod: hybrid. Supplier-specific data from 14 suppliers (50% of the spend-based estimate); spend-based factors for the rest.\nChange: −12,000 t vs the earlier estimate due to the method change; base year recalculated the same way.\nLimits: supplier data not yet assured.\nNext year: top 50 suppliers, plus a reduction target agreed with key suppliers.',
      lang: 'notes'
    }
  },
  'esg-restatement': {
    quiz: [
      { q: 'What should the team do first after the finding?', o: ['Fix the one record and move on', 'Check every site × month in both years for the same kind of gap', 'Change the assurance firm', 'Delay the report by a year'], a: 1,
        why: 'Contain first: find out how big the problem is before deciding anything.' },
      { q: 'Reported 9,400 t, missing 600 t. What share of the corrected figure is the error?', o: ['6%', '6.4%', '600%', '0.6%'], a: 0,
        why: 'Corrected = 10,000 t; 600 ÷ 10,000 = 6%, above the 5% policy threshold.' },
      { q: 'Which fix best stops it happening again?', o: ['A warning email to all staff', 'Firing the person who left', 'An automatic site × month completeness check and a deputy per owner', 'Removing Plant 4 from the boundary'], a: 2,
        why: 'Root cause was a missing control. A completeness rule and backup owners fix the process, not the person.' },
      { q: 'How should the restatement be communicated?', o: ['Change the number quietly', 'Only tell the data owner', 'Wait to see if anyone notices', 'Tell the CFO and audit committee early, agree with the assurer, and explain it in the report'], a: 3,
        why: 'Transparent correction keeps trust. Hiding a known error is far worse than the error itself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the restatement note for the report in three sentences: what changed, why, and what was done about it.',
      hint: 'Use the numbers: FY2024 Scope 1 from 9,400 t to 10,000 t; Scope 1 + 2 from 25,500 t to 26,100 t.',
      solution: 'FY2024 Scope 1 emissions have been restated from 9,400 t to 10,000 t CO2e (Scope 1 + 2: from 25,500 t to 26,100 t), because city gas use at Plant 4 for January to March 2025 was not included. The error was found during assurance and exceeds our 5% restatement threshold. We have added an automatic completeness check for every site and month and assigned a deputy to each data owner.',
      lang: 'notes'
    }
  }
});
