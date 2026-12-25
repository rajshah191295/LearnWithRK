/* Time Series track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ts-ml-features': {
    quiz: [
      { q: 'Which rolling feature is safe for forecasting day t?', o: ['The mean of days t − 6 to t', 'The mean of days t − 3 to t + 3', 'The mean of days t − 7 to t − 1', 'The mean of the whole series'], a: 2,
        why: 'Only values before the forecast time may be used. The first option includes today’s target, the second includes future days, and the whole-series mean includes the future too.' },
      { q: 'A model using same-day door-counter visits scores MAE 4.2 against 7.2 for lag_7. What is the problem?', o: ['Visits are only known after the day ends, so the feature leaks', 'Visits are too noisy', 'The model is overfitting to Wednesdays', 'There is no problem: ship it'], a: 0,
        why: 'The forecast is made the evening before, when today’s visits do not exist. In production the feature is empty and the 4.2 never happens.' },
      { q: 'You forecast 3 days ahead. Which lag feature can you use without filling in predictions?', o: ['lag_1', 'lag_2', 'Any lag', 'lag_7'], a: 3,
        why: 'Three days ahead, lag_1 and lag_2 refer to days that have not happened yet. Lags must be at least as long as the horizon; lag_7 is safe up to 7 days.' },
      { q: 'Without the holiday flag, the stand-in model predicted 223.6 for a holiday that sold 262. With it, 248.6. What does the flag add?', o: ['Nothing; the difference is noise', 'A fixed +25 cups on holidays, learned by a real model from past holidays', 'A new lag', 'A different seasonal period'], a: 1,
        why: 'Calendar flags are known in advance and let the model learn effects that lags cannot see coming, such as a mid-week holiday.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Turn the list of daily cups into rows with lag_1, lag_7 and a shifted 7-day rolling mean, and print the row for day 10. Make sure no feature uses day 10 itself.',
      hint: 'Start at t = 7 so lag_7 exists. Use cups[t - 7:t] for the rolling window.',
      solution: 'cups = [120, 118, 125, 130, 150, 180, 160, 122, 121, 128, 133, 149, 185, 158]\nrows = {}\nfor t in range(7, len(cups)):\n    rows[t] = {"lag_1": cups[t - 1], "lag_7": cups[t - 7],\n               "roll_7": round(sum(cups[t - 7:t]) / 7, 1), "y": cups[t]}\nprint(rows[10])  # lag_1 128, lag_7 130, roll_7 141.6, y 133',
      lang: 'python'
    }
  },
  'ts-backtest': {
    quiz: [
      { q: 'Why is random k-fold cross-validation a poor fit for forecasting?', o: ['It is too slow', 'It needs more data', 'The model trains on days after the test days and peeks at the future', 'It cannot compute MAE'], a: 2,
        why: 'Time order matters. Random folds let information from later days leak into training, so the score is too optimistic.' },
      { q: 'In an expanding-window backtest, what happens to the training data at each new origin?', o: ['It grows to include everything before the new origin', 'It stays the same size and slides', 'It is shuffled', 'It shrinks'], a: 0,
        why: 'Expanding windows keep all history up to the origin. A sliding window keeps a fixed length instead.' },
      { q: 'Fold MAEs are 3.9, 4.9, 3.2 and 8.2. What should the report include?', o: ['Only the best fold, 3.2', 'Only the mean, 5.1', 'Only the last fold', 'The mean, the worst fold and the baseline in each fold'], a: 3,
        why: 'The average hides the spread. Fold 4 was hit by a promotion; showing it, together with seasonal naive per fold, tells readers how bad a week can get.' },
      { q: 'Sunday’s data usually lands on Tuesday. How should the backtest reflect this?', o: ['Ignore it', 'Leave a gap between training end and test start', 'Use a longer horizon only', 'Use random folds'], a: 1,
        why: 'Production will forecast without the most recent day, so the backtest must do the same, or it is more optimistic than reality.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a rolling-origin backtest for seasonal naive on the series below with origins 14, 21 and 28 and a horizon of 7. Print the MAE per fold and the mean.',
      hint: 'For each origin: train = y[:origin], test = y[origin:origin + 7], forecast = train[-7:].',
      solution: 'y = [120, 118, 125, 130, 150, 180, 160, 122, 121, 128, 133, 149, 185, 158,\n     125, 124, 131, 135, 152, 190, 163, 128, 126, 133, 137, 158, 194, 166,\n     130, 127, 135, 140, 160, 199, 170]\ndef mae(fc, te):\n    return sum(abs(f - a) for f, a in zip(fc, te)) / len(te)\nscores = [mae(y[:o][-7:], y[o:o + 7]) for o in (14, 21, 28)]\nprint([round(s, 1) for s in scores], round(sum(scores) / len(scores), 1))',
      lang: 'python'
    }
  },
  'ts-metrics': {
    quiz: [
      { q: 'One day sold 1 scone and the forecast was 4. What is its absolute percentage error?', o: ['3%', '75%', '120%', '300%'], a: 3,
        why: 'APE = |4 − 1| ÷ 1 = 300%. A tiny actual makes the percentage explode, even though the miss is only 3 scones.' },
      { q: 'Why can a model tuned to minimise MAPE end up forecasting too low?', o: ['Under-forecasts cost at most 100%, over-forecasts have no limit', 'MAPE ignores low values', 'MAPE squares the errors', 'MAPE is measured in units'], a: 0,
        why: 'Forecasting 0 can never cost more than 100%, while forecasting high can cost 200% or more. The cheapest way to lower MAPE is to aim low.' },
      { q: 'For many products with different sales levels and some zero days, which metric compares them fairly?', o: ['MAPE', 'MAE', 'MASE', 'The sum of errors'], a: 2,
        why: 'MASE scales each product’s MAE by its own seasonal-naive error, so it is unit-free and works with zeros. MAE depends on scale; MAPE breaks at zero.' },
      { q: 'Total absolute error is 16 scones and total sales are 79. What is the WAPE?', o: ['16%', 'About 20.3%', '58.1%', '0.48'], a: 1,
        why: 'WAPE = 16 ÷ 79 ≈ 20.3%. 58.1% is the MAPE of the same week and 0.48 is its MASE.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Compute MAE, MAPE and WAPE for the week below. Then explain in one comment line why MAPE disagrees with the other two.',
      hint: 'Look at the day with the smallest actual value and its percentage error.',
      solution: 'actual = [40, 35, 2, 38, 45, 60, 55]\nforecast = [42, 33, 6, 40, 41, 58, 57]\nerr = [abs(f - a) for f, a in zip(forecast, actual)]\nmae = sum(err) / len(err)\nmape = sum(e / a for e, a in zip(err, actual)) / len(err) * 100\nwape = sum(err) / sum(actual) * 100\nprint(round(mae, 2), round(mape, 1), round(wape, 1))\n# the day with 2 sales has a 200% error and dominates MAPE',
      lang: 'python'
    }
  },
  'ts-intervals': {
    quiz: [
      { q: 'You have 20 backtest errors. How do you get a simple 80% interval from them?', o: ['Use the smallest and largest error', 'Drop the 2 lowest and 2 highest and use the range of the rest', 'Use ±1 standard deviation of the in-sample residuals', 'Use the mean error ± 80%'], a: 1,
        why: 'Keeping the middle 16 of 20 errors covers 80% of the observed misses. Here that gives −7 to +8 cups.' },
      { q: 'Why should the interval widen for forecasts further ahead?', o: ['To look more cautious', 'Because the model changes', 'Errors grow as the horizon gets longer', 'It should not widen'], a: 2,
        why: 'More things can change over 7 days than over 1. Per-horizon backtest errors, or a √h rule, make the band fan out.' },
      { q: 'An interval built from in-sample residuals (±4.2) covered only 5 of 10 new days. Why?', o: ['In-sample errors are smaller than real future errors', 'The new days were anomalies', 'The interval was too wide', 'Normal curves never work'], a: 0,
        why: 'A model fits its own training data better than unseen data, so in-sample residuals understate the real error. Use out-of-sample (backtest) errors.' },
      { q: 'Your 80% intervals covered 8 of the next 10 days. What does that tell you?', o: ['The forecast is perfect', 'The intervals are too wide', 'You need a 95% interval', 'Coverage matches the promise so far; keep tracking it'], a: 3,
        why: 'About 8 in 10 is what an 80% interval should achieve. Ten days is a small sample, so keep measuring coverage over time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> From the backtest errors below, build an 80% interval for tomorrow’s forecast of 150 cups, then count how many of the new errors fall inside.',
      hint: 'Sort the errors, drop the lowest 10% and the highest 10%, and add the remaining range to the forecast.',
      solution: 'errs = [-6, 3, -2, 5, 1, -9, 4, 0, -4, 7, -1, 2, -3, 6, 1, -5, 10, -2, 3, -4]\ns = sorted(errs)\nk = len(s) // 10\nlo, hi = s[k], s[-k - 1]\nprint(150 + lo, 150 + hi)  # 80% interval for tomorrow\nnew = [2, -7, 5, 1, -3, 8, 0, -1, 4, -5]\nprint(sum(lo <= e <= hi for e in new), "of", len(new))',
      lang: 'python'
    }
  }
});
