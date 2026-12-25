/* CRM & Customer Service track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lesson data in realworld.js. Legal points are a summary, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-b2b-rollout': {
    quiz: [
      { q: 'What is nemawashi in a project like Hikari Kiki’s?', o: ['The formal approval form with stamps', 'A data-cleaning method', 'One-to-one talks to build agreement before the formal decision', 'A training course for sales reps'], a: 2,
        why: 'Nemawashi is the informal groundwork. The ringi form that follows is the formal approval, and it moves fast when nemawashi was done well.' },
      { q: '38,000 Excel rows and 9,000 cards became 21,500 contacts. Roughly what share were duplicates?', o: ['54%', '46%', '23%', '81%'], a: 0,
        why: '38,000 + 9,000 = 47,000 records. 1 − 21,500 ÷ 47,000 ≈ 0.54, so about 54% were duplicates or merged.' },
      { q: 'Why start with a 15-rep pilot in one branch?', o: ['To save licence costs forever', 'Because the law limits rollouts', 'So other branches never need to change', 'To prove the screens and process with real reps and fix issues before scaling'], a: 3,
        why: 'A pilot finds problems cheaply and creates local champions. Active reps rose from 40% to 87% as fixes went in.' },
      { q: 'Which change did the most to make the CRM stick?', o: ['A longer training manual', 'Managers running meetings from the CRM and stopping the old Excel report', 'Adding more required fields', 'Monthly emails reminding reps to log in'], a: 1,
        why: 'When the CRM is where managers look and the old report is gone, using it is the easiest path. Double entry kills adoption.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese machinery maker asks you to plan the first 3 months of a CRM rollout for 60 reps in 4 branches. Reps distrust “HQ systems”. Write a one-page outline: stakeholders, phases, data, adoption KPIs.',
      hint: 'Think about who must agree before the ringi, which branch to pilot first, what data to bring and what to leave behind, and how you will know it works.',
      solution: 'Stakeholders: sales director (sponsor), 4 branch managers, IT, two respected reps as champions; nemawashi with each before the ringi.<br>Phases: month 1 design with the pilot branch and migrate its data; month 2 pilot (15 reps) with weekly fixes and hypercare; month 3 decide go/no-go and plan the other branches.<br>Data: active customers and open deals only; dedupe; scan business cards; build group/plant/distributor hierarchy.<br>KPIs: weekly active reps (target 85%), deals updated in last 14 days, duplicates found, hours saved on reports. Stop the old Excel report when the pilot goes live.',
      lang: 'notes'
    }
  },
  'backlog-crisis': {
    quiz: [
      { q: '600 tickets arrive and 450 are solved each day. How does the backlog change?', o: ['It falls by 150 a day', 'It stays the same', 'It grows by 1,050 a day', 'It grows by 150 a day'], a: 3,
        why: 'Change = inflow − outflow = 600 − 450 = +150 a day. From 300, it reaches 1,800 after 10 days.' },
      { q: 'With 400 arriving and 550 solved a day, how long from 1,800 to 1,200?', o: ['4 days', '3 days', '6 days', '12 days'], a: 0,
        why: 'The backlog falls 150 a day, and 1,800 − 1,200 = 600, so 600 ÷ 150 = 4 days (days 11–14).' },
      { q: '70% of tickets are the same login bug. What is the best move?', o: ['Answer each one by hand, oldest first', 'Link them to one problem record, fix the bug and reply to all at once', 'Close them all without a reply', 'Raise their priority to P1'], a: 1,
        why: 'A problem record groups duplicates under one cause. One fix and one message reach every linked ticket.' },
      { q: 'Which message to customers is best during the crisis?', o: ['“We are very busy, please be patient.”', 'No message until it is over', 'An honest status with a date based on the burn-down, updated as it changes', 'A promise to answer everyone today'], a: 2,
        why: 'Honest, specific updates reduce “any news?” tickets and keep trust. Promises the maths cannot meet make it worse.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team has 2,400 open tickets. 500 arrive a day and you solve 420. Your boss wants the backlog under 400 in two weeks (10 working days). Show the maths and a plan that could reach it.',
      hint: 'First find the daily change now. Then work out the daily burn-down you need, and split it between less inflow and more outflow.',
      solution: 'Now: 500 − 420 = +80 a day, so the backlog grows.<br>Needed: (2,400 − 400) ÷ 10 = 200 a day of net burn-down, so outflow must beat inflow by 200.<br>Plan: cut inflow by ~120 (help article and in-app message for the top issue, link duplicates to a problem record, fix the cause) to 380; raise outflow by ~200 (swarm, overtime, temps on simple tickets, bulk replies) to 580. 580 − 380 = 200 a day → about 400 in 10 days. Report daily against this burn-down and give customers honest dates.',
      lang: 'notes'
    }
  },
  'customer-data-privacy': {
    quiz: [
      { q: 'Under APPI, what must a company do with the purpose of using personal information?', o: ['Nothing, if the data is in Japan', 'Specify it and make it known; other purposes generally need consent', 'Register it with the police', 'Keep it secret from customers'], a: 1,
        why: 'APPI requires the purpose of use to be specified and notified or published. Using data beyond that purpose generally needs the person’s consent.' },
      { q: 'An export of 1,200 members leaked. Why must Mirai Mart report it to the PPC?', o: ['Every leak of any size must be reported within 24 hours', 'Only because card numbers were included', 'Reporting is voluntary in Japan', 'It affects over 1,000 people, one of the cases where APPI requires a report'], a: 3,
        why: 'Since April 2022, APPI requires reports for certain leaks, including those affecting more than 1,000 people, plus notice to the people affected.' },
      { q: 'What is the GDPR deadline for notifying the supervisory authority of a breach that risks people’s rights?', o: ['72 hours after becoming aware', '30 days', '1 year', 'There is no deadline'], a: 0,
        why: 'GDPR Article 33 asks for notification within 72 hours of becoming aware, where the breach is likely to be a risk to people.' },
      { q: 'Which CRM setting best follows the “least privilege” idea?', o: ['Everyone sees every field, to save time', 'Only the CEO can see customer data', 'Agents see masked phone and card numbers; exports are limited and logged', 'Marketing can export full lists any time'], a: 2,
        why: 'Each role gets just the data its work needs; sensitive fields are masked; exports are rare, named and logged.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your new CRM sign-up form asks for name, email, phone, full birth date, gender, annual income and home address, and has one pre-ticked box: “Send me offers and share my data with partners”. List what you would change and why.',
      hint: 'Check each field against a stated purpose. Then look at how consent is asked: is it free, specific and separate?',
      solution: 'Fields: keep name and email (account and order updates); phone and address only if you deliver goods or call customers; replace full birth date with birth month if it is only for a birthday coupon; drop gender and annual income unless a stated purpose truly needs them.<br>Consent: split into separate, unticked choices: “email offers”, “LINE offers”, and “share with named partners”. Show the purpose of use and a link to the privacy notice next to the form. Store each choice with a date in the CRM and make automation check it.',
      lang: 'notes'
    }
  }
});
