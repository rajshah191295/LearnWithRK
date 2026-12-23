/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mo-retrain-on-drift': {
    quiz: [
      { q: 'In the lesson, why is retraining <b>every week</b> not the cheapest policy, even though it keeps the error lowest?', o: ['It pays for 8 retrains ($2,000), which costs more than the error it prevents', 'Weekly retraining makes the error grow', 'Weekly models cannot be deployed', 'The trigger policy uses a better algorithm'], a: 0,
        why: 'Total cost = error cost + retrain cost. Weekly retraining has the smallest error cost ($750) but the biggest retrain bill, so its total ($2,750) loses to the trigger ($1,575).' },
      { q: 'The trigger fires when last week’s MAE reaches 5.0 min. In which week does it first retrain?', o: ['Week 4', 'Week 5', 'Week 6', 'Week 8'], a: 2,
        why: 'Week 4 ends at 4.8 (below 5.0). Week 5 jumps to 6.4, so the retrain happens at the start of week 6.' },
      { q: 'What is the main weakness of a trigger policy, as the holiday rush shows?', o: ['It retrains too often', 'It can only react after the damage has been measured, so a sudden shift costs at least one week', 'It needs a GPU', 'It ignores the error cost'], a: 1,
        why: 'Week 5 still cost 2.4 extra minutes ($600) because the trigger only saw the problem at the end of that week. For known events, retrain or adjust before them.' },
      { q: 'Delivery labels arrive within hours. What should you trigger on if labels arrived <b>months</b> late?', o: ['Nothing: never retrain', 'The model’s training loss', 'Input drift such as PSI, plus prediction drift', 'The number of deploys'], a: 2,
        why: 'Without fresh labels you cannot measure MAE in time. Input and prediction drift are early proxies; confirm with labels when they arrive.' }
    ],
    tryit: {
      task: 'Add a fourth policy, <code>"every4"</code>, that retrains at the start of weeks 1 and 5 (every 4 weeks). Using the lesson’s numbers, compute its total cost and compare it with the trigger’s $1,575. Why is it worse?',
      hint: 'Inside the loop, use <code>enumerate(DRIFT)</code> and retrain when <code>week % 4 == 0</code>. Error cost is the sum of (MAE − BASE) × 250; each retrain costs 250.',
      solution: [
        'BASE, ERR_COST, RUN_COST = 4.0, 250, 250',
        'DRIFT = [0.1, 0.2, 0.2, 0.3, 1.6, 0.2, 0.2, 0.2]',
        '',
        'def every4():',
        '    maes, runs, extra = [], 0, 0.0',
        '    for week, d in enumerate(DRIFT):',
        '        if week % 4 == 0:      # weeks 1 and 5',
        '            runs += 1',
        '            extra = 0.0',
        '        extra += d',
        '        maes.append(BASE + extra)',
        '    err = sum(m - BASE for m in maes) * ERR_COST',
        '    return round(err), runs * RUN_COST',
        '',
        'err, rt = every4()',
        'print(err, rt, err + rt)   # 2325 500 2825',
        '# worse than the trigger (1575): the week-5 retrain',
        '# runs before the rush, so the rush stays for 4 weeks'
      ].join('\n'),
      lang: 'python'
    }
  },
  'mo-rollback-model': {
    quiz: [
      { q: 'After rolling back from v7 to v6, still 8 of 8 orders are blocked. What does that tell you?', o: ['v6 is also broken, roll back to v5', 'The registry alias did not move', 'The alert threshold is wrong', 'The model was not the cause; something else changed'], a: 3,
        why: 'If the old, trusted model shows the same bad behaviour, the problem is upstream of the model: in the inputs or the feature code.' },
      { q: 'Which check found the real cause?', o: ['Comparing v6 and v7 accuracy offline', 'The median of the <code>amount</code> input: 76.5 before, 7,650 now', 'Restarting the serving containers', 'Lowering the model’s limit'], a: 1,
        why: 'A ×100 jump in a money feature points straight to a unit change: the payments API started sending cents instead of dollars.' },
      { q: 'Why did the team roll v7 <b>forward</b> again after fixing the feature code?', o: ['Because v7 was never the problem and it was the newer, approved model', 'Because v6 had been deleted', 'Because roll forward is always faster', 'Because the alert told them to'], a: 0,
        why: 'Rollback is for the faulty part. Once the input was fixed, the model that passed its checks could go back into service.' },
      { q: 'Which postmortem action would have caught this incident <b>before</b> customers were blocked?', o: ['Retraining the model every day', 'Adding more replicas', 'An alert when a feature’s median moves more than 10×, plus a unit contract with the payments team', 'Using a bigger model'], a: 2,
        why: 'Input stats and data contracts detect upstream changes directly; more models or replicas would not.' }
    ],
    tryit: {
      task: 'Write <code>input_alerts(baseline, now, factor=10)</code>. Both arguments are dicts of feature name → median. Return the names of features whose median grew or shrank by more than <code>factor</code> times.',
      hint: 'Compare the ratio <code>now[f] / baseline[f]</code> with <code>factor</code> and with <code>1 / factor</code>. Skip features with a baseline of 0.',
      solution: [
        'def input_alerts(baseline, now, factor=10):',
        '    out = []',
        '    for f, base in baseline.items():',
        '        if base == 0 or f not in now:',
        '            continue',
        '        ratio = now[f] / base',
        '        if ratio > factor or ratio < 1 / factor:',
        '            out.append(f)',
        '    return out',
        '',
        'print(input_alerts({"amount": 76.5, "items": 3},',
        '                   {"amount": 7650, "items": 3}))',
        '# [\'amount\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'mo-serving-cost': {
    quiz: [
      { q: 'Peak traffic is 240 req/s with ×1.3 headroom, and one CPU instance handles 40 req/s. How many instances are needed?', o: ['6', '7', '8', '10'], a: 2,
        why: '240 × 1.3 = 312 req/s, and 312 ÷ 40 = 7.8, rounded up to 8.' },
      { q: 'Why does the GPU plan still need <b>2</b> instances when one could carry the whole peak?', o: ['GPUs must run in pairs', 'The plan keeps a minimum of 2 instances so one failure does not take the service down', 'The load test was wrong', 'Each GPU serves only half the models'], a: 1,
        why: 'A minimum instance count is for availability. It is also why a big machine looks worse at low traffic: the second one is mostly idle.' },
      { q: 'cpu-int8 is chosen. Which check had to pass before its lower price counted?', o: ['It must be the fastest build', 'Its quality drop (0.003 NDCG) must be inside the 0.005 budget, and p95 under 100 ms', 'It must use a GPU', 'It must have the most instances'], a: 1,
        why: 'Only builds that meet the latency and quality limits are compared on cost. A cheap model that ranks badly is not a saving.' },
      { q: 'What happens to the comparison at 10× traffic?', o: ['Nothing changes', 'The GPU becomes far cheaper', 'The gap almost closes: $5,110 for cpu-int8 vs $5,256 for the GPU', 'cpu-fp32 becomes the cheapest'], a: 2,
        why: 'At high traffic the GPU is kept busy, so its cost per prediction drops. Re-run the plan whenever the load changes.' }
    ],
    tryit: {
      task: 'Write <code>monthly_cost(peak, rps, usd_per_hour)</code> using headroom 1.3, a minimum of 2 instances and 730 hours. Then compare <code>gpu-fp32</code> (600 req/s, $1.20/h) with <code>cpu-int8</code> (90 req/s, $0.20/h) at peaks of 240, 1000, 2400 and 5000 req/s. Where does the GPU start to win?',
      hint: '<code>n = max(2, math.ceil(peak * 1.3 / rps))</code>. Loop over the four peaks and print both costs, rounded to whole dollars.',
      solution: [
        'import math',
        '',
        'def monthly_cost(peak, rps, usd_per_hour):',
        '    n = max(2, math.ceil(peak * 1.3 / rps))',
        '    return n * usd_per_hour * 730',
        '',
        'for peak in [240, 1000, 2400, 5000]:',
        '    gpu = round(monthly_cost(peak, 600, 1.20))',
        '    cpu = round(monthly_cost(peak, 90, 0.20))',
        '    print(peak, gpu, cpu, "gpu" if gpu < cpu else "cpu")',
        '# 240 1752 584 cpu',
        '# 1000 2628 2190 cpu',
        '# 2400 5256 5110 cpu',
        '# 5000 9636 10658 gpu   <- the GPU wins at high load'
      ].join('\n'),
      lang: 'python'
    }
  },
  'mo-platform-design': {
    quiz: [
      { q: 'How does the lesson rank the platform parts?', o: ['By how modern the tool is', 'By how many teams asked for it', 'Alphabetically', 'By hours saved per quarter divided by weeks to build'], a: 3,
        why: 'Value per build week puts tracking + registry first (110 ÷ 2 = 55) and the feature store last (35 ÷ 8 ≈ 4.4).' },
      { q: 'Why is the feature store deferred?', o: ['It takes 8 weeks to save 35 hours a quarter: the lowest value, and it does not fit in the 7-week budget', 'Feature stores do not work with registries', 'The team forgot about it', 'It must be bought, not built'], a: 0,
        why: 'Deferring is a decision, not a failure: write it down and revisit it when more models share features.' },
      { q: 'Build cost is 280 hours and the platform saves 240 hours a quarter. What is the payback time?', o: ['About 0.9 quarters', 'About 1.2 quarters', 'About 2.4 quarters', 'It never pays back'], a: 1,
        why: '280 ÷ 240 ≈ 1.17, so a little over one quarter. After that, every quarter saves 240 hours.' },
      { q: 'What is a <b>paved road</b> in platform design?', o: ['A rule that bans other tools', 'A diagram of the network', 'One supported, easy path from code to production that every team can reuse', 'A list of deferred work'], a: 2,
        why: 'Teams follow the road because it is the easiest way, not because they are forced. Leaving it is allowed, but then they own the cost.' }
    ],
    tryit: {
      task: 'A new candidate appears: <code>("model tests in CI", 1, 45)</code>. Add it to the list and re-run the greedy plan with 7 build weeks. Which parts are built now, how many hours are saved, and which part moves to “later”?',
      hint: 'Its value is 45 ÷ 1 = 45 hours per week, so it sorts second. Fill the weeks in order and skip anything that no longer fits.',
      solution: [
        'CAPACITY = 7',
        'CANDIDATES = [',
        '    ("tracking + registry", 2, 110),',
        '    ("ci/cd pipeline",      3,  80),',
        '    ("drift monitoring",    2,  50),',
        '    ("feature store",       8,  35),',
        '    ("model tests in CI",   1,  45),',
        ']',
        'plan, used, saved, later = [], 0, 0, []',
        'for name, wk, h in sorted(CANDIDATES,',
        '                          key=lambda c: c[2] / c[1], reverse=True):',
        '    if used + wk <= CAPACITY:',
        '        plan.append(name); used += wk; saved += h',
        '    else:',
        '        later.append(name)',
        'print(plan, used, saved, later)',
        '# registry, tests, ci/cd → 6 wk, 235 h;',
        '# monitoring (2 wk) no longer fits: later with the feature store'
      ].join('\n'),
      lang: 'python'
    }
  }
});
