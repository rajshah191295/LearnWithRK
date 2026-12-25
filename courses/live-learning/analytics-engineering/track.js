/* Analytics Engineering track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The role and the platform',
      rows: [
        ['Analytics engineer', 'Turns raw data into clean, tested, documented models and shared metric definitions'],
        ['ELT', 'Load raw data first, transform it with SQL inside the warehouse; keeps the detail for new questions'],
        ['ETL', 'Transform before loading; still right when data must be masked before it lands'],
        ['Warehouse / lake / lakehouse', 'Tables with schema on write / files with schema on read / files plus an open table format'],
        ['Single source of truth', 'One agreed definition per number, built once, read by every report']
      ]
    },
    {
      h: 'Project layers',
      rows: [
        ['source()', 'Declares a raw table that arrives from outside the project'],
        ['Staging (stg_)', 'One model per source table: rename, cast, light cleaning, no joins'],
        ['Intermediate (int_)', 'Reusable joins and business logic, not shown to users'],
        ['Marts (fct_ / dim_)', 'Business-facing facts and dimensions that dashboards read'],
        ['ref()', 'Links models into a DAG: build order, lineage, impact, dev vs prod schema']
      ]
    },
    {
      h: 'Dimensional modelling',
      rows: [
        ['Grain', 'What one row means; decide it before any column'],
        ['Fact', 'Numeric, usually additive measure of an event (amount, quantity)'],
        ['Dimension', 'Descriptive context: who, what, when, where'],
        ['Mixed grain', 'Order-level amounts on line-level rows get over-counted; give them their own fact'],
        ['Fan-out', 'A one-to-many join repeats rows; aggregate the many side before joining']
      ]
    },
    {
      h: 'Quality',
      rows: [
        ['unique / not_null', 'On every primary key'],
        ['relationships', 'On every foreign key: each value exists in the parent table'],
        ['accepted_values', 'Column values come from an agreed list'],
        ['severity', '<code>error</code> skips downstream models; <code>warn</code> logs and continues'],
        ['Reconciliation', 'Totals and row counts of a model match its source'],
        ['CI', 'Build and test changed models on every pull request before merging']
      ]
    },
    {
      h: 'Performance, history and metrics',
      rows: [
        ['Incremental', 'Process only new rows; <code>is_incremental()</code> and <code>{{ this }}</code> find them'],
        ['Lookback + unique_key', 'Re-read recent days for late data, merge so nothing is duplicated'],
        ['Full refresh', 'Rebuild from scratch after logic changes and on a schedule'],
        ['Snapshot (SCD type 2)', 'New row per change with valid_from / valid_to; join on key and time'],
        ['Ratio metric', 'Sum numerator and denominator at the grain asked for, divide last; never average rates'],
        ['Semantic layer', 'Metrics defined once, with owners, and queried by name from every tool']
      ]
    },
    {
      h: 'Real-world habits',
      rows: [
        ['Incident', 'Triage against the source, post a status, check recent changes, fix, add a test, write a blameless postmortem'],
        ['Cost', 'Measure cost per model; fix the biggest item; partition, prune and auto-suspend; keep what must be exact'],
        ['Japan clients', 'JST is UTC+9 with no daylight saving; 年度 often April to March; consumption tax 10% standard, 8% reduced'],
        ['Shared calendar', 'jst_date, fiscal_year and fiscal_quarter in one dim_date used by every model']
      ]
    }
  ],
  project: {
    title: 'A Tested Sales Mart for Hoshi Tea',
    intro: 'Build a small but complete sales mart from raw tables: staging models, a fact and a dimension, data tests and one shared metric. You can run it in any SQL engine (DuckDB in a browser or on your laptop works well) and later move it into a dbt project.',
    steps: [
      '<b>Load the raw data.</b> Run the starter script. It creates <code>raw_orders</code>, <code>raw_order_lines</code> and <code>raw_products</code> with a few deliberately messy rows.',
      '<b>Write staging views.</b> One per raw table: <code>stg_orders</code>, <code>stg_order_lines</code>, <code>stg_products</code>. Rename columns, cast types, drop test orders. No joins.',
      '<b>Pick the grain.</b> Write one sentence for each mart table: “one row per order line”, “one row per product”.',
      '<b>Build the marts.</b> <code>dim_product</code> (key, name, category, tax_rate) and <code>fct_order_lines</code> (keys, quantity, net_jpy excluding tax, jst_date).',
      '<b>Add tests as queries.</b> Each returns the rows that break a rule: unique and not-null keys, every product_key exists in dim_product, status in an agreed list.',
      '<b>Reconcile.</b> A query that returns a row if the total of fct_order_lines differs from stg_order_lines.',
      '<b>Define one metric.</b> Net sales per category and month, written once as a view that a dashboard would read.'
    ],
    starter: [
      '-- Hoshi Tea raw data (fictional). Timestamps are UTC; prices include tax.',
      'CREATE TABLE raw_products (id TEXT, name TEXT, cat TEXT);',
      "INSERT INTO raw_products VALUES ('1','Sencha','tea'), ('2','Hojicha','tea'), ('3','Teapot','teaware');",
      '',
      'CREATE TABLE raw_orders (id TEXT, created_at TEXT, status TEXT, is_test BOOLEAN);',
      'INSERT INTO raw_orders VALUES',
      "  ('101', '2026-03-31 16:30:00', 'paid',  FALSE),",
      "  ('102', '2026-03-31 14:00:00', 'paid',  FALSE),",
      "  ('103', '2026-04-01 03:00:00', 'payed', FALSE),   -- typo",
      "  ('104', '2026-04-01 05:00:00', 'paid',  TRUE);    -- test order",
      '',
      'CREATE TABLE raw_order_lines (order_id TEXT, line_no INT, product_id TEXT, qty INT, price_incl_tax INT);',
      'INSERT INTO raw_order_lines VALUES',
      "  ('101', 1, '1', 2, 2160), ('101', 2, '3', 1, 5500),",
      "  ('102', 1, '2', 1, 1620),",
      "  ('103', 1, '1', 1, 1080), ('103', 2, '9', 1, 3300),  -- product 9 does not exist",
      "  ('104', 1, '2', 1, 1620);",
      '',
      '-- Your turn: CREATE VIEW stg_orders AS SELECT ...'
    ].join('\n'),
    done: [
      'Every staging view reads exactly one raw table and has clear names and types',
      'Each mart table has a written grain, and its key passes your unique and not-null queries',
      'The product 9 line and the “payed” status are reported by your test queries',
      'Order 101 has jst_date 2026-04-01, and the test order 104 is not in any mart',
      'The reconciliation query returns zero rows'
    ],
    stretch: [
      'Move the project into dbt: sources, ref(), schema.yml tests and a dbt build in CI.',
      'Add a dim_date with fiscal_year and fiscal_quarter (April start) and report sales by 年度.',
      'Make fct_order_lines incremental with a 3-day lookback and a unique key, and prove a late row is caught.',
      'Snapshot raw_products and report sales by the category that applied on the order date.'
    ]
  }
};
