/* Data Visualization track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons in realworld.js. All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'exec-dashboard': {
    quiz: [
      { q: 'What should you do first when redesigning a leadership dashboard?', o: ['Pick a colour theme', 'Add every chart people have asked for', 'Find out which decisions it supports and turn them into a few questions', 'Choose a dashboard tool'], a: 2,
        why: 'The questions decide what stays. Hikari Mart’s came down to: on target? where is the problem? what is changing?' },
      { q: 'Monthly sales are ¥1,840M against a ¥1,900M target. What does the KPI tile show as the comparison?', o: ['−3.2% vs target', '−60%', '+3.2% vs target', '96.8%'], a: 0,
        why: '1,840 ÷ 1,900 − 1 ≈ −0.032, so −3.2% vs target. A number without a comparison tells the reader nothing.' },
      { q: 'Stock-outs went up from 1.7% to 2.6%. Which tile design is right?', o: ['Green tile, ▲ arrow', 'Red tile, ▼ arrow', 'No colour, no arrow', 'Red tile, ▲ arrow: colour says bad, the arrow says direction'], a: 3,
        why: 'Up is bad for stock-outs. Colour carries good/bad, the arrow carries direction, and the arrow still works without colour.' },
      { q: 'What is the five-second test?', o: ['Loading the dashboard in under five seconds', 'Showing the screen briefly and asking what needs attention', 'Refreshing data every five seconds', 'Limiting the page to five charts'], a: 1,
        why: 'If people cannot name the main issue after a short look, the design does not yet answer its questions.' }
    ],
    tryit: {
      task: 'Write <code>tile(name, now, ref, points=False, higher_is_better=True)</code> that returns a line like <code>"Stock-outs 2.6 ▲ +0.9 pt (bad)"</code>. Use points for percentages and a relative change otherwise.',
      hint: 'Direction: <code>"▲" if now &gt; ref else "▼"</code>. Good or bad: compare the direction with <code>higher_is_better</code>.',
      solution: [
        'def tile(name, now, ref, points=False, higher_is_better=True):',
        '    arrow = "▲" if now > ref else "▼"',
        '    d = f"{now - ref:+.1f} pt" if points else f"{now / ref - 1:+.1%}"',
        '    good = (now > ref) == higher_is_better',
        '    return f"{name} {now} {arrow} {d} ({\'good\' if good else \'bad\'})"',
        'print(tile("Sales", 1840, 1900))                       # Sales 1840 ▼ -3.2% (bad)',
        'print(tile("Stock-outs", 2.6, 1.7, True, False))       # Stock-outs 2.6 ▲ +0.9 pt (bad)',
        'print(tile("Basket", 2310, 2269))                      # Basket 2310 ▲ +1.8% (good)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chart-postmortem': {
    quiz: [
      { q: 'Why did the cumulative signups chart hide the decline?', o: ['The data was wrong', 'A running total never goes down; a slow-down only flattens the slope', 'The axis started at zero', 'It had too many colours'], a: 1,
        why: 'Each week adds a positive number, so the running total always rises. You have to read the slope to see a slow-down.' },
      { q: 'Weekly signups peaked at 1,300 and fell to 760. What is the change from the peak?', o: ['About −42%', 'About −58%', '−540%', 'About +71%'], a: 0,
        why: '760 ÷ 1,300 − 1 ≈ −0.415, about −42%.' },
      { q: 'What does a blameless post-mortem look for?', o: ['The person who made the slide', 'A way to avoid future reviews', 'Process gaps that let the problem through', 'Who approved the hires'], a: 2,
        why: 'Blame makes people hide mistakes. Looking for process causes leads to fixes that last, such as a review checklist.' },
      { q: 'When is a cumulative chart the right choice?', o: ['Whenever growth is the question', 'Never', 'For weekly trends', 'For progress toward a total, such as year-to-date sales against an annual goal'], a: 3,
        why: 'Running totals answer “how far are we toward the goal?”. For “are we still growing?”, use per-period values or their change.' }
    ],
    tryit: {
      task: 'From the weekly signups, print the cumulative total, the peak week (1-based), the week-over-week changes from the peak on, and an action title.',
      hint: '<code>itertools.accumulate</code> for the total; <code>max(range(len(w)), key=w.__getitem__)</code> for the peak.',
      solution: [
        'import itertools',
        'w = [800, 950, 1100, 1250, 1300, 1280, 1200, 1100, 1000, 900, 820, 760]',
        'print(list(itertools.accumulate(w))[-1])        # 12460',
        'peak = max(range(len(w)), key=w.__getitem__)',
        'print("peak week", peak + 1)                   # 5',
        'print([f"{w[k] / w[k-1] - 1:+.0%}" for k in range(peak + 1, len(w))])',
        'drop = w[-1] / w[peak] - 1',
        'print(f"Weekly signups down {-drop:.0%} from the week-{peak + 1} peak")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'report-charts-japan': {
    quiz: [
      { q: 'Japanese labels in a matplotlib chart show as empty boxes. What is the cause?', o: ['The data has errors', 'The chart is too small', 'The PNG was saved at a low dpi', 'The font in use has no Japanese glyphs'], a: 3,
        why: 'The default font (DejaVu Sans) has no Japanese characters. Set an installed Japanese font in <code>rcParams</code>.' },
      { q: 'How much is 1.60億円?', o: ['¥160,000,000', '¥16,000,000', '¥1,600,000', '¥1,600,000,000'], a: 0,
        why: '1億 = 100,000,000, so 1.60億 = 160,000,000 yen (¥160 million).' },
      { q: 'The client’s fiscal year runs April to March. How should the months be ordered?', o: ['January to December', 'Largest to smallest', 'April to March, matching how the client reports', 'Alphabetically'], a: 2,
        why: 'Charts should follow the client’s reporting year, so the board reads them in the order of their plans.' },
      { q: 'Why generate the alt text from the data in the script?', o: ['Screen readers require Python', 'It stays correct every month without anyone retyping it', 'It makes the PNG smaller', 'It is required by matplotlib'], a: 1,
        why: 'Hand-written descriptions go stale. Text built from the same numbers as the chart is always right.' }
    ],
    tryit: {
      task: 'Write <code>oku(yen)</code> that formats an amount as 億円 with two decimals, reorder <code>sales</code> (month → ¥ million) into fiscal-year order April–March, and print the alt text from the first and last month.',
      hint: '1億 = 100,000,000. Fiscal order: <code>[4, 5, ..., 12, 1, 2, 3]</code>.',
      solution: [
        'sales = {1: 132, 2: 129, 3: 160, 4: 118, 5: 122, 6: 125,',
        '         7: 130, 8: 128, 9: 135, 10: 140, 11: 138, 12: 150}',
        'def oku(yen):',
        '    return f"{yen / 100_000_000:.2f}億円"',
        'FY = list(range(4, 13)) + [1, 2, 3]',
        'yen = [sales[m] * 1_000_000 for m in FY]',
        'print(f"売上は4月の{oku(yen[0])}から3月の{oku(yen[-1])}に増加")',
        '# 売上は4月の1.18億円から3月の1.60億円に増加'
      ].join('\n'),
      lang: 'python'
    }
  }
});
