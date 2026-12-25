/* Database Internals track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'btree-split': {
    quiz: [
      { q: 'A leaf that holds at most 4 keys contains 10, 20, 30, 40. You insert 25. What happens?', o: ['25 is rejected', 'The leaf splits into 10, 20 and 25, 30, 40, and 25 goes up to the parent', 'The oldest key, 10, is deleted', '25 is stored in the root only'], a: 1,
        why: 'The overflowing page splits in half and the first key of the new right page becomes the separator in the parent.' },
      { q: 'How does a B-tree get one level taller?', o: ['When any leaf splits', 'Every 1,000 inserts', 'When the root splits and a new root is made above it', 'When the DBA runs REINDEX'], a: 2,
        why: 'Growth happens only at the top, so all leaves always stay at the same depth.' },
      { q: 'After the lesson’s inserts, the leaves hold 2, 2 and 3 keys out of 4. What is the average fill?', o: ['About 58%', '75%', '100%', '33%'], a: 0,
        why: '(2 + 2 + 3) ÷ 12 = 0.583. Splits leave room, so pages are rarely full.' },
      { q: 'Why can random UUID v4 primary keys slow down inserts on a big table?', o: ['UUIDs cannot be indexed', 'They are always longer than 1 KB', 'They force a full table scan on insert', 'Each insert lands in a random leaf, so many index pages must be in memory and splits happen everywhere'], a: 3,
        why: 'Ever-increasing keys keep inserts on the rightmost leaf. Time-ordered ids such as UUID v7 get most of that benefit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Use the lesson’s <code>insert</code> function (CAP = 4, starting with one leaf <code>[10, 20, 30, 40]</code>) and insert 5, 15 and 35. Predict <code>root</code> and <code>leaves</code> before you run it.',
      hint: '5 overflows the only leaf and splits it. Then follow the root to find where 15 and 35 go.',
      solution: [
        'import bisect',
        'CAP = 4',
        'leaves, root = [[10, 20, 30, 40]], []',
        'def insert(k):',
        '    i = bisect.bisect_right(root, k)',
        '    leaf = leaves[i]',
        '    bisect.insort(leaf, k)',
        '    if len(leaf) > CAP:',
        '        mid = len(leaf) // 2',
        '        right = leaf[mid:]',
        '        del leaf[mid:]',
        '        leaves.insert(i + 1, right)',
        '        bisect.insort(root, right[0])',
        'for k in (5, 15, 35):',
        '    insert(k)',
        'print(root)    # [20]',
        'print(leaves)  # [[5, 10, 15], [20, 30, 35, 40]]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'query-planner': {
    quiz: [
      { q: 'Statistics say 1,000,000 rows and 25,000 distinct customer ids. How many rows does the planner expect for one customer?', o: ['25', '40', '400', '25,000'], a: 1,
        why: '1,000,000 ÷ 25,000 = 40, assuming customers have similar numbers of orders.' },
      { q: 'With the lesson’s model, the Seq Scan costs 22,821 and fetching 600,000 rows by index costs 2,400,012. Which plan runs?', o: ['The Index Scan, because indexes are always faster', 'Both, and the fastest result wins', 'The Seq Scan, because its estimated cost is lower', 'Neither; the query fails'], a: 2,
        why: 'The planner picks the cheapest estimate. Reading many rows one random page at a time is far more expensive than one ordered scan.' },
      { q: 'EXPLAIN ANALYZE shows estimated rows = 40 and actual rows = 300,000. What is the most likely cause?', o: ['The index is corrupted', 'The server is out of memory', 'The query has a syntax error', 'The statistics are stale, for example after a bulk load'], a: 3,
        why: 'A big gap between estimate and actual points at statistics. Run ANALYZE and check the plan again.' },
      { q: 'In the lesson, about how many matching rows is the break-even point between index and full scan?', o: ['About 5,700 rows (0.57%)', 'Exactly 50% of the table', '40 rows', '12,821 rows'], a: 0,
        why: '22,821 ÷ 4 − 3 ≈ 5,702. Real planners use more factors, but low-selectivity filters usually favor a scan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table has 50,000 pages and 4,000,000 rows. With the lesson’s cost model (seq page 1.0, random page 4.0, row 0.01, 3 index levels), up to how many matching rows is an Index Scan cheaper?',
      hint: 'Compute the Seq Scan cost first. Then solve (3 + rows) × 4.0 < seq cost.',
      solution: [
        'PAGES, ROWS = 50_000, 4_000_000',
        'seq = PAGES * 1.0 + ROWS * 0.01      # 90000.0',
        'even = int(seq / 4.0 - 3)',
        'print(seq, even)                     # 90000.0 22497',
        'print(round(100 * even / ROWS, 2))   # 0.56 % of the table'
      ].join('\n'),
      lang: 'python'
    }
  },
  'composite-index': {
    quiz: [
      { q: 'An index is on <code>(customer_id, created_at)</code>. Which filter can use it to <b>seek</b>?', o: ['WHERE created_at >= \'2026-11-01\'', 'WHERE customer_id = 7 AND created_at >= \'2026-11-01\'', 'WHERE total > 1000', 'WHERE created_at = \'2026-11-03\' OR total = 990'], a: 1,
        why: 'Leftmost prefix: equality on customer_id, then a range on created_at, gives one contiguous slice.' },
      { q: 'For <code>WHERE status = ? AND created_at > ?</code>, which index order is better?', o: ['(created_at, status)', 'Either; order never matters', '(status, created_at)', 'Two separate indexes are always better'], a: 2,
        why: 'Equality columns first, range last. A range on the first column breaks the seek for the columns after it.' },
      { q: 'What makes an <b>index-only scan</b> possible?', o: ['The index contains every column the query reads', 'The table has no primary key', 'The query uses SELECT *', 'The index is on a single column'], a: 0,
        why: 'If all needed columns are in the index (as keys or INCLUDE columns), the table rows need not be read.' },
      { q: 'In the lesson, query 1 matched three orders of customer 7. Why did it still read 3 table pages?', o: ['The index was corrupted', 'created_at is not in the index', 'Indexes always read the table twice', 'It needed total, which the first index did not store'], a: 3,
        why: 'Each match had to fetch total from the heap. INCLUDE (total) removes those visits.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A page runs <code>SELECT ordered_at, amount FROM payments WHERE shop_id = ? AND status = \'paid\' AND ordered_at >= ? ORDER BY ordered_at</code>. Write one index that lets it seek and, in PostgreSQL, avoid reading the table.',
      hint: 'Equality columns first, then the range (which also gives the ORDER BY for free), then INCLUDE what is returned.',
      solution: [
        'CREATE INDEX payments_shop_status_time',
        '  ON payments (shop_id, status, ordered_at)',
        '  INCLUDE (amount);',
        '-- shop_id, status: equality; ordered_at: range + sort',
        '-- amount in INCLUDE: index-only scan possible'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'mvcc': {
    quiz: [
      { q: 'In PostgreSQL-style MVCC, what does an UPDATE do to the row?', o: ['Overwrites the bytes in place', 'Ends the old version (xmax) and writes a new version (xmin)', 'Locks the whole table', 'Deletes the row and asks the client to insert it again'], a: 1,
        why: 'The old version stays for snapshots that still need it; the new version is visible to later transactions.' },
      { q: 'T200’s snapshot is {100}. Version 1 has xmin 100 and xmax 201. Can T200 see it?', o: ['No, because it has an xmax', 'Only after VACUUM', 'No, 201 is newer than 200', 'Yes: it was made by 100 (in the snapshot) and ended by 201 (not in the snapshot)'], a: 3,
        why: 'For T200, transaction 201 has not happened yet, so the version is still alive.' },
      { q: 'What removes dead row versions in PostgreSQL?', o: ['VACUUM (usually autovacuum)', 'COMMIT', 'The buffer pool', 'ANALYZE'], a: 0,
        why: 'VACUUM marks the space of versions no snapshot can see as reusable. ANALYZE only collects statistics.' },
      { q: 'Why can a transaction left open for hours cause problems?', o: ['It blocks every INSERT', 'It deletes old rows', 'Its old snapshot stops clean-up of newer dead versions, so tables bloat', 'It turns off the write-ahead log'], a: 2,
        why: 'Clean-up must keep any version an open snapshot might see. One old snapshot holds back the whole database.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the lesson code: T203 (snapshot taken after 201 commits) updates A from 420 to 300 and commits. What do T200, T202 and a new T204 read?',
      hint: 'Set version 2’s xmax to 203, append version 3 with xmin 203, add 203 to committed. T202’s snapshot was taken before 203 committed.',
      solution: [
        'versions = [{"val": 500, "xmin": 100, "xmax": 201},',
        '            {"val": 420, "xmin": 201, "xmax": None}]',
        'committed = {100, 201}',
        'def visible(v, snap):',
        '    return v["xmin"] in snap and v["xmax"] not in snap',
        'def read(snap):',
        '    return [v["val"] for v in versions if visible(v, snap)]',
        's200, s202 = {100}, {100, 201}',
        'versions[1]["xmax"] = 203',
        'versions.append({"val": 300, "xmin": 203, "xmax": None})',
        'committed.add(203)',
        's204 = set(committed)',
        'print(read(s200), read(s202), read(s204))  # [500] [420] [300]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
