/* Telecommunications track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcm-japan-market': {
    quiz: [
      { q: 'How many mobile network operators (MNOs) does Japan have?',
        o: ['Two', 'Three', 'Four', 'Ten'], a: 2,
        why: 'Three long-established groups plus a newer MNO that launched in full in 2020.' },
      { q: 'Why do big MNOs run sub-brands and online-only plans?',
        o: ['To keep price-sensitive customers inside the group', 'Because the law requires three brands', 'To raise ARPU', 'To close their shops'], a: 0,
        why: 'Fighting brands stop customers from leaving for rivals or MVNOs, even if ARPU falls.' },
      { q: '100,000 customers move from a ¥7,200 plan to a ¥2,900 plan. How much monthly revenue is lost?',
        o: ['¥290M', '¥720M', '¥43M', '¥430M'], a: 3,
        why: '100,000 × (7,200 − 2,900) = ¥430M a month.' },
      { q: 'What is 稟議 (ringi)?',
        o: ['A type of SIM card', 'A formal approval document passed up the management line', 'A discount campaign', 'A network outage report'], a: 1,
        why: 'Big decisions need a ringi; plan time for it. 根回し (nemawashi) is the informal alignment before meetings.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas colleague joins your telco project in Tokyo next week. Write five bullet points about the market and how to work with the client.',
      hint: 'Cover the market (MNOs, brands, MVNOs, prices, bundles) and the working style.',
      solution: '• Four MNOs; each big one runs a main brand, a sub-brand and online plans; many MVNOs sell budget SIMs. • Prices fell after the 2019 law change, the 2020 government push and the 2021 online plans, so ARPU is under pressure. • Operators fight churn with bundles: home fibre, power, payments and points. • Decisions come through 根回し before meetings and formal 稟議 approval: share drafts early. • Expect detailed specs, written answers and test evidence; quality and stability come first.',
      lang: 'notes'
    }
  },
  'tcm-bss-migration': {
    quiz: [
      { q: 'What is the first step of the migration plan?',
        o: ['Move all customers in one weekend', 'Buy new servers', 'Simplify the catalogue', 'Retrain care staff'], a: 2,
        why: '180 plans became 40 base plans plus 25 options, so there is less to build, migrate and test.' },
      { q: 'What happens in a parallel run?',
        o: ['Both systems bill the same customers and every bill is compared', 'Customers receive two bills', 'The old system is switched off', 'Only new customers use the new system'], a: 0,
        why: 'Customers only get the old bill; the new system’s bills are compared line by line to find differences.' },
      { q: 'With 2,000,000 lines and waves of 2%, 18% and 80%, how many lines move in wave 2?',
        o: ['40,000', '1,600,000', '200,000', '360,000'], a: 3,
        why: '18% × 2,000,000 = 360,000.' },
      { q: 'Cycle 1 had 1,500 differences from tax rounding, 600 from discount order and 300 from old data errors. What was the total?',
        o: ['2,400', '2,100', '1,500', '310'], a: 0,
        why: '1,500 + 600 + 300 = 2,400 (1.2% of 200,000 bills).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The client’s director wants to skip the third parallel-run cycle to save a month. Write a short reply (four lines) with your recommendation.',
      hint: 'Use the entry rule for wave 1 and the cost of billing errors.',
      solution: 'Thank them and agree speed matters. Explain that cycle 2 still had 310 differences, and each is a real customer’s bill; going live with them risks complaints, refunds and a regulator report. Our agreed entry rule is zero unexplained differences. Offer to shorten the cycle by focusing on the remaining causes, and keep wave 1 small (2%) so the date risk stays low.',
      lang: 'notes'
    }
  },
  'tcm-local5g-case': {
    quiz: [
      { q: 'The factory has 600 cart stoppages a year of 20 minutes each, and the line costs ¥300,000 an hour. What is lost each year?',
        o: ['¥6M', '¥60M', '¥200M', '¥3.6M'], a: 1,
        why: '600 × 20 ÷ 60 = 200 hours × ¥300,000 = ¥60M.' },
      { q: 'What is Local 5G (ローカル5G) in Japan?',
        o: ['A cheaper sub-brand plan', 'A 5G phone made in Japan', 'A company’s own licensed 5G network on its premises', 'Free public Wi-Fi'], a: 2,
        why: 'Since 2019, companies and local bodies can get licences to run their own 5G networks on site.' },
      { q: 'Option C costs ¥110M over 5 years and saves ¥51M a year. What is its payback period?',
        o: ['About 16 months', 'About 33 months', 'About 51 months', 'About 26 months'], a: 3,
        why: '110 ÷ (51 ÷ 12) ≈ 26 months.' },
      { q: 'Why does the team recommend a pilot before a full rollout?',
        o: ['To prove the savings with real measurements before committing the whole budget', 'Because pilots are free', 'Because the law requires it', 'To delay the project'], a: 0,
        why: 'A 3-month pilot on one line with clear success measures turns the business case into evidence.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The plant manager says option A (Wi-Fi) “pays back fastest, so let us do that”. Write a short, polite answer using the five-year table.',
      hint: 'Compare net value and what each option leaves unsolved.',
      solution: 'You are right that A pays back fastest (about 16 months) and costs least (¥40M). But it removes only half the stoppages, so its five-year net value is ¥110M, against ¥145M for option C, which removes 85%. I suggest a 3-month pilot of C on one line; if the stoppages do not fall as expected, A remains a good fallback.',
      lang: 'notes'
    }
  }
});
