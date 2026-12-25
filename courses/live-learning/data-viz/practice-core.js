/* Data Visualization track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons in core.js. All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chart-from-question': {
    quiz: [
      { q: 'A manager asks: “Is Shibuya’s cups-per-day growing week by week?” Which chart fits best?', o: ['Pie chart', 'Line chart with weeks on the x-axis', 'Histogram', 'Scatter plot'], a: 1,
        why: 'It is a trend question: one thing changing over time. Time goes left to right and a line joins the weeks in order.' },
      { q: 'You want to show how long 100 customers waited for their order. Which chart shows the spread?', o: ['A histogram of wait times', 'A line chart of waits in order of arrival', 'A pie chart of waits', 'A single bar with the average'], a: 0,
        why: 'A distribution question needs a histogram (or box plot or dot strip): it shows where most values fall and how long the tail is.' },
      { q: 'Why is a line through five stores in A–Z order misleading?', o: ['Lines cannot show numbers above 400', 'Stores should always be in a pie', 'The slope between stores suggests a trend, but the stores have no order', 'Lines need at least 12 points'], a: 2,
        why: 'A line says “one thing changing in order”. Separate categories have no order, so the slope between them means nothing; use bars.' },
      { q: 'The reader needs the exact cups per day for five stores to copy into a plan. What do you give them?', o: ['A scatter plot', 'A 3D bar chart', 'A donut chart', 'A small table'], a: 3,
        why: 'When the task is looking up exact values and there is no pattern to see, a small table beats any chart.' }
    ],
    tryit: {
      task: 'Write <code>pick_chart(question)</code> that returns a chart type for these question types: <b>compare</b>, <b>trend</b>, <b>distribution</b>, <b>relationship</b>, <b>part_to_whole</b>, and <code>"table"</code> for anything else. Test it on three questions.',
      hint: 'A dictionary from question type to chart name, and <code>dict.get(key, "table")</code> for the fallback.',
      solution: [
        'CHART = {"compare": "bar (sorted)", "trend": "line",',
        '         "distribution": "histogram", "relationship": "scatter",',
        '         "part_to_whole": "100% stacked bar"}',
        'def pick_chart(question_type):',
        '    return CHART.get(question_type, "table")',
        'print(pick_chart("trend"))          # line',
        'print(pick_chart("relationship"))   # scatter',
        'print(pick_chart("exact lookup"))   # table'
      ].join('\n'),
      lang: 'python'
    }
  },

  'position-beats-angle': {
    quiz: [
      { q: 'Which visual channel do people judge most accurately?', o: ['Area of circles', 'Colour shade', 'Position on a common scale', 'Angle of pie slices'], a: 2,
        why: 'In Cleveland & McGill’s experiments, position along a common scale was decoded most accurately; angle, area and shade were worse.' },
      { q: 'A bubble chart sizes circles so that area ∝ value. Karaage is 23, Soba is 17. How much bigger is Karaage’s radius?', o: ['About 16%', 'About 35%', 'Exactly 6 units', 'About 83%'], a: 0,
        why: 'Radius ∝ √value: √23 ÷ √17 ≈ 1.16. The value is 35% bigger but the radius only 16%, so readers underestimate the gap.' },
      { q: 'When is a pie chart acceptable?', o: ['Never', 'For 2–3 parts with a clear difference, when “part of a whole” is the message', 'Whenever there are more than six categories', 'When values must be ranked precisely'], a: 1,
        why: 'A 70/30 split reads fine as a pie. Many similar slices do not, because angles are judged poorly.' },
      { q: 'What single change most improves a bar chart of five products for ranking?', o: ['Adding 3D depth', 'Using a different colour per bar', 'Rotating the labels', 'Sorting the bars by value'], a: 3,
        why: 'Sorted bars turn ranking into a glance: the order reads top to bottom.' }
    ],
    tryit: {
      task: 'Given bento revenue shares <code>{"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}</code>, print each pie angle (value × 3.6) and then a <b>sorted text bar chart</b> with one <code>#</code> per point, so you can compare the two encodings.',
      hint: 'Sort with <code>sorted(share.items(), key=lambda kv: -kv[1])</code>, then print <code>name.ljust(8) + "#" * value</code>.',
      solution: [
        'share = {"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}',
        'for k, v in share.items():',
        '    print(k, round(v * 3.6, 1), "degrees")',
        'for k, v in sorted(share.items(), key=lambda kv: -kv[1]):',
        '    print(k.ljust(8), "#" * v, v)',
        '# the bars make 23 vs 21 visible; 82.8 vs 75.6 degrees is hard to see'
      ].join('\n'),
      lang: 'python'
    }
  },

  'honest-axes': {
    quiz: [
      { q: 'A bar chart’s axis starts at 100. Osaka is 102 and Nagoya 108. How many times taller is Nagoya’s bar than Osaka’s?', o: ['1.06 times', '2 times', '4 times', '8 times'], a: 2,
        why: 'Only the part above 100 is drawn: 2 vs 8 units, so Nagoya’s bar looks 4 times taller for a 5.9% difference.' },
      { q: 'What is the lie factor?', o: ['The effect shown in the graphic ÷ the effect in the data', 'The number of wrong labels', 'The share of the axis that is cut', 'The difference between mean and median'], a: 0,
        why: 'Tufte’s lie factor compares the size of the effect in the picture with the size in the data. Near 1 is honest.' },
      { q: 'Which chart may use a zoomed y-axis (not starting at zero), if it is labelled?', o: ['A bar chart', 'A stacked area chart', 'A line chart', 'A 100% stacked bar'], a: 2,
        why: 'In a line chart, position carries the value, not length, so a labelled zoomed axis is fine. Bars and areas encode value as length or area.' },
      { q: 'What is the safest alternative to a dual-axis chart?', o: ['A 3D chart', 'Two aligned panels, or both series indexed to 100', 'A pie chart for each series', 'Removing the axis labels'], a: 1,
        why: 'With two y-axes the designer chooses where lines cross. Separate panels or a common index remove that freedom.' }
    ],
    tryit: {
      task: 'Write <code>lie_factor(a, b, axis_min)</code> for two bar values drawn on an axis starting at <code>axis_min</code>. Test it on Osaka 102 and Nagoya 108 with axis minimum 100 and with 0.',
      hint: 'Shown effect = (b − min) ÷ (a − min) − 1. Real effect = b ÷ a − 1. Lie factor = shown ÷ real.',
      solution: [
        'def lie_factor(a, b, axis_min):',
        '    shown = (b - axis_min) / (a - axis_min) - 1',
        '    real = b / a - 1',
        '    return shown / real',
        'print(round(lie_factor(102, 108, 100), 1))  # 51.0',
        'print(round(lie_factor(102, 108, 0), 1))    # 1.0: honest'
      ].join('\n'),
      lang: 'python'
    }
  }
});
