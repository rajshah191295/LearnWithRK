/* Automotive track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshizora Motors, example prices). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aut-value-chain': {
    quiz: [
      { q: 'The Breeze sells for ¥4,000,000 and the dealer keeps ¥400,000. Parts from suppliers cost ¥2,520,000. What share of the OEM’s revenue are bought parts?',
        o: ['63%', '70%', '50%', '90%'], a: 1,
        why: 'OEM revenue is ¥3,600,000. ¥2,520,000 ÷ ¥3,600,000 = 70%. 63% is the share of the full ¥4,000,000 price, not of what the OEM receives.' },
      { q: 'A programme costs ¥144bn in R&D and tooling. Only 400,000 cars sell instead of 500,000. What is the R&D cost per car now?',
        o: ['¥288,000', '¥230,400', '¥360,000', '¥400,000'], a: 2,
        why: '¥144bn ÷ 400,000 = ¥360,000. Fixed programme costs are spread over fewer cars, so each car carries more.' },
      { q: 'Why does a 20% drop in volume hit a car maker’s profit so hard?',
        o: ['Big fixed costs (R&D, tooling, plants) are spread over fewer cars while the margin is thin', 'Suppliers raise prices when volumes fall', 'Dealers take a larger margin on fewer cars', 'Taxes rise when fewer cars are sold'], a: 0,
        why: 'With a 5% margin, ¥72,000 more fixed cost per car cuts profit from ¥180,000 to ¥108,000, a 40% drop from a 20% fall in volume.' },
      { q: 'Which of these is NOT one of the profit pools beyond the new car sale?',
        o: ['Financing and leasing', 'Parts and service', 'Connected services', 'Tier 3 steel sales'], a: 3,
        why: 'Steel is sold by Tier 3 suppliers to other suppliers. Financing, parts and service, used cars and connected services are income for the OEM and dealers over the car’s life.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora’s CFO asks: "Can we cut the Breeze price by ¥200,000 to sell 100,000 more cars?" Using the lesson’s numbers (OEM revenue ¥3,600,000, profit ¥180,000 at 500,000 cars), write 3–4 sentences on what to check first.',
      hint: 'A price cut comes straight off the OEM revenue per car. How many of the extra cars would be needed just to stay even? And what happens to R&D per car at 600,000?',
      solution: 'If the OEM absorbs the cut, profit falls from ¥180,000 to almost nothing per car, minus the R&D saving. At 600,000 cars, R&D per car falls from ¥288,000 to ¥240,000, so profit is about ¥180,000 − ¥200,000 + ¥48,000 = ¥28,000 per car, or ¥16.8bn in total against ¥90bn today. I would check whether the dealer shares the cut, whether 100,000 more cars is realistic, and whether the plant and suppliers have the capacity. On these numbers, the price cut destroys most of the profit.',
      lang: 'notes'
    }
  },
  'aut-supplier-pyramid': {
    quiz: [
      { q: 'Kumo Seats sells seat sets directly to Hoshizora. Which tier is it?',
        o: ['Tier 1', 'Tier 2', 'Tier 3', 'OEM'], a: 0,
        why: 'Tier 1 suppliers sell whole systems straight to the OEM. Its motor maker, which sells to Kumo, is Tier 2.' },
      { q: 'The line builds 60 cars an hour and seats arrive every 2 hours. How many seat sets does each truck carry?',
        o: ['30', '60', '240', '120'], a: 3,
        why: '60 cars an hour × 2 hours = 120 seat sets, delivered already in the order the cars will be built.' },
      { q: 'Resin stops at Tier 3. Tier 2 has 3 days of stock, Tier 1 has 1 day, the plant 2 hours. Roughly when does the line stop?',
        o: ['After 2 hours', 'After about 4 days', 'After 1 day', 'After 3 days'], a: 1,
        why: 'The buffers add up down the chain: 3 days + 1 day + 2 hours ≈ 4 days. Each tier keeps building until its own stock is gone.' },
      { q: 'Why is a disruption at Tier 2 or Tier 3 often a surprise to the OEM?',
        o: ['Tier 2 and 3 suppliers are always outside Japan', 'The OEM has contracts and data mostly with Tier 1 only', 'Tier 2 suppliers never keep stock', 'OEMs are not allowed to contact Tier 2 suppliers'], a: 1,
        why: 'The OEM manages its ~250 Tier 1s directly. The thousands of suppliers below are managed by those Tier 1s, so the OEM sees little of them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join Hoshizora’s purchasing team. Your manager wants to know which Tier 2 and Tier 3 suppliers could stop the line. Describe in 3–4 steps how you would find out.',
      hint: 'Start from the parts that would stop the line, then ask the Tier 1s what is inside them.',
      solution: '1) List the parts that would stop the line at once, such as chips, seats and harnesses. 2) Ask each Tier 1 for its key sub-suppliers, locations and stock levels for those parts. 3) Mark single-source parts and suppliers in risky regions or with weak finances. 4) Agree buffer stock or second sources for the riskiest ones, and review the map every year.',
      lang: 'notes'
    }
  },
  'aut-dealers-aftersales': {
    quiz: [
      { q: 'Hoshizora Minato’s service and parts earn ¥360M gross profit; its fixed costs are ¥450M. What is its absorption rate?',
        o: ['80%', '125%', '45%', '36%'], a: 0,
        why: '360 ÷ 450 = 80%. The workshop alone covers 80% of the dealer’s fixed costs before any car is sold.' },
      { q: 'Service and parts are 13% of the dealer’s revenue. Roughly what share of its gross profit do they bring?',
        o: ['13%', '26%', 'About 47%', '90%'], a: 2,
        why: '¥360M of ¥770M gross profit is about 47%, because service and parts earn a 45% margin while new cars earn 5%.' },
      { q: 'Which business has the highest gross margin at the dealer?',
        o: ['New cars', 'Used cars', 'Service and parts', 'Finance and insurance'], a: 3,
        why: 'Finance and insurance commissions earn about 90%, but on small revenue (¥100M). Service and parts earn the most profit in yen.' },
      { q: 'What usually threatens the dealer’s service income after the warranty ends?',
        o: ['Higher new car prices', 'Independent garages competing on price', 'Fewer inspections required by law', 'The OEM taking over all repairs'], a: 1,
        why: 'Once warranty work stops, owners compare prices, and independent garages often charge less. Service reminders and connected-car data help dealers keep them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> New car sales at Hoshizora Minato fall 20% next year. The owner panics. Using the lesson’s numbers, write 3–4 sentences on how serious this is and what to focus on.',
      hint: 'How much gross profit do new cars bring compared with service and parts? What happens to absorption?',
      solution: 'New cars bring ¥200M of ¥770M gross profit, so a 20% drop costs about ¥40M, around 5% of gross profit. Service and parts (¥360M) and finance (¥90M) are not directly affected this year, and absorption stays at 80%. The real risk is later: fewer new cars means fewer cars coming back for service and inspections. So I would protect the service base with reminders, inspection campaigns and used-car sales.',
      lang: 'notes'
    }
  },
  'aut-programmes-sop': {
    quiz: [
      { q: 'What does SOP mean in a vehicle programme?',
        o: ['Standard operating procedure', 'Start of production', 'Supplier order plan', 'Safety of products'], a: 1,
        why: 'SOP is the start of production. The whole supply chain plans tools, capacity and stock around that date.' },
      { q: 'A change at concept costs ¥1M. By the rule of thumb in the lesson, about what does the same change cost after tooling is cut?',
        o: ['¥10M', '¥3M', '¥100M', '¥1,000M'], a: 2,
        why: 'About 10× per gate: ×10 after design freeze, ×100 after tooling is cut, ×1,000 after SOP.' },
      { q: 'Three models share a ¥120bn platform plus ¥40bn per top hat, against ¥100bn each alone. What is the saving?',
        o: ['¥60bn (20%)', '¥40bn', '¥120bn', 'Nothing, it costs the same'], a: 0,
        why: 'Alone: 3 × ¥100bn = ¥300bn. Shared: ¥120bn + 3 × ¥40bn = ¥240bn. The saving is ¥60bn, or 20%.' },
      { q: 'What is the main risk of sharing one platform across many models?',
        o: ['The cars cannot use the same suppliers', 'Engineering costs go up', 'Each car needs its own plant', 'One flaw can mean a recall on every model'], a: 3,
        why: 'Shared parts mean shared problems: a defect in the platform affects every car built on it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At month 24, after design freeze, the sales team wants a bigger screen in the Breeze. Write 3–4 sentences on how you would answer as programme manager.',
      hint: 'Think about which gates have passed, who must re-approve, and whether the change could wait.',
      solution: 'Design freeze has passed, so the change needs a formal change request with cost, weight, software and timing impact. A bigger screen touches the dashboard tooling, the wiring and the supplier’s part approval, and may risk SOP at month 42. I would ask how much it adds to sales, and compare it with offering it at the mid-cycle facelift instead. Unless the case is strong, I would plan it for the facelift.',
      lang: 'notes'
    }
  }
});
