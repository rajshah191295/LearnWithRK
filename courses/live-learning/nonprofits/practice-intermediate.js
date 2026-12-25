/* Non-profits & NGOs track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, organisations and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'impact-measurement': {
    quiz: [
      { q: '96 of 160 finishers found jobs; a similar waiting-list group found work at 35%. How many extra jobs did the programme cause?',
        o: ['96', '56', '40', '60'], a: 2,
        why: '160 × 35% = 56 would have found work anyway. 96 − 56 = 40 extra jobs: that is the impact the programme caused.' },
      { q: 'Which of these is an outcome, not an output?',
        o: ['9,600 training hours delivered', '160 people finished the course', '200 people enrolled', '96 people in a job six months later'], a: 3,
        why: 'Hours, finishers and enrolments count what the programme did. Being in a job is a change for the participant: an outcome.' },
      { q: 'The budget is ¥24M. What is the cost per extra job?',
        o: ['¥600,000', '¥250,000', '¥150,000', '¥428,571'], a: 0,
        why: '¥24M ÷ 40 extra jobs = ¥600,000. Per job it is ¥250,000 and per finisher ¥150,000; only the cost per extra job subtracts what would have happened anyway.' },
      { q: 'Why use a comparison group such as the waiting list?',
        o: ['It makes the report longer', 'To estimate what would have happened without the programme', 'Funders require exactly 35%', 'To find more volunteers'], a: 1,
        why: 'The comparison group estimates the counterfactual. Without it, you would claim outcomes that would have happened anyway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A funder’s form asks for “the number of people helped”. Komorebi Next Step had 200 enrolled, 160 finishers and 96 in work. Write the answer you would give, in 3–4 sentences.',
      hint: 'Give more than one number, say what each means, and be honest about the comparison.',
      solution: '200 young people enrolled and 160 finished the course (outputs). Six months later 96 of the finishers were in work, 60% (outcome). A similar group on our waiting list found work at 35%, so we estimate the programme caused about 40 extra jobs, at around ¥600,000 each. The comparison is not perfect (small group, phone follow-up), and we are improving it next year.',
      lang: 'notes'
    }
  },
  'fundraising-funnel': {
    quiz: [
      { q: '500 people made a first gift; 200 gave again within a year. What is the retention rate?',
        o: ['20%', '40%', '25%', '60%'], a: 1,
        why: '200 ÷ 500 = 40%. Most organisations lose more donors at this step than anywhere else.' },
      { q: 'The appeal cost ¥1.5M and found 500 new donors. What was the cost per donor?',
        o: ['¥5,000', '¥300', '¥30,000', '¥3,000'], a: 3,
        why: '¥1,500,000 ÷ 500 = ¥3,000. With a ¥5,000 first gift, the margin is thin: value comes from later gifts.' },
      { q: 'A monthly donor gives ¥24,000 a year with 85% retention. Roughly what is their lifetime value?',
        o: ['¥160,000', '¥24,000', '¥28,235', '¥204,000'], a: 0,
        why: 'Yearly giving ÷ (1 − retention) = ¥24,000 ÷ 0.15 = ¥160,000: far more than a one-off donor.' },
      { q: 'A donor record says “Phone: no calls”. A caller wants to ask them for a bigger gift. What should happen?',
        o: ['Call once; it is for a good cause', 'Call from a personal phone instead', 'Do not call; respect the preference and use a channel they agreed to', 'Delete the record'], a: 2,
        why: 'Consent and preferences in the CRM must be respected. Breaking them damages trust and may break the law.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Komorebi’s retention is 40%. Plan three changes for the next 90 days after a first gift to raise it, with one measure for each.',
      hint: 'Think of thanks, reporting back, and an easy next step.',
      solution: '1) Thank every new donor within 48 hours with a personal email and the receipt; measure: share thanked within 48 hours. 2) At three months, send a short report on what the gift did, with a photo and a story; measure: open rate and replies. 3) Offer monthly giving with a clear example of what ¥2,000 a month pays for; measure: share of new donors who switch to monthly. Track 12-month retention by campaign.',
      lang: 'notes'
    }
  },
  'volunteer-management': {
    quiz: [
      { q: '200 people signed up and 70 are active after three months. What share is that?',
        o: ['70%', '35%', '50%', '20%'], a: 1,
        why: '70 ÷ 200 = 35%. Like a sales funnel, watch where people drop, usually before orientation and before the first shift.' },
      { q: 'Why must tutors be screened before they meet any child?',
        o: ['Safeguarding: to protect children from harm', 'To check their maths grades only', 'Because volunteers must pay a fee', 'It is optional for short sessions'], a: 0,
        why: 'Work with children needs interviews, references, a code of conduct and training before anyone starts.' },
      { q: '70 active volunteers give 8 hours a month each. How many hours is that per month?',
        o: ['78', '5,600', '560', '700'], a: 2,
        why: '70 × 8 = 560 hours a month: worth reporting to funders and the board.' },
      { q: 'Many new volunteers wait a month for a first shift and then disappear. What is the best fix?',
        o: ['Recruit twice as many people', 'Stop running orientations', 'Ask them to pay a deposit', 'Run orientations more often and give a first shift within two weeks'], a: 3,
        why: 'Speed matters: the longer the wait, the bigger the drop. Recruiting more people does not fix a leaky pipeline.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A company offers 30 staff for one volunteering day next month. Komorebi works with children. Write a short plan (4–5 points) for the day.',
      hint: 'Think about which tasks suit a one-day group without screening, and what you need from the company.',
      solution: 'Choose tasks with no direct contact with children, such as painting the centre, sorting books or packing meal kits. Agree numbers, date and a company contact in writing. Prepare a short safety and conduct briefing, materials and a staff lead for every 10 volunteers. Thank them with a photo and a short story of what their work made possible. Ask if anyone wants to become a regular, screened volunteer.',
      lang: 'notes'
    }
  },
  'nonprofit-stack': {
    quiz: [
      { q: 'Why does the donation form send card payments to a payment provider?',
        o: ['It is cheaper to store cards yourself', 'So the charity never stores card numbers', 'To avoid sending receipts', 'Because CRMs cannot record gifts'], a: 1,
        why: 'A payment provider holds the card data and handles security, so the charity does not.' },
      { q: 'Which data should never be copied into the donor CRM?',
        o: ['Records about the children and families served', 'Gift amounts', 'Email consent', 'Thank-you dates'], a: 0,
        why: 'Beneficiary data was collected for a different purpose, is sensitive, and fundraisers do not need it. It stays in case management.' },
      { q: 'What does the dashboard take from case management?',
        o: ['Full names and addresses', 'Case notes for each family', 'Counts and totals only, no names', 'Nothing at all'], a: 2,
        why: 'Aggregated numbers (how many children, outcome rates) are enough for the board and much safer.' },
      { q: 'The CRM says gifts were ¥41.8M but accounting says ¥41.2M. What should happen?',
        o: ['Use the bigger number in the report', 'Ignore it; small gaps are normal', 'Delete the CRM data', 'Reconcile: find and explain every difference'], a: 3,
        why: 'CRM and accounting totals should match each month. Differences usually come from duplicates, timing or missing fund codes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small charity keeps donors, volunteers and the people it serves in one shared spreadsheet. List the systems you would suggest, what each holds, and one rule about data between them.',
      hint: 'Separate money, volunteers and beneficiaries, and think about who needs to see what.',
      solution: 'A donor CRM for supporters (gifts, consent, receipts), linked to accounting with fund codes. A simple volunteer tool for availability, hours and screening dates. A separate, access-controlled case management system for the people served. A payment provider for online gifts. Rule: beneficiary data never flows into the CRM; the dashboard gets totals only.',
      lang: 'notes'
    }
  }
});
