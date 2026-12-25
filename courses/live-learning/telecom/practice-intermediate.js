/* Telecommunications track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcm-mobile-network': {
    quiz: [
      { q: 'Which part of a mobile network checks the SIM, sets up the data session and counts usage?',
        o: ['The core', 'The base station', 'The backhaul', 'The handset'], a: 0,
        why: 'The core authenticates subscribers, manages sessions and mobility, routes traffic and produces charging data.' },
      { q: 'A cell has 600 Mbps of capacity and 120 active users. About how much does each get?',
        o: ['15 Mbps', '50 Mbps', '5 Mbps', '600 Mbps'], a: 2,
        why: '600 ÷ 120 = 5 Mbps. With 40 users it would be 15 Mbps: capacity is shared.' },
      { q: 'A month has 43,200 minutes and a site was down for 9 minutes. What is its availability?',
        o: ['99.00%', '99.98%', '99.90%', '99.999%'], a: 1,
        why: '(43,200 − 9) ÷ 43,200 ≈ 99.98%.' },
      { q: 'Radios at a site work, but customers there have no service. What is the most likely cause?',
        o: ['Too many handovers', 'The SIM cards are too old', 'The cell is too small', 'The backhaul link to the core has failed'], a: 3,
        why: 'Without backhaul (or a working core), traffic from the site cannot reach the internet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A stadium concert next month will bring 30,000 people into two cells. Write three actions the network team should plan, and one KPI to watch on the night.',
      hint: 'Think about capacity per user, temporary equipment and backhaul.',
      solution: 'Actions: bring temporary mobile base stations (or add carriers) to split the load; check that backhaul to the site has room for the extra traffic; tune neighbour cells and handover settings for crowds moving in and out. KPI: throughput per user (and drop rate) in the stadium cells, watched live in the operations centre.',
      lang: 'notes'
    }
  },
  'tcm-oss-bss': {
    quiz: [
      { q: 'Which system reserves the phone number and eSIM profile for a new line?',
        o: ['CRM', 'Billing', 'Inventory (OSS)', 'Product catalogue'], a: 2,
        why: 'OSS inventory knows every number, SIM, site and port and reserves them for an order.' },
      { q: 'What does “order fallout” mean?',
        o: ['Orders that get stuck and need manual work', 'Orders cancelled by customers', 'Orders made online', 'Orders for handsets only'], a: 0,
        why: 'Fallout = orders that stop somewhere in the flow; here 60 of 2,000 (3.0%).' },
      { q: 'Which pair is BSS?',
        o: ['Inventory and assurance', 'Provisioning and alarms', 'Radio and transport', 'CRM and billing'], a: 3,
        why: 'BSS runs the business: CRM, catalogue, orders and billing. OSS runs the network: inventory, provisioning, assurance.' },
      { q: 'A line took 6 + 1 + 1 + 3 + 1 minutes across five stages. What is its order-to-activate time?',
        o: ['6 minutes', '12 minutes', '3 minutes', '5 minutes'], a: 1,
        why: 'Order to activate is the total time from sale to a working line: 12 minutes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Customers complain that new lines take a day to work instead of minutes. Using the systems map, list where you would look and in what order.',
      hint: 'Follow the order: CRM → order management → inventory → provisioning → billing account.',
      solution: '1) Order management: which task do slow orders wait on? 2) Inventory: are numbers or eSIM profiles running out or locked? 3) Provisioning: is activation in the core failing or queued? 4) Billing: is account creation blocking completion? Check recent changes and interface errors at the slow step, and track fallout and order-to-activate daily until it is back to minutes.',
      lang: 'notes'
    }
  },
  'tcm-usage-to-bill': {
    quiz: [
      { q: 'The same 6.5 GB data record arrives twice. Which step should catch it?',
        o: ['Mediation', 'Rating', 'The invoice printer', 'The CRM'], a: 0,
        why: 'Mediation validates and de-duplicates records before rating, so customers are not charged twice.' },
      { q: 'A plan includes 20 GB for ¥2,980; extra data costs ¥500 per GB. The customer used 22 GB. What is the data part of the bill before tax?',
        o: ['¥2,980', '¥4,000', '¥3,980', '¥1,000'], a: 2,
        why: '2 GB over × ¥500 = ¥1,000, plus the ¥2,980 plan = ¥3,980.' },
      { q: 'The subtotal is ¥3,920. What is the total with 10% consumption tax?',
        o: ['¥4,312', '¥3,920', '¥4,302', '¥4,320'], a: 0,
        why: 'Tax is ¥392, so the total is ¥4,312.' },
      { q: 'What does revenue assurance try to find?',
        o: ['Customers who will churn', 'Chargeable usage that never reaches the bill', 'Cheaper network equipment', 'New price plans'], a: 1,
        why: 'Revenue assurance reconciles records from network to bill to find leakage; 0.5% lost on a million lines was ¥7.2M a month.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A customer on the lesson’s plan used 25 GB and 15 minutes of calls, with the fibre bundle. Calculate the bill (plan ¥2,980 for 20 GB, ¥500 per extra GB, ¥44 per minute, ¥500 discount, 10% tax).',
      hint: 'Overage first, then calls, then the discount, then tax on the subtotal.',
      solution: 'Overage: 5 GB × ¥500 = ¥2,500. Calls: 15 × ¥44 = ¥660. Subtotal: 2,980 + 2,500 + 660 − 500 = ¥5,640. Tax: ¥564. Total: ¥6,204.',
      lang: 'notes'
    }
  }
});
