/* AI Use Cases by Industry track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'retail-ecommerce': {
    quiz: [
      { q: 'Sakura Mart’s fresh-food waste falls from <b>6.0%</b> to <b>4.5%</b> of ¥2,000M sales. What is the yearly saving?',
        o: ['¥15M', '¥30M', '¥45M', '¥90M'], a: 1,
        why: '1.5 percentage points × ¥2,000M = ¥30M a year.' },
      { q: 'Which data matters most for a store-level demand forecast?',
        o: ['POS sales history with the calendar, weather and promotions', 'Customer reviews of the products', 'The store’s floor plan', 'Supplier invoices'], a: 0,
        why: 'Demand depends on past sales patterns and on what changes them: holidays, weather and promotions.' },
      { q: 'Conversion rises from 2.0% to 2.2% on 1,200,000 visits with a ¥4,500 basket. What is the extra <b>profit</b> a month?',
        o: ['Exactly ¥10.8M', 'More than ¥10.8M', 'Zero, because conversion is not money', 'Less than ¥10.8M: ¥10.8M is extra sales, and profit is only the margin on it'], a: 3,
        why: '¥10.8M is extra revenue. Profit is the margin on that revenue, minus the cost of running the recommender.' },
      { q: 'How should Sakura Mart prove the recommender caused the uplift?',
        o: ['Compare this month with last month', 'Ask shoppers if they liked the suggestions', 'Run an A/B test with a random control group', 'Check that the model’s scores are high'], a: 2,
        why: 'Only a random control group separates the recommender’s effect from season, promotions and other changes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drugstore chain with 300 stores wants one AI use case for next year. Propose one, name its type, list the data it needs, and estimate its value with one line of arithmetic using made-up but realistic figures.',
      hint: 'Look for where money leaks: waste, stockouts, markdowns or online visitors who do not buy.',
      solution: 'Example: forecast demand for seasonal items (Predict) to cut end-of-season markdowns. Data: POS sales by store and day, calendar, weather, promotions and past markdowns. Value: seasonal sales ¥5,000M × markdown rate 8% → 6% = ¥100M a year of avoided markdowns, before the cost of the system.',
      lang: 'notes'
    }
  },
  'finance-insurance': {
    quiz: [
      { q: 'With <b>10,000,000</b> payments a month and a fraud rate of <b>0.05%</b>, how many frauds are there a month?',
        o: ['500', '50,000', '5,000', '50'], a: 2,
        why: '10,000,000 × 0.05% = 5,000 frauds.' },
      { q: 'What is a <b>false decline</b>?',
        o: ['A fraud the model missed', 'An honest payment blocked as suspected fraud', 'A claim paid twice', 'A loan that was never repaid'], a: 1,
        why: 'Blocking an honest customer loses the sale and their trust, so it is the cost side of catching more fraud.' },
      { q: 'Aoba automates <b>40%</b> of 8,000 claims a month, each saving 45 minutes. How many handler hours is that?',
        o: ['2,400 hours', '6,000 hours', '1,200 hours', '3,600 hours'], a: 0,
        why: '8,000 × 40% = 3,200 claims × 45 min = 144,000 min = 2,400 hours.' },
      { q: 'Which control best limits the risk of paying claims automatically?',
        o: ['Use the largest model available', 'Turn off logging to save cost', 'Automate every claim to be consistent', 'Cap the amount, audit a random sample and log the reasons'], a: 3,
        why: 'Limits, random human checks and logs catch errors and fraud before they grow, and let you explain decisions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A regional bank wants AI for its small-business loans. Name two use cases with their types, the data each needs, one KPI pair (a gain and its cost) for each, and one thing a regulator would expect.',
      hint: 'Think of the loan value chain: attract, assess risk, serve, collect.',
      solution: '1) Credit risk scoring (Predict): past loans with repaid / defaulted labels, financial statements, account flows. KPIs: default rate and approval rate. 2) Document reading for applications (Automate + Generate): forms, statements. KPIs: time to decision and error rate. A regulator expects the bank to explain each decision, test for unfair bias and monitor the model over time.',
      lang: 'notes'
    }
  },
  'healthcare': {
    quiz: [
      { q: 'In imaging triage, what does the AI change?',
        o: ['Who makes the diagnosis', 'The order in which scans are read', 'The price of each scan', 'Which scanner is used'], a: 1,
        why: 'Triage moves likely urgent scans to the top of the queue. The radiologist still reads every scan and decides.' },
      { q: 'Minato General reads <b>300</b> scans a day and <b>3%</b> are urgent. How many urgent scans a day?',
        o: ['3', '30', '90', '9'], a: 3,
        why: '300 × 3% = 9 urgent scans a day.' },
      { q: 'A doctor saves 6 minutes on each of 20 patients a day. How much time is that per doctor?',
        o: ['120 minutes', '60 minutes', '26 minutes', '200 minutes'], a: 0,
        why: '6 × 20 = 120 minutes, which across 40 doctors is 80 hours a day.' },
      { q: 'Which is true for an AI that supports diagnosis in Japan?',
        o: ['No rules apply to medical software', 'It may be regulated as a medical device under the PMD Act', 'Patients never need to consent to data use', 'It can replace the doctor’s diagnosis'], a: 1,
        why: 'Some diagnostic software is regulated as a medical device, and medical data is sensitive personal information that in principle needs consent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A clinic chain loses money from patients who miss appointments. Frame an AI use case: its type, the data, what staff would do with the output, the value, and one privacy point.',
      hint: 'An output nobody acts on saves nothing: decide the action first.',
      solution: 'Predict which bookings are likely no-shows (Predict) from past attendance, booking lead time, day and weather. Staff send reminders or offer the slot to a waiting list for high-risk bookings. Value: e.g. 10% no-shows on 2,000 visits a month; filling a quarter of them recovers 50 visits. Privacy: use only data patients agreed to, keep it inside the clinic’s systems, and never use the score to refuse care.',
      lang: 'notes'
    }
  },
  'factory-energy-logistics': {
    quiz: [
      { q: 'Hoshino Parts avoids <b>50%</b> of 12 unplanned stops a year; each lasts 6 h and costs ¥2M an hour. What is that worth?',
        o: ['¥144M', '¥36M', '¥72M', '¥12M'], a: 2,
        why: '12 × 6 h × ¥2M = ¥144M a year of downtime; avoiding half saves ¥72M.' },
      { q: 'What does a predictive-maintenance model need besides sensor readings?',
        o: ['A record of past failures and repairs', 'Customer reviews', 'Delivery routes', 'Product prices'], a: 0,
        why: 'Without a failure log the model cannot learn which sensor patterns come before a breakdown.' },
      { q: 'In delivery routing, what usually plans the route itself?',
        o: ['A large language model', 'A recommender system', 'An image model', 'An optimisation solver, fed by ML travel-time predictions'], a: 3,
        why: 'Routing is an optimisation problem. Machine learning helps by predicting inputs such as travel times.' },
      { q: 'Tsubame’s 40 trucks drive 180 km a day and routes get <b>8%</b> shorter. How many km a day are saved?',
        o: ['144 km', '576 km', '1,440 km', '7,200 km'], a: 1,
        why: '40 × 180 = 7,200 km a day × 8% = 576 km a day, or 144,000 km over 250 working days.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A food factory has frequent packing-line stops and some wrongly sealed packs reaching shops. Propose two use cases (type, data, value) and say which you would start with and why.',
      hint: 'One problem is about the machine; the other is about the product.',
      solution: '1) Predictive maintenance of the packing line (Predict): sensor data plus a stop and repair log; value = stops avoided × hours × cost per hour. 2) Camera inspection of seals (Detect): labelled images of good and bad seals; value = fewer recalls and complaints. Start with whichever has the data: if stop logs are poor but defect photos are easy to collect, start with inspection.',
      lang: 'notes'
    }
  }
});
