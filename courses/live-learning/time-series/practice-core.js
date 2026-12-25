/* Time Series track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ts-anatomy': {
    quiz: [
      { q: 'In the Shibuya series, every Saturday sits about 30 cups above the trend. Which component is that?', o: ['Trend', 'Seasonality', 'Noise', 'A cycle'], a: 1,
        why: 'It repeats on a fixed calendar period (every 7 days), which is what seasonality means. A cycle has no fixed period, and the trend is the slow drift underneath.' },
      { q: 'Monday of week 1: trend 200, season −20, noise +3. How many cups were sold?', o: ['223', '177', '183', '203'], a: 2,
        why: 'Additive model: 200 + (−20) + 3 = 183. 177 subtracts the noise instead of adding it; 223 adds the season with the wrong sign.' },
      { q: 'The noise has an RMS of about 3.2 cups. What does that tell you about forecasting this store?', o: ['A good model should reach an error of 0', 'The trend is 3.2 cups a day', 'No forecast can reliably beat an error of roughly that size', 'The season is too weak to use'], a: 2,
        why: 'Noise is the part nothing explains, so it sets an error floor. The trend is +2 cups a day, and the season (up to ±30) is strong.' },
      { q: 'As a store doubles in size, its Saturday bump grows from +30 to +60 cups. What is the best way to model that?', o: ['Treat the season as multiplicative, or take logs first', 'Add more noise', 'Ignore it: additive is always fine', 'Remove the trend and keep +30'], a: 0,
        why: 'A swing that grows with the level is multiplicative: Saturday adds a percentage, not a fixed amount. Logs turn it into an additive pattern.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A store manager sends you 14 days of cups: 150, 160, 158, 162, 175, 210, 190, 156, 166, 164, 168, 181, 216, 196. Estimate the trend per day (compare the two weekly means) and the Saturday effect (Saturday minus its week’s mean).',
      hint: 'Mean of week 2 minus mean of week 1, divided by 7, gives cups per day. For Saturday use index 5 and 12.',
      solution: 'cups = [150, 160, 158, 162, 175, 210, 190, 156, 166, 164, 168, 181, 216, 196]\nw1, w2 = cups[:7], cups[7:]\nm1, m2 = sum(w1) / 7, sum(w2) / 7\nprint(round((m2 - m1) / 7, 2))   # trend: about 0.86 cups per day\nprint(round(w1[5] - m1, 1), round(w2[5] - m2, 1))  # Saturday: about +38 both weeks',
      lang: 'python'
    }
  },
  'ts-resample-ma': {
    quiz: [
      { q: 'You resample daily cups sold into weekly figures. Which aggregate fits?', o: ['Mean', 'Last value', 'Sum', 'Maximum'], a: 2,
        why: 'Cups are a count (a flow), so a week’s figure is the sum. Mean fits levels like temperature; last value fits balances like stock on hand.' },
      { q: 'Why does a 7-day moving average remove the weekday pattern but a 3-day one does not?', o: ['Each 7-day window holds one of every weekday, so their effects cancel', '7 is a prime number', 'Longer windows always remove all patterns', 'The 3-day average uses the future'], a: 0,
        why: 'The window must match the season length. A 3-day window holds different weekdays each time, so it still swings (185.0 to 267.3 in the lesson).' },
      { q: 'Demand jumped by about 50 cups on day 15. The 7-day trailing average on day 15 says 208.1. Why so low?', o: ['The data is wrong', 'It still averages 6 days from before the jump, so it lags', 'Trailing averages ignore the newest day', 'The average uses the median'], a: 1,
        why: 'A trailing average only uses the past, so after a real change it needs a full window to catch up. That lag is the price of using no future data.' },
      { q: 'A weekly total suddenly drops 16%. What should you check first?', o: ['Retrain the model', 'Change the moving-average window', 'Report the drop to management', 'The number of rows (days) in that week'], a: 3,
        why: 'In the lesson, a missing Saturday turned 1,400 into 1,176: a fake 16% drop. Count rows per bucket before trusting a total.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hourly sales for one day arrive as a list of (hour, cups) pairs, but hour 13 is missing: (8, 30), (9, 42), (10, 25), (11, 28), (12, 55), (14, 31), (15, 22), (16, 18). Compute the day total and flag that it may be too low.',
      hint: 'Sum the cups, and compare the number of hours you received with the hours the store was open (8 to 16 = 9 hours).',
      solution: 'rows = [(8, 30), (9, 42), (10, 25), (11, 28), (12, 55), (14, 31), (15, 22), (16, 18)]\ntotal = sum(c for _, c in rows)\nexpected = set(range(8, 17))\nmissing = sorted(expected - {h for h, _ in rows})\nprint(total, missing)  # 251 [13]\nif missing:\n    print("warning: total may be too low, missing hours", missing)',
      lang: 'python'
    }
  },
  'ts-baselines': {
    quiz: [
      { q: 'What does a seasonal-naive forecast predict for next Saturday?', o: ['The average of all past days', 'Last Saturday’s value', 'Yesterday’s value', 'The trend line value'], a: 1,
        why: 'Seasonal naive copies the value from one season ago: the same weekday last week. Yesterday’s value is the plain naive forecast.' },
      { q: 'In the lesson, naive scored MAE 16.6, mean 17.0 and seasonal naive 6.7. Why did seasonal naive win so clearly?', o: ['It uses more data', 'It is a machine-learning model', 'It keeps the weekly pattern, which the other two ignore', 'It was tested on an easier week'], a: 2,
        why: 'The series has a strong weekday pattern. Flat forecasts miss every weekend; copying last week keeps the peaks and dips in the right places.' },
      { q: 'A model has MAE 4.9 and seasonal naive has 6.7 on the same week. What is the skill score?', o: ['About 27%', 'About 37%', '4.9', '−27%'], a: 0,
        why: 'Skill = 1 − 4.9 ÷ 6.7 ≈ 0.27, so the model removes about 27% of the baseline’s error.' },
      { q: 'A new model scores MAE 12 cups. Seasonal naive on the same period scores 10. What should you do?', o: ['Ship it: 12 is a small number', 'Ship it, but only on weekdays', 'Report only the MAE', 'Keep seasonal naive until the model beats it'], a: 3,
        why: 'Skill is negative (1 − 12 ÷ 10 = −0.2): the model is worse than copying last week, so it is not worth shipping yet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 14 days of history and the real next week. Write a function that returns the MAE of the naive, mean and seasonal-naive forecasts, and print which one wins.',
      hint: 'Build each forecast as a list of 7 numbers, then compare with the actual week using the average absolute difference.',
      solution: 'hist = [120, 118, 125, 130, 150, 180, 160, 122, 121, 128, 133, 149, 185, 158]\nactual = [124, 119, 130, 131, 155, 182, 162]\ndef mae(fc):\n    return sum(abs(f - a) for f, a in zip(fc, actual)) / len(actual)\nfcs = {"naive": [hist[-1]] * 7,\n       "mean": [sum(hist) / len(hist)] * 7,\n       "snaive": hist[-7:]}\nscores = {k: round(mae(v), 1) for k, v in fcs.items()}\nprint(scores, min(scores, key=scores.get))  # snaive wins',
      lang: 'python'
    }
  }
});
