/* Manufacturing track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mfg-oee-kaizen-case': {
    quiz: [
      { q: 'Before deciding on a ¥80M press, what did the team do first?',
        o: ['Asked the vendor for a discount', 'Measured OEE and the loss Pareto on Line 3', 'Hired more operators', 'Raised the price'], a: 1,
        why: 'Measuring first showed 115 of 400 minutes lost a shift: hidden capacity that kaizen could recover.' },
      { q: 'Which technique cut changeovers from 25 to 10 minutes?',
        o: ['5 Whys', 'Kanban', 'SMED', 'MRP'], a: 2,
        why: 'SMED moves setup work (preparing the next die) outside the time the press is stopped, and speeds up the rest.' },
      { q: 'OEE rose from 71.25% to 83.25%. How many more good parts a shift is that?',
        o: ['96', '12', '666', '115'], a: 0,
        why: 'Good parts went from 570 to 666: +96, or +16.8%. 12 is the gain in OEE points.' },
      { q: 'Why could the ¥80M press wait?',
        o: ['The customer cancelled the order', 'Presses are always too expensive', 'OEE above 80% is the legal limit', 'The +16.8% gain in good parts covers the +15% demand'], a: 3,
        why: 'Hidden capacity covered the need. The investment is deferred, not ruled out: if demand grows further, the case is made again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three months later, Line 3’s OEE has slid from 83% back to 76%. The daily KPI board was not updated for weeks. As the consultant, what do you check and propose?',
      hint: 'Results slide back when the standard is not followed or checked. Look at the loss Pareto again, and at how leaders use the board.',
      solution: '1) Rebuild the loss Pareto for the last 2 weeks: which loss came back (minor stops? changeovers?).\n2) Go to the genba: is the guide check still done? Is the SMED die cart in use?\n3) Restart the daily KPI board with one owner per shift and a 10-minute tier meeting.\n4) Ask leaders to check the standard work on the floor weekly (a short audit).\n5) Agree on a trigger: if OEE drops under 80% for 3 days, a small PDCA team starts.',
      lang: 'notes'
    }
  },
  'mfg-monozukuri-japan': {
    quiz: [
      { q: 'What does san-gen-shugi (三現主義) ask you to do?',
        o: ['Approve decisions in three meetings', 'Go to the real place, see the real thing, check the real facts', 'Keep three months of stock', 'Use three suppliers for every part'], a: 1,
        why: 'Genba (place), genbutsu (thing), genjitsu (facts): decide from what you see and measure, not from reports alone.' },
      { q: 'You want to change how Line 3 is scheduled. What is nemawashi?',
        o: ['Talking to each stakeholder one by one before the decision meeting', 'Signing the final contract', 'A cleaning routine', 'A type of kanban card'], a: 0,
        why: 'Nemawashi builds agreement beforehand, so the meeting confirms a decision people already support.' },
      { q: 'What is 報連相 (hō-ren-sō)?',
        o: ['A quality standard', 'An approval form', 'Report, contact, consult: sharing information early', 'A supplier tier'], a: 2,
        why: 'Hō-ren-sō is the habit of reporting, keeping people informed and consulting early, especially when there is bad news.' },
      { q: 'Why do many Japanese plants invest in standard work and video instructions?',
        o: ['To replace all managers', 'Because paper is banned', 'To slow down new hires', 'To pass on veteran know-how as the workforce ages'], a: 3,
        why: 'Skills transfer (技能伝承) is a common concern: experienced workers retire, and their know-how must be captured.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are a foreign consultant. Next week you will propose a new digital work-instruction system to Minato’s plant manager. Plan the two weeks before the decision meeting.',
      hint: 'Think genba, data, people to meet one by one, and documents in Japanese.',
      solution: '1) Spend time at the genba on Line 3 with the line leader; film or note how veterans set up the press.\n2) Collect data: errors and training time for new operators.\n3) Nemawashi: meet the line leader, quality manager, maintenance head and IT one by one; ask for concerns and adjust the draft.\n4) Share a draft (in Japanese) with the plant manager’s staff early, and follow the ringi format.\n5) In the meeting, show genba facts and a small pilot plan, not a big-bang change.',
      lang: 'notes'
    }
  },
  'mfg-mes-rollout-case': {
    quiz: [
      { q: 'Why did Minato start with a pilot on Line 3?',
        o: ['To limit risk and learn before rolling out to the other lines', 'Because the MES only supports one line', 'Because pilots are cheaper in all cases', 'To avoid training operators'], a: 0,
        why: 'A pilot keeps the blast radius small, and lessons (like the label problem) are fixed before Lines 1, 2 and 4.' },
      { q: '63 of 350 items had master-data errors. What share is that?',
        o: ['6.3%', '35%', '18%', '63%'], a: 2,
        why: '63 ÷ 350 = 18%. Errors in BOMs and routings become wrong orders, quantities and labels after go-live.' },
      { q: 'The label was rejected at 07:10 and fixed at 07:55. What kept output flowing in between?',
        o: ['Nothing; the line stopped for the whole day', 'A planned paper fallback', 'Overtime on Sunday', 'The ERP printed the labels'], a: 1,
        why: 'The tested paper fallback limited the impact; the stop was 45 minutes.' },
      { q: 'What should the same-day incident report to the client contain?',
        o: ['Only an apology', 'A request for more budget', 'Who to blame', 'What happened, impact, cause, fix and prevention'], a: 3,
        why: 'Japanese clients expect fast, factual reporting (報告): facts, impact, cause, the fix and how it will not happen again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the short incident report (5 lines) that Minato’s project lead sends to the customer at noon on go-live day 2.',
      hint: 'Use the facts from the lesson: times, impact, cause, fix, prevention. Keep it calm and factual.',
      solution: '1) What: at 07:10 on 12 May (example date), your scanner rejected the new MES label on Line 3.\n2) Impact: Line 3 stopped for 45 minutes; we used the paper fallback from 07:25; no wrong parts were shipped.\n3) Cause: the new label template was tested with our scanner, not with yours.\n4) Fix: the template was corrected and tested at 07:55; all labels since then are accepted.\n5) Prevention: every label change will be tested with your scanner before release; we will add it to the rollout checklist for Lines 1, 2 and 4.',
      lang: 'notes'
    }
  }
});
