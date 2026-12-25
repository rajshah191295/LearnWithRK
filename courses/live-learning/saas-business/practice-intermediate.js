/* SaaS Business track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and example prices). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'revenue-retention': {
    quiz: [
      { q: 'Which customers belong in a 12-month retention cohort?', o: ['All customers paying at the end of the year', 'Only the customers who were paying at the start date', 'Customers won during the year', 'Only customers who expanded'], a: 1,
        why: 'Retention follows the starting cohort. Adding customers won later makes retention look better than it is.' },
      { q: 'Start ¥4,000k; expansion ¥720k; contraction ¥160k; churn ¥360k. What is GRR?', o: ['105%', '91%', '87%', '78%'], a: 2,
        why: 'GRR counts only losses: (4,000 − 160 − 360) ÷ 4,000 = 87%.' },
      { q: 'With the same numbers, what is NRR?', o: ['105%', '87%', '113%', '100%'], a: 0,
        why: 'NRR adds expansion: (4,000 + 720 − 160 − 360) ÷ 4,000 = 105%.' },
      { q: 'Blended NRR is 104%. Why split it by segment?', o: ['Segments always have the same NRR', 'It is required by accounting standards', 'To make the number larger', 'A strong enterprise segment can hide heavy SMB churn'], a: 3,
        why: 'Different segments behave differently. Each needs its own fix, which a blended number hides.' }
    ],
    tryit: {
      task: '<b>Read a cohort.</b> On 1 April, 200 customers paid ¥6,000k MRR. A year later the same customers pay ¥6,300k, after ¥900k churn, ¥300k contraction and some expansion. New customers add ¥1,500k. Find GRR, NRR and the expansion. Is this healthy?',
      hint: 'Leave the new customers out. Work out expansion from the end value.',
      solution: 'GRR = (6,000 − 900 − 300) ÷ 6,000 = 80%. NRR = 6,300 ÷ 6,000 = 105%. Expansion = 6,300 − 4,800 = ¥1,500k. NRR looks fine, but GRR of 80% means a fifth of revenue leaves each year; strong expansion is hiding a churn problem.',
      lang: 'notes'
    }
  },
  'unit-economics': {
    quiz: [
      { q: 'Spend ¥18,000k on sales and marketing; 40 new customers. What is CAC?', o: ['¥45k', '¥720k', '¥450k', '¥18,000k'], a: 2,
        why: 'CAC = spend ÷ new customers = 18,000 ÷ 40 = ¥450k.' },
      { q: 'Each customer pays ¥60k MRR at 75% gross margin. With CAC ¥450k, what is CAC payback?', o: ['7.5 months', '10 months', '12 months', '6 months'], a: 1,
        why: 'Gross profit per month = 60 × 0.75 = ¥45k; payback = 450 ÷ 45 = 10 months.' },
      { q: 'Why use gross profit, not revenue, in payback and LTV?', o: ['Serving the customer costs money, so revenue overstates what you earn back', 'Revenue is not known until year end', 'Gross profit is always larger', 'Investors do not track revenue'], a: 0,
        why: 'Hosting, support and payment fees come out of every yen of revenue. Using revenue makes payback look shorter and LTV bigger.' },
      { q: 'Monthly churn doubles. What happens to the simple LTV?', o: ['It doubles', 'It stays the same', 'It falls by a quarter', 'It halves'], a: 3,
        why: 'Simple LTV = gross profit per month ÷ churn. Double the churn and LTV halves, which can turn a good LTV:CAC into a poor one.' }
    ],
    tryit: {
      task: '<b>Check a channel.</b> Paid ads cost ¥6,000k this quarter and brought 30 customers at ¥25k MRR each, 80% margin. Monthly churn for these customers is 4%. Is the channel worth more money?',
      hint: 'Find CAC, payback, LTV and LTV:CAC, then compare with common targets.',
      solution: 'CAC = ¥200k. Gross profit = ¥20k a month; payback = 10 months. Lifetime = 1 ÷ 0.04 = 25 months; LTV = ¥500k; LTV:CAC = 2.5. Payback is fine, but the ratio is below 3: reduce churn or CAC before adding much more spend.',
      lang: 'notes'
    }
  },
  'growth-motions': {
    quiz: [
      { q: 'What does “activated” mean in a product-led funnel?', o: ['The user entered a credit card', 'The user signed up', 'The user reached the first real result in the product', 'The user opened the welcome email'], a: 2,
        why: 'Activation is the “aha” moment, such as the first job scheduled. It predicts conversion far better than signups.' },
      { q: 'What is a product-qualified lead (PQL)?', o: ['A free or trial account whose usage shows buying intent', 'A lead bought from a list', 'A customer who asked for a refund', 'A lead scored only by job title'], a: 0,
        why: 'PQLs come from product usage, for example 20+ active users, so sales calls accounts where value is already proven.' },
      { q: 'A ¥3k-a-month tool adds a field sales team for every deal. What is the likely result?', o: ['Higher NRR', 'Faster time to value', 'Lower churn', 'The cost per deal eats the margin'], a: 3,
        why: 'Sales-led motions cost a lot per deal. They fit large contracts, not cheap self-serve plans.' },
      { q: 'How is customer success different from support?', o: ['It only handles bugs', 'It works ahead on onboarding, adoption, health and renewals', 'It is part of the sales team’s commission', 'It is only for free users'], a: 1,
        why: 'Support reacts to problems. Customer success plans adoption and owns the renewals and expansion behind NRR.' }
    ],
    tryit: {
      task: '<b>Pick the motion.</b> Product X costs ¥5k a month per team and sets up in 10 minutes. Product Y costs ¥2M a year, needs a security review and an integration project. Which growth motion fits each, and what would you measure first?',
      hint: 'Match the cost of selling to the size of the deal.',
      solution: 'X: product-led. Measure signup → activation → paid conversion and time to value; add sales only for big PQL accounts. Y: sales-led with a pilot. Measure qualified pipeline, win rate, cycle length and onboarding time; customer success owns renewal and expansion.',
      lang: 'notes'
    }
  },
  'billing-revrec': {
    quiz: [
      { q: 'A ¥1,200k annual plan is paid on 1 April. How much revenue is recognised by 30 June?', o: ['¥1,200k', '¥300k', '¥400k', '¥100k'], a: 1,
        why: 'Revenue is recognised as the service is delivered: ¥100k a month for three months = ¥300k.' },
      { q: 'In the same case, what is the ¥900k still unearned on 30 June?', o: ['Accounts receivable', 'Bookings', 'Deferred revenue', 'Expansion MRR'], a: 2,
        why: 'Cash received for service not yet delivered is deferred revenue, a liability until it is earned.' },
      { q: 'Which system should be the source for the MRR bridge?', o: ['The billing system’s subscription data', 'Deal amounts typed in the CRM', 'The bank statement', 'The marketing automation tool'], a: 0,
        why: 'Billing holds what customers actually subscribe to and pay. CRM deal amounts can differ from what was finally billed.' },
      { q: 'What is dunning?', o: ['Charging part of a month after an upgrade', 'Recognising revenue over time', 'Counting usage events', 'Retrying failed payments and reminding customers before suspension'], a: 3,
        why: 'Dunning recovers failed card or bank payments. Good dunning reduces involuntary churn.' }
    ],
    tryit: {
      task: '<b>Three numbers.</b> On 1 October a customer signs a two-year contract worth ¥4,800k and is invoiced ¥2,400k for the first year. What are the bookings, billings and revenue for October, and what is the MRR?',
      hint: 'Bookings = contract signed; billings = invoiced; revenue = delivered.',
      solution: 'Bookings ¥4,800k (whole contract). Billings ¥2,400k (first-year invoice). October revenue ¥200k (¥4,800k ÷ 24 months). MRR ¥200k. Deferred revenue after October payment is ¥2,200k.',
      lang: 'notes'
    }
  }
});
