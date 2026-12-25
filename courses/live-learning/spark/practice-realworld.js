/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lakehouse-tables': {
    quiz: [
      { q: 'Why did the dashboard show missing customers when the job overwrote plain Parquet files?', o: ['Parquet cannot store 20 million rows', 'The dashboard used the wrong column names', 'Readers saw a half-written folder: plain files have no transactions', 'The files were compressed'], a: 2,
        why: 'Without a transaction log, readers list whatever files exist at that moment. A table format makes each write visible all at once.' },
      { q: 'MERGE applies 50,000 changes that touch rows in 2 of the 8 files. What gets rewritten?', o: ['The 2 affected files (plus a file for new rows)', 'All 8 files', 'Only the transaction log', 'Nothing until VACUUM runs'], a: 0,
        why: 'Only files that contain matched rows are rewritten; new rows go into new files. That is 25% of the files instead of 100%.' },
      { q: 'A bad batch was committed as version 2. What does RESTORE TO VERSION AS OF 1 do?', o: ['Deletes version 2 from history', 'Copies all the data to a backup', 'Fixes the bad rows one by one', 'Commits a new version that points back at version 1’s files'], a: 3,
        why: 'Restore is itself a commit (v3 in the lesson). History stays complete, so you can still see what v2 did.' },
      { q: 'After VACUUM removes old files, what is no longer possible?', o: ['Reading the current version', 'Time travel to versions that needed the removed files', 'Running MERGE', 'Compaction'], a: 1,
        why: 'Time travel needs the old files. Once VACUUM deletes them (past the retention period), those versions cannot be read.' }
    ],
    tryit: {
      task: '<b>How much does MERGE rewrite?</b> Write <code>rewrite_share(file_of_key, changed_keys)</code>: given a dict that maps each key to the file holding it, return the share of files that a MERGE of the changed keys must rewrite. Test it on 8 files.',
      hint: 'Collect the set of files that hold at least one changed key, then divide by the number of distinct files.',
      solution: [
        'def rewrite_share(file_of_key, changed_keys):',
        '    files = set(file_of_key.values())',
        '    touched = {file_of_key[k] for k in changed_keys if k in file_of_key}',
        '    return len(touched) / len(files)',
        '',
        'file_of_key = {k: k % 8 for k in range(800)}   # 8 files',
        'changed = [2, 10, 18, 5, 13]                   # land in files 2 and 5',
        'print(rewrite_share(file_of_key, changed))     # 0.25'
      ].join('\n'),
      lang: 'python'
    }
  },

  'slow-job-incident': {
    quiz: [
      { q: 'The nightly job is late and the dashboard is empty. What do you do first?', o: ['Add 20 nodes and rerun', 'Tell the business what is late and when the next update comes', 'Rewrite the job in another language', 'Wait to see if it finishes'], a: 1,
        why: 'People are making decisions with the dashboard. A short, honest status message comes first; then investigate.' },
      { q: 'Stage 1 runs 180,000 tasks over 40 KB files (7.2 GB in total). What is the likely cause?', o: ['Data skew', 'Too much memory', 'A broadcast join', 'Too many small files'], a: 3,
        why: 'Each tiny file becomes work to list, open and schedule. The fix is compacting the input, for example daily.' },
      { q: 'Stage 2 has a max task time of 125 min and a median of 1 min. 35% of orders use one coupon. What helps most?', o: ['Broadcast the 3 MB coupons table so orders are not shuffled by coupon', 'Increase the number of executors', 'Cache the orders', 'Write the output as CSV'], a: 0,
        why: 'With a broadcast join the orders stay where they are, so the hot coupon no longer lands in one task.' },
      { q: 'Which action best prevents a silent repeat?', o: ['A note in a chat channel', 'Running the job twice a night', 'An alert when the job passes 90 minutes, plus a key-distribution check', 'Asking managers to check the dashboard earlier'], a: 2,
        why: 'Automatic alerts and data checks catch the problem early, long before the 06:00 deadline.' }
    ],
    tryit: {
      task: '<b>Write the incident summary.</b> In 6–8 lines of notes: impact, timeline (start, SLA, finish), two root causes with evidence from the Spark UI, the fixes, and three follow-up actions with owners.',
      hint: 'Use the lesson’s numbers: 02:30 start, 06:00 SLA, 06:10 still running, stages 60 + 130 + 10 + 20 min, after 12 + 18 + 8 + 7 min.',
      solution: [
        '# Incident: nightly sales job late (example)',
        '- Impact: sales dashboard empty 06:00-07:00 for store managers',
        '- Timeline: start 02:30, SLA 06:00, normal 45 min, ran 220 min',
        '- Cause 1: 180,000 input files of ~40 KB (stage 1: 60 min)',
        '- Cause 2: skew, 35% of orders on coupon NEWYEAR26 (stage 2: 130 min)',
        '- Fix: compact input daily; broadcast coupons; AQE on -> 45 min',
        '- Actions: duration alert > 90 min (data team), top-key check',
        '  before joins (job owner), compaction schedule (platform team)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'cluster-cost': {
    quiz: [
      { q: 'A 20-node cluster is on 720 hours a month and busy 90. What is its utilisation?', o: ['90%', '25%', '12.5%', '8%'], a: 2,
        why: '90 ÷ 720 = 0.125, so 12.5%. Seven of every eight paid hours are idle.' },
      { q: 'At an example ¥120 per node-hour, what does a 20-node job cluster cost for 3 hours a day over 30 days?', o: ['¥216,000', '¥1,728,000', '¥72,000', '¥7,200'], a: 0,
        why: '20 × 3 × 30 × ¥120 = ¥216,000, down from ¥1,728,000 for always-on.' },
      { q: 'Which part should stay on on-demand capacity when you use spot nodes?', o: ['Every executor', 'The driver', 'Nothing: spot is always safe', 'Only the storage'], a: 1,
        why: 'If the driver is reclaimed the whole job fails. Lost executors only cost retries and recomputation.' },
      { q: 'How should the savings plan be presented to the client?', o: ['All changes at once, to save time', 'Only the cheapest option', 'As a verbal promise', 'In phases, each with a check and a rollback'], a: 3,
        why: 'Phases let the client approve, test and undo one change at a time, and a written proposal with options and risks supports internal approval.' }
    ],
    tryit: {
      task: '<b>Compare the options.</b> Write <code>monthly(nodes, hours_per_day, price, days=30)</code> and use it to print options A–D from the lesson (always on, job cluster, right-sized, spot executors with an on-demand driver). Print each saving against A as a percentage.',
      hint: 'For D, price the 13 executors at ¥48 and the driver at ¥120 per hour, for 3.5 h a day.',
      solution: [
        'def monthly(nodes, hours_per_day, price, days=30):',
        '    return nodes * hours_per_day * price * days',
        '',
        'A = monthly(20, 24, 120)                            # 1728000',
        'B = monthly(20, 3, 120)                             # 216000',
        'C = monthly(14, 3.5, 120)                           # 176400.0',
        'D = monthly(13, 3.5, 48) + monthly(1, 3.5, 120)     # 78120.0',
        'for name, x in zip("ABCD", [A, B, C, D]):',
        '    print(name, round(x), f"{100 * (1 - x / A):.1f}% saved")'
      ].join('\n'),
      lang: 'python'
    }
  }
});
