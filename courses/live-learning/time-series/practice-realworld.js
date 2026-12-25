/* Time Series track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ts-golden-week': {
    quiz: [
      { q: 'Why did the forecast for the office store predict 305 cups on 29 April?', o: ['The data for that day was missing', 'It copied the previous Wednesday and knew nothing about the holiday', 'The model was trained on tourist stores', 'Someone typed the wrong number'], a: 1,
        why: 'Seasonal naive copies the same weekday last week. With no holiday calendar, a public holiday on a Wednesday looks like any other Wednesday.' },
      { q: 'The chain-level error over Golden Week was only −119 cups. Why was that misleading?', o: ['The chain total was wrong', 'Holidays should be excluded from totals', 'Store errors of +752 and −871 cancelled out', 'It was not misleading'], a: 2,
        why: 'Decisions (milk, beans, staff) are made per store. Over- and under-forecasts in different stores hide each other in the total.' },
      { q: 'In 2026, 3 May (Constitution Memorial Day) fell on a Sunday. What followed?', o: ['No extra day off', 'The holiday moved to Saturday 2 May', 'Golden Week was cancelled', 'A substitute holiday on 6 May'], a: 3,
        why: 'When a public holiday falls on a Sunday, the next weekday that is not already a holiday becomes a substitute holiday. 4 and 5 May were holidays, so it was 6 May.' },
      { q: 'What makes a postmortem “blameless”?', o: ['It looks for system causes and owned actions, not a person to blame', 'Nobody writes anything down', 'Only managers attend', 'It is held only for small incidents'], a: 0,
        why: 'Blameless reviews ask what in the process allowed the miss (no calendar input, no per-store alerts) so the fix prevents it next time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a small holiday calendar check: for the 14 days from 27 April 2026, print every public holiday, and every working day that sits in a block of at most 2 working days between days off (a likely bridge day).',
      hint: 'Mark each day as off (holiday or weekend) or working, then measure the length of each run of working days.',
      solution: 'from datetime import date, timedelta\nHOL = {date(2026, 4, 29), date(2026, 5, 3), date(2026, 5, 4), date(2026, 5, 5), date(2026, 5, 6)}\ndays = [date(2026, 4, 27) + timedelta(days=i) for i in range(14)]\noff = [d in HOL or d.weekday() >= 5 for d in days]\ni = 0\nwhile i < len(days):\n    if off[i]:\n        if days[i] in HOL:\n            print(days[i], "holiday")\n        i += 1\n        continue\n    j = i\n    while j < len(days) and not off[j]:\n        j += 1\n    if j - i <= 2:\n        for d in days[i:j]:\n            print(d, "bridge day")\n    i = j',
      lang: 'python'
    }
  },
  'ts-anomaly-vs-error': {
    quiz: [
      { q: 'Day 11 shows exactly twice the usual sales, and the export has 2 rows for that day. What is it?', o: ['A real demand spike', 'A data glitch: fix the data before anything else', 'Forecast bias', 'A seasonal effect'], a: 1,
        why: 'A duplicated load doubles the number. Training on it would teach the model phantom demand; de-duplicate first.' },
      { q: 'Day 18 is +54 cups, the data is clean, and a TV show mentioned the store. What should you do?', o: ['Retrain immediately with it', 'Delete the store from the model', 'Label it as a one-off event and keep it out of training', 'Lower the interval to 50%'], a: 2,
        why: 'It is a real but one-off anomaly. Label it so it does not distort the model; if such events repeat, add them as a feature.' },
      { q: 'Seven errors in a row are all positive, though only two leave the band. What does that point to?', o: ['A biased forecast that needs fixing', 'Seven separate anomalies', 'Normal noise', 'Duplicated data'], a: 0,
        why: 'With an unbiased forecast, 7 same-sign errors happen by chance only about 1.6% of the time. The level has shifted and the forecast has not followed.' },
      { q: 'Why can a biased forecast flood an anomaly detector with alerts?', o: ['Detectors cannot read forecasts', 'Bias makes the band wider', 'Bias removes the noise', 'The detector measures surprise against the forecast, so normal days look strange'], a: 3,
        why: 'Anomaly checks compare actuals with the forecast. If the forecast is off, ordinary days fall outside the band; fix the forecast first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a triage function: given errors and row counts per day, label each day outside the band as “data”, “event” or “bias run” (part of 5 or more same-sign errors in a row).',
      hint: 'Check rows first, then look for a run that contains the day, otherwise call it an event.',
      solution: 'err = [2, -3, 30, 1, -2, 25, -4, 3, 14, 5, 9, 15, 7]\nrows = [1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]\nBAND = 12\ndef in_run(t, k=5):\n    s = 1 if err[t] > 0 else -1\n    for a in range(max(0, t - k + 1), t + 1):\n        w = err[a:a + k]\n        if len(w) == k and all(e * s > 0 for e in w):\n            return True\n    return False\nfor t, e in enumerate(err):\n    if abs(e) > BAND:\n        label = "data" if rows[t] != 1 else "bias run" if in_run(t) else "event"\n        print(t, e, label)',
      lang: 'python'
    }
  },
  'ts-drift': {
    quiz: [
      { q: 'The alert fires when the 2-week average MAE exceeds 1.5 × the 6.0 baseline. Why use 2 weeks instead of 1?', o: ['It is cheaper to compute', 'Two weeks is the horizon', 'It avoids alarms on a single noisy week while still reacting quickly', 'The baseline is measured in 2 weeks'], a: 2,
        why: 'One bad week happens by chance. Requiring a short run cuts false alarms; in the lesson it still fired in week 10, one week after the change.' },
      { q: 'Bias is negative every week after the rival café opened. What does that mean?', o: ['The forecast is too low', 'The forecast is too high', 'The data is missing', 'The model has no bias'], a: 1,
        why: 'Bias here is the mean of actual − forecast. Negative values mean the forecast is above what sold, so the shop over-orders.' },
      { q: 'Skill against seasonal naive drops to −0.42. What is the safest short-term action?', o: ['Fall back to seasonal naive while the model is retrained', 'Turn off monitoring', 'Raise the alert threshold', 'Keep the model; skill always recovers'], a: 0,
        why: 'Negative skill means copying last week is better. Use it as a fallback, retrain on recent data, re-backtest, then switch back.' },
      { q: 'Row counts and menu codes look normal, but the same inputs now lead to fewer cups. Which drift is it?', o: ['Data drift', 'A data glitch', 'Seasonality', 'Concept drift'], a: 3,
        why: 'Data drift changes the inputs; concept drift changes the relationship between inputs and demand, here caused by a competitor.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given weekly MAE and seasonal-naive MAE, write a monitor that prints, for each week, “ok”, “alert” (2-week mean above 1.5 × baseline) and “fallback” (model worse than seasonal naive).',
      hint: 'Loop from week 2; compute the 2-week mean and compare model MAE with seasonal naive MAE for the same week.',
      solution: 'BASE = 5.0\nmae = [4.8, 5.2, 4.9, 7.9, 9.1, 9.8, 5.6, 5.1]\nsnaive = [7.5, 7.8, 7.2, 9.0, 8.1, 7.9, 7.6, 7.4]\nfor w in range(1, len(mae)):\n    flags = []\n    if (mae[w - 1] + mae[w]) / 2 > 1.5 * BASE:\n        flags.append("alert")\n    if mae[w] > snaive[w]:\n        flags.append("fallback")\n    print("week", w + 1, " ".join(flags) or "ok")',
      lang: 'python'
    }
  }
});
