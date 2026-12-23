/* Cloud Cost & FinOps — practice for the real-world lessons (builder B). All figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fo-cut-30': {
    quiz: [
      { q: 'Dev/test machines cost $6,000 a month running 720 hours. They move to a weekday schedule of 264 hours. What is saved?', o: ['$2,200', '$3,800', '$4,500', '$6,000'], a: 1,
        why: '6,000 × (1 − 264/720) = 6,000 × 0.633 ≈ $3,800.' },
      { q: 'In which order should these levers usually go?', o: ['Commit → rightsize → switch off waste', 'Rightsize → commit → switch off waste', 'Switch off waste → rightsize → commit', 'Any order gives the same result'], a: 2,
        why: 'Commitments are sized on usage. Remove waste and resize first, then commit to the smaller steady base.' },
      { q: 'Production compute falls from $20,000 to $15,000 after rightsizing. You commit 80% of it at 30% off. What is saved?', o: ['$3,600', '$4,800', '$4,500', '$6,000'], a: 0,
        why: '15,000 × 0.8 × 0.30 = $3,600. Using the old $20,000 would claim $4,800 — savings that do not exist.' },
      { q: 'Why is the sum of separate lever estimates usually too high?', o: ['Clouds charge more after changes', 'Levers that touch the same cost overlap: each works on what the last one left', 'Estimates ignore taxes', 'It is not — they always add exactly'], a: 1,
        why: 'Savings stack on the remaining bill. In the lesson separate estimates promised $16,490; the stacked plan saves $15,290.' }
    ],
    tryit: {
      task: 'Write <code>stack(bill, levers)</code> where each lever is a function that takes the current bill (a dict) and returns a new one. Apply the levers in order and return the total saved. Make three levers: schedule dev/test (264 of 720 h), rightsize production (−25%), and commit to 80% of production at 30% off. Show that committing before rightsizing gives a different result.',
      hint: 'Keep the bill as a dict such as <code>{"prod": 20000, "dev": 6000}</code>. A lever returns <code>dict(b, prod=b["prod"] * 0.75)</code>. The commitment lever lowers prod by <code>prod * 0.8 * 0.3</code>, so it must see the current prod.',
      solution: [
        'def stack(bill, levers):',
        '    b = dict(bill)',
        '    for lever in levers:',
        '        b = lever(b)',
        '    before = sum(bill.values())',
        '    return before - sum(b.values())',
        '',
        'def sched(b):',
        '    return dict(b, dev=b["dev"] * 264 / 720)',
        '',
        'def resize(b):',
        '    return dict(b, prod=b["prod"] * 0.75)',
        '',
        'def commit(b):',
        '    cut = b["prod"] * 0.8 * 0.30',
        '    return dict(b, prod=b["prod"] - cut)',
        '',
        'bill = {"prod": 20_000, "dev": 6_000}',
        'print(stack(bill, [sched, resize, commit]))',
        '# 12400.0  (3800 + 5000 + 3600)',
        '# naive sum: 3800 + 5000 + 4800 = 13600'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fo-showback': {
    quiz: [
      { q: 'A shared cluster costs $10,000. Teams used 400, 250, 300 and 50 CPU-hours. What is the first team’s share?', o: ['$2,500', '$4,000', '$400', '$3,000'], a: 1,
        why: '400 / 1,000 CPU-hours = 40% of $10,000 = $4,000.' },
      { q: 'What is the main difference between showback and chargeback?', o: ['Showback includes taxes', 'Chargeback is only for shared costs', 'Showback shows each team its cost; chargeback books the cost to its budget', 'They are the same'], a: 2,
        why: 'Showback is information only; chargeback moves money. Start with showback until the data is trusted.' },
      { q: 'Team data’s cost rose 25% while the data it processed rose 25%. What does that suggest?', o: ['Healthy growth: unit cost is flat', 'Waste: cost went up', 'A tagging error', 'The budget was too high'], a: 0,
        why: 'Cost per TB stayed at $50. More work at the same unit cost is growth — the budget should follow demand.' },
      { q: 'Search costs went from $3.00 to $3.50 per 1k queries with the same traffic. What should the report do?', o: ['Nothing — it is only 50 cents', 'Cut the search team’s budget at once', 'Hide it until next quarter', 'Flag it to the search team with the driver and a question'], a: 3,
        why: 'A rising unit cost with flat demand points to inefficiency. Send it to the owner with the data so they can explain or fix it.' }
    ],
    tryit: {
      task: 'Write <code>report(direct, cpu_h, shared, demand)</code> that returns, for each team, its total cost (direct + share of the shared cost by CPU-hours) and its unit cost (total ÷ demand). Use the lesson’s May data and check that search costs <code>3.5</code> per 1k queries.',
      hint: 'Share = <code>shared * cpu_h[t] / sum(cpu_h.values())</code>. Use dicts keyed by team name.',
      solution: [
        'def report(direct, cpu_h, shared, demand):',
        '    total_h = sum(cpu_h.values())',
        '    out = {}',
        '    for t in direct:',
        '        cost = direct[t]',
        '        cost += shared * cpu_h[t] / total_h',
        '        out[t] = (cost, cost / demand[t])',
        '    return out',
        '',
        'direct = {"shop": 14_000, "search": 8_000,',
        '          "data": 9_500, "mobile": 3_500}',
        'cpu_h = {"shop": 400, "search": 250,',
        '         "data": 300, "mobile": 50}',
        'demand = {"shop": 100_000, "search": 3_000,',
        '          "data": 250, "mobile": 50}',
        'r = report(direct, cpu_h, 10_000, demand)',
        'print(r["search"])     # (10500.0, 3.5)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fo-practice': {
    quiz: [
      { q: 'What are the three phases of the FinOps lifecycle in the FinOps Foundation framework?', o: ['Plan, Build, Run', 'Inform, Optimize, Operate', 'Tag, Cut, Report', 'Crawl, Walk, Run'], a: 1,
        why: 'Inform (visibility and allocation), Optimize (rates and usage), Operate (goals and habits). Crawl/walk/run describes maturity, not phases.' },
      { q: 'Only 78% of spend has an owner, and the walk target is 80%. What level is that KPI?', o: ['Crawl', 'Walk', 'Run', 'It cannot be scored'], a: 0,
        why: 'It misses the walk target, so it is still at crawl.' },
      { q: 'For which KPI is a <b>lower</b> value better?', o: ['Spend with an owner', 'Commitment coverage', 'Forecast error', 'Anomalies fixed within 2 days'], a: 2,
        why: 'A smaller gap between forecast and actual is better. Idle spend is another lower-is-better KPI.' },
      { q: 'Inform is the weakest phase. What should the first 90 days focus on?', o: ['Buying 3-year commitments', 'Tagging, owners and showback', 'Replacing every database', 'Hiring a large central team to cut costs alone'], a: 1,
        why: 'Visibility comes first: nobody can optimise spend they cannot see or do not own.' }
    ],
    tryit: {
      task: 'Write <code>score(kpis)</code> that turns a dict of <code>name: (phase, value, walk, run, higher_is_better)</code> into a crawl/walk/run label per KPI and an average level per phase. Then add your own team’s KPIs and find your weakest phase.',
      hint: 'A KPI meets a goal when <code>v &gt;= goal</code> (higher is better) or <code>v &lt;= goal</code> (lower is better). Check <code>run</code> first, then <code>walk</code>.',
      solution: [
        'NAMES = ["crawl", "walk", "run"]',
        '',
        'def meets(v, goal, up):',
        '    return v >= goal if up else v <= goal',
        '',
        'def score(kpis):',
        '    labels, phase = {}, {}',
        '    for k, t in kpis.items():',
        '        ph, v, w, r, up = t',
        '        lv = 2 if meets(v, r, up) else (',
        '            1 if meets(v, w, up) else 0)',
        '        labels[k] = NAMES[lv]',
        '        phase.setdefault(ph, []).append(lv)',
        '    avg = {p: sum(l) / len(l)',
        '           for p, l in phase.items()}',
        '    return labels, avg',
        '',
        'kpis = {',
        '  "allocated": ("Inform", .78, .80, .95, 1),',
        '  "waste": ("Optimize", .09, .10, .05, 0),',
        '}',
        'labels, avg = score(kpis)',
        'print(labels)  # allocated crawl, waste walk',
        'print(min(avg, key=avg.get))   # Inform'
      ].join('\n'),
      lang: 'python'
    }
  }
});
