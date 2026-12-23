/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'do-incident-response': {
    quiz: [
      {
        q: 'At 09:24 the team rolls back to v2.7 before anyone knows the root cause. Why is that right?',
        o: [
          'Rollbacks are free, so they should be done for every alert',
          'Restoring service first stops the customer impact; the cause can be found afterwards',
          'The root cause can only be found on the old version',
          'The postmortem cannot start until the release is rolled back'
        ],
        a: 1,
        why: 'Every minute of impact costs failed checkouts. A rollback took about 4 minutes to work; debugging could have taken an hour. Mitigate first, then investigate calmly.'
      },
      {
        q: 'What is the <b>incident lead</b> (Mina in the lesson) mainly there to do?',
        o: [
          'Type the fix, because the lead is the most senior engineer',
          'Write the postmortem while the incident is running',
          'Coordinate: keep roles clear, decide on actions like the rollback, and keep track of the timeline',
          'Answer customer emails'
        ],
        a: 2,
        why: 'The lead coordinates and decides. Theo does the hands-on work and Ravi handles communication, so nobody is doing two jobs at once.'
      },
      {
        q: 'The alert fired at 09:12, was acknowledged at 09:16, mitigated at 09:28 and resolved at 09:52. Measured from the alert, what is the <b>MTTR</b>?',
        o: ['4 min', '16 min', '36 min', '40 min'],
        a: 3,
        why: 'MTTR runs from the alert to resolved: 09:52 − 09:12 = 40 min. 4 min is the MTTA (to acknowledge) and 16 min is the time to mitigate.'
      },
      {
        q: 'Which postmortem action item fits a <b>blameless</b> culture best?',
        o: [
          'Theo must double-check every release from now on',
          'Add a canary stage, so a bad release reaches only 5% of traffic before the rest',
          'The developer who wrote v2.8 should present an apology to the team',
          'Stop releasing on Mondays'
        ],
        a: 1,
        why: 'Blameless means fixing the system that let the mistake through. A canary catches the next bad release no matter who wrote it; asking one person to “be more careful” fixes nothing.'
      }
    ],
    tryit: {
      task: 'Write <code>alert_minute(rates, threshold, for_minutes)</code>: it returns the index of the first minute where the error rate has been <b>above</b> <code>threshold</code> for <code>for_minutes</code> minutes in a row, or <code>None</code>. Then write <code>failed(rates, start, end, rpm)</code> that adds up failed requests from minute <code>start</code> up to (not including) <code>end</code>, with <code>rpm</code> requests per minute. Test it with the lesson’s data: the alert should fire at minute 12.',
      hint: 'Loop over minutes from <code>for_minutes - 1</code>, and check the last <code>for_minutes</code> values with <code>all(...)</code>. Failed requests per minute are <code>rate / 100 * rpm</code>.',
      solution: [
        'def alert_minute(rates, threshold, for_minutes):',
        '    for m in range(for_minutes - 1, len(rates)):',
        '        window = rates[m - for_minutes + 1:m + 1]',
        '        if all(r > threshold for r in window):',
        '            return m',
        '    return None',
        '',
        'def failed(rates, start, end, rpm):',
        '    return round(sum(r / 100 * rpm for r in rates[start:end]))',
        '',
        'rates = [0.3] * 6 + [0.9, 1.9, 3.4, 4.8, 5.6, 6.1, 5.9, 6.3,',
        '                     6.0, 5.8, 6.2, 6.0, 6.1, 5.9, 6.0, 6.2,',
        '                     5.8, 6.0, 6.1, 4.0, 1.8, 0.7, 0.3]',
        'print(alert_minute(rates, 2.0, 5))   # 12  -> 09:12',
        'print(failed(rates, 5, 28, 300))     # 323 failed checkouts'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-faster-pipeline': {
    quiz: [
      {
        q: 'Why does the lesson <b>measure</b> every step before changing anything?',
        o: [
          'Measuring makes the pipeline faster by itself',
          'To find the few steps that take most of the time, so the work goes where it pays off',
          'Because the CI tool requires it',
          'To decide which tests to delete'
        ],
        a: 1,
        why: 'Tests (47%) and install (26%) were three quarters of the 34 minutes. Making lint twice as fast would save under 2 minutes.'
      },
      {
        q: 'The npm cache key is a hash of the lockfile. A developer adds a new package. What happens on the next run?',
        o: [
          'The old cache is used, and the new package is missing',
          'The pipeline fails until someone clears the cache by hand',
          'The key changes, so it is a cache miss: the full install runs once and a new cache is saved',
          'Nothing changes, because the cache ignores the lockfile'
        ],
        a: 2,
        why: 'A key based on the lockfile changes exactly when dependencies change. That one run is slower (21 min in the lesson); later runs hit the new cache.'
      },
      {
        q: 'After the change: lint takes 5 min, each test shard 6 min, and build (7 min) <code>needs</code> both. What is the wall-clock time?',
        o: ['11 min', '13 min', '18 min', '36 min'],
        a: 1,
        why: 'Lint and the shards run in parallel, so the slower one counts: max(5, 6) = 6. Then build adds 7: 6 + 7 = 13 min. 36 is the total runner minutes.'
      },
      {
        q: 'Runner minutes per push went <b>up</b> from 34 to 36. Why?',
        o: [
          'Sharding makes each test slower',
          'The cache costs extra minutes to download every time',
          'Each of the six parallel jobs pays its own 2-minute setup (checkout + install)',
          'The build step runs twice'
        ],
        a: 2,
        why: 'One job paid setup once; six jobs pay it six times. That costs 80 runner minutes a day but saves 14 hours of people waiting, so it is worth it.'
      }
    ],
    tryit: {
      task: 'Write <code>wall_time(jobs)</code>. <code>jobs</code> maps a job name to <code>(minutes, [names it needs])</code>. A job starts when all the jobs it needs have finished. Return the time when the last job finishes (the <b>critical path</b>). Test it with the lesson’s jobs: lint 5, four test shards of 6, and build 7 that needs all of them. The answer should be 13.',
      hint: 'A job’s finish time is its own minutes plus the largest finish time among the jobs it needs (0 if it needs none). A small recursive function with a cache works well.',
      solution: [
        'from functools import lru_cache',
        '',
        'def wall_time(jobs):',
        '    @lru_cache(maxsize=None)',
        '    def finish(name):',
        '        minutes, needs = jobs[name]',
        '        return minutes + max((finish(n) for n in needs), default=0)',
        '    return max(finish(n) for n in jobs)',
        '',
        'shards = {f"test{k}": (6, ()) for k in range(1, 5)}',
        'jobs = {"lint": (5, ()), **shards,',
        '        "build": (7, ("lint",) + tuple(shards))}',
        'print(wall_time(jobs))                    # 13',
        'print(sum(m for m, _ in jobs.values()))   # 36 runner minutes'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-slo-error-budget': {
    quiz: [
      {
        q: 'The SLO is 99.9% over 30 days and checkout gets 12,000,000 valid requests in that time. How big is the error budget?',
        o: ['1,200 failures', '12,000 failures', '120,000 failures', '11,988,000 failures'],
        a: 1,
        why: 'The budget is (1 − 0.999) × 12,000,000 = 0.001 × 12,000,000 = 12,000 failed requests.'
      },
      {
        q: 'In the last hour the error rate was 1.44%, a <b>burn rate</b> of 14.4. What does that mean?',
        o: [
          '14.4% of requests failed',
          'The budget is being spent 14.4 times faster than the pace that would use it up exactly at the end of the 30 days',
          '14.4 incidents happened this hour',
          'The SLO has already been broken 14.4 times'
        ],
        a: 1,
        why: 'Burn rate = error rate ÷ (1 − SLO) = 1.44% ÷ 0.1% = 14.4. At that pace one hour uses 2% of the monthly budget, and the whole budget lasts only 50 hours. That is why it pages.'
      },
      {
        q: 'Which is the best <b>SLI</b> for the checkout service?',
        o: [
          'Average CPU use of the checkout servers',
          'Number of deploys per week',
          'Successful checkout requests ÷ valid checkout requests',
          'Hours since the last incident'
        ],
        a: 2,
        why: 'An SLI should measure what users feel. Customers do not see CPU use; they see whether their checkout worked.'
      },
      {
        q: 'On day 20 only 15% of the budget is left, and the policy says to freeze risky releases below 20%. Why does this work better than arguing each time?',
        o: [
          'Because product and engineering agreed the rule <b>before</b> the budget ran low, so the number decides',
          'Because freezes make the SLO easier to meet next month',
          'Because engineers always prefer reliability work',
          'Because the SLA requires a freeze'
        ],
        a: 0,
        why: 'The policy was agreed in advance. 1,800 failures are left, and one average incident (2,733) would break the SLO, so the team spends the next days fixing failover instead of shipping features.'
      }
    ],
    tryit: {
      task: 'Write <code>budget_report(slo, valid, failures)</code> where <code>failures</code> is a list of failed requests per day so far. Return a dict with <code>allowed</code>, <code>spent</code>, <code>left</code> (a share, 0 to 1) and <code>freeze</code> (<code>True</code> when less than 20% is left). Also write <code>burn_rate(error_rate, slo)</code>. Test with the lesson: SLO 0.999, 12,000,000 requests, 100 failures a day for 20 days plus 2,850, 3,900 and 1,450 on days 6, 13 and 18.',
      hint: 'allowed = (1 − slo) × valid. left = 1 − spent / allowed. burn_rate = error_rate / (1 − slo).',
      solution: [
        'def budget_report(slo, valid, failures):',
        '    allowed = (1 - slo) * valid',
        '    spent = sum(failures)',
        '    left = 1 - spent / allowed',
        '    return {"allowed": round(allowed), "spent": spent,',
        '            "left": round(left, 3), "freeze": left < 0.20}',
        '',
        'def burn_rate(error_rate, slo):',
        '    return error_rate / (1 - slo)',
        '',
        'days = [100] * 20',
        'for day, n in [(6, 2850), (13, 3900), (18, 1450)]:',
        '    days[day - 1] += n',
        'print(budget_report(0.999, 12_000_000, days))',
        '# {\'allowed\': 12000, \'spent\': 10200, \'left\': 0.15, \'freeze\': True}',
        'print(round(burn_rate(0.0144, 0.999), 1))   # 14.4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-k8s-migration': {
    quiz: [
      {
        q: 'Why does <b>postgres</b> stay on its VM in Kumo Mart’s plan?',
        o: [
          'Databases cannot run in containers at all',
          'It is stateful: data, backups and failover are the hard part, and moving it adds risk for little gain',
          'It uses the least CPU, so it is not worth moving',
          'Kubernetes does not allow more than five services'
        ],
        a: 1,
        why: 'Stateful systems are the riskiest to move. The savings and faster deploys come from the stateless services, so the plan leaves the database where it is.'
      },
      {
        q: 'Why do <b>web</b> and <b>worker</b> move first, and <b>payments</b> last?',
        o: [
          'Alphabetical order keeps the plan simple',
          'The biggest services should always move first',
          'Low-risk services first, so the team learns on something safe before touching the critical path',
          'payments needs the most nodes'
        ],
        a: 2,
        why: 'The plan sorts by risk. Mistakes on web or worker are cheap to undo; by the time payments moves, the team has practised the shift-and-rollback routine four times.'
      },
      {
        q: 'At 10% traffic the payments pods restart with <code>OOMKilled</code>. What is the best first action?',
        o: [
          'Shift traffic back to 0% (the VM is still running), then raise the memory limit above the measured peak',
          'Delete the cluster and start again',
          'Move 100% of traffic so the problem shows up faster',
          'Remove all memory limits for every pod'
        ],
        a: 0,
        why: 'Keeping the old VMs running makes the way back instant. The pods needed 310 Mi at peak but had a 256 Mi limit, so the fix is a limit above real peak use (512 Mi).'
      },
      {
        q: 'The migration costs $9,000 of engineering time and saves $895 a month. About how long until it pays back?',
        o: ['About 3 months', 'About 10 months', 'About 2 years', 'It never pays back'],
        a: 1,
        why: '$9,000 ÷ $895 per month ≈ 10.1 months. If the team expected to change platforms again within a year, staying on VMs would be a reasonable choice.'
      }
    ],
    tryit: {
      task: 'Write <code>nodes_needed(cores, node_cores=4, fill=0.7, peak=1.3, min_nodes=3)</code>: multiply the used cores by the peak margin, divide by the usable cores per node (<code>node_cores × fill</code>), round up, and never go below <code>min_nodes</code>. Then write <code>payback_months(before, after, cost)</code>. Test with the lesson: 4.6 cores used → 3 nodes, and $1,680 → $785 with $9,000 of work → about 10 months.',
      hint: 'Use <code>math.ceil</code> to round up and <code>max()</code> for the minimum. Payback = cost ÷ (before − after).',
      solution: [
        'import math',
        '',
        'def nodes_needed(cores, node_cores=4, fill=0.7, peak=1.3, min_nodes=3):',
        '    usable = node_cores * fill',
        '    return max(min_nodes, math.ceil(cores * peak / usable))',
        '',
        'def payback_months(before, after, cost):',
        '    saving = before - after',
        '    return cost / saving if saving > 0 else float("inf")',
        '',
        'print(nodes_needed(4.6))                         # 3',
        'print(nodes_needed(12.0))                        # 6',
        'print(round(payback_months(1680, 785, 9000), 1)) # 10.1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
