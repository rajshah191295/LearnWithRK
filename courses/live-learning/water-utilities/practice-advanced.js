/* Water & Utilities track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pipe-renewal': {
    quiz: [
      { q: 'Kawanami renews 7 km of its 1,000 km of mains a year. How long would one full renewal cycle take?', o: ['70 years', 'About 143 years', '100 years', '40 years'], a: 1,
        why: '1,000 ÷ 7 ≈ 143 years, far longer than most pipes last, so the backlog grows.' },
      { q: 'What does the 40-year legal useful life of pipes in Japan describe?', o: ['The age at which pipes must be replaced by law', 'The average real life of a pipe', 'The accounting life used for depreciation', 'The warranty from the pipe maker'], a: 2,
        why: 'It is an accounting figure. Many pipes last longer, but it is a common warning line for ageing.' },
      { q: 'P-412 (likelihood 3, consequence 4) and P-305 (likelihood 5, consequence 1). Which has the higher risk score?', o: ['P-305: it is more likely to break', 'They are equal', 'Neither: age decides', 'P-412: 3 × 4 = 12 against 5 × 1 = 5'], a: 3,
        why: 'Risk multiplies likelihood by consequence. A break under a rail crossing matters far more than one on a short dead end.' },
      { q: 'With a budget for two projects, why does "risk first" beat "oldest first" in the lesson?', o: ['It removes 32 points of risk instead of 25 for the same money', 'It is cheaper per km', 'It renews more km', 'It only picks new pipes'], a: 0,
        why: 'Both pick P-101; risk first then picks P-412 (12) instead of P-305 (5).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kawanami can raise its renewal budget from ¥840M to ¥1,000M a year at ¥120M per km. Work out the new km per year, the renewal rate and the cycle length, and say in one sentence whether that is enough for a 100-year plan.',
      hint: 'km per year = budget ÷ cost per km. Cycle = total km ÷ km per year.',
      solution: '¥1,000M ÷ ¥120M ≈ 8.3 km a year.\nRenewal rate ≈ 0.83%; cycle ≈ 1,000 ÷ 8.3 ≈ 120 years.\nNot enough: a 100-year plan needs 10 km (¥1,200M), so the bureau must still rank pipes by risk and look for cheaper methods such as lining instead of digging.',
      lang: 'notes'
    }
  },
  'rules-risks': {
    quiz: [
      { q: 'Since April 2024, who sets Japan\'s drinking water quality standards?', o: ['The Ministry of Health, Labour and Welfare', 'The Ministry of the Environment', 'Each city on its own', 'MLIT'], a: 1,
        why: 'Waterworks administration moved to MLIT, and water quality standards moved to the Ministry of the Environment.' },
      { q: 'What did the 2018 amendment of the Waterworks Act allow?', o: ['A city to hand operation to a private company (concession) while keeping its licence and ownership', 'Selling pipes to private owners', 'Ending quality testing for small towns', 'Charging no basic fee'], a: 0,
        why: 'It also required asset ledgers and pushed wider-area cooperation.' },
      { q: 'What are the four parts of a water safety plan in the lesson, in order?', o: ['Plan → do → check → act', 'Source → plant → network → tap', 'Hazard → barrier → monitor → response', 'Detect → isolate → repair → restore'], a: 2,
        why: 'For each hazard: the barrier that stops it, how you know it works, and what you do if it fails.' },
      { q: 'In the risk register, a cyber attack scores likelihood 1 × impact 3. Why keep strong controls for it?', o: ['Because the law requires a score of 0', 'Because it scores highest', 'Because drought is lower', 'Because the impact is severe: an attacker could stop pumps or dose chemicals wrongly'], a: 3,
        why: 'Rare but severe risks still need controls such as a separate OT network, offline backups and manual-run drills.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A test at one well field shows PFOS + PFOA at 42 ng/L, below the 50 ng/L provisional target but up from 20 ng/L last year. Write a short risk-register entry: likelihood, impact, controls and a trigger for action.',
      hint: 'Think about the trend, not only the limit. What would you do before the value crosses 50?',
      solution: 'Risk: PFAS at Well Field 2 rising towards the provisional target.\nLikelihood 2 (rising trend), impact 2 (one source of several) → score 4, review monthly.\nControls: monthly testing, blend with water from other sources, find the likely source with the environment section, price an activated carbon unit.\nTrigger: if any result passes 40 ng/L twice in a row, start blending and order the carbon unit; above 50, take the well out of service.',
      lang: 'notes'
    }
  },
  'ai-use-cases': {
    quiz: [
      { q: 'How should you judge a pipe break-prediction model?', o: ['By its accuracy on all pipes', 'By how many of last year\'s breaks fall in its top-scored share, compared with an age-only ranking', 'By how many inputs it uses', 'By how fast it trains'], a: 1,
        why: 'Most pipes do not break in a year, so accuracy is misleading. Capture rate in the top share is the business test.' },
      { q: 'In the lesson, checking the top 10% of km finds how many of the 200 breaks with each ranking?', o: ['25 and 40', '40 and 76', '50 (oldest first) and 80 (model)', '20 and 30'], a: 2,
        why: '25% and 40% of 200 breaks: 50 and 80. Same budget, 30 more breaks targeted.' },
      { q: 'Acoustic AI raised 60 alerts; people checked 18 and found 14 leaks. What share of checked alerts were real?', o: ['About 78%', '23%', '30%', '14%'], a: 0,
        why: '14 ÷ 18 ≈ 78%. The human check before digging keeps crews from wasted digs.' },
      { q: 'Which is a guardrail from the lesson?', o: ['Let the model write set-points to SCADA directly', 'Skip GIS clean-up to save time', 'Hide how scores are made', 'An engineer signs off on the ranked list'], a: 3,
        why: 'Clean data, explainable scores, human sign-off and keeping models off the OT network.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers a break-prediction tool for ¥30M a year. Each break avoided saves about ¥2M (repair, water, disruption). Assume renewing the top 10% of km avoids half of the breaks found there. Using the lesson\'s 50 vs 80 breaks, is the tool worth it?',
      hint: 'Extra breaks targeted × share avoided × yen per break, then compare with the tool\'s cost.',
      solution: 'Extra breaks targeted = 80 − 50 = 30.\nAvoided = 30 × 50% = 15 breaks × ¥2M = ¥30M a year.\nThat only breaks even with the ¥30M fee, so negotiate the price, run a free back-test on our own data first, or add value from acoustic and pump use cases on the same data platform.',
      lang: 'notes'
    }
  }
});
