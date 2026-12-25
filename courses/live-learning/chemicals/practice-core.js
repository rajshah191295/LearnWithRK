/* Chemicals & Materials track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (core.js). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chm-value-chain': {
    quiz: [
      { q: 'Which plant breaks naphtha or ethane into ethylene and propylene?', o: ['A formulation plant', 'A cracker', 'A polymer extruder', 'A coatings mixer'], a: 1,
        why: 'A cracker is the furnace plant that turns feedstock into base chemicals such as ethylene and propylene.' },
      { q: 'In the lesson, feedstock costs ¥60/kg and a specialty sells at ¥1,500/kg. How many times higher is the specialty price?', o: ['15 times', '20 times', '25 times', '60 times'], a: 2,
        why: '1,500 ÷ 60 = 25. Each step down the chain adds processing, know-how and service.' },
      { q: 'What does “downstream” mean in chemicals?', o: ['Closer to the end customer', 'Closer to the raw material', 'Made at a river site', 'Made in a batch plant'], a: 0,
        why: 'Downstream is further along the chain toward the customer; upstream is toward the raw material.' },
      { q: 'Why do many plants share one integrated site (a complex)?', o: ['Laws require every plant to be on one site', 'It makes every product a specialty', 'Customers only buy from complexes', 'Pipelines, shared utilities and by-products used as feedstock cut cost'], a: 3,
        why: 'Pipelines move chemicals cheaply, utilities such as steam are shared, and one plant’s by-product feeds the next.' }
    ],
    tryit: {
      task: '<b>Place the client.</b> A fictional company makes polyethylene pellets from ethylene it buys from a cracker next door, and sells them to film makers. Where does it sit on the value chain, what is upstream and downstream of it, and what risk does the location bring?',
      hint: 'Use the five boxes: feedstock, base chemicals, polymers, specialties, customers. Then think about what happens if its neighbour stops.',
      solution: 'It sits in <b>polymers</b> (intermediates and polymers). Upstream: the cracker (base chemicals) and its feedstock. Downstream: film makers and then packaging customers. Being on an integrated site gives cheap ethylene by pipeline, but if the cracker has a turnaround or trips, the polymer plant loses its feed, so supply contracts and planned stops must be shared between them.',
      lang: 'notes'
    }
  },
  'chm-commodity-specialty': {
    quiz: [
      { q: 'A commodity sells at ¥200/kg, feedstock costs ¥150 and conversion ¥30. What is the margin?', o: ['¥50 (25%)', '¥30 (15%)', '¥20 (10%)', '¥170 (85%)'], a: 2,
        why: '200 − 150 − 30 = ¥20, which is 10% of the price.' },
      { q: 'What mainly sets the price of a specialty chemical?', o: ['The value it creates for the customer', 'The feedstock price that week', 'The size of the plant', 'The number of competitors with the same spec'], a: 0,
        why: 'Specialties are sold on performance and priced on value-in-use, not on cost plus a mark-up.' },
      { q: 'Why do commodity spreads fall after a boom?', o: ['Customers stop buying plastics', 'New plants start up together and supply jumps', 'Specialty makers cut their prices', 'Feedstock becomes free'], a: 1,
        why: 'High spreads trigger new plants; when they start, oversupply pushes the spread down, in the lesson from ¥50 to ¥10 per kg.' },
      { q: 'Which pair of KPIs fits a specialty business best?', o: ['Cost per tonne and uptime only', 'Spread and cracker utilisation', 'Feedstock price and freight cost', 'New-product sales and customer approval win rate'], a: 3,
        why: 'Specialties win through R&D, application support and approvals, so these KPIs show whether that engine works.' }
    ],
    tryit: {
      task: '<b>Work out the margin.</b> A specialty adhesive sells at ¥1,800/kg. Raw materials cost ¥450, conversion ¥350 and R&D and technical service ¥400. What is the margin in yen and in percent? Then: if a rival offers a copy at ¥1,500, what would you argue to the customer?',
      hint: 'Margin = price − all costs. For the argument, think value-in-use and approval, not cost.',
      solution: '1,800 − 450 − 350 − 400 = <b>¥600 per kg</b>, which is 600 ÷ 1,800 = <b>33%</b>. Against the copy: show what the adhesive saves in the customer’s process (fewer failures, faster line speed), the technical support that comes with it, and the cost and risk of re-approving a new material. Price on value, not on our cost.',
      lang: 'notes'
    }
  },
  'chm-continuous-batch': {
    quiz: [
      { q: 'A batch takes 9 h of process steps and 3 h of cleaning. What is the cycle time?', o: ['9 h', '12 h', '3 h', '6 h'], a: 1,
        why: 'Cycle time counts everything from one batch start to the next: 9 + 3 = 12 h.' },
      { q: 'With a 12 h cycle, how many batches fit in a 168 h week?', o: ['12', '16', '14', '28'], a: 2,
        why: '168 ÷ 12 = 14 batches.' },
      { q: 'What is the main goal of a continuous plant?', o: ['Steady state with as few stops as possible', 'Changing product every shift', 'Cleaning after every tonne', 'Running only in daytime'], a: 0,
        why: 'Continuous plants run 24 hours at steady state and stop only for planned turnarounds.' },
      { q: 'Why do campaigns raise batch plant output?', o: ['They make reactions faster', 'They remove the need for a lab test', 'They use a bigger reactor', 'Full cleans are needed only between products, not between batches'], a: 3,
        why: 'Batches of the same product need only a short rinse, so fewer hours go to cleaning: 16 batches instead of 14 in the lesson.' }
    ],
    tryit: {
      task: '<b>Find hidden capacity.</b> A reactor runs: charge 1 h, heat 2 h, react 4 h, cool 1 h, discharge 1 h, full clean 3 h, changing product every batch. Each batch makes 2 t. How many tonnes a week? The team can cut heating to 1 h with a better heat exchanger. What is the new weekly output?',
      hint: 'Add the steps for the cycle time, divide 168 by it, round down, multiply by 2 t.',
      solution: 'Cycle = 1 + 2 + 4 + 1 + 1 + 3 = <b>12 h</b> → 168 ÷ 12 = 14 batches = <b>28 t</b>. With 1 h of heating the cycle is 11 h → 168 ÷ 11 = 15.27, so <b>15 batches = 30 t</b>, 2 t more a week with no new reactor.',
      lang: 'notes'
    }
  }
});
