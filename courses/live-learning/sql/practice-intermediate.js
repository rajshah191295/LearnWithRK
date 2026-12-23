/* Databases & SQL track — "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'subqueries-ctes': {
    quiz: [
      { q: 'In <code>WHERE amount &gt; (SELECT AVG(amount) FROM orders)</code>, what runs first?',
        o: ['The outer SELECT', 'The inner query in brackets', 'Both at the same time, row by row', 'The WHERE on each row'], a: 1,
        why: 'This subquery does not depend on the outer row, so its single value (50 in the lesson) is worked out first and then used as a constant.' },
      { q: 'The orders are 40, 90, 70, 20 and 30. Which amounts are returned?',
        o: ['40 and 90', '90, 70 and 40', '90 and 70', 'Only 90'], a: 2,
        why: 'The average is 250 / 5 = 50. Only 90 and 70 are greater than 50.' },
      { q: 'What happens if a subquery used with <code>&gt;</code> returns two rows?',
        o: ['The query fails: a comparison needs exactly one value', 'The first row is used', 'The largest value is used', 'Both are compared and either may match'], a: 0,
        why: 'A scalar subquery must return one row and one column. For many values use <code>IN</code>, <code>ANY</code> or <code>EXISTS</code>.' },
      { q: 'How long does the CTE <code>totals</code> exist?',
        o: ['Until the database restarts', 'Until the session ends', 'Until someone drops it', 'Only while the one statement that defines it runs'], a: 3,
        why: 'A CTE is a named step inside a single statement. For something reusable across queries, create a view.' }
    ],
    tryit: {
      task: 'Using <code>orders(id, cust, amount)</code>, write a query with a CTE that returns each customer’s total and their <b>share</b> of all sales in percent. With the lesson data Ana should get 44 and Ben 48.',
      hint: 'Make one CTE with totals per customer, and a second CTE (or a scalar subquery) with the grand total. Divide and multiply by 100.',
      solution: [
        'WITH totals AS (',
        '  SELECT cust, SUM(amount) AS total',
        '  FROM orders',
        '  GROUP BY cust',
        '),',
        'grand AS (',
        '  SELECT SUM(total) AS g FROM totals',
        ')',
        'SELECT t.cust, t.total,',
        '  100 * t.total / g.g AS pct',
        'FROM totals t',
        'CROSS JOIN grand g;',
        '-- Ana 110 44, Ben 120 48, Cai 20 8'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'null-handling': {
    quiz: [
      { q: 'What does <code>SELECT name FROM staff WHERE bonus = NULL</code> return?',
        o: ['Ben and Dev', 'All four rows', 'An error', 'No rows'], a: 3,
        why: '<code>bonus = NULL</code> is UNKNOWN for every row, even where bonus is NULL. Use <code>IS NULL</code>.' },
      { q: 'Bonuses are 100, NULL, 50, NULL. What is <code>AVG(bonus)</code>?',
        o: ['37.5', '75', '50', 'NULL'], a: 1,
        why: 'Aggregates skip NULLs: 150 / 2 = 75. To treat NULL as 0 you would write <code>AVG(COALESCE(bonus, 0))</code> = 37.5.' },
      { q: 'What is <code>NULL + 10</code>?',
        o: ['NULL', '10', '0', 'An error'], a: 0,
        why: 'Arithmetic with an unknown value gives an unknown value. <code>COALESCE(bonus, 0) + 10</code> gives 10.' },
      { q: 'With the same data, what are <code>COUNT(*)</code> and <code>COUNT(bonus)</code>?',
        o: ['2 and 4', '4 and 4', '4 and 2', '2 and 2'], a: 2,
        why: '<code>COUNT(*)</code> counts rows (4); <code>COUNT(bonus)</code> counts non-NULL values (2).' }
    ],
    tryit: {
      task: 'A <code>contacts(name, phone, email)</code> table has gaps. Return each name with a <code>reach</code> column: the phone if known, otherwise the email, otherwise the text <code>\'no contact\'</code>. Then count how many contacts have no phone.',
      hint: '<code>COALESCE</code> takes any number of arguments and returns the first that is not NULL. Count missing values with <code>WHERE phone IS NULL</code> (or <code>COUNT(*) - COUNT(phone)</code>).',
      solution: [
        'SELECT name,',
        "  COALESCE(phone, email, 'no contact')",
        '    AS reach',
        'FROM contacts;',
        '',
        'SELECT COUNT(*) AS no_phone',
        'FROM contacts',
        'WHERE phone IS NULL;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'views': {
    quiz: [
      { q: 'How many rows does <code>CREATE VIEW eng_staff AS …</code> store?',
        o: ['As many as the query returns', 'None: it stores only the query', 'One summary row', 'A full copy of employees'], a: 1,
        why: 'A view is a saved query. Each read runs it against the base tables.' },
      { q: 'Dev is inserted after the view was created. Does <code>SELECT * FROM eng_staff</code> show Dev?',
        o: ['Yes, because the view runs its query again', 'No, until the view is refreshed', 'Only after a COMMIT of the view', 'No, views only show rows that existed when created'], a: 0,
        why: 'A plain view is always fresh: it reads the current table each time.' },
      { q: 'Right after the insert, what does <code>eng_mv</code> (the materialized view) return?',
        o: ['3 rows', 'An error', 'Nothing until it is rebuilt', '2 rows: its stored copy is stale'], a: 3,
        why: 'A materialized view stores the result. It changes only when you run <code>REFRESH MATERIALIZED VIEW</code>.' },
      { q: 'Why give analysts access to <code>eng_staff</code> instead of <code>employees</code>?',
        o: ['Views are always faster', 'Views use less disk', 'The view leaves out the salary column', 'Tables cannot be shared'], a: 2,
        why: 'A view can expose only chosen columns and rows, so you can grant it without exposing private data.' }
    ],
    tryit: {
      task: 'Create a view <code>active_customers</code> over <code>customers(id, name, email, status, card_number)</code> that shows only <code>id</code>, <code>name</code> and <code>email</code> of customers whose status is <code>\'active\'</code>. Then query it for names starting with A.',
      hint: 'List only the safe columns in the view’s SELECT, and put the status filter in its WHERE. Query the view like a table.',
      solution: [
        'CREATE VIEW active_customers AS',
        'SELECT id, name, email',
        'FROM customers',
        "WHERE status = 'active';",
        '',
        'SELECT name, email',
        'FROM active_customers',
        "WHERE name LIKE 'A%';"
      ].join('\n'),
      lang: 'sql'
    }
  },

  'case-union': {
    quiz: [
      { q: 'With <code>WHEN score &gt;= 90 THEN \'A\' WHEN score &gt;= 75 THEN \'B\' ELSE \'C\'</code>, what grade does 78 get?',
        o: ['A', 'C', 'NULL', 'B'], a: 3,
        why: '78 &gt;= 90 is FALSE, 78 &gt;= 75 is TRUE, so B. Checking stops at the first TRUE branch.' },
      { q: 'If the two WHEN lines were swapped (75 first), what would 92 get?',
        o: ['B, because the first TRUE branch wins', 'A, because CASE picks the best match', 'Both A and B', 'An error for overlapping branches'], a: 0,
        why: '92 &gt;= 75 is TRUE and that branch comes first. Put the strictest test first.' },
      { q: 'shop_a has Ana, Ben; shop_b has Ben, Cai. How many rows does <code>UNION</code> return?',
        o: ['4', '2', '3', '1'], a: 2,
        why: 'UNION removes duplicate rows, so Ben appears once: Ana, Ben, Cai. UNION ALL would return 4.' },
      { q: 'What happens to a row that matches no WHEN in a CASE without ELSE?',
        o: ['The row is removed', 'It gets NULL', 'It gets the last THEN value', 'The query fails'], a: 1,
        why: 'Without ELSE, CASE returns NULL. Add an ELSE to make the default clear.' }
    ],
    tryit: {
      task: 'From <code>orders(id, amount, status)</code> return one row with three counts: <code>small</code> (amount below 50), <code>large</code> (50 or more) and <code>late</code> (status = \'late\').',
      hint: 'Put a CASE inside SUM: <code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code>. Each condition becomes its own column.',
      solution: [
        'SELECT',
        '  SUM(CASE WHEN amount < 50',
        '      THEN 1 ELSE 0 END) AS small,',
        '  SUM(CASE WHEN amount >= 50',
        '      THEN 1 ELSE 0 END) AS large,',
        "  SUM(CASE WHEN status = 'late'",
        '      THEN 1 ELSE 0 END) AS late',
        'FROM orders;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
