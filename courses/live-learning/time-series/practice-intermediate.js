/* Time Series track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ts-decomposition': {
    quiz: [
      { q: 'In classical decomposition of daily data with a weekly pattern, how is the trend estimated?', o: ['A straight line through all points', 'A centred 7-day moving average', 'The median of each weekday', 'The first difference'], a: 1,
        why: 'A centred average over one full season cancels the weekly pattern and leaves the level. That is also why the first and last 3 days have no trend value.' },
      { q: 'The raw weekday effects add up to 1.06. What do you do before using them?', o: ['Nothing, 1.06 is small', 'Multiply each by 1.06', 'Subtract 0.15 (1.06 ÷ 7) from each so they sum to zero', 'Drop the largest effect'], a: 2,
        why: 'Seasonal effects should only move demand between days, not shift the level. Centring them keeps the level in the trend.' },
      { q: 'The true Saturday effect was +30 but the estimate is +26.0. Why the gap?', o: ['Only a few noisy weeks feed each average', 'The code has a bug', 'Saturday is multiplicative', 'The trend was removed twice'], a: 0,
        why: 'Each weekday effect is the average of just 3 detrended values here, so noise moves the estimate. More weeks or a robust method narrow the gap.' },
      { q: 'Which is a reason to prefer STL over classical decomposition?', o: ['It needs no data', 'It always gives a straight trend', 'It only works on monthly data', 'It is robust to outliers and lets the season change slowly'], a: 3,
        why: 'STL uses Loess smoothing with a robust option, adapts the seasonal shape over time, and gives values near the ends of the series.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given 3 weeks of cups, compute the seasonal effect of each weekday with a centred 7-day moving average, and print the effect for Saturday.',
      hint: 'Trend exists for days 3 to n − 4. Subtract it, average the leftovers per weekday (i % 7), then centre the 7 effects.',
      solution: 'cups = [180, 186, 190, 196, 214, 240, 212, 186, 190, 197, 200, 220, 247, 216, 191, 195, 201, 205, 224, 250, 222]\nn = len(cups)\ntrend = {i: sum(cups[i - 3:i + 4]) / 7 for i in range(3, n - 3)}\neff = []\nfor d in range(7):\n    v = [cups[i] - t for i, t in trend.items() if i % 7 == d]\n    eff.append(sum(v) / len(v))\nshift = sum(eff) / 7\neff = [e - shift for e in eff]\nprint(round(eff[5], 1))  # Saturday effect',
      lang: 'python'
    }
  },
  'ts-stationarity': {
    quiz: [
      { q: 'The weekly means of a series are 159.0, 180.0, 201.1 and 221.9. Is it stationary?', o: ['Yes, the values are smooth', 'No: the mean keeps changing over time', 'Yes, because it has a weekly pattern', 'It cannot be told without a model'], a: 1,
        why: 'A stationary series has a mean that does not depend on time. A steadily climbing mean is the clearest sign of non-stationarity.' },
      { q: 'After a first difference the climb is gone, but the values still zig-zag from −31 to +26 with a weekly rhythm. What next?', o: ['A second first-difference', 'Take logs', 'Stop: the series is stationary', 'A seasonal difference at lag 7'], a: 3,
        why: 'The remaining pattern repeats every 7 days, so a seasonal difference (today minus the same day last week) removes it. In the lesson, diff7 alone removed both trend and season.' },
      { q: 'You forecast the seasonal difference for next Monday as +21. Last Monday sold 192 cups. What is the forecast in cups?', o: ['213', '21', '171', '192'], a: 0,
        why: 'Undo the difference: next Monday = last Monday + forecast change = 192 + 21 = 213. This “integrate back” is the I in ARIMA.' },
      { q: 'What is the null hypothesis of the KPSS test?', o: ['The series has a unit root', 'The series is white noise', 'The series is stationary', 'The series has a weekly season'], a: 2,
        why: 'KPSS assumes stationarity and looks for evidence against it; ADF assumes a unit root (non-stationary). Using both gives a firmer answer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For the 21-day series below, compute the seasonal difference at lag 7 and its mean, then forecast the next Monday (index 21) by undoing the difference.',
      hint: 'diff7[i] = y[i] − y[i − 7]. Forecast = y[21 − 7] + mean(diff7).',
      solution: 'y = [100, 104, 108, 110, 125, 150, 130, 107, 111, 115, 117, 132, 157, 137, 114, 118, 122, 124, 139, 164, 144]\ndiff7 = [y[i] - y[i - 7] for i in range(7, len(y))]\nstep = sum(diff7) / len(diff7)\nprint(round(step, 1))          # about 7 cups per week\nprint(round(y[14] + step))     # next Monday: about 121',
      lang: 'python'
    }
  },
  'ts-acf-arima': {
    quiz: [
      { q: 'An ACF of daily data shows tall bars at lags 7 and 14. What does that suggest?', o: ['A strong trend', 'Pure noise', 'A data error', 'A weekly seasonal pattern'], a: 3,
        why: 'Values one and two weeks apart are similar, which is the signature of a weekly season. A trend would show a slow, steady decay instead.' },
      { q: 'With 28 days of data, roughly how wide is the noise band of the ACF?', o: ['±0.37', '±0.05', '±1.96', '±0.72'], a: 0,
        why: 'About ±1.96 ÷ √n = ±1.96 ÷ √28 ≈ ±0.37. Bars inside the band are consistent with no autocorrelation.' },
      { q: 'An AR(1) model has φ = 0.72 and today’s leftover value is 8. What is the forecast two days ahead?', o: ['5.8', '8', 'About 4.1', '0'], a: 2,
        why: 'Each step multiplies by φ: 8 × 0.72 ≈ 5.8, then × 0.72 again ≈ 4.1. The forecast fades back to the mean.' },
      { q: 'In ARIMA(p, d, q), what does d stand for?', o: ['The number of past forecast errors used', 'How many times the series is differenced', 'The season length', 'The number of past values used'], a: 1,
        why: 'p counts autoregressive terms (past values), d counts differences (the I), q counts moving-average terms (past errors). The season length belongs to SARIMA.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a function acf(xs, k) and print the autocorrelation at lags 1 to 7 for the series below. Which lag is largest?',
      hint: 'Subtract the mean, sum the products of values k apart, and divide by the sum of squares.',
      solution: 'xs = [50, 52, 55, 53, 60, 75, 70, 51, 53, 56, 55, 61, 77, 69, 49, 54, 57, 54, 62, 74, 71]\nn, m = len(xs), sum(xs) / len(xs)\nc0 = sum((x - m) ** 2 for x in xs)\ndef acf(k):\n    return sum((xs[t] - m) * (xs[t - k] - m) for t in range(k, n)) / c0\nr = {k: round(acf(k), 2) for k in range(1, 8)}\nprint(r, max(r, key=r.get))  # lag 7 is the largest',
      lang: 'python'
    }
  },
  'ts-exp-smoothing': {
    quiz: [
      { q: 'In simple exponential smoothing, what does a small α (such as 0.2) do?', o: ['The level reacts fast to every change', 'The forecast follows the trend', 'The level moves slowly and ignores most wobbles', 'It turns into the naive forecast'], a: 2,
        why: 'A small α puts little weight on each new value, so the level is calm but slow. α = 1 would be the naive forecast.' },
      { q: 'With α = 0.2, what weight does the value from 2 days ago get?', o: ['0.2', '0.128', '0.16', '0.04'], a: 1,
        why: 'Weights are α(1 − α)^k: today 0.2, yesterday 0.16, two days ago 0.2 × 0.8² = 0.128. They shrink exponentially.' },
      { q: 'How should α be chosen?', o: ['By the smallest one-step-ahead error on past data', 'Always 0.5', 'By eye, so that the line looks smooth', 'As large as possible'], a: 0,
        why: 'Test each α by forecasting every past day from the level before it. In the lesson a grid search picked 0.6 with MAE 8.8.' },
      { q: 'Your series has a clear upward trend and a weekly pattern. Which member of the family fits?', o: ['Simple exponential smoothing', 'Holt’s linear method only', 'A moving average', 'Holt-Winters (level, trend and season)'], a: 3,
        why: 'SES forecasts a flat line, Holt adds a trend, and Holt-Winters adds a seasonal component as well.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Implement simple exponential smoothing and find the α (0.1 to 1.0) with the lowest one-step MAE on the series below. Print α and the flat forecast for tomorrow.',
      hint: 'The forecast for day t is the level after day t − 1. Loop over α values and keep the best.',
      solution: 'xs = [80, 84, 79, 83, 81, 95, 97, 94, 99, 96]\ndef ses(alpha):\n    lv = [xs[0]]\n    for x in xs[1:]:\n        lv.append(alpha * x + (1 - alpha) * lv[-1])\n    return lv\ndef mae(alpha):\n    lv = ses(alpha)\n    return sum(abs(x - l) for x, l in zip(xs[1:], lv)) / (len(xs) - 1)\nbest = min([i / 10 for i in range(1, 11)], key=mae)\nprint(best, round(ses(best)[-1], 1))',
      lang: 'python'
    }
  }
});
