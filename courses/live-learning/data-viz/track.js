/* Data Visualization track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Pick the chart from the question',
      rows: [
        ['Compare', 'Bars (or dots) on a common baseline, sorted; horizontal when labels are long'],
        ['Trend', 'Line with time left to right; columns for a few periods'],
        ['Distribution', 'Histogram, box plot or dot strip; report median and a tail number (p90)'],
        ['Relationship', 'Scatter plot, one dot per case'],
        ['Part-to-whole', '100% stacked bar, or a pie only for 2–3 clear parts'],
        ['Exact look-up', 'A small table beats a chart']
      ]
    },
    {
      h: 'Honest encoding',
      rows: [
        ['Position first', 'People judge position on a common scale best; angle, area and shade worse'],
        ['Zero baseline', 'Bars and areas start at 0; lines and dots may zoom if the axis is labelled'],
        ['Lie factor', 'Effect shown ÷ effect in data; aim for about 1'],
        ['Dual axes', 'Avoid; use two panels or index both series to 100'],
        ['Normalise', 'Rates per unit for size, an index for growth, a log scale for multiplication']
      ]
    },
    {
      h: 'Colour',
      rows: [
        ['Highlight', 'Grey for context, one accent for the message'],
        ['Categorical', 'Distinct hues for unordered groups; about 6–8 at most (e.g. Okabe-Ito)'],
        ['Sequential', 'One hue, light → dark, for ordered values'],
        ['Diverging', 'Two hues around a meaningful middle (0, target, average)'],
        ['Second cue', 'Never rely on red vs green alone: add labels, shapes or arrows']
      ]
    },
    {
      h: 'Clarity',
      rows: [
        ['Action title', 'State the finding: “Team signups passed Solo in October”'],
        ['Direct labels', 'Name lines at their ends instead of a legend'],
        ['Declutter', 'Remove boxes, heavy grids, markers and decimals that carry no data'],
        ['Small multiples', 'One panel per group on a shared scale instead of spaghetti'],
        ['Annotate', 'Mark the moment that matters, with its numbers']
      ]
    },
    {
      h: 'Uncertainty',
      rows: [
        ['Show n', 'Put the sample size next to survey results'],
        ['95% interval', 'Quick: p ± 1.96√(p(1−p)/n); Wilson for small n or shares near 0/100%'],
        ['Width', 'Shrinks with √n: 4 × the sample halves it'],
        ['Overlap', 'Heavily overlapping intervals: do not rank'],
        ['Forecasts', 'Fan chart (80% and 95% bands) instead of one line']
      ]
    },
    {
      h: 'matplotlib in practice',
      rows: [
        ['Grid of panels', '<code>fig, axes = plt.subplots(2, 3, sharey=True)</code>'],
        ['No box', '<code>ax.spines[["top", "right"]].set_visible(False)</code>'],
        ['Number format', '<code>ax.yaxis.set_major_formatter("{x:,.0f}")</code>'],
        ['Japanese text', '<code>plt.rcParams["font.family"] = "Noto Sans JP"</code> (font must be installed)'],
        ['Export', '<code>fig.savefig("chart.png", dpi=200)</code> and <code>.svg</code> for slides'],
        ['Alt text', 'Build one sentence from the same data as the chart']
      ]
    }
  ],
  project: {
    title: 'A Monthly Chart Pack for a Café Chain',
    intro: 'Build a small Python script that turns one CSV of monthly café data into three report-ready charts: a sorted comparison, a trend with a target, and a distribution. Every chart gets an action title written from the data, a shared house style and alt text, so next month’s pack is one command.',
    steps: [
      '<b>Load the data.</b> Read the CSV in the starter with <code>csv.DictReader</code> into a list of rows (store, month, sales, wait_minutes).',
      '<b>Pick the charts from questions.</b> Write the three questions first: which store sold most this month? are we on target? how long do customers wait?',
      '<b>House style.</b> Write <code>apply_style(ax)</code>: no top/right spines, light y-grid, left-aligned title, grey for context and one accent colour.',
      '<b>Compare.</b> Sorted horizontal bars of this month’s sales per store, the top store in the accent colour, values at the bar ends.',
      '<b>Trend.</b> A line of total monthly sales with a dashed target line, labelled directly; title states whether the chain is above or below target.',
      '<b>Distribution.</b> A histogram of wait times with 2-minute bins; print the mean, median and p90 and put the median and p90 in the title.',
      '<b>Words from data.</b> Generate each action title and a one-sentence alt text from the numbers (no hand-typed values).',
      '<b>Export.</b> Save each chart as PNG (200 dpi) and SVG with the month in the file name, plus a <code>alt_text.txt</code>.'
    ],
    starter: [
      '# Monthly chart pack for Kaede Cafe (fictional). Needs matplotlib.',
      'import csv, io, statistics as st',
      'DATA = """store,month,sales,wait_minutes',
      'Ebisu,2026-10,4.1,3',
      'Ginza,2026-10,6.8,5',
      'Meguro,2026-10,3.2,2',
      'Shinjuku,2026-10,7.4,9',
      'Ebisu,2026-11,4.3,4',
      'Ginza,2026-11,7.0,6',
      'Meguro,2026-11,3.0,2',
      'Shinjuku,2026-11,7.9,14',
      '"""                    # sales in ¥ million; add more rows as you like',
      'TARGET = 22.0          # chain target per month, ¥ million',
      'rows = list(csv.DictReader(io.StringIO(DATA)))',
      'months = sorted({r["month"] for r in rows})',
      'total = {m: sum(float(r["sales"]) for r in rows if r["month"] == m) for m in months}',
      'print(total)           # start here: one chart per question'
    ].join('\n'),
    done: [
      'Three charts are saved as PNG and SVG with the month in each file name.',
      'Every title states a finding and every number in it comes from the data.',
      'The comparison is sorted, the bars start at zero, and only one bar uses the accent colour.',
      'The trend chart shows the target and labels lines directly (no legend).',
      'The histogram title reports the median and p90, and alt_text.txt has one sentence per chart.'
    ],
    stretch: [
      'Add small multiples: one trend panel per store on a shared y-axis.',
      'Add a satisfaction survey column and plot each store with a Wilson 95% interval.',
      'Render a Japanese version of the pack with a Japanese font and 億円 or 万円 units.'
    ]
  }
};
