/* Applied AI track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Framing an AI use case',
      rows: [
        ['Start from the decision', 'Who decides what, how often, and what changes if the prediction is right? No decision → no value'],
        ['Business KPI', 'One main number the business already tracks: orders, losses, hours, waste, churn'],
        ['Baseline', 'What happens today without AI (rules, gut feel, “do nothing”); every model must beat it'],
        ['Value estimate', '<code>volume × improvement × value per unit − cost</code>, sanity-checked by finance'],
        ['Feasibility', 'Is there labelled, timely data? Can the output reach the people or system that act on it?'],
        ['AI or not?', 'Use simple rules when they work; use ML when patterns are many, fuzzy or change over time']
      ]
    },
    {
      h: 'Growing revenue',
      rows: [
        ['Recommendations', 'Collaborative filtering (“people like you bought”) + content signals; judge by clicks, orders and basket size'],
        ['Cold start', 'New users or items have no history — fall back to popular or content-based picks'],
        ['Dynamic pricing', 'Set price from demand, stock and competitors; maximise profit <code>(price − cost) × demand</code>, not revenue'],
        ['Price elasticity', '% change in demand ÷ % change in price; elastic goods punish price rises'],
        ['Pricing guardrails', 'Floors, ceilings, max change per day, and fairness rules customers will accept']
      ]
    },
    {
      h: 'Reducing loss and risk',
      rows: [
        ['Fraud detection', 'Score each transaction; block, review or allow by threshold. Classes are very imbalanced'],
        ['Precision / recall', 'Precision: flagged cases that are real. Recall: real cases that were flagged'],
        ['Threshold = money', 'Pick the cut-off where <code>caught losses − review cost − lost good customers</code> is largest'],
        ['Churn prediction', 'Rank customers by risk to leave, then act on the top: offers, calls, fixes'],
        ['Uplift, not just risk', 'Target customers the offer will actually change, not those who would stay or leave anyway'],
        ['Predictive maintenance', 'Sensor signals → failure risk → fix before it breaks; trade planned cost vs breakdown cost']
      ]
    },
    {
      h: 'Running operations',
      rows: [
        ['Demand forecasting', 'Predict units per item, store and day from history, seasonality, promotions and weather'],
        ['Forecast error', 'MAPE = mean of |actual − forecast| / actual; compare with a naive “same as last week” forecast'],
        ['Document AI', 'OCR → field extraction → validation rules → human review for low-confidence fields'],
        ['Straight-through rate', 'Share of documents processed with no human touch — the main efficiency KPI'],
        ['Support assistant', 'Retrieve help articles (RAG), draft or answer, hand off to a person when unsure'],
        ['Deflection & CSAT', 'Tickets solved without an agent, balanced against customer satisfaction and escalations']
      ]
    },
    {
      h: 'Proving impact',
      rows: [
        ['A/B test', 'Random split into control (A) and treatment (B); compare the business KPI'],
        ['Lift', '<code>(rate_B − rate_A) / rate_A</code>; also report the absolute gap in points'],
        ['z-test', '<code>z = gap / √(p(1−p)(1/n_A + 1/n_B))</code>; p-value below 0.05 → significant'],
        ['Sample size', '≈ <code>16 · p(1−p) / δ²</code> per group for 80% power; fix it before you start'],
        ['Offline ≠ online', 'Better accuracy on old data is a hint; only a controlled test shows business impact'],
        ['Guardrails', 'Metrics that must not get worse: refunds, latency, complaints, stock-outs']
      ]
    },
    {
      h: 'Money: build vs buy & ROI',
      rows: [
        ['Options', '<b>Build</b> (most control, slowest), <b>buy</b> SaaS / API (fastest, lock-in), <b>fine-tune</b> (in between)'],
        ['Total cost', 'Upfront + licences or API fees + compute + people to run, monitor and retrain'],
        ['ROI', '<code>(benefit − cost) / cost</code> over a fixed horizon, usually 3 years'],
        ['Payback period', 'First month when cumulative net cash turns positive'],
        ['Time to value', 'Benefit starts at go-live; months of delay are lost benefit'],
        ['Rule of thumb', 'Buy commodity capabilities; build only where AI is your edge']
      ]
    },
    {
      h: 'From pilot to production',
      rows: [
        ['Pilot', 'Small scope, matched control group, one KPI, fixed duration'],
        ['Production', 'Data pipeline → features → model → integration into the tool people already use'],
        ['Human in the loop', 'People approve or edit; their edits become new training data'],
        ['Monitoring', 'Input drift, prediction error, business KPI and guardrails, with alerts and a retrain / rollback plan'],
        ['Adoption', 'Track acceptance or override rate; explain outputs and train users (change management)'],
        ['Scaling', 'Roll out in waves and move on only when the KPIs hold']
      ]
    }
  ],
  project: {
    title: 'Build an AI use-case business case',
    intro: 'Put the whole track into practice: pick one business problem, frame it, build a baseline model on a small fictional dataset, and turn the result into money — value, cost, ROI and payback — like a real business case. The starter code uses only the Python standard library and a fictional subscription company, “StreamCo”, that wants to reduce churn.',
    steps: [
      '<b>Frame the use case.</b> Write one paragraph: the decision (“who gets a retention offer each month?”), the KPI (monthly churn), today’s baseline (no offers, or offers to everyone), and who will act on the output.',
      '<b>Load the data.</b> Use the 16 fictional customers in the starter, or make your own CSV with 50–200 rows: a few features and a yes / no outcome.',
      '<b>Split it.</b> Keep the last quarter of rows as a test set. Never tune on the test set.',
      '<b>Baseline first.</b> Measure the “do nothing” and “predict the majority class” baselines on the test set.',
      '<b>Simple model.</b> Build a scoring rule (or a tiny logistic regression) from the training rows. Compute precision and recall at a threshold.',
      '<b>Turn errors into money.</b> Give each outcome a value: a saved customer is worth their yearly revenue × the offer’s success rate; every offer has a cost. Pick the threshold with the highest net value.',
      '<b>Estimate scale.</b> Scale the test-set result to the real customer base (e.g. 50,000 customers) to get value per year.',
      '<b>ROI and payback.</b> Choose build, buy or fine-tune with an upfront cost, a yearly cost and a go-live month. Compute 3-year ROI and the payback month.',
      '<b>Plan the proof.</b> Write how you would A/B test it: control vs treatment, the KPI, the sample size and one guardrail metric.'
    ],
    starter: [
      'import math',
      '',
      '# StreamCo customers: months active, support tickets, monthly spend $, churned?',
      'DATA = [',
      '    (2, 4, 9, 1), (30, 0, 15, 0), (5, 3, 9, 1), (18, 1, 15, 0),',
      '    (3, 5, 12, 1), (24, 0, 9, 0), (7, 2, 9, 0), (1, 3, 15, 1),',
      '    (36, 1, 12, 0), (4, 4, 9, 1), (12, 0, 15, 0), (6, 3, 12, 1),',
      '    (2, 2, 9, 1), (20, 2, 12, 0), (8, 4, 15, 1), (15, 0, 9, 0),',
      ']',
      'train, test = DATA[:12], DATA[12:]',
      '',
      'def score(row):',
      '    months, tickets, spend, _ = row',
      '    # TODO: learn these weights from `train` instead of guessing',
      '    return 0.5 * tickets - 0.1 * months',
      '',
      'def evaluate(rows, threshold):',
      '    tp = sum(1 for r in rows if score(r) > threshold and r[3])',
      '    fp = sum(1 for r in rows if score(r) > threshold and not r[3])',
      '    fn = sum(1 for r in rows if score(r) <= threshold and r[3])',
      '    precision = tp / (tp + fp) if tp + fp else 0.0',
      '    recall = tp / (tp + fn) if tp + fn else 0.0',
      '    return tp, fp, precision, recall',
      '',
      'SAVE_RATE, OFFER_COST, YEAR_VALUE = 0.3, 20, 12 * 12   # assumptions',
      '',
      'def net_value(tp, fp):',
      '    return tp * SAVE_RATE * YEAR_VALUE - (tp + fp) * OFFER_COST',
      '',
      'majority = sum(r[3] for r in test) / len(test)',
      'print(f"baseline: {majority:.0%} of test customers churn")',
      'for t in [0.0, 0.5, 1.0]:',
      '    tp, fp, p, r = evaluate(test, t)',
      '    print(f"t={t}: precision {p:.2f} recall {r:.2f} value ${net_value(tp, fp):.0f}")',
      '',
      'def three_years(benefit, upfront, run, live_at, months=36):',
      '    live = months - live_at',
      '    gain, cost = benefit * live / 12, upfront + run * live / 12',
      '    net = (benefit - run) / 12',
      '    payback = live_at + math.ceil(upfront / net) if net > 0 else None',
      '    return (gain - cost) / cost, payback',
      '',
      '# TODO: scale the best test value to 50,000 customers, then:',
      'print(three_years(benefit=120_000, upfront=40_000, run=30_000, live_at=3))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Real model:</b> fit a logistic regression (scikit-learn or by hand with gradient descent) and compare it with your scoring rule on the same test set.',
      '<b>Uplift thinking:</b> add a column for “got an offer last year” and ask which customers the offer actually changes, not just who is at risk.',
      '<b>Sensitivity table:</b> vary the save rate (10–50%) and offer cost ($10–40) and show how ROI and payback move. Which assumption matters most?',
      '<b>One-page memo:</b> write the business case for a manager — problem, baseline, expected value, ROI, risks, A/B test plan — on one page.'
    ]
  }
};
