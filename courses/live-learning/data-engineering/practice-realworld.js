/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'de-sales-warehouse': {
    quiz: [
      { q: 'Why keep the raw layer exactly as delivered, duplicates and all?', o: ['It is faster to query', 'So you can fix the code and rebuild every later layer from what you really received', 'Raw data is never used', 'To save storage'], a: 1,
        why: 'Raw is your record of the delivery. Bugs in cleaning are fixed by changing code and rebuilding, not by asking the source to resend.' },
      { q: 'A sale has product code P9, which is not in <code>dim_product</code> yet. What should the mart do?', o: ['Drop the sale until P9 exists', 'Keep the sale with the unknown member key −1 and raise a ticket', 'Invent a new product name', 'Stop the whole pipeline'], a: 1,
        why: 'The money is real, so the fact must stay. The unknown key keeps totals right, and the row is repointed when the dimension row arrives.' },
      { q: 'Raw has 6 rows, but order o2 appears twice. After staging dedupes by order id, how many rows should the fact table have?', o: ['6', '5', '4', 'It depends on the joins'], a: 1,
        why: 'One row per order: 5 distinct orders. If the fact count differs from staging, the reconciliation check stops the publish.' },
      { q: 'Which check best catches a join that silently drops rows?', o: ['The job finished without errors', 'Revenue in the mart equals revenue in staging', 'The table has a primary key', 'The file name has today’s date'], a: 1,
        why: 'A dropped row does not raise an error. Comparing totals between layers (and with a trusted source) makes the loss visible.' }
    ],
    tryit: {
      task: 'Write <code>build(raw, product_key)</code> that dedupes raw rows by <code>order</code> (last one wins), converts <code>amount</code> to int, looks up the product key with −1 for unknown codes, and returns the fact rows. Then assert that the fact total equals the staging total and print the unknown orders. With the data below: total 4350, unknown <code>["o3"]</code>.',
      hint: 'A dict keyed by order id dedupes for you. <code>product_key.get(code, -1)</code> gives the unknown member.',
      solution: [
        'RAW = [',
        '    ("o1", "03-01", "P1", "1200"),',
        '    ("o2", "03-01", "P2", "800"),',
        '    ("o2", "03-01", "P2", "800"),',
        '    ("o3", "03-02", "P9", "500"),',
        '    ("o4", "03-02", "P1", "1200"),',
        '    ("o5", "03-02", "P3", "650")]',
        'KEYS = {"P1": 1, "P2": 2, "P3": 3}',
        '',
        'def build(raw, product_key):',
        '    stg = {}',
        '    for o, d, p, amt in raw:',
        '        stg[o] = (d, p, int(amt))',
        '    fact = []',
        '    for o, (d, p, amt) in stg.items():',
        '        k = product_key.get(p, -1)',
        '        fact.append((o, d, k, amt))',
        '    total = sum(f[3] for f in fact)',
        '    assert len(fact) == len(stg)',
        '    assert total == sum(',
        '        s[2] for s in stg.values())',
        '    return fact, total',
        '',
        'fact, total = build(RAW, KEYS)',
        'unknown = [f[0] for f in fact',
        '           if f[2] == -1]',
        'print(total, unknown)  # 4350 [\'o3\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'de-backfill': {
    quiz: [
      { q: 'May 3 is wrong. You re-run the normal daily job, which does <code>INSERT</code> into the May 3 partition. What happens?', o: ['May 3 is fixed', 'May 3 now holds the old rows and the new rows — double counted', 'The job fails', 'Only new rows remain'], a: 1,
        why: 'An append job only adds. Backfills need a partition overwrite (delete + insert in one transaction, or write elsewhere and swap).' },
      { q: 'Why audit a rebuilt partition <b>before</b> swapping it in?', o: ['It is faster', 'So users never see a wrong partition, even for a moment', 'Audits only work on hidden data', 'To save storage'], a: 1,
        why: 'Write–audit–publish: if the check fails, the old data is still in place and nothing wrong was ever visible.' },
      { q: 'Which line inside a daily build makes backfills give different numbers from the original run?', o: ['<code>rows = read_raw(day)</code>', '<code>rate = get_exchange_rate(today())</code>', '<code>return [fix(r) for r in rows]</code>', '<code>log("done", day)</code>'], a: 1,
        why: 'Using “now” ties the result to when it ran. Use the rate for <code>day</code> so a rerun months later gives the same answer.' },
      { q: 'A backfill of May 3–5 crashes after May 4. What is the safest next step?', o: ['Restore the whole table from last month', 'Re-run May 4 and May 5 (or all three): overwrites are idempotent', 'Manually edit May 5', 'Delete May 3 and 4'], a: 1,
        why: 'Because each day is overwritten as a whole, re-running a finished day gives the same result. Just run the plan again.' }
    ],
    tryit: {
      task: 'Simulate a warehouse as <code>{day: [rows]}</code>. Write <code>append(wh, day, rows)</code> (the wrong way) and <code>overwrite(wh, day, rows)</code> (the right way). Show that running the append twice doubles the day’s revenue, while running the overwrite twice does not.',
      hint: '<code>wh.setdefault(day, []).extend(rows)</code> appends; <code>wh[day] = list(rows)</code> replaces the whole partition.',
      solution: [
        'def append(wh, day, rows):      # wrong',
        '    wh.setdefault(day, []).extend(rows)',
        '',
        'def overwrite(wh, day, rows):   # right',
        '    wh[day] = list(rows)   # whole day',
        '',
        'def revenue(wh, day):',
        '    return sum(wh.get(day, []))',
        '',
        'fixed = [3000, 3100]   # May 3, rebuilt',
        'a = {"05-03": [2440, 2440]}   # buggy',
        'b = {"05-03": [2440, 2440]}',
        'for _ in range(2):     # run it twice',
        '    append(a, "05-03", fixed)',
        '    overwrite(b, "05-03", fixed)',
        'print(revenue(a, "05-03"))  # 17080',
        'print(revenue(b, "05-03"))  # 6100'
      ].join('\n'),
      lang: 'python'
    }
  },
  'de-late-events': {
    quiz: [
      { q: 'A phone retries a purchase event because it got no reply. How should the pipeline recognise the copy?', o: ['Same user and same amount', 'Same event id, created on the phone when the purchase happened', 'Arrival within 1 second', 'It cannot'], a: 1,
        why: 'Only a source-made unique id tells a retry apart from a second real purchase of the same item.' },
      { q: 'The sink stores one row per hour. Why write with <b>upsert</b> instead of insert?', o: ['Upserts are faster', 'A late event updates the hour’s row instead of adding a second row for the same hour', 'Insert is not allowed in streams', 'To delete old hours'], a: 1,
        why: 'With upsert keyed by hour, a correction overwrites. With insert, every correction adds a row and sums double count.' },
      { q: 'You keep seen ids for 24 hours, and see 2,000,000 events a day at about 40 bytes each. Roughly how much memory does the dedup state need?', o: ['80 KB', '8 MB', '80 MB', '80 GB'], a: 2,
        why: '2,000,000 × 40 B = 80,000,000 B ≈ 80 MB per day of TTL.' },
      { q: 'Why keep a nightly batch rebuild if the stream already dedupes and corrects?', o: ['Streams cannot add numbers', 'It sees the whole day at once, catching duplicates and late events beyond the TTL, and makes the day final', 'Batch is always cheaper', 'Finance only reads batch tables'], a: 1,
        why: 'The stream is fast but bounded by its state and lateness rules; the batch pass gives the final, complete answer.' }
    ],
    tryit: {
      task: 'Write <code>run(events)</code> that processes <code>(event_id, hour, amount)</code> tuples in arrival order, skips ids already seen, and keeps an upserted <code>{hour: revenue}</code> sink. Return the sink and the number of duplicates. With the lesson’s events it should return <code>({10: 1050, 11: 600}, 2)</code>.',
      hint: 'Use a <code>set</code> for seen ids. Each accepted event adds to its hour, then writes <code>sink[hour] = total</code> (an upsert).',
      solution: [
        'EVENTS = [("a1", 10, 300), ("a2", 10, 500),',
        '          ("a2", 10, 500), ("a3", 11, 200),',
        '          ("a4", 11, 400), ("a4", 11, 400),',
        '          ("a5", 10, 250)]   # a5 is late',
        '',
        'def run(events):',
        '    seen, totals, sink = set(), {}, {}',
        '    dups = 0',
        '    for eid, hour, amt in events:',
        '        if eid in seen:',
        '            dups += 1',
        '            continue',
        '        seen.add(eid)',
        '        t = totals.get(hour, 0) + amt',
        '        totals[hour] = t',
        '        sink[hour] = t        # upsert',
        '    return sink, dups',
        '',
        'print(run(EVENTS))',
        '# ({10: 1050, 11: 600}, 2)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
