/* Anomaly Detection track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'segment-baselines': {
    quiz: [
      {
        q: 'With one chain-wide baseline, why did Sapporo’s jump from about 20 to <b>46</b> refunds raise no alert?',
        o: [
          'The robust z-score ignores values above the median',
          'The chain-wide σ (about 89) mostly measures the gap between big and small stores, so 46 sits well inside the band',
          'Sapporo’s data was missing from the chain-wide table',
          'A z-score cannot be computed for small numbers'
        ],
        a: 1,
        why: 'Pooling Tokyo (≈ 200 a day) with Sapporo (≈ 20 a day) gives a huge spread. Against that spread, 46 is close to the chain median of 80.5 and even scores z ≈ −0.39.'
      },
      {
        q: 'What does <code>df.groupby("store").n.transform(rz)</code> return?',
        o: [
          'One robust z-score per store',
          'The median refund count of each store',
          'A z-score for every row, computed against that row’s own store',
          'Only the rows where |z| &gt; 3'
        ],
        a: 2,
        why: '<code>transform</code> runs <code>rz</code> on each store’s group and returns a result with the same shape as the input, so every day gets a score from its own store’s median and MAD.'
      },
      {
        q: 'Why does the lesson use the median and MAD instead of the mean and standard deviation?',
        o: [
          'The spike being scored barely moves the median and MAD, so it cannot hide itself',
          'The median is faster to compute',
          'Pandas has no standard-deviation function',
          'MAD always gives smaller z-scores, so there are fewer alerts'
        ],
        a: 0,
        why: 'A plain mean and σ include the spike, which drags them towards it and shrinks its own z-score. With the plain mean, Tokyo’s day 10 scores only 2.97; with median and MAD it scores 4.72.'
      },
      {
        q: 'Hana Mart opens a new store in Fukuoka. What is the safest way to monitor its refunds in the first week?',
        o: [
          'Score it against its own 3 days of history',
          'Do not monitor it until it has a full year of data',
          'Use a z-score threshold of 1 instead of 3',
          'Start it on a similar store’s baseline, and switch to its own once it has about two weeks of data'
        ],
        a: 3,
        why: 'Three days give a very noisy median and MAD, so alerts would be random. Borrowing a similar store’s baseline keeps coverage while the new store builds its own history.'
      }
    ],
    tryit: {
      task: 'Write <code>per_group_alerts(df, key, col, k=3)</code> that adds a robust z-score per group and returns the rows with |z| &gt; k. Test it on a small table with two stores, one at about 200 a day and one at about 20 a day, and give the small store one spike to 46.',
      hint: 'Write a helper <code>rz(x)</code>: subtract the median and divide by 1.4826 × the median absolute deviation. Then use <code>df.groupby(key)[col].transform(rz)</code>.',
      solution: [
        'import pandas as pd',
        '',
        'def rz(x):',
        '    med = x.median()',
        '    rsd = 1.4826 * (x - med).abs().median()',
        '    return (x - med) / rsd',
        '',
        'def per_group_alerts(df, key, col, k=3):',
        '    df = df.copy()',
        '    df["z"] = df.groupby(key)[col].transform(rz)',
        '    return df[df["z"].abs() > k]',
        '',
        'df = pd.DataFrame({',
        '    "store": ["big"] * 7 + ["small"] * 7,',
        '    "n": [198, 212, 189, 225, 204, 231, 195,',
        '          19, 22, 18, 46, 20, 23, 17]})',
        'print(per_group_alerts(df, "store", "n"))',
        '# only the small store\'s 46 is flagged'
      ].join('\n'),
      lang: 'python'
    }
  },

  'review-budget': {
    quiz: [
      {
        q: 'The top bucket of 50 claims holds 14 fraud cases; the whole day has 28 fraud in 500 claims. What is the <b>lift</b> of the top bucket?',
        o: ['2.8×', '5×', '14×', '0.28×'],
        a: 1,
        why: 'Precision in the top bucket is 14 / 50 = 28%. The base rate is 28 / 500 = 5.6%. Lift = 28% ÷ 5.6% = 5: reviewing by risk finds fraud 5 times faster than reviewing at random.'
      },
      {
        q: 'A review costs $15 and a missed fraud costs $1,200. Above which hit rate does a review pay for itself?',
        o: ['12.5%', '5.6%', '1.25%', '80%'],
        a: 2,
        why: 'Break-even is cost ÷ loss = 15 / 1200 = 0.0125. If more than 1.25% of the claims in a batch are fraud, reviewing that batch saves more than it costs.'
      },
      {
        q: 'Why is the best team size the point where the <b>cumulative</b> net value peaks?',
        o: [
          'Because that is where the most fraud is caught',
          'Because the cumulative line always peaks at half the claims',
          'Because analysts get slower after five people',
          'Because after the peak each extra bucket adds negative value: its fraud is worth less than its review cost'
        ],
        a: 3,
        why: 'Each bucket adds its own value to the total. The total grows while buckets are positive and starts to fall at the first bucket whose fraud × $1,200 is below 50 × $15 = $750.'
      },
      {
        q: 'Analysts only ever review the highest-scored claims. What risk does this create over time?',
        o: [
          'You never learn about fraud the model scores low, so new kinds of fraud stay hidden',
          'The model becomes too accurate',
          'Review cost per claim goes up',
          'The break-even hit rate changes every day'
        ],
        a: 0,
        why: 'Labels only come from reviewed claims. Reviewing a small random sample as well gives labels for the low-score region and shows when fraud starts to move there.'
      }
    ],
    tryit: {
      task: 'Write <code>best_team(found, loss, review, per_analyst)</code>. <code>found</code> lists the fraud found in each bucket of <code>per_analyst</code> claims, riskiest first. Return the team size with the highest net value per day, and that value. Check it with <code>[14, 6, 3, 2, 1, 0, 1, 0, 0, 1]</code>, $1,200, $15 and 50.',
      hint: 'The value of one bucket is <code>f * loss - per_analyst * review</code>. Keep a running total and remember the best total and the bucket count where it happened.',
      solution: [
        'def best_team(found, loss, review, per_analyst):',
        '    cost = per_analyst * review',
        '    total, best, best_n = 0, float("-inf"), 0',
        '    for n, f in enumerate(found, start=1):',
        '        total += f * loss - cost',
        '        if total > best:',
        '            best, best_n = total, n',
        '    return best_n, best',
        '',
        'found = [14, 6, 3, 2, 1, 0, 1, 0, 0, 1]',
        'print(best_team(found, 1200, 15, 50))  # (5, 27450)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'alert-storm': {
    quiz: [
      {
        q: 'In the lesson, what does the <code>steady()</code> rule remove?',
        o: [
          'Every alert from downstream services',
          'Repeated pages for the same alert in later minutes',
          'One-minute blips: a page whose alert did not also fire the minute before or after',
          'Alerts that started before 02:10'
        ],
        a: 2,
        why: '<code>steady</code> keeps a page only if the same (service, metric) also fired at m − 1 or m + 1. Four lone pages were dropped: 35 → 31.'
      },
      {
        q: 'What is the difference between <b>deduplication</b> and <b>grouping</b>?',
        o: [
          'Deduplication merges repeats of the same alert; grouping merges different alerts that share one cause',
          'They are two names for the same step',
          'Deduplication uses the dependency map; grouping uses time',
          'Grouping deletes alerts; deduplication keeps them all'
        ],
        a: 0,
        why: 'Deduplication turned 31 per-minute pages into 8 alerts, one per service + metric. Grouping then used the dependency map to merge 7 of those into one db incident.'
      },
      {
        q: 'Why did the search disk alert stay a separate incident?',
        o: [
          'It fired too early to count',
          'Search has no upstream service in the map, so <code>root("search")</code> is search itself',
          'Disk alerts are always ignored',
          'It was dropped by the persistence rule'
        ],
        a: 1,
        why: 'Grouping is by root. Search is not downstream of db, so it forms its own group. Good grouping reduces noise without hiding an unrelated problem.'
      },
      {
        q: 'Why is the timing check (db fired first, at 02:10) useful?',
        o: [
          'It decides which alerts are blips',
          'It makes the persistence window shorter',
          'It shows the evidence agrees with the dependency map: the cause should alert before the services that depend on it',
          'It proves the search disk caused the outage'
        ],
        a: 2,
        why: 'If a downstream service had alerted long before db, the map might be wrong or the incident might have another cause. Matching order and topology makes the root-cause guess safer.'
      }
    ],
    tryit: {
      task: 'Write <code>dedupe(fires)</code> that takes a list of <code>(minute, service, metric)</code> pages and returns a dict <code>{(service, metric): (first_minute, last_minute)}</code>. Test it with db latency at minutes 10–15 and api errors at 12–13: you should get 2 alerts.',
      hint: 'Loop over the pages. For each key, keep the smallest and largest minute seen so far. <code>dict.get(key)</code> returns None the first time.',
      solution: [
        'def dedupe(fires):',
        '    alerts = {}',
        '    for m, svc, met in fires:',
        '        key = (svc, met)',
        '        if key in alerts:',
        '            lo, hi = alerts[key]',
        '            alerts[key] = (min(lo, m), max(hi, m))',
        '        else:',
        '            alerts[key] = (m, m)',
        '    return alerts',
        '',
        'fires = [(m, "db", "lat") for m in range(10, 16)]',
        'fires += [(12, "api", "err"), (13, "api", "err")]',
        'print(dedupe(fires))',
        '# {(\'db\', \'lat\'): (10, 15), (\'api\', \'err\'): (12, 13)}'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sensor-debug': {
    quiz: [
      {
        q: 'The freezer detector learned σ = 4.90 °C, but the freezer spec is −18 ± 0.5 °C. What does that tell you first?',
        o: [
          'The freezer is broken',
          'The threshold should be 2σ instead of 3σ',
          'The night readings are wrong',
          'Something in the training data is far from normal readings and is inflating the spread'
        ],
        a: 3,
        why: 'A learned spread ten times wider than the physical spec points at the data. The histogram then showed 8 readings of exactly 0.0 °C.'
      },
      {
        q: 'Why is <code>train[train != 0]</code> a risky fix?',
        o: [
          'It is slower than using the status flag',
          'A real failure could truly read 0 °C, and that reading would be thrown away',
          'NumPy cannot compare floats with 0',
          'It removes too few readings'
        ],
        a: 1,
        why: 'The value 0.0 has two meanings here: “offline” and a real temperature. Only the logger’s status flag tells them apart, so filter on the flag.'
      },
      {
        q: 'After the fix, how much warning did the detector give before the food became unsafe?',
        o: ['None', '1 hour', '4 hours', '9 hours'],
        a: 2,
        why: 'The first alarm is at 01:00 (−16.4 °C). The freezer passed −12 °C at 05:00, so the team had 4 hours to act.'
      },
      {
        q: 'What is the purpose of <code>assert (z[:4] &gt; 3).any()</code> at the end of the code?',
        o: [
          'It is a replay test: if a future change makes the detector miss last night’s failure by 01:00, the test fails',
          'It speeds up the detector',
          'It removes the first 4 readings',
          'It checks that the training data has 4 zeros'
        ],
        a: 0,
        why: 'Real incidents make the best regression tests. Run them in CI so the same silent failure cannot return with the next logger or code update.'
      }
    ],
    tryit: {
      task: 'Write <code>fit_band(values, status, k=3)</code> that ignores readings whose status is not <code>"ok"</code> and returns <code>(low, high)</code> = mean ± k·σ. Then show that a reading of −16.4 °C is outside the band, using training data of −18.0 ± 0.3 °C with two “offline” zeros.',
      hint: 'Use a boolean mask: <code>values[status == "ok"]</code>. Then compute <code>mean()</code> and <code>std()</code> on what is left.',
      solution: [
        'import numpy as np',
        '',
        'def fit_band(values, status, k=3):',
        '    ok = values[status == "ok"]',
        '    mu, sd = ok.mean(), ok.std()',
        '    return mu - k * sd, mu + k * sd',
        '',
        'values = np.array([-18.3, -17.8, 0.0, -18.1, -17.7, 0.0, -18.2])',
        'status = np.array(["ok", "ok", "offline", "ok", "ok", "offline", "ok"])',
        'low, high = fit_band(values, status)',
        'print(round(low, 2), round(high, 2))',
        'print(not (low <= -16.4 <= high))  # True: alarm'
      ].join('\n'),
      lang: 'python'
    }
  }
});
