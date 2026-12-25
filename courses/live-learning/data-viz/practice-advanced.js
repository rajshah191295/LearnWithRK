/* Data Visualization track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons in advanced.js. All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'averages-hide-shape': {
    quiz: [
      { q: 'Fukuoka’s waits have mean 6 and median 4. What does that tell you?', o: ['The data is symmetric', 'The data is skewed to the right: a few long waits pull the mean up', 'Half the callers wait 6 minutes', 'The median was calculated wrongly'], a: 1,
        why: 'When the mean is well above the median, a long right tail of large values is pulling it up.' },
      { q: 'In a box plot, what does the box show?', o: ['The middle half of the data, from Q1 to Q3', 'The minimum to maximum', 'The mean ± one standard deviation', 'The 95% interval'], a: 0,
        why: 'The box spans the interquartile range (Q1 to Q3) with a line at the median; whiskers and outlier dots show the rest.' },
      { q: 'Fukuoka has Q1 = 2.25 and Q3 = 6.75. Above which value is a point an outlier (1.5 × IQR rule)?', o: ['9', '11.25', '13.5', '18.5'], a: 2,
        why: 'IQR = 6.75 − 2.25 = 4.5. Upper fence = 6.75 + 1.5 × 4.5 = 13.5, so 14, 19 and 23 are outliers.' },
      { q: 'You redraw a histogram with 10-minute bins instead of 2-minute bins. What happens?', o: ['Nothing changes', 'The mean changes', 'Outliers are removed', 'The hump and the gap merge into one bar, hiding the shape'], a: 3,
        why: 'Bin width changes the picture. Too wide hides the shape; too narrow turns noise into spikes. Try a few widths.' }
    ],
    tryit: {
      task: 'For a list of wait times, print the mean, median, p90 and the share of waits over 10 minutes. Use the Fukuoka data from the lesson.',
      hint: '<code>statistics.mean</code>, <code>statistics.median</code>, <code>statistics.quantiles(data, n=10)[-1]</code>, and <code>sum(v &gt; 10 for v in data) / len(data)</code>.',
      solution: [
        'import statistics as st',
        'waits = [1,1,2,2,2,3,3,3,3,4,4,4,5,5,6,7,9,14,19,23]',
        'print(st.mean(waits), st.median(waits))      # 6 4.0',
        'print(st.quantiles(waits, n=10)[-1])          # 18.5',
        'print(sum(v > 10 for v in waits) / len(waits))  # 0.15'
      ].join('\n'),
      lang: 'python'
    }
  },

  'normalise-before-compare': {
    quiz: [
      { q: 'Tokyo has 192 incidents on 480,000 rides; Sapporo 36 on 40,000. Which has the higher rate per 10,000 rides?', o: ['Tokyo, 4.0 vs 9.0', 'They are equal', 'Sapporo, 9.0 vs 4.0', 'Tokyo, because 192 > 36'], a: 2,
        why: '192 ÷ 480,000 × 10,000 = 4.0; 36 ÷ 40,000 × 10,000 = 9.0. Raw totals mostly measure size.' },
      { q: 'Fukuoka rides went from 50 to 90 (thousand). What is the June index if January = 100?', o: ['90', '140', '40', '180'], a: 3,
        why: 'Index = 90 ÷ 50 × 100 = 180, i.e. +80%. Tokyo’s index is 120 (+20%).' },
      { q: 'On a log scale, what does equal distance between gridlines mean?', o: ['An equal ratio, e.g. ×10 per gridline', 'An equal difference, e.g. +1,000', 'The same number of points', 'A percentage of the total'], a: 0,
        why: 'Log scales turn multiplication into equal steps, so constant growth rates become straight lines.' },
      { q: 'Why show the count next to a rate for a small city?', o: ['To make the bar longer', 'Rates built on few events swing a lot, so readers need to know the base', 'Counts are always more accurate', 'Log scales need counts'], a: 1,
        why: 'A rate from 36 events can move a lot from one bad week. The count tells readers how much to trust it.' }
    ],
    tryit: {
      task: 'Compute incidents per 10,000 rides for each city and print the cities ranked by rate. Then index two monthly series to 100 and print the last index of each.',
      hint: 'A dict comprehension for the rate, <code>sorted(..., key=rate.get, reverse=True)</code>, and <code>[v / s[0] * 100 for v in s]</code> for the index.',
      solution: [
        'rides = {"Tokyo": 480_000, "Osaka": 210_000, "Nagoya": 120_000,',
        '         "Fukuoka": 90_000, "Sapporo": 40_000}',
        'incidents = {"Tokyo": 192, "Osaka": 105, "Nagoya": 72, "Fukuoka": 27, "Sapporo": 36}',
        'rate = {c: incidents[c] / rides[c] * 10_000 for c in rides}',
        'print(sorted(rate, key=rate.get, reverse=True))',
        '# [\'Sapporo\', \'Nagoya\', \'Osaka\', \'Tokyo\', \'Fukuoka\']',
        'index = lambda s: [round(v / s[0] * 100) for v in s]',
        'print(index([400, 410, 425, 440, 460, 480])[-1], index([50, 56, 63, 72, 80, 90])[-1])  # 120 180'
      ].join('\n'),
      lang: 'python'
    }
  },

  'show-uncertainty': {
    quiz: [
      { q: 'Ebisu has 18 of 20 customers satisfied (90%). Roughly how wide is the quick 95% interval?', o: ['±1 point', '±13 points', '±3.8 points', '±50 points'], a: 1,
        why: '1.96 × √(0.9 × 0.1 ÷ 20) ≈ 0.131, about ±13 points. With so few replies the result is very uncertain.' },
      { q: 'How many times more replies do you need to halve the width of the interval?', o: ['4 times', '2 times', '10 times', '1.5 times'], a: 0,
        why: 'The width shrinks with √n, so halving it needs 4 times the sample.' },
      { q: 'The quick (normal) formula gives Ebisu an upper limit of 103.1%. What should you use instead?', o: ['Round it down to 100%', 'Ignore Ebisu', 'Add more decimals', 'The Wilson interval, which stays between 0% and 100%'], a: 3,
        why: 'For small samples or shares near 0% or 100%, the Wilson interval behaves much better: 69.9–97.2% here.' },
      { q: 'Why switch from bars to dots before zooming the axis to 60–100%?', o: ['Dots are more colourful', 'Bars cannot have intervals', 'Dots are read by position, so a zoomed axis does not distort them; bar length must start at zero', 'Dots use less ink'], a: 2,
        why: 'A bar’s length is the value, so it needs a zero baseline. A dot’s position on a labelled axis can be zoomed honestly.' }
    ],
    tryit: {
      task: 'Write <code>wilson_ci(k, n)</code> and print the 95% interval for each store in <code>survey</code>, as percentages with one decimal, sorted by the lower limit.',
      hint: 'p = k/n, d = 1 + z²/n, centre = (p + z²/2n)/d, half = z·√(p(1−p)/n + z²/4n²)/d with z = 1.96. Sorting by the lower limit is a cautious ranking.',
      solution: [
        'import math',
        'def wilson_ci(k, n, z=1.96):',
        '    p = k / n; d = 1 + z*z / n',
        '    c = (p + z*z / (2*n)) / d',
        '    h = z * math.sqrt(p*(1-p)/n + z*z / (4*n*n)) / d',
        '    return c - h, c + h',
        'survey = {"Ebisu": (18, 20), "Meguro": (51, 60), "Ginza": (328, 400), "Shinjuku": (234, 300)}',
        'ci = {s: wilson_ci(*kn) for s, kn in survey.items()}',
        'for s in sorted(ci, key=lambda s: -ci[s][0]):',
        '    lo, hi = ci[s]',
        '    print(s, f"{lo:.1%} to {hi:.1%}")',
        '# Ginza 77.9% to 85.5% · Meguro 73.9% to 91.9%',
        '# Shinjuku 73.0% to 82.3% · Ebisu 69.9% to 97.2%'
      ].join('\n'),
      lang: 'python'
    }
  }
});
