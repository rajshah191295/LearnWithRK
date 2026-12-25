/* Startup Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sb-customer-interviews': {
    quiz: [
      { q: 'Which question gives the most <b>reliable</b> information?',
        o: ['“Would you use an app like this?”', '“Tell me about the last time you entered intake forms.”', '“Do you like our idea?”', '“How much would you pay for it?”'], a: 1,
        why: 'It asks about a real past event. The others ask for opinions or guesses about the future, which polite people inflate.' },
      { q: 'A clinic manager says “Great idea, I’d definitely buy it!” What is that worth?',
        o: ['Strong validation: count it as a sale', 'Medium validation: half a sale', 'Very little: a compliment costs nothing', 'Proof of product–market fit'], a: 2,
        why: 'Compliments sit at the bottom of the commitment ladder. Ask for time, an introduction or money to test it.' },
      { q: 'Put the commitment ladder in order, from weakest to strongest.',
        o: ['Money → reputation → time → compliment', 'Compliment → time → reputation → money', 'Time → compliment → money → reputation', 'Reputation → money → compliment → time'], a: 1,
        why: 'Each rung costs the customer more: nothing, then time, then their name with their boss, then money.' },
      { q: 'Instead of “How much would you pay?”, what should Aya ask?',
        o: ['“Would ¥50,000 be too much?”', '“What do you spend today on handling forms, in time or money?”', '“Do you think the price is fair?”', '“Would your friends pay for it?”'], a: 1,
        why: 'Current spending on workarounds is a fact. A price they imagine is a guess, often too high or too low.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these three weak questions into strong ones: (1) “Would you use a shift-swap app?” (2) “Is this a good idea?” (3) “How much would you pay?”',
      hint: 'Turn each one into a question about a specific past event or what they spend today.',
      solution: '(1) “Tell me about the last time someone needed to swap a shift. What happened?” (2) “What have you tried to make swaps easier? What happened with it?” (3) “How much time do you or your managers spend on swaps each week, and does anyone pay for a tool now?” End with a commitment ask: “Could we test it with your store next month?”',
      lang: 'notes'
    }
  },
  'sb-validation': {
    quiz: [
      { q: '2,400 people visit and 192 sign up. The pass line was 5%. What is the result?',
        o: ['4.0%: fail', '8.0%: pass', '12.5%: pass', '19.2%: pass'], a: 1,
        why: '192 ÷ 2,400 = 0.08 = 8.0%. The line of 5% is 120 people, so 192 passes.' },
      { q: 'When should the pass line be set?',
        o: ['After seeing the first results', 'Before the test starts', 'Only if the test fails', 'At the end, by the investors'], a: 1,
        why: 'Fixing it first stops you from explaining any number as success after the fact.' },
      { q: 'Which is a <b>vanity metric</b>?',
        o: ['Paid pre-orders', 'Demos booked', 'Page views', 'Sign-up rate'], a: 2,
        why: 'Page views grow easily and change no decision. The others are behaviours that cost the customer something.' },
      { q: '30 people book demos and 6 pre-order. What share pre-ordered?',
        o: ['5%', '20%', '30%', '60%'], a: 1,
        why: '6 ÷ 30 = 0.2 = 20%, and 6 is above the pass line of 5 pre-orders.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a hypothesis for a test of your own idea in the form “We believe [who] will [do what]. We are right if [metric] ≥ [line] by [date].” Add one vanity metric you will ignore.',
      hint: 'Pick a behaviour you can count (sign-up, booking, payment) and a date no more than two or three weeks away.',
      solution: 'We believe office managers at 20–50-person firms will book a demo of a desk-booking tool. We are right if 4% or more of 1,500 visitors sign up and 15 or more book a demo within 14 days. Ignore: social media likes on the launch post.',
      lang: 'notes'
    }
  },
  'sb-unit-economics': {
    quiz: [
      { q: 'ARPU is ¥10,000 a month with an 80% gross margin and 4% monthly churn. What is LTV?',
        o: ['¥200,000', '¥250,000', '¥8,000', '¥320,000'], a: 0,
        why: 'Gross profit ¥8,000 × average life (1 ÷ 0.04 = 25 months) = ¥200,000. ¥250,000 uses revenue instead of gross profit.' },
      { q: '¥3.6M of sales and marketing brings 60 new clinics. What is CAC?',
        o: ['¥6,000', '¥36,000', '¥60,000', '¥600,000'], a: 2,
        why: '¥3,600,000 ÷ 60 = ¥60,000 per new clinic.' },
      { q: 'CAC is ¥60,000 and each clinic leaves ¥8,000 gross profit a month. What is the payback period?',
        o: ['6 months', '8 months', '12 months', '7.5 months'], a: 3,
        why: '60,000 ÷ 8,000 = 7.5 months before the clinic has paid back what it cost to win.' },
      { q: 'Which change doubles LTV in this example?',
        o: ['Halving churn from 4% to 2%', 'Halving CAC', 'Doubling the ad budget', 'Adding a new sales person'], a: 0,
        why: 'Average life goes from 25 to 50 months, so LTV goes from ¥200,000 to ¥400,000. CAC changes do not touch LTV.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A coffee subscription costs ¥3,000 a month, costs ¥1,800 to serve and 10% of customers cancel each month. Ads cost ¥600,000 and bring 100 customers. Work out LTV, CAC, LTV : CAC and payback. Is it healthy?',
      hint: 'Gross profit per month first, then life = 1 ÷ churn. CAC = spend ÷ new customers.',
      solution: 'Gross profit = ¥1,200 a month. Life = 1 ÷ 0.10 = 10 months. LTV = ¥12,000. CAC = ¥600,000 ÷ 100 = ¥6,000. LTV : CAC = 2.0, payback = 5 months. Below the 3× rule of thumb: work on churn (better retention) or margin before spending more on ads.',
      lang: 'notes'
    }
  },
  'sb-pricing': {
    quiz: [
      { q: 'A tool saves a clinic 40 hours a month and staff cost ¥1,500 an hour. What is the value ceiling?',
        o: ['¥6,000', '¥40,000', '¥60,000', '¥150,000'], a: 2,
        why: '40 × ¥1,500 = ¥60,000 a month. No rational buyer pays more than the value they get.' },
      { q: 'Why is cost-plus pricing (cost × 3 = ¥6,000) risky here?',
        o: ['It is illegal in Japan', 'It ignores the ¥60,000 of value and leaves money on the table', 'It is always above the value ceiling', 'Customers cannot understand it'], a: 1,
        why: 'Cost only sets the floor. A price based on value can be higher and still be an easy yes for the customer.' },
      { q: 'At ¥10,000 a month, how much value does the clinic keep?',
        o: ['¥10,000', '¥40,000', '¥60,000', '¥50,000'], a: 3,
        why: '¥60,000 of value − ¥10,000 price = ¥50,000 kept by the clinic. That gap makes buying easy.' },
      { q: 'A platform takes 10% of each booking between salons and customers. Which business model is this?',
        o: ['Subscription', 'Marketplace (take rate)', 'One-time licence', 'Cost-plus'], a: 1,
        why: 'A fee on each deal between two sides is a marketplace take rate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your tool saves a 5-person accounting office 20 hours a month; staff cost ¥2,500 an hour, and serving one office costs ¥3,000 a month. Propose a price and three tiers.',
      hint: 'Value = hours × wage. Floor = cost to serve. Start inside 10–30% of the value.',
      solution: 'Value = 20 × ¥2,500 = ¥50,000 a month. Floor ¥3,000. Range ¥5,000–¥15,000. Price: Standard ¥9,800 (about 20% of value; the office keeps about ¥40,000). Tiers: Lite ¥4,800 (1–2 users), Standard ¥9,800 (up to 5), Plus ¥19,800 (up to 15 users, API).',
      lang: 'notes'
    }
  }
});
