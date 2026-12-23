/* Cloud Cost & FinOps — practice for the advanced lessons (builder B). Example prices are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'spend-forecast': {
    quiz: [
      { q: 'After 20 of 30 days you have spent $19,756 and the last 7 days average $1,045.86. What is the 7-day run-rate forecast?', o: ['$29,634', '$30,215', '$31,376', '$20,802'], a: 1,
        why: 'Spent + days left × recent rate = 19,756 + 10 × 1,045.86 ≈ $30,215.' },
      { q: 'Spend has risen steadily all month. Which forecast is most likely to be too <b>low</b>?', o: ['Straight-line trend', '7-day moving average', 'Average day so far × days in month', 'They are all the same'], a: 2,
        why: 'The month’s average includes the cheaper early days, so it lags behind a rising trend.' },
      { q: 'Why alert on the forecast and not only on actual spend?', o: ['Forecasts are always exact', 'It warns while there is still time to act', 'Actual spend is not available', 'It reduces the bill by itself'], a: 1,
        why: 'Actual-spend alerts fire after the money is spent. A forecast alert fires days earlier — in the lesson, 11 days before month-end.' },
      { q: 'Three methods give $29.6k, $30.2k and $31.0k against a $30k budget. What is the best report?', o: ['“We are fine”, using the lowest number', 'Only the highest number, to be safe', 'Nothing until the month ends', 'The range, the method you trust and the driver of growth'], a: 3,
        why: 'A forecast is uncertain. Give the range, say which method has been most accurate on past months, and explain what is growing.' }
    ],
    tryit: {
      task: 'Write <code>run_rate(cost, days, window)</code> that forecasts month-end spend as spent so far + days left × the mean of the last <code>window</code> days. Then write <code>alert_day(cost, days, budget)</code> that returns the first day (from day 7) on which the 7-day forecast passes the budget. With the lesson data it should return <code>19</code>.',
      hint: 'Loop <code>d</code> from 7 to <code>len(cost)</code> and call <code>run_rate(cost[:d], days, 7)</code> each time.',
      solution: [
        'from statistics import mean',
        '',
        'def run_rate(cost, days, window=7):',
        '    left = days - len(cost)',
        '    rate = mean(cost[-window:])',
        '    return sum(cost) + rate * left',
        '',
        'def alert_day(cost, days, budget):',
        '    for d in range(7, len(cost) + 1):',
        '        f = run_rate(cost[:d], days)',
        '        if f > budget:',
        '            return d',
        '    return None',
        '',
        'cost = [905, 890, 930, 945, 920,',
        '        960, 955, 970, 985, 960,',
        '        1005, 990, 1020, 1010, 1035,',
        '        1050, 1025, 1060, 1075, 1066]',
        'print(round(run_rate(cost, 30)))  # 30215',
        'print(alert_day(cost, 30, 30_000))  # 19'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cost-anomalies': {
    quiz: [
      { q: 'A service usually costs $40.7/day (sd $2.1). Today it costs $186. What is the z-score, roughly?', o: ['3', '68', '7', '145'], a: 1,
        why: 'z = (186 − 40.7) / 2.1 ≈ 69 (68.3 with the exact sd). $145 is the extra spend, not the z-score.' },
      { q: 'Why can a big spike in one service be invisible in the total?', o: ['Totals are calculated weekly', 'z-scores do not work on totals', 'The total is noisier, and another service may be lower that day', 'Cloud bills round the total'], a: 2,
        why: 'The total adds the noise of every service. In the lesson compute was $67 quieter, so the $145 egress jump gave a total z of only 1.1.' },
      { q: 'A logging service costs $6/day with sd $0.17 and today costs $9.50. What should a good rule do?', o: ['Stay quiet: z is high but the extra is only about $4/day', 'Page the on-call engineer', 'Delete the logs', 'Raise the z threshold to 100 for every service'], a: 0,
        why: 'A dollar floor (e.g. $50/day) stops tiny services with tiny noise from flooding the channel.' },
      { q: 'An extra $145/day is found on the monthly bill 20 days later. How much did the delay cost?', o: ['$145', '$725', '$2,900', '$4,350'], a: 2,
        why: '$145 × 20 days = $2,900. A daily alert would have limited it to about one day of extra spend.' }
    ],
    tryit: {
      task: 'Write <code>check(hist, today, z_max=3, min_usd=50)</code> that returns the list of services that need an alert. <code>hist</code> maps a service to its last 14 daily costs; <code>today</code> maps it to today’s cost. Test with the lesson data: only <code>egress</code> should be returned.',
      hint: 'For each service compute <code>mean</code> and <code>stdev</code> of its history, then <code>z</code> and <code>extra = today - mean</code>. Both rules must pass.',
      solution: [
        'from statistics import mean, stdev',
        '',
        'def check(hist, today, z_max=3, min_usd=50):',
        '    out = []',
        '    for svc, h in hist.items():',
        '        m, s = mean(h), stdev(h)',
        '        x = today[svc]',
        '        z, extra = (x - m) / s, x - m',
        '        if z > z_max and extra > min_usd:',
        '            out.append(svc)',
        '    return out',
        '',
        'hist = {',
        '  "compute": [880, 1010, 940, 820, 1060,',
        '              900, 990, 870, 1040, 950,',
        '              830, 1000, 920, 1050],',
        '  "egress": [40, 44, 38, 42, 41, 39, 43,',
        '             40, 37, 42, 44, 39, 41, 40],',
        '  "logs": [6.0, 6.2, 5.8, 6.1, 5.9, 6.0,',
        '           6.3, 5.7, 6.0, 6.1, 5.9, 6.2,',
        '           6.0, 5.8],',
        '}',
        'today = {"compute": 880, "egress": 186,',
        '         "logs": 9.5}',
        'print(check(hist, today))  # [\'egress\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ai-workload-cost': {
    quiz: [
      { q: 'Example prices: $3 per 1M input tokens, $15 per 1M output tokens. A request uses 1,500 input and 300 output tokens. What does it cost?', o: ['$0.0045', '$0.0090', '$0.0540', '$0.0180'], a: 1,
        why: '(1,500 × 3 + 300 × 15) / 1,000,000 = (4,500 + 4,500) / 1,000,000 = $0.009.' },
      { q: 'Two GPUs at $4/hour run all month (720 h), plus $4,000 of people cost. What is the monthly cost?', o: ['$5,760', '$8,000', '$9,760', '$11,520'], a: 2,
        why: '2 × 4 × 720 = $5,760 for the GPUs, + $4,000 = $9,760, whatever the traffic.' },
      { q: 'Traffic halves. What happens to the cost of each option?', o: ['API cost halves; self-hosted cost stays the same', 'Both halve', 'Both stay the same', 'Self-hosted halves; API stays the same'], a: 0,
        why: 'API cost is variable (per token); rented GPUs and people are fixed costs that do not shrink with traffic.' },
      { q: 'Self-hosting costs $9,760/month; the API costs $0.27 per daily request per month. Where is the break-even?', o: ['About 3,600 requests/day', 'About 9,760 requests/day', 'About 27,000 requests/day', 'About 36,150 requests/day'], a: 3,
        why: '9,760 / 0.27 ≈ 36,148 requests a day. Below that the API is cheaper; above it self-hosting is.' }
    ],
    tryit: {
      task: 'Write <code>break_even(tok_in, tok_out, gpus)</code> that returns the requests per day at which the API and self-hosting cost the same, using the lesson’s example prices ($3 and $15 per 1M tokens, $4 per GPU-hour, 720 hours, $4,000 people cost, 30 days). Check: <code>break_even(1500, 300, 2)</code> ≈ 36,148 and <code>break_even(1500, 200, 2)</code> ≈ 43,378.',
      hint: 'Per-request cost = <code>(tok_in * 3 + tok_out * 15) / 1e6</code>. Monthly fixed cost = <code>gpus * 4 * 720 + 4000</code>. Divide fixed cost by (per-request cost × 30).',
      solution: [
        'IN_PM, OUT_PM = 3.00, 15.00  # example',
        'GPU_HR, OPS = 4.00, 4_000',
        '',
        'def per_request(t_in, t_out):',
        '    return (t_in * IN_PM',
        '            + t_out * OUT_PM) / 1e6',
        '',
        'def break_even(t_in, t_out, gpus):',
        '    fixed = gpus * GPU_HR * 720 + OPS',
        '    per_day = per_request(t_in, t_out) * 30',
        '    return fixed / per_day',
        '',
        'print(round(break_even(1500, 300, 2)))',
        '# 36148',
        'print(round(break_even(1500, 200, 2)))',
        '# 43378'
      ].join('\n'),
      lang: 'python'
    }
  }
});
