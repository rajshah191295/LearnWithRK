/* Insurance track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'claims-modernisation': {
    quiz: [
      { q: 'What should the team do <b>first</b> on the Kaede claims project?',
        o: ['Choose a new claims system', 'Measure the baseline: STP share, cycle time and cost per claim', 'Train adjusters on photo estimating', 'Launch the app nationwide'], a: 1,
        why: 'Without a baseline, nobody can prove the project worked, and the design may fix the wrong steps.' },
      { q: 'STP is 8%; an STP claim costs ¥4,000 and a manual claim ¥19,000. What is the average handling cost?',
        o: ['¥11,500', '¥19,000', '¥13,750', '¥17,800'], a: 3,
        why: '0.08 × ¥4,000 + 0.92 × ¥19,000 = ¥320 + ¥17,480 = ¥17,800. ¥13,750 is the target at 35% STP.' },
      { q: 'Saving ¥486m a year, investment ¥900m. What is the payback period?',
        o: ['About 22 months', 'About 6 months', 'About 5 years', 'About 12 months'], a: 0,
        why: '¥900m ÷ ¥486m ≈ 1.85 years ≈ 22 months.' },
      { q: 'Which control best limits <b>leakage</b> from auto-approved claims?',
        o: ['Removing all approval limits', 'Paying only by cheque', 'Amount limits, a fraud score and random audits of STP claims', 'Asking customers to wait 30 days'], a: 2,
        why: 'Limits keep large claims with people, the score refers suspicious ones, and audits measure how much leaks so the rules can be tuned.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At the phase 2 gate the pilot shows STP at 22% (target 35%) and leakage of 3% on STP claims. The sponsor wants to scale anyway. Write your recommendation in 4–5 lines.',
      hint: 'Recompute the saving at 22% and subtract leakage. Then look for why STP is lower than planned.',
      solution: 'At 22% STP: cost = 0.22 × ¥4,000 + 0.78 × ¥19,000 = ¥15,700, saving ¥2,100 per claim × 120,000 = ¥252m a year. Leakage: 3% of the STP claims’ payments must be subtracted, which may halve the benefit.\nRecommend: do not scale yet. Find why STP is low (photo quality? rules too strict? repair-shop estimates missing?) and why leakage is high (limits too high? fraud score not tuned?). Fix both in a 2–3 month extension of the pilot, then re-run the gate with clear thresholds (for example STP ≥ 30%, leakage ≤ 1%).',
      lang: 'notes'
    }
  },
  'typhoon-cat-event': {
    quiz: [
      { q: 'Normal capacity is 600 claims a day; 14,200 claims arrive in 7 days. Roughly how many are still waiting on day 7 with the normal team?',
        o: ['1,600', '10,000', '4,200', '0'], a: 1,
        why: 'The team handles 600 × 7 = 4,200, leaving 14,200 − 4,200 = 10,000 waiting. With surge staff it was 1,600.' },
      { q: 'Why does Kaede set an <b>event reserve</b> on day 1, before most claims are reported?',
        o: ['Results, solvency and reinsurance recoveries depend on an early estimate', 'The law requires the final amount on day 1', 'To pay customers faster', 'To reduce premiums'], a: 0,
        why: 'Management, the regulator and reinsurers need a best estimate early; it is mostly IBNR and is updated as claims arrive.' },
      { q: 'Gross loss ¥42bn, cat excess of loss 30 xs 10 (¥ billion). What is the net loss?',
        o: ['¥10bn', '¥30bn', '¥42bn', '¥12bn'], a: 3,
        why: 'Recovery = min(42 − 10, 30) = 30. Net = 42 − 30 = 12.' },
      { q: 'A Japanese homeowner has fire insurance only. Their house is damaged by an earthquake. What is generally true?',
        o: ['Fire insurance pays in full', 'The government pays everything', 'Earthquake damage needs earthquake insurance, an add-on to the fire policy', 'Flood cover pays it'], a: 2,
        why: 'Standard fire insurance excludes earthquake damage (including fire caused by an earthquake). Earthquake insurance is added to a fire policy and is backed by government reinsurance.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead Kaede’s claims operations. Typhoon season starts in two months. Write a one-page readiness checklist with 6–8 items.',
      hint: 'Think about people, partners, systems, rules, money and messages, before, during and after.',
      solution: '1. Surge roster: named staff from other teams, trained this month; outside loss adjusters under contract.\n2. Triage rules for events: fast-pay limit, photo requirements, priority for homes that cannot be lived in; approved in advance.\n3. Systems: load-test the app and FNOL, telephony overflow, payment batch capacity.\n4. Partners: roofing and repair networks with surge capacity; warning about fake contractors.\n5. Messages: ready-made web, app and SMS texts in plain Japanese and English.\n6. Money: event reserving method agreed with finance; reinsurance notification steps and hours clause understood.\n7. Customers: list of vulnerable customers to call first.\n8. After-action review template ready.',
      lang: 'notes'
    }
  },
  'japan-life-channels': {
    quiz: [
      { q: 'What are 営業職員 (eigyō shokuin) in Japanese life insurance?',
        o: ['Independent brokers', 'Tied sales staff who visit homes and workplaces for one insurer', 'Bank tellers', 'Claims adjusters'], a: 1,
        why: 'Sales staff are tied to one insurer and build long relationships, a traditional strength of the large Japanese life insurers.' },
      { q: 'Since 2007, which channel can sell all types of insurance in Japan?',
        o: ['Banks (銀行窓販)', 'Convenience stores', 'Post boxes', 'Only sales staff'], a: 0,
        why: 'Bank-counter sales were opened in stages and fully from 2007. Banks often sell savings-type products such as annuities.' },
      { q: 'What do the 2016 changes to the Insurance Business Act require of sellers?',
        o: ['Selling only online', 'Fixed commission rates', 'Grasping the customer’s intent and giving the information needed to decide', 'Annual medical exams for all applicants'], a: 2,
        why: 'Sellers must grasp and confirm the customer’s intent (意向把握) and provide information (情報提供); comparison agencies explain how they recommend.' },
      { q: 'Hoshi’s online channel sells 10,000 policies with 80% 25th-month persistency. How many policies are lost by month 25?',
        o: ['800', '8,000', '200', '2,000'], a: 3,
        why: '10,000 × (100% − 80%) = 2,000. Sales staff lose more in total (6,750) because the channel is much bigger.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Mutual’s online channel has the lowest persistency (80%). Propose three actions and the KPI you would use to check each.',
      hint: 'Think about the first months after purchase, about the product and price, and about what data you have on lapsing customers.',
      solution: '1. Welcome journey: an email or app message at month 1 and 3 explaining cover and how to change payment details. KPI: lapse rate in months 1–6.\n2. Payment failures: many lapses are failed card or bank payments. Add reminders and a second attempt before lapse. KPI: share of lapses caused by failed payments.\n3. Fit: ask two extra questions online to check the cover suits the customer, and show a cheaper option instead of losing them. KPI: 13th-month persistency of new online sales, plus complaint rate.',
      lang: 'notes'
    }
  }
});
