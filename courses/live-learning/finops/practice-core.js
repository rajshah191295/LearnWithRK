/* Cloud Cost & FinOps track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A).
 * All prices are fictional example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cloud-bill': {
    quiz: [
      { q: 'A line item shows 1,460 h of a VM at an example price of $0.40 per hour. What does it cost?', o: ['$146', '$365', '$584', '$1,460'], a: 2,
        why: 'Cost = quantity × unit price = 1,460 × $0.40 = $584.' },
      { q: 'The bill grew by $158. Egress went from 2,500 GB to 4,000 GB at the same $0.08 per GB. What caused the egress change?', o: ['A price rise', 'More usage: more data was sent out', 'A credit that ended', 'Rounding'], a: 1,
        why: 'The unit price did not change, so the whole +$120 is a quantity (usage) change. The next question is who sends more data out, and why.' },
      { q: 'What is the difference between gross and net cost?', o: ['Gross includes tax, net does not', 'Gross is usage at list price; net is after credits and discounts', 'They are the same thing', 'Net is only the compute part'], a: 1,
        why: 'Credits and discounts appear as separate negative lines. Dashboards often show gross while finance pays net, so label which one you show.' },
      { q: 'Why group and sort the bill by service before anything else?', o: ['Because providers require it', 'A few services usually make most of the cost, so you know where to look', 'To make the total smaller', 'To remove credits'], a: 1,
        why: 'In the lesson the top three services were 82% of the bill. Start with the big lines; the long tail can wait.' }
    ],
    tryit: {
      task: 'Here are two months of example line items <code>(service, qty, price)</code>. Print the cost change per service and split each change into a <b>usage</b> part (Δqty × old price) and a <b>price</b> part (Δprice × new qty).',
      hint: 'Change = new qty × new price − old qty × old price. Usage part = (new qty − old qty) × old price; price part = (new price − old price) × new qty. The two parts add up to the change.',
      solution: [
        'OLD = {"compute": (6000, 0.10),',
        '       "egress": (2500, 0.08),',
        '       "storage": (20000, 0.02)}',
        'NEW = {"compute": (6000, 0.12),',
        '       "egress": (4000, 0.08),',
        '       "storage": (21000, 0.02)}',
        'for s in OLD:',
        '    q0, p0 = OLD[s]',
        '    q1, p1 = NEW[s]',
        '    usage = (q1 - q0) * p0',
        '    price = (p1 - p0) * q1',
        '    print(s, round(usage), round(price))',
        '# compute 0 120 · egress 120 0',
        '# storage 20 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'unit-costs': {
    quiz: [
      { q: 'The bill rose from $2,000 to $3,200 while orders went from 8,000 to 16,000. What happened to cost per order?', o: ['It rose 60%', 'It stayed the same', 'It fell from $0.25 to $0.20', 'It doubled'], a: 2,
        why: '$2,000 ÷ 8,000 = $0.25; $3,200 ÷ 16,000 = $0.20. The business grew and became more efficient.' },
      { q: 'A bill fits <code>$800 + $0.15 × orders</code>. What is the <b>marginal</b> cost of one more order?', o: ['$0.15', '$0.20', '$800', '$0.25'], a: 0,
        why: 'Marginal cost is the slope — the variable part. The $800 fixed base does not grow with one more order.' },
      { q: 'July: 15,000 orders and a $3,500 bill. The model predicts $3,050. What should you do?', o: ['Nothing — the bill always grows', 'Investigate the unexplained $450', 'Cut the fixed cost to zero', 'Change the unit to page views'], a: 1,
        why: 'Orders fell but cost rose, so cost per order jumped. The $450 gap points to waste or a change worth explaining.' },
      { q: 'Which is the <b>best</b> unit metric for an online shop’s cloud cost?', o: ['Number of engineers', 'Orders (or active customers)', 'Lines of code', 'Number of cloud services used'], a: 1,
        why: 'A good unit drives the cost, is tracked by the business, and can be influenced. Orders fit all three for a shop.' }
    ],
    tryit: {
      task: 'Given six months of example bills and active users, print the cost per user each month, then fit <code>bill = fixed + var × users</code> from the first and last month and predict the bill for 30,000 users.',
      hint: 'var = (last bill − first bill) ÷ (last users − first users); fixed = first bill − var × first users.',
      solution: [
        'BILL = [5000, 5400, 5800, 6600, 7000, 7400]',
        'USERS = [10000, 12000, 14000,',
        '         18000, 20000, 22000]',
        'for b, u in zip(BILL, USERS):',
        '    print(round(b / u, 3))  # 0.5 ... 0.336',
        'var = (BILL[-1] - BILL[0]) / (',
        '    USERS[-1] - USERS[0])     # 0.2',
        'fixed = BILL[0] - var * USERS[0]  # 3000',
        'print(round(fixed + var * 30000))  # 9000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'allocation': {
    quiz: [
      { q: 'Total cost is $2,500; $1,500 carries a team tag, $650 is tagged “shared” and $350 has no tag. What is the team-owned share?', o: ['26%', '40%', '60%', '86%'], a: 2,
        why: '$1,500 ÷ $2,500 = 60%. The shared and untagged parts still need rules or owners.' },
      { q: 'A $500 shared database is used 70% by shop and 30% by search. Data never queries it. What is the fairest split?', o: ['Evenly: $167 each', 'shop $350, search $150, data $0', 'All to the platform team', 'All to the biggest team'], a: 1,
        why: 'Splitting by a usage driver (queries) charges each team for what it uses. An even split would bill data for nothing.' },
      { q: 'What is the difference between showback and chargeback?', o: ['There is none', 'Showback shows each team its cost; chargeback moves the money in the books', 'Chargeback is only for untagged resources', 'Showback is a provider discount'], a: 1,
        why: 'Most organisations start with showback to build trust in the numbers, then move to chargeback.' },
      { q: 'Which step fixes untagged cost for the <b>future</b>?', o: ['Deleting the billing export', 'Requiring team and env tags when resources are created', 'Splitting untagged cost evenly forever', 'Ignoring costs under $100'], a: 1,
        why: 'Tracing owners fixes this month. A tag policy at creation (plus a weekly coverage report) stops new gaps.' }
    ],
    tryit: {
      task: 'Allocate this example month: direct costs by tag, a $600 shared cache split by request share (web 50%, api 50%), and a $90 support fee split evenly over the three teams. Print each team’s total and the unallocated rest.',
      hint: 'Start each team at 0, add tagged costs, then add <code>600 * share</code> and <code>90 / 3</code>. Unallocated = total − sum of the teams.',
      solution: [
        'RES = [("web-vm", "web", 700),',
        '       ("api-vm", "api", 500),',
        '       ("etl-job", "data", 400),',
        '       ("mystery", None, 110),',
        '       ("cache", "shared", 600),',
        '       ("support", "shared", 90)]',
        'total = sum(c for *_, c in RES)',
        'team = {"web": 0, "api": 0, "data": 0}',
        'for n, t, c in RES:',
        '    if t in team: team[t] += c',
        'for t, s in {"web": .5, "api": .5}.items():',
        '    team[t] += 600 * s',
        'for t in team:',
        '    team[t] += 90 / 3',
        'print(team)  # web 1030, api 830, data 430',
        'print(total - sum(team.values()))  # 110'
      ].join('\n'),
      lang: 'python'
    }
  }
});
