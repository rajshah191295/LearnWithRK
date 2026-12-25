/* Freelancing & Consulting track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples.
 * Contract content is general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'contract-essentials': {
    quiz: [
      {
        q: 'The client goes silent for three weeks after your delivery. Which clause helps most?',
        o: ['Confidentiality', 'Liability cap', 'Acceptance', 'IP ownership'],
        a: 2,
        why: 'An acceptance clause sets a review window (here 5 business days); after it, the delivery counts as accepted and you can invoice.'
      },
      {
        q: 'In a typical freelance contract, when does ownership of the deliverables move to the client?',
        o: [
          'When work starts',
          'On full payment, while your pre-existing tools stay yours',
          'Never: freelancers always keep all rights',
          'When the client first sees a draft'
        ],
        a: 1,
        why: 'Linking the transfer to payment protects you; licensing your own reusable tools keeps them available for other projects.'
      },
      {
        q: 'What is the point of a <b>master agreement plus SOW</b> structure?',
        o: [
          'Legal terms are agreed once; each new project only needs a short scope, price and dates',
          'It lets you avoid writing down the scope',
          'It replaces the need for invoices',
          'It makes the client pay twice'
        ],
        a: 0,
        why: 'The long legal part is signed once. Each project then needs only a one-page statement of work.'
      },
      {
        q: 'A client says “Let’s skip the contract, we trust each other.” What is the best reply?',
        o: [
          'Agree, because asking for a contract looks unfriendly',
          'Refuse the project at once',
          'Ask for full payment upfront instead',
          'Say you trust them too, and that a short written agreement keeps it that way if something changes'
        ],
        a: 3,
        why: 'A friendly, short agreement protects both sides. Disputes usually start from different memories, not bad faith.'
      }
    ],
    tryit: {
      task: '<b>Write a one-page SOW checklist.</b> You will build a booking page for a yoga studio for ¥300,000. List the headings and one line of content for each, so that scope, acceptance, payment, changes, IP and exit are all covered.',
      hint: 'Use the clauses from the lesson as headings. Be specific: numbers of pages, days to review, dates and percentages.',
      solution: '# Model answer: SOW, yoga studio booking page\n- Scope: 1 booking page + confirmation email; out: payments, app\n- Deliverables: page live on their site, short how-to video\n- Acceptance: 5 business days to review, then accepted\n- Payment: 30% (¥90,000) on signing, 70% (¥210,000) on acceptance, 30 days\n- Changes: in writing, priced at ¥8,500/h before work starts\n- IP: client owns the page once paid; my code snippets stay mine (licensed)\n- Termination: 14 days notice, pay for work done\n- Note: template reviewed by a lawyer',
      lang: 'notes'
    }
  },

  'scope-creep': {
    quiz: [
      {
        q: 'A ¥637,500 fixed job grows from 60 to 86 hours with no extra pay. What is the effective rate?',
        o: ['¥10,625', '¥8,500', '¥9,291', '¥7,413'],
        a: 3,
        why: '637,500 ÷ 86 = ¥7,413, below the ¥8,300 floor. With ¥161,500 of change requests it becomes ¥9,291.'
      },
      {
        q: 'What is the right order for a change request?',
        o: [
          'Do the work → tell the client → invoice',
          'Log → estimate → price → approve in writing → schedule',
          'Approve → log → do the work → estimate',
          'Estimate → do the work → ask for approval'
        ],
        a: 1,
        why: 'The client agrees to the price and date before you start, so nobody is surprised by the invoice.'
      },
      {
        q: 'Why name small free extras as “goodwill” out loud?',
        o: [
          'So the client sees a gift, not a new normal they can expect every time',
          'Because the law requires it',
          'So you can invoice them later',
          'It has no effect; it is just politeness'
        ],
        a: 0,
        why: 'Silent extras become expectations. Named goodwill builds the relationship and keeps the scope clear.'
      },
      {
        q: 'Which request is most clearly a change, not part of the original scope “one sales dashboard”?',
        o: [
          'Fixing a wrong number on the agreed dashboard',
          'Moving a chart that overlaps the title',
          'Building a second dashboard for the warehouse team',
          'Correcting a typo in a label'
        ],
        a: 2,
        why: 'A second dashboard is new work. Fixing defects in what you agreed to deliver is part of the original job.'
      }
    ],
    tryit: {
      task: '<b>Reply to the ask.</b> Mid-project, the client writes: “Great work! Could you also add a page for our Osaka branch? Should be quick.” Write a short, friendly reply that starts a change request.',
      hint: 'Thank them, say it is outside the current scope, give an estimate, a price and the effect on the date, and ask for a written OK.',
      solution: '# Model answer\nThanks, glad you like it! The Osaka page is not in the current scope, so here is a quick change request:\n- Work: one branch page using the existing design\n- Estimate: 6 hours → ¥51,000\n- Timing: adds 2 days; launch moves from 10 to 12 June\nIf you reply “OK” to this email, I will start tomorrow.',
      lang: 'notes'
    }
  },

  'cash-flow': {
    quiz: [
      {
        q: 'Costs ¥450,000 a month, savings ¥900,000. How many months of runway?',
        o: ['2 months', '1 month', '4.5 months', '6 months'],
        a: 0,
        why: '900,000 ÷ 450,000 = 2 months. The lesson suggests 3–6 months as a buffer.'
      },
      {
        q: 'Under <b>月末締め翌月末払い</b>, when is an invoice for work closed on 30 April usually paid?',
        o: ['30 April', '15 May', '31 May', '30 June'],
        a: 2,
        why: 'Work is closed at month end and paid at the end of the next month: 31 May.'
      },
      {
        q: 'Why did plan A go negative in June even though the project was profitable?',
        o: [
          'The project price was too low',
          'All the money arrived in July, after three months of costs',
          'The client did not pay at all',
          'The tax office took the payment'
        ],
        a: 1,
        why: 'Profit is not cash: costs went out every month, but the single payment came in July.'
      },
      {
        q: 'Which habit helps cash flow most for a new client?',
        o: [
          'Waiting until the end of the quarter to invoice',
          'Avoiding payment talk so the client stays happy',
          'Offering 90-day payment terms',
          'Asking for a deposit and invoicing each milestone on the day it is accepted'
        ],
        a: 3,
        why: 'Deposits and milestone invoices move cash earlier and lower the risk of a big unpaid balance.'
      }
    ],
    tryit: {
      task: '<b>Plan the payments.</b> You win a ¥900,000 project over three months (May–July). Your costs are ¥400,000 a month and you have ¥500,000 saved. The client pays at the end of the next month. Propose a payment schedule that keeps your balance above zero, and show the month-end balances.',
      hint: 'Try a deposit on signing plus milestones. Write each month: start + money in − costs.',
      solution: '# Model answer (¥1,000s)\n- 30% deposit (270), paid on signing in May\n- 40% (360) for the end-of-May milestone, paid 30 June\n- 30% (270) for the end-of-June milestone, paid 31 July\n- July is handover only, so no payment waits until August\n- May: 500 + 270 − 400 = 370\n- Jun: 370 + 360 − 400 = 330\n- Jul: 330 + 270 − 400 = 200 (never below zero)',
      lang: 'notes'
    }
  }
});
