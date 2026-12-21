/* Databases & SQL track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'select-where': {
    facts: [
      ['Logical order', '<code>FROM</code> → <code>WHERE</code> → <code>GROUP BY</code> → <code>HAVING</code> → <code>SELECT</code> → <code>ORDER BY</code> → <code>LIMIT</code>'],
      ['Three-valued logic', 'A comparison with <code>NULL</code> is <b>UNKNOWN</b>, and <code>WHERE</code> keeps only rows that are TRUE'],
      ['Projection', '<code>SELECT</code> picks columns; it never changes how many rows <code>WHERE</code> let through (unless <code>DISTINCT</code>)']
    ],
    pitfalls: [
      '<code>WHERE col = NULL</code> is never true — use <code>IS NULL</code> / <code>IS NOT NULL</code>.',
      '<code>NOT IN (subquery)</code> returns no rows if the subquery yields a <code>NULL</code>; prefer <code>NOT EXISTS</code>.',
      'Wrapping an indexed column in a function (<code>WHERE YEAR(created) = 2024</code>) usually blocks index use; compare a range instead.',
      '<code>SELECT *</code> in application code fetches unneeded columns and breaks when the schema changes.'
    ],
    uses: [
      'Fetching one record by key in an API endpoint (<code>WHERE id = ?</code>).',
      'Filtered list views and search screens.',
      'Extracting a subset of rows for exports or reports.'
    ],
    interview: [
      { q: 'Why can’t you use a SELECT alias in WHERE?', a: '<code>WHERE</code> is evaluated before <code>SELECT</code> in the logical order, so the alias doesn’t exist yet. Repeat the expression or wrap the query in a subquery/CTE.' },
      { q: 'What happens to rows where <code>age</code> is NULL in <code>WHERE age &gt;= 30</code>?', a: 'They are excluded: <code>NULL &gt;= 30</code> is UNKNOWN, not TRUE. They are also excluded by <code>age &lt; 30</code>.' },
      { q: 'WHERE vs HAVING?', a: '<code>WHERE</code> filters individual rows before grouping; <code>HAVING</code> filters groups after aggregation and can reference aggregates like <code>COUNT(*)</code>.' }
    ]
  },

  'inner-join': {
    facts: [
      ['Result size', 'One row per <b>matching pair</b>: a user with 2 orders appears twice'],
      ['Syntax', '<code>JOIN</code> means <code>INNER JOIN</code>; for inner joins a condition in <code>ON</code> or <code>WHERE</code> gives the same result'],
      ['Algorithms', 'The planner picks nested loop, hash join or merge join based on sizes and indexes'],
      ['NULL keys', '<code>NULL = NULL</code> is UNKNOWN, so NULL join keys never match']
    ],
    pitfalls: [
      'Fan-out: joining a one-to-many table duplicates parent rows, inflating <code>SUM</code>/<code>COUNT</code> on parent columns.',
      'A missing or wrong <code>ON</code> condition produces a Cartesian product (rows × rows).',
      'The <b>N+1 problem</b>: an ORM loading orders one query per user instead of one JOIN.'
    ],
    uses: [
      'Showing orders with customer names, products with categories.',
      'ORM eager loading (<code>include</code> / <code>JOIN FETCH</code>).',
      'Enforcing “must exist on both sides” — e.g. only users who have ordered.'
    ],
    interview: [
      { q: 'If the join key has 2 matches on the left and 3 on the right, how many rows?', a: '6 — every left match pairs with every right match (2 × 3).' },
      { q: 'How might a database execute a join?', a: 'Nested loop (good with an index on the inner side), hash join (build a hash table on the smaller input) or merge join (both inputs sorted on the key).' }
    ]
  },

  'left-join': {
    facts: [
      ['Guarantee', 'Every left row appears <b>at least once</b>'],
      ['No match', 'All right-side columns are <code>NULL</code> for that row'],
      ['Relatives', '<code>RIGHT JOIN</code> mirrors it; <code>FULL OUTER JOIN</code> keeps unmatched rows from both sides']
    ],
    pitfalls: [
      'Filtering the right table in <code>WHERE</code> (<code>WHERE o.status = \'paid\'</code>) drops the NULL rows — it silently becomes an inner join. Put that condition in <code>ON</code>.',
      '<code>COUNT(*)</code> counts the NULL-padded row as 1; use <code>COUNT(o.user_id)</code> to get 0 for users without orders.',
      'Chaining an <code>INNER JOIN</code> after a <code>LEFT JOIN</code> can remove the rows the left join preserved.'
    ],
    uses: [
      'Reports that must include zero-activity customers or products.',
      'Anti-join: <code>LEFT JOIN … WHERE o.user_id IS NULL</code> finds users with no orders.',
      'Optional relations, such as a profile row that may not exist yet.'
    ],
    interview: [
      { q: 'How do you find users who have never placed an order?', a: '<code>LEFT JOIN orders</code> and keep rows where the order key <code>IS NULL</code>, or use <code>WHERE NOT EXISTS (…)</code>.' },
      { q: 'Why can a WHERE clause turn a LEFT JOIN into an INNER JOIN?', a: 'Unmatched rows have NULL right columns, and a condition like <code>o.status = \'paid\'</code> is UNKNOWN for NULL, so those rows are filtered out.' }
    ]
  },

  'group-by': {
    facts: [
      ['Output', 'One row per distinct combination of the <code>GROUP BY</code> columns'],
      ['Selectable columns', 'Grouped columns and aggregates (standard SQL; also columns functionally dependent on a grouped key)'],
      ['NULLs', 'Aggregates skip NULLs (<code>COUNT(col)</code> too); all NULL keys form <b>one</b> group'],
      ['HAVING', 'Filters groups after aggregation; <code>WHERE</code> filters rows before']
    ],
    pitfalls: [
      'Selecting a non-grouped column: an error in standard SQL; MySQL without <code>ONLY_FULL_GROUP_BY</code> returns an arbitrary value.',
      '<code>COUNT(*)</code> counts rows, <code>COUNT(col)</code> counts non-NULL values — they differ when <code>col</code> has NULLs.',
      'Putting a row filter in <code>HAVING</code> instead of <code>WHERE</code> aggregates rows it then throws away.',
      'Integer averages: SQL Server’s <code>AVG</code> of an <code>INT</code> column returns an <code>INT</code>; cast first.'
    ],
    uses: [
      'Dashboards: revenue per day, signups per country.',
      'Finding duplicates: <code>GROUP BY email HAVING COUNT(*) &gt; 1</code>.',
      'Pre-aggregated rollup tables in data warehouses.'
    ],
    interview: [
      { q: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)?', a: 'All rows; rows where <code>col</code> is not NULL; distinct non-NULL values of <code>col</code>.' },
      { q: 'Find customers with more than 5 orders.', a: '<code>SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) &gt; 5</code>.' }
    ]
  },

  'index': {
    facts: [
      ['Structure', 'Usually a <b>B-tree</b>: sorted, balanced, lookups in O(log n) page reads'],
      ['Composite', 'An index on <code>(a, b)</code> serves filters on <code>a</code> or <code>a</code>+<code>b</code> — the leftmost prefix'],
      ['Covering', 'If the index holds every needed column, the table itself is never read'],
      ['Cost', 'Extra storage, and every <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> must maintain each index']
    ],
    pitfalls: [
      'Non-sargable filters — functions on the column, <code>LIKE \'%abc\'</code>, implicit type casts — usually can’t use a B-tree index.',
      'Low-selectivity columns (e.g. a boolean) are often ignored by the planner: scanning is cheaper.',
      'Over-indexing slows writes; drop indexes that <code>EXPLAIN</code> and usage stats show are unused.',
      'Foreign-key columns are not automatically indexed in many engines (e.g. PostgreSQL), making joins and cascades slow.'
    ],
    uses: [
      'Primary keys and <code>UNIQUE</code> constraints (enforced by an index).',
      'Join columns and frequent <code>WHERE</code> filters.',
      '<code>ORDER BY … LIMIT</code> top-N queries read the index in order and stop early.'
    ],
    interview: [
      { q: 'Why not index every column?', a: 'Each index costs space and slows every write, and the planner can use only a few per query. Index for actual query patterns.' },
      { q: 'Will an index on (last_name, first_name) help <code>WHERE first_name = \'Ana\'</code>?', a: 'Generally no — the index is sorted by <code>last_name</code> first. Some engines can do a skip scan, but a separate index is the reliable fix.' },
      { q: 'Clustered vs non-clustered index?', a: 'A clustered index stores the table rows themselves in key order (one per table); a non-clustered index is a separate structure pointing to the rows.' }
    ]
  },

  'transaction': {
    facts: [
      ['ACID', '<b>A</b>tomicity, <b>C</b>onsistency, <b>I</b>solation, <b>D</b>urability'],
      ['Durability', 'On <code>COMMIT</code> the change is written to a write-ahead log (WAL / redo log) before success is reported'],
      ['Autocommit', 'Without <code>BEGIN</code>, most clients run each statement as its own transaction'],
      ['Savepoints', '<code>SAVEPOINT</code> / <code>ROLLBACK TO</code> undo part of a transaction']
    ],
    pitfalls: [
      'Long-running transactions hold locks and old row versions, blocking others and bloating storage.',
      'Calling external services (HTTP, email) inside a transaction — they can’t be rolled back.',
      'Not handling errors: some drivers leave the transaction open or aborted until you explicitly <code>ROLLBACK</code>.',
      'Deadlocks: two transactions lock rows in opposite order; the database aborts one — retry it, and lock in a consistent order.'
    ],
    uses: [
      'Money transfers: debit and credit commit together.',
      'Placing an order: insert order, insert items, decrement stock.',
      'Schema migrations (PostgreSQL supports transactional DDL; MySQL implicitly commits most DDL).'
    ],
    interview: [
      { q: 'What does atomicity guarantee?', a: 'All statements in a transaction take effect, or none do — a failure or <code>ROLLBACK</code> leaves no partial changes.' },
      { q: 'How does a database survive a crash right after COMMIT?', a: 'The commit record is flushed to the write-ahead log first; on restart the log is replayed to redo committed changes and undo uncommitted ones.' }
    ]
  },

  'window-functions': {
    facts: [
      ['Rows kept', 'Unlike <code>GROUP BY</code>, every input row stays; the function adds a column'],
      ['Ranking', '<code>ROW_NUMBER</code> 1,2,3,4 · <code>RANK</code> 1,2,2,4 (gaps) · <code>DENSE_RANK</code> 1,2,2,3'],
      ['Default frame', 'With <code>ORDER BY</code>: <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>; without it: the whole partition'],
      ['Evaluation', 'After <code>WHERE</code>/<code>GROUP BY</code>/<code>HAVING</code>, before <code>ORDER BY</code>/<code>LIMIT</code>']
    ],
    pitfalls: [
      'You can’t filter on a window result in <code>WHERE</code>; wrap it in a subquery/CTE (or use <code>QUALIFY</code> where supported).',
      'The default <code>RANGE</code> frame treats ties in <code>ORDER BY</code> as peers, so a running total jumps over them; use <code>ROWS BETWEEN …</code> for a strict row-by-row total.',
      '<code>ROW_NUMBER</code> over a non-unique <code>ORDER BY</code> is nondeterministic — add a tie-breaker column.',
      '<code>LAST_VALUE</code> with the default frame returns the current row; extend the frame to <code>UNBOUNDED FOLLOWING</code>.'
    ],
    uses: [
      'Top-N per group: latest order per customer, best 3 products per category.',
      'Running totals and moving averages over time series.',
      'Period-over-period change with <code>LAG</code> / <code>LEAD</code>.',
      'De-duplication: keep <code>ROW_NUMBER() = 1</code> per key.'
    ],
    interview: [
      { q: 'ROW_NUMBER vs RANK vs DENSE_RANK?', a: 'For values 50, 30, 30, 10: <code>ROW_NUMBER</code> gives 1,2,3,4, <code>RANK</code> gives 1,2,2,4, <code>DENSE_RANK</code> gives 1,2,2,3.' },
      { q: 'Get the top 2 salaries per department.', a: 'Compute <code>DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)</code> in a CTE, then filter <code>WHERE rnk &lt;= 2</code> in the outer query.' },
      { q: 'Window function vs GROUP BY?', a: '<code>GROUP BY</code> collapses each group to one row; a window function computes over the group but returns a value on every row.' }
    ]
  },

  'isolation-levels': {
    facts: [
      ['Anomalies (SQL std)', '<b>Dirty read</b>: uncommitted data · <b>non-repeatable read</b>: a row changes between reads · <b>phantom</b>: a re-run query returns new rows'],
      ['Levels', 'READ UNCOMMITTED → READ COMMITTED → REPEATABLE READ → SERIALIZABLE, each forbidding one more anomaly'],
      ['Defaults', 'PostgreSQL, SQL Server, Oracle: READ COMMITTED · MySQL InnoDB: REPEATABLE READ'],
      ['Mechanisms', 'MVCC engines give readers a snapshot; lock-based engines make conflicting writers or readers wait'],
      ['Engine notes', 'PostgreSQL treats READ UNCOMMITTED as READ COMMITTED, and its REPEATABLE READ (snapshot isolation) also prevents phantoms; set the level after <code>BEGIN</code> or with <code>BEGIN ISOLATION LEVEL …</code>']
    ],
    pitfalls: [
      'Read-then-write (“lost update”) can slip through at READ COMMITTED — use an atomic <code>UPDATE … SET x = x - 1</code> or <code>SELECT … FOR UPDATE</code>.',
      'Snapshot-based REPEATABLE READ still allows <b>write skew</b> (two transactions each check, then write different rows); only SERIALIZABLE stops it.',
      'SERIALIZABLE (and PostgreSQL REPEATABLE READ) can abort with a serialization failure — the application must retry.',
      'Long transactions at high isolation keep old snapshots alive or hold locks, hurting throughput.'
    ],
    uses: [
      'Typical web OLTP: READ COMMITTED plus row locks where needed.',
      'Consistent multi-query reports or exports: REPEATABLE READ snapshot.',
      'Invariants across rows (e.g. “at least one doctor on call”, no double booking): SERIALIZABLE with retries.'
    ],
    interview: [
      { q: 'Non-repeatable read vs phantom read?', a: 'A non-repeatable read is an existing row whose values change between two reads; a phantom is a new or removed row appearing in a re-run range query.' },
      { q: 'Why isn’t everything run at SERIALIZABLE?', a: 'It costs concurrency: more blocking or more aborted transactions that must be retried, which lowers throughput.' },
      { q: 'How does MVCC avoid readers blocking writers?', a: 'Writers create new row versions; readers see the version that was committed as of their snapshot, so neither waits for the other.' }
    ]
  },

  'normalization': {
    facts: [
      ['1NF', 'Atomic values, no repeating groups or lists in a cell'],
      ['2NF', '1NF + no non-key column depends on only <b>part</b> of a composite key'],
      ['3NF', '2NF + no non-key column depends on another non-key column (no transitive dependency)'],
      ['BCNF', 'Stricter 3NF: every determinant is a candidate key'],
      ['Anomalies', 'Duplication causes <b>update</b>, <b>insert</b> and <b>delete</b> anomalies']
    ],
    pitfalls: [
      'Comma-separated lists in a column — they can’t be indexed, joined or constrained properly.',
      'Over-normalizing read-heavy analytics forces many joins; denormalize deliberately (e.g. star schema).',
      'Using mutable natural keys such as names as primary keys (as in this demo, for brevity) — real schemas use surrogate ids.',
      'Denormalized copies without a single source of truth drift out of sync.'
    ],
    uses: [
      'Transactional (OLTP) schemas: users, orders, order_items, products.',
      'Foreign keys enforce that references between the split tables stay valid.',
      'Data warehouses start from normalized sources and denormalize into fact and dimension tables.'
    ],
    interview: [
      { q: 'What is a transitive dependency?', a: 'A non-key column determined by another non-key column, e.g. <code>order_id → cust → city</code>. 3NF moves <code>city</code> into a <code>customers</code> table.' },
      { q: 'Give an example of a delete anomaly.', a: 'If customer data lives only in order rows, deleting a customer’s last order also deletes the only record of that customer.' },
      { q: 'When would you denormalize?', a: 'When reads dominate and joins are a measured bottleneck — reporting tables, caches, search indexes — accepting the cost of keeping copies in sync.' }
    ]
  }
};
