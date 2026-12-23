/* Databases & SQL track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'select-where': {
    quiz: [
      { q: 'In the lesson, <code>WHERE age &gt;= 30</code> runs over 5 users. How many rows come back?',
        o: ['2', '3', '4', '5'], a: 1,
        why: 'Ana (34), Cai (41) and Eva (30) pass. Eva counts because <code>&gt;=</code> includes 30 itself.' },
      { q: 'What does <code>SELECT name, city</code> decide?',
        o: ['Which columns appear in the result', 'Which rows are kept', 'The order of the rows', 'Which table is read'], a: 0,
        why: '<code>SELECT</code> picks columns. <code>WHERE</code> picks rows, <code>FROM</code> picks the table and <code>ORDER BY</code> sets the order.' },
      { q: 'A user has <code>age</code> = NULL. Is the row kept by <code>WHERE age &gt;= 30</code>?',
        o: ['Yes, NULL counts as 0', 'Yes, NULL rows are always kept', 'It depends on the column order', 'No, NULL &gt;= 30 is UNKNOWN, and only TRUE rows are kept'], a: 3,
        why: 'Any comparison with NULL is UNKNOWN. <code>WHERE</code> keeps only rows where the condition is TRUE.' },
      { q: 'In which order does the database logically process this query?',
        o: ['SELECT → FROM → WHERE', 'WHERE → SELECT → FROM', 'FROM → WHERE → SELECT', 'SELECT → WHERE → FROM'], a: 2,
        why: 'It starts with every row of the table (FROM), filters them (WHERE), then picks the columns (SELECT) — just like the animation.' }
    ],
    tryit: {
      task: 'A <code>products</code> table has columns <code>name</code>, <code>price</code> and <code>stock</code>. Write a query that returns the <code>name</code> and <code>price</code> of products that cost less than 20 <b>and</b> are in stock (stock above 0).',
      hint: 'List the two columns after <code>SELECT</code>. Join the two conditions with <code>AND</code> in the <code>WHERE</code> clause.',
      solution: [
        'SELECT name, price',
        'FROM products',
        'WHERE price < 20',
        '  AND stock > 0;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'inner-join': {
    quiz: [
      { q: 'Ana has two orders. How many rows does she get in the INNER JOIN result?',
        o: ['0', '1', '2', '3'], a: 2,
        why: 'An inner join returns one row per matching pair: Ana–Book and Ana–Lamp.' },
      { q: 'Why is Ben missing from the INNER JOIN result?',
        o: ['He has no order with <code>user_id = 2</code>, so he has no matching pair', 'His name is filtered by SELECT', 'The join only keeps the first user', 'His id is NULL'], a: 0,
        why: 'An inner join keeps only rows that find a match on both sides. Ben has no orders, so he has no pair.' },
      { q: 'The Mug order has <code>user_id = 4</code>, but no user 4 exists. What happens to it?',
        o: ['It joins with user 1', 'It appears with NULL as the name', 'The query fails with an error', 'It is left out of the result'], a: 3,
        why: 'Unmatched rows on either side are dropped by an inner join. (A foreign key would have stopped this order being saved at all.)' },
      { q: 'What does the <code>ON o.user_id = u.id</code> line do?',
        o: ['Sorts orders by user', 'Says which rows of the two tables belong together', 'Creates a new column called user_id', 'Deletes orders without users'], a: 1,
        why: 'The <code>ON</code> condition is tested for each pair of rows; pairs where it is TRUE become result rows.' }
    ],
    tryit: {
      task: 'Tables <code>books(id, title, author_id)</code> and <code>authors(id, name)</code>. Write a query that lists each book title with its author’s name, keeping only books whose author exists.',
      hint: 'Use <code>INNER JOIN</code> (or just <code>JOIN</code>) and match <code>books.author_id</code> to <code>authors.id</code>.',
      solution: [
        'SELECT b.title, a.name',
        'FROM books b',
        'INNER JOIN authors a',
        '  ON b.author_id = a.id;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'left-join': {
    quiz: [
      { q: 'How many rows does the LEFT JOIN in the lesson return?',
        o: ['3', '5', '2', '4'], a: 3,
        why: 'Ana–Book, Ana–Lamp, Ben–NULL and Cai–Pen. The INNER JOIN gave 3 because it dropped Ben.' },
      { q: 'What does Ben’s row look like in the result?',
        o: ['It is not in the result', 'His name with <code>NULL</code> for the item', 'His name with an empty string for the item', 'His name with the Mug order'], a: 1,
        why: 'Every left row is kept. Where there is no match, the right-side columns are filled with NULL.' },
      { q: 'What happens to the Mug order (user 4) in a LEFT JOIN from <code>users</code>?',
        o: ['It is dropped, because unmatched right rows are not kept', 'It appears with a NULL name', 'It is matched to the last user', 'It causes Ben to get the Mug'], a: 0,
        why: 'A LEFT JOIN protects the left table only. Unmatched rows of the right table disappear, as in an inner join.' },
      { q: 'Which query finds users who have <b>no</b> orders?',
        o: ['<code>… INNER JOIN orders o ON … WHERE o.item IS NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE o.item = NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE o.user_id IS NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE u.id IS NULL</code>'], a: 2,
        why: 'Rows with no match get NULL in every right column, so test a right column with <code>IS NULL</code>. <code>= NULL</code> is never TRUE, and an inner join never produces those rows.' }
    ],
    tryit: {
      task: 'Tables <code>customers(id, name)</code> and <code>tickets(id, customer_id)</code>. List <b>every</b> customer with the number of tickets they have opened — customers with none must show 0.',
      hint: 'LEFT JOIN from customers, then <code>GROUP BY</code> the customer. <code>COUNT(t.id)</code> counts only matched tickets, so it gives 0 for NULLs.',
      solution: [
        'SELECT c.name,',
        '       COUNT(t.id) AS tickets',
        'FROM customers c',
        'LEFT JOIN tickets t',
        '  ON t.customer_id = c.id',
        'GROUP BY c.id, c.name;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'group-by': {
    quiz: [
      { q: 'What is Pune’s <code>total</code> in the lesson’s result?',
        o: ['40', '50', '10', '2'], a: 1,
        why: 'Pune has two sales, 40 and 10, so <code>SUM(amount)</code> = 50. Its <code>COUNT(*)</code> is 2.' },
      { q: '5 rows go into <code>GROUP BY city</code> with 3 different cities. How many rows come out?',
        o: ['5', '1', '15', '3'], a: 3,
        why: 'GROUP BY makes one bucket per distinct value and returns one summary row per bucket.' },
      { q: 'Why is <code>SELECT city, amount FROM sales GROUP BY city</code> an error in standard SQL?',
        o: ['<code>amount</code> is neither grouped nor aggregated, so a bucket has many possible values', 'GROUP BY needs ORDER BY', 'You cannot select the grouped column', 'Only numbers can be grouped'], a: 0,
        why: 'Each bucket becomes one row. A column must be in GROUP BY or wrapped in an aggregate such as <code>SUM</code> or <code>MAX</code>.' },
      { q: 'How do you keep only cities with a total above 35?',
        o: ['<code>WHERE SUM(amount) &gt; 35</code>', '<code>WHERE total &gt; 35</code>', '<code>HAVING SUM(amount) &gt; 35</code>', '<code>GROUP BY city &gt; 35</code>'], a: 2,
        why: '<code>WHERE</code> runs before grouping and cannot see sums. <code>HAVING</code> filters the buckets after aggregation.' }
    ],
    tryit: {
      task: 'A table <code>sales(city, amount)</code>. Write a query that returns each city with its number of sales and its total, but only for cities whose total is at least 40, largest total first.',
      hint: 'GROUP BY city, use <code>COUNT(*)</code> and <code>SUM(amount)</code>, filter with <code>HAVING</code>, then <code>ORDER BY</code> the total descending.',
      solution: [
        'SELECT city,',
        '       COUNT(*)    AS n,',
        '       SUM(amount) AS total',
        'FROM sales',
        'GROUP BY city',
        'HAVING SUM(amount) >= 40',
        'ORDER BY total DESC;',
        '-- Pune 2 50, Goa 2 40'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'index': {
    quiz: [
      { q: 'Without an index, why does the database still read the rows <b>after</b> Eva?',
        o: ['It reads rows in random order', 'Another row might also be named Eva', 'The table is sorted by name', 'It must count the rows first'], a: 1,
        why: 'Nothing promises names are unique, so a full table scan must check every row.' },
      { q: 'How does the index find Eva in the lesson?',
        o: ['It scans the table backwards', 'It hashes the whole table', 'It reads every leaf in order', 'The root compares Eva with Dev, goes right, and the leaf points to row 3'], a: 3,
        why: 'The index is sorted. Each level narrows the search, and the leaf entry stores a pointer to the table row.' },
      { q: 'What is the main cost of adding an index?',
        o: ['Extra storage, and slower INSERT/UPDATE/DELETE because the index must be updated too', 'SELECT queries become slower', 'The table can no longer have NULLs', 'Rows are stored twice in the table'], a: 0,
        why: 'Every write must also update each index on the table. That is why you index columns you search by, not every column.' },
      { q: 'Which query can use <code>idx_name ON users(name)</code> best?',
        o: ['<code>WHERE UPPER(name) = \'EVA\'</code>', '<code>WHERE name LIKE \'%va\'</code>', '<code>WHERE name = \'Eva\'</code>', '<code>WHERE id = 3</code>'], a: 2,
        why: 'An equality test on the indexed column can jump straight to the entry. A function on the column or a leading wildcard hides the sorted order.' }
    ],
    tryit: {
      task: 'An <code>orders</code> table is often searched with <code>WHERE customer_id = ?</code>. Write the statement that adds an index for this, then the query it speeds up for customer 42.',
      hint: 'Use <code>CREATE INDEX name ON table(column)</code>. Give it a clear name such as <code>idx_orders_customer</code>.',
      solution: [
        'CREATE INDEX idx_orders_customer',
        '  ON orders(customer_id);',
        '',
        'SELECT *',
        'FROM orders',
        'WHERE customer_id = 42;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'transaction': {
    quiz: [
      { q: 'In Run B the second UPDATE fails. What is Ana’s balance after <code>ROLLBACK</code>?',
        o: ['70', '130', '100', '0'], a: 2,
        why: 'ROLLBACK undoes every change in the transaction, so Ana is back to her starting 100.' },
      { q: 'Before <code>COMMIT</code>, the change to Ana’s balance is…',
        o: ['tentative: not yet saved for good', 'already permanent', 'visible only after a restart', 'lost if Ben’s update succeeds'], a: 0,
        why: 'Changes inside an open transaction are pending until COMMIT makes them permanent, or ROLLBACK discards them.' },
      { q: 'Which ACID property does this lesson show — all of the transaction or none of it?',
        o: ['Isolation', 'Durability', 'Consistency', 'Atomicity'], a: 3,
        why: 'Atomicity means the group of changes is one unit: it fully happens or not at all.' },
      { q: 'Why does the lesson watch the total money (150)?',
        o: ['The database needs the total to commit', 'A half-done transfer would break a rule that should always hold', 'The total decides which update runs first', 'COMMIT recomputes the total'], a: 1,
        why: 'Money should never appear or vanish. Without a transaction, a failure between the two updates would leave the total at 120.' }
    ],
    tryit: {
      task: 'Move 25 units of stock from warehouse <code>\'A\'</code> to warehouse <code>\'B\'</code> in a table <code>stock(warehouse, qty)</code>, so that both changes happen or neither does.',
      hint: 'Wrap two UPDATE statements between <code>BEGIN</code> and <code>COMMIT</code>. If anything fails, the application runs <code>ROLLBACK</code>.',
      solution: [
        'BEGIN;',
        'UPDATE stock',
        '  SET qty = qty - 25',
        "  WHERE warehouse = 'A';",
        'UPDATE stock',
        '  SET qty = qty + 25',
        "  WHERE warehouse = 'B';",
        'COMMIT;',
        '-- on any error: ROLLBACK;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
