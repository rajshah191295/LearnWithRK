/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pipelines': {
    quiz: [
      { q: 'What are the three classic steps of a data pipeline, in order?', o: ['Load, extract, transform', 'Extract, transform, load', 'Train, test, deploy', 'Query, cache, report'], a: 1,
        why: 'Extract reads from the source, transform applies the rules, load writes the result to the target.' },
      { q: 'In the lesson, one of six rows had the amount “n/a”. What did the pipeline do?', o: ['Loaded it as 0', 'Stopped the whole run', 'Rejected it and counted it in the run log', 'Guessed the average price'], a: 2,
        why: 'The row was rejected, and the log showed read 6 = loaded 5 + rejected 1, so nothing disappeared silently.' },
      { q: 'Why did the transform turn 12.50 into 1250 cents?', o: ['Whole numbers add up exactly; floats can drift by fractions of a cent', 'Cents take less disk space than dollars', 'SQL cannot store decimals', 'The dashboard only shows whole numbers'], a: 0,
        why: 'Binary floats cannot store most decimal fractions exactly. Integer cents (or a decimal type) keep money totals exact.' },
      { q: 'What turns a one-off script into a pipeline?', o: ['Writing it in Python', 'Using a database', 'Making it faster', 'Running it automatically on a schedule, the same way each time, with logs'], a: 3,
        why: 'Automated, repeatable and observable: a scheduler runs it, every run follows the same steps, and the log shows what happened.' }
    ],
    tryit: {
      task: 'Write <code>run(rows)</code> that converts each amount to cents, splits the rows into <b>good</b> and <b>bad</b>, and returns the good rows plus a log with <code>read</code>, <code>loaded</code> and <code>rejected</code>. Add an <code>assert</code> that read = loaded + rejected. With the lesson’s six orders, the log should say 6 / 5 / 1 and the revenue should be 6050 cents.',
      hint: 'Reuse <code>to_cents()</code> from the lesson: it returns <code>None</code> for text like “n/a”. Loop once, append to <code>good</code> or <code>bad</code>, then build the log from the list lengths.',
      solution: [
        'ROWS = [("o1", "12.50"), ("o2", "8.00"),',
        '        ("o3", "n/a"), ("o4", "20.25"),',
        '        ("o5", "4.75"), ("o6", "15.00")]',
        '',
        'def to_cents(text):',
        '    try:',
        '        return round(float(text) * 100)',
        '    except ValueError:',
        '        return None',
        '',
        'def run(rows):',
        '    good, bad = [], []',
        '    for oid, amount in rows:',
        '        c = to_cents(amount)',
        '        if c:',
        '            good.append((oid, c))',
        '        else:',
        '            bad.append(oid)',
        '    log = {"read": len(rows),',
        '           "loaded": len(good),',
        '           "rejected": len(bad)}',
        '    n = len(good) + len(bad)',
        '    assert log["read"] == n   # none lost',
        '    return good, log',
        '',
        'good, log = run(ROWS)',
        'print(log)            # 6 read, 5, 1',
        'print(sum(c for _, c in good))   # 6050'
      ].join('\n'),
      lang: 'python'
    }
  },

  'etl-elt': {
    quiz: [
      { q: 'Where does the transform run in <b>ELT</b>?', o: ['On the source system', 'Inside the warehouse, after the raw data is loaded', 'In the dashboard', 'Before extraction'], a: 1,
        why: 'ELT loads raw data first and then transforms it in the warehouse, usually with SQL.' },
      { q: 'The yen rate was corrected after the data was loaded. Why could ELT fix the totals so easily?', o: ['ELT uses a faster database', 'ELT does not use exchange rates', 'The raw amounts were still stored, so the SQL could simply be run again', 'ELT re-extracts automatically'], a: 2,
        why: 'Keeping raw data means a changed rule is just a re-run of the transform.' },
      { q: 'Which is a good reason to choose <b>ETL</b>?', o: ['Personal data must be removed before it reaches the warehouse', 'Business rules change every week', 'You want to keep all raw history', 'The warehouse has lots of cheap compute'], a: 0,
        why: 'ETL can filter or mask sensitive fields on the way in, so they never land in the warehouse.' },
      { q: 'What is a risk that comes with ELT?', o: ['Totals can never be recomputed', 'Transforms must be written in Python', 'Raw tables can hold sensitive data and need the same protection as the final tables', 'It cannot handle more than one currency'], a: 2,
        why: 'Raw data is kept as it arrived, including any personal fields, so access rules must cover the raw layer too.' }
    ],
    tryit: {
      task: 'Build a small ELT step. Load the four raw orders into SQLite, then write <code>rebuild(rates)</code> that (re)creates an <code>fx</code> table and a <code>usd</code> table from <code>raw</code> with SQL, and returns the USD total. Call it with JPY 0.0065 and then 0.0070: you should get 49.75 and 52.0 without loading the raw data again.',
      hint: 'Use <code>DROP TABLE IF EXISTS</code> before each <code>CREATE TABLE</code> so the step can run many times. <code>CREATE TABLE usd AS SELECT …</code> joins <code>raw</code> with <code>fx</code> on the currency.',
      solution: [
        'import sqlite3',
        'RAW = [("o1", 12.00, "USD"),',
        '       ("o2", 1500, "JPY"),',
        '       ("o3", 8.50, "USD"),',
        '       ("o4", 3000, "JPY")]',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE raw(id, amt, cur)")',
        'db.executemany("INSERT INTO raw"',
        '               " VALUES (?, ?, ?)", RAW)',
        '',
        'def rebuild(rates):',
        '    db.execute("DROP TABLE IF EXISTS fx")',
        '    db.execute("CREATE TABLE fx(cur, rate)")',
        '    db.executemany("INSERT INTO fx"',
        '                   " VALUES (?, ?)",',
        '                   rates.items())',
        '    db.execute("DROP TABLE IF EXISTS usd")',
        '    db.execute("CREATE TABLE usd AS"',
        '               " SELECT id, amt * rate AS v"',
        '               " FROM raw"',
        '               " JOIN fx USING (cur)")',
        '    q = "SELECT ROUND(SUM(v), 2) FROM usd"',
        '    return db.execute(q).fetchone()[0]',
        '',
        'print(rebuild({"USD": 1, "JPY": 0.0065}))',
        'print(rebuild({"USD": 1, "JPY": 0.0070}))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'file-formats': {
    quiz: [
      { q: 'Why was the JSON Lines file (346 bytes) bigger than the CSV file (149 bytes) for the same 8 rows?', o: ['JSON is compressed', 'Every line repeats the key names', 'CSV drops some rows', 'JSON stores numbers as text'], a: 1,
        why: 'CSV writes the column names once in the header; JSON Lines writes "id", "day" and "amt" on every line.' },
      { q: 'A query computes SUM(amt) over 8 rows with 3 columns. How many values must a <b>columnar</b> reader touch?', o: ['24', '3', '8', '1'], a: 2,
        why: 'Only the amt column is needed: 8 values. A row file would scan all 8 × 3 = 24.' },
      { q: 'Files are stored in folders like <code>day=2026-12-02/</code>. Which query benefits from partition pruning?', o: ['WHERE day = \'2026-12-02\'', 'WHERE amt > 500', 'ORDER BY id', 'SELECT COUNT(*) with no filter'], a: 0,
        why: 'Pruning only works when the filter is on the partition key: the engine skips folders whose day cannot match.' },
      { q: 'Why is partitioning by order id usually a bad idea?', o: ['Order ids are secret', 'It makes CSV files bigger', 'It creates a huge number of tiny files, which are slow to list and open', 'Columnar formats cannot store ids'], a: 2,
        why: 'Each partition becomes at least one file. Millions of tiny files cost more in overhead than the data they hold.' }
    ],
    tryit: {
      task: 'Write <code>partition(rows)</code> that groups the 8 orders into JSON Lines “files” keyed by <code>day=&lt;day&gt;/part-0.jsonl</code> (a dict is fine). Then write <code>revenue(files, day)</code> that skips every file whose folder does not match and returns <code>(rows_read, total)</code>. For 2026-12-02 you should get <code>(2, 1290)</code>.',
      hint: 'Use <code>defaultdict(str)</code> and add <code>json.dumps(rec) + "\\n"</code> to the right key. In <code>revenue</code>, check <code>path.startswith(f"day={day}/")</code> before reading any lines.',
      solution: [
        'import json',
        'from collections import defaultdict',
        'ROWS = [(1, "2026-12-01", 1200),',
        '        (2, "2026-12-01", 800),',
        '        (3, "2026-12-01", 450),',
        '        (4, "2026-12-02", 990),',
        '        (5, "2026-12-02", 300),',
        '        (6, "2026-12-03", 700),',
        '        (7, "2026-12-03", 1500),',
        '        (8, "2026-12-03", 260)]',
        '',
        'def partition(rows):',
        '    files = defaultdict(str)',
        '    for i, day, amt in rows:',
        '        rec = dict(id=i, day=day, amt=amt)',
        '        key = f"day={day}/part-0.jsonl"',
        '        files[key] += json.dumps(rec) + "\\n"',
        '    return files',
        '',
        'def revenue(files, day):',
        '    read, total = 0, 0',
        '    want = f"day={day}/"',
        '    for path, text in files.items():',
        '        if not path.startswith(want):',
        '            continue             # pruned',
        '        for line in text.splitlines():',
        '            read += 1',
        '            total += json.loads(line)["amt"]',
        '    return read, total',
        '',
        'files = partition(ROWS)',
        'print(sorted(files))           # 3 folders',
        '# -> (2, 1290)',
        'print(revenue(files, "2026-12-02"))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
