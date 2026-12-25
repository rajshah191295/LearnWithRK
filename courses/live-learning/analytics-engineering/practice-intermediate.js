/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'layers-dag': {
    quiz: [
      { q: 'What belongs in a staging model?',
        o: ['Joins across several sources', 'Renaming and casting the columns of one source table', 'Final KPIs for the board', 'Dashboard filters'], a: 1,
        why: 'Staging is a thin, clean copy of one source table: good names, right types, light cleaning. Joins and business rules come later.' },
      { q: 'Why write <code>{{ ref(\'stg_orders\') }}</code> instead of <code>analytics.stg_orders</code>?',
        o: ['It runs faster in the warehouse', 'It hides the table from other users', 'It is required for SELECT to work', 'The tool learns the dependency and can point the code at a dev or prod schema'], a: 3,
        why: 'ref() builds the graph (build order, lineage, impact) and resolves to the right schema for each environment.' },
      { q: 'In the lesson’s graph, how many models sit downstream of stg_orders?',
        o: ['2', '1', '4', '6'], a: 0,
        why: 'stg_orders feeds int_orders_paid, which feeds fct_orders. dim_customers and the other staging models do not depend on it.' },
      { q: 'Which layer do dashboards normally read?',
        o: ['Raw sources', 'Staging', 'Marts', 'Intermediate'], a: 2,
        why: 'Marts hold the business-facing facts and dimensions. Earlier layers are building blocks, not products.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new source table <code>crm.customers</code> has columns <code>cust_no</code> (text), <code>pref</code> and <code>created</code> (text, ISO date). Write the staging model <code>stg_customers</code> with clear names and proper types.',
      hint: 'One source, no joins. Use source() for the raw table, rename every column, and CAST the text columns.',
      solution: [
        '-- models/staging/stg_customers.sql',
        'SELECT CAST(cust_no AS INT)  AS customer_id,',
        '       pref                  AS prefecture,',
        '       CAST(created AS DATE) AS signed_up_on',
        "FROM {{ source('crm', 'customers') }}"
      ].join('\n'),
      lang: 'sql'
    }
  },

  'star-schema': {
    quiz: [
      { q: 'What is the grain of <code>fct_order_lines</code> in the lesson?',
        o: ['One row per customer', 'One row per day', 'One row per product', 'One row per order line'], a: 3,
        why: 'Each row is one line of one order. Order 101 has two lines, so it has two rows.' },
      { q: 'Which column is a fact (a measure)?',
        o: ['net_jpy', 'product_key', 'category', 'line_no'], a: 0,
        why: 'Facts are numbers you add up. product_key is a key to a dimension, category is a description, line_no identifies the row.' },
      { q: 'An order-level ¥500 shipping fee was copied onto every one of the 6 lines. What does SUM give, and what is true?',
        o: ['¥2,000, and ¥3,000 is true', '¥3,000, and ¥2,000 is true', '¥500, and ¥2,000 is true', '¥3,000, and ¥3,000 is true'], a: 1,
        why: '6 lines × ¥500 = ¥3,000, but only 4 orders paid shipping: 4 × ¥500 = ¥2,000. Order-level facts belong at order grain.' },
      { q: 'Why keep product name and category in dim_product instead of on every fact row?',
        o: ['Facts cannot hold text', 'It makes joins impossible', 'Descriptions are stored once and stay consistent when they change', 'Dimensions are faster to insert'], a: 2,
        why: 'Dimensions describe the event once. Renaming a category then changes one row, not millions of fact rows.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Using <code>fct_order_lines</code> and a <code>dim_date(date_key, month)</code>, write a query for net sales per month and category.',
      hint: 'Join the fact to both dimensions on their keys, then GROUP BY the two descriptive columns.',
      solution: [
        'SELECT d.month, p.category, SUM(f.net_jpy) AS net_jpy',
        'FROM fct_order_lines f',
        'JOIN dim_date    d ON d.date_key = f.date_key',
        'JOIN dim_product p ON p.product_key = f.product_key',
        'GROUP BY d.month, p.category',
        'ORDER BY d.month, p.category;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'data-tests': {
    quiz: [
      { q: 'Which test would catch order 205 being loaded twice?',
        o: ['not_null', 'accepted_values', 'unique', 'relationships'], a: 2,
        why: 'unique fails when a value appears more than once in the column.' },
      { q: 'Customer <code>c99</code> is not in stg_customers. Which test catches it?',
        o: ['relationships', 'unique', 'not_null', 'accepted_values'], a: 0,
        why: 'relationships checks that every value exists in the parent table, like a foreign key.' },
      { q: 'How does a data test decide pass or fail?',
        o: ['It compares the table with yesterday’s copy', 'It runs a query for rows that break the rule: zero rows means pass', 'It asks the table owner by email', 'It checks the column type only'], a: 1,
        why: 'Each test compiles to a SELECT that returns failing rows. No rows: pass. Any rows: fail or warn, depending on severity.' },
      { q: 'A test with severity <code>error</code> fails in the build. What happens to fct_orders downstream?',
        o: ['It is built with the bad rows', 'It is deleted', 'It is built twice', 'It is skipped, so dashboards keep the last good data'], a: 3,
        why: 'Downstream models are skipped when an upstream test fails with error, which protects the dashboards.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model <code>fct_payments</code> has <code>payment_id</code>, <code>order_id</code> and <code>method</code> (card, konbini or bank). Write the YAML tests: payment_id is a unique, non-empty key; order_id must exist in fct_orders; method must be one of the three values, but only warn if not.',
      hint: 'Use the four built-in tests. Put severity: warn under the accepted_values test’s config.',
      solution: [
        'models:',
        '  - name: fct_payments',
        '    columns:',
        '      - name: payment_id',
        '        data_tests: [unique, not_null]',
        '      - name: order_id',
        '        data_tests:',
        '          - relationships:',
        "              to: ref('fct_orders')",
        '              field: order_id',
        '      - name: method',
        '        data_tests:',
        '          - accepted_values:',
        "              values: ['card', 'konbini', 'bank']",
        '              config:',
        '                severity: warn'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
