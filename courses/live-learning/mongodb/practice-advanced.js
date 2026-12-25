/* MongoDB track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aggregation': {
    quiz: [
      { q: '6 paid orders hold 9 items in total. How many documents leave the $unwind stage?', o: ['6', '8', '9', '4'], a: 2,
        why: '<b>$unwind</b> emits one document per array element: 9 items → 9 documents.' },
      { q: 'Which stage computes revenue per genre?', o: ['$group with _id: \'$items.genre\' and $sum', '$match with a genre filter', '$project with a revenue field', '$sort by genre'], a: 0,
        why: '<b>$group</b> collects documents by its _id and runs accumulators such as $sum over each group.' },
      { q: 'Why put $match at the start of the pipeline?', o: ['$match is not allowed later', 'It sorts the output', 'It turns arrays into documents', 'It shrinks the data early and can use an index'], a: 3,
        why: 'Every later stage works on fewer documents, and only an early <b>$match</b> can use an index.' },
      { q: 'A $group over millions of documents needs more than 100 MB of memory. What happens on MongoDB 6.0+ by default?', o: ['The server crashes', 'It may spill to temporary files on disk', 'The result is cut at 100 MB silently', 'It switches to a COLLSCAN'], a: 1,
        why: 'Since 6.0, <b>allowDiskUseByDefault</b> is on, so blocking stages can write temporary files instead of failing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Finance wants the number of paid orders and the total revenue per month of 2026, newest month first. Write the pipeline (orders have createdAt and items with qty and price).',
      hint: '$match the year and status first, compute each order’s total with $sum over a $map or after $unwind, then $group by month.',
      solution: 'db.orders.aggregate([\n  { $match: { status: \'paid\',\n      createdAt: { $gte: new Date(\'2026-01-01\'), $lt: new Date(\'2027-01-01\') } } },\n  { $unwind: \'$items\' },\n  { $group: {\n      _id: { order: \'$_id\', month: { $month: \'$createdAt\' } },\n      total: { $sum: { $multiply: [\'$items.qty\', \'$items.price\'] } } } },\n  { $group: { _id: \'$_id.month\', orders: { $sum: 1 }, revenue: { $sum: \'$total\' } } },\n  { $sort: { _id: -1 } }\n])',
      lang: 'javascript'
    }
  },
  'transactions': {
    quiz: [
      { q: 'You update two fields of one book document in one updateOne. Do you need a transaction?', o: ['Yes, always for two fields', 'Only on sharded clusters', 'No: a write to one document is atomic', 'Only with w: \'majority\''], a: 2,
        why: 'MongoDB guarantees <b>single-document atomicity</b>, including nested fields. Transactions are for several documents.' },
      { q: 'Stock is 1 and the guarded update needs stock ≥ 2. The order was already inserted in the same transaction. What is the end state after the throw?', o: ['The order exists, stock 1', 'No new order, stock 1', 'The order exists, stock -1', 'No new order, stock 0'], a: 1,
        why: 'The throw makes withTransaction <b>abort</b>: the insert is rolled back and the stock was never changed.' },
      { q: 'What does MongoDB need to run multi-document transactions?', o: ['A replica set or a sharded cluster', 'A standalone server', 'Mongoose', 'A $jsonSchema validator'], a: 0,
        why: 'Transactions rely on the replication machinery, so a <b>replica set</b> (even one node) or a sharded cluster is required.' },
      { q: 'Why does the lesson guard the update with { stock: { $gte: 2 } }?', o: ['To make the query faster', 'Because $inc cannot go below zero by itself', 'Transactions require a filter on numbers', 'So the update only matches when enough copies exist, and the code can abort otherwise'], a: 3,
        why: '$inc would happily go negative. The <b>guard in the filter</b> makes the check and the change one atomic step.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Move 300 points from account A to account B in two documents of a points collection, so that the points are never lost or doubled. A must not go below 0.',
      hint: 'Use a session with withTransaction, guard the debit with a $gte filter, and throw if it modified nothing.',
      solution: 'const session = client.startSession()\ntry {\n  await session.withTransaction(async () => {\n    const r = await points.updateOne(\n      { _id: \'A\', balance: { $gte: 300 } },\n      { $inc: { balance: -300 } }, { session })\n    if (r.modifiedCount === 0) throw new Error(\'not enough points\')\n    await points.updateOne({ _id: \'B\' },\n      { $inc: { balance: 300 } }, { session })\n  })\n} finally {\n  await session.endSession()\n}',
      lang: 'javascript'
    }
  },
  'schema-patterns': {
    quiz: [
      { q: 'A sensor reads once a minute. With hourly buckets, how many documents per sensor per day?', o: ['1,440', '60', '24', '1'], a: 2,
        why: '1,440 readings ÷ 60 per bucket = <b>24</b> bucket documents.' },
      { q: '2 of 5,000 books have 3,000 "also bought" ids; the rest have about 20. Which pattern fits?', o: ['Outlier: cap the array, flag the rare books, keep extras elsewhere', 'Bucket every book', 'Computed: store the count only', 'Move all books into one document'], a: 0,
        why: 'The <b>outlier</b> pattern keeps the common case simple and handles the rare huge case separately.' },
      { q: 'The average rating is shown 8,000 times a day and reviews number 12,000. What does the computed pattern store?', o: ['Every review inside the book', 'ratingSum and ratingCount, updated with $inc on each new review', 'A copy of the average in every review', 'Nothing: compute it with $avg on every view'], a: 1,
        why: 'Store the inputs to the average and update them on <b>write</b> (300 a day) instead of reading 12,000 reviews on every view.' },
      { q: 'What is the main risk of the computed pattern?', o: ['Documents grow without limit', 'It needs sharding', 'It disables indexes', 'The stored value drifts if some write path forgets to update it'], a: 3,
        why: 'Every write path must keep the computed value in step, ideally in the same atomic update, with a repair job as a backstop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Books logs page views per book. Write the update that adds one view to an hourly bucket for book b1 (hour 14 on 2026-06-01), starting a new bucket when it holds 1,000 views.',
      hint: 'Filter on book, day, hour and a count below the cap; $push the view, $inc the count, and use upsert.',
      solution: 'db.views.updateOne(\n  { bookId: \'b1\', day: \'2026-06-01\', hour: 14, n: { $lt: 1000 } },\n  { $push: { v: { at: new Date(), user: \'c7\' } }, $inc: { n: 1 } },\n  { upsert: true }\n)\n// index: { bookId: 1, day: 1, hour: 1 }',
      lang: 'javascript'
    }
  },
  'replication-sharding': {
    quiz: [
      { q: 'A 3-node replica set uses w: \'majority\'. How many nodes must have the write before the app gets ok?', o: ['1', '2', '3', 'It depends on the shard key'], a: 1,
        why: 'A majority of 3 voting members is <b>2</b>.' },
      { q: 'The primary crashes. What happens next?', o: ['All writes are lost', 'An admin must promote a node by hand', 'The remaining members elect a new primary, and drivers retry writes', 'The secondaries become read-write at the same time'], a: 2,
        why: 'Replica sets fail over <b>automatically</b> through an election; retryable writes cover the short gap.' },
      { q: 'orders is sharded on { customerId: \'hashed\' }. Which query is targeted to one shard?', o: ['find({ customerId: 42 })', 'find({ status: \'paid\' })', 'find({}).sort({ createdAt: -1 })', 'countDocuments({})'], a: 0,
        why: 'Only a query that includes the <b>shard key</b> can be routed to a single shard; the others scatter-gather.' },
      { q: 'Why is { createdAt: 1 } a poor shard key for orders?', o: ['Dates cannot be shard keys', 'It has too few values', 'It forces transactions', 'New inserts always go to the last chunk, making one hot shard'], a: 3,
        why: 'A key that only grows sends every insert to the same chunk. Hash it or combine it with a well-spread field.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Books’ events collection gets 5,000 writes a second, always with a tenantId and usually queried by tenantId and time. Pick a shard key and write the commands, and say which query will scatter.',
      hint: 'Combine a well-spread field from the common query with the time field, so writes spread and queries stay targeted.',
      solution: 'sh.enableSharding(\'kumo\')  // optional on recent versions\nsh.shardCollection(\'kumo.events\', { tenantId: 1, at: 1 })\ndb.events.find({ tenantId: \'t9\', at: { $gte: since } })  // targeted\ndb.events.find({ type: \'login\' })  // scatter-gather: no tenantId',
      lang: 'javascript'
    }
  }
});
