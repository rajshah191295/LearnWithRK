/* SaaS Business track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and example prices). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'security-compliance': {
    quiz: [
      { q: 'What does a SOC 2 Type II report show that Type I does not?', o: ['That the company is profitable', 'That controls actually worked over a period of time', 'That the product has no bugs', 'That data is stored in Japan'], a: 1,
        why: 'Type I looks at control design at one point in time; Type II tests that the controls operated over months.' },
      { q: 'In Japan, which programme matters when selling cloud services to government bodies?', o: ['ISMAP', 'PCI DSS', 'HIPAA', 'SOX'], a: 0,
        why: 'ISMAP is Japan’s security assessment programme for cloud services used in government procurement.' },
      { q: 'Under GDPR terms, a bank stores its customers’ data in your SaaS. What is your usual role?', o: ['Controller', 'Data subject', 'Regulator', 'Processor'], a: 3,
        why: 'The bank decides why the data is used (controller); the SaaS vendor processes it on the bank’s behalf (processor).' },
      { q: 'Reviews take 75 days per deal. Which step shortens them most?', o: ['Lowering the price', 'Adding more features', 'Sharing audit reports and reusing a reviewed answer library', 'Skipping the data processing agreement'], a: 2,
        why: 'Most questions repeat from deal to deal. Ready evidence and reviewed answers cut weeks of back-and-forth.' }
    ],
    tryit: {
      task: '<b>Plan the trust work.</b> Your SaaS is starting to sell to Japanese banks and one city office. Deals stall in security review. List the five things you would prepare in the next six months, in order.',
      hint: 'Think evidence, documents, contracts, data location and ownership.',
      solution: '1) Start a SOC 2 Type II or ISO/IEC 27001 audit now, since evidence takes months. 2) Build a reviewed answer library for common questionnaires. 3) Publish a trust centre with policies and the sub-processor list. 4) Prepare a standard DPA covering APPI and GDPR. 5) Confirm data can stay in a Japan region, and check the ISMAP path for the city office.',
      lang: 'notes'
    }
  },
  'sla-reliability': {
    quiz: [
      { q: 'How many minutes of downtime does 99.9% allow in a 30-day month?', o: ['4.32', '43.2', '432', '8.76'], a: 1,
        why: '43,200 minutes × 0.1% = 43.2 minutes.' },
      { q: 'A 95-minute outage happens in a 30-day month. What is the uptime?', o: ['About 99.78%', 'About 99.9%', 'About 99.0%', 'About 99.97%'], a: 0,
        why: '(43,200 − 95) ÷ 43,200 ≈ 99.78%.' },
      { q: 'Why is a missed SLA often more expensive than the service credit?', o: ['Credits are tax deductible', 'Credits are paid in cash at once', 'Engineers must be paid overtime', 'Customers may not renew, and that loses a full year of ARR'], a: 3,
        why: 'A ¥25k credit is small next to a ¥3,000k renewal put at risk by lost trust.' },
      { q: 'In a risk register, what should every top risk have?', o: ['A likelihood only', 'A named owner and a plan', 'A press release', 'A zero score'], a: 1,
        why: 'Scoring tells you what matters; an owner and a plan make sure something is done about it.' }
    ],
    tryit: {
      task: '<b>Price an SLA.</b> Your Enterprise plan (12 customers at ¥400k a month) promises 99.95%. Credits: 10% below 99.95%, 25% below 99.0%. In a 30-day month you are down 50 minutes. What is the uptime and the credit cost? What would you do next?',
      hint: 'Allowed downtime at 99.95% is 21.6 minutes.',
      solution: 'Uptime = (43,200 − 50) ÷ 43,200 ≈ 99.88%: below 99.95%, above 99.0%, so a 10% credit. Credit = 12 × ¥400k × 10% = ¥480k. Next: publish a postmortem, fix the root cause, call each customer before renewal, and track the error budget weekly.',
      lang: 'notes'
    }
  },
  'ai-features-margin': {
    quiz: [
      { q: 'Why does an AI feature change SaaS gross margin more than most features?', o: ['It needs a bigger sales team', 'It must be sold separately', 'Every request has an inference cost that grows with usage', 'It is not allowed in annual plans'], a: 2,
        why: 'Normal features cost little per use. Model calls cost money every time, so heavy usage raises cost of revenue.' },
      { q: 'A ¥80k plan costs ¥16k to serve, plus 12,000 AI requests at ¥2. What is the gross margin?', o: ['80%', '70%', '63%', '50%'], a: 3,
        why: 'Cost = 16 + 24 = ¥40k; margin = (80 − 40) ÷ 80 = 50%.' },
      { q: 'What does an allowance plus overage price do?', o: ['Covers most users in the plan and makes heavy users pay for extra use', 'Removes AI cost completely', 'Makes every customer pay more', 'Turns AI into one-off revenue'], a: 0,
        why: 'Light and typical users pay nothing extra; heavy users pay per request above the allowance, so price follows value and cost.' },
      { q: 'Which is a sound guardrail for an AI feature in B2B SaaS?', o: ['Train on all customer data by default', 'Test changes on an evaluation set before release', 'Hide AI costs from finance', 'Let AI send replies to customers with no review'], a: 1,
        why: 'An evaluation set catches quality drops before customers see them. Consent for training and human review protect trust too.' }
    ],
    tryit: {
      task: '<b>Fix the margin.</b> A ¥50k plan costs ¥10k to serve. AI requests cost ¥3 each. Users: 60% make 1,000 requests, 30% make 4,000, 10% make 15,000. Find each segment’s gross margin and propose an allowance and overage price.',
      hint: 'AI cost = requests × ¥3. Margin = (price − cost) ÷ price.',
      solution: 'Costs: ¥13k, ¥22k, ¥55k. Margins: 74%, 56%, −10% (heavy users lose money). Option: 4,000 requests included, ¥6 per extra. Heavy users pay 11,000 × ¥6 = ¥66k more: revenue ¥116k, margin about 53%, and a spending cap stops surprises.',
      lang: 'notes'
    }
  }
});
