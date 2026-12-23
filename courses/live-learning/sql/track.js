/* Databases & SQL track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Querying',
      rows: [
        ['Logical order', '<code>FROM</code> → <code>WHERE</code> → <code>GROUP BY</code> → <code>HAVING</code> → <code>SELECT</code> → <code>ORDER BY</code> → <code>LIMIT</code>'],
        ['WHERE', 'Keeps rows whose condition is TRUE; FALSE and UNKNOWN (NULL) rows are dropped'],
        ['SELECT', 'Picks and computes columns; aliases are not visible in WHERE'],
        ['ORDER BY / LIMIT', 'Without ORDER BY, row order is not guaranteed; LIMIT without it returns any rows']
      ]
    },
    {
      h: 'Joins',
      rows: [
        ['INNER JOIN', 'One row per matching pair; rows with no match on either side disappear'],
        ['LEFT JOIN', 'Every left row stays; missing right columns are NULL'],
        ['Anti-join', '<code>LEFT JOIN … WHERE r.id IS NULL</code> or <code>NOT EXISTS</code>: left rows with no match'],
        ['Fan-out', 'A one-to-many join repeats the “one” side per match, so SUMs over it inflate']
      ]
    },
    {
      h: 'Aggregation',
      rows: [
        ['GROUP BY', 'One output row per group; every selected column is grouped or aggregated'],
        ['Aggregates', '<code>COUNT(*)</code> counts rows, <code>COUNT(col)</code> skips NULLs; SUM / AVG / MIN / MAX ignore NULLs'],
        ['HAVING', 'Filters groups after aggregation, e.g. <code>HAVING COUNT(*) &gt; 1</code>'],
        ['Grain', 'Know what one row means before you sum; aggregate the many side before joining']
      ]
    },
    {
      h: 'Subqueries, CTEs & views',
      rows: [
        ['Subquery', 'A query inside another: in WHERE (<code>IN</code>, <code>EXISTS</code>), FROM or SELECT'],
        ['CTE', '<code>WITH name AS (…)</code>: a named step that makes long queries readable'],
        ['View', 'A saved query used like a table; it stores the query, not the rows'],
        ['Materialized view', 'Stores the result; fast to read, must be refreshed']
      ]
    },
    {
      h: 'NULL, CASE & UNION',
      rows: [
        ['NULL tests', '<code>IS NULL</code> / <code>IS NOT NULL</code>; <code>= NULL</code> is never true'],
        ['COALESCE', 'First non-NULL argument: <code>COALESCE(phone, \'none\')</code>'],
        ['NOT IN trap', '<code>NOT IN (subquery)</code> returns nothing if the subquery has a NULL; use NOT EXISTS'],
        ['CASE', '<code>CASE WHEN … THEN … ELSE … END</code>: labels, buckets and conditional sums'],
        ['UNION vs UNION ALL', 'UNION removes duplicates (extra sort); UNION ALL keeps every row and is faster']
      ]
    },
    {
      h: 'Window functions',
      rows: [
        ['Shape', '<code>f() OVER (PARTITION BY … ORDER BY …)</code>: computes across rows and keeps every row'],
        ['Numbering', 'ROW_NUMBER 1,2,3,4 · RANK 1,2,2,4 · DENSE_RANK 1,2,2,3'],
        ['Running total', '<code>SUM(x) OVER (PARTITION BY g ORDER BY t)</code>'],
        ['Neighbours', '<code>LAG(x)</code> / <code>LEAD(x)</code>: the previous / next row’s value'],
        ['Filtering', 'Window results cannot be used in WHERE; wrap the query in a CTE first']
      ]
    },
    {
      h: 'Indexes & performance',
      rows: [
        ['Index', 'A sorted structure (B-tree) that jumps to rows instead of scanning all of them'],
        ['Cost', 'Faster reads, slower writes and more disk; drop unused or duplicate indexes'],
        ['Composite (a, b)', 'Serves filters on a, or a and b; equality columns first, range column last'],
        ['Sargable', 'Keep the column bare: <code>col &gt;= d AND col &lt; d + 1</code>, not <code>DATE(col) = d</code>'],
        ['EXPLAIN ANALYZE', 'Shows the chosen plan with real rows and time: Seq Scan vs Index Scan']
      ]
    },
    {
      h: 'Transactions & concurrency',
      rows: [
        ['ACID', 'Atomic, Consistent, Isolated, Durable'],
        ['BEGIN / COMMIT / ROLLBACK', 'All the changes in between land together or not at all'],
        ['Isolation levels', 'READ UNCOMMITTED &lt; READ COMMITTED &lt; REPEATABLE READ &lt; SERIALIZABLE'],
        ['Anomalies', 'Dirty read, non-repeatable read, phantom; stronger levels block more of them'],
        ['Deadlock', 'A cycle of lock waits; the database aborts a victim. Lock in one order and retry']
      ]
    },
    {
      h: 'Schema design & change',
      rows: [
        ['1NF', 'One value per cell, no repeating groups'],
        ['2NF', 'No column depends on only part of a composite key'],
        ['3NF', 'No column depends on another non-key column (no transitive dependency)'],
        ['Keys', 'PRIMARY KEY identifies a row; FOREIGN KEY (REFERENCES) links tables'],
        ['Live migration', 'Expand → dual-write → backfill in batches → verify → contract']
      ]
    }
  ],
  project: {
    title: 'Build and tune a small shop database',
    intro: 'Use the whole track on one small database: design the tables, load sample data, write the reports a shop needs, then make them correct and fast. The starter runs in SQLite (for example <code>sqlite3 shop.db</code>) and works in PostgreSQL with small changes.',
    steps: [
      '<b>Create the schema.</b> Run the starter: customers, products, orders, order_items and shipments, linked by keys. Check that each fact is stored once (3NF).',
      '<b>Add data.</b> Insert at least 5 customers, 6 products and 15 orders. Give some orders two shipments and leave one customer with no orders.',
      '<b>Basic reports.</b> List orders with the customer name (INNER JOIN). List every customer with their order count, including zero (LEFT JOIN + COUNT).',
      '<b>Revenue by month.</b> Sum <code>qty * price</code> per month. Join shipments too and check that revenue does not change; if it does, fix the grain with a CTE.',
      '<b>Clean NULLs and labels.</b> Show <code>COALESCE(city, \'unknown\')</code> and a CASE column that labels orders as small, medium or large.',
      '<b>Window functions.</b> Rank products by revenue inside each category, and add a running total of revenue per day.',
      '<b>Make it a view.</b> Save the monthly report as a view <code>monthly_revenue</code> and query it like a table.',
      '<b>Tune.</b> Run <code>EXPLAIN QUERY PLAN</code> (SQLite) or <code>EXPLAIN ANALYZE</code> (PostgreSQL) on “orders of one customer in one month”. Add a composite index and compare the plans.',
      '<b>Safe changes.</b> Write the stock reservation for one order as a transaction that locks product rows in id order. Then add a <code>phone</code> column the expand / backfill / verify way.'
    ],
    starter: [
      'CREATE TABLE customers (',
      '  id   INTEGER PRIMARY KEY,',
      '  name TEXT NOT NULL,',
      '  city TEXT',
      ');',
      'CREATE TABLE products (',
      '  id       INTEGER PRIMARY KEY,',
      '  name     TEXT NOT NULL,',
      '  category TEXT,',
      '  price    NUMERIC NOT NULL,',
      '  stock    INTEGER NOT NULL',
      ');',
      'CREATE TABLE orders (',
      '  id          INTEGER PRIMARY KEY,',
      '  customer_id INTEGER NOT NULL',
      '    REFERENCES customers(id),',
      '  created_at  TEXT NOT NULL',
      ');',
      'CREATE TABLE order_items (',
      '  order_id   INTEGER REFERENCES orders(id),',
      '  product_id INTEGER',
      '    REFERENCES products(id),',
      '  qty        INTEGER NOT NULL,',
      '  PRIMARY KEY (order_id, product_id)',
      ');',
      'CREATE TABLE shipments (',
      '  id       INTEGER PRIMARY KEY,',
      '  order_id INTEGER REFERENCES orders(id),',
      '  sent_at  TEXT',
      ');',
      '',
      'INSERT INTO customers VALUES',
      "  (1, 'Ana', 'Pune'), (2, 'Ben', 'Goa'),",
      "  (3, 'Cai', NULL);",
      'INSERT INTO products VALUES',
      "  (1, 'Mug', 'kitchen', 8, 40),",
      "  (2, 'Tea', 'food', 5, 90);",
      'INSERT INTO orders VALUES',
      "  (1, 1, '2026-03-02 10:05'),",
      "  (2, 2, '2026-03-14 12:30');",
      'INSERT INTO order_items VALUES',
      '  (1, 1, 2), (1, 2, 1), (2, 2, 4);',
      'INSERT INTO shipments VALUES',
      "  (1, 1, '2026-03-03'),",
      "  (2, 1, '2026-03-05'),",
      "  (3, 2, '2026-03-15');",
      '',
      '-- TODO: more data, then the reports',
      'SELECT o.id, c.name, o.created_at',
      'FROM orders o',
      'JOIN customers c ON c.id = o.customer_id;'
    ].join('\n'),
    lang: 'sql',
    stretch: [
      '<b>Data quality checks:</b> write queries that must return 0 rows, such as order items with qty ≤ 0 or orders with no items, and run them after every load.',
      '<b>Deadlock drill:</b> in two terminals, update two products in opposite order inside open transactions (PostgreSQL), see the deadlock error, then fix it with a fixed lock order.',
      '<b>Isolation drill:</b> in two sessions, read a balance twice while the other session commits a change, once at READ COMMITTED and once at REPEATABLE READ.',
      '<b>Scale test:</b> generate 200,000 orders with a recursive CTE, time the customer-month query before and after your index, and record both plans.'
    ]
  }
};
