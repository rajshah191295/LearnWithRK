/* Aerospace & Defence Basics track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aero-etaskcard-case': {
    quiz: [
      { q: 'What did the project do before any live use of the tablets?', o: ['Bought the cheapest tablets', 'Got the authority to accept the new signature and records procedures', 'Removed all paper from the hangar', 'Hired a new IT team'], a: 1,
        why: 'In a regulated MRO, electronic signatures and records must be accepted before live use. Compliance comes first.' },
      { q: 'Paperwork fell from 12 to 5 minutes per task, with 1,800 tasks per check. How many hours are saved per check?', o: ['210 h', '126 h', '360 h', '90 h'], a: 0,
        why: '(12 − 5) × 1,800 = 12,600 minutes = 210 hours.' },
      { q: 'Why did tablets need an offline mode?', o: ['To save battery', 'Because mechanics prefer paper', 'Hangar Wi-Fi is often weak, so work must go on and sync later', 'The law bans Wi-Fi in hangars'], a: 2,
        why: 'Large metal hangars block signals; the app must keep working and sync when back online.' },
      { q: 'Record errors fell from 40 to 6 per check. What is the reduction?', o: ['34%', '6%', '15%', '85%'], a: 3,
        why: '(40 − 6) ÷ 40 = 85%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead the roll-out to the second hangar line. The night shift says the tablets slow them down. Write a short plan for the next two weeks.',
      hint: 'Find out why first, then involve the people on the floor, and keep a safe fallback.',
      solution: '1. Watch two night shifts and list the exact steps that are slower (log-in, search, photos, sync?).\n2. Ask the super-users from line 1 to pair with night-shift mechanics.\n3. Fix the top three problems quickly (for example faster log-in, offline cache of the next shift\'s cards).\n4. Keep paper as a fallback, and do not count errors against people during the change.\n5. Measure: minutes per task and record errors for the night shift, compared with the pilot line.',
      lang: 'notes'
    }
  },
  'aero-japan-market': {
    quiz: [
      { q: 'What is Japan\'s main role in commercial aerospace?', o: ['The largest airframer in the world', 'A partner and supplier of structures and engine work', 'Mainly an aircraft leasing hub', 'It has no aerospace industry'], a: 1,
        why: 'Japanese firms are risk-sharing partners on large structures and engine programmes.' },
      { q: 'What is 稟議 (ringi)?', o: ['A written proposal passed around for approval', 'A quality standard', 'A type of composite material', 'A government agency'], a: 0,
        why: 'Ringi collects approvals from each level, so decisions take time but have broad support.' },
      { q: 'What is JIS Q 9100?', o: ['A Japanese export law', 'A defence budget plan', 'The Japanese standard for aerospace quality management', 'An airline alliance'], a: 2,
        why: 'It matches AS9100 / EN 9100, the aerospace quality management standard.' },
      { q: 'What does the end of the SpaceJet programme teach?', o: ['Japan cannot make parts', 'Regional jets have no market', 'Engines are the hardest part to make', 'Getting a whole aircraft type-certified is a different skill from building parts'], a: 3,
        why: 'The programme was stopped in 2023 after years of certification delays.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European maker of cabin parts wants to become a supplier to a Japanese Tier 1. Write five things it should prepare before the first meeting.',
      hint: 'Think about quality approvals, language, decision style and time.',
      solution: '1. Quality approvals: AS9100 / JIS Q 9100, and Nadcap for any special processes.\n2. Documents in Japanese (company profile, quality manual summary, samples of records).\n3. A local contact or partner who can attend meetings and follow up quickly.\n4. Patience for nemawashi and ringi: plan for long trials and first-article inspections.\n5. A clear story on delivery reliability, traceability and support for decades.',
      lang: 'notes'
    }
  },
  'aero-aog-decision': {
    quiz: [
      { q: 'What does the MEL tell you?', o: ['The airline\'s profit margin', 'Which items may be inoperative for a limited time, and under which conditions', 'The list of all spare parts', 'The flight schedule'], a: 1,
        why: 'If the failed item is on the MEL, the aircraft may fly under conditions; if not, it is AOG.' },
      { q: 'Option B costs a $25k fee and takes 3 hours at $15k per hour. What is its total?', o: ['$70k', '$45k', '$40k', '$25k'], a: 0,
        why: '25 + 3 × 15 = $70k.' },
      { q: 'Why was option C not the best, even with the cheapest part?', o: ['It was illegal', 'The part was the wrong type', 'It delayed the donor aircraft, a hidden $60k', 'It took 8 hours'], a: 2,
        why: '4 + 1.5 × 15 + 60 = $86.5k, more than option B.' },
      { q: 'A spare costs $30k a year; without it, two $70k AOG events a year are expected. What should the airline do?', o: ['Do nothing', 'Buy two spares', 'Stop flying to that airport', 'Stock one spare at the outstation'], a: 3,
        why: '2 × 70 = $140k of AOG cost is far more than $30k a year to hold a spare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is 21:00 and an aircraft is AOG at an outstation with a failed part. A: send a spare from base by truck, 6 h, $3k. B: a pool loan, 2 h, $18k. The aircraft is not needed until 07:00 tomorrow. Which option, and why?',
      hint: 'The hourly cost of being on the ground depends on whether flights are actually lost.',
      solution: 'Choose A. The aircraft has no flights until 07:00, so a few hours on the ground overnight cost almost nothing.\nA arrives by about 03:00, leaving time to fit and test the part and sign the records before 07:00, for $3k instead of $18k.\nKeep B as a backup: if the truck is late, call the pool by a set time (for example 02:00).',
      lang: 'notes'
    }
  }
});
