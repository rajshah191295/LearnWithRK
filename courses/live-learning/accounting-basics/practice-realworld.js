/* Accounting & Finance for Non-finance People track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'business-case': {
    quiz: [
      { q: 'Invest ¥30M, get ¥8M a year. What is the simple payback?',
        o: ['3.75 years', '5 years', '2.67 years', '4.2 years'], a: 0,
        why: '¥30M ÷ ¥8M = 3.75 years. It is easy to explain but ignores the time value of money.' },
      { q: 'At a 6% hurdle rate, what is ¥8M received in year 5 worth today?',
        o: ['¥8.00M', '¥7.55M', '¥5.98M', '¥10.71M'], a: 2,
        why: '¥8M ÷ 1.06⁵ ≈ ¥5.98M. ¥7.55M is year 1’s present value.' },
      { q: 'NPV is +¥3.70M at 6%. What does that mean?',
        o: ['The project returns exactly 6%', 'The project returns more than the 6% hurdle rate', 'The café will make ¥3.70M profit every year', 'The project loses money'], a: 1,
        why: 'A positive NPV means the cash in, discounted at 6%, is worth more than the investment: the return beats the hurdle.' },
      { q: 'At ¥6.5M a year the NPV turns to −¥2.62M. What should Aoi do?',
        o: ['Hide the downside case', 'Drop the project at once', 'Raise the hurdle rate', 'Show both cases, explain what drives sales, and propose a review point'], a: 3,
        why: 'Approvers need the risk. A clear downside and a plan to check actuals make the case more credible, not less.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want a ¥12M tool that saves your team ¥4M a year in contractor costs for 4 years. Finance uses an 8% hurdle rate. Work out the payback and the NPV, and write the three lines that would open your one-page proposal.',
      hint: 'Discount each year: ¥4M ÷ 1.08, ÷ 1.08², ÷ 1.08³, ÷ 1.08⁴. Add them, then subtract ¥12M.',
      solution: 'Payback = ¥12M ÷ ¥4M = 3 years.\nPresent values: 3.70 + 3.43 + 3.18 + 2.94 ≈ ¥13.25M. NPV ≈ +¥1.25M at 8%.\nOpening lines: “Ask: approve ¥12M for the tool by 31 January. It pays back in 3 years and has a positive NPV of about ¥1.2M at our 8% hurdle rate. Main risk: savings below ¥3.6M a year would make the NPV negative, so we will review savings after 6 months.”',
      lang: 'notes'
    }
  },
  'kessan-tanshin': {
    quiz: [
      { q: 'Where do listed Japanese companies post their kessan tanshin?',
        o: ['Only in newspapers', 'On TDnet, the stock exchange’s disclosure system', 'On EDINET only', 'They are private'], a: 1,
        why: 'Tanshin are timely disclosures on TDnet (and usually the company’s IR site). The full securities report is filed on EDINET.' },
      { q: 'Sakura Foods’ year ends 31 March. Which months do its Q3 cumulative figures cover?',
        o: ['October–December', 'January–September', 'April–December', 'January–December'], a: 2,
        why: 'Q3 cumulative means the first nine months of the fiscal year: April to December.' },
      { q: 'Operating profit 3,600 (last year 3,000), net sales 46,200 (last year 42,000). What happened to the operating margin?',
        o: ['It rose from about 7.1% to 7.8%', 'It fell', 'It stayed the same', 'It cannot be worked out'], a: 0,
        why: '3,000 ÷ 42,000 ≈ 7.1%; 3,600 ÷ 46,200 ≈ 7.8%. Profit grew faster than sales.' },
      { q: 'Operating profit progress is 80.0% after Q3. What should you check before saying “they will beat the forecast”?',
        o: ['The company logo', 'Nothing: 80% is above 75%', 'The share price only', 'Past seasonality, one-off items and any forecast revision'], a: 3,
        why: 'If Q4 is usually weak, or Q3 had a one-off gain, 80% may be normal. Read the explanation and past years.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Before a meeting with a listed client, you read its Q2 tanshin (half year, April–September): net sales ¥18,000M (last year ¥20,000M), operating profit ¥900M (last year ¥1,400M). Full-year forecast: sales ¥40,000M, operating profit ¥3,000M, unchanged. Work out YoY, margins and progress, and write two questions to ask (politely) in the meeting.',
      hint: 'YoY = (this year − last year) ÷ last year. Progress = half-year result ÷ full-year forecast; a straight pace would be 50%.',
      solution: 'YoY: sales −10.0%, operating profit −35.7%. Margin: 7.0% → 5.0%.\nProgress: sales 45.0%, operating profit 30.0%, against a 50% straight pace, with the forecast unchanged. The second half must be much stronger.\nQuestions: (1) “What gives you confidence in the second half? Is your business seasonal?” (2) “Are cost pressures or pricing behind the lower margin, and how might that affect projects like ours?”\nBefore any financial decision, read the full filings.',
      lang: 'notes'
    }
  },
  'team-budget': {
    quiz: [
      { q: 'Draft budget ¥70.0M; finance asks for −10%. What is the target?',
        o: ['¥60.0M', '¥77.0M', '¥63.0M', '¥67.0M'], a: 2,
        why: '¥70.0M × 0.9 = ¥63.0M, so Ren must find ¥7.0M.' },
      { q: 'What does <b>fully loaded</b> cost per person include?',
        o: ['Salary, bonuses, employer social insurance and benefits', 'Only the monthly salary', 'Only bonuses', 'Salary minus tax'], a: 0,
        why: 'The company pays more than the salary. Budgeting salary alone understates people cost.' },
      { q: 'Starting a ¥9.0M-a-year hire in October instead of April saves ¥5.4M this year. What happens next year?',
        o: ['The saving repeats', 'The hire costs nothing', 'Next year is cheaper still', 'The full ¥9.0M a year comes back: the run-rate is unchanged'], a: 3,
        why: 'A delay saves cash this year only. Show the run-rate so nobody is surprised next year.' },
      { q: 'June spend is ¥4.5M above an even monthly split. Most likely reason in this budget?',
        o: ['Fraud', 'The summer bonus month', 'Travel', 'A data error'], a: 1,
        why: 'Phasing: bonuses make June and December lumpy. Compare with the phased budget, not a flat twelfth.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s draft budget is ¥40M: people ¥30M (4 people), cloud ¥5M, contractors ¥3M, travel ¥1M, training ¥1M. Finance wants ¥36M. List three options with savings and risks, pick a combination that hits ¥36M, and say what you would tell your manager about next year.',
      hint: 'Look at delays, efficiency and usage before cutting capability. Check that the savings add up to ¥4M.',
      solution: 'Options: (1) Cloud clean-up (idle servers, reserved pricing): −¥1.5M; risk: low, needs a week of work. (2) Contractors reduced by a third: −¥1.0M; risk: slower bug fixing. (3) Delay the planned replacement hire by 3 months (¥7.2M a year): −¥1.8M; risk: workload in Q1.\nCombination: 1.5 + 1.0 + 1.8 = ¥4.3M → ¥35.7M, under target. Keep training.\nTell the manager: the hire delay is a one-year saving, the run-rate returns next year, and cloud savings should last.',
      lang: 'notes'
    }
  }
});
