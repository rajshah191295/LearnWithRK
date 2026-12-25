/* Electricity Markets & Retail track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Hoshizora Denki, example prices). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'em-forecast': {
    quiz: [
      { q: 'When is a retailer\'s plan for a slot final in Japan?',
        o: ['At 10:00 the day before', 'At gate closure, one hour before the slot starts', 'At the end of the slot', 'At the end of the month'], a: 1,
        why: '10:00 the day before is when day-ahead bids close. Intraday trading and plan changes continue until gate closure, one hour before each slot.' },
      { q: 'In a slot the plan was 5.6 MWh and customers used 5.9 MWh. What is Hoshizora\'s position?',
        o: ['Long 0.3 MWh', 'Balanced', 'Short 0.3 MWh, settled at the imbalance price', 'Short 5.9 MWh'], a: 2,
        why: 'Customers used more than was planned and bought, so the retailer is short by the difference, 0.3 MWh, and pays the imbalance price for it.' },
      { q: 'Why did a 3.1% forecast error cost ¥5,900 more than buying the right amount at spot?',
        o: ['The imbalance price was higher than spot in the short slots', 'JEPX charged a late fee', 'The meters rounded up', 'Long positions are always fined'], a: 0,
        why: 'Shortfalls were settled at imbalance prices above the spot price, while the small surplus earned less. The difference is the cost of the miss.' },
      { q: 'Plan and actual over 6 slots differ by +0.1, +0.3, +0.3, −0.1, −0.1, +0.1 MWh, and actual use totals 32.4 MWh. What is the forecast error?',
        o: ['0.6 ÷ 32.4 = 1.9%', '0.8 ÷ 32.4 = 2.5%', '0.3 ÷ 32.4 = 0.9%', '1.0 ÷ 32.4 = 3.1%'], a: 3,
        why: 'Use the absolute misses, because each slot is settled on its own: 0.1 + 0.3 + 0.3 + 0.1 + 0.1 + 0.1 = 1.0 MWh. Netting them (0.6) hides half the error.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 08:00 a new weather forecast says this evening will be 3 °C colder than expected. Day-ahead bids closed yesterday. Write the steps the trading desk should take before 17:00, and why.',
      hint: 'Think about which market is still open, and the deadline for each evening slot.',
      solution: '1) Re-run the demand forecast for the evening slots with the new temperature. 2) Compare it with the current plan and purchases to find the expected shortfall per slot. 3) Buy the gap on the JEPX <b>intraday</b> market, slot by slot, before each slot\'s gate closure (one hour before). 4) Update the plan with OCCTO. Buying now usually costs less than paying the imbalance price on a cold evening.',
      lang: 'notes'
    }
  },
  'em-systems': {
    quiz: [
      { q: 'Which key identifies a customer\'s supply point when switching retailers in Japan?',
        o: ['The customer\'s phone number', 'The meter\'s serial number printed on the box', 'The 22-digit supply point ID (供給地点特定番号)', 'The retailer\'s contract number'], a: 2,
        why: 'Switching requests through OCCTO\'s system are keyed by the 22-digit supply point ID, which also appears on bills.' },
      { q: 'Who sends a retailer the 30-minute meter data for its customers?',
        o: ['The grid company', 'JEPX', 'The customer, by app', 'METI'], a: 0,
        why: 'The grid company owns and reads the smart meters and passes each retailer the 30-minute data for its customers.' },
      { q: 'Which system holds who the customer is, their contract and their menu?',
        o: ['The trading system (ETRM)', 'The meter data platform', 'The payment gateway', 'The CIS (customer information system)'], a: 3,
        why: 'CIS is the system of record for customers and contracts; the data platform is the system of record for what they used.' },
      { q: 'Billing produces a wrong bill. Which pair of systems should you check first?',
        o: ['JEPX and OCCTO', 'CIS (menu and contract) and the meter data platform (kWh)', 'The website and the app', 'The trading system and the payment gateway'], a: 1,
        why: 'A bill is menu × usage. Its two inputs come from CIS and the meter data platform, so most billing errors start there.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new retailer plans to start with a spreadsheet for billing and add systems later. Sketch, in 4–5 lines, the minimum set of systems and data flows it needs on day one, and the biggest risk of the spreadsheet plan.',
      hint: 'Follow one customer from sign-up to cash, and one day from forecast to plan.',
      solution: 'Minimum: a <b>CIS</b> (customers, contracts, supply point IDs, menus) linked to OCCTO for switching; a <b>meter data store</b> that loads and checks the grid company\'s 30-minute data; <b>billing</b> that reads both and produces invoices; a <b>payment and collection</b> link; and a basic <b>forecast and plan</b> process for JEPX and OCCTO. Risk: spreadsheets break at scale (960,000 readings a day for 20,000 homes), and a manual error becomes a wrong bill or a missed plan.',
      lang: 'notes'
    }
  },
  'em-kpis': {
    quiz: [
      { q: '300 of 20,000 customers leave in a month. What is the monthly churn?',
        o: ['0.15%', '3%', '1.5%', '15%'], a: 2,
        why: '300 ÷ 20,000 = 0.015 = 1.5% a month.' },
      { q: 'A customer brings ¥500 margin a month and monthly churn is 1.5%. What is the simple lifetime value?',
        o: ['About ¥33,300', '¥7,500', '¥6,000', '¥500,000'], a: 0,
        why: 'LTV = monthly margin ÷ monthly churn = 500 ÷ 0.015 ≈ ¥33,300. The average customer stays about 67 months.' },
      { q: 'Acquiring a customer costs ¥12,000 and they bring ¥500 a month. How long is the payback?',
        o: ['12 months', '6 months', '36 months', '24 months'], a: 3,
        why: '12,000 ÷ 500 = 24 months before the customer has paid back what it cost to win them.' },
      { q: 'Churn doubles from 1.5% to 3%. What happens to LTV ÷ CAC (CAC ¥12,000)?',
        o: ['It stays 2.8', 'It falls from 2.8 to 1.4', 'It rises to 5.6', 'It falls to 0'], a: 1,
        why: 'LTV halves from about ¥33,300 to ¥16,700, so the ratio falls from 2.8 to 1.4: growth still pays, but barely.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing proposes a comparison-site campaign: CAC ¥15,000, and the customers it brings churn at 2.5% a month with 250 kWh at ¥2.0 margin. Should Hoshizora run it? Show the numbers.',
      hint: 'Work out margin per customer per month, then LTV, then LTV ÷ CAC and payback.',
      solution: 'Margin per customer = 250 × 2.0 = ¥500 a month. LTV = 500 ÷ 0.025 = <b>¥20,000</b>. LTV ÷ CAC = 20,000 ÷ 15,000 ≈ <b>1.3</b>, and payback is 15,000 ÷ 500 = 30 months, while the average customer stays only 40 months. It barely pays and leaves no room for a cold month. Run it only with a lower fee, or a menu that reduces churn.',
      lang: 'notes'
    }
  }
});
