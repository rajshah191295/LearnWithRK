/* Databases & SQL track — quiz + Try-it for the existing Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'window-functions': {
    quiz: [
      { q: 'East amounts, highest first, are 50, 30, 30, 10. With <code>RANK()</code>, what rank does the 10 get?', o: ['3', '4', '2', '5'], a: 1,
        why: 'The two 30s share rank 2, and RANK skips the next number, so 10 is rank 4. DENSE_RANK would give 3.' },
      { q: 'The <code>sales</code> table has 6 rows in 2 regions. How many rows does the window query return?', o: ['6', '2', '4', '12'], a: 0,
        why: 'A window function adds a value to every row and keeps them all. GROUP BY region would collapse them to 2.' },
      { q: 'What does <code>PARTITION BY region</code> do inside <code>OVER (…)</code>?', o: ['Sorts the final output by region', 'Removes duplicate regions', 'Collapses each region to one row', 'Restarts the function for each region'], a: 3,
        why: 'Each partition is its own window: ROW_NUMBER restarts at 1 and the running total restarts at 0 for West.' },
      { q: 'West sells 40 on day 1 and 20 on day 2. What is <code>SUM(amt) OVER (PARTITION BY region ORDER BY day)</code> on day 2?', o: ['20', '40', '60', '120'], a: 2,
        why: 'With ORDER BY, SUM becomes a running total inside the partition: 40, then 40 + 20 = 60.' }
    ],
    tryit: {
      task: 'From <code>sales(region, day, amt)</code>, return the best day of each region (highest <code>amt</code>). If two days tie, show both.',
      hint: 'Rank the rows per region in a CTE with <code>RANK() OVER (PARTITION BY region ORDER BY amt DESC)</code>, then keep rank 1. You cannot filter on a window function in WHERE directly.',
      solution: [
        'WITH ranked AS (',
        '  SELECT region, day, amt,',
        '    RANK() OVER (',
        '      PARTITION BY region',
        '      ORDER BY amt DESC',
        '    ) AS rnk',
        '  FROM sales',
        ')',
        'SELECT region, day, amt',
        'FROM ranked',
        'WHERE rnk = 1',
        'ORDER BY region;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'isolation-levels': {
    quiz: [
      { q: 'At READ UNCOMMITTED, T2 reads 50 from T1’s update, then T1 rolls back. What is this?', o: ['A phantom read', 'A non-repeatable read', 'A dirty read', 'A deadlock'], a: 2,
        why: 'T2 used a value that was never committed and then disappeared.' },
      { q: 'At READ COMMITTED, T2 reads 100, T1 commits 50, and T2 reads again inside the same transaction. What does T2 see?', o: ['100, its snapshot', 'An error', 'NULL', '50: a non-repeatable read'], a: 3,
        why: 'READ COMMITTED takes a fresh view for every statement, so the second read sees the new committed value.' },
      { q: 'At REPEATABLE READ, the same story happens. What does read #2 return?', o: ['100', '50', '150', 'Nothing'], a: 0,
        why: 'The transaction keeps a stable snapshot (or, in lock-based engines, T1 has to wait), so both reads return 100.' },
      { q: 'Which level also prevents phantoms, so results match some one-at-a-time order?', o: ['READ COMMITTED', 'SERIALIZABLE', 'READ UNCOMMITTED', 'REPEATABLE READ (in the SQL standard)'], a: 1,
        why: 'SERIALIZABLE is the strictest level. The price is more waiting or more transactions that must retry.' }
    ],
    tryit: {
      task: 'An end-of-day report reads <code>SUM(balance)</code> and then <code>COUNT(*)</code> from <code>accounts</code>. Both numbers must come from the same moment, even while transfers commit. Write the report transaction.',
      hint: 'Set the isolation level before the first query of the transaction, so both reads share one snapshot.',
      solution: [
        'BEGIN;',
        'SET TRANSACTION ISOLATION LEVEL',
        '  REPEATABLE READ;',
        'SELECT SUM(balance) AS total',
        'FROM accounts;',
        'SELECT COUNT(*) AS n',
        'FROM accounts;',
        'COMMIT;',
        '-- both reads use the same snapshot'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'normalization': {
    quiz: [
      { q: 'A cell holds <code>Pen×2, Ink×1</code>. Which rule does that break?', o: ['3NF', '2NF', 'Only BCNF', '1NF: one value per cell'], a: 3,
        why: 'A list inside one cell is a repeating group. 1NF splits it into one row per item.' },
      { q: 'With key <code>(order_id, item)</code>, <code>cust</code> depends on <code>order_id</code> alone. What kind of dependency is that?', o: ['A transitive dependency', 'A repeating group', 'A partial dependency, removed by 2NF', 'A foreign key'], a: 2,
        why: 'It depends on only part of the composite key, so it moves to the orders table.' },
      { q: '<code>city</code> depends on <code>cust</code>, which depends on <code>order_id</code>. Moving city to a customers table reaches which form?', o: ['1NF', '3NF', '2NF', 'Denormalized form'], a: 1,
        why: 'order → cust → city is a transitive dependency. 3NF removes it.' },
      { q: 'After normalizing, Ana moves to Goa. How many rows must change?', o: ['1', '3', '2', 'One per order of Ana'], a: 0,
        why: 'Her city is stored once, in customers. Every order finds it through the key.' }
    ],
    tryit: {
      task: 'Normalize <code>enrollments(student_id, student_name, course_id, course_title, grade)</code>, whose key is <code>(student_id, course_id)</code>. Write the <code>CREATE TABLE</code> statements for 3NF.',
      hint: 'student_name depends only on student_id, and course_title only on course_id. Only grade needs both.',
      solution: [
        'CREATE TABLE students (',
        '  student_id INT PRIMARY KEY,',
        '  student_name TEXT',
        ');',
        'CREATE TABLE courses (',
        '  course_id INT PRIMARY KEY,',
        '  course_title TEXT',
        ');',
        'CREATE TABLE enrollments (',
        '  student_id INT',
        '    REFERENCES students(student_id),',
        '  course_id INT',
        '    REFERENCES courses(course_id),',
        '  grade TEXT,',
        '  PRIMARY KEY (student_id, course_id)',
        ');'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
