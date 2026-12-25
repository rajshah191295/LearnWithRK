/* Microservices & Event-driven Architecture track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons' data. Effort figures are example estimates. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'strangler-migration': {
    quiz: [
      { q: 'What is the first step of Hoshino Mart’s strangler fig migration?', o: ['Rewrite the whole order system', 'Put a routing facade in front, with every route still going to legacy', 'Turn off the legacy database', 'Move all users to the new points service'], a: 1,
        why: 'The facade changes nothing for users but gives a single place to move routes one by one, and to roll back.' },
      { q: 'Points traffic is 2,400 requests per minute. How many go to the new service at a 10% canary?', o: ['24', '2,160', '1,200', '240'], a: 3,
        why: '10% of 2,400 = 240 req/min; the other 2,160 still go to legacy.' },
      { q: 'Why route the canary by user id instead of randomly per request?', o: ['Each user stays on one side, so they never see different balances between clicks', 'It is faster', 'Random routing is not allowed', 'User ids are smaller'], a: 0,
        why: 'Sticky routing (user_id % 100 < pct) keeps each customer’s experience consistent while the share grows.' },
      { q: 'Shadow traffic showed 19 points in legacy and 20 in the new code for a 1,999 yen order. What was the cause?', o: ['A network error', 'The new service had old data', 'Different rounding: legacy rounds down, the new code rounded', 'The order was counted twice'], a: 2,
        why: '1,999 × 1% = 19.99: floor gives 19, rounding gives 20. Shadow comparison finds such hidden rules before users do.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the facade’s routing rule: <code>/points</code> requests go to the new service for users with <code>user_id % 100 &lt; pct</code>; all others go to legacy. For pct = 25, count how many of user ids 1–200 are routed to the new service.',
      hint: 'Loop over the ids and count those where id % 100 < 25.',
      solution: [
        'def route(path, pct, user_id):',
        '    if path.startswith("/points") and user_id % 100 < pct:',
        '        return "points-service"',
        '    return "legacy"',
        'n = sum(route("/points/balance", 25, u) == "points-service" for u in range(1, 201))',
        'print(n)                                 # 50 (ids 1-24, 100-124, 200)',
        'print(route("/orders/1", 100, 5))        # legacy: only /points moves'
      ].join('\n'),
      lang: 'python'
    }
  },
  'lag-incident': {
    quiz: [
      { q: 'Events arrive at 1,200/s; 4 consumers each process 250/s. How fast does the lag grow?', o: ['50 per second', '250 per second', '200 per second', '1,000 per second'], a: 2,
        why: 'Out-rate = 4 × 250 = 1,000/s. In − out = 1,200 − 1,000 = 200 events per second.' },
      { q: 'The topic has 8 partitions. What out-rate do 12 consumers at 250/s give?', o: ['2,000/s', '3,000/s', '1,000/s', '250/s'], a: 0,
        why: 'Only 8 consumers can work (one per partition), so 8 × 250 = 2,000/s; the other 4 sit idle.' },
      { q: 'Lag is 360,000 and the backlog drains at 800 events/s. How long until it is zero?', o: ['4.5 minutes', '45 minutes', '12 minutes', '7.5 minutes'], a: 3,
        why: '360,000 ÷ 800 = 450 s = 7.5 minutes.' },
      { q: 'Which is the best preventive measure from this incident?', o: ['Blame the developer who released', 'Load-test consumers at peak rate before sales and alert on lag growth', 'Never release on sale days and do nothing else', 'Remove the lag alert'], a: 1,
        why: 'A blameless review fixes the system: test consumer throughput before peaks, alert on growth, and keep partition headroom.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Peak in-rate is 1,500 events/s and each consumer handles 220/s. Print the minimum consumers needed, and whether a topic with 6 partitions is enough. If not, print the minimum partition count.',
      hint: 'Consumers = ceil(1500 / 220). Partitions must be at least that number, since each consumer needs its own partition.',
      solution: [
        'import math',
        'IN_RATE, PER = 1500, 220',
        'need = math.ceil(IN_RATE / PER)',
        'print(need)                      # 7',
        'print(need <= 6)                 # False: 6 partitions cap us at 6 consumers',
        'print("partitions >=", need)     # 7 (add headroom, e.g. 12)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'when-not-to-split': {
    quiz: [
      { q: 'Naniwa Foods scored 8 of 25 on reasons to split, with a bar of 15. What did the team propose?', o: ['15 microservices as asked', 'Two microservices as a compromise', 'No design until the score improves', 'A modular monolith with written split criteria'], a: 3,
        why: 'The drivers (many teams, very different load, ops readiness) were weak, so a modular monolith fits, with criteria for splitting later.' },
      { q: 'With an example upkeep of 6 h per deployable per month, what do 15 services cost compared with one deployable?', o: ['15 h vs 6 h', '90 h vs 6 h', '60 h vs 6 h', '90 h vs 15 h'], a: 1,
        why: '15 × 6 = 90 h a month, against 6 h — time that would otherwise go to features.' },
      { q: 'What makes a monolith “modular” enough to split later?', o: ['Many files', 'All modules share one big schema', 'Modules own their tables and talk only through interfaces and events', 'It runs on Kubernetes'], a: 2,
        why: 'If modules read each other’s tables, extracting one later means untangling data. Owned data and clear interfaces keep the option open.' },
      { q: 'Which is a good written criterion for extracting a module into a service?', o: ['When a separate team takes it over or its load becomes far higher than the rest', 'When the module has over 50 files', 'When a new framework is released', 'Every year, one module'], a: 0,
        why: 'Team ownership, very different load and a different release rhythm are the real drivers for a split.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score a new client: separate teams 4, different load 4, independent releases 5, ops readiness 3, clear domain 3. Using the bar of 15 out of 25, print the score and the recommendation, and list any driver below 3 as a risk.',
      hint: 'Sum the dict values; compare with the bar; filter the drivers with a value below 3.',
      solution: [
        'DRIVERS = {"separate teams": 4, "different load": 4, "independent releases": 5,',
        '           "ops readiness": 3, "clear domain": 3}',
        'score = sum(DRIVERS.values())',
        'print(score, "microservices" if score >= 15 else "modular monolith")  # 19 microservices',
        'print([d for d, v in DRIVERS.items() if v < 3])                        # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
