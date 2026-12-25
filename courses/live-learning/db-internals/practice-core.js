/* Database Internals track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pages': {
    quiz: [
      { q: 'A query needs one 100-byte row. How much does the database read from disk if the page is not in memory?', o: ['100 bytes', 'One whole page (8 KB here)', 'The whole table', 'Only the slot, 4 bytes'], a: 1,
        why: 'The disk moves whole pages. Even one small row costs a full page read, which is why “how many pages” is the real cost.' },
      { q: 'In a slotted page, where do new rows and new slots go?', o: ['Both at the end of the page', 'Rows at the front, slots at the back', 'Rows from the back, slots from the front, free space in the middle', 'Into a separate file'], a: 2,
        why: 'The two areas grow toward each other, so rows of any size fit until they meet.' },
      { q: 'Why does an index store (page, slot) and not the byte position of the row?', o: ['Byte positions are too large to store', 'So the row can move inside its page without changing its id', 'Slots are encrypted', 'Pages have no byte positions'], a: 1,
        why: 'Compaction or a growing row can move the bytes. Only the slot is updated; every index entry stays valid.' },
      { q: 'With 8 KB pages, a 24-byte header and 100-byte rows plus 4-byte slots, about how many pages hold 1,000,000 rows?', o: ['1,000', '128,000', '7,800', '12,821'], a: 3,
        why: '(8,192 − 24) ÷ 104 = 78 rows per page; 1,000,000 ÷ 78 rounded up = 12,821 pages, about 100 MB.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate plans a table of 5,000,000 rows of about 200 bytes each (including the row header) and asks how many 8 KB pages and megabytes it will need. Work it out with the slotted-page model of the lesson.',
      hint: 'Rows per page = (8,192 − 24) ÷ (row size + 4), rounded down. Then pages = rows ÷ rows per page, rounded up.',
      solution: [
        'PAGE, HDR, SLOT = 8192, 24, 4',
        'per_page = (PAGE - HDR) // (200 + SLOT)',
        'pages = -(-5_000_000 // per_page)',
        'print(per_page, pages)        # 40 125000',
        'print(pages * PAGE >> 20)     # 976 MB, about 1 GB'
      ].join('\n'),
      lang: 'python'
    }
  },
  'buffer-pool': {
    quiz: [
      { q: 'A query asks for a page that is already in the buffer pool. What is that called?', o: ['A hit', 'A miss', 'A write-back', 'A checkpoint'], a: 0,
        why: 'A hit is served from memory, with no disk read at all.' },
      { q: 'The pool is full and holds p3 (dirty), p9 and p7, with p3 the least recently used. Page 4 is needed. What happens?', o: ['p7 is dropped because it is the newest', 'p3 is written to disk, then its frame gets p4', 'p4 is not loaded; the query fails', 'p9 is dropped because it is clean'], a: 1,
        why: 'LRU picks the page used longest ago, p3. Because it is dirty, it must be written back before its frame is reused.' },
      { q: 'In the lesson, 8 requests gave 3 hits and 5 misses. What was the hit ratio?', o: ['62.5%', '3%', '37.5%', '60%'], a: 2,
        why: '3 ÷ 8 = 0.375. Busy production databases usually aim far higher for their hot data.' },
      { q: 'Right after a database restart, the same queries are slower for a while. Why?', o: ['The indexes were deleted', 'The log must be replayed for every query', 'The buffer pool is empty, so most page requests are misses', 'Restarted servers run at half speed'], a: 2,
        why: 'A “cold” cache must load the hot pages again from disk. Speed returns once they are back in memory.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Run the lesson’s LRU pool on the requests <code>[1, 2, 3, 1, 4, 1, 2, 5]</code> (all reads) with 3 frames. Count hits and misses, then try 4 frames and compare.',
      hint: 'Use an OrderedDict: move a page to the end on a hit; on a miss with a full pool, pop the first item.',
      solution: [
        'from collections import OrderedDict',
        'def run(reqs, frames):',
        '    pool, hits = OrderedDict(), 0',
        '    for p in reqs:',
        '        if p in pool:',
        '            hits += 1; pool.move_to_end(p)',
        '        else:',
        '            if len(pool) == frames:',
        '                pool.popitem(last=False)',
        '            pool[p] = True',
        '    return hits, len(reqs) - hits',
        'REQ = [1, 2, 3, 1, 4, 1, 2, 5]',
        'print(run(REQ, 3))   # (2, 6)',
        'print(run(REQ, 4))   # (3, 5): one more frame, one more hit'
      ].join('\n'),
      lang: 'python'
    }
  },
  'btree-lookup': {
    quiz: [
      { q: 'In the lesson tree, the root holds 50 and the right internal page holds 70 and 85. Which pointer does a search for 72 follow in the internal page?', o: ['The left one (keys below 70)', 'The right one (85 and above)', 'The middle one (70 up to 85)', 'It goes back to the root'], a: 2,
        why: '70 ≤ 72 < 85, so the middle pointer leads to the leaf that holds 70, 72 and 77.' },
      { q: 'With about 200 keys per page, how many levels does a B-tree need for 1,000,000 keys?', o: ['3', '20', '1', '1,000'], a: 0,
        why: '200 → 40,000 → 8,000,000. Three levels already cover more than a million keys.' },
      { q: 'How does a B-tree answer <code>WHERE id BETWEEN 70 AND 90</code>?', o: ['It searches the tree once for each value from 70 to 90', 'It scans the whole table', 'It reads the root page 21 times', 'It seeks to 70 once, then walks right along the linked leaves'], a: 3,
        why: 'Leaves are sorted and linked, so a range costs one seek plus a short sideways walk.' },
      { q: 'Why not put an index on every column?', o: ['Databases allow only one index per table', 'Each index must be updated on every write and uses space and memory', 'Indexes make reads slower', 'Indexes only work on numbers'], a: 1,
        why: 'Indexes speed up the reads that use them but cost something on every INSERT, UPDATE and DELETE.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table has 50,000,000 rows. Assuming about 300 keys per index page, how many levels does its B-tree need, and how many page reads does one lookup take including the heap page?',
      hint: 'Multiply by the fanout until the capacity reaches the row count. Add one read for the heap page.',
      solution: [
        'FANOUT, ROWS = 300, 50_000_000',
        'levels, cap = 1, FANOUT',
        'while cap < ROWS:',
        '    levels += 1; cap *= FANOUT',
        'print(levels, levels + 1)   # 4 levels, 5 page reads',
        '# 300**3 = 27 million is not enough; 300**4 = 8.1 billion is'
      ].join('\n'),
      lang: 'python'
    }
  },
  'wal': {
    quiz: [
      { q: 'What is the write-ahead rule?', o: ['Write the data page first, then the log', 'Write the log record for a change before the changed page reaches disk', 'Write nothing until the checkpoint', 'Write the log only for reads'], a: 1,
        why: 'If the log is on disk first, every change can be redone (or undone) after a crash.' },
      { q: 'When does the client hear “COMMIT OK”?', o: ['After the commit record is forced to disk with fsync', 'After every data page is written', 'As soon as the UPDATE runs', 'At the next checkpoint'], a: 0,
        why: 'Durability means the log is safely on disk. The data pages can be written later.' },
      { q: 'After the crash in the lesson, what happens to T2’s record 104 (C: 50 → 0), which has no commit?', o: ['It is applied, so C becomes 0', 'The database refuses to start', 'It is not applied, so C stays 50', 'It is sent to a replica'], a: 2,
        why: 'Work without a commit record is treated as never having happened.' },
      { q: 'Why is writing to the log at commit cheaper than writing the changed data pages?', o: ['The log is kept only in memory', 'The log is compressed to zero bytes', 'Data pages cannot be written at all', 'The log is a small sequential append; pages are scattered random writes'], a: 3,
        why: 'Appending a few records to one file is fast. Dirty pages are flushed later, many changes at once.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A log holds <code>(1,"T1","X",10,15)</code>, <code>(2,"T2","Y",7,0)</code>, <code>(3,"T1","COMMIT")</code>, <code>(4,"T2","X",15,99)</code>. The disk has X = 10, Y = 7. Write the redo step and give the values after recovery.',
      hint: 'First collect the transactions that have a COMMIT record. Then apply only their changes, in log order.',
      solution: [
        'disk = {"X": 10, "Y": 7}',
        'wal = [(1, "T1", "X", 10, 15), (2, "T2", "Y", 7, 0),',
        '       (3, "T1", "COMMIT"), (4, "T2", "X", 15, 99)]',
        'done = {r[1] for r in wal if r[2] == "COMMIT"}',
        'for r in wal:',
        '    if len(r) == 5 and r[1] in done:',
        '        disk[r[2]] = r[4]',
        'print(disk)   # {\'X\': 15, \'Y\': 7}: T2 never committed'
      ].join('\n'),
      lang: 'python'
    }
  }
});
