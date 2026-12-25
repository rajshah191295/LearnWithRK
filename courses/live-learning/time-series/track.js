/* Time Series track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Read the series',
      rows: [
        ['Trend', 'The slow, long-run direction of the level.'],
        ['Seasonality', 'A pattern with a fixed period: day of week, month, hour.'],
        ['Noise', 'What is left; its size is the error floor.'],
        ['Additive vs multiplicative', 'Season adds a fixed amount vs a percentage (take logs for the second).'],
        ['Resample', 'Change the time step: sum for counts, mean for levels, last for balances.'],
        ['Moving average', 'Trailing = safe but lags; centred = no lag but needs future values.']
      ]
    },
    {
      h: 'Baselines and classic models',
      rows: [
        ['Naive', 'Next value = last value.'],
        ['Seasonal naive', 'Next value = same point one season ago. The bar to beat.'],
        ['Exponential smoothing', 'Level = α × new + (1 − α) × old level; Holt adds trend, Holt-Winters adds season.'],
        ['ARIMA(p, d, q)', 'Past values (p), differences (d), past errors (q); SARIMA adds a season.'],
        ['Decomposition', 'Classical (moving averages) or STL (robust, changing season).']
      ]
    },
    {
      h: 'Stationarity and autocorrelation',
      rows: [
        ['Stationary', 'Mean, spread and autocorrelation do not change over time.'],
        ['First difference', 'y[t] − y[t−1]: removes a trend.'],
        ['Seasonal difference', 'y[t] − y[t−m]: removes a season of length m.'],
        ['ACF', 'Correlation with the series k steps back; spikes at the season length.'],
        ['ADF / KPSS', 'Tests with opposite nulls (not stationary / stationary).']
      ]
    },
    {
      h: 'Features and validation',
      rows: [
        ['Lag feature', 'A past value as a column; must be at least as long as the horizon.'],
        ['Rolling feature', 'Shift first, then aggregate the window.'],
        ['Calendar feature', 'Weekday, holidays, substitute holidays, bridge days, paydays.'],
        ['Leakage', 'Any column not known at forecast time.'],
        ['Rolling-origin backtest', 'Train on the past, test the next horizon, move forward, repeat.']
      ]
    },
    {
      h: 'Metrics and intervals',
      rows: [
        ['MAE', 'Average miss in units.'],
        ['MAPE', 'Percentage; explodes near zero and favours forecasting low.'],
        ['sMAPE', '0–200%; still unstable near zero and not symmetric.'],
        ['WAPE', 'Σ|error| ÷ Σ actual; good default for volumes.'],
        ['MASE', 'MAE ÷ in-sample seasonal-naive MAE; below 1 beats the baseline.'],
        ['80% interval', 'Middle 80% of backtest errors, wider for longer horizons; track coverage.']
      ]
    },
    {
      h: 'In production',
      rows: [
        ['Check per segment', 'Store or item errors can cancel in the total.'],
        ['Triage', 'Data glitch → fix data; one-off event → label; same-sign run → fix forecast.'],
        ['Drift alert', 'Rolling error above 1.5 × launch baseline, or skill vs seasonal naive below 0.'],
        ['Data vs concept drift', 'Inputs changed vs the link from inputs to demand changed.'],
        ['Japan calendar', 'Plan for Golden Week, Obon and New Year every year.']
      ]
    }
  ],
  project: {
    title: 'A Weekly Demand Forecaster with an Honest Backtest',
    intro: 'Build a small forecasting tool for one café: it forecasts the next 7 days of cups, beats seasonal naive in a rolling-origin backtest, and gives an 80% interval. Standard-library Python only.',
    steps: [
      '<b>Load and check.</b> Read the daily series, count the days per week and flag any gaps before you do anything else.',
      '<b>Look.</b> Print weekly means and the average of each weekday to see the trend and the weekly pattern.',
      '<b>Baselines.</b> Implement naive, mean and seasonal-naive forecasts for a 7-day horizon.',
      '<b>A better model.</b> Add seasonal naive + recent growth, or exponential smoothing on the seasonally adjusted series.',
      '<b>Holidays.</b> Add a holiday set and a holiday factor, as in the Golden Week lesson.',
      '<b>Backtest.</b> Run a rolling-origin backtest (at least 4 origins) and report MAE per fold, the mean, and skill against seasonal naive.',
      '<b>Intervals.</b> Collect the backtest errors and build an 80% interval; check its coverage on the last fold.',
      '<b>Report.</b> Print a short summary a store manager could read: next week’s forecast with ranges, and how much better it is than copying last week.'
    ],
    starter: [
      '# Weekly demand forecaster · starter (standard library only)',
      'cups = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248,',
      '        216, 217, 230, 228, 249, 267, 253, 220, 229, 230, 243, 253, 277, 255,',
      '        226, 235, 243, 243, 264, 282, 264, 257, 255, 266, 252, 271, 287, 272]',
      'H = 7',
      '',
      'def snaive(train):',
      '    return train[-7:]',
      '',
      'def model(train):',
      '    # TODO: your better forecast; starts as seasonal naive',
      '    return snaive(train)',
      '',
      'def mae(fc, test):',
      '    return sum(abs(f - a) for f, a in zip(fc, test)) / len(test)',
      '',
      'for origin in range(14, len(cups) - H + 1, 7):',
      '    train, test = cups[:origin], cups[origin:origin + H]',
      '    print(origin, round(mae(model(train), test), 1), round(mae(snaive(train), test), 1))'
    ].join('\n'),
    done: [
      'The backtest uses at least 4 origins and never trains on data after the origin.',
      'Your model beats seasonal naive on the mean MAE (skill above 0).',
      'Every forecast day has an 80% interval built from backtest errors.',
      'The interval covers between 70% and 90% of the days in the last fold.',
      'The script runs with the standard library only and prints a readable summary.'
    ],
    stretch: [
      'Report WAPE and MASE next to MAE, and explain which one you would show a manager.',
      'Make the interval widen with the horizon using per-horizon backtest errors.',
      'Add a drift monitor that alerts when the 2-week MAE exceeds 1.5 × the backtest MAE.'
    ]
  }
};
