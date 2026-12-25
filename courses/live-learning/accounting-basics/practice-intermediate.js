/* Accounting & Finance for Non-finance People track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'accruals-depreciation': {
    quiz: [
      { q: 'A ¥6.0M roaster is depreciated straight-line over 5 years. What is the yearly depreciation?',
        o: ['¥6.0M in year 1, then nothing', '¥1.2M', '¥3.0M', '¥0.6M'], a: 1,
        why: '¥6.0M ÷ 5 = ¥1.2M a year. The cash left in year 1, but the cost is spread over the years the machine is used.' },
      { q: 'What is the roaster’s book value at the end of year 3?',
        o: ['¥3.6M', '¥4.8M', '¥1.2M', '¥2.4M'], a: 3,
        why: 'Three years of ¥1.2M = ¥3.6M of depreciation; ¥6.0M − ¥3.6M = ¥2.4M. (¥3.6M is the depreciation so far, not the book value.)' },
      { q: 'A café pays ¥120,000 in April for 12 months of beans. How much revenue does Hoshi record in April?',
        o: ['¥10,000', '¥120,000', '¥0', '¥110,000'], a: 0,
        why: 'One month of the service was delivered, so ¥10,000 is earned. The other ¥110,000 is deferred revenue, a liability.' },
      { q: 'Why is <b>matching</b> useful for someone reading the P&amp;L?',
        o: ['It makes profit higher every year', 'It removes the need for a cash flow statement', 'Each year shows the costs that helped earn that year’s sales, so years are comparable', 'It lowers tax in every year'], a: 2,
        why: 'Matching makes each period’s profit fair. It does not raise total profit over the asset’s life, and cash timing is still shown in the cash flow statement.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants three ¥400,000 laptops (useful life 4 years, straight-line) and a ¥240,000 annual design-tool licence paid up front in April. Your manager asks: “How much does this add to our <b>monthly</b> cost, and how much <b>cash</b> do we need in April?”',
      hint: 'Depreciation per month = cost ÷ months of life. A prepaid licence is spread over the 12 months it covers.',
      solution: 'Laptops: ¥1,200,000 ÷ 48 months = ¥25,000 a month.\nLicence: ¥240,000 ÷ 12 = ¥20,000 a month.\nMonthly cost in the P&L: ¥45,000.\nCash needed in April: ¥1,200,000 + ¥240,000 = ¥1,440,000.\nSo the P&L effect is small and steady, but April needs the full amount in cash: tell finance early.',
      lang: 'notes'
    }
  },
  'ratios': {
    quiz: [
      { q: 'Kumo Beans: revenue ¥200M, cost of sales ¥110M. What is its gross margin?',
        o: ['55.0%', '45.0%', '110%', '7.0%'], a: 1,
        why: 'Gross profit = ¥90M; ¥90M ÷ ¥200M = 45.0%. 55% is the cost share.' },
      { q: 'Hoshi has receivables of ¥15M on revenue of ¥120M. About how many days does it take to collect?',
        o: ['12.5 days', '73 days', 'About 46 days', '8 days'], a: 2,
        why: 'DSO = ¥15M ÷ ¥120M × 365 ≈ 45.6 days. 73 days is Kumo’s figure.' },
      { q: 'Company A has a higher ROE than company B. What should you check before calling A better?',
        o: ['How much debt each company uses', 'Nothing: higher ROE always means better', 'Only the share price', 'Only revenue'], a: 0,
        why: 'ROE = net profit ÷ equity. Heavy borrowing shrinks equity and pushes ROE up, with more risk.' },
      { q: 'Which comparison is most useful?',
        o: ['A roaster’s gross margin against a software company’s', 'This quarter’s profit against last year’s full-year balance sheet, without adjusting', 'Two companies using very different accounting rules, unadjusted', 'Two coffee roasters, same year, same accounting rules'], a: 3,
        why: 'Ratios compare well within an industry, for the same period and under the same rules. Otherwise the differences may be about the method, not the business.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You must pick one of two fictional packaging suppliers for a 3-year contract. Sora Pack: revenue ¥500M, operating profit ¥10M, current assets ¥90M, current liabilities ¥100M, receivables ¥60M. Ume Box: revenue ¥300M, operating profit ¥24M, current assets ¥80M, current liabilities ¥50M, receivables ¥30M. Work out three ratios and recommend one.',
      hint: 'Operating margin, current ratio and days to collect tell you profitability, safety and cash speed.',
      solution: 'Sora: operating margin 2.0%, current ratio 0.90, DSO ≈ 43.8 days.\nUme: operating margin 8.0%, current ratio 1.60, DSO ≈ 36.5 days.\nRecommend Ume Box: smaller, but more profitable and safer in the short term (current ratio above 1). Sora’s thin margin and current ratio below 1 mean a bad year could hurt its ability to deliver. Ask both for their latest statements and references before signing.',
      lang: 'notes'
    }
  },
  'budget-variance': {
    quiz: [
      { q: 'Budget: 10,000 bags at ¥1,200. Actual: 9,000 bags at ¥1,300. What is the total revenue variance?',
        o: ['−¥1.2M', '+¥0.9M', '−¥0.3M', '¥0'], a: 2,
        why: '¥11.7M − ¥12.0M = −¥0.3M, unfavourable. −¥1.2M and +¥0.9M are its two parts.' },
      { q: 'How is the <b>volume variance</b> worked out here?',
        o: ['(9,000 − 10,000) × ¥1,200', '(¥1,300 − ¥1,200) × 9,000', '9,000 × ¥1,300', '(9,000 − 10,000) × ¥1,300'], a: 0,
        why: 'Volume variance uses the budget price: −1,000 bags × ¥1,200 = −¥1.2M. The price variance uses the actual units.' },
      { q: 'Beans cost ¥500 a bag. Compared with the plan, gross profit is…',
        o: ['¥0.3M lower', '¥0.2M higher', 'the same', '¥1.2M lower'], a: 1,
        why: 'Plan 10,000 × ¥700 = ¥7.0M; actual 9,000 × ¥800 = ¥7.2M. Revenue missed the plan, but profit beat it.' },
      { q: 'What is the best next step after finding this variance?',
        o: ['Cut the price back at once', 'Ignore it: −¥0.3M is small', 'Change the budget so the variance disappears', 'Find which customers bought less, and decide whether the higher price is worth it'], a: 3,
        why: 'A variance is a question. Understand who left and why, then decide; changing the budget would remove the yardstick.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s cloud budget for June was 400 servers × ¥15,000 = ¥6.0M. The bill came in at 450 servers × ¥14,000 = ¥6.3M. Your manager sees “+¥0.3M over budget”. Split the variance and write two sentences for the monthly review.',
      hint: 'Volume: change in units × budget price. Price: change in price × actual units. For costs, higher is unfavourable.',
      solution: 'Total: ¥6.3M − ¥6.0M = +¥0.3M over budget (unfavourable).\nVolume: (450 − 400) × ¥15,000 = +¥0.75M (unfavourable: more servers).\nPrice: (¥14,000 − ¥15,000) × 450 = −¥0.45M (favourable: a better rate).\nReview note: “We ran 50 more servers than planned, costing ¥0.75M; the new discount saved ¥0.45M. We will remove idle servers this month and expect to be back on budget in July.”',
      lang: 'notes'
    }
  }
});
