/* Startup Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sb-pivot': {
    quiz: [
      { q: 'Komichi Labs has 40 salons paying ¥8,000 a month. What is the MRR?',
        o: ['¥32,000', '¥320,000', '¥3,200,000', '¥80,000'], a: 1,
        why: 'MRR (monthly recurring revenue) = 40 × ¥8,000 = ¥320,000.' },
      { q: 'With 9% monthly churn, roughly what share of today’s customers remain after 12 months?',
        o: ['91%', '72%', '9%', 'About 32%'], a: 3,
        why: 'Each month 91% stay: 0.91 to the power of 12 ≈ 0.32. Subtracting 9% × 12 = 108% would wrongly suggest everyone leaves.' },
      { q: 'One small feature is used daily by 5 dental clinics who ask to pay more. Which pivot does this suggest?',
        o: ['A zoom-in pivot on that feature, for clinics', 'Persevere with more salon sales visits', 'Stop the company', 'Raise prices for salons'], a: 0,
        why: 'Strong daily use by a new segment is the best evidence they have. Zooming in keeps the team and much of the code.' },
      { q: 'How should the pivot be run?',
        o: ['Rebuild everything before talking to clinics', 'As a time-boxed test with a pass line: 4 weeks, 10 clinics, 5 paying', 'Without telling existing customers', 'Only after raising a new round'], a: 1,
        why: 'A pivot is a new hypothesis. A short test with a pass line tells them quickly if it works, within their 9 months of runway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your language-learning app for adults has flat sign-ups for four months, but a few companies buy it for staff and use it every week. Write a one-paragraph pivot memo: the evidence, the option you choose, the test, and how you treat current users.',
      hint: 'Name the numbers, compare at least two options, and give the test a time box and a pass line.',
      solution: 'Evidence: consumer sign-ups flat at about 300 a month for 4 months; 3 companies (40 staff) use it weekly and asked for reports. Options: persevere with ads (no new evidence) or a customer-segment pivot to company training. Choice: pivot to companies. Test: 6 weeks, 15 companies contacted, pass if 3 sign a paid 3-month plan. Current users: keep the app running for at least 3 months, announce early and offer a data export.',
      lang: 'notes'
    }
  },
  'sb-japan-pitch': {
    quiz: [
      { q: 'Which slide should open a seed deck?',
        o: ['The problem', 'The team', 'The ask', 'Competition'], a: 0,
        why: 'Investors need to care about the problem before the solution makes sense. The ask comes last.' },
      { q: 'Komichi asks for ¥100M with a net burn of ¥5.5M a month. About how many months of runway is that?',
        o: ['5.5', '10', '18', '55'], a: 2,
        why: '¥100M ÷ ¥5.5M ≈ 18.2, so about 18 months, enough to reach the 500-clinic milestone.' },
      { q: 'What is a <b>CVC</b>?',
        o: ['A government loan', 'The venture investment arm of a large company', 'A type of share', 'A stock exchange in Tokyo'], a: 1,
        why: 'Corporate venture capital invests a company’s money in startups, often for strategic reasons.' },
      { q: 'What is a common trade-off of taking CVC money?',
        o: ['It is always more expensive', 'It must be paid back in a year', 'It cannot be used for salaries', 'It may limit working with the parent company’s rivals'], a: 3,
        why: 'A CVC can bring customers and partners, but some deals limit work with competitors. Read the terms before signing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the “ask” slide for your own startup: amount, instrument, months of runway, use of funds, and the milestone it reaches.',
      hint: 'Divide the amount by your planned net burn, then name one measurable milestone that justifies the next round.',
      solution: 'Example: “We are raising ¥80M on J-KISS. At ¥4.5M net burn this gives about 18 months. Use: 60% product and engineering, 30% sales, 10% operations. Milestone: 300 paying offices and ¥4M MRR, ready for a Series A.”',
      lang: 'notes'
    }
  },
  'sb-enterprise-poc': {
    quiz: [
      { q: 'Entry time falls from 10 to 4.2 minutes. What is the reduction?',
        o: ['42%', '58%', '5.8%', '4.2%'], a: 1,
        why: '1 − 4.2 ÷ 10 = 0.58, so −58%, above the agreed goal of −50%. 42% is the share of time that remains.' },
      { q: 'What makes a PoC most likely to turn into a contract?',
        o: ['Making it free and open-ended', 'A fee, a time box, a measurable goal and an agreed next step', 'Only talking to the front-desk staff', 'Adding many features during the pilot'], a: 1,
        why: 'Agreeing up front on what success means and what happens next turns a pilot into a decision.' },
      { q: 'What is a <b>ringi</b>?',
        o: ['A security audit', 'A type of contract', 'A written proposal approved by each responsible manager in turn', 'A discount for large customers'], a: 2,
        why: 'Ringi is a common Japanese approval process: the proposal circulates and each manager approves it.' },
      { q: 'Midori Health signs for 30 clinics at ¥30,000 a month. What is the yearly contract value?',
        o: ['¥900,000', '¥3.6M', '¥36M', '¥10.8M'], a: 3,
        why: '30 × ¥30,000 = ¥900,000 a month; × 12 = ¥10.8M a year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A large manufacturer wants a free 6-month pilot of your inspection app with no goal. Write your counter-proposal in four lines: length, fee, success goal, and what happens if the goal is met. Add who you need to meet.',
      hint: 'Shorter is usually better. The goal must be a number both sides can measure.',
      solution: 'Length: 3 months at one factory line. Fee: ¥2M, credited to the first year if they sign. Goal: inspection time per unit −40% with no rise in missed defects. If met: a one-year contract for 5 lines, decided at a meeting booked now for week 13. People to meet: line manager (champion), plant manager (budget), IT security, and purchasing.',
      lang: 'notes'
    }
  }
});
