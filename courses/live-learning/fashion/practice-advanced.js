/* Fashion & Apparel track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'markdown-timing': {
    quiz: [
      { q: 'In the lesson, Plan A brings in ¥17.26M and Plan B ¥21.98M. How much more does Plan B bring in?', o: ['¥3.26M', '¥4.72M', '¥7.98M', '¥14.00M'], a: 1,
        why: '¥21.98M − ¥17.26M = ¥4.72M from the same 2,000 coats.' },
      { q: 'The coats cost ¥14M, already paid. How should that affect the markdown choice?', o: ['Never sell below cost', 'Pick the plan that recovers ¥14M first', 'Mark down only after ¥14M is recovered', 'Not at all: it is sunk, so compare future cash only'], a: 3,
        why: 'The cost is the same whatever you do next. Choose the path that brings in the most cash from now on.' },
      { q: 'Why does an early, shallow markdown often beat a late, deep one?', o: ['Customers prefer small discounts', 'It sells into live demand, so more units sell at a good price and fewer go to clearance', 'It avoids tax', 'Late markdowns are not allowed'], a: 1,
        why: 'Demand for seasonal goods fades. A late cut sells into a falling market and leaves more for the jobber.' },
      { q: 'What should stay with people when a price optimisation model is used?', o: ['Approving recommendations within brand rules and guardrails', 'Collecting sales data', 'Running the maths', 'Nothing'], a: 0,
        why: 'The model proposes; merchandisers approve or override, inside floors, brand rules and the sale calendar.' }
    ],
    tryit: {
      task: '<b>Choose a markdown path.</b> 1,000 dresses left, 4 weeks to go, ticket ¥10,000. Plan X: full price 2 weeks (80 a week), then 50% off (250 a week). Plan Y: 30% off for 4 weeks (200 a week). Leftovers go to a jobber at ¥1,000. Which brings in more cash?',
      hint: 'For each plan: units sold × price each week, then leftovers × ¥1,000. Do not sell more than 1,000 in total.',
      solution: 'Plan X: 160 × 10,000 = ¥1.6M; 500 × 5,000 = ¥2.5M; sold 660, left 340 × 1,000 = ¥0.34M. Total ¥4.44M.\nPlan Y: 800 × 7,000 = ¥5.6M; left 200 × 1,000 = ¥0.2M. Total ¥5.8M.\nPlan Y brings in ¥1.36M more: earlier, shallower, more units sold while demand lasts.',
      lang: 'notes'
    }
  },
  'returns-fit': {
    quiz: [
      { q: 'One return costs ¥2,200 and there are 3,000 a month. What is the monthly cost?', o: ['¥660,000', '¥2,200,000', '¥6,600,000', '¥66,000,000'], a: 2,
        why: '3,000 × ¥2,200 = ¥6,600,000 a month.' },
      { q: 'What is bracketing?', o: ['Ordering several sizes to keep one and return the rest', 'Grouping returns by reason', 'A discount for big orders', 'Packing two items in one box'], a: 0,
        why: 'Customers unsure of their size order two or more and plan to send some back.' },
      { q: 'Fit causes 1,650 returns a month. AI size advice cuts fit returns by 30%. How many fewer returns?', o: ['330', '495', '900', '1,155'], a: 1,
        why: '1,650 × 30% = 495 fewer returns, about ¥1.09M a month at ¥2,200 each.' },
      { q: 'How should you test a vendor’s claim that returns will fall 30%?', o: ['Compare this month with last month', 'Trust the vendor’s case studies', 'Ask customers in a survey', 'Run an A/B test: half of visitors see the advice, half do not'], a: 3,
        why: 'Seasons and promotions change return rates. Only a controlled test separates the tool’s effect.' }
    ],
    tryit: {
      task: '<b>Size up a return fee.</b> 10,000 orders a month, 30% returned, ¥2,200 per return. A ¥500 return fee would cut returns to 22% but also cut orders by 5%. Average margin per kept order is ¥3,000. Is the fee worth it? Ignore the fee income first, then add it.',
      hint: 'Compare returns cost and margin from kept orders before and after.',
      solution: 'Before: 3,000 returns → ¥6.6M cost; kept 7,000 × ¥3,000 = ¥21M margin. Net ¥14.4M.\nAfter: 9,500 orders, 2,090 returns → ¥4.6M cost; kept 7,410 × ¥3,000 = ¥22.23M. Net ¥17.63M, plus fee income 2,090 × ¥500 = ¥1.05M.\nOn these numbers the fee helps, but check the long-term effect on loyal customers, and try fit fixes first, which cut returns without losing orders.',
      lang: 'notes'
    }
  },
  'supply-chain-risk': {
    quiz: [
      { q: 'In the lesson, which tier is the yarn spinner?', o: ['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'], a: 2,
        why: 'Tier 1 sews, tier 2 makes fabric, tier 3 spins yarn, tier 4 grows and gins the fibre.' },
      { q: 'What does the US Uyghur Forced Labor Prevention Act (2022) presume?', o: ['All cotton is made with forced labour', 'Goods made wholly or partly in Xinjiang are made with forced labour unless the importer proves otherwise', 'Only finished garments need checks', 'Brands must audit tier 1 only'], a: 1,
        why: 'The burden of proof moves to the importer, so brands need traceability deep into the chain.' },
      { q: 'What must a clothing label in Japan show under the Household Goods Quality Labeling Act?', o: ['Fibre content, care symbols and who is responsible', 'Only the price', 'The factory’s address', 'The carbon footprint'], a: 0,
        why: 'Fibre content, care instructions (JIS L 0001 symbols) and the name and contact of the responsible company.' },
      { q: 'A tier-2 mill fails an audit on wastewater. What is usually the best first step?', o: ['Drop the mill at once', 'Ignore it, since it is not tier 1', 'Move all orders to the cheapest mill', 'Agree a corrective plan with the mill and track it'], a: 3,
        why: 'Due diligence aims to fix harm. Leaving at once can make things worse and is a last resort.' }
    ],
    tryit: {
      task: '<b>Plan the first 90 days.</b> A brand knows 100% of its sewing factories but only 20% of its fabric mills and almost none of its spinners. Write a short 90-day plan to reduce supply-chain risk.',
      hint: 'Use the loop: map → assess → act → track → report. Start where risk and volume are highest.',
      solution: 'Days 1–30: ask every tier-1 factory to name its fabric mills and spinners for the top 20 styles by volume; load them into one supplier map.\nDays 31–60: score each site by country and product risk (for example cotton origin, dyeing); run fibre tests on high-risk cotton.\nDays 61–90: agree corrective plans where needed, add traceability clauses to purchase contracts, and report progress to management. Keep evidence for customs and customer questions.',
      lang: 'notes'
    }
  }
});
