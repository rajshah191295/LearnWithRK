/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'orchestration': {
    quiz: [
      { q: 'What does the “acyclic” in DAG guarantee?', o: ['Tasks never fail', 'There are no loops, so a valid run order always exists', 'Every task runs in parallel', 'Tasks run at fixed times'], a: 1,
        why: 'With no cycles, a topological sort can always put each task after the tasks it needs.' },
      { q: 'ext_custs fails all 3 tries. What should happen to build_sales, which needs it?', o: ['Run anyway with yesterday’s data', 'Run with an empty customer table', 'Be skipped, so no half-built result is published', 'Retry ext_orders instead'], a: 2,
        why: 'Downstream tasks are skipped (upstream failed). Publishing a report built on missing inputs is worse than publishing it late.' },
      { q: 'In the lesson’s rerun, which tasks ran again?', o: ['All five', 'Only report', 'ext_orders and clean_orders', 'Only the failed task and the tasks after it'], a: 3,
        why: 'Tasks already ok for that day were kept; ext_custs, build_sales and report ran.' },
      { q: 'Why must tasks be idempotent in an orchestrated pipeline?', o: ['Retries, reruns and backfills run the same task again for the same day', 'It makes the DAG acyclic', 'Orchestrators only accept SQL tasks', 'It removes the need for logs'], a: 0,
        why: 'An orchestrator re-runs tasks often. If running twice changes the result (duplicates), every retry corrupts the data.' }
    ],
    tryit: {
      task: 'Write <code>topo(dag)</code> (no <code>graphlib</code>) that returns a run order, raising an error on a cycle. Then write <code>run(dag, broken, state)</code> that marks each task <code>ok</code>, <code>failed</code> (if it is in <code>broken</code>) or <code>skipped</code> (if any need is not ok), and keeps tasks already ok in <code>state</code>. Break <code>ext_custs</code>, then rerun with nothing broken.',
      hint: 'Repeatedly pick tasks whose needs are all done: <code>set(dag[t]) &lt;= done</code>. If none are ready but tasks remain, there is a cycle. In <code>run</code>, check “already ok”, then “needs not ok”, then “broken”.',
      solution: [
        'DAG = {"ext_orders": [], "ext_custs": [],',
        '       "clean_orders": ["ext_orders"],',
        '       "build_sales": ["clean_orders",',
        '                       "ext_custs"],',
        '       "report": ["build_sales"]}',
        '',
        'def topo(dag):',
        '    done, order = set(), []',
        '    while len(order) < len(dag):',
        '        ready = [t for t in dag',
        '                 if t not in done',
        '                 and set(dag[t]) <= done]',
        '        if not ready:',
        '            raise ValueError("cycle")',
        '        done.update(ready)',
        '        order += ready',
        '    return order',
        '',
        'def run(dag, broken, state=None):',
        '    state = dict(state or {})',
        '    for t in topo(dag):',
        '        if state.get(t) == "ok":',
        '            continue',
        '        if any(state.get(d) != "ok"',
        '               for d in dag[t]):',
        '            state[t] = "skipped"',
        '        elif t in broken:',
        '            state[t] = "failed"',
        '        else:',
        '            state[t] = "ok"',
        '    return state',
        '',
        'day = run(DAG, {"ext_custs"})',
        'print(day)    # sales + report skipped',
        'print(run(DAG, set(), day))   # all ok'
      ].join('\n'),
      lang: 'python'
    }
  },

  'star-schema': {
    quiz: [
      { q: 'What is the <b>grain</b> of a fact table?', o: ['The number of columns', 'The database engine it runs on', 'What one row means, for example one order line', 'How often it is loaded'], a: 2,
        why: 'The grain is decided first; it fixes which dimensions and measures belong in the table.' },
      { q: 'Which column belongs in a <b>dimension</b> table rather than the fact table?', o: ['Product category', 'Quantity sold', 'Sale amount', 'store_key'], a: 0,
        why: 'Descriptive attributes like category live in dimensions. Facts hold keys and numeric measures.' },
      { q: 'Which measure is <b>not</b> safe to SUM across rows?', o: ['Sale amount', 'Quantity', 'Unit price', 'Number of items shipped'], a: 2,
        why: 'Unit price is non-additive: adding prices of different lines means nothing. Average it, or divide total amount by total quantity.' },
      { q: 'A store moves to a new region. With SCD <b>type 2</b>, what happens to last month’s sales?', o: ['They move to the new region', 'They are deleted', 'They are copied to both regions', 'They keep the old store row and still count under the old region'], a: 3,
        why: 'Type 2 closes the old dimension row and adds a new row with a new key. Old facts point to the old key, so history stays as it was.' }
    ],
    tryit: {
      task: 'Turn the six flat order lines into a tiny star schema in plain Python: give each new (product, category) and (city, region) a <b>surrogate key</b> 1, 2, 3…, build fact rows of keys and measures, then compute revenue by (category, region). You should get 3 products, 2 stores and Drinks/East = 2100.',
      hint: '<code>dim.setdefault(value, len(dim) + 1)</code> returns the existing key or makes the next one. To report, invert each dimension (<code>key → value</code>) and add the amount to a <code>defaultdict(int)</code>.',
      solution: [
        'from collections import defaultdict',
        'FLAT = [("12-01", "Tea", "Drinks",',
        '         "Osaka", "West", 2, 600),',
        '        ("12-01", "Mochi", "Snacks",',
        '         "Tokyo", "East", 3, 600),',
        '        ("12-02", "Coffee", "Drinks",',
        '         "Osaka", "West", 1, 450),',
        '        ("12-02", "Tea", "Drinks",',
        '         "Tokyo", "East", 4, 1200),',
        '        ("12-03", "Mochi", "Snacks",',
        '         "Osaka", "West", 5, 1000),',
        '        ("12-03", "Coffee", "Drinks",',
        '         "Tokyo", "East", 2, 900)]',
        '',
        'def key_for(dim, v):         # 1, 2, 3 ...',
        '    return dim.setdefault(v, len(dim) + 1)',
        '',
        'products, stores, facts = {}, {}, []',
        'for d, nm, cat, city, reg, q, amt in FLAT:',
        '    p = key_for(products, (nm, cat))',
        '    s = key_for(stores, (city, reg))',
        '    facts.append((d, p, s, q, amt))',
        '',
        'prod = {k: v for v, k in products.items()}',
        'store = {k: v for v, k in stores.items()}',
        'rev = defaultdict(int)',
        'for d, p, s, q, amt in facts:',
        '    rev[prod[p][1], store[s][1]] += amt',
        'print(len(products), len(stores))  # 3 2',
        'print(dict(rev))  # Drinks/East: 2100 ...'
      ].join('\n'),
      lang: 'python'
    }
  },

  'incremental-loads': {
    quiz: [
      { q: 'The watermark is 09:50. Which source rows does the next incremental run read?', o: ['All rows', 'Rows with updated &gt; 09:50', 'Rows with id &gt; 5 only', 'Only rows deleted since 09:50'], a: 1,
        why: 'The watermark marks the newest change already loaded. New rows and edited rows both get a later updated time.' },
      { q: 'A plain INSERT load is run twice for the same 3 changed rows. What happens?', o: ['The target gets duplicate rows', 'Nothing: databases ignore repeats', 'The second run fails safely', 'The watermark resets'], a: 0,
        why: 'Without a key-based upsert, each run appends the rows again. In the lesson this turned 7 correct rows into 11.' },
      { q: 'What does “idempotent” mean for a load?', o: ['It runs only once a day', 'It never fails', 'It loads every row each time', 'Running it twice leaves the same result as running it once'], a: 3,
        why: 'Idempotent loads make retries, reruns and backfills safe.' },
      { q: 'Why save the watermark in the same transaction as the data?', o: ['It is faster', 'So a crash leaves both unchanged and the retry reads the same rows again', 'So the watermark can be skipped', 'Because SQLite requires it'], a: 1,
        why: 'If the watermark moves without the data, rows are skipped forever; if the data lands without the watermark, a non-idempotent load duplicates them.' }
    ],
    tryit: {
      task: 'Simulate an incremental load with dicts. <code>SRC</code> maps id → (amount, updated). Write <code>run(crash=False)</code> that reads rows newer than the watermark, upserts them into <code>target</code>, and saves data and watermark <b>together</b> (if <code>crash</code>, save nothing). Load once, change the source, crash once, then run twice: you should end with 7 rows totalling 3150, and the last run should read 0 rows.',
      hint: 'Sort the new rows by updated time. Build the new target in a copy (<code>dict(target)</code>), and only replace <code>target</code> and the watermark at the end — that is your “transaction”.',
      solution: [
        'SRC = {1: (500, "09:00"), 2: (300, "09:15"),',
        '       3: (700, "09:30"), 4: (200, "09:40"),',
        '       5: (450, "09:50")}',
        'target, state = {}, {"wm": ""}',
        '',
        'def run(crash=False):',
        '    rows = sorted((r[1], k, r[0])',
        '                  for k, r in SRC.items()',
        '                  if r[1] > state["wm"])',
        '    new = dict(target)',
        '    for ts, k, amt in rows:',
        '        new[k] = (amt, ts)       # upsert',
        '    if crash:',
        '        return len(rows)     # nothing saved',
        '    target.clear(); target.update(new)',
        '    if rows:',
        '        state["wm"] = rows[-1][0]',
        '    return len(rows)',
        '',
        'run()                           # 5 rows',
        'SRC[3] = (750, "10:30")',
        'SRC[6] = (600, "10:20")',
        'SRC[7] = (350, "10:40")',
        'run(crash=True)',
        'print(run(), run())             # 3 0',
        'total = sum(a for a, _ in target.values())',
        'print(len(target), total)       # 7 3150'
      ].join('\n'),
      lang: 'python'
    }
  }
});
