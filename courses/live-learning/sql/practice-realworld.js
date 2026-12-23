/* Databases & SQL track — quiz + Try-it for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sq-sales-report': {
    quiz: [
      { q: 'Order 1 (total 100) has 2 shipments. After <code>JOIN shipments</code>, how much does order 1 add to <code>SUM(o.total)</code>?', o: ['100', '50', '200', '0'], a: 2,
        why: 'The join repeats the order row once per shipment, so its total is added twice: 2 × 100 = 200.' },
      { q: 'What does the “grain” of a result mean?', o: ['What one row stands for, such as one order or one shipment', 'How many columns it has', 'How it is sorted', 'Which index it uses'], a: 0,
        why: 'Before summing, know what one row means. After the join, one row meant one shipment, not one order.' },
      { q: 'Which change fixes the inflated revenue?', o: ['<code>SUM(DISTINCT o.total)</code>', 'Use LEFT JOIN instead of JOIN', 'Add <code>ORDER BY o.region</code>', 'Count shipments per order in a CTE, then join one row per order'], a: 3,
        why: 'Pre-aggregating the many side brings the join back to one row per order. SUM(DISTINCT) would merge different orders that share a total.' },
      { q: 'The fixed report says 280 and the ledger says 280. What was this check?', o: ['A unit test of the database', 'A reconciliation with a trusted total', 'An index check', 'A transaction'], a: 1,
        why: 'Comparing a report with a number you already trust catches fan-out and filter bugs before anyone acts on the report.' }
    ],
    tryit: {
      task: 'Tables: <code>orders(id, region, total)</code> and <code>payments(id, order_id, amount)</code>. An order can be paid in several parts. Write one query that returns, per region, the order revenue and the amount paid, <b>without</b> double counting.',
      hint: 'Sum the payments per order in a CTE first, so the join is one row per order. Use LEFT JOIN and COALESCE for orders that have no payment yet.',
      solution: [
        'WITH paid AS (',
        '  SELECT order_id,',
        '         SUM(amount) AS amt',
        '  FROM payments',
        '  GROUP BY order_id',
        ')',
        'SELECT o.region,',
        '  SUM(o.total) AS revenue,',
        '  SUM(COALESCE(p.amt, 0)) AS paid',
        'FROM orders o',
        'LEFT JOIN paid p ON p.order_id = o.id',
        'GROUP BY o.region;',
        '',
        '-- check: same as the source total',
        'SELECT SUM(total) FROM orders;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-slow-query': {
    quiz: [
      { q: 'What does <code>EXPLAIN ANALYZE</code> add to plain <code>EXPLAIN</code>?', o: ['It creates the missing index', 'It runs the query and reports real rows and time', 'It rewrites the query', 'It locks the table'], a: 1,
        why: 'EXPLAIN shows the planned steps and estimates. ANALYZE also executes the query and shows what really happened.' },
      { q: 'Index <code>(customer_id, created_at)</code> exists. Why does <code>DATE(created_at) = \'2026-03-14\'</code> still read 120 rows?', o: ['The table is too small', 'The index is sorted by date first', 'Indexes never help with dates', 'The function hides the raw column, so only customer_id narrows the search'], a: 3,
        why: 'The index stores raw timestamps. A range on the bare column can seek; DATE(col) must be computed for every entry of customer 42.' },
      { q: 'Which filter can use the composite index to seek straight to the matching rows?', o: ['<code>customer_id = 42 AND created_at &gt;= \'2026-03-14\' AND created_at &lt; \'2026-03-15\'</code>', '<code>created_at &gt;= \'2026-03-14\'</code> only', '<code>LOWER(customer_id) = 42</code>', '<code>customer_id + 0 = 42</code>'], a: 0,
        why: 'Equality on the first column plus a range on the second column, both bare, lets the database seek and stop early.' },
      { q: 'After adding <code>idx_cust_time</code>, why drop <code>idx_cust</code>?', o: ['Two indexes make reads wrong', 'The database allows only one index per table', 'The composite index already serves lookups by customer, and each index slows writes', 'idx_cust is newer'], a: 2,
        why: 'An index on (a, b) can do everything an index on (a) can. The extra one only costs disk space and INSERT time.' }
    ],
    tryit: {
      task: 'The query <code>SELECT * FROM users WHERE LOWER(email) = \'ana@mail.com\';</code> does a full scan on 2 million users. Give two different fixes so it can use an index.',
      hint: 'Either index the expression itself, or store emails already lower-cased and compare the bare column.',
      solution: [
        '-- fix 1: an expression index',
        'CREATE INDEX idx_email_lower',
        '  ON users (LOWER(email));',
        'SELECT * FROM users',
        "WHERE LOWER(email) = 'ana@mail.com';",
        '',
        '-- fix 2: store lower-case, bare column',
        "UPDATE users SET email = LOWER(email);",
        'CREATE INDEX idx_email ON users (email);',
        'SELECT * FROM users',
        "WHERE email = 'ana@mail.com';",
        '',
        '-- then confirm with the plan',
        'EXPLAIN ANALYZE SELECT * FROM users',
        "WHERE email = 'ana@mail.com';"
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-data-migration': {
    quiz: [
      { q: 'What is the right order for a zero-downtime column rename?', o: ['Drop old, add new, backfill', 'Rename in one ALTER, then deploy', 'Backfill, add new, drop old', 'Add new, write both, backfill, verify, drop old'], a: 3,
        why: 'Expand first, move the data while both columns work, verify, and contract only when no code uses the old column.' },
      { q: 'Each row takes 75 µs to update and the app times out after 1 s. Which batch size fits?', o: ['100,000 rows (7.5 s lock)', '10,000 rows (0.75 s lock)', 'All 1,200,000 rows at once', 'Batch size does not matter'], a: 1,
        why: '10,000 × 75 µs = 0.75 s, under the 1 s timeout. 100,000 rows would hold locks for 7.5 s.' },
      { q: 'Why does the backfill keep <code>AND full_name IS NULL</code>?', o: ['It makes the UPDATE faster on every row', 'It is required by SQL', 'It makes a rerun skip finished rows, so the job is safe to repeat', 'It adds the NOT NULL constraint'], a: 2,
        why: 'An idempotent job can crash and simply run again; rows already done are left alone.' },
      { q: 'When is it safe to drop the old <code>name</code> column?', o: ['When no deployed code reads or writes it any more', 'Right after the new column is added', 'In the middle of the backfill', 'Before deploying the dual-write code'], a: 0,
        why: 'Old app servers may still be running. Drop the column only after every running version uses full_name.' }
    ],
    tryit: {
      task: 'Table <code>orders(id, price_cents INT)</code> has 3 million rows. You need a new column <code>price NUMERIC(10,2)</code> filled as <code>price_cents / 100.0</code>. Write the expand step, one batch of the backfill (5,000 rows by id), and the verify query.',
      hint: 'Add the column as nullable. Walk the primary key with a range, and skip rows that are already filled.',
      solution: [
        '-- expand',
        'ALTER TABLE orders',
        '  ADD COLUMN price NUMERIC(10,2);',
        '',
        '-- one batch; repeat with :last += 5000',
        'UPDATE orders',
        '  SET price = price_cents / 100.0',
        'WHERE id > :last',
        '  AND id <= :last + 5000',
        '  AND price IS NULL;',
        '',
        '-- verify: must return 0',
        'SELECT COUNT(*) FROM orders',
        'WHERE price IS NULL;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-deadlock': {
    quiz: [
      { q: 'What makes a deadlock different from normal lock waiting?', o: ['The transactions wait for each other in a cycle, so none can finish', 'One transaction waits a long time', 'The table has no index', 'A query returns wrong data'], a: 0,
        why: 'Normal waiting ends when the other transaction commits. A cycle never ends on its own.' },
      { q: 'T1 locks mug then tea; T2 locks tea then mug. Which change prevents the deadlock?', o: ['Use READ UNCOMMITTED', 'Add an index on qty', 'Make both lock in the same order, e.g. sorted by sku', 'Run T2 without BEGIN'], a: 2,
        why: 'With one global lock order, the second transaction waits for the first instead of grabbing the other row.' },
      { q: 'What does the database do when it finds a deadlock?', o: ['It waits forever', 'It aborts one transaction, the victim, and rolls back its changes', 'It commits both', 'It restarts the server'], a: 1,
        why: 'The victim gets an error and all of its changes are undone, so the other transaction can continue.' },
      { q: 'Is it safe for the app to retry the victim?', o: ['No, the stock is now wrong', 'Only after a restart', 'No, deadlocks mean a bug that must crash the app', 'Yes, if it reruns the whole transaction, since all its work was rolled back'], a: 3,
        why: 'Nothing of the victim was saved. Retrying from BEGIN, a few times with a short backoff, is the normal fix.' }
    ],
    tryit: {
      task: 'A transfer moves money between <code>accounts(id, balance)</code>. Two transfers run at once: 1 → 2 and 2 → 1. Write the transfer of 30 from account 2 to account 1 so it can <b>never deadlock</b> with the other one.',
      hint: 'Lock both rows first with one <code>SELECT … FOR UPDATE</code>, ordered by id, then do the two updates.',
      solution: [
        'BEGIN;',
        '-- lock both rows, lowest id first',
        'SELECT id FROM accounts',
        '  WHERE id IN (1, 2)',
        '  ORDER BY id FOR UPDATE;',
        'UPDATE accounts',
        '  SET balance = balance - 30',
        '  WHERE id = 2;',
        'UPDATE accounts',
        '  SET balance = balance + 30',
        '  WHERE id = 1;',
        'COMMIT;',
        '-- on a deadlock error: retry from BEGIN'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
