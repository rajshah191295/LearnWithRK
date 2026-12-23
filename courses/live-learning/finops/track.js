/* Cloud Cost & FinOps track — cheat sheet + mini project (rendered by renderResource in player.js).
 * All prices and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Reading the bill',
      rows: [
        ['Line item', 'Service · usage type · quantity × unit price = cost; exports hold millions of rows'],
        ['Gross vs net', 'Gross = usage × list price; net = after credits, discounts and commitments'],
        ['Usage vs price', 'Explain every change as “we used more” or “the rate changed” (Δq × p + Δp × q)'],
        ['Pareto', 'A few services make most of the bill — start with the biggest lines'],
        ['Example prices', 'Real prices vary by provider, region and contract; check your own price list']
      ]
    },
    {
      h: 'Unit cost & allocation',
      rows: [
        ['Unit cost', 'Cost ÷ business unit (per order, per user, per TB, per answer); the key outcome metric'],
        ['Fixed + variable', '<code>bill ≈ fixed + var × units</code>; marginal cost is the slope'],
        ['Tags', 'Key-value labels (team, env, app) copied into billing data; aim for 90%+ tag coverage'],
        ['Shared costs', 'Split by a driver teams can check (CPU-hours, requests, GB), or keep central — and say which'],
        ['Showback vs chargeback', 'Showback shows each team its cost; chargeback books it to their budget. Start with showback']
      ]
    },
    {
      h: 'Using less',
      rows: [
        ['Rightsizing', 'Size on p95 (not the average) of CPU and memory, with headroom; one size down ≈ half the price'],
        ['Schedules', 'Dev/test on weekdays 12 h = 264 of ~720 h a month, about 63% off'],
        ['Idle & orphans', 'Unattached disks, old snapshots, idle load balancers, forgotten test clusters'],
        ['Storage tiers', 'Colder tiers: cheaper to store, cost to read, minimum duration, slower restore'],
        ['Lifecycle rules', 'Move data by age and read pattern automatically; delete what nobody needs']
      ]
    },
    {
      h: 'Paying less per unit',
      rows: [
        ['Commitment', 'Promise 1–3 years of usage or spend for a discount; pays off if busy more than (1 − discount) of the time'],
        ['Coverage', 'Discounted usage ÷ eligible usage; commit to the steady floor, not the peak'],
        ['Utilisation', 'Used ÷ purchased commitment; below ~95% means you bought too much'],
        ['Spot', 'Spare capacity at a big discount that can be taken back — for retry-safe, interruptible work'],
        ['Order', 'Remove waste → rightsize → commit to what is left; savings stack, they do not add']
      ]
    },
    {
      h: 'Forecasts & budgets',
      rows: [
        ['Run-rate', 'Spent so far + daily rate × days left; the question is which rate'],
        ['Naive', 'Average day so far × days in month — lags behind a rising trend'],
        ['Moving average', 'Mean of the last 7 days: recent rate, each weekday once'],
        ['Trend', 'Least-squares line (<code>statistics.linear_regression</code>) carries growth forward'],
        ['Budget alerts', 'Alert on the forecast passing the budget, not only on actual spend; report a range']
      ]
    },
    {
      h: 'Anomaly alerts',
      rows: [
        ['z-score', '<code>(today − mean) / sd</code> over recent days; flag z &gt; 3'],
        ['Dollar floor', 'Also require extra spend &gt; e.g. $50/day, so tiny services stay quiet'],
        ['Per service', 'Check each service or team; spikes hide in a noisy total'],
        ['Route to owner', 'Send the alert to the team from the tags, with the extra $/day'],
        ['Cost of delay', 'Extra $/day × days until found; daily checks beat the monthly invoice']
      ]
    },
    {
      h: 'AI workloads',
      rows: [
        ['Per request', '<code>(in_tok × in_price + out_tok × out_price) / 1M</code>; output tokens usually cost more'],
        ['GPU cost', 'GPUs × $/hour × hours (≈720/month), busy or idle, + people to run them'],
        ['Utilisation', 'Work done ÷ capacity; low use raises the real cost per request'],
        ['Break-even', 'Fixed monthly cost ÷ variable cost per unit = volume where both options cost the same'],
        ['Report', 'Unit cost (per answer, per document) next to quality, re-checked when prices or traffic change']
      ]
    },
    {
      h: 'Running a FinOps practice',
      rows: [
        ['Phases', 'FinOps Foundation framework: Inform (visibility) → Optimize (rates, usage) → Operate (goals, habits), on a loop'],
        ['Maturity', 'Crawl / walk / run, judged per capability'],
        ['KPIs', 'Spend with an owner, forecast error, commitment coverage, idle spend, time to fix anomalies'],
        ['People', 'Engineers own their spend; finance, product and leaders take part; a small FinOps lead enables'],
        ['Reports', 'Per team: cost, change, budget gap and unit cost — unit cost tells growth from waste'],
        ['Start', 'With the weakest phase, usually Inform: tags, owners and showback before big commitments']
      ]
    }
  ],
  project: {
    title: 'Analyse a fake monthly bill',
    intro: 'Put the whole track together on a small, made-up bill: allocate every dollar to a team, find three savings, and forecast next quarter. The starter runs with only the Python standard library and generates its own fake line items, so no cloud account is needed. All prices are fictional examples.',
    steps: [
      '<b>Generate the bill.</b> Run the starter: it creates 90 days of fake daily line items with service, team tag (some missing), environment, CPU use and cost.',
      '<b>Read it.</b> Total the last 30 days by service and by team. Which three services make most of the bill?',
      '<b>Allocate.</b> Give untagged lines an owner with a rule (e.g. by service), and split the shared cluster by CPU-hours. Check that the team totals add up to the whole bill.',
      '<b>Unit cost.</b> Divide each team’s cost by its demand (orders, queries…) and compare month 2 with month 3.',
      '<b>Find three savings.</b> Look for dev/test running all night, machines with low p95 CPU, and a steady base you could commit to. Estimate each saving <b>in order</b>, on what the previous lever left.',
      '<b>Forecast.</b> Forecast next month and next quarter with a 7-day average and with a linear trend. Report the range.',
      '<b>Alert.</b> Run a z-score check per service with a dollar floor over the 90 days. Which days would have alerted, and to which team?',
      '<b>Write it up.</b> One page: where the money goes, the three savings with effort and risk, the forecast range, and one KPI per FinOps phase.'
    ],
    starter: [
      'import random',
      'from statistics import mean',
      'from statistics import linear_regression',
      '',
      'random.seed(7)',
      'SVC = {"compute": 900, "database": 400,',
      '       "storage": 230, "egress": 40}',
      'TEAMS = ["shop", "search", "data", None]',
      '',
      'def row(d, svc, env):',
      '    k = 0.8 if env == "prod" else 0.2',
      '    c = SVC[svc] * k * (1 + d * 0.003)',
      '    c *= random.uniform(0.9, 1.1)',
      '    return {"day": d, "svc": svc,',
      '            "env": env, "cost": round(c, 2),',
      '            "team": random.choice(TEAMS),',
      '            "cpu": random.uniform(5, 60)}',
      '',
      'def fake_bill(days=90):',
      '    return [row(d, s, e)',
      '            for d in range(days)',
      '            for s in SVC',
      '            for e in ("prod", "dev")]',
      '',
      'bill = fake_bill()',
      'daily = [sum(r["cost"] for r in bill',
      '             if r["day"] == d)',
      '         for d in range(90)]',
      'print("30 days:", round(sum(daily[-30:])))',
      '',
      'def allocate(rows):',
      '    # TODO: owner for untagged rows,',
      '    # then totals per team',
      '    return {}',
      '',
      'def savings(rows):',
      '    # TODO: 3 levers, applied in order',
      '    return []',
      '',
      'def forecast(daily, days_ahead=90):',
      '    avg7 = mean(daily[-7:])',
      '    x = range(len(daily))',
      '    b, a = linear_regression(x, daily)',
      '    n = len(daily)',
      '    trend = sum(a + b * (n + k)',
      '                for k in range(days_ahead))',
      '    return avg7 * days_ahead, trend',
      '',
      'print(forecast(daily))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Weekday pattern:</b> make dev/test cost drop at weekends and compare each day’s z-score with the same weekday instead of all days.',
      '<b>Commitment sizing:</b> find the lowest hourly compute spend over 30 days and size a commitment at 80% of it; compute coverage and utilisation.',
      '<b>Back-test:</b> forecast month 3 from months 1–2 with each method and keep the one with the smallest error.',
      '<b>AI feature:</b> add a fake AI service priced per token and compare it with a fixed GPU option at your volume.'
    ]
  }
};
