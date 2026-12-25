/* Insurance track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'underwriting': {
    quiz: [
      { q: 'Base premium ¥60,000; Yui is under 26 (×1.5) and drives high mileage (×1.2), with no discount. What is her premium?',
        o: ['¥72,000', '¥90,000', '¥108,000', '¥162,000'], a: 2,
        why: '¥60,000 × 1.5 × 1.2 = ¥108,000. Factors multiply; they do not add.' },
      { q: 'Daichi has had 3 claims in 3 years. What does the <b>referral rule</b> do?',
        o: ['Sends the case to a human underwriter to decide price and terms', 'Declines him automatically', 'Gives him the standard price', 'Cancels his previous policies'], a: 0,
        why: 'A referral rule does not decide; it routes the cases the price list cannot judge to a person, who here added a 30% loading and a higher deductible.' },
      { q: 'An applicant had a back operation. The insurer covers everything except back treatment. Which outcome is this?',
        o: ['Accept with loading', 'Decline', 'Accept at standard terms', 'Accept with an exclusion'], a: 3,
        why: 'An exclusion leaves one known risk out of the cover. A loading would have raised the price instead.' },
      { q: 'What is 告知 (kokuchi) in Japanese life insurance?',
        o: ['The agent’s commission', 'The applicant’s duty to answer the health questions truthfully', 'The cooling-off period', 'A medical exam by the insurer’s doctor'], a: 1,
        why: 'The applicant must disclose the facts the insurer asks about. Hiding a known illness can let the insurer cancel the contract.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede wants to auto-accept more motor applications. Today 780 of 1,000 are accepted straight through. Propose two rule changes and say how you would check they are safe.',
      hint: 'Look at what the 180 referred cases have in common and how underwriters decided them. Then think about measuring results after the change.',
      solution: '1. Find referral rules where underwriters almost always accept at standard terms (for example, a single small claim): auto-accept those, perhaps with a small loading.\n2. Use more data at quote time (verified no-claims history from the industry database where available) so fewer cases need a person.\nSafety: run the new rules in “shadow mode” first (log the decision but still refer), compare with the underwriters’ decisions, then switch on and track the loss ratio of auto-accepted business month by month, with a rollback plan.',
      lang: 'notes'
    }
  },
  'policy-admin': {
    quiz: [
      { q: 'What is the right order of the policy lifecycle?',
        o: ['Issue → quote → bind → renewal', 'Quote → bind → issue → mid-term change → renewal', 'Bind → quote → renewal → issue', 'Quote → renewal → bind → issue'], a: 1,
        why: 'A quote is an offer; binding confirms the cover; issuing produces the documents; changes and renewal come later.' },
      { q: 'Annual premium ¥36,000 rises to ¥72,000 when a driver is added with 6 months left. What is the extra charge?',
        o: ['¥36,000', '¥72,000', '¥9,000', '¥18,000'], a: 3,
        why: 'Extra = (¥72,000 − ¥36,000) × 6 ÷ 12 = ¥18,000. Changes are charged pro-rata for the time left.' },
      { q: 'Why must the policy admin system keep <b>versions</b> of a policy?',
        o: ['To decide a claim on the cover that applied on the loss date', 'To make the database smaller', 'Because regulators ban updates', 'To speed up quotes'], a: 0,
        why: 'A claim may come in after a change. The handler must know exactly what was covered on the day of the accident.' },
      { q: 'In the sample architecture, which system is the <b>system of record</b> for policies?',
        o: ['The rating engine', 'The data warehouse', 'The policy admin system (PAS)', 'The agent portal'], a: 2,
        why: 'The PAS holds the policy record. Rating calculates prices, the warehouse copies data for analysis, and the portal is a channel.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede’s 30-year-old mainframe PAS makes every new product take 9 months. The board asks for a plan. Write 4–5 steps.',
      hint: 'Avoid a single big switch-over. Think about APIs, which products move first, and what happens to old policies.',
      solution: '1. Put an API layer in front of the old PAS so channels stop talking to it directly.\n2. Choose a modern PAS and launch one new, simple product on it first (for example a new travel product).\n3. Migrate existing products one by one at renewal, keeping the history readable for claims.\n4. Run both systems in parallel for a while and reconcile policy counts and premiums every month.\n5. Retire the mainframe only when the last product has moved and the history is archived; measure time-to-market for new products as the main KPI.',
      lang: 'notes'
    }
  },
  'claims-process': {
    quiz: [
      { q: 'What does <b>FNOL</b> stand for?',
        o: ['Final notice of liability', 'First notice of loss', 'Fixed net of loss', 'Fast notice of lapse'], a: 1,
        why: 'First notice of loss: the first report of a claim. Good FNOL data speeds every later step.' },
      { q: 'Hana’s repair costs ¥480,000 and her deductible is ¥50,000. What does Kaede pay?',
        o: ['¥430,000', '¥480,000', '¥530,000', '¥300,000'], a: 0,
        why: '¥480,000 − ¥50,000 = ¥430,000. ¥300,000 was only the first reserve, the average for that kind of claim.' },
      { q: 'What is <b>IBNR</b>?',
        o: ['Claims paid this year', 'The deductible on a policy', 'An estimate for claims that have happened but are not yet reported', 'Money recovered from the party at fault'], a: 2,
        why: 'Incurred but not reported. Actuaries estimate it from past reporting patterns; case reserves cover only known claims.' },
      { q: '550 fast-track claims take 2 days, 400 adjuster claims 18 days, 50 SIU claims 40 days. What is the average cycle time?',
        o: ['20 days', '2 days', '18 days', '10.3 days'], a: 3,
        why: '(550 × 2 + 400 × 18 + 50 × 40) ÷ 1,000 = 10,300 ÷ 1,000 = 10.3 days. Report each lane too: the average hides the long cases.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Customers complain that simple windscreen claims take two weeks. Sketch a better path from FNOL to payment, and name two controls against fraud or overpayment.',
      hint: 'Which steps does a small, clear claim really need? What could the system check by itself?',
      solution: 'Path: FNOL in the app with photos and the glass shop’s quote → automatic checks (policy in force, glass cover included, amount under a limit, no recent similar claim) → straight-through approval → pay the partner glass shop directly → close. Target: 1–2 days.\nControls: an amount limit above which a person checks; a fraud score with rules such as several glass claims in a year or a shop with unusual prices, sending those to a handler; random sample audits of fast-track claims to measure leakage.',
      lang: 'notes'
    }
  },
  'insurance-kpis': {
    quiz: [
      { q: 'A ¥120,000 annual policy is written on 1 October. The year ends on 31 March. How much premium is <b>earned</b> this year?',
        o: ['¥120,000', '¥60,000', '¥30,000', '¥90,000'], a: 1,
        why: 'Six of twelve months of cover have been given: ¥120,000 × 6 ÷ 12 = ¥60,000. The rest is unearned premium.' },
      { q: 'Earned premium 80, incurred losses 52, expenses 26 (¥ billion). What is the <b>combined ratio</b>?',
        o: ['65%', '32.5%', '97.5%', '102.5%'], a: 2,
        why: 'Loss ratio 52 ÷ 80 = 65%; expense ratio 26 ÷ 80 = 32.5%; combined = 97.5%, a small underwriting profit.' },
      { q: 'Motor 100%, fire 80%, liability 120%. What should management look at first?',
        o: ['Liability pricing and underwriting', 'Fire, because it is the smallest', 'Nothing: the total is below 100%', 'Motor, because it is the largest'], a: 0,
        why: 'Liability loses 20 yen per 100 yen of premium. The healthy total hides it.' },
      { q: '10,000 life policies were sold; 8,900 are in force at month 13. What is the 13th-month <b>persistency</b>?',
        o: ['11%', '81%', '100%', '89%'], a: 3,
        why: '8,900 ÷ 10,000 = 89%. Early lapses mean the cost of selling is never earned back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The CFO says “Our loss ratio is 65%, so all is fine.” Write three questions you would ask before agreeing.',
      hint: 'Think about the definition, the trend over years, the mix by line, and what is not in the loss ratio.',
      solution: '1. What is the expense ratio? With 32.5% expenses the combined ratio is 97.5%: only a thin profit.\n2. How does it look by line and by year? Liability at 80% losses plus 40% expenses is losing money, and one catastrophe year can change everything.\n3. Are reserves adequate? If case reserves or IBNR are too low, the 65% is understated; check how past years’ estimates developed.',
      lang: 'notes'
    }
  }
});
