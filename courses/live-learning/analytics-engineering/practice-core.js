/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ae-role': {
    quiz: [
      { q: 'In the lesson, three dashboards showed ¥4,830,000, ¥4,810,000 and ¥5,030,000 for “revenue”. What was the real cause?',
        o: ['The warehouse returned random results', 'Each query applied its own rules for test orders and refunds', 'The dashboards used different currencies', 'One team loaded the data twice'], a: 1,
        why: 'All three read the same raw table. Sales removed test orders, Finance removed refunds, Marketing did neither. Writing the rules once in a model fixed it.' },
      { q: 'Which task is most typical for an analytics engineer?',
        o: ['Running the Kafka cluster that ingests events', 'Presenting quarterly insights to the board', 'Building a tested, documented fct_orders model with an agreed revenue definition', 'Designing the mobile app’s database schema'], a: 2,
        why: 'Analytics engineers shape data: models, tests, docs and metric definitions. Ingestion is data engineering; insights and presentations are analysis.' },
      { q: 'After the fix, what net revenue did every dashboard show?',
        o: ['¥4,610,000', '¥4,810,000', '¥4,830,000', '¥5,030,000'], a: 0,
        why: '¥5,030,000 gross − ¥200,000 test orders − ¥220,000 refunds = ¥4,610,000, computed once in fct_orders.' },
      { q: 'Which software habit does the analytics engineer bring to SQL models?',
        o: ['Editing production tables by hand when numbers look wrong', 'Keeping each analyst’s queries private', 'Writing every query from scratch for each dashboard', 'Version control, code review and automated tests'], a: 3,
        why: 'Models live in git, changes are reviewed in pull requests, and tests run on every build, just like application code.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Table <code>raw.orders</code> has <code>order_id</code>, <code>amount_jpy</code>, <code>refund_jpy</code>, <code>is_test</code> and <code>ordered_at</code>. Write the SQL for a model <code>fct_orders</code> with one row per real order and a <code>net_amount_jpy</code> column, so every dashboard can share it.',
      hint: 'Filter out test orders in WHERE, and subtract the refund in SELECT. Use COALESCE in case refund_jpy is NULL.',
      solution: [
        'CREATE TABLE marts.fct_orders AS',
        'SELECT order_id,',
        '       ordered_at,',
        '       amount_jpy - COALESCE(refund_jpy, 0) AS net_amount_jpy',
        'FROM raw.orders',
        'WHERE is_test = FALSE;',
        '',
        '-- every dashboard:',
        'SELECT SUM(net_amount_jpy) FROM marts.fct_orders;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'lake-house': {
    quiz: [
      { q: 'What does “schema on read” mean?',
        o: ['Files are stored as they are, and structure is applied when you query them', 'Every row must match the table before it is stored', 'The schema is read from a backup each night', 'Only admins can read the schema'], a: 0,
        why: 'A lake stores raw files; the reader decides the shape at query time. A warehouse applies schema on write.' },
      { q: 'What turns a data lake into a “data swamp”?',
        o: ['Using object storage', 'Storing JSON files', 'No catalog, owners or agreed formats, so nobody knows which files to trust', 'Running SQL on the files'], a: 2,
        why: 'Cheap storage is not the problem. Without metadata, ownership and rules, the lake fills with files nobody can find or trust.' },
      { q: 'What does an open table format such as Apache Iceberg add on top of files?',
        o: ['Faster network transfer', 'Transactions, schema changes and time travel', 'A built-in BI dashboard tool', 'Automatic machine learning'], a: 1,
        why: 'Table formats keep metadata about the files, so engines get reliable tables: atomic writes, schema evolution and the ability to query older versions.' },
      { q: 'Hoshi Tea wants BI dashboards and ML training on the same fresh data without copying it. Which fits best?',
        o: ['A spreadsheet on a shared drive', 'A warehouse only', 'A lake only, with no table format', 'A lakehouse'], a: 3,
        why: 'A lakehouse keeps one copy of the data in open files with a table format that both SQL engines and ML tools can read.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Clickstream JSON files land daily in <code>lake/clicks/YYYY/MM/DD/</code>. Write a query that counts events per <code>event</code> type for December 2026, reading the files directly (schema on read).',
      hint: 'Use a file-reading function such as <code>read_json</code> with a wildcard path for the month, then GROUP BY event.',
      solution: [
        '-- DuckDB-style syntax; other engines use external tables',
        'SELECT event, COUNT(*) AS events',
        "FROM read_json('lake/clicks/2026/12/*/*.json')",
        'GROUP BY event',
        'ORDER BY events DESC;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'elt-etl': {
    quiz: [
      { q: 'What is the key difference between ETL and ELT?',
        o: ['ELT is only for streaming data', 'ETL never uses SQL', 'ELT cannot handle large data', 'Where the transform happens: before loading (ETL) or inside the warehouse after loading (ELT)'], a: 3,
        why: 'Both extract and load. ETL transforms on a separate server first; ELT loads raw data and transforms it with SQL in the warehouse.' },
      { q: 'In the lesson, a new question asked for revenue per hour. Why was it easy with ELT?',
        o: ['The ETL server was switched off', 'The raw rows were already in the warehouse, so it was one more model', 'ELT stores data per hour by default', 'Hourly data is smaller than daily data'], a: 1,
        why: 'ETL had only kept 365 daily rows. ELT kept all 1,200,000 raw order rows, so an hourly model (8,760 rows) needed no new extract.' },
      { q: 'When does an ETL-style transform still make sense?',
        o: ['When personal data must be masked before it lands', 'When the warehouse is in the cloud', 'Whenever SQL is used', 'When the data is small'], a: 0,
        why: 'If data may not be stored raw (for example card or personal data under a privacy rule), transform or mask it in flight before loading.' },
      { q: 'Why did ELT become the default for analytics?',
        o: ['Because ETL tools stopped being sold', 'Because SQL got shorter', 'Because cloud warehouses made storage cheap and compute elastic', 'Because dashboards need less data now'], a: 2,
        why: 'Loading everything raw costs little in a cloud warehouse, and transforming with SQL there keeps the detail and makes the logic reviewable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>raw.orders</code> holds every order with <code>ordered_at</code> and <code>amount_jpy</code>. Marketing now wants revenue <b>per weekday</b> (Monday, Tuesday, ...). Write the ELT model.',
      hint: 'You already have the raw rows, so it is one new view. Extract the weekday from ordered_at and group by it.',
      solution: [
        'CREATE VIEW weekday_sales AS',
        'SELECT EXTRACT(DOW FROM ordered_at) AS weekday,  -- 0 = Sunday',
        '       SUM(amount_jpy) AS revenue_jpy',
        'FROM raw.orders',
        'GROUP BY EXTRACT(DOW FROM ordered_at);'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
