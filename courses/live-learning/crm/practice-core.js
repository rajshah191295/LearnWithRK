/* CRM & Customer Service track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data in core.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-crm': {
    quiz: [
      { q: 'What does CRM stand for?', o: ['Customer Revenue Measurement', 'Customer Relationship Management', 'Client Request Monitoring', 'Central Records Manager'], a: 1,
        why: 'Customer Relationship Management: the practice and the software of keeping one shared view of every customer.' },
      { q: 'Hoshi Parts’ details sat in 4 places and took 15 minutes to find. What is the main fix a CRM brings?', o: ['A faster laptop for the agent', 'A rule that customers must email instead of calling', 'One shared record per customer that every team updates', 'A bigger shared spreadsheet per team'], a: 2,
        why: 'The problem was scattered data. One shared record, with every activity logged, lets anyone find the history in about a minute. A spreadsheet per team keeps the data split.' },
      { q: 'Which three teams work most from the CRM in this lesson?', o: ['Sales, marketing and service', 'Finance, legal and HR', 'IT, security and facilities', 'Only the sales team'], a: 0,
        why: 'Sales tracks leads and deals, marketing runs campaigns and segments, service handles cases and tickets, all on the same customer record.' },
      { q: 'A company buys a top CRM product, but nothing improves. What is the most likely reason?', o: ['The product has too few features', 'The servers are too far away', 'Customers dislike CRM systems', 'People still keep their own sheets and do not log activities'], a: 3,
        why: 'A CRM is software plus a way of working plus clean data. Without adoption and an agreed process, the record stays empty and the shared view never appears.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small design office keeps customers in three places: an Excel sheet of clients, the owner’s email and a whiteboard of open jobs. List what one CRM record per client should hold, and three habits the team must adopt so the record stays useful.',
      hint: 'Think of the account, its people, the work in progress and the history. Then think of the moments when someone learns something new about a client.',
      solution: 'Record: company name and address; contacts (name, role, email, phone); open jobs or deals with amount and due date; open issues; a history of calls, emails and meetings.<br>Habits: (1) log every call or meeting the same day, with a one-line summary; (2) no private lists: new clients go straight into the CRM; (3) a short weekly review of open jobs from the CRM screen, not from the whiteboard.',
      lang: 'notes'
    }
  },
  'crm-records': {
    quiz: [
      { q: 'Ken fills in a web form but nobody has checked his need or budget yet. What is he in the CRM?', o: ['A contact', 'A lead', 'An account', 'An opportunity'], a: 1,
        why: 'An unchecked possible buyer is a lead. Only after qualification is he converted into a contact linked to an account, often with an opportunity.' },
      { q: 'Kumo Tools wants 50 scanners at ¥50k each. What amount goes on the opportunity?', o: ['¥0.50M', '¥5.00M', '¥2.50M', '¥1.00M'], a: 2,
        why: 'Amount = units × price = 50 × ¥50k = ¥2,500k = ¥2.50M.' },
      { q: 'Which record is the company Kumo Tools itself?', o: ['The account', 'The lead', 'The opportunity', 'An activity'], a: 0,
        why: 'The account is the company. Its people are contacts, and each possible sale is an opportunity linked to the account.' },
      { q: 'Ken uses the scanners and Ms. Abe signs orders. How should they be stored?', o: ['As two separate accounts', 'Ken as a lead, Ms. Abe as an opportunity', 'Only Ms. Abe, because she decides', 'As two contacts on the same account, with their roles'], a: 3,
        why: 'One account has many contacts. Recording each person’s role (user, decision maker) helps sales talk to the right person.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At a trade show you collect three business cards from the same company: an engineer, a purchasing manager and an IT manager. Only the engineer says they need your product this year. Describe which CRM records you create and how they link.',
      hint: 'How many companies are there? How many people? Is there a real possible sale yet?',
      solution: 'Import all three as leads (or contacts if the company is already a customer). Qualify the engineer’s need: if budget, timing and a decision maker are confirmed, convert into one account (the company), three contacts with roles (engineer = user, purchasing = decides, IT = influencer) and one opportunity with an estimated amount and close date. Log the trade-show conversation as an activity on the account.',
      lang: 'notes'
    }
  },
  'sales-pipeline': {
    quiz: [
      { q: 'The six deals add up to ¥13.50M. What does this total tell you?', o: ['The revenue you will surely get', 'The total value of all open deals, before win chances', 'The weighted forecast', 'Last quarter’s sales'], a: 1,
        why: 'The pipeline is the plain sum of open amounts. Many of these deals will not close, so you weight them to forecast.' },
      { q: 'A ¥2.50M deal in Proposal (50%) and a ¥4.00M deal in Qualify (10%). What do they add to the weighted forecast?', o: ['¥6.50M', '¥3.25M', '¥0.65M', '¥1.65M'], a: 3,
        why: '¥2.50M × 0.5 + ¥4.00M × 0.1 = ¥1.25M + ¥0.40M = ¥1.65M.' },
      { q: 'Pipeline ¥13.50M, target ¥4.00M. What is the coverage?', o: ['3.4×', '0.3×', '1.2×', '9.5×'], a: 0,
        why: '¥13.50M ÷ ¥4.00M ≈ 3.4×. Around 3× is a common rule of thumb, but your own win rate decides what is enough.' },
      { q: 'Sora Clinic has had no activity for 45 days. What is the best action?', o: ['Move it to Negotiate to keep the forecast up', 'Delete it at once without asking', 'Ask the owner for a next step and a new date, or close it as lost', 'Raise its amount'], a: 2,
        why: 'Stale deals make the forecast look better than it is. Either the rep sets a real next step, or the deal is closed as lost with a reason.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s pipeline: ¥6M in Discover (25%), ¥8M in Proposal (50%), ¥2M in Negotiate (75%). The quarter target is ¥5M. Compute the pipeline, the weighted forecast and the coverage, and say whether you are worried.',
      hint: 'Pipeline is the plain sum. Weighted multiplies each amount by its stage chance. Coverage is pipeline ÷ target.',
      solution: 'Pipeline = 6 + 8 + 2 = ¥16M.<br>Weighted = 6 × 0.25 + 8 × 0.5 + 2 × 0.75 = 1.5 + 4 + 1.5 = ¥7M.<br>Coverage = 16 ÷ 5 = 3.2×.<br>On paper this is fine (weighted ¥7M is above the ¥5M target), but only ¥2M is in late stages. I would check that the Proposal deals are real (recent activity, a decision date) before trusting the forecast.',
      lang: 'notes'
    }
  },
  'customer-journey': {
    quiz: [
      { q: 'Which order of stages is correct?', o: ['Purchase → awareness → onboarding → consideration → loyalty', 'Awareness → consideration → purchase → onboarding → loyalty', 'Consideration → awareness → loyalty → purchase → onboarding', 'Onboarding → purchase → awareness → loyalty → consideration'], a: 1,
        why: 'Customers first hear of you, then compare, then buy, then start using the product, and finally renew and refer.' },
      { q: '160 leads became 40 opportunities. What is the conversion rate?', o: ['4%', '40%', '75%', '25%'], a: 3,
        why: 'Conversion = next stage ÷ this stage = 40 ÷ 160 = 25%.' },
      { q: '12 new customers, 9 stay after onboarding. Where should the team look first?', o: ['Onboarding: 25% are lost there', 'The ad budget, because awareness is the biggest number', 'The contract template', 'Nowhere: 9 of 12 is normal'], a: 0,
        why: 'Losing a quarter of newly won customers is a big leak late in the journey, after all the effort of winning them. The lesson found a six-week setup behind it.' },
      { q: 'What is a “moment of truth”?', o: ['The day the contract is signed', 'A legal check before purchase', 'A touchpoint that strongly shapes the customer’s view, such as the first problem', 'The last step of the funnel report'], a: 2,
        why: 'Moments of truth are the touchpoints customers remember, like the first support call or the first week of use. They decide loyalty more than ads do.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A gym chain counts 5,000 website visits, 400 trial sign-ups, 120 memberships and 60 members still active after 3 months. Find the weakest step and suggest one CRM-supported fix.',
      hint: 'Compute the conversion between each pair of stages. Then think about what the CRM could trigger at that moment.',
      solution: 'Visits → trials: 400 ÷ 5,000 = 8%. Trials → members: 120 ÷ 400 = 30%. Members → active after 3 months: 60 ÷ 120 = 50%.<br>The weakest step is keeping new members (half are lost). Fix: in the CRM, flag members with no visit for 10 days and trigger a call or a message from a trainer, and log the outcome; review the flag list weekly.',
      lang: 'notes'
    }
  }
});
