/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fanout-incident': {
    quiz: [
      { q: 'Finance reports revenue up 60% overnight. What is your first step?',
        o: ['Roll back every change from last week', 'Compare the model with its source to see whether the number is real', 'Delete the dashboard', 'Wait a day to see if it fixes itself'], a: 1,
        why: 'Triage first: the source showed 4 orders and ¥15,000, so the data was fine and a model was wrong.' },
      { q: 'Why did the join with promo codes inflate revenue?',
        o: ['Promo codes reduce prices', 'The join used the wrong currency', 'One order can have several codes, so the order row was repeated per code', 'LEFT JOIN always doubles rows'], a: 2,
        why: 'A one-to-many join repeats the “one” side. SUM(net_jpy) then counts O1 and O4 twice: ¥24,000 instead of ¥15,000.' },
      { q: 'Which fix keeps fct_orders at one row per order?',
        o: ['Aggregate promo codes per order first, then join', 'Use SELECT DISTINCT on the final result', 'Divide revenue by 1.6', 'Remove the order_id column'], a: 0,
        why: 'Bring the many side to the order grain before joining. DISTINCT can hide the problem and break when rows differ.' },
      { q: 'Which guard would have failed PR #212 before it was merged?',
        o: ['A not_null test on promo_code', 'A faster warehouse', 'A dashboard colour alert', 'A unique test on fct_orders.order_id run in CI'], a: 3,
        why: 'With 6 rows for 4 orders, order_id was no longer unique. Running that test on the pull request would have blocked the merge.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a reconciliation check that returns a row (fails) when the total of <code>fct_orders.net_jpy</code> differs from the total of <code>stg_orders.net_jpy</code>.',
      hint: 'Compute both totals in subqueries and select only when they are not equal. Zero rows means the test passes.',
      solution: [
        '-- tests/assert_fct_orders_matches_staging.sql',
        'SELECT f.total AS fct_total, s.total AS stg_total',
        'FROM (SELECT SUM(net_jpy) AS total FROM {{ ref(\'fct_orders\') }}) f',
        'CROSS JOIN (SELECT SUM(net_jpy) AS total FROM {{ ref(\'stg_orders\') }}) s',
        'WHERE f.total <> s.total;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'warehouse-cost': {
    quiz: [
      { q: 'What should you do first when asked to cut the warehouse bill?',
        o: ['Make every model incremental', 'Switch to a smaller warehouse for everyone', 'Measure cost per model and team from the query history', 'Delete old tables'], a: 2,
        why: 'Measure first. In the lesson one model was more than half of the ¥800,000 bill.' },
      { q: 'Why was fct_events so expensive?',
        o: ['It rebuilt two years of events from scratch every hour', 'It had too many columns', 'It used views', 'It was queried by finance'], a: 0,
        why: '24 full rebuilds a day of all history. Incremental with a lookback cut it from ¥420,000 to ¥80,000.' },
      { q: 'How does partitioning by event date lower dashboard cost?',
        o: ['It compresses the dashboard images', 'It caches every query forever', 'It deletes old partitions', 'Queries for the last 7 days skip the other partitions'], a: 3,
        why: 'Partition pruning means the engine reads only the partitions the filter can match.' },
      { q: 'Why did fct_revenue stay a full daily rebuild?',
        o: ['It was the most expensive model', 'It is small and finance needs it exactly right at month end', 'Incremental models cannot hold money', 'The CFO asked for it by name'], a: 1,
        why: 'Cost is one goal among several. Correctness wins where a wrong number costs more than the compute.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A view <code>warehouse_query_history(query_tag, started_at, cost_jpy)</code> logs every query. Write SQL for the five most expensive query tags in November 2026, with their share of the total.',
      hint: 'Group by tag, sum cost, and use a window SUM over all rows for the share. Order by cost and limit to 5.',
      solution: [
        'SELECT query_tag,',
        '       SUM(cost_jpy) AS cost_jpy,',
        '       ROUND(100.0 * SUM(cost_jpy) / SUM(SUM(cost_jpy)) OVER (), 1) AS share_pct',
        'FROM warehouse_query_history',
        "WHERE started_at >= TIMESTAMP '2026-11-01'",
        "  AND started_at <  TIMESTAMP '2026-12-01'",
        'GROUP BY query_tag',
        'ORDER BY cost_jpy DESC',
        'LIMIT 5;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'japan-client': {
    quiz: [
      { q: 'Order A was placed at 2026-03-31 16:30 UTC. What is its date in Japan?',
        o: ['2026-03-31', '2026-03-30', '2026-04-01', '2026-04-02'], a: 2,
        why: 'JST is UTC+9: 16:30 + 9 hours = 01:30 the next day, 1 April.' },
      { q: 'For a fiscal year running April to March, named after its start year, which fiscal year is 15 February 2027 in?',
        o: ['2026', '2027', '2025', '2028'], a: 0,
        why: 'January to March belong to the year that started the previous April: April 2026 to March 2027 is fiscal 2026.' },
      { q: 'A teapot sells for ¥5,500 including tax. What is the price excluding tax?',
        o: ['¥5,093', '¥4,950', '¥5,060', '¥5,000'], a: 3,
        why: 'Teaware is at the standard 10% rate: 5,500 ÷ 1.10 = 5,000. Tea leaves would use the reduced 8% rate.' },
      { q: 'Where should jst_date and fiscal_year be computed?',
        o: ['In each dashboard', 'Once, in a shared dim_date that every model joins to', 'In the source app database', 'By the finance team in a spreadsheet'], a: 1,
        why: 'Shared dimensions make every model agree on the calendar and save each query from repeating the rules.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the SQL for a <code>dim_date</code> row set: from a column <code>d</code> (a JST date), add <code>fiscal_year</code> (April start, named after its start year) and <code>fiscal_quarter</code> (Q1 = April to June).',
      hint: 'Shift the month so April becomes month 1: ((month + 8) % 12) + 1. The quarter is then (shifted month − 1) / 3 + 1.',
      solution: [
        'SELECT d AS jst_date,',
        '       CASE WHEN EXTRACT(MONTH FROM d) >= 4',
        '            THEN EXTRACT(YEAR FROM d)',
        '            ELSE EXTRACT(YEAR FROM d) - 1 END AS fiscal_year,',
        "       'Q' || CAST(FLOOR(((CAST(EXTRACT(MONTH FROM d) AS INT) + 8) % 12) / 3) + 1 AS INT) AS fiscal_quarter",
        'FROM calendar_days;',
        '-- April: (4 + 8) % 12 = 0 -> Q1;  January: (1 + 8) % 12 = 9 -> Q4'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
