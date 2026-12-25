/* Data Visualization track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons in intermediate.js. All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'colour-with-purpose': {
    quiz: [
      { q: 'Eight labelled bars each have a different bright colour. What is the main problem?', o: ['The colours carry no meaning, so they add noise', 'Bars must always be blue', 'There are too few colours', 'Colour makes bars longer'], a: 0,
        why: 'The labels already identify each bar. Extra colours make the eye search for a meaning that is not there. Use grey plus one accent.' },
      { q: 'Which palette fits “change in late deliveries vs last year” (some regions up, some down)?', o: ['Categorical', 'Sequential', 'Rainbow', 'Diverging'], a: 3,
        why: 'The data has a meaningful middle (0 = no change) and both directions matter, so two hues meeting at a neutral middle work best.' },
      { q: 'Which palette fits population density from low to high?', o: ['Categorical', 'Sequential (one hue, light to dark)', 'Diverging around the average', 'Random colours'], a: 1,
        why: 'Ordered values with no special middle: one hue from light (low) to dark (high).' },
      { q: 'Your chart shows Plan in red and Actual in green. What is the best fix?', o: ['Make the lines thicker', 'Use brighter red and green', 'Use a colour-blind-safe pair and add direct labels or line styles', 'Add a legend at the bottom'], a: 2,
        why: 'Red and green can look the same to readers with red-green colour vision deficiency. Change the colours and add a second cue.' }
    ],
    tryit: {
      task: 'Given <code>late</code> percentages per region, build a list of colours: the accent <code>"#D55E00"</code> for the highest region and grey <code>"#B8B8B8"</code> for the others, plus an action title that names the region and its value.',
      hint: 'Find the top region with <code>max(late, key=late.get)</code>, then a list comprehension over <code>late</code>.',
      solution: [
        'late = {"Kansai": 9.4, "Kanto": 5.2, "Kyushu": 4.8, "Chubu": 4.4,',
        '        "Tohoku": 4.0, "Chugoku": 3.6, "Hokkaido": 3.1, "Shikoku": 2.9}',
        'top = max(late, key=late.get)',
        'colors = ["#D55E00" if r == top else "#B8B8B8" for r in late]',
        'title = f"{top} has the most late deliveries: {late[top]}%"',
        'print(colors[:2], title)',
        '# [\'#D55E00\', \'#B8B8B8\'] Kansai has the most late deliveries: 9.4%'
      ].join('\n'),
      lang: 'python'
    }
  },

  'small-multiples': {
    quiz: [
      { q: 'What are small multiples?', o: ['A chart with very small fonts', 'A grid of small charts of the same type and scale, one per group', 'Several pie charts of different sizes', 'A chart that multiplies values by a small number'], a: 1,
        why: 'Each group gets its own small panel, drawn the same way, so the eye compares panels easily.' },
      { q: 'Why should the panels usually share one y-axis?', o: ['It is required by matplotlib', 'It makes the chart smaller', 'It hides outliers', 'So heights compare honestly across panels'], a: 3,
        why: 'With separate scales, a small wobble in a small store can look as big as a real drop in a large one.' },
      { q: 'In the lesson, how much did Kobe’s weekly sales fall from week 6 (87) to week 10 (68)?', o: ['19', '13', '68', '22%'], a: 0,
        why: '87 − 68 = 19 (¥ million a week), about a 22% drop. The red line in Kobe’s panel made it obvious.' },
      { q: 'What do the faint grey lines in each panel add?', o: ['A forecast', 'The average of all stores only', 'Context: every other store, so each panel compares against the group', 'Decoration'], a: 2,
        why: 'Drawing the other series faintly behind the focus series lets the reader compare one store against all the others without a legend.' }
    ],
    tryit: {
      task: 'Given <code>sales</code> (store → list of 10 weekly values), print the store order for the panels (latest week, highest first) and flag any store whose last week is more than 15% below its best week.',
      hint: '<code>sorted(sales, key=lambda k: -sales[k][-1])</code> for the order; compare <code>s[-1]</code> with <code>max(s)</code>.',
      solution: [
        'sales = {"Umeda": [100,102,104,103,106,108,110,111,113,115],',
        '         "Kobe":  [80,82,83,85,86,87,78,72,70,68],',
        '         "Nara":  [50,52,51,53,54,55,57,58,60,62]}',
        'order = sorted(sales, key=lambda k: -sales[k][-1])',
        'print(order)                      # [\'Umeda\', \'Kobe\', \'Nara\']',
        'for store, s in sales.items():',
        '    drop = 1 - s[-1] / max(s)',
        '    if drop > 0.15:',
        '        print(store, f"{drop:.0%} below its best")  # Kobe 22% below its best'
      ].join('\n'),
      lang: 'python'
    }
  },

  'declutter-and-label': {
    quiz: [
      { q: 'Which element is usually safe to remove from a line chart of monthly data?', o: ['The y-axis units', 'A marker on every point', 'The series names', 'The data itself'], a: 1,
        why: 'The line already shows each point. Markers add ink without information (keep them for sparse or irregular data).' },
      { q: 'Why label lines directly at their ends?', o: ['It makes the file smaller', 'Legends are not allowed', 'The reader does not have to look back and forth between a legend and the lines', 'It hides the y-axis'], a: 2,
        why: 'The name sits where the eye already is, so there is no colour matching.' },
      { q: 'Which is the best chart title?', o: ['“Team signups passed Solo in October”', '“Signups chart”', '“Monthly signups by plan, Jan–Dec”', '“Data”'], a: 0,
        why: 'An action title states the finding. The descriptive title can move to a subtitle.' },
      { q: 'An axis shows 1200.00, 1400.00 … What should you do?', o: ['Add more decimals', 'Rotate the labels', 'Remove the axis', 'Format as 1,200 with no decimals'], a: 3,
        why: 'Counts of people need no decimals. A thousands separator makes the numbers quick to read.' }
    ],
    tryit: {
      task: 'Find the first month in which Team signups pass Solo, and write the annotation text <code>"Oct: Team 1,120 vs Solo 1,040"</code> from the data (not by hand).',
      hint: 'Loop with <code>enumerate</code> or use <code>next(k for k ... if team[k] &gt; solo[k])</code>; format with <code>f"{v:,}"</code>.',
      solution: [
        'MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]',
        'solo = [1200,1180,1150,1130,1120,1100,1080,1060,1050,1040,1030,1020]',
        'team = [400,450,520,600,680,760,850,940,1030,1120,1200,1290]',
        'k = next(i for i in range(12) if team[i] > solo[i])',
        'note = f"{MON[k]}: Team {team[k]:,} vs Solo {solo[k]:,}"',
        'print(note)   # Oct: Team 1,120 vs Solo 1,040'
      ].join('\n'),
      lang: 'python'
    }
  }
});
