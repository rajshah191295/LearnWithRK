/* Health Insurance & Claims track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan facts in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hik-case-returns': {
    quiz: [
      { q: 'Minato General has 270 returned claims: eligibility 120, missing diagnosis 80, rules 45, other 25. What share do the top two causes make up?',
        o: ['44%', 'About 74%', '30%', '100%'], a: 1,
        why: '(120 + 80) ÷ 270 ≈ 74%. Fixing these two first gives the biggest effect.' },
      { q: 'What was the root cause of the eligibility returns?',
        o: ['Patients lied about their insurer', 'The review body was too strict', 'Reception checked insurance only once a month, missing job changes', 'The hospital had too few beds'], a: 2,
        why: 'Checking once a month missed mid-month changes. The fix was an online check at every visit plus a recheck before the monthly close.' },
      { q: 'Returns fell from 270 to 90 a month, with an average returned claim of ¥140,000. How much less is paid late each month?',
        o: ['¥25.2 million', '¥12.6 million', '¥37.8 million', '¥180,000'], a: 0,
        why: '(270 − 90) × ¥140,000 = ¥25.2 million. ¥37.8m and ¥12.6m are the before and after amounts.' },
      { q: 'Who should own each fix in a client project like this?',
        o: ['The consultant', 'The review body', 'The IT vendor alone', 'A named lead inside the hospital'], a: 3,
        why: 'Owners inside the client keep the fixes working after the project ends. The consultant runs the method and the review.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A pharmacy chain asks you to cut its returned claims. Write a one-week plan (5 bullet points) for the start of the project.',
      hint: 'Follow the case: brief and goal, baseline, sort causes, sample to confirm, owners and a weekly review.',
      solution: '- Day 1: agree the goal (e.g. return rate from x% to y% in three months) and how it is measured (count and amount).\n- Day 2: collect three months of return notices from every store.\n- Day 3: label each return by cause and sort them; find the top two or three.\n- Day 4: read a sample of each top cause with store staff to confirm the root cause.\n- Day 5: propose a fix and a named owner for each top cause, and set up a weekly 30-minute review with one chart.',
      lang: 'notes'
    }
  },
  'hik-japan-market': {
    quiz: [
      { q: 'How often is Japan’s medical fee schedule revised?',
        o: ['Every year', 'Every five years', 'Every two years', 'Only when the law changes'], a: 2,
        why: 'The fee schedule is revised every two years, and every claims system must update at the same time.' },
      { q: 'What do private medical and cancer insurance mainly do in Japan?',
        o: ['Replace public insurance for people who buy them', 'Pay cash for costs the public plan leaves, such as private rooms and lost income', 'Pay clinics instead of the review bodies', 'Set the fee schedule'], a: 1,
        why: 'Private cover adds to the public plan; it does not replace it. It pays fixed sums for things the public plan leaves.' },
      { q: 'Hoshi Health Tech targets 4,000 clinics at ¥30,000 a month. What is the yearly market?',
        o: ['¥1,440 million', '¥120 million', '¥360 million', '¥14,400 million'], a: 0,
        why: '4,000 × ¥30,000 × 12 = ¥1,440 million. ¥120 million is one month.' },
      { q: 'Which of these is NOT one of the three forces driving change named in the lesson?',
        o: ['Ageing', 'The fee revision every two years', 'The government’s digital push', 'Falling prices set by competition between clinics'], a: 3,
        why: 'Prices for insured care are set by the national fee schedule, not by competition. The three forces are ageing, fee revisions and the digital push.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign software company wants to sell a claims-checking tool in Japan. Give them 4 pieces of advice, one line each.',
      hint: 'Think about who buys, when they buy, how to reach them, and what Japanese buyers expect.',
      solution: '- Start with one clear buyer group (e.g. mid-size clinics with their own claims staff) and size it from real counts.\n- Time launches and updates around the two-yearly fee revision, when everyone must change.\n- Partner with existing claims-computer vendors instead of replacing them.\n- Offer Japanese documents, Japanese support and proof of value (return rates before and after).',
      lang: 'notes'
    }
  },
  'hik-incident': {
    quiz: [
      { q: 'After the merger, clinics saw “no record” for many moved people. What was the root cause?',
        o: ['The My Number cards expired', 'The upload job sent members only, not dependants', 'Clinics used old readers', 'The review body was down'], a: 1,
        why: 'The job sent 2,400 members but left out 1,600 dependants, so the national service had no record of them.' },
      { q: 'What should come first when the reports start?',
        o: ['Triage: who is hit, since when, how many', 'Rewrite the upload job from scratch', 'Blame the vendor', 'Wait for claims to come back'], a: 0,
        why: 'Triage finds the pattern (only dependants, since 1 April) that points to the cause. Then fix, reconcile, communicate.' },
      { q: 'After the fix, our system has 4,000 people and the national service has 4,000. What does this show?',
        o: ['The claims are all paid', 'No more work is needed on claims', 'The incident never happened', 'The eligibility data now matches: the gap is zero'], a: 3,
        why: 'Reconciled counts prove the data fix worked. The claim tail (380 April claims to the old number) still needs cleaning up.' },
      { q: 'A normal day has about 6 “no record” answers. Which alert would catch the problem early without false alarms most days?',
        o: ['Alert at 1', 'Alert at 500', 'Alert at about 30', 'No alert; rely on phone calls'], a: 2,
        why: 'About 30 is well above a normal day (about 6) but far below the 120 seen on 2 April, so it fires early without daily false alarms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short blameless post-incident summary (5 lines) for the merger incident: what happened, impact, root cause, fix and prevention.',
      hint: 'Use the lesson’s numbers and focus on the process, not on who made the mistake.',
      solution: 'What happened: after the 1 April merger, clinics got “no record” answers for moved dependants from 2 to 4 April.\nImpact: 1,600 dependants, up to 140 failed checks a day, and 380 April claims sent to the old insurer number.\nRoot cause: the upload job was built from a members-only report and tested on a sample without dependants; no one compared total counts.\nFix: uploaded the 1,600 dependants, reconciled 4,000 = 4,000, informed clinics and members, and rebilled the returned claims.\nPrevention: dry runs with full counts, nightly reconciliation, an alert at about 30 “no record” answers a day, and dependants in every test set.',
      lang: 'notes'
    }
  }
});
