/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incremental': {
    quiz: [
      { q: 'fct_events holds 730 days of 1,200,000 rows. How many rows does a full rebuild scan?',
        o: ['1,200,000', '4,800,000', '876,000,000', '8,760,000'], a: 2,
        why: '730 × 1,200,000 = 876,000,000 rows, on every run, even to add one day.' },
      { q: 'What does <code>is_incremental()</code> return on the very first run?',
        o: ['False, because the table does not exist yet', 'True, always', 'An error', 'The number of new rows'], a: 0,
        why: 'With no existing table, the filter is skipped and the full history is built. Later runs return true and read only new rows.' },
      { q: 'Event e-7781 happened on 12/22 but arrived on 12/24. Why did a plain <code>&gt; MAX(event_at)</code> filter miss it?',
        o: ['The event had no event_id', 'Its event_at was older than the newest row already loaded', 'Late events are deleted by the warehouse', 'The model ran in full-refresh mode'], a: 1,
        why: 'MAX(event_at) was already 12/24, and 12/22 is not greater than that. A lookback window re-reads recent days to catch it.' },
      { q: 'Why add <code>unique_key=\'event_id\'</code> when using a 3-day lookback?',
        o: ['To make the model run in parallel', 'To sort the table', 'To compress the table', 'So re-read rows are merged instead of inserted again as duplicates'], a: 3,
        why: 'The lookback re-reads rows the table already holds. With a unique key they are updated in place, not added twice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>stg_page_views</code> has <code>view_id</code>, <code>user_id</code> and <code>viewed_at</code>. Mobile views can arrive up to 2 days late. Write an incremental model <code>fct_page_views</code> that stays correct.',
      hint: 'Config with materialized incremental and a unique_key. In the is_incremental() block, filter on viewed_at minus a lookback a bit longer than the delay.',
      solution: [
        "{{ config(materialized='incremental', unique_key='view_id') }}",
        'SELECT view_id, user_id, viewed_at',
        "FROM {{ ref('stg_page_views') }}",
        '{% if is_incremental() %}',
        'WHERE viewed_at > (',
        "  SELECT MAX(viewed_at) - INTERVAL '3 days'",
        '  FROM {{ this }})',
        '{% endif %}'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'scd-snapshots': {
    quiz: [
      { q: 'What is the difference between SCD type 1 and type 2?',
        o: ['Type 1 is for facts, type 2 for dimensions', 'Type 1 keeps history, type 2 does not', 'Type 1 overwrites the old value; type 2 adds a new row per change with valid dates', 'There is no difference in practice'], a: 2,
        why: 'Type 2 closes the old row (valid_to) and inserts a new one, so every past version can still be joined.' },
      { q: 'In the lesson, how is the August order (¥3,000) credited with a point-in-time join?',
        o: ['Free plan', 'Premium plan', 'It is dropped', 'Split between both plans'], a: 0,
        why: 'On 2026-08-15, the valid version was Free (valid from 2026-04-10 to 2026-10-01).' },
      { q: 'What does <code>dbt_valid_to IS NULL</code> mean on a snapshot row?',
        o: ['The row is broken', 'The row was deleted in the source', 'The row has never been checked', 'It is the current version'], a: 3,
        why: 'The open version has no end date yet. The join’s OR … IS NULL condition lets current orders match it.' },
      { q: 'A customer changes plan at 10:00 and back at 15:00 the same day. What does a nightly snapshot record?',
        o: ['Both changes, with exact times', 'No change, because it only sees the state at each run', 'Only the 10:00 change', 'An error'], a: 1,
        why: 'A snapshot compares the state at each run. Changes made and undone between runs are invisible; use a change log or CDC if they matter.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table <code>products_snapshot</code> (product_id, price_jpy, dbt_valid_from, dbt_valid_to) records price history. Write a query that returns each order line from <code>fct_order_lines</code> with the price that applied <b>when it was ordered</b>.',
      hint: 'Join on product_id and on time: ordered_at between valid_from and valid_to, with the open row (NULL valid_to) included.',
      solution: [
        'SELECT f.order_id, f.line_no, s.price_jpy',
        'FROM fct_order_lines f',
        'JOIN products_snapshot s',
        '  ON f.product_id = s.product_id',
        ' AND f.ordered_at >= s.dbt_valid_from',
        ' AND (f.ordered_at < s.dbt_valid_to',
        '      OR s.dbt_valid_to IS NULL);'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'semantic-metrics': {
    quiz: [
      { q: 'Mon 1,000 sessions / 30 orders, Tue 200 / 20, Wed 800 / 24. What is the true conversion rate for the three days?',
        o: ['5.3%', '3.0%', '10.0%', '3.7%'], a: 3,
        why: 'Total orders ÷ total sessions = 74 ÷ 2,000 = 3.7%. Averaging the daily rates gives 5.3%, which over-weights quiet Tuesday.' },
      { q: 'Why is the average of daily rates misleading?',
        o: ['Every day gets equal weight, whatever its traffic', 'Rates cannot be averaged in SQL', 'It ignores weekends', 'It rounds too early'], a: 0,
        why: 'A day with 200 sessions counts as much as a day with 1,000. A rate must weight every session equally.' },
      { q: 'How does a semantic layer compute a ratio metric at weekly grain?',
        o: ['It averages the stored daily ratios', 'It picks the latest day’s ratio', 'It sums the numerator and denominator for the week, then divides', 'It asks each tool to compute it'], a: 2,
        why: 'Ratios are stored as their parts and divided last, so the answer is right at any grain.' },
      { q: 'What is the main benefit of tools asking the semantic layer for <code>conversion_rate</code> by name?',
        o: ['Dashboards load images faster', 'Every tool gets the same answer, and a change is made in one place', 'It removes the need for a warehouse', 'It encrypts the metric'], a: 1,
        why: 'One definition, owned and reviewed, used by BI, spreadsheets, notebooks and AI assistants alike.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Table <code>fct_daily_traffic(day, channel, sessions, orders)</code>. Write SQL for the correct conversion rate per channel for December 2026.',
      hint: 'Do not average a stored rate. Sum orders and sessions per channel, then divide, and guard against dividing by zero.',
      solution: [
        'SELECT channel,',
        '       SUM(orders) * 1.0 / NULLIF(SUM(sessions), 0) AS conversion_rate',
        'FROM fct_daily_traffic',
        "WHERE day >= DATE '2026-12-01' AND day < DATE '2027-01-01'",
        'GROUP BY channel;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
